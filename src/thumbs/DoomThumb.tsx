import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import "../fonts";
import { DoomBg, DoomLockup, SteelTitle } from "../series/doomsday/kit";
import { DD, ddFonts, STEEL_TEXT } from "../series/doomsday/tokens";
import { CAST, hammer, repulsor, shield } from "../series/chibi/cast";
import { gauntlet, IW_CAST, stormbreaker } from "../series/chibi/castIW";
import { brokenShield, EG_CAST, nanoGauntlet } from "../series/chibi/castEG";
import { dagger, LOKI_CAST, pruneStick } from "../series/chibi/castLoki";
import { B15, LOKI_GOD, OB, spatula, SYLVIE_MCD, TIMELY } from "../series/chibi/castLoki2";
import { KATY, katyBow, ringsOn, SHANG_CHI, WENWU, XIALING, ropeDart } from "../series/chibi/castShangChi";
import { ANDREW, DOC_OCK, GOBLIN, runeHand, STRANGE as STRANGE_N, TOBEY, TOM } from "../series/chibi/castNWH";
import { AMERICA, hexHand, SCARLET, starHand, STRANGE_EYE, WONG as WONG_M } from "../series/chibi/castMoM";
import { BUCKY as BUCKY_TB, GHOST as GHOST_TB, gunHeld, knifeHeld, RED_GUARDIAN, SENTRY, shieldHeldW, VALENTINA, VOID as VOID_TB, WALKER, YELENA } from "../series/chibi/castTB";
import { bone as boneDW, CASSANDRA as CASS_DW, LOGAN as LOGAN_DW, PETER as PETER_DW, TEAM as TEAM_DW, WADE as WADE_DW } from "../series/chibi/castDW";
import { NAMOR as NAMOR_WF, OKOYE as OKOYE_WF, RIRI, SHURI as SHURI_WF, SHURI_BP, spearHeld, TALOKAN } from "../series/chibi/castWF";
import { Puppet, type Eyes, type Look, type Mouth } from "../series/chibi/Puppet";
import type { PoseName } from "../series/chibi/rig";
import { Brand, Element, Finish, type ThumbElement } from "./parts";

/* DOOMSDAY COUNTDOWN thumbnail — one skeleton for every type of the series. English only.
   Layers: picture elements (pieces of poster art / stills) → optional chibi cast → title (the film's original logo,
   or steel text) → one label line. A type changes only the label, the accent colour, the tab and the kind of element:
     Movie Recap          label "FULL MOVIE RECAP · year", green, poster pieces
     Movie Recap, cartoon the same + chibi cast, yellow accent, CARTOON tab
   portrait = 1080×1920 Short/Reel cover (key content inside the centre 1080×1350), wide = 1920×1080 YouTube thumbnail. */

const LOOKS: Record<string, Look> = { ...CAST, ...IW_CAST, ...EG_CAST, ...LOKI_CAST, lokiGod: LOKI_GOD, ob: OB, timely: TIMELY, b15: B15, sylvieMcd: SYLVIE_MCD, shangChi: SHANG_CHI, wenwu: WENWU, xialing: XIALING, katy: KATY, tom: TOM, tobey: TOBEY, andrew: ANDREW, ock: DOC_OCK, goblin: GOBLIN, strangeN: STRANGE_N, america: AMERICA, scarlet: SCARLET, strangeEye: STRANGE_EYE, wongM: WONG_M, yelena: YELENA, buckyTB: BUCKY_TB, redGuardian: RED_GUARDIAN, ghostTB: GHOST_TB, walkerTB: WALKER, sentry: SENTRY, valentina: VALENTINA, voidTB: VOID_TB, shuriBP: SHURI_BP, shuriWF: SHURI_WF, namorWF: NAMOR_WF, okoyeWF: OKOYE_WF, riri: RIRI, talokan: TALOKAN, wadeDW: WADE_DW, loganDW: LOGAN_DW, cassDW: CASS_DW, peterDW: PETER_DW, lauraDW: TEAM_DW.LAURA };
const HELD = { shield, hammer, repulsor, stormbreaker, brokenShield, gauntlet: gauntlet(6, 0.6), nanoGauntlet: nanoGauntlet(6, 1), dagger, pruneStick: pruneStick(1), spatula, rings: ringsOn(1), katyBow, ropeDart, rune: runeHand, hex: hexHand, star: starHand, gunTB: gunHeld, knifeTB: knifeHeld, usShield: shieldHeldW, spearWF: spearHeld, boneDW } as const;
const ACCENT = { green: DD.glow, yellow: "#F7C21B", red: DD.alertGlow, steel: DD.white } as const;
const INK = "#1E1B28";
const AT = -10; // kit parts animate in from `at`; a still is frame 0, so start them long before

