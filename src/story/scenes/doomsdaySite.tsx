import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { eo, expo, Flash, io, seg, Sfx, Shock, SteelTitle, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: the website tour (dd-site-tour, 2026-12-01).
   Pieces ddFull shows through the prop `site` (one board or a list of them):
     words  : one steel word per trailer cut (rows), the opening question
     ticket : two plain printed cinema tickets slide in over the trailer clip, "2 TICKETS · 2 WINNERS" under them (textAt)
     phone  : real screen recordings of the site (scripts/doomsday/capture-site-tour.mjs) in a big phone frame; `clips`
              swap inside the same phone, each with its own small label
     ranks  : the five XP ranks light up one by one, each with the TVA card it unlocks
     cards  : the five TVA cards fan out BLURRED (viewers find them on the site), the gold Timekeeper card last and in front
     rules  : "how to win" in three steps, then the lucky-draw banner
     cta    : a comment types "DOOM" (or `word`), a DM with the link comes back
   Added for the challenge Reel (dd-challenge, 2026-12-06):
     noluck : a lucky-draw wheel spins, is struck out and breaks (stampAt); "NO LUCK" (luckAt); a controller and "ONLY YOUR GAME" (gameAt)
     phone  : + `small` (room for a racing points counter above it: scoreAt → ticketAt, then a ticket drops in), `gold` glow
     board  : the closing date, then a leaderboard where "@you" climbs to the top (climbAt) and takes the ticket (winAt)
     story  : an Instagram Story frame holding the site's real Top 10 image (sample handles), an "EVERY DAY" sticker (badgeAt)
     ticket : + `one` (a single ticket)
   Added for the team Reel (dd-team, 2026-12-09):
     slots  : five hero photo slots over the trailer clip; they flip through `pool` until each locks on its own hero (rows[i].at)
     words  : + `y` and `size` to sit above the slots
     phone  : + `budget` (a "BUDGET LEFT" number above the small phone that drops with every pick)
     board  : + `date: []` leaves the closing-date card out
   The whole phone screen is visible (y 322–1346); the one-line caption sits under it at y 1350. */

const CX = 540;
const G = RGB.glow;
const GOLD = "255,205,110";
const GOLD_HEX = "#ffcd6e";
const T = (k: string) => staticFile(`doomsday/site-tour/${k}`);

type Clip = { media: string; from?: number; at: number; label?: string };
type Row = { text: string; sub?: string; at: number; size?: number; icons?: number[] };
export type Site = {
  mode: "words" | "ticket" | "phone" | "ranks" | "cards" | "rules" | "cta" | "faces" | "noluck" | "board" | "story" | "slots";
  at: number; until?: number;
  clips?: Clip[]; enter?: boolean; // phone
  textAt?: number; // ticket
  rows?: Row[]; drawAt?: number; // ranks, rules, cards (one row per card)
  typeAt?: number; dmAt?: number; // cta
  text?: string; // ticket: the line under the tickets
  title?: string; // ranks: the header
  focusAt?: number; // cards: the gold card comes forward alone
  faces?: string[]; card?: string; landAt?: number; askAt?: number; // faces: portraits shuffle, land on a share card, then a "?" card joins it
  followAt?: number; // cta: a Follow button is pressed before the comment is typed
  soft?: boolean; // words: light ticks instead of hits (used late in the video, under the voice)
  one?: boolean; // ticket: a single ticket
  word?: string; dmLine?: string; // cta: the comment word and the line on the link card
  small?: boolean; gold?: boolean; scoreAt?: number; scoreTo?: number; ticketAt?: number; // phone: counter above a smaller phone
  stampAt?: number; luckAt?: number; gameAt?: number; // noluck
  climbAt?: number; winAt?: number; date?: string[]; // board (rows = the other players, text "@handle", sub = points)
  image?: string; badgeAt?: number; // story
  pool?: string[]; // slots: the photos that flip by before a slot locks (faces = the five that stay, rows = their names + lock times)
  y?: number; // words: where the word sits
  budget?: { at: number; left: number }[]; // phone: the budget number above the small phone
};

/** Blurred Doom art from the site behind every board, so the page never sits on plain black. */
const Backdrop: React.FC<{ a: number; t: number; warm?: boolean }> = ({ a, t, warm }) => (
  <>
    <AbsoluteFill style={{ opacity: a, overflow: "hidden", background: DD.void }}>
      <Img src={T("bg.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(22px) brightness(0.42) saturate(1.1)", transform: `scale(${1.16 + 0.012 * t})` }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ opacity: a, background: `radial-gradient(75% 50% at 50% 38%, rgba(${warm ? GOLD : G},0.2), rgba(4,6,5,0.25) 60%, rgba(4,6,5,0.9) 100%)` }} />
  </>
);

// ─── opening words + tickets ─────────────────────────────────────────────
/** One steel word per trailer cut ("WATCH" / "DOOMSDAY" / "FOR FREE?"), each on screen only until the next. */
const Words: React.FC<Site> = ({ rows = [], until, soft, y }) => {
  const t = useT();
  return (
    <>
      {rows.map((r, i) => {
        const end = i + 1 < rows.length ? rows[i + 1].at : until ?? 99;
        if (t < r.at || t >= end) return null;
        const last = i === rows.length - 1;
        return <SteelTitle key={i} text={r.text} x={CX} y={y ?? (last ? 700 : 720)} size={r.size ?? (last ? 250 : r.text.length > 6 ? 230 : 300)} at={r.at} tone="green" color={last ? DD.glow : undefined} />;
      })}
      {rows.map((r, i) => <Sfx key={i} at={r.at} src={soft ? [DSFX.tickA, DSFX.tickC, DSFX.tickB, DSFX.lock][i % 4] : [DSFX.hitA, DSFX.hitB, DSFX.slashA][i % 3]} vol={soft ? 0.32 : 0.42} />)}
    </>
  );
};

