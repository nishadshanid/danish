import React from "react";
import { resolvePose, type PoseLike } from "../chibi/rig";

/* Toon puppet: the adult-proportion rig for the talky comedy scenes (about 5.5 heads tall, the chibi rig is 2).
   Tapered limbs, hands with fingers, neck, shaped jaw, lidded eyes, talking mouth, two-tone shading, ink outline.
   Origin = between the feet; the rig is ≈575 units tall at s = 1. Pose angles follow ../chibi/rig.ts. */

export const INK = "#1B1824";
const OUT = 7;
/** fixed skeleton measures (rig units, y up is negative) */
export const G = { HY: -522, RX: 44, RY: 52, SH: -440, HIP: -262, UA: 100, FA: 96, TH: 131, SN: 131 };

export type TEyes = "normal" | "squint" | "wide" | "closed" | "happy" | "angry" | "sad" | "bored";
export type TBrow = "auto" | "flat" | "up" | "down" | "skeptic" | "sad";
export type TMouth = "smile" | "flat" | "frown" | "smirk" | "open" | "grin" | "o" | "teeth" | "whistle";
export type Hand = "open" | "relax" | "fist" | "point" | "thumb";

export type TCtx = {
  sw: number; ww: number; hw: number;
  t: number; uid: string; eyes: TEyes; lookX: number; blink: number;
  flags: Record<string, number>;
};

export type ToonLook = {
  skin: string;
  body: string;
  arm: string; fore?: string; hand: string;
  armL?: string; foreL?: string; handL?: string; // screen-left arm override
  leg: string; shin?: string; boot: string;
  belt?: string; cuff?: string; cuffL?: string;
  sw?: number; ww?: number; hw?: number; // shoulder / waist / hip half-widths
  limb?: number; scale?: number;
  jaw?: number; // chin half-width: 12 narrow, 18 normal, 26 square
  age?: boolean; // wrinkles
  fem?: boolean; // lashes + lips
  lip?: string;
  headFill?: string;
  helmet?: boolean; // no human face; `face` draws it
  eyeColor?: string; brow?: string;
  back?: (c: TCtx) => React.ReactNode; // behind everything (capes, wings)
  skirt?: (c: TCtx) => React.ReactNode; // over the legs, under the torso
  headBack?: (c: TCtx) => React.ReactNode; // hair behind the neck / shoulders
  torso?: (c: TCtx) => React.ReactNode; // clipped to the torso
  over?: (c: TCtx) => React.ReactNode; // over the torso, under the head
  faceUnder?: (c: TCtx) => React.ReactNode; // clipped to the head, under the features (beards)
  face?: (c: TCtx) => React.ReactNode; // replaces the features (masks)
  headTop?: (c: TCtx) => React.ReactNode; // hair, helmets, glasses
};

export type ToonHeld = (p: { x: number; y: number; ang: number; side: -1 | 1; t: number }) => React.ReactNode;

export type ToonProps = {
  look: ToonLook;
  pose?: PoseLike;
  eyes?: TEyes; brow?: TBrow; mouth?: TMouth;
  talk?: boolean;
  lookX?: number; // −1 … 1: gaze + small head turn
  t: number;
  handL?: Hand; handR?: Hand;
  hold?: { l?: ToonHeld; r?: ToonHeld };
  walk?: number; // walk-cycle speed (0 = standing)
  flags?: Record<string, number>;
  uid?: string;
};

type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

export const shade = (hex: string, k = 0.78) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const limbPts = (x0: number, y0: number, side: -1 | 1, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + side * Math.sin(rad(a1)) * l1;
  const y1 = y0 + Math.cos(rad(a1)) * l1;
  const a = a1 + a2;
  return { x1, y1, x2: x1 + side * Math.sin(rad(a)) * l2, y2: y1 + Math.cos(rad(a)) * l2, end: a };
};

