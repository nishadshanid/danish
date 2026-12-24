import React from "react";
import { belt, GOLD, hairCap, ol, ol4, SK } from "./castLoki";
import { STRANGE, WANDA } from "./castIW";
import { CMARVEL } from "./castEG";
import { INK, MouthShape, type Ctx, type HeldProp, type Look } from "./Puppet";

/* Doctor Strange in the Multiverse of Madness chibi cast: our own designs on the shared rig (no actor likeness). */

export { STRANGE, WANDA };
export const HEX = "#E5334B", STAR = "#7AD8FF", DARK = "#3A0E1E";

const longHair = (c: Ctx, col: string, len = 96, w = 8) => (
  <path d={`M${c.hx - c.rx - w},${c.hy - 8} Q${c.hx - c.rx - 18},${c.hy + len * 0.72} ${c.hx - c.rx + 6},${c.hy + len} L${c.hx + c.rx - 6},${c.hy + len} Q${c.hx + c.rx + 18},${c.hy + len * 0.72} ${c.hx + c.rx + w},${c.hy - 8} Z`} fill={col} {...ol} />
);
const cape = (c: Ctx, col: string, collar: string) => (
  <>
    <path d={`M${-c.tw / 2 - 6},${c.tTop + 2} Q${-c.tw / 2 - 40},${c.tBot + 40} ${-c.tw / 2 - 30},${c.tBot + 74} L${c.tw / 2 + 30},${c.tBot + 74} Q${c.tw / 2 + 40},${c.tBot + 40} ${c.tw / 2 + 6},${c.tTop + 2} Z`} fill={col} {...ol} />
    <path d={`M${-c.tw / 2 - 20},${c.tTop - 4} L${-c.tw / 2 - 34},${c.tTop - 90} L${-10},${c.tTop - 30} Z M${c.tw / 2 + 20},${c.tTop - 4} L${c.tw / 2 + 34},${c.tTop - 90} L${10},${c.tTop - 30} Z`} fill={collar} {...ol} />
  </>
);
const third = (c: Ctx, open = 1) => (
  <g transform={`translate(${c.hx + c.look * 6} ${c.hy - 30})`}>
    <ellipse rx={20} ry={Math.max(1.5, 14 * open)} fill="#F4F0E6" stroke={INK} strokeWidth={4} />
    {open > 0.3 && <circle r={8} fill="#8A3AC8" />}
    {open > 0.3 && <circle r={2.5} fill={INK} />}
  </g>
);

/* ── America Chavez: curly ponytail, denim jacket, star tee ── */
export const AMERICA: Look = {
  skin: SK.tan, body: "#4A78B8", arm: "#4A78B8", fore: "#4A78B8", hand: SK.tan, leg: "#2A3450", boot: "#F2F2F2",
  brow: "#1E1612", scale: 0.92,
  headBack: (c) => (
    <>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={c.hx - c.rx - 4 - i * 6} cy={c.hy - 30 + i * 26} r={18 - i * 2} fill="#241A14" {...ol4} />)}
    </>
  ),
  headClip: (c) => (
    <>
      {hairCap(c, "#241A14", -12)}
      {[-36, -12, 12, 36].map((k) => <circle key={k} cx={c.hx + k} cy={c.hy - c.ry + 6} r={14} fill="#241A14" />)}
    </>
  ),
  torso: (c) => (
    <>
      <path d={`M-16,${c.tTop} L-12,${c.tBot - 2} L12,${c.tBot - 2} L16,${c.tTop} Z`} fill="#F2F2F2" {...ol4} />
      <path d={`M0,${c.tTop + 14} l5,10 l11,1 l-8,7 l3,11 l-11,-6 l-11,6 l3,-11 l-8,-7 l11,-1 Z`} fill="#E5333B" stroke={INK} strokeWidth={2.5} />
    </>
  ),
};

