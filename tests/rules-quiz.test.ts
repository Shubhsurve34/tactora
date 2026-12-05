import { describe, expect, it } from "vitest";
import { applyFormation, defaultBoard, frameAt } from "../lib/board";
import type { Dot } from "../lib/analysis";
import { basketballRules, cricketRules, CRICKET_LIMITS } from "../lib/rules";
import { grade, quizHash, readQuiz } from "../lib/quiz";
import { sportOf } from "../lib/sports";

const dotsOf = (b: ReturnType<typeof defaultBoard>): Dot[] => {
  const f = frameAt(b, 0);
  return b.players.flatMap((p) => (f.pos[p.id] ? [{ id: p.id, team: p.team, x: f.pos[p.id][0], y: f.pos[p.id][1] }] : []));
};

describe("cricket fielding restrictions", () => {
  const sport = sportOf("cricket");
  it("attacking pace field keeps one fielder outside the circle", () => {
    const b = defaultBoard("cricket");
    const r = cricketRules(dotsOf(b), b.players, sport);
    expect(r.outside.length).toBe(1);
    expect(r.outside.length).toBeLessThanOrEqual(CRICKET_LIMITS.powerplay);
  });
  it("T20 death field breaks the powerplay limit but not the later one", () => {
    const b = applyFormation(defaultBoard("cricket"), "home", "T20: death overs", 0);
    const r = cricketRules(dotsOf(b), b.players, sport);
    expect(r.outside.length).toBeGreaterThan(CRICKET_LIMITS.powerplay);
    expect(r.outside.length).toBeLessThanOrEqual(CRICKET_LIMITS.later);
    expect(r.legBehind.length).toBeLessThanOrEqual(CRICKET_LIMITS.legBehind);
  });
  it("every built-in field is legal after the powerplay", () => {
    for (const f of ["Pace: attacking", "Spin: in-out", "T20: death overs", "Defensive ring"]) {
      const b = applyFormation(defaultBoard("cricket"), "home", f, 0);
      const r = cricketRules(dotsOf(b), b.players, sport);
      expect(r.outside.length, f).toBeLessThanOrEqual(CRICKET_LIMITS.later);
      expect(r.legBehind.length, f).toBeLessThanOrEqual(CRICKET_LIMITS.legBehind);
    }
  });
  it("does not count the keeper behind square", () => {
    const b = defaultBoard("cricket");
    const r = cricketRules(dotsOf(b), b.players, sport);
    const keeper = b.players.find((p) => p.name === "Keeper")!;
    expect(r.legBehind).not.toContain(keeper.id);
  });
});

describe("basketball paint and spacing", () => {
  const sport = sportOf("basketball");
  const u = (m: number) => m / sport.m;
  it("flags players in the key and crowded pairs", () => {
    const dots: Dot[] = [
      { id: "h1", team: "home", x: u(26), y: u(7.5) },
      { id: "h2", team: "home", x: u(25), y: u(8) },
      { id: "h3", team: "home", x: u(18), y: u(2) },
    ];
    const r = basketballRules(dots, [u(20), u(7)], sport);
    expect(r.attacking).toBe("right");
    expect(r.inPaint.sort()).toEqual(["h1", "h2"]);
    expect(r.crowded.map((c) => c.a + c.b)).toEqual(["h1h2"]);
  });
  it("attacks the end the ball is in", () => {
    const r = basketballRules([{ id: "h1", team: "home", x: u(2), y: u(7.5) }], [u(5), u(7)], sport);
    expect(r.attacking).toBe("left");
    expect(r.inPaint).toEqual(["h1"]);
  });
});

describe("quiz links", () => {
  it("round-trips through the hash", () => {
    const h = quizHash("abc_D-1", { step: 3, player: "h7" });
    expect(h).toBe("#b=abc_D-1&q=3.h7");
    expect(readQuiz(h)).toEqual({ step: 3, player: "h7" });
    expect(readQuiz("#b=abc")).toBeNull();
    expect(readQuiz("#b=abc&q=3.x7")).toBeNull();
  });
  it("grades by distance, tighter on small courts", () => {
    expect(grade(2).grade).toBe("spot-on");
    expect(grade(6).grade).toBe("close");
    expect(grade(12).grade).toBe("off");
    expect(grade(2, 0.33).grade).toBe("close");
  });
});
