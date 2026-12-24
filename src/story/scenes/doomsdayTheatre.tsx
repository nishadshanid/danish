import React from "react";
import { AbsoluteFill } from "remotion";
import { eo, expo, Flash, io, lerp, seg, Sfx, shake, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";
import { KERALA_MAP } from "../../data/kerala-map";

/* DOOMSDAY COUNTDOWN: "Doomsday Keralathil release aaville?" (dd-theatre-issue, 2026-12-08).
   Drawn 2D pieces ddFull shows through the prop `theatre` (cue names: aAt / bAt / cAt, all shot-relative):
     map       : Kerala lights up with fan dots, a clock ticks; stampAt = WAITING
     calendar  : calendar page flips to the release date (aAt), cracks (bAt), alert triangle; stampAt = the problem
     versus    : film can (DISTRIBUTORS) vs theatre (THEATRE OWNERS, enters at bAt); crack + VS (aAt); stampAt = the release in doubt
     flow      : studio → distributor → theatre → you (from aAt); the ticket money runs back (bAt)
     ticket    : one big printed ticket slides in and is punched (aAt)
     gate      : the ticket flies to the theatre, a barrier drops (aAt); stampAt
     split     : the ticket is cut in two (aAt), the halves pay the distributor (bAt) and the theatre (cAt); share bar
                 with a restless slider (stampAt)
     tug       : share bar + rope between the two sides; pull runs from → to at aAt (−1 = distributor wins);
                 chip (REPORTS), bAt = theatre shutter comes down, stampAt
     week2     : WEEK 1 / WEEK 2 show slots; week 2 slots flip to "?" (aAt), its share too (bAt); stampAt
     phones    : BOOKED ✓ turns to "?" (aAt); BOOK NOW keeps loading (bAt)
     cancelled : (clear: over footage) CANCELLED stamp slams, then shatters (aAt) → NOT CONFIRMED
     deal      : an agreement is signed by both sides (aAt), stampAt = solved, marquee lights up
     marquee   : theatre front "AVENGERS: DOOMSDAY · <date>", flickering; giant "?" (aAt); YES / NO poll (bAt), COMMENT (cAt)
   Shapes only. Everything sits inside the safe zone (y 380–1150, right edge ≤ 930). */

const CX = 540;
const G = RGB.glow;
const RED = RGB.alertGlow;
const GOLD = "255,196,90";
const STEEL = RGB.steel;
const PAPER = "#E6DFCB";
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export type Theatre = {
  mode: "map" | "calendar" | "versus" | "flow" | "ticket" | "gate" | "split" | "tug" | "week2" | "phones" | "cancelled" | "deal" | "marquee";
  at: number; until?: number; clear?: boolean;
  title?: string; stampAt?: number; stampText?: string;
  aAt?: number; bAt?: number; cAt?: number;
  from?: number; to?: number; chip?: string; date?: string; price?: string;
};

// ─── shared pieces ───────────────────────────────────────────────────────
const Void: React.FC<{ a: number; t: number; at: number; c?: string }> = ({ a, t, at, c = G }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 42%, rgba(${c},0.14), rgba(4,6,5,0.97) 70%)`, opacity: a }} />
    {new Array(40).fill(0).map((_, i) => {
      const sp = 10 + 26 * rnd(i, 14), s = 2 + 3 * rnd(i, 13);
      const yy = 300 + ((1100 * rnd(i, 12) - (t - at) * sp) % 1100 + 1100) % 1100;
      return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 11), top: yy, width: s, height: s, borderRadius: "50%", background: `rgb(${c})`, boxShadow: `0 0 ${s * 3}px rgba(${c},0.7)`, opacity: a * (0.15 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2 + i))) }} />;
    })}
  </>
);

const Plate: React.FC<{ text: string; y: number; at: number; size?: number; c?: string; color?: string; x?: number; w?: number }> = ({ text, y, at, size = 70, c = G, color = DD.white, x = 90, w = 900 }) => {
  const t = useT();
  if (t < at - 0.02) return null;
  const p = expo(seg(t, at, at + 0.4));
  return (
    <div style={{ position: "absolute", left: x, width: w, top: y, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.35 - 0.35 * p})` }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.07em", color, textShadow: `0 0 30px rgba(${c},0.9), 0 5px 0 rgba(0,0,0,0.7)` }}>{text}</span>
    </div>
  );
};