/* ── Strange variants ── */
const strangeVar = (body: string, capeC: string, collar: string, extra: Partial<Look> = {}): Look => ({
  ...STRANGE, body, arm: body, back: (c) => cape(c, capeC, collar), ...extra,
});
/** Defender Strange (dream): ponytail, slate armour */
export const DEFENDER = strangeVar("#3E4E62", "#9A2A30", "#B23A40", {
  headBack: (c) => <path d={`M${c.hx + c.rx - 8},${c.hy - 30} q40,10 34,70 q-14,-20 -30,-36 Z`} fill="#2A211C" {...ol4} />,
});
/** Earth-838 Strange (Illuminati): green and gold */
export const STRANGE838 = strangeVar("#2E6A4E", "#C89A3A", "#D8AA4A");
/** the bad 838 variant who used the Darkhold: dark robe, red-ringed eyes */
export const SINISTER = strangeVar("#2A1A2E", "#1A1020", "#3A1A30", {
  skin: "#D8C0B8", hand: "#D8C0B8", eyeColor: "#C8203A",
  over: (c) => <circle cx={c.hx} cy={c.hy - 30} r={9} fill={HEX} opacity={0.6 + 0.3 * Math.sin((c.t ?? 0) * 8)} />,
});
/** Zombie Strange: grey-green skin, tattered dark cape */
export const ZOMBIE: Look = {
  ...strangeVar("#3A4038", "#3A2A2A", "#4A3434"), skin: "#9AB09A", hand: "#9AB09A", eyeColor: "#E8F0D0",
  headTop: (c) => (
    <>
      <path d={`M${c.hx - 40},${c.hy - 30} l14,8 M${c.hx + 30},${c.hy + 30} l12,-10 l4,12`} stroke="#5A6A5A" strokeWidth={4} fill="none" />
      <MouthShape c={c} />
    </>
  ),
};
/** our Strange with the third eye */
export const STRANGE_EYE: Look = {
  ...STRANGE,
  headTop: (c) => (
    <>
      {STRANGE.headTop?.(c)}
      {third(c, 0.4 + 0.6 * Math.abs(Math.sin((c.t ?? 0) * 1.3)) ** 0.2)}
    </>
  ),
};
/** Strange in a tux (wedding) */
export const STRANGE_TUX: Look = {
  ...STRANGE, body: "#22222A", arm: "#22222A", fore: "#22222A", back: undefined,
  torso: (c) => (
    <>
      <path d={`M-14,${c.tTop} L0,${c.tTop + 44} L14,${c.tTop} Z`} fill="#F4F2EC" {...ol4} />
      <path d={`M-10,${c.tTop + 6} l10,6 l10,-6 l0,10 l-10,-6 l-10,6 Z`} fill={INK} />
    </>
  ),
};

/* ── Wong: bald, orange-brown robes, big ── */
export const WONG: Look = {
  skin: SK.tan, body: "#C8742A", arm: "#C8742A", fore: "#8A4A22", hand: SK.tan, leg: "#6A3A1E", boot: "#3A2414",
  brow: "#1E1612", bulk: 1.3,
  headClip: (c) => <ellipse cx={c.hx - 20} cy={c.hy - c.ry + 26} rx={22} ry={10} fill="rgba(255,255,255,0.35)" />,
  torso: (c) => (
    <>
      <path d={`M-24,${c.tTop} L18,${c.tBot - 2}`} stroke="#8A4A22" strokeWidth={14} />
      {belt(c, "#6A3A1E")}
    </>
  ),
};

/* ── Christine (bride): wedding dress, light-brown hair ── */
export const CHRISTINE: Look = {
  skin: SK.fair, body: "#FAF6EE", arm: SK.fair, fore: SK.fair, hand: SK.fair, leg: "#FAF6EE", boot: "#FAF6EE",
  brow: "#7A5A3A",
  headBack: (c) => longHair(c, "#9A6A42", 80),
  headClip: (c) => (
    <>
      {hairCap(c, "#9A6A42", -12)}
      {[-30, -10, 10, 30].map((k) => <circle key={k} cx={c.hx + k} cy={c.hy - c.ry + 2} r={7} fill="#F8F2E6" stroke={INK} strokeWidth={2} />)}
    </>
  ),
  back: (c) => <path d={`M${-c.tw / 2},${c.tTop + 30} L${-c.tw / 2 - 50},${c.tBot + 140} L${c.tw / 2 + 50},${c.tBot + 140} L${c.tw / 2},${c.tTop + 30} Z`} fill="#FAF6EE" {...ol} />,
};

