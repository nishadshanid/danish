import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { fonts } from "../../theme";
import { ForegroundFronds, GodRays, Particles, useT } from "../../world25/Stage";
import { Danish, S, num, out, posesOf } from "./biggboss";
import { has, lin, popIn, rnd, Sfx } from "./ronaldo";
import { MASCOT_SCENES } from "./mascot";
import type { SceneProps } from "./index";

/* "One character, two epics" (rishyasringa): the sage Rishyasringa in the film Vaisali (1988) and in the Ramayana.
   The narrator trips over the name three times (and over "Putrakameshti" once); those fumbles are the running gag:
   a name card whose letters tangle and fall, a fail counter, an "ഈ കഥാപാത്രം 👉" sticker used as the safe option,
   and one clean success. The user's stills are in public/vaisali/ and public/ramayana/ (kept as sent); the cropped,
   upscaled copies are in up/. Everything else is drawn here.
   Palette arc: forest green → dry amber → rain blue → royal gold → night (link).
   Safe zones: text y 220–1440, no text within 160 px of the right edge. */

const GOLD = "#F0CB74";
const CREAM = "#F6ECD2";
const INK = "#0B0D14";
const RED = "#E8463C";
const GREEN = "#3FBF6B";
const up = (dir: string, n: string, raw: string) => (has(`${dir}/up/${n}.png`) ? `${dir}/up/${n}.png` : `${dir}/${raw}`);
const P = {
  sage: up("vaisali", "sage", "Rishyasringa close-up.jpg"),
  forest: up("vaisali", "forest", "Rishyasringa in the forest.jpg"),
  vaisali: up("vaisali", "vaisali", "Vaisali with him.avif"),
  king: up("vaisali", "king", "Anga king Lomapada.jpeg"),
  rain1: up("vaisali", "rain1", "The rain climax 1.jpg"),
  rain2: up("vaisali", "rain2", "The rain climax 2.jpg"),
  vPoster: up("vaisali", "poster", "vaishali movie poster.jpg"),
  rama: up("ramayana", "rama", "Ram.jpg"),
  rPoster: up("ramayana", "poster", "ramayana movie poster.jpg"),
  dasharatha: up("ramayana", "dasharatha", "Dasharatha.jpg"),
  yagam: up("ramayana", "yagam", "The yagam scene.png"),
  brothers: up("ramayana", "brothers", "The four brothers Ramayana movie.webp"),
};
/** the two tongue-twisters, split where the tongue trips */
const NAME = ["ഋ", "ഷ്യ", "ശൃം", "ഗൻ"];
const YAGAM = ["പു", "ത്ര", "കാ", "മേ", "ഷ്ടി"];

const ease = Easing.inOut(Easing.cubic);
const ats = (v: unknown, d: number[]) => (Array.isArray(v) && v.length >= d.length ? (v as number[]) : d);
type M = { at: number; pose: string }[];
const shake = (t: number, at: number, amp = 10, len = 0.4) => (t > at && t < at + len ? Math.sin((t - at) * 70) * amp * (1 - (t - at) / len) : 0);

// ─── set dressing ────────────────────────────────────────────────────────
const TONE = {
  forest: { a: "#2F6B3F", b: "#12301F", c: "#06120C", dust: "200,255,190" },
  dry: { a: "#E9A24A", b: "#9A4A16", c: "#3A1606", dust: "255,220,160" },
  rain: { a: "#3B5E8C", b: "#182C4C", c: "#080F1E", dust: "190,220,255" },
  gold: { a: "#8A5A14", b: "#3A2208", c: "#120903", dust: "255,215,130" },
  night: { a: "#2A2550", b: "#120F2A", c: "#06050F", dust: "240,203,116" },
} as const;
type Tone = keyof typeof TONE;

const Bg: React.FC<{ tone: Tone; mix?: Tone; k?: number }> = ({ tone, mix, k = 0 }) => {
  const c = TONE[tone];
  const m = mix ? TONE[mix] : null;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(120% 75% at 50% 38%, ${c.a} 0%, ${c.b} 62%, ${c.c} 100%)` }} />
      {m && k > 0 && <AbsoluteFill style={{ background: `radial-gradient(120% 75% at 50% 38%, ${m.a} 0%, ${m.b} 62%, ${m.c} 100%)`, opacity: k }} />}
      <Particles count={24} color={(m && k > 0.5 ? m : c).dust} size={[2, 5]} speed={0.5} seed={`rs-${tone}`} glow rise />
    </AbsoluteFill>
  );
};

/** Caption: Malayalam line + small English line. */
const Cap: React.FC<{ ml: string; en?: string; y?: number; at?: number; until?: number; size?: number; color?: string; x?: number; w?: number }> = ({ ml, en, y = 236, at = 0, until, size = 72, color = CREAM, x = 500, w = 800 }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  const o = until === undefined ? 1 : 1 - lin(t, until, until + 0.2);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: x - w / 2, width: w, textAlign: "center", transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5) * o, zIndex: 6 }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.2, color, WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.45)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(27, size * 0.4), letterSpacing: "0.12em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.95)", marginTop: 6 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** A film still in a cream frame: pops in, drifts slowly (never frozen). */
const Frame: React.FC<{ src: string; x: number; y: number; w: number; h: number; at?: number; rot?: number; pos?: string; dim?: number; glow?: string; tag?: string; tagEn?: string; round?: boolean; z?: number; s?: number; grey?: number }> = ({ src, x, y, w, h, at = 0, rot = 0, pos = "50% 50%", dim = 0, glow, tag, tagEn, round, z = 3, s, grey = 0 }) => {
  const t = useT();
  const p = s ?? popIn(t, at, 0.45);
  if (p <= 0) return null;
  const drift = 1.05 + 0.05 * lin(t, at, at + 7);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: z, transform: `rotate(${rot + Math.sin(t * 0.9 + x) * 0.6}deg) scale(${p})`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: round ? "50%" : 26, border: `10px solid ${CREAM}`, overflow: "hidden", background: "#111", boxShadow: glow ? `0 0 70px ${glow}, 0 24px 44px rgba(0,0,0,0.55)` : "0 24px 44px rgba(0,0,0,0.55)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${drift})`, filter: `grayscale(${grey}) brightness(${1 - dim})` }} />
      </div>
      {tag && (
        <div style={{ position: "absolute", left: "50%", bottom: -34, transform: `translateX(-50%) rotate(${-rot}deg)`, whiteSpace: "nowrap", textAlign: "center", padding: "8px 26px 4px", borderRadius: 24, background: CREAM, border: `4px solid ${GOLD}`, boxShadow: "0 10px 20px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: "#2A1A0A" }}>{tag}</div>
          {tagEn && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 21, letterSpacing: "0.1em", color: "#8A5A18", lineHeight: 1.2 }}>{tagEn.toUpperCase()}</div>}
        </div>
      )}
    </div>
  );
};

