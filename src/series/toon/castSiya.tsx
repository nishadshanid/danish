import { G, INK, shade } from "./ToonPuppet";
import type { DLook, DHeld, DCtx } from "./ToonDetail";

/* Siya (OM Chapter 1) for the detailed toon rig, after reference/toon/siya*.{webp,jpg}:
   thick swept-back dark hair, full beard and heavy moustache, square gold aviators, grey linen shirt worn loose
   with rolled sleeves, gold chain, watch + bracelet, dark brown trousers. Our own parody drawing.
   flags.specs = how far the sunglasses are slid down the nose (0 = on, ~12 = peeking over them). */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

const SKIN = "#C58D64";
const HAIR = "#231E20", HAIR_L = "#4A4347", BEARD = "#2A2426", GREY = "#6E686B";
const SHIRT = "#B9B2A6", SHIRT_D = "#8E877B", SHIRT_L = "#CFC9BE";
const GOLD = "#D2A740";
const PANTS = "#40322B", SHOE = "#2A211E";

const buttons = (ys: number[]) => ys.map((y) => <circle key={y} cx={5} cy={y} r={3} fill={SHIRT_D} stroke={INK} strokeWidth={1.6} />);

const torso = (c: DCtx) => (
  <>
    {/* open neck, chain */}
    <path d={`M-19,${SH - 30} L3,${SH + 30} L21,${SH - 30} Z`} fill={SKIN} {...ol} />
    <path d={`M0,${SH + 2} l3,6 M6,${SH - 2} l2,6 M3,${SH + 12} l2,5`} {...ln(shade(SKIN, 0.6), 1.8)} />
    <path d={`M-13,${SH - 22} Q-2,${SH + 10} 5,${SH + 10} Q11,${SH + 6} 16,${SH - 22}`} {...ln(INK, 4.6)} />
    <path d={`M-13,${SH - 22} Q-2,${SH + 10} 5,${SH + 10} Q11,${SH + 6} 16,${SH - 22}`} {...ln(GOLD, 2.6)} strokeDasharray="3 2" />
    {/* placket */}
    <path d={`M-3,${SH + 24} L-4,${HIP + 40} L13,${HIP + 40} L11,${SH + 22} Z`} fill={SHIRT_L} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    {buttons([SH + 46, SH + 84, SH + 122, SH + 160])}
    {/* collar */}
    <path d={`M-21,${SH - 34} L-40,${SH - 20} L-26,${SH + 4} L1,${SH + 30} L-6,${SH - 2} Z`} fill={SHIRT_L} {...ol} />
    <path d={`M23,${SH - 34} L42,${SH - 20} L29,${SH + 4} L5,${SH + 30} L11,${SH - 2} Z`} fill={SHIRT} {...ol} />
    {/* linen creases; the shirt hangs off a slight belly */}
    <path d={`M${-c.sw + 14},${SH + 40} L${-c.sw + 30},${SH + 52} M${-c.sw + 12},${SH + 56} L${-c.sw + 24},${SH + 64} M${c.sw - 14},${SH + 40} L${c.sw - 30},${SH + 52} M-12,${SH + 96} L-30,${SH + 108} M-12,${SH + 132} L-34,${SH + 150} M22,${SH + 100} L38,${SH + 110} M22,${SH + 138} L40,${SH + 154}`} {...ln(SHIRT_D, 2.6)} />
    <path d={`M${-c.ww + 6},${SH + 150} Q-20,${SH + 176} 0,${SH + 176}`} {...ln(SHIRT_D, 2.2)} />
  </>
);

