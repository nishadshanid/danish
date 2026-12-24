import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { c01, DoomBg, DoomCap, DoomFrame, DoomLockup, DoomTitleCard, JourneyTitleCard, eo, expo, Flash, FlipCounter, io, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, titleCardTimes, useT } from "../../series/doomsday/kit";
import { StickStage, type StickSpec } from "../../series/doomsday/stick";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT, toneHex, toneRgb, type Tone } from "../../series/doomsday/tokens";
import { WATCHLIST } from "../../series/doomsday/watchlist";
import type { SceneProps } from "./index";

/* DOOMSDAY COUNTDOWN — recap episode scenes (film recaps and character journeys). Everything is driven by props,
   so a new episode is a new story JSON plus media in public/doomsday/<episode>/.
   Media keys: "xmen-2000/logan" → clip doomsday/xmen-2000/logan.mp4 with still logan.jpg as fallback;
   a key ending in .jpg/.png is a still only. Everything is centred on x = 540; pictures may be 840 wide,
   text stays within 760 (x 160–920) and between y 350 and 1440. Shots with action take a `stick` prop
   (src/series/doomsday/stick.tsx): stick figures with the characters' heads act it out under the clip. */

const CX = 540;
const CW = 760;
const Cap: typeof DoomCap = (p) => <DoomCap x={CX} w={CW} {...p} />;
const stickOf = (v: unknown) => (v && typeof v === "object" && Array.isArray((v as StickSpec).actors) ? (v as StickSpec) : undefined);
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
const tone = (v: unknown): Tone => (v === "alert" || v === "steel" ? v : "green");
const med = (k: unknown): { src?: string; clip?: string } => {
  if (typeof k !== "string" || !k) return {};
  const base = `doomsday/${k}`;
  return /\.(jpg|png)$/.test(k) ? { src: base } : { clip: `${base}.mp4`, src: `${base}.jpg` };
};
const still = (k: unknown) => (typeof k === "string" ? (/\.(jpg|png)$/.test(k) ? `doomsday/${k}` : `doomsday/${k}.jpg`) : undefined);

const Cam: React.FC<{ hit?: number; amp?: number; push?: number; children: React.ReactNode }> = ({ hit = -9, amp = 14, push = 0.025, children }) => {
  const t = useT();
  return <AbsoluteFill style={{ transform: `translate(${shake(t, hit, amp)}px, ${shake(t, hit + 0.02, amp * 0.7)}px) scale(${1 + push * Math.min(1, t / 7)})` }}>{children}</AbsoluteFill>;
};

/** Slammed, rotated stamp (verdicts: PLAN FAILED). */
export const Stamp: React.FC<{ text: string; at: number; x?: number; y: number; size?: number; tone?: Tone }> = ({ text, at, x = CX, y, size = 120, tone: tn = "alert" }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.28));
  const hex = toneHex(tn);
  return (
    <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, textAlign: "center", zIndex: 7, transform: `rotate(-7deg) scale(${2.4 - 1.4 * p})`, opacity: Math.min(1, p * 2) }}>
      <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.08em", color: hex, border: `8px solid ${hex}`, padding: `${size * 0.14}px ${size * 0.3}px ${size * 0.04}px`, background: "rgba(4,6,5,0.78)", textShadow: `0 0 30px rgba(${toneRgb(tn)},0.7)`, boxShadow: `0 0 50px rgba(${toneRgb(tn)},0.45), inset 0 0 30px rgba(${toneRgb(tn)},0.25)` }}>{text}</span>
    </div>
  );
};

/** Name plate under a character frame: steel name, green alias, small power line. */
const Plate: React.FC<{ x: number; y: number; w: number; name: string; alias?: string; power?: string; at: number; size?: number; tone?: Tone; align?: "center" | "left" }> = ({ x, y, w, name, alias, power, at, size = 84, tone: tn = "green", align = "center" }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.5));
  const q = eo(seg(t, at + 0.25, at + 0.7));
  const hex = toneHex(tn);
  return (
    <div style={{ position: "absolute", left: align === "center" ? x - w / 2 : x, width: w, top: y, textAlign: align, zIndex: 5 }}>
      <div style={{ overflow: "hidden", paddingTop: 6 }}>
        <div style={{ transform: `translateY(${(1 - p) * 105}%)`, fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.05em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 0 rgba(0,0,0,0.6))" }}>{name}</div>
      </div>
      {alias && <div style={{ marginTop: 6, opacity: q, fontFamily: ddFonts.display, fontSize: size * 0.56, lineHeight: 1.05, letterSpacing: "0.14em", color: hex, textShadow: `0 0 18px rgba(${toneRgb(tn)},0.6)` }}>{alias}</div>}
      {power && (
        <div style={{ marginTop: 12, opacity: q, transform: `translateY(${(1 - q) * 10}px)`, display: "inline-block", fontFamily: ddFonts.display, fontSize: size * 0.42, lineHeight: 1.1, letterSpacing: "0.14em", color: DD.white, padding: `${size * 0.09}px ${size * 0.2}px ${size * 0.04}px`, border: `2px solid rgba(${RGB.steel},0.5)`, background: "rgba(4,6,5,0.8)" }}>{power}</div>
      )}
    </div>
  );
};

// ─── hook: one poster and a question ─────────────────────────────────────
const RcHook: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const at = num(props.at, 0.25);
  const q = num(props.askAt, 2.2);
  return (
    <AbsoluteFill>
      <DoomBg seed={21} />
      <Cam hit={at + 0.1} amp={10}>
        <DoomFrame x={CX} y={770} w={560} h={820} at={at} src={still(props.media)} raw pos="50% 20%" kb={1.2} label={str(props.label, "")} sub={str(props.sub, "") || undefined} />
        {t >= q && (
          <div style={{ position: "absolute", left: CX + 190, top: 300, fontFamily: ddFonts.display, fontSize: 330, lineHeight: 1, color: DD.glow, textShadow: `0 0 50px rgba(${RGB.glow},0.7), 0 10px 0 rgba(0,0,0,0.6)`, transform: `rotate(${12 - 6 * expo(seg(t, q, q + 0.4))}deg) scale(${expo(seg(t, q, q + 0.4))})`, zIndex: 6 }}>?</div>
        )}
      </Cam>
      <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1270} at={at + 0.5} size={62} />
      <Sfx at={at} src={DSFX.whooshB} vol={0.35} />
      <Sfx at={q} src={DSFX.click} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── rewind: a year dial runs back while the known posters fall away ─────
