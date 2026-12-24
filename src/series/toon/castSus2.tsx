import { H, INK, shade, type Toon2Look, type Toon2Held, type T2Ctx } from "./Toon2";

/* v2 cast for the "Doom looks sus" scene (acting-cartoon rig). Our own parody designs. */

const { HY, SH, HIP } = H;
const ol = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
const ln = (c: string, w = 3.4) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const });

const shortHair = (c: string, d?: string) => (
  <path d={d ?? `M-66,${HY + 6} C-78,${HY - 104} 78,${HY - 104} 66,${HY + 6} L59,${HY - 24} Q44,${HY - 48} 18,${HY - 50} Q-12,${HY - 44} -36,${HY - 54} Q-54,${HY - 42} -59,${HY - 24} Z`} fill={c} {...ol} />
);
const longBack = (c: string, len = 50) => (
  <path d={`M-72,${HY - 10} C-88,${HY - 112} 88,${HY - 112} 72,${HY - 10} L80,${SH + len} Q40,${SH + len + 26} 0,${SH + len + 14} Q-40,${SH + len + 26} -80,${SH + len} Z`} fill={c} {...ol} />
);
const beard = (c: string, o = 1) => (
  <path d={`M-80,${HY + 10} L-80,${HY + 96} L80,${HY + 96} L80,${HY + 10} Q56,${HY + 36} 28,${HY + 30} Q0,${HY + 24} -28,${HY + 30} Q-56,${HY + 36} -80,${HY + 10} Z`} fill={c} opacity={o} />
);
const tache = (c: string, x: number, w = 24) => (
  <path d={`M${x - w},${HY + 36} Q${x - w / 2},${HY + 24} ${x},${HY + 30} Q${x + w / 2},${HY + 24} ${x + w},${HY + 36} Q${x + w / 2},${HY + 40} ${x},${HY + 35} Q${x - w / 2},${HY + 40} ${x - w},${HY + 36} Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
);
const star = (x: number, y: number, r: number, c: string) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return <polygon points={p} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
};

/* ── Fantastic Four ── */
const FF_BLUE = "#3E8DD6", FF_DARK = "#235A96";
const ffSuit = () => (
  <>
    <path d={`M-30,${SH - 12} Q0,${SH + 16} 30,${SH - 12} L30,${SH - 20} L-30,${SH - 20} Z`} fill="#F3F4F6" {...ol} strokeWidth={4} />
    <circle cx={0} cy={SH + 62} r={23} fill="#F3F4F6" {...ol} strokeWidth={5} />
    <text x={0} y={SH + 76} textAnchor="middle" fontFamily="Bebas Neue" fontSize={38} fill={FF_DARK}>4</text>
  </>
);
const ff = { body: FF_BLUE, arm: FF_BLUE, fore: FF_BLUE, hand: FF_DARK, leg: FF_BLUE, shin: FF_DARK, boot: FF_DARK, belt: FF_DARK, torso: ffSuit };

export const REED2: Toon2Look = {
  ...ff, skin: "#E4B48A", brow: "#3A2A1E", jaw: 32,
  faceUnder: () => beard("#4A3626", 0.25),
  faceOver: (c) => tache("#4A3626", c.fx * 0.9, 24),
  headTop: () => (
    <>
      {shortHair("#4A3626")}
      <path d={`M-65,${HY + 2} Q-68,${HY - 24} -56,${HY - 30} L-58,${HY - 4} Z M65,${HY + 2} Q68,${HY - 24} 56,${HY - 30} L58,${HY - 4} Z`} fill="#CFCBC5" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    </>
  ),
};
export const SUE2: Toon2Look = {
  ...ff, skin: "#F2CBA8", brow: "#8A6A32", fem: true, jaw: 22, sw: 46, ww: 34, hw: 42, limb: 0.86, scale: 0.96,
  headBack: () => longBack("#EBCB62", 56),
  headTop: () => <path d={`M-66,${HY + 10} C-80,${HY - 106} 80,${HY - 106} 66,${HY + 10} Q64,${HY - 30} 40,${HY - 46} Q10,${HY - 54} -18,${HY - 44} Q-44,${HY - 30} -56,${HY + 8} Z`} fill="#EBCB62" {...ol} />,
};
export const JOHNNY2: Toon2Look = {
  ...ff, skin: "#EABD94", brow: "#6B4E2A", jaw: 30,
  headTop: () => shortHair("#B08A42", `M-65,${HY - 2} C-78,${HY - 92} -30,${HY - 118} 4,${HY - 100} Q40,${HY - 124} 70,${HY - 78} Q76,${HY - 40} 65,${HY - 2} L58,${HY - 24} Q42,${HY - 48} 14,${HY - 42} Q-20,${HY - 54} -48,${HY - 36} Z`),
};
const ROCK = "#E0862E";
export const BEN2: Toon2Look = {
  ...ff, skin: ROCK, arm: ROCK, fore: ROCK, hand: ROCK, brow: "#8A4A14", jaw: 46, sw: 74, ww: 66, hw: 58, limb: 1.5, scale: 1.08,
  faceUnder: () => (
    <path d={`M-64,${HY - 44} L-30,${HY - 58} L0,${HY - 46} L30,${HY - 60} L64,${HY - 42} M-62,${HY + 22} L-36,${HY + 30} L-40,${HY + 60} M62,${HY + 22} L38,${HY + 28} L44,${HY + 62} M0,${HY - 46} L-4,${HY - 80}`} {...ln("#9A5216", 4)} />
  ),
  headTop: () => <path d={`M-60,${HY - 50} L-20,${HY - 44} L0,${HY - 48} L20,${HY - 44} L60,${HY - 50} L62,${HY - 30} L20,${HY - 26} L0,${HY - 30} L-20,${HY - 26} L-62,${HY - 30} Z`} fill="#B5631C" {...ol} strokeWidth={5} />,
};

/* ── Doom ── */
const STEEL = "#B3BBC4", DGREEN = "#2E7040", DGREEN2 = "#3C8E52";
export const DOOM2: Toon2Look = {
  skin: STEEL, headFill: STEEL, helmet: true, body: DGREEN, arm: STEEL, fore: STEEL, hand: "#929AA4", leg: STEEL, boot: "#7C848E", belt: "#6B4A2A", jaw: 36, sw: 60, ww: 48, hw: 48, limb: 1.12, scale: 1.08,
  back: () => (
    <>
      <path d={`M-62,${SH} L-112,-22 Q-50,-2 0,-10 Q50,-2 112,-22 L62,${SH} Z`} fill={shade(DGREEN, 0.78)} {...ol} strokeWidth={8} />
      <path d={`M-50,${SH + 70} L-70,-22 M40,${SH + 70} L58,-18`} {...ln(shade(DGREEN, 0.58), 4.4)} />
    </>
  ),
  skirt: (c) => <path d={`M${-c.hw - 8},${HIP - 6} L${-c.hw - 20},${HIP + 62} Q0,${HIP + 78} ${c.hw + 20},${HIP + 62} L${c.hw + 8},${HIP - 6} Z`} fill={DGREEN} {...ol} strokeWidth={8} />,
  headBack: () => <path d={`M-88,${HY + 30} C-104,${HY - 134} 104,${HY - 134} 88,${HY + 30} L92,${SH + 34} L-92,${SH + 34} Z`} fill={shade(DGREEN, 0.68)} {...ol} strokeWidth={8} />,
  over: () => (
    <>
      <path d={`M-76,${SH + 44} Q-72,${SH - 14} -24,${SH - 14} L24,${SH - 14} Q72,${SH - 14} 76,${SH + 44} Q38,${SH + 24} 0,${SH + 38} Q-38,${SH + 24} -76,${SH + 44} Z`} fill={DGREEN2} {...ol} strokeWidth={8} />
      <path d={`M-30,${SH + 20} Q0,${SH + 44} 30,${SH + 20}`} {...ln("#D9B24A", 5)} />
      {[-1, 1].map((s) => <circle key={s} cx={s * 34} cy={SH + 16} r={12} fill="#D9B24A" {...ol} strokeWidth={5} />)}
    </>
  ),
  face: (c) => {
    const x0 = c.fx, ey = HY - 8;
    return (
      <>
        <path d={`M${x0},${HY - 76} L${x0},${HY - 30} M${x0 - 48},${HY - 34} Q${x0},${HY - 46} ${x0 + 48},${HY - 34}`} {...ln(shade(STEEL, 0.6), 4)} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M${x0 + s * 6},${ey - 10} L${x0 + s * 46},${ey - 22} L${x0 + s * 44},${ey + 14} L${x0 + s * 8},${ey + 12} Z`} fill="#15131C" {...ol} strokeWidth={5} />
            {!c.blink && (
              <>
                <ellipse cx={x0 + s * 26 + c.lookX * 5} cy={ey - 1} rx={12} ry={c.eyes === "squint" ? 5 : c.eyes === "wide" ? 11 : 8.5} fill="#F6F3E6" />
                <circle cx={x0 + s * 26 + c.lookX * 11} cy={ey - 1} r={4} fill="#15131C" />
              </>
            )}
          </g>
        ))}
        <path d={`M${x0 - 9},${HY + 12} L${x0 + c.f * 6},${HY + 32} L${x0 + 9},${HY + 12}`} {...ln(INK, 5)} />
        <rect x={x0 * 0.85 - 24} y={HY + 40} width={48} height={18} rx={3} fill="#15131C" {...ol} strokeWidth={5} />
        {[-14, -5, 5, 14].map((x) => <line key={x} x1={x0 * 0.85 + x} y1={HY + 42} x2={x0 * 0.85 + x} y2={HY + 56} stroke={STEEL} strokeWidth={3.4} />)}
        {[[-44, -52], [44, -52], [-46, 34], [46, 34]].map(([x, y], i) => <circle key={i} cx={x0 * 0.6 + x} cy={HY + y} r={4} fill={shade(STEEL, 0.55)} />)}
      </>
    );
  },
  headTop: () => (
    <path fillRule="evenodd" d={`M-84,${HY + 46} C-104,${HY - 132} 104,${HY - 132} 84,${HY + 46} L72,${HY + 88} Q0,${HY + 108} -72,${HY + 88} Z M-58,${HY + 50} C-70,${HY - 88} 70,${HY - 88} 58,${HY + 50} Q0,${HY + 80} -58,${HY + 50} Z`} fill={DGREEN2} {...ol} strokeWidth={8} />
  ),
};