/** A plain printed cinema ticket: cream paper, dark ink, a perforated stub. No foil, no glow. */
const TicketCard: React.FC<{ w: number; serial: string }> = ({ w, serial }) => {
  const h = w * 0.42;
  const ink = "#1d1a15";
  const hole = h * 0.085;
  const cut = w * 0.74;
  return (
    <div style={{ position: "relative", width: w, height: h, filter: "drop-shadow(0 22px 34px rgba(0,0,0,0.75))" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "#ece3cf", WebkitMaskImage: `radial-gradient(circle ${hole}px at ${cut}px 0, transparent 98%, #000 100%), radial-gradient(circle ${hole}px at ${cut}px ${h}px, transparent 98%, #000 100%)`, WebkitMaskComposite: "source-in", maskComposite: "intersect" }} />
      <div style={{ position: "absolute", inset: 10, borderRadius: 8, border: `2px solid ${ink}`, opacity: 0.55 }} />
      <div style={{ position: "absolute", left: cut, top: h * 0.1, bottom: h * 0.1, borderLeft: `4px dotted ${ink}`, opacity: 0.6 }} />
      <div style={{ position: "absolute", left: w * 0.06, top: h * 0.14, width: cut - w * 0.1, color: ink }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: ddFonts.latin, fontWeight: 700, fontSize: h * 0.075, letterSpacing: "0.18em" }}><span>ADMIT ONE</span><span>17 DEC 2026</span></div>
        <div style={{ height: 3, background: ink, margin: `${h * 0.045}px 0 ${h * 0.05}px` }} />
        <div style={{ fontFamily: ddFonts.display, fontSize: h * 0.3, lineHeight: 0.96, letterSpacing: "0.03em", whiteSpace: "nowrap" }}>AVENGERS</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: h * 0.3, lineHeight: 0.96, letterSpacing: "0.03em", whiteSpace: "nowrap" }}>DOOMSDAY</div>
      </div>
      <div style={{ position: "absolute", left: cut, right: 0, top: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: ink }}>
        <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: h * 0.065, letterSpacing: "0.2em" }}>SEAT</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: h * 0.36, lineHeight: 1 }}>{serial}</div>
        <div style={{ display: "flex", gap: 3, marginTop: h * 0.03 }}>{[3, 1, 4, 2, 1, 3, 2, 4, 1, 2].map((b, i) => <div key={i} style={{ width: b * 1.6, height: h * 0.16, background: ink }} />)}</div>
      </div>
    </div>
  );
};
const Ticket: React.FC<Site> = ({ at, textAt = at + 0.7, text = "2 TICKETS · 2 WINNERS", one: single }) => {
  const t = useT();
  if (t < at) return null;
  const W = 760;
  const a = eo(seg(t, at, at + 0.3));
  const sp = expo(seg(t, at, at + 0.45));
  const one = (i: number) => {
    const p = expo(seg(t, at + i * 0.16, at + i * 0.16 + 0.55));
    const dir = i ? 1 : -1;
    return (
      <div key={i} style={{ position: "absolute", left: CX - W / 2 + dir * 26, top: (i ? 690 : 470) + Math.sin(t * 1.3 + i) * 5, zIndex: 2 + i, transform: `translateX(${(1 - p) * dir * 1100}px) rotate(${(i ? 4 : -5) + (1 - p) * dir * 14}deg)` }}>
        <TicketCard w={W} serial={i ? "02" : "01"} />
      </div>
    );
  };
  const tp = expo(seg(t, textAt, textAt + 0.4));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(4,6,5,0.62)", opacity: a }} />
      {single ? (
        <div style={{ position: "absolute", left: CX - 430, top: 560 + Math.sin(t * 1.3) * 6, zIndex: 3, transform: `scale(${2.2 - 1.2 * sp}) rotate(${-5 + (1 - sp) * 16 + Math.sin(t * 0.9) * 0.8}deg)`, opacity: Math.min(1, sp * 4), filter: `drop-shadow(0 0 ${50 + 20 * Math.sin(t * 4)}px rgba(${GOLD},0.55))` }}>
          <TicketCard w={860} serial="01" />
        </div>
      ) : <>{one(0)}{one(1)}</>}
      {single && <Shock at={at + 0.2} x={CX} y={740} r={900} />}
      {t >= textAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: single ? 1040 : 1080, textAlign: "center", zIndex: 6, opacity: tp, transform: `translateY(${(1 - tp) * 24}px)`, fontFamily: ddFonts.display, fontSize: Math.min(104, Math.round((104 * 21) / text.length)), letterSpacing: "0.07em", lineHeight: 1, color: DD.white, textShadow: "0 6px 26px #000", whiteSpace: "nowrap" }}>
          {text.split("·").map((part, i) => <React.Fragment key={i}>{i > 0 && <span style={{ color: DD.glow }}>·</span>}{part}</React.Fragment>)}
        </div>
      )}
      <Sfx at={at} src={DSFX.whooshA} vol={0.3} />
      <Sfx at={at + 0.16} src={DSFX.whooshC} vol={0.3} />
      <Sfx at={textAt} src={DSFX.lock} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── phone ───────────────────────────────────────────────────────────────
// ─── five hero slots (dd-team) ───────────────────────────────────────────
const TEAMPIC = (k: string) => T(`team/${k}.jpg`);
const Slots: React.FC<Site> = ({ at, rows = [], faces = [], pool = [] }) => {
  const t = useT();
  const [W, H, GAP] = [236, 270, 18];
  const pos = (i: number) => (i < 3 ? { x: CX - (3 * W + 2 * GAP) / 2 + i * (W + GAP), y: 770 } : { x: CX - (2 * W + GAP) / 2 + (i - 3) * (W + GAP), y: 770 + H + 16 });
  const all = rows.length > 0 && t >= rows[rows.length - 1].at;
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,5,0) 30%, rgba(4,6,5,0.72) 46%, rgba(4,6,5,0.86) 100%)", opacity: eo(seg(t, at, at + 0.3)) }} />
      {rows.map((r, i) => {
        const p = pos(i);
        const a = expo(seg(t, at + i * 0.06, at + i * 0.06 + 0.3));
        if (a <= 0) return null;
        const locked = t >= r.at;
        const lk = expo(seg(t, r.at, r.at + 0.32));
        const pic = locked ? faces[i] : pool[(Math.floor((t - at) / 0.1) * (i + 2) + i * 3) % Math.max(1, pool.length)];
        const flick = ((t - at) % 0.1) / 0.1;
        return (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: W, height: H, opacity: Math.min(1, a * 2), transform: `translateY(${(1 - a) * 120}px) scale(${locked ? 1 + 0.16 * (1 - lk) : 0.95 + 0.012 * Math.sin(t * 9 + i)})`, zIndex: locked ? 3 : 2 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden", background: "#0a0d0b", border: `4px solid rgba(${locked ? G : RGB.steel},${locked ? 0.95 : 0.4})`, boxShadow: locked ? `0 0 ${34 + 30 * (1 - lk) + (all ? 10 * Math.sin(t * 6 + i) : 0)}px rgba(${G},0.7), 0 20px 50px rgba(0,0,0,0.8)` : "0 20px 50px rgba(0,0,0,0.8)" }}>
              {pic && <Img src={TEAMPIC(pic)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: locked ? "none" : "brightness(0.55) saturate(0.45) blur(2px)", transform: locked ? undefined : `translateY(${(flick - 0.5) * 26}px) scale(1.08)` }} />}
              {!locked && <div style={{ position: "absolute", inset: 0, textAlign: "center", lineHeight: `${H + 20}px`, fontFamily: ddFonts.display, fontSize: 190, color: `rgba(${RGB.steel},0.9)`, textShadow: "0 6px 24px #000" }}>?</div>}
              {locked && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.85 * (1 - seg(t, r.at, r.at + 0.16)) }} />}
              {locked && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "26px 6px 6px", background: "linear-gradient(180deg, rgba(4,6,5,0), rgba(4,6,5,0.95) 55%)", textAlign: "center", fontFamily: ddFonts.display, fontSize: r.text.length > 11 ? 30 : 36, letterSpacing: "0.06em", lineHeight: 1, color: DD.white, opacity: lk }}>{r.text}</div>}
            </div>
          </div>
        );
      })}
      <Sfx at={at} src={DSFX.whooshC} vol={0.26} />
      {rows.map((r, i) => <Sfx key={i} at={r.at - 0.02} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB, DSFX.tickA, DSFX.lock][i % 5]} vol={i === rows.length - 1 ? 0.42 : 0.3} />)}
      {rows.length > 0 && <Flash at={rows[rows.length - 1].at} k={0.22} len={0.2} />}
    </>
  );
};

