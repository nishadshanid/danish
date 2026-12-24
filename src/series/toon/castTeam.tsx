import { G, INK, shade } from "./ToonPuppet";
import type { DLook, DCtx } from "./ToonDetail";
import { REED_D } from "./castReed";

/* The rest of the "Doom looks sus" cast for the detailed toon rig: Sue, Johnny, Ben (Fantastic Four, in Reed's suit)
   and Yelena, Bucky, Red Guardian, Walker (Thunderbolts). Our own parody drawings. */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });
const WHITE = "#F1F3F5", METAL = "#9BA4AE", METAL_L = "#C6CDD5";

const star = (x: number, y: number, r: number, fill: string, w = 2.6) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return <polygon points={p} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" />;
};
const stubble = (c: DCtx, col: string, o = 0.26) => (
  <path d={`M-48,${HY + 2} L-48,${HY + 90} L48,${HY + 90} L48,${HY + 2} L40,${HY + 2} Q39,${HY + 22} 32,${HY + 32} Q25,${HY + 38} 19,${HY + 32} Q10,${HY + 26} 0,${HY + 27} Q-10,${HY + 26} -19,${HY + 32} Q-25,${HY + 38} -32,${HY + 32} Q-39,${HY + 22} -40,${HY + 2} Z`} fill={col} opacity={o} />
);
const seam = (c: DCtx, col: string, dark: string) => (
  <>
    <path d={`M${-c.hw + 3},${HIP + 4} L${c.hw - 3},${HIP + 4} L${c.hw - 2},${HIP + 34} L${-c.hw + 2},${HIP + 34} Z`} fill={col} />
    <path d={`M${c.hw * 0.5},${HIP + 4} L${c.hw - 3},${HIP + 4} L${c.hw - 2},${HIP + 34} L${c.hw * 0.56},${HIP + 34} Z`} fill={dark} opacity={0.55} />
    <path d={`M0,${HIP + 16} L0,${HIP + 36}`} {...ln(dark, 2.6)} />
  </>
);

/* ── Sue ── */
const BLONDE = "#E6C766", BLONDE_D = "#B9983E", BLONDE_L = "#F4E19A";
export const SUE_D: DLook = {
  ...REED_D, skin: "#F0C9A8", fem: true, noEars: true, lip: "#C0564F", brow: "#9A7A3A", eyeColor: "#3E78B0",
  sw: 52, ww: 35, hw: 45, armK: 0.8, legK: 0.88, neck: 11, jaw: 14, scale: 0.97, bulk: 0.2,
  tache: undefined,
  headBack: () => (
    <>
      <path d={`M-52,${HY - 10} C-62,${HY - 88} 62,${HY - 88} 52,${HY - 10} L62,${SH + 62} Q40,${SH + 84} 20,${SH + 64} L-20,${SH + 64} Q-40,${SH + 84} -62,${SH + 62} Z`} fill={BLONDE} {...ol} strokeWidth={4.6} />
      <path d={`M-48,${HY + 30} Q-52,${SH + 10} -44,${SH + 58} M48,${HY + 30} Q52,${SH + 10} 44,${SH + 58} M-36,${SH + 10} Q-34,${SH + 40} -30,${SH + 62}`} {...ln(BLONDE_D, 2.6)} />
    </>
  ),
  faceUnder: () => null,
  headTop: () => (
    <>
      <path d={`M-48,${HY + 34} Q-58,${HY - 30} -46,${HY - 60} Q-32,${HY - 86} 0,${HY - 86} Q32,${HY - 86} 46,${HY - 60} Q58,${HY - 30} 48,${HY + 34} L39,${HY + 14} Q41,${HY - 20} 26,${HY - 36} Q12,${HY - 46} 4,${HY - 48} Q-6,${HY - 38} -22,${HY - 34} Q-40,${HY - 22} -39,${HY + 14} Z`} fill={BLONDE} {...ol} strokeWidth={4.4} />
      <path d={`M4,${HY - 48} Q6,${HY - 70} 0,${HY - 84} M-20,${HY - 36} Q-34,${HY - 56} -30,${HY - 72} M26,${HY - 38} Q40,${HY - 54} 36,${HY - 70} M-44,${HY - 10} Q-48,${HY + 10} -45,${HY + 26} M44,${HY - 10} Q48,${HY + 10} 45,${HY + 26}`} {...ln(BLONDE_D, 2.4)} />
      <path d={`M-38,${HY - 50} Q-28,${HY - 72} -10,${HY - 78}`} {...ln(BLONDE_L, 3)} />
    </>
  ),
};

