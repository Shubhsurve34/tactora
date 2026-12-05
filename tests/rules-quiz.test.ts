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

import { kabaddiRules, volleyballRules } from "../lib/rules";
import { SPORT_IDS, dims as sportDims, formationNames } from "../lib/sports";
import { teamInFormation } from "../lib/board";

const dotsFor = (sportId: "volleyball" | "kabaddi", home: string, away: string): Dot[] => {
  let b = applyFormation(defaultBoard(sportId), "home", home, 0);
  b = applyFormation(b, "away", away, 0);
  return dotsOf(b);
};

describe("volleyball rotation check", () => {
  const sport = sportOf("volleyball");
  it("built-in serve receive and serving set-ups are legal for both sides", () => {
    for (const home of ["Serve receive (R1)", "Serving (R1)", "Base defence"]) {
      for (const away of ["Serve receive (R1)", "Serving (R1)"]) {
        expect(volleyballRules(dotsFor("volleyball", home, away), sport).faults, `${home} v ${away}`).toEqual([]);
      }
    }
  });
  it("flags a front-row player behind their back-row partner", () => {
    const dots = dotsFor("volleyball", "Serve receive (R1)", "Serving (R1)");
    const p3 = dots.find((d) => d.id === "h2")!;
    p3.x = 4 / sport.m; // middle drops behind position 6
    const f = volleyballRules(dots, sport).faults;
    expect(f.some((x) => x.text.startsWith("3 must be nearer the net than 6"))).toBe(true);
  });
});

describe("kabaddi raid check", () => {
  const sport = sportOf("kabaddi");
  it("a raider at the midline has not crossed the baulk", () => {
    const r = kabaddiRules(dotsFor("kabaddi", "Raid", "Standard arc"), sport);
    expect(r.defenders).toBe(7);
    expect(r.crossedBaulk).toBe(false);
  });
  it("the bonus attempt is past the bonus line with 7 defenders", () => {
    const r = kabaddiRules(dotsFor("kabaddi", "Bonus attempt", "Standard arc"), sport);
    expect(r.crossedBaulk && r.onBonus).toBe(true);
  });
});

describe("every sport's set-ups stay on the surface", () => {
  it("has players inside the board for every formation", () => {
    for (const id of SPORT_IDS) {
      const sport = sportOf(id);
      const { W, H } = sportDims(sport);
      for (const team of ["home", "away"] as const) {
        for (const f of formationNames(sport, team)) {
          const { pos } = teamInFormation(team, f, sport);
          for (const [x, y] of Object.values(pos)) {
            expect(x, `${id} ${f}`).toBeGreaterThanOrEqual(-1);
            expect(x, `${id} ${f}`).toBeLessThanOrEqual(W + 1);
            expect(y, `${id} ${f}`).toBeGreaterThanOrEqual(-1);
            expect(y, `${id} ${f}`).toBeLessThanOrEqual(H + 1);
          }
        }
      }
    }
  });
});
