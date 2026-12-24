import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, seg, Sfx, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: Thor's Odin Force (dd-odinforce, 2026-11-26).
   Drawn 2D pieces ddFull shows over a dark void through the prop `odin`:
     orb        : the golden Odin Force core, crackling arcs, turning rune ring (warpAt: reality ripples)
     abilities  : five power cards pop on the spoken words, each fed by a beam from the orb
     scale      : power ladder (Asgardian god → Thor → Odin → Thor + Odin Force), the last bar overflows to COSMIC
     succession : Odin card hands the gold energy to Thor; ALLFATHER moves across; THOR FORCE stamp
     price      : an energy bar drains gold → red, then the eyes close: ODINSLEEP
     lightning  : BLUE-WHITE (MCU) vs GOLDEN (DOOMSDAY) panels with drawn bolts over stills
   Everything sits inside the safe zone (y 380–1150), captions below. */

const CX = 540;
const GOLD = "255,190,70";
const BLUE = "130,195,255";
const SCAR = "255,59,92";
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export type Odin = {
  mode: "orb" | "abilities" | "scale" | "succession" | "price" | "lightning";
  at: number; until?: number;
  tags?: { text: string; at: number; media?: string; v?: number }[];
  title?: string; stampAt?: number; stampText?: string; warpAt?: number; hitAt?: number;
};

/** a jagged bolt from (x0,y0) to (x1,y1); re-rolls every `rate` s */
const boltPath = (x0: number, y0: number, x1: number, y1: number, seed: number, jag = 40, n = 9) => {
  let d = `M${x0} ${y0}`;
  for (let i = 1; i < n; i++) {
    const k = i / n, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1;
    const o = (rnd(seed, i) - 0.5) * 2 * jag;
    d += ` L${x0 + (x1 - x0) * k + (nx / L) * o} ${y0 + (y1 - y0) * k + (ny / L) * o}`;
  }
  return d + ` L${x1} ${y1}`;
};
const Bolt: React.FC<{ x0: number; y0: number; x1: number; y1: number; t: number; c: string; seed?: number; w?: number; jag?: number; rate?: number; a?: number }> = ({ x0, y0, x1, y1, t, c, seed = 1, w = 4, jag = 40, rate = 0.09, a = 1 }) => {
  const s = seed * 17 + Math.floor(t / rate);
  const d = boltPath(x0, y0, x1, y1, s, jag);
  const fl = 0.55 + 0.45 * rnd(s, 99);
  return (
    <g opacity={a * fl}>
      <path d={d} stroke={`rgba(${c},0.35)`} strokeWidth={w * 5} fill="none" strokeLinejoin="round" style={{ filter: "blur(6px)" }} />
      <path d={d} stroke={`rgb(${c})`} strokeWidth={w * 1.6} fill="none" strokeLinejoin="round" />
      <path d={d} stroke="#FFFBEF" strokeWidth={w * 0.6} fill="none" strokeLinejoin="round" />
    </g>
  );
};

const Void: React.FC<{ a: number; t: number; at: number; c?: string }> = ({ a, t, at, c = GOLD }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 42%, rgba(${c},0.12), rgba(4,6,5,0.97) 70%)`, opacity: a }} />
    {new Array(60).fill(0).map((_, i) => {
      const sp = 14 + 30 * rnd(i, 14), s = 2 + 3 * rnd(i, 13);
      const yy = 300 + ((1100 * rnd(i, 12) - (t - at) * sp) % 1100 + 1100) % 1100;
      return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 11) + 12 * Math.sin(t * 0.6 + i), top: yy, width: s, height: s, borderRadius: "50%", background: `rgb(${c})`, boxShadow: `0 0 ${s * 3}px rgba(${c},0.7)`, opacity: a * (0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i))) }} />;
    })}
  </>
);

const Plate: React.FC<{ text: string; y: number; at: number; size?: number; c?: string }> = ({ text, y, at, size = 96, c = GOLD }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.4));
  if (t < at - 0.02) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.4 - 0.4 * p})` }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.08em", color: DD.white, textShadow: `0 0 34px rgba(${c},0.9), 0 5px 0 rgba(0,0,0,0.7)` }}>{text}</span>
    </div>
  );
};

