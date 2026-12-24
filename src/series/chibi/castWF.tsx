import React from "react";
import { belt, hairCap, ol, ol4, SK } from "./castLoki";
import { PANTHER } from "./castIW";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Black Panther: Wakanda Forever chibi cast: our own designs on the shared rig (no actor likeness). */

export { PANTHER };
export const VIB = "#9A7AF2", TALO = "#3AB8C8", JADE = "#3A9A6A";

const braids = (c: Ctx, col: string, n = 7, len = 70) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = c.hx - c.rx + 4 + (i * (2 * c.rx - 8)) / (n - 1);
      return <rect key={i} x={x - 6} y={c.hy - 10} width={12} height={len - Math.abs(i - (n - 1) / 2) * 6} rx={6} fill={col} {...ol4} />;
    })}
  </>
);
const crown = (c: Ctx, col: string, h = 50) => (
  <path d={`M${c.hx - 46},${c.hy - c.ry + 16} L${c.hx - 40},${c.hy - c.ry - h} L${c.hx - 14},${c.hy - c.ry - h * 0.6} L${c.hx},${c.hy - c.ry - h - 8} L${c.hx + 14},${c.hy - c.ry - h * 0.6} L${c.hx + 40},${c.hy - c.ry - h} L${c.hx + 46},${c.hy - c.ry + 16} Z`} fill={col} {...ol4} />
);

