import React from "react";
import { AbsoluteFill, Easing, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* Football Club Series: real photos (supplied by the user) framed in a 2D/2.5D stadium-night world,
   with Danish presenting. Photo paths are relative to public/. */

const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";
const INK = "#0B0F1A";

const useSpring = (at: number, damping = 12, stiffness = 170) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < at * fps ? 0 : spring({ frame: f - at * fps, fps, config: { damping, stiffness } });
};

/** spring-like 0→1 (plain function, safe inside loops) */
const popIn = (t: number, at: number) => (t < at ? 0 : Easing.out(Easing.back(1.8))(Math.min(1, (t - at) / 0.35)));

// ─── backgrounds ─────────────────────────────────────────────────────────
/** Night stadium: navy sky, floodlight rays, crowd bokeh, a glowing pitch at the bottom. */
export const StadiumBg: React.FC<{ tint?: string; rays?: string; dim?: number; children?: React.ReactNode }> = ({ tint = "#1B2A4A", rays = "200,225,255", dim = 0, children }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% 30%, ${tint} 0%, #0A1020 60%, #05070D 100%)`, overflow: "hidden" }}>
      {/* crowd bokeh band */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "blur(6px)", opacity: 0.55 }}>
        {new Array(70).fill(0).map((_, i) => {
          const x = ((i * 157) % 1120) - 20;
          const y = 1250 + ((i * 53) % 160) + Math.sin(t * 2 + i) * 4;
          const c = ["#E85D5D", "#F0CB74", "#5DA9E8", "#E8E2D6", "#7CF29B"][i % 5];
          return <circle key={i} cx={x} cy={y} r={10 + (i % 4) * 4} fill={c} opacity={0.5} />;
        })}
      </svg>
      {/* pitch glow */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 72%, rgba(40,150,70,0.45) 86%, rgba(20,90,40,0.75) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <ellipse cx={540} cy={1880} rx={420} ry={90} fill="none" stroke="#EAF5E8" strokeWidth={5} />
        <line x1={0} y1={1880} x2={1080} y2={1880} stroke="#EAF5E8" strokeWidth={5} />
      </svg>
      <GodRays x={140} y={-120} color={rays} strength={0.45} count={5} />
      <GodRays x={940} y={-120} color={rays} strength={0.45} count={5} />
      <Particles count={36} color={rays} size={[1, 3]} seed={`st-${tint}`} speed={0.7} glow />
      {children}
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(4,6,12,${0.55 * dim})` }} />}
    </AbsoluteFill>
  );
};

/** A dark living room with a switched-off TV. */
const LivingRoom: React.FC<{ tvOn?: number; children?: React.ReactNode }> = ({ tvOn = 0, children }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 40%, #1E1A26 0%, #0C0A10 70%, #060508 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1420} width={1080} height={500} fill="#15111A" />
        <rect x={0} y={1420} width={1080} height={10} fill="#2A2230" />
        {/* TV */}
        <rect x={250} y={560} width={580} height={360} rx={20} fill="#05060A" stroke="#2E2C36" strokeWidth={14} />
        <rect x={264} y={574} width={552} height={332} rx={10} fill={tvOn > 0 ? `rgba(60,170,90,${0.25 + 0.6 * tvOn})` : "#07080D"} />
        <path d="M290,600 L420,600 L330,880 L290,880 Z" fill="#fff" opacity={0.05} />
        <rect x={520} y={920} width={40} height={70} fill="#2E2C36" />
        <rect x={430} y={985} width={220} height={16} rx={8} fill="#2E2C36" />
        <circle cx={800} cy={890} r={6} fill={tvOn > 0 ? "#7CF29B" : "#E8463C"} opacity={0.6 + 0.4 * Math.sin(t * 3)} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// ─── flags (simple flat drawings) ────────────────────────────────────────
export type FlagCode = "esp" | "arg" | "por" | "fra" | "eng" | "ita" | "ger";
export const Flag: React.FC<{ code: FlagCode; w: number }> = ({ code, w }) => {
  const h = w * (2 / 3);
  const inner = () => {
    switch (code) {
      case "esp":
        return (
          <>
            <rect width={3} height={2} fill="#C60B1E" />
            <rect y={0.5} width={3} height={1} fill="#FFC400" />
          </>
        );
      case "arg":
        return (
          <>
            <rect width={3} height={2} fill="#74ACDF" />
            <rect y={0.667} width={3} height={0.667} fill="#fff" />
            <circle cx={1.5} cy={1} r={0.2} fill="#F6B40E" />
          </>
        );
      case "por":
        return (
          <>
            <rect width={3} height={2} fill="#DA291C" />
            <rect width={1.2} height={2} fill="#046A38" />
            <circle cx={1.2} cy={1} r={0.36} fill="#FFE100" />
          </>
        );
      case "fra":
        return (
          <>
            <rect width={1} height={2} fill="#0055A4" />
            <rect x={1} width={1} height={2} fill="#fff" />
            <rect x={2} width={1} height={2} fill="#EF4135" />
          </>
        );
      case "ita":
        return (
          <>
            <rect width={1} height={2} fill="#009246" />
            <rect x={1} width={1} height={2} fill="#fff" />
            <rect x={2} width={1} height={2} fill="#CE2B37" />
          </>
        );
      case "ger":
        return (
          <>
            <rect width={3} height={0.667} fill="#000" />
            <rect y={0.667} width={3} height={0.667} fill="#DD0000" />
            <rect y={1.333} width={3} height={0.667} fill="#FFCE00" />
          </>
        );
      case "eng":
        return (
          <>
            <rect width={3} height={2} fill="#fff" />
            <rect x={1.3} width={0.4} height={2} fill="#CE1124" />
            <rect y={0.8} width={3} height={0.4} fill="#CE1124" />
          </>
        );
    }
  };
  return (
    <svg width={w} height={h} viewBox="0 0 3 2" style={{ borderRadius: w * 0.06, boxShadow: "0 6px 18px rgba(0,0,0,0.45)", display: "block" }}>
      {inner()}
    </svg>
  );
};

// ─── club shield (generic, drawn) ────────────────────────────────────────
const Shield: React.FC<{ w: number; a: string; b: string; q?: boolean; stripes?: boolean }> = ({ w, a, b, q, stripes = true }) => (
  <svg width={w} height={w * 1.15} viewBox="0 0 100 115" style={{ display: "block", filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.45))" }}>
    <defs>
      <clipPath id={`sh-${a}-${b}`}>
        <path d="M50,4 L94,16 L90,62 Q84,94 50,111 Q16,94 10,62 L6,16 Z" />
      </clipPath>
    </defs>
    <path d="M50,4 L94,16 L90,62 Q84,94 50,111 Q16,94 10,62 L6,16 Z" fill={a} />
    {stripes && (
      <g clipPath={`url(#sh-${a}-${b})`}>
        {[20, 44, 68].map((x) => (
          <rect key={x} x={x} y={0} width={12} height={115} fill={b} />
        ))}
      </g>
    )}
    <path d="M50,4 L94,16 L90,62 Q84,94 50,111 Q16,94 10,62 L6,16 Z" fill="none" stroke="#F4EEE4" strokeWidth={5} />
    {q ? (
      <text x={50} y={78} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={60} fill="#FFD24A" stroke={INK} strokeWidth={5} paintOrder="stroke">
        ?
      </text>
    ) : (
      <circle cx={50} cy={55} r={16} fill="#F4EEE4" stroke={INK} strokeWidth={3} />
    )}
  </svg>
);

