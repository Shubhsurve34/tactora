/**
 * Playing surfaces and their markings, one per sport. Everything is drawn in
 * metres inside a group scaled to board units, so dimensions read like the
 * rulebook. Line widths are divided by the scale so they look the same on
 * every surface.
 */

import { KABADDI, NETBALL, RUGBY, ULTIMATE, type Sport } from "@/lib/sports";

const LINE = "rgba(255,255,255,0.88)";

/** Gradients and patterns the surfaces use. Rendered inside the pitch's <defs>. */
export function SurfaceDefs() {
  return (
    <>
      {/* Grass: mown stripes, fine texture and floodlight falloff */}
      <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b9159" />
        <stop offset="1" stopColor="#21804b" />
      </linearGradient>
      <radialGradient id="flood" cx="50%" cy="46%" r="70%">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.10" />
        <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#03160c" stopOpacity="0.42" />
      </radialGradient>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" values="0 0 0 0 0.05  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.55 -0.12" />
      </filter>
      <pattern id="net" width="0.6" height="0.6" patternUnits="userSpaceOnUse">
        <path d="M0 0 L0.6 0.6 M0.6 0 L0 0.6" stroke="rgba(255,255,255,0.45)" strokeWidth="0.06" />
      </pattern>
      <linearGradient id="court" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a7a9a" />
        <stop offset="1" stopColor="#1f6582" />
      </linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e2ad72" />
        <stop offset="1" stopColor="#c98c50" />
      </linearGradient>
      <pattern id="planks" width="6" height="1.1" patternUnits="userSpaceOnUse">
        <rect width="6" height="1.1" fill="none" />
        <line x1="0" y1="1.05" x2="6" y2="1.05" stroke="rgba(110,60,20,0.18)" strokeWidth="0.06" />
        <line x1="3.7" y1="0" x2="3.7" y2="1.1" stroke="rgba(110,60,20,0.12)" strokeWidth="0.05" />
      </pattern>
    </>
  );
}

type BgProps = { sport: Sport; W: number; H: number; pad: number };