const quad = (a: Pt, b: Pt, wa: number, wb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  return `M${a[0] + (nx * wa) / 2},${a[1] + (ny * wa) / 2} L${b[0] + (nx * wb) / 2},${b[1] + (ny * wb) / 2} L${b[0] - (nx * wb) / 2},${b[1] - (ny * wb) / 2} L${a[0] - (nx * wa) / 2},${a[1] - (ny * wa) / 2} Z`;
};
const ShadeLine: React.FC<{ a: Pt; b: Pt; wa: number; wb: number; c: string }> = ({ a, b, wa, wb, c }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L;
  if (Math.abs(nx) > 0.3 ? nx < 0 : ny < 0) { nx = -nx; ny = -ny; }
  return <line x1={a[0] + nx * wa * 0.27} y1={a[1] + ny * wa * 0.27} x2={b[0] + nx * wb * 0.27} y2={b[1] + ny * wb * 0.27} stroke={shade(c)} strokeWidth={Math.min(wa, wb) * 0.32} strokeLinecap="round" />;
};

/** two tapered segments drawn as one outlined limb */
const Limb2: React.FC<{ p0: Pt; p1: Pt; p2: Pt; w0: number; w1: number; w2: number; c1: string; c2: string }> = ({ p0, p1, p2, w0, w1, w2, c1, c2 }) => (
  <>
    <path d={quad(p0, p1, w0 + OUT, w1 + OUT)} fill={INK} />
    <path d={quad(p1, p2, w1 + OUT, w2 + OUT)} fill={INK} />
    <circle cx={p0[0]} cy={p0[1]} r={(w0 + OUT) / 2} fill={INK} />
    <circle cx={p1[0]} cy={p1[1]} r={(w1 + OUT) / 2} fill={INK} />
    <circle cx={p2[0]} cy={p2[1]} r={(w2 + OUT) / 2} fill={INK} />
    <path d={quad(p0, p1, w0, w1)} fill={c1} />
    <circle cx={p0[0]} cy={p0[1]} r={w0 / 2} fill={c1} />
    <circle cx={p1[0]} cy={p1[1]} r={w1 / 2} fill={c1} />
    <ShadeLine a={p0} b={p1} wa={w0} wb={w1} c={c1} />
    <path d={quad(p1, p2, w1, w2)} fill={c2} />
    <circle cx={p2[0]} cy={p2[1]} r={w2 / 2} fill={c2} />
    <ShadeLine a={p1} b={p2} wa={w1} wb={w2} c={c2} />
  </>
);

const HandArt: React.FC<{ x: number; y: number; ang: number; side: -1 | 1; kind: Hand; c: string; k: number }> = ({ x, y, ang, side, kind, c, k }) => {
  const o = { fill: c, stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const };
  const dark = shade(c, 0.7);
  let art: React.ReactNode;
  if (kind === "open") {
    art = (
      <>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-14 + i * 7.2} y={14} width={6.6} height={i === 0 || i === 3 ? 15 : 19} rx={3.3} {...o} />)}
        <rect x={side * 11 - 4} y={2} width={8} height={18} rx={4} transform={`rotate(${-side * 38} ${side * 11} 4)`} {...o} />
        <rect x={-15} y={-5} width={30} height={24} rx={9} {...o} />
      </>
    );
  } else if (kind === "relax") {
    art = (
      <>
        <rect x={side * 9 - 4} y={2} width={8} height={17} rx={4} transform={`rotate(${-side * 24} ${side * 9} 4)`} {...o} />
        <path d="M-13,-4 Q-16,22 -6,30 Q4,34 11,26 Q16,12 13,-4 Z" {...o} />
        <path d="M-4,18 L-3,28 M3,18 L4,27" stroke={dark} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      </>
    );
  } else {
    art = (
      <>
        {kind === "point" && <rect x={-side * 9 - 4} y={14} width={8.4} height={30} rx={4.2} {...o} />}
        {kind === "thumb" && <rect x={side > 0 ? 8 : -30} y={-4} width={22} height={10} rx={5} {...o} />}
        <rect x={-15} y={-5} width={30} height={29} rx={11} {...o} />
        <path d="M-7,15 L-7,22 M0,16 L0,23 M7,15 L7,22" stroke={dark} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      </>
    );
  }
  return <g transform={`translate(${x} ${y}) rotate(${-side * ang}) scale(${k})`}>{art}</g>;
};