const Stamp: React.FC<{ text: string; at: number; y: number; size?: number; c?: string; rot?: number; fill?: boolean }> = ({ text, at, y, size = 76, c = RED, rot = -4, fill }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.22));
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y, textAlign: "center", transform: `scale(${1.8 - 0.8 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), zIndex: 6 }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.07em", lineHeight: 1, color: fill ? DD.void : `rgb(${c})`, background: fill ? `rgb(${c})` : "rgba(4,6,5,0.88)", border: `5px solid rgb(${c})`, padding: "12px 24px 4px", boxShadow: `0 0 36px rgba(${c},0.55)`, display: "inline-block" }}>{text}</span>
    </div>
  );
};

const Label: React.FC<{ text: string; x: number; y: number; at: number; size?: number; c?: string; w?: number }> = ({ text, x, y, at, size = 46, c = STEEL, w = 420 }) => {
  const t = useT();
  const p = eo(seg(t, at, at + 0.35));
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: x - w / 2, width: w, top: y + (1 - p) * 16, textAlign: "center", opacity: p, fontFamily: ddFonts.display, fontSize: size, lineHeight: 1.02, letterSpacing: "0.07em", color: DD.white, textShadow: `0 0 18px rgba(${c},0.8), 0 3px 0 rgba(0,0,0,0.7)` }}>{text}</div>;
};

/** cinema front: sign, marquee with bulbs, doors, roll-down shutter. Centre x, top y, width w. */
const Cinema: React.FC<{ x: number; y: number; w: number; lit?: number; flicker?: boolean; shutter?: number; l1?: string; l2?: string; c?: string }> = ({ x, y, w, lit = 0.35, flicker, shutter = 0, l1 = "NOW SHOWING", l2, c = G }) => {
  const t = useT();
  const bulb = (i: number) => {
    if (flicker) return rnd(i, Math.floor(t * 7)) > 0.42 ? 1 : 0.15;
    return lit >= 1 ? (Math.floor(t * 6 + i) % 3 === 0 ? 0.55 : 1) : lit;
  };
  return (
    <svg width={w} height={w} viewBox="0 0 300 300" style={{ position: "absolute", left: x - w / 2, top: y, overflow: "visible", filter: `drop-shadow(0 0 ${14 + 14 * lit}px rgba(${lit >= 1 ? GOLD : c},${0.3 + 0.3 * lit}))` }}>
      <rect x={96} y={6} width={108} height={46} rx={6} fill="#0d1410" stroke={`rgba(${c},0.9)`} strokeWidth={3} />
      <text x={150} y={41} textAnchor="middle" fontFamily={ddFonts.display} fontSize={34} letterSpacing={3} fill={`rgb(${lit >= 1 ? GOLD : c})`}>CINEMA</text>
      <rect x={22} y={130} width={256} height={164} fill="#0e1612" stroke={`rgba(${c},0.75)`} strokeWidth={3} />
      {[0, 1].map((k) => <rect key={k} x={92 + k * 62} y={196} width={54} height={98} fill="#050806" stroke={`rgba(${STEEL},0.6)`} strokeWidth={2} />)}
      {[0, 1].map((k) => <rect key={k} x={36 + k * 180} y={168} width={48} height={84} rx={3} fill={`rgba(${GOLD},${0.12 + 0.5 * lit})`} stroke={`rgba(${STEEL},0.5)`} strokeWidth={2} />)}
      {shutter > 0 && (
        <g>
          <rect x={22} y={130} width={256} height={164 * shutter} fill="#59625e" />
          {new Array(Math.ceil(16 * shutter)).fill(0).map((_, k) => <path key={k} d={`M22 ${130 + 164 * shutter - k * 10.5} L278 ${130 + 164 * shutter - k * 10.5}`} stroke="#2c3330" strokeWidth={2} />)}
        </g>
      )}
      <rect x={2} y={56} width={296} height={80} rx={5} fill="#070b09" stroke={`rgba(${STEEL},0.9)`} strokeWidth={3} />
      <text x={150} y={l2 ? 92 : 108} textAnchor="middle" fontFamily={ddFonts.display} fontSize={l2 ? 30 : 34} letterSpacing={2} fill={DD.white}>{l1}</text>
      {l2 && <text x={150} y={126} textAnchor="middle" fontFamily={ddFonts.display} fontSize={34} letterSpacing={3} fill={`rgb(${GOLD})`}>{l2}</text>}
      {new Array(14).fill(0).map((_, i) => <circle key={i} cx={12 + i * 21.2} cy={56} r={4.6} fill={`rgb(${GOLD})`} opacity={bulb(i)} />)}
      {new Array(14).fill(0).map((_, i) => <circle key={`b${i}`} cx={12 + i * 21.2} cy={136} r={4.6} fill={`rgb(${GOLD})`} opacity={bulb(i + 5)} />)}
    </svg>
  );
};

/** film can / reel for the distributor side. Centre x, top y, width w. */
const Reel: React.FC<{ x: number; y: number; w: number; spin?: number; c?: string }> = ({ x, y, w, spin = 0, c = G }) => (
  <svg width={w} height={w} viewBox="0 0 240 240" style={{ position: "absolute", left: x - w / 2, top: y, overflow: "visible", filter: `drop-shadow(0 0 16px rgba(${c},0.5))` }}>
    <path d="M150 196 C 190 214, 214 206, 236 232 L 236 250 C 210 228, 186 236, 140 214 Z" fill="#1a221e" stroke={`rgba(${STEEL},0.7)`} strokeWidth={2} />
    <g transform={`rotate(${spin} 120 120)`}>
      <circle cx={120} cy={120} r={104} fill="#0e1612" stroke={`rgba(${c},0.9)`} strokeWidth={5} />
      <circle cx={120} cy={120} r={90} fill="none" stroke={`rgba(${STEEL},0.35)`} strokeWidth={2} />
      {[0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return <circle key={k} cx={120 + 56 * Math.cos(a)} cy={120 + 56 * Math.sin(a)} r={24} fill="#050806" stroke={`rgba(${STEEL},0.7)`} strokeWidth={3} />; })}
      <circle cx={120} cy={120} r={13} fill={`rgb(${STEEL})`} />
    </g>
  </svg>
);

/** plain printed cinema ticket (paper, no glow) */
const TicketCard: React.FC<{ w: number; price: string; punch?: number }> = ({ w, price, punch = 0 }) => {
  const h = w * 0.44;
  return (
    <div style={{ width: w, height: h, background: PAPER, borderRadius: w * 0.025, position: "relative", boxShadow: "0 18px 40px rgba(0,0,0,0.6)", overflow: "hidden", color: "#1b1d1a" }}>
      <div style={{ position: "absolute", left: w * 0.27, top: 0, bottom: 0, borderLeft: `${Math.max(2, w * 0.006)}px dashed #6a6a5e` }} />
      {[-1, 1].map((k) => <div key={k} style={{ position: "absolute", left: w * 0.27 - w * 0.03, top: k < 0 ? -w * 0.03 : h - w * 0.03, width: w * 0.06, height: w * 0.06, borderRadius: "50%", background: DD.void }} />)}
      <div style={{ position: "absolute", left: 0, width: w * 0.27, top: h * 0.14, textAlign: "center", fontFamily: ddFonts.display, fontSize: w * 0.05, letterSpacing: "0.1em", lineHeight: 1.05 }}>ADMIT<br />ONE</div>
      <div style={{ position: "absolute", left: w * 0.06, right: w * 0.79, bottom: h * 0.12, height: h * 0.22, background: "repeating-linear-gradient(90deg, #1b1d1a 0 3px, transparent 3px 6px, #1b1d1a 6px 8px, transparent 8px 13px)" }} />
      <div style={{ position: "absolute", left: w * 0.31, top: h * 0.1, fontFamily: ddFonts.display, fontSize: w * 0.055, letterSpacing: "0.12em", color: "#5a5d55" }}>MOVIE TICKET</div>
      <div style={{ position: "absolute", left: w * 0.31, top: h * 0.2, fontFamily: ddFonts.display, fontSize: w * 0.27, lineHeight: 1.05, letterSpacing: "0.02em" }}>{price}</div>
      <div style={{ position: "absolute", left: w * 0.31, right: w * 0.05, bottom: h * 0.1, borderTop: "2px solid #8d8c7c", paddingTop: h * 0.02, fontFamily: ddFonts.latin, fontWeight: 700, fontSize: w * 0.033, letterSpacing: "0.08em", color: "#5a5d55" }}>SCREEN 1 · ROW F · SEAT 12</div>
      {punch > 0 && <div style={{ position: "absolute", left: w * 0.135 - w * 0.04 * punch, top: h * 0.56 - w * 0.04 * punch, width: w * 0.08 * punch, height: w * 0.08 * punch, borderRadius: "50%", background: DD.void, boxShadow: "inset 0 3px 6px rgba(0,0,0,0.8)" }} />}
    </div>
  );
};

const Coin: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 44, o = 1 }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #ffe9a8, rgb(${GOLD}) 55%, #a06a14)`, border: "2px solid #7a5210", opacity: o, textAlign: "center", fontFamily: ddFonts.latin, fontWeight: 800, fontSize: s * 0.6, lineHeight: `${s - 4}px`, color: "#5b3c08" }}>₹</div>
);

