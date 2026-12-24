import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";
import { Floor, S } from "./setsMoM";

/* Thunderbolts* sets (flat 2D + light parallax). Ground line GY. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const W = 1080;
const Blocks: React.FC<{ base: number; seed: number; c: string; h0: number; cam?: number; win?: string; lit?: number }> = ({ base, seed, c, h0, cam = 0, win = "#FFE3A3", lit = 0.5 }) => {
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

/** rooftop over a city at dusk */
export const Roof: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#3A3A6A" mid="#C86A5A" low="#F2B87A" t={t} cam={cam} seed={22} n={6} />
    <S>
      <Blocks base={1360} seed={31} c="#4A4A6A" h0={700} cam={cam * 0.3} win="#FFD27A" lit={0.4} />
    </S>
    <Floor c="#5A5A66" line="#6A6A76" />
  </AbsoluteFill>
);

/** Valentina's office: dark wall, big window, desk */
export const Office: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#2A2A34" }}>
    <S>
      <rect x={120} y={300} width={840} height={700} fill="#4A6A9A" stroke={INK} strokeWidth={8} />
      <Blocks base={1000} seed={41} c="#3A4A6A" h0={420} win="#A8C8E8" lit={0.4} />
      <rect x={120} y={300} width={840} height={700} fill="none" stroke={INK} strokeWidth={8} />
      <line x1={540} y1={300} x2={540} y2={1000} stroke={INK} strokeWidth={8} />
      <rect x={0} y={1000} width={W} height={360} fill="#22222A" />
      <rect x={560} y={1150} width={460} height={40} fill="#5A3A2A" stroke={INK} strokeWidth={5} />
      <rect x={600} y={1190} width={30} height={170} fill="#4A2E20" stroke={INK} strokeWidth={4} />
      <rect x={950} y={1190} width={30} height={170} fill="#4A2E20" stroke={INK} strokeWidth={4} />
      <circle cx={700} cy={1130} r={14 + Math.sin(t * 3)} fill="#E8E2D2" stroke={INK} strokeWidth={3} />
    </S>
    <Floor c="#1E1E26" line="#2A2A34" />
  </AbsoluteFill>
);

/** secret facility: concrete, a huge vault door, red warning light */
export const Vault: React.FC<{ t: number; open?: number }> = ({ t, open = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#5A5E66, #3A3E46)" }}>
    <S>
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={i * 150} y1={0} x2={i * 150} y2={GY} stroke="#4A4E56" strokeWidth={6} />)}
      <circle cx={540} cy={820} r={330} fill="#2A2E36" stroke={INK} strokeWidth={8} />
      <g transform={`translate(${540 + open * 380} 820) rotate(${open * 120})`}>
        <circle r={300} fill="#8A929E" stroke={INK} strokeWidth={8} />
        <circle r={220} fill="none" stroke="#6A727E" strokeWidth={14} />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-14} y={-270} width={28} height={60} rx={8} fill="#6A727E" stroke={INK} strokeWidth={4} transform={`rotate(${i * 60})`} />)}
        <circle r={60} fill="#5A626E" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => <rect key={i} x={-90} y={-6} width={180} height={12} rx={6} fill="#4A525E" transform={`rotate(${i * 60})`} />)}
      </g>
      <circle cx={900} cy={360} r={30} fill="#E5333B" opacity={0.5 + 0.5 * Math.sin(t * 8)} stroke={INK} strokeWidth={4} />
      <rect x={60} y={340} width={300} height={70} rx={8} fill="#F2C83A" stroke={INK} strokeWidth={5} />
      <text x={210} y={390} fontFamily="Bebas Neue" fontSize={50} textAnchor="middle" fill={INK}>⚠ O.X.E. ONLY</text>
    </S>
    <Floor c="#4A4E56" line="#565A62" />
  </AbsoluteFill>
);

