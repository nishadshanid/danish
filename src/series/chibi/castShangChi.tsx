import React from "react";
import { belt, GOLD, hairCap, ol, ol4, SK } from "./castLoki";
import { INK, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Shang-Chi chibi cast: our own designs on the shared rig (no actor likeness).
   The Ten Rings are a held prop (worn on the forearm, drawn at the hand), so any look can wear them. */

export const RING_BLUE = "#5AC8FF", RING_IRON = "#3C4A5C", TALO_RED = "#C8343A", HAIR = "#15141A";

const collar = (c: Ctx, col: string, trim = GOLD) => (
  <>
    <path d={`M-22,${c.tTop - 2} L-22,${c.tTop + 10} Q0,${c.tTop + 18} 22,${c.tTop + 10} L22,${c.tTop - 2}`} fill={col} {...ol4} />
    <path d={`M0,${c.tTop + 14} L0,${c.tBot - 6}`} stroke={trim} strokeWidth={4} />
    {[0, 1, 2].map((i) => <circle key={i} cx={6} cy={c.tTop + 26 + i * 18} r={3.5} fill={trim} />)}
  </>
);
const beard = (c: Ctx, col: string) => {
  const mx = c.hx + c.look * 8;
  return (
    <>
      <path d={`M${mx - 20},${c.hy + 30} Q${mx},${c.hy + 22} ${mx + 20},${c.hy + 30}`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M${mx - 10},${c.hy + 50} Q${mx},${c.hy + 64} ${mx + 10},${c.hy + 50} Z`} fill={col} />
    </>
  );
};
const longHair = (c: Ctx, col: string, len = 96) => (
  <path d={`M${c.hx - c.rx - 8},${c.hy - 8} Q${c.hx - c.rx - 18},${c.hy + len * 0.72} ${c.hx - c.rx + 6},${c.hy + len} L${c.hx + c.rx - 6},${c.hy + len} Q${c.hx + c.rx + 18},${c.hy + len * 0.72} ${c.hx + c.rx + 8},${c.hy - 8} Z`} fill={col} {...ol} />
);
const bun = (c: Ctx, col: string, pin = GOLD) => (
  <>
    <circle cx={c.hx} cy={c.hy - c.ry - 14} r={26} fill={col} {...ol} />
    <path d={`M${c.hx - 40},${c.hy - c.ry - 24} L${c.hx + 40},${c.hy - c.ry - 6}`} stroke={pin} strokeWidth={6} strokeLinecap="round" />
  </>
);
const robeV = (c: Ctx, col: string, trim: string) => (
  <>
    <path d={`M${-c.tw / 2 + 6},${c.tTop + 2} L${c.tw / 4},${c.tBot - 10}`} stroke={trim} strokeWidth={8} />
    <path d={`M${c.tw / 2 - 6},${c.tTop + 2} L${-2},${c.tTop + 40}`} stroke={trim} strokeWidth={8} />
    {belt(c, col, GOLD)}
  </>
);
const skirt = (c: Ctx, col: string) => (
  <path d={`M${-c.tw / 2 - 2},${c.tBot - 10} L${-c.tw / 2 - 26},${c.tBot + 74} L${c.tw / 2 + 26},${c.tBot + 74} L${c.tw / 2 + 2},${c.tBot - 10} Z`} fill={col} {...ol} />
);

/* ── Xu Wenwu ── */
const WENWU_BASE: Look = {
  skin: SK.light, body: "#24242C", arm: "#24242C", fore: "#24242C", hand: SK.light, leg: "#1C1C22", boot: "#121216",
  brow: HAIR, bulk: 1.08,
  headClip: (c) => (
    <>
      {hairCap(c, HAIR, -18)}
      <path d={`M${c.hx - c.rx + 4},${c.hy - 30} Q${c.hx},${c.hy - c.ry - 22} ${c.hx + c.rx - 4},${c.hy - 30}`} stroke="#3A3A44" strokeWidth={4} fill="none" />
    </>
  ),
  headTop: (c) => beard(c, HAIR),
};
/** modern Wenwu: black mandarin-collar suit, red lining */
export const WENWU: Look = { ...WENWU_BASE, torso: (c) => collar(c, "#7A1E22", "#C8343A") };
/** the warlord, 1000 years ago: bronze-and-black armour, topknot */
export const WENWU_ARMOR: Look = {
  ...WENWU_BASE, body: "#3A2E24", arm: "#3A2E24", fore: "#5A4632", leg: "#2E241C", shin: "#5A4632",
  headTop: (c) => (
    <>
      {beard(c, HAIR)}
      <circle cx={c.hx} cy={c.hy - c.ry - 8} r={18} fill={HAIR} {...ol4} />
      <rect x={c.hx - 6} y={c.hy - c.ry - 34} width={12} height={20} rx={3} fill={GOLD} {...ol4} />
    </>
  ),
  torso: (c) => (
    <>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-c.tw / 2 + 8} y={c.tTop + 8 + i * 20} width={c.tw - 16} height={16} rx={4} fill={i % 2 ? "#8A6A3A" : "#A8823E"} {...ol4} />)}
      {[-1, 1].map((s) => <path key={s} d={`M${s * (c.tw / 2 - 4)},${c.tTop - 4} q${s * 30},-6 ${s * 36},18 q${-s * 14},10 ${-s * 30},8 Z`} fill="#A8823E" {...ol4} />)}
      {belt(c, "#2E241C", GOLD)}
    </>
  ),
};
/** family man: rings off, apron on */
export const WENWU_DAD: Look = {
  ...WENWU_BASE, body: "#E8E2D6", arm: "#E8E2D6", fore: "#E8E2D6", leg: "#4A4A56",
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 12},${c.tTop + 16} L${c.tw / 2 - 12},${c.tTop + 16} L${c.tw / 2 - 6},${c.tBot + 20} L${-c.tw / 2 + 6},${c.tBot + 20} Z`} fill="#F2B8C6" {...ol4} />
      <path d={`M-18,${c.tTop + 16} L-26,${c.tTop - 4} M18,${c.tTop + 16} L26,${c.tTop - 4}`} stroke="#F2B8C6" strokeWidth={6} />
      <path d={`M-10,${c.tTop + 44} q10,-12 20,0 q-10,14 -10,14 q0,0 -10,-14 Z`} fill="#E5333B" />
    </>
  ),
};

/* ── Ying Li: Ta Lo guardian, long hair, red-and-white robes ── */
export const YING_LI: Look = {
  skin: SK.light, body: "#F2EDE2", arm: "#F2EDE2", fore: "#F2EDE2", hand: SK.light, leg: "#F2EDE2", boot: "#A8282E",
  brow: HAIR,
  back: (c) => (
    <>
      {longHair(c, HAIR, 150)}
      {skirt(c, "#E8DCC8")}
    </>
  ),
  headClip: (c) => (
    <>
      {hairCap(c, HAIR, -12)}
      <path d={`M${c.hx - 30},${c.hy - c.ry - 2} q30,-26 60,0`} stroke={TALO_RED} strokeWidth={7} fill="none" />
    </>
  ),
  torso: (c) => robeV(c, TALO_RED, TALO_RED),
};
/** Ying Nan: Ying Li's sister, the teacher; grey-streaked bun */
export const YING_NAN: Look = {
  ...YING_LI, body: "#E9D9B8", arm: "#E9D9B8", fore: "#E9D9B8", leg: "#E9D9B8", boot: "#6A4A2A",
  back: (c) => skirt(c, "#D8C49A"),
  headBack: undefined,
  headClip: (c) => (
    <>
      {hairCap(c, "#2A2A30", -12)}
      <path d={`M${c.hx + 10},${c.hy - c.ry - 6} q20,10 40,30`} stroke="#B8B8C0" strokeWidth={7} fill="none" />
    </>
  ),
  headTop: (c) => bun(c, "#2A2A30"),
  torso: (c) => robeV(c, "#8A5A2A", "#8A5A2A"),
};

/* ── the kids ── */
const KID = { scale: 0.74, headK: 1.12 };
export const SHANG_KID: Look = {
  skin: SK.light, body: "#3A3A44", arm: "#3A3A44", fore: "#3A3A44", hand: SK.light, leg: "#2A2A32", boot: "#18181E",
  brow: HAIR, ...KID,
  headClip: (c) => hairCap(c, HAIR, -10),
  torso: (c) => belt(c, "#C8343A"),
};
export const XIALING_KID: Look = {
  ...SHANG_KID, body: "#8A2A3A", arm: "#8A2A3A", fore: "#8A2A3A", leg: "#3A2A30",
  headBack: (c) => <path d={`M${c.hx + c.rx - 6},${c.hy - 10} q30,40 6,90`} stroke={HAIR} strokeWidth={22} fill="none" strokeLinecap="round" />,
  headClip: (c) => (
    <>
      {hairCap(c, HAIR, -4)}
      <path d={`M${c.hx - c.rx},${c.hy - 18} L${c.hx + c.rx},${c.hy - 18}`} stroke={HAIR} strokeWidth={14} />
    </>
  ),
  torso: undefined,
};
/** teen assassin in training: black gi */
export const SHANG_TEEN: Look = { ...SHANG_KID, scale: 0.88, headK: 1.05, body: "#1E1E24", arm: "#1E1E24", fore: "#1E1E24", torso: (c) => belt(c, "#3A3A44") };

/* ── Shang-Chi / "Shaun" ── */
const SHANG_HEAD: Pick<Look, "skin" | "hand" | "brow" | "headClip"> = {
  skin: SK.light, hand: SK.light, brow: HAIR,
  headClip: (c) => (
    <>
      {hairCap(c, HAIR, -14)}
      <path d={`M${c.hx - 20},${c.hy - c.ry - 4} q16,-18 40,-6 q-6,14 -24,26 Z`} fill={HAIR} />
    </>
  ),
};
/** Shaun the valet: red valet jacket, black vest, name tag */
export const SHAUN: Look = {
  ...SHANG_HEAD, body: "#B8282E", arm: "#B8282E", fore: "#B8282E", leg: "#22222A", boot: "#121216",
  torso: (c) => (
    <>
      <path d={`M-18,${c.tTop} L0,${c.tTop + 50} L18,${c.tTop} Z`} fill="#22222A" {...ol4} />
      <path d={`M-6,${c.tTop + 2} L6,${c.tTop + 2} L0,${c.tTop + 12} Z`} fill={INK} />
      <rect x={c.tw / 2 - 40} y={c.tTop + 24} width={30} height={14} rx={3} fill={GOLD} {...ol4} />
    </>
  ),
};
/** Shang-Chi, the Ta Lo suit: red-and-black scale pattern, gold trim */
export const SHANG_CHI: Look = {
  ...SHANG_HEAD, body: TALO_RED, arm: "#22222A", fore: TALO_RED, leg: "#22222A", boot: "#121216",
  torso: (c) => (
    <>
      {[0, 1, 2].map((r) => [0, 1, 2].map((i) => <path key={`${r}${i}`} d={`M${-c.tw / 2 + 10 + i * 20 + (r % 2) * 8},${c.tTop + 22 + r * 18} q10,12 20,0`} stroke="#8A1E24" strokeWidth={4} fill="none" />))}
      <path d={`M-22,${c.tTop} L0,${c.tTop + 26} L22,${c.tTop}`} stroke={GOLD} strokeWidth={6} fill="none" />
      {belt(c, "#22222A", GOLD)}
    </>
  ),
};

/* ── Xialing: side-swept bob, black-and-red fight-club gear ── */
export const XIALING: Look = {
  skin: SK.light, body: "#22222A", arm: "#22222A", fore: "#8A1E2A", hand: SK.light, leg: "#22222A", boot: "#121216",
  brow: HAIR,
  headBack: (c) => <path d={`M${c.hx - c.rx - 6},${c.hy - 10} Q${c.hx - c.rx - 12},${c.hy + 50} ${c.hx - c.rx + 10},${c.hy + 60} L${c.hx + c.rx - 10},${c.hy + 60} Q${c.hx + c.rx + 12},${c.hy + 50} ${c.hx + c.rx + 6},${c.hy - 10} Z`} fill={HAIR} {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, HAIR, -2)}
      <path d={`M${c.hx - c.rx},${c.hy - 20} Q${c.hx + 10},${c.hy - 44} ${c.hx + c.rx},${c.hy - 6} L${c.hx + c.rx},${c.hy - 30} Q${c.hx},${c.hy - c.ry - 10} ${c.hx - c.rx},${c.hy - 30} Z`} fill={HAIR} />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 6},${c.tTop + 4} L0,${c.tTop + 30} L${c.tw / 2 - 6},${c.tTop + 4}`} stroke="#C8343A" strokeWidth={7} fill="none" />
      {belt(c, "#8A1E2A")}
    </>
  ),
};

/* ── Katy: shoulder-length hair with bangs, olive jacket, yellow tee ── */
export const KATY: Look = {
  skin: SK.light, body: "#5A6A3E", arm: "#5A6A3E", fore: "#5A6A3E", hand: SK.light, leg: "#3A5A8A", boot: "#E8E2D6",
  brow: "#2A1E18",
  headBack: (c) => longHair(c, "#2A1E18", 70),
  headClip: (c) => (
    <>
      {hairCap(c, "#2A1E18", -20)}
      <path d={`M${c.hx - c.rx + 4},${c.hy - 26} L${c.hx + c.rx - 4},${c.hy - 26} L${c.hx + c.rx - 4},${c.hy - 42} L${c.hx - c.rx + 4},${c.hy - 42} Z`} fill="#2A1E18" />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-22,${c.tTop} L-16,${c.tBot - 2} L16,${c.tBot - 2} L22,${c.tTop} Z`} fill="#F2C040" {...ol4} />
      <path d={`M-22,${c.tTop} L-16,${c.tBot - 2} M22,${c.tTop} L16,${c.tBot - 2}`} stroke={INK} strokeWidth={4} />
    </>
  ),
};

