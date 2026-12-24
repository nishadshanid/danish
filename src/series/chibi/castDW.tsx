import React from "react";
import { Actor, type ActorProps } from "./Actor";
import { hairCap, ol, ol4, SK, suit } from "./castLoki";
import { INK, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Deadpool & Wolverine recap cast: our own plain figures. Nobody wears a film costume, mask or logo: each figure is one flat
   colour with a "HELLO my name is" sticker over the head, so the sticker tells you who is who. */

const plain = (col: string, skin: string, hair?: string, extra: Partial<Look> = {}): Look => ({
  skin, body: col, arm: col, fore: col, hand: skin, leg: "#3A3F52", boot: "#22242E", brow: hair ?? "#2A211C",
  headClip: hair ? (c) => hairCap(c, hair, -14) : undefined,
  ...extra,
});
const longHair = (col: string, len = 110) => (c: Ctx) => <path d={`M${c.hx - c.rx - 10},${c.hy - 20} Q${c.hx - c.rx - 26},${c.hy + len} ${c.hx - c.rx + 14},${c.hy + len} L${c.hx + c.rx - 14},${c.hy + len} Q${c.hx + c.rx + 26},${c.hy + len} ${c.hx + c.rx + 10},${c.hy - 20} Z`} fill={col} {...ol} />;

export const C = { wade: "#2AA6A0", logan: "#7A5AC8", paradox: "#6A7080", agent: "#34466A", vanessa: "#E06A9A", johnny: "#4A9AE8", cass: "#5A2A5A", nice: "#7AD8B0", peter: "#8AB86A" };

export const WADE = plain(C.wade, SK.light, "#5A3A26");
/** Wade with a lopsided wig */
export const WADE_WIG: Look = {
  ...plain(C.wade, SK.light),
  headTop: (c) => <path d={`M${c.hx - c.rx - 8},${c.hy - 26} Q${c.hx - c.rx},${c.hy - c.ry - 40} ${c.hx + 10},${c.hy - c.ry - 26} Q${c.hx + c.rx + 30},${c.hy - c.ry - 20} ${c.hx + c.rx + 16},${c.hy - 4} Q${c.hx + 20},${c.hy - 50} ${c.hx - c.rx - 8},${c.hy - 26} Z`} fill="#C8A04A" {...ol} transform={`rotate(-9 ${c.hx} ${c.hy})`} />,
};
export const WADE_LADY: Look = { ...plain(C.wade, SK.light, "#E8C86A"), headBack: longHair("#E8C86A", 92) };
export const WADE_KID: Look = { ...WADE, scale: 0.66 };
export const WADE_BABY: Look = { ...plain(C.wade, SK.light), scale: 0.44, headK: 1.15 };
export const LOGAN = plain(C.logan, SK.tan, "#2A211C");
export const LOGAN_SHORT: Look = { ...LOGAN, scale: 0.58 };
export const LOGAN_PATCH: Look = {
  ...LOGAN,
  headTop: (c) => (
    <>
      <path d={`M${c.hx - c.rx},${c.hy - 30} L${c.hx + c.rx},${c.hy - 8}`} stroke={INK} strokeWidth={6} />
      <ellipse cx={c.hx + 24 + c.look * 8} cy={c.hy - 2} rx={20} ry={17} fill={INK} />
    </>
  ),
};
export const LOGAN_CAPE: Look = { ...LOGAN, back: (c) => <path d={`M${-c.tw / 2},${c.tTop + 6} L${c.tw / 2},${c.tTop + 6} L${c.tw / 2 + 34},${c.tBot + 70} L${-c.tw / 2 - 34},${c.tBot + 70} Z`} fill="#D8D8E8" {...ol} /> };
export const PARADOX: Look = { ...plain(C.paradox, SK.fair, "#B88A4A"), torso: (c) => suit(c, "#C85A2A") };
export const AGENT: Look = { ...plain(C.agent, SK.tan), headTop: (c) => <path d={`M${c.hx - c.rx - 6},${c.hy - 24} Q${c.hx},${c.hy - c.ry - 34} ${c.hx + c.rx + 6},${c.hy - 24} Z`} fill="#22304A" {...ol} /> };
export const VANESSA: Look = { ...plain(C.vanessa, SK.tan, "#2A1A16"), headBack: longHair("#2A1A16", 130) };
export const JOHNNY = plain(C.johnny, SK.fair, "#D8B04A");
export const CASSANDRA = plain(C.cass, SK.pale);
export const NICE: Look = { ...plain(C.nice, SK.light, "#E8C86A"), headBack: longHair("#E8C86A", 96) };
export const PETER: Look = { ...plain(C.peter, SK.fair, "#5A3A26"), headTop: (c) => <path d={`M${c.hx - 22 + c.look * 6},${c.hy + 30} q22,-14 44,0`} stroke="#5A3A26" strokeWidth={9} strokeLinecap="round" fill="none" /> };
export const TEAM = {
  ELEKTRA: { ...plain("#C85A5A", SK.tan, "#2A1A16"), headBack: longHair("#2A1A16", 90) } as Look,
  BLADE: plain("#4A4A58", SK.deep, "#120E0C"),
  GAMBIT: plain("#B06AC8", SK.light, "#6A3A1E"),
  LAURA: { ...plain("#E8B04A", SK.tan, "#2A1A16"), headBack: longHair("#2A1A16", 100), scale: 0.76 } as Look,
};
export const GUEST = (i: number): Look => plain(["#E8A04A", "#6AA8E8", "#C86AA8", "#8AC86A", "#E86A5A"][i % 5], [SK.light, SK.dark, SK.tan, SK.fair, SK.deep][i % 5], ["#2A211C", "#120E0C", "#6A3A1E", "#D8B04A", "#120E0C"][i % 5]);

/* ── name sticker ─────────────────────────────────────────────────────── */
export const Sticker: React.FC<{ x: number; y: number; name: string; col?: string; k?: number; rot?: number; z?: number }> = ({ x, y, name, col = "#E5333B", k = 1, rot = -3, z = 30 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${k}) rotate(${rot}deg)`, transformOrigin: "50% 100%", background: "#fff", border: `4px solid ${INK}`, borderRadius: 10, overflow: "hidden", boxShadow: `4px 4px 0 ${INK}`, zIndex: z, textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ background: col, color: "#fff", fontFamily: "Bebas Neue", fontSize: 17, letterSpacing: 2, padding: "3px 12px 0", lineHeight: 1.1 }}>HELLO my name is</div>
      <div style={{ fontFamily: "Bebas Neue", fontSize: 44, color: INK, padding: "2px 16px 0", lineHeight: 1.05 }}>{name}</div>
    </div>
  );

/** a plain figure with its name sticker floating over the head */
export const Fig: React.FC<ActorProps & { name?: string; tagK?: number; tagRot?: number; tagDy?: number }> = ({ name, tagK = 1, tagRot = -3, tagDy = 0, ...a }) => {
  const look = a.who as Look;
  const k = (a.s ?? 1) * (look.scale ?? 1);
  return (
    <>
      <Actor {...a} />
      {name && <Sticker x={a.x} y={a.y - 292 * k - 18 + tagDy} name={name} col={look.body} k={tagK * Math.max(0.62, Math.min(1, k * 0.9)) * ((a.opacity ?? 1) > 0.3 ? 1 : 0)} rot={tagRot} z={a.z} />}
    </>
  );
};
/** head centre of a figure standing at (x, y) with scale s */
export const headOf = (x: number, y: number, s = 1, look?: Look) => ({ x, y: y - 194 * s * (look?.scale ?? 1) });

/* ── held props ───────────────────────────────────────────────────────── */
export const shovel: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(18)`}>
    <rect x={-5} y={-120} width={10} height={170} rx={4} fill="#8A6A3A" {...ol4} />
    <path d="M-24,50 L24,50 L18,104 Q0,122 -18,104 Z" fill="#B8BEC8" {...ol4} />
  </g>
);
const BoneArt: React.FC<{ len?: number; c?: string }> = ({ len = 110, c = "#DDE3EC" }) => (
  <g>
    <rect x={-8} y={-len / 2} width={16} height={len} rx={8} fill={c} {...ol4} />
    {[-1, 1].map((s) => [-1, 1].map((d) => <circle key={`${s}${d}`} cx={d * 10} cy={(s * len) / 2} r={13} fill={c} {...ol4} />))}
    <rect x={-6} y={-len / 2 + 6} width={12} height={len - 12} rx={6} fill={c} />
    <path d={`M-2,${-len / 2 + 14} L-2,${len / 2 - 14}`} stroke="#fff" strokeWidth={3} opacity={0.8} />
  </g>
);
export const bone: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 40}) rotate(12)`}>
    <BoneArt />
  </g>
);
export const pad: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 12})`}>
    <rect x={-22} y={-30} width={44} height={60} rx={8} fill="#E8892E" {...ol4} />
    <rect x={-15} y={-22} width={30} height={30} rx={4} fill="#FFE9A8" stroke={INK} strokeWidth={3} />
  </g>
);

