import React from "react";
import { Img, staticFile } from "remotion";
import { c01, eo, io, lerp, rnd, seg, Sfx, useT } from "./kit";
import { DD, ddFonts, DSFX, RGB, toneHex, toneRgb, type Tone } from "./tokens";

/* DOOMSDAY COUNTDOWN — stick figures with the character's face as the head. They act out what the clip shows
   (fights, powers, who walks away). Everything comes from story JSON:
     stick: { h?, at?, actors: [{ head?, name?, tone?, gear?, scale?, keys: [{ at, pose?, x?, face?, dur?, o?, tone? }] }],
              fx: [{ type, at, … }], sfx: [{ at, src, vol? }] }
   x is 0–100 across the stage; fx y is in figure heights above the floor. A key blends to its pose and moves to its x
   over `dur` seconds. Heads are round PNGs in public/doomsday/<episode>/heads/ (scripts/doomsday/cut-heads.py). */

type Limb = [number, number];
type PoseV = { lean: number; aF: Limb; aB: Limb; lF: Limb; lB: Limb; rot: number; tilt: number };
const P = (lean: number, aF: Limb, aB: Limb, lF: Limb = [7, 0], lB: Limb = [-7, 0], rot = 0, tilt = 0): PoseV => ({ lean, aF, aB, lF, lB, rot, tilt });

/** Angles in degrees: 0 = straight down, positive = towards where the figure faces. Limb = [upper, bend of the lower part]. */
const STATIC: Record<string, PoseV> = {
  stand: P(0, [12, 14], [-12, 10]),
  sad: P(13, [6, 6], [-2, 6], [5, 0], [-5, 0], 0, 22),
  reach: P(8, [88, 4], [-18, 12], [14, 0], [-12, 0]),
  reach2: P(14, [96, 0], [78, 8], [20, -6], [-16, 0]),
  punch: P(17, [98, 0], [-35, 95], [28, -12], [-26, -6]),
  guard: P(-4, [70, 95], [45, 100], [10, 0], [-12, 0]),
  hit: P(-24, [-30, 25], [-75, 15], [22, 0], [-10, -22], 0, -14),
  fall: P(0, [100, 10], [-140, 0], [10, 0], [-14, -10], -86),
  kneel: P(12, [10, 10], [-5, 10], [85, -88], [5, -92], 0, 14),
  armsUp: P(-4, [155, 8], [-155, -8], [12, 0], [-12, 0], 0, -8),
  armsOut: P(0, [92, 0], [-92, 0], [6, 0], [-6, 0]),
  hero: P(-3, [40, -120], [-40, 120], [16, 0], [-16, 0]),
  sit: P(0, [30, 50], [20, 55], [85, -85], [80, -80]),
  sitReach: P(4, [92, 0], [20, 55], [85, -85], [80, -80]),
  shrug: P(-2, [62, 78], [-62, -78], [9, 0], [-9, 0], 0, 12),
  lookWatch: P(7, [52, 108], [-10, 10], [7, 0], [-7, 0], 0, 20),
  point: P(2, [112, 4], [-14, 12], [10, 0], [-8, 0]),
};
const CYCLIC = new Set(["walk", "run", "wave", "sitWave", "pull", "dragged"]);
const poseV = (name: string, t: number, seed: number): PoseV => {
  if (name === "walk") {
    const s = Math.sin(t * 8.5 + seed);
    return P(5, [-24 * s, 14], [24 * s, 14], [28 * s, -9 * (1 - s)], [-28 * s, -9 * (1 + s)]);
  }
  if (name === "pull") {
    // walking while hauling someone along behind
    const s = Math.sin(t * 8.5 + seed);
    return P(10, [-20 * s, 14], [-78, -8], [28 * s, -9 * (1 - s)], [-28 * s, -9 * (1 + s)]);
  }
  if (name === "dragged") {
    const s = Math.sin(t * 8.5 + seed);
    return P(20, [96, 0], [80, 6], [24 * s, -12 * (1 - s)], [-24 * s, -12 * (1 + s)], 0, -12);
  }
  if (name === "run") {
    const s = Math.sin(t * 14 + seed);
    return P(17, [-52 * s, 85], [52 * s, 85], [46 * s, -28 * (1 - s)], [-46 * s, -28 * (1 + s)]);
  }
  if (name === "wave" || name === "sitWave") {
    const s = Math.sin(t * 7);
    const sit = name === "sitWave";
    return P(2, [128 + 14 * s, 26 - 22 * s], sit ? [20, 55] : [-12, 10], sit ? [85, -85] : [7, 0], sit ? [80, -80] : [-7, 0]);
  }
  return STATIC[name] ?? STATIC.stand;
};
const mixL = (a: Limb, b: Limb, k: number): Limb => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const mix = (a: PoseV, b: PoseV, k: number): PoseV => ({ lean: lerp(a.lean, b.lean, k), aF: mixL(a.aF, b.aF, k), aB: mixL(a.aB, b.aB, k), lF: mixL(a.lF, b.lF, k), lB: mixL(a.lB, b.lB, k), rot: lerp(a.rot, b.rot, k), tilt: lerp(a.tilt, b.tilt, k) });