export const SIYA_D: DLook = {
  skin: SKIN, body: SHIRT, arm: SHIRT, fore: SKIN, hand: SKIN, leg: PANTS, shin: PANTS, boot: SHOE,
  sw: 68, ww: 59, hw: 56, armK: 1.08, legK: 1.1, neck: 17, jaw: 25, scale: 1.0,
  brow: "#1C1819",
  bands: {
    arm: [{ t0: 0.8, t1: 1.03, c: SHIRT_L, pad: 3.4, ribs: [0.9] }],
    fore: [{ t0: 0.84, t1: 0.97, c: GOLD, pad: 2.4, ribs: [0.88, 0.93] }],
    foreL: [{ t0: 0.8, t1: 0.96, c: "#E9DCCB", pad: 2.6 }, { t0: 0.84, t1: 0.92, c: GOLD, pad: 4.4 }],
    shin: [{ t0: 0.86, t1: 0.96, c: shade(PANTS, 0.8), pad: 2.4 }],
  },
  skirt: (c) => {
    const w = c.hw + 8, y = HIP + 48;
    return (
      <>
        <path d={`M${-c.ww},${HIP - 40} L${-c.ww - 1},${HIP - 22} L${-c.hw - 3},${HIP + 2} L${-w},${y - 8} Q${-w * 0.5},${y + 8} -6,${y + 2} L-4,${y - 4} L13,${y - 4} L15,${y + 2} Q${w * 0.5},${y + 8} ${w},${y - 8} L${c.hw + 3},${HIP + 2} L${c.ww + 1},${HIP - 22} L${c.ww},${HIP - 40} Z`} fill={SHIRT} {...ol} strokeWidth={6} />
        <path d={`M14,${HIP - 20} L16,${y + 1} Q${w * 0.5},${y + 7} ${w - 2},${y - 8} L${c.hw + 1},${HIP + 2} L${c.ww},${HIP - 30} Z`} fill={SHIRT_D} opacity={0.55} />
      </>
    );
  },
  torso,
  over: (c) => (
    <>
      {/* hide the waist seam: the shirt runs on into its loose tail */}
      <path d={`M${-c.ww + 5},${HIP - 12} L${c.ww - 5},${HIP - 12} L${c.hw},${HIP + 6} L${c.hw + 3},${HIP + 36} L${-c.hw - 3},${HIP + 36} L${-c.hw},${HIP + 6} Z`} fill={SHIRT} />
      <path d={`M14,${HIP - 12} L${c.ww - 5},${HIP - 12} L${c.hw},${HIP + 6} L${c.hw + 3},${HIP + 36} L15,${HIP + 36} Z`} fill={SHIRT_D} opacity={0.55} />
      <path d={`M-3,${HIP - 14} L-4,${HIP + 44} L13,${HIP + 44} L12,${HIP - 14} Z`} fill={SHIRT_L} />
      <path d={`M-3,${HIP - 14} L-4,${HIP + 44} M12,${HIP - 14} L13,${HIP + 44}`} {...ln(INK, 2.4)} />
      {buttons([HIP + 18])}
      <path d={`M-22,${HIP + 10} L-40,${HIP + 22} M24,${HIP + 14} L40,${HIP + 24}`} {...ln(SHIRT_D, 2.6)} />
    </>
  ),
  faceUnder: (c) => (
    <>
      {/* slim sideburns into a short, trimmed beard that hugs the jaw */}
      <path d={`M-48,${HY - 40} L-38,${HY - 34} Q-41,${HY - 14} -41,${HY + 6} L-48,${HY + 6} Z M48,${HY - 40} L38,${HY - 34} Q41,${HY - 14} 41,${HY + 6} L48,${HY + 6} Z`} fill={HAIR} />
      <path d={`M-48,${HY + 4} L-48,${HY + 90} L48,${HY + 90} L48,${HY + 4} L41,${HY + 4} Q40,${HY + 24} 33,${HY + 34} Q26,${HY + 40} 20,${HY + 33} Q10,${HY + 28} 0,${HY + 29} Q-10,${HY + 28} -20,${HY + 33} Q-26,${HY + 40} -33,${HY + 34} Q-40,${HY + 24} -41,${HY + 4} Z`} fill={BEARD} />
      <path d={`M-31,${HY + 40} l2,6 M-21,${HY + 46} l2,6 M-10,${HY + 51 + c.jd} l1,5 M30,${HY + 41} l-2,6 M19,${HY + 47} l-2,6 M8,${HY + 52 + c.jd} l-1,5`} {...ln(GREY, 2)} />
      <path d={`M-7,${HY + 47 + c.jd} Q0,${HY + 50 + c.jd} 7,${HY + 47 + c.jd}`} {...ln(HAIR_L, 2.2)} />
    </>
  ),
  tache: (c) => {
    const x = c.fx * 0.8, y = HY + 29;
    return (
      <>
        <path d={`M${x - 19},${y + 6} Q${x - 16},${y - 3} ${x - 6},${y - 4} Q${x},${y - 2} ${x + 6},${y - 4} Q${x + 16},${y - 3} ${x + 19},${y + 6} Q${x + 11},${y + 2.5} ${x},${y + 2.5} Q${x - 11},${y + 2.5} ${x - 19},${y + 6} Z`} fill={HAIR} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d={`M${x - 11},${y} l-2,2.5 M${x + 11},${y} l2,2.5`} {...ln(HAIR_L, 1.8)} />
      </>
    );
  },
  headTop: (c) => {
    const d = c.flags.specs ?? 0, x = c.fx, y = HY - 6 + d;
    const lens = (s: -1 | 1) => `M${x + s * 4},${y} L${x + s * 37},${y - 1} Q${x + s * 40},${y + 12} ${x + s * 33},${y + 21} Q${x + s * 20},${y + 26} ${x + s * 9},${y + 22} Q${x + s * 3},${y + 14} ${x + s * 4},${y} Z`;
    return (
      <>
        {/* hair: thick, swept up and back with a side wave */}
        <path d={`M-45,${HY - 6} Q-54,${HY - 36} -49,${HY - 58} Q-42,${HY - 82} -16,${HY - 86} Q10,${HY - 94} 32,${HY - 82} Q52,${HY - 70} 52,${HY - 46} Q53,${HY - 26} 45,${HY - 6} L41,${HY - 26} Q37,${HY - 40} 27,${HY - 41} Q10,${HY - 36} -4,${HY - 42} Q-22,${HY - 48} -36,${HY - 38} Q-41,${HY - 26} -45,${HY - 6} Z`} fill={HAIR} {...ol} strokeWidth={4.4} />
        <path d={`M-30,${HY - 42} Q-36,${HY - 64} -14,${HY - 78} M-12,${HY - 43} Q-18,${HY - 64} 8,${HY - 82} M8,${HY - 40} Q4,${HY - 60} 28,${HY - 76} M26,${HY - 41} Q30,${HY - 56} 44,${HY - 62}`} {...ln(HAIR_L, 2.6)} />
        <path d={`M-42,${HY - 46} Q-40,${HY - 68} -22,${HY - 79}`} {...ln(GREY, 2.6)} />
        {/* sunglasses */}
        <path d={`M${x - 38},${y + 2} L-46,${HY - 2} M${x + 38},${y + 2} L46,${HY - 2}`} {...ln(INK, 5)} />
        <path d={`M${x - 38},${y + 2} L-46,${HY - 2} M${x + 38},${y + 2} L46,${HY - 2}`} {...ln(GOLD, 2.4)} />
        {([-1, 1] as const).map((s) => (
          <g key={s}>
            <path d={lens(s)} fill="#3A2320" opacity={0.95} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M${x + s * 22 - 9},${y + 2} L${x + s * 22 - 1},${y + 2} L${x + s * 22 - 11},${y + 20} L${x + s * 22 - 17},${y + 18} Z`} fill="#fff" opacity={0.2} />
            <path d={lens(s)} fill="none" stroke={GOLD} strokeWidth={2.8} strokeLinejoin="round" />
          </g>
        ))}
        <path d={`M${x - 5},${y + 2} L${x + 5},${y + 2} M${x - 5},${y + 9} Q${x},${y + 6} ${x + 5},${y + 9}`} {...ln(INK, 5)} />
        <path d={`M${x - 5},${y + 2} L${x + 5},${y + 2} M${x - 5},${y + 9} Q${x},${y + 6} ${x + 5},${y + 9}`} {...ln(GOLD, 2.4)} />
      </>
    );
  },
};

/** "Hand in the pocket": the wrist disappears under a fold of the loose shirt. Use with hand "none" and a pose
    that brings the wrist onto the hip, e.g. { la: 30, le: -62 }. */
export const pocketHeld: DHeld = ({ x, y, side }) => {
  const col = side > 0 ? "#A19A8E" : SHIRT;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${side * 7},-19 Q${-side * 10},-33 ${-side * 36},-17 L${-side * 36},14 L${side * 3},14 Z`} fill={col} />
      <path d={`M${side * 7},-19 Q${-side * 10},-33 ${-side * 36},-17`} {...ln(INK, 3.6)} />
      <path d={`M${-side * 2},-8 Q${-side * 14},-16 ${-side * 28},-7 M${-side * 6},3 Q${-side * 16},-3 ${-side * 28},4`} {...ln(SHIRT_D, 2.4)} />
    </g>
  );
};
