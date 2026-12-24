import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";

/* Infinity War sets + effects. Ground line GY like the other sets. */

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

/** wrecked Asgardian refugee ship: dark hull, fires, floating debris */
export const ShipWreck: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#14121E 0%,#2A2436 60%,#3A2E3A 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${i * 200 - 40},${GY} L${i * 200 + 20},${380 + (i % 2) * 80} L${i * 200 + 90},${380 + (i % 2) * 80} L${i * 200 + 150},${GY} Z`} fill="#3A3346" stroke={INK} strokeWidth={5} />
      ))}
      {[180, 560, 900].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={GY - 10} rx={70} ry={20} fill="#FF7A2E" opacity={0.35} />
          <path d={`M${x - 30},${GY} Q${x - 20 + Math.sin(t * 9 + i) * 8},${GY - 90} ${x},${GY - 120 - Math.sin(t * 11 + i) * 14} Q${x + 20},${GY - 70} ${x + 30},${GY} Z`} fill="#FFB33B" stroke={INK} strokeWidth={4} />
          <path d={`M${x - 14},${GY} Q${x},${GY - 60 - Math.sin(t * 13 + i) * 10} ${x + 14},${GY} Z`} fill="#FFE27A" />
        </g>
      ))}
    </svg>
    <Ground c="#2E2836" line="#26212E" />
  </AbsoluteFill>
);

/** Sanctum Sanctorum: wood panels, the round window */
export const Sanctum: React.FC<{ t: number; hole?: number }> = ({ hole = 0 }) => (
  <AbsoluteFill style={{ background: "#5A3A2A" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 140} y={380} width={130} height={GY - 380} fill="#6E4A34" stroke="#4A2E20" strokeWidth={4} />)}
      <circle cx={540} cy={640} r={190} fill="#BFE3F7" stroke={INK} strokeWidth={10} />
      {[0, 45, 90, 135].map((a) => <line key={a} x1={540} y1={450} x2={540} y2={830} stroke="#4A2E20" strokeWidth={10} transform={`rotate(${a} 540 640)`} />)}
      <circle cx={540} cy={640} r={70} fill="none" stroke="#4A2E20" strokeWidth={10} />
      {hole > 0 && <path d={`M${540 - 120 * hole},${400} L${540},${380 + 160 * hole} L${540 + 120 * hole},${400} Z`} fill="#2A1A12" />}
      <rect x={0} y={GY - 40} width={1080} height={40} fill="#4A2E20" />
    </svg>
    <Ground c="#7A5236" line="#6A4630" />
  </AbsoluteFill>
);

/** New York street, golden afternoon */
export const NycStreet: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#6FA8DA" mid="#BFDCF2" low="#FFE1B0" t={t} seed={12} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 8 }, (_, i) => {
        const w = 150 + rnd(i, 3) * 80, h = 500 + rnd(i, 4) * 500, x = i * 145 - 60;
        return (
          <g key={i}>
            <rect x={x} y={GY - h} width={w} height={h} fill={i % 2 ? "#C79A7E" : "#A8B4C8"} stroke={INK} strokeWidth={4} />
            {Array.from({ length: Math.floor(h / 80) }, (_, r) => <rect key={r} x={x + 20} y={GY - h + 30 + r * 80} width={w - 40} height={30} fill="#FFE9B8" opacity={0.7} />)}
          </g>
        );
      })}
    </svg>
    <Ground c="#8C8F9A" line="#7A7D88" />
  </AbsoluteFill>
);

/** Vormir: dark violet sky, a stone pillar, a cliff edge on the right */
export const Vormir: React.FC<{ t: number; flash?: number }> = ({ t, flash = 0 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #6A4A7A 0%, #241A33 70%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={((i * 220 + t * 20) % 1400) - 160} cy={300 + i * 70} rx={200} ry={30} fill="#8A6A9A" opacity={0.25} />)}
      <path d={`M120,${GY} L170,520 L260,500 L300,${GY} Z`} fill="#3A3048" stroke={INK} strokeWidth={6} />
      <path d={`M780,${GY} L760,700 L840,640 L900,700 L880,${GY} Z`} fill="#3A3048" stroke={INK} strokeWidth={6} />
      <path d={`M0,${GY} L760,${GY} L800,${GY + 70} L760,1920 L0,1920 Z`} fill="#4A3E58" stroke={INK} strokeWidth={6} />
      <rect x={800} y={GY + 20} width={300} height={600} fill="#120E1A" />
    </svg>
    {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,150,60,${flash})`, mixBlendMode: "screen" }} />}
  </AbsoluteFill>
);

/** Titan: orange haze, broken rings floating */
export const Titan: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#B8643A 0%,#E8A060 55%,#F2C48A 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <ellipse cx={540} cy={560} rx={620} ry={110} fill="none" stroke="#7A3E24" strokeWidth={18} opacity={0.6} transform={`rotate(-12 540 560)`} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${i * 170 - 40},${GY} L${i * 170 - 10},${GY - 200 - rnd(i, 7) * 300} L${i * 170 + 80},${GY - 160 - rnd(i, 8) * 240} L${i * 170 + 120},${GY} Z`} fill="#8E4A2C" stroke={INK} strokeWidth={5} />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={`r${i}`} x={100 + i * 200} y={360 + Math.sin(t * 1.2 + i) * 16 + (i % 2) * 120} width={50} height={30} rx={6} fill="#7A3E24" stroke={INK} strokeWidth={4} transform={`rotate(${i * 30 + t * 8} ${125 + i * 200} ${375 + (i % 2) * 120})`} />
      ))}
    </svg>
    <Ground c="#A85A34" line="#924C2A" />
  </AbsoluteFill>
);

