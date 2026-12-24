import React from "react";
import { CAP, HULK_LOOK, IRONMAN, TONY } from "./cast";
import { CAP_IW, STONES, THOR_IW, WIDOW_IW } from "./castIW";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Avengers: Endgame (2019) chibi cast — our own designs on the shared rig. */

const SK = { light: "#F6CFAE", fair: "#F9D9BE", tan: "#E2AD86", dark: "#8A5A3C", deep: "#5E3B26" };
const ol = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
const ol4 = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const hairCap = (c: Ctx, col: string, line = -6) => (
  <path d={`M${c.hx - c.rx - 4},${c.hy + line + 14} Q${c.hx - c.rx},${c.hy - c.ry - 10} ${c.hx},${c.hy - c.ry - 8} Q${c.hx + c.rx},${c.hy - c.ry - 10} ${c.hx + c.rx + 4},${c.hy + line + 14} Q${c.hx + c.rx * 0.6},${c.hy + line - 14} ${c.hx},${c.hy + line - 20} Q${c.hx - c.rx * 0.6},${c.hy + line - 14} ${c.hx - c.rx - 4},${c.hy + line + 14} Z`} fill={col} />
);
const beard = (c: Ctx, col: string, k = 1) => (
  <path d={`M${c.hx - 52},${c.hy + 24} Q${c.hx - 48},${c.hy + 70 * k} ${c.hx},${c.hy + 74 * k} Q${c.hx + 48},${c.hy + 70 * k} ${c.hx + 52},${c.hy + 24} Q${c.hx + 30},${c.hy + 52} ${c.hx},${c.hy + 52} Q${c.hx - 30},${c.hy + 52} ${c.hx - 52},${c.hy + 24} Z`} fill={col} />
);
const belt = (c: Ctx, col: string, buckle?: string) => (
  <>
    <rect x={-c.tw / 2 + 2} y={c.tBot - 16} width={c.tw - 4} height={13} fill={col} {...ol4} />
    {buckle && <rect x={-9} y={c.tBot - 18} width={18} height={17} rx={3} fill={buckle} {...ol4} />}
  </>
);
const glasses = (c: Ctx, col = INK, dark = false) => {
  const sx = c.look * 7;
  return (
    <g fill={dark ? "#1E1B28" : "rgba(255,255,255,0.18)"} stroke={col} strokeWidth={4}>
      <rect x={c.hx - 25 + sx - 17} y={c.hy - 4} width={34} height={26} rx={9} />
      <rect x={c.hx + 25 + sx - 17} y={c.hy - 4} width={34} height={26} rx={9} />
      <line x1={c.hx - 8 + sx} y1={c.hy + 6} x2={c.hx + 8 + sx} y2={c.hy + 6} />
    </g>
  );
};
const starChest = (c: Ctx, fill: string) => {
  const y = c.tTop + 24;
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 ? 6 : 15;
    return `${Math.cos(a) * r},${y + Math.sin(a) * r}`;
  }).join(" ");
  return <polygon points={p} fill={fill} stroke={INK} strokeWidth={3} />;
};

