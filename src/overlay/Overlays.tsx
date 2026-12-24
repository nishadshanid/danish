import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../theme";

/**
 * The reference style's info layer: top pill with an English subtitle, big
 * glowing counters, rotated stamps, floating words, CTA button.
 * All timings are in seconds relative to the shot.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: f / fps, f, fps };
};
const fade = (t: number, at: number, len = 0.35) => interpolate(t, [at, at + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

export interface PillSpec {
  at: number;
  ml: string;
  en?: string;
}

/** Top-of-frame pill. Multiple specs cross-fade at their `at` times. */
export const Pill: React.FC<{ pills: PillSpec[]; dur: number }> = ({ pills, dur }) => {
  const { t } = useT();
  const out = 1 - fade(t, dur - 0.35, 0.3);
  return (
    <>
      {pills.map((p, i) => {
        const next = pills[i + 1]?.at;
        const a = fade(t, p.at) * (next === undefined ? 1 : 1 - fade(t, next - 0.25, 0.25)) * out;
        if (a <= 0.001) return null;
        return (
          <div key={i} style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: a, transform: `translateY(${(1 - a) * -14}px)` }}>
            <div
              style={{
                padding: "12px 34px 14px",
                borderRadius: 999,
                background: "rgba(14,16,20,0.62)",
                border: "2.5px solid rgba(240,203,116,0.85)",
                boxShadow: "0 6px 30px rgba(0,0,0,0.35)",
                backdropFilter: "blur(6px)",
                fontFamily: fonts.ml,
                fontWeight: 750,
                fontSize: 44,
                color: "#F7E3AE",
                whiteSpace: "nowrap",
              }}
            >
              {p.ml}
            </div>
            {p.en && (
              <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 25, letterSpacing: "0.14em", color: "#fff", textTransform: "uppercase", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>
                {p.en}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Big glowing number that ticks from `from` to `to` between `at` and `at+len`. */
export const Counter: React.FC<{ at: number; len?: number; from: number; to: number; suffix?: string; labelMl: string; labelEn?: string; y?: number; color?: string }> = ({
  at,
  len = 1.6,
  from,
  to,
  suffix = "",
  labelMl,
  labelEn,
  y = 420,
  color = "#F0CB74",
}) => {
  const { t } = useT();
  const a = fade(t, at - 0.2);
  const p = interpolate(t, [at, at + len], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const v = Math.round(from + (to - from) * p);
  const land = interpolate(t, [at + len - 0.1, at + len + 0.15, at + len + 0.5], [1, 1.12, 1], clamp);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", opacity: a }}>
      <div
        style={{
          fontFamily: fonts.latin,
          fontWeight: 700,
          fontSize: 170,
          lineHeight: 1,
          color,
          transform: `scale(${land})`,
          textShadow: `0 0 30px ${color}AA, 0 6px 0 rgba(0,0,0,0.35)`,
          WebkitTextStroke: "3px rgba(40,24,6,0.6)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {v}
        {suffix}
      </div>
      <div style={{ fontFamily: fonts.ml, fontWeight: 700, fontSize: 38, color: "#fff", marginTop: 8, textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>{labelMl}</div>
      {labelEn && <div style={{ fontFamily: fonts.latin, fontWeight: 600, fontSize: 24, color: "#ffffffcc", letterSpacing: "0.08em", textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>{labelEn}</div>}
    </div>
  );
};

/** Rotated rubber stamp that slams in. */
export const Stamp: React.FC<{ at: number; until?: number; ml: string; en?: string; x?: number; y?: number; rotate?: number; color?: "red" | "amber" }> = ({ at, until, ml, en, x = 540, y = 960, rotate = -8, color = "red" }) => {
  const { f, fps, t } = useT();
  const gone = until === undefined ? 0 : fade(t, until, 0.3);
  if (gone >= 1) return null;
  const s = spring({ frame: f - at * fps, fps, config: { damping: 11, stiffness: 180, mass: 0.6 } });
  if (f < at * fps) return null;
  const c = color === "red" ? "#FF5A5F" : "#FFB84D";
  const scale = 2.2 - 1.2 * s;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${scale})`, opacity: Math.min(1, s * 1.5) * (1 - gone) }}>
      <div
        style={{
          padding: "14px 36px",
          border: `6px solid ${c}`,
          borderRadius: 18,
          background: "rgba(30,6,8,0.45)",
          boxShadow: `0 0 34px ${c}88, inset 0 0 20px ${c}55`,
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 62, color: "#fff", textShadow: `0 0 16px ${c}`, whiteSpace: "nowrap" }}>{ml}</div>
        {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 26, color: c, letterSpacing: "0.12em" }}>{en.toUpperCase()}</div>}
      </div>
    </div>
  );
};

/** Words that pop in and drift (e.g. floating questions). */
export const FloatWords: React.FC<{ words: { text: string; x: number; y: number; at: number; size?: number; color?: string }[] }> = ({ words }) => {
  const { t } = useT();
  return (
    <>
      {words.map((w, i) => {
        const a = fade(t, w.at, 0.4);
        if (a <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: w.x,
              top: w.y - (t - w.at) * 8,
              transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`,
              opacity: a,
              fontFamily: fonts.ml,
              fontWeight: 800,
              fontSize: w.size ?? 52,
              color: w.color ?? "#CFEFFF",
              textShadow: "0 0 18px rgba(120,200,255,0.7), 0 3px 10px rgba(0,0,0,0.6)",
              whiteSpace: "nowrap",
            }}
          >
            {w.text}
          </div>
        );
      })}
    </>
  );
};

/** Big "?" bubble like the reference's mystery beats. */
export const Question: React.FC<{ at: number; x: number; y: number; size?: number }> = ({ at, x, y, size = 150 }) => {
  const { f, fps } = useT();
  const s = spring({ frame: f - at * fps, fps, config: { damping: 9, stiffness: 160 } });
  if (f < at * fps) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin(f / 14) * 6, transform: `translate(-50%,-50%) scale(${s})`, fontFamily: fonts.latin, fontWeight: 900, fontSize: size, color: "#fff", WebkitTextStroke: "10px #2A2018", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.25)" }}>
      ?
    </div>
  );
};

/** Glowing ground rings highlighting a spot (e.g. under a character). */
export const Ring: React.FC<{ at: number; x: number; y: number; w?: number; color?: string }> = ({ at, x, y, w = 160, color = "#F0CB74" }) => {
  const { t } = useT();
  const a = fade(t, at, 0.4);
  if (a <= 0) return null;
  const pulse = 1 + 0.06 * Math.sin(t * 5);
  return (
    <div style={{ position: "absolute", left: x - (w / 2) * pulse, top: y - w * 0.14 * pulse, width: w * pulse, height: w * 0.28 * pulse, borderRadius: "50%", border: `4px solid ${color}`, boxShadow: `0 0 20px ${color}, inset 0 0 14px ${color}`, opacity: a * 0.9 }} />
  );
};

/** Quote card (for a cited phrase). */
export const Quote: React.FC<{ at: number; ml: string; en?: string; y?: number }> = ({ at, ml, en, y = 520 }) => {
  const { t } = useT();
  const a = fade(t, at, 0.5);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 70, right: 70, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
      <div style={{ display: "inline-block", padding: "26px 40px", borderRadius: 26, background: "rgba(12,14,18,0.7)", border: "2px solid rgba(240,203,116,0.6)", boxShadow: "0 10px 40px rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: "#F7E3AE", lineHeight: 1.25 }}>“{ml}”</div>
        {en && <div style={{ fontFamily: fonts.latinSerif, fontStyle: "italic", fontSize: 30, color: "#ffffffcc", marginTop: 10 }}>“{en}”</div>}
      </div>
    </div>
  );
};

/** Simple hand-drawn platform glyphs (only used to point viewers to the channel's own accounts). */
const InstaGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <radialGradient id="ig-grad" cx="0.3" cy="1.05" r="1.25">
        <stop offset="0%" stopColor="#FFD86A" />
        <stop offset="30%" stopColor="#FF8A3D" />
        <stop offset="60%" stopColor="#E8306E" />
        <stop offset="100%" stopColor="#7A3AE0" />
      </radialGradient>
    </defs>
    <rect x={4} y={4} width={92} height={92} rx={26} fill="url(#ig-grad)" />
    <rect x={22} y={22} width={56} height={56} rx={17} fill="none" stroke="#fff" strokeWidth={7} />
    <circle cx={50} cy={50} r={13.5} fill="none" stroke="#fff" strokeWidth={7} />
    <circle cx={67.5} cy={32.5} r={4.5} fill="#fff" />
  </svg>
);
const YouTubeGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 1.4} height={size} viewBox="0 0 140 100">
    <rect x={4} y={8} width={132} height={84} rx={26} fill="#FF0033" stroke="#fff" strokeWidth={5} />
    <path d="M58,30 L92,50 L58,70 Z" fill="#fff" />
  </svg>
);

