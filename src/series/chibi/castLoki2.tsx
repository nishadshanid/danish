import React from "react";
import { LOKI } from "./cast";
import { belt, GOLD, hairCap, horns, MOBIUS, ol, ol4, SK, suit, SYLVIE } from "./castLoki";
import { INK, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Loki season 2 chibi cast: our own designs on the shared rig (no actor likeness). */

const specs = (c: Ctx, col = INK) => {
  const sx = c.look * 7;
  return (
    <g>
      {[-1, 1].map((s) => <circle key={s} cx={c.hx + s * 25 + sx} cy={c.hy + 10} r={19} fill="rgba(220,240,255,0.18)" stroke={col} strokeWidth={4.5} />)}
      <path d={`M${c.hx - 6 + sx},${c.hy + 8} q6,-6 12,0`} stroke={col} strokeWidth={4} fill="none" />
    </g>
  );
};

/* ── God Loki (finale): dark-green robe, long cape, huge curved horns ── */
export const LOKI_GOD: Look = {
  ...LOKI,
  body: "#1E4A2E", arm: "#1E4A2E", fore: "#2A5E3A", hand: "#1F2A24", leg: "#183A24", boot: "#14201A",
  back: (c) => (
    <path d={`M${-c.tw / 2 - 6},${c.tTop + 2} Q${-c.tw / 2 - 70},${c.tBot + 120} ${-c.tw / 2 - 60},${c.tBot + 170} L${c.tw / 2 + 60},${c.tBot + 170} Q${c.tw / 2 + 70},${c.tBot + 120} ${c.tw / 2 + 6},${c.tTop + 2} Z`} fill="#0F3A22" {...ol} />
  ),
  headTop: (c) => horns(c, GOLD, 1.7),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 6},${c.tTop + 2} L0,${c.tTop + 46} L${c.tw / 2 - 6},${c.tTop + 2}`} fill="none" stroke={GOLD} strokeWidth={8} />
      <path d={`M0,${c.tTop + 46} L0,${c.tBot - 4}`} stroke={GOLD} strokeWidth={5} />
      {belt(c, "#2E2A1E", GOLD)}
    </>
  ),
};

/* ── OB (Ouroboros): TVA repairman, messy hair, round glasses, overalls ── */
export const OB: Look = {
  skin: SK.tan, body: "#B07A3A", arm: "#C8C0A8", fore: "#C8C0A8", hand: SK.tan, leg: "#B07A3A", boot: "#4A3424",
  brow: "#1A1410", scale: 0.92, headK: 1.05,
  headClip: (c) => (
    <>
      {hairCap(c, "#1A1410", -14)}
      {[-40, -18, 6, 30].map((x, i) => <path key={x} d={`M${c.hx + x},${c.hy - c.ry + 4} l${8 + (i % 2) * 6},-${22 + (i % 2) * 10} l10,${24}`} fill="#1A1410" />)}
    </>
  ),
  headTop: (c) => specs(c),
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 12} y={c.tTop + 10} width={c.tw - 24} height={44} rx={6} fill="#C08A48" {...ol4} />
      <rect x={-12} y={c.tTop + 20} width={24} height={16} rx={3} fill="#E8D8B0" {...ol4} />
      {[-1, 1].map((s) => <line key={s} x1={s * (c.tw / 2 - 16)} y1={c.tTop + 10} x2={s * (c.tw / 2 - 10)} y2={c.tTop - 2} stroke={INK} strokeWidth={6} />)}
    </>
  ),
};
/** OB on the branch: sci-fi author in a cosy sweater */
export const OB_AUTHOR: Look = {
  ...OB, body: "#7A4A8A", arm: "#7A4A8A", fore: "#7A4A8A", leg: "#3A3E4E",
  torso: (c) => (
    <>
      {[0, 1, 2].map((i) => <path key={i} d={`M${-c.tw / 2 + 8},${c.tTop + 24 + i * 22} q${c.tw / 4},10 ${c.tw / 2 - 8},0 q${c.tw / 4},-10 ${c.tw / 2 - 8},0`} stroke="#9A6AAA" strokeWidth={6} fill="none" />)}
      <path d={`M-22,${c.tTop} Q0,${c.tTop + 18} 22,${c.tTop}`} stroke={INK} strokeWidth={5} fill="#6A3A7A" />
    </>
  ),
};

/* ── Victor Timely: He Who Remains's face, 1890s suit, little moustache, nervous ── */
export const TIMELY: Look = {
  skin: SK.tan, body: "#5A4632", arm: "#5A4632", fore: "#5A4632", hand: SK.tan, leg: "#3E3022", boot: "#1E1612",
  brow: "#2A1E18",
  headClip: (c) => (
    <>
      {hairCap(c, "#2A1E18", -16)}
      {[-44, -20, 4, 28].map((x, i) => <circle key={x} cx={c.hx + x + 8} cy={c.hy - c.ry + 2 + (i % 2) * 5} r={14} fill="#2A1E18" />)}
    </>
  ),
  headTop: (c) => {
    const mx = c.hx + c.look * 8;
    return <path d={`M${mx - 22},${c.hy + 30} Q${mx - 10},${c.hy + 22} ${mx},${c.hy + 27} Q${mx + 10},${c.hy + 22} ${mx + 22},${c.hy + 30} Q${mx + 10},${c.hy + 31} ${mx},${c.hy + 29} Q${mx - 10},${c.hy + 31} ${mx - 22},${c.hy + 30} Z`} fill="#2A1E18" />;
  },
  torso: (c) => (
    <>
      {suit(c, "#7A2A2A", "#F2EDE2")}
      <path d={`M-10,${c.tTop + 4} l10,8 l10,-8 l0,10 l-10,-4 l-10,4 Z`} fill="#7A2A2A" {...ol4} />
      <path d={`M${c.tw / 2 - 24},${c.tTop + 34} q10,10 0,22`} stroke={GOLD} strokeWidth={3} fill="none" />
    </>
  ),
};

/* ── Hunter B-15: short hair, TVA tactical ── */
export const B15: Look = {
  skin: SK.dark, body: "#2C2E34", arm: "#2C2E34", fore: "#2C2E34", hand: "#1C1D22", leg: "#2C2E34", shin: "#3A3C44", boot: "#18191D",
  brow: "#14100E",
  headClip: (c) => hairCap(c, "#14100E", -22),
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 8} y={c.tTop + 6} width={c.tw - 16} height={40} rx={6} fill="#3A3C44" {...ol4} />
      <rect x={-c.tw / 2 + 14} y={c.tTop + 12} width={20} height={10} fill="#F2A33A" />
      {belt(c, "#18191D")}
    </>
  ),
};
/** B-15 on the branch: a dentist */
export const B15_DENTIST: Look = {
  ...B15, body: "#F2F4F6", arm: "#F2F4F6", fore: "#F2F4F6", hand: "#BFE6F0", leg: "#7AB8C8", shin: undefined, boot: "#F2F4F6",
  torso: (c) => (
    <>
      <path d={`M-18,${c.tTop} L0,${c.tTop + 34} L18,${c.tTop}`} fill="#7AB8C8" {...ol4} />
      <rect x={c.tw / 2 - 34} y={c.tTop + 30} width={18} height={20} fill="#F2F4F6" {...ol4} />
      <path d={`M${-c.tw / 2 + 14},${c.tTop + 6} q-6,30 10,44 q12,8 16,-8`} stroke="#5A6470" strokeWidth={4} fill="none" />
    </>
  ),
};
/** Mobius on the branch: "Don", single dad who sells jet skis (polo shirt) */
export const DON: Look = {
  ...MOBIUS, body: "#3A8AC8", arm: "#3A8AC8", fore: SK.light, leg: "#C8B48A", boot: "#F2F2F2",
  torso: (c) => (
    <>
      <path d={`M-16,${c.tTop} L0,${c.tTop + 22} L16,${c.tTop} L10,${c.tTop + 6} L0,${c.tTop + 14} L-10,${c.tTop + 6} Z`} fill="#F2F2F2" {...ol4} />
      {[0, 1].map((i) => <circle key={i} cx={0} cy={c.tTop + 30 + i * 14} r={3} fill={INK} />)}
    </>
  ),
};
/** Sylvie at the burger counter: cap + uniform */
export const SYLVIE_MCD: Look = {
  ...SYLVIE, body: "#C8303A", arm: "#C8303A", fore: "#C8303A", hand: SK.fair, leg: "#2A2A30",
  back: undefined,
  headTop: (c) => (
    <>
      <path d={`M${c.hx - c.rx + 2},${c.hy - 30} Q${c.hx},${c.hy - c.ry - 30} ${c.hx + c.rx - 2},${c.hy - 30} Z`} fill="#C8303A" {...ol4} />
      <path d={`M${c.hx + c.rx - 10},${c.hy - 32} q40,0 52,10 q-20,6 -54,2 Z`} fill="#A82830" {...ol4} />
      <circle cx={c.hx} cy={c.hy - 52} r={9} fill="#F2C040" stroke={INK} strokeWidth={3} />
    </>
  ),
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 14} y={c.tTop + 6} width={c.tw - 28} height={60} rx={6} fill="#F2C040" {...ol4} />
      <rect x={6} y={c.tTop + 16} width={30} height={12} rx={3} fill="#fff" {...ol4} />
    </>
  ),
};

/* ── props ───────────────────────────────────────────────────────────── */
/** a spatula (Sylvie at work) */
export const spatula: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-4} y={-60} width={8} height={62} rx={3} fill="#5A3A28" {...ol4} />
    <rect x={-20} y={-96} width={40} height={38} rx={4} fill="#C8CCD4" {...ol4} />
  </g>
);
/** the old TVA manual, very dusty */
export const ManualBook: React.FC<{ x: number; y: number; s?: number; open?: number; dust?: number; t: number }> = ({ x, y, s = 1, open = 0, dust = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-160} width={240} height={170} rx={8} fill="#8A3A2A" {...ol} />
    <rect x={-104} y={-150} width={208} height={150} rx={4} fill="#A84A34" stroke="#6A2A1E" strokeWidth={4} />
    <text x={0} y={-92} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill="#F2C040">TVA</text>
    <text x={0} y={-48} textAnchor="middle" fontFamily="Bebas Neue" fontSize={34} fill="#F2E6C8">MANUAL</text>
    <text x={0} y={-16} textAnchor="middle" fontFamily="Bebas Neue" fontSize={20} fill="#F2E6C8">by OB</text>
    {dust > 0 && (
      <g opacity={dust}>
        <rect x={-110} y={-166} width={220} height={14} rx={6} fill="#CFC6B4" />
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-100 + i * 22 + Math.sin(t * 2 + i) * 4} cy={-176 - ((t * 20 + i * 13) % 50) * (1 - open)} r={4} fill="#CFC6B4" opacity={0.7} />)}
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-90 + i * 45},-160 q10,30 -4,60`} stroke="#E8E2D6" strokeWidth={2} fill="none" opacity={0.7} />)}
      </g>
    )}
  </g>
);
/** a jet ski (Don's shop) */
export const JetSki: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 3) * 4}) scale(${s})`}>
    <path d="M-150,-10 Q-160,-60 -80,-70 L90,-70 Q160,-60 170,-10 Q120,20 -120,16 Z" fill="#F2F2F2" {...ol} />
    <path d="M-120,-40 L140,-40" stroke="#E5333B" strokeWidth={14} />
    <path d="M-40,-70 Q-20,-110 20,-110 L40,-70 Z" fill="#2A2A30" {...ol4} />
    <path d="M30,-110 L60,-150 M50,-150 L80,-150" stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);