const RcRewind: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const from = num(props.from, 2008), to = num(props.to, 2000);
  const a = num(props.startAt, 1.3), b = num(props.endAt, Math.min(dur - 2.2, a + 2.6));
  const n = Math.abs(from - to);
  const values = [{ at: -1, v: from }, ...new Array(n).fill(0).map((_, i) => ({ at: a + ((i + 1) / n) * (b - a) - (b - a) / n, v: from + (to > from ? i + 1 : -(i + 1)) }))];
  const posters = arr<string>(props.posters);
  const hit = values[values.length - 1].at + 0.2;
  return (
    <AbsoluteFill>
      <DoomBg seed={22} mood={t > a && t < hit ? "storm" : "calm"} />
      <Cam hit={hit} amp={12}>
        {posters.map((k, i) => {
          const off = a + (i / Math.max(1, posters.length)) * (b - a) * 0.8;
          const g = io(seg(t, off, off + 0.7));
          const x = CX + (i - (posters.length - 1) / 2) * 290;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, opacity: 1 - 0.65 * g, transform: `translate(${(i - 1) * 40 * g}px, ${-90 * g}px) scale(${1 - 0.25 * g}) rotate(${(i - 1) * 6 * g}deg)`, transformOrigin: `${x}px 640px` }}>
              <DoomFrame x={x} y={640} w={260} h={390} at={0.12 + i * 0.1} src={still(k)} raw gray={g} enter="up" float={false} brackets={false} />
            </div>
          );
        })}
        <FlipCounter x={CX} y={1040} size={230} digits={4} values={values} flip={0.16} />
        <Shock at={hit} x={CX} y={1040} />
      </Cam>
      <Flash at={hit} k={0.4} />
      <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1235} at={hit + 0.15} size={62} />
      {values.slice(1).map((v, i) => (
        <Sfx key={i} at={v.at} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.3 + 0.03 * i} />
      ))}
      <Sfx at={hit - 0.18} src={DSFX.stingB} vol={0.6} />
    </AbsoluteFill>
  );
};

