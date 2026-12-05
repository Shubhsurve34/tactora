"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  type Board,
  type Drawing,
  type DrawKind,
  type Overlays,
  type PitchView,
  type Team,
  type Tool,
  type XY,
  type Zone,
  type ZoneKind,
  MAX_LABEL,
  MAX_NOTE,
  MAX_STEPS,
  TEAM_COLORS,
  VIEWS,
  viewsFor,
  addStep,
  applyFormation,
  clampX,
  clampY,
  decodeBoard,
  defaultBoard,
  encodeBoard,
  frameAt,
  moveBall,
  movePlayer,
  noteStep,
  removeStep,
  setNote,
} from "@/lib/board";
import {
  canRecordVideo,
  download,
  drawCaption,
  drawNote,
  recordVideo,
  slug,
  svgToImage,
  timelineAt,
  timelineLength,
} from "@/lib/export";
import { type LibraryMove, MOVES } from "@/lib/library";
import { type SportId, SPORTS, SPORT_IDS, dims, formationNames, sportOf } from "@/lib/sports";
import { Presenter } from "./Presenter";
import { Quiz } from "./Quiz";
import { type QuizRef, quizHash, readQuiz } from "@/lib/quiz";
import { PAD, Pitch } from "./Pitch";
import { FormationGlyph } from "./FormationGlyph";
import { Timeline } from "./Timeline";
import {
  AnalysisIcon,
  ChevronDownIcon,
  CloseIcon,
  EraseIcon,
  ImageIcon,
  LibraryIcon,
  LinkIcon,
  MarkIcon,
  MoveIcon,
  NewBoardIcon,
  PassIcon,
  PresentIcon,
  PressIcon,
  ReelIcon,
  RunIcon,
  DribbleIcon,
  ScreenIcon,
  ShotIcon,
  ThrowIcon,
  SpaceIcon,
  TeamsIcon,
  TextIcon,
  UndoIcon,
  VideoIcon,
} from "./Icons";
import { AnalysisPanel } from "./AnalysisPanel";
import { useAnalysis } from "./useAnalysis";

const STORAGE_KEY = "tactora:board";
const HISTORY_LIMIT = 80;

type Drag =
  | { kind: "player"; id: string; dx: number; dy: number; moved: boolean; startX: number; startY: number }
  | { kind: "ball"; dx: number; dy: number; moved: boolean }
  | { kind: "draw"; draw: DrawKind; x1: number; y1: number }
  | { kind: "zone"; zone: ZoneKind; x1: number; y1: number }
  | { kind: "mark"; from: string }
  | { kind: "label"; id: string; dx: number; dy: number; moved: boolean; startX: number; startY: number };

type IconCmp = (p: { size?: number }) => React.ReactElement;

type ToolDef = [Tool, string, string, string, IconCmp];

const MOVE: ToolDef = ["move", "Move", "V", "Drag players and the ball. Tap a player to name them.", MoveIcon];
const NOTE: ToolDef = ["text", "Note", "T", "Tap to add a text note to this step. Drag a note to move it.", TextIcon];
const ERASE: ToolDef = ["erase", "Erase", "E", "Tap a line, zone, note or link to remove it.", EraseIcon];

const FOOTBALL_TOOLS: ToolDef[] = [
  MOVE,
  ["run", "Run", "R", "Drag on the pitch to draw a run for this step.", RunIcon],
  ["pass", "Pass", "P", "Drag on the pitch to draw a pass for this step.", PassIcon],
  ["press", "Press zone", "Z", "Drag a box where your team should press.", PressIcon],
  ["space", "Space", "S", "Drag a box over space to attack.", SpaceIcon],
  ["mark", "Mark", "M", "Drag from a player to the opponent they mark.", MarkIcon],
  NOTE,
  ERASE,
];

