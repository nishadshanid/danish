import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { eo, expo, seg, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, RGB } from "../../series/doomsday/tokens";

/* Promo Short for the long "Avengers: Doomsday — The Ultimate Guide" video (dd-ultimate-promo, 2026-12-15).
   Drawn pieces ddFull shows through the prop `promo` (all times shot-relative):
     viewers  : three viewer cards pop (aAt / bAt / cAt): never watched · watched some · watched it all;
                at dAt they fold away and the real thumbnail lands ("ONE VIDEO FOR EVERYONE")
     player   : a YouTube-style player playing real excerpts of the long video (clips[].media at clips[].at, ts = where
                that excerpt sits in the long video); progress bar with the 26 chapter ticks.
                ticksAt = ticks pop one by one; listAt = the chapter list scrolls under the player;
                hl = { i, at } lights one chapter (chip under the player, its tick glows, the head jumps there);
                paths = { at } the three chapters (2:37 / 19:37 / 35:58) light up one after another
     ytcard   : the video card on YouTube (thumbnail, 42:17, title, channel); tapAt = a finger taps play
     igProfile: the channel's Instagram profile header; aAt = an arrow points at the link in the bio
     commentDM: a comment box types "Marvel" (aAt), posts it (bAt), a DM with the video link arrives (cAt)
     logo     : (clear, over footage) the official Avengers: Doomsday logo slams in at aAt
   Board area: y 400–1160, text right edge ≤ 920 (safe zones). */

const W = 960, X0 = 60;
const G = RGB.glow;
const YT_RED = "255,51,51";
const TOTAL = 2537.5;
export const CHAPTERS: [number, string][] = [
  [0, "Intro"], [59, "The three universes"], [157, "The X-Men years (2000-2017)"], [454, "The MCU (2008-2018)"], [662, "The Avengers (2012)"],
  [764, "The six Infinity Stones"], [856, "Infinity War (2018)"], [979, "Characters we skipped"], [1057, "Endgame: the time heist"],
  [1177, "Part 3: the Multiverse Saga"], [1230, "Sam, Bucky and Black Widow"], [1264, "Loki and the TVA"], [1388, "Shang-Chi and the Ten Rings"],
  [1412, "No Way Home"], [1453, "Multiverse of Madness"], [1559, "Wakanda Forever"], [1617, "Quantumania and The Marvels"], [1695, "Deadpool & Wolverine"],
  [1792, "Thunderbolts* and the New Avengers"], [1923, "Fantastic Four: Earth-828"], [2019, "VisionQuest, Endgame encore, Brand New Day"],
  [2158, "Part 4: three worlds, one Doomsday"], [2252, "Who is Doctor Doom?"], [2318, "The teams"], [2436, "The big questions"], [2507, "Outro"],
];
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const ml = (s: string, size: number, color: string = DD.steel, extra: React.CSSProperties = {}) => <div style={{ fontFamily: ddFonts.ml, fontSize: size, color, lineHeight: 1.2, ...extra }}>{s}</div>;

export type Promo = {
  mode: "viewers" | "player" | "ytcard" | "igProfile" | "commentDM" | "logo";
  at?: number; until?: number; clear?: boolean;
  aAt?: number; bAt?: number; cAt?: number; dAt?: number; tapAt?: number;
  clips?: { media: string; at: number; ts: number }[];
  ticksAt?: number; listAt?: number; hl?: { i: number; at: number; label?: string }; paths?: { at: number };
  dim?: boolean;
};

const Void: React.FC<{ a: number }> = ({ a }) => (
  <AbsoluteFill style={{ background: `radial-gradient(85% 55% at 50% 42%, rgba(${G},0.16), rgba(4,6,5,0.98) 72%)`, opacity: a }} />
);