/** two-colour share bar; k = distributor's part (0–1) */
const ShareBar: React.FC<{ y: number; k: number; at: number; q?: boolean }> = ({ y, k, at, q }) => {
  const t = useT();
  const p = eo(seg(t, at, at + 0.5));
  if (p <= 0) return null;
  const W = 760, X = CX - W / 2;
  return (
    <div style={{ position: "absolute", left: X, top: y, width: W, height: 62, opacity: p, transform: `scaleX(${0.6 + 0.4 * p})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden", border: `3px solid rgba(${STEEL},0.8)`, background: `rgb(${GOLD})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${k * 100}%`, background: `rgb(${RGB.green})` }} />
      </div>
      <div style={{ position: "absolute", left: 18, top: 9, fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.08em", color: DD.white }}>DISTRIBUTOR{q ? " ?%" : ""}</div>
      <div style={{ position: "absolute", right: 18, top: 9, fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.08em", color: "#2a1c04" }}>{q ? "?% " : ""}THEATRE</div>
      <div style={{ position: "absolute", left: W * k - 9, top: -12, width: 18, height: 86, borderRadius: 6, background: DD.white, boxShadow: "0 0 18px rgba(255,255,255,0.8)" }} />
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; s: number; c: string; cross?: boolean; k?: number }> = ({ x, y, s, c, cross, k = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${k})`, filter: `drop-shadow(0 0 14px rgba(${c},0.8))` }}>
    <circle cx={50} cy={50} r={44} fill="rgba(4,6,5,0.9)" stroke={`rgb(${c})`} strokeWidth={7} />
    {cross ? <path d="M30 30 L70 70 M70 30 L30 70" stroke={`rgb(${c})`} strokeWidth={11} strokeLinecap="round" /> : <path d="M27 52 L44 68 L74 33" stroke={`rgb(${c})`} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
  </svg>
);

const BigQ: React.FC<{ x: number; y: number; at: number; size?: number; c?: string }> = ({ x, y, at, size = 260, c = RED }) => {
  const t = useT();
  if (t < at) return null;
  const q = expo(seg(t, at, at + 0.4));
  return <div style={{ position: "absolute", left: x, top: y, transform: `scale(${(1.8 - 0.8 * q) * (1 + 0.06 * Math.sin(t * 7))}) rotate(10deg)`, opacity: Math.min(1, q * 2), fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, color: `rgb(${c})`, textShadow: `0 0 50px rgba(${c},0.9), 0 8px 0 rgba(0,0,0,0.7)`, zIndex: 5 }}>?</div>;
};

// ─── map: Kerala's fans are waiting ──────────────────────────────────────
const DISTRICTS = KERALA_MAP.paths.filter((p) => !!p.fill && (p.fill as string) !== "none" && (p.fill as string) !== "#000000");
const MapMode: React.FC<Theatre> = ({ at, title = "KERALA'S MARVEL FANS", stampAt, stampText = "WAITING…" }) => {
  const t = useT();
  const p = eo(seg(t, at, at + 0.7));
  const H = 700, W = H * 0.9;
  const tk = Math.floor((t - at) * 2);
  return (
    <>
      <Plate text={title} y={385} at={at + 0.1} size={66} />
      <svg width={W} height={H} viewBox={KERALA_MAP.viewBox} style={{ position: "absolute", left: CX - W / 2 - 40, top: 470, opacity: p, transform: `translateY(${(1 - p) * 50}px)`, filter: `drop-shadow(0 0 22px rgba(${G},0.55))`, overflow: "visible" }}>
        <defs><clipPath id="kl-clip">{DISTRICTS.map((d) => <path key={d.id} d={d.d} transform={d.transform} />)}</clipPath></defs>
        {DISTRICTS.map((d) => <path key={d.id} d={d.d} transform={d.transform} fill="#0f2419" stroke={`rgba(${G},0.85)`} strokeWidth={5} />)}
        <g clipPath="url(#kl-clip)">
          {new Array(900).fill(0).map((_, i) => {
            const a0 = at + 0.25 + 1.1 * rnd(i, 3);
            if (t < a0) return null;
            const k = eo(seg(t, a0, a0 + 0.3));
            return <circle key={i} cx={2700 * rnd(i, 1)} cy={3000 * rnd(i, 2)} r={(34 + 26 * rnd(i, 4)) * (2 - k)} fill={`rgb(${i % 5 === 0 ? GOLD : G})`} opacity={k * (0.55 + 0.45 * Math.sin(t * 4 + i))} />;
          })}
        </g>
      </svg>
      {/* the clock */}
      <div style={{ position: "absolute", left: 700, top: 520, width: 200, height: 200, opacity: seg(t, at + 0.6, at + 1), borderRadius: "50%", border: `6px solid rgb(${STEEL})`, background: "rgba(7,11,9,0.9)", boxShadow: `0 0 30px rgba(${G},0.4)` }}>
        {new Array(12).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 94, top: 8, width: 6, height: 16, background: `rgba(${STEEL},0.8)`, transformOrigin: "3px 86px", transform: `rotate(${i * 30}deg)` }} />)}
        <div style={{ position: "absolute", left: 95, top: 28, width: 5, height: 72, background: `rgb(${RED})`, transformOrigin: "2.5px 72px", transform: `rotate(${tk * 6 + 6 * expo(seg((t - at) * 2 - tk, 0, 0.35))}deg)` }} />
        <div style={{ position: "absolute", left: 93, top: 52, width: 9, height: 48, background: DD.white, transformOrigin: "4.5px 48px", transform: "rotate(-52deg)" }} />
        <div style={{ position: "absolute", left: 88, top: 88, width: 18, height: 18, borderRadius: "50%", background: DD.white }} />
      </div>
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1050} size={80} c={G} fill rot={-3} />}
      <Sfx at={at + 0.3} src={DSFX.shimmer} vol={0.32} />
      {[1.0, 1.5, 2.0, 2.5].map((d, i) => <Sfx key={i} at={at + d} src={DSFX.clockTick} vol={0.3} />)}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingA} vol={0.38} />}
    </>
  );
};

