import Link from "next/link";
import { FeatureCards } from "@/components/FeatureCards";
import { LegacyLink } from "@/components/LegacyLink";
import { SiteFooter } from "@/components/LegalPage";
import { SiteHeader } from "@/components/SiteHeader";
import { SportTiles } from "@/components/SportTiles";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <LegacyLink />
      <div className="bg" aria-hidden="true">
        <span className="bg-glow bg-glow-a" />
        <span className="bg-glow bg-glow-b" />
        <svg className="bg-pitch" viewBox="0 0 640 420" fill="none">
          <rect x="2" y="2" width="636" height="416" rx="6" />
          <path d="M320 2v416M2 110h96v200H2M638 110h-96v200h96" />
          <circle cx="320" cy="210" r="76" />
        </svg>
      </div>

      <SiteHeader />

      <section className="hero wrap">
        <div className="hero-main">
          <p className="hero-pill">
            <span aria-hidden="true" />
            Free tactics board for coaches and players
          </p>
          <h1>
            Draw the game <mark>before</mark> it’s played.
          </h1>
        </div>
        <div className="hero-side">
          <p>
            A tactics board that understands the game. Build moves step by step, see the space and the rules live, and
            quiz your players with one link.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-accent btn-lg" href="#sports">
              Pick a sport
            </a>
            <a className="btn btn-line btn-lg" href="#features">
              What’s special
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="home-section wrap" aria-labelledby="features-title">
        <div className="section-head">
          <h2 id="features-title">What makes it different</h2>
          <p>Hover a card, or tap it on your phone, to see more.</p>
        </div>
        <FeatureCards />
      </section>

      <section id="sports" className="home-section wrap" aria-labelledby="sports-title">
        <div className="section-head">
          <h2 id="sports-title">Choose your sport</h2>
          <p>
            Each board has real dimensions and its own set-ups. <Link href="/board">Open your last board</Link>
          </p>
        </div>
        <SportTiles />
      </section>

      <SiteFooter />
    </>
  );
}