export type ThumbActor = { who: string; x: number; y?: number; s?: number; pose?: PoseName; eyes?: Eyes; mouth?: Mouth; flip?: boolean; hold?: keyof typeof HELD; holdL?: keyof typeof HELD; /** a "HELLO my name is" sticker over the head (plain name-tag casts) */ name?: string };
export type DoomThumbProps = {
  accent?: keyof typeof ACCENT;
  /** the big type word under the title: says what the video is, e.g. "MOVIE RECAP" */
  kind?: string;
  /** the small line at the bottom of the block, e.g. "EP 01   ·   2000" */
  label: string;
  /** label font size (default 40); bigger when the label carries key info, e.g. the season */
  labelPx?: number;
  /** small slanted tab, e.g. "CARTOON" */
  tab?: string;
  /** text title, used when the film has no logo file */
  title: string;
  logo?: string;
  /** logo width / height, how wide to draw it (px), and an optional CSS filter ("invert(1)" turns a black logo white) */
  logoAr?: number;
  logoW?: number;
  logoFilter?: string;
  /** a text line under the logo in steel letters, e.g. "X-MEN UNITED" under the X2 mark */
  logoSub?: string;
  /** dark fade at the very top, behind the series logo, for covers whose poster runs from the top edge */
  topFade?: boolean;
  elements?: ThumbElement[];
  cast?: ThumbActor[];
};

