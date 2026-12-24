import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, seg, Sfx, shake, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: the Brand New Day re-release post-credit scene (dd-bnd-postcredit, 2026-12-03).
   One drawn board that ddFull shows over a dark void through the prop `bnd`:
     list : "Doom's list". Portrait cards drop in on their spoken names; each gets a slanted mark (TAKEN / NEXT / NOW)
            at `markAt`, turns grey-green and a scan line wipes it. 2–3 cards = one row, 4–6 = two rows.
   Everything sits inside the safe zone (y 360–1180); captions go below (capY 1250). */

const G = RGB.glow;
const AL = RGB.alert;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export type BndCard = { text: string; media: string; at: number; markAt?: number; mark?: string; tone?: "alert" | "green"; pos?: string; sub?: string };
export type Bnd = { mode: "list"; at: number; until?: number; header?: string; headerAt?: number; cards?: BndCard[] };

const List: React.FC<Bnd> = ({ at, header, headerAt, cards = [] }) => {
  const t = useT();
  const n = cards.length;
  const rows = n <= 3 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
  const two = rows.length === 2;
  const cw = 300, ch = two ? 350 : 470, gap = 30;
  const top = header ? 480 : 430;
  const hp = header ? expo(seg(t, headerAt ?? at, (headerAt ?? at) + 0.45)) : 0;
  const lastMark = Math.max(-9, ...cards.map((c) => c.markAt ?? -9));
  let k = 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake(t, lastMark, 10)}px, ${shake(t, lastMark + 0.02, 8)}px)` }}>
      {header && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 368, textAlign: "center", opacity: Math.min(1, hp * 2), transform: `scale(${1.35 - 0.35 * hp})` }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.1em", lineHeight: 1, color: DD.white, textShadow: `0 0 36px rgba(${G},0.75), 0 6px 0 rgba(0,0,0,0.7)` }}>{header}</span>
        </div>
      )}
      {rows.map((cnt, r) => new Array(cnt).fill(0).map((_, c) => {
        const i = k++;
        const cd = cards[i];
        const x = (1080 - cnt * cw - (cnt - 1) * gap) / 2 + c * (cw + gap), y = top + r * (ch + 34);
        if (t < cd.at - 0.02) return null;
        const p = expo(seg(t, cd.at, cd.at + 0.4));
        const m = cd.markAt !== undefined && t >= cd.markAt ? expo(seg(t, cd.markAt, cd.markAt + 0.3)) : 0;
        const col = cd.tone === "green" ? G : AL;
        const scan = cd.markAt !== undefined ? seg(t, cd.markAt, cd.markAt + 0.55) : 0;
        const breathe = 1 + 0.012 * Math.sin(t * 2.4 + i * 1.7);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * -90}px) scale(${(1.12 - 0.12 * p) * breathe})` }}>
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000", border: `4px solid rgba(${m ? col : RGB.steel},${m ? 0.95 : 0.7})`, boxShadow: `0 22px 50px rgba(0,0,0,0.75), 0 0 ${m ? 46 : 22}px rgba(${m ? col : G},${m ? 0.55 : 0.25})` }}>
              <Img src={staticFile(`doomsday/${cd.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: cd.pos ?? "50% 20%", transform: `scale(${1.06 + 0.05 * Math.min(1, (t - cd.at) / 5)})`, filter: `grayscale(${0.85 * m}) brightness(${1 - 0.42 * m}) contrast(1.05)` }} />
              {m > 0 && <AbsoluteFill style={{ background: `rgba(${G},0.22)`, mixBlendMode: "screen", opacity: m }} />}
              {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 10, background: `rgb(${G})`, boxShadow: `0 0 30px 10px rgba(${G},0.8)` }} />}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "56px 6px 8px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,5,0.96))", fontFamily: ddFonts.display, fontSize: cd.text.length > 11 ? 38 : 46, letterSpacing: "0.07em", lineHeight: 1, color: DD.white }}>{cd.text}{cd.sub && <div style={{ marginTop: 8, fontSize: 26, letterSpacing: "0.16em", color: `rgb(${G})` }}>{cd.sub}</div>}</div>
            </div>
            {m > 0 && (
              <div style={{ position: "absolute", left: -20, right: -20, top: ch * 0.36, textAlign: "center", transform: `rotate(-9deg) scale(${1.9 - 0.9 * m})`, opacity: Math.min(1, m * 2) }}>
                <span style={{ fontFamily: ddFonts.display, fontSize: 70, letterSpacing: "0.1em", lineHeight: 1, padding: "12px 22px 4px", color: `rgb(${col})`, border: `5px solid rgb(${col})`, background: "rgba(4,6,5,0.72)", textShadow: `0 0 18px rgba(${col},0.8)`, boxShadow: `0 0 26px rgba(${col},0.5)` }}>{cd.mark ?? "TAKEN"}</span>
              </div>
            )}
            <Sfx at={cd.at - 0.03} src={[DSFX.whooshA, DSFX.whooshC, DSFX.whooshB, DSFX.whooshD][i % 4]} vol={0.26} />
            {cd.markAt !== undefined && <Sfx at={cd.markAt - 0.02} src={[DSFX.tickA, DSFX.lock, DSFX.tickC, DSFX.tickB][i % 4]} vol={0.36} />}
            {cd.markAt !== undefined && <Flash at={cd.markAt} k={0.16} len={0.18} tone={cd.tone === "green" ? "green" : "alert"} />}
          </div>
        );
      }))}
    </AbsoluteFill>
  );
};

/** Drawn pieces over a dark void inside ddFull. */
export const BndBoard: React.FC<Bnd> = (b) => {
  const t = useT();
  if (t < b.at - 0.05 || (b.until !== undefined && t > b.until + 0.3)) return null;
  const a = eo(seg(t, b.at, b.at + 0.4)) * (b.until !== undefined ? 1 - seg(t, b.until, b.until + 0.3) : 1);
  return (
    <AbsoluteFill style={{ zIndex: 5, opacity: a }}>
      <AbsoluteFill style={{ background: `radial-gradient(85% 55% at 50% 40%, rgba(${G},0.13), rgba(4,6,5,0.97) 72%)` }} />
      {new Array(60).fill(0).map((_, i) => {
        const sp = 18 + 36 * rnd(i, 4), s = 2 + 3 * rnd(i, 3);
        const yy = 300 + (((1100 * rnd(i, 2) - (t - b.at) * sp) % 1100) + 1100) % 1100;
        return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 1) + 12 * Math.sin(t * 0.6 + i), top: yy, width: s, height: s, borderRadius: "50%", background: `rgb(${G})`, boxShadow: `0 0 ${s * 3}px rgba(${G},0.7)`, opacity: 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i)) }} />;
      })}
      <List {...b} />
    </AbsoluteFill>
  );
};
