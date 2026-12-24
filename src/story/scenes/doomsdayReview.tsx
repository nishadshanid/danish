import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, io, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT } from "../../series/doomsday/tokens";
import { Field, Fill, Sub } from "./ultimate";
import type { SceneProps } from "./index";

/* AVENGERS: DOOMSDAY — spoiler-free review (long YouTube video, 1920×1080, 2026-12-17).
   One scene, `rvBoard`, with modes for the drawn animations the review needs (the user asked for "animations where
   needed"): stamp, meter, expect, bridge, pace, scale, lock, doom, morph, cast, balance, tech, credits, tip, verdict, end.
   Every board keeps moving (push-in, drift, pulses) so nothing sits still. Times in `b` (beatTimes) are shot seconds.
   Picture is only from official trailers (spoiler-free). No mascot. */

const W = 1920, H = 1080, CX = 960;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
const still = (k: string) => (/\.(jpg|png)$/.test(k) ? `doomsday/${k}` : `doomsday/${k}.jpg`);
export type SubT = { at: number; until?: number; en: string; hl?: string[] };

export const Subs: React.FC<{ subs: SubT[] }> = ({ subs }) => <>{subs.map((s, i) => <Sub key={i} en={s.en} hl={s.hl} at={s.at} until={s.until} />)}</>;

/** Media behind a board: blurred, darkened, slow push. */
export const Back: React.FC<{ media: string; dur: number; k?: number; blur?: number; pos?: string }> = ({ media, dur, k = 0.45, blur = 5, pos }) =>
  media ? (
    <AbsoluteFill style={{ opacity: k }}>
      <Fill media={media} pos={pos} push={0.08} len={dur} filter={`blur(${blur}px) brightness(0.6) grayscale(0.25)`} />
    </AbsoluteFill>
  ) : null;

export const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(75% 70% at 50% 48%, rgba(4,6,5,0.15), rgba(4,6,5,0.88))", pointerEvents: "none" }} />;

export const Big: React.FC<{ text: string; x: number; y: number; size: number; at: number; t: number; color?: string; steel?: boolean; spacing?: number }> = ({ text, x, y, size, at, t, color = DD.white, steel, spacing = 0.06 }) => {
  const p = expo(seg(t, at, at + 0.45));
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 900, width: 1800, top: y, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${1.08 - 0.08 * p})`, fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: `${spacing}em`, whiteSpace: "nowrap",
      ...(steel ? { backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 6px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 30px rgba(${RGB.glow},0.35))` } : { color, textShadow: "0 3px 16px rgba(0,0,0,0.95)" }) }}>{text}</div>
  );
};

/** Rubber-stamp text that slams in at an angle. */
export const Stamp: React.FC<{ text: string; x: number; y: number; at: number; t: number; size?: number; rot?: number; tone?: string }> = ({ text, x, y, at, t, size = 86, rot = -6, tone = RGB.glow }) => {
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.28));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 1.6), padding: `${size * 0.12}px ${size * 0.4}px ${size * 0.06}px`, border: `${Math.max(4, size * 0.07)}px solid rgb(${tone})`, borderRadius: 10, fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.12em", color: `rgb(${tone})`, whiteSpace: "nowrap", background: "rgba(4,6,5,0.55)", boxShadow: `0 0 40px rgba(${tone},0.35)`, zIndex: 6 }}>{text}</div>
  );
};

