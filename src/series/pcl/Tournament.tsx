import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, useCurrentFrame, interpolate } from "remotion";
import timingJson from "./tournamentTiming.json";
import namesJson from "./tournamentNames.json";
import mosaicJson from "./tournamentMosaic.json";
import clipsJson from "./tournamentClips.json";
import { Embers, Sparks, rnd } from "./fire";
import { ANTON, BEBAS, TEKO, Arena, Flash, TM, TR, Vignette, W, clamp, eio, eo, shake, sp, FPS } from "./kit";

/* PCL Season 4: whole-tournament hype Reel (1080×1920, 30 fps). Revision 1: face fly-through opening, logo/org/team bars, text slams.
   60 players flash by at random (faces and names never paired), real cricket shots between,
   then every face swarms into the tournament mark. Music: Chatha Pacha (see tournamentTiming.json). */

type Timing = {
  beat: number; bars: number[]; fly: number[]; logoHero: number[]; org: number[]; teams: number[]; words1: number[]; tagline: number[];
  join: number; wall: number[]; wallHit: number; date: number[]; storm: number[]; cup: number[]; assemble: number; logo: number; end: number;
};
type Clip = { file: string; at: number; dur: number; kind: string };
const T = timingJson as unknown as Timing;
const NAMES = (namesJson as string[]).map((n) => n.toUpperCase());
const MOSAIC = mosaicJson as { step: number; box: number[]; pts: number[][] };
const CLIPS = clipsJson as Clip[];
export const PCL_TOUR_SEC = T.end;

// faces present on disk (01..NN); leaders' photos get appended when they arrive
export const FACE_COUNT = 57; // 01-49 from the PDF, 50-57 icons from the team posters
const face = (i: number) => TR(`faces/${String((i % FACE_COUNT) + 1).padStart(2, "0")}.png`);

const CRESTS = [
  { f: "golden-griffins", c: "#FFC93C" },
  { f: "dark-phoenix", c: "#E0201A" },
  { f: "royal-lions", c: "#F5B400" },
  { f: "falcons", c: "#FF3B30" },
  { f: "mystery", c: "#3D7BFF" },
];
const TEAM_COLORS = CRESTS.map((c) => c.c);
const B = T.beat;

const barIndex = (t: number) => {
  let k = 0;
  T.bars.forEach((b, i) => {
    if (t >= b) k = i;
  });
  return k;
};

