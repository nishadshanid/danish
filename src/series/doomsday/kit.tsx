import React from "react";
import { AbsoluteFill, Easing, useVideoConfig } from "remotion";
import { has, Media, rnd, Sfx } from "../../story/scenes/ronaldo";
import { useT } from "../../world25/Stage";
import { DD, ddFonts, RGB, STEEL_TEXT, toneHex, toneRgb, type Tone } from "./tokens";

/* DOOMSDAY COUNTDOWN — the series kit. Every episode is built from these parts so the 30 videos look like one film:
   DoomBg (dark field with scattered green), DoomFrame (the one frame for every still and clip), DoomCap (Malayalam
   line + small English line), SteelTitle, FlipCounter, Chrome (series lockup + day), and hit helpers.
   Motion is heavy and deliberate: cubic / expo eases, masked reveals, no bouncy pops. */

export { has, rnd, Sfx, useT };
export const c01 = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (t: number, a: number, b: number) => c01((t - a) / Math.max(0.001, b - a));
export const eo = Easing.out(Easing.cubic);
export const expo = Easing.out(Easing.exp);
export const io = Easing.inOut(Easing.cubic);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const shake = (t: number, at: number, amp = 12, len = 0.45) => (t > at && t < at + len ? Math.sin((t - at) * 78) * amp * (1 - (t - at) / len) ** 2 : 0);

