import React from "react";
import { belt, GOLD, hairCap, ol, ol4, SK } from "./castLoki";
import { SPIDEY, STRANGE } from "./castIW";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Spider-Man: No Way Home chibi cast: our own designs on the shared rig (no actor likeness).
   Three Spider-Men are told apart by suit colour and pattern only. */

export { SPIDEY, STRANGE };
export const RUNE = "#FFA53A", CURE_GREEN = "#7FE38A";
const BROWN = "#3A2618";

const longHair = (c: Ctx, col: string, len = 96, w = 8) => (
  <path d={`M${c.hx - c.rx - w},${c.hy - 8} Q${c.hx - c.rx - 18},${c.hy + len * 0.72} ${c.hx - c.rx + 6},${c.hy + len} L${c.hx + c.rx - 6},${c.hy + len} Q${c.hx + c.rx + 18},${c.hy + len * 0.72} ${c.hx + c.rx + w},${c.hy - 8} Z`} fill={col} {...ol} />
);
const glasses = (c: Ctx, round = true) => {
  const x = c.hx + c.look * 7;
  return (
    <g fill="none" stroke={INK} strokeWidth={4}>
      {[-1, 1].map((s) => (round ? <circle key={s} cx={x + s * 26} cy={c.hy + 6} r={19} /> : <rect key={s} x={x + s * 26 - 20} y={c.hy - 8} width={40} height={28} rx={8} />))}
      <path d={`M${x - 7},${c.hy + 4} q7,-6 14,0`} />
    </g>
  );
};

/* ── the three Spider-Men: one suit builder ── */
const spideyLook = (r: string, b: string, eye: string, web: string, spider = INK, spiderK = 1): Look => ({
  ...SPIDEY, skin: r, body: r, arm: r, fore: r, hand: r, leg: b, shin: r, boot: r, headFill: r,
  headClip: (c) => (
    <g stroke={web} strokeWidth={2.5} fill="none" opacity={0.8}>
      {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].map((a) => <line key={a} x1={c.hx} y1={c.hy + 4} x2={c.hx + Math.sin((a * Math.PI) / 180) * 100} y2={c.hy + 4 - Math.cos((a * Math.PI) / 180) * 100} />)}
      {[28, 50, 72].map((rr) => <circle key={rr} cx={c.hx} cy={c.hy + 4} r={rr} />)}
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
            <ellipse rx={15} ry={11} fill={eye} />
          </g>
        ))}
      </>
    );
  },
  torso: (c) => (
    <>
      {[-1, 1].map((s) => <path key={s} d={`M${s * (c.tw / 2 - 3)},${c.tTop + 12} L${s * 22},${c.tTop + 30} L${s * 26},${c.tBot - 2} L${s * (c.tw / 2 - 3)},${c.tBot - 2} Z`} fill={b} />)}
      <g transform={`translate(0 ${c.tTop + 26}) scale(${spiderK})`}>
        <path d="M0,-12 l0,24 M-12,-8 l24,16 M12,-8 l-24,16 M-14,2 l28,0" stroke={spider} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={0} cy={0} rx={5} ry={9} fill={spider} />
      </g>
    </>
  ),
});
/** "our" Spider-Man (Peter #1): the shared IW suit, cool silver lenses */
export const TOM = SPIDEY;
/** Peter #2: deep red, navy, raised silver webbing, small silver eyes */
export const TOBEY: Look = { ...spideyLook("#B01E28", "#1E3378", "#D8DEE8", "#C8CED8"), shin: "#1E3378" };
/** Peter #3: bright red, sky blue, thin black web, amber lenses */
export const ANDREW = spideyLook("#E2343C", "#3A86E0", "#F2C46A", "#1E1B28");
/** the final homemade suit: classic bright red and blue, big black spider */
export const FINAL_SUIT = spideyLook("#E02A30", "#2858D0", "#F4F6FA", "#6A0E14", INK, 1.5);