/** Each sport gets the tools its coaches draw with. */
const SPORT_TOOLS: Partial<Record<SportId, ToolDef[]>> = {
  basketball: [
    MOVE,
    ["run", "Cut", "C", "Drag to draw a cut: a player moving without the ball.", RunIcon],
    ["pass", "Pass", "P", "Drag to draw a pass for this step.", PassIcon],
    ["dribble", "Dribble", "D", "Drag to draw the ball handler's dribble.", DribbleIcon],
    ["screen", "Screen", "S", "Drag from the screener to where they set the screen.", ScreenIcon],
    ["press", "Help zone", "Z", "Drag a box where the defense helps or traps.", PressIcon],
    ["mark", "Guard", "G", "Drag from a defender to the player they guard.", MarkIcon],
    NOTE,
    ERASE,
  ],
  handball: [
    MOVE,
    ["run", "Run", "R", "Drag on the court to draw a run for this step.", RunIcon],
    ["pass", "Pass", "P", "Drag to draw a pass for this step.", PassIcon],
    ["screen", "Block", "B", "Drag from a pivot to where they set the block.", ScreenIcon],
    ["press", "Press zone", "Z", "Drag a box where the defence steps out.", PressIcon],
    ["space", "Space", "S", "Drag a box over the gap to attack.", SpaceIcon],
    ["mark", "Mark", "M", "Drag from a defender to the attacker they take.", MarkIcon],
    NOTE,
    ERASE,
  ],
  volleyball: [
    MOVE,
    ["run", "Move", "R", "Drag to show where a player moves after the serve.", RunIcon],
    ["throw", "Serve", "W", "Drag from the server to where the serve lands.", ThrowIcon],
    ["pass", "Pass / set", "P", "Drag to draw a pass or a set.", PassIcon],
    ["shot", "Attack", "A", "Drag from the hitter to where the attack lands.", ShotIcon],
    ["space", "Target", "S", "Drag a box over the zone to serve or hit into.", SpaceIcon],
    NOTE,
    ERASE,
  ],
  kabaddi: [
    MOVE,
    ["run", "Raid path", "R", "Drag to draw the raider's path, or a defender's move.", RunIcon],
    ["mark", "Tackle", "K", "Drag from a defender to the raider they tackle.", MarkIcon],
    ["press", "Trap zone", "Z", "Drag a box where the defence traps the raider.", PressIcon],
    NOTE,
    ERASE,
  ],
  rugby: [
    MOVE,
    ["run", "Run line", "R", "Drag to draw a support or strike run.", RunIcon],
    ["pass", "Pass", "P", "Drag to draw a pass. Passes go sideways or back.", PassIcon],
    ["shot", "Kick", "K", "Drag from the kicker to where the kick lands.", ShotIcon],
    ["press", "Rush zone", "Z", "Drag a box where the defence rushes up.", PressIcon],
    ["space", "Space", "S", "Drag a box over the space to attack.", SpaceIcon],
    ["mark", "Tackle", "M", "Drag from a defender to the runner they tackle.", MarkIcon],
    NOTE,
    ERASE,
  ],
  netball: [
    MOVE,
    ["run", "Lead", "R", "Drag to draw a dodge and lead into space.", RunIcon],
    ["pass", "Pass", "P", "Drag to draw a pass for this step.", PassIcon],
    ["shot", "Shot", "H", "Drag from the shooter to the post.", ShotIcon],
    ["space", "Space", "S", "Drag a box over the space to lead into.", SpaceIcon],
    ["press", "Zone", "Z", "Drag a box where the defence zones.", PressIcon],
    ["mark", "Mark", "M", "Drag from a defender to the player they mark.", MarkIcon],
    NOTE,
    ERASE,
  ],
  ultimate: [
    MOVE,
    ["run", "Cut", "C", "Drag to draw a cut: in, out or break-side.", RunIcon],
    ["pass", "Throw", "P", "Drag to draw a short throw for this step.", PassIcon],
    ["throw", "Huck", "H", "Drag from the thrower to where the long throw lands.", ThrowIcon],
    ["space", "Lane", "S", "Drag a box over the open lane to cut into.", SpaceIcon],
    ["press", "Zone", "Z", "Drag a box where the zone or cup sits.", PressIcon],
    ["mark", "Mark", "M", "Drag from a defender to the player they mark.", MarkIcon],
    NOTE,
    ERASE,
  ],
  cricket: [
    MOVE,
    ["shot", "Shot", "H", "Drag from the batter to where the ball goes.", ShotIcon],
    ["run", "Run", "R", "Drag to draw a run between the wickets or a fielder's chase.", RunIcon],
    ["throw", "Throw", "W", "Drag from a fielder to the stumps or the bowler.", ThrowIcon],
    ["space", "Gap", "G", "Drag a box over a gap in the field the batter can target.", SpaceIcon],
    NOTE,
    ERASE,
  ],
};

const toolsFor = (id: SportId): ToolDef[] => SPORT_TOOLS[id] ?? FOOTBALL_TOOLS;
const DRAW_TOOLS = new Set<Tool>(["run", "pass", "dribble", "screen", "shot", "throw"]);

let idCounter = 0;
const newId = (p: string) => `${p}${Date.now().toString(36)}${(idCounter++).toString(36)}`;

