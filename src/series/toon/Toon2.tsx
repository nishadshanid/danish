import React from "react";
import { resolvePose, type PoseLike } from "../chibi/rig";
import { INK, shade } from "./ToonPuppet";

/* Toon puppet v2: the acting-cartoon rig. About 3.3 heads tall, big 3/4 head, big oval eyes with small pupils,
   floating brows, wide mouth, curved noodle arms, big 4-finger hands, thick ink, flat colour.
   Origin = between the feet; ≈410 units tall at s = 1. Pose angles follow ../chibi/rig.ts. */

export { INK, shade };
const OUT = 9;
export const H = { HY: -338, RX: 62, RY: 66, SH: -262, HIP: -120, UA: 62, FA: 58, TH: 58, SN: 60 };

export type T2Eyes = "normal" | "squint" | "wide" | "closed" | "happy" | "angry" | "sad" | "bored";
export type T2Brow = "auto" | "flat" | "up" | "down" | "skeptic" | "sad";
export type T2Mouth = "smile" | "flat" | "frown" | "smirk" | "open" | "grin" | "o" | "teeth";
export type T2Hand = "open" | "relax" | "fist" | "point" | "thumb";

export type T2Ctx = { sw: number; ww: number; hw: number; t: number; uid: string; eyes: T2Eyes; f: number; fx: number; lookX: number; blink: number };

export type Toon2Look = {
  skin: string;
  body: string;
  arm: string; fore?: string; hand: string;
  armL?: string; foreL?: string; handL?: string;
  leg: string; shin?: string; boot: string;
  belt?: string;
  sw?: number; ww?: number; hw?: number;
  limb?: number; scale?: number;
  jaw?: number; // chin half-width: 20 narrow, 30 normal, 44 square
  fem?: boolean; lip?: string;
  headFill?: string;
  helmet?: boolean;
  eyeColor?: string; brow?: string;
  back?: (c: T2Ctx) => React.ReactNode;
  skirt?: (c: T2Ctx) => React.ReactNode;
  headBack?: (c: T2Ctx) => React.ReactNode;
  torso?: (c: T2Ctx) => React.ReactNode;
  over?: (c: T2Ctx) => React.ReactNode;
  faceUnder?: (c: T2Ctx) => React.ReactNode; // clipped to the head, under the features (beards)
  face?: (c: T2Ctx) => React.ReactNode; // replaces the features (masks)
  faceOver?: (c: T2Ctx) => React.ReactNode; // moves with the features (glasses, moustache)
  headTop?: (c: T2Ctx) => React.ReactNode; // hair, helmets
};
export type Toon2Held = (p: { x: number; y: number; ang: number; side: -1 | 1; t: number }) => React.ReactNode;

export type Toon2Props = {
  look: Toon2Look;
  pose?: PoseLike;
  face?: number; // −1 … 1: head turned left … right
  eyes?: T2Eyes; brow?: T2Brow; mouth?: T2Mouth;
  lookX?: number;
  t: number;
  handL?: T2Hand; handR?: T2Hand;
  hold?: { l?: Toon2Held; r?: Toon2Held };
  uid?: string;
};

type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const limbPts = (x0: number, y0: number, side: -1 | 1, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + side * Math.sin(rad(a1)) * l1, y1 = y0 + Math.cos(rad(a1)) * l1, a = a1 + a2;
  return { x1, y1, x2: x1 + side * Math.sin(rad(a)) * l2, y2: y1 + Math.cos(rad(a)) * l2, end: a };
};

/** curved same-width limb through shoulder → elbow → wrist; second half can take another colour */
const Noodle: React.FC<{ p0: Pt; p1: Pt; p2: Pt; w: number; c1: string; c2: string }> = ({ p0, p1, p2, w, c1, c2 }) => {
  const cx = p1[0] * 1.5 - (p0[0] + p2[0]) * 0.25, cy = p1[1] * 1.5 - (p0[1] + p2[1]) * 0.25;
  const d = `M${p0[0]},${p0[1]} Q${cx},${cy} ${p2[0]},${p2[1]}`;
  const mx = 0.25 * p0[0] + 0.5 * cx + 0.25 * p2[0], my = 0.25 * p0[1] + 0.5 * cy + 0.25 * p2[1];
  const d2 = `M${mx},${my} Q${(cx + p2[0]) / 2},${(cy + p2[1]) / 2} ${p2[0]},${p2[1]}`;
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + OUT * 1.6} fill="none" strokeLinecap="round" />
      <path d={d} stroke={c1} strokeWidth={w} fill="none" strokeLinecap="round" />
      {c2 !== c1 && <path d={d2} stroke={c2} strokeWidth={w} fill="none" strokeLinecap="round" />}
    </>
  );
};

