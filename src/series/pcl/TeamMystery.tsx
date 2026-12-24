import React from "react";
import { AbsoluteFill, Audio, Img, spring, staticFile, useCurrentFrame, Easing, interpolate } from "remotion";
import { loadFont } from "@remotion/fonts";
import "../../fonts";
import timingJson from "./timing.json";
import { Embers, FireBed, Smoke, Sparks, rnd } from "./fire";

/* PCL Season 4 · TEAM MYSTERY: team & player intro Reel (1080×1920, 30 fps).
   Music: "Theekkali Aarambham" (I'm Game) 2:06–2:47, trimmed to public/pcl/team-mystery/song.wav.
   Timing (all absolute seconds, clip start = 0) lives in timing.json and is snapped to the song's beats. */

export const FPS = 30;
type Timing = {
  org: number; tour: number; date: number; date2: number; team: number; squad: number[];
  tease: number; ngu: number; unlock: number; bridge: number; icon: number; iconHit: number; captain: number; captainHit: number; lineup: number; end: number;
};
const T = timingJson as unknown as Timing;
export const PCL_TM_SEC = T.end;

const P = (f: string) => staticFile(`pcl/team-mystery/${f}`);
for (const [family, file] of [["Anton", "Anton-Regular.ttf"], ["Teko", "Teko.ttf"], ["Kaushan Script", "KaushanScript-Regular.ttf"]]) {
  loadFont({ family, url: P(`fonts/${file}`), weight: family === "Teko" ? "300 700" : "400" });
}
const ANTON = "'Anton', 'Bebas Neue', sans-serif";
const BEBAS = "'Bebas Neue', 'Anton', sans-serif";
const TEKO = "'Teko', 'Bebas Neue', sans-serif";
const BRUSH = "'Kaushan Script', cursive";

const C = { navy: "#0A1040", navy2: "#141C5C", green: "#5CFF3A", green2: "#2FD12A", gold: "#FFC93C", gold2: "#FFE9A6", fire: "#FF7A1A", red: "#E0201A", white: "#FFFFFF" };

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (x: number) => Easing.out(Easing.cubic)(clamp(x));
const eio = (x: number) => Easing.inOut(Easing.cubic)(clamp(x));
const sp = (t: number, at: number, damping = 11, stiffness = 150, mass = 1) =>
  spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness, mass } });
const useT = () => useCurrentFrame() / FPS;
const W = 1080;

// ── roster ──────────────────────────────────────────────────────────────
// k = fraction of the cut-out's height shown in a card (head → upper thigh)
type Player = { name: string; num?: string; img: string; k: number };
const pl = (name: string, num: string | undefined, img: string, k = 0.7): Player => ({ name, num, img, k });
const SQUAD: Player[] = [
  pl("SRZ", "17", "players/srz.png"),
  pl("HARIS", "22", "players/haris.png", 0.68),
  pl("BAVA", "66", "players/bava.png"),
  pl("PPU", "03", "players/ppu.png", 0.74),
  pl("ZAKARIYA", "01", "placeholder.svg", 1),
  pl("NISHAD", "7", "players/nishad.png", 1),
  pl("IBRAHIM", "11", "players/ibrahim.png"),
  pl("THASLIPPA", "111", "players/thaslippa.png", 0.95),
  pl("NAJEEB", "10", "players/najeeb.png"),
  pl("N Z R", "45", "players/nzr.png"),
];
const POPZ = pl("POPZ", "99", "players/popz.png", 0.62);
const ABU = pl("ABU", "37", "players/abu.png", 0.7);

/** Cut-out cropped to its top `k` fraction, shown at height h (px). */
const Cut: React.FC<{ p: Player; h: number; fade?: number; style?: React.CSSProperties; imgStyle?: React.CSSProperties }> = ({ p, h, fade, style, imgStyle }) => (
  <div
    style={{
      position: "absolute", height: h, overflow: "hidden", display: "flex", justifyContent: "center",
      ...(fade ? { WebkitMaskImage: `linear-gradient(180deg, #000 ${100 - fade * 100}%, transparent 100%)` } : {}),
      ...style,
    }}
  >
    <Img src={P(p.img)} style={{ height: h / p.k, width: "auto", display: "block", ...imgStyle }} />
  </div>
);

// ── shared bits ─────────────────────────────────────────────────────────
const Arena: React.FC<{ t: number; bright?: number; zoom?: number; tint?: string; blur?: number }> = ({ t, bright = 0.45, zoom = 1.05, tint, blur = 0 }) => (
  <AbsoluteFill>
    <Img
      src={P("arena.jpg")}
      style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom + t * 0.012})`, filter: `brightness(${bright}) blur(${blur}px)` }}
    />
    {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: "multiply" }} />}
  </AbsoluteFill>
);

const Vignette: React.FC<{ a?: number }> = ({ a = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 48%, transparent 45%, rgba(0,0,0,${a}) 100%)` }} />
);

/** flash overlay at seam times */
const Flash: React.FC<{ t: number; at: number; color?: string; dur?: number; peak?: number }> = ({ t, at, color = "#fff", dur = 0.18, peak = 0.85 }) => {
  const a = t >= at && t < at + dur ? peak * (1 - (t - at) / dur) : 0;
  return a > 0 ? <AbsoluteFill style={{ background: color, opacity: a, mixBlendMode: "screen" }} /> : null;
};

const shake = (t: number, at: number, amp = 14, dur = 0.35) => {
  const k = t - at;
  if (k < 0 || k > dur) return "translate(0px,0px)";
  const d = (1 - k / dur) * amp;
  return `translate(${Math.sin(k * 90) * d}px, ${Math.cos(k * 73) * d}px)`;
};

/** a floodlight flare */
const Flare: React.FC<{ x: number; y: number; on: number; scale?: number }> = ({ x, y, on, scale = 1 }) => {
  if (on <= 0) return null;
  const flick = on < 1 ? (Math.floor(on * 9) % 2 ? 1 : 0.25) : 1;
  const o = clamp(on) * flick;
  return (
    <>
      <div style={{ position: "absolute", left: x - 260 * scale, top: y - 260 * scale, width: 520 * scale, height: 520 * scale, borderRadius: "50%", opacity: o, background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(210,230,255,.75) 10%, rgba(120,170,255,.25) 35%, transparent 70%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: x - 700 * scale, top: y - 8 * scale, width: 1400 * scale, height: 16 * scale, opacity: o * 0.9, background: "linear-gradient(90deg, transparent, rgba(150,200,255,.8) 45%, #fff 50%, rgba(150,200,255,.8) 55%, transparent)", filter: "blur(3px)", mixBlendMode: "screen" }} />
    </>
  );
};