const Shoe: React.FC<{ x: number; y: number; side: -1 | 1; c: string; k: number }> = ({ x, y, side, c, k }) => (
  <g transform={`translate(${x} ${y}) scale(${side * k} ${k})`}>
    <path d="M-15,-8 Q-18,13 -8,13 L30,13 Q36,4 18,-3 Q8,-7 6,-14 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-15,8 L32,8" stroke={shade(c, 0.6)} strokeWidth={3.4} />
  </g>
);

const MouthArt: React.FC<{ kind: TMouth | "t0" | "t1" | "t2" | "t3"; x: number; y: number; lip?: string }> = ({ kind, x, y, lip }) => {
  const s = { stroke: lip ?? INK, strokeWidth: lip ? 4.6 : 3.6, fill: "none", strokeLinecap: "round" as const };
  const cave = (rx: number, ry: number, teeth = true) => (
    <>
      <ellipse cx={x} cy={y + 1} rx={rx} ry={ry} fill="#4A1826" stroke={lip ?? INK} strokeWidth={3.4} />
      {teeth && ry > 4 && <path d={`M${x - rx * 0.7},${y - ry * 0.55} Q${x},${y - ry * 0.2} ${x + rx * 0.7},${y - ry * 0.55} Q${x},${y - ry * 1.05} ${x - rx * 0.7},${y - ry * 0.55} Z`} fill="#fff" />}
      {ry > 5 && <ellipse cx={x} cy={y + ry * 0.55} rx={rx * 0.5} ry={ry * 0.32} fill="#D8667A" />}
    </>
  );
  switch (kind) {
    case "smile": return <path d={`M${x - 13},${y - 2} Q${x},${y + 8} ${x + 13},${y - 2}`} {...s} />;
    case "frown": return <path d={`M${x - 12},${y + 4} Q${x},${y - 5} ${x + 12},${y + 4}`} {...s} />;
    case "smirk": return <path d={`M${x - 11},${y + 2} Q${x + 2},${y + 5} ${x + 14},${y - 5}`} {...s} />;
    case "open": return cave(10, 8);
    case "o": case "t3": return cave(5.5, 6.5, false);
    case "whistle": return <ellipse cx={x + 3} cy={y} rx={4} ry={4.6} fill="#4A1826" stroke={lip ?? INK} strokeWidth={3.4} />;
    case "grin": return (
      <>
        <path d={`M${x - 15},${y - 4} Q${x},${y + 14} ${x + 15},${y - 4} Z`} fill="#fff" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        <path d={`M${x - 11},${y + 2} L${x + 11},${y + 2}`} stroke={INK} strokeWidth={1.6} opacity={0.5} />
      </>
    );
    case "teeth": return (
      <>
        <rect x={x - 13} y={y - 5} width={26} height={11} rx={4} fill="#fff" stroke={INK} strokeWidth={3.4} />
        <path d={`M${x - 13},${y} L${x + 13},${y} M${x - 5},${y - 5} L${x - 5},${y + 6} M${x + 5},${y - 5} L${x + 5},${y + 6}`} stroke={INK} strokeWidth={1.6} opacity={0.6} />
      </>
    );
    case "t1": return cave(7, 3.6, false);
    case "t2": return cave(9.5, 8.5);
    case "t0": return <path d={`M${x - 9},${y} Q${x},${y + 3} ${x + 9},${y}`} {...s} />;
    default: return <path d={`M${x - 11},${y} L${x + 11},${y}`} {...s} />;
  }
};
const TALK = ["t0", "t2", "t1", "t3", "t1", "t2", "t0", "t1", "t2", "t3"] as const;

