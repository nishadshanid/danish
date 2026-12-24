import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, io, lerp, seg, Sfx, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* Avengers: Doomsday spoiler-free review SHORT (dd-review-short, 2026-12-17). The long review has its own file, doomsdayReview.tsx.
   Drawn pieces ddFull shows through the prop `review` (all times shot-relative):
     spoiler  : (clear, over footage) a "SPOILERS" shield gets struck out (aAt)
     reviews  : review cards with low stars and doubts pile in (times[])
     sweep    : the same pile sits there; at aAt the cards slide down into a "LATER" box, the lid shuts at bAt
     ticket   : the closed box sits low; a clean ticket rises at aAt
     meter    : (clear, over footage) a "YOU'LL LOVE IT" meter fills from aAt
     expect   : an expectations checklist; items appear at times[], each is struck out at strikes[]
     steps    : a staircase: DOOMSDAY 2026 lights (aAt), SECRET WARS 2027 glows at the top (bAt), a marker climbs (cAt)
     lens     : (clear, over footage) the picture goes grey, a lens slides in at aAt and shows it in full colour
     infinity : a premium screen (still = media) with an INFINITY VISION · CERTIFIED seal (aAt); type only, no logo copies
     postcredit: a normal screen rolls credits; a POST-CREDIT SCENE card appears (aAt), glitches to MISSING? (bAt), REPORTS chip (cAt)
     choose   : "BEFORE YOU BOOK" checklist: two ticks (aAt, bAt)
     ytcard   : the detailed-review video card on YouTube (thumbnail = media); tapAt = a finger taps it
     finale   : (clear, over footage) three ticks: NO SPOILERS / NO HIGH EXPECTATIONS / JUST ENJOY (times[])
   Board area: y 400–1180, text right edge ≤ 920 (safe zones). */

const G = RGB.glow;
const RED = "255,74,74";
const GOLD = "255,196,90";
const YT_RED = "255,51,51";
const CX = 540;

export type Review = {
  mode: "spoiler" | "reviews" | "sweep" | "ticket" | "meter" | "expect" | "steps" | "lens" | "infinity" | "postcredit" | "choose" | "ytcard" | "finale";
  at?: number; until?: number; clear?: boolean;
  aAt?: number; bAt?: number; cAt?: number; tapAt?: number;
  times?: number[]; strikes?: number[];
  media?: string; // a still under public/doomsday/
  chip?: string;
};

const Void: React.FC<{ c?: string }> = ({ c = G }) => (
  <AbsoluteFill style={{ background: `radial-gradient(85% 55% at 50% 42%, rgba(${c},0.15), rgba(4,6,5,0.98) 72%)` }} />
);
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
const Chip: React.FC<{ text: string; x: number; y: number; at: number; c?: string; size?: number }> = ({ text, x, y, at, c = G, size = 44 }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.3));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${1.4 - 0.4 * p})`, opacity: p, fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.12em", lineHeight: 1, color: DD.void, background: `rgb(${c})`, padding: "10px 20px 4px", boxShadow: `0 0 30px rgba(${c},0.6)`, whiteSpace: "nowrap" }}>{text}</div>;
};
const Tick: React.FC<{ x: number; y: number; at: number; size?: number; c?: string }> = ({ x, y, at, size = 84, c = G }) => {
  const t = useT();
  if (t < at) return null;
  const k = expo(seg(t, at, at + 0.3));
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: `rgb(${c})`, color: DD.void, fontSize: size * 0.68, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.latin, transform: `scale(${k})`, boxShadow: `0 0 26px rgba(${c},0.8)` }}>✓</div>;
};
const Stars: React.FC<{ n: number; size?: number }> = ({ n, size = 40 }) => (
  <span style={{ fontSize: size, letterSpacing: 4, lineHeight: 1 }}>
    {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ color: i < n ? `rgb(${GOLD})` : "rgba(255,255,255,0.18)" }}>★</span>)}
  </span>
);

// ─── spoiler shield (over footage) ───────────────────────────────────────
const Spoiler: React.FC<Review> = ({ aAt = 0.6 }) => {
  const t = useT();
  const p = expo(seg(t, 0.1, 0.5));
  const s = eo(seg(t, aAt, aAt + 0.25));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(55% 32% at 50% 40%, rgba(4,6,5,0.7), rgba(4,6,5,0) 80%)", opacity: p }} />
      <div style={{ position: "absolute", left: CX - 210, top: 500, width: 420, height: 300, opacity: p, transform: `scale(${1.2 - 0.2 * p})` }}>
        <div style={{ position: "absolute", inset: 0, border: `8px solid rgb(${RED})`, borderRadius: 26, background: "rgba(20,6,6,0.75)", boxShadow: `0 0 50px rgba(${RED},0.5)`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontSize: 90, lineHeight: 1 }}>⚠</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.1em", color: `rgb(${RED})`, lineHeight: 1, marginTop: 6 }}>SPOILERS</div>
        </div>
        <svg width={420} height={300} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={-30} y1={-30} x2={-30 + 480 * s} y2={-30 + 360 * s} stroke={DD.glow} strokeWidth={22} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${DD.glow})` }} />
        </svg>
      </div>
      <Sfx at={aAt - 0.02} src={DSFX.slashA} vol={0.5} />
    </AbsoluteFill>
  );
};

