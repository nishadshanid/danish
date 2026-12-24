import React from "react";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* The Avengers (2012) chibi cast — our own designs on the shared rig.
   Head: centre (hx, hy), radii (rx, ry) ≈ (72, 66). Eyes at hy+10, brows hy-8, mouth hy+36. Torso tTop…tBot, width tw. */

const SK = { light: "#F6CFAE", fair: "#F9D9BE", tan: "#E2AD86", dark: "#8A5A3C" };
const ol = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
const ol4 = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/* ── shared bits ───────────────────────────────────────────────────────── */
const belt = (c: Ctx, col: string, buckle?: string) => (
  <>
    <rect x={-c.tw / 2 + 2} y={c.tBot - 16} width={c.tw - 4} height={13} fill={col} {...ol4} />
    {buckle && <rect x={-9} y={c.tBot - 18} width={18} height={17} rx={3} fill={buckle} {...ol4} />}
  </>
);
const hairCap = (c: Ctx, col: string, line = -6) => (
  <path d={`M${c.hx - c.rx - 4},${c.hy + line + 14} Q${c.hx - c.rx},${c.hy - c.ry - 10} ${c.hx},${c.hy - c.ry - 8} Q${c.hx + c.rx},${c.hy - c.ry - 10} ${c.hx + c.rx + 4},${c.hy + line + 14} Q${c.hx + c.rx * 0.6},${c.hy + line - 14} ${c.hx},${c.hy + line - 20} Q${c.hx - c.rx * 0.6},${c.hy + line - 14} ${c.hx - c.rx - 4},${c.hy + line + 14} Z`} fill={col} />
);
const glasses = (c: Ctx, col = INK) => {
  const sx = c.look * 7;
  return (
    <g fill="rgba(255,255,255,0.18)" stroke={col} strokeWidth={4}>
      <rect x={c.hx - 25 + sx - 16} y={c.hy - 4} width={32} height={26} rx={9} />
      <rect x={c.hx + 25 + sx - 16} y={c.hy - 4} width={32} height={26} rx={9} />
      <line x1={c.hx - 9 + sx} y1={c.hy + 6} x2={c.hx + 9 + sx} y2={c.hy + 6} />
    </g>
  );
};
const goatee = (c: Ctx, col: string) => {
  const mx = c.hx + c.look * 8;
  return (
    <>
      <path d={`M${mx - 20},${c.hy + 30} Q${mx},${c.hy + 22} ${mx + 20},${c.hy + 30}`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M${mx - 9},${c.hy + 48} Q${mx},${c.hy + 62} ${mx + 9},${c.hy + 48} Z`} fill={col} />
    </>
  );
};

/* ── Iron Man ──────────────────────────────────────────────────────────── */
const IRON_RED = "#C9262F", GOLD = "#F2B634";
const arc = (c: Ctx) => (
  <>
    <circle cx={0} cy={c.tTop + 28} r={17} fill="#9FF3FF" opacity={0.45} />
    <circle cx={0} cy={c.tTop + 28} r={11} fill="#E9FDFF" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={c.tTop + 28} r={5} fill="#7FE3FF" />
  </>
);
const ironTorso = (c: Ctx) => (
  <>
    <path d={`M${-c.tw / 2 + 8},${c.tBot - 22} L${-14},${c.tBot - 4} L${14},${c.tBot - 4} L${c.tw / 2 - 8},${c.tBot - 22} L${c.tw / 2 - 8},${c.tBot - 12} L${14},${c.tBot + 2} L${-14},${c.tBot + 2} L${-c.tw / 2 + 8},${c.tBot - 12} Z`} fill={GOLD} {...ol4} />
    {arc(c)}
  </>
);
export const IRONMAN: Look = {
  skin: SK.light, body: IRON_RED, arm: IRON_RED, fore: GOLD, hand: IRON_RED, leg: GOLD, shin: IRON_RED, boot: IRON_RED,
  helmet: true, headFill: IRON_RED,
  torso: ironTorso,
  headTop: (c) => {
    const sx = c.look * 7;
    const angry = c.eyes === "angry";
    const off = c.eyes === "closed" || c.eyes === "dizzy";
    return (
      <>
        <path d={`M${c.hx - 46 + sx},${c.hy - 18} Q${c.hx + sx},${c.hy - 28} ${c.hx + 46 + sx},${c.hy - 18} L${c.hx + 44 + sx},${c.hy + 30} Q${c.hx + 34 + sx},${c.hy + 60} ${c.hx + sx},${c.hy + 64} Q${c.hx - 34 + sx},${c.hy + 60} ${c.hx - 44 + sx},${c.hy + 30} Z`} fill={GOLD} {...ol} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M${c.hx + s * 34 + sx - 13},${c.hy + 4 + (angry ? s * -1 * 0 : 0)} L${c.hx + s * 34 + sx + 13},${c.hy + 4 + (angry ? (s === -1 ? 5 : -5) : 0)} L${c.hx + s * 34 + sx + 11},${c.hy + 12} L${c.hx + s * 34 + sx - 11},${c.hy + 12} Z`} fill={off ? "#555" : "#EFFFFF"} stroke={INK} strokeWidth={3} />
            {!off && <ellipse cx={c.hx + s * 34 + sx} cy={c.hy + 8} rx={20} ry={10} fill="#BDF6FF" opacity={0.35} />}
          </g>
        ))}
        <line x1={c.hx - 14 + sx} y1={c.hy + 46} x2={c.hx + 14 + sx} y2={c.hy + 46} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </>
    );
  },
};
/** Tony with the helmet off (Stark Tower, shawarma) */
export const TONY: Look = {
  ...IRONMAN, helmet: false, headFill: undefined, skin: SK.light,
  headBack: undefined,
  headClip: (c) => hairCap(c, "#2B211C", -12),
  headTop: (c) => (
    <>
      <path d={`M${c.hx - 50},${c.hy - 44} Q${c.hx - 10},${c.hy - 92} ${c.hx + 46},${c.hy - 56} Q${c.hx + 20},${c.hy - 58} ${c.hx + 8},${c.hy - 40} Q${c.hx - 20},${c.hy - 52} ${c.hx - 50},${c.hy - 44} Z`} fill="#2B211C" />
      {goatee(c, "#2B211C")}
      <MouthShape c={c} />
    </>
  ),
};

