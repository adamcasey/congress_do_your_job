import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { FilingTimeline } from "@/components/legislation/FilingTimeline";
import type { Bill } from "@/types/congress";
import { createQueryWrapper } from "../test-utils";

afterEach(() => vi.unstubAllGlobals());

it("interleaves filings and actions by date and identifies the bill for every event", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ success: true, data: [
    { type: "HR", number: "11170", introducedDate: "2026-12-03", actions: [] },
    { type: "HR", number: "9137", introducedDate: "2026-10-01",
      actions: [{ actionDate: "2026-12-05", text: "Committee hearing" }] },
  ] })));
  render(<FilingTimeline bill={{ type: "HR", number: "11170", congress: 119 } as Bill} />, {
    wrapper: createQueryWrapper(),
  });
  const entries = await screen.findAllByRole("listitem");
  expect(entries.map((entry) => entry.textContent)).toEqual([
    "HR 9137 · 2026-10-01Introduced",
    "HR 11170 · 2026-12-03Introduced",
    "HR 9137 · 2026-12-05Committee hearing",
  ]);
});