/* ── Johnny ── */
const JH = "#D8B25C", JH_D = "#A9883A";
export const JOHNNY_D: DLook = {
  ...REED_D, skin: "#EDBE98", brow: "#8A6C30", eyeColor: "#3E78B0",
  sw: 62, ww: 43, hw: 46, armK: 1.0, legK: 1.0, neck: 14, jaw: 20, scale: 1.0, bulk: 0.45,
  tache: undefined,
  faceUnder: () => <path d={`M-48,${HY - 44} L-36,${HY - 36} Q-39,${HY - 18} -40,${HY - 4} L-48,${HY - 4} Z M48,${HY - 44} L36,${HY - 36} Q39,${HY - 18} 40,${HY - 4} L48,${HY - 4} Z`} fill={JH_D} opacity={0.7} />,
  headTop: () => (
    <>
      <path d={`M-43,${HY - 10} Q-50,${HY - 38} -44,${HY - 56} Q-36,${HY - 76} -16,${HY - 80} L-8,${HY - 90} L0,${HY - 80} L10,${HY - 92} L18,${HY - 80} Q38,${HY - 74} 45,${HY - 54} Q50,${HY - 36} 43,${HY - 10} L40,${HY - 28} Q36,${HY - 42} 24,${HY - 40} L14,${HY - 32} L6,${HY - 42} L-6,${HY - 34} L-16,${HY - 44} Q-34,${HY - 44} -40,${HY - 28} Z`} fill={JH} {...ol} strokeWidth={4.4} />
      <path d={`M-22,${HY - 46} Q-24,${HY - 62} -12,${HY - 74} M-2,${HY - 40} Q-2,${HY - 60} 8,${HY - 76} M18,${HY - 40} Q22,${HY - 56} 32,${HY - 66}`} {...ln(JH_D, 2.4)} />
    </>
  ),
};

/* ── Ben ── */
const ROCK = "#DB8530", ROCK_D = "#A85C16", ROCK_L = "#EFA552";
export const BEN_D: DLook = {
  ...REED_D, skin: ROCK, hand: ROCK, fore: ROCK, noEars: true, brow: "#8A4A10", eyeColor: "#3E78B0", lip: ROCK_D,
  sw: 94, ww: 70, hw: 62, armK: 1.6, legK: 1.42, neck: 30, jaw: 34, scale: 1.14, bulk: 0.9,
  tache: undefined,
  bands: { fore: [{ t0: -0.04, t1: 0.14, c: WHITE, pad: 3.2 }], shin: REED_D.bands?.shin },
  faceUnder: (c) => (
    <>
      <path d={`M-48,${HY - 70} L48,${HY - 70} L48,${HY - 24} L20,${HY - 20} L0,${HY - 26} L-20,${HY - 20} L-48,${HY - 24} Z`} fill={ROCK_L} opacity={0.55} />
      <path d={`M-44,${HY - 22} L-20,${HY - 20} L0,${HY - 26} L20,${HY - 20} L44,${HY - 22} M0,${HY - 26} L-4,${HY - 44} L8,${HY - 58} M-4,${HY - 44} L-26,${HY - 50} L-34,${HY - 40} M8,${HY - 58} L28,${HY - 48} L40,${HY - 52} M-40,${HY + 10} L-28,${HY + 22} L-36,${HY + 38} M-28,${HY + 22} L-14,${HY + 26} M40,${HY + 10} L28,${HY + 22} L36,${HY + 38} M28,${HY + 22} L14,${HY + 26} M-22,${HY + 50 + c.jd} L-6,${HY + 46 + c.jd} L8,${HY + 52 + c.jd} L24,${HY + 46 + c.jd}`} {...ln(ROCK_D, 2.6)} />
    </>
  ),
  headTop: () => (
    <>
      <path d={`M-42,${HY - 12} Q-24,${HY - 20} -8,${HY - 9} L-9,${HY - 16} Q-24,${HY - 27} -43,${HY - 19} Z M42,${HY - 12} Q24,${HY - 20} 8,${HY - 9} L9,${HY - 16} Q24,${HY - 27} 43,${HY - 19} Z`} fill={ROCK_D} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    </>
  ),
};

