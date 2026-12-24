import React from "react";
import { AbsoluteFill } from "remotion";
import { eo, expo, Flash, seg, Sfx, shake, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: "what happened to Kang and The Kang Dynasty?" (dd-kang-dynasty, 2026-12-03).
   Drawn boards that ddFull shows through the prop `kang`:
     plates : film-title plates (1 = centred, 2 = stacked with an arrow). A plate can swap its text (glitch wipe),
              crack, break in two and fall, take a slanted stamp, and carry a marker pill that slides to another plate.
     count  : a big counting number with a label (box office).
   `clear` keeps the footage visible behind (light scrim) instead of the dark void.
   Everything sits inside the safe zone (y 360–1180); captions go below (capY 1250). */

const G = RGB.glow;
const AL = RGB.alert;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
type Tone = "steel" | "green" | "alert";
const rgbOf = (tn?: Tone) => (tn === "alert" ? AL : tn === "steel" ? RGB.steel : G);

export type PlateSwap = { at: number; text: string; sub?: string; kicker?: string; tone?: Tone };
export type Plate = { at: number; text: string; sub?: string; kicker?: string; tone?: Tone; swaps?: PlateSwap[]; stamp?: string; stampAt?: number; stampTone?: Tone; crackAt?: number; breakAt?: number };
export type Kang =
  | { mode: "plates"; at: number; until?: number; clear?: boolean; header?: string; headerAt?: number; plates: Plate[]; marker?: { text: string; at: number; on: number; moveAt?: number; to?: number } }
  | { mode: "count"; at: number; until?: number; clear?: boolean; label: string; to: number; prefix?: string; suffix?: string; dur?: number; note?: string; noteAt?: number; y?: number };

const PW = 880, PH = 250;
const sizeFor = (s: string) => (s.length <= 9 ? 132 : s.length <= 13 ? 104 : s.length <= 17 ? 84 : s.length <= 22 ? 66 : 54);

/** jagged crack lines across a plate, drawn on from `k` 0→1 */
const Cracks: React.FC<{ k: number; seed: number }> = ({ k, seed }) => {
  const lines = new Array(5).fill(0).map((_, i) => {
    let x = PW * (0.42 + 0.16 * rnd(i, seed)), y = PH * (0.35 + 0.3 * rnd(i, seed + 1));
    const ang = (i / 5) * Math.PI * 2 + rnd(i, seed + 2);
    const pts = [`${x},${y}`];
    for (let j = 0; j < 6; j++) {
      const a = ang + (rnd(i * 7 + j, seed + 3) - 0.5) * 1.3;
      x += Math.cos(a) * (60 + 70 * rnd(i * 11 + j, seed + 4)); y += Math.sin(a) * (22 + 30 * rnd(i * 13 + j, seed + 5));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  });
  return (
    <svg width={PW} height={PH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {lines.map((p, i) => <polyline key={i} points={p} fill="none" stroke={`rgb(${AL})`} strokeWidth={i === 0 ? 5 : 3} strokeLinejoin="bevel" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 8px rgba(${AL},0.9))` }} />)}
      {lines.map((p, i) => <polyline key={`w${i}`} points={p} fill="none" stroke="#fff" strokeWidth={1.2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} opacity={0.8} />)}
    </svg>
  );
};

const PlateBox: React.FC<{ p: Plate; x: number; y: number; i: number; k?: number }> = ({ p, x, y, i, k = 1 }) => {
  const t = useT();
  if (t < p.at - 0.02) return null;
  const inn = expo(seg(t, p.at, p.at + 0.45));
  // which text is showing
  const sw = (p.swaps ?? []).filter((s) => t >= s.at);
  const cur = sw.length ? sw[sw.length - 1] : undefined;
  const text = cur?.text ?? p.text, sub = cur ? cur.sub : p.sub, kicker = cur ? cur.kicker ?? p.kicker : p.kicker;
  const tn = cur?.tone ?? p.tone ?? "steel";
  const swAt = cur?.at ?? -9;
  const nextSw = (p.swaps ?? []).find((s) => s.at > t);
  const glitchOut = nextSw ? seg(t, nextSw.at - 0.22, nextSw.at) : 0;   // old text tears before the swap
  const swIn = cur ? expo(seg(t, swAt, swAt + 0.35)) : 1;
  const crack = p.crackAt !== undefined ? eo(seg(t, p.crackAt, p.crackAt + 0.45)) : 0;
  const brk = p.breakAt !== undefined ? seg(t, p.breakAt, p.breakAt + 0.7) : 0;
  const st = p.stampAt !== undefined && t >= p.stampAt ? expo(seg(t, p.stampAt, p.stampAt + 0.28)) : 0;
  const col = crack > 0 && !cur ? AL : rgbOf(tn === "steel" ? "green" : tn);
  const fs = sizeFor(text);
  const jit = glitchOut > 0 ? (rnd(Math.floor(t * 30), 9) - 0.5) * 40 * glitchOut : 0;
  const body = (clip?: string, dx = 0, dy = 0, rot = 0) => (
    <div style={{ position: "absolute", inset: 0, clipPath: clip, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, opacity: 1 - Math.max(0, brk - 0.55) / 0.45 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(22,28,26,0.96), rgba(6,9,8,0.98))`, border: `4px solid rgba(${col},${0.75 + 0.2 * Math.sin(t * 3 + i)})`, boxShadow: `0 26px 60px rgba(0,0,0,0.8), 0 0 ${40 + 20 * crack}px rgba(${col},0.4), inset 0 0 60px rgba(${col},0.12)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: `rgb(${col})`, boxShadow: `0 0 20px rgba(${col},0.9)` }} />
      {kicker && <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.34em", lineHeight: 1, color: `rgb(${col})` }}>{kicker}</div>}
      <div style={{ position: "absolute", left: 20, right: 20, top: kicker ? 62 : 44, height: 140, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${jit}px) scale(${cur ? 1.25 - 0.25 * swIn : 1})`, opacity: (cur ? Math.min(1, swIn * 2) : 1) * (1 - glitchOut * 0.6) }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: fs, letterSpacing: "0.05em", lineHeight: 1, whiteSpace: "nowrap", backgroundImage: tn === "alert" ? undefined : STEEL_TEXT, WebkitBackgroundClip: tn === "alert" ? undefined : "text", backgroundClip: tn === "alert" ? undefined : "text", color: tn === "alert" ? `rgb(${AL})` : "transparent", filter: `drop-shadow(0 0 22px rgba(${col},0.6)) drop-shadow(0 5px 0 rgba(0,0,0,0.7))`, textDecoration: crack > 0.9 && !cur && p.breakAt === undefined && p.stamp ? undefined : undefined }}>{text}</span>
      </div>
      {glitchOut > 0 && [0, 1, 2].map((g) => <div key={g} style={{ position: "absolute", left: 0, right: 0, top: 60 + 50 * rnd(Math.floor(t * 24) + g, 3) * 3, height: 10 + 18 * rnd(g, Math.floor(t * 24)), background: `rgba(${G},0.55)`, mixBlendMode: "screen", transform: `translateX(${(rnd(g, Math.floor(t * 30)) - 0.5) * 120}px)` }} />)}
      {sub && <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: ddFonts.display, fontSize: 38, letterSpacing: "0.2em", lineHeight: 1, color: DD.white, opacity: 0.85 * (cur ? swIn : 1) }}>{sub}</div>}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 220, left: -260 + ((((t - p.at) * 520 + i * 300) % 1700) + 1700) % 1700, background: `linear-gradient(100deg, rgba(255,255,255,0), rgba(${col},0.22) 45%, rgba(255,255,255,0.3) 50%, rgba(${col},0.22) 55%, rgba(255,255,255,0))`, transform: "skewX(-18deg)", mixBlendMode: "screen" }} />
      </div>
      {crack > 0 && <Cracks k={crack} seed={i * 3 + 1} />}
    </div>
  );
  const fall = brk * brk;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: PW, height: PH, opacity: Math.min(1, inn * 2), transform: `translateY(${(1 - inn) * 70}px) scale(${(1.1 - 0.1 * inn) * k}) rotate(${crack * (i % 2 ? 1.2 : -1.2)}deg) translate(${shake(t, p.crackAt ?? -9, 14)}px, ${shake(t, p.stampAt ?? -9, 12)}px)` }}>
      {brk > 0 ? (<>
        {body("polygon(0 0, 54% 0, 44% 100%, 0 100%)", -90 * fall, 520 * fall, -16 * fall)}
        {body("polygon(54% 0, 100% 0, 100% 100%, 44% 100%)", 110 * fall, 600 * fall, 20 * fall)}
      </>) : body()}
      {st > 0 && brk === 0 && (
        <div style={{ position: "absolute", left: -30, right: -30, top: PH * 0.8, textAlign: "center", transform: `rotate(-6deg) scale(${2.1 - 1.1 * st})`, opacity: Math.min(1, st * 2) }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 100, letterSpacing: "0.1em", lineHeight: 1, padding: "16px 30px 4px", color: `rgb(${rgbOf(p.stampTone ?? "alert")})`, border: `7px solid rgb(${rgbOf(p.stampTone ?? "alert")})`, background: "rgba(4,6,5,0.8)", textShadow: `0 0 22px rgba(${rgbOf(p.stampTone ?? "alert")},0.85)`, boxShadow: `0 0 34px rgba(${rgbOf(p.stampTone ?? "alert")},0.55)` }}>{p.stamp}</span>
        </div>
      )}
      <Sfx at={p.at - 0.03} src={[DSFX.whooshA, DSFX.whooshC][i % 2]} vol={0.26} />
      {(p.swaps ?? []).map((s, k) => <React.Fragment key={k}><Sfx at={s.at - 0.2} src={DSFX.glitch} vol={0.3} /><Sfx at={s.at} src={[DSFX.lock, DSFX.hitA][k % 2]} vol={0.34} /><Flash at={s.at} k={0.22} len={0.2} tone={s.tone === "alert" ? "alert" : "green"} /></React.Fragment>)}
      {p.crackAt !== undefined && <><Sfx at={p.crackAt - 0.02} src={DSFX.slashA} vol={0.36} /><Flash at={p.crackAt} k={0.2} len={0.2} tone="alert" /></>}
      {p.breakAt !== undefined && <Sfx at={p.breakAt - 0.02} src={DSFX.slashB} vol={0.36} />}
      {p.stampAt !== undefined && <><Sfx at={p.stampAt - 0.02} src={DSFX.hitB} vol={0.4} /><Flash at={p.stampAt} k={0.2} len={0.2} tone={p.stampTone === "green" ? "green" : "alert"} /></>}
    </div>
  );
};