// ─── background ──────────────────────────────────────────────────────────
/** Near-black field: drifting dark-green fog, scattered green shards, rising dust, brushed lines, vignette. */
export const DoomBg: React.FC<{ mood?: "calm" | "storm" | "void"; tone?: "green" | "alert"; seed?: number }> = ({ mood = "calm", tone = "green", seed = 1 }) => {
  const { width: W, height: H } = useVideoConfig();
  const t = useT();
  const k = mood === "storm" ? 2.4 : mood === "void" ? 0.6 : 1;
  const fog = mood === "void" ? 0.4 : mood === "storm" ? 1 : 0.75;
  const a = tone === "alert" ? RGB.alert : RGB.green;
  const b = tone === "alert" ? "60,14,12" : RGB.moss;
  const hi = tone === "alert" ? RGB.alertGlow : RGB.glow;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 40%, #0A130E 0%, #050807 55%, #020303 100%)`, overflow: "hidden" }}>
      {new Array(7).fill(0).map((_, i) => {
        const size = (0.55 + rnd(i, seed) * 0.6) * W;
        const cx = (rnd(i, seed + 1) * 1.2 - 0.1) * W + Math.sin(t * 0.13 * k + i * 1.7) * W * 0.09;
        const cy = (rnd(i, seed + 2) * 1.1 - 0.05) * H + Math.cos(t * 0.1 * k + i * 2.3) * H * 0.05;
        const al = (i % 3 === 0 ? 0.3 : 0.75) * fog * (0.8 + 0.2 * Math.sin(t * 0.5 * k + i));
        return <div key={i} style={{ position: "absolute", left: cx - size / 2, top: cy - size * 0.35, width: size, height: size * 0.7, background: `radial-gradient(closest-side, rgba(${i % 3 === 0 ? a : b},${al}), rgba(${b},0))`, mixBlendMode: "screen" }} />;
      })}
      {/* scattered shards of dark green, slowly turning */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {new Array(11).fill(0).map((_, i) => {
          const cx = rnd(i, seed + 5) * W;
          const cy = rnd(i, seed + 6) * H + Math.sin(t * 0.2 * k + i) * 14;
          const r = 26 + rnd(i, seed + 7) * 90;
          const rot = rnd(i, seed + 8) * 360 + t * (4 + rnd(i, seed + 9) * 7) * k * (i % 2 ? 1 : -1);
          const pts = [0, 1, 2].map((j) => {
            const ang = ((j * 120 + rnd(i * 3 + j, seed + 10) * 70) * Math.PI) / 180;
            const rr = r * (0.45 + rnd(i * 3 + j, seed + 11) * 0.75);
            return `${(Math.cos(ang) * rr).toFixed(1)},${(Math.sin(ang) * rr).toFixed(1)}`;
          });
          const al = 0.2 + rnd(i, seed + 12) * 0.4;
          return <polygon key={i} points={pts.join(" ")} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot.toFixed(2)})`} fill={`rgba(${b},${al * fog})`} stroke={`rgba(${a},${al * 0.9})`} strokeWidth={1.5} />;
        })}
        {new Array(46).fill(0).map((_, i) => {
          const sp = 0.4 + rnd(i, seed + 20) * 0.9;
          const x = (rnd(i, seed + 21) * W + Math.sin(t * 0.5 * sp + i) * 26 + W) % W;
          const y = (((rnd(i, seed + 22) * H - t * 34 * sp * k) % H) + H) % H;
          const r = 1.2 + rnd(i, seed + 23) * 2.6;
          const al = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 * sp + i * 1.3));
          return (
            <g key={`d${i}`}>
              <circle cx={x} cy={y} r={r * 4} fill={`rgba(${hi},${0.1 * al})`} />
              <circle cx={x} cy={y} r={r} fill={`rgba(${hi},${al})`} />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(112deg, rgba(233,238,234,0.018) 0 1px, transparent 1px 7px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(85% 62% at 50% 45%, transparent 38%, rgba(0,0,0,0.86) 100%)" }} />
    </AbsoluteFill>
  );
};

// ─── the standard media frame ────────────────────────────────────────────
const Missing: React.FC<{ name: string }> = ({ name }) => (
  <div style={{ width: "100%", height: "100%", background: `linear-gradient(150deg, ${DD.moss}, ${DD.panel})`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <div style={{ fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.14em", color: DD.steel, opacity: 0.7, padding: 20 }}>MEDIA · {name.split("/").pop()}</div>
  </div>
);

export type FrameProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  at?: number;
  src?: string;
  clip?: string;
  clipFrom?: number;
  pos?: string;
  label?: string;
  sub?: string;
  /** slow push-in strength (0 = still) */
  kb?: number;
  rot?: number;
  tone?: Tone;
  gray?: number;
  dim?: number;
  enter?: "iris" | "left" | "right" | "up" | "none";
  float?: boolean;
  scale?: number;
  zoom?: number;
  brackets?: boolean;
  /** no media: a dark empty panel (children draw the content) */
  empty?: boolean;
  /** show the picture as it is (posters): no desaturation, tint or bottom shade */
  raw?: boolean;
  children?: React.ReactNode;
};

/** The series frame for every image and clip: dark matte, steel inner line, green corner brackets, label tab. */
export const DoomFrame: React.FC<FrameProps> = ({ x, y, w, h, at = 0, src, clip, clipFrom, pos = "50% 30%", label, sub, kb = 1, rot = 0, tone = "green", gray = 0, dim = 0, enter = "iris", float = true, scale = 1, zoom = 1, brackets = true, empty, raw, children }) => {
  const t = useT();
  if (t < at) return null;
  const p = enter === "none" ? 1 : expo(seg(t, at, at + 0.6));
  const pb = eo(seg(t, at + 0.28, at + 0.72));
  const dx = enter === "left" ? -(1 - p) * 160 : enter === "right" ? (1 - p) * 160 : 0;
  const dy = (enter === "up" ? (1 - p) * 140 : 0) + (float ? Math.sin(t * 0.9 + x * 0.013) * 4 : 0);
  const iris = enter === "iris" ? (1 - p) * 50 : 0;
  const rgb = toneRgb(tone);
  const hex = toneHex(tone);
  const m = Math.max(6, Math.round(Math.min(w, h) * 0.018));
  const bl = Math.max(22, Math.min(w, h) * 0.085);
  const off = 12 + (1 - pb) * 30;
  const filter = raw ? `brightness(${1.04 - 0.4 * dim})` : `saturate(${0.88 - 0.88 * gray}) contrast(1.08) brightness(${0.94 - 0.4 * dim - 0.2 * gray})`;
  const corner = (sx: number, sy: number) => (
    <div style={{ position: "absolute", left: sx < 0 ? -off : undefined, right: sx > 0 ? -off : undefined, top: sy < 0 ? -off : undefined, bottom: sy > 0 ? -off : undefined, width: bl, height: bl, opacity: pb, borderLeft: sx < 0 ? `3px solid ${hex}` : undefined, borderRight: sx > 0 ? `3px solid ${hex}` : undefined, borderTop: sy < 0 ? `3px solid ${hex}` : undefined, borderBottom: sy > 0 ? `3px solid ${hex}` : undefined, filter: `drop-shadow(0 0 6px rgba(${rgb},0.8))` }} />
  );
  return (
    <div style={{ position: "absolute", left: x - w / 2 + dx, top: y - h / 2 + dy, width: w, height: h, transform: `rotate(${rot}deg) scale(${scale * (1.06 - 0.06 * p)})`, opacity: enter === "iris" ? 1 : Math.min(1, p * 1.8) }}>
      <div style={{ position: "absolute", inset: 0, opacity: p, boxShadow: `0 34px 70px rgba(0,0,0,0.75), 0 0 80px rgba(${rgb},0.22)` }} />
      <div style={{ position: "absolute", inset: 0, background: DD.panel, border: `1px solid rgba(${RGB.steel},0.38)`, clipPath: iris > 0.05 ? `inset(${iris}% 0 ${iris}% 0)` : undefined }}>
        <div style={{ position: "absolute", inset: m, overflow: "hidden", outline: `2px solid rgba(${RGB.steel},0.75)`, background: "#000" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom * (1.04 + 0.014 * kb * (t - at))})`, filter }}>{empty ? <div style={{ width: "100%", height: "100%", background: `radial-gradient(80% 80% at 50% 40%, ${DD.deep}, #020403)` }} /> : has(src) || has(clip) ? <Media src={src} clip={clip} clipFrom={clipFrom} pos={pos} clipPos={pos} /> : <Missing name={src ?? clip ?? "media"} />}</div>
          {!raw && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(4,6,5,0.18) 0%, rgba(4,6,5,0) 30%, rgba(4,6,5,0) 62%, rgba(4,6,5,0.6) 100%)` }} />}
          {!raw && <div style={{ position: "absolute", inset: 0, background: `rgba(${rgb},0.05)`, mixBlendMode: "screen" }} />}
          {children}
          {has(clip) && (
            <div style={{ position: "absolute", left: 14, top: 12, display: "flex", alignItems: "center", gap: 8, fontFamily: ddFonts.display, fontSize: 24, letterSpacing: "0.16em", color: DD.white, opacity: 0.85 }}>
              <div style={{ width: 0, height: 0, borderLeft: `14px solid ${hex}`, borderTop: "9px solid transparent", borderBottom: "9px solid transparent" }} />
              CLIP
            </div>
          )}
        </div>
      </div>
      {brackets && (
        <>
          {corner(-1, -1)}
          {corner(1, -1)}
          {corner(-1, 1)}
          {corner(1, 1)}
        </>
      )}
      {label && (
        <div style={{ position: "absolute", left: 0, top: h + 22, display: "flex", alignItems: "center", gap: 14, opacity: pb, transform: `translateX(${(1 - pb) * -24}px)`, whiteSpace: "nowrap" }}>
          <div style={{ width: 10, height: 30, background: hex, boxShadow: `0 0 12px rgba(${rgb},0.9)` }} />
          <div style={{ fontFamily: ddFonts.display, fontSize: Math.max(30, Math.min(46, w * 0.05)), letterSpacing: "0.14em", color: DD.white, lineHeight: 1 }}>{label}</div>
          {sub && <div style={{ fontFamily: ddFonts.display, fontSize: Math.max(26, Math.min(40, w * 0.044)), letterSpacing: "0.14em", color: DD.steel, opacity: 0.75, lineHeight: 1 }}>· {sub}</div>}
        </div>
      )}
    </div>
  );
};

// ─── text ────────────────────────────────────────────────────────────────
/** Caption for this series: an English line in display caps (main) + an optional short Malayalam line.
    `hl` words turn green in both lines (case-insensitive). The series uses only a little Malayalam on screen. */
export const DoomCap: React.FC<{ en: string; ml?: string; y: number; at?: number; size?: number; x?: number; w?: number; hl?: string[]; tone?: Tone; until?: number }> = ({ en, ml, y, at = 0, size = 62, x = 500, w = 820, hl = [], tone = "green", until }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.55));
  const pe = eo(seg(t, at + 0.22, at + 0.7));
  const out = until === undefined ? 1 : 1 - seg(t, until, until + 0.25);
  const hex = toneHex(tone);
  const re = hl.length ? new RegExp(`(${hl.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "i") : null;
  const marked = (text: string) =>
    (re ? text.split(re) : [text]).map((s, i) => (hl.some((h) => h.toLowerCase() === s.toLowerCase()) ? <span key={i} style={{ color: hex, textShadow: `0 0 26px rgba(${toneRgb(tone)},0.55), 0 4px 20px rgba(0,0,0,0.9)` }}>{s}</span> : <React.Fragment key={i}>{s}</React.Fragment>));
  return (
    <div style={{ position: "absolute", top: y, left: x - w / 2, width: w, textAlign: "center", opacity: out, zIndex: 5 }}>
      <div style={{ width: 70 * p, height: 4, background: hex, margin: "0 auto 14px", boxShadow: `0 0 14px ${hex}` }} />
      <div style={{ overflow: "hidden", padding: "6px 0 2px" }}>
        <div style={{ transform: `translateY(${(1 - p) * 105}%)`, fontFamily: ddFonts.display, fontSize: size * 1.3, lineHeight: 1.08, letterSpacing: "0.055em", textTransform: "uppercase", color: DD.white, textShadow: "0 4px 26px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)" }}>{marked(en)}</div>
      </div>
      {ml && <div style={{ marginTop: 6, opacity: pe, transform: `translateY(${(1 - pe) * 12}px)`, fontFamily: ddFonts.ml, fontWeight: 700, fontStretch: "90%", fontSize: Math.max(38, size * 0.76), lineHeight: 1.3, color: DD.white, textShadow: "0 3px 14px rgba(0,0,0,0.95)" }}>{marked(ml)}</div>}
    </div>
  );
};

/** Brushed-steel title that slams in from wide tracking, then a light sweep crosses it once. */
export const SteelTitle: React.FC<{ text: string; y: number; size: number; at?: number; x?: number; sweepAt?: number; tracking?: number; tone?: Tone; color?: string; slam?: boolean }> = ({ text, y, size, at = 0, x, sweepAt, tracking = 0.03, tone = "green", color, slam = true }) => {
  const t = useT();
  const { width: W } = useVideoConfig();
  if (t < at) return null;
  const p = slam ? expo(seg(t, at, at + 0.42)) : eo(seg(t, at, at + 0.7));
  const sw = seg(t, sweepAt ?? at + 0.55, (sweepAt ?? at + 0.55) + 0.95);
  const base: React.CSSProperties = { fontFamily: ddFonts.display, fontSize: size, lineHeight: 0.95, letterSpacing: `${tracking + (1 - p) * (slam ? 0.22 : 0.5)}em`, whiteSpace: "nowrap", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
  return (
    <div style={{ position: "absolute", top: y, left: (x ?? W / 2) - W, width: 2 * W, textAlign: "center", opacity: Math.min(1, p * 2.2), transform: `scale(${slam ? 1.55 - 0.55 * p : 1})`, filter: `blur(${((1 - p) * 12).toFixed(1)}px) drop-shadow(0 8px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 34px rgba(${toneRgb(tone)},0.4))`, zIndex: 4 }}>
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ ...base, backgroundImage: color ? `linear-gradient(${color},${color})` : STEEL_TEXT }}>{text}</div>
        {sw > 0 && sw < 1 && <div style={{ ...base, position: "absolute", inset: 0, backgroundImage: "linear-gradient(105deg, transparent 42%, rgba(255,255,255,0.95) 50%, transparent 58%)", backgroundSize: "300% 100%", backgroundPosition: `${100 - sw * 100}% 0`, backgroundRepeat: "no-repeat" }}>{text}</div>}
      </div>
    </div>
  );
};

