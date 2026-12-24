import Link from "next/link";
import { METHODOLOGY_VERSION } from "@/services/scorecard-calculator";

export const metadata = {
  title: "Scorecard Methodology - Congress Do Your Job",
  description:
    "Transparent, documented methodology for how we calculate Productivity Scorecards for members of Congress.",
};

const categories = [
  {
    name: "Vote Participation",
    weight: 50,
    description:
      "The core job of a legislator is to show up and cast a vote. This score measures the percentage of roll-call votes a member participated in (Yea, Nay, or Present) out of the last 50 votes held. Not Voting counts as a miss.",
    formula: "votesParticipated / totalVotesSampled × 100",
    dataSource: "Congress.gov House roll-call vote records",
    notes: [
      "Based on a sample of the 50 most recent roll-call votes in the session.",
      "Not Voting is treated as a missed vote.",
      "Senate vote data is not yet available from Congress.gov — Senate members are scored on Bipartisan Engagement only.",
      "Members are not penalized if no votes are scheduled during the selected period.",
    ],
  },
  {
    name: "Bipartisan Engagement",
    weight: 50,
    description:
      "Measures the share of a member's legislative activity that crosses party lines. Two things count: bills they sponsored that attracted at least one co-sponsor from the other party, and bills from the other party that they chose to co-sign. A member where 40% or more of their legislative activity is bipartisan earns a perfect 100.",
    formula:
      "min(100, (crossPartyCosponsorships + bipartisanBillsSponsored) / (totalCosponsorships + totalBillsSponsored) × 250)",
    dataSource: "Congress.gov sponsored and co-sponsored legislation with party affiliation",
    notes: [
      "crossPartyCosponsorships: bills from the other party that this member co-signed.",
      "bipartisanBillsSponsored: own bills that attracted at least one cross-party co-sponsor.",
      "A member with zero bipartisan activity earns a 0 — there is no neutral baseline.",
      "Party affiliation is sourced from Congress.gov member records.",
    ],
  },
];

const gradeTable = [
  { range: "97–100", grade: "A+" },
  { range: "93–96", grade: "A" },
  { range: "90–92", grade: "A−" },
  { range: "87–89", grade: "B+" },
  { range: "83–86", grade: "B" },
  { range: "80–82", grade: "B−" },
  { range: "77–79", grade: "C+" },
  { range: "73–76", grade: "C" },
  { range: "70–72", grade: "C−" },
  { range: "67–69", grade: "D+" },
  { range: "63–66", grade: "D" },
  { range: "60–62", grade: "D−" },
  { range: "0–59", grade: "F" },
];

