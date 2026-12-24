import { G, INK, shade } from "./ToonPuppet";
import type { DLook, DCtx } from "./ToonDetail";

/* Reed Richards for the detailed toon rig, after the Fantastic Four: First Steps art: swept-back dark hair with
   grey temples, thick moustache and stubble, blue ribbed suit with white collar and yoke, "4" emblem, white belt,
   white gloves and boots. Lean build. Our own parody drawing. */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

const SKIN = "#DBA882";
const HAIR = "#3B2A20", HAIR_L = "#5E4636", GREY = "#BDB7B0";
const BLUE = "#3484C8", BLUE_D = "#215E9A";
const WHITE = "#F1F3F5", WHITE_D = "#C7CDD6";

const ribs = (x0: number, x1: number, y0: number, y1: number, step: number) => {
  let d = "";
  for (let x = x0; x <= x1; x += step) d += `M${x},${y0} L${x},${y1} `;
  return d;
};

const torso = (c: DCtx) => (
  <>
    <path d={ribs(-c.sw, c.sw, SH + 10, HIP - 14, 7)} stroke={BLUE_D} strokeWidth={1.6} opacity={0.4} />
    {/* white yoke over the shoulders */}
    <path d={`M${-c.sw - 6},${SH - 34} L${c.sw + 6},${SH - 34} L${c.sw + 6},${SH + 8} Q34,${SH + 4} 0,${SH + 26} Q-34,${SH + 4} ${-c.sw - 6},${SH + 8} Z`} fill={WHITE} {...ol} />
    <path d={`M8,${SH + 20} Q36,${SH + 2} ${c.sw + 6},${SH + 6} L${c.sw + 6},${SH - 34} L22,${SH - 34} Z`} fill={WHITE_D} opacity={0.7} />
    <path d={`M${-c.sw + 6},${SH - 2} Q-30,${SH - 4} -4,${SH + 14} M${c.sw - 6},${SH - 2} Q30,${SH - 4} 4,${SH + 14}`} {...ln(WHITE_D, 2.2)} />
    {/* emblem */}
    <circle cx={0} cy={SH + 66} r={21} fill={WHITE} {...ol} />
    <circle cx={0} cy={SH + 66} r={16} fill="none" stroke={BLUE_D} strokeWidth={2.6} />
    <text x={0.5} y={SH + 77} textAnchor="middle" fontFamily="Bebas Neue" fontSize={30} fill={BLUE_D}>4</text>
    {/* belt */}
    <rect x={-c.hw - 12} y={HIP - 14} width={c.hw * 2 + 24} height={15} fill={WHITE} {...ol} strokeWidth={3} />
    <rect x={8} y={HIP - 14} width={c.hw + 6} height={15} fill={WHITE_D} opacity={0.7} />
    <circle cx={0} cy={HIP - 6.5} r={11} fill={WHITE} {...ol} strokeWidth={3} />
    <text x={0.3} y={HIP - 0.5} textAnchor="middle" fontFamily="Bebas Neue" fontSize={16} fill={BLUE_D}>4</text>
  </>
);

