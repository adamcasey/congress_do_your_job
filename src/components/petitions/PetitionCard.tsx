import Link from "next/link";
import type { PetitionCardProps } from "./types";

export function PetitionCard({ petition }: PetitionCardProps) {
  const isActive = petition.status === "active";

  return (
    <Link
      href={`/petitions/${petition.slug}`}
      className="group block border border-[var(--rule)] bg-[var(--paper-2)] p-6 rounded-lg transition hover:border-[var(--ink-3)]"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">
          {petition.category}
        </span>
        {!isActive && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">
            {petition.status}
          </span>
        )}
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
        {petition.title}
      </h3>
      <p className="mt-2 text-sm text-[var(--ink-2)] line-clamp-2 leading-relaxed">{petition.description}</p>

      <div className="mt-5">
        {petition.goal ? (
          <>
            <div className="flex items-center justify-between text-xs text-[var(--ink-3)] mb-1.5">
              <span className="text-[var(--ink-2)] font-semibold">
                {petition.signatureCount.toLocaleString()} signatures
              </span>
              <span>Goal: {petition.goal.toLocaleString()}</span>
            </div>
            <div className="h-1.5 w-full bg-[var(--rule-soft)] overflow-hidden rounded-full">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${petition.progressPercentage}%` }}
              />
            </div>
          </>
        ) : (
          <p className="text-sm text-[var(--ink-2)]">
            <span className="font-semibold text-[var(--ink)]">
              {petition.signatureCount.toLocaleString()}
            </span>{" "}
            signatures
          </p>
        )}
      </div>
    </Link>
  );
}