/** Small tracked label (English, caps). */
export const Tag: React.FC<{ text: string; x: number; y: number; at?: number; size?: number; tone?: Tone; fill?: boolean; anchor?: "center" | "left" }> = ({ text, x, y, at = 0, size = 34, tone = "green", fill, anchor = "center" }) => {
  const t = useT();
  if (t < at) return null;
  const p = eo(seg(t, at, at + 0.4));
  const hex = toneHex(tone);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${anchor === "center" ? "-50%" : "0"},-50%)`, opacity: p, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, whiteSpace: "nowrap", padding: `${size * 0.16}px ${size * 0.5}px ${size * 0.1}px`, border: `2px solid ${hex}`, background: fill ? hex : "rgba(4,6,5,0.82)", fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.16em", color: fill ? DD.void : DD.white, lineHeight: 1.1, zIndex: 5 }}>
      {text}
    </div>
  );
};

// ─── countdown ───────────────────────────────────────────────────────────
const Half: React.FC<{ ch: string; size: number; w: number; top: boolean; style?: React.CSSProperties }> = ({ ch, size, w, top, style }) => (
  <div style={{ position: "absolute", left: 0, top: top ? 0 : size / 2, width: w, height: size / 2, overflow: "hidden", background: top ? "linear-gradient(180deg, #1B2620 0%, #101814 100%)" : "linear-gradient(180deg, #0C1310 0%, #141D18 100%)", borderRadius: top ? `${size * 0.07}px ${size * 0.07}px 0 0` : `0 0 ${size * 0.07}px ${size * 0.07}px`, backfaceVisibility: "hidden", ...style }}>
    <div style={{ position: "absolute", left: 0, top: top ? 0 : -size / 2, width: w, height: size, textAlign: "center", fontFamily: ddFonts.display, fontSize: size * 0.92, lineHeight: `${size * 1.07}px`, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{ch}</div>
  </div>
);

/** Split-flap steel counter. `values` = [{at, v}] in time order; each change flips the cards that differ. */
export const FlipCounter: React.FC<{ x: number; y: number; size: number; values: { at: number; v: number | string }[]; digits?: number; tone?: Tone; flip?: number }> = ({ x, y, size, values, digits = 2, tone = "green", flip = 0.24 }) => {
  const t = useT();
  let i = 0;
  values.forEach((v, k) => {
    if (t >= v.at) i = k;
  });
  const cur = String(values[i].v).padStart(digits, "0");
  const prev = i > 0 ? String(values[i - 1].v).padStart(digits, "0") : cur;
  const fp = i > 0 ? seg(t, values[i].at, values[i].at + flip) : 1;
  const w = size * 0.7;
  const gap = size * 0.07;
  const total = cur.length * w + (cur.length - 1) * gap;
  return (
    <div style={{ position: "absolute", left: x - total / 2, top: y - size / 2, width: total, height: size, perspective: size * 4, zIndex: 3 }}>
      {cur.split("").map((ch, d) => {
        const old = prev[d] ?? ch;
        const moving = old !== ch && fp < 1;
        const a = Easing.in(Easing.quad)(c01(fp * 2));
        const b = Easing.out(Easing.quad)(c01(fp * 2 - 1));
        return (
          <div key={d} style={{ position: "absolute", left: d * (w + gap), top: 0, width: w, height: size, transformStyle: "preserve-3d", filter: `drop-shadow(0 ${size * 0.06}px ${size * 0.08}px rgba(0,0,0,0.7)) drop-shadow(0 0 ${size * 0.12}px rgba(${toneRgb(tone)},0.22))` }}>
            <Half ch={ch} size={size} w={w} top />
            <Half ch={moving ? old : ch} size={size} w={w} top={false} />
            {moving && fp < 0.5 && <Half ch={old} size={size} w={w} top style={{ transformOrigin: "50% 100%", transform: `rotateX(${-90 * a}deg)`, filter: `brightness(${1 - 0.5 * a})` }} />}
            {moving && fp >= 0.5 && <Half ch={ch} size={size} w={w} top={false} style={{ transformOrigin: "50% 0%", transform: `rotateX(${90 - 90 * b}deg)`, filter: `brightness(${0.5 + 0.5 * b})` }} />}
            <div style={{ position: "absolute", left: 0, right: 0, top: size / 2 - Math.max(1.5, size * 0.006), height: Math.max(3, size * 0.012), background: "#010202" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.07, border: `${Math.max(1.5, size * 0.006)}px solid rgba(${RGB.steel},0.4)` }} />
          </div>
        );
      })}
    </div>
  );
};

// ─── hits ────────────────────────────────────────────────────────────────
export const Flash: React.FC<{ at: number; tone?: Tone; k?: number; len?: number }> = ({ at, tone = "green", k = 0.5, len = 0.3 }) => {
  const t = useT();
  if (t < at || t > at + len) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(70% 50% at 50% 45%, #fff, rgba(${toneRgb(tone)},0.8) 45%, rgba(${toneRgb(tone)},0) 100%)`, opacity: k * (1 - (t - at) / len) ** 1.5, zIndex: 8, mixBlendMode: "screen" }} />;
};