const PH_BIG = { x: 220, y: 338, w: 640, h: 1024 }; // the whole 400×640 screen, under the series strip and above the caption
const PH_SMALL = { x: 275, y: 514, w: 530, h: 848 }; // leaves y 300–490 for the points counter
const Phone: React.FC<Site & { dur?: number }> = ({ at, clips = [], enter, small, gold, scoreAt, scoreTo = 9990, ticketAt, budget }) => {
  const t = useT();
  const PH = small ? PH_SMALL : PH_BIG;
  const glow = gold ? GOLD : G;
  const { fps } = useVideoConfig();
  let cur = 0;
  clips.forEach((c, i) => { if (t >= c.at) cur = i; });
  const inP = enter ? expo(seg(t, at, at + 0.55)) : 1;
  // a steady push-in that restarts with every clip, so a screen that is waiting for a tap never sits dead still
  const since = Math.max(0, t - (clips[cur]?.at ?? at));
  const push = 1 + 0.022 * Math.min(1, since / 5) + 0.003 * Math.sin(t * 1.7);
  return (
    <>
      <div style={{ position: "absolute", left: PH.x, top: PH.y, width: PH.w, height: PH.h, transform: `translateY(${(1 - inP) * 900}px) scale(${(0.9 + 0.1 * inP) * push})`, transformOrigin: "50% 50%", opacity: Math.min(1, inP * 3) }}>
        <div style={{ position: "absolute", inset: -12, borderRadius: 62, background: "#0a0d0b", border: `3px solid rgba(${RGB.steel},0.55)`, boxShadow: `0 0 0 2px #000, 0 40px 90px rgba(0,0,0,0.9), 0 0 80px rgba(${glow},${gold ? 0.4 : 0.28})` }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 50, overflow: "hidden", background: "#040605" }}>
          {clips.map((c, i) => {
            if (i > cur || i < cur - 1) return null;
            const k = i === 0 ? 1 : expo(seg(t, c.at, c.at + 0.28));
            if (i === cur - 1 && t > clips[cur].at + 0.3) return null;
            return (
              <div key={i} style={{ position: "absolute", inset: 0, zIndex: i, transform: `translateX(${(1 - k) * 100}%)` }}>
                <Sequence from={Math.round(c.at * fps)} layout="none">
                  <OffthreadVideo src={T(`${c.media}.mp4`)} muted startFrom={Math.round((c.from ?? 0) * fps)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Sequence>
              </div>
            );
          })}
        </div>
        {/* notch */}
        <div style={{ position: "absolute", left: PH.w / 2 - 70, top: 12, width: 140, height: 26, borderRadius: 14, background: "#000", zIndex: 5 }} />
      </div>
      {clips.map((c, i) => (c.label && i === cur ? (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 1146, textAlign: "center", zIndex: 7, opacity: eo(seg(t, c.at + 0.1, c.at + 0.4)), transform: `translateY(${(1 - eo(seg(t, c.at + 0.1, c.at + 0.4))) * 16}px)` }}>
          <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.16em", color: DD.void, background: DD.glow, padding: "12px 26px 4px", borderRadius: 10, boxShadow: `0 0 34px rgba(${G},0.6)` }}>{c.label}</span>
        </div>
      ) : null))}
      {clips.map((c, i) => (i > 0 ? <Flash key={i} at={c.at} k={0.22} len={0.18} /> : null))}
      {clips.map((c, i) => (i > 0 ? <Sfx key={`s${i}`} at={c.at - 0.04} src={[DSFX.whooshA, DSFX.whooshC, DSFX.whooshB, DSFX.whooshD][i % 4]} vol={0.25} /> : null))}
      {enter && <Sfx at={at} src={DSFX.whooshD} vol={0.35} />}
      {budget && budget.length > 0 && (() => {
        let k = 0;
        budget.forEach((b, i) => { if (t >= b.at) k = i; });
        const cur = budget[k];
        const a = expo(seg(t, at + 0.15, at + 0.5));
        const hit = k > 0 ? Math.max(0, 1 - (t - cur.at) / 0.28) : 0;
        const out = cur.left === 0;
        const col = out ? GOLD_HEX : hit > 0.05 ? DD.white : DD.glow;
        return (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 322, textAlign: "center", zIndex: 8, opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: 38, letterSpacing: "0.3em", color: `rgba(${RGB.steel},0.95)`, lineHeight: 1 }}>{out ? "TEAM OF 5 · BUDGET USED" : "BUDGET LEFT"}</div>
              <div style={{ fontFamily: ddFonts.display, fontSize: 150, lineHeight: 0.98, letterSpacing: "0.04em", color: col, textShadow: `0 0 ${40 + 60 * hit}px rgba(${out ? GOLD : G},0.75), 0 6px 24px #000`, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + 0.16 * hit})`, transformOrigin: "50% 60%" }}>
                {cur.left}<span style={{ fontSize: 70, color: `rgba(${RGB.steel},0.9)`, letterSpacing: "0.08em" }}> / {budget[0].left}</span>
              </div>
            </div>
            {budget.map((b, i) => (i > 0 ? <Sfx key={`bd${i}`} at={b.at} src={[DSFX.tickB, DSFX.tickA, DSFX.tickC, DSFX.tickB, DSFX.lock][i % 5]} vol={0.3} /> : null))}
          </>
        );
      })()}
      {scoreAt !== undefined && (() => {
        const end = ticketAt ?? scoreAt + 3;
        const k = seg(t, scoreAt, end);
        const won = ticketAt !== undefined && t >= ticketAt;
        const val = Math.round((scoreTo * Math.pow(k, 1.5)) / 10) * 10;
        const a = expo(seg(t, scoreAt - 0.3, scoreAt + 0.1));
        const tk = ticketAt !== undefined ? expo(seg(t, ticketAt, ticketAt + 0.5)) : 0;
        const bump = 1 + 0.05 * Math.max(0, 1 - ((t - scoreAt) % 0.5) / 0.14) * (k < 1 && k > 0 ? 1 : 0) + (won ? 0.1 * Math.max(0, 1 - (t - (ticketAt ?? 0)) / 0.3) : 0);
        return (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", zIndex: 8, opacity: a, transform: `translateY(${(1 - a) * -30}px) scale(${bump})`, transformOrigin: "50% 60%" }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.3em", color: won ? GOLD_HEX : `rgba(${RGB.steel},0.95)`, lineHeight: 1 }}>{won ? "MAX POINTS" : "YOUR POINTS"}</div>
              <div style={{ fontFamily: ddFonts.display, fontSize: 146, lineHeight: 0.98, letterSpacing: "0.04em", color: won ? GOLD_HEX : DD.glow, textShadow: `0 0 ${40 + 20 * Math.sin(t * 6)}px rgba(${won ? GOLD : G},0.7), 0 6px 24px #000`, fontVariantNumeric: "tabular-nums" }}>{val.toLocaleString("en-IN")}</div>
            </div>
            {tk > 0 && (
              <div style={{ position: "absolute", left: CX - 380, top: 800 + Math.sin(t * 1.4) * 5, zIndex: 9, transform: `translateY(${(1 - tk) * -900}px) rotate(${-6 + (1 - tk) * -20}deg)`, filter: `drop-shadow(0 0 ${46 + 16 * Math.sin(t * 5)}px rgba(${GOLD},0.7))` }}>
                <TicketCard w={760} serial="01" />
              </div>
            )}
            {tk > 0 && <AbsoluteFill style={{ zIndex: 7, background: "rgba(4,6,5,0.5)", opacity: tk }} />}
            {[0.15, 0.4, 0.62, 0.82].map((f, i) => <Sfx key={`sc${i}`} at={scoreAt + (end - scoreAt) * f} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB, DSFX.tickA][i]} vol={0.22} />)}
            {ticketAt !== undefined && <Sfx at={ticketAt - 0.05} src={DSFX.whooshA} vol={0.3} />}
            {ticketAt !== undefined && <Sfx at={ticketAt + 0.3} src={DSFX.shimmer} vol={0.45} />}
            {ticketAt !== undefined && <Shock at={ticketAt + 0.35} x={CX} y={960} r={800} />}
          </>
        );
      })()}
    </>
  );
};