/** The ground itself: grass with stripes, a court, or wood. Tagged data-bg by the caller. */
export function SurfaceBg({ sport, W, H, pad }: BgProps) {
  const x = -pad;
  const y = -pad;
  const w = W + pad * 2;
  const h = H + pad * 2;

  if (sport.surface === "turf") {
    return (
      <>
        <rect x={x} y={y} width={w} height={h} fill="#1d58a3" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={x + (w / 12) * i} y={y} width={w / 12} height={h} fill={i % 2 ? "#ffffff" : "#000000"} opacity={i % 2 ? 0.04 : 0.035} />
        ))}
        <rect x={x} y={y} width={w} height={h} filter="url(#grain)" opacity={0.35} />
        <rect x={x} y={y} width={w} height={h} fill="url(#flood)" />
      </>
    );
  }
  if (sport.surface === "handball" || sport.surface === "volley" || sport.surface === "mat" || sport.surface === "netball") {
    // Two-tone floors: an outer run-off colour and the playing area.
    const [outer, inner, ix, iy, iw, ih] =
      sport.surface === "handball"
        ? ["#1f5c86", "#2f7fb5", 0, 0, W, H]
        : sport.surface === "volley"
          ? ["#2a6aa8", "#e2783c", 3 / sport.m, 3 / sport.m, 18 / sport.m, 9 / sport.m]
          : sport.surface === "netball"
            ? ["#1c4a5c", "#2f8f78", NETBALL.x0 / sport.m, NETBALL.y0 / sport.m, (NETBALL.x1 - NETBALL.x0) / sport.m, (NETBALL.y1 - NETBALL.y0) / sport.m]
            : ["#1d3366", "#e98b3a", KABADDI.x0 / sport.m, (KABADDI.y0 - KABADDI.lobby) / sport.m, (KABADDI.x1 - KABADDI.x0) / sport.m, (KABADDI.y1 - KABADDI.y0 + KABADDI.lobby * 2) / sport.m];
    return (
      <>
        <rect x={x} y={y} width={w} height={h} fill={outer} />
        <rect x={ix} y={iy} width={iw} height={ih} fill={inner} />
        <rect x={x} y={y} width={w} height={h} filter="url(#grain)" opacity={0.3} />
        <rect x={x} y={y} width={w} height={h} fill="url(#flood)" opacity={0.85} />
      </>
    );
  }
  if (sport.surface === "court") {
    return (
      <>
        <rect x={x} y={y} width={w} height={h} fill="#164a5e" />
        <rect x={0} y={0} width={W} height={H} fill="url(#court)" />
        <rect x={x} y={y} width={w} height={h} filter="url(#grain)" opacity={0.35} />
        <rect x={x} y={y} width={w} height={h} fill="url(#flood)" />
      </>
    );
  }
  if (sport.surface === "wood") {
    return (
      <>
        <rect x={x} y={y} width={w} height={h} fill="#3a2a1c" />
        <rect x={0} y={0} width={W} height={H} fill="url(#wood)" />
        <rect x={0} y={0} width={W} height={H} fill="url(#planks)" />
        <rect x={x} y={y} width={w} height={h} fill="url(#flood)" opacity={0.8} />
      </>
    );
  }

  const stripes = sport.surface === "oval" ? 18 : 14;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill="url(#turf)" />
      {Array.from({ length: stripes }, (_, i) => (
        <rect key={i} x={x + (w / stripes) * i} y={y} width={w / stripes} height={h} fill={i % 2 ? "#ffffff" : "#000000"} opacity={i % 2 ? 0.045 : 0.035} />
      ))}
      <rect x={x} y={y} width={w} height={h} filter="url(#grain)" opacity={0.7} />
      <rect x={x} y={y} width={w} height={h} fill="url(#flood)" />
      {sport.surface === "oval" && <OvalOutside sport={sport} W={W} H={H} pad={pad} />}
    </>
  );
}