// ── backgrounds ────────────────────────────────────────────────────────
const StormBg: React.FC<{ t: number; heat?: number }> = ({ t, heat = 0 }) => {
  const k = barIndex(t);
  const col = TEAM_COLORS[k % TEAM_COLORS.length];
  const pulse = 0.5 + 0.5 * Math.cos(((t - T.bars[k]) / B) * Math.PI * 2);
  return (
    <AbsoluteFill style={{ background: "#04040a" }}>
      <Arena t={t} bright={0.32 + heat * 0.08} zoom={1.15} blur={2} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, ${col}55, transparent 70%)`, opacity: 0.6 + 0.4 * pulse, mixBlendMode: "screen" }} />
      {/* sweeping light beams */}
      {[0, 1, 2].map((i) => {
        const a = Math.sin(t * (0.9 + i * 0.4) + i * 2) * 28 + (i - 1) * 22;
        return (
          <div key={i} style={{ position: "absolute", left: 540 - 120, top: -200, width: 240, height: 2400, transformOrigin: "50% 0%", transform: `rotate(${a}deg)`, background: `linear-gradient(180deg, ${col}88, transparent 75%)`, filter: "blur(20px)", opacity: 0.35, mixBlendMode: "screen" }} />
        );
      })}
      <Embers palette="gold" count={60 + heat * 60} seed={k + 5} speed={1 + heat * 0.6} opacity={0.8} />
      <Vignette a={0.7} />
    </AbsoluteFill>
  );
};

// ── random face pops ──────────────────────────────────────────────────
type Pop = { i: number; at: number; x: number; y: number; s: number; rot: number; mode: number; life: number; col: string };
const makePops = (t0: number, t1: number, perBeat: number, seed: number, sizeMin = 300, sizeMax = 520, life = 1.0): Pop[] => {
  const out: Pop[] = [];
  const n = Math.round(((t1 - t0) / B) * perBeat);
  for (let k = 0; k < n; k++) {
    const r = (j: number) => rnd(seed * 997 + k * 13 + j, seed);
    out.push({
      i: Math.floor(r(1) * 4096),
      at: t0 + (k * B) / perBeat,
      x: 130 + r(2) * 820,
      y: 380 + r(3) * 1000,
      s: sizeMin + r(4) * (sizeMax - sizeMin),
      rot: (r(5) - 0.5) * 16,
      mode: Math.floor(r(6) * 3),
      life,
      col: TEAM_COLORS[Math.floor(r(7) * 5)],
    });
  }
  return out;
};

const FacePop: React.FC<{ p: Pop; t: number }> = ({ p, t }) => {
  const lt = t - p.at;
  if (lt < 0 || lt > p.life) return null;
  const s = sp(t, p.at, 10, 220);
  const out = clamp((lt - (p.life - 0.18)) / 0.18);
  let tr = "";
  if (p.mode === 0) tr = `scale(${s * (1 - out * 0.4)})`;
  else if (p.mode === 1) tr = `translateX(${(1 - Math.min(s, 1)) * (p.x < 540 ? -900 : 900)}px) scale(${1 - out * 0.3})`;
  else tr = `scale(${2.6 - Math.min(s, 1) * 1.6 + out * 0.5})`;
  return (
    <div style={{ position: "absolute", left: p.x - p.s / 2, top: p.y - p.s / 2, width: p.s, height: p.s, transform: `${tr} rotate(${p.rot}deg)`, opacity: (1 - out) * clamp(s * 3), filter: p.mode === 2 ? `blur(${(1 - Math.min(s, 1)) * 14}px)` : undefined }}>
      <div style={{ position: "absolute", inset: "8%", borderRadius: "50%", background: `radial-gradient(circle, ${p.col}aa, ${p.col}22 60%, transparent 72%)` }} />
      <Img src={face(p.i)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%", ...softMask }} />
    </div>
  );
};

// ── names (never next to a face) ───────────────────────────────────────
const NameStreaks: React.FC<{ t: number; t0: number; t1: number; seed: number; perBeat?: number }> = ({ t, t0, t1, seed, perBeat = 2 }) => {
  const n = Math.round(((t1 - t0) / B) * perBeat);
  const items = [];
  for (let k = 0; k < n; k++) {
    const at = t0 + (k * B) / perBeat;
    const lt = t - at;
    if (lt < 0 || lt > 1.1) continue;
    const r = (j: number) => rnd(seed * 389 + k * 7 + j, seed + 3);
    const name = NAMES[Math.floor(r(1) * NAMES.length)];
    const dir = r(2) > 0.5 ? 1 : -1;
    const y = 260 + r(3) * 1250;
    const fs = 110 + r(4) * 90;
    const x = interpolate(lt, [0, 1.1], dir > 0 ? [-1100, 1300] : [1300, -1100]);
    const solid = r(5) > 0.5;
    items.push(
      <div key={k} style={{ position: "absolute", top: y, left: x, whiteSpace: "nowrap", fontFamily: ANTON, fontSize: fs, letterSpacing: 4, transform: "skewX(-10deg)", color: solid ? "#fff" : "transparent", WebkitTextStroke: solid ? undefined : "3px rgba(255,255,255,.85)", opacity: solid ? 0.95 : 0.7, textShadow: solid ? "0 0 24px rgba(255,200,80,.6)" : undefined }}>
        {name}
      </div>,
    );
  }
  return <>{items}</>;
};

const NameTicker: React.FC<{ t: number; y: number; rot: number; speed: number; seed: number; color: string; dark?: boolean }> = ({ t, y, rot, speed, seed, color, dark }) => {
  const order = NAMES.map((n, i) => [n, rnd(i, seed)] as const).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
  const text = order.join("  ◆  ");
  return (
    <div style={{ position: "absolute", left: -400, top: y, width: 1900, height: 92, background: color, transform: `rotate(${rot}deg)`, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>
      <div style={{ position: "absolute", top: 6, left: -((t * speed) % 6000), whiteSpace: "nowrap", fontFamily: ANTON, fontSize: 70, letterSpacing: 4, color: dark ? "#111" : "#fff" }}>
        {text}  ◆  {text}
      </div>
    </div>
  );
};

const NameRain: React.FC<{ t: number; t0: number; seed: number }> = ({ t, t0, seed }) => {
  const cols = 7;
  const items = [];
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < 4; k++) {
      const r = (j: number) => rnd(c * 31 + k * 7 + j, seed);
      const speed = 700 + r(1) * 600;
      const y = -400 + (((t - t0) * speed + r(2) * 2400) % 2400);
      const name = NAMES[Math.floor(r(3) * NAMES.length)];
      items.push(
        <div key={`${c}-${k}`} style={{ position: "absolute", left: 30 + c * 150, top: y, writingMode: "vertical-rl", fontFamily: ANTON, fontSize: 64, letterSpacing: 6, color: r(4) > 0.6 ? "#FFE27A" : "#fff", opacity: 0.85, textShadow: "0 0 18px rgba(0,0,0,.8)" }}>
          {name}
        </div>,
      );
    }
  }
  return <>{items}</>;
};

// soft feather so no cut-out edge (shoulder crop line) ever shows
const SOFT = "radial-gradient(ellipse 50% 52% at 50% 42%, #000 58%, transparent 100%)";
const softMask: React.CSSProperties = { WebkitMaskImage: SOFT, maskImage: SOFT };

// ── sections ───────────────────────────────────────────────────────────
// 1. every face flies out of the camera into depth, converging on the centre, then the logo bursts out
const FlyThrough: React.FC<{ t: number }> = ({ t }) => {
  const [t0, t1] = T.fly;
  const items: { z: number; el: React.ReactNode }[] = [];
  const N = FACE_COUNT;
  for (let k = 0; k < N; k++) {
    // each face leaves the camera at its own time; the stream speeds up towards t1
    const u = rnd(k, 141);
    const start = t0 - 0.5 + Math.pow(u, 0.75) * (t1 - t0 + 0.2);
    const life = 1.5 - u * 0.55;
    const p = (t - start) / life; // 0 at camera → 1 deep in the centre
    if (p < 0 || p > 1) continue;
    const z = eio(p);
    const ang = rnd(k, 142) * Math.PI * 2;
    const r0 = 380 + rnd(k, 143) * 420;
    const x = 540 + Math.cos(ang) * r0 * (1 - z);
    const y = 900 + Math.sin(ang) * r0 * 1.4 * (1 - z);
    const sz = 1100 * Math.pow(1 - z, 1.5) + 80;
    const blur = Math.max(0, (1 - z) * 22 - 2) + z * z * 3;
    const op = clamp(p * 6) * clamp((1 - p) * 4);
    items.push({
      z,
      el: (
        <div key={k} style={{ position: "absolute", left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, opacity: op, filter: `blur(${blur}px) brightness(${0.75 + z * 0.35})`, ...softMask }}>
          <Img src={face(k)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
      ),
    });
  }
  items.sort((a, b) => b.z - a.z);
  const glow = clamp((t - t0) / (t1 - t0));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Arena t={t} bright={0.18 + glow * 0.12} zoom={1.3 - glow * 0.12} blur={6} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 47%, rgba(255,150,60,${0.15 + glow * 0.5}), transparent ${30 + glow * 25}%)`, mixBlendMode: "screen" }} />
      {/* speed streaks out of the centre */}
      {Array.from({ length: 36 }, (_, k) => {
        const a = rnd(k, 151) * 360;
        const ph = ((t - t0) * (1.4 + glow * 2) + rnd(k, 152)) % 1;
        return <div key={k} style={{ position: "absolute", left: 540, top: 900, width: 500 * ph + 60, height: 3, background: "linear-gradient(90deg, transparent, rgba(255,230,190,.6))", transformOrigin: "0 50%", transform: `rotate(${a}deg) translateX(${120 + ph * 1000}px)`, opacity: 0.5 * glow }} />;
      })}
      {items.map((i) => i.el)}
      {/* white-hot core that the logo bursts out of */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 47%, rgba(255,240,210,${clamp((t - (t1 - 0.6)) / 0.6) * 0.9}), transparent ${10 + clamp((t - (t1 - 0.6)) / 0.6) * 30}%)`, mixBlendMode: "screen" }} />
      <Embers palette="gold" count={50} seed={140} speed={1.5} opacity={0.7} />
      <Vignette a={0.8} />
    </AbsoluteFill>
  );
};

// 2. tournament logo hero, two bars
const LogoHero: React.FC<{ t: number }> = ({ t }) => {
  const [t0, t1] = T.logoHero;
  const s = sp(t, t0, 9, 180);
  const pcl = sp(t, t0 + B, 9, 200);
  const s4 = sp(t, t0 + 2 * B, 9, 200);
  const sweep = interpolate(t - t0, [1.2, 2.2], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = 1 + (t - t0) * 0.025;
  const out = clamp((t - (t1 - 0.15)) / 0.15);
  return (
    <AbsoluteFill style={{ background: "#000", transform: shake(t, t0, 20, 0.4) }}>
      <Arena t={t} bright={0.35} zoom={1.2} tint="rgba(255,120,60,1)" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, rgba(255,120,40,.45), transparent 55%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push * (1 + out * 0.3)})`, opacity: 1 - out }}>
        <div style={{ position: "absolute", left: 540 - 400, top: 380, width: 800, height: 580, transform: `scale(${3 - Math.min(s, 1) * 2})`, opacity: clamp(s * 3), filter: `blur(${(1 - Math.min(s, 1)) * 10}px)` }}>
          <Img src={TM("pcl_mark.png")} style={{ width: "100%", height: "100%", filter: "drop-shadow(0 0 30px rgba(255,90,40,.6))" }} />
          <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", WebkitMaskImage: `url(${TM("pcl_mark.png")})`, WebkitMaskSize: "100% 100%", background: `linear-gradient(105deg, transparent ${sweep - 15}%, rgba(255,250,220,.95) ${sweep}%, transparent ${sweep + 15}%)` }} />
        </div>
        <div style={{ position: "absolute", top: 990, width: W, textAlign: "center", fontFamily: ANTON, lineHeight: 0.95 }}>
          <div style={{ fontSize: 240, color: "#fff", transform: `scale(${1.8 - Math.min(pcl, 1) * 0.8})`, opacity: clamp(pcl * 3), textShadow: "0 10px 0 rgba(0,0,0,.45), 0 0 40px rgba(255,90,30,.6)" }}>PCL</div>
          <div style={{ fontSize: 124, letterSpacing: 18, color: "#FFE27A", transform: `scale(${2 - Math.min(s4, 1)})`, opacity: clamp(s4 * 3) }}>SEASON 4</div>
        </div>
      </div>
      <Embers palette="fire" count={80} seed={2} />
      <Sparks bursts={[{ at: t0, x: 540, y: 680, n: 200, power: 1.5 }, { at: t0 + B, x: 540, y: 1100, n: 90, power: 1 }, { at: t0 + 2 * B, x: 540, y: 1300, n: 90, power: 1, palette: "gold" }]} seed={3} />
      <Vignette />
      <Flash t={t} at={t0} color="#fff3d0" dur={0.3} peak={1} />
    </AbsoluteFill>
  );
};