/* ── Wanda: home (sweater) and Scarlet Witch (crown) ── */
const crown = (c: Ctx, glow = 0) => (
  <g>
    {glow > 0 && <ellipse cx={c.hx} cy={c.hy - c.ry + 4} rx={70} ry={30} fill={HEX} opacity={0.35 * glow} />}
    <path d={`M${c.hx - 52},${c.hy - c.ry + 14} L${c.hx - 30},${c.hy - c.ry - 30} L${c.hx - 12},${c.hy - c.ry + 4} L${c.hx},${c.hy - c.ry - 44} L${c.hx + 12},${c.hy - c.ry + 4} L${c.hx + 30},${c.hy - c.ry - 30} L${c.hx + 52},${c.hy - c.ry + 22} Z`} fill="#B0182E" {...ol4} />
  </g>
);
export const SCARLET: Look = {
  ...WANDA, body: "#9A1228", arm: "#9A1228", fore: "#6A0A1A", eyeColor: HEX,
  headClip: (c) => hairCap(c, "#8E3426", -10),
  headTop: (c) => crown(c, 0.6 + 0.4 * Math.sin((c.t ?? 0) * 5)),
  back: (c) => <path d={`M${-c.tw / 2 - 4},${c.tTop + 4} Q${-c.tw / 2 - 40},${c.tBot + 50} ${-c.tw / 2 - 30},${c.tBot + 80} L${c.tw / 2 + 30},${c.tBot + 80} Q${c.tw / 2 + 40},${c.tBot + 50} ${c.tw / 2 + 4},${c.tTop + 4} Z`} fill="#7A0E1E" {...ol} />,
};
export const WANDA_HOME: Look = {
  ...WANDA, body: "#D8C2A0", arm: "#D8C2A0", fore: "#D8C2A0", leg: "#3A3A48", back: undefined,
  torso: (c) => <path d={`M-20,${c.tTop + 26} l40,0 M-20,${c.tTop + 44} l40,0`} stroke="#BAA27E" strokeWidth={5} />,
};

/* ── Billy & Tommy (small) ── */
const kid = (shirt: string, hair: string): Look => ({
  skin: SK.fair, body: shirt, arm: shirt, fore: shirt, hand: SK.fair, leg: "#3A4A6A", boot: "#2A2A30", brow: hair, scale: 0.68,
  headClip: (c) => hairCap(c, hair, -16),
});
export const BILLY = kid("#C8303A", "#2A211C");
export const TOMMY = kid("#3E8A5A", "#C8C8C8");

