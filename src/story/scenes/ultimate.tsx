import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { eo, expo, Flash, FlipCounter, io, lerp, seg, Sfx, Shock, SteelTitle, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT } from "../../series/doomsday/tokens";
import type { SceneProps } from "./index";

/* AVENGERS DOOMSDAY ULTIMATE — the user's own long YouTube explainer (1920×1080, 2026-12-15).
   The user asked for: movie scenes FULL SIZE (full-bleed, no frame, no box, no series badge) mixed with clear 2D
   animations wherever a concept needs explaining (multiverse, timelines, the stones, the snap).
   One small English subtitle line at the bottom; a name tag the first time a character appears.
   SFX are light and varied; at most one deep hit (the snap). */

const W = 1920, H = 1080, CX = 960;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
const isImg = (k: string) => /\.(jpg|png)$/.test(k);
const clipOf = (k: string) => (isImg(k) ? undefined : `doomsday/${k}.mp4`);
const stillOf = (k: string) => (isImg(k) ? `doomsday/${k}` : `doomsday/${k}.jpg`);
const WHOOSH = [DSFX.whooshC, DSFX.whooshA, DSFX.whooshD, DSFX.whooshB];
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export const STONES: Record<string, { name: string; rgb: string }> = {
  mind: { name: "MIND", rgb: "255,214,64" },
  space: { name: "SPACE", rgb: "70,150,255" },
  time: { name: "TIME", rgb: "60,230,120" },
  reality: { name: "REALITY", rgb: "255,50,60" },
  power: { name: "POWER", rgb: "176,90,255" },
  soul: { name: "SOUL", rgb: "255,150,40" },
};
const STONE_ORDER = ["mind", "space", "time", "reality", "power", "soul"];

// ─── shared pieces ───────────────────────────────────────────────────────
/** A clip (or still) that fills its box: cover crop + slow push-in. */
export const Fill: React.FC<{ media: string; pos?: string; push?: number; len: number; from?: number; filter?: string }> = ({ media, pos = "50% 45%", push = 0.05, len, from = 0, filter }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const c = clipOf(media);
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: pos };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.02 + push * Math.min(1, Math.max(0, t - from) / Math.max(1, len))})`, filter }}>
        {c ? (
          <Sequence from={Math.round(from * fps)} layout="none">
            <OffthreadVideo src={staticFile(c)} muted style={st} />
          </Sequence>
        ) : (
          <Img src={staticFile(stillOf(media))} style={st} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Bottom subtitle: one short English line, key words in green. */
export const Sub: React.FC<{ en: string; hl?: string[]; at: number; until?: number; y?: number }> = ({ en, hl = [], at, until, y = 948 }) => {
  const t = useT();
  if (!en || t < at || (until !== undefined && t > until + 0.2)) return null;
  const k = eo(seg(t, at, at + 0.25)) * (until === undefined ? 1 : 1 - seg(t, until, until + 0.2));
  const re = hl.length ? new RegExp(`(${hl.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "i") : null;
  const parts = re ? en.split(re) : [en];
  return (
    <div style={{ position: "absolute", left: 160, width: W - 320, top: y, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 10}px)`, zIndex: 8 }}>
      <span style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: DD.white, background: "rgba(0,0,0,0.55)", padding: "4px 18px", borderRadius: 6, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>
        {parts.map((s, i) => (hl.some((h) => h.toLowerCase() === s.toLowerCase()) ? <span key={i} style={{ color: DD.glow }}>{s}</span> : <React.Fragment key={i}>{s}</React.Fragment>))}
      </span>
    </div>
  );
};

/** Lower-left name tag the first time someone appears. */
const NameTag: React.FC<{ name: string; alias?: string; at: number; until?: number; tint?: string }> = ({ name, alias, at, until, tint = RGB.glow }) => {
  const t = useT();
  if (t < at || (until !== undefined && t > until + 0.3)) return null;
  const p = expo(seg(t, at, at + 0.5));
  const out = until === undefined ? 1 : 1 - seg(t, until, until + 0.3);
  return (
    <div style={{ position: "absolute", left: 90, top: 700, opacity: out, zIndex: 7 }}>
      <div style={{ width: 80 * p, height: 5, background: `rgb(${tint})`, boxShadow: `0 0 14px rgb(${tint})`, marginBottom: 12 }} />
      <div style={{ overflow: "hidden" }}>
        <div style={{ transform: `translateY(${(1 - p) * 105}%)`, fontFamily: ddFonts.display, fontSize: 92, lineHeight: 0.95, letterSpacing: "0.04em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.9))" }}>{name}</div>
      </div>
      {alias && <div style={{ marginTop: 6, opacity: eo(seg(t, at + 0.25, at + 0.6)), fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.14em", color: `rgb(${tint})`, textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>{alias}</div>}
    </div>
  );
};

/** Small film tag top-left (title + year), shown for a few seconds when a film starts. */
const FilmTag: React.FC<{ text: string; at: number; len?: number }> = ({ text, at, len = 3.2 }) => {
  const t = useT();
  if (t < at || t > at + len + 0.4) return null;
  const p = eo(seg(t, at, at + 0.4)) * (1 - seg(t, at + len, at + len + 0.4));
  return (
    <div style={{ position: "absolute", left: 70, top: 56, opacity: p, clipPath: `inset(0 ${(1 - eo(seg(t, at, at + 0.5))) * 100}% 0 0)`, zIndex: 7, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 6, height: 44, background: DD.glow, boxShadow: `0 0 12px ${DD.glow}` }} />
      <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.12em", color: DD.white, textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}>{text}</div>
    </div>
  );
};

/** Dark field behind the animations: deep green-black with slow drifting dust. */
export const Field: React.FC<{ tint?: string; seed?: number }> = ({ tint = RGB.glow, seed = 1 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 80% at 50% 45%, #0C1712 0%, #050806 70%, #020303 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(50% 40% at 50% 50%, rgba(${tint},0.10), transparent 70%)` }} />
      {new Array(70).fill(0).map((_, i) => {
        const x = (rnd(i, seed) * W + t * (6 + 10 * rnd(i, 3))) % W;
        const y = rnd(i, seed + 1) * H;
        const s = 1 + 2.5 * rnd(i, 4);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: `rgba(${i % 3 ? RGB.steel : tint},${0.25 + 0.4 * rnd(i, 5)})` }} />;
      })}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,0.85)" }} />
    </AbsoluteFill>
  );
};

const Label: React.FC<{ text: string; x: number; y: number; size?: number; color?: string; at?: number; t: number; anchor?: "c" | "l" }> = ({ text, x, y, size = 48, color = DD.white, at = 0, t, anchor = "c" }) => {
  const p = eo(seg(t, at, at + 0.4));
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: anchor === "c" ? x - 700 : x, width: anchor === "c" ? 1400 : undefined, top: y, textAlign: anchor === "c" ? "center" : "left", opacity: p, transform: `translateY(${(1 - p) * 16}px)`, fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.1em", color, textShadow: "0 3px 14px rgba(0,0,0,0.95)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

/** Round portrait (clip still) with a glowing ring. */
const Disc: React.FC<{ media: string; x: number; y: number; r: number; rgb?: string; at: number; t: number; gray?: number; pos?: string }> = ({ media, x, y, r, rgb = RGB.glow, at, t, gray = 0, pos = "50% 35%" }) => {
  const p = expo(seg(t, at, at + 0.5));
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", transform: `scale(${0.6 + 0.4 * p})`, opacity: p, boxShadow: `0 0 0 4px rgb(${rgb}), 0 0 40px rgba(${rgb},0.6), 0 20px 50px rgba(0,0,0,0.7)`, background: "#000" }}>
      <Img src={staticFile(stillOf(media))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: gray ? `grayscale(${gray}) brightness(${1 - 0.4 * gray})` : undefined }} />
    </div>
  );
};