export const CtaButton: React.FC<{ at: number; ml: string; y?: number; platform?: "instagram" | "youtube" }> = ({ at, ml, y = 1560, platform }) => {
  const { f, fps } = useT();
  const s = spring({ frame: f - at * fps, fps, config: { damping: 12 } });
  if (f < at * fps) return null;
  const pulse = 1 + 0.03 * Math.sin(f / 6);
  if (platform) {
    const yt = platform === "youtube";
    // a little "tap" on the button a second after it appears
    const tap = spring({ frame: f - (at + 1.0) * fps, fps, config: { damping: 10, stiffness: 260 } });
    const press = f >= (at + 1.0) * fps ? 1 - 0.08 * Math.sin(Math.min(1, tap) * Math.PI) : 1;
    const ring = f >= (at + 1.0) * fps ? Math.min(1, (f - (at + 1.0) * fps) / (0.5 * fps)) : 0;
    return (
      <div style={{ position: "absolute", top: y - 14, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", transform: `scale(${s * pulse * press})` }}>
          {ring > 0 && ring < 1 && (
            <div style={{ position: "absolute", inset: -10, borderRadius: 999, border: `4px solid ${yt ? "#FF4D6A" : "#FFC4E0"}`, opacity: 1 - ring, transform: `scale(${1 + 0.25 * ring})` }} />
          )}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "16px 50px 16px 22px",
              borderRadius: 999,
              background: yt ? "#FF0033" : "#FFFFFF",
              boxShadow: yt ? "0 0 40px rgba(255,0,51,0.55), 0 8px 0 rgba(0,0,0,0.3)" : "0 0 40px rgba(232,48,110,0.5), 0 8px 0 rgba(0,0,0,0.3)",
              fontFamily: fonts.latin,
              fontWeight: 800,
              fontSize: 52,
              letterSpacing: "0.03em",
              color: yt ? "#FFFFFF" : "#1A1014",
            }}
          >
            {yt ? <YouTubeGlyph size={64} /> : <InstaGlyph size={74} />}
            {yt ? "Subscribe" : "Follow"}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s * pulse})`, padding: "20px 60px", borderRadius: 999, background: "#FF7A6B", boxShadow: "0 0 40px rgba(255,122,107,0.6), 0 8px 0 rgba(0,0,0,0.25)", fontFamily: /^[\x00-\x7F]+$/.test(ml) ? fonts.latin : fonts.ml, fontWeight: 800, fontSize: /^[\x00-\x7F]+$/.test(ml) ? 52 : 46, letterSpacing: /^[\x00-\x7F]+$/.test(ml) ? "0.04em" : undefined, color: "#2A0E0A" }}>
        {ml}
      </div>
    </div>
  );
};

export const Caption: React.FC<{ at: number; ml: string; en?: string; y: number; size?: number }> = ({ at, ml, en, y, size = 34 }) => {
  const { t } = useT();
  const a = fade(t, at, 0.4);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", opacity: a }}>
      <span style={{ padding: "8px 24px", borderRadius: 999, background: "rgba(14,16,20,0.6)", border: "1.5px solid rgba(240,203,116,0.6)", fontFamily: fonts.ml, fontWeight: 700, fontSize: size, color: "#F7E3AE" }}>{ml}</span>
      {en && <div style={{ marginTop: 8, fontFamily: fonts.latin, fontWeight: 600, fontSize: 22, letterSpacing: "0.12em", color: "#ffffffcc", textTransform: "uppercase" }}>{en}</div>}
    </div>
  );
};

/** Big kinetic Malayalam title: word-by-word mask rise with a gradient fill (words never split). */
export const Title: React.FC<{ at: number; ml: string; en?: string; y: number; size?: number; until?: number }> = ({ at, ml, en, y, size = 150, until }) => {
  const { t } = useT();
  const words = ml.split(/\s+/).filter(Boolean);
  const out = until === undefined ? 0 : fade(t, until, 0.35);
  if (t < at || out >= 1) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", opacity: 1 - out, transform: `translateY(${-out * 20}px)` }}>
      <div style={{ display: "inline-flex", gap: "0.25em", flexWrap: "wrap", justifyContent: "center" }}>
        {words.map((w, i) => {
          const p = interpolate(t, [at + i * 0.12, at + i * 0.12 + 0.55], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
          return (
            <div key={i} style={{ overflow: "hidden", paddingBottom: "0.12em" }}>
              <div
                style={{
                  transform: `translateY(${(1 - p) * 110}%) rotate(${(1 - p) * 6}deg)`,
                  fontFamily: fonts.ml,
                  fontWeight: 800,
                  fontSize: size,
                  lineHeight: 1.15,
                  backgroundImage: "linear-gradient(180deg, #FFF6DA 0%, #F5C866 55%, #E8913A 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  filter: `drop-shadow(0 6px 18px rgba(0,0,0,0.45)) drop-shadow(0 0 ${24 * p}px rgba(245,200,102,0.45))`,
                }}
              >
                {w}
              </div>
            </div>
          );
        })}
      </div>
      {en && (
        <div style={{ marginTop: 4, fontFamily: fonts.latin, fontWeight: 700, fontSize: 28, letterSpacing: "0.3em", color: "#ffffffdd", textTransform: "uppercase", opacity: fade(t, at + 0.4, 0.5), textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>
          {en}
        </div>
      )}
    </div>
  );
};

/** Warm drifting light leaks + lens glow, composited over 3D scenes. */
export const LightLeak: React.FC<{ color?: string; strength?: number }> = ({ color = "255,170,90", strength = 1 }) => {
  const { t } = useT();
  const x = 50 + Math.sin(t * 0.35) * 30;
  const y = 30 + Math.cos(t * 0.27) * 15;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity: 0.55 * strength,
        background: `radial-gradient(45% 30% at ${x}% ${y}%, rgba(${color},0.55), transparent 70%), radial-gradient(30% 22% at ${100 - x}% ${85 - y / 2}%, rgba(${color},0.25), transparent 70%)`,
      }}
    />
  );
};
