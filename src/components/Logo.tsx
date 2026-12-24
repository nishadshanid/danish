import React from "react";
import { fonts, theme } from "../theme";

/**
 * Series mark: a drawn ring (the journey) with a travelling point and the
 * letter "അ" at its centre. `draw` 0…1 reveals it; `t` (seconds) animates the orbit.
 */
export const Logo: React.FC<{ size?: number; draw: number; t: number }> = ({ size = 220, draw, t }) => {
  const r = 88;
  const a = -Math.PI / 2 + t * 1.1;
  const ox = 110 + Math.cos(a) * r;
  const oy = 110 + Math.sin(a) * r;
  return (
    <svg width={size} height={size} viewBox="0 0 220 220">
      <defs>
        <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <circle cx={110} cy={110} r={r} fill="none" stroke={theme.gold} strokeWidth={6} opacity={0.5} filter="url(#logoGlow)"
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} transform="rotate(-90 110 110)" />
      <circle cx={110} cy={110} r={r} fill="none" stroke={theme.goldBright} strokeWidth={2.5}
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} transform="rotate(-90 110 110)" />
      <circle cx={110} cy={110} r={66} fill="none" stroke={theme.green} strokeWidth={1.5} strokeDasharray="3 7" opacity={0.8 * draw} />
      <circle cx={ox} cy={oy} r={7} fill={theme.cream} opacity={draw} />
      <text x={110} y={140} textAnchor="middle" fontFamily={fonts.mlDisplay} fontWeight={800} fontSize={96}
        fill={theme.goldBright} opacity={Math.max(0, draw * 1.4 - 0.4)}>
        അ
      </text>
    </svg>
  );
};