export const ToonPuppet: React.FC<ToonProps> = ({ look, pose = "stand", eyes = "normal", brow = "auto", mouth = "flat", talk, lookX = 0, t, handL = "relax", handR = "relax", hold, walk = 0, flags = {}, uid = "p" }) => {
  const P = resolvePose(pose);
  const { HY, RX, RY, SH, HIP } = G;
  const sw = look.sw ?? 64, ww = look.ww ?? 46, hw = look.hw ?? 48, lk = look.limb ?? 1;
  const seed = [...uid].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 17;
  const blink = (t + seed * 0.37) % 3.7 < 0.13 ? 1 : 0;
  const br = Math.sin(t * 2 + seed);
  const ph = t * Math.PI * 2 * 1.7 * walk;
  const ws = walk ? Math.sin(ph) : 0;
  const dy = P.dy * 1.8 - (walk ? 7 * Math.abs(Math.cos(ph)) : 0);
  const lean = P.lean + ws * 1.6;
  const c: TCtx = { sw, ww, hw, t, uid, eyes, lookX, blink, flags };

  const hipY = HIP + 12 + dy;
  const liftL = 1 - 0.17 * Math.max(0, ws), liftR = 1 - 0.17 * Math.max(0, -ws);
  const LL = limbPts(-hw * 0.5, hipY, -1, P.ll, G.TH * liftL, P.lk, G.SN * liftL);
  const RL = limbPts(hw * 0.5, hipY, 1, P.rl, G.TH * liftR, P.rk, G.SN * liftR);
  const AL = limbPts(-(sw - 9), SH + 12, -1, P.la + ws * 13, G.UA, P.le - Math.abs(ws) * 8, G.FA);
  const AR = limbPts(sw - 9, SH + 12, 1, P.ra - ws * 13, G.UA, P.re - Math.abs(ws) * 8, G.FA);
  const bodyT = `translate(0 ${dy + br * 0.8}) rotate(${lean} 0 ${HIP})`;
  const headT = `translate(0 ${br * 0.7}) rotate(${P.ht + lookX * 1.5} 0 ${SH - 6})`;
  const mid = (SH + HIP) / 2 + 22;
  const torsoD = `M${-sw},${SH + 16} Q${-sw},${SH - 6} ${-sw + 24},${SH - 10} L-13,${SH - 18} L13,${SH - 18} L${sw - 24},${SH - 10} Q${sw},${SH - 6} ${sw},${SH + 16} L${ww},${mid} L${hw},${HIP + 14} Q0,${HIP + 36} ${-hw},${HIP + 14} L${-ww},${mid} Z`;
  const jw = look.jaw ?? 18;
  const headD = `M${-RX},${HY - 8} C${-RX},${HY - 67} ${RX},${HY - 67} ${RX},${HY - 8} L${RX - 3},${HY + 18} Q${RX - 6},${HY + RY - 10} ${jw},${HY + RY} Q0,${HY + RY + 6} ${-jw},${HY + RY} Q${-RX + 6},${HY + RY - 10} ${-RX + 3},${HY + 18} Z`;
  const skin = look.headFill ?? look.skin;

  /* ── face ── */
  const fx = lookX * 6;
  const ey = HY + 2;
  const eyeRy = { normal: 7, squint: 3.4, wide: 9.6, closed: 0, happy: 0, angry: 5.6, sad: 6.4, bored: 4.4 }[eyes];
  const browKind = brow !== "auto" ? brow : eyes === "angry" ? "down" : eyes === "squint" ? "skeptic" : eyes === "wide" ? "up" : eyes === "sad" ? "sad" : "flat";
  const browCol = look.brow ?? INK;
  const eye = (s: -1 | 1) => {
    const x = s * 17 + fx;
    if (eyes === "closed" || blink) return <path key={s} d={`M${x - 9},${ey + 1} Q${x},${ey + 5} ${x + 9},${ey + 1}`} stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />;
    if (eyes === "happy") return <path key={s} d={`M${x - 9},${ey + 3} Q${x},${ey - 7} ${x + 9},${ey + 3}`} stroke={INK} strokeWidth={3.8} fill="none" strokeLinecap="round" />;
    const id = `${uid}-e${s}`;
    return (
      <g key={s}>
        <clipPath id={id}><ellipse cx={x} cy={ey} rx={9.5} ry={eyeRy} /></clipPath>
        <ellipse cx={x} cy={ey} rx={9.5} ry={eyeRy} fill="#fff" />
        <g clipPath={`url(#${id})`}>
          <circle cx={x + lookX * 4} cy={ey + (eyes === "bored" ? 1.5 : 0)} r={5} fill={look.eyeColor ?? "#4A3423"} />
          <circle cx={x + lookX * 4} cy={ey + (eyes === "bored" ? 1.5 : 0)} r={2.4} fill={INK} />
          <circle cx={x + lookX * 4 + 1.8} cy={ey - 2} r={1.3} fill="#fff" />
        </g>
        <path d={`M${x - 10.5},${ey - eyeRy * 0.35} Q${x},${ey - eyeRy - 3.5} ${x + 10.5},${ey - eyeRy * 0.35}`} stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />
        {(eyes === "squint" || eyes === "bored") && <path d={`M${x - 9},${ey + eyeRy * 0.6} Q${x},${ey + eyeRy + 2} ${x + 9},${ey + eyeRy * 0.6}`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />}
        {look.fem && <path d={`M${x + s * 9.5},${ey - 3} L${x + s * 15},${ey - 8} M${x + s * 8},${ey - 5} L${x + s * 11},${ey - 11}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />}
      </g>
    );
  };
  const browEl = (s: -1 | 1) => {
    const base = HY - 13 - (eyes === "wide" ? 4 : 0) + (eyes === "squint" || eyes === "bored" ? 3 : 0);
    let yi = 0, yo = 0;
    if (browKind === "up") { yi = -5; yo = -4; }
    else if (browKind === "down") { yi = 6; yo = -2; }
    else if (browKind === "sad") { yi = -5; yo = 3; }
    else if (browKind === "skeptic") { if (s < 0) { yi = 5; yo = -1; } else { yi = -6; yo = -7; } }
    const xi = s * 7 + fx, xo = s * 28 + fx;
    return <path key={s} d={`M${xi},${base + yi} Q${(xi + xo) / 2},${base + (yi + yo) / 2 - 3} ${xo},${base + yo}`} stroke={browCol} strokeWidth={look.fem ? 3.6 : 5.6} fill="none" strokeLinecap="round" />;
  };
  const mKind = talk ? TALK[Math.floor(t * 10 + seed) % TALK.length] : mouth;
  const wr = shade(look.skin, 0.72);

  const handCol = (s: -1 | 1) => (s < 0 ? look.handL ?? look.hand : look.hand);
  const arm = (s: -1 | 1, A: ReturnType<typeof limbPts>, kind: Hand) => {
    const x0 = s * (sw - 9), y0 = SH + 12;
    const c1 = s < 0 ? look.armL ?? look.arm : look.arm;
    const c2 = s < 0 ? look.foreL ?? look.fore ?? c1 : look.fore ?? c1;
    const cuff = s < 0 ? look.cuffL ?? look.cuff : look.cuff;
    const held = s < 0 ? hold?.l : hold?.r;
    const ux = (A.x2 - A.x1) / G.FA, uy = (A.y2 - A.y1) / G.FA;
    return (
      <g key={s}>
        <Limb2 p0={[x0, y0]} p1={[A.x1, A.y1]} p2={[A.x2, A.y2]} w0={32 * lk} w1={26 * lk} w2={21 * lk} c1={c1} c2={c2} />
        {cuff && <line x1={A.x2 - ux * 8 - uy * 11 * lk} y1={A.y2 - uy * 8 + ux * 11 * lk} x2={A.x2 - ux * 8 + uy * 11 * lk} y2={A.y2 - uy * 8 - ux * 11 * lk} stroke={cuff} strokeWidth={8} />}
        <HandArt x={A.x2 + ux * 4} y={A.y2 + uy * 4} ang={A.end} side={s} kind={held ? "fist" : kind} c={handCol(s)} k={0.92 * Math.sqrt(lk)} />
        {held?.({ x: A.x2 + ux * 14, y: A.y2 + uy * 14, ang: A.end, side: s, t })}
      </g>
    );
  };

  return (
    <g>
      <g transform={bodyT}>{look.back?.(c)}</g>
      <Limb2 p0={[-hw * 0.5, hipY]} p1={[LL.x1, LL.y1]} p2={[LL.x2, LL.y2 - 10]} w0={44 * lk} w1={34 * lk} w2={25 * lk} c1={look.leg} c2={look.shin ?? look.leg} />
      <Limb2 p0={[hw * 0.5, hipY]} p1={[RL.x1, RL.y1]} p2={[RL.x2, RL.y2 - 10]} w0={44 * lk} w1={34 * lk} w2={25 * lk} c1={look.leg} c2={look.shin ?? look.leg} />
      <Shoe x={LL.x2} y={LL.y2 - 12} side={-1} c={look.boot} k={Math.sqrt(lk)} />
      <Shoe x={RL.x2} y={RL.y2 - 12} side={1} c={look.boot} k={Math.sqrt(lk)} />
      <g transform={`translate(0 ${dy})`}>{look.skirt?.(c)}</g>
      <g transform={bodyT}>
        <g transform={headT}>{look.headBack?.(c)}</g>
        {/* neck */}
        <rect x={-14} y={HY + RY - 16} width={28} height={SH - (HY + RY) + 22} fill={look.skin} stroke={INK} strokeWidth={4} />
        <rect x={-12} y={HY + RY - 6} width={24} height={14} fill={shade(look.skin, 0.74)} />
        {/* torso */}
        <clipPath id={`${uid}-t`}><path d={torsoD} /></clipPath>
        <path d={torsoD} fill={look.body} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}-t)`}>
          <path d={`M${sw * 0.42},${SH - 30} Q${sw * 0.2},${mid} ${hw * 0.5},${HIP + 40} L${sw + 20},${HIP + 40} L${sw + 20},${SH - 30} Z`} fill={shade(look.body)} />
          {look.torso?.(c)}
          {look.belt && (
            <>
              <rect x={-hw - 10} y={HIP - 10} width={hw * 2 + 20} height={15} fill={look.belt} stroke={INK} strokeWidth={3} />
              <rect x={-9} y={HIP - 12} width={18} height={19} rx={3} fill="#D9B24A" stroke={INK} strokeWidth={3} />
            </>
          )}
        </g>
        <path d={torsoD} fill="none" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        {look.over?.(c)}
        {/* head */}
        <g transform={headT}>
          {!look.helmet && [-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={s * (RX + 1)} cy={HY + 6} rx={8} ry={12} fill={look.skin} stroke={INK} strokeWidth={4} />
              <path d={`M${s * (RX + 3)},${HY + 1} Q${s * (RX - 1)},${HY + 6} ${s * (RX + 3)},${HY + 11}`} stroke={wr} strokeWidth={2.4} fill="none" />
            </g>
          ))}
          <clipPath id={`${uid}-h`}><path d={headD} /></clipPath>
          <path d={headD} fill={skin} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
          <g clipPath={`url(#${uid}-h)`}>
            <path d={`M${RX * 0.55},${HY - RY - 12} Q${RX * 0.25},${HY} ${RX * 0.42},${HY + RY + 12} L${RX + 12},${HY + RY + 12} L${RX + 12},${HY - RY - 12} Z`} fill={shade(skin, 0.84)} />
            {look.faceUnder?.(c)}
          </g>
          {look.helmet ? look.face?.(c) : (
            <>
              {look.age && (
                <path d={`M${-26 + fx},${HY + 13} Q${-17 + fx},${HY + 17} ${-8 + fx},${HY + 13} M${8 + fx},${HY + 13} Q${17 + fx},${HY + 17} ${26 + fx},${HY + 13} M${-14 + fx},${HY - 30} Q${fx},${HY - 34} ${14 + fx},${HY - 30} M${-10 + fx},${HY - 23} Q${fx},${HY - 26} ${10 + fx},${HY - 23} M${-17 + fx},${HY + 22} Q${-21 + fx},${HY + 30} ${-18 + fx},${HY + 38} M${17 + fx},${HY + 22} Q${21 + fx},${HY + 30} ${18 + fx},${HY + 38}`} stroke={wr} strokeWidth={2.4} fill="none" strokeLinecap="round" />
              )}
              {eye(-1)}{eye(1)}
              {browEl(-1)}{browEl(1)}
              <path d={`M${fx + 1},${HY + 6} Q${fx + 8},${HY + 17} ${fx + 6},${HY + 20} Q${fx + 1},${HY + 23} ${fx - 4},${HY + 20}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <MouthArt kind={mKind} x={fx * 0.8} y={HY + 34} lip={look.fem ? look.lip ?? "#B4453F" : undefined} />
            </>
          )}
          {look.headTop?.(c)}
        </g>
        {arm(-1, AL, handL)}
        {arm(1, AR, handR)}
      </g>
    </g>
  );
};
