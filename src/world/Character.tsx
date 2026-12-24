import React from "react";
import { useCurrentFrame } from "remotion";

export type Pose = "stand" | "walk" | "wave" | "raise" | "point" | "eat" | "plant" | "hold" | "think" | "sit" | "kick" | "strum" | "read" | "look" | "sitWatch";
export type Lower = "mundu" | "skirt" | "pants" | "saree";
export type Hair = "short" | "long" | "bun" | "braids" | "bald";
export type Item = "plate" | "paper" | "plant" | "guitar" | "book" | "popcorn" | "magnifier" | "backpack" | "none";

export interface CharacterProps {
  x: number;
  y: number; // feet position
  size: number; // px height
  pose?: Pose;
  facing?: 1 | -1;
  skin?: string;
  shirt?: string;
  lower?: Lower;
  lowerColor?: string;
  hair?: Hair;
  beard?: boolean;
  /** walk phase offset so groups don't move in lockstep */
  phase?: number;
  /** horizontal walk speed in px/frame (pose "walk") */
  speed?: number;
  /** extra: draw a crown for the king */
  crown?: boolean;
  /** item held / worn */
  item?: Item;
  /** 0→1 progress for one-shot poses (e.g. the kick) */
  action?: number;
  shade?: number;
}

const D2R = Math.PI / 180;
const lerpKeys = (v: number, xs: number[], ys: number[]) => {
  if (v <= xs[0]) return ys[0];
  for (let i = 0; i < xs.length - 1; i++) if (v <= xs[i + 1]) return ys[i] + ((v - xs[i]) / (xs[i + 1] - xs[i])) * (ys[i + 1] - ys[i]);
  return ys[ys.length - 1];
};