// ─── real club crests (user-supplied, white background → round white badge) ─
const C = (n: string) => `football/e01/crest-${n}.png`;
const CRESTS = ["rmfc", "fcb", "arsenal", "mancity", "juventus", "acmilan", "bayern", "psg"].map(C);
const Crest: React.FC<{ src: string; w: number; glow?: string }> = ({ src, w, glow }) => (
  <div style={{ width: w, height: w, borderRadius: "50%", background: "#fff", border: `${Math.max(3, w * 0.04)}px solid #F4EEE4`, boxShadow: `0 8px 16px rgba(0,0,0,0.45)${glow ? `, 0 0 30px ${glow}` : ""}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile(src)} style={{ width: "80%", height: "80%", objectFit: "contain" }} />
  </div>
);

// ─── photo card ──────────────────────────────────────────────────────────
export interface PhotoSpec {
  src: string;
  x: number;
  y: number; // centre
  w: number;
  h: number;
  rot?: number;
  at?: number;
  label?: string;
  flag?: FlagCode;
  /** CSS object-position, e.g. "50% 20%" to keep a face in frame */
  pos?: string;
  /** logo on a white card, shown whole (contain) */
  logo?: boolean;
  border?: string;
  /** club crest badge in the top-right corner */
  crest?: string;
}
const PhotoCard: React.FC<PhotoSpec & { dim?: number; question?: number; kb?: number }> = ({ src, x, y, w, h, rot = 0, at = 0, label, flag, pos = "50% 30%", logo, border = "#F4EEE4", crest, dim = 0, question = 0, kb = 0 }) => {
  const s = useSpring(at, 13, 150);
  const t = useT();
  if (s <= 0) return null;
  const bob = Math.sin(t * 1.6 + x * 0.01) * 6;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + bob + (1 - s) * 160, width: w, height: h, opacity: Math.min(1, s * 1.6), transform: `rotate(${rot * s}deg) scale(${0.85 + 0.15 * s})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden", background: logo ? "#F7F5F0" : "#111", border: `8px solid ${border}`, boxShadow: `0 22px 40px rgba(0,0,0,0.55), 0 0 50px ${logo ? "rgba(255,255,255,0.25)" : "rgba(255,200,90,0.25)"}` }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: logo ? "contain" : "cover",
            objectPosition: pos,
            padding: logo ? w * 0.1 : 0,
            transform: `scale(${logo ? 1 : 1.04 + 0.1 * kb})`,
            filter: dim > 0 ? `grayscale(${dim}) brightness(${1 - 0.5 * dim})` : undefined,
          }}
        />
        {!logo && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 62%, rgba(0,0,0,0.65) 100%)" }} />}
      </div>
      {flag && (
        <div style={{ position: "absolute", left: -18, top: -22, transform: "rotate(-8deg)" }}>
          <Flag code={flag} w={Math.max(90, w * 0.3)} />
        </div>
      )}
      {crest && (
        <div style={{ position: "absolute", right: -24, top: -28, transform: `rotate(8deg) scale(${popIn(t, at + 0.35)})` }}>
          <Crest src={crest} w={Math.max(90, w * 0.32)} glow="rgba(255,210,74,0.6)" />
        </div>
      )}
      {label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(30, w * 0.11), letterSpacing: "0.08em", color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>{label}</div>
      )}
      {question > 0 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: w * 0.55, color: "#FFD24A", WebkitTextStroke: "8px #141014", paintOrder: "stroke fill", opacity: question, transform: `scale(${0.6 + 0.4 * question})` }}>?</div>
      )}
    </div>
  );
};