export const Check: React.FC<{ ok: boolean; size: number }> = ({ ok, size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx="20" cy="20" r="18" fill={ok ? `rgba(${RGB.glow},0.18)` : `rgba(${RGB.alertGlow},0.18)`} stroke={ok ? DD.glow : DD.alertGlow} strokeWidth="2.5" />
    {ok ? <path d="M11 21 l6 6 l12 -14" fill="none" stroke={DD.glow} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M13 13 L27 27 M27 13 L13 27" stroke={DD.alertGlow} strokeWidth="4" strokeLinecap="round" />}
  </svg>
);

// ─── modes ──────────────────────────────────────────────────────────────

/** stamp: title over a clip, then a stamp ("SPOILER-FREE REVIEW"). b[0] = stamp. */
const ModeStamp: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => (
  <>
    <Back media={str(p.media)} dur={dur} k={num(p.backK, 0.6)} blur={2} />
    <Vignette />
    {str(p.kicker) && <Big text={str(p.kicker)} x={CX} y={250} size={50} at={0.15} t={t} color={DD.glow} spacing={0.2} />}
    <SteelTitle text={str(p.title, "AVENGERS: DOOMSDAY")} x={CX} y={330} size={num(p.size, 170)} at={0.3} tracking={0.04} />
    {str(p.stampText) && <Stamp text={str(p.stampText)} x={CX} y={660} at={b[0] ?? 1.4} t={t} size={92} />}
    <Shock at={0.3} x={CX} y={420} r={1300} />
    <Sfx at={0.32} src={DSFX.stingA} vol={0.32} />
    {str(p.stampText) && <Sfx at={(b[0] ?? 1.4) + 0.02} src={DSFX.hitA} vol={0.34} />}
  </>
);

/** meter: semicircle gauge, needle at HYPE, drops to REAL at b[0]. labels from props. */
const ModeMeter: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const cx = CX, cy = 700, R = 400;
  const a0 = num(p.from, 0.92), a1 = num(p.to, 0.55);
  const drop = b[0] ?? 1.5;
  const wob = t > drop ? Math.sin((t - drop) * 14) * 0.025 * Math.exp(-(t - drop) * 3) : Math.sin(t * 9) * 0.008;
  const k = lerp(a0, a1, io(seg(t, drop, drop + 0.9))) + wob;
  const ang = Math.PI * (1 - k);
  const ticks = new Array(21).fill(0).map((_, i) => i / 20);
  const enter = expo(seg(t, 0.1, 0.7));
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.35} />
      <Field seed={3} />
      <Vignette />
      <svg width={W} height={H} style={{ position: "absolute", opacity: enter }}>
        <defs>
          <linearGradient id="rvg" x1="0" x2="1">
            <stop offset="0" stopColor={DD.steel} stopOpacity="0.5" />
            <stop offset="0.55" stopColor={DD.glow} />
            <stop offset="1" stopColor={DD.alertGlow} />
          </linearGradient>
        </defs>
        <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke="url(#rvg)" strokeWidth="34" strokeLinecap="round" opacity="0.9" />
        {ticks.map((v, i) => {
          const a = Math.PI * (1 - v), r1 = R - 40, r2 = R - (i % 5 ? 58 : 76);
          return <line key={i} x1={cx + r1 * Math.cos(a)} y1={cy - r1 * Math.sin(a)} x2={cx + r2 * Math.cos(a)} y2={cy - r2 * Math.sin(a)} stroke={DD.steel} strokeWidth={i % 5 ? 2 : 4} opacity="0.7" />;
        })}
        <line x1={cx} y1={cy} x2={cx + (R - 70) * Math.cos(ang)} y2={cy - (R - 70) * Math.sin(ang)} stroke={DD.white} strokeWidth="10" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px rgba(${RGB.glow},0.8))` }} />
        <circle cx={cx} cy={cy} r="26" fill={DD.panel} stroke={DD.glow} strokeWidth="5" />
      </svg>
      <Big text={str(p.left, "REAL")} x={cx - R - 10} y={cy + 40} size={54} at={0.4} t={t} color={DD.steel} />
      <Big text={str(p.right, "HYPE")} x={cx + R + 10} y={cy + 40} size={54} at={0.4} t={t} color={DD.alertGlow} />
      <Big text={str(p.title, "EXPECTATIONS")} x={cx} y={130} size={96} at={0.2} t={t} steel />
      {str(p.after) && <Big text={str(p.after)} x={cx} y={cy + 60} size={58} at={drop + 0.8} t={t} color={DD.glow} />}
      <Sfx at={drop} src={DSFX.fall} vol={0.28} />
    </>
  );
};

/** expect: two columns EXPECT ✓ / DON'T EXPECT ✗; items[i] appears at b[i]; `shown` items are there from the start. */
type Item = { text: string; ok: boolean };
const ModeExpect: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const items = arr<Item>(p.items);
  const shown = num(p.shown, 0);
  const cols = [items.filter((x) => x.ok), items.filter((x) => !x.ok)];
  const atOf = (it: Item) => { const i = items.indexOf(it); return i < shown ? -1 : b[i - shown] ?? 0.6 + 0.5 * (i - shown); };
  const enter = expo(seg(t, 0.05, 0.6));
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={5} />
      <Vignette />
      <Big text={str(p.title, "BEFORE YOU GO")} x={CX} y={90} size={92} at={0.1} t={t} steel />
      {[0, 1].map((c) => {
        const x = c ? 1010 : 150, ok = c === 0;
        return (
          <div key={c} style={{ position: "absolute", left: x, top: 230, width: 760, height: 640, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`, border: `2px solid ${ok ? DD.glow : DD.alertGlow}55`, background: "rgba(5,9,7,0.78)", borderRadius: 14, boxShadow: `0 0 40px rgba(${ok ? RGB.glow : RGB.alertGlow},0.12)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "26px 34px 18px", borderBottom: `2px solid ${ok ? DD.glow : DD.alertGlow}44` }}>
              <Check ok={ok} size={54} />
              <div style={{ fontFamily: ddFonts.display, fontSize: 58, letterSpacing: "0.1em", color: ok ? DD.glow : DD.alertGlow }}>{ok ? "EXPECT" : "DON'T EXPECT"}</div>
            </div>
            {cols[c].map((it, j) => {
              const a = atOf(it), q = a < 0 ? 1 : expo(seg(t, a, a + 0.45));
              const fresh = a >= 0 && t > a && t < a + 1.2;
              return (
                <div key={j} style={{ display: "flex", alignItems: "center", gap: 18, margin: "22px 34px 0", opacity: q, transform: `translateX(${(1 - q) * (ok ? -60 : 60)}px)`, padding: "12px 18px", borderRadius: 10, background: fresh ? `rgba(${ok ? RGB.glow : RGB.alertGlow},${0.16 * (1 - seg(t, a + 0.4, a + 1.2))})` : "transparent" }}>
                  <Check ok={ok} size={44} />
                  <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 40, lineHeight: 1.15, color: DD.white }}>{it.text}</div>
                </div>
              );
            })}
          </div>
        );
      })}
      {items.map((it, i) => (i >= shown ? <Sfx key={i} at={atOf(it)} src={it.ok ? DSFX.click : DSFX.tickB} vol={0.3} /> : null))}
    </>
  );
};

/** bridge: DOOMSDAY → SECRET WARS. b[0] Secret Wars lights, b[1] "BIGGER" tag, b[2] Doomsday tag "THE BIG INTRODUCTION". */
const ModeBridge: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const sw = b[0] ?? 0.8, big = b[1] ?? 99, intro = b[2] ?? 99;
  const lx = 520, rx = 1400, y = 470;
  const flow = expo(seg(t, 0.4, sw));
  const glow = 0.5 + 0.5 * Math.sin(t * 3);
  const swS = 1 + 0.18 * expo(seg(t, big, big + 0.5));
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={7} />
      <Vignette />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {new Array(6).fill(0).map((_, i) => {
          const o = ((t * 0.6 + i / 6) % 1);
          const x = lerp(lx + 170, rx - 210, o);
          return o < flow ? <circle key={i} cx={x} cy={y + Math.sin(o * Math.PI * 2 + i) * 18} r={7} fill={DD.glow} opacity={0.8 * Math.sin(o * Math.PI)} /> : null;
        })}
        <line x1={lx + 170} y1={y} x2={lerp(lx + 170, rx - 210, flow)} y2={y} stroke={DD.glow} strokeWidth="5" strokeDasharray="18 14" strokeDashoffset={-t * 60} opacity="0.85" />
        <path d={`M ${rx - 240} ${y - 26} L ${rx - 206} ${y} L ${rx - 240} ${y + 26}`} fill="none" stroke={DD.glow} strokeWidth="6" opacity={flow} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={rx} cy={y} r={(190 + i * 40) * swS * expo(seg(t, sw, sw + 0.7))} fill="none" stroke={`rgba(${RGB.glow},${0.5 - i * 0.14})`} strokeWidth={4 - i} strokeDasharray={i === 1 ? "30 20" : undefined} transform={`rotate(${t * (i % 2 ? -20 : 25)} ${rx} ${y})`} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: lx - 200, top: y - 130, width: 400, height: 260, borderRadius: 16, overflow: "hidden", border: `3px solid ${DD.steel}`, boxShadow: "0 20px 60px rgba(0,0,0,0.7)", opacity: expo(seg(t, 0.1, 0.5)) }}>
        {str(p.left) && <Fill media={str(p.left)} push={0.1} len={dur} filter="brightness(0.75)" />}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.06em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>DOOMSDAY</div>
        </AbsoluteFill>
      </div>
      <div style={{ position: "absolute", left: rx - 230, top: y - 70, width: 460, textAlign: "center", opacity: expo(seg(t, sw, sw + 0.5)), transform: `scale(${swS * (1.3 - 0.3 * expo(seg(t, sw, sw + 0.5)))})`, fontFamily: ddFonts.display, fontSize: 112, lineHeight: 0.95, letterSpacing: "0.04em", color: DD.white, textShadow: `0 0 ${30 + 30 * glow}px rgba(${RGB.glow},0.9), 0 4px 0 rgba(0,0,0,0.6)` }}>SECRET<br />WARS</div>
      {t > big && <Tag text={str(p.bigTag, "THE BIGGER EVENT")} x={rx} y={y + 250} at={big} size={40} />}
      {t > intro && <Tag text={str(p.introTag, "THE BIG INTRODUCTION")} x={lx} y={y + 200} at={intro} size={40} fill />}
      <Big text={str(p.title, "WHERE THE CAMEOS WENT")} x={CX} y={110} size={84} at={0.15} t={t} steel />
      <Sfx at={sw} src={DSFX.shimmer} vol={0.3} />
      {big < 90 && <Sfx at={big} src={DSFX.stingB} vol={0.26} />}
      {intro < 90 && <Sfx at={intro} src={DSFX.click} vol={0.3} />}
    </>
  );
};

/** pace: a line graph draws itself (slow first half, then rising); b[0] "SLOW" zone, b[1] Infinity War line, b[2] tag. */
const ModePace: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const x0 = 260, x1 = 1660, y0 = 800, y1 = 260;
  const pts = new Array(61).fill(0).map((_, i) => {
    const u = i / 60;
    const v = u < 0.5 ? 0.28 + 0.06 * Math.sin(u * 30) + 0.1 * u : 0.33 + 0.62 * eo((u - 0.5) / 0.5) + 0.04 * Math.sin(u * 40);
    return [lerp(x0, x1, u), lerp(y0, y1, v)] as const;
  });
  const draw = seg(t, 0.3, Math.max(1.5, (b[0] ?? 2) + 1.6));
  const n = Math.max(2, Math.round(draw * 60) + 1);
  const d = pts.slice(0, n).map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const iw = b[1] ?? 99, slow = b[0] ?? 99, tg = b[2] ?? 99;
  const iwK = eo(seg(t, iw, iw + 0.8));
  const head = pts[n - 1];
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={9} />
      <Vignette />
      <Big text={str(p.title, "PACING")} x={CX} y={90} size={96} at={0.1} t={t} steel />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={DD.steel} strokeWidth="3" opacity="0.6" />
        <line x1={x0} y1={y0} x2={x0} y2={y1 - 30} stroke={DD.steel} strokeWidth="3" opacity="0.6" />
        <line x1={(x0 + x1) / 2} y1={y0} x2={(x0 + x1) / 2} y2={y1 - 30} stroke={DD.steel} strokeWidth="2" strokeDasharray="8 10" opacity="0.4" />
        <rect x={x0} y={y1 - 30} width={((x1 - x0) / 2) * eo(seg(t, slow, slow + 0.6))} height={y0 - y1 + 30} fill={`rgba(${RGB.alertGlow},0.08)`} />
        {iwK > 0 && <line x1={x0} y1={y1 + 30} x2={lerp(x0, x1, iwK)} y2={y1 + 30} stroke={DD.alertGlow} strokeWidth="6" strokeDasharray="22 12" opacity="0.85" />}
        <path d={d} fill="none" stroke={DD.glow} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px rgba(${RGB.glow},0.7))` }} />
        <circle cx={head[0]} cy={head[1]} r={14 + 3 * Math.sin(t * 8)} fill={DD.white} />
      </svg>
      <Big text="1ST HALF" x={(x0 + (x0 + x1) / 2) / 2} y={y0 + 24} size={44} at={0.4} t={t} color={DD.steel} />
      <Big text="2ND HALF" x={((x0 + x1) / 2 + x1) / 2} y={y0 + 24} size={44} at={0.4} t={t} color={DD.steel} />
      <Big text="INTENSITY" x={x0 - 40} y={y1 - 110} size={36} at={0.4} t={t} color={DD.steel} />
      {t > slow && <Tag text={str(p.slowTag, "SLOWER IN PARTS")} x={(x0 + (x0 + x1) / 2) / 2} y={y1 + 140} at={slow} size={40} tone="alert" />}
      {iwK > 0 && <Tag text="INFINITY WAR: NON-STOP" x={x1 - 240} y={y1 - 6} at={iw} size={34} tone="alert" />}
      {t > tg && <Tag text={str(p.tag, "TIME TO BUILD THE CHARACTERS")} x={CX} y={y0 - 150} at={tg} size={42} fill />}
      <Sfx at={0.35} src={DSFX.riserShort} vol={0.18} />
      {slow < 90 && <Sfx at={slow} src={DSFX.tickA} vol={0.3} />}
      {iw < 90 && <Sfx at={iw} src={DSFX.whooshB} vol={0.22} />}
      {tg < 90 && <Sfx at={tg} src={DSFX.click} vol={0.3} />}
    </>
  );
};

