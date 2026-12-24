import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { ddFonts } from "../series/doomsday/tokens";
import "../fonts";

/* "Avengers: Doomsday — The Ultimate Guide" YouTube thumbnail (2026-12-15).
   Idea for every viewer (never watched / watched some / watched all): three worlds (MCU · X-Men · Fantastic Four)
   crash into each other behind Doctor Doom. Only two pieces of text: one short hook + the official title logo.
   Bottom-right is kept clear for YouTube's duration badge. */

export type UltCast = { src: string; x: number; bottom: number; h: number; flip?: boolean; rim?: string; z?: number; dim?: number };
export type UltRing = { x: number; y: number; r: number; rgb: string; label?: string };
export type UltimateThumbProps = { hook: string; hookSub?: string; logo: string; logoAr: number; logoW: number; cast: UltCast[]; rings: UltRing[]; seed?: number; bolts?: boolean; eyes?: [number, number][];
  /* portrait cover (1080×1920) extras: centred hook at hookY, logo top at logoY, small chip under the logo */
  hookY?: number; logoY?: number; chip?: string;
  /* crowd look (2026-12-15 v2): soft colour light instead of rings, haze behind cast with z < hazeZ, clean centred hook */
  washes?: UltRing[]; hazeZ?: number; hookStyle?: "box" | "clean"; hookFont?: string; hookWeight?: number; hookStretch?: string; hookSize?: number;
  /* multi-colour clean hook: each part has its own scale, gradient fill (CSS background), glow colour, optional thin edge colour */
  hookParts?: HookPart[]; noLogo?: boolean };
export type HookPart = { text: string; scale?: number; fill: string; glow?: string; edge?: string };

const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; seed: number; rgb: string; w?: number }> = ({ x1, y1, x2, y2, seed, rgb, w = 5 }) => {
  const n = 9;
  const pts = new Array(n + 1).fill(0).map((_, i) => {
    const k = i / n, j = i === 0 || i === n ? 0 : (rnd(seed, i) - 0.5) * 90;
    return [x1 + (x2 - x1) * k + j * 0.6, y1 + (y2 - y1) * k + j];
  });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join(" ");
  return (
    <g>
      <path d={d} stroke={`rgba(${rgb},0.55)`} strokeWidth={w * 4} fill="none" style={{ filter: "blur(10px)" }} />
      <path d={d} stroke="#fff" strokeWidth={w} fill="none" strokeLinejoin="round" />
    </g>
  );
};