// ─── viewers ─────────────────────────────────────────────────────────────
const VIEW = [
  { en: "NEVER WATCHED", ml: "ഒന്നും കണ്ടിട്ടില്ല", pct: 0, c: "90,170,255" },
  { en: "WATCHED SOME", ml: "കുറച്ച് കണ്ടു", pct: 0.45, c: "255,196,90" },
  { en: "WATCHED IT ALL", ml: "എല്ലാം കണ്ടു", pct: 1, c: G },
];
const Viewers: React.FC<Promo> = ({ aAt = 0.3, bAt = 1, cAt = 1.7, dAt = 99 }) => {
  const t = useT();
  const fold = io2(seg(t, dAt, dAt + 0.45));
  const th = expo(seg(t, dAt + 0.25, dAt + 0.8));
  return (
    <AbsoluteFill>
      <Void a={1} />
      {VIEW.map((v, i) => {
        const at = [aAt, bAt, cAt][i];
        const p = expo(seg(t, at, at + 0.45));
        if (p <= 0 || fold >= 1) return null;
        const y = 430 + i * 235;
        const ring = eo(seg(t, at + 0.15, at + 0.9)) * v.pct;
        const r = 62, C = 2 * Math.PI * r;
        return (
          <div key={i} style={{ position: "absolute", left: 90, top: y + (1 - p) * 60 + fold * (700 - y), width: 900, height: 200, opacity: Math.min(1, p * 1.6) * (1 - fold), transform: `scale(${(0.9 + 0.1 * p) * (1 - 0.5 * fold)})`,
            background: "linear-gradient(90deg, rgba(10,16,13,0.96), rgba(7,11,9,0.9))", border: `3px solid rgba(${v.c},0.85)`, borderRadius: 26, boxShadow: `0 0 40px rgba(${v.c},0.35), 0 20px 50px rgba(0,0,0,0.6)` }}>
            <svg width={170} height={170} style={{ position: "absolute", left: 24, top: 15 }}>
              <circle cx={85} cy={85} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={16} fill="none" />
              <circle cx={85} cy={85} r={r} stroke={`rgb(${v.c})`} strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={`${C * ring} ${C}`} transform="rotate(-90 85 85)" style={{ filter: `drop-shadow(0 0 8px rgb(${v.c}))` }} />
              <text x={85} y={102} textAnchor="middle" fontFamily="Bebas Neue" fontSize={50} fill={DD.white}>{Math.round(ring * 100)}%</text>
            </svg>
            <div style={{ position: "absolute", left: 220, top: 34 }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: 84, lineHeight: 1, letterSpacing: "0.05em", color: DD.white, textShadow: `0 0 20px rgba(${v.c},0.6)` }}>{v.en}</div>
              {ml(v.ml, 46, `rgb(${v.c})`, { marginTop: 4 })}
            </div>
            {t > at + 0.7 && <div style={{ position: "absolute", right: 30, top: 58, width: 84, height: 84, borderRadius: "50%", background: `rgb(${G})`, color: DD.void, fontSize: 58, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.latin, transform: `scale(${expo(seg(t, at + 0.7, at + 1.0))})`, boxShadow: `0 0 26px rgba(${G},0.8)` }}>✓</div>}
          </div>
        );
      })}
      {th > 0 && (
        <div style={{ position: "absolute", left: X0, top: 470, width: W, height: W * 9 / 16, transform: `scale(${1.25 - 0.25 * th}) rotate(${(1 - th) * -4}deg)`, opacity: th, borderRadius: 22, overflow: "hidden", boxShadow: `0 0 0 4px rgba(${G},0.9), 0 0 80px rgba(${G},0.5), 0 40px 80px rgba(0,0,0,0.8)` }}>
          <Img src={staticFile("doomsday/ultimate-promo/thumb.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
      )}
      {th > 0 && <div style={{ position: "absolute", left: 90, width: 900, top: 1040, textAlign: "center", opacity: th, transform: `translateY(${(1 - th) * 30}px)` }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.06em", color: DD.void, background: DD.glow, padding: "10px 28px 2px", boxShadow: `0 0 50px rgba(${G},0.6)` }}>ONE VIDEO FOR EVERYONE</span>
      </div>}
    </AbsoluteFill>
  );
};
const io2 = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

// ─── player ──────────────────────────────────────────────────────────────
const PY = 430, PH = W * 9 / 16, BAR = PY + PH - 34;
const Player: React.FC<Promo> = ({ at = 0, clips = [], ticksAt, listAt, hl, paths, dim }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const p = expo(seg(t, at, at + 0.45));
  let ci = 0;
  clips.forEach((c, i) => { if (t >= c.at) ci = i; });
  const cur = clips[ci];
  let ts = cur ? cur.ts + Math.max(0, t - cur.at) : 0;
  if (hl && t >= hl.at) ts = CHAPTERS[hl.i][0] + (t - hl.at) * 2;
  const pathIdx = [2, 9, 21];
  const hlK = hl ? expo(seg(t, hl.at, hl.at + 0.4)) : 0;
  return (
    <AbsoluteFill>
      <Void a={1} />
      <div style={{ position: "absolute", left: X0, top: PY, width: W, height: PH, borderRadius: 18, overflow: "hidden", background: "#000", transform: `scale(${1.12 - 0.12 * p})`, opacity: Math.min(1, p * 2),
        boxShadow: `0 0 0 3px rgba(${RGB.steel},0.55), 0 0 70px rgba(${G},0.25), 0 40px 90px rgba(0,0,0,0.85)` }}>
        {clips.map((c, i) => {
          const end = i + 1 < clips.length ? clips[i + 1].at : 99;
          if (t < c.at - 0.05 || t > end + 0.05) return null;
          return (
            <Sequence key={i} from={Math.round(c.at * fps)} layout="none">
              <AbsoluteFill style={{ opacity: expo(seg(t, c.at, c.at + 0.12)) }}>
                <OffthreadVideo src={staticFile(`doomsday/${c.media}.mp4`)} muted startFrom={Math.round(0.4 * fps)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: dim ? "brightness(0.45)" : undefined }} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
        {/* player chrome */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 72%, rgba(0,0,0,0.85) 100%)" }} />
        <div style={{ position: "absolute", left: 22, right: 22, top: PH - 34, height: 8, background: "rgba(255,255,255,0.28)", borderRadius: 4 }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(ts / TOTAL) * 100}%`, background: `rgb(${YT_RED})`, borderRadius: 4 }} />
          {CHAPTERS.slice(1).map(([s], i) => {
            const k = ticksAt !== undefined ? expo(seg(t, ticksAt + i * 0.05, ticksAt + i * 0.05 + 0.2)) : 1;
            return <div key={i} style={{ position: "absolute", left: `${(s / TOTAL) * 100}%`, top: -3, width: 4, height: 14, background: "#000", opacity: k }} />;
          })}
          <div style={{ position: "absolute", left: `calc(${(ts / TOTAL) * 100}% - 11px)`, top: -7, width: 22, height: 22, borderRadius: "50%", background: `rgb(${YT_RED})` }} />
        </div>
        <div style={{ position: "absolute", left: 26, top: PH - 22, fontFamily: ddFonts.latin, fontSize: 22, fontWeight: 700, color: "#fff" }}>{mmss(ts)} / 42:17</div>
      </div>
      {/* chapter ticks glow (on the outside bar position) */}
      {(hl || paths) && (() => {
        const lit = paths ? pathIdx.filter((_, j) => t >= paths.at + j * 0.45) : hl && t >= hl.at ? [hl.i] : [];
        return lit.map((ix) => {
          const x = X0 + 22 + ((W - 44) * CHAPTERS[ix][0]) / TOTAL;
          return <div key={ix} style={{ position: "absolute", left: x - 16, top: BAR - 14, width: 32, height: 32, borderRadius: "50%", border: `4px solid ${DD.glow}`, boxShadow: `0 0 26px ${DD.glow}`, transform: `scale(${1 + 0.15 * Math.sin(t * 8)})` }} />;
        });
      })()}
      {/* the chapter list scrolling under the player */}
      {listAt !== undefined && t >= listAt && !hl && (
        <div style={{ position: "absolute", left: X0 + 20, width: W - 40, top: PY + PH + 40, height: 240, overflow: "hidden", opacity: expo(seg(t, listAt, listAt + 0.3)), maskImage: "linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)", WebkitMaskImage: "linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)" }}>
          <div style={{ transform: `translateY(${-Math.min(1, (t - listAt) / 4.2) * (CHAPTERS.length * 62 - 240)}px)` }}>
            {CHAPTERS.map(([s, name], i) => (
              <div key={i} style={{ height: 62, display: "flex", alignItems: "center", gap: 22, fontFamily: ddFonts.latin, fontSize: 36, color: DD.white }}>
                <span style={{ color: "#5AA9FF", fontWeight: 700, width: 110 }}>{mmss(s)}</span><span>{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* the highlighted chapter */}
      {hl && hlK > 0 && (
        <div style={{ position: "absolute", left: 90, width: 900, top: PY + PH + 50, textAlign: "center", opacity: hlK, transform: `scale(${1.3 - 0.3 * hlK})` }}>
          {hl.label && <div style={{ fontFamily: ddFonts.display, fontSize: 64, letterSpacing: "0.08em", color: DD.white, textShadow: `0 0 20px rgba(${G},0.7)`, marginBottom: 10 }}>{hl.label}</div>}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "12px 30px", borderRadius: 16, background: "rgba(7,11,9,0.95)", border: `4px solid ${DD.glow}`, boxShadow: `0 0 40px rgba(${G},0.55)` }}>
            <span style={{ fontFamily: ddFonts.display, fontSize: 76, color: "#5AA9FF", lineHeight: 1, paddingTop: 6, whiteSpace: "nowrap" }}>▶ {mmss(CHAPTERS[hl.i][0])}</span>
            <span style={{ fontFamily: ddFonts.display, fontSize: CHAPTERS[hl.i][1].length > 26 ? 50 : 60, color: DD.white, lineHeight: 1, paddingTop: 6, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>{CHAPTERS[hl.i][1].replace(/^Part \d: /, "").toUpperCase()}</span>
          </span>
        </div>
      )}
      {paths && t >= paths.at && (
        <div style={{ position: "absolute", left: 90, width: 900, top: PY + PH + 50, display: "flex", justifyContent: "center", gap: 26 }}>
          {pathIdx.map((ix, j) => {
            const k = expo(seg(t, paths.at + j * 0.45, paths.at + j * 0.45 + 0.35));
            return <span key={ix} style={{ opacity: k, transform: `translateY(${(1 - k) * 40}px)`, fontFamily: ddFonts.display, fontSize: 72, color: DD.white, padding: "10px 26px 2px", borderRadius: 14, border: `4px solid ${DD.glow}`, background: "rgba(7,11,9,0.95)", boxShadow: `0 0 30px rgba(${G},0.5)` }}>▶ {mmss(CHAPTERS[ix][0])}</span>;
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ─── YouTube video card ──────────────────────────────────────────────────
const Finger: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const t = useT();
  const k = eo(seg(t, at - 0.45, at));
  if (t < at - 0.45) return null;
  const press = t >= at && t < at + 0.18;
  const ring = seg(t, at, at + 0.5);
  return (
    <>
      {t >= at && <div style={{ position: "absolute", left: x - 70 * (0.4 + ring), top: y - 70 * (0.4 + ring), width: 140 * (0.4 + ring), height: 140 * (0.4 + ring), borderRadius: "50%", border: "5px solid #fff", opacity: 1 - ring }} />}
      <div style={{ position: "absolute", left: x - 10 + (1 - k) * 220, top: y - 10 + (1 - k) * 260, fontSize: 120, transform: `scale(${press ? 0.88 : 1})`, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.7))" }}>👆</div>
    </>
  );
};

const YtCard: React.FC<Promo> = ({ at = 0, tapAt }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.5));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0F0F0F" }} />
      <div style={{ position: "absolute", left: 60, top: 330, display: "flex", alignItems: "center", gap: 14, opacity: p }}>
        <div style={{ width: 70, height: 50, borderRadius: 14, background: `rgb(${YT_RED})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderLeft: "22px solid #fff", borderTop: "14px solid transparent", borderBottom: "14px solid transparent", marginLeft: 6 }} />
        </div>
        <span style={{ fontFamily: ddFonts.latin, fontWeight: 800, fontSize: 46, color: "#fff", letterSpacing: "-0.02em" }}>YouTube</span>
      </div>
      <div style={{ position: "absolute", left: X0, top: 430 + (1 - p) * 80, width: W, opacity: p }}>
        <div style={{ position: "relative", width: W, height: PH, borderRadius: 22, overflow: "hidden", boxShadow: `0 0 0 3px rgba(255,255,255,0.12), 0 0 70px rgba(${G},0.3)` }}>
          <Img src={staticFile("doomsday/ultimate-promo/thumb.jpg")} style={{ width: "100%", height: "100%" }} />
          <div style={{ position: "absolute", right: 16, bottom: 14, padding: "4px 12px", borderRadius: 8, background: "rgba(0,0,0,0.85)", fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 30, color: "#fff" }}>42:17</div>
          {tapAt !== undefined && t >= tapAt && <AbsoluteFill style={{ background: "rgba(0,0,0,0.25)" }} />}
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 26 }}>
          <Img src={staticFile("brand/logo.png")} style={{ width: 96, height: 96, borderRadius: "50%", background: "#fff", objectFit: "cover" }} />
          <div style={{ width: 760 }}>
            <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: "#fff" }}>Avengers: Doomsday Explained in Malayalam | Everything You Need to Know</div>
            <div style={{ fontFamily: ddFonts.latin, fontSize: 32, color: "#AAAAAA", marginTop: 8 }}>Danish of All Trades · New</div>
          </div>
        </div>
      </div>
      {tapAt !== undefined && <Finger x={X0 + W / 2} y={430 + PH / 2} at={tapAt} />}
    </AbsoluteFill>
  );
};