interface MascotSpec {
  pose?: AnyPose;
  poses?: { at: number; pose: AnyPose }[];
  x: number;
  y: number;
  h: number;
  flip?: boolean;
  enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none";
  at?: number;
}
const Danish: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.1} glow={DANISH_GOLD} />;
const Jack: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.3} glow={JACK_RED} bob={0.6} />;

/** Confetti in Spain colours (falls from the top). */
const Confetti: React.FC<{ colors?: string[] }> = ({ colors = ["#C60B1E", "#FFC400", "#F4EEE4"] }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {new Array(60).fill(0).map((_, i) => {
        const x0 = (i * 211) % 1080;
        const sp = 260 + (i % 7) * 40;
        const y = ((t * sp + i * 97) % 2100) - 120;
        const x = x0 + Math.sin(t * 2 + i) * 30;
        return <rect key={i} x={x} y={y} width={14} height={24} rx={3} fill={colors[i % colors.length]} transform={`rotate(${(t * 180 + i * 40) % 360} ${x + 7} ${y + 12})`} opacity={0.85} />;
      })}
    </svg>
  );
};

// ─── photoStage: Danish (+ optional Jack) next to one or more photos ─────
const PhotoStage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photos = (props.photos as PhotoSpec[]) ?? [];
  const dimAt = props.dimAt as number | undefined;
  const dim = dimAt === undefined ? 0 : ramp(t, dimAt, dimAt + 0.5);
  const qAt = props.questionAt as number | undefined;
  const kb = Math.min(1, t / dur);
  return (
    <StadiumBg tint={(props.tint as string) ?? "#1B2A4A"}>
      {props.confetti === true && <Confetti />}
      {photos.map((p, k) => (
        <PhotoCard key={k} {...p} dim={dim} kb={kb} question={qAt === undefined ? 0 : popIn(t, qAt + k * 0.18)} />
      ))}
      {props.arrow ? <MoveArrow {...(props.arrow as { x1: number; x2: number; y: number; at: number })} /> : null}
      {props.vs ? <VsBadge {...(props.vs as { x: number; y: number; at: number; qAt?: number })} /> : null}
      {props.jack ? <Jack m={props.jack as MascotSpec} /> : null}
      {props.danish ? <Danish m={props.danish as MascotSpec} /> : null}
    </StadiumBg>
  );
};

/** Curved arrow that draws itself from one card to another (a move / transfer). */
const MoveArrow: React.FC<{ x1: number; x2: number; y: number; at: number }> = ({ x1, x2, y, at }) => {
  const t = useT();
  const p = ramp(t, at, at + 0.6, Easing.out(Easing.cubic));
  if (p <= 0) return null;
  const mid = (x1 + x2) / 2;
  const d = `M${x1},${y} Q${mid},${y - 170} ${x2},${y}`;
  const L = Math.abs(x2 - x1) * 1.35;
  const head = p > 0.95 ? 1 : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 14px rgba(255,210,74,0.8))" }}>
      <path d={d} fill="none" stroke="#FFD24A" strokeWidth={16} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      <path d={`M${x2 - 44},${y - 34} L${x2 + 6},${y + 4} L${x2 - 50},${y + 26} Z`} fill="#FFD24A" opacity={head} />
    </svg>
  );
};