/* ── the Illuminati ── */
export const PROFX: Look = {
  skin: SK.light, body: "#2A3A5A", arm: "#2A3A5A", fore: "#2A3A5A", hand: SK.light, leg: "#2A3A5A", boot: "#1A1A22",
  brow: "#8A8A8A",
  back: (c) => (
    <g>
      <rect x={-70} y={c.tBot - 30} width={140} height={34} rx={14} fill="#F2C040" {...ol4} />
      <rect x={-64} y={c.tBot - 120} width={20} height={100} rx={8} fill="#F2C040" {...ol4} />
      <rect x={44} y={c.tBot - 120} width={20} height={100} rx={8} fill="#F2C040" {...ol4} />
    </g>
  ),
  headClip: (c) => <ellipse cx={c.hx - 22} cy={c.hy - c.ry + 26} rx={22} ry={10} fill="rgba(255,255,255,0.45)" />,
  torso: (c) => <path d={`M-14,${c.tTop} L0,${c.tTop + 34} L14,${c.tTop}`} fill="#F2F2F2" stroke={INK} strokeWidth={3} />,
};
export const CARTER: Look = {
  skin: SK.fair, body: "#2D3F8E", arm: "#2D3F8E", fore: "#C8303A", hand: "#C8303A", leg: "#2D3F8E", shin: "#C8303A", boot: "#C8303A",
  brow: "#5A3A28",
  headBack: (c) => <path d={`M${c.hx - c.rx - 8},${c.hy} Q${c.hx - c.rx - 16},${c.hy + 60} ${c.hx - c.rx + 14},${c.hy + 70} L${c.hx + c.rx - 14},${c.hy + 70} Q${c.hx + c.rx + 16},${c.hy + 60} ${c.hx + c.rx + 8},${c.hy} Z`} fill="#5A3A28" {...ol} />,
  headClip: (c) => hairCap(c, "#5A3A28", -10),
  torso: (c) => (
    <>
      <path d={`M${-c.tw / 2 + 4},${c.tTop + 4} L${c.tw / 2 - 4},${c.tBot - 4} M${c.tw / 2 - 4},${c.tTop + 4} L${-c.tw / 2 + 4},${c.tBot - 4}`} stroke="#F2F2F2" strokeWidth={10} />
      <path d={`M${-c.tw / 2 + 4},${c.tTop + 4} L${c.tw / 2 - 4},${c.tBot - 4} M${c.tw / 2 - 4},${c.tTop + 4} L${-c.tw / 2 + 4},${c.tBot - 4}`} stroke="#C8303A" strokeWidth={4} />
    </>
  ),
};
export const RAMBEAU: Look = {
  ...CMARVEL, skin: SK.dark, brow: "#1A1210", headBack: undefined,
  headClip: (c) => hairCap(c, "#1A1210", -18),
};
export const BOLT: Look = {
  skin: SK.light, body: "#1E2440", arm: "#1E2440", fore: "#1E2440", hand: "#1E2440", leg: "#1E2440", boot: "#14182C",
  brow: "#1A1A22",
  headClip: (c) => hairCap(c, "#1E2440", 4),
  headTop: (c) => (
    <>
      <path d={`M${c.hx - 26},${c.hy - c.ry + 8} L${c.hx - 26},${c.hy - c.ry - 34} M${c.hx + 26},${c.hy - c.ry + 8} L${c.hx + 26},${c.hy - c.ry - 34} M${c.hx - 26},${c.hy - c.ry + 8} Q${c.hx},${c.hy - c.ry + 30} ${c.hx + 26},${c.hy - c.ry + 8}`} stroke="#B8C0D0" strokeWidth={9} fill="none" strokeLinecap="round" />
    </>
  ),
  torso: (c) => <path d={`M-20,${c.tTop + 10} L0,${c.tTop + 40} L20,${c.tTop + 10}`} stroke="#B8C0D0" strokeWidth={6} fill="none" />,
};
export const REED: Look = {
  skin: SK.light, body: "#2E5CB8", arm: "#2E5CB8", fore: "#2E5CB8", hand: "#1A1A22", leg: "#2E5CB8", boot: "#1A1A22",
  brow: "#3A2A1E",
  headClip: (c) => (
    <>
      {hairCap(c, "#3A2A1E", -14)}
      {[-1, 1].map((s) => <rect key={s} x={c.hx + s * (c.rx - 8) - 6} y={c.hy - 30} width={12} height={34} rx={5} fill="#D8D8D8" />)}
    </>
  ),
  torso: (c) => (
    <>
      <circle cx={0} cy={c.tTop + 26} r={16} fill="#F2F2F2" {...ol4} />
      <text x={0} y={c.tTop + 36} fontFamily="Bebas Neue" fontSize={28} textAnchor="middle" fill="#2E5CB8">4</text>
      {belt(c, "#1A1A22")}
    </>
  ),
};