/* ── stage props ──────────────────────────────────────────────────────── */
export const Bone: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <BoneArt />
  </g>
);
/** a shiny cartoon skull (generic) */
export const Skull: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string }> = ({ x, y, s = 1, rot = 0, c = "#DDE3EC" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-52,-8 Q-56,-70 0,-70 Q56,-70 52,-8 Q52,20 30,26 L30,46 L-30,46 L-30,26 Q-52,20 -52,-8 Z" fill={c} {...ol} />
    <ellipse cx={-22} cy={-14} rx={14} ry={17} fill={INK} />
    <ellipse cx={22} cy={-14} rx={14} ry={17} fill={INK} />
    <path d="M0,6 L-7,20 L7,20 Z" fill={INK} />
    <path d="M-16,30 L-16,46 M0,30 L0,46 M16,30 L16,46" stroke={INK} strokeWidth={4} />
    <path d="M-34,-52 Q-20,-62 -6,-58" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
export const Grave: React.FC<{ x: number; y: number; name: string; dug?: number }> = ({ x, y, name, dug = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-90,0 L-90,-170 Q-90,-250 0,-250 Q90,-250 90,-170 L90,0 Z" fill="#9AA0B0" {...ol} />
    <text x={0} y={-150} textAnchor="middle" fontFamily="Bebas Neue" fontSize={58} fill={INK}>{name}</text>
    <text x={0} y={-96} textAnchor="middle" fontFamily="Bebas Neue" fontSize={36} fill="#4A5060">R.I.P.</text>
    <ellipse cx={150} cy={10} rx={150 * (1 - dug * 0.2)} ry={34} fill={dug > 0.5 ? "#1E1B28" : "#6A5444"} {...ol} />
    {dug > 0 && <path d={`M300,10 q60,${-120 * dug} 150,0 Z`} fill="#6A5444" {...ol} />}
  </g>
);
export const Car: React.FC<{ x: number; y: number; s?: number; c?: string; t?: number; bounce?: number; price?: string; flip?: boolean }> = ({ x, y, s = 1, c = "#E8B04A", t = 0, bounce = 0, price, flip }) => (
  <g transform={`translate(${x} ${y - Math.abs(Math.sin(t * 16)) * bounce}) scale(${flip ? -s : s} ${s}) rotate(${Math.sin(t * 21) * bounce * 0.2})`}>
    <path d="M-190,-40 L-170,-96 Q-160,-150 -90,-152 L70,-152 Q120,-150 150,-96 L190,-84 Q204,-80 204,-56 L204,-22 L-204,-22 L-204,-30 Z" fill={c} {...ol} />
    <path d="M-146,-96 Q-140,-134 -92,-136 L-14,-136 L-14,-96 Z M6,-136 L64,-136 Q100,-134 122,-96 L6,-96 Z" fill="#BFE6F5" stroke={INK} strokeWidth={4} />
    {[-116, 118].map((k) => (
      <g key={k} transform={`translate(${k} -20) rotate(${t * 300})`}>
        <circle r={36} fill="#22242E" {...ol} />
        <circle r={14} fill="#B8BEC8" />
        <path d="M-14,0 L14,0" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {price && (
      <g transform={`scale(${flip ? -1 : 1} 1) translate(0 -190)`}>
        <rect x={-74} y={-34} width={148} height={64} rx={10} fill="#fff" {...ol4} />
        <text x={0} y={16} textAnchor="middle" fontFamily="Bebas Neue" fontSize={52} fill="#E5333B">{price}</text>
      </g>
    )}
  </g>
);
export const Dog: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d={`M-70,-70 q-30,-${30 + Math.sin(t * 14) * 16} -44,-64`} stroke="#C8A070" strokeWidth={12} strokeLinecap="round" fill="none" />
    <rect x={-74} y={-100} width={130} height={62} rx={30} fill="#C8A070" {...ol} />
    {[-54, -24, 16, 40].map((k) => <rect key={k} x={k} y={-46} width={16} height={46} rx={8} fill="#C8A070" {...ol4} />)}
    <circle cx={64} cy={-112} r={44} fill="#C8A070" {...ol} />
    <path d="M30,-140 q-16,6 -14,40 M92,-146 q18,4 16,40" stroke="#8A6444" strokeWidth={16} strokeLinecap="round" fill="none" />
    <circle cx={52} cy={-118} r={6} fill={INK} />
    <circle cx={80} cy={-118} r={6} fill={INK} />
    <ellipse cx={68} cy={-100} rx={8} ry={6} fill={INK} />
    <path d={`M62,-90 q6,${10 + Math.sin(t * 9) * 4} 12,0`} fill="#E5788A" stroke={INK} strokeWidth={3} />
  </g>
);
/** a bucket used as a "helmet" */
export const Bucket: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-70,34 L-56,-70 L56,-70 L70,34 Z" fill="#A8B0BC" {...ol} />
    <path d="M-60,-40 L60,-40" stroke={INK} strokeWidth={4} />
    <path d="M-70,34 Q0,60 70,34" fill="none" stroke={INK} strokeWidth={5} />
  </g>
);
/** a paper bag with eye holes */
export const PaperBag: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-78,70 L-72,-84 L-40,-70 L-10,-86 L24,-70 L72,-84 L78,70 Z" fill="#C8A070" {...ol} />
    <circle cx={-26} cy={-6} r={15} fill={INK} />
    <circle cx={26} cy={-6} r={15} fill={INK} />
    <path d="M-22,34 q22,14 44,0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-50,-60 L-46,60 M50,-60 L46,60" stroke="#A8845A" strokeWidth={4} />
  </g>
);
/** the big machine: a labelled box with a dial and two power lines (k = how wild it runs) */
export const Machine: React.FC<{ x: number; y: number; t: number; k?: number; label?: string; s?: number }> = ({ x, y, t, k = 0, label = "TIME RIPPER", s = 1 }) => (
  <g transform={`translate(${x + Math.sin(t * 60) * 5 * k} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => <path key={d} d={`M${d * 150},-110 q${d * 120},${-40 + Math.sin(t * 9 + d) * 20 * k} ${d * 250},30`} stroke={d < 0 ? "#3A8AE8" : "#E5333B"} strokeWidth={22} fill="none" strokeLinecap="round" />)}
    <rect x={-170} y={-330} width={340} height={330} rx={22} fill="#5A6478" {...ol} />
    <rect x={-140} y={-300} width={280} height={84} rx={10} fill="#1E2430" stroke={INK} strokeWidth={4} />
    <text x={0} y={-240} textAnchor="middle" fontFamily="Bebas Neue" fontSize={58} fill={k > 0.3 && Math.sin(t * 20) > 0 ? "#E5333B" : "#FFD43B"}>{label}</text>
    <circle cx={0} cy={-120} r={70} fill="#F2EDE2" {...ol} />
    <path d="M0,-120 L0,-176" stroke="#E5333B" strokeWidth={8} strokeLinecap="round" transform={`rotate(${-100 + 200 * k + Math.sin(t * 30) * 12 * k} 0 -120)`} />
    {[-110, 110].map((d, i) => <circle key={d} cx={d} cy={-40} r={16} fill={Math.sin(t * 12 + i * 2) > 0 || k < 0.2 ? "#4AD86A" : "#E5333B"} stroke={INK} strokeWidth={4} />)}
  </g>
);
/** a huge skeleton lying on the ground: the base */
export const GiantBones: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-40 + i * 110},0 Q${-10 + i * 110},${-420 + i * 30} ${120 + i * 110},-${300 - i * 20}`} stroke="#E9E2D0" strokeWidth={34} fill="none" strokeLinecap="round" />)}
    {[0, 1, 2, 3, 4].map((i) => <path key={`o${i}`} d={`M${-40 + i * 110},0 Q${-10 + i * 110},${-420 + i * 30} ${120 + i * 110},-${300 - i * 20}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="2 60" />)}
    <Skull x={-190} y={-150} s={3.1} rot={-14} c="#E9E2D0" />
  </g>
);
export const Anchor: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string }> = ({ x, y, s = 1, rot = 0, c = "#8A929E" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle cx={0} cy={-120} r={22} fill="none" stroke={INK} strokeWidth={22} />
    <circle cx={0} cy={-120} r={22} fill="none" stroke={c} strokeWidth={12} />
    <path d="M0,-98 L0,70 M-46,-50 L46,-50 M-90,10 Q-80,84 0,84 Q80,84 90,10" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0,-98 L0,70 M-46,-50 L46,-50 M-90,10 Q-80,84 0,84 Q80,84 90,10" stroke={c} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Planet: React.FC<{ x: number; y: number; r: number; t: number; sick?: number }> = ({ x, y, r, t, sick = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 8})`}>
    <circle r={r} fill={sick > 0.5 ? "#8A9A8A" : "#4AA8E8"} {...ol} />
    <path d={`M${-r * 0.6},${-r * 0.2} q${r * 0.3},${-r * 0.5} ${r * 0.6},${-r * 0.1} q${r * 0.2},${r * 0.4} ${-r * 0.1},${r * 0.5} q${-r * 0.4},${r * 0.1} ${-r * 0.5},${-r * 0.4} Z`} fill={sick > 0.5 ? "#6A7A5A" : "#5AC86A"} stroke={INK} strokeWidth={4} />
    {sick > 0.5 ? (
      <>
        <path d={`M${-r * 0.36},${-r * 0.1} l${r * 0.2},${r * 0.2} m0,${-r * 0.2} l${-r * 0.2},${r * 0.2} M${r * 0.16},${-r * 0.1} l${r * 0.2},${r * 0.2} m0,${-r * 0.2} l${-r * 0.2},${r * 0.2}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${-r * 0.25},${r * 0.5} q${r * 0.25},${-r * 0.2} ${r * 0.5},0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx={-r * 0.26} cy={0} r={r * 0.08} fill={INK} />
        <circle cx={r * 0.26} cy={0} r={r * 0.08} fill={INK} />
        <path d={`M${-r * 0.2},${r * 0.3} q${r * 0.2},${r * 0.2} ${r * 0.4},0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      </>
    )}
  </g>
);
/** dinner table with plates */
export const Table: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 860 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-150} width={w} height={36} rx={10} fill="#B07A4A" {...ol} />
    <rect x={-w / 2 + 40} y={-114} width={26} height={130} fill="#8A5A34" {...ol4} />
    <rect x={w / 2 - 66} y={-114} width={26} height={130} fill="#8A5A34" {...ol4} />
    {Array.from({ length: 5 }, (_, i) => {
      const px = -w / 2 + 110 + (i * (w - 220)) / 4;
      return (
        <g key={i}>
          <ellipse cx={px} cy={-156} rx={50} ry={12} fill="#F2EDE2" {...ol4} />
          <path d={`M${px - 26},-160 q26,-${34 + (i % 2) * 14} 52,0 Z`} fill={["#E8892E", "#C8423A", "#E8C86A", "#8AB86A", "#E8892E"][i]} stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);
export { ol, ol4 };
