import React from "react";
import { AbsoluteFill } from "remotion";
import { Sfx, useT } from "../warp";

export { Sfx, useT };
export const S = (f: string) => `audio/sfx/chibi/${f}.wav`;
/** decaying shake offset after `at` */
export const shk = (t: number, at: number, a: number, len = 0.4) => (t > at && t < at + len ? Math.sin((t - at) * 70) * a * (1 - (t - at) / len) ** 2 : 0);
export const c01 = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (t: number, a: number, b: number) => c01((t - a) / Math.max(0.001, b - a));
/** row y for actors standing on the front floor */
export const FRONT = 1510;

/** grief / flashback grade */
export const Grade: React.FC<{ grey: number; children: React.ReactNode }> = ({ grey, children }) => (
  <AbsoluteFill style={{ filter: grey > 0 ? `saturate(${1 - grey * 0.85}) brightness(${1 - grey * 0.1})` : undefined }}>{children}</AbsoluteFill>
);

/** white flash overlay */
export const FlashW: React.FC<{ t: number; at: number; len?: number; k?: number; color?: string }> = ({ t, at, len = 0.35, k = 0.9, color = "255,255,255" }) => {
  const p = (t - at) / len;
  if (p < 0 || p > 1) return null;
  return <AbsoluteFill style={{ background: `rgba(${color},${k * (1 - p) ** 1.5})`, zIndex: 60 }} />;
};