const Stamp: React.FC<{ text: string; en?: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number }> = ({ text, en, x, y, at, rot = -7, color = RED, size = 76 }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.16);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.4 - 1.4 * out(p)})`, opacity: Math.min(1, p * 2), zIndex: 8, border: `8px solid ${color}`, borderRadius: 18, padding: "6px 30px 2px", background: "rgba(14,4,5,0.88)", boxShadow: `0 0 40px ${color}88`, textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, color, lineHeight: 1.25 }}>{text}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: size * 0.36, letterSpacing: "0.14em", color: CREAM, lineHeight: 1.3, marginBottom: 6 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

const Flash: React.FC<{ at: number; color?: string; k?: number }> = ({ at, color = "#fff", k = 0.5 }) => {
  const t = useT();
  if (t < at || t > at + 0.25) return null;
  return <AbsoluteFill style={{ background: color, opacity: k * (1 - (t - at) / 0.25), zIndex: 9 }} />;
};

const Host: React.FC<{ props: Record<string, unknown>; d: M; x?: number; h?: number; side?: "L" | "R"; at?: number }> = ({ props, d, x, h = 600, side = "L", at = 0.1 }) => (
  <AbsoluteFill style={{ zIndex: 6, pointerEvents: "none" }}>
    <Danish x={x ?? (side === "L" ? 210 : 850)} y={1915} h={h} flip={side === "R"} enter={side === "L" ? "slideL" : "slideR"} at={at} poses={posesOf(props.poses, d as never)} />
  </AbsoluteFill>
);

/** Sweat drops flying off Danish's head while the name goes wrong. */
const Sweat: React.FC<{ x: number; y: number; from: number; until: number }> = ({ x, y, from, until }) => {
  const t = useT();
  if (t < from || t > until) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 5 }}>
      {[0, 1, 2, 3].map((i) => {
        const p = ((t - from) * 1.6 + i * 0.27) % 1;
        const a = -2.4 + i * 0.55;
        const cx = x + Math.cos(a) * (40 + 90 * p);
        const cy = y + Math.sin(a) * (40 + 90 * p) + 60 * p * p;
        return <path key={i} d={`M${cx},${cy - 16} q13,18 0,28 q-13,-10 0,-28 z`} fill="#8FD3FF" stroke="#2A6FA8" strokeWidth={3} opacity={1 - p} />;
      })}
    </svg>
  );
};

/** "*ahem*" bubble: the real throat clear is in the take; this just points at it. */
const Ahem: React.FC<{ at: number; x?: number; y?: number; until?: number }> = ({ at, x = 420, y = 1330, until }) => {
  const t = useT();
  const s = popIn(t, at, 0.3) * (until === undefined ? 1 : 1 - lin(t, until, until + 0.15));
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${Math.sin(t * 30) * 2.5}deg)`, zIndex: 7, padding: "12px 30px 8px", borderRadius: 40, borderBottomLeftRadius: 6, background: "#FFF8E8", border: `5px solid ${INK}`, boxShadow: "0 10px 0 rgba(0,0,0,0.3)", whiteSpace: "nowrap", textAlign: "center" }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 56, color: INK, lineHeight: 1.2 }}>ഹ്ഹും… 😅</div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 24, letterSpacing: "0.14em", color: "#8A5A18" }}>*AHEM*</div>
    </div>
  );
};

/** The tongue-twister card. `shown` = how many chunks have been said (fractional = popping in), `tangle` 0..1 knots
    the letters and drops them, `wobble` makes a shaky attempt, `gold` is the clean success. */
const NameCard: React.FC<{ chunks: string[]; x: number; y: number; shown: number; tangle?: number; wobble?: number; gold?: number; size?: number; seed?: number; snapLast?: number; tick?: number }> = ({ chunks, x, y, shown, tangle = 0, wobble = 0, gold = 0, size = 118, seed = 1, snapLast = 0, tick = 0 }) => {
  const t = useT();
  if (shown <= 0) return null;
  const fall = tangle * tangle;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${1 + 0.12 * gold}) rotate(${wobble * Math.sin(t * 22) * 2.5}deg)`, zIndex: 6, padding: `${size * 0.1}px ${size * 0.42}px ${size * 0.02}px`, borderRadius: size * 0.36, background: gold > 0.5 ? "linear-gradient(180deg,#FFF3C4,#F0CB74)" : CREAM, border: `6px solid ${gold > 0.5 ? "#FFF8DC" : tangle > 0.05 ? RED : GOLD}`, boxShadow: gold > 0.5 ? `0 0 90px ${GOLD}, 0 16px 30px rgba(0,0,0,0.5)` : "0 16px 30px rgba(0,0,0,0.5)", whiteSpace: "nowrap", opacity: 1 - lin(tangle, 0.75, 1) * 0.0 }}>
      <div style={{ display: "flex", alignItems: "baseline", minWidth: size * 0.8, minHeight: size * 1.25 }}>
        {chunks.map((c, i) => {
          const s = Math.max(0, Math.min(1, shown - i));
          if (s <= 0) return <span key={i} style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.25, opacity: 0.14, color: "#3A2A14" }}>{c}</span>;
          const pop = Easing.out(Easing.back(2.2))(s);
          const k = (rnd(i, seed) - 0.5) * 2;
          const last = i === chunks.length - 1 ? snapLast : 0;
          const tx = k * 150 * tangle + last * 120;
          const ty = fall * (520 + 180 * rnd(i, seed + 3)) + wobble * Math.sin(t * 17 + i * 2) * 9 - Math.sin(Math.PI * Math.min(1, tangle * 3)) * 60 + last * last * 600;
          const r = k * 170 * tangle + wobble * Math.sin(t * 13 + i) * 9 + last * 70;
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.25, color: gold > 0.5 ? "#5A3606" : tangle > 0.05 || last > 0 ? RED : "#2A1A0A", transform: `translate(${tx}px, ${ty}px) rotate(${r}deg) scale(${pop})`, opacity: 1 - lin(tangle, 0.7, 1) - lin(last, 0.6, 1) }}>
              {c}
            </span>
          );
        })}
        {tick > 0 && <span style={{ display: "inline-block", marginLeft: 18, fontSize: size * 0.7, transform: `scale(${tick})` }}>✅</span>}
      </div>
    </div>
  );
};

/** Running score of the name attempts. */
const Score: React.FC<{ fails: number; ok?: number; bumpAt?: number; x?: number; y?: number; at?: number; next?: { fails?: number; ok?: number } }> = ({ fails, ok = 0, bumpAt, x = 740, y = 1385, at = 0, next }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0) return null;
  const after = bumpAt !== undefined && t >= bumpAt;
  const f = after && next?.fails !== undefined ? next.fails : fails;
  const o = after && next?.ok !== undefined ? next.ok : ok;
  const bump = bumpAt !== undefined && t >= bumpAt ? 1 + 0.35 * Math.max(0, 1 - (t - bumpAt) / 0.35) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s * bump}) rotate(-2deg)`, zIndex: 7, padding: "10px 26px 8px", borderRadius: 26, background: "rgba(10,10,18,0.9)", border: `4px solid ${after ? (next?.ok !== undefined ? GREEN : RED) : GOLD}`, boxShadow: "0 12px 24px rgba(0,0,0,0.5)", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 700, fontSize: 30, color: CREAM, lineHeight: 1.25 }}>പേര് പറയാൻ ശ്രമം</div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: 1.2 }}>
        <span style={{ opacity: o > 0 ? 1 : 0.35 }}>✅ {o}</span>
        <span style={{ margin: "0 16px", opacity: 0.4 }}>·</span>
        <span style={{ opacity: f > 0 ? 1 : 0.35 }}>❌ {f}</span>
      </div>
    </div>
  );
};

