import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import "../../fonts";
import { c01, DoomBg, eo, expo, Flash, io, lerp, rnd, seg, Sfx, shake, Shock, SteelTitle, useT } from "./kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT } from "./tokens";

/* dd-thank-1000 — "1000 followers" thank-you Short (no voice, music + SFX).
   1 Struggle (0–2.8) · 2 Transformation (2.8–5.0) · 3 New persona (5.0–8.4) · 4 Success (8.4–11.6) · 5 Thank you (11.6–14.5)
   Music: Scott Buckley "Uprising" 122.0–136.5 s (CC BY 4.0); its drop lands on the reveal at 5.0 s. */

export const THANKS_SEC = 14.5;
const YELLOW = { src: "doomsday/thanks/danish-yellow.png", w: 456, h: 1049 };
const DOOM = { src: "doomsday/thanks/danish-doom.png", w: 551, h: 945 };
const REVEAL = 5.0;

// ─── room + light ────────────────────────────────────────────────────────
const Spot: React.FC<{ x: number; k: number; rgb: string; floorY: number }> = ({ x, k, rgb, floorY }) => (
  <>
    <div style={{ position: "absolute", left: x - 520, top: -200, width: 1040, height: floorY + 260, background: `linear-gradient(180deg, rgba(${rgb},${0.22 * k}) 0%, rgba(${rgb},${0.08 * k}) 70%, rgba(${rgb},0) 100%)`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(22px)", mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: x - 420, top: floorY - 90, width: 840, height: 180, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${rgb},${0.32 * k}), rgba(${rgb},0))`, mixBlendMode: "screen" }} />
  </>
);

/** Green smoke: puffs on a spiral around (cx, cy). amount 0..1 thickens it, open 0..1 blows it outward and away. */
/** Wispy smoke: soft puffs pushed through a turbulence displacement field, so edges tear into tendrils as they move.
    Vortex mode: puffs orbit the character on a flat ellipse; `side` picks the half behind (-1) or in front (+1) of him. */
type Puff = { x: number; y: number; r: number; a: number; tone: 0 | 1 | 2 };
const SmokeSvg: React.FC<{ puffs: Puff[]; id: string; warp?: number; blend?: "screen" | "normal"; z?: number }> = ({ puffs, id, warp = 150, blend = "screen", z = 6 }) => {
  if (!puffs.length) return null;
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: blend, zIndex: z }}>
      <defs>
        <filter id={`f-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency={`${0.006 + 0.0006 * Math.sin(t * 0.9)} ${0.009 + 0.0008 * Math.cos(t * 0.7)}`} numOctaves={3} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={warp} xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation={5} />
        </filter>
        <radialGradient id={`g0-${id}`}><stop offset="0" stopColor="rgb(150,255,195)" /><stop offset="0.45" stopColor={`rgb(${RGB.glow})`} stopOpacity={0.55} /><stop offset="1" stopColor={`rgb(${RGB.glow})`} stopOpacity={0} /></radialGradient>
        <radialGradient id={`g1-${id}`}><stop offset="0" stopColor={`rgb(${RGB.green})`} /><stop offset="0.55" stopColor={`rgb(${RGB.green})`} stopOpacity={0.45} /><stop offset="1" stopColor={`rgb(${RGB.green})`} stopOpacity={0} /></radialGradient>
        <radialGradient id={`g2-${id}`}><stop offset="0" stopColor="rgb(2,10,6)" /><stop offset="0.6" stopColor="rgb(2,10,6)" stopOpacity={0.6} /><stop offset="1" stopColor="rgb(2,10,6)" stopOpacity={0} /></radialGradient>
      </defs>
      <g filter={`url(#f-${id})`}>
        {puffs.map((p, i) => (p.a > 0.003 ? <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={`url(#g${p.tone}-${id})`} opacity={Math.min(1, p.a)} /> : null))}
      </g>
    </svg>
  );
};

/** puffs of a vortex around (cx, cy): amount thickens, tight pulls it in, open blows it out; side = -1 behind, +1 in front */
const vortex = (t: number, o: { cx: number; cy: number; amount: number; tight: number; open: number; spin: number; height: number; n: number; seed: number; side: -1 | 1; rMax?: number }): Puff[] => {
  const out: Puff[] = [];
  if (o.amount <= 0.001) return out;
  for (let i = 0; i < o.n; i++) {
    const ang = rnd(i, o.seed) * Math.PI * 2 + t * o.spin * (0.8 + rnd(i, o.seed + 1) * 0.7);
    const depth = Math.sin(ang);
    if ((depth >= 0 ? 1 : -1) !== o.side) continue;
    const R = ((o.rMax ?? 560) - 300 * o.tight) * (0.75 + rnd(i, o.seed + 2) * 0.5) + o.open * (700 + rnd(i, o.seed + 3) * 600);
    const h = (rnd(i, o.seed + 4) - 0.5) * o.height;
    const lift = ((t * (40 + rnd(i, o.seed + 5) * 60) + rnd(i, o.seed + 6) * o.height) % o.height) * 0.25;
    out.push({
      x: o.cx + Math.cos(ang) * R,
      y: o.cy + h - lift + depth * R * 0.22 - o.open * 200,
      r: (150 + rnd(i, o.seed + 7) * 170) * (1 + 0.6 * o.open) * (0.85 + 0.25 * o.tight),
      a: o.amount * (1 - o.open) * (0.45 + rnd(i, o.seed + 8) * 0.55) * (0.7 + 0.3 * Math.abs(depth)),
      tone: (i % 5 === 0 ? 0 : i % 5 === 3 ? 2 : 1) as 0 | 1 | 2,
    });
  }
  return out;
};

/** smoke pillars rolling up off the floor */
const floorPlumes = (t: number, k: number, n = 14, seed = 70): Puff[] =>
  k <= 0.001
    ? []
    : new Array(n).fill(0).map((_, i) => {
        const life = ((t * (0.45 + rnd(i, seed) * 0.35) + rnd(i, seed + 1)) % 1 + 1) % 1;
        return { x: 80 + rnd(i, seed + 2) * 920 + Math.sin(t * 1.3 + i) * 40, y: 1900 - life * 1100, r: 140 + life * 260, a: k * Math.sin(Math.PI * life) * 0.75, tone: (i % 3 === 0 ? 0 : 1) as 0 | 1 };
      });

/** a wall of smoke that fills the frame on the change, then blows apart */
const blast = (t: number, close: number, open: number, n = 22, seed = 90): Puff[] =>
  close <= 0.001 || open >= 0.999
    ? []
    : new Array(n).fill(0).map((_, i) => {
        const ang = rnd(i, seed) * Math.PI * 2 + t * 0.6;
        const d = (1 - close) * 900 + 80 + rnd(i, seed + 1) * 380 + open * 1100;
        return { x: 540 + Math.cos(ang) * d * 0.8, y: 1150 + Math.sin(ang) * d * 1.1, r: 280 + rnd(i, seed + 2) * 260 + open * 200, a: close * (1 - open) * (0.6 + rnd(i, seed + 3) * 0.4), tone: (i % 4 === 0 ? 0 : 1) as 0 | 1 };
      });

/** Glowing green motes. inward 0..1 pulls them in a spiral toward the centre (the transformation). */
const Motes: React.FC<{ cx: number; cy: number; k: number; inward?: number; n?: number; seed?: number }> = ({ cx, cy, k, inward = 0, n = 60, seed = 9 }) => {
  const t = useT();
  if (k <= 0.001) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const sp = 0.4 + rnd(i, seed) * 0.9;
        let x = (rnd(i, seed + 1) * 1080 + Math.sin(t * 0.7 * sp + i) * 30 + 1080) % 1080;
        let y = (((rnd(i, seed + 2) * 1920 - t * 60 * sp) % 1920) + 1920) % 1920;
        if (inward > 0) {
          const ang = Math.atan2(y - cy, x - cx) + inward * 2.4;
          const d = Math.hypot(x - cx, y - cy) * (1 - 0.85 * inward);
          x = cx + Math.cos(ang) * d;
          y = cy + Math.sin(ang) * d;
        }
        const r = 1.5 + rnd(i, seed + 3) * 3.2;
        const al = k * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3 * sp + i * 1.7)));
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r * 5} fill={`rgba(${RGB.glow},${0.12 * al})`} />
            <circle cx={x} cy={y} r={r} fill={`rgba(190,255,215,${al})`} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── characters ──────────────────────────────────────────────────────────
