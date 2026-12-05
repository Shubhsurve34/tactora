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
  {
    id: "futsal-wall-pass",
    blurb: "Feed the pivot, let the ala run past him and get the one-two back in behind.",
    recipe: {
      title: "Pivot wall pass",
      sport: "futsal",
      home: "1-2-1",
      away: "2-2",
      start: { h4: [30, 10], h2: [16, 16], h3: [16, 4] },
      scenes: [
        {
          note: "The fixo plays into the pivot, who holds off his marker with his back to goal.",
          ball: [6.1, 10],
          passes: [[6.1, 10, 29.6, 10]],
        },
        {
          note: "The right ala sprints past. The pivot lays it off first time.",
          ball: [30, 10],
          passes: [[30, 10, 24, 15.3]],
          runs: [[16, 16, 23.6, 15.6]],
        },
        {
          note: "The pivot spins off his marker and the ala returns it behind the defence.",
          ball: [24, 15.5],
          pos: { h2: [24, 15.5] },
          passes: [[24, 15.5, 34.4, 12.4]],
          runs: [[30, 10, 34.4, 12.4]],
        },
        {
          note: "One touch to set, then across the keeper into the far corner.",
          ball: [34.5, 12.5],
          pos: { h4: [34.5, 12.5], a2: [33.6, 15.4], a0: [38.8, 11] },
          passes: [[34.5, 12.5, 39.8, 9]],
        },
        { note: "Goal. Two passes and the whole defence is behind the ball.", ball: [39.8, 9] },
      ],
    },
  },
  {
    id: "sevens-switch",
    blurb: "Pull their block to one side, switch it fast and go 2 v 1 on the far wing.",
    recipe: {
      title: "Switch and overload",
      sport: "sevens",
      home: "2-3-1",
      away: "3-2-1",
      start: { h1: [18, 25], h2: [18, 12], h3: [30, 31], h4: [27, 18.5], h5: [30, 6], h6: [36, 18.5] },
      scenes: [
        {
          note: "We go right on purpose. Their whole block slides across to the ball.",
          ball: [27, 18.5],
          passes: [[27, 18.5, 30, 30.6]],
        },
        {
          note: "Back inside to the 6, who switches it first time to the far wing.",
          ball: [30, 31],
          pos: { a4: [40, 18], a5: [37, 28], a6: [33, 24], a3: [44, 30], a2: [46, 22], a1: [47, 14] },
          passes: [
            [30, 31, 26.4, 17.4],
            [26, 17, 29.6, 6.6],
          ],
        },
        {
          note: "The far wing attacks the space before they can slide back. The striker peels off to make it 2 v 1.",
          ball: [30, 6.5],
          pos: { h4: [26, 17] },
          runs: [
            [30, 6, 41.6, 7.2],
            [36, 18.5, 43.6, 13.4],
          ],
        },
        {
          note: "Draw the last defender, then cut it back for the striker at the near post.",
          ball: [42, 7.2],
          pos: { h5: [42, 7], h6: [44, 13], a1: [45, 10] },
          passes: [[42, 7.2, 49.2, 16.6]],
          runs: [[44, 13, 49.2, 16.8]],
        },
        { note: "Tap-in. The switch beat their shift by a second.", ball: [49.5, 17], pos: { h6: [49.5, 17], a2: [48.6, 20.4] } },
      ],
    },
  },
  {
    id: "hockey-pc",
    blurb: "Inject, stop at the top of the circle, slap it to the far post for a deflection.",
    recipe: {
      title: "Penalty corner slap and deflect",
      sport: "hockey",
      home: "4-3-3",
      away: "3-3-1-3",
      start: {
        h10: [91.2, 17.5],
        h9: [77, 26],
        h8: [76.5, 29.6],
        h7: [78.6, 33],
        h5: [78, 20.5],
        h6: [76.4, 37],
        h1: [50, 42],
        h2: [48, 33],
        h3: [48, 22],
        h4: [50, 12],
        a0: [90.4, 27.5],
        a1: [91.3, 21.5],
        a2: [91.3, 24.2],
        a3: [91.3, 30.8],
        a4: [91.3, 33.5],
        a5: [44, 8],
        a6: [43, 20],
        a7: [43, 35],
        a8: [44, 47],
        a9: [40, 27.5],
        a10: [38, 15],
      },
      scenes: [
        {
          note: "Penalty corner. The injector pushes it out to the stopper at the top of the circle.",
          ball: [91, 17.5],
          passes: [[91, 17.5, 77.4, 26]],
          runs: [
            [91.3, 24.2, 85.5, 25.4],
            [91.3, 21.5, 86.5, 20.6],
          ],
        },
        {
          note: "Stopped dead. Their first runner is coming, so the hitter slaps it towards the far post.",
          ball: [77.2, 26.4],
          pos: { a2: [85.5, 25.4], a1: [86.5, 20.6], a3: [88.8, 33.6] },
          passes: [[77.2, 26.4, 87.6, 31]],
          runs: [[78.6, 33, 87.6, 31.4]],
        },
        {
          note: "The deflector gets a touch at the far post and steers it past the keeper.",
          ball: [87.6, 31],
          pos: { h7: [87.6, 31.4], a0: [89.6, 27.4] },
          passes: [[87.6, 31, 91.2, 28.6]],
        },
        { note: "In off the deflection. Practise the timing of that run until it's automatic.", ball: [91.2, 28.6] },
      ],
    },
  },
  {
    id: "handball-block",
    blurb: "The pivot blocks the inside defender and the left back shoots through the gap from 9 m.",
    recipe: {
      title: "Pivot block for the back",
      sport: "handball",
      home: "3-3 attack",
      away: "6-0 defence",
      scenes: [
        {
          note: "The centre back attacks the middle and draws two defenders. The pivot steps out to block.",
          ball: [29.5, 10],
          runs: [[29.5, 10, 31, 9.3]],
          screens: [[33.7, 10, 33.2, 6.9]],
        },
        {
          note: "Block set on the inside defender. The centre back feeds the left back on the move.",
          ball: [31.2, 9.2],
          pos: { h3: [31.2, 9.2], h6: [33.2, 6.9], a3: [32.4, 10.3], a4: [32.8, 8.8] },
          passes: [[31.2, 9.2, 30.4, 4.6]],
          runs: [[31.9, 3.2, 30.4, 4.6]],
        },
        {
          note: "The left back runs onto it through the gap the block opened.",
          ball: [30.4, 4.6],
          pos: { h2: [30.4, 4.6] },
          runs: [[30.4, 4.6, 32.4, 5.2]],
        },
        {
          note: "Jump shot from just inside 9 m, over the block, into the far top corner.",
          ball: [32.4, 5.3],
          pos: { h2: [32.4, 5.2], a0: [39, 9.4] },
          passes: [[32.4, 5.3, 39.8, 11.2]],
        },
        { note: "Goal. If they switch the block, the pivot rolls to the 6 m line instead.", ball: [39.8, 11.2] },
      ],
    },
  },
  {
    id: "volley-quick",
    blurb: "Pass to target, quick set to the middle and hit the seam before the block closes.",
    recipe: {
      title: "Serve receive to quick middle",
      sport: "volleyball",
      home: "Serve receive (R1)",
      away: "Serving (R1)",
      zones: [{ kind: "space", x: 15.6, y: 10, w: 4, h: 2.6 }],
      scenes: [
        {
          note: "Their server goes deep to our zone 5.",
          ball: [22.6, 4.4],
          throws: [[22.6, 4.4, 6.4, 5]],
        },
        {
          note: "Our outside passes it up to the target. The setter releases to the net and the middle opens up.",
          ball: [6.4, 5],
          pos: { a0: [19.5, 4.6] },
          passes: [[6.2, 4.8, 10.5, 8.4]],
          runs: [
            [5, 11.6, 10.5, 8.6],
            [10.8, 6.8, 9.3, 6.6],
          ],
        },
        {
          note: "The setter pushes a quick set to the middle, already in the air.",
          ball: [10.5, 8.4],
          pos: { h0: [10.5, 8.6], h2: [9.3, 6.6] },
          passes: [[10.5, 8.4, 11.2, 6.9]],
          runs: [[9.3, 6.6, 11, 6.8]],
        },
        {
          note: "First-tempo hit into the seam behind their block.",
          ball: [11.2, 6.9],
          pos: { h2: [11.1, 6.8], a2: [12.4, 7.1] },
          shots: [[11.2, 6.9, 17.4, 11.3]],
        },
        { note: "Kill. Their back row never had time to move.", ball: [17.4, 11.3] },
      ],
    },
  },
  {
    id: "kabaddi-touch",
    blurb: "Cross the baulk, bait the cover's dive, take the touch and race back over the midline.",
    recipe: {
      title: "Running hand touch",
      sport: "kabaddi",
      home: "Raid",
      away: "Standard arc",
      scenes: [
        {
          note: "The raider crosses the baulk line and tests the right corner.",
          ball: [0.3, 0.3],
          runs: [[8.7, 7, 11.3, 3.7]],
        },
        {
          note: "The right cover dives for the ankle. The raider sees it coming.",
          ball: [0.3, 0.3],
          pos: { h0: [11.3, 3.7] },
          runs: [[12, 4.3, 11.6, 4.1]],
        },
        {
          note: "Touch on the cover's hand, turn and sprint for the midline before the chain closes.",
          ball: [0.3, 0.3],
          pos: { a1: [11.6, 4.2], a0: [12.3, 3.1], a2: [11.1, 5.4] },
          runs: [[11.3, 3.7, 7, 6]],
        },
        { note: "Back over the midline. One point to the raiders, and the cover is out.", ball: [0.3, 0.3], pos: { h0: [6.8, 6] } },
      ],
    },
  },
  {
    id: "rugby-scrum-13",
    blurb: "Off the scrum the 10 holds the 12's decoy line and pops it back inside to the 13 for a line break.",
    recipe: {
      title: "Scrum, 13 on the inside ball",
      sport: "rugby",
      home: "Scrum",
      away: "Scrum",
      scenes: [
        { note: "Clean ball at the base of the scrum. The 9 runs round to clear it.", ball: [61, 37], runs: [[67, 25, 61, 31.5]] },
        {
          note: "9 to 10. The 12 runs a hard decoy line while the 13 swings back inside.",
          ball: [61.6, 30.8],
          pos: { h8: [61, 31.5] },
          passes: [[61.6, 30.8, 57.2, 22.6]],
          runs: [
            [53, 16, 58.5, 12.5],
            [49, 9, 55.5, 18.5],
          ],
        },
        {
          note: "The 10 holds the defence on the 12, then pops it back inside to the 13.",
          ball: [57.6, 22.4],
          pos: { h11: [58.5, 12.5], h12: [55.5, 18.5] },
          passes: [[57.6, 22.4, 56, 18.8]],
        },
        { note: "The 13 hits the gap between the flanker and the 10.", ball: [56.2, 18.9], runs: [[55.5, 18.5, 72, 19]] },
        { note: "Line break. Support runners, get on his shoulder.", ball: [72.6, 19.3], pos: { h12: [72, 19] } },
      ],
    },
  },
  {
    id: "netball-centre",
    blurb: "GA leads into the centre third, takes the centre pass and feeds the GS holding in the circle.",
    recipe: {
      title: "Centre pass to the circle",
      sport: "netball",
      home: "Centre pass",
      away: "Centre pass defence",
      scenes: [
        { note: "On the whistle the GA dodges and leads into the centre third.", ball: [17.6, 9.125], runs: [[23.5, 5.5, 20.5, 4.5]] },
        {
          note: "The C hits the GA on the lead, with the GD chasing.",
          ball: [17.6, 9.125],
          pos: { h1: [20.5, 4.5], a5: [22.4, 5.4] },
          passes: [[17.6, 9.125, 20.6, 4.8]],
        },
        {
          note: "The GS drives to the near post and holds. GA feeds the circle.",
          ball: [20.9, 4.9],
          runs: [[28.5, 9.1, 27.6, 6.6]],
          passes: [[20.9, 4.9, 27.6, 6.6]],
        },
        { note: "GS takes it on the hold, turns and shoots.", ball: [27.9, 6.9], pos: { h0: [27.6, 6.6], a6: [29.2, 8.2] }, shots: [[27.9, 6.9, 31.8, 9.125]] },
        { note: "Goal. Centre pass back to the other team.", ball: [31.8, 9.125] },
      ],
    },
  },
  {
    id: "ultimate-vert-huck",
    blurb: "The front of the stack cuts under for the open-side throw, then the deep goes long for the huck.",
    recipe: {
      title: "Vertical stack: under, then huck",
      sport: "ultimate",
      home: "Vertical stack",
      away: "Person D",
      scenes: [
        { note: "The front of the stack fakes deep and cuts under to the open side.", ball: [42.3, 20.5], runs: [[48, 20.5, 46, 10]] },
        {
          note: "Easy open-side throw. The deep sets off on the long cut.",
          ball: [42.3, 20.5],
          pos: { h2: [46, 10], a2: [48, 13.5] },
          passes: [[42.3, 20.5, 46.3, 10.6]],
          runs: [[68, 20.5, 80, 12]],
        },
        {
          note: "The deep has a step on the defender. Huck it into space.",
          ball: [46.6, 10.9],
          pos: { h6: [80, 12], a6: [77, 15.5] },
          throws: [[46.6, 10.9, 92, 12]],
          runs: [[80, 12, 92, 12]],
        },
        { note: "Caught in the end zone. Point.", ball: [92.5, 12.4], pos: { h6: [92, 12], a6: [89, 15.5] } },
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
