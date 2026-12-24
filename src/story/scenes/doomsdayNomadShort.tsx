import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, io, seg, Sfx, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* Avengers: Doomsday ending explained, P1: who is Nomad? (dd-ending-nomad Short, 1080×1920, 2026-12-17).
   Drawn pieces ddFull shows through the prop `nomad` (all times shot-relative):
     warn   : (over footage) a red SPOILER WARNING tape slaps across at aAt
     skip   : "HAVEN'T SEEN THE MOVIE?" + a SKIP button; 3-2-1 ticks at times[], the button is pressed at aAt
     who    : (over footage) a big "?" pops at aAt, chip "THE STEVE ROGERS IN THE ENDING" at bAt
     stamp  : a dark shield; the letters N-O-M-A-D stamp in at times[] (the one deep hit is the build's)
     cover  : the comic cover (media) slides in; a 1970s tab at aAt; a TRUST bar drains from bAt
     swap   : a CAPTAIN AMERICA name plate; struck out at aAt, flips to NOMAD at bAt
     dict   : a dictionary card: no·mad — "the man without a country" (aAt), Malayalam line (bAt)
     pit    : a fighting pit seen from above, a lone fighter in the ring; HE KNOWS THE TRUTH at aAt
     versus : Doom (media) vs Steve (media2); a spark line grows between them at aAt, RESISTANCE? at bAt
     wait   : (over footage) SECRET WARS · 2027 card with an hourglass at aAt
     next   : a PART 2 card slides in at aAt with a locked NEXT EXPLANATION tile (bAt)
   Board area: y 400–1180, text inside x 60–920 (safe zones). */

const G = RGB.glow;
const RED = "255,74,74";
const GOLD = "255,196,90";
const CX = 540;

export type Nomad = {
  mode: "warn" | "skip" | "who" | "stamp" | "cover" | "swap" | "dict" | "pit" | "versus" | "wait" | "next";
  at?: number; until?: number;
  aAt?: number; bAt?: number; cAt?: number;
  times?: number[];
  media?: string; media2?: string; // stills under public/doomsday/
};

const Void: React.FC<{ c?: string }> = ({ c = G }) => (
  <AbsoluteFill style={{ background: `radial-gradient(85% 55% at 50% 42%, rgba(${c},0.15), rgba(4,6,5,0.98) 72%)` }} />
);
const Chip: React.FC<{ text: string; x: number; y: number; at: number; c?: string; size?: number }> = ({ text, x, y, at, c = G, size = 44 }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.3));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${1.4 - 0.4 * p})`, opacity: p, fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.12em", lineHeight: 1, color: DD.void, background: `rgb(${c})`, padding: "10px 20px 4px", boxShadow: `0 0 30px rgba(${c},0.6)`, whiteSpace: "nowrap" }}>{text}</div>;
};
const Big: React.FC<{ text: string; y: number; at: number; size?: number; c?: string; color?: string }> = ({ text, y, at, size = 96, c = G, color = DD.white }) => {
  const t = useT();
  if (t < at - 0.02) return null;
  const p = expo(seg(t, at, at + 0.4));
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: y, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.35 - 0.35 * p})` }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.07em", color, textShadow: `0 0 34px rgba(${c},0.85), 0 5px 0 rgba(0,0,0,0.7)` }}>{text}</span>
    </div>
  );
};
const Still: React.FC<{ src: string; style: React.CSSProperties; filter?: string }> = ({ src, style, filter }) => (
  <div style={{ position: "absolute", overflow: "hidden", ...style }}>
    <Img src={staticFile(`doomsday/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter }} />
  </div>
);

// ─── spoiler tape (over footage) ─────────────────────────────────────────
const Warn: React.FC<Nomad> = ({ aAt = 0.5 }) => {
  const t = useT();
  const k = expo(seg(t, aAt, aAt + 0.28));
  const dim = eo(seg(t, 0, 0.4));
  const word = "SPOILER WARNING  ⚠  SPOILER WARNING  ⚠  SPOILER WARNING  ⚠  ";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(4,6,5,0.35)", opacity: dim }} />
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: -200, width: 1480, top: 700 + i * 190, height: 116, transform: `rotate(${i ? 7 : -8}deg) translateX(${(1 - k) * (i ? 1500 : -1500) + (i ? -1 : 1) * t * 30}px)`,
          background: i ? `rgb(${GOLD})` : `rgb(${RED})`, boxShadow: "0 14px 40px rgba(0,0,0,0.7)", display: "flex", alignItems: "center", overflow: "hidden", whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.1em", color: DD.void, lineHeight: 1, paddingTop: 8 }}>{word + word}</span>
        </div>
      ))}
      <Sfx at={aAt - 0.03} src={DSFX.slashA} vol={0.5} />
      <Sfx at={aAt + 0.12} src={DSFX.slashB} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── skip button + countdown ─────────────────────────────────────────────
const Skip: React.FC<Nomad> = ({ times = [0.4, 0.9, 1.4], aAt = 1.9 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.4));
  const n = times.filter((a) => t >= a).length;
  const pressed = t >= aAt;
  const press = pressed && t < aAt + 0.15 ? 0.92 : 1;
  return (
    <AbsoluteFill>
      <Void c={RED} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", opacity: p, fontFamily: ddFonts.display, fontSize: 76, letterSpacing: "0.1em", color: DD.white, lineHeight: 1 }}>HAVEN'T SEEN THE MOVIE?</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", opacity: p, fontFamily: ddFonts.ml, fontSize: 50, color: `rgb(${RED})` }}>സിനിമ കാണാത്തവർ</div>
      {n > 0 && !pressed && (
        <div key={n} style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center", fontFamily: ddFonts.display, fontSize: 220, lineHeight: 1, color: `rgb(${RED})`, textShadow: `0 0 50px rgba(${RED},0.7)`,
          transform: `scale(${1.4 - 0.4 * expo(seg(t, times[n - 1], times[n - 1] + 0.25))})` }}>{4 - n}</div>
      )}
      <div style={{ position: "absolute", left: CX - 300, top: 880, width: 600, height: 170, borderRadius: 85, background: pressed ? `rgb(${RED})` : "rgba(20,8,8,0.9)", border: `6px solid rgb(${RED})`, opacity: p,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 26, transform: `scale(${press * (1 + (pressed ? 0 : 0.03 * Math.sin(t * 7)))})`, boxShadow: `0 0 ${pressed ? 80 : 40}px rgba(${RED},0.6)` }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: 110, letterSpacing: "0.12em", color: pressed ? DD.void : DD.white, lineHeight: 1, paddingTop: 12 }}>SKIP</span>
        <span style={{ fontSize: 80, color: pressed ? DD.void : `rgb(${RED})`, lineHeight: 1 }}>⏭</span>
      </div>
      {times.map((a, i) => <Sfx key={i} at={a} src={[DSFX.clockTick, DSFX.clockTock, DSFX.clockTick][i % 3]} vol={0.45} />)}
      <Sfx at={aAt} src={DSFX.click} vol={0.5} />
    </AbsoluteFill>
  );
};

// ─── who is this Steve? (over footage) ───────────────────────────────────
const Who: React.FC<Nomad> = ({ aAt = 0.6, bAt = 1.4 }) => {
  const t = useT();
  const k = expo(seg(t, aAt, aAt + 0.35));
  const wob = Math.sin(t * 3) * 4;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,5,0) 40%, rgba(4,6,5,0.75) 80%)" }} />
      {t >= aAt && (
        <div style={{ position: "absolute", left: 640, top: 380, fontFamily: ddFonts.display, fontSize: 380, lineHeight: 1, color: DD.glow, opacity: k, transform: `scale(${1.6 - 0.6 * k}) rotate(${12 + wob}deg)`, textShadow: `0 0 60px rgba(${G},0.9), 0 10px 0 rgba(0,0,0,0.6)` }}>?</div>
      )}
      <Chip text="THE STEVE ROGERS IN THE ENDING" x={CX} y={1080} at={bAt} size={50} />
      <Sfx at={aAt} src={DSFX.stingA} vol={0.42} />
      <Sfx at={bAt} src={DSFX.tickB} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── NOMAD letters over a dark shield ────────────────────────────────────
const Shield: React.FC<{ size: number; o?: number }> = ({ size, o = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ opacity: o }}>
    {[96, 76, 56].map((r, i) => <circle key={i} cx={100} cy={100} r={r} fill={i % 2 ? "#1B2421" : "#232D29"} stroke={`rgba(${RGB.steel},0.35)`} strokeWidth={1.5} />)}
    <circle cx={100} cy={100} r={36} fill="#151C19" stroke={`rgba(${RGB.steel},0.35)`} strokeWidth={1.5} />
    <polygon points="100,72 108,93 131,93 113,106 120,128 100,115 80,128 87,106 69,93 92,93" fill="#2E3A35" />
  </svg>
);
const Stamp: React.FC<Nomad> = ({ times = [0.3, 0.5, 0.7, 0.9, 1.1] }) => {
  const t = useT();
  const s = expo(seg(t, 0, 0.6));
  const L = "NOMAD".split("");
  return (
    <AbsoluteFill>
      <Void />
      <div style={{ position: "absolute", left: CX - 380, top: 400, transform: `scale(${0.9 + 0.1 * s}) rotate(${t * 4}deg)` }}><Shield size={760} o={0.75 * s} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 6 }}>
        {L.map((c, i) => {
          const a = times[i] ?? 0;
          if (t < a) return <span key={i} style={{ width: 170 }} />;
          const k = expo(seg(t, a, a + 0.18));
          return <span key={i} style={{ width: 170, textAlign: "center", fontFamily: ddFonts.display, fontSize: 250, lineHeight: 1, color: DD.white, transform: `scale(${1.8 - 0.8 * k})`, opacity: k, textShadow: `0 0 40px rgba(${G},0.9), 0 8px 0 rgba(0,0,0,0.7)` }}>{c}</span>;
        })}
      </div>
      {times.length >= 5 && <Shock at={times[4] + 0.05} x={CX} y={760} r={700} />}
      {times.slice(0, 4).map((a, i) => <Sfx key={i} at={a} src={[DSFX.hitA, DSFX.hitB, DSFX.hitA, DSFX.hitB][i]} vol={0.3} />)}
    </AbsoluteFill>
  );
};

// ─── the comic cover + trust bar ─────────────────────────────────────────
const Cover: React.FC<Nomad> = ({ media, aAt = 0.6, bAt = 1.6 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.55));
  const tab = expo(seg(t, aAt, aAt + 0.3));
  const drain = io(seg(t, bAt, bAt + 1.8));
  const W = 500, H = 760;
  return (
    <AbsoluteFill>
      <Void c={GOLD} />
      {media && (
        <div style={{ position: "absolute", left: 80, top: 400, width: W, height: H, transform: `translateX(${(1 - p) * -500}px) rotate(${-3 + (1 - p) * -10}deg)`, boxShadow: `0 30px 70px rgba(0,0,0,0.8), 0 0 0 4px rgba(${GOLD},0.6)`, borderRadius: 8, overflow: "hidden" }}>
          <Img src={staticFile(`doomsday/${media}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 620, top: 440, width: 330, opacity: tab, transform: `translateY(${(1 - tab) * 40}px)` }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 150, lineHeight: 0.9, color: `rgb(${GOLD})`, textShadow: `0 0 34px rgba(${GOLD},0.6)` }}>1970s</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.12em", color: DD.white, lineHeight: 1.1, marginTop: 10 }}>CAPTAIN AMERICA<br />#180 · 1974</div>
      </div>
      <div style={{ position: "absolute", left: 620, top: 790, width: 300, opacity: expo(seg(t, bAt - 0.3, bAt)) }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.12em", color: DD.white, lineHeight: 1, marginBottom: 12, display: "flex", justifyContent: "space-between" }}>
          <span>TRUST</span><span style={{ color: drain > 0.7 ? `rgb(${RED})` : DD.glow }}>{Math.round((1 - drain) * 100)}%</span>
        </div>
        <div style={{ height: 40, borderRadius: 20, background: "rgba(4,6,5,0.85)", border: `3px solid rgba(${RGB.steel},0.6)`, overflow: "hidden" }}>
          <div style={{ width: `${(1 - drain) * 100}%`, height: "100%", background: drain > 0.7 ? `rgb(${RED})` : `linear-gradient(90deg, rgb(31,122,77), rgb(${G}))` }} />
        </div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 34, letterSpacing: "0.1em", color: "#9AA5A0", lineHeight: 1.15, marginTop: 14 }}>IN POWER &<br />THE GOVERNMENT</div>
      </div>
      <Sfx at={0.05} src={DSFX.whooshB} vol={0.3} />
      <Sfx at={aAt} src={DSFX.tickA} vol={0.35} />
      <Sfx at={bAt} src={DSFX.fall} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── name plate swap ─────────────────────────────────────────────────────