/** "VS" badge that turns into a big question mark. */
const VsBadge: React.FC<{ x: number; y: number; at: number; qAt?: number }> = ({ x, y, at, qAt }) => {
  const t = useT();
  const s = popIn(t, at);
  const q = qAt === undefined ? 0 : popIn(t, qAt);
  if (s <= 0) return null;
  const shake = q > 0 && q < 1 ? Math.sin(t * 70) * 6 : 0;
  return (
    <div style={{ position: "absolute", left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: "50%", background: q > 0.5 ? "#FFD24A" : "#E8463C", border: "8px solid #F4EEE4", boxShadow: "0 0 50px rgba(255,120,80,0.7), 0 14px 0 rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s}) translateX(${shake}px)`, zIndex: 5 }}>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: q > 0.5 ? 150 : 96, color: q > 0.5 ? "#141014" : "#fff", transform: q > 0.5 ? `scale(${q})` : undefined }}>{q > 0.5 ? "?" : "VS"}</div>
    </div>
  );
};

// ─── photoBeats: one picture per spoken word (props.beats + props.beatTimes) ─
interface PBeat {
  src: string;
  ml: string;
  en: string;
  logo?: boolean;
  flag?: FlagCode;
  /** player beat: show a blank club crest with "?" beside the photo */
  ask?: boolean;
  pos?: string;
  pose?: AnyPose;
}
const PhotoBeats: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beats = (props.beats as PBeat[]) ?? [];
  const even = dur / Math.max(1, beats.length);
  const times = Array.isArray(props.beatTimes) && (props.beatTimes as number[]).length === beats.length ? (props.beatTimes as number[]) : beats.map((_, k) => k * even);
  let i = 0;
  while (i < beats.length - 1 && t >= times[i + 1]) i++;
  const b = beats[i];
  const start = times[i];
  const len = (i < beats.length - 1 ? times[i + 1] : dur) - start;
  const local = t - start;
  const whipLen = Math.min(0.18, len * 0.4);
  const whip = 1 - Easing.out(Easing.cubic)(Math.min(1, local / whipLen));
  const word = spring({ frame: f - (start + 0.04) * fps, fps, config: { damping: 12, stiffness: 220 } });
  const crest = spring({ frame: f - (start + 0.25) * fps, fps, config: { damping: 10, stiffness: 200 } });
  const p = Math.min(1, local / Math.max(0.1, len));
  return (
    <StadiumBg tint={b.logo ? "#2A1E4A" : "#1B2A4A"}>
      <AbsoluteFill style={{ transform: `translateX(${whip * 420}px)`, filter: whip > 0.02 ? `blur(${whip * 16}px)` : undefined }}>
        {b.logo ? (
          <>
            {b.flag && (
              <div style={{ position: "absolute", left: 540 - 300, top: 470, opacity: 0.9, transform: `rotate(-6deg) scale(${1 + 0.04 * p})` }}>
                <Flag code={b.flag} w={600} />
              </div>
            )}
            <div key={i} style={{ position: "absolute", left: 540 - 260, top: 600, width: 520, height: 520, borderRadius: 60, background: "#F7F5F0", border: "10px solid #F4EEE4", boxShadow: "0 24px 50px rgba(0,0,0,0.6), 0 0 80px rgba(255,255,255,0.25)", overflow: "hidden", transform: `scale(${0.96 + 0.04 * p})` }}>
              <Img src={staticFile(b.src)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 50 }} />
            </div>
          </>
        ) : (
          <>
            <div style={{ position: "absolute", left: 90, top: 420, width: 560, height: 760, borderRadius: 30, overflow: "hidden", border: "8px solid #F4EEE4", boxShadow: "0 24px 50px rgba(0,0,0,0.6)", transform: "rotate(-3deg)" }}>
              <Img src={staticFile(b.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: b.pos ?? "50% 25%", transform: `scale(${1.05 + 0.08 * p})` }} />
            </div>
            {b.flag && (
              <div style={{ position: "absolute", left: 70, top: 390, transform: "rotate(-10deg)" }}>
                <Flag code={b.flag} w={170} />
              </div>
            )}
            {b.ask && (
              <div style={{ position: "absolute", left: 690, top: 600, transform: `scale(${crest}) rotate(${(1 - crest) * 20 + 4}deg)` }}>
                <Shield w={300} a="#2A3346" b="#3A4560" q />
              </div>
            )}
          </>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", transform: `scale(${0.6 + 0.4 * word})`, opacity: Math.min(1, word * 1.5) }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 104, lineHeight: 1.15, color: "#FFF6DA", WebkitTextStroke: "6px #141014", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>{b.ml}</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.24em", color: "#FFD24A", textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>{b.en.toUpperCase()}</div>
      </div>
      <Mascot key={i} who="danish" pose={b.pose ?? "pointing"} x={850} y={1900} h={520} enter="pop" enterAt={start} glow={DANISH_GOLD} />
      <AbsoluteFill style={{ background: `rgba(255,230,150,${0.28 * whip})` }} />
    </StadiumBg>
  );
};

// ─── clubTitle: a big glowing title (or logo) that Danish points at ──────
const ClubTitle: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const s = useSpring(0.3, 9, 200);
  const logo = props.logo as string | undefined;
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  return (
    <StadiumBg tint={(props.tint as string) ?? "#2A2410"} rays="255,220,140">
      <GodRays x={540} y={760} color="255,220,140" strength={0.6 * s} count={10} />
      {/* orbiting shields */}
      {props.orbit === true &&
        CRESTS.map((src, k) => {
          const ang = (k / CRESTS.length) * Math.PI * 2 + t * 0.5;
          const r = 470 * ramp(t, 0.2, 1.0, Easing.out(Easing.back(1.2)));
          const z = Math.sin(ang);
          return (
            <div key={k} style={{ position: "absolute", left: 540 + Math.cos(ang) * r - 60, top: 720 + z * r * 0.62 - 60, transform: `scale(${0.75 + 0.25 * (z + 1) / 2})`, opacity: 0.45 + 0.4 * (z + 1) / 2, zIndex: 0 }}>
              <Crest src={src} w={120} />
            </div>
          );
        })}
      <div style={{ position: "absolute", left: 0, right: 0, top: logo ? 430 : 600, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 3, transform: `scale(${0.4 + 0.6 * s})`, opacity: Math.min(1, s * 1.5) }}>
        {logo && (
          <div style={{ width: 520, height: 520, borderRadius: 70, background: "#F7F5F0", border: "10px solid #F4EEE4", overflow: "hidden", boxShadow: `0 24px 50px rgba(0,0,0,0.6), 0 0 ${90 * glow}px rgba(255,220,140,0.6)`, marginBottom: 40 }}>
            <Img src={staticFile(logo)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 50 }} />
          </div>
        )}
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: (props.size as number) ?? 140, lineHeight: 1.1, color: "#FFF6DA", WebkitTextStroke: "7px #141014", paintOrder: "stroke fill", textShadow: `0 10px 0 rgba(0,0,0,0.35), 0 0 ${40 * glow}px rgba(255,210,90,0.7)`, textAlign: "center" }}>{props.ml as string}</div>
        <div style={{ marginTop: 8, fontFamily: fonts.latin, fontWeight: 800, fontSize: 46, letterSpacing: "0.26em", color: "#FFD24A", textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>{String(props.en ?? "").toUpperCase()}</div>
      </div>
      <Danish m={(props.danish as MascotSpec) ?? { pose: "pointing", x: 300, y: 1900, h: 640, enter: "slideL" }} />
    </StadiumBg>
  );
};

