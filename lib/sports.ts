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

export type SportId = "football" | "futsal" | "sevens" | "cricket" | "basketball" | "hockey" | "handball" | "volleyball" | "kabaddi" | "rugby" | "netball" | "ultimate";
export type Surface = "grass" | "court" | "wood" | "oval" | "turf" | "handball" | "volley" | "mat" | "netball";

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
  ball: "football" | "futsal" | "basketball" | "cricket" | "hockey" | "handball" | "volleyball" | "rugby" | "netball" | "disc" | "none";
  /** Short line for the sport picker. */
  blurb: string;
  /** Playing-area size to show, when the board includes run-off around it. */
  size?: string;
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

/* Field hockey: 91.4 × 55 m, keeper + 10 ----------------------------------- */

const HOCKEY: RelativeSport = {
  id: "hockey",
  name: "Hockey",
  blurb: "Field hockey, 11-a-side",
  m: 0.95,
  lengthM: 91.4,
  widthM: 55,
  surface: "turf",
  keeper: true,
  overlays: ["control", "shape", "shadows", "lanes"],
  views: { half: 45.7 - 1.5, third: 91.4 - 25 - 2 },
  teamNames: ["Home", "Away"],
  ball: "hockey",
  place: "relative",
  inset: 1,
  span: 44,
  side: 3,
  defaults: ["4-3-3", "3-3-1-3"],
  formations: {
    "4-3-3": [[0.02, 0.5], [0.3, 0.1], [0.25, 0.37], [0.25, 0.63], [0.3, 0.9], [0.6, 0.2], [0.55, 0.5], [0.6, 0.8], [0.92, 0.12], [0.95, 0.5], [0.92, 0.88]],
    "3-3-1-3": [[0.02, 0.5], [0.25, 0.2], [0.22, 0.5], [0.25, 0.8], [0.5, 0.12], [0.48, 0.5], [0.5, 0.88], [0.72, 0.5], [0.95, 0.15], [0.98, 0.5], [0.95, 0.85]],
    "4-4-2": [[0.02, 0.5], [0.3, 0.1], [0.25, 0.37], [0.25, 0.63], [0.3, 0.9], [0.6, 0.1], [0.55, 0.37], [0.55, 0.63], [0.6, 0.9], [0.92, 0.35], [0.92, 0.65]],
    "Full press": [[0.05, 0.5], [0.6, 0.15], [0.55, 0.4], [0.55, 0.6], [0.6, 0.85], [0.9, 0.25], [0.85, 0.5], [0.9, 0.75], [1.25, 0.15], [1.3, 0.5], [1.25, 0.85]],
  },
};

/* Handball: 40 × 20 m, keeper + 6. Attack sets sit in the other half. ------- */

const HB = { L: 40, W: 20, inset: 0.5, span: 19, side: 1 };
/** A slot at `r` metres from a goal and `deg` degrees off its centre line. `far` is the goal being attacked. */
function hbSlot(r: number, deg: number, far = false): RelSlot {
  const a = (deg * Math.PI) / 180;
  const along = far ? HB.L - r * Math.cos(a) : r * Math.cos(a);
  const across = HB.W / 2 + r * Math.sin(a);
  const round3 = (n: number) => Math.round(n * 1000) / 1000;
  return [round3((along - HB.inset) / HB.span), round3((across - HB.side) / (HB.W - HB.side * 2))];
}
const HB_KEEPER: RelSlot = [0.02, 0.5];

const HANDBALL: RelativeSport = {
  id: "handball",
  name: "Handball",
  blurb: "7-a-side, attack against defence",
  m: 0.45,
  lengthM: HB.L,
  widthM: HB.W,
  surface: "handball",
  keeper: true,
  overlays: ["control", "shadows", "lanes"],
  views: { half: 20 - 1.5 },
  teamNames: ["Attack", "Defence"],
  ball: "handball",
  place: "relative",
  inset: HB.inset,
  span: HB.span,
  side: HB.side,
  defaults: ["3-3 attack", "6-0 defence"],
  formations: {
    "3-3 attack": [HB_KEEPER, hbSlot(9, 85, true), hbSlot(10.5, 40, true), hbSlot(10.5, 0, true), hbSlot(10.5, -40, true), hbSlot(9, -85, true), hbSlot(6.3, 0, true)],
    "2-4 attack": [HB_KEEPER, hbSlot(9, 85, true), hbSlot(10.5, 22, true), hbSlot(10.5, -22, true), hbSlot(9, -85, true), hbSlot(6.6, 22, true), hbSlot(6.6, -22, true)],
    "6-0 defence": [HB_KEEPER, hbSlot(6.6, 72), hbSlot(6.6, 44), hbSlot(6.6, 15), hbSlot(6.6, -15), hbSlot(6.6, -44), hbSlot(6.6, -72)],
    "5-1 defence": [HB_KEEPER, hbSlot(6.6, 75), hbSlot(6.6, 38), hbSlot(6.6, 0), hbSlot(6.6, -38), hbSlot(6.6, -75), hbSlot(10, 0)],
    "3-2-1 defence": [HB_KEEPER, hbSlot(6.6, 70), hbSlot(6.6, 0), hbSlot(6.6, -70), hbSlot(8.6, 35), hbSlot(8.6, -35), hbSlot(10.8, 0)],
  },
};