/** scale: full clip + ripple rings + big word on b[0]. */
const ModeScale: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 1;
  return (
    <>
      <AbsoluteFill><Fill media={str(p.media)} pos={str(p.pos, "50% 45%")} push={0.12} len={dur} filter="contrast(1.06) saturate(1.08)" /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(60% 60% at 50% 50%, transparent, rgba(0,0,0,0.55))" }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {[0, 1, 2, 3].map((i) => {
          const q = seg(t, a + i * 0.18, a + i * 0.18 + 1.4);
          return q > 0 && q < 1 ? <circle key={i} cx={CX} cy={H / 2} r={100 + 900 * eo(q)} fill="none" stroke={`rgba(${RGB.glow},${0.7 * (1 - q)})`} strokeWidth={10 * (1 - q) + 2} /> : null;
        })}
      </svg>
      <Big text={str(p.word, "SCALE")} x={CX} y={H / 2 - 110} size={230} at={a} t={t} steel spacing={0.14} />
      {str(p.tag) && <Tag text={str(p.tag)} x={CX} y={H / 2 + 170} at={a + 0.5} size={44} />}
      <Flash at={a} k={0.3} />
      <Sfx at={a} src={DSFX.hitB} vol={0.3} />
    </>
  );
};

/** lock: a padlock closes over blurred footage, "NO SPOILERS" — b[0] = lock. */
const ModeLock: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 0.9;
  const shut = expo(seg(t, a, a + 0.25));
  const sx = shake(t, a, 10, 0.4);
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.75} blur={18} />
      <Vignette />
      <div style={{ position: "absolute", left: CX - 130 + sx, top: 250, width: 260, height: 330 }}>
        <svg width={260} height={330} viewBox="0 0 260 330">
          <path d={`M 60 ${150 - 50 * (1 - shut)} V 95 a 70 70 0 0 1 140 0 V ${150 - 50 * (1 - shut) + (1 - shut) * 0}`} fill="none" stroke={DD.steel} strokeWidth="26" strokeLinecap="round" transform={`translate(0 ${-40 * (1 - shut)})`} />
          <rect x="20" y="140" width="220" height="180" rx="26" fill={DD.panel} stroke={DD.glow} strokeWidth="6" />
          <circle cx="130" cy="215" r="22" fill={DD.glow} />
          <rect x="122" y="225" width="16" height="50" rx="6" fill={DD.glow} />
        </svg>
      </div>
      <Big text={str(p.word, "NO SPOILERS")} x={CX} y={630} size={150} at={a + 0.1} t={t} steel spacing={0.08} />
      {str(p.tag) && <Tag text={str(p.tag)} x={CX} y={830} at={a + 0.6} size={42} />}
      <Sfx at={a} src={DSFX.lock} vol={0.4} />
    </>
  );
};

