import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/* MOVIES & SERIES SUGGESTIONS — series kit (first video: ms-xmas-ott, 2026-12-24).
   Look rules (user): clean, English text only, no mascot, no frames / question marks, no colour grade.
   The backdrop is drawn ONCE by StoryEpisode (theme "movies") under every shot, so snow and lights never jump at a seam;
   scenes are transparent and only bring their own content.
   Text stays in the Shorts/Reels safe zone: top ≥ 220, bottom ≤ 1440, 160 px clear on the right. */

export const MS = {
  bg0: "#0A2A20",
  bg1: "#061711",
  white: "#FFFFFF",
  soft: "rgba(255,255,255,0.72)",
  gold: "#F2C879",
  red: "#C8323C",
  font: "'Montserrat', 'Noto Sans', sans-serif",
} as const;

/** black-and-gold look (`season: "noir"`), built after the Doomsday series: near-black, warm gold, steel-white Bebas titles */
export const NZ = {
  void: "#050403",
  panel: "#0E0B07",
  gold: "#F2B84B",
  goldSoft: "rgba(242,184,75,0.55)",
  steel: "#C9CED1",
  white: "#F3EFE6",
  red: "#E5483C",
  display: "'Bebas Neue', 'Noto Sans', sans-serif",
  steelText: "linear-gradient(180deg, #FBFBF8 0%, #D3D6D4 34%, #8A8F8D 52%, #C2C6C4 60%, #F4F4F0 100%)",
  goldText: "linear-gradient(180deg, #FFE9B0 0%, #F2B84B 45%, #B7791F 58%, #F5C968 100%)",
} as const;

export const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / Math.max(0.001, b - a)));
export const eo = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
export const io = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};

const BULBS = ["#F2C879", "#E0444E", "#FFF1D0", "#5FBF8F"];

/** Deep evergreen, slow snow in two depths, one string of warm lights along the top. `season: "plain"` drops the Christmas bits. */
export const MsBackdrop: React.FC<{ season?: string }> = ({ season = "xmas" }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const xmas = season === "xmas";
  const wire = (x: number) => 96 + 46 * Math.sin((x / W) * Math.PI * 3) ** 2;
  if (season === "noir")
    return (
      <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% ${36 + Math.sin(t * 0.25) * 3}%, #1D150A 0%, #0B0805 55%, ${NZ.void} 100%)` }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((i) => (
            <rect key={`s${i}`} x={-300 + i * 420 + Math.sin(t * 0.2 + i) * 60} y={-200} width={150} height={H + 400} fill="rgba(242,184,75,0.035)" transform={`rotate(18 ${W / 2} ${H / 2})`} style={{ filter: "blur(40px)" }} />
          ))}
          {Array.from({ length: 46 }, (_, i) => {
            const far = i % 2 === 0;
            const sp = far ? 10 + rnd(i, 1) * 12 : 20 + rnd(i, 1) * 22;
            const y = H + 40 - ((rnd(i, 2) * (H + 80) + sp * t) % (H + 80));
            const x = rnd(i, 3) * W + Math.sin(t * (0.3 + rnd(i, 4) * 0.4) + i) * (far ? 16 : 30);
            return <circle key={i} cx={x} cy={y} r={far ? 1.6 + rnd(i, 5) * 1.6 : 2.6 + rnd(i, 5) * 3} fill="#F2B84B" opacity={(far ? 0.16 : 0.28) * (0.6 + 0.4 * Math.sin(t * 1.3 + i))} style={far ? undefined : { filter: "blur(1.5px)" }} />;
          })}
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 38%, ${MS.bg0} 0%, ${MS.bg1} 100%)` }}>
      {xmas && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 70 }, (_, i) => {
            const far = i % 2 === 0;
            const sp = far ? 34 + rnd(i, 1) * 22 : 62 + rnd(i, 1) * 40;
            const y = ((rnd(i, 2) * (H + 80) + sp * t) % (H + 80)) - 40;
            const x = rnd(i, 3) * W + Math.sin(t * (0.3 + rnd(i, 4) * 0.5) + i) * (far ? 14 : 26);
            const r = far ? 2 + rnd(i, 5) * 2 : 4 + rnd(i, 5) * 4;
            return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={far ? 0.16 : 0.3} style={far ? undefined : { filter: "blur(1.5px)" }} />;
          })}
          <path d={`M -20 ${wire(-20)} ${Array.from({ length: 28 }, (_, i) => `L ${i * 42} ${wire(i * 42)}`).join(" ")}`} stroke="rgba(255,255,255,0.16)" strokeWidth={2.5} fill="none" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = 40 + i * 77;
            const c = BULBS[i % BULBS.length];
            const tw = 0.72 + 0.28 * Math.sin(t * 1.6 + i * 1.9);
            return (
              <g key={i} opacity={tw}>
                <circle cx={x} cy={wire(x) + 16} r={34} fill={c} opacity={0.16} style={{ filter: "blur(14px)" }} />
                <ellipse cx={x} cy={wire(x) + 16} rx={8} ry={11} fill={c} />
              </g>
            );
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Poster in a fixed 5:7 window (cover-fit: posters arrive as 2:3, 3:4 and 4:5). */
export const Poster: React.FC<{ src: string; w: number; h?: number; radius?: number; style?: React.CSSProperties; zoom?: number }> = ({ src, w, h = Math.round(w * 1.4), radius = 22, style, zoom = 1 }) => (
  <div style={{ width: w, height: h, borderRadius: radius, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.55), 0 0 0 1.5px rgba(255,255,255,0.14)", background: "#111", ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
  </div>
);

/** Platform logos in public/movies/platforms. `h` = drawn height at scale 1 (wordmarks are low, app tiles taller). */
export const PLATFORMS: Record<string, { file: string; h: number; name: string; radius?: number }> = {
  netflix: { file: "movies/platforms/netflix.svg", h: 50, name: "Netflix" },
  zee5: { file: "movies/platforms/zee5.svg", h: 78, name: "ZEE5" },
  sunnxt: { file: "movies/platforms/sunnxt.png", h: 80, name: "Sun NXT", radius: 16 },
  manoramamax: { file: "movies/platforms/manoramamax.png", h: 30, name: "manoramaMAX" },
  sonyliv: { file: "movies/platforms/sonyliv.png", h: 84, name: "SonyLIV" },
  jiohotstar: { file: "movies/platforms/jiohotstar.png", h: 74, name: "JioHotstar" },
};
export const PlatformLogo: React.FC<{ id: string; scale?: number }> = ({ id, scale = 1 }) => {
  const p = PLATFORMS[id];
  if (!p) return <span style={{ fontFamily: MS.font, fontWeight: 800, fontSize: 40 * scale, color: MS.white }}>{id}</span>;
  return <Img src={staticFile(p.file)} style={{ height: p.h * scale, borderRadius: (p.radius ?? 0) * scale, display: "block" }} />;
};

export const DateChip: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ fontFamily: MS.font, fontWeight: 800, fontSize: 38, letterSpacing: "0.06em", color: MS.gold, padding: "8px 22px", borderRadius: 12, border: `2px solid ${MS.gold}`, borderLeft: `8px solid ${MS.red}`, whiteSpace: "nowrap" }}>{text}</div>
);
