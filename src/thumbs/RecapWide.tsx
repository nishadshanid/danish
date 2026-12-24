import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "../fonts";
import { DoomLockup } from "../series/doomsday/kit";
import { DD, ddFonts, STEEL_TEXT } from "../series/doomsday/tokens";
import { Brand } from "./parts";

/* Movie Recap YouTube thumbnail (1920×1080): the film's official wide key art fills the frame, uncut; a dark bar along
   the bottom holds the film's title logo (left) and a solid MOVIE RECAP block (right). English only.
   (Single-character videos use BoldThumb instead.) */

export type RecapWideProps = {
  art: string;
  /** which part of the art stays in view when it is wider/taller than the frame, in % (default 50 / 30) */
  artX?: number;
  artY?: number;
  artFilter?: string;
  /** push the art down by this many px (for art that is a strip at the top of a black frame) */
  artTop?: number;
  logo: string;
  logoAr: number;
  logoW?: number;
  logoFilter?: string;
  /** a text line under the logo, e.g. "X-MEN UNITED" */
  logoSub?: string;
  /** small line, e.g. "EP 02   ·   2003" */
  label: string;
  /** the big word in the block */
  kind?: string;
};

const INK = "#06140D";

export const RecapWide: React.FC<RecapWideProps> = ({ art, artX = 50, artY = 30, artTop = 0, artFilter = "contrast(1.06) saturate(1.08)", logo, logoAr, logoW = 600, logoFilter, logoSub, label, kind = "MOVIE RECAP" }) => (
  <AbsoluteFill style={{ background: DD.void }}>
    <Img src={staticFile(art)} style={{ position: "absolute", left: 0, top: artTop, width: "100%", height: "100%", objectFit: "cover", objectPosition: `${artX}% ${artY}%`, filter: artFilter }} />
    {/* top shade for the two small logos, bottom bar for the title */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260, background: "linear-gradient(180deg, rgba(4,6,5,0.72) 0%, rgba(4,6,5,0) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(180deg, rgba(4,6,5,0) 0%, rgba(4,6,5,0.9) 42%, rgba(4,6,5,0.97) 100%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 790, height: 3, background: `linear-gradient(90deg, ${DD.glow}00, ${DD.glow} 18%, ${DD.glow} 82%, ${DD.glow}00)`, boxShadow: `0 0 16px ${DD.glow}` }} />

    {/* film title, left */}
    <div style={{ position: "absolute", left: 90, bottom: 52, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
      <div style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.85))" }}>
        <Img src={staticFile(logo)} style={{ display: "block", width: logoW, height: logoW / logoAr, filter: logoFilter }} />
      </div>
      {logoSub && <div style={{ fontFamily: ddFonts.display, fontSize: 66, lineHeight: 1, letterSpacing: "0.2em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.9))" }}>{logoSub}</div>}
      <div style={{ fontFamily: ddFonts.display, fontSize: 42, lineHeight: 1, letterSpacing: "0.24em", color: DD.glow, whiteSpace: "pre", marginTop: 6 }}>{label}</div>
    </div>

    {/* the big word, right */}
    <div style={{ position: "absolute", right: 84, bottom: 64, transform: "skewX(-8deg)", background: DD.glow, padding: "30px 46px 22px", boxShadow: `10px 10px 0 rgba(0,0,0,0.55), 0 0 60px ${DD.glow}55` }}>
      <div style={{ transform: "skewX(8deg)", fontFamily: "'Bowlby One', 'Bebas Neue', sans-serif", fontSize: 112, lineHeight: 1, letterSpacing: "0.03em", color: INK, whiteSpace: "pre" }}>{kind}</div>
    </div>

    <AbsoluteFill style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.8)) drop-shadow(0 0 22px rgba(0,0,0,0.6))" }}>
      <DoomLockup x={230} y={46} size={62} at={-10} />
    </AbsoluteFill>
    <Brand x={1560} y={44} h={78} />
  </AbsoluteFill>
);
