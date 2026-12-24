import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { fonts, theme } from "../theme";

/**
 * Reveals text word-by-word (not letter-by-letter: splitting Malayalam
 * inside a word would break conjuncts and vowel signs).
 */
export const RevealWords: React.FC<{
  text: string;
  /** seconds (relative to the enclosing Sequence) */
  start: number;
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({ text, start, stagger = 0.07, dur = 0.7, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.28em", ...style }}>
      {words.map((w, i) => {
        const t0 = (start + i * stagger) * fps;
        const p = interpolate(frame, [t0, t0 + dur * fps], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              filter: p < 0.999 ? `blur(${(1 - p) * 12}px)` : undefined,
              transform: `translateY(${(1 - p) * 26}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Text with a soft gold halo. `intensity` 0…1 drives the glow strength. */
export const GlowText: React.FC<{
  children: React.ReactNode;
  intensity?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, intensity = 1, color = theme.goldBright, style }) => (
  <div
    style={{
      color,
      textShadow: `0 0 ${18 * intensity}px rgba(240,203,116,${0.55 * intensity}), 0 0 ${60 * intensity}px rgba(212,168,75,${0.35 * intensity})`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: "12px 28px",
      borderRadius: 999,
      border: `1.5px solid ${theme.goldDim}`,
      background: "rgba(14,20,17,0.72)",
      color: theme.gold,
      fontFamily: fonts.ml,
      fontSize: 32,
      ...style,
    }}
  >
    {children}
  </div>
);
