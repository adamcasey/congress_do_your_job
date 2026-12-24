"use client";

import { useState } from "react";
import { useBillDetails, useBillSummary, useRecentLegislation } from "@/hooks";
import { Bill } from "@/types/congress";
import { formatDate, stripHtmlTags, extractSentences } from "@/utils/dates";
import { Modal } from "@/components/ui/Modal";
import { BillTimeline } from "./BillTimeline";
import type { RecentBillsProps } from "./types";

export function RecentBills({ limit = 10, days = 7 }: RecentBillsProps) {
  const { data, loading, error } = useRecentLegislation({ limit, days });
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const { data: billDetails, loading: loadingDetails } = useBillDetails({
    billType: selectedBill?.type,
    billNumber: selectedBill?.number,
    congress: selectedBill?.congress,
    enabled: !!selectedBill,
  });

  const { data: summaryData, loading: summaryLoading } = useBillSummary({
    billType: selectedBill?.type,
    billNumber: selectedBill?.number,
    congress: selectedBill?.congress,
    enabled: !!selectedBill,
  });

  const handleExplainClick = (bill: Bill) => {
    setSelectedBill(bill);
  };

  const handleCloseModal = () => {
    setSelectedBill(null);
  };

  const getBillStatus = (bill: Bill): { label: string; classes: string } => {
    const neutral = "border-[var(--rule)] text-[var(--ink-2)]";
    const positive = "border-[var(--positive)] text-[var(--positive)]";
    const accent = "border-[var(--accent)] text-[var(--accent)]";

    if (!bill.latestAction) {
      return { label: "Unknown", classes: neutral };
    }

    const actionText = bill.latestAction.text.toLowerCase();

    if (actionText.includes("became public law") || actionText.includes("signed by president")) {
      return { label: "Passed", classes: positive };
    }

    if (actionText.includes("passed") || actionText.includes("agreed to")) {
      return { label: "Moved", classes: positive };
    }

    if (actionText.includes("placed on") || actionText.includes("calendar")) {
      return { label: "Scheduled", classes: accent };
    }

    if (actionText.includes("referred to")) {
      return { label: "In Committee", classes: neutral };
    }

    return { label: "Update", classes: neutral };
  };

  if (loading) {
    return (
      <div className="space-y-0 border-t border-[var(--rule)]">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse border-b border-[var(--rule)] py-5">
            <div className="h-4 w-3/4 rounded bg-[var(--rule-soft)]"></div>
            <div className="mt-2 h-3 w-1/2 rounded bg-[var(--rule-soft)]"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="border-l-2 border-[var(--accent)] bg-[var(--paper-2)] p-4 text-sm text-[var(--ink-2)]">
        Unable to load recent bills. {error}
      </div>
    );
  }

  if (!data || data.bills.length === 0) {
    return (
      <div className="border border-[var(--rule)] bg-[var(--paper-2)] p-4 text-sm text-[var(--ink-2)]">
        No recent legislative activity found.
      </div>
    );
  }

  return (
    <div className="border-t border-[var(--rule)]">
      {data.bills.map((bill) => {
        const status = getBillStatus(bill);

        return (
          <div
            key={`${bill.congress}-${bill.type}-${bill.number}`}
            className="group border-b border-[var(--rule)] py-5 transition-colors hover:bg-[var(--rule-soft)]/50"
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
                <h3 className="mt-2 text-[15px] font-semibold leading-snug text-[var(--ink)]">{bill.title}</h3>
                {bill.latestAction && (
                  <p className="mt-2 text-xs text-[var(--ink-2)]">
                    <span className="font-medium text-[var(--ink)]">Latest: </span>
                    {bill.latestAction.text}
                  </p>
                )}
                <p className="mt-1 text-xs text-[var(--ink-3)]">Updated {formatDate(bill.updateDate)}</p>
              </div>
              <button
                onClick={() => handleExplainClick(bill)}
                className="flex-shrink-0 border border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--paper-2)] transition hover:bg-[var(--accent)] hover:border-[var(--accent)]"
              >
                Explain
              </button>
            </div>
          </div>
        );
      })}

      {data.count > data.bills.length && (
        <p className="pt-4 text-center text-xs text-[var(--ink-3)]">
          Showing {data.bills.length} of {data.count} bills
        </p>
      )}

      <Modal
        isOpen={selectedBill !== null}
        onClose={handleCloseModal}
        title={selectedBill ? `${selectedBill.type} ${selectedBill.number}` : ""}
      >
        {loadingDetails ? (
          <div className="space-y-3">
            <div className="animate-pulse">
              <div className="h-4 w-3/4 rounded bg-slate-200"></div>
              <div className="mt-2 h-4 w-full rounded bg-slate-200"></div>
              <div className="mt-2 h-4 w-5/6 rounded bg-slate-200"></div>
            </div>
          </div>
        ) : billDetails ? (
          <div className="flex flex-col">
            <div className="space-y-4 p-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{billDetails.title}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Introduced: {formatDate(billDetails.introducedDate)}
                  {billDetails.sponsors && billDetails.sponsors.length > 0 && <> by {billDetails.sponsors[0].fullName}</>}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h4 className="text-sm font-semibold text-slate-900">What This Bill Does</h4>
                {summaryLoading ? (
                  <div className="mt-2 animate-pulse">
                    <div className="h-4 w-full rounded bg-slate-200"></div>
                    <div className="mt-2 h-4 w-5/6 rounded bg-slate-200"></div>
                  </div>
                ) : summaryData ? (
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{summaryData.summary}</p>
                ) : billDetails.summaries && billDetails.summaries.length > 0 ? (
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {extractSentences(stripHtmlTags(billDetails.summaries[0].text), 2)}
                  </p>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">Summary not available.</p>
                )}
              </div>
            </div>

            <BillTimeline bill={billDetails} />
          </div>
        ) : (
          <p className="text-sm text-slate-600">Failed to load bill details.</p>
        )}
      </Modal>
    </div>
  );
}