/* ── Razor Fist: big, bald, a sword where his right hand should be ── */
export const RAZOR_FIST: Look = {
  skin: SK.tan, body: "#2A2E36", arm: "#2A2E36", fore: "#3A3E46", hand: "#3A3E46", leg: "#22262C", boot: "#121418",
  brow: "#2A1E18", bulk: 1.3, scale: 1.08,
  headTop: (c) => <path d={`M${c.hx - 30},${c.hy - 24} q8,-6 18,-2 M${c.hx + 12},${c.hy - 26} q10,-4 18,2`} stroke={INK} strokeWidth={6} fill="none" />,
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 8} y={c.tTop + 6} width={c.tw - 16} height={46} rx={8} fill="#3A3E46" {...ol4} />
      <circle cx={0} cy={c.tTop + 28} r={10} fill={RING_BLUE} stroke={INK} strokeWidth={4} />
      {belt(c, "#121418")}
    </>
  ),
};
/** Ten Rings soldier: black, masked */
export const GOON: Look = {
  skin: SK.light, body: "#1E2028", arm: "#1E2028", fore: "#1E2028", hand: "#14161C", leg: "#1E2028", boot: "#101116",
  brow: HAIR, scale: 0.94,
  headClip: (c) => hairCap(c, HAIR, -16),
  headTop: (c) => <path d={`M${c.hx - c.rx + 8},${c.hy + 30} Q${c.hx},${c.hy + 22} ${c.hx + c.rx - 8},${c.hy + 30} Q${c.hx + c.rx - 12},${c.hy + c.ry - 4} ${c.hx},${c.hy + c.ry + 2} Q${c.hx - c.rx + 12},${c.hy + c.ry - 4} ${c.hx - c.rx + 8},${c.hy + 30} Z`} fill="#2A2E3A" {...ol4} />,
  torso: (c) => <circle cx={0} cy={c.tTop + 26} r={10} fill="none" stroke={RING_BLUE} strokeWidth={4} />,
};