// ─── review cards ────────────────────────────────────────────────────────
const CARDS = [
  { stars: 2, text: "Overhyped?", who: "@moviefan_22" },
  { stars: 3, text: "Too slow in parts?", who: "@marvelwatcher" },
  { stars: 1, text: "Not what I expected!", who: "@cinema.talks" },
  { stars: 2, text: "Too many characters?", who: "@reelreviewz" },
  { stars: 3, text: "Mixed feelings…", who: "@popcorn.club" },
];
const cardPos = (i: number) => ({ x: [90, 180, 120, 200, 110][i], y: [420, 560, 700, 840, 980][i], r: [-3, 2.5, -1.5, 3, -2][i] });
const Card: React.FC<{ i: number; p: number; dx?: number; dy?: number; sc?: number; o?: number }> = ({ i, p, dx = 0, dy = 0, sc = 1, o = 1 }) => {
  const c = CARDS[i], q = cardPos(i);
  return (
    <div style={{ position: "absolute", left: q.x + dx, top: q.y + dy + (1 - p) * 80, width: 760, height: 150, opacity: Math.min(1, p * 1.6) * o, transform: `rotate(${q.r}deg) scale(${(0.9 + 0.1 * p) * sc})`, transformOrigin: "50% 50%",
      background: "linear-gradient(90deg, rgba(14,20,17,0.97), rgba(9,13,11,0.95))", border: `3px solid rgba(${RGB.steel},0.35)`, borderLeft: `10px solid rgb(${c.stars <= 2 ? RED : GOLD})`, borderRadius: 20, boxShadow: "0 20px 50px rgba(0,0,0,0.65)", padding: "20px 28px", boxSizing: "border-box" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Stars n={c.stars} size={42} />
        <span style={{ fontFamily: ddFonts.latin, fontSize: 26, color: "#8E9A94" }}>{c.who}</span>
      </div>
      <div style={{ fontFamily: ddFonts.latin, fontWeight: 800, fontSize: 50, color: DD.white, marginTop: 10, lineHeight: 1 }}>{c.text}</div>
    </div>
  );
};
const Reviews: React.FC<Review> = ({ times = [0.2, 0.7, 1.2, 1.7, 2.2] }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Void />
      {CARDS.map((_, i) => (t >= times[i] - 0.02 ? <Card key={i} i={i} p={expo(seg(t, times[i], times[i] + 0.4))} /> : null))}
      {times.map((a, i) => <Sfx key={i} at={a - 0.02} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.32} />)}
    </AbsoluteFill>
  );
};