/* Volleyball: 18 × 9 m court with a 3 m free zone. Net at x = 12. ----------
   Slots are in rotation order: positions 1 to 6. Home faces +x, so its
   right-hand side is the bottom of the court. */

type Six = AbsSlot[];
const mirror = (set: Six): Six => set.map(([x, y, n]) => [24 - x, 15 - y, n]);
const ROLES = ["Setter", "Outside", "Middle", "Opposite", "Outside", "Libero"];
const named = (pts: [number, number][]): Six => pts.map(([x, y], i) => [x, y, ROLES[i]]);

const VOLLEY_HOME: Record<string, Six> = {
  "Serve receive (R1)": named([[5, 11.6], [7, 9.7], [10.8, 6.8], [10.6, 4.2], [6.2, 4.6], [5.2, 7.6]]),
  "Serving (R1)": named([[1.5, 10.5], [10.3, 10.4], [10.3, 7.5], [10.3, 4.6], [6, 4.6], [7, 7.5]]),
  "Base defence": named([[5, 11], [11.2, 10.6], [11.2, 7.5], [11.2, 4.4], [5, 4], [4, 7.5]]),
};

const VOLLEYBALL: AbsoluteSport = {
  id: "volleyball",
  name: "Volleyball",
  blurb: "6-a-side, rotations and serve receive",
  size: "18 × 9 m",
  m: 0.25,
  lengthM: 24,
  widthM: 15,
  surface: "volley",
  keeper: false,
  overlays: ["rules"],
  views: {},
  teamNames: ["Home", "Away"],
  sideLabels: ["Home", "Away"],
  ball: "volleyball",
  namedSlots: true,
  place: "absolute",
  ballAt: [22.9, 4.1],
  defaults: ["Serve receive (R1)", "Serving (R1)"],
  home: VOLLEY_HOME,
  away: Object.fromEntries(Object.entries(VOLLEY_HOME).map(([k, v]) => [k, mirror(v)])),
};

/* Kabaddi: 13 × 10 m mat with 1 m lobbies. Midline at x = 7.5. -------------
   Home raids from the left half into the defenders' half on the right. */

export const KABADDI = { x0: 1, x1: 14, mid: 7.5, baulk: 3.75, bonus: 4.75, y0: 2, y1: 12, lobby: 1 } as const;

const KAB_DEF = ["Right corner", "Right cover", "Right in", "Centre", "Left in", "Left cover", "Left corner"];
const kabDef = (xs: number[], ys: number[]): AbsSlot[] => KAB_DEF.map((n, i) => [xs[i], ys[i], n]);
const KAB_RAIDERS = ["Raider", "Left corner", "Left cover", "Left in", "Right in", "Right cover", "Right corner"];

const KABADDI_SPORT: AbsoluteSport = {
  id: "kabaddi",
  name: "Kabaddi",
  blurb: "Raids, tackles and bonus lines",
  size: "13 × 10 m",
  m: 0.156,
  lengthM: 15,
  widthM: 14,
  surface: "mat",
  keeper: false,
  overlays: ["rules"],
  views: {},
  teamNames: ["Raiding", "Defending"],
  sideLabels: ["Raid", "Defence"],
  ball: "none",
  namedSlots: true,
  place: "absolute",
  ballAt: [-5, -5],
  defaults: ["Raid", "Standard arc"],
  home: {
    Raid: [[8.7, 7, KAB_RAIDERS[0]], [4.6, 3, KAB_RAIDERS[1]], [4.2, 4.6, KAB_RAIDERS[2]], [3.9, 6.2, KAB_RAIDERS[3]], [3.9, 7.8, KAB_RAIDERS[4]], [4.2, 9.4, KAB_RAIDERS[5]], [4.6, 11, KAB_RAIDERS[6]]],
    "Bonus attempt": [[12.9, 7, KAB_RAIDERS[0]], [4.6, 3, KAB_RAIDERS[1]], [4.2, 4.6, KAB_RAIDERS[2]], [3.9, 6.2, KAB_RAIDERS[3]], [3.9, 7.8, KAB_RAIDERS[4]], [4.2, 9.4, KAB_RAIDERS[5]], [4.6, 11, KAB_RAIDERS[6]]],
  },
  away: {
    "Standard arc": kabDef([12.7, 12.0, 11.4, 11.1, 11.4, 12.0, 12.7], [2.8, 4.3, 5.7, 7, 8.3, 9.7, 11.2]),
    "Deep defence": kabDef([13.4, 13.0, 12.6, 12.4, 12.6, 13.0, 13.4], [2.8, 4.3, 5.7, 7, 8.3, 9.7, 11.2]),
    "Right-side block": kabDef([12.7, 12.2, 11.6, 11.1, 11.6, 12.4, 13.0], [2.6, 3.8, 5, 6.2, 7.6, 9.6, 11.4]),
  },
};


