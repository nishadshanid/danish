import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FloatingLetters } from "../components/FloatingLetters";
import { Logo } from "../components/Logo";
import { GlowText, RevealWords } from "../components/Text";
import { toLines, type Episode } from "../data/schema";
import { fonts, theme } from "../theme";

export const Closing: React.FC<{ ep: Episode }> = ({ ep }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dur = durationInFrames / fps;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  // Split the scene: question first (~45%), then title + logo.
  const switchAt = dur * 0.46 * fps;
  const qOut = interpolate(frame, [switchAt - 8, switchAt + 8], [1, 0], clamp);
  const brand = interpolate(frame, [switchAt, switchAt + 0.9 * fps], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const logoDraw = interpolate(frame, [switchAt, switchAt + 1.3 * fps], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fadeEnd = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0.85], clamp);

  return (
    <AbsoluteFill style={{ opacity: fadeEnd }}>
      <FloatingLetters count={18} opacity={0.6 * brand} seed="closing" />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 70px",
          opacity: qOut,
          filter: qOut < 1 ? `blur(${(1 - qOut) * 10}px)` : undefined,
          transform: `translateY(${-(1 - qOut) * 40}px)`,
        }}
      >
        {toLines(ep.closing.line).map((line, i, arr) => (
          <RevealWords
            key={i}
            text={line}
            start={0.15 + i * 0.4}
            stagger={0.08}
            style={{
              fontFamily: fonts.mlDisplay,
              fontWeight: i === arr.length - 1 ? 800 : 650,
              fontSize: i === arr.length - 1 ? 88 : 64,
              lineHeight: 1.4,
              color: i === arr.length - 1 ? theme.goldBright : theme.cream,
              textShadow: i === arr.length - 1 ? "0 0 30px rgba(240,203,116,0.45)" : "0 2px 18px rgba(0,0,0,0.6)",
            }}
          />
        ))}
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 36, opacity: brand }}>
        <div style={{ transform: `scale(${0.92 + brand * 0.08})` }}>
          <Logo size={240} draw={logoDraw} t={frame / fps} />
        </div>
        <GlowText
          intensity={brand}
          style={{
            fontFamily: fonts.mlDisplay,
            fontWeight: 800,
            fontSize: 92,
            transform: `scale(${1.06 - brand * 0.06})`,
            filter: brand < 0.999 ? `blur(${(1 - brand) * 10}px)` : undefined,
          }}
        >
          {ep.seriesTitle}
        </GlowText>
        {ep.closing.nextTeaserMl && (
          <div style={{ fontFamily: fonts.ml, fontWeight: 500, fontSize: 38, color: theme.cream, textAlign: "center", padding: "0 80px", opacity: interpolate(frame, [switchAt + 0.5 * fps, switchAt + 1.2 * fps], [0, 1], clamp) }}>
            {ep.closing.nextTeaserMl}
          </div>
        )}
        <div style={{ position: "absolute", top: 1500, fontFamily: fonts.ml, fontSize: 28, color: theme.creamDim, opacity: interpolate(frame, [switchAt + 0.9 * fps, switchAt + 1.5 * fps], [0, 0.85], clamp) }}>
          ഉറവിടങ്ങൾ ഡിസ്ക്രിപ്ഷനിൽ
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
