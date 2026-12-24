import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* US politics explainer (us-midterm-2026): flat 2D / 2.5D, real photos only for faces & buildings
   (public/usmidterm/*), Danish presenting. Every `at` prop is seconds from the shot start. */

const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";
const RED = "#E0393E";
const BLUE = "#2F6FE0";
const GOLD = "#FFD24A";
const CREAM = "#F7F2E6";

const popIn = (t: number, at: number, len = 0.35) => (t < at ? 0 : Easing.out(Easing.back(1.8))(Math.min(1, (t - at) / len)));
const slam = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.18));

const hasFile = (p: string) => getStaticFiles().some((f) => f.name === p);
const SFX = { pop: "audio/sfx/pop.wav", whoosh: "audio/sfx/whoosh.wav", chime: "audio/sfx/chime.wav", tick: "audio/sfx/tick.wav", sting: "audio/sfx/sting.wav", gavel: "audio/sfx/gavel.wav", stamp: "audio/sfx/stamp.wav", lock: "audio/sfx/lock.wav", whistle: "audio/sfx/whistle.wav" };

/** One-shot sound effect at a shot-local time (silently skipped if the file is missing). */
const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 0.4 }) => {
  const { fps } = useVideoConfig();
  if (!hasFile(src) || at < 0) return null;
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(src)} volume={vol} />
    </Sequence>
  );
};

type MascotSpec = { pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none"; at?: number; speech?: { at: number; until?: number; ml: string; en?: string; side?: "left" | "right" } };
const Danish: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.1} glow={DANISH_GOLD} speech={m.speech} />;
const Jack: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.2} glow={JACK_RED} bob={0.6} speech={m.speech} />;

// ─── background: night navy, faint stars & stripes, rays and dust ───────
const NewsBg: React.FC<{ tint?: string; rays?: string; children?: React.ReactNode; stripes?: boolean }> = ({ tint = "#1A2A52", rays = "200,215,255", children, stripes = true }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% 32%, ${tint} 0%, #0A1024 62%, #05070F 100%)`, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(46).fill(0).map((_, i) => {
          const x = (i * 197) % 1080;
          const y = 80 + ((i * 331) % 1300);
          const tw = 0.25 + 0.25 * Math.sin(t * 2 + i * 1.7);
          return <Star key={i} x={x} y={y} r={6 + (i % 3) * 3} fill="#DDE6FF" opacity={tw} />;
        })}
        {stripes &&
          new Array(7).fill(0).map((_, i) => (
            <rect key={i} x={-200} y={1500 + i * 70 + Math.sin(t * 1.5 + i) * 6} width={1500} height={34} fill={i % 2 ? "#F4EEE4" : RED} opacity={0.07} transform="rotate(-6 540 1700)" />
          ))}
      </svg>
      <GodRays x={540} y={-140} color={rays} strength={0.5} count={7} />
      <Particles count={34} color={rays} size={[1, 3]} seed={`us-${tint}`} speed={0.6} glow />
      {children}
    </AbsoluteFill>
  );
};

const Star: React.FC<{ x: number; y: number; r: number; fill: string; opacity?: number }> = ({ x, y, r, fill, opacity = 1 }) => {
  const pts = new Array(10).fill(0).map((_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.42 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  });
  return <polygon points={pts.join(" ")} fill={fill} opacity={opacity} />;
};

/** Big headline text: Malayalam on top, small English underneath. */
const Headline: React.FC<{ at: number; ml: string; en?: string; y: number; size?: number; color?: string }> = ({ at, ml, en, y, size = 84, color = "#FFF6DA" }) => {
  const t = useT();
  const s = popIn(t, at);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", transform: `scale(${s})`, opacity: Math.min(1, s * 1.6) }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.15, color, WebkitTextStroke: "6px #10131C", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{ml}</div>
      {en && <div style={{ marginTop: 6, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.18em", color: GOLD, textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** A rubber stamp that slams in. */
const StampTag: React.FC<{ at: number; text: string; x: number; y: number; color?: string; rot?: number; size?: number }> = ({ at, text, x, y, color = RED, rot = -10, size = 70 }) => {
  const t = useT();
  if (t < at) return null;
  const k = slam(t, at);
  const sc = 2.2 - 1.2 * Easing.in(Easing.quad)(k);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, k * 2), padding: "10px 30px", border: `8px solid ${color}`, borderRadius: 16, fontFamily: fonts.latin, fontWeight: 900, fontSize: size, letterSpacing: "0.08em", color, background: "rgba(255,255,255,0.06)", textShadow: "0 0 18px rgba(0,0,0,0.4)", whiteSpace: "nowrap", zIndex: 20 }}>
      {text}
    </div>
  );
};

/** Plain party shield, not a party logo: red "R" (GOP) / blue "D" (Democrats). */
const PartyBadge: React.FC<{ party: "R" | "D"; x: number; y: number; w?: number; at?: number }> = ({ party, x, y, w = 150, at = 0 }) => {
  const t = useT();
  const s = popIn(t, at);
  if (s <= 0) return null;
  const c = party === "R" ? RED : BLUE;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w / 2, width: w, transform: `scale(${s})`, textAlign: "center" }}>
      <svg width={w} height={w * 1.1} viewBox="0 0 100 110">
        <path d="M50,4 L94,18 Q94,74 50,106 Q6,74 6,18 Z" fill={c} stroke="#fff" strokeWidth={5} />
        <text x={50} y={70} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={52} fill="#fff">
          {party}
        </text>
      </svg>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: w * 0.2, color: c === RED ? "#FF9A9A" : "#9CC2FF", letterSpacing: "0.1em", textShadow: "0 2px 8px #000" }}>{party === "R" ? "REPUBLICANS" : "DEMOCRATS"}</div>
    </div>
  );
};

// ─── photo helpers ───────────────────────────────────────────────────────
type Mood = "happy" | "sad" | "angry";
const MOOD_SRC: Record<Mood, string> = { happy: "usmidterm/trump-happy.jpg", sad: "usmidterm/trump-sad.jpg", angry: "usmidterm/trump-angry.jpg" };
const moodSrc = (m: Mood) => (hasFile(MOOD_SRC[m]) ? MOOD_SRC[m] : m === "angry" && hasFile(MOOD_SRC.sad) ? MOOD_SRC.sad : null);
const MOOD_RIM: Record<Mood, string> = { happy: "255,205,80", sad: "110,160,255", angry: "255,70,60" };

