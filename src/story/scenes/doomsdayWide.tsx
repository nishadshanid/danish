import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { DoomBg, DoomCap, DoomFrame, DoomLockup, DoomTitleCard, JourneyTitleCard, eo, expo, Flash, FlipCounter, io, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, titleCardTimes, useT } from "../../series/doomsday/kit";
import { StickStage, type StickSpec } from "../../series/doomsday/stick";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT, toneHex, toneRgb, type Tone } from "../../series/doomsday/tokens";
import { WATCHLIST } from "../../series/doomsday/watchlist";
import type { SceneProps } from "./index";

/* DOOMSDAY COUNTDOWN — landscape (1920×1080) scenes for the long YouTube videos. Same kit and look as the Shorts.
   The series strip owns the top 140 px (badge left, chapter right); captions are one lower third at y ≈ 900.
   rwStage is the workhorse with four layouts, picked from its props:
     clip only (big frame) · clip + plate (name panel on the right) · clip + stick stage · stick only (no media). */

const CX = 960;
const CAP_Y = 892;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
const tone = (v: unknown): Tone => (v === "alert" || v === "steel" ? v : "green");
const med = (k: unknown): { src?: string; clip?: string } => {
  if (typeof k !== "string" || !k) return {};
  const base = `doomsday/${k}`;
  return /\.(jpg|png)$/.test(k) ? { src: base } : { clip: `${base}.mp4`, src: `${base}.jpg` };
};
const stickOf = (v: unknown) => (v && typeof v === "object" && Array.isArray((v as StickSpec).actors) ? (v as StickSpec) : undefined);
const Cap: React.FC<Omit<React.ComponentProps<typeof DoomCap>, "y"> & { y?: number }> = ({ y = CAP_Y, ...p }) => <DoomCap x={CX} w={1500} size={46} y={y} {...p} />;

const Cam: React.FC<{ hit?: number; amp?: number; children: React.ReactNode }> = ({ hit = -9, amp = 12, children }) => {
  const t = useT();
  return <AbsoluteFill style={{ transform: `translate(${shake(t, hit, amp)}px, ${shake(t, hit + 0.02, amp * 0.7)}px) scale(${1 + 0.02 * Math.min(1, t / 7)})` }}>{children}</AbsoluteFill>;
};

const Stamp: React.FC<{ text: string; at: number; x: number; y: number; size?: number }> = ({ text, at, x, y, size = 130 }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.28));
  return (
    <div style={{ position: "absolute", left: x - 600, width: 1200, top: y, textAlign: "center", zIndex: 7, transform: `rotate(-7deg) scale(${2.4 - 1.4 * p})`, opacity: Math.min(1, p * 2) }}>
      <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.08em", color: DD.alertGlow, border: `8px solid ${DD.alertGlow}`, padding: `${size * 0.14}px ${size * 0.3}px ${size * 0.04}px`, background: "rgba(4,6,5,0.78)", boxShadow: `0 0 50px rgba(${RGB.alertGlow},0.45)` }}>{text}</span>
    </div>
  );
};