/** desert highway, scrolling */
export const Desert: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#6AB0E8" mid="#C8E0F0" low="#F8E8C8" t={t} cam={cam} seed={24} n={4} />
    <S>
      {Array.from({ length: 6 }, (_, i) => {
        const x = ((i * 300 - cam * 0.3) % 1800 + 1800) % 1800 - 300;
        return <path key={i} d={`M${x},1120 L${x + 160},900 L${x + 320},1120 Z`} fill="#C8885A" stroke={INK} strokeWidth={4} />;
      })}
      <rect x={0} y={1120} width={W} height={GY - 1120} fill="#E8C88A" />
      {Array.from({ length: 6 }, (_, i) => {
        const x = ((i * 260 - cam * 0.7) % 1560 + 1560) % 1560 - 200;
        return <g key={i} transform={`translate(${x} 1250)`}><rect x={-16} y={-110} width={32} height={110} rx={16} fill="#4E8A4A" stroke={INK} strokeWidth={4} /><rect x={-56} y={-80} width={24} height={50} rx={12} fill="#4E8A4A" stroke={INK} strokeWidth={4} /><rect x={32} y={-96} width={24} height={50} rx={12} fill="#4E8A4A" stroke={INK} strokeWidth={4} /></g>;
      })}
    </S>
    <S>
      <rect x={0} y={GY} width={W} height={560} fill="#4A4A52" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={((i * 220 - cam) % 2200 + 2200) % 2200 - 200} y={GY + 150} width={120} height={16} fill="#F2E8A0" />)}
      <line x1={0} y1={GY} x2={W} y2={GY} stroke={INK} strokeWidth={5} />
    </S>
  </AbsoluteFill>
);

/** New York with a darkness level 0..1 (black clouds, shadow) */
export const DarkCity: React.FC<{ t: number; dark?: number; cam?: number }> = ({ t, dark = 0, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#6AA8E0" mid="#A8D0F0" low="#E8F0F8" t={t} cam={cam} seed={26} />
    <S>
      <Blocks base={1180} seed={33} c="#A8B0C8" h0={600} cam={cam * 0.3} win="#D8E4F2" />
      <Blocks base={1300} seed={37} c="#C8B8A0" h0={380} cam={cam * 0.6} win="#E8EEF4" />
    </S>
    <Floor c="#8A8A94" line="#9A9AA4" />
    {dark > 0 && (
      <AbsoluteFill style={{ background: `rgba(10,10,18,${0.7 * dark})` }}>
        <S>
          {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={((i * 170 + t * 20) % 1300) - 100} cy={200 + (i % 3) * 120} rx={260 * dark} ry={110 * dark} fill="#0A0A10" opacity={0.85} />)}
        </S>
      </AbsoluteFill>
    )}
  </AbsoluteFill>
);

/** inside Bob's mind: black space with floating doors (memory rooms) */
export const MindSpace: React.FC<{ t: number; light?: number }> = ({ t, light = 0 }) => (
  <AbsoluteFill style={{ background: light > 0 ? `radial-gradient(circle at 50% 40%, rgba(255,230,160,${light}), #0E0E18 ${40 + 40 * light}%)` : "#0E0E18" }}>
    <S>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 90 + (i * 157) % 900, y = 300 + (i * 211) % 700 + Math.sin(t + i) * 14;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3 - 1) * 10})`} opacity={0.75}>
            <rect x={-40} y={-70} width={80} height={140} fill="#3A3A50" stroke="#8A8AA8" strokeWidth={4} />
            <circle cx={26} cy={0} r={5} fill="#C8C8E0" />
            <rect x={-30} y={-60} width={60} height={50} fill={i % 2 ? "#5A4A6A" : "#4A5A6A"} />
          </g>
        );
      })}
    </S>
    <Floor c="#14141E" line="#1E1E2A" />
  </AbsoluteFill>
);

/** press stage: curtain, podium, flags */
export const Press: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#2A3A6A" }}>
    <S>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 92} y={0} width={60} height={GY} fill="#24345E" />)}
      <path d="M0,0 L1080,0 L1080,140 Q810,220 540,140 Q270,220 0,140 Z" fill="#8A1E2E" stroke={INK} strokeWidth={6} />
      {[200, 880].map((x) => <g key={x}><rect x={x - 4} y={520} width={8} height={GY - 520} fill="#8A8A8A" /><path d={`M${x + 4},530 q60,${20 + 10 * Math.sin(t * 3)} 120,0 l0,90 q-60,${20 + 10 * Math.sin(t * 3 + 1)} -120,0 Z`} fill="#F2F2F2" stroke={INK} strokeWidth={4} /></g>)}
    </S>
    <Floor c="#3A2A2A" line="#4A3434" />
  </AbsoluteFill>
);
