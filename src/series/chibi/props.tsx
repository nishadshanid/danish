import React from "react";
import { INK, type HeldProp } from "./Puppet";

/* Big props for the Avengers chibi recap, all drawn in inline SVG (stage coords, 1080×1920). */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const Svg: React.FC<{ children: React.ReactNode; z?: number; style?: React.CSSProperties }> = ({ children, z, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", zIndex: z, ...style }}>
    {children}
  </svg>
);

/** The Tesseract: glowing blue cube */
export const Cube: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number }> = ({ x, y, s = 1, t, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70 + Math.sin(t * 5) * 6} fill="#7FD8FF" opacity={0.28 * glow} />
    <circle r={44} fill="#BDF0FF" opacity={0.35 * glow} />
    <path d="M0,-34 L32,-17 L32,19 L0,36 L-32,19 L-32,-17 Z" fill="#3FB8F5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M0,-34 L32,-17 L0,0 L-32,-17 Z" fill="#A5ECFF" />
    <path d="M-32,-17 L0,0 L32,-17 M0,0 L0,36" stroke={INK} strokeWidth={4} fill="none" />
    <circle r={8 + Math.sin(t * 9) * 2} cy={8} fill="#fff" opacity={0.9} />
  </g>
);
export const cubeHeld: HeldProp = ({ x, y, t }) => <Cube x={x} y={y - 26} s={0.62} t={t} />;

/** Swirling portal (blue) at (x, y), radius r */
export const Portal: React.FC<{ x: number; y: number; r: number; t: number; rgb?: string; dark?: boolean }> = ({ x, y, r, t, rgb = "90,190,255", dark }) => {
  if (r <= 2) return null;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.35} fill={`rgba(${rgb},0.25)`} />
      <circle cx={x} cy={y} r={r} fill={dark ? "#0B0A1E" : `rgba(${rgb},0.9)`} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${x},${y} m${r * 0.85},0 a${r * 0.85},${r * 0.85} 0 0,1 ${-r * 0.85},${r * 0.85}`} transform={`rotate(${t * 140 + i * 60} ${x} ${y})`} stroke={dark ? `rgba(${rgb},0.8)` : "#fff"} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.75} />
      ))}
      {dark &&
        Array.from({ length: 14 }, (_, i) => <circle key={`s${i}`} cx={x + (rnd(i, 4) - 0.5) * r * 1.3} cy={y + (rnd(i, 5) - 0.5) * r * 1.3} r={2 + rnd(i, 6) * 3} fill="#fff" opacity={Math.hypot(rnd(i, 4) - 0.5, rnd(i, 5) - 0.5) < 0.42 ? 0.9 : 0} />)}
      <circle cx={x} cy={y} r={r * 0.25} fill="#fff" opacity={dark ? 0 : 0.7} />
    </g>
  );
};

/** zig-zag lightning bolt from (x1,y1) to (x2,y2) */
export const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; seed?: number; w?: number; color?: string }> = ({ x1, y1, x2, y2, seed = 1, w = 14, color = "#E9F8FF" }) => {
  const n = 7;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const j = i === 0 || i === n ? 0 : (rnd(i, seed) - 0.5) * 80;
    return `${x1 + (x2 - x1) * k + j},${y1 + (y2 - y1) * k}`;
  }).join(" ");
  return (
    <g>
      <polyline points={pts} fill="none" stroke="#7FD8FF" strokeWidth={w * 2.4} strokeLinejoin="round" opacity={0.4} />
      <polyline points={pts} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinejoin="round" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
};

/** straight energy beam with glow */
export const Beam: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; rgb?: string; k?: number }> = ({ x1, y1, x2, y2, w = 18, rgb = "127,216,255", k = 1 }) =>
  k <= 0 ? null : (
    <g opacity={k}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={`rgba(${rgb},0.4)`} strokeWidth={w * 3} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={`rgb(${rgb})`} strokeWidth={w} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={w * 0.4} strokeLinecap="round" />
    </g>
  );

/** pine tree (forest); bend = lean angle */
export const Pine: React.FC<{ x: number; y: number; h: number; bend?: number; c?: string }> = ({ x, y, h, bend = 0, c = "#2F5C4E" }) => (
  <g transform={`rotate(${bend} ${x} ${y})`}>
    <rect x={x - 10} y={y - h * 0.22} width={20} height={h * 0.22} fill="#4A3426" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((i) => {
      const yy = y - h * 0.18 - i * h * 0.26;
      const w = h * (0.42 - i * 0.1);
      return <path key={i} d={`M${x - w},${yy} L${x},${yy - h * 0.42} L${x + w},${yy} Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    })}
  </g>
);