// 3. organiser
const Org: React.FC<{ t: number }> = ({ t }) => {
  const [t0, t1] = T.org;
  const s = sp(t, t0 + 0.05, 12, 140);
  const by = eo((t - t0) / 0.3);
  const sweep = interpolate(t - t0, [0.5, 1.3], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = clamp((t - (t1 - 0.15)) / 0.15);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Arena t={t} bright={0.22} zoom={1.25} blur={4} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,200,90,.35), transparent 55%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 400, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 70, letterSpacing: 26, color: "#FFE9A6", opacity: by * (1 - out), transform: `translateY(${(1 - by) * -30}px)` }}>ORGANISED BY</div>
      <div style={{ position: "absolute", left: 540 - 450, top: 520, width: 900, height: 900, transform: `scale(${(1.4 - Math.min(s, 1) * 0.4) * (1 + (t - t0) * 0.03) * (1 + out * 0.4)})`, opacity: clamp(s * 3) * (1 - out) }}>
        <Img src={TM("org.png")} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 0 30px rgba(255,200,80,.5))" }} />
        <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", WebkitMaskImage: `url(${TM("org.png")})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", background: `linear-gradient(105deg, transparent ${sweep - 15}%, rgba(255,255,230,.9) ${sweep}%, transparent ${sweep + 15}%)` }} />
      </div>
      <Embers palette="gold" count={70} seed={160} />
      <Sparks bursts={[{ at: t0, x: 540, y: 900, n: 140, power: 1.2, palette: "gold" }]} seed={161} />
      <Vignette />
      <Flash t={t} at={t0} dur={0.18} peak={0.8} />
    </AbsoluteFill>
  );
};