/** Shuri: short twists, lab outfit with purple trim */
export const SHURI: Look = {
  skin: SK.deep, body: "#2A2A36", arm: "#2A2A36", fore: "#2A2A36", hand: SK.deep, leg: "#2A2A36", boot: "#E8E8F0",
  brow: "#1A1210",
  headBack: (c) => <ellipse cx={c.hx} cy={c.hy - 16} rx={c.rx + 10} ry={c.ry + 2} fill="#1A1210" {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, "#1A1210", -12)}
      {[-40, -20, 0, 20, 40].map((k) => <circle key={k} cx={c.hx + k} cy={c.hy - c.ry + 8} r={10} fill="#2A1E18" />)}
    </>
  ),
  torso: (c) => <path d={`M${-c.tw / 2 + 6},${c.tTop + 12} L${c.tw / 2 - 6},${c.tTop + 12} M0,${c.tTop + 12} L0,${c.tBot - 6}`} stroke={VIB} strokeWidth={5} />,
};
/** Shuri as the new Black Panther: the suit with gold/purple lines */
export const SHURI_BP: Look = {
  ...PANTHER,
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 8},${c.tTop + 4} Q0,${c.tTop + 34} ${c.tw / 2 - 8},${c.tTop + 4}`} stroke="#E8C86A" strokeWidth={5} fill="none" />
      <path d={`M0,${c.tTop + 22} L0,${c.tBot - 6}`} stroke={VIB} strokeWidth={4} />
      {[-24, -12, 0, 12, 24].map((x) => <circle key={x} cx={x} cy={c.tTop + 20 - Math.abs(x) * 0.3} r={3.5} fill="#E8C86A" />)}
    </>
  ),
};
/** Ramonda: silver locs, tall white crown, white robe */
export const RAMONDA: Look = {
  skin: SK.deep, body: "#F2EEE4", arm: "#F2EEE4", fore: "#F2EEE4", hand: SK.deep, leg: "#F2EEE4", boot: "#D8D0C0",
  brow: "#C8C8C8",
  headBack: (c) => braids(c, "#C8C8D0", 7, 80),
  headClip: (c) => hairCap(c, "#C8C8D0", -14),
  headTop: (c) => crown(c, "#F2EEE4", 64),
  torso: (c) => <path d={`M${-c.tw / 2 + 10},${c.tTop + 6} L0,${c.tTop + 36} L${c.tw / 2 - 10},${c.tTop + 6}`} stroke="#C8A84A" strokeWidth={5} fill="none" />,
};
/** T'Challa unmasked (respectful portrait use only) */
export const TCHALLA: Look = {
  ...PANTHER, helmet: undefined, skin: SK.deep, headFill: undefined, hand: "#24242C",
  headBack: undefined,
  headClip: (c) => (
    <>
      {hairCap(c, "#120E0C", -20)}
      <path d={`M${c.hx - c.rx + 10},${c.hy + 20} Q${c.hx},${c.hy + c.ry + 6} ${c.hx + c.rx - 10},${c.hy + 20}`} stroke="#120E0C" strokeWidth={6} fill="none" opacity={0.5} />
    </>
  ),
  headTop: undefined,
};
/** Namor: bare chest, jade-green shorts, ankle wings (see AnkleWings), feathered headband, ear points */
export const NAMOR: Look = {
  skin: SK.tan, body: SK.tan, arm: SK.tan, fore: SK.tan, hand: SK.tan, leg: JADE, shin: SK.tan, boot: SK.tan,
  brow: "#1A1210",
  headBack: (c) => <>{[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * (c.rx - 6)},${c.hy - 6} L${c.hx + s * (c.rx + 22)},${c.hy - 30} L${c.hx + s * (c.rx - 2)},${c.hy + 16} Z`} fill={SK.tan} {...ol4} />)}</>,
  headClip: (c) => (
    <>
      {hairCap(c, "#120E0C", -18)}
      <rect x={c.hx - c.rx} y={c.hy - 30} width={c.rx * 2} height={10} fill={JADE} />
    </>
  ),
  headTop: (c) => <>{[-1, 0, 1].map((k) => <path key={k} d={`M${c.hx + k * 16},${c.hy - c.ry + 4} q${k * 6},-34 ${k * 10 + 6},-44`} stroke={k ? "#3AB8C8" : JADE} strokeWidth={8} strokeLinecap="round" fill="none" />)}</>,
  torso: (c) => (
    <>
      <path d={`M-14,${c.tTop + 30} q14,8 28,0`} stroke="#B07A56" strokeWidth={3} fill="none" />
      <path d={`M${-c.tw / 2 + 6},${c.tTop + 6} q${c.tw / 2 - 6},16 ${c.tw - 12},0`} stroke={JADE} strokeWidth={6} fill="none" />
      {belt(c, JADE, "#E8C86A")}
    </>
  ),
};
/** Talokan warrior: blue skin, jade armour, mask breather */
export const TALOKAN: Look = {
  skin: TALO, body: JADE, arm: TALO, fore: TALO, hand: TALO, leg: JADE, boot: "#2A6A5A",
  brow: "#1A4A5A",
  headClip: (c) => hairCap(c, "#123A44", -16),
  headTop: (c) => <rect x={c.hx - 26 + c.look * 6} y={c.hy + 26} width={52} height={22} rx={8} fill="#E8D8B0" stroke={INK} strokeWidth={3} />,
  torso: (c) => belt(c, "#2A6A5A", "#E8C86A"),
};
/** Riri: curly puff, red hoodie */
export const RIRI: Look = {
  skin: SK.dark, body: "#C82A2E", arm: "#C82A2E", fore: "#C82A2E", hand: SK.dark, leg: "#2A3450", boot: "#F2F2F2",
  brow: "#1A1210",
  headBack: (c) => <circle cx={c.hx} cy={c.hy - c.ry + 4} r={46} fill="#1A1210" {...ol} />,
  headClip: (c) => hairCap(c, "#1A1210", -8),
  torso: (c) => <path d={`M-10,${c.tTop + 6} L-6,${c.tTop + 30} M10,${c.tTop + 6} L6,${c.tTop + 30}`} stroke="#F2F2F2" strokeWidth={4} />,
};
/** Nakia: long braids, green outfit */
export const NAKIA: Look = {
  skin: SK.dark, body: "#3A8A4A", arm: "#3A8A4A", fore: SK.dark, hand: SK.dark, leg: "#2A5A34", boot: "#1A2A1E",
  brow: "#1A1210",
  headBack: (c) => braids(c, "#1A1210", 8, 96),
  headClip: (c) => hairCap(c, "#1A1210", -10),
  torso: (c) => belt(c, "#2A5A34"),
};
/** Okoye: shaved head with tattoo, red armour */
export const OKOYE: Look = {
  skin: SK.deep, body: "#B8282E", arm: SK.deep, fore: "#B8282E", hand: SK.deep, leg: "#B8282E", boot: "#3A2A20",
  brow: "#1A1210",
  headClip: (c) => <path d={`M${c.hx - 10},${c.hy - c.ry + 10} q10,-6 20,0 M${c.hx - 6},${c.hy - c.ry + 20} q6,-4 12,0`} stroke="#5A3A2A" strokeWidth={3} fill="none" />,
  torso: (c) => (
    <>
      {[0, 1, 2].map((i) => <path key={i} d={`M${-c.tw / 2 + 6},${c.tTop + 10 + i * 14} q${c.tw / 2 - 6},10 ${c.tw - 12},0`} stroke="#E8C86A" strokeWidth={4} fill="none" />)}
      {belt(c, "#3A2A20", "#E8C86A")}
    </>
  ),
};
/** Killmonger (Ancestral Plane): locs, beard, smirk */
export const KILLMONGER: Look = {
  skin: SK.deep, body: "#4A4A3A", arm: "#4A4A3A", fore: "#4A4A3A", hand: SK.deep, leg: "#3A3A2E", boot: "#1E1E18",
  brow: "#1A1210",
  headClip: (c) => (
    <>
      {hairCap(c, "#1A1210", -18)}
      <path d={`M${c.hx - c.rx + 10},${c.hy + 22} Q${c.hx},${c.hy + c.ry + 14} ${c.hx + c.rx - 10},${c.hy + 22}`} stroke="#1A1210" strokeWidth={9} fill="none" opacity={0.7} />
    </>
  ),
  headTop: (c) => (
    <>
      {[-40, -20, 0, 20, 40].map((k) => <path key={k} d={`M${c.hx + k},${c.hy - c.ry + 16} q${k * 0.2},-24 ${k * 0.35 + 4},-36`} stroke="#1A1210" strokeWidth={12} strokeLinecap="round" fill="none" />)}
      <MouthShape c={c} y={c.hy + 36} />
    </>
  ),
};
/** Toussaint: a small boy in a white shirt */
export const TOUSSAINT: Look = {
  skin: SK.deep, body: "#F2F2F2", arm: "#F2F2F2", fore: SK.deep, hand: SK.deep, leg: "#3A5A8A", boot: "#2A2A2A",
  brow: "#1A1210", scale: 0.7,
  headClip: (c) => hairCap(c, "#120E0C", -22),
};

