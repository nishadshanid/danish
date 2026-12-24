import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { DoomCap, eo, expo, Flash, io, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT, toneHex, type Tone } from "../../series/doomsday/tokens";
import { Media } from "./ronaldo";
import { Stamp } from "./doomsdayRecap";
import type { SceneProps } from "./index";
import { Multiverse, type Multi } from "./doomsdayIncursion";
import { ComicCards, WitchBoard, type Witch } from "./doomsdayWitches";
import { OdinBoard, type Odin } from "./doomsdayOdinforce";
import { CapBoard, type Cap } from "./doomsdayCap";
import { DoomBoard, type Doom } from "./doomsdayDoom";
import { TheatreBoard, type Theatre } from "./doomsdayTheatre";
import { PromoBoard, type Promo } from "./doomsdayPromo";
import { SiteBoard, type Site } from "./doomsdaySite";
import { BndBoard, type Bnd } from "./doomsdayBnd";
import { KangBoard, type Kang } from "./doomsdayKang";
import { ReviewBoard, type Review } from "./doomsdayReviewShort";
import { NomadBoard, type Nomad } from "./doomsdayNomadShort";

/* DOOMSDAY COUNTDOWN — full-screen trailer breakdown (dd-trailer-top5, 2026-11-23).
   The user asked for clips at "maximum screen space": every beat fills the whole 1080×1920 frame (cover crop of the
   2.39:1 trailer, cut at full width by cut-clips.py "w": 2560) and pans across it, so the action stays in frame.
   Media keys work like the recap scenes: "trailer-top5/planets" → clip .mp4 + still .jpg.
   Text stays inside the Shorts/Reels safe zones: y 350–1440, nothing within 160 px of the right edge below y 1000. */

const CX = 540;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
const tone = (v: unknown): Tone => (v === "alert" || v === "steel" ? v : "green");
const med = (k: string) => (/\.(jpg|png)$/.test(k) ? { src: `doomsday/${k}` } : { clip: `doomsday/${k}.mp4`, src: `doomsday/${k}.jpg` });
const TINT: Record<string, string> = { gold: "255,190,70", scarlet: "255,36,72", alert: RGB.alert, blue: "90,170,255", green: RGB.glow };

type Ring = { x: number; y: number; r?: number; at: number; until?: number; label?: string; tone?: string };
type Half = { media: string; pos?: number; label?: string; tone?: string };
type Beat = {
  media?: string; at?: number; pos?: number; pan?: [number, number]; zoom?: number; push?: number; y?: number;
  en?: string; ml?: string; hl?: string[]; tone?: string; tint?: string; tintAt?: number;
  stamp?: string; stampAt?: number; stampTone?: string; label?: string; rings?: Ring[]; split?: Half[]; cap?: boolean;
  cards?: { src: string; label?: string }[]; cardTag?: string; // framed comic covers/panels (doomsdayWitches.ComicCards)
  wide?: string; // a 1080×452 widescreen reel shown framed (sharp at 1:1) over a blurred copy of itself; the string is its caption tag
};

/** Widescreen flashback: an older film's scope frame kept 1:1 (no upscale) in a bordered frame, a blurred copy fills the screen. */
const Wide: React.FC<{ media: string; tag: string; len: number; at: number }> = ({ media, tag, len, at }) => {
  const t = useT();
  const m = med(media);
  const p = expo(seg(t, at, at + 0.45));
  const fy = 560, fh = 452;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -60, filter: "blur(34px) brightness(0.42) saturate(1.2)", transform: `scale(${1.05 + 0.04 * Math.min(1, t / Math.max(1, len))})` }}>
        <Media src={m.src} clip={m.clip} pos="50% 50%" clipPos="50% 50%" />
      </div>
      <div style={{ position: "absolute", left: 0, top: fy, width: 1080, height: fh, overflow: "hidden", transform: `scale(${1.06 - 0.06 * p})`, boxShadow: `0 30px 80px rgba(0,0,0,0.8), 0 0 0 3px rgba(${RGB.steel},0.7), 0 0 50px rgba(${RGB.glow},0.25)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.03 * Math.min(1, t / Math.max(1, len))})` }}>
          <Media src={m.src} clip={m.clip} pos="50% 50%" clipPos="50% 50%" />
        </div>
      </div>
      {tag && <Tag text={tag} x={60} y={fy - 70} at={at + 0.2} size={40} tone="steel" fill anchor="left" />}
    </AbsoluteFill>
  );
};

