import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, random, Sequence, staticFile, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* Deepavali explainer (deepavali): flat 2D / 2.5D, warm night palette, diyas, fireworks.
   Photos live in public/diwali/ — movie stills from the user first, then free-licensed paintings/photos,
   then a drawn card, so every scene renders before the stills arrive. Every `at` is seconds from shot start. */

const GOLD = "#FFC94A";
const SAFFRON = "#FF8A1E";
const CREAM = "#FFF4DC";
const MAROON = "#5A0F1E";
const INK = "#140A0C";
const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";

const hasFile = (p: string) => getStaticFiles().some((f) => f.name === p);
/** first file that exists, or null */
const pick = (...c: string[]) => c.find((p) => hasFile(p)) ?? null;
const n = (props: Record<string, unknown>, k: string, d: number) => (typeof props[k] === "number" ? (props[k] as number) : d);

const popIn = (t: number, at: number, len = 0.35) => (t < at ? 0 : Easing.out(Easing.back(1.8))(Math.min(1, (t - at) / len)));
const slam = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.18));

const SFX = {
  pop: "audio/sfx/pop.wav",
  whoosh: "audio/sfx/whoosh.wav",
  chime: "audio/sfx/chime.wav",
  stamp: "audio/sfx/stamp.wav",
  sting: "audio/sfx/sting.wav",
  match: "audio/sfx/match-strike.wav",
  firecracker: "audio/sfx/firecracker.wav",
  bell: "audio/sfx/temple-bell.wav",
  conch: "audio/sfx/conch.wav",
  coins: "audio/sfx/coins.wav",
  arrow: "audio/sfx/arrow.wav",
};
/** One-shot sound effect; falls back to `alt` if the Diwali sound isn't there. */
const Sfx: React.FC<{ at: number; src: string; vol?: number; alt?: string }> = ({ at, src, vol = 0.4, alt }) => {
  const { fps } = useVideoConfig();
  const file = hasFile(src) ? src : alt && hasFile(alt) ? alt : null;
  if (!file || at < 0) return null;
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(file)} volume={vol} />
    </Sequence>
  );
};

type MascotSpec = { pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none"; at?: number; speech?: { at: number; until?: number; ml: string; en?: string; side?: "left" | "right" } };
const Danish: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.1} glow={DANISH_GOLD} speech={m.speech} />;
const Jack: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.2} glow={JACK_RED} bob={0.6} speech={m.speech} />;

// ─── photo sources (user's movie stills → free paintings → drawn) ─────────
const P = (f: string) => `diwali/${f}`;
const IMG = {
  poster: () => pick(P("ramayana-poster.jpg"), P("ramayana-poster.png"), P("ram.jpg"), P("ravi-varma-rama.jpg")),
  ram: () => pick(P("ram.jpg"), P("ram.png"), P("ravi-varma-rama.jpg")),
  ravana: () => pick(P("ravana.jpg"), P("ravana.png"), P("ravana-painting.jpg")),
  sita: () => pick(P("sita.jpg"), P("sita.png")),
  lakshmana: () => pick(P("lakshmana.jpg"), P("lakshmana.png")),
  trio: () => pick(P("rama-sita-lakshmana.jpg"), P("ram-sita-lakshmana.jpg"), P("ravi-varma-rama.jpg"), P("ram.jpg")),
  battle: () => pick(P("ram-vs-ravana-crop.jpg")),
  ayodhya: () => pick(P("ayodhya.jpg")),
  deepotsav: () => pick(P("ayodhya-deepotsav.jpg")),
  krishna: () => pick(P("krishna-narakasura.jpg")),
  lakshmi: () => pick(P("lakshmi.jpg")),
  mahavira: () => pick(P("mahavira.jpg")),
  golden: () => pick(P("golden-temple-diwali.jpg")),
  diyas: () => pick(P("diya-row.jpg"), P("rangoli.jpg")),
  fireworks: () => pick(P("diwali-fireworks.jpg")),
  rangoli: () => pick(P("rangoli.jpg")),
};

// ─── background: deep indigo → maroon night, stars, rising embers, faint rangoli ──
const NightBg: React.FC<{ tint?: string; glow?: string; children?: React.ReactNode; rangoli?: boolean; embers?: boolean }> = ({ tint = "#2A1240", glow = "255,170,80", children, rangoli = true, embers = true }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 75% at 50% 35%, ${tint} 0%, #170A1E 58%, #08040A 100%)`, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(40).fill(0).map((_, i) => {
          const x = (i * 211) % 1080;
          const y = 60 + ((i * 337) % 1100);
          const tw = 0.2 + 0.25 * Math.sin(t * 2.2 + i * 1.3);
          return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#FFE9C4" opacity={tw} />;
        })}
      </svg>
      {rangoli && <Rangoli x={540} y={1980} r={520} opacity={0.12} spin={t * 4} />}
      <AbsoluteFill style={{ background: `radial-gradient(70% 35% at 50% 100%, rgba(${glow},0.22), transparent 70%)` }} />
      {embers && <Particles count={30} color={glow} size={[1.5, 4]} seed={`dw-${tint}`} speed={0.7} glow rise />}
      {children}
    </AbsoluteFill>
  );
};

/** A kolam / rangoli mandala (flat SVG). */
const Rangoli: React.FC<{ x: number; y: number; r: number; opacity?: number; spin?: number; colors?: string[] }> = ({ x, y, r, opacity = 1, spin = 0, colors = [SAFFRON, "#E8336D", GOLD, "#2BB3A3", "#7B4BD8"] }) => (
  <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{ position: "absolute", left: x - r, top: y - r, opacity, transform: `rotate(${spin}deg)` }}>
    {colors.map((c, k) => {
      const rr = 92 - k * 17;
      const petals = 8 + k * 2;
      return (
        <g key={k}>
          {new Array(petals).fill(0).map((_, i) => (
            <ellipse key={i} cx={0} cy={-rr * 0.62} rx={rr * 0.16} ry={rr * 0.36} fill={c} transform={`rotate(${(i * 360) / petals + k * 11})`} />
          ))}
        </g>
      );
    })}
    <circle r={10} fill={CREAM} />
  </svg>
);