/** The safe option: a sticker that says "this character". */
const Sticker: React.FC<{ x: number; y: number; at: number; rot?: number; size?: number }> = ({ x, y, at, rot = -5, size = 86 }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.18);
  const sc = 2.6 - 1.6 * out(p);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + Math.sin(t * 2.2) * 1.2}deg) scale(${sc})`, opacity: Math.min(1, p * 2), zIndex: 8, padding: `${size * 0.14}px ${size * 0.5}px ${size * 0.04}px`, borderRadius: 22, background: "#FFD23F", border: `6px solid ${INK}`, boxShadow: "0 12px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap", textAlign: "center" }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, color: INK, lineHeight: 1.25 }}>ഈ കഥാപാത്രം 👆</div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: size * 0.3, letterSpacing: "0.14em", color: "#6A4A00", lineHeight: 1.4 }}>THIS CHARACTER</div>
    </div>
  );
};

const Rain: React.FC<{ k: number; z?: number }> = ({ k, z = 4 }) => {
  const t = useT();
  if (k <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.6 * k, zIndex: z, pointerEvents: "none" }}>
      {new Array(80).fill(0).map((_, i) => {
        const x = (i * 131) % 1140;
        const y = ((t * 1700 + i * 211) % 2100) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 64} stroke="#CFE2FF" strokeWidth={3} strokeLinecap="round" />;
      })}
    </svg>
  );
};

const Confetti: React.FC<{ at: number; x?: number; y?: number; n?: number }> = ({ at, x = 540, y = 800, n = 70 }) => {
  const t = useT();
  if (t < at) return null;
  const u = t - at;
  const C = ["#FFD23F", "#E8463C", "#3FBF6B", "#4A7BE8", "#F6ECD2", "#FF8AC2"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 7, pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const a = rnd(i, 1) * Math.PI * 2;
        const v = 500 + 900 * rnd(i, 2);
        const px = x + Math.cos(a) * v * (1 - Math.exp(-u * 2.2)) * 0.6;
        const py = y + Math.sin(a) * v * (1 - Math.exp(-u * 2.2)) * 0.6 - 200 * (1 - Math.exp(-u * 3)) + 420 * u * u;
        return <rect key={i} x={px} y={py} width={16 + 10 * rnd(i, 3)} height={10} rx={3} fill={C[i % C.length]} transform={`rotate(${(u * 500 + i * 40) % 360} ${px} ${py})`} opacity={1 - lin(u, 1.6, 2.6)} />;
      })}
    </svg>
  );
};

/** Drawn cradle; `fill` 0..1 lights it up when a child arrives. */
const Cradle: React.FC<{ x: number; y: number; w?: number; rock?: number; fill?: number; q?: boolean }> = ({ x, y, w = 190, rock = 1, fill = 0, q }) => {
  const t = useT();
  const r = Math.sin(t * 2.4 + x) * 6 * rock;
  const h = w * 0.9;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: 4, filter: fill > 0 ? `drop-shadow(0 0 ${30 * fill}px ${GOLD})` : "drop-shadow(0 10px 10px rgba(0,0,0,0.4))" }}>
      <svg viewBox="0 0 200 180" width={w} height={h} style={{ overflow: "visible" }}>
        <path d="M30,20 L30,170 M170,20 L170,170 M14,170 H46 M154,170 H186 M30,24 H170" stroke="#5A3A18" strokeWidth={9} strokeLinecap="round" fill="none" />
        <g transform={`rotate(${r} 100 24)`}>
          <path d="M52,24 L60,84 M148,24 L140,84" stroke="#C9A25A" strokeWidth={5} />
          <path d="M40,84 H160 Q156,140 100,140 Q44,140 40,84 z" fill={fill > 0.5 ? "#F0CB74" : "#8A5A2A"} stroke="#3A2208" strokeWidth={6} strokeLinejoin="round" />
          {fill > 0.3 && <circle cx={100} cy={82} r={22 * fill} fill="#FFE9B8" stroke="#3A2208" strokeWidth={5} />}
          {q && fill <= 0 && (
            <text x={100} y={124} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={44} fill="#FFE9B8">
              ?
            </text>
          )}
        </g>
      </svg>
    </div>
  );
};

/** Drawn flames (sit over the real fire in the yagam still). */
const Flames: React.FC<{ x: number; y: number; k: number; w?: number }> = ({ x, y, k, w = 260 }) => {
  const t = useT();
  if (k <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 5, pointerEvents: "none", filter: "drop-shadow(0 0 40px rgba(255,150,40,0.9))" }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fx = x + (i - 2) * (w / 5);
        const hh = (170 + 110 * Math.sin(t * 9 + i * 1.7) + (i === 2 ? 110 : 0)) * k;
        const sway = Math.sin(t * 6 + i) * 22;
        return <path key={i} d={`M${fx - 44},${y} Q${fx - 50},${y - hh * 0.5} ${fx + sway},${y - hh} Q${fx + 50},${y - hh * 0.5} ${fx + 44},${y} z`} fill={i % 2 ? "#FFB02E" : "#FF6A1A"} opacity={0.9} />;
      })}
      {[0, 1, 2].map((i) => {
        const fx = x + (i - 1) * (w / 4);
        const hh = (90 + 60 * Math.sin(t * 11 + i * 2.3)) * k;
        return <path key={`c${i}`} d={`M${fx - 22},${y} Q${fx},${y - hh * 1.4} ${fx + 22},${y} z`} fill="#FFF0A8" />;
      })}
      {new Array(10).fill(0).map((_, i) => {
        const p = (t * 0.7 + rnd(i, 7)) % 1;
        return <circle key={`s${i}`} cx={x + (rnd(i, 8) - 0.5) * w + Math.sin(t * 3 + i) * 20} cy={y - 120 - p * 500} r={5} fill="#FFD27A" opacity={(1 - p) * k} />;
      })}
    </svg>
  );
};

/** layout shared by the name-fumble shots: the sage's still, the name card under it, Danish bottom-left */
const SAGE = { x: 560, y: 660, w: 640, h: 640 };
const CARD_Y = 1120;

// ─── 1 / 6: is there any connection? ─────────────────────────────────────
const RsHook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v2 = props.v === 2;
  const at = num(props.at, dur * 0.45); // the Ramayana side arrives
  const at2 = num(props.at2, dur * 0.75); // "…connection?"
  const link = lin(t, at2 - 0.35, at2);
  const pointAt = num(props.pointAt, 1.3);
  return (
    <AbsoluteFill>
      <Bg tone={v2 ? "forest" : "night"} mix={v2 ? "gold" : undefined} k={v2 ? ease(lin(t, at, at + 0.6)) * 0.7 : 0} />
      <Frame src={P.sage} x={300} y={690} w={460} h={500} rot={-4} at={0.1} pos="40% 30%" tag="വൈശാലി" tagEn="Vaisali · 1988" glow={t > pointAt && t < at ? GOLD : undefined} />
      <Frame src={v2 ? P.rPoster : P.rama} x={700} y={v2 ? 1060 : 1090} w={v2 ? 400 : 480} h={v2 ? 460 : 380} rot={4} at={at} pos={v2 ? "50% 20%" : "30% 40%"} tag={v2 ? "രാമായണം" : "ശ്രീരാമൻ"} tagEn={v2 ? "Ramayana" : "Sri Rama"} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 5 }}>
        <path d="M470,900 Q520,930 560,985" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeDasharray="0.06 0.05" pathLength={1} strokeDashoffset={0} opacity={link} style={{ clipPath: `inset(0 0 ${100 - link * 100}% 0)` }} />
      </svg>
      {(() => {
        const s = popIn(t, at2, 0.4);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 520, top: 950, transform: `translate(-50%,-50%) scale(${s * (1 + 0.06 * Math.sin(t * 6))}) rotate(${Math.sin(t * 3) * 8}deg)`, zIndex: 7, width: 150, height: 150, borderRadius: 75, background: RED, border: `8px solid ${CREAM}`, boxShadow: `0 0 60px ${RED}`, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 112, lineHeight: "138px", color: "#fff" }}>
            ?
          </div>
        );
      })()}
      <Cap ml={v2 ? "രാമായണവുമായി എന്ത് ബന്ധം?" : "ഇവർ തമ്മിൽ ബന്ധമുണ്ടോ?"} en={v2 ? "What links him to the Ramayana?" : "Is there any connection?"} at={at2 - 0.2} size={v2 ? 56 : 62} />
      {!v2 && <Sticker x={290} y={1065} at={pointAt} size={44} rot={-6} />}
      <Sfx at={at} src={S("whoosh")} vol={0.35} />
      <Sfx at={at2} src={S("sting")} vol={0.4} />
      {!v2 && <Sfx at={pointAt} src={S("stamp")} vol={0.4} />}
      <Host props={props} d={[{ at: 0, pose: "curious" }, { at: pointAt, pose: "pointing" }, { at: at2, pose: "thinking" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 2: what we saw in Vaisali… (the name is about to be said) ───────────
const RsIntro: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.5); // "…saw"
  const k = ease(lin(t, at - 0.25, at + 0.2));
  return (
    <AbsoluteFill>
      <Bg tone="forest" />
      <Frame src={P.vPoster} x={540 - 330 * k} y={720 - 360 * k} w={760 - 500 * k} h={760 - 500 * k} rot={-3 * (1 - k) - 6 * k} at={0.05} z={5} />
      <Frame src={P.sage} {...SAGE} at={at - 0.1} pos="40% 30%" rot={2} />
      <Cap ml="വൈശാലി (1988)" en="Vaisali · dir. Bharathan" at={0.25} until={at - 0.2} y={1180} />
      {/* an empty name plate waiting for the name */}
      {(() => {
        const s = popIn(t, at + 0.15, 0.35);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 540, top: CARD_Y, transform: `translate(-50%,-50%) scale(${s})`, zIndex: 6, padding: "14px 50px 6px", borderRadius: 42, background: CREAM, border: `6px solid ${GOLD}`, boxShadow: "0 16px 30px rgba(0,0,0,0.5)", fontFamily: fonts.ml, fontWeight: 800, fontSize: 84, color: "#2A1A0A", lineHeight: 1.3, whiteSpace: "nowrap" }}>
            പേര്: <span style={{ opacity: Math.sin(t * 9) > 0 ? 1 : 0.15 }}>▍</span>
          </div>
        );
      })()}
      <Score fails={0} at={at + 0.3} />
      <Sfx at={at - 0.1} src={S("whoosh")} vol={0.3} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "pointing" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 3 / 11 / 17: the fumbles ────────────────────────────────────────────
const RsFumble: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v = num(props.v, 1);
  const at = num(props.at, 0.4); // the attempt starts
  const failAt = num(props.failAt, dur * 0.35); // …and dies
  const at2 = num(props.at2, dur * 0.5); // v1: second attempt · v3: "this character" instead
  const ahemAt = num(props.ahemAt, dur * 0.75); // the throat clear
  const sx = shake(t, failAt, 16, 0.45) + (v === 1 ? shake(t, ahemAt - 0.3, 10, 0.3) : 0);
  if (v === 2) {
    // "Putrakamesh—": the word snaps before its last letter
    const shown = lin(t, at, failAt - 0.05) * 4.2;
    const snap = ease(lin(t, failAt, failAt + 0.7));
    return (
      <AbsoluteFill>
        <Bg tone="gold" />
        <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
          <Frame src={P.yagam} x={540} y={640} w={940} h={560} at={0} rot={-1.5} dim={0.35 * lin(t, failAt, failAt + 0.3)} />
          <NameCard chunks={YAGAM} x={520} y={CARD_Y - 60} shown={shown + (t > failAt ? 1 : 0)} snapLast={snap} tangle={lin(t, failAt + 0.25, failAt + 1.3) * 0.22} size={104} seed={5} />
        </AbsoluteFill>
        <Stamp text="വീണ്ടും തെറ്റി!" en="Tripped again" x={500} y={300} at={failAt + 0.1} size={70} />
        <Ahem at={ahemAt} x={410} y={1275} />
        <Sweat x={210} y={1490} from={failAt} until={dur} />
        <Score fails={1} ok={0} bumpAt={failAt + 0.15} next={{ fails: 2 }} />
        <Flash at={failAt} color={RED} k={0.3} />
        <Sfx at={failAt} src={S("fail")} vol={0.5} />
        <Sfx at={failAt + 0.02} src={S("rewind")} vol={0.4} />
        <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: failAt, pose: "thinking" }]} x={200} />
      </AbsoluteFill>
    );
  }
  if (v === 3) {
    // "Rishya—" … brakes … "this character"
    const shown = lin(t, at, failAt) * 1.6;
    const tg = lin(t, failAt, failAt + 0.5);
    return (
      <AbsoluteFill>
        <Bg tone="rain" mix="night" k={0.5} />
        <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
          <Frame src={P.sage} {...SAGE} at={0} pos="40% 30%" rot={-2} glow={t > at2 ? "#FFD23F" : undefined} />
          <NameCard chunks={NAME} x={540} y={CARD_Y} shown={shown} tangle={tg} seed={9} />
        </AbsoluteFill>
        <Sticker x={540} y={CARD_Y} at={at2} size={84} />
        <Stamp text="റിസ്ക് എടുക്കണ്ട!" en="Not risking it" x={500} y={300} at={at2 + 0.2} size={76} color="#FFD23F" />
        <Sweat x={210} y={1490} from={failAt} until={at2 + 0.3} />
        <Score fails={2} ok={1} bumpAt={failAt + 0.1} next={{ fails: 3 }} />
        <Flash at={failAt} color={RED} k={0.3} />
        <Sfx at={failAt} src={S("scramble")} vol={0.4} />
        <Sfx at={failAt + 0.05} src={S("fail")} vol={0.45} />
        <Sfx at={at2} src={S("stamp")} vol={0.55} />
        <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: failAt, pose: "thinking" }, { at: at2, pose: "confident" }]} x={200} />
      </AbsoluteFill>
    );
  }
  // v1: "Rish… Rishyasri…" (falls apart), then a shaky second go, then the throat clear
  const second = t >= at2 - 0.05;
  const shown1 = lin(t, at, failAt) * 2.6;
  const tg1 = lin(t, failAt, failAt + 0.55);
  const shown2 = lin(t, at2, ahemAt - 0.45) * 4;
  const droop = lin(t, ahemAt - 0.3, ahemAt + 0.5);
  return (
    <AbsoluteFill>
      <Bg tone="forest" />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <Frame src={P.sage} {...SAGE} at={0} s={1} pos="40% 30%" rot={2} />
        {!second && <NameCard chunks={NAME} x={540} y={CARD_Y} shown={shown1} tangle={tg1} seed={2} />}
        {second && <NameCard chunks={NAME} x={540} y={CARD_Y} shown={shown2} wobble={1} tangle={droop * 0.3} seed={4} />}
      </AbsoluteFill>
      <Stamp text="വല്ലാത്തൊരു പേര്!" en="What a name!" x={500} y={300} at={ahemAt - 0.35} size={78} />
      <Ahem at={ahemAt} x={410} y={1275} />
      <Sweat x={210} y={1470} from={failAt} until={dur} />
      <Score fails={0} bumpAt={failAt + 0.15} next={{ fails: 1 }} />
      <Flash at={failAt} color={RED} k={0.3} />
      <Sfx at={failAt} src={S("scramble")} vol={0.4} />
      <Sfx at={failAt + 0.05} src={S("rewind")} vol={0.45} />
      <Sfx at={ahemAt - 0.35} src={S("stamp")} vol={0.55} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: failAt, pose: "thinking" }, { at: at2, pose: "explaining" }, { at: ahemAt - 0.3, pose: "curious" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 4: …"this character" it is ──────────────────────────────────────────
const RsSticker: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const at = num(props.at, 0.5);
  return (
    <AbsoluteFill>
      <Bg tone="forest" />
      <AbsoluteFill style={{ transform: `translateY(${shake(t, at, 12, 0.3)}px)` }}>
        <Frame src={P.sage} {...SAGE} at={0} s={1} pos="40% 30%" rot={2} glow={t > at ? "#FFD23F" : undefined} />
        <NameCard chunks={NAME} x={540} y={CARD_Y} shown={4} tangle={0.3} wobble={0.4} seed={4} />
      </AbsoluteFill>
      <Sticker x={540} y={CARD_Y} at={at} />
      <Score fails={1} />
      <Flash at={at} k={0.35} />
      <Sfx at={at} src={S("stamp")} vol={0.6} />
      <Sfx at={at + 0.15} src={S("ding")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "curious" }, { at: at, pose: "pointing" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 5: a young sage raised in the forest who has never seen a woman ─────
const RsForest: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.45); // "…doesn't even know about women"
  return (
    <AbsoluteFill>
      <Bg tone="forest" />
      <Frame src={P.forest} x={540} y={800} w={960} h={640} at={0.05} rot={-1.5} pos="60% 50%" />
      <ForegroundFronds color="#1E5A2C" />
      <Cap ml="കാട്ടിൽ വളർന്ന മുനികുമാരൻ" en="A young sage raised in the forest" at={0.3} size={66} />
      {(() => {
        const s = popIn(t, at, 0.4);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 610, top: 1215, transform: `translate(-50%,-50%) scale(${s}) rotate(${Math.sin(t * 2.5) * 3}deg)`, zIndex: 7, padding: "12px 34px 6px", borderRadius: 44, borderTopRightRadius: 8, background: "#FFF8E8", border: `5px solid ${INK}`, boxShadow: "0 10px 0 rgba(0,0,0,0.3)", textAlign: "center", whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 62, color: INK, lineHeight: 1.25 }}>സ്ത്രീ? 🤔 അതെന്താ?</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: "#8A5A18" }}>HAS NEVER SEEN A WOMAN</div>
          </div>
        );
      })()}
      <Sfx at={at} src={S("pop")} vol={0.45} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "curious" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 7: no rain in Anga ──────────────────────────────────────────────────
const RsDrought: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.4);
  const tip = ease(lin(t, at, at + 0.5));
  return (
    <AbsoluteFill>
      <Bg tone="dry" />
      <GodRays x={760} y={520} color="255,230,150" strength={0.9} count={11} />
      <div style={{ position: "absolute", left: 760 - 150, top: 520 - 150, width: 300, height: 300, borderRadius: 150, background: "radial-gradient(circle,#FFF6C8 0%,#FFD23F 55%,#FF9A1F 100%)", boxShadow: "0 0 140px #FFB02E", transform: `scale(${popIn(t, 0.1, 0.5) * (1 + 0.04 * Math.sin(t * 5))})`, zIndex: 2 }} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3 }}>
        <path d="M0,1150 Q300,1090 560,1130 T1080,1110 V1920 H0 z" fill="#B8742E" />
        <path d="M0,1250 Q400,1200 700,1240 T1080,1230 V1920 H0 z" fill="#8A4E1A" />
        {new Array(16).fill(0).map((_, i) => {
          const x = 40 + rnd(i, 1) * 1000;
          const y = 1290 + rnd(i, 2) * 520;
          const k = lin(t, 0.2 + i * 0.03, 0.6 + i * 0.03);
          return <path key={i} d={`M${x},${y} l${40 * k},${30 * k} l${-20 * k},${46 * k} l${50 * k},${34 * k} M${x + 40 * k},${y + 30 * k} l${60 * k},${-12 * k}`} stroke="#3A1A06" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        })}
        {/* wilted crops */}
        {[640, 760, 880].map((x, i) => (
          <path key={x} d={`M${x},1260 q${6 + i * 3},-90 ${50 + 20 * Math.sin(t * 1.5 + i)},-110`} stroke="#6A5A1E" strokeWidth={10} fill="none" strokeLinecap="round" />
        ))}
        {/* the empty pot tips over */}
        <g transform={`translate(380 1215) rotate(${-78 * tip})`}>
          <path d="M-60,-90 h120 l-10,22 q60,60 0,110 h-100 q-60,-50 0,-110 z" fill="#A2542A" stroke="#3A1A06" strokeWidth={7} strokeLinejoin="round" />
          <ellipse cx={0} cy={-90} rx={60} ry={14} fill="#2A1206" />
        </g>
      </svg>
      <Cap ml="അംഗരാജ്യം: മഴയില്ല!" en="Kingdom of Anga · no rain" at={0.3} />
      <Stamp text="വരൾച്ച" en="Drought" x={470} y={860} at={at + 0.2} size={96} color="#FFD23F" />
      <Sfx at={at + 0.3} src={S("thud")} vol={0.45} />
      <Sfx at={at + 0.2} src={S("stamp")} vol={0.5} />
      <Sweat x={210} y={1500} from={0.6} until={dur} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "thinking" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 8: "bring this character to the kingdom and it will rain" ───────────
const RsProphecy: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const [a1, a2, a3] = ats(props.ats, [dur * 0.1, dur * 0.3, dur * 0.5]);
  const who = num(props.at, dur * 0.72); // "…says the royal priest"
  const item = (at: number, x: number, node: React.ReactNode) => {
    const s = popIn(t, at, 0.35);
    return s <= 0 ? null : <div style={{ position: "absolute", left: x, top: 1180, transform: `translate(-50%,-50%) scale(${s})`, zIndex: 6 }}>{node}</div>;
  };
  const sym: React.CSSProperties = { fontFamily: fonts.latin, fontWeight: 800, fontSize: 90, color: CREAM, textShadow: "0 6px 0 rgba(0,0,0,0.5)" };
  return (
    <AbsoluteFill>
      <Bg tone="dry" mix="rain" k={ease(lin(t, a3, a3 + 0.8)) * 0.8} />
      <Frame src={P.king} x={540} y={730} w={720} h={430} at={0.05} rot={-1.5} pos="50% 35%" tag="അംഗരാജാവ് ലോമപാദൻ" tagEn="King Lomapada of Anga" />
      {/* the prophecy as an equation: him + the kingdom = rain */}
      <div style={{ position: "absolute", left: 90, top: 1065, width: 830, height: 230, borderRadius: 40, background: "rgba(10,10,18,0.78)", border: `5px solid ${GOLD}`, zIndex: 5, transform: `scale(${popIn(t, a1 - 0.15, 0.35)})` }} />
      {item(a1, 215, <div style={{ width: 170, height: 170, borderRadius: 85, overflow: "hidden", border: `7px solid #FFD23F` }}><Img src={staticFile(P.sage)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "40% 30%" }} /></div>)}
      {item(a2 - 0.1, 360, <div style={sym}>→</div>)}
      {item(a2, 500, <div style={{ fontSize: 150, lineHeight: 1 }}>🏰</div>)}
      {item(a3 - 0.1, 645, <div style={sym}>=</div>)}
      {item(a3, 790, <div style={{ fontSize: 150, lineHeight: 1, transform: `translateY(${Math.sin(t * 5) * 6}px)` }}>🌧️</div>)}
      <Cap ml="രാജഗുരു: അവൻ വന്നാൽ മഴ പെയ്യും!" en="The royal priest: bring him, rain will follow" at={who} size={52} />
      <Rain k={lin(t, a3, a3 + 0.6) * 0.5} z={4} />
      <Sfx at={a1} src={S("pop")} vol={0.4} />
      <Sfx at={a2} src={S("pop")} vol={0.4} />
      <Sfx at={a3} src={S("chime")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: a3, pose: "confident" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 9: so Vaisali brings him from the forest to Anga ────────────────────
const RsJourney: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.25); // the boat leaves the forest
  const at2 = num(props.at2, dur * 0.75); // …and reaches Anga
  const p = ease(lin(t, at, at2));
  const bx = 300 + 470 * p;
  const by = 1090 + Math.sin(t * 3) * 8;
  const rain = lin(t, at2 - 0.1, at2 + 0.6);
  return (
    <AbsoluteFill>
      <Bg tone="forest" mix="rain" k={p * 0.9} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 2 }}>
        {/* far bank: forest on the left, palace on the right (parallax against the boat) */}
        <g transform={`translate(${-120 * p} 0)`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={40 + i * 95} y={760} width={22} height={170} fill="#3A2412" />
              <ellipse cx={51 + i * 95} cy={720 + (i % 2) * 30} rx={78} ry={110} fill={i % 2 ? "#1E5A2C" : "#2A7A3A"} />
            </g>
          ))}
        </g>
        <g transform={`translate(${160 * (1 - p)} 0)`} opacity={0.35 + 0.65 * p}>
          <path d="M700,930 V720 h50 v-70 l40,-60 l40,60 v70 h60 v-110 l50,-70 l50,70 v110 h50 V930 z" fill="#E9C46A" stroke="#6A4A12" strokeWidth={6} strokeLinejoin="round" />
          <path d="M790,930 v-90 q40,-50 80,0 v90 z" fill="#6A4A12" />
          <path d="M785,590 v-50 l44,16 z" fill={RED} />
        </g>
        <path d="M0,930 H1080 V1300 H0 z" fill="#2E6FA0" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${((t * 60 + i * 210) % 1300) - 150},${980 + i * 52} q40,-18 80,0 t80,0`} stroke="#BFE3FF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} />
        ))}
        <path d="M0,1290 Q540,1250 1080,1290 V1920 H0 z" fill="#1B3A22" />
        {/* the boat */}
        <g transform={`translate(${bx} ${by}) rotate(${Math.sin(t * 3) * 2.5})`}>
          <path d="M-230,0 H230 Q200,96 110,104 H-110 Q-200,96 -230,0 z" fill="#7A4A1E" stroke="#2A1206" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-200,20 H200" stroke="#C9A25A" strokeWidth={8} strokeLinecap="round" />
        </g>
      </svg>
      <Frame src={P.vaisali} x={bx} y={by - 190} w={380} h={330} at={0.05} rot={Math.sin(t * 3) * 2.5} z={4} tag="വൈശാലി + ഈ കഥാപാത്രം" />
      <Rain k={rain} z={5} />
      <Cap ml="കാട് → അംഗരാജ്യം" en="Vaisali brings him to Anga" at={0.3} />
      <Stamp text="മഴ!" en="Rain" x={300} y={640} at={at2 + 0.25} size={110} color="#8FD3FF" />
      <Sfx at={at} src={S("splash")} vol={0.35} />
      <Sfx at={at2 + 0.25} src={S("chime")} vol={0.45} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "pointing" }, { at: at2 + 0.2, pose: "celebrating" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 10a: now, over to the Ramayana ──────────────────────────────────────
const RsRamayana: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <GodRays x={560} y={870} color="255,215,130" strength={0.9 * lin(t, 0.1, 0.8)} count={11} />
      <Frame src={P.rPoster} x={560} y={870} w={600} h={720} at={0.05} rot={2} pos="50% 20%" glow={GOLD} />
      <Cap ml="ഇനി രാമായണത്തിലേക്ക്…" en="Now, over to the Ramayana" at={0.25} size={60} />
      <Sfx at={0.15} src={S("conch")} vol={0.3} />
      <Host props={props} d={[{ at: 0, pose: "confident" }, { at: 0.8, pose: "pointing" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 10b: King Dasharatha of Ayodhya had no children ─────────────────────
const RsDasharatha: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.6); // "…had no children"
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <Frame src={P.dasharatha} x={420} y={770} w={580} h={700} at={0.05} rot={-2} pos="50% 15%" tag="ദശരഥൻ" tagEn="King of Ayodhya" dim={0.2 * lin(t, at, at + 0.4)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${popIn(t, at, 0.4)})`, transformOrigin: "790px 1180px", zIndex: 5 }}>
        <Cradle x={790} y={1180} w={360} q />
      </div>
      <Cap ml="ദശരഥന് മക്കളില്ല" en="King Dasharatha has no heir" at={at + 0.15} size={66} />
      <Sfx at={at} src={S("pop")} vol={0.45} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "thinking" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 12 / 14: the Putrakameshti yagam · its result ───────────────────────
