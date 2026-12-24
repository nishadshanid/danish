import React from "react";
import { G, INK } from "./ToonPuppet";
import type { DLook, DCtx } from "./ToonDetail";

/* Doctor Doom for the detailed toon rig, after the Doomsday poster art: green hood with a dark lining, riveted
   steel mask, cowl with two disc clasps and a chain, quilted green tunic, wide belt, long robe, plate arms and legs.
   The mask acts: the eye slots change shape and the mouth grille opens. Our own parody drawing. */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

const GREEN = "#2F7E3B", GREEN_D = "#1E5629", GREEN_L = "#56A14B", CAPE = "#245F2E", LINING = "#2A2019";
const METAL = "#9BA4AE", METAL_D = "#68717B", METAL_L = "#C6CDD5", SOCKET = "#15131A", BELT = "#2C2C32";

const Rivet: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r={2.6} fill={METAL_L} stroke={INK} strokeWidth={1.4} />
    <circle cx={x + 0.8} cy={y + 0.8} r={1} fill={METAL_D} />
  </g>
);

const Clasp: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={METAL} {...ol} strokeWidth={3.2} />
    <circle cx={x} cy={y} r={r * 0.7} fill={METAL_D} stroke={INK} strokeWidth={1.6} />
    <path d={`M${x - r * 0.4},${y - r * 0.3} L${x + r * 0.4},${y - r * 0.3} M${x - r * 0.4},${y + r * 0.3} L${x + r * 0.4},${y + r * 0.3} M${x},${y - r * 0.45} L${x},${y + r * 0.45}`} {...ln(METAL_L, 2.2)} />
    <path d={`M${x - r * 0.75},${y - r * 0.3} A${r * 0.8},${r * 0.8} 0 0 1 ${x - r * 0.2},${y - r * 0.78}`} {...ln("#fff", 2)} opacity={0.7} />
  </g>
);