/* ── Yelena ── */
const VEST = "#46523F", VEST_D = "#2E382A", TAC = "#24272B";
export const YELENA_D: DLook = {
  skin: "#F0CCAE", body: VEST, arm: TAC, fore: TAC, hand: "#F0CCAE", leg: TAC, shin: "#17191C", boot: "#17191C",
  fem: true, noEars: true, lip: "#B8605A", brow: "#8A7040", eyeColor: "#5E7A4A",
  sw: 52, ww: 36, hw: 44, armK: 0.82, legK: 0.9, neck: 11, jaw: 15, scale: 0.93, bulk: 0.25,
  bands: { fore: [{ t0: 0.62, t1: 0.98, c: "#17191C", pad: 2.4, ribs: [0.78] }], thigh: [{ t0: 0.3, t1: 0.44, c: "#17191C", pad: 2.2 }], shin: [{ t0: 0.02, t1: 0.14, c: "#30343A", pad: 2.6 }] },
  torso: (c) => (
    <>
      <path d={`M-16,${SH - 34} L16,${SH - 34} L10,${SH + 2} L0,${SH + 10} L-10,${SH + 2} Z`} fill={TAC} {...ol} strokeWidth={3} />
      <path d={`M0,${SH + 10} L0,${HIP - 14}`} {...ln(INK, 2.6)} />
      <path d={`M-30,${SH - 30} L-24,${SH + 60} M30,${SH - 30} L24,${SH + 60}`} {...ln(VEST_D, 6)} />
      {[-1, 1].map((s) => <rect key={s} x={s * 24 - 11} y={SH + 62} width={22} height={24} rx={3} fill={VEST_D} stroke={INK} strokeWidth={2.4} />)}
      <path d={`M${-c.sw},${SH + 100} L${c.sw},${SH + 100}`} {...ln(VEST_D, 2.6)} />
      <rect x={-c.hw - 10} y={HIP - 14} width={c.hw * 2 + 20} height={15} fill="#17191C" {...ol} strokeWidth={3} />
      <rect x={-9} y={HIP - 16} width={18} height={19} rx={3} fill={METAL} {...ol} strokeWidth={2.6} />
      {[-30, 30].map((x) => <rect key={x} x={x - 8} y={HIP - 12} width={16} height={18} rx={2} fill={VEST_D} stroke={INK} strokeWidth={2.2} />)}
    </>
  ),
  over: (c) => (
    <>
      {seam(c, TAC, "#101214")}
      {/* braid over the shoulder */}
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={30 + i * 2.5} cy={HY + 62 + i * 17} rx={9.5 - i * 0.8} ry={11} fill={i % 2 ? BLONDE_D : BLONDE} stroke={INK} strokeWidth={2.6} transform={`rotate(${i % 2 ? 18 : -18} ${30 + i * 2.5} ${HY + 62 + i * 17})`} />)}
    </>
  ),
  headBack: () => <path d={`M-50,${HY - 10} C-58,${HY - 84} 58,${HY - 84} 50,${HY - 10} L46,${HY + 50} L-46,${HY + 50} Z`} fill={BLONDE_D} {...ol} strokeWidth={4.4} />,
  headTop: () => (
    <>
      <path d={`M-47,${HY + 16} Q-56,${HY - 30} -45,${HY - 58} Q-32,${HY - 82} 0,${HY - 82} Q32,${HY - 82} 45,${HY - 58} Q56,${HY - 30} 47,${HY + 16} L40,${HY - 2} Q40,${HY - 26} 22,${HY - 40} Q8,${HY - 46} 0,${HY - 50} Q-8,${HY - 46} -22,${HY - 40} Q-40,${HY - 26} -40,${HY - 2} Z`} fill={BLONDE} {...ol} strokeWidth={4.4} />
      <path d={`M0,${HY - 50} L0,${HY - 82} M-20,${HY - 42} Q-36,${HY - 56} -34,${HY - 70} M20,${HY - 42} Q36,${HY - 56} 34,${HY - 70}`} {...ln(BLONDE_D, 2.4)} />
    </>
  ),
};

