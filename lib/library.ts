/**
 * Ready-made moves. Each one is an ordinary board, built from two formations
 * plus the positions that change step by step, so it opens, edits, plays,
 * presents and shares like anything a user draws.
 *
 * Coordinates are pitch metres: x 0–105 (home attacks right), y 0–68
 * (home's right flank is the bottom touchline).
 */

import {
  type Board,
  type Drawing,
  type Frame,
  type Mark,
  type PitchView,
  type XY,
  type Zone,
  DEFAULT_OVERLAYS,
  defaultBoard,
  teamInFormation,
} from "./board";
import { type SportId, sportOf } from "./sports";

type Line = [number, number, number, number];

type Scene = {
  note: string;
  ball: XY;
  /** Players who move in this step (absolute positions). Everyone else stays put. */
  pos?: Record<string, XY>;
  runs?: Line[];
  passes?: Line[];
  /** Basketball: dribbles and screens. Cricket: shots and throws. */
  dribbles?: Line[];
  screens?: Line[];
  shots?: Line[];
  throws?: Line[];
};

type Recipe = {
  title: string;
  /** Sport of the move (football if left out). Positions are in metres. */
  sport?: SportId;
  home: string;
  away: string;
  /** Push a whole team up (+) or back (−) the pitch before the move starts; keepers move a third as far. */
  shift?: { home?: number; away?: number };
  /** Starting positions that differ from the shifted formations. */
  start?: Record<string, XY>;
  zones?: Omit<Zone, "id">[];
  marks?: [string, string][];
  /** Zoom in for moves that happen in one part of the pitch. */
  view?: PitchView;
  scenes: Scene[];
};

export type LibraryMove = {
  id: string;
  title: string;
  blurb: string;
  shapes: string;
  steps: number;
  sport: SportId;
  board: () => Board;
};

function build(r: Recipe): Board {
  const sport = sportOf(r.sport);
  // Recipes are written in metres; boards are in units.
  const u = (v: number) => Math.round((v / sport.m) * 100) / 100;
  const at = ([x, y]: XY): XY => [u(x), u(y)];
  const atAll = (o: Record<string, XY> = {}) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, at(v)]));
  const line = ([x1, y1, x2, y2]: Line): Line => [u(x1), u(y1), u(x2), u(y2)];
  const base = defaultBoard(sport.id);
  const home = teamInFormation("home", r.home, sport);
  const away = teamInFormation("away", r.away, sport);
  const pos: Record<string, XY> = { ...home.pos, ...away.pos };
  for (const [id, [x, y]] of Object.entries(pos)) {
    const dx = (id[0] === "h" ? r.shift?.home : r.shift?.away) ?? 0;
    const keeper = id[1] === "0" && id.length === 2;
    const move = id[0] === "h" ? dx : -dx;
    pos[id] = [x + (keeper ? move / 3 : move), y];
  }
  Object.assign(pos, atAll(r.start));

  const frames: Frame[] = [];
  const drawings: Drawing[] = [];
  let current = pos;
  r.scenes.forEach((s, step) => {
    current = { ...current, ...atAll(s.pos) };
    frames.push({ pos: current, ball: at(s.ball), note: s.note });
    (s.runs ?? []).map(line).forEach(([x1, y1, x2, y2], i) => drawings.push({ id: `r${step}-${i}`, kind: "run", step, x1, y1, x2, y2 }));
    (s.passes ?? []).map(line).forEach(([x1, y1, x2, y2], i) => drawings.push({ id: `p${step}-${i}`, kind: "pass", step, x1, y1, x2, y2 }));
    const extra: [Line[] | undefined, Drawing["kind"]][] = [
      [s.dribbles, "dribble"],
      [s.screens, "screen"],
      [s.shots, "shot"],
      [s.throws, "throw"],
    ];
    for (const [lines, kind] of extra) {
      (lines ?? []).map(line).forEach(([x1, y1, x2, y2], i) => drawings.push({ id: `${kind[0]}${kind[1]}${step}-${i}`, kind, step, x1, y1, x2, y2 }));
    }
  });

  const marks: Mark[] = (r.marks ?? []).map(([from, to], i) => ({ id: `m${i}`, from, to }));
  const zones: Zone[] = (r.zones ?? []).map((z, i) => ({ ...z, x: u(z.x), y: u(z.y), w: u(z.w), h: u(z.h), id: `z${i}` }));

  return {
    ...base,
    title: r.title,
    home: { ...base.home, formation: r.home },
    away: { ...base.away, formation: r.away, shown: true },
    players: [...home.players, ...away.players],
    sport: sport.id,
    frames,
    drawings,
    zones,
    marks,
    view: r.view ?? "full",
    overlays: { ...DEFAULT_OVERLAYS },
  };
}

