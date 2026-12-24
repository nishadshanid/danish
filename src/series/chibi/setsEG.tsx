import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";

/* Endgame sets. Ground line GY. */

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

/** inside the drifting Benatar: dark cockpit, big window to space */
export const Cockpit: React.FC<{ t: number; glow?: number }> = ({ t, glow = 0 }) => (
  <AbsoluteFill style={{ background: "#1A1C24" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d="M60,380 L1020,380 L960,1080 L120,1080 Z" fill="#0D0B1E" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={100 + rnd(i, 61) * 880} cy={400 + rnd(i, 62) * 660} r={1.5 + rnd(i, 63) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t + i))} />)}
      {glow > 0 && <circle cx={540} cy={700} r={120 + glow * 500} fill="#FFD27A" opacity={0.85 * glow} />}
      {glow > 0 && <circle cx={540} cy={700} r={60 + glow * 200} fill="#FFF6D8" opacity={glow} />}
      <rect x={0} y={GY - 260} width={1080} height={260} fill="#2A2D38" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={120 + i * 92} cy={GY - 200} r={10} fill={i % 3 ? "#3A3E4A" : Math.sin(t * 3 + i) > 0 ? "#FF5B5B" : "#5A2A30"} />)}
    </svg>
    <Ground c="#22242E" />
  </AbsoluteFill>
);

