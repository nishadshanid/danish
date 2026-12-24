import React from "react";
import { resolvePose, type Pose, type PoseLike } from "./rig";

/* Chibi puppet: one SVG rig shared by the whole cast. Big head (≈45 % of height), short body, round limbs,
   dark ink outline. Origin = between the feet; the rig is ≈300 units tall at s = 1.
   Always alive: breathing bob + blinks. Expressions swap eyes / brows / mouth. */

export const INK = "#1E1B28";
const OUT = 9; // outline extra width

export type Eyes = "normal" | "happy" | "angry" | "shocked" | "smug" | "sad" | "closed" | "glow" | "dizzy" | "side";
export type Mouth = "smile" | "grin" | "flat" | "open" | "roar" | "frown" | "smirk" | "o" | "teeth" | "wavy";

export type Ctx = {
  hx: number; hy: number; rx: number; ry: number; // head centre + radii
  tw: number; tTop: number; tBot: number; // torso width / top / bottom
  eyes: Eyes; mouth: Mouth; look: number; t: number; uid: string; blink: number;
};

export type Look = {
  skin: string;
  body: string;
  arm: string; fore?: string; hand: string;
  armL?: string; foreL?: string; handL?: string; // screen-left arm override (metal arm etc.)
  leg: string; shin?: string; boot: string;
  bulk?: number; limb?: number; scale?: number; headK?: number;
  headFill?: string;
  helmet?: boolean; // face drawn by headTop (no human eyes / mouth)
  eyeColor?: string; brow?: string;
  back?: (c: Ctx) => React.ReactNode;
  headBack?: (c: Ctx) => React.ReactNode;
  headClip?: (c: Ctx) => React.ReactNode;
  headTop?: (c: Ctx) => React.ReactNode;
  torso?: (c: Ctx) => React.ReactNode;
  over?: (c: Ctx) => React.ReactNode; // above arms (belt buckles, coat lapels that cover arms are rare)
};

export type HeldProp = (p: { x: number; y: number; ang: number; side: -1 | 1; t: number }) => React.ReactNode;

const rad = (d: number) => (d * Math.PI) / 180;

/** two-segment limb from (x0,y0); returns joint + end points and both segment angles */
const limbPts = (x0: number, y0: number, side: -1 | 1, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x0 + side * Math.sin(rad(a1)) * l1;
  const y1 = y0 + Math.cos(rad(a1)) * l1;
  const a = a1 + a2;
  const x2 = x1 + side * Math.sin(rad(a)) * l2;
  const y2 = y1 + Math.cos(rad(a)) * l2;
  return { x1, y1, x2, y2, end: a };
};

const Seg: React.FC<{ x0: number; y0: number; x1: number; y1: number; w: number; c: string }> = ({ x0, y0, x1, y1, w, c }) => (
  <>
    <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={w + OUT} strokeLinecap="round" />
    <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={c} strokeWidth={w} strokeLinecap="round" />
  </>
);

