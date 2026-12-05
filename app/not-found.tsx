import Link from "next/link";
import { SiteFooter } from "@/components/LegalPage";

export default function NotFound() {
  return (
    <>
      <div className="bg" aria-hidden="true">
        <span className="bg-glow bg-glow-a" />
        <span className="bg-glow bg-glow-b" />
      </div>
      <main className="lost wrap">
        <p className="lost-code">404</p>
        <h1>Offside. This page doesn&rsquo;t exist.</h1>
        <p>The link may be old or mistyped. The board is one click away.</p>
        <Link className="btn btn-accent btn-lg" href="/">
          Back to the board
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