/* ── props ──────────────────────────────────────────────────────────── */
/** Namor's ankle wings: flap at the feet. Place at the actor's x / ground y (s = actor scale). */
export const AnkleWings: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean; droop?: number }> = ({ x, y, s = 1, t, flip, droop = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-30, 30].map((dx, i) => {
      const a = droop > 0 ? 60 * droop : -20 + 30 * Math.sin(t * 22 + i);
      return (
        <g key={dx} transform={`translate(${dx} -24) rotate(${(i ? 1 : -1) * a})`}>
          <path d={`M0,0 q${i ? 26 : -26},-24 ${i ? 46 : -46},-12 q${i ? -16 : 16},4 ${i ? -20 : 20},12 q${i ? 12 : -12},2 ${i ? 14 : -14},10 Z`} fill="#F2EEE4" {...ol4} />
        </g>
      );
    })}
  </g>
);
export const spearHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-12)`}>
    <rect x={-5} y={-150} width={10} height={220} rx={4} fill="#8A6A3A" {...ol4} />
    <path d="M-14,-150 L0,-200 L14,-150 Z" fill="#E8D8B0" {...ol4} />
  </g>
);
export const herbHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 14})`}>
    <path d="M0,10 C-30,-20 -24,-44 0,-26 C24,-44 30,-20 0,10 Z" fill={VIB} {...ol4} />
    <circle r={30} fill={VIB} opacity={0.25} />
  </g>
);
export const vibHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 14})`}>
    <path d="M0,-30 L22,0 L0,30 L-22,0 Z" fill={VIB} {...ol4} />
    <path d="M0,-30 L0,30 M-22,0 L22,0" stroke="#D8C8FF" strokeWidth={2} />
  </g>
);
/** the vibranium detector machine */
export const Detector: React.FC<{ x: number; y: number; s?: number; t: number; on?: boolean }> = ({ x, y, s = 1, t, on = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-120} width={160} height={120} rx={14} fill="#8A929E" {...ol} />
    <rect x={-60} y={-104} width={120} height={60} rx={6} fill="#1E2430" stroke={INK} strokeWidth={4} />
    <path d={`M-54,-74 ${Array.from({ length: 12 }, (_, i) => `L${-54 + i * 10},${-74 + (on ? Math.sin(t * 12 + i) * 16 : 0)}`).join(" ")}`} stroke={on ? VIB : "#555"} strokeWidth={4} fill="none" />
    <line x1={50} y1={-120} x2={70} y2={-170} stroke={INK} strokeWidth={6} />
    <circle cx={70} cy={-170} r={10} fill={on ? (Math.sin(t * 10) > 0 ? "#E5333B" : "#7A1A1E") : "#555"} stroke={INK} strokeWidth={3} />
  </g>
);
/** a research ship */
export const Ship: React.FC<{ x: number; y: number; s?: number; t: number; tilt?: number }> = ({ x, y, s = 1, t, tilt = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${tilt + Math.sin(t * 1.6) * 2}) scale(${s})`}>
    <path d="M-280,-40 L280,-40 L220,60 L-220,60 Z" fill="#E8E2D2" {...ol} />
    <rect x={-120} y={-130} width={200} height={90} rx={8} fill="#F2F2F2" {...ol} />
    {[-90, -40, 10].map((k) => <rect key={k} x={k} y={-110} width={36} height={30} rx={4} fill="#7AC8F2" stroke={INK} strokeWidth={3} />)}
    <rect x={120} y={-160} width={14} height={120} fill="#8A929E" {...ol4} />
    <path d="M-280,10 L280,10" stroke="#C8282E" strokeWidth={10} />
  </g>
);
export { ol, ol4 };