/* ── Avengers ── */
const CAP_BLUE = "#2D52A0", CAP_RED = "#C4262E", CAP_WHITE = "#EEF0F4";
export const SAM2: Toon2Look = {
  skin: "#8E5C3C", brow: "#1E1612", jaw: 32, body: CAP_BLUE, arm: CAP_WHITE, fore: CAP_BLUE, hand: CAP_RED, leg: CAP_BLUE, boot: CAP_RED, belt: "#5A3A26", sw: 58,
  back: () => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path d={`M30,${SH + 10} L92,${SH - 70} Q112,${SH + 50} 92,-60 L66,-46 Q62,${SH + 90} 34,${SH + 50} Z`} fill="#CDD2DA" {...ol} strokeWidth={7} />
          <path d={`M84,${SH - 30} Q96,${SH + 50} 84,-66`} {...ln(CAP_RED, 5)} />
        </g>
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M${-c.sw - 6},${SH + 26} L0,${SH + 78} L${c.sw + 6},${SH + 26} L${c.sw + 6},${SH - 20} L${-c.sw - 6},${SH - 20} Z`} fill={CAP_WHITE} {...ol} strokeWidth={4} />
      {star(0, SH + 34, 22, CAP_BLUE)}
      {[-28, -9, 10, 29].map((x, i) => <rect key={x} x={x - 7} y={SH + 86} width={13} height={60} fill={i % 2 ? CAP_WHITE : CAP_RED} stroke={INK} strokeWidth={3} />)}
    </>
  ),
  faceUnder: () => <path d={`M-22,${HY + 30} Q0,${HY + 22} 22,${HY + 30} L20,${HY + 62} Q0,${HY + 74} -20,${HY + 62} Z`} fill="#1E1612" opacity={0.9} />,
  headTop: () => (
    <>
      <path d={`M-67,${HY + 34} C-82,${HY - 108} 82,${HY - 108} 67,${HY + 34} L56,${HY + 28} L56,${HY - 34} Q0,${HY - 54} -56,${HY - 34} L-56,${HY + 28} Z`} fill={CAP_BLUE} {...ol} />
      <path d={`M-52,${HY - 40} Q0,${HY - 60} 52,${HY - 40} L50,${HY - 52} Q0,${HY - 72} -50,${HY - 52} Z`} fill={CAP_RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-1, 1].map((s) => <path key={s} d={`M${s * 58},${HY - 14} L${s * 78},${HY - 36} L${s * 74},${HY - 12} L${s * 86},${HY - 18} L${s * 62},${HY + 8} Z`} fill={CAP_WHITE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
    </>
  ),
};
export const shieldHeld2: Toon2Held = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={58} fill={CAP_RED} {...ol} strokeWidth={8} />
    <circle r={43} fill={CAP_WHITE} stroke={INK} strokeWidth={3} />
    <circle r={30} fill={CAP_RED} stroke={INK} strokeWidth={3} />
    <circle r={18} fill={CAP_BLUE} stroke={INK} strokeWidth={3} />
    {star(0, 0, 14, CAP_WHITE)}
  </g>
);
const THOR_HAIR = "#EBCB62";
export const THOR2: Toon2Look = {
  skin: "#EBBB94", brow: "#A88638", jaw: 40, body: "#2E3340", arm: "#EBBB94", fore: "#454B5C", hand: "#EBBB94", leg: "#2E3340", boot: "#8A6A32", belt: "#6B4A2A", sw: 68, ww: 52, hw: 48, limb: 1.3, scale: 1.08,
  back: () => <path d={`M-62,${SH} L-96,-30 Q-40,-14 0,-20 Q40,-14 96,-30 L62,${SH} Z`} fill="#C4262E" {...ol} strokeWidth={8} />,
  torso: () => (
    <>
      {[[-26, 46], [26, 46], [-22, 92], [22, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={SH + y} r={15} fill="#CDD2DA" {...ol} strokeWidth={4} />)}
      <path d={`M0,${SH} L0,${HIP - 14}`} {...ln("#151820", 4)} />
    </>
  ),
  over: () => <>{[-1, 1].map((s) => <circle key={s} cx={s * 56} cy={SH + 10} r={16} fill="#CDD2DA" {...ol} />)}</>,
  headBack: () => longBack(THOR_HAIR, 40),
  faceUnder: () => beard("#CFA94E"),
  faceOver: (c) => tache("#CFA94E", c.fx * 0.9, 26),
  headTop: () => <path d={`M-66,${HY + 24} C-82,${HY - 108} 82,${HY - 108} 66,${HY + 24} Q62,${HY - 30} 36,${HY - 48} Q8,${HY - 40} 0,${HY - 56} Q-14,${HY - 40} -40,${HY - 46} Q-60,${HY - 26} -58,${HY + 22} Z`} fill={THOR_HAIR} {...ol} />,
};
export const hammerHeld2: Toon2Held = ({ x, y, ang, side }) => (
  <g transform={`translate(${x} ${y}) rotate(${-side * ang})`}>
    <rect x={-7} y={-26} width={14} height={76} rx={5} fill="#7A5230" {...ol} strokeWidth={5} />
    <rect x={-40} y={46} width={80} height={48} rx={8} fill="#BCC3CC" {...ol} strokeWidth={7} />
    <rect x={-36} y={50} width={72} height={10} fill="#E0E5EA" />
  </g>
);

/* ── Thunderbolts ── */
export const YELENA2: Toon2Look = {
  skin: "#F2CEB0", brow: "#8A7040", fem: true, lip: "#B8605A", jaw: 22, body: "#444C40", arm: "#272B28", hand: "#F2CEB0", leg: "#272B28", boot: "#17181A", belt: "#17181A", sw: 46, ww: 34, hw: 42, limb: 0.86, scale: 0.93,
  torso: (c) => (
    <>
      <path d={`M-8,${SH - 10} L-3,${HIP} M8,${SH - 10} L3,${HIP}`} {...ln("#1E221E", 4)} />
      <path d={`M${-c.sw},${SH + 26} L-12,${SH + 62} M${c.sw},${SH + 26} L12,${SH + 62}`} {...ln("#1E221E", 8)} />
    </>
  ),
  headBack: () => <path d={`M-26,${HY + 40} Q-52,${SH + 40} -36,${SH + 84} Q-16,${SH + 100} -6,${SH + 70} Q-2,${SH + 30} 6,${HY + 40} Z`} fill="#E7C866" {...ol} />,
  headTop: () => <path d={`M-66,${HY + 8} C-80,${HY - 104} 80,${HY - 104} 66,${HY + 8} Q62,${HY - 36} 6,${HY - 56} Q-50,${HY - 38} -58,${HY + 6} Z`} fill="#E7C866" {...ol} />,
};
const METAL = "#959CA6";
export const BUCKY2: Toon2Look = {
  skin: "#E6BA94", brow: "#2E2219", jaw: 36, body: "#262A33", arm: "#262A33", hand: "#E6BA94", armL: METAL, foreL: METAL, handL: "#7B828C", leg: "#1E222A", boot: "#111317", belt: "#111317", sw: 60, limb: 1.12,
  torso: (c) => (
    <>
      <path d={`M${-c.sw},${SH + 14} L${c.ww},${HIP - 24}`} {...ln("#454B58", 12)} />
      {[44, 72, 100].map((y) => <rect key={y} x={-9} y={SH + y} width={18} height={10} rx={2} fill={METAL} stroke={INK} strokeWidth={3} />)}
    </>
  ),
  headBack: () => <path d={`M-70,${HY - 6} C-84,${HY - 108} 84,${HY - 108} 70,${HY - 6} L74,${HY + 62} Q56,${HY + 76} 48,${HY + 54} L-48,${HY + 54} Q-56,${HY + 76} -74,${HY + 62} Z`} fill="#3A2A20" {...ol} />,
  faceUnder: () => beard("#3A2A20", 0.3),
  headTop: () => <path d={`M-66,${HY + 20} C-82,${HY - 108} 82,${HY - 108} 66,${HY + 20} Q64,${HY - 26} 42,${HY - 46} Q14,${HY - 38} 4,${HY - 54} Q-16,${HY - 38} -42,${HY - 44} Q-62,${HY - 22} -58,${HY + 18} Z`} fill="#3A2A20" {...ol} />,
};
const RG_RED = "#C02A2E";
export const RED_GUARDIAN2: Toon2Look = {
  skin: "#E4B28C", brow: "#3A3230", jaw: 44, body: RG_RED, arm: RG_RED, hand: "#ECECEF", leg: RG_RED, boot: "#2A2326", belt: "#CDD2DA", sw: 72, ww: 72, hw: 58, limb: 1.4, scale: 1.07,
  torso: () => star(0, SH + 62, 32, "#ECECEF"),
  faceUnder: () => beard("#4A4442"),
  faceOver: (c) => tache("#4A4442", c.fx * 0.9, 28),
  headTop: () => (
    <>
      <path d={`M-68,${HY + 30} C-84,${HY - 110} 84,${HY - 110} 68,${HY + 30} L56,${HY + 24} L56,${HY - 38} Q0,${HY - 52} -56,${HY - 38} L-56,${HY + 24} Z`} fill={RG_RED} {...ol} />
      {star(0, HY - 62, 14, "#ECECEF")}
    </>
  ),
};
export const WALKER2: Toon2Look = {
  skin: "#E8BC98", brow: "#6B5230", jaw: 42, body: "#202838", arm: "#202838", hand: CAP_RED, leg: "#202838", boot: "#111317", belt: "#111317", sw: 62, limb: 1.15, scale: 1.02,
  torso: (c) => (
    <>
      <rect x={-c.sw - 6} y={SH + 34} width={c.sw * 2 + 12} height={18} fill={CAP_RED} stroke={INK} strokeWidth={3} />
      <rect x={-c.sw - 6} y={SH + 56} width={c.sw * 2 + 12} height={11} fill={CAP_WHITE} stroke={INK} strokeWidth={3} />
      {star(0, SH + 46, 21, CAP_WHITE)}
    </>
  ),
  headTop: () => (
    <>
      <path d={`M-67,${HY + 22} C-82,${HY - 108} 82,${HY - 108} 67,${HY + 22} L57,${HY + 16} L57,${HY - 40} Q0,${HY - 54} -57,${HY - 40} L-57,${HY + 16} Z`} fill="#202838" {...ol} />
      <path d={`M-9,${HY - 88} L-9,${HY - 49} L9,${HY - 49} L9,${HY - 88} Z`} fill={CAP_RED} stroke={INK} strokeWidth={3.4} />
    </>
  ),
};

/* ── Siya (our guess at the look: white shirt + veshti, gold, tinted glasses) ── */
const GOLD = "#E0B646", VESHTI = "#F6F3EA", SIYA_SKIN = "#BE8C64";
export const SIYA2: Toon2Look = {
  skin: SIYA_SKIN, brow: "#33312F", jaw: 36, body: VESHTI, arm: VESHTI, fore: SIYA_SKIN, hand: SIYA_SKIN, leg: SIYA_SKIN, boot: "#5E3A22", sw: 60, ww: 56, hw: 50, limb: 1.1, scale: 1.04,
  skirt: (c) => (
    <>
      <path d={`M${-c.hw - 10},${HIP - 12} L${-c.hw - 14},-30 L${c.hw + 14},-30 L${c.hw + 10},${HIP - 12} Z`} fill={VESHTI} {...ol} strokeWidth={8} />
      <rect x={-c.hw - 14} y={-46} width={c.hw * 2 + 28} height={12} fill={GOLD} stroke={INK} strokeWidth={3} />
      <rect x={-13} y={HIP - 8} width={13} height={78} fill={GOLD} />
    </>
  ),
  torso: (c: T2Ctx) => (
    <>
      <path d={`M-22,${SH - 12} L0,${SH + 44} L22,${SH - 12} Z`} fill={SIYA_SKIN} stroke={INK} strokeWidth={4} />
      <path d={`M-15,${SH + 2} Q0,${SH + 30} 15,${SH + 2}`} {...ln(GOLD, 6)} />
      <path d={`M0,${SH + 44} L0,${HIP}`} {...ln(shade(VESHTI, 0.75), 4)} />
      <path d={`M${-c.sw - 4},${SH - 10} L${-c.sw + 34},${SH - 14} L${-c.sw + 42},${HIP + 20} L${-c.sw + 2},${HIP + 20} Z`} fill="#8A2230" {...ol} strokeWidth={4} />
      <path d={`M${-c.sw + 36},${SH - 10} L${-c.sw + 43},${HIP + 20}`} {...ln(GOLD, 5)} />
    </>
  ),
  faceUnder: () => beard("#9A9AA0", 0.5),
  faceOver: (c) => {
    const ey = HY - 8;
    return (
      <>
        {tache("#33312F", c.fx * 0.9, 30)}
        {[-1, 1].map((s) => <rect key={s} x={c.fx + (s < 0 ? -44 : 2)} y={ey - 28} width={42} height={52} rx={17} fill="rgba(140,84,30,0.26)" stroke={GOLD} strokeWidth={5} />)}
        <path d={`M${c.fx - 46},${ey - 10} L${c.fx - 64},${ey - 14} M${c.fx + 46},${ey - 10} L${c.fx + 64},${ey - 14}`} {...ln(GOLD, 5)} />
      </>
    );
  },
  headTop: () => (
    <>
      <path d={`M-66,${HY + 12} C-82,${HY - 108} 82,${HY - 114} 66,${HY + 12} L60,${HY - 22} Q50,${HY - 52} 14,${HY - 60} Q-28,${HY - 58} -60,${HY - 22} Z`} fill="#55555B" {...ol} />
      <path d={`M-40,${HY - 52} Q-26,${HY - 88} 16,${HY - 92} M-12,${HY - 58} Q4,${HY - 82} 40,${HY - 80} M-60,${HY - 10} L-63,${HY + 8} M60,${HY - 10} L63,${HY + 8}`} {...ln("#D5D5DA", 5)} />
    </>
  ),
};

export const SUS_CAST2 = { REED: REED2, SUE: SUE2, JOHNNY: JOHNNY2, BEN: BEN2, DOOM: DOOM2, SIYA: SIYA2, SAM: SAM2, THOR: THOR2, YELENA: YELENA2, BUCKY: BUCKY2, RED_GUARDIAN: RED_GUARDIAN2, WALKER: WALKER2 };
