import React from "react";
import { CAP, IRONMAN, THOR, WIDOW } from "./cast";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Avengers: Infinity War (2018) chibi cast — our own designs on the shared rig. */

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

/* ── Thanos ─────────────────────────────────────────────────────────────── */
const TH = "#8E6CC0", TH_D = "#6E4FA0", GOLD = "#E0B040", NAVY = "#34437E";
export const THANOS: Look = {
  skin: TH, body: NAVY, arm: TH, fore: GOLD, hand: TH, leg: NAVY, boot: GOLD,
  bulk: 1.75, limb: 1.6, scale: 1.45, headK: 0.96, brow: "#3A2560",
  headClip: (c) => (
    <>
      {[-24, -8, 8, 24].map((x) => (
        <line key={x} x1={c.hx + x * 1.1} y1={c.hy + 42} x2={c.hx + x} y2={c.hy + 70} stroke={TH_D} strokeWidth={5} strokeLinecap="round" />
      ))}
      <path d={`M${c.hx - 40},${c.hy - 30} Q${c.hx - 20},${c.hy - 46} ${c.hx},${c.hy - 36} Q${c.hx + 20},${c.hy - 46} ${c.hx + 40},${c.hy - 30}`} stroke={TH_D} strokeWidth={4} fill="none" />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 4},${c.tTop + 4} L${c.tw / 2 - 4},${c.tTop + 4} L${c.tw / 2 - 10},${c.tTop + 44} Q0,${c.tTop + 60} ${-c.tw / 2 + 10},${c.tTop + 44} Z`} fill={GOLD} {...ol4} />
      {[-1, 1].map((s) => <path key={s} d={`M${s * (c.tw / 2 - 2)},${c.tTop + 2} q${s * 22},-4 ${s * 26},${18}`} fill={GOLD} {...ol4} />)}
      {belt(c, GOLD)}
    </>
  ),
};

/** the Infinity Gauntlet on a hand; `lit` = how many stones are in (order: power, space, reality, soul, time, mind) */
export const STONES = ["#8A3FE0", "#3FA8F5", "#E5333B", "#F28A2E", "#3BC46B", "#F2D02E"];
export const GauntletArt: React.FC<{ x: number; y: number; lit: number; s?: number; t?: number; glow?: number }> = ({ x, y, lit, s = 1, t = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle r={70} fill="#FFE9A8" opacity={0.45 * glow} />}
    <rect x={-26} y={-30} width={52} height={50} rx={16} fill={GOLD} stroke={INK} strokeWidth={5} />
    {[-15, -5, 5, 15].map((fx) => <rect key={fx} x={fx - 5} y={-46} width={10} height={20} rx={5} fill={GOLD} stroke={INK} strokeWidth={3.5} />)}
    {STONES.map((col, i) => {
      const pos = [[-15, -40], [-5, -40], [5, -40], [15, -40], [-26, -6], [0, 0]][i];
      const on = i < lit;
      return <circle key={i} cx={pos[0]} cy={pos[1]} r={i === 5 ? 9 : 5} fill={on ? col : "#8C6A20"} stroke={INK} strokeWidth={2} opacity={on ? 0.85 + 0.15 * Math.sin(t * 6 + i) : 1} />;
    })}
  </g>
);
export const gauntlet = (lit: number, glow = 0): HeldProp => ({ x, y, t }) => <GauntletArt x={x} y={y} lit={lit} t={t} glow={glow} s={1.05} />;

/* ── Spider-Man ─────────────────────────────────────────────────────────── */
const SP_R = "#D42B34", SP_B = "#2A54B0";
export const SPIDEY: Look = {
  skin: SP_R, body: SP_R, arm: SP_R, fore: SP_R, hand: SP_R, leg: SP_B, shin: SP_R, boot: SP_R,
  helmet: true, headFill: SP_R,
  headClip: (c) => (
    <g stroke="#7A1018" strokeWidth={2.5} fill="none" opacity={0.75}>
      {[-60, -30, 0, 30, 60].map((a) => <line key={a} x1={c.hx} y1={c.hy + 4} x2={c.hx + Math.sin((a * Math.PI) / 180) * 100} y2={c.hy + 4 - Math.cos((a * Math.PI) / 180) * 100} />)}
      {[-150, 150, 180, -120, 120, 90, -90].map((a) => <line key={a} x1={c.hx} y1={c.hy + 4} x2={c.hx + Math.sin((a * Math.PI) / 180) * 100} y2={c.hy + 4 - Math.cos((a * Math.PI) / 180) * 100} />)}
      {[28, 50, 72].map((r) => <circle key={r} cx={c.hx} cy={c.hy + 4} r={r} />)}
    </g>
  ),
  headTop: (c) => {
    const sx = c.look * 7;
    const sq = c.eyes === "angry" ? 0.55 : c.eyes === "happy" ? 0.5 : c.eyes === "shocked" ? 1.2 : c.eyes === "closed" || c.blink > 0.5 ? 0.12 : c.eyes === "sad" ? 0.7 : 1;
    return (
      <>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${c.hx + s * 26 + sx} ${c.hy + 6}) rotate(${s * (c.eyes === "sad" ? -14 : 14)}) scale(1 ${sq})`}>
            <ellipse rx={21} ry={16} fill={INK} />
            <ellipse rx={15} ry={11} fill="#fff" />
          </g>
        ))}
      </>
    );
  },
  torso: (c) => (
    <>
      {[-1, 1].map((s) => <path key={s} d={`M${s * (c.tw / 2 - 3)},${c.tTop + 12} L${s * 22},${c.tTop + 30} L${s * 26},${c.tBot - 2} L${s * (c.tw / 2 - 3)},${c.tBot - 2} Z`} fill={SP_B} />)}
      <path d={`M0,${c.tTop + 14} l0,24 M-12,${c.tTop + 18} l24,16 M12,${c.tTop + 18} l-24,16`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={0} cy={c.tTop + 26} rx={5} ry={9} fill={INK} />
    </>
  ),
};