/** Avengers compound lawn (ruined = rubble + smoke + fires) */
export const Compound: React.FC<{ t: number; ruined?: number }> = ({ t, ruined = 0 }) => (
  <AbsoluteFill>
    <PaintSky top={ruined ? "#5A4A5E" : "#7FB2E0"} mid={ruined ? "#9A7A6E" : "#CFE6F5"} low={ruined ? "#D9A06E" : "#F0EAD0"} t={t} seed={21} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {ruined < 0.5 ? (
        <g>
          <rect x={80} y={GY - 360} width={920} height={360} fill="#EDEFF2" stroke={INK} strokeWidth={6} />
          <rect x={80} y={GY - 380} width={920} height={30} fill="#C9CED6" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={120 + i * 110} y={GY - 300} width={80} height={120} fill="#9CC3E8" stroke={INK} strokeWidth={4} />)}
          <text x={540} y={GY - 120} textAnchor="middle" fontFamily="Bebas Neue" fontSize={110} fill="#C8303A" stroke={INK} strokeWidth={3}>A</text>
        </g>
      ) : (
        <g>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${i * 130 - 40},${GY} L${i * 130},${GY - 80 - rnd(i, 71) * 200} L${i * 130 + 70},${GY - 60 - rnd(i, 72) * 160} L${i * 130 + 120},${GY} Z`} fill="#8E8A86" stroke={INK} strokeWidth={5} />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse key={`s${i}`} cx={150 + i * 200} cy={GY - 300 - ((t * 40 + i * 70) % 300)} rx={70} ry={40} fill="#5A5050" opacity={0.35} />
          ))}
          {[200, 620, 900].map((x, i) => <path key={`f${i}`} d={`M${x - 26},${GY} Q${x},${GY - 90 - Math.sin(t * 10 + i) * 12} ${x + 26},${GY} Z`} fill="#FFB33B" stroke={INK} strokeWidth={4} />)}
        </g>
      )}
    </svg>
    <Ground c={ruined ? "#8A7A64" : "#8DB26A"} line={ruined ? "#7A6A56" : "#7DA05C"} />
  </AbsoluteFill>
);

/** New Asgard: a grey coast with a shack and a big TV glow */
export const NewAsgard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#7D8FA8" mid="#B9C6D4" low="#D9DFE6" t={t} seed={24} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={GY - 260} width={1080} height={120} fill="#5E7A94" />
      <rect x={60} y={GY - 420} width={960} height={420} fill="#8E6E52" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={60 + i * 120} y1={GY - 420} x2={60 + i * 120} y2={GY} stroke="#6E5440" strokeWidth={4} />)}
      <rect x={640} y={GY - 340} width={300} height={180} rx={10} fill="#2A2D38" stroke={INK} strokeWidth={6} />
      <rect x={656} y={GY - 326} width={268} height={152} fill={Math.sin(t * 9) > 0 ? "#6BC8FF" : "#7FE38A"} opacity={0.8} />
      {[160, 260, 360].map((x, i) => <rect key={i} x={x} y={GY - 120} width={34} height={60} rx={8} fill="#C9A04A" stroke={INK} strokeWidth={4} transform={`rotate(${(i - 1) * 20} ${x + 17} ${GY - 60})`} />)}
    </svg>
    <Ground c="#6E5A48" line="#5E4C3C" />
  </AbsoluteFill>
);

/** quantum realm tunnel */
export const Quantum: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0A0618", overflow: "hidden" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 14 }, (_, i) => {
        const k = ((t * 0.8 + i / 14) % 1);
        return <ellipse key={i} cx={540} cy={900} rx={40 + k * 900} ry={30 + k * 700} fill="none" stroke={["#FF5BD6", "#5BC8FF", "#FFD25B", "#9B5BFF"][i % 4]} strokeWidth={4 + k * 20} opacity={k} />;
      })}
    </svg>
  </AbsoluteFill>
);

/** NY 2012 stairwell/corridor */
export const Corridor: React.FC<{ t: number }> = () => (
  <AbsoluteFill style={{ background: "#7A8496" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={420} width={1080} height={GY - 420} fill="#9AA4B4" />
      {[160, 540, 920].map((x, i) => <rect key={i} x={x - 90} y={GY - 360} width={180} height={360} fill="#5E6A7C" stroke={INK} strokeWidth={6} />)}
      <rect x={0} y={GY - 40} width={1080} height={40} fill="#5E6A7C" />
      <text x={540} y={560} textAnchor="middle" fontFamily="Bebas Neue" fontSize={90} fill="#5E6A7C">2012</text>
    </svg>
    <Ground c="#B9BEC8" line="#A9AEB8" />
  </AbsoluteFill>
);

/** Asgard palace (gold) */
export const AsgardHall: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#F2D088 0%,#E0A84A 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect x={40 + i * 190} y={420} width={70} height={GY - 420} fill="#F6DE9E" stroke={INK} strokeWidth={5} />
          <rect x={30 + i * 190} y={400} width={90} height={30} fill="#D9A93A" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <circle cx={540} cy={700 + Math.sin(t) * 6} r={90} fill="#FFF3C8" opacity={0.5} />
    </svg>
    <Ground c="#D9A93A" line="#C8982E" />
  </AbsoluteFill>
);

/** Morag: purple cave temple */
export const Morag: React.FC<{ t: number }> = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#2A1E3E 0%,#5A3E7A 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M140,${GY} L140,620 Q540,360 940,620 L940,${GY} Z`} fill="#3A2A52" stroke={INK} strokeWidth={8} />
      <path d={`M300,${GY} L300,760 Q540,600 780,760 L780,${GY} Z`} fill="#1E1630" stroke={INK} strokeWidth={6} />
    </svg>
    <Ground c="#4A3A5E" line="#3E3050" />
  </AbsoluteFill>
);

/** the final battlefield: ruined compound crater */
export const Battlefield: React.FC<{ t: number; dark?: number }> = ({ t, dark = 0 }) => (
  <AbsoluteFill>
    <Compound t={t} ruined={1} />
    {dark > 0 && <AbsoluteFill style={{ background: `rgba(30,20,40,${dark})` }} />}
  </AbsoluteFill>
);

/** lake at golden hour, a wooden dock */
export const Lake: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#F2B07A 0%,#FFE0B0 55%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M-40,${GY - 260} Q300,${GY - 380} 640,${GY - 280} T1120,${GY - 300} L1120,${GY - 200} L-40,${GY - 200} Z`} fill="#6E8E6A" stroke={INK} strokeWidth={5} />
      <rect x={0} y={GY - 200} width={1080} height={200} fill="#7AAAD0" />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={((i * 220 + t * 30) % 1300) - 100} y1={GY - 150 + (i % 3) * 40} x2={((i * 220 + t * 30) % 1300) - 20} y2={GY - 150 + (i % 3) * 40} stroke="#fff" strokeWidth={4} opacity={0.6} />)}
    </svg>
    <Ground c="#9A7A56" line="#8A6A48" />
  </AbsoluteFill>
);
