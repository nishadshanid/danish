import React from "react";
import { LOKI, THOR } from "./cast";
import { INK, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Loki season 1 chibi cast — our own designs on the shared rig (no actor likeness). */

export const SK = { light: "#F6CFAE", fair: "#F9D9BE", tan: "#E2AD86", dark: "#8A5A3C", deep: "#5E3B26", pale: "#F4D9C4" };
export const ol = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
export const ol4 = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const hairCap = (c: Ctx, col: string, line = -6) => (
  <path d={`M${c.hx - c.rx - 4},${c.hy + line + 14} Q${c.hx - c.rx},${c.hy - c.ry - 10} ${c.hx},${c.hy - c.ry - 8} Q${c.hx + c.rx},${c.hy - c.ry - 10} ${c.hx + c.rx + 4},${c.hy + line + 14} Q${c.hx + c.rx * 0.6},${c.hy + line - 14} ${c.hx},${c.hy + line - 20} Q${c.hx - c.rx * 0.6},${c.hy + line - 14} ${c.hx - c.rx - 4},${c.hy + line + 14} Z`} fill={col} />
);
export const belt = (c: Ctx, col: string, buckle?: string) => (
  <>
    <rect x={-c.tw / 2 + 2} y={c.tBot - 16} width={c.tw - 4} height={13} fill={col} {...ol4} />
    {buckle && <rect x={-9} y={c.tBot - 18} width={18} height={17} rx={3} fill={buckle} {...ol4} />}
  </>
);
/** shirt V + tie under a jacket */
export const suit = (c: Ctx, tie: string, shirt = "#F2EDE2") => (
  <>
    <path d={`M-20,${c.tTop - 1} L0,${c.tTop + 40} L20,${c.tTop - 1} Z`} fill={shirt} {...ol4} />
    <path d={`M-6,${c.tTop + 4} L6,${c.tTop + 4} L8,${c.tTop + 36} L0,${c.tTop + 46} L-8,${c.tTop + 36} Z`} fill={tie} {...ol4} />
    <path d={`M-20,${c.tTop - 1} L-4,${c.tTop + 44} M20,${c.tTop - 1} L4,${c.tTop + 44}`} stroke={INK} strokeWidth={4} fill="none" />
  </>
);
export const tvaBadge = (c: Ctx) => (
  <g>
    <rect x={c.tw / 2 - 30} y={c.tTop + 16} width={22} height={14} rx={3} fill="#F2A33A" {...ol4} />
  </g>
);
export const horns = (c: Ctx, col: string, k = 1, broken = false) => (
  <>
    {[-1, 1].map((s) => {
      const br = broken && s === 1;
      const tip = br ? 0.45 : 1;
      return (
        <path
          key={s}
          d={`M${c.hx + s * 16},${c.hy - c.ry + 6} C${c.hx + s * 26},${c.hy - c.ry - 50 * k * tip} ${c.hx + s * 64 * (br ? 0.6 : 1)},${c.hy - c.ry - 72 * k * tip} ${c.hx + s * (br ? 50 : 84)},${c.hy - c.ry - 112 * k * tip} C${c.hx + s * 58 * (br ? 0.7 : 1)},${c.hy - c.ry - 80 * k * tip} ${c.hx + s * 40},${c.hy - c.ry - 50 * k * tip} ${c.hx + s * 40},${c.hy - c.ry + 12} Z`}
          fill={col}
          {...ol}
        />
      );
    })}
  </>
);
export const LOKI_HAIR = "#15171C", GOLD = "#E3B23C";

/* ── Loki in the TVA prisoner jacket (no horns) ── */
export const LOKI_TVA: Look = {
  ...LOKI,
  body: "#7A5E44", arm: "#7A5E44", fore: "#7A5E44", hand: SK.pale, leg: "#4E4034", boot: "#2E2620",
  back: undefined,
  headClip: (c) => hairCap(c, LOKI_HAIR, -16),
  headTop: undefined,
  torso: (c) => (
    <>
      {suit(c, "#2F4A3A")}
      {tvaBadge(c)}
      <rect x={-c.tw / 2 + 8} y={c.tTop + 52} width={22} height={6} fill="#5E4834" />
    </>
  ),
};
/** Loki in his own clothes again (Void, end): the 2012 look */
export const LOKI_AS = LOKI;

/* ── Mobius ── */
export const MOBIUS: Look = {
  skin: SK.light, body: "#8A6A48", arm: "#8A6A48", fore: "#8A6A48", hand: SK.light, leg: "#5E4A36", boot: "#2E2620",
  brow: "#B8B2A8",
  headClip: (c) => hairCap(c, "#C9C4BA", -22),
  headTop: (c) => {
    const mx = c.hx + c.look * 8;
    return <path d={`M${mx - 26},${c.hy + 30} Q${mx - 12},${c.hy + 20} ${mx},${c.hy + 26} Q${mx + 12},${c.hy + 20} ${mx + 26},${c.hy + 30} Q${mx + 12},${c.hy + 34} ${mx},${c.hy + 30} Q${mx - 12},${c.hy + 34} ${mx - 26},${c.hy + 30} Z`} fill="#C9C4BA" stroke={INK} strokeWidth={3} />;
  },
  torso: (c) => (
    <>
      {suit(c, "#7A3A2E")}
      {tvaBadge(c)}
    </>
  ),
};

/* ── Sylvie ── */
const SYL_HAIR = "#EAC873";
export const SYLVIE: Look = {
  skin: SK.fair, body: "#2E5A3E", arm: "#2E4A38", fore: "#2E4A38", hand: "#3A3328", leg: "#3A3328", boot: "#2A2420",
  brow: "#B8964A",
  back: (c) => <path d={`M${-c.tw / 2 - 4},${c.tTop + 4} Q${-c.tw / 2 - 30},${c.tBot + 50} ${-c.tw / 2 - 20},${c.tBot + 62} L${c.tw / 2 + 20},${c.tBot + 62} Q${c.tw / 2 + 30},${c.tBot + 50} ${c.tw / 2 + 4},${c.tTop + 4} Z`} fill="#24402E" {...ol} />,
  headBack: (c) => <path d={`M${c.hx - c.rx - 8},${c.hy - 8} Q${c.hx - c.rx - 18},${c.hy + 70} ${c.hx - c.rx + 6},${c.hy + 96} L${c.hx + c.rx - 6},${c.hy + 96} Q${c.hx + c.rx + 18},${c.hy + 70} ${c.hx + c.rx + 8},${c.hy - 8} Z`} fill={SYL_HAIR} {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, SYL_HAIR, -10)}
      <path d={`M${c.hx - c.rx},${c.hy - 30} Q${c.hx},${c.hy - 44} ${c.hx + c.rx},${c.hy - 30} L${c.hx + c.rx},${c.hy - 40} Q${c.hx},${c.hy - 56} ${c.hx - c.rx},${c.hy - 40} Z`} fill={GOLD} />
    </>
  ),
  headTop: (c) => horns(c, GOLD, 0.55, true),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 4},${c.tTop + 2} L0,${c.tTop + 34} L${c.tw / 2 - 4},${c.tTop + 2}`} fill="none" stroke="#5A4A2E" strokeWidth={7} />
      {belt(c, "#3A3328", GOLD)}
    </>
  ),
};
/** the hooded variant: cloak hood over the head, face in shadow */
export const SYLVIE_HOOD: Look = {
  ...SYLVIE,
  headBack: (c) => <path d={`M${c.hx - c.rx - 18},${c.hy + 60} Q${c.hx - c.rx - 24},${c.hy - c.ry - 30} ${c.hx},${c.hy - c.ry - 30} Q${c.hx + c.rx + 24},${c.hy - c.ry - 30} ${c.hx + c.rx + 18},${c.hy + 60} Z`} fill="#24402E" {...ol} />,
  headClip: (c) => <path d={`M${c.hx - c.rx - 10},${c.hy + 50} Q${c.hx - c.rx - 10},${c.hy - c.ry - 20} ${c.hx},${c.hy - c.ry - 20} Q${c.hx + c.rx + 10},${c.hy - c.ry - 20} ${c.hx + c.rx + 10},${c.hy + 50} L${c.hx + c.rx - 6},${c.hy + 50} Q${c.hx + c.rx - 6},${c.hy - 30} ${c.hx},${c.hy - 34} Q${c.hx - c.rx + 6},${c.hy - 30} ${c.hx - c.rx + 6},${c.hy + 50} Z`} fill="#2E5A3E" />,
  headTop: (c) => <ellipse cx={c.hx} cy={c.hy - 6} rx={c.rx - 10} ry={28} fill="#0E1A12" opacity={0.55} />,
};

/* ── Judge Renslayer ── */
export const RENSLAYER: Look = {
  skin: SK.dark, body: "#1E1E26", arm: "#1E1E26", fore: "#1E1E26", hand: SK.dark, leg: "#1E1E26", boot: "#14141A",
  brow: "#1A1210",
  back: (c) => <path d={`M${-c.tw / 2 - 6},${c.tTop + 6} L${-c.tw / 2 - 26},${c.tBot + 70} L${c.tw / 2 + 26},${c.tBot + 70} L${c.tw / 2 + 6},${c.tTop + 6} Z`} fill="#16161C" {...ol} />,
  headClip: (c) => hairCap(c, "#1A1210", -14),
  headTop: (c) => <ellipse cx={c.hx} cy={c.hy - c.ry - 4} rx={30} ry={14} fill="#1A1210" stroke={INK} strokeWidth={3} />,
  torso: (c) => <path d={`M${-c.tw / 2 + 4},${c.tTop} Q0,${c.tTop + 30} ${c.tw / 2 - 4},${c.tTop} L${c.tw / 2 - 10},${c.tTop + 14} Q0,${c.tTop + 44} ${-c.tw / 2 + 10},${c.tTop + 14} Z`} fill={GOLD} {...ol4} />,
};

/* ── Minuteman (TVA soldier) ── */
export const MINUTEMAN: Look = {
  skin: SK.tan, body: "#2C2E34", arm: "#2C2E34", fore: "#2C2E34", hand: "#1C1D22", leg: "#2C2E34", shin: "#3A3C44", boot: "#18191D",
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx - 6},${c.hy - 2} Q${c.hx - c.rx},${c.hy - c.ry - 14} ${c.hx},${c.hy - c.ry - 14} Q${c.hx + c.rx},${c.hy - c.ry - 14} ${c.hx + c.rx + 6},${c.hy - 2} Z`} fill="#3A3C44" />
      <rect x={c.hx - c.rx - 6} y={c.hy - 10} width={2 * c.rx + 12} height={12} fill="#F2A33A" />
    </>
  ),
  torso: (c) => (
    <>
      <rect x={-c.tw / 2 + 8} y={c.tTop + 6} width={c.tw - 16} height={40} rx={6} fill="#3A3C44" {...ol4} />
      <circle cx={0} cy={c.tTop + 26} r={8} fill="#F2A33A" stroke={INK} strokeWidth={3} />
      {belt(c, "#18191D")}
    </>
  ),
};