/** Wakanda: green plains, mountains, the shimmering dome edge */
export const Wakanda: React.FC<{ t: number; dome?: number }> = ({ t, dome = 1 }) => (
  <AbsoluteFill>
    <PaintSky top="#5E8FC8" mid="#AFD3EA" low="#F4E3B0" t={t} seed={15} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M-50,${GY - 80} L180,${GY - 420} L360,${GY - 160} L560,${GY - 480} L760,${GY - 180} L960,${GY - 380} L1130,${GY - 80} Z`} fill="#5E7A5A" stroke={INK} strokeWidth={5} />
      <rect x={0} y={GY - 90} width={1080} height={100} fill="#7AA05A" />
      {dome > 0 && <path d={`M-100,${GY + 40} Q540,${GY - 900} 1180,${GY + 40}`} fill="none" stroke="#9BE6FF" strokeWidth={10} opacity={0.35 * dome + 0.1 * Math.sin(t * 5)} />}
    </svg>
    <Ground c="#8DB26A" line="#7DA05C" />
  </AbsoluteFill>
);

/** farm at sunrise */
export const Farm: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#F2A66B 0%,#FFD49A 50%,#FFF0C8 75%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={760} cy={GY - 120 - t * 10} r={110} fill="#FFF3B0" stroke="#F2B634" strokeWidth={6} />
      <path d={`M-50,${GY - 40} Q300,${GY - 200} 700,${GY - 80} T1150,${GY - 60} L1150,${GY + 20} L-50,${GY + 20} Z`} fill="#9AB86A" stroke={INK} strokeWidth={5} />
      <g>
        <rect x={130} y={GY - 230} width={260} height={210} fill="#8E5A34" stroke={INK} strokeWidth={6} />
        <path d={`M100,${GY - 220} L260,${GY - 340} L420,${GY - 220} Z`} fill="#6E4428" stroke={INK} strokeWidth={6} />
        <rect x={230} y={GY - 140} width={60} height={120} fill="#4A2E20" stroke={INK} strokeWidth={4} />
      </g>
    </svg>
    <Ground c="#B8CC7A" line="#A8BC6A" />
  </AbsoluteFill>
);

/** Rainbow Bifrost column */
export const Bifrost: React.FC<{ x: number; k: number }> = ({ x, k }) =>
  k <= 0 ? null : (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x - 110, top: -200, width: 220, height: GY + 400, opacity: k, background: "linear-gradient(90deg,#FF6B6B,#FFD43B,#6BE36B,#6BC8FF,#B36BFF)", filter: "blur(6px)", borderRadius: 60 }} />
      <div style={{ position: "absolute", left: x - 40, top: -200, width: 80, height: GY + 400, opacity: k, background: "#fff", filter: "blur(10px)" }} />
    </AbsoluteFill>
  );

/** Dust-away: hides the wrapped actor from top to bottom between `at` and `at+len`, with flakes blowing right */
export const Dusting: React.FC<{ t: number; at: number; len?: number; x: number; top: number; bottom: number; children: React.ReactNode; color?: string }> = ({ t, at, len = 1.6, x, top, bottom, children, color = "#6E5A4A" }) => {
  const p = Math.max(0, Math.min(1, (t - at) / len));
  const edge = top + (bottom - top + 60) * p;
  const mask = p <= 0 ? undefined : `linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${edge - 40}px, #000 ${edge + 20}px)`;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: mask, maskImage: mask }}>{p < 1 ? children : null}</div>
      {p > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
          {Array.from({ length: 46 }, (_, i) => {
            const born = rnd(i, 1) * 0.9;
            const life = (p - born) / 0.6 + (t - at - len > 0 ? (t - at - len) * 0.6 : 0);
            if (life <= 0 || life > 1.6) return null;
            const y0 = top + (bottom - top) * born;
            const fx = x + (rnd(i, 2) - 0.5) * 120 + life * (120 + rnd(i, 3) * 260);
            const fy = y0 - life * (40 + rnd(i, 4) * 120);
            const sz = 6 + rnd(i, 5) * 10;
            return <rect key={i} x={fx} y={fy} width={sz} height={sz} fill={color} opacity={Math.max(0, 1 - life / 1.6)} transform={`rotate(${life * 200} ${fx} ${fy})`} />;
          })}
        </svg>
      )}
    </>
  );
};
