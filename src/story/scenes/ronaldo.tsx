import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import { Flag, StadiumBg } from "./football";
import type { SceneProps } from "./index";

/* Ronaldo retirement tribute (ronaldo-retirement): real photos / clips supplied by the user in
   public/football/ronaldo/ (clips/ for video). Every photo slot falls back to a labelled placeholder
   until the file exists, so the video always renders. Danish presents; Jack only plays the mocker. */

const GOLD = "#FFD24A";
const CREAM = "#FFF6DA";
const INK = "#141014";
const RED = "#DA291C";
const GREEN = "#0B7A43";
const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";

export const has = (p?: string) => !!p && getStaticFiles().some((f) => f.name === p);
export const popIn = (t: number, at: number, len = 0.35) => (t < at ? 0 : Easing.out(Easing.back(1.8))(Math.min(1, (t - at) / len)));
export const lin = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / Math.max(0.001, b - a)));
/** deterministic 0..1 noise */
export const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const SFX = { pop: "audio/sfx/pop.wav", whoosh: "audio/sfx/whoosh.wav", chime: "audio/sfx/chime.wav", tick: "audio/sfx/tick.wav", sting: "audio/sfx/sting.wav", stamp: "audio/sfx/stamp.wav", gavel: "audio/sfx/gavel.wav" };
export const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 0.35 }) => {
  const { fps } = useVideoConfig();
  if (!has(src) || at < 0) return null;
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(src)} volume={vol} />
    </Sequence>
  );
};

type MSpec = { pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none"; at?: number };
const Danish: React.FC<MSpec> = (m) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.15} glow={DANISH_GOLD} />;
const Jack: React.FC<MSpec> = (m) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.1} glow={JACK_RED} bob={0.6} />;

// ─── media: clip → photo → labelled placeholder ──────────────────────────
const Placeholder: React.FC<{ name: string }> = ({ name }) => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg, #3A2A30, #1A1418)", position: "relative", overflow: "hidden" }}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "88%" }}>
      <circle cx={50} cy={40} r={16} fill="#5A4650" />
      <path d="M18,100 Q20,64 50,62 Q80,64 82,100 Z" fill="#5A4650" />
      <text x={50} y={85} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={13} fill="#C9B9C2" opacity={0.6}>
        7
      </text>
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontFamily: fonts.latin, fontWeight: 700, fontSize: 22, color: "#E8D9E0", opacity: 0.75 }}>PHOTO · {name.split("/").pop()}</div>
  </div>
);

export const Media: React.FC<{ src?: string; clip?: string; pos?: string; zoom?: number; filter?: string; clipFrom?: number; clipSec?: number; clipPos?: string }> = ({ src, clip, pos = "50% 25%", zoom = 1, filter, clipFrom = 0, clipSec, clipPos }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom})`, filter };
  if (has(clip)) {
    const video = <OffthreadVideo src={staticFile(clip!)} muted startFrom={Math.round(clipFrom * fps)} style={{ ...st, objectPosition: clipPos ?? "50% 50%" }} />;
    // short clip: play it, then crossfade to the still photo (clipSec = when the clip runs out)
    if (clipSec === undefined || !has(src)) return video;
    const k = Math.min(1, Math.max(0, (f / fps - (clipSec - 0.35)) / 0.35));
    return (
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {k < 1 && <AbsoluteFill>{video}</AbsoluteFill>}
        {k > 0 && <AbsoluteFill style={{ opacity: k }}><Img src={staticFile(src!)} style={st} /></AbsoluteFill>}
      </div>
    );
  }
  if (has(src)) return <Img src={staticFile(src!)} style={st} />;
  return (
    <div style={{ width: "100%", height: "100%", filter }}>
      <Placeholder name={src ?? clip ?? "photo"} />
    </div>
  );
};

/** A framed photo/clip card that springs in. */
export const Frame: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; at?: number; src?: string; clip?: string; clipSec?: number; clipPos?: string; pos?: string; border?: string; label?: string; gray?: number; kb?: number; glow?: string; children?: React.ReactNode; bob?: boolean }> = ({ x, y, w, h, rot = 0, at = 0, src, clip, clipSec, clipPos, pos, border = "#F4EEE4", label, gray = 0, kb = 0, glow = "rgba(255,200,90,0.3)", children, bob = true }) => {
  const t = useT();
  const s = popIn(t, at, 0.5);
  if (s <= 0) return null;
  const b = bob ? Math.sin(t * 1.5 + x * 0.01) * 5 : 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + b + (1 - Math.min(1, s)) * 140, width: w, height: h, opacity: Math.min(1, s * 1.6), transform: `rotate(${rot * Math.min(1, s)}deg) scale(${0.85 + 0.15 * s})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden", background: "#111", border: `8px solid ${border}`, boxShadow: `0 22px 40px rgba(0,0,0,0.55), 0 0 60px ${glow}` }}>
        <Media src={src} clip={clip} clipSec={clipSec} clipPos={clipPos} pos={pos} zoom={1.04 + 0.08 * kb} filter={gray > 0 ? `grayscale(${gray}) brightness(${1 - 0.35 * gray})` : undefined} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 65%, rgba(0,0,0,0.6) 100%)" }} />
        {children}
      </div>
      {label && <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(28, w * 0.09), letterSpacing: "0.1em", color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>{label}</div>}
    </div>
  );
};