/** Clay diya with a flickering flame. (x, y) = bottom centre. lit 0..1 */
export const Diya: React.FC<{ x: number; y: number; w: number; lit?: number; seed?: number; glow?: number }> = ({ x, y, w, lit = 1, seed = 0, glow = 1 }) => {
  const t = useT();
  const fl = 1 + 0.08 * Math.sin(t * 17 + seed * 3.1) + 0.05 * Math.sin(t * 29 + seed);
  const sway = 4 * Math.sin(t * 6 + seed * 2);
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x - w, top: y - h * 2.2, width: w * 2, height: h * 2.2, pointerEvents: "none" }}>
      {lit > 0 && <div style={{ position: "absolute", left: w * 0.1, top: -w * 0.3, width: w * 1.8, height: w * 1.8, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,190,80,${0.55 * lit * glow}), rgba(255,140,40,${0.18 * lit * glow}) 55%, transparent)` }} />}
      <svg width={w * 2} height={h * 2.2} viewBox="-100 -150 200 220" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {lit > 0 && (
          <g transform={`translate(${sway * 0.3},0) scale(${lit})`} style={{ transformOrigin: "0px -8px" }}>
            <path d={`M0,-8 C-22,-30 -14,-70 ${sway},-${105 * fl} C14,-70 22,-30 0,-8 Z`} fill="#FFB12B" />
            <path d={`M0,-10 C-11,-28 -7,-52 ${sway * 0.6},-${74 * fl} C7,-52 11,-28 0,-10 Z`} fill="#FFF2B0" />
          </g>
        )}
        <path d="M-92,-8 Q-80,58 0,62 Q80,58 92,-8 Q60,10 0,12 Q-60,10 -92,-8 Z" fill="#B5502A" />
        <path d="M-92,-8 Q-60,10 0,12 Q60,10 92,-8 Q60,-22 0,-22 Q-60,-22 -92,-8 Z" fill="#7A2E14" />
        <path d="M-70,22 Q0,44 70,22" stroke="#F6C453" strokeWidth={6} fill="none" strokeDasharray="10 9" />
        <path d="M86,-10 Q104,-14 108,-2" stroke="#B5502A" strokeWidth={14} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

/** A firework burst at shot-local time `at`. */
const Firework: React.FC<{ at: number; x: number; y: number; r?: number; color?: string; count?: number; seed?: string }> = ({ at, x, y, r = 260, color = "255,200,90", count = 28, seed = "fw" }) => {
  const t = useT();
  const p = (t - at) / 1.5;
  if (p < 0 || p > 1) return null;
  const e = Easing.out(Easing.cubic)(p);
  const fade = 1 - Easing.in(Easing.quad)(p);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {p < 0.15 && <circle cx={x} cy={y} r={r * 0.35 * (1 - p / 0.15)} fill={`rgba(255,250,220,${0.8 * (1 - p / 0.15)})`} />}
      {new Array(count).fill(0).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + random(`${seed}${i}`) * 0.2;
        const rr = r * (0.75 + random(`${seed}r${i}`) * 0.35) * e;
        const gx = x + Math.cos(a) * rr;
        const gy = y + Math.sin(a) * rr + 90 * p * p;
        const tx = x + Math.cos(a) * rr * 0.72;
        const ty = y + Math.sin(a) * rr * 0.72 + 70 * p * p;
        return (
          <g key={i} opacity={fade}>
            <line x1={tx} y1={ty} x2={gx} y2={gy} stroke={`rgba(${color},0.7)`} strokeWidth={3} strokeLinecap="round" />
            <circle cx={gx} cy={gy} r={5 * (1 - p * 0.5)} fill={`rgb(${color})`} style={{ filter: `drop-shadow(0 0 6px rgb(${color}))` }} />
          </g>
        );
      })}
    </svg>
  );
};

/** Golden sparkles twinkling around a point. */
const Sparkles: React.FC<{ x: number; y: number; w: number; h: number; at?: number; count?: number; seed?: string; color?: string }> = ({ x, y, w, h, at = 0, count = 14, seed = "sp", color = "#FFE7A0" }) => {
  const t = useT();
  if (t < at) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const px = x - w / 2 + random(`${seed}x${i}`) * w;
        const py = y - h / 2 + random(`${seed}y${i}`) * h;
        const ph = random(`${seed}p${i}`) * 6.28;
        const s = Math.max(0, Math.sin((t - at) * 4 + ph)) * Math.min(1, (t - at) * 3);
        const r = 10 + random(`${seed}r${i}`) * 16;
        return <path key={i} d={`M${px},${py - r * s} L${px + r * 0.22 * s},${py} L${px},${py + r * s} L${px - r * 0.22 * s},${py} Z M${px - r * s},${py} L${px},${py + r * 0.22 * s} L${px + r * s},${py} L${px},${py - r * 0.22 * s} Z`} fill={color} opacity={s} />;
      })}
    </svg>
  );
};

/** Big headline: Malayalam with a small English line. */
const Headline: React.FC<{ at: number; ml: string; en?: string; y: number; size?: number; color?: string; until?: number; right?: number }> = ({ at, ml, en, y, size = 96, color = CREAM, until, right = 30 }) => {
  const t = useT();
  const s = popIn(t, at);
  const out = until !== undefined ? 1 - ramp(t, until, until + 0.25) : 1;
  if (s <= 0 || out <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 30, right, textAlign: "center", transform: `scale(${s})`, opacity: Math.min(1, s * 1.6) * out, zIndex: 8 }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.15, color, WebkitTextStroke: "7px #1A0A0E", paintOrder: "stroke fill", textShadow: "0 0 30px rgba(255,170,60,0.55), 0 8px 0 rgba(0,0,0,0.35)" }}>{ml}</div>
      {en && <div style={{ marginTop: 6, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.18em", color: GOLD, textShadow: "0 3px 12px rgba(0,0,0,0.85)" }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Rubber stamp that slams in. */
const StampTag: React.FC<{ at: number; text: string; x: number; y: number; color?: string; rot?: number; size?: number; ml?: boolean }> = ({ at, text, x, y, color = "#E53935", rot = -10, size = 70, ml }) => {
  const t = useT();
  if (t < at) return null;
  const k = slam(t, at);
  const sc = 2.2 - 1.2 * Easing.in(Easing.quad)(k);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, k * 2), padding: "8px 28px", border: `8px solid ${color}`, borderRadius: 16, fontFamily: ml ? fonts.ml : fonts.latin, fontWeight: 900, fontSize: size, letterSpacing: ml ? 0 : "0.08em", color, background: "rgba(20,8,10,0.55)", whiteSpace: "nowrap", zIndex: 20 }}>
      {text}
    </div>
  );
};

/** Label chip: Malayalam + small English. */
const Tag: React.FC<{ at: number; x: number; y: number; ml: string; en?: string; color?: string; size?: number }> = ({ at, x, y, ml, en, color = GOLD, size = 44 }) => {
  const t = useT();
  const s = popIn(t, at);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, textAlign: "center", zIndex: 9, whiteSpace: "nowrap" }}>
      <div style={{ display: "inline-block", padding: "8px 26px 10px", borderRadius: 999, background: "rgba(20,8,14,0.78)", border: `3px solid ${color}`, fontFamily: fonts.ml, fontWeight: 800, fontSize: size, color: CREAM, boxShadow: `0 0 24px ${color}55` }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: size * 0.48, letterSpacing: "0.14em", color, marginTop: 4, textShadow: "0 2px 8px #000" }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Drawn stand-in when a photo is missing: warm card with a symbol and a label. */
const DrawnCard: React.FC<{ icon: Icon; label?: string; tint?: string }> = ({ icon, label, tint = "#7A2030" }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 70% at 50% 40%, ${tint}, #1A070C)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
    <Symbol icon={icon} size={190} />
    {label && <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 52, color: CREAM, textAlign: "center", padding: "0 20px" }}>{label}</div>}
  </div>
);

/** Ornate gold-framed photo that pops in, slow Ken Burns. */
const Framed: React.FC<{ src: string | null; x: number; y: number; w: number; h: number; at?: number; rot?: number; pos?: string; icon?: Icon; label?: string; caption?: string; captionEn?: string; dim?: number; kb?: number; tint?: string; enter?: "pop" | "slideL" | "slideR" | "drop"; border?: string }> = ({ src, x, y, w, h, at = 0, rot = 0, pos = "50% 30%", icon = "lamp", label, caption, captionEn, dim = 0, kb = 0.04, tint, enter = "pop", border = GOLD }) => {
  const t = useT();
  const s = enter === "pop" ? popIn(t, at, 0.4) : t < at ? 0 : Easing.out(Easing.cubic)(Math.min(1, (t - at) / 0.45));
  if (s <= 0) return null;
  const dx = enter === "slideL" ? (1 - s) * -900 : enter === "slideR" ? (1 - s) * 900 : 0;
  const dy = enter === "drop" ? (1 - s) * -1200 : 0;
  const sc = enter === "pop" ? s : 1;
  return (
    <div style={{ position: "absolute", left: x - w / 2 + dx, top: y - h / 2 + dy, width: w, height: h, transform: `rotate(${rot}deg) scale(${sc})`, zIndex: 4 }}>
      <div style={{ position: "absolute", inset: -14, borderRadius: 22, background: `linear-gradient(135deg, #FFE6A0, ${border} 30%, #A8701E 60%, #FFE0A0)`, boxShadow: "0 26px 70px rgba(0,0,0,0.65), 0 0 40px rgba(255,180,60,0.35)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden", background: "#120608" }}>
        {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + kb * Math.max(0, t - at)})` }} /> : <DrawnCard icon={icon} label={label} tint={tint} />}
        {dim > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(8,4,6,${dim})` }} />}
      </div>
      {caption && (
        <div style={{ position: "absolute", left: -20, right: -20, bottom: -36, textAlign: "center" }}>
          <div style={{ display: "inline-block", padding: "6px 24px 8px", borderRadius: 12, background: MAROON, border: `3px solid ${GOLD}`, fontFamily: fonts.ml, fontWeight: 800, fontSize: Math.min(46, w * 0.11), color: CREAM, whiteSpace: "nowrap" }}>{caption}</div>
          {captionEn && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 22, letterSpacing: "0.14em", color: GOLD, marginTop: 2, textShadow: "0 2px 6px #000" }}>{captionEn.toUpperCase()}</div>}
        </div>
      )}
    </div>
  );
};

// ─── symbols (flat SVG icons) ────────────────────────────────────────────
type Icon = "lamp" | "bow" | "chakra" | "lotus" | "faiths" | "onam" | "vishu" | "holi" | "star" | "moon" | "book" | "question";
const Symbol: React.FC<{ icon: Icon; size: number; spin?: number }> = ({ icon, size, spin = 0 }) => {
  const s = size;
  const box = (c: React.ReactNode) => (
    <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
      {c}
    </svg>
  );
  switch (icon) {
    case "bow":
      return box(
        <g stroke={GOLD} strokeWidth={5} fill="none" strokeLinecap="round">
          <path d="M-14,-44 Q30,0 -14,44" />
          <line x1={-14} y1={-44} x2={-14} y2={44} strokeWidth={2} stroke={CREAM} />
          <line x1={-30} y1={0} x2={40} y2={0} stroke={CREAM} strokeWidth={3} />
          <path d="M40,0 L30,-7 M40,0 L30,7" stroke={CREAM} />
          <path d="M-30,0 L-38,-6 M-30,0 L-38,6" stroke={SAFFRON} />
        </g>,
      );
    case "chakra":
      return box(
        <g transform={`rotate(${spin})`}>
          {new Array(12).fill(0).map((_, i) => (
            <path key={i} d="M0,-46 L6,-30 L-6,-30 Z" fill={GOLD} transform={`rotate(${i * 30})`} />
          ))}
          <circle r={30} fill="none" stroke={GOLD} strokeWidth={6} />
          <circle r={12} fill={SAFFRON} />
          {new Array(6).fill(0).map((_, i) => (
            <line key={i} x1={0} y1={-28} x2={0} y2={28} stroke={GOLD} strokeWidth={3} transform={`rotate(${i * 30})`} />
          ))}
        </g>,
      );
    case "lotus":
      return box(
        <g>
          {[-60, -30, 0, 30, 60].map((a, i) => (
            <path key={i} d="M0,20 C-16,0 -12,-26 0,-42 C12,-26 16,0 0,20 Z" fill={i % 2 ? "#F48FB1" : "#EC407A"} stroke="#FCE4EC" strokeWidth={2} transform={`rotate(${a} 0 20)`} />
          ))}
          <ellipse cx={0} cy={26} rx={40} ry={8} fill="#2E7D32" />
        </g>,
      );
    case "faiths":
      return box(
        <g>
          {[-30, 0, 30].map((x, i) => (
            <g key={i} transform={`translate(${x},${i === 1 ? -6 : 8}) scale(0.42)`}>
              <path d="M-92,-8 Q-80,58 0,62 Q80,58 92,-8 Q60,10 0,12 Q-60,10 -92,-8 Z" fill="#B5502A" />
              <path d="M0,-8 C-22,-30 -14,-70 0,-105 C14,-70 22,-30 0,-8 Z" fill="#FFB12B" />
            </g>
          ))}
        </g>,
      );
    case "onam":
      return box(
        <g>
          {["#F9A825", "#E65100", "#C2185B", "#FFEB3B", "#43A047"].map((c, i) => (
            <circle key={i} r={46 - i * 9} fill={c} />
          ))}
          {new Array(8).fill(0).map((_, i) => (
            <ellipse key={i} cx={0} cy={-30} rx={5} ry={12} fill="#FFF8E1" transform={`rotate(${i * 45})`} />
          ))}
        </g>,
      );
    case "vishu":
      return box(
        <g>
          {new Array(9).fill(0).map((_, i) => (
            <g key={i} transform={`translate(${-28 + (i % 3) * 28},${-30 + Math.floor(i / 3) * 24})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx={0} cy={-7} rx={4.5} ry={8} fill="#FFD600" transform={`rotate(${a})`} />
              ))}
            </g>
          ))}
          <path d="M-40,-46 Q0,-60 40,-46" stroke="#33691E" strokeWidth={5} fill="none" />
        </g>,
      );
    case "holi":
      return box(
        <g>
          {[
            [-18, -12, "#E91E63"],
            [16, -16, "#2196F3"],
            [-10, 18, "#FFEB3B"],
            [20, 16, "#4CAF50"],
            [0, 0, "#9C27B0"],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={22 - i * 2} fill={c as string} opacity={0.88} />
          ))}
        </g>,
      );
    case "star":
      return box(
        <g>
          <polygon points="0,-46 11,-14 45,-14 18,6 28,40 0,20 -28,40 -18,6 -45,-14 -11,-14" fill={GOLD} stroke="#FFF3C4" strokeWidth={3} />
        </g>,
      );
    case "moon":
      return box(
        <g>
          <circle r={40} fill="#B9F6CA" />
          <circle cx={16} cy={-8} r={34} fill="#2C1640" />
          <polygon points="30,-12 34,-2 45,-2 36,5 40,15 30,9 20,15 24,5 15,-2 26,-2" fill="#B9F6CA" />
        </g>,
      );
    case "book":
      return box(
        <g>
          <path d="M-46,-30 Q-24,-40 0,-30 L0,36 Q-24,26 -46,36 Z" fill={CREAM} stroke={MAROON} strokeWidth={3} />
          <path d="M46,-30 Q24,-40 0,-30 L0,36 Q24,26 46,36 Z" fill="#FFE9B8" stroke={MAROON} strokeWidth={3} />
        </g>,
      );
    case "question":
      return box(<text y={30} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={90} fill={GOLD}>?</text>);
    default:
      return box(
        <g transform="scale(0.5)">
          <path d="M-92,-8 Q-80,58 0,62 Q80,58 92,-8 Q60,10 0,12 Q-60,10 -92,-8 Z" fill="#B5502A" />
          <path d="M0,-8 C-22,-30 -14,-70 0,-105 C14,-70 22,-30 0,-8 Z" fill="#FFB12B" />
          <path d="M0,-10 C-11,-28 -7,-52 0,-74 C7,-52 11,-28 0,-10 Z" fill="#FFF2B0" />
        </g>,
      );
  }
};

// ═══ scenes ══════════════════════════════════════════════════════════════

// 1 · diyaHook: darkness → match strike → one diya → fireworks + big "?"
const DiyaHook: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const lightAt = n(props, "lightAt", 0.45);
  const qAt = n(props, "qAt", 1.35);
  const reveal = ramp(t, lightAt, lightAt + 0.9);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: reveal }}>
        <NightBg tint="#3A1430" />
      </AbsoluteFill>
      <Sfx at={0.12} src={SFX.match} vol={0.6} alt={SFX.whoosh} />
      {t > 0.12 && t < lightAt + 0.15 && <div style={{ position: "absolute", left: 540 - 45, top: 1000 - 45, width: 90, height: 90, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,246,200,${0.6 + 0.4 * Math.sin(t * 60)}), rgba(255,160,40,0.5), transparent)` }} />}
      <GodRays x={540} y={980} color="255,200,110" strength={0.7 * reveal} count={10} />
      <Diya x={540} y={1120} w={170} lit={ramp(t, lightAt, lightAt + 0.25)} glow={1.4} />
      <Firework at={qAt - 0.25} x={260} y={520} color="255,190,80" seed="h1" />
      <Firework at={qAt + 0.1} x={820} y={430} color="255,120,160" seed="h2" />
      <Firework at={qAt + 0.6} x={560} y={330} r={200} color="140,220,255" seed="h3" />
      <Sfx at={qAt - 0.25} src={SFX.firecracker} vol={0.4} alt={SFX.pop} />
      <Sfx at={qAt + 0.6} src={SFX.firecracker} vol={0.3} alt={SFX.pop} />
      {(() => {
        const s = popIn(t, qAt, 0.4);
        return s > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 300, color: GOLD, transform: `scale(${s}) rotate(${Math.sin(t * 3) * 6}deg)`, textShadow: "0 0 50px rgba(255,180,60,0.8), 0 12px 0 rgba(0,0,0,0.4)" }}>?</div> : null;
      })()}
      <Danish m={{ pose: "curious", x: 860, y: 1920, h: 560, enter: "slideR", at: 0.7, flip: true }} />
    </AbsoluteFill>
  );
};