// ─── Instagram profile ───────────────────────────────────────────────────
const IgProfile: React.FC<Promo> = ({ at = 0, aAt }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.5));
  const a = aAt !== undefined ? expo(seg(t, aAt, aAt + 0.4)) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000" }} />
      <div style={{ position: "absolute", left: 70, top: 400 + (1 - p) * 60, width: 900, opacity: p, fontFamily: ddFonts.latin, color: "#F5F5F5" }}>
        <div style={{ fontWeight: 800, fontSize: 46, marginBottom: 34 }}>danishofalltrades</div>
        <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
          <div style={{ width: 210, height: 210, borderRadius: "50%", padding: 8, background: "linear-gradient(45deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5)" }}>
            <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#fff", objectFit: "cover", border: "6px solid #000" }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 44 }}>Danish of All Trades</div>
            <div style={{ fontSize: 32, color: "#A8A8A8", marginTop: 6 }}>Malayalam · Marvel · Doomsday</div>
          </div>
        </div>
        <div style={{ marginTop: 40, fontSize: 36, lineHeight: 1.45 }}>
          <div>Avengers: Doomsday Ultimate Guide 🔥</div>
          <div>Full video on YouTube 👇</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 8, padding: a ? "6px 16px" : 0, borderRadius: 12, color: "#E0F1FF", fontWeight: 700, background: a ? `rgba(${G},${0.22 * a})` : undefined, boxShadow: a ? `0 0 0 ${4 * a}px ${DD.glow}, 0 0 ${40 * a}px rgba(${G},0.6)` : undefined, transform: `scale(${1 + 0.06 * a})`, transformOrigin: "left center" }}>
            🔗 YouTube · Danish of All Trades
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 44 }}>
          <div style={{ flex: 1, height: 74, borderRadius: 14, background: "#0095F6", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 34 }}>Follow</div>
          <div style={{ flex: 1, height: 74, borderRadius: 14, background: "#262626", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 34 }}>Message</div>
        </div>
      </div>
      {aAt !== undefined && a > 0 && (
        <div style={{ position: "absolute", left: 640, top: 900 + 10 * Math.sin(t * 9), fontSize: 120, opacity: a, transform: `translateX(${(1 - a) * 120}px) rotate(-20deg)`, filter: "drop-shadow(0 0 16px rgba(73,209,139,0.8))" }}>👈</div>
      )}
    </AbsoluteFill>
  );
};