/* ── Peter unmasked / Peter in a hoodie ── */
const PETER_HEAD: Pick<Look, "skin" | "hand" | "brow" | "headClip"> = {
  skin: SK.light, hand: SK.light, brow: BROWN,
  headClip: (c) => (
    <>
      {hairCap(c, BROWN, -14)}
      <path d={`M${c.hx - 26},${c.hy - c.ry} q24,-22 56,-4 q-12,12 -34,18 Z`} fill={BROWN} />
    </>
  ),
};
export const PETER_SUIT: Look = { ...SPIDEY, ...PETER_HEAD, helmet: false, headFill: undefined, headTop: undefined, hand: "#D42B34" };
export const PETER: Look = {
  ...PETER_HEAD, body: "#8A8E98", arm: "#8A8E98", fore: "#8A8E98", leg: "#3A4A6A", boot: "#E8E2D6",
  torso: (c) => (
    <>
      <path d={`M-20,${c.tTop} Q0,${c.tTop + 24} 20,${c.tTop}`} fill="none" stroke="#6A6E78" strokeWidth={8} />
      <path d={`M-4,${c.tTop + 10} l0,22 M4,${c.tTop + 10} l0,22`} stroke="#E8E2D6" strokeWidth={3} />
      <rect x={-22} y={c.tBot - 34} width={44} height={20} rx={6} fill="#7A7E88" {...ol4} />
    </>
  ),
};

/* ── MJ: curly dark hair, black jacket, mustard top ── */
export const MJ: Look = {
  skin: SK.tan, body: "#22222A", arm: "#22222A", fore: "#22222A", hand: SK.tan, leg: "#3A3A44", boot: "#18181E",
  brow: "#1E1612",
  headBack: (c) => (
    <>
      {longHair(c, "#2A1E18", 84, 14)}
      {[-1, 1].map((s) => [0, 1, 2].map((i) => <circle key={`${s}${i}`} cx={c.hx + s * (c.rx + 10)} cy={c.hy + 10 + i * 26} r={16} fill="#2A1E18" />))}
    </>
  ),
  headClip: (c) => (
    <>
      {hairCap(c, "#2A1E18", -8)}
      {[-40, -14, 14, 40].map((k) => <circle key={k} cx={c.hx + k} cy={c.hy - c.ry + 4} r={16} fill="#2A1E18" />)}
    </>
  ),
  torso: (c) => <path d={`M-18,${c.tTop} L-12,${c.tBot - 2} L12,${c.tBot - 2} L18,${c.tTop} Z`} fill="#D8A84A" {...ol4} />,
};

/* ── Ned: round, glasses, orange sweater ── */
export const NED: Look = {
  skin: SK.tan, body: "#E07A34", arm: "#E07A34", fore: "#E07A34", hand: SK.tan, leg: "#4A4A56", boot: "#2A2A30",
  brow: "#1E1612", bulk: 1.25,
  headClip: (c) => hairCap(c, "#1E1612", -22),
  headTop: (c) => glasses(c, false),
  torso: (c) => <path d={`M-22,${c.tTop + 30} l44,0 M-22,${c.tTop + 50} l44,0`} stroke="#B85A1E" strokeWidth={5} />,
};

/* ── Aunt May: shoulder-length auburn hair, teal cardigan ── */
export const MAY: Look = {
  skin: SK.light, body: "#2E8A8A", arm: "#2E8A8A", fore: "#2E8A8A", hand: SK.light, leg: "#3A3A48", boot: "#2A2A30",
  brow: "#6A2E1E",
  headBack: (c) => longHair(c, "#7A3420", 74),
  headClip: (c) => (
    <>
      {hairCap(c, "#7A3420", -14)}
      <path d={`M${c.hx - c.rx + 2},${c.hy - 20} Q${c.hx + 6},${c.hy - 50} ${c.hx + c.rx},${c.hy - 10} L${c.hx + c.rx},${c.hy - 30} Q${c.hx},${c.hy - c.ry - 10} ${c.hx - c.rx},${c.hy - 30} Z`} fill="#7A3420" />
    </>
  ),
  torso: (c) => <path d={`M-16,${c.tTop} L0,${c.tTop + 34} L16,${c.tTop} M0,${c.tTop + 34} L0,${c.tBot - 4}`} fill="#F2E6D8" stroke="#F2E6D8" strokeWidth={6} />,
};

/* ── J. Jonah Jameson (screen only): flat-top grey hair, moustache ── */
export const JAMESON: Look = {
  skin: SK.light, body: "#4A4E5A", arm: "#4A4E5A", fore: "#4A4E5A", hand: SK.light, leg: "#2A2A30", boot: "#1A1A20",
  brow: "#5A5A60",
  headClip: (c) => (
    <>
      <rect x={c.hx - c.rx + 6} y={c.hy - c.ry - 16} width={c.rx * 2 - 12} height={34} rx={6} fill="#8A8A92" {...ol4} />
      <rect x={c.hx - c.rx} y={c.hy - c.ry + 10} width={18} height={44} rx={6} fill="#8A8A92" />
      <rect x={c.hx + c.rx - 18} y={c.hy - c.ry + 10} width={18} height={44} rx={6} fill="#8A8A92" />
    </>
  ),
  headTop: (c) => {
    const mx = c.hx + c.look * 8;
    return <path d={`M${mx - 30},${c.hy + 40} Q${mx},${c.hy + 22} ${mx + 30},${c.hy + 40} Q${mx},${c.hy + 34} ${mx - 30},${c.hy + 40} Z`} fill="#3A3A40" stroke="#3A3A40" strokeWidth={8} strokeLinejoin="round" />;
  },
};