/** A flat, readable figure built from simple shapes. Origin = feet centre. */
export const Character: React.FC<CharacterProps> = ({
  x,
  y,
  size,
  pose = "stand",
  facing = 1,
  skin = "#8D5A3B",
  shirt = "#E8E2D6",
  lower = "mundu",
  lowerColor = "#F4F1EA",
  hair = "short",
  beard,
  phase = 0,
  speed = 0,
  crown,
  item = "none",
  action = 0,
  shade = 0,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30 + phase;
  const H = size;
  const u = (v: number) => v * H;

  // Pose → joint angles (deg, 0 = straight down, + = forward)
  let legA = 4,
    legB = -4,
    upA = 8,
    foreA = 12,
    upB = -6,
    foreB = -2,
    bob = 0,
    lean = 0;
  const walk = Math.sin(t * 7);
  switch (pose) {
    case "walk":
      legA = 20 * walk;
      legB = -20 * walk;
      upA = -16 * walk;
      foreA = upA + 10;
      upB = 16 * walk;
      foreB = upB + 10;
      bob = Math.abs(Math.cos(t * 7)) * u(0.012);
      break;
    case "wave":
      upA = 150 + Math.sin(t * 9) * 18;
      foreA = upA + 20;
      break;
    case "raise":
      upA = 160 + Math.sin(t * 6) * 8;
      foreA = upA + 10;
      upB = -160 - Math.sin(t * 6 + 1) * 8;
      foreB = upB - 10;
      bob = Math.abs(Math.sin(t * 6)) * u(0.02);
      break;
    case "point":
      upA = 95;
      foreA = 92;
      break;
    case "eat":
      upA = 25;
      foreA = 155 + Math.sin(t * 4) * 12;
      upB = 20;
      foreB = 80;
      break;
    case "plant":
      lean = 10;
      upA = 55 + Math.sin(t * 5) * 10;
      foreA = 25;
      upB = 45;
      foreB = 20;
      legA = 10;
      legB = -6;
      break;
    case "hold":
      upA = 25;
      foreA = 85;
      upB = 20;
      foreB = 80;
      break;
    case "think":
      upA = 30;
      foreA = 165;
      upB = 10;
      foreB = 70;
      break;
    case "sit":
      legA = 85;
      legB = 80;
      upA = 25;
      foreA = 80;
      upB = 15;
      foreB = 70;
      break;
    case "sitWatch":
      legA = 85;
      legB = 80;
      upA = 30;
      foreA = 120 + Math.max(0, Math.sin(t * 2.2)) * 45;
      upB = 15;
      foreB = 70;
      break;
    case "kick": {
      // wind-up → strike → follow-through, driven by `action`
      legA = lerpKeys(action, [0, 0.35, 0.5, 0.7, 1], [0, -35, 70, 55, 5]);
      legB = lerpKeys(action, [0, 0.5, 1], [0, -8, 0]);
      upA = lerpKeys(action, [0, 0.5, 1], [10, -50, 5]);
      foreA = upA + 15;
      upB = lerpKeys(action, [0, 0.5, 1], [-10, 60, 5]);
      foreB = upB + 20;
      lean = lerpKeys(action, [0, 0.5, 1], [0, -10, 0]);
      break;
    }
    case "strum":
      upA = 35;
      foreA = 95 + Math.sin(t * 14) * 14;
      upB = 75;
      foreB = 120;
      bob = Math.abs(Math.sin(t * 4)) * u(0.008);
      break;
    case "read":
      upA = 28;
      foreA = 112;
      upB = 22;
      foreB = 108;
      break;
    case "look":
      upA = 70;
      foreA = 150;
      upB = 60;
      foreB = 140;
      lean = 6;
      break;
  }
  const dx = pose === "walk" ? speed * frame : 0;
  const sitting = pose === "sit" || pose === "sitWatch";

  const hipY = -u(0.46);
  const shoulderY = -u(0.77);
  const headY = -u(0.875);
  const limb = u(0.055);

  const seg = (sx: number, sy: number, a: number, len: number) => [sx + Math.sin(a * D2R) * len, sy + Math.cos(a * D2R) * len] as const;
  const armPts = (side: number, a1: number, a2: number) => {
    const sx = side * u(0.012);
    const sy = shoulderY + u(0.02);
    const [ex, ey] = seg(sx, sy, a1, u(0.17));
    const [hx, hy] = seg(ex, ey, a2, u(0.16));
    return { sx, sy, ex, ey, hx, hy };
  };
  const arm = (side: number, a1: number, a2: number, color: string) => {
    const p = armPts(side, a1, a2);
    return (
      <g>
        <path d={`M${p.sx},${p.sy} L${p.ex},${p.ey} L${p.hx},${p.hy}`} stroke={color} strokeWidth={limb} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={p.hx} cy={p.hy} r={limb * 0.55} fill={skin} />
      </g>
    );
  };
  const front = armPts(1, upA, foreA);
  const leg = (a: number, color: string, w: number) => {
    const [kx, ky] = seg(0, hipY, a, u(0.24));
    const [fx, fy] = seg(kx, ky, sitting ? 0 : a * 0.6, sitting ? u(0.2) : u(0.23));
    return (
      <g>
        <path d={`M0,${hipY} L${kx},${ky} L${fx},${fy}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <ellipse cx={fx + u(0.02)} cy={fy} rx={u(0.035)} ry={u(0.012)} fill="#3A2A20" />
      </g>
    );
  };

  const torsoW = u(0.2);
  const sleeve = shirt;
  return (
    <g transform={`translate(${x + dx * facing}, ${y - bob}) scale(${facing}, 1)`} style={{ filter: shade ? `brightness(${1 - shade})` : undefined }}>
      {!sitting && <ellipse cx={0} cy={u(0.005)} rx={u(0.13)} ry={u(0.018)} fill="rgba(0,0,0,0.22)" />}
      <g transform={`rotate(${lean} 0 ${hipY})`}>
        {item === "backpack" && <rect x={-torsoW * 0.95} y={shoulderY + u(0.02)} width={torsoW * 0.55} height={u(0.24)} rx={u(0.03)} fill="#C0622E" />}
        {/* back arm */}
        {arm(-1, upB, foreB, sleeve)}
        {/* legs */}
        {leg(legB, lower === "pants" ? lowerColor : skin, lower === "pants" ? limb * 1.2 : limb)}
        {leg(legA, lower === "pants" ? lowerColor : skin, lower === "pants" ? limb * 1.2 : limb)}
        {/* lower garment */}
        {lower === "mundu" && !sitting && (
          <path d={`M${-torsoW * 0.55},${hipY - u(0.02)} L${torsoW * 0.55},${hipY - u(0.02)} L${torsoW * 0.62 + legA * 0.3},${-u(0.06)} L${-torsoW * 0.62 + legB * 0.3},${-u(0.06)} Z`} fill={lowerColor} />
        )}
        {lower === "skirt" && !sitting && (
          <path d={`M${-torsoW * 0.55},${hipY - u(0.02)} L${torsoW * 0.55},${hipY - u(0.02)} L${torsoW * 0.85},${-u(0.1)} L${-torsoW * 0.85},${-u(0.1)} Z`} fill={lowerColor} />
        )}
        {lower === "saree" && !sitting && (
          <path d={`M${-torsoW * 0.55},${hipY - u(0.02)} L${torsoW * 0.55},${hipY - u(0.02)} L${torsoW * 0.7},${-u(0.03)} L${-torsoW * 0.7},${-u(0.03)} Z`} fill={lowerColor} />
        )}
        {lower === "mundu" && <rect x={-torsoW * 0.56} y={hipY - u(0.03)} width={torsoW * 1.12} height={u(0.025)} fill="rgba(0,0,0,0.08)" />}
        {/* torso */}
        <path d={`M${-torsoW / 2},${shoulderY} Q0,${shoulderY - u(0.02)} ${torsoW / 2},${shoulderY} L${torsoW * 0.52},${hipY} L${-torsoW * 0.52},${hipY} Z`} fill={shirt} />
        {item === "backpack" && <path d={`M${-torsoW * 0.35},${shoulderY} L${-torsoW * 0.1},${hipY + u(0.02)}`} stroke="#8E4420" strokeWidth={u(0.02)} />}
        {lower === "saree" && <path d={`M${torsoW * 0.5},${shoulderY} L${-torsoW * 0.5},${hipY} L${-torsoW * 0.2},${hipY} L${torsoW * 0.5},${shoulderY + u(0.08)} Z`} fill={lowerColor} opacity={0.9} />}
        {/* neck + head */}
        <rect x={-u(0.025)} y={shoulderY - u(0.04)} width={u(0.05)} height={u(0.05)} fill={skin} />
        {hair === "long" && <path d={`M${-u(0.075)},${headY} Q${-u(0.1)},${headY + u(0.12)} ${-u(0.05)},${shoulderY + u(0.05)} L${u(0.02)},${shoulderY} Z`} fill="#1B1410" />}
        {hair === "braids" && <path d={`M${-u(0.06)},${headY + u(0.02)} Q${-u(0.09)},${headY + u(0.15)} ${-u(0.07)},${shoulderY + u(0.12)}`} stroke="#1B1410" strokeWidth={u(0.028)} strokeLinecap="round" fill="none" />}
        <circle cx={0} cy={headY} r={u(0.072)} fill={skin} />
        <circle cx={-u(0.068)} cy={headY + u(0.005)} r={u(0.016)} fill={skin} />
        {beard && (
          <path
            d={`M${-u(0.06)},${headY + u(0.01)} Q${-u(0.05)},${headY + u(0.085)} ${u(0.01)},${headY + u(0.085)} Q${u(0.065)},${headY + u(0.075)} ${u(0.072)},${headY + u(0.02)} L${u(0.05)},${headY + u(0.03)} Q${u(0.03)},${headY + u(0.045)} ${u(0.0)},${headY + u(0.04)} Q${-u(0.035)},${headY + u(0.04)} ${-u(0.045)},${headY + u(0.005)} Z`}
            fill="#1B1410"
          />
        )}
        {hair !== "bald" && <path d={`M${-u(0.074)},${headY + u(0.01)} A${u(0.074)},${u(0.074)} 0 0 1 ${u(0.074)},${headY - u(0.005)} Q${u(0.03)},${headY - u(0.045)} ${-u(0.02)},${headY - u(0.03)} Q${-u(0.06)},${headY - u(0.02)} ${-u(0.074)},${headY + u(0.01)} Z`} fill="#1B1410" />}
        {hair === "bun" && <circle cx={-u(0.07)} cy={headY - u(0.03)} r={u(0.032)} fill="#1B1410" />}
        {crown && (
          <g>
            <path d={`M${-u(0.07)},${headY - u(0.04)} L${-u(0.06)},${headY - u(0.12)} L${-u(0.025)},${headY - u(0.07)} L0,${headY - u(0.14)} L${u(0.025)},${headY - u(0.07)} L${u(0.06)},${headY - u(0.12)} L${u(0.07)},${headY - u(0.04)} Z`} fill="#E8B84A" />
            <circle cx={0} cy={headY - u(0.07)} r={u(0.012)} fill="#C0392B" />
          </g>
        )}
        <circle cx={u(0.035)} cy={headY - u(0.005)} r={u(0.008)} fill="#1B1410" />
        {item === "guitar" && (
          <g transform={`rotate(-28 ${u(0.04)} ${hipY - u(0.04)})`}>
            <line x1={u(0.04)} y1={hipY - u(0.04)} x2={u(0.36)} y2={hipY - u(0.04)} stroke="#5A3A20" strokeWidth={u(0.022)} />
            <rect x={u(0.34)} y={hipY - u(0.06)} width={u(0.05)} height={u(0.04)} rx={u(0.008)} fill="#3A2614" />
            <ellipse cx={-u(0.02)} cy={hipY - u(0.04)} rx={u(0.085)} ry={u(0.07)} fill="#D9822B" />
            <ellipse cx={u(0.07)} cy={hipY - u(0.04)} rx={u(0.06)} ry={u(0.05)} fill="#D9822B" />
            <circle cx={u(0.05)} cy={hipY - u(0.04)} r={u(0.018)} fill="#3A2614" />
          </g>
        )}
        {item === "popcorn" && (
          <g transform={`translate(${u(0.08)}, ${hipY - u(0.02)})`}>
            <path d={`M${-u(0.05)},0 L${u(0.05)},0 L${u(0.04)},${u(0.1)} L${-u(0.04)},${u(0.1)} Z`} fill="#E8E2D6" />
            {[-0.03, 0, 0.03].map((s) => <rect key={s} x={u(s) - u(0.006)} y={0} width={u(0.012)} height={u(0.1)} fill="#C0392B" />)}
            {[-0.035, -0.01, 0.015, 0.035, 0].map((s, i) => <circle key={i} cx={u(s)} cy={-u(0.01) - (i === 4 ? u(0.02) : 0)} r={u(0.018)} fill="#FFF3C8" />)}
          </g>
        )}
        {/* front arm */}
        {arm(1, upA, foreA, sleeve)}
        {item === "plate" && (
          <g transform={`translate(${u(0.16)}, ${shoulderY + u(0.2)})`}>
            <ellipse cx={0} cy={0} rx={u(0.09)} ry={u(0.025)} fill="#C9CED3" />
            <ellipse cx={0} cy={-u(0.01)} rx={u(0.05)} ry={u(0.018)} fill="#F2D37A" />
          </g>
        )}
        {item === "paper" && <rect x={u(0.12)} y={shoulderY + u(0.08)} width={u(0.08)} height={u(0.1)} fill="#FAFAF2" transform={`rotate(-12 ${u(0.16)} ${shoulderY + u(0.13)})`} />}
        {item === "book" && (
          <g transform={`translate(${front.hx}, ${front.hy - u(0.02)}) rotate(-8)`}>
            <path d={`M0,0 L${-u(0.09)},${-u(0.02)} L${-u(0.09)},${u(0.09)} L0,${u(0.11)} Z`} fill="#F6F0E0" stroke="#7A2E2E" strokeWidth={u(0.008)} />
            <path d={`M0,0 L${u(0.09)},${-u(0.02)} L${u(0.09)},${u(0.09)} L0,${u(0.11)} Z`} fill="#FFFFFF" stroke="#7A2E2E" strokeWidth={u(0.008)} />
          </g>
        )}
        {item === "magnifier" && (
          <g transform={`translate(${front.hx}, ${front.hy})`}>
            <line x1={0} y1={0} x2={u(0.06)} y2={-u(0.06)} stroke="#4A3020" strokeWidth={u(0.016)} strokeLinecap="round" />
            <circle cx={u(0.1)} cy={-u(0.1)} r={u(0.055)} fill="rgba(200,235,255,0.35)" stroke="#D4A84B" strokeWidth={u(0.014)} />
          </g>
        )}
      </g>
    </g>
  );
};
