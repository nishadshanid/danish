import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";
import { TVA_AMBER } from "./setsLoki";

/* Loki S2 sets: the Temporal Loom (tower + gantry over the void), OB's workshop, the burger counter (1982),
   the 1893 world's fair, the throne at the end of time and the timeline tree. Ground line GY. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const Ground: React.FC<{ c: string; line?: string; y?: number }> = ({ c, line, y = GY }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect x={0} y={y} width={1080} height={1920 - y} fill={c} />
    {line && Array.from({ length: 12 }, (_, i) => <line key={i} x1={540 + (i * 120 - 660) * 0.35} y1={y} x2={(i * 120 - 660) * 1.6 + 540} y2={1920} stroke={line} strokeWidth={4} />)}
    <line x1={0} y1={y} x2={1080} y2={y} stroke={INK} strokeWidth={5} />
  </svg>
);
export const LOOM_GREEN = "#7FE38A", LOOM_GOLD = "#F2C040";

/** threads of time: wavy glowing strands flowing from (x, y) outward. k = how many / how long */
export const Threads: React.FC<{ t: number; x: number; y: number; k?: number; n?: number; spread?: number; len?: number; up?: boolean; colors?: string[] }> = ({ t, x, y, k = 1, n = 18, spread = 360, len = 900, up, colors = [LOOM_GREEN, LOOM_GOLD, "#5AC8FF"] }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const a = up ? -Math.PI / 2 + ((i / (n - 1)) - 0.5) * (spread * Math.PI / 180) : (i / n) * Math.PI * 2 + rnd(i) * 0.3;
      const L = len * k * (0.6 + 0.4 * rnd(i, 2));
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
      const w = Math.sin(t * 2 + i) * 60;
      const mx = x + Math.cos(a) * L * 0.5 - Math.sin(a) * w, my = y + Math.sin(a) * L * 0.5 + Math.cos(a) * w;
      const c = colors[i % colors.length];
      return (
        <g key={i}>
          <path d={`M${x},${y} Q${mx},${my} ${ex},${ey}`} stroke={c} strokeWidth={16} opacity={0.25} fill="none" strokeLinecap="round" />
          <path d={`M${x},${y} Q${mx},${my} ${ex},${ey}`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/** the Temporal Loom: a tall gold-and-green tower in the void, threads pouring out of its top.
    over = 0..1 overload (red), boom = 0..1 explosion */
export const Loom: React.FC<{ t: number; x?: number; base?: number; s?: number; over?: number; boom?: number }> = ({ t, x = 540, base = 1200, s = 1, over = 0, boom = 0 }) => {
  const shake = over > 0.5 ? Math.sin(t * 60) * 6 * over : 0;
  const core = over > 0 ? `rgb(${127 + 128 * over},${227 - 150 * over},${138 - 80 * over})` : LOOM_GREEN;
  return (
    <g transform={`translate(${x + shake} ${base}) scale(${s})`}>
      {boom < 1 && (
        <g opacity={1 - boom}>
          <path d="M-150,0 L-110,-560 L110,-560 L150,0 Z" fill="#3A3A4A" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-130 + i * 4} y={-90 - i * 110} width={260 - i * 8} height={30} rx={6} fill={LOOM_GOLD} stroke={INK} strokeWidth={5} />)}
          <rect x={-40} y={-520} width={80} height={480} rx={30} fill={core} opacity={0.9} stroke={INK} strokeWidth={5} />
          <rect x={-14} y={-510} width={28} height={460} rx={12} fill="#fff" opacity={0.6 + 0.3 * Math.sin(t * 8)} />
          <path d="M-160,-560 L-60,-660 L60,-660 L160,-560 Z" fill="#4A4A5E" stroke={INK} strokeWidth={7} />
          <ellipse cx={0} cy={-680} rx={70} ry={26} fill={core} stroke={INK} strokeWidth={5} />
        </g>
      )}
      <Threads t={t} x={0} y={-690} k={1 - boom * 0.6} n={16} up spread={200} len={700} colors={over > 0.6 ? ["#FF5A4A", LOOM_GOLD, LOOM_GREEN] : undefined} />
    </g>
  );
};