/* ── Captain America ───────────────────────────────────────────────────── */
const CAP_BLUE = "#2E57A8", CAP_RED = "#C8303A";
const star = (x: number, y: number, r: number, fill = "#fff") => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return <polygon points={p} fill={fill} {...ol4} strokeWidth={3} />;
};
export const CAP: Look = {
  skin: SK.fair, body: CAP_BLUE, arm: CAP_BLUE, fore: "#8B4E2B", hand: "#8B4E2B", leg: CAP_BLUE, boot: "#8B4E2B",
  headFill: CAP_BLUE,
  headClip: (c) => (
    <path d={`M${c.hx - 52},${c.hy - 14} Q${c.hx},${c.hy - 26} ${c.hx + 52},${c.hy - 14} L${c.hx + 56},${c.hy + 28} Q${c.hx + 50},${c.hy + 70} ${c.hx},${c.hy + 72} Q${c.hx - 50},${c.hy + 70} ${c.hx - 56},${c.hy + 28} Z`} fill={SK.fair} stroke={INK} strokeWidth={4} />
  ),
  brow: "#B88A4A",
  headTop: (c) => (
    <>
      <text x={c.hx} y={c.hy - 30} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill="#fff" stroke={INK} strokeWidth={2.5} paintOrder="stroke">A</text>
      {[-1, 1].map((s) => (
        <path key={s} d={`M${c.hx + s * 58},${c.hy - 22} l${s * 18},-10 l${-s * 4},10 l${s * 10},-2 l${-s * 6},10 Z`} fill="#fff" {...ol4} strokeWidth={3} />
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <clipPath id={`cs${c.uid}`}>
        <rect x={-c.tw / 2} y={c.tTop + 44} width={c.tw} height={c.tBot - c.tTop - 50} />
      </clipPath>
      <g clipPath={`url(#cs${c.uid})`}>
        {[-24, -8, 8, 24].map((x, i) => (
          <rect key={x} x={x - 8} y={c.tTop + 40} width={16} height={60} fill={i % 2 ? "#fff" : CAP_RED} />
        ))}
      </g>
      {star(0, c.tTop + 24, 15)}
      {belt(c, "#8B4E2B", "#D8B25A")}
    </>
  ),
};

/* ── Thor ──────────────────────────────────────────────────────────────── */
const THOR_HAIR = "#EBC35A";
export const THOR: Look = {
  skin: SK.fair, body: "#3B404D", arm: SK.fair, fore: "#59606E", hand: SK.fair, leg: "#2C303A", boot: "#4A505C",
  bulk: 1.08, brow: "#B9902F",
  back: (c) => (
    <path d={`M${-c.tw / 2 - 2},${c.tTop + 6} Q${-c.tw / 2 - 40},${c.tBot + 40} ${-c.tw / 2 - 30},${c.tBot + 70} L${c.tw / 2 + 30},${c.tBot + 70} Q${c.tw / 2 + 40},${c.tBot + 40} ${c.tw / 2 + 2},${c.tTop + 6} Z`} fill="#B3262E" {...ol} />
  ),
  headBack: (c) => (
    <path d={`M${c.hx - c.rx - 8},${c.hy - 10} Q${c.hx - c.rx - 22},${c.hy + 70} ${c.hx - c.rx + 4},${c.hy + 92} L${c.hx + c.rx - 4},${c.hy + 92} Q${c.hx + c.rx + 22},${c.hy + 70} ${c.hx + c.rx + 8},${c.hy - 10} Z`} fill={THOR_HAIR} {...ol} />
  ),
  headClip: (c) => (
    <>
      {hairCap(c, THOR_HAIR, -14)}
      <path d={`M${c.hx - 46},${c.hy + 34} Q${c.hx - 40},${c.hy + 70} ${c.hx},${c.hy + 72} Q${c.hx + 40},${c.hy + 70} ${c.hx + 46},${c.hy + 34} Q${c.hx + 30},${c.hy + 58} ${c.hx},${c.hy + 58} Q${c.hx - 30},${c.hy + 58} ${c.hx - 46},${c.hy + 34} Z`} fill="#D9AE4A" opacity={0.8} />
    </>
  ),
  headTop: (c) => (
    <>
      <path d={`M${c.hx - c.rx},${c.hy - 6} Q${c.hx - c.rx + 6},${c.hy + 30} ${c.hx - c.rx + 14},${c.hy + 40}`} stroke={THOR_HAIR} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M${c.hx + c.rx},${c.hy - 6} Q${c.hx + c.rx - 6},${c.hy + 30} ${c.hx + c.rx - 14},${c.hy + 40}`} stroke={THOR_HAIR} strokeWidth={16} fill="none" strokeLinecap="round" />
      <MouthShape c={c} />
    </>
  ),
  torso: (c) => (
    <>
      {[-1, 1].flatMap((s) => [0, 1, 2].map((r) => <circle key={`${s}${r}`} cx={s * 18} cy={c.tTop + 16 + r * 20} r={7.5} fill="#C9CED6" {...ol4} strokeWidth={3} />))}
      {belt(c, "#2A2D35")}
    </>
  ),
};

/* ── Hulk + Banner ─────────────────────────────────────────────────────── */
const HULK = "#5EA545";
export const HULK_LOOK: Look = {
  skin: HULK, body: HULK, arm: HULK, hand: HULK, leg: "#6A3E91", shin: HULK, boot: HULK,
  bulk: 1.7, limb: 1.65, scale: 1.35, headK: 0.9, brow: "#1E1B28",
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx - 4},${c.hy - 14} Q${c.hx - 30},${c.hy - 44} ${c.hx - 10},${c.hy - 26} Q${c.hx + 10},${c.hy - 50} ${c.hx + 30},${c.hy - 30} Q${c.hx + 50},${c.hy - 48} ${c.hx + c.rx + 4},${c.hy - 10} L${c.hx + c.rx},${c.hy - c.ry - 10} L${c.hx - c.rx},${c.hy - c.ry - 10} Z`} fill="#20232A" />
      <rect x={c.hx - 46} y={c.hy - 14} width={92} height={9} rx={4} fill="#3F7A2E" opacity={0.7} />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M${-30},${c.tTop + 26} Q${-15},${c.tTop + 40} ${-2},${c.tTop + 26} M${2},${c.tTop + 26} Q${15},${c.tTop + 40} ${30},${c.tTop + 26}`} stroke="#2F6A22" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M${-c.tw / 2 + 4},${c.tBot - 14} L${c.tw / 2 - 4},${c.tBot - 14} L${c.tw / 2 - 2},${c.tBot + 2} L${-c.tw / 2 + 2},${c.tBot + 2} Z`} fill="#6A3E91" {...ol4} />
    </>
  ),
};
export const BANNER: Look = {
  skin: SK.light, body: "#7E5FA6", arm: "#7E5FA6", hand: SK.light, leg: "#6B5544", boot: "#3A2C24",
  headClip: (c) => hairCap(c, "#4A4346", -10),
  headTop: (c) => (
    <>
      {[-50, -28, -4, 20, 44].map((x, i) => <circle key={x} cx={c.hx + x} cy={c.hy - c.ry + 8 + (i % 2) * 6} r={16} fill="#4A4346" />)}
      {glasses(c)}
    </>
  ),
  torso: (c) => <path d={`M-14,${c.tTop - 1} L0,${c.tTop + 16} L14,${c.tTop - 1}`} fill="#fff" {...ol4} />,
};

/* ── Black Widow ───────────────────────────────────────────────────────── */
const WIDOW_HAIR = "#C23A2C";
export const WIDOW: Look = {
  skin: SK.fair, body: "#24252D", arm: "#24252D", fore: "#24252D", hand: "#2E2F38", leg: "#24252D", boot: "#1A1B21",
  brow: "#8E2A20",
  headBack: (c) => (
    <>
      {[-1, 1].map((s) => (
        <circle key={s} cx={c.hx + s * (c.rx - 2)} cy={c.hy + 34} r={30} fill={WIDOW_HAIR} {...ol} />
      ))}
      <ellipse cx={c.hx} cy={c.hy - 8} rx={c.rx + 14} ry={c.ry + 6} fill={WIDOW_HAIR} {...ol} />
    </>
  ),
  headClip: (c) => (
    <path d={`M${c.hx - c.rx - 6},${c.hy + 20} Q${c.hx - c.rx},${c.hy - c.ry - 10} ${c.hx + 10},${c.hy - c.ry - 6} Q${c.hx + c.rx + 6},${c.hy - c.ry} ${c.hx + c.rx + 6},${c.hy + 4} Q${c.hx + 40},${c.hy - 34} ${c.hx - 6},${c.hy - 28} Q${c.hx - 40},${c.hy - 20} ${c.hx - c.rx + 10},${c.hy + 20} Z`} fill={WIDOW_HAIR} />
  ),
  torso: (c) => (
    <>
      {belt(c, "#3A3B45")}
      <path d={`M0,${c.tBot - 19} l-8,-6 h16 Z M0,${c.tBot - 17} l-8,6 h16 Z`} fill="#E23A3A" />
      <line x1={-10} y1={c.tTop + 2} x2={8} y2={c.tTop + 40} stroke="#454652" strokeWidth={3} />
    </>
  ),
};

/* ── Hawkeye ───────────────────────────────────────────────────────────── */
export const HAWKEYE: Look = {
  skin: SK.tan, body: "#3D3350", arm: SK.tan, fore: "#2B2533", hand: "#2B2533", leg: "#2E2838", boot: "#1F1B26",
  back: (c) => (
    <g transform={`rotate(-24 0 ${c.tTop + 40})`}>
      <rect x={18} y={c.tTop - 32} width={22} height={74} rx={6} fill="#5A3A28" {...ol4} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${23 + i * 6},${c.tTop - 32} l-4,-14 l8,0 Z`} fill="#7A56C8" stroke={INK} strokeWidth={2.5} />
      ))}
    </g>
  ),
  headClip: (c) => hairCap(c, "#7A5B3A", -14),
  headTop: (c) => (
    <>
      {[-40, -16, 8, 32].map((x) => (
        <path key={x} d={`M${c.hx + x - 14},${c.hy - c.ry + 18} l10,-26 l10,24 Z`} fill="#7A5B3A" />
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-24,${c.tTop} L0,${c.tTop + 30} L24,${c.tTop}`} fill="none" stroke="#7A56C8" strokeWidth={5} />
      {belt(c, "#2A2333", "#7A56C8")}
    </>
  ),
};

