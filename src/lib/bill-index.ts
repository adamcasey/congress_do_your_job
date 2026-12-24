/**
 * Bill Index — MongoDB-backed title search
 *
 * Stores a lightweight projection of each bill (number, type, congress, title,
 * and a handful of display fields) in a `bill_index` collection with a MongoDB
 * text index on `title`.  This lets us do accurate title search without relying
 * on the Congress.gov list endpoint, which ignores the `q` parameter entirely.
 *
 * Use this for:
 *   - Title search (e.g. "SAVE Act" → HR 22)
 *   - Upserting bills during nightly refresh / incremental sync crons
 *
 * Use congress-api.ts for:
 *   - Direct bill lookup by number
 *   - Fetching recent bills for browsing (no query)
 */

import { billHeadline, normalizeTitle } from "./bill-title";
import { getCollection } from "@/lib/mongodb";
import { Bill, BillType, Chamber } from "@/types/congress";
import { Document, WithId } from "mongodb";
import { createLogger } from "@/lib/logger";

const logger = createLogger("BillIndex");
const COLLECTION = "bill_index";

interface BillIndexDoc extends Document {
  billType: string;
  billNumber: string;
  congress: number;
  title: string;
  /** Short titles and popular names from /titles endpoint (e.g. ["SAVE Act"]) */
  shortTitles: string[];
  originChamber: string;
  introducedDate: string;
  updateDate: string;
  url: string;
  latestActionDate: string;
  latestActionText: string;
  policyArea: string;
}

// Module-level flag so we only attempt index creation once per process lifetime.
let indexEnsured = false;

async function ensureIndexes(): Promise<void> {
  if (indexEnsured) return;
  const col = await getCollection<BillIndexDoc>(COLLECTION);

  await col.createIndex(
    { billType: 1, billNumber: 1, congress: 1 },
    { unique: true, name: "bill_unique_key" },
  );

  // Drop legacy single-field text index so we can replace it with the
  // weighted compound index below. Silently ignore if it doesn't exist.
  try {
    await col.dropIndex("title_text_search");
  } catch {
    // index didn't exist — nothing to do
  }

  // Weighted compound text index mirrors Congress.gov's SOLR field boosting:
  // short titles (popular names) rank highest, followed by the official title,
  // then policy area as a weak signal.
  await col.createIndex(
    { shortTitles: "text", title: "text", policyArea: "text" },
    {
      weights: { shortTitles: 10, title: 5, policyArea: 1 },
      name: "bill_text_search",
      default_language: "english",
    },
  );

  indexEnsured = true;
}

function billToDoc(bill: Bill): Omit<BillIndexDoc, "_id"> {
  return {
    billType: bill.type,
    billNumber: bill.number,
    congress: bill.congress,
    title: bill.title ?? "",
    ...(bill.shortTitles?.length && { shortTitles: bill.shortTitles }),
    originChamber: bill.originChamber ?? "",
    introducedDate: bill.introducedDate ?? "",
    updateDate: bill.updateDate ?? "",
    url: bill.url ?? "",
    latestActionDate: bill.latestAction?.actionDate ?? "",
    latestActionText: bill.latestAction?.text ?? "",
    policyArea: bill.policyArea?.name ?? "",
  };
}

function docToBill(doc: WithId<BillIndexDoc>): Bill {
  return {
    type: doc.billType as BillType,
    number: doc.billNumber,
    congress: doc.congress,
    title: doc.title,
    shortTitles: doc.shortTitles?.length > 0 ? doc.shortTitles : undefined,
    originChamber: doc.originChamber as Chamber,
    introducedDate: doc.introducedDate,
    updateDate: doc.updateDate,
    updateDateIncludingText: doc.updateDate,
    url: doc.url,
    latestAction: doc.latestActionDate
      ? { actionDate: doc.latestActionDate, text: doc.latestActionText }
      : undefined,
    policyArea: doc.policyArea ? { name: doc.policyArea } : undefined,
  };
}

/**
 * Upsert bills into the bill_index collection.
 * Returns the number of documents inserted or updated.
 */
export async function upsertBills(bills: Bill[]): Promise<number> {
  if (bills.length === 0) return 0;
  await ensureIndexes();
  const col = await getCollection<BillIndexDoc>(COLLECTION);

  const ops = bills.map((bill) => {
    const doc = billToDoc(bill);
    return {
      updateOne: {
        filter: { billType: doc.billType, billNumber: doc.billNumber, congress: doc.congress },
        update: { $set: doc },
        upsert: true,
      },
    };
  });

  const result = await col.bulkWrite(ops, { ordered: false });
  const count = result.upsertedCount + result.modifiedCount;
  logger.info(`upsertBills: ${count} upserted/updated of ${bills.length} provided`);
  return count;
}

export async function searchBillsByTitle(query: string, limit: number = 100): Promise<Bill[]> {
  await ensureIndexes();
  const col = await getCollection<BillIndexDoc>(COLLECTION);

  const runSearch = async (searchStr: string): Promise<WithId<BillIndexDoc>[]> =>
    col
      .find(
        { $text: { $search: searchStr } },
        { projection: { score: { $meta: "textScore" } } },
      )
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .toArray();

  const searches = [runSearch(query)];
  if (query.includes(" ")) searches.push(runSearch(`"${query}"`));
  return (await Promise.all(searches)).flat().map(docToBill);
}

/** Resolve against the whole Congress, including older index rows without a derived headline field. */
export async function getBillFilings(congress: number, type: string, number: string): Promise<Bill[]> {
  const col = await getCollection<BillIndexDoc>(COLLECTION);
  const selected = await col.findOne({ congress, billType: type.toUpperCase(), billNumber: number });
  if (!selected) return [];
  const bill = docToBill(selected);
  const headline = normalizeTitle(billHeadline(bill));
  if (!headline) return [bill];

  // The longest normalized token narrows the scan without excluding punctuation variants.
  const token = headline.split(" ").reduce((a, b) => a.length >= b.length ? a : b);
  const containsToken = new RegExp(token, "i");
  const matches = await col.find({ congress, $or: [{ title: containsToken }, { shortTitles: containsToken }] }).toArray();
  return matches.map(docToBill).filter((candidate) => normalizeTitle(billHeadline(candidate)) === headline);
}

/**
 * Store short titles for a bill already in the index.
 * Filters the raw Congress.gov titles array to only "Short Title" and
 * "Popular Title" entries, then sets them on the indexed document so
 * future text searches can match popular names like "SAVE Act".
 *
 * Safe to call even if the bill is not yet in the index (no-op in that case).
 */
export async function upsertBillShortTitles(
  billType: string,
  billNumber: string,
  congress: number,
  titles: import("@/types/congress").BillTitle[],
): Promise<void> {
  const shortTitles = titles
    .filter((t) => /short title|popular title/i.test(t.titleType))
    .map((t) => t.title)
    .filter(Boolean);

  if (shortTitles.length === 0) return;

  await ensureIndexes();
  const col = await getCollection<BillIndexDoc>(COLLECTION);
  await col.updateOne(
    { billType: billType.toUpperCase(), billNumber, congress },
    { $set: { shortTitles } },
  );
}

/**
 * Returns the number of bills indexed for a given congress.
 * Useful for health-checking whether the index has been seeded.
 */
export async function getBillIndexCount(congress: number): Promise<number> {
  const col = await getCollection<BillIndexDoc>(COLLECTION);
  return col.countDocuments({ congress });
}
