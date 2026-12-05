/**
 * Tactora board model.
 *
 * The pitch is drawn in metres: 105 long (x, left to right) and 68 wide (y).
 * Home defends the left goal and attacks right; away is mirrored.
 *
 * A board is a sequence of steps (frames). Players keep their identity
 * (team, number, name) across steps; only positions change, so a move can
 * be played back as an animation.
 */

import { type Sport, type SportId, SPORTS, SPORT_IDS, dims, formationNames, sportOf } from "./sports";

export type { Sport, SportId } from "./sports";

/** Football pitch size in metres (units and metres are the same for football). */
export const PITCH_W = 105;
export const PITCH_H = 68;
export const HALF = PITCH_W / 2;
export const MAX_STEPS = 12;
/** Longest caption a step can carry. */
export const MAX_NOTE = 140;
/** Longest text note on the pitch. */
export const MAX_LABEL = 40;

export type Team = "home" | "away";
export type XY = [number, number];
export type DrawKind = "run" | "pass" | "dribble" | "screen" | "shot" | "throw";
/** Pack order of drawing kinds. Older readers see anything past 1 as a pass. */
export const DRAW_KINDS: DrawKind[] = ["run", "pass", "dribble", "screen", "shot", "throw"];
export type ZoneKind = "press" | "space";
export type Tool = "move" | DrawKind | "press" | "space" | "mark" | "text" | "erase";
/** How much of the pitch is shown: all of it, the half home attacks, or the final third. */
export type PitchView = "full" | "half" | "third";

export type Player = { id: string; team: Team; num: number; name: string };
/** One step. `note` is the caption shown while the move plays into this step. */
export type Frame = { pos: Record<string, XY>; ball: XY; note?: string };
export type Drawing = { id: string; kind: DrawKind; step: number; x1: number; y1: number; x2: number; y2: number };
export type Zone = { id: string; kind: ZoneKind; x: number; y: number; w: number; h: number };
export type Mark = { id: string; from: string; to: string };
/** A text note on the grass, shown on one step like runs and passes. */
export type Label = { id: string; step: number; x: number; y: number; text: string };

/**
 * Pitch views. `x0` is where the view starts along the pitch; zoomed views
 * show home attacking up the screen, so set pieces get the whole frame.
 */
export const VIEWS: Record<PitchView, { x0: number; name: string; short: string }> = {
  full: { x0: 0, name: "Full pitch", short: "Full" },
  half: { x0: HALF - 3, name: "Attacking half", short: "Half" },
  third: { x0: 64, name: "Final third", short: "Third" },
};
export const VIEW_KEYS: PitchView[] = ["full", "half", "third"];

/** Where a view starts along the surface, in board units, or null if the sport has no such view. */
export function viewStart(sport: Sport, view: PitchView): number | null {
  if (view === "full") return 0;
  const m = sport.views[view];
  return m === undefined ? null : m / sport.m;
}

/** Views a sport offers, full first. */
export const viewsFor = (sport: Sport): PitchView[] => VIEW_KEYS.filter((v) => viewStart(sport, v) !== null);

export type Overlays = {
  control: boolean;
  shape: boolean;
  offside: boolean;
  shadows: boolean;
  lanes: boolean;
  /** Sport rules: cricket fielding restrictions, basketball paint and spacing. */
  rules: boolean;
};

export const OVERLAY_KEYS: (keyof Overlays)[] = ["control", "shape", "offside", "shadows", "lanes", "rules"];

export type TeamInfo = { name: string; color: string; formation: string };

export type Board = {
  title: string;
  home: TeamInfo;
  away: TeamInfo & { shown: boolean };
  players: Player[];
  frames: Frame[];
  drawings: Drawing[];
  zones: Zone[];
  marks: Mark[];
  labels: Label[];
  view: PitchView;
  sport: SportId;
  overlays: Overlays;
};

/** Football formations: [depth, width] pairs, goalkeeper first. depth 0 = own goal line. width 0 = the team's right flank. */
export const FORMATIONS: Record<string, [number, number][]> = (SPORTS.football as Extract<Sport, { place: "relative" }>).formations;

export const FORMATION_NAMES = Object.keys(FORMATIONS);


export const HOME_COLOR = "#d8432b";
export const AWAY_COLOR = "#2443c9";
export const TEAM_COLORS = ["#d8432b", "#2443c9", "#16201b", "#f2f4ef", "#e0a400", "#7b2fbf", "#0f8a5f", "#e0569b"];

export const DEFAULT_OVERLAYS: Overlays = { control: false, shape: false, offside: false, shadows: false, lanes: false, rules: true };