/* ── Doctor Strange ─────────────────────────────────────────────────────── */
export const STRANGE: Look = {
  skin: SK.light, body: "#2E4C84", arm: "#2E4C84", fore: "#5A4636", hand: SK.light, leg: "#262B38", boot: "#3A2C24",
  back: (c) => (
    <>
      <path d={`M${-c.tw / 2 - 6},${c.tTop + 2} Q${-c.tw / 2 - 40},${c.tBot + 40} ${-c.tw / 2 - 30},${c.tBot + 74} L${c.tw / 2 + 30},${c.tBot + 74} Q${c.tw / 2 + 40},${c.tBot + 40} ${c.tw / 2 + 6},${c.tTop + 2} Z`} fill="#B8262E" {...ol} />
      <path d={`M${-c.tw / 2 - 20},${c.tTop - 4} L${-c.tw / 2 - 34},${c.tTop - 90} L${-10},${c.tTop - 30} Z M${c.tw / 2 + 20},${c.tTop - 4} L${c.tw / 2 + 34},${c.tTop - 90} L${10},${c.tTop - 30} Z`} fill="#C8323A" {...ol} />
    </>
  ),
  headClip: (c) => (
    <>
      {hairCap(c, "#2A211C", -16)}
      <path d={`M${c.hx - c.rx},${c.hy - 10} Q${c.hx - c.rx + 6},${c.hy - 40} ${c.hx - c.rx + 20},${c.hy - 46}`} stroke="#C8C8C8" strokeWidth={10} fill="none" />
      <path d={`M${c.hx + c.rx},${c.hy - 10} Q${c.hx + c.rx - 6},${c.hy - 40} ${c.hx + c.rx - 20},${c.hy - 46}`} stroke="#C8C8C8" strokeWidth={10} fill="none" />
    </>
  ),
  headTop: (c) => {
    const mx = c.hx + c.look * 8;
    return (
      <>
        <path d={`M${mx - 18},${c.hy + 30} Q${mx},${c.hy + 24} ${mx + 18},${c.hy + 30}`} stroke="#2A211C" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M${mx - 8},${c.hy + 50} Q${mx},${c.hy + 64} ${mx + 8},${c.hy + 50} Z`} fill="#2A211C" />
        <MouthShape c={c} />
      </>
    );
  },
  torso: (c) => (
    <>
      <path d={`M-20,${c.tTop} L0,${c.tTop + 40} L20,${c.tTop}`} fill="none" stroke="#1E3460" strokeWidth={5} />
      <circle cx={0} cy={c.tTop + 22} r={11} fill={GOLD} {...ol4} />
      <circle cx={0} cy={c.tTop + 22} r={5} fill="#3BC46B" />
      {belt(c, "#5A4636")}
    </>
  ),
};

/* ── Guardians ──────────────────────────────────────────────────────────── */
export const STARLORD: Look = {
  skin: SK.light, body: "#8E2B2B", arm: "#8E2B2B", hand: SK.light, leg: "#3A3D48", boot: "#5A3A28",
  headClip: (c) => hairCap(c, "#8A4A2A", -14),
  headTop: (c) => (
    <>
      <path d={`M${c.hx - 50},${c.hy - 40} Q${c.hx - 10},${c.hy - 96} ${c.hx + 52},${c.hy - 50} Q${c.hx + 20},${c.hy - 54} ${c.hx},${c.hy - 36} Q${c.hx - 24},${c.hy - 50} ${c.hx - 50},${c.hy - 40} Z`} fill="#8A4A2A" />
      {beard(c, "rgba(138,74,42,0.35)", 0.9)}
      <MouthShape c={c} />
    </>
  ),
  torso: (c) => (
    <>
      <rect x={-14} y={c.tTop - 2} width={28} height={c.tBot - c.tTop - 14} fill="#6E7380" />
      {belt(c, "#3A2C24", "#B8BEC8")}
    </>
  ),
};
export const GAMORA: Look = {
  skin: "#5FA36B", body: "#2A2730", arm: "#2A2730", fore: "#2A2730", hand: "#5FA36B", leg: "#2A2730", boot: "#1C1A20",
  brow: "#2A2730",
  headBack: (c) => (
    <>
      <path d={`M${c.hx - c.rx - 6},${c.hy - 6} Q${c.hx - c.rx - 14},${c.hy + 70} ${c.hx - c.rx + 14},${c.hy + 92} L${c.hx + c.rx - 14},${c.hy + 92} Q${c.hx + c.rx + 14},${c.hy + 70} ${c.hx + c.rx + 6},${c.hy - 6} Z`} fill="#2A1E2E" {...ol} />
      {[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * (c.rx + 2)},${c.hy + 60} L${c.hx + s * (c.rx - 2)},${c.hy + 92} L${c.hx + s * (c.rx - 26)},${c.hy + 92} L${c.hx + s * (c.rx - 22)},${c.hy + 64} Z`} fill="#C2357A" />)}
    </>
  ),
  headClip: (c) => (
    <>
      {hairCap(c, "#2A1E2E", -14)}
      {[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * 34},${c.hy + 26} l${s * 10},10 M${c.hx + s * 36},${c.hy + 34} l${s * 10},10`} stroke="#3E7A4C" strokeWidth={3} />)}
    </>
  ),
  torso: (c) => belt(c, "#4A3A48"),
};
export const ROCKET: Look = {
  skin: "#A58462", body: "#D9803A", arm: "#D9803A", hand: "#6E5A46", leg: "#D9803A", boot: "#4A3A2C",
  scale: 0.62, headK: 1.1, brow: "#3A2C22",
  headBack: (c) => (
    <>
      {[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * 34},${c.hy - c.ry + 20} L${c.hx + s * 62},${c.hy - c.ry - 40} L${c.hx + s * 70},${c.hy - c.ry + 30} Z`} fill="#A58462" {...ol} />)}
    </>
  ),
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx},${c.hy - 6} Q${c.hx},${c.hy - 16} ${c.hx + c.rx},${c.hy - 6} L${c.hx + c.rx},${c.hy + 26} Q${c.hx},${c.hy + 14} ${c.hx - c.rx},${c.hy + 26} Z`} fill="#3E3028" />
      <ellipse cx={c.hx + c.look * 8} cy={c.hy + 44} rx={30} ry={22} fill="#EDE3D6" />
    </>
  ),
  headTop: (c) => <ellipse cx={c.hx + c.look * 8} cy={c.hy + 30} rx={8} ry={6} fill={INK} />,
  eyeColor: "#1E1B28",
  torso: (c) => belt(c, "#4A3A2C", "#B8BEC8"),
};
export const GROOT: Look = {
  skin: "#9A6A3E", body: "#8B5A34", arm: "#8B5A34", hand: "#9A6A3E", leg: "#8B5A34", boot: "#6E4428",
  scale: 0.82, brow: "#5A3A22",
  headClip: (c) => (
    <>
      {[-40, -10, 20, 45].map((x, i) => <line key={x} x1={c.hx + x} y1={c.hy - c.ry} x2={c.hx + x + (i % 2 ? 6 : -6)} y2={c.hy + c.ry} stroke="#7A4E2C" strokeWidth={4} opacity={0.6} />)}
    </>
  ),
  headTop: (c) => (
    <>
      {[-30, 0, 30].map((x, i) => (
        <g key={x}>
          <line x1={c.hx + x} y1={c.hy - c.ry + 6} x2={c.hx + x * 1.4} y2={c.hy - c.ry - 26 - i * 4} stroke="#7A4E2C" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={c.hx + x * 1.4 + 8} cy={c.hy - c.ry - 30 - i * 4} rx={12} ry={7} fill="#5FA142" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </>
  ),
  torso: (c) => <path d={`M-20,${c.tTop + 10} Q0,${c.tTop + 30} 20,${c.tTop + 10} M-16,${c.tTop + 40} Q0,${c.tTop + 56} 16,${c.tTop + 40}`} stroke="#6E4428" strokeWidth={4} fill="none" />,
};

/* ── Wanda + Vision ─────────────────────────────────────────────────────── */
export const WANDA: Look = {
  skin: SK.fair, body: "#8A1F2C", arm: "#8A1F2C", hand: SK.fair, leg: "#24222A", boot: "#1A181E",
  brow: "#7A2A20",
  headBack: (c) => (
    <path d={`M${c.hx - c.rx - 6},${c.hy - 6} Q${c.hx - c.rx - 16},${c.hy + 80} ${c.hx - c.rx + 16},${c.hy + 100} L${c.hx + c.rx - 16},${c.hy + 100} Q${c.hx + c.rx + 16},${c.hy + 80} ${c.hx + c.rx + 6},${c.hy - 6} Z`} fill="#8E3426" {...ol} />
  ),
  headClip: (c) => hairCap(c, "#8E3426", -10),
  back: (c) => <path d={`M${-c.tw / 2 - 2},${c.tTop + 10} L${-c.tw / 2 - 18},${c.tBot + 50} L${c.tw / 2 + 18},${c.tBot + 50} L${c.tw / 2 + 2},${c.tTop + 10} Z`} fill="#6E1622" {...ol} />,
  torso: (c) => <path d={`M-16,${c.tTop} L0,${c.tTop + 26} L16,${c.tTop}`} fill="#24222A" {...ol4} />,
};
export const VISION: Look = {
  skin: "#C6324B", body: "#2E6B4A", arm: "#2E6B4A", fore: "#2E6B4A", hand: "#C6324B", leg: "#2E6B4A", boot: "#1F4A33",
  brow: "#7A1A2C",
  back: (c) => <path d={`M${-c.tw / 2 - 4},${c.tTop + 4} Q${-c.tw / 2 - 30},${c.tBot + 50} ${-c.tw / 2 - 20},${c.tBot + 70} L${c.tw / 2 + 20},${c.tBot + 70} Q${c.tw / 2 + 30},${c.tBot + 50} ${c.tw / 2 + 4},${c.tTop + 4} Z`} fill="#E3B53A" {...ol} />,
  headClip: (c) => (
    <>
      {[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * 10},${c.hy - c.ry} Q${c.hx + s * 40},${c.hy - 10} ${c.hx + s * 56},${c.hy + 40}`} stroke="#9C2238" strokeWidth={4} fill="none" />)}
      <path d={`M${c.hx - 30},${c.hy - c.ry} L${c.hx},${c.hy - 28} L${c.hx + 30},${c.hy - c.ry}`} stroke="#9C2238" strokeWidth={4} fill="none" />
    </>
  ),
  headTop: (c) => (
    <>
      <ellipse cx={c.hx} cy={c.hy - 26} rx={13} ry={10} fill="#F2D02E" stroke={INK} strokeWidth={3.5} />
      <ellipse cx={c.hx - 3} cy={c.hy - 29} rx={4} ry={3} fill="#fff" />
    </>
  ),
  torso: (c) => <path d={`M${-c.tw / 2 + 6},${c.tTop + 6} L0,${c.tTop + 40} L${c.tw / 2 - 6},${c.tTop + 6}`} stroke="#E3B53A" strokeWidth={6} fill="none" />,
};

