"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/lib/api-response";
import type { Bill } from "@/types/congress";
import type { FilingHistory } from "@/types/legislation";

export function FilingTimeline({ bill }: { bill: Bill }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["billFilings", bill.congress, bill.type, bill.number],
    queryFn: async () => {
      const params = new URLSearchParams({ type: bill.type, number: bill.number, congress: String(bill.congress) });
      const response = await fetch(`/api/v1/legislation/bill/filings?${params}`);
      const result: ApiResponse<FilingHistory[]> = await response.json();
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    staleTime: 10 * 60 * 1000,
  });
  const events = (data ?? []).flatMap((filing) => {
    const actions = [{ actionDate: filing.introducedDate, text: "Introduced" }, ...filing.actions];
    return actions.map((action) => ({ ...action, label: `${filing.type} ${filing.number}` }));
  }).sort((a, b) => (a.actionDate || "9999").localeCompare(b.actionDate || "9999")
    || a.label.localeCompare(b.label, "en", { numeric: true }));

  return (
    <section className="border-t border-slate-200 p-4" aria-label="Filing history">
      <h3 className="mb-3 font-semibold text-slate-900">Filing history</h3>
      {isPending && <p role="status">Loading filing history…</p>}
      {isError && <p role="status">Filing history is unavailable.</p>}
      {data?.some((filing) => filing.incomplete) && <p role="status">Some filing history is unavailable.</p>}
      <ol className="space-y-3 border-l border-slate-300 pl-4 text-sm">
        {events.map((event, index) => (
          <li key={index}>
            <strong>{event.label}</strong> · {event.actionDate || "Date unavailable"}
            <p>{event.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