/** Name panel: steel name, green alias, power chips. */
const Plate: React.FC<{ x: number; y: number; w: number; name: string; alias?: string; lines?: string[]; at: number; size?: number; tone?: Tone }> = ({ x, y, w, name, alias, lines = [], at, size = 110, tone: tn = "green" }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.5));
  const hex = toneHex(tn);
  return (
    <div style={{ position: "absolute", left: x, width: w, top: y, zIndex: 5 }}>
      <div style={{ width: 90 * p, height: 5, background: hex, boxShadow: `0 0 14px ${hex}`, marginBottom: 18 }} />
      <div style={{ overflow: "hidden", paddingTop: 6 }}>
        <div style={{ transform: `translateY(${(1 - p) * 105}%)`, fontFamily: ddFonts.display, fontSize: size, lineHeight: 0.95, letterSpacing: "0.04em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 0 rgba(0,0,0,0.6))" }}>{name}</div>
      </div>
      {alias && <div style={{ marginTop: 10, opacity: eo(seg(t, at + 0.25, at + 0.6)), fontFamily: ddFonts.display, fontSize: size * 0.42, letterSpacing: "0.14em", color: hex, textShadow: `0 0 18px rgba(${toneRgb(tn)},0.6)` }}>{alias}</div>}
      {lines.map((l, i) => {
        const q = eo(seg(t, at + 0.45 + i * 0.25, at + 0.85 + i * 0.25));
        return (
          <div key={i} style={{ marginTop: 16, opacity: q, transform: `translateX(${(1 - q) * 30}px)` }}>
            <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.12em", color: DD.white, padding: "8px 18px 3px", border: `2px solid rgba(${RGB.steel},0.5)`, background: "rgba(4,6,5,0.8)" }}>{l}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── stage ───────────────────────────────────────────────────────────────
type Beat = { media?: string; at?: number; en?: string; ml?: string; hl?: string[]; tone?: string; label?: string; sub?: string; pos?: string; stamp?: string; stampAt?: number; sfx?: string };
const RwStage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const beats = arr<Beat>(props.beats);
  const n = beats.length;
  const at = beats.map((b, i) => (typeof b.at === "number" ? b.at : i === 0 ? 0.1 : (i * dur) / n));
  let cur = 0;
  at.forEach((a, i) => {
    if (t >= a) cur = i;
  });
  const stick = stickOf(props.stick);
  const plate = props.plate as { name: string; alias?: string; lines?: string[]; at?: number; tone?: string } | undefined;
  const year = props.year as { from: number; to: number; at?: number; len?: number } | undefined;
  const solo = !!stick && !beats.some((b) => b.media);
  const side = !!plate || !!year;
  // frame geometry per layout
  const [FX, FY, FW, FH] = solo ? [0, 0, 0, 0] : stick ? [590, 490, 1000, 562] : side ? [700, 490, 1140, 641] : [CX, 485, 1180, 664];
  const ct = tone(beats[cur]?.tone);
  const stampAt = beats.map((b, i) => (b.stamp ? at[i] + (b.stampAt ?? 1.2) : -9));
  const hit = stampAt.find((s) => s > 0 && t >= s && t < s + 0.6) ?? -9;
  const yv = year
    ? (() => {
        const a = year.at ?? 0.5, len = year.len ?? 1.6, k = 9;
        return [{ at: -1, v: year.from }, ...new Array(k).fill(0).map((_, i) => ({ at: a + (i / k) * len, v: Math.round(lerp(year.from, year.to, eo((i + 1) / k))) }))];
      })()
    : [];
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 60)} tone={ct === "alert" ? "alert" : "green"} mood={props.grief === true ? "void" : ct === "alert" ? "storm" : "calm"} />
      {props.grief === true && <Sfx at={0.05} src={DSFX.breath} vol={0.3} />}
      <Cam hit={hit} amp={16}>
        {!solo &&
          beats.map((b, i) => {
            if (t < at[i] - 0.05 || !b.media) return null;
            const m = med(b.media);
            const park = i < n - 1 ? io(seg(t, at[i + 1] - 0.05, at[i + 1] + 0.5)) : 0;
            if (park >= 1) return null;
            return (
              <div key={i} style={{ position: "absolute", inset: 0, opacity: 1 - park, transform: `scale(${lerp(1, 0.95, park)})`, transformOrigin: `${FX}px ${FY}px`, zIndex: i === cur ? 3 : 2 }}>
                <Sequence from={Math.round(at[i] * fps)} layout="none">
                  <DoomFrame x={FX} y={FY} w={FW} h={FH} at={0} src={m.src} clip={m.clip} pos={b.pos ?? "50% 40%"} tone={props.grief === true ? "steel" : tone(b.tone)} label={b.label} sub={b.sub} kb={props.grief === true ? 2 : 0.6} gray={props.grief === true ? 0.8 : 0} enter={i === 0 ? "iris" : "right"} float={false}>
                    {props.reticle === true && i === cur && (
                      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: "10%", width: "80%", height: "80%", opacity: 0.55 + 0.3 * Math.sin(t * 6) }}>
                        <circle cx={50} cy={50} r={34 - 4 * expo(seg(t, at[i] + 0.5, at[i] + 1.1))} fill="none" stroke={toneHex(tone(b.tone))} strokeWidth={0.8} strokeDasharray="10 5" transform={`rotate(${t * 30} 50 50)`} />
                      </svg>
                    )}
                  </DoomFrame>
                </Sequence>
              </div>
            );
          })}
        {plate && <Plate x={1330} y={300} w={540} name={plate.name} alias={plate.alias} lines={plate.lines} at={num(plate.at, 0.5)} tone={tone(plate.tone)} size={plate.name.length > 10 ? 88 : 116} />}
        {year && <FlipCounter x={1590} y={500} size={150} digits={4} values={yv} flip={0.12} />}
        {stick && (solo ? <StickStage spec={{ h: 360, ...stick }} x={CX} floor={num(props.floor, 800)} w={1560} /> : <StickStage spec={{ h: 270, ...stick }} x={1455} floor={num(props.floor, 770)} w={760} />)}
      </Cam>
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={solo ? CX : FX} y={solo ? 230 : FY - FH / 2 - 40} at={0.3} size={solo ? 48 : 34} tone={ct} fill={solo} />}
      {beats.map((b, i) => (
        <React.Fragment key={i}>
          {(b.en || b.ml) && <Cap en={b.en ?? ""} ml={b.ml} hl={b.hl ?? []} tone={tone(b.tone)} at={at[i] + (i === 0 ? num(props.capAt, 0.5) : 0.3)} until={i < n - 1 ? at[i + 1] - 0.2 : undefined} size={num(props.capSize, 46)} />}
          {b.stamp && <Stamp text={b.stamp} at={stampAt[i]} x={FX || CX} y={(FY || 500) - 80} />}
          {b.stamp && <Flash at={stampAt[i]} k={0.5} tone="alert" />}
          {b.stamp && <Sfx at={stampAt[i] - 0.02} src={DSFX.stingB} vol={0.6} />}
          {i > 0 && b.media && <Sfx at={at[i] - 0.05} src={[DSFX.whooshC, DSFX.whooshD, DSFX.whooshA][i % 3]} vol={0.22} />}
          {b.sfx && <Sfx at={at[i] + 0.1} src={(DSFX as Record<string, string>)[b.sfx] ?? b.sfx} vol={0.35} />}
        </React.Fragment>
      ))}
      {year && yv.slice(1).filter((_, i) => i % 2 === 0).map((v, i) => <Sfx key={i} at={v.at} src={[DSFX.tickB, DSFX.tickC, DSFX.tickA][i % 3]} vol={0.28} />)}
    </AbsoluteFill>
  );
};

