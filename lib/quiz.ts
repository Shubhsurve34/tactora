/**
 * Player quizzes: a share link that freezes one step and asks a player where
 * they should be. Everything lives in the URL hash, next to the board code:
 * `#b=<code>&q=<step>.<playerId>`.
 */

export type QuizRef = { step: number; player: string };

const Q = /&q=(\d{1,2})\.([ha]\d{1,2})(?:$|&)/;

export function readQuiz(hash: string): QuizRef | null {
  const m = hash.match(Q);
  if (!m) return null;
  return { step: Number(m[1]), player: m[2] };
}

export const quizHash = (code: string, q: QuizRef) => `#b=${code}&q=${q.step}.${q.player}`;

export type Verdict = { grade: "spot-on" | "close" | "off"; metres: number; title: string };

/** How good a guess is, from its distance to the answer in metres. */
export function grade(metres: number, sportScale = 1): Verdict {
  // Small courts need tighter answers: scale the bands with the surface.
  const spot = 3 * sportScale;
  const close = 8 * sportScale;
  const m = Math.round(metres * 10) / 10;
  if (metres <= spot) return { grade: "spot-on", metres: m, title: "Spot on" };
  if (metres <= close) return { grade: "close", metres: m, title: "Close" };
  return { grade: "off", metres: m, title: "Not quite" };
}
