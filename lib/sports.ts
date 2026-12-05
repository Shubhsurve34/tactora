/**
 * Sport kits. Each sport is a config: the playing surface, team sizes,
 * set-ups, which analysis makes sense and which zoomed views exist.
 *
 * Boards are drawn in "units". Every surface is scaled so it is roughly the
 * size of a football pitch in units (about 85–107 wide), which keeps tokens,
 * arrows and labels the same size on screen for every sport. `m` converts
 * units to real metres: metres = units × m.
 *
 * x runs along the length (home attacks / bats towards +x), y across.
 */

import type { Overlays } from "./board";

export type SportId = "football" | "futsal" | "sevens" | "cricket" | "basketball";
export type Surface = "grass" | "court" | "wood" | "oval";

/** Relative slot: [depth 0–1 from own goal towards halfway, width 0–1 across]. */
export type RelSlot = [number, number];
/** Absolute slot in metres: [x, y, position name?]. */
export type AbsSlot = [number, number, string?];

type Common = {
  id: SportId;
  name: string;
  /** Metres per unit. */
  m: number;
  /** Surface size in metres. */
  lengthM: number;
  widthM: number;
  surface: Surface;
  /** Slot 0 of each team is a goalkeeper (used to leave keepers out of shape analysis). */
  keeper: boolean;
  /** Overlays that make sense for this sport. */
  overlays: (keyof Overlays)[];
  /** Zoomed views: where along the length (in metres) the view starts. */
  views: { half?: number; third?: number };
  teamNames: [string, string];
  /** What the two default formation buttons are called for each side. */
  sideLabels?: [string, string];
  ball: "football" | "futsal" | "basketball" | "cricket";
  /** Short line for the sport picker. */
  blurb: string;
  /** Players are named after their slot (cricket fielding positions). */
  namedSlots?: boolean;
};

export type RelativeSport = Common & {
  place: "relative";
  /** Distance from the goal line to depth 0, and the span depth 1 covers (metres). */
  inset: number;
  span: number;
  /** Distance kept from each touchline (metres). */
  side: number;
  formations: Record<string, RelSlot[]>;
  shirts?: Record<string, number[]>;
  defaults: [string, string];
};

export type AbsoluteSport = Common & {
  place: "absolute";
  /** Set-ups for each side, positions in metres. */
  home: Record<string, AbsSlot[]>;
  away: Record<string, AbsSlot[]>;
  defaults: [string, string];
  /** Where the ball starts (metres). */
  ballAt: [number, number];
};

export type Sport = RelativeSport | AbsoluteSport;

const ALL: (keyof Overlays)[] = ["control", "shape", "offside", "shadows", "lanes"];

/* Football ----------------------------------------------------------------- */