// ─── roster: 3 members side by side, each lands on its name ──────────────
type Card = { media: string; name: string; power?: string; pos?: string; tone?: string };
const RwRoster: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const cards = arr<Card>(props.cards);
  const bt = arr<number>(props.beatTimes);
  const at = cards.map((_, i) => (bt.length === cards.length ? bt[i] : 0.3 + (i * (dur - 1)) / cards.length));
  const W = 560, G = 40, x0 = CX - ((cards.length - 1) * (W + G)) / 2;
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 61)} tone={tone(props.tone) === "alert" ? "alert" : "green"} />
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={CX} y={225} at={0.1} size={44} fill tone={tone(props.tone)} />}
      {cards.map((c, i) => {
        if (t < at[i]) return null;
        const m = med(c.media);
        const x = x0 + i * (W + G);
        const p = expo(seg(t, at[i], at[i] + 0.5));
        const tn = tone(c.tone ?? props.tone);
        return (
          <React.Fragment key={i}>
            <Sequence from={Math.round(at[i] * fps)} layout="none">
              <DoomFrame x={x} y={480} w={W} h={315} at={0} src={m.src} clip={m.clip} pos={c.pos ?? "50% 35%"} tone={tn} enter="up" float={false} kb={0.5} />
            </Sequence>
            <div style={{ position: "absolute", left: x - W / 2, width: W, top: 665, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.2em", color: toneHex(tn) }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ fontFamily: ddFonts.display, fontSize: 84, lineHeight: 1, letterSpacing: "0.04em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{c.name}</div>
              {c.power && <div style={{ display: "inline-block", marginTop: 10, fontFamily: ddFonts.display, fontSize: 32, letterSpacing: "0.14em", color: DD.white, padding: "7px 16px 2px", border: `2px solid rgba(${RGB.steel},0.5)`, background: "rgba(4,6,5,0.8)" }}>{c.power}</div>}
            </div>
            <Sfx at={at[i]} src={[DSFX.whooshB, DSFX.whooshD, DSFX.whooshA][i % 3]} vol={0.26} />
            <Sfx at={at[i] + 0.15} src={[DSFX.tickC, DSFX.click, DSFX.lock][i % 3]} vol={0.35} />
          </React.Fragment>
        );
      })}
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 0.5)} tone={tone(props.tone)} y={940} size={40} />}
    </AbsoluteFill>
  );
};

