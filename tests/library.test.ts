import { describe, expect, it } from "vitest";
import { MAX_STEPS, addStep, decodeBoard, defaultBoard, encodeBoard, noteStep, pack, setNote, unpack } from "../lib/board";
import { MOVES } from "../lib/library";
import { dims, sportOf } from "../lib/sports";

describe("step captions", () => {
  it("survive a share link round trip", async () => {
    let b = addStep(defaultBoard(), 0);
    b = setNote(b, 0, "Build from the back");
    b = setNote(b, 1, "Switch it to the far side");
    const back = await decodeBoard(await encodeBoard(b));
    expect(back?.frames.map((f) => f.note)).toEqual(["Build from the back", "Switch it to the far side"]);
  });

  it("are left out of links when no step has one, so old readers see the same shape", () => {
    expect(pack(defaultBoard())).toHaveLength(10);
    expect(pack(setNote(defaultBoard(), 0, "Hi"))).toHaveLength(11);
  });

  it("are capped in length, including from untrusted links", () => {
    const long = "x".repeat(500);
    expect(setNote(defaultBoard(), 0, long).frames[0].note).toHaveLength(140);
    const raw = pack(defaultBoard());
    raw.push([long]);
    expect(unpack(raw)?.frames[0].note).toHaveLength(140);
  });

  it("a new step starts with an empty caption", () => {
    const b = addStep(setNote(defaultBoard(), 0, "First"), 0);
    expect(b.frames[1].note).toBe("");
  });

  it("shows the step being held, or the step being moved into", () => {
    expect(noteStep(0, 4)).toBe(0);
    expect(noteStep(1, 4)).toBe(1);
    expect(noteStep(1.3, 4)).toBe(2);
    expect(noteStep(2.99, 4)).toBe(3);
    expect(noteStep(9, 4)).toBe(3);
  });
});

describe("moves library", () => {
  it("has the four football starter moves and a basketball pick and roll, plus a cricket cover drive", () => {
    expect(MOVES.filter((m) => m.sport === "football").map((m) => m.id)).toEqual(["overlap", "gegenpress", "third-man", "short-corner"]);
    expect(MOVES.filter((m) => m.sport === "basketball").map((m) => m.id)).toEqual(["pick-and-roll"]);
    expect(MOVES.filter((m) => m.sport === "cricket").map((m) => m.id)).toEqual(["cover-drive"]);
  });

  for (const m of MOVES) {
    describe(m.title, () => {
      const b = m.board();
      const { W: PW, H: PH } = dims(sportOf(b.sport));

      it("is a playable board with a caption on every step", () => {
        expect(b.title).toBe(m.title);
        expect(b.frames.length).toBe(m.steps);
        expect(b.frames.length).toBeGreaterThan(1);
        expect(b.frames.length).toBeLessThanOrEqual(MAX_STEPS);
        for (const f of b.frames) expect(f.note && f.note.length).toBeGreaterThan(10);
      });

      it("keeps every player and the ball on the pitch", () => {
        for (const f of b.frames) {
          for (const p of b.players) {
            const at = f.pos[p.id];
            expect(at, `${p.id} missing`).toBeDefined();
            expect(at[0]).toBeGreaterThanOrEqual(0);
            expect(at[0]).toBeLessThanOrEqual(PW);
            expect(at[1]).toBeGreaterThanOrEqual(0);
            expect(at[1]).toBeLessThanOrEqual(PH);
          }
          expect(f.ball[0]).toBeGreaterThanOrEqual(0);
          expect(f.ball[0]).toBeLessThanOrEqual(PW);
        }
      });

      it("never stacks two players on top of each other", () => {
        b.frames.forEach((f, step) => {
          const ids = Object.keys(f.pos);
          for (let i = 0; i < ids.length; i++)
            for (let j = i + 1; j < ids.length; j++) {
              const [p, q] = [f.pos[ids[i]], f.pos[ids[j]]];
              expect(Math.hypot(p[0] - q[0], p[1] - q[1]), `step ${step}: ${ids[i]} and ${ids[j]}`).toBeGreaterThan(2.5);
            }
        });
      });

      it("only draws on steps that exist", () => {
        for (const d of b.drawings) expect(d.step).toBeLessThan(b.frames.length);
      });

      it("shares and reopens unchanged", async () => {
        const back = await decodeBoard(await encodeBoard(b));
        expect(back?.frames.map((f) => f.note)).toEqual(b.frames.map((f) => f.note));
        expect(back?.frames.length).toBe(b.frames.length);
        expect(back?.drawings.length).toBe(b.drawings.length);
        expect(back?.marks.length).toBe(b.marks.length);
      });

      it("builds a fresh board each time, so edits never leak between opens", () => {
        const a = m.board();
        a.frames[0].pos.h1 = [1, 1];
        expect(m.board().frames[0].pos.h1).not.toEqual([1, 1]);
      });
    });
  }
});