/* ── Doc Ock: brown coat, round glasses, four metal arms ── */
const tentacle = (c: Ctx, s: number, k: number) => {
  const t = c.t ?? 0;
  const sw = Math.sin(t * 2.2 + k * 1.7) * 20;
  const x0 = s * 18, y0 = c.tTop + 30 + k * 18;
  const x1 = s * (90 + k * 20), y1 = c.tTop - 60 + k * 70 + sw;
  const x2 = s * (150 + k * 10) + sw * 0.6, y2 = c.tTop - 140 + k * 150 - sw;
  const d = `M${x0},${y0} Q${x1},${y1} ${x2},${y2}`;
  return (
    <g key={`${s}${k}`}>
      <path d={d} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#9AA2AE" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="10 4" />
      <g transform={`translate(${x2} ${y2})`}>
        {[-1, 0, 1].map((j) => <path key={j} d={`M0,0 l${s * 16 + j * 10},${-14 + j * 12}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
        <circle r={13} fill="#6A7280" {...ol4} />
        <circle r={5} fill="#FF5A4A" />
      </g>
    </g>
  );
};
export const DOC_OCK: Look = {
  skin: SK.light, body: "#6A4A30", arm: "#6A4A30", fore: "#6A4A30", hand: SK.light, leg: "#3A2E26", boot: "#22180F",
  brow: "#3A2A1E", bulk: 1.22, scale: 1.05,
  back: (c) => <>{[-1, 1].flatMap((s) => [0, 1].map((k) => tentacle(c, s, k)))}</>,
  headClip: (c) => (
    <>
      {hairCap(c, "#3A2A1E", -20)}
      <path d={`M${c.hx - c.rx},${c.hy - 4} q-6,40 10,62 M${c.hx + c.rx},${c.hy - 4} q6,40 -10,62`} stroke="#3A2A1E" strokeWidth={10} fill="none" />
    </>
  ),
  headTop: (c) => (
    <>
      {glasses(c, true)}
      {[-1, 1].map((s) => <circle key={s} cx={c.hx + c.look * 7 + s * 26} cy={c.hy + 6} r={14} fill="rgba(30,30,36,0.55)" />)}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-20,${c.tTop} L-6,${c.tBot - 2} M20,${c.tTop} L6,${c.tBot - 2}`} stroke="#4A321E" strokeWidth={6} />
      <rect x={-14} y={c.tBot - 26} width={28} height={16} rx={4} fill="#8A929E" {...ol4} />
    </>
  ),
};

/* ── Green Goblin: green armour, purple hood, goblin mask (helmet) ── */
const GOB_G = "#4E8A3A", GOB_P = "#5A3A7A";
export const GOBLIN: Look = {
  skin: GOB_G, body: GOB_G, arm: GOB_G, fore: GOB_P, hand: GOB_P, leg: GOB_G, shin: GOB_P, boot: GOB_P,
  helmet: true, headFill: GOB_G, bulk: 1.12,
  headBack: (c) => <path d={`M${c.hx - c.rx - 14},${c.hy + 20} Q${c.hx - c.rx - 20},${c.hy - c.ry - 20} ${c.hx},${c.hy - c.ry - 26} Q${c.hx + c.rx + 20},${c.hy - c.ry - 20} ${c.hx + c.rx + 14},${c.hy + 20} Z`} fill={GOB_P} {...ol} />,
  headTop: (c) => {
    const sx = c.look * 7;
    const ang = c.eyes === "happy" || c.eyes === "smug" ? 6 : 18;
    return (
      <>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${c.hx + s * 26 + sx} ${c.hy}) rotate(${s * ang})`}>
            <path d="M-20,-6 L20,-6 L12,12 L-14,10 Z" fill="#F2D040" {...ol4} />
          </g>
        ))}
        <path d={`M${c.hx - 34 + sx},${c.hy + 36} Q${c.hx + sx},${c.hy + 58} ${c.hx + 34 + sx},${c.hy + 36}`} stroke={INK} strokeWidth={6} fill="none" />
        {[-20, -8, 4, 16].map((k) => <path key={k} d={`M${c.hx + k + sx},${c.hy + 42} l4,8 l4,-8`} fill="#F2F2E8" stroke={INK} strokeWidth={2} />)}
        <path d={`M${c.hx - 30 + sx},${c.hy - 26} L${c.hx - 6 + sx},${c.hy - 14} M${c.hx + 30 + sx},${c.hy - 26} L${c.hx + 6 + sx},${c.hy - 14}`} stroke={INK} strokeWidth={6} />
      </>
    );
  },
  torso: (c) => (
    <>
      {[0, 1, 2].map((i) => <rect key={i} x={-c.tw / 2 + 10} y={c.tTop + 10 + i * 22} width={c.tw - 20} height={16} rx={5} fill="#3E7030" {...ol4} />)}
      {belt(c, GOB_P, GOLD)}
    </>
  ),
};

/* ── Electro: green jacket, a crackling yellow crown of lightning ── */
export const ELECTRO: Look = {
  skin: SK.dark, body: "#2E4A2E", arm: "#2E4A2E", fore: "#2E4A2E", hand: SK.dark, leg: "#22222A", boot: "#121216",
  brow: "#1A1210",
  headBack: (c) => {
    const t = c.t ?? 0;
    return (
      <g>
        {[-60, -30, 0, 30, 60].map((a, i) => {
          const r = 0.5 + 0.5 * Math.sin(t * 18 + i * 2);
          const x = c.hx + Math.sin((a * Math.PI) / 180) * (c.rx + 20), y = c.hy - Math.cos((a * Math.PI) / 180) * (c.ry + 20);
          const x2 = c.hx + Math.sin((a * Math.PI) / 180) * (c.rx + 60 + r * 20), y2 = c.hy - Math.cos((a * Math.PI) / 180) * (c.ry + 60 + r * 20);
          return <path key={a} d={`M${x},${y} L${(x + x2) / 2 + 10},${(y + y2) / 2} L${(x + x2) / 2 - 6},${(y + y2) / 2 + 4} L${x2},${y2}`} stroke="#FFE45A" strokeWidth={8} fill="none" strokeLinejoin="round" />;
        })}
      </g>
    );
  },
  headClip: (c) => hairCap(c, "#1A1210", -24),
  torso: (c) => (
    <>
      <path d={`M-20,${c.tTop} L-8,${c.tBot - 2} M20,${c.tTop} L8,${c.tBot - 2}`} stroke="#1E301E" strokeWidth={6} />
      <path d={`M-6,${c.tTop + 20} l10,10 l-8,4 l10,12`} stroke="#FFE45A" strokeWidth={5} fill="none" />
    </>
  ),
};

/* ── Sandman: green-and-black striped tee, buzz cut, sandy forearms ── */
export const SANDMAN: Look = {
  skin: SK.light, body: "#3E7A3A", arm: "#3E7A3A", fore: "#D8B878", hand: "#D8B878", leg: "#4A4A52", boot: "#2A2A30",
  brow: "#5A4A3A", bulk: 1.2,
  headClip: (c) => hairCap(c, "#6A5A48", -30),
  torso: (c) => <>{[0, 1, 2, 3].map((i) => <rect key={i} x={-c.tw / 2 + 4} y={c.tTop + 8 + i * 18} width={c.tw - 8} height={7} fill="#1E2A1E" />)}</>,
};

/* ── Lizard: green scales, yellow slit eyes, a tail ── */
export const LIZARD: Look = {
  skin: "#5E9A42", body: "#E8E8E0", arm: "#5E9A42", fore: "#5E9A42", hand: "#5E9A42", leg: "#5E9A42", boot: "#4A7A32",
  bulk: 1.15,
  back: (c) => <path d={`M0,${c.tBot - 10} Q90,${c.tBot + 40} 150,${c.tBot - 30} Q160,${c.tBot - 46} 150,${c.tBot - 50} Q100,${c.tBot + 10} 10,${c.tBot - 30} Z`} fill="#5E9A42" {...ol} />,
  headTop: (c) => {
    const sx = c.look * 7;
    return (
      <>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${c.hx + s * 26 + sx} ${c.hy + 4})`}>
            <ellipse rx={15} ry={c.blink > 0.5 ? 2 : 12} fill="#F2D040" {...ol4} />
            {c.blink <= 0.5 && <ellipse rx={3} ry={10} fill={INK} />}
          </g>
        ))}
        {[-24, 0, 24].map((k) => <circle key={k} cx={c.hx + k} cy={c.hy - c.ry + 26} r={5} fill="#4A7A32" />)}
        <MouthShape c={c} />
      </>
    );
  },
  helmet: true, headFill: "#5E9A42",
  torso: (c) => <path d={`M${-c.tw / 2 + 4},${c.tBot - 30} l12,30 l10,-22 l12,22 l10,-22 l12,22 l10,-22 l10,24`} fill="#5E9A42" stroke={INK} strokeWidth={3} />,
};

