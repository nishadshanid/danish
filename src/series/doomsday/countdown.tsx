import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import "../../fonts";

/* Doomsday 10-day character countdown, v2 (user's reference out/stories/countdown/reference.png, 6 Dec 2026).
   CLEAN look: black field with green corner glows, the character cut out and fading into the dark, one huge flat green
   number laid over them, thin "DAYS TO GO", the official film logo, the green channel logo. Nothing else.
   The only thing that changes from day to day (apart from character + number) is a digital GLITCH that grows as Doomsday
   gets closer: hairline on day 10 … total breakdown on day 1, where Doom himself stays clean and stands out.
   Two sizes from one layout: Story 1080×1920, post 3:4 1080×1440.
   Render: node scripts/doomsday/render-countdown.mjs [days…] */

export type CutPlace = { x: number; y: number; h: number };
export type DdCountdownProps = {
  days: number;
  /** transparent character PNG (public/) */
  cut: string;
  /** placement of the cut-out (left, top, height in px) for each size */
  story: CutPlace;
  post: CutPlace;
  /** where the cut-out starts and ends fading to black (fraction of its height) */
  fade?: [number, number];
  total?: number;
  /** face centre as a fraction of the cut-out height: glitch slices keep off the face */
  faceY?: number;
};

const NUM_GREEN = "rgb(28,150,86)";
const FONT = "'Montserrat', 'Noto Sans', sans-serif";
const GLOWS = "radial-gradient(60% 40% at 105% -5%, rgba(28,110,52,0.95), rgba(14,60,30,0.4) 45%, transparent 75%), radial-gradient(55% 35% at -8% 102%, rgba(28,110,52,0.9), rgba(14,60,30,0.35) 45%, transparent 75%)";

/** deterministic random in [0,1) from a seed */
const rnd = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Layout = { numTop: number; numSize: number; goY: number; goSize: number; logoTop: number; logoW: number; chTop: number; chW: number };
const LAYOUT: Record<"story" | "post", Layout> = {
  story: { numTop: 196, numSize: 880, goY: 990, goSize: 66, logoTop: 1210, logoW: 820, chTop: 1660, chW: 280 },
  post: { numTop: 40, numSize: 700, goY: 680, goSize: 56, logoTop: 800, logoW: 700, chTop: 1215, chW: 230 },
};

/** the character cut-out with its soft fade into black */
const Character: React.FC<{ src: string; p: CutPlace; fade: [number, number]; glow?: boolean }> = ({ src, p, fade, glow }) => {
  // fade out at the bottom AND at both side edges, so a cut-out never shows a hard crop line
  const mask = `linear-gradient(180deg, #000 ${fade[0] * 100}%, transparent ${fade[1] * 100}%), linear-gradient(90deg, transparent 0%, #000 6%, #000 80%, transparent 99%)`;
  return (
    <Img
      src={staticFile(src)}
      style={{ position: "absolute", left: p.x, top: p.y, height: p.h, WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: "source-in", maskComposite: "intersect", filter: glow ? "drop-shadow(0 0 22px rgba(73,209,139,0.55)) drop-shadow(0 0 60px rgba(31,122,77,0.5))" : "brightness(0.82) saturate(0.85)" }}
    />
  );
};

/** the number and DAYS TO GO */
const Numbers: React.FC<{ days: number; L: Layout; W: number; only?: "num" }> = ({ days, L, W, only }) => (
  <>
    <div style={{ position: "absolute", left: days === 1 ? W * 0.24 : 0, width: W, top: L.numTop, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: L.numSize, lineHeight: 1, letterSpacing: "-0.04em", color: NUM_GREEN, opacity: 0.8 }}>{days}</div>
    {!only && <div style={{ position: "absolute", left: 0, width: W, top: L.goY, textAlign: "center", fontFamily: FONT, fontWeight: 300, fontSize: L.goSize, letterSpacing: "0.32em", textIndent: "0.32em", color: "#FFFFFF" }}>{days === 1 ? "DAY TO GO" : "DAYS TO GO"}</div>}
  </>
);