/** Darkens everything beyond the boundary rope. */
function OvalOutside({ sport, W, H, pad }: BgProps) {
  const rx = (72 / sport.m);
  const ry = (66 / sport.m);
  const cx = W / 2;
  const cy = H / 2;
  const d = `M ${-pad} ${-pad} H ${W + pad} V ${H + pad} H ${-pad} Z M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
  return <path d={d} fill="#0b2416" fillRule="evenodd" opacity={0.55} />;
}

/** Lines, goals and spots for the sport. */
export function Markings({ sport }: { sport: Sport }) {
  const k = 1 / sport.m;
  const sw = 0.24 * sport.m;
  return (
    <g transform={`scale(${k})`} pointerEvents="none">
      {sport.id === "football" && <FootballLines L={105} Wd={68} sw={sw} />}
      {sport.id === "sevens" && <SmallSidedLines L={55} Wd={37} box={[9, 16]} goal={3.66} spot={7.3} circle={5} sw={sw} />}
      {sport.id === "futsal" && <FutsalLines sw={sw} />}
      {sport.id === "basketball" && <BasketballLines sw={sw} />}
      {sport.id === "cricket" && <CricketLines sw={sw} />}
      {sport.id === "hockey" && <HockeyLines sw={sw} />}
      {sport.id === "handball" && <HandballLines sw={sw} />}
      {sport.id === "volleyball" && <VolleyLines sw={sw} />}
      {sport.id === "kabaddi" && <KabaddiLines sw={sw} />}
      {sport.id === "rugby" && <RugbyLines sw={sw} />}
      {sport.id === "netball" && <NetballLines sw={sw} />}
      {sport.id === "ultimate" && <UltimateLines sw={sw} />}
    </g>
  );
}

function FootballLines({ L, Wd, sw }: { L: number; Wd: number; sw: number }) {
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={0} y={0} width={L} height={Wd} />
        <line x1={L / 2} y1={0} x2={L / 2} y2={Wd} />
        <circle cx={L / 2} cy={Wd / 2} r={9.15} />
        {[0, 1].map((side) => {
          const box = (depth: number, width: number) => (
            <rect x={side ? L - depth : 0} y={(Wd - width) / 2} width={depth} height={width} />
          );
          const arcX = side ? L - 16.5 : 16.5;
          const dy = Math.sqrt(9.15 ** 2 - 5.5 ** 2);
          const cx = side ? L : 0;
          return (
            <g key={side}>
              {box(16.5, 40.32)}
              {box(5.5, 18.32)}
              <path d={`M ${arcX} ${Wd / 2 - dy} A 9.15 9.15 0 0 ${side ? 0 : 1} ${arcX} ${Wd / 2 + dy}`} />
              <path d={`M ${cx} 1 A 1 1 0 0 ${side ? 1 : 0} ${side ? cx - 1 : 1} 0`} />
              <path d={`M ${side ? cx - 1 : 1} ${Wd} A 1 1 0 0 ${side ? 1 : 0} ${cx} ${Wd - 1}`} />
              <Goal x={side ? L : -1.8} y={(Wd - 7.32) / 2} w={1.8} h={7.32} sw={sw * 0.9} />
            </g>
          );
        })}
      </g>
      <g fill={LINE}>
        <circle cx={L / 2} cy={Wd / 2} r={0.32} />
        <circle cx={11} cy={Wd / 2} r={0.28} />
        <circle cx={L - 11} cy={Wd / 2} r={0.28} />
      </g>
    </>
  );
}

function Goal({ x, y, w, h, sw }: { x: number; y: number; w: number; h: number; sw: number }) {
  return <rect x={x} y={y} width={w} height={h} fill="url(#net)" stroke="rgba(255,255,255,0.95)" strokeWidth={sw} />;
}

function SmallSidedLines({
  L,
  Wd,
  box,
  goal,
  spot,
  circle,
  sw,
}: {
  L: number;
  Wd: number;
  box: [number, number];
  goal: number;
  spot: number;
  circle: number;
  sw: number;
}) {
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={0} y={0} width={L} height={Wd} />
        <line x1={L / 2} y1={0} x2={L / 2} y2={Wd} />
        <circle cx={L / 2} cy={Wd / 2} r={circle} />
        {[0, 1].map((side) => (
          <g key={side}>
            <rect x={side ? L - box[0] : 0} y={(Wd - box[1]) / 2} width={box[0]} height={box[1]} />
            <Goal x={side ? L : -1.2} y={(Wd - goal) / 2} w={1.2} h={goal} sw={sw * 0.9} />
          </g>
        ))}
      </g>
      <g fill={LINE}>
        <circle cx={L / 2} cy={Wd / 2} r={0.25} />
        <circle cx={spot} cy={Wd / 2} r={0.22} />
        <circle cx={L - spot} cy={Wd / 2} r={0.22} />
      </g>
    </>
  );
}

/** Futsal: 40 × 20, 3 m goals, the D-shaped penalty area of 6 m arcs from each post. */
function FutsalLines({ sw }: { sw: number }) {
  const L = 40;
  const Wd = 20;
  const c = Wd / 2;
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={0} y={0} width={L} height={Wd} />
        <line x1={L / 2} y1={0} x2={L / 2} y2={Wd} />
        <circle cx={L / 2} cy={c} r={3} />
        {[0, 1].map((side) => {
          const gx = side ? L : 0;
          const dir = side ? -1 : 1;
          const d = `M ${gx} ${c - 1.5 - 6} A 6 6 0 0 ${side ? 0 : 1} ${gx + dir * 6} ${c - 1.5} L ${gx + dir * 6} ${c + 1.5} A 6 6 0 0 ${side ? 0 : 1} ${gx} ${c + 1.5 + 6}`;
          return (
            <g key={side}>
              <path d={d} />
              <Goal x={side ? L : -1} y={c - 1.5} w={1} h={3} sw={sw * 0.9} />
            </g>
          );
        })}
      </g>
      <g fill={LINE}>
        <circle cx={L / 2} cy={c} r={0.15} />
        {[6, 10, L - 6, L - 10].map((x) => (
          <circle key={x} cx={x} cy={c} r={0.12} />
        ))}
      </g>
    </>
  );
}

/** FIBA court: 28 × 15, 6.75 m three-point arc, 5.8 × 4.9 key. */
function BasketballLines({ sw }: { sw: number }) {
  const L = 28;
  const Wd = 15;
  const c = Wd / 2;
  const hoop = 1.575;
  const r3 = 6.75;
  const corner = 0.9;
  const straight = hoop + Math.sqrt(r3 ** 2 - (c - corner) ** 2);
  return (
    <g fill="none" stroke={LINE} strokeWidth={sw * 1.1}>
      <rect x={0} y={0} width={L} height={Wd} />
      <line x1={L / 2} y1={0} x2={L / 2} y2={Wd} />
      <circle cx={L / 2} cy={c} r={1.8} fill="rgba(181,83,46,0.85)" />
      {[0, 1].map((side) => {
        const X = (x: number) => (side ? L - x : x);
        const sweep = side ? 0 : 1;
        return (
          <g key={side}>
            {/* Key and free-throw circle */}
            <rect x={side ? L - 5.8 : 0} y={c - 2.45} width={5.8} height={4.9} fill="rgba(181,83,46,0.85)" />
            <circle cx={X(5.8)} cy={c} r={1.8} />
            {/* Three-point line */}
            <path
              d={`M ${X(0)} ${corner} L ${X(straight)} ${corner} A ${r3} ${r3} 0 0 ${sweep} ${X(straight)} ${Wd - corner} L ${X(0)} ${Wd - corner}`}
            />
            {/* No-charge arc, backboard and hoop */}
            <path d={`M ${X(hoop)} ${c - 1.25} A 1.25 1.25 0 0 ${sweep} ${X(hoop)} ${c + 1.25}`} />
            <line x1={X(1.2)} y1={c - 0.9} x2={X(1.2)} y2={c + 0.9} strokeWidth={sw * 2} stroke="#ffffff" />
            <circle cx={X(hoop)} cy={c} r={0.23} stroke="#ff6a1a" strokeWidth={sw * 1.4} />
          </g>
        );
      })}
    </g>
  );
}

/** Cricket: boundary rope, the 30-yard circle and the pitch with creases and stumps. */
function CricketLines({ sw }: { sw: number }) {
  const cx = 75;
  const cy = 70;
  const half = 10.06;
  const r = 27.43;
  const ends = [cx - half, cx + half];
  const ring = `M ${ends[0]} ${cy - r} L ${ends[1]} ${cy - r} A ${r} ${r} 0 0 1 ${ends[1]} ${cy + r} L ${ends[0]} ${cy + r} A ${r} ${r} 0 0 1 ${ends[0]} ${cy - r} Z`;
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={72} ry={66} fill="none" stroke="#ffffff" strokeWidth={sw * 2.2} />
      <path d={ring} fill="none" stroke={LINE} strokeWidth={sw} strokeDasharray={`${sw * 6} ${sw * 5}`} />
      <rect x={cx - half - 2} y={cy - 1.525} width={half * 2 + 4} height={3.05} rx={0.3} fill="#cdb987" />
      <rect x={cx - half - 2} y={cy - 1.525} width={half * 2 + 4} height={3.05} rx={0.3} fill="none" stroke="rgba(120,95,50,0.35)" strokeWidth={sw * 0.6} />
      <g stroke="#ffffff" strokeWidth={sw * 0.7}>
        {ends.map((x, i) => {
          const pop = i ? x - 1.22 : x + 1.22;
          return (
            <g key={x}>
              <line x1={x} y1={cy - 1.32} x2={x} y2={cy + 1.32} />
              <line x1={pop} y1={cy - 1.83} x2={pop} y2={cy + 1.83} />
              <line x1={x} y1={cy - 1.32} x2={pop} y2={cy - 1.32} />
              <line x1={x} y1={cy + 1.32} x2={pop} y2={cy + 1.32} />
            </g>
          );
        })}
      </g>
      {ends.map((x) => (
        <rect key={x} x={x - 0.12} y={cy - 0.115} width={0.24} height={0.23} fill="#3b2a14" />
      ))}
    </>
  );
}

/** The ball for the sport, drawn around 0,0 in board units. */
/** Field hockey: 91.4 × 55, 23 m lines, shooting circles of 14.63 m around 3.66 m goals. */
function HockeyLines({ sw }: { sw: number }) {
  const L = 91.4;
  const Wd = 55;
  const c = Wd / 2;
  const r = 14.63;
  const post = 3.66 / 2;
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={0} y={0} width={L} height={Wd} />
        <line x1={L / 2} y1={0} x2={L / 2} y2={Wd} />
        <line x1={22.9} y1={0} x2={22.9} y2={Wd} />
        <line x1={L - 22.9} y1={0} x2={L - 22.9} y2={Wd} />
        {[0, 1].map((side) => {
          const gx = side ? L : 0;
          const dir = side ? -1 : 1;
          const sweep = side ? 0 : 1;
          const d = `M ${gx} ${c - post - r} A ${r} ${r} 0 0 ${sweep} ${gx + dir * r} ${c - post} L ${gx + dir * r} ${c + post} A ${r} ${r} 0 0 ${sweep} ${gx} ${c + post + r}`;
          const r5 = r + 5;
          const dash = `M ${gx} ${c - post - r5} A ${r5} ${r5} 0 0 ${sweep} ${gx + dir * r5} ${c - post} L ${gx + dir * r5} ${c + post} A ${r5} ${r5} 0 0 ${sweep} ${gx} ${c + post + r5}`;
          return (
            <g key={side}>
              <path d={d} />
              <path d={dash} strokeDasharray="1.2 1.6" opacity={0.75} />
              <Goal x={side ? L : -1.2} y={c - post} w={1.2} h={post * 2} sw={sw * 0.9} />
            </g>
          );
        })}
      </g>
      <g fill={LINE}>
        <circle cx={L / 2} cy={c} r={0.3} />
        <circle cx={6.4} cy={c} r={0.25} />
        <circle cx={L - 6.4} cy={c} r={0.25} />
      </g>
    </>
  );
}

/** Handball: 40 × 20, 6 m goal area, dashed 9 m free-throw line, 7 m line, 3 m goals. */
function HandballLines({ sw }: { sw: number }) {
  const L = 40;
  const Wd = 20;
  const c = Wd / 2;
  const area = (gx: number, dir: number, sweep: number, r: number) => {
    // Arcs from each post, joined by a straight line; clipped where they meet the touchlines.
    const top = Math.max(0, c - 1.5 - r);
    const dxTop = Math.sqrt(Math.max(0, r * r - (c - 1.5 - top) ** 2));
    const bottom = Math.min(Wd, c + 1.5 + r);
    const dxBottom = Math.sqrt(Math.max(0, r * r - (bottom - c - 1.5) ** 2));
    return `M ${gx + dir * dxTop} ${top} A ${r} ${r} 0 0 ${sweep} ${gx + dir * r} ${c - 1.5} L ${gx + dir * r} ${c + 1.5} A ${r} ${r} 0 0 ${sweep} ${gx + dir * dxBottom} ${bottom}`;
  };
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={0} y={0} width={L} height={Wd} />
        <line x1={L / 2} y1={0} x2={L / 2} y2={Wd} />
        {[0, 1].map((side) => {
          const gx = side ? L : 0;
          const dir = side ? -1 : 1;
          const sweep = side ? 0 : 1;
          return (
            <g key={side}>
              <path d={area(gx, dir, sweep, 6)} fill="rgba(255,255,255,0.08)" />
              <path d={area(gx, dir, sweep, 9)} strokeDasharray="0.6 0.5" />
              <line x1={gx + dir * 7} y1={c - 0.5} x2={gx + dir * 7} y2={c + 0.5} />
              <line x1={gx + dir * 4} y1={c - 0.075} x2={gx + dir * 4} y2={c + 0.075} />
              <Goal x={side ? L : -1} y={c - 1.5} w={1} h={3} sw={sw * 0.9} />
            </g>
          );
        })}
      </g>
    </>
  );
}

/** Volleyball: 18 × 9 court inside a 3 m free zone, the net at the centre line, 3 m attack lines. */
function VolleyLines({ sw }: { sw: number }) {
  const x0 = 3;
  const y0 = 3;
  const mid = 12;
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={x0} y={y0} width={18} height={9} />
        <line x1={mid - 3} y1={y0} x2={mid - 3} y2={y0 + 9} />
        <line x1={mid + 3} y1={y0} x2={mid + 3} y2={y0 + 9} />
        <line x1={mid - 3} y1={y0 - 1.75} x2={mid - 3} y2={y0} strokeDasharray="0.15 0.2" />
        <line x1={mid + 3} y1={y0 - 1.75} x2={mid + 3} y2={y0} strokeDasharray="0.15 0.2" />
        <line x1={mid - 3} y1={y0 + 9} x2={mid - 3} y2={y0 + 10.75} strokeDasharray="0.15 0.2" />
        <line x1={mid + 3} y1={y0 + 9} x2={mid + 3} y2={y0 + 10.75} strokeDasharray="0.15 0.2" />
      </g>
      {/* The net and its posts */}
      <line x1={mid} y1={y0 - 1} x2={mid} y2={y0 + 10} stroke="#16201b" strokeWidth={0.22} />
      <line x1={mid} y1={y0 - 1} x2={mid} y2={y0 + 10} stroke="#ffffff" strokeWidth={0.08} strokeDasharray="0.12 0.12" />
      <circle cx={mid} cy={y0 - 1} r={0.22} fill="#16201b" />
      <circle cx={mid} cy={y0 + 10} r={0.22} fill="#16201b" />
    </>
  );
}

/** Kabaddi: 13 × 10 mat, lobbies along each side, midline, baulk and bonus lines in each half. */
function KabaddiLines({ sw }: { sw: number }) {
  const { x0, x1, mid, baulk, bonus, y0, y1, lobby } = KABADDI;
  return (
    <g fill="none" stroke={LINE} strokeWidth={sw}>
      <rect x={x0} y={y0 - lobby} width={x1 - x0} height={y1 - y0 + lobby * 2} />
      <line x1={x0} y1={y0} x2={x1} y2={y0} />
      <line x1={x0} y1={y1} x2={x1} y2={y1} />
      <line x1={mid} y1={y0 - lobby} x2={mid} y2={y1 + lobby} strokeWidth={sw * 1.8} />
      {[-1, 1].map((d) => (
        <g key={d}>
          <line x1={mid + d * baulk} y1={y0} x2={mid + d * baulk} y2={y1} />
          <line x1={mid + d * bonus} y1={y0} x2={mid + d * bonus} y2={y1} strokeDasharray="0.25 0.18" />
        </g>
      ))}
    </g>
  );
}

/** Rugby union: try lines, 22s, halfway, dashed 10 m, 5 m and 15 m lines, H posts. */
function RugbyLines({ sw }: { sw: number }) {
  const { x0, x1, try0, try1, mid, y0, y1 } = RUGBY;
  const cy = (y0 + y1) / 2;
  const dash = "1.6 1.4";
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
        {[try0, try1, try0 + 22, try1 - 22, mid].map((x) => (
          <line key={x} x1={x} y1={y0} x2={x} y2={y1} strokeWidth={x === try0 || x === try1 ? sw * 1.4 : sw} />
        ))}
        <g strokeDasharray={dash} opacity={0.8}>
          {[mid - 10, mid + 10].map((x) => (
            <line key={x} x1={x} y1={y0} x2={x} y2={y1} />
          ))}
          {[try0 + 5, try1 - 5].map((x) => (
            <line key={x} x1={x} y1={y0 + 5} x2={x} y2={y1 - 5} />
          ))}
          {[y0 + 5, y0 + 15, y1 - 15, y1 - 5].map((y) => (
            <line key={y} x1={try0} y1={y} x2={try1} y2={y} />
          ))}
        </g>
      </g>
      {[try0, try1].map((x) => (
        <g key={x} stroke={LINE} strokeWidth={sw * 1.6} strokeLinecap="round">
          <line x1={x} y1={cy - 2.8} x2={x} y2={cy + 2.8} />
          <circle cx={x} cy={cy - 2.8} r={0.45} fill={LINE} stroke="none" />
          <circle cx={x} cy={cy + 2.8} r={0.45} fill={LINE} stroke="none" />
        </g>
      ))}
    </>
  );
}

/** Netball: court in thirds, 0.9 m centre circle, 4.9 m goal circles. */
function NetballLines({ sw }: { sw: number }) {
  const { x0, x1, y0, y1, cy, t1, t2, circle: r } = NETBALL;
  const mx = (x0 + x1) / 2;
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
        <line x1={t1} y1={y0} x2={t1} y2={y1} />
        <line x1={t2} y1={y0} x2={t2} y2={y1} />
        <circle cx={mx} cy={cy} r={0.45} />
        <path d={`M ${x0} ${cy - r} A ${r} ${r} 0 0 1 ${x0} ${cy + r}`} />
        <path d={`M ${x1} ${cy - r} A ${r} ${r} 0 0 0 ${x1} ${cy + r}`} />
      </g>
      <g fill="#ffffff">
        <circle cx={x0 + 0.05} cy={cy} r={0.22} />
        <circle cx={x1 - 0.05} cy={cy} r={0.22} />
      </g>
    </>
  );
}

/** Ultimate: playing field, end zone lines and brick marks. */
function UltimateLines({ sw }: { sw: number }) {
  const { x0, x1, ez0, ez1, y0, y1, brick } = ULTIMATE;
  const cy = (y0 + y1) / 2;
  const cross = (x: number) => `M ${x - 0.9} ${cy - 0.9} L ${x + 0.9} ${cy + 0.9} M ${x - 0.9} ${cy + 0.9} L ${x + 0.9} ${cy - 0.9}`;
  return (
    <>
      <rect x={x0} y={y0} width={ez0 - x0} height={y1 - y0} fill="#ffffff" opacity={0.05} />
      <rect x={ez1} y={y0} width={x1 - ez1} height={y1 - y0} fill="#ffffff" opacity={0.05} />
      <g fill="none" stroke={LINE} strokeWidth={sw}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
        <line x1={ez0} y1={y0} x2={ez0} y2={y1} />
        <line x1={ez1} y1={y0} x2={ez1} y2={y1} />
        <path d={`${cross(ez0 + brick)} ${cross(ez1 - brick)}`} strokeLinecap="round" />
      </g>
    </>
  );
}

export function BallGlyph({ sport }: { sport: Sport }) {
  if (sport.ball === "none") return null;
  if (sport.ball === "rugby") {
    return (
      <>
        <ellipse rx={1.15} ry={0.72} fill="#f1e9d6" stroke="#2b302d" strokeWidth={0.08} transform="rotate(-25)" />
        <path d="M -0.5 0.1 L 0.5 -0.37" stroke="#b3271e" strokeWidth={0.16} />
        <path d="M -0.75 0.47 Q 0 0.15 0.75 -0.47" stroke="#2b302d" strokeWidth={0.06} fill="none" strokeDasharray="0.1 0.08" />
      </>
    );
  }
  if (sport.ball === "netball") {
    return (
      <>
        <circle r={0.85} fill="#f5d540" stroke="#2b302d" strokeWidth={0.07} />
        <path d="M -0.85 0 Q 0 -0.35 0.85 0 M -0.3 -0.8 Q 0.2 0 -0.3 0.8 M 0.35 -0.78 Q 0.7 0 0.35 0.78" stroke="#1d4fa0" strokeWidth={0.1} fill="none" />
      </>
    );
  }
  if (sport.ball === "disc") {
    return (
      <>
        <circle r={1.05} fill="#fbfbf6" stroke="#2b302d" strokeWidth={0.08} />
        <circle r={0.72} fill="none" stroke="#2547e0" strokeWidth={0.1} />
        <circle r={0.25} fill="#2547e0" opacity={0.5} />
      </>
    );
  }
  if (sport.ball === "hockey") {
    return <circle r={0.6} fill="#ffffff" stroke="#2b302d" strokeWidth={0.07} />;
  }
  if (sport.ball === "handball") {
    return (
      <>
        <circle r={0.8} fill="#f2c230" stroke="#2b302d" strokeWidth={0.07} />
        <path d="M -0.8 0 Q 0 -0.5 0.8 0 M -0.4 -0.7 Q 0 0 -0.4 0.7" stroke="#1d4fa0" strokeWidth={0.14} fill="none" />
      </>
    );
  }
  if (sport.ball === "volleyball") {
    return (
      <>
        <circle r={0.85} fill="#f7f4e8" stroke="#2b302d" strokeWidth={0.07} />
        <path d="M 0 -0.85 Q 0.25 0 0 0.85 M -0.8 -0.3 Q 0 0.1 0.8 -0.3 M -0.6 0.55 Q 0 0.2 0.6 0.55" stroke="#2a5fc4" strokeWidth={0.12} fill="none" />
        <path d="M -0.8 -0.3 Q 0 0.1 0.8 -0.3" stroke="#f2c230" strokeWidth={0.12} fill="none" />
      </>
    );
  }
  if (sport.ball === "basketball") {
    return (
      <>
        <circle r={0.95} fill="#e8742a" stroke="#4a2410" strokeWidth={0.08} />
        <path d="M -0.95 0 H 0.95 M 0 -0.95 V 0.95 M -0.67 -0.67 Q 0 0 -0.67 0.67 M 0.67 -0.67 Q 0 0 0.67 0.67" stroke="#4a2410" strokeWidth={0.07} fill="none" />
      </>
    );
  }
  if (sport.ball === "cricket") {
    return (
      <>
        <circle r={0.75} fill="#c3241c" stroke="#5a0d08" strokeWidth={0.07} />
        <path d="M -0.55 -0.5 Q 0 0 0.55 0.5" stroke="#f6e7c8" strokeWidth={0.1} fill="none" strokeDasharray="0.12 0.08" />
      </>
    );
  }
  return (
    <>
      <circle r={0.92} fill="url(#ball)" stroke="#2b302d" strokeWidth={0.08} />
      <path d="M0 -0.38 L0.36 -0.12 L0.22 0.31 L-0.22 0.31 L-0.36 -0.12 Z" fill="#1d2320" />
      <path d="M0 -0.38 L0 -0.86 M0.36 -0.12 L0.82 -0.27 M0.22 0.31 L0.5 0.7 M-0.22 0.31 L-0.5 0.7 M-0.36 -0.12 L-0.82 -0.27" stroke="#1d2320" strokeWidth={0.09} />
    </>
  );
}
