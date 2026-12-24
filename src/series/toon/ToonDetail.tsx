import React from "react";
import { resolvePose, type PoseLike } from "../chibi/rig";
import { G, INK, shade } from "./ToonPuppet";

/* Detailed toon puppet: the v1 adult rig (same skeleton, same pose maths) redrawn with anatomy.
   Muscle-shaped limbs, structured head (lids, nose, cheekbones, jaw that drops), fingered hands, boots,
   limb bands (bracers, boot tops). Origin = between the feet; ≈600 units tall at scale 1. */

export type DEyes = "normal" | "squint" | "wide" | "closed" | "happy" | "angry" | "sad" | "bored";
export type DBrow = "auto" | "flat" | "up" | "down" | "skeptic" | "sad";
export type DMouth = "smile" | "flat" | "frown" | "smirk" | "open" | "grin" | "o" | "teeth" | "roar" | "laugh";
export type DHand = "open" | "relax" | "fist" | "point" | "thumb" | "none";

export type DCtx = { sw: number; ww: number; hw: number; t: number; uid: string; eyes: DEyes; lookX: number; jd: number; fx: number; blink: boolean; mouth: string; brow: string; flags: Record<string, number> };
/** a sleeve / strap wrapped round part of a limb segment (t = 0 at the upper joint, 1 at the lower) */
export type Band = { t0: number; t1: number; c: string; pad?: number; ribs?: number[] };

export type DLook = {
  skin: string;
  body: string;
  arm: string; fore?: string; hand: string;
  armL?: string; foreL?: string; handL?: string; // screen-left arm override
  fem?: boolean; // lashes, lips, finer brows
  noEars?: boolean;
  leg: string; shin?: string; boot: string;
  sw?: number; ww?: number; hw?: number;
  armK?: number; legK?: number; neck?: number; jaw?: number; scale?: number;
  muscle?: boolean; // bare arms: draw muscle definition
  bulk?: number; // 0 … 1 limb swell when not `muscle` (armour)
  helmet?: boolean; // masked head: no ears or human features, `face` draws them
  face?: (c: DCtx) => React.ReactNode;
  front?: (c: DCtx) => React.ReactNode; // over everything, arms included (cowls)
  eyeColor?: string; brow?: string; lip?: string;
  bands?: { arm?: Band[]; fore?: Band[]; foreL?: Band[]; thigh?: Band[]; shin?: Band[] };
  back?: (c: DCtx) => React.ReactNode;
  skirt?: (c: DCtx) => React.ReactNode;
  headBack?: (c: DCtx) => React.ReactNode;
  torso?: (c: DCtx) => React.ReactNode; // clipped to the torso
  over?: (c: DCtx) => React.ReactNode;
  faceUnder?: (c: DCtx) => React.ReactNode; // clipped to the head, under the features (beard, fade)
  tache?: (c: DCtx) => React.ReactNode; // over the mouth
  headTop?: (c: DCtx) => React.ReactNode;
};

export type DHeld = (p: { x: number; y: number; ang: number; side: -1 | 1; t: number }) => React.ReactNode;

export type ToonDProps = {
  look: DLook;
  pose?: PoseLike;
  eyes?: DEyes; brow?: DBrow; mouth?: DMouth;
  talk?: boolean;
  lookX?: number;
  t: number;
  handL?: DHand; handR?: DHand;
  hold?: { l?: DHeld; r?: DHeld };
  walk?: number;
  armLen?: { l?: number; r?: number }; // stretch an arm (1 = normal)
  flags?: Record<string, number>;
  uid?: string;
};

type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const bump = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
const O = 6; // ink outline (stroke width; half shows outside)
const f1 = (n: number) => Math.round(n * 10) / 10;
const poly = (p: Pt[], close = true) => p.map((q, i) => `${i ? "L" : "M"}${f1(q[0])},${f1(q[1])}`).join(" ") + (close ? " Z" : "");
const smoothClosed = (p: Pt[]) => {
  const n = p.length;
  const m = (i: number) => `${f1((p[i][0] + p[(i + 1) % n][0]) / 2)},${f1((p[i][1] + p[(i + 1) % n][1]) / 2)}`;
  let d = `M${m(n - 1)}`;
  for (let i = 0; i < n; i++) d += ` Q${f1(p[i][0])},${f1(p[i][1])} ${m(i)}`;
  return d + " Z";
};
const smoothOpen = (p: Pt[]) => {
  if (p.length < 3) return poly(p, false);
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const e: Pt = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
    d += ` Q${f1(p[i][0])},${f1(p[i][1])} ${f1(e[0])},${f1(e[1])}`;
  }
  return d;
};