/* ── Wakanda + Bucky ────────────────────────────────────────────────────── */
export const PANTHER: Look = {
  skin: "#2A2A33", body: "#24242C", arm: "#24242C", hand: "#24242C", leg: "#24242C", boot: "#1A1A20",
  helmet: true, headFill: "#2A2A33",
  headBack: (c) => <>{[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * 30},${c.hy - c.ry + 10} L${c.hx + s * 48},${c.hy - c.ry - 28} L${c.hx + s * 62},${c.hy - c.ry + 22} Z`} fill="#2A2A33" {...ol} />)}</>,
  headClip: (c) => (
    <>
      <path d={`M${c.hx},${c.hy - c.ry} L${c.hx},${c.hy - 20} M${c.hx - 40},${c.hy - 50} L${c.hx - 20},${c.hy - 10} M${c.hx + 40},${c.hy - 50} L${c.hx + 20},${c.hy - 10}`} stroke="#8A8AA0" strokeWidth={3} />
    </>
  ),
  headTop: (c) => {
    const sx = c.look * 7;
    const off = c.eyes === "closed" || c.blink > 0.5;
    return (
      <>
        {[-1, 1].map((s) => <path key={s} d={`M${c.hx + s * 12 + sx},${c.hy + 4} L${c.hx + s * 40 + sx},${c.hy - 4} L${c.hx + s * 36 + sx},${c.hy + 12} Z`} fill={off ? "#555" : "#F2F2FF"} stroke={INK} strokeWidth={3} />)}
        <path d={`M${c.hx - 22 + sx},${c.hy + 40} Q${c.hx + sx},${c.hy + 48} ${c.hx + 22 + sx},${c.hy + 40}`} stroke="#8A8AA0" strokeWidth={3} fill="none" />
      </>
    );
  },
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 8},${c.tTop + 4} Q0,${c.tTop + 30} ${c.tw / 2 - 8},${c.tTop + 4}`} stroke="#C8C8DC" strokeWidth={5} fill="none" />
      {[-24, -12, 0, 12, 24].map((x) => <circle key={x} cx={x} cy={c.tTop + 10 + Math.abs(x) * -0.3 + 10} r={3} fill="#C8C8DC" />)}
    </>
  ),
};
export const BUCKY: Look = {
  skin: SK.light, body: "#2B3140", arm: "#2B3140", hand: SK.light, armL: "#B8BEC8", handL: "#9AA0A8", leg: "#2B3140", boot: "#1E2028",
  headBack: (c) => <path d={`M${c.hx - c.rx - 4},${c.hy - 6} Q${c.hx - c.rx - 10},${c.hy + 50} ${c.hx - c.rx + 12},${c.hy + 64} L${c.hx + c.rx - 12},${c.hy + 64} Q${c.hx + c.rx + 10},${c.hy + 50} ${c.hx + c.rx + 4},${c.hy - 6} Z`} fill="#2A211C" {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, "#2A211C", -12)}
      {beard(c, "rgba(42,33,28,0.3)", 0.9)}
    </>
  ),
  torso: (c) => belt(c, "#1E2028"),
};