/** doom: spotlight sweep over the Doom still, chips on b[i]. */
const ModeDoom: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const chips = arr<string>(p.chips);
  const sweep = io(seg(t, 0.1, 1.6));
  const lx = lerp(-300, 640, sweep) + Math.sin(t * 0.9) * 30;
  const media = str(p.media);
  return (
    <>
      <AbsoluteFill><Fill media={media} pos={str(p.pos, "50% 35%")} push={0.1} len={dur} filter="contrast(1.1) saturate(0.9)" /></AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(28% 55% at ${((lx + 260) / W) * 100}% 42%, transparent 0%, rgba(0,0,0,${0.35 + 0.5 * (1 - sweep)}) 55%, rgba(0,0,0,0.9) 100%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, transparent 45%, rgba(3,6,4,0.85) 70%)" }} />
      <div style={{ position: "absolute", right: 120, top: 150, width: 620 }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.2em", color: DD.glow, opacity: eo(seg(t, 0.4, 0.8)) }}>{str(p.kicker, "THE CORE OF THE FILM")}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 150, lineHeight: 0.95, letterSpacing: "0.03em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: expo(seg(t, 0.6, 1.1)), transform: `translateX(${(1 - expo(seg(t, 0.6, 1.1))) * 60}px)`, filter: `drop-shadow(0 0 30px rgba(${RGB.glow},0.35))` }}>{str(p.title, "DOCTOR DOOM")}</div>
        {chips.map((c, i) => {
          const a = b[i] ?? 1.4 + i * 0.6, q = expo(seg(t, a, a + 0.4));
          return (
            <div key={i} style={{ marginTop: 22, opacity: q, transform: `translateX(${(1 - q) * 80}px)`, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 14, height: 14, transform: "rotate(45deg)", background: DD.glow, boxShadow: `0 0 12px ${DD.glow}` }} />
              <div style={{ fontFamily: ddFonts.display, fontSize: 58, letterSpacing: "0.08em", color: DD.white, whiteSpace: "nowrap", textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>{c}</div>
            </div>
          );
        })}
      </div>
      {chips.map((_, i) => <Sfx key={i} at={b[i] ?? 1.4 + i * 0.6} src={[DSFX.slashA, DSFX.tickC, DSFX.slashB, DSFX.hitA][i % 4]} vol={0.26} />)}
      <Sfx at={0.15} src={DSFX.breath} vol={0.2} />
    </>
  );
};