/** Cartoon face (used as the mood badge, and as a stand-in until the photos arrive). */
const Face: React.FC<{ mood: Mood; size: number }> = ({ mood, size }) => {
  const t = useT();
  const mouth = mood === "happy" ? "M-24,10 Q0,36 24,10" : mood === "sad" ? "M-22,26 Q0,6 22,26" : "M-22,22 Q0,12 22,22";
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100">
      <circle r={46} fill={mood === "angry" ? "#FF8A5A" : GOLD} stroke="#141014" strokeWidth={5} />
      {mood === "angry" ? (
        <>
          <path d="M-28,-22 L-8,-12 M28,-22 L8,-12" stroke="#141014" strokeWidth={6} strokeLinecap="round" />
          <circle cx={-15} cy={-4} r={5} fill="#141014" />
          <circle cx={15} cy={-4} r={5} fill="#141014" />
        </>
      ) : mood === "sad" ? (
        <>
          <path d="M-26,-16 L-8,-22 M26,-16 L8,-22" stroke="#141014" strokeWidth={5} strokeLinecap="round" />
          <circle cx={-15} cy={-6} r={5} fill="#141014" />
          <circle cx={15} cy={-6} r={5} fill="#141014" />
          <path d={`M-16,${4 + (t * 30) % 14} q-5,8 0,12 q5,-4 0,-12`} fill="#6FB6FF" />
        </>
      ) : (
        <>
          <path d="M-22,-6 q7,-9 14,0 M8,-6 q7,-9 14,0" stroke="#141014" strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      )}
      <path d={mouth} stroke="#141014" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Photo of the given mood, or a labelled stand-in face. */
const MoodPhoto: React.FC<{ mood: Mood; pos?: string }> = ({ mood, pos = "50% 25%" }) => {
  const src = moodSrc(mood);
  const filter = mood === "sad" && src === MOOD_SRC.sad ? "saturate(0.75) brightness(0.95)" : mood === "angry" ? "saturate(1.25) contrast(1.05)" : undefined;
  if (src) return <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter }} />;
  return (
    <div style={{ width: "100%", height: "100%", background: mood === "happy" ? "linear-gradient(180deg,#3A4A7A,#1A2244)" : mood === "sad" ? "linear-gradient(180deg,#2A3346,#141A28)" : "linear-gradient(180deg,#6A2A2A,#2A1010)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <Face mood={mood} size={240} />
      <div style={{ marginTop: 14, fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: "0.12em" }}>TRUMP</div>
    </div>
  );
};

export interface MoodKey {
  at: number;
  mood: Mood;
}

/** Trump photo card that flips between moods (happy → sad → angry …) with shake, rim light and props. */
const MoodCard: React.FC<{ x: number; y: number; w: number; h: number; moods: MoodKey[]; rot?: number; label?: string; labelAt?: number; sfx?: boolean; round?: boolean }> = ({ x, y, w, h, moods, rot = 0, label, labelAt = 0, sfx = true, round }) => {
  const t = useT();
  const enter = popIn(t, moods[0].at, 0.45);
  if (enter <= 0) return null;
  let k = 0;
  moods.forEach((m, i) => {
    if (t >= m.at) k = i;
  });
  const changeAt = moods[k].at;
  const fp = k === 0 ? 1 : Math.min(1, (t - changeAt) / 0.3);
  const shown = fp < 0.5 && k > 0 ? moods[k - 1].mood : moods[k].mood;
  const sx = k === 0 ? 1 : Math.abs(1 - 2 * Math.min(1, fp));
  const shake = k > 0 && t - changeAt < 0.45 ? Math.sin(t * 70) * 14 * (1 - (t - changeAt) / 0.45) : 0;
  const e = k === 0 ? ramp(t, moods[0].at + 0.2, moods[0].at + 0.6) : ramp(t, changeAt + 0.15, changeAt + 0.5);
  const mood = moods[k].mood;
  const rim = MOOD_RIM[shown];
  const glow = 0.6 + 0.3 * Math.sin(t * 4);
  const badge = popIn(t, (k === 0 ? moods[0].at : changeAt) + 0.15);
  return (
    <div style={{ position: "absolute", left: x - w / 2 + shake, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${enter})`, zIndex: 5 }}>
      {/* sad: rain cloud */}
      {mood === "sad" && e > 0 && <RainCloud w={w} e={e} />}
      {/* angry: steam puffs */}
      {mood === "angry" && e > 0 && <Steam w={w} e={e} />}
      <div style={{ position: "absolute", inset: 0, borderRadius: round ? "50%" : 28, overflow: "hidden", border: "8px solid #F4EEE4", transform: `scaleX(${sx})`, boxShadow: `0 24px 50px rgba(0,0,0,0.55), 0 0 ${70 * glow}px rgba(${rim},0.75)`, background: "#222" }}>
        <MoodPhoto mood={shown} />
        {shown === "angry" && <div style={{ position: "absolute", inset: 0, background: `rgba(255,40,30,${0.12 + 0.1 * Math.sin(t * 10)})`, mixBlendMode: "multiply" }} />}
        {shown === "sad" && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(40,70,140,0.25), transparent 60%)" }} />}
      </div>
      {/* happy: sparkles */}
      {mood === "happy" && e > 0 &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + 0.4;
          const pulse = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.3);
          return (
            <svg key={i} width={60} height={60} style={{ position: "absolute", left: w / 2 + Math.cos(a) * w * 0.62 - 30, top: h / 2 + Math.sin(a) * h * 0.55 - 30, opacity: e * pulse, transform: `scale(${0.6 + 0.6 * pulse})` }}>
              <path d="M30,0 L36,24 L60,30 L36,36 L30,60 L24,36 L0,30 L24,24 Z" fill="#FFE68A" />
            </svg>
          );
        })}
      <div style={{ position: "absolute", right: -w * 0.12, bottom: -w * 0.1, transform: `scale(${badge}) rotate(${Math.sin(t * 3) * 6}deg)` }}>
        <Face mood={mood} size={w * 0.34} />
      </div>
      {label && t >= labelAt && (
        <div style={{ position: "absolute", left: -40, right: -40, bottom: -70, textAlign: "center", transform: `scale(${popIn(t, labelAt)})` }}>
          <span style={{ display: "inline-block", padding: "8px 28px", borderRadius: 14, background: GOLD, color: "#141014", fontFamily: fonts.latin, fontWeight: 900, fontSize: Math.max(30, w * 0.1), letterSpacing: "0.06em", boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>{label}</span>
        </div>
      )}
      {sfx && moods.slice(1).map((m, i) => <Sfx key={i} at={m.at} src={SFX.pop} vol={0.45} />)}
    </div>
  );
};

const RainCloud: React.FC<{ w: number; e: number }> = ({ w, e }) => {
  const t = useT();
  const cw = w * 0.9;
  return (
    <svg width={cw} height={cw * 0.9} style={{ position: "absolute", left: (w - cw) / 2 + Math.sin(t * 1.4) * 14, top: -cw * 0.42, opacity: e, zIndex: 6, overflow: "visible" }}>
      {new Array(12).fill(0).map((_, i) => {
        const x = cw * 0.15 + ((i * 53) % (cw * 0.7));
        const y = cw * 0.25 + ((t * 520 + i * 61) % (cw * 0.65));
        return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 26} stroke="#8CC4FF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />;
      })}
      <g fill="#7A869E" stroke="#3A4258" strokeWidth={5}>
        <ellipse cx={cw * 0.32} cy={cw * 0.2} rx={cw * 0.2} ry={cw * 0.13} />
        <ellipse cx={cw * 0.55} cy={cw * 0.14} rx={cw * 0.22} ry={cw * 0.15} />
        <ellipse cx={cw * 0.74} cy={cw * 0.22} rx={cw * 0.17} ry={cw * 0.12} />
      </g>
      <rect x={cw * 0.16} y={cw * 0.2} width={cw * 0.72} height={cw * 0.11} rx={cw * 0.05} fill="#7A869E" />
    </svg>
  );
};

const Steam: React.FC<{ w: number; e: number }> = ({ w, e }) => {
  const t = useT();
  return (
    <svg width={w * 1.4} height={w * 0.8} style={{ position: "absolute", left: -w * 0.2, top: -w * 0.55, opacity: e, zIndex: 6, overflow: "visible" }}>
      {[0, 1].map((side) =>
        [0, 1, 2].map((i) => {
          const ph = (t * 1.6 + i / 3) % 1;
          const x = side ? w * 1.25 - ph * 40 : w * 0.15 + ph * 40;
          return <circle key={`${side}${i}`} cx={x} cy={w * 0.75 - ph * w * 0.6} r={20 + ph * 40} fill="#F4EEE4" opacity={(1 - ph) * 0.7} />;
        }),
      )}
    </svg>
  );
};

/** Flat White House silhouette (drawn, used when no photo / as decoration). */
const WhiteHouse: React.FC<{ x: number; y: number; w: number; opacity?: number }> = ({ x, y, w, opacity = 1 }) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 200 100" style={{ position: "absolute", left: x - w / 2, top: y - w * 0.5, opacity }}>
    <rect x={10} y={46} width={180} height={50} fill="#EEF1F7" />
    <rect x={70} y={30} width={60} height={66} fill="#F7F9FC" />
    <path d="M64,32 L100,12 L136,32 Z" fill="#E2E7F0" />
    {new Array(6).fill(0).map((_, i) => (
      <rect key={i} x={76 + i * 9.5} y={40} width={4} height={56} fill="#C9D0DE" />
    ))}
    {new Array(8).fill(0).map((_, i) => (
      <rect key={i} x={18 + i * 22 - (i > 3 ? -8 : 0) * 0} y={58} width={10} height={14} fill="#9AA6BE" opacity={i === 3 || i === 4 ? 0 : 1} />
    ))}
    <rect x={98} y={2} width={2} height={12} fill="#888" />
    <rect x={100} y={2} width={10} height={6} fill={RED} />
  </svg>
);

/** Flat Capitol (dome + wings). */
const Capitol: React.FC<{ x: number; y: number; w: number; lit?: number; color?: string }> = ({ x, y, w, lit = 0, color = "#EEF1F7" }) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 200 124" style={{ position: "absolute", left: x - w / 2, top: y - w * 0.62, overflow: "visible" }}>
    {lit > 0 && <ellipse cx={100} cy={70} rx={110} ry={60} fill={`rgba(255,220,140,${0.25 * lit})`} />}
    <rect x={0} y={92} width={200} height={32} fill={color} />
    <rect x={14} y={84} width={60} height={10} fill={color} />
    <rect x={126} y={84} width={60} height={10} fill={color} />
    <rect x={70} y={70} width={60} height={54} fill={color} />
    <path d="M64,72 L100,58 L136,72 Z" fill="#DDE3EE" />
    <rect x={78} y={44} width={44} height={16} fill={color} />
    <path d="M76,46 Q100,6 124,46 Z" fill={color} />
    <rect x={97} y={0} width={6} height={14} fill={color} />
    {new Array(9).fill(0).map((_, i) => (
      <rect key={i} x={6 + i * 22} y={98} width={5} height={24} fill="#BFC7D6" />
    ))}
    {new Array(5).fill(0).map((_, i) => (
      <rect key={i} x={80 + i * 9} y={46} width={3} height={14} fill="#BFC7D6" />
    ))}
  </svg>
);

/** Flat ballot box with a paper going in. */
const BallotBox: React.FC<{ x: number; y: number; w: number; color: string; label: string; sub?: string; at: number; lit?: number }> = ({ x, y, w, color, label, sub, at, lit = 1 }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  const paper = ramp(t, at + 0.3, at + 0.9, Easing.inOut(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w, width: w, height: w * 1.2, transform: `scale(${s})`, opacity: 0.45 + 0.55 * lit, filter: lit < 0.6 ? "grayscale(0.7)" : undefined }}>
      <svg width={w} height={w} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
        <g transform={`translate(0,${-40 + paper * 50})`} opacity={paper < 1 ? 1 : 0}>
          <rect x={34} y={0} width={32} height={40} fill="#fff" stroke="#141014" strokeWidth={2} />
          <path d="M40,14 l6,6 l12,-12" stroke={color} strokeWidth={4} fill="none" />
        </g>
        <rect x={10} y={30} width={80} height={66} rx={6} fill={color} stroke="#141014" strokeWidth={4} />
        <rect x={10} y={30} width={80} height={14} fill="rgba(255,255,255,0.25)" />
        <rect x={32} y={34} width={36} height={5} rx={2} fill="#141014" />
        <Star x={50} y={70} r={14} fill="#fff" />
      </svg>
      <div style={{ textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: w * 0.15, color: "#fff", letterSpacing: "0.06em", textShadow: "0 3px 10px #000", marginTop: 4 }}>{label}</div>
      {sub && <div style={{ textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: w * 0.12, color }}>{sub}</div>}
    </div>
  );
};

// ═══ scenes ══════════════════════════════════════════════════════════════

// 1 · newsHook: BREAKING NEWS TV, Trump happy → sad, LOST stamp
const NewsHook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const sadAt = (props.sadAt as number) ?? 1.6;
  const tv = popIn(t, 0.05, 0.4);
  const ticker = "TRUMP'S PARTY LOSES CONGRESS  •  US MIDTERMS 2026  •  DEMOCRATS WIN HOUSE & SENATE  •  ";
  const flash = t < 0.7 ? 0.5 + 0.5 * Math.sin(t * 30) : 1;
  return (
    <NewsBg tint="#2A1A3E" rays="255,190,190">
      <Sfx at={0.05} src={SFX.sting} vol={0.5} />
      <div style={{ position: "absolute", left: 70, top: 380, width: 940, height: 900, transform: `scale(${tv})`, borderRadius: 40, background: "#141A2A", border: "14px solid #2A3046", boxShadow: "0 30px 80px rgba(0,0,0,0.7)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(80% 60% at 50% 40%, #2C3E78, #0E1430)" }} />
        <WhiteHouse x={470} y={760} w={760} opacity={0.18} />
        <div style={{ position: "absolute", left: 24, top: 24, padding: "6px 18px", borderRadius: 8, background: RED, color: "#fff", fontFamily: fonts.latin, fontWeight: 900, fontSize: 30, opacity: flash }}>● LIVE</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150 }}>
          <div style={{ height: 80, background: RED, display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: fonts.latin, fontWeight: 900, fontSize: 50, color: "#fff", letterSpacing: "0.06em" }}>BREAKING NEWS</div>
          <div style={{ height: 70, background: "#F4EEE4", overflow: "hidden", whiteSpace: "nowrap", display: "flex", alignItems: "center" }}>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, color: "#141014", transform: `translateX(${-((t * 260) % 1700)}px)` }}>{ticker + ticker + ticker}</div>
          </div>
        </div>
        {/* scanlines */}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 2px, transparent 2px 6px)" }} />
      </div>
      <MoodCard x={540} y={760} w={430} h={520} moods={[{ at: 0.35, mood: "happy" }, { at: sadAt, mood: "sad" }]} />
      <PartyBadge party="R" x={880} y={520} w={130} at={0.7} />
      <StampTag at={sadAt + 0.25} text="LOST" x={300} y={1000} rot={-14} />
      <Sfx at={sadAt + 0.25} src={SFX.stamp} vol={0.5} />
      <Danish m={{ pose: "pointing", x: 800, y: 1920, h: 560, enter: "slideR", at: 0.4, flip: true }} />
    </NewsBg>
  );
};

// 2 · moodSwap: White House behind, Trump flips between moods, a label pops
const MoodSwap: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const moods = (props.moods as MoodKey[]) ?? [{ at: 0.2, mood: "sad" }, { at: 1.4, mood: "happy" }];
  const labelAt = (props.labelAt as number) ?? moods[moods.length - 1].at + 0.2;
  const wh = hasFile("usmidterm/white-house.jpg");
  return (
    <NewsBg tint="#1E3466" rays="255,230,170">
      {wh ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 640, opacity: 0.55, filter: "blur(3px)", transform: `scale(${1.05 + t * 0.02})` }}>
          <Img src={staticFile("usmidterm/white-house.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,16,36,0.2), #0A1024 96%)" }} />
        </div>
      ) : (
        <WhiteHouse x={540} y={1000} w={1000} opacity={0.3} />
      )}
      <GodRays x={540} y={600} color="255,220,140" strength={0.4 * ramp(t, labelAt, labelAt + 0.5)} count={10} />
      <MoodCard x={540} y={820} w={470} h={570} moods={moods} label={(props.label as string) ?? "STILL PRESIDENT"} labelAt={labelAt} />
      <Sfx at={labelAt} src={SFX.chime} vol={0.35} />
      <Danish m={{ pose: "explaining", x: 230, y: 1920, h: 560, enter: "slideL", at: 0.15 }} />
    </NewsBg>
  );
};

// 3 · jackHeadline: Jack's newspaper flips from "PARTY LOST!" to "STILL PRESIDENT!", ? marks pile up
const JackHeadline: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const flipAt = (props.flipAt as number) ?? dur * 0.4;
  const paper = popIn(t, 0.15, 0.4);
  const fp = ramp(t, flipAt, flipAt + 0.35);
  const back = fp > 0.5;
  const sx = Math.abs(1 - 2 * fp);
  const Q = [0.4, flipAt + 0.2, flipAt + 0.45, flipAt + 0.7, flipAt + 0.95, flipAt + 1.2];
  return (
    <NewsBg tint="#3A1A22" rays="255,170,150" stripes={false}>
      <div style={{ position: "absolute", left: 140, top: 360, width: 800, height: 600, transform: `scale(${paper}) rotate(${-3 + Math.sin(t * 2) * 1.5}deg) scaleX(${sx})`, background: CREAM, borderRadius: 10, boxShadow: "0 24px 60px rgba(0,0,0,0.6)", padding: 30, zIndex: 3 }}>
        <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 46, color: "#141014", borderBottom: "4px double #141014", textAlign: "center", paddingBottom: 6 }}>THE DAILY NEWS</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 92, color: back ? BLUE : RED, textAlign: "center", lineHeight: 1.05, marginTop: 16 }}>{back ? "STILL PRESIDENT!" : "PARTY LOST!"}</div>
        <div style={{ display: "flex", gap: 24, marginTop: 20, alignItems: "flex-start" }}>
          <div style={{ width: 250, height: 260, borderRadius: 8, overflow: "hidden", border: "4px solid #141014", flexShrink: 0 }}>
            <MoodPhoto mood={back ? "happy" : "sad"} />
          </div>
          <div style={{ flex: 1 }}>
            {new Array(7).fill(0).map((_, i) => (
              <div key={i} style={{ height: 14, background: "#B8B0A0", borderRadius: 4, marginBottom: 20, width: `${70 + ((i * 37) % 30)}%` }} />
            ))}
          </div>
        </div>
      </div>
      <Sfx at={flipAt} src={SFX.whoosh} vol={0.35} />
      {Q.map((a, i) => {
        const s = popIn(t, a);
        if (s <= 0) return null;
        const x = 200 + ((i * 173) % 680);
        const y = 1060 + ((i * 97) % 160) - i * 12;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: fonts.latin, fontWeight: 900, fontSize: 110 + (i % 3) * 30, color: [GOLD, "#FF8A7A", "#9CC2FF"][i % 3], transform: `scale(${s}) rotate(${Math.sin(t * 4 + i) * 14}deg)`, textShadow: "0 6px 0 rgba(0,0,0,0.4)", zIndex: 6 }}>
            ?
          </div>
        );
      })}
      {Q.slice(1).map((a, i) => (
        <Sfx key={i} at={a} src={SFX.pop} vol={0.25} />
      ))}
      <Jack m={{ poses: [{ at: 0, pose: "confused" }, { at: flipAt + 0.3, pose: "overwhelmed" }], x: 540, y: 1900, h: 720, enter: "rise", at: 0.05 }} />
    </NewsBg>
  );
};

// 4 · danishCall: "vaa, paranju tharaam"
const DanishCall: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <NewsBg tint="#3A2E10" rays="255,220,140">
      <GodRays x={540} y={700} color="255,210,120" strength={0.7} count={10} />
      <Capitol x={540} y={1080} w={760} lit={ramp(t, 0.3, 1)} color="#2A3456" />
      <Danish m={{ poses: [{ at: 0, pose: "hero" }, { at: 0.7, pose: "presenting" }], x: 540, y: 1880, h: 860, enter: "rise", at: 0.05 }} />
    </NewsBg>
  );
};

// 5 · capitolStage: 2.5D Capitol with parallax layers, flags, Danish pointing
const CapitolStage: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const p = Math.min(1, t / dur);
  const push = 1 + 0.08 * Easing.inOut(Easing.quad)(p);
  const photo = hasFile("usmidterm/capitol.jpg");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #F2A65A 0%, #C8607A 35%, #3A2E6A 70%, #141A3A 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push * 0.98}) translateX(${p * 20}px)` }}>
        {/* far skyline */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.5, filter: "blur(2px)" }}>
          {new Array(14).fill(0).map((_, i) => (
            <rect key={i} x={i * 80 - 20} y={1050 - ((i * 47) % 160)} width={70} height={400} fill="#3A2E5A" />
          ))}
          <rect x={520} y={780} width={40} height={420} fill="#4A3E6A" />
          <path d="M520,780 L540,730 L560,780 Z" fill="#4A3E6A" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {photo ? (
          <div style={{ position: "absolute", left: 90, top: 640, width: 900, height: 560, borderRadius: 30, overflow: "hidden", border: "8px solid #F4EEE4", boxShadow: "0 30px 70px rgba(0,0,0,0.5), 0 0 80px rgba(255,200,140,0.5)" }}>
            <Img src={staticFile("usmidterm/capitol.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : (
          <Capitol x={540} y={1260} w={900} lit={1} />
        )}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={1255} width={1080} height={700} fill="#1E2A4A" />
          <rect x={380} y={1255} width={320} height={700} fill="#2A3660" />
        </svg>
      </AbsoluteFill>
      {/* near flags (fast parallax) */}
      <AbsoluteFill style={{ transform: `translateX(${-p * 60}px) scale(${1 + 0.12 * p})` }}>
        {[90, 990].map((x, k) => (
          <svg key={k} width={260} height={700} style={{ position: "absolute", left: x - 30, top: 900 }}>
            <rect x={24} y={0} width={10} height={700} fill="#C9CED8" />
            <g transform={`translate(34,10)`}>
              {new Array(7).fill(0).map((_, i) => {
                const wv = (xx: number) => Math.sin(t * 5 + xx / 30 + k) * 8 * (xx / 180);
                const d = `M0,${i * 18} ${[45, 90, 135, 180].map((xx) => `L${xx},${i * 18 + wv(xx)}`).join(" ")} L180,${i * 18 + 18 + wv(180)} ${[135, 90, 45].map((xx) => `L${xx},${i * 18 + 18 + wv(xx)}`).join(" ")} L0,${i * 18 + 18} Z`;
                return <path key={i} d={d} fill={i % 2 ? "#F4EEE4" : RED} />;
              })}
              <rect x={0} y={0} width={76} height={72} fill={BLUE} />
            </g>
          </svg>
        ))}
      </AbsoluteFill>
      <Particles count={30} color="255,220,170" size={[1, 3]} seed="cap" speed={0.5} glow />
      <Headline at={0.5} ml="അമേരിക്ക" en="United States of America" y={420} size={110} />
      <Danish m={{ pose: "pointing", x: 830, y: 1920, h: 600, enter: "slideR", at: 0.2, flip: true }} />
    </AbsoluteFill>
  );
};

/** Hemicycle of seats; `fill(i)` returns 0..1 how far seat i has flipped to colour b. */
const Hemicycle: React.FC<{ x: number; y: number; r: number; rows: number; seats: number; a: string; b: string; fill: (i: number, n: number) => number; dot?: number }> = ({ x, y, r, rows, seats, a, b, fill, dot = 12 }) => {
  const pts: { x: number; y: number; ang: number }[] = [];
  const radii = new Array(rows).fill(0).map((_, k) => r * (0.45 + (0.55 * k) / Math.max(1, rows - 1)));
  const tot = radii.reduce((s, rr) => s + rr, 0);
  radii.forEach((rr) => {
    const n = Math.max(3, Math.round((seats * rr) / tot));
    for (let i = 0; i < n; i++) {
      const ang = Math.PI - (i / (n - 1)) * Math.PI;
      pts.push({ x: x + Math.cos(ang) * rr, y: y - Math.sin(ang) * rr, ang });
    }
  });
  pts.sort((p1, p2) => p2.ang - p1.ang);
  return (
    <>
      {pts.map((p, i) => {
        const f = fill(i, pts.length);
        const c = f > 0.5 ? b : a;
        const sc = 1 + 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, f)));
        return <circle key={i} cx={p.x} cy={p.y} r={dot * sc} fill={c} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />;
      })}
    </>
  );
};

