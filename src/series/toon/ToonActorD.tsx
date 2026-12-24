import React from "react";
import { ToonD, type ToonDProps } from "./ToonDetail";

/** A detailed toon puppet on the stage. (x, y) = point between the feet. s = scale (1 ≈ 600 px tall). */
export type ToonActorDProps = ToonDProps & { x: number; y: number; s?: number; flip?: boolean; rot?: number; opacity?: number; shadow?: boolean };

export const ToonActorD: React.FC<ToonActorDProps> = ({ look, x, y, s = 1, flip, rot = 0, opacity = 1, shadow = true, ...rest }) => {
  const k = s * (look.scale ?? 1);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", opacity, pointerEvents: "none" }}>
      {shadow && <ellipse cx={x} cy={y + 2 * k} rx={(look.sw ?? 64) * 1.35 * k} ry={15 * k} fill="#1B1824" opacity={0.22} />}
      <g transform={`translate(${x} ${y}) rotate(${rot} 0 ${-260 * k}) scale(${flip ? -k : k} ${k})`}>
        <ToonD look={look} {...rest} />
      </g>
    </svg>
  );
};

/** hands on the hips for this rig (the chibi "hips" pose makes the hands meet at the belly) */
export const HIPS_D = { la: 36, le: -78, ra: 36, re: -78 };