// ─── ufFilm: full-bleed movie footage under the narration ─────────────────
type FBeat = {
  media: string; at?: number; pos?: string; push?: number; en?: string; hl?: string[]; name?: string; alias?: string; tint?: string;
  film?: string; year?: { from: number; to: number; at?: number; len?: number }; quote?: string; quoteAt?: number; gray?: number; sfx?: string; flash?: boolean;
};
const UfFilm: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const beats = arr<FBeat>(props.beats);
  const at = beats.map((b, i) => (typeof b.at === "number" ? b.at : i === 0 ? 0 : (i * dur) / beats.length));
  const seed = num(props.seed, 0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {beats.map((b, i) => {
        const a0 = i === 0 ? 0 : at[i] - 0.12;
        const a1 = i + 1 < beats.length ? at[i + 1] + 0.2 : dur + 1;
        if (t < a0 - 0.05 || t > a1) return null;
        const k = i === 0 ? 1 : eo(seg(t, a0, a0 + 0.24));
        return (
          <AbsoluteFill key={i} style={{ opacity: k, transform: i === 0 ? undefined : `scale(${1.04 - 0.04 * k})` }}>
            <Fill media={b.media} pos={b.pos} push={b.push ?? 0.05} len={a1 - a0} from={Math.max(0, a0)} filter={b.gray ? `grayscale(${b.gray}) brightness(0.8)` : "contrast(1.05) saturate(1.06)"} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, transparent 18%, transparent 70%, rgba(0,0,0,0.55) 100%)", boxShadow: "inset 0 0 220px rgba(0,0,0,0.5)" }} />
      {beats.map((b, i) => {
        const until = i + 1 < beats.length ? at[i + 1] - 0.15 : undefined;
        const y = b.year;
        const yv = y ? [{ at: -1, v: y.from }, ...new Array(9).fill(0).map((_, j) => ({ at: at[i] + (y.at ?? 0.5) + (j / 9) * (y.len ?? 1.8), v: Math.round(lerp(y.from, y.to, eo((j + 1) / 9))) }))] : [];
        return (
          <React.Fragment key={i}>
            {b.film && <FilmTag text={b.film} at={at[i] + 0.2} />}
            {b.name && <NameTag name={b.name} alias={b.alias} at={at[i] + 0.35} until={until ?? dur - 0.4} tint={b.tint} />}
            {b.en && <Sub en={b.en} hl={b.hl} at={at[i] + (i === 0 ? 0.3 : 0.15)} until={until ?? dur - 0.25} />}
            {y && t >= at[i] && (until === undefined || t < until) && <FlipCounter x={1640} y={130} size={130} digits={4} values={yv} flip={0.12} />}
            {y && yv.slice(1).filter((_, j) => j % 3 === 0).map((v, j) => <Sfx key={`y${j}`} at={v.at} src={[DSFX.tickB, DSFX.tickC, DSFX.tickA][j % 3]} vol={0.22} />)}
            {b.quote && <Quote text={b.quote} at={at[i] + (b.quoteAt ?? 0.6)} until={until ?? dur} />}
            {i > 0 && i % 2 === 1 && <Sfx at={at[i] - 0.1} src={WHOOSH[(i + seed) % 4]} vol={0.12} />}
            {b.sfx && <Sfx at={at[i] + 0.1} src={(DSFX as Record<string, string>)[b.sfx] ?? b.sfx} vol={0.3} />}
            {b.flash && <Flash at={at[i]} k={0.35} />}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const Quote: React.FC<{ text: string; at: number; until: number }> = ({ text, at, until }) => {
  const t = useT();
  if (t < at || t > until) return null;
  const p = expo(seg(t, at, at + 0.5)) * (1 - seg(t, until - 0.3, until));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 6, background: `rgba(0,0,0,${0.35 * p})` }}>
      <div style={{ opacity: p, transform: `scale(${1.15 - 0.15 * p})`, fontFamily: ddFonts.display, fontSize: 150, letterSpacing: "0.06em", lineHeight: 1, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 8px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 40px rgba(${RGB.glow},0.35))` }}>“{text}”</div>
    </AbsoluteFill>
  );
};

// ─── ufScene: a movie moment with its own sound, full screen ──────────────
type USub = { at: number; until: number; text: string; who?: string };
const UfScene: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const at = num(props.at, 0.3), len = num(props.len, dur - at);
  const subs = arr<USub>(props.subs);
  const cur = subs.find((x) => t >= at + x.at && t < at + x.until);
  const k = eo(seg(t, at - 0.2, at + 0.2)) * (1 - seg(t, at + len - 0.25, at + len));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: k, transform: `scale(${1.02 + 0.02 * Math.min(1, t / Math.max(1, dur))})` }}>
        <Sequence from={Math.round(Math.max(0, at - 0.2) * fps)} layout="none">
          <OffthreadVideo src={staticFile(`doomsday/${str(props.media)}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      </AbsoluteFill>
      {cur && <Sub en={cur.who ? `${cur.who}: ${cur.text}` : cur.text} at={at + cur.at} until={at + cur.until} />}
      {str(props.sound) && (
        <Sequence from={Math.round(at * fps)} durationInFrames={Math.max(1, Math.round(len * fps))} layout="none">
          <Audio src={staticFile(str(props.sound))} volume={num(props.vol, 1)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

// ─── ufTitle: section card ──────────────────────────────────────────────
const UfTitle: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const m = str(props.media);
  const p = expo(seg(t, 0.1, 0.8));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {m && <AbsoluteFill style={{ opacity: 0.45 * p }}><Fill media={m} pos={str(props.pos, "50% 45%")} push={0.08} len={dur} filter="grayscale(0.35) blur(3px) brightness(0.7)" /></AbsoluteFill>}
      <AbsoluteFill style={{ background: "radial-gradient(70% 65% at 50% 50%, rgba(4,6,5,0.25), rgba(4,6,5,0.9))" }} />
      {str(props.kicker) && <Label t={t} text={str(props.kicker)} x={CX} y={300} size={46} color={DD.glow} at={0.15} />}
      <SteelTitle text={str(props.title)} x={CX} y={num(props.titleY, 380)} size={num(props.size, 190)} at={0.3} tracking={0.04} />
      {str(props.title2) && <SteelTitle text={str(props.title2)} x={CX} y={num(props.titleY, 380) + num(props.size, 190) * 0.95} size={num(props.size, 190)} at={0.45} tracking={0.04} />}
      {str(props.sub) && <Label t={t} text={str(props.sub)} x={CX} y={num(props.subY, 640)} size={58} color={DD.steel} at={0.9} />}
      <Shock at={0.3} x={CX} y={480} r={1300} />
      <Sfx at={0.12} src={DSFX.riserShort} vol={0.22} />
      <Sfx at={0.32} src={props.sting === "b" ? DSFX.stingB : DSFX.stingA} vol={0.38} />
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 1.0)} />}
    </AbsoluteFill>
  );
};

// ─── ufEarths: the multiverse ───────────────────────────────────────────
type Earth = { id: string; name: string; media: string; rgb: string; chips?: { media: string; name: string }[]; pos?: string };
/** modes: "one" (our universe), "field" (pull back: countless universes), "three" (the three that matter, lit on beatTimes),
    "focus" (one universe big, its people pop in on beatTimes), "planets" (one universe holds many planets: Earth, Asgard…),
    "split" (two universes side by side with a wall: nobody crosses) */
const UfEarths: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = str(props.mode, "three");
  const earths = arr<Earth>(props.earths);
  const bt = arr<number>(props.beatTimes);
  const hot = (i: number) => bt[i] ?? 0.3 + i * 0.6;
  const cam = mode === "field" ? lerp(1.8, 1, io(seg(t, 0.2, Math.min(3.2, dur - 0.5)))) : 1;
  const bubble = (x: number, y: number, r: number, e: Earth | undefined, rgb: string, a: number, lit: number, key: React.Key) => (
    <div key={key} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", opacity: a, overflow: "hidden", transform: `scale(${0.7 + 0.3 * a + 0.04 * lit})`,
      boxShadow: `0 0 ${30 + 60 * lit}px rgba(${rgb},${0.3 + 0.5 * lit}), inset 0 0 ${r * 0.5}px rgba(${rgb},0.55), 0 0 0 ${2 + 2 * lit}px rgba(${rgb},${0.4 + 0.6 * lit})`,
      background: `radial-gradient(circle at 35% 30%, rgba(${rgb},0.55), rgba(${rgb},0.12) 55%, rgba(2,4,3,0.95) 100%)` }}>
      {e?.media && <Img src={staticFile(stillOf(e.media))} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: e.pos ?? "50% 40%", opacity: 0.25 + 0.65 * lit, filter: `saturate(${0.4 + 0.8 * lit})`, mixBlendMode: "screen" }} />}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.35), transparent 35%)` }} />
    </div>
  );
  const many = (n: number, a: number) =>
    new Array(n).fill(0).map((_, i) => {
      const x = rnd(i, 7) * W, y = 80 + rnd(i, 8) * (H - 160), r = 18 + 60 * rnd(i, 9) ** 2;
      const hue = ["90,170,255", "255,106,92", RGB.glow, "200,140,255", "255,200,90"][i % 5];
      const d = eo(seg(t, 0.2 + rnd(i, 10) * 1.6, 0.8 + rnd(i, 10) * 1.6));
      return bubble(x + 10 * Math.sin(t * 0.6 + i), y + 8 * Math.cos(t * 0.5 + i), r, undefined, hue, a * d * 0.8, 0, `m${i}`);
    });
  let body: React.ReactNode = null;
  if (mode === "one" || mode === "field") {
    const e = earths[0] ?? { id: "OUR UNIVERSE", name: "", media: "", rgb: "90,170,255" };
    body = (
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        {mode === "field" && many(46, 1)}
        {bubble(CX, 500, 230, e, e.rgb, eo(seg(t, 0.05, 0.6)), 1, "main")}
        <Label t={t} text={e.id} x={CX} y={770} size={64} color={`rgb(${e.rgb})`} at={0.4} />
        {e.name && <Label t={t} text={e.name} x={CX} y={840} size={40} color={DD.steel} at={0.6} />}
      </AbsoluteFill>
    );
    if (mode === "field") body = <>{body}<Label t={t} text={str(props.word, "MULTIVERSE")} x={CX} y={90} size={120} color={DD.white} at={num(props.wordAt, 1.6)} /></>;
  } else if (mode === "three") {
    const xs = [400, CX, 1520];
    body = (
      <>
        {many(22, 0.5)}
        {earths.slice(0, 3).map((e, i) => {
          const a = eo(seg(t, hot(i) - 0.3, hot(i) + 0.3));
          const cur = bt.length ? (bt.findIndex((b, j) => t >= b && (j + 1 >= bt.length || t < bt[j + 1])) === i ? 1 : 0.35) : 1;
          return (
            <React.Fragment key={i}>
              {bubble(xs[i], 470, 220, e, e.rgb, Math.max(0.25, a), a * cur, i)}
              <Label t={t} text={e.id} x={xs[i]} y={730} size={62} color={`rgb(${e.rgb})`} at={hot(i)} />
              <Label t={t} text={e.name} x={xs[i]} y={800} size={40} color={DD.steel} at={hot(i) + 0.15} />
            </React.Fragment>
          );
        })}
        {earths.slice(0, 3).map((_, i) => <Sfx key={`s${i}`} at={hot(i)} src={[DSFX.shimmer, DSFX.spark, DSFX.shimmer][i]} vol={0.18} />)}
      </>
    );
  } else if (mode === "focus") {
    const e = earths[0];
    const chips = e?.chips ?? [];
    const gapY = chips.length > 3 ? 175 : 210;
    const y0 = 470 - ((chips.length - 1) * gapY) / 2;
    body = (
      <>
        {many(16, 0.35)}
        {e && bubble(560, 430, 270, e, e.rgb, eo(seg(t, 0.05, 0.5)), 1, "f")}
        {e && <Label t={t} text={e.id} x={560} y={725} size={72} color={`rgb(${e.rgb})`} at={0.25} />}
        {e && <Label t={t} text={e.name} x={560} y={805} size={42} color={DD.steel} at={0.4} />}
        {chips.map((c, i) => {
          const a = hot(i);
          const y = y0 + i * gapY;
          return (
            <React.Fragment key={i}>
              <Disc media={c.media} x={1130} y={y} r={72} rgb={e!.rgb} at={a} t={t} />
              <Label t={t} text={c.name} x={1230} y={y - 30} size={64} at={a + 0.12} anchor="l" />
              <Sfx at={a} src={WHOOSH[i % 4]} vol={0.1} />
            </React.Fragment>
          );
        })}
      </>
    );
  } else if (mode === "planets") {
    const pl = arr<{ name: string; rgb: string; media?: string }>(props.planets);
    const ra = 400;
    body = (
      <>
        <div style={{ position: "absolute", left: CX - 760, top: 480 - 360, width: 1520, height: 720, borderRadius: "50%", border: `3px solid rgba(90,170,255,${0.6 * eo(seg(t, 0.1, 0.6))})`, boxShadow: "0 0 80px rgba(90,170,255,0.25), inset 0 0 120px rgba(90,170,255,0.15)" }} />
        <Label t={t} text={str(props.word, "ONE UNIVERSE · EARTH-616")} x={CX} y={60} size={60} color="rgb(90,170,255)" at={0.2} />
        {pl.map((p, i) => {
          const a = hot(i);
          const ang = (i / pl.length) * Math.PI * 2 + t * 0.12 - Math.PI / 2;
          const x = CX + Math.cos(ang) * 620, y = 470 + Math.sin(ang) * ra * 0.66;
          const big = p.media ? 105 : 55;
          return (
            <React.Fragment key={i}>
              {p.media ? <Disc media={p.media} x={x} y={y} r={big} rgb={p.rgb} at={a} t={t} /> : (
                <div style={{ position: "absolute", left: x - big, top: y - big, width: 2 * big, height: 2 * big, borderRadius: "50%", opacity: eo(seg(t, a, a + 0.4)), background: `radial-gradient(circle at 35% 30%, rgba(${p.rgb},1), rgba(${p.rgb},0.3) 60%, rgba(0,0,0,0.9))`, boxShadow: `0 0 40px rgba(${p.rgb},0.5)` }} />
              )}
              <Label t={t} text={p.name} x={x} y={y + big + 14} size={44} color={`rgb(${p.rgb})`} at={a + 0.1} />
            </React.Fragment>
          );
        })}
      </>
    );
  } else if (mode === "split") {
    const [l, r] = earths;
    const wall = eo(seg(t, hot(0), hot(0) + 0.5));
    body = (
      <>
        {l && bubble(560, 480, 270, l, l.rgb, eo(seg(t, 0.05, 0.5)), 1, "l")}
        {r && bubble(1360, 480, 270, r, r.rgb, eo(seg(t, 0.2, 0.7)), 1, "r")}
        {l && <Label t={t} text={l.id} x={560} y={790} size={64} color={`rgb(${l.rgb})`} at={0.3} />}
        {r && <Label t={t} text={r.id} x={1360} y={790} size={64} color={`rgb(${r.rgb})`} at={0.45} />}
        {l && <Label t={t} text={l.name} x={560} y={860} size={40} color={DD.steel} at={0.4} />}
        {r && <Label t={t} text={r.name} x={1360} y={860} size={40} color={DD.steel} at={0.55} />}
        <div style={{ position: "absolute", left: CX - 4, top: 540 - 380 * wall, width: 8, height: 760 * wall, background: DD.alertGlow, boxShadow: `0 0 30px ${DD.alertGlow}` }} />
        {wall > 0.9 && <Label t={t} text="✕" x={CX} y={440} size={160} color={DD.alertGlow} at={hot(0) + 0.4} />}
        <Sfx at={hot(0)} src={DSFX.slashA} vol={0.22} />
      </>
    );
  }
  return (
    <AbsoluteFill>
      <Field seed={num(props.seed, 3)} tint={earths[0]?.rgb ?? RGB.glow} />
      {body}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufRights: Fox made the X-Men films, the rights came back to Marvel ───
const UfRights: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const back = num(props.backAt, -1);
  const box = (x: number, label: string, rgb: string, a: number, lit: number) => (
    <div style={{ position: "absolute", left: x - 260, top: 330, width: 520, height: 300, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, border: `4px solid rgba(${rgb},${0.5 + 0.5 * lit})`, background: `linear-gradient(180deg, rgba(${rgb},0.18), rgba(4,6,5,0.9))`, boxShadow: `0 0 ${20 + 50 * lit}px rgba(${rgb},${0.25 + 0.4 * lit})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: ddFonts.display, fontSize: 130, letterSpacing: "0.08em", color: `rgb(${rgb})` }}>{label}</div>
    </div>
  );
  const k = back > 0 ? io(seg(t, back, back + 1.4)) : 0;
  const reelX = lerp(560, 1360, k);
  const films = arr<string>(props.films, ["X-MEN"]);
  return (
    <AbsoluteFill>
      <Field seed={11} />
      {box(560, str(props.from, "FOX"), "90,170,255", eo(seg(t, 0.1, 0.6)), 1 - k)}
      {box(1360, str(props.to, "MARVEL"), "255,106,92", eo(seg(t, 0.3, 0.8)), k)}
      <div style={{ position: "absolute", left: reelX - 220, top: 690, width: 440, textAlign: "center", opacity: eo(seg(t, 0.5, 1.0)) }}>
        {films.map((f, i) => (
          <div key={i} style={{ display: "inline-block", margin: 6, padding: "10px 20px 4px", fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.1em", color: DD.void, background: DD.steel, boxShadow: "0 10px 30px rgba(0,0,0,0.6)", transform: `rotate(${(i - 0.5) * 3}deg)` }}>{f}</div>
        ))}
      </div>
      <Label t={t} text={str(props.word, "FILM RIGHTS")} x={CX} y={170} size={64} color={DD.steel} at={0.2} />
      {back > 0 && <Label t={t} text="BACK HOME" x={1360} y={880} size={56} color={DD.alertGlow} at={back + 1.3} />}
      {back > 0 && <Sfx at={back} src={DSFX.whooshB} vol={0.16} />}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufMutants: a crowd; some carry the X-gene; people fear them ──────────
const Person: React.FC<{ x: number; y: number; s: number; color: string; glow?: string }> = ({ x, y, s, color, glow }) => (
  <svg width={60 * s} height={150 * s} viewBox="0 0 60 150" style={{ position: "absolute", left: x - 30 * s, top: y - 150 * s, overflow: "visible", filter: glow ? `drop-shadow(0 0 ${12 * s}px ${glow})` : undefined }}>
    <circle cx={30} cy={18} r={15} fill={color} />
    <path d="M10 42 Q30 32 50 42 L54 98 L44 98 L42 146 L32 146 L30 104 L28 146 L18 146 L16 98 L6 98 Z" fill={color} />
  </svg>
);
const UfMutants: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const bt = arr<number>(props.beatTimes, [0.3, 1.6, 3]);
  const gene = eo(seg(t, bt[1] ?? 1.6, (bt[1] ?? 1.6) + 0.6));
  const fear = eo(seg(t, bt[2] ?? 3, (bt[2] ?? 3) + 0.8));
  const mut = new Set([3, 8, 12, 17]);
  return (
    <AbsoluteFill>
      <Field seed={21} />
      {new Array(22).fill(0).map((_, i) => {
        const row = i % 2, x0 = 140 + (i * 1640) / 21 + (row ? 30 : 0);
        const m = mut.has(i);
        const away = !m ? fear * (x0 < CX ? -1 : 1) * (60 + 60 * rnd(i, 2)) : 0;
        const s = row ? 1.55 : 1.85;
        const a = eo(seg(t, 0.05 + i * 0.03, 0.4 + i * 0.03));
        return (
          <div key={i} style={{ opacity: a }}>
            <Person x={x0 + away} y={row ? 760 : 900} s={s} color={m ? (gene > 0 ? `rgba(73,209,139,${0.4 + 0.6 * gene})` : "#3A4440") : fear > 0.2 ? "#4A3532" : "#3A4440"} glow={m && gene > 0 ? DD.glow : undefined} />
          </div>
        );
      })}
      {gene > 0 && [3, 8, 12, 17].map((i) => {
        const row = i % 2, x0 = 140 + (i * 1640) / 21 + (row ? 30 : 0);
        return <div key={i} style={{ position: "absolute", left: x0 - 22, top: (row ? 760 : 900) - (row ? 240 : 290), width: 44, textAlign: "center", fontFamily: ddFonts.display, fontSize: 56, color: DD.glow, opacity: gene, textShadow: `0 0 20px ${DD.glow}` }}>X</div>;
      })}
      <Label t={t} text={str(props.word, "MUTANTS")} x={CX} y={150} size={130} color={DD.white} at={bt[0] ?? 0.3} />
      {fear > 0 && <Label t={t} text={str(props.fear, "FEAR")} x={CX} y={300} size={80} color={DD.alertGlow} at={bt[2] ?? 3} />}
      <Sfx at={bt[1] ?? 1.6} src={DSFX.shimmer} vol={0.2} />
      {bt[2] !== undefined && <Sfx at={bt[2]} src={DSFX.stingB} vol={0.2} />}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufVersus: two people, two beliefs ───────────────────────────────────
type Side = { media: string; name: string; lines?: string[]; rgb?: string; pos?: string };
const UfVersus: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const L = props.left as Side, R = props.right as Side;
  const bt = arr<number>(props.beatTimes, [0.3, 1.2]);
  const crack = eo(seg(t, num(props.crackAt, 0.6), num(props.crackAt, 0.6) + 0.5));
  const side = (s: Side, x: number, a: number, rgb: string) => (
    <>
      <Disc media={s.media} x={x} y={400} r={210} rgb={rgb} at={a} t={t} pos={s.pos} />
      <Label t={t} text={s.name} x={x} y={650} size={76} color={`rgb(${rgb})`} at={a + 0.2} />
      {(s.lines ?? []).map((l, i) => <Label key={i} t={t} text={l} x={x} y={745 + i * 62} size={46} color={DD.white} at={a + 0.45 + i * 0.3} />)}
    </>
  );
  return (
    <AbsoluteFill>
      <Field seed={31} />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(${L?.rgb ?? RGB.glow},0.10), transparent 45%, transparent 55%, rgba(${R?.rgb ?? RGB.alertGlow},0.10))` }} />
      {L && side(L, 520, bt[0], L.rgb ?? RGB.glow)}
      {R && side(R, 1400, bt[1], R.rgb ?? RGB.alertGlow)}
      <svg width={80} height={H} viewBox={`0 0 80 ${H}`} style={{ position: "absolute", left: CX - 40, top: 0, opacity: crack }}>
        <path d={`M40 0 L${40 + 14} ${H * 0.2} L${40 - 16} ${H * 0.38} L${40 + 18} ${H * 0.55} L${40 - 12} ${H * 0.72} L40 ${H}`} stroke={DD.steel} strokeWidth={4} fill="none" strokeDasharray={H * 1.3} strokeDashoffset={H * 1.3 * (1 - crack)} style={{ filter: `drop-shadow(0 0 10px ${DD.white})` }} />
      </svg>
      <Label t={t} text="VS" x={CX} y={360} size={110} color={DD.white} at={num(props.crackAt, 0.6) + 0.3} />
      <Sfx at={num(props.crackAt, 0.6)} src={DSFX.slashB} vol={0.2} />
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufTeam: a team, members land on their names (optional power line) ───
type Member = { media: string; name: string; power?: string; pos?: string; gray?: boolean };
const UfTeam: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const cards = arr<Member>(props.cards);
  const bt = arr<number>(props.beatTimes);
  const n = cards.length;
  const gap = 24, cw = Math.min(340, (W - 160 - gap * (n - 1)) / n), ch = cw * 1.42;
  const x0 = CX - (n * cw + (n - 1) * gap) / 2;
  const hotIdx = bt.length ? bt.reduce((h, b, i) => (t >= b ? i : h), -1) : -1;
  const rgb = str(props.rgb, RGB.glow);
  return (
    <AbsoluteFill>
      <Field seed={41} tint={rgb} />
      {str(props.title) && <Label t={t} text={str(props.title)} x={CX} y={90} size={96} color={DD.white} at={0.1} />}
      {cards.map((c, i) => {
        const a = bt[i] ?? 0.3 + i * Math.min(0.5, (dur - 1) / Math.max(1, n));
        const p = expo(seg(t, a, a + 0.45));
        const lit = props.focus === "all" || hotIdx === i || (hotIdx < 0 && p > 0) ? 1 : 0.55;
        const x = x0 + i * (cw + gap), y = 540 - ch / 2 + 50;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${hotIdx === i ? 1.04 : 1})`, border: `3px solid ${lit > 0.9 ? `rgb(${rgb})` : `rgba(${RGB.steel},0.4)`}`, boxShadow: lit > 0.9 ? `0 0 40px rgba(${rgb},0.45)` : "0 20px 40px rgba(0,0,0,0.6)", overflow: "hidden", background: "#000" }}>
            <Img src={staticFile(stillOf(c.media))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: c.pos ?? "50% 30%", filter: `brightness(${0.75 + 0.25 * lit}) ${c.gray ? "grayscale(0.8)" : ""}` }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "60px 12px 14px", background: "linear-gradient(transparent, rgba(4,6,5,0.95))", textAlign: "center" }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: Math.min(54, cw / 5.4), lineHeight: 1, letterSpacing: "0.06em", color: DD.white }}>{c.name}</div>
              {c.power && <div style={{ marginTop: 6, fontFamily: ddFonts.display, fontSize: Math.min(34, cw / 8.5), letterSpacing: "0.1em", color: `rgb(${rgb})` }}>{c.power}</div>}
            </div>
          </div>
        );
      })}
      {cards.map((_, i) => (bt[i] !== undefined ? <Sfx key={i} at={bt[i]} src={WHOOSH[i % 4]} vol={0.1} /> : null))}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufTimeline: one line; a change in the past splits off a new one ─────
