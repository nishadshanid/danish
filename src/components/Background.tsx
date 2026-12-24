import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../theme";

/** Deep cinematic base: radial gradient, slow drifting light, film grain. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 140) * 60;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 42%, ${theme.bg2} 0%, ${theme.bg1} 45%, ${theme.bg0} 100%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(40% 25% at ${50 + drift / 20}% ${30 + drift / 30}%, rgba(212,168,75,0.10), transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Darkens edges and the text band so typography reads cleanly over the map. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(85% 60% at 50% 50%, transparent 40%, rgba(4,6,5,${0.75 * strength}) 100%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(4,6,5,${0.55 * strength}) 0%, transparent 16%, transparent 84%, rgba(4,6,5,${0.7 * strength}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  // Shift the noise tile every 2 frames for a subtle filmic texture.
  const seed = Math.floor(frame / 2) % 8;
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
