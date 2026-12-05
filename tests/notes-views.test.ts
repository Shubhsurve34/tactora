import { describe, expect, it } from "vitest";
import {
  type Board,
  MAX_LABEL,
  VIEWS,
  addStep,
  decodeBoard,
  defaultBoard,
  encodeBoard,
  pack,
  removeStep,
  unpack,
} from "../lib/board";
import { REEL, reelBox } from "../lib/export";
import { MOVES } from "../lib/library";

function twoSteps(): Board {
  const b = addStep(defaultBoard(), 0);
  return {
    ...b,
    labels: [
      { id: "a", step: 0, x: 80, y: 20, text: "Overload here" },
      { id: "b", step: 1, x: 95, y: 34, text: "Trigger the press" },
    ],
  };
}

describe("text notes", () => {
  it("survive a share link with their step, place and text", async () => {
    const board = twoSteps();
    const back = await decodeBoard(await encodeBoard(board));
    expect(back?.labels.map((l) => [l.step, l.x, l.y, l.text])).toEqual([
      [0, 80, 20, "Overload here"],
      [1, 95, 34, "Trigger the press"],
    ]);
  });

  it("drops empty notes and trims long ones", () => {
    const board = twoSteps();
    board.labels.push({ id: "c", step: 0, x: 10, y: 10, text: "   " });
    board.labels.push({ id: "d", step: 0, x: 10, y: 10, text: "x".repeat(80) });
    const back = unpack(JSON.parse(JSON.stringify(pack(board))));
    expect(back?.labels).toHaveLength(3);
    expect(back?.labels[2].text).toHaveLength(MAX_LABEL);
  });

  it("follow their step when steps are added or removed", () => {
    const board = twoSteps();
    const added = addStep(board, 0);
    expect(added.labels.map((l) => l.step)).toEqual([0, 2]);
    const removed = removeStep(board, 0);
    expect(removed.labels.map((l) => [l.text, l.step])).toEqual([["Trigger the press", 0]]);
  });

  it("ignores junk and clamps notes to the pitch", () => {
    const raw = pack(defaultBoard());
    while (raw.length < 11) raw.push(0);
    raw[11] = [[0, 999, -50, "Far away"], "junk", [9, 10, 10, 42], [0, 5, 5, ""]];
    const back = unpack(raw);
    expect(back?.labels).toHaveLength(1);
    expect(back?.labels[0].x).toBeLessThanOrEqual(107);
    expect(back?.labels[0].y).toBeGreaterThanOrEqual(-2);
  });
});

describe("pitch views", () => {
  it("default to the full pitch and keep links short", () => {
    const raw = pack(defaultBoard());
    expect(raw).toHaveLength(10);
    expect(unpack(raw)?.view).toBe("full");
  });

  it("survive a share link", async () => {
    for (const view of ["half", "third"] as const) {
      const back = await decodeBoard(await encodeBoard({ ...defaultBoard(), view }));
      expect(back?.view).toBe(view);
    }
  });

  it("fall back to the full pitch for unknown values", () => {
    const raw = pack(defaultBoard());
    raw.push(0, 0, 7);
    expect(unpack(raw)?.view).toBe("full");
  });

  it("keep notes and captions readable by older links", () => {
    const board = { ...defaultBoard(), view: "third" as const };
    const raw = pack(board);
    // Slot 10 is still the captions slot, so older readers skip it safely.
    expect(raw[10]).toBe(0);
    expect(raw[12]).toBe(2);
  });

  it("the final third holds every player in the short corner who matters", () => {
    const corner = MOVES.find((m) => m.id === "short-corner")!.board();
    expect(corner.view).toBe("third");
    const x0 = VIEWS.third.x0;
    for (const f of corner.frames) {
      expect(f.ball[0]).toBeGreaterThanOrEqual(x0);
      const outside = Object.entries(f.pos).filter(([id, [x]]) => x < x0 && id !== "h0");
      expect(outside).toEqual([]);
    }
  });
});

describe("reel layout", () => {
  it("fits any pitch shape inside the reel's pitch area", () => {
    for (const aspect of [0.67, 1.0, 1.28, 1.85]) {
      const b = reelBox(aspect);
      expect(b.w).toBeLessThanOrEqual(REEL.pitch.w);
      expect(b.h).toBeLessThanOrEqual(REEL.pitch.h);
      expect(b.x).toBeGreaterThanOrEqual(REEL.pitch.x);
      expect(Math.abs(b.w / b.h - aspect)).toBeLessThan(0.01);
    }
  });
});