/* Rugby union: 100 × 70 m between the try lines, 10 m in-goals, 2 m run-off.
   Try lines at x = 12 and 112, halfway at 62. Home attacks right; shirts 1–15. */

export const RUGBY = { x0: 2, x1: 122, try0: 12, try1: 112, mid: 62, y0: 2, y1: 72 } as const;

const RUGBY_SPORT: AbsoluteSport = {
  id: "rugby",
  name: "Rugby",
  blurb: "Rugby union, 15-a-side",
  size: "100 × 70 m",
  m: 0.8,
  lengthM: 124,
  widthM: 74,
  surface: "grass",
  keeper: false,
  overlays: ["rules", "control", "shape"],
  views: { half: 60, third: 86 },
  teamNames: ["Attack", "Defence"],
  sideLabels: ["Attack", "Defence"],
  ball: "rugby",
  place: "absolute",
  ballAt: [59.5, 37],
  defaults: ["Phase attack", "Flat line"],
  home: {
    "Phase attack": [[54, 30], [55, 25], [54, 20], [54, 44], [55, 49], [54, 54], [53, 10], [53, 64], [57.5, 37], [50, 34], [47, 5], [47, 22], [46, 46], [48, 69], [38, 37]],
    Scrum: [[67, 32.5], [67, 37], [67, 41.5], [62.5, 34.75], [62.5, 39.25], [63, 45.5], [63, 28.5], [58, 37], [67, 25], [57, 23], [45, 4], [53, 16], [49, 9], [57, 64], [40, 37]],
    Lineout: [[72.5, 7], [75, 1], [72.5, 17.8], [72.5, 10.6], [72.5, 14.2], [68.5, 20.5], [66, 24], [68.5, 9], [71, 24.5], [64, 30], [64, 3.5], [60, 37], [56, 44], [52, 62], [46, 37]],
  },
  away: {
    "Flat line": [[64, 32], [64, 42], [64, 27], [64, 47], [64, 22], [64, 52], [64, 17], [64, 57], [63.5, 37], [64, 12], [76, 66], [64, 62], [64, 7], [76, 7], [95, 37]],
    Scrum: [[71.5, 41.5], [71.5, 37], [71.5, 32.5], [76, 39.25], [76, 34.75], [75.5, 28.5], [75.5, 45.5], [80.5, 37], [71.5, 25], [82, 24], [86, 64], [85, 16], [88, 9], [92, 4], [100, 37]],
    Lineout: [[77.5, 17.8], [80, 3.5], [77.5, 7], [77.5, 14.2], [77.5, 10.6], [81.5, 20.5], [85, 24], [81.5, 9], [80, 26], [86, 31], [88, 64], [86, 39], [86, 47], [90, 9], [102, 37]],
  },
};

/* Netball: 30.5 × 15.25 m court in thirds, 4.9 m goal circles, 1.5 m run-off.
   Home attacks the right goal. */

export const NETBALL = { x0: 1.5, x1: 32, y0: 1.5, y1: 16.75, cy: 9.125, t1: 1.5 + 30.5 / 3, t2: 1.5 + (30.5 * 2) / 3, circle: 4.9 } as const;
export const NETBALL_POS = ["GS", "GA", "WA", "C", "WD", "GD", "GK"] as const;
const nb = (pts: [number, number][]): AbsSlot[] => pts.map(([x, y], i) => [x, y, NETBALL_POS[i]]);

