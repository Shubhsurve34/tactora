import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL_LINKS, SITE } from "@/lib/site";
import { SPORT_IDS, SPORTS } from "@/lib/sports";

/** Shared frame for Privacy, Terms, Refunds and Contact: brand bar, readable column, footer. */
export function LegalPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <>
      <div className="bg" aria-hidden="true">
        <span className="bg-glow bg-glow-a" />
        <span className="bg-glow bg-glow-b" />
      </div>
      <header className="top">
        <div className="top-inner">
          <Link href="/" className="brand" aria-label="Tactora home">
            <span className="brand-mark" aria-hidden="true">
              <span />
            </span>
            Tactora
          </Link>
          <div className="top-end">
            <Link className="btn btn-accent" href="/board">
              Open the board
            </Link>
          </div>
        </div>
      </header>

      <main className="legal wrap">
        <article className="legal-card">
          <p className="legal-updated">Last updated {SITE.updated}</p>
          <h1>{title}</h1>
          {intro && <p className="legal-intro">{intro}</p>}
          {children}
        </article>
        <nav className="legal-nav" aria-label="Legal pages">
          {LEGAL_LINKS.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </main>

      <SiteFooter />
    </>
  );
}

/** Footer used on every page. */
export function SiteFooter() {
  return (
    <footer className="foot wrap">
      <p>Boards save on your device. Share links carry every step, so nothing is stored on a server.</p>
      <nav className="foot-links foot-sports" aria-label="Tactics boards by sport">
        {SPORT_IDS.map((id) => (
          <Link key={id} href={`/tactics-board/${id}`}>
            {SPORTS[id].name}
          </Link>
        ))}
      </nav>
      <nav className="foot-links" aria-label="Site">
        {LEGAL_LINKS.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
        <a href="/contact#feedback">Send feedback</a>
      </nav>
      <p>
        Made by{" "}
        <a href={SITE.portfolio} target="_blank" rel="author noopener">
          Shubham Surve
        </a>
        {" · part of "}
        <a href={SITE.portfolio} target="_blank" rel="noopener noreferrer">
          ShubhTech<span className="in">IN</span>
        </a>
        {" · "}
        Also try{" "}
        <a href="https://dropzuu.vercel.app" target="_blank" rel="noopener noreferrer">
          Dropzuu
        </a>
      </p>
    </footer>
  );
}

/** How to reach us: the email when one is set, otherwise the portfolio. */
export function ContactLine() {
  return SITE.email ? (
    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
  ) : (
    <>
      the contact details on the{" "}
      <a href={SITE.portfolio} target="_blank" rel="noopener noreferrer">
        ShubhTechIN site
      </a>
    </>
  );
}