// 4. one team per bar
const TEAM_NAMES = [["GOLDEN", "GRIFFINS"], ["DARK", "PHOENIX"], ["ROYAL", "LIONS"], ["", "FALCONS"], ["MYSTERY", "CRICKET CLUB"]];
const TeamCard: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const t0 = T.teams[i], t1 = T.teams[i + 1];
  const c = CRESTS[i];
  const s = sp(t, t0, 9, 190);
  const n1 = sp(t, t0 + B, 10, 200);
  const n2 = sp(t, t0 + 1.5 * B, 10, 200);
  const out = clamp((t - (t1 - 0.12)) / 0.12);
  const dir = i % 2 ? -1 : 1;
  return (
    <AbsoluteFill style={{ background: "#03030a", transform: shake(t, t0, 14, 0.3) }}>
      <Arena t={t} bright={0.28} zoom={1.2} blur={3} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 40%, ${c.c}88, transparent 70%)`, mixBlendMode: "screen" }} />
      {/* big outlined team word behind */}
      <div style={{ position: "absolute", top: 160, left: 0, width: W, whiteSpace: "nowrap", textAlign: "center", fontFamily: ANTON, fontSize: 300, color: "transparent", WebkitTextStroke: `3px ${c.c}66`, transform: `translateX(${dir * (60 - (t - t0) * 70)}px)` }}>{TEAM_NAMES[i][1]}</div>
      <div style={{ position: "absolute", left: 540 - 340, top: 330, width: 680, height: 680, transform: `scale(${(2.2 - Math.min(s, 1) * 1.2) * (1 + (t - t0) * 0.04) * (1 + out * 0.5)})`, opacity: clamp(s * 3) * (1 - out) }}>
        <div style={{ position: "absolute", inset: "-8%", borderRadius: "50%", background: `radial-gradient(circle, ${c.c}aa, transparent 65%)`, filter: "blur(14px)" }} />
        <Img src={TR(`crests/${c.f}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 18px 24px rgba(0,0,0,.6))" }} />
      </div>
      <div style={{ position: "absolute", top: 1080, width: W, textAlign: "center", fontFamily: ANTON, lineHeight: 0.95, opacity: 1 - out }}>
        {TEAM_NAMES[i][0] && <div style={{ fontSize: 110, letterSpacing: 14, color: "#fff", transform: `translateX(${(1 - Math.min(n1, 1)) * -700 * dir}px) skewX(-8deg)`, textShadow: "0 8px 0 rgba(0,0,0,.5)" }}>{TEAM_NAMES[i][0]}</div>}
        <div style={{ fontSize: TEAM_NAMES[i][1].length > 9 ? 130 : 180, letterSpacing: 6, color: c.c, transform: `translateX(${(1 - Math.min(n2, 1)) * 700 * dir}px) skewX(-8deg)`, textShadow: "0 8px 0 rgba(0,0,0,.6), 0 0 30px rgba(0,0,0,.5)" }}>{TEAM_NAMES[i][1]}</div>
      </div>
      <div style={{ position: "absolute", top: 240, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 50, letterSpacing: 16, color: "#fff", opacity: 0.85 * (1 - out) }}>TEAM 0{i + 1} / 05</div>
      <Embers palette={i === 4 ? "green" : "fire"} count={70} seed={170 + i} />
      <Sparks bursts={[{ at: t0, x: 540, y: 670, n: 150, power: 1.3, palette: i === 4 ? "green" : "gold" }]} seed={180 + i} />
      <Vignette />
      <Flash t={t} at={t0} dur={0.16} peak={0.7} />
    </AbsoluteFill>
  );
};