const RsYagam: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v2 = props.v === 2;
  const at = num(props.at, dur * 0.45);
  const fire = lin(t, v2 ? 0 : at, (v2 ? 0 : at) + 0.5);
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <Frame src={P.yagam} x={540} y={700} w={980} h={600} at={0} s={v2 ? 1 : undefined} rot={-1.5} glow={fire > 0.5 ? "rgba(255,150,40,0.8)" : undefined} />
      <Flames x={688} y={830} k={fire * 0.6} w={170} />
      {!v2 && (
        <>
          <NameCard chunks={YAGAM} x={500} y={CARD_Y - 10} shown={lin(t, 0.2, at - 0.1) * 5} size={84} tick={popIn(t, at, 0.3)} gold={t > at ? 1 : 0} />
          <Cap ml="പുത്രകാമേഷ്ടി യാഗം" en="A fire ritual to be blessed with sons" at={at + 0.2} size={66} />
          <Sfx at={at} src={S("ding")} vol={0.45} />
          <Sfx at={at + 0.05} src={S("match-strike")} vol={0.4} />
        </>
      )}
      {v2 && (
        <>
          <Cap ml="യാഗത്തിന്റെ ഫലമായി…" en="And as a result of that ritual…" at={0.3} size={64} />
          {[0, 1, 2, 3].map((i) => {
            const p = ease(lin(t, at + i * 0.12, at + 0.9 + i * 0.12));
            const x = 688 + (140 + i * 225 - 688) * p;
            const y = 800 + (1200 - 800) * p - Math.sin(Math.PI * p) * 160;
            return <div key={i} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: "radial-gradient(circle,#fff,#FFD23F 60%,transparent 72%)", boxShadow: "0 0 50px #FFD23F", opacity: p > 0 ? 1 : 0, zIndex: 6 }} />;
          })}
          {[0, 1, 2, 3].map((i) => (
            <Cradle key={i} x={140 + i * 225} y={1200} w={190} fill={lin(t, at + 0.85 + i * 0.12, at + 1.2 + i * 0.12) * 0.25} q />
          ))}
          <Sfx at={at} src={S("rise")} vol={0.35} />
        </>
      )}
      <Host props={props} d={v2 ? [{ at: 0, pose: "explaining" }, { at: at, pose: "curious" }] : [{ at: 0, pose: "explaining" }, { at: at, pose: "confident" }]} x={v2 ? 200 : 880} side={v2 ? "L" : "R"} />
    </AbsoluteFill>
  );
};

