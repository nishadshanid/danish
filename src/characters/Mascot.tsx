import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import manifest from "./manifest.json";
import { fonts } from "../theme";

/**
 * The channel's recurring characters, Danish (mascot) and Jack, as animated sprites
 * cut from the user's pose sheets (scripts/extract-sprites.py).
 *
 *   <Mascot who="danish" pose="pointing" x={540} y={1500} h={760} enter="pop" />
 *
 * Life comes from: entrance springs with squash & stretch, idle breathing, a pop on every
 * pose change, rim glow, a soft ground shadow and an optional speech bubble.
 */
export type Who = keyof typeof manifest;
export type DanishPose = keyof (typeof manifest)["danish"];
export type JackPose = keyof (typeof manifest)["jack"];
export type AnyPose = DanishPose | JackPose;

export interface MascotProps {
  who: Who;
  pose?: AnyPose;
  /** pose timeline (seconds from the start of the shot); overrides `pose` once reached */
  poses?: { at: number; pose: AnyPose }[];
  /** horizontal centre and the baseline (feet) in px */
  x: number;
  y: number;
  /** display height in px (for the tallest pose; others keep relative size) */
  h: number;
  flip?: boolean;
  enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none";
  enterAt?: number;
  exitAt?: number;
  glow?: string;
  shadow?: boolean;
  bob?: number;
  speech?: { at: number; until?: number; ml: string; en?: string; side?: "left" | "right" };
}

const REF_H: Record<Who, number> = { danish: 896, jack: 855 };

export const Mascot: React.FC<MascotProps> = ({ who, pose, poses, x, y, h, flip, enter = "pop", enterAt = 0, exitAt, glow, shadow = true, bob = 1, speech }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // current pose and when it began (for the swap pop)
  let cur = pose ?? (who === "danish" ? "confident" : "neutral");
  let since = enterAt;
  for (const p of poses ?? []) {
    if (t >= p.at) {
      cur = p.pose;
      since = p.at;
    }
  }
  const entry = (manifest[who] as Record<string, { file: string; w: number; h: number }>)[cur];
  if (!entry || t < enterAt) return null;

  const scale = h / REF_H[who];
  const w = entry.w * scale;
  const hh = entry.h * scale;

  const local = frame - enterAt * fps;
  const s = enter === "none" ? 1 : spring({ frame: local, fps, config: { damping: 11, stiffness: 170, mass: 0.7 } });
  let dx = 0;
  let dy = 0;
  let sc = 1;
  if (enter === "pop") sc = s;
  if (enter === "drop") dy = (1 - s) * -1400;
  if (enter === "rise") dy = (1 - s) * 900;
  if (enter === "slideL") dx = (1 - s) * -1300;
  if (enter === "slideR") dx = (1 - s) * 1300;
  // squash & stretch around the landing
  const land = interpolate(local, [fps * 0.12, fps * 0.22, fps * 0.4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const squashX = 1 + 0.12 * land;
  const squashY = 1 - 0.12 * land;
  // pop on pose change
  const swapF = frame - since * fps;
  const swap = since > enterAt ? spring({ frame: swapF, fps, config: { damping: 9, stiffness: 260 } }) : 1;
  const swapScale = since > enterAt ? 0.86 + 0.14 * swap : 1;
  // idle breathing
  const breath = 1 + 0.014 * bob * Math.sin(t * 3.2 + (who === "jack" ? 1.3 : 0));
  const tilt = 1.2 * bob * Math.sin(t * 1.6 + (who === "jack" ? 0.7 : 0));
  // exit
  const out = exitAt !== undefined ? interpolate(t, [exitAt, exitAt + 0.25], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) }) : 1;

  const sp = speech && t >= speech.at && (speech.until === undefined || t < speech.until) ? speech : null;
  const spP = sp ? spring({ frame: frame - sp.at * fps, fps, config: { damping: 12 } }) : 0;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: out }}>
      {shadow && (
        <div
          style={{
            position: "absolute",
            left: x + dx - w * 0.38,
            top: y - 18,
            width: w * 0.76,
            height: 36,
            borderRadius: "50%",
            background: "radial-gradient(closest-side, rgba(0,0,0,0.45), rgba(0,0,0,0))",
            transform: `scale(${sc * squashX})`,
            opacity: Math.min(1, s * 1.4),
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: x + dx - w / 2,
          top: y + dy - hh,
          width: w,
          height: hh,
          transformOrigin: "50% 100%",
          transform: `scale(${sc * squashX * swapScale * (flip ? -1 : 1)}, ${sc * squashY * swapScale * breath}) rotate(${tilt}deg)`,
          filter: glow ? `drop-shadow(0 0 18px ${glow}) drop-shadow(0 0 4px ${glow})` : "drop-shadow(0 8px 14px rgba(0,0,0,0.35))",
        }}
      >
        <Img src={staticFile(entry.file)} style={{ width: "100%", height: "100%" }} />
      </div>
      {sp && (
        <div
          style={{
            position: "absolute",
            left: sp.side === "left" ? x - w * 0.5 - 420 : x + w * 0.25,
            top: y + dy - hh - 40,
            width: 420,
            transform: `scale(${spP})`,
            transformOrigin: sp.side === "left" ? "100% 100%" : "0% 100%",
          }}
        >
          <div style={{ background: "#FFF8E8", borderRadius: 28, padding: "18px 26px", border: "4px solid #141014", boxShadow: "0 8px 0 rgba(0,0,0,0.25)" }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color: "#141014", lineHeight: 1.25 }}>{sp.ml}</div>
            {sp.en && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 22, color: "#6A5A40", letterSpacing: "0.06em", marginTop: 4 }}>{sp.en}</div>}
          </div>
        </div>
      )}
    </div>
  );
};