export default function MethodologyPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)]">
      <div className="border-b border-[var(--rule)]">
        <div className="mx-auto max-w-3xl px-5 py-12">
          <Link
            href="/scorecard"
            className="text-sm text-[var(--ink-3)] hover:text-[var(--ink)] transition-colors mb-6 inline-block"
          >
            ← Back to scorecards
          </Link>
          <h1 className="ts-display text-[clamp(1.75rem,5vw,3.5rem)] text-[var(--ink)]">
            Methodology.
          </h1>
          <p className="mt-4 text-[var(--ink-2)] text-lg leading-relaxed text-pretty">
            Scores are calculated from two verifiable metrics: showing up to vote, and working across the aisle.
            Nothing else.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 text-xs text-[var(--ink-3)] border border-[var(--rule)] rounded-full px-3 py-1.5">
            <span>Methodology version {METHODOLOGY_VERSION}</span>
            <span aria-hidden>·</span>
            <a
              href="https://github.com"
              className="text-[var(--ink-2)] underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Version history on GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 py-14 space-y-16">
        <section>
          <h2 className="ts-display text-2xl text-[var(--ink)] mb-5">Core Principles</h2>
          <ul className="space-y-4 text-[var(--ink-2)]">
            <li className="flex gap-3">
              <span className="text-[var(--ink-3)] mt-0.5" aria-hidden>—</span>
              <span>
                <strong className="text-[var(--ink)]">Verifiable only.</strong> Every data point traces to an
                official government record. We score what legislators DO, not what they say.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-[var(--ink-3)] mt-0.5" aria-hidden>—</span>
              <span>
                <strong className="text-[var(--ink)]">Non-partisan.</strong> Party affiliation is never a scoring
                factor. We measure bipartisanship as a positive behavior, not partisanship as a negative one.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-[var(--ink-3)] mt-0.5" aria-hidden>—</span>
              <span>
                <strong className="text-[var(--ink)]">Simple and honest.</strong> Two scores. No neutral baselines.
                A member who shows up and works across the aisle earns a high score. A member who doesn&apos;t
                earns a low one.
              </span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="ts-display text-2xl text-[var(--ink)] mb-4">Category Weights</h2>
          <p className="text-[var(--ink-2)] mb-5">
            The overall score is an equal-weight average of two categories. For Senate members, Vote Participation
            data is unavailable; Bipartisan Engagement carries 100% of the score.
          </p>
          <div className="border border-[var(--rule)] overflow-hidden rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-[var(--rule-soft)] border-b border-[var(--rule)]">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-[var(--ink-2)]">Category</th>
                  <th className="text-right px-5 py-3 font-medium text-[var(--ink-2)]">Weight (House)</th>
                  <th className="text-right px-5 py-3 font-medium text-[var(--ink-2)]">Weight (Senate)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule-soft)]">
                {categories.map((cat) => (
                  <tr key={cat.name} className="bg-[var(--paper-2)]">
                    <td className="px-5 py-3 text-[var(--ink)]">{cat.name}</td>
                    <td className="px-5 py-3 text-right font-semibold text-[var(--ink)]">{cat.weight}%</td>
                    <td className="px-5 py-3 text-right font-semibold text-[var(--ink-3)]">
                      {cat.name === "Vote Participation" ? "N/A" : "100%"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-10">
          <h2 className="ts-display text-2xl text-[var(--ink)]">Category Details</h2>
          {categories.map((cat) => (
            <div key={cat.name} className="border border-[var(--rule)] rounded-lg p-6 space-y-4 bg-[var(--paper-2)]">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold text-[var(--ink)]">{cat.name}</h3>
                <span className="flex-shrink-0 text-xs font-medium text-[var(--ink-2)] border border-[var(--rule)] rounded-full px-3 py-0.5">
                  {cat.weight}% of total
                </span>
              </div>

              <p className="text-[var(--ink-2)] leading-relaxed">{cat.description}</p>

              <div className="space-y-3">
                <div className="bg-[var(--rule-soft)] border border-[var(--rule)] px-5 py-4 rounded-md">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)] mb-2">
                    Formula
                  </p>
                  <p
                    className="text-[15px] text-[var(--ink)] leading-relaxed italic"
                    style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
                  >
                    {cat.formula}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="bg-[var(--rule-soft)] p-4 rounded-md">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)] mb-1">
                      Data Source
                    </p>
                    <p className="text-sm text-[var(--ink-2)]">{cat.dataSource}</p>
                  </div>
                  <div className="bg-[var(--rule-soft)] p-4 rounded-md">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)] mb-1">
                      Notes
                    </p>
                    <ul className="space-y-1">
                      {cat.notes.map((note, i) => (
                        <li key={i} className="flex gap-2 text-sm text-[var(--ink-2)]">
                          <span className="text-[var(--ink-3)] flex-shrink-0 mt-px" aria-hidden>·</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section>
          <h2 className="ts-display text-2xl text-[var(--ink)] mb-4">Grade Scale</h2>
          <p className="text-[var(--ink-2)] mb-5">
            Numerical scores (0–100) are converted to letter grades using a standard academic scale.
          </p>
          <div className="border border-[var(--rule)] overflow-hidden rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-[var(--rule-soft)] border-b border-[var(--rule)]">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-[var(--ink-2)]">Score Range</th>
                  <th className="text-left px-5 py-3 font-medium text-[var(--ink-2)]">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule-soft)]">
                {gradeTable.map(({ range, grade }) => (
                  <tr key={grade} className="bg-[var(--paper-2)]">
                    <td className="px-5 py-2.5 text-[var(--ink-2)]">{range}</td>
                    <td className="px-5 py-2.5 font-semibold text-[var(--ink)]">{grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="ts-display text-2xl text-[var(--ink)] mb-4">Data Limitations</h2>
          <div className="border-l-2 border-[var(--accent)] pl-5 py-1 text-sm text-[var(--ink-2)] space-y-3">
            <p>
              <strong className="text-[var(--ink)]">Vote participation is a sample.</strong> Participation is
              calculated from the 50 most recent roll-call votes. This is an accurate proxy for recent performance
              but does not cover the entire session.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Senate participation is unavailable.</strong> Congress.gov does
              not yet expose Senate roll-call vote data through the same API. Senate members are scored only on
              Bipartisan Engagement until this data source is integrated.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Not a complete picture.</strong> Constituent casework, private
              negotiations, and informal cross-aisle collaboration are difficult to quantify from public records
              alone.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Corrections welcome.</strong> If you believe a score contains
              an error, use the community correction form. All corrections are reviewed with supporting evidence
              before any change is made.
            </p>
          </div>
        </section>

        <section className="border-t border-[var(--rule)] pt-8">
          <p className="text-[var(--ink-3)] text-sm">
            Have questions about this methodology?{" "}
            <Link
              href="/about"
              className="text-[var(--ink-2)] underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Learn more about our approach
            </Link>{" "}
            or review the{" "}
            <a
              href="https://github.com"
              className="text-[var(--ink-2)] underline underline-offset-2 hover:text-[var(--ink)]"
            >
              source code and test suite
            </a>{" "}
            for the scoring engine.
          </p>
        </section>
      </div>
    </main>
  );
}