/** Big title: Malayalam line + small English line. */
export const Headline: React.FC<{ ml: string; en?: string; y: number; at?: number; size?: number; color?: string }> = ({ ml, en, y, at = 0, size = 96, color = CREAM }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.15, color, WebkitTextStroke: "6px #141014", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.2em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.85)", marginTop: 4 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Rubber stamp that slams in. */
export const Slam: React.FC<{ text: string; sub?: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number }> = ({ text, sub, x, y, at, rot = -10, color = "#E8463C", size = 110 }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.16);
  const sc = 2.4 - 1.4 * Easing.out(Easing.cubic)(p);
  const shake = p >= 1 && t - at < 0.4 ? Math.sin((t - at) * 90) * 6 * (1 - (t - at) / 0.4) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc}) translateX(${shake}px)`, opacity: Math.min(1, p * 2), zIndex: 6 }}>
      <div style={{ border: `10px solid ${color}`, borderRadius: 20, padding: "6px 30px", background: "rgba(20,10,12,0.25)", textAlign: "center", boxShadow: `0 0 40px ${color}66` }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: size, letterSpacing: "0.06em", color, lineHeight: 1.05 }}>{text}</div>
        {sub && <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size * 0.36, color }}>{sub}</div>}
      </div>
    </div>
  );
};

/** Floating "HA HA" laughs. */
const Laughs: React.FC<{ at: number; x: number; y: number; n?: number; color?: string }> = ({ at, x, y, n = 6, color = "#FF8A7A" }) => {
  const t = useT();
  return (
    <>
      {new Array(n).fill(0).map((_, k) => {
        const st = at + k * 0.28;
        const p = ((t - st) % 1.7) / 1.7;
        if (t < st) return null;
        return (
          <div key={k} style={{ position: "absolute", left: x + (rnd(k) - 0.5) * 260 + p * 40, top: y - p * 260, fontFamily: fonts.latin, fontWeight: 800, fontSize: 46 + rnd(k, 2) * 30, color, opacity: Math.sin(p * Math.PI), transform: `rotate(${(rnd(k, 3) - 0.5) * 30}deg)`, textShadow: "0 3px 0 #141014" }}>
            HA{k % 2 ? "HA" : " HA"}
          </div>
        );
      })}
    </>
  );
};

/** Drawn laughing-face icon (no emoji font needed). */
const LaughFace: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="#FFC83A" stroke={INK} strokeWidth={4} />
    <path d="M24,38 Q32,30 40,38 M60,38 Q68,30 76,38" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M24,54 Q50,92 76,54 Z" fill="#7A1E1E" stroke={INK} strokeWidth={4} />
    <path d="M14,44 Q8,58 16,64 Q24,58 14,44 Z M86,44 Q92,58 84,64 Q76,58 86,44 Z" fill="#5DC8FF" />
  </svg>
);

const Ball: React.FC<{ r: number }> = ({ r }) => (
  <g>
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={r * 0.1} />
    <path d={`M0,${-r * 0.36} L${r * 0.34},${-r * 0.1} L${r * 0.21},${r * 0.3} L${-r * 0.21},${r * 0.3} L${-r * 0.34},${-r * 0.1} Z`} fill={INK} />
  </g>
);

const Trophy: React.FC<{ w: number; color?: string }> = ({ w, color = "#F0CB74" }) => (
  <svg width={w} height={w * 1.2} viewBox="0 0 100 120" style={{ display: "block", filter: "drop-shadow(0 0 18px rgba(255,210,90,0.7))" }}>
    <path d="M28,10 H72 V36 Q72,66 50,72 Q28,66 28,36 Z" fill={color} stroke={INK} strokeWidth={4} />
    <path d="M28,18 Q8,18 12,36 Q16,50 30,48 M72,18 Q92,18 88,36 Q84,50 70,48" fill="none" stroke={color} strokeWidth={7} />
    <path d="M38,16 Q36,40 46,56" fill="none" stroke="#FFF6DA" strokeWidth={4} opacity={0.6} />
    <rect x={44} y={72} width={12} height={18} fill="#D9A84A" stroke={INK} strokeWidth={3} />
    <rect x={30} y={90} width={40} height={14} rx={3} fill="#8A5A2A" stroke={INK} strokeWidth={4} />
    <rect x={24} y={104} width={52} height={10} rx={3} fill="#5A3A1A" stroke={INK} strokeWidth={4} />
  </svg>
);

/** Gold silhouette of a player (bust). */
const Bust: React.FC<{ w: number; q?: boolean; color?: string }> = ({ w, q, color = "#D9A84A" }) => (
  <svg width={w} height={w * 1.2} viewBox="0 0 100 120" style={{ display: "block", filter: `drop-shadow(0 0 16px rgba(255,210,90,0.6))` }}>
    <circle cx={50} cy={38} r={22} fill={color} />
    <path d="M10,120 Q12,72 50,68 Q88,72 90,120 Z" fill={color} />
    {q && (
      <text x={50} y={50} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={34} fill="#3A2408">
        ?
      </text>
    )}
  </svg>
);

/** Trophy photo supplied on a white background → shown as a white tile. */
const TrophyTile: React.FC<{ src: string; w: number; h: number }> = ({ src, w, h }) => (
  <div style={{ width: w, height: h, borderRadius: 22, background: "#fff", border: `6px solid ${GOLD}`, boxShadow: "0 14px 30px rgba(0,0,0,0.5), 0 0 40px rgba(255,210,90,0.6)", overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 10, boxSizing: "border-box" }} />
  </div>
);

const PortugalBg: React.FC<{ children?: React.ReactNode; dim?: number; tint?: string }> = ({ children, dim = 0, tint = "#3A1418" }) => (
  <StadiumBg tint={tint} rays="255,215,150" dim={dim}>
    {children}
  </StadiumBg>
);

// ─── memeHook: "Penaldo retired" — the mockers' version (Jack) ───────────
const MemeHook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photo = props.photo as string;
  if (props.variant === "paper") {
    const spin = lin(t, 0.05, 0.75);
    const e = Easing.out(Easing.cubic)(spin);
    const clown = popIn(t, dur * 0.42, 0.4);
    return (
      <PortugalBg tint="#3A1A1E">
        <div style={{ position: "absolute", left: 540 - 400, top: 420, width: 800, height: 980, background: "#EFE8D6", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.6)", transform: `rotate(${(1 - e) * 720 - 3}deg) scale(${0.15 + 0.85 * e})`, padding: 34, boxSizing: "border-box" }}>
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 40, letterSpacing: "0.3em", textAlign: "center", color: "#2A2420", borderBottom: "4px double #2A2420", paddingBottom: 8 }}>THE DAILY TROLL</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 104, lineHeight: 1.0, textAlign: "center", color: "#1A1414", marginTop: 18 }}>PENALDO</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 74, lineHeight: 1.0, textAlign: "center", color: "#B8261C" }}>RETIRES!</div>
          <div style={{ position: "relative", margin: "24px auto 0", width: 560, height: 470, border: "4px solid #2A2420", overflow: "hidden" }}>
            <Media src={photo} filter="grayscale(1) contrast(1.15)" />
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ flex: 1, height: 12, background: "#B9B09A", borderRadius: 6 }} />
            ))}
          </div>
        </div>
        {clown > 0 && (
          <div style={{ position: "absolute", left: 640, top: 760, transform: `scale(${clown}) rotate(12deg)` }}>
            <svg width={260} height={260} viewBox="0 0 100 100">
              <circle cx={22} cy={34} r={16} fill="#FF4FA0" />
              <circle cx={78} cy={34} r={16} fill="#3AC8FF" />
              <circle cx={30} cy={20} r={14} fill="#FFD24A" />
              <circle cx={70} cy={20} r={14} fill="#7CF29B" />
              <circle cx={50} cy={55} r={34} fill="#FFF6E8" stroke={INK} strokeWidth={3} />
              <circle cx={38} cy={48} r={4} fill={INK} />
              <circle cx={62} cy={48} r={4} fill={INK} />
              <circle cx={50} cy={60} r={9} fill="#E8261C" stroke={INK} strokeWidth={2} />
              <path d="M32,70 Q50,86 68,70" fill="none" stroke="#E8261C" strokeWidth={5} strokeLinecap="round" />
            </svg>
          </div>
        )}
        <Sfx at={dur * 0.42} src={SFX.pop} vol={0.4} />
        <Laughs at={dur * 0.35} x={240} y={1400} n={5} />
        <Jack pose="overconfident" x={220} y={1900} h={520} at={0.3} />
      </PortugalBg>
    );
  }
  // stamp variant
  const slamAt = dur * 0.38;
  return (
    <PortugalBg tint="#3A1A1E">
      <Frame x={600} y={860} w={640} h={800} rot={3} at={0.05} src={photo} gray={0.3} kb={t / dur} />
      <Slam text="PENALDO" x={600} y={900} at={slamAt} rot={-12} size={120} />
      <Sfx at={slamAt} src={SFX.stamp} vol={0.5} />
      <Laughs at={slamAt + 0.2} x={250} y={1350} n={6} />
      <Jack pose="overconfident" x={220} y={1910} h={600} at={0.15} />
    </PortugalBg>
  );
};

// ─── commentFlood: mocking comments everywhere ───────────────────────────
const COMMENTS = [
  { u: "troll_king", c: "Penaldo hahaha" },
  { u: "messi_fan10", c: "Finally retired!" },
  { u: "goatdebate", c: "Clown retirement" },
  { u: "unni_fc", c: "പെനാൽഡോ പോയി" },
  { u: "x_footy", c: "Penalty merchant" },
  { u: "rahul.m", c: "Overrated!!" },
  { u: "kerala_ultras", c: "ബൈ ബൈ പെനാൽഡോ" },
  { u: "ball_knower", c: "SIUUU... no more" },
  { u: "memes_daily", c: "Bench warmer" },
  { u: "akhil_7", c: "Penaldo out" },
];
const CommentFlood: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const span = Math.max(1.2, dur * 0.7);
  return (
    <PortugalBg tint="#24182E" dim={0.1}>
      {COMMENTS.map((c, k) => {
        const at = 0.15 + (k / COMMENTS.length) * span;
        const s = popIn(t, at, 0.3);
        if (s <= 0) return null;
        const x = 70 + rnd(k, 1) * 380;
        const y = 380 + ((k * 113) % 980);
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y + Math.sin(t * 2 + k) * 6, transform: `scale(${s}) rotate(${(rnd(k, 4) - 0.5) * 8}deg)`, transformOrigin: "0% 50%", display: "flex", alignItems: "center", gap: 14, background: "rgba(250,248,244,0.96)", borderRadius: 26, padding: "14px 22px", boxShadow: "0 10px 24px rgba(0,0,0,0.45)", maxWidth: 620 }}>
            <div style={{ width: 62, height: 62, borderRadius: "50%", background: ["#E8463C", "#5DA9E8", "#7CF29B", "#FFB84A", "#B07CFF"][k % 5], display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, color: "#fff" }}>{c.u[0].toUpperCase()}</div>
            <div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 22, color: "#7A7480" }}>@{c.u}</div>
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 38, color: INK }}>{c.c}</div>
            </div>
            <LaughFace s={54} />
          </div>
        );
      })}
      {COMMENTS.map((_, k) => (
        <Sfx key={k} at={0.15 + (k / COMMENTS.length) * span} src={SFX.tick} vol={0.18} />
      ))}
      <Danish pose="curious" x={860} y={1910} h={520} at={0.4} />
    </PortugalBg>
  );
};

// ─── questionReveal: "but… who WAS Cristiano to Portugal?" ───────────────
const QuestionReveal: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const blow = lin(t, 0.0, 0.6);
  const light = ramp(t, 0.4, 1.2);
  const q = popIn(t, dur * 0.55, 0.45);
  return (
    <PortugalBg tint="#1A1A2E" dim={0.35 * (1 - light)}>
      {/* the last comments blow away */}
      {blow < 1 &&
        COMMENTS.slice(0, 6).map((c, k) => {
          const ang = (k / 6) * Math.PI * 2;
          const d = Easing.in(Easing.quad)(blow) * 1200;
          return (
            <div key={k} style={{ position: "absolute", left: 300 + Math.cos(ang) * d, top: 700 + (k % 3) * 220 + Math.sin(ang) * d, opacity: 1 - blow, filter: `blur(${blow * 10}px)`, background: "rgba(250,248,244,0.9)", borderRadius: 22, padding: "10px 20px", fontFamily: fonts.ml, fontWeight: 800, fontSize: 34, color: INK }}>
              {c.c}
            </div>
          );
        })}
      <div style={{ position: "absolute", left: 540 - 380, top: 0, width: 760, height: 1500, background: `linear-gradient(180deg, rgba(255,230,160,${0.28 * light}), transparent 85%)`, clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
      <Frame x={560} y={860} w={600} h={780} at={0.45} src={props.photo as string} border={GOLD} glow={`rgba(255,210,74,${0.6 * light})`} kb={t / dur} />
      {q > 0 && (
        <div style={{ position: "absolute", left: 790, top: 360, fontFamily: fonts.latin, fontWeight: 800, fontSize: 280, color: GOLD, WebkitTextStroke: "10px #141014", paintOrder: "stroke fill", transform: `scale(${q}) rotate(${12 + Math.sin(t * 3) * 4}deg)`, textShadow: "0 0 50px rgba(255,210,74,0.8)" }}>?</div>
      )}
      <Sfx at={0.05} src={SFX.whoosh} vol={0.35} />
      <Sfx at={dur * 0.55} src={SFX.sting} vol={0.3} />
      <Danish pose="thinking" x={220} y={1910} h={560} enter="slideL" at={0.6} />
    </PortugalBg>
  );
};

// ─── legendsWall: not only Ronaldo — other legends appear ────────────────
const LegendsWall: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const move = ramp(t, dur * 0.3, dur * 0.3 + 0.6);
  return (
    <PortugalBg>
      <div style={{ position: "absolute", left: 540 - 420, top: 380, opacity: 0.22, transform: `skewY(${Math.sin(t * 2) * 2}deg)` }}>
        <Flag code="por" w={840} />
      </div>
      <Frame x={540 - 250 * move} y={880} w={520 - 120 * move} h={680 - 150 * move} at={0.05} src={props.photo as string} gray={0.4 * move} />
      {[0, 1, 2].map((k) => {
        const s = popIn(t, dur * 0.42 + k * 0.25, 0.4);
        if (s <= 0) return null;
        return (
          <div key={k} style={{ position: "absolute", left: 560 + k * 150, top: 560 + (k % 2) * 260, transform: `scale(${s})` }}>
            <Bust w={190} q />
          </div>
        );
      })}
      <Danish pose="pointing" x={860} y={1910} h={520} at={0.3} />
    </PortugalBg>
  );
};

// ─── legendBeats: one legend per spoken name (props.beats + beatTimes) ───
interface LBeat {
  ml: string;
  name: string;
  en: string;
  src?: string;
  intro?: boolean;
}
const LegendBeats: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beats = (props.beats as LBeat[]) ?? [];
  const even = dur / Math.max(1, beats.length);
  const times = Array.isArray(props.beatTimes) && (props.beatTimes as number[]).length === beats.length ? (props.beatTimes as number[]) : beats.map((_, k) => k * even);
  let i = 0;
  while (i < beats.length - 1 && t >= times[i + 1]) i++;
  const b = beats[i];
  const start = times[i];
  const local = t - start;
  const whip = i === 0 ? 0 : 1 - Easing.out(Easing.cubic)(Math.min(1, local / 0.18));
  const word = spring({ frame: f - (start + 0.04) * fps, fps, config: { damping: 12, stiffness: 220 } });
  const len = (i < beats.length - 1 ? times[i + 1] : dur) - start;
  const p = Math.min(1, local / Math.max(0.1, len));
  return (
    <PortugalBg>
      <AbsoluteFill style={{ transform: `translateX(${whip * 420}px)`, filter: whip > 0.02 ? `blur(${whip * 16}px)` : undefined }}>
        {b.intro ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 10 }}>
            {[0, 1, 2, 3].map((k) => (
              <div key={k} style={{ transform: `scale(${popIn(t, 0.2 + k * 0.15)}) translateY(${Math.sin(t * 2 + k) * 8}px)` }}>
                <Bust w={220} />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div style={{ position: "absolute", left: 90, top: 400, width: 580, height: 780, borderRadius: 30, overflow: "hidden", border: `8px solid ${GOLD}`, boxShadow: "0 24px 50px rgba(0,0,0,0.6), 0 0 60px rgba(255,210,74,0.35)", transform: "rotate(-3deg)" }}>
              <Media src={b.src} zoom={1.05 + 0.08 * p} />
            </div>
            <div style={{ position: "absolute", left: 66, top: 370, transform: "rotate(-10deg)" }}>
              <Flag code="por" w={170} />
            </div>
          </>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1210, left: 0, right: 0, textAlign: "center", transform: `scale(${0.6 + 0.4 * word})`, opacity: Math.min(1, word * 1.5) }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 104, lineHeight: 1.15, color: CREAM, WebkitTextStroke: "6px #141014", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>{b.name}</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 38, letterSpacing: "0.24em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>{b.en.toUpperCase()}</div>
      </div>
      <Mascot key={i} who="danish" pose={b.intro ? "presenting" : "pointing"} x={860} y={1910} h={480} enter="pop" enterAt={start} glow={DANISH_GOLD} />
      <AbsoluteFill style={{ background: `rgba(255,230,150,${0.28 * whip})` }} />
    </PortugalBg>
  );
};

// ─── legendsLineup: the legends fanned out — "and many more" ─────────────
const LegendsLineup: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photos = (props.photos as string[]) ?? [];
  const more = popIn(t, dur * 0.45, 0.4);
  return (
    <PortugalBg>
      {/* a crowd of silhouettes behind = "many more" */}
      {new Array(9).fill(0).map((_, k) => {
        const s = popIn(t, dur * 0.4 + k * 0.06);
        return (
          <div key={k} style={{ position: "absolute", left: 30 + k * 115, top: 1060 + (k % 2) * 30, opacity: 0.5 * s, transform: `scale(${0.6 * s})` }}>
            <Bust w={150} color="#8A6A2A" />
          </div>
        );
      })}
      {photos.map((src, k) => (
        <Frame key={k} x={170 + k * 247} y={720 + (k % 2) * 60} w={250} h={340} rot={(k - 1.5) * 4} at={0.1 + k * 0.15} src={src} border={GOLD} />
      ))}
      {more > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", transform: `scale(${more})`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 70, color: GOLD, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill" }}>+ MANY MORE</div>
      )}
      <Danish pose="presenting" x={540} y={1910} h={500} enter="rise" at={0.3} />
    </PortugalBg>
  );
};

// ─── legendsGrid: all the legends on ONE slide, each popping in on its name ─
interface LCard {
  src?: string;
  name: string;
  en: string;
}
const LegendsGrid: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const cards = (props.legends as LCard[]) ?? [];
  const pops = Array.isArray(props.pops) && (props.pops as number[]).length === cards.length ? (props.pops as number[]) : cards.map((_, k) => 0.6 + k * 0.6);
  const moreAt = (props.moreAt as number) ?? dur * 0.6;
  const head = popIn(t, 0.05, 0.4);
  const more = popIn(t, moreAt, 0.4);
  let cur = -1;
  pops.forEach((p, k) => {
    if (t >= p) cur = k;
  });
  const W = 440;
  const H = 520;
  return (
    <PortugalBg>
      <GodRays x={540} y={300} color="255,220,140" strength={0.5} count={10} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", transform: `scale(${0.6 + 0.4 * head})`, opacity: Math.min(1, head * 1.5) }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 92, lineHeight: 1.1, color: GOLD, WebkitTextStroke: "6px #141014", paintOrder: "stroke fill" }}>ഇതിഹാസങ്ങൾ</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.24em", color: CREAM, textShadow: "0 3px 10px rgba(0,0,0,0.85)" }}>LEGENDS OF PORTUGAL</div>
      </div>
      {/* "many more": a crowd of gold silhouettes rises behind the grid */}
      {new Array(9).fill(0).map((_, k) => {
        const s = popIn(t, moreAt + k * 0.04);
        return s > 0 ? (
          <div key={k} style={{ position: "absolute", left: 20 + k * 118, top: 1430 + (k % 2) * 26, opacity: 0.55 * Math.min(1, s), transform: `scale(${0.62 * s})`, transformOrigin: "50% 100%" }}>
            <Bust w={150} color="#8A6A2A" />
          </div>
        ) : null;
      })}
      {cards.map((c, k) => {
        const x = k % 2 === 0 ? 290 : 790;
        const y = k < 2 ? 660 : 1210;
        const hot = k === cur && t - pops[k] < 0.9;
        const s = popIn(t, pops[k], 0.3);
        if (s <= 0) return null;
        return (
          <div key={k} style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, transform: `scale(${(0.5 + 0.5 * s) * (hot ? 1.05 : 1)}) rotate(${(k % 2 ? 2.5 : -2.5) * Math.min(1, s)}deg)`, opacity: Math.min(1, s * 2) }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden", background: "#111", border: `8px solid ${hot ? GOLD : "#F4EEE4"}`, boxShadow: `0 22px 40px rgba(0,0,0,0.55), 0 0 ${hot ? 70 : 30}px rgba(255,210,74,${hot ? 0.7 : 0.3})` }}>
              <Media src={c.src} zoom={1.04 + 0.05 * Math.min(1, (t - pops[k]) / 3)} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.85) 100%)" }} />
              <AbsoluteFill style={{ background: `rgba(255,240,200,${0.6 * Math.max(0, 1 - (t - pops[k]) / 0.2)})` }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center" }}>
                <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 54, lineHeight: 1.1, color: CREAM, WebkitTextStroke: "4px #141014", paintOrder: "stroke fill" }}>{c.name}</div>
                <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 24, letterSpacing: "0.18em", color: GOLD }}>{c.en.toUpperCase()}</div>
              </div>
            </div>
          </div>
        );
      })}
      {pops.map((p, k) => (
        <Sfx key={k} at={p} src={SFX.pop} vol={0.32} />
      ))}
      {more > 0 && (
        <div style={{ position: "absolute", left: 0, width: 760, top: 1560, textAlign: "center", transform: `scale(${more})`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 70, color: GOLD, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill" }}>+ MANY MORE</div>
      )}
      <Sfx at={moreAt} src={SFX.whoosh} vol={0.3} />
      <Danish pose={cur >= 0 ? "pointing" : "presenting"} x={900} y={1910} h={380} at={0.2} />
    </PortugalBg>
  );
};

// ─── historyBook: a new chapter "CR7" written into Portugal's history ────
const HistoryBook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photos = (props.photos as string[]) ?? [];
  const open = ramp(t, 0.2, 1.0, Easing.inOut(Easing.cubic));
  const write = ramp(t, dur * 0.35, dur * 0.75, Easing.inOut(Easing.quad));
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  const bx = 540;
  const by = 960;
  return (
    <PortugalBg tint="#2A1A10">
      <GodRays x={bx + 220} y={by - 200} color="255,210,120" strength={0.6 * write} count={8} />
      <div style={{ position: "absolute", left: bx - 470, top: by - 360, width: 940, height: 720, perspective: 2000 }}>
        {/* pages */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#5A3A1E", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }} />
        <div style={{ position: "absolute", left: 16, top: 14, width: 446, height: 692, background: "linear-gradient(90deg, #EADBB8, #F6EBD0 85%, #D8C59C)", borderRadius: "10px 0 0 10px", padding: 30, boxSizing: "border-box" }}>
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 30, color: "#5A3A1E", textAlign: "center", letterSpacing: "0.2em" }}>PORTUGAL</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 24 }}>
            {photos.slice(0, 4).map((src, k) => (
              <div key={k} style={{ height: 250, borderRadius: 10, overflow: "hidden", border: "4px solid #8A6A3A", filter: "sepia(0.6)" }}>
                <Media src={src} />
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", left: 478, top: 14, width: 446, height: 692, background: "linear-gradient(90deg, #D8C59C, #F6EBD0 15%, #EADBB8)", borderRadius: "0 10px 10px 0", padding: 30, boxSizing: "border-box", textAlign: "center" }}>
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 28, color: "#8A6A3A", letterSpacing: "0.25em", opacity: write > 0 ? 1 : 0 }}>NEW CHAPTER</div>
          <div style={{ margin: "18px auto", width: 300, height: 330, borderRadius: 160, overflow: "hidden", border: `6px solid ${GOLD}`, opacity: ramp(t, dur * 0.3, dur * 0.45), boxShadow: `0 0 ${40 * glow}px rgba(255,200,80,0.7)` }}>
            <Media src={props.photo as string} />
          </div>
          <div style={{ position: "relative", height: 150 }}>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - write * 100}% 0 0)`, fontFamily: "Georgia, serif", fontWeight: 900, fontStyle: "italic", fontSize: 140, lineHeight: 1, color: "#C8901A", textShadow: `0 0 ${30 * glow}px rgba(255,200,80,0.8)` }}>CR7</div>
          </div>
        </div>
        {/* front cover flips open */}
        {open < 1 && (
          <div style={{ position: "absolute", left: 470, top: 0, width: 470, height: 720, background: "linear-gradient(135deg, #8A1E1E, #4A0E0E)", borderRadius: "0 18px 18px 0", border: "6px solid #D9A84A", boxSizing: "border-box", transformOrigin: "0% 50%", transform: `rotateY(${-180 * open}deg)`, backfaceVisibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 64, color: "#F0CB74", textAlign: "center", lineHeight: 1.1 }}>
              HISTORY
              <br />
              <span style={{ fontSize: 34, letterSpacing: "0.2em" }}>OF PORTUGAL</span>
            </div>
          </div>
        )}
        {/* quill */}
        {write > 0 && write < 1 && (
          <svg width={200} height={200} viewBox="0 0 100 100" style={{ position: "absolute", left: 500 + write * 290, top: 520 + Math.sin(write * 30) * 12, transform: "rotate(-30deg)" }}>
            <path d="M10,90 L60,20 Q80,0 90,10 Q86,30 64,40 Z" fill="#F6EBD0" stroke={INK} strokeWidth={3} />
            <path d="M10,90 L60,30" stroke={INK} strokeWidth={2} />
          </svg>
        )}
      </div>
      <Particles count={30} color="255,210,120" size={[1, 3]} seed="book" glow rise />
      <Sfx at={0.2} src={SFX.whoosh} vol={0.3} />
      <Sfx at={dur * 0.75} src={SFX.chime} vol={0.35} />
      <Danish pose="pointing" x={200} y={1910} h={480} enter="slideL" at={0.4} />
    </PortugalBg>
  );
};

