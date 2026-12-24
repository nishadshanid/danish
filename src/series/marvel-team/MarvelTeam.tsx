import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import "../../fonts";
import { CtaButton } from "../../overlay/Overlays";
import editJson from "./edit.json";

/* marvel-team — couple game Reel: "Build the strongest team · Marvel edition".
   Top half: game graphics (title → reveal card per pick → pick board → recap → end card).
   Bottom half: the couple's camera (graded proxy), cut by scripts/marvel-team/build.py; their ORIGINAL audio.
   Music: Scott Buckley "Juggernaut" (CC BY 4.0), pre-ducked by scripts/marvel-team/mix_bgm.py. */

type Pick = { id: string; at: number; en: string; ml: string; img: string; power: number; speed: number; brain: number; overall: number };
type Seg = { src: number; end: number; at: number };
type Edit = { total: number; segments: Seg[]; title: number; picks: Pick[]; recap: { id: string; at: number }[]; laughs: number[]; countdown: number[] };
const edit = editJson as Edit;

export const FPS = 30;
export const END_CARD = 4.0;
export const MT_SEC = edit.total + END_CARD;
const SEAM = 960;
const CAM_Y0 = 320; // source row shown at the top of the camera half

const C = { red: "#E62429", red2: "#FF4B3E", gold: "#F5C451", gold2: "#FFE39A", navy: "#070A1C", ink: "#0B0F26", white: "#FFFFFF" };
const BEBAS = "'Bebas Neue', 'Noto Sans', sans-serif";
const ML = "'Anek Malayalam', 'Noto Sans Malayalam', sans-serif";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => Easing.out(Easing.cubic)(clamp(x));
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const useT = () => useCurrentFrame() / FPS;
const sp = (t: number, at: number, damping = 12, stiffness = 140) => spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness } });
const tier = (o: number) => (o >= 90 ? { k: "S", c: C.gold } : o >= 80 ? { k: "A", c: C.red2 } : { k: "B", c: "#5AA9FF" });

// ── timing of the reveal cards ───────────────────────────────────────────
const PICKS = edit.picks;
const recapStart = edit.recap.length > 1 ? edit.recap[1].at : Infinity;
const cardWin = PICKS.map((p, i) => {
  const next = PICKS[i + 1]?.at ?? Infinity;
  const start = p.at - 0.1;
  let end = Math.min(next - 0.4, p.at + 7.0);
  if (p.id === "vision") end = Math.min(end, recapStart - 0.25);
  return { start, end };
});
/** last reveal moment before t (for seam/edge pulses) */
const lastReveal = (t: number) => {
  let r = -99;
  for (const p of PICKS) if (p.at - 0.1 <= t) r = p.at - 0.1;
  return t - r;
};

