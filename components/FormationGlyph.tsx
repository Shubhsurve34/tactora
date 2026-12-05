import { type Team, teamInFormation } from "@/lib/board";
import { type Sport, dims } from "@/lib/sports";

/**
 * A tiny upright picture of a set-up. Field sports show the team's own
 * half attacking up; basketball shows the half-court; cricket the whole oval.
 */
export function FormationGlyph({ formation, color, sport, team = "home" }: { formation: string; color: string; sport: Sport; team?: Team }) {
  const { W, H } = dims(sport);
  const side: Team = sport.place === "relative" ? "home" : team;
  const { pos } = teamInFormation(side, formation, sport);
  const keeper = sport.keeper && sport.place === "relative";

  const place = ([x, y]: [number, number]): [number, number] => {
    // Handball attack sets sit in the other half, so its glyphs show the whole court.
    if (sport.place === "relative") return [((H - y) / H) * 55, sport.id === "handball" ? 68 - (x / W) * 66 : Math.max(2, 68 - (x / (W / 2)) * 66)];
    if (sport.surface === "oval") return [(y / H) * 55, ((W - x) / W) * 68];
    // Whole-field sports: the full length, attacking up.
    if (sport.id === "rugby" || sport.id === "netball" || sport.id === "ultimate") return [((H - y) / H) * 55, ((W - x) / W) * 68];
    // Net or midline sports: the team's own half, net at the top.
    if (sport.id === "volleyball" || sport.id === "kabaddi") {
      const half = W / 2;
      const depth = team === "home" ? half - x : x - half;
      return [team === "home" ? (y / H) * 55 : ((H - y) / H) * 55, Math.max(3, Math.min(66, (depth / half) * 64 + 3))];
    }
    // Half-court, basket at the top.
    return [(y / H) * 55, Math.max(2, ((W - x) / (W / 2)) * 66)];
  };

  return (
    <svg className="formation-glyph" viewBox="-3 -3 61 74" aria-hidden="true" focusable="false">
      {sport.surface === "oval" ? (
        <ellipse cx={27.5} cy={34} rx={27.5} ry={34} className="fg-turf" />
      ) : (
        <rect x={0} y={0} width={55} height={68} rx={3} className="fg-turf" />
      )}
      {sport.surface === "oval" ? (
        <rect x={25.5} y={26} width={4} height={16} className="fg-line" fill="none" />
      ) : sport.id === "rugby" || sport.id === "netball" || sport.id === "ultimate" ? (
        <line x1={0} y1={34} x2={55} y2={34} className="fg-line" />
      ) : sport.place === "relative" ? (
        <>
          <line x1={0} y1={0.5} x2={55} y2={0.5} className="fg-line" />
          <rect x={13.8} y={52} width={27.4} height={16} className="fg-line" fill="none" />
        </>
      ) : (
        <path d="M 6 0 L 6 6 A 21.5 21.5 0 0 0 49 6 L 49 0 M 19 0 L 19 22 L 36 22 L 36 0" className="fg-line" fill="none" />
      )}
      {Object.values(pos).map((p, i) => {
        const [cx, cy] = place(p);
        const gk = keeper && i === 0;
        const r = sport.surface === "oval" || sport.id === "rugby" ? 3.2 : gk ? 3.4 : 4.4;
        return <circle key={i} cx={cx} cy={cy} r={r} fill={gk ? "currentColor" : color} className={gk ? "fg-keeper" : undefined} />;
      })}
    </svg>
  );
}