/* ── IW versions of returning heroes ────────────────────────────────────── */
export const CAP_IW: Look = {
  ...CAP, body: "#2B3550", arm: "#2B3550", leg: "#2B3550", headFill: CAP.skin,
  headClip: (c) => (
    <>
      {hairCap(c, "#8A6A3A", -14)}
      {beard(c, "#8A6A3A")}
    </>
  ),
  headTop: (c) => <MouthShape c={c} y={c.hy + 34} />,
  torso: (c) => (
    <>
      <polygon points={`0,${c.tTop + 10} 5,${c.tTop + 22} 18,${c.tTop + 22} 8,${c.tTop + 30} 12,${c.tTop + 43} 0,${c.tTop + 35} -12,${c.tTop + 43} -8,${c.tTop + 30} -18,${c.tTop + 22} -5,${c.tTop + 22}`} fill="#8E96A8" stroke={INK} strokeWidth={3} />
      {belt(c, "#5A4A3A")}
    </>
  ),
};
export const THOR_IW: Look = {
  ...THOR, headBack: undefined,
  headClip: (c) => (
    <>
      {hairCap(c, "#C9A04A", -18)}
      {beard(c, "#C9A04A")}
    </>
  ),
  headTop: (c) => (
    <>
      <MouthShape c={c} y={c.hy + 34} />
    </>
  ),
};
export const WIDOW_IW: Look = {
  ...WIDOW,
  headBack: (c) => <ellipse cx={c.hx} cy={c.hy - 4} rx={c.rx + 10} ry={c.ry + 4} fill="#E8D27A" {...ol} />,
  headClip: (c) => hairCap(c, "#E8D27A", -12),
};
export const HULKBUSTER: Look = { ...IRONMAN, bulk: 1.9, limb: 1.75, scale: 1.42, headK: 0.9, arm: "#C9262F", fore: "#C9262F", leg: "#C9262F", shin: "#B0202A" };