// 2 · jackSure: Jack is SURE it's only Ram's return — poster pops, ✔ stamp
const JackSure: React.FC<SceneProps> = ({ props }) => {
  const posterAt = n(props, "posterAt", 1.85);
  const tickAt = n(props, "tickAt", 3.85);
  return (
    <NightBg tint="#3A1A10" glow="255,160,90">
      <Framed src={IMG.poster()} x={735} y={830} w={480} h={680} at={posterAt} rot={4} icon="bow" label="രാമായണം" caption="ശ്രീരാമന്റെ തിരിച്ചുവരവ്" captionEn="Ram returns to Ayodhya" pos="50% 25%" />
      <Sfx at={posterAt} src={SFX.whoosh} vol={0.35} />
      <StampTag at={tickAt} text="✔ EASY!" x={720} y={560} color="#4CD964" rot={-12} size={64} />
      <Sfx at={tickAt} src={SFX.stamp} vol={0.5} />
      <Jack m={{ pose: "overconfident", x: 280, y: 1920, h: 800, enter: "slideL", at: 0.1, speech: { at: 0.45, until: posterAt + 1.0, ml: "ഇതാർക്കാ അറിയാത്തത്!", en: "Who doesn't know this?", side: "right" } }} />
    </NightBg>
  );
};

// 3 · onlyStory: the ✔ becomes "?", poster slides away, mystery story cards fan out
const OnlyStory: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const qAt = n(props, "qAt", 0.6);
  const awayAt = n(props, "awayAt", 1.9);
  const nokkamAt = n(props, "nokkamAt", 3.7);
  const away = ramp(t, awayAt, awayAt + 0.5);
  const qs = popIn(t, qAt);
  return (
    <NightBg tint="#24143E" glow="200,170,255">
      {[0, 1, 2].map((i) => {
        const s = popIn(t, awayAt + 0.25 + i * 0.18, 0.45);
        if (s <= 0) return null;
        const rot = (i - 1) * 12;
        return (
          <div key={i} style={{ position: "absolute", left: 540 - 170 + (i - 1) * 230, top: 560 + Math.abs(i - 1) * 50, width: 340, height: 480, transform: `rotate(${rot}deg) scale(${s})`, borderRadius: 24, background: `linear-gradient(160deg, #7A2238, ${MAROON})`, border: `6px solid ${GOLD}`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>
            <Rangoli x={170} y={240} r={150} opacity={0.25} spin={t * 20} />
            <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 200, color: GOLD, textShadow: "0 0 30px rgba(255,190,60,0.7)", transform: `translateY(${Math.sin(t * 3 + i) * 8}px)` }}>?</div>
          </div>
        );
      })}
      {away < 1 && (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${away * 1100}px) rotate(${away * 25}deg)`, opacity: 1 - away * 0.6 }}>
          <Framed src={IMG.poster()} x={720} y={830} w={480} h={680} at={-1} rot={4} icon="bow" label="രാമായണം" pos="50% 25%" />
          {qs > 0 && <div style={{ position: "absolute", left: 720 - 110, top: 430, width: 220, height: 220, borderRadius: "50%", background: "#E53935", border: "8px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${qs})`, fontFamily: fonts.latin, fontWeight: 900, fontSize: 160, color: "#fff", zIndex: 6 }}>?</div>}
        </div>
      )}
      <Sfx at={qAt} src={SFX.pop} vol={0.4} />
      <Sfx at={awayAt} src={SFX.whoosh} vol={0.35} />
      <Danish m={{ poses: [{ at: 0, pose: "thinking" }, { at: nokkamAt, pose: "pointing" }], x: 230, y: 1920, h: 640, enter: "slideL", at: 0.1 }} />
    </NightBg>
  );
};

// 4 · diwaliTitle: the word slams in with sparkles over a row of lamps
const DiwaliTitle: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const titleAt = n(props, "titleAt", 1.2);
  return (
    <NightBg tint="#4A1830">
      <GodRays x={540} y={760} color="255,200,110" strength={0.6 * ramp(t, titleAt, titleAt + 0.4)} count={12} />
      {(() => {
        const k = slam(t, titleAt);
        if (k <= 0) return null;
        const sc = 1.9 - 0.9 * Easing.in(Easing.quad)(k);
        return (
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", transform: `scale(${sc})`, opacity: k }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 210, color: GOLD, WebkitTextStroke: "8px #2A0A10", paintOrder: "stroke fill", textShadow: "0 0 60px rgba(255,170,40,0.85)" }}>ദീപാവലി</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 46, letterSpacing: "0.4em", color: CREAM }}>DEEPAVALI</div>
          </div>
        );
      })()}
      <Sfx at={titleAt} src={SFX.bell} vol={0.45} alt={SFX.chime} />
      <Sparkles x={540} y={700} w={900} h={360} at={titleAt} count={18} seed="ttl" />
      {new Array(5).fill(0).map((_, i) => (
        <Diya key={i} x={140 + i * 200} y={1180} w={70} lit={ramp(t, 0.15 + i * 0.12, 0.35 + i * 0.12)} seed={i} />
      ))}
      <Danish m={{ pose: "explaining", x: 540, y: 1920, h: 640, enter: "rise", at: 0.05 }} />
    </NightBg>
  );
};