/* ── Void Lokis ── */
export const KIDLOKI: Look = {
  ...LOKI, scale: 0.62, back: LOKI.back,
  headTop: (c) => horns(c, GOLD, 0.6),
};
export const CLASSICLOKI: Look = {
  skin: "#E8D0B8", body: "#3E8A3A", arm: "#E3C23C", fore: "#3E8A3A", hand: "#3E8A3A", leg: "#3E8A3A", shin: "#E3C23C", boot: "#E3C23C",
  brow: "#6A6A6A",
  back: (c) => <path d={`M${-c.tw / 2 - 4},${c.tTop + 4} Q${-c.tw / 2 - 36},${c.tBot + 56} ${-c.tw / 2 - 26},${c.tBot + 70} L${c.tw / 2 + 26},${c.tBot + 70} Q${c.tw / 2 + 36},${c.tBot + 56} ${c.tw / 2 + 4},${c.tTop + 4} Z`} fill="#2E6A2E" {...ol} />,
  headClip: (c) => (
    <>
      <path d={`M${c.hx - c.rx - 4},${c.hy + 20} Q${c.hx - c.rx},${c.hy - c.ry - 12} ${c.hx},${c.hy - c.ry - 12} Q${c.hx + c.rx},${c.hy - c.ry - 12} ${c.hx + c.rx + 4},${c.hy + 20} L${c.hx + c.rx - 8},${c.hy - 18} Q${c.hx},${c.hy - 34} ${c.hx - c.rx + 8},${c.hy - 18} Z`} fill="#E3C23C" />
      <path d={`M${c.hx - 36},${c.hy - 4} q10,-6 20,0 M${c.hx + 16},${c.hy - 4} q10,-6 20,0 M${c.hx - 46},${c.hy + 38} q6,6 12,4 M${c.hx + 34},${c.hy + 42} q6,-2 12,-4`} stroke="#A88A70" strokeWidth={3} fill="none" />
    </>
  ),
  headTop: (c) => horns(c, "#E3C23C", 1.35),
  torso: (c) => belt(c, "#E3C23C"),
};
export const BOASTFULLOKI: Look = {
  ...THOR, skin: SK.pale, bulk: 1.25, scale: 1.08,
  body: "#4A6A3E", arm: "#4A6A3E", fore: "#C9A23C", leg: "#3A3E34", boot: "#C9A23C",
  brow: "#15171C",
  headBack: (c) => <path d={`M${c.hx - c.rx - 6},${c.hy - 4} Q${c.hx - c.rx - 12},${c.hy + 66} ${c.hx - c.rx + 12},${c.hy + 84} L${c.hx + c.rx - 12},${c.hy + 84} Q${c.hx + c.rx + 12},${c.hy + 66} ${c.hx + c.rx + 6},${c.hy - 4} Z`} fill={LOKI_HAIR} {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, LOKI_HAIR, -16)}
      <path d={`M${c.hx - 50},${c.hy + 24} Q${c.hx - 46},${c.hy + 70} ${c.hx},${c.hy + 74} Q${c.hx + 46},${c.hy + 70} ${c.hx + 50},${c.hy + 24} Q${c.hx + 30},${c.hy + 52} ${c.hx},${c.hy + 52} Q${c.hx - 30},${c.hy + 52} ${c.hx - 50},${c.hy + 24} Z`} fill={LOKI_HAIR} />
    </>
  ),
  headTop: (c) => horns(c, GOLD, 0.8),
  torso: (c) => (
    <>
      {[-1, 1].map((s) => <circle key={s} cx={s * 22} cy={c.tTop + 22} r={11} fill={GOLD} {...ol4} />)}
      {belt(c, "#2A2A2A", GOLD)}
    </>
  ),
};

