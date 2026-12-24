import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";

/* Multiverse of Madness sets (flat 2D + light parallax). Ground line GY. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const W = 1080, H = 1920;
export const S: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
export const Floor: React.FC<{ c: string; line?: string; y?: number }> = ({ c, line, y = GY }) => (
  <S>
    <rect x={0} y={y} width={W} height={H - y} fill={c} />
    {line && Array.from({ length: 12 }, (_, i) => <line key={i} x1={540 + (i * 120 - 660) * 0.35} y1={y} x2={(i * 120 - 660) * 1.6 + 540} y2={H} stroke={line} strokeWidth={4} />)}
    <line x1={0} y1={y} x2={W} y2={y} stroke={INK} strokeWidth={5} />
  </S>
);
const Stars: React.FC<{ t: number; n?: number; seed?: number }> = ({ t, n = 70, seed = 1 }) => (
  <S>
    {Array.from({ length: n }, (_, i) => <circle key={i} cx={rnd(i, seed) * W} cy={rnd(i, seed + 1) * H * 0.75} r={1.5 + rnd(i, seed + 2) * 3} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
  </S>
);
const City: React.FC<{ base: number; seed: number; c: string; h0: number; cam?: number; win?: string; lit?: number }> = ({ base, seed, c, h0, cam = 0, win = "#FFE3A3", lit = 0.5 }) => {
  const out: React.ReactNode[] = [];
  let x = -140 - (cam % 300);
  let i = Math.floor(cam / 300) * 7;
  while (x < 1220) {
    const w = 90 + rnd(i, seed) * 110, h = h0 * (0.55 + rnd(i, seed + 1) * 0.9);
    out.push(
      <g key={i}>
        <rect x={x} y={base - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={3} />
        {Array.from({ length: Math.floor(h / 46) }, (_, r) => Array.from({ length: Math.floor(w / 34) }, (_, q) => rnd(i * 31 + r * 7 + q, seed) < lit && <rect key={`${r}${q}`} x={x + 10 + q * 34} y={base - h + 16 + r * 46} width={16} height={22} fill={win} />))}
      </g>,
    );
    x += w + 6;
    i++;
  }
  return <>{out}</>;
};

/** the dream: purple space, floating stone steps */
export const DreamSpace: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #7A3AAA, #2A0E4A 60%, #0E0620)" }}>
    <Stars t={t} seed={3} />
    <S>
      {Array.from({ length: 7 }, (_, i) => {
        const x = ((i * 190 - cam * 0.5) % 1400 + 1400) % 1400 - 160;
        const y = 500 + (i % 3) * 230 + Math.sin(t * 1.2 + i) * 16;
        return <g key={i}><rect x={x} y={y} width={170} height={40} rx={8} fill="#6A5A8A" stroke={INK} strokeWidth={5} /><path d={`M${x + 20},${y + 40} l40,60 l40,-60`} fill="#4A3A6A" stroke={INK} strokeWidth={4} /></g>;
      })}
      <path d={`M0,${GY} Q540,${GY - 60} 1080,${GY}`} fill="none" stroke="#B88AE8" strokeWidth={4} opacity={0.5} />
    </S>
    <Floor c="#3A2A5A" line="#4A3A6A" />
  </AbsoluteFill>
);

/** wedding hall: cream wall, flower arch, string lights */
export const Wedding: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#F4E8D8, #E8D8C2)" }}>
    <S>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={40 + i * 180} y={300} width={110} height={560} rx={55} fill="#D8C4A8" stroke={INK} strokeWidth={5} />)}
      <path d="M0,240 Q270,330 540,240 Q810,330 1080,240" fill="none" stroke={INK} strokeWidth={3} />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={30 + i * 68} cy={262 + Math.sin(i * 0.8) * 22} r={9} fill="#FFE29A" opacity={0.7 + 0.3 * Math.sin(t * 3 + i)} />)}
      <path d="M300,1360 L300,700 Q540,460 780,700 L780,1360" fill="none" stroke="#8AAA6A" strokeWidth={34} />
      {Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI + (i / 13) * Math.PI;
        return <circle key={i} cx={540 + Math.cos(a) * 240} cy={720 + Math.sin(a) * 240} r={22} fill={["#F2A0B0", "#FAF6EE", "#F2C8D8"][i % 3]} stroke={INK} strokeWidth={3} />;
      })}
    </S>
    <Floor c="#C8A880" line="#B8986E" />
  </AbsoluteFill>
);