// 5 · diyaRow: ദീപാവലി splits into ദീപം + ആവലി and becomes a row of lamps
const DiyaRow: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const splitAt = n(props, "splitAt", 0.4);
  const niraAt = n(props, "niraAt", 1.15);
  const rowAt = n(props, "rowAt", 1.35);
  const sumAt = n(props, "sumAt", 2.6);
  const sp = ramp(t, splitAt, splitAt + 0.4);
  const count = 7;
  return (
    <NightBg tint="#2E1440">
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 + sp * 120, fontFamily: fonts.ml, fontWeight: 900, fontSize: 150, WebkitTextStroke: "7px #1A0A0E", paintOrder: "stroke fill" }}>
        <span style={{ color: GOLD, transform: `translateY(${sp * -10}px)` }}>ദീപ</span>
        <span style={{ color: "#FF9E5E" }}>{sp > 0.5 ? "ആവലി" : "വലി"}</span>
      </div>
      <Tag at={splitAt + 0.25} x={330} y={680} ml="ദീപം" en="lamp" />
      <Tag at={niraAt} x={760} y={680} ml="ആവലി = നിര" en="row" color="#FF9E5E" />
      {new Array(count).fill(0).map((_, i) => {
        const at = rowAt + (i * (sumAt - rowAt - 0.2)) / (count - 1);
        const s = popIn(t, at - 0.15, 0.3);
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - s) * 60}px)`, opacity: s }}>
            <Diya x={110 + i * 143} y={1130} w={66} lit={ramp(t, at, at + 0.2)} seed={i} />
          </div>
        );
      })}
      {new Array(count).fill(0).map((_, i) => (
        <Sfx key={i} at={rowAt + (i * (sumAt - rowAt - 0.2)) / (count - 1)} src={SFX.pop} vol={0.18} />
      ))}
      <Headline at={sumAt} ml="ദീപങ്ങളുടെ നിര" en="a row of lamps" y={1190} size={84} color={GOLD} />
      <Danish m={{ pose: "explaining", x: 860, y: 1920, h: 520, enter: "slideR", at: 0.1, flip: true }} />
    </NightBg>
  );
};

// 6 · storyBook: an old book opens and four story cards fly out
const STORY_CARDS: { icon: Icon; ml: string; en: string; c: string }[] = [
  { icon: "bow", ml: "ശ്രീരാമൻ", en: "Ram", c: "#7A2238" },
  { icon: "chakra", ml: "ശ്രീകൃഷ്ണൻ", en: "Krishna", c: "#1E3A6E" },
  { icon: "lotus", ml: "ലക്ഷ്മി", en: "Lakshmi", c: "#6E1E4E" },
  { icon: "faiths", ml: "ജൈന · സിഖ്", en: "Jain · Sikh", c: "#2E5A3A" },
];
const StoryBook: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const openAt = n(props, "openAt", 0.4);
  const cardsAt = n(props, "cardsAt", 1.45);
  const open = ramp(t, openAt, openAt + 0.5);
  return (
    <NightBg tint="#3A1A2E">
      <GodRays x={540} y={1180} color="255,210,130" strength={0.8 * open} count={11} />
      {/* book */}
      <div style={{ position: "absolute", left: 540 - 330, top: 1080, width: 660, height: 300, perspective: 900 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 330, height: 300, background: "#FFF1D0", borderRadius: "16px 0 0 16px", border: `6px solid ${MAROON}`, transformOrigin: "100% 50%", transform: `rotateY(${(1 - open) * 85}deg)` }} />
        <div style={{ position: "absolute", left: 330, top: 0, width: 330, height: 300, background: "#FFE6B0", borderRadius: "0 16px 16px 0", border: `6px solid ${MAROON}` }}>
          {new Array(7).fill(0).map((_, i) => (
            <div key={i} style={{ height: 10, margin: "26px 34px 0", width: `${60 + ((i * 29) % 35)}%`, background: "rgba(122,46,20,0.35)", borderRadius: 5 }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 330, height: 300, opacity: open, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Rangoli x={165} y={150} r={110} opacity={0.55} spin={t * 15} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 304, height: 20, background: MAROON, borderRadius: 8 }} />
      </div>
      {STORY_CARDS.map((c, i) => {
        const at = cardsAt + i * 0.16;
        const p = t < at ? 0 : Easing.out(Easing.back(1.4))(Math.min(1, (t - at) / 0.5));
        if (p <= 0) return null;
        const tx = [-330, -110, 110, 330][i];
        const ty = [-40, -110, -110, -40][i];
        return (
          <div key={i} style={{ position: "absolute", left: 540 - 105 + tx * p, top: 1140 - 140 + (ty - 470) * p, width: 210, height: 290, transform: `rotate(${(i - 1.5) * 9 * p}deg) scale(${0.3 + 0.7 * p})`, borderRadius: 20, background: `linear-gradient(170deg, ${c.c}, #1A0A10)`, border: `5px solid ${GOLD}`, boxShadow: "0 0 40px rgba(255,190,80,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <Symbol icon={c.icon} size={120} spin={t * 90} />
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 25, color: CREAM, textAlign: "center", whiteSpace: "nowrap" }}>{c.ml}</div>
          </div>
        );
      })}
      {STORY_CARDS.map((_, i) => (
        <Sfx key={i} at={cardsAt + i * 0.16} src={SFX.pop} vol={0.22} />
      ))}
      <Sparkles x={540} y={1050} w={600} h={300} at={openAt + 0.3} seed="book" />
      <Danish m={{ pose: "pointing", x: 860, y: 1920, h: 460, enter: "slideR", at: 0.15, flip: true }} />
    </NightBg>
  );
};

// 7 · ramayanaReveal: cinematic letterbox, poster Ken Burns, title + conch
const RamayanaReveal: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const titleAt = n(props, "titleAt", 1.45);
  const src = IMG.poster();
  const bars = ramp(t, 0, 0.4);
  return (
    <AbsoluteFill style={{ background: "#07030A", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 1180, overflow: "hidden" }}>
        {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", transform: `scale(${1.12 - 0.05 * t})` }} /> : <DrawnCard icon="bow" label="രാമായണം" />}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,3,10,0.1) 40%, rgba(7,3,10,0.9) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300 * bars, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 440 * bars, background: "#000" }} />
      <Particles count={26} color="255,200,120" size={[1, 3]} seed="rmy" glow rise />
      <Headline at={titleAt} ml="രാമായണം" en="The Ramayana" y={1180} size={150} color={GOLD} />
      <Sfx at={titleAt} src={SFX.conch} vol={0.45} alt={SFX.sting} />
      <Danish m={{ pose: "pointing", x: 900, y: 1920, h: 420, enter: "slideR", at: 0.3, flip: true }} />
    </AbsoluteFill>
  );
};

// 8 · exileBattle: 14-year counter → Ram vs Ravana arrow → trio heads home to Ayodhya
const ExileBattle: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const yearsAt = n(props, "yearsAt", 0.25);
  const vsAt = n(props, "vsAt", 1.45);
  const arrowAt = n(props, "arrowAt", 2.2);
  const trioAt = n(props, "trioAt", 2.85);
  const sitaAt = n(props, "sitaAt", 3.3);
  const lakAt = n(props, "lakAt", 4.05);
  const ayoAt = n(props, "ayoAt", 5.5);
  const yrs = Math.min(14, Math.max(1, Math.round(1 + 13 * ramp(t, yearsAt, yearsAt + 0.9, Easing.out(Easing.cubic)))));
  const phaseA = 1 - ramp(t, vsAt - 0.2, vsAt);
  const phaseB = ramp(t, vsAt - 0.2, vsAt) * (1 - ramp(t, trioAt - 0.15, trioAt + 0.1));
  const hit = arrowAt + 0.3;
  const arrowP = ramp(t, arrowAt, hit, Easing.in(Easing.quad));
  const shake = t > hit && t < hit + 0.35 ? Math.sin(t * 90) * 14 * (1 - (t - hit) / 0.35) : 0;
  const ravFall = ramp(t, hit, hit + 0.5);
  const ayo = ramp(t, ayoAt, ayoAt + 0.6);
  return (
    <NightBg tint={t < trioAt ? "#14301E" : "#3A2410"} glow={t < trioAt ? "180,255,170" : "255,190,90"}>
      {/* A · 14 years in the forest */}
      {phaseA > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: phaseA }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {new Array(9).fill(0).map((_, i) => (
              <path key={i} d={`M${i * 135 - 20},1500 L${i * 135 + 60},${1060 - (i % 3) * 90} L${i * 135 + 140},1500 Z`} fill={i % 2 ? "#1B4A2A" : "#235E34"} />
            ))}
          </svg>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 330, color: GOLD, textShadow: "0 0 50px rgba(255,190,60,0.6), 0 14px 0 rgba(0,0,0,0.4)", transform: `scale(${popIn(t, yearsAt)})` }}>{yrs}</div>
          <Headline at={yearsAt + 0.3} ml="വർഷം വനവാസം" en="years in the forest" y={900} size={80} />
        </div>
      )}
      {/* B · Ram vs Ravana */}
      {phaseB > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: phaseB, transform: `translateX(${shake}px)` }}>
          {IMG.battle() && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 1370, opacity: 0.55 }}>
              <Img src={staticFile(IMG.battle()!)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.03 * t})` }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #170A1E 0%, transparent 20%, transparent 75%, #170A1E 100%)" }} />
            </div>
          )}
          <Framed src={IMG.ram()} x={290} y={820} w={420} h={600} at={vsAt} enter="slideL" icon="bow" label="ശ്രീരാമൻ" caption="ശ്രീരാമൻ" captionEn="Ram" />
          <div style={{ position: "absolute", inset: 0, transform: `rotate(${ravFall * 8}deg) translateY(${ravFall * 40}px)`, transformOrigin: "790px 1200px", filter: `grayscale(${ravFall}) brightness(${1 - 0.35 * ravFall})` }}>
            <Framed src={IMG.ravana()} x={790} y={820} w={420} h={600} at={vsAt + 0.12} enter="slideR" icon="question" label="രാവണൻ" caption="രാവണൻ" captionEn="Ravana" tint="#3A0A0A" />
          </div>
          {arrowP > 0 && arrowP < 1 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 12 }}>
              <g transform={`translate(${400 + arrowP * 380},${780 + Math.sin(arrowP * Math.PI) * -60})`}>
                <line x1={-150} y1={0} x2={0} y2={0} stroke={CREAM} strokeWidth={8} />
                <path d="M0,0 L-34,-18 L-26,0 L-34,18 Z" fill={GOLD} />
                <path d="M-150,0 L-176,-14 M-150,0 L-176,14" stroke={SAFFRON} strokeWidth={6} />
                <line x1={-320} y1={0} x2={-160} y2={0} stroke="rgba(255,220,140,0.45)" strokeWidth={14} strokeLinecap="round" />
              </g>
            </svg>
          )}
          {t > hit && t < hit + 0.25 && <div style={{ position: "absolute", inset: 0, background: `rgba(255,240,200,${0.7 * (1 - (t - hit) / 0.25)})`, zIndex: 13 }} />}
          <StampTag at={hit + 0.1} text="വിജയം!" ml x={540} y={1260} color={GOLD} rot={-8} size={86} />
          {phaseB > 0.5 && (
            <div style={{ position: "absolute", left: 540 - 70, top: 760, width: 140, height: 140, borderRadius: "50%", background: "#E53935", border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 60, color: "#fff", transform: `scale(${popIn(t, vsAt + 0.25) * (1 - ramp(t, arrowAt, arrowAt + 0.15))})`, zIndex: 11 }}>VS</div>
          )}
        </div>
      )}
      <Sfx at={vsAt} src={SFX.whoosh} vol={0.4} />
      <Sfx at={arrowAt} src={SFX.arrow} vol={0.55} alt={SFX.whoosh} />
      <Sfx at={hit} src={SFX.firecracker} vol={0.35} alt={SFX.stamp} />
      {/* C · Ram, Sita, Lakshmana head home */}
      {t >= trioAt - 0.1 && (
        <div style={{ position: "absolute", inset: 0, opacity: ramp(t, trioAt - 0.1, trioAt + 0.2) }}>
          <GodRays x={540} y={1300} color="255,200,120" strength={0.6} count={10} />
          {/* Ayodhya: the user's temple photo fades in, with a lamp-lit arch */}
          {ayo > 0 && IMG.ayodhya() && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 1400, opacity: ayo }}>
              <Img src={staticFile(IMG.ayodhya()!)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.03 * (t - ayoAt)})` }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #170A1E 0%, transparent 18%, transparent 70%, #170A1E 100%)" }} />
            </div>
          )}
          {ayo > 0 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: ayo }}>
              {new Array(13).fill(0).map((_, i) => (
                <circle key={i} cx={120 + i * 70} cy={560 - Math.sin((i / 12) * Math.PI) * 140} r={11} fill="#FFD54F" style={{ filter: "drop-shadow(0 0 10px #FFB300)" }} />
              ))}
            </svg>
          )}
          {ayo > 0 && <Tag at={ayoAt} x={540} y={470} ml="അയോധ്യ" en="Ayodhya" />}
          <div style={{ position: "absolute", inset: 0, transform: `scale(${1 - 0.3 * ayo}) translateY(${ayo * 420}px)`, transformOrigin: "540px 900px" }}>
            <Framed src={IMG.trio()} x={540} y={900} w={900} h={560} at={trioAt} icon="bow" label="ശ്രീരാമൻ" pos="50% 35%" />
            <Tag at={trioAt + 0.2} x={540} y={1215} ml="ശ്രീരാമൻ" en="Ram" size={38} />
            <Tag at={sitaAt} x={250} y={1215} ml="സീത" en="Sita" size={38} color="#FF9ED2" />
            <Tag at={lakAt} x={830} y={1215} ml="ലക്ഷ്മണൻ" en="Lakshmana" size={38} color="#8EC5FF" />
          </div>
          <Sfx at={ayoAt} src={SFX.bell} vol={0.35} alt={SFX.chime} />
        </div>
      )}
      <Danish m={{ poses: [{ at: 0, pose: "explaining" }, { at: trioAt, pose: "pointing" }], x: 920, y: 1920, h: 400, enter: "slideR", at: 0.15, flip: true }} />
    </NightBg>
  );
};