// generic beat-timed word slam
type Word = { a: string; b?: string; at: number; big?: number };
const WordSlam: React.FC<{ t: number; words: Word[]; tint: string; seed: number }> = ({ t, words, tint, seed }) => {
  let k = 0;
  words.forEach((w, i) => {
    if (t >= w.at) k = i;
  });
  const w = words[k];
  const s = sp(t, w.at, 9, 220);
  const strobe = Math.floor((t * FPS) / 3);
  return (
    <AbsoluteFill style={{ background: "#000", transform: shake(t, w.at, 14, 0.22) }}>
      <Arena t={t} bright={0.16} zoom={1.3} blur={5} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${tint}66, transparent 60%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 0, left: 0, width: W, height: 1920, opacity: 0.08 + (strobe % 2) * 0.03, fontFamily: ANTON, fontSize: 200, lineHeight: 0.9, color: "#fff", overflow: "hidden", whiteSpace: "nowrap", transform: `translateX(${-(t * 120) % 400}px)` }}>
        {Array.from({ length: 12 }, (_, r) => <div key={r}>{(w.b ? w.a + " " + w.b : w.a) + "  " + (w.b ? w.a + " " + w.b : w.a)}</div>)}
      </div>
      <div style={{ position: "absolute", top: 0, height: 1920, width: W, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: ANTON, lineHeight: 0.92, transform: `scale(${2.2 - Math.min(s, 1) * 1.2})`, opacity: clamp(s * 3) }}>
        <div style={{ fontSize: w.big ?? 330, color: "#fff", textAlign: "center", textShadow: `0 0 40px ${tint}, 0 10px 0 rgba(0,0,0,.6)` }}>{w.a}</div>
        {w.b && <div style={{ fontSize: Math.min(150, 1700 / w.b.length), letterSpacing: 12, color: "#FFE27A", textAlign: "center", textShadow: "0 8px 0 rgba(0,0,0,.6)" }}>{w.b}</div>}
      </div>
      <Embers palette="gold" count={60} seed={seed} speed={1.6} />
      <Sparks bursts={words.map((x) => ({ at: x.at, x: 540, y: 960, n: 70, power: 1, palette: "gold" as const }))} seed={seed + 1} />
      <Vignette />
      <Flash t={t} at={w.at} dur={0.12} peak={0.7} />
    </AbsoluteFill>
  );
};
const WORDS1: Word[] = [{ a: "60", b: "PLAYERS", at: T.words1[0] }, { a: "5", b: "TEAMS", at: T.words1[0] + B }, { a: "1", b: "TROPHY", at: T.words1[0] + 2 * B }];
const TAGLINE: Word[] = [{ a: "THE BATTLE", b: "BEGINS", at: T.tagline[0], big: 180 }];
const DATE: Word[] = [{ a: "20", b: "DECEMBER", at: T.date[0] }, { a: "SUNDAY", at: T.date[0] + B, big: 220 }, { a: "DIEGO", b: "SPORTS ACADEMY", at: T.date[0] + 2 * B, big: 260 }];
const CUP: Word[] = [{ a: "WHO", b: "WILL", at: T.cup[0], big: 300 }, { a: "LIFT", at: T.cup[0] + B, big: 360 }, { a: "THE CUP?", at: T.cup[0] + 2 * B, big: 240 }];