/** morph: Iron Man → Doom wipe (same actor). b[0] = wipe. */
const ModeMorph: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 1.6;
  const w = io(seg(t, a, a + 1.1));
  const edge = lerp(-40, W + 40, w);
  return (
    <>
      <AbsoluteFill><Fill media={str(p.left)} pos={str(p.leftPos, "50% 40%")} push={0.06} len={dur} filter="contrast(1.05) saturate(1.1)" /></AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 ${W - edge}px 0 0)` }}><Fill media={str(p.right)} pos={str(p.rightPos, "50% 40%")} push={0.06} len={dur} filter="contrast(1.1) saturate(0.95)" /></AbsoluteFill>
      {w > 0 && w < 1 && <div style={{ position: "absolute", left: edge - 4, top: 0, width: 8, height: H, background: DD.glow, boxShadow: `0 0 40px 12px rgba(${RGB.glow},0.7)` }} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 25%, transparent 70%, rgba(0,0,0,0.6) 100%)" }} />
      <div style={{ position: "absolute", left: 90, top: 70, opacity: 1 - seg(t, a + 0.2, a + 0.6) }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.05em", color: "#FFD27A", textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>{str(p.leftName, "IRON MAN")}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.14em", color: DD.white }}>{str(p.leftSub, "2008 – 2019")}</div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 70, opacity: eo(seg(t, a + 0.9, a + 1.3)) }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.05em", color: DD.glow, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>{str(p.rightName, "DOCTOR DOOM")}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.14em", color: DD.white }}>{str(p.rightSub, "2026")}</div>
      </div>
      <Tag text={str(p.actor, "ROBERT DOWNEY JR.")} x={W - 330} y={110} at={0.3} size={40} />
      <Sfx at={a} src={DSFX.whooshD} vol={0.3} />
      <Sfx at={a + 0.9} src={DSFX.stingB} vol={0.28} />
    </>
  );
};

/** cast: tile grid; equal bars grow at b[0]; b[1] tag; b[2] some tiles dim (`dim` indexes) with "SHORT VISITS". */
type Tile = { media: string; name: string };
const ModeCast: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const tiles = arr<Tile>(p.tiles);
  const dim = arr<number>(p.dim);
  const cols = Math.min(4, tiles.length), rows = Math.ceil(tiles.length / cols);
  const tw = 380, th = 250, gx = 30, gy = 92;
  const ox = CX - (cols * tw + (cols - 1) * gx) / 2, oy = 210 + (rows === 1 ? 120 : 0);
  const bars = b[0] ?? 1.2, tg = b[1] ?? 99, dm = b[2] ?? 99;
  return (
    <>
      <Field seed={11} />
      <Vignette />
      <Big text={str(p.title, "EVERYONE GETS SPACE")} x={CX} y={80} size={86} at={0.1} t={t} steel />
      {tiles.map((c, i) => {
        const x = ox + (i % cols) * (tw + gx), y = oy + Math.floor(i / cols) * (th + gy);
        const q = expo(seg(t, 0.2 + i * 0.08, 0.6 + i * 0.08));
        const dk = dim.includes(i) ? eo(seg(t, dm, dm + 0.5)) : 0;
        const bar = eo(seg(t, bars + i * 0.05, bars + 0.7 + i * 0.05)) * (1 - 0.6 * dk);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: tw, opacity: q, transform: `translateY(${(1 - q) * 40}px) translateY(${Math.sin(t * 1.3 + i) * 3}px)` }}>
            <div style={{ width: tw, height: th, borderRadius: 12, overflow: "hidden", border: `2px solid ${DD.steel}66`, boxShadow: "0 14px 40px rgba(0,0,0,0.6)" }}>
              <Img src={staticFile(still(c.media))} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `grayscale(${dk}) brightness(${1 - 0.45 * dk})`, transform: `scale(${1.05 + 0.04 * Math.sin(t * 0.5 + i)})` }} />
            </div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.08em", color: DD.white, width: 170, whiteSpace: "nowrap" }}>{c.name}</div>
              <div style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(174,183,178,0.18)", overflow: "hidden" }}>
                <div style={{ width: `${bar * 100}%`, height: "100%", background: dk > 0.5 ? DD.steel : DD.glow, boxShadow: `0 0 10px rgba(${RGB.glow},0.6)` }} />
              </div>
            </div>
          </div>
        );
      })}
      {t > tg && <Tag text={str(p.tag, "RUSSO BROTHERS: DONE IT BEFORE")} x={CX} y={H - 200} at={tg} size={42} fill />}
      {t > dm && (dim.length > 0 || str(p.dimTag)) && <Tag text={str(p.dimTag, "A FEW JUST PASS THROUGH")} x={CX} y={H - 200} at={dm} size={42} tone="steel" />}
      <Sfx at={bars} src={DSFX.riserShort} vol={0.16} />
      {tg < 90 && <Sfx at={tg} src={DSFX.click} vol={0.3} />}
      {dm < 90 && <Sfx at={dm} src={DSFX.tickC} vol={0.28} />}
    </>
  );
};

/** balance: scale tips to WORKED at b[0], to DIDN'T at b[1], levels at b[2] → "BALANCED". */
const ModeBalance: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 1, c = b[1] ?? 2.5, d = b[2] ?? 4;
  const tilt = -12 * io(seg(t, a, a + 0.7)) + 24 * io(seg(t, c, c + 0.8)) - 12 * io(seg(t, d, d + 1.0));
  const wob = Math.sin(t * 2.2) * 1.2 * (1 - seg(t, d, d + 1.5)) + (t > d ? Math.sin((t - d) * 6) * 2 * Math.exp(-(t - d) * 2.5) : 0);
  const ang = ((tilt + wob) * Math.PI) / 180;
  const cx = CX, cy = 400, L = 470;
  const lx = cx - L * Math.cos(ang), ly = cy - L * Math.sin(ang), rx = cx + L * Math.cos(ang), ry = cy + L * Math.sin(ang);
  const Pan: React.FC<{ x: number; y: number; label: string; ok: boolean }> = ({ x, y, label, ok }) => (
    <>
      <line x1={x} y1={y} x2={x - 120} y2={y + 200} stroke={DD.steel} strokeWidth="3" />
      <line x1={x} y1={y} x2={x + 120} y2={y + 200} stroke={DD.steel} strokeWidth="3" />
      <path d={`M ${x - 160} ${y + 200} Q ${x} ${y + 290} ${x + 160} ${y + 200} Z`} fill={DD.panel} stroke={ok ? DD.glow : DD.alertGlow} strokeWidth="5" />
      <text x={x} y={y + 340} textAnchor="middle" fontFamily="Bebas Neue" fontSize="52" letterSpacing="4" fill={ok ? DD.glow : DD.alertGlow}>{label}</text>
    </>
  );
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={13} />
      <Vignette />
      <Big text={str(p.title, "EMOTIONAL MOMENTS")} x={CX} y={80} size={90} at={0.1} t={t} steel />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={cx} y1={cy} x2={cx} y2={cy + 460} stroke={DD.steel} strokeWidth="10" />
        <path d={`M ${cx - 120} ${cy + 470} L ${cx + 120} ${cy + 470}`} stroke={DD.steel} strokeWidth="14" strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={DD.white} strokeWidth="12" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="20" fill={DD.glow} />
        <Pan x={lx} y={ly} label={str(p.left, "SOME WORKED")} ok={p.leftOk !== false} />
        <Pan x={rx} y={ry} label={str(p.right, "SOME DIDN'T")} ok={p.rightOk === true} />
      </svg>
      {t > d && <Stamp text={str(p.stampText, "BALANCED")} x={cx} y={cy - 90} at={d + 0.6} t={t} size={80} rot={-3} />}
      <Sfx at={a} src={DSFX.tickA} vol={0.28} />
      <Sfx at={c} src={DSFX.tickB} vol={0.28} />
      <Sfx at={d + 0.6} src={DSFX.hitA} vol={0.3} />
    </>
  );
};

/** tech: two meters (VFX, MUSIC) fill to TOP NOTCH on b[0], b[1]; equaliser bars dance; clip behind. */
const ModeTech: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const labels = arr<string>(p.meters, ["VFX", "MUSIC"]);
  return (
    <>
      <AbsoluteFill><Fill media={str(p.media)} pos={str(p.pos)} push={0.1} len={dur} filter="brightness(0.55) saturate(1.05)" /></AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,6,4,0.85) 0%, rgba(3,6,4,0.5) 50%, rgba(3,6,4,0.15) 100%)" }} />
      <div style={{ position: "absolute", left: 140, top: 200 }}>
        {labels.map((l, i) => {
          const a = b[i] ?? 0.8 + i, q = expo(seg(t, a, a + 1.0));
          return (
            <div key={i} style={{ marginBottom: 70, opacity: eo(seg(t, a - 0.3, a)) }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
                <div style={{ fontFamily: ddFonts.display, fontSize: 110, letterSpacing: "0.06em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{l}</div>
                <div style={{ fontFamily: ddFonts.display, fontSize: 56, color: DD.glow, letterSpacing: "0.12em", opacity: seg(t, a + 0.8, a + 1.1) }}>TOP NOTCH</div>
              </div>
              <div style={{ width: 760, height: 26, borderRadius: 13, background: "rgba(174,183,178,0.2)", overflow: "hidden", border: `2px solid ${DD.steel}55` }}>
                <div style={{ width: `${q * 100}%`, height: "100%", background: `linear-gradient(90deg, ${DD.green}, ${DD.glow})`, boxShadow: `0 0 18px rgba(${RGB.glow},0.8)` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 150, bottom: 190, display: "flex", alignItems: "flex-end", gap: 10, height: 260 }}>
        {new Array(16).fill(0).map((_, i) => {
          const h = 40 + 200 * Math.abs(Math.sin(t * (3 + (i % 5)) + i * 1.7)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 1.1 + i)));
          return <div key={i} style={{ width: 22, height: h, borderRadius: 4, background: `linear-gradient(0deg, ${DD.green}, ${DD.glow})`, opacity: 0.85 }} />;
        })}
      </div>
      {labels.map((_, i) => <Sfx key={i} at={(b[i] ?? 0.8 + i) + 0.9} src={i ? DSFX.shimmer : DSFX.spark} vol={0.26} />)}
    </>
  );
};

/** credits: two locked cards (MID-CREDIT, POST-CREDIT) with static; b[0], b[1] appear; b[2] arrow → SECRET WARS. */
const ModeCredits: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const names = arr<string>(p.cards, ["MID-CREDIT SCENE", "POST-CREDIT SCENE"]);
  const ar = b[2] ?? 99;
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={17} />
      <Vignette />
      <Big text={str(p.title, "AFTER THE CREDITS")} x={CX} y={80} size={90} at={0.1} t={t} steel />
      {names.map((n, i) => {
        const a = b[i] ?? 0.5 + i * 0.7, q = expo(seg(t, a, a + 0.4));
        const x = 260 + i * 760, y = 260, sx = shake(t, a + 0.35, 8, 0.4);
        const hot = i === 0 && num(p.hot, -1) === 0;
        return (
          <div key={i} style={{ position: "absolute", left: x + sx, top: y, width: 640, height: 380, opacity: q, transform: `scale(${1.2 - 0.2 * q})`, borderRadius: 16, overflow: "hidden", border: `3px solid ${hot ? DD.glow : DD.steel}`, boxShadow: hot ? `0 0 50px rgba(${RGB.glow},0.5)` : "0 20px 60px rgba(0,0,0,0.7)" }}>
            {str(p.media) && <Fill media={str(p.media)} push={0.05} len={dur} filter="blur(22px) brightness(0.45)" />}
            <svg width={640} height={380} style={{ position: "absolute", opacity: 0.35 }}>
              {new Array(40).fill(0).map((_, k) => <rect key={k} x={0} y={(k * 37 + Math.floor(t * 24) * 13) % 380} width={640} height={2} fill="#fff" opacity={0.3 + 0.4 * ((k * 7 + Math.floor(t * 24)) % 3) / 3} />)}
            </svg>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 14 }}>
              <svg width="90" height="110" viewBox="0 0 90 110"><path d="M22 50 V34 a23 23 0 0 1 46 0 V50" fill="none" stroke={DD.steel} strokeWidth="9" /><rect x="8" y="48" width="74" height="58" rx="10" fill={DD.panel} stroke={DD.glow} strokeWidth="4" /></svg>
              <div style={{ fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.1em", color: DD.white }}>{n}</div>
              {hot && <div style={{ fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.14em", color: DD.glow, opacity: seg(t, (b[3] ?? 99), (b[3] ?? 99) + 0.3) }}>THE BIG ONE</div>}
            </AbsoluteFill>
          </div>
        );
      })}
      {t > ar && (
        <>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <path d={`M ${CX} 690 V ${lerp(690, 790, eo(seg(t, ar, ar + 0.4)))}`} stroke={DD.glow} strokeWidth="6" />
          </svg>
          <Tag text={str(p.tag, "BOTH LEAD INTO SECRET WARS")} x={CX} y={840} at={ar + 0.2} size={46} fill />
        </>
      )}
      {names.map((_, i) => <Sfx key={i} at={b[i] ?? 0.5 + i * 0.7} src={DSFX.lock} vol={0.3} />)}
      {ar < 90 && <Sfx at={ar + 0.2} src={DSFX.stingA} vol={0.26} />}
    </>
  );
};

/** tip: theatre screen card "INFINITY VISION"; b[0] warning, b[1] ✓ row, b[2] next-video tag. */
const ModeTip: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const warn = b[0] ?? 99, ok = b[1] ?? 99, nx = b[2] ?? 99;
  const enter = expo(seg(t, 0.1, 0.7));
  const sw = seg(t, 0.6, 1.6);
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.35} />
      <Field seed={19} />
      <Vignette />
      <Big text={str(p.kicker, "THEATRE TIP")} x={CX} y={80} size={56} at={0.1} t={t} color={DD.glow} spacing={0.2} />
      <div style={{ position: "absolute", left: CX - 560, top: 170, width: 1120, height: 380, opacity: enter, transform: `perspective(1400px) rotateX(${(1 - enter) * 20}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "40px 40px 12px 12px / 60px 60px 12px 12px", background: "linear-gradient(180deg, #0D1A13, #050806)", border: `4px solid ${DD.glow}`, boxShadow: `0 0 80px rgba(${RGB.glow},${0.25 + 0.15 * Math.sin(t * 3)}), inset 0 0 80px rgba(${RGB.glow},0.15)`, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${lerp(-20, 100, sw)}%, rgba(255,255,255,0.18) ${lerp(-10, 110, sw)}%, transparent ${lerp(0, 120, sw)}%)` }} />
        </div>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.3em", color: DD.steel }}>WATCH IT IN</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 170, lineHeight: 1, letterSpacing: "0.05em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 30px rgba(${RGB.glow},0.5))` }}>{str(p.name, "INFINITY VISION")}</div>
          <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 30, color: DD.glow, letterSpacing: "0.06em" }}>{str(p.note, "Disney-certified theatres")}</div>
        </AbsoluteFill>
      </div>
      {t > warn && (
        <div style={{ position: "absolute", left: CX - 640, top: 600, width: 1280, display: "flex", alignItems: "center", gap: 20, opacity: expo(seg(t, warn, warn + 0.4)), transform: `translateX(${shake(t, warn, 8, 0.35)}px)` }}>
          <Check ok={false} size={56} />
          <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 38, color: DD.white, whiteSpace: "nowrap" }}>{str(p.warn, "Some screens are reported to miss the post-credit scene")}</div>
        </div>
      )}
      {t > ok && (
        <div style={{ position: "absolute", left: CX - 640, top: 700, width: 1280, display: "flex", alignItems: "center", gap: 20, opacity: expo(seg(t, ok, ok + 0.4)) }}>
          <Check ok size={56} />
          <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 38, color: DD.white, whiteSpace: "nowrap" }}>{str(p.ok, "Mid-credit + post-credit: both shown")}</div>
        </div>
      )}
      {t > nx && <Tag text={str(p.next, "FULL SPOILER EXPLANATION: NEXT VIDEO")} x={CX} y={845} at={nx} size={40} fill />}
      <Sfx at={0.4} src={DSFX.shimmer} vol={0.24} />
      {warn < 90 && <Sfx at={warn} src={DSFX.glitch} vol={0.22} />}
      {ok < 90 && <Sfx at={ok} src={DSFX.click} vol={0.3} />}
      {nx < 90 && <Sfx at={nx} src={DSFX.whooshA} vol={0.2} />}
    </>
  );
};

