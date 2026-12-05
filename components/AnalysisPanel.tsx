"use client";

import type { Board, Overlays, Team } from "@/lib/board";
import { sportOf } from "@/lib/sports";
import { CRICKET_LIMITS } from "@/lib/rules";
import {
  ControlIcon,
  LanesIcon,
  OffsideIcon,
  RulesIcon,
  ShadowIcon,
  ShapeIcon,
} from "./Icons";
import type { Analysis } from "./useAnalysis";

type IconCmp = (p: { size?: number }) => React.ReactElement;

const TOGGLES: [keyof Overlays, string, string, IconCmp][] = [
  [
    "control",
    "Space control",
    "Who reaches each patch of grass first",
    ControlIcon,
  ],
  [
    "shape",
    "Team shape",
    "Block outline, lines and the gaps between them",
    ShapeIcon,
  ],
  [
    "offside",
    "Offside line",
    "Follows the ball and the second-last defender",
    OffsideIcon,
  ],
  [
    "shadows",
    "Cover shadows",
    "Passing angles each defender takes away",
    ShadowIcon,
  ],
  [
    "lanes",
    "Passing lanes",
    "Every pass the carrier has, open or cut out",
    LanesIcon,
  ],
  ["rules", "Rule check", "Flags what the rules allow", RulesIcon],
];

const RULE_TEXT: Partial<Record<string, [string, string]>> = {
  cricket: [
    "Fielding restrictions",
    "30-yard circle and leg-side limits (T20)",
  ],
  basketball: ["Paint and spacing", "Who is in the key, and who is too close"],
  volleyball: ["Rotation check", "Overlap faults at the serve"],
  kabaddi: ["Raid check", "Baulk, bonus and super tackle"],
  rugby: ["Offside line", "Defenders behind the ball, no runners ahead"],
  netball: ["Playing areas", "Each position stays in its own thirds"],
};

type Props = {
  board: Board;
  analysis: Analysis;
  onToggle: (key: keyof Overlays) => void;
};

const metres = (n: number | undefined) =>
  n === undefined ? null : Math.round(n);