// ─── calendarFlip: August 2003, aged 18 — the debut ──────────────────────
const CalendarFlip: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const years = ["1999", "2000", "2001", "2002", "2003"];
  const yp = Math.min(years.length - 1, Math.floor(lin(t, 0.2, 1.3) * (years.length - 1) + 0.0001));
  const flip = t > 1.3 ? 1 : Math.min(1, ((t - 0.2) % 0.27) / 0.12);
  const age = popIn(t, dur * 0.3, 0.45);
  return (
    <PortugalBg>
      <div style={{ position: "absolute", left: 70, top: 420, width: 440, height: 470, borderRadius: 34, background: "#F7F2E6", border: "6px solid #141014", boxShadow: "0 18px 0 rgba(0,0,0,0.35), 0 0 60px rgba(255,210,74,0.3)", overflow: "hidden", transform: "rotate(-4deg)" }}>
        <div style={{ height: 120, background: RED, borderBottom: "6px solid #141014", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 54, color: "#fff", letterSpacing: "0.12em" }}>AUGUST</div>
        <div style={{ height: 344, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: INK, transform: `perspective(700px) rotateX(${(1 - flip) * -70}deg)`, transformOrigin: "50% 0%" }}>{years[yp]}</div>
      </div>
      <Frame x={790} y={830} w={430} h={580} rot={4} at={0.6} src={props.photo as string} label="DEBUT · 2003" border={GOLD} />
      {age > 0 && (
        <div style={{ position: "absolute", left: 160, top: 960, width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFE68A, ${GOLD} 55%, #C8901A)`, border: "8px solid #141014", boxShadow: "0 14px 0 rgba(0,0,0,0.35), 0 0 60px rgba(255,210,74,0.7)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${age}) rotate(${-8 + Math.sin(t * 2) * 3}deg)` }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: INK, lineHeight: 0.9 }}>18</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color: INK }}>വയസ്സ്</div>
        </div>
      )}
      {[0, 1, 2, 3].map((k) => (
        <Sfx key={k} at={0.2 + k * 0.27} src={SFX.tick} vol={0.2} />
      ))}
      <Sfx at={dur * 0.3} src={SFX.pop} vol={0.35} />
      <Danish pose="explaining" x={820} y={1910} h={460} at={0.4} />
    </PortugalBg>
  );
};

// ─── careerTimeline: 23 years on the road, 2003 → 2026 ───────────────────
const CareerTimeline: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const stops = (props.stops as { year: string; src: string }[]) ?? [];
  const pts = [
    [150, 1330],
    [400, 1120],
    [680, 1250],
    [930, 1010],
  ];
  const go = ramp(t, 0.3, dur * 0.7, Easing.inOut(Easing.quad));
  const d = `M${pts[0][0]},${pts[0][1]} C260,1180 300,1100 ${pts[1][0]},${pts[1][1]} S580,1300 ${pts[2][0]},${pts[2][1]} S860,1080 ${pts[3][0]},${pts[3][1]}`;
  const L = 1250;
  // ball position: approximate along polyline
  const seg = go * (pts.length - 1);
  const si = Math.min(pts.length - 2, Math.floor(seg));
  const sf = seg - si;
  const bx = pts[si][0] + (pts[si + 1][0] - pts[si][0]) * sf;
  const by = pts[si][1] + (pts[si + 1][1] - pts[si][1]) * sf - 40;
  const years = Math.round(go * 23);
  return (
    <PortugalBg tint="#1E2A1A">
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke="#3A3022" strokeWidth={70} strokeLinecap="round" />
        <path d={d} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${L * go} ${L}`} style={{ filter: "drop-shadow(0 0 10px rgba(255,210,74,0.9))" }} />
        {pts.map(([x, y], k) => (
          <g key={k} opacity={go >= k / (pts.length - 1) - 0.01 ? 1 : 0.35}>
            <circle cx={x} cy={y} r={22} fill={go >= k / (pts.length - 1) - 0.01 ? GOLD : "#5A4A30"} stroke={INK} strokeWidth={5} />
          </g>
        ))}
        <g transform={`translate(${bx},${by}) rotate(${go * 1400})`}>
          <Ball r={34} />
        </g>
      </svg>
      {stops.map((s, k) => {
        const at = 0.3 + (k / (stops.length - 1)) * (dur * 0.7 - 0.3) - 0.15;
        const [x, y] = pts[k];
        return (
          <React.Fragment key={k}>
            <Frame x={Math.min(900, Math.max(170, x))} y={y - 300} w={220} h={290} rot={(k % 2 ? 4 : -4)} at={Math.max(0.1, at)} src={s.src} border={GOLD} />
            <div style={{ position: "absolute", left: x - 90, top: y + 34, width: 180, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, color: CREAM, textShadow: "0 3px 10px rgba(0,0,0,0.9)", opacity: t > at ? 1 : 0 }}>{s.year}</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 40, width: 680, top: 1460, textAlign: "center" }}>
        <span style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: GOLD, WebkitTextStroke: "7px #141014", paintOrder: "stroke fill" }}>{years}</span>
        <span style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: CREAM, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill", marginLeft: 16 }}>വർഷം</span>
      </div>
      <Danish pose="presenting" x={900} y={1910} h={380} at={0.5} />
    </PortugalBg>
  );
};

// ─── statCounter: a giant number counts up over a photo / clip ───────────
const StatCounter: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const to = (props.to as number) ?? 100;
  const end = Math.max(0.9, dur * 0.5);
  const p = Easing.out(Easing.cubic)(lin(t, 0.15, end));
  const n = Math.round(p * to);
  const done = t >= end;
  const burst = done ? Math.min(1, (t - end) / 0.5) : 0;
  const flash = done ? Math.max(0, 1 - (t - end) / 0.35) : 0;
  const icon = props.icon as "jersey" | "ball";
  return (
    <AbsoluteFill style={{ background: "#05070D" }}>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        <Media src={props.photo as string} zoom={1.05 + 0.08 * (t / dur)} filter="brightness(0.6) saturate(1.1)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 45%, rgba(10,8,20,0.2), rgba(5,5,12,0.85))" }} />
      <GodRays x={140} y={-120} color="255,220,160" strength={0.5 + flash} count={5} />
      <GodRays x={940} y={-120} color="255,220,160" strength={0.5 + flash} count={5} />
      {icon === "jersey" && (
        <svg width={520} height={520} viewBox="0 0 100 100" style={{ position: "absolute", left: 280, top: 470, opacity: 0.85 }}>
          <path d="M30,10 L42,6 Q50,14 58,6 L70,10 L90,24 L80,40 L72,34 L72,94 L28,94 L28,34 L20,40 L10,24 Z" fill={RED} stroke={INK} strokeWidth={2.5} />
          <path d="M42,6 Q50,14 58,6" fill="none" stroke={GREEN} strokeWidth={4} />
          <rect x={28} y={84} width={44} height={10} fill={GREEN} />
        </svg>
      )}
      {/* a landscape clip plays as a bright card under the number (replaces the drawn net) */}
      {has(props.clip as string) && <Frame x={540} y={1300} w={900} h={500} at={0.05} clip={props.clip as string} border={GOLD} bob={false} />}
      {icon === "ball" && !has(props.clip as string) && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* goal net */}
          <g opacity={0.8} transform={`translate(540,1400) scale(${1 + 0.06 * Math.sin(burst * Math.PI)})`}>
            <rect x={-330} y={-160} width={660} height={240} fill="none" stroke="#F4EEE4" strokeWidth={10} />
            {new Array(11).fill(0).map((_, k) => (
              <line key={k} x1={-330 + k * 66} y1={-160} x2={-330 + k * 66} y2={80} stroke="#F4EEE4" strokeWidth={2} opacity={0.5} />
            ))}
            {new Array(4).fill(0).map((_, k) => (
              <line key={k} x1={-330} y1={-160 + k * 60} x2={330} y2={-160 + k * 60} stroke="#F4EEE4" strokeWidth={2} opacity={0.5} />
            ))}
          </g>
          <g transform={`translate(${540 + (1 - p) * -500},${1400 - 300 * Math.sin(p * Math.PI) + (1 - p) * 300}) rotate(${p * 900})`}>
            <Ball r={46} />
          </g>
        </svg>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", transform: `scale(${1 + 0.12 * Math.sin(burst * Math.PI)})` }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 330, lineHeight: 1, color: GOLD, WebkitTextStroke: "12px #141014", paintOrder: "stroke fill", textShadow: `0 14px 0 rgba(0,0,0,0.4), 0 0 ${60 + 80 * flash}px rgba(255,210,74,0.8)` }}>{n}</div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 66, lineHeight: 1.2, color: CREAM, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill", marginTop: 10, padding: "0 50px" }}>{props.ml as string}</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.22em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.85)" }}>{String(props.en ?? "").toUpperCase()}</div>
      </div>
      {/* gold sparks when the number lands */}
      {burst > 0 &&
        new Array(24).fill(0).map((_, k) => {
          const a = (k / 24) * Math.PI * 2;
          const r = 120 + burst * 420;
          return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * r, top: 720 + Math.sin(a) * r * 0.7, width: 14, height: 14, borderRadius: 7, background: GOLD, opacity: 1 - burst, boxShadow: "0 0 14px #FFD24A" }} />;
        })}
      <AbsoluteFill style={{ background: `rgba(255,240,200,${0.35 * flash})` }} />
      {new Array(8).fill(0).map((_, k) => (
        <Sfx key={k} at={0.15 + (k / 8) * (end - 0.15) * 0.8} src={SFX.tick} vol={0.15} />
      ))}
      <Sfx at={end} src={SFX.chime} vol={0.4} />
      <Danish pose="presenting" x={150} y={1910} h={400} enter="slideL" at={0.3} />
    </AbsoluteFill>
  );
};

// ─── recordPodium: world record — #1 on the podium ───────────────────────
const RecordPodium: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const rise = ramp(t, 0.1, 0.7, Easing.out(Easing.back(1.2)));
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  return (
    <PortugalBg tint="#2A2010">
      {has(props.clip as string) && (
        <AbsoluteFill style={{ opacity: 0.3 }}>
          <Media clip={props.clip as string} filter="blur(4px) brightness(0.7)" />
        </AbsoluteFill>
      )}
      <GodRays x={540} y={500} color="255,220,140" strength={0.8} count={12} />
      {/* podium */}
      {[
        { x: 230, h: 230, n: "2" },
        { x: 540, h: 360, n: "1" },
        { x: 850, h: 170, n: "3" },
      ].map((b, k) => (
        <div key={k} style={{ position: "absolute", left: b.x - 150, top: 1560 - b.h * rise, width: 300, height: b.h * rise + 40, background: k === 1 ? "linear-gradient(180deg, #F0CB74, #B8862A)" : "linear-gradient(180deg, #8A8F9A, #4A4E58)", border: "6px solid #141014", borderRadius: "14px 14px 0 0", display: "flex", justifyContent: "center", paddingTop: 16, boxSizing: "border-box", fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: INK }}>
          {b.n}
        </div>
      ))}
      <Frame x={540} y={1560 - 360 * rise - 280} w={400} h={520} at={0.5} src={props.photo as string} border={GOLD} glow={`rgba(255,210,74,${0.7 * glow})`} />
      {[
        { x: 210, y: 900, top: "234", sub: "CAPS", at: dur * 0.3 },
        { x: 870, y: 900, top: "146", sub: "GOALS", at: dur * 0.42 },
      ].map((b, k) => {
        const s = popIn(t, b.at, 0.4);
        return s > 0 ? (
          <div key={k} style={{ position: "absolute", left: b.x - 120, top: b.y, width: 240, height: 240, borderRadius: "50%", background: "#121726", border: `7px solid ${GOLD}`, boxShadow: "0 0 40px rgba(255,210,74,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 88, color: GOLD, lineHeight: 1 }}>{b.top}</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 32, letterSpacing: "0.15em", color: CREAM }}>{b.sub}</div>
          </div>
        ) : null;
      })}
      <Slam text="WORLD RECORD" sub="ലോക റെക്കോർഡ്" x={540} y={1330} at={dur * 0.62} rot={-6} size={84} color={GOLD} />
      <Sfx at={dur * 0.3} src={SFX.pop} />
      <Sfx at={dur * 0.42} src={SFX.pop} />
      <Sfx at={dur * 0.62} src={SFX.stamp} vol={0.5} />
      <Particles count={40} color="255,210,120" size={[1, 3]} seed="podium" glow rise />
    </PortugalBg>
  );
};

// ─── worldCupRow: scored in six World Cups ───────────────────────────────
const CUPS = [
  { y: "2006", h: "GERMANY" },
  { y: "2010", h: "SOUTH AFRICA" },
  { y: "2014", h: "BRAZIL" },
  { y: "2018", h: "RUSSIA" },
  { y: "2022", h: "QATAR" },
  { y: "2026", h: "N. AMERICA" },
];
const WorldCupRow: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const six = popIn(t, dur * 0.72, 0.45);
  // with a goal clip: the clip plays big on top, the six cups shrink into one row under it
  const vid = has(props.clip as string);
  const tw = vid ? 160 : 300;
  const th = vid ? 220 : 360;
  return (
    <PortugalBg tint="#14243A">
      <AbsoluteFill style={{ opacity: 0.22 }}>
        <Media src={props.photo as string} filter="blur(3px)" />
      </AbsoluteFill>
      {vid && <Frame x={540} y={500} w={1000} h={520} at={0} clip={props.clip as string} border={GOLD} bob={false} />}
      {CUPS.map((c, k) => {
        const at = (vid ? 0.4 : 0.25) + (k / CUPS.length) * dur * 0.6;
        const lit = t >= at;
        const s = popIn(t, at, 0.35);
        const col = vid ? k : k % 3;
        const row = vid ? 0 : Math.floor(k / 3);
        return (
          <div key={k} style={{ position: "absolute", left: vid ? 24 + k * 174 : 60 + col * 330, top: vid ? 820 : 420 + row * 400, width: tw, height: th, borderRadius: 26, background: lit ? "linear-gradient(180deg, #2A3A5A, #121A2A)" : "#14182A", border: `6px solid ${lit ? GOLD : "#3A4258"}`, boxShadow: lit ? "0 0 40px rgba(255,210,74,0.45)" : "none", opacity: lit ? 1 : 0.5, transform: `scale(${lit ? 0.9 + 0.1 * s : 0.94})`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 20, boxSizing: "border-box" }}>
            <Trophy w={vid ? 70 : 110} color={lit ? "#F0CB74" : "#5A5E6A"} />
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: vid ? 42 : 64, color: lit ? CREAM : "#6A7080", lineHeight: 1.1 }}>{c.y}</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: vid ? 15 : 22, letterSpacing: "0.1em", color: lit ? GOLD : "#4A5060" }}>{c.h}</div>
            {lit && (
              <svg width={70} height={70} viewBox="-40 -40 80 80" style={{ position: "absolute", right: -16, top: -16, transform: `scale(${s})` }}>
                <circle r={36} fill="#2E9E50" stroke="#F4EEE4" strokeWidth={5} />
                <path d="M-16,0 L-4,12 L18,-12" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
      {CUPS.map((_, k) => (
        <Sfx key={k} at={0.25 + (k / CUPS.length) * dur * 0.6} src={SFX.pop} vol={0.28} />
      ))}
      {six > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: vid ? 1080 : 1250, textAlign: "center", transform: `scale(${six})` }}>
          <span style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 170, color: GOLD, WebkitTextStroke: "8px #141014", paintOrder: "stroke fill" }}>6</span>
          <span style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 70, color: CREAM, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill", marginLeft: 16 }}>ലോകകപ്പുകൾ</span>
        </div>
      )}
      <Danish pose="pointing" x={880} y={1910} h={380} at={0.4} />
    </PortugalBg>
  );
};

/** Portugal-colour confetti. */
const Confetti: React.FC<{ from?: number; colors?: string[]; stopAt?: number }> = ({ from = 0, colors = [RED, GREEN, GOLD, "#F4EEE4"], stopAt }) => {
  const t = useT();
  if (t < from) return null;
  const tt = t - from;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {new Array(70).fill(0).map((_, i) => {
        const x0 = (i * 211) % 1080;
        const sp = 260 + (i % 7) * 40;
        const fall = stopAt !== undefined ? Math.min(tt, stopAt) : tt;
        const y = fall * sp - 100 - (i * 97) % 900;
        if (y < -60 || y > 1960) return null;
        const x = x0 + Math.sin(tt * 2 + i) * 30;
        return <rect key={i} x={x} y={y} width={14} height={24} rx={3} fill={colors[i % colors.length]} transform={`rotate(${(tt * 180 + i * 40) % 360} ${x + 7} ${y + 12})`} opacity={0.9} />;
      })}
    </svg>
  );
};

// ─── trophyMoment: Euro 2016, Portugal's first ever major trophy ─────────
const TrophyMoment: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const trophy = popIn(t, dur * 0.45, 0.5);
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  return (
    <PortugalBg tint="#3A1418">
      <Confetti from={dur * 0.5} />
      <Frame x={540} y={760} w={820} h={640} at={0.1} src={props.photo as string} clip={props.clip as string} clipSec={props.clipSec as number | undefined} border={GOLD} glow={`rgba(255,210,74,${0.5 * glow})`} kb={t / dur} />
      {trophy > 0 && (
        <div style={{ position: "absolute", left: 760, top: 980, transform: `scale(${trophy}) rotate(${6 + Math.sin(t * 2) * 3}deg)` }}>
          {has(props.trophy as string) ? <TrophyTile src={props.trophy as string} w={220} h={300} /> : <Trophy w={220} color="#E8E2D6" />}
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", opacity: ramp(t, 0.4, 0.8) }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 130, color: GOLD, WebkitTextStroke: "7px #141014", paintOrder: "stroke fill", textShadow: `0 0 ${40 * glow}px rgba(255,210,74,0.7)` }}>EURO 2016</div>
      </div>
      <Slam text="FIRST EVER" sub="ചരിത്രത്തിൽ ആദ്യം" x={300} y={1360} at={dur * 0.6} rot={-8} size={70} color={GOLD} />
      <Sfx at={dur * 0.45} src={SFX.chime} vol={0.4} />
      <Sfx at={dur * 0.6} src={SFX.stamp} vol={0.45} />
      <Danish pose="celebrating" x={830} y={1910} h={420} at={0.6} />
    </PortugalBg>
  );
};

// ─── trophyPair: Nations League 2019 + 2025 ──────────────────────────────
const TrophyPair: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photos = (props.photos as string[]) ?? [];
  const years = (props.years as string[]) ?? ["2019", "2025"];
  const tr = props.trophy as string;
  return (
    <PortugalBg tint="#14243A">
      {[0, 1].map((k) => {
        const at = 0.2 + k * dur * 0.25;
        const s = popIn(t, at + 0.3, 0.4);
        const x = k === 0 ? 290 : 790;
        return (
          <React.Fragment key={k}>
            <Frame x={x} y={860} w={440} h={600} rot={k === 0 ? -4 : 4} at={at} src={photos[k]} border={GOLD} />
            {s > 0 && (
              <div style={{ position: "absolute", left: x - 70, top: 1080, transform: `scale(${s})` }}>
                {has(tr) ? <TrophyTile src={tr} w={140} h={190} /> : <Trophy w={140} color="#D8DEE8" />}
              </div>
            )}
            <div style={{ position: "absolute", left: x - 150, top: 470, width: 300, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 80, color: GOLD, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill", opacity: t > at + 0.2 ? 1 : 0 }}>{years[k]}</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 64, letterSpacing: "0.08em", color: CREAM, WebkitTextStroke: "4px #141014", paintOrder: "stroke fill", opacity: ramp(t, dur * 0.5, dur * 0.6) }}>NATIONS LEAGUE × 2</div>
      <Sfx at={0.5} src={SFX.pop} />
      <Sfx at={0.5 + dur * 0.25} src={SFX.pop} />
      <Danish pose="presenting" x={540} y={1910} h={420} enter="rise" at={0.3} />
    </PortugalBg>
  );
};

// ─── statsDust: the numbers crumble — "not just statistics" ──────────────
const NUMS = [
  { s: "234", x: 280, y: 560 },
  { s: "146", x: 780, y: 620 },
  { s: "6", x: 540, y: 820 },
  { s: "2016", x: 260, y: 1020 },
  { s: "2019", x: 800, y: 1060 },
  { s: "2025", x: 530, y: 1220 },
];
const StatsDust: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const crumble = lin(t, dur * 0.3, dur * 0.75);
  return (
    <PortugalBg tint="#1E1A2A">
      {NUMS.map((n, k) => {
        const s = popIn(t, 0.05 + k * 0.06, 0.3);
        const c = Math.max(0, Math.min(1, crumble * 1.4 - k * 0.07));
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: n.x - 200, top: n.y - 70 + c * 40, width: 400, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 130, color: GOLD, WebkitTextStroke: "6px #141014", paintOrder: "stroke fill", opacity: s * (1 - c), filter: c > 0 ? `blur(${c * 10}px)` : undefined, transform: `scale(${s * (1 + c * 0.2)})` }}>{n.s}</div>
            {c > 0 &&
              new Array(16).fill(0).map((_, j) => {
                const a = rnd(k * 16 + j) * Math.PI * 2;
                const r = c * (120 + rnd(j, k) * 200);
                return <div key={j} style={{ position: "absolute", left: n.x + Math.cos(a) * r, top: n.y + Math.sin(a) * r * 0.6 + c * c * 160, width: 10, height: 10, borderRadius: 5, background: GOLD, opacity: 1 - c * 0.8, boxShadow: "0 0 10px #FFD24A" }} />;
              })}
          </React.Fragment>
        );
      })}
      <Sfx at={dur * 0.3} src={SFX.whoosh} vol={0.3} />
      <Danish pose="thinking" x={540} y={1910} h={460} enter="rise" at={0.2} />
    </PortugalBg>
  );
};

// ─── nationFlag: the gold dust gathers into Portugal's flag over the fans ─
const NationFlag: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const gather = Easing.inOut(Easing.cubic)(lin(t, 0.1, dur * 0.55));
  const solid = ramp(t, dur * 0.55, dur * 0.7);
  const FW = 780;
  const FH = 520;
  const fx = 540 - FW / 2;
  const fy = 520;
  const cols = 26;
  const rows = 17;
  return (
    <AbsoluteFill style={{ background: "#0A0608" }}>
      <AbsoluteFill style={{ opacity: 0.7 }}>
        <Media src={props.photo as string} zoom={1.05 + 0.06 * (t / dur)} filter="brightness(0.8)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,6,8,0.15), rgba(10,6,8,0.25) 40%, rgba(10,6,8,0.85) 85%)" }} />
      <GodRays x={540} y={300} color="255,210,150" strength={0.5 + 0.4 * solid} count={9} />
      {solid < 1 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - solid }}>
          {new Array(cols * rows).fill(0).map((_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const u = (c + 0.5) / cols;
            const v = (r + 0.5) / rows;
            const tx = fx + u * FW;
            const ty = fy + v * FH;
            const sx = rnd(i, 1) * 1080;
            const sy = 300 + rnd(i, 2) * 1400;
            const g = Math.min(1, Math.max(0, gather * 1.3 - rnd(i, 3) * 0.3));
            const inSeal = Math.hypot((u - 0.4) * 1.5, v - 0.5) < 0.2;
            const fill = g < 0.6 ? GOLD : inSeal ? "#FFE100" : u < 0.4 ? GREEN : RED;
            return <circle key={i} cx={sx + (tx - sx) * g} cy={sy + (ty - sy) * g} r={9} fill={fill} opacity={0.9} />;
          })}
        </svg>
      )}
      {solid > 0 && (
        <div style={{ position: "absolute", left: fx, top: fy, opacity: solid, transform: `perspective(1200px) rotateY(${Math.sin(t * 1.5) * 6}deg) skewY(${Math.sin(t * 2.2) * 1.5}deg)`, filter: "drop-shadow(0 0 40px rgba(255,210,90,0.5))" }}>
          <Flag code="por" w={FW} />
        </div>
      )}
      <Sfx at={dur * 0.55} src={SFX.chime} vol={0.35} />
      <Danish pose="explaining" x={220} y={1910} h={480} enter="slideL" at={0.3} />
    </AbsoluteFill>
  );
};

// ─── moodDrop: "but, unfortunately…" — colour drains, rain ──────────────
const MoodDrop: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const drain = ramp(t, 0.1, Math.max(0.8, dur * 0.6));
  return (
    <AbsoluteFill style={{ background: "#0A0C10" }}>
      <AbsoluteFill style={{ filter: `grayscale(${drain}) brightness(${1 - 0.35 * drain})` }}>
        <PortugalBg tint="#2A2A34">
          <Frame x={540} y={860} w={680} h={860} at={0} src={props.photo as string} gray={drain} kb={t / dur} bob={false} />
        </PortugalBg>
      </AbsoluteFill>
      {/* rain */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.55 * drain }}>
        {new Array(90).fill(0).map((_, i) => {
          const x = (i * 131) % 1140;
          const y = ((t * 1500 + i * 211) % 2100) - 100;
          return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 60} stroke="#BFD0E8" strokeWidth={3} strokeLinecap="round" />;
        })}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(80% 60% at 50% 40%, transparent, rgba(0,0,0,${0.6 * drain}))` }} />
      <Danish pose="thinking" x={880} y={1910} h={420} at={0.3} />
    </AbsoluteFill>
  );
};

