import React from "react";
import { G, INK, shade, type ToonLook, type ToonHeld, type TCtx } from "./ToonPuppet";

/* Cast of the "Doom looks sus" sample scene, drawn for the adult toon rig. Our own parody designs. */

const { HY, SH, HIP } = G;
const ol = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const };
const ln = (c: string, w = 2.6) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

/* ── shared hair / beard shapes ── */
const shortHair = (c: string, d?: string) => (
  <>
    <path d={d ?? `M-47,${HY + 2} C-56,${HY - 78} 56,${HY - 78} 47,${HY + 2} L42,${HY - 14} Q34,${HY - 30} 18,${HY - 32} Q-6,${HY - 30} -26,${HY - 36} Q-38,${HY - 28} -42,${HY - 14} Z`} fill={c} {...ol} />
    <path d={`M-20,${HY - 56} Q0,${HY - 50} 24,${HY - 54} M-30,${HY - 46} Q-10,${HY - 42} 6,${HY - 44}`} {...ln(shade(c, 0.7))} />
  </>
);
const longBack = (c: string, len = 44) => (
  <path d={`M-52,${HY - 10} C-62,${HY - 84} 62,${HY - 84} 52,${HY - 10} L60,${SH + len} Q30,${SH + len + 18} 0,${SH + len + 10} Q-30,${SH + len + 18} -60,${SH + len} Z`} fill={c} {...ol} />
);
const beard = (c: string, o = 1) => (
  <path d={`M-46,${HY + 8} L-46,${HY + 70} L46,${HY + 70} L46,${HY + 8} Q34,${HY + 26} 18,${HY + 23} Q0,${HY + 19} -18,${HY + 23} Q-34,${HY + 26} -46,${HY + 8} Z`} fill={c} opacity={o} />
);
const tache = (c: string, w = 15) => <path d={`M${-w},${HY + 28} Q${-w / 2},${HY + 21} 0,${HY + 25} Q${w / 2},${HY + 21} ${w},${HY + 28} Q${w / 2},${HY + 31} 0,${HY + 28} Q${-w / 2},${HY + 31} ${-w},${HY + 28} Z`} fill={c} stroke={INK} strokeWidth={2} />;
const star = (x: number, y: number, r: number, c: string) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return <polygon points={p} fill={c} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />;
};

/* ── Fantastic Four ── */
const FF_BLUE = "#3E86C6", FF_DARK = "#24558C";
const ffSuit = (c: TCtx) => (
  <>
    <path d={`M-30,${SH - 20} Q0,${SH + 12} 30,${SH - 20} L30,${SH - 30} L-30,${SH - 30} Z`} fill="#F3F4F6" {...ol} />
    <circle cx={0} cy={SH + 62} r={21} fill="#F3F4F6" {...ol} />
    <text x={0} y={SH + 74} textAnchor="middle" fontFamily="Bebas Neue" fontSize={34} fill={FF_DARK}>4</text>
    <path d={`M${-c.sw},${SH + 34} Q${-c.ww},${SH + 96} ${-c.hw - 4},${HIP - 12} M${c.sw},${SH + 34} Q${c.ww},${SH + 96} ${c.hw + 4},${HIP - 12}`} {...ln(FF_DARK, 5)} opacity={0.6} />
  </>
);
const ffBase = { body: FF_BLUE, arm: FF_BLUE, fore: FF_BLUE, hand: FF_DARK, leg: FF_BLUE, shin: FF_DARK, boot: FF_DARK, belt: FF_DARK, torso: ffSuit };