/* ── Loki ──────────────────────────────────────────────────────────────── */
const LOKI_G = "#2C7A4B", LOKI_GOLD = "#D9A93A";
export const LOKI: Look = {
  skin: "#F4D9C4", body: LOKI_G, arm: "#1F2A24", fore: "#1F2A24", hand: "#1F2A24", leg: "#1F2A24", boot: "#14201A",
  brow: "#111",
  back: (c) => (
    <path d={`M${-c.tw / 2 - 4},${c.tTop + 4} Q${-c.tw / 2 - 34},${c.tBot + 50} ${-c.tw / 2 - 24},${c.tBot + 66} L${c.tw / 2 + 24},${c.tBot + 66} Q${c.tw / 2 + 34},${c.tBot + 50} ${c.tw / 2 + 4},${c.tTop + 4} Z`} fill="#1F5E38" {...ol} />
  ),
  headBack: (c) => (
    <path d={`M${c.hx - c.rx - 4},${c.hy - 4} Q${c.hx - c.rx - 12},${c.hy + 66} ${c.hx - c.rx + 12},${c.hy + 84} L${c.hx + c.rx - 12},${c.hy + 84} Q${c.hx + c.rx + 12},${c.hy + 66} ${c.hx + c.rx + 4},${c.hy - 4} Z`} fill="#15171C" {...ol} />
  ),
  headClip: (c) => (
    <>
      {hairCap(c, "#15171C", -16)}
      <path d={`M${c.hx - c.rx},${c.hy - 26} Q${c.hx},${c.hy - 46} ${c.hx + c.rx},${c.hy - 26} L${c.hx + c.rx},${c.hy - c.ry - 10} L${c.hx - c.rx},${c.hy - c.ry - 10} Z`} fill={LOKI_GOLD} />
    </>
  ),
  headTop: (c) => (
    <>
      <path d={`M${c.hx - c.rx + 2},${c.hy - 26} Q${c.hx},${c.hy - 46} ${c.hx + c.rx - 2},${c.hy - 26}`} fill="none" stroke={INK} strokeWidth={4} />
      {[-1, 1].map((s) => (
        <path
          key={s}
          d={`M${c.hx + s * 16},${c.hy - c.ry + 6} C${c.hx + s * 26},${c.hy - c.ry - 50} ${c.hx + s * 64},${c.hy - c.ry - 72} ${c.hx + s * 84},${c.hy - c.ry - 112} C${c.hx + s * 58},${c.hy - c.ry - 80} ${c.hx + s * 40},${c.hy - c.ry - 50} ${c.hx + s * 40},${c.hy - c.ry + 12} Z`}
          fill={LOKI_GOLD}
          {...ol}
        />
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2},${c.tTop + 4} Q${-c.tw / 2 + 4},${c.tTop - 10} ${-c.tw / 2 + 24},${c.tTop - 4} L${-8},${c.tTop + 30} Z M${c.tw / 2},${c.tTop + 4} Q${c.tw / 2 - 4},${c.tTop - 10} ${c.tw / 2 - 24},${c.tTop - 4} L${8},${c.tTop + 30} Z`} fill={LOKI_GOLD} {...ol4} />
      {belt(c, "#14201A", LOKI_GOLD)}
    </>
  ),
};

/* ── Fury, Coulson, Selvig ─────────────────────────────────────────────── */
export const FURY: Look = {
  skin: SK.dark, body: "#1C1D22", arm: "#1C1D22", hand: "#1C1D22", leg: "#1C1D22", boot: "#121216",
  back: (c) => <path d={`M${-c.tw / 2 - 2},${c.tTop + 10} L${-c.tw / 2 - 20},${c.tBot + 64} L${c.tw / 2 + 20},${c.tBot + 64} L${c.tw / 2 + 2},${c.tTop + 10} Z`} fill="#15161A" {...ol} />,
  headTop: (c) => {
    const sx = c.look * 7;
    return (
      <>
        <line x1={c.hx - c.rx + 4} y1={c.hy - 22} x2={c.hx + c.rx - 6} y2={c.hy + 18} stroke={INK} strokeWidth={5} />
        <ellipse cx={c.hx - 25 + sx} cy={c.hy + 10} rx={17} ry={15} fill={INK} />
        {goatee(c, "#2A2220")}
        <MouthShape c={c} />
      </>
    );
  },
  torso: (c) => (
    <>
      <path d={`M-20,${c.tTop - 2} L0,${c.tTop + 26} L20,${c.tTop - 2}`} fill="#2C2D33" {...ol4} />
      <line x1={0} y1={c.tTop + 26} x2={0} y2={c.tBot} stroke="#2C2D33" strokeWidth={4} />
    </>
  ),
};
export const COULSON: Look = {
  skin: SK.light, body: "#4B505C", arm: "#4B505C", hand: SK.light, leg: "#3F444F", boot: "#1E1F24",
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx - 4},${c.hy + 2} Q${c.hx - c.rx + 4},${c.hy - 40} ${c.hx - 30},${c.hy - 50} L${c.hx - 20},${c.hy - 36} Q${c.hx - 50},${c.hy - 20} ${c.hx - c.rx + 8},${c.hy + 4} Z`} fill="#6B5A4C" />
      <path d={`M${c.hx + c.rx + 4},${c.hy + 2} Q${c.hx + c.rx - 4},${c.hy - 40} ${c.hx + 30},${c.hy - 50} L${c.hx + 20},${c.hy - 36} Q${c.hx + 50},${c.hy - 20} ${c.hx + c.rx - 8},${c.hy + 4} Z`} fill="#6B5A4C" />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-18,${c.tTop - 2} L0,${c.tTop + 34} L18,${c.tTop - 2} Z`} fill="#fff" {...ol4} />
      <path d={`M0,${c.tTop + 4} l-5,6 l5,26 l5,-26 Z`} fill="#16171B" />
    </>
  ),
};
export const SELVIG: Look = {
  skin: SK.light, body: "#F3F2EE", arm: "#F3F2EE", hand: SK.light, leg: "#5C5A55", boot: "#2E2C29",
  headBack: (c) => <ellipse cx={c.hx} cy={c.hy - 10} rx={c.rx + 10} ry={c.ry + 4} fill="#E9E7E2" {...ol} />,
  headClip: (c) => hairCap(c, "#E9E7E2", -16),
  headTop: (c) => glasses(c, "#5A4A3A"),
  torso: (c) => <path d={`M-16,${c.tTop - 2} L0,${c.tTop + 24} L16,${c.tTop - 2} Z`} fill="#8AA4C8" {...ol4} />,
};

/* ── Chitauri grunt ────────────────────────────────────────────────────── */
export const CHITAURI: Look = {
  skin: "#8F939C", body: "#5E636D", arm: "#7B808A", hand: "#6A6F78", leg: "#4F545D", boot: "#3A3E46",
  helmet: true, headFill: "#8F939C", headK: 0.9,
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx},${c.hy - 20} Q${c.hx},${c.hy - 50} ${c.hx + c.rx},${c.hy - 20} L${c.hx + c.rx},${c.hy - c.ry - 10} L${c.hx - c.rx},${c.hy - c.ry - 10} Z`} fill="#5E636D" />
      <path d={`M${c.hx - 50},${c.hy + 30} Q${c.hx},${c.hy + 50} ${c.hx + 50},${c.hy + 30} L${c.hx + 60},${c.hy + 80} L${c.hx - 60},${c.hy + 80} Z`} fill="#5E636D" />
      {[-30, -10, 10, 30].map((x) => <line key={x} x1={c.hx + x} y1={c.hy - c.ry} x2={c.hx + x * 1.2} y2={c.hy - 30} stroke="#454952" strokeWidth={4} />)}
    </>
  ),
  headTop: (c) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={c.hx + s * 26 + c.look * 6} cy={c.hy + 4} rx={18} ry={9} fill="#9BEBFF" opacity={0.4} />
          <path d={`M${c.hx + s * 14 + c.look * 6},${c.hy - 2} L${c.hx + s * 40 + c.look * 6},${c.hy - 6} L${c.hx + s * 36 + c.look * 6},${c.hy + 10} L${c.hx + s * 14 + c.look * 6},${c.hy + 8} Z`} fill="#D6FAFF" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </>
  ),
  torso: (c) => (
    <>
      {[0, 1, 2].map((i) => <path key={i} d={`M${-c.tw / 2 + 8},${c.tTop + 14 + i * 18} Q0,${c.tTop + 24 + i * 18} ${c.tw / 2 - 8},${c.tTop + 14 + i * 18}`} stroke="#3E424A" strokeWidth={4} fill="none" />)}
    </>
  ),
};