// ─── farewellStage: the farewell that never came ─────────────────────────
const FarewellStage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const snap = ramp(t, dur * 0.35, dur * 0.35 + 0.5, Easing.out(Easing.bounce));
  const puff = lin(t, dur * 0.55, dur * 0.55 + 0.6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 30%, #2A2228, #0C0A0E 75%)" }}>
      {/* empty spotlight */}
      <div style={{ position: "absolute", left: 540 - 340, top: 0, width: 680, height: 1700, background: "linear-gradient(180deg, rgba(255,240,210,0.16), rgba(255,240,210,0.04))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)" }} />
      {/* curtains */}
      {[0, 1].map((k) => (
        <div key={k} style={{ position: "absolute", top: 0, [k === 0 ? "left" : "right"]: 0, width: 190, height: 1920, background: "repeating-linear-gradient(90deg, #5A0E14 0 40px, #7A1820 40px 80px)", boxShadow: "0 0 40px rgba(0,0,0,0.7)" }} />
      ))}
      <Frame x={540} y={820} w={520} h={660} at={0.15} src={props.photo as string} clip={props.clip as string} gray={0.85} kb={t / dur} />
      {/* banner: one rope snaps */}
      <div style={{ position: "absolute", left: 200, top: 400, width: 680, height: 130, transformOrigin: "0% 0%", transform: `rotate(${snap * 24}deg)` }}>
        <div style={{ width: "100%", height: "100%", background: "#E8E2D6", border: "6px solid #141014", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 76, letterSpacing: "0.1em", color: "#8A1E1E" }}>FAREWELL</div>
      </div>
      {/* sad confetti cannon: a tiny puff, a few pieces drop */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(860,1560) rotate(-35)">
          <rect x={-30} y={-50} width={60} height={110} rx={10} fill="#5A6A7A" stroke={INK} strokeWidth={5} />
        </g>
        {puff > 0 &&
          new Array(5).fill(0).map((_, k) => {
            const x = 840 - k * 26 - puff * 60;
            const y = 1490 - Math.sin(puff * Math.PI) * 120 + puff * 160 + k * 8;
            return <rect key={k} x={x} y={y} width={12} height={20} rx={3} fill={[RED, GREEN, GOLD][k % 3]} opacity={0.8} transform={`rotate(${k * 50 + puff * 200} ${x} ${y})`} />;
          })}
        {puff > 0 && <circle cx={820} cy={1490} r={20 + puff * 50} fill="#9AA0A8" opacity={0.4 * (1 - puff)} />}
      </svg>
      <Sfx at={dur * 0.35} src={SFX.whoosh} vol={0.25} />
      <Danish pose="thinking" x={240} y={1910} h={440} enter="slideL" at={0.4} />
    </AbsoluteFill>
  );
};