// 6/7 · switchBoard: India = one switch lights Parliament + PM; US = two separate switches
const Switch: React.FC<{ x: number; y: number; on: number; label: string; color: string; w?: number }> = ({ x, y, on, label, color, w = 190 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.7, width: w, textAlign: "center" }}>
    <svg width={w} height={w * 1.4} viewBox="0 0 100 140">
      <rect x={10} y={4} width={80} height={132} rx={14} fill="#E8E4DA" stroke="#141014" strokeWidth={4} />
      <rect x={30} y={22} width={40} height={96} rx={10} fill="#2A2E3A" />
      <rect x={34} y={on > 0.5 ? 26 : 70} width={32} height={44} rx={8} fill={on > 0.5 ? color : "#8A8E9A"} style={{ filter: on > 0.5 ? `drop-shadow(0 0 10px ${color})` : undefined }} />
    </svg>
    <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: w * 0.16, color: "#fff", letterSpacing: "0.05em", textShadow: "0 3px 10px #000" }}>{label}</div>
  </div>
);
const Bulb: React.FC<{ x: number; y: number; on: number; color: string; children?: React.ReactNode; w: number; h: number }> = ({ x, y, on, color, children, w, h }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 30, border: `6px solid ${on > 0.5 ? color : "#4A5068"}`, boxShadow: on > 0.5 ? `0 0 ${80 * on}px ${color}` : "none", background: "#0E1428", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.25 + 0.75 * on, filter: on < 0.5 ? "grayscale(1)" : undefined }}>{children}</div>
  </div>
);
const Wire: React.FC<{ d: string; on: number; color: string }> = ({ d, on, color }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 1 }}>
    <path d={d} stroke="#3A4058" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d={d} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
  </svg>
);