/* ── Clea: violet hooded cape, dark red hair ── */
export const CLEA: Look = {
  skin: SK.fair, body: "#4A2A6A", arm: "#4A2A6A", fore: "#2A1A3A", hand: SK.fair, leg: "#2A1A3A", boot: "#1A1024",
  brow: "#5A1A1E",
  headBack: (c) => longHair(c, "#5A1A1E", 90),
  headClip: (c) => hairCap(c, "#5A1A1E", -10),
  back: (c) => cape(c, "#6A3A9A", "#7A4AAA"),
  torso: (c) => belt(c, "#2A1A3A", GOLD),
};

/* ── props ──────────────────────────────────────────────────────────── */
/** the Darkhold: black book, red runes, red aura */
export const Darkhold: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number; rot?: number }> = ({ x, y, s = 1, t, glow = 1, rot = -8 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <ellipse rx={90} ry={70} fill={HEX} opacity={0.22 * glow * (0.8 + 0.2 * Math.sin(t * 6))} />
    <rect x={-46} y={-58} width={92} height={116} rx={8} fill="#1E1418" {...ol} />
    <rect x={-46} y={-58} width={14} height={116} fill="#3A2A2E" />
    <path d="M-14,-30 l24,0 l-12,22 Z M-2,4 l0,30 M-16,18 l28,0" stroke={HEX} strokeWidth={4} fill="none" opacity={0.6 + 0.4 * glow} />
  </g>
);
export const darkholdHeld: HeldProp = ({ x, y, t }) => <Darkhold x={x} y={y - 20} s={0.5} t={t} />;
/** the Book of Vishanti: white-gold, golden glow */
export const Vishanti: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number; dust?: number }> = ({ x, y, s = 1, t, glow = 1, dust = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - dust}>
    <circle r={110} fill="#FFE29A" opacity={0.3 * glow * (0.8 + 0.2 * Math.sin(t * 4))} />
    <rect x={-50} y={-60} width={100} height={120} rx={8} fill="#F6EED8" {...ol} />
    <circle r={26} fill="none" stroke={GOLD} strokeWidth={6} />
    <path d="M0,-26 L0,26 M-26,0 L26,0" stroke={GOLD} strokeWidth={4} />
    {dust > 0 && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-60 + (i * 37) % 120 + dust * 80} cy={-60 + (i * 53) % 120 - dust * 60} r={5} fill="#E8DCC0" />)}
  </g>
);
/** America's star portal */
export const StarPortal: React.FC<{ x: number; y: number; r: number; t: number; open?: number }> = ({ x, y, r, t, open = 1 }) => {
  if (open <= 0.01) return null;
  const R = r * open;
  const pts = (k: number) => Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2 + t * 0.6;
    const rr = (i % 2 ? 0.48 : 1) * R * k;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <g>
      <polygon points={pts(1.25)} fill={STAR} opacity={0.25} />
      <polygon points={pts(1)} fill="#0E1E3A" stroke="#BFF0FF" strokeWidth={8} strokeLinejoin="round" />
      <polygon points={pts(0.6)} fill="none" stroke={STAR} strokeWidth={5} opacity={0.8} strokeLinejoin="round" />
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x + Math.cos(i + t * 2) * R * 0.3} cy={y + Math.sin(i * 1.7 + t * 2) * R * 0.3} r={3} fill="#fff" />)}
    </g>
  );
};
/** Gargantos-style one-eyed tentacle giant (our own design) */
export const Gargantos: React.FC<{ x: number; y: number; s?: number; t: number; hurt?: number; swipe?: number }> = ({ x, y, s = 1, t, hurt = 0, swipe = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-3, -2, -1, 1, 2, 3].map((k) => {
      const sw = Math.sin(t * 2 + k) * 30 + (k > 0 ? swipe * 160 : 0);
      return <path key={k} d={`M${k * 40},120 Q${k * 110 + sw},260 ${k * 150 + sw * 1.4},${380 - Math.abs(k) * 20}`} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" />;
    })}
    {[-3, -2, -1, 1, 2, 3].map((k) => {
      const sw = Math.sin(t * 2 + k) * 30 + (k > 0 ? swipe * 160 : 0);
      return <path key={`i${k}`} d={`M${k * 40},120 Q${k * 110 + sw},260 ${k * 150 + sw * 1.4},${380 - Math.abs(k) * 20}`} stroke="#3E8A6A" strokeWidth={38} fill="none" strokeLinecap="round" />;
    })}
    <ellipse cx={0} cy={0} rx={220} ry={190} fill="#4E9A7A" {...ol} />
    {[-120, -40, 60, 140].map((k, i) => <circle key={i} cx={k} cy={-110 + (i % 2) * 40} r={16} fill="#3E8A6A" />)}
    <ellipse cx={0} cy={10} rx={110} ry={hurt > 0.5 ? 14 : 90} fill="#F8F4E8" stroke={INK} strokeWidth={7} />
    {hurt <= 0.5 && <circle cx={Math.sin(t * 1.5) * 30} cy={14} r={44} fill="#E8A02A" stroke={INK} strokeWidth={5} />}
    {hurt <= 0.5 && <ellipse cx={Math.sin(t * 1.5) * 30} cy={14} rx={12} ry={36} fill={INK} />}
    <path d={`M-90,120 Q0,${150 + 20 * Math.sin(t * 6)} 90,120`} stroke={INK} strokeWidth={8} fill="none" />
  </g>
);
/** the dream-sequence demon: purple tentacle cloud with many eyes */
export const Demon: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI + (i / 6) * Math.PI;
      const sw = Math.sin(t * 3 + i) * 30;
      return <path key={i} d={`M0,0 Q${Math.cos(a) * 160 + sw},${Math.sin(a) * 120 + 80} ${Math.cos(a) * 280},${Math.sin(a) * 60 + 260 + sw}`} stroke="#4A1E6A" strokeWidth={30} fill="none" strokeLinecap="round" />;
    })}
    <ellipse rx={150} ry={110} fill="#5A2A7A" {...ol} />
    {[[-60, -20], [20, -40], [70, 10], [-10, 30]].map(([ex, ey], i) => (
      <g key={i} transform={`translate(${ex} ${ey})`}>
        <ellipse rx={18} ry={14} fill="#F2E040" stroke={INK} strokeWidth={4} />
        <ellipse rx={4} ry={11} fill={INK} />
      </g>
    ))}
  </g>
);
/** a hex blast (red) from a hand */
export const hexHand: HeldProp = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={30 + 6 * Math.sin(t * 20)} fill={HEX} opacity={0.35} />
    <circle r={16} fill="#FF8A9A" opacity={0.8} />
  </g>
);
export const starHand: HeldProp = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={26 + 5 * Math.sin(t * 16)} fill={STAR} opacity={0.4} />
    <circle r={12} fill="#E8FAFF" />
  </g>
);
export const shieldHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 6})`}>
    <circle r={40} fill="#2D3F8E" {...ol4} />
    <path d="M-40,0 L40,0 M0,-40 L0,40" stroke="#F2F2F2" strokeWidth={14} />
    <path d="M-40,0 L40,0 M0,-40 L0,40" stroke="#C8303A" strokeWidth={7} />
    <circle r={40} fill="none" stroke={INK} strokeWidth={5} />
  </g>
);
export const forkHeld: HeldProp = ({ x, y }) => <path d={`M${x},${y} l0,-40 M${x - 12},${y - 40} l0,-30 M${x + 12},${y - 40} l0,-30 M${x - 12},${y - 40} q12,12 24,0`} stroke="#B8C0D0" strokeWidth={7} fill="none" strokeLinecap="round" />;
export const daggerHeld: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-30)`}>
    <rect x={-5} y={-8} width={10} height={20} fill="#4A2A6A" {...ol4} />
    <path d="M-8,-8 L0,-60 L8,-8 Z" fill="#C8B8F2" {...ol4} />
  </g>
);
export { ol, ol4 };