// ─── no lucky draw (dd-challenge) ────────────────────────────────────────
const Pad: React.FC<{ w: number; c: string }> = ({ w, c }) => {
  const h = w * 0.56;
  const b = w * 0.085;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: `${h * 0.42}px ${h * 0.42}px ${h * 0.55}px ${h * 0.55}px`, background: "linear-gradient(180deg, #1a211d, #0b0f0d)", border: `5px solid ${c}`, boxShadow: `0 0 60px ${c}55, inset 0 6px 0 rgba(255,255,255,0.08)` }} />
      <div style={{ position: "absolute", left: w * 0.17, top: h * 0.3, width: b * 2.6, height: b * 0.9, marginTop: b * 0.85, borderRadius: 6, background: c }} />
      <div style={{ position: "absolute", left: w * 0.17 + b * 0.85, top: h * 0.3, width: b * 0.9, height: b * 2.6, borderRadius: 6, background: c }} />
      {[[0.78, 0.3], [0.7, 0.46], [0.86, 0.46], [0.78, 0.62]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: w * x - b / 2, top: h * y - b / 2, width: b, height: b, borderRadius: "50%", background: i === 0 ? GOLD_HEX : c }} />)}
      <div style={{ position: "absolute", left: w * 0.44, top: h * 0.2, width: w * 0.12, height: b * 0.45, borderRadius: 8, background: `${c}99` }} />
    </div>
  );
};
const NoLuck: React.FC<Site> = ({ at, stampAt = at + 1, luckAt = at + 1.6, gameAt = at + 2.6 }) => {
  const t = useT();
  const R = 300;
  const N = 10;
  const spin = (t - at) * 520;
  const hit = expo(seg(t, stampAt, stampAt + 0.3));
  const fall = Math.max(0, t - stampAt - 0.12);
  const gone = seg(t, luckAt - 0.15, luckAt + 0.15);
  const lk = expo(seg(t, luckAt, luckAt + 0.4));
  const gm = expo(seg(t, gameAt, gameAt + 0.5));
  const bar = io(seg(t, gameAt + 0.25, gameAt + 1.3));
  const half = (side: number) => (
    <div style={{ position: "absolute", left: CX - R, top: 520, width: R * 2, height: R * 2, clipPath: side < 0 ? "polygon(0 0, 54% 0, 44% 38%, 56% 62%, 46% 100%, 0 100%)" : "polygon(54% 0, 100% 0, 100% 100%, 46% 100%, 56% 62%, 44% 38%)", transform: `translate(${side * fall * 420}px, ${fall * fall * 1500}px) rotate(${side * fall * 70}deg)`, opacity: 1 - gone, filter: `saturate(${1 - 0.9 * hit}) brightness(${1 - 0.35 * hit})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "14px solid #d9c38a", boxShadow: `0 0 70px rgba(${GOLD},0.45), inset 0 0 40px rgba(0,0,0,0.6)`, transform: `rotate(${t < stampAt ? spin : (stampAt - at) * 520}deg)`, background: `conic-gradient(${new Array(N).fill(0).map((_, i) => `${["#c8922c", "#12301f", "#ece3cf", "#1c5a38", "#e9b64c"][i % 5]} ${(i * 360) / N}deg ${((i + 1) * 360) / N}deg`).join(", ")})` }}>
        <div style={{ position: "absolute", left: R - 54, top: R - 54, width: 80, height: 80, borderRadius: "50%", background: "#0b0f0d", border: "14px solid #d9c38a" }} />
      </div>
    </div>
  );
  return (
    <>
      {t < luckAt + 0.2 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 345, textAlign: "center", opacity: (1 - gone) * eo(seg(t, at, at + 0.25)) }}>
            <span style={{ position: "relative", display: "inline-block", fontFamily: ddFonts.display, fontSize: 130, letterSpacing: "0.07em", lineHeight: 1, color: hit > 0.5 ? `rgba(${RGB.steel},0.7)` : GOLD_HEX, textShadow: "0 6px 30px #000" }}>
              LUCKY DRAW
              <span style={{ position: "absolute", left: -20, right: -20, top: "40%", height: 16, borderRadius: 8, background: DD.alert, boxShadow: `0 0 30px ${DD.alert}`, transform: `scaleX(${hit}) rotate(-3deg)`, transformOrigin: "0 50%" }} />
            </span>
          </div>
          {half(-1)}
          {half(1)}
          {/* pointer */}
          <div style={{ position: "absolute", left: CX - 30, top: 490, width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `70px solid ${DD.white}`, opacity: 1 - seg(t, stampAt, stampAt + 0.2), filter: "drop-shadow(0 6px 10px #000)" }} />
          {t >= stampAt && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center", fontFamily: ddFonts.display, fontSize: 560, lineHeight: 1, color: DD.alert, textShadow: `0 0 80px ${DD.alert}`, transform: `scale(${2 - hit}) rotate(${-8 * hit}deg)`, opacity: Math.min(1, hit * 3) * (1 - gone) }}>✕</div>
          )}
        </>
      )}
      {t >= luckAt && (
        <div style={{ position: "absolute", inset: 0, opacity: lk, transform: `translateY(${-250 * gm}px) scale(${1 - 0.36 * gm})`, transformOrigin: "50% 700px" }}>
          <SteelTitle text="NO LUCK" x={CX} y={610} size={270} at={luckAt} tone="alert" />
          <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.28em", color: DD.white, opacity: eo(seg(t, luckAt + 0.25, luckAt + 0.5)) * (1 - gm), textShadow: "0 6px 24px #000" }}>NEEDED</div>
        </div>
      )}
      {t >= gameAt && (
        <>
          <div style={{ position: "absolute", left: CX - 230, top: 640, opacity: gm, transform: `translateY(${(1 - gm) * 300}px) rotate(${(1 - gm) * 14 + Math.sin(t * 2.2) * 2.5}deg) scale(${1 + 0.02 * Math.sin(t * 4.4)})` }}>
            <Pad w={460} c={DD.glow} />
          </div>
          <SteelTitle text="ONLY YOUR GAME" x={CX} y={930} size={150} at={gameAt + 0.15} tone="green" color={DD.glow} />
          <div style={{ position: "absolute", left: 170, top: 1130, width: 740, height: 46, borderRadius: 23, background: "rgba(4,6,5,0.85)", border: `3px solid rgba(${G},0.6)`, opacity: gm, overflow: "hidden" }}>
            <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 20, background: `linear-gradient(90deg, rgba(${RGB.green},1), ${DD.glow} 70%, ${GOLD_HEX})`, boxShadow: `0 0 30px rgba(${G},0.8)` }} />
          </div>
          <div style={{ position: "absolute", left: 170, width: 740, top: 1192, display: "flex", justifyContent: "space-between", fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.18em", color: `rgba(${RGB.steel},0.95)`, opacity: gm }}><span>SCORE</span><span style={{ color: bar > 0.98 ? GOLD_HEX : undefined }}>{Math.round(bar * 1000).toLocaleString("en-IN")}</span></div>
        </>
      )}
      <Sfx at={at} src={DSFX.clockTick} vol={0.3} />
      <Sfx at={at + 0.28} src={DSFX.clockTock} vol={0.3} />
      <Sfx at={at + 0.56} src={DSFX.clockTick} vol={0.3} />
      <Sfx at={stampAt - 0.02} src={DSFX.slashB} vol={0.42} />
      <Flash at={stampAt} k={0.3} len={0.2} tone="alert" />
      <Sfx at={luckAt} src={DSFX.lock} vol={0.4} />
      <Sfx at={gameAt} src={DSFX.whooshC} vol={0.28} />
      <Sfx at={gameAt + 0.95} src={DSFX.spark} vol={0.35} />
    </>
  );
};

// ─── the closing date + the leaderboard (dd-challenge) ───────────────────
const Board: React.FC<Site> = ({ at, rows = [], climbAt = at + 2, winAt = at + 4, drawAt = at + 1.6, date = ["15", "DECEMBER", "9 PM"] }) => {
  const t = useT();
  const d = expo(seg(t, at, at + 0.45));
  const mv = io(seg(t, drawAt, drawAt + 0.5)); // the date card shrinks into the header
  const climb = io(seg(t, climbAt, winAt - 0.25));
  const youSlot = rows.length * (1 - climb);
  const win = expo(seg(t, winAt, winAt + 0.45));
  const H = 132;
  const top0 = 520;
  const row = (key: string, slot: number, name: string, pts: string, you: boolean, inAt: number) => {
    const p = expo(seg(t, inAt, inAt + 0.35));
    if (p <= 0) return null;
    const first = you && win > 0;
    const c = you ? (first ? GOLD : G) : RGB.steel;
    return (
      <div key={key} style={{ position: "absolute", left: 90, top: top0 + slot * (H + 14), width: 900, height: H, zIndex: you ? 5 : 2, opacity: p, transform: `translateX(${(1 - p) * 140}px) scale(${you ? 1.03 + 0.03 * win : 1})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: you ? `linear-gradient(90deg, rgba(${c},0.38), rgba(4,6,5,0.88))` : "rgba(12,16,14,0.9)", border: `${you ? 4 : 2}px solid rgba(${c},${you ? 0.95 : 0.3})`, boxShadow: you ? `0 0 ${40 + 18 * Math.sin(t * 6)}px rgba(${c},0.6)` : undefined }} />
        <div style={{ position: "absolute", left: 30, top: 0, width: 80, lineHeight: `${H + 12}px`, textAlign: "center", fontFamily: ddFonts.display, fontSize: 84, color: you ? (first ? GOLD_HEX : DD.glow) : `rgba(${RGB.steel},0.8)` }}>{Math.round(slot) + 1}</div>
        <div style={{ position: "absolute", left: 140, top: 0, lineHeight: `${H}px`, fontFamily: ddFonts.latin, fontWeight: 800, fontSize: 54, color: DD.white }}>{name}</div>
        <div style={{ position: "absolute", right: 34, top: 0, lineHeight: `${H + 10}px`, fontFamily: ddFonts.display, fontSize: 72, letterSpacing: "0.04em", color: you ? (first ? GOLD_HEX : DD.glow) : DD.white, fontVariantNumeric: "tabular-nums" }}>{pts}</div>
      </div>
    );
  };
  const lo = 9870, hi = 18450;
  return (
    <>
      {/* the date card */}
      {date.length > 0 && <div style={{ position: "absolute", left: CX - 300, top: 420, width: 600, height: 640, opacity: d, transformOrigin: "50% 0", transform: `translateY(${-118 * mv + (1 - d) * 80}px) scale(${(0.8 + 0.2 * d) * (1 - 0.72 * mv)})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: "#ece3cf", boxShadow: `0 30px 80px rgba(0,0,0,0.85), 0 0 70px rgba(${GOLD},0.35)`, overflow: "hidden" }}>
          <div style={{ height: 150, background: "#b3261e", color: "#fff", fontFamily: ddFonts.display, fontSize: 104, letterSpacing: "0.14em", textAlign: "center", lineHeight: "166px" }}>{date[1]}</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 400, lineHeight: "380px", textAlign: "center", color: "#1d1a15", marginTop: 14 }}>{date[0]}</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.1em", color: "#b3261e", opacity: eo(seg(t, at + 0.75, at + 1.0)), transform: `scale(${1.5 - 0.5 * expo(seg(t, at + 0.75, at + 1.1))})` }}>TILL {date[2]}</div>
        </div>
      </div>}
      {rows.map((r, j) => row(`r${j}`, j + Math.max(0, Math.min(1, j + 1 - youSlot)), r.text, r.sub ?? "", false, drawAt + 0.1 + j * 0.07))}
      {row("you", youSlot, "@you", Math.round(lo + (hi - lo) * climb).toLocaleString("en-IN"), true, drawAt + 0.1 + rows.length * 0.07)}
      {win > 0 && (
        <div style={{ position: "absolute", left: CX - 300, top: 700 + Math.sin(t * 1.5) * 5, zIndex: 8, transform: `translateY(${(1 - win) * 900}px) rotate(${-5 + (1 - win) * 18}deg)`, filter: `drop-shadow(0 0 ${46 + 16 * Math.sin(t * 5)}px rgba(${GOLD},0.75))` }}>
          <TicketCard w={600} serial="01" />
        </div>
      )}
      {win > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, zIndex: 8, textAlign: "center", opacity: eo(seg(t, winAt + 0.3, winAt + 0.55)), fontFamily: ddFonts.display, fontSize: 108, letterSpacing: "0.07em", lineHeight: 1, color: DD.white, textShadow: "0 6px 26px #000, 0 0 40px #000" }}>HIGHEST SCORE <span style={{ color: GOLD_HEX }}>WINS</span></div>
      )}
      {win > 0 && <AbsoluteFill style={{ zIndex: 6, background: "linear-gradient(180deg, rgba(4,6,5,0) 30%, rgba(4,6,5,0.8) 42%, rgba(4,6,5,0.8) 100%)", opacity: win }} />}
      <Sfx at={at} src={DSFX.whooshB} vol={0.3} />
      {date.length > 0 && <Sfx at={at + 0.75} src={DSFX.lock} vol={0.4} />}
      <Sfx at={drawAt} src={DSFX.whooshD} vol={0.26} />
      {rows.map((_, j) => <Sfx key={j} at={climbAt + ((winAt - 0.25 - climbAt) * (j + 0.6)) / rows.length} src={[DSFX.tickB, DSFX.tickA, DSFX.tickC, DSFX.tickB][j % 4]} vol={0.3} />)}
      <Sfx at={winAt - 0.05} src={DSFX.whooshA} vol={0.28} />
      <Sfx at={winAt + 0.3} src={DSFX.shimmer} vol={0.45} />
      <Shock at={winAt + 0.3} x={CX} y={826} r={800} />
    </>
  );
};

// ─── our Story, every day (dd-challenge) ─────────────────────────────────
const Story: React.FC<Site> = ({ at, image = "ch-top10.png", badgeAt = at + 1.5, until }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.55));
  const [w, h, y] = [576, 1024, 338];
  const run = seg(t, at + 0.3, until ?? at + 5);
  const bd = expo(seg(t, badgeAt, badgeAt + 0.4));
  return (
    <>
      <div style={{ position: "absolute", left: CX - w / 2, top: y, width: w, height: h, borderRadius: 40, overflow: "hidden", transformOrigin: "50% 60%", transform: `translateY(${(1 - p) * 900}px) rotate(${(1 - p) * 8 - 1.5 + Math.sin(t * 0.9) * 0.5}deg) scale(${1 + 0.02 * Math.min(1, (t - at) / 4)})`, border: "3px solid rgba(255,255,255,0.35)", boxShadow: `0 40px 90px rgba(0,0,0,0.9), 0 0 80px rgba(${GOLD},0.3)`, background: "#040605" }}>
        <Img src={T(image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: "linear-gradient(180deg, rgba(0,0,0,0.75), rgba(0,0,0,0))" }} />
        <div style={{ position: "absolute", left: 16, right: 16, top: 16, display: "flex", gap: 6 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.35)", overflow: "hidden" }}><div style={{ width: `${i === 0 ? 100 : i === 1 ? run * 100 : 0}%`, height: "100%", background: "#fff" }} /></div>)}
        </div>
        <div style={{ position: "absolute", left: 18, top: 36, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", padding: 3, background: "linear-gradient(45deg, #f9ce34, #ee2a7b 50%, #6228d7)" }}>
            <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", background: "#000" }} />
          </div>
          <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 25, color: "#fff" }}>danishofalltrades <span style={{ fontWeight: 500, opacity: 0.7 }}>· 2h</span></div>
        </div>
      </div>
      {bd > 0 && (
        <div style={{ position: "absolute", left: 70, top: 1226, zIndex: 6, transform: `rotate(${-9 + (1 - bd) * -30}deg) scale(${(2 - bd) * (1 + 0.03 * Math.sin(t * 5))})`, opacity: Math.min(1, bd * 3), fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.08em", lineHeight: 1, color: "#2a1a05", padding: "22px 30px 8px", borderRadius: 18, background: "linear-gradient(135deg, #fff3c4, #e9b64c 45%, #c8922c)", boxShadow: `0 16px 40px rgba(0,0,0,0.8), 0 0 50px rgba(${GOLD},0.6)` }}>EVERY DAY</div>
      )}
      <Sfx at={at} src={DSFX.whooshD} vol={0.32} />
      <Sfx at={badgeAt} src={DSFX.lock} vol={0.4} />
    </>
  );
};

// ─── ranks ───────────────────────────────────────────────────────────────
const XP = ["0 XP", "1,500 XP", "5,000 XP", "12,000 XP", "25,000 XP"];
const Ranks: React.FC<Site> = ({ at, rows = [], title }) => {
  const t = useT();
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.08em", color: DD.white, opacity: eo(seg(t, at, at + 0.4)), textShadow: "0 6px 30px #000" }}>
        {title ?? <>PLAY <span style={{ color: DD.glow }}>→</span> XP <span style={{ color: DD.glow }}>→</span> RANK UP</>}
      </div>
      {rows.map((r, i) => {
        const p = expo(seg(t, r.at, r.at + 0.4));
        if (p <= 0) return null;
        const top = i === rows.length - 1;
        const c = top ? GOLD : G;
        const y = 440 + i * 148;
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: y, width: 900, height: 128, transform: `translateX(${(1 - p) * -120}px)`, opacity: p }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: `linear-gradient(90deg, rgba(${c},${top ? 0.3 : 0.16}), rgba(4,6,5,0.75))`, border: `2px solid rgba(${c},${top ? 0.95 : 0.5})`, boxShadow: top ? `0 0 50px rgba(${GOLD},${0.4 + 0.2 * Math.sin(t * 5)})` : undefined }} />
            <div style={{ position: "absolute", left: 22, top: 20, width: 88, height: 88, borderRadius: 18, background: `rgb(${c})`, color: DD.void, fontFamily: ddFonts.display, fontSize: 70, lineHeight: "98px", textAlign: "center" }}>{i + 1}</div>
            <div style={{ position: "absolute", left: 136, top: 16, fontFamily: ddFonts.display, fontSize: 68, letterSpacing: "0.05em", lineHeight: 1, color: top ? GOLD_HEX : DD.white }}>{r.text}</div>
            <div style={{ position: "absolute", left: 138, top: 82, fontFamily: ddFonts.latin, fontWeight: 600, fontSize: 28, color: `rgba(${RGB.steel},0.95)` }}>{XP[i]} · {r.sub}</div>
            <Img src={T(`card-${i + 1}.png`)} style={{ position: "absolute", right: 20, top: -8, height: 144, borderRadius: 8, transform: `rotate(${6 - i}deg)`, boxShadow: "0 10px 24px rgba(0,0,0,0.8)", filter: "blur(6px)" }} />
          </div>
        );
      })}
      {rows.map((r, i) => <Sfx key={i} at={r.at} src={i === rows.length - 1 ? DSFX.shimmer : [DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA][i % 4]} vol={i === rows.length - 1 ? 0.5 : 0.35} />)}
    </>
  );
};

// ─── cards ───────────────────────────────────────────────────────────────
const Cards: React.FC<Site> = ({ at, rows = [], focusAt }) => {
  const t = useT();
  const n = rows.length;
  const allIn = rows.length ? rows[n - 1].at + 0.5 : at;
  let cur = -1;
  rows.forEach((r, i) => { if (t >= r.at) cur = i; });
  // fan slots, left to right; the last card (gold) takes the middle, in front
  const slot = [-2, -1, 1, 2, 0];
  const focus = focusAt !== undefined ? io(seg(t, focusAt, focusAt + 0.7)) : 0;
  return (
    <>
      {rows.map((r, i) => {
        const p = expo(seg(t, r.at, r.at + 0.5));
        if (p <= 0) return null;
        const s = slot[i] ?? 0;
        const gold = i === n - 1;
        const h = gold ? 760 : 560;
        const grow = gold ? 1 + 0.05 * io(seg(t, allIn, allIn + 0.8)) + 0.01 * Math.sin(t * 3) + 0.03 * focus : 1 - 0.06 * focus;
        return (
          <Img key={i} src={T(`card-${i + 1}.png`)} style={{ position: "absolute", left: CX + s * 185, top: (gold ? 380 : 470) + Math.abs(s) * 46, height: h, borderRadius: 16, zIndex: gold ? 9 : 5 - Math.abs(s), transform: `translateX(-50%) translateY(${(1 - p) * 900 + (gold ? 70 * focus : 0)}px) rotate(${s * 9 * p + (1 - p) * 30}deg) scale(${grow})`, transformOrigin: "50% 100%", boxShadow: gold ? `0 30px 70px rgba(0,0,0,0.9), 0 0 ${60 + 30 * Math.sin(t * 4)}px rgba(${GOLD},0.75)` : "0 24px 50px rgba(0,0,0,0.85)", filter: `blur(${gold ? 20 : 15}px)` + (!gold && t > allIn ? ` brightness(${1 - 0.3 * seg(t, allIn, allIn + 0.6) - 0.3 * focus})` : "") }} />
        );
      })}
      {cur >= 0 && (
        <div key={cur} style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", zIndex: 12, opacity: eo(seg(t, rows[cur].at, rows[cur].at + 0.25)) }}>
          <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 58, letterSpacing: "0.14em", padding: "14px 30px 4px", borderRadius: 12, color: DD.void, background: cur === n - 1 ? GOLD_HEX : DD.glow, boxShadow: `0 0 36px rgba(${cur === n - 1 ? GOLD : G},0.7)` }}>{rows[cur].text}</span>
        </div>
      )}
      {rows.map((r, i) => <Sfx key={i} at={r.at} src={i === n - 1 ? DSFX.shimmer : [DSFX.slashA, DSFX.slashB][i % 2]} vol={i === n - 1 ? 0.55 : 0.3} />)}
      <Shock at={allIn - 0.1} x={CX} y={760} r={900} />
      {focusAt !== undefined && t >= focusAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1236, textAlign: "center", zIndex: 12, opacity: focus, transform: `translateY(${(1 - focus) * 20}px)` }}>
          <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 60, letterSpacing: "0.12em", color: GOLD_HEX, background: "rgba(4,6,5,0.85)", border: `2px solid rgba(${GOLD},0.8)`, borderRadius: 12, padding: "14px 28px 4px" }}>YOUR PHOTO · YOUR NAME</span>
        </div>
      )}
      {focusAt !== undefined && t >= focusAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", zIndex: 11, opacity: focus, transform: `scale(${0.7 + 0.3 * focus + 0.02 * Math.sin(t * 3)})`, fontFamily: ddFonts.display, fontSize: 360, lineHeight: 1, color: GOLD_HEX, textShadow: `0 0 60px rgba(${GOLD},0.8), 0 8px 30px #000` }}>?</div>
      )}
      {focusAt !== undefined && <Sfx at={focusAt} src={DSFX.spark} vol={0.4} />}
    </>
  );
};