// ─── versus: two frames, a crack between, optional "old friends" link that snaps ───
type Side = { media: string; name: string; pos?: string };
const RwVersus: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const L = props.left as Side, R = props.right as Side;
  const focus = num(props.focus, 0); // 0 both, 1 left, 2 right
  const k = focus ? io(seg(t, 0.1, 0.7)) : 0;
  const crack = eo(seg(t, num(props.crackAt, 0.9), num(props.crackAt, 0.9) + 0.5));
  const brk = props.breakAt !== undefined ? eo(seg(t, num(props.breakAt, 2), num(props.breakAt, 2) + 0.4)) : 0;
  const stick = stickOf(props.stick);
  const FY = stick ? 380 : 470, FH = stick ? 400 : 540, FW = stick ? 700 : 820;
  const side = (s: Side, i: number) => {
    const m = med(s.media);
    const x = CX + (i === 0 ? -1 : 1) * (FW / 2 + 40);
    const tn: Tone = i === 0 ? "green" : "alert";
    const act = focus === i + 1, dimmed = focus && !act;
    return (
      <div key={i} style={{ position: "absolute", inset: 0, transform: `scale(${act ? 1 + 0.05 * k : dimmed ? 1 - 0.04 * k : 1})`, transformOrigin: `${x}px ${FY}px`, zIndex: act ? 3 : 2 }}>
        <DoomFrame x={x} y={FY} w={FW} h={FH} at={0.15 + i * 0.2} enter={i === 0 ? "left" : "right"} src={m.src} clip={m.clip} pos={s.pos ?? "50% 30%"} tone={tn} gray={dimmed ? 0.7 * k : 0} dim={dimmed ? 0.25 * k : 0} kb={0.6} float={false} />
        <div style={{ position: "absolute", left: x - FW / 2, width: FW, top: FY + FH / 2 + 18, textAlign: "center", fontFamily: ddFonts.display, fontSize: 58, letterSpacing: "0.06em", color: toneHex(tn), opacity: eo(seg(t, 0.5 + i * 0.2, 0.9 + i * 0.2)) }}>{s.name}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <DoomBg seed={62} tone={focus === 2 || brk > 0 ? "alert" : "green"} mood={brk > 0 ? "storm" : "calm"} />
      <Cam hit={props.breakAt !== undefined ? num(props.breakAt, 2) : -9} amp={12}>
        {side(L, 0)}
        {side(R, 1)}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 4 }}>
          <polyline points={`${CX},${FY - (FH / 2 + 30) * crack} ${CX - 14},${FY - FH * 0.25 * crack} ${CX + 12},${FY} ${CX - 10},${FY + FH * 0.25 * crack} ${CX},${FY + (FH / 2 + 30) * crack}`} fill="none" stroke={DD.white} strokeWidth={4} opacity={crack} style={{ filter: `drop-shadow(0 0 12px ${brk > 0 ? DD.alertGlow : DD.glow})` }} />
        </svg>
        {str(props.link, "") && (
          <div style={{ position: "absolute", left: CX - 220, width: 440, top: FY - 30, textAlign: "center", zIndex: 5 }}>
            <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 42, letterSpacing: "0.16em", padding: "8px 20px 2px", color: brk > 0.5 ? DD.alertGlow : DD.white, border: `2px solid ${brk > 0.5 ? DD.alertGlow : DD.steel}`, background: "rgba(4,6,5,0.9)", transform: `rotate(${-6 * brk}deg) translateY(${14 * brk}px)`, textDecoration: brk > 0.5 ? "line-through" : "none", opacity: eo(seg(t, 0.4, 0.8)) }}>{str(props.link, "")}</span>
          </div>
        )}
        {stick && <StickStage spec={{ h: 240, ...stick }} x={CX} floor={830} w={1500} />}
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} tone={focus === 2 || brk > 0.5 ? "alert" : "green"} at={num(props.capAt, 0.6)} y={stick ? 905 : CAP_Y} size={stick ? 40 : 46} />}
      {props.breakAt !== undefined && <Flash at={num(props.breakAt, 2)} tone="alert" k={0.35} />}
      {props.breakAt !== undefined && <Sfx at={num(props.breakAt, 2) - 0.02} src={DSFX.fall} vol={0.45} />}
      <Sfx at={num(props.crackAt, 0.9)} src={DSFX.glitch} vol={0.28} />
    </AbsoluteFill>
  );
};