const RECIPES: { id: string; blurb: string; recipe: Recipe }[] = [
  {
    id: "overlap",
    blurb: "The winger cuts inside and drags the full-back with him, so the overlap runs free down the line.",
    recipe: {
      title: "Overlapping full-back",
      home: "4-3-3",
      away: "4-4-2",
      shift: { home: 30, away: 6 },
      start: { h8: [68, 52], h10: [67, 15] },
      scenes: [
        {
          note: "The 8 has the ball. The winger holds the touchline and pins their full-back.",
          ball: [57.5, 47.2],
          passes: [[57.5, 47.2, 68.5, 52.5]],
          runs: [[45, 57, 62, 61.5]],
        },
        {
          note: "Ball into the winger. Our full-back starts his run around the outside.",
          ball: [70.5, 54],
          pos: { h8: [70.5, 54], h1: [63, 62], a4: [79, 55], a8: [69, 60.5] },
          runs: [
            [71, 54, 76.5, 48.5],
            [63, 62, 85.5, 64],
          ],
        },
        {
          note: "The winger drives inside and takes their full-back with him. The overlap is free.",
          ball: [77, 48],
          pos: { h8: [77, 48], h1: [86, 64], a4: [80.5, 50.5], a8: [80, 62.5], h9: [80, 36] },
          passes: [[77, 48, 89.5, 62.8]],
        },
        {
          note: "Release the overlap. The full-back has time to pick his cross.",
          ball: [90, 63],
          pos: { h1: [90, 63], h9: [94.5, 37], h10: [90, 24], a3: [93.5, 40.5], a2: [93, 30], a8: [86, 63] },
          passes: [[90, 63, 98, 37.5]],
          runs: [[90, 24, 96, 28]],
        },
        {
          note: "Low and hard to the near post, with the far winger attacking the back post.",
          ball: [98.5, 37.5],
          pos: { h9: [98.5, 37.5], h10: [96.5, 28.5], a3: [96.5, 41], a2: [95, 32.5] },
        },
      ],
    },
  },
  {
    id: "gegenpress",
    blurb: "Let them play to the full-back, then jump together and lock every exit. Win it back high.",
    recipe: {
      title: "Gegenpress trap",
      home: "4-3-3",
      away: "4-4-2",
      shift: { home: 36 },
      start: { h8: [74, 53], h10: [74, 16] },
      zones: [{ kind: "press", x: 76, y: 46, w: 26, h: 20 }],
      marks: [
        ["h6", "a7"],
        ["h5", "a8"],
      ],
      scenes: [
        {
          note: "Their centre-back has it. Our 9 curves his run to block the switch to the other side.",
          ball: [90.5, 41.8],
          pos: { h9: [84, 32] },
          runs: [[78, 34, 84, 32.5]],
        },
        {
          note: "The pass to their full-back is the trigger. Everyone jumps at once.",
          ball: [89.5, 57],
          pos: { a4: [89.5, 57] },
          runs: [
            [74, 53, 85, 56],
            [62.6, 47.2, 78, 55.5],
            [84, 32, 88, 45],
          ],
        },
        {
          note: "Winger presses, the 8 locks the inside pass, the 9 cuts the way back. No exit.",
          ball: [89.5, 57],
          pos: { h8: [86, 56], h5: [79.5, 56], a8: [80, 59], h9: [88, 46], h6: [75, 43], h1: [68, 62] },
        },
        {
          note: "Turnover high up the pitch. Attack straight away before they set.",
          ball: [85, 57],
          pos: { h8: [85, 57], a4: [88, 59] },
          passes: [[85, 57, 93.5, 41.5]],
        },
        {
          note: "Two passes from winning it back to a shot on goal.",
          ball: [94, 40],
          pos: { h9: [94, 40], a3: [96, 44], a2: [95, 32] },
        },
      ],
    },
  },
  {
    id: "third-man",
    blurb: "The direct pass is blocked, so play through the 9 and find the runner arriving from deep.",
    recipe: {
      title: "Third-man run",
      home: "4-3-3",
      away: "4-4-2",
      shift: { home: 18, away: 4 },
      start: { h9: [68, 34] },
      scenes: [
        {
          note: "The 6 has it, but their midfielder blocks the lane into our 8.",
          ball: [43.5, 34],
          pos: { a6: [62, 24] },
          runs: [[68, 34, 63.5, 31]],
        },
        {
          note: "Play into the 9, who drops off their back line to receive.",
          ball: [63, 31],
          pos: { h9: [63, 31], a2: [80, 30] },
          runs: [[45, 21, 71.5, 22]],
        },
        {
          note: "First time into the 8's run. The third man arrives facing goal.",
          ball: [72, 22],
          pos: { h7: [72, 22], h9: [64, 32], a6: [66, 25] },
          runs: [
            [72, 22, 83.5, 26],
            [58, 13, 88, 14],
          ],
        },
        {
          note: "Now the 8 runs at their back line with a runner either side of him.",
          ball: [84, 26],
          pos: { h7: [84, 26], h10: [89, 14], h9: [80, 36], h8: [80, 52], a2: [88, 28] },
        },
      ],
    },
  },
  {
    id: "short-corner",
    blurb: "A short corner and a one-two change the angle, then a near-post flick for the back-post runner.",
    recipe: {
      title: "Short corner routine",
      view: "third",
      home: "4-3-3",
      away: "4-4-2",
      shift: { home: 40 },
      start: {
        h0: [22, 34],
        h1: [70, 58],
        h4: [70, 12],
        h5: [104, 67],
        h8: [99, 64],
        h2: [93, 32],
        h3: [94, 40],
        h9: [95, 35.5],
        h10: [88, 30],
        h7: [87, 44],
        h6: [75, 34],
        a0: [103.5, 34],
        a1: [104, 38.6],
        a2: [99, 34],
        a3: [99.5, 41],
        a6: [98, 30],
        a7: [97.5, 38],
        a9: [96, 45],
        a8: [99.5, 58],
        a10: [88, 36],
        a5: [92, 26],
        a4: [93, 46],
      },
      scenes: [
        {
          note: "Taker on the flag and a short option. The big men start on the edge of the six-yard box.",
          ball: [104.3, 67.3],
          passes: [[104, 67, 99.4, 64]],
        },
        {
          note: "Play it short. Their nearest defender has to come out to close it.",
          ball: [99, 64],
          pos: { a8: [100, 61] },
          runs: [[104, 67, 99.3, 57.5]],
        },
        {
          note: "One-two. The taker gets it back with a much better angle into the box.",
          ball: [99, 57],
          pos: { h5: [99, 57], h8: [98, 64], a8: [100.5, 61], a2: [98.5, 34.5], a3: [98, 41.5] },
          passes: [[99, 57, 99.5, 39.5]],
          runs: [[94, 40, 99, 39]],
        },
        {
          note: "Whip it to the near post. Our 4 gets across his man and flicks it on.",
          ball: [99.5, 39],
          pos: { h3: [99.5, 39], h9: [99.8, 35.2], h2: [101, 31], a3: [99, 42], a2: [98, 33], a0: [102.5, 35], a7: [96.5, 37] },
          passes: [[99.5, 39, 102, 31]],
        },
        {
          note: "The far-post runner attacks the flick. A chance right on the goal line.",
          ball: [102, 31],
          pos: { h2: [102, 31], a6: [99.5, 28.5] },
        },
      ],
    },
  },
  {
    id: "pick-and-roll",
    blurb: "The big screens the ball handler's man, then rolls to the rim while two defenders chase the ball.",
    recipe: {
      title: "Pick and roll",
      sport: "basketball",
      home: "4-out 1-in",
      away: "Man-to-man",
      start: {
        a0: [18.8, 7.5],
        a1: [21.4, 3.4],
        a2: [21.4, 11.6],
        a3: [25.9, 12.6],
        a4: [24.6, 6.1],
      },
      scenes: [
        {
          note: "The point guard brings it up. The big comes out to set a screen at the top.",
          ball: [17.2, 7.5],
          pos: { h4: [18.7, 6.2], a4: [19.6, 3.9] },
          screens: [[25.6, 5.3, 18.7, 6.2]],
        },
        {
          note: "Drive hard off the screen. Now two defenders are guarding the ball.",
          ball: [20.6, 9.7],
          pos: { h0: [20.6, 9.7], a0: [19.4, 8.6], a4: [21.4, 8.5] },
          dribbles: [[17.5, 7.5, 20.5, 9.6]],
        },
        {
          note: "The big rolls to the rim behind the defence. The corner stays wide.",
          ball: [21.2, 10.3],
          pos: { h0: [21.2, 10.3], h4: [24.9, 7.1], a4: [22.2, 9.4], a3: [25.2, 11.3] },
          runs: [[18.7, 6.2, 24.8, 7.1]],
        },
        {
          note: "Bounce pass to the roller for a lay-up. If the corner defender helps, kick it out for three.",
          ball: [24.9, 7.1],
          pos: { a3: [25, 9.2] },
          passes: [[21.2, 10.3, 24.8, 7.2]],
        },
      ],
    },
  },
  {
    id: "cover-drive",
    blurb: "A drive through the gap between cover and mid-off, the chase, and the throw back to the keeper.",
    recipe: {
      title: "Cover drive for two",
      sport: "cricket",
      home: "Pace: attacking",
      away: "Batters",
      zones: [{ kind: "space", x: 22, y: 26, w: 30, h: 22 }],
      scenes: [
        {
          note: "Full and wide. The batter drives through the gap between cover and mid-off.",
          ball: [34, 38],
          shots: [[83, 70.5, 22, 33]],
        },
        {
          note: "Mid-off chases it down. The batters run hard for the first.",
          ball: [26, 35],
          pos: { h7: [28, 37], a0: [68, 72], a1: [83, 68] },
          runs: [
            [49, 58, 29, 38],
            [84.3, 70.8, 68.5, 72],
            [66.5, 65.9, 82.5, 68.5],
          ],
        },
        {
          note: "Turn for two only if the throw is long. Here it comes in flat to the keeper.",
          ball: [94, 69],
          pos: { a0: [83, 72.4], a1: [67, 66] },
          throws: [[28, 37, 94, 69]],
          runs: [
            [68, 72, 82.5, 72.4],
            [83, 68, 67.5, 66.2],
          ],
        },
      ],
    },
  },
];

export const MOVES: LibraryMove[] = RECIPES.map(({ id, blurb, recipe }) => ({
  id,
  title: recipe.title,
  blurb,
  shapes: `${recipe.home} vs ${recipe.away}`,
  steps: recipe.scenes.length,
  sport: recipe.sport ?? "football",
  board: () => build(recipe),
}));