/** One full-bleed clip: cover crop, focus x in % of the source width, optional pan and slow push-in. */
const Bleed: React.FC<{ media: string; pos: number; pan?: [number, number]; zoom: number; push: number; y: number; len: number; w?: number; h?: number }> = ({ media, pos, pan, zoom, push, y, len, w = 1080, h = 1920 }) => {
  const t = useT();
  const m = med(media);
  const x = pan ? lerp(pan[0], pan[1], io(seg(t, 0.1, Math.max(0.6, len - 0.2)))) : pos;
  const p = `${x.toFixed(2)}% ${y}%`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom * (1 + push * Math.min(1, t / Math.max(1, len)))})`, filter: "contrast(1.04) saturate(1.04)" }}>
        <Media src={m.src} clip={m.clip} pos={p} clipPos={p} />
      </div>
    </div>
  );
};

/** Dashed target ring that locks onto a point of the picture. */
const Target: React.FC<Ring & { n?: number }> = ({ x, y, r = 120, at, until, label, tone: tn, n }) => {
  const t = useT();
  if (t < at || (until !== undefined && t > until)) return null;
  const p = expo(seg(t, at, at + 0.45));
  const hex = tn === "scarlet" ? "#FF3B5C" : tn === "gold" ? "#FFC24A" : toneHex(tone(tn));
  const rr = r * (1.9 - 0.9 * p);
  return (
    <div style={{ position: "absolute", left: x - rr, top: y - rr, width: 2 * rr, height: 2 * rr, opacity: Math.min(1, p * 1.6), zIndex: 4 }}>
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 8px ${hex})` }}>
        <circle cx={50} cy={50} r={48} fill="none" stroke={hex} strokeWidth={2.2} strokeDasharray="14 6" transform={`rotate(${t * 40} 50 50)`} />
        <circle cx={50} cy={50} r={40} fill="none" stroke={hex} strokeWidth={0.8} opacity={0.6} />
        {[0, 90, 180, 270].map((a) => <line key={a} x1={50} y1={-4} x2={50} y2={8} stroke={hex} strokeWidth={2.4} transform={`rotate(${a} 50 50)`} />)}
      </svg>
      {(label || n) && (
        <div style={{ position: "absolute", left: "50%", top: 2 * rr + 10, transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.14em", lineHeight: 1, color: DD.void, background: hex, padding: "8px 16px 3px" }}>{label ?? n}</div>
      )}
    </div>
  );
};