// ─── calendar: the release date, then the crack ──────────────────────────
const CalendarMode: React.FC<Theatre> = ({ at, date = "17", aAt, bAt, stampAt, stampText = "A NEW PROBLEM IN KERALA" }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.45));
  const fa = aAt ?? at + 0.6;
  const fl = seg(t, fa, fa + 0.36);
  const ca = bAt ?? at + 2.4;
  const cr = eo(seg(t, ca, ca + 0.3));
  const day = fl < 0.5 ? String(Number(date) - 1) : date;
  const W = 480, Hh = 540, X = CX - W / 2, Y = 470;
  const half = (side: -1 | 1) => (
    <div style={{ position: "absolute", left: X, top: Y, width: W, height: Hh, clipPath: side < 0 ? "polygon(0 0, 58% 0, 44% 30%, 56% 55%, 40% 100%, 0 100%)" : "polygon(58% 0, 100% 0, 100% 100%, 40% 100%, 56% 55%, 44% 30%)", transform: `translate(${side * 16 * cr + shake(t, ca, 10)}px, ${side * 8 * cr}px) rotate(${side * 2.5 * cr}deg)` }}>
      <div style={{ position: "absolute", inset: 0, background: PAPER, borderRadius: 26, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
        <div style={{ height: 124, background: DD.alert, textAlign: "center", fontFamily: ddFonts.display, fontSize: 84, lineHeight: "134px", letterSpacing: "0.1em", color: "#fff" }}>DECEMBER</div>
        <div style={{ textAlign: "center", fontFamily: ddFonts.display, fontSize: 330, lineHeight: "330px", color: "#161815", transform: `scaleY(${Math.abs(1 - 2 * fl) * 0.92 + 0.08})`, transformOrigin: "50% 45%" }}>{day}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.14em", color: "#5a5d55" }}>RELEASE DAY</div>
      </div>
    </div>
  );
  return (
    <>
      <Plate text="AVENGERS: DOOMSDAY" y={385} at={at + 0.1} size={64} />
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 90}px) rotate(${-3 + 3 * p}deg)`, transformOrigin: "50% 40%" }}>
        {half(-1)}{half(1)}
        {cr > 0 && (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d={`M ${X + W * 0.58} ${Y} L ${X + W * 0.44} ${Y + Hh * 0.3} L ${X + W * 0.56} ${Y + Hh * 0.55} L ${X + W * 0.4} ${Y + Hh}`} stroke={`rgb(${RED})`} strokeWidth={5} fill="none" strokeDasharray={700} strokeDashoffset={700 * (1 - cr)} style={{ filter: `drop-shadow(0 0 10px rgb(${RED}))` }} />
          </svg>
        )}
      </div>
      {t >= ca + 0.1 && (
        <svg width={190} height={170} viewBox="0 0 190 170" style={{ position: "absolute", left: 745, top: 400, transform: `scale(${(1.7 - 0.7 * expo(seg(t, ca + 0.1, ca + 0.4))) * (1 + 0.05 * Math.sin(t * 9))}) rotate(8deg)`, filter: `drop-shadow(0 0 22px rgba(${GOLD},0.9))`, zIndex: 5 }}>
          <path d="M95 10 L182 160 L8 160 Z" fill={`rgb(${GOLD})`} stroke="#3a2a06" strokeWidth={8} strokeLinejoin="round" />
          <path d="M95 62 L95 112" stroke="#2a1c04" strokeWidth={15} strokeLinecap="round" /><circle cx={95} cy={136} r={9} fill="#2a1c04" />
        </svg>
      )}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1050} size={66} c={RED} fill rot={-3} />}
      <Sfx at={at + 0.05} src={DSFX.whooshA} vol={0.3} />
      <Sfx at={fa + 0.12} src={DSFX.lock} vol={0.4} />
      <Sfx at={ca - 0.03} src={DSFX.glitch} vol={0.4} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.4} />}
      <Flash at={ca} tone="alert" k={0.3} />
    </>
  );
};

// ─── versus: distributors vs theatre owners ──────────────────────────────
const VersusMode: React.FC<Theatre> = ({ at, aAt, bAt, stampAt, stampText = "KERALA RELEASE?" }) => {
  const t = useT();
  const l = expo(seg(t, at, at + 0.5));
  const ra = bAt ?? at + 0.45;
  const r = expo(seg(t, ra, ra + 0.5));
  const va = aAt ?? at + 1.3;
  const v = eo(seg(t, va, va + 0.3));
  const sh = shake(t, va, 12);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-(1 - l) * 600 + sh - 14 * v}px)`, opacity: Math.min(1, l * 2) }}>
        <Reel x={255} y={520} w={290} spin={(t - at) * 40} />
        <Label text="DISTRIBUTORS" x={255} y={840} at={at + 0.3} size={62} c={G} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - r) * 600 - sh + 14 * v}px)`, opacity: Math.min(1, r * 2) }}>
        <Cinema x={780} y={500} w={300} lit={0.5} c={GOLD} />
        <Label text="THEATRE OWNERS" x={775} y={840} at={ra + 0.3} size={62} c={GOLD} />
      </div>
      {v > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, zIndex: 3 }}>
          <path d="M 548 400 L 506 560 L 566 640 L 498 800 L 556 880 L 520 1010" stroke={`rgb(${RED})`} strokeWidth={9} fill="none" strokeLinejoin="round" strokeDasharray={760} strokeDashoffset={760 * (1 - v)} style={{ filter: `drop-shadow(0 0 16px rgb(${RED}))` }} opacity={0.75 + 0.25 * Math.sin(t * 20)} />
        </svg>
      )}
      {t >= va + 0.15 && (
        <div style={{ position: "absolute", left: CX - 75, top: 610, width: 150, height: 150, borderRadius: "50%", background: DD.void, border: `6px solid rgb(${RED})`, boxShadow: `0 0 40px rgba(${RED},0.7)`, textAlign: "center", fontFamily: ddFonts.display, fontSize: 96, lineHeight: "158px", color: DD.white, transform: `scale(${(1.8 - 0.8 * expo(seg(t, va + 0.15, va + 0.4))) * (1 + 0.04 * Math.sin(t * 8))})`, zIndex: 4 }}>VS</div>
      )}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1020} size={84} c={RED} rot={-4} />}
      <Sfx at={at} src={DSFX.whooshB} vol={0.3} />
      <Sfx at={ra} src={DSFX.whooshD} vol={0.3} />
      <Sfx at={va - 0.02} src={DSFX.hitA} vol={0.42} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingA} vol={0.4} />}
      <Flash at={va} tone="alert" k={0.35} />
      <Shock at={va + 0.15} x={CX} y={685} tone="alert" r={520} />
    </>
  );
};

// ─── flow: how the business works ────────────────────────────────────────
const FLOW = ["STUDIO", "DISTRIBUTOR", "THEATRE", "YOU"];
const FlowMode: React.FC<Theatre> = ({ at, title = "HOW THE MOVIE BUSINESS WORKS", aAt, bAt }) => {
  const t = useT();
  const a0 = aAt ?? at + 0.5;
  const xs = [170, 400, 630, 860];
  const ba = bAt ?? a0 + 2.4;
  return (
    <>
      <Plate text={title} y={385} at={at + 0.05} size={60} />
      {xs.map((x, i) => {
        const na = a0 + i * 0.42;
        const p = expo(seg(t, na, na + 0.35));
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px)` }}>
            {i === 0 && (
              <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: "absolute", left: x - 75, top: 560, filter: `drop-shadow(0 0 14px rgba(${STEEL},0.5))` }}>
                <rect x={14} y={58} width={122} height={78} rx={6} fill="#0e1612" stroke={`rgb(${STEEL})`} strokeWidth={4} />
                <g transform={`rotate(${-16 + 14 * seg(t, na + 0.5, na + 0.62)} 14 58)`}>
                  <rect x={14} y={34} width={122} height={24} fill={DD.white} stroke={`rgb(${STEEL})`} strokeWidth={3} />
                  {[0, 1, 2, 3].map((k) => <path key={k} d={`M${26 + k * 30} 34 L${42 + k * 30} 34 L${32 + k * 30} 58 L${16 + k * 30} 58 Z`} fill="#161815" />)}
                </g>
                <path d="M62 80 L62 116 L94 98 Z" fill={`rgb(${G})`} />
              </svg>
            )}
            {i === 1 && <Reel x={x} y={560} w={150} spin={(t - at) * 60} />}
            {i === 2 && <Cinema x={x} y={552} w={162} lit={0.6} c={GOLD} l1="" />}
            {i === 3 && (
              <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: "absolute", left: x - 75, top: 560, filter: `drop-shadow(0 0 14px rgba(${G},0.6))` }}>
                <circle cx={75} cy={40} r={28} fill={`rgb(${G})`} />
                <path d="M75 74 C 40 74 26 100 24 140 L 126 140 C 124 100 110 74 75 74 Z" fill={`rgb(${G})`} />
              </svg>
            )}
            <div style={{ position: "absolute", left: x - 130, width: 260, top: 730, textAlign: "center", fontFamily: ddFonts.display, fontSize: i === 1 ? 38 : 44, letterSpacing: "0.06em", color: DD.white }}>{FLOW[i]}</div>
            {i > 0 && (
              <svg width={80} height={40} viewBox="0 0 80 40" style={{ position: "absolute", left: x - 155, top: 615, opacity: seg(t, na - 0.1, na + 0.2) }}>
                <path d="M4 20 L60 20 M46 6 L62 20 L46 34" stroke={`rgb(${STEEL})`} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <Sfx at={na} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.click][i]} vol={0.36} />
          </div>
        );
      })}
      {/* the ticket money runs back along the chain */}
      {t >= ba && (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M 860 830 C 700 960, 330 960, 170 830" stroke={`rgba(${GOLD},0.55)`} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-(t - ba) * 60} fill="none" />
          </svg>
          {new Array(7).fill(0).map((_, i) => {
            const k = ((t - ba) * 0.55 - i * 0.14) % 1;
            if (k < 0) return null;
            const u = 1 - k;
            const x = u * u * u * 170 + 3 * u * u * k * 330 + 3 * u * k * k * 700 + k * k * k * 860;
            const y = u * u * u * 830 + 3 * u * u * k * 960 + 3 * u * k * k * 960 + k * k * k * 830;
            return <Coin key={i} x={1030 - x} y={y} s={46} o={Math.min(1, 4 * k, 4 * (1 - k))} />;
          })}
          <Plate text="YOUR TICKET MONEY" y={990} at={ba + 0.1} size={62} c={GOLD} />
          <Sfx at={ba} src={DSFX.shimmer} vol={0.34} />
        </>
      )}
    </>
  );
};

