import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

/* MY CUP OF CINEMA cover (1080×1920), the common template for every movie suggestion.
   Only two things change per episode: `art` (any frame of that film; it is blurred here, so the film stays a mystery)
   and `episode`. No film title, no poster, no Malayalam. Text stays in the cover-safe middle (y 220–1440). */
export type CupThumbProps = { art: string; episode: number; pose?: string; label?: string; pos?: string };
const GOLD = "#FFC857", CREAM = "#FFF4DC", NIGHT = "#0B0E14", RED = "#E5484D";
loadFont({ family: "Anton", url: staticFile("fonts/Anton-Regular.ttf"), weight: "400" });
const ANTON = "'Anton', 'Bebas Neue', sans-serif";

/** The series logo mark: a takeaway cup whose lid is a clapperboard snapping open. viewBox 680×635. */
export const ClapperCup: React.FC<{ width: number; sparkles?: boolean }> = ({ width, sparkles = true }) => (
  <svg width={width} height={(width * 635) / 680} viewBox="270 165 680 635">
    <path d="M345 455 L735 455 L684.9 760 C680 780 670 790 640 790 L440 790 C410 790 400 780 395.1 760 Z" fill={CREAM} />
    <path d="M359.8 545 L720.2 545 L694.8 700 L385.2 700 Z" fill={GOLD} />
    <path d="M505 572 L505 672 L595 622 Z" fill={NIGHT} />
    <path d="M310 385 L770 385 C775.5 385 780 389.5 780 395 L780 445 C780 450.5 775.5 455 770 455 L310 455 C304.5 455 300 450.5 300 445 L300 395 C300 389.5 304.5 385 310 385 Z" fill={CREAM} />
    <path d="M340 385 L395 385 L355 455 L300 455 Z M460 385 L515 385 L475 455 L420 455 Z M580 385 L635 385 L595 455 L540 455 Z M700 385 L755 385 L715 455 L660 455 Z" fill={NIGHT} />
    <path d="M289.9 312.4 L729.8 177.9 L742.3 184.5 L756.9 232.4 L750.2 244.8 L310.3 379.3 L297.9 372.7 L283.2 324.9 Z" fill={GOLD} />
    <path d="M347.3 294.9 L399.9 278.8 L458.6 334 L406 350.1 Z M462 259.8 L514.6 243.7 L573.3 298.9 L520.7 315 Z M576.8 224.7 L629.4 208.6 L688.1 263.9 L635.5 279.9 Z M691.5 189.6 L744.1 173.5 L802.8 228.8 L750.2 244.8 Z" fill={NIGHT} />
    <circle cx={324} cy={375} r={20} fill={RED} />
    <circle cx={324} cy={375} r={7} fill={NIGHT} />
    {sparkles && <path d="M840 254 C848.3 291.7 848.3 291.7 886 300 C848.3 308.3 848.3 308.3 840 346 C831.7 308.3 831.7 308.3 794 300 C831.7 291.7 831.7 291.7 840 254 Z M905 187 C910 210 910 210 933 215 C910 220 910 220 905 243 C900 220 900 220 877 215 C900 210 900 210 905 187 Z M790 187 C793.2 201.8 793.2 201.8 808 205 C793.2 208.2 793.2 208.2 790 223 C786.8 208.2 786.8 208.2 772 205 C786.8 201.8 786.8 201.8 790 187 Z" fill={CREAM} />}
  </svg>
);

const SH = "0 6px 0 rgba(0,0,0,0.45), 0 0 40px rgba(0,0,0,0.75)";
// white sticker outline + drop shadow, so the cut-out stands off the blurred picture
const OUTLINE = [[7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, 5], [5, -5], [-5, -5]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(" ") + " drop-shadow(0 24px 30px rgba(0,0,0,0.6))";

export const CupThumb: React.FC<CupThumbProps> = ({ art, episode, pose = "hero", label = "MOVIE SUGGESTION", pos = "50% 35%" }) => (
  <AbsoluteFill style={{ background: NIGHT, overflow: "hidden" }}>
    <Img src={staticFile(art)} style={{ position: "absolute", left: -120, top: -120, width: 1320, height: 2160, objectFit: "cover", objectPosition: pos, filter: "blur(38px) saturate(1.25) brightness(0.9)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 42% at 70% 68%, rgba(255,200,87,0.42), rgba(255,200,87,0) 70%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,14,20,0.6) 0%, rgba(11,14,20,0.2) 34%, rgba(11,14,20,0.1) 60%, rgba(11,14,20,0.85) 100%)" }} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,0.75)" }} />

    {/* logo lockup */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", flexDirection: "column", alignItems: "center", filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.55))" }}>
      <div style={{ marginLeft: 40 }}><ClapperCup width={470} /></div>
      <div style={{ marginTop: 18, fontFamily: ANTON, fontSize: 104, lineHeight: 1, letterSpacing: "0.035em", color: CREAM }}>MY CUP OF <span style={{ color: GOLD }}>CINEMA</span></div>
    </div>

    {/* Danish */}
    <Img src={staticFile(`characters/danish/${pose}.png`)} style={{ position: "absolute", right: 40, bottom: 96, height: 940, filter: OUTLINE }} />

    {/* episode block */}
    <div style={{ position: "absolute", left: 70, top: 1010 }}>
      <div style={{ display: "inline-block", padding: "10px 26px 8px", borderRadius: 14, background: RED, fontFamily: ANTON, fontSize: 46, letterSpacing: "0.07em", color: "#fff", boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{label}</div>
      <div style={{ marginTop: 26, fontFamily: ANTON, fontSize: 118, lineHeight: 1, letterSpacing: "0.04em", color: CREAM, textShadow: SH }}>EPISODE</div>
      <div style={{ marginTop: 4, fontFamily: ANTON, fontSize: 300, lineHeight: 0.98, color: GOLD, textShadow: SH }}>{String(episode).padStart(2, "0")}</div>
    </div>
  </AbsoluteFill>
);