/* ── face parts ─────────────────────────────────────────────────────────── */
const EyePair: React.FC<{ c: Ctx; color: string; lid: string }> = ({ c, color, lid }) => {
  const { hx, hy, look, eyes, blink } = c;
  const ex = 25, ey = hy + 10, sx = look * 7;
  const both = (f: (x: number, s: -1 | 1) => React.ReactNode) => (
    <>
      {f(hx - ex + sx, -1)}
      {f(hx + ex + sx, 1)}
    </>
  );
  const shut = (x: number) => <path d={`M${x - 10},${ey + 2} Q${x},${ey + 6} ${x + 10},${ey + 2}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  if (eyes === "closed" || blink > 0.5) return both((x) => shut(x));
  if (eyes === "happy") return both((x) => <path d={`M${x - 11},${ey + 4} Q${x},${ey - 10} ${x + 11},${ey + 4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />);
  if (eyes === "dizzy")
    return both((x) => <path d={`M${x},${ey} m-2,0 a2,2 0 1,1 4,0 a5,5 0 1,1 -9,0 a8,8 0 1,1 15,0`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />);
  if (eyes === "glow")
    return both((x) => (
      <>
        <ellipse cx={x} cy={ey} rx={13} ry={15} fill="#7FE3FF" opacity={0.45} />
        <ellipse cx={x} cy={ey} rx={8} ry={11} fill="#3FC7FF" stroke={INK} strokeWidth={3} />
        <ellipse cx={x} cy={ey} rx={4} ry={6} fill="#E8FCFF" />
      </>
    ));
  if (eyes === "shocked")
    return both((x) => (
      <>
        <ellipse cx={x} cy={ey} rx={12} ry={14} fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx={x + look * 2} cy={ey} r={4.5} fill={INK} />
      </>
    ));
  const pup = (x: number) => (
    <>
      <ellipse cx={x} cy={ey} rx={8} ry={10.5} fill={color} />
      <circle cx={x + 2.6} cy={ey - 4} r={3} fill="#fff" />
    </>
  );
  if (eyes === "smug")
    return both((x) => (
      <>
        {pup(x)}
        <path d={`M${x - 11},${ey - 2} L${x + 11},${ey - 2} L${x + 11},${ey - 13} L${x - 11},${ey - 13} Z`} fill={lid} />
        <line x1={x - 11} y1={ey - 2} x2={x + 11} y2={ey - 2} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      </>
    ));
  if (eyes === "side") return both((x) => pup(x + 4));
  return both((x) => pup(x));
};

const Brows: React.FC<{ c: Ctx; color: string }> = ({ c, color }) => {
  const { hx, hy, look, eyes } = c;
  const ex = 25, by = hy - 8, sx = look * 7;
  const tilt = eyes === "angry" ? 14 : eyes === "sad" ? -12 : eyes === "shocked" ? -4 : eyes === "smug" ? 6 : 0;
  const lift = eyes === "shocked" ? -9 : eyes === "angry" ? 3 : 0;
  const one = (x: number, s: -1 | 1) => {
    const a = rad(tilt * -s);
    const dx = Math.cos(a) * 11, dy = Math.sin(a) * 11;
    return <line key={s} x1={x - dx} y1={by + lift - dy} x2={x + dx} y2={by + lift + dy} stroke={color} strokeWidth={6} strokeLinecap="round" />;
  };
  if (eyes === "glow" || eyes === "dizzy") return null;
  return (
    <>
      {one(hx - ex + sx, -1)}
      {one(hx + ex + sx, 1)}
    </>
  );
};

export const MouthShape: React.FC<{ c: Ctx; x?: number; y?: number; k?: number }> = ({ c, x, y, k = 1 }) => {
  const mx = x ?? c.hx + c.look * 8, my = y ?? c.hy + 36;
  const s = { stroke: INK, strokeWidth: 4.5 * k, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (c.mouth) {
    case "grin":
      return <path d={`M${mx - 14 * k},${my - 3 * k} Q${mx},${my + 16 * k} ${mx + 14 * k},${my - 3 * k} Z`} fill="#7A2430" {...s} />;
    case "flat":
      return <line x1={mx - 9 * k} y1={my} x2={mx + 9 * k} y2={my} {...s} />;
    case "open":
    case "o":
      return <ellipse cx={mx} cy={my + 2 * k} rx={(c.mouth === "o" ? 6 : 9) * k} ry={(c.mouth === "o" ? 7 : 11) * k} fill="#7A2430" {...s} />;
    case "roar":
      return (
        <g>
          <path d={`M${mx - 20 * k},${my - 6 * k} Q${mx},${my - 12 * k} ${mx + 20 * k},${my - 6 * k} Q${mx + 18 * k},${my + 20 * k} ${mx},${my + 22 * k} Q${mx - 18 * k},${my + 20 * k} ${mx - 20 * k},${my - 6 * k} Z`} fill="#6A1E28" {...s} />
          <path d={`M${mx - 15 * k},${my - 6 * k} L${mx - 11 * k},${my + 1 * k} L${mx - 6 * k},${my - 7 * k} L${mx - 1 * k},${my + 1 * k} L${mx + 4 * k},${my - 8 * k} L${mx + 9 * k},${my + 1 * k} L${mx + 15 * k},${my - 6 * k} Z`} fill="#fff" />
        </g>
      );
    case "teeth":
      return <rect x={mx - 14 * k} y={my - 6 * k} width={28 * k} height={12 * k} rx={4 * k} fill="#fff" {...s} />;
    case "frown":
      return <path d={`M${mx - 10 * k},${my + 5 * k} Q${mx},${my - 5 * k} ${mx + 10 * k},${my + 5 * k}`} fill="none" {...s} />;
    case "smirk":
      return <path d={`M${mx - 10 * k},${my + 1 * k} Q${mx + 2 * k},${my + 6 * k} ${mx + 12 * k},${my - 5 * k}`} fill="none" {...s} />;
    case "wavy":
      return <path d={`M${mx - 12 * k},${my} q3,-4 6,0 t6,0 t6,0 t6,0`} fill="none" {...s} />;
    default:
      return <path d={`M${mx - 10 * k},${my - 2 * k} Q${mx},${my + 9 * k} ${mx + 10 * k},${my - 2 * k}`} fill="none" {...s} />;
  }
};

/* ── the puppet ─────────────────────────────────────────────────────────── */
export type PuppetProps = {
  look: Look;
  pose?: PoseLike | Pose;
  eyes?: Eyes;
  mouth?: Mouth;
  gaze?: number; // -1 … 1 face turn
  t?: number; // seconds (for idle life)
  seed?: number;
  holdR?: HeldProp;
  holdL?: HeldProp;
  headOnly?: boolean;
  idle?: number; // breathing amount 0..1
  squash?: number; // + squash, - stretch
};

export const Puppet: React.FC<PuppetProps> = ({ look, pose = "stand", eyes = "normal", mouth = "smile", gaze = 0, t = 0, seed = 0, holdR, holdL, headOnly, idle = 1, squash = 0 }) => {
  const rawId = React.useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const P: Pose = typeof pose === "string" || !("la" in pose && "dy" in pose) ? resolvePose(pose as PoseLike) : (pose as Pose);
  const bulk = look.bulk ?? 1;
  const lw = 22 * (look.limb ?? 1);
  const breathe = Math.sin(t * 2.4 + seed) * 2.2 * idle;
  // blink: ~every 3.1 s, 0.12 s long
  const bp = (t + seed * 0.77) % 3.1;
  const blink = bp > 2.95 ? 1 : 0;

  const tw = 78 * bulk;
  const hipY = -66 + P.dy;
  const tBot = hipY + 8;
  const tTop = -146 + P.dy + breathe * 0.4;
  const shY = tTop + 12;
  const hk = look.headK ?? 1;
  const rx = 72 * hk, ry = 66 * hk;
  const hx = 0, hy = tTop - ry + 18 + breathe * 0.6;
  const c: Ctx = { hx, hy, rx, ry, tw, tTop, tBot, eyes, mouth, look: gaze, t, uid, blink };

  const head = (
    <g transform={`rotate(${P.ht} ${hx} ${hy + ry * 0.6})`}>
      {look.headBack?.(c)}
      {!look.helmet && (
        <>
          <circle cx={hx - rx + 2} cy={hy + 10} r={13} fill={look.skin} stroke={INK} strokeWidth={4.5} />
          <circle cx={hx + rx - 2} cy={hy + 10} r={13} fill={look.skin} stroke={INK} strokeWidth={4.5} />
        </>
      )}
      <defs>
        <clipPath id={`h${uid}`}>
          <ellipse cx={hx} cy={hy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={hx} cy={hy} rx={rx} ry={ry} fill={look.headFill ?? look.skin} />
      <g clipPath={`url(#h${uid})`}>
        {/* soft cheek shade */}
        <ellipse cx={hx + 18} cy={hy + 40} rx={rx * 0.9} ry={ry * 0.5} fill="#000" opacity={0.05} />
        {look.headClip?.(c)}
      </g>
      <ellipse cx={hx} cy={hy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={5.5} />
      {!look.helmet && (
        <g>
          <ellipse cx={hx - 40 + gaze * 6} cy={hy + 30} rx={9} ry={5} fill="#FF7A7A" opacity={0.28} />
          <ellipse cx={hx + 40 + gaze * 6} cy={hy + 30} rx={9} ry={5} fill="#FF7A7A" opacity={0.28} />
          <EyePair c={c} color={look.eyeColor ?? INK} lid={look.skin} />
          <Brows c={c} color={look.brow ?? INK} />
          <MouthShape c={c} />
        </g>
      )}
      {look.headTop?.(c)}
    </g>
  );

  if (headOnly) return <g>{head}</g>;

  const side = (s: -1 | 1) => s;
  const shX = tw / 2 - 6;
  const hipX = 17 * bulk;
  const L1 = 34, L2 = 31;
  const legL = limbPts(-hipX, hipY, side(-1), P.ll, 30, P.lk, 30);
  const legR = limbPts(hipX, hipY, side(1), P.rl, 30, P.rk, 30);
  const armL = limbPts(-shX, shY, side(-1), P.la, L1, P.le, L2);
  const armR = limbPts(shX, shY, side(1), P.ra, L1, P.re, L2);

  const boot = (x: number, y: number, s: -1 | 1) => (
    <path d={`M${x - 15 * (s === -1 ? 1.25 : 0.85)},${y - 6} Q${x},${y - 16} ${x + 15 * (s === 1 ? 1.25 : 0.85)},${y - 6} L${x + 16 * (s === 1 ? 1.25 : 0.85)},${y + 6} Q${x},${y + 11} ${x - 16 * (s === -1 ? 1.25 : 0.85)},${y + 6} Z`} fill={look.boot} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
  );

  const arm = (A: ReturnType<typeof limbPts>, x0: number, s: -1 | 1, hold?: HeldProp) => {
    const L = s === -1;
    const up = (L && look.armL) || look.arm;
    const fo = (L && (look.foreL ?? look.armL)) || look.fore || look.arm;
    const ha = (L && look.handL) || look.hand;
    return (
    <g>
      <Seg x0={x0} y0={shY} x1={A.x1} y1={A.y1} w={lw} c={up} />
      <Seg x0={A.x1} y0={A.y1} x1={A.x2} y1={A.y2} w={lw * 0.94} c={fo} />
      <circle cx={A.x2} cy={A.y2} r={lw * 0.66} fill={ha} stroke={INK} strokeWidth={4.5} />
      {hold?.({ x: A.x2, y: A.y2, ang: s * A.end, side: s, t })}
    </g>
    );
  };

  const sq = 1 + squash;
  return (
    <g transform={`scale(${1 / Math.sqrt(sq)} ${sq}) rotate(${P.lean} 0 ${hipY})`}>
      {look.back?.(c)}
      {/* legs */}
      <Seg x0={-hipX} y0={hipY} x1={legL.x1} y1={legL.y1} w={lw * 1.08} c={look.leg} />
      <Seg x0={legL.x1} y0={legL.y1} x1={legL.x2} y1={legL.y2} w={lw * 1.02} c={look.shin ?? look.leg} />
      <Seg x0={hipX} y0={hipY} x1={legR.x1} y1={legR.y1} w={lw * 1.08} c={look.leg} />
      <Seg x0={legR.x1} y0={legR.y1} x1={legR.x2} y1={legR.y2} w={lw * 1.02} c={look.shin ?? look.leg} />
      {boot(legL.x2, legL.y2 + 4, -1)}
      {boot(legR.x2, legR.y2 + 4, 1)}
      {/* torso */}
      <path
        d={`M${-tw / 2 + 4},${tTop + 6} Q${-tw / 2 - 2},${tTop} ${-tw / 2 + 14},${tTop - 2} L${tw / 2 - 14},${tTop - 2} Q${tw / 2 + 2},${tTop} ${tw / 2 - 4},${tTop + 6} L${tw / 2 - 2},${tBot - 6} Q${tw / 2 - 2},${tBot + 2} ${tw / 2 - 12},${tBot + 2} L${-tw / 2 + 12},${tBot + 2} Q${-tw / 2 + 2},${tBot + 2} ${-tw / 2 + 2},${tBot - 6} Z`}
        fill={look.body}
        stroke={INK}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      {look.torso?.(c)}
      {arm(armL, -shX, -1, holdL)}
      {arm(armR, shX, 1, holdR)}
      {look.over?.(c)}
      {head}
    </g>
  );
};
