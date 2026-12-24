import React from "react";
import { G, INK, shade } from "./ToonPuppet";
import type { DLook, DHeld, DCtx } from "./ToonDetail";

/* Thor for the detailed toon rig: short swept hair with faded sides, full beard, sleeveless disc armour,
   bare arms with bracers, red cape, hammer. Our own parody drawing after the film look. */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

const SKIN = "#E2AE88";
const HAIR = "#A27C46", HAIR_D = "#7A5A30", HAIR_L = "#C29A5C", BEARD = "#94703E";
const ARM = "#3D434B", ARM_L = "#525963", ARM_D = "#2A2E34";
const METAL = "#B7BEC7", METAL_D = "#7F8791", METAL_L = "#E4E8ED";
const CAPE = "#B6232C", CAPE_D = "#84161E";
const LEATHER = "#5C4A3A", BOOT = "#3B3029";

const Disc: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={METAL} {...ol} strokeWidth={3.2} />
    <path d={`M${x + r * 0.2},${y - r * 0.96} A${r},${r} 0 0 1 ${x + r * 0.2},${y + r * 0.96} A${r * 1.5},${r * 1.5} 0 0 0 ${x + r * 0.2},${y - r * 0.96} Z`} fill={METAL_D} opacity={0.75} />
    <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke={METAL_D} strokeWidth={1.8} />
    <path d={`M${x - r * 0.62},${y - r * 0.2} A${r * 0.66},${r * 0.66} 0 0 1 ${x - r * 0.1},${y - r * 0.64}`} {...ln(METAL_L, 2.6)} />
    <circle cx={x} cy={y} r={r} fill="none" {...ol} strokeWidth={3.2} />
  </g>
);

const scales = (x0: number, x1: number, y0: number, y1: number) => {
  let d = "";
  for (let y = y0, r = 0; y < y1; y += 10, r++) for (let x = x0 + (r % 2 ? 6 : 0); x < x1; x += 12) d += `M${x - 6},${y} Q${x},${y + 8} ${x + 6},${y} `;
  return d;
};