// 9 · ayodhyaLights: 2.5D night city; homes, then streets, then everything lights up
const House: React.FC<{ x: number; w: number; h: number; base: number; color: string; lit: number; dome?: boolean; seed: number }> = ({ x, w, h, base, color, lit, dome, seed }) => (
  <g>
    <rect x={x} y={base - h} width={w} height={h} fill={color} />
    {dome ? <path d={`M${x - 6},${base - h} Q${x + w / 2},${base - h - w * 0.9} ${x + w + 6},${base - h} Z`} fill={color} /> : <path d={`M${x - 10},${base - h} L${x + w / 2},${base - h - w * 0.4} L${x + w + 10},${base - h} Z`} fill={color} />}
    {dome && <line x1={x + w / 2} y1={base - h - w * 0.9} x2={x + w / 2} y2={base - h - w * 1.15} stroke={color} strokeWidth={5} />}
    {new Array(Math.max(1, Math.floor(w / 46))).fill(0).map((_, i) => (
      <rect key={i} x={x + 14 + i * 46} y={base - h + 26} width={22} height={30} rx={11} fill={`rgba(255,${190 + (seed % 3) * 15},90,${0.12 + 0.88 * lit})`} />
    ))}
    {/* roof-line lamps */}
    {new Array(Math.max(2, Math.floor(w / 30))).fill(0).map((_, i) => (
      <circle key={`l${i}`} cx={x + 8 + i * 30} cy={base - h - 4} r={5} fill="#FFD54F" opacity={lit} style={{ filter: lit > 0.1 ? "drop-shadow(0 0 7px #FFA000)" : undefined }} />
    ))}
  </g>
);
const AyodhyaLights: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const crowdAt = n(props, "crowdAt", 1.1);
  const homesAt = n(props, "homesAt", 1.95);
  const streetsAt = n(props, "streetsAt", 2.55);
  const allAt = n(props, "allAt", 3.35);
  const homes = ramp(t, homesAt, homesAt + 0.5);
  const all = ramp(t, allAt, allAt + 0.6);
  const photo = IMG.deepotsav();
  const photoIn = photo ? ramp(t, allAt + 0.4, allAt + 1.1) : 0;
  const cam = 1 + 0.03 * t;
  const FAR = [0, 120, 230, 380, 500, 640, 760, 900, 1000];
  const NEAR = [-20, 190, 420, 610, 830];
  return (
    <NightBg tint="#22163E" glow="255,180,90" rangoli={false}>
      <AbsoluteFill style={{ background: `radial-gradient(80% 40% at 50% 70%, rgba(255,150,50,${0.35 * all}), transparent 70%)` }} />
      {/* far layer */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `translateX(${-t * 6}px) scale(${cam})` }}>
        {FAR.map((x, i) => (
          <House key={i} x={x} w={100 + (i % 3) * 20} h={220 + ((i * 53) % 140)} base={1260} color="#2B1E46" lit={ramp(t, homesAt + 0.25 + i * 0.05, homesAt + 0.6 + i * 0.05) * 0.8} dome={i === 4} seed={i} />
        ))}
      </svg>
      {/* near layer */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `translateX(${-t * 14}px) scale(${cam})` }}>
        {NEAR.map((x, i) => (
          <House key={i} x={x} w={170 + (i % 2) * 40} h={300 + ((i * 71) % 120)} base={1430} color="#1A1030" lit={ramp(t, homesAt + i * 0.08, homesAt + 0.4 + i * 0.08)} dome={i === 2} seed={i + 4} />
        ))}
        <rect x={-100} y={1430} width={1400} height={500} fill="#120A20" />
        {/* the street: a lamp line that lights from the centre outwards */}
        {new Array(16).fill(0).map((_, i) => {
          const d = Math.abs(i - 7.5) / 7.5;
          const k = ramp(t, streetsAt + d * 0.5, streetsAt + 0.2 + d * 0.5);
          return <circle key={i} cx={-30 + i * 76} cy={1480 + Math.abs(i - 7.5) * 6} r={9} fill="#FFD54F" opacity={0.15 + 0.85 * k} style={{ filter: k > 0.1 ? "drop-shadow(0 0 12px #FF9800)" : undefined }} />;
        })}
      </svg>
      {photoIn > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 1250, opacity: photoIn * 0.92 }}>
          <Img src={staticFile(photo!)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + 0.03 * t})` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #170A1E 0%, transparent 18%, transparent 80%, #170A1E 100%)" }} />
        </div>
      )}
      {/* the welcomed heroes */}
      <Framed src={IMG.trio()} x={540} y={720} w={420} h={330} at={0.2} icon="bow" label="ശ്രീരാമൻ" pos="50% 30%" />
      {/* marigold garland around them */}
      {t > 0.5 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 5 }}>
          {new Array(15).fill(0).map((_, i) => {
            const a = Math.PI * (i / 14);
            return <circle key={i} cx={540 - Math.cos(a) * 250} cy={560 - Math.sin(a) * -260 + 30} r={14} fill={i % 2 ? SAFFRON : GOLD} opacity={ramp(t, 0.5 + i * 0.03, 0.6 + i * 0.03)} />;
          })}
        </svg>
      )}
      {/* crowd with diyas */}
      {new Array(9).fill(0).map((_, i) => {
        const s = popIn(t, crowdAt + i * 0.05, 0.35);
        if (s <= 0) return null;
        const x = 40 + i * 125;
        const hh = 250 + ((i * 37) % 60);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 1920 - hh * s, width: 110, height: hh, zIndex: 6 }}>
            <svg width={110} height={hh}>
              <circle cx={55} cy={40} r={34} fill="#0C0614" />
              <path d={`M8,${hh} Q10,90 55,80 Q100,90 102,${hh} Z`} fill="#0C0614" />
            </svg>
            <div style={{ position: "absolute", left: 0, top: 0, width: 110, height: hh }}>
              <Diya x={55} y={92} w={30} lit={ramp(t, homesAt + i * 0.04, homesAt + 0.2 + i * 0.04)} seed={i} />
            </div>
          </div>
        );
      })}
      <Firework at={allAt} x={230} y={480} color="255,200,90" seed="ay1" />
      <Firework at={allAt + 0.35} x={860} y={420} color="255,130,170" seed="ay2" />
      <Sfx at={allAt} src={SFX.firecracker} vol={0.4} alt={SFX.pop} />
      <Sfx at={homesAt} src={SFX.chime} vol={0.3} />
      <Danish m={{ pose: "celebrating", x: 900, y: 1700, h: 380, enter: "pop", at: allAt, flip: true }} />
      {homes > 0 && <Tag at={homesAt} x={260} y={1000} ml="വീടുകളിൽ" en="homes" size={38} />}
      <Tag at={streetsAt} x={800} y={1000} ml="വഴികളിൽ" en="streets" size={38} />
    </NightBg>
  );
};

// 10 · beliefCard: Danish explains; the Ram story card is stamped "Belief #1"
const BeliefCard: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const stampAt = n(props, "stampAt", 2.75);
  const num = (props.num as string) ?? "1";
  return (
    <NightBg tint="#3A1A2A">
      <Framed src={IMG.trio()} x={690} y={860} w={500} h={640} at={0.15} rot={3} icon="bow" label="ശ്രീരാമൻ" caption="രാമന്റെ തിരിച്ചുവരവ്" captionEn="Ram's homecoming" />
      <StampTag at={stampAt} text={`വിശ്വാസം #${num}`} ml x={690} y={560} color={GOLD} rot={-9} size={64} />
      <Sfx at={stampAt} src={SFX.stamp} vol={0.5} />
      <Sparkles x={690} y={860} w={560} h={700} at={stampAt} seed="b1" />
      <Danish m={{ pose: "explaining", x: 230, y: 1920, h: 700, enter: "slideL", at: 0.1 }} />
      {/* small footer reminder of the count */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: GOLD, opacity: ramp(t, stampAt + 0.2, stampAt + 0.5) }}>STORY 1 OF MANY</div>
    </NightBg>
  );
};