const Swap: React.FC<Nomad> = ({ aAt = 0.8, bAt = 1.8 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.45));
  const strike = eo(seg(t, aAt, aAt + 0.3));
  const flip = io(seg(t, bAt, bAt + 0.5));
  const front = flip < 0.5;
  const ry = flip * 180;
  return (
    <AbsoluteFill>
      <Void c={front ? RGB.steel : G} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: ddFonts.display, fontSize: 52, letterSpacing: "0.24em", color: "#9AA5A0", opacity: p }}>THE NAME CHANGES</div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 600, height: 300, perspective: 1600, opacity: p }}>
        <div style={{ position: "absolute", inset: 0, transform: `rotateX(${front ? ry : ry - 180}deg)`, borderRadius: 24,
          background: front ? "linear-gradient(180deg, #1E2A3A, #121A24)" : "linear-gradient(180deg, #14231C, #0A120E)",
          border: `5px solid ${front ? "rgba(120,150,200,0.7)" : DD.glow}`, boxShadow: front ? "0 30px 70px rgba(0,0,0,0.7)" : `0 0 70px rgba(${G},0.5), 0 30px 70px rgba(0,0,0,0.7)`,
          display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          {front ? (
            <div style={{ position: "relative" }}>
              <span style={{ fontFamily: ddFonts.display, fontSize: 120, letterSpacing: "0.04em", color: strike > 0.5 ? "#7D8883" : DD.white, lineHeight: 1 }}>CAPTAIN AMERICA</span>
              <div style={{ position: "absolute", left: -10, top: "46%", height: 14, width: `${strike * 104}%`, background: `rgb(${RED})`, borderRadius: 7, boxShadow: `0 0 18px rgba(${RED},0.8)` }} />
            </div>
          ) : (
            <>
              <span style={{ fontFamily: ddFonts.display, fontSize: 190, letterSpacing: "0.14em", color: DD.white, lineHeight: 1, paddingTop: 16, textShadow: `0 0 40px rgba(${G},0.9)` }}>NOMAD</span>
            </>
          )}
        </div>
      </div>
      <Big text="A NEW NAME" y={980} at={bAt + 0.55} size={84} />
      <Sfx at={aAt} src={DSFX.slashA} vol={0.45} />
      <Sfx at={bAt} src={DSFX.whooshC} vol={0.35} />
      <Sfx at={bAt + 0.45} src={DSFX.stingB} vol={0.42} />
    </AbsoluteFill>
  );
};