/** the void around the Loom: deep teal-black, slow streaks; a gantry walkway at the front line */
export const LoomSet: React.FC<{ t: number; children?: React.ReactNode; red?: number; gantry?: boolean }> = ({ t, children, red = 0, gantry = true }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${red > 0.5 ? "#4A1A1A" : "#173A34"}, #060A10 70%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 30 }, (_, i) => {
        const y = (rnd(i, 1) * 1400 + t * (40 + rnd(i, 2) * 80)) % 1400;
        return <line key={i} x1={rnd(i, 3) * 1080} y1={y} x2={rnd(i, 3) * 1080} y2={y + 60 + rnd(i) * 80} stroke={i % 3 ? LOOM_GREEN : LOOM_GOLD} strokeWidth={3} opacity={0.35} />;
      })}
      {children}
      {gantry && (
        <>
          <path d={`M-20,${GY + 40} L1100,${GY + 40} L1100,${GY + 90} L-20,${GY + 90} Z`} fill="#2E3440" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 100} y1={GY - 40} x2={i * 100} y2={GY + 40} stroke="#6A7484" strokeWidth={8} />)}
          <line x1={-20} y1={GY - 40} x2={1100} y2={GY - 40} stroke="#8A94A4" strokeWidth={10} />
          <rect x={-20} y={GY + 90} width={1120} height={900} fill="#05080C" />
          {Array.from({ length: 6 }, (_, i) => <line key={i} x1={80 + i * 190} y1={GY + 90} x2={40 + i * 200} y2={1920} stroke="#1A2028" strokeWidth={14} />)}
        </>
      )}
    </svg>
  </AbsoluteFill>
);

