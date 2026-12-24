import { BackButton } from "@/components/ui";
import { ScorecardLookup } from "@/components/scorecard";
import Link from "next/link";

export const metadata = {
  title: "Productivity Scorecards - Congress Do Your Job",
  description:
    "Look up Civility & Productivity Scorecards for any current member of Congress. Objective, transparent scoring based on attendance, legislation, bipartisanship, and more.",
};

export default function ScorecardPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)]">
      <section className="mx-auto max-w-5xl px-5 py-12 md:py-16">
        <BackButton href="/">Back to home</BackButton>

        <header className="mt-8 border-b border-[var(--rule)] pb-10">
          <h1 className="ts-display text-[clamp(2rem,6vw,4.25rem)] text-[var(--ink)] break-words">
            Scorecards.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[var(--ink-2)] text-pretty">
            Objective, transparent scores for every current member of Congress — based on what they actually do,
            not what they say.
          </p>
        </header>

        <div className="mt-10">
          <ScorecardLookup />
        </div>

        <footer className="mt-16 border-t border-[var(--rule)] pt-6 space-y-2">
          <p className="text-sm text-[var(--ink-3)]">
            Scores calculated from official Congress.gov records.{" "}
            <Link
              href="/scorecard/methodology"
              className="text-[var(--ink-2)] underline underline-offset-2 hover:text-[var(--ink)]"
            >
              View full methodology
            </Link>
          </p>
          <p className="text-xs text-[var(--ink-3)]">
            Some categories (committee hearings, civility, theater ratio) use neutral defaults while additional
            data sources come online. Data transparency is shown in each score breakdown.
          </p>
        </footer>
      </section>
    </main>
  );
}