// ── background: navy → crimson, halftone, light streaks, particles ──────
const StageBg: React.FC<{ t: number; h: number; accent?: number }> = ({ t, h, accent = 0 }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 110%, rgba(230,36,41,${0.55 + 0.25 * accent}) 0%, rgba(120,10,30,0.5) 35%, ${C.navy} 75%)` }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1.6px, transparent 1.8px)",
        backgroundSize: "16px 16px",
        backgroundPosition: `${(t * 6) % 16}px ${(t * 3) % 16}px`,
        WebkitMaskImage: "radial-gradient(70% 60% at 50% 40%, rgba(0,0,0,0.9), transparent)",
        maskImage: "radial-gradient(70% 60% at 50% 40%, rgba(0,0,0,0.9), transparent)",
      }}
    />
    {[0, 1, 2].map((i) => {
      const x = ((t * (40 + i * 25) + i * 420) % 1700) - 300;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: -200,
            width: 90 + i * 40,
            height: h + 400,
            transform: "rotate(24deg)",
            background: `linear-gradient(90deg, transparent, rgba(255,${200 - i * 40},${140 - i * 40},${0.07 + 0.03 * i}), transparent)`,
            filter: "blur(8px)",
            mixBlendMode: "screen",
          }}
        />
      );
    })}
    {Array.from({ length: 36 }).map((_, i) => {
      const sp0 = 20 + rnd(i, 2) * 50;
      const y = h - ((t * sp0 + rnd(i, 3) * h) % (h + 40));
      const x = rnd(i, 4) * 1080 + Math.sin(t * 0.8 + i) * 14;
      const r = 2 + rnd(i, 5) * 4;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: i % 3 ? C.gold2 : C.red2, opacity: 0.25 + 0.5 * rnd(i, 6), boxShadow: `0 0 ${r * 3}px ${i % 3 ? C.gold : C.red}` }} />;
    })}
  </>
);

// ── title (before the first pick) ────────────────────────────────────────
const Slip: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const x = 80 + rnd(i, 7) * 920;
  const y = 300 + rnd(i, 8) * 580 + Math.sin(t * 1.3 + i) * 18;
  const r = (rnd(i, 9) - 0.5) * 60 + Math.sin(t + i) * 12;
  const s = sp(t, 0.25 + i * 0.07, 10);
  return <div style={{ position: "absolute", left: x, top: y, width: 70, height: 46, background: "linear-gradient(135deg,#fff,#d9d9e8)", borderRadius: 4, transform: `rotate(${r}deg) scale(${s})`, boxShadow: "0 6px 14px rgba(0,0,0,0.45)", opacity: 0.55 }} />;
};

const TitleView: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const a = sp(t, 0.05, 9, 170);
  const b = sp(t, 0.35, 10);
  const c = sp(t, 0.7, 12);
  const pulse = 1 + 0.015 * Math.sin(t * 4);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.4})`, filter: `blur(${out * 12}px)` }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <Slip key={i} i={i} t={t} />
      ))}
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: BEBAS, fontSize: 84, color: C.gold2, letterSpacing: "0.12em", transform: `translateY(${(1 - b) * -60}px)`, opacity: b, textShadow: "0 4px 18px rgba(0,0,0,0.6)" }}>
        BUILD THE
      </div>
      <div
        style={{
          position: "absolute",
          top: 375,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: BEBAS,
          fontSize: 178,
          lineHeight: 0.92,
          color: C.white,
          transform: `scale(${(2.4 - 1.4 * a) * pulse})`,
          opacity: clamp(a * 2),
          textShadow: `0 0 30px rgba(230,36,41,0.8), 0 8px 0 ${C.red}, 0 14px 30px rgba(0,0,0,0.7)`,
        }}
      >
        STRONGEST
        <br />
        TEAM
      </div>
      <div style={{ position: "absolute", top: 735, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${c})`, background: C.red, color: C.white, fontFamily: BEBAS, fontSize: 64, letterSpacing: "0.16em", padding: "6px 34px 0", borderRadius: 8, boxShadow: "0 0 30px rgba(230,36,41,0.7)" }}>
          MARVEL EDITION
        </div>
      </div>
      <div style={{ position: "absolute", top: 838, left: 0, right: 0, textAlign: "center", fontFamily: ML, fontWeight: 700, fontSize: 42, color: C.gold2, opacity: c }}>
        ഏറ്റവും ശക്തമായ ടീം ആരുടേത്?
      </div>
    </AbsoluteFill>
  );
};

// ── reveal card ──────────────────────────────────────────────────────────
const StatRow: React.FC<{ label: string; v: number; t: number; at: number; y: number }> = ({ label, v, t, at, y }) => {
  const k = ease((t - at) / 0.7);
  const w = 415 * (v / 100) * k;
  return (
    <div style={{ position: "absolute", left: 505, top: y, width: 415 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: BEBAS, fontSize: 36, letterSpacing: "0.08em", color: "#DDE3FF" }}>
        <span>{label}</span>
        <span style={{ color: C.white }}>{Math.round(v * k)}</span>
      </div>
      <div style={{ position: "relative", height: 20, borderRadius: 10, background: "rgba(255,255,255,0.12)", overflow: "visible", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.5)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 20, width: w, borderRadius: 10, background: `linear-gradient(90deg, ${C.red}, ${C.red2} 55%, ${C.gold})`, boxShadow: `0 0 16px rgba(255,75,62,0.7)` }} />
        {k > 0 && k < 1 &&
          Array.from({ length: 6 }).map((_, i) => {
            const a = (t * 9 + i) % 1;
            return <div key={i} style={{ position: "absolute", left: w - 4 + a * 30 * Math.cos(i * 2), top: 8 - a * 26 * Math.sin(i * 1.7 + 1), width: 6, height: 6, borderRadius: 6, background: C.gold2, opacity: 1 - a, boxShadow: `0 0 10px ${C.gold}` }} />;
          })}
      </div>
    </div>
  );
};

const Card: React.FC<{ p: Pick; i: number; t: number; end: number }> = ({ p, i, t, end }) => {
  const lt = t - p.at;
  const style = i % 4; // 0 wipe · 1 zoom · 2 glitch · 3 flip
  const inK = sp(t, p.at - 0.05, 13, 170);
  const outK = ease((t - (end - 0.3)) / 0.3);
  const tr = tier(p.overall);
  const nameSize = p.en.length <= 7 ? 118 : p.en.length <= 11 ? 92 : 76;
  let enter: React.CSSProperties = {};
  if (style === 0) enter = { clipPath: `polygon(0 0, ${inK * 140}% 0, ${inK * 140 - 40}% 100%, 0 100%)` };
  if (style === 1) enter = { transform: `scale(${2.2 - 1.2 * inK})`, filter: `blur(${(1 - inK) * 16}px)`, opacity: clamp(inK * 1.5) };
  if (style === 3) enter = { transform: `perspective(1400px) rotateY(${(1 - inK) * 85}deg)`, opacity: clamp(inK * 2) };
  const glitch = style === 2 && lt < 0.45;
  const gx = glitch ? (rnd(Math.floor(t * 30), 3) - 0.5) * 40 : 0;
  const counter = Math.round(p.overall * ease((lt - 1.0) / 0.8));
  const stampK = sp(t, p.at + 1.75, 9, 220);
  const sheen = clamp((lt - 0.25) / 0.6);
  return (
    <AbsoluteFill style={{ ...enter, transform: `${enter.transform ?? ""} translateX(${-outK * 1100 + gx}px)`, filter: `${enter.filter ?? ""} blur(${outK * 14}px)` }}>
      {/* 2.5D backdrop: the same image, huge, blurred, drifting */}
      <Img src={staticFile(`marvel-team/${p.img}`)} style={{ position: "absolute", left: -200 + lt * 10, top: -120, width: 1480, height: 1200, objectFit: "cover", filter: "blur(28px) brightness(0.45) saturate(1.3)", opacity: 0.85 }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,10,28,0.55), rgba(7,10,28,0.2) 40%, rgba(7,10,28,0.85))" }} />
      {glitch && (
        <>
          <Img src={staticFile(`marvel-team/${p.img}`)} style={{ position: "absolute", left: 70 + 14, top: 250, width: 400, height: 533, objectFit: "cover", borderRadius: 18, mixBlendMode: "screen", filter: "sepia(1) hue-rotate(-50deg) saturate(6)", opacity: 0.6 }} />
          <Img src={staticFile(`marvel-team/${p.img}`)} style={{ position: "absolute", left: 70 - 14, top: 250, width: 400, height: 533, objectFit: "cover", borderRadius: 18, mixBlendMode: "screen", filter: "sepia(1) hue-rotate(150deg) saturate(6)", opacity: 0.6 }} />
        </>
      )}
      {/* glow behind the portrait */}
      <div style={{ position: "absolute", left: 20, top: 200, width: 500, height: 640, borderRadius: 60, background: `radial-gradient(closest-side, ${tr.c}66, transparent)`, filter: "blur(20px)", opacity: 0.6 + 0.4 * Math.sin(t * 3) ** 2 }} />
      {/* portrait card */}
      <div style={{ position: "absolute", left: 70, top: 250, width: 400, height: 533, borderRadius: 18, padding: 5, background: `linear-gradient(160deg, ${C.gold2}, ${C.red} 50%, ${C.gold})`, boxShadow: `0 0 40px ${tr.c}99, 0 20px 40px rgba(0,0,0,0.6)`, transform: `rotate(${-2 + Math.sin(t * 1.2) * 0.8}deg)` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: 14 }}>
          <Img src={staticFile(`marvel-team/${p.img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.12 - 0.08 * ease(lt / 4)})` }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-60 + sheen * 220}%`, width: "40%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent)", transform: "skewX(-15deg)", opacity: sheen < 1 ? 1 : 0 }} />
        </div>
      </div>
      {/* info column */}
      <div style={{ position: "absolute", left: 505, top: 252, transform: `translateX(${(1 - sp(t, p.at + 0.05, 12)) * 300}px)`, background: C.red, color: C.white, fontFamily: BEBAS, fontSize: 40, letterSpacing: "0.14em", padding: "4px 18px 0", borderRadius: 6 }}>
        PICK #{i + 1}
      </div>
      <div style={{ position: "absolute", left: 505, top: 305, width: 430, fontFamily: BEBAS, fontSize: nameSize, lineHeight: 0.95, color: C.white, transform: `scale(${1.6 - 0.6 * sp(t, p.at + 0.12, 9, 200)})`, transformOrigin: "left center", opacity: clamp(sp(t, p.at + 0.12) * 2), textShadow: `0 0 24px rgba(230,36,41,0.8), 0 5px 0 rgba(0,0,0,0.5)` }}>
        {p.en}
      </div>
      <div style={{ position: "absolute", left: 507, top: 315 + nameSize * (p.en.length > 11 ? 1.95 : 1.0), fontFamily: ML, fontWeight: 700, fontSize: 40, color: C.gold2, opacity: clamp((lt - 0.35) / 0.3) }}>{p.ml}</div>
      <StatRow label="POWER" v={p.power} t={t} at={p.at + 0.45} y={520} />
      <StatRow label="SPEED" v={p.speed} t={t} at={p.at + 0.6} y={598} />
      <StatRow label="BRAIN" v={p.brain} t={t} at={p.at + 0.75} y={676} />
      {/* overall + tier stamp */}
      <div style={{ position: "absolute", left: 505, top: 764, fontFamily: BEBAS, fontSize: 34, letterSpacing: "0.12em", color: "#DDE3FF", opacity: clamp((lt - 0.9) / 0.2) }}>STRENGTH</div>
      <div style={{ position: "absolute", left: 505, top: 790, fontFamily: BEBAS, fontSize: 130, lineHeight: 1, color: C.gold2, opacity: clamp((lt - 0.9) / 0.2), textShadow: `0 0 30px ${C.gold}` }}>{counter}</div>
      {lt > 1.75 && (
        <div style={{ position: "absolute", left: 760, top: 770, width: 150, height: 150, borderRadius: 150, border: `8px solid ${tr.c}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 120, color: tr.c, transform: `rotate(-14deg) scale(${2.5 - 1.5 * stampK})`, opacity: clamp(stampK * 2), boxShadow: `0 0 30px ${tr.c}, inset 0 0 20px ${tr.c}88`, background: "rgba(7,10,28,0.6)", paddingTop: 10 }}>
          {tr.k}
        </div>
      )}
      {/* white flash on arrival */}
      <AbsoluteFill style={{ background: "white", opacity: 0.85 * clamp(1 - (lt + 0.1) / 0.28), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// ── pick board ───────────────────────────────────────────────────────────
const CELL_W = 266,
  CELL_H = 196,
  GX = 21,
  GY = 14,
  BX = 80,
  BY = 318;
const Board: React.FC<{ t: number; since: number }> = ({ t, since }) => {
  const shown = PICKS.filter((p) => p.at <= t);
  const latest = shown.length - 1;
  const total = shown.reduce((s, p) => s + p.overall, 0);
  const prevTotal = total - (shown[latest]?.overall ?? 0);
  const shownTotal = Math.round(prevTotal + (total - prevTotal) * ease((t - since - 0.3) / 0.8));
  const inK = sp(t, since, 14);
  return (
    <AbsoluteFill style={{ opacity: clamp(inK * 2), transform: `translateY(${(1 - inK) * 40}px)` }}>
      <div style={{ position: "absolute", left: BX, top: 236, fontFamily: BEBAS, fontSize: 64, color: C.white, letterSpacing: "0.08em", textShadow: `0 0 20px ${C.red}` }}>
        THE <span style={{ color: C.gold2 }}>PICKS</span>
      </div>
      <div style={{ position: "absolute", right: 160, top: 246, textAlign: "right", fontFamily: BEBAS, color: C.white }}>
        <span style={{ fontSize: 30, letterSpacing: "0.12em", color: "#DDE3FF" }}>TOTAL POWER </span>
        <span style={{ fontSize: 58, color: C.gold2, textShadow: `0 0 18px ${C.gold}` }}>{shownTotal}</span>
      </div>
      {PICKS.map((p, i) => {
        const col = i % 3,
          row = Math.floor(i / 3);
        const x = BX + col * (CELL_W + GX),
          y = BY + row * (CELL_H + GY);
        const has = i <= latest;
        const pop = i === latest ? sp(t, since + 0.1, 9, 200) : 1;
        const rc = edit.recap.find((r) => r.id === p.id && t >= r.at && t < r.at + 1.8);
        const hl = rc ? Math.sin(clamp((t - rc.at) / 1.8) * Math.PI) : 0;
        if (!has)
          return (
            <div key={p.id} style={{ position: "absolute", left: x, top: y, width: CELL_W, height: CELL_H, borderRadius: 14, border: "3px dashed rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 90, color: "rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.03)" }}>
              ?
            </div>
          );
        const tr = tier(p.overall);
        return (
          <div key={p.id} style={{ position: "absolute", left: x, top: y, width: CELL_W, height: CELL_H, borderRadius: 14, overflow: "hidden", border: `3px solid ${hl > 0 ? C.gold2 : tr.c}`, transform: `scale(${pop * (1 + 0.1 * hl)})`, boxShadow: `0 0 ${18 + 40 * hl}px ${hl > 0 ? C.gold : tr.c}88`, zIndex: hl > 0 ? 5 : 1 }}>
            <Img src={staticFile(`marvel-team/${p.img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 10px 4px", background: "linear-gradient(transparent, rgba(7,10,28,0.95))", display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontFamily: BEBAS }}>
              <span style={{ fontSize: p.en.length > 11 ? 28 : 34, color: C.white, letterSpacing: "0.04em" }}>{p.en}</span>
              <span style={{ fontSize: 40, color: tr.c }}>{p.overall}</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Countdown: React.FC<{ t: number }> = ({ t }) => (
  <>
    {edit.countdown.map((c, i) => {
      const lt = t - c;
      if (lt < 0 || lt > 0.5) return null;
      const k = sp(t, c, 10, 260);
      return (
        <AbsoluteFill key={i} style={{ alignItems: "center", justifyContent: "center", zIndex: 20 }}>
          <div style={{ fontFamily: BEBAS, fontSize: 380, color: C.white, transform: `scale(${2 - k})`, opacity: clamp((0.5 - lt) / 0.2), textShadow: `0 0 50px ${C.red}, 0 10px 0 ${C.red}`, marginTop: 120 }}>{3 - i}</div>
        </AbsoluteFill>
      );
    })}
  </>
);

// ── top half ─────────────────────────────────────────────────────────────
const TopStage: React.FC = () => {
  const t = useT();
  const ci = cardWin.findIndex((w) => t >= w.start && t < w.end);
  const first = PICKS[0].at - 0.1;
  const sinceReveal = lastReveal(t);
  const shake = sinceReveal >= 0 && sinceReveal < 0.3 ? (1 - sinceReveal / 0.3) * 10 : 0;
  // board appears when the last card window has ended
  let boardSince = -1;
  for (const w of cardWin) if (w.end <= t) boardSince = w.end;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: SEAM, overflow: "hidden", transform: `translate(${Math.sin(t * 90) * shake}px, ${Math.cos(t * 77) * shake}px)` }}>
      <StageBg t={t} h={SEAM} accent={clamp(1 - sinceReveal / 1.2)} />
      {t < first + 0.3 && <TitleView t={t} out={clamp((t - first) / 0.3)} />}
      {ci >= 0 && <Card p={PICKS[ci]} i={ci} t={t} end={cardWin[ci].end} />}
      {ci < 0 && t >= first && boardSince >= 0 && <Board t={t} since={boardSince} />}
      <Countdown t={t} />
      {/* top fade so the header area stays calm under the app's top bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210, background: "linear-gradient(rgba(7,10,28,0.85), transparent)" }} />
    </div>
  );
};

// ── camera half ──────────────────────────────────────────────────────────
const SegVideo: React.FC<{ s: Seg; i: number }> = ({ s, i }) => {
  const t = useT(); // local to the Sequence
  const d = s.end - s.src;
  const outT = s.at + t;
  const push = 1 + 0.035 * (t / Math.max(1, d));
  const punch = i % 2 === 1 ? 0.05 : 0;
  let laugh = 0;
  for (const l of edit.laughs) {
    const lt = outT - l;
    if (lt > -0.1 && lt < 3.2) laugh = Math.max(laugh, sp(outT, l, 14, 220) * clamp((3.2 - lt) / 0.4) * 0.14);
  }
  return (
    <OffthreadVideo
      src={staticFile("marvel-team/cam.mp4")}
      trimBefore={Math.round(s.src * FPS)}
      muted
      style={{ position: "absolute", left: 0, top: -CAM_Y0, width: 1080, height: 1920, transform: `scale(${push + punch + laugh})`, transformOrigin: `540px ${CAM_Y0 + 560}px` }}
    />
  );
};

const CamHalf: React.FC = () => {
  const t = useT();
  const since = lastReveal(t);
  const pulse = since >= 0 ? clamp(1 - since / 0.9) : 0;
  const leak = since >= 0 && since < 0.9 ? since / 0.9 : -1;
  return (
    <div style={{ position: "absolute", left: 0, top: SEAM, width: 1080, height: 1920 - SEAM, overflow: "hidden", background: "#000" }}>
      {edit.segments.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={Math.max(1, Math.round((s.end - s.src) * FPS))} layout="none">
          <SegVideo s={s} i={i} />
        </Sequence>
      ))}
      {/* grade finish: vignette + Marvel red/gold edges that pulse on every reveal */}
      <AbsoluteFill style={{ background: "radial-gradient(85% 75% at 50% 45%, transparent 55%, rgba(5,4,14,0.65) 100%)" }} />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${120 + 120 * pulse}px rgba(230,36,41,${0.28 + 0.45 * pulse}), inset 0 -40px 90px rgba(245,196,81,${0.1 + 0.25 * pulse})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(120,20,40,0.18), transparent 30%, transparent 75%, rgba(10,10,40,0.35))", mixBlendMode: "multiply" }} />
      {leak >= 0 && <div style={{ position: "absolute", top: -200, left: -600 + leak * 2000, width: 500, height: 1400, transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,170,90,0.45), rgba(255,240,200,0.6), rgba(255,90,60,0.35), transparent)", filter: "blur(30px)", mixBlendMode: "screen" }} />}
      <LaughStamp t={t} />
    </div>
  );
};

const LaughStamp: React.FC<{ t: number }> = ({ t }) => (
  <>
    {edit.laughs.map((l, i) => {
      const lt = t - l;
      if (lt < 0 || lt > 2.6) return null;
      const k = sp(t, l + 0.05, 8, 240);
      return (
        <div key={i} style={{ position: "absolute", right: 170, top: 90, transform: `rotate(10deg) scale(${k * (1 + 0.04 * Math.sin(lt * 14))})`, opacity: clamp((2.6 - lt) / 0.3), fontFamily: BEBAS, fontSize: 110, color: C.gold2, WebkitTextStroke: `4px ${C.ink}`, textShadow: `0 8px 0 ${C.red}, 0 0 30px rgba(0,0,0,0.6)` }}>
          HAHA! <span style={{ fontSize: 90 }}>😂</span>
        </div>
      );
    })}
  </>
);

const Seam: React.FC = () => {
  const t = useT();
  const since = lastReveal(t);
  const p = since >= 0 ? clamp(1 - since / 0.8) : 0;
  const x = ((t * 420) % 1500) - 200;
  return (
    <div style={{ position: "absolute", left: 0, top: SEAM - 4, width: 1080, height: 8, background: `linear-gradient(90deg, ${C.gold}, ${C.red} 30%, ${C.gold2} 50%, ${C.red} 70%, ${C.gold})`, boxShadow: `0 0 ${16 + 40 * p}px rgba(255,90,60,${0.7 + 0.3 * p})`, zIndex: 10 }}>
      <div style={{ position: "absolute", left: x, top: -6, width: 160, height: 20, borderRadius: 20, background: "radial-gradient(closest-side, rgba(255,255,230,0.95), transparent)" }} />
    </div>
  );
};

// ── end card ─────────────────────────────────────────────────────────────
const EndCard: React.FC<{ platform: "instagram" | "youtube" }> = ({ platform }) => {
  const t = useT(); // local
  const inK = sp(t, 0, 14);
  const sorted = [...PICKS].sort((a, b) => b.overall - a.overall);
  const total = PICKS.reduce((s, p) => s + p.overall, 0);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${inK * 120}% at 50% 50%)` }}>
      <StageBg t={t + 200} h={1920} accent={0.4} />
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: BEBAS, fontSize: 110, color: C.white, lineHeight: 0.95, textShadow: `0 0 30px ${C.red}, 0 6px 0 ${C.red}`, transform: `scale(${1.4 - 0.4 * sp(t, 0.1, 10)})` }}>
        WHO&apos;S THE <span style={{ color: C.gold2 }}>STRONGEST?</span>
      </div>
      <div style={{ position: "absolute", top: 365, left: 0, right: 0, textAlign: "center", fontFamily: ML, fontWeight: 700, fontSize: 46, color: C.gold2, opacity: clamp((t - 0.3) / 0.3) }}>കമന്റ് ചെയ്യൂ 👇</div>
      {sorted.map((p, i) => {
        const col = i % 3,
          row = Math.floor(i / 3);
        const k = sp(t, 0.25 + i * 0.06, 11, 200);
        const tr = tier(p.overall);
        return (
          <div key={p.id} style={{ position: "absolute", left: 160 + col * 260, top: 445 + row * 258, width: 240, height: 240, borderRadius: 16, overflow: "hidden", border: `3px solid ${tr.c}`, boxShadow: `0 0 22px ${tr.c}88`, transform: `scale(${k}) rotate(${(rnd(i, 3) - 0.5) * 6}deg)` }}>
            <Img src={staticFile(`marvel-team/${p.img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "20px 10px 4px", background: "linear-gradient(transparent, rgba(7,10,28,0.95))", display: "flex", justifyContent: "space-between", fontFamily: BEBAS }}>
              <span style={{ fontSize: p.en.length > 11 ? 26 : 32, color: C.white }}>{p.en}</span>
              <span style={{ fontSize: 40, color: tr.c }}>{p.overall}</span>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1218, left: 0, right: 0, textAlign: "center", fontFamily: BEBAS, fontSize: 44, letterSpacing: "0.14em", color: "#DDE3FF", opacity: clamp((t - 0.9) / 0.3) }}>
        TEAM POWER <span style={{ color: C.gold2, fontSize: 60 }}>{Math.round(total * ease((t - 0.9) / 1.0))}</span>
      </div>
      <CtaButton at={1.4} ml={platform === "youtube" ? "Subscribe" : "Follow"} y={1318} platform={platform} />
    </AbsoluteFill>
  );
};