// ─── legacyCards: form / place / controversies swept aside → the legacy ──
const LegacyCards: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  if (props.variant === "cabinet") {
    const throwAt = dur * 0.35;
    const p = lin(t, throwAt, throwAt + 0.45);
    const bounce = lin(t, throwAt + 0.45, throwAt + 1.1);
    const shine = lin(t, dur * 0.6, dur * 0.85);
    const hit = t > throwAt + 0.45 && t < throwAt + 0.7;
    return (
      <PortugalBg tint="#2A2010">
        <GodRays x={540} y={700} color="255,215,140" strength={0.7} count={10} />
        {/* the cabinet */}
        <div style={{ position: "absolute", left: 540 - 360, top: 420, width: 720, height: 920, borderRadius: 24, background: "#3A2414", border: "14px solid #8A5A2A", boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 80px rgba(255,200,90,0.35)" }}>
          {[0, 1, 2].map((row) => (
            <div key={row} style={{ position: "absolute", left: 20, right: 20, top: 40 + row * 280, height: 240, display: "flex", justifyContent: "space-around", alignItems: "flex-end", borderBottom: "10px solid #8A5A2A" }}>
              {[0, 1, 2].map((k) => (
                <div key={k} style={{ transform: `translateY(${Math.sin(t * 2 + row + k) * 2}px)` }}>
                  {(row + k) % 2 === 0 ? (
                    <Trophy w={130} />
                  ) : (
                    <svg width={110} height={160} viewBox="0 0 60 90">
                      <path d="M18,0 L30,30 L42,0" fill="none" stroke={RED} strokeWidth={10} />
                      <path d="M24,0 L30,30 L36,0" fill="none" stroke={GREEN} strokeWidth={4} />
                      <circle cx={30} cy={56} r={24} fill="#F0CB74" stroke={INK} strokeWidth={3} />
                      <text x={30} y={63} textAnchor="middle" fontFamily="Noto Sans" fontWeight={800} fontSize={18} fill="#8A5A1A">
                        7
                      </text>
                    </svg>
                  )}
                </div>
              ))}
            </div>
          ))}
          {/* glass + shine */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: -140 + shine * 900, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)", transform: "skewX(-20deg)" }} />
        </div>
        <div style={{ position: "absolute", left: 540 - 220, top: 1360, width: 440, height: 110, borderRadius: 14, background: "linear-gradient(180deg, #F0CB74, #B8862A)", border: "5px solid #141014", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 52, letterSpacing: "0.2em", color: INK, lineHeight: 1 }}>LEGACY</div>
        </div>
        {/* a stone is thrown at the glass and bounces off harmlessly */}
        {p > 0 && bounce < 1 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${p < 1 ? 1100 - p * 500 : 600 + bounce * 600},${p < 1 ? 1500 - p * 600 : 900 + bounce * bounce * 1100}) rotate(${t * 400})`}>
              <path d="M-26,-10 L-8,-28 L22,-20 L30,8 L10,28 L-20,20 Z" fill="#6A6058" stroke={INK} strokeWidth={4} />
            </g>
          </svg>
        )}
        {hit && (
          <div style={{ position: "absolute", left: 560, top: 860, width: 90, height: 90, borderRadius: "50%", background: "radial-gradient(circle, #FFFFFF, rgba(255,230,150,0))" }} />
        )}
        <Slam text="NO SCRATCH" sub="ഒരു പോറലുമില്ല" x={540} y={1600} at={dur * 0.62} rot={-5} size={64} color={GOLD} />
        <Sfx at={throwAt + 0.45} src={SFX.tick} vol={0.5} />
        <Sfx at={dur * 0.62} src={SFX.stamp} vol={0.4} />
        <Danish pose="confident" x={880} y={1910} h={400} at={0.3} />
      </PortugalBg>
    );
  }
  const at = (props.cardAt as number[]) ?? [dur * 0.28, dur * 0.36, dur * 0.48];
  const sweepAt = (props.sweepAt as number) ?? dur * 0.68;
  const sweep = lin(t, sweepAt, sweepAt + 0.6);
  const cards = [
    { ml: "ഫോം", en: "FORM", color: "#E8463C", icon: "down" },
    { ml: "ടീമിലെ സ്ഥാനം", en: "PLACE IN THE TEAM", color: "#FFB84A", icon: "bench" },
    { ml: "വിവാദങ്ങൾ", en: "CONTROVERSIES", color: "#B07CFF", icon: "bolt" },
  ];
  return (
    <PortugalBg tint="#24182E">
      {cards.map((c, k) => {
        const s = popIn(t, at[k], 0.4);
        if (s <= 0) return null;
        const fly = Easing.in(Easing.quad)(Math.max(0, Math.min(1, sweep * 1.3 - k * 0.12)));
        return (
          <div key={k} style={{ position: "absolute", left: 110 + (k % 2) * 80 - fly * 1200, top: 430 + k * 330 - fly * 200, width: 700, height: 270, borderRadius: 30, background: "#121726", border: `6px solid ${c.color}`, boxShadow: `0 16px 0 rgba(0,0,0,0.4), 0 0 40px ${c.color}55`, transform: `scale(${s}) rotate(${-fly * 40}deg)`, opacity: 1 - fly * 0.8, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", boxSizing: "border-box" }}>
            <svg width={150} height={150} viewBox="0 0 100 100">
              {c.icon === "down" && <path d="M10,20 L35,45 L55,35 L88,78 M88,78 L88,52 M88,78 L64,78" fill="none" stroke={c.color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
              {c.icon === "bench" && (
                <>
                  <rect x={10} y={40} width={80} height={14} rx={4} fill={c.color} />
                  <rect x={10} y={60} width={80} height={10} rx={4} fill={c.color} />
                  <rect x={18} y={70} width={8} height={24} fill={c.color} />
                  <rect x={74} y={70} width={8} height={24} fill={c.color} />
                </>
              )}
              {c.icon === "bolt" && <path d="M58,4 L22,56 L46,56 L36,96 L80,38 L54,38 Z" fill={c.color} stroke={INK} strokeWidth={4} />}
            </svg>
            <div>
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: CREAM }}>{c.ml}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 28, letterSpacing: "0.18em", color: c.color }}>{c.en}</div>
            </div>
          </div>
        );
      })}
      {at.map((a, k) => (
        <Sfx key={k} at={a} src={SFX.pop} vol={0.3} />
      ))}
      <Sfx at={sweepAt} src={SFX.whoosh} vol={0.4} />
      <Danish poses={[{ at: 0, pose: "thinking" }, { at: sweepAt - 0.2, pose: "helping" }]} x={860} y={1910} h={440} at={0.3} />
    </PortugalBg>
  );
};

// ─── recordBoard: mockers today may see the records fall tomorrow ───────
const RecordBoard: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const flipAt = dur * 0.55;
  const fl = lin(t, flipAt, flipAt + 0.4);
  const flipping = fl > 0 && fl < 1;
  const name = fl < 0.5 ? "RONALDO" : "? ? ? ? ?";
  const goals = fl < 0.5 ? "146" : "147+";
  return (
    <PortugalBg tint="#1A1A26">
      <div style={{ position: "absolute", left: 80, top: 440, width: 920, height: 560, borderRadius: 26, background: "#0A0C12", border: "12px solid #2E3446", boxShadow: "0 30px 60px rgba(0,0,0,0.6), inset 0 0 60px rgba(0,0,0,0.8)", padding: 40, boxSizing: "border-box" }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: "#FFB84A", textAlign: "center" }}>ALL-TIME TOP SCORER</div>
        <div style={{ marginTop: 50, display: "flex", justifyContent: "space-between", alignItems: "center", transform: flipping ? `scaleY(${Math.abs(Math.cos(fl * Math.PI))})` : undefined }}>
          <div style={{ fontFamily: "monospace", fontWeight: 800, fontSize: 96, color: fl < 0.5 ? GOLD : "#FF7A6A", letterSpacing: "0.06em", textShadow: `0 0 20px ${fl < 0.5 ? "rgba(255,210,74,0.8)" : "rgba(255,120,100,0.8)"}` }}>{name}</div>
          <div style={{ fontFamily: "monospace", fontWeight: 800, fontSize: 110, color: fl < 0.5 ? GOLD : "#FF7A6A" }}>{goals}</div>
        </div>
        <div style={{ marginTop: 40, display: "flex", gap: 12 }}>
          {new Array(18).fill(0).map((_, k) => (
            <div key={k} style={{ width: 34, height: 34, borderRadius: 17, background: (Math.floor(t * 4) + k) % 3 === 0 ? "#FFB84A" : "#2A2E3A" }} />
          ))}
        </div>
      </div>
      <Headline ml="നാളെ?" en="Tomorrow?" y={1060} at={flipAt + 0.2} size={110} />
      <Sfx at={flipAt} src={SFX.tick} vol={0.4} />
      <Laughs at={0.4} x={280} y={1400} n={4} />
      <Jack poses={[{ at: 0, pose: "overconfident" }, { at: flipAt + 0.3, pose: "confused" }]} x={260} y={1910} h={540} at={0.1} />
      <Danish pose="thinking" x={860} y={1910} h={380} at={flipAt} />
    </PortugalBg>
  );
};

// ─── goldMedal: the worth of his achievements stays — the medal keeps shining
const GoldMedal: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const spin = Math.cos(t * 1.6);
  const glow = 0.7 + 0.3 * Math.sin(t * 3);
  return (
    <PortugalBg tint="#2A2010">
      <GodRays x={540} y={820} color="255,215,140" strength={0.8} count={12} />
      {/* passing shadows of mockery */}
      {[0, 1, 2].map((k) => {
        const p = lin(t, 0.3 + k * dur * 0.18, 0.3 + k * dur * 0.18 + 1.4);
        if (p <= 0 || p >= 1) return null;
        return (
          <div key={k} style={{ position: "absolute", left: -400 + p * 1900, top: 520 + k * 260, fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: "rgba(20,16,24,0.85)", filter: "blur(2px)", whiteSpace: "nowrap" }}>
            {["HAHA", "PENALDO", "OVERRATED"][k]}
          </div>
        );
      })}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M430,330 L520,700 L560,700 L650,330" fill={RED} stroke={INK} strokeWidth={6} />
        <path d="M500,330 L540,700 L580,330" fill={GREEN} />
        <g transform={`translate(540,880) scale(${0.25 + 0.75 * Math.abs(spin)},1)`}>
          <circle r={230} fill="#C8901A" stroke={INK} strokeWidth={8} />
          <circle r={190} fill={spin > 0 ? "#F0CB74" : "#E0B85A"} stroke="#B8862A" strokeWidth={6} />
          <text y={50} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={150} fill="#8A5A1A">
            {spin > 0 ? "CR7" : "7"}
          </text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 540 - 260, top: 620, width: 520, height: 520, borderRadius: "50%", boxShadow: `0 0 ${140 * glow}px rgba(255,210,90,0.6)` }} />
      <Particles count={40} color="255,210,120" size={[1, 3]} seed="medal" glow rise />
      <Danish pose="confident" x={220} y={1910} h={480} enter="slideL" at={0.3} />
    </PortugalBg>
  );
};

// ─── jackMock: "it's easy to mock him as Penaldo…" ───────────────────────
const JackMock: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const word = popIn(t, 0.2, 0.4);
  return (
    <PortugalBg tint="#3A1A1E">
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", transform: `scale(${word}) rotate(${Math.sin(t * 6) * 3}deg)` }}>
        {"PENALDO".split("").map((ch, k) => (
          <span key={k} style={{ display: "inline-block", fontFamily: fonts.latin, fontWeight: 800, fontSize: 170, color: k % 2 ? "#FF7A6A" : "#FFC83A", WebkitTextStroke: "8px #141014", paintOrder: "stroke fill", transform: `translateY(${Math.sin(t * 8 + k) * 16}px) rotate(${Math.sin(t * 5 + k * 2) * 8}deg)` }}>
            {ch}
          </span>
        ))}
      </div>
      <div style={{ position: "absolute", left: 640, top: 820, transform: `scale(${popIn(t, 0.5)})` }}>
        <LaughFace s={200} />
      </div>
      <Slam text="EASY" sub="എളുപ്പം" x={700} y={1180} at={dur * 0.55} rot={8} size={90} color="#FF7A6A" />
      <Laughs at={0.5} x={300} y={1300} n={6} />
      <Sfx at={dur * 0.55} src={SFX.stamp} vol={0.4} />
      <Jack pose="overconfident" x={300} y={1910} h={680} at={0.05} />
    </PortugalBg>
  );
};

// ─── nameTransform: PENALDO cracks → CRISTIANO RONALDO in gold ───────────
const NameTransform: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const crackAt = dur * 0.18;
  const crack = lin(t, crackAt, crackAt + 0.35);
  const shatter = lin(t, crackAt + 0.4, crackAt + 1.0);
  const gold = ramp(t, crackAt + 0.8, crackAt + 1.6);
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  return (
    <PortugalBg tint="#2A2010">
      <AbsoluteFill style={{ opacity: 0.55 * gold }}>
        <Media src={props.photo as string} zoom={1.05 + 0.06 * (t / dur)} filter="brightness(0.7)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 45%, transparent, rgba(5,5,10,${0.5 + 0.3 * gold}))` }} />
      <GodRays x={540} y={760} color="255,215,140" strength={gold} count={12} />
      {shatter < 1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center" }}>
          {"PENALDO".split("").map((ch, k) => {
            const dx = (rnd(k, 1) - 0.5) * 1400 * shatter;
            const dy = (rnd(k, 2) * 900 + 200) * shatter * shatter;
            return (
              <span key={k} style={{ display: "inline-block", fontFamily: fonts.latin, fontWeight: 800, fontSize: 170, color: "#FF7A6A", WebkitTextStroke: "8px #141014", paintOrder: "stroke fill", transform: `translate(${dx}px,${dy}px) rotate(${(rnd(k, 3) - 0.5) * 300 * shatter}deg)`, opacity: 1 - shatter }}>
                {ch}
              </span>
            );
          })}
          {crack > 0 && shatter < 0.3 && (
            <svg width={1080} height={260} viewBox="0 0 1080 260" style={{ position: "absolute", left: 0, top: -20 }}>
              <path d="M120,40 L300,120 L260,160 L520,110 L560,200 L760,90 L820,150 L980,60" fill="none" stroke="#FFF6DA" strokeWidth={6} strokeDasharray={1400} strokeDashoffset={1400 * (1 - crack)} />
            </svg>
          )}
        </div>
      )}
      {gold > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", transform: `scale(${0.7 + 0.3 * gold})`, opacity: gold }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 112, lineHeight: 1.0, color: GOLD, WebkitTextStroke: "6px #141014", paintOrder: "stroke fill", textShadow: `0 0 ${50 * glow}px rgba(255,210,74,0.9)` }}>
            CRISTIANO
            <br />
            RONALDO
          </div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: CREAM, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill", marginTop: 14 }}>ഒരു ചരിത്രം</div>
        </div>
      )}
      <Sfx at={crackAt} src={SFX.stamp} vol={0.35} />
      <Sfx at={crackAt + 0.8} src={SFX.chime} vol={0.4} />
      <Particles count={40} color="255,210,120" size={[1, 3]} seed="name" glow rise />
      <Danish pose="confident" x={860} y={1910} h={460} at={0.5} />
    </PortugalBg>
  );
};

