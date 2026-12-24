import Link from "next/link";
import { NavLinks } from "./NavLinks";

export function Navbar() {
  return (
    <nav className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--paper)]/92 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <Link
          href="/"
          rel="home"
          className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
        >
          Congress <span className="text-[var(--accent)]">·</span> Do Your Job
        </Link>
        <NavLinks />
      </div>
    </nav>
  );
}
