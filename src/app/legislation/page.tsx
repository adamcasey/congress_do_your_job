import { BackButton } from "@/components/ui";
import { LegislationSearch } from "@/components/legislation/LegislationSearch";

export const metadata = {
  title: "Legislation - Congress Do Your Job",
  description:
    "Search and track federal legislation. See what bills are moving through Congress, their current status, and plain-English summaries.",
};

export default function LegislationPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)]">
      <section className="mx-auto max-w-5xl px-5 py-12 md:py-16">
        <BackButton href="/">Back to home</BackButton>

        <header className="mt-8 border-b border-[var(--rule)] pb-10">
          <h1 className="ts-display text-[clamp(2rem,6vw,4.25rem)] text-[var(--ink)] break-words">
            Legislation.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[var(--ink-2)] text-pretty">
            Search federal bills by number, title, or keyword. Each result shows a plain-English summary and
            where the bill stands in Congress.
          </p>
        </header>

        <div className="mt-10">
          <LegislationSearch />
        </div>

        <footer className="mt-16 border-t border-[var(--rule)] pt-6">
          <p className="text-sm text-[var(--ink-3)]">
            Records from{" "}
            <a
              href="https://api.congress.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-2)] underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Congress.gov
            </a>
            . Summaries generated from official CRS text.
          </p>
        </footer>
      </section>
    </main>
  );
}