export function TacticsBoard() {
  const [board, setBoard] = useState<Board>(defaultBoard);
  const [step, setStep] = useState(0);
  const [tool, setTool] = useState<Tool>("move");
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [draftLine, setDraftLine] = useState<Drawing | null>(null);
  const [draftZone, setDraftZone] = useState<Zone | null>(null);
  const [draftMark, setDraftMark] = useState<{ from: string; x: number; y: number } | null>(null);
  const [playT, setPlayT] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [recording, setRecording] = useState<number | null>(null);
  const [tab, setTab] = useState<"teams" | "analysis">("teams");
  const [toast, setToast] = useState("");
  const [canUndo, setCanUndo] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [quiz, setQuiz] = useState<QuizRef | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [videoMenu, setVideoMenu] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const fieldRef = useRef<SVGGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const historyRef = useRef<{ board: Board; step: number }[]>([]);
  const boardRef = useRef(board);
  const stepRef = useRef(step);
  const toastTimer = useRef<number | undefined>(undefined);
  const playRef = useRef<{ raf: number; start: number } | null>(null);
  const overlayOpen = useRef(false);
  const videoMenuRef = useRef<HTMLDivElement>(null);
  const labelInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    boardRef.current = board;
    stepRef.current = step;
  }, [board, step]);

  useEffect(() => {
    overlayOpen.current = presenting || libraryOpen || quiz !== null;
  }, [presenting, libraryOpen, quiz]);

  // Put the cursor in the note's text box once the tap that made it is over.
  useEffect(() => {
    if (!selectedLabel) return;
    const id = window.setTimeout(() => labelInputRef.current?.focus({ preventScroll: true }), 0);
    return () => window.clearTimeout(id);
  }, [selectedLabel]);

  // Close the video menu on an outside click or Esc.
  useEffect(() => {
    if (!videoMenu) return;
    const onDown = (e: PointerEvent) => {
      if (!videoMenuRef.current?.contains(e.target as Node)) setVideoMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setVideoMenu(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [videoMenu]);

  const steps = board.frames.length;
  const sport = sportOf(board.sport);
  const tools = toolsFor(sport.id);
  const toolsRef = useRef(tools);
  useEffect(() => {
    toolsRef.current = tools;
  }, [tools]);
  const { W: SW, H: SH } = dims(sport);
  const views = viewsFor(sport);
  const surfaceWord =
    sport.id === "ultimate" ? "field" : sport.surface === "grass" || sport.surface === "turf" ? "pitch" : sport.surface === "oval" ? "field" : sport.surface === "mat" ? "mat" : "court";
  const moves = MOVES.filter((m) => m.sport === sport.id);
  const playing = playT !== null;
  const frame = useMemo(
    () => (playT !== null ? frameAt(board, playT) : board.frames[Math.min(step, steps - 1)]),
    [board, playT, step, steps],
  );
  const shownStep = playT !== null ? Math.min(steps - 1, Math.floor(playT)) : step;
  const prevFrame = playT === null && step > 0 ? board.frames[step - 1] : null;
  const analysis = useAnalysis(board, frame);

  const say = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2800);
  }, []);

  /* History ---------------------------------------------------------------- */

  const remember = useCallback(() => {
    historyRef.current.push({ board: boardRef.current, step: stepRef.current });
    if (historyRef.current.length > HISTORY_LIMIT) historyRef.current.shift();
    setCanUndo(true);
  }, []);

  const change = useCallback(
    (next: Board | ((b: Board) => Board)) => {
      remember();
      setBoard(next);
    },
    [remember],
  );

  const undo = useCallback(() => {
    const prev = historyRef.current.pop();
    if (!prev) return;
    setBoard(prev.board);
    setStep(Math.min(prev.step, prev.board.frames.length - 1));
    setCanUndo(historyRef.current.length > 0);
    setSelected(null);
    setSelectedLabel(null);
  }, []);

  /* Playback --------------------------------------------------------------- */

  const stop = useCallback(() => {
    if (playRef.current) cancelAnimationFrame(playRef.current.raf);
    playRef.current = null;
    setPlayT(null);
  }, []);

  const play = useCallback(() => {
    const total = boardRef.current.frames.length;
    if (total < 2) {
      say("Add a second step to play the move.");
      return;
    }
    if (playRef.current) cancelAnimationFrame(playRef.current.raf);
    setSelected(null);
    const state = { raf: 0, start: performance.now() };
    playRef.current = state;
    const tick = (now: number) => {
      if (playRef.current !== state) return;
      const n = boardRef.current.frames.length;
      const length = timelineLength(n, speed);
      let elapsed = now - state.start;
      if (elapsed >= length) {
        if (loop) {
          state.start = now;
          elapsed = 0;
        } else {
          playRef.current = null;
          setPlayT(null);
          setStep(n - 1);
          return;
        }
      }
      setPlayT(timelineAt(elapsed, n, speed));
      state.raf = requestAnimationFrame(tick);
    };
    state.raf = requestAnimationFrame(tick);
    setPlayT(0);
  }, [loop, say, speed]);

  useEffect(
    () => () => {
      if (playRef.current) cancelAnimationFrame(playRef.current.raf);
    },
    [],
  );

  /* Load, save, layout ----------------------------------------------------- */

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setVertical(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const match = window.location.hash.match(/^#b=([A-Za-z0-9_-]+)/);
      let next: Board | null = null;
      if (match) {
        next = await decodeBoard(match[1]);
        if (!next && !cancelled) say("That link couldn't be opened, so here's a fresh board.");
      } else {
        // /board?sport=cricket opens that sport: its last board, or a fresh one.
        const wanted = new URLSearchParams(window.location.search).get("sport");
        const sportId = wanted && (SPORT_IDS as string[]).includes(wanted) ? (wanted as SportId) : null;
        try {
          const saved = window.localStorage.getItem(sportId ? `${STORAGE_KEY}:${sportId}` : STORAGE_KEY);
          if (saved) next = await decodeBoard(saved);
        } catch {
          // storage blocked: start fresh
        }
        if (sportId && next?.sport !== sportId) next = defaultBoard(sportId);
      }
      if (cancelled) return;
      if (next) {
        setBoard(next);
        const q = match ? readQuiz(window.location.hash) : null;
        const ok = q && q.step >= 1 && q.step < next.frames.length && next.players.some((p) => p.id === q.player);
        if (ok) setQuiz(q);
        else if (match && next.frames.length > 1) say(`This move has ${next.frames.length} steps. Press play to watch it.`);
      }
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [say]);

  useEffect(() => {
    if (!loaded) return;
    const id = window.setTimeout(async () => {
      try {
        const code = await encodeBoard(board);
        window.localStorage.setItem(STORAGE_KEY, code);
        window.localStorage.setItem(`${STORAGE_KEY}:${board.sport}`, code);
      } catch {
        // private mode or full storage
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [board, loaded]);

  /* Steps ------------------------------------------------------------------ */

  const goTo = useCallback(
    (i: number) => {
      stop();
      setSelected(null);
      setSelectedLabel(null);
      setStep(Math.max(0, Math.min(boardRef.current.frames.length - 1, i)));
    },
    [stop],
  );

  const newStep = useCallback(() => {
    stop();
    if (boardRef.current.frames.length >= MAX_STEPS) {
      say(`A move can have up to ${MAX_STEPS} steps.`);
      return;
    }
    const at = stepRef.current;
    change((b) => addStep(b, at));
    setStep(at + 1);
    say(`Step ${at + 2} added. Move players to show what happens next.`);
  }, [change, say, stop]);

  const deleteStep = useCallback(() => {
    stop();
    if (boardRef.current.frames.length <= 1) return;
    const at = stepRef.current;
    change((b) => removeStep(b, at));
    setStep(Math.max(0, at - 1));
  }, [change, stop]);

  /* Keyboard --------------------------------------------------------------- */

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (overlayOpen.current) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.isContentEditable)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " ") {
        e.preventDefault();
        if (playRef.current) stop();
        else play();
        return;
      }
      if (e.key === "ArrowRight") return goTo(stepRef.current + 1);
      if (e.key === "ArrowLeft") return goTo(stepRef.current - 1);
      const key = e.key.toLowerCase();
      if (key === "n") return newStep();
      const found = toolsRef.current.find(([, , k]) => k.toLowerCase() === key);
      if (found) setTool(found[0]);
      else if (key === "escape") {
        setSelected(null);
        setSelectedLabel(null);
        setTool("move");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, newStep, play, stop, undo]);

  /* Pointer ---------------------------------------------------------------- */

  function point(e: React.PointerEvent): { x: number; y: number } {
    const ctm = fieldRef.current?.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  }

  function capture(e: React.PointerEvent) {
    svgRef.current?.setPointerCapture(e.pointerId);
  }

  function onPlayerDown(e: React.PointerEvent, id: string) {
    if (playing || recording !== null) return;
    if (tool === "mark") {
      e.stopPropagation();
      capture(e);
      const at = point(e);
      dragRef.current = { kind: "mark", from: id };
      setDraftMark({ from: id, x: at.x, y: at.y });
      return;
    }
    if (tool !== "move") return;
    e.stopPropagation();
    const at = point(e);
    const p = frame.pos[id];
    if (!p) return;
    capture(e);
    dragRef.current = { kind: "player", id, dx: at.x - p[0], dy: at.y - p[1], moved: false, startX: at.x, startY: at.y };
  }

  function onBallDown(e: React.PointerEvent) {
    if (playing || recording !== null || tool !== "move") return;
    e.stopPropagation();
    const at = point(e);
    capture(e);
    dragRef.current = { kind: "ball", dx: at.x - frame.ball[0], dy: at.y - frame.ball[1], moved: false };
  }

  function onLabelDown(e: React.PointerEvent, id: string) {
    if (playing || recording !== null || (tool !== "move" && tool !== "text")) return;
    const label = board.labels.find((l) => l.id === id);
    if (!label) return;
    e.stopPropagation();
    const at = point(e);
    capture(e);
    dragRef.current = { kind: "label", id, dx: at.x - label.x, dy: at.y - label.y, moved: false, startX: at.x, startY: at.y };
  }

  function onPitchDown(e: React.PointerEvent) {
    if (recording !== null) return;
    if (playing) {
      stop();
      return;
    }
    const at = point(e);
    if (DRAW_TOOLS.has(tool)) {
      const draw = tool as DrawKind;
      capture(e);
      dragRef.current = { kind: "draw", draw, x1: at.x, y1: at.y };
      setDraftLine({ id: "draft", kind: draw, step, x1: at.x, y1: at.y, x2: at.x, y2: at.y });
    } else if (tool === "press" || tool === "space") {
      capture(e);
      dragRef.current = { kind: "zone", zone: tool, x1: at.x, y1: at.y };
      setDraftZone({ id: "draft", kind: tool, x: at.x, y: at.y, w: 0, h: 0 });
    } else if (tool === "text") {
      const id = newId("l");
      // Drop notes that were opened but never written.
      change((b) => ({
        ...b,
        labels: [...b.labels.filter((l) => l.text.trim()), { id, step, x: clampX(at.x, sport), y: clampY(at.y, sport), text: "" }],
      }));
      setSelected(null);
      setSelectedLabel(id);
    } else if (tool === "move") {
      setSelected(null);
      setSelectedLabel(null);
    }
  }

  function onMove(e: React.PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;
    const at = point(e);

    if (drag.kind === "draw") {
      setDraftLine({ id: "draft", kind: drag.draw, step, x1: drag.x1, y1: drag.y1, x2: clampX(at.x, sport), y2: clampY(at.y, sport) });
      return;
    }
    if (drag.kind === "zone") {
      const x2 = Math.max(0, Math.min(SW, at.x));
      const y2 = Math.max(0, Math.min(SH, at.y));
      const x1 = Math.max(0, Math.min(SW, drag.x1));
      const y1 = Math.max(0, Math.min(SH, drag.y1));
      setDraftZone({ id: "draft", kind: drag.zone, x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) });
      return;
    }
    if (drag.kind === "mark") {
      setDraftMark({ from: drag.from, x: at.x, y: at.y });
      return;
    }

    if (!drag.moved) {
      if ((drag.kind === "player" || drag.kind === "label") && Math.hypot(at.x - drag.startX, at.y - drag.startY) < 0.6) return;
      drag.moved = true;
      remember();
    }
    const next: XY = [clampX(at.x - drag.dx, sport), clampY(at.y - drag.dy, sport)];
    if (drag.kind === "label") {
      const id = drag.id;
      setBoard((b) => ({ ...b, labels: b.labels.map((l) => (l.id === id ? { ...l, x: next[0], y: next[1] } : l)) }));
    } else if (drag.kind === "player") {
      const id = drag.id;
      setBoard((b) => movePlayer(b, step, id, next));
    } else {
      setBoard((b) => moveBall(b, step, next));
    }
  }

  function onUp(e: React.PointerEvent) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;

    if (drag.kind === "draw") {
      const d = draftLine;
      setDraftLine(null);
      if (d && Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 2) {
        change((b) => ({ ...b, drawings: [...b.drawings, { ...d, id: newId("d") }] }));
      }
      return;
    }
    if (drag.kind === "zone") {
      const z = draftZone;
      setDraftZone(null);
      if (z && z.w > 2 && z.h > 2) change((b) => ({ ...b, zones: [...b.zones, { ...z, id: newId("z") }] }));
      return;
    }
    if (drag.kind === "mark") {
      setDraftMark(null);
      const at = point(e);
      const target = analysis.dots
        .filter((d) => d.id !== drag.from)
        .map((d) => ({ d, r: Math.hypot(d.x - at.x, d.y - at.y) }))
        .sort((a, b) => a.r - b.r)[0];
      if (target && target.r < 4) {
        const exists = board.marks.some(
          (m) => (m.from === drag.from && m.to === target.d.id) || (m.to === drag.from && m.from === target.d.id),
        );
        if (!exists) change((b) => ({ ...b, marks: [...b.marks, { id: newId("m"), from: drag.from, to: target.d.id }] }));
      }
      return;
    }
    if (drag.kind === "player" && !drag.moved) {
      setSelectedLabel(null);
      setSelected((s) => (s === drag.id ? null : drag.id));
    }
    if (drag.kind === "label" && !drag.moved) {
      setSelected(null);
      setSelectedLabel(drag.id);
    }
  }

  function onErase(e: React.PointerEvent, kind: "drawing" | "zone" | "mark" | "label", id: string) {
    if (tool !== "erase" || playing) return;
    e.stopPropagation();
    if (kind === "drawing") change((b) => ({ ...b, drawings: b.drawings.filter((d) => d.id !== id) }));
    if (kind === "zone") change((b) => ({ ...b, zones: b.zones.filter((z) => z.id !== id) }));
    if (kind === "mark") change((b) => ({ ...b, marks: b.marks.filter((m) => m.id !== id) }));
    if (kind === "label") change((b) => ({ ...b, labels: b.labels.filter((l) => l.id !== id) }));
  }

  /* Sharing and export ----------------------------------------------------- */

  async function share() {
    const code = await encodeBoard(board);
    const url = `${window.location.origin}${window.location.pathname}#b=${code}`;
    window.history.replaceState(null, "", `#b=${code}`);
    try {
      await navigator.clipboard.writeText(url);
      say(steps > 1 ? `Link copied. It opens all ${steps} steps, ready to play.` : "Link copied. Anyone with it sees this board.");
    } catch {
      say("Copying was blocked. The link is in your address bar.");
    }
  }

  const exportSize = () => {
    const scale = 18;
    // Follow the pitch as drawn: landscape, upright or a zoomed view.
    const box = svgRef.current?.viewBox.baseVal;
    const vw = box?.width || (vertical ? SH : SW) + PAD * 2;
    const vh = box?.height || (vertical ? SW : SH) + PAD * 2;
    // Even sizes keep video encoders happy.
    const even = (n: number) => n - (n % 2);
    return { w: even(Math.round(vw * scale)), h: even(Math.round(vh * scale)) };
  };

  async function savePng() {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      const { w, h } = exportSize();
      const img = await svgToImage(svg, w, h);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error();
      ctx.drawImage(img, 0, 0, w, h);
      drawNote(ctx, w, h, board.frames[step]?.note ?? "");
      drawCaption(ctx, w, h, board.title, steps > 1 ? `Step ${step + 1} of ${steps}` : "");
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
      if (!blob) throw new Error();
      download(blob, `${slug(board.title)}${steps > 1 ? `-step-${step + 1}` : ""}.png`);
      say("Image saved.");
    } catch {
      say("Couldn't make the image in this browser.");
    }
  }

  async function saveVideo(format: "board" | "reel" = "board") {
    setVideoMenu(false);
    if (steps < 2) {
      say("Add a second step first. The video plays the move step by step.");
      return;
    }
    if (!canRecordVideo()) {
      say("This browser can't record video. Try Chrome, Edge or Safari.");
      return;
    }
    stop();
    setSelected(null);
    setRecording(0);
    // Reels use the upright pitch, so flip it while recording.
    if (format === "reel") flushSync(() => setVertical(true));
    try {
      const { w, h } = exportSize();
      const { blob, ext } = await recordVideo({
        svg: () => svgRef.current,
        format,
        notes: board.frames.map((f) => f.note ?? ""),
        width: w,
        height: h,
        steps,
        speed,
        title: board.title,
        show: (t) => flushSync(() => setPlayT(t)),
        onProgress: (f) => setRecording(f),
      });
      download(blob, `${slug(board.title)}${format === "reel" ? "-reel" : ""}.${ext}`);
      say(format === "reel" ? `Reel saved (${ext.toUpperCase()}, 9:16). Ready for Reels, Shorts and Status.` : `Video saved (${ext.toUpperCase()}).`);
    } catch (err) {
      say(err instanceof Error && err.message ? err.message : "Couldn't record the video.");
    } finally {
      setRecording(null);
      setPlayT(null);
      setStep(steps - 1);
      if (format === "reel") setVertical(window.matchMedia("(max-width: 640px)").matches);
    }
  }

  /* Library and presenting ------------------------------------------------- */

  function openMove(m: LibraryMove) {
    stop();
    change(m.board());
    setTool("move");
    setStep(0);
    setSelected(null);
    setLibraryOpen(false);
    window.history.replaceState(null, "", window.location.pathname);
    say(`“${m.title}” loaded with ${m.steps} steps. Press play, or present it.`);
  }

  function present() {
    stop();
    setSelected(null);
    setPresenting(true);
  }

  async function copyQuiz(playerId: string) {
    const code = await encodeBoard(board);
    const url = `${window.location.origin}${window.location.pathname}${quizHash(code, { step, player: playerId })}`;
    try {
      await navigator.clipboard.writeText(url);
      say("Quiz link copied. Players drag themselves to the right spot, then check.");
    } catch {
      window.history.replaceState(null, "", quizHash(code, { step, player: playerId }));
      say("Copying was blocked. The quiz link is in your address bar.");
    }
  }

  const endQuiz = useCallback((at: number) => {
    setQuiz(null);
    setStep(at);
    window.history.replaceState(null, "", window.location.hash.replace(/&q=[^&]*/, ""));
  }, []);

  const endPresenting = useCallback((at: number) => {
    setPresenting(false);
    setStep(at);
  }, []);

  /* Panel helpers ---------------------------------------------------------- */

  function setTeam(team: Team, patch: Partial<Board["home"]> & { shown?: boolean }) {
    change((b) => ({ ...b, [team]: { ...b[team], ...patch } }));
  }

  function pickFormation(e: React.MouseEvent<HTMLButtonElement>) {
    const { team, formation } = e.currentTarget.dataset;
    if ((team !== "home" && team !== "away") || !formation) return;
    change((b) => applyFormation(b, team, formation, step));
  }

  function setView(view: PitchView) {
    if (view === board.view) return;
    change((b) => ({ ...b, view }));
    say(
      view === "full"
        ? `Full ${surfaceWord}.`
        : `${view === "half" && surfaceWord === "court" ? "Half court" : VIEWS[view].name}. ${sport.id === "basketball" ? "The offense attacks up the screen." : "Your team attacks up the screen."}`,
    );
  }

  function toggleOverlay(key: keyof Overlays) {
    setBoard((b) => ({ ...b, overlays: { ...b.overlays, [key]: !b.overlays[key] } }));
  }

  function switchSport(id: SportId) {
    if (id === board.sport) return;
    stop();
    change(defaultBoard(id));
    setTool("move");
    setStep(0);
    setSelected(null);
    setSelectedLabel(null);
    if (!sportOf(id).overlays.length) setTab("teams");
    window.history.replaceState(null, "", `${window.location.pathname}?sport=${id}`);
    say(`${SPORTS[id].name} board ready. Press Ctrl+Z to get your last board back.`);
  }

  function newBoard() {
    stop();
    change(defaultBoard(board.sport));
    setStep(0);
    setSelected(null);
    setSelectedLabel(null);
    window.history.replaceState(null, "", window.location.pathname);
  }

  const selectedPlayer = board.players.find((p) => p.id === selected) ?? null;
  const hint = tools.find(([id]) => id === tool)?.[3] ?? "";
  const busy = recording !== null;
  const hasMarks =
    board.drawings.length > 0 || board.zones.length > 0 || board.marks.length > 0 || board.labels.some((l) => l.text.trim());
  const editingLabel = board.labels.find((l) => l.id === selectedLabel && l.step === step) ?? null;
  const setLabelText = (id: string, text: string) =>
    setBoard((b) => ({ ...b, labels: b.labels.map((l) => (l.id === id ? { ...l, text: text.slice(0, MAX_LABEL) } : l)) }));
  const noteIndex = playT !== null ? noteStep(playT, steps) : step;
  const shownNote = board.frames[noteIndex]?.note ?? "";

  return (
    <div className="studio">
      <div className="studio-head">
        <label className="sport-pick">
          <span className="sr-only">Sport</span>
          <select value={sport.id} onChange={(e) => switchSport(e.target.value as SportId)} disabled={busy}>
            {SPORT_IDS.map((id) => (
              <option key={id} value={id}>
                {SPORTS[id].name}
              </option>
            ))}
          </select>
        </label>
        <input
          className="board-title"
          value={board.title}
          placeholder="Name this move"
          maxLength={60}
          aria-label="Move name"
          onFocus={remember}
          onChange={(e) => setBoard((b) => ({ ...b, title: e.target.value }))}
        />
        <div className="head-actions">
          <button type="button" className="btn btn-quiet btn-icon-text" onClick={newBoard} disabled={busy} title="Start a new board">
            <NewBoardIcon size={18} />
            <span>New</span>
          </button>
          <button type="button" className="btn btn-quiet btn-icon-text" onClick={() => setLibraryOpen(true)} disabled={busy}>
            <LibraryIcon size={18} />
            <span>Moves</span>
          </button>
          <button
            type="button"
            className="btn btn-line btn-icon-text"
            onClick={present}
            disabled={busy}
            title="Show the move full screen, one step at a time"
          >
            <PresentIcon size={18} />
            <span>Present</span>
          </button>
          <button type="button" className="btn btn-line btn-icon-text" onClick={savePng} disabled={busy}>
            <ImageIcon size={18} />
            <span>Image</span>
          </button>
          <div className="menu-wrap" ref={videoMenuRef}>
            <button
              type="button"
              className="btn btn-line btn-icon-text"
              onClick={() => setVideoMenu((v) => !v)}
              disabled={busy || steps < 2}
              aria-haspopup="menu"
              aria-expanded={videoMenu}
              title={steps < 2 ? "Add a second step to make a video" : "Record the move as a video"}
            >
              <VideoIcon size={18} />
              <span>{busy ? `Recording ${Math.round((recording ?? 0) * 100)}%` : "Video"}</span>
              {!busy && <ChevronDownIcon size={16} />}
            </button>
            {videoMenu && (
              <div className="menu" role="menu" aria-label="Video format">
                <button type="button" role="menuitem" onClick={() => saveVideo("board")}>
                  <VideoIcon size={20} />
                  <span>
                    <strong>Landscape</strong>
                    <small>The whole pitch, for YouTube and laptops</small>
                  </span>
                </button>
                <button type="button" role="menuitem" onClick={() => saveVideo("reel")}>
                  <ReelIcon size={20} />
                  <span>
                    <strong>Vertical 9:16</strong>
                    <small>For Reels, Shorts and WhatsApp Status</small>
                  </span>
                </button>
              </div>
            )}
          </div>
          <button type="button" className="btn btn-ink btn-icon-text" onClick={share} disabled={busy}>
            <LinkIcon size={18} />
            <span>Copy link</span>
          </button>
        </div>
      </div>

      <div className="board-layout">
        <section className="stage" aria-label="Tactics board">
          <nav className="rail" role="toolbar" aria-label="Tools" aria-orientation="vertical">
            {tools.map(([id, label, key, , Glyph]) => (
              <button
                key={id}
                type="button"
                className="rail-btn"
                aria-pressed={tool === id}
                aria-label={`${label} (${key})`}
                onClick={() => setTool(id)}
                disabled={busy}
              >
                <Glyph size={21} />
                <span className="tip" role="tooltip">
                  {label}
                  <kbd>{key}</kbd>
                </span>
              </button>
            ))}
            <span className="rail-sep" aria-hidden="true" />
            <button type="button" className="rail-btn" onClick={undo} disabled={!canUndo || busy} aria-label="Undo (Ctrl+Z)">
              <UndoIcon size={21} />
              <span className="tip" role="tooltip">
                Undo
                <kbd>Ctrl Z</kbd>
              </span>
            </button>
            <button
              type="button"
              className="rail-btn"
              onClick={() => {
                change((b) => ({ ...b, drawings: [], zones: [], marks: [], labels: [] }));
                setSelectedLabel(null);
              }}
              disabled={!hasMarks || busy}
              aria-label="Clear runs, passes, zones, notes and marking"
            >
              <CloseIcon size={21} />
              <span className="tip" role="tooltip">
                Clear drawings
              </span>
            </button>
          </nav>

          <div className="stage-main">
            <div className={`pitch-wrap tool-is-${tool}${playing ? " is-playing" : ""}`}>
              <Pitch
                board={board}
                frame={frame}
                prevFrame={prevFrame}
                step={shownStep}
                playing={playing}
                vertical={vertical}
                selected={selected}
                selectedLabel={selectedLabel}
                draftLine={draftLine}
                draftZone={draftZone}
                draftMark={draftMark}
                analysis={analysis}
                svgRef={svgRef}
                fieldRef={fieldRef}
                onPitchDown={onPitchDown}
                onPlayerDown={onPlayerDown}
                onBallDown={onBallDown}
                onLabelDown={onLabelDown}
                onErase={onErase}
                onMove={onMove}
                onUp={onUp}
              />
              <div className="scoreline" aria-hidden="true">
                <span className="score-team">
                  <i style={{ background: board.home.color }} />
                  {board.home.name}
                  <b>{board.home.formation}</b>
                </span>
                {board.away.shown && (
                  <span className="score-team">
                    <i style={{ background: board.away.color }} />
                    {board.away.name}
                    <b>{board.away.formation}</b>
                  </span>
                )}
                <span className="score-step">
                  {shownStep + 1}/{steps}
                </span>
              </div>
              {!busy && views.length > 1 && (
                <div className="view-switch" role="group" aria-label="View">
                  {views.map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={board.view === v}
                      title={v === "half" && surfaceWord === "court" ? "Half court" : VIEWS[v].name}
                      onClick={() => setView(v)}
                    >
                      {VIEWS[v].short}
                    </button>
                  ))}
                </div>
              )}
              {playing && shownNote && (
                <p key={noteIndex} className="step-note">
                  {shownNote}
                </p>
              )}
              {busy && (
                <div className="rec-badge" role="status">
                  <span className="rec-dot" aria-hidden="true" />
                  Recording {Math.round((recording ?? 0) * 100)}%
                </div>
              )}
            </div>

            <Timeline
              steps={steps}
              step={step}
              playT={playT}
              busy={busy}
              speed={speed}
              loop={loop}
              onPlay={play}
              onStop={stop}
              onGo={goTo}
              onAdd={newStep}
              onDelete={deleteStep}
              onSpeed={setSpeed}
              onLoop={setLoop}
            />

            <label className="note-field">
              <span>Step {step + 1} caption</span>
              <input
                value={board.frames[step]?.note ?? ""}
                maxLength={MAX_NOTE}
                placeholder="What happens in this step? Shows when it plays, presents and in videos."
                disabled={playing || busy}
                onFocus={remember}
                onChange={(e) => setBoard((b) => setNote(b, step, e.target.value))}
              />
            </label>

            <p className="board-hint">
              {playing
                ? "Playing. Tap the pitch or press Space to stop."
                : steps > 1 && step > 0 && tool === "move"
                  ? `Step ${step + 1}: drag players to where they go next. The trails show where they came from.`
                  : hint}
            </p>
          </div>
        </section>

        <aside className="panel" aria-label="Board settings">
          {editingLabel && (
            <div className="card card-player card-label">
              <div className="card-head">
                <span className="kit-dot label-dot" aria-hidden="true" />
                <h2>Note on step {step + 1}</h2>
                <button type="button" className="icon-btn" onClick={() => setSelectedLabel(null)} aria-label="Done">
                  <CloseIcon size={18} />
                </button>
              </div>
              <label className="field">
                <span>Text</span>
                <input
                  ref={labelInputRef}
                  value={editingLabel.text}
                  maxLength={MAX_LABEL}
                  placeholder="e.g. Overload here, Trigger the press"
                  onFocus={remember}
                  onChange={(e) => setLabelText(editingLabel.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") setSelectedLabel(null);
                  }}
                />
              </label>
              <button
                type="button"
                className="btn btn-quiet label-delete"
                onClick={() => {
                  const id = editingLabel.id;
                  change((b) => ({ ...b, labels: b.labels.filter((l) => l.id !== id) }));
                  setSelectedLabel(null);
                }}
              >
                Delete note
              </button>
            </div>
          )}

          {selectedPlayer && (
            <div className="card card-player">
              <div className="card-head">
                <span className="kit-dot" style={{ background: board[selectedPlayer.team].color }} aria-hidden="true" />
                <h2>{board[selectedPlayer.team].name} player</h2>
                <button type="button" className="icon-btn" onClick={() => setSelected(null)} aria-label="Close">
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className="field-row">
                <label className="field field-num">
                  <span>Number</span>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={selectedPlayer.num}
                    onFocus={remember}
                    onChange={(e) => {
                      const num = Math.max(0, Math.min(99, Number(e.target.value) || 0));
                      setBoard((b) => ({ ...b, players: b.players.map((p) => (p.id === selectedPlayer.id ? { ...p, num } : p)) }));
                    }}
                  />
                </label>
                <label className="field">
                  <span>Name</span>
                  <input
                    value={selectedPlayer.name}
                    maxLength={24}
                    placeholder="Optional"
                    autoFocus
                    onFocus={remember}
                    onChange={(e) =>
                      setBoard((b) => ({
                        ...b,
                        players: b.players.map((p) => (p.id === selectedPlayer.id ? { ...p, name: e.target.value } : p)),
                      }))
                    }
                  />
                </label>
              </div>
              <div className="quiz-maker">
                <p>
                  {step === 0
                    ? "Go to step 2 or later to quiz your players on this one."
                    : `Quiz link: players see step ${step + 1} and drag ${selectedPlayer.name || `number ${selectedPlayer.num}`} to where they should be.`}
                </p>
                <button type="button" className="btn btn-line" onClick={() => copyQuiz(selectedPlayer.id)} disabled={step === 0}>
                  Copy quiz link
                </button>
              </div>
            </div>
          )}

          <div className={`panel-tabs${sport.overlays.length ? "" : " is-single"}`} role="tablist" aria-label="Panel">
            <button type="button" role="tab" aria-selected={tab === "teams"} onClick={() => setTab("teams")}>
              <TeamsIcon size={18} />
              Teams
            </button>
            {sport.overlays.length > 0 && <button type="button" role="tab" aria-selected={tab === "analysis"} onClick={() => setTab("analysis")}>
              <AnalysisIcon size={18} />
              Analysis
              {Object.values(board.overlays).some(Boolean) && <span className="tab-dot" aria-label="Overlays on" />}
            </button>}
          </div>

          {tab === "teams" &&
            (["home", "away"] as Team[]).map((team) => {
              const t = board[team];
              const shown = team === "home" || board.away.shown;
              return (
                <div key={team} className={`card card-team${shown ? "" : " is-off"}`}>
                  <div className="card-head">
                    <span className="kit-dot" style={{ background: t.color }} aria-hidden="true" />
                    <input
                      className="team-name"
                      value={t.name}
                      maxLength={24}
                      aria-label={`${team === "home" ? "Home" : "Away"} team name`}
                      onFocus={remember}
                      onChange={(e) => setBoard((b) => ({ ...b, [team]: { ...b[team], name: e.target.value } }))}
                    />
                    {team === "away" && (
                      <label className="switch" title={board.away.shown ? "Hide the away team" : "Show the away team"}>
                        <input type="checkbox" checked={board.away.shown} onChange={(e) => setTeam("away", { shown: e.target.checked })} />
                        <span className="switch-track" aria-hidden="true" />
                        <span className="sr-only">Show away team</span>
                      </label>
                    )}
                  </div>
                  <div className={`formations${sport.place === "absolute" && formationNames(sport, team).length < 3 ? " formations-few" : ""}`} role="group" aria-label={`${t.name} set-up`}>
                    {formationNames(sport, team).map((f) => (
                      <button
                        key={f}
                        type="button"
                        className="formation"
                        aria-pressed={t.formation === f}
                        disabled={!shown || busy}
                        data-team={team}
                        data-formation={f}
                        onClick={pickFormation}
                      >
                        <FormationGlyph formation={f} color={t.color} sport={sport} team={team} />
                        <span>{f}</span>
                      </button>
                    ))}
                  </div>
                  <div className="swatches" role="radiogroup" aria-label={`${t.name} kit colour`}>
                    {TEAM_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        className="swatch"
                        style={{ background: c }}
                        aria-label={`Kit colour ${c}`}
                        aria-checked={t.color === c}
                        disabled={!shown}
                        onClick={() => setTeam(team, { color: c })}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

          {tab === "analysis" && sport.overlays.length > 0 && <AnalysisPanel board={board} analysis={analysis} onToggle={toggleOverlay} />}

          <p className="saved-note">Saved on this device as you go.</p>
        </aside>
      </div>

      {libraryOpen && (
        <div
          className="sheet-back"
          onPointerDown={(e) => e.target === e.currentTarget && setLibraryOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setLibraryOpen(false)}
        >
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="library-title">
            <div className="sheet-head">
              <div>
                <h2 id="library-title">Moves library</h2>
                <p>Ready-made moves with captions. Open one, then play it, present it or make it yours.</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setLibraryOpen(false)} aria-label="Close" autoFocus>
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="moves">
              {moves.length === 0 && (
                <p className="moves-empty">Ready-made {sport.name.toLowerCase()} moves are coming soon. Build your own and share it with one link.</p>
              )}
              {moves.map((m) => (
                <button key={m.id} type="button" className="move-card" onClick={() => openMove(m)}>
                  <span className="move-meta">
                    {m.shapes} · {m.steps} steps
                  </span>
                  <strong>{m.title}</strong>
                  <span className="move-blurb">{m.blurb}</span>
                  <span className="move-open">Open move</span>
                </button>
              ))}
            </div>
            <p className="sheet-note">Opening a move replaces the board. Press Ctrl+Z to get your old one back.</p>
          </div>
        </div>
      )}

      {quiz && <Quiz board={board} quiz={quiz} vertical={vertical} onClose={endQuiz} />}
      {presenting && <Presenter board={board} startStep={step} vertical={vertical} onClose={endPresenting} />}

      <div className={`toast${toast ? " is-on" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