// 11 · southMap: India; the south glows, pins drop, a new story card appears
const INDIA: [number, number][] = [
  [68.2, 23.7], [70.4, 25.7], [69.6, 26.9], [70.8, 28.0], [72.2, 28.4], [73.4, 29.9], [74.5, 30.9], [74.6, 32.2], [74.0, 33.2], [73.8, 34.6], [74.6, 36.4], [76.0, 36.6], [77.8, 35.5], [78.9, 34.3], [78.7, 32.9], [79.2, 32.5], [78.6, 31.2], [80.2, 30.3], [81.1, 30.0], [82.0, 27.6], [84.0, 27.4], [86.0, 26.6], [88.1, 26.4], [88.2, 27.9], [88.8, 27.3], [89.8, 26.7], [92.0, 26.8], [94.0, 27.5], [95.5, 28.2], [96.9, 28.3], [97.3, 27.7], [95.2, 26.6], [94.6, 25.3], [94.1, 23.9], [93.3, 24.0], [92.6, 22.0], [92.2, 23.6], [91.6, 24.1], [92.3, 24.9], [90.0, 25.2], [89.8, 25.9], [88.6, 26.2], [88.1, 24.4], [88.7, 23.2], [89.0, 22.0], [87.0, 21.5], [86.8, 20.4], [85.0, 19.4], [84.0, 18.2], [82.3, 16.6], [81.0, 15.8], [80.2, 15.0], [80.3, 13.3], [79.9, 11.9], [79.8, 10.3], [78.9, 9.2], [77.5, 8.1], [76.6, 8.9], [76.3, 9.9], [75.8, 11.3], [74.9, 12.8], [74.4, 14.5], [73.5, 16.0], [73.0, 17.8], [72.8, 19.3], [72.9, 20.8], [72.6, 21.5], [70.8, 20.7], [69.0, 22.3],
];
const MAP = { x0: 190, y0: 430, k: 24 };
const mx = (lon: number) => MAP.x0 + (lon - 68) * MAP.k;
const my = (lat: number) => MAP.y0 + (37 - lat) * MAP.k * 1.05;
const SouthMap: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const southAt = n(props, "southAt", 0.45);
  const pinsAt = n(props, "pinsAt", 1.45);
  const storyAt = n(props, "storyAt", 3.4);
  const draw = ramp(t, 0, 0.5);
  const south = ramp(t, southAt, southAt + 0.4);
  const d = INDIA.map(([lo, la], i) => `${i ? "L" : "M"}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join(" ") + " Z";
  const cut = my(17.6);
  const PINS: { lon: number; lat: number; ml: string }[] = [
    { lon: 80.27, lat: 13.08, ml: "തമിഴ്നാട്" },
    { lon: 76.27, lat: 9.93, ml: "കേരളം" },
    { lon: 77.6, lat: 12.97, ml: "കർണാടക" },
    { lon: 73.9, lat: 15.4, ml: "ഗോവ" },
  ];
  return (
    <NightBg tint="#1C1E3E" glow="255,200,120">
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: draw, transform: `scale(${0.96 + 0.04 * draw})`, transformOrigin: "540px 800px" }}>
        <defs>
          <clipPath id="dw-south">
            <rect x={0} y={cut} width={1080} height={1920} />
          </clipPath>
        </defs>
        <path d={d} fill="#3A2A5A" stroke="#FFE3A0" strokeWidth={4} strokeLinejoin="round" />
        <g clipPath="url(#dw-south)">
          <path d={d} fill={`rgba(255,170,50,${0.85 * south})`} stroke={GOLD} strokeWidth={6} />
        </g>
        {south > 0 && <line x1={mx(72)} y1={cut} x2={mx(85)} y2={cut} stroke={GOLD} strokeWidth={4} strokeDasharray="12 10" opacity={south} />}
      </svg>
      <GodRays x={mx(78)} y={my(12)} color="255,190,90" strength={0.5 * south} count={8} />
      <Tag at={southAt + 0.1} x={mx(78) + 180} y={my(19)} ml="ദക്ഷിണേന്ത്യ" en="South India" size={40} />
      {PINS.map((p, i) => {
        const at = pinsAt + i * 0.15;
        const s = t < at ? 0 : Easing.out(Easing.bounce)(Math.min(1, (t - at) / 0.45));
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: mx(p.lon) - 22, top: my(p.lat) - 60 - (1 - s) * 220, width: 44, height: 60, zIndex: 6 }}>
            <svg width={44} height={60} viewBox="0 0 44 60">
              <path d="M22,58 C8,36 2,28 2,20 A20,20 0 1,1 42,20 C42,28 36,36 22,58 Z" fill="#E53935" stroke="#fff" strokeWidth={3} />
              <circle cx={22} cy={20} r={7} fill="#fff" />
            </svg>
          </div>
        );
      })}
      {PINS.map((_, i) => (
        <Sfx key={i} at={pinsAt + i * 0.15} src={SFX.pop} vol={0.2} />
      ))}
      {(() => {
        const s = popIn(t, storyAt, 0.45);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 610, top: 1080, width: 300, height: 380, transform: `scale(${s}) rotate(6deg)`, borderRadius: 22, background: "linear-gradient(170deg, #1E3A6E, #0A1022)", border: `6px solid ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 0 40px rgba(120,170,255,0.5)", zIndex: 7 }}>
            <Symbol icon="chakra" size={140} spin={t * 120} />
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color: CREAM }}>മറ്റൊരു കഥ</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 22, color: GOLD, letterSpacing: "0.14em" }}>ANOTHER STORY</div>
          </div>
        );
      })()}
      <Sfx at={storyAt} src={SFX.whoosh} vol={0.35} />
      <Danish m={{ pose: "curious", x: 200, y: 1920, h: 480, enter: "slideL", at: 0.2 }} />
    </NightBg>
  );
};

// 12 · krishnaStory: painting under darkness; the chakra spins and light wipes the dark away
const KrishnaStory: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const chakraAt = n(props, "chakraAt", 0.4);
  const lightAt = n(props, "lightAt", 1.65);
  const stampAt = n(props, "stampAt", 2.35);
  const chaturAt = n(props, "chaturAt", 3.0);
  const wipe = ramp(t, lightAt, lightAt + 0.6);
  const cs = popIn(t, chakraAt, 0.45);
  return (
    <NightBg tint="#14204A" glow="150,190,255">
      <GodRays x={540} y={820} color="255,230,160" strength={0.9 * wipe} count={12} />
      <Framed src={IMG.krishna()} x={540} y={830} w={680} h={760} at={0.05} icon="chakra" label="ശ്രീകൃഷ്ണൻ" tint="#1E3A6E" pos="50% 40%" />
      {/* the darkness of Narakasura, wiped away by light */}
      <div style={{ position: "absolute", left: 200, top: 450, width: 680, height: 760, borderRadius: 12, zIndex: 5, background: `linear-gradient(90deg, rgba(10,4,12,0.85) ${wipe * 100}%, rgba(10,4,12,0.85) 100%)`, clipPath: `inset(0 0 0 ${wipe * 100}%)` }} />
      {wipe > 0 && wipe < 1 && <div style={{ position: "absolute", left: 200 + 680 * wipe - 30, top: 440, width: 60, height: 780, background: "radial-gradient(closest-side, rgba(255,250,220,0.95), transparent)", zIndex: 6 }} />}
      {cs > 0 && (
        <div style={{ position: "absolute", left: 540 - 110, top: 300 - 30, transform: `scale(${cs})`, zIndex: 7, filter: "drop-shadow(0 0 22px rgba(255,200,80,0.9))" }}>
          <Symbol icon="chakra" size={220} spin={t * 400} />
        </div>
      )}
      <Sfx at={chakraAt} src={SFX.whoosh} vol={0.35} />
      <Sfx at={lightAt} src={SFX.conch} vol={0.4} alt={SFX.sting} />
      <Tag at={chakraAt + 0.1} x={290} y={1260} ml="ശ്രീകൃഷ്ണൻ" en="Krishna" size={38} color="#8EC5FF" />
      <Tag at={lightAt - 0.6} x={790} y={1260} ml="നരകാസുരൻ" en="Narakasura" size={38} color="#FF7A7A" />
      <StampTag at={stampAt} text="വിശ്വാസം #2" ml x={760} y={560} color={GOLD} rot={8} size={58} />
      <Sfx at={stampAt} src={SFX.stamp} vol={0.45} />
      <Headline at={chaturAt} ml="നരക ചതുർദശി" en="Naraka Chaturdashi" y={1340} size={72} color={GOLD} />
      <Danish m={{ pose: "pointing", x: 900, y: 1920, h: 420, enter: "slideR", at: 0.2, flip: true }} />
    </NightBg>
  );
};