export const CMARVEL: Look = {
  skin: SK.fair, body: "#2D3F8E", arm: "#C8303A", fore: "#2D3F8E", hand: "#C8303A", leg: "#2D3F8E", shin: "#C8303A", boot: "#C8303A",
  brow: "#B88A4A",
  headBack: (c) => <path d={`M${c.hx - c.rx - 6},${c.hy - 6} Q${c.hx - c.rx - 12},${c.hy + 60} ${c.hx - c.rx + 14},${c.hy + 76} L${c.hx + c.rx - 14},${c.hy + 76} Q${c.hx + c.rx + 12},${c.hy + 60} ${c.hx + c.rx + 6},${c.hy - 6} Z`} fill="#E8C86A" {...ol} />,
  headClip: (c) => hairCap(c, "#E8C86A", -12),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 6},${c.tTop + 4} L0,${c.tTop + 40} L${c.tw / 2 - 6},${c.tTop + 4}`} fill="none" stroke="#C8303A" strokeWidth={8} />
      {starChest(c, "#F2C040")}
      {belt(c, "#C8303A", "#F2C040")}
    </>
  ),
};
export const NEBULA: Look = {
  skin: "#4E73B0", body: "#2A2834", arm: "#4E73B0", fore: "#2A2834", hand: "#4E73B0", leg: "#2A2834", boot: "#1C1A22",
  brow: "#2C4778", eyeColor: "#111",
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx},${c.hy - 20} Q${c.hx - 20},${c.hy - 60} ${c.hx + 10},${c.hy - c.ry}`} stroke="#9AA8C8" strokeWidth={10} fill="none" />
      <path d={`M${c.hx + 20},${c.hy - c.ry + 6} L${c.hx + 50},${c.hy - 30} L${c.hx + c.rx},${c.hy - 10}`} stroke="#2C4778" strokeWidth={4} fill="none" />
      <ellipse cx={c.hx - 40} cy={c.hy - 30} rx={22} ry={12} fill="#7A3A9A" opacity={0.5} />
    </>
  ),
  torso: (c) => belt(c, "#3A3844"),
};
export const ANTMAN: Look = {
  skin: SK.light, body: "#B3262E", arm: "#B3262E", fore: "#2A2A30", hand: "#2A2A30", leg: "#B3262E", shin: "#2A2A30", boot: "#2A2A30",
  headClip: (c) => hairCap(c, "#5A3A28", -14),
  headTop: (c) => <path d={`M${c.hx - 40},${c.hy - 44} Q${c.hx},${c.hy - 86} ${c.hx + 46},${c.hy - 50} Q${c.hx + 10},${c.hy - 52} ${c.hx - 40},${c.hy - 44} Z`} fill="#5A3A28" />,
  torso: (c) => (
    <>
      <path d={`M-10,${c.tTop} L-10,${c.tBot} M10,${c.tTop} L10,${c.tBot}`} stroke="#2A2A30" strokeWidth={8} />
      <circle cx={0} cy={c.tTop + 26} r={12} fill="#B8BEC8" {...ol4} />
      {belt(c, "#2A2A30", "#B8BEC8")}
    </>
  ),
};
export const RONIN: Look = {
  skin: SK.tan, body: "#1E1E24", arm: "#1E1E24", hand: "#1E1E24", leg: "#1E1E24", boot: "#141418",
  headBack: (c) => <path d={`M${c.hx - c.rx - 14},${c.hy + 50} Q${c.hx - c.rx - 20},${c.hy - c.ry - 20} ${c.hx},${c.hy - c.ry - 24} Q${c.hx + c.rx + 20},${c.hy - c.ry - 20} ${c.hx + c.rx + 14},${c.hy + 50} Z`} fill="#24242C" {...ol} />,
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx},${c.hy - 10} Q${c.hx},${c.hy - 40} ${c.hx + c.rx},${c.hy - 10} L${c.hx + c.rx},${c.hy - c.ry - 10} L${c.hx - c.rx},${c.hy - c.ry - 10} Z`} fill="#24242C" />
      <path d={`M${c.hx - c.rx},${c.hy + 26} L${c.hx + c.rx},${c.hy + 26} L${c.hx + c.rx},${c.hy + c.ry + 10} L${c.hx - c.rx},${c.hy + c.ry + 10} Z`} fill="#24242C" />
    </>
  ),
  torso: (c) => belt(c, "#2E2E36", "#B8BEC8"),
};
export const FATTHOR: Look = {
  ...THOR_IW, body: "#6E6A60", arm: SK.fair, fore: SK.fair, leg: "#4A4E5A", boot: "#3A2C24", bulk: 1.6, limb: 1.25, back: undefined,
  headBack: (c) => <path d={`M${c.hx - c.rx - 8},${c.hy - 10} Q${c.hx - c.rx - 22},${c.hy + 70} ${c.hx - c.rx + 4},${c.hy + 90} L${c.hx + c.rx - 4},${c.hy + 90} Q${c.hx + c.rx + 22},${c.hy + 70} ${c.hx + c.rx + 8},${c.hy - 10} Z`} fill="#D9B45A" {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, "#D9B45A", -16)}
      {beard(c, "#D9B45A", 1.25)}
    </>
  ),
  headTop: (c) => (
    <>
      {glasses(c, INK, true)}
      <MouthShape c={c} y={c.hy + 40} />
    </>
  ),
  torso: (c) => (
    <>
      <ellipse cx={0} cy={c.tBot - 26} rx={c.tw * 0.36} ry={28} fill={SK.fair} {...ol4} />
      <path d={`M${-c.tw / 2 + 4},${c.tTop} L${-c.tw * 0.18},${c.tBot} M${c.tw / 2 - 4},${c.tTop} L${c.tw * 0.18},${c.tBot}`} stroke="#5A564E" strokeWidth={8} />
    </>
  ),
};
export const SMARTHULK: Look = {
  ...HULK_LOOK, body: "#C9B590", arm: "#C9B590", fore: "#5EA545", leg: "#4A4E5A", shin: "#4A4E5A", boot: "#2E2A26",
  headClip: (c) => (
    <>
      {hairCap(c, "#3A3A3E", -18)}
      <path d={`M${c.hx - c.rx},${c.hy - 4} Q${c.hx - c.rx + 6},${c.hy - 30} ${c.hx - c.rx + 18},${c.hy - 36}`} stroke="#9A9AA0" strokeWidth={8} fill="none" />
    </>
  ),
  headTop: (c) => glasses(c),
  torso: (c) => (
    <>
      <path d={`M-16,${c.tTop} L0,${c.tTop + 30} L16,${c.tTop}`} fill="#E8E2D6" {...ol4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={0} cy={c.tTop + 40 + i * 14} r={3.5} fill={INK} />)}
    </>
  ),
};
export const WARMACHINE: Look = {
  ...IRONMAN, body: "#6E737C", arm: "#6E737C", fore: "#4A4E56", hand: "#6E737C", leg: "#4A4E56", shin: "#6E737C", boot: "#4A4E56", headFill: "#6E737C",
  torso: (c) => (
    <>
      <circle cx={0} cy={c.tTop + 28} r={11} fill="#E9FDFF" stroke={INK} strokeWidth={4} />
      <rect x={c.tw / 2 - 20} y={c.tTop - 26} width={16} height={30} rx={4} fill="#4A4E56" {...ol4} />
      <line x1={c.tw / 2 - 12} y1={c.tTop - 26} x2={c.tw / 2 - 12} y2={c.tTop - 46} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </>
  ),
};
export const OLDCAP: Look = {
  ...CAP_IW, body: "#7A5A3E", arm: "#7A5A3E", hand: "#E8C2A0", leg: "#4A4038", boot: "#2E2620", skin: "#E8C2A0",
  headClip: (c) => (
    <>
      {hairCap(c, "#EDEDED", -14)}
      <path d={`M${c.hx - 40},${c.hy - 22} q8,-4 16,0 M${c.hx + 24},${c.hy - 22} q8,-4 16,0 M${c.hx - 50},${c.hy + 40} q6,6 12,4 M${c.hx + 38},${c.hy + 44} q6,-2 12,-4`} stroke="#B8906E" strokeWidth={3} fill="none" />
    </>
  ),
  headTop: (c) => <MouthShape c={c} />,
  torso: (c) => <path d={`M-16,${c.tTop} L0,${c.tTop + 30} L16,${c.tTop}`} fill="#E8E2D6" {...ol4} />,
};
export const SAM: Look = {
  skin: SK.deep, body: "#4A4E5A", arm: "#4A4E5A", hand: "#2A2A30", leg: "#4A4E5A", boot: "#2A2A30",
  back: (c) => (
    <>
      {[-1, 1].map((s) => <path key={s} d={`M${s * 20},${c.tTop + 10} Q${s * 120},${c.tTop - 60} ${s * 170},${c.tTop - 10} L${s * 150},${c.tTop + 20} L${s * 120},${c.tTop + 10} L${s * 110},${c.tTop + 40} L${s * 80},${c.tTop + 30} Z`} fill="#B8BEC8" {...ol} />)}
    </>
  ),
  headClip: (c) => hairCap(c, "#1E1B1A", -20),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 6},${c.tTop + 8} L${c.tw / 2 - 6},${c.tTop + 8}`} stroke="#C8303A" strokeWidth={8} />
      {belt(c, "#2A2A30")}
    </>
  ),
};
export const RESCUE: Look = {
  ...IRONMAN, body: "#3E6FB0", arm: "#3E6FB0", fore: "#B8BEC8", hand: "#3E6FB0", leg: "#B8BEC8", shin: "#3E6FB0", boot: "#3E6FB0", headFill: "#3E6FB0",
};
export const MORGAN: Look = {
  skin: SK.light, body: "#8E6AC8", arm: "#8E6AC8", hand: SK.light, leg: "#8E6AC8", boot: "#E5333B", scale: 0.5,
  headBack: (c) => <>{[-1, 1].map((s) => <circle key={s} cx={c.hx + s * (c.rx + 8)} cy={c.hy - 10} r={22} fill="#5A3A28" {...ol} />)}</>,
  headClip: (c) => hairCap(c, "#5A3A28", -10),
};
export const PEGGY: Look = {
  skin: SK.fair, body: "#3E5C9A", arm: "#3E5C9A", hand: SK.fair, leg: "#3E5C9A", boot: "#2A2A30",
  headBack: (c) => <path d={`M${c.hx - c.rx - 8},${c.hy} Q${c.hx - c.rx - 16},${c.hy + 60} ${c.hx - c.rx + 14},${c.hy + 70} L${c.hx + c.rx - 14},${c.hy + 70} Q${c.hx + c.rx + 16},${c.hy + 60} ${c.hx + c.rx + 8},${c.hy} Z`} fill="#5A3A28" {...ol} />,
  headClip: (c) => hairCap(c, "#5A3A28", -10),
};
/** white-and-red quantum suit over any look (keeps head) */
export const quantum = (l: Look): Look => ({ ...l, body: "#F2F2F2", arm: "#F2F2F2", fore: "#C8303A", hand: "#F2F2F2", leg: "#F2F2F2", shin: "#C8303A", boot: "#2A2A30", armL: undefined, foreL: undefined, handL: undefined, back: undefined, torso: (c) => <>{[-1, 1].map((s) => <path key={s} d={`M${s * 8},${c.tTop} L${s * 22},${c.tBot}`} stroke="#C8303A" strokeWidth={6} />)}</>, over: undefined });
export const CAP_Q = quantum(CAP_IW), TONY_Q = quantum(TONY), WIDOW_Q = quantum(WIDOW_IW), HAWK_Q = quantum({ ...RONIN, headBack: undefined, headClip: (c) => hairCap(c, "#7A5B3A", -14) }), THOR_Q = quantum(FATTHOR), ANT_Q = quantum(ANTMAN), HULK_Q = quantum(SMARTHULK), NEB_Q = quantum(NEBULA);
export const CAP2012 = CAP;