/* ── Bucky ── */
const BH = "#3A2A22", BH_L = "#5A4436", BSUIT = "#262A33", BSUIT_D = "#15181E";
export const BUCKY_D: DLook = {
  skin: "#E3B592", body: BSUIT, arm: METAL, fore: METAL, hand: METAL_L, armL: BSUIT, foreL: BSUIT, handL: "#1A1C20",
  leg: BSUIT, shin: BSUIT_D, boot: BSUIT_D, noEars: true, brow: "#2E211A", eyeColor: "#4A78A8",
  sw: 70, ww: 48, hw: 48, armK: 1.12, legK: 1.1, neck: 15, jaw: 23, scale: 1.04, bulk: 0.7,
  bands: { fore: [{ t0: 0.1, t1: 0.96, c: METAL, pad: 0.8, ribs: [0.26, 0.42, 0.58, 0.74, 0.88] }], foreL: [{ t0: 0.6, t1: 0.96, c: BSUIT_D, pad: 2.4 }], shin: [{ t0: 0.04, t1: 0.16, c: "#3A3F4A", pad: 2.6 }] },
  torso: (c) => (
    <>
      <path d={`M-18,${SH - 34} L18,${SH - 34} L10,${SH} L0,${SH + 8} L-10,${SH} Z`} fill={BSUIT_D} {...ol} strokeWidth={3} />
      <path d={`M${-c.sw},${SH + 6} L${c.ww},${HIP - 30} L${c.ww},${HIP - 46} L${-c.sw + 20},${SH - 14} Z`} fill={BSUIT_D} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => <rect key={i} x={-22 + i * 22} y={SH + 44 + i * 28} width={15} height={11} rx={2} fill={METAL} stroke={INK} strokeWidth={2} transform={`rotate(40 ${-14 + i * 22} ${SH + 50 + i * 28})`} />)}
      <path d={`M0,${SH + 8} L0,${HIP - 14} M${-c.sw},${SH + 90} Q0,${SH + 104} ${c.sw},${SH + 90}`} {...ln(BSUIT_D, 2.6)} />
      <rect x={-c.hw - 10} y={HIP - 14} width={c.hw * 2 + 20} height={15} fill={BSUIT_D} {...ol} strokeWidth={3} />
      <rect x={-10} y={HIP - 16} width={20} height={19} rx={3} fill={METAL} {...ol} strokeWidth={2.6} />
    </>
  ),
  over: (c) => seam(c, BSUIT, BSUIT_D),
  headBack: () => <path d={`M-52,${HY - 10} C-62,${HY - 86} 62,${HY - 86} 52,${HY - 10} L56,${HY + 58} Q42,${HY + 72} 30,${HY + 56} L-30,${HY + 56} Q-42,${HY + 72} -56,${HY + 58} Z`} fill={BH} {...ol} strokeWidth={4.4} />,
  faceUnder: (c) => stubble(c, BH, 0.3),
  headTop: () => (
    <>
      <path d={`M-49,${HY + 44} Q-58,${HY - 28} -46,${HY - 58} Q-32,${HY - 84} 0,${HY - 84} Q32,${HY - 84} 46,${HY - 58} Q58,${HY - 28} 49,${HY + 44} L40,${HY + 26} Q42,${HY - 14} 30,${HY - 32} Q14,${HY - 44} 2,${HY - 48} Q-12,${HY - 42} -28,${HY - 32} Q-42,${HY - 14} -40,${HY + 26} Z`} fill={BH} {...ol} strokeWidth={4.4} />
      <path d={`M2,${HY - 48} Q4,${HY - 68} 0,${HY - 82} M-26,${HY - 34} Q-40,${HY - 52} -36,${HY - 68} M28,${HY - 34} Q42,${HY - 52} 38,${HY - 68} M-45,${HY} Q-47,${HY + 20} -44,${HY + 36} M45,${HY} Q47,${HY + 20} 44,${HY + 36}`} {...ln(BH_L, 2.4)} />
    </>
  ),
};