// ─── splitCompare: World Cup (country vs country) | Club (club vs club) ──
const SplitCompare: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const focus = (props.focus as "left" | "right") ?? "left";
  const cut = ramp(t, 0.05, 0.4, Easing.out(Easing.back(1.3)));
  const lit = ramp(t, 0.3, 0.7);
  const L = focus === "left" ? 1 : 1 - 0.65 * lit;
  const R = focus === "right" ? 1 : 1 - 0.65 * lit;
  const pulse = 1 + 0.03 * Math.sin(t * 4);
  const vs = (k: number) => popIn(t, 0.35 + k * 0.15);
  const Panel: React.FC<{ side: "left" | "right"; a: number; children: React.ReactNode; title: string; sub: string; color: string }> = ({ side, a, children, title, sub, color }) => (
    <div style={{ position: "absolute", top: 400, [side]: 30, width: 500, height: 1000, borderRadius: 40, background: `linear-gradient(180deg, ${color}55, #0B0F1Acc)`, border: `5px solid ${color}`, boxShadow: a > 0.9 ? `0 0 60px ${color}99` : "none", opacity: 0.35 + 0.65 * a, transform: `translateY(${(1 - cut) * 300}px) scale(${a > 0.9 ? pulse : 0.96})`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 40, filter: a < 0.9 ? "grayscale(0.7)" : undefined }}>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 48, letterSpacing: "0.12em", color: "#fff" }}>{title}</div>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color, marginBottom: 40 }}>{sub}</div>
      {children}
    </div>
  );
  return (
    <StadiumBg tint="#1B2A4A">
      <Panel side="left" a={L} title="WORLD CUP" sub="രാജ്യം vs രാജ്യം" color="#5DA9E8">
        <div style={{ transform: `scale(${vs(0)})` }}>
          <Flag code="esp" w={300} />
        </div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 70, color: "#FFD24A", margin: "24px 0", transform: `scale(${vs(1)})` }}>VS</div>
        <div style={{ transform: `scale(${vs(2)})` }}>
          <Flag code="arg" w={300} />
        </div>
      </Panel>
      <Panel side="right" a={R} title="CLUB" sub="ക്ലബ് vs ക്ലബ്" color="#FFBE28">
        <div style={{ transform: `scale(${vs(0)})` }}>
          <Crest src={C("rmfc")} w={210} />
        </div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 70, color: "#FFD24A", margin: "10px 0", transform: `scale(${vs(1)})` }}>VS</div>
        <div style={{ transform: `scale(${vs(2)})` }}>
          <Crest src={C("fcb")} w={210} />
        </div>
      </Panel>
      <Danish m={(props.danish as MascotSpec) ?? { pose: "explaining", x: 540, y: 1920, h: 560, enter: "rise" }} />
    </StadiumBg>
  );
};

// ─── clubsToLeagues: clubs drop into league boxes / the series line-up ───
const LEAGUES = [
  { src: "football/e01/logo-epl.png", flag: "eng" as FlagCode, en: "Premier League", clubs: ["arsenal", "mancity"] },
  { src: "football/e01/logo-laliga.png", flag: "esp" as FlagCode, en: "La Liga", clubs: ["rmfc", "fcb"] },
  { src: "football/e01/logo-seriea.png", flag: "ita" as FlagCode, en: "Serie A", clubs: ["juventus", "acmilan"] },
  { src: "football/e01/logo-bundesliga.png", flag: "ger" as FlagCode, en: "Bundesliga", clubs: ["bayern"] },
];
const DROPS = LEAGUES.flatMap((lg, k) => lg.clubs.map((c, j) => ({ k, j, n: lg.clubs.length, src: C(c) })));
const ClubsToLeagues: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const series = props.variant === "series";
  const pos = [
    [290, 640],
    [790, 640],
    [290, 1130],
    [790, 1130],
  ];
  return (
    <StadiumBg tint={series ? "#2A2410" : "#1B2A4A"}>
      {LEAGUES.map((lg, k) => {
        const a = popIn(t, 0.15 + k * 0.15);
        const [x, y] = pos[k];
        // series: tiles light up one by one, the first (next episode) stays brightest
        const hi = series ? (k === 0 ? 1 : ramp(t, 0.6 + k * 0.35, 0.9 + k * 0.35)) : 1;
        return (
          <div key={k} style={{ position: "absolute", left: x - 210, top: y - 220, width: 420, height: 440, transform: `scale(${a})`, opacity: series ? 0.45 + 0.55 * hi : 1 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "rgba(12,16,28,0.85)", border: `5px solid ${series && k === 0 ? "#FFD24A" : "#F4EEE4"}`, boxShadow: series && k === 0 ? "0 0 60px rgba(255,210,74,0.6)" : "0 16px 30px rgba(0,0,0,0.5)" }} />
            <div style={{ position: "absolute", left: 95, top: 82, width: 230, height: 230, borderRadius: 26, background: "#F7F5F0", overflow: "hidden" }}>
              <Img src={staticFile(lg.src)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 22 }} />
            </div>
            <div style={{ position: "absolute", left: -22, top: -30, transform: "rotate(-8deg)" }}>
              <Flag code={lg.flag} w={96} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, color: "#fff", letterSpacing: "0.04em" }}>{series ? (k === 0 ? "NEXT · EP 02" : "SOON") : lg.en}</div>
          </div>
        );
      })}
      {/* club shields raining into the boxes */}
      {!series &&
        DROPS.map(({ k, j, n, src }, i) => {
          const order = j * 4 + k; // one club per league per wave
          const at = 0.6 + (order / DROPS.length) * (dur - 1.8);
          const p = Math.min(1, Math.max(0, (t - at) / 0.55));
          if (p <= 0) return null;
          const [x, y] = pos[k];
          const tx = x + (j - (n - 1) / 2) * 90;
          const ty = y + 165;
          const yy = 360 + (ty - 360) * Easing.in(Easing.quad)(p);
          return (
            <div key={i} style={{ position: "absolute", left: tx - 36, top: yy - 36, transform: `rotate(${(1 - p) * 40}deg)`, opacity: Math.min(1, p * 5) }}>
              <Crest src={src} w={72} />
            </div>
          );
        })}
      <Danish m={(props.danish as MascotSpec) ?? { pose: "explaining", x: 540, y: 1920, h: 520, enter: "rise" }} />
    </StadiumBg>
  );
};