/* ── limbs ── */
type Prof = (t: number) => [number, number]; // [outer, inner] half-widths
const PROF = {
  upper: (k: number, m = 1): Prof => (t) => [k * (lerp(17, 12, t) + m * 11 * bump(t, 0.2, 0.22) + m * 4 * bump(t, 0.66, 0.2)), k * (lerp(15, 12, t) + m * 8.5 * bump(t, 0.56, 0.2))],
  fore: (k: number, m = 1): Prof => (t) => [k * (lerp(12, 8.6, t) + m * 7.5 * bump(t, 0.24, 0.22)), k * (lerp(12, 8.6, t) + m * 4.5 * bump(t, 0.2, 0.2))],
  thigh: (k: number): Prof => (t) => [k * (lerp(22, 15.5, t) + 4.5 * bump(t, 0.35, 0.3)), k * (lerp(22, 15.5, t) + 3 * bump(t, 0.3, 0.3))],
  shin: (k: number): Prof => (t) => [k * (lerp(15.5, 10.5, t) + 5 * bump(t, 0.3, 0.22)), k * (lerp(15.5, 10.5, t) + 4 * bump(t, 0.26, 0.2))],
};
const TS = Array.from({ length: 13 }, (_, i) => i / 12);

const mkSeg = (a: Pt, b: Pt, side: -1 | 1, prof: Prof) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const ox = uy * side, oy = -ux * side; // towards the outside of the body
  const P = (t: number, u: number): Pt => {
    const [wo, wi] = prof(t);
    const w = u >= 0 ? u * wo : u * wi;
    return [a[0] + dx * t + ox * w, a[1] + dy * t + oy * w];
  };
  const sh = (Math.abs(ox) > 0.3 ? ox > 0 : oy > 0) ? 1 : -1; // shadow on the screen-right / under side
  return {
    P,
    outline: [...TS.map((t) => P(t, 1)), ...[...TS].reverse().map((t) => P(t, -1))],
    shadow: [...TS.map((t) => P(t, sh)), ...[...TS].reverse().map((t) => P(t, sh * (1 - 0.6 * Math.sin(Math.PI * t) ** 0.8)))],
    r0: Math.max(...prof(0)), r1: Math.max(...prof(1)),
  };
};
type Seg = ReturnType<typeof mkSeg>;

const BandArt: React.FC<{ seg: Seg; prof: Prof; b: Band }> = ({ seg, prof, b }) => {
  const pad = b.pad ?? 2;
  const ts = Array.from({ length: 7 }, (_, i) => lerp(b.t0, b.t1, i / 6));
  const uo = (t: number) => (prof(t)[0] + pad) / prof(t)[0], ui = (t: number) => -(prof(t)[1] + pad) / prof(t)[1];
  const pts = [...ts.map((t) => seg.P(t, uo(t))), ...[...ts].reverse().map((t) => seg.P(t, ui(t)))];
  const edge = seg.P(0.5, 1)[0] > seg.P(0.5, -1)[0] ? 1 : -1;
  const shPts = [...ts.map((t) => seg.P(t, edge > 0 ? uo(t) : ui(t))), ...[...ts].reverse().map((t) => seg.P(t, edge * 0.3))];
  return (
    <g>
      <path d={poly(pts)} fill={b.c} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d={poly(shPts)} fill={shade(b.c, 0.76)} />
      {b.ribs?.map((t, i) => <path key={i} d={poly([seg.P(t, uo(t)), seg.P(t, ui(t))], false)} stroke={shade(b.c, 0.52)} strokeWidth={2.6} />)}
      <path d={poly(pts)} fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    </g>
  );
};

type TU = [number, number][];
const DLimb: React.FC<{
  p0: Pt; p1: Pt; p2: Pt; side: -1 | 1; pa: Prof; pb: Prof; c1: string; c2: string;
  la?: TU[]; lb?: TU[]; ba?: Band[]; bb?: Band[];
}> = ({ p0, p1, p2, side, pa, pb, c1, c2, la = [], lb = [], ba = [], bb = [] }) => {
  const A = mkSeg(p0, p1, side, pa), B = mkSeg(p1, p2, side, pb);
  const ink = { fill: INK, stroke: INK, strokeWidth: O, strokeLinejoin: "round" as const };
  const line = (s: Seg, c: string) => (l: TU, i: number) => <path key={i} d={smoothOpen(l.map(([t, u]) => s.P(t, u)))} stroke={shade(c, c === c.toUpperCase() && parseInt(c.slice(1, 3), 16) < 90 ? 0.45 : 0.58)} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
  return (
    <g>
      <path d={poly(A.outline)} {...ink} />
      <path d={poly(B.outline)} {...ink} />
      <circle cx={p0[0]} cy={p0[1]} r={A.r0} {...ink} />
      <circle cx={p1[0]} cy={p1[1]} r={B.r0} {...ink} />
      <circle cx={p2[0]} cy={p2[1]} r={B.r1} {...ink} />
      <path d={poly(A.outline)} fill={c1} />
      <circle cx={p0[0]} cy={p0[1]} r={A.r0} fill={c1} />
      <circle cx={p1[0]} cy={p1[1]} r={B.r0} fill={c1} />
      <path d={poly(B.outline)} fill={c2} />
      <circle cx={p2[0]} cy={p2[1]} r={B.r1} fill={c2} />
      <path d={poly(A.shadow)} fill={shade(c1, 0.8)} />
      <path d={poly(B.shadow)} fill={shade(c2, 0.8)} />
      {la.map(line(A, c1))}
      {lb.map(line(B, c2))}
      {ba.map((b, i) => <BandArt key={i} seg={A} prof={pa} b={b} />)}
      {bb.map((b, i) => <BandArt key={i} seg={B} prof={pb} b={b} />)}
    </g>
  );
};

