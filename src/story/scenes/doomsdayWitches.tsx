import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, seg, Sfx, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: the Latverian witches (dd-witches, 2026-11-24).
   Drawn 2D pieces ddFull shows over a dark void through the prop `witch`, plus framed comic cards (`cards`).
     map      : dotted Europe with a pin on (fictional) LATVERIA, "RULED BY DOCTOR DOOM"
     powers   : four rune cards (spell casting / energy / rituals / mystic) on the spoken words
     clan     : the Zefiro clan names (X-Men Legends #5–6) and a CAPTURED BY DOOM stamp
     suspects : Wanda / Sylvie / Clea cards (stills of real footage) flip up on their names; ALL THREE? lights all;
                optional COMMENT button for the ending
   Everything sits inside the safe zone (y 380–1150), captions below. */

const CX = 540;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const SCAR = "255,59,92";
const G = RGB.glow;

export type Witch = {
  mode: "map" | "powers" | "clan" | "suspects";
  at: number; until?: number;
  tags?: { text: string; at: number; media?: string }[];
  stampAt?: number; allAt?: number; commentAt?: number;
  header?: string; stampText?: string; allText?: string; // reuse in other episodes (dd-incursion-2: THE ILLUMINATI, WHO'S THE VILLAIN?)
};

const Void: React.FC<{ a: number; t: number; at: number }> = ({ a, t, at }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 42%, rgba(${G},0.10), rgba(4,6,5,0.97) 70%)`, opacity: a }} />
    {new Array(70).fill(0).map((_, i) => {
      const sp = 16 + 34 * rnd(i, 14), s = 2 + 3 * rnd(i, 13);
      const yy = 300 + ((1100 * rnd(i, 12) - (t - at) * sp) % 1100 + 1100) % 1100;
      return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 11) + 12 * Math.sin(t * 0.6 + i), top: yy, width: s, height: s, borderRadius: "50%", background: i % 4 ? `rgb(${G})` : `rgb(${SCAR})`, boxShadow: `0 0 ${s * 3}px rgba(${G},0.7)`, opacity: a * (0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i))) }} />;
    })}
  </>
);

/* ─── map ─────────────────────────────────────────────────────────────── */
// rough Europe silhouette as a union of ellipses (cx, cy, rx, ry) in a 1000×700 box: a dotted "data map" look
const EU: [number, number, number, number][] = [
  [520, 360, 300, 170], [300, 300, 120, 110], [180, 470, 120, 90], [420, 520, 90, 80], [560, 560, 70, 90], [700, 480, 140, 120],
  [470, 170, 70, 140], [600, 170, 90, 130], [760, 300, 170, 170], [120, 230, 60, 80], [880, 470, 100, 90],
];
const inEU = (x: number, y: number) => EU.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
const DOTS = (() => {
  const d: [number, number][] = [];
  for (let y = 40; y < 680; y += 22) for (let x = 20; x < 980; x += 22) if (inEU(x, y)) d.push([x, y]);
  return d;
})();
const MapView: React.FC<Witch> = ({ at }) => {
  const t = useT();
  const L = { x: 610, y: 420 }; // Latveria (between Hungary/Serbia/Romania in the comics)
  const pin = expo(seg(t, at + 0.7, at + 1.1));
  const glow = eo(seg(t, at + 1.0, at + 2.6));
  const plate = expo(seg(t, at + 1.4, at + 1.8));
  const ox = 40, oy = 430, k = 1.0;
  const near = [["GERMANY", 430, 330], ["POLAND", 590, 270], ["AUSTRIA", 470, 420], ["HUNGARY", 560, 470], ["ROMANIA", 720, 470], ["SERBIA", 590, 530]] as const;
  return (
    <div style={{ position: "absolute", left: ox, top: oy, width: 1000, height: 700, transform: `scale(${k + 0.04 * Math.min(1, (t - at) / 5)})`, transformOrigin: `${L.x}px ${L.y}px` }}>
      <svg width={1000} height={700} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DOTS.map(([x, y], i) => {
          const d = Math.hypot(x - L.x, y - L.y);
          const show = seg(t, at + d / 900 * 0.6, at + d / 900 * 0.6 + 0.3);
          const g = Math.max(0, 1 - d / (90 + 260 * glow));
          return <circle key={i} cx={x} cy={y} r={3.4 + 2.2 * g} fill={g > 0.05 ? `rgba(${G},${0.4 + 0.6 * g})` : `rgba(${RGB.steel},0.35)`} opacity={show} />;
        })}
        {/* Latveria border blob */}
        <path d={`M${L.x - 60} ${L.y - 20} q30 -45 80 -30 q45 15 40 55 q-10 40 -60 40 q-50 0 -60 -25 z`} fill={`rgba(${G},${0.25 * glow})`} stroke={`rgb(${G})`} strokeWidth={3} strokeDasharray="8 5" opacity={pin} />
      </svg>
      {near.map(([n, x, y], i) => <div key={n} style={{ position: "absolute", left: x - 80, top: y - 14, width: 160, textAlign: "center", fontFamily: ddFonts.display, fontSize: 24, letterSpacing: "0.16em", color: `rgba(${RGB.steel},0.6)`, opacity: seg(t, at + 0.3 + i * 0.08, at + 0.7 + i * 0.08) }}>{n}</div>)}
      {/* pin */}
      <div style={{ position: "absolute", left: L.x - 28, top: L.y - 80 - (1 - pin) * 220, width: 56, height: 80, opacity: Math.min(1, pin * 2) }}>
        <svg viewBox="0 0 56 80" width={56} height={80} style={{ filter: `drop-shadow(0 0 14px rgb(${G}))` }}><path d="M28 78 C10 50 2 38 2 26 A26 26 0 0 1 54 26 C54 38 46 50 28 78 Z" fill={DD.glow} /><circle cx={28} cy={26} r={10} fill={DD.void} /></svg>
      </div>
      <Shock at={at + 1.1} x={L.x} y={L.y} r={500} />
      <div style={{ position: "absolute", left: L.x - 260, width: 520, top: L.y + 40, textAlign: "center", opacity: plate, transform: `translateY(${(1 - plate) * 30}px)` }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 86, lineHeight: 1, letterSpacing: "0.08em", color: DD.white, textShadow: `0 0 30px rgba(${G},0.8), 0 5px 0 rgba(0,0,0,0.7)` }}>LATVERIA</div>
        <div style={{ display: "inline-block", marginTop: 12, fontFamily: ddFonts.display, fontSize: 32, letterSpacing: "0.16em", color: DD.void, background: DD.glow, padding: "8px 16px 3px" }}>RULED BY DOCTOR DOOM</div>
      </div>
      <Sfx at={at + 1.08} src={DSFX.lock} vol={0.45} />
    </div>
  );
};

/* ─── powers ──────────────────────────────────────────────────────────── */
const Glyph: React.FC<{ i: number; t: number; hot: number }> = ({ i, t, hot }) => {
  const c = i % 2 ? SCAR : G;
  const st = { stroke: `rgb(${c})`, strokeWidth: 3, fill: "none", filter: `drop-shadow(0 0 ${6 + 10 * hot}px rgb(${c}))` } as const;
  const r = t * 30;
  if (i === 0) return <svg viewBox="-50 -50 100 100" width={150} height={150}><circle r={40} {...st} /><circle r={30} {...st} strokeDasharray="4 4" transform={`rotate(${r})`} /><path d="M0 -38 L22 31 L-36 -12 L36 -12 L-22 31 Z" {...st} transform={`rotate(${-r / 2})`} /></svg>;
  if (i === 1) return <svg viewBox="-50 -50 100 100" width={150} height={150}><path d={`M-30 0 Q-15 -30 0 0 T30 0`} {...st} transform={`rotate(${r * 2})`} /><path d="M-6 -38 L8 -6 L-4 -4 L6 38" {...st} /><circle r={42} {...st} strokeDasharray="2 8" /></svg>;
  if (i === 2) return <svg viewBox="-50 -50 100 100" width={150} height={150}><circle r={34} {...st} />{[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a + r / 3}) translate(0 -34)`}><rect x={-4} y={-10} width={8} height={14} {...st} /><path d={`M0 -14 q4 -6 0 -${10 + 3 * Math.sin(t * 9 + a)}`} {...st} /></g>)}</svg>;
  return <svg viewBox="-50 -50 100 100" width={150} height={150}><path d="M-42 0 Q0 -34 42 0 Q0 34 -42 0 Z" {...st} /><circle r={13 + 2 * Math.sin(t * 4)} {...st} /><circle r={4} fill={`rgb(${c})`} /></svg>;
};
const Powers: React.FC<Witch> = ({ at, tags = [] }) => {
  const t = useT();
  return (
    <>
      {tags.slice(0, 4).map((tg, i) => {
        if (t < tg.at - 0.02) return null;
        const p = expo(seg(t, tg.at, tg.at + 0.4));
        const hot = 1 - seg(t, tg.at + 0.3, tg.at + 1.2);
        const col = i % 2, row = Math.floor(i / 2);
        const x = 90 + col * 460, y = 430 + row * 360;
        const c = i % 2 ? SCAR : G;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 420, height: 330, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px) rotateY(${(1 - p) * 70}deg) scale(${1 + 0.05 * hot})`, border: `3px solid rgba(${c},${0.5 + 0.5 * hot})`, background: `linear-gradient(180deg, rgba(${c},0.14), rgba(4,6,5,0.9))`, boxShadow: `0 0 ${20 + 40 * hot}px rgba(${c},0.45)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <Glyph i={i} t={t} hot={hot} />
            <div style={{ fontFamily: ddFonts.display, fontSize: 46, lineHeight: 1.05, letterSpacing: "0.06em", color: DD.white, textAlign: "center", padding: "0 16px" }}>{tg.text}</div>
            <Sfx at={tg.at} src={[DSFX.shimmer, DSFX.spark, DSFX.psyShine, DSFX.shimmer][i]} vol={0.32} />
          </div>
        );
      })}
    </>
  );
};