/* ── Outrider + Ebony Maw ───────────────────────────────────────────────── */
export const OUTRIDER: Look = {
  skin: "#3A3A44", body: "#2C2C34", arm: "#3A3A44", hand: "#4A4A55", leg: "#2C2C34", boot: "#1E1E24",
  helmet: true, headFill: "#3A3A44", headK: 0.82, scale: 0.8,
  back: (c) => (
    <>
      {[-1, 1].map((s) => <path key={s} d={`M${s * (c.tw / 2 - 6)},${c.tTop + 30} q${s * 50},-10 ${s * 70},${40}`} stroke="#3A3A44" strokeWidth={16} strokeLinecap="round" fill="none" />)}
    </>
  ),
  headTop: (c) => (
    <>
      <path d={`M${c.hx - 34},${c.hy + 18} L${c.hx + 34},${c.hy + 18} L${c.hx + 26},${c.hy + 44} L${c.hx - 26},${c.hy + 44} Z`} fill="#F2F2E8" stroke={INK} strokeWidth={3} />
      {[-20, -7, 7, 20].map((x) => <line key={x} x1={c.hx + x} y1={c.hy + 18} x2={c.hx + x} y2={c.hy + 44} stroke={INK} strokeWidth={2.5} />)}
      {[-1, 1].map((s) => <circle key={s} cx={c.hx + s * 22} cy={c.hy - 12} r={5} fill="#F2E86B" />)}
    </>
  ),
};
export const MAW: Look = {
  skin: "#A7A9AE", body: "#2E2A3A", arm: "#2E2A3A", hand: "#A7A9AE", leg: "#2E2A3A", boot: "#1E1B28",
  headK: 1.08, brow: "#6E7076",
  back: (c) => <path d={`M${-c.tw / 2 - 2},${c.tTop + 8} L${-c.tw / 2 - 22},${c.tBot + 66} L${c.tw / 2 + 22},${c.tBot + 66} L${c.tw / 2 + 2},${c.tTop + 8} Z`} fill="#2E2A3A" {...ol} />,
  headClip: (c) => <ellipse cx={c.hx} cy={c.hy - 40} rx={50} ry={20} fill="#B8BAC0" />,
  torso: (c) => <path d={`M-14,${c.tTop} L0,${c.tTop + 24} L14,${c.tTop}`} fill="#8A7A5A" {...ol4} />,
};

