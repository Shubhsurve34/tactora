import type { Metadata } from "next";
import { SiteFooter } from "@/components/LegalPage";
import { SiteHeader } from "@/components/SiteHeader";
import { TacticsBoard } from "@/components/TacticsBoard";

export const metadata: Metadata = {
  title: "Board | Tactora",
  description: "Draw moves for football, cricket, basketball, rugby, hockey, netball, kabaddi, volleyball, handball and more, then play them back.",
  alternates: { canonical: "/board" },
};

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

export default function BoardPage() {
  return (
    <>
      <div className="bg" aria-hidden="true">
        <span className="bg-glow bg-glow-a" />
        <span className="bg-glow bg-glow-b" />
      </div>
      <SiteHeader onBoard />
      <main id="board" className="wrap board-wrap board-page">
        <h1 className="sr-only">Tactora board</h1>
        <TacticsBoard />
      </main>
      <section id="keys" className="wrap keys-row" aria-label="Keyboard shortcuts">
        <h2>Keyboard first</h2>
        <ul>
          {KEYS.map(([k, label]) => (
            <li key={k}>
              <kbd>{k}</kbd>
              {label}
            </li>
          ))}
        </ul>
      </section>
      <SiteFooter />
    </>
  );
}