// ─── ticket: say we buy one for ₹300 ─────────────────────────────────────
const TicketMode: React.FC<Theatre> = ({ at, title = "ONE MOVIE TICKET", price = "₹300", aAt }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.55));
  const pa = aAt ?? at + 1.3;
  const pu = expo(seg(t, pa, pa + 0.18));
  const W = 780;
  return (
    <>
      <Plate text={title} y={400} at={at + 0.1} size={66} />
      <div style={{ position: "absolute", left: CX - W / 2, top: 560, transform: `translateX(${(1 - p) * 900}px) rotate(${-9 + 5 * p + 1.2 * Math.sin(t * 1.7)}deg) scale(${1 + 0.05 * (pu > 0 ? 1 - pu : 0)})`, opacity: Math.min(1, p * 2) }}>
        <TicketCard w={W} price={price} punch={pu} />
      </div>
      {pu > 0 && pu < 1 && <div style={{ position: "absolute", left: 250, top: 760 + 260 * pu, width: 44, height: 44, borderRadius: "50%", background: PAPER, opacity: 1 - pu, transform: `rotate(${pu * 300}deg) scaleY(${0.4 + 0.6 * Math.abs(Math.cos(pu * 9))})` }} />}
      <Sfx at={at + 0.02} src={DSFX.whooshC} vol={0.32} />
      <Sfx at={pa - 0.02} src={DSFX.click} vol={0.5} />
      <Shock at={pa} x={255} y={770} tone="steel" r={260} />
    </>
  );
};

// ─── gate: not all of it reaches the theatre ─────────────────────────────
const GateMode: React.FC<Theatre> = ({ at, price = "₹300", aAt, stampAt, stampText = "NOT ALL OF IT" }) => {
  const t = useT();
  const ga = aAt ?? at + 1.0;
  const fly = io(seg(t, at + 0.1, ga + 0.02));
  const g = expo(seg(t, ga - 0.08, ga + 0.1));
  const back = t > ga ? 34 * Math.exp(-(t - ga) * 3) * Math.abs(Math.cos((t - ga) * 9)) + 26 * seg(t, ga, ga + 0.3) : 0;
  return (
    <>
      <Plate text="TO THE THEATRE?" y={400} at={at + 0.05} size={66} c={GOLD} />
      <Cinema x={765} y={560} w={330} lit={0.55} c={GOLD} />
      <div style={{ position: "absolute", left: lerp(-420, 150, fly) - back, top: 720 - 90 * Math.sin(Math.PI * fly), transform: `rotate(${-14 + 12 * fly}deg)` }}>
        <TicketCard w={340} price={price} punch={1} />
      </div>
      {/* the barrier */}
      <div style={{ position: "absolute", left: 525, top: 500, width: 44, height: 470 * g, background: `repeating-linear-gradient(135deg, rgb(${RED}) 0 26px, ${DD.white} 26px 52px)`, border: "4px solid #1a0b09", borderRadius: 8, boxShadow: `0 0 30px rgba(${RED},0.7)`, zIndex: 3 }} />
      {t >= ga + 0.05 && <div style={{ zIndex: 4, position: "absolute", inset: 0 }}><Tick x={547} y={500} s={130} c={RED} cross k={1.6 - 0.6 * expo(seg(t, ga + 0.05, ga + 0.3))} /></div>}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1040} size={84} c={RED} fill rot={-3} />}
      <Sfx at={at + 0.1} src={DSFX.whooshA} vol={0.3} />
      <Sfx at={ga - 0.06} src={DSFX.shutter} vol={0.42} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.4} />}
      <Flash at={ga} tone="alert" k={0.25} />
    </>
  );
};

// ─── split: a share each ─────────────────────────────────────────────────
const SplitMode: React.FC<Theatre> = ({ at, price = "₹300", aAt, bAt, cAt, stampAt }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.4));
  const ca = aAt ?? at + 0.8;
  const cut = seg(t, ca, ca + 0.3);
  const ap = eo(seg(t, ca + 0.3, ca + 0.8));
  const ba = bAt ?? ca + 1.4;
  const W = 600, Hh = W * 0.44, X = CX - W / 2, Y = 440;
  const half = (side: -1 | 1) => (
    <div style={{ position: "absolute", left: X, top: Y, clipPath: side < 0 ? "polygon(0 0, 50% 0, 50% 100%, 0 100%)" : "polygon(50% 0, 100% 0, 100% 100%, 50% 100%)", transform: `translate(${side * 70 * ap}px, ${18 * ap}px) rotate(${side * 5 * ap}deg)`, opacity: Math.min(1, p * 2) }}>
      <TicketCard w={W} price={price} punch={1} />
    </div>
  );
  const sides = [{ x: 250, a: ba, c: G }, { x: 790, a: cAt ?? ba + 0.9, c: GOLD }];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * -80}px)` }}>{half(-1)}{half(1)}</div>
      {cut > 0 && cut < 1 && <div style={{ position: "absolute", left: CX - 4, top: Y - 30, width: 8, height: (Hh + 60) * cut, background: DD.white, boxShadow: `0 0 26px 6px rgba(${GOLD},0.9)`, zIndex: 3 }} />}
      {sides.map((s, i) => {
        const q = expo(seg(t, s.a, s.a + 0.4));
        if (q <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", inset: 0, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 50}px)` }}>
            {i === 0 ? <Reel x={s.x} y={770} w={170} spin={(t - at) * 50} /> : <Cinema x={s.x} y={756} w={190} lit={0.6} c={GOLD} l1="" />}
            <Label text={i === 0 ? "DISTRIBUTOR'S SHARE" : "THEATRE'S SHARE"} x={s.x} y={962} at={s.a + 0.15} size={44} c={s.c} />
            {new Array(5).fill(0).map((_, k) => {
              const c0 = s.a + 0.2 + k * 0.16;
              const f = seg(t, c0, c0 + 0.45);
              if (f <= 0 || f >= 1) return null;
              return <Coin key={k} x={lerp(i === 0 ? CX - 150 : CX + 150, s.x, f)} y={lerp(680, 830, f * f) - 60 * Math.sin(Math.PI * f)} s={42} o={Math.min(1, 5 * (1 - f))} />;
            })}
            {[0, 1, 2].map((k) => <Sfx key={k} at={s.a + 0.6 + k * 0.16} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB][k]} vol={0.3} />)}
          </div>
        );
      })}
      <ShareBar y={1060} k={0.5 + 0.07 * Math.sin((t - at) * 2.6)} at={stampAt ?? ba + 0.3} q />
      <Sfx at={ca} src={DSFX.whooshD} vol={0.34} />
      <Sfx at={ca + 0.28} src={DSFX.lock} vol={0.36} />
    </>
  );
};

