import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { PetitionSignForm } from "@/components/petitions/PetitionSignForm";
import type { PetitionDetail } from "@/types/petition";
import type { ApiResponse } from "@/lib/api-response";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getPetition(slug: string): Promise<{ petition: PetitionDetail; hasSigned: boolean } | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/v1/petitions/${slug}`, {
      next: { revalidate: 300 },
    });
    if (res.status === 404) return null;
    const result = (await res.json()) as ApiResponse<{ petition: PetitionDetail; hasSigned: boolean }>;
    if (!result.success) return null;
    return result.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPetition(slug);
  if (!data) return { title: "Petition not found" };
  return {
    title: `${data.petition.title} — Congress Do Your Job`,
    description: data.petition.description,
  };
}

export default async function PetitionDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPetition(slug);

  if (!data) notFound();

  const { petition, hasSigned } = data;

  return (
    <main className="min-h-screen bg-[var(--paper)]">
      <section className="mx-auto max-w-3xl px-5 py-12 md:py-16">
        <Link
          href="/petitions"
          className="inline-flex items-center gap-2 text-sm text-[var(--ink-3)] hover:text-[var(--ink)] transition"
        >
          ← All petitions
        </Link>

        <header className="mt-8 border-b border-[var(--rule)] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">
            {petition.category}
          </p>
          <h1 className="ts-display mt-3 text-[clamp(1.75rem,4.5vw,3rem)] text-[var(--ink)] break-words">
            {petition.title}
          </h1>
          <p className="mt-4 text-[17px] text-[var(--ink-2)] leading-relaxed text-pretty">
            {petition.description}
          </p>

          <div className="mt-6">
            {petition.goal ? (
              <>
                <div className="flex items-center justify-between text-sm text-[var(--ink-3)] mb-2">
                  <span className="font-semibold text-[var(--ink)]">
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
        </header>

        <section className="mt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)] mb-3">
            Letter template
          </p>
          <div className="border border-[var(--rule)] bg-[var(--paper-2)] px-6 py-5 text-sm text-[var(--ink-2)] whitespace-pre-wrap leading-relaxed font-mono rounded-md">
            {petition.letterTemplate}
          </div>
          <p className="mt-2 text-xs text-[var(--ink-3)]">
            This template is sent on your behalf. You may add a brief personal note below.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="ts-display text-2xl text-[var(--ink)] mb-5">Add your signature</h2>
          <PetitionSignForm petition={petition} initialHasSigned={hasSigned} />
        </section>
      </section>
    </main>
  );
}