// ─── chapter card ────────────────────────────────────────────────────────
const RwChapter: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const n = num(props.n, 1), total = num(props.total, 7);
  const m = med(props.media);
  const p = expo(seg(t, 0.15, 0.7));
  return (
    <AbsoluteFill>
      <DoomBg seed={63 + n} mood="storm" tone={tone(props.tone) === "alert" ? "alert" : "green"} />
      {m.clip && (
        <AbsoluteFill style={{ opacity: 0.22, filter: "grayscale(0.6) blur(2px)" }}>
          <Img src={staticFile(m.src!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(70% 70% at 50% 45%, rgba(4,6,5,0.2), rgba(4,6,5,0.92))" }} />
      <Cam hit={0.2} amp={14}>
        <Tag text={`CHAPTER ${n} / ${total}`} x={CX} y={250} at={0.1} size={40} tone={tone(props.tone)} />
        <div style={{ position: "absolute", left: 0, width: 1920, top: 300, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.5 - 0.5 * p})` }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 280, lineHeight: 0.9, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 10px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 40px rgba(${toneRgb(tone(props.tone))},0.4))` }}>{String(n).padStart(2, "0")}</span>
        </div>
        <SteelTitle text={str(props.title, "")} x={CX} y={580} size={num(props.size, 120)} at={0.45} tracking={0.05} tone={tone(props.tone)} />
        {str(props.sub, "") && <Tag text={str(props.sub, "")} x={CX} y={760} at={0.9} size={36} tone={tone(props.tone)} />}
        <Shock at={0.2} x={CX} y={440} r={1200} tone={tone(props.tone)} />
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 1.1)} tone={tone(props.tone)} />}
      <Flash at={0.2} k={0.35} tone={tone(props.tone)} />
      <Sfx at={0.15} src={DSFX.stingA} vol={0.5} />
      <Sfx at={0.45} src={DSFX.stingB} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── the series title card, wide ─────────────────────────────────────────
const RwSeries: React.FC<SceneProps> = ({ props }) => {
  const T = titleCardTimes(0.25);
  return (
    <AbsoluteFill>
      <DoomBg seed={45} mood="storm" />
      <Cam hit={T.set} amp={16}>
        <DoomTitleCard x={CX} y={300} size={230} at={0.25} />
        <Shock at={T.set} x={CX} y={460} r={1300} />
        {str(props.chip, "") && <Tag text={str(props.chip, "")} x={CX} y={760} at={T.set + 0.15} size={52} fill />}
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, T.set + 0.6)} />}
      <Flash at={T.d} k={0.3} />
      <Flash at={T.set} k={0.5} />
      <Sfx at={T.d} src={DSFX.stingB} vol={0.6} />
      <Sfx at={T.c} src={DSFX.lock} vol={0.5} />
      <Sfx at={T.open} src={DSFX.whooshB} vol={0.35} />
      <Sfx at={T.set - 0.02} src={DSFX.spark} vol={0.7} />
      <Sfx at={T.set} src={DSFX.clockTick} vol={0.6} />
    </AbsoluteFill>
  );
};

// ─── CHARACTER JOURNEY title, wide ──────────────────────────────────────
const RwJourney: React.FC<SceneProps> = ({ props }) => {
  const T = titleCardTimes(0.25);
  const t = useT();
  return (
    <AbsoluteFill>
      <DoomBg seed={52} mood="storm" />
      <Cam hit={T.set} amp={14}>
        <JourneyTitleCard x={CX} y={250} size={190} at={0.25} />
        <Shock at={T.set} x={CX} y={420} r={1300} />
        {str(props.chip, "") && <Tag text={str(props.chip, "")} x={CX} y={770} at={T.set + 0.6} size={50} fill />}
        {props.danish === true && (
          <div style={{ position: "absolute", left: 1580, top: 560, width: 260, height: 330, opacity: eo(seg(t, 0.2, 0.7)), filter: `drop-shadow(0 0 24px rgba(${RGB.glow},0.45))` }}>
            <Img src={staticFile("doomsday/danish-doom.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
        )}
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, T.set + 0.9)} />}
      <Flash at={T.d} k={0.3} />
      <Flash at={T.set} k={0.45} />
      <Sfx at={T.d} src={DSFX.hitA} vol={0.5} />
      <Sfx at={T.c} src={DSFX.lock} vol={0.45} />
      <Sfx at={T.open} src={DSFX.whooshB} vol={0.32} />
      <Sfx at={T.set - 0.02} src={DSFX.spark} vol={0.55} />
      <Sfx at={T.set + 0.4} src={DSFX.clockTick} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── wall: tiles (film stills) with title + year, one lights up at a time ─
type Tile = { media: string; title: string; year?: string };
const RwWall: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const tiles = arr<Tile>(props.tiles);
  const cols = num(props.cols, 4), rows = Math.ceil(tiles.length / cols);
  const TW = 400, TH = 225, G = 26;
  const x0 = CX - (cols * TW + (cols - 1) * G) / 2, y0 = num(props.top, 200);
  const step = num(props.step, Math.max(0.15, (dur - 1.5) / Math.max(1, tiles.length)));
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 70)} />
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={CX} y={y0 - 50} at={0.1} size={38} fill />}
      {tiles.map((it, i) => {
        const a = 0.2 + i * step;
        const p = eo(seg(t, a, a + 0.45));
        const lit = t >= a && t < a + step + 0.3;
        const x = x0 + (i % cols) * (TW + G), y = y0 + Math.floor(i / cols) * (TH + 80);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: TW, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${lit ? 1.04 : 1})` }}>
            <div style={{ width: TW, height: TH, overflow: "hidden", border: `2px solid ${lit ? DD.glow : `rgba(${RGB.steel},0.35)`}`, boxShadow: lit ? `0 0 30px rgba(${RGB.glow},0.55)` : undefined, background: "#000" }}>
              <Img src={staticFile(`doomsday/${it.media}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: lit ? "none" : "grayscale(0.7) brightness(0.55)" }} />
            </div>
            <div style={{ marginTop: 8, fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.12em", color: lit ? DD.white : DD.steel, whiteSpace: "nowrap" }}>
              <span style={{ color: DD.glow }}>{String(i + 1).padStart(2, "0")} </span>{it.title}{it.year ? ` · ${it.year}` : ""}
            </div>
          </div>
        );
      })}
      {tiles.map((_, i) => <Sfx key={i} at={0.2 + i * step} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.22} />)}
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 0.6)} y={rows > 1 ? 930 : CAP_Y} size={42} />}
    </AbsoluteFill>
  );
};