const FOOTBALL: RelativeSport = {
  id: "football",
  name: "Football",
  blurb: "11-a-side, full analysis",
  m: 1,
  lengthM: 105,
  widthM: 68,
  surface: "grass",
  keeper: true,
  overlays: ALL,
  views: { half: 105 / 2 - 3, third: 64 },
  teamNames: ["Home", "Away"],
  ball: "football",
  place: "relative",
  inset: 3,
  span: 43,
  side: 4,
  defaults: ["4-3-3", "4-4-2"],
  formations: {
    "4-3-3": [
      [0.02, 0.5],
      [0.28, 0.12], [0.24, 0.37], [0.24, 0.63], [0.28, 0.88],
      [0.55, 0.28], [0.5, 0.5], [0.55, 0.72],
      [0.86, 0.15], [0.9, 0.5], [0.86, 0.85],
    ],
    "4-4-2": [
      [0.02, 0.5],
      [0.27, 0.12], [0.24, 0.37], [0.24, 0.63], [0.27, 0.88],
      [0.57, 0.12], [0.54, 0.37], [0.54, 0.63], [0.57, 0.88],
      [0.88, 0.38], [0.88, 0.62],
    ],
    "4-2-3-1": [
      [0.02, 0.5],
      [0.27, 0.12], [0.24, 0.37], [0.24, 0.63], [0.27, 0.88],
      [0.47, 0.37], [0.47, 0.63],
      [0.7, 0.15], [0.7, 0.5], [0.7, 0.85],
      [0.92, 0.5],
    ],
    "3-5-2": [
      [0.02, 0.5],
      [0.24, 0.25], [0.22, 0.5], [0.24, 0.75],
      [0.55, 0.08], [0.5, 0.32], [0.46, 0.5], [0.5, 0.68], [0.55, 0.92],
      [0.88, 0.38], [0.88, 0.62],
    ],
    "3-4-3": [
      [0.02, 0.5],
      [0.24, 0.25], [0.22, 0.5], [0.24, 0.75],
      [0.55, 0.1], [0.52, 0.37], [0.52, 0.63], [0.55, 0.9],
      [0.86, 0.15], [0.9, 0.5], [0.86, 0.85],
    ],
    "5-3-2": [
      [0.02, 0.5],
      [0.33, 0.06], [0.24, 0.28], [0.22, 0.5], [0.24, 0.72], [0.33, 0.94],
      [0.55, 0.28], [0.52, 0.5], [0.55, 0.72],
      [0.88, 0.38], [0.88, 0.62],
    ],
  },
  shirts: {
    "4-3-3": [1, 2, 5, 4, 3, 8, 6, 10, 7, 9, 11],
    "4-4-2": [1, 2, 5, 4, 3, 7, 8, 6, 11, 9, 10],
    "4-2-3-1": [1, 2, 5, 4, 3, 6, 8, 7, 10, 11, 9],
    "3-5-2": [1, 5, 4, 6, 2, 8, 10, 7, 3, 9, 11],
    "3-4-3": [1, 5, 4, 6, 2, 8, 10, 3, 7, 9, 11],
    "5-3-2": [1, 2, 5, 4, 6, 3, 8, 10, 7, 9, 11],
  },
};

/* Futsal: 40 × 20 m, keeper + 4 ------------------------------------------- */

const FUTSAL: RelativeSport = {
  id: "futsal",
  name: "Futsal",
  blurb: "5-a-side indoor court",
  m: 0.45,
  lengthM: 40,
  widthM: 20,
  surface: "court",
  keeper: true,
  overlays: ["control", "shape", "shadows", "lanes"],
  views: { half: 20 - 1.5 },
  teamNames: ["Home", "Away"],
  ball: "futsal",
  place: "relative",
  inset: 1,
  span: 17,
  side: 1.6,
  defaults: ["1-2-1", "2-2"],
  formations: {
    "1-2-1": [[0.02, 0.5], [0.3, 0.5], [0.6, 0.12], [0.6, 0.88], [0.92, 0.5]],
    "2-2": [[0.02, 0.5], [0.35, 0.25], [0.35, 0.75], [0.82, 0.25], [0.82, 0.75]],
    "3-1": [[0.02, 0.5], [0.35, 0.12], [0.3, 0.5], [0.35, 0.88], [0.9, 0.5]],
    "4-0": [[0.02, 0.5], [0.55, 0.1], [0.5, 0.37], [0.5, 0.63], [0.55, 0.9]],
  },
};

/* 7-a-side: 55 × 37 m, keeper + 6 ------------------------------------------ */