// ── 1. Phoenix presents ────────────────────────────────────────────────
const IntroOrg: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.org;
  const l1 = (lt - 0.12) / 0.3;
  const l2 = (lt - 0.42) / 0.3;
  const lit = clamp((lt - 0.1) / 0.8);
  const rise = sp(t, T.org + 0.55, 13, 110);
  const sweep = interpolate(lt, [1.0, 1.7], [-60, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pres = eo((lt - 1.25) / 0.4);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Arena t={lt} bright={0.12 + lit * 0.38} zoom={1.12 - lt * 0.02} />
      <Flare x={170} y={299} on={l1} />
      <Flare x={910} y={299} on={l2} />
      <Embers palette="gold" count={40} seed={21} speed={0.5} opacity={lit} />
      <Vignette />
      <div style={{ position: "absolute", left: 540 - 280, top: 640 + (1 - rise) * 160, width: 560, height: 560, opacity: clamp(rise * 1.6), transform: `scale(${0.85 + rise * 0.15})` }}>
        <Img src={P("org.png")} style={{ width: "100%", height: "100%", filter: "drop-shadow(0 0 30px rgba(255,190,60,.45))" }} />
        <div
          style={{
            position: "absolute", inset: 0, mixBlendMode: "screen",
            WebkitMaskImage: `url(${P("org.png")})`, WebkitMaskSize: "100% 100%",
            background: `linear-gradient(105deg, transparent ${sweep - 18}%, rgba(255,250,220,.95) ${sweep}%, transparent ${sweep + 18}%)`,
          }}
        />
      </div>
      <div style={{ position: "absolute", top: 1240, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 64, letterSpacing: 26 - pres * 8, color: C.gold2, opacity: pres, textShadow: "0 0 24px rgba(255,190,60,.6)" }}>
        PRESENTS
      </div>
      <Sparks bursts={[{ at: T.org + 0.75, x: 540, y: 900, n: 60, power: 0.6, palette: "gold" }]} seed={4} />
    </AbsoluteFill>
  );
};