/* ─── the orb ─────────────────────────────────────────────────────────── */
const Core: React.FC<{ x: number; y: number; r: number; at: number; pulse?: number; warp?: number }> = ({ x, y, r, at, pulse = 0, warp = 0 }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.6));
  const rr = r * p * (1 + 0.08 * pulse + 0.03 * Math.sin(t * 5));
  return (
    <>
      {/* reality ripples */}
      {warp > 0 && new Array(5).fill(0).map((_, i) => {
        const k = ((t * 0.6 + i / 5) % 1);
        return <div key={`w${i}`} style={{ position: "absolute", left: x - r * 4 * k, top: y - r * 4 * k * (0.85 + 0.15 * Math.sin(t * 3 + i)), width: r * 8 * k, height: r * 8 * k * (0.85 + 0.15 * Math.sin(t * 3 + i)), borderRadius: "50%", border: `3px solid rgba(${i % 2 ? BLUE : GOLD},${warp * (1 - k) * 0.8})`, boxShadow: `0 0 30px rgba(${GOLD},${warp * (1 - k) * 0.4})` }} />;
      })}
      <div style={{ position: "absolute", left: x - rr * 2.2, top: y - rr * 2.2, width: rr * 4.4, height: rr * 4.4, borderRadius: "50%", background: `radial-gradient(circle, rgba(${GOLD},0.45), rgba(${GOLD},0) 65%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {/* rune ring */}
        <g transform={`translate(${x} ${y}) rotate(${t * 22})`} opacity={p}>
          <circle r={rr * 1.55} fill="none" stroke={`rgba(${GOLD},0.75)`} strokeWidth={3} />
          <circle r={rr * 1.38} fill="none" stroke={`rgba(${GOLD},0.4)`} strokeWidth={2} strokeDasharray="6 10" />
          {new Array(16).fill(0).map((_, i) => {
            const a = (i / 16) * 360;
            const k = Math.floor(rnd(i, 3) * 4);
            const g = k === 0 ? "M-8 -10 L0 10 L8 -10" : k === 1 ? "M-6 -10 L-6 10 M-6 -2 L6 -10" : k === 2 ? "M0 -10 L0 10 M-7 -4 L7 4" : "M-7 -10 L7 10 M7 -10 L-7 10";
            return <path key={i} d={g} transform={`rotate(${a}) translate(0 ${-rr * 1.465})`} stroke={`rgb(${GOLD})`} strokeWidth={3} fill="none" style={{ filter: `drop-shadow(0 0 6px rgb(${GOLD}))` }} />;
          })}
        </g>
        {/* arcs */}
        {new Array(6).fill(0).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + t * 0.7 + rnd(i, Math.floor(t * 4)) * 0.6;
          const L = rr * (1.4 + 0.9 * rnd(i, Math.floor(t * 7)));
          return <Bolt key={i} x0={x + Math.cos(a) * rr * 0.6} y0={y + Math.sin(a) * rr * 0.6} x1={x + Math.cos(a) * L} y1={y + Math.sin(a) * L} t={t} c={GOLD} seed={i + 3} w={2.4} jag={14} a={p} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: "50%", background: `radial-gradient(circle at 45% 40%, #FFF8E0 0%, rgb(${GOLD}) 35%, rgba(200,120,20,0.9) 70%, rgba(120,60,0,0.6) 100%)`, boxShadow: `0 0 ${80 + 60 * pulse}px rgba(${GOLD},0.9), inset 0 0 40px rgba(255,255,255,0.6)` }} />
    </>
  );
};

const OrbView: React.FC<Odin> = ({ at, title = "ODIN FORCE", tags = [], warpAt }) => {
  const t = useT();
  const warp = warpAt !== undefined ? eo(seg(t, warpAt, warpAt + 0.8)) : 0;
  const pulse = Math.max(0, ...tags.map((tg) => (t >= tg.at ? 1 - seg(t, tg.at, tg.at + 0.6) : 0)));
  return (
    <>
      <Core x={CX} y={700} r={150} at={at} pulse={pulse} warp={warp} />
      <Shock at={at + 0.15} x={CX} y={700} r={700} />
      <Plate text={title} y={1000} at={at + 0.45} size={title.length > 14 ? 92 : 120} />
      {tags.map((tg, i) => <Plate key={i} text={tg.text} y={400 + i * 72} at={tg.at} size={58} />)}
      <Sfx at={at + 0.05} src={DSFX.swell} vol={0.35} />
      <Sfx at={at + 0.4} src={DSFX.spark} vol={0.35} />
      {warpAt !== undefined && <Sfx at={warpAt} src={DSFX.psyShine} vol={0.35} />}
    </>
  );
};

/* ─── abilities ───────────────────────────────────────────────────────── */
const SLOTS: [number, number][] = [[270, 470], [810, 470], [200, 760], [880, 760], [540, 1050]];
const AbilityIcon: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const st = { stroke: `rgb(${GOLD})`, strokeWidth: 4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0) return <svg viewBox="-30 -30 60 60" width={70} height={70}><path d="M-22 6 L-10 -6 L0 4 L10 -12 L22 0" {...st} /><path d="M-24 18 H24" {...st} /></svg>; // strength (fist/peak)
  if (i === 1) return <svg viewBox="-30 -30 60 60" width={70} height={70}><path d="M4 -26 L-12 4 L2 4 L-4 26 L14 -6 L0 -6 Z" {...st} /></svg>; // energy
  if (i === 2) return <svg viewBox="-30 -30 60 60" width={70} height={70}><path d="M0 -24 L20 -14 V4 C20 16 10 22 0 26 C-10 22 -20 16 -20 4 V-14 Z" {...st} /></svg>; // barrier
  if (i === 3) return <svg viewBox="-30 -30 60 60" width={70} height={70}><circle r={18} {...st} strokeDasharray="5 5" transform={`rotate(${t * 120})`} /><circle r={7} {...st} /></svg>; // teleport
  return <svg viewBox="-30 -30 60 60" width={70} height={70}><path d={`M-24 0 Q-12 ${-14 * Math.sin(t * 4)} 0 0 T24 0`} {...st} /><path d={`M-24 12 Q-12 ${-8 * Math.sin(t * 4 + 1)} 0 12 T24 12`} {...st} /><path d={`M-24 -12 Q-12 ${-8 * Math.sin(t * 4 + 2)} 0 -12 T24 -12`} {...st} /></svg>; // reality
};
const Abilities: React.FC<Odin> = ({ at, tags = [] }) => {
  const t = useT();
  const pulse = Math.max(0, ...tags.map((tg) => (t >= tg.at ? 1 - seg(t, tg.at, tg.at + 0.5) : 0)));
  const O = { x: CX, y: 760 };
  return (
    <>
      <Core x={O.x} y={O.y} r={90} at={at} pulse={pulse} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {tags.slice(0, 5).map((tg, i) => (t >= tg.at ? <Bolt key={i} x0={O.x} y0={O.y} x1={SLOTS[i][0]} y1={SLOTS[i][1]} t={t} c={GOLD} seed={i + 11} w={2.5} jag={18} a={0.45 + 0.55 * (1 - seg(t, tg.at, tg.at + 0.6))} /> : null))}
      </svg>
      {tags.slice(0, 5).map((tg, i) => {
        if (t < tg.at - 0.02) return null;
        const p = expo(seg(t, tg.at, tg.at + 0.35));
        const hot = 1 - seg(t, tg.at + 0.3, tg.at + 1.2);
        const [x, y] = SLOTS[i];
        return (
          <div key={i} style={{ position: "absolute", left: x - 170, top: y - 62, width: 340, height: 124, opacity: Math.min(1, p * 2), transform: `scale(${1.35 - 0.35 * p + 0.05 * hot})`, border: `3px solid rgba(${GOLD},${0.55 + 0.45 * hot})`, background: `linear-gradient(180deg, rgba(${GOLD},0.16), rgba(4,6,5,0.92))`, boxShadow: `0 0 ${18 + 40 * hot}px rgba(${GOLD},0.5)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <AbilityIcon i={i} t={t} />
            <span style={{ fontFamily: ddFonts.display, fontSize: 56, letterSpacing: "0.06em", color: DD.white, paddingTop: 6 }}>{tg.text}</span>
            <Sfx at={tg.at} src={[DSFX.spark, DSFX.shimmer, DSFX.hitA, DSFX.psyShine, DSFX.shimmer][i]} vol={0.32} />
          </div>
        );
      })}
    </>
  );
};

/* ─── scale ───────────────────────────────────────────────────────────── */
const Scale: React.FC<Odin> = ({ at, tags = [] }) => {
  const t = useT();
  const n = tags.length;
  return (
    <>
      <Plate text="POWER LEVEL" y={400} at={at} size={60} c={RGB.steel} />
      {tags.map((tg, i) => {
        if (t < tg.at - 0.02) return null;
        const y = 520 + i * (520 / Math.max(1, n));
        const last = i === n - 1;
        const v = tg.v ?? 0.5;
        const g = eo(seg(t, tg.at, tg.at + (last ? 0.9 : 0.6)));
        const w = 900 * Math.min(v, last ? 1.2 : 1) * g;
        const c = last ? GOLD : i === n - 2 ? "220,200,160" : RGB.steel;
        const over = last && v > 1 ? seg(t, tg.at + 0.7, tg.at + 1.0) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: y, width: 900 }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.08em", color: last ? `rgb(${GOLD})` : DD.white, marginBottom: 8, opacity: seg(t, tg.at, tg.at + 0.25) }}>{tg.text}</div>
            <div style={{ position: "relative", height: 46, width: 900, border: `2px solid rgba(${RGB.steel},0.35)`, background: "rgba(4,6,5,0.7)" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: w, background: `linear-gradient(90deg, rgba(${c},0.5), rgb(${c}))`, boxShadow: `0 0 ${last ? 50 : 16}px rgba(${c},0.8)` }} />
              {last && over > 0 && (
                <div style={{ position: "absolute", right: -10, top: -70, fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.1em", color: DD.void, background: `rgb(${GOLD})`, padding: "6px 18px 0", transform: `scale(${1.6 - 0.6 * expo(over)}) rotate(-4deg)`, opacity: Math.min(1, over * 2), boxShadow: `0 0 40px rgba(${GOLD},0.9)` }}>COSMIC</div>
              )}
            </div>
            <Sfx at={tg.at} src={last ? DSFX.riserShort : [DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={last ? 0.4 : 0.35} />
            {last && <Sfx at={tg.at + 0.72} src={DSFX.hitB} vol={0.45} />}
          </div>
        );
      })}
      {tags.length > 0 && <Flash at={tags[tags.length - 1].at + 0.72} k={0.3} />}
    </>
  );
};

/* ─── succession ──────────────────────────────────────────────────────── */
const Succession: React.FC<Odin> = ({ at, tags = [], stampAt, stampText = "THOR FORCE" }) => {
  const t = useT();
  const [odin, thor] = tags;
  const flowAt = thor?.at ?? at + 1.2;
  const flow = seg(t, flowAt, flowAt + 1.4);
  const moved = eo(seg(t, flowAt + 0.9, flowAt + 1.4));
  const sp = stampAt !== undefined ? expo(seg(t, stampAt, stampAt + 0.3)) : 0;
  const card = (tg: (typeof tags)[number] | undefined, x: number, lit: number, k: number) => {
    if (!tg) return null;
    const p = expo(seg(t, tg.at, tg.at + 0.4));
    return (
      <div style={{ position: "absolute", left: x, top: 470, width: 380, height: 500, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px)`, border: `4px solid rgba(${GOLD},${0.3 + 0.7 * lit})`, boxShadow: `0 0 ${10 + 50 * lit}px rgba(${GOLD},${0.2 + 0.6 * lit})`, background: "#000", overflow: "hidden" }}>
        {tg.media && <Img src={staticFile(`doomsday/${tg.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `grayscale(${1 - lit}) brightness(${0.5 + 0.5 * lit})`, transform: `scale(${1.04 + 0.04 * k})` }} />}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "50px 0 10px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,5,0.95))", fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.08em", color: DD.white }}>{tg.text}</div>
      </div>
    );
  };
  const ax = 70, bx = 630;
  return (
    <>
      {card(odin, ax, 1 - 0.75 * moved, seg(t, at, at + 6))}
      {card(thor, bx, 0.35 + 0.65 * moved, seg(t, flowAt, flowAt + 6))}
      {/* energy stream */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {flow > 0 && flow < 1 && new Array(14).fill(0).map((_, i) => {
          const k = (flow * 1.6 - i / 20);
          if (k < 0 || k > 1) return null;
          const x = ax + 380 + (bx - ax - 380) * k, y = 720 - 90 * Math.sin(k * Math.PI) + 20 * Math.sin(i * 2 + t * 9);
          return <circle key={i} cx={x} cy={y} r={7 + 5 * rnd(i, 4)} fill={`rgb(${GOLD})`} style={{ filter: `drop-shadow(0 0 12px rgb(${GOLD}))` }} />;
        })}
        {flow > 0.1 && flow < 1 && <Bolt x0={ax + 380} y0={720} x1={bx} y1={720} t={t} c={GOLD} seed={5} w={2.5} jag={30} a={0.8} />}
      </svg>
      {/* ALLFATHER label moves across */}
      {odin && t >= odin.at + 0.3 && (
        <div style={{ position: "absolute", left: (ax + 190) + (bx - ax) * moved - 170, top: 400, width: 340, textAlign: "center", opacity: seg(t, odin.at + 0.3, odin.at + 0.6) }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.16em", color: DD.void, background: `rgb(${GOLD})`, padding: "8px 18px 2px", boxShadow: `0 0 30px rgba(${GOLD},0.7)` }}>ALLFATHER</span>
        </div>
      )}
      {thor && <Sfx at={flowAt} src={DSFX.swell} vol={0.35} />}
      {thor && <Sfx at={flowAt + 1.0} src={DSFX.spark} vol={0.4} />}
      {stampAt !== undefined && t >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", transform: `scale(${1.6 - 0.6 * sp}) rotate(-4deg)`, opacity: Math.min(1, sp * 2) }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.08em", color: `rgb(${GOLD})`, border: `5px solid rgb(${GOLD})`, padding: "12px 26px 4px", background: "rgba(4,6,5,0.85)", boxShadow: `0 0 40px rgba(${GOLD},0.6)` }}>{stampText}</span>
        </div>
      )}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.45} />}
    </>
  );
};

/* ─── price ───────────────────────────────────────────────────────────── */
const Price: React.FC<Odin> = ({ at, stampAt, tags = [], stampText = "ODINSLEEP" }) => {
  const t = useT();
  const sleepAt = stampAt ?? at + 3;
  const drain = eo(seg(t, at + 0.3, sleepAt));
  const lvl = 1 - 0.95 * drain;
  const c = drain < 0.6 ? GOLD : "255,120,60";
  const lid = eo(seg(t, sleepAt, sleepAt + 0.9));
  const sp = expo(seg(t, sleepAt + 0.5, sleepAt + 0.9));
  return (
    <>
      <Plate text="OVERUSE" y={400} at={at} size={66} c={SCAR} />
      {/* battery */}
      <div style={{ position: "absolute", left: CX - 300, top: 560, width: 600, height: 240, border: `6px solid rgba(${RGB.steel},0.85)`, borderRadius: 18, padding: 14, boxShadow: `0 0 30px rgba(${c},${0.3 * lvl})` }}>
        <div style={{ position: "absolute", right: -34, top: 80, width: 22, height: 80, background: `rgba(${RGB.steel},0.85)`, borderRadius: 6 }} />
        <div style={{ height: "100%", width: `${lvl * 100}%`, background: `linear-gradient(90deg, rgba(${c},0.6), rgb(${c}))`, borderRadius: 8, boxShadow: `0 0 40px rgba(${c},0.8)`, opacity: lvl < 0.15 ? 0.5 + 0.5 * Math.sin(t * 18) : 1 }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.display, fontSize: 110, color: DD.white, textShadow: "0 4px 0 rgba(0,0,0,0.7)", paddingTop: 10 }}>{Math.round(lvl * 100)}%</div>
      </div>
      {tags.map((tg, i) => <Plate key={i} text={tg.text} y={880} at={tg.at} size={60} c={SCAR} />)}
      {/* eyelids */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 960 * lid, background: "rgba(2,3,3,0.96)", borderBottom: lid > 0 ? `3px solid rgba(${GOLD},0.4)` : undefined, zIndex: 2 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 960 * lid, background: "rgba(2,3,3,0.96)", borderTop: lid > 0 ? `3px solid rgba(${GOLD},0.4)` : undefined, zIndex: 2 }} />
      {t >= sleepAt + 0.5 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", zIndex: 3, opacity: Math.min(1, sp * 2), transform: `scale(${1.4 - 0.4 * sp})` }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 130, letterSpacing: "0.1em", color: `rgb(${GOLD})`, textShadow: `0 0 40px rgba(${GOLD},0.8)` }}>{stampText}</span>
          <div style={{ fontFamily: ddFonts.display, fontSize: 60, color: `rgba(${GOLD},0.8)`, marginTop: 6, letterSpacing: "0.3em" }}>
            {["Z", "z", "z"].map((z, i) => <span key={i} style={{ display: "inline-block", transform: `translateY(${-14 * Math.sin(t * 3 + i)}px)`, opacity: seg(t, sleepAt + 0.7 + i * 0.25, sleepAt + 0.9 + i * 0.25) }}>{z}</span>)}
          </div>
        </div>
      )}
      <Sfx at={at + 0.3} src={DSFX.fall} vol={0.3} />
      <Sfx at={sleepAt} src={DSFX.breath} vol={0.35} />
    </>
  );
};

/* ─── lightning ───────────────────────────────────────────────────────── */
const Lightning: React.FC<Odin> = ({ tags = [], hitAt }) => {
  const t = useT();
  const [blue, gold] = tags;
  const panel = (tg: (typeof tags)[number] | undefined, x: number, c: string, i: number) => {
    if (!tg || t < tg.at - 0.02) return null;
    const p = expo(seg(t, tg.at, tg.at + 0.4));
    const hot = 1 - seg(t, tg.at + 0.2, tg.at + 1.5) * 0.6;
    return (
      <div style={{ position: "absolute", left: x, top: 430, width: 480, height: 640, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 80}px)`, border: `4px solid rgb(${c})`, boxShadow: `0 0 ${30 + 50 * hot}px rgba(${c},0.7)`, background: "#000", overflow: "hidden" }}>
        {tg.media && <Img src={staticFile(`doomsday/${tg.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${0.6 + 0.3 * hot})`, transform: `scale(${1.05 + 0.04 * seg(t, tg.at, tg.at + 5)})` }} />}
        <svg width={480} height={640} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((k) => <Bolt key={k} x0={80 + 160 * k + 30 * Math.sin(t + k)} y0={-10} x1={120 + 130 * k} y1={640} t={t + k * 0.05} c={c} seed={i * 10 + k} w={3} jag={45} rate={0.11} a={hot * (0.5 + 0.5 * rnd(k, Math.floor(t * 6)))} />)}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "60px 0 12px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,5,0.95))" }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.06em", color: `rgb(${c})`, lineHeight: 1 }}>{tg.text}</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 34, letterSpacing: "0.18em", color: DD.white, opacity: 0.85 }}>{i ? "DOOMSDAY" : "MCU SO FAR"}</div>
        </div>
      </div>
    );
  };
  return (
    <>
      {panel(blue, 50, BLUE, 0)}
      {panel(gold, 550, GOLD, 1)}
      {blue && <Sfx at={blue.at} src={DSFX.spark} vol={0.4} />}
      {gold && hitAt !== undefined && <><Sfx at={hitAt - 0.02} src={DSFX.boom} vol={0.5} /><Flash at={hitAt} k={0.55} /><Shock at={hitAt} x={790} y={750} r={900} /></>}
    </>
  );
};

/** Drawn Odin Force pieces over a dark void inside ddFull. */
export const OdinBoard: React.FC<Odin> = (o) => {
  const t = useT();
  if (t < o.at - 0.05 || (o.until !== undefined && t > o.until + 0.3)) return null;
  const a = eo(seg(t, o.at, o.at + 0.4));
  const M = { orb: OrbView, abilities: Abilities, scale: Scale, succession: Succession, price: Price, lightning: Lightning }[o.mode] ?? OrbView;
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: o.until !== undefined ? 1 - seg(t, o.until, o.until + 0.3) : 1 }}>
      <Void a={a} t={t} at={o.at} />
      <AbsoluteFill style={{ transform: `translateY(${-6 * Math.min(t - o.at, 5)}px) scale(${1 + 0.01 * Math.min(t - o.at, 8)})`, transformOrigin: "50% 42%" }}>
        <M {...o} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