// the one remaining random storm: fewer, bigger, soft-edged pops
const POPS = makePops(T.storm[0], T.storm[1], 1.5, 71, 420, 620, 1.1);
const Storm: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <StormBg t={t} heat={1} />
    <NameTicker t={t} y={280} rot={-6} speed={1100} seed={8} color="#E0201A" />
    <NameTicker t={t} y={1520} rot={5} speed={-1100} seed={9} color="#FFC93C" dark />
    <NameStreaks t={t} t0={T.storm[0]} t1={T.storm[1]} seed={72} perBeat={2} />
    {POPS.map((p, k) => (
      <FacePop key={k} p={p} t={t} />
    ))}
    <Flash t={t} at={T.storm[0]} dur={0.14} peak={0.6} />
  </AbsoluteFill>
);

// 60 PLAYERS wall: 6 × 10 tiles (57 faces + silhouettes for photos still to come), then a slow drift
const SILHOUETTE = 60 - FACE_COUNT;
const Wall: React.FC<{ t: number }> = ({ t }) => {
  const [t0, t1] = T.wall;
  const cols = 6, rows = 10, tw = 1180 / cols, th = 2100 / rows;
  const punch = sp(t, T.wallHit, 8, 200);
  const dim = clamp((t - T.wallHit - 0.4) / 0.5) * 0.45;
  const drift = clamp((t - T.wallHit) / (t1 - T.wallHit));
  // shuffle so silhouettes are scattered
  const order = Array.from({ length: 60 }, (_, k) => k).sort((a, b) => rnd(a, 301) - rnd(b, 301));
  const tiles = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      const idx = order[k];
      const at = t0 + rnd(k, 77) * (T.wallHit - t0 - 0.25);
      const f = sp(t, at, 12, 200);
      const col = TEAM_COLORS[(k * 3) % 5];
      const sil = idx >= FACE_COUNT && SILHOUETTE > 0;
      tiles.push(
        <div key={k} style={{ position: "absolute", left: c * tw, top: r * th, width: tw, height: th, perspective: 600 }}>
          <div style={{ position: "absolute", inset: 3, transform: `rotateY(${(1 - Math.min(f, 1)) * 90}deg)`, opacity: t >= at ? 1 : 0, background: `linear-gradient(160deg, ${col}, #0b0b18 80%)`, overflow: "hidden" }}>
            {sil ? (
              <svg viewBox="0 0 100 100" style={{ position: "absolute", left: "10%", bottom: 0, width: "80%", height: "85%" }}>
                <circle cx="50" cy="36" r="20" fill="rgba(0,0,0,.55)" />
                <path d="M10 100 Q12 62 50 60 Q88 62 90 100 Z" fill="rgba(0,0,0,.55)" />
                <text x="50" y="44" textAnchor="middle" fontFamily="Anton" fontSize="22" fill="rgba(255,255,255,.7)">?</text>
              </svg>
            ) : (
              <Img src={face(idx)} style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%" }} />
            )}
          </div>
        </div>,
      );
    }
  const zoom = t >= T.wallHit ? 1 + (1 - Math.min(punch, 1)) * 0.25 : 1;
  return (
    <AbsoluteFill style={{ background: "#000", transform: shake(t, T.wallHit, 20, 0.4), overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -50 - drift * 40, top: -90 + drift * 60, width: 1180, height: 2100, transform: `scale(${zoom * (1 + drift * 0.12)}) rotate(${-2 + drift * 3}deg)`, filter: `brightness(${1 - dim}) saturate(${t >= T.wallHit ? 1.25 : 1})` }}>{tiles}</div>
      {t >= T.wallHit && <NameRain t={t} t0={T.wallHit} seed={5} />}
      {t >= T.wallHit && (
        <div style={{ position: "absolute", top: 760, width: W, textAlign: "center", fontFamily: ANTON, fontSize: 300, lineHeight: 0.9, color: "#fff", transform: `scale(${2 - Math.min(punch, 1)})`, opacity: clamp(punch * 3), textShadow: "0 0 40px rgba(255,200,60,.8), 0 10px 0 rgba(0,0,0,.6)" }}>
          60
          <div style={{ fontSize: 120, letterSpacing: 18, color: "#FFE27A" }}>PLAYERS</div>
        </div>
      )}
      <Sparks bursts={[{ at: T.wallHit, x: 540, y: 960, n: 220, power: 1.6, palette: "gold" }]} seed={31} />
      <Flash t={t} at={t0} dur={0.15} peak={0.7} />
      <Flash t={t} at={T.wallHit} dur={0.25} peak={1} color="#fff3d0" />
      <Vignette a={0.5} />
    </AbsoluteFill>
  );
};