/** a New York street (day), optional panic tint */
export const Street: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#6AA8E0" mid="#A8D0F0" low="#E8F0F8" t={t} cam={cam} seed={6} />
    <S>
      <City base={1180} seed={13} c="#A8B0C8" h0={560} cam={cam * 0.3} win="#D8E4F2" />
      <City base={1300} seed={17} c="#C8B8A0" h0={380} cam={cam * 0.6} win="#E8EEF4" />
    </S>
    <Floor c="#8A8A94" line="#9A9AA4" />
  </AbsoluteFill>
);

/** Wanda's orchard: warm sunset, apple trees, a farmhouse */
export const Orchard: React.FC<{ t: number; red?: number }> = ({ t, red = 0 }) => (
  <AbsoluteFill>
    <PaintSky top={red > 0.5 ? "#5A0E1E" : "#E89A5A"} mid={red > 0.5 ? "#8A1E2E" : "#F2C88A"} low={red > 0.5 ? "#C8504A" : "#F8E8C8"} t={t} seed={9} n={5} />
    <S>
      <rect x={720} y={980} width={260} height={200} fill="#D8C8A8" stroke={INK} strokeWidth={6} />
      <path d="M700,990 L850,860 L1000,990 Z" fill="#8A4A3A" stroke={INK} strokeWidth={6} />
      {[90, 330, 560].map((x, i) => (
        <g key={i}>
          <rect x={x - 16} y={1060} width={32} height={300} fill="#6A4A2E" stroke={INK} strokeWidth={5} />
          <circle cx={x} cy={1000} r={130} fill="#4E8A3A" stroke={INK} strokeWidth={6} />
          {[[-60, -30], [40, -60], [70, 30], [-20, 50], [-80, 40]].map(([ax, ay], j) => <circle key={j} cx={x + ax} cy={1000 + ay} r={14} fill="#D8303A" stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
    </S>
    <Floor c="#7AA05A" line="#6A904A" />
  </AbsoluteFill>
);

/** Earth-838 city: same-but-different (green-teal towers, floating trains) */
export const City838: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#2A8A8A" mid="#8AD8C8" low="#F2F0D8" t={t} cam={cam} seed={12} />
    <S>
      <City base={1180} seed={21} c="#5AA8A0" h0={600} cam={cam * 0.3} win="#F2E8A8" />
      <City base={1300} seed={23} c="#D8A86A" h0={400} cam={cam * 0.6} win="#FFF4D0" />
      {[0, 1].map((k) => <g key={k} transform={`translate(${((t * 120 + k * 600) % 1600) - 300} ${560 + k * 160})`}><rect width={260} height={50} rx={25} fill="#F2F2F2" stroke={INK} strokeWidth={5} />{[30, 90, 150, 210].map((x) => <rect key={x} x={x} y={12} width={34} height={20} rx={5} fill="#7AC8F2" />)}</g>)}
    </S>
    <Floor c="#C8C0A8" line="#B8B098" />
  </AbsoluteFill>
);

/** Illuminati hall: marble, tall columns, a round table glow */
export const Hall: React.FC<{ t: number; dark?: number }> = ({ t, dark = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#E8E4DA, #C8C0B0)" }}>
    <S>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={30 + i * 190} y={200} width={90} height={GY - 200} fill="#F4F0E8" stroke={INK} strokeWidth={5} />)}
      <rect x={0} y={170} width={W} height={50} fill="#D8D0C0" stroke={INK} strokeWidth={5} />
      <circle cx={540} cy={560} r={130 + 6 * Math.sin(t * 2)} fill="#7AD8FF" opacity={0.18} />
      <circle cx={540} cy={560} r={90} fill="none" stroke="#5AA8C8" strokeWidth={8} />
    </S>
    <Floor c="#B8B0A0" line="#A8A090" />
    {dark > 0 && <AbsoluteFill style={{ background: `rgba(60,0,16,${0.45 * dark})` }} />}
  </AbsoluteFill>
);

/** graveyard at night, fog */
export const Graveyard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#0E1424, #26304A 60%, #3A4460)" }}>
    <Stars t={t} seed={8} n={40} />
    <S>
      <circle cx={820} cy={330} r={80} fill="#F2EED8" opacity={0.9} />
      <path d="M100,1220 l60,-200 l30,140 l40,-260 l50,320 Z" fill="#1A1E2E" />
      {[[140, 0.9], [380, 1.1], [900, 1]].map(([x, k], i) => (
        <g key={i} transform={`translate(${x} ${GY}) scale(${k})`}>
          <path d="M-50,0 L-50,-140 Q0,-200 50,-140 L50,0 Z" fill="#6A7088" stroke={INK} strokeWidth={6} />
          <path d="M-14,-120 l28,0 M0,-140 l0,50" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={((i * 260 + t * 30) % 1400) - 160} cy={GY - 20} rx={220} ry={40} fill="#C8D0E8" opacity={0.18} />)}
    </S>
    <Floor c="#2A3240" line="#323A4A" />
  </AbsoluteFill>
);

/** Wundagore mountain: dark rock, a throne, red sky */
export const Wundagore: React.FC<{ t: number; collapse?: number }> = ({ t, collapse = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#1A0610, #4A0E1E 55%, #7A2A2A)" }}>
    <S>
      <path d={`M-100,${GY} L200,500 L380,760 L560,300 L780,700 L940,520 L1200,${GY} Z`} fill="#2A1A22" stroke={INK} strokeWidth={6} transform={`translate(0 ${collapse * 260})`} />
      <g transform={`translate(540 ${1000 + collapse * 400})`}>
        <path d="M-120,300 L-120,-80 L-60,-160 L0,-100 L60,-160 L120,-80 L120,300 Z" fill="#3A2A30" stroke={INK} strokeWidth={6} />
        <path d="M-60,-40 L0,-90 L60,-40" fill="none" stroke="#8A3A4A" strokeWidth={6} />
      </g>
      {collapse > 0 && Array.from({ length: 14 }, (_, i) => {
        const x = rnd(i, 3) * W, y = -100 + ((t * 600 + rnd(i, 4) * 1600) % 1600);
        return <rect key={i} x={x} y={y} width={40 + rnd(i, 5) * 60} height={30 + rnd(i, 6) * 40} fill="#3A2A30" stroke={INK} strokeWidth={4} transform={`rotate(${i * 30 + t * 90} ${x} ${y})`} />;
      })}
    </S>
    <Floor c="#24141A" line="#341E24" />
  </AbsoluteFill>
);

/** Kamar-Taj courtyard: warm stone, tiled roof, banners */
export const KamarTaj: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#8AC0E8" mid="#C8E0F0" low="#F8F0E0" t={t} seed={14} n={5} />
    <S>
      <rect x={60} y={760} width={960} height={600} fill="#C89A6A" stroke={INK} strokeWidth={6} />
      <path d="M20,780 L540,560 L1060,780 Z" fill="#7A3A2A" stroke={INK} strokeWidth={6} />
      {[200, 440, 640, 880].map((x) => <rect key={x} x={x - 40} y={900} width={80} height={460} rx={40} fill="#5A3A28" stroke={INK} strokeWidth={5} />)}
      {[300, 780].map((x, i) => <path key={i} d={`M${x - 40},820 L${x + 40},820 L${x + 40},${1060 + Math.sin(t * 2 + i) * 8} L${x},${1030 + Math.sin(t * 2 + i) * 8} L${x - 40},${1060 + Math.sin(t * 2 + i) * 8} Z`} fill="#E8A02A" stroke={INK} strokeWidth={4} />)}
      <circle cx={540} cy={700} r={46} fill="none" stroke="#FFA53A" strokeWidth={6} />
    </S>
    <Floor c="#D8B888" line="#C8A878" />
  </AbsoluteFill>
);

/** violet portal dimension (Clea) */
export const DarkDim: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #4A1E6A, #1A0A2A 65%, #08040E)" }}>
    <Stars t={t} seed={19} n={60} />
    <Floor c="#1E1230" line="#2A1A3E" />
  </AbsoluteFill>
);