/* ─── clan ────────────────────────────────────────────────────────────── */
const Clan: React.FC<Witch> = ({ at, tags = [], stampAt, header = "THE ZEFIRO CLAN", stampText = "CAPTURED BY DOOM" }) => {
  const t = useT();
  const h = expo(seg(t, at, at + 0.4));
  const sp = stampAt !== undefined ? expo(seg(t, stampAt, stampAt + 0.3)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", opacity: h }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.2em", color: DD.void, background: DD.glow, padding: "9px 20px 3px" }}>{header}</span>
      </div>
      {tags.slice(0, 4).map((tg, i) => {
        if (t < tg.at - 0.02) return null;
        const p = expo(seg(t, tg.at, tg.at + 0.35));
        const x = 110 + (i % 2) * 440, y = 520 + Math.floor(i / 2) * 230;
        const caged = sp > 0;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 420, height: 200, opacity: Math.min(1, p * 2), transform: `scale(${1.3 - 0.3 * p})`, border: `3px solid ${caged ? DD.alertGlow : DD.glow}`, background: "rgba(4,6,5,0.88)", boxShadow: `0 0 30px rgba(${caged ? SCAR : G},0.45)`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <span style={{ fontFamily: ddFonts.display, fontSize: tg.text.length > 10 ? 50 : 72, letterSpacing: "0.06em", color: DD.white, textAlign: "center", lineHeight: 1.05 }}>{tg.text}</span>
            {caged && new Array(6).fill(0).map((_, j) => <div key={j} style={{ position: "absolute", top: 0, bottom: 0, left: 30 + j * 72, width: 6, background: `rgba(${SCAR},0.85)`, transform: `translateY(${(1 - sp) * -210}px)`, boxShadow: `0 0 12px rgba(${SCAR},0.8)` }} />)}
            <Sfx at={tg.at} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB, DSFX.tickA][i]} vol={0.35} />
          </div>
        );
      })}
      {stampAt !== undefined && t >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", transform: `scale(${1.6 - 0.6 * sp}) rotate(-5deg)`, opacity: Math.min(1, sp * 2) }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 76, letterSpacing: "0.08em", color: DD.alertGlow, border: `5px solid ${DD.alertGlow}`, padding: "12px 26px 4px", background: "rgba(4,6,5,0.85)", boxShadow: `0 0 40px rgba(${SCAR},0.5)` }}>{stampText}</span>
        </div>
      )}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.slam} vol={0.5} />}
    </>
  );
};