const limbPts = (x0: number, y0: number, side: -1 | 1, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + side * Math.sin(rad(a1)) * l1, y1 = y0 + Math.cos(rad(a1)) * l1;
  const a = a1 + a2;
  return { x1, y1, x2: x1 + side * Math.sin(rad(a)) * l2, y2: y1 + Math.cos(rad(a)) * l2, end: a };
};

/* ── hands (local: wrist at the origin, +y continues the forearm) ── */
const HandD: React.FC<{ x: number; y: number; ang: number; side: -1 | 1; kind: DHand; c: string; k: number }> = ({ x, y, ang, side, kind, c, k }) => {
  if (kind === "none") return null;
  const o = { fill: c, stroke: INK, strokeWidth: 3.4, strokeLinejoin: "round" as const };
  const dk = { stroke: shade(c, 0.6), strokeWidth: 2.4, fill: "none", strokeLinecap: "round" as const };
  const th = -side; // thumb towards the body
  let art: React.ReactNode;
  if (kind === "open") {
    art = (
      <>
        {[[-15.5, 19], [-7.4, 24], [0.7, 22], [8.6, 16]].map(([fx, len], i) => <rect key={i} x={th > 0 ? -fx - 7.4 : fx} y={18} width={7.4} height={len} rx={3.7} {...o} />)}
        <rect x={th * 13 - 4.5} y={0} width={9} height={22} rx={4.5} transform={`rotate(${-th * 42} ${th * 13} 4)`} {...o} />
        <path d="M-17,-5 Q-19,10 -17,22 Q-16,27 -10,27 L10,27 Q16,27 17,22 Q19,10 17,-5 Z" {...o} />
        <path d={`M${-th * 9},4 Q${-th * 2},12 ${th * 8},8`} {...dk} />
      </>
    );
  } else if (kind === "relax") {
    art = (
      <>
        <path d="M-15,-5 Q-19,14 -14,29 Q-9,41 2,41 Q13,39 16,26 Q19,10 15,-5 Z" {...o} />
        <path d="M-7,24 L-6,38 M1,25 L2,39 M9,23 L9,35" {...dk} />
        <path d="M-12,14 Q0,18 13,13" {...dk} />
        <rect x={th * 13 - 4.8} y={2} width={9.6} height={25} rx={4.8} transform={`rotate(${-th * 16} ${th * 13} 4)`} {...o} />
      </>
    );
  } else {
    art = (
      <>
        {kind === "point" && <rect x={th * 9 - 4.6} y={18} width={9.2} height={34} rx={4.6} {...o} />}
        {kind === "thumb" && <rect x={th > 0 ? 12 : -40} y={-2} width={28} height={11} rx={5.5} {...o} />}
        <path d="M-18,-5 Q-20,10 -18,23 Q-16,33 -6,34 L8,34 Q17,33 19,22 Q21,8 18,-5 Z" {...o} />
        <path d="M-9,21 L-9,33 M0,22 L0,34 M9,21 L9,33" {...dk} />
        <path d="M-14,19 Q-9,16 -5,19 Q0,16 5,19 Q9,16 14,19" {...dk} />
        {kind !== "thumb" && (
          <>
            <path d={`M${th * 19},2 Q${th * 21},13 ${th * 8},15 Q${-th * 3},16 ${-th * 4},10 Q${-th * 3},4 ${th * 8},4 Z`} {...o} />
            <path d={`M${-th * 1},8 L${-th * 1},12`} {...dk} />
          </>
        )}
      </>
    );
  }
  return <g transform={`translate(${x} ${y}) rotate(${-side * ang}) scale(${k})`}>{art}</g>;
};