/* ── the mask ── */
const face = (c: DCtx) => {
  const jd = c.jd, e = c.blink ? "closed" : c.eyes;
  const slot = (s: -1 | 1) => {
    const xi = s * 7, xo = s * 33, xm = s * 20;
    let ti = HY - 1, to = HY - 6, b = HY + 9;
    if (e === "angry") { ti = HY + 4; to = HY - 8; b = HY + 10; }
    else if (e === "wide") { ti = HY - 10; to = HY - 10; b = HY + 12; }
    else if (e === "squint") { ti = HY + 3; to = HY + 1; b = HY + 8; }
    else if (e === "sad") { ti = HY - 7; to = HY + 1; b = HY + 10; }
    else if (e === "bored") { ti = HY + 2; to = HY + 2; b = HY + 9; }
    if (c.brow === "skeptic" && s > 0) { ti -= 6; to -= 5; }
    if (c.brow === "up" && e !== "wide") { ti -= 3; to -= 3; }
    let d = `M${xi},${ti} L${xo},${to} L${xo},${b} L${xi},${b} Z`;
    if (e === "happy") d = `M${xi},${HY + 9} Q${xm},${HY - 12} ${xo},${HY + 9} Q${xm},${HY} ${xi},${HY + 9} Z`;
    if (e === "closed") d = `M${xi},${HY + 3} L${xo},${HY + 2} L${xo},${HY + 6} L${xi},${HY + 7} Z`;
    const cy = (Math.max(ti, to) + b) / 2, h = b - Math.max(ti, to);
    const id = `${c.uid}-m${s}`;
    return (
      <g key={s}>
        <clipPath id={id}><path d={d} /></clipPath>
        <path d={d} fill={SOCKET} stroke={METAL_L} strokeWidth={6} strokeLinejoin="round" />
        <path d={d} fill={SOCKET} {...ol} strokeWidth={3} />
        {e !== "happy" && e !== "closed" && (
          <g clipPath={`url(#${id})`}>
            <ellipse cx={xm + c.lookX * 3} cy={cy + 0.5} rx={e === "wide" ? 8.5 : 11.5} ry={e === "wide" ? 8.5 : Math.max(4, h * 0.62)} fill="#F4F1E6" />
            <circle cx={xm + c.lookX * 7.5} cy={cy + 1} r={e === "wide" ? 2.4 : 3.6} fill={INK} />
          </g>
        )}
      </g>
    );
  };
  /* mouth grille */
  const my = HY + 39, m = c.mouth;
  const bars = (x0: number, x1: number, y0: number, y1: number) => {
    let d = "";
    for (let x = x0 + 5; x < x1 - 1; x += 5.5) d += `M${x},${y0} L${x},${y1} `;
    return <path d={d} stroke={METAL} strokeWidth={2.2} />;
  };
  let mouth: React.ReactNode;
  const box = (w: number, h: number, round = 3) => (
    <>
      <rect x={-w} y={my - 5} width={w * 2} height={h} rx={round} fill={SOCKET} {...ol} strokeWidth={3} />
      {bars(-w, w, my - 4, my - 5 + Math.min(h - 1, 7))}
      {h > 12 && <ellipse cx={0} cy={my - 5 + h - 5} rx={w * 0.5} ry={3.4} fill="#B8485C" />}
    </>
  );
  if (m === "roar") mouth = box(16, 24);
  else if (m === "laugh") mouth = box(16, 18, 7);
  else if (m === "open" || m === "t2") mouth = box(13, 12);
  else if (m === "o" || m === "t3") mouth = box(8, 15, 6);
  else if (m === "t1") mouth = box(11, 7);
  else if (m === "teeth") mouth = (
    <>
      <rect x={-16} y={my - 6} width={32} height={13} rx={2} fill={SOCKET} {...ol} strokeWidth={3} />
      {bars(-16, 16, my - 5, my + 6)}
      <path d={`M-15,${my + 0.5} L15,${my + 0.5}`} stroke={METAL} strokeWidth={2} />
    </>
  );
  else {
    const up = m === "smile" || m === "grin" || m === "smirk";
    const k = up ? -1 : m === "frown" ? 1.5 : 0.45; // curve: + = corners down
    const d = `M-15,${my + 3 * k} Q0,${my - 5 * k} 15,${my + (m === "smirk" ? -6 : 3 * k)} L15,${my + (m === "smirk" ? 0 : 3 * k + 6)} Q0,${my - 5 * k + 6} -15,${my + 3 * k + 6} Z`;
    mouth = (
      <>
        <path d={d} fill={SOCKET} {...ol} strokeWidth={3} />
        <path d={`M-9,${my - 2 * k} l0,6 M-3,${my - 3.6 * k} l0,6 M3,${my - 3.6 * k} l0,6 M9,${my - 2 * k} l0,6`} stroke={METAL} strokeWidth={2.2} />
      </>
    );
  }
  return (
    <>
      {/* plates */}
      <path d={`M0,${HY - 56} L0,${HY - 22}`} {...ln(METAL_D, 2.4)} />
      <path d={`M-42,${HY - 13} L-9,${HY - 7} L0,${HY - 12} L9,${HY - 7} L42,${HY - 13} L42,${HY - 22} L0,${HY - 20} L-42,${HY - 22} Z`} fill={METAL_L} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M-10,${HY + 23} L-30,${HY + 46 + jd * 0.5} M10,${HY + 23} L30,${HY + 46 + jd * 0.5} M-36,${HY + 12} L-38,${HY + 30} M36,${HY + 12} L38,${HY + 30} M-20,${HY + 54 + jd} Q0,${HY + 49 + jd} 20,${HY + 54 + jd}`} {...ln(METAL_D, 2.4)} />
      <path d={`M-30,${HY - 40} l8,5 M22,${HY + 30} l7,-3 M-26,${HY + 28} l5,4`} {...ln(METAL_D, 1.6)} />
      {slot(-1)}{slot(1)}
      {/* nose plate */}
      <path d={`M-5,${HY - 6} L5,${HY - 6} L11,${HY + 22} L0,${HY + 28} L-11,${HY + 22} Z`} fill={METAL_L} stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
      <path d={`M1,${HY - 5} L5,${HY - 6} L11,${HY + 22} L0,${HY + 28} Z`} fill={METAL_D} opacity={0.7} />
      <path d={`M-6,${HY + 20} l3,3 M6,${HY + 20} l-3,3`} {...ln(INK, 2)} />
      {mouth}
      {[[-34, -30], [34, -30], [-37, 22], [37, 22], [-24, 47 + jd * 0.6], [24, 47 + jd * 0.6], [0, -40]].map(([x, y], i) => <Rivet key={i} x={x} y={HY + y} />)}
    </>
  );
};

const HOOD_OUT = `M-60,${HY + 66} Q-84,${HY + 20} -72,${HY - 30} Q-58,${HY - 82} -6,${HY - 92} Q4,${HY - 98} 12,${HY - 91} Q58,${HY - 80} 72,${HY - 30} Q84,${HY + 20} 60,${HY + 66} Z`;
const HOOD_IN = `M-37,${HY + 54} Q-45,${HY + 12} -41,${HY - 24} Q-32,${HY - 58} 0,${HY - 60} Q32,${HY - 58} 41,${HY - 24} Q45,${HY + 12} 37,${HY + 54} Q0,${HY + 74} -37,${HY + 54} Z`;

const cape = (c: DCtx) => {
  const w = c.sw, sway = Math.sin(c.t * 1.2) * 3;
  const d = `M${-(w - 6)},${SH - 16} Q${-(w + 44)},${SH + 130} ${-(w + 62) + sway},-40 Q${-(w + 20)},-12 ${-74 + sway},-26 Q-38,-40 ${sway},-20 Q38,-40 ${74 + sway},-24 Q${w + 22},-10 ${w + 62 + sway},-40 Q${w + 44},${SH + 130} ${w - 6},${SH - 16} Z`;
  return (
    <>
      <path d={d} fill={CAPE} {...ol} strokeWidth={6} />
      <path d={`M${w * 0.2},${SH} L${sway},-20 Q38,-40 ${74 + sway},-24 Q${w + 22},-10 ${w + 62 + sway},-40 Q${w + 44},${SH + 130} ${w - 6},${SH - 16} Z`} fill={LINING} opacity={0.45} />
      <path d={`M${-(w + 22)},${SH + 80} Q${-(w + 42)},-180 ${-(w + 34) + sway},-44 M${-(w - 4)},${SH + 170} Q${-(w + 6)},-160 ${-70 + sway},-30 M${w - 4},${SH + 170} Q${w + 6},-160 ${70 + sway},-28 M${w + 22},${SH + 80} Q${w + 42},-180 ${w + 34 + sway},-44`} {...ln(GREEN_D, 3)} />
      <path d={d} fill="none" {...ol} strokeWidth={6} />
    </>
  );
};

const quilt = (x0: number, x1: number, y0: number, y1: number, step: number) => {
  let d = "";
  for (let x = x0; x <= x1; x += step) d += `M${x},${y0} L${x},${y1} `;
  for (let y = y0; y <= y1; y += step) d += `M${x0},${y} L${x1},${y} `;
  return d;
};

const plate = (c: string, ribs: number[]) => ({ c, ribs });

export const DOOM_D: DLook = {
  skin: METAL, body: GREEN, arm: METAL, fore: METAL, hand: METAL, leg: METAL, shin: METAL, boot: METAL_D,
  sw: 76, ww: 54, hw: 52, armK: 1.24, legK: 1.2, neck: 16, jaw: 22, scale: 1.1, bulk: 0.75, helmet: true, face,
  bands: {
    arm: [{ t0: 0.34, t1: 0.9, pad: 0.6, ...plate(METAL, [0.5, 0.66, 0.8]) }, { t0: 0.86, t1: 1.08, pad: 3.4, ...plate(METAL_L, []) }],
    fore: [{ t0: 0.2, t1: 0.98, pad: 3, ...plate(METAL_L, [0.4, 0.58, 0.76, 0.9]) }],
    thigh: [{ t0: 0.84, t1: 1.08, pad: 3.4, ...plate(METAL_L, []) }],
    shin: [{ t0: 0.12, t1: 0.94, pad: 2.6, ...plate(METAL, [0.34, 0.56, 0.78]) }],
  },
  back: cape,
  skirt: (c) => {
    const t = HIP - 6, b = -104, w0 = c.hw + 6, w1 = c.hw + 34;
    const d = `M${-w0},${t} L${w0},${t} Q${w1 - 6},${(t + b) / 2} ${w1},${b - 6} Q${w1 * 0.66},${b + 12} ${w1 * 0.36},${b} Q${w1 * 0.16},${b - 10} 0,${b + 6} Q${-w1 * 0.2},${b + 14} ${-w1 * 0.42},${b + 2} Q${-w1 * 0.7},${b - 8} ${-w1},${b - 4} Q${-w1 + 6},${(t + b) / 2} ${-w0},${t} Z`;
    return (
      <>
        <path d={d} fill={GREEN} {...ol} strokeWidth={6} />
        <path d={`M12,${t} L18,${b + 2} Q${w1 * 0.3},${b - 6} ${w1 * 0.36},${b} Q${w1 * 0.66},${b + 12} ${w1},${b - 6} Q${w1 - 6},${(t + b) / 2} ${w0},${t} Z`} fill={GREEN_D} opacity={0.6} />
        <path d={`M-30,${t + 30} Q-40,${b - 60} ${-w1 * 0.42},${b} M-6,${t + 30} Q-4,${b - 50} 0,${b + 4} M26,${t + 30} Q32,${b - 60} ${w1 * 0.36},${b - 2} M${-w0 - 4},${t + 50} Q${-w1 + 2},${b - 50} ${-w1 + 8},${b - 8} M${w0 + 4},${t + 50} Q${w1 - 2},${b - 50} ${w1 - 8},${b - 10}`} {...ln(GREEN_D, 3)} />
        <path d={`M-18,${t + 40} Q-22,${b - 50} -24,${b - 6}`} {...ln(GREEN_L, 3)} />
        <path d={d} fill="none" {...ol} strokeWidth={6} />
      </>
    );
  },
  torso: (c) => (
    <>
      <path d={quilt(-c.sw - 4, c.sw + 4, SH + 34, HIP - 24, 17)} {...ln(GREEN_D, 2.4)} />
      <path d={`M${-c.sw},${SH + 40} L-20,${SH + 40} L-20,${HIP - 24} L${-c.sw},${HIP - 24} Z`} fill={GREEN_L} opacity={0.18} />
      {/* belt */}
      <rect x={-c.hw - 14} y={HIP - 26} width={c.hw * 2 + 28} height={28} fill={BELT} {...ol} strokeWidth={3.4} />
      <path d={`M${-c.hw - 10},${HIP - 19} L${c.hw + 10},${HIP - 19}`} {...ln("#4A4A54", 2)} />
      <rect x={-19} y={HIP - 31} width={38} height={36} rx={3} fill={METAL} {...ol} strokeWidth={3.4} />
      <rect x={-11} y={HIP - 23} width={22} height={20} rx={2} fill={BELT} stroke={INK} strokeWidth={2.4} />
      <path d={`M2,${HIP - 31} L19,${HIP - 31} L19,${HIP + 5} L12,${HIP + 5} L12,${HIP - 23} L2,${HIP - 23} Z`} fill={METAL_D} opacity={0.6} />
    </>
  ),
  over: (c) => (
    <>
      {/* the tunic runs on into the robe: hide the waist seam */}
      <path d={`M${-c.hw - 2},${HIP + 4} L${c.hw + 2},${HIP + 4} L${c.hw + 6},${HIP + 36} L${-c.hw - 6},${HIP + 36} Z`} fill={GREEN} />
      <path d={`M13,${HIP + 4} L${c.hw + 2},${HIP + 4} L${c.hw + 6},${HIP + 36} L15,${HIP + 36} Z`} fill={GREEN_D} opacity={0.6} />
      <path d={`M-28,${HIP + 8} L-31,${HIP + 36} M-7,${HIP + 8} L-6,${HIP + 36} M24,${HIP + 8} L27,${HIP + 36}`} {...ln(GREEN_D, 3)} />
    </>
  ),
  headBack: () => (
    <>
      <path d={HOOD_OUT} fill={GREEN} {...ol} strokeWidth={6} />
      <path d={HOOD_IN} fill={LINING} />
    </>
  ),
  headTop: () => (
    <>
      <path d={`${HOOD_OUT} ${HOOD_IN}`} fillRule="evenodd" fill={GREEN} />
      <path d={`M14,${HY - 90} Q58,${HY - 80} 72,${HY - 30} Q84,${HY + 20} 60,${HY + 66} L40,${HY + 50} Q46,${HY + 12} 42,${HY - 24} Q34,${HY - 56} 14,${HY - 60} Z`} fill={GREEN_D} opacity={0.6} />
      <path d={`M-56,${HY - 44} Q-68,${HY - 6} -58,${HY + 40} M-30,${HY - 78} Q-46,${HY - 62} -52,${HY - 40} M26,${HY - 80} Q48,${HY - 64} 56,${HY - 36} M60,${HY - 8} Q66,${HY + 20} 56,${HY + 46}`} {...ln(GREEN_D, 2.8)} />
      <path d={`M-44,${HY - 70} Q-62,${HY - 44} -64,${HY - 14}`} {...ln(GREEN_L, 3)} />
      <path d={HOOD_IN} fill="none" {...ol} strokeWidth={4.6} />
      <path d={HOOD_OUT} fill="none" {...ol} strokeWidth={6} />
    </>
  ),
  front: (c) => {
    const w = c.sw;
    const d = `M-34,${HY + 56} Q${-w * 0.9},${SH - 34} ${-(w + 30)},${SH + 2} Q${-(w + 36)},${SH + 30} ${-(w + 14)},${SH + 44} Q-46,${SH + 26} -22,${SH + 42} Q0,${SH + 54} 22,${SH + 42} Q46,${SH + 26} ${w + 14},${SH + 44} Q${w + 36},${SH + 30} ${w + 30},${SH + 2} Q${w * 0.9},${SH - 34} 34,${HY + 56} Q0,${HY + 76} -34,${HY + 56} Z`;
    return (
      <>
        <path d={d} fill={GREEN_L} {...ol} strokeWidth={5.4} />
        <path d={`M10,${HY + 68} Q40,${HY + 64} ${w * 0.9},${SH - 26} Q${w + 30},${SH - 6} ${w + 30},${SH + 2} Q${w + 36},${SH + 30} ${w + 14},${SH + 44} Q46,${SH + 26} 22,${SH + 42} Q14,${SH + 46} 8,${SH + 48} Z`} fill={GREEN} opacity={0.7} />
        <path d={`M-40,${HY + 70} Q${-w * 0.8},${SH - 16} ${-(w + 16)},${SH + 22} M-20,${HY + 76} Q-40,${SH + 2} -50,${SH + 24} M24,${HY + 76} Q44,${SH + 2} 54,${SH + 24} M44,${HY + 70} Q${w * 0.8},${SH - 16} ${w + 18},${SH + 22}`} {...ln(GREEN_D, 2.8)} />
        <path d={d} fill="none" {...ol} strokeWidth={5.4} />
        {/* chain + clasps */}
        <path d={`M-40,${SH + 40} Q0,${SH + 66} 40,${SH + 40}`} {...ln(INK, 6)} />
        <path d={`M-40,${SH + 40} Q0,${SH + 66} 40,${SH + 40}`} {...ln(METAL_L, 3)} strokeDasharray="5 3" />
        <Clasp x={-42} y={SH + 38} r={14} />
        <Clasp x={42} y={SH + 38} r={14} />
      </>
    );
  },
};