/** Leviathan: armoured flying whale (facing left) */
export const Leviathan: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const sw = Math.sin(t * 3) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-260,0 Q-200,-90 0,-80 Q200,-70 280,${-20 + sw} L360,${-60 + sw * 2} L340,${10 + sw} L360,${70 + sw * 2} L280,${30 + sw} Q200,80 0,80 Q-200,90 -260,0 Z`} fill="#6E7380" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[-140, -60, 20, 100, 180].map((px, i) => <path key={i} d={`M${px},-78 L${px + 30},-110 L${px + 55},-74`} fill="#8C919C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
      {[-120, -40, 40, 120, 200].map((px, i) => <path key={`b${i}`} d={`M${px},-70 Q${px + 20},0 ${px},70`} stroke="#4E525C" strokeWidth={5} fill="none" />)}
      <path d="M-260,0 L-200,-10 L-200,14 Z" fill="#2A2C33" />
      <circle cx={-200} cy={-24} r={11} fill="#FFE66B" stroke={INK} strokeWidth={4} />
      <ellipse cx={-200} cy={-24} rx={24} ry={16} fill="#FFE66B" opacity={0.3} />
    </g>
  );
};

/** Chitauri on a flying sled (small, facing left) */
export const Sled: React.FC<{ x: number; y: number; s?: number; t: number; seed?: number }> = ({ x, y, s = 1, t, seed = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 6 + seed) * 6}) scale(${s})`}>
    <path d="M-50,10 L50,10 L64,22 L-40,24 Z" fill="#5E636D" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={58} cy={18} rx={10} ry={6} fill="#9BEBFF" />
    <rect x={-14} y={-34} width={26} height={44} rx={8} fill="#7B808A" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-50} r={20} fill="#8F939C" stroke={INK} strokeWidth={4} />
    <path d="M-14,-52 L-4,-54 L-4,-46 L-14,-46 Z M4,-54 L14,-52 L14,-46 L4,-46 Z" fill="#D6FAFF" stroke={INK} strokeWidth={2} />
  </g>
);

/** Stark Tower */
export const StarkTower: React.FC<{ x: number; base: number; h: number; t: number; beam?: number; lit?: boolean }> = ({ x, base, h, t, beam = 0, lit = true }) => {
  const top = base - h;
  return (
    <g>
      {beam > 0 && <Beam x1={x} y1={top - 40} x2={x} y2={-200} w={22} k={beam} />}
      <path d={`M${x - 110},${base} L${x - 90},${top + 120} L${x - 30},${top + 40} L${x - 10},${top} L${x + 20},${top + 60} L${x + 90},${top + 110} L${x + 110},${base} Z`} fill="#B9C8D8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: Math.floor((h - 160) / 46) }, (_, i) => (
        <line key={i} x1={x - 96 + i * 0.3} y1={base - 30 - i * 46} x2={x + 96} y2={base - 30 - i * 46} stroke="#8EA3B8" strokeWidth={4} />
      ))}
      <rect x={x - 70} y={top + 150} width={140} height={46} rx={6} fill={lit ? "#E8F4FF" : "#9AA9B8"} stroke={INK} strokeWidth={4} />
      <text x={x} y={top + 186} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill="#C9262F">{lit ? "STARK" : "A"}</text>
      <rect x={x - 40} y={top + 70} width={80} height={30} fill="#5D6F84" stroke={INK} strokeWidth={4} />
      {beam > 0 && <circle cx={x} cy={top - 30} r={26 + Math.sin(t * 9) * 4} fill="#BDF0FF" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

/** NYC skyline row */
export const Skyline: React.FC<{ base: number; seed: number; color: string; h0: number; win?: string; cam?: number }> = ({ base, seed, color, h0, win = "#FFE3A3", cam = 0 }) => {
  const out: React.ReactNode[] = [];
  let x = -120 - cam;
  let i = 0;
  while (x < 1200) {
    const w = 90 + rnd(i, seed) * 120;
    const h = h0 * (0.6 + rnd(i, seed + 1) * 0.9);
    out.push(
      <g key={i}>
        <rect x={x} y={base - h} width={w} height={h} fill={color} stroke={INK} strokeWidth={4} />
        {rnd(i, seed + 2) > 0.6 && <rect x={x + w * 0.35} y={base - h - 40} width={w * 0.3} height={40} fill={color} stroke={INK} strokeWidth={4} />}
        {Array.from({ length: Math.floor(h / 60) }, (_, r) => (
          <rect key={r} x={x + 14} y={base - h + 20 + r * 60} width={w - 28} height={20} fill={rnd(i * 13 + r, seed + 3) < 0.5 ? win : "rgba(30,27,40,0.2)"} />
        ))}
      </g>,
    );
    x += w + 6;
    i++;
  }
  return <>{out}</>;
};

/** nuke missile pointing along +x, centred at (x,y) */
export const Nuke: React.FC<{ x: number; y: number; ang?: number; s?: number; flame?: boolean; t?: number }> = ({ x, y, ang = 0, s = 1, flame = true, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}>
    {flame && <path d={`M-90,-12 L${-150 - Math.sin(t * 50) * 14},0 L-90,12 Z`} fill="#FFB33B" stroke={INK} strokeWidth={4} />}
    <path d="M-90,-18 L60,-18 Q110,-18 120,0 Q110,18 60,18 L-90,18 Z" fill="#C3C9D2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-90,-18 L-110,-44 L-70,-18 Z M-90,18 L-110,44 L-70,18 Z" fill="#E5333B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={10} y={-18} width={14} height={36} fill="#F7C21B" stroke={INK} strokeWidth={3} />
    <circle cx={-30} cy={0} r={9} fill="#F7C21B" stroke={INK} strokeWidth={3} />
  </g>
);

/** Chitauri mothership (big, in space) */
export const Mothership: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={300} ry={120} fill="#55505F" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={-30} rx={200} ry={70} fill="#6D6779" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 9 }, (_, i) => (
      <circle key={i} cx={-240 + i * 60} cy={40} r={9} fill="#9BEBFF" opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />
    ))}
    {[-1, 1].map((sd) => (
      <path key={sd} d={`M${sd * 280},-20 L${sd * 420},-90 L${sd * 400},10 Z`} fill="#4A4553" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ))}
  </g>
);