export const REED_D: DLook = {
  skin: SKIN, body: BLUE, arm: BLUE, fore: WHITE, hand: WHITE, leg: BLUE, shin: WHITE, boot: WHITE,
  sw: 62, ww: 44, hw: 46, armK: 0.96, legK: 1.0, neck: 14, jaw: 21, scale: 1.04, bulk: 0.3,
  brow: "#2E211A", eyeColor: "#5A3E28",
  bands: {
    fore: [{ t0: 0.2, t1: 0.36, c: WHITE, pad: 3.2, ribs: [0.28] }, { t0: 0.12, t1: 0.2, c: BLUE_D, pad: 2.4 }],
    shin: [{ t0: 0.02, t1: 0.16, c: WHITE, pad: 3, ribs: [0.09] }, { t0: -0.04, t1: 0.03, c: BLUE_D, pad: 2.4 }],
  },
  torso,
  over: (c) => (
    <>
      {/* suit runs on into the legs: hide the waist seam */}
      <path d={`M${-c.hw + 3},${HIP + 3} L${c.hw - 3},${HIP + 3} L${c.hw - 2},${HIP + 34} L${-c.hw + 2},${HIP + 34} Z`} fill={BLUE} />
      <path d={`M${c.hw * 0.5},${HIP + 3} L${c.hw - 3},${HIP + 3} L${c.hw - 2},${HIP + 34} L${c.hw * 0.56},${HIP + 34} Z`} fill={shade(BLUE, 0.8)} />
      <path d={`M0,${HIP + 16} L0,${HIP + 36}`} {...ln(BLUE_D, 2.6)} />
      {/* turtleneck collar */}
      <path d={`M-17,${HY + 50} Q0,${HY + 58} 17,${HY + 50} L21,${SH - 12} Q0,${SH - 2} -21,${SH - 12} Z`} fill={WHITE} {...ol} />
      <path d={`M6,${HY + 54} L17,${HY + 50} L21,${SH - 12} Q14,${SH - 7} 8,${SH - 5} Z`} fill={WHITE_D} opacity={0.7} />
      <path d={`M-10,${HY + 58} L-11,${SH - 9} M-3,${HY + 60} L-3,${SH - 5} M4,${HY + 60} L4,${SH - 5} M11,${HY + 58} L12,${SH - 9}`} {...ln(WHITE_D, 1.8)} />
    </>
  ),
  faceUnder: (c) => (
    <>
      {/* grey temples */}
      <path d={`M-48,${HY - 44} L-35,${HY - 36} Q-38,${HY - 18} -39,${HY - 2} L-48,${HY - 2} Z M48,${HY - 44} L35,${HY - 36} Q38,${HY - 18} 39,${HY - 2} L48,${HY - 2} Z`} fill={GREY} />
      <path d={`M-44,${HY - 30} l5,3 M-44,${HY - 20} l5,2 M-44,${HY - 10} l4,2 M44,${HY - 30} l-5,3 M44,${HY - 20} l-5,2 M44,${HY - 10} l-4,2`} {...ln(HAIR, 1.8)} />
      {/* stubble */}
      <path d={`M-48,${HY + 2} L-48,${HY + 90} L48,${HY + 90} L48,${HY + 2} L40,${HY + 2} Q39,${HY + 22} 32,${HY + 32} Q25,${HY + 38} 19,${HY + 32} Q10,${HY + 28} 0,${HY + 29} Q-10,${HY + 28} -19,${HY + 32} Q-25,${HY + 38} -32,${HY + 32} Q-39,${HY + 22} -40,${HY + 2} Z`} fill={HAIR} opacity={0.26} />
      <path d={`M-30,${HY + 40} l1,3 M-22,${HY + 46} l1,3 M-12,${HY + 51 + c.jd} l1,3 M-2,${HY + 53 + c.jd} l0,3 M9,${HY + 51 + c.jd} l1,3 M20,${HY + 47} l1,3 M29,${HY + 41} l1,3 M-36,${HY + 26} l1,3 M35,${HY + 27} l1,3`} {...ln(shade(SKIN, 0.55), 1.8)} />
    </>
  ),
  tache: (c) => {
    const x = c.fx * 0.8, y = HY + 29;
    return (
      <>
        <path d={`M${x - 20},${y + 6.5} Q${x - 17},${y - 4} ${x - 6},${y - 5} Q${x},${y - 2.5} ${x + 6},${y - 5} Q${x + 17},${y - 4} ${x + 20},${y + 6.5} Q${x + 11},${y + 3} ${x},${y + 3} Q${x - 11},${y + 3} ${x - 20},${y + 6.5} Z`} fill={HAIR} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d={`M${x - 12},${y - 0.5} l-2,3 M${x + 12},${y - 0.5} l2,3 M${x - 5},${y - 1.5} l-1,3 M${x + 5},${y - 1.5} l1,3`} {...ln(HAIR_L, 1.8)} />
      </>
    );
  },
  headTop: () => (
    <>
      <path d={`M-44,${HY - 8} Q-51,${HY - 36} -46,${HY - 56} Q-38,${HY - 78} -14,${HY - 80} Q10,${HY - 88} 30,${HY - 77} Q48,${HY - 66} 49,${HY - 44} Q50,${HY - 26} 44,${HY - 8} L41,${HY - 28} Q38,${HY - 40} 28,${HY - 42} Q14,${HY - 37} 2,${HY - 43} Q-14,${HY - 51} -30,${HY - 44} Q-39,${HY - 38} -41,${HY - 28} Z`} fill={HAIR} {...ol} strokeWidth={4.4} />
      <path d={`M-26,${HY - 46} Q-30,${HY - 62} -12,${HY - 73} M-10,${HY - 48} Q-12,${HY - 64} 8,${HY - 77} M6,${HY - 42} Q6,${HY - 58} 26,${HY - 71} M24,${HY - 43} Q28,${HY - 54} 40,${HY - 60}`} {...ln(HAIR_L, 2.6)} />
      <path d={`M-40,${HY - 30} Q-44,${HY - 46} -36,${HY - 60} M40,${HY - 30} Q45,${HY - 44} 42,${HY - 56}`} {...ln(GREY, 2.2)} />
    </>
  ),
};