// ─── expiryCrack: form has an expiry date; records may be broken ─────────
const ExpiryCrack: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const sand = lin(t, 0, dur * 0.5);
  const crackAt = dur * 0.55;
  const crack = lin(t, crackAt, crackAt + 0.6);
  return (
    <PortugalBg tint="#1E1A2A">
      {/* hourglass: FORM */}
      <svg width={460} height={640} viewBox="0 0 100 140" style={{ position: "absolute", left: 50, top: 430 }}>
        <rect x={10} y={2} width={80} height={8} rx={3} fill="#8A5A2A" stroke={INK} strokeWidth={2} />
        <rect x={10} y={130} width={80} height={8} rx={3} fill="#8A5A2A" stroke={INK} strokeWidth={2} />
        <path d="M18,10 L82,10 Q82,50 54,70 Q82,90 82,130 L18,130 Q18,90 46,70 Q18,50 18,10 Z" fill="rgba(200,220,255,0.15)" stroke="#E8E2D6" strokeWidth={2.5} />
        <path d={`M${22 + sand * 26},${14 + sand * 50} L${78 - sand * 26},${14 + sand * 50} Q${74 - sand * 20},${50 + sand * 6} 50,66 Q${26 + sand * 20},${50 + sand * 6} ${22 + sand * 26},${14 + sand * 50} Z`} fill={GOLD} />
        <path d={`M20,128 L80,128 Q${66 - sand * 4},${128 - sand * 34} 50,${126 - sand * 40} Q${34 + sand * 4},${128 - sand * 34} 20,128 Z`} fill={GOLD} />
        {sand < 1 && <line x1={50} y1={68} x2={50} y2={126} stroke={GOLD} strokeWidth={1.5} />}
      </svg>
      <div style={{ position: "absolute", left: 50, top: 1080, width: 460, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 60, letterSpacing: "0.12em", color: CREAM }}>FORM</div>
      <Slam text="EXPIRES" x={280} y={700} at={dur * 0.28} rot={-14} size={64} color="#E8463C" />
      {/* glass case: RECORDS */}
      <div style={{ position: "absolute", left: 570, top: 470, width: 440, height: 560, borderRadius: 16, background: "rgba(200,220,255,0.08)", border: "6px solid #C8D6E8", boxShadow: "0 0 40px rgba(180,210,255,0.25)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: GOLD, lineHeight: 1 }}>146</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: GOLD, lineHeight: 1 }}>234</div>
        <svg width={440} height={560} style={{ position: "absolute", inset: -6 }}>
          <path d="M220,250 L120,120 M220,250 L340,90 M220,250 L380,330 M220,250 L90,400 M220,250 L250,520 M120,120 L60,90 M340,90 L400,40 M380,330 L430,380" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - crack)} opacity={0.9} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 570, top: 1080, width: 440, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 60, letterSpacing: "0.12em", color: CREAM }}>RECORDS</div>
      <Sfx at={dur * 0.28} src={SFX.stamp} vol={0.4} />
      <Sfx at={crackAt} src={SFX.gavel} vol={0.3} />
      <Danish pose="explaining" x={540} y={1910} h={460} enter="rise" at={0.3} />
    </PortugalBg>
  );
};

