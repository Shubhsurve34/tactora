import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/LegalPage";
import { SiteHeader } from "@/components/SiteHeader";
import { SportMini } from "@/components/SportTiles";
import { MOVES } from "@/lib/library";
import { SPORT_PAGES } from "@/lib/sportPages";
import { SPORT_IDS, SPORTS, type SportId, formationNames } from "@/lib/sports";

type Params = { sport: string };

export function generateStaticParams(): Params[] {
  return SPORT_IDS.map((sport) => ({ sport }));
}

export const dynamicParams = false;

const isSport = (s: string): s is SportId => (SPORT_IDS as string[]).includes(s);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { sport } = await params;
  if (!isSport(sport)) return {};
  const page = SPORT_PAGES[sport];
  const title = `${page.heading}, free and animated | Tactora`;
  return {
    title,
    description: page.intro,
    alternates: { canonical: `/tactics-board/${sport}` },
    openGraph: { title, description: page.intro, url: `/tactics-board/${sport}` },
  };
}

export default async function SportPage({ params }: { params: Promise<Params> }) {
  const { sport } = await params;
  if (!isSport(sport)) notFound();
  const s = SPORTS[sport];
  const page = SPORT_PAGES[sport];
  const moves = MOVES.filter((m) => m.sport === sport);
  const sets = [...new Set([...formationNames(s, "home"), ...formationNames(s, "away")])];

  return (
    <>
      <div className="bg" aria-hidden="true">
        <span className="bg-glow bg-glow-a" />
        <span className="bg-glow bg-glow-b" />
      </div>
      <SiteHeader />
      <main className="wrap sport-page">
        <section className="sport-hero">
          <div>
            <p className="hero-pill">
              <span aria-hidden="true" />
              Free, no sign-up
            </p>
            <h1>{page.heading}</h1>
            <p className="sport-intro">{page.intro}</p>
            <div className="hero-ctas">
              <Link className="btn btn-accent btn-lg" href={`/board?sport=${sport}`}>
                Open the {s.name.toLowerCase()} board
              </Link>
              <Link className="btn btn-line btn-lg" href="/#sports">
                Other sports
              </Link>
            </div>
          </div>
          <Link className="sport-preview" href={`/board?sport=${sport}`} aria-label={`Open the ${s.name} board`}>
            <SportMini sport={s} />
          </Link>
        </section>

        <section className="sport-facts" aria-label={`What the ${s.name} board has`}>
          <article>
            <h2>What you get</h2>
            <ul>
              {page.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </article>
          <article>
            <h2>Drawing tools</h2>
            <ul className="chips">
              {page.tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <h2>Set-ups</h2>
            <ul className="chips">
              {sets.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </article>
          {moves.length > 0 && (
            <article>
              <h2>Ready-made moves</h2>
              <ul className="sport-moves">
                {moves.map((m) => (
                  <li key={m.id}>
                    <strong>{m.title}</strong>
                    <span>{m.blurb}</span>
                  </li>
                ))}
              </ul>
              <p className="sport-note">Open the board and press Moves to load one.</p>
            </article>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
