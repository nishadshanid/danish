import React from "react";
import { Icon } from "../components/icons";
import { Chip, GlowText } from "../components/Text";
import type { VisualOf } from "../data/schema";
import { revealStyle } from "../lib/gsap";
import { FACT_BEATS as B } from "../lib/timeline";
import { fonts, theme } from "../theme";
import { BAND, fitFont, isLatin, prog, useSec } from "./common";

// ─── map: the MapStage does the heavy lifting; this adds the tag ──────────
export const MapTag: React.FC<{ v: VisualOf<"map"> }> = ({ v }) => {
  const { t } = useSec();
  const p = prog(t, B.payoff - 0.4, 0.7);
  if (!v.tagMl) return null;
  return (
    <div style={{ position: "absolute", top: BAND.bottom - 70, width: "100%", display: "flex", justifyContent: "center", ...revealStyle(p, { y: 14, blur: 8 }) }}>
      <Chip style={{ fontSize: 34, fontWeight: 600, color: theme.goldBright, boxShadow: "0 0 30px rgba(212,168,75,0.25)" }}>{v.tagMl}</Chip>
    </div>
  );
};

// ─── timeline: vertical gold line, nodes light as it passes ───────────────
export const Timeline: React.FC<{ v: VisualOf<"timeline"> }> = ({ v }) => {
  const { t } = useSec();
  const n = v.events.length;
  const top = BAND.top + 20;
  const span = BAND.bottom - BAND.top - 60;
  const gap = n > 1 ? span / (n - 1) : 0;
  const line = prog(t, B.visual, B.payoff - B.visual + 0.4, "inOut");
  const x = 290;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={x} y1={top} x2={x} y2={top + span} stroke={theme.cream} strokeOpacity={0.12} strokeWidth={3} />
        <line x1={x} y1={top} x2={x} y2={top + span * line} stroke={theme.gold} strokeWidth={3} />
        <circle cx={x} cy={top + span * line} r={line > 0 && line < 1 ? 7 : 0} fill={theme.goldBright} />
      </svg>
      {v.events.map((e, i) => {
        const y = top + i * gap;
        const at = B.visual + (B.payoff - B.visual + 0.4) * (n > 1 ? i / (n - 1) : 0);
        const p = prog(t, at - 0.1, 0.6);
        const hl = e.highlight ? prog(t, at + 0.2, 0.6) : 0;
        return (
          <div key={i} style={{ position: "absolute", top: y - 44, left: 0, width: "100%", height: 88 }}>
            <div
              style={{
                position: "absolute",
                left: x - 15,
                top: 29,
                width: 30,
                height: 30,
                borderRadius: 15,
                background: p > 0.5 ? theme.goldBright : theme.bg1,
                border: `3px solid ${theme.gold}`,
                boxShadow: `0 0 ${10 + 30 * hl}px rgba(240,203,116,${0.4 + 0.4 * hl})`,
                transform: `scale(${0.6 + 0.4 * p + 0.25 * hl})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 1080 - x + 40,
                top: 12,
                fontFamily: fonts.ml,
                fontWeight: 800,
                fontSize: fitFont(e.year, 220, e.highlight ? 54 : 44),
                color: e.highlight ? theme.goldBright : theme.gold,
                textAlign: "right",
                whiteSpace: "nowrap",
                ...revealStyle(p, { y: 0, blur: 8 }),
                transform: `translateX(${(1 - p) * 30}px)`,
              }}
            >
              {e.year}
            </div>
            <div
              style={{
                position: "absolute",
                left: x + 44,
                right: 70,
                top: 18,
                fontFamily: fonts.ml,
                fontWeight: e.highlight ? 600 : 400,
                fontSize: 38,
                lineHeight: 1.25,
                color: theme.cream,
                ...revealStyle(p, { y: 0, blur: 8 }),
                transform: `translateX(${-(1 - p) * 30}px)`,
              }}
            >
              {e.labelMl}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── stat: a counter (or a typed-out long number) with an orbit ring ──────
export const Stat: React.FC<{ v: VisualOf<"stat"> }> = ({ v }) => {
  const { t } = useSec();
  const p = prog(t, B.visual, B.payoff - B.visual, "inOut");
  const shown = (() => {
    const full = v.value.toFixed(v.decimals);
    if (v.decimals > 3) {
      // long decimals: type the digits out left→right instead of counting
      const chars = Math.max(1, Math.round(full.length * p));
      return full.slice(0, chars);
    }
    const from = !v.group && v.value >= 1000 ? v.value - Math.min(v.value, 240) : 0;
    const cur = from + (v.value - from) * p;
    const s = cur.toFixed(v.decimals);
    return v.group ? Number(s).toLocaleString("en-IN", { minimumFractionDigits: v.decimals }) : s;
  })();
  const land = prog(t, B.payoff - 0.1, 0.5);
  const ring = prog(t, B.visual - 0.2, 1.6, "inOut");
  const label = prog(t, B.payoff + 0.1, 0.7);
  const iconDraw = prog(t, B.visual - 0.3, 2.2, "inOut");
  const text = `${v.prefix}${shown}${v.suffix}`;
  const size = fitFont(text, 940, 200);

  return (
    <div style={{ position: "absolute", top: BAND.top, width: "100%", height: BAND.bottom - BAND.top, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <svg width={620} height={620} style={{ position: "absolute", top: (BAND.bottom - BAND.top) / 2 - 330 }}>
        <circle cx={310} cy={310} r={270} fill="none" stroke={theme.gold} strokeOpacity={0.5} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(-90 310 310)" />
        <circle cx={310} cy={310} r={236} fill="none" stroke={theme.green} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 10" opacity={ring} />
        <circle cx={310 + 270 * Math.cos(t * 0.9 - 1.57)} cy={310 + 270 * Math.sin(t * 0.9 - 1.57)} r={7} fill={theme.cream} opacity={ring} />
      </svg>
      {v.icon && (
        <div style={{ marginBottom: -10, opacity: 0.9 }}>
          <Icon name={v.icon} size={120} draw={iconDraw} />
        </div>
      )}
      <GlowText intensity={0.35 + 0.65 * land} style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.1, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + 0.06 * land - 0.06 * prog(t, B.payoff + 0.4, 0.6)})` }}>
        {text}
      </GlowText>
      <div style={{ marginTop: 10, fontFamily: fonts.ml, fontWeight: 500, fontSize: 42, color: theme.cream, textAlign: "center", padding: "0 120px", lineHeight: 1.3, ...revealStyle(label, { y: 14, blur: 8 }) }}>
        {v.labelMl}
      </div>
    </div>
  );
};

// ─── compare: two columns with arrows drawing between them ────────────────
export const Compare: React.FC<{ v: VisualOf<"compare"> }> = ({ v }) => {
  const { t } = useSec();
  const head = prog(t, B.visual - 0.2, 0.6);
  const divider = prog(t, B.visual - 0.2, 1.0, "inOut");
  const n = v.pairs.length;
  const rowH = n <= 2 ? 200 : n === 3 ? 150 : 120;
  const fs = n <= 2 ? 76 : n === 3 ? 66 : 58;
  const top = BAND.top + 130;
  const wordStyle = (s: string, color: string): React.CSSProperties =>
    isLatin(s)
      ? { fontFamily: fonts.latinSerif, fontStyle: "italic", fontSize: fitFont(s, 400, fs * 0.95), color }
      : { fontFamily: fonts.ml, fontWeight: 700, fontSize: fitFont(s, 400, fs), color, whiteSpace: "nowrap" };
  return (
    <div style={{ position: "absolute", top: BAND.top, left: 0, width: "100%", height: BAND.bottom - BAND.top }}>
      <div style={{ position: "absolute", top: 10, left: 0, width: "100%", display: "flex", ...revealStyle(head, { y: 10, blur: 6 }) }}>
        <div style={{ flex: 1, textAlign: "center", fontFamily: fonts.ml, fontSize: 32, fontWeight: 500, color: theme.creamDim }}>{v.leftTitleMl}</div>
        <div style={{ flex: 1, textAlign: "center", fontFamily: fonts.ml, fontSize: 32, fontWeight: 600, color: theme.gold }}>{v.rightTitleMl}</div>
      </div>
      <div style={{ position: "absolute", left: 539, top: 70, width: 2, height: (n * rowH + 40) * divider, background: `linear-gradient(${theme.goldDim}, transparent)` }} />
      {v.pairs.map((pair, i) => {
        const at = B.visual + 0.2 + i * ((B.payoff - B.visual) / n);
        const l = prog(t, at, 0.6);
        const a = prog(t, at + 0.25, 0.6, "inOut");
        const r = prog(t, at + 0.55, 0.7);
        const y = top - BAND.top + i * rowH;
        return (
          <div key={i} style={{ position: "absolute", top: y, left: 0, width: "100%", height: rowH, display: "flex", alignItems: "center" }}>
            <div style={{ flex: 1, textAlign: "center", ...wordStyle(pair.left, theme.cream), ...revealStyle(l, { y: 16, blur: 10 }) }}>{pair.left}</div>
            <svg width={80} height={40} style={{ position: "absolute", left: 500, opacity: a }}>
              {v.arrow === "vs" ? (
                <text x={40} y={30} textAnchor="middle" fontFamily={fonts.latin} fontSize={30} fill={theme.gold}>≠</text>
              ) : (
                <>
                  <line x1={10} y1={20} x2={10 + 60 * a} y2={20} stroke={theme.goldBright} strokeWidth={3} />
                  <path d="M60 10 L72 20 L60 30" fill="none" stroke={theme.goldBright} strokeWidth={3} opacity={a > 0.9 ? 1 : 0} />
                  {v.arrow === "both" && <path d="M20 10 L8 20 L20 30" fill="none" stroke={theme.goldBright} strokeWidth={3} opacity={a > 0.9 ? 1 : 0} />}
                </>
              )}
            </svg>
            <GlowText intensity={0.6 * r} color={theme.goldBright} style={{ flex: 1, textAlign: "center", ...wordStyle(pair.right, theme.goldBright), ...revealStyle(r, { y: 16, blur: 10 }) }}>
              {pair.right}
            </GlowText>
          </div>
        );
      })}
    </div>
  );
};

// ─── glyphs: an equation, and/or a row of characters popping in ───────────
export const Glyphs: React.FC<{ v: VisualOf<"glyphs"> }> = ({ v }) => {
  const { t } = useSec();
  const eq = v.equation ?? [];
  const gl = v.glyphs ?? [];
  const both = eq.length > 0 && gl.length > 0;
  const cap = prog(t, B.payoff + 0.2, 0.7);
  return (
    <div style={{ position: "absolute", top: BAND.top, width: "100%", height: BAND.bottom - BAND.top, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: both ? 50 : 30 }}>
      {eq.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", justifyContent: "center", gap: 18, padding: "0 50px" }}>
          {eq.map((tok, i) => {
            const op = tok === "+" || tok === "=" || tok === "→";
            const last = i === eq.length - 1;
            const at = B.visual + (i / Math.max(1, eq.length - 1)) * (B.payoff - B.visual);
            const p = prog(t, at, 0.6);
            const glow = last ? prog(t, at + 0.2, 0.6) : 0;
            return op ? (
              <span key={i} style={{ fontFamily: fonts.latin, fontSize: 64, color: theme.gold, ...revealStyle(p, { y: 0, blur: 6, scale: 0.4 }) }}>{tok}</span>
            ) : (
              <GlowText
                key={i}
                intensity={glow}
                color={last ? theme.goldBright : theme.cream}
                style={{ fontFamily: isLatin(tok) ? fonts.latinSerif : fonts.ml, fontStyle: isLatin(tok) ? "italic" : undefined, fontWeight: 800, fontSize: last ? (both ? 110 : 140) : both ? 84 : 104, ...revealStyle(p, { y: 30, blur: 14, scale: 0.15 }) }}
              >
                {tok}
              </GlowText>
            );
          })}
        </div>
      )}
      {gl.length > 0 && (
        <div style={{ display: "flex", gap: gl.length > 5 ? 22 : 34, justifyContent: "center", flexWrap: "wrap", padding: "0 60px" }}>
          {gl.map((g, i) => {
            const at = (both ? B.payoff - 0.6 : B.visual) + i * (both ? 0.18 : (B.payoff - B.visual) / gl.length);
            const p = prog(t, at, 0.55);
            const pulse = 0.45 + 0.55 * prog(t, at + 0.15, 0.4) * (1 - prog(t, at + 0.6, 0.8));
            return (
              <div
                key={i}
                style={{
                  width: gl.length > 5 ? 128 : 160,
                  height: gl.length > 5 ? 150 : 180,
                  borderRadius: 24,
                  border: `1.5px solid rgba(212,168,75,${0.25 + 0.5 * pulse})`,
                  background: "rgba(14,20,17,0.8)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 0 ${36 * pulse}px rgba(212,168,75,${0.3 * pulse})`,
                  ...revealStyle(p, { y: 30, blur: 12, scale: 0.2 }),
                }}
              >
                <GlowText intensity={pulse} style={{ fontFamily: fonts.ml, fontWeight: 700, fontSize: gl.length > 5 ? 92 : 112 }}>{g}</GlowText>
              </div>
            );
          })}
        </div>
      )}
      {v.captionMl && (
        <div style={{ fontFamily: fonts.ml, fontWeight: 500, fontSize: 36, color: theme.creamDim, textAlign: "center", padding: "0 90px", ...revealStyle(cap, { y: 12, blur: 6 }) }}>
          {v.captionMl}
        </div>
      )}
    </div>
  );
};

// ─── illustration: code-drawn icons floating with parallax ─────────────────
export const Illustration: React.FC<{ v: VisualOf<"illustration"> }> = ({ v }) => {
  const { t } = useSec();
  const n = v.icons.length;
  const size = n === 1 ? 340 : n === 2 ? 260 : 200;
  const yearP = prog(t, B.visual, 1.6, "inOut");
  const cap = prog(t, B.payoff, 0.7);
  return (
    <div style={{ position: "absolute", top: BAND.top, width: "100%", height: BAND.bottom - BAND.top, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {v.year && v.year.length <= 5 && (
        <div style={{ position: "absolute", top: 40, whiteSpace: "nowrap", fontFamily: fonts.ml, fontWeight: 800, fontSize: 260, color: theme.gold, opacity: 0.12 * yearP, transform: `translateY(${(1 - yearP) * 40 - t * 6}px)` }}>
          {v.year}
        </div>
      )}
      <div style={{ display: "flex", gap: n > 2 ? 30 : 60, alignItems: "center" }}>
        {v.icons.map((name, i) => {
          const start = B.visual + i * 0.45;
          const draw = prog(t, start, 1.8, "inOut");
          const p = prog(t, start - 0.1, 0.6);
          const bob = Math.sin(t * 1.4 + i * 1.7) * 10 * (i % 2 ? 1 : -1);
          return (
            <div key={i} style={{ transform: `translateY(${bob + (1 - p) * 30}px)`, opacity: p }}>
              <Icon name={name} size={size} draw={draw} />
            </div>
          );
        })}
      </div>
      {v.year && (
        <div style={{ marginTop: 26, fontFamily: fonts.ml, fontWeight: 700, fontSize: 54, color: theme.goldBright, ...revealStyle(prog(t, B.payoff - 0.4, 0.6), { y: 10 }) }}>{v.year}</div>
      )}
      {v.captionMl && (
        <div style={{ marginTop: 12, fontFamily: fonts.ml, fontWeight: 500, fontSize: 38, color: theme.cream, textAlign: "center", padding: "0 100px", ...revealStyle(cap, { y: 12, blur: 6 }) }}>
          {v.captionMl}
        </div>
      )}
    </div>
  );
};