// ─── comment "Marvel" → DM ───────────────────────────────────────────────
const CommentDM: React.FC<Promo> = ({ at = 0, aAt = 0.5, bAt = 1.5, cAt = 2.5 }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.45));
  const word = "Marvel";
  const typed = word.slice(0, Math.max(0, Math.min(word.length, Math.floor((t - aAt) / 0.08) + 1)));
  const posted = expo(seg(t, bAt, bAt + 0.35));
  const dm = expo(seg(t, cAt, cAt + 0.45));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000" }} />
      <div style={{ position: "absolute", left: 70, top: 410, width: 900, opacity: p, fontFamily: ddFonts.latin, color: "#F5F5F5" }}>
        <div style={{ fontWeight: 700, fontSize: 38, textAlign: "center", paddingBottom: 18, borderBottom: "2px solid #262626" }}>Comments</div>
        {posted > 0 && (
          <div style={{ display: "flex", gap: 22, marginTop: 30, opacity: posted, transform: `translateY(${(1 - posted) * 30}px)` }}>
            <div style={{ width: 78, height: 78, borderRadius: "50%", background: "linear-gradient(135deg,#3A4A42,#1D2722)" }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 28, color: "#A8A8A8" }}>you · now</div>
              <div style={{ fontSize: 50, fontWeight: 800, color: "#fff" }}>Marvel 🔥</div>
            </div>
            <div style={{ fontSize: 44, color: "#ED4956", transform: `scale(${1 + 0.3 * Math.max(0, 1 - Math.abs(t - bAt - 0.6) * 4)})` }}>♥</div>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 30, padding: "14px 22px", borderRadius: 40, border: "2px solid #363636", opacity: posted > 0.5 ? 0.4 : 1 }}>
          <span style={{ fontSize: 40, flex: 1, color: t >= aAt && posted < 0.5 ? "#fff" : "#8E8E8E" }}>{t >= aAt && posted < 0.5 ? typed : "Add a comment…"}{t >= aAt && posted < 0.5 && Math.floor(t * 3) % 2 === 0 ? "|" : ""}</span>
          <span style={{ fontSize: 34, fontWeight: 700, color: "#0095F6" }}>Post</span>
        </div>
      </div>
      {dm > 0 && (
        <div style={{ position: "absolute", left: 90, top: 780 + (1 - dm) * 120, width: 880, opacity: dm, fontFamily: ddFonts.latin, transform: `scale(${0.9 + 0.1 * dm})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <Img src={staticFile("brand/logo.png")} style={{ width: 64, height: 64, borderRadius: "50%", background: "#fff", objectFit: "cover" }} />
            <span style={{ fontSize: 32, fontWeight: 700, color: "#fff" }}>danishofalltrades</span>
            <span style={{ fontSize: 26, color: "#A8A8A8" }}>· DM</span>
          </div>
          <div style={{ background: "#262626", borderRadius: 30, padding: 18, width: 700 }}>
            <div style={{ fontSize: 34, color: "#fff", marginBottom: 14 }}>Here's your link! 🔗</div>
            <div style={{ display: "flex", gap: 16, alignItems: "center", background: "#121212", borderRadius: 18, overflow: "hidden" }}>
              <Img src={staticFile("doomsday/ultimate-promo/thumb.jpg")} style={{ width: 260, height: 146 }} />
              <div style={{ fontSize: 28, color: "#fff", fontWeight: 700, lineHeight: 1.25, paddingRight: 14 }}>Avengers: Doomsday<br /><span style={{ color: "#A8A8A8", fontWeight: 400 }}>youtube.com</span></div>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ─── logo slam (over footage) ────────────────────────────────────────────
const Logo: React.FC<Promo> = ({ aAt = 0 }) => {
  const t = useT();
  const k = expo(seg(t, aAt, aAt + 0.35));
  if (k <= 0) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(60% 30% at 50% 50%, rgba(4,6,5,0.65), rgba(4,6,5,0) 80%)", opacity: k }} />
      <Img src={staticFile("doomsday/src/doomsday/l0.png")} style={{ position: "absolute", left: 110, width: 860, top: 960 - 860 / 2.51 / 2 - 140, transform: `scale(${1.5 - 0.5 * k})`, opacity: Math.min(1, k * 1.5), filter: `drop-shadow(0 0 ${30 + 30 * (1 - k)}px rgba(${G},0.6)) drop-shadow(0 10px 30px rgba(0,0,0,0.9))` }} />
    </AbsoluteFill>
  );
};

export const PromoBoard: React.FC<Promo> = (pr) => {
  const t = useT();
  if (pr.at !== undefined && t < pr.at - 0.05 && pr.mode !== "logo") return null;
  const out = pr.until !== undefined ? 1 - seg(t, pr.until, pr.until + 0.3) : 1;
  if (out <= 0) return null;
  const M = { viewers: Viewers, player: Player, ytcard: YtCard, igProfile: IgProfile, commentDM: CommentDM, logo: Logo }[pr.mode];
  return <AbsoluteFill style={{ opacity: out }}><M {...pr} /></AbsoluteFill>;
};