const Assemble: React.FC<{ t: number }> = ({ t }) => {
  const t0 = T.assemble;
  const [X0, Y0, MW, MH] = MOSAIC.box;
  const step = MOSAIC.step;
  const markIn = eio((t - (T.logo - 0.45)) / 0.45);
  const hero = sp(t, T.logo + 0.05, 14, 120);
  const heroS = 1 - Math.min(hero, 1) * 0.2;
  const sweep = interpolate(t - T.logo, [0.2, 1.0], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pclS = sp(t, T.logo + 0.1, 10, 160);
  const crestA = (i: number) => sp(t, T.logo + 0.45 + i * 0.08, 10, 170);
  const venue = eo((t - T.logo - 0.95) / 0.35);
  const fade = clamp((T.end - t) / 0.4);
  const swirl = clamp((t - t0) / 3.2);
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fade, transform: shake(t, T.logo, 16, 0.35) }}>
      <StormBg t={t} heat={1 - clamp((t - T.logo) / 0.5) * 0.5} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${heroS})`, transformOrigin: `540px ${Y0 - 40}px` }}>
        {/* tiles */}
        {MOSAIC.pts.map(([tx, ty, red], k) => {
          const d = rnd(k, 91) * 2.4;
          const travel = 1.5;
          const p = eio((t - t0 - d) / travel);
          const sa = rnd(k, 92) * Math.PI * 2;
          const sx = 540 + Math.cos(sa) * (900 + rnd(k, 93) * 500);
          const sy = 960 + Math.sin(sa) * (1300 + rnd(k, 94) * 400);
          // curved path: control point swings around the centre
          const cx = 540 + Math.cos(sa + 1.6) * 500, cy = 960 + Math.sin(sa + 1.6) * 600;
          const x = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * cx + p * p * tx;
          const y = (1 - p) * (1 - p) * sy + 2 * (1 - p) * p * cy + p * p * ty;
          const size = step * (1 + (1 - p) * 2.2) * (1 - markIn * 0.15);
          const glow = p >= 1 ? 0.5 + 0.5 * Math.sin(t * 8 + k) : 0;
          return (
            <div key={k} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", overflow: "hidden", background: red ? "#E0201A" : "#1a1f3a", border: `2px solid ${red ? "#ff7a6a" : `rgba(255,230,160,${0.5 + glow * 0.5})`}`, opacity: (t >= t0 + d ? 1 : 0) * (1 - markIn), boxShadow: `0 0 ${6 + glow * 10}px rgba(255,200,80,.6)` }}>
              <Img src={face(k * 3)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%" }} />
            </div>
          );
        })}
        {/* the real mark resolves out of the mosaic */}
        <div style={{ position: "absolute", left: X0, top: Y0, width: MW, height: MH, opacity: markIn }}>
          <Img src={TM("pcl_mark.png")} style={{ width: "100%", height: "100%", filter: "drop-shadow(0 0 30px rgba(255,90,40,.6))" }} />
          <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", WebkitMaskImage: `url(${TM("pcl_mark.png")})`, WebkitMaskSize: "100% 100%", background: `linear-gradient(105deg, transparent ${sweep - 15}%, rgba(255,250,220,.95) ${sweep}%, transparent ${sweep + 15}%)` }} />
        </div>
      </div>
      {/* swirl text during the swarm */}
      {t < T.logo - 0.4 && (
        <div style={{ position: "absolute", top: 1480, width: W, textAlign: "center", fontFamily: BEBAS, fontSize: 64, letterSpacing: 20, color: "#FFE9A6", opacity: eo(swirl * 3) * (1 - markIn) }}>
          ONE TOURNAMENT
        </div>
      )}
      {t >= T.logo && (
        <>
          <Img src={TM("org.png")} style={{ position: "absolute", left: 540 - 70, top: 200, width: 140, height: 140, opacity: venue }} />
          <div style={{ position: "absolute", top: 960, width: W, textAlign: "center", fontFamily: ANTON, lineHeight: 0.95, transform: `scale(${1.8 - Math.min(pclS, 1) * 0.8})`, opacity: clamp(pclS * 3) }}>
            <span style={{ fontSize: 170, color: "#fff", textShadow: "0 8px 0 rgba(0,0,0,.5), 0 0 30px rgba(255,90,30,.6)" }}>PCL </span>
            <span style={{ fontSize: 120, letterSpacing: 10, color: "#FFE27A", textShadow: "0 8px 0 rgba(0,0,0,.5)" }}>SEASON 4</span>
          </div>
          <div style={{ position: "absolute", top: 1145, left: 60, width: 960, display: "flex", justifyContent: "space-between" }}>
            {CRESTS.map((c, i) => {
              const a = crestA(i);
              return <Img key={c.f} src={TR(`crests/${c.f}.png`)} style={{ width: 176, height: 176, objectFit: "contain", transform: `scale(${Math.min(a, 1.1)}) translateY(${(1 - Math.min(a, 1)) * 60}px)`, opacity: clamp(a * 3), filter: "drop-shadow(0 10px 14px rgba(0,0,0,.6))" }} />;
            })}
          </div>
          <div style={{ position: "absolute", top: 1345, width: W, textAlign: "center", fontFamily: TEKO, fontWeight: 600, fontSize: 52, letterSpacing: 5, color: "#fff", opacity: venue, transform: `translateY(${(1 - venue) * 30}px)`, textShadow: "0 4px 10px rgba(0,0,0,.7)" }}>
            20 DECEMBER 2026 <span style={{ color: "#FFC93C" }}>◆</span> DIEGO SPORTS ACADEMY
          </div>
        </>
      )}
      <Sparks bursts={[{ at: T.logo, x: 540, y: 700, n: 240, power: 1.6, palette: "gold" }, { at: T.logo + 0.5, x: 540, y: 1230, n: 80, power: 0.8 }]} seed={95} />
      <Flash t={t} at={T.logo} dur={0.3} peak={1} color="#fff3d0" />
    </AbsoluteFill>
  );
};

// cricket clip shot (pre-cut vertical file), with a grade and a punch-in
const ClipShot: React.FC<{ c: Clip; t: number }> = ({ c, t }) => {
  const lt = t - c.at;
  const z = 1.04 + lt * 0.05;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={Math.round(c.at * FPS)} durationInFrames={Math.round(c.dur * FPS) + 1} layout="none">
        <OffthreadVideo src={TR(c.file)} muted style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, filter: "contrast(1.12) saturate(1.2)" }} />
      </Sequence>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, transparent 55%, rgba(0,0,0,.6))" }} />
      <Flash t={t} at={c.at} dur={0.12} peak={0.8} />
    </AbsoluteFill>
  );
};

// ── composition ────────────────────────────────────────────────────────
export const PclTournament: React.FC<{ withSong?: boolean }> = ({ withSong = true }) => {
  const t = useCurrentFrame() / FPS;
  const clip = CLIPS.find((c) => t >= c.at && t < c.at + c.dur);
  let scene: React.ReactNode;
  const inW = (w: number[]) => t >= w[0] && t < w[1];
  if (clip) scene = <ClipShot c={clip} t={t} />;
  else if (inW(T.fly)) scene = <FlyThrough t={t} />;
  else if (inW(T.logoHero)) scene = <LogoHero t={t} />;
  else if (inW(T.org)) scene = <Org t={t} />;
  else if (t >= T.teams[0] && t < T.teams[5]) {
    let i = 0;
    T.teams.forEach((x, k) => {
      if (t >= x && k < 5) i = k;
    });
    scene = <TeamCard t={t} i={i} />;
  } else if (inW(T.words1)) scene = <WordSlam t={t} words={WORDS1} tint="#FF7A2A" seed={201} />;
  else if (t < T.join) scene = <WordSlam t={t} words={TAGLINE} tint="#E0201A" seed={211} />;
  else if (inW(T.wall)) scene = <Wall t={t} />;
  else if (inW(T.date)) scene = <WordSlam t={t} words={DATE} tint="#FFC93C" seed={221} />;
  else if (inW(T.storm)) scene = <Storm t={t} />;
  else if (inW(T.cup)) scene = <WordSlam t={t} words={CUP} tint="#FF4A2A" seed={231} />;
  else scene = <Assemble t={t} />;
  // ball zoom-through transition into part 2
  const tz = clamp((t - (T.join - 0.35)) / 0.35);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scene}
      {t >= T.join - 0.35 && t < T.join + 0.12 && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: 540 - 60, top: 960 - 60, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #ff8a7a, #c4120c 55%, #5a0300)", transform: `scale(${t < T.join ? 0.3 + tz * tz * 30 : 30})`, boxShadow: "0 0 40px rgba(255,60,40,.8)" }}>
            <div style={{ position: "absolute", left: "48%", top: 0, width: "4%", height: "100%", background: "repeating-linear-gradient(180deg, #fff 0 6%, transparent 6% 12%)", opacity: 0.8 }} />
          </div>
        </AbsoluteFill>
      )}
      {withSong && <Audio src={TR("song.wav")} />}
    </AbsoluteFill>
  );
};