/* ─── suspects ────────────────────────────────────────────────────────── */
const Suspects: React.FC<Witch> = ({ at, tags = [], allAt, commentAt, allText = "ALL THREE?" }) => {
  const t = useT();
  const all = allAt !== undefined ? expo(seg(t, allAt, allAt + 0.4)) : 0;
  const cp = commentAt !== undefined ? expo(seg(t, commentAt, commentAt + 0.4)) : 0;
  const cols = tags.length === 2 ? ["255,59,92", "90,170,255"] : ["255,59,92", "120,220,140", "190,120,255"];
  const n = Math.min(3, tags.length), cw = n === 2 ? 420 : 300, chh = n === 2 ? 560 : 450;
  return (
    <>
      {tags.slice(0, 3).map((tg, i) => {
        const p = t < tg.at - 0.02 ? 0 : expo(seg(t, tg.at, tg.at + 0.45));
        const x = (1080 - n * cw - (n - 1) * 30) / 2 + i * (cw + 30), y = 470;
        const lit = Math.max(1 - seg(t, tg.at + 0.4, tg.at + 1.4) * 0.6, all);
        const c = cols[i];
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: chh, perspective: 900 }}>
            <div style={{ position: "absolute", inset: 0, transform: `rotateY(${(1 - p) * 180}deg) scale(${1 + 0.05 * all * Math.sin(t * 6 + i)})`, transformStyle: "preserve-3d", border: `4px solid rgba(${c},${0.5 + 0.5 * lit})`, boxShadow: `0 0 ${20 + 40 * lit}px rgba(${c},${0.3 + 0.4 * lit})`, background: "#000", overflow: "hidden" }}>
              {p > 0.5 ? (
                <>
                  {tg.media && <Img src={staticFile(`doomsday/${tg.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${0.55 + 0.45 * lit}) saturate(${0.7 + 0.3 * lit})`, transform: `scale(${1.05 + 0.04 * Math.min(1, (t - tg.at) / 4)})` }} />}
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "50px 0 10px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,5,0.95))", fontFamily: ddFonts.display, fontSize: 56, letterSpacing: "0.08em", color: `rgb(${c})` }}>{tg.text}</div>
                </>
              ) : (
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: `repeating-linear-gradient(45deg, rgba(${G},0.08) 0 12px, rgba(4,6,5,1) 12px 24px)`, fontFamily: ddFonts.display, fontSize: 150, color: `rgba(${G},0.5)` }}>?</div>
              )}
            </div>
            <Sfx at={tg.at} src={[DSFX.whooshA, DSFX.whooshC, DSFX.whooshB][i]} vol={0.3} />
          </div>
        );
      })}
      {allAt !== undefined && t >= allAt && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: n === 2 ? 345 : 960, textAlign: "center", transform: `scale(${1.5 - 0.5 * all})`, opacity: Math.min(1, all * 2) }}>
            <span style={{ fontFamily: ddFonts.display, fontSize: n === 2 ? 92 : 110, letterSpacing: "0.06em", color: DD.white, textShadow: `0 0 40px rgba(${SCAR},0.8), 0 6px 0 rgba(0,0,0,0.7)` }}>{allText}</span>
          </div>
          <Flash at={allAt} k={0.35} tone="alert" />
          <Sfx at={allAt - 0.02} src={DSFX.stingA} vol={0.45} />
        </>
      )}
      {commentAt !== undefined && t >= commentAt && (
        <div style={{ position: "absolute", left: CX - 300, width: 600, top: 1100, textAlign: "center", transform: `scale(${1.5 - 0.5 * cp})`, opacity: Math.min(1, cp * 2) }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: ddFonts.display, fontSize: 76, letterSpacing: "0.1em", lineHeight: 1, padding: "22px 46px 12px", borderRadius: 24, color: DD.void, background: DD.glow, boxShadow: `0 0 50px rgba(${G},0.7)` }}>
            <svg width={58} height={54} viewBox="0 0 64 60" style={{ marginTop: -10 }}><path d="M6 6h52v34H26l-12 12V40H6z" fill={DD.void} /></svg>
            COMMENT
          </span>
          <Sfx at={commentAt} src={DSFX.click} vol={0.45} />
        </div>
      )}
    </>
  );
};

