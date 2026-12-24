import React, { useContext } from "react";
import { CAST, type CastId } from "./cast";
import { Puppet, type PuppetProps, type Look } from "./Puppet";
import { useLiveT, WarpCtx } from "./warp";

/** A puppet placed on the 1080×1920 stage. (x, y) = point between the feet. s = scale (1 ≈ 300 px tall). */
export type ActorProps = Omit<PuppetProps, "look"> & {
  who: CastId | Look;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  rot?: number; // whole-body rotation around the hips (falls, flying tilt)
  opacity?: number;
  shadow?: boolean;
  tint?: string; // CSS filter (mind-control glow, grief grey)
  z?: number;
};

export const Actor: React.FC<ActorProps> = ({ who, x, y, s = 1, flip, rot = 0, opacity = 1, shadow = true, tint, z, ...rest }) => {
  const look = typeof who === "string" ? CAST[who] : who;
  const k = s * (look.scale ?? 1);
  // in a warped (narrated) shot the idle life (blink, breathing) runs on real time, so nobody freezes while the action waits for a word
  const live = useLiveT();
  const warped = useContext(WarpCtx);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", opacity, filter: tint, zIndex: z, pointerEvents: "none" }}>
      {shadow && <ellipse cx={x} cy={y + 4 * k} rx={62 * k * (look.bulk ?? 1)} ry={13 * k} fill="#1E1B28" opacity={0.16} />}
      <g transform={`translate(${x} ${y}) rotate(${rot} 0 ${-90 * k}) scale(${flip ? -k : k} ${k})`}>
        <Puppet look={look} {...rest} t={warped ? live : rest.t} />
      </g>
    </svg>
  );
};