export const UltimateThumb: React.FC<UltimateThumbProps> = ({ hook, hookSub, logo, logoAr, logoW, cast, rings, seed = 3, bolts = true, eyes = [], hookY, logoY, chip, washes = [], hazeZ, hookStyle = "box", hookFont, hookWeight, hookStretch, hookSize, hookParts, noLogo }) => {
  const { width: W, height: H } = useVideoConfig();
  const tall = H > W;
  const hookFs = tall ? (hook.length > 10 ? 118 : 150) : hook.length > 12 ? 112 : hook.length > 10 ? 130 : 168;
  return (
    <AbsoluteFill style={{ background: "#020403", overflow: "hidden" }}>
      {/* deep field */}
      <AbsoluteFill style={{ background: "radial-gradient(60% 70% at 50% 55%, #0F2A1C 0%, #06100B 55%, #010202 100%)" }} />
      {washes.map((g, i) => (
        <div key={`w${i}`} style={{ position: "absolute", left: g.x - g.r, top: g.y - g.r, width: 2 * g.r, height: 2 * g.r, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${g.rgb},0.55), rgba(${g.rgb},0.18) 55%, transparent)` }} />
      ))}
      {/* the three worlds: glowing rings */}
      {rings.map((g, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: g.x - g.r * 1.6, top: g.y - g.r * 1.6, width: g.r * 3.2, height: g.r * 3.2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${g.rgb},0.28) 0%, rgba(${g.rgb},0.10) 40%, transparent 68%)` }} />
          <div style={{ position: "absolute", left: g.x - g.r, top: g.y - g.r, width: 2 * g.r, height: 2 * g.r, borderRadius: "50%",
            background: `radial-gradient(circle at 50% 50%, rgba(${g.rgb},0.05) 55%, rgba(${g.rgb},0.35) 86%, rgba(${g.rgb},0.0) 100%)`,
            boxShadow: `0 0 0 7px rgba(${g.rgb},0.95), 0 0 40px 10px rgba(${g.rgb},0.8), 0 0 140px 40px rgba(${g.rgb},0.35), inset 0 0 90px 20px rgba(${g.rgb},0.55)` }} />
        </React.Fragment>
      ))}
      {/* sparks */}
      {rings.length > 0 && new Array(140).fill(0).map((_, i) => {
        const g = rings[i % rings.length];
        const a = rnd(i, seed) * Math.PI * 2, d = g.r * (0.9 + 0.5 * rnd(i, seed + 1));
        const s = 2 + 5 * rnd(i, seed + 2) ** 2;
        return <div key={i} style={{ position: "absolute", left: g.x + Math.cos(a) * d, top: g.y + Math.sin(a) * d, width: s, height: s, borderRadius: "50%", background: i % 4 ? `rgb(${g.rgb})` : "#fff", boxShadow: `0 0 ${3 * s}px rgb(${g.rgb})`, opacity: 0.35 + 0.65 * rnd(i, seed + 3) }} />;
      })}
      {/* lightning where the worlds collide */}
      {bolts && <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[[700, 120, 960, 560, 11, "120,255,170", 6], [1240, 90, 980, 520, 12, "120,255,170", 5], [560, 700, 760, 420, 13, "90,170,255", 3], [1380, 720, 1170, 430, 14, "255,200,90", 3]].map(([x1, y1, x2, y2, k, rgb, w]) => (
          <Bolt key={k as number} x1={(x1 as number) * W / 1920} y1={(y1 as number) * H / 1080} x2={(x2 as number) * W / 1920} y2={(y2 as number) * H / 1080} seed={seed + (k as number)} rgb={rgb as string} w={w as number} />
        ))}
      </svg>}
      {/* cast, back to front (haze drawn just before the first member with z >= hazeZ) */}
      {[...cast].sort((a, b) => (a.z ?? 0) - (b.z ?? 0)).map((c, i, arr) => (
        <React.Fragment key={i}>
          {hazeZ !== undefined && (c.z ?? 0) >= hazeZ && (i === 0 || (arr[i - 1].z ?? 0) < hazeZ) &&
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,6,4,0.25) 0%, rgba(4,14,9,0.45) 55%, rgba(2,4,3,0.85) 100%)" }} />}
          <Img src={staticFile(c.src)} style={{ position: "absolute", height: c.h, left: c.x, top: c.bottom - c.h, transform: `translateX(-50%) ${c.flip ? "scaleX(-1)" : ""}`,
            ...(hazeZ !== undefined && (c.z ?? 0) < hazeZ ? { WebkitMaskImage: "radial-gradient(ellipse 62% 58% at 50% 50%, #000 62%, transparent 100%)", maskImage: "radial-gradient(ellipse 62% 58% at 50% 50%, #000 62%, transparent 100%)" } : {}),
            filter: `drop-shadow(0 0 ${c.rim ? 26 : 0}px ${c.rim ? `rgba(${c.rim},0.9)` : "transparent"}) drop-shadow(0 30px 40px rgba(0,0,0,0.8)) brightness(${1 - (c.dim ?? 0)}) contrast(1.08) saturate(1.1)` }} />
        </React.Fragment>
      ))}
      {eyes.map(([x, y], i) => (
        <React.Fragment key={`e${i}`}>
          <div style={{ position: "absolute", left: x - 40, top: y - 24, width: 80, height: 48, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(120,255,170,0.85), rgba(73,209,139,0.25) 60%, transparent)", mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: x - 12, top: y - 4, width: 24, height: 8, borderRadius: 4, background: "#D9FFE6", boxShadow: "0 0 14px 4px rgba(120,255,170,0.95)" }} />
        </React.Fragment>
      ))}
      {/* floor shadow + vignette */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 58%, rgba(1,2,2,0.75) 82%, rgba(1,2,2,0.95) 100%)" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(0,0,0,0.85)" }} />
      {/* title logo */}
      {!noLogo && <Img src={staticFile(logo)} style={{ position: "absolute", width: logoW, height: logoW / logoAr, left: W / 2 - logoW / 2, top: logoY ?? H - 40 - logoW / logoAr, filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.95)) drop-shadow(0 0 30px rgba(73,209,139,0.45))" }} />}
      {chip && <div style={{ position: "absolute", left: 0, right: 0, top: (logoY ?? H - 40 - logoW / logoAr) + logoW / logoAr + 18, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "12px 30px 6px", border: "3px solid #49D18B", borderRadius: 999, background: "rgba(2,4,3,0.78)", fontFamily: ddFonts.display, fontSize: 54, letterSpacing: "0.08em", color: "#fff", boxShadow: "0 0 30px rgba(73,209,139,0.45)" }}>{chip}</span>
      </div>}
      {/* hook */}
      {!hook && !hookParts ? null : hookStyle === "clean" ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: hookY ?? 40, textAlign: "center" }}>
          {hookParts ? <div style={{ fontFamily: hookFont ?? ddFonts.display, fontWeight: hookWeight ?? 400, fontStretch: hookStretch, lineHeight: 1, letterSpacing: "0.01em", whiteSpace: "nowrap" }}>
            {hookParts.map((pt, i) => {
              const fs = (hookSize ?? 170) * (pt.scale ?? 1);
              return (
                <span key={i} style={{ position: "relative", display: "inline-block", fontSize: fs, marginLeft: i ? fs * 0.28 : 0, verticalAlign: "baseline" }}>
                  {/* dark outline + glow + shadow layer */}
                  <span style={{ color: "#020403", WebkitTextStroke: `${Math.round(fs * 0.11)}px #020403`, textShadow: `0 0 ${fs * 0.3}px rgba(${pt.glow ?? "73,209,139"},0.85), 0 0 ${fs * 0.7}px rgba(${pt.glow ?? "73,209,139"},0.45), 0 ${fs * 0.09}px ${fs * 0.2}px rgba(0,0,0,0.95)` }}>{pt.text}</span>
                  {pt.edge && <span style={{ position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: `${Math.max(3, Math.round(fs * 0.035))}px ${pt.edge}` }}>{pt.text}</span>}
                  {/* gradient face */}
                  <span style={{ position: "absolute", left: 0, top: 0, background: pt.fill, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{pt.text}</span>
                </span>
              );
            })}
          </div> :
          <div style={{ fontFamily: hookFont ?? ddFonts.display, fontWeight: hookWeight ?? 400, fontStretch: hookStretch, fontSize: hookSize ?? 170, lineHeight: 1, letterSpacing: "0.02em", color: "#fff",
            WebkitTextStroke: "10px #020403", paintOrder: "stroke fill",
            textShadow: "0 0 40px rgba(73,209,139,0.9), 0 0 90px rgba(73,209,139,0.55), 0 14px 30px rgba(0,0,0,0.95)" }}>{hook}</div>}
          {hookSub && <div style={{ marginTop: 6, fontFamily: hookFont ?? ddFonts.display, fontWeight: hookWeight ?? 400, fontStretch: hookStretch, fontSize: (hookSize ?? 170) * 0.36, letterSpacing: "0.12em", color: "#49D18B", textShadow: "0 4px 18px rgba(0,0,0,1)" }}>{hookSub}</div>}
        </div>
      ) : <div style={tall ? { position: "absolute", left: 0, right: 0, top: hookY ?? 260, textAlign: "center", transform: "rotate(-3deg)" }
        : { position: "absolute", left: 60, top: hook.length > 10 ? 80 : 56, transform: "rotate(-4deg)", transformOrigin: "0 0" }}>
        <div style={{ display: "inline-block", padding: "18px 40px 6px", background: "#49D18B", boxShadow: "0 0 60px rgba(73,209,139,0.65), 0 18px 40px rgba(0,0,0,0.7)", fontFamily: ddFonts.display, fontSize: hookFs, lineHeight: 0.92, letterSpacing: "0.03em", color: "#020403" }}>{hook}</div>
        {hookSub && <div style={{ marginTop: 14, marginLeft: tall ? 0 : 8, fontFamily: ddFonts.display, fontSize: tall ? 58 : 64, letterSpacing: "0.08em", color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,1)" }}>{hookSub}</div>}
      </div>}
      {/* film grain */}
      <AbsoluteFill style={{ opacity: 0.08, backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "3px 3px", mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

export const THUMB_ULTIMATE: UltimateThumbProps = {
  hook: "START HERE", logo: "doomsday/src/doomsday/l0.png", logoAr: 3253 / 1296, logoW: 760,
  rings: [{ x: 430, y: 470, r: 360, rgb: "70,150,255" }, { x: 1490, y: 470, r: 360, rgb: "255,190,60" }, { x: 960, y: 250, r: 250, rgb: "255,80,70" }],
  cast: [],
};