const round = (n: number) => Math.round(n * 10) / 10;
export const clampX = (x: number, sport: Sport = SPORTS.football) => Math.min(dims(sport).W + 2, Math.max(-2, x));
export const clampY = (y: number, sport: Sport = SPORTS.football) => Math.min(dims(sport).H + 2, Math.max(-2, y));

/** Slot 0 of each team is the goalkeeper. */
export const isKeeper = (id: string, sport: Sport = SPORTS.football) => sport.keeper && id.length === 2 && id[1] === "0";

/** Where a formation slot sits on the surface for a team, in board units. */
export function slotPosition(team: Team, depth: number, width: number, sport: Sport = SPORTS.football): XY {
  if (sport.place !== "relative") return [0, 0];
  const along = sport.inset + depth * sport.span;
  const x = team === "home" ? along : sport.lengthM - along;
  // Home attacks left-to-right, so its right flank is the bottom touchline; away is mirrored.
  const across = sport.side + width * (sport.widthM - sport.side * 2);
  const y = team === "home" ? sport.widthM - across : across;
  return [round(x / sport.m), round(y / sport.m)];
}

/** Players and positions for one side in a set-up. Cricket fielders are named after their positions. */
export function teamInFormation(
  team: Team,
  formation: string,
  sport: Sport = SPORTS.football,
): { players: Player[]; pos: Record<string, XY> } {
  const players: Player[] = [];
  const pos: Record<string, XY> = {};
  const fallback = sport.defaults[team === "home" ? 0 : 1];
  if (sport.place === "relative") {
    const slots = sport.formations[formation] ?? sport.formations[fallback];
    const shirts = sport.shirts?.[formation] ?? sport.shirts?.[fallback];
    slots.forEach(([depth, width], i) => {
      const id = `${team[0]}${i}`;
      players.push({ id, team, num: shirts?.[i] ?? i + 1, name: "" });
      pos[id] = slotPosition(team, depth, width, sport);
    });
  } else {
    const sets = team === "home" ? sport.home : sport.away;
    const slots = sets[formation] ?? sets[fallback];
    slots.forEach(([x, y, label], i) => {
      const id = `${team[0]}${i}`;
      players.push({ id, team, num: i + 1, name: sport.namedSlots ? (label ?? "") : "" });
      pos[id] = [round(x / sport.m), round(y / sport.m)];
    });
  }
  return { players, pos };
}

/** Where the ball starts for a sport, in board units. */
export function ballStart(sport: Sport): XY {
  if (sport.place === "absolute") return [round(sport.ballAt[0] / sport.m), round(sport.ballAt[1] / sport.m)];
  const { W, H } = dims(sport);
  return [W / 2, H / 2];
}

export function defaultBoard(sportId: SportId = "football"): Board {
  const sport = sportOf(sportId);
  const [hf, af] = sport.defaults;
  const home = teamInFormation("home", hf, sport);
  const away = teamInFormation("away", af, sport);
  return {
    title: "",
    home: { name: sport.teamNames[0], color: HOME_COLOR, formation: hf },
    away: { name: sport.teamNames[1], color: AWAY_COLOR, formation: af, shown: true },
    players: [...home.players, ...away.players],
    frames: [{ pos: { ...home.pos, ...away.pos }, ball: ballStart(sport), note: "" }],
    drawings: [],
    zones: [],
    marks: [],
    labels: [],
    view: "full",
    sport: sport.id,
    overlays: { ...DEFAULT_OVERLAYS },
  };
}

/** Move a team into a formation in one step, keeping names and numbers. */
export function applyFormation(board: Board, team: Team, formation: string, step: number): Board {
  const sport = sportOf(board.sport);
  const { players: named, pos } = teamInFormation(team, formation, sport);
  const frames = board.frames.map((f, i) => (i === step ? { ...f, pos: { ...f.pos, ...pos } } : f));
  // Cricket fielders take the name of their new position.
  const players = sport.namedSlots
    ? board.players.map((p) => named.find((n) => n.id === p.id) ?? p)
    : board.players;
  return { ...board, players, [team]: { ...board[team], formation }, frames };
}

export function addStep(board: Board, after: number): Board {
  if (board.frames.length >= MAX_STEPS) return board;
  const src = board.frames[after];
  const copy: Frame = { pos: { ...src.pos }, ball: [...src.ball] as XY, note: "" };
  const frames = [...board.frames.slice(0, after + 1), copy, ...board.frames.slice(after + 1)];
  const drawings = board.drawings.map((d) => (d.step > after ? { ...d, step: d.step + 1 } : d));
  const labels = board.labels.map((l) => (l.step > after ? { ...l, step: l.step + 1 } : l));
  return { ...board, frames, drawings, labels };
}

