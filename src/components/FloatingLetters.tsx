import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { fonts, H, theme, W } from "../theme";

const LETTERS = "അആഇഈഉഊഋഎഏഐഒഓഔകഖഗഘങചഛജഝഞടഠഡഢണതഥദധനപഫബഭമയരലവശഷസഹളഴറ";

/**
 * Malayalam letters drifting upward on three parallax depths.
 * Deterministic (seeded) so every render is identical.
 */
export const FloatingLetters: React.FC<{ count?: number; opacity?: number; seed?: string }> = ({
  count = 34,
  opacity = 1,
  seed = "letters",
}) => {
  const frame = useCurrentFrame();
  const items = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => {
        const depth = Math.floor(random(`${seed}-d-${i}`) * 3); // 0 far … 2 near
        return {
          ch: LETTERS[Math.floor(random(`${seed}-c-${i}`) * LETTERS.length)],
          x: random(`${seed}-x-${i}`) * W,
          y0: random(`${seed}-y-${i}`) * (H + 400),
          depth,
          size: [44, 70, 110][depth],
          speed: [0.25, 0.45, 0.8][depth],
          alpha: [0.08, 0.13, 0.18][depth],
          blur: [3, 1.2, 0][depth],
          phase: random(`${seed}-p-${i}`) * Math.PI * 2,
        };
      }),
    [count, seed],
  );

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      {items.map((it, i) => {
        const y = ((it.y0 - frame * it.speed) % (H + 400) + (H + 400)) % (H + 400) - 200;
        const x = it.x + Math.sin(frame / 60 + it.phase) * 14 * (it.depth + 1);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              fontFamily: fonts.mlDisplay,
              fontSize: it.size,
              color: it.depth === 2 ? theme.gold : theme.cream,
              opacity: it.alpha,
              filter: it.blur ? `blur(${it.blur}px)` : undefined,
            }}
          >
            {it.ch}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