// ─── carvedName: his name carved into the wall of history ────────────────
const CarvedName: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const carve = ramp(t, dur * 0.15, dur * 0.7, Easing.inOut(Easing.quad));
  const done = ramp(t, dur * 0.7, dur * 0.85);
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  const others = ["FIGO", "RUI COSTA", "NANI", "PEPE"];
  return (
    <AbsoluteFill style={{ background: "#14110E" }}>
      {/* stone wall */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(14).fill(0).map((_, r) =>
          new Array(5).fill(0).map((__, c) => {
            const x = c * 240 - (r % 2) * 120;
            const y = 300 + r * 100;
            const v = 60 + rnd(r * 7 + c) * 22;
            return <rect key={`${r}-${c}`} x={x + 4} y={y + 4} width={232} height={92} rx={6} fill={`rgb(${v + 8},${v + 2},${v - 6})`} stroke="#1A1612" strokeWidth={6} />;
          }),
        )}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 50%, rgba(255,210,140,0.12), rgba(0,0,0,0.75))" }} />
      {others.map((n, k) => (
        <div key={k} style={{ position: "absolute", left: k % 2 ? 560 : 90, top: 420 + Math.floor(k / 2) * 150, width: 440, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 64, letterSpacing: "0.12em", color: "#3A322A", textShadow: "0 2px 0 rgba(255,255,255,0.12), 0 -2px 0 rgba(0,0,0,0.6)" }}>
          {n}
        </div>
      ))}
      <div style={{ position: "absolute", left: 60, right: 60, top: 820, height: 330, textAlign: "center", clipPath: `inset(0 ${100 - carve * 100}% 0 0)` }}>
        <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 116, lineHeight: 1.1, letterSpacing: "0.06em", color: done > 0 ? `rgb(${58 + 197 * done},${50 + 160 * done},${42 + 32 * done})` : "#3A322A", textShadow: `0 3px 0 rgba(255,255,255,0.12), 0 -3px 0 rgba(0,0,0,0.7), 0 0 ${60 * done * glow}px rgba(255,210,90,0.8)` }}>
          CRISTIANO
          <br />
          RONALDO
        </div>
      </div>
      {/* chisel sparks at the carving edge */}
      {carve > 0 && carve < 1 &&
        new Array(10).fill(0).map((_, k) => {
          const x = 60 + carve * 960;
          const a = rnd(k, Math.floor(t * 20)) * Math.PI;
          const r = rnd(k, Math.floor(t * 20) + 1) * 80;
          return <div key={k} style={{ position: "absolute", left: x + Math.cos(a) * r, top: 960 - Math.sin(a) * r, width: 8, height: 8, borderRadius: 4, background: "#FFE08A", boxShadow: "0 0 10px #FFD24A" }} />;
        })}
      <Particles count={30} color="255,210,120" size={[1, 3]} seed="carve" glow rise />
      <Sfx at={dur * 0.7} src={SFX.chime} vol={0.4} />
      <Danish pose="presenting" x={540} y={1910} h={480} enter="rise" at={0.3} />
    </AbsoluteFill>
  );
};