// ── 2. PCL Season 4 ────────────────────────────────────────────────────
const IntroTournament: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.tour;
  const slam = sp(t, T.tour + 0.05, 9, 170);
  const sc = 2.6 - slam * 1.6;
  const ang = interpolate(lt, [0.1, 0.8], [0, 360], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pcl = sp(t, T.tour + 0.75, 10, 160);
  const rib = eo((lt - 1.3) / 0.35);
  const s4 = sp(t, T.tour + 1.65, 8, 180);
  return (
    <AbsoluteFill style={{ background: "#050208", transform: shake(t, T.tour + 0.15, 16) }}>
      <Arena t={lt} bright={0.28} zoom={1.15} tint="rgba(255,90,60,1)" />
      <FireBed palette="fire" intensity={0.8} height={0.45} seed={3} />
      <Smoke opacity={0.6} />
      <Embers palette="fire" count={70} seed={5} />
      <Vignette a={0.8} />
      {/* tournament mark with a conic swoosh reveal */}
      <div style={{ position: "absolute", left: 540 - 400, top: 330, width: 800, height: 578, transform: `scale(${sc})`, opacity: clamp(slam * 2) }}>
        <Img
          src={P("pcl_mark.png")}
          style={{
            width: "100%", height: "100%", filter: "drop-shadow(0 0 26px rgba(255,80,40,.55)) drop-shadow(0 12px 20px rgba(0,0,0,.6))",
            WebkitMaskImage: `conic-gradient(from 200deg at 52% 50%, #000 ${ang}deg, transparent ${ang + 6}deg)`,
          }}
        />
      </div>
      {/* PCL word */}
      <div style={{ position: "absolute", top: 930, width: W, textAlign: "center", transform: `scale(${1.8 - pcl * 0.8})`, opacity: clamp(pcl * 2) }}>
        <span style={{ fontFamily: ANTON, fontSize: 250, lineHeight: 1, letterSpacing: 10, background: "linear-gradient(180deg,#fff 0%,#fff 48%,#ffb38a 52%,#ff3b1f 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 8px 0 rgba(0,0,0,.45)) drop-shadow(0 0 30px rgba(255,80,30,.5))" }}>
          PCL
        </span>
      </div>
      {/* SEASON 4 ribbon */}
      <div style={{ position: "absolute", top: 1215, left: 540 - 330, width: 660, height: 130, clipPath: `inset(0 ${100 - rib * 100}% 0 0)` }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${C.red}, #ff5a1f)`, transform: "skewX(-14deg)", boxShadow: "0 0 40px rgba(255,60,20,.7)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, fontFamily: ANTON, color: "#fff", fontSize: 84, letterSpacing: 8 }}>
          SEASON
          <span style={{ fontSize: 120, display: "inline-block", transform: `scale(${0.4 + s4 * 0.6}) rotate(${(1 - s4) * -30}deg)`, color: "#FFE27A", textShadow: "0 0 20px rgba(255,220,120,.9)" }}>4</span>
        </div>
      </div>
      <Sparks
        bursts={[
          { at: T.tour + 0.15, x: 540, y: 620, n: 140, power: 1.1 },
          { at: T.tour + 1.68, x: 700, y: 1280, n: 60, power: 0.7, palette: "gold" },
        ]}
        seed={8}
      />
      <Flash t={t} at={T.tour} color="#ffd9b0" dur={0.25} />
      <Flash t={t} at={T.tour + 0.15} dur={0.12} peak={0.5} />
    </AbsoluteFill>
  );
};

// ── 3. Date + venue ────────────────────────────────────────────────────
const DateVenue: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.date;
  const a = sp(t, T.date + 0.02, 9, 190);
  const b = sp(t, T.date + 0.25, 10, 170);
  const v = sp(t, T.date2, 9, 170);
  return (
    <AbsoluteFill style={{ background: "#000", transform: shake(t, T.date + 0.05, 10, 0.25) }}>
      <div style={{ position: "absolute", inset: 0, perspective: 900 }}>
        <div style={{ position: "absolute", inset: -200, transform: `rotateX(${14 - lt * 3}deg) scale(${1.15 + lt * 0.08})`, transformOrigin: "50% 80%" }}>
          <Arena t={0} bright={0.42} zoom={1} />
        </div>
      </div>
      <FireBed palette="fire" intensity={0.5} height={0.3} seed={9} />
      <Embers palette="fire" count={50} seed={13} />
      <Vignette />
      <div style={{ position: "absolute", top: 420, width: W, textAlign: "center", fontFamily: ANTON, lineHeight: 0.9 }}>
        <div style={{ fontSize: 470, color: "#fff", transform: `scale(${2.2 - a * 1.2})`, opacity: clamp(a * 2), textShadow: "0 14px 0 rgba(0,0,0,.4), 0 0 60px rgba(255,120,40,.6)" }}>20</div>
        <div style={{ fontSize: 120, letterSpacing: 10, color: C.gold2, transform: `translateY(${(1 - b) * 120}px)`, opacity: clamp(b * 2), marginTop: 20 }}>DECEMBER 2026</div>
      </div>
      <div style={{ position: "absolute", top: 1170, left: 120, width: 840, height: 170, transform: `translateX(${(1 - v) * -1100}px) skewX(-10deg)`, background: `linear-gradient(90deg, ${C.navy2}, ${C.navy})`, borderBottom: `6px solid ${C.green}`, boxShadow: `0 0 50px rgba(92,255,58,.35)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <span style={{ fontFamily: ANTON, fontSize: 40, color: C.green, transform: "skewX(10deg)" }}>◆</span>
        <span style={{ fontFamily: ANTON, fontSize: 108, letterSpacing: 8, color: "#fff", transform: "skewX(10deg)" }}>DIEGO TURF</span>
      </div>
      <Sparks bursts={[{ at: T.date + 0.05, x: 540, y: 640, n: 90, power: 0.9 }, { at: T.date2 + 0.08, x: 540, y: 1255, n: 70, power: 0.8, palette: "green" }]} seed={12} />
      <Flash t={t} at={T.date} dur={0.15} />
      <Flash t={t} at={T.date2} dur={0.12} peak={0.5} color="#c8ffb8" />
    </AbsoluteFill>
  );
};

// ── 4. TEAM MYSTERY ────────────────────────────────────────────────────
const IntroTeam: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.team;
  const jer = sp(t, T.team, 14, 90);
  const burst = T.team + 0.55;
  const logo = sp(t, burst, 8, 140);
  const jerDim = clamp((t - burst) / 0.3);
  const title = sp(t, T.team + 1.05, 10, 160);
  const write = eio((lt - 1.55) / 0.9);
  const wave = Math.sin(lt * 3) * 2;
  return (
    <AbsoluteFill style={{ background: "#020611", transform: shake(t, burst, 14, 0.3) }}>
      <Arena t={lt} bright={0.35} zoom={1.1} blur={4} />
      <FireBed palette="green" intensity={0.7} height={0.4} seed={17} />
      <Embers palette="green" count={60} seed={19} />
      <Vignette />
      {/* jersey fills the frame, then drops back */}
      <div style={{ position: "absolute", left: 540 - 520, top: 260, width: 1040, height: 950, transform: `scale(${(1.9 - jer * 0.9) * (1 - jerDim * 0.12)}) rotate(${wave * 0.5}deg) skewY(${wave * 0.4}deg)`, opacity: clamp(jer * 2) * (1 - jerDim * 0.6), filter: `blur(${jerDim * 5}px)` }}>
        <Img src={P("jersey_cut.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      {/* shock ring */}
      {t > burst && t < burst + 0.6 && (
        <div style={{ position: "absolute", left: 540, top: 680, width: 0, height: 0 }}>
          <div style={{ position: "absolute", left: -((t - burst) * 2400) / 2, top: -((t - burst) * 2400) / 2, width: (t - burst) * 2400, height: (t - burst) * 2400, borderRadius: "50%", border: `${24 * (1 - (t - burst) / 0.6)}px solid rgba(150,255,110,.8)`, filter: "blur(2px)" }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 540 - 300, top: 300, width: 600, height: 733, transform: `scale(${logo}) rotate(${(1 - logo) * -14}deg)`, opacity: clamp(logo * 3) }}>
        <Img src={P("team.png")} style={{ width: "100%", height: "100%", filter: "drop-shadow(0 0 40px rgba(92,255,58,.55)) drop-shadow(0 18px 24px rgba(0,0,0,.6))" }} />
      </div>
      <div style={{ position: "absolute", top: 1070, width: W, textAlign: "center", fontFamily: ANTON, fontSize: 150, lineHeight: 1, letterSpacing: 4, transform: `scale(${1.6 - title * 0.6})`, opacity: clamp(title * 2), filter: "drop-shadow(0 8px 0 rgba(0,0,0,.5))" }}>
        <span style={{ color: "#fff" }}>TEAM </span>
        <span style={{ color: C.green, textShadow: "0 0 30px rgba(92,255,58,.6)" }}>MYSTERY</span>
      </div>
      <div style={{ position: "absolute", top: 1250, width: W, textAlign: "center", fontFamily: BRUSH, fontSize: 104, color: C.green, transform: "rotate(-4deg)", clipPath: `inset(-40px ${100 - write * 100}% -40px 0)`, textShadow: "0 0 26px rgba(92,255,58,.6), 0 6px 0 rgba(0,0,0,.5)" }}>
        Unlock the Mystery
      </div>
      <Sparks bursts={[{ at: burst, x: 540, y: 680, n: 160, power: 1.2, palette: "green" }, { at: burst + 0.02, x: 540, y: 680, n: 60, power: 0.8, palette: "gold" }]} seed={22} />
      <Flash t={t} at={burst} color="#d8ffc8" dur={0.2} />
    </AbsoluteFill>
  );
};

// ── 5. Squad cards ─────────────────────────────────────────────────────
const CARD = { x: 160, y: 380, w: 760, h: 1040, plate: 170 };

type Entry = (p: number, lt: number) => React.CSSProperties;
const ENTRIES: Entry[] = [
  (p) => ({ transform: `perspective(1600px) rotateY(${(1 - p) * 100}deg) scale(${0.8 + p * 0.2})` }), // flip
  (p) => ({ transform: `translateY(${(1 - p) * -1500}px) rotate(${(1 - p) * 8}deg)` }), // slam from top
  (p) => ({ transform: `rotate(${(1 - p) * -200}deg) scale(${0.15 + p * 0.85})` }), // spin-in
  (p) => ({ transform: `translateX(${(1 - p) * 1400}px) skewX(${(1 - p) * -25}deg)` }), // whip from right
  (p) => ({ clipPath: `inset(${(1 - p) * 50}% 0 ${(1 - p) * 50}% 0)`, transform: `scale(${1.15 - p * 0.15})` }), // shutter
  (p) => ({ transform: `scale(${3 - p * 2})`, filter: `blur(${(1 - p) * 24}px)`, opacity: clamp(p * 1.5) }), // zoom-through
  (p) => ({ transform: `perspective(1600px) translateX(${(1 - p) * -1300}px) rotateY(${(1 - p) * -60}deg)` }), // tilt from left
  (p) => ({ transform: `translateY(${(1 - p) * 1400}px) scale(${0.9 + p * 0.1})` }), // rise from the fire
  (p) => ({ transform: `perspective(1600px) rotateX(${(1 - p) * -95}deg)`, transformOrigin: "50% 0%" }), // flip down
  (p, lt) => ({ transform: `translateX(${p < 1 ? (rnd(Math.floor(lt * 30), 4) - 0.5) * 80 * (1 - p) : 0}px) scale(${0.95 + p * 0.05})`, opacity: p < 0.7 ? (Math.floor(lt * 30) % 2 ? 0.35 : 1) : 1 }), // glitch
];

const FireBorder: React.FC<{ prog: number; t: number; color?: string; w: number; h: number }> = ({ prog, t, color = C.fire, w, h }) => {
  const per = 2 * (w + h);
  const flick = 0.75 + 0.25 * Math.sin(t * 40) * Math.sin(t * 17);
  return (
    <svg width={w + 80} height={h + 80} style={{ position: "absolute", left: -40, top: -40, overflow: "visible" }}>
      <defs>
        <linearGradient id={`fb-${color}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff3c0" />
          <stop offset=".4" stopColor={color} />
          <stop offset="1" stopColor="#ff2a00" />
        </linearGradient>
      </defs>
      {[18, 8, 3].map((sw, i) => (
        <rect
          key={i}
          x={40}
          y={40}
          width={w}
          height={h}
          rx={22}
          fill="none"
          stroke={`url(#fb-${color})`}
          strokeWidth={sw}
          strokeDasharray={`${per * prog} ${per}`}
          opacity={(i === 0 ? 0.35 : i === 1 ? 0.6 : 1) * flick}
          style={{ filter: i < 2 ? `blur(${i === 0 ? 10 : 4}px)` : undefined }}
        />
      ))}
    </svg>
  );
};

const Progress: React.FC<{ idx: number; t: number }> = ({ idx, t }) => (
  <div style={{ position: "absolute", top: 230, left: 160, width: 760, display: "flex", alignItems: "center", gap: 18 }}>
    <span style={{ fontFamily: ANTON, fontSize: 46, color: "#fff", letterSpacing: 4 }}>THE SQUAD</span>
    <div style={{ flex: 1, display: "flex", gap: 6 }}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: i < idx ? C.fire : i === idx ? `rgba(255,170,60,${0.6 + 0.4 * Math.sin(t * 12)})` : "rgba(255,255,255,.18)", boxShadow: i <= idx ? "0 0 10px rgba(255,120,30,.8)" : undefined }} />
      ))}
    </div>
    <span style={{ fontFamily: TEKO, fontWeight: 600, fontSize: 54, color: C.gold2 }}>{String(idx + 1).padStart(2, "0")}/12</span>
  </div>
);

