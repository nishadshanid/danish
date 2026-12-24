import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import "../fonts";
import { DoomLockup } from "../series/doomsday/kit";
import { ddFonts } from "../series/doomsday/tokens";
import { Brand } from "./parts";

/* YouTube (16:9) thumbnail, after the user's Wolverine reference (thumnail ref/): a bright worn colour field, the type
   word huge behind the character ("CHARACTER / JOURNEY", "MOVIE / RECAP"), the character cut out in front of that word,
   and the name (or the film's logo) low in front. Colours change per character or film. English only.
   Cut-outs come from scripts/thumbs/cutout.py (official art, public/thumbs/cut/). Designed at 1920×1080. */

export type BoldThumbProps = {
  /** the big word behind the character, one string per line */
  kind: string[];
  /** name in heavy letters (journeys) … */
  name?: string;
  /** … or the film's title logo (recaps) */
  logo?: string;
  logoAr?: number;
  logoW?: number;
  logoFilter?: string;
  /** a text line under the logo, e.g. "X-MEN UNITED" */
  logoSub?: string;
  /** bottom edge of the name / logo block (default 912) */
  titleY?: number;
  /** colour of the corner shade (warm brown by default) */
  shade?: string;
  /** small tag, e.g. "EP 01", "FULL STORY" */
  tag?: string;
  /** transparent character picture, its height on the canvas, centre x and top y */
  cut?: string;
  cutH?: number;
  cutX?: number;
  cutY?: number;
  cutFlip?: boolean;
  /** fade the bottom of the cut-out over this many % of its height (for pictures that end in a straight edge) */
  cutFade?: number;
  /** field colour, its lighter centre, the big word's ink, the name's colour */
  bg: string;
  bgLight: string;
  ink: string;
  nameColor?: string;
};

const DARK = "#14110F";