// ─── tug: the fight over the share ───────────────────────────────────────
const TugMode: React.FC<Theatre> = ({ at, title = "AVENGERS: DOOMSDAY", from = 0, to = 0, aAt, bAt, chip, stampAt, stampText = "REVENUE SHARING DISPUTE" }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.45));
  const pa = aAt ?? at + 0.8;
  const base = lerp(from, to, io(seg(t, pa, pa + 0.9)));
  const strain = from === to ? 0.34 * Math.sin((t - at) * 3.1) + 0.08 * Math.sin((t - at) * 17) : 0.05 * Math.sin((t - at) * 15);
  const pull = base + strain;
  const sh = bAt !== undefined ? eo(seg(t, bAt, bAt + 0.5)) * 0.58 : 0;
  const fx = 515 + 105 * pull;
  const hit = stampAt ?? -9;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 2), transform: `translateX(${shake(t, hit, 10)}px)` }}>
      <Plate text={title} y={385} at={at + 0.05} size={62} />
      <ShareBar y={490} k={0.5 - 0.2 * pull} at={at + 0.1} />
      {chip && t >= at + 0.3 && (
        <div style={{ position: "absolute", left: 130, top: 590, transform: `rotate(-4deg) scale(${1.4 - 0.4 * expo(seg(t, at + 0.3, at + 0.6))})`, fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.12em", color: DD.void, background: `rgb(${GOLD})`, padding: "8px 18px 2px", borderRadius: 6, boxShadow: `0 0 22px rgba(${GOLD},0.6)`, zIndex: 5 }}>{chip}</div>
      )}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${34 * pull}px) rotate(${-4 - 3 * pull}deg)`, transformOrigin: "250px 940px" }}>
        <Reel x={235} y={660} w={250} spin={-(t - at) * 30 + pull * 120} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${34 * pull}px) rotate(${4 - 3 * pull}deg)`, transformOrigin: "800px 940px" }}>
        <Cinema x={800} y={640} w={270} lit={0.5} c={GOLD} shutter={sh} l1={sh > 0.3 ? "NO DEAL" : "NOW SHOWING"} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M ${350 + 34 * pull} 800 Q ${fx} ${812 + 6 * Math.sin(t * 22)} ${680 + 34 * pull} 800`} stroke="#b89a66" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d={`M ${350 + 34 * pull} 800 Q ${fx} ${812 + 6 * Math.sin(t * 22)} ${680 + 34 * pull} 800`} stroke="#6e5a37" strokeWidth={13} fill="none" strokeDasharray="5 14" />
        <path d={`M ${fx} 790 L ${fx} 900 L ${fx + 26} 876 L ${fx + 52} 900 L ${fx + 52} 790 Z`} transform={`translate(-26 0)`} fill={`rgb(${RED})`} stroke="#3a0d09" strokeWidth={3} />
        <path d="M 515 900 L 515 950" stroke={`rgba(${STEEL},0.7)`} strokeWidth={4} strokeDasharray="8 8" />
      </svg>
      <Label text="DISTRIBUTORS" x={235} y={950} at={at + 0.2} size={52} c={G} />
      <Label text="THEATRE OWNERS" x={790} y={950} at={at + 0.3} size={52} c={GOLD} />
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1050} size={stampText.length > 22 ? 56 : 72} c={RED} fill rot={-3} />}
      <Sfx at={at + 0.05} src={DSFX.whooshB} vol={0.28} />
      {from !== to && <Sfx at={pa} src={DSFX.whooshC} vol={0.36} />}
      {bAt !== undefined && <Sfx at={bAt} src={DSFX.shutter} vol={0.42} />}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingA} vol={0.4} />}
      {stampAt !== undefined && <Flash at={stampAt} tone="alert" k={0.22} />}
    </div>
  );
};

// ─── week 2: shows and share ─────────────────────────────────────────────
const SHOWS = ["10 AM", "2 PM", "6 PM", "10 PM"];
const Week2Mode: React.FC<Theatre> = ({ at, title = "AND THE SECOND WEEK…", aAt, bAt, stampAt, stampText = "NO AGREEMENT HERE EITHER" }) => {
  const t = useT();
  const qa = aAt ?? at + 1.2;
  const sa = bAt ?? qa + 1.2;
  return (
    <>
      <Plate text={title} y={385} at={at + 0.05} size={62} />
      {[0, 1].map((w) => {
        const ra = at + 0.2 + w * 0.35;
        const p = expo(seg(t, ra, ra + 0.4));
        if (p <= 0) return null;
        const hot = w === 1;
        const c = hot ? RED : STEEL;
        const sq = hot ? seg(t, sa, sa + 0.3) : 0;
        return (
          <div key={w} style={{ position: "absolute", left: 110, top: 480 + w * 280, width: 820, height: 250, borderRadius: 20, background: "rgba(10,15,12,0.94)", border: `3px solid rgba(${c},${hot ? 0.9 : 0.5})`, boxShadow: hot ? `0 0 ${26 + 10 * Math.sin(t * 6)}px rgba(${RED},0.45)` : "none", opacity: Math.min(1, p * 2) * (hot ? 1 : 0.8), transform: `translateX(${(1 - p) * (w ? 700 : -700)}px)` }}>
            <div style={{ position: "absolute", left: 28, top: 16, fontFamily: ddFonts.display, fontSize: 70, letterSpacing: "0.08em", color: hot ? DD.white : `rgb(${STEEL})` }}>WEEK {w + 1}</div>
            <div style={{ position: "absolute", right: 26, top: 24, fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.08em", color: sq > 0.5 ? DD.void : `rgb(${c})`, background: sq > 0.5 ? `rgb(${RED})` : "transparent", border: `3px solid rgb(${c})`, borderRadius: 8, padding: "6px 16px 0", transform: `scaleY(${hot ? Math.abs(1 - 2 * sq) * 0.9 + 0.1 : 1})` }}>{sq > 0.5 ? "SHARE ?" : "SHARE %"}</div>
            {SHOWS.map((s, i) => {
              const fa = qa + i * 0.2;
              const f = hot ? seg(t, fa, fa + 0.26) : 0;
              const flipped = f > 0.5;
              return (
                <div key={i} style={{ position: "absolute", left: 28 + i * 194, top: 122, width: 178, height: 100, borderRadius: 12, textAlign: "center", fontFamily: ddFonts.display, fontSize: flipped ? 84 : 52, lineHeight: flipped ? "108px" : "108px", letterSpacing: "0.04em", color: flipped ? DD.void : DD.white, background: flipped ? `rgb(${RED})` : "rgba(20,28,24,1)", border: `2px solid rgba(${c},0.7)`, transform: `scaleX(${Math.abs(1 - 2 * f) * 0.94 + 0.06})` }}>
                  {flipped ? "?" : s}
                  {hot && <Sfx at={fa + 0.1} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA][i]} vol={0.34} />}
                </div>
              );
            })}
          </div>
        );
      })}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1060} size={60} c={RED} fill rot={-2} />}
      <Sfx at={at + 0.2} src={DSFX.whooshA} vol={0.28} />
      <Sfx at={at + 0.55} src={DSFX.whooshD} vol={0.28} />
      <Sfx at={sa + 0.12} src={DSFX.lock} vol={0.38} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.38} />}
    </>
  );
};

// ─── phones: booked… and waiting to book ─────────────────────────────────
const PhonesMode: React.FC<Theatre> = ({ at, aAt, bAt }) => {
  const t = useT();
  const qa = aAt ?? at + 1.4;
  const wa = bAt ?? at + 2.6;
  const q = seg(t, qa, qa + 0.3);
  const doubt = q > 0.5;
  const phone = (i: number, x: number, body: React.ReactNode, c: string, wob: number) => {
    const pa = at + 0.1 + i * 0.3;
    const p = expo(seg(t, pa, pa + 0.5));
    return (
      <div style={{ position: "absolute", left: x - 155, top: 450, width: 310, height: 540, borderRadius: 40, background: "#0a0f0c", border: `6px solid rgb(${STEEL})`, boxShadow: `0 0 34px rgba(${c},0.5), 0 20px 50px rgba(0,0,0,0.6)`, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 500}px) rotate(${(i ? 4 : -4) + wob}deg)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 105, top: 14, width: 100, height: 18, borderRadius: 9, background: "#1c2420" }} />
        <div style={{ position: "absolute", left: 22, right: 22, top: 52, height: 150, borderRadius: 14, background: `linear-gradient(135deg, #123524, #0b1a12 60%, rgba(${GOLD},0.35))`, border: `2px solid rgba(${G},0.5)` }}>
          <div style={{ position: "absolute", left: 14, bottom: 34, fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.06em", color: DD.white, lineHeight: 1 }}>AVENGERS:<br />DOOMSDAY</div>
          <div style={{ position: "absolute", left: 14, bottom: 8, fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 18, color: `rgb(${STEEL})` }}>Kerala · 2 tickets</div>
        </div>
        {body}
      </div>
    );
  };
  const spin = (t - at) * 300;
  return (
    <>
      {phone(0, 300, (
        <>
          <Tick x={149} y={300} s={130} c={doubt ? GOLD : G} k={Math.abs(1 - 2 * q) * 0.9 + 0.1} cross={false} />
          {doubt && <div style={{ position: "absolute", left: 84, top: 235, width: 130, height: 130, borderRadius: "50%", background: "#0a0f0c", border: `7px solid rgb(${GOLD})`, textAlign: "center", fontFamily: ddFonts.display, fontSize: 110, lineHeight: "138px", color: `rgb(${GOLD})`, transform: `scale(${(Math.abs(1 - 2 * q) * 0.9 + 0.1) * (1 + 0.06 * Math.sin(t * 8))})`, boxShadow: `0 0 26px rgba(${GOLD},0.7)` }}>?</div>}
          <div style={{ position: "absolute", left: 0, right: 0, top: 390, textAlign: "center", fontFamily: ddFonts.display, fontSize: 60, letterSpacing: "0.08em", color: doubt ? `rgb(${GOLD})` : `rgb(${G})` }}>{doubt ? "BOOKED…?" : "BOOKED"}</div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 466, height: 12, borderRadius: 6, background: `rgba(${STEEL},0.3)` }} />
          <div style={{ position: "absolute", left: 40, right: 110, top: 490, height: 12, borderRadius: 6, background: `rgba(${STEEL},0.2)` }} />
        </>
      ), doubt ? GOLD : G, doubt ? 2.2 * Math.sin(t * 13) * Math.exp(-(t - qa) * 2.2) : 0)}
      {phone(1, 720, (
        <>
          <svg width={130} height={130} viewBox="0 0 100 100" style={{ position: "absolute", left: 84, top: 235 }}>
            <circle cx={50} cy={50} r={40} fill="none" stroke={`rgba(${STEEL},0.25)`} strokeWidth={9} />
            <path d="M50 10 A40 40 0 0 1 90 50" fill="none" stroke={`rgb(${t >= wa ? GOLD : STEEL})`} strokeWidth={9} strokeLinecap="round" transform={`rotate(${spin} 50 50)`} />
          </svg>
          <div style={{ position: "absolute", left: 30, right: 30, top: 392, height: 76, borderRadius: 14, background: "#2a322e", border: `2px solid rgba(${STEEL},0.5)`, textAlign: "center", fontFamily: ddFonts.display, fontSize: 50, lineHeight: "84px", letterSpacing: "0.08em", color: `rgba(${STEEL},0.75)` }}>BOOK NOW</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 482, textAlign: "center", fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 24, color: `rgb(${t >= wa ? GOLD : STEEL})` }}>Waiting to book{".".repeat(1 + (Math.floor(t * 3) % 3))}</div>
        </>
      ), t >= wa ? GOLD : STEEL, t >= wa ? 1.6 * Math.sin(t * 13) * Math.exp(-(t - wa) * 2.2) : 0)}
      <Label text="ALREADY BOOKED?" x={300} y={1030} at={qa} size={50} c={GOLD} />
      <Label text="WAITING TO BOOK?" x={720} y={1030} at={wa} size={50} c={GOLD} />
      <Sfx at={at + 0.1} src={DSFX.whooshA} vol={0.28} />
      <Sfx at={at + 0.4} src={DSFX.whooshC} vol={0.28} />
      <Sfx at={qa + 0.12} src={DSFX.glitch} vol={0.34} />
      <Sfx at={wa} src={DSFX.tickB} vol={0.36} />
    </>
  );
};

