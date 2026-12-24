import { NextRequest } from "next/server";
import { getBills, getBill, getBillTitles, CongressApiError, getCurrentCongress } from "@/lib/congress-api";
import { searchBillsByTitle, upsertBillShortTitles } from "@/lib/bill-index";
import { getOrFetch, buildCacheKey, CacheTTL } from "@/lib/cache";
import { billHeadline, normalizeTitle } from "@/lib/bill-title";
import { Bill } from "@/types/congress";
import { createLogger } from "@/lib/logger";
import { jsonError, jsonSuccess } from "@/lib/api-response";

/**
 * Words so common in bill titles that they should not influence relevance scoring.
 * Counting "act", "of", or "a" as meaningful query words would dilute per-word
 * scores and make unrelated bills appear equally relevant.
 */
const TITLE_STOP_WORDS = new Set([
  "a", "an", "the", "of", "to", "and", "or", "for", "in", "on", "at", "by",
  "with", "act", "bill", "resolution",
]);

/**
 * Returns true if `acronym` matches the initial letters of consecutive tokens
 * in `titleTokens`. For example, "save" matches ["safeguard","american","voter","eligibility"].
 */
function isAcronymOf(acronym: string, titleTokens: string[]): boolean {
  if (acronym.length < 2 || acronym.length > titleTokens.length) return false;
  for (let start = 0; start <= titleTokens.length - acronym.length; start++) {
    const initials = titleTokens.slice(start, start + acronym.length).map((t) => t[0]).join("");
    if (initials === acronym) return true;
  }
  return false;
}

function withinOneEdit(a: string, b: string): boolean {
  if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i);
}

function titleScore(title: string, query: string, words: string[]): number {
  if (title === query) return 100;
  if (title.startsWith(query)) return 90;
  if (title.includes(query)) return 80;

  const tokens = title.split(" ").filter(Boolean);
  let score = 0;
  for (const word of words) {
    if (tokens.includes(word)) score += 1;
    else if (isAcronymOf(word, tokens)) score += 0.9;
    else if (tokens.some((t) => t.startsWith(word) || (t.length >= 4 && word.startsWith(t)))) score += 0.7;
    else if (tokens.some((t) => withinOneEdit(word, t))) score += 0.6;
  }
  return 70 * score / words.length;
}