const SEVENS: RelativeSport = {
  id: "sevens",
  name: "7-a-side",
  blurb: "Small-sided football",
  m: 0.65,
  lengthM: 55,
  widthM: 37,
  surface: "grass",
  keeper: true,
  overlays: ["control", "shape", "shadows", "lanes"],
  views: { half: 55 / 2 - 2 },
  teamNames: ["Home", "Away"],
  ball: "football",
  place: "relative",
  inset: 1.5,
  span: 23,
  side: 2.5,
  defaults: ["2-3-1", "3-2-1"],
  formations: {
    "2-3-1": [[0.02, 0.5], [0.3, 0.28], [0.3, 0.72], [0.6, 0.12], [0.58, 0.5], [0.6, 0.88], [0.9, 0.5]],
    "3-2-1": [[0.02, 0.5], [0.28, 0.18], [0.25, 0.5], [0.28, 0.82], [0.6, 0.32], [0.6, 0.68], [0.9, 0.5]],
    "2-1-2-1": [[0.02, 0.5], [0.3, 0.28], [0.3, 0.72], [0.48, 0.5], [0.68, 0.18], [0.68, 0.82], [0.92, 0.5]],
    "3-1-2": [[0.02, 0.5], [0.28, 0.18], [0.25, 0.5], [0.28, 0.82], [0.5, 0.5], [0.85, 0.32], [0.85, 0.68]],
  },
};

/* Basketball: FIBA 28 × 15 m. Home attacks the right basket. --------------- */


const BASKETBALL: AbsoluteSport = {
  id: "basketball",
  name: "Basketball",
  blurb: "5-on-5, half-court sets",
  m: 0.33,
  lengthM: 28,
  widthM: 15,
  surface: "wood",
  keeper: false,
  overlays: ["rules", "control", "shadows", "lanes"],
  views: { half: 14 - 0.8 },
  teamNames: ["Offense", "Defense"],
  sideLabels: ["Offense set", "Defense"],
  ball: "basketball",
  place: "absolute",
  ballAt: [16.4, 8.6],
  defaults: ["5-out", "Man-to-man"],
  home: {
    "5-out": [[17.5, 7.5, "PG"], [20.6, 2.4, "SG"], [20.6, 12.6, "SF"], [27, 1.3, "PF"], [27, 13.7, "C"]],
    "4-out 1-in": [[17.5, 7.5, "PG"], [20.3, 2.6, "SG"], [20.3, 12.4, "SF"], [27, 13.7, "PF"], [25.6, 5.3, "C"]],
    Horns: [[17.5, 7.5, "PG"], [27, 1.3, "SG"], [27, 13.7, "SF"], [22.2, 5.05, "PF"], [22.2, 9.95, "C"]],
    "1-3-1": [[17.5, 7.5, "PG"], [21, 1.8, "SG"], [21, 13.2, "SF"], [22.2, 7.5, "PF"], [26.3, 4.6, "C"]],
  },
  away: {
    "Man-to-man": [[18.8, 7.5, "PG"], [21.6, 3.3, "SG"], [21.6, 11.7, "SF"], [26.2, 2.3, "PF"], [26.2, 12.7, "C"]],
    "2-3 zone": [[21.4, 5.3, "G"], [21.4, 9.7, "G"], [24.8, 2.6, "F"], [25.3, 7.5, "C"], [24.8, 12.4, "F"]],
    "3-2 zone": [[20.6, 7.5, "G"], [22, 2.8, "W"], [22, 12.2, "W"], [25.3, 5, "F"], [25.3, 10, "C"]],
    "1-3-1 zone": [[19.6, 7.5, "G"], [22.6, 2.3, "W"], [22.6, 7.5, "C"], [22.6, 12.7, "W"], [26, 7.5, "F"]],
  },
};

/* Cricket: an oval about 150 × 140 m around a 20.12 m pitch. ---------------
   The striker is at the right-hand end facing left, so for a right-hander
   the off side is the top half and the leg side the bottom half. */

const C = { x: 75, y: 70 };
const STRIKER_X = C.x + 10.06 - 1.22;

