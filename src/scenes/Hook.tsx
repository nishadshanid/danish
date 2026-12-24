import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FloatingLetters } from "../components/FloatingLetters";
import { RevealWords } from "../components/Text";
import { toLines, type Episode } from "../data/schema";
import { fonts, theme } from "../theme";

export const Hook: React.FC<{ ep: Episode }> = ({ ep }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const lines = toLines(ep.hook.text);
  const exit = interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Slow push-in on the title block (camera-like).
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.04]);
  const seriesIn = interpolate(frame, [0.1 * fps, 0.8 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <FloatingLetters count={36} opacity={exit} seed="hook" />
      <AbsoluteFill
        style={{
          opacity: exit,
          filter: exit < 1 ? `blur(${(1 - exit) * 10}px)` : undefined,
          transform: `scale(${scale})`,
          justifyContent: "center",
          alignItems: "center",
          padding: "0 70px",
        }}
      >
        <div
          style={{
            fontFamily: fonts.ml,
            fontSize: 32,
            fontWeight: 600,
            color: theme.gold,
            marginBottom: 46,
            opacity: seriesIn * 0.9,
          }}
        >
          {ep.seriesTitle} · എപ്പിസോഡ് {ep.episodeNumber}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          {lines.map((line, i) => {
            const last = i === lines.length - 1;
            return (
              <RevealWords
                key={i}
                text={line}
                start={0.25 + i * 0.42}
                stagger={0.08}
                style={{
                  fontFamily: fonts.mlDisplay,
                  fontWeight: last ? 800 : 700,
                  fontSize: last ? 104 : 72,
                  lineHeight: 1.35,
                  color: last ? theme.goldBright : theme.cream,
                  textShadow: last
                    ? `0 0 24px rgba(240,203,116,0.5), 0 0 70px rgba(212,168,75,0.3)`
                    : "0 2px 18px rgba(0,0,0,0.6)",
                  marginTop: last ? 18 : 0,
                }}
              />
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