/** round glass cell */
export const GlassCell: React.FC<{ x: number; base: number; w?: number; h?: number; crack?: boolean }> = ({ x, base, w = 330, h = 560, crack }) => (
  <g>
    <rect x={x - w / 2} y={base - h} width={w} height={h} rx={40} fill="rgba(190,235,255,0.22)" stroke={INK} strokeWidth={6} />
    <line x1={x - w / 2 + 40} y1={base - h + 60} x2={x - w / 2 + 40} y2={base - 80} stroke="#fff" strokeWidth={10} opacity={0.45} strokeLinecap="round" />
    <rect x={x - w / 2 - 20} y={base - 24} width={w + 40} height={34} rx={6} fill="#8995A3" stroke={INK} strokeWidth={5} />
    <rect x={x - w / 2 - 20} y={base - h - 24} width={w + 40} height={34} rx={6} fill="#8995A3" stroke={INK} strokeWidth={5} />
    {crack && <path d={`M${x + 40},${base - h + 120} l-30,60 l40,40 l-50,70`} stroke={INK} strokeWidth={4} fill="none" />}
  </g>
);

/** a slow purple silhouette with a grin (the mid-credits tease) — our own design */
export const PurpleTease: React.FC<{ x: number; y: number; s?: number; turn: number; grin: number }> = ({ x, y, s = 1, turn, grin }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-260,320 Q-250,120 -120,90 L120,90 Q250,120 260,320 Z" fill="#3B2A5C" stroke={INK} strokeWidth={8} />
    <path d="M-120,90 Q-140,-120 0,-150 Q140,-120 120,90 Q60,130 0,130 Q-60,130 -120,90 Z" fill="#6E4BA6" stroke={INK} strokeWidth={8} />
    {/* gold helmet rim */}
    <path d="M-124,-40 Q0,-110 124,-40 L118,-90 Q0,-170 -118,-90 Z" fill="#D9A93A" stroke={INK} strokeWidth={6} opacity={0.9} />
    {/* chin ridges */}
    {[-30, 0, 30].map((dx) => (
      <line key={dx} x1={dx * 1.2} y1={70} x2={dx} y2={120} stroke="#4E3478" strokeWidth={6} opacity={turn} />
    ))}
    <g opacity={turn}>
      <ellipse cx={-44} cy={-4} rx={18} ry={11} fill="#1E1B28" />
      <ellipse cx={44} cy={-4} rx={18} ry={11} fill="#1E1B28" />
      <path d={`M-50,${56 - grin * 4} Q0,${56 + grin * 26} 50,${56 - grin * 4}`} stroke={INK} strokeWidth={7} fill={grin > 0.5 ? "#2A1A40" : "none"} strokeLinecap="round" />
    </g>
  </g>
);