/** verdict: clip + "GENUINELY SATISFIED" stamp at b[0], then title at b[1]. */
const ModeVerdict: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 0.8, c = b[1] ?? 99;
  return (
    <>
      <AbsoluteFill><Fill media={str(p.media)} pos={str(p.pos)} push={0.1} len={dur} filter={`brightness(${0.85 - 0.3 * seg(t, a, a + 0.5)})`} /></AbsoluteFill>
      <Vignette />
      <Big text={str(p.kicker, "MY VERDICT")} x={CX} y={190} size={56} at={0.2} t={t} color={DD.glow} spacing={0.25} />
      <Stamp text={str(p.stampText, "GENUINELY SATISFIED")} x={CX} y={440} at={a} t={t} size={120} rot={-4} />
      {c < 90 && <SteelTitle text={str(p.title, "GO WATCH IT")} x={CX} y={620} size={130} at={c} tracking={0.06} />}
      <Sfx at={a} src={DSFX.hitB} vol={0.34} />
      {c < 90 && <Sfx at={c + 0.02} src={DSFX.stingA} vol={0.3} />}
    </>
  );
};

/** end: silent end screen — comment your rating, subscribe, next-video tease, channel logo. */
const ModeEnd: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p }) => {
  const q = eo(seg(t, 0.2, 1.0));
  const stars = new Array(10).fill(0);
  const pulse = 1 + 0.04 * Math.sin(t * 4);
  return (
    <>
      <AbsoluteFill style={{ opacity: 0.4 * q }}><Fill media={str(p.media)} push={0.06} len={dur} filter="blur(6px) brightness(0.5) grayscale(0.3)" /></AbsoluteFill>
      <Vignette />
      <SteelTitle text={str(p.title, "YOUR RATING?")} x={CX} y={70} size={120} at={0.3} tracking={0.05} />
      <div style={{ position: "absolute", left: CX - 520, top: 225, width: 1040, display: "flex", justifyContent: "center", gap: 14 }}>
        {!p.noStars && stars.map((_, i) => {
          const a = 0.8 + i * 0.12, s = expo(seg(t, a, a + 0.3));
          return (
            <svg key={i} width="84" height="84" viewBox="0 0 24 24" style={{ transform: `scale(${s})`, opacity: s }}>
              <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.9-6.3 3.9 1.7-7L2 9.2l7.1-.6z" fill={i < 9 ? DD.glow : "transparent"} stroke={DD.glow} strokeWidth="1.2" />
            </svg>
          );
        })}
      </div>
      <Big text={str(p.line, "COMMENT YOUR SCORE OUT OF 10")} x={CX} y={330} size={50} at={2.0} t={t} color={DD.white} spacing={0.1} />
      <div style={{ position: "absolute", left: 180, top: 430, width: 860, height: 484, border: `3px solid rgba(${RGB.glow},${0.6 * q})`, borderRadius: 10, boxShadow: `0 0 40px rgba(${RGB.glow},0.2)` }}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10, opacity: eo(seg(t, 1.0, 1.5)) }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.2em", color: DD.glow }}>{str(p.nextK, "NEXT VIDEO")}</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 78, lineHeight: 1, letterSpacing: "0.04em", color: DD.white, textAlign: "center" }}>{str(p.next1, "MID & POST-CREDIT")}<br />{str(p.next2, "SCENES EXPLAINED")}</div>
        </AbsoluteFill>
      </div>
      <div style={{ position: "absolute", left: 1290, top: 470, width: 400, height: 400, borderRadius: "50%", border: `3px solid rgba(${RGB.glow},${0.6 * q})`, boxShadow: `0 0 40px rgba(${RGB.glow},0.2)`, overflow: "hidden", background: "#000" }}>
        <Img src={staticFile(str(p.logo, "doomsday/quiz/logo-new.png"))} style={{ width: "100%", height: "100%", objectFit: "contain", opacity: eo(seg(t, 0.8, 1.4)) }} />
      </div>
      <div style={{ position: "absolute", left: 1490, top: 930, transform: `translate(-50%,-50%) scale(${pulse * expo(seg(t, 1.4, 1.8))})`, background: "#E62117", borderRadius: 10, padding: "10px 34px 6px", fontFamily: ddFonts.display, fontSize: 52, letterSpacing: "0.1em", color: "#fff", boxShadow: "0 8px 30px rgba(230,33,23,0.45)" }}>SUBSCRIBE</div>
      <Sfx at={0.3} src={DSFX.shimmer} vol={0.2} />
      <Sfx at={1.45} src={DSFX.click} vol={0.3} />
    </>
  );
};


