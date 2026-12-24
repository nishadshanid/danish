import React from "react";
import { AbsoluteFill, Img, spring, staticFile, Easing } from "remotion";
import { loadFont } from "@remotion/fonts";
import "../../fonts";

/* shared PCL helpers (TeamMystery.tsx keeps its own copies; it is approved and frozen). */

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const TM = (f: string) => staticFile(`pcl/team-mystery/${f}`);
export const TR = (f: string) => staticFile(`pcl/tournament/${f}`);

for (const [family, file] of [["Anton", "Anton-Regular.ttf"], ["Teko", "Teko.ttf"], ["Kaushan Script", "KaushanScript-Regular.ttf"]]) {
  loadFont({ family, url: TM(`fonts/${file}`), weight: family === "Teko" ? "300 700" : "400" });
}
export const ANTON = "'Anton', 'Bebas Neue', sans-serif";
export const BEBAS = "'Bebas Neue', 'Anton', sans-serif";
export const TEKO = "'Teko', 'Bebas Neue', sans-serif";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const eo = (x: number) => Easing.out(Easing.cubic)(clamp(x));
export const eio = (x: number) => Easing.inOut(Easing.cubic)(clamp(x));
export const sp = (t: number, at: number, damping = 11, stiffness = 150, mass = 1) =>
  spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness, mass } });

export const Arena: React.FC<{ t: number; bright?: number; zoom?: number; tint?: string; blur?: number }> = ({ t, bright = 0.45, zoom = 1.05, tint, blur = 0 }) => (
  <AbsoluteFill>
    <Img
      src={TM("arena.jpg")}
      style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom + t * 0.012})`, filter: `brightness(${bright}) blur(${blur}px)` }}
    />
    {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: "multiply" }} />}
  </AbsoluteFill>
);

export const Vignette: React.FC<{ a?: number }> = ({ a = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 48%, transparent 45%, rgba(0,0,0,${a}) 100%)` }} />
);

export const Flash: React.FC<{ t: number; at: number; color?: string; dur?: number; peak?: number }> = ({ t, at, color = "#fff", dur = 0.18, peak = 0.85 }) => {
  const a = t >= at && t < at + dur ? peak * (1 - (t - at) / dur) : 0;
  return a > 0 ? <AbsoluteFill style={{ background: color, opacity: a, mixBlendMode: "screen" }} /> : null;
};

export const shake = (t: number, at: number, amp = 14, dur = 0.35) => {
  const k = t - at;
  if (k < 0 || k > dur) return "translate(0px,0px)";
  const d = (1 - k / dur) * amp;
  return `translate(${Math.sin(k * 90) * d}px, ${Math.cos(k * 73) * d}px)`;
};