// ─── 13: "…this very Rishyasringa!" (said right, at last) ────────────────
const RsSuccess: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.8); // the name starts
  const at2 = num(props.at2, dur * 0.6); // …and lands whole
  const done = t >= at2;
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <GodRays x={560} y={660} color="255,225,140" strength={done ? 1.2 : 0.3} count={13} />
      <AbsoluteFill style={{ transform: `translateY(${shake(t, at2, 14, 0.35)}px)` }}>
        <Frame src={P.sage} {...SAGE} at={0.05} pos="40% 30%" rot={-2} glow={done ? GOLD : undefined} />
        <NameCard chunks={NAME} x={540} y={CARD_Y} shown={lin(t, at, at2 - 0.05) * 4} gold={done ? 1 : 0} seed={3} tick={popIn(t, at2 + 0.1, 0.3)} size={112} />
      </AbsoluteFill>
      <Stamp text="ശരിയായി പറഞ്ഞു!" en="Nailed it" x={500} y={300} at={at2 + 0.15} size={78} color={GREEN} rot={-5} />
      <Confetti at={at2} y={900} />
      <Score fails={2} ok={0} bumpAt={at2 + 0.2} next={{ ok: 1 }} />
      <Flash at={at2} color="#FFF3C4" k={0.6} />
      <Sfx at={at2} src={S("crowd")} vol={0.5} />
      <Sfx at={at2} src={S("chime")} vol={0.5} />
      <Sfx at={at2 + 0.15} src={S("stamp")} vol={0.5} />
      <Sfx at={at2 + 0.3} src={S("firecracker")} vol={0.3} />
      <Host props={props} d={[{ at: 0, pose: "thinking" }, { at: at, pose: "curious" }, { at: at2, pose: "celebrating" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 15: Rama, Bharata, Lakshmana and Shatrughna are born ────────────────
const RsBrothers: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = ats(props.ats, [dur * 0.25, dur * 0.4, dur * 0.55, dur * 0.7]);
  const at2 = num(props.at2, dur * 0.85); // "…are born"
  const N = [
    { ml: "രാമൻ", en: "Rama" },
    { ml: "ഭരതൻ", en: "Bharata" },
    { ml: "ലക്ഷ്മണൻ", en: "Lakshmana" },
    { ml: "ശത്രുഘ്നൻ", en: "Shatrughna" },
  ];
  const ring = popIn(t, a[0], 0.4);
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <GodRays x={540} y={640} color="255,225,140" strength={0.6} count={11} />
      <Frame src={P.brothers} x={540} y={660} w={1000} h={400} at={0.05} rot={-1} pos="50% 40%" glow={GOLD} />
      {/* Rama is the one in the centre of the still */}
      {ring > 0 && <div style={{ position: "absolute", left: 537 - 100, top: 628 - 130, width: 200, height: 260, borderRadius: "50%", border: `9px solid #FFD23F`, boxShadow: "0 0 40px #FFD23F", transform: `scale(${1.6 - 0.6 * ring})`, opacity: ring, zIndex: 5 }} />}
      {N.map((n, i) => {
        const x = 140 + i * 225;
        const s = popIn(t, a[i], 0.35);
        return (
          <React.Fragment key={i}>
            <Cradle x={x} y={1010} w={190} fill={lin(t, a[i], a[i] + 0.25)} q />
            {s > 0 && (
              <div style={{ position: "absolute", left: x, top: 1170, transform: `translate(-50%,-50%) scale(${s}) rotate(${(i % 2 ? 1 : -1) * 2}deg)`, zIndex: 6, width: 208, textAlign: "center", padding: "8px 0 4px", borderRadius: 22, background: i === 0 ? "#FFD23F" : CREAM, border: `4px solid ${GOLD}`, boxShadow: "0 10px 20px rgba(0,0,0,0.45)" }}>
                <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: i >= 2 ? 30 : 42, color: "#2A1A0A", lineHeight: 1.25 }}>{n.ml}</div>
                <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 20, letterSpacing: "0.08em", color: "#8A5A18" }}>{n.en.toUpperCase()}</div>
              </div>
            )}
            <Sfx at={a[i]} src={S("pop")} vol={0.45} />
          </React.Fragment>
        );
      })}
      <Cap ml="നാല് മക്കൾ!" en="Four sons are born" at={at2} size={76} />
      <Sfx at={at2} src={S("chime")} vol={0.45} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: a[0], pose: "pointing" }, { at: at2, pose: "celebrating" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 16 / 18: the one who brought rain… is also the reason Rama was born ─
const RsBridge: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v2 = props.v === 2;
  const at = num(props.at, dur * 0.5); // v1: "…brought rain" · v2: "…Sri Rama's birth"
  const at2 = num(props.at2, dur * 0.8); // v2: "…the reason"
  const lit = v2 ? ease(lin(t, at - 0.2, at + 0.3)) : 0;
  const thread = v2 ? lin(t, at2 - 0.3, at2 + 0.3) : 0;
  return (
    <AbsoluteFill>
      <Bg tone="rain" mix="gold" k={lit * 0.7} />
      <Frame src={P.rain1} x={540} y={610} w={900} h={420} at={0.05} s={v2 ? 1 : undefined} rot={-1.5} pos="50% 30%"  />
      <Rain k={v2 ? 0.35 : lin(t, at - 0.2, at + 0.4)} z={4} />
      <Frame src={P.rama} x={600} y={1240} w={640} h={400} at={v2 ? 0 : 0.25} s={v2 ? 1 : undefined} rot={2} pos="30% 40%" grey={1 - lit} dim={0.55 * (1 - lit)} glow={lit > 0.5 ? GOLD : undefined} tag={v2 ? "രാമായണം: ശ്രീരാമന്റെ ജനനം" : undefined} tagEn={v2 ? "Ramayana · Rama's birth" : undefined} z={3} />
      {!v2 && (
        <div style={{ position: "absolute", left: 600, top: 1240, transform: `translate(-50%,-50%) scale(${popIn(t, 0.5, 0.35)})`, zIndex: 5, fontFamily: fonts.latin, fontWeight: 800, fontSize: 200, color: CREAM, opacity: 0.85, textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>?</div>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 5 }}>
        <path d="M540,800 V1050" stroke={GOLD} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - (v2 ? thread : 0)} style={{ filter: `drop-shadow(0 0 14px ${GOLD})` }} />
      </svg>
      <Frame src={P.sage} x={540} y={925} w={270} h={270} at={v2 ? 0 : 0.6} s={v2 ? 1 + 0.12 * Math.sin(Math.PI * lin(t, at2, at2 + 0.5)) : undefined} round pos="40% 30%" z={6} glow="#FFD23F" />
      {v2 ? <Cap ml="രാമന്റെ ജനനത്തിനും കാരണം!" en="…and the reason Rama was born" at={at2} size={48} /> : <Cap ml="മഴ കൊണ്ടുവന്ന…" en="The one who brought the rain…" at={at} />}
      {v2 && <Flash at={at} color="#FFF3C4" k={0.4} />}
      {v2 && <Sfx at={at} src={S("rise")} vol={0.35} />}
      <Sfx at={v2 ? at2 : at} src={S("chime")} vol={0.45} />
      <Host h={520} props={props} d={v2 ? [{ at: 0, pose: "explaining" }, { at: at, pose: "pointing" }, { at: at2, pose: "confident" }] : [{ at: 0, pose: "explaining" }, { at: at, pose: "pointing" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 19: one character, two epics, so many links ─────────────────────────
const RsThree: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = ats(props.ats, [dur * 0.1, dur * 0.4, dur * 0.65]);
  const row = (i: number, y: number, big: string, ml: string, en: string, pic: React.ReactNode) => {
    const s = popIn(t, a[i], 0.4);
    if (s <= 0) return null;
    return (
      <div style={{ position: "absolute", left: 80, top: y, width: 840, height: 300, transform: `scale(${s}) rotate(${(i % 2 ? 1 : -1) * 1.2}deg)`, transformOrigin: "50% 50%", zIndex: 5, borderRadius: 40, background: "rgba(10,10,18,0.82)", border: `5px solid ${GOLD}`, boxShadow: "0 18px 34px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", padding: "0 30px", gap: 26 }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 190, lineHeight: 1, color: "#FFD23F", width: 150, textAlign: "center", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>{big}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 60, color: CREAM, lineHeight: 1.2 }}>{ml}</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 26, letterSpacing: "0.12em", color: GOLD, marginTop: 4 }}>{en.toUpperCase()}</div>
        </div>
        {pic}
      </div>
    );
  };
  const thumb = (src: string, pos: string, round?: boolean, w = 150) => (
    <div style={{ width: w, height: round ? w : 200, borderRadius: round ? "50%" : 16, overflow: "hidden", border: `6px solid ${CREAM}`, flexShrink: 0 }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
    </div>
  );
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      {row(0, 250, "1", "ഒരു കഥാപാത്രം", "One character", thumb(P.sage, "40% 30%", true, 190))}
      {row(1, 600, "2", "രണ്ട് ഇതിഹാസങ്ങൾ", "Two epic stories", <div style={{ display: "flex", gap: 10 }}>{thumb(P.vPoster, "50% 50%", false, 96)}{thumb(P.rPoster, "50% 20%", false, 96)}</div>)}
      {row(2, 950, "∞", "രസകരമായ ബന്ധങ്ങൾ!", "So many fun links", <div style={{ fontSize: 120, transform: `rotate(${Math.sin(t * 4) * 10}deg)` }}>🔗</div>)}
      {a.map((x, i) => (
        <Sfx key={i} at={x} src={S(i === 2 ? "chime" : "pop")} vol={0.45} />
      ))}
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: a[1], pose: "pointing" }, { at: a[2], pose: "confident" }]} x={200} />
    </AbsoluteFill>
  );
};