/** props.mode "dofp": 1973 change → new timeline, the dark future fades, the good future appears.
    props.mode "many": the sacred line splits at each beat (multiple timelines). */
const UfTimeline: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const mode = str(props.mode, "dofp");
  const bt = arr<number>(props.beatTimes, [0.4, 1.6, 3.0]);
  const draw = eo(seg(t, 0.1, 1.0));
  const y0 = 640;
  const pts = mode === "dofp" ? [{ x: 700, at: bt[1] ?? 1.6, label: "1973", up: true }] : [0, 1, 2].map((i) => ({ x: 600 + i * 380, at: bt[i + 1] ?? 1.2 + i * 0.8, label: "CHANGE", up: i % 2 === 0 }));
  return (
    <AbsoluteFill>
      <Field seed={51} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={120} y1={y0} x2={120 + 1680 * draw} y2={y0} stroke={DD.steel} strokeWidth={6} strokeLinecap="round" />
        {pts.map((p, i) => {
          const b = eo(seg(t, p.at, p.at + 1.0));
          const dy = (p.up ? -1 : 1) * 260;
          const x2 = p.x + (1800 - p.x) * b;
          return (
            <g key={i} opacity={b > 0 ? 1 : 0}>
              <path d={`M${p.x} ${y0} C ${p.x + 160} ${y0}, ${p.x + 200} ${y0 + dy}, ${p.x + 380} ${y0 + dy} L ${Math.max(p.x + 380, x2)} ${y0 + dy}`} stroke={DD.glow} strokeWidth={6} fill="none" strokeDasharray={2400} strokeDashoffset={2400 * (1 - b)} style={{ filter: `drop-shadow(0 0 10px ${DD.glow})` }} />
              <circle cx={p.x} cy={y0} r={18 + 6 * Math.sin(t * 6)} fill={DD.glow} opacity={0.9} />
            </g>
          );
        })}
      </svg>
      <Label t={t} text={str(props.lineLabel, mode === "dofp" ? "ORIGINAL TIMELINE" : "THE MAIN TIMELINE")} x={140} y={y0 + 30} size={44} color={DD.steel} at={0.6} anchor="l" />
      {pts.map((p, i) => (
        <React.Fragment key={i}>
          <Label t={t} text={p.label} x={p.x} y={p.up ? y0 + 40 : y0 - 90} size={52} color={DD.glow} at={p.at} />
          <Sfx at={p.at} src={[DSFX.shimmer, DSFX.spark, DSFX.shimmer][i % 3]} vol={0.18} />
        </React.Fragment>
      ))}
      {mode === "dofp" && (
        <>
          <Label t={t} text="NEW TIMELINE" x={1300} y={y0 - 340} size={56} color={DD.glow} at={(bt[1] ?? 1.6) + 0.8} />
          <div style={{ position: "absolute", left: 1480, top: y0 + 40, opacity: eo(seg(t, bt[0] ?? 0.4, (bt[0] ?? 0.4) + 0.4)) * (1 - 0.7 * eo(seg(t, bt[2] ?? 3, (bt[2] ?? 3) + 0.6))) }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.1em", color: DD.alertGlow, padding: "8px 16px 2px", border: `3px solid ${DD.alertGlow}`, background: "rgba(4,6,5,0.85)", textDecoration: t > (bt[2] ?? 3) + 0.3 ? "line-through" : "none" }}>{str(props.badFuture, "SENTINEL FUTURE")}</div>
          </div>
          <div style={{ position: "absolute", left: 1480, top: y0 - 420, opacity: eo(seg(t, bt[2] ?? 3, (bt[2] ?? 3) + 0.5)) }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.1em", color: DD.void, padding: "8px 16px 2px", background: DD.glow, boxShadow: `0 0 30px ${DD.glow}` }}>{str(props.goodFuture, "X-MEN ALIVE")}</div>
          </div>
        </>
      )}
      {str(props.word) && <Label t={t} text={str(props.word)} x={CX} y={120} size={96} color={DD.white} at={0.2} />}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufStones: the six Infinity Stones ────────────────────────────────────
const Gem: React.FC<{ id: string; x: number; y: number; r: number; a: number; lit: number; t: number }> = ({ id, x, y, r, a, lit, t }) => {
  const s = STONES[id];
  if (!s || a <= 0) return null;
  const pulse = 1 + 0.06 * lit * Math.sin(t * 5);
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: a, transform: `scale(${(0.5 + 0.5 * a) * pulse})` }}>
      <div style={{ position: "absolute", inset: -r * 0.8, borderRadius: "50%", background: `radial-gradient(circle, rgba(${s.rgb},${0.15 + 0.45 * lit}), transparent 65%)` }} />
      <svg viewBox="0 0 100 100" width={2 * r} height={2 * r} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 ${8 + 18 * lit}px rgb(${s.rgb}))` }}>
        <defs>
          <radialGradient id={`g-${id}`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.95} />
            <stop offset="30%" stopColor={`rgb(${s.rgb})`} />
            <stop offset="100%" stopColor={`rgb(${s.rgb})`} stopOpacity={0.45} />
          </radialGradient>
        </defs>
        <polygon points="50,4 88,28 88,72 50,96 12,72 12,28" fill={`url(#g-${id})`} stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
        <polygon points="50,4 88,28 50,50 12,28" fill="rgba(255,255,255,0.18)" />
      </svg>
    </div>
  );
};
/** modes: "six" (the six appear in a row on beatTimes), "focus" (one stone + who holds it: props.stone, props.media, props.holder, props.path[]),
    "gauntlet" (the six fly into the gauntlet, then the snap flash at props.snapAt) */
