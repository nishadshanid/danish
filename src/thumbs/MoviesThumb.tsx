import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { DateChip, MS, MsBackdrop, PlatformLogo, Poster } from "../series/movies/kit";

/* MOVIES & SERIES SUGGESTIONS cover (1080×1920), the common template for the series: same clean backdrop as the video,
   kicker + big title + date chip, a fan of posters (odd count, the middle one in front), the platforms' logos.
   English only, no mascot. Everything that matters sits inside the 4:5 grid crop (y 285–1635). */
export type MoviesThumbProps = { posters: string[]; kicker: string; title: string[]; dates?: string; platforms?: string[]; season?: string; count?: string; /** poster width and horizontal step (defaults suit a fan of five) */ pw?: number; spread?: number };

export const MoviesThumb: React.FC<MoviesThumbProps> = ({ posters, kicker, title, dates, platforms = [], season = "xmas", count, pw = 380, spread = 196 }) => {
  const n = posters.length, mid = (n - 1) / 2;
  return (
    <AbsoluteFill>
      <MsBackdrop season={season} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center" }}>
        <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 40, letterSpacing: "0.34em", color: MS.gold }}>{kicker}</div>
        <div style={{ marginTop: 18, fontFamily: MS.font, fontWeight: 900, fontSize: 168, lineHeight: 0.98, color: MS.white, textShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
          {title.map((l, i) => <div key={i}>{l}</div>)}
        </div>
        {(dates || count) && (
          <div style={{ marginTop: 38, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, transform: "scale(1.25)" }}>
            {count && <div style={{ fontFamily: MS.font, fontWeight: 800, fontSize: 38, color: "#0A2A20", background: MS.gold, padding: "10px 22px", borderRadius: 12 }}>{count}</div>}
            {dates && <DateChip text={dates} />}
          </div>
        )}
      </div>
      {posters.map((p, i) => {
        const d = i - mid, a = Math.abs(d);
        const w = pw - a * 46;
        return (
          <div key={i} style={{ position: "absolute", left: 540 - w / 2 + d * spread, top: 930 + a * 46, zIndex: 10 - Math.round(a * 2), transform: `rotate(${d * 6}deg)`, filter: a ? `brightness(${1 - a * 0.1})` : undefined }}>
            <Poster src={p} w={w} radius={18} />
          </div>
        );
      })}
      {platforms.length > 0 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1528, height: 90, display: "flex", alignItems: "center", justifyContent: "center", gap: 30, zIndex: 20 }}>
          {platforms.map((id) => <PlatformLogo key={id} id={id} scale={0.6} />)}
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1690, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: 0.9 }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 64, height: 64, borderRadius: "50%" }} />
        <span style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 30, color: MS.soft }}>Danish of All Trades</span>
      </div>
    </AbsoluteFill>
  );
};
