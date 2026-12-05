"use client";

import { useState } from "react";
import {
  ControlIcon,
  LibraryIcon,
  LinkIcon,
  PlayIcon,
  PresentIcon,
  RulesIcon,
  TeamsIcon,
  ViewIcon,
} from "./Icons";

type Feature = { title: string; line: string; points: string[]; Icon: (p: { size?: number }) => React.ReactElement };

const FEATURES: Feature[] = [
  {
    title: "Moves that play",
    line: "Build a move step by step and watch it come alive.",
    points: ["Up to 12 steps per move", "Players glide between steps", "Play at 0.5× to 2×, or loop", "A caption for every step"],
    Icon: PlayIcon,
  },
  {
    title: "Live analysis",
    line: "Space, shape and offside, worked out as you drag.",
    points: ["Who owns each patch of the pitch", "Line height, width and gaps in real metres", "Offside line that follows the ball", "Cover shadows and passing lanes"],
    Icon: ControlIcon,
  },
  {
    title: "Knows the rules",
    line: "The board checks your set-up against the rulebook.",
    points: ["Cricket: T20 fielding circle limits", "Basketball: who is clogging the paint", "Volleyball: rotation overlap faults", "Kabaddi: bonus line and super tackle"],
    Icon: RulesIcon,
  },
  {
    title: "Player quizzes",
    line: "Test your players before match day.",
    points: ["Freeze any step of a move", "Players drag themselves to their spot", "Scored in metres: spot on, close or not quite", "One link, no sign-up"],
    Icon: TeamsIcon,
  },
  {
    title: "Twelve sports",
    line: "Football, cricket, basketball, rugby, hockey, netball, kabaddi, volleyball and more.",
    points: ["Real dimensions for every surface", "Formations, sets and named positions", "Tools that match each sport", "Rule checks for cricket, basketball, rugby, netball, volleyball and kabaddi"],
    Icon: ViewIcon,
  },
  {
    title: "Team-talk ready",
    line: "Present it, export it, post it.",
    points: ["Full-screen present mode", "Smooth MP4 video", "9:16 reels for Instagram and Shorts", "Crisp PNG images"],
    Icon: PresentIcon,
  },
  {
    title: "Moves library",
    line: "Start from proven patterns instead of a blank board.",
    points: ["Overlaps, third-man runs and pressing traps", "Basketball pick and roll", "Open, tweak and make it yours", "Every move animated"],
    Icon: LibraryIcon,
  },
  {
    title: "One link, no account",
    line: "Share the whole move in a URL. Works offline too.",
    points: ["Every step packed into the link", "Nothing stored on a server", "Install it like an app", "Keeps working without internet"],
    Icon: LinkIcon,
  },
];

/** Feature cards that flip on hover, or on tap on touch screens. */
export function FeatureCards() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="flips">
      {FEATURES.map((f, i) => (
        <li key={f.title}>
          <button
            type="button"
            className={`flip${open === i ? " is-flipped" : ""}`}
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <span className="flip-inner">
              <span className="flip-face flip-front">
                <span className="flip-icon" aria-hidden="true">
                  <f.Icon size={26} />
                </span>
                <span className="flip-title">{f.title}</span>
                <span className="flip-line">{f.line}</span>
                <span className="flip-hint" aria-hidden="true">
                  More ↻
                </span>
              </span>
              <span className="flip-face flip-back">
                <span className="flip-title">{f.title}</span>
                <span className="flip-points">
                  {f.points.map((p) => (
                    <span key={p}>{p}</span>
                  ))}
                </span>
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