const SwitchBoard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const variant = (props.variant as "india" | "us") ?? "india";
  if (variant === "india") {
    const fillAt = (props.fillAt as number) ?? 0.6;
    const flipAt = (props.flipAt as number) ?? dur * 0.45;
    const modiAt = (props.modiAt as number) ?? dur * 0.75;
    const seatsP = ramp(t, fillAt, fillAt + 1.8);
    const on = ramp(t, flipAt, flipAt + 0.15);
    const wire = ramp(t, flipAt, flipAt + 0.8);
    const pm = ramp(t, flipAt + 0.6, flipAt + 0.9);
    return (
      <NewsBg tint="#1E3A2A" rays="210,255,220" stripes={false}>
        {/* Lok Sabha */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Hemicycle x={540} y={900} r={380} rows={6} seats={180} a="#3A4258" b="#FF9933" dot={11} fill={(i, n) => (i / n < 0.58 ? Math.min(1, Math.max(0, (seatsP * 0.58 - i / n) * 12 + 1) - 0.0) * (seatsP > (i / n) / 0.58 ? 1 : 0) : 0)} />
        </svg>
        <div style={{ position: "absolute", top: 930, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 56, color: "#FFE0B0" }}>ലോക്സഭ</div>
        <div style={{ position: "absolute", top: 1000, left: 0, right: 0, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.16em", color: "#fff", opacity: 0.8 }}>LOK SABHA · {seatsP >= 1 ? "MAJORITY ✔" : `${Math.round(seatsP * 272)} SEATS`}</div>
        <Switch x={220} y={1300} on={on} label="ONE VOTE" color="#FF9933" />
        <Wire d="M300,1260 C450,1200 560,1300 700,1250" on={wire} color="#FF9933" />
        <Bulb x={800} y={1270} on={pm} color="#FF9933" w={280} h={330}>
          {hasFile("usmidterm/modi.jpg") ? (
            <Img src={staticFile("usmidterm/modi.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFE0B0", fontFamily: fonts.latin, fontWeight: 800, fontSize: 40 }}>MODI</div>
          )}
        </Bulb>
        <div style={{ position: "absolute", left: 660, top: 1460, width: 280, textAlign: "center", transform: `scale(${popIn(t, modiAt)})`, fontFamily: fonts.latin, fontWeight: 900, fontSize: 38, color: "#141014" }}>
          <span style={{ background: "#FF9933", padding: "6px 18px", borderRadius: 12 }}>PRIME MINISTER</span>
        </div>
        <Sfx at={flipAt} src={SFX.tick} vol={0.6} />
        <Sfx at={modiAt} src={SFX.chime} vol={0.35} />
        <Danish m={{ pose: "explaining", x: 300, y: 1920, h: 430, enter: "slideL", at: 0.3 }} />
      </NewsBg>
    );
  }
  // us: two switches, two lights
  const aAt = (props.aAt as number) ?? dur * 0.3;
  const bAt = (props.bAt as number) ?? dur * 0.55;
  const twoAt = (props.twoAt as number) ?? dur * 0.78;
  const a = ramp(t, aAt, aAt + 0.15);
  const b = ramp(t, bAt, bAt + 0.15);
  return (
    <NewsBg tint="#1A2A52">
      <Bulb x={290} y={720} on={a} color={GOLD} w={380} h={420}>
        <MoodPhoto mood="happy" />
      </Bulb>
      <Bulb x={790} y={720} on={b} color="#6FA8FF" w={380} h={420}>
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg,#22305E,#0E1430)" }}>
          <Capitol x={190} y={330} w={330} lit={b} />
        </div>
      </Bulb>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "space-around", fontFamily: fonts.latin, fontWeight: 900, fontSize: 44, color: "#fff" }}>
        <span style={{ color: GOLD }}>PRESIDENT</span>
        <span style={{ color: "#9CC2FF" }}>CONGRESS</span>
      </div>
      <Wire d="M290,1180 L290,960" on={ramp(t, aAt, aAt + 0.5)} color={GOLD} />
      <Wire d="M790,1180 L790,960" on={ramp(t, bAt, bAt + 0.5)} color="#6FA8FF" />
      <Switch x={290} y={1300} on={a} label="VOTE 1" color={GOLD} />
      <Switch x={790} y={1300} on={b} label="VOTE 2" color="#6FA8FF" />
      {/* split line */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={540} y1={470} x2={540} y2={1500} stroke="#fff" strokeWidth={6} strokeDasharray="18 16" opacity={0.5 * ramp(t, 0.2, 0.6)} />
      </svg>
      <StampTag at={twoAt} text="2 ELECTIONS" x={540} y={1560} color={GOLD} rot={-6} size={64} />
      <Sfx at={aAt} src={SFX.tick} vol={0.6} />
      <Sfx at={bAt} src={SFX.tick} vol={0.6} />
      <Sfx at={twoAt} src={SFX.stamp} vol={0.5} />
      <Danish m={{ pose: "presenting", x: 900, y: 1930, h: 380, enter: "slideR", at: 0.3, flip: true }} />
    </NewsBg>
  );
};

// 8/9 · halfTime: President's 4-year lap vs the House's 2-year laps; 2026 = HALF TIME = MIDTERM
const HalfTime: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const variant = (props.variant as "tracks" | "midterm") ?? "tracks";
  const X0 = 140;
  const X1 = 940;
  const yr = (y: number) => X0 + ((y - 2024) / 4) * (X1 - X0);
  const presAt = (props.presAt as number) ?? 0.6;
  const houseAt = (props.houseAt as number) ?? dur * 0.5;
  const pres = variant === "midterm" ? 0.5 : ramp(t, presAt, presAt + 1.6, Easing.inOut(Easing.quad));
  const house = variant === "midterm" ? 1 : ramp(t, houseAt, houseAt + 1.8, Easing.inOut(Easing.quad));
  const houseX = house < 0.5 ? yr(2024 + house * 4) : yr(2026 + (house - 0.5) * 4);
  const Track: React.FC<{ y: number; color: string; title: string; sub: string; vis: number }> = ({ y, color, title, sub, vis }) => (
    <div style={{ opacity: vis, transform: `translateY(${(1 - vis) * 40}px)` }}>
      <div style={{ position: "absolute", left: X0 - 40, top: y - 190, fontFamily: fonts.latin, fontWeight: 900, fontSize: 52, color }}>{title}</div>
      <div style={{ position: "absolute", left: X0 - 40, top: y - 128, fontFamily: fonts.ml, fontWeight: 800, fontSize: 38, color: "#E8E2D6" }}>{sub}</div>
      <div style={{ position: "absolute", left: X0 - 40, top: y - 14, width: X1 - X0 + 80, height: 28, borderRadius: 14, background: "#2A3150", border: "3px solid #4A5274" }} />
    </div>
  );
  const midterm = variant === "midterm";
  const whistleAt = (props.whistleAt as number) ?? 0.5;
  const board = midterm ? popIn(t, whistleAt + 0.15, 0.5) : 0;
  return (
    <NewsBg tint="#16304A" rays="200,230,255">
      <Track y={700} color={GOLD} title="PRESIDENT" sub="4 വർഷം · 4 years" vis={midterm ? 1 : ramp(t, presAt - 0.3, presAt + 0.1)} />
      <Track y={1040} color="#9CC2FF" title="HOUSE" sub="2 വർഷം · 2 years" vis={midterm ? 1 : ramp(t, houseAt - 0.4, houseAt)} />
      {/* year markers */}
      {[2024, 2026, 2028].map((y) => {
        const hot = (midterm && y === 2026) || (!midterm && y === 2026 && house > 0.5);
        const g = hot ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
        return (
          <div key={y} style={{ position: "absolute", left: yr(y) - 90, top: 1240, width: 180, textAlign: "center" }}>
            <div style={{ width: 6, height: 700, background: hot ? GOLD : "#4A5274", margin: "-700px auto 0", opacity: 0.6 }} />
            <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: hot ? 64 : 54, color: hot ? GOLD : "#E8E2D6", textShadow: hot ? `0 0 ${30 * g}px ${GOLD}` : "0 3px 8px #000" }}>{y}</div>
          </div>
        );
      })}
      {/* president runner: one lap (2024 → 2028) */}
      <div style={{ position: "absolute", left: yr(2024) + pres * (X1 - X0) - 45, top: 700 - 45, width: 90, height: 90, borderRadius: 45, background: GOLD, border: "5px solid #141014", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>
        <span style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 48 }}>P</span>
      </div>
      {!midterm && pres > 0 && <div style={{ position: "absolute", left: yr(2024), top: 698 - 4, width: pres * (X1 - X0), height: 8, background: GOLD, borderRadius: 4, opacity: 0.8 }} />}
      {/* house runner: laps every 2 years, a ballot at each election */}
      <div style={{ position: "absolute", left: houseX - 45, top: 1040 - 45, opacity: midterm ? 1 : ramp(t, houseAt - 0.4, houseAt), width: 90, height: 90, borderRadius: 45, background: "#9CC2FF", border: "5px solid #141014", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>
        <span style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 48 }}>H</span>
      </div>
      {!midterm &&
        [0.5, 1].map((m, i) =>
          house >= m ? (
            <div key={i} style={{ position: "absolute", left: yr(2026 + i * 2) - 40, top: 900, transform: `scale(${popIn(t, houseAt + m * 1.8)})` }}>
              <svg width={80} height={80} viewBox="0 0 100 100">
                <rect x={15} y={35} width={70} height={55} rx={6} fill={BLUE} stroke="#141014" strokeWidth={4} />
                <rect x={35} y={10} width={30} height={36} fill="#fff" stroke="#141014" strokeWidth={3} />
              </svg>
            </div>
          ) : null,
        )}
      {!midterm && pres >= 1 && (
        <Bracket x1={yr(2024)} x2={yr(2028)} y={740} text="4 YEARS" color={GOLD} s={popIn(t, presAt + 1.6)} />
      )}
      {!midterm &&
        [0.5, 1].map((m, i) =>
          house >= m ? <Bracket key={i} x1={yr(2024 + i * 2) + 8} x2={yr(2026 + i * 2) - 8} y={1100} text="2 YRS" color="#9CC2FF" s={popIn(t, houseAt + m * 1.8)} /> : null,
        )}
      {!midterm && <Sfx at={houseAt + 0.9} src={SFX.pop} vol={0.4} />}
      {!midterm && <Sfx at={houseAt + 1.8} src={SFX.pop} vol={0.4} />}
      {midterm && (
        <>
          <Sfx at={whistleAt} src={SFX.whistle} vol={0.4} />
          <div style={{ position: "absolute", left: 120, top: 1340, width: 840, height: 330, transform: `scale(${board}) rotate(${(1 - board) * 6}deg)`, borderRadius: 30, background: "#0E1220", border: `8px solid ${GOLD}`, boxShadow: `0 0 70px rgba(255,210,74,0.5)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 8 }}>
            <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 52, color: "#FF9A4A", letterSpacing: "0.2em" }}>HALF TIME · 2026</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 96, color: GOLD, textShadow: `0 0 30px ${GOLD}` }}>MIDTERM</div>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 52, color: "#fff" }}>മിഡ്‌ടേം ഇലക്ഷൻ</div>
          </div>
        </>
      )}
      {!midterm && <Danish m={{ poses: [{ at: 0, pose: "explaining" }, { at: houseAt, pose: "pointing" }], x: 870, y: 1940, h: 520, enter: "slideR", at: 0.15, flip: true }} />}
      {midterm && <Danish m={{ pose: "celebrating", x: 180, y: 1960, h: 420, enter: "slideL", at: 0.3 }} />}
    </NewsBg>
  );
};

/** Curly-ish bracket over/under a span with a label. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; text: string; color: string; s: number; up?: boolean }> = ({ x1, x2, y, text, color, s, up }) => {
  if (s <= 0) return null;
  const d = up ? -1 : 1;
  const m = (x1 + x2) / 2;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: `${m}px ${y}px`, opacity: Math.min(1, s * 1.5), zIndex: 2 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${x1},${y} q0,${18 * d} 20,${18 * d} L${m - 20},${y + 18 * d} q20,0 20,${18 * d} q0,${-18 * d} 20,${-18 * d} L${x2 - 20},${y + 18 * d} q20,0 20,${-18 * d}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: m - 150, width: 300, top: up ? y - 100 : y + 40, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 48, color, textShadow: "0 3px 10px #000" }}>{text}</div>
    </div>
  );
};

// 10 · seatFlip: House + Senate hemicycles flip red → blue in a domino wave; gavel; Trump goes sad
const SeatFlip: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const demAt = (props.demAt as number) ?? 1.5;
  const flipAt = (props.flipAt as number) ?? dur * 0.6;
  const len = 1.6;
  const wave = (i: number, n: number, share: number) => {
    // seats left of `share` flip, as a wave sweeping left → right
    if (i / n > share) return 0;
    return Math.min(1, Math.max(0, ((t - flipAt) / len - i / n / share) * 6 + 0.5));
  };
  const done = t > flipAt + len;
  const g = done ? 0.6 + 0.4 * Math.sin(t * 5) : 0;
  const Label: React.FC<{ y: number; ml: string; en: string }> = ({ y, ml, en }) => (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 44, color: "#fff", letterSpacing: "0.1em" }}>{en}</div>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 32, color: "#C8D4F0" }}>{ml}</div>
      {done && <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 36, color: "#9CC2FF", textShadow: `0 0 ${24 * g}px ${BLUE}`, transform: `scale(${popIn(t, flipAt + len)})` }}>DEM MAJORITY ✔</div>}
    </div>
  );
  return (
    <NewsBg tint="#1A2452">
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Hemicycle x={540} y={800} r={360} rows={7} seats={200} a={RED} b={BLUE} dot={10} fill={(i, n) => wave(i, n, 0.58)} />
        <Hemicycle x={540} y={1300} r={260} rows={4} seats={100} a={RED} b={BLUE} dot={12} fill={(i, n) => wave(i, n, 0.54)} />
      </svg>
      <Label y={820} en="HOUSE" ml="ഹൗസ് ഓഫ് റെപ്രസെന്റേറ്റീവ്സ്" />
      <Label y={1320} en="SENATE" ml="സെനറ്റ്" />
      <PartyBadge party="D" x={160} y={450} w={150} at={demAt} />
      <MoodCard x={900} y={470} w={200} h={240} moods={[{ at: 0.3, mood: "happy" }, { at: flipAt + len * 0.6, mood: "sad" }]} rot={5} />
      <Sfx at={flipAt} src={SFX.whoosh} vol={0.3} />
      <Sfx at={flipAt + len} src={SFX.gavel} vol={0.55} />
      <Danish m={{ poses: [{ at: 0, pose: "pointing" }, { at: flipAt + len, pose: "celebrating" }], x: 200, y: 1940, h: 440, enter: "slideL", at: 0.2 }} />
    </NewsBg>
  );
};

// 11 · driverSeat: Trump still drives (PRESIDENT ✔), Congress holds the gate (LAWS) and the fuel (BUDGET)
const DriverSeat: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const presAt = (props.presAt as number) ?? 0.8;
  const lostAt = (props.lostAt as number) ?? dur * 0.5;
  const stop = ramp(t, lostAt, lostAt + 0.9, Easing.out(Easing.cubic));
  const speed = 1 - stop;
  // road offset integrates speed
  const roadX = t < lostAt ? t * 700 : lostAt * 700 + (t - lostAt) * 700 * (1 - stop * 0.5) - 0;
  const gate = ramp(t, lostAt, lostAt + 0.4, Easing.out(Easing.bounce));
  const fuel = ramp(t, lostAt + 0.3, lostAt + 1.2);
  const bounce = Math.abs(Math.sin(t * 14)) * 6 * speed;
  return (
    <NewsBg tint="#1E2E4A" stripes={false}>
      {/* road */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1150} width={1080} height={300} fill="#2A2E38" />
        <rect x={0} y={1140} width={1080} height={14} fill="#5A6070" />
        {new Array(10).fill(0).map((_, i) => (
          <rect key={i} x={((i * 220 - roadX) % 2200 + 2200) % 2200 - 200} y={1290} width={120} height={14} fill="#F4EEE4" opacity={0.8} />
        ))}
        {/* gate: CONGRESS */}
        <rect x={900} y={880} width={22} height={300} fill="#C9CED8" />
        <g transform={`rotate(${-80 + 80 * gate} 911 900)`}>
          <rect x={560} y={885} width={360} height={36} rx={8} fill={BLUE} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={590 + i * 80} y={885} width={36} height={36} fill="#fff" />
          ))}
        </g>
      </svg>
      {gate > 0 && <div style={{ position: "absolute", left: 600, top: 740, width: 340, textAlign: "center", opacity: gate, fontFamily: fonts.latin, fontWeight: 900, fontSize: 40, color: "#9CC2FF", textShadow: "0 3px 10px #000" }}>LAWS ✖ · CONGRESS</div>}
      {/* car */}
      <div style={{ position: "absolute", left: 120 + stop * 120, top: 880 - bounce, width: 520, height: 300, zIndex: 4 }}>
        <svg width={520} height={300} viewBox="0 0 520 300">
          <path d="M30,200 L60,130 Q80,90 140,90 L330,90 Q380,90 410,130 L480,150 Q510,160 510,200 L510,230 L30,230 Z" fill={RED} stroke="#141014" strokeWidth={6} />
          <path d="M150,105 L320,105 Q350,105 370,140 L150,140 Z" fill="#9CC8F0" stroke="#141014" strokeWidth={4} opacity={0.6} />
          {[130, 410].map((x) => (
            <g key={x} transform={`translate(${x},235) rotate(${t * 900 * (1 - stop * 0.8)})`}>
              <circle r={48} fill="#141014" />
              <circle r={22} fill="#C9CED8" />
              <rect x={-4} y={-22} width={8} height={44} fill="#141014" />
            </g>
          ))}
        </svg>
        <div style={{ position: "absolute", left: 160, top: -120, width: 210, height: 210, zIndex: 6 }}>
          <MoodCard x={105} y={105} w={210} h={210} moods={[{ at: 0.2, mood: "happy" }, { at: lostAt + 0.5, mood: "sad" }]} round sfx />
        </div>
      </div>
      {t >= presAt && (
        <div style={{ position: "absolute", left: 130, top: 560, transform: `scale(${popIn(t, presAt)})`, padding: "10px 26px", borderRadius: 14, background: GOLD, fontFamily: fonts.latin, fontWeight: 900, fontSize: 44, color: "#141014", boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>STEERING: PRESIDENT ✔</div>
      )}
      {/* fuel gauge: BUDGET */}
      {t >= lostAt && (
        <div style={{ position: "absolute", left: 640, top: 1440, width: 340, height: 220, transform: `scale(${popIn(t, lostAt + 0.2)})` }}>
          <svg width={340} height={220} viewBox="0 0 340 220">
            <path d="M40,190 A130,130 0 0 1 300,190" stroke="#2A3150" strokeWidth={28} fill="none" />
            <path d="M40,190 A130,130 0 0 1 120,80" stroke={RED} strokeWidth={28} fill="none" />
            <g transform={`rotate(${60 - 120 * fuel} 170 190)`}>
              <rect x={166} y={70} width={8} height={120} fill="#fff" />
            </g>
            <circle cx={170} cy={190} r={16} fill="#fff" />
            <text x={40} y={215} fill="#fff" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={26}>E</text>
            <text x={290} y={215} fill="#fff" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={26}>F</text>
          </svg>
          <div style={{ textAlign: "center", marginTop: -8, fontFamily: fonts.latin, fontWeight: 900, fontSize: 36, color: "#9CC2FF" }}>BUDGET ✖</div>
        </div>
      )}
      <Sfx at={lostAt} src={SFX.gavel} vol={0.45} />
      <Danish m={{ poses: [{ at: 0, pose: "explaining" }, { at: lostAt, pose: "thinking" }], x: 240, y: 1940, h: 460, enter: "slideL", at: 0.2 }} />
    </NewsBg>
  );
};

// 12 · paperBills: bills fly from the White House as paper planes, stamped BLOCKED; spending tap shuts
const PaperBills: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const planes = ((props.planes as { at: number; text: string }[]) ?? [
    { at: 0.5, text: "NEW LAW" },
    { at: 1.4, text: "BILL" },
    { at: 2.5, text: "BUDGET" },
  ]).slice(0, 4);
  const angryAt = (props.angryAt as number) ?? dur * 0.6;
  const tapAt = (props.tapAt as number) ?? dur * 0.5;
  const tap = ramp(t, tapAt, tapAt + 0.6);
  return (
    <NewsBg tint="#2A1E3A" rays="255,200,200">
      <WhiteHouse x={230} y={1320} w={380} />
      <Capitol x={850} y={1320} w={380} color="#C8D4F0" />
      <div style={{ position: "absolute", left: 690, top: 1340, width: 320, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 32, color: "#9CC2FF" }}>CONGRESS</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 6 }}>
        {planes.map((p, i) => {
          const fly = ramp(t, p.at, p.at + 0.8, Easing.out(Easing.quad));
          if (fly <= 0) return null;
          const hit = t > p.at + 0.8;
          const fall = hit ? Math.min(1, (t - p.at - 0.8) / 0.9) : 0;
          const x = 260 + fly * 440;
          const y = 1100 - i * 110 - Math.sin(fly * Math.PI) * 160 + fall * fall * 700;
          const r = -10 + fall * 140;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${r})`} opacity={1 - fall * 0.7}>
              <path d="M-80,0 L80,-20 L-30,30 Z" fill="#F4EEE4" stroke="#141014" strokeWidth={4} />
              <path d="M-30,30 L-10,4 L80,-20" fill="#D8D2C4" stroke="#141014" strokeWidth={3} />
              <text x={-50} y={-14} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={26} fill="#141014">
                {p.text}
              </text>
            </g>
          );
        })}
      </svg>
      {planes.map((p, i) => (
        <React.Fragment key={i}>
          <StampTag at={p.at + 0.8} text="BLOCKED" x={700} y={1060 - i * 110 - 40} rot={-12 + i * 8} size={52} />
          <Sfx at={p.at} src={SFX.whoosh} vol={0.25} />
          <Sfx at={p.at + 0.8} src={SFX.stamp} vol={0.45} />
        </React.Fragment>
      ))}
      {/* spending tap */}
      <div style={{ position: "absolute", left: 90, top: 470, width: 330, height: 330 }}>
        <svg width={330} height={330} viewBox="0 0 330 330">
          <rect x={0} y={60} width={180} height={50} fill="#9AA6BE" stroke="#141014" strokeWidth={4} />
          <rect x={150} y={60} width={50} height={110} fill="#9AA6BE" stroke="#141014" strokeWidth={4} />
          <g transform={`rotate(${tap * 90} 100 40)`}>
            <rect x={60} y={30} width={80} height={20} rx={8} fill={RED} stroke="#141014" strokeWidth={4} />
          </g>
          <rect x={92} y={40} width={16} height={24} fill="#141014" />
          {new Array(5).fill(0).map((_, i) => {
            const y = 175 + ((t * 300 + i * 40) % 150);
            const show = tap < 0.9 || y > 175 + tap * 150;
            return show && tap < 1 ? <ellipse key={i} cx={175} cy={y} rx={9 * (1 - tap)} ry={14 * (1 - tap)} fill={GOLD} /> : null;
          })}
          <text x={175} y={300} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={30} fill="#fff">SPENDING</text>
        </svg>
      </div>
      {tap > 0.9 && <StampTag at={tapAt + 0.6} text="✖" x={330} y={720} size={60} rot={0} />}
      <MoodCard x={830} y={600} w={240} h={290} moods={[{ at: 0.2, mood: "sad" }, { at: angryAt, mood: "angry" }]} rot={4} />
      <Danish m={{ pose: "explaining", x: 540, y: 1960, h: 380, enter: "rise", at: 0.2 }} />
    </NewsBg>
  );
};

