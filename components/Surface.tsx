/**
 * Playing surfaces and their markings, one per sport. Everything is drawn in
 * metres inside a group scaled to board units, so dimensions read like the
 * rulebook. Line widths are divided by the scale so they look the same on
 * every surface.
 */

import type { Sport } from "@/lib/sports";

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
export function BallGlyph({ sport }: { sport: Sport }) {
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