/** Expanding ring from a hit point. */
export const Shock: React.FC<{ at: number; x: number; y: number; tone?: Tone; r?: number }> = ({ at, x, y, tone = "green", r = 900 }) => {
  const t = useT();
  const p = seg(t, at, at + 0.7);
  if (p <= 0 || p >= 1) return null;
  const e = eo(p);
  return <div style={{ position: "absolute", left: x - r * e, top: y - r * e, width: 2 * r * e, height: 2 * r * e, borderRadius: "50%", border: `${6 * (1 - p) + 1}px solid rgba(${toneRgb(tone)},${0.8 * (1 - p)})`, boxShadow: `0 0 40px rgba(${toneRgb(tone)},${0.5 * (1 - p)})`, zIndex: 2 }} />;
};

/** Thin horizontal rule that draws from the centre. */
export const Rule: React.FC<{ y: number; w: number; at?: number; x?: number; tone?: Tone }> = ({ y, w, at = 0, x, tone = "steel" }) => {
  const t = useT();
  const { width: W } = useVideoConfig();
  const p = eo(seg(t, at, at + 0.6));
  if (p <= 0) return null;
  const hex = toneHex(tone);
  return <div style={{ position: "absolute", top: y, left: (x ?? W / 2) - (w * p) / 2, width: w * p, height: 2, background: `linear-gradient(90deg, transparent, ${hex} 18%, ${hex} 82%, transparent)`, opacity: 0.8, zIndex: 3 }} />;
};

