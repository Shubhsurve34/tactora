import Link from "next/link";
import { InstallButton } from "./AppShell";

/** Top bar shared by the home page and the board. */
export function SiteHeader({ onBoard = false }: { onBoard?: boolean }) {
  return (
    <header className="top">
      <div className="top-inner">
        <Link href="/" className="brand" aria-label="Tactora home">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          Tactora
        </Link>
        <nav className="top-nav" aria-label="Main">
          <Link href="/#features">Features</Link>
          <Link href="/#sports">Sports</Link>
          {onBoard ? <a href="#keys">Shortcuts</a> : <Link href="/board">Board</Link>}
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
          {!onBoard && (
            <Link className="btn btn-accent" href="/board">
              Start drawing
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