const torso = (c: DCtx) => {
  const top = SH + 26;
  return (
    <>
      {/* scale mail on the flanks */}
      <path d={scales(-c.sw - 6, -26, SH + 52, HIP - 14) + scales(26, c.sw + 6, SH + 52, HIP - 14)} {...ln(ARM_D, 1.8)} />
      {/* chest plate */}
      <path d={`M-26,${top} L26,${top} L36,${top + 26} L20,${top + 56} L-20,${top + 56} L-36,${top + 26} Z`} fill={ARM_L} {...ol} />
      <path d={`M0,${top + 4} L0,${top + 52} M-24,${top + 26} L24,${top + 26}`} {...ln(ARM_D, 2.2)} />
      <path d={`M4,${top + 2} L24,${top + 2} L33,${top + 26} L18,${top + 54} L4,${top + 54} Z`} fill={ARM_D} opacity={0.28} />
      {/* segmented belly plates */}
      {[0, 1, 2].map((i) => {
        const y = top + 62 + i * 21, w = 25 - i * 2;
        return (
          <g key={i}>
            <path d={`M${-w},${y} Q0,${y + 7} ${w},${y} L${w - 2},${y + 17} Q0,${y + 24} ${-w + 2},${y + 17} Z`} fill={ARM_L} {...ol} strokeWidth={3} />
            <path d={`M3,${y + 4} L${w - 2},${y + 1} L${w - 4},${y + 16} L3,${y + 20} Z`} fill={ARM_D} opacity={0.28} />
          </g>
        );
      })}
      {/* straps from the plate to the discs */}
      <path d={`M-30,${top + 8} L-52,${top + 2} M30,${top + 8} L52,${top + 2} M-28,${top + 44} L-40,${top + 60} M28,${top + 44} L40,${top + 60}`} {...ln(ARM_D, 5)} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <Disc x={s * 50} y={SH + 30} r={17} />
          <Disc x={s * 40} y={SH + 92} r={12} />
          <Disc x={s * 35} y={SH + 132} r={9.5} />
        </g>
      ))}
      {/* open collar */}
      <path d={`M-17,${SH - 30} L0,${SH + 20} L17,${SH - 30} Z`} fill={SKIN} {...ol} />
      <path d={`M-6,${SH - 8} L0,${SH + 12} L6,${SH - 8}`} {...ln(shade(SKIN, 0.7), 2.2)} />
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 17},${SH - 32} L${s * 1},${SH + 22} L${s * 10},${SH + 27} L${s * 32},${SH - 26} Z`} fill={s > 0 ? ARM_D : ARM} {...ol} />
      ))}
      {/* belt */}
      <rect x={-c.hw - 12} y={HIP - 13} width={c.hw * 2 + 24} height={17} fill={LEATHER} {...ol} strokeWidth={3} />
      <path d={`M${-c.hw},${HIP - 4.5} L${c.hw},${HIP - 4.5}`} {...ln(shade(LEATHER, 0.6), 1.8)} strokeDasharray="5 5" />
      <Disc x={0} y={HIP - 4} r={11.5} />
    </>
  );
};

const cape = (c: DCtx) => {
  const w = c.sw, sway = Math.sin(c.t * 1.3) * 3;
  const d = `M${-(w - 14)},${SH - 12} Q${-(w + 34)},${SH + 120} ${-(w + 46) + sway},-74 Q${-(w + 10)},-44 ${-70 + sway},-58 Q-36,-74 ${sway},-52 Q36,-70 ${70 + sway},-56 Q${w + 12},-42 ${w + 46 + sway},-74 Q${w + 34},${SH + 120} ${w - 14},${SH - 12} Z`;
  return (
    <>
      <path d={d} fill={CAPE} {...ol} strokeWidth={6} />
      <path d={`M${w * 0.2},${SH} L${sway},-52 Q36,-70 ${70 + sway},-56 Q${w + 12},-42 ${w + 46 + sway},-74 Q${w + 34},${SH + 120} ${w - 14},${SH - 12} Z`} fill={CAPE_D} opacity={0.5} />
      <path d={`M${-(w + 14)},${SH + 70} Q${-(w + 30)},-200 ${-(w + 22) + sway},-80 M${-(w - 16)},${SH + 150} Q${-(w - 6)},-200 ${-62 + sway},-64 M${w - 16},${SH + 150} Q${w - 6},-200 ${62 + sway},-62 M${w + 14},${SH + 70} Q${w + 30},-200 ${w + 22 + sway},-80`} {...ln(CAPE_D, 3)} />
      <path d={d} fill="none" {...ol} strokeWidth={6} />
    </>
  );
};

export const THOR_D: DLook = {
  skin: SKIN, body: ARM, arm: SKIN, fore: SKIN, hand: SKIN, leg: "#343943", shin: BOOT, boot: BOOT,
  sw: 80, ww: 53, hw: 50, armK: 1.32, legK: 1.2, neck: 19, jaw: 26, scale: 1.08, muscle: true,
  eyeColor: "#3F7FC0", brow: "#7A5C2E",
  bands: {
    fore: [
      { t0: 0.4, t1: 0.97, c: LEATHER, pad: 2.6, ribs: [0.56, 0.7, 0.84] },
      { t0: 0.36, t1: 0.47, c: METAL, pad: 3.6 },
    ],
    shin: [
      { t0: 0.0, t1: 0.13, c: "#55463B", pad: 3 },
      { t0: 0.42, t1: 0.5, c: LEATHER, pad: 2 },
      { t0: 0.68, t1: 0.76, c: LEATHER, pad: 2 },
    ],
  },
  back: cape,
  skirt: (c) => {
    const y = HIP + 4, w = c.hw + 8;
    return (
      <>
        <path d={`M${-w},${y} L${w},${y} L${w + 5},${y + 40} L24,${y + 50} L20,${y + 30} L0,${y + 46} L-20,${y + 30} L-24,${y + 50} L${-w - 5},${y + 40} Z`} fill={ARM_D} {...ol} strokeWidth={4.5} />
        <path d={`M-20,${y + 30} L-22,${y + 6} M20,${y + 30} L22,${y + 6} M${-w + 6},${y + 30} L${-w + 20},${y + 34} M${w - 6},${y + 30} L${w - 20},${y + 34}`} {...ln("#1B1E23", 2.4)} />
      </>
    );
  },
  torso,
  over: (c) => (
    <>
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 22},${SH - 30} Q${s * c.sw * 0.55},${SH - 28} ${s * (c.sw - 6)},${SH - 10} L${s * (c.sw - 14)},${SH + 8} Q${s * 44},${SH - 8} ${s * 30},${SH - 6} Z`} fill={s > 0 ? CAPE_D : CAPE} {...ol} />
      ))}
    </>
  ),
  faceUnder: (c) => (
    <>
      {/* faded sides */}
      <path d={`M-48,${HY - 56} L-36,${HY - 44} Q-39,${HY - 14} -40,${HY + 4} L-48,${HY + 4} Z M48,${HY - 56} L36,${HY - 44} Q39,${HY - 14} 40,${HY + 4} L48,${HY + 4} Z`} fill={HAIR_D} opacity={0.7} />
      {/* beard */}
      <path d={`M-48,${HY - 2} L-48,${HY + 90} L48,${HY + 90} L48,${HY - 2} L40,${HY - 2} Q37,${HY + 14} 31,${HY + 24} Q25,${HY + 31} 18,${HY + 27} Q9,${HY + 22} 0,${HY + 24} Q-9,${HY + 22} -18,${HY + 27} Q-25,${HY + 31} -31,${HY + 24} Q-37,${HY + 14} -40,${HY - 2} Z`} fill={BEARD} />
      <path d={`M26,${HY + 30} Q34,${HY + 26} 38,${HY + 8} L48,${HY + 4} L48,${HY + 90} L24,${HY + 90} Z`} fill={HAIR_D} opacity={0.4} />
      <path d={`M-40,${HY - 2} Q-37,${HY + 14} -31,${HY + 24} Q-25,${HY + 31} -18,${HY + 27} M40,${HY - 2} Q37,${HY + 14} 31,${HY + 24} Q25,${HY + 31} 18,${HY + 27}`} {...ln(HAIR_D, 2.2)} />
      <path d={`M-32,${HY + 30} l2,7 M-24,${HY + 38} l2,8 M-14,${HY + 48} l1,7 M30,${HY + 32} l-2,7 M22,${HY + 42} l-2,7 M10,${HY + 50} l-1,6 M-4,${HY + 52 + c.jd} l0,6`} {...ln(HAIR_D, 2)} />
      {/* lower lip patch */}
      <path d={`M-8,${HY + 46 + c.jd} Q0,${HY + 50 + c.jd} 8,${HY + 46 + c.jd}`} {...ln(HAIR_D, 2.2)} />
    </>
  ),
  tache: (c) => {
    const x = c.fx * 0.8, y = HY + 29;
    return (
      <path d={`M${x - 21},${y + 6} Q${x - 17},${y - 3} ${x - 6},${y - 3.5} Q${x},${y - 1.5} ${x + 6},${y - 3.5} Q${x + 17},${y - 3} ${x + 21},${y + 6} Q${x + 12},${y + 2.5} ${x},${y + 2.5} Q${x - 12},${y + 2.5} ${x - 21},${y + 6} Z`} fill={BEARD} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    );
  },
  headTop: () => (
    <>
      <path d={`M-43,${HY - 12} Q-49,${HY - 38} -42,${HY - 58} Q-33,${HY - 82} -10,${HY - 86} Q8,${HY - 96} 26,${HY - 84} Q42,${HY - 74} 46,${HY - 50} Q49,${HY - 30} 43,${HY - 12} L40,${HY - 30} Q36,${HY - 46} 24,${HY - 46} Q11,${HY - 47} 3,${HY - 41} Q-9,${HY - 48} -24,${HY - 45} Q-36,${HY - 43} -40,${HY - 30} Z`} fill={HAIR} {...ol} strokeWidth={4.4} />
      <path d={`M12,${HY - 92} Q36,${HY - 80} 44,${HY - 52} Q47,${HY - 32} 43,${HY - 14} L40,${HY - 30} Q37,${HY - 44} 28,${HY - 47} Q34,${HY - 66} 12,${HY - 92} Z`} fill={HAIR_D} opacity={0.6} />
      <path d={`M-24,${HY - 47} Q-26,${HY - 68} -8,${HY - 82} M-6,${HY - 46} Q-8,${HY - 66} 8,${HY - 86} M12,${HY - 46} Q12,${HY - 64} 26,${HY - 78} M26,${HY - 47} Q30,${HY - 58} 38,${HY - 64}`} {...ln(HAIR_D, 2.4)} />
      <path d={`M-36,${HY - 50} Q-32,${HY - 70} -14,${HY - 80}`} {...ln(HAIR_L, 3)} />
    </>
  ),
};