/** film: full-bleed trailer beats [{media, at, pos}] (each beat ≤ its clip length: the builder guarantees no held frame),
    crossfades between beats, optional quote {text, at} and tag {text, at}. */
type FB = { media: string; at: number; pos?: string };
const ModeFilm: React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }> = ({ t, dur, p }) => {
  const beats = arr<FB>(p.beats);
  const q = (p.quote ?? null) as { text: string; at: number; until?: number } | null;
  const tg = (p.tag ?? null) as { text: string; at: number } | null;
  return (
    <>
      {beats.map((bt, i) => {
        const a0 = bt.at, a1 = i + 1 < beats.length ? beats[i + 1].at + 0.2 : dur + 1;
        if (t < a0 - 0.05 || t > a1) return null;
        const k = i === 0 ? 1 : eo(seg(t, a0, a0 + 0.2));
        return (
          <AbsoluteFill key={i} style={{ opacity: k }}>
            <Fill media={bt.media} pos={bt.pos} push={0.05} len={a1 - a0} from={a0} filter="contrast(1.05) saturate(1.06)" />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, transparent 18%, transparent 68%, rgba(0,0,0,0.6) 100%)", boxShadow: "inset 0 0 220px rgba(0,0,0,0.5)" }} />
      {q && t >= q.at && (q.until === undefined || t < q.until + 0.3) && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.3 * eo(seg(t, q.at, q.at + 0.4)) * (q.until === undefined ? 1 : 1 - seg(t, q.until, q.until + 0.3))})`, opacity: q.until === undefined ? 1 : 1 - seg(t, q.until, q.until + 0.3) }}>
          <div style={{ transform: `scale(${1.2 - 0.2 * expo(seg(t, q.at, q.at + 0.5))})`, opacity: expo(seg(t, q.at, q.at + 0.4)), fontFamily: ddFonts.display, fontSize: 150, letterSpacing: "0.05em", lineHeight: 1, textAlign: "center", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 8px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 40px rgba(${RGB.glow},0.4))` }}>{q.text}</div>
        </AbsoluteFill>
      )}
      {q && <Sfx at={q.at} src={DSFX.hitA} vol={0.3} />}
      {tg && t >= tg.at && <Tag text={tg.text} x={CX} y={150} at={tg.at} size={44} />}
      {tg && <Sfx at={tg.at} src={DSFX.click} vol={0.26} />}
      {beats.slice(1).map((bt, i) => (i % 2 === 0 ? <Sfx key={i} at={bt.at - 0.08} src={[DSFX.whooshC, DSFX.whooshA, DSFX.whooshD, DSFX.whooshB][i % 4]} vol={0.1} /> : null))}
    </>
  );
};