export function removeStep(board: Board, index: number): Board {
  if (board.frames.length <= 1) return board;
  const frames = board.frames.filter((_, i) => i !== index);
  const drawings = board.drawings
    .filter((d) => d.step !== index)
    .map((d) => (d.step > index ? { ...d, step: d.step - 1 } : d));
  const labels = board.labels
    .filter((l) => l.step !== index)
    .map((l) => (l.step > index ? { ...l, step: l.step - 1 } : l));
  return { ...board, frames, drawings, labels };
}

export function movePlayer(board: Board, step: number, id: string, at: XY): Board {
  const frames = board.frames.map((f, i) => (i === step ? { ...f, pos: { ...f.pos, [id]: at } } : f));
  return { ...board, frames };
}

export function setNote(board: Board, step: number, note: string): Board {
  const frames = board.frames.map((f, i) => (i === step ? { ...f, note: note.slice(0, MAX_NOTE) } : f));
  return { ...board, frames };
}

/**
 * Which step's caption to show at timeline position t. While the board
 * holds on a step, that step; while it moves, the step it is moving into.
 */
export function noteStep(t: number, steps: number): number {
  return Math.max(0, Math.min(steps - 1, Math.ceil(t - 1e-6)));
}

export function moveBall(board: Board, step: number, at: XY): Board {
  const frames = board.frames.map((f, i) => (i === step ? { ...f, ball: at } : f));
  return { ...board, frames };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Positions at timeline position t (0 = first step, frames.length - 1 = last),
 * eased between steps.
 */
export function frameAt(board: Board, t: number): Frame {
  const last = board.frames.length - 1;
  const clamped = Math.max(0, Math.min(last, t));
  const i = Math.min(last, Math.floor(clamped));
  const a = board.frames[i];
  if (i === last || clamped === i) return a;
  const b = board.frames[i + 1];
  const k = ease(clamped - i);
  const mix = (p: XY, q: XY): XY => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const pos: Record<string, XY> = {};
  for (const id of Object.keys(a.pos)) pos[id] = b.pos[id] ? mix(a.pos[id], b.pos[id]) : a.pos[id];
  return { pos, ball: mix(a.ball, b.ball) };
}

/* --------------------------------------------------------------------------
   Share links: the whole board lives in the URL hash, so nothing is stored
   on a server. Compact arrays keep links short; deflate shrinks them more
   where the browser supports CompressionStream.

   v2: [2, title, home, away, players, frames, drawings, zones, marks, overlayBits, notes?, labels?, view?, sport?]
       notes (one caption per step), labels ([step, x, y, text]) and view
       (0 full, 1 half, 2 third) and sport (index in SPORT_IDS, 0 football)
       are only written when used, and older
       readers ignore them, so links stay compatible both ways.
   v1 (first release): one frame, positions stored per player.
   -------------------------------------------------------------------------- */

export function pack(board: Board): unknown[] {
  const ids = board.players.map((p) => p.id);
  const idx = new Map(ids.map((id, i) => [id, i]));
  const out: unknown[] = [
    2,
    board.title,
    [board.home.name, board.home.color, board.home.formation],
    [board.away.name, board.away.color, board.away.formation, board.away.shown ? 1 : 0],
    board.players.map((p) => [p.team === "home" ? 0 : 1, p.num, p.name]),
    board.frames.map((f) => [round(f.ball[0]), round(f.ball[1]), ...ids.flatMap((id) => (f.pos[id] ?? [0, 0]).map(round))]),
    board.drawings.map((d) => [Math.max(0, DRAW_KINDS.indexOf(d.kind)), d.step, round(d.x1), round(d.y1), round(d.x2), round(d.y2)]),
    board.zones.map((z) => [z.kind === "press" ? 0 : 1, round(z.x), round(z.y), round(z.w), round(z.h)]),
    board.marks.map((m) => [idx.get(m.from) ?? -1, idx.get(m.to) ?? -1]).filter(([a, b]) => a >= 0 && b >= 0),
    OVERLAY_KEYS.reduce((bits, key, i) => (board.overlays[key] ? bits | (1 << i) : bits), 0),
  ];
  const notes = board.frames.some((f) => f.note) ? board.frames.map((f) => f.note ?? "") : 0;
  const labels = board.labels
    .filter((l) => l.text.trim())
    .map((l) => [l.step, round(l.x), round(l.y), l.text.slice(0, MAX_LABEL)]);
  const view = VIEW_KEYS.indexOf(board.view);
  const sport = SPORT_IDS.indexOf(board.sport);
  const extras: unknown[] = [notes, labels.length ? labels : 0, view > 0 ? view : 0, sport > 0 ? sport : 0];
  while (extras.length && extras[extras.length - 1] === 0) extras.pop();
  return out.concat(extras);
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const str = (v: unknown, max: number, fallback = "") => (typeof v === "string" ? v.slice(0, max) : fallback);
const color = (v: unknown, fallback: string) =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
const formation = (v: unknown, names: string[], fallback: string) =>
  typeof v === "string" && names.includes(v) ? v : fallback;
const shirt = (v: unknown, fallback: number) => (isNum(v) ? Math.max(0, Math.min(99, Math.round(v))) : fallback);


function teamInfo(raw: unknown, sport: Sport, team: Team, fallbackColor: string): TeamInfo {
  const a = Array.isArray(raw) ? raw : [];
  const i = team === "home" ? 0 : 1;
  return {
    name: str(a[0], 24, sport.teamNames[i]),
    color: color(a[1], fallbackColor),
    formation: formation(a[2], formationNames(sport, team), sport.defaults[i]),
  };
}

/** Rebuild a board from untrusted data. Returns null if it isn't a board. */
export function unpack(data: unknown): Board | null {
  if (!Array.isArray(data)) return null;
  if (data[0] === 1) return unpackV1(data);
  if (data[0] !== 2) return null;

  const [, title, home, away, players, frames, drawings, zones, marks, bits, notes, labels, view, sportIdx] = data as unknown[];
  const sport = sportOf((isNum(sportIdx) && SPORT_IDS[sportIdx]) || "football");
  const { W, H } = dims(sport);
  const cx = (x: number) => clampX(x, sport);
  const cy = (y: number) => clampY(y, sport);
  const point = (x: unknown, y: unknown): XY => [cx(isNum(x) ? x : W / 2), cy(isNum(y) ? y : H / 2)];
  if (!Array.isArray(players) || !Array.isArray(frames) || frames.length === 0) return null;

  const counts = { home: 0, away: 0 };
  const outPlayers: Player[] = [];
  for (const p of players.slice(0, 40)) {
    if (!Array.isArray(p)) return null;
    const team: Team = p[0] === 1 ? "away" : "home";
    const i = counts[team]++;
    outPlayers.push({ id: `${team[0]}${i}`, team, num: shirt(p[1], i + 1), name: str(p[2], 24) });
  }

  const outFrames: Frame[] = [];
  for (const f of frames.slice(0, MAX_STEPS)) {
    if (!Array.isArray(f)) return null;
    const pos: Record<string, XY> = {};
    outPlayers.forEach((p, i) => {
      pos[p.id] = point(f[2 + i * 2], f[3 + i * 2]);
    });
    const note = Array.isArray(notes) ? str(notes[outFrames.length], MAX_NOTE) : "";
    outFrames.push({ pos, ball: point(f[0], f[1]), note });
  }

  const steps = outFrames.length;
  const outDrawings: Drawing[] = [];
  if (Array.isArray(drawings)) {
    drawings.slice(0, 300).forEach((d, i) => {
      if (!Array.isArray(d) || ![d[2], d[3], d[4], d[5]].every(isNum)) return;
      const step = isNum(d[1]) ? Math.max(0, Math.min(steps - 1, Math.round(d[1]))) : 0;
      outDrawings.push({
        id: `d${i}`,
        kind: DRAW_KINDS[d[0] as number] ?? "pass",
        step,
        x1: cx(d[2] as number),
        y1: cy(d[3] as number),
        x2: cx(d[4] as number),
        y2: cy(d[5] as number),
      });
    });
  }

  const outZones: Zone[] = [];
  if (Array.isArray(zones)) {
    zones.slice(0, 40).forEach((z, i) => {
      if (!Array.isArray(z) || ![z[1], z[2], z[3], z[4]].every(isNum)) return;
      const [x, y] = point(z[1], z[2]);
      outZones.push({
        id: `z${i}`,
        kind: z[0] === 0 ? "press" : "space",
        x,
        y,
        w: Math.max(1, Math.min(W, z[3] as number)),
        h: Math.max(1, Math.min(H, z[4] as number)),
      });
    });
  }

  const outMarks: Mark[] = [];
  if (Array.isArray(marks)) {
    marks.slice(0, 40).forEach((m, i) => {
      if (!Array.isArray(m) || !isNum(m[0]) || !isNum(m[1])) return;
      const a = outPlayers[m[0]];
      const b = outPlayers[m[1]];
      if (a && b && a.id !== b.id) outMarks.push({ id: `m${i}`, from: a.id, to: b.id });
    });
  }

  const outLabels: Label[] = [];
  if (Array.isArray(labels)) {
    labels.slice(0, 60).forEach((l, i) => {
      if (!Array.isArray(l) || !isNum(l[1]) || !isNum(l[2])) return;
      const text = str(l[3], MAX_LABEL).trim();
      if (!text) return;
      const step = isNum(l[0]) ? Math.max(0, Math.min(steps - 1, Math.round(l[0]))) : 0;
      const [x, y] = point(l[1], l[2]);
      outLabels.push({ id: `l${i}`, step, x, y, text });
    });
  }

  const flags = isNum(bits) ? bits : 0;
  const overlays = { ...DEFAULT_OVERLAYS };
  OVERLAY_KEYS.forEach((key, i) => {
    overlays[key] = Boolean(flags & (1 << i));
  });

  const awayRaw = Array.isArray(away) ? away : [];
  return {
    title: str(title, 60),
    home: teamInfo(home, sport, "home", HOME_COLOR),
    away: { ...teamInfo(away, sport, "away", AWAY_COLOR), shown: awayRaw[3] !== 0 },
    players: outPlayers,
    frames: outFrames,
    drawings: outDrawings,
    zones: outZones,
    marks: outMarks,
    labels: outLabels,
    view: ((isNum(view) && VIEW_KEYS[view]) || "full") as PitchView,
    sport: sport.id,
    overlays,
  };
}

function unpackV1(data: unknown[]): Board | null {
  const [, title, home, away, players, ball, drawings] = data;
  const sport = SPORTS.football;
  const point = (x: unknown, y: unknown): XY => [clampX(isNum(x) ? x : HALF), clampY(isNum(y) ? y : PITCH_H / 2)];
  if (!Array.isArray(players)) return null;
  const counts = { home: 0, away: 0 };
  const outPlayers: Player[] = [];
  const pos: Record<string, XY> = {};
  for (const p of players.slice(0, 40)) {
    if (!Array.isArray(p) || !isNum(p[1]) || !isNum(p[2])) continue;
    const team: Team = p[0] === 1 ? "away" : "home";
    const i = counts[team]++;
    const id = `${team[0]}${i}`;
    outPlayers.push({ id, team, num: shirt(p[3], i + 1), name: str(p[4], 24) });
    pos[id] = point(p[1], p[2]);
  }
  const outDrawings: Drawing[] = [];
  if (Array.isArray(drawings)) {
    drawings.slice(0, 200).forEach((d, i) => {
      if (!Array.isArray(d) || ![d[1], d[2], d[3], d[4]].every(isNum)) return;
      outDrawings.push({
        id: `d${i}`,
        kind: DRAW_KINDS[d[0] as number] ?? "pass",
        step: 0,
        x1: clampX(d[1] as number),
        y1: clampY(d[2] as number),
        x2: clampX(d[3] as number),
        y2: clampY(d[4] as number),
      });
    });
  }
  const b = Array.isArray(ball) ? ball : [];
  const awayRaw = Array.isArray(away) ? away : [];
  return {
    title: str(title, 60),
    home: teamInfo(home, sport, "home", HOME_COLOR),
    away: { ...teamInfo(away, sport, "away", AWAY_COLOR), shown: awayRaw[3] !== 0 },
    players: outPlayers,
    frames: [{ pos, ball: point(b[0], b[1]), note: "" }],
    drawings: outDrawings,
    zones: [],
    marks: [],
    labels: [],
    view: "full",
    sport: "football",
    overlays: { ...DEFAULT_OVERLAYS },
  };
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** Board → "z…" (deflated) or "j…" (plain) for the URL hash. */
export async function encodeBoard(board: Board): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(pack(board)));
  if (typeof CompressionStream !== "undefined") {
    try {
      return "z" + toBase64Url(await pipe(json, new CompressionStream("deflate-raw")));
    } catch {
      // fall through to plain
    }
  }
  return "j" + toBase64Url(json);
}

export async function decodeBoard(code: string): Promise<Board | null> {
  try {
    let bytes = fromBase64Url(code.slice(1));
    if (code[0] === "z") {
      if (typeof DecompressionStream === "undefined") return null;
      bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
    } else if (code[0] !== "j") {
      return null;
    }
    if (bytes.length > 400_000) return null;
    return unpack(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}