const Hand2: React.FC<{ x: number; y: number; ang: number; side: -1 | 1; kind: T2Hand; c: string; k: number }> = ({ x, y, ang, side, kind, c, k }) => {
  const o = { fill: c, stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
  const finger = (a: number, len: number, w = 13, ox = 0) => <rect x={ox - w / 2} y={16} width={w} height={len} rx={w / 2} transform={`rotate(${a} ${ox} 8)`} {...o} />;
  const thumb = (a: number, len = 22) => <rect x={side * 12 - 7} y={-2} width={14} height={len} rx={7} transform={`rotate(${-side * a} ${side * 12} 2)`} {...o} />;
  let art: React.ReactNode;
  if (kind === "open") art = <>{finger(-30, 28, 14, -10)}{finger(0, 32, 14, 0)}{finger(30, 28, 14, 10)}{thumb(78, 30)}<circle cx={0} cy={8} r={19} {...o} /></>;
  else if (kind === "relax") art = <>{finger(-10, 22, 13, -8)}{finger(4, 24, 13, 1)}{finger(16, 20, 13, 9)}{thumb(40, 18)}<circle cx={0} cy={8} r={18} {...o} /></>;
  else art = (
    <>
      {kind === "point" && finger(0, 36, 14, -side * 8)}
      {kind === "thumb" && <rect x={side > 0 ? 6 : -36} y={-6} width={30} height={15} rx={7.5} {...o} />}
      <rect x={-20} y={-10} width={40} height={38} rx={15} {...o} />
      <path d="M-9,14 L-9,24 M0,15 L0,25 M9,14 L9,24" stroke={shade(c, 0.68)} strokeWidth={3.4} strokeLinecap="round" fill="none" />
    </>
  );
  return <g transform={`translate(${x} ${y}) rotate(${-side * ang}) scale(${k})`}>{art}</g>;
};

const Mouth2: React.FC<{ kind: T2Mouth; x: number; y: number; lip?: string }> = ({ kind, x, y, lip }) => {
  const s = { stroke: lip ?? INK, strokeWidth: lip ? 5.5 : 5.5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "smile": return <path d={`M${x - 22},${y - 4} Q${x},${y + 14} ${x + 22},${y - 4}`} {...s} />;
    case "frown": return <path d={`M${x - 20},${y + 6} Q${x},${y - 9} ${x + 20},${y + 6}`} {...s} />;
    case "smirk": return <path d={`M${x - 18},${y + 3} Q${x + 6},${y + 9} ${x + 24},${y - 9}`} {...s} />;
    case "o": return <ellipse cx={x} cy={y + 2} rx={9} ry={11} fill="#4A1826" stroke={lip ?? INK} strokeWidth={5} />;
    case "open": return (
      <>
        <path d={`M${x - 20},${y - 6} Q${x},${y - 12} ${x + 20},${y - 6} Q${x + 16},${y + 20} ${x},${y + 20} Q${x - 16},${y + 20} ${x - 20},${y - 6} Z`} fill="#4A1826" stroke={lip ?? INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${x - 15},${y - 5} Q${x},${y - 9} ${x + 15},${y - 5} L${x + 13},${y + 1} L${x - 13},${y + 1} Z`} fill="#fff" />
        <ellipse cx={x} cy={y + 14} rx={9} ry={5} fill="#D8667A" />
      </>
    );
    case "grin": return (
      <>
        <path d={`M${x - 26},${y - 8} L${x + 26},${y - 8} Q${x + 22},${y + 20} ${x},${y + 20} Q${x - 22},${y + 20} ${x - 26},${y - 8} Z`} fill="#4A1826" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${x - 23},${y - 6} L${x + 23},${y - 6} L${x + 21},${y + 3} L${x - 21},${y + 3} Z`} fill="#fff" />
        <ellipse cx={x} cy={y + 14} rx={11} ry={5} fill="#D8667A" />
      </>
    );
    case "teeth": return (
      <>
        <rect x={x - 22} y={y - 8} width={44} height={18} rx={7} fill="#fff" stroke={INK} strokeWidth={5} />
        <path d={`M${x - 22},${y + 1} L${x + 22},${y + 1} M${x - 8},${y - 8} L${x - 8},${y + 10} M${x + 8},${y - 8} L${x + 8},${y + 10}`} stroke={INK} strokeWidth={2.2} opacity={0.6} />
      </>
    );
    default: return <path d={`M${x - 18},${y} L${x + 18},${y}`} {...s} />;
  }
};

export const Toon2Puppet: React.FC<Toon2Props> = ({ look, pose = "stand", face = 0, eyes = "normal", brow = "auto", mouth = "flat", lookX, t, handL = "relax", handR = "relax", hold, uid = "q" }) => {
  const P = resolvePose(pose);
  const { HY, RX, RY, SH, HIP } = H;
  const sw = look.sw ?? 54, ww = look.ww ?? 44, hw = look.hw ?? 44, lk = look.limb ?? 1;
  const seed = [...uid].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 17;
  const blink = (t + seed * 0.37) % 3.7 < 0.13 ? 1 : 0;
  const br = Math.sin(t * 2 + seed);
  const f = Math.max(-1, Math.min(1, face));
  const fx = f * 17;
  const gz = lookX ?? f * 0.6;
  const c: T2Ctx = { sw, ww, hw, t, uid, eyes, f, fx, lookX: gz, blink };
  const dy = P.dy * 1.3;

  const hipY = HIP + 6 + dy;
  const LL = limbPts(-hw * 0.5, hipY, -1, P.ll, H.TH, P.lk, H.SN);
  const RL = limbPts(hw * 0.5, hipY, 1, P.rl, H.TH, P.rk, H.SN);
  const AL = limbPts(-(sw - 6), SH + 16, -1, P.la, H.UA, P.le, H.FA);
  const AR = limbPts(sw - 6, SH + 16, 1, P.ra, H.UA, P.re, H.FA);
  const bodyT = `translate(0 ${dy + br * 0.8}) rotate(${P.lean} 0 ${HIP})`;
  const headT = `translate(0 ${br * 0.8}) rotate(${P.ht + f * 2} 0 ${SH})`;
  const torsoD = `M${-sw},${SH + 22} Q${-sw},${SH - 6} ${-sw + 26},${SH - 8} L${sw - 26},${SH - 8} Q${sw},${SH - 6} ${sw},${SH + 22} Q${ww + 4},${(SH + HIP) / 2} ${hw},${HIP + 6} Q0,${HIP + 26} ${-hw},${HIP + 6} Q${-ww - 4},${(SH + HIP) / 2} ${-sw},${SH + 22} Z`;
  const jw = look.jaw ?? 30, jx = f * 9;
  const headD = `M${-RX},${HY - 6} C${-RX},${HY - 86} ${RX},${HY - 86} ${RX},${HY - 6} L${RX - 2 - Math.max(0, f) * 5},${HY + 24} Q${RX - 6},${HY + RY - 8} ${jw + jx},${HY + RY} Q${jx},${HY + RY + 8} ${-jw + jx},${HY + RY} Q${-RX + 6},${HY + RY - 8} ${-RX + 2 + Math.max(0, -f) * 5},${HY + 24} Z`;
  const skin = look.headFill ?? look.skin;

  /* ── eyes: socket oval, white cut by the lids, small pupil ── */
  const ey = HY - 8;
  const lid = { normal: [-30, -30, 30], squint: [-5, -5, 10], wide: [-30, -30, 30], closed: [0, 0, 0], happy: [0, 0, 0], angry: [1, -16, 30], sad: [-15, 0, 30], bored: [-3, -3, 30] }[eyes];
  const eye = (s: -1 | 1) => {
    const far = s * f > 0 ? 1 - 0.2 * Math.abs(f) : 1; // the eye on the side we turn towards is foreshortened
    const rx = 18 * far, ry = eyes === "wide" ? 24 : 22;
    const x = fx + s * (rx + 0.5);
    if (eyes === "closed" || blink) return <path key={s} d={`M${x - rx + 3},${ey + 2} Q${x},${ey + 12} ${x + rx - 3},${ey + 2}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (eyes === "happy") return <path key={s} d={`M${x - rx + 2},${ey + 6} Q${x},${ey - 14} ${x + rx - 2},${ey + 6}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    const [inner, outer, bot] = lid;
    const xi = x - s * 22, xo = x + s * 22;
    const id = `${uid}-e${s}`;
    const pr = eyes === "wide" ? 4.4 : 5.6;
    const px = x + gz * (rx - 8), py = ey + (eyes === "bored" ? 5 : eyes === "squint" ? 3 : 0);
    return (
      <g key={s}>
        <clipPath id={id}><path d={`M${xi},${ey + inner} L${xo},${ey + outer} L${xo},${ey + bot} L${xi},${ey + bot} Z`} /></clipPath>
        <clipPath id={`${id}o`}><ellipse cx={x} cy={ey} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={x} cy={ey} rx={rx} ry={ry} fill={shade(look.skin, 0.9)} stroke={INK} strokeWidth={5} />
        <g clipPath={`url(#${id}o)`}>
          <g clipPath={`url(#${id})`}>
            <ellipse cx={x} cy={ey} rx={rx} ry={ry} fill="#fff" />
            <circle cx={px} cy={py} r={pr} fill={INK} />
          </g>
          {eyes !== "normal" && eyes !== "wide" && <path d={`M${xi},${ey + inner} L${xo},${ey + outer}`} stroke={INK} strokeWidth={5} />}
          {eyes === "squint" && <path d={`M${xi},${ey + bot} L${xo},${ey + bot}`} stroke={INK} strokeWidth={4} />}
        </g>
        {look.fem && <path d={`M${x + s * (rx - 2)},${ey - 12} L${x + s * (rx + 9)},${ey - 20} M${x + s * (rx - 6)},${ey - 17} L${x + s * (rx + 2)},${ey - 27}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      </g>
    );
  };
  const bk = brow !== "auto" ? brow : eyes === "angry" ? "down" : eyes === "squint" ? "skeptic" : eyes === "wide" ? "up" : eyes === "sad" ? "sad" : "flat";
  const browEl = (s: -1 | 1) => {
    const base = ey - 34 - (eyes === "wide" ? 6 : 0) + (eyes === "squint" || eyes === "bored" ? 8 : 0);
    let yi = 0, yo = 0;
    if (bk === "up") { yi = -6; yo = -3; }
    else if (bk === "down") { yi = 16; yo = -4; }
    else if (bk === "sad") { yi = -8; yo = 8; }
    else if (bk === "skeptic") { if (s < 0) { yi = 10; yo = 0; } else { yi = -12; yo = -10; } }
    const xi = fx + s * 5, xo = fx + s * 36;
    return <path key={s} d={`M${xi},${base + yi} Q${(xi + xo) / 2},${base + (yi + yo) / 2 - 6} ${xo},${base + yo}`} stroke={look.brow ?? INK} strokeWidth={look.fem ? 6 : 10} fill="none" strokeLinecap="round" />;
  };
  // nose: a bump that pokes out towards the side the head is turned to
  const nx = fx + f * 6, ny = HY + 18;
  const nose = Math.abs(f) < 0.2
    ? <path d={`M${nx - 7},${ny - 4} Q${nx - 9},${ny + 8} ${nx},${ny + 8} Q${nx + 9},${ny + 8} ${nx + 7},${ny - 4}`} fill={skin} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    : <path d={`M${nx - Math.sign(f) * 4},${ny - 12} Q${nx + Math.sign(f) * 18},${ny - 2} ${nx + Math.sign(f) * 13},${ny + 6} Q${nx + Math.sign(f) * 4},${ny + 12} ${nx - Math.sign(f) * 5},${ny + 6}`} fill={skin} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;

  const arm = (s: -1 | 1, A: ReturnType<typeof limbPts>, kind: T2Hand) => {
    const p0: Pt = [s * (sw - 6), SH + 16];
    const c1 = s < 0 ? look.armL ?? look.arm : look.arm;
    const c2 = s < 0 ? look.foreL ?? look.fore ?? c1 : look.fore ?? c1;
    const hc = s < 0 ? look.handL ?? look.hand : look.hand;
    const held = s < 0 ? hold?.l : hold?.r;
    const ux = (A.x2 - A.x1) / H.FA, uy = (A.y2 - A.y1) / H.FA;
    return (
      <g key={s}>
        <Noodle p0={p0} p1={[A.x1, A.y1]} p2={[A.x2, A.y2]} w={25 * lk} c1={c1} c2={c2} />
        <Hand2 x={A.x2 + ux * 8} y={A.y2 + uy * 8} ang={A.end} side={s} kind={held ? "fist" : kind} c={hc} k={Math.sqrt(lk)} />
        {held?.({ x: A.x2 + ux * 20, y: A.y2 + uy * 20, ang: A.end, side: s, t })}
      </g>
    );
  };
  const leg = (s: -1 | 1, Lg: ReturnType<typeof limbPts>) => (
    <g key={s}>
      <Noodle p0={[s * hw * 0.5, hipY]} p1={[Lg.x1, Lg.y1]} p2={[Lg.x2, Lg.y2 - 14]} w={30 * lk} c1={look.leg} c2={look.shin ?? look.leg} />
      <path transform={`translate(${Lg.x2} ${Lg.y2 - 14}) scale(${s * Math.sqrt(lk)} ${Math.sqrt(lk)})`} d="M-19,-8 Q-23,16 -10,16 L38,16 Q46,2 24,-6 Q12,-10 10,-18 Z" fill={look.boot} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );

  return (
    <g>
      <g transform={bodyT}>{look.back?.(c)}</g>
      {leg(-1, LL)}{leg(1, RL)}
      <g transform={`translate(0 ${dy})`}>{look.skirt?.(c)}</g>
      <g transform={bodyT}>
        <g transform={`${headT} translate(${-f * 5} 0)`}>{look.headBack?.(c)}</g>
        <rect x={-17} y={HY + RY - 18} width={34} height={SH - (HY + RY) + 26} fill={look.skin} stroke={INK} strokeWidth={5} />
        <clipPath id={`${uid}-t`}><path d={torsoD} /></clipPath>
        <path d={torsoD} fill={look.body} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}-t)`}>
          {look.torso?.(c)}
          {look.belt && (
            <>
              <rect x={-hw - 12} y={HIP - 14} width={hw * 2 + 24} height={17} fill={look.belt} stroke={INK} strokeWidth={4} />
              <rect x={-11} y={HIP - 17} width={22} height={23} rx={4} fill="#D9B24A" stroke={INK} strokeWidth={4} />
            </>
          )}
          <ellipse cx={jx} cy={SH - 6} rx={sw * 0.8} ry={24} fill="#1B1824" opacity={0.2} />
        </g>
        <path d={torsoD} fill="none" stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        {look.over?.(c)}
        <g transform={headT}>
          {!look.helmet && [-1, 1].map((s) => (s * f > 0.45 ? null : (
            <ellipse key={s} cx={s * (RX + 2) - f * 7} cy={HY + 10} rx={11} ry={16} fill={look.skin} stroke={INK} strokeWidth={6} />
          )))}
          <clipPath id={`${uid}-h`}><path d={headD} /></clipPath>
          <path d={headD} fill={skin} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
          <g clipPath={`url(#${uid}-h)`}><g transform={`translate(${fx * 0.6} 0)`}>{look.faceUnder?.(c)}</g></g>
          {look.helmet ? look.face?.(c) : (
            <>
              {eye(-1)}{eye(1)}
              {browEl(-1)}{browEl(1)}
              <Mouth2 kind={mouth} x={fx * 0.85} y={HY + 44} lip={look.fem ? look.lip ?? "#B4453F" : undefined} />
              {nose}
              {look.faceOver?.(c)}
            </>
          )}
          <g transform={`translate(${-f * 4} 0)`}>{look.headTop?.(c)}</g>
        </g>
        {arm(-1, AL, handL)}
        {arm(1, AR, handR)}
      </g>
    </g>
  );
};

export const Toon2Actor: React.FC<Toon2Props & { x: number; y: number; s?: number }> = ({ x, y, s = 1, look, ...rest }) => {
  const k = s * (look.scale ?? 1);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={x} cy={y + 2 * k} rx={(look.sw ?? 54) * 1.4 * k} ry={15 * k} fill="#1B1824" opacity={0.2} />
      <g transform={`translate(${x} ${y}) scale(${k})`}><Toon2Puppet look={look} {...rest} /></g>
    </svg>
  );
};