/** Thor's hammer, held: the handle runs through the fist, the head beyond the hand. */
export const hammerHeld: DHeld = ({ x, y, ang, side }) => (
  <g transform={`translate(${x} ${y}) rotate(${-side * ang})`}>
    {/* strap loop */}
    <path d="M-3,-40 Q-22,-58 -8,-70 Q6,-78 9,-58 Q10,-48 3,-40" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d="M-3,-40 Q-22,-58 -8,-70 Q6,-78 9,-58 Q10,-48 3,-40" fill="none" stroke={LEATHER} strokeWidth={3.4} strokeLinecap="round" />
    {/* handle */}
    <rect x={-7} y={-40} width={14} height={104} rx={4} fill="#6E4A2C" {...ol} />
    <path d="M-7,-26 L7,-18 M-7,-12 L7,-4 M-7,2 L7,10 M-7,16 L7,24 M-7,30 L7,38 M-7,44 L7,52" {...ln("#3F2814", 2.4)} />
    <rect x={3} y={-38} width={3.4} height={100} fill="#3F2814" opacity={0.4} />
    <rect x={-10} y={-45} width={20} height={9} rx={3} fill={METAL} {...ol} strokeWidth={3} />
    <rect x={-10} y={56} width={20} height={9} rx={3} fill={METAL} {...ol} strokeWidth={3} />
    {/* head */}
    <path d="M-38,62 L38,62 L46,70 L46,112 L38,120 L-38,120 L-46,112 L-46,70 Z" fill={METAL} {...ol} strokeWidth={5} />
    <path d="M-38,62 L38,62 L46,70 L-46,70 Z" fill={METAL_L} />
    <path d="M22,70 L46,70 L46,112 L38,120 L22,120 Z" fill={METAL_D} opacity={0.8} />
    <path d="M-46,70 L46,70 M-46,112 L46,112 M-30,70 L-30,112 M22,70 L22,112" {...ln(METAL_D, 2.2)} />
    <path d="M-18,82 L-4,82 L-11,94 Z M-11,90 L-4,102 L-18,102 Z" fill="none" stroke={METAL_D} strokeWidth={2.2} strokeLinejoin="round" />
    <path d="M4,80 Q14,91 4,102" {...ln(METAL_D, 2.2)} />
    <path d="M-40,76 L-34,76" {...ln("#fff", 3)} />
    <path d="M-38,62 L38,62 L46,70 L46,112 L38,120 L-38,120 L-46,112 L-46,70 Z" fill="none" {...ol} strokeWidth={5} />
  </g>
);
