import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { DoomLockup } from "../series/doomsday/kit";
import { DD, ddFonts, RGB } from "../series/doomsday/tokens";
import "../fonts";

/* Shared thumbnail parts. An Element is a piece of a picture (poster art, a still, a portrait): a crop with a soft
   mask, blended into the background. Thumbnails use pieces like this, never a whole poster in a frame. */

export type ThumbElement = {
  src: string;
  /** source image width / height (posters are 2:3) */
  ar?: number;
  /** part of the source to show, as fractions: [x, y, w, h] */
  crop?: [number, number, number, number];
  /** placement on the canvas, px. Height follows from the crop. */
  x: number;
  y: number;
  w: number;
  opacity?: number;
  /** "screen" drops a poster's black so only the lit art remains; "normal" for art on a light background */
  blend?: "screen" | "lighten" | "normal";
  /** soft edge: fade in % of the box on each side [top, right, bottom, left]; "radial" = a soft glow shape; "oval" = solid middle, soft all round */
  feather?: [number, number, number, number] | "radial" | "oval";
  blur?: number;
  filter?: string;
};

export const Element: React.FC<{ e: ThumbElement }> = ({ e }) => {
  const [cx, cy, cw, ch] = e.crop ?? [0, 0, 1, 1];
  const wi = e.w / cw, hi = wi / (e.ar ?? 2 / 3);
  const h = ch * hi;
  const f = e.feather;
  const mask =
    f === "radial"
      ? "radial-gradient(closest-side, #000 35%, transparent 100%)"
      : f === "oval"
        ? "radial-gradient(ellipse closest-side, #000 58%, transparent 100%)"
        : f
          ? `linear-gradient(180deg, transparent 0%, #000 ${f[0]}%, #000 ${100 - f[2]}%, transparent 100%), linear-gradient(90deg, transparent 0%, #000 ${f[3]}%, #000 ${100 - f[1]}%, transparent 100%)`
          : undefined;
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, width: e.w, height: h, overflow: "hidden", opacity: e.opacity ?? 1, mixBlendMode: e.blend ?? "screen", maskImage: mask, WebkitMaskImage: mask, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}>
      <Img src={staticFile(e.src)} style={{ position: "absolute", left: -cx * wi, top: -cy * hi, width: wi, height: hi, filter: `${e.blur ? `blur(${e.blur}px) ` : ""}${e.filter ?? "contrast(1.08)"}` }} />
    </div>
  );
};

/** Round channel logo + name. */
export const Brand: React.FC<{ x: number; y: number; h: number; color?: string }> = ({ x, y, h, color = DD.white }) => (
  <div style={{ position: "absolute", left: x, top: y, height: h, display: "flex", alignItems: "center", gap: h * 0.22, zIndex: 6 }}>
    <Img src={staticFile("brand/logo.png")} style={{ width: h, height: h, borderRadius: "50%", border: `2px solid ${DD.steel}`, boxShadow: "0 6px 20px rgba(0,0,0,0.8)" }} />
    <div style={{ fontFamily: ddFonts.display, fontSize: h * 0.4, letterSpacing: "0.16em", color, lineHeight: 1.08, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>
      DANISH OF
      <br />
      ALL TRADES
    </div>
  </div>
);

/** Vignette, light grain and a hairline frame over everything. */
export const Finish: React.FC<{ line?: string }> = ({ line = `rgba(${RGB.steel},0.3)` }) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(90% 75% at 50% 48%, transparent 55%, rgba(0,0,0,0.7) 100%)", pointerEvents: "none" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.1, mixBlendMode: "overlay" }}>
        <filter id="thumbGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#thumbGrain)" />
      </svg>
      <div style={{ position: "absolute", inset: 26, border: `2px solid ${line}`, pointerEvents: "none" }} />
    </>
  );
};

/** The DOOMSDAY COUNTDOWN logo alone on a transparent field (rendered once to public/doomsday/doomsday-countdown.png). */
export const LockupStill: React.FC = () => {
  const { width: W } = useVideoConfig();
  return (
    <AbsoluteFill>
      <DoomLockup x={W / 2} y={50} size={200} at={-10} />
    </AbsoluteFill>
  );
};