// ─── dictionary card ─────────────────────────────────────────────────────
const Dict: React.FC<Nomad> = ({ aAt = 0.5, bAt = 1.3 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.45));
  const d = expo(seg(t, aAt, aAt + 0.4));
  const m = expo(seg(t, bAt, bAt + 0.4));
  return (
    <AbsoluteFill>
      <Void />
      <div style={{ position: "absolute", left: 90, width: 900, top: 450 + (1 - p) * 60, height: 640, opacity: p, borderRadius: 18, background: "linear-gradient(180deg, #EDE6D6, #DDD3BE)", boxShadow: "0 40px 80px rgba(0,0,0,0.75)", padding: "60px 70px", boxSizing: "border-box", color: "#1A1714" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
          <span style={{ fontFamily: "Georgia, 'Noto Serif', serif", fontWeight: 700, fontSize: 130, lineHeight: 1 }}>no·mad</span>
          <span style={{ fontFamily: "Georgia, 'Noto Serif', serif", fontStyle: "italic", fontSize: 44, color: "#6B6257" }}>noun</span>
        </div>
        <div style={{ height: 4, background: "#1A1714", opacity: 0.2, margin: "30px 0" }} />
        <div style={{ opacity: d, transform: `translateY(${(1 - d) * 20}px)`, fontFamily: "Georgia, 'Noto Serif', serif", fontSize: 66, lineHeight: 1.15 }}>
          1. <b>the man without a country</b>
        </div>
        <div style={{ opacity: m, transform: `translateY(${(1 - m) * 20}px)`, fontFamily: ddFonts.ml, fontSize: 64, lineHeight: 1.3, marginTop: 34, color: "#1F7A4D", fontWeight: 700 }}>
          രാജ്യം ഇല്ലാത്തവൻ
        </div>
      </div>
      <Sfx at={0.05} src={DSFX.shutter} vol={0.3} />
      <Sfx at={aAt} src={DSFX.tickA} vol={0.35} />
      <Sfx at={bAt} src={DSFX.shimmer} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── fighting pit, from above ────────────────────────────────────────────
const Pit: React.FC<Nomad> = ({ aAt = 2.4 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.6));
  const R = 330, cy = 790;
  const crowd = new Array(48).fill(0).map((_, i) => {
    const a = (i / 48) * Math.PI * 2, rr = R + 70 + (i % 3) * 34;
    return { x: CX + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.62, b: Math.sin(t * 9 + i * 1.7) * 5 };
  });
  const truth = expo(seg(t, aAt, aAt + 0.4));
  const fx = CX + Math.sin(t * 1.3) * 40, fy = cy + Math.cos(t * 1.1) * 18;
  return (
    <AbsoluteFill>
      <Void c={"200,120,70"} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.2em", color: "#C9B9A0", opacity: p }}>THE FIGHTING PITS</div>
      <div style={{ position: "absolute", left: CX - R, top: cy - R * 0.62, width: 2 * R, height: 2 * R * 0.62, borderRadius: "50%", opacity: p,
        background: "radial-gradient(closest-side, #5A4632, #2E241A 80%)", border: "10px solid #1A140E", boxShadow: "inset 0 20px 60px rgba(0,0,0,0.8), 0 0 80px rgba(200,120,70,0.25)" }} />
      {crowd.map((c, i) => <div key={i} style={{ position: "absolute", left: c.x - 14, top: c.y - 14 + c.b, width: 28, height: 28, borderRadius: "50%", background: "#14100C", border: "2px solid rgba(201,185,160,0.25)", opacity: p }} />)}
      {/* the lone fighter */}
      <div style={{ position: "absolute", left: fx - 34, top: fy - 34, width: 68, height: 68, borderRadius: "50%", background: truth > 0 ? DD.glow : "#C9D1CC", boxShadow: truth > 0 ? `0 0 ${40 + 30 * truth}px ${DD.glow}` : "0 0 20px rgba(255,255,255,0.3)", opacity: p }} />
      {truth > 0 && <div style={{ position: "absolute", left: fx - 130 * truth, top: fy - 130 * truth * 0.62, width: 260 * truth, height: 260 * truth * 0.62, borderRadius: "50%", border: `4px solid rgba(${G},${0.8 * (1 - seg(t, aAt, aAt + 1.2))})` }} />}
      <Chip text="HE KNOWS THE TRUTH" x={CX} y={1100} at={aAt} size={64} />
      {[0.3, 0.9, 1.5].map((a, i) => <Sfx key={i} at={a} src={[DSFX.hitA, DSFX.hitB, DSFX.hitA][i]} vol={0.22} />)}
      <Sfx at={aAt} src={DSFX.stingB} vol={0.45} />
    </AbsoluteFill>
  );
};

// ─── Doom vs Steve ───────────────────────────────────────────────────────
const Versus: React.FC<Nomad> = ({ media, media2, aAt = 1.0, bAt = 2.2 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.5));
  const line = io(seg(t, aAt, aAt + 0.8));
  const res = expo(seg(t, bAt, bAt + 0.4));
  const PW = 430, PH = 640, top = 420;
  return (
    <AbsoluteFill>
      <Void c={RED} />
      {media && <Still src={media} style={{ left: 70, top, width: PW, height: PH, borderRadius: 18, transform: `translateX(${(1 - p) * -300}px) scale(${1 + 0.02 * t})`, boxShadow: `0 0 0 4px rgba(${G},0.7), 0 30px 70px rgba(0,0,0,0.7)` }} filter="brightness(0.95)" />}
      {media2 && <Still src={media2} style={{ left: 1080 - 70 - PW, top, width: PW, height: PH, borderRadius: 18, transform: `translateX(${(1 - p) * 300}px) scale(${1 + 0.02 * t})`, boxShadow: `0 0 0 4px rgba(${GOLD},0.8), 0 30px 70px rgba(0,0,0,0.7)` }} filter="brightness(1.05)" />}
      <div style={{ position: "absolute", left: 70, width: PW, top: top + PH - 90, textAlign: "center", fontFamily: ddFonts.display, fontSize: 70, color: DD.white, opacity: p, textShadow: "0 4px 14px rgba(0,0,0,0.95)" }}>DOOM</div>
      <div style={{ position: "absolute", left: 1080 - 70 - PW, width: PW, top: top + PH - 90, textAlign: "center", fontFamily: ddFonts.display, fontSize: 70, color: DD.white, opacity: p, textShadow: "0 4px 14px rgba(0,0,0,0.95)" }}>NOMAD</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={CX + 40} y1={top + PH / 2} x2={CX + 40 - 80 * line} y2={top + PH / 2} stroke={`rgb(${GOLD})`} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px rgb(${GOLD}))` }} />
      </svg>
      {line > 0 && <div style={{ position: "absolute", left: CX - 60, top: top + PH / 2 - 60, width: 120, height: 120, borderRadius: "50%", background: `radial-gradient(circle, rgba(${GOLD},${0.9 * line}), rgba(${GOLD},0) 70%)`, transform: `scale(${1 + 0.25 * Math.sin(t * 14)})` }} />}
      {res > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", opacity: res, transform: `scale(${1.3 - 0.3 * res})` }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.08em", color: `rgb(${GOLD})`, textShadow: `0 0 34px rgba(${GOLD},0.8), 0 5px 0 rgba(0,0,0,0.7)` }}>RESISTANCE?</span>
        </div>
      )}
      <Sfx at={0.05} src={DSFX.whooshA} vol={0.3} />
      <Sfx at={aAt} src={DSFX.spark} vol={0.4} />
      <Sfx at={bAt} src={DSFX.stingA} vol={0.42} />
    </AbsoluteFill>
  );
};

// ─── wait for Secret Wars (over footage) ─────────────────────────────────
const Wait: React.FC<Nomad> = ({ aAt = 0.8 }) => {
  const t = useT();
  const k = expo(seg(t, aAt, aAt + 0.45));
  const sand = seg(t, aAt, aAt + 5);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,5,0.15) 30%, rgba(4,6,5,0.85) 75%)", opacity: eo(seg(t, 0, 0.4)) }} />
      {k > 0 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 820, height: 230, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, borderRadius: 26, background: "rgba(10,12,10,0.88)", border: `4px solid rgb(${GOLD})`, boxShadow: `0 0 60px rgba(${GOLD},0.35)`, display: "flex", alignItems: "center", gap: 34, padding: "0 40px", boxSizing: "border-box" }}>
          <svg width={110} height={160} viewBox="0 0 110 160" style={{ transform: `rotate(${Math.sin(t * 2) * 4}deg)` }}>
            <path d="M10 6 H100 M10 154 H100 M18 6 C18 60 92 60 92 80 C92 100 18 100 18 154 M92 6 C92 60 18 60 18 80 C18 100 92 100 92 154" stroke={`rgb(${GOLD})`} strokeWidth={6} fill="none" />
            <polygon points={`${55 - 30 * (1 - sand)},${70 - 40 * (1 - sand)} ${55 + 30 * (1 - sand)},${70 - 40 * (1 - sand)} 55,74`} fill={`rgb(${GOLD})`} />
            <polygon points={`55,${150 - 44 * sand} ${55 - 34 * sand},150 ${55 + 34 * sand},150`} fill={`rgb(${GOLD})`} />
          </svg>
          <div>
            <div style={{ fontFamily: ddFonts.display, fontSize: 104, lineHeight: 0.95, color: DD.white, whiteSpace: "nowrap" }}>SECRET WARS</div>
            <div style={{ fontFamily: ddFonts.display, fontSize: 48, letterSpacing: "0.2em", color: `rgb(${GOLD})`, lineHeight: 1.1 }}>2027 · NOMAD RETURNS</div>
          </div>
        </div>
      )}
      <Sfx at={aAt} src={DSFX.stingB} vol={0.4} />
      <Sfx at={aAt + 0.35} src={DSFX.clockTick} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── part 2 tease ────────────────────────────────────────────────────────
const Next: React.FC<Nomad> = ({ aAt = 0.4, bAt = 1.2 }) => {
  const t = useT();
  const a = expo(seg(t, aAt, aAt + 0.45));
  const b = expo(seg(t, bAt, bAt + 0.45));
  return (
    <AbsoluteFill>
      <Void />
      <div style={{ position: "absolute", left: 110, width: 400, top: 470, height: 560, borderRadius: 24, background: `linear-gradient(180deg, rgba(${G},0.25), rgba(10,14,12,0.95))`, border: `4px solid ${DD.glow}`, opacity: 0.85,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 50px rgba(${G},0.35)` }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 64, color: DD.glow, letterSpacing: "0.1em", lineHeight: 1 }}>PART 1</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 110, color: DD.white, lineHeight: 1, marginTop: 14 }}>NOMAD</div>
        <div style={{ marginTop: 26, width: 90, height: 90, borderRadius: "50%", background: DD.glow, color: DD.void, fontSize: 60, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.latin }}>✓</div>
      </div>
      <div style={{ position: "absolute", left: 570, width: 400, top: 470, height: 560, borderRadius: 24, background: "rgba(14,18,16,0.95)", border: `4px dashed rgba(${GOLD},0.9)`, opacity: a, transform: `translateX(${(1 - a) * 400}px) rotate(${(1 - a) * 8}deg)`,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${30 + 20 * Math.sin(t * 4)}px rgba(${GOLD},0.4)` }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 64, color: `rgb(${GOLD})`, letterSpacing: "0.1em", lineHeight: 1 }}>PART 2</div>
        <div style={{ fontSize: 120, lineHeight: 1, marginTop: 20, opacity: b, transform: `scale(${1.4 - 0.4 * b})` }}>🔒</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 46, color: DD.white, letterSpacing: "0.08em", lineHeight: 1.05, marginTop: 20, textAlign: "center", opacity: b }}>NEXT<br />EXPLANATION</div>
      </div>
      <Sfx at={aAt} src={DSFX.whooshC} vol={0.35} />
      <Sfx at={bAt} src={DSFX.lock} vol={0.45} />
    </AbsoluteFill>
  );
};

export const NomadBoard: React.FC<Nomad> = (pr) => {
  const t = useT();
  if (pr.at !== undefined && t < pr.at - 0.05) return null;
  const out = pr.until !== undefined ? 1 - seg(t, pr.until, pr.until + 0.3) : 1;
  if (out <= 0) return null;
  const M = { warn: Warn, skip: Skip, who: Who, stamp: Stamp, cover: Cover, swap: Swap, dict: Dict, pit: Pit, versus: Versus, wait: Wait, next: Next }[pr.mode];
  // drawn boards keep a slow push-in + drift so nothing ever sits still; over-footage modes don't need it
  const overFootage = pr.mode === "warn" || pr.mode === "who" || pr.mode === "wait";
  const tt = Math.max(0, t - (pr.at ?? 0));
  const tf = overFootage ? undefined : `scale(${1 + 0.009 * tt}) translateY(${Math.sin(tt * 0.9) * 6}px)`;
  return <AbsoluteFill style={{ opacity: out, transform: tf }}><M {...pr} /></AbsoluteFill>;
};