/** everything that can glitch: character, number, DAYS TO GO, film logo */
const Content: React.FC<{ props: DdCountdownProps; L: Layout; place: CutPlace; W: number; hideChar?: boolean }> = ({ props, L, place, W, hideChar }) => (
  <>
    {!hideChar && <Character src={props.cut} p={place} fade={props.fade ?? [0.45, 0.8]} />}
    <Numbers days={props.days} L={L} W={W} />
    <Img src={staticFile("doomsday/src/doomsday/logo.png")} style={{ position: "absolute", left: (W - L.logoW) / 2, top: L.logoTop, width: L.logoW }} />
  </>
);

export const DdCountdownPoster: React.FC<DdCountdownProps> = (props) => {
  const { width: W, height: H } = useVideoConfig();
  const kind = H > 1600 ? "story" : "post";
  const L = LAYOUT[kind];
  const place = props[kind];
  const total = props.total ?? 10;
  const g = Math.max(0, Math.min(1, (total - props.days) / (total - 1))); // 0 on day 10 … 1 on day 1
  const last = props.days === 1;
  const seed = props.days * 17 + (kind === "post" ? 5 : 0);
  const content = () => <Content props={props} L={L} place={place} W={W} hideChar={last} />;

  // glitch recipe from g. The face band (faceY = face centre as a fraction of the cut-out's height) is kept free of
  // slices and blocks, so the character stays recognisable while everything round them breaks up.
  const fc = props.faceY == null ? null : place.y + props.faceY * place.h;
  const band: [number, number] = fc == null ? [-1, -1] : [fc - place.h * 0.065, fc + place.h * 0.06];
  const clear = (y: number, h: number) => (y + h < band[0] || y > band[1] ? y : band[1] + 6 + (y % 60));
  const nSlices = Math.round(3 + g * g * 22);
  const slices = new Array(nSlices).fill(0).map((_, i) => {
    const h = 3 + rnd(seed, i + 50) * (5 + g * 70);
    return { y: clear(rnd(seed, i) * H, h), h,
    dx: (rnd(seed, i + 100) < 0.5 ? -1 : 1) * (8 + rnd(seed, i + 150) * 8 + g * 60) };
  });
  const nBlocks = Math.round(g * g * 12);
  const blocks = new Array(nBlocks).fill(0).map((_, i) => ({
    x: rnd(seed, i + 200) * W * 0.8,
    y: clear(rnd(seed, i + 250) * H, 104),
    w: 80 + rnd(seed, i + 300) * 360,
    h: 14 + rnd(seed, i + 350) * 90,
    dx: (rnd(seed, i + 400) - 0.5) * 120,
    dy: (rnd(seed, i + 450) - 0.5) * 30,
  }));
  const split = 1.5 + g * 11; // RGB split px
  const splitA = 0.22 + g * 0.45;
  const nBars = Math.round(1 + g * 9);

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: GLOWS }} />

      {/* RGB split: red copy one way, cyan the other */}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-split}px)`, opacity: splitA, mixBlendMode: "screen", filter: "grayscale(1) brightness(0.9) sepia(1) saturate(8) hue-rotate(-50deg)" }}>{content()}</div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${split}px)`, opacity: splitA, mixBlendMode: "screen", filter: "grayscale(1) brightness(0.9) sepia(1) saturate(8) hue-rotate(140deg)" }}>{content()}</div>

      {/* the clean layer */}
      {content()}

      {/* sliced, shifted copies */}
      {slices.map((s, i) => (
        <div key={`s${i}`} style={{ position: "absolute", inset: 0, clipPath: `inset(${s.y}px 0 ${Math.max(0, H - s.y - s.h)}px 0)`, transform: `translateX(${s.dx}px)`, background: "#000" }}>
          <AbsoluteFill style={{ background: GLOWS }} />
          {content()}
        </div>
      ))}
      {/* displaced blocks */}
      {blocks.map((b, i) => (
        <div key={`b${i}`} style={{ position: "absolute", inset: 0, clipPath: `inset(${b.y}px ${Math.max(0, W - b.x - b.w)}px ${Math.max(0, H - b.y - b.h)}px ${b.x}px)`, transform: `translate(${b.dx}px, ${b.dy}px)`, filter: i % 3 === 0 ? "hue-rotate(90deg) saturate(2)" : undefined }}>
          {content()}
        </div>
      ))}

      {/* thin streaks / data bars */}
      {new Array(nBars).fill(0).map((_, i) => {
        const y = rnd(seed, i + 600) * H;
        const w = (0.15 + rnd(seed, i + 650) * (0.3 + g * 0.6)) * W;
        const x = rnd(seed, i + 700) * (W - w);
        return <div key={`l${i}`} style={{ position: "absolute", left: x, top: y, width: w, height: 1 + Math.round(rnd(seed, i + 750) * (1 + g * 6)), background: i % 2 === 0 ? "rgba(73,209,139,0.75)" : "rgba(255,255,255,0.6)", opacity: 0.3 + g * 0.55 }} />;
      })}

      {/* scanlines + grain grow with g */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px)", opacity: 0.2 + g * 0.8 }} />
      {g > 0.05 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: g * 0.22, mixBlendMode: "screen" }}>
          <filter id="cd-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={W} height={H} filter="url(#cd-grain)" />
        </svg>
      )}

      {/* day 1: Doom stands clean and lit above the breakdown */}
      {last && <Character src={props.cut} p={place} fade={props.fade ?? [0.45, 0.8]} glow />}
      {/* …and the number stays on top of him, still split and torn */}
      {last && (
        <>
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${-split * 0.6}px)`, opacity: 0.55, mixBlendMode: "screen", filter: "grayscale(1) sepia(1) saturate(8) hue-rotate(-50deg)" }}><Numbers days={1} L={L} W={W} only="num" /></div>
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${split * 0.6}px)`, opacity: 0.55, mixBlendMode: "screen", filter: "grayscale(1) sepia(1) saturate(8) hue-rotate(140deg)" }}><Numbers days={1} L={L} W={W} only="num" /></div>
          <Numbers days={1} L={L} W={W} />
          {/* film logo also stays in front of him, torn */}
          {[-split, split, 0].map((o, i) => (
            <Img key={`lg${i}`} src={staticFile("doomsday/src/doomsday/logo.png")} style={{ position: "absolute", left: (W - L.logoW) / 2 + o, top: L.logoTop, width: L.logoW, opacity: o === 0 ? 1 : 0.5, mixBlendMode: o === 0 ? undefined : "screen", filter: o < 0 ? "grayscale(1) sepia(1) saturate(8) hue-rotate(-50deg)" : o > 0 ? "grayscale(1) sepia(1) saturate(8) hue-rotate(140deg)" : undefined }} />
          ))}
          {slices.filter((sl) => sl.y > L.logoTop - 20 && sl.y < L.logoTop + L.logoW * 0.4).map((sl, i) => (
            <div key={`ls${i}`} style={{ position: "absolute", inset: 0, clipPath: `inset(${sl.y}px 0 ${Math.max(0, H - sl.y - sl.h)}px 0)`, transform: `translateX(${sl.dx}px)` }}>
              <Img src={staticFile("doomsday/src/doomsday/logo.png")} style={{ position: "absolute", left: (W - L.logoW) / 2, top: L.logoTop, width: L.logoW }} />
            </div>
          ))}
          {slices.slice(0, 8).map((sl, i) => (
            <div key={`n${i}`} style={{ position: "absolute", inset: 0, clipPath: `inset(${sl.y}px 0 ${Math.max(0, H - sl.y - sl.h * 0.6)}px 0)`, transform: `translateX(${sl.dx * 0.7}px)` }}><Numbers days={1} L={L} W={W} only="num" /></div>
          ))}
        </>
      )}

      {/* channel logo (never glitched) */}
      <Img src={staticFile("doomsday/countdown/channel-logo-green.png")} style={{ position: "absolute", left: (W - L.chW) / 2, top: L.chTop, width: L.chW }} />
    </AbsoluteFill>
  );
};