/* ── He Who Remains ── */
export const HWR: Look = {
  skin: SK.tan, body: "#5A3A7A", arm: "#5A3A7A", fore: "#5A3A7A", hand: SK.tan, leg: "#3A2A4E", boot: "#22182E",
  brow: "#2A1E18",
  back: (c) => <path d={`M${-c.tw / 2 - 6},${c.tTop + 4} L${-c.tw / 2 - 30},${c.tBot + 76} L${c.tw / 2 + 30},${c.tBot + 76} L${c.tw / 2 + 6},${c.tTop + 4} Z`} fill="#4A2E66" {...ol} />,
  headClip: (c) => (
    <>
      {hairCap(c, "#2A1E18", -16)}
      {[-44, -20, 4, 28].map((x, i) => <circle key={x} cx={c.hx + x + 8} cy={c.hy - c.ry + 2 + (i % 2) * 5} r={14} fill="#2A1E18" />)}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-18,${c.tTop - 1} L0,${c.tTop + 30} L18,${c.tTop - 1} Z`} fill="#E8D8B8" {...ol4} />
      <path d={`M${-c.tw / 2 + 4},${c.tTop + 4} L-6,${c.tBot - 6} M${c.tw / 2 - 4},${c.tTop + 4} L6,${c.tBot - 6}`} stroke="#C9A23C" strokeWidth={6} />
    </>
  ),
};

/* ── props ───────────────────────────────────────────────────────────── */
/** Alligator Loki: a little croc with a tiny horned crown */
export const Gator: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean; chomp?: number }> = ({ x, y, s = 1, t, flip, chomp = 0 }) => {
  const jaw = 8 + Math.max(0, Math.sin(t * 6)) * 6 + chomp * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={14} fill={INK} opacity={0.15} />
      <path d={`M-120,-10 Q-150,-20 -170,-6 Q-140,0 -110,4 Z`} fill="#4E8A3A" {...ol} />
      <path d={`M-110,0 Q-110,-50 -40,-54 L60,-50 Q80,-48 84,-34 L84,-4 Q20,4 -110,0 Z`} fill="#5E9E44" {...ol} />
      {[-80, -50, -20, 10, 40].map((bx) => <path key={bx} d={`M${bx},-52 l10,-14 l10,14`} fill="#4E8A3A" stroke={INK} strokeWidth={3} />)}
      {[-70, 30].map((lx) => <rect key={lx} x={lx} y={-6} width={22} height={14} rx={6} fill="#4E8A3A" {...ol4} />)}
      {/* snout: upper / lower jaw */}
      <path d={`M80,-36 L170,-30 Q180,-26 170,-20 L84,-${12 + jaw * 0.2} Z`} fill="#5E9E44" {...ol4} />
      <path d={`M84,-${10 - jaw * 0.1} L164,${-14 + jaw} Q170,${-10 + jaw} 160,${-6 + jaw} L84,-2 Z`} fill="#4E8A3A" {...ol4} />
      {[100, 120, 140, 156].map((tx) => <path key={tx} d={`M${tx},-22 l4,6 l4,-6`} fill="#fff" />)}
      <circle cx={70} cy={-50} r={12} fill="#F2E27A" stroke={INK} strokeWidth={4} />
      <ellipse cx={73} cy={-50} rx={3} ry={8} fill={INK} />
      {/* crown */}
      <g transform="translate(40 -60)">
        <path d="M-20,0 L20,0 L16,-10 L-16,-10 Z" fill={GOLD} {...ol4} />
        {[-1, 1].map((sd) => <path key={sd} d={`M${sd * 10},-8 C${sd * 14},-30 ${sd * 26},-38 ${sd * 34},-54 C${sd * 22},-40 ${sd * 18},-30 ${sd * 18},-6 Z`} fill={GOLD} stroke={INK} strokeWidth={3} />)}
      </g>
    </g>
  );
};

/** Miss Minutes: an orange clock with a face, arms and legs (screen mascot) */
export const MissMinutes: React.FC<{ x: number; y: number; s?: number; t: number; wave?: number; wink?: boolean }> = ({ x, y, s = 1, t, wave = 0, wink }) => {
  const bob = Math.sin(t * 4) * 6;
  const arm = 30 + wave * 90 + Math.sin(t * 10) * wave * 20;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {[-1, 1].map((sd) => <path key={sd} d={`M${sd * 30},70 L${sd * 34},120 l${sd * 16},0`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      <path d={`M-78,10 L${-78 - Math.cos((15 * Math.PI) / 180) * 50},${10 + Math.sin((15 * Math.PI) / 180) * 50}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d={`M78,10 L${78 + Math.sin((arm * Math.PI) / 180) * 52},${10 - Math.cos((arm * Math.PI) / 180) * 52}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={0} r={86} fill="#F28A2E" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={0} r={70} fill="#FFB24A" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 60} y1={Math.sin(a) * 60} x2={Math.cos(a) * 68} y2={Math.sin(a) * 68} stroke={INK} strokeWidth={4} />;
      })}
      <path d="M-44,-60 Q-40,-90 -16,-84 M44,-60 Q40,-90 16,-84" stroke={INK} strokeWidth={6} fill="none" />
      <ellipse cx={-22} cy={-10} rx={10} ry={16} fill={INK} />
      {wink ? <path d="M12,-10 q10,-8 20,0" stroke={INK} strokeWidth={6} fill="none" /> : <ellipse cx={22} cy={-10} rx={10} ry={16} fill={INK} />}
      <circle cx={-18} cy={-16} r={4} fill="#fff" />
      {!wink && <circle cx={26} cy={-16} r={4} fill="#fff" />}
      <path d="M-30,24 Q0,52 30,24 Z" fill="#8A2A20" stroke={INK} strokeWidth={5} />
      <ellipse cx={-46} cy={14} rx={10} ry={6} fill="#E5605A" opacity={0.6} />
      <ellipse cx={46} cy={14} rx={10} ry={6} fill="#E5605A" opacity={0.6} />
    </g>
  );
};

/** TVA time door: an orange glowing doorway */
export const TimeDoor: React.FC<{ x: number; base: number; k: number; t: number; w?: number; h?: number }> = ({ x, base, k, t, w = 220, h = 380 }) => {
  if (k <= 0) return null;
  const ww = w * k;
  return (
    <g>
      <rect x={x - ww / 2 - 20} y={base - h - 20} width={ww + 40} height={h + 20} rx={16} fill="#F28A2E" opacity={0.3 + 0.1 * Math.sin(t * 8)} />
      <rect x={x - ww / 2} y={base - h} width={ww} height={h} rx={8} fill="#FFB24A" stroke="#FFE7B0" strokeWidth={8} />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={x - ww / 2 + 10} y1={base - h + 30 + ((i * 60 + t * 140) % (h - 40))} x2={x + ww / 2 - 10} y2={base - h + 30 + ((i * 60 + t * 140) % (h - 40))} stroke="#FFF2D2" strokeWidth={4} opacity={0.7} />)}
    </g>
  );
};

/** prune baton (held) — glows orange when firing */
export const PruneStickArt: React.FC<{ x: number; y: number; ang?: number; glow?: number }> = ({ x, y, ang = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    {glow > 0 && <circle cx={0} cy={-70} r={30 + glow * 20} fill="#FFB24A" opacity={0.5 * glow} />}
    <rect x={-7} y={-80} width={14} height={90} rx={5} fill="#3A3C44" {...ol4} />
    <rect x={-9} y={-88} width={18} height={16} rx={4} fill={glow > 0 ? "#FFE2A0" : "#F28A2E"} {...ol4} />
  </g>
);
export const pruneStick = (glow = 0): HeldProp => ({ x, y }) => <PruneStickArt x={x} y={y} glow={glow} />;
/** TemPad (held) */
export const temPad: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 10})`}>
    <rect x={-22} y={-30} width={44} height={60} rx={8} fill="#C9A26A" {...ol4} />
    <rect x={-15} y={-22} width={30} height={30} rx={4} fill="#FFB24A" stroke={INK} strokeWidth={3} />
  </g>
);
/** a dagger (Sylvie) */
export const dagger: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-4,0 L4,0 L3,-70 L0,-82 L-3,-70 Z" fill="#D8DCE4" {...ol4} />
    <rect x={-14} y={-4} width={28} height={9} rx={3} fill={GOLD} {...ol4} />
    <rect x={-5} y={4} width={10} height={20} rx={3} fill="#5A3A28" {...ol4} />
  </g>
);
/** Time-Keeper: a tiny robot on a stick */
export const TimeKeeper: React.FC<{ x: number; y: number; s?: number; t: number; robot?: number; seed?: number }> = ({ x, y, s = 1, t, robot = 0, seed = 0 }) => {
  const sway = Math.sin(t * 2 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      <path d="M-60,0 L-40,-220 L40,-220 L60,0 Z" fill="#6A3A8A" {...ol} />
      <path d="M-40,-220 Q0,-200 40,-220 L30,-120 Q0,-100 -30,-120 Z" fill="#C9A23C" {...ol4} />
      {/* head: robed mask -> robot */}
      <ellipse cx={0} cy={-260} rx={44} ry={52} fill={robot > 0.5 ? "#A8B0BC" : "#2E1E3E"} {...ol} />
      {robot > 0.5 ? (
        <>
          <rect x={-26} y={-280} width={52} height={22} rx={6} fill="#1E1B28" />
          <circle cx={-12} cy={-269} r={6} fill="#FF4A4A" />
          <circle cx={12} cy={-269} r={6} fill="#FF4A4A" />
          <line x1={0} y1={-312} x2={0} y2={-340} stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={-344} r={8} fill="#FF4A4A" stroke={INK} strokeWidth={3} />
          {[-1, 1].map((sd) => <path key={sd} d={`M${sd * 44},-250 l${sd * 12},-6 M${sd * 44},-238 l${sd * 12},6`} stroke={INK} strokeWidth={4} />)}
        </>
      ) : (
        <>
          <path d="M-30,-300 Q0,-330 30,-300 L22,-250 Q0,-236 -22,-250 Z" fill="#C9A23C" {...ol4} />
          <ellipse cx={-12} cy={-276} rx={6} ry={3} fill={INK} />
          <ellipse cx={12} cy={-276} rx={6} ry={3} fill={INK} />
        </>
      )}
    </g>
  );
};
/** the stone head statue of He Who Remains (end of season) */
export const StatueHead: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-160,520 L-120,240 L120,240 L160,520 Z" fill="#8E8A82" {...ol} />
    <path d="M-120,240 Q-150,40 -60,-60 Q0,-90 60,-60 Q150,40 120,240 Z" fill="#A8A49A" {...ol} />
    {[-70, -35, 0, 35, 70].map((cx, i) => <circle key={cx} cx={cx} cy={-62 + (i % 2) * 10} r={34} fill="#9A968C" {...ol4} />)}
    <path d="M-80,40 q30,-18 56,0 M24,40 q30,-18 56,0" stroke={INK} strokeWidth={8} fill="none" />
    <path d="M-60,70 q14,10 30,0 M30,70 q14,10 30,0" stroke={INK} strokeWidth={7} fill="none" />
    <path d="M-10,90 L-20,150 L10,150" stroke={INK} strokeWidth={6} fill="none" />
    <path d="M-40,190 Q0,206 40,190" stroke={INK} strokeWidth={7} fill="none" />
    <path d="M-100,160 Q-60,100 -110,60 M100,160 Q60,100 110,60" stroke="#8E8A82" strokeWidth={6} fill="none" />
  </g>
);

export const LOKI_CAST = { lokiTVA: LOKI_TVA, mobius: MOBIUS, sylvie: SYLVIE, sylvieHood: SYLVIE_HOOD, renslayer: RENSLAYER, minuteman: MINUTEMAN, kidloki: KIDLOKI, classicloki: CLASSICLOKI, boastfulloki: BOASTFULLOKI, hwr: HWR } as const;