/* ── Red Guardian ── */
const RG = "#B8262F", RG_D = "#7F1820", RG_BEARD = "#7A6A5C", RG_BEARD_D = "#544840";
export const RED_GUARDIAN_D: DLook = {
  skin: "#E5B48E", body: RG, arm: RG, fore: RG, hand: WHITE, leg: RG, shin: RG_D, boot: RG_D, noEars: true, brow: "#4A3E36", eyeColor: "#5A4630",
  sw: 86, ww: 70, hw: 60, armK: 1.32, legK: 1.26, neck: 20, jaw: 28, scale: 1.08, bulk: 0.8,
  bands: { fore: [{ t0: 0.5, t1: 0.97, c: WHITE, pad: 2.8, ribs: [0.62] }], shin: [{ t0: 0.02, t1: 0.16, c: WHITE, pad: 2.8 }] },
  torso: (c) => (
    <>
      <path d={`M${-c.sw - 4},${SH + 20} L-44,${SH + 30} L-50,${HIP - 14} L${-c.sw - 4},${HIP - 14} Z M${c.sw + 4},${SH + 20} L44,${SH + 30} L50,${HIP - 14} L${c.sw + 4},${HIP - 14} Z`} fill={RG_D} />
      <path d={`M-20,${SH - 34} L20,${SH - 34} L12,${SH - 2} L0,${SH + 6} L-12,${SH - 2} Z`} fill={RG_D} {...ol} strokeWidth={3} />
      {star(0, SH + 70, 34, WHITE, 3)}
      <path d={`M-44,${SH + 30} L-50,${HIP - 14} M44,${SH + 30} L50,${HIP - 14}`} {...ln(INK, 2.4)} />
      <rect x={-c.hw - 12} y={HIP - 15} width={c.hw * 2 + 24} height={17} fill={WHITE} {...ol} strokeWidth={3} />
      <rect x={-12} y={HIP - 17} width={24} height={21} rx={3} fill={METAL_L} {...ol} strokeWidth={2.6} />
    </>
  ),
  over: (c) => seam(c, RG, RG_D),
  faceUnder: (c) => (
    <>
      <path d={`M-48,${HY - 6} L-48,${HY + 90} L48,${HY + 90} L48,${HY - 6} L40,${HY - 6} Q38,${HY + 10} 32,${HY + 20} Q25,${HY + 28} 18,${HY + 25} Q9,${HY + 21} 0,${HY + 23} Q-9,${HY + 21} -18,${HY + 25} Q-25,${HY + 28} -32,${HY + 20} Q-38,${HY + 10} -40,${HY - 6} Z`} fill={RG_BEARD} />
      <path d={`M-30,${HY + 32} l2,8 M-20,${HY + 42} l2,8 M-8,${HY + 50 + c.jd} l1,6 M30,${HY + 32} l-2,8 M20,${HY + 42} l-2,8 M8,${HY + 50 + c.jd} l-1,6`} {...ln(RG_BEARD_D, 2.2)} />
    </>
  ),
  tache: (c) => {
    const x = c.fx * 0.8, y = HY + 29;
    return <path d={`M${x - 24},${y + 9} Q${x - 20},${y - 4} ${x - 6},${y - 5} Q${x},${y - 2} ${x + 6},${y - 5} Q${x + 20},${y - 4} ${x + 24},${y + 9} Q${x + 12},${y + 3} ${x},${y + 3} Q${x - 12},${y + 3} ${x - 24},${y + 9} Z`} fill={RG_BEARD} stroke={INK} strokeWidth={2} strokeLinejoin="round" />;
  },
  headTop: () => (
    <>
      <path d={`M-47,${HY + 8} Q-54,${HY - 40} -43,${HY - 60} Q-28,${HY - 80} 0,${HY - 80} Q28,${HY - 80} 43,${HY - 60} Q54,${HY - 40} 47,${HY + 8} L39,${HY + 8} L38,${HY - 20} Q20,${HY - 28} 0,${HY - 25} Q-20,${HY - 28} -38,${HY - 20} L-39,${HY + 8} Z`} fill={RG} {...ol} strokeWidth={4.4} />
      <path d={`M12,${HY - 79} Q40,${HY - 72} 46,${HY - 44} Q50,${HY - 20} 47,${HY + 8} L39,${HY + 8} L38,${HY - 20} Q28,${HY - 25} 16,${HY - 26} Z`} fill={RG_D} opacity={0.6} />
      {star(0, HY - 52, 15, WHITE, 2.2)}
    </>
  ),
};