// ─── cancelled? not confirmed (over footage) ─────────────────────────────
const SHARDS = ["polygon(0 0, 34% 0, 26% 100%, 0 100%)", "polygon(34% 0, 62% 0, 50% 52%, 30% 48%)", "polygon(62% 0, 100% 0, 100% 58%, 50% 52%)", "polygon(30% 48%, 50% 52%, 58% 100%, 26% 100%)", "polygon(50% 52%, 100% 58%, 100% 100%, 58% 100%)"];
const CancelledMode: React.FC<Theatre> = ({ at, title = "RELEASE CANCELLED", aAt, stampText = "NOT CONFIRMED" }) => {
  const t = useT();
  const sa = at + 0.15;
  const p = expo(seg(t, sa, sa + 0.22));
  const ba = aAt ?? at + 1.6;
  const br = seg(t, ba, ba + 0.7);
  const stamp = (
    <span style={{ fontFamily: ddFonts.display, fontSize: 124, letterSpacing: "0.06em", lineHeight: 1, color: `rgb(${RED})`, background: "rgba(4,6,5,0.9)", border: `8px solid rgb(${RED})`, padding: "18px 30px 6px", boxShadow: `0 0 44px rgba(${RED},0.6)`, display: "inline-block", whiteSpace: "nowrap" }}>{title}</span>
  );
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(4,6,5,0.5)", opacity: seg(t, at, at + 0.3) }} />
      {t >= sa && br < 1 && (
        <div style={{ position: "absolute", left: 40, width: 1000, top: 600, textAlign: "center", transform: `scale(${1.9 - 0.9 * p}) rotate(-7deg)`, opacity: Math.min(1, p * 2) }}>
          {br <= 0 ? stamp : SHARDS.map((c, i) => (
            <div key={i} style={{ position: i ? "absolute" : "relative", left: 0, right: 0, top: 0, clipPath: c, transform: `translate(${(rnd(i, 1) - 0.5) * 900 * br}px, ${(200 + 700 * rnd(i, 2)) * br * br - 120 * br}px) rotate(${(rnd(i, 3) - 0.5) * 140 * br}deg)`, opacity: 1 - br }}>{stamp}</div>
          ))}
        </div>
      )}
      {t >= ba + 0.12 && (
        <div style={{ position: "absolute", left: 60, width: 960, top: 590, textAlign: "center", transform: `scale(${1.6 - 0.6 * expo(seg(t, ba + 0.12, ba + 0.4))}) rotate(-3deg)`, zIndex: 5 }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 132, letterSpacing: "0.06em", lineHeight: 1, color: DD.void, background: `rgb(${G})`, border: `8px solid rgb(${G})`, padding: "18px 30px 6px", boxShadow: `0 0 50px rgba(${G},0.7)`, display: "inline-block", whiteSpace: "nowrap" }}>{stampText}</span>
        </div>
      )}
      <Sfx at={sa - 0.02} src={DSFX.slam} vol={0.42} />
      <Sfx at={ba - 0.02} src={DSFX.glitch} vol={0.4} />
      <Sfx at={ba + 0.1} src={DSFX.stingA} vol={0.42} />
      <Flash at={ba} tone="green" k={0.4} />
      <Shock at={ba + 0.12} x={CX} y={670} tone="green" r={700} />
    </>
  );
};