/** Rising embers (Phoenix moments): deterministic sparks drifting up with a flicker; `at` = when they burst. */
const Embers: React.FC<{ at: number; n?: number; seed?: number }> = ({ at, n = 46, seed = 7 }) => {
  const t = useT();
  if (t < at - 0.6) return null;
  const rnd = (i: number, k: number) => {
    const x = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const burst = expo(seg(t, at, at + 0.5));
  return (
    <AbsoluteFill style={{ zIndex: 6, pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const life = 1.6 + 1.8 * rnd(i, 1);
        const ph = ((t - at + 4 + rnd(i, 2) * life) % life) / life;
        const x = 140 + 800 * rnd(i, 3) + 60 * Math.sin((t + i) * (0.8 + rnd(i, 4)));
        const y = 1500 - ph * (900 + 500 * rnd(i, 5));
        const s = 4 + 10 * rnd(i, 6);
        const a = burst * Math.sin(Math.PI * ph) * (0.55 + 0.45 * Math.sin(t * 13 + i));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: rnd(i, 7) > 0.5 ? "#FFC46B" : "#FF6A3C", boxShadow: `0 0 ${s * 2.5}px ${s * 0.8}px rgba(255,120,40,0.75)`, opacity: Math.max(0, a) }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 90%, rgba(255,90,30,0.32), rgba(255,90,30,0) 70%)", opacity: burst * (0.75 + 0.25 * Math.sin(t * 7)), mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

// ─── film title: steel title slam over the poster (fire: Phoenix variant with embers; quiet: no built-in sounds) ───
const RcFilmTitle: React.FC<SceneProps> = ({ props }) => {
  const slam = num(props.slamAt, 0.55);
  const fire = props.fire === true;
  const tn: Tone = fire ? "alert" : "green";
  return (
    <AbsoluteFill>
      <DoomBg seed={23} mood="storm" tone={fire ? "alert" : "green"} />
      <Cam hit={slam + 0.05} amp={22}>
        <DoomFrame x={CX} y={1030} w={500} h={740} at={0.1} src={still(props.media)} raw pos={str(props.pos, "50% 30%")} kb={1.3} tone={tn} />
        <SteelTitle text={str(props.title, "X-MEN")} x={CX} y={372} size={num(props.size, 300)} at={slam} tracking={0.04} tone={tn} />
        {str(props.title2, "") && <SteelTitle text={str(props.title2, "")} x={CX} y={372 + num(props.size, 300) * 0.98} size={num(props.size2, num(props.size, 300) * 0.62)} at={num(props.slam2At, slam + 0.35)} tracking={0.08} tone={tn} />}
        <Shock at={slam + 0.05} x={CX} y={520} r={1100} tone={tn} />
        <Tag text={str(props.tag, "")} x={CX} y={1404} at={slam + 0.5} size={40} fill tone={tn} />
      </Cam>
      {fire && <Embers at={slam} />}
      <Flash at={slam + 0.05} k={0.6} tone={tn} />
      {props.quiet !== true && <Sfx at={Math.max(0, slam - 0.5)} src={DSFX.riserShort} vol={0.3} />}
      {props.quiet !== true && <Sfx at={slam} src={DSFX.stingA} vol={0.7} />}
    </AbsoluteFill>
  );
};

// ─── episode card: which watch-list title this is ────────────────────────
const RcEpisode: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const n = num(props.n, 1);
  const w = WATCHLIST[n - 1];
  const p = expo(seg(t, 0.15, 0.7));
  const TW = 148, TH = 222, G = 14;
  return (
    <AbsoluteFill>
      <DoomBg seed={24} />
      <Tag text={str(props.phase, "MARVEL'S OFFICIAL WATCHLIST")} x={CX} y={395} at={0.1} size={34} />
      <div style={{ position: "absolute", left: CX - 420, width: 840, top: 440, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 22, opacity: Math.min(1, p * 2), transform: `scale(${1.5 - 0.5 * p})`, transformOrigin: "50% 60%" }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 330, lineHeight: 0.9, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 10px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 40px rgba(${RGB.glow},0.4))` }}>{String(n).padStart(2, "0")}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 110, lineHeight: 1, color: DD.glow, paddingBottom: 26, letterSpacing: "0.04em" }}>/ {WATCHLIST.length}</div>
      </div>
      {/* the list as a strip: this title lit, the rest waiting */}
      <div style={{ position: "absolute", left: CX - (5 * TW + 4 * G) / 2, top: 800, width: 5 * TW + 4 * G, display: "flex", gap: G }}>
        {WATCHLIST.slice(0, 5).map((it, i) => {
          const q = eo(seg(t, 0.5 + i * 0.08, 0.9 + i * 0.08));
          const on = it.n === n;
          return (
            <div key={i} style={{ position: "relative", width: TW, height: TH, opacity: q, transform: `translateY(${(1 - q) * 30}px) scale(${on ? 1.06 : 1})`, border: `2px solid ${on ? DD.glow : `rgba(${RGB.steel},0.35)`}`, boxShadow: on ? `0 0 34px rgba(${RGB.glow},0.6)` : undefined, background: "#000", overflow: "hidden" }}>
              <Img src={staticFile(it.poster)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: on ? "none" : "grayscale(1) brightness(0.4)" }} />
              <div style={{ position: "absolute", left: 0, top: 0, padding: "4px 9px 0", background: on ? DD.glow : "rgba(4,6,5,0.85)", color: on ? DD.void : DD.steel, fontFamily: ddFonts.display, fontSize: 28, lineHeight: 1.1 }}>{String(it.n).padStart(2, "0")}</div>
            </div>
          );
        })}
      </div>
      <SteelTitle text={`${w.title.toUpperCase()} · ${w.year}`} x={CX} y={1075} size={96} at={0.75} slam={false} tracking={0.06} />
      <Tag text={str(props.kind, "FULL MOVIE RECAP")} x={CX} y={1215} at={1.05} size={42} fill />
      <Cap en={str(props.en, "")} ml={str(props.ml, "") || undefined} hl={arr<string>(props.hl)} y={1275} at={1.3} size={50} />
      <Sfx at={0.15} src={DSFX.stingB} vol={0.5} />
      <Sfx at={1.05} src={DSFX.lock} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── stage: the workhorse. One framed clip/still per beat, earlier beats park as thumbnails ───
type Beat = { media?: string; at?: number; en?: string; ml?: string; hl?: string[]; tone?: string; label?: string; sub?: string; pos?: string; stamp?: string; stampAt?: number; sfx?: string };
const RcStage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const beats = arr<Beat>(props.beats);
  const n = beats.length;
  const at = beats.map((b, i) => (typeof b.at === "number" ? b.at : i === 0 ? 0.1 : (i * dur) / n));
  let cur = 0;
  at.forEach((a, i) => {
    if (t >= a) cur = i;
  });
  const row = arr<{ media: string; label?: string }>(props.row);
  const insets = arr<{ media: string; label?: string }>(props.insets);
  const year = props.year as { from: number; to: number; at?: number; len?: number } | undefined;
  const { fps } = useVideoConfig();
  const stick = stickOf(props.stick);
  // three modes: clip only (4:3 frame), clip + stick stage, stick only (no beat has media)
  const solo = !!stick && !beats.some((b) => b.media);
  const FW = num(props.w, 840), FH = num(props.h, stick ? 380 : row.length ? 520 : year ? 540 : 630);
  const FY = num(props.y, stick ? 620 : row.length ? 730 : year ? 700 : 735);
  const bottom = FY + FH / 2;
  const capY = num(props.capY, solo ? 1215 : stick ? 1296 : bottom + (year ? 250 : row.length ? 320 : 105));
  const ct = tone(beats[cur]?.tone);
  const stampAt = beats.map((b, i) => (b.stamp ? at[i] + (b.stampAt ?? 1.2) : -9));
  const hit = stampAt.find((s) => s > 0 && t >= s && t < s + 0.6) ?? -9;
  const insAt = num(props.insetsAt, dur * 0.45);
  const yv = year ? (() => {
    const a = year.at ?? 0.5, len = year.len ?? 1.6, k = 9;
    return [{ at: -1, v: year.from }, ...new Array(k).fill(0).map((_, i) => ({ at: a + (i / k) * len, v: Math.round(lerp(year.from, year.to, eo((i + 1) / k))) }))];
  })() : [];
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 30)} tone={ct === "alert" ? "alert" : "green"} mood={props.grief === true ? "void" : ct === "alert" ? "storm" : "calm"} />
      <Cam hit={hit} amp={18}>
        {beats.map((b, i) => {
          if (t < at[i] - 0.05 || !b.media) return null;
          const m = med(b.media);
          const k = i < cur ? 1 : i === cur - 0 && cur < n - 1 ? 0 : 0;
          const park = i < n - 1 ? io(seg(t, at[i + 1] - 0.05, at[i + 1] + 0.55)) : k;
          if (park >= 1) return null;
          const tx = 0, ty = 0, sc = lerp(1, 0.94, park);
          return (
            <div key={i} style={{ position: "absolute", inset: 0, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: `${CX}px ${FY}px`, zIndex: i === cur ? 3 : 2, opacity: 1 - park }}>
              <Sequence from={Math.round(at[i] * fps)} layout="none">
              <DoomFrame x={CX} y={FY} w={FW} h={FH} at={0} src={m.src} clip={m.clip} pos={b.pos ?? "50% 35%"} tone={props.grief === true ? "steel" : tone(b.tone)} label={park < 0.02 && !year ? b.label : undefined} sub={b.sub} kb={props.grief === true ? 2.2 : 0.8} enter={i === 0 ? "iris" : "right"} gray={props.grief === true ? 0.8 : park * 0.5} float={park < 0.5}>
                {props.reticle === true && i === cur && (
                  <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: "8%", width: "84%", height: "84%", opacity: 0.55 + 0.3 * Math.sin(t * 6) }}>
                    <circle cx={50} cy={50} r={34 - 4 * expo(seg(t, at[i] + 0.5, at[i] + 1.1))} fill="none" stroke={toneHex(tone(b.tone))} strokeWidth={0.8} strokeDasharray="10 5" transform={`rotate(${t * 30} 50 50)`} />
                    {[0, 90, 180, 270].map((r) => (
                      <line key={r} x1={50} y1={8} x2={50} y2={20} stroke={toneHex(tone(b.tone))} strokeWidth={1} transform={`rotate(${r} 50 50)`} />
                    ))}
                  </svg>
                )}
              </DoomFrame>
              </Sequence>
            </div>
          );
        })}
        {/* small frames that are drawn into the main frame ("brought into his world") */}
        {insets.map((s, i) => {
          const g = io(seg(t, insAt + i * 0.25, insAt + 0.9 + i * 0.25));
          const x0 = CX + (i - (insets.length - 1) / 2) * 300, y0 = bottom + 170;
          if (g >= 1) return null;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, zIndex: 4, opacity: 1 - g ** 3, transform: `translate(${lerp(0, CX - x0, g)}px, ${lerp(0, FY - y0, g)}px) scale(${lerp(1, 0.35, g)})`, transformOrigin: `${x0}px ${y0}px` }}>
              <DoomFrame x={x0} y={y0} w={230} h={230} at={0.5 + i * 0.15} src={still(s.media)} enter="up" float={false} />
            </div>
          );
        })}
        {insets.length > 0 && <Shock at={insAt + 0.9} x={CX} y={FY} r={700} />}
        {/* a row of small frames under the main one (a team assembling) */}
        {row.map((s, i) => {
          const a0 = num(props.rowAt, dur * 0.3) + i * 0.22;
          return <DoomFrame key={i} x={CX + (i - (row.length - 1) / 2) * 222} y={bottom + 150} w={200} h={200} at={a0} src={still(s.media)} enter="up" float={false} label={s.label} pos="50% 30%" />;
        })}
        {year && <FlipCounter x={CX} y={bottom + 130} size={170} digits={4} values={yv} flip={0.12} />}
        {stick && <StickStage spec={solo ? { h: 330, ...stick } : stick} x={CX} floor={num(props.floor, solo ? 1120 : 1240)} w={840} />}
      </Cam>
      {beats.map((b, i) => (
        <React.Fragment key={i}>
          {(b.en || b.ml) && <Cap en={b.en ?? ""} ml={b.ml} hl={b.hl ?? []} tone={tone(b.tone)} y={capY} at={at[i] + (i === 0 ? num(props.capAt, 0.6) : 0.35)} until={i < n - 1 ? at[i + 1] - 0.2 : undefined} size={num(props.capSize, stick && !solo ? 50 : 60)} />}
          {b.stamp && <Stamp text={b.stamp} at={stampAt[i]} y={FY - 90} />}
          {b.stamp && <Flash at={stampAt[i]} k={0.5} tone="alert" />}
          {b.stamp && <Sfx at={stampAt[i] - 0.02} src={DSFX.stingB} vol={0.65} />}
          {i > 0 && <Sfx at={at[i] - 0.05} src={[DSFX.whooshC, DSFX.whooshD, DSFX.whooshA][i % 3]} vol={0.3} />}
          {b.sfx && <Sfx at={at[i] + 0.1} src={(DSFX as Record<string, string>)[b.sfx] ?? b.sfx} vol={0.4} />}
        </React.Fragment>
      ))}
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={CX} y={solo ? 470 : FY - FH / 2 - 44} at={0.3} size={solo ? 44 : 32} tone={ct} fill={solo} />}
      {year && yv.slice(1).filter((_, i) => i % 2 === 0).map((v, i) => <Sfx key={i} at={v.at} src={[DSFX.tickB, DSFX.tickC, DSFX.tickA][i % 3]} vol={0.3} />)}
      {year && <Sfx at={(year.at ?? 0.5) + (year.len ?? 1.6)} src={DSFX.lock} vol={0.45} />}
      {row.map((_, i) => (
        <Sfx key={i} at={num(props.rowAt, dur * 0.3) + i * 0.22} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB, DSFX.click][i % 4]} vol={0.35} />
      ))}
      {insets.length > 0 && <Sfx at={insAt + 0.75} src={DSFX.swell} vol={0.35} />}
      {props.grief === true && <Sfx at={0.05} src={DSFX.breath} vol={0.3} />}
    </AbsoluteFill>
  );
};

// ─── character cards: one big portrait, or two side by side ──────────────
type Card = { media: string; name: string; alias?: string; power?: string; at?: number; tone?: string; pos?: string; size?: number };
const RcCharacter: React.FC<SceneProps> = ({ dur, props }) => {
  const cards = arr<Card>(props.cards);
  const two = cards.length > 1;
  const at = cards.map((c, i) => (typeof c.at === "number" ? c.at : 0.15 + (i * dur) / (cards.length + 0.6)));
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 40)} />
      <Cam>
        {cards.map((c, i) => {
          const m = med(c.media);
          const x = two ? CX + (i === 0 ? -218 : 218) : CX;
          const w = two ? 410 : 820, h = two ? 680 : 700, y = two ? 780 : 770;
          return (
            <React.Fragment key={i}>
              <DoomFrame x={x} y={y} w={w} h={h} at={at[i]} src={m.src} clip={m.clip} pos={c.pos ?? "50% 30%"} tone={tone(c.tone)} enter={two ? (i === 0 ? "left" : "right") : "iris"} kb={0.9} />
              <Plate x={x} y={y + h / 2 + 34} w={two ? 430 : CW} name={c.name} alias={c.alias} power={c.power} at={at[i] + 0.45} size={two ? 78 : 130} tone={tone(c.tone)} />
              <Sfx at={at[i]} src={i === 0 ? DSFX.whooshA : DSFX.whooshC} vol={0.32} />
              <Sfx at={at[i] + 0.45} src={i === 0 ? DSFX.lock : DSFX.click} vol={0.38} />
            </React.Fragment>
          );
        })}
      </Cam>
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={CX} y={372} at={0.2} size={34} />}
      {str(props.en, "") && <Cap en={str(props.en, "")} ml={str(props.ml, "") || undefined} hl={arr<string>(props.hl)} y={num(props.capY, 1290)} at={num(props.capAt, dur * 0.55)} size={54} />}
    </AbsoluteFill>
  );
};

// ─── roster: three or more members land on the spoken names ──────────────
const RcRoster: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const cards = arr<Card>(props.beats);
  const bt = arr<number>(props.beatTimes);
  const at = cards.map((_, i) => (bt.length === cards.length ? bt[i] : 0.5 + (i * (dur - 1.2)) / cards.length));
  const RH = 300, G = 26, top = 440;
  return (
    <AbsoluteFill>
      <DoomBg seed={41} />
      <Tag text={str(props.tag, "THE X-MEN")} x={CX} y={385} at={0.12} size={38} fill />
      {cards.map((c, i) => {
        if (t < at[i]) return null;
        const m = med(c.media);
        const y = top + i * (RH + G) + RH / 2;
        const p = expo(seg(t, at[i], at[i] + 0.5));
        const fresh = 1 - seg(t, at[i] + 0.1, at[i] + 0.9);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 110, width: 860, top: y - RH / 2 - 8, height: RH + 16, background: `linear-gradient(90deg, rgba(${RGB.moss},0.75), rgba(${RGB.moss},0.05))`, borderLeft: `6px solid ${DD.glow}`, opacity: p, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, boxShadow: `0 0 ${60 * fresh}px rgba(${RGB.glow},${0.5 * fresh})` }} />
            <DoomFrame x={315} y={y} w={370} h={RH - 24} at={at[i]} src={m.src} clip={m.clip} pos={c.pos ?? "50% 30%"} enter="left" float={false} kb={0.6} />
            <div style={{ position: "absolute", left: 530, top: y - RH / 2 + 26, fontFamily: ddFonts.display, fontSize: 46, lineHeight: 1, letterSpacing: "0.1em", color: DD.glow, opacity: p }}>{String(i + 1).padStart(2, "0")}</div>
            <Plate x={530} y={y - 62} w={390} name={c.name} alias={c.alias} power={c.power} at={at[i] + 0.12} size={c.size ?? 92} align="left" />
            <Sfx at={at[i]} src={[DSFX.whooshB, DSFX.whooshD, DSFX.whooshA, DSFX.whooshC][i % 4]} vol={0.3} />
            <Sfx at={at[i] + 0.18} src={[DSFX.tickC, DSFX.click, DSFX.lock][i % 3]} vol={0.4} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── versus: two beliefs. `phase` 0 = the split, 1 = left speaks, 2 = right speaks ───
type Side = { media: string; name: string; belief: string; hl?: string[]; pos?: string };
const RcVersus: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const ph = num(props.phase, 0);
  const L = props.left as Side, R = props.right as Side;
  const lit = (s: number) => (ph === 0 ? 1 : ph === s ? 1 : 0);
  const k = ph === 0 ? 0 : io(seg(t, 0.1, 0.7));
  const crack = ph === 0 ? eo(seg(t, 1.0, 1.5)) : 1;
  const brk = ph === 2 ? eo(seg(t, num(props.breakAt, 1.6), num(props.breakAt, 1.6) + 0.4)) : 0;
  const stick = stickOf(props.stick);
  const VY = stick ? 570 : 770, VH = stick ? 340 : 700, VW = stick ? 400 : 410;
  const side = (s: Side, i: number) => {
    const m = med(s.media);
    const on = lit(i + 1);
    const act = ph === i + 1;
    const x = CX + (i === 0 ? -214 : 214);
    const tn: Tone = i === 0 ? "green" : "alert";
    return (
      <div key={i} style={{ position: "absolute", inset: 0, transform: `scale(${act ? 1 + 0.07 * k : 1 - (ph ? 0.06 * k : 0)})`, transformOrigin: `${x}px ${VY}px`, zIndex: act ? 3 : 2 }}>
        <DoomFrame x={x} y={VY} w={VW} h={VH} at={ph === 0 ? 0.15 + i * 0.25 : -1} enter={ph === 0 ? (i === 0 ? "left" : "right") : "none"} src={m.src} clip={m.clip} pos={s.pos ?? "50% 30%"} tone={tn} gray={ph && !on ? 0.75 * k : 0} dim={ph && !on ? 0.25 * k : 0} kb={0.7} float={false} />
        <Plate x={x} y={VY + VH / 2 + 26} w={430} name={s.name} at={ph === 0 ? 0.6 + i * 0.25 : -1} size={stick ? 60 : 70} tone={tn} />
      </div>
    );
  };
  const S = ph === 1 ? L : R;
  return (
    <AbsoluteFill>
      <DoomBg seed={42} tone={ph === 2 ? "alert" : "green"} mood={ph === 2 ? "storm" : "calm"} />
      <Cam hit={ph === 2 ? num(props.breakAt, 1.6) : -9} amp={14}>
        {side(L, 0)}
        {side(R, 1)}
        {/* the divide */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 4 }}>
          <polyline points={`${CX},${VY - (VH / 2 + 40) * crack} ${CX - 14},${VY - VH * 0.27 * crack} ${CX + 12},${VY} ${CX - 10},${VY + VH * 0.26 * crack} ${CX},${VY + (VH / 2 + 40) * crack}`} fill="none" stroke={DD.white} strokeWidth={4} opacity={crack} style={{ filter: `drop-shadow(0 0 12px ${ph === 2 ? DD.alertGlow : DD.glow})` }} />
        </svg>
        {/* "old friends" link that snaps in phase 2 */}
        {ph === 2 && str(props.link, "") && (
          <div style={{ position: "absolute", left: CX - 200, width: 400, top: stick ? 846 : 392, textAlign: "center", zIndex: 5 }}>
            <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.16em", padding: "8px 20px 2px", color: brk > 0.5 ? DD.alertGlow : DD.white, border: `2px solid ${brk > 0.5 ? DD.alertGlow : DD.steel}`, background: "rgba(4,6,5,0.85)", transform: `rotate(${-5 * brk}deg) translateY(${10 * brk}px)`, textDecoration: brk > 0.5 ? "line-through" : "none", opacity: eo(seg(t, 0.4, 0.8)) }}>{str(props.link, "")}</span>
          </div>
        )}
        {stick && <StickStage spec={stick} x={CX} floor={1240} w={840} />}
      </Cam>
      {ph === 0 ? <Cap en={str(props.en, "Two beliefs")} hl={arr<string>(props.hl, ["beliefs"])} y={stick ? 1296 : 1250} at={1.1} size={stick ? 52 : 62} /> : <Cap en={S.belief} hl={S.hl ?? []} tone={ph === 2 ? "alert" : "green"} y={stick ? 1296 : 1250} at={0.55} size={stick ? 50 : 58} />}
      {ph === 2 && <Flash at={num(props.breakAt, 1.6)} tone="alert" k={0.4} />}
      {ph === 0 && <Sfx at={0.15} src={DSFX.whooshA} vol={0.3} />}
      {ph === 0 && <Sfx at={1.0} src={DSFX.glitch} vol={0.35} />}
      {ph === 1 && <Sfx at={0.12} src={DSFX.swell} vol={0.3} />}
      {ph === 2 && <Sfx at={0.1} src={DSFX.whooshD} vol={0.3} />}
      {ph === 2 && <Sfx at={num(props.breakAt, 1.6) - 0.02} src={DSFX.fall} vol={0.5} />}
    </AbsoluteFill>
  );
};

// ─── plan: input → device → result ───────────────────────────────────────
const RcPlan: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const steps = arr<{ media: string; label: string }>(props.steps);
  const a1 = num(props.at1, 0.3), a2 = num(props.at2, dur * 0.32), a3 = num(props.at3, dur * 0.62);
  const wave = eo(seg(t, a3, a3 + 0.9));
  const done = t >= a3 + 0.45;
  const arrow = eo(seg(t, a2 - 0.3, a2 + 0.2));
  const m0 = med(steps[0]?.media), m1 = med(steps[1]?.media);
  const stick = stickOf(props.stick);
  const PW = stick ? 760 : 700, PH = stick ? 240 : 360, Y0 = stick ? 560 : 620, Y1 = stick ? 885 : 1110;
  const ax = CX + PW / 2 - 70, aTop = Y0 + PH / 2 + 14, aBot = Y1 - PH / 2;
  return (
    <AbsoluteFill>
      <DoomBg seed={43} tone="alert" mood={t > a3 ? "storm" : "calm"} />
      <Cam hit={a3} amp={16}>
        <Tag text={str(props.tag, "MAGNETO'S PLAN")} x={CX} y={385} at={0.15} size={40} tone="alert" fill />
        <DoomFrame x={CX} y={Y0} w={PW} h={PH} at={a1} src={m0.src} clip={m0.clip} tone={done ? "alert" : "steel"} label={done ? str(props.after, "MUTANTS") : steps[0]?.label} float={false} kb={0.5}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, rgba(${RGB.alertGlow},0.75), rgba(${RGB.alertGlow},0.2))`, mixBlendMode: "screen", clipPath: `inset(${(1 - wave) * 100}% 0 0 0)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: `${(1 - wave) * 100}%`, height: 5, background: "#fff", boxShadow: `0 0 30px ${DD.alertGlow}`, opacity: wave > 0 && wave < 1 ? 1 : 0 }} />
        </DoomFrame>
        {/* feed line from the device up into the crowd */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 3 }}>
          <line x1={ax} y1={aBot} x2={ax} y2={aBot - (aBot - aTop - 26) * arrow} stroke={DD.alertGlow} strokeWidth={6} strokeDasharray="10 8" strokeDashoffset={-t * 60} />
          <polygon points={`${ax - 20},${aTop + 30} ${ax + 20},${aTop + 30} ${ax},${aTop}`} fill={DD.alertGlow} opacity={arrow} />
        </svg>
        <DoomFrame x={CX} y={Y1} w={PW} h={PH} at={a2} src={m1.src} clip={m1.clip} tone="alert" label={steps[1]?.label} float={false} kb={0.5} enter="up" />
        <Shock at={a3} x={CX} y={Y1} tone="alert" r={900} />
        {stick && <StickStage spec={stick} x={CX} floor={1322} w={760} />}
      </Cam>
      <Flash at={a3} tone="alert" k={0.45} />
      <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} tone="alert" y={1350} at={a3 + 0.5} size={46} />
      <Sfx at={a1} src={DSFX.whooshB} vol={0.3} />
      <Sfx at={a2} src={DSFX.shutter} vol={0.4} />
      <Sfx at={Math.max(0, a3 - 0.9)} src={DSFX.riserShort} vol={0.32} />
      <Sfx at={a3} src={DSFX.stingB} vol={0.6} />
    </AbsoluteFill>
  );
};

// ─── progress: the watch list with this title ticked ─────────────────────
const RcProgress: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const done = num(props.done, 1);
  const tick = num(props.tickAt, 1.1);
  const TW = 160, TH = 240, G = 14, GY = 400;
  const x0 = CX - (5 * TW + 4 * G) / 2;
  return (
    <AbsoluteFill>
      <DoomBg seed={44} />
      {WATCHLIST.map((it, i) => {
        const p = eo(seg(t, 0.1 + i * 0.045, 0.5 + i * 0.045));
        const isDone = it.n <= done;
        const k = isDone ? expo(seg(t, tick, tick + 0.4)) : 0;
        const next = it.n === done + 1 ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + (i % 5) * (TW + G), top: GY + Math.floor(i / 5) * (TH + G), width: TW, height: TH, opacity: p, transform: `translateY(${(1 - p) * 26}px)`, border: `2px solid ${isDone && k > 0 ? DD.glow : `rgba(${RGB.steel},${0.3 + 0.5 * next})`}`, background: "#000", overflow: "hidden", boxShadow: isDone ? `0 0 ${30 * k}px rgba(${RGB.glow},0.6)` : undefined }}>
            <Img src={staticFile(it.poster)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: isDone ? "none" : `grayscale(0.9) brightness(${0.42 + 0.2 * next})` }} />
            <div style={{ position: "absolute", left: 0, top: 0, padding: "4px 9px 0", background: isDone ? DD.glow : "rgba(4,6,5,0.85)", color: isDone ? DD.void : DD.steel, fontFamily: ddFonts.display, fontSize: 28, lineHeight: 1.1 }}>{String(it.n).padStart(2, "0")}</div>
            {isDone && k > 0 && (
              <svg viewBox="0 0 100 100" style={{ position: "absolute", left: "18%", top: "30%", width: "64%", transform: `scale(${2 - k})`, opacity: k, filter: `drop-shadow(0 0 10px ${DD.glow})` }}>
                <circle cx={50} cy={50} r={44} fill="rgba(4,6,5,0.8)" stroke={DD.glow} strokeWidth={6} />
                <path d="M28,52 L44,68 L74,34" fill="none" stroke={DD.glow} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
      <Flash at={tick} k={0.3} />
      <Cap en={str(props.en, "")} ml={str(props.ml, "") || undefined} hl={arr<string>(props.hl)} y={1195} at={tick + 0.35} size={62} />
      <Sfx at={0.1} src={DSFX.whooshC} vol={0.3} />
      <Sfx at={tick} src={DSFX.lock} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── the series title card: "DC" opens into DOOMSDAY COUNTDOWN. No props: it is the same in every episode ───
const SeriesCard: React.FC<SceneProps> = ({ props }) => {
  const T = titleCardTimes(0.25);
  const chip = str(props.chip, "");
  return (
    <AbsoluteFill>
      <DoomBg seed={45} mood="storm" />
      <Cam hit={T.set} amp={18}>
        <DoomTitleCard x={540} y={720} size={210} at={0.25} />
        <Shock at={T.set} x={540} y={870} r={1100} />
        {chip && <Tag text={chip} x={540} y={1130} at={T.set + 0.15} size={58} fill />}
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1210} at={num(props.capAt, T.set + 0.6)} size={56} />}
      <Flash at={T.d} k={0.3} />
      <Flash at={T.set} k={0.55} />
      <Sfx at={T.d} src={DSFX.stingB} vol={0.6} />
      <Sfx at={T.c} src={DSFX.lock} vol={0.5} />
      <Sfx at={T.open} src={DSFX.whooshB} vol={0.35} />
      <Sfx at={Math.max(0, T.set - 0.75)} src={DSFX.riserShort} vol={0.3} />
      <Sfx at={T.set - 0.02} src={DSFX.spark} vol={0.75} />
      <Sfx at={T.set} src={DSFX.clockTick} vol={0.6} />
    </AbsoluteFill>
  );
};

// ─── CHARACTER JOURNEY title card (fixed; every character episode) ───────
const JourneyCard: React.FC<SceneProps> = ({ props }) => {
  const T = titleCardTimes(0.25);
  const chip = str(props.chip, "");
  return (
    <AbsoluteFill>
      <DoomBg seed={52} mood="storm" />
      <Cam hit={T.set} amp={18}>
        <JourneyTitleCard x={540} y={props.danish === true ? 420 : 640} size={150} at={0.25} />
        {props.danish === true && (
          <div style={{ position: "absolute", left: 540 - 170, top: 1010, width: 340, height: 430, opacity: eo(seg(useT(), 0.1, 0.6)), filter: `drop-shadow(0 0 26px rgba(${RGB.glow},0.45))` }}>
            <Img src={staticFile("doomsday/danish-doom.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
        )}
        <Shock at={T.set} x={540} y={760} r={1100} />
        {chip && <Tag text={chip} x={540} y={props.danish === true ? 900 : 1110} at={T.set + 0.6} size={50} fill />}
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1200} at={num(props.capAt, T.set + 0.9)} size={52} />}
      <Flash at={T.d} k={0.3} />
      <Flash at={T.set} k={0.5} />
      <Sfx at={T.d} src={DSFX.stingB} vol={0.6} />
      <Sfx at={T.c} src={DSFX.lock} vol={0.5} />
      <Sfx at={T.open} src={DSFX.whooshB} vol={0.35} />
      <Sfx at={T.set - 0.02} src={DSFX.spark} vol={0.7} />
      <Sfx at={T.set + 0.4} src={DSFX.clockTick} vol={0.6} />
    </AbsoluteFill>
  );
};

// ─── wall: more posters than anyone can watch, scrolling past ───────────
const RcWall: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const TW = 250, TH = 375, G = 20;
  return (
    <AbsoluteFill>
      <DoomBg seed={47} />
      <div style={{ position: "absolute", left: CX - 420, width: 840, top: 380, height: 830, overflow: "hidden", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 12%, #000 86%, transparent 100%)", maskImage: "linear-gradient(180deg, transparent 0%, #000 12%, #000 86%, transparent 100%)" }}>
        {[0, 1, 2].map((c) => {
          const sp = [150, -120, 190][c];
          const span = 10 * (TH + G);
          return new Array(10).fill(0).map((_, i) => {
            const it = WATCHLIST[(i * 3 + c * 5) % WATCHLIST.length];
            const y = ((((i * (TH + G) - t * sp) % span) + span) % span) - TH;
            const p = eo(seg(t, 0.1 + c * 0.12, 0.6 + c * 0.12));
            return (
              <div key={`${c}-${i}`} style={{ position: "absolute", left: 25 + c * (TW + G), top: y, width: TW, height: TH, opacity: p, border: `2px solid rgba(${RGB.steel},0.5)`, background: "#000", overflow: "hidden" }}>
                <Img src={staticFile(it.poster)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.85) brightness(0.9)" }} />
              </div>
            );
          });
        })}
      </div>
      <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1250} at={0.5} size={62} />
      <Sfx at={0.1} src={DSFX.whooshC} vol={0.3} />
    </AbsoluteFill>
  );
};

// ─── platform card: where the long version lives + the follow / subscribe ask ───
const RcPlatform: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const yt = str(props.platform, "youtube") === "youtube";
  const pressAt = num(props.pressAt, dur * 0.55);
  const p = expo(seg(t, 0.2, 0.75));
  const press = t > pressAt && t < pressAt + 0.18 ? 0.93 : 1;
  const done = t >= pressAt + 0.18;
  const col = yt ? "#FF2B2B" : "#E1306C";
  const end = props.end === true;
  const lp = eo(seg(t, 0.9, 1.4));
  if (end)
    return (
      <AbsoluteFill>
        <DoomBg seed={49} mood="storm" />
        <Cam hit={pressAt + 0.18} amp={8}>
          <DoomLockup x={540} y={520} size={200} at={0.15} />
          <div style={{ position: "absolute", left: CX - 380, width: 760, top: 930, textAlign: "center", opacity: eo(seg(t, 0.7, 1.1)) }}>
            <span style={{ display: "inline-block", transform: `scale(${press})`, fontFamily: ddFonts.display, fontSize: 92, letterSpacing: "0.1em", lineHeight: 1, padding: "28px 64px 18px", borderRadius: 20, color: done ? DD.void : "#fff", background: done ? DD.glow : col, boxShadow: `0 0 50px ${done ? DD.glow : col}99` }}>{done ? (yt ? "SUBSCRIBED ✓" : "FOLLOWING ✓") : yt ? "SUBSCRIBE" : "FOLLOW"}</span>
          </div>
          <div style={{ position: "absolute", left: CX - 380, width: 760, top: 1130, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, opacity: lp, transform: `translateY(${(1 - lp) * 20}px)` }}>
            <div style={{ width: 96, height: 96, borderRadius: "50%", overflow: "hidden", border: `3px solid ${DD.glow}`, boxShadow: `0 0 30px rgba(${RGB.glow},0.5)`, flex: "none", background: "#000" }}>
              <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.12em", color: DD.white, lineHeight: 1.05, paddingTop: 6 }}>DANISH OF ALL TRADES</div>
          </div>
          <Shock at={pressAt + 0.18} x={CX} y={990} r={700} />
        </Cam>
        <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1290} at={1.3} size={50} />
        <Sfx at={0.15} src={DSFX.spark} vol={0.6} />
        <Sfx at={pressAt + 0.16} src={DSFX.lock} vol={0.55} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <DoomBg seed={48} />
      <Cam hit={pressAt + 0.18} amp={8}>
        <Tag text={str(props.tag, yt ? "FULL VERSION" : "FULL VERSION ON YOUTUBE")} x={CX} y={470} at={0.15} size={44} fill />
        <div style={{ position: "absolute", left: CX - 170, top: 560, width: 340, height: 240, borderRadius: yt ? 60 : 76, background: yt ? col : "linear-gradient(45deg, #F58529, #DD2A7B 50%, #8134AF)", transform: `scale(${1.6 - 0.6 * p})`, opacity: Math.min(1, p * 2), boxShadow: `0 0 80px ${col}88, 0 30px 60px rgba(0,0,0,0.7)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {yt ? <div style={{ width: 0, height: 0, borderLeft: "92px solid #fff", borderTop: "56px solid transparent", borderBottom: "56px solid transparent", marginLeft: 22 }} /> : <div style={{ width: 128, height: 128, borderRadius: "50%", border: "18px solid #fff" }} />}
        </div>
        <SteelTitle text={str(props.title, yt ? "ON YOUTUBE" : "LINK IN BIO")} x={CX} y={850} size={150} at={0.6} tracking={0.05} />
        <div style={{ position: "absolute", left: CX - 380, width: 760, top: 1060, textAlign: "center", opacity: eo(seg(t, 1.0, 1.4)) }}>
          <span style={{ display: "inline-block", transform: `scale(${press})`, fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.1em", lineHeight: 1, padding: "26px 60px 16px", borderRadius: 20, color: done ? DD.void : "#fff", background: done ? DD.glow : col, boxShadow: `0 0 50px ${done ? DD.glow : col}99` }}>{done ? (yt ? "SUBSCRIBED ✓" : "FOLLOWING ✓") : yt ? "SUBSCRIBE" : "FOLLOW"}</span>
        </div>
        <Shock at={pressAt + 0.18} x={CX} y={1120} r={700} />
      </Cam>
      <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} y={1260} at={1.2} size={52} />
      <Sfx at={0.2} src={DSFX.whooshB} vol={0.32} />
      <Sfx at={0.6} src={DSFX.stingB} vol={0.5} />
      <Sfx at={pressAt + 0.16} src={DSFX.lock} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── next episode ────────────────────────────────────────────────────────
const RcNext: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const m = med(props.media);
  const at = num(props.titleAt, dur * 0.35);
  const lp = eo(seg(t, dur - 2.6, dur - 2.0));
  return (
    <AbsoluteFill>
      <DoomBg seed={46} />
      <Cam hit={at} amp={14}>
        <Tag text={str(props.tag, "NEXT EPISODE")} x={CX} y={385} at={0.15} size={40} fill />
        <DoomFrame x={CX} y={720} w={840} h={560} at={0.25} src={m.src} clip={m.clip} pos={str(props.pos, "50% 35%")} kb={1} />
        <SteelTitle text={str(props.title, "")} x={CX} y={1040} size={num(props.size, 210)} at={at} tracking={0.05} />
        <Shock at={at} x={CX} y={1130} />
      </Cam>
      <Flash at={at} k={0.45} />
      <Tag text={str(props.kind, "")} x={CX} y={1268} at={at + 0.5} size={40} />
      <div style={{ position: "absolute", left: CX - 420, width: 840, top: 1322, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, opacity: lp, transform: `translateY(${(1 - lp) * 20}px)` }}>
        <div style={{ width: 92, height: 92, borderRadius: "50%", overflow: "hidden", border: `3px solid ${DD.glow}`, boxShadow: `0 0 30px rgba(${RGB.glow},0.5)`, flex: "none", background: "#000" }}>
          <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.12em", color: DD.white, lineHeight: 1.05, paddingTop: 6 }}>{str(props.sign, "DANISH OF ALL TRADES")}</div>
      </div>
      <Sfx at={0.25} src={DSFX.whooshD} vol={0.3} />
      <Sfx at={at - 0.02} src={DSFX.stingB} vol={0.6} />
      <Sfx at={dur - 2.6} src={DSFX.click} vol={0.35} />
    </AbsoluteFill>
  );
};

void c01;
export const DOOMSDAY_RECAP_SCENES = {
  rcHook: RcHook,
  rcRewind: RcRewind,
  rcFilmTitle: RcFilmTitle,
  rcEpisode: RcEpisode,
  rcStage: RcStage,
  rcCharacter: RcCharacter,
  rcRoster: RcRoster,
  rcVersus: RcVersus,
  rcPlan: RcPlan,
  rcProgress: RcProgress,
  ddSeriesCard: SeriesCard,
  ddJourneyCard: JourneyCard,
  rcWall: RcWall,
  rcPlatform: RcPlatform,
  rcNext: RcNext,
};