// ─── doomsday clock + series lockup ──────────────────────────────────────
/** Doomsday clock dial. `ticks` = notches moved so far; the hand starts five notches before twelve. */
export const DoomClock: React.FC<{ x: number; y: number; r: number; ticks?: number; tickAt?: number; tone?: Tone; fill?: boolean; style?: React.CSSProperties }> = ({ x, y, r, ticks = 0, tickAt = -9, tone = "green", fill = true, style }) => {
  const t = useT();
  const hex = toneHex(tone);
  // the hand snaps to its notch with a small overshoot
  const k = seg(t, tickAt, tickAt + 0.16);
  const snap = ticks > 0 ? 1 - (1 - k) * (1 - k) + Math.sin(k * Math.PI) * 0.18 : 1;
  const ang = -30 + (Math.max(0, ticks - 1) + (ticks > 0 ? snap : 0)) * 6;
  const sw = Math.max(2, r * 0.13);
  return (
    <svg width={2 * r} height={2 * r} viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} style={{ position: "absolute", left: x - r, top: y - r, overflow: "visible", filter: `drop-shadow(0 0 ${r * 0.18}px rgba(${toneRgb(tone)},0.55))`, ...style }}>
      <defs>
        <linearGradient id={`dc${Math.round(r)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F9F7" />
          <stop offset="45%" stopColor="#AEB7B2" />
          <stop offset="55%" stopColor="#6F7A75" />
          <stop offset="100%" stopColor="#E9EEEA" />
        </linearGradient>
      </defs>
      {fill && <circle r={r - sw} fill="rgba(3,6,4,0.92)" />}
      <circle r={r - sw / 2} fill="none" stroke={`url(#dc${Math.round(r)})`} strokeWidth={sw} />
      {new Array(12).fill(0).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const major = i % 3 === 0;
        const r1 = r - sw * 1.5, r0 = r1 - (major ? r * 0.2 : r * 0.11);
        return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * r1} y2={-Math.cos(a) * r1} stroke={i === 0 ? hex : DD.steel} strokeWidth={major ? Math.max(2, r * 0.06) : Math.max(1.2, r * 0.035)} strokeLinecap="round" />;
      })}
      <g transform={`rotate(${ang})`}>
        <line x1={0} y1={r * 0.14} x2={0} y2={-(r - sw * 1.9)} stroke={hex} strokeWidth={Math.max(2.5, r * 0.075)} strokeLinecap="round" />
      </g>
      <g transform="rotate(-92)">
        <line x1={0} y1={r * 0.1} x2={0} y2={-(r * 0.42)} stroke={DD.white} strokeWidth={Math.max(2.5, r * 0.09)} strokeLinecap="round" />
      </g>
      <circle r={Math.max(2.5, r * 0.09)} fill={hex} />
    </svg>
  );
};