// ─── thankYouHero: the final tribute ─────────────────────────────────────
const ThankYouHero: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const fadeIn = ramp(t, 0, 0.6);
  const title = ramp(t, 0.3, 1.1);
  const glow = 0.6 + 0.3 * Math.sin(t * 2.4);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Media src={props.photo as string} pos="50% 20%" zoom={1.04 + 0.12 * (t / dur)} filter="brightness(0.85) contrast(1.05)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25), transparent 30%, transparent 50%, rgba(0,0,0,0.9) 85%)" }} />
      <Particles count={50} color="255,210,120" size={[1, 4]} seed="thanks" glow rise />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", opacity: title, transform: `translateY(${(1 - title) * 40}px)` }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 92, color: CREAM, WebkitTextStroke: "5px #141014", paintOrder: "stroke fill" }}>നന്ദി,</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 104, lineHeight: 1.05, color: GOLD, letterSpacing: "0.04em", textShadow: `0 0 ${50 * glow}px rgba(255,210,74,0.8), 0 6px 0 rgba(0,0,0,0.5)` }}>
          THANK YOU,
          <br />
          CRISTIANO
        </div>
      </div>
      {/* letterbox */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110 * fadeIn, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110 * fadeIn, background: "#000" }} />
    </AbsoluteFill>
  );
};

export const RONALDO_SCENES = {
  memeHook: MemeHook,
  commentFlood: CommentFlood,
  questionReveal: QuestionReveal,
  legendsWall: LegendsWall,
  legendBeats: LegendBeats,
  legendsLineup: LegendsLineup,
  legendsGrid: LegendsGrid,
  historyBook: HistoryBook,
  calendarFlip: CalendarFlip,
  careerTimeline: CareerTimeline,
  statCounter: StatCounter,
  recordPodium: RecordPodium,
  worldCupRow: WorldCupRow,
  trophyMoment: TrophyMoment,
  trophyPair: TrophyPair,
  statsDust: StatsDust,
  nationFlag: NationFlag,
  moodDrop: MoodDrop,
  farewellStage: FarewellStage,
  legacyCards: LegacyCards,
  recordBoard: RecordBoard,
  goldMedal: GoldMedal,
  jackMock: JackMock,
  nameTransform: NameTransform,
  expiryCrack: ExpiryCrack,
  carvedName: CarvedName,
  thankYouHero: ThankYouHero,
} as const;