// ─── fight card: two fighters, strengths as chips, comic cover, stick fight ───
type Fighter = { head: string; name: string; chips?: string[]; tone?: string };
const RwStats: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const L = props.left as Fighter, R = props.right as Fighter;
  const cover = str(props.cover, "");
  const side = (f: Fighter, i: number) => {
    const x = i === 0 ? 300 : 1620;
    const tn = tone(f.tone);
    const p = expo(seg(t, 0.2 + i * 0.25, 0.7 + i * 0.25));
    return (
      <div key={i} style={{ position: "absolute", left: x - 240, width: 480, top: 230, textAlign: "center", opacity: p, transform: `translateX(${(1 - p) * (i === 0 ? -60 : 60)}px)` }}>
        <div style={{ width: 230, height: 230, margin: "0 auto", borderRadius: "50%", overflow: "hidden", border: `6px solid ${toneHex(tn)}`, boxShadow: `0 0 40px rgba(${toneRgb(tn)},0.6)`, background: "#000" }}>
          <Img src={staticFile(`doomsday/${f.head}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ marginTop: 18, fontFamily: ddFonts.display, fontSize: 74, lineHeight: 1, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{f.name}</div>
        {(f.chips ?? []).map((c, k) => {
          const c0 = i === 1 && typeof props.rightAt === "number" ? (props.rightAt as number) : num(props.chipsAt, 1.0) + i * 0.6;
          const q = eo(seg(t, c0 + k * 0.25, c0 + k * 0.25 + 0.35));
          return (
            <div key={k} style={{ marginTop: 12, opacity: q, transform: `scale(${0.8 + 0.2 * q})` }}>
              <span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 34, letterSpacing: "0.12em", color: DD.white, padding: "8px 18px 2px", border: `2px solid ${toneHex(tn)}`, background: "rgba(4,6,5,0.85)" }}>{c}</span>
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <DoomBg seed={71} mood="storm" />
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={CX} y={190} at={0.1} size={40} fill tone="alert" />}
      {side(L, 0)}
      {side(R, 1)}
      {cover && <DoomFrame x={CX} y={500} w={380} h={560} at={0.3} src={`doomsday/${cover}`} raw pos="50% 20%" kb={0.6} float={false} enter="up" />}
      <SteelTitle text="VS" x={CX} y={cover ? 790 : 420} size={cover ? 90 : 200} at={0.5} tone="alert" />
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 0.8)} y={930} size={44} />}
      <Sfx at={0.2} src={DSFX.slashA} vol={0.35} />
      <Sfx at={0.45} src={DSFX.slashB} vol={0.35} />
      <Sfx at={0.5} src={DSFX.stingB} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── watch list: 15 posters, this title lit / ticked ─────────────────────
const RwList: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const n = num(props.n, 1);
  const done = num(props.done, 0);
  const tick = num(props.tickAt, 1.0);
  const TW = 150, TH = 225, G = 16;
  const x0 = CX - (5 * TW + 4 * G) / 2 - (str(props.title, "") ? 340 : 0);
  return (
    <AbsoluteFill>
      <DoomBg seed={66} />
      {WATCHLIST.map((it, i) => {
        const p = eo(seg(t, 0.1 + i * 0.04, 0.5 + i * 0.04));
        const on = it.n === n;
        const isDone = it.n <= done;
        const k = isDone ? expo(seg(t, tick, tick + 0.4)) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + (i % 5) * (TW + G), top: 150 + Math.floor(i / 5) * (TH + G), width: TW, height: TH, opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${on ? 1.05 : 1})`, border: `2px solid ${on || k > 0 ? DD.glow : `rgba(${RGB.steel},0.3)`}`, boxShadow: on ? `0 0 34px rgba(${RGB.glow},0.6)` : undefined, background: "#000", overflow: "hidden" }}>
            <Img src={staticFile(it.poster)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: on || isDone ? "none" : "grayscale(0.9) brightness(0.42)" }} />
            <div style={{ position: "absolute", left: 0, top: 0, padding: "4px 10px 0", background: on || isDone ? DD.glow : "rgba(4,6,5,0.85)", color: on || isDone ? DD.void : DD.steel, fontFamily: ddFonts.display, fontSize: 30, lineHeight: 1.1 }}>{String(it.n).padStart(2, "0")}</div>
            {isDone && k > 0 && (
              <svg viewBox="0 0 100 100" style={{ position: "absolute", left: "18%", top: "30%", width: "64%", transform: `scale(${2 - k})`, opacity: k }}>
                <circle cx={50} cy={50} r={44} fill="rgba(4,6,5,0.8)" stroke={DD.glow} strokeWidth={6} />
                <path d="M28,52 L44,68 L74,34" fill="none" stroke={DD.glow} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
      {str(props.title, "") && (
        <>
          <Tag text={str(props.tag, "MARVEL'S OFFICIAL LIST")} x={1500} y={330} at={0.3} size={36} />
          <SteelTitle text={str(props.title, "")} x={1500} y={390} size={150} at={0.6} slam={false} tracking={0.04} />
          <SteelTitle text={str(props.sub, "")} x={1500} y={560} size={70} at={0.9} slam={false} tracking={0.08} tone="green" />
        </>
      )}
      {str(props.en, "") && <Cap en={str(props.en, "")} ml={str(props.ml, "") || undefined} hl={arr<string>(props.hl)} at={num(props.capAt, 0.8)} y={CAP_Y + 20} size={44} />}
      {done > 0 && <Sfx at={tick} src={DSFX.lock} vol={0.5} />}
      <Sfx at={0.1} src={DSFX.whooshC} vol={0.28} />
    </AbsoluteFill>
  );
};

// ─── film title: steel title + poster ────────────────────────────────────
const RwFilm: React.FC<SceneProps> = ({ props }) => {
  const slam = num(props.slamAt, 0.5);
  return (
    <AbsoluteFill>
      <DoomBg seed={67} mood="storm" />
      <Cam hit={slam + 0.05} amp={20}>
        <DoomFrame x={1420} y={520} w={460} h={690} at={0.1} src={str(props.media, "") ? `doomsday/${str(props.media, "")}` : undefined} raw pos="50% 30%" kb={1.2} />
        <SteelTitle text={str(props.title, "X-MEN")} x={640} y={num(props.titleY, 300)} size={num(props.size, 260)} at={slam} tracking={0.04} />
        <Tag text={str(props.tag, "")} x={640} y={610} at={slam + 0.5} size={56} fill />
        <Shock at={slam + 0.05} x={640} y={430} r={1100} />
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} x={640} w={1000} at={num(props.capAt, slam + 0.9)} y={740} />}
      <Flash at={slam + 0.05} k={0.5} />
      <Sfx at={Math.max(0, slam - 0.5)} src={DSFX.riserShort} vol={0.28} />
      <Sfx at={slam} src={DSFX.stingA} vol={0.6} />
    </AbsoluteFill>
  );
};