/** red chaos magic held in a hand */
export const hex: HeldProp = ({ x, y, t }) => (
  <g>
    <circle cx={x} cy={y} r={30 + Math.sin(t * 12) * 4} fill="#FF3B5C" opacity={0.35} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${x},${y} q${14 * Math.cos(t * 6 + i * 2)},-20 ${4},-40`} stroke="#FF5A7A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
    ))}
  </g>
);
/** orange sling-ring sparks / shield mandala in a hand */
export const mandala: HeldProp = ({ x, y, t, side }) => (
  <g transform={`translate(${x + side * 40} ${y})`}>
    <circle r={58} fill="rgba(255,170,60,0.18)" stroke="#FFAA3C" strokeWidth={6} />
    <circle r={40} fill="none" stroke="#FFC46B" strokeWidth={4} strokeDasharray="10 8" transform={`rotate(${t * 120})`} />
    <path d="M-30,0 L30,0 M0,-30 L0,30" stroke="#FFC46B" strokeWidth={3} transform={`rotate(${-t * 90})`} />
  </g>
);
export const StormbreakerArt: React.FC<{ x: number; y: number; ang?: number; k?: number; glow?: number }> = ({ x, y, ang = 0, k = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${k})`}>
    {glow > 0 && <circle cx={0} cy={50} r={70} fill="#BDE8FF" opacity={0.5 * glow} />}
    <rect x={-6} y={-14} width={12} height={84} rx={4} fill="#6B4A2A" stroke={INK} strokeWidth={4} />
    <path d="M6,40 Q50,30 52,70 Q40,92 6,86 Z" fill="#B8BEC8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-6,46 L-26,40 L-26,70 L-6,66 Z" fill="#9AA0A8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
export const stormbreaker: HeldProp = ({ x, y, ang }) => <StormbreakerArt x={x} y={y} ang={-ang} k={1.25} />;

export const IW_CAST = { thanos: THANOS, spidey: SPIDEY, strange: STRANGE, starlord: STARLORD, gamora: GAMORA, rocket: ROCKET, groot: GROOT, wanda: WANDA, vision: VISION, panther: PANTHER, bucky: BUCKY, capIW: CAP_IW, thorIW: THOR_IW, widowIW: WIDOW_IW, hulkbuster: HULKBUSTER, outrider: OUTRIDER, maw: MAW } as const;