/** The chibi cast, staged in a 960×600 box, each with a thin light rim so the ink outline reads on the dark field. */
const Toon: React.FC<{ x: number; y: number; w: number; h: number; cast: ThumbActor[]; glow: string }> = ({ x, y, w, h, cast, glow }) => {
  const k = Math.min(w / 960, h / 600) * 0.85;
  const ox = (w - 960 * k) / 2, oy = h - 600 * k;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <div style={{ position: "absolute", left: "10%", right: "10%", top: "18%", bottom: "-4%", background: `radial-gradient(closest-side, ${glow}55, ${glow}00)` }} />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 0 2px rgba(255,255,255,0.9)) drop-shadow(0 0 2px rgba(255,255,255,0.9)) drop-shadow(0 18px 22px rgba(0,0,0,0.7))" }}>
        {cast.map((a, i) => {
          const look = LOOKS[a.who];
          if (!look) throw new Error(`thumbnail cast: unknown character "${a.who}"`);
          const s = (a.s ?? 1) * (look.scale ?? 1) * k;
          return (
            <g key={i} transform={`translate(${ox + a.x * k} ${oy + (a.y ?? 570) * k}) scale(${a.flip ? -s : s} ${s})`}>
              <Puppet look={look} pose={a.pose ?? "stand"} eyes={a.eyes} mouth={a.mouth} t={1} seed={0} idle={0} holdR={a.hold ? HELD[a.hold] : undefined} holdL={a.holdL ? HELD[a.holdL] : undefined} />
              {a.name && (
                <g transform={`scale(${a.flip ? -1 : 1} 1) translate(0 -322) rotate(-4)`}>
                  <rect x={-18 - a.name.length * 10} y={-74} width={36 + a.name.length * 20} height={74} rx={9} fill="#fff" stroke={INK} strokeWidth={4} />
                  <rect x={-16 - a.name.length * 10} y={-72} width={32 + a.name.length * 20} height={20} rx={6} fill={look.body} />
                  <text x={0} y={-57} textAnchor="middle" fontFamily="Bebas Neue" fontSize={14} letterSpacing={1.5} fill="#fff">HELLO my name is</text>
                  <text x={0} y={-10} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={INK}>{a.name}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const DoomThumb: React.FC<DoomThumbProps> = ({ accent = "green", label, labelPx = 40, tab, title, logo, logoAr = 4, logoW, logoFilter, logoSub, kind, topFade, elements = [], cast = [] }) => {
  const { width: W, height: H } = useVideoConfig();
  const wide = W > H;
  const hex = ACCENT[accent];
  const tx = wide ? 500 : 540;
  const lw = logoW ?? (wide ? 780 : 900);
  const lh = lw / logoAr;
  const labelSize = labelPx;
  const subSize = logoSub ? (wide ? 84 : 96) : 0;
  const kindSize = kind ? Math.min(wide ? 150 : 190, Math.floor(1010 / (0.43 * kind.length))) : 0;
  const below = (logoSub ? subSize + 4 : 0) + (kind ? kindSize - 6 : 0); // what stacks between the logo and the small label
  // portrait: label sits at the safe-zone bottom and the title stacks above it; wide: the block is centred on the left half
  const logoY = wide ? 430 - (lh + below) / 2 : 1400 - 62 - lh - below;
  const labelY = wide ? logoY + lh + below + 78 : 1400;
  const lockY = wide ? 70 : 250;
  const castBox = wide ? { x: 1000, y: 200, w: 840, h: 640 } : { x: 60, y: 370, w: 960, h: logoY - 380 };

  return (
    <AbsoluteFill style={{ background: DD.void }}>
      <DoomBg mood="calm" tone={accent === "red" ? "alert" : "green"} seed={cast.length ? 4 : 2} />
      {elements.map((e, i) => (
        <Element key={i} e={e} />
      ))}
      {topFade && <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 470, background: "linear-gradient(180deg, rgba(4,6,5,0.92) 0%, rgba(4,6,5,0.8) 45%, rgba(4,6,5,0) 100%)" }} />}
      {cast.length > 0 && <Toon {...castBox} cast={cast} glow={hex} />}
      {/* darkness behind the title block so the logo and label read at phone size */}
      {wide ? (
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 1150, background: "linear-gradient(90deg, rgba(4,6,5,0.92) 0%, rgba(4,6,5,0.8) 62%, rgba(4,6,5,0) 100%)" }} />
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: logoY - 130, height: 1480 - logoY + 220, background: "linear-gradient(180deg, rgba(4,6,5,0) 0%, rgba(4,6,5,0.86) 26%, rgba(4,6,5,0.86) 76%, rgba(4,6,5,0) 100%)" }} />
      )}
      <div style={{ position: "absolute", left: tx - lw * 0.75, top: logoY + lh / 2 - Math.max(lh, 160) * 1.5, width: lw * 1.5, height: Math.max(lh, 160) * 3, background: `radial-gradient(closest-side, ${hex}40, ${hex}00)` }} />

      <DoomLockup x={tx} y={lockY} size={wide ? 76 : 78} at={AT} />
      {tab && (
        <div style={{ position: "absolute", left: wide ? 1560 : 760, top: wide ? 130 : 430, transform: "rotate(5deg) skewX(-10deg)", background: hex, color: INK, fontFamily: ddFonts.display, fontSize: 48, letterSpacing: "0.14em", lineHeight: 1, padding: "14px 24px 8px", border: `4px solid ${INK}`, boxShadow: "6px 8px 0 rgba(0,0,0,0.55)", zIndex: 6 }}>{tab}</div>
      )}

      {logo ? (
        <div style={{ position: "absolute", left: tx - lw / 2, top: logoY, width: lw, height: lh, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.85)) drop-shadow(0 0 30px rgba(0,0,0,0.6))", zIndex: 5 }}>
          <Img src={staticFile(logo)} style={{ width: lw, height: lh, filter: logoFilter }} />
        </div>
      ) : (
        <SteelTitle text={title} x={tx} y={logoY} size={Math.min(lh * 1.5, Math.floor(lw / (0.43 * title.length)))} at={AT} slam={false} tone={accent === "red" ? "alert" : accent === "green" ? "green" : "steel"} />
      )}

      {logoSub && (
        <div style={{ position: "absolute", left: tx - 520, width: 1040, top: logoY + lh + 4, textAlign: "center", fontFamily: ddFonts.display, fontSize: subSize, lineHeight: 1, letterSpacing: "0.2em", textIndent: "0.2em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.9))", zIndex: 5 }}>{logoSub}</div>
      )}
      {/* the big type word: what the video is */}
      {kind && (
        <div style={{ position: "absolute", left: tx - 540, width: 1080, top: labelY - 44 - kindSize, textAlign: "center", fontFamily: ddFonts.display, fontSize: kindSize, lineHeight: 1, letterSpacing: "0.05em", textIndent: "0.05em", color: hex, whiteSpace: "pre", textShadow: `0 0 34px ${hex}66, 0 6px 0 rgba(0,0,0,0.85), 0 10px 26px rgba(0,0,0,0.9)`, zIndex: 5 }}>{kind}</div>
      )}

      {/* label line between two hairlines */}
      <div style={{ position: "absolute", left: tx - 520, width: 1040, top: labelY - labelSize * 0.6, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, zIndex: 5 }}>
        <div style={{ flex: 1, height: 2, background: `linear-gradient(270deg, ${hex}, ${hex}00)` }} />
        <div style={{ fontFamily: ddFonts.display, fontSize: labelSize, letterSpacing: "0.26em", marginRight: "-0.26em", lineHeight: 1.2, color: hex, whiteSpace: "pre", textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>{label}</div>
        <div style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${hex}, ${hex}00)` }} />
      </div>

      {/* presenter + channel, small */}
      <Img src={staticFile("doomsday/thanks/danish-doom.png")} style={{ position: "absolute", left: wide ? 280 : 320, top: wide ? 880 : 1630, height: wide ? 215 : 290, filter: "drop-shadow(0 10px 24px rgba(0,0,0,0.9))", zIndex: 6 }} />
      <Brand x={wide ? 430 : 520} y={wide ? 940 : 1670} h={wide ? 84 : 90} />
      <Finish />
    </AbsoluteFill>
  );
};
