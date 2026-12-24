import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import "../fonts";
import manifest from "../characters/manifest.json";
import { fonts, theme } from "../theme";
import { Element, type ThumbElement } from "./parts";

/* Thumbnail for the channel's own (non-Doomsday) videos: Malayalam headline + small English, Danish presenting.
   The topic picture runs full width from the top, uncut; a series tab names the kind of video.
   portrait = 1080×1920 Short/Reel cover, wide = 1920×1080 YouTube thumbnail. */

export type ChannelThumbProps = {
  /** series tab, e.g. "FESTIVALS EXPLAINED" */
  tab: string;
  /** Malayalam headline; "\n" breaks the line. `accent` is the part drawn in gold. */
  headline: string;
  accent?: string;
  /** small English line */
  english: string;
  elements?: ThumbElement[];
  /** Danish pose (src/characters/manifest.json) and height in px; 0 hides him */
  pose?: string;
  danishH?: number;
  /** accent colour (gold by default) */
  color?: string;
};

const DANISH = manifest.danish as Record<string, { file: string; w: number; h: number }>;

export const ChannelThumb: React.FC<ChannelThumbProps> = ({ tab, headline, accent, english, elements = [], pose = "pointing", danishH, color = theme.goldBright }) => {
  const { width: W, height: H } = useVideoConfig();
  const wide = W > H;
  const lines = headline.split("\n");
  const boxW = wide ? 1000 : 960;
  // Headline size: start at the largest size, measure the real text width once the fonts are in, shrink to fit the box.
  const cap = wide ? 150 : 170;
  const [size, setSize] = React.useState(cap);
  const [handle] = React.useState(() => delayRender("fit headline"));
  const headRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let off = false;
    document.fonts.ready.then(() => {
      if (off) return;
      const w = headRef.current?.scrollWidth ?? boxW;
      setSize(Math.floor(cap * Math.min(1, boxW / w)));
      requestAnimationFrame(() => continueRender(handle));
    });
    return () => {
      off = true;
    };
  }, [headline, cap, boxW, handle]);
  const d = DANISH[pose] ?? DANISH.pointing;
  const dh = danishH ?? (wide ? 560 : 500);
  const dw = (dh * d.w) / d.h;
  const mark = (l: string) => {
    if (!accent || !l.includes(accent)) return l;
    const [a, b] = l.split(accent);
    return (
      <>
        {a}
        <span style={{ color }}>{accent}</span>
        {b}
      </>
    );
  };
  return (
    <AbsoluteFill style={{ background: theme.bg0 }}>
      {elements.map((e, i) => (
        <Element key={i} e={e} />
      ))}
      {wide ? (
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 1300, background: "linear-gradient(90deg, rgba(7,9,8,0.96) 0%, rgba(7,9,8,0.88) 60%, rgba(7,9,8,0) 100%)" }} />
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 700, bottom: 0, background: "linear-gradient(180deg, rgba(7,9,8,0) 0%, rgba(7,9,8,0.9) 26%, rgba(7,9,8,0.97) 100%)" }} />
      )}

      {/* text block: tab, headline, English. Portrait: ends above the Shorts safe line (y 1440). */}
      <div style={wide ? { position: "absolute", left: 90, top: 0, bottom: 0, width: boxW, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 26 } : { position: "absolute", left: 60, width: boxW, bottom: H - 1430, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ background: color, color: "#14110A", fontFamily: fonts.latin, fontWeight: 700, fontSize: wide ? 40 : 38, letterSpacing: "0.2em", padding: "12px 26px 10px", borderRadius: 6, boxShadow: "0 8px 22px rgba(0,0,0,0.6)" }}>{tab}</div>
        <div ref={headRef} style={{ fontFamily: fonts.mlDisplay, fontWeight: 800, fontSize: size, lineHeight: 1.22, color: theme.cream, textAlign: wide ? "left" : "center", whiteSpace: "pre", textShadow: "0 6px 0 rgba(0,0,0,0.5), 0 14px 34px rgba(0,0,0,0.8)" }}>
          {lines.map((l, i) => (
            <div key={i}>{mark(l)}</div>
          ))}
        </div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 400, fontSize: wide ? 46 : 46, letterSpacing: "0.06em", color: theme.creamDim, textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>{english}</div>
      </div>

      {/* Danish + channel */}
      {dh > 0 && <Img src={staticFile(d.file)} style={{ position: "absolute", left: wide ? W - dw - 90 : W - dw - 150, top: H - dh + (wide ? 30 : 40), width: dw, height: dh, filter: "drop-shadow(0 12px 28px rgba(0,0,0,0.85))" }} />}
      <div style={{ position: "absolute", left: wide ? 90 : 90, top: wide ? 940 : 1740, display: "flex", alignItems: "center", gap: 18 }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 86, height: 86, borderRadius: "50%", border: `2px solid ${theme.goldDim}`, boxShadow: "0 6px 20px rgba(0,0,0,0.8)" }} />
        <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", color: theme.cream, lineHeight: 1.2 }}>
          DANISH OF
          <br />
          ALL TRADES
        </div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(95% 80% at 50% 45%, transparent 60%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