const BootD: React.FC<{ x: number; y: number; side: -1 | 1; c: string; k: number }> = ({ x, y, side, c, k }) => (
  <g transform={`translate(${x} ${y}) scale(${side * k} ${k})`}>
    <path d="M-17,-12 Q-20,14 -10,14 L33,14 Q39,3 20,-5 Q9,-9 8,-18 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M8,-4 Q20,2 30,6" stroke={shade(c, 0.6)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <path d="M-17,9 L35,9 L33,14 L-10,14 Q-17,14 -17,9 Z" fill={shade(c, 0.5)} />
    <path d="M-17,-12 Q-20,14 -10,14 L33,14 Q39,3 20,-5 Q9,-9 8,-18 Z" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/* ── mouth ── */
const CAVE = "#3A0F1C", TONGUE = "#D8667A";
type MK = DMouth | "t0" | "t1" | "t2" | "t3";
const MouthD: React.FC<{ kind: MK; x: number; y: number; lip: string }> = ({ kind, x, y, lip }) => {
  const s = { stroke: INK, strokeWidth: 3.4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const lo = <path d={`M${x - 6},${y + 8} Q${x},${y + 10.5} ${x + 6},${y + 8}`} stroke={lip} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
  const top = y - 6;
  const cave = (rx: number, ry: number, teeth: boolean) => {
    const cy = top + ry;
    return (
      <>
        <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill={CAVE} stroke={INK} strokeWidth={3.2} />
        {ry > 6 && <ellipse cx={x} cy={cy + ry * 0.5} rx={rx * 0.55} ry={ry * 0.34} fill={TONGUE} />}
        {teeth && <path d={`M${x - rx * 0.78},${cy - ry * 0.55} Q${x},${cy - ry * 0.25} ${x + rx * 0.78},${cy - ry * 0.55} Q${x},${cy - ry * 1.12} ${x - rx * 0.78},${cy - ry * 0.55} Z`} fill="#fff" />}
        <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={3.2} />
      </>
    );
  };
  switch (kind) {
    case "smile": return <><path d={`M${x - 14},${y - 2} Q${x},${y + 8} ${x + 14},${y - 2}`} {...s} /><path d={`M${x - 16},${y - 5} L${x - 13},${y - 1} M${x + 16},${y - 5} L${x + 13},${y - 1}`} {...s} strokeWidth={2.4} /></>;
    case "frown": return <><path d={`M${x - 13},${y + 4} Q${x},${y - 5} ${x + 13},${y + 4}`} {...s} />{lo}</>;
    case "smirk": return <><path d={`M${x - 12},${y + 2} Q${x + 2},${y + 6} ${x + 15},${y - 5}`} {...s} /><path d={`M${x + 14},${y - 9} Q${x + 19},${y - 5} ${x + 16},${y - 1}`} {...s} strokeWidth={2.4} /></>;
    case "grin": return (
      <>
        <path d={`M${x - 16},${y - 5} Q${x},${y - 1} ${x + 17},${y - 7} Q${x + 13},${y + 9} ${x},${y + 10} Q${x - 12},${y + 9} ${x - 16},${y - 5} Z`} fill="#fff" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        <path d={`M${x - 12},${y + 2} Q${x},${y + 5} ${x + 13},${y + 1} M${x - 6},${y - 3} L${x - 6},${y + 8} M${x},${y - 2} L${x},${y + 9} M${x + 6},${y - 3} L${x + 6},${y + 8}`} stroke={INK} strokeWidth={1.4} opacity={0.45} fill="none" />
      </>
    );
    case "teeth": return (
      <>
        <path d={`M${x - 15},${y - 5} Q${x},${y - 8} ${x + 15},${y - 5} Q${x + 17},${y + 2} ${x + 14},${y + 8} Q${x},${y + 11} ${x - 14},${y + 8} Q${x - 17},${y + 2} ${x - 15},${y - 5} Z`} fill="#fff" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        <path d={`M${x - 15},${y + 1.5} L${x + 15},${y + 1.5} M${x - 7.5},${y - 6} L${x - 7.5},${y + 9} M${x},${y - 6.5} L${x},${y + 10} M${x + 7.5},${y - 6} L${x + 7.5},${y + 9}`} stroke={INK} strokeWidth={1.6} opacity={0.55} />
      </>
    );
    case "open": return cave(11, 8, true);
    case "o": case "t3": return cave(kind === "o" ? 8 : 6, kind === "o" ? 11 : 7, false);
    case "t1": return cave(8, 4, false);
    case "t2": return cave(10.5, 9, true);
    case "roar": {
      const w = 18, h = 31;
      const d = `M${x - w},${top + 3} Q${x},${top - 5} ${x + w},${top + 3} Q${x + w + 3},${top + h * 0.6} ${x + w * 0.6},${top + h} Q${x},${top + h + 4} ${x - w * 0.6},${top + h} Q${x - w - 3},${top + h * 0.6} ${x - w},${top + 3} Z`;
      return (
        <>
          <path d={d} fill={CAVE} />
          <ellipse cx={x} cy={top + h - 9} rx={10} ry={5.5} fill={TONGUE} />
          <path d={`M${x},${top + h - 13} L${x},${top + h - 6}`} stroke="#B84A60" strokeWidth={1.8} />
          <path d={`M${x - w + 2},${top + 3.5} Q${x},${top - 3} ${x + w - 2},${top + 3.5} L${x + w - 3},${top + 10} Q${x},${top + 5} ${x - w + 3},${top + 10} Z`} fill="#fff" />
          <path d={`M${x - w * 0.6},${top + h - 1} Q${x},${top + h + 2} ${x + w * 0.6},${top + h - 1} L${x + w * 0.6},${top + h - 6} Q${x},${top + h - 3} ${x - w * 0.6},${top + h - 6} Z`} fill="#fff" />
          <path d={`M${x - 9},${top + 0.5} L${x - 9},${top + 8} M${x},${top - 1} L${x},${top + 7} M${x + 9},${top + 0.5} L${x + 9},${top + 8}`} stroke={INK} strokeWidth={1.3} opacity={0.4} />
          <path d={d} fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        </>
      );
    }
    case "laugh": {
      const d = `M${x - 18},${top} Q${x},${top + 3} ${x + 18},${top} Q${x + 18},${top + 23} ${x},${top + 25} Q${x - 18},${top + 23} ${x - 18},${top} Z`;
      return (
        <>
          <path d={d} fill={CAVE} />
          <ellipse cx={x} cy={top + 19} rx={9.5} ry={4.6} fill={TONGUE} />
          <path d={`M${x - 16},${top + 1.2} Q${x},${top + 4} ${x + 16},${top + 1.2} L${x + 14.5},${top + 8.5} Q${x},${top + 10.5} ${x - 14.5},${top + 8.5} Z`} fill="#fff" />
          <path d={`M${x - 8},${top + 3} L${x - 8},${top + 9.5} M${x},${top + 3.5} L${x},${top + 10} M${x + 8},${top + 3} L${x + 8},${top + 9.5}`} stroke={INK} strokeWidth={1.3} opacity={0.4} />
          <path d={d} fill="none" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        </>
      );
    }
    case "t0": return <path d={`M${x - 10},${y} Q${x},${y + 3} ${x + 10},${y}`} {...s} />;
    default: return <><path d={`M${x - 12},${y} Q${x},${y + 1.5} ${x + 12},${y}`} {...s} />{lo}</>;
  }
};
const TALK = ["t0", "t2", "t1", "t3", "t1", "t2", "t0", "t1", "t2", "t3"] as const;
const JAW: Partial<Record<MK, number>> = { roar: 10, laugh: 7, o: 6, open: 3, t2: 3, t3: 2 };

export const ToonD: React.FC<ToonDProps> = ({ look, pose = "stand", eyes = "normal", brow = "auto", mouth = "flat", talk, lookX = 0, t, handL = "relax", handR = "relax", hold, walk = 0, armLen, flags = {}, uid = "d" }) => {
  const P = resolvePose(pose);
  const { HY, RX, RY, SH, HIP } = G;
  const sw = look.sw ?? 64, ww = look.ww ?? 46, hw = look.hw ?? 48, ak = look.armK ?? 1, lk = look.legK ?? 1, nk = look.neck ?? 15, jw = look.jaw ?? 18;
  const seed = [...uid].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 17;
  const blink = (t + seed * 0.37) % 3.7 < 0.13;
  const br = Math.sin(t * 2 + seed);
  const ph = t * Math.PI * 2 * 1.7 * walk;
  const ws = walk ? Math.sin(ph) : 0;
  const dy = P.dy * 1.8 - (walk ? 7 * Math.abs(Math.cos(ph)) : 0);
  const lean = P.lean + ws * 1.6;
  const mKind: MK = talk ? TALK[Math.floor(t * 10 + seed) % TALK.length] : mouth;
  const jd = JAW[mKind] ?? 0;
  const fx = lookX * 6;
  const c: DCtx = { sw, ww, hw, t, uid, eyes, lookX, jd, fx, blink, mouth: mKind, brow: "flat", flags };

  const hipY = HIP + 12 + dy;
  const liftL = 1 - 0.17 * Math.max(0, ws), liftR = 1 - 0.17 * Math.max(0, -ws);
  const LL = limbPts(-hw * 0.5, hipY, -1, P.ll, G.TH * liftL, P.lk, G.SN * liftL);
  const RL = limbPts(hw * 0.5, hipY, 1, P.rl, G.TH * liftR, P.rk, G.SN * liftR);
  const AL = limbPts(-(sw - 9), SH + 12, -1, P.la + ws * 13, G.UA * (armLen?.l ?? 1), P.le - Math.abs(ws) * 8, G.FA * (armLen?.l ?? 1));
  const AR = limbPts(sw - 9, SH + 12, 1, P.ra - ws * 13, G.UA * (armLen?.r ?? 1), P.re - Math.abs(ws) * 8, G.FA * (armLen?.r ?? 1));
  const bodyT = `translate(0 ${dy + br * 0.8}) rotate(${lean} 0 ${HIP})`;
  const headT = `translate(0 ${br * 0.7}) rotate(${P.ht + lookX * 1.5} 0 ${SH - 6})`;
  const mid = (SH + HIP) / 2 + 22;

  const tr: Pt[] = [[nk + 4, SH - 24], [sw * 0.6, SH - 20], [sw - 4, SH - 10], [sw + 1, SH + 12], [sw - 2, SH + 44], [(sw + ww) / 2 + 3, SH + 86], [ww, mid], [ww, HIP - 22], [hw + 1, HIP + 2], [hw - 2, HIP + 18], [hw * 0.4, HIP + 26]];
  const torsoD = smoothClosed([...tr, ...[...tr].reverse().map(([x, y]): Pt => [-x, y])]);
  const cy = HY + RY + 4 + jd;
  const headD = `M${-RX},${HY - 8} C${-RX},${HY - 68} ${RX},${HY - 68} ${RX},${HY - 8} L${RX - 1},${HY + 12} Q${RX - 2},${HY + 30} ${RX - 9},${HY + 40 + jd * 0.5} Q${jw + 8},${cy - 3} ${jw},${cy} Q0,${cy + 5} ${-jw},${cy} Q${-jw - 8},${cy - 3} ${-RX + 9},${HY + 40 + jd * 0.5} Q${-RX + 2},${HY + 30} ${-RX + 1},${HY + 12} Z`;
  const skin = look.skin, sk2 = shade(skin, 0.8), sk3 = shade(skin, 0.62);

  /* ── face ── */
  const ey = HY + 2;
  const eh = { normal: 7.6, squint: 5.2, wide: 10.6, closed: 0, happy: 0, angry: 6.6, sad: 7, bored: 6.4 }[eyes];
  const browKind = brow !== "auto" ? brow : eyes === "angry" ? "down" : eyes === "squint" ? "skeptic" : eyes === "wide" ? "up" : eyes === "sad" ? "sad" : "flat";
  c.brow = browKind;
  const browCol = look.brow ?? INK;
  const eye = (s: -1 | 1) => {
    const x = s * 18 + fx, xi = x - s * 12, xo = x + s * 12;
    if (eyes === "closed" || blink) return <path key={s} d={`M${x - 11},${ey + 1} Q${x},${ey + 6} ${x + 11},${ey + 1}`} stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />;
    if (eyes === "happy") return (
      <g key={s}>
        <path d={`M${x - 11},${ey + 4} Q${x},${ey - 8} ${x + 11},${ey + 4}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M${xo},${ey + 1} l${s * 5},${-3} M${xo},${ey + 4} l${s * 5},${1}`} stroke={sk3} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
    const id = `${uid}-e${s}`;
    const almond = `M${x - 12},${ey} Q${x},${ey - eh * 2} ${x + 12},${ey} Q${x},${ey + eh * 1.7} ${x - 12},${ey} Z`;
    let lid: [number, number] | null = null; // lid edge heights at the inner / outer corner
    if (eyes === "angry") lid = [ey - eh + eh * 1.25, ey - eh - 1];
    else if (eyes === "sad") lid = [ey - eh - 1, ey - eh + eh * 1.05];
    else if (eyes === "bored") lid = [ey - eh * 0.28, ey - eh * 0.28];
    else if (eyes === "squint") lid = [ey - eh * 0.5, ey - eh * 0.62];
    const ir = eyes === "wide" ? 5 : 6.3, ix = x + lookX * 4.6, iy = ey + (eyes === "bored" ? 1.5 : 0);
    return (
      <g key={s}>
        <clipPath id={id}><path d={almond} /></clipPath>
        <path d={almond} fill="#fff" />
        <g clipPath={`url(#${id})`}>
          <circle cx={ix} cy={iy} r={ir} fill={look.eyeColor ?? "#4A3423"} />
          <circle cx={ix} cy={iy} r={ir} fill="none" stroke={INK} strokeWidth={1.2} opacity={0.5} />
          <circle cx={ix} cy={iy} r={ir * 0.46} fill={INK} />
          <circle cx={ix + 2.2} cy={iy - 2.4} r={1.5} fill="#fff" />
          <path d={`M${x - 12},${ey - eh * 2} L${x + 12},${ey - eh * 2} L${x + 12},${ey - eh * 0.45} Q${x},${ey - eh * 0.95} ${x - 12},${ey - eh * 0.45} Z`} fill={INK} opacity={0.1} />
          {lid && <path d={`M${xi},${ey - 24} L${xo},${ey - 24} L${xo},${lid[1]} L${xi},${lid[0]} Z`} fill={shade(skin, 0.9)} />}
        </g>
        {lid
          ? <path d={`M${xi},${lid[0]} L${xo},${lid[1]}`} stroke={INK} strokeWidth={3.8} strokeLinecap="round" />
          : <path d={`M${x - 12.5},${ey - 0.5} Q${x},${ey - eh * 2 - 1} ${x + 12.5},${ey - 0.5}`} stroke={INK} strokeWidth={3.8} fill="none" strokeLinecap="round" />}
        <path d={`M${x - 9},${ey + eh * 0.62} Q${x},${ey + eh * 1.05} ${x + 9},${ey + eh * 0.62}`} stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.75} />
        {!lid && <path d={`M${x - 9},${ey - eh - 4.5} Q${x},${ey - eh - 7.5} ${x + 10},${ey - eh - 3.5}`} stroke={sk3} strokeWidth={2} fill="none" strokeLinecap="round" />}
        {!look.fem && <path d={`M${x - 8},${ey + eh + 5} Q${x},${ey + eh + 7.5} ${x + 8},${ey + eh + 5}`} stroke={sk2} strokeWidth={2} fill="none" strokeLinecap="round" />}
        {look.fem && <path d={`M${xo - s * 1},${ey - 2} l${s * 7},${-5} M${xo - s * 3},${ey - 5} l${s * 5},${-7}`} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />}
      </g>
    );
  };
  const bBase = HY - 14 - (eyes === "wide" ? 5 : 0) + (eyes === "squint" || eyes === "bored" ? 3 : 0);
  const browEl = (s: -1 | 1) => {
    let yi = 0, yo = 1;
    if (browKind === "up") { yi = -6; yo = -4; }
    else if (browKind === "down") { yi = 8; yo = -4; }
    else if (browKind === "sad") { yi = -7; yo = 4; }
    else if (browKind === "skeptic") { if (s < 0) { yi = 7; yo = 0; } else { yi = -7; yo = -7; } }
    const xi = s * 6 + fx, xo = s * 32 + fx, xm = (xi + xo) / 2, ym = bBase + (yi + yo) / 2 - 4;
    return (
      <g key={s}>
        <path d={look.fem ? `M${xi + s * 3},${bBase + yi - 1.6} Q${xm},${ym - 3.4} ${xo - s * 2},${bBase + yo} Q${xm},${ym + 0.6} ${xi + s * 3},${bBase + yi + 2.2} Z` : `M${xi},${bBase + yi - 3.6} Q${xm},${ym - 4.4} ${xo},${bBase + yo - 1} Q${xm},${ym + 2.6} ${xi},${bBase + yi + 4} Z`} fill={browCol} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      </g>
    );
  };
  const mx = fx * 0.8, my = HY + 37;
  const wide = mKind === "grin" || mKind === "laugh" || mKind === "smile";

  const arm = (s: -1 | 1, A: ReturnType<typeof limbPts>, kind: DHand) => {
    const x0 = s * (sw - 9), y0 = SH + 12;
    const c1 = s < 0 ? look.armL ?? look.arm : look.arm;
    const c2 = s < 0 ? look.foreL ?? look.fore ?? c1 : look.fore ?? c1;
    const hc = s < 0 ? look.handL ?? look.hand : look.hand;
    const held = s < 0 ? hold?.l : hold?.r;
    const fl = Math.hypot(A.x2 - A.x1, A.y2 - A.y1) || 1;
    const ux = (A.x2 - A.x1) / fl, uy = (A.y2 - A.y1) / fl;
    const m = look.muscle;
    return (
      <g key={s}>
        <DLimb
          p0={[x0, y0]} p1={[A.x1, A.y1]} p2={[A.x2, A.y2]} side={s} pa={PROF.upper(ak, m ? 1 : look.bulk ?? 0.4)} pb={PROF.fore(ak, m ? 1 : look.bulk ?? 0.55)} c1={c1} c2={c2}
          la={m ? [[[0.3, 0.98], [0.43, 0.45], [0.4, -0.25]], [[0.5, -0.1], [0.7, -0.3], [0.88, -0.2]], [[0.6, 0.55], [0.8, 0.5]]] : []}
          lb={m ? [[[0.06, 0.45], [0.36, 0.25], [0.66, 0.12]], [[0.1, -0.5], [0.3, -0.45]]] : []}
          ba={look.bands?.arm} bb={s < 0 ? look.bands?.foreL ?? look.bands?.fore : look.bands?.fore}
        />
        {held?.({ x: A.x2 + ux * 16, y: A.y2 + uy * 16, ang: A.end, side: s, t })}
        <HandD x={A.x2 + ux * 3} y={A.y2 + uy * 3} ang={A.end} side={s} kind={kind === "none" ? "none" : held ? "fist" : kind} c={hc} k={1.02 * Math.sqrt(ak)} />
      </g>
    );
  };
  const leg = (s: -1 | 1, L: ReturnType<typeof limbPts>) => (
    <g key={s}>
      <DLimb
        p0={[s * hw * 0.5, hipY]} p1={[L.x1, L.y1]} p2={[L.x2, L.y2 - 10]} side={s} pa={PROF.thigh(lk)} pb={PROF.shin(lk)} c1={look.leg} c2={look.shin ?? look.leg}
        la={[[[0.2, 0.15], [0.55, -0.1], [0.84, -0.3]], [[0.9, 0.7], [0.96, 0.1], [0.92, -0.6]]]}
        lb={[[[0.1, 0.2], [0.4, 0.05], [0.7, 0.1]]]}
        ba={look.bands?.thigh} bb={look.bands?.shin}
      />
      <BootD x={L.x2} y={L.y2 - 12} side={s} c={look.boot} k={1.1 * Math.sqrt(lk)} />
    </g>
  );

  return (
    <g>
      <g transform={bodyT}>{look.back?.(c)}</g>
      {leg(-1, LL)}
      {leg(1, RL)}
      <g transform={`translate(0 ${dy})`}>{look.skirt?.(c)}</g>
      <g transform={bodyT}>
        <g transform={headT}>{look.headBack?.(c)}</g>
        {/* neck + trapezius */}
        <path d={`M${-nk},${HY + 34} L${-nk - 3},${SH - 27} Q${-sw * 0.42},${SH - 23} ${-sw * 0.68},${SH - 8} L${sw * 0.68},${SH - 8} Q${sw * 0.42},${SH - 23} ${nk + 3},${SH - 27} L${nk},${HY + 34} Z`} fill={skin} stroke={INK} strokeWidth={O - 1} strokeLinejoin="round" />
        <path d={`M${-nk + 1},${HY + 48} L${nk - 1},${HY + 48} L${nk + 1},${HY + 70} Q0,${HY + 80} ${-nk - 1},${HY + 70} Z`} fill={shade(skin, 0.72)} />
        {/* torso */}
        <clipPath id={`${uid}-t`}><path d={torsoD} /></clipPath>
        <path d={torsoD} fill={look.body} stroke={INK} strokeWidth={O} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}-t)`}>
          <path d={`M${sw * 0.46},${SH - 30} Q${sw * 0.24},${mid} ${hw * 0.5},${HIP + 40} L${sw + 20},${HIP + 40} L${sw + 20},${SH - 30} Z`} fill={shade(look.body, 0.8)} />
          {look.torso?.(c)}
        </g>
        <path d={torsoD} fill="none" stroke={INK} strokeWidth={O} strokeLinejoin="round" />
        {look.over?.(c)}
        {/* head */}
        <g transform={headT}>
          {!look.helmet && !look.noEars && [-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={s * (RX + 2)} cy={HY + 7} rx={8.5} ry={13.5} fill={skin} stroke={INK} strokeWidth={4} />
              <path d={`M${s * (RX + 5)},${HY} Q${s * (RX - 1)},${HY + 6} ${s * (RX + 4)},${HY + 13}`} stroke={sk3} strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <clipPath id={`${uid}-h`}><path d={headD} /></clipPath>
          <path d={headD} fill={skin} stroke={INK} strokeWidth={O} strokeLinejoin="round" />
          <g clipPath={`url(#${uid}-h)`}>
            <path d={`M${RX * 0.62},${HY - RY - 14} Q${RX * 0.36},${HY} ${RX * 0.5},${cy + 12} L${RX + 12},${cy + 12} L${RX + 12},${HY - RY - 14} Z`} fill={shade(skin, 0.86)} />
            {look.faceUnder?.(c)}
          </g>
          <path d={headD} fill="none" stroke={INK} strokeWidth={O} strokeLinejoin="round" />
          {look.helmet ? look.face?.(c) : (<>
          {/* brow ridge + cheekbones */}
          <path d={`M${-31 + fx},${HY + 15} Q${-35 + fx},${HY + 22} ${-31 + fx},${HY + 29} M${31 + fx},${HY + 15} Q${35 + fx},${HY + 22} ${31 + fx},${HY + 29}`} stroke={sk2} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          {browKind === "down" && <path d={`M${fx - 3},${bBase + 1} L${fx - 2},${bBase + 9} M${fx + 3},${bBase + 1} L${fx + 2},${bBase + 9}`} stroke={sk3} strokeWidth={2.4} strokeLinecap="round" />}
          {(browKind === "up" || browKind === "sad" || browKind === "skeptic") && <path d={`M${-16 + fx},${HY - 34} Q${fx},${HY - 38} ${16 + fx},${HY - 34} M${-11 + fx},${HY - 27} Q${fx},${HY - 30} ${11 + fx},${HY - 27}`} stroke={sk2} strokeWidth={2.2} fill="none" strokeLinecap="round" />}
          {eye(-1)}{eye(1)}
          {browEl(-1)}{browEl(1)}
          {/* nose */}
          <path d={`M${fx + 3},${HY - 2} Q${fx + 9},${HY + 12} ${fx + 10},${HY + 19} L${fx + 3},${HY + 23} Z`} fill={sk2} opacity={0.75} />
          <path d={`M${fx - 2},${HY - 1} Q${fx - 4},${HY + 10} ${fx - 8},${HY + 17} Q${fx - 11},${HY + 22} ${fx - 6},${HY + 23} Q${fx},${HY + 26} ${fx + 6},${HY + 23} Q${fx + 11},${HY + 22} ${fx + 9},${HY + 17}`} stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${fx - 4},${HY + 22.5} l2,-1.5 M${fx + 4},${HY + 22.5} l-2,-1.5`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          {wide && <path d={`M${mx - 19},${HY + 22} Q${mx - 24},${HY + 30} ${mx - 21},${HY + 38} M${mx + 19},${HY + 22} Q${mx + 24},${HY + 30} ${mx + 21},${HY + 38}`} stroke={sk3} strokeWidth={2.4} fill="none" strokeLinecap="round" />}
          {look.fem && ["smile", "flat", "frown", "smirk", "t0"].includes(mKind) && <path d={`M${mx - 12},${my} Q${mx - 5},${my - 6} ${mx},${my - 3} Q${mx + 5},${my - 6} ${mx + 12},${my} Q${mx},${my + 9} ${mx - 12},${my} Z`} fill={look.lip ?? "#C0564F"} />}
          <MouthD kind={mKind} x={mx} y={my} lip={look.lip ?? sk3} />
          </>)}
          {look.tache?.(c)}
          {look.headTop?.(c)}
        </g>
        {arm(-1, AL, handL)}
        {arm(1, AR, handR)}
        {look.front?.(c)}
      </g>
    </g>
  );
};