// ─── rules ───────────────────────────────────────────────────────────────
const Rules: React.FC<Site> = ({ at, rows = [], drawAt }) => {
  const t = useT();
  const d = drawAt !== undefined ? expo(seg(t, drawAt, drawAt + 0.4)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 326, textAlign: "center", fontFamily: ddFonts.display, fontSize: 124, letterSpacing: "0.08em", lineHeight: 1, color: DD.white, opacity: eo(seg(t, at, at + 0.4)), textShadow: "0 6px 30px #000" }}>
        HOW TO <span style={{ color: GOLD_HEX, textShadow: `0 0 40px rgba(${GOLD},0.6)` }}>WIN</span>
      </div>
      {rows.map((r, i) => {
        const p = expo(seg(t, r.at, r.at + 0.4));
        if (p <= 0) return null;
        const y = 470 + i * 178;
        const tick = eo(seg(t, r.at + 0.35, r.at + 0.6));
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: y, width: 900, height: 152, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "rgba(4,6,5,0.78)", border: `2px solid rgba(${G},0.55)` }} />
            <div style={{ position: "absolute", left: 24, top: 26, width: 100, height: 100, borderRadius: "50%", border: `5px solid ${DD.glow}`, color: DD.glow, fontFamily: ddFonts.display, fontSize: 74, lineHeight: "104px", textAlign: "center", background: tick > 0.5 ? DD.glow : "transparent" }}>
              <span style={{ color: tick > 0.5 ? DD.void : DD.glow }}>{i + 1}</span>
            </div>
            <div style={{ position: "absolute", left: 156, top: 22, fontFamily: ddFonts.display, fontSize: 72, lineHeight: 1, letterSpacing: "0.04em", color: DD.white }}>{r.text}</div>
            <div style={{ position: "absolute", left: 158, top: 96, fontFamily: ddFonts.latin, fontWeight: 600, fontSize: 30, color: `rgba(${RGB.steel},0.95)` }}>{r.sub}</div>
            {(r.icons ?? []).map((ia, k) => {
              const q = expo(seg(t, ia, ia + 0.35));
              const pulse = 1 + 0.22 * Math.max(0, 1 - Math.abs(t - ia - 0.35) / 0.35);
              return (
                <div key={k} style={{ position: "absolute", right: 28 + (1 - k) * 104, top: 34, width: 84, height: 84, opacity: q, transform: `scale(${(0.5 + 0.5 * q) * pulse})` }}>
                  {k === 0 ? (
                    <div style={{ width: 84, height: 84, borderRadius: 24, background: "linear-gradient(45deg, #f9ce34, #ee2a7b 50%, #6228d7)", position: "relative" }}>
                      <div style={{ position: "absolute", inset: 14, borderRadius: 16, border: "6px solid #fff" }} />
                      <div style={{ position: "absolute", left: 30, top: 30, width: 24, height: 24, borderRadius: "50%", border: "6px solid #fff", boxSizing: "border-box" }} />
                      <div style={{ position: "absolute", right: 22, top: 22, width: 7, height: 7, borderRadius: "50%", background: "#fff" }} />
                    </div>
                  ) : (
                    <div style={{ width: 84, height: 62, marginTop: 11, borderRadius: 18, background: "#ff0000", position: "relative" }}>
                      <div style={{ position: "absolute", left: 33, top: 17, width: 0, height: 0, borderLeft: "24px solid #fff", borderTop: "14px solid transparent", borderBottom: "14px solid transparent" }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
      {drawAt !== undefined && d > 0 && (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1018, height: 150, borderRadius: 24, transform: `scale(${1.5 - 0.5 * d})`, opacity: Math.min(1, d * 2), background: "linear-gradient(135deg, #fff3c4, #e9b64c 35%, #fff0b8 55%, #c8922c)", boxShadow: `0 0 ${60 + 20 * Math.sin(t * 5)}px rgba(${GOLD},0.75)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.08em", color: "#2a1a05", paddingTop: 12 }}>LUCKY DRAW · 2 TICKETS</span>
        </div>
      )}
      {rows.map((r, i) => <Sfx key={i} at={r.at} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB][i % 3]} vol={0.4} />)}
      {rows.map((r, i) => <Sfx key={`c${i}`} at={r.at + 0.35} src={DSFX.click} vol={0.35} />)}
      {drawAt !== undefined && <Sfx at={drawAt} src={DSFX.hitB} vol={0.5} />}
      {drawAt !== undefined && <Shock at={drawAt + 0.15} x={CX} y={1090} r={800} />}
    </>
  );
};

// ─── which character are you? (dd-char-quiz) ─────────────────────────────
/** Character portraits flip past in a card frame with one steel word per beat, land on a real share card (landAt),
    then that card leans aside and a "?" card swings in next to it (askAt). */
const Faces: React.FC<Site> = ({ at, faces = [], card = "card-antman.png", landAt = at + 2, askAt = at + 3.5, rows = [] }) => {
  const t = useT();
  const STEP = 0.11;
  const idx = Math.floor(Math.max(0, t - at) / STEP);
  const since = (t - at) % STEP;
  const land = expo(seg(t, landAt, landAt + 0.4));
  const ask = io(seg(t, askAt, askAt + 0.55));
  const [fw, fh, fy] = [640, 820, 330];
  const [cw, ch, cy] = [540, 960, 345]; // the share card, 9:16, under the series strip
  return (
    <>
      {t < landAt + 0.15 && (
        <div style={{ position: "absolute", left: CX - fw / 2, top: fy, width: fw, height: fh, borderRadius: 44, overflow: "hidden", border: `4px solid rgba(${G},0.8)`, boxShadow: `0 30px 80px rgba(0,0,0,0.85), 0 0 70px rgba(${G},0.35)`, transform: `rotate(${Math.sin(idx * 2.1) * 1.6}deg) scale(${1.04 - 0.04 * Math.min(1, since / 0.07)})`, background: "#040605" }}>
          {faces.length > 0 && <Img src={T(`faces/${faces[idx % faces.length]}.webp`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%" }} />}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,6,5,0) 55%, rgba(4,6,5,0.85) 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: ddFonts.display, fontSize: 54, letterSpacing: "0.3em", color: `rgba(${G},0.95)` }}>YOU ARE…</div>
        </div>
      )}
      {rows.map((r, i) => {
        const end = i + 1 < rows.length ? rows[i + 1].at : landAt;
        if (t < r.at || t >= end) return null;
        return <SteelTitle key={i} text={r.text} x={CX} y={1250} size={r.size ?? 170} at={r.at} tone="green" color={i === rows.length - 1 ? DD.glow : undefined} />;
      })}
      {t >= landAt && (
        <Img src={T(card)} style={{ position: "absolute", left: CX - cw / 2, top: cy, width: cw, height: ch, borderRadius: 30, zIndex: 3, transformOrigin: "50% 60%", transform: `translateX(${-200 * ask}px) translateY(${Math.sin(t * 1.4) * 5 + 40 * ask}px) rotate(${-7 * ask}deg) scale(${(1.35 - 0.35 * land) * (1 - 0.2 * ask)})`, opacity: Math.min(1, land * 3), boxShadow: `0 34px 90px rgba(0,0,0,0.9), 0 0 ${70 + 20 * Math.sin(t * 4)}px rgba(${G},0.5)`, border: `3px solid rgba(${G},0.7)` }} />
      )}
      {t >= askAt && (
        <div style={{ position: "absolute", left: CX - cw / 2, top: cy, width: cw, height: ch, borderRadius: 30, zIndex: 4, transformOrigin: "50% 60%", transform: `translateX(${150 * ask + (1 - ask) * 900}px) translateY(${Math.sin(t * 1.4 + 1) * 5 + 40}px) rotate(${7 * ask + (1 - ask) * 25}deg) scale(0.8)`, background: `radial-gradient(90% 60% at 50% 35%, rgba(${G},0.35), #06100b 75%)`, border: `3px solid rgba(${G},0.85)`, boxShadow: "0 34px 90px rgba(0,0,0,0.9)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.22em", color: `rgba(${G},0.95)` }}>WHICH CHARACTER</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: ddFonts.display, fontSize: 520, lineHeight: 1, color: DD.glow, textShadow: `0 0 80px rgba(${G},0.8)`, transform: `scale(${1 + 0.04 * Math.sin(t * 5)})` }}>?</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.1em", color: DD.white }}>ARE YOU</div>
        </div>
      )}
      {faces.slice(0, Math.max(0, Math.floor((landAt - at) / STEP / 3))).map((_, i) => <Sfx key={i} at={at + i * STEP * 3} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.22} />)}
      {rows.map((r, i) => <Sfx key={`w${i}`} at={r.at} src={[DSFX.slashA, DSFX.slashB, DSFX.lock][i % 3]} vol={0.3} />)}
      <Flash at={landAt} k={0.5} len={0.25} />
      <Sfx at={landAt} src={DSFX.hitA} vol={0.5} />
      <Shock at={landAt + 0.05} x={CX} y={800} r={900} />
      <Sfx at={askAt} src={DSFX.whooshB} vol={0.3} />
    </>
  );
};

// ─── comment "DOOM" → DM ─────────────────────────────────────────────────
const Cta: React.FC<Site> = ({ at, typeAt = at + 0.5, dmAt = at + 2, followAt, word = "DOOM", dmLine = "Play · rank up · win a ticket" }) => {
  const t = useT();
  const shown = Math.max(0, Math.min(word.length, Math.floor((t - typeAt) / 0.16) + 1));
  const a = expo(seg(t, at, at + 0.4));
  const sent = t >= typeAt + word.length * 0.16 + 0.25;
  const dm = expo(seg(t, dmAt, dmAt + 0.45));
  const dy = followAt !== undefined ? 130 : 0; // room for the Follow row
  const fol = followAt !== undefined ? expo(seg(t, followAt - 0.5, followAt - 0.1)) : 0;
  const followed = followAt !== undefined && t >= followAt;
  const bubble: React.CSSProperties = { position: "absolute", borderRadius: 34, padding: "30px 38px", fontFamily: ddFonts.latin, fontWeight: 700, color: DD.white };
  return (
    <>
      {followAt !== undefined && fol > 0 && (
        <div style={{ position: "absolute", left: 90, top: 362, width: 900, height: 124, opacity: fol, transform: `translateY(${(1 - fol) * -30}px)`, display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 104, height: 104, borderRadius: "50%", overflow: "hidden", border: `3px solid ${DD.glow}`, background: "#000", flex: "none" }}>
            <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1, fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.06em", color: DD.white, paddingTop: 8, whiteSpace: "nowrap" }}>DANISHOFALLTRADES</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.08em", padding: "16px 24px 8px", borderRadius: 16, whiteSpace: "nowrap", flex: "none", color: followed ? DD.void : DD.white, background: followed ? DD.glow : "#c2255c", boxShadow: followed ? `0 0 40px rgba(${G},0.7)` : undefined, transform: `scale(${1 + 0.18 * Math.max(0, 1 - Math.abs(t - followAt - 0.12) / 0.22)})` }}>{followed ? "FOLLOWING ✓" : "FOLLOW"}</div>
        </div>
      )}
      {/* the comment */}
      <div style={{ position: "absolute", left: 90, top: 380 + dy, width: 900, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.2em", color: `rgba(${RGB.steel},0.9)`, marginBottom: 14 }}>YOUR COMMENT</div>
        <div style={{ ...bubble, position: "relative", display: "flex", alignItems: "center", gap: 26, background: "rgba(20,26,22,0.94)", border: `2px solid rgba(${RGB.steel},0.4)` }}>
          <div style={{ width: 96, height: 96, borderRadius: "50%", background: `linear-gradient(135deg, rgba(${RGB.steel},0.8), rgba(${RGB.steel},0.3))`, flex: "none" }} />
          <div style={{ flex: 1, fontFamily: ddFonts.display, fontSize: 150, lineHeight: 1, letterSpacing: "0.1em", color: DD.glow, textShadow: `0 0 34px rgba(${G},0.6)`, paddingTop: 14 }}>
            {word.slice(0, shown)}
            {!sent && <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0.15, color: DD.white }}>|</span>}
          </div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.1em", color: sent ? DD.void : `rgba(${G},0.9)`, background: sent ? DD.glow : "transparent", border: `3px solid ${DD.glow}`, borderRadius: 14, padding: "14px 24px 6px" }}>{sent ? "SENT" : "POST"}</div>
        </div>
      </div>
      {/* the DM that comes back */}
      {dm > 0 && (
        <div style={{ position: "absolute", left: 90, top: 760 + dy - (dy ? 50 : 0), width: 900, opacity: Math.min(1, dm * 2), transform: `translateX(${(1 - dm) * 260}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <div style={{ width: 84, height: 84, borderRadius: "50%", overflow: "hidden", border: `3px solid ${DD.glow}`, background: "#000", flex: "none" }}>
              <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.12em", color: DD.white, paddingTop: 8 }}>DANISHOFALLTRADES · DM</div>
          </div>
          <div style={{ ...bubble, position: "relative", background: `linear-gradient(135deg, rgba(${RGB.green},0.95), rgba(${G},0.55))`, border: `2px solid ${DD.glow}`, boxShadow: `0 0 60px rgba(${G},0.45)` }}>
            <div style={{ fontSize: 54, lineHeight: 1.25 }}>Here's your link.</div>
            <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 20, background: "rgba(4,6,5,0.85)", borderRadius: 22, padding: "22px 26px" }}>
              <Img src={T("card-5.png")} style={{ height: 150, borderRadius: 8, filter: "blur(6px)" }} />
              <div>
                <div style={{ fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.05em", lineHeight: 1, color: DD.white }}>DOOMSDAY COUNTDOWN</div>
                <div style={{ fontSize: 30, fontWeight: 600, color: GOLD_HEX, marginTop: 8 }}>{dmLine}</div>
              </div>
            </div>
          </div>
        </div>
      )}
      {new Array(word.length).fill(0).map((_, i) => <Sfx key={i} at={typeAt + i * 0.16} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA][i % 4]} vol={0.35} />)}
      <Sfx at={typeAt + word.length * 0.16 + 0.25} src={DSFX.click} vol={0.45} />
      {followAt !== undefined && <Sfx at={followAt} src={DSFX.click} vol={0.5} />}
      <Sfx at={dmAt} src={DSFX.whooshB} vol={0.3} />
      <Sfx at={dmAt + 0.3} src={DSFX.spark} vol={0.5} />
    </>
  );
};

/** One piece of the website tour inside ddFull. */
export const SiteBoard: React.FC<Site> = (o) => {
  const t = useT();
  if (t < o.at - 0.05 || (o.until !== undefined && t > o.until + 0.3)) return null;
  const a = eo(seg(t, o.at, o.at + 0.35));
  const out = o.until !== undefined ? 1 - seg(t, o.until, o.until + 0.3) : 1;
  if (o.mode === "words") return <AbsoluteFill style={{ zIndex: 4 }}><Words {...o} /></AbsoluteFill>;
  if (o.mode === "ticket") return <AbsoluteFill style={{ zIndex: 4, opacity: out }}><Ticket {...o} /></AbsoluteFill>;
  if (o.mode === "slots") return <AbsoluteFill style={{ zIndex: 3, opacity: out }}><Slots {...o} /></AbsoluteFill>;
  const M = { phone: Phone, ranks: Ranks, cards: Cards, rules: Rules, cta: Cta, faces: Faces, noluck: NoLuck, board: Board, story: Story, slots: Slots }[o.mode];
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: out }}>
      <Backdrop a={a} t={t - o.at} warm={o.mode === "cards" || o.mode === "rules" || o.mode === "board" || o.mode === "story" || !!o.gold} />
      {/* drawn boards keep a slow push-in so a held line of text is never a dead-still frame */}
      {o.mode === "phone" ? <M {...o} /> : (
        <AbsoluteFill style={{ transform: `scale(${1 + 0.012 * Math.min(t - o.at, 4) + 0.003 * Math.max(0, Math.min(t - o.at - 4, 10))})`, transformOrigin: "50% 40%" }}>
          <M {...o} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