/** Big "#5" countdown slam that then parks as a badge top-right. */
const Rank: React.FC<{ n: number; title: string; at: number; len: number; final?: boolean }> = ({ n, title, at, len, final }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.38));
  const k = io(seg(t, at + len - 0.4, at + len));
  const tp = eo(seg(t, at + 0.25, at + 0.7));
  const size = 560;
  const x = lerp(CX, 900, k), y = lerp(700, 412, k), sc = lerp(1, 0.2, k) * (final ? 1.7 - 0.7 * p : 1.5 - 0.5 * p);
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(75% 55% at 50% 45%, rgba(4,6,5,0.55), rgba(4,6,5,0.92))`, opacity: (1 - k) * Math.min(1, p * 2), zIndex: 6 }} />
      <div style={{ position: "absolute", left: x - 500, top: y - size * 0.55, width: 1000, textAlign: "center", zIndex: 7, transform: `scale(${sc})`, opacity: Math.min(1, p * 2), transformOrigin: "50% 55%" }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: size, lineHeight: 1.05, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 ${k > 0.9 ? 30 : 60}px rgba(${final ? RGB.alertGlow : RGB.glow},0.75)) drop-shadow(0 10px 0 rgba(0,0,0,0.6))` }}>
          <span style={{ backgroundImage: `linear-gradient(${final ? DD.alertGlow : DD.glow},${final ? DD.alertGlow : DD.glow})`, WebkitBackgroundClip: "text", backgroundClip: "text" }}>#</span>{n}
        </span>
      </div>
      {k < 1 && (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1060, textAlign: "center", zIndex: 7, opacity: tp * (1 - k), transform: `translateY(${(1 - tp) * 30}px)`, fontFamily: ddFonts.display, fontSize: 104, lineHeight: 1.0, letterSpacing: "0.06em", color: DD.white, textShadow: `0 0 30px rgba(${RGB.glow},0.5), 0 6px 0 rgba(0,0,0,0.6)` }}>{title}</div>
      )}
    </>
  );
};
const Badge: React.FC<{ n: number; final?: boolean }> = ({ n, final }) => (
  <div style={{ position: "absolute", left: 900 - 58, top: 412 - 64, width: 116, textAlign: "center", zIndex: 6, fontFamily: ddFonts.display, fontSize: 112, lineHeight: 1.05, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 30px rgba(${final ? RGB.alertGlow : RGB.glow},0.75)) drop-shadow(0 4px 0 rgba(0,0,0,0.6))` }}>
    <span style={{ backgroundImage: `linear-gradient(${final ? DD.alertGlow : DD.glow},${final ? DD.alertGlow : DD.glow})`, WebkitBackgroundClip: "text", backgroundClip: "text" }}>#</span>{n}
  </div>
);

/** Rising particles (gold for the Odin Force). */
const Sparks: React.FC<{ at: number; color: string; n?: number }> = ({ at, color, n = 44 }) => {
  const t = useT();
  if (t < at) return null;
  const b = expo(seg(t, at, at + 0.6));
  const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  return (
    <AbsoluteFill style={{ zIndex: 3, pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const life = 1.4 + 1.6 * rnd(i, 1);
        const ph = ((t - at + 4 + rnd(i, 2) * life) % life) / life;
        const s = 4 + 9 * rnd(i, 6);
        return <div key={i} style={{ position: "absolute", left: 60 + 960 * rnd(i, 3) + 40 * Math.sin((t + i) * 1.3), top: 1750 - ph * (1300 + 400 * rnd(i, 5)), width: s, height: s, borderRadius: "50%", background: `rgb(${color})`, boxShadow: `0 0 ${s * 3}px ${s}px rgba(${color},0.8)`, opacity: Math.max(0, b * Math.sin(Math.PI * ph)) }} />;
      })}
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 60%, rgba(${color},0.28), rgba(${color},0) 70%)`, opacity: b * (0.8 + 0.2 * Math.sin(t * 9)), mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** Two worlds drifting into each other (what an incursion is), drawn over the dimmed clip. */
const Collide: React.FC<{ at: number; len?: number }> = ({ at, len = 2.4 }) => {
  const t = useT();
  if (t < at) return null;
  const a = eo(seg(t, at, at + 0.5));
  const k = io(seg(t, at + 0.3, at + len));
  const hit = at + len;
  const world = (cx: number, hue: string, lbl: string) => (
    <div style={{ position: "absolute", left: cx - 190, top: 760 - 190, width: 380, height: 380, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, rgba(${hue},0.95), rgba(${hue},0.35) 55%, rgba(4,6,5,0.9) 100%)`, boxShadow: `0 0 80px rgba(${hue},0.6), inset -30px -40px 80px rgba(0,0,0,0.7)`, opacity: a }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.14em", color: DD.white }}>{lbl}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ zIndex: 4, transform: `translate(${shake(t, hit, 16)}px, ${shake(t, hit + 0.02, 12)}px)` }}>
      <AbsoluteFill style={{ background: "rgba(4,6,5,0.6)", opacity: a }} />
      {world(lerp(-80, 370, k), "90,170,255", "EARTH-616")}
      {world(lerp(1160, 710, k), "255,106,92", "ANOTHER EARTH")}
      <Shock at={hit} x={CX} y={760} tone="alert" r={760} />
      <Flash at={hit} k={0.7} tone="alert" />
    </AbsoluteFill>
  );
};

/** Comment prompt: the five moments as tiles, the viewer picks one. */
const Picks: React.FC<{ items: { media: string; n: number; title: string }[]; at: number; commentAt: number }> = ({ items, at, commentAt }) => {
  const t = useT();
  const cp = expo(seg(t, commentAt, commentAt + 0.4));
  const hot = Math.floor(((t - at) * 2.2) % items.length);
  return (
    <AbsoluteFill style={{ zIndex: 4 }}>
      <AbsoluteFill style={{ background: "rgba(4,6,5,0.72)" }} />
      {items.map((it, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const last = i === items.length - 1 && items.length % 2 === 1;
        const w = last ? 820 : 400, h = 200;
        const x = last ? 130 : 130 + col * 420, y = 400 + row * 228;
        const p = expo(seg(t, at + i * 0.12, at + i * 0.12 + 0.45));
        const on = t > at + 0.8 && hot === i && t < commentAt;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${on ? 1.04 : 1})`, border: `3px solid ${on ? DD.glow : `rgba(${RGB.steel},0.5)`}`, boxShadow: on ? `0 0 40px rgba(${RGB.glow},0.6)` : "0 20px 40px rgba(0,0,0,0.6)", overflow: "hidden", background: "#000" }}>
            <Img src={staticFile(`doomsday/${it.media}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: on ? "none" : "brightness(0.6) saturate(0.8)" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 16px 8px", background: "linear-gradient(transparent, rgba(4,6,5,0.95))", display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontFamily: ddFonts.display, fontSize: 64, lineHeight: 1, color: it.n === 1 ? DD.alertGlow : DD.glow }}>#{it.n}</span>
              <span style={{ fontFamily: ddFonts.display, fontSize: 34, lineHeight: 1, letterSpacing: "0.08em", color: DD.white }}>{it.title}</span>
            </div>
          </div>
        );
      })}
      {t >= commentAt && (
        <div style={{ position: "absolute", left: CX - 300, width: 600, top: 1110, textAlign: "center", transform: `scale(${1.5 - 0.5 * cp})`, opacity: Math.min(1, cp * 2) }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.1em", lineHeight: 1, padding: "24px 50px 14px", borderRadius: 24, color: DD.void, background: DD.glow, boxShadow: `0 0 50px rgba(${RGB.glow},0.7)` }}>
            <svg width={64} height={60} viewBox="0 0 64 60" style={{ marginTop: -10 }}><path d="M6 6h52v34H26l-12 12V40H6z" fill={DD.void} /></svg>
            COMMENT
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Movie subtitles for a full-screen dialogue clip (user rule 2026-11-28: dialogue scenes play full screen with
    proper captions). One line at a time, sentence case, white on a soft dark band, speaker name above. Inside the safe zone. */
type Sub = { at: number; until: number; text: string; who?: string };
const Subs: React.FC<{ items: Sub[]; y?: number; film?: string }> = ({ items, y = 1300, film }) => {
  const t = useT();
  const cur = items.find((s) => t >= s.at && t < s.until);
  return (
    <AbsoluteFill style={{ zIndex: 31, pointerEvents: "none" }}>
      {film && <Tag text={film} x={60} y={430} at={0.15} size={36} tone="steel" fill anchor="left" />}
      {cur && (() => {
        const p = eo(seg(t, cur.at, cur.at + 0.12));
        const o = 1 - seg(t, cur.until - 0.1, cur.until);
        return (
          <div style={{ position: "absolute", left: 110, width: 860, top: y, textAlign: "center", opacity: Math.min(p, o) }}>
            {cur.who && <div style={{ fontFamily: ddFonts.display, fontSize: 38, letterSpacing: "0.16em", color: DD.glow, textShadow: "0 2px 10px rgba(0,0,0,0.9)", marginBottom: 8 }}>{cur.who}</div>}
            <span style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 68, lineHeight: 1.28, color: DD.white, background: "rgba(0,0,0,0.55)", padding: "6px 18px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", textShadow: "0 3px 12px rgba(0,0,0,0.95)" }}>{cur.text}</span>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

// ─── the scene ───────────────────────────────────────────────────────────
const DdFull: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const beats = arr<Beat>(props.beats);
  const n = beats.length;
  const at = beats.map((b, i) => (typeof b.at === "number" ? b.at : (i * dur) / Math.max(1, n)));
  let cur = 0;
  at.forEach((a, i) => { if (t >= a) cur = i; });
  const capY = num(props.capY, 1250);
  const rank = props.rank as { n: number; title: string; at: number; len?: number } | undefined;
  const badge = typeof props.badge === "number" ? props.badge : rank && t >= rank.at + (rank.len ?? 2) ? rank.n : undefined;
  const title = props.title as { text: string; at: number; size?: number; y?: number; tone?: string; color?: string; until?: number } | undefined;
  const titleOut = title?.until !== undefined ? 1 - seg(t, title.until, title.until + 0.25) : 1;
  const sound = props.sound as { src: string; at: number; vol?: number } | undefined;
  const picks = props.picks as { items: { media: string; n: number; title: string }[]; at: number; commentAt: number } | undefined;
  const sparks = props.sparks as { at: number; color?: string } | undefined;
  const collide = props.collide as { at: number; len?: number } | undefined;
  const multi = props.multi as (Multi & { until?: number }) | undefined;
  const witch = props.witch as Witch | undefined;
  const odin = props.odin as Odin | undefined;
  const cap = props.cap as Cap | undefined;
  const doom = props.doom as Doom | undefined;
  const bnd = props.bnd as Bnd | undefined;
  const theatre = props.theatre as Theatre | undefined;
  const promo = props.promo as Promo | undefined;
  const kang = props.kang as Kang | undefined;
  const review = props.review as Review | undefined;
  const nomad = props.nomad as Nomad | undefined;
  const sites = (Array.isArray(props.site) ? props.site : props.site ? [props.site] : []) as Site[];
  const subs = props.subs as { items: Sub[]; y?: number; film?: string } | undefined;
  const stampAt = beats.map((b, i) => (b.stamp ? at[i] + (b.stampAt ?? 1.0) : -9));
  const hit = stampAt.find((s) => s > 0 && t >= s && t < s + 0.5) ?? (title && t >= title.at && t < title.at + 0.5 ? title.at : -9);
  const b = beats[cur];
  const tintKey = b?.tint && t >= at[cur] + (b.tintAt ?? 0) ? b.tint : undefined;
  const tintK = tintKey ? eo(seg(t, at[cur] + (b.tintAt ?? 0), at[cur] + (b.tintAt ?? 0) + 0.6)) : 0;
  return (
    <AbsoluteFill style={{ background: DD.void }}>
      <AbsoluteFill style={{ transform: `translate(${shake(t, hit, 14)}px, ${shake(t, hit + 0.02, 10)}px)` }}>
        {beats.map((bt, i) => {
          if (t < at[i] - 0.05) return null;
          if (i < cur - 1 || (i < cur && t > at[cur] + 0.3)) return null;
          const len = (i < n - 1 ? at[i + 1] : dur) - at[i];
          const inK = i === 0 ? 1 : expo(seg(t, at[i], at[i] + 0.3));
          const from = Math.round(at[i] * fps);
          if (bt.split && bt.split.length === 2) {
            const [top, bot] = bt.split;
            const pa = expo(seg(t, at[i], at[i] + 0.5)), pb = expo(seg(t, at[i] + 0.18, at[i] + 0.68));
            return (
              <AbsoluteFill key={i} style={{ zIndex: 1 + i, opacity: inK }}>
                <Sequence from={from} layout="none">
                  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 954, transform: `translateX(${(1 - pa) * -1080}px)`, overflow: "hidden" }}>
                    <Bleed media={top.media} pos={top.pos ?? 50} zoom={1} push={0.02} y={50} len={len} h={954} />
                    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,6,5,0.55) 0%, rgba(4,6,5,0) 35%, rgba(4,6,5,0) 70%, rgba(4,6,5,0.6) 100%)` }} />
                  </div>
                  <div style={{ position: "absolute", left: 0, top: 966, width: 1080, height: 954, transform: `translateX(${(1 - pb) * 1080}px)`, overflow: "hidden" }}>
                    <Bleed media={bot.media} pos={bot.pos ?? 50} zoom={1} push={0.02} y={50} len={len} h={954} />
                    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,6,5,0.5) 0%, rgba(4,6,5,0) 30%, rgba(4,6,5,0.2) 60%, rgba(4,6,5,0.85) 100%)` }} />
                  </div>
                </Sequence>
                <div style={{ position: "absolute", left: 0, right: 0, top: 954, height: 12, background: DD.glow, boxShadow: `0 0 40px ${DD.glow}`, transform: `scaleX(${expo(seg(t, at[i] + 0.4, at[i] + 0.8))})` }} />
                {top.label && <Tag text={top.label} x={60} y={880} at={at[i] + 0.5} size={58} tone={tone(top.tone)} fill anchor="left" />}
                {bot.label && <Tag text={bot.label} x={60} y={1046} at={at[i] + 0.65} size={58} tone={tone(bot.tone)} fill anchor="left" />}
                {(() => {
                  const vp = expo(seg(t, at[i] + 0.7, at[i] + 1.05));
                  return t >= at[i] + 0.7 ? <div style={{ position: "absolute", left: 760, top: 960 - 90, width: 180, height: 180, borderRadius: "50%", background: DD.void, border: `6px solid ${DD.glow}`, boxShadow: `0 0 40px rgba(${RGB.glow},0.7)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1.8 - 0.8 * vp}) rotate(${(1 - vp) * -30}deg)`, opacity: vp, fontFamily: ddFonts.display, fontSize: 96, color: DD.white, paddingTop: 10 }}>VS</div> : null;
                })()}
              </AbsoluteFill>
            );
          }
          if (bt.cards) {
            return (
              <AbsoluteFill key={i} style={{ zIndex: 1 + i, opacity: inK }}>
                <Sequence from={from} layout="none"><ComicCards items={bt.cards} at={0} len={len} tag={bt.cardTag} /></Sequence>
              </AbsoluteFill>
            );
          }
          if (!bt.media) return null;
          if (bt.wide !== undefined) {
            return (
              <AbsoluteFill key={i} style={{ zIndex: 1 + i, opacity: inK }}>
                <Sequence from={from} layout="none"><Wide media={bt.media} tag={bt.wide} len={len} at={0} /></Sequence>
              </AbsoluteFill>
            );
          }
          return (
            <AbsoluteFill key={i} style={{ zIndex: 1 + i, opacity: inK, transform: i === 0 ? undefined : `scale(${1.08 - 0.08 * inK})` }}>
              <Sequence from={from} layout="none">
                <Bleed media={bt.media} pos={bt.pos ?? 50} pan={bt.pan} zoom={bt.zoom ?? 1} push={bt.push ?? 0.03} y={bt.y ?? 50} len={len} />
              </Sequence>
            </AbsoluteFill>
          );
        })}
        {/* grade: tint, vignette, darker top (series strip) and bottom (captions) */}
        {tintKey && <AbsoluteFill style={{ zIndex: 20, background: `rgba(${TINT[tintKey] ?? TINT.green},0.55)`, mixBlendMode: "color", opacity: tintK * 0.7 }} />}
        {tintKey && <AbsoluteFill style={{ zIndex: 20, background: `radial-gradient(60% 45% at 50% 45%, rgba(${TINT[tintKey] ?? TINT.green},0.35), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen", opacity: tintK * (0.8 + 0.2 * Math.sin(t * 6)) }} />}
        <AbsoluteFill style={{ zIndex: 21, pointerEvents: "none", background: subs ? "linear-gradient(180deg, rgba(4,6,5,0.6) 0%, rgba(4,6,5,0) 18%, rgba(4,6,5,0) 62%, rgba(4,6,5,0.45) 80%, rgba(4,6,5,0.7) 100%)" : "linear-gradient(180deg, rgba(4,6,5,0.78) 0%, rgba(4,6,5,0) 22%, rgba(4,6,5,0) 52%, rgba(4,6,5,0.55) 64%, rgba(4,6,5,0.92) 82%, rgba(4,6,5,0.98) 100%)" }} />
        <AbsoluteFill style={{ zIndex: 21, pointerEvents: "none", boxShadow: "inset 0 0 220px rgba(0,0,0,0.75)" }} />
        <AbsoluteFill style={{ zIndex: 21, pointerEvents: "none", border: `2px solid rgba(${RGB.glow},0.35)`, margin: 22 }} />
        <AbsoluteFill style={{ zIndex: 22 }}>
          {beats.map((bt, i) => (bt.rings ?? []).map((r, j) => (i === cur ? <Target key={`${i}-${j}`} {...r} at={at[i] + r.at} until={r.until !== undefined ? at[i] + r.until : undefined} /> : null)))}
          {sparks && <Sparks at={sparks.at} color={TINT[sparks.color ?? "gold"] ?? TINT.gold} />}
          {collide && <Collide at={collide.at} len={collide.len} />}
          {multi && <Multiverse {...multi} />}
          {witch && <WitchBoard {...witch} />}
          {odin && <OdinBoard {...odin} />}
          {cap && <CapBoard {...cap} />}
          {doom && <DoomBoard {...doom} />}
          {bnd && <BndBoard {...bnd} />}
          {theatre && <TheatreBoard {...theatre} />}
          {promo && <PromoBoard {...promo} />}
          {kang && <KangBoard {...kang} />}
          {review && <ReviewBoard {...review} />}
          {nomad && <NomadBoard {...nomad} />}
          {sites.map((st, i) => <SiteBoard key={`site${i}`} {...st} />)}
          {beats.map((bt, i) => (bt.label && i === cur ? <Tag key={i} text={bt.label} x={60} y={380} at={at[i] + 0.25} size={38} tone={tone(bt.tone)} anchor="left" /> : null))}
          {beats.map((bt, i) => (bt.stamp ? <Stamp key={i} text={bt.stamp} at={stampAt[i]} y={num(props.stampY, 860)} size={num(props.stampSize, 110)} tone={bt.stampTone === "green" ? "green" : "alert"} /> : null))}
          {title && titleOut > 0 && <div style={{ position: "absolute", inset: 0, opacity: titleOut }}><SteelTitle text={title.text} x={CX} y={title.y ?? 760} size={title.size ?? 170} at={title.at} tone={tone(title.tone)} color={title.color} /></div>}
          {title && <Shock at={title.at} x={CX} y={(title.y ?? 760) + (title.size ?? 170) / 2} tone={tone(title.tone)} />}
          {badge !== undefined && !(rank && t < rank.at + (rank.len ?? 2)) && <Badge n={badge} final={badge === 1} />}
          {rank && <Rank n={rank.n} title={rank.title} at={rank.at} len={rank.len ?? 2} final={rank.n === 1} />}
          {picks && <Picks {...picks} />}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* captions sit outside the shake */}
      <AbsoluteFill style={{ zIndex: 30 }}>
        {beats.map((bt, i) => (bt.en || bt.ml ? <DoomCap key={i} x={CX} w={880} en={bt.en ?? ""} ml={bt.ml} hl={bt.hl ?? []} tone={tone(bt.tone)} y={capY} at={at[i] + (i === 0 ? num(props.capAt, 0.3) : 0.2)} until={i < n - 1 && beats.slice(i + 1).some((x) => x.en || x.ml) ? at[beats.findIndex((x, k) => k > i && (x.en || x.ml))] - 0.15 : undefined} size={num(props.capSize, 54)} /> : null))}
      </AbsoluteFill>
      {subs && <Subs {...subs} />}
      {beats.map((bt, i) => (i > 0 ? <Flash key={`f${i}`} at={at[i]} k={0.35} len={0.2} tone={tone(bt.tone)} /> : null))}
      {beats.map((bt, i) => (i > 0 && props.quiet !== true ? <Sfx key={`w${i}`} at={at[i] - 0.05} src={[DSFX.whooshC, DSFX.whooshA, DSFX.whooshD, DSFX.whooshB][i % 4]} vol={0.22} /> : null))}
      {beats.map((bt, i) => (bt.stamp ? <Sfx key={`s${i}`} at={stampAt[i] - 0.02} src={i % 2 ? DSFX.stingA : DSFX.stingB} vol={0.5} /> : null))}
      {beats.map((bt, i) => (bt.rings ?? []).map((r, j) => <Sfx key={`r${i}-${j}`} at={at[i] + r.at} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB][j % 3]} vol={0.3} />))}
      {sound && (
        <Sequence from={Math.round(sound.at * fps)} layout="none">
          <Audio src={staticFile(sound.src)} volume={sound.vol ?? 1} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

export const DOOMSDAY_TRAILER_SCENES = { ddFull: DdFull };