/** OB's workshop: pegboard, gadget shelves, piles of parts, warm lamp */
export const Workshop: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#3A2C20" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1080} height={GY} fill="#5A4430" />
      <rect x={120} y={320} width={840} height={520} fill="#B89A6A" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 13 * 8 }, (_, i) => <circle key={i} cx={160 + (i % 13) * 62} cy={350 + Math.floor(i / 13) * 62} r={5} fill="#8A6E48" />)}
      {[[200, 420], [330, 520], [480, 400], [640, 560], [800, 450], [880, 640], [260, 700]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3 - 1) * 12})`}>
          {i % 3 === 0 ? <path d="M-10,-60 L10,-60 L10,40 L-10,40 Z M-30,-80 L30,-80 L20,-56 L-20,-56 Z" fill="#8A92A0" stroke={INK} strokeWidth={4} /> : i % 3 === 1 ? <circle r={34} fill="none" stroke="#C8A040" strokeWidth={10} /> : <rect x={-40} y={-26} width={80} height={52} rx={8} fill="#5A8A9A" stroke={INK} strokeWidth={4} />}
        </g>
      ))}
      {[920, 160].map((x) => <rect key={x} x={x - 60} y={880} width={120} height={GY - 880} fill="#6E5236" stroke={INK} strokeWidth={5} />)}
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={60 + (i % 4) * 30} y={GY - 60 - Math.floor(i / 4) * 50} width={70} height={50} rx={4} fill={["#8A6A48", "#A08058", "#6A8A8A"][i % 3]} stroke={INK} strokeWidth={4} />)}
      <path d="M540,0 L540,140" stroke={INK} strokeWidth={6} />
      <path d="M480,140 L600,140 L640,200 L440,200 Z" fill="#E8C860" stroke={INK} strokeWidth={5} />
      <ellipse cx={540} cy={210} rx={90} ry={20} fill="#FFE8A0" opacity={0.5 + 0.1 * Math.sin(t * 3)} />
      <text x={540} y={290} textAnchor="middle" fontFamily="Bebas Neue" fontSize={54} fill={TVA_AMBER} stroke={INK} strokeWidth={2}>REPAIRS &amp; ADVANCED TECHNOLOGY</text>
    </svg>
    <Ground c="#7A5E40" line="#6A5034" />
  </AbsoluteFill>
);

/** a 1982 burger joint: red/yellow, menu board, counter at the front */
export const BurgerJoint: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <AbsoluteFill style={{ background: "#E8D8B8" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1080} height={GY} fill="#F2E2C2" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 120} y={0} width={60} height={GY} fill="#F6EAD0" />)}
      <rect x={90} y={260} width={900} height={300} rx={16} fill="#C8303A" stroke={INK} strokeWidth={7} />
      <text x={540} y={340} textAnchor="middle" fontFamily="Bebas Neue" fontSize={70} fill="#F2C040">BURGERS · FRIES · SHAKES</text>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${250 + i * 290} 450)`}>
          <ellipse cx={0} cy={-14} rx={60} ry={30} fill="#D8963E" stroke={INK} strokeWidth={4} />
          <rect x={-62} y={-8} width={124} height={16} rx={6} fill="#5A3020" stroke={INK} strokeWidth={4} />
          <path d="M-60,12 L60,12 Q60,34 0,34 Q-60,34 -60,12 Z" fill="#E8A04E" stroke={INK} strokeWidth={4} />
          <text x={0} y={80} textAnchor="middle" fontFamily="Bebas Neue" fontSize={36} fill="#fff">${["0.99", "1.29", "1.49"][i]}</text>
        </g>
      ))}
      <rect x={760} y={600} width={220} height={120} rx={10} fill="#F2C040" stroke={INK} strokeWidth={6} />
      <text x={870} y={680} textAnchor="middle" fontFamily="Bebas Neue" fontSize={60} fill="#C8303A">1982</text>
      <rect x={0} y={GY - 260} width={1080} height={260} fill="#C8303A" stroke={INK} strokeWidth={6} />
      <rect x={0} y={GY - 280} width={1080} height={30} fill="#F2F2F2" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 120} y={GY - 250} width={60} height={250} fill="#B02830" />)}
    </svg>
    <Ground c="#F2F2F2" line="#D8D8D8" />
    {children}
    {t < 0 && null}
  </AbsoluteFill>
);

/** the 1893 world's fair: white domes, bunting, a wooden stage */
export const Fair1893: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#9AC8E8" mid="#E8E0C8" low="#F2D8A8" t={t} seed={71} n={5} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[[200, 0.9], [540, 1.25], [880, 0.9]].map(([x, k], i) => (
        <g key={i} transform={`translate(${x} ${GY - 260}) scale(${k})`}>
          <rect x={-160} y={-260} width={320} height={260} fill="#F6F2E6" stroke={INK} strokeWidth={6} />
          {[-120, -60, 0, 60, 120].map((cx) => <rect key={cx} x={cx - 12} y={-250} width={24} height={250} fill="#E6E0CE" stroke={INK} strokeWidth={3} />)}
          <path d="M-120,-260 Q0,-440 120,-260 Z" fill="#F6F2E6" stroke={INK} strokeWidth={6} />
          <rect x={-8} y={-430} width={16} height={60} fill={INK} />
          <path d="M8,-430 L60,-414 L8,-398 Z" fill="#C8303A" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <path d={`M0,${GY - 420} Q270,${GY - 360} 540,${GY - 420} Q810,${GY - 360} 1080,${GY - 420}`} stroke={INK} strokeWidth={4} fill="none" />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 40 + i * 76;
        const y = GY - 420 + Math.sin(((i + 0.5) / 7) * Math.PI) * 50;
        return <path key={i} d={`M${x - 26},${y - 6} L${x + 26},${y - 6} L${x},${y + 36} Z`} fill={["#C8303A", "#F2F2F2", "#2A5AA8"][i % 3]} stroke={INK} strokeWidth={3} />;
      })}
      <rect x={0} y={GY - 120} width={1080} height={120} fill="#8A5A34" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={i * 110} y1={GY - 120} x2={i * 110} y2={GY} stroke="#6A4424" strokeWidth={5} />)}
    </svg>
    <Ground c="#A8743E" line="#8A5E30" />
  </AbsoluteFill>
);

