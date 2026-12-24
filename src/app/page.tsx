"use client";

import Link from "next/link";
import Image from "next/image";
import { BudgetCountdown } from "@/components/BudgetCountdown";
import { RecentBills } from "@/components/legislation/RecentBills";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { useCongressStats } from "@/hooks";

const DAY_MS = 1000 * 60 * 60 * 24;

type Status = "advanced" | "passed" | "stalled" | "overdue" | "scheduled" | "update";

type BriefingItem = { title: string; summary: string; status: Status; detail: string };
type ChoreItem = { title: string; due: string; status: Status; impact: string; source: string; sourceUrl?: string };
type Official = { name: string; office: string; score: number; attendance: string; civilityNotes: string };
type CivicAction = { title: string; summary: string; level: string; action: string };

const weeklyBriefing: BriefingItem[] = [
  {
    title: "Appropriations: Senate advanced 7 of 12 spending bills",
    summary: "Committee marked up Transportation and Energy packages with near-unanimous votes.",
    status: "advanced",
    detail: "Next: full Senate consideration. House versions still pending.",
  },
  {
    title: "FAA reauthorization still awaiting floor time",
    summary: "Renewal remains stalled while temporary extension covers airport operations.",
    status: "stalled",
    detail: "Deadline approaching; no confirmed debate window.",
  },
  {
    title: "Disaster aid supplemental cleared the House",
    summary: "Passed with broad support after amendment debate focused on reporting requirements.",
    status: "passed",
    detail: "Heads to Senate; agency funding needs to be released before October.",
  },
  {
    title: "AI framework hearing held in Senate Commerce",
    summary: 'Experts testified on transparency standards; draft bill promised "before recess."',
    status: "update",
    detail: "Committee staff compiling recommendations; no vote scheduled.",
  },
];

const deadlines: BriefingItem[] = [
  {
    title: "Government funding runs out",
    summary: "Current stopgap expires; House has 4 of 12 bills drafted, none on floor calendar.",
    status: "overdue",
    detail: "Congressional Research Service notes seven-day notice needed for orderly transition.",
  },
  {
    title: "National Flood Insurance Program renewal",
    summary: "Short-term extension expires; lapse would pause new policies.",
    status: "overdue",
    detail: "Floor time not yet reserved in either chamber.",
  },
  {
    title: "Defense authorization conference report",
    summary: "Chambers still reconciling procurement sections; conferees not announced.",
    status: "scheduled",
    detail: 'Leaders said "before end of month," but no public timeline released.',
  },
];

const choreList: ChoreItem[] = [
  {
    title: "FAA Reauthorization (multi-year)",
    due: "Past due — temporary patch ends in weeks",
    status: "overdue",
    impact: "Keeps airports, safety inspectors, and modernization projects funded.",
    source: "Congress.gov",
    sourceUrl:
      "https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22FAA+reauthorization%22%7D",
  },
  {
    title: "Appropriations × 12",
    due: "Next shutdown date: 4 weeks",
    status: "scheduled",
    impact: "Full-year budgets prevent automatic cuts and agency slowdowns.",
    source: "Congress.gov",
    sourceUrl: "https://www.congress.gov/appropriations",
  },
  {
    title: "Defense Authorization (NDAA)",
    due: "Conference report pending",
    status: "advanced",
    impact: "Sets pay, procurement, and policy guidance for the services.",
    source: "Congress.gov",
    sourceUrl:
      "https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22National+Defense+Authorization+Act%22%7D",
  },
  {
    title: "Data privacy baseline",
    due: "Draft expected; no vote scheduled",
    status: "stalled",
    impact: "National rules for data handling and consumer transparency.",
    source: "Congress.gov",
    sourceUrl:
      "https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22data+privacy%22%7D",
  },
];

const officials: Official[] = [
  {
    name: "Jordan Lee",
    office: "U.S. Senator — Mid-Atlantic",
    score: 86,
    attendance: "98% votes · 94% committee",
    civilityNotes: "No recorded decorum issues this session.",
  },
  {
    name: "Avery Chen",
    office: "U.S. Representative — 7th District",
    score: 72,
    attendance: "93% votes · 88% committee",
    civilityNotes: "Filed 3 bipartisan co-sponsor clusters in June.",
  },
  {
    name: "Samira Patel",
    office: "U.S. Senator — Southwest",
    score: 64,
    attendance: "89% votes · 80% committee",
    civilityNotes: "One formal warning for withdrawn remarks; resolved.",
  },
];