// 13 · lockedChair: Jack tries to push the President's chair, a padlock clicks "LOCKED TILL 2028", year flips to 2028
const LockedChair: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const pushAt = (props.pushAt as number) ?? 0.6;
  const lockAt = (props.lockAt as number) ?? dur * 0.4;
  const yearAt = (props.yearAt as number) ?? dur * 0.7;
  const pushing = t > pushAt && t < lockAt + 0.6;
  const shake = pushing ? Math.sin(t * 50) * 6 : 0;
  const lock = ramp(t, lockAt, lockAt + 0.35, Easing.out(Easing.bounce));
  const years = [2026, 2027, 2028];
  const yk = t < yearAt ? 0 : Math.min(2, Math.floor((t - yearAt) / 0.35) + 1);
  const yflip = t < yearAt ? 1 : Math.min(1, ((t - yearAt) % 0.35) / 0.15);
  const glow = yk === 2 ? 0.6 + 0.4 * Math.sin(t * 5) : 0;
  return (
    <NewsBg tint="#2A2410" rays="255,220,140">
      {/* chair */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <rect x={380} y={560} width={330} height={520} rx={60} fill="#5A1E22" stroke="#141014" strokeWidth={8} />
        <rect x={410} y={590} width={270} height={460} rx={44} fill="#7A2A2E" />
        <rect x={330} y={1020} width={430} height={110} rx={30} fill="#5A1E22" stroke="#141014" strokeWidth={8} />
        <rect x={360} y={1130} width={30} height={170} fill="#3A1414" />
        <rect x={700} y={1130} width={30} height={170} fill="#3A1414" />
        <Star x={545} y={640} r={30} fill={GOLD} />
      </svg>
      <div style={{ transform: `translateX(${shake}px)` }}>
        <MoodCard x={545} y={830} w={260} h={300} moods={[{ at: 0.15, mood: "sad" }, { at: lockAt + 0.3, mood: "happy" }]} label="PRESIDENT" labelAt={0.3} />
      </div>
      {/* padlock */}
      {t >= lockAt && (
        <div style={{ position: "absolute", left: 470, top: 1080 - (1 - lock) * 300, width: 150, zIndex: 9 }}>
          <svg width={150} height={170} viewBox="0 0 100 114">
            <path d="M25,50 L25,32 Q25,8 50,8 Q75,8 75,32 L75,50" stroke="#C9CED8" strokeWidth={10} fill="none" />
            <rect x={12} y={48} width={76} height={60} rx={10} fill={GOLD} stroke="#141014" strokeWidth={4} />
            <circle cx={50} cy={72} r={8} fill="#141014" />
            <rect x={47} y={74} width={6} height={18} fill="#141014" />
          </svg>
        </div>
      )}
      <StampTag at={lockAt + 0.35} text="LOCKED TILL 2028" x={600} y={1400} color={GOLD} rot={-4} size={58} />
      <Sfx at={lockAt + 0.3} src={SFX.lock} vol={0.6} />
      {/* year flip */}
      <div style={{ position: "absolute", left: 340, top: 1500, width: 400, height: 200, borderRadius: 26, background: "#F7F2E6", border: "6px solid #141014", overflow: "hidden", boxShadow: `0 12px 0 rgba(0,0,0,0.35), 0 0 ${80 * glow}px ${GOLD}`, opacity: ramp(t, yearAt - 0.4, yearAt), transform: `scale(${0.8 + 0.2 * ramp(t, yearAt - 0.4, yearAt)})` }}>
        <div style={{ height: 50, background: RED, color: "#fff", fontFamily: fonts.latin, fontWeight: 900, fontSize: 30, textAlign: "center", lineHeight: "50px", letterSpacing: "0.1em" }}>NEXT ELECTION</div>
        <div style={{ height: 150, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 110, lineHeight: "150px", color: yk === 2 ? RED : "#141014", transform: `perspective(600px) rotateX(${(1 - yflip) * -70}deg)`, transformOrigin: "50% 0%" }}>{years[yk]}</div>
      </div>
      {[1, 2].map((k) => (
        <Sfx key={k} at={yearAt + (k - 1) * 0.35} src={SFX.tick} vol={0.6} />
      ))}
      <Sfx at={yearAt + 0.75} src={SFX.chime} vol={0.35} />
      <Jack m={{ poses: [{ at: 0, pose: "overconfident" }, { at: lockAt + 0.4, pose: "shrug" }], x: 170, y: 1330, h: 470, enter: "slideL", at: 0.05 }} />
      <Danish m={{ poses: [{ at: 0, pose: "explaining" }, { at: yearAt, pose: "pointing" }], x: 900, y: 1940, h: 480, enter: "slideR", at: 0.25, flip: true }} />
    </NewsBg>
  );
};

