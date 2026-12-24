import React from "react";
import { AbsoluteFill } from "remotion";
import "../../fonts";
import { DoomBg, DoomLockup, SteelTitle } from "./kit";
import { DD, ddFonts, RGB } from "./tokens";

/* dd-sorry-link-delay — Instagram Story still (2 Dec 2026): the giveaway-link DMs hit Instagram's limit.
   Promises a fix by tomorrow morning, not a send time. No link on it (user). Story UI keeps out of y < 250 and y > 1570. */

const AT = -10; // kit parts animate in from `at`; a still is frame 0

const Heart: React.FC<{ size: number; color?: string }> = ({ size, color = DD.glow }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "-0.12em", filter: `drop-shadow(0 0 10px rgba(${RGB.glow},0.7))` }}>
    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.9 1.3 5.3 3.2 1.4-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill={color} />
  </svg>
);

const Tick: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "-0.1em" }}>
    <circle cx={12} cy={12} r={11} fill={DD.green} />
    <path d="M6.5 12.5l3.6 3.6 7.4-7.6" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const line: React.CSSProperties = { fontFamily: ddFonts.latin, color: DD.white, fontSize: 40, lineHeight: 1.3, margin: 0, textShadow: "0 2px 10px rgba(0,0,0,0.8)" };

export const DdSorryStory: React.FC = () => (
  <AbsoluteFill style={{ background: DD.void }}>
    <DoomBg mood="calm" />
    <DoomLockup x={540} y={300} size={82} at={AT} />

    <SteelTitle text="SORRY!" y={470} size={250} at={AT} slam={false} tone="steel" />
    <div style={{ position: "absolute", top: 730, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.08em", color: DD.glow, textShadow: `0 0 28px rgba(${RGB.glow},0.55), 0 4px 0 rgba(0,0,0,0.6)` }}>
      LINK DELAYED
    </div>

    <div style={{ position: "absolute", top: 860, left: 60, width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
    <div
      style={{
        width: 960, boxSizing: "border-box", padding: "44px 50px",
        borderRadius: 34, background: "rgba(7,14,10,0.78)", border: `2px solid rgba(${RGB.glow},0.35)`,
        boxShadow: `0 0 60px rgba(${RGB.green},0.35), inset 0 0 40px rgba(${RGB.moss},0.6)`, textAlign: "center",
        display: "flex", flexDirection: "column", gap: 24,
      }}
    >
      <p style={line}>
        So many of you commented <span style={{ whiteSpace: "nowrap" }}><b style={{ color: DD.glow }}>DOOM</b> <Heart size={40} /></span>
      </p>
      <p style={line}>I'm facing some issues with sending the links.</p>
      <p style={{ ...line, fontWeight: 700, fontSize: 46 }}>
        Working on a fix, it'll be sorted by <span style={{ color: DD.glow }}>tomorrow morning.</span>
      </p>
      <p style={{ ...line, fontSize: 34, color: DD.steel }}>Link ayakkunnathil chila issues und, naale raavilekku fix cheyyaam</p>
      <div style={{ height: 2, background: `linear-gradient(90deg, transparent, rgba(${RGB.glow},0.5), transparent)` }} />
      <p style={{ ...line, fontSize: 36 }}>
        <Tick size={36} /> No need to comment again, you're already on the list.
      </p>
    </div>

    <div style={{ textAlign: "center", fontFamily: ddFonts.latin, fontSize: 38, color: DD.white, opacity: 0.9 }}>
      Thanks for the love <Heart size={36} /> – Danish
    </div>
    </div>
  </AbsoluteFill>
);

/* dd-link-in-bio — minimal Story (3 Dec 2026): DMs stopped (Instagram spam limit), the link now lives in the bio. */
export const DdBioStory: React.FC = () => (
  <AbsoluteFill style={{ background: DD.void }}>
    <DoomBg mood="void" />
    <DoomLockup x={540} y={300} size={64} at={AT} />

    <SteelTitle text="SORRY FOR THE DELAY" y={540} size={118} at={AT} slam={false} tone="steel" />
    <div style={{ position: "absolute", top: 680, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.latin, fontSize: 40, color: DD.steel }}>
      Links couldn't reach everyone in DM.
    </div>

    {/* the highlight */}
    <div style={{ position: "absolute", top: 800, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={70} height={90} viewBox="0 0 70 90" style={{ marginBottom: 26, filter: `drop-shadow(0 0 14px rgba(${RGB.glow},0.8))` }}>
        <path d="M35 86 V12 M10 36 L35 10 L60 36" stroke={DD.glow} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div
        style={{
          padding: "26px 74px 18px", borderRadius: 999, border: `5px solid ${DD.glow}`, background: `rgba(${RGB.green},0.22)`,
          boxShadow: `0 0 50px rgba(${RGB.glow},0.55), 0 0 140px rgba(${RGB.glow},0.3), inset 0 0 40px rgba(${RGB.glow},0.25)`,
          fontFamily: ddFonts.display, fontSize: 168, lineHeight: 1, letterSpacing: "0.06em", color: "#EFFFF5",
          textShadow: `0 0 26px rgba(${RGB.glow},0.9)`,
        }}
      >
        LINK IN BIO
      </div>
      <div style={{ marginTop: 44, fontFamily: ddFonts.latin, fontSize: 38, color: DD.white }}>Tap my profile → tap the link</div>
      <div style={{ marginTop: 22, fontFamily: ddFonts.latin, fontSize: 34, color: DD.steel }}>
        Link ippo bio-il und <Heart size={32} />
      </div>
    </div>

    {/* space for Instagram's link sticker */}
    <div style={{ position: "absolute", top: 1350, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.latin, fontSize: 32, color: DD.steel }}>
      or tap here ↓
    </div>
    <div style={{ position: "absolute", top: 1410, left: 230, width: 620, height: 140, borderRadius: 28, border: `3px dashed rgba(${RGB.glow},0.55)`, background: `rgba(${RGB.green},0.08)` }} />
  </AbsoluteFill>
);