// ─── deal: an agreement solves it ────────────────────────────────────────
const DealMode: React.FC<Theatre> = ({ at, title = "IF BOTH SIDES AGREE…", aAt, stampAt, stampText = "PROBLEM SOLVED" }) => {
  const t = useT();
  const p = expo(seg(t, at + 0.15, at + 0.6));
  const sa = aAt ?? at + 1.2;
  const s1 = eo(seg(t, sa, sa + 0.5)), s2 = eo(seg(t, sa + 0.55, sa + 1.05));
  const da = stampAt ?? sa + 1.6;
  const done = t >= da;
  const k = eo(seg(t, at, at + 0.6));
  return (
    <>
      <Plate text={title} y={385} at={at + 0.05} size={62} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-(1 - k) * 300}px)`, opacity: k }}><Reel x={205} y={610} w={220} spin={(t - at) * (done ? 160 : 40)} /></div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - k) * 300}px)`, opacity: k }}><Cinema x={815} y={590} w={230} lit={done ? 1 : 0.35} c={GOLD} l1={done ? "NOW SHOWING" : ""} /></div>
      <div style={{ position: "absolute", left: CX - 175, top: 520, width: 320, height: 420, background: PAPER, borderRadius: 10, boxShadow: "0 20px 50px rgba(0,0,0,0.6)", transform: `translateY(${(1 - p) * -700}px) rotate(${-10 + 8 * p}deg)`, opacity: Math.min(1, p * 2) }}>
        <div style={{ textAlign: "center", marginTop: 22, fontFamily: ddFonts.display, fontSize: 54, letterSpacing: "0.1em", color: "#161815" }}>AGREEMENT</div>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ margin: "16px 30px 0", height: 10, borderRadius: 5, width: i === 4 ? 150 : 260, background: "#aaa594" }} />)}
        <svg width={320} height={120} viewBox="0 0 320 120" style={{ position: "absolute", left: 0, bottom: 26 }}>
          <path d="M26 96 L140 96 M180 96 L294 96" stroke="#5a5d55" strokeWidth={3} />
          <path d="M30 84 C 44 40, 56 100, 70 62 S 92 50, 100 80 S 124 60, 136 78" stroke="#14301f" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - s1)} />
          <path d="M184 80 C 196 44, 214 96, 226 58 S 250 92, 262 62 S 282 84, 290 70" stroke="#3a2406" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - s2)} />
        </svg>
        {done && <div style={{ position: "absolute", left: 95, top: 130, transform: `rotate(-14deg)` }}><Tick x={65} y={65} s={150} c={G} k={1.7 - 0.7 * expo(seg(t, da, da + 0.25))} /></div>}
      </div>
      <Label text="DISTRIBUTORS" x={205} y={860} at={at + 0.4} size={40} c={G} w={300} />
      <Label text="THEATRE OWNERS" x={828} y={860} at={at + 0.5} size={36} c={GOLD} w={240} />
      <Stamp text={stampText} at={da + 0.25} y={1040} size={88} c={G} fill rot={-3} />
      <Sfx at={at + 0.15} src={DSFX.whooshC} vol={0.3} />
      <Sfx at={sa} src={DSFX.tickA} vol={0.34} />
      <Sfx at={sa + 0.55} src={DSFX.tickC} vol={0.34} />
      <Sfx at={da - 0.02} src={DSFX.lock} vol={0.42} />
      <Sfx at={da + 0.22} src={DSFX.shimmer} vol={0.4} />
      <Flash at={da} tone="green" k={0.3} />
      <Shock at={da} x={CX} y={720} tone="green" r={620} />
    </>
  );
};

// ─── marquee: will it open on the day? ───────────────────────────────────
const MarqueeMode: React.FC<Theatre> = ({ at, title = "WILL IT RELEASE ON TIME?", date = "DEC 17", aAt, bAt, cAt }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.6));
  const qa = aAt ?? at + 1.6;
  const pa = bAt ?? 999;
  const m = io(seg(t, pa - 0.1, pa + 0.5));
  const ca = cAt ?? pa + 1.6;
  const cp = expo(seg(t, ca, ca + 0.35));
  const opts = [{ x: 325, text: "YES", sub: "ON TIME", c: G, a: pa + 0.35 }, { x: 745, text: "NO", sub: "DELAYED", c: RED, a: pa + 0.7 }];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 120 - 60 * m}px) scale(${1 - 0.42 * m})`, transformOrigin: "540px 430px" }}>
        <Cinema x={CX - 20} y={450} w={640} flicker={m < 0.5} lit={0.6} c={GOLD} l1="AVENGERS: DOOMSDAY" l2={date} />
      </div>
      {m < 0.3 && <BigQ x={770} y={400} at={qa} size={300} c={RED} />}
      {m > 0 && <Plate text={title} y={820} at={pa + 0.4} size={70} c={GOLD} />}
      {m > 0 && opts.map((o, i) => {
        const q = expo(seg(t, o.a, o.a + 0.35));
        if (q <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: o.x - 190, top: 915, width: 380, height: 170, borderRadius: 22, background: "rgba(10,15,12,0.96)", border: `5px solid rgb(${o.c})`, boxShadow: `0 0 ${24 + 14 * Math.sin(t * 5 + i * 2)}px rgba(${o.c},0.6)`, transform: `scale(${1.5 - 0.5 * q}) rotate(${i ? 2 : -2}deg)`, opacity: Math.min(1, q * 2), textAlign: "center" }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 96, lineHeight: "96px", letterSpacing: "0.08em", color: `rgb(${o.c})`, marginTop: 14 }}>{o.text}</div>
            <div style={{ fontFamily: ddFonts.display, fontSize: 36, lineHeight: "34px", letterSpacing: "0.14em", color: DD.white }}>{o.sub}</div>
            <Sfx at={o.a} src={i ? DSFX.tickC : DSFX.tickA} vol={0.4} />
          </div>
        );
      })}
      {cp > 0 && (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1128, textAlign: "center", transform: `translateY(${(1 - cp) * 30 + 6 * Math.sin(t * 6)}px)`, opacity: cp }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.14em", color: DD.void, background: DD.white, padding: "8px 26px 2px", borderRadius: 30, boxShadow: "0 0 26px rgba(255,255,255,0.5)" }}>COMMENT YOUR ANSWER ▼</span>
        </div>
      )}
      <Sfx at={at + 0.05} src={DSFX.swell} vol={0.3} />
      <Sfx at={qa - 0.02} src={DSFX.stingB} vol={0.42} />
      {bAt !== undefined && <Sfx at={pa - 0.1} src={DSFX.whooshB} vol={0.3} />}
      {bAt !== undefined && <Sfx at={ca} src={DSFX.click} vol={0.45} />}
    </>
  );
};

/** Drawn pieces for the Kerala theatre dispute, shown inside ddFull. */
export const TheatreBoard: React.FC<Theatre> = (o) => {
  const t = useT();
  if (t < o.at - 0.05 || (o.until !== undefined && t > o.until + 0.3)) return null;
  const a = eo(seg(t, o.at, o.at + 0.4));
  const M = { map: MapMode, calendar: CalendarMode, versus: VersusMode, flow: FlowMode, ticket: TicketMode, gate: GateMode, split: SplitMode, tug: TugMode, week2: Week2Mode, phones: PhonesMode, cancelled: CancelledMode, deal: DealMode, marquee: MarqueeMode }[o.mode] ?? MapMode;
  const tint = o.mode === "calendar" || o.mode === "versus" || o.mode === "week2" || o.mode === "gate" ? RED : o.mode === "ticket" || o.mode === "split" || o.mode === "flow" || o.mode === "marquee" || o.mode === "phones" ? GOLD : G;
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: o.until !== undefined ? 1 - seg(t, o.until, o.until + 0.3) : 1 }}>
      {!o.clear && <Void a={a} t={t} at={o.at} c={tint} />}
      <AbsoluteFill style={{ transform: `scale(${1 + 0.02 * Math.min(t - o.at, 10)})`, transformOrigin: "50% 42%" }}>
        <M {...o} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
