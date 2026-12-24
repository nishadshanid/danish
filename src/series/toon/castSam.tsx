import { G, INK } from "./ToonPuppet";
import type { DLook, DHeld, DCtx } from "./ToonDetail";

/* Sam Wilson (Captain America) for the detailed toon rig, after the Brave New World / Doomsday art: close-cropped
   hair, goatee, navy suit with a white star and chest wings, red shoulders, red-and-white belly stripes, silver
   gauntlets, red gloves and boots, shield. flags.wings = 1 spreads the wings. Our own parody drawing. */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

const SKIN = "#7B4C31";
const HAIR = "#1D1716";
const NAVY = "#27407A", NAVY_D = "#18294F", NAVY_L = "#3A5AA0";
const RED = "#B8262F", RED_D = "#7F1820", WHITE = "#F1F3F5", WHITE_D = "#C4CAD3", SILVER = "#AEB6C0";

const star = (x: number, y: number, r: number, fill: string, w = 2.6) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return <polygon points={p} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" />;
};

const torso = (c: DCtx) => {
  const y0 = SH + 104, y1 = HIP - 16;
  return (
    <>
      {/* red shoulders */}
      <path d={`M${-c.sw - 6},${SH - 34} L-26,${SH - 34} L-34,${SH + 8} L${-c.sw - 6},${SH + 20} Z M${c.sw + 6},${SH - 34} L26,${SH - 34} L34,${SH + 8} L${c.sw + 6},${SH + 20} Z`} fill={RED} {...ol} strokeWidth={3} />
      {/* collar */}
      <path d={`M-22,${SH - 34} L22,${SH - 34} L16,${SH - 4} L0,${SH + 6} L-16,${SH - 4} Z`} fill={NAVY_D} {...ol} strokeWidth={3} />
      {/* chest wings + star */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 10},${SH + 42} L${s * (c.sw + 4)},${SH + 20} L${s * (c.sw + 4)},${SH + 38} L${s * 40},${SH + 54} L${s * (c.sw - 6)},${SH + 54} L${s * (c.sw - 8)},${SH + 70} L${s * 12},${SH + 72} Z`} fill={s > 0 ? WHITE_D : WHITE} {...ol} strokeWidth={3} />
          <path d={`M${s * 30},${SH + 40} L${s * 34},${SH + 58} M${s * 50},${SH + 33} L${s * 52},${SH + 50}`} {...ln(NAVY_D, 1.8)} />
        </g>
      ))}
      {star(0, SH + 54, 21, WHITE)}
      {/* red and white belly stripes */}
      <path d={`M-34,${y0} L34,${y0} L28,${y1} L-28,${y1} Z`} fill={WHITE} {...ol} strokeWidth={3} />
      {[-25, -8, 9].map((x, i) => <path key={i} d={`M${x},${y0} L${x + 9},${y0} L${x + 8.4},${y1} L${x + 0.6},${y1} Z`} fill={RED} />)}
      <path d={`M10,${y0} L34,${y0} L28,${y1} L10,${y1} Z`} fill={NAVY_D} opacity={0.22} />
      <path d={`M-34,${y0} L34,${y0} L28,${y1} L-28,${y1} Z`} fill="none" {...ol} strokeWidth={3} />
      {/* panel seams */}
      <path d={`M${-c.sw},${SH + 86} Q-44,${SH + 100} -34,${y0} M${c.sw},${SH + 86} Q44,${SH + 100} 34,${y0} M-28,${y1} L-36,${HIP - 12} M28,${y1} L36,${HIP - 12}`} {...ln(NAVY_D, 2.6)} />
      {/* belt */}
      <rect x={-c.hw - 12} y={HIP - 13} width={c.hw * 2 + 24} height={16} fill={NAVY_D} {...ol} strokeWidth={3} />
      <rect x={-11} y={HIP - 15} width={22} height={20} rx={3} fill={SILVER} {...ol} strokeWidth={3} />
      {[-34, 34].map((x) => <rect key={x} x={x - 8} y={HIP - 12} width={16} height={14} rx={2} fill={NAVY} stroke={INK} strokeWidth={2.2} />)}
    </>
  );
};

const wings = (c: DCtx) => {
  if (!c.flags.wings) return null;
  const flap = Math.sin(c.t * 2) * 4;
  return (
    <>
      {([-1, 1] as const).map((s) => {
        const P = (x: number, y: number) => `${s * x},${SH + y + (x > 120 ? flap : 0)}`;
        const outer = `M${P(24, 6)} L${P(250, -150)} L${P(262, -96)} L${P(232, -72)} L${P(244, -30)} L${P(206, -14)} L${P(214, 28)} L${P(172, 34)} L${P(176, 74)} L${P(130, 70)} L${P(128, 108)} L${P(84, 96)} L${P(30, 120)} Z`;
        return (
          <g key={s}>
            <path d={outer} fill={RED} {...ol} strokeWidth={5.4} />
            <path d={`M${P(24, 6)} L${P(250, -150)} L${P(238, -98)} L${P(206, -58)} L${P(180, -14)} L${P(146, 24)} L${P(108, 56)} L${P(70, 80)} L${P(30, 96)} Z`} fill={WHITE} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
            <path d={`M${P(24, 6)} L${P(250, -150)} L${P(206, -98)} L${P(160, -52)} L${P(112, -8)} L${P(66, 30)} L${P(28, 52)} Z`} fill={NAVY} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
            <path d={`M${P(60, 10)} L${P(84, 96)} M${P(100, -16)} L${P(130, 70)} M${P(140, -50)} L${P(176, 74)} M${P(176, -82)} L${P(214, 28)} M${P(210, -112)} L${P(244, -30)}`} {...ln(INK, 2)} opacity={0.55} />
            <path d={outer} fill="none" {...ol} strokeWidth={5.4} />
          </g>
        );
      })}
    </>
  );
};

export const SAM_D: DLook = {
  skin: SKIN, body: NAVY, arm: NAVY, fore: NAVY, hand: RED, leg: NAVY, shin: NAVY_D, boot: RED_D,
  sw: 72, ww: 49, hw: 48, armK: 1.14, legK: 1.12, neck: 16, jaw: 23, scale: 1.05, bulk: 0.75,
  brow: HAIR, eyeColor: "#3A2618",
  bands: {
    arm: [{ t0: 0.04, t1: 0.3, c: RED, pad: 1.4, ribs: [0.2, 0.25] }],
    fore: [{ t0: 0.34, t1: 0.92, c: SILVER, pad: 2.8, ribs: [0.5, 0.64, 0.78] }],
    thigh: [{ t0: 0.86, t1: 1.07, c: NAVY_D, pad: 3 }],
    shin: [{ t0: 0.06, t1: 0.18, c: RED, pad: 2.6 }, { t0: 0.8, t1: 0.96, c: RED_D, pad: 2.4 }],
  },
  back: wings,
  torso,
  over: (c) => (
    <>
      <path d={`M${-c.hw + 3},${HIP + 4} L${c.hw - 3},${HIP + 4} L${c.hw - 2},${HIP + 34} L${-c.hw + 2},${HIP + 34} Z`} fill={NAVY} />
      <path d={`M${c.hw * 0.5},${HIP + 4} L${c.hw - 3},${HIP + 4} L${c.hw - 2},${HIP + 34} L${c.hw * 0.56},${HIP + 34} Z`} fill={NAVY_D} opacity={0.55} />
      <path d={`M0,${HIP + 16} L0,${HIP + 36}`} {...ln(NAVY_D, 2.6)} />
    </>
  ),
  faceUnder: (c) => (
    <>
      {/* skin fade at the sides */}
      <path d={`M-48,${HY - 52} L-37,${HY - 44} Q-40,${HY - 20} -40,${HY - 2} L-48,${HY - 2} Z M48,${HY - 52} L37,${HY - 44} Q40,${HY - 20} 40,${HY - 2} L48,${HY - 2} Z`} fill={HAIR} opacity={0.55} />
      {/* goatee ring with the mouth on skin */}
      <path d={`M-20,${HY + 25} Q-24,${HY + 44} -15,${HY + 56 + c.jd} L15,${HY + 56 + c.jd} Q24,${HY + 44} 20,${HY + 25} Q9,${HY + 21} 0,${HY + 23} Q-9,${HY + 21} -20,${HY + 25} Z`} fill={HAIR} />
      <ellipse cx={c.fx * 0.8} cy={HY + 39 + c.jd * 0.5} rx={13.5} ry={8.5 + c.jd * 0.6} fill={SKIN} />
    </>
  ),
  tache: (c) => {
    const x = c.fx * 0.8, y = HY + 29;
    return <path d={`M${x - 17},${y + 5} Q${x - 14},${y - 3} ${x - 5},${y - 3.6} Q${x},${y - 1.6} ${x + 5},${y - 3.6} Q${x + 14},${y - 3} ${x + 17},${y + 5} Q${x + 9},${y + 1.6} ${x},${y + 1.6} Q${x - 9},${y + 1.6} ${x - 17},${y + 5} Z`} fill={HAIR} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />;
  },
  headTop: () => (
    <>
      {/* close crop with a sharp line-up */}
      <path d={`M-43,${HY - 14} Q-46,${HY - 38} -40,${HY - 49} Q-30,${HY - 61} 0,${HY - 62} Q30,${HY - 61} 40,${HY - 49} Q46,${HY - 38} 43,${HY - 14} L40,${HY - 34} L33,${HY - 42} Q0,${HY - 49} -33,${HY - 42} L-40,${HY - 34} Z`} fill={HAIR} {...ol} strokeWidth={4.2} />
      <path d={`M-28,${HY - 52} Q-12,${HY - 58} 6,${HY - 57}`} {...ln("#3A3230", 2.4)} />
    </>
  ),
};

/** The shield, strapped to the forearm and seen from the front. Use with hand "none" on that arm. */
export const shieldHeldD: DHeld = ({ x, y, side }) => {
  const R = 66;
  return (
    <g transform={`translate(${x - side * 6} ${y - 10})`}>
      <circle r={R} fill={RED} {...ol} strokeWidth={6} />
      <circle r={R * 0.8} fill={WHITE} stroke={INK} strokeWidth={2.4} />
      <circle r={R * 0.6} fill={RED} stroke={INK} strokeWidth={2.4} />
      <circle r={R * 0.4} fill={NAVY_L} stroke={INK} strokeWidth={2.4} />
      {star(0, 0, R * 0.36, WHITE, 2)}
      <path d={`M${R * 0.3},${-R * 0.95} A${R},${R} 0 0 1 ${R * 0.3},${R * 0.95} A${R * 1.6},${R * 1.6} 0 0 0 ${R * 0.3},${-R * 0.95} Z`} fill={INK} opacity={0.16} />
      <path d={`M${-R * 0.72},${-R * 0.42} A${R * 0.84},${R * 0.84} 0 0 1 ${-R * 0.3},${-R * 0.78}`} {...ln("#fff", 4)} opacity={0.6} />
      <circle r={R} fill="none" {...ol} strokeWidth={6} />
    </g>
  );
};