const NETBALL_SPORT: AbsoluteSport = {
  id: "netball",
  name: "Netball",
  blurb: "7-a-side, thirds and playing areas",
  size: "30.5 × 15.25 m",
  m: 0.26,
  lengthM: 33.5,
  widthM: 18.25,
  surface: "netball",
  keeper: false,
  overlays: ["rules", "control", "lanes"],
  views: { half: 15.5 },
  teamNames: ["Home", "Away"],
  sideLabels: ["Home", "Away"],
  ball: "netball",
  namedSlots: true,
  place: "absolute",
  ballAt: [17.6, 9.125],
  defaults: ["Centre pass", "Centre pass defence"],
  home: {
    "Centre pass": nb([[28.5, 9.1], [23.5, 5.5], [23, 13.5], [16.75, 9.125], [10, 4.5], [9.5, 12.5], [4.5, 9.1]]),
    "Circle attack": nb([[30, 7.6], [28.6, 11.6], [24, 4], [23.2, 14.5], [19, 8], [14, 5], [8, 9.1]]),
  },
  away: {
    "Centre pass defence": nb([[3.2, 10.5], [8.2, 11.8], [9, 3.2], [18.6, 9.125], [24.3, 12.3], [24.8, 4.3], [30, 10.3]]),
    "Circle defence": nb([[7, 10.3], [13, 6.2], [17.5, 8], [21.8, 12.6], [25.2, 3.2], [27.4, 12.5], [31, 6.4]]),
  },
};

/* Ultimate frisbee: 64 × 37 m central zone, 18 m end zones, 2 m run-off.
   End zone lines at x = 20 and 84, brick marks 18 m in. Home attacks right. */

export const ULTIMATE = { x0: 2, x1: 102, ez0: 20, ez1: 84, y0: 2, y1: 39, brick: 18 } as const;
const ult = (names: string[], pts: [number, number][]): AbsSlot[] => pts.map(([x, y], i) => [x, y, names[i]]);
const VERT = ["Handler", "Handler", "", "", "", "", ""];
const HO = ["Handler", "Handler", "Handler", "", "", "", ""];
const D7 = ["Mark", "", "", "", "", "", ""];
const ZONE = ["Cup", "Cup", "Cup", "Wing", "Wing", "Middle", "Deep"];
const LINE7: [number, number][] = [5.5, 10.5, 15.5, 20.5, 25.5, 30.5, 35.5].map((y) => [0, y]);

const ULTIMATE_SPORT: AbsoluteSport = {
  id: "ultimate",
  name: "Ultimate",
  blurb: "Ultimate frisbee, 7-a-side",
  size: "100 × 37 m",
  m: 0.6,
  lengthM: 104,
  widthM: 41,
  surface: "grass",
  keeper: false,
  overlays: ["control", "shape", "lanes"],
  views: { half: 50, third: 62 },
  teamNames: ["Offence", "Defence"],
  sideLabels: ["Offence", "Defence"],
  ball: "disc",
  namedSlots: true,
  place: "absolute",
  ballAt: [42.3, 20.5],
  defaults: ["Vertical stack", "Person D"],
  home: {
    "Vertical stack": ult(VERT, [[40, 20.5], [36, 26], [48, 20.5], [53, 20.5], [58, 20.5], [63, 20.5], [68, 20.5]]),
    "Horizontal stack": ult(HO, [[40, 20.5], [38, 11], [38, 30], [55, 8], [55, 16.5], [55, 24.5], [55, 33]]),
    "Pull receive": ult(VERT, LINE7.map(([, y]) => [20, y])),
  },
  away: {
    "Person D": ult(D7, [[42.5, 23.8], [38, 30], [49, 24.5], [54, 24.5], [59, 24.5], [64, 24.5], [69, 24.5]]),
    "Zone (cup)": ult(ZONE, [[44.5, 16], [45.5, 20.5], [44.5, 25], [52, 9], [52, 32], [53, 20.5], [70, 20.5]]),
    Pull: ult(["", "", "", "Puller", "", "", ""], LINE7.map(([, y]) => [84, y])),
  },
};

export const SPORTS: Record<SportId, Sport> = {
  football: FOOTBALL,
  futsal: FUTSAL,
  sevens: SEVENS,
  basketball: BASKETBALL,
  cricket: CRICKET,
  hockey: HOCKEY,
  handball: HANDBALL,
  volleyball: VOLLEYBALL,
  kabaddi: KABADDI_SPORT,
  rugby: RUGBY_SPORT,
  netball: NETBALL_SPORT,
  ultimate: ULTIMATE_SPORT,
};

export const SPORT_IDS: SportId[] = ["football", "futsal", "sevens", "cricket", "basketball", "hockey", "handball", "volleyball", "kabaddi", "rugby", "netball", "ultimate"];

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