const PlayerCard: React.FC<{ t: number; i: number; start: number; end: number }> = ({ t, i, start, end }) => {
  const p = SQUAD[i];
  const lt = t - start;
  const dur = end - start;
  const ent = sp(t, start, 12, 170);
  const entryStyle = ENTRIES[i % ENTRIES.length](Math.min(ent, 1.04), lt);
  const settle = Math.min(ent, 1);
  // exit in the last 0.22 s: burn up (even) or punch out (odd)
  const ex = clamp((lt - (dur - 0.22)) / 0.22);
  const burnLine = ex * 115; // % from bottom
  const exitStyle: React.CSSProperties =
    ex <= 0 ? {} : i % 2 === 0
      ? { WebkitMaskImage: `linear-gradient(to top, transparent ${burnLine - 6}%, #000 ${burnLine + 4}%)` }
      : { transform: `scale(${1 + ex * 0.6})`, opacity: 1 - ex, filter: `blur(${ex * 14}px)` };
  const push = 1 + lt * 0.025;
  const tilt = Math.sin(lt * 2.2) * 2.5;
  const numBurn = eo((lt - 0.05) / 0.6);
  const stamp = sp(t, start + 0.28, 9, 200);
  const sweep = interpolate(lt, [0.45, 1.1], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const playerRise = sp(t, start + 0.08, 13, 130);
  const visH = CARD.h - CARD.plate + 130; // head pops above the card
  return (
    <AbsoluteFill style={{ background: "#050102" }}>
      <Arena t={lt + i} bright={0.3} zoom={1.2} tint="rgba(255,110,70,1)" blur={2} />
      <FireBed palette="fire" intensity={1} height={0.62} seed={i * 3 + 1} />
      <Smoke opacity={0.75} seed={i + 30} />
      {/* giant number behind */}
      {p.num !== undefined && (
        <div style={{ position: "absolute", top: 210, width: W, textAlign: "center", fontFamily: ANTON, fontSize: (p.num ?? "").length > 2 ? 640 : 900, lineHeight: 1, transform: `scale(${1.25 - numBurn * 0.25}) rotate(${-6 + tilt * 0.3}deg)`, opacity: 0.85 * numBurn }}>
          <span style={{ color: "rgba(255,90,20,.12)", WebkitTextStroke: "5px rgba(255,170,60,.9)", textShadow: "0 0 30px rgba(255,90,20,.6)" }}>
            {p.num}
          </span>
        </div>
      )}
      <Embers palette="fire" count={80} seed={i * 7 + 2} speed={1.1} />
      <Vignette a={0.6} />
      <Progress idx={i} t={t} />
      {/* the card */}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transformOrigin: "50% 60%", ...entryStyle, ...exitStyle }}>
        <div style={{ position: "absolute", inset: 0, transform: `perspective(1800px) rotateY(${tilt}deg) rotateX(${-tilt * 0.4}deg) scale(${push})` }}>
          <FireBorder prog={eo((lt - 0.05) / 0.5)} t={t} w={CARD.w} h={CARD.h} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 22, overflow: "hidden", background: `linear-gradient(170deg, rgba(30,40,120,.85) 0%, rgba(10,16,60,.92) 55%, rgba(60,14,8,.95) 100%)`, boxShadow: "0 30px 80px rgba(0,0,0,.7), inset 0 0 80px rgba(255,90,20,.25)" }}>
            {/* inner fire glow at the bottom of the card */}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "radial-gradient(ellipse 70% 80% at 50% 100%, rgba(255,120,30,.55), transparent 70%)" }} />
            {/* diamond pattern */}
            <div style={{ position: "absolute", inset: 0, opacity: 0.12, backgroundImage: "repeating-linear-gradient(45deg, #fff 0 2px, transparent 2px 28px), repeating-linear-gradient(-45deg, #fff 0 2px, transparent 2px 28px)" }} />
          </div>
          {/* jersey number inside the card, behind the player */}
          {p.num !== undefined && (
            <div style={{ position: "absolute", left: 34, top: 18, fontFamily: ANTON, fontSize: (p.num ?? "").length > 2 ? 200 : 280, lineHeight: 1, transform: `scale(${0.6 + 0.4 * numBurn})`, transformOrigin: "0 0", opacity: numBurn }}>
              <span style={{ background: "linear-gradient(180deg, #fff3c0 0%, #ffb02e 40%, #ff3a00 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 22px rgba(255,110,20,.75))" }}>{p.num}</span>
            </div>
          )}
          {/* player (head may break the top edge) */}
          <Cut
            p={p}
            h={visH}
            style={{ left: 0, width: CARD.w, top: CARD.h - CARD.plate - visH, transform: `translateY(${(1 - playerRise) * 260}px)`, clipPath: "inset(0 -100px 0 -100px)" }}
            imgStyle={{ filter: "drop-shadow(0 0 18px rgba(255,140,40,.55)) contrast(1.04)" }}
          />
          {/* light sweep */}
          <div style={{ position: "absolute", inset: 0, borderRadius: 22, mixBlendMode: "screen", pointerEvents: "none", background: `linear-gradient(115deg, transparent ${sweep - 12}%, rgba(255,240,200,.32) ${sweep}%, transparent ${sweep + 12}%)` }} />
          {/* name plate */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: CARD.plate, borderRadius: "0 0 22px 22px", background: `linear-gradient(180deg, ${C.navy2}, ${C.navy})`, borderTop: `6px solid ${C.fire}`, boxShadow: "0 -6px 30px rgba(255,120,30,.6)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <div style={{ fontFamily: ANTON, fontSize: p.name.length > 7 ? 104 : 124, letterSpacing: 6, color: "#fff", transform: `scale(${2.2 - stamp * 1.2})`, opacity: clamp(stamp * 2), textShadow: "0 6px 0 rgba(0,0,0,.45)" }}>
              {p.name}
            </div>
            {/* heat flash on stamp */}
            <div style={{ position: "absolute", inset: 0, background: "#ffd9a0", opacity: clamp(1 - (lt - 0.3) / 0.15) * (lt > 0.28 ? 0.8 : 0), mixBlendMode: "screen" }} />
          </div>
        </div>
      </div>
      <Sparks
        bursts={[
          { at: start + 0.12, x: 540, y: CARD.y + CARD.h / 2, n: 90, power: 0.7, spread: "edge", w: CARD.w, h: CARD.h },
          { at: start + 0.3, x: 540, y: CARD.y + CARD.h - 80, n: 60, power: 0.8 },
          ...(i % 2 === 0 ? [{ at: end - 0.2, x: 540, y: CARD.y + CARD.h * 0.4, n: 110, power: 1, spread: "up" as const }] : []),
        ]}
        seed={i + 40}
      />
      <Flash t={t} at={start} color="#ffb070" dur={0.14} peak={0.7 * settle + 0.3} />
    </AbsoluteFill>
  );
};