function rankAndGroup(bills: Bill[], query: string): Bill[] {
  const tokens = query.split(" ");
  const significant = tokens.filter((word) => word.length >= 2 && !TITLE_STOP_WORDS.has(word));
  const words = significant.length ? significant : tokens;
  const ranked = bills.map((bill) => {
    const headline = normalizeTitle(billHeadline(bill));
    const visible = titleScore(headline, query, words);
    const alternatives = [bill.title, ...(bill.shortTitles ?? [])];
    const score = visible > 0 ? 100 + visible : Math.max(
      0, ...alternatives.map((title) => titleScore(normalizeTitle(title ?? ""), query, words)),
    );
    return { bill, headline, score };
  }).sort((a, b) => b.score - a.score
    || (b.bill.updateDate ?? "").localeCompare(a.bill.updateDate ?? "")
    || a.bill.type.localeCompare(b.bill.type) || a.bill.number.localeCompare(b.bill.number));

  const seen = new Set<string>();
  return ranked.filter(({ bill, headline }) => {
    const key = JSON.stringify([bill.congress, headline || [bill.type, bill.number]]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(({ bill }) => bill);
}

/** Bill number patterns for direct lookup (e.g. "HR 1234", "S 5", "H.J.Res 45"). */
const BILL_NUMBER_PATTERNS: Array<{ regex: RegExp; type: string }> = [
  { regex: /^h\.?r\.?\s*(\d+)$/i, type: "hr" },
  { regex: /^s\.?\s*(\d+)$/i, type: "s" },
  { regex: /^h\.?j\.?\s*res\.?\s*(\d+)$/i, type: "hjres" },
  { regex: /^s\.?j\.?\s*res\.?\s*(\d+)$/i, type: "sjres" },
  { regex: /^h\.?\s*con\.?\s*res\.?\s*(\d+)$/i, type: "hconres" },
  { regex: /^s\.?\s*con\.?\s*res\.?\s*(\d+)$/i, type: "sconres" },
  { regex: /^h\.?\s*res\.?\s*(\d+)$/i, type: "hres" },
  { regex: /^s\.?\s*res\.?\s*(\d+)$/i, type: "sres" },
];

function parseBillNumber(q: string): { type: string; number: string } | null {
  for (const { regex, type } of BILL_NUMBER_PATTERNS) {
    const m = q.trim().match(regex);
    if (m) return { type, number: m[1] };
  }
  return null;
}

/** Deduplicate bills by congress+type+number, keeping first occurrence. */
function deduplicateBills(bills: Bill[]): Bill[] {
  const seen = new Set<string>();
  return bills.filter((bill) => {
    const key = `${bill.congress}-${(bill.type ?? "").toLowerCase()}-${bill.number}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const logger = createLogger("LegislationSearchAPI");

interface SearchResponse {
  bills: Bill[];
  count: number;
  query: string;
}

interface RankedBatch {
  rankedBills: Bill[];
  fetchedCount: number;
}

/**
 * Legislation search API
 * GET /api/v1/legislation/search?q=<query>&limit=<n>&offset=<n>
 *
 * When q is provided:
 *   - If q matches a bill number pattern (e.g. "HR 1234"), performs a direct
 *     Congress.gov lookup first.
 *   - Otherwise queries the local bill_index MongoDB collection by title.
 *     Results are re-ranked by displayed headline so exact title matches surface first.
 *   - All "Load More" pages read from the same Redis-cached ranked batch —
 *     no repeated DB queries per page.
 *
 * When q is omitted, returns recent bills ordered by updateDate desc.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get("q")?.trim() ?? "";
    const limit = Math.min(Number(searchParams.get("limit")) || 8, 50);
    const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
    const congress = getCurrentCongress();

    if (q.length > 200) {
      return jsonError("Query too long", 400);
    }

    if (q.length >= 2) {
      // 1. Direct bill number lookup (e.g. "HR 1234", "S 5", "H.J.Res 45").
      const billRef = parseBillNumber(q);
      if (billRef) {
        const directCacheKey = buildCacheKey(
          "legislation",
          "direct",
          `${congress}-${billRef.type}-${billRef.number}`,
        );
        const directResult = await getOrFetch<SearchResponse>(
          directCacheKey,
          async () => {
            try {
              const bill = await getBill(billRef.type, billRef.number, congress);
              // Fire-and-forget: store short titles so future title searches find this bill
              getBillTitles(billRef.type, billRef.number, congress)
                .then((titles) => upsertBillShortTitles(billRef.type, billRef.number, congress, titles))
                .catch(() => {}); // non-critical — don't block the response
              return { bills: [bill], count: 1, query: q };
            } catch {
              return { bills: [], count: 0, query: q };
            }
          },
          CacheTTL.LEGISLATIVE_DATA,
        );

        if (directResult.data && directResult.data.bills.length > 0) {
          return jsonSuccess(directResult.data, {
            headers: {
              "X-Cache-Status": directResult.status,
              "X-Cache-Stale": directResult.isStale ? "true" : "false",
              ...(directResult.age !== undefined && { "X-Cache-Age": directResult.age.toString() }),
            },
          });
        }
        // Fall through to title search if bill number not found
      }

      // 2. Title search via local bill_index MongoDB collection.
      const normalizedQ = normalizeTitle(q);
      const searchQuery = normalizedQ.length >= 2 ? normalizedQ : q;

      // Cache the full ranked batch keyed by query only (not per-page).
      // All "Load More" pages slice from this same cached array.
      const rankCacheKey = buildCacheKey(
        "legislation",
        "ranked-headlines-v1",
        `${congress}-${encodeURIComponent(searchQuery)}`,
      );

      const batchResult = await getOrFetch<RankedBatch>(
        rankCacheKey,
        async () => {
          const bills = await searchBillsByTitle(searchQuery, 100);
          const rankedBills = rankAndGroup(deduplicateBills(bills), searchQuery);
          return { rankedBills, fetchedCount: rankedBills.length };
        },
        CacheTTL.LEGISLATIVE_DATA,
      );

      if (!batchResult.data) {
        return jsonError("Failed to search legislation", 500);
      }

      const { rankedBills, fetchedCount } = batchResult.data;
      const pageBills = rankedBills.slice(offset, offset + limit);

      return jsonSuccess(
        { bills: pageBills, count: fetchedCount, query: q, grouped: true },
        {
          headers: {
            "X-Cache-Status": batchResult.status,
            "X-Cache-Stale": batchResult.isStale ? "true" : "false",
            ...(batchResult.age !== undefined && { "X-Cache-Age": batchResult.age.toString() }),
          },
        },
      );
    }

    // 3. No query — return recent bills with stable pagination.
    // Cache the full 100-bill batch under one key so all pages come from the
    // same snapshot and bills can't shift between page fetches.
    const recentCacheKey = buildCacheKey("legislation", "search", `${congress}-recent`);

    const recentBatchResult = await getOrFetch<RankedBatch>(
      recentCacheKey,
      async () => {
        const response = await getBills({ limit: 100, offset: 0, sort: "updateDate+desc" });
        const bills = deduplicateBills(response.bills ?? []);
        return { rankedBills: bills, fetchedCount: bills.length };
      },
      CacheTTL.LEGISLATIVE_DATA,
    );

    if (!recentBatchResult.data) {
      return jsonError("Failed to search legislation", 500);
    }

    const { rankedBills: recentBills, fetchedCount: recentCount } = recentBatchResult.data;
    const recentPage = recentBills.slice(offset, offset + limit);

    return jsonSuccess(
      { bills: recentPage, count: recentCount, query: q },
      {
        headers: {
          "X-Cache-Status": recentBatchResult.status,
          "X-Cache-Stale": recentBatchResult.isStale ? "true" : "false",
          ...(recentBatchResult.age !== undefined && { "X-Cache-Age": recentBatchResult.age.toString() }),
        },
      },
    );
  } catch (error) {
    logger.error("Legislation search error:", error);

    if (error instanceof CongressApiError) {
      return jsonError(error.message, error.statusCode || 500);
    }

    return jsonError("Failed to search legislation", 500);
  }
}