export function AnalysisPanel({ board, analysis, onToggle }: Props) {
  const sport = sportOf(board.sport);
  const can = new Set(sport.overlays);
  const toggles = TOGGLES.filter(([key]) => can.has(key)).map(
    ([key, label, help, Glyph]) => {
      const own = key === "rules" ? RULE_TEXT[sport.id] : undefined;
      return [key, own?.[0] ?? label, own?.[1] ?? help, Glyph] as const;
    },
  );
  // Board units to real metres.
  const m = (n: number | undefined) =>
    n === undefined ? undefined : n * sport.m;
  const m2 = (n: number | undefined) =>
    n === undefined ? undefined : n * sport.m * sport.m;
  const teams: Team[] = board.away.shown ? ["home", "away"] : ["home"];
  const shape = (t: Team) => analysis.shapes.find((s) => s.team === t);
  const caught = (t: Team) =>
    analysis.offside.find((o) => o.attacking === t)?.offside.length;
  const player = (id: string) => board.players.find((q) => q.id === id);

  const open = analysis.lanes.filter((l) => l.open).length;
  const poss = analysis.possession;
  const carrier = poss?.carrier ? player(poss.carrier) : null;

  type Row = {
    label: string;
    unit: string;
    value: (t: Team) => number | null | undefined;
    help?: string;
  };
  const allRows: (Row & { needs: keyof Overlays })[] = [
    {
      needs: "control",
      label: "Space controlled",
      unit: "%",
      value: (t) => metres(analysis.control?.share[t]),
      help: `Share of the whole ${["grass", "oval", "turf"].includes(sport.surface) ? "pitch" : "court"}`,
    },
    {
      needs: "control",
      label: "Final third owned",
      unit: "%",
      value: (t) => metres(analysis.control?.finalThird[t]),
      help: "Share of the third they attack",
    },
    {
      needs: "shape",
      label: "Defensive line",
      unit: "m",
      value: (t) => metres(m(shape(t)?.defLine)),
      help: "Last outfield player to own goal",
    },
    {
      needs: "shape",
      label: "Width",
      unit: "m",
      value: (t) => metres(m(shape(t)?.width)),
    },
    {
      needs: "shape",
      label: "Length",
      unit: "m",
      value: (t) => metres(m(shape(t)?.length)),
      help: "Deepest to highest outfield player",
    },
    {
      needs: "shape",
      label: "Block area",
      unit: "m²",
      value: (t) => metres(m2(shape(t)?.compactness)),
      help: "Smaller is more compact",
    },
    {
      needs: "shape",
      label: "Defence to midfield",
      unit: "m",
      value: (t) => metres(m(shape(t)?.gaps[0])),
    },
    {
      needs: "shape",
      label: "Midfield to attack",
      unit: "m",
      value: (t) => metres(m(shape(t)?.gaps[1])),
    },
    {
      needs: "offside",
      label: "Caught offside",
      unit: "",
      value: (t) => caught(t),
    },
  ];
  const rows: Row[] = allRows.filter((r) => can.has(r.needs));

  return (
    <>
      <div className="card card-analysis">
        <ul className="toggles">
          {toggles.map(([key, label, help, Glyph]) => (
            <li key={key}>
              <label
                className={`toggle toggle-${key}${board.overlays[key] ? " is-on" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={board.overlays[key]}
                  onChange={() => onToggle(key)}
                />
                <span className="toggle-icon" aria-hidden="true">
                  <Glyph size={20} />
                </span>
                <span className="toggle-text">
                  <strong>{label}</strong>
                  <span>{help}</span>
                </span>
                <span className="toggle-track" aria-hidden="true" />
              </label>
            </li>
          ))}
        </ul>
        {board.overlays.rules && analysis.rules && (
          <RuleCard board={board} analysis={analysis} />
        )}
        {!board.away.shown && can.has("control") && (
          <p className="analysis-note">
            Show the away team to see space control, offside and passing.
          </p>
        )}
      </div>

      {rows.length > 0 && (
        <div className="card card-metrics">
          <div className="possession">
            {carrier ? (
              <>
                <span
                  className="kit-dot"
                  style={{ background: board[carrier.team].color }}
                  aria-hidden="true"
                />
                <p>
                  <strong>
                    {board[carrier.team].name} {carrier.num}
                    {carrier.name ? ` ${carrier.name}` : ""}
                  </strong>{" "}
                  has the ball.
                  {analysis.lanes.length > 0 && (
                    <>
                      {" "}
                      {open} of {analysis.lanes.length} passes are open.
                    </>
                  )}
                </p>
              </>
            ) : poss ? (
              <p>Loose ball. {board[poss.team].name} are closest.</p>
            ) : (
              <p>No players on the pitch.</p>
            )}
          </div>

          <table className="metrics">
            <caption className="sr-only">
              Team measurements for the step on screen
            </caption>
            <thead>
              <tr>
                <td />
                {teams.map((t) => (
                  <th key={t} scope="col">
                    <span
                      className="kit-dot"
                      style={{ background: board[t].color }}
                      aria-hidden="true"
                    />
                    {board[t].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row" title={r.help}>
                    {r.label}
                  </th>
                  {teams.map((t) => {
                    const v = r.value(t);
                    return (
                      <td key={t}>
                        {v === null || v === undefined ? (
                          <span className="nil">–</span>
                        ) : (
                          <>
                            <span className="fig">{v}</span>
                            {r.unit && <span className="unit">{r.unit}</span>}
                          </>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="analysis-note">
            Real distances on a {sport.lengthM} by {sport.widthM} metre{" "}
            {["grass", "turf"].includes(sport.surface) ? "pitch" : "court"}, for the step on
            screen.
          </p>
        </div>
      )}
    </>
  );
}

function Verdict({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={`rule${ok ? " is-ok" : " is-bad"}`}>
      <span className="rule-mark" aria-hidden="true">
        {ok ? "✓" : "!"}
      </span>
      <span>{children}</span>
    </li>
  );
}

function RuleCard({ board, analysis }: { board: Board; analysis: Analysis }) {
  const r = analysis.rules;
  const name = (id: string) => {
    const p = board.players.find((q) => q.id === id);
    return p ? p.name || `${board[p.team].name} ${p.num}` : id;
  };
  const list = (ids: string[]) =>
    ids.length ? `: ${ids.map(name).join(", ")}` : "";
  if (!r) return null;
  if (r.kind === "cricket") {
    const n = r.outside.length;
    const L = CRICKET_LIMITS;
    return (
      <ul className="rules" aria-label="Fielding restrictions">
        <li className="rule-head">
          <strong>{n}</strong> outside the circle{list(r.outside)}
        </li>
        <Verdict ok={n <= L.powerplay}>
          Powerplay, overs 1 to 6: up to {L.powerplay} outside
          {n > L.powerplay ? `, ${n - L.powerplay} too many` : ""}
        </Verdict>
        <Verdict ok={n <= L.later}>
          Overs 7 to 20: up to {L.later} outside
          {n > L.later ? `, ${n - L.later} too many` : ""}
        </Verdict>
        <Verdict ok={r.legBehind.length <= L.legBehind}>
          Behind square on the leg side: {r.legBehind.length} of {L.legBehind}{" "}
          allowed{list(r.legBehind)}
        </Verdict>
      </ul>
    );
  }
  if (r.kind === "volleyball") {
    const teams = (["home", "away"] as const).filter((t) => t === "home" || board.away.shown);
    return (
      <ul className="rules" aria-label="Rotation check">
        <li className="rule-head">Rotation order at the serve</li>
        {teams.map((t) => {
          const mine = r.faults.filter((f) => f.team === t);
          return (
            <Verdict key={t} ok={mine.length === 0}>
              {board[t].name}: {mine.length === 0 ? "in rotation order" : `overlap. ${mine.map((f) => f.text).join("; ")}`}
            </Verdict>
          );
        })}
      </ul>
    );
  }
  if (r.kind === "kabaddi") {
    return (
      <ul className="rules" aria-label="Raid check">
        <li className="rule-head">
          <strong>{r.defenders}</strong> defenders on the mat
        </li>
        <Verdict ok={r.crossedBaulk}>{r.crossedBaulk ? "Raider has crossed the baulk line" : "Raider still needs to cross the baulk line"}</Verdict>
        <Verdict ok={!r.onBonus || r.defenders >= 6}>
          {r.onBonus
            ? r.defenders >= 6
              ? "Bonus point is on: raider past the bonus line with 6 or more defenders"
              : "Past the bonus line, but a bonus needs 6 or more defenders"
            : "Bonus line not reached"}
        </Verdict>
        <Verdict ok={r.defenders > 3}>{r.defenders <= 3 ? "Super tackle is on: a tackle now scores 2" : "Super tackle needs 3 or fewer defenders"}</Verdict>
      </ul>
    );
  }
  if (r.kind === "rugby") {
    return (
      <ul className="rules" aria-label="Offside line">
        <li className="rule-head">Offside line through the ball</li>
        <Verdict ok={r.offside.length === 0}>
          {r.offside.length === 0 ? "Defence is onside, everyone behind the ball" : `${r.offside.length} defender${r.offside.length > 1 ? "s" : ""} offside${list(r.offside)}`}
        </Verdict>
        <Verdict ok={r.ahead.length === 0}>
          {r.ahead.length === 0 ? "Every attacker can take a pass" : `In front of the ball, can't take a pass${list(r.ahead)}`}
        </Verdict>
      </ul>
    );
  }
  if (r.kind === "netball") {
    return (
      <ul className="rules" aria-label="Playing areas">
        <li className="rule-head">Playing areas</li>
        {r.out.length === 0 ? (
          <Verdict ok>Everyone is in their own area</Verdict>
        ) : (
          r.out.map((o) => (
            <Verdict key={o.id} ok={false}>
              Offside: {name(o.id)} ({o.pos}) is allowed in the {o.text}
            </Verdict>
          ))
        )}
      </ul>
    );
  }
  const paint = r.inPaint.length;
  return (
    <ul className="rules" aria-label="Paint and spacing">
      <li className="rule-head">Attacking the {r.attacking} basket</li>
      <Verdict ok={paint <= 1}>
        {paint === 0
          ? "Paint is open"
          : paint === 1
            ? `${name(r.inPaint[0])} is in the paint. Three seconds max.`
            : `${paint} in the paint${list(r.inPaint)}. It's clogged.`}
      </Verdict>
      <Verdict ok={r.crowded.length === 0}>
        {r.crowded.length === 0
          ? "Spacing is good, everyone is 3.6 m or more apart"
          : r.crowded
              .map(
                (c) =>
                  `${name(c.a)} and ${name(c.b)} ${c.gap.toFixed(1)} m apart`,
              )
              .join("; ")}
      </Verdict>
    </ul>
  );
}