// 13 · lakshmiCoins: Lakshmi on a lotus, gold coins rain, little footprints walk in
const Coins: React.FC<{ at: number; count?: number }> = ({ at, count = 26 }) => {
  const t = useT();
  if (t < at) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 9, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const d = random(`c${i}`) * 1.4;
        const lt = t - at - d;
        if (lt < 0) return null;
        const x = 60 + random(`cx${i}`) * 960;
        const y = -60 + lt * (700 + random(`cv${i}`) * 400);
        if (y > 2000) return null;
        const sx = Math.abs(Math.cos(lt * 7 + i));
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${0.3 + 0.7 * sx},1)`}>
            <circle r={26} fill="#FFC107" stroke="#B8860B" strokeWidth={4} />
            <circle r={15} fill="none" stroke="#FFE082" strokeWidth={3} />
          </g>
        );
      })}
    </svg>
  );
};
const LakshmiCoins: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const wealthAt = n(props, "wealthAt", 1.1);
  const prosAt = n(props, "prosAt", 1.7);
  const nameAt = n(props, "nameAt", 3.6);
  const feetAt = n(props, "feetAt", 4.45);
  return (
    <NightBg tint="#4A1238" glow="255,190,90">
      <GodRays x={540} y={760} color="255,210,130" strength={0.75} count={12} />
      <Framed src={IMG.lakshmi()} x={540} y={800} w={560} h={720} at={0.1} icon="lotus" label="ലക്ഷ്മി" tint="#6E1E4E" pos="50% 30%" />
      <div style={{ position: "absolute", left: 540 - 170, top: 1110, transform: `scale(${popIn(t, 0.3)})`, zIndex: 6 }}>
        <Symbol icon="lotus" size={340} />
      </div>
      <Coins at={wealthAt} />
      <Sfx at={wealthAt} src={SFX.coins} vol={0.45} alt={SFX.chime} />
      <Tag at={wealthAt} x={250} y={480} ml="സമ്പത്ത്" en="wealth" />
      <Tag at={prosAt} x={830} y={480} ml="ഐശ്വര്യം" en="prosperity" color="#FF9ED2" />
      <Sparkles x={540} y={800} w={700} h={800} at={prosAt} count={20} seed="lk" />
      <Headline at={nameAt} ml="ലക്ഷ്മി ദേവി" en="Goddess Lakshmi · Lakshmi Puja" y={1300} size={84} color={GOLD} />
      <Sfx at={nameAt} src={SFX.bell} vol={0.4} alt={SFX.chime} />
      {/* rice-flour footprints walking in (a Lakshmi Puja tradition) */}
      {new Array(6).fill(0).map((_, i) => {
        const s = popIn(t, feetAt + i * 0.14, 0.25);
        if (s <= 0) return null;
        return (
          <svg key={i} width={60} height={90} viewBox="0 0 60 90" style={{ position: "absolute", left: 330 + i * 75 + (i % 2) * 10, top: 1640 - i * 22 + (i % 2) * 30, transform: `scale(${s}) rotate(${-70 + (i % 2) * 8}deg)`, zIndex: 7 }}>
            <ellipse cx={30} cy={55} rx={18} ry={28} fill="#FFE9C8" />
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={14 + k * 8} cy={18 - Math.abs(k - 2) * 3} r={5} fill="#FFE9C8" />
            ))}
          </svg>
        );
      })}
      <Danish m={{ poses: [{ at: 0, pose: "explaining" }, { at: nameAt, pose: "celebrating" }], x: 900, y: 1920, h: 420, enter: "slideR", at: 0.2, flip: true }} />
    </NightBg>
  );
};

// 14 · threeFaiths: Hindu, Jain, Sikh cards flip in as each is named
const FAITHS = [
  { key: "hinduAt", def: 0.3, img: () => IMG.diyas(), icon: "lamp" as Icon, ml: "ഹിന്ദു", en: "Ram · Krishna · Lakshmi", c: "#E65100" },
  { key: "jainAt", def: 1.3, img: () => IMG.mahavira(), icon: "lotus" as Icon, ml: "ജൈന", en: "Mahavira's Nirvana", c: "#2E7D32" },
  { key: "sikhAt", def: 2.4, img: () => IMG.golden(), icon: "star" as Icon, ml: "സിഖ്", en: "Bandi Chhor Divas", c: "#1565C0" },
];
const ThreeFaiths: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const glowAt = n(props, "glowAt", 3.9);
  const g = ramp(t, glowAt, glowAt + 0.5);
  return (
    <NightBg tint="#2A1A3A">
      <GodRays x={540} y={900} color="255,215,140" strength={0.7 * g} count={12} />
      {FAITHS.map((f, i) => {
        const at = n(props, f.key, f.def);
        const p = ramp(t, at, at + 0.45);
        if (t < at) return null;
        const flip = Math.abs(Math.cos(p * Math.PI * 0.5 + Math.PI * 0.5));
        const src = f.img();
        return (
          <div key={i} style={{ position: "absolute", left: 40 + i * 340, top: 470 + (i === 1 ? -30 : 20), width: 320, height: 660, transform: `scaleX(${Math.max(0.05, 1 - flip + (p >= 1 ? flip : 0))}) scale(${0.85 + 0.15 * p + 0.04 * g * Math.sin(t * 4 + i)})`, borderRadius: 24, border: `6px solid ${GOLD}`, overflow: "hidden", background: "#120608", boxShadow: `0 0 ${20 + 40 * g}px ${f.c}`, zIndex: 4 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 440 }}>{src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <DrawnCard icon={f.icon} tint={f.c} />}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 440, bottom: 0, background: `linear-gradient(180deg, ${f.c}, #1A0A10)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "0 10px" }}>
              <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 64, color: CREAM }}>{f.ml}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 21, color: GOLD, letterSpacing: "0.08em", textAlign: "center", textTransform: "uppercase" }}>{f.en}</div>
            </div>
          </div>
        );
      })}
      {FAITHS.map((f, i) => (
        <Sfx key={i} at={n(props, f.key, f.def)} src={SFX.whoosh} vol={0.3} />
      ))}
      <Sfx at={glowAt} src={SFX.bell} vol={0.35} alt={SFX.chime} />
      <Headline at={glowAt} ml="എല്ലാവർക്കും പ്രധാനം" en="special for all three" y={1210} size={68} color={GOLD} />
      <Danish m={{ pose: "explaining", x: 540, y: 1920, h: 480, enter: "rise", at: 0.15 }} />
    </NightBg>
  );
};

// 15 · notJustParty: a party sticker "just a celebration?" gets crossed out
const NotJustParty: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const tagAt = n(props, "tagAt", 0.95);
  const crossAt = n(props, "crossAt", 2.35);
  const cross = ramp(t, crossAt, crossAt + 0.3);
  const s = popIn(t, tagAt, 0.4);
  return (
    <NightBg tint="#3A1424">
      <Firework at={0.2} x={240} y={500} r={200} color="255,120,170" seed="np1" />
      <Firework at={0.6} x={840} y={560} r={220} color="255,210,90" seed="np2" />
      {s > 0 && (
        <div style={{ position: "absolute", left: 140, right: 140, top: 760, transform: `scale(${s}) rotate(-4deg)`, padding: "40px 30px", borderRadius: 30, background: "linear-gradient(135deg, #FF4F8B, #FF8A1E)", border: "8px solid #fff", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", filter: `grayscale(${cross * 0.8}) brightness(${1 - 0.3 * cross})` }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 92, color: "#fff", WebkitTextStroke: "5px #4A0A20", paintOrder: "stroke fill" }}>വെറും ആഘോഷം?</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 32, color: "#fff", letterSpacing: "0.16em" }}>JUST A PARTY?</div>
          <svg width={800} height={260} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <line x1={0} y1={230} x2={800 * cross} y2={230 - 210 * cross} stroke="#E53935" strokeWidth={22} strokeLinecap="round" />
          </svg>
        </div>
      )}
      <Sfx at={crossAt} src={SFX.stamp} vol={0.45} />
      <StampTag at={crossAt + 0.35} text="അല്ല!" ml x={540} y={1240} color={GOLD} rot={6} size={96} />
      <Danish m={{ pose: "confident", x: 540, y: 1920, h: 560, enter: "rise", at: 0.1 }} />
    </NightBg>
  );
};

// 16 · darkToLight: one diya pushes back the dark, then the scale tips to good over evil
const DarkToLight: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const lightAt = n(props, "lightAt", 0.3);
  const scaleAt = n(props, "scaleAt", 2.9);
  const tipAt = n(props, "tipAt", 3.6);
  const light = ramp(t, lightAt + 0.3, lightAt + 1.6);
  const scaleIn = ramp(t, scaleAt, scaleAt + 0.4);
  const tip = ramp(t, tipAt, tipAt + 0.6, Easing.out(Easing.back(1.6)));
  const ang = -14 * tip; // left (evil) rises, right (good) goes down
  const beam = { x: 540, y: 980 };
  const arm = 330;
  const lx = beam.x - arm * Math.cos((ang * Math.PI) / 180);
  const ly = beam.y - arm * Math.sin((ang * Math.PI) / 180);
  const rx = beam.x + arm * Math.cos((ang * Math.PI) / 180);
  const ry = beam.y + arm * Math.sin((ang * Math.PI) / 180);
  return (
    <AbsoluteFill style={{ background: "#020103" }}>
      <AbsoluteFill style={{ clipPath: `circle(${light * 1400}px at 540px ${scaleIn > 0 ? 980 : 1150}px)` }}>
        <NightBg tint="#5A2A10" glow="255,200,110" />
        <GodRays x={540} y={1100} color="255,210,130" strength={0.8} count={12} />
      </AbsoluteFill>
      {scaleIn < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - scaleIn }}>
          <Diya x={540} y={1260} w={150} lit={ramp(t, lightAt, lightAt + 0.2)} glow={1.6} />
          <Headline at={0.15} ml="ഇരുട്ട്" en="darkness" y={560} size={110} color="#8A7A9A" until={lightAt + 0.9} />
          <Headline at={lightAt + 1.0} ml="വെളിച്ചം" en="light" y={560} size={130} color={GOLD} />
        </div>
      )}
      {scaleIn > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: scaleIn }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <rect x={530} y={980} width={20} height={430} fill="#C89B3C" />
            <path d="M440,1430 L640,1430 L600,1390 L480,1390 Z" fill="#C89B3C" />
            <circle cx={540} cy={970} r={22} fill={GOLD} />
            <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
            <line x1={lx} y1={ly} x2={lx - 70} y2={ly + 150} stroke="#E8C77A" strokeWidth={4} />
            <line x1={lx} y1={ly} x2={lx + 70} y2={ly + 150} stroke="#E8C77A" strokeWidth={4} />
            <line x1={rx} y1={ry} x2={rx - 70} y2={ry + 150} stroke="#E8C77A" strokeWidth={4} />
            <line x1={rx} y1={ry} x2={rx + 70} y2={ry + 150} stroke="#E8C77A" strokeWidth={4} />
            <path d={`M${lx - 110},${ly + 150} Q${lx},${ly + 210} ${lx + 110},${ly + 150} Z`} fill="#C89B3C" />
            <path d={`M${rx - 110},${ry + 150} Q${rx},${ry + 210} ${rx + 110},${ry + 150} Z`} fill="#C89B3C" />
          </svg>
          <Framed src={IMG.ravana()} x={lx} y={ly + 30} w={200} h={230} at={scaleAt} icon="question" label="തിന്മ" tint="#3A0A0A" dim={0.25 * tip} />
          <Framed src={IMG.ram()} x={rx} y={ry + 30} w={200} h={230} at={scaleAt + 0.15} icon="lamp" label="നന്മ" />
          <Tag at={scaleAt + 0.1} x={lx} y={ly - 150} ml="തിന്മ" en="evil" color="#FF6B6B" size={46} />
          <Tag at={scaleAt + 0.25} x={rx} y={ry - 150} ml="നന്മ" en="good" color={GOLD} size={46} />
          <Sparkles x={rx} y={ry} w={300} h={300} at={tipAt + 0.3} seed="good" />
          <Headline at={tipAt + 0.5} ml="നന്മ ജയിക്കുന്നു" en="good wins" y={1490} size={72} color={GOLD} right={230} />
        </div>
      )}
      <Sfx at={lightAt} src={SFX.match} vol={0.5} alt={SFX.chime} />
      <Sfx at={tipAt} src={SFX.bell} vol={0.4} alt={SFX.chime} />
      <Danish m={{ pose: "confident", x: 930, y: 1920, h: 380, enter: "slideR", at: lightAt + 1.0, flip: true }} />
    </AbsoluteFill>
  );
};