// ── lightning bolt helper ──────────────────────────────────────────────
const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; seed: number; color: string; width?: number }> = ({ x1, y1, x2, y2, seed, color, width = 5 }) => {
  const n = 9;
  const pts = Array.from({ length: n + 1 }, (_, k) => {
    const f = k / n;
    const j = k === 0 || k === n ? 0 : (rnd(seed * 31 + k, 2) - 0.5) * 90;
    const dx = y2 - y1;
    const dy = -(x2 - x1);
    const L = Math.hypot(dx, dy) || 1;
    return `${x1 + (x2 - x1) * f + (dx / L) * j},${y1 + (y2 - y1) * f + (dy / L) * j}`;
  }).join(" ");
  return (
    <>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={width * 3} opacity={0.35} style={{ filter: "blur(6px)" }} />
      <polyline points={pts} fill="none" stroke="#fff" strokeWidth={width} strokeLinejoin="round" />
    </>
  );
};

// ── 6. ICON PLAYER: POPZ ───────────────────────────────────────────────
const IconReveal: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.icon;
  const hitL = T.iconHit - T.icon;
  const charge = clamp(lt / hitL);
  const after = t >= T.iconHit;
  const rise = sp(t, T.iconHit, 13, 110);
  const title = eo((t - T.iconHit - 0.25) / 0.35);
  const star = sp(t, T.iconHit + 0.45, 8, 160);
  const name = sp(t, T.iconHit + 0.15, 10, 150);
  const f = useCurrentFrame();
  const push = 1 + Math.max(0, t - T.iconHit) * 0.02;
  const glow = 0.6 + 0.4 * Math.abs(Math.sin(t * 9));
  const sw = t - T.iconHit;
  return (
    <AbsoluteFill style={{ background: "#010603", transform: shake(t, T.iconHit, 16, 0.4) }}>
      {after && <Arena t={lt} bright={0.22} zoom={1.15} tint="rgba(90,255,80,1)" blur={3} />}
      {after && <FireBed palette="green" intensity={1.1} height={0.7} seed={51} />}
      {after && <Smoke opacity={0.6} seed={52} />}
      {/* giant POPZ word behind */}
      {after && (
        <div style={{ position: "absolute", top: 300, width: W, textAlign: "center", fontFamily: ANTON, fontSize: 430, lineHeight: 1, letterSpacing: 10, transform: `scale(${1.5 - name * 0.5})`, opacity: clamp(name * 2) * 0.95 }}>
          <span style={{ color: "transparent", WebkitTextStroke: "6px rgba(120,255,90,.9)", filter: "drop-shadow(0 0 30px rgba(92,255,58,.7))" }}>POPZ</span>
        </div>
      )}
      <Embers palette="green" count={after ? 100 : 30} seed={53} speed={after ? 1.2 : 0.5} />
      {/* charging ring + lightning */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {!after && (
          <>
            <circle cx={540} cy={860} r={300} fill="none" stroke="rgba(92,255,58,.15)" strokeWidth={14} />
            <circle cx={540} cy={860} r={300} fill="none" stroke={C.green} strokeWidth={14} strokeDasharray={`${2 * Math.PI * 300 * charge} 4000`} transform="rotate(-90 540 860)" style={{ filter: "drop-shadow(0 0 20px #5CFF3A)" }} />
            <circle cx={540} cy={860} r={120 + charge * 60} fill={`rgba(140,255,110,${0.15 + charge * 0.5})`} style={{ filter: "blur(30px)" }} />
            {charge > 0.25 &&
              Array.from({ length: 3 }, (_, k) => {
                const a = rnd(f * 3 + k, 6) * Math.PI * 2;
                return <Bolt key={k} x1={540} y1={860} x2={540 + Math.cos(a) * 300} y2={860 + Math.sin(a) * 300} seed={f * 3 + k} color={C.green} width={3} />;
              })}
            <text x={540} y={1300} textAnchor="middle" fontFamily={BEBAS} fontSize={64} letterSpacing={20} fill={`rgba(170,255,150,${0.4 + charge * 0.6})`}>
              THE GAME CHANGER
            </text>
          </>
        )}
        {after && sw < 0.7 && <circle cx={540} cy={860} r={sw * 2200} fill="none" stroke="rgba(170,255,140,.85)" strokeWidth={40 * (1 - sw / 0.7)} style={{ filter: "blur(3px)" }} />}
        {after && f % 9 < 2 && <Bolt x1={rnd(f, 8) * 1080} y1={0} x2={540 + (rnd(f, 9) - 0.5) * 400} y2={700} seed={f} color={C.green} width={4} />}
      </svg>
      {/* POPZ */}
      {after && (
        <Cut
          p={POPZ}
          h={1180}
          fade={0.3}
          style={{ left: 0, width: W, top: 1500 - 1180, transform: `translateY(${(1 - rise) * 500}px) scale(${push})`, transformOrigin: "50% 100%" }}
          imgStyle={{ filter: `drop-shadow(0 0 ${14 + glow * 16}px rgba(92,255,58,${0.6 + glow * 0.3})) drop-shadow(0 0 4px #d8ffc8)` }}
        />
      )}
      
      {/* ICON PLAYER title */}
      {after && (
        <div style={{ position: "absolute", top: 230, left: 140, width: 800, height: 120, clipPath: `inset(0 ${100 - title * 100}% 0 0)` }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${C.green2}, ${C.green})`, transform: "skewX(-14deg)", boxShadow: "0 0 50px rgba(92,255,58,.6)" }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 86, letterSpacing: 12, color: "#04210a" }}>ICON PLAYER</div>
        </div>
      )}
      {/* star badge */}
      {after && (
        <div style={{ position: "absolute", left: 760, top: 420, width: 170, height: 170, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #b8ff9c, ${C.green2})`, border: "8px solid #0b2a0e", boxShadow: `0 0 ${40 * glow}px ${C.green}`, transform: `scale(${star}) rotate(${(1 - star) * 360}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110, color: "#06220a" }}>
          ★
        </div>
      )}
      {after && (
        <div style={{ position: "absolute", top: 1250, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `translateY(${(1 - name) * 80}px)`, opacity: clamp(name * 2) }}>
          <div style={{ padding: "0 34px", borderRadius: 18, background: "rgba(2,14,5,.78)", fontFamily: ANTON, fontSize: 170, lineHeight: 1.12, letterSpacing: 14, color: "#fff", textShadow: "0 0 30px rgba(92,255,58,.8), 0 8px 0 rgba(0,0,0,.5)" }}>POPZ</div>
          <NumChip n={POPZ.num!} bg={`linear-gradient(160deg, #b8ff9c, ${C.green2})`} fg="#06220a" s={sp(t, T.iconHit + 0.35, 8, 200)} />
        </div>
      )}
      <Sparks bursts={[{ at: T.iconHit, x: 540, y: 860, n: 200, power: 1.4, palette: "green" }, { at: T.iconHit + 0.47, x: 845, y: 505, n: 50, power: 0.6, palette: "green" }]} seed={55} />
      <Vignette a={0.55} />
      <Flash t={t} at={T.iconHit} color="#e0ffd0" dur={0.25} peak={1} />
    </AbsoluteFill>
  );
};

const NumChip: React.FC<{ n: string; bg: string; fg: string; s: number }> = ({ n, bg, fg, s }) => (
  <div style={{ minWidth: 150, height: 150, padding: "0 16px", borderRadius: 22, background: bg, border: "6px solid rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TEKO, fontWeight: 700, fontSize: 110, lineHeight: 1, color: fg, transform: `scale(${s}) rotate(${(1 - s) * -30}deg)`, boxShadow: "0 0 30px rgba(0,0,0,.5)" }}>
    <span style={{ fontSize: 60, marginRight: 4, opacity: 0.8 }}>#</span>
    {n}
  </div>
);

// ── 7. CAPTAIN: ABU ────────────────────────────────────────────────────
const CaptainReveal: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.captain;
  const hit = T.captainHit;
  const after = t >= hit;
  const spot = eo(lt / 0.5);
  const badgeIn = sp(t, T.captain + 0.2, 10, 90);
  const badgeMove = eio((t - hit) / 0.45);
  const bx = interpolate(badgeMove, [0, 1], [540, 870]);
  const by = interpolate(badgeMove, [0, 1], [820, 480]);
  const bs = interpolate(badgeMove, [0, 1], [300, 170]);
  const rise = sp(t, hit + 0.05, 13, 100);
  const cap = sp(t, hit + 0.3, 10, 150);
  const name = sp(t, hit + 0.15, 10, 140);
  const shine = interpolate(t - hit, [0.7, 1.5], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringRot = t * 120;
  const push = 1 + Math.max(0, t - hit) * 0.018;
  return (
    <AbsoluteFill style={{ background: "#020100", transform: shake(t, hit, 18, 0.45) }}>
      {after && <Arena t={lt} bright={0.25} zoom={1.15} tint="rgba(255,190,80,1)" blur={3} />}
      {/* spotlight cone */}
      <div style={{ position: "absolute", left: 140, top: 0, width: 800, height: 1700, opacity: spot * (after ? 0.55 : 1), clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", background: "linear-gradient(180deg, rgba(255,240,200,.75), rgba(255,210,120,.25) 60%, rgba(255,200,100,0))", filter: "blur(8px)" }} />
      {after && <FireBed palette="gold" intensity={1.15} height={0.72} seed={61} />}
      {/* golden pillar behind */}
      {after && <div style={{ position: "absolute", left: 540 - 260, top: 0, width: 520, height: 1920, background: "radial-gradient(ellipse 50% 60% at 50% 60%, rgba(255,210,90,.45), transparent 70%)", opacity: 0.8 + 0.2 * Math.sin(t * 8), mixBlendMode: "screen" }} />}
      {after && (
        <div style={{ position: "absolute", top: 390, width: W, textAlign: "center", fontFamily: ANTON, fontSize: 560, lineHeight: 1, letterSpacing: 20, transform: `scale(${1.5 - name * 0.5})`, opacity: clamp(name * 2) * 0.55 }}>
          <span style={{ color: "transparent", WebkitTextStroke: "7px rgba(255,210,90,.95)", filter: "drop-shadow(0 0 34px rgba(255,180,40,.8))" }}>ABU</span>
        </div>
      )}
      <Embers palette="gold" count={after ? 110 : 30} seed={63} speed={after ? 1.1 : 0.4} />
      {/* ABU */}
      {after && (
        <Cut
          p={ABU}
          h={980}
          fade={0.3}
          style={{ left: 0, width: W, top: 1430 - 980, transform: `translateY(${(1 - rise) * 520}px) scale(${push})`, transformOrigin: "50% 100%" }}
          imgStyle={{ filter: "drop-shadow(0 0 22px rgba(255,200,80,.75)) drop-shadow(0 0 4px #fff3c0)" }}
        />
      )}
      
      {/* CAPTAIN title with shine */}
      {after && (
        <div style={{ position: "absolute", top: 230, left: 140, width: 800, height: 130, clipPath: `inset(0 ${100 - eo(cap) * 100}% 0 0)` }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, #c98a00 0%, #ffd34d ${shine - 12}%, #fff6d0 ${shine}%, #ffd34d ${shine + 12}%, #e0a000 100%)`, transform: "skewX(-14deg)", boxShadow: "0 0 50px rgba(255,190,50,.7)" }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 104, letterSpacing: 18, color: "#2a1600" }}>CAPTAIN</div>
        </div>
      )}
      {/* C badge with a fire ring */}
      <div style={{ position: "absolute", left: bx - bs / 2, top: by - bs / 2, width: bs, height: bs, transform: `perspective(800px) rotateY(${(1 - badgeIn) * 720}deg) scale(${badgeIn})` }}>
        <div style={{ position: "absolute", inset: -bs * 0.14, borderRadius: "50%", background: `conic-gradient(from ${ringRot}deg, #ff3a00, #ffd34d, #fff3c0, #ff7a1a, #ff3a00, #ffd34d, #ff3a00)`, filter: "blur(6px)", opacity: 0.95 }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fff1b8, #f2b322 55%, #a86d00)", border: `${bs * 0.04}px solid #3a2600`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: bs * 0.62, color: "#2a1a00", boxShadow: "0 0 50px rgba(255,190,50,.8)" }}>
          C
        </div>
      </div>
      {!after && (
        <div style={{ position: "absolute", top: 1100, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 70, letterSpacing: 22, color: C.gold2, opacity: eo((lt - 0.5) / 0.4) }}>
          LEADING THE PACK
        </div>
      )}
      {after && (
        <div style={{ position: "absolute", top: 1250, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `translateY(${(1 - name) * 80}px)`, opacity: clamp(name * 2) }}>
          <div style={{ padding: "0 40px", borderRadius: 18, background: "rgba(14,8,0,.8)", fontFamily: ANTON, fontSize: 170, lineHeight: 1.12, letterSpacing: 18, color: "#fff", textShadow: "0 0 30px rgba(255,190,50,.9), 0 8px 0 rgba(0,0,0,.5)" }}>ABU</div>
          <NumChip n={ABU.num!} bg="linear-gradient(160deg, #fff1b8, #f2b322 55%, #a86d00)" fg="#2a1600" s={sp(t, T.captainHit + 0.35, 8, 200)} />
        </div>
      )}
      <Sparks
        bursts={[
          { at: hit, x: 540, y: 820, n: 220, power: 1.5, palette: "gold" },
          { at: hit + 0.35, x: 540, y: 0, n: 160, power: 0.5, palette: "gold", spread: "radial" },
          { at: hit + 0.5, x: 870, y: 470, n: 60, power: 0.6, palette: "gold" },
          { at: hit + 1.4, x: 540, y: 300, n: 120, power: 0.5, palette: "gold" },
        ]}
        seed={66}
      />
      <Vignette a={0.55} />
      <Flash t={t} at={hit} color="#fff1c8" dur={0.3} peak={1} />
    </AbsoluteFill>
  );
};

// ── 8. Full squad lineup ──────────────────────────────────────────────
const LINE_BACK = [0, 1, 2, 3, 4]; // SRZ HARIS BAVA PPU ZAKARIYA
const LINE_MID = [5, 6, 7, 8, 9]; // NISHAD IBRAHIM THASLIPPA NAJEEB NZR
const Lineup: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.lineup;
  const logo = sp(t, T.lineup + 0.05, 10, 140);
  const ttl = sp(t, T.lineup + 0.25, 11, 150);
  const dt = eo((lt - 0.5) / 0.4);
  const fade = clamp((T.end - t) / 0.35);
  const row = (ids: number[], y: number, h: number, w: number, d0: number) =>
    ids.map((id, k) => {
      const s = sp(t, T.lineup + d0 + k * 0.05, 12, 150);
      const x = 540 + (k - 2) * w;
      return (
        <div key={id} style={{ position: "absolute", left: x - 150, top: y - h, width: 300, height: h, transform: `translateY(${(1 - s) * 700}px)`, opacity: clamp(s * 2) }}>
          <Cut p={SQUAD[id]} h={h} fade={0.35} style={{ left: 0, width: 300, top: 0 }} imgStyle={{ filter: "drop-shadow(0 0 10px rgba(255,140,40,.5)) brightness(.92)" }} />
        </div>
      );
    });
  const fr = (p: Player, x: number, d: number, glow: string) => {
    const s = sp(t, T.lineup + d, 11, 140);
    return (
      <Cut p={p} h={520} fade={0.25} style={{ left: x - 250, width: 500, top: 1440 - 520, transform: `translateY(${(1 - s) * 800}px)` }} imgStyle={{ filter: `drop-shadow(0 0 18px ${glow})` }} />
    );
  };
  return (
    <AbsoluteFill style={{ background: "#030208", opacity: fade }}>
      <Arena t={lt} bright={0.35} zoom={1.08} />
      <FireBed palette="fire" intensity={0.6} height={0.28} seed={71} />
      <Embers palette="fire" count={70} seed={73} />
      <Vignette a={0.55} />
      <div style={{ position: "absolute", left: 540 - 95, top: 190, width: 190, height: 232, transform: `scale(${logo})` }}>
        <Img src={P("team.png")} style={{ width: "100%", height: "100%", filter: "drop-shadow(0 0 24px rgba(92,255,58,.5))" }} />
      </div>
      <div style={{ position: "absolute", top: 430, width: W, textAlign: "center", fontFamily: ANTON, fontSize: 110, lineHeight: 1, letterSpacing: 4, transform: `scale(${1.4 - ttl * 0.4})`, opacity: clamp(ttl * 2), filter: "drop-shadow(0 6px 0 rgba(0,0,0,.5))" }}>
        <span style={{ color: "#fff" }}>TEAM </span>
        <span style={{ color: C.green, textShadow: "0 0 24px rgba(92,255,58,.6)" }}>MYSTERY</span>
      </div>
      <div style={{ position: "absolute", top: 548, width: W, textAlign: "center", fontFamily: TEKO, fontWeight: 600, fontSize: 50, letterSpacing: 6, color: C.gold2, opacity: dt }}>
        PCL SEASON 4 · 20 DEC 2026 <span style={{ color: C.green }}>◆</span> DIEGO TURF
      </div>
      {row(LINE_BACK, 960, 280, 176, 0.15)}
      {row(LINE_MID, 1110, 310, 192, 0.3)}
      {fr(POPZ, 320, 0.6, "rgba(92,255,58,.8)")}
      {fr(ABU, 760, 0.75, "rgba(255,200,80,.85)")}
      
      <div style={{ position: "absolute", top: 1450, width: W, textAlign: "center", fontFamily: BRUSH, fontSize: 78, color: C.green, transform: "rotate(-3deg)", opacity: eo((lt - 1.2) / 0.4), textShadow: "0 0 20px rgba(92,255,58,.6)" }}>
        Unlock the Mystery
      </div>
      <Sparks bursts={[{ at: T.lineup + 0.8, x: 350, y: 1000, n: 80, power: 0.8, palette: "green" }, { at: T.lineup + 0.95, x: 720, y: 1000, n: 100, power: 0.9, palette: "gold" }]} seed={77} />
      <Flash t={t} at={T.lineup} dur={0.2} />
    </AbsoluteFill>
  );
};

// ── build-up opener: silhouette squad + NEVER GIVE UP, then the padlock unlock ──
const TEASE_ORDER = [5, 6, 0, 1, 2, 3, 4, 7, 8, 9];
const Padlock: React.FC<{ open: number; glow: number }> = ({ open, glow }) => (
  <svg width={420} height={520} viewBox="0 0 420 520" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id="lockb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd34d" />
        <stop offset="1" stopColor="#c46a00" />
      </linearGradient>
    </defs>
    <g transform={`translate(${open * 70} ${-open * 60}) rotate(${open * 28} 300 230)`}>
      <path d="M95 250 V160 a115 115 0 0 1 230 0 V250" fill="none" stroke="#d9dde8" strokeWidth={44} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${12 * glow}px rgba(255,190,60,.9))` }} />
    </g>
    <rect x={40} y={230} width={340} height={270} rx={40} fill="url(#lockb)" stroke="#3a2200" strokeWidth={10} style={{ filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,150,30,.95))` }} />
    <circle cx={210} cy={340} r={34} fill="#2a1600" />
    <rect x={196} y={350} width={28} height={80} rx={12} fill="#2a1600" />
  </svg>
);

const Tease: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.tease;
  const dark = clamp((t - T.unlock) / 0.15);
  const words = ["NEVER", "GIVE", "UP"];
  const lockIn = sp(t, T.unlock + 0.05, 10, 150);
  const openP = eo((t - (T.bridge - 0.12)) / 0.12);
  const tremble = t > T.unlock + 0.5 ? Math.sin(t * 70) * 6 * clamp((t - T.unlock - 0.5) / 0.7) : 0;
  return (
    <AbsoluteFill style={{ background: "#030100", transform: shake(t, T.ngu, 20, 0.4) }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - dark * 0.92 }}>
        <Arena t={lt} bright={0.25} zoom={1.15} tint="rgba(255,100,60,1)" blur={3} />
        <FireBed palette="fire" intensity={1.1} height={0.55} seed={81} />
        <Smoke opacity={0.7} seed={82} />
        {/* the mystery squad: 10 silhouettes with fire rims */}
        {TEASE_ORDER.map((id, k) => {
          const s2 = sp(t, T.tease + 0.05 + k * 0.08, 12, 140);
          const x = 540 + ((k % 5) - 2) * 200 + (k >= 5 ? 0 : 0);
          const back = k < 5;
          const h = back ? 360 : 420;
          const bottom = back ? 1150 : 1440;
          return (
            <div key={id} style={{ position: "absolute", left: x - 160, top: bottom - h, width: 320, height: h, transform: `translateY(${(1 - s2) * 500}px)`, opacity: clamp(s2 * 2) }}>
              <Cut p={SQUAD[id]} h={h} fade={0.3} style={{ left: 0, width: 320, top: 0 }} imgStyle={{ filter: "brightness(0) drop-shadow(0 0 3px #ff8a2a) drop-shadow(0 0 14px rgba(255,90,20,.8))" }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", top: 250, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 64, letterSpacing: 22, color: C.gold2, opacity: eo(lt / 0.4) }}>
          THE MYSTERY SQUAD
        </div>
        {/* NEVER GIVE UP slam */}
        <div style={{ position: "absolute", top: 370, width: W, textAlign: "center", fontFamily: ANTON, lineHeight: 0.92 }}>
          {words.map((w, k) => {
            const s3 = sp(t, T.ngu + k * 0.14, 9, 220);
            if (t < T.ngu + k * 0.14) return <div key={w} style={{ height: k === 0 ? 230 : 200 }} />;
            return (
              <div key={w} style={{ fontSize: k === 0 ? 230 : 200, height: k === 0 ? 230 : 200, color: k === 2 ? C.gold : "#fff", transform: `scale(${2.6 - s3 * 1.6})`, opacity: clamp(s3 * 3), textShadow: "0 0 40px rgba(255,120,30,.9), 0 10px 0 rgba(0,0,0,.6)" }}>
                {w}
              </div>
            );
          })}
        </div>
      </div>
      {/* the break: padlock, then it unlocks on the drop */}
      {t >= T.unlock && (
        <>
          <Embers palette="gold" count={40} seed={84} speed={0.5} />
          <div style={{ position: "absolute", left: 540 - 210, top: 640, width: 420, height: 520, transform: `scale(${lockIn * (1 + openP * 0.3)}) translateX(${tremble}px)`, opacity: 1 - openP * 0.6 }}>
            <Padlock open={openP} glow={0.5 + 0.5 * clamp((t - T.unlock) / 1.2)} />
          </div>
          <div style={{ position: "absolute", top: 1260, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 70, letterSpacing: 18, color: C.gold2, opacity: eo((t - T.unlock - 0.2) / 0.3) }}>
            UNLOCKING THE SQUAD
          </div>
        </>
      )}
      <Sparks
        bursts={[
          { at: T.ngu, x: 540, y: 480, n: 120, power: 1.1 },
          { at: T.ngu + 0.28, x: 540, y: 800, n: 120, power: 1.2, palette: "gold" },
        ]}
        seed={88}
      />
      <Flash t={t} at={T.tease} dur={0.18} peak={0.6} color="#ffc090" />
      <Flash t={t} at={T.ngu} dur={0.2} peak={0.7} color="#ffe0c0" />
    </AbsoluteFill>
  );
};

// ── bridge over the English line: THE SQUAD title ──────────────────
const SquadTitle: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.bridge;
  const a = sp(t, T.bridge + 0.02, 9, 200);
  const b = sp(t, T.bridge + 0.45, 10, 170);
  const surge = clamp((t - (T.squad[0] - 0.5)) / 0.5);
  return (
    <AbsoluteFill style={{ background: "#040100", transform: shake(t, T.bridge, 18, 0.35) }}>
      <Arena t={lt} bright={0.22} zoom={1.2} tint="rgba(255,100,60,1)" blur={3} />
      <FireBed palette="fire" intensity={1 + surge * 0.4} height={0.5 + surge * 0.35} seed={91} />
      <Smoke opacity={0.6} seed={92} />
      <Embers palette="fire" count={90} seed={93} speed={1.3} />
      <Vignette a={0.6} />
      <div style={{ position: "absolute", top: 560, width: W, textAlign: "center", fontFamily: ANTON, lineHeight: 0.95, transform: `scale(${2.4 - a * 1.4})`, opacity: clamp(a * 3) }}>
        <div style={{ fontSize: 150, letterSpacing: 30, color: "#fff", textShadow: "0 0 30px rgba(255,120,30,.9), 0 8px 0 rgba(0,0,0,.6)" }}>THE</div>
        <div style={{ fontSize: 300, letterSpacing: 8, background: "linear-gradient(180deg, #fff3c0 0%, #ffb02e 45%, #ff3a00 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 34px rgba(255,90,20,.85)) drop-shadow(0 10px 0 rgba(0,0,0,.55))" }}>SQUAD</div>
      </div>
      <div style={{ position: "absolute", top: 1130, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 84, letterSpacing: 24, color: C.gold2, transform: `translateY(${(1 - b) * 60}px)`, opacity: clamp(b * 2), textShadow: "0 0 20px rgba(255,160,40,.7)" }}>
        12 WARRIORS
      </div>
      <Sparks bursts={[{ at: T.bridge, x: 540, y: 900, n: 200, power: 1.4, palette: "gold" }, { at: T.bridge + 0.45, x: 540, y: 1170, n: 60, power: 0.7 }]} seed={95} />
      <Flash t={t} at={T.bridge} color="#fff1c8" dur={0.22} peak={1} />
    </AbsoluteFill>
  );
};

// ── composition ────────────────────────────────────────────────────────
export const PclTeamMystery: React.FC<{ withSong?: boolean }> = ({ withSong = true }) => {
  const t = useT();
  const sq = T.squad;
  let scene: React.ReactNode;
  if (t < T.tour) scene = <IntroOrg t={t} />;
  else if (t < T.date) scene = <IntroTournament t={t} />;
  else if (t < T.team) scene = <DateVenue t={t} />;
  else if (t < T.tease) scene = <IntroTeam t={t} />;
  else if (t < T.bridge) scene = <Tease t={t} />;
  else if (t < sq[0]) scene = <SquadTitle t={t} />;
  else if (t < T.icon) {
    let i = 0;
    sq.forEach((s, k) => { if (t >= s) i = k; });
    scene = <PlayerCard t={t} i={i} start={sq[i]} end={i + 1 < sq.length ? sq[i + 1] : T.icon} />;
  } else if (t < T.captain) scene = <IconReveal t={t} />;
  else if (t < T.lineup) scene = <CaptainReveal t={t} />;
  else scene = <Lineup t={t} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scene}
      {withSong && <Audio src={P("song.wav")} />}
    </AbsoluteFill>
  );
};
