import React from "react";
import { belt, hairCap, ol, ol4, SK } from "./castLoki";
import { BUCKY } from "./castIW";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Thunderbolts* chibi cast: our own designs on the shared rig (no actor likeness). */

export { BUCKY };
export const STAR_Y = "#F2C83A", VOID_C = "#0E0E14", SENTRY_GOLD = "#F2C040";

const longHair = (c: Ctx, col: string, len = 96, w = 8) => (
  <path d={`M${c.hx - c.rx - w},${c.hy - 8} Q${c.hx - c.rx - 18},${c.hy + len * 0.72} ${c.hx - c.rx + 6},${c.hy + len} L${c.hx + c.rx - 6},${c.hy + len} Q${c.hx + c.rx + 18},${c.hy + len * 0.72} ${c.hx + c.rx + w},${c.hy - 8} Z`} fill={col} {...ol} />
);
const beardOf = (c: Ctx, col: string, k = 1) => (
  <path d={`M${c.hx - c.rx + 6},${c.hy + 4} Q${c.hx - c.rx + 10},${c.hy + c.ry * k} ${c.hx},${c.hy + c.ry + 8 * k} Q${c.hx + c.rx - 10},${c.hy + c.ry * k} ${c.hx + c.rx - 6},${c.hy + 4} Q${c.hx + 30},${c.hy + 50} ${c.hx},${c.hy + 52} Q${c.hx - 30},${c.hy + 50} ${c.hx - c.rx + 6},${c.hy + 4} Z`} fill={col} />
);
const starChest = (c: Ctx, col: string, y = 26, r = 14) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${Math.cos(a) * rr},${c.tTop + y + Math.sin(a) * rr}`;
  }).join(" ");
  return <polygon points={pts} fill={col} stroke={INK} strokeWidth={2.5} />;
};

/** Yelena: blonde braid, olive tactical vest */
export const YELENA: Look = {
  skin: SK.fair, body: "#5A6440", arm: "#2A2E26", fore: "#2A2E26", hand: SK.fair, leg: "#2A2E26", boot: "#1A1C16",
  brow: "#B89A5A",
  headBack: (c) => (
    <>
      {longHair(c, "#E2C47A", 56, 4)}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={c.hx + c.rx - 4} cy={c.hy + 40 + i * 26} rx={13} ry={15} fill="#E2C47A" {...ol4} />)}
    </>
  ),
  headClip: (c) => hairCap(c, "#E2C47A", -8),
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 6} y={c.tTop + 6} width={c.tw - 12} height={c.tBot - c.tTop - 14} rx={8} fill="#6A7448" {...ol4} />
      {[-1, 1].map((s) => <rect key={s} x={s * 14 - 7} y={c.tTop + 22} width={14} height={18} rx={3} fill="#4A5232" stroke={INK} strokeWidth={2.5} />)}
      {belt(c, "#2A2E26")}
    </>
  ),
};
/** Red Guardian: red suit, gold star, round shield-belly, beard */
export const RED_GUARDIAN: Look = {
  skin: SK.light, body: "#C8282E", arm: "#C8282E", fore: "#C8282E", hand: "#C8282E", leg: "#C8282E", shin: "#2A2A30", boot: "#2A2A30",
  brow: "#6A4A30", bulk: 1.4,
  headClip: (c) => (
    <>
      {hairCap(c, "#6A4A30", -16)}
      {beardOf(c, "#7A5A3A", 0.9)}
    </>
  ),
  headTop: (c) => <MouthShape c={c} y={c.hy + 36} />,
  torso: (c) => (
    <>
      {starChest(c, STAR_Y, 30, 22)}
      {belt(c, "#2A2A30", STAR_Y)}
    </>
  ),
};
/** John Walker: navy suit, white chest band, red stripes, crew cut */
export const WALKER: Look = {
  skin: SK.light, body: "#24345E", arm: "#24345E", fore: "#C8282E", hand: "#C8282E", leg: "#24345E", boot: "#C8282E",
  brow: "#6A4A2A",
  headClip: (c) => hairCap(c, "#8A6A3A", -26),
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 4} y={c.tTop + 14} width={c.tw - 8} height={20} fill="#F2F2F2" />
      {[-12, 0, 12].map((k) => <rect key={k} x={k - 3} y={c.tTop + 36} width={6} height={22} fill="#C8282E" />)}
      {starChest(c, "#F2F2F2", 24, 9)}
      {belt(c, "#1A1A22")}
    </>
  ),
};
/** Ghost: white-grey phasing suit, hooded mask with teal lenses (helmet) */
export const GHOST: Look = {
  skin: "#D8DCE4", body: "#C8CCD6", arm: "#C8CCD6", fore: "#8A90A0", hand: "#8A90A0", leg: "#C8CCD6", boot: "#5A6070",
  helmet: true, headFill: "#D8DCE4",
  headBack: (c) => <ellipse cx={c.hx} cy={c.hy - 4} rx={c.rx + 12} ry={c.ry + 10} fill="#9AA0B0" {...ol} />,
  headTop: (c) => {
    const sx = c.look * 7;
    const t = c.t ?? 0;
    return (
      <>
        {[-1, 1].map((s) => <ellipse key={s} cx={c.hx + s * 26 + sx} cy={c.hy + 8} rx={18} ry={c.blink > 0.5 ? 3 : 12} fill="#5AE8E0" stroke={INK} strokeWidth={4} opacity={0.75 + 0.25 * Math.sin(t * 9)} />)}
        <path d={`M${c.hx - 30},${c.hy + 40} L${c.hx + 30},${c.hy + 40}`} stroke="#8A90A0" strokeWidth={6} />
      </>
    );
  },
  torso: (c) => <path d={`M0,${c.tTop + 4} L0,${c.tBot - 4} M-20,${c.tTop + 30} L20,${c.tTop + 30}`} stroke="#5AE8E0" strokeWidth={5} opacity={0.8} />,
};
/** Taskmaster: hood, white skull mask, orange eyes, cape */
export const TASKMASTER: Look = {
  skin: "#F2EEE4", body: "#2A2E3A", arm: "#2A2E3A", fore: "#3A4250", hand: "#3A4250", leg: "#2A2E3A", boot: "#1A1C22",
  helmet: true, headFill: "#F2EEE4",
  headBack: (c) => <path d={`M${c.hx - c.rx - 16},${c.hy + 30} Q${c.hx - c.rx - 20},${c.hy - c.ry - 24} ${c.hx},${c.hy - c.ry - 30} Q${c.hx + c.rx + 20},${c.hy - c.ry - 24} ${c.hx + c.rx + 16},${c.hy + 30} Z`} fill="#3A4250" {...ol} />,
  back: (c) => <path d={`M${-c.tw / 2 - 6},${c.tTop + 2} Q${-c.tw / 2 - 30},${c.tBot + 40} ${-c.tw / 2 - 20},${c.tBot + 70} L${c.tw / 2 + 20},${c.tBot + 70} Q${c.tw / 2 + 30},${c.tBot + 40} ${c.tw / 2 + 6},${c.tTop + 2} Z`} fill="#3A4250" {...ol} />,
  headTop: (c) => {
    const sx = c.look * 7;
    return (
      <>
        {[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * 12 + sx},${c.hy - 2} l${s * 30},-6 l${-s * 4},22 Z`} fill={INK} />)}
        {[-1, 1].map((s) => <circle key={`e${s}`} cx={c.hx + s * 26 + sx} cy={c.hy + 6} r={5} fill="#F28A2A" />)}
        <path d={`M${c.hx - 22},${c.hy + 40} l44,0 M${c.hx - 12},${c.hy + 34} l0,14 M${c.hx},${c.hy + 34} l0,14 M${c.hx + 12},${c.hy + 34} l0,14`} stroke={INK} strokeWidth={4} />
      </>
    );
  },
};
/** Valentina: sleek black bob, dark power suit, red lips */
export const VALENTINA: Look = {
  skin: SK.light, body: "#2A2A34", arm: "#2A2A34", fore: "#2A2A34", hand: SK.light, leg: "#2A2A34", boot: "#141418",
  brow: "#141418",
  headBack: (c) => <path d={`M${c.hx - c.rx - 10},${c.hy - 10} L${c.hx - c.rx - 10},${c.hy + 50} L${c.hx + c.rx + 10},${c.hy + 50} L${c.hx + c.rx + 10},${c.hy - 10} Z`} fill="#141418" {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, "#141418", -6)}
      <path d={`M${c.hx - c.rx},${c.hy - 4} L${c.hx + 20},${c.hy - c.ry + 10} L${c.hx + c.rx},${c.hy - 10} L${c.hx + c.rx},${c.hy - c.ry - 10} L${c.hx - c.rx},${c.hy - c.ry - 10} Z`} fill="#141418" />
    </>
  ),
  headTop: (c) => <ellipse cx={c.hx + c.look * 8} cy={c.hy + 44} rx={10} ry={4} fill="#C8202E" opacity={0.7} />,
  torso: (c) => <path d={`M-16,${c.tTop} L0,${c.tTop + 30} L16,${c.tTop} M-6,${c.tTop + 30} L-10,${c.tBot - 4} M6,${c.tTop + 30} L10,${c.tBot - 4}`} stroke="#F2EEE4" strokeWidth={5} fill="#F2EEE4" />,
};
/** Bob: hospital gown, messy hair */
export const BOB: Look = {
  skin: SK.light, body: "#A8C8D8", arm: SK.light, fore: SK.light, hand: SK.light, leg: SK.light, boot: "#E8E8E8",
  brow: "#5A3A28",
  headClip: (c) => (
    <>
      {hairCap(c, "#5A3A28", -10)}
      {[-40, -16, 10, 34].map((k, i) => <path key={k} d={`M${c.hx + k},${c.hy - c.ry + 14} l${i % 2 ? 10 : -10},-22`} stroke="#5A3A28" strokeWidth={10} strokeLinecap="round" />)}
    </>
  ),
  torso: (c) => <>{[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 16} cy={c.tTop + 26 + (i % 2) * 18} r={3} fill="#7A9AB0" />)}</>,
};
/** Sentry: gold suit, blue cape, glowing */
export const SENTRY: Look = {
  ...BOB, body: SENTRY_GOLD, arm: SENTRY_GOLD, fore: SENTRY_GOLD, hand: "#2A5AC8", leg: SENTRY_GOLD, shin: "#2A5AC8", boot: "#2A5AC8",
  headClip: (c) => hairCap(c, "#E8C86A", -14),
  back: (c) => (
    <>
      <circle cx={0} cy={c.tTop} r={150} fill="#FFE29A" opacity={0.3 + 0.1 * Math.sin((c.t ?? 0) * 5)} />
      <path d={`M${-c.tw / 2 - 6},${c.tTop + 2} Q${-c.tw / 2 - 40},${c.tBot + 40} ${-c.tw / 2 - 30},${c.tBot + 74} L${c.tw / 2 + 30},${c.tBot + 74} Q${c.tw / 2 + 40},${c.tBot + 40} ${c.tw / 2 + 6},${c.tTop + 2} Z`} fill="#2A5AC8" {...ol} />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-22,${c.tTop + 6} L0,${c.tTop + 46} L22,${c.tTop + 6}`} fill="#2A5AC8" stroke={INK} strokeWidth={3} />
      {belt(c, "#2A5AC8", "#fff")}
    </>
  ),
};
/** the Void: black figure, white glowing eyes, smoky back */
export const VOID: Look = {
  skin: VOID_C, body: VOID_C, arm: VOID_C, fore: VOID_C, hand: VOID_C, leg: VOID_C, boot: VOID_C, helmet: true, headFill: VOID_C, scale: 1.15,
  back: (c) => (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const t = c.t ?? 0;
        const a = -Math.PI + (i / 6) * Math.PI;
        return <ellipse key={i} cx={Math.cos(a) * (110 + 20 * Math.sin(t * 2 + i))} cy={c.tTop + Math.sin(a) * 90} rx={60} ry={44} fill="#1A1A24" opacity={0.85} />;
      })}
    </>
  ),
  headTop: (c) => (
    <>
      {[-1, 1].map((s) => <ellipse key={s} cx={c.hx + s * 26} cy={c.hy + 8} rx={14} ry={c.blink > 0.5 ? 2 : 9} fill="#F4F4FF" />)}
    </>
  ),
};

/* ── props ──────────────────────────────────────────────────────────── */
export const gunHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-4} y={-14} width={46} height={14} rx={3} fill="#3A3A44" {...ol4} />
    <rect x={-4} y={-4} width={14} height={20} rx={3} fill="#3A3A44" {...ol4} />
  </g>
);
export const knifeHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-40)`}>
    <rect x={-5} y={-6} width={10} height={18} fill="#2A2A30" {...ol4} />
    <path d="M-7,-6 L0,-50 L7,-6 Z" fill="#D8DEE8" {...ol4} />
  </g>
);
export const shieldHeldW: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 6})`}>
    <circle r={38} fill="#F2F2F2" {...ol4} />
    <circle r={28} fill="#C8282E" />
    <circle r={18} fill="#24345E" />
    <circle r={6} fill="#F2F2F2" />
  </g>
);
export const remoteHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 10}) rotate(-12)`}>
    <rect x={-14} y={-30} width={28} height={50} rx={6} fill="#2A2A30" {...ol4} />
    <circle cx={0} cy={-14} r={7} fill="#E5333B" />
    <rect x={-8} y={0} width={16} height={6} rx={2} fill="#5AE87A" />
  </g>
);
export const folderHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 10}) rotate(-8)`}>
    <rect x={-30} y={-24} width={60} height={44} rx={4} fill="#D8B868" {...ol4} />
    <rect x={-30} y={-30} width={24} height={10} rx={3} fill="#D8B868" {...ol4} />
  </g>
);
/** motorbike (Bucky) */
export const Bike: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-90, 90].map((k) => (
      <g key={k} transform={`translate(${k} 0) rotate(${t * 900})`}>
        <circle r={46} fill="#1E1E24" {...ol} />
        <circle r={20} fill="#8A90A0" />
        <path d="M-20,0 L20,0 M0,-20 L0,20" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <path d="M-90,0 L-30,-60 L60,-60 L90,0 Z" fill="#2A2A34" {...ol} />
    <rect x={-40} y={-84} width={80} height={26} rx={12} fill="#3A3A46" {...ol4} />
    <path d="M60,-60 L80,-100 L100,-100" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
/** a van for the highway */
export const Van: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 20) * 2}) scale(${s})`}>
    <rect x={-200} y={-170} width={380} height={150} rx={20} fill="#E8E2D2" {...ol} />
    <path d="M180,-120 L240,-80 L240,-20 L180,-20 Z" fill="#E8E2D2" {...ol} />
    <rect x={190} y={-110} width={40} height={36} rx={6} fill="#7AC8F2" stroke={INK} strokeWidth={4} />
    {[-130, 140].map((k) => (
      <g key={k} transform={`translate(${k} -16) rotate(${t * 800})`}>
        <circle r={36} fill="#1E1E24" {...ol} />
        <path d="M-14,0 L14,0" stroke="#8A90A0" strokeWidth={6} />
      </g>
    ))}
  </g>
);
/** military drone */
export const Drone: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 6 + x) * 10}) scale(${s})`}>
    <ellipse rx={60} ry={22} fill="#4A5240" {...ol} />
    {[-1, 1].map((k) => <ellipse key={k} cx={k * 70} cy={-18} rx={36 * Math.abs(Math.sin(t * 40 + k))} ry={6} fill="#2A2A30" opacity={0.7} />)}
    {[-1, 1].map((k) => <line key={`l${k}`} x1={k * 40} y1={-8} x2={k * 70} y2={-18} stroke={INK} strokeWidth={6} />)}
    <circle cx={0} cy={10} r={9} fill="#E5333B" />
  </g>
);
export { ol, ol4 };
