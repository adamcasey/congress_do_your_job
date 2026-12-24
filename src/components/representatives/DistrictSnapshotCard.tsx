"use client";

import { useDistrictSnapshot } from "@/hooks";

interface DistrictSnapshotCardProps {
  state?: string;
  district?: string;
  isPlaceholder?: boolean;
}

export function DistrictSnapshotCard({ state, district, isPlaceholder = false }: DistrictSnapshotCardProps) {
  const { data, loading } = useDistrictSnapshot({ state, district, isPlaceholder });

  const formatPopulation = (pop: number | null): string => {
    if (!pop) return "N/A";
    if (pop >= 1000000) return `${(pop / 1000000).toFixed(1)}M`;
    if (pop >= 1000) return `${Math.round(pop / 1000)}k`;
    return pop.toLocaleString();
  };

  const displayData = isPlaceholder
    ? { districtName: "Missouri - 02", population: 766000, medianAge: 38, nextElection: "Nov 2026" }
    : data;

  return (
    <div className="flex h-[200px] flex-col overflow-hidden border border-[var(--rule)] bg-[var(--paper-2)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">District snapshot</p>
          <h4 className="mt-1 text-base font-semibold leading-snug text-[var(--ink)]">
            {loading ? "Loading…" : displayData?.districtName || "District data unavailable"}
          </h4>
        </div>
        {isPlaceholder && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">Example</span>
        )}
      </div>
      <div className="mt-4 grid gap-2 text-xs text-[var(--ink-2)]">
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-3)]">Population</span>
          <span className="text-sm font-semibold text-[var(--ink)]">
            {loading ? "…" : formatPopulation(displayData?.population || null)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-3)]">Median age</span>
          <span className="text-sm font-semibold text-[var(--ink)]">{loading ? "…" : displayData?.medianAge || "N/A"}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-3)]">Next election</span>
          <span className="text-sm font-semibold text-[var(--ink)]">{loading ? "…" : displayData?.nextElection || "N/A"}</span>
        </div>
      </div>
      {isPlaceholder && <p className="mt-auto pt-2 text-[11px] text-[var(--ink-3)]">District stats appear after lookup.</p>}
      {!isPlaceholder && data?.error && <p className="mt-auto pt-2 text-[11px] text-[var(--accent)]">{data.error}</p>}
    </div>
  );
}