// 14 · recapBallots: two ballots slam down, "2 ELECTIONS" stamp
const RecapBallots: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const aAt = (props.aAt as number) ?? 0.5;
  const bAt = (props.bAt as number) ?? dur * 0.45;
  const sAt = (props.stampAt as number) ?? dur * 0.75;
  return (
    <NewsBg tint="#1A2A52">
      <BallotBox x={290} y={1000} w={380} color={GOLD} label="PRESIDENT" sub="4 വർഷം" at={aAt} />
      <BallotBox x={790} y={1000} w={380} color={BLUE} label="CONGRESS" sub="2 വർഷം" at={bAt} />
      <div style={{ position: "absolute", fontFamily: fonts.latin, fontWeight: 900, fontSize: 70, color: GOLD, opacity: ramp(t, bAt + 0.3, bAt + 0.6), left: 488, top: 760 }}>VS</div>
      <StampTag at={sAt} text="2 ELECTIONS" x={540} y={1350} color={RED} rot={-8} size={84} />
      <Sfx at={aAt} src={SFX.stamp} vol={0.4} />
      <Sfx at={bAt} src={SFX.stamp} vol={0.4} />
      <Sfx at={sAt} src={SFX.stamp} vol={0.55} />
      <Danish m={{ pose: "confident", x: 540, y: 1960, h: 440, enter: "rise", at: 0.2 }} />
    </NewsBg>
  );
};

