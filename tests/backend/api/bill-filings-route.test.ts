import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/v1/legislation/bill/filings/route";
import { getCollection } from "@/lib/mongodb";
import { getBillActions } from "@/lib/congress-api";

vi.mock("@/lib/mongodb", () => ({ getCollection: vi.fn() }));
vi.mock("@/lib/congress-api", () => ({ getBillActions: vi.fn(), getBill: vi.fn() }));
vi.mock("@/lib/cache", () => ({
  buildCacheKey: () => "key",
  CacheTTL: { LEGISLATIVE_DATA: 300 },
  getOrFetch: async (_: string, fetcher: () => Promise<unknown>) => ({ data: await fetcher() }),
}));

describe("bill filing history", () => {
  it("resolves the full indexed headline group and follows action pagination", async () => {
    const selected = { billType: "HR", billNumber: "11170", congress: 119, introducedDate: "2026-12-03",
      shortTitles: ["Protect College Sports Act of 2026"], title: "Sports Media Program" };
    const sibling = { ...selected, billNumber: "9137", shortTitles: [], title: "PROTECT COLLEGE SPORTS ACT OF 2026." };
    const different = { ...selected, billNumber: "42", shortTitles: ["College Connectivity Act"] };
    const find = vi.fn().mockReturnValue({ toArray: async () => [selected, different, sibling] });
    vi.mocked(getCollection).mockResolvedValue({ findOne: async () => selected, find } as never);
    vi.mocked(getBillActions)
      .mockResolvedValueOnce({ actions: [{ actionDate: "2026-12-10", text: "Vote" }], pagination: { next: "next", count: 2 } })
      .mockResolvedValueOnce({ actions: [{ actionDate: "2026-12-04", text: "Hearing" }] })
      .mockResolvedValueOnce({ actions: [] });
    const result = await GET(new NextRequest("https://app.test/?congress=119&type=hr&number=11170"));
    const { data } = await result.json();
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ congress: 119 }));
    expect(data.map((bill: { number: string }) => bill.number)).toEqual(["11170", "9137"]);
    expect(data[0].actions).toHaveLength(2);
    expect(getBillActions).toHaveBeenCalledWith("HR", "11170", 119, { limit: 250, offset: 1 });
  });
});