export const MODES: Record<string, React.FC<{ t: number; dur: number; p: Record<string, unknown>; b: number[] }>> = {
  stamp: ModeStamp, meter: ModeMeter, expect: ModeExpect, bridge: ModeBridge, pace: ModePace, scale: ModeScale, lock: ModeLock,
  doom: ModeDoom, morph: ModeMorph, cast: ModeCast, balance: ModeBalance, tech: ModeTech, credits: ModeCredits, tip: ModeTip,
  verdict: ModeVerdict, end: ModeEnd, film: ModeFilm,
};

const RvBoard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const M = MODES[str(props.mode, "stamp")] ?? ModeStamp;
  const b = arr<number>(props.beatTimes);
  return (
    <AbsoluteFill style={{ background: DD.void, overflow: "hidden" }}>
      {/* slow camera push on every board so nothing reads as a frozen frame (freezedetect / viewer) */}
      <AbsoluteFill style={{ transform: str(props.mode) === "film" ? undefined : `scale(${1.0 + 0.045 * Math.min(1, t / Math.max(1, dur))}) translate(${Math.sin(t * 0.35) * 6}px, ${Math.cos(t * 0.3) * 4}px)` }}>
        <M t={t} dur={dur} p={props} b={b} />
      </AbsoluteFill>
      <Subs subs={arr<SubT>(props.subs)} />
    </AbsoluteFill>
  );
};

export const REVIEW_SCENES = { rvBoard: RvBoard };