/* ── stuttgart crowd (simple civilians, 3 colour sets) ─────────────────── */
export const civilian = (i: number): Look => {
  const coats = ["#B07A5A", "#5B7DA6", "#8E6AA8", "#6A9A78", "#C08D3E", "#9A4E56"];
  const hair = ["#3A2A20", "#C9A26A", "#6B6B6B", "#2B211C", "#8A4A2A", "#E3E0DA"];
  const skins = [SK.light, SK.tan, SK.fair, SK.dark];
  const coat = coats[i % coats.length];
  return {
    skin: skins[i % skins.length], body: coat, arm: coat, hand: skins[i % skins.length], leg: "#3E4250", boot: "#24252B",
    headClip: (c) => hairCap(c, hair[(i * 7) % hair.length], -12 + (i % 3) * 4),
  };
};

export const CAST = { ironman: IRONMAN, tony: TONY, cap: CAP, thor: THOR, hulk: HULK_LOOK, banner: BANNER, widow: WIDOW, hawkeye: HAWKEYE, loki: LOKI, fury: FURY, coulson: COULSON, selvig: SELVIG, chitauri: CHITAURI } as const;
export type CastId = keyof typeof CAST;

/* ── held props ────────────────────────────────────────────────────────── */
export const ShieldArt: React.FC<{ x: number; y: number; r?: number; spin?: number; tilt?: number }> = ({ x, y, r = 46, spin = 0, tilt = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${tilt} 1) rotate(${spin})`}>
    <circle r={r} fill={CAP_RED} stroke={INK} strokeWidth={5} />
    <circle r={r * 0.76} fill="#F2F2F2" />
    <circle r={r * 0.52} fill={CAP_RED} />
    <circle r={r * 0.3} fill={CAP_BLUE} />
    {star(0, 0, r * 0.26)}
    <circle r={r} fill="none" stroke={INK} strokeWidth={5} />
    <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.12} fill="#fff" opacity={0.35} transform="rotate(-35)" />
  </g>
);
export const shield: HeldProp = ({ x, y, side }) => <ShieldArt x={x + side * 6} y={y + 4} />;

export const HammerArt: React.FC<{ x: number; y: number; ang?: number; k?: number; glow?: number }> = ({ x, y, ang = 0, k = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${k})`}>
    {glow > 0 && <circle cx={0} cy={40} r={60} fill="#BDE8FF" opacity={0.5 * glow} />}
    <rect x={-6} y={-12} width={12} height={46} rx={4} fill="#7A4E2E" stroke={INK} strokeWidth={4} />
    <rect x={-30} y={30} width={60} height={34} rx={6} fill="#A9AFB9" stroke={INK} strokeWidth={5} />
    <rect x={-30} y={30} width={60} height={10} rx={4} fill="#C8CDD5" />
  </g>
);
/** hammer held in a hand: handle along the forearm */
export const hammer: HeldProp = ({ x, y, ang }) => <HammerArt x={x} y={y} ang={-ang} k={1.3} />;