const Plates: React.FC<Extract<Kang, { mode: "plates" }>> = ({ at, header, headerAt, plates, marker }) => {
  const t = useT();
  const n = plates.length;
  const x = (1080 - PW) / 2;
  const top0 = header ? 500 : 430;
  const ys = n === 1 ? [header ? 680 : 640] : plates.map((_, i) => top0 + i * (PH + 96));
  const hp = header ? expo(seg(t, headerAt ?? at, (headerAt ?? at) + 0.45)) : 0;
  let mk: React.ReactNode = null;
  if (marker && t >= marker.at) {
    const p = expo(seg(t, marker.at, marker.at + 0.35));
    const mv = marker.moveAt !== undefined && marker.to !== undefined ? eo(seg(t, marker.moveAt, marker.moveAt + 0.6)) : 0;
    const y0 = ys[marker.on], y1 = ys[marker.to ?? marker.on];
    const y = y0 + (y1 - y0) * mv - 44;
    mk = (
      <div style={{ position: "absolute", left: x + PW - 300, top: y, width: 330, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.8 - 0.8 * p}) rotate(${4 - 8 * mv + Math.sin(mv * Math.PI) * -10}deg)`, zIndex: 3 }}>
        <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.1em", lineHeight: 1, padding: "14px 30px 4px", color: "#04120b", background: `rgb(${G})`, boxShadow: `0 0 44px rgba(${G},0.85), 0 12px 30px rgba(0,0,0,0.7)` }}>{marker.text}</span>
        <Sfx at={marker.at - 0.02} src={DSFX.stingA} vol={0.36} />
        {marker.moveAt !== undefined && <><Sfx at={marker.moveAt - 0.03} src={DSFX.whooshB} vol={0.34} /><Sfx at={marker.moveAt + 0.55} src={DSFX.lock} vol={0.4} /><Flash at={marker.moveAt + 0.58} k={0.22} len={0.2} /></>}
      </div>
    );
  }
  return (
    <AbsoluteFill>
      {header && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 372, textAlign: "center", opacity: Math.min(1, hp * 2), transform: `scale(${1.35 - 0.35 * hp})` }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.12em", lineHeight: 1, color: DD.white, textShadow: `0 0 36px rgba(${G},0.75), 0 6px 0 rgba(0,0,0,0.7)` }}>{header}</span>
        </div>
      )}
      {n === 2 && t >= plates[1].at - 0.25 && (() => {
        const k = eo(seg(t, plates[1].at - 0.25, plates[1].at + 0.15));
        const ay = ys[0] + PH + 10;
        return (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <line x1={540} y1={ay} x2={540} y2={ay + 58 * k} stroke={`rgb(${G})`} strokeWidth={8} style={{ filter: `drop-shadow(0 0 10px rgba(${G},0.9))` }} />
            {k > 0.9 && <polygon points={`${540 - 26},${ay + 52} ${540 + 26},${ay + 52} 540,${ay + 84}`} fill={`rgb(${G})`} style={{ filter: `drop-shadow(0 0 10px rgba(${G},0.9))` }} />}
          </svg>
        );
      })()}
      {plates.map((p, i) => <PlateBox key={i} p={p} x={x} y={ys[i]} i={i} k={n === 1 ? 1.14 : 1} />)}
      {mk}
    </AbsoluteFill>
  );
};

const Count: React.FC<Extract<Kang, { mode: "count" }>> = ({ at, label, to, prefix = "", suffix = "", dur = 1.3, note, noteAt, y = 520 }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.4));
  const k = eo(seg(t, at + 0.1, at + 0.1 + dur));
  const done = t >= at + 0.1 + dur;
  const v = Math.round(to * k);
  const np = note && noteAt !== undefined && t >= noteAt ? expo(seg(t, noteAt, noteAt + 0.35)) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, right: 110, top: y, padding: "34px 0 30px", textAlign: "center", opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px)`, background: "linear-gradient(180deg, rgba(10,14,13,0.9), rgba(4,6,5,0.94))", border: `4px solid rgba(${done ? AL : G},0.8)`, boxShadow: `0 26px 60px rgba(0,0,0,0.8), 0 0 46px rgba(${done ? AL : G},0.4)` }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.26em", lineHeight: 1, color: `rgb(${G})` }}>{label}</div>
        <div style={{ marginTop: 14, fontFamily: ddFonts.display, fontSize: 220, letterSpacing: "0.03em", lineHeight: 1, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 26px rgba(${done ? AL : G},0.6)) drop-shadow(0 6px 0 rgba(0,0,0,0.7))`, transform: `scale(${done ? 1 + 0.06 * Math.max(0, 1 - (t - at - 0.1 - dur) / 0.3) : 1})` }}>{prefix}{v}{suffix}</div>
        {note && <div style={{ marginTop: 10, fontFamily: ddFonts.display, fontSize: 42, letterSpacing: "0.16em", lineHeight: 1.1, color: DD.white, opacity: np, transform: `translateY(${(1 - np) * 16}px)` }}>{note}</div>}
      </div>
      {new Array(6).fill(0).map((_, i) => <Sfx key={i} at={at + 0.12 + (dur * i) / 6} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.2} />)}
      <Sfx at={at + 0.1 + dur} src={DSFX.lock} vol={0.4} />
      <Flash at={at + 0.1 + dur} k={0.18} len={0.2} tone="alert" />
    </AbsoluteFill>
  );
};

/** Drawn pieces over a dark void (or over the footage when `clear`) inside ddFull. */
export const KangBoard: React.FC<Kang> = (b) => {
  const t = useT();
  if (t < b.at - 0.05 || (b.until !== undefined && t > b.until + 0.3)) return null;
  const a = eo(seg(t, b.at, b.at + 0.35)) * (b.until !== undefined ? 1 - seg(t, b.until, b.until + 0.3) : 1);
  return (
    <AbsoluteFill style={{ zIndex: 5, opacity: a }}>
      {b.clear
        ? <AbsoluteFill style={{ background: "radial-gradient(90% 50% at 50% 38%, rgba(4,6,5,0.5), rgba(4,6,5,0.78) 80%)" }} />
        : (<>
          <AbsoluteFill style={{ background: `radial-gradient(85% 55% at 50% 40%, rgba(${G},0.13), rgba(4,6,5,0.97) 72%)` }} />
          {new Array(50).fill(0).map((_, i) => {
            const sp = 18 + 36 * rnd(i, 4), s = 2 + 3 * rnd(i, 3);
            const yy = 300 + (((1100 * rnd(i, 2) - (t - b.at) * sp) % 1100) + 1100) % 1100;
            return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 1) + 12 * Math.sin(t * 0.6 + i), top: yy, width: s, height: s, borderRadius: "50%", background: `rgb(${G})`, boxShadow: `0 0 ${s * 3}px rgba(${G},0.7)`, opacity: 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i)) }} />;
          })}
        </>)}
      {/* slow push-in and drift so a board never sits still between its events */}
      <AbsoluteFill style={{ transform: `scale(${1 + 0.016 * Math.min(8, t - b.at)}) translate(${6 * Math.sin((t - b.at) * 0.9)}px, ${5 * Math.sin((t - b.at) * 1.3 + 1)}px)`, transformOrigin: "50% 40%" }}>
        {b.mode === "plates" ? <Plates {...b} /> : <Count {...b} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