/** One layered steel letter of the series title (depth, green rim, steel face, top bevel). */
const SteelLetter: React.FC<{ ch: string; size: number }> = ({ ch, size }) => {
  const face: React.CSSProperties = { fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, display: "block" };
  return (
    <>
      <span style={{ ...face, position: "absolute", left: 0, top: 0, color: "#030705", textShadow: new Array(7).fill(0).map((_, k) => `${k + 1}px ${k + 1}px 0 ${k < 3 ? "#1A2A22" : "#070D0A"}`).join(", ") + `, ${size * 0.05}px ${size * 0.07}px ${size * 0.08}px rgba(0,0,0,0.8)` }}>{ch}</span>
      <span style={{ ...face, position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: `${Math.max(2, size * 0.022)}px rgba(${RGB.glow},0.75)`, filter: `blur(${size * 0.012}px)` }}>{ch}</span>
      <span style={{ ...face, position: "relative", backgroundImage: "linear-gradient(178deg, #FFFFFF 0%, #DCE3DF 22%, #8A9590 47%, #4E5954 53%, #AEB7B2 62%, #F1F5F2 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{ch}</span>
      <span style={{ ...face, position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: "1.5px rgba(255,255,255,0.5)", clipPath: "inset(0 0 62% 0)" }}>{ch}</span>
    </>
  );
};

/** The series title: layered steel DOOMSDAY (second O is the doomsday clock), sliced, over a green COUNTDOWN bar. */
export const DoomLockup: React.FC<{ x: number; y: number; size?: number; at?: number; ticks?: number; tickAt?: number; unroll?: boolean }> = ({ x, y, size = 200, at = 0, ticks = 0, tickAt, unroll }) => {
  const t = useT();
  if (t < at - (unroll ? 0 : 0.3)) return null;
  const letters = "DOOMSDAY".split("");
  const gap = size * 0.028;
  const step = 0.038;
  const landed = at + letters.length * step + 0.3;
  const sweep = seg(t, landed + 0.15, landed + 1.05);
  // a glint that travels letter to letter once the word has landed
  const glint = (i: number) => (sweep > 0 && sweep < 1 ? Math.max(0, 1 - Math.abs(sweep * (letters.length + 2) - 1 - i) / 1.3) : 0);
  const word = (
    <div style={{ display: "flex", alignItems: "center", gap, transform: "skewX(-8deg)" }}>
      {letters.map((ch, i) => {
        // unroll (title card): the D is already in place, the other letters slide out from behind it one by one
        const p = unroll ? (i === 0 ? 1 : expo(seg(t, at + 0.02 + (i - 1) * step, at + 0.02 + (i - 1) * step + 0.34))) : expo(seg(t, at + i * step, at + i * step + 0.3));
        const st: React.CSSProperties = { position: "relative", opacity: Math.min(1, p * 2.5), transform: unroll ? `translateX(${(1 - p) * -size * 0.45}px)` : `translateY(${(1 - p) * -size * 0.25}px) scale(${1.9 - 0.9 * p})`, filter: p < 1 ? `blur(${((1 - p) * (unroll ? 5 : 10)).toFixed(1)}px)` : glint(i) > 0.01 ? `brightness(${(1 + 0.9 * glint(i)).toFixed(2)})` : undefined };
        if (i === 2) {
          const r = size * 0.36;
          return (
            <div key={i} style={{ ...st, width: 2 * r, height: size, flex: "none" }}>
              <div style={{ position: "absolute", left: 0, top: size * 0.5 - r - size * 0.035, width: 2 * r, height: 2 * r, transform: "skewX(8deg)" }}>
                <DoomClock x={r + size * 0.03} y={r + size * 0.03} r={r} fill={false} style={{ filter: "brightness(0.12)" }} />
                <DoomClock x={r} y={r} r={r} ticks={ticks} tickAt={tickAt} />
              </div>
            </div>
          );
        }
        return (
          <div key={i} style={st}>
            <SteelLetter ch={ch} size={size} />
          </div>
        );
      })}
    </div>
  );
  const cd = unroll ? eo(seg(t, at + 0.12, at + 0.75)) : eo(seg(t, landed - 0.1, landed + 0.5));
  const cut = seg(t, landed - 0.05, landed + 0.2);
  // unroll: COUNTDOWN opens from its C (already in place) to the right; otherwise it opens from the middle
  const barClip = unroll ? undefined : `inset(0 ${(1 - cd) * 50}% 0 ${(1 - cd) * 50}%)`;
  const textClip = unroll ? `inset(-30% ${((1 - Math.max(0.062, cd)) * 100).toFixed(2)}% -30% -10%)` : undefined;
  const lineO = unroll ? seg(t, at + 0.6, at + 0.95) : 1;
  return (
    <div style={{ position: "absolute", left: x - 540, width: 1080, top: y, zIndex: 4 }}>
      <div style={{ position: "relative", height: size, display: "flex", justifyContent: "center" }}>
        {/* the word, sliced on a shallow diagonal: the upper part sits a few px off */}
        <div style={{ position: "absolute", inset: `${-size * 0.3}px 0`, display: "flex", justifyContent: "center", alignItems: "center", clipPath: "polygon(0 0, 100% 0, 100% 44%, 0 60%)", transform: `translate(${7 * cut}px, ${-3 * cut}px)` }}>{word}</div>
        <div style={{ position: "absolute", inset: `${-size * 0.3}px 0`, display: "flex", justifyContent: "center", alignItems: "center", clipPath: "polygon(0 60%, 100% 44%, 100% 100%, 0 100%)" }}>{word}</div>
      </div>
      {/* COUNTDOWN bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.11, marginTop: size * 0.1, opacity: unroll ? 1 : cd, clipPath: barClip }}>
        <div style={{ width: size * 0.42, height: 3, opacity: lineO, background: `linear-gradient(270deg, ${DD.glow}, rgba(${RGB.glow},0))` }} />
        <div style={{ fontFamily: ddFonts.display, fontSize: size * 0.4, lineHeight: 1, letterSpacing: "0.42em", marginRight: "-0.42em", paddingTop: size * 0.03, color: DD.glow, clipPath: textClip, textShadow: `0 0 ${size * 0.12}px rgba(${RGB.glow},0.65), 0 4px 0 rgba(0,0,0,0.6)` }}>COUNTDOWN</div>
        <div style={{ width: size * 0.42, height: 3, marginLeft: size * 0.17, opacity: lineO, background: `linear-gradient(90deg, ${DD.glow}, rgba(${RGB.glow},0))` }} />
      </div>
      {/* embers off the baseline */}
      {t > landed &&
        new Array(16).fill(0).map((_, i) => {
          const life = ((t - landed) * (0.35 + rnd(i, 71) * 0.5) + rnd(i, 72)) % 1;
          return <div key={i} style={{ position: "absolute", left: 540 - size * 2 + rnd(i, 73) * size * 4 + Math.sin(t * 2 + i) * 8, top: size * 0.95 - life * size * 1.3, width: 4, height: 4, borderRadius: 2, background: DD.glow, boxShadow: `0 0 10px ${DD.glow}`, opacity: Math.sin(life * Math.PI) * 0.8 }} />;
        })}
    </div>
  );
};

// ─── the series title card (the same in every episode) ───────────────────
/** Times of the title card, for the scene's sound and hits: D lands, C lands, the letters open, the title is set. */
export const titleCardTimes = (at = 0.25) => ({ d: at, c: at + 0.22, open: at + 0.85, land: at + 1.3, set: at + 2.05 });

/** "DC" first: a big steel D and green C. They slide into place and the rest of DOOMSDAY / COUNTDOWN opens out of
    them, ending as the normal series lockup. Positions use Bebas Neue advance widths (D 0.406 em, C 0.383 em …). */
export const DoomTitleCard: React.FC<{ x?: number; y: number; size?: number; at?: number }> = ({ x = 540, y, size = 210, at = 0.25 }) => {
  const t = useT();
  const T = titleCardTimes(at);
  if (t < T.d) return null;
  const big = size * 2.15;
  const m = io(seg(t, T.open, T.land));
  const mono = (ch: "D" | "C") => {
    const isD = ch === "D";
    const a0 = isD ? T.d : T.c;
    if (t < a0) return null;
    const p = expo(seg(t, a0, a0 + 0.36));
    const fs = lerp(big, isD ? size : size * 0.4, m);
    const cx = lerp(x + (isD ? -0.255 : 0.255) * big, x - (isD ? 1.7135 : 1.4336) * size, m);
    const cy = lerp(y + 0.8 * size, y + (isD ? 0.45 : 1.31) * size, m);
    const adv = isD ? 0.406 : 0.383;
    return (
      <div key={ch} style={{ position: "absolute", left: cx - (adv * fs) / 2, top: cy - 0.45 * fs, opacity: Math.min(1, p * 2.4), transform: `${isD ? "skewX(-8deg) " : ""}scale(${2.3 - 1.3 * p})`, transformOrigin: "50% 45%", filter: p < 1 ? `blur(${((1 - p) * 14).toFixed(1)}px)` : undefined, zIndex: 5 }}>
        {isD ? (
          <div style={{ position: "relative" }}>
            <SteelLetter ch="D" size={fs} />
          </div>
        ) : (
          <span style={{ display: "block", fontFamily: ddFonts.display, fontSize: fs, lineHeight: 1, color: DD.glow, textShadow: `0 0 ${fs * 0.3}px rgba(${RGB.glow},0.65), 0 ${Math.max(4, fs * 0.03)}px 0 rgba(0,0,0,0.6)` }}>C</span>
        )}
      </div>
    );
  };
  return (
    <>
      {t < T.land && mono("D")}
      {t < T.land && mono("C")}
      <DoomLockup x={x} y={y} size={size} at={T.land} unroll ticks={t >= T.set ? 1 : 0} tickAt={T.set} />
    </>
  );
};

// ─── CHARACTER JOURNEY (sister title of DOOMSDAY COUNTDOWN) ─────────────
const CJ_ADV = { C: 0.383, H: 0.42, A: 0.401, R: 0.403, T: 0.364, E: 0.363, J: 0.265, O: 0.4, U: 0.402, N: 0.427, Y: 0.394 } as Record<string, number>;
const wordW = (w: string, size: number, gap: number) => w.split("").reduce((a, c) => a + (CJ_ADV[c] ?? 0.4) * size, 0) + gap * (w.length - 1);
/** CHARACTER (steel) over JOURNEY (green), then a journey path whose last stop is the doomsday clock + BEFORE DOOMSDAY. */
export const JourneyLockup: React.FC<{ x: number; y: number; size?: number; at?: number; unroll?: boolean; ticks?: number; tickAt?: number }> = ({ x, y, size = 190, at = 0, unroll, ticks = 0, tickAt }) => {
  const t = useT();
  if (t < at - (unroll ? 0 : 0.3)) return null;
  const g = size * 0.028;
  const w1 = "CHARACTER".split("");
  const step = 0.035;
  const landed = at + w1.length * step + 0.3;
  const s2 = size * 0.42;
  const jp = unroll ? eo(seg(t, at + 0.1, at + 0.75)) : eo(seg(t, landed - 0.1, landed + 0.5));
  const path = eo(seg(t, landed + 0.05, landed + 0.9));
  const pathW = Math.max(size * 3.2, wordW("CHARACTER", size, g));
  const sweep = seg(t, landed + 0.3, landed + 1.2);
  const glint = (i: number) => (sweep > 0 && sweep < 1 ? Math.max(0, 1 - Math.abs(sweep * (w1.length + 2) - 1 - i) / 1.3) : 0);
  return (
    <div style={{ position: "absolute", left: x - 600, width: 1200, top: y, zIndex: 4 }}>
      <div style={{ display: "flex", justifyContent: "center", gap: g, transform: "skewX(-8deg)", height: size }}>
        {w1.map((ch, i) => {
          const p = unroll ? (i === 0 ? 1 : expo(seg(t, at + (i - 1) * step, at + (i - 1) * step + 0.34))) : expo(seg(t, at + i * step, at + i * step + 0.3));
          return (
            <div key={i} style={{ position: "relative", opacity: Math.min(1, p * 2.5), transform: unroll ? `translateX(${(1 - p) * -size * 0.45}px)` : `translateY(${(1 - p) * -size * 0.25}px) scale(${1.9 - 0.9 * p})`, filter: p < 1 ? `blur(${((1 - p) * 6).toFixed(1)}px)` : glint(i) > 0.01 ? `brightness(${(1 + 0.9 * glint(i)).toFixed(2)})` : undefined }}>
              <SteelLetter ch={ch} size={size} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: size * 0.1, marginTop: size * 0.08 }}>
        <div style={{ width: size * 0.5, height: 3, opacity: jp, background: `linear-gradient(270deg, ${DD.glow}, rgba(${RGB.glow},0))` }} />
        <div style={{ fontFamily: ddFonts.display, fontSize: s2, lineHeight: 1, letterSpacing: "0.42em", marginRight: "-0.42em", paddingTop: s2 * 0.08, color: DD.glow, clipPath: `inset(-30% ${((1 - Math.max(0.09, jp)) * 100).toFixed(2)}% -30% -10%)`, textShadow: `0 0 ${s2 * 0.3}px rgba(${RGB.glow},0.65), 0 4px 0 rgba(0,0,0,0.6)` }}>JOURNEY</div>
        <div style={{ width: size * 0.5, height: 3, opacity: jp, background: `linear-gradient(90deg, ${DD.glow}, rgba(${RGB.glow},0))` }} />
      </div>
      {/* the journey path: stops along a line, the last stop is the doomsday clock */}
      <div style={{ position: "relative", height: size * 0.5, marginTop: size * 0.16, width: pathW, marginLeft: 600 - pathW / 2 }}>
        <div style={{ position: "absolute", left: 0, top: size * 0.17, width: pathW * 0.78 * path, height: 3, background: `linear-gradient(90deg, rgba(${RGB.steel},0.2), ${DD.steel})` }} />
        {[0, 0.2, 0.4, 0.6].map((k, i) => (
          <div key={i} style={{ position: "absolute", left: pathW * 0.78 * k - 7, top: size * 0.17 - 6, width: 14, height: 14, borderRadius: 7, background: path > k / 0.78 + 0.02 ? DD.steel : "transparent", border: `2px solid ${DD.steel}`, opacity: path > k / 0.78 ? 1 : 0 }} />
        ))}
        {path > 0.95 && (
          <>
            <div style={{ position: "absolute", left: pathW * 0.78 + size * 0.02, top: 0, width: size * 0.36, height: size * 0.36 }}>
              <DoomClock x={size * 0.18} y={size * 0.18} r={size * 0.18} ticks={ticks} tickAt={tickAt} />
            </div>
            <div style={{ position: "absolute", left: pathW * 0.78 + size * 0.45, top: size * 0.04, whiteSpace: "nowrap", fontFamily: ddFonts.display, fontSize: size * 0.22, letterSpacing: "0.16em", lineHeight: 1, opacity: eo(seg(t, landed + 0.9, landed + 1.3)) }}>
              <span style={{ color: DD.white }}>BEFORE </span>
              <span style={{ backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>DOOMSDAY</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** "CJ" slams in, then opens into CHARACTER / JOURNEY · BEFORE DOOMSDAY. Same timing as DoomTitleCard (titleCardTimes). */
export const JourneyTitleCard: React.FC<{ x?: number; y: number; size?: number; at?: number }> = ({ x = 540, y, size = 150, at = 0.25 }) => {
  const t = useT();
  const T = titleCardTimes(at);
  if (t < T.d) return null;
  const big = size * 2.6;
  const m = io(seg(t, T.open, T.land));
  const g = size * 0.028;
  const w1 = wordW("CHARACTER", size, g);
  const s2 = size * 0.42;
  const w2 = wordW("JOURNEY", s2, s2 * 0.42) + s2 * 0.42; // letter-spaced
  const mono = (ch: "C" | "J") => {
    const isC = ch === "C";
    const a0 = isC ? T.d : T.c;
    if (t < a0) return null;
    const p = expo(seg(t, a0, a0 + 0.36));
    const fs = lerp(big, isC ? size : s2, m);
    const adv = CJ_ADV[ch];
    const cx = lerp(x + (isC ? -0.24 : 0.24) * big, isC ? x - w1 / 2 + (adv * size) / 2 : x - w2 / 2 + (adv * s2) / 2, m);
    const cy = lerp(y + 0.75 * size, isC ? y + 0.5 * size : y + size * 1.08 + s2 * 0.55, m);
    return (
      <div key={ch} style={{ position: "absolute", left: cx - (adv * fs) / 2, top: cy - 0.5 * fs, opacity: Math.min(1, p * 2.4) * (1 - seg(t, T.land - 0.05, T.land + 0.05)), transform: `${isC ? "skewX(-8deg) " : ""}scale(${2.3 - 1.3 * p})`, transformOrigin: "50% 45%", filter: p < 1 ? `blur(${((1 - p) * 14).toFixed(1)}px)` : undefined, zIndex: 5 }}>
        {isC ? (
          <div style={{ position: "relative" }}>
            <SteelLetter ch="C" size={fs} />
          </div>
        ) : (
          <span style={{ display: "block", fontFamily: ddFonts.display, fontSize: fs, lineHeight: 1, color: DD.glow, textShadow: `0 0 ${fs * 0.3}px rgba(${RGB.glow},0.65), 0 ${Math.max(4, fs * 0.03)}px 0 rgba(0,0,0,0.6)` }}>J</span>
        )}
      </div>
    );
  };
  return (
    <>
      {t < T.land + 0.06 && mono("C")}
      {t < T.land + 0.06 && mono("J")}
      <JourneyLockup x={x} y={y} size={size} at={T.land} unroll ticks={t >= T.set + 0.4 ? 1 : 0} tickAt={T.set + 0.4} />
    </>
  );
};

// ─── series chrome ───────────────────────────────────────────────────────
/** Series lockup + DAY chip + 30-tick bar, top-left on every episode (inside the safe zone). */
export const Chrome: React.FC<{ day: number; total?: number; at?: number; tag?: string; chapter?: string; chapterN?: number; chapterTotal?: number; title?: string[]; films?: string[]; film?: number }> = ({ day, total = 30, at = 0.5, tag, chapter, chapterN, chapterTotal = 7, title, films, film }) => {
  const t = useT();
  const { width: W, height: H } = useVideoConfig();
  const wide = W > H;
  const p = eo(seg(t, at, at + 0.6));
  if (p <= 0) return null;
  return (
    <>
    {wide && chapter && (
      <div style={{ position: "absolute", right: 60, top: 46, textAlign: "right", opacity: p * 0.95, pointerEvents: "none" }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 32, letterSpacing: "0.16em", lineHeight: 1, color: DD.white }}>{chapterN ? <span style={{ color: DD.glow }}>{String(chapterN).padStart(2, "0")} / {String(chapterTotal).padStart(2, "0")} · </span> : null}{chapter}</div>
        {chapterN ? (
          <div style={{ display: "flex", gap: 6, marginTop: 10, justifyContent: "flex-end" }}>
            {new Array(chapterTotal).fill(0).map((_, i) => <div key={i} style={{ width: chapterTotal > 7 ? 40 : 46, height: 6, background: i < chapterN ? DD.glow : `rgba(${RGB.steel},0.25)`, boxShadow: i === chapterN - 1 ? `0 0 10px ${DD.glow}` : undefined }} />)}
          </div>
        ) : null}
      </div>
    )}
    <div style={{ position: "absolute", left: 60, top: wide ? 40 : 232, opacity: p * 0.95, transform: `translateX(${(1 - p) * -20}px)`, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ position: "relative", width: 40, height: 40, flex: "none" }}>
          <DoomClock x={20} y={20} r={20} />
        </div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.16em", lineHeight: 1, paddingTop: 4, transform: "skewX(-8deg)" }}>
          <span style={{ backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{title?.[0] ?? "DOOMSDAY"}</span> <span style={{ color: DD.glow }}>{title?.[1] ?? "COUNTDOWN"}</span>
        </div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.14em", color: DD.void, background: DD.glow, padding: "6px 14px 2px", lineHeight: 1 }}>DAY {day}</div>
      </div>
      <div style={{ display: "flex", gap: 5, marginTop: 10, marginLeft: 54 }}>
        {new Array(total).fill(0).map((_, i) => {
          const left = i < day; // ticks still to go
          const now = i === day - 1;
          return <div key={i} style={{ width: 13, height: now ? 12 : 8, marginTop: now ? -2 : 0, background: now ? DD.glow : left ? `rgba(${RGB.steel},0.55)` : `rgba(${RGB.steel},0.14)`, boxShadow: now ? `0 0 10px ${DD.glow}` : undefined, opacity: now ? 0.7 + 0.3 * Math.sin(t * 5) : 1 }} />;
        })}
      </div>
      {films && typeof film === "number" && film >= 0 ? (
        <div style={{ marginTop: 10, marginLeft: 54 }}>
          <div style={{ display: "flex", gap: 6 }}>
            {films.map((_, i) => <div key={i} style={{ width: 34, height: i === film ? 9 : 5, marginTop: i === film ? -2 : 0, background: i === film ? DD.glow : i < film ? `rgba(${RGB.glow},0.45)` : `rgba(${RGB.steel},0.2)`, boxShadow: i === film ? `0 0 10px ${DD.glow}` : undefined }} />)}
          </div>
          <div style={{ marginTop: 8, fontFamily: ddFonts.display, fontSize: 28, letterSpacing: "0.18em", lineHeight: 1, color: DD.white }}>{films[film]}</div>
        </div>
      ) : null}
      {tag && <div style={{ marginTop: 9, marginLeft: 54, fontFamily: ddFonts.display, fontSize: 27, letterSpacing: "0.2em", lineHeight: 1, color: DD.steel, opacity: 0.9 }}>{tag}</div>}
    </div>
    </>
  );
};