// ─── leagueCards: every league has its teams, rivalries and history ──────
const CardIcon: React.FC<{ kind: "teams" | "rivalry" | "history" }> = ({ kind }) => {
  if (kind === "teams")
    return (
      <div style={{ display: "flex", gap: 6 }}>
        {["arsenal", "rmfc", "bayern"].map((k) => (
          <Crest key={k} src={C(k)} w={74} />
        ))}
      </div>
    );
  if (kind === "rivalry")
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <Crest src={C("rmfc")} w={84} />
        <svg width={50} height={80} viewBox="0 0 50 80">
          <path d="M30,0 L6,44 L24,44 L16,80 L44,30 L26,30 Z" fill="#FFD24A" stroke={INK} strokeWidth={3} />
        </svg>
        <Crest src={C("fcb")} w={84} />
      </div>
    );
  return (
    <svg width={150} height={150} viewBox="0 0 100 100">
      <path d="M25,12 H75 V30 Q75,58 50,64 Q25,58 25,30 Z" fill="#F0CB74" stroke={INK} strokeWidth={4} />
      <path d="M25,20 Q8,20 12,36 Q16,48 28,46 M75,20 Q92,20 88,36 Q84,48 72,46" fill="none" stroke="#F0CB74" strokeWidth={6} />
      <rect x={44} y={64} width={12} height={14} fill="#D9A84A" />
      <rect x={30} y={78} width={40} height={12} rx={3} fill="#8A5A2A" stroke={INK} strokeWidth={3} />
    </svg>
  );
};
const LeagueCards: React.FC<SceneProps> = ({ dur, props }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = (props.cards as { at: number; ml: string; en: string; kind: "teams" | "rivalry" | "history"; color: string }[]) ?? [];
  const ys = [470, 800, 1130];
  return (
    <StadiumBg tint="#2A1E3A">
      {cards.map((c, k) => {
        const at = c.at * dur;
        const s = spring({ frame: f - at * fps, fps, config: { damping: 11, stiffness: 170 } });
        if (f < at * fps) return null;
        const bob = Math.sin((f / fps) * 2 + k) * 6;
        return (
          <div key={k} style={{ position: "absolute", left: 120 + (k % 2) * 60, top: ys[k] + bob, width: 640, height: 280, borderRadius: 34, background: "#121726", border: `6px solid ${c.color}`, boxShadow: `0 16px 0 rgba(0,0,0,0.4), 0 0 40px ${c.color}55`, transform: `perspective(900px) rotateY(${(1 - s) * -90}deg)`, transformOrigin: "0% 50%", display: "flex", alignItems: "center", gap: 30, padding: "0 36px" }}>
            <div style={{ width: 240, display: "flex", justifyContent: "center" }}>
              <CardIcon kind={c.kind} />
            </div>
            <div>
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: "#FFF6DA" }}>{c.ml}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 28, letterSpacing: "0.2em", color: c.color }}>{c.en.toUpperCase()}</div>
            </div>
          </div>
        );
      })}
      <Danish m={{ pose: "presenting", x: 880, y: 1920, h: 560, enter: "slideR" }} />
    </StadiumBg>
  );
};

