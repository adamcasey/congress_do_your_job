import { BackButton } from "@/components/ui";
import { RepresentativeLookup } from "@/components/representatives/RepresentativeLookup";

export const metadata = {
  title: "Find Your Representatives - Congress Do Your Job",
  description: "Look up your federal representatives by address. Find your senators and house representatives.",
};

export default function RepresentativesPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)]">
      <section className="mx-auto max-w-5xl px-5 py-12 md:py-16">
        <BackButton href="/">Back to home</BackButton>

        <header className="mt-8 border-b border-[var(--rule)] pb-10">
          <h1 className="ts-display text-[clamp(2rem,6vw,4.25rem)] text-[var(--ink)] break-words">
            Your representatives.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[var(--ink-2)] text-pretty">
            See who represents you in Congress and reach out directly.
          </p>
        </header>

        <div className="mt-10">
          <RepresentativeLookup />
        </div>

        <footer className="mt-16 border-t border-[var(--rule)] pt-6 space-y-2">
          <p className="text-sm text-[var(--ink-3)]">
            Powered by the 5 Calls API. Your address is not stored and is only used for lookup.
          </p>
          <p className="text-xs text-[var(--ink-3)]">Federal representatives only (House &amp; Senate).</p>
        </footer>
      </section>
    </main>
  );
}