const UfStones: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = str(props.mode, "six");
  const bt = arr<number>(props.beatTimes);
  const order = arr<string>(props.order, STONE_ORDER);
  if (mode === "focus") {
    const id = str(props.stone, "mind");
    const s = STONES[id];
    const path = arr<string>(props.path);
    const pt = arr<number>(props.pathTimes);
    const media = str(props.media);
    return (
      <AbsoluteFill>
        {media && <AbsoluteFill style={{ opacity: 0.9 }}><Fill media={media} pos={str(props.pos, "50% 40%")} push={0.06} len={dur} filter="brightness(0.55) saturate(0.9)" /></AbsoluteFill>}
        {!media && <Field seed={61} tint={s.rgb} />}
        <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(4,6,5,0.92) 0%, rgba(4,6,5,0.7) 40%, rgba(4,6,5,0.05) 75%)` }} />
        <Gem id={id} x={360} y={380} r={150} a={eo(seg(t, 0.1, 0.6))} lit={1} t={t} />
        <Label t={t} text={`${s.name} STONE`} x={360} y={590} size={92} color={`rgb(${s.rgb})`} at={0.3} />
        {str(props.holder) && <Label t={t} text={str(props.holder)} x={360} y={700} size={50} color={DD.white} at={num(props.holderAt, 0.7)} />}
        {path.length > 0 && (
          <div style={{ position: "absolute", left: 90, top: 790, display: "flex", gap: 14, flexWrap: "wrap", width: 900 }}>
            {path.map((p, i) => {
              const a = eo(seg(t, pt[i] ?? 0.8 + i * 0.6, (pt[i] ?? 0.8 + i * 0.6) + 0.35));
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, opacity: a, transform: `translateX(${(1 - a) * 30}px)` }}>
                  {i > 0 && <span style={{ fontFamily: ddFonts.display, fontSize: 44, color: `rgb(${s.rgb})` }}>→</span>}
                  <span style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.08em", color: DD.white, padding: "8px 16px 2px", border: `2px solid rgba(${s.rgb},0.8)`, background: "rgba(4,6,5,0.85)" }}>{p}</span>
                </div>
              );
            })}
          </div>
        )}
        {path.map((_, i) => (pt[i] !== undefined ? <Sfx key={i} at={pt[i]} src={WHOOSH[(i + 1) % 4]} vol={0.1} /> : null))}
        <Sfx at={0.1} src={`audio/sfx/ult/stone-${id}.wav`} vol={0.3} />
        {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
      </AbsoluteFill>
    );
  }
  if (mode === "gauntlet") {
    const fly = (i: number) => io(seg(t, (bt[i] ?? 0.3 + i * 0.35), (bt[i] ?? 0.3 + i * 0.35) + 0.8));
    const slots = [[0, -80], [-60, -20], [-20, -40], [20, -40], [60, -20], [0, 60]];
    const snap = num(props.snapAt, -1);
    return (
      <AbsoluteFill>
        <Field seed={71} tint="255,190,70" />
        <div style={{ position: "absolute", left: CX - 230, top: 260, width: 460, height: 560, borderRadius: "46% 46% 30% 30%", background: "linear-gradient(160deg, #F7D774 0%, #C9952C 45%, #7A5512 100%)", boxShadow: "0 0 80px rgba(255,190,70,0.45), inset -20px -30px 60px rgba(0,0,0,0.5)", opacity: eo(seg(t, 0.05, 0.5)) }} />
        {order.map((id, i) => {
          const k = fly(i);
          const sx = 180 + i * 312, sy = 900;
          const [dx, dy] = slots[i];
          return <Gem key={id} id={id} x={lerp(sx, CX + dx * 2, k)} y={lerp(sy, 540 + dy * 2, k)} r={lerp(60, 44, k)} a={1} lit={k > 0.95 ? 1 : 0.5} t={t} />;
        })}
        {order.map((id, i) => <Sfx key={i} at={(bt[i] ?? 0.3 + i * 0.35) + 0.75} src={`audio/sfx/ult/stone-${id}.wav`} vol={0.22} />)}
        {snap > 0 && <Flash at={snap} k={0.95} len={0.6} />}
        {snap > 0 && <Shock at={snap} x={CX} y={540} r={1600} />}
        {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
      </AbsoluteFill>
    );
  }
  // six
  const n = order.length;
  const hotIdx = bt.reduce((h, b, i) => (t >= b ? i : h), -1);
  return (
    <AbsoluteFill>
      <Field seed={81} />
      {str(props.word) && <Label t={t} text={str(props.word)} x={CX} y={130} size={104} color={DD.white} at={0.15} />}
      {order.map((id, i) => {
        const a = eo(seg(t, bt[i] ?? 0.3 + i * 0.3, (bt[i] ?? 0.3 + i * 0.3) + 0.4));
        const x = CX + (i - (n - 1) / 2) * 290;
        const lit = props.all === true || hotIdx === i || (bt.length === 0) ? 1 : hotIdx > i ? 0.6 : 0.4;
        return (
          <React.Fragment key={id}>
            <Gem id={id} x={x} y={500} r={95} a={a} lit={lit} t={t} />
            <Label t={t} text={STONES[id].name} x={x} y={640} size={56} color={`rgb(${STONES[id].rgb})`} at={(bt[i] ?? 0.3 + i * 0.3) + 0.1} />
            {bt[i] !== undefined && <Sfx at={bt[i]} src={`audio/sfx/ult/stone-${id}.wav`} vol={0.22} />}
          </React.Fragment>
        );
      })}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufSnap: half of all life turns to dust ───────────────────────────────
const UfSnap: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const snap = num(props.snapAt, 0.8);
  const cols = 18, rows = 4;
  return (
    <AbsoluteFill>
      <Field seed={91} tint="255,190,70" />
      {new Array(cols * rows).fill(0).map((_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = 130 + c * (1660 / (cols - 1)) + (r % 2 ? 40 : 0), y = 420 + r * 150;
        const gone = rnd(i, 13) < 0.5;
        const d = gone ? seg(t, snap + 0.3 + rnd(i, 14) * 1.4, snap + 1.4 + rnd(i, 14) * 1.4) : 0;
        return (
          <React.Fragment key={i}>
            <div style={{ opacity: 1 - d }}><Person x={x} y={y} s={0.85} color={gone && d > 0 ? "#6E5A3A" : "#4A5650"} /></div>
            {d > 0 && d < 1 && new Array(6).fill(0).map((_, j) => (
              <div key={j} style={{ position: "absolute", left: x + 40 * d * (1 + rnd(i * 7 + j, 2)) + 10 * j, top: y - 60 - 80 * d * rnd(i * 7 + j, 3) - j * 12, width: 5, height: 5, borderRadius: "50%", background: "rgba(150,120,80,0.9)", opacity: 1 - d }} />
            ))}
          </React.Fragment>
        );
      })}
      <Label t={t} text={str(props.word, "HALF OF ALL LIFE")} x={CX} y={130} size={110} color={DD.white} at={snap + 0.8} />
      <Flash at={snap} k={0.7} len={0.4} />
      <Sfx at={snap - 0.02} src={DSFX.final} vol={0.45} />
      <Sfx at={snap + 0.6} src={DSFX.fall} vol={0.2} />
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, snap + 1.2)} />}
    </AbsoluteFill>
  );
};

// ─── ufIntro: three teams, one film (Avengers · X-Men · Fantastic Four) ──
const UfIntro: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const teams = arr<{ media: string; name: string; rgb: string; pos?: string }>(props.teams);
  const bt = arr<number>(props.beatTimes);
  const join = num(props.joinAt, -1);
  const k = join > 0 ? io(seg(t, join, join + 0.9)) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {teams.map((m, i) => {
        const a = eo(seg(t, bt[i] ?? i * 0.5, (bt[i] ?? i * 0.5) + 0.4));
        const w0 = W / 3;
        const x = i * w0;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 0, width: w0, height: H, overflow: "hidden", opacity: a, clipPath: `inset(${(1 - a) * 50}% 0 ${(1 - a) * 50}% 0)`, borderRight: i < 2 ? `4px solid rgba(${m.rgb},0.8)` : undefined }}>
            <Fill media={m.media} pos={m.pos ?? "50% 40%"} push={0.06} len={dur} from={bt[i] ?? 0} filter={`brightness(${0.75 - 0.3 * k})`} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.08em", color: `rgb(${m.rgb})`, textShadow: "0 4px 18px rgba(0,0,0,0.95)" }}>{m.name}</div>
          </div>
        );
      })}
      {teams.map((_, i) => <Sfx key={i} at={bt[i] ?? i * 0.5} src={WHOOSH[i]} vol={0.14} />)}
      {join > 0 && <SteelTitle text={str(props.title, "ONE FILM")} x={CX} y={420} size={200} at={join + 0.1} />}
      {join > 0 && <Sfx at={join + 0.1} src={DSFX.stingA} vol={0.35} />}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ═══ Part 2 additions (2026-12-15) ═══════════════════════════════════════

// ─── ufSpeed: "watch at 1.5× speed" tip (a generic player, no platform logo) ──
const UfSpeed: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const px = 400, py = 150, pw = 1120, ph = 630;
  const gear = num(props.gearAt, 0.6), menu = gear + 0.35, sub = menu + 0.55, tap = sub + 0.6, close = tap + 0.45;
  const opts = ["0.5", "0.75", "Normal", "1.25", "1.5", "1.75", "2"];
  const sel = t >= tap ? 4 : 2;
  const fast = seg(t, close, close + 0.1);
  const prog = 0.18 + 0.05 * Math.min(t, close) + (t > close ? 0.12 * (t - close) : 0);
  const menuA = eo(seg(t, menu, menu + 0.25)) * (1 - seg(t, close, close + 0.2));
  const subA = eo(seg(t, sub, sub + 0.2));
  const cur = t < gear ? [px + pw * 0.62, py + ph * 0.6] : t < sub ? [lerp(px + pw * 0.62, px + pw - 70, eo(seg(t, gear - 0.4, gear))), py + ph - 32] : [lerp(px + pw - 70, px + pw - 150, eo(seg(t, sub, tap - 0.1))), lerp(py + ph - 32, py + ph - 70 - 2 * 46 - 20, eo(seg(t, sub, tap - 0.1)))];
  const press = t > tap - 0.05 && t < tap + 0.15 ? 0.85 : 1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Field seed={13} />
      <Label t={t} text={str(props.title, "TIP: WATCH AT 1.5× SPEED")} x={CX} y={48} size={84} color={DD.white} at={0.1} />
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, overflow: "hidden", borderRadius: 14, boxShadow: `0 0 0 3px rgba(${RGB.steel},0.35), 0 30px 80px rgba(0,0,0,0.8)`, opacity: eo(seg(t, 0, 0.35)), transform: `scale(${0.96 + 0.04 * eo(seg(t, 0, 0.4))})` }}>
        {str(props.media) && <Fill media={str(props.media)} push={0.04} len={dur} filter="brightness(0.6)" />}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(transparent, rgba(0,0,0,0.85))" }} />
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 62, height: 6, background: "rgba(255,255,255,0.3)", borderRadius: 3 }}>
          <div style={{ width: `${Math.min(100, prog * 100)}%`, height: "100%", background: DD.glow, borderRadius: 3, boxShadow: `0 0 10px ${DD.glow}` }} />
        </div>
        <svg width={44} height={44} viewBox="0 0 24 24" style={{ position: "absolute", right: 48, bottom: 10, transform: `rotate(${120 * eo(seg(t, gear, gear + 0.4))}deg)` }}>
          <path fill="#fff" d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)" />
        </svg>
        <svg width={34} height={34} viewBox="0 0 24 24" style={{ position: "absolute", left: 34, bottom: 14 }}><path fill="#fff" d="M7 4l13 8-13 8z" /></svg>
        {menuA > 0 && (
          <div style={{ position: "absolute", right: 40, bottom: 70, width: 400, opacity: menuA, transform: `translateY(${(1 - menuA) * 20}px)`, background: "rgba(20,22,21,0.94)", borderRadius: 12, padding: "10px 0", fontFamily: ddFonts.latin, fontSize: 28, color: "#fff" }}>
            {subA < 0.5 ? (
              [["Quality", "Auto"], ["Playback speed", "Normal"], ["Subtitles", "Off"]].map(([a, b], i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "12px 22px", background: i === 1 && t > sub - 0.2 ? "rgba(255,255,255,0.12)" : undefined }}><span>{a}</span><span style={{ opacity: 0.7 }}>{b} ›</span></div>
              ))
            ) : (
              opts.map((o, i) => (
                <div key={i} style={{ display: "flex", gap: 14, padding: "7px 22px", fontWeight: i === sel ? 700 : 400, color: i === sel ? DD.glow : "#fff", background: i === 4 && t > tap - 0.3 ? "rgba(255,255,255,0.12)" : undefined }}>
                  <span style={{ width: 22 }}>{i === sel ? "✓" : ""}</span><span>{o}</span>
                </div>
              ))
            )}
          </div>
        )}
        <svg width={40} height={48} viewBox="0 0 20 24" style={{ position: "absolute", left: cur[0] - px, top: cur[1] - py, transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.8))", opacity: eo(seg(t, 0.2, 0.5)) * (1 - seg(t, close, close + 0.3)) }}>
          <path d="M1 1 L1 19 L6 14 L9.5 22 L12.5 20.7 L9 13 L16 13 Z" fill="#fff" stroke="#000" strokeWidth={1.2} />
        </svg>
        {t > close && (
          <div style={{ position: "absolute", left: pw / 2 - 150, top: ph / 2 - 90, width: 300, textAlign: "center", opacity: eo(seg(t, close, close + 0.25)), transform: `scale(${1.3 - 0.3 * expo(seg(t, close, close + 0.4))})`, fontFamily: ddFonts.display, fontSize: 170, lineHeight: 1, color: DD.glow, textShadow: `0 0 40px rgba(${RGB.glow},0.7)` }}>1.5×</div>
        )}
        {fast > 0 && <div style={{ position: "absolute", left: 90, bottom: 18, fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.1em", color: DD.glow }}>▶▶</div>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: py + ph + 40, textAlign: "center", opacity: eo(seg(t, 0.5, 0.9)), fontFamily: ddFonts.ml, fontWeight: 700, fontSize: 56, color: DD.white, textShadow: "0 3px 14px rgba(0,0,0,0.95)" }}>{str(props.ml, "1.5× സ്പീഡിൽ കണ്ടാൽ കൂടുതൽ രസം!")}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: py + ph + 128, textAlign: "center", opacity: eo(seg(t, 0.8, 1.2)), fontFamily: ddFonts.latin, fontSize: 36, color: DD.steel }}>{str(props.en, "Long video: set the speed to 1.5× for a better experience")}</div>
      <Sfx at={gear} src={DSFX.click} vol={0.3} />
      <Sfx at={sub - 0.05} src={DSFX.click} vol={0.22} />
      <Sfx at={tap} src={DSFX.click} vol={0.34} />
      <Sfx at={close} src={DSFX.spark} vol={0.2} />
    </AbsoluteFill>
  );
};

// ─── ufQuantum: dive from a person to an ant to an atom into the Quantum Realm ──
const Ant: React.FC<{ s: number }> = ({ s }) => (
  <svg width={300 * s} height={200 * s} viewBox="0 0 300 200" style={{ overflow: "visible" }}>
    {[-1, 0, 1].map((k) => <path key={k} d={`M150 110 L${150 + k * 50} 160 L${150 + k * 80} 190`} stroke="#9FB3A8" strokeWidth={6} fill="none" />)}
    {[-1, 0, 1].map((k) => <path key={`b${k}`} d={`M150 110 L${150 + k * 50} 60 L${150 + k * 80} 30`} stroke="#9FB3A8" strokeWidth={6} fill="none" />)}
    <ellipse cx={70} cy={110} rx={60} ry={42} fill="#2E3A34" stroke={DD.glow} strokeWidth={3} />
    <ellipse cx={150} cy={110} rx={36} ry={26} fill="#2E3A34" stroke={DD.glow} strokeWidth={3} />
    <ellipse cx={215} cy={105} rx={34} ry={30} fill="#2E3A34" stroke={DD.glow} strokeWidth={3} />
    <path d="M235 82 Q260 40 290 34 M232 80 Q250 30 270 18" stroke="#9FB3A8" strokeWidth={4} fill="none" />
  </svg>
);
const Atom: React.FC<{ s: number; t: number }> = ({ s, t }) => (
  <svg width={400 * s} height={400 * s} viewBox="-200 -200 400 400" style={{ overflow: "visible", filter: `drop-shadow(0 0 16px ${DD.glow})` }}>
    {[0, 60, 120].map((r, i) => (
      <g key={i} transform={`rotate(${r})`}>
        <ellipse rx={180} ry={60} fill="none" stroke={`rgba(${RGB.glow},0.8)`} strokeWidth={4} />
        <circle cx={180 * Math.cos(t * 3 + i * 2)} cy={60 * Math.sin(t * 3 + i * 2)} r={12} fill="#fff" />
      </g>
    ))}
    <circle r={34} fill="rgb(255,120,90)" /><circle r={12} cx={-10} cy={-10} fill="rgba(255,255,255,0.5)" />
  </svg>
);
const UfQuantum: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const bt = arr<number>(props.beatTimes, [0.2, 1.4, 2.6, 3.8]);
  const labels = arr<string>(props.labels, ["A PERSON · 1.7 m", "AN ANT · 3 mm", "AN ATOM · 0.0000001 mm", "QUANTUM REALM"]);
  const stage = (i: number) => {
    const a = bt[i], b = bt[i + 1] ?? dur + 9;
    const inn = eo(seg(t, a - 0.35, a + 0.25));
    const grow = seg(t, b - 0.35, b + 0.3);
    return { show: t > a - 0.4 && t < b + 0.3, s: (0.35 + 0.65 * inn) * (1 + 9 * grow * grow), a: inn * (1 - grow) };
  };
  const nodes = [
    (s: number) => <Person x={0} y={0} s={2.6 * s} color="#4A5650" glow={DD.glow} />,
    (s: number) => <Ant s={1.6 * s} />,
    (s: number) => <Atom s={1.4 * s} t={t} />,
  ];
  const realm = eo(seg(t, (bt[3] ?? 3.8) - 0.3, (bt[3] ?? 3.8) + 0.5));
  const cur = bt.reduce((h, b, i) => (t >= b ? i : h), 0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Field seed={17} tint="200,140,255" />
      {realm > 0 && <AbsoluteFill style={{ opacity: realm }}><Fill media={str(props.media, "before/quantumania-quantum-realm-vista")} push={0.1} len={dur} filter="saturate(1.2)" /></AbsoluteFill>}
      {nodes.map((n, i) => {
        const st = stage(i);
        if (!st.show || st.a <= 0.01) return null;
        return <div key={i} style={{ position: "absolute", left: CX, top: i === 0 ? 470 + 195 * st.s : 470, opacity: st.a, transform: `translate(-50%, ${i === 0 ? "0" : "-50%"})`, display: "flex", justifyContent: "center" }}>{i === 0 ? <div style={{ position: "relative", width: 0, height: 0 }}>{n(st.s)}</div> : n(st.s)}</div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.08em", color: cur === 3 ? DD.glow : DD.white, textShadow: "0 4px 18px rgba(0,0,0,0.95)" }}>{labels[cur]}</div>
      {bt.slice(1).map((b, i) => <Sfx key={i} at={b - 0.3} src={WHOOSH[i % 4]} vol={0.14} />)}
      <Sfx at={bt[3] ?? 3.8} src={DSFX.shimmer} vol={0.22} />
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── timeline modes for Part 2: "graph" (time-travel loops + branches), "sacred" (prune), "burst", "tree" ──
type TMark = { x: number; label: string };
type TArc = { from: number; to: number; at: number; label?: string };
type TBranch = { x: number; at: number; label: string; up?: boolean; rgb?: string; media?: string };
const TimelineX: React.FC<{ props: Record<string, unknown>; dur: number }> = ({ props, dur }) => {
  const t = useT();
  const mode = str(props.mode);
  const bt = arr<number>(props.beatTimes, mode === "graph" ? [] : [0.6, 1.4, 2.2, 3.0]);
  const y0 = 600;
  const draw = eo(seg(t, 0.05, 0.8));
  const glow = (c: string) => ({ filter: `drop-shadow(0 0 10px ${c})` });
  let body: React.ReactNode = null;
  if (mode === "graph") {
    const marks = arr<TMark>(props.marks);
    const arcs = arr<TArc>(props.arcs).map((a, i) => ({ ...a, at: bt[i] ?? a.at }));
    const brs = arr<TBranch>(props.branches).map((b, i) => ({ ...b, at: bt[arcs.length + i] ?? b.at }));
    body = (
      <>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={120} y1={y0} x2={120 + 1680 * draw} y2={y0} stroke={DD.steel} strokeWidth={6} strokeLinecap="round" />
          {marks.map((m, i) => <circle key={i} cx={m.x} cy={y0} r={12} fill={DD.white} opacity={eo(seg(t, 0.3 + i * 0.15, 0.6 + i * 0.15))} />)}
          {arcs.map((a, i) => {
            const k = io(seg(t, a.at, a.at + 0.9));
            const h = 120 + Math.abs(a.from - a.to) * 0.25;
            const d = `M${a.from} ${y0 - 16} C ${a.from} ${y0 - h}, ${a.to} ${y0 - h}, ${a.to} ${y0 - 16}`;
            return <path key={i} d={d} stroke="rgb(90,170,255)" strokeWidth={5} fill="none" strokeDasharray="1600" strokeDashoffset={1600 * (1 - k)} opacity={k > 0 ? 1 : 0} style={glow("rgb(90,170,255)")} />;
          })}
          {brs.map((b, i) => {
            const k = eo(seg(t, b.at, b.at + 0.9));
            const dy = (b.up ? -1 : 1) * 230, c = `rgb(${b.rgb ?? RGB.glow})`;
            return <path key={i} d={`M${b.x} ${y0} C ${b.x + 120} ${y0}, ${b.x + 150} ${y0 + dy}, ${b.x + 300} ${y0 + dy} L ${b.x + 300 + 300 * k} ${y0 + dy}`} stroke={c} strokeWidth={6} fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - k)} opacity={k > 0 ? 1 : 0} style={glow(c)} />;
          })}
        </svg>
        {marks.map((m, i) => <Label key={i} t={t} text={m.label} x={m.x} y={y0 + 34} size={54} color={DD.white} at={0.3 + i * 0.15} />)}
        {arcs.map((a, i) => a.label ? <Label key={i} t={t} text={a.label} x={(a.from + a.to) / 2} y={y0 - 150 - Math.abs(a.from - a.to) * 0.19} size={44} color="rgb(90,170,255)" at={a.at + 0.5} /> : null)}
        {brs.map((b, i) => (
          <React.Fragment key={i}>
            {b.media && <Disc media={b.media} x={b.x + 300 + 300 * eo(seg(t, b.at, b.at + 0.9)) + 90} y={y0 + (b.up ? -1 : 1) * 230} r={70} rgb={b.rgb ?? RGB.glow} at={b.at + 0.6} t={t} />}
            <Label t={t} text={b.label} x={b.x + 330} y={y0 + (b.up ? -1 : 1) * 230 + (b.up ? -80 : 30)} size={48} color={`rgb(${b.rgb ?? RGB.glow})`} at={b.at + 0.4} anchor="l" />
          </React.Fragment>
        ))}
        {arcs.map((a, i) => <Sfx key={`a${i}`} at={a.at} src={WHOOSH[i % 4]} vol={0.14} />)}
        {brs.map((b, i) => <Sfx key={`b${i}`} at={b.at} src={DSFX.shimmer} vol={0.18} />)}
      </>
    );
  } else if (mode === "sacred") {
    const pr = [0, 1, 2, 3].map((i) => ({ x: 420 + i * 360, at: bt[i] ?? 0.6 + i * 0.7, up: i % 2 === 0 }));
    body = (
      <>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={120} y1={y0} x2={120 + 1680 * draw} y2={y0} stroke="rgb(255,190,70)" strokeWidth={8} strokeLinecap="round" style={glow("rgb(255,190,70)")} />
          {pr.map((p, i) => {
            const g = eo(seg(t, p.at, p.at + 0.4)), cut = seg(t, p.at + 0.55, p.at + 0.9);
            const dy = (p.up ? -1 : 1) * 150;
            return (
              <g key={i} opacity={g * (1 - cut)}>
                <path d={`M${p.x} ${y0} C ${p.x + 80} ${y0}, ${p.x + 90} ${y0 + dy}, ${p.x + 200} ${y0 + dy}`} stroke={DD.alertGlow} strokeWidth={5} fill="none" style={glow(DD.alertGlow)} />
                {t > p.at + 0.45 && <text x={p.x + 90} y={y0 + dy * 0.6 + 16} fill="#fff" fontSize={56} fontFamily="sans-serif" textAnchor="middle">✂</text>}
              </g>
            );
          })}
        </svg>
        <Label t={t} text={str(props.word, "THE SACRED TIMELINE")} x={CX} y={y0 + 230} size={70} color="rgb(255,190,70)" at={0.3} />
        {pr.map((p, i) => <Sfx key={i} at={p.at + 0.55} src={DSFX.slashA} vol={0.16} />)}
      </>
    );
  } else if (mode === "burst") {
    const at = bt[0] ?? 0.8;
    const k = eo(seg(t, at, at + 1.4));
    body = (
      <>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={120} y1={540} x2={120 + 700 * draw} y2={540} stroke="rgb(255,190,70)" strokeWidth={8} strokeLinecap="round" style={glow("rgb(255,190,70)")} />
          {new Array(22).fill(0).map((_, i) => {
            const dy = (i - 10.5) * 44 * (1 + 0.5 * rnd(i, 4));
            const c = ["90,170,255", "255,106,92", RGB.glow, "200,140,255", "255,200,90"][i % 5];
            return <path key={i} d={`M820 540 C 1000 540, 1100 ${540 + dy}, 1820 ${540 + dy * 1.3}`} stroke={`rgb(${c})`} strokeWidth={4} fill="none" strokeDasharray="1300" strokeDashoffset={1300 * (1 - Math.min(1, k * (1.2 - 0.3 * rnd(i, 6))))} opacity={k > 0 ? 0.9 : 0} style={glow(`rgb(${c})`)} />;
          })}
          <circle cx={820} cy={540} r={20 + 30 * seg(t, at, at + 0.3) * (1 - seg(t, at + 0.3, at + 1))} fill="#fff" opacity={t > at ? 1 : 0} />
        </svg>
        <Label t={t} text={str(props.cause, "HE WHO REMAINS DIES")} x={470} y={420} size={50} color={DD.alertGlow} at={Math.max(0.2, at - 0.5)} />
        <Label t={t} text={str(props.word, "COUNTLESS BRANCHES")} x={CX} y={90} size={100} color={DD.white} at={at + 0.6} />
        <Flash at={at} k={0.3} />
        <Sfx at={at} src={DSFX.glitch} vol={0.22} />
        <Sfx at={at + 0.1} src={DSFX.shimmer} vol={0.2} />
      </>
    );
  } else {
    // tree: the branches gather into one trunk, held by Loki
    const at = bt[0] ?? 0.6;
    const k = io(seg(t, at, at + 1.6));
    const cx = CX, by = 900;
    body = (
      <>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {new Array(18).fill(0).map((_, i) => {
            const ex = 160 + i * (1600 / 17), ey = 150 + 80 * rnd(i, 2);
            const sx = lerp(ex, cx + (i - 8.5) * 6, k), sy = lerp(ey + 300, by - 120, k);
            return <path key={i} d={`M${ex} ${ey} C ${ex} ${ey + 200}, ${sx} ${sy - 150}, ${sx} ${sy} L ${cx + (i - 8.5) * 4} ${by}`} stroke={`rgb(${["73,209,139", "120,230,170", "60,180,120"][i % 3]})`} strokeWidth={4} fill="none" opacity={eo(seg(t, 0.05 + i * 0.03, 0.5 + i * 0.03))} style={glow(DD.glow)} />;
          })}
        </svg>
        <Disc media={str(props.media, "before/loki-s2-temporal-loom")} x={cx} y={by - 10} r={95} rgb={RGB.glow} at={at + 1.2} t={t} />
        <Label t={t} text={str(props.word, "GOD OF STORIES")} x={CX} y={60} size={100} color={DD.glow} at={at + 1.5} />
        <Sfx at={at + 1.2} src={DSFX.shimmer} vol={0.22} />
      </>
    );
  }
  return (
    <AbsoluteFill>
      <Field seed={53} tint={mode === "sacred" || mode === "burst" ? "255,190,70" : RGB.glow} />
      {body}
      {str(props.word) && mode === "graph" && <Label t={t} text={str(props.word)} x={CX} y={110} size={96} color={DD.white} at={0.2} />}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} until={dur} />}
    </AbsoluteFill>
  );
};

// ─── universes for Part 2: "cross" (people from other universes come in), "incursion", "battleworld" ──
const EarthsX: React.FC<{ props: Record<string, unknown>; dur: number }> = ({ props }) => {
  const t = useT();
  const mode = str(props.mode);
  const earths = arr<Earth>(props.earths);
  const bt = arr<number>(props.beatTimes, [0.8, 1.8, 2.8]);
  const orb = (x: number, y: number, r: number, e: Earth | undefined, rgb: string, a: number, key: React.Key, extra?: React.CSSProperties) => (
    <div key={key} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", opacity: a, boxShadow: `0 0 60px rgba(${rgb},0.6), inset 0 0 ${r * 0.5}px rgba(${rgb},0.55), 0 0 0 4px rgba(${rgb},0.9)`, background: `radial-gradient(circle at 35% 30%, rgba(${rgb},0.55), rgba(${rgb},0.12) 55%, rgba(2,4,3,0.95) 100%)`, ...extra }}>
      {e?.media && <Img src={staticFile(stillOf(e.media))} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: e.pos ?? "50% 40%", opacity: 0.85, mixBlendMode: "screen" }} />}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.35), transparent 35%)" }} />
    </div>
  );
  let body: React.ReactNode = null;
  if (mode === "cross") {
    const [home, ...others] = earths;
    body = (
      <>
        {home && orb(1330, 470, 290, home, home.rgb, eo(seg(t, 0.05, 0.5)), "h")}
        {home && <Label t={t} text={home.id} x={1330} y={790} size={64} color={`rgb(${home.rgb})`} at={0.3} />}
        {others.map((o, i) => {
          const y = others.length === 1 ? 470 : 260 + i * 420;
          const c = o.chips?.[0];
          const k = io(seg(t, bt[i] ?? 0.8 + i, (bt[i] ?? 0.8 + i) + 1.0));
          return (
            <React.Fragment key={i}>
              {orb(380, y, 150, o, o.rgb, eo(seg(t, 0.15 + i * 0.15, 0.6 + i * 0.15)), `o${i}`)}
              <Label t={t} text={o.id} x={380} y={y + 165} size={44} color={`rgb(${o.rgb})`} at={0.4 + i * 0.15} />
              {c && <Disc media={c.media} x={lerp(380, 1180 + i * 260, k)} y={lerp(y, 420 + i * 120, k)} r={68} rgb={o.rgb} at={(bt[i] ?? 0.8 + i) - 0.2} t={t} />}
              {c && <Label t={t} text={c.name} x={1180 + i * 260} y={500 + i * 120} size={40} color={DD.white} at={(bt[i] ?? 0.8 + i) + 0.9} />}
              <Sfx at={bt[i] ?? 0.8 + i} src={WHOOSH[i % 4]} vol={0.16} />
            </React.Fragment>
          );
        })}
      </>
    );
  } else if (mode === "incursion") {
    const [a, b] = earths;
    const hit = bt[0] ?? 1.2, boom = bt[1] ?? hit + 1.4;
    const k = io(seg(t, 0.1, hit));
    const brk = seg(t, boom, boom + 1.2);
    const sh = t > hit && t < boom ? Math.sin(t * 60) * 4 * (1 - seg(t, hit, boom)) : 0;
    body = (
      <>
        {brk < 1 && orb(lerp(470, 735, k) + sh, 480, 225, a, a?.rgb ?? "90,170,255", 1 - brk, "a", { transform: `scale(${1 - 0.3 * brk})` })}
        {brk < 1 && orb(lerp(1450, 1185, k) - sh, 480, 225, b, b?.rgb ?? "255,106,92", 1 - brk, "b", { transform: `scale(${1 - 0.3 * brk})` })}
        {t > hit && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <path d={`M960 ${480 - 260 * eo(seg(t, hit, hit + 0.4))} L948 420 L972 470 L950 520 L968 ${480 + 260 * eo(seg(t, hit, hit + 0.4))}`} stroke="#fff" strokeWidth={6} fill="none" opacity={1 - brk} style={{ filter: `drop-shadow(0 0 16px ${DD.alertGlow})` }} />
          </svg>
        )}
        {brk > 0 && new Array(40).fill(0).map((_, i) => {
          const ang = rnd(i, 3) * Math.PI * 2, d = 120 + 700 * brk * (0.4 + rnd(i, 4));
          return <div key={i} style={{ position: "absolute", left: CX + Math.cos(ang) * d, top: 480 + Math.sin(ang) * d * 0.7, width: 10 + 18 * rnd(i, 5), height: 6 + 10 * rnd(i, 6), background: i % 2 ? "rgb(90,170,255)" : DD.alertGlow, opacity: 1 - brk, transform: `rotate(${ang * 90}deg)` }} />;
        })}
        {a && <Label t={t} text={a.id} x={470} y={760} size={52} color={`rgb(${a.rgb})`} at={0.2} />}
        {b && <Label t={t} text={b.id} x={1450} y={760} size={52} color={`rgb(${b.rgb})`} at={0.3} />}
        <Label t={t} text={str(props.word, "INCURSION")} x={CX} y={90} size={130} color={DD.alertGlow} at={hit + 0.1} />
        {brk > 0.3 && <Label t={t} text={str(props.after, "BOTH WORLDS DESTROYED")} x={CX} y={460} size={72} color={DD.white} at={boom + 0.4} />}
        <Flash at={hit} k={0.35} tone="alert" />
        <Sfx at={hit} src={DSFX.hitA} vol={0.28} />
        <Sfx at={boom} src={DSFX.glitch} vol={0.24} />
      </>
    );
  } else {
    // battleworld: universe fragments stitch into one patchwork world
    const k = io(seg(t, bt[0] ?? 0.6, (bt[0] ?? 0.6) + 1.6));
    const cols = ["90,170,255", "255,106,92", RGB.glow, "200,140,255", "255,200,90", "120,220,255", "255,150,40"];
    body = (
      <>
        {cols.map((c, i) => {
          const ang = (i / cols.length) * Math.PI * 2;
          const x = lerp(CX + Math.cos(ang) * 720, CX, k), y = lerp(500 + Math.sin(ang) * 380, 500, k);
          const r = lerp(90, 260, k);
          return (
            <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `rgba(${c},0.85)`, opacity: eo(seg(t, 0.05 + i * 0.06, 0.4 + i * 0.06)), clipPath: k > 0.9 ? `polygon(50% 50%, ${50 + 70 * Math.cos(ang - 0.45)}% ${50 + 70 * Math.sin(ang - 0.45)}%, ${50 + 70 * Math.cos(ang + 0.45)}% ${50 + 70 * Math.sin(ang + 0.45)}%)` : undefined, boxShadow: `0 0 40px rgba(${c},0.6)` }} />
          );
        })}
        {k > 0.9 && <div style={{ position: "absolute", left: CX - 262, top: 238, width: 524, height: 524, borderRadius: "50%", boxShadow: `0 0 0 5px ${DD.steel}, 0 0 80px rgba(${RGB.glow},0.5), inset -60px -60px 120px rgba(0,0,0,0.6)`, opacity: eo(seg(t, (bt[0] ?? 0.6) + 1.5, (bt[0] ?? 0.6) + 1.9)) }} />}
        {str(props.media) && <Disc media={str(props.media)} x={CX} y={500} r={110} rgb={RGB.glow} at={bt[1] ?? 2.6} t={t} />}
        <Label t={t} text={str(props.word, "BATTLEWORLD")} x={CX} y={820} size={110} color={DD.white} at={(bt[0] ?? 0.6) + 1.6} />
        <Sfx at={(bt[0] ?? 0.6) + 1.5} src={DSFX.stingA} vol={0.26} />
      </>
    );
  }
  return (
    <AbsoluteFill>
      <Field seed={num(props.seed, 5)} tint={mode === "incursion" ? RGB.alertGlow : RGB.glow} />
      {body}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufCollect: Doom pulls heroes toward him ──────────────────────────────
const UfCollect: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const cards = arr<Member>(props.cards);
  const bt = arr<number>(props.beatTimes);
  return (
    <AbsoluteFill>
      <Field seed={43} tint={RGB.glow} />
      <Disc media={str(props.center, "before/doomsday-doom-mask-lightning")} x={CX} y={500} r={190} rgb={RGB.glow} at={0.1} t={t} />
      <Label t={t} text={str(props.word, "DOOM COLLECTS")} x={CX} y={60} size={96} color={DD.white} at={0.2} />
      {cards.map((c, i) => {
        const ang = ([-155, -25, 155, 25][i % 4] * Math.PI) / 180;
        const a = bt[i] ?? 0.4 + i * 0.7;
        const k = io(seg(t, a + 0.5, a + 1.3));
        const R = lerp(820, 430, k);
        const x = CX + Math.cos(ang) * R, y = 500 + Math.sin(ang) * R * 0.72;
        return (
          <React.Fragment key={i}>
            <Disc media={c.media} x={x} y={y} r={lerp(105, 80, k)} rgb={k > 0.9 ? RGB.glow : RGB.steel} at={a} t={t} gray={0.5 * k} />
            <Label t={t} text={c.name} x={x} y={y + lerp(115, 90, k)} size={lerp(44, 36, k)} color={DD.white} at={a + 0.1} />
            <Sfx at={a + 0.5} src={WHOOSH[i % 4]} vol={0.14} />
          </React.Fragment>
        );
      })}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufDossier: a classified file on one character ────────────────────────
const UfDossier: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const rows = arr<{ k: string; v: string }>(props.rows);
  const bt = arr<number>(props.beatTimes);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ left: -200, right: 860 }}><Fill media={str(props.media, "before/doomsday-doom-mask-lightning")} pos={str(props.pos, "50% 40%")} push={0.06} len={dur} filter="brightness(0.85) saturate(0.9)" /></AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, transparent 30%, rgba(4,6,5,0.96) 46%)" }} />
      <div style={{ position: "absolute", left: 900, top: 200, width: 900, opacity: eo(seg(t, 0.1, 0.5)) }}>
        <div style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.2em", color: DD.alertGlow, border: `3px solid ${DD.alertGlow}`, padding: "6px 16px 0", transform: `rotate(-3deg) scale(${1.3 - 0.3 * expo(seg(t, 0.2, 0.5))})` }}>{str(props.stamp, "FILE · CLASSIFIED")}</div>
        <div style={{ marginTop: 26, fontFamily: ddFonts.display, fontSize: 120, lineHeight: 0.95, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{str(props.title, "DOCTOR DOOM")}</div>
        <div style={{ height: 4, width: 760 * eo(seg(t, 0.4, 0.9)), background: DD.glow, boxShadow: `0 0 12px ${DD.glow}`, margin: "12px 0 24px" }} />
        {rows.map((r, i) => {
          const a = eo(seg(t, bt[i] ?? 0.6 + i * 0.6, (bt[i] ?? 0.6 + i * 0.6) + 0.35));
          return (
            <div key={i} style={{ display: "flex", gap: 22, alignItems: "baseline", marginBottom: 16, opacity: a, transform: `translateX(${(1 - a) * 30}px)` }}>
              <div style={{ width: 210, fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.12em", color: DD.glow }}>{r.k}</div>
              <div style={{ fontFamily: ddFonts.display, fontSize: 62, letterSpacing: "0.04em", color: DD.white }}>{r.v}</div>
            </div>
          );
        })}
      </div>
      {rows.map((_, i) => (bt[i] !== undefined ? <Sfx key={i} at={bt[i]} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.26} /> : null))}
      <Sfx at={0.2} src={DSFX.lock} vol={0.22} />
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufQuestions: the big questions, one card per spoken question; "poll" = comment prompt ──
const UfQuestions: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const bt = arr<number>(props.beatTimes);
  if (str(props.mode) === "poll") {
    const opts = arr<{ media: string; name: string; rgb: string }>(props.options);
    const cm = num(props.commentAt, 2.4);
    return (
      <AbsoluteFill>
        <Field seed={77} />
        <Label t={t} text={str(props.word, "WHO ARE YOU MOST EXCITED FOR?")} x={CX} y={70} size={84} color={DD.white} at={0.1} />
        {opts.map((o, i) => {
          const a = bt[i] ?? 0.4 + i * 0.4;
          const p = expo(seg(t, a, a + 0.45));
          const x = CX + (i - (opts.length - 1) / 2) * 560;
          return (
            <div key={i} style={{ position: "absolute", left: x - 250, top: 200, width: 500, height: 520, opacity: p, transform: `translateY(${(1 - p) * 60}px)`, border: `4px solid rgb(${o.rgb})`, boxShadow: `0 0 40px rgba(${o.rgb},0.45)`, overflow: "hidden", background: "#000" }}>
              <Img src={staticFile(stillOf(o.media))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "80px 10px 18px", background: "linear-gradient(transparent, rgba(4,6,5,0.95))", textAlign: "center", fontFamily: ddFonts.display, fontSize: 66, letterSpacing: "0.06em", color: `rgb(${o.rgb})` }}>{o.name}</div>
            </div>
          );
        })}
        {t > cm && (
          <div style={{ position: "absolute", left: CX - 330, top: 760, width: 660, height: 120, borderRadius: 60, background: DD.glow, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, opacity: eo(seg(t, cm, cm + 0.3)), transform: `scale(${1.2 - 0.2 * expo(seg(t, cm, cm + 0.4))})`, boxShadow: `0 0 50px rgba(${RGB.glow},0.6)` }}>
            <svg width={60} height={60} viewBox="0 0 24 24"><path fill={DD.void} d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /></svg>
            <span style={{ fontFamily: ddFonts.display, fontSize: 70, letterSpacing: "0.08em", color: DD.void }}>{str(props.cta, "COMMENT BELOW")}</span>
          </div>
        )}
        {opts.map((o, i) => <Sfx key={i} at={bt[i] ?? 0.4 + i * 0.4} src={WHOOSH[i % 4]} vol={0.14} />)}
        <Sfx at={cm} src={DSFX.spark} vol={0.24} />
        {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} y={960} />}
      </AbsoluteFill>
    );
  }
  const items = arr<string>(props.items);
  const cur = bt.reduce((h, b, i) => (t >= b ? i : h), -1);
  const shown = Math.max(0, cur);
  const q = items[shown] ?? "";
  const k = expo(seg(t, bt[shown] ?? 0, (bt[shown] ?? 0) + 0.5));
  return (
    <AbsoluteFill>
      <Field seed={73} />
      <Label t={t} text={str(props.word, "THE BIG QUESTIONS")} x={CX} y={60} size={80} color={DD.glow} at={0.1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", gap: 18 }}>
        {items.map((_, i) => (
          <div key={i} style={{ width: 64, height: 64, borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.display, fontSize: 42, color: i <= cur ? DD.void : DD.steel, background: i === cur ? DD.glow : i < cur ? DD.steel : "transparent", border: `3px solid ${i <= cur ? DD.glow : DD.steelDim}` }}>{i + 1}</div>
        ))}
      </div>
      {cur >= 0 && (
        <div style={{ position: "absolute", left: 200, right: 200, top: 300, height: 520, display: "flex", alignItems: "center", justifyContent: "center", gap: 50, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 340, lineHeight: 0.8, color: DD.glow, textShadow: `0 0 50px rgba(${RGB.glow},0.5)` }}>{shown + 1}</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: q.length > 40 ? 92 : 110, lineHeight: 1.02, letterSpacing: "0.03em", color: DD.white, maxWidth: 1100, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>{q}</div>
        </div>
      )}
      {bt.map((b, i) => <Sfx key={i} at={b} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.3} />)}
      {str(props.en) && <Sub en={str(props.en)} hl={arr<string>(props.hl)} at={num(props.capAt, 0.4)} />}
    </AbsoluteFill>
  );
};

// ─── ufEnd: clean end screen (room for YouTube end-screen elements), music only ──
const UfEnd: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const p = eo(seg(t, 0.2, 1.0));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 0.4 * p }}><Fill media={str(props.media, "before/doomsday-doom-throne")} push={0.06} len={dur} filter="blur(6px) brightness(0.55) grayscale(0.3)" /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(70% 65% at 50% 50%, rgba(4,6,5,0.2), rgba(4,6,5,0.9))" }} />
      <SteelTitle text={str(props.title, "SEE YOU IN DOOMSDAY")} x={CX} y={110} size={130} at={0.3} tracking={0.05} />
      <div style={{ position: "absolute", left: 180, top: 380, width: 900, height: 506, border: `3px solid rgba(${RGB.glow},${0.6 * p})`, boxShadow: `0 0 40px rgba(${RGB.glow},0.2)` }} />
      <Label t={t} text={str(props.next, "WATCH NEXT")} x={630} y={310} size={52} color={DD.glow} at={0.6} />
      <div style={{ position: "absolute", left: 1330, top: 440, width: 380, height: 380, borderRadius: "50%", border: `3px solid rgba(${RGB.glow},${0.6 * p})`, boxShadow: `0 0 40px rgba(${RGB.glow},0.2)` }} />
      <Label t={t} text={str(props.sub, "SUBSCRIBE")} x={1520} y={310} size={52} color={DD.glow} at={0.7} />
      <Sfx at={0.3} src={DSFX.shimmer} vol={0.2} />
    </AbsoluteFill>
  );
};

const UfTimelineAll: React.FC<SceneProps> = (p) => (["graph", "sacred", "burst", "tree"].includes(str(p.props.mode)) ? <TimelineX props={p.props} dur={p.dur} /> : <UfTimeline {...p} />);
const UfEarthsAll: React.FC<SceneProps> = (p) => (["cross", "incursion", "battleworld"].includes(str(p.props.mode)) ? <EarthsX props={p.props} dur={p.dur} /> : <UfEarths {...p} />);

export const ULTIMATE_SCENES = {
  ufSpeed: UfSpeed,
  ufQuantum: UfQuantum,
  ufCollect: UfCollect,
  ufDossier: UfDossier,
  ufQuestions: UfQuestions,
  ufEnd: UfEnd,
  ufFilm: UfFilm,
  ufScene: UfScene,
  ufTitle: UfTitle,
  ufEarths: UfEarthsAll,
  ufRights: UfRights,
  ufMutants: UfMutants,
  ufVersus: UfVersus,
  ufTeam: UfTeam,
  ufTimeline: UfTimelineAll,
  ufStones: UfStones,
  ufSnap: UfSnap,
  ufIntro: UfIntro,
};