export const REED: ToonLook = {
  ...ffBase, skin: "#E0B28A", brow: "#3A2A1E", jaw: 20, age: true, scale: 1.02,
  faceUnder: () => beard("#4A3626", 0.28),
  headTop: () => (
    <>
      {shortHair("#4A3626")}
      <path d={`M-46,${HY - 2} Q-48,${HY - 22} -38,${HY - 26} L-40,${HY - 6} Z M46,${HY - 2} Q48,${HY - 22} 38,${HY - 26} L40,${HY - 6} Z`} fill="#C9C5BF" stroke={INK} strokeWidth={2.4} />
      {tache("#4A3626", 16)}
    </>
  ),
};
export const SUE: ToonLook = {
  ...ffBase, skin: "#F0C8A6", brow: "#8A6A32", fem: true, jaw: 13, sw: 50, ww: 33, hw: 45, limb: 0.82, scale: 0.95, eyeColor: "#3E78B0",
  headBack: () => longBack("#E7C866", 50),
  headTop: () => (
    <path d={`M-47,${HY + 6} C-56,${HY - 78} 56,${HY - 78} 47,${HY + 6} Q46,${HY - 22} 30,${HY - 34} Q8,${HY - 40} -12,${HY - 34} Q-30,${HY - 22} -40,${HY + 4} Z`} fill="#E7C866" {...ol} />
  ),
};
export const JOHNNY: ToonLook = {
  ...ffBase, skin: "#E8BB94", brow: "#6B4E2A", jaw: 19, sw: 62, eyeColor: "#3E78B0",
  headTop: () => shortHair("#A8813E", `M-46,${HY - 4} C-56,${HY - 70} -20,${HY - 86} 4,${HY - 74} Q30,${HY - 90} 50,${HY - 58} Q54,${HY - 30} 46,${HY - 4} L41,${HY - 18} Q30,${HY - 34} 10,${HY - 30} Q-14,${HY - 38} -34,${HY - 26} Z`),
};
const ROCK = "#D9812E";
export const BEN: ToonLook = {
  ...ffBase, skin: ROCK, arm: ROCK, fore: ROCK, hand: ROCK, brow: "#8A4A14", jaw: 30, sw: 88, ww: 70, hw: 62, limb: 1.55, scale: 1.08, eyeColor: "#3E8FD0",
  faceUnder: () => (
    <path d={`M-44,${HY - 30} L-20,${HY - 40} L0,${HY - 30} L22,${HY - 42} L44,${HY - 28} M-44,${HY + 14} L-24,${HY + 22} L-28,${HY + 44} M44,${HY + 14} L26,${HY + 20} L30,${HY + 46} M-10,${HY + 50} L0,${HY + 44} L12,${HY + 52} M0,${HY - 30} L-2,${HY - 56}`} {...ln("#8A4A14", 3)} />
  ),
  headTop: () => <path d={`M-40,${HY - 22} L-10,${HY - 14} L0,${HY - 17} L10,${HY - 14} L40,${HY - 22} L36,${HY - 8} L8,${HY - 5} L0,${HY - 8} L-8,${HY - 5} L-36,${HY - 8} Z`} fill="#B5631C" {...ol} strokeWidth={3} />,
};