const civicActions: CivicAction[] = [
  {
    title: "Letter: Finish full-year budgets",
    summary: "A neutral note reminding members to move all 12 appropriations bills before the next deadline.",
    level: "Federal",
    action: "Send to your delegation",
  },
  {
    title: "Petition: Publish hearing materials on time",
    summary: "Asks committees to post witness lists, slides, and recordings within 48 hours of each hearing.",
    level: "Congressional committees",
    action: "Add your name",
  },
  {
    title: "Alert: Track FAA reauthorization",
    summary: "Get updates when the reauthorization bill moves committees or is scheduled for floor debate.",
    level: "Federal aviation policy",
    action: "Start tracking",
  },
];

const statusTone: Record<Status, string> = {
  advanced: "text-[var(--positive)]",
  passed: "text-[var(--positive)]",
  stalled: "text-[var(--accent)]",
  overdue: "text-[var(--accent)]",
  scheduled: "text-[var(--ink-2)]",
  update: "text-[var(--ink-3)]",
};

const statusLabel: Record<Status, string> = {
  advanced: "Moved",
  passed: "Passed",
  stalled: "Stalled",
  overdue: "Overdue",
  scheduled: "Scheduled",
  update: "Update",
};

function StatusMark({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${statusTone[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {statusLabel[status]}
    </span>
  );
}

function getBudgetStats(dateString: string) {
  const parsed = Date.parse(dateString);
  if (!Number.isFinite(parsed)) return { daysSinceBudget: 0, lastBudgetDateLabel: "unknown" };
  const daysSinceBudget = Math.max(0, Math.floor((Date.now() - parsed) / DAY_MS));
  const lastBudgetDateLabel = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(parsed));
  return { daysSinceBudget, lastBudgetDateLabel };
}

const showBudgetTimer = process.env.NEXT_PUBLIC_SHOW_BUDGET_TIMER === "true";

export default function Home() {
  const { data: statsData, loading: statsLoading } = useCongressStats();

  const lastBudgetDate = process.env.NEXT_PUBLIC_BUDGET_LAST_PASSED_DATE ?? "2024-03-23";
  const { daysSinceBudget, lastBudgetDateLabel } = getBudgetStats(lastBudgetDate);

  const billsValue = statsLoading ? "…" : (statsData?.billsAdvancedThisWeek?.toString() ?? "—");
  const billsChangeLabel = (() => {
    if (!statsData) return "…";
    const diff = statsData.billsChange;
    if (diff === 0) return "same as last week";
    const sign = diff > 0 ? "+" : "";
    return `${sign}${diff} vs last week`;
  })();

  const [lead, ...rest] = weeklyBriefing;

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {showBudgetTimer && (
        <div className="mx-auto max-w-6xl px-5 pt-6">
          <BudgetCountdown />
        </div>
      )}

      {/* 1 · MANIFEST HERO ------------------------------------------- */}
      <section className="relative mx-auto max-w-6xl px-5 pt-10 pb-20 md:pt-16 md:pb-28">
        <div className="grid gap-12 md:grid-cols-[1.35fr_1fr] md:gap-16">
          <div className="flex flex-col justify-center">
            <h1 className="ts-display break-words text-[clamp(1.75rem,6.4vw,4.75rem)] text-[var(--ink)]">
              Less theater.<br />
              <span className="text-[var(--accent)]">More legislation.</span>
            </h1>
            <p className="mt-8 max-w-[44ch] text-[17px] leading-[1.55] text-[var(--ink-2)]">
              What your representatives actually did this week — plain English, source-linked, and
              scored on behavior rather than party.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/legislation"
                className="inline-flex items-center gap-3 rounded-full bg-[var(--ink)] px-6 py-3.5 text-[14px] font-semibold text-[var(--paper)] transition hover:bg-[var(--accent)]"
              >
                See this week&rsquo;s briefing
                <span aria-hidden>→</span>
              </Link>
              <Link
                href="/representatives"
                className="inline-flex items-center gap-2 border-b border-[var(--ink)] pb-0.5 text-[14px] font-semibold text-[var(--ink)] transition hover:text-[var(--accent)] hover:border-[var(--accent)]"
              >
                Find your representatives
              </Link>
            </div>
          </div>
          <figure className="relative aspect-[4/5] w-full overflow-hidden rounded-sm md:aspect-auto md:min-h-[460px]">
            <Image
              src="/capitol_front_1.jpg"
              alt="The U.S. Capitol at dusk, reflected in the mirror pool."
              fill
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
            <figcaption className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-5 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90">
              The U.S. Capitol · Washington, D.C.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2 · FIELD — By the numbers (unequal weight) ---------------- */}
      <section className="border-y border-[var(--rule)] bg-[var(--paper-2)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-y-10 px-5 py-14 md:grid-cols-[1.6fr_1fr_1fr] md:gap-x-14 md:py-16">
          <div className="flex flex-col gap-3 border-b border-[var(--rule)] pb-10 md:border-b-0 md:border-r md:pb-0 md:pr-10">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">
              Do Your Job score — congressional average
            </p>
            <p className="font-mono text-[clamp(2.25rem,7vw,6.5rem)] font-medium tabular-nums leading-[0.95] tracking-tight text-[var(--ink)]">
              78.4
              <span className="ml-1 align-top text-[0.28em] font-sans font-medium text-[var(--ink-3)]">/ 100</span>
            </p>
            <p className="text-[14px] font-medium text-[var(--positive)]">↑ 1.7 pts week over week</p>
          </div>
          <StatSecondary
            label="Bills advanced this week"
            value={billsValue}
            detail={billsChangeLabel}
            tone={statsData?.billsChangeTone === "good" ? "positive" : "neutral"}
          />
          <StatSecondary
            label="Days since the last budget"
            value={daysSinceBudget.toLocaleString("en-US")}
            detail={`since ${lastBudgetDateLabel}`}
            tone="accent"
          />
        </div>
      </section>

      {/* 3 · DISPATCH — This week ------------------------------------ */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead title="This week in Congress" note="Reported by our editorial team · updated Monday 06:00 ET" />
        <div className="mt-12 grid gap-10 md:grid-cols-[1.7fr_1fr] md:gap-16">
          <article className="border-t-2 border-[var(--ink)] pt-6">
            <StatusMark status={lead.status} />
            <h3 className="mt-4 break-words text-[clamp(1.1rem,3.5vw,2.6rem)] font-medium leading-[1.15] tracking-[-0.02em] text-balance hyphens-auto">
              {lead.title}
            </h3>
            <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.55] text-[var(--ink-2)]">{lead.summary}</p>
            <p className="mt-4 text-[13px] text-[var(--ink-3)]">{lead.detail}</p>
          </article>
          <div className="flex flex-col divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
            {rest.map((item) => (
              <article key={item.title} className="py-5">
                <StatusMark status={item.status} />
                <h4 className="mt-2 text-[17px] font-medium leading-snug text-[var(--ink)]">{item.title}</h4>
                <p className="mt-1.5 text-[14px] leading-snug text-[var(--ink-2)]">{item.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4 · CATALOGUE — Recent legislation (live) ------------------- */}
      <section className="border-t border-[var(--rule)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <SectionHead title="Recent legislation" note="Live from Congress.gov · past 7 days" />
          <div className="mt-10">
            <RecentBills limit={5} days={7} />
          </div>
        </div>
      </section>

      {/* 5 · FIELD — Deadlines slipping ------------------------------ */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead title="What&rsquo;s slipping" note="Statutory deadlines versus the calendar" />
        <div className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {deadlines.map((item) => (
            <article key={item.title} className="grid grid-cols-1 gap-3 py-7 md:grid-cols-[180px_1fr] md:items-baseline md:gap-10">
              <StatusMark status={item.status} />
              <div>
                <h3 className="text-[20px] font-medium leading-snug text-[var(--ink)]">{item.title}</h3>
                <p className="mt-1.5 text-[15px] leading-snug text-[var(--ink-2)]">{item.summary}</p>
                <p className="mt-1.5 text-[13px] text-[var(--ink-3)]">{item.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6 · CATALOGUE — The chores list ----------------------------- */}
      <section className="border-t border-[var(--rule)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <SectionHead title="The chores list" note="What Congress still owes the public" />
          <ul className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {choreList.map((chore) => (
              <li key={chore.title} className="grid grid-cols-1 gap-3 py-7 md:grid-cols-[2fr_1.3fr_auto] md:items-baseline md:gap-10">
                <div>
                  <h3 className="text-[20px] font-medium leading-snug text-[var(--ink)]">{chore.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-snug text-[var(--ink-2)]">{chore.impact}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <StatusMark status={chore.status} />
                  <p className="text-[13px] text-[var(--ink-2)]">{chore.due}</p>
                </div>
                <div>
                  {chore.sourceUrl ? (
                    <a
                      href={chore.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[13px] font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                    >
                      {chore.source} →
                    </a>
                  ) : (
                    <span className="text-[13px] text-[var(--ink-3)]">{chore.source}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7 · CATALOGUE — Behavior-first scorecards ------------------- */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <SectionHead
          title="Behavior-first scorecards"
          note="Vote and committee attendance · documented decorum events · no party labels"
        />
        <div className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {officials.map((official) => (
            <article
              key={official.name}
              className="grid grid-cols-[auto_1fr] items-baseline gap-6 py-7 md:grid-cols-[120px_1fr_1.2fr_auto] md:gap-10"
            >
              <div className="font-mono text-[42px] font-medium tabular-nums leading-none text-[var(--ink)]">
                {official.score}
                <span className="ml-1 text-[14px] font-sans text-[var(--ink-3)]">/100</span>
              </div>
              <div>
                <h3 className="text-[20px] font-medium leading-snug text-[var(--ink)]">{official.name}</h3>
                <p className="mt-1 text-[13px] text-[var(--ink-3)]">{official.office}</p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <p className="text-[14px] text-[var(--ink-2)]">{official.attendance}</p>
                <p className="mt-1 text-[13px] italic text-[var(--ink-3)]">{official.civilityNotes}</p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <Link
                  href="/scorecard"
                  className="text-[13px] font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                >
                  Full scorecard →
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Link
            href="/scorecard"
            className="text-[14px] font-semibold text-[var(--ink-2)] underline underline-offset-4 hover:text-[var(--accent)]"
          >
            Look up any member&rsquo;s scorecard
          </Link>
        </div>
      </section>

      {/* 8 · FIELD — Calm civic actions ------------------------------ */}
      <section className="border-t border-[var(--rule)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <SectionHead title="Calm actions, one tap" note="Carefully worded letters and petitions · no outrage, no party framing" />
          <div className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {civicActions.map((action) => (
              <article
                key={action.title}
                className="grid grid-cols-1 gap-4 py-7 md:grid-cols-[1.4fr_1fr_auto] md:items-baseline md:gap-10"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">{action.level}</p>
                  <h3 className="mt-2 text-[20px] font-medium leading-snug text-[var(--ink)]">{action.title}</h3>
                </div>
                <p className="text-[14px] leading-snug text-[var(--ink-2)]">{action.summary}</p>
                <button className="justify-self-start rounded-full border border-[var(--ink)] px-5 py-2.5 text-[13px] font-semibold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]">
                  {action.action} →
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9 · FEATURE — Monday briefing signup ------------------------ */}
      <section className="relative isolate overflow-hidden border-t border-[var(--rule)] bg-[var(--ink)]">
        <Image
          src="/capitol_side_1.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--ink)_0%,var(--ink)_52%,rgba(21,23,28,0.78)_72%,rgba(21,23,28,0.5)_100%)]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-24 lg:grid-cols-[1.1fr_1fr] lg:py-32">
          <div className="text-[var(--paper)]">
            <h2 className="ts-display text-[clamp(1.85rem,5vw,3.75rem)] text-white text-balance">
              Every Monday, 6&nbsp;a.m.
            </h2>
            <p className="mt-6 max-w-[42ch] text-[16px] leading-[1.55] text-white/85">
              What moved, what stalled, what slipped, and what to expect next week. Neutral,
              source-linked, free while we build.
            </p>
          </div>
          <div className="self-center rounded-sm bg-[var(--paper-2)] p-7 shadow-xl shadow-black/20">
            <WaitlistForm />
            <p className="mt-3 text-[12px] text-[var(--ink-3)]">No spam, ever. Unsubscribe anytime.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <header className="flex flex-col gap-2 border-b border-[var(--rule)] pb-5 md:flex-row md:items-end md:justify-between md:gap-10">
      <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium tracking-[-0.025em] leading-[1.05] text-[var(--ink)]">
        {title}
      </h2>
      {note && <p className="text-[13px] text-[var(--ink-3)] md:max-w-[36ch] md:text-right">{note}</p>}
    </header>
  );
}

function StatSecondary({
  value,
  label,
  detail,
  tone,
}: {
  value: string;
  label: string;
  detail: string;
  tone: "positive" | "accent" | "neutral";
}) {
  const detailColor = tone === "positive" ? "text-[var(--positive)]" : tone === "accent" ? "text-[var(--accent)]" : "text-[var(--ink-3)]";
  return (
    <div className="flex flex-col gap-2 border-b border-[var(--rule)] pb-7 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0">
      <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">{label}</p>
      <p className="font-mono text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium tabular-nums leading-none tracking-tight text-[var(--ink)]">
        {value}
      </p>
      <p className={`text-[13px] font-medium ${detailColor}`}>{detail}</p>
    </div>
  );
}