/* ── props ───────────────────────────────────────────────────────────── */
/** the Ten Rings, worn on a forearm (5 per arm); glow 0..1 */
export const ringsOn = (glow = 1, col = RING_BLUE): HeldProp => ({ x, y, ang, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${-ang})`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(0 ${-12 - i * 11})`}>
        <ellipse cx={0} cy={0} rx={24} ry={8} fill="none" stroke={col} strokeWidth={14} opacity={0.3 * glow * (0.7 + 0.3 * Math.sin(t * 8 + i))} />
        <ellipse cx={0} cy={0} rx={22} ry={7} fill="none" stroke={RING_IRON} strokeWidth={7} />
        <ellipse cx={0} cy={0} rx={22} ry={7} fill="none" stroke={col} strokeWidth={2.5} opacity={0.5 + 0.5 * glow} />
      </g>
    ))}
  </g>
);
/** one ring, flying or floating (big, front view) */
export const Ring: React.FC<{ x: number; y: number; r?: number; t: number; glow?: number; tilt?: number; col?: string }> = ({ x, y, r = 46, t, glow = 1, tilt = 0.35, col = RING_BLUE }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${tilt})`}>
    <circle r={r + 10} fill="none" stroke={col} strokeWidth={22} opacity={0.25 * glow} />
    <circle r={r} fill="none" stroke={INK} strokeWidth={20} />
    <circle r={r} fill="none" stroke={RING_IRON} strokeWidth={13} />
    <circle r={r} fill="none" stroke={col} strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(t * 9)} />
  </g>
);
/** jade pendant on a cord */
export const Pendant: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20,-60 Q0,-30 0,-20 Q0,-30 20,-60" stroke="#8A1E24" strokeWidth={4} fill="none" />
    {glow > 0 && <circle cx={0} cy={0} r={40} fill="rgba(110,230,160,0.35)" opacity={glow} />}
    <path d="M0,-22 Q26,-6 16,18 Q0,30 -16,18 Q-26,-6 0,-22 Z" fill="#5AB88A" {...ol} />
    <circle cx={0} cy={2} r={7} fill="#2E7A54" />
  </g>
);
export const pendantHeld: HeldProp = ({ x, y }) => <Pendant x={x} y={y + 20} s={0.8} />;
export const ropeDart: HeldProp = ({ x, y, t }) => (
  <g>
    <path d={`M${x},${y} q${30 + Math.sin(t * 6) * 20},40 ${70},${-10}`} stroke="#8A1E24" strokeWidth={4} fill="none" />
    <path d={`M${x + 70},${y - 10} l18,-8 l-6,18 Z`} fill="#C8CCD4" {...ol4} />
  </g>
);
export const razorBlade: HeldProp = ({ x, y, ang }) => (
  <g transform={`translate(${x} ${y}) rotate(${-ang})`}>
    <rect x={-14} y={-10} width={28} height={18} rx={4} fill="#3A3E46" {...ol4} />
    <path d="M-8,6 L8,6 L6,130 L0,150 L-6,130 Z" fill="#D8DCE4" {...ol4} />
    <path d="M0,12 L0,128" stroke="#A8B0BC" strokeWidth={2} />
  </g>
);
export const bambooPole: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-30)`}>
    <rect x={-7} y={-150} width={14} height={300} rx={6} fill="#8AB84A" {...ol4} />
    {[-100, -30, 40, 110].map((k) => <line key={k} x1={-7} y1={k} x2={7} y2={k} stroke="#4A6A24" strokeWidth={4} />)}
  </g>
);
export const mic: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-25)`}>
    <rect x={-7} y={-40} width={14} height={46} rx={5} fill="#2A2A30" {...ol4} />
    <circle cx={0} cy={-50} r={15} fill="#C8CCD4" {...ol4} />
  </g>
);
export const carKeys: HeldProp = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y + 6}) rotate(${Math.sin(t * 7) * 18})`}>
    <circle cx={0} cy={0} r={9} fill="none" stroke="#C8CCD4" strokeWidth={4} />
    <rect x={-8} y={6} width={16} height={26} rx={5} fill="#2A2A30" {...ol4} />
    <path d="M10,4 l26,0 l0,6 l-6,0 l0,6 l-6,0" stroke="#C8B060" strokeWidth={5} fill="none" />
  </g>
);
/** a light wooden bow + arrow nocked (Katy) */
export const katyBow: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M10,-90 Q60,0 10,90" stroke="#8A5A2A" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M10,-90 L10,90" stroke="#E8E2D6" strokeWidth={2} />
    <path d="M-40,0 L70,0" stroke="#6A4A2A" strokeWidth={4} />
    <path d="M70,0 l-14,-8 l0,16 Z" fill="#C8CCD4" {...ol4} />
  </g>
);
/** a baby in a red blanket */
export const babyHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x - 10} ${y - 10})`}>
    <ellipse cx={0} cy={0} rx={34} ry={24} fill="#C8343A" {...ol4} />
    <circle cx={-18} cy={-14} r={18} fill={SK.light} {...ol4} />
    <path d="M-24,-14 q3,3 6,0 M-14,-14 q3,3 6,0" stroke={INK} strokeWidth={2.5} fill="none" />
  </g>
);