/* ── Doom ── */
const STEEL = "#A9B1BA", DGREEN = "#2E6B3E", DGREEN2 = "#3B8550";
export const DOOM: ToonLook = {
  skin: STEEL, headFill: STEEL, helmet: true, body: DGREEN, arm: STEEL, fore: STEEL, hand: "#8C949E", leg: STEEL, boot: "#7C848E", belt: "#6B4A2A", jaw: 22, sw: 70, ww: 52, hw: 52, limb: 1.12, scale: 1.07,
  back: () => (
    <>
      <path d={`M-74,${SH - 6} L-128,-46 Q-60,-22 0,-30 Q60,-22 128,-46 L74,${SH - 6} Z`} fill={shade(DGREEN, 0.8)} {...ol} strokeWidth={6} />
      <path d={`M-70,${SH + 60} L-98,-48 M-30,${SH + 80} L-36,-34 M40,${SH + 80} L48,-34 M74,${SH + 60} L102,-48`} {...ln(shade(DGREEN, 0.6), 3.4)} />
    </>
  ),
  skirt: (c) => (
    <>
      <path d={`M${-c.hw - 8},${HIP - 4} L${-c.hw - 22},${HIP + 132} Q0,${HIP + 150} ${c.hw + 22},${HIP + 132} L${c.hw + 8},${HIP - 4} Z`} fill={DGREEN} {...ol} strokeWidth={6} />
      <path d={`M-18,${HIP + 20} L-24,${HIP + 138} M22,${HIP + 20} L30,${HIP + 138}`} {...ln(shade(DGREEN, 0.65), 3.4)} />
    </>
  ),
  headBack: () => <path d={`M-64,${HY + 20} C-74,${HY - 98} 74,${HY - 98} 64,${HY + 20} L74,${SH + 26} L-74,${SH + 26} Z`} fill={shade(DGREEN, 0.7)} {...ol} strokeWidth={6} />,
  over: () => (
    <>
      <path d={`M-84,${SH + 40} Q-78,${SH - 26} -22,${SH - 26} L22,${SH - 26} Q78,${SH - 26} 84,${SH + 40} Q42,${SH + 18} 0,${SH + 34} Q-42,${SH + 18} -84,${SH + 40} Z`} fill={DGREEN2} {...ol} strokeWidth={6} />
      <path d={`M-32,${SH + 8} Q0,${SH + 34} 32,${SH + 8}`} {...ln("#D9B24A", 4)} />
      {[-1, 1].map((s) => <circle key={s} cx={s * 34} cy={SH + 4} r={11} fill="#D9B24A" {...ol} strokeWidth={3.4} />)}
    </>
  ),
  face: (c) => (
    <>
      <path d={`M0,${HY - 58} L0,${HY - 14} M-34,${HY - 16} Q0,${HY - 26} 34,${HY - 16}`} {...ln(shade(STEEL, 0.62), 3)} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 6},${HY - 8} L${s * 32},${HY - 13} L${s * 31},${HY + 5} L${s * 7},${HY + 4} Z`} fill="#17141F" {...ol} strokeWidth={3} />
          {!c.blink && (
            <>
              <ellipse cx={s * 19 + c.lookX * 6} cy={HY - 3} rx={6} ry={c.eyes === "squint" ? 2.6 : 4.6} fill="#F4F1E4" />
              <circle cx={s * 19 + c.lookX * 8.5} cy={HY - 3} r={2.4} fill="#17141F" />
            </>
          )}
        </g>
      ))}
      <path d={`M-6,${HY + 6} L0,${HY + 22} L6,${HY + 6}`} {...ln(INK, 3)} />
      <rect x={-17} y={HY + 30} width={34} height={12} rx={2} fill="#17141F" {...ol} strokeWidth={3} />
      {[-10, -3.4, 3.4, 10].map((x) => <line key={x} x1={x} y1={HY + 31} x2={x} y2={HY + 41} stroke={STEEL} strokeWidth={2.2} />)}
      {[[-33, -34], [33, -34], [-31, 30], [31, 30], [-22, 46], [22, 46]].map(([x, y], i) => <circle key={i} cx={x} cy={HY + y} r={2.8} fill={shade(STEEL, 0.55)} />)}
    </>
  ),
  headTop: () => (
    <path fillRule="evenodd" d={`M-60,${HY + 34} C-74,${HY - 96} 74,${HY - 96} 60,${HY + 34} L52,${HY + 70} Q0,${HY + 90} -52,${HY + 70} Z M-40,${HY + 40} C-48,${HY - 62} 48,${HY - 62} 40,${HY + 40} Q0,${HY + 66} -40,${HY + 40} Z`} fill={DGREEN2} {...ol} strokeWidth={6} />
  ),
};

/* ── Avengers ── */
const CAP_BLUE = "#2B4C8C", CAP_RED = "#B8242C", CAP_WHITE = "#ECEDF1";
export const SAM: ToonLook = {
  skin: "#8A5A3C", brow: "#1E1612", jaw: 20, body: CAP_BLUE, arm: CAP_WHITE, fore: CAP_BLUE, hand: CAP_RED, leg: CAP_BLUE, shin: CAP_BLUE, boot: CAP_RED, belt: "#5A3A26", sw: 66, eyeColor: "#2E1F16",
  back: () => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path d={`M36,${SH + 6} L92,${SH - 84} Q116,${SH + 60} 98,-170 L74,-140 Q66,${SH + 96} 40,${SH + 50} Z`} fill="#C9CED6" {...ol} strokeWidth={5} />
          <path d={`M88,${SH - 40} Q100,${SH + 50} 92,-180 M70,${SH - 10} Q82,${SH + 60} 80,-160`} {...ln(CAP_RED, 4)} />
        </g>
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M${-c.sw - 4},${SH + 20} L0,${SH + 74} L${c.sw + 4},${SH + 20} L${c.sw + 4},${SH - 24} L${-c.sw - 4},${SH - 24} Z`} fill={CAP_WHITE} {...ol} strokeWidth={3} />
      {star(0, SH + 30, 20, CAP_BLUE)}
      {[-36, -18, 0, 18, 36].map((x) => <rect key={x} x={x - 5} y={SH + 100} width={10} height={70} fill={x % 36 === 0 ? CAP_RED : CAP_WHITE} stroke={INK} strokeWidth={2} />)}
    </>
  ),
  faceUnder: () => <path d={`M-16,${HY + 22} Q0,${HY + 17} 16,${HY + 22} L15,${HY + 48} Q0,${HY + 60} -15,${HY + 48} Z`} fill="#1E1612" opacity={0.85} />,
  headTop: () => (
    <>
      <path d={`M-48,${HY + 26} C-58,${HY - 80} 58,${HY - 80} 48,${HY + 26} L40,${HY + 22} L40,${HY - 18} Q0,${HY - 34} -40,${HY - 18} L-40,${HY + 22} Z`} fill={CAP_BLUE} {...ol} />
      <path d={`M-36,${HY - 22} Q0,${HY - 38} 36,${HY - 22} L34,${HY - 30} Q0,${HY - 46} -34,${HY - 30} Z`} fill={CAP_RED} stroke={INK} strokeWidth={2.6} />
      {[-1, 1].map((s) => <path key={s} d={`M${s * 40},${HY - 8} L${s * 52},${HY - 22} L${s * 50},${HY - 6} L${s * 58},${HY - 10} L${s * 44},${HY + 6} Z`} fill={CAP_WHITE} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />)}
    </>
  ),
};
export const shieldHeld: ToonHeld = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 6})`}>
    <circle r={62} fill={CAP_RED} {...ol} strokeWidth={6} />
    <circle r={47} fill={CAP_WHITE} stroke={INK} strokeWidth={2.4} />
    <circle r={33} fill={CAP_RED} stroke={INK} strokeWidth={2.4} />
    <circle r={20} fill={CAP_BLUE} stroke={INK} strokeWidth={2.4} />
    {star(0, 0, 15, CAP_WHITE)}
    <path d="M-44,-34 Q-20,-56 14,-56" {...ln("#fff", 5)} opacity={0.55} />
  </g>
);

const THOR_HAIR = "#E4C56C";
export const THOR: ToonLook = {
  skin: "#E8B994", brow: "#A88638", jaw: 25, body: "#2B2F3A", arm: "#E8B994", fore: "#3A3F4D", hand: "#E8B994", leg: "#2B2F3A", shin: "#2B2F3A", boot: "#8A6A32", belt: "#6B4A2A", cuff: "#C9CED6", sw: 78, ww: 54, hw: 52, limb: 1.3, scale: 1.08, eyeColor: "#3E78B0",
  back: () => (
    <>
      <path d={`M-70,${SH - 4} L-104,-70 Q-40,-50 0,-58 Q40,-50 104,-70 L70,${SH - 4} Z`} fill="#B8242C" {...ol} strokeWidth={6} />
      <path d={`M-40,${SH + 80} L-50,-62 M36,${SH + 80} L46,-62`} {...ln("#7E161C", 3.4)} />
    </>
  ),
  torso: (c) => (
    <>
      {[[-30, 44], [30, 44], [-26, 92], [26, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={SH + y} r={15} fill="#C9CED6" {...ol} strokeWidth={3} />)}
      <path d={`M0,${SH - 10} L0,${HIP - 10} M${-c.sw},${SH + 20} L-30,${SH + 44} M${c.sw},${SH + 20} L30,${SH + 44}`} {...ln("#151820", 3)} />
    </>
  ),
  over: () => <>{[-1, 1].map((s) => <circle key={s} cx={s * 60} cy={SH + 2} r={15} fill="#C9CED6" {...ol} />)}</>,
  headBack: () => longBack(THOR_HAIR, 30),
  faceUnder: () => beard("#C9A650"),
  headTop: () => (
    <>
      <path d={`M-47,${HY + 16} C-58,${HY - 80} 58,${HY - 80} 47,${HY + 16} Q44,${HY - 20} 26,${HY - 34} Q6,${HY - 28} 0,${HY - 40} Q-10,${HY - 28} -28,${HY - 32} Q-42,${HY - 18} -42,${HY + 14} Z`} fill={THOR_HAIR} {...ol} />
      {tache("#C9A650", 17)}
    </>
  ),
};
/** Thor's hammer as a stage prop (so it can be stolen). (x, y) = top of the handle loop; hangs head-down. */
export const Hammer: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-6} y={0} width={12} height={62} rx={4} fill="#7A5230" {...ol} />
    <path d="M-6,14 L6,20 M-6,28 L6,34 M-6,42 L6,48" {...ln("#4A2F18", 2.4)} />
    <rect x={-36} y={58} width={72} height={44} rx={7} fill="#B9C0C9" {...ol} strokeWidth={5} />
    <rect x={-36} y={58} width={72} height={10} fill="#DDE2E8" />
    <rect x={14} y={60} width={20} height={40} fill="#8D959F" opacity={0.7} />
    <rect x={-36} y={58} width={72} height={44} rx={7} fill="none" {...ol} strokeWidth={5} />
  </g>
);

/* ── Thunderbolts ── */
export const YELENA: ToonLook = {
  skin: "#F0CCAE", brow: "#8A7040", fem: true, lip: "#B8605A", jaw: 14, body: "#3F463C", arm: "#262A27", fore: "#262A27", hand: "#F0CCAE", leg: "#262A27", boot: "#17181A", belt: "#17181A", cuff: "#17181A", sw: 52, ww: 35, hw: 45, limb: 0.84, scale: 0.92, eyeColor: "#5E7A4A",
  torso: (c) => (
    <>
      <path d={`M-10,${SH - 18} L-4,${HIP} M10,${SH - 18} L4,${HIP}`} {...ln("#1E221E", 3)} />
      <path d={`M${-c.sw},${SH + 20} L-12,${SH + 60} M${c.sw},${SH + 20} L12,${SH + 60}`} {...ln("#1E221E", 6)} />
      <rect x={-34} y={SH + 96} width={22} height={24} rx={3} fill="#2C322B" {...ol} strokeWidth={2.6} />
      <rect x={12} y={SH + 96} width={22} height={24} rx={3} fill="#2C322B" {...ol} strokeWidth={2.6} />
    </>
  ),
  headBack: () => <path d={`M-20,${HY + 30} Q-34,${SH + 30} -24,${SH + 70} Q-10,${SH + 84} -4,${SH + 60} Q-2,${SH + 20} 4,${HY + 30} Z`} fill="#E3C46A" {...ol} />,
  headTop: () => (
    <>
      <path d={`M-47,${HY + 4} C-56,${HY - 76} 56,${HY - 76} 47,${HY + 4} Q44,${HY - 26} 4,${HY - 40} Q-36,${HY - 28} -41,${HY + 2} Z`} fill="#E3C46A" {...ol} />
      <path d={`M4,${HY - 40} L2,${HY - 62}`} {...ln("#B89A46")} />
    </>
  ),
};
const METAL = "#8E959E";
export const BUCKY: ToonLook = {
  skin: "#E4B892", brow: "#2E2219", jaw: 22, body: "#23262E", arm: "#23262E", fore: "#23262E", hand: "#E4B892", armL: METAL, foreL: METAL, handL: "#737A83", cuffL: "#D9B24A", leg: "#1C1F26", boot: "#111317", belt: "#111317", sw: 68, limb: 1.1, eyeColor: "#4E7A9A",
  torso: (c) => (
    <>
      <path d={`M${-c.sw},${SH + 10} L${c.ww},${HIP - 20}`} {...ln("#3A3F4A", 9)} />
      <path d={`M-12,${SH - 16} L0,${SH + 14} L12,${SH - 16}`} {...ln("#3A3F4A", 4)} />
      {[40, 70, 100].map((y) => <rect key={y} x={-8} y={SH + y} width={16} height={8} rx={2} fill="#8E959E" stroke={INK} strokeWidth={2} />)}
    </>
  ),
  headBack: () => <path d={`M-50,${HY - 6} C-58,${HY - 80} 58,${HY - 80} 50,${HY - 6} L52,${HY + 46} Q40,${HY + 56} 34,${HY + 40} L-34,${HY + 40} Q-40,${HY + 56} -52,${HY + 46} Z`} fill="#3A2A20" {...ol} />,
  faceUnder: () => beard("#3A2A20", 0.32),
  headTop: () => (
    <path d={`M-47,${HY + 14} C-58,${HY - 80} 58,${HY - 80} 47,${HY + 14} Q46,${HY - 18} 30,${HY - 32} Q10,${HY - 26} 2,${HY - 38} Q-12,${HY - 26} -30,${HY - 30} Q-44,${HY - 14} -42,${HY + 12} Z`} fill="#3A2A20" {...ol} />
  ),
};
const RG_RED = "#B3262A";
export const RED_GUARDIAN: ToonLook = {
  skin: "#E2B08C", brow: "#3A3230", jaw: 28, body: RG_RED, arm: RG_RED, fore: RG_RED, hand: "#E9E9EC", leg: RG_RED, shin: RG_RED, boot: "#2A2326", belt: "#C9CED6", sw: 84, ww: 76, hw: 62, limb: 1.4, scale: 1.06, eyeColor: "#4A3423",
  torso: () => (
    <>
      {star(0, SH + 58, 30, "#E9E9EC")}
      <path d={`M-70,${SH + 110} Q0,${SH + 134} 70,${SH + 110}`} {...ln("#7E161C", 4)} />
    </>
  ),
  faceUnder: () => beard("#4A4442"),
  headTop: () => (
    <>
      <path d={`M-49,${HY + 20} C-60,${HY - 82} 60,${HY - 82} 49,${HY + 20} L40,${HY + 16} L40,${HY - 12} Q20,${HY - 20} 8,${HY - 10} L0,${HY + 6} L-8,${HY - 10} Q-20,${HY - 20} -40,${HY - 12} L-40,${HY + 16} Z`} fill={RG_RED} {...ol} />
      {star(0, HY - 38, 11, "#E9E9EC")}
      {tache("#4A4442", 20)}
    </>
  ),
};
export const WALKER: ToonLook = {
  skin: "#E6BA96", brow: "#6B5230", jaw: 27, body: "#1E2533", arm: "#1E2533", fore: "#1E2533", hand: CAP_RED, leg: "#1E2533", boot: "#111317", belt: "#111317", sw: 72, limb: 1.15, scale: 1.02, eyeColor: "#4E7A9A",
  torso: (c) => (
    <>
      <rect x={-c.sw - 6} y={SH + 30} width={c.sw * 2 + 12} height={16} fill={CAP_RED} stroke={INK} strokeWidth={2.4} />
      <rect x={-c.sw - 6} y={SH + 50} width={c.sw * 2 + 12} height={10} fill={CAP_WHITE} stroke={INK} strokeWidth={2.4} />
      {star(0, SH + 40, 19, CAP_WHITE)}
    </>
  ),
  headTop: () => (
    <>
      <path d={`M-48,${HY + 14} C-58,${HY - 80} 58,${HY - 80} 48,${HY + 14} L41,${HY + 10} L41,${HY - 20} Q0,${HY - 32} -41,${HY - 20} L-41,${HY + 10} Z`} fill="#1E2533" {...ol} />
      <path d={`M-7,${HY - 66} L-7,${HY - 27} L7,${HY - 27} L7,${HY - 66} Z`} fill={CAP_RED} stroke={INK} strokeWidth={2.4} />
    </>
  ),
};

/* ── Siya (guest from another film; look is our guess: white shirt + veshti, gold, tinted glasses) ── */
const SIYA_HAIR = "#4E4E54", GOLD = "#D9B24A", VESHTI = "#F4F1E8";
export const SIYA: ToonLook = {
  skin: "#B98862", brow: "#3A3838", jaw: 22, age: true, body: VESHTI, arm: VESHTI, fore: "#B98862", hand: "#B98862", cuffL: GOLD, leg: "#B98862", boot: "#5E3A22", sw: 68, ww: 58, hw: 54, limb: 1.1, scale: 1.03, eyeColor: "#3A2618",
  skirt: (c) => (
    <>
      <path d={`M${-c.hw - 8},${HIP - 8} L${-c.hw - 14},-34 L${c.hw + 14},-34 L${c.hw + 8},${HIP - 8} Z`} fill={VESHTI} {...ol} strokeWidth={6} />
      <rect x={-c.hw - 14} y={-50} width={c.hw * 2 + 28} height={12} fill={GOLD} stroke={INK} strokeWidth={2.4} />
      <path d={`M-6,${HIP + 10} L-12,-52 M-6,${HIP + 10} L8,${HIP + 60} L2,-52`} {...ln(shade(VESHTI, 0.8), 3.4)} />
      <rect x={-12} y={HIP + 4} width={12} height={206} fill={GOLD} opacity={0.85} />
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-18,${SH - 20} L0,${SH + 36} L18,${SH - 20} Z`} fill="#B98862" stroke={INK} strokeWidth={3} />
      <path d={`M-13,${SH - 8} Q0,${SH + 22} 13,${SH - 8}`} {...ln(GOLD, 4.4)} />
      <path d={`M0,${SH + 36} L0,${HIP}`} {...ln(shade(VESHTI, 0.75), 3)} />
      {[62, 92, 122].map((y) => <circle key={y} cx={0} cy={SH + y} r={3} fill={shade(VESHTI, 0.6)} />)}
      <path d={`M${-c.sw - 4},${SH - 16} L${-c.sw + 34},${SH - 22} L${-c.sw + 44},${HIP + 30} L${-c.sw + 6},${HIP + 30} Z`} fill="#7E1F2A" {...ol} strokeWidth={3} />
      <path d={`M${-c.sw + 36},${SH - 16} L${-c.sw + 45},${HIP + 30}`} {...ln(GOLD, 4)} />
    </>
  ),
  over: () => (
    <>
      <path d={`M-18,${SH - 20} L-34,${SH - 2} L-12,${SH + 10} Z M18,${SH - 20} L34,${SH - 2} L12,${SH + 10} Z`} fill={VESHTI} {...ol} strokeWidth={3.4} />
    </>
  ),
  faceUnder: () => beard("#8E8E94", 0.5),
  headTop: (c) => (
    <>
      <path d={`M-47,${HY + 8} C-58,${HY - 80} 58,${HY - 84} 47,${HY + 8} L42,${HY - 12} Q36,${HY - 34} 10,${HY - 40} Q-20,${HY - 40} -42,${HY - 12} Z`} fill={SIYA_HAIR} {...ol} />
      <path d={`M-30,${HY - 34} Q-20,${HY - 62} 10,${HY - 64} M-10,${HY - 38} Q0,${HY - 58} 26,${HY - 56} M-42,${HY - 6} L-44,${HY + 6} M42,${HY - 6} L44,${HY + 6}`} {...ln("#C9C9CE", 3.4)} />
      {tache("#3A3838", 21)}
      {/* tinted glasses: eyes stay readable through the lens */}
      <g transform={`translate(${c.lookX * 6} 0)`}>
        {[-1, 1].map((s) => <path key={s} d={`M${s * 5},${HY - 9} L${s * 31},${HY - 10} Q${s * 33},${HY + 8} ${s * 22},${HY + 13} Q${s * 8},${HY + 14} ${s * 5},${HY - 9} Z`} fill="rgba(122,74,30,0.34)" stroke={GOLD} strokeWidth={3.4} strokeLinejoin="round" />)}
        <path d={`M-5,${HY - 7} Q0,${HY - 11} 5,${HY - 7}`} {...ln(GOLD, 3.4)} />
      </g>
    </>
  ),
};

export const SUS_CAST = { REED, SUE, JOHNNY, BEN, DOOM, SAM, THOR, YELENA, BUCKY, RED_GUARDIAN, WALKER, SIYA };