// 17 · festivalOfLights: real fireworks photo, bursts, glowing title word by word
const FestivalOfLights: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const w1 = n(props, "festivalAt", 1.55);
  const w2 = n(props, "ofAt", 2.2);
  const w3 = n(props, "lightsAt", 2.5);
  const src = IMG.fireworks();
  const word = (txt: string, at: number, size: number, color: string) => {
    const s = popIn(t, at, 0.3);
    return s > 0 ? <span style={{ display: "inline-block", transform: `scale(${s})`, fontSize: size, color, margin: "0 14px" }}>{txt}</span> : <span style={{ display: "inline-block", fontSize: size, margin: "0 14px", opacity: 0 }}>{txt}</span>;
  };
  return (
    <AbsoluteFill style={{ background: "#06030A" }}>
      {src ? (
        <AbsoluteFill>
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.15 - 0.03 * t})`, filter: "brightness(0.7)" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,3,10,0.6), transparent 35%, transparent 60%, rgba(6,3,10,0.85))" }} />
        </AbsoluteFill>
      ) : (
        <NightBg tint="#1A1040" />
      )}
      {[0.3, 1.0, w1, w3, w3 + 0.5, w3 + 1.0].map((a, i) => (
        <Firework key={i} at={a} x={[220, 860, 540, 300, 790, 540][i]} y={[520, 460, 380, 640, 600, 300][i]} r={[240, 260, 300, 220, 240, 280][i]} color={["255,200,90", "255,120,170", "140,220,255", "255,170,60", "200,140,255", "255,230,140"][i]} seed={`fl${i}`} />
      ))}
      {[0.3, 1.0, w1, w3].map((a, i) => (
        <Sfx key={i} at={a} src={SFX.firecracker} vol={0.3} alt={SFX.pop} />
      ))}
      <div style={{ position: "absolute", top: 820, left: 0, right: 0, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, lineHeight: 1.0, textShadow: "0 0 40px rgba(255,180,60,0.9), 0 8px 0 rgba(0,0,0,0.5)" }}>
        {word("Festival", w1, 150, CREAM)}
        <br />
        {word("of", w2, 90, GOLD)}
        {word("Lights", w3, 170, GOLD)}
      </div>
      <Headline at={w3 + 0.5} ml="വെളിച്ചത്തിന്റെ ഉത്സവം" y={1230} size={66} color={CREAM} />
      <Danish m={{ pose: "celebrating", x: 540, y: 1920, h: 460, enter: "rise", at: 0.2 }} />
    </AbsoluteFill>
  );
};

// 18 · festivalWheel: a wheel of festivals, each with its own story
const FESTS: { icon: Icon; ml: string }[] = [
  { icon: "onam", ml: "ഓണം" },
  { icon: "vishu", ml: "വിഷു" },
  { icon: "holi", ml: "ഹോളി" },
  { icon: "star", ml: "ക്രിസ്മസ്" },
  { icon: "moon", ml: "ഈദ്" },
  { icon: "lamp", ml: "ദീപാവലി" },
];
const FestivalWheel: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const bookAt = n(props, "bookAt", 1.45);
  const funAt = n(props, "funAt", 4.2);
  const spin = t * 22 + ramp(t, n(props, "fastAt", 1.9), 4) * 140;
  const fun = ramp(t, funAt, funAt + 0.3);
  const cx = 540;
  const cy = 900;
  const R = 340;
  return (
    <NightBg tint="#2A1640">
      <GodRays x={cx} y={cy} color="255,210,130" strength={0.5 + 0.3 * fun} count={12} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,201,74,0.5)" strokeWidth={6} strokeDasharray="20 16" transform={`rotate(${spin} ${cx} ${cy})`} />
      </svg>
      {FESTS.map((f, i) => {
        const a = ((i / FESTS.length) * 360 + spin - 90) * (Math.PI / 180);
        const s = popIn(t, 0.1 + i * 0.1, 0.35);
        if (s <= 0) return null;
        const x = cx + Math.cos(a) * R;
        const y = cy + Math.sin(a) * R;
        const bounce = fun > 0 ? Math.abs(Math.sin(t * 9 + i)) * 24 * fun : 0;
        return (
          <div key={i} style={{ position: "absolute", left: x - 100, top: y - 100 - bounce, width: 200, height: 200, transform: `scale(${s})`, borderRadius: "50%", background: "radial-gradient(circle, #3A1C4E, #1A0A22)", border: `5px solid ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 0 30px rgba(255,190,80,0.4)", zIndex: 4 }}>
            <Symbol icon={f.icon} size={96} />
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 30, color: CREAM, marginTop: 2 }}>{f.ml}</div>
          </div>
        );
      })}
      {(() => {
        const s = popIn(t, bookAt, 0.4);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: cx - 120, top: cy - 120, transform: `scale(${s})`, zIndex: 5, filter: "drop-shadow(0 0 30px rgba(255,200,90,0.8))" }}>
            <Symbol icon="book" size={240} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 40, color: MAROON }}>കഥ</div>
          </div>
        );
      })()}
      <Sfx at={bookAt} src={SFX.chime} vol={0.35} />
      <Sparkles x={cx} y={cy} w={900} h={900} at={funAt} count={22} seed="fw" />
      <Headline at={funAt} ml="കൂടുതൽ രസകരം!" en="more fun" y={1330} size={80} color={GOLD} />
      <Sfx at={funAt} src={SFX.pop} vol={0.35} />
      <Danish m={{ poses: [{ at: 0, pose: "curious" }, { at: funAt, pose: "celebrating" }], x: 880, y: 1920, h: 420, enter: "slideR", at: 0.2, flip: true }} />
    </NightBg>
  );
};

// 19 · commentBubbles: Happy Deepavali! + comment bubbles asking for the next festival story
const BUBBLES = [
  { ml: "ഓണത്തിന്റെ കഥ?", x: 250 },
  { ml: "Holi story please!", x: 760, latin: true },
  { ml: "വിഷു!", x: 300 },
  { ml: "ക്രിസ്മസ്?", x: 800 },
  { ml: "Eid story!", x: 240, latin: true },
  { ml: "Navaratri?", x: 780, latin: true },
];
const CommentBubbles: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const titleAt = n(props, "titleAt", 0.3);
  const bubblesAt = n(props, "bubblesAt", Math.max(1.0, dur * 0.4));
  const buttonAt = n(props, "buttonAt", Math.max(1.4, dur - 1.6));
  const tap = buttonAt + 0.6;
  const press = t > tap && t < tap + 0.25 ? 0.9 : 1;
  return (
    <NightBg tint="#40163A">
      <Firework at={0.15} x={250} y={420} color="255,200,90" seed="cb1" />
      <Firework at={0.5} x={830} y={380} color="255,120,170" seed="cb2" />
      <Firework at={titleAt + 1.2} x={540} y={300} r={220} color="140,220,255" seed="cb3" />
      <Sfx at={0.15} src={SFX.firecracker} vol={0.3} alt={SFX.pop} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", transform: `scale(${popIn(t, titleAt, 0.45)})`, fontFamily: fonts.latin, fontWeight: 900, lineHeight: 1.0, textShadow: "0 0 40px rgba(255,180,60,0.9), 0 8px 0 rgba(0,0,0,0.5)" }}>
        <div style={{ fontSize: 120, color: CREAM }}>Happy</div>
        <div style={{ fontSize: 150, color: GOLD }}>Deepavali!</div>
      </div>
      {BUBBLES.map((b, i) => {
        const at = bubblesAt + i * 0.3;
        if (t < at) return null;
        const lt = t - at;
        const s = popIn(t, at, 0.35);
        const y = 1500 - lt * 170;
        return (
          <div key={i} style={{ position: "absolute", left: b.x - 180, top: y, width: 360, transform: `scale(${s})`, opacity: Math.min(1, 3 - lt * 0.6), zIndex: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#FFF8E8", borderRadius: 24, padding: "12px 18px", border: "4px solid #140A0C", boxShadow: "0 8px 0 rgba(0,0,0,0.25)" }}>
              <div style={{ width: 46, height: 46, borderRadius: "50%", background: ["#FF8A1E", "#E8336D", "#2BB3A3", "#7B4BD8", "#4CAF50", "#2196F3"][i], flexShrink: 0 }} />
              <div style={{ fontFamily: b.latin ? fonts.latin : fonts.ml, fontWeight: 800, fontSize: 34, color: INK }}>{b.ml}</div>
            </div>
          </div>
        );
      })}
      {BUBBLES.map((_, i) => (
        <Sfx key={i} at={bubblesAt + i * 0.3} src={SFX.pop} vol={0.2} />
      ))}
      {(() => {
        const s = popIn(t, buttonAt, 0.4);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 175, top: 760, transform: `scale(${s * press})`, display: "flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 999, background: "linear-gradient(90deg, #FF8A1E, #E8336D)", border: "5px solid #fff", boxShadow: "0 0 40px rgba(255,120,80,0.6)", zIndex: 8 }}>
            <svg width={56} height={56} viewBox="0 0 24 24">
              <path d="M4,4 H20 V16 H9 L4,20 Z" fill="#fff" />
            </svg>
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 52, color: "#fff" }}>കമന്റ് ചെയ്യൂ</div>
          </div>
        );
      })()}
      <Sfx at={tap} src={SFX.pop} vol={0.4} />
      <Danish m={{ pose: "celebrating", x: 840, y: 1920, h: 520, enter: "slideR", at: 0.1, flip: true }} />
    </NightBg>
  );
};

export const DIWALI_SCENES = {
  diyaHook: DiyaHook,
  jackSure: JackSure,
  onlyStory: OnlyStory,
  diwaliTitle: DiwaliTitle,
  diyaRow: DiyaRow,
  storyBook: StoryBook,
  ramayanaReveal: RamayanaReveal,
  exileBattle: ExileBattle,
  ayodhyaLights: AyodhyaLights,
  beliefCard: BeliefCard,
  southMap: SouthMap,
  krishnaStory: KrishnaStory,
  lakshmiCoins: LakshmiCoins,
  threeFaiths: ThreeFaiths,
  notJustParty: NotJustParty,
  darkToLight: DarkToLight,
  festivalOfLights: FestivalOfLights,
  festivalWheel: FestivalWheel,
  commentBubbles: CommentBubbles,
} as const;