/* ── props ──────────────────────────────────────────────────────────────── */
/** iron Nano Gauntlet (silver + red) with stones */
export const NanoGauntletArt: React.FC<{ x: number; y: number; lit?: number; s?: number; t?: number; glow?: number }> = ({ x, y, lit = 6, s = 1, t = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle r={80} fill="#FFE9A8" opacity={0.5 * glow} />}
    <rect x={-26} y={-30} width={52} height={50} rx={16} fill="#B8BEC8" stroke={INK} strokeWidth={5} />
    <rect x={-26} y={4} width={52} height={10} fill="#C8303A" />
    {[-15, -5, 5, 15].map((fx) => <rect key={fx} x={fx - 5} y={-46} width={10} height={20} rx={5} fill="#B8BEC8" stroke={INK} strokeWidth={3.5} />)}
    {STONES.map((col, i) => {
      const pos = [[-15, -40], [-5, -40], [5, -40], [15, -40], [-26, -6], [0, -6]][i];
      return <circle key={i} cx={pos[0]} cy={pos[1]} r={i === 5 ? 8 : 5} fill={i < lit ? col : "#7A7F88"} stroke={INK} strokeWidth={2} opacity={i < lit ? 0.85 + 0.15 * Math.sin(t * 6 + i) : 1} />;
    })}
  </g>
);
export const nanoGauntlet = (lit = 6, glow = 0): HeldProp => ({ x, y, t }) => <NanoGauntletArt x={x} y={y} lit={lit} t={t} glow={glow} s={1.1} />;
/** stones on Tony's own hand (the nanotech grab) */
export const stonesHand = (glow = 1): HeldProp => ({ x, y, t }) => (
  <g>
    <circle cx={x} cy={y} r={60} fill="#FFE9A8" opacity={0.5 * glow} />
    {STONES.map((c, i) => (
      <circle key={i} cx={x - 20 + (i % 3) * 20} cy={y - 10 + Math.floor(i / 3) * 18} r={7} fill={c} stroke={INK} strokeWidth={2} opacity={0.85 + 0.15 * Math.sin(t * 8 + i)} />
    ))}
  </g>
);
export const BrokenShieldArt: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 46 }) => (
  <g transform={`translate(${x} ${y})`}>
    <clipPath id="brk">
      <path d={`M${-r - 5},${-r - 5} L${r * 0.5},${-r - 5} L${r * 0.1},${-r * 0.2} L${r * 0.4},${r * 0.3} L${-r * 0.1},${r + 5} L${-r - 5},${r + 5} Z`} />
    </clipPath>
    <g clipPath="url(#brk)">
      <circle r={r} fill="#C8303A" stroke={INK} strokeWidth={5} />
      <circle r={r * 0.76} fill="#F2F2F2" />
      <circle r={r * 0.52} fill="#C8303A" />
      <circle r={r * 0.3} fill="#2E57A8" />
    </g>
    <path d={`M${r * 0.5},${-r} L${r * 0.1},${-r * 0.2} L${r * 0.4},${r * 0.3} L${-r * 0.1},${r}`} stroke={INK} strokeWidth={5} fill="none" />
  </g>
);
export const brokenShield: HeldProp = ({ x, y, side }) => <BrokenShieldArt x={x + side * 6} y={y + 4} />;
export const ArcReactor: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={60} fill="#9FF3FF" opacity={0.35 * on} />
    <circle r={34} fill="#C9D2DC" stroke={INK} strokeWidth={5} />
    <circle r={22} fill={on > 0.2 ? "#E9FDFF" : "#7A8896"} stroke={INK} strokeWidth={4} />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={-22} x2={0} y2={-32} stroke={INK} strokeWidth={4} transform={`rotate(${i * 45})`} />)}
  </g>
);

export const EG_CAST = { cmarvel: CMARVEL, nebula: NEBULA, antman: ANTMAN, ronin: RONIN, fatthor: FATTHOR, smarthulk: SMARTHULK, warmachine: WARMACHINE, oldcap: OLDCAP, sam: SAM, rescue: RESCUE, morgan: MORGAN, peggy: PEGGY, capQ: CAP_Q, tonyQ: TONY_Q, widowQ: WIDOW_Q } as const;