export { STRANGE as STRANGE_NWH };

/* ── props ───────────────────────────────────────────────────────────── */
/** Strange's orange rune circle (spin with t; wobble = glitch 0..1) */
export const Rune: React.FC<{ x: number; y: number; r?: number; t: number; wobble?: number; tilt?: number; opacity?: number }> = ({ x, y, r = 120, t, wobble = 0, tilt = 1, opacity = 1 }) => {
  const j = wobble * Math.sin(t * 40) * 8;
  return (
    <g transform={`translate(${x + j} ${y}) scale(1 ${tilt})`} opacity={opacity}>
      <circle r={r + 16} fill="none" stroke={RUNE} strokeWidth={22} opacity={0.25} />
      <g transform={`rotate(${t * 60})`}>
        <circle r={r} fill="none" stroke={RUNE} strokeWidth={6} />
        <circle r={r * 0.72} fill="none" stroke={RUNE} strokeWidth={4} strokeDasharray="14 10" />
        <path d={`M0,${-r} L${r * 0.87},${r * 0.5} L${-r * 0.87},${r * 0.5} Z M0,${r} L${r * 0.87},${-r * 0.5} L${-r * 0.87},${-r * 0.5} Z`} fill="none" stroke={RUNE} strokeWidth={3} />
      </g>
      <g transform={`rotate(${-t * 40})`}>
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-5} y={-r - 4} width={10} height={10} fill={RUNE} transform={`rotate(${i * 30})`} />)}
      </g>
    </g>
  );
};
/** casting hands: a small rune at each hand */
export const runeHand: HeldProp = ({ x, y, t }) => <Rune x={x} y={y} r={34} t={t} />;
/** Goblin glider */
export const Glider: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={-120} cy={8} rx={40} ry={14} fill="rgba(255,160,60,0.5)" opacity={0.6 + 0.4 * Math.sin(t * 30)} />
    <path d="M-110,0 L-40,-20 L90,-14 L130,0 L90,14 L-40,20 Z" fill="#4A5A40" {...ol} />
    <path d="M-40,-20 L-20,-50 L20,-18 Z M-40,20 L-20,50 L20,18 Z" fill="#3A4A30" {...ol4} />
    <circle cx={30} cy={0} r={9} fill="#FFE45A" {...ol4} />
  </g>
);
export const PumpkinBomb: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={20} fill="#F28A2A" {...ol4} />
    <path d="M-8,-4 l5,5 l-5,0 Z M8,-4 l-5,5 l5,0 Z M-9,8 q9,6 18,0" fill={INK} stroke={INK} strokeWidth={2} />
    <rect x={-4} y={-28} width={8} height={9} fill="#3A6A2A" />
  </g>
);
/** the cure: a glowing green injector */
export const cure: HeldProp = ({ x, y, ang, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${-ang})`}>
    <circle cx={0} cy={-30} r={22} fill={CURE_GREEN} opacity={0.3 + 0.2 * Math.sin(t * 8)} />
    <rect x={-8} y={-50} width={16} height={46} rx={5} fill="#E8EEF2" {...ol4} />
    <rect x={-5} y={-44} width={10} height={26} rx={3} fill={CURE_GREEN} />
    <path d="M0,-50 l0,-14" stroke={INK} strokeWidth={4} />
  </g>
);
/** a letter / envelope in hand */
export const letter: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 10}) rotate(-8)`}>
    <rect x={-30} y={-24} width={60} height={42} rx={3} fill="#F8F4EA" {...ol4} />
    <path d="M-30,-24 L0,0 L30,-24" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);
/** the Spider-Man mask in hand */
export const maskHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x + 6} ${y - 8})`}>
    <ellipse rx={26} ry={30} fill="#D42B34" {...ol4} />
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 11} cy={-2} rx={9} ry={7} fill="#fff" stroke={INK} strokeWidth={3} />)}
  </g>
);
export const phone: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 6}) rotate(-10)`}>
    <rect x={-12} y={-22} width={24} height={40} rx={5} fill="#2A2A30" {...ol4} />
    <rect x={-8} y={-17} width={16} height={28} rx={2} fill="#7AC8F2" />
  </g>
);
export { ol };