/** the "LATER" box (front face + lid) */
const BOXY = 1010, BOXW = 560, BOXH = 200;
const Box: React.FC<{ lid: number; o?: number; y?: number; s?: number }> = ({ lid, o = 1, y = BOXY, s = 1 }) => (
  <div style={{ position: "absolute", left: CX - BOXW / 2, top: y, width: BOXW, height: BOXH, opacity: o, transform: `scale(${s})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: -20, width: BOXW + 40, top: -26, height: 30, background: "#2A3330", border: `3px solid rgba(${RGB.steel},0.6)`, borderRadius: 8, transformOrigin: "0% 100%", transform: `rotate(${lerp(-62, 0, lid)}deg)` }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #26302C, #151C19)", border: `3px solid rgba(${RGB.steel},0.6)`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.7)" }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.16em", color: DD.steel, lineHeight: 1, paddingTop: 10 }}>LATER</span>
    </div>
  </div>
);
const Sweep: React.FC<Review> = ({ aAt = 0.8, bAt = 2.2 }) => {
  const t = useT();
  const bx = expo(seg(t, aAt - 0.5, aAt));
  const lid = eo(seg(t, bAt, bAt + 0.25));
  return (
    <AbsoluteFill>
      <Void />
      {CARDS.map((_, i) => {
        const a = aAt + i * 0.16;
        const k = io(seg(t, a, a + 0.5));
        if (k >= 1) return null;
        const q = cardPos(i);
        return <Card key={i} i={i} p={1} dx={(CX - 380 - q.x) * k} dy={(BOXY + 40 - q.y) * k} sc={1 - 0.55 * k} o={1 - seg(k, 0.8, 1)} />;
      })}
      <div style={{ opacity: bx, transform: `translateY(${(1 - bx) * 200}px)`, position: "absolute", inset: 0 }}><Box lid={lid} /></div>
      {CARDS.map((_, i) => <Sfx key={i} at={aAt + i * 0.16 + 0.35} src={[DSFX.whooshA, DSFX.whooshB, DSFX.whooshC, DSFX.whooshD, DSFX.whooshA][i]} vol={0.18} />)}
      <Sfx at={bAt + 0.2} src={DSFX.lock} vol={0.5} />
    </AbsoluteFill>
  );
};
const Ticket: React.FC<Review> = ({ aAt = 0.4 }) => {
  const t = useT();
  const k = expo(seg(t, aAt, aAt + 0.6));
  return (
    <AbsoluteFill>
      <Void />
      <Box lid={1} o={0.55} y={1060} s={0.6} />
      <div style={{ position: "absolute", left: CX - 380, top: 470 + (1 - k) * 420, width: 760, height: 380, opacity: Math.min(1, k * 2), transform: `rotate(${(1 - k) * 8 - 2}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: `linear-gradient(135deg, rgba(${G},0.95), rgba(31,122,77,0.95))`, boxShadow: `0 0 70px rgba(${G},0.5), 0 30px 70px rgba(0,0,0,0.7)`,
          WebkitMaskImage: "radial-gradient(circle at 0% 50%, transparent 40px, #000 41px), radial-gradient(circle at 100% 50%, transparent 40px, #000 41px)", WebkitMaskComposite: "source-in", maskComposite: "intersect" }} />
        <div style={{ position: "absolute", left: 80, right: 80, top: 50, textAlign: "center", color: DD.void }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.3em", lineHeight: 1 }}>ADMIT ONE</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 80, letterSpacing: "0.03em", lineHeight: 1, marginTop: 24, whiteSpace: "nowrap" }}>AVENGERS: DOOMSDAY</div>
          <div style={{ borderTop: `4px dashed rgba(4,6,5,0.5)`, margin: "26px 0 18px" }} />
          <div style={{ fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.12em", lineHeight: 1, whiteSpace: "nowrap" }}>OPEN MIND · NO PRE-JUDGING</div>
        </div>
      </div>
      <Sfx at={aAt} src={DSFX.whooshB} vol={0.3} />
      <Sfx at={aAt + 0.5} src={DSFX.shimmer} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── love meter (over footage) ───────────────────────────────────────────
const Meter: React.FC<Review> = ({ aAt = 0.4 }) => {
  const t = useT();
  const p = expo(seg(t, aAt - 0.3, aAt + 0.1));
  const f = io(seg(t, aAt, aAt + 1.2));
  const full = t >= aAt + 1.2;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 120, width: 840, top: 940, opacity: p }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 48, letterSpacing: "0.16em", color: DD.white, lineHeight: 1, marginBottom: 14, textShadow: "0 3px 12px rgba(0,0,0,0.9)", display: "flex", justifyContent: "space-between" }}>
          <span>YOU'LL LOVE IT</span><span style={{ color: DD.glow }}>{Math.round(f * 100)}%</span>
        </div>
        <div style={{ height: 44, borderRadius: 22, background: "rgba(4,6,5,0.8)", border: `3px solid rgba(${RGB.steel},0.6)`, overflow: "hidden" }}>
          <div style={{ width: `${f * 100}%`, height: "100%", background: `linear-gradient(90deg, rgb(31,122,77), rgb(${G}))`, boxShadow: `0 0 30px rgba(${G},0.8)` }} />
        </div>
      </div>
      {full && <Shock at={aAt + 1.2} x={CX} y={1000} r={600} />}
      <Sfx at={aAt} src={DSFX.riserShort ?? DSFX.shimmer} vol={0.28} />
      <Sfx at={aAt + 1.2} src={DSFX.spark} vol={0.45} />
    </AbsoluteFill>
  );
};

// ─── expectations checklist ──────────────────────────────────────────────
const EXP = ["CAMEOS EVERYWHERE", "A SURPRISE IN EVERY SCENE"];
const Expect: React.FC<Review> = ({ times = [0.4, 2.6], strikes = [1.6, 3.8], aAt = 5.5 }) => {
  const t = useT();
  const hp = expo(seg(t, 0, 0.4));
  return (
    <AbsoluteFill>
      <Void c={RED} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", opacity: hp, fontFamily: ddFonts.display, fontSize: 60, letterSpacing: "0.18em", color: DD.steel }}>DON'T GO IN EXPECTING…</div>
      {EXP.map((s, i) => {
        if (t < times[i]) return null;
        const p = expo(seg(t, times[i], times[i] + 0.4));
        const k = eo(seg(t, strikes[i], strikes[i] + 0.3));
        const y = 560 + i * 210;
        return (
          <div key={i} style={{ position: "absolute", left: 100, width: 880, top: y, height: 170, opacity: p, transform: `translateX(${(1 - p) * -80}px)`, background: "rgba(14,20,17,0.95)", border: `3px solid rgba(${k > 0 ? RED : RGB.steel},${k > 0 ? 0.9 : 0.4})`, borderRadius: 22, display: "flex", alignItems: "center", gap: 30, padding: "0 34px", boxSizing: "border-box" }}>
            <div style={{ width: 80, height: 80, borderRadius: 14, border: `5px solid rgba(${RGB.steel},0.7)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, color: `rgb(${RED})`, fontWeight: 900, fontFamily: ddFonts.latin }}>{k > 0.5 ? "✕" : ""}</div>
            <div style={{ position: "relative", fontFamily: ddFonts.display, fontSize: s.length > 20 ? 66 : 76, letterSpacing: "0.05em", lineHeight: 1, paddingTop: 8, color: k > 0.5 ? "#7D8883" : DD.white }}>
              {s}
              <div style={{ position: "absolute", left: -6, top: "52%", height: 9, width: `${k * 104}%`, background: `rgb(${RED})`, boxShadow: `0 0 14px rgba(${RED},0.8)`, borderRadius: 5 }} />
            </div>
          </div>
        );
      })}
      <Big text="JUST WATCH THE MOVIE" y={1030} at={aAt} size={78} />
      {times.map((a, i) => <Sfx key={`a${i}`} at={a} src={i ? DSFX.tickB : DSFX.tickA} vol={0.32} />)}
      {strikes.map((a, i) => <Sfx key={`s${i}`} at={a} src={i ? DSFX.slashB : DSFX.slashA} vol={0.42} />)}
      <Sfx at={aAt} src={DSFX.stingA} vol={0.42} />
    </AbsoluteFill>
  );
};

// ─── staircase to Secret Wars ────────────────────────────────────────────
const Steps: React.FC<Review> = ({ aAt = 0.5, bAt = 1.6, cAt }) => {
  const t = useT();
  const n = 5;
  const base = { x: 150, y: 1120 }, sw = 150, sh = 120;
  const climb = cAt !== undefined ? io(seg(t, cAt, cAt + 2.2)) : 0;
  const lit = expo(seg(t, aAt, aAt + 0.4));
  const top = expo(seg(t, bAt, bAt + 0.5));
  const mx = base.x + 40 + climb * (n - 1) * sw + 40, my = base.y - sh - climb * (n - 1) * sh - 50;
  return (
    <AbsoluteFill>
      <Void />
      {/* the stairs */}
      {new Array(n).fill(0).map((_, i) => {
        const p = expo(seg(t, i * 0.08, i * 0.08 + 0.4));
        const first = i === 0, last = i === n - 1;
        const c = first ? (lit > 0 ? G : RGB.steel) : last ? GOLD : RGB.steel;
        const glow = first ? lit : last ? top : 0;
        return (
          <div key={i} style={{ position: "absolute", left: base.x + i * sw, top: base.y - (i + 1) * sh, width: sw + (last ? 120 : 0), height: (i + 1) * sh, opacity: p,
            background: `linear-gradient(180deg, rgba(${c},${0.18 + 0.4 * glow}), rgba(10,14,12,0.95) 30%)`, borderTop: `6px solid rgba(${c},${0.5 + 0.5 * glow})`, boxShadow: glow ? `0 -10px 40px rgba(${c},${0.6 * glow})` : undefined }} />
        );
      })}
      {/* labels */}
      {lit > 0 && (
        <div style={{ position: "absolute", left: 90, top: base.y - sh - 170, opacity: lit, transform: `translateY(${(1 - lit) * 30}px)` }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 70, color: DD.white, lineHeight: 1, textShadow: `0 0 24px rgba(${G},0.8)` }}>DOOMSDAY</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.16em", color: DD.glow, lineHeight: 1.1 }}>2026 · STEP 1</div>
        </div>
      )}
      {top > 0 && (
        <div style={{ position: "absolute", left: 500, width: 520, top: 290, textAlign: "center", opacity: top, transform: `scale(${1.3 - 0.3 * top})` }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 96, color: `rgb(${GOLD})`, lineHeight: 1, textShadow: `0 0 40px rgba(${GOLD},0.9)` }}>SECRET WARS</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.2em", color: DD.white, lineHeight: 1.1 }}>2027 · THE BIG EVENT</div>
        </div>
      )}
      {top > 0 && <AbsoluteFill style={{ background: `radial-gradient(30% 18% at 78% 30%, rgba(${GOLD},0.35), rgba(0,0,0,0) 70%)`, opacity: top * (0.8 + 0.2 * Math.sin(t * 5)) }} />}
      {/* the climber */}
      {cAt !== undefined && t >= cAt - 0.3 && (
        <div style={{ position: "absolute", left: mx - 30, top: my - 30 - Math.abs(Math.sin(climb * Math.PI * (n - 1))) * 40, width: 60, height: 60, borderRadius: "50%", background: DD.glow, boxShadow: `0 0 40px ${DD.glow}, 0 0 80px rgba(${G},0.6)`, opacity: expo(seg(t, cAt - 0.3, cAt)) }} />
      )}
      <Sfx at={aAt} src={DSFX.hitA} vol={0.35} />
      <Sfx at={bAt} src={DSFX.shimmer} vol={0.4} />
      {cAt !== undefined && [0, 1, 2, 3].map((k) => <Sfx key={k} at={cAt + 0.3 + k * 0.55} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA][k]} vol={0.28} />)}
    </AbsoluteFill>
  );
};

// ─── lens (over footage) ─────────────────────────────────────────────────
const Lens: React.FC<Review> = ({ aAt = 0.6 }) => {
  const t = useT();
  const g = eo(seg(t, 0, 0.4));
  const k = expo(seg(t, aAt, aAt + 0.7));
  const r = 300 + 40 * Math.sin(t * 1.5) * k;
  const lx = lerp(1300, CX, k), ly = 820;
  const hole = `radial-gradient(circle ${r}px at ${lx}px ${ly}px, transparent ${r - 2}px, #000 ${r}px)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backdropFilter: `grayscale(${g}) brightness(${1 - 0.5 * g})`, WebkitBackdropFilter: `grayscale(${g}) brightness(${1 - 0.5 * g})`, WebkitMaskImage: hole, maskImage: hole }} />
      {k > 0 && (
        <div style={{ position: "absolute", left: lx - r - 18, top: ly - r - 18, width: 2 * r + 36, height: 2 * r + 36, borderRadius: "50%", border: `18px solid #1A2420`, boxShadow: `0 0 0 4px ${DD.glow}, inset 0 0 0 4px rgba(${RGB.steel},0.6), 0 0 60px rgba(${G},0.6)` }}>
          <div style={{ position: "absolute", left: "50%", top: -64, transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.14em", color: DD.void, background: DD.glow, padding: "8px 18px 2px" }}>SECRET WARS INTRO</div>
        </div>
      )}
      <Sfx at={aAt} src={DSFX.whooshD} vol={0.35} />
      <Sfx at={aAt + 0.6} src={DSFX.shimmer} vol={0.3} />
    </AbsoluteFill>
  );
};

// ─── premium screen ──────────────────────────────────────────────────────
const Screen: React.FC<{ media?: string; y: number; dim?: number; children?: React.ReactNode; tag?: string; tagC?: string; at?: number }> = ({ media, y, dim = 0, children, tag, tagC = G, at = 0 }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.5));
  return (
    <div style={{ position: "absolute", left: 70, top: y, width: 940, height: 420, opacity: p, transform: `perspective(1400px) rotateX(${(1 - p) * 20}deg) scale(${0.94 + 0.06 * p})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50% / 7%", overflow: "hidden", background: "#000", boxShadow: `0 0 0 4px rgba(${RGB.steel},0.5), 0 0 90px rgba(${tagC},0.35), 0 40px 90px rgba(0,0,0,0.85)` }}>
        {media && <Img src={staticFile(`doomsday/${media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${1 - dim})` }} />}
        {children}
      </div>
      {tag && <div style={{ position: "absolute", left: 30, top: -66, fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.16em", color: DD.void, background: `rgb(${tagC})`, padding: "8px 16px 2px" }}>{tag}</div>}
    </div>
  );
};
const Seats: React.FC = () => (
  <div style={{ position: "absolute", left: 40, right: 40, top: 1000, height: 170, overflow: "hidden" }}>
    {[0, 1, 2].map((row) => (
      <div key={row} style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: row ? 8 : 0, transform: `scale(${1 + row * 0.1})` }}>
        {new Array(12).fill(0).map((_, i) => <div key={i} style={{ width: 64, height: 44, borderRadius: "16px 16px 6px 6px", background: "#12201A", border: `2px solid rgba(${G},0.25)` }} />)}
      </div>
    ))}
  </div>
);
const Infinity_: React.FC<Review> = ({ media, aAt = 0.8 }) => {
  const t = useT();
  const k = expo(seg(t, aAt, aAt + 0.45));
  return (
    <AbsoluteFill>
      <Void c={GOLD} />
      <Screen media={media} y={440} tag="PREMIUM SCREEN" tagC={GOLD} />
      <Seats />
      {k > 0 && (
        <div style={{ position: "absolute", left: CX - 190, top: 700, width: 380, height: 380, transform: `scale(${1.6 - 0.6 * k}) rotate(${(1 - k) * -40}deg)`, opacity: Math.min(1, k * 2) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #2A2416, #0B0906 70%)", border: `10px solid rgb(${GOLD})`, boxShadow: `0 0 60px rgba(${GOLD},0.7), inset 0 0 0 8px rgba(${GOLD},0.25)` }} />
          <svg viewBox="0 0 380 380" style={{ position: "absolute", inset: 0 }}>
            <defs><path id="rv-arc" d="M 60 190 A 130 130 0 0 1 320 190" /></defs>
            <text fontFamily="Bebas Neue" fontSize={40} letterSpacing={8} fill={`rgb(${GOLD})`}><textPath href="#rv-arc" startOffset="50%" textAnchor="middle">CERTIFIED</textPath></text>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: ddFonts.display, lineHeight: 0.95, color: DD.white }}>
            <div style={{ fontSize: 84, letterSpacing: "0.04em" }}>INFINITY</div>
            <div style={{ fontSize: 60, letterSpacing: "0.2em", color: `rgb(${GOLD})` }}>VISION</div>
          </div>
        </div>
      )}
      <Sfx at={aAt} src={DSFX.stingB} vol={0.45} />
      <Sfx at={aAt + 0.3} src={DSFX.shimmer} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── post-credit missing ─────────────────────────────────────────────────
const CREDITS = ["VISUAL EFFECTS", "MUSIC", "EDITED BY", "STUNTS", "SOUND", "CAMERA", "COSTUMES", "PRODUCTION DESIGN", "CASTING", "MAKEUP", "LIGHTING", "SPECIAL THANKS"];
const PostCredit: React.FC<Review> = ({ aAt = 1.0, bAt = 2.0, cAt = 2.6 }) => {
  const t = useT();
  const card = expo(seg(t, aAt, aAt + 0.35));
  const gl = t >= bAt;
  const jit = gl && t < bAt + 0.35 ? Math.sin(t * 90) * 14 : 0;
  return (
    <AbsoluteFill>
      <Void />
      <Screen y={440} tag="NORMAL SCREEN" tagC={RGB.steel}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 420 - t * 120, textAlign: "center", fontFamily: ddFonts.latin, color: "#C9D1CC", opacity: 1 - card * 0.7 }}>
          {CREDITS.map((c, i) => (
            <div key={i} style={{ marginBottom: 26 }}>
              <div style={{ fontSize: 20, letterSpacing: "0.2em", color: "#7D8883" }}>{c}</div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 8 }}>{[0, 1].map((k) => <div key={k} style={{ width: 120 + ((i * 37 + k * 53) % 90), height: 14, borderRadius: 7, background: "rgba(201,209,204,0.35)" }} />)}</div>
            </div>
          ))}
        </div>
        {card > 0 && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: card }}>
            <div style={{ transform: `translateX(${jit}px) scale(${1.2 - 0.2 * card})`, fontFamily: ddFonts.display, fontSize: gl ? 150 : 92, letterSpacing: "0.08em", lineHeight: 1, color: gl ? `rgb(${RED})` : DD.white,
              textShadow: gl ? `${jit / 2}px 0 0 rgba(0,255,220,0.7), ${-jit / 2}px 0 0 rgba(255,0,80,0.7), 0 0 40px rgba(${RED},0.7)` : `0 0 30px rgba(${G},0.7)` }}>
              {gl ? "MISSING?" : "POST-CREDIT SCENE"}
            </div>
          </AbsoluteFill>
        )}
        {gl && t < bAt + 0.4 && <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 3px, transparent 3px 7px)`, transform: `translateY(${(t * 400) % 14}px)` }} />}
      </Screen>
      <Seats />
      <Chip text="REPORTS" x={CX} y={900} at={cAt} c={GOLD} size={52} />
      <Sfx at={aAt} src={DSFX.whooshC} vol={0.3} />
      <Sfx at={bAt} src={DSFX.glitch ?? DSFX.hitB} vol={0.45} />
      <Sfx at={cAt} src={DSFX.tickC} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── before you book ─────────────────────────────────────────────────────
const Choose: React.FC<Review> = ({ aAt = 0.8, bAt = 1.8 }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.45));
  const rows = [["INFINITY VISION SCREEN", aAt], ["POST-CREDIT SCENE", bAt]] as const;
  return (
    <AbsoluteFill>
      <Void />
      <div style={{ position: "absolute", left: 110, width: 860, top: 450 + (1 - p) * 60, height: 620, opacity: p, borderRadius: 30, background: "linear-gradient(180deg, rgba(16,24,20,0.98), rgba(8,12,10,0.98))", border: `4px solid rgba(${G},0.7)`, boxShadow: `0 0 60px rgba(${G},0.3), 0 30px 70px rgba(0,0,0,0.7)` }}>
        <div style={{ textAlign: "center", marginTop: 50, fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.1em", color: DD.white, lineHeight: 1 }}>BEFORE YOU BOOK</div>
        <div style={{ textAlign: "center", marginTop: 10, fontFamily: ddFonts.ml, fontSize: 44, color: DD.glow }}>തിയേറ്റർ തിരഞ്ഞെടുക്കുമ്പോൾ</div>
        {rows.map(([s, a], i) => (
          <div key={i} style={{ position: "absolute", left: 60, right: 60, top: 260 + i * 160, height: 130, borderRadius: 20, background: t >= a ? `rgba(${G},0.12)` : "rgba(255,255,255,0.04)", border: `3px solid rgba(${t >= a ? G : RGB.steel},${t >= a ? 0.8 : 0.3})`, display: "flex", alignItems: "center", paddingLeft: 140 }}>
            <span style={{ fontFamily: ddFonts.display, fontSize: 58, letterSpacing: "0.05em", color: DD.white, lineHeight: 1, paddingTop: 6 }}>{s}</span>
            <div style={{ position: "absolute", left: 30, top: 25, width: 80, height: 80, borderRadius: 16, border: `5px solid rgba(${RGB.steel},0.6)` }} />
          </div>
        ))}
      </div>
      <Tick x={110 + 60 + 70} y={450 + 260 + 65} at={aAt} size={92} />
      <Tick x={110 + 60 + 70} y={450 + 420 + 65} at={bAt} size={92} />
      <Sfx at={aAt} src={DSFX.lock} vol={0.42} />
      <Sfx at={bAt} src={DSFX.tickB} vol={0.42} />
    </AbsoluteFill>
  );
};

// ─── the detailed-review card on YouTube ────────────────────────────────
const Finger: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const t = useT();
  if (t < at - 0.45) return null;
  const k = eo(seg(t, at - 0.45, at));
  const press = t >= at && t < at + 0.18;
  const ring = seg(t, at, at + 0.5);
  return (
    <>
      {t >= at && <div style={{ position: "absolute", left: x - 70 * (0.4 + ring), top: y - 70 * (0.4 + ring), width: 140 * (0.4 + ring), height: 140 * (0.4 + ring), borderRadius: "50%", border: "5px solid #fff", opacity: 1 - ring }} />}
      <div style={{ position: "absolute", left: x - 10 + (1 - k) * 220, top: y - 10 + (1 - k) * 260, fontSize: 120, transform: `scale(${press ? 0.88 : 1})`, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.7))" }}>👆</div>
    </>
  );
};
const YtCard: React.FC<Review> = ({ media, tapAt, aAt, chip }) => {
  const t = useT();
  const p = expo(seg(t, 0, 0.5));
  const W = 960, H = 540;
  const pulse = 1 + 0.06 * Math.max(0, Math.sin(t * 6));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0F0F0F" }} />
      <div style={{ position: "absolute", left: 60, top: 380, display: "flex", alignItems: "center", gap: 14, opacity: p }}>
        <div style={{ width: 70, height: 50, borderRadius: 14, background: `rgb(${YT_RED})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderLeft: "22px solid #fff", borderTop: "14px solid transparent", borderBottom: "14px solid transparent", marginLeft: 6 }} />
        </div>
        <span style={{ fontFamily: ddFonts.latin, fontWeight: 800, fontSize: 46, color: "#fff", letterSpacing: "-0.02em" }}>YouTube</span>
      </div>
      <div style={{ position: "absolute", left: 60, top: 470 + (1 - p) * 80, width: W, opacity: p }}>
        <div style={{ position: "relative", width: W, height: H, borderRadius: 22, overflow: "hidden", boxShadow: `0 0 0 3px rgba(255,255,255,0.12), 0 0 70px rgba(${G},0.3)` }}>
          {media && <Img src={staticFile(`doomsday/${media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.62) saturate(1.1)" }} />}
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,6,5,0.85) 0%, rgba(4,6,5,0.2) 70%)" }} />
          <div style={{ position: "absolute", left: 44, top: 120, fontFamily: ddFonts.display, lineHeight: 0.92 }}>
            <div style={{ fontSize: 70, color: DD.white, letterSpacing: "0.04em" }}>AVENGERS: DOOMSDAY</div>
            <div style={{ fontSize: 150, color: DD.glow, textShadow: `0 0 30px rgba(${G},0.6)` }}>DETAILED</div>
            <div style={{ fontSize: 150, color: DD.white }}>REVIEW</div>
          </div>
          {tapAt !== undefined && t >= tapAt && <AbsoluteFill style={{ background: "rgba(0,0,0,0.25)" }} />}
          <div style={{ position: "absolute", right: 60, top: H / 2 - 60, width: 160, height: 120, borderRadius: 30, background: `rgb(${YT_RED})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pulse})`, boxShadow: `0 0 40px rgba(${YT_RED},0.6)` }}>
            <div style={{ width: 0, height: 0, borderLeft: "50px solid #fff", borderTop: "32px solid transparent", borderBottom: "32px solid transparent", marginLeft: 12 }} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 26 }}>
          <Img src={staticFile("brand/logo.png")} style={{ width: 96, height: 96, borderRadius: "50%", background: "#fff", objectFit: "cover" }} />
          <div style={{ width: 760 }}>
            <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 42, lineHeight: 1.25, color: "#fff" }}>Avengers: Doomsday Detailed Review | Malayalam</div>
            <div style={{ fontFamily: ddFonts.latin, fontSize: 32, color: "#AAAAAA", marginTop: 8 }}>Danish of All Trades · Already uploaded</div>
          </div>
        </div>
      </div>
      {aAt !== undefined && <Chip text={chip ?? "WATCH IT NOW"} x={CX} y={1170} at={aAt} size={56} />}
      {tapAt !== undefined && <Finger x={60 + W - 140} y={470 + H / 2} at={tapAt} />}
      {tapAt !== undefined && <Sfx at={tapAt} src={DSFX.click ?? DSFX.tickA} vol={0.45} />}
      {aAt !== undefined && <Sfx at={aAt} src={DSFX.stingB} vol={0.35} />}
    </AbsoluteFill>
  );
};

// ─── finale ticks (over footage) ─────────────────────────────────────────
const FIN = ["NO SPOILERS", "NO HIGH EXPECTATIONS", "JUST ENJOY"];
const Finale: React.FC<Review> = ({ times = [0.3, 1.0, 1.7] }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,6,5,0.75), rgba(4,6,5,0.1) 80%)", opacity: eo(seg(t, 0, 0.4)) }} />
      {FIN.map((s, i) => {
        if (t < times[i]) return null;
        const p = expo(seg(t, times[i], times[i] + 0.35));
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: 560 + i * 150, display: "flex", alignItems: "center", gap: 30, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
            <div style={{ width: 92, height: 92, borderRadius: "50%", background: DD.glow, color: DD.void, fontSize: 62, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.latin, boxShadow: `0 0 30px rgba(${G},0.8)` }}>✓</div>
            <span style={{ fontFamily: ddFonts.display, fontSize: 82, letterSpacing: "0.05em", color: DD.white, lineHeight: 1, paddingTop: 8, textShadow: "0 4px 16px rgba(0,0,0,0.9)" }}>{s}</span>
          </div>
        );
      })}
      {times.map((a, i) => <Sfx key={i} at={a} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.4} />)}
    </AbsoluteFill>
  );
};

export const ReviewBoard: React.FC<Review> = (pr) => {
  const t = useT();
  if (pr.at !== undefined && t < pr.at - 0.05) return null;
  const out = pr.until !== undefined ? 1 - seg(t, pr.until, pr.until + 0.3) : 1;
  if (out <= 0) return null;
  const M = { spoiler: Spoiler, reviews: Reviews, sweep: Sweep, ticket: Ticket, meter: Meter, expect: Expect, steps: Steps, lens: Lens, infinity: Infinity_, postcredit: PostCredit, choose: Choose, ytcard: YtCard, finale: Finale }[pr.mode];
  // drawn boards keep a slow push-in + drift so nothing ever sits still (freezedetect / "stuck" look); over-footage modes don't need it
  const overFootage = pr.mode === "spoiler" || pr.mode === "meter" || pr.mode === "lens" || pr.mode === "finale";
  const tt = Math.max(0, t - (pr.at ?? 0));
  const tf = overFootage ? undefined : `scale(${1 + 0.009 * tt}) translateY(${Math.sin(tt * 0.9) * 6}px)`;
  return <AbsoluteFill style={{ opacity: out, transform: tf }}><M {...pr} /></AbsoluteFill>;
};