export const BoldThumb: React.FC<BoldThumbProps> = ({ kind, name, logo, logoAr = 4, logoW = 900, logoFilter, logoSub, titleY, shade = "60,25,0", tag, cut, cutH, cutX, cutY, cutFlip, cutFade, bg, bgLight, ink, nameColor = "#F7E596" }) => {
  const { width: W, height: H } = useVideoConfig();
  const tall = H > W; // 1080×1920 Short cover; otherwise the 1920×1080 YouTube thumbnail
  const L = tall
    ? { wordX: 70, wordTop: 250, wordSize: 262, wordPad: 46, nameFit: 940, nameMax: 170, titleY: 1436, cutH: 1500, cutY: 420, shade: 760, lock: { x: 200, y: 1736, size: 60 }, brand: { x: 640, y: 1744, h: 76 }, tagTop: 236 }
    : { wordX: 120, wordTop: 96, wordSize: 330, wordPad: 58, nameFit: 1420, nameMax: 190, titleY: 912, cutH: 1050, cutY: 30, shade: 420, lock: { x: 210, y: 952, size: 62 }, brand: { x: 1560, y: 962, h: 78 }, tagTop: 30 };
  const tY = titleY ?? L.titleY;
  const nameLines = name ? name.split("\n") : [];
  const nameSize = name ? Math.min(L.nameMax, Math.floor(L.nameFit / (0.8 * Math.max(...nameLines.map((l) => l.length))))) : 0;
  const lh = logoW / logoAr;
  const subSize = logoSub ? 92 : 0;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        {/* worn ink: small specks knocked out of the letters */}
        <filter id="boldWorn" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="11" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  11 0 0 0 -7.2" result="specks" />
          <feComposite in="SourceGraphic" in2="specks" operator="out" />
        </filter>
      </svg>
      {/* field: light centre, darker corners, mottled like worn paper */}
      <AbsoluteFill style={{ background: `radial-gradient(75% 85% at 50% 42%, ${bgLight} 0%, ${bg} 62%, ${bg} 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.5 }}>
        <filter id="boldMottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves="5" seed="5" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.15  -1.9 0 0 0 1.25" />
        </filter>
        <rect width={W} height={H} filter="url(#boldMottle)" />
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.22 }}>
        <filter id="boldGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#boldGrain)" />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(95% 95% at 50% 45%, transparent 55%, rgba(${shade},0.42) 100%)` }} />

      {/* the big word, letters spread edge to edge */}
      <div style={{ position: "absolute", left: L.wordX, width: W - 2 * L.wordX, top: L.wordTop, filter: "url(#boldWorn)" }}>
        {kind.map((line, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: ddFonts.display, fontSize: L.wordSize, lineHeight: 0.92, color: ink, padding: line.length < 8 ? `0 ${(8 - line.length) * L.wordPad}px` : 0 }}>
            {line.split("").map((ch, j) => (
              <span key={j} style={ch === " " ? { width: 40 } : undefined}>{ch}</span>
            ))}
          </div>
        ))}
      </div>

      {cut && (
        <Img src={staticFile(cut)} style={{ position: "absolute", top: cutY ?? L.cutY, height: cutH ?? L.cutH, left: cutX ?? W / 2, transform: `translateX(-50%)${cutFlip ? " scaleX(-1)" : ""}`, filter: "drop-shadow(0 18px 34px rgba(0,0,0,0.5)) contrast(1.06) saturate(1.06)", ...(cutFade ? { maskImage: `linear-gradient(180deg, #000 ${100 - cutFade}%, transparent 100%)`, WebkitMaskImage: `linear-gradient(180deg, #000 ${100 - cutFade}%, transparent 100%)` } : {}) }} />
      )}
      {/* a little darkness low down so the name stands off the character */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: L.shade, background: `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,${tall ? 0.6 : 0.34}) 100%)` }} />

      {name && (
        <div style={{ position: "absolute", left: 0, right: 0, top: tY + 4 - nameSize * nameLines.length, whiteSpace: "pre-line", textAlign: "center", fontFamily: "'Bowlby One', 'Bebas Neue', sans-serif", fontSize: nameSize, lineHeight: 1, letterSpacing: "0.05em", textIndent: "0.05em", color: nameColor, textShadow: "0 6px 0 rgba(0,0,0,0.28), 0 14px 40px rgba(0,0,0,0.55)" }}>{name}</div>
      )}
      {logo && (
        <div style={{ position: "absolute", left: W / 2 - logoW / 2, top: tY - 6 - lh - subSize, width: logoW, height: lh, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.75)) drop-shadow(0 0 30px rgba(0,0,0,0.45))" }}>
          <Img src={staticFile(logo)} style={{ width: logoW, height: lh, filter: logoFilter }} />
        </div>
      )}

      {logoSub && (
        <div style={{ position: "absolute", left: 0, right: 0, top: tY - subSize, textAlign: "center", fontFamily: ddFonts.display, fontSize: subSize, lineHeight: 1, letterSpacing: "0.2em", textIndent: "0.2em", color: nameColor, textShadow: "0 5px 0 rgba(0,0,0,0.4), 0 10px 26px rgba(0,0,0,0.7)" }}>{logoSub}</div>
      )}
      {/* series logo, bottom-left, level with the channel logo */}
      <AbsoluteFill style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.75)) drop-shadow(0 0 22px rgba(0,0,0,0.55))" }}>
        <DoomLockup x={L.lock.x} y={L.lock.y} size={L.lock.size} at={-10} />
      </AbsoluteFill>
      {tag && (
        <div style={{ position: "absolute", ...(tall ? { left: "50%", top: tY + 26, transform: "translateX(-50%) skewX(-10deg)" } : { right: 60, top: L.tagTop, transform: "skewX(-10deg)" }), background: DARK, color: nameColor, fontFamily: ddFonts.display, fontSize: 50, lineHeight: 1, letterSpacing: "0.12em", padding: "16px 26px 9px", boxShadow: "8px 8px 0 rgba(0,0,0,0.3)" }}>{tag}</div>
      )}
      <Brand x={L.brand.x} y={L.brand.y} h={L.brand.h} />
    </AbsoluteFill>
  );
};