// ── grain over everything ────────────────────────────────────────────────
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id="mt-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 37} />
      </filter>
      <rect width="100%" height="100%" filter="url(#mt-grain)" />
    </svg>
  );
};

// ── sound effects (light, varied; no repeated bass slam) ─────────────────
const WHOOSH = ["sfx/whoosh.wav", "sfx/doomsday/shimmer.wav", "sfx/wing.wav", "sfx/doomsday/slash-a.wav"];
const Sfx: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => (
  <Sequence from={Math.max(0, Math.round(at * FPS))} layout="none">
    <Audio src={staticFile(`audio/${src}`)} volume={vol} />
  </Sequence>
);

export const MarvelTeam: React.FC<{ platform?: "instagram" | "youtube" }> = ({ platform = "instagram" }) => {
  const T = Math.round(edit.total * FPS);
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <TopStage />
      <CamHalf />
      <Seam />
      <Sequence from={T} layout="none">
        <EndCard platform={platform} />
      </Sequence>
      <Grain />
      <Audio src={staticFile("marvel-team/dialogue.wav")} />
      <Audio src={staticFile("marvel-team/bgm.wav")} />
      <Sfx at={0.05} src="sfx/doomsday/hit-a.wav" vol={0.35} />
      {PICKS.map((p, i) => (
        <React.Fragment key={p.id}>
          <Sfx at={p.at - 0.12} src={WHOOSH[i % WHOOSH.length]} vol={0.45} />
          <Sfx at={p.at + 1.75} src={i % 2 ? "sfx/stamp.wav" : "sfx/pop.wav"} vol={0.35} />
        </React.Fragment>
      ))}
      {edit.laughs.map((l, i) => (
        <Sfx key={`l${i}`} at={l + 0.05} src="sfx/pop.wav" vol={0.3} />
      ))}
      {edit.countdown.map((c, i) => (
        <Sfx key={`c${i}`} at={c} src="sfx/tick.wav" vol={0.45} />
      ))}
      <Sfx at={edit.total} src="sfx/doomsday/shimmer.wav" vol={0.4} />
      <Sfx at={edit.total + 1.4} src="sfx/ding.wav" vol={0.3} />
    </AbsoluteFill>
  );
};