/* Glitch OVERLAY for Canva (user, 6 Dec 2026): the same day-by-day ramp, but drawn on TRANSPARENCY so it can sit on top
   of any picture. Canva can't shift the pixels underneath and has no blend modes, so every mark carries its own colour:
   scanlines, data bars, RGB tear blocks (red/cyan pairs), speckle noise and, from level 7, dark torn bands.
   level 1 = faint … 10 = total. Render: node scripts/doomsday/render-glitch-overlays.mjs */
export type DdGlitchProps = { level: number };
export const DdGlitchOverlay: React.FC<DdGlitchProps> = ({ level }) => {
  const { width: W, height: H } = useVideoConfig();
  const g = Math.max(0, Math.min(1, (level - 1) / 9));
  const seed = level * 31 + (H > 1600 ? 0 : 7);
  const mid: [number, number] = [H * 0.35, H * 0.65]; // the middle stays lighter so a number / face still reads
  const avoidMid = (y: number, h: number) => (y + h < mid[0] || y > mid[1] ? y : rnd(seed, y) < 0.5 ? mid[0] - h - rnd(seed, h) * 120 : mid[1] + rnd(seed, h) * 120);
  const nBars = Math.round(1 + g * 15);
  const nPairs = Math.round(1 + g * 15);
  const nTorn = level >= 7 ? Math.round(2 + (g - 0.6) * 18) : 0;
  const split = 3 + g * 14;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* scanlines */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.55) 0 1px, transparent 1px 3px, rgba(255,255,255,0.10) 3px 4px, transparent 4px 5px)", opacity: 0.18 + g * 0.6 }} />
      {/* RGB tear blocks: a red and a cyan copy of each block, offset like a channel split */}
      {new Array(nPairs).fill(0).map((_, i) => {
        const w = 60 + rnd(seed, i + 300) * (140 + g * 520);
        const h = 6 + rnd(seed, i + 350) * (10 + g * 70);
        const x = rnd(seed, i + 200) * (W - w * 0.5) - w * 0.25;
        const y = rnd(seed, i + 250) * H;
        const a = 0.14 + rnd(seed, i + 400) * (0.12 + g * 0.22);
        return (
          <React.Fragment key={`p${i}`}>
            <div style={{ position: "absolute", left: x - split, top: y, width: w, height: h, background: `rgba(255,40,70,${a})` }} />
            <div style={{ position: "absolute", left: x + split, top: y + (i % 2 ? 2 : -2), width: w, height: h, background: `rgba(40,230,255,${a})` }} />
            {i % 3 === 0 && <div style={{ position: "absolute", left: x + w * 0.3, top: y + h * 0.3, width: w * 0.4, height: Math.max(2, h * 0.3), background: `rgba(73,209,139,${a + 0.15})` }} />}
          </React.Fragment>
        );
      })}
      {/* dark torn bands (heavy levels): read as the picture being cut */}
      {new Array(nTorn).fill(0).map((_, i) => {
        const h = 8 + rnd(seed, i + 500) * (20 + g * 50);
        const y = avoidMid(rnd(seed, i + 520) * H, h);
        const x = rnd(seed, i + 540) < 0.5 ? 0 : rnd(seed, i + 560) * W * 0.4;
        const w = W - x - (rnd(seed, i + 580) < 0.5 ? 0 : rnd(seed, i + 600) * W * 0.3);
        return (
          <div key={`t${i}`} style={{ position: "absolute", left: x, top: y, width: w, height: h, background: `rgba(0,0,0,${0.6 + rnd(seed, i + 620) * 0.25})`, borderTop: `2px solid rgba(${i % 2 ? "73,209,139" : "255,255,255"},0.7)`, borderBottom: i % 3 === 0 ? "1px solid rgba(255,40,70,0.6)" : undefined }} />
        );
      })}
      {/* thin streaks / data bars */}
      {new Array(nBars).fill(0).map((_, i) => {
        const w = (0.12 + rnd(seed, i + 650) * (0.3 + g * 0.6)) * W;
        const x = rnd(seed, i + 700) * (W - w);
        const y = rnd(seed, i + 600) * H;
        return <div key={`l${i}`} style={{ position: "absolute", left: x, top: y, width: w, height: 1 + Math.round(rnd(seed, i + 750) * (1 + g * 5)), background: i % 2 === 0 ? "rgba(73,209,139,0.85)" : "rgba(255,255,255,0.7)", opacity: 0.35 + g * 0.55 }} />;
      })}
      {/* speckle noise: bright green/white dots on transparency (alpha from the noise, threshold drops as level rises) */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <filter id="gl-speck" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} result="n" />
          <feColorMatrix in="n" type="matrix" values={`0 0 0 0 0.75  0 0 0 0 1  0 0 0 0 0.85  40 0 0 0 ${-(30 - g * 4)}`} />
        </filter>
        <rect width={W} height={H} filter="url(#gl-speck)" opacity={0.35 + g * 0.55} />
      </svg>
    </AbsoluteFill>
  );
};
