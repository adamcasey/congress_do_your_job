import Link from "next/link";

const navGroups = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Find representatives", href: "/representatives" },
      { label: "Weekly briefing", href: "/legislation" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { label: "Share feedback", href: "mailto:hello@congressdoyourjob.com", external: true },
      { label: "Join the waitlist", href: "/coming-soon" },
      { label: "Press + partnerships", href: "mailto:press@congressdoyourjob.com", external: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--rule)] bg-[var(--paper)]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-5">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Congress <span className="text-[var(--accent)]">·</span> Do Your Job
            </p>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-2)]">
              A calm, plain-English record of what Congress actually did this week. Nonpartisan, source-linked,
              and designed for busy people.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href="/coming-soon"
                className="text-sm text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
              >
                Join the Monday briefing
              </Link>
              <Link
                href="/representatives"
                className="text-sm text-[var(--ink-2)] underline underline-offset-4 hover:text-[var(--ink)]"
              >
                Find your reps
              </Link>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
                  {group.title}
                </p>
                <ul className="space-y-2 text-sm text-[var(--ink-2)]">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a className="transition hover:text-[var(--ink)]" href={link.href}>
                          {link.label}
                        </a>
                      ) : (
                        <Link className="transition hover:text-[var(--ink)]" href={link.href}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-[var(--rule)] pt-6">
          <div className="flex flex-col gap-4 text-xs text-[var(--ink-3)]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/privacy" className="transition hover:text-[var(--ink-2)]">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-[var(--ink-2)]">
                Terms
              </Link>
              <Link href="/cookies" className="transition hover:text-[var(--ink-2)]">
                Cookies
              </Link>
              <Link href="/accessibility" className="transition hover:text-[var(--ink-2)]">
                Accessibility
              </Link>
              <a className="transition hover:text-[var(--ink-2)]" href="mailto:hello@congressdoyourjob.com">
                Contact
              </a>
            </div>
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <p>© 2026 Congress Do Your Job. All rights reserved.</p>
              <p>Built with public data sources.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
