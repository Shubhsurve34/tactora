import Link from "next/link";
import { InstallButton } from "@/components/AppShell";
import { TacticsBoard } from "@/components/TacticsBoard";

const TICKER = ["Build-up", "4-3-3", "High press", "4-4-2", "Overload the wing", "3-5-2", "Counter", "4-2-3-1"];

const KEYS: [string, string][] = [
  ["V", "Move"],
  ["R", "Run"],
  ["P", "Pass"],
  ["Z", "Press zone"],
  ["S", "Space zone"],
  ["M", "Mark"],
  ["Space", "Play"],
  ["N", "New step"],
];

export default function Home() {
  return (
    <>
      <div className="bg" aria-hidden="true">
        <span className="bg-glow bg-glow-a" />
        <span className="bg-glow bg-glow-b" />
        <svg className="bg-pitch" viewBox="0 0 640 420" fill="none">
          <rect x="2" y="2" width="636" height="416" rx="6" />
          <path d="M320 2v416M2 110h96v200H2M638 110h-96v200h96" />
          <circle cx="320" cy="210" r="76" />
        </svg>
      </div>

      <header className="top">
        <div className="top-inner">
          <Link href="/" className="brand" aria-label="Tactora home">
            <span className="brand-mark" aria-hidden="true">
              <span />
            </span>
            Tactora
          </Link>
          <nav className="top-nav" aria-label="Main">
            <a href="#board">Board</a>
            <a href="#features">Features</a>
            <a href="#keys">Shortcuts</a>
          </nav>
          <div className="top-end">
            <p className="top-by">
              A{" "}
              <a href="https://shubham-portfolio-mu-puce.vercel.app" target="_blank" rel="noopener noreferrer">
                ShubhTech<span className="in">IN</span>
              </a>{" "}
              project
            </p>
            <InstallButton />
            <a className="btn btn-accent" href="#board">
              Start drawing
            </a>
          </div>
        </div>
      </header>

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
            Build a move step by step and play it back. Read both teams’ shape in metres and see who owns the space, live
            as you drag.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-accent btn-lg" href="#board">
              Open the board
            </a>
            <a className="btn btn-line btn-lg" href="#features">
              What it does
            </a>
          </div>
        </div>
      </section>

      <main id="board" className="wrap board-wrap">
        <TacticsBoard />
      </main>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-run">
          {[...TICKER, ...TICKER].map((w, i) => (
            <span key={i}>
              {w}
              <i />
            </span>
          ))}
        </div>
      </div>

      <section id="features" className="feats wrap" aria-label="Features">
        <article className="feat feat-big">
          <span className="feat-badge" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M7 5v14l11-7z" />
            </svg>
          </span>
          <div>
            <h2>Animated moves</h2>
            <p>
              Up to 12 steps per move. Drag players to where they go next and Tactora animates between steps. Play, pause,
              loop at 0.5× to 2×, then save it as a smooth MP4.
            </p>
          </div>
        </article>
        <article className="feat">
          <h3>Space control</h3>
          <p>A live map of who reaches each patch of grass first, with each team’s share of the pitch.</p>
        </article>
        <article className="feat">
          <h3>Shape in metres</h3>
          <p>Defensive line height, width, length and the gaps between lines, drawn on the pitch.</p>
        </article>
        <article className="feat">
          <h3>Offside, live</h3>
          <p>The offside line moves with the team on the ball, and offside players get flagged.</p>
        </article>
        <article className="feat feat-accent">
          <h3>Share in one link</h3>
          <p>Every step, zone and mark packed into the URL. Nothing is stored on a server.</p>
        </article>
        <article id="keys" className="feat feat-keys">
          <h3>Keyboard first</h3>
          <ul>
            {KEYS.map(([k, label]) => (
              <li key={k}>
                <kbd>{k}</kbd>
                {label}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <footer className="foot wrap">
        <p>Boards save on your device. Share links carry every step, so nothing is stored on a server.</p>
        <p>
          Tactora is part of{" "}
          <a href="https://shubham-portfolio-mu-puce.vercel.app" target="_blank" rel="noopener noreferrer">
            ShubhTech<span className="in">IN</span>
          </a>
          {" · "}
          Also try{" "}
          <a href="https://dropzuu.vercel.app" target="_blank" rel="noopener noreferrer">
            Dropzuu
          </a>
        </p>
      </footer>
    </>
  );
}