/** the throne at the end of time: a dark stone seat, gold trim, green glow */
export const Throne: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-260} rx={260} ry={320} fill={LOOM_GREEN} opacity={0.12 + 0.04 * Math.sin(t * 2)} />
    <path d="M-170,0 L-150,-520 Q-150,-600 -90,-620 L-40,-560 L0,-660 L40,-560 L90,-620 Q150,-600 150,-520 L170,0 Z" fill="#2A3030" stroke={INK} strokeWidth={8} />
    <path d="M-130,-500 L-110,-560 L-50,-520 L0,-600 L50,-520 L110,-560 L130,-500" stroke={LOOM_GOLD} strokeWidth={8} fill="none" />
    <rect x={-210} y={-250} width={60} height={250} rx={12} fill="#3A4040" stroke={INK} strokeWidth={7} />
    <rect x={150} y={-250} width={60} height={250} rx={12} fill="#3A4040" stroke={INK} strokeWidth={7} />
    <rect x={-170} y={-170} width={340} height={70} rx={10} fill="#3A4040" stroke={INK} strokeWidth={7} />
    {[-1, 1].map((sd) => <circle key={sd} cx={sd * 180} cy={-260} r={22} fill={LOOM_GREEN} stroke={INK} strokeWidth={5} />)}
  </g>
);

/** the tree of timelines (Yggdrasil): glowing green branches from a trunk, k = growth 0..1 */
export const TimeTree: React.FC<{ t: number; x?: number; base?: number; s?: number; k?: number }> = ({ t, x = 540, base = 1700, s = 1, k = 1 }) => {
  const branches: React.ReactNode[] = [];
  const grow = (x0: number, y0: number, ang: number, len: number, depth: number, id: number) => {
    if (depth > 6) return;
    const kd = Math.max(0, Math.min(1, k * 7 - depth));
    if (kd <= 0) return;
    const sw = Math.sin(t * 0.8 + id) * 4;
    const a = ((ang + sw) * Math.PI) / 180;
    const L = len * kd;
    const x1 = x0 + Math.sin(a) * L, y1 = y0 - Math.cos(a) * L;
    const cx = x0 + Math.sin(a) * L * 0.5 + Math.cos(a) * 30 * (id % 2 ? 1 : -1), cy = y0 - Math.cos(a) * L * 0.5;
    const w = Math.max(3, 40 - depth * 6);
    const c = depth < 2 ? "#3FA052" : [LOOM_GREEN, "#5AC8FF", LOOM_GOLD][id % 3];
    branches.push(
      <g key={`${depth}-${id}`}>
        <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} stroke={c} strokeWidth={w * 2.2} opacity={0.18} fill="none" strokeLinecap="round" />
        <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" />
        {depth >= 5 && kd > 0.8 && <circle cx={x1} cy={y1} r={8 + 3 * Math.sin(t * 4 + id)} fill="#FFF6C0" opacity={0.9} />}
      </g>,
    );
    if (kd < 1) return;
    grow(x1, y1, ang - 24 - (id % 3) * 4, len * 0.74, depth + 1, id * 2 + 1);
    grow(x1, y1, ang + 22 + (id % 2) * 6, len * 0.72, depth + 1, id * 2 + 2);
  };
  grow(0, 0, 0, 300, 0, 0);
  return <g transform={`translate(${x} ${base}) scale(${s})`}>{branches}</g>;
};

/** deep space with stars, for the tree */
export const StarSpace: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #143028, #05080C 70%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 1080} cy={rnd(i, 2) * 1920} r={1 + rnd(i, 3) * 3} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * (0.5 + rnd(i)) + i))} />)}
    </svg>
  </AbsoluteFill>
);
