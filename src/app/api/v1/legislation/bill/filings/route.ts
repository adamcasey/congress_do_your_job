import { NextRequest } from "next/server";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { getBillFilings } from "@/lib/bill-index";
import { buildCacheKey, CacheTTL, getOrFetch } from "@/lib/cache";
import { getBill, getBillActions } from "@/lib/congress-api";
import { createLogger } from "@/lib/logger";
import type { Bill } from "@/types/congress";
import type { FilingHistory } from "@/types/legislation";

const logger = createLogger("BillFilingsAPI");

async function loadHistory(bill: Bill): Promise<FilingHistory> {
  const { type, number, congress } = bill;
  let introducedDate = bill.introducedDate;
  let incomplete = false;
  const actions: FilingHistory["actions"] = [];
  try {
    let offset = 0;
    while (true) {
      const page = await getBillActions(type, number, congress, { offset, limit: 250 });
      const rows = page.actions ?? [];
      actions.push(...rows.map(({ actionDate, text }) => ({ actionDate, text })));
      offset += rows.length;
      if (!page.pagination?.next) break;
      if (!rows.length) throw new Error("Empty action page with a next page");
    }
  } catch (error) {
    logger.warn("Could not load all actions", error);
    incomplete = true;
    if (bill.latestAction) actions.push(bill.latestAction);
  }
  if (!introducedDate) {
    try {
      introducedDate = (await getBill(type, number, congress)).introducedDate;
    } catch (error) {
      logger.warn("Could not load introduction date", error);
      incomplete = true;
    }
  }
  return { type, number, introducedDate, actions, incomplete };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const type = params.get("type") ?? "";
  const number = params.get("number") ?? "";
  const congress = Number(params.get("congress"));
  if (!/^(hr|s|hjres|sjres|hconres|sconres|hres|sres)$/i.test(type)
    || !/^\d{1,8}$/.test(number) || !Number.isInteger(congress) || congress < 1 || congress > 999) {
    return jsonError("Invalid bill reference", 400);
  }
  try {
    const key = buildCacheKey("legislation", "filings", `${congress}-${type.toUpperCase()}-${number}`);
    const result = await getOrFetch(key, async () => {
      const filings = await getBillFilings(congress, type, number);
      const histories: FilingHistory[] = [];
      for (const filing of filings) histories.push(await loadHistory(filing));
      return histories;
    }, CacheTTL.LEGISLATIVE_DATA);
    if (!result.data?.length) return jsonError("Filing history unavailable", 404);
    return jsonSuccess(result.data);
  } catch (error) {
    logger.error("Could not load filing history", error);
    return jsonError("Could not load filing history", 500);
  }
}