// 15 · featureCard: "the biggest feature of American politics"
const FeatureCard: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const s = popIn(t, 0.3, 0.5);
  const glow = 0.6 + 0.3 * Math.sin(t * 3);
  return (
    <NewsBg tint="#2A2A5A" rays="255,220,140">
      <GodRays x={540} y={760} color="255,220,140" strength={0.7 * s} count={12} />
      <div style={{ position: "absolute", left: 90, top: 470, width: 900, height: 620, transform: `scale(${s})`, borderRadius: 44, background: "linear-gradient(180deg,#22306A,#0E1230)", border: `8px solid ${GOLD}`, boxShadow: `0 0 ${90 * glow}px rgba(255,210,74,0.5)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 30, marginBottom: 20 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} width={70} height={70} style={{ transform: `scale(${popIn(t, 0.6 + i * 0.12)})` }}>
              <Star x={35} y={35} r={32} fill={GOLD} />
            </svg>
          ))}
        </div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 84, color: "#FFF6DA", textAlign: "center", lineHeight: 1.2 }}>{(props.ml as string) ?? "ഏറ്റവും വലിയ പ്രത്യേകത"}</div>
        <div style={{ marginTop: 14, fontFamily: fonts.latin, fontWeight: 900, fontSize: 38, letterSpacing: "0.16em", color: GOLD }}>{(props.en as string) ?? "THE BIG FEATURE"}</div>
      </div>
      <Sfx at={0.6} src={SFX.chime} vol={0.35} />
      <Danish m={{ pose: "celebrating", x: 540, y: 1940, h: 640, enter: "rise", at: 0.15 }} />
    </NewsBg>
  );
};

export const US_SCENES = {
  newsHook: NewsHook,
  moodSwap: MoodSwap,
  jackHeadline: JackHeadline,
  danishCall: DanishCall,
  capitolStage: CapitolStage,
  switchBoard: SwitchBoard,
  halfTime: HalfTime,
  seatFlip: SeatFlip,
  driverSeat: DriverSeat,
  paperBills: PaperBills,
  lockedChair: LockedChair,
  recapBallots: RecapBallots,
  featureCard: FeatureCard,
} as const;
