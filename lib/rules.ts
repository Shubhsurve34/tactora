/**
 * Rule checks for the sport on screen. Everything here works in board units
 * and converts to metres with the sport's `m`, the same way analysis does.
 */

import type { Dot } from "./analysis";
import type { Player } from "./board";
import { KABADDI, type Sport } from "./sports";

type XY = [number, number];

/** Cricket ground geometry, in metres (matches the drawn markings). */
export const CRICKET = { cx: 75, cy: 70, halfPitch: 10.06, ring: 27.43, crease: 1.22 } as const;

/** T20 limits on fielders outside the 30-yard circle, and behind square on the leg side. */
export const CRICKET_LIMITS = { powerplay: 2, later: 5, legBehind: 2 } as const;

/** Basketball court geometry, in metres. */
export const COURT = { L: 28, W: 15, keyDepth: 5.8, keyWidth: 4.9, crowded: 3.6 } as const;

export type CricketRules = {
  kind: "cricket";
  /** Fielders outside the 30-yard circle. */
  outside: string[];
  /** Fielders behind square on the leg side (keeper not counted). */
  legBehind: string[];
};

export type BasketballRules = {
  kind: "basketball";
  /** Which basket the offense attacks: the end the ball is in. */
  attacking: "left" | "right";
  /** Offense players standing in the key. */
  inPaint: string[];
  /** Offense pairs closer than a good spacing distance. */
  crowded: { a: string; b: string; x1: number; y1: number; x2: number; y2: number; gap: number }[];
};

export type VolleyRules = {
  kind: "volleyball";
  /** Per team: the pairs out of rotation order, e.g. "2 must be in front of 1". */
  faults: { team: "home" | "away"; a: string; b: string; text: string }[];
};

export type KabaddiRules = {
  kind: "kabaddi";
  raider: string | null;
  /** Defenders on the mat (inside the playing area). */
  defenders: number;
  crossedBaulk: boolean;
  onBonus: boolean;
};

export type Rules = CricketRules | BasketballRules | VolleyRules | KabaddiRules | null;

const isKeeperName = (p: Player | undefined) => !!p && /keeper/i.test(p.name);

/** Distance in metres from a point to the 30-yard circle's centre segment. */
function fromRingCore(x: number, y: number): number {
  const { cx, cy, halfPitch } = CRICKET;
  const nx = Math.min(cx + halfPitch, Math.max(cx - halfPitch, x));
  return Math.hypot(x - nx, y - cy);
}

export function cricketRules(dots: Dot[], players: Player[], sport: Sport): CricketRules {
  const m = sport.m;
  const { cx, cy, halfPitch, ring, crease } = CRICKET;
  // The striker faces from the right end; the leg side is below the pitch.
  const strikerCrease = cx + halfPitch - crease;
  const fielders = dots.filter((d) => d.team === "home");
  const byId = new Map(players.map((p) => [p.id, p]));
  const outside = fielders.filter((d) => fromRingCore(d.x * m, d.y * m) > ring).map((d) => d.id);
  const legBehind = fielders
    .filter((d) => !isKeeperName(byId.get(d.id)) && d.y * m > cy + 0.5 && d.x * m > strikerCrease)
    .map((d) => d.id);
  return { kind: "cricket", outside, legBehind };
}

export function basketballRules(dots: Dot[], ball: XY, sport: Sport): BasketballRules {
  const m = sport.m;
  const { L, W, keyDepth, keyWidth, crowded } = COURT;
  const attacking = ball[0] * m >= L / 2 ? "right" : "left";
  const offense = dots.filter((d) => d.team === "home");
  const inKey = (d: Dot) => {
    const x = d.x * m;
    const y = d.y * m;
    const inX = attacking === "right" ? x >= L - keyDepth : x <= keyDepth;
    return inX && Math.abs(y - W / 2) <= keyWidth / 2;
  };
  const pairs: BasketballRules["crowded"] = [];
  for (let i = 0; i < offense.length; i++) {
    for (let j = i + 1; j < offense.length; j++) {
      const a = offense[i];
      const b = offense[j];
      const gap = Math.hypot(a.x - b.x, a.y - b.y) * m;
      if (gap < crowded) pairs.push({ a: a.id, b: b.id, x1: a.x, y1: a.y, x2: b.x, y2: b.y, gap });
    }
  }
  return { kind: "basketball", attacking, inPaint: offense.filter(inKey).map((d) => d.id), crowded: pairs };
}

/**
 * Volleyball overlap: at the serve each front-row player must be nearer the
 * net than the back-row player behind them, and each row must keep its
 * left-to-right order. Slots are in rotation order (positions 1 to 6). A
 * server standing behind the end line is exempt.
 */
export function volleyballRules(dots: Dot[], sport: Sport): VolleyRules {
  const m = sport.m;
  const faults: VolleyRules["faults"] = [];
  for (const team of ["home", "away"] as const) {
    const byPos = new Map<number, Dot>();
    for (const d of dots) if (d.team === team) byPos.set(Number(d.id.slice(1)) + 1, d);
    if (byPos.size < 6) continue;
    // Team-relative: depth = distance from own end line towards the net, side = from own left to right.
    const rel = (d: Dot) => {
      const x = d.x * m;
      const y = d.y * m;
      return team === "home" ? { depth: x - 3, side: y - 3 } : { depth: 21 - x, side: 12 - y };
    };
    const at = (p: number) => rel(byPos.get(p)!);
    const serverOut = at(1).depth < 0;
    const id = (p: number) => byPos.get(p)!.id;
    const check = (front: number, back: number) => {
      if (serverOut && back === 1) return;
      if (at(front).depth <= at(back).depth) faults.push({ team, a: id(front), b: id(back), text: `${front} must be nearer the net than ${back}` });
    };
    check(2, 1);
    check(3, 6);
    check(4, 5);
    const order = (left: number, right: number) => {
      if (serverOut && (left === 1 || right === 1)) return;
      if (at(left).side >= at(right).side) faults.push({ team, a: id(left), b: id(right), text: `${left} must be left of ${right}` });
    };
    order(4, 3);
    order(3, 2);
    order(5, 6);
    order(6, 1);
  }
  return { kind: "volleyball", faults };
}

/** Kabaddi: has the raider crossed the baulk line, is a bonus on, and how many defenders are left. */
export function kabaddiRules(dots: Dot[], sport: Sport): KabaddiRules {
  const m = sport.m;
  const { x0, x1, mid, baulk, bonus, y0, y1 } = KABADDI;
  const raider = dots.find((d) => d.id === "h0") ?? null;
  const onMat = (d: Dot) => d.x * m >= mid && d.x * m <= x1 && d.y * m >= y0 && d.y * m <= y1 && d.x * m >= x0;
  const defenders = dots.filter((d) => d.team === "away" && onMat(d)).length;
  const rx = raider ? raider.x * m : 0;
  return { kind: "kabaddi", raider: raider?.id ?? null, defenders, crossedBaulk: rx >= mid + baulk, onBonus: rx >= mid + bonus };
}

export function rulesFor(sport: Sport, dots: Dot[], players: Player[], ball: XY): Rules {
  if (sport.id === "volleyball") return volleyballRules(dots, sport);
  if (sport.id === "kabaddi") return kabaddiRules(dots, sport);
  if (sport.id === "cricket") return cricketRules(dots, players, sport);
  if (sport.id === "basketball") return basketballRules(dots, ball, sport);
  return null;
}
