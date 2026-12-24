import { expect, it, vi } from "vitest";
import { searchBillsByTitle } from "@/lib/bill-index";
import { getCollection } from "@/lib/mongodb";

vi.mock("@/lib/mongodb", () => ({ getCollection: vi.fn() }));

it("keeps word candidates even when the quoted phrase returns a bill", async () => {
  const find = vi.fn(({ $text }: { $text: { $search: string } }) => {
    const phrase = $text.$search.startsWith('"');
    const cursor = {
      sort: () => cursor,
      limit: () => cursor,
      toArray: async () => [{ billNumber: phrase ? "11170" : "9137", title: "Protect College Sports Act" }],
    };
    return cursor;
  });
  vi.mocked(getCollection).mockResolvedValue({ find, createIndex: vi.fn(), dropIndex: vi.fn() } as never);
  const bills = await searchBillsByTitle("protect college");
  expect(bills.map((bill) => bill.number).sort()).toEqual(["11170", "9137"]);
});