// ─── mascotSpot: small character moments ─────────────────────────────────
const MascotSpot: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const variant = props.variant as "sleepyTv" | "seasonGoesOn" | "nextEpisode" | "jackSays" | "confusion" | "clearDoubts" | "share";
  if (variant === "jackSays") {
    return (
      <StadiumBg tint="#3A1A1E" rays="255,170,150">
        <Mascot who="jack" pose="overconfident" x={360} y={1820} h={620} enter="slideL" enterAt={0.1} glow={JACK_RED} speech={{ at: 0.45, ml: "അത് ക്ലബ് ഫുട്ബോൾ അല്ലേ?", en: "That's club football, right?", side: "right" }} />
        <Danish m={{ poses: [{ at: 0, pose: "confident" }, { at: dur * 0.6, pose: "explaining" }], x: 900, y: 1920, h: 430, enter: "slideR", at: 0.8 }} />
      </StadiumBg>
    );
  }
  if (variant === "confusion") {
    const words = ["LEAGUE?", "CLUB?", "TRANSFER?", "CUP?", "MLS?", "SAUDI PRO LEAGUE?", "UCL?", "SEASON?"];
    const give = dur * 0.55;
    const ballX = 560 + Math.max(0, t - give) * 520;
    return (
      <StadiumBg tint="#2A1E3A" rays="220,190,255" dim={0.15}>
        {words.map((w, k) => {
          const a = popIn(t, 0.25 + k * 0.22);
          const ang = (k / words.length) * Math.PI * 2 + t * 0.7;
          const r = 330 + 40 * Math.sin(t * 2 + k);
          const fade = 1 - ramp(t, give + 0.4, give + 1.2) * 0.6;
          return (
            <div key={k} style={{ position: "absolute", left: 540 + Math.cos(ang) * r - 200, top: 900 + Math.sin(ang) * r * 0.55, width: 400, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 44 + (k % 3) * 8, color: ["#FFD24A", "#FF8A7A", "#9CC2FF", "#E8D9FF"][k % 4], textShadow: "0 4px 12px rgba(0,0,0,0.8)", opacity: a * fade, transform: `scale(${a}) rotate(${Math.sin(t * 3 + k) * 6}deg)` }}>
              {w}
            </div>
          );
        })}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${ballX},1790) rotate(${Math.max(0, t - give) * 500})`}>
            <circle r={44} fill="#fff" stroke="#141014" strokeWidth={5} />
            <path d="M0,-15 L14,-4 L9,13 L-9,13 L-14,-4 Z" fill="#141014" />
          </g>
        </svg>
        <Jack m={{ poses: [{ at: 0, pose: "overwhelmed" }, { at: give * 0.55, pose: "panicking" }, { at: give, pose: "gaveup" }], x: 470, y: 1820, h: 640, enter: "drop", at: 0.05 }} />
        <Danish m={{ pose: "thinking", x: 900, y: 1900, h: 420, enter: "slideR", at: 0.6 }} />
      </StadiumBg>
    );
  }
  if (variant === "clearDoubts") {
    const spots = [
      [240, 520],
      [540, 440],
      [840, 520],
      [180, 820],
      [540, 760],
      [900, 820],
    ];
    return (
      <StadiumBg tint="#1B3A2A" rays="200,255,210">
        {spots.map(([x, y], k) => {
          const a = popIn(t, 0.2 + k * 0.14);
          const ok = popIn(t, dur * 0.5 + k * 0.12);
          const done = ok > 0.5;
          const bob = Math.sin(t * 2.4 + k) * 8;
          return (
            <div key={k} style={{ position: "absolute", left: x - 85, top: y - 85 + bob, width: 170, height: 170, borderRadius: "50%", background: done ? "#2E9E50" : "#2A2F45", border: `7px solid ${done ? "#B8FFC8" : "#F4EEE4"}`, boxShadow: done ? "0 0 40px rgba(124,242,155,0.7)" : "0 12px 0 rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${a * (done ? 0.85 + 0.15 * ok : 1)})` }}>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: done ? "#fff" : "#FFD24A" }}>{done ? "✓" : "?"}</div>
            </div>
          );
        })}
        <Danish m={{ poses: [{ at: 0, pose: "helping" }, { at: dur * 0.55, pose: "confident" }], x: 540, y: 1900, h: 700, enter: "rise", at: 0.1 }} />
      </StadiumBg>
    );
  }
  if (variant === "share") {
    const fly = ramp(t, 0.9, 1.9, Easing.inOut(Easing.quad));
    const px = 300 + fly * 470;
    const py = 760 - Math.sin(fly * Math.PI) * 260;
    const phone = popIn(t, 0.15);
    return (
      <StadiumBg tint="#1B2A4A">
        <div style={{ position: "absolute", left: 300 - 130, top: 520, width: 260, height: 480, borderRadius: 40, background: "#141820", border: "8px solid #F4EEE4", boxShadow: "0 16px 0 rgba(0,0,0,0.4), 0 0 50px rgba(93,169,232,0.4)", transform: `scale(${phone}) rotate(-6deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <svg width={140} height={140} viewBox="0 0 100 100">
            <circle cx={74} cy={22} r={14} fill="#5DA9E8" />
            <circle cx={26} cy={50} r={14} fill="#5DA9E8" />
            <circle cx={74} cy={78} r={14} fill="#5DA9E8" />
            <path d="M74,22 L26,50 L74,78" fill="none" stroke="#5DA9E8" strokeWidth={7} />
          </svg>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: "0.1em" }}>SHARE</div>
        </div>
        {fly > 0 && fly < 1 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${px},${py}) rotate(${-20 + fly * 50}) scale(1.6)`}>
              <path d="M-30,-10 L34,-24 L4,26 L-4,6 Z" fill="#F4EEE4" stroke="#141014" strokeWidth={3} />
              <path d="M-4,6 L34,-24" stroke="#141014" strokeWidth={3} />
            </g>
          </svg>
        )}
        <Danish m={{ pose: "presenting", x: 330, y: 1900, h: 580, enter: "slideL", at: 0.1 }} />
        <Jack m={{ poses: [{ at: 0, pose: "confused" }, { at: 1.95, pose: "overconfident" }], x: 870, y: 1860, h: 520, enter: "slideR", at: 0.4 }} />
      </StadiumBg>
    );
  }
  if (variant === "sleepyTv") {
    const z = (k: number) => {
      const p = ((t + k * 0.6) % 1.8) / 1.8;
      return <div key={k} style={{ position: "absolute", left: 330 + p * 90 + k * 20, top: 1080 - p * 220, fontFamily: fonts.latin, fontWeight: 800, fontSize: 50 + k * 12, color: "#9CC2FF", opacity: Math.sin(p * Math.PI) }}>z</div>;
    };
    return (
      <LivingRoom>
        <div style={{ position: "absolute", left: 264, top: 660, width: 552, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: "#3A3C48" }}>NO FOOTBALL?</div>
        <Jack m={{ pose: "sleeping", x: 300, y: 1700, h: 560, enter: "drop", at: 0.1 }} />
        {[0, 1, 2].map(z)}
        <Danish m={{ pose: "curious", x: 800, y: 1760, h: 640, enter: "slideR", at: 0.35 }} />
      </LivingRoom>
    );
  }
  if (variant === "seasonGoesOn") {
    const months = ["AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR", "APR", "MAY"];
    const k = Math.min(months.length - 1, Math.floor(Math.max(0, t - 0.3) / Math.max(0.15, (dur - 0.9) / months.length)));
    const flip = Math.min(1, ((t - 0.3) % 0.25) / 0.12);
    return (
      <StadiumBg tint="#1B3A2A" rays="210,255,220">
        <div style={{ position: "absolute", left: 540 - 220, top: 430, width: 440, height: 440, borderRadius: 36, background: "#F7F2E6", border: "6px solid #141014", boxShadow: "0 18px 0 rgba(0,0,0,0.35), 0 0 60px rgba(124,242,155,0.35)", overflow: "hidden" }}>
          <div style={{ height: 120, background: "#2E9E50", borderBottom: "6px solid #141014", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, color: "#fff", letterSpacing: "0.1em" }}>CLUB SEASON</div>
          <div style={{ height: 314, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: "#141014", transform: `perspective(700px) rotateX(${(1 - flip) * -70}deg)`, transformOrigin: "50% 0%" }}>{months[k]}</div>
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${540 + Math.cos(t * 3) * 300},${980 + Math.abs(Math.sin(t * 6)) * -60}) rotate(${t * 300})`}>
            <circle r={40} fill="#fff" stroke="#141014" strokeWidth={5} />
            <path d="M0,-14 L13,-4 L8,12 L-8,12 L-13,-4 Z" fill="#141014" />
          </g>
        </svg>
        <Jack m={{ poses: [{ at: 0, pose: "sleeping" }, { at: dur * 0.4, pose: "confused" }], x: 250, y: 1840, h: 520, enter: "slideL", at: 0.1 }} />
        <Danish m={{ pose: "confident", x: 780, y: 1880, h: 640, enter: "slideR", at: 0.2 }} />
      </StadiumBg>
    );
  }
  // nextEpisode: a glowing "next episode" card with the league logo as a silhouette
  const s = popIn(t, 0.25);
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  return (
    <StadiumBg tint="#2A1E4A" rays="230,200,255">
      <div style={{ position: "absolute", left: 540 - 300, top: 470, width: 600, height: 680, borderRadius: 44, background: "linear-gradient(180deg, #3A1E5A, #12081E)", border: "6px solid #E8D9FF", boxShadow: `0 0 ${80 * glow}px rgba(200,150,255,0.6)`, transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 40 }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 46, letterSpacing: "0.18em", color: "#FFD24A" }}>NEXT EPISODE</div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 44, color: "#F4EEE4", marginBottom: 30 }}>അടുത്ത എപ്പിസോഡ്</div>
        <div style={{ width: 320, height: 320, borderRadius: 40, background: "#F7F5F0", overflow: "hidden", boxShadow: `0 0 ${50 * glow}px rgba(220,180,255,0.8)` }}>
          <Img src={staticFile((props.logo as string) ?? "football/e01/logo-epl.png")} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 30, filter: "blur(18px) saturate(1.4)", transform: "scale(1.1)" }} />
        </div>
        <div style={{ marginTop: 10, fontFamily: fonts.latin, fontWeight: 800, fontSize: 90, color: "#E8D9FF" }}>?</div>
      </div>
      <Danish m={{ pose: "presenting", x: 300, y: 1920, h: 620, enter: "slideL", at: 0.1 }} />
    </StadiumBg>
  );
};

export const FOOTBALL_SCENES = {
  photoStage: PhotoStage,
  photoBeats: PhotoBeats,
  clubTitle: ClubTitle,
  splitCompare: SplitCompare,
  clubsToLeagues: ClubsToLeagues,
  leagueCards: LeagueCards,
  mascotSpot: MascotSpot,
} as const;
