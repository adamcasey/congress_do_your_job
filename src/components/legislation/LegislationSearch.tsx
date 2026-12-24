"use client";

import { useState } from "react";
import { billHeadline } from "@/lib/bill-title";
import { Bill } from "@/types/congress";
import { BillDetailModal } from "./BillDetailModal";
import { useDebounce, useLegislationSearch } from "@/hooks";
import { formatDate } from "@/utils/dates";
import { SearchBar } from "@/components/ui";

function getBillStatus(bill: Bill): { label: string; classes: string } {
  const neutral = "border-[var(--rule)] text-[var(--ink-2)]";
  const positive = "border-[var(--positive)] text-[var(--positive)]";
  const accent = "border-[var(--accent)] text-[var(--accent)]";
  if (!bill.latestAction) return { label: "Unknown", classes: neutral };
  const action = bill.latestAction.text.toLowerCase();
  if (action.includes("became public law") || action.includes("signed by president")) {
    return { label: "Passed", classes: positive };
  }
  if (action.includes("passed") || action.includes("agreed to")) return { label: "Moved", classes: positive };
  if (action.includes("placed on") || action.includes("calendar")) return { label: "Scheduled", classes: accent };
  if (action.includes("referred to")) return { label: "In Committee", classes: neutral };
  return { label: "Update", classes: neutral };
}

export function LegislationSearch() {
  const [query, setQuery] = useState("");
  const [selectedBill, setSelectedBill] = useState<{ bill: Bill; grouped: boolean } | null>(null);

  const debouncedQuery = useDebounce(query, 400);

  const { data, isFetching, isFetchingNextPage, fetchNextPage, hasNextPage, error } =
    useLegislationSearch(debouncedQuery);

  const allBills = data?.pages.flatMap((p) => p.bills) ?? [];
  const seen = new Set<string>();
  const bills = allBills.filter((bill) => {
    const key = `${bill.congress}-${(bill.type ?? "").toLowerCase()}-${bill.number}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const totalCount = data?.pages[0]?.count ?? 0;
  const isSearching = debouncedQuery.length >= 2;

  const handleQueryChange = (value: string) => {
    setQuery(value);
  };

  const handleExplain = (bill: Bill) => {
    setSelectedBill({ bill, grouped: data?.pages[0]?.grouped === true });
  };

  const handleCloseModal = () => {
    setSelectedBill(null);
  };

  const handleLoadMore = () => {
    fetchNextPage();
  };

  const loading = isFetching && !isFetchingNextPage;

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <SearchBar
        id="legislation-search"
        label="Search legislation"
        labelClassName="sr-only"
        value={query}
        onChange={handleQueryChange}
        placeholder="Search bills by keyword, topic, or bill number…"
        isLoading={loading}
      />

      <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
          {isSearching ? `Results for "${debouncedQuery}"` : "Recent Activity"}
        </h3>
        {!loading && bills.length > 0 && (
          <span className="text-xs text-[var(--ink-3)]">
            {isSearching ? `${bills.length} of ${totalCount} bills` : `${bills.length} bills`}
          </span>
        )}
      </div>

      {error && !loading && (
        <div className="border-l-2 border-[var(--accent)] bg-[var(--paper-2)] px-4 py-3 text-sm text-[var(--ink-2)]">
          {error instanceof Error ? error.message : "Failed to load legislation. Please try again."}
        </div>
      )}

      {loading && (
        <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse py-5">
              <div className="h-4 w-3/4 rounded bg-[var(--rule-soft)]" />
              <div className="mt-2 h-3 w-1/2 rounded bg-[var(--rule-soft)]" />
            </div>
          ))}
        </div>
      )}

      {!loading && !error && bills.length === 0 && (
        <div className="border border-dashed border-[var(--rule)] p-6 text-center text-sm text-[var(--ink-3)]">
          {isSearching ? `No bills found matching "${debouncedQuery}".` : "No recent legislative activity found."}
        </div>
      )}

      {!loading && bills.length > 0 && (
        <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
          {bills.map((bill) => {
            const status = getBillStatus(bill);
            return (
              <div
                key={`${bill.congress}-${bill.type}-${bill.number}`}
                className="group py-5 transition-colors hover:bg-[var(--rule-soft)]/50"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">
                        {bill.type} {bill.number}
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${status.classes}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[15px] font-semibold leading-snug text-[var(--ink)]">{billHeadline(bill)}</h3>
                    {bill.shortTitles && bill.shortTitles.length > 1 && (
                      <p className="mt-0.5 text-xs leading-snug text-[var(--ink-3)]">
                        {bill.shortTitles.reduce((longest, title) => (title.length >= longest.length ? title : longest))}
                      </p>
                    )}
                    {bill.latestAction && (
                      <p className="mt-2 text-xs text-[var(--ink-2)]">
                        <span className="font-medium text-[var(--ink)]">Latest: </span>
                        {bill.latestAction.text}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[var(--ink-3)]">Updated {formatDate(bill.updateDate)}</p>
                  </div>
                  <button
                    onClick={() => handleExplain(bill)}
                    className="flex-shrink-0 border border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--paper-2)] transition hover:bg-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    Explain
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && hasNextPage && (
        <div className="flex justify-center pt-2">
          <button
            onClick={handleLoadMore}
            disabled={isFetchingNextPage}
            className="border border-[var(--ink)] px-6 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--paper-2)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isFetchingNextPage ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--rule)] border-t-[var(--ink)]" />
                Loading…
              </span>
            ) : (
              "Load More"
            )}
          </button>
        </div>
      )}

      {/* Bill detail modal */}
      {selectedBill && <BillDetailModal bill={selectedBill.bill} grouped={selectedBill.grouped} onClose={handleCloseModal} />}
    </div>
  );
}
