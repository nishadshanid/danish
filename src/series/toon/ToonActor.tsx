import React from "react";
import { ToonPuppet, type ToonProps, type ToonLook } from "./ToonPuppet";

/** A toon puppet on the stage. (x, y) = point between the feet. s = scale (1 ≈ 575 px tall). */
export type ToonActorProps = Omit<ToonProps, "look"> & {
  look: ToonLook;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  rot?: number;
  opacity?: number;
  shadow?: boolean;
};

export const ToonActor: React.FC<ToonActorProps> = ({ look, x, y, s = 1, flip, rot = 0, opacity = 1, shadow = true, ...rest }) => {
  const k = s * (look.scale ?? 1);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", opacity, pointerEvents: "none" }}>
      {shadow && <ellipse cx={x} cy={y + 2 * k} rx={(look.sw ?? 64) * 1.25 * k} ry={15 * k} fill="#1B1824" opacity={0.22} />}
      <g transform={`translate(${x} ${y}) rotate(${rot} 0 ${-260 * k}) scale(${flip ? -k : k} ${k})`}>
        <ToonPuppet look={look} {...rest} />
      </g>
    </svg>
  );
};