/* ── Walker (U.S. Agent) ── */
const WK = "#1F2530", WK_D = "#12161D", WK_RED = "#B8262F";
export const WALKER_D: DLook = {
  skin: "#E8BC98", body: WK, arm: WK, fore: WK, hand: WK_RED, leg: WK, shin: WK_D, boot: WK_D, noEars: true, brow: "#5A4630", eyeColor: "#4A78A8",
  sw: 74, ww: 50, hw: 48, armK: 1.16, legK: 1.12, neck: 16, jaw: 26, scale: 1.05, bulk: 0.75,
  bands: { arm: [{ t0: 0.06, t1: 0.2, c: WK_RED, pad: 1.4 }], fore: [{ t0: 0.5, t1: 0.96, c: WK_RED, pad: 2.6, ribs: [0.64] }], shin: [{ t0: 0.04, t1: 0.16, c: WK_RED, pad: 2.6 }] },
  torso: (c) => (
    <>
      <path d={`M-18,${SH - 34} L18,${SH - 34} L10,${SH - 2} L0,${SH + 6} L-10,${SH - 2} Z`} fill={WK_D} {...ol} strokeWidth={3} />
      <rect x={-c.sw - 6} y={SH + 40} width={c.sw * 2 + 12} height={12} fill={WK_RED} stroke={INK} strokeWidth={2.4} />
      <rect x={-c.sw - 6} y={SH + 52} width={c.sw * 2 + 12} height={11} fill={WHITE} stroke={INK} strokeWidth={2.4} />
      <rect x={-c.sw - 6} y={SH + 63} width={c.sw * 2 + 12} height={12} fill={WK_RED} stroke={INK} strokeWidth={2.4} />
      {star(0, SH + 57, 24, WHITE, 2.6)}
      <path d={`M0,${SH + 84} L0,${HIP - 14} M${-c.sw},${SH + 104} Q0,${SH + 116} ${c.sw},${SH + 104}`} {...ln(WK_D, 2.6)} />
      <rect x={-c.hw - 10} y={HIP - 14} width={c.hw * 2 + 20} height={15} fill={WK_D} {...ol} strokeWidth={3} />
      <rect x={-10} y={HIP - 16} width={20} height={19} rx={3} fill={METAL} {...ol} strokeWidth={2.6} />
    </>
  ),
  over: (c) => seam(c, WK, WK_D),
  faceUnder: (c) => stubble(c, "#5A4630", 0.14),
  headTop: () => (
    <>
      <path d={`M-47,${HY + 14} Q-54,${HY - 40} -43,${HY - 60} Q-28,${HY - 80} 0,${HY - 80} Q28,${HY - 80} 43,${HY - 60} Q54,${HY - 40} 47,${HY + 14} L39,${HY + 12} L38,${HY - 20} Q20,${HY - 27} 0,${HY - 24} Q-20,${HY - 27} -38,${HY - 20} L-39,${HY + 12} Z`} fill={WK} {...ol} strokeWidth={4.4} />
      <path d={`M-8,${HY - 80} L8,${HY - 80} L7,${HY - 25} L-7,${HY - 25} Z`} fill={WK_RED} stroke={INK} strokeWidth={2.4} />
      <path d={`M-43,${HY + 12} Q-40,${HY + 40} -24,${HY + 54} M43,${HY + 12} Q40,${HY + 40} 24,${HY + 54}`} {...ln(shade(WK, 1), 3)} />
    </>
  ),
};