export const SceptreArt: React.FC<{ x: number; y: number; ang?: number; glow?: number }> = ({ x, y, ang = 0, glow = 0.6 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <rect x={-4} y={-90} width={8} height={130} rx={3} fill="#D9A93A" stroke={INK} strokeWidth={3.5} />
    <path d="M0,-92 C-24,-104 -22,-130 -10,-140 M0,-92 C24,-104 22,-130 10,-140" stroke="#D9A93A" strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={-112} r={24 * (0.8 + glow * 0.5)} fill="#7FD8FF" opacity={0.35 * glow} />
    <circle cx={0} cy={-112} r={10} fill="#5CC8FF" stroke={INK} strokeWidth={3} />
  </g>
);
export const sceptre: HeldProp = ({ x, y }) => <SceptreArt x={x} y={y + 10} />;

export const BowArt: React.FC<{ x: number; y: number; ang?: number }> = ({ x, y, ang = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <path d="M-6,-70 Q34,0 -6,70" fill="none" stroke="#3A2E4A" strokeWidth={9} strokeLinecap="round" />
    <path d="M-6,-70 Q34,0 -6,70" fill="none" stroke="#7A56C8" strokeWidth={4} strokeLinecap="round" />
    <line x1={-6} y1={-70} x2={-6} y2={70} stroke="#ddd" strokeWidth={2} />
  </g>
);
export const bow: HeldProp = ({ x, y }) => <BowArt x={x} y={y} />;

/** repulsor glow at the palm */
export const repulsor: HeldProp = ({ x, y, t }) => (
  <g>
    <circle cx={x} cy={y} r={22 + Math.sin(t * 30) * 3} fill="#BFF6FF" opacity={0.55} />
    <circle cx={x} cy={y} r={9} fill="#fff" />
  </g>
);