const CRICKET: AbsoluteSport = {
  id: "cricket",
  name: "Cricket",
  blurb: "Field placements",
  m: 1.4,
  lengthM: 150,
  widthM: 140,
  surface: "oval",
  keeper: false,
  overlays: ["rules"],
  views: {},
  teamNames: ["Fielding", "Batting"],
  sideLabels: ["Field", "Batters"],
  ball: "cricket",
  namedSlots: true,
  place: "absolute",
  ballAt: [C.x - 15, C.y + 6.5],
  defaults: ["Pace: attacking", "Batters"],
  home: {
    "Pace: attacking": [
      [C.x - 18, C.y + 4.5, "Bowler"],
      [C.x + 21, C.y, "Keeper"],
      [C.x + 23, C.y - 8, "1st slip"],
      [C.x + 22, C.y - 16.5, "2nd slip"],
      [C.x + 14, C.y - 22, "Gully"],
      [C.x + 2, C.y - 25, "Point"],
      [C.x - 10, C.y - 24.5, "Cover"],
      [C.x - 26, C.y - 12, "Mid-off"],
      [C.x - 26, C.y + 12, "Mid-on"],
      [C.x + 8, C.y + 24, "Square leg"],
      [C.x + 58, C.y + 32, "Fine leg"],
    ],
    "Spin: in-out": [
      [C.x - 17, C.y + 4.5, "Bowler"],
      [C.x + 14.5, C.y, "Keeper"],
      [C.x + 16, C.y - 5.5, "Slip"],
      [C.x + 7, C.y + 7, "Short leg"],
      [C.x + 8, C.y - 20, "Point"],
      [C.x - 4, C.y - 23, "Cover"],
      [C.x - 25, C.y - 12, "Mid-off"],
      [C.x - 25, C.y + 12, "Mid-on"],
      [C.x - 2, C.y + 23, "Midwicket"],
      [C.x - 64, C.y + 18, "Long on"],
      [C.x + 50, C.y + 42, "Deep square leg"],
    ],
    "T20: death overs": [
      [C.x - 18, C.y + 4.5, "Bowler"],
      [C.x + 21, C.y, "Keeper"],
      [C.x + 55, C.y - 30, "Third man"],
      [C.x - 35, C.y - 55, "Deep cover"],
      [C.x - 66, C.y - 12, "Long off"],
      [C.x - 66, C.y + 12, "Long on"],
      [C.x - 35, C.y + 55, "Deep midwicket"],
      [C.x + 6, C.y - 23, "Point"],
      [C.x - 8, C.y - 23, "Cover"],
      [C.x + 6, C.y + 23, "Square leg"],
      [C.x + 17, C.y + 13, "Short fine leg"],
    ],
    "Defensive ring": [
      [C.x - 18, C.y + 4.5, "Bowler"],
      [C.x + 21, C.y, "Keeper"],
      [C.x + 52, C.y - 34, "Third man"],
      [C.x + 8, C.y - 24, "Point"],
      [C.x - 6, C.y - 25, "Cover"],
      [C.x - 26, C.y - 12, "Mid-off"],
      [C.x - 26, C.y + 12, "Mid-on"],
      [C.x - 4, C.y + 25, "Midwicket"],
      [C.x + 8, C.y + 25, "Square leg"],
      [C.x + 55, C.y + 30, "Fine leg"],
      [C.x - 66, C.y + 8, "Long on"],
    ],
  },
  away: {
    Batters: [
      [STRIKER_X + 0.4, C.y + 0.9, "Striker"],
      [C.x - 10.06 + 1.6, C.y - 4, "Non-striker"],
    ],
  },
};

export const SPORTS: Record<SportId, Sport> = {
  football: FOOTBALL,
  futsal: FUTSAL,
  sevens: SEVENS,
  basketball: BASKETBALL,
  cricket: CRICKET,
};

export const SPORT_IDS: SportId[] = ["football", "futsal", "sevens", "cricket", "basketball"];

export const sportOf = (id: SportId | undefined): Sport => SPORTS[id ?? "football"] ?? FOOTBALL;

/** Surface size in board units. */
export function dims(sport: Sport): { W: number; H: number } {
  return { W: sport.lengthM / sport.m, H: sport.widthM / sport.m };
}

/** Set-up names for a side. */
export function formationNames(sport: Sport, team: "home" | "away"): string[] {
  if (sport.place === "relative") return Object.keys(sport.formations);
  return Object.keys(team === "home" ? sport.home : sport.away);
}