// ─── 20: end card: the channel logo + the comment challenge ──────────────
const Logo = MASCOT_SCENES.mascotLogo;
const RsOutro: React.FC<SceneProps> = (p) => {
  const t = useT();
  const at = num(p.props.at, 1.3);
  const s = popIn(t, at, 0.4);
  const s2 = popIn(t, at + 0.5, 0.4);
  return (
    <AbsoluteFill>
      <Logo {...p} />
      {s > 0 && (
        <div style={{ position: "absolute", left: 60, top: 230, width: 860, textAlign: "center", transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), zIndex: 6 }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 60, color: CREAM, lineHeight: 1.25, textShadow: "0 5px 0 rgba(0,0,0,0.6)" }}>ഒറ്റ ശ്വാസത്തിൽ പറയാമോ?</div>
          <div style={{ display: "inline-block", marginTop: 8, padding: "6px 40px 0", borderRadius: 36, background: "linear-gradient(180deg,#FFF3C4,#F0CB74)", fontFamily: fonts.ml, fontWeight: 800, fontSize: 92, color: "#5A3606", lineHeight: 1.3, boxShadow: `0 0 50px ${GOLD}88`, transform: `rotate(${Math.sin(t * 2.4) * 1.5}deg)` }}>ഋഷ്യശൃംഗൻ</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 28, letterSpacing: "0.12em", color: GOLD, marginTop: 12 }}>CAN YOU SAY IT IN ONE BREATH?</div>
        </div>
      )}
      {s2 > 0 && (
        <div style={{ position: "absolute", left: 500, top: 1245, transform: `translate(-50%,-50%) scale(${s2 * (1 + 0.04 * Math.sin(t * 7))})`, zIndex: 6, padding: "10px 36px 4px", borderRadius: 44, background: "rgba(10,10,18,0.9)", border: `4px solid ${GOLD}`, whiteSpace: "nowrap", fontFamily: fonts.ml, fontWeight: 800, fontSize: 46, color: CREAM, lineHeight: 1.3 }}>
          💬 കമന്റ് ചെയ്യൂ 👇 &nbsp; ഞാൻ: ✅ 1 · ❌ 3
        </div>
      )}
      <Sfx at={at} src={S("pop")} vol={0.4} />
      <Sfx at={at + 0.5} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

export const VAISALI_SCENES = {
  rsHook: RsHook,
  rsIntro: RsIntro,
  rsFumble: RsFumble,
  rsSticker: RsSticker,
  rsForest: RsForest,
  rsDrought: RsDrought,
  rsProphecy: RsProphecy,
  rsJourney: RsJourney,
  rsRamayana: RsRamayana,
  rsDasharatha: RsDasharatha,
  rsYagam: RsYagam,
  rsSuccess: RsSuccess,
  rsBrothers: RsBrothers,
  rsBridge: RsBridge,
  rsThree: RsThree,
  rsOutro: RsOutro,
};