// ─── next episode ────────────────────────────────────────────────────────
const RwNext: React.FC<SceneProps> = ({ dur, props }) => {
  const m = med(props.media);
  const at = num(props.titleAt, dur * 0.3);
  return (
    <AbsoluteFill>
      <DoomBg seed={68} />
      <Cam hit={at} amp={14}>
        <DoomFrame x={660} y={500} w={1040} h={585} at={0.2} src={m.src} clip={m.clip} pos={str(props.pos, "50% 35%")} kb={1} float={false} />
        <Tag text={str(props.tag, "NEXT EPISODE")} x={1530} y={330} at={0.15} size={40} fill />
        <SteelTitle text={str(props.title, "")} x={1530} y={390} size={num(props.size, 150)} at={at} tracking={0.04} />
        <Tag text={str(props.kind, "")} x={1530} y={600} at={at + 0.5} size={34} />
        <Shock at={at} x={1530} y={470} />
      </Cam>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, at + 0.3)} />}
      <Flash at={at} k={0.4} />
      <Sfx at={0.2} src={DSFX.whooshD} vol={0.28} />
      <Sfx at={at - 0.02} src={DSFX.stingB} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── end: Danish (Doom look) + series title + channel ───────────────────
const RwEnd: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const p = expo(seg(t, 0.2, 0.8));
  const lp = eo(seg(t, 1.2, 1.7));
  return (
    <AbsoluteFill>
      <DoomBg seed={69} mood="storm" />
      <div style={{ position: "absolute", left: 230, top: 250, width: 440, height: 740, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 40 + Math.sin(t * 2.2) * 6}px)`, filter: `drop-shadow(0 0 30px rgba(${RGB.glow},0.45))` }}>
        <Img src={staticFile("doomsday/danish-doom.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <DoomLockup x={1230} y={260} size={180} at={0.4} />
      <div style={{ position: "absolute", left: 830, width: 800, top: 560, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, opacity: lp }}>
        <div style={{ width: 96, height: 96, borderRadius: "50%", overflow: "hidden", border: `3px solid ${DD.glow}`, boxShadow: `0 0 30px rgba(${RGB.glow},0.5)`, background: "#000" }}>
          <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.12em", color: DD.white, paddingTop: 6 }}>DANISH OF ALL TRADES</div>
      </div>
      {str(props.next, "") && <Tag text={str(props.next, "")} x={1230} y={730} at={num(props.nextAt, 1.6)} size={44} fill />}
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, dur * 0.5)} x={1230} w={1100} />}
      <Sfx at={0.4} src={DSFX.spark} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── a movie scene with its own sound: full width, cinema bars, movie subtitles ───
type RwSub = { at: number; until: number; text: string; who?: string };
/** props: media ("ep/name" → .mp4, cut to start `lead` s before its sound), sound (public wav), at (s, where the sound
    starts), len (s of sound), vol, film (tag), subs. The picture is the clip itself, never a held frame. */
const RwClip: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const at = num(props.at, 0.3), len = num(props.len, dur - at);
  const subs = arr<RwSub>(props.subs);
  const cur = subs.find((x) => t >= at + x.at && t < at + x.until);
  const k = eo(seg(t, at, at + 0.3)) * (1 - seg(t, at + len - 0.3, at + len - 0.02)); // picture starts with its sound, fades with it
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: k, transform: `scale(${1 + 0.012 * Math.min(1, t / Math.max(1, dur))})` }}>
        <Sequence from={Math.round(at * fps)} durationInFrames={Math.max(1, Math.round(len * fps))} layout="none">
          <OffthreadVideo src={staticFile(`doomsday/${str(props.media, "")}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", boxShadow: "inset 0 0 160px rgba(0,0,0,0.55)" }} />
      {str(props.film, "") && <Tag text={str(props.film, "")} x={70} y={64} at={0.2} size={30} tone="steel" fill anchor="left" />}
      <Tag text="MOVIE SCENE" x={1760} y={64} at={0.3} size={30} />
      {cur && (
        <div style={{ position: "absolute", left: 210, width: 1500, top: num(props.subY, 900), textAlign: "center", opacity: Math.min(eo(seg(t, at + cur.at, at + cur.at + 0.12)), 1 - seg(t, at + cur.until - 0.1, at + cur.until)) }}>
          {cur.who && <div style={{ fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.16em", color: DD.glow, textShadow: "0 2px 10px rgba(0,0,0,0.9)", marginBottom: 4 }}>{cur.who}</div>}
          <span style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 50, lineHeight: 1.28, color: DD.white, background: "rgba(0,0,0,0.6)", padding: "5px 18px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>{cur.text}</span>
        </div>
      )}
      {str(props.sound, "") && (
        <Sequence from={Math.round(at * fps)} durationInFrames={Math.max(1, Math.round(len * fps))} layout="none">
          <Audio src={staticFile(str(props.sound, ""))} volume={num(props.vol, 1)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

export const DOOMSDAY_WIDE_SCENES = {
  rwClip: RwClip,
  rwStage: RwStage,
  rwJourney: RwJourney,
  rwWall: RwWall,
  rwStats: RwStats,
  rwRoster: RwRoster,
  rwVersus: RwVersus,
  rwChapter: RwChapter,
  rwSeries: RwSeries,
  rwList: RwList,
  rwFilm: RwFilm,
  rwNext: RwNext,
  rwEnd: RwEnd,
};
