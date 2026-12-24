import type { Metadata } from "next";
import { PetitionCard } from "@/components/petitions/PetitionCard";
import { BackButton } from "@/components/ui";
import type { PetitionSummary } from "@/types/petition";
import type { ApiResponse } from "@/lib/api-response";

export const metadata: Metadata = {
  title: "Petitions — Congress Do Your Job",
  description: "Send neutral, pre-written letters to your representatives. Make your voice heard without the theater.",
};

async function getPetitions(): Promise<PetitionSummary[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/v1/petitions`, {
      next: { revalidate: 300 },
    });
    const result = (await res.json()) as ApiResponse<{ petitions: PetitionSummary[] }>;
    if (!result.success) return [];
    return result.data.petitions;
  } catch {
    return [];
  }
}

export default async function PetitionsPage() {
  const petitions = await getPetitions();

  return (
    <main className="min-h-screen bg-[var(--paper)]">
      <section className="mx-auto max-w-5xl px-5 py-12 md:py-16">
        <BackButton href="/">Back to home</BackButton>

        <header className="mt-8 border-b border-[var(--rule)] pb-10">
          <h1 className="ts-display text-[clamp(2rem,6vw,4.25rem)] text-[var(--ink)] break-words">
            Petitions.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[var(--ink-2)] text-pretty">
            Pre-written, neutral letters to your representatives. No drama — just requests to do the job.
          </p>
        </header>

        <div className="mt-10">
          {petitions.length === 0 ? (
            <div className="border border-dashed border-[var(--rule)] py-20 text-center rounded-lg">
              <p className="text-[var(--ink-3)]">No active petitions right now. Check back soon.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {petitions.map((petition) => (
                <PetitionCard key={petition.id} petition={petition} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