export type StickKey = { at: number; pose?: string; x?: number; face?: number; dur?: number; o?: number; tone?: string; head?: string; scale?: number; gear?: string | string[] };
export type StickActor = { head?: string; name?: string; tone?: string; gear?: string | string[]; scale?: number; keys: StickKey[] };
export type StickFx = { type: string; at?: number; dur?: number; until?: number; x?: number; y?: number; r?: number; from?: [number, number]; to?: [number, number]; tone?: string; n?: number; dir?: number; w?: number; top?: number; text?: string; size?: number; rot?: number; src?: string; h?: number };
export type StickSpec = { h?: number; at?: number; actors: StickActor[]; fx?: StickFx[]; sfx?: { at: number; src: string; vol?: number }[] };

const BEHIND = new Set(["bars", "door", "machine", "crack", "split", "globe", "clock"]);
const tn = (v: unknown, d: Tone = "green"): Tone => (v === "alert" || v === "steel" || v === "green" ? v : d);
const D2R = Math.PI / 180;

type St = { x: number; face: number; pose: string; o: number; tone: Tone; head?: string; scale: number; gear: string[] };
const gearOf = (g: unknown): string[] => (Array.isArray(g) ? (g as string[]) : typeof g === "string" && g ? [g] : []);
const actorState = (a: StickActor, t: number, seed: number) => {
  const k0 = a.keys[0];
  let cur: St = { x: k0.x ?? 50, face: k0.face ?? 1, pose: k0.pose ?? "stand", o: k0.o ?? 1, tone: tn(k0.tone ?? a.tone), head: k0.head ?? a.head, scale: k0.scale ?? a.scale ?? 1, gear: gearOf(k0.gear ?? a.gear) };
  let prev = cur;
  let key = k0;
  for (let i = 1; i < a.keys.length; i++) {
    const k = a.keys[i];
    if (t < k.at) break;
    prev = cur;
    cur = { x: k.x ?? cur.x, face: k.face ?? cur.face, pose: k.pose ?? cur.pose, o: k.o ?? cur.o, tone: tn(k.tone ?? cur.tone, cur.tone), head: k.head ?? cur.head, scale: k.scale ?? cur.scale, gear: k.gear !== undefined ? gearOf(k.gear) : cur.gear };
    key = k;
  }
  const first = key === k0;
  const moving = !first && cur.x !== prev.x;
  const cyc = CYCLIC.has(cur.pose) && cur.pose !== "wave" && cur.pose !== "sitWave";
  const sc = first ? cur.scale : lerp(prev.scale, cur.scale, io(seg(t, key.at, key.at + 0.6)));
  // a head change flips over the middle of a short squash
  const swap = !first && cur.head !== prev.head ? seg(t, key.at, key.at + 0.4) : 1;
  const dur = key.dur ?? (moving ? Math.abs(cur.x - prev.x) / (cur.pose === "run" ? 75 : 26) : 0.3);
  const p = first ? 1 : seg(t, key.at, key.at + dur);
  const x = lerp(prev.x, cur.x, cyc ? p : io(p));
  const q = first ? 1 : eo(seg(t, key.at, key.at + Math.min(0.26, dur)));
  let pv = mix(poseV(prev.pose, t, seed), poseV(cur.pose, t, seed), q);
  // a walk or run that has arrived settles into standing
  if (cyc && p >= 1) pv = mix(pv, STATIC.stand, eo(seg(t, key.at + dur, key.at + dur + 0.2)));
  const appear = eo(seg(t, k0.at, k0.at + 0.25));
  const o = (first ? cur.o : lerp(prev.o, cur.o, seg(t, key.at, key.at + Math.max(0.25, Math.min(dur, 0.6))))) * appear;
  return { x, face: cur.face, pv, o, tone: cur.tone, scale: sc, head: swap < 0.5 ? prev.head : cur.head, flip: swap < 1 ? Math.abs(Math.cos(swap * Math.PI)) : 1, gear: cur.gear };
};