type Pose = { x: number; feet: number; h: number; rot?: number; sx?: number; sy?: number; dy?: number; filter?: string; opacity?: number };
const Char: React.FC<{ img: typeof YELLOW; p: Pose }> = ({ img, p }) => {
  const w = (img.w / img.h) * p.h;
  return (
    <div style={{ position: "absolute", left: p.x - w / 2, top: p.feet - p.h + (p.dy ?? 0), width: w, height: p.h, transformOrigin: "50% 100%", transform: `rotate(${p.rot ?? 0}deg) scale(${p.sx ?? 1}, ${p.sy ?? 1})`, filter: p.filter, opacity: p.opacity ?? 1, zIndex: 3 }}>
      <Img src={staticFile(img.src)} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

/** soft contact shadow on the floor */
const FloorShadow: React.FC<{ x: number; y: number; w: number; k?: number }> = ({ x, y, w, k = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 26, width: w, height: 52, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(0,0,0,${0.75 * k}), rgba(0,0,0,0))`, zIndex: 2 }} />
);

// ─── follower plaque ─────────────────────────────────────────────────────
const Plaque: React.FC<{ x: number; y: number; values: { at: number; v: string }[]; scale: number; opacity: number; rot?: number; glow?: number }> = ({ x, y, values, scale, opacity, rot = 0, glow = 0 }) => {
  const t = useT();
  let i = 0;
  values.forEach((v, k) => {
    if (t >= v.at) i = k;
  });
  const roll = i > 0 ? expo(seg(t, values[i].at, values[i].at + 0.16)) : 1;
  const W = 400;
  const H = 300;
  const num = (v: string, dy: number, al: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 56 + dy, textAlign: "center", fontFamily: ddFonts.display, fontSize: v.length > 4 ? 172 : 200, lineHeight: "200px", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: al }}>{v}</div>
  );
  if (opacity <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, opacity, transform: `scale(${scale}) rotate(${rot}deg)`, zIndex: 5 }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,24,19,0.92), rgba(5,9,7,0.95))", border: `3px solid rgba(${RGB.steel},0.55)`, borderRadius: 18, boxShadow: `0 18px 40px rgba(0,0,0,0.7), 0 0 ${30 + glow * 70}px rgba(${RGB.glow},${0.25 + glow * 0.5})`, overflow: "hidden" }}>
        {i > 0 && roll < 1 && num(values[i - 1].v, -200 * roll, 1 - roll)}
        {num(values[i].v, 200 * (1 - roll), roll)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.3em", color: DD.glow }}>FOLLOWERS</div>
    </div>
  );
};

// ─── quote type ──────────────────────────────────────────────────────────
const TypeLine: React.FC<{ text: string; y: number; size: number; at: number; dur: number; out: number }> = ({ text, y, size, at, dur, out }) => {
  const t = useT();
  if (t < at) return null;
  const n = Math.floor(c01((t - at) / dur) * text.length + 0.001);
  const o = 1 - eo(seg(t, out, out + 0.35));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - 60 * eo(seg(t, out, out + 0.35)), textAlign: "center", fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.08em", color: DD.white, opacity: o, textShadow: `0 0 26px rgba(${RGB.glow},0.55), 0 6px 0 rgba(0,0,0,0.6)`, whiteSpace: "nowrap", zIndex: 2 }}>
      {text.slice(0, n)}
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </div>
  );
};

const Word: React.FC<{ text: string; at: number; size: number; out: number; big?: boolean }> = ({ text, at, size, out, big }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.3));
  const o = 1 - eo(seg(t, out, out + 0.35));
  return (
    <span style={{ display: "inline-block", margin: "0 0.12em", opacity: Math.min(1, p * 2) * o, transform: `scale(${(big ? 1.9 : 1.5) - (big ? 0.9 : 0.5) * p})`, filter: `blur(${((1 - p) * 10).toFixed(1)}px) drop-shadow(0 6px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 ${big ? 40 : 22}px rgba(${RGB.glow},${big ? 0.75 : 0.45}))`, fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
      {text}
    </span>
  );
};

// ─── the film ────────────────────────────────────────────────────────────
export const DdThank1000: React.FC = () => {
  const t = useT();

  // Scene 1 → 2: yellow Danish
  const lean = io(seg(t, 0.9, 1.3)) * (1 - io(seg(t, 1.55, 1.9)));
  const slump = io(seg(t, 1.6, 2.2)) * (1 - expo(seg(t, 2.8, 3.1)));
  const resolve = expo(seg(t, 2.8, 3.1)); // straightens up, determined
  const toCentre = io(seg(t, 2.9, 3.6));
  const vanish = Math.pow(seg(t, 4.15, 4.65), 1.6);
  const breathe = Math.sin(t * 2.6) * 0.008;
  const yellowPose: Pose = {
    x: lerp(380, 540, toCentre) + lean * 14,
    feet: 1640,
    h: 1100,
    rot: lean * 4 - slump * 1.5 + Math.sin(t * 20) * 6 * vanish,
    sx: (1 + slump * 0.03 - resolve * 0.01 * (1 - toCentre)) * Math.cos(vanish * Math.PI * 3) * (1 - vanish * 0.75),
    sy: (1 + breathe - slump * 0.055 + resolve * 0.035 * (1 - seg(t, 3.1, 3.6))) * (1 - vanish * 0.75),
    filter: `saturate(${1 - 0.5 * slump + 0.5 * resolve * 0}) brightness(${(1 - 0.25 * slump) * (1 - 0.3 * seg(t, 3.2, 4.2)) + vanish * 1.5}) drop-shadow(0 0 ${(22 * resolve).toFixed(1)}px rgba(${RGB.glow},${(0.8 * resolve).toFixed(2)}))`,
    opacity: 1 - seg(t, 4.5, 4.7),
  };

  // Scene 3 → 5: Doom Danish
  const rev = eo(seg(t, REVEAL, REVEAL + 0.9));
  const nodTimes = [9.3, 9.85, 10.3, 10.65];
  const nod = nodTimes.reduce((s, a) => s + Math.sin(Math.PI * seg(t, a, a + 0.22)), 0);
  const proud = Math.sin(Math.PI * seg(t, 10.95, 11.7));
  const toSide = io(seg(t, 8.55, 9.1)) * (1 - io(seg(t, 11.5, 12.2)));
  const doomH = lerp(1000, 900, io(seg(t, 11.5, 12.2)));
  const doomPose: Pose = {
    x: lerp(540, 330, toSide),
    feet: lerp(lerp(1760, 1690, io(seg(t, 8.55, 9.1))), 1740, io(seg(t, 11.5, 12.2))),
    h: doomH,
    rot: Math.sin(t * 1.3) * 0.6 - proud * 2.5,
    sx: (0.92 + 0.08 * rev) * (1 + Math.sin(t * 2.2) * 0.004),
    sy: (0.92 + 0.08 * rev) * (1 + Math.sin(t * 2.2 + 0.5) * 0.008 + proud * 0.035) * (1 - 0.018 * nod),
    filter: `brightness(${(0.05 + 0.95 * eo(seg(t, REVEAL + 0.15, REVEAL + 1.1))).toFixed(3)}) drop-shadow(0 0 ${(30 - 16 * rev).toFixed(1)}px rgba(${RGB.glow},0.75))`,
    opacity: c01((t - REVEAL + 0.05) / 0.2),
  };

  // world
  const dark = seg(t, 3.2, 4.3); // the room loses its light
  const green = seg(t, 4.4, 5.6); // the green room arrives
  const smokeAmount = eo(seg(t, 3.0, 4.5));
  const smokeOpen = eo(seg(t, REVEAL, REVEAL + 1.4));
  const end = seg(t, 11.6, 12.4);
  const vx = { cx: 540, cy: 1150, amount: eo(seg(t, 2.85, 3.8)), tight: io(seg(t, 3.2, 4.6)), open: smokeOpen, spin: 1.2 + 2.6 * seg(t, 3.0, 4.6), height: 1150, n: 44, seed: 3 };
  const mistK = eo(seg(t, REVEAL + 0.4, REVEAL + 1.6)) * (0.55 + 0.25 * end);
  const mist = { cx: doomPose.x, cy: 1380, amount: mistK, tight: 0, open: 0, spin: 0.55, height: 700, n: 30, seed: 17, rMax: 520 };
  const plumes = seg(t, 2.9, 3.6) * (1 - seg(t, REVEAL, REVEAL + 0.8)) + 0.35 * seg(t, REVEAL + 0.5, REVEAL + 1.5) * (1 - 0.3 * end);
  const wall = io(seg(t, 4.2, 4.85));
  const wallDark = io(seg(t, 4.0, 4.6));
  const fade = io(seg(t, 13.6, 14.45));
  const sh = shake(t, REVEAL, 14, 0.5) + shake(t, 10.95, 8, 0.35);
  const push = 1 + 0.05 * io(seg(t, 11.8, 14.5));

  // plaque: scene 1 (30+), scene 4 (counting up)
  const p1 = eo(seg(t, 0.3, 0.75)) * (1 - eo(seg(t, 2.9, 3.3)));
  const p4in = expo(seg(t, 8.65, 9.0));
  const p4 = p4in * (1 - eo(seg(t, 11.5, 11.9)));
  const hit = 10.95;
  const pop = Math.sin(Math.PI * seg(t, hit, hit + 0.35));
  const bump = nodTimes.reduce((s, a) => s + Math.sin(Math.PI * seg(t, a, a + 0.18)), 0);
  const wobble = t > hit ? Math.sin((t - hit) * 18) * 5 * Math.exp(-(t - hit) * 3) : 0;

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px) scale(${push})` }}>
        {/* scene 1–2 room: near black, one cold light */}
        <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 55%, #15191C 0%, #08090B 60%, #020203 100%)", opacity: 1 - green }} />
        <Spot x={lerp(380, 540, toCentre)} k={(1 - 0.55 * slump - 0.25 * Math.max(0, Math.sin(t * 40)) * seg(t, 1.6, 1.8) * (1 - seg(t, 1.8, 1.81))) * (1 - dark) * (1 - green)} rgb="200,214,230" floorY={1640} />
        {/* green room */}
        <AbsoluteFill style={{ opacity: green * (1 - 0.55 * end) }}>
          <DoomBg mood={t < 11.6 ? "storm" : "void"} seed={4} />
        </AbsoluteFill>
        <Spot x={doomPose.x} k={green * (1 - 0.4 * end) * 1.4} rgb={RGB.glow} floorY={doomPose.feet} />
        {/* rim of green behind the transformation */}
        <AbsoluteFill style={{ background: `radial-gradient(40% 30% at 50% 55%, rgba(${RGB.glow},${0.28 * smokeAmount * (1 - smokeOpen)}), transparent)`, mixBlendMode: "screen" }} />

        {/* scene 3 quote, behind the character */}
        <TypeLine text="HELL ANSWERS" y={290} size={146} at={5.45} dur={0.4} out={6.75} />
        <TypeLine text="TO ME..." y={445} size={146} at={5.85} dur={0.3} out={6.77} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", whiteSpace: "nowrap", zIndex: 2 }}>
          <Word text="FOR" at={6.95} size={175} out={8.6} />
          <Word text="I." at={7.2} size={175} out={8.62} />
          <Word text="AM." at={7.45} size={175} out={8.64} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 455, textAlign: "center", whiteSpace: "nowrap", zIndex: 2 }}>
          <Word text="DOOM" at={7.85} size={340} out={8.7} big />
        </div>

        {/* smoke behind the character */}
        <SmokeSvg id="back" z={2} puffs={[...vortex(t, { ...vx, side: -1 }), ...vortex(t, { ...mist, side: -1 })]} />
        {/* characters */}
        {t < 4.7 && <FloorShadow x={yellowPose.x} y={1640} w={390} k={1 - dark} />}
        {t < 4.7 && <Char img={YELLOW} p={yellowPose} />}
        {t >= REVEAL - 0.05 && <FloorShadow x={doomPose.x} y={doomPose.feet} w={520} />}
        {t >= REVEAL - 0.05 && <Char img={DOOM} p={doomPose} />}
        {/* low mist at the feet (also hides the cut-off boots of the source art) */}
        <div style={{ position: "absolute", left: -100, right: -100, top: 1580, height: 400, background: `linear-gradient(180deg, rgba(${RGB.green},0) 0%, rgba(${RGB.green},${0.35 * green}) 35%, rgba(4,10,7,${0.9 * green}) 75%)`, filter: "blur(10px)", zIndex: 4 }} />
        {new Array(5).fill(0).map((_, i) => {
          const x = ((rnd(i, 31) * 1400 + t * (30 + rnd(i, 32) * 40) * (i % 2 ? 1 : -1)) % 1600 + 1600) % 1600 - 260;
          return <div key={i} style={{ position: "absolute", left: x - 300, top: 1610 + rnd(i, 33) * 120, width: 600, height: 200, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${RGB.glow},${0.22 * green}), rgba(${RGB.glow},0))`, filter: "blur(16px)", zIndex: 4, mixBlendMode: "screen" }} />;
        })}

        {/* smoke in front: vortex front half, floor plumes, the closing wall */}
        <SmokeSvg id="front" z={6} puffs={[...vortex(t, { ...vx, side: 1 }), ...vortex(t, { ...mist, side: 1 }), ...floorPlumes(t, plumes)]} />
        <SmokeSvg id="dark" z={6} blend="normal" warp={190} puffs={blast(t, wallDark, smokeOpen, 14, 120).map((p) => ({ ...p, tone: 2, a: p.a * 0.85 }))} />
        <SmokeSvg id="wall" z={7} warp={190} puffs={blast(t, wall, smokeOpen)} />
        {/* motes; they part on the reveal */}
        <AbsoluteFill style={{ zIndex: 6 }}>

          <Motes cx={540} cy={1100} k={seg(t, 3.0, 3.6) * (1 - seg(t, 4.5, 4.8))} inward={io(seg(t, 3.3, 4.6))} n={70} seed={12} />
          <Motes cx={540} cy={1000} k={seg(t, REVEAL, REVEAL + 0.6)} n={50} seed={21} />
        </AbsoluteFill>
        {/* lights die before the change */}
        <AbsoluteFill style={{ background: "#000", opacity: 0.5 * dark * (1 - green), zIndex: 5 }} />

        {/* follower plaque */}
        <Plaque x={720} y={780} values={[{ at: 0, v: "30+" }]} scale={0.75 + 0.12 * eo(seg(t, 0.3, 0.75)) - 0.04 * slump} opacity={p1} rot={-3 * slump} />
        {t > 8.5 && (
          <Plaque
            x={720}
            y={780}
            values={[{ at: 0, v: "30+" }, { at: 9.3, v: "100" }, { at: 9.85, v: "250" }, { at: 10.3, v: "500" }, { at: 10.65, v: "750" }, { at: hit, v: "1000+" }]}
            scale={(1.6 - 0.6 * p4in) * (1 + 0.06 * bump + 0.28 * pop)}
            opacity={Math.min(1, p4in * 2) * (p4 / Math.max(0.001, p4in))}
            rot={wobble}
            glow={c01(pop + (t > hit ? 0.5 : 0))}
          />
        )}
        <Shock at={hit} x={720} y={780} r={620} />
        <Motes cx={720} cy={780} k={seg(t, hit, hit + 0.2) * (1 - seg(t, 11.4, 11.9))} n={36} seed={41} />

        {/* scene 5 */}
        <SteelTitle text="THANK" y={250} size={300} at={12.0} sweepAt={12.75} />
        <SteelTitle text="YOU!" y={545} size={300} at={12.3} sweepAt={12.95} />
        <Motes cx={540} cy={900} k={0.8 * end} n={44} seed={57} />

        <Shock at={REVEAL} x={540} y={1200} r={1000} />
        <Flash at={4.62} k={0.85} len={0.5} />
        <Flash at={hit} k={0.35} len={0.3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: fade, zIndex: 20 }} />

      {/* sound */}
      <Audio src={staticFile("audio/bgm-dd-thank-1000.wav")} volume={0.9} />
      <Sfx at={1.55} src={DSFX.breath} vol={0.8} />
      <Sfx at={2.85} src={DSFX.swell} vol={0.3} />
      <Sfx at={3.0} src={DSFX.riserShort} vol={0.35} />
      <Sfx at={4.05} src={DSFX.whooshA} vol={0.4} />
      <Sfx at={REVEAL - 0.02} src={DSFX.braam} vol={0.32} />
      <Sfx at={5.45} src={DSFX.whooshC} vol={0.18} />
      <Sfx at={6.95} src={DSFX.hitA} vol={0.35} />
      <Sfx at={7.2} src={DSFX.hitB} vol={0.35} />
      <Sfx at={7.45} src={DSFX.slashA} vol={0.32} />
      <Sfx at={7.85} src={DSFX.slashB} vol={0.7} />
      <Sfx at={8.65} src={DSFX.lock} vol={0.35} />
      <Sfx at={9.3} src={DSFX.tickA} vol={0.5} />
      <Sfx at={9.85} src={DSFX.tickB} vol={0.5} />
      <Sfx at={10.3} src={DSFX.click} vol={0.5} />
      <Sfx at={10.65} src={DSFX.tickC} vol={0.5} />
      <Sfx at={hit} src={DSFX.stingA} vol={0.45} />
      <Sfx at={12.0} src={DSFX.shimmer} vol={0.45} />
    </AbsoluteFill>
  );
};