/** Drawn witch pieces over a dark void inside ddFull. */
export const WitchBoard: React.FC<Witch> = (w) => {
  const t = useT();
  if (t < w.at - 0.05 || (w.until !== undefined && t > w.until + 0.3)) return null;
  const a = eo(seg(t, w.at, w.at + 0.4)) * (w.until !== undefined ? 1 - seg(t, w.until, w.until + 0.3) : 1);
  const M = { map: MapView, powers: Powers, clan: Clan, suspects: Suspects }[w.mode] ?? MapView;
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: w.until !== undefined ? 1 - seg(t, w.until, w.until + 0.3) : 1 }}>
      <Void a={a} t={t} at={w.at} />
      <AbsoluteFill style={{ transform: `translateY(${-6 * Math.min(t - w.at, 5)}px) scale(${1 + 0.01 * Math.min(t - w.at, 8)})`, transformOrigin: "50% 42%" }}>
        <M {...w} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Framed comic pages/covers (contain, slight tilt) over a blurred copy, for "in the comics" beats. */
export const ComicCards: React.FC<{ items: { src: string; label?: string }[]; at: number; len: number; tag?: string }> = ({ items, at, len, tag = "MARVEL COMICS" }) => {
  const t = useT();
  const n = items.length;
  const w = n === 1 ? 500 : 440, h = Math.round(w * 1.5); // keeps the cards above y 1170 (captions below)
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile(`doomsday/${items[0].src}`)} style={{ position: "absolute", inset: -80, width: "calc(100% + 160px)", height: "calc(100% + 160px)", objectFit: "cover", filter: "blur(36px) brightness(0.35) saturate(1.2)" }} />
      {items.map((it, i) => {
        const p = expo(seg(t, at + i * 0.25, at + i * 0.25 + 0.5));
        const x = n === 1 ? CX - w / 2 : 90 + i * (w + 20);
        const rot = n === 1 ? -2 : i ? 3 : -3;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 420, width: w, height: h, transform: `translateY(${(1 - p) * 120}px) rotate(${rot * p}deg) scale(${1 + 0.03 * Math.min(1, (t - at) / Math.max(1, len))})`, opacity: Math.min(1, p * 2), boxShadow: `0 30px 70px rgba(0,0,0,0.8), 0 0 0 4px rgba(${RGB.steel},0.8)`, overflow: "hidden", background: "#111" }}>
            <Img src={staticFile(`doomsday/${it.src}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {it.label && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 0 8px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,5,0.95))", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.08em", color: DD.glow }}>{it.label}</div>}
            <Sfx at={at + i * 0.25} src={i ? DSFX.whooshB : DSFX.whooshA} vol={0.25} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, top: 350, fontFamily: ddFonts.display, fontSize: 38, letterSpacing: "0.14em", color: DD.void, background: `rgba(${RGB.steel},0.9)`, padding: "8px 16px 3px", opacity: seg(t, at + 0.2, at + 0.5) }}>{tag}</div>
    </AbsoluteFill>
  );
};