const Figure: React.FC<{ x: number; y: number; h: number; face: number; pv: PoseV; tone: Tone; head?: string; name?: string; gear: string[]; o: number; t: number; flip?: number }> = ({ x, y, h, face: f, pv, tone, head, name, gear, o, t, flip = 1 }) => {
  if (o <= 0.01) return null;
  const U = 0.19 * h, L = 0.18 * h, T = 0.3 * h, A = 0.15 * h, R = 0.32 * h;
  const dir = (a: number, len: number): [number, number] => [Math.sin(a * D2R) * f * len, Math.cos(a * D2R) * len];
  const add = (p: [number, number], d: [number, number]): [number, number] => [p[0] + d[0], p[1] + d[1]];
  const ext = (l: Limb) => U * Math.cos(l[0] * D2R) + L * Math.cos((l[0] + l[1]) * D2R);
  const chair = gear.includes("chair");
  const hipH = Math.max(ext(pv.lF), ext(pv.lB), 0.08 * h) + (chair ? 0.07 * h : 0);
  const hip: [number, number] = [0, -hipH];
  const up = (a: number, len: number): [number, number] => [Math.sin(a * D2R) * f * len, -Math.cos(a * D2R) * len];
  const neck = add(hip, up(pv.lean, T));
  const sh = add(hip, up(pv.lean, T * 0.9));
  const hc = add(neck, up(pv.lean + pv.tilt, R * 0.9));
  const limb = (o0: [number, number], l: Limb, a: number, b: number) => {
    const j = add(o0, dir(l[0], a));
    return [o0, j, add(j, dir(l[0] + l[1], b))] as [number, number][];
  };
  const th = pv.rot * f * D2R;
  const rot = (p: [number, number]): [number, number] => (pv.rot ? [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th) - R * 0.95 * Math.min(1, Math.abs(pv.rot) / 60)] : p);
  const path = (pts: [number, number][]) => pts.map(rot).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const sw = Math.max(5, h * 0.034);
  const body = tone === "alert" ? "#FFC4BC" : tone === "steel" ? "#9FA9A4" : "#E9EEEA";
  const back = tone === "alert" ? "#B4635B" : tone === "steel" ? "#6E7873" : "#8E9994";
  const hex = toneHex(tone);
  const armF = limb(sh, pv.aF, A, A), armB = limb(sh, pv.aB, A, A);
  const legF = limb(hip, pv.lF, U, L), legB = limb(hip, pv.lB, U, L);
  const H = rot(hc);
  const line = (pts: [number, number][], c: string, w = sw) => <polyline points={path(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const claws = (arm: [number, number][], a: number) =>
    [-13, 0, 13].map((d, i) => {
      const e = add(arm[2], dir(a + d, 0.13 * h));
      return <polyline key={i} points={path([arm[2], e])} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(2, h * 0.012)} strokeLinecap="round" />;
    });
  const sway = Math.sin(t * 2.2 + x) * 0.03 * h;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o, filter: `drop-shadow(0 0 ${Math.round(h * 0.04)}px rgba(${toneRgb(tone)},0.6))` }}>
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <ellipse cx={0} cy={3} rx={h * 0.24} ry={h * 0.028} fill="rgba(0,0,0,0.55)" />
        {chair && (
          <g fill="none" stroke={DD.steel} strokeWidth={Math.max(3, h * 0.018)}>
            <circle cx={-f * 0.03 * h} cy={-0.15 * h} r={0.15 * h} />
            <circle cx={-f * 0.03 * h} cy={-0.15 * h} r={0.03 * h} fill={DD.steel} />
            <circle cx={f * 0.2 * h} cy={-0.045 * h} r={0.045 * h} />
            <polyline points={`${-f * 0.1 * h},${-hipH - 0.24 * h} ${-f * 0.08 * h},${-hipH + 0.03 * h} ${f * 0.17 * h},${-hipH + 0.03 * h} ${f * 0.2 * h},${-0.09 * h}`} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {gear.includes("cape") && <polygon points={path([sh, add(sh, [-f * (0.24 * h) + sway, 0.46 * h]), add(sh, [-f * 0.03 * h, 0.42 * h])])} fill={`rgba(${RGB.alert},0.45)`} stroke={DD.alertGlow} strokeWidth={2} strokeLinejoin="round" />}
        {line(armB, back)}
        {line(legB, back)}
        {line([hip, neck], body, sw * 1.15)}
        {line(legF, body)}
        {line(armF, body)}
        {gear.includes("claws") && claws(armF, pv.aF[0] + pv.aF[1])}
        {gear.includes("claws") && claws(armB, pv.aB[0] + pv.aB[1])}
      </svg>
      <div style={{ position: "absolute", left: H[0] - R, top: H[1] - R, width: 2 * R, height: 2 * R, borderRadius: "50%", overflow: "hidden", border: `${Math.max(3, h * 0.016)}px solid ${head ? hex : body}`, background: head ? "#000" : DD.panel, boxSizing: "border-box", transform: `rotate(${(pv.rot * f * 0.9 + pv.tilt * f * 0.5).toFixed(1)}deg) scaleX(${flip.toFixed(3)})` }}>
        {head && <Img src={staticFile(head)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      {name && <div style={{ position: "absolute", left: -120, width: 240, top: 12, textAlign: "center", fontFamily: ddFonts.display, fontSize: 28, letterSpacing: "0.16em", lineHeight: 1, color: tone === "alert" ? DD.alertGlow : DD.steel, whiteSpace: "nowrap" }}>{name}</div>}
    </div>
  );
};

const Fx: React.FC<{ fx: StickFx; t: number; X: (x: number) => number; Y: (y: number) => number; h: number; i: number }> = ({ fx, t, X, Y, h, i }) => {
  const at = fx.at ?? 0;
  const tone = tn(fx.tone, fx.type === "beam" ? "alert" : "green");
  const hex = toneHex(tone), rgb = toneRgb(tone);
  if (fx.type === "bars") {
    const n = fx.n ?? 6, top = (fx.top ?? 1.2) * h, x0 = X(fx.x ?? 80), y0 = Y(0);
    const b = eo(seg(t, at, at + 1.3));
    const gap = h * 0.14;
    return (
      <g fill="none" stroke={DD.steel} strokeWidth={Math.max(4, h * 0.022)} strokeLinecap="round" style={{ filter: b > 0 ? `drop-shadow(0 0 ${10 * b}px rgba(${RGB.glow},0.8))` : undefined }}>
        {new Array(n).fill(0).map((_, k) => {
          const bx = x0 + k * gap;
          const bend = (fx.dir ?? -1) * b * h * (0.34 - 0.03 * k) * (1 + 0.08 * Math.sin(t * 22 + k));
          return <path key={k} d={`M${bx},${y0} Q${bx + bend},${y0 - top * 0.55} ${bx + bend * 0.25},${y0 - top}`} />;
        })}
        <path d={`M${x0 - 10},${y0 - top} Q${x0 + (n * gap) / 2},${y0 - top - 14 * b} ${x0 + (n - 1) * gap + 10},${y0 - top}`} />
      </g>
    );
  }
  if (fx.type === "door") {
    const w = ((fx.w ?? 13) / 100) * (X(100) - X(0)), x0 = X(fx.x ?? 84), y0 = Y(0), hh = (fx.top ?? 1.22) * h;
    return (
      <g>
        <rect x={x0 - w / 2} y={y0 - hh} width={w} height={hh} fill={`rgba(${RGB.glow},${0.1 + 0.05 * Math.sin(t * 3)})`} stroke={DD.glow} strokeWidth={4} style={{ filter: `drop-shadow(0 0 14px rgba(${RGB.glow},0.7))` }} />
        <path d={`M${x0 - w / 2},${y0 - hh} L${x0},${y0 - hh - w * 0.45} L${x0 + w / 2},${y0 - hh}`} fill="none" stroke={DD.steel} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  }
  if (fx.type === "machine") {
    const cx = X(fx.x ?? 50), cy = Y(fx.y ?? 0.55), r = (fx.r ?? 0.72) * h;
    const p = eo(seg(t, at, at + 0.6));
    return (
      <g opacity={p} fill="none" style={{ filter: `drop-shadow(0 0 16px rgba(${rgb},0.8))` }}>
        <circle cx={cx} cy={cy} r={r} stroke={hex} strokeWidth={5} />
        <circle cx={cx} cy={cy} r={r * 0.88} stroke={hex} strokeWidth={3} strokeDasharray="26 14" transform={`rotate(${t * 70} ${cx} ${cy})`} opacity={0.8} />
        <circle cx={cx} cy={cy} r={r * (1.02 + 0.5 * ((t * 0.9) % 1))} stroke={hex} strokeWidth={2} opacity={0.6 * (1 - ((t * 0.9) % 1))} />
        <path d={`M${cx - r * 0.8},${Y(0)} L${cx - r * 1.15},${Y(0)} M${cx + r * 0.8},${Y(0)} L${cx + r * 1.15},${Y(0)}`} stroke={DD.steel} strokeWidth={8} strokeLinecap="round" />
      </g>
    );
  }
  if (fx.type === "crack") {
    const x0 = X(fx.x ?? 50), y0 = Y(0);
    const p = eo(seg(t, at, at + 0.5));
    if (p <= 0) return null;
    const pts = [[0, 0.12], [-9, -0.1], [8, -0.32], [-6, -0.56], [5, -0.8], [0, -1.05]].map(([dx, dy]) => `${x0 + dx},${y0 + dy * h * p}`);
    return <polyline points={pts.join(" ")} fill="none" stroke={DD.white} strokeWidth={4} strokeLinejoin="round" opacity={0.85} style={{ filter: `drop-shadow(0 0 10px ${hex})` }} />;
  }
  if (fx.type === "split") {
    // two tinted halves behind the figure (gift / curse)
    const p = eo(seg(t, at, at + 0.6)), W = X(100), x0 = X(fx.x ?? 50), hh = (fx.top ?? 1.5) * h;
    return (
      <g opacity={p}>
        <rect x={0} y={-hh} width={x0 - 4} height={hh} fill={`rgba(${RGB.glow},0.16)`} stroke={DD.glow} strokeWidth={3} />
        <rect x={x0 + 4} y={-hh} width={W - x0 - 4} height={hh} fill={`rgba(${RGB.alertGlow},0.16)`} stroke={DD.alertGlow} strokeWidth={3} />
      </g>
    );
  }
  if (fx.type === "globe") {
    const cx = X(fx.x ?? 50), cy = Y(fx.y ?? 1.0), r = (fx.r ?? 0.5) * h, p = eo(seg(t, at, at + 0.6));
    if (p <= 0) return null;
    return (
      <g opacity={p} fill="none" stroke={hex} strokeWidth={4} style={{ filter: `drop-shadow(0 0 14px rgba(${rgb},0.8))` }}>
        <circle cx={cx} cy={cy} r={r} fill={`rgba(${rgb},0.1)`} />
        {[0.38, 0.75].map((k) => <ellipse key={k} cx={cx} cy={cy} rx={r * Math.abs(Math.cos(t * 0.7 + k * 3))} ry={r} />)}
        {[-0.5, 0, 0.5].map((k) => <line key={k} x1={cx - r * Math.sqrt(1 - k * k)} y1={cy + r * k} x2={cx + r * Math.sqrt(1 - k * k)} y2={cy + r * k} />)}
      </g>
    );
  }
  if (fx.type === "clock") {
    const cx = X(fx.x ?? 50), cy = Y(fx.y ?? 1.0), r = (fx.r ?? 0.3) * h, p = eo(seg(t, at, at + 0.4));
    if (p <= 0) return null;
    const a1 = t * 260, a2 = t * 22;
    return (
      <g opacity={p} fill="none" stroke={DD.white} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px rgba(${rgb},0.8))` }} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * p})`}>
        <circle r={r} stroke={hex} strokeWidth={7} fill="rgba(4,6,5,0.85)" />
        <line x1={0} y1={0} x2={Math.sin(a1 * D2R) * r * 0.78} y2={-Math.cos(a1 * D2R) * r * 0.78} strokeWidth={5} />
        <line x1={0} y1={0} x2={Math.sin(a2 * D2R) * r * 0.5} y2={-Math.cos(a2 * D2R) * r * 0.5} strokeWidth={7} />
      </g>
    );
  }
  if (t < at) return null;
  if (fx.type === "text") {
    const p = eo(seg(t, at, at + 0.3)), out = fx.until === undefined ? 1 : 1 - seg(t, fx.until, fx.until + 0.2);
    if (out <= 0) return null;
    const size = fx.size ?? 60;
    return (
      <text x={X(fx.x ?? 50)} y={Y(fx.y ?? 1)} textAnchor="middle" dominantBaseline="middle" fontFamily={ddFonts.display} fontSize={size} letterSpacing={size * 0.06} fill={fx.tone === "steel" ? DD.white : hex} opacity={Math.min(1, p * 2) * out} transform={`rotate(${fx.rot ?? 0} ${X(fx.x ?? 50)} ${Y(fx.y ?? 1)}) translate(${X(fx.x ?? 50)} ${Y(fx.y ?? 1)}) scale(${1.9 - 0.9 * p}) translate(${-X(fx.x ?? 50)} ${-Y(fx.y ?? 1)})`} style={{ filter: `drop-shadow(0 0 14px rgba(${rgb},0.7)) drop-shadow(0 4px 0 rgba(0,0,0,0.7))` }}>
        {fx.text}
      </text>
    );
  }
  if (fx.type === "beam" && fx.from && fx.to) {
    const dur = fx.dur ?? 0.5;
    const g = seg(t, at, at + 0.1), fade = 1 - seg(t, at + dur, at + dur + 0.22);
    if (fade <= 0) return null;
    const x1 = X(fx.from[0]), y1 = Y(fx.from[1]), x2 = lerp(x1, X(fx.to[0]), g), y2 = lerp(y1, Y(fx.to[1]), g);
    const wob = 1 + 0.25 * Math.sin(t * 60);
    return (
      <g opacity={fade} strokeLinecap="round">
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={`rgba(${rgb},0.55)`} strokeWidth={26 * wob} style={{ filter: "blur(6px)" }} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={hex} strokeWidth={12} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={4} />
      </g>
    );
  }
  if (fx.type === "wave") {
    const dur = fx.dur ?? 0.9, p = seg(t, at, at + dur);
    if (p >= 1) return null;
    const r = ((fx.r ?? 40) / 100) * (X(100) - X(0)) * eo(p);
    return <circle cx={X(fx.x ?? 50)} cy={Y(fx.y ?? 0.6)} r={r} fill={`rgba(${rgb},${0.12 * (1 - p)})`} stroke={hex} strokeWidth={7 * (1 - p) + 1.5} opacity={1 - p * p} style={{ filter: `drop-shadow(0 0 14px rgba(${rgb},0.8))` }} />;
  }
  if (fx.type === "drain" && fx.from && fx.to) {
    const dur = fx.dur ?? 1.6;
    if (t > at + dur) return null;
    const env = Math.min(1, (t - at) / 0.2, (at + dur - t) / 0.25);
    const x1 = X(fx.from[0]), y1 = Y(fx.from[1]), x2 = X(fx.to[0]), y2 = Y(fx.to[1]);
    return (
      <g opacity={env}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={`rgba(${rgb},0.35)`} strokeWidth={10} strokeLinecap="round" style={{ filter: "blur(4px)" }} />
        {new Array(8).fill(0).map((_, k) => {
          const u = ((t - at) * 1.5 + k / 8) % 1;
          const arc = Math.sin(u * Math.PI) * h * 0.1 * (k % 2 ? 1 : -1);
          return <circle key={k} cx={lerp(x1, x2, u)} cy={lerp(y1, y2, u) + arc} r={3 + 5 * Math.sin(u * Math.PI)} fill={k % 3 ? hex : "#fff"} style={{ filter: `drop-shadow(0 0 8px ${hex})` }} />;
        })}
      </g>
    );
  }
  if (fx.type === "impact") {
    const p = seg(t, at, at + 0.32);
    if (p >= 1) return null;
    const cx = X(fx.x ?? 50), cy = Y(fx.y ?? 0.7), e = eo(p);
    return (
      <g opacity={1 - p} stroke="#fff" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${hex})` }}>
        {new Array(9).fill(0).map((_, k) => {
          const a = (k / 9) * Math.PI * 2 + i, r0 = h * (0.06 + 0.22 * e), r1 = h * (0.12 + 0.4 * e) * (0.7 + 0.5 * rnd(k, i + 3));
          return <line key={k} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} strokeWidth={k % 2 ? 6 : 3} />;
        })}
        <circle cx={cx} cy={cy} r={h * 0.1 * (1 - e)} fill={hex} stroke="none" />
      </g>
    );
  }
  if (fx.type === "lightning") {
    const p = seg(t, at, at + (fx.dur ?? 0.45));
    if (p >= 1) return null;
    const x0 = X(fx.x ?? 50), yT = Y(fx.top ?? 2.4), yB = Y(fx.y ?? 1.1);
    const flick = Math.sin(t * 90) > -0.3 ? 1 : 0.25;
    const pts = new Array(7).fill(0).map((_, k) => `${x0 + (k === 6 ? 0 : (rnd(k, i + 9) - 0.5) * h * 0.5)},${lerp(yT, yB, k / 6)}`);
    return (
      <g opacity={(1 - p) * flick} fill="none" strokeLinejoin="round">
        <polyline points={pts.join(" ")} stroke={`rgba(${RGB.glow},0.6)`} strokeWidth={18} style={{ filter: "blur(6px)" }} />
        <polyline points={pts.join(" ")} stroke="#fff" strokeWidth={5} />
      </g>
    );
  }
  return null;
};

/** The stick stage. `x` = centre, `floor` = y of the ground line, `w` = stage width. */
export const StickStage: React.FC<{ spec: StickSpec; x: number; floor: number; w: number }> = ({ spec, x, floor, w }) => {
  const t = useT();
  const at = spec.at ?? 0.25;
  const h = spec.h ?? 250;
  const p = eo(seg(t, at, at + 0.45));
  if (p <= 0) return null;
  const left = x - w / 2;
  const X = (u: number) => (u / 100) * w;
  const Y = (v: number) => -v * h;
  return (
    <div style={{ position: "absolute", left, top: floor, width: w, height: 0, opacity: p, zIndex: 4 }}>
      {/* ground */}
      <div style={{ position: "absolute", left: (w * (1 - p)) / 2, width: w * p, top: 0, height: 3, background: `linear-gradient(90deg, rgba(${RGB.steel},0), rgba(${RGB.steel},0.85) 14%, rgba(${RGB.steel},0.85) 86%, rgba(${RGB.steel},0))` }} />
      <div style={{ position: "absolute", left: 0, width: w, top: -h * 0.5, height: h * 0.5, background: `radial-gradient(60% 100% at 50% 100%, rgba(${RGB.glow},0.1), rgba(${RGB.glow},0))` }} />
      <svg width={w} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {(spec.fx ?? []).filter((f) => BEHIND.has(f.type)).map((f, i) => <Fx key={i} fx={f} t={t} X={X} Y={Y} h={h} i={i} />)}
      </svg>
      {/* a drawn character (the user's art, cut out to a transparent PNG) */}
      {(spec.fx ?? []).filter((f) => f.type === "image" && f.src).map((f, i) => {
        const a0 = f.at ?? 0, q = eo(seg(t, a0, a0 + 0.45));
        if (q <= 0) return null;
        const ih = (f.h ?? 1.2) * h, iw = ih * (f.w ?? 0.6);
        return (
          <div key={`im${i}`} style={{ position: "absolute", left: X(f.x ?? 50) - iw / 2, top: -ih + 6 + Math.sin(t * 2.2) * 5, width: iw, height: ih, opacity: Math.min(1, q * 2), transform: `scale(${0.7 + 0.3 * q})`, transformOrigin: "50% 100%", filter: `drop-shadow(0 0 18px rgba(${RGB.glow},0.45))` }}>
            <Img src={staticFile(f.src!)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
        );
      })}
      {spec.actors.map((a, i) => {
        if (!a.keys?.length || t < a.keys[0].at) return null;
        const s = actorState(a, t, i * 1.7);
        return <Figure key={i} x={X(s.x)} y={0} h={h * s.scale} face={s.face} pv={s.pv} tone={s.tone} head={s.head ? `doomsday/${s.head}.png` : undefined} name={a.name} gear={s.gear} o={s.o} t={t} flip={s.flip} />;
      })}
      <svg width={w} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {(spec.fx ?? []).filter((f) => !(BEHIND.has(f.type))).map((f, i) => <Fx key={i} fx={f} t={t} X={X} Y={Y} h={h} i={i} />)}
      </svg>
      {(spec.sfx ?? []).map((s, i) => (
        <Sfx key={i} at={s.at} src={(DSFX as Record<string, string>)[s.src] ?? s.src} vol={s.vol ?? 0.35} />
      ))}
    </div>
  );
};

void c01;
