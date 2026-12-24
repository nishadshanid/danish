import React from "react";
import { AbsoluteFill, Easing, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { FloatingLetters } from "../../components/FloatingLetters";
import { fonts } from "../../theme";
import { lerpCam, NeonMap } from "../../world/NeonMap";
import { Plate, Scroll } from "../../world/Props";
import { CinemaHall, FootballGround, OrbitCards, Planets, Plane, Stage, StudyRoom, TopicGlyph, type TopicIcon } from "../../world/Props2";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* "Jack vs Danish" — the channel intro with the user's own characters (2D + 2.5D only). */

const JACK_RED = "rgba(230,70,60,0.75)";
const DANISH_GOLD = "rgba(255,190,40,0.8)";

/** Dark charcoal stage with a coloured spotlight, floor glow, rays and dust (2.5D feel). */
const SpotStage: React.FC<{ tint: string; rays?: string; children?: React.ReactNode }> = ({ tint, rays = "255,220,160", children }) => {
  const t = useT();
  const flick = 0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 2.3);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 40%, #2A2228 0%, #121014 60%, #08070A 100%)" }}>
      <FloatingLetters count={16} opacity={0.35} seed={`fl-${tint}`} />
      <AbsoluteFill style={{ opacity: flick }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id={`spot-${tint}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tint} stopOpacity="0.55" />
              <stop offset="100%" stopColor={tint} stopOpacity="0.05" />
            </linearGradient>
            <radialGradient id={`floor-${tint}`}>
              <stop offset="0%" stopColor={tint} stopOpacity="0.55" />
              <stop offset="100%" stopColor={tint} stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M440,-40 L640,-40 L960,1540 L120,1540 Z" fill={`url(#spot-${tint})`} style={{ mixBlendMode: "screen" }} />
          <ellipse cx={540} cy={1500} rx={430} ry={90} fill={`url(#floor-${tint})`} />
        </svg>
      </AbsoluteFill>
      <GodRays x={540} y={-80} color={rays} strength={0.7} count={7} />
      <Particles count={40} color={rays} size={[1, 3]} seed={`dust-${tint}`} speed={0.8} />
      {children}
    </AbsoluteFill>
  );
};

const Tag: React.FC<{ at: number; text: string; color: string; y?: number }> = ({ at, text, color, y = 1600 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at * fps, fps, config: { damping: 13 } });
  if (f < at * fps) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s})`, padding: "14px 40px", borderRadius: 18, background: color, fontFamily: fonts.latin, fontWeight: 800, fontSize: 46, color: "#141014", letterSpacing: "0.02em", boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{text}</div>
    </div>
  );
};

// 1 · "This is Jack"
const JackIntro: React.FC<SceneProps> = () => (
  <SpotStage tint="#E8463C" rays="255,140,120">
    <Mascot who="jack" x={540} y={1480} h={760} enter="drop" enterAt={0.15} glow={JACK_RED} poses={[{ at: 0, pose: "neutral" }, { at: 1.5, pose: "shrug" }]} />
    <Tag at={1.0} text="Jack of all trades" color="#E8463C" />
  </SpotStage>
);

// 1b · "Jack of all trades, master of none — heard it?"
const JackSaying: React.FC<SceneProps> = () => {
  const t = useT();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = ["Jack", "of", "all", "trades,"];
  const slam = spring({ frame: f - 1.25 * fps, fps, config: { damping: 9, stiffness: 240 } });
  const shake = t > 1.25 && t < 1.5 ? Math.sin(t * 90) * 10 * (1.5 - t) * 4 : 0;
  const ask = spring({ frame: f - 2.0 * fps, fps, config: { damping: 12 } });
  return (
    <SpotStage tint="#E8463C" rays="255,140,120">
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", transform: `translateX(${shake}px)` }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 104, lineHeight: 1.05, color: "#F4EEE4", textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>
          {words.map((w, k) => {
            const s = spring({ frame: f - (0.35 + k * 0.17) * fps, fps, config: { damping: 12, stiffness: 220 } });
            return (
              <span key={k} style={{ display: "inline-block", margin: "0 14px", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px)` }}>
                {w}
              </span>
            );
          })}
        </div>
        <div style={{ display: "inline-block", marginTop: 26, opacity: Math.min(1, slam * 1.6), transform: `scale(${2.2 - 1.2 * slam}) rotate(-4deg)` }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 92, color: "#FF5A5F", padding: "6px 34px", border: "8px solid #FF5A5F", borderRadius: 20, textShadow: "0 0 24px rgba(255,90,95,0.6)", boxShadow: "0 0 30px rgba(255,90,95,0.35)" }}>
            master of none
          </div>
        </div>
        <div style={{ marginTop: 40, fontFamily: fonts.ml, fontWeight: 800, fontSize: 58, color: "#FFD0C8", opacity: ask, transform: `scale(${0.8 + 0.2 * ask})` }}>എന്ന് കേട്ടിട്ടില്ലേ?</div>
      </div>
      <Mascot who="jack" x={540} y={1700} h={660} enter="rise" enterAt={0.1} glow={JACK_RED} poses={[{ at: 0, pose: "overconfident" }, { at: 1.3, pose: "shrug" }]} />
    </SpotStage>
  );
};

// 7 · "every day, a new topic": a desk calendar flips through topics while Danish points at it
const DAY_ICONS: { icon: TopicIcon; color: string }[] = [
  { icon: "ball", color: "#E85D5D" },
  { icon: "guitar", color: "#7CD3F2" },
  { icon: "film", color: "#F0CB74" },
  { icon: "scroll", color: "#D9A066" },
  { icon: "planet", color: "#9C8CF0" },
  { icon: "plate", color: "#7CF29B" },
  { icon: "book", color: "#FF8FA3" },
];
const DailyTopics: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 0.15 * fps, fps, config: { damping: 12 } });
  // flips speed up, then settle on a "?" — tomorrow's topic
  const flipEvery = 0.42;
  const flips = Math.max(0, Math.floor((t - 0.5) / flipEvery));
  const nFlips = Math.max(1, Math.floor((dur - 1.4) / flipEvery));
  const settled = flips >= nFlips;
  const k = Math.min(flips, nFlips);
  const local = (t - 0.5 - k * flipEvery) / 0.16;
  const flipP = settled ? 1 : Math.min(1, Math.max(0, local));
  const cur = DAY_ICONS[k % DAY_ICONS.length];
  const cx = 600;
  const cy = 860;
  return (
    <SpotStage tint="#FFBE28" rays="255,220,140">
      <div style={{ position: "absolute", left: cx - 240, top: cy - 290, width: 480, height: 560, transform: `scale(${pop}) rotate(${(1 - pop) * 8}deg)` }}>
        {/* rings */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "#FFF6E2", border: "6px solid #141014", boxShadow: "0 18px 0 rgba(0,0,0,0.35), 0 0 60px rgba(255,190,40,0.35)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 130, borderRadius: "30px 30px 0 0", background: "#E8463C", borderBottom: "6px solid #141014", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 56, color: "#FFF6E2", letterSpacing: "0.08em" }}>
          {settled ? "TOMORROW" : `DAY ${k + 1}`}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 136, bottom: 0, perspective: 900 }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${(1 - flipP) * -80}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {settled ? (
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 260, color: "#FFBE28", WebkitTextStroke: "8px #141014", paintOrder: "stroke fill" }}>?</div>
            ) : (
              <svg width={300} height={300} viewBox="-75 -75 150 150">
                <circle r={68} fill={cur.color} opacity={0.25} />
                <g transform="scale(1.4)">
                  <TopicGlyph icon={cur.icon} />
                </g>
              </svg>
            )}
          </div>
        </div>
        {[120, 360].map((x) => (
          <div key={x} style={{ position: "absolute", left: x - 14, top: -26, width: 28, height: 56, borderRadius: 14, background: "#2A2228", border: "5px solid #141014" }} />
        ))}
      </div>
      <Mascot who="danish" pose="pointing" x={300} y={1780} h={700} enter="slideL" enterAt={0.1} glow={DANISH_GOLD} />
    </SpotStage>
  );
};

// 8 · "the stories, curiosities and knowledge behind it": three cards pop as the words are said
interface Card {
  at: number; // fraction of the shot
  ml: string;
  en: string;
  icon: TopicIcon;
  color: string;
}
const ThreeCards: React.FC<SceneProps> = ({ dur, props }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = (props.cards as Card[]) ?? [];
  const xs = [200, 540, 880];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(80% 55% at 50% 40%, #2E2410 0%, #120E06 65%, #070502 100%)" }}>
      <FloatingLetters count={20} opacity={0.4} seed="tc" />
      <GodRays x={540} y={-80} color="255,220,140" strength={0.5} count={7} />
      <Particles count={40} color="255,210,120" size={[1, 3]} seed="tc-p" glow />
      {cards.map((c, k) => {
        const at = c.at * dur;
        const s = spring({ frame: f - at * fps, fps, config: { damping: 10, stiffness: 180 } });
        if (f < at * fps) return null;
        const bob = Math.sin((f / fps) * 2.2 + k) * 8;
        return (
          <div key={k} style={{ position: "absolute", left: xs[k % 3] - 160, top: 520 + bob + (k === 1 ? -40 : 0), width: 320, height: 420, transform: `scale(${s}) rotate(${(k - 1) * 5 * s}deg)`, borderRadius: 30, background: "#141820", border: `6px solid ${c.color}`, boxShadow: `0 16px 0 rgba(0,0,0,0.4), 0 0 40px ${c.color}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <svg width={200} height={200} viewBox="-60 -60 120 120">
              <circle r={56} fill={c.color} opacity={0.22} />
              <g transform="scale(1.15)">
                <TopicGlyph icon={c.icon} />
              </g>
            </svg>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: c.ml.length > 6 ? 44 : 54, color: "#FFF6DA", marginTop: 10 }}>{c.ml}</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 24, letterSpacing: "0.2em", color: c.color }}>{c.en.toUpperCase()}</div>
          </div>
        );
      })}
      <Mascot who="danish" x={540} y={1800} h={720} enter="rise" enterAt={0.05} glow={DANISH_GOLD} poses={[{ at: 0, pose: "explaining" }, { at: dur * 0.6, pose: "presenting" }]} />
      <Tag at={dur * 0.62} text="Danish is here!" color="#FFBE28" y={1050} />
    </AbsoluteFill>
  );
};

// 2 · Jack's rapid mini-montage: master of none
const JACK_BEATS: { pose: AnyPose; bg: string }[] = [
  { pose: "confused", bg: "#2A1416" },
  { pose: "gaveup", bg: "#1E1218" },
  { pose: "distracted", bg: "#2A1416" },
  { pose: "sleeping", bg: "#160E12" },
];
const JackMontage: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const step = dur / JACK_BEATS.length;
  const i = Math.min(JACK_BEATS.length - 1, Math.floor(t / step));
  const flash = 1 - Math.min(1, (t - i * step) / 0.12);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 45%, ${JACK_BEATS[i].bg} 0%, #0A0708 100%)` }}>
      <FloatingLetters count={14} opacity={0.3} seed="jm" />
      <Particles count={30} color="255,120,100" size={[1, 3]} seed="jm-p" speed={1.4} />
      <Mascot key={i} who="jack" pose={JACK_BEATS[i].pose} x={540} y={1430} h={720} enter="pop" enterAt={i * step} glow={JACK_RED} bob={0.6} />
      <AbsoluteFill style={{ background: `rgba(255,90,80,${0.35 * flash})` }} />
    </AbsoluteFill>
  );
};

// 3 · "This is Danish"
const DanishIntro: React.FC<SceneProps> = () => (
  <SpotStage tint="#FFBE28" rays="255,220,140">
    <Mascot who="danish" x={540} y={1480} h={770} enter="slideR" enterAt={0.15} glow={DANISH_GOLD} poses={[{ at: 0, pose: "hero" }, { at: 1.7, pose: "confident" }]} />
    <Tag at={1.0} text="Danish of all trades" color="#FFBE28" />
  </SpotStage>
);

// 4 · Versus: master of none vs everything, in depth
const Versus: React.FC<SceneProps> = () => {
  const t = useT();
  const cut = ramp(t, 0.1, 0.45, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill style={{ background: "#0A0708" }}>
      <AbsoluteFill style={{ background: "linear-gradient(160deg, #3A1214 0%, #1A0A0C 100%)", clipPath: `polygon(0 0, ${62 * cut}% 0, ${38 * cut}% 100%, 0 100%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(200deg, #3A2A08 0%, #1A1206 100%)", clipPath: `polygon(${62 * cut}% 0, 100% 0, 100% 100%, ${38 * cut}% 100%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={670} y1={-20} x2={410} y2={1940} stroke="#FFF2C8" strokeWidth={8} strokeDasharray="2000" strokeDashoffset={2000 * (1 - cut)} style={{ filter: "drop-shadow(0 0 12px #FFD27A)" }} />
      </svg>
      <Mascot who="jack" pose="sleeping" x={380} y={1040} h={600} enter="slideL" enterAt={0.2} glow={JACK_RED} bob={0.5} />
      <Mascot who="danish" pose="learning" x={760} y={1640} h={720} enter="slideR" enterAt={0.35} glow={DANISH_GOLD} />
      <div style={{ position: "absolute", top: 1100, left: 70, fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, color: "#FF6A5A", opacity: ramp(t, 0.6, 0.9) }}>✗ Master of none</div>
      <div style={{ position: "absolute", top: 1680, right: 70, textAlign: "right", opacity: ramp(t, 0.9, 1.2) }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 54, color: "#FFD24A" }}>✓ എല്ലാം ആഴത്തിൽ</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 24, letterSpacing: "0.14em", color: "#FFE9B0" }}>EVERYTHING, IN DEPTH</div>
      </div>
    </AbsoluteFill>
  );
};

// 5 · Fast interests montage, driven by props.beats
type World = "sports" | "music" | "cinema" | "history" | "language" | "science" | "tech" | "food" | "travel" | "art";
interface Beat {
  world: World;
  pose: AnyPose;
  ml: string;
  en: string;
}

const WorldBg: React.FC<{ world: World; p: number }> = ({ world, p }) => {
  switch (world) {
    case "sports":
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(#5E9BD0, #CBEBFF 45%)" }} />
          <FootballGround ball={Math.min(1.2, p * 1.6)} kickX={300} kickY={1520} />
        </AbsoluteFill>
      );
    case "music":
      return <Stage />;
    case "cinema":
      return <CinemaHall />;
    case "history":
      return (
        <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 45%, #F2E3C2 0%, #C9A877 70%, #6E5232 100%)" }}>
          <FloatingLetters count={18} opacity={0.6} seed="hist2" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Scroll x={540} y={900} w={520} p={Math.min(1, p * 2.2)} title="1498" />
          </svg>
        </AbsoluteFill>
      );
    case "language":
      return (
        <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 40%, #2A1E3A 0%, #120C1A 100%)" }}>
          <FloatingLetters count={36} opacity={1} seed="lang2" />
          <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 230, color: "#F5C866", opacity: 0.45, transform: `scale(${0.9 + 0.1 * p})`, textShadow: "0 0 40px rgba(245,200,102,0.6)" }}>അ ആ</div>
        </AbsoluteFill>
      );
    case "science":
      return (
        <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 30%, #12204A 0%, #050A1C 100%)" }}>
          <Particles count={70} color="255,255,255" size={[1, 2.5]} seed="stars2" glow />
          <Planets />
        </AbsoluteFill>
      );
    case "tech":
      return (
        <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 40%, #0E2A3A 0%, #040C14 100%)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {new Array(14).fill(0).map((_, i) => {
              const y = 200 + i * 110;
              const L = 1200 * Math.min(1, p * 2 + (i % 3) * 0.1);
              return <path key={i} d={`M${i % 2 ? 1080 : 0},${y} h${(i % 2 ? -1 : 1) * L * 0.4} v${60} h${(i % 2 ? -1 : 1) * L * 0.5}`} stroke="#41C6E8" strokeWidth={3} fill="none" opacity={0.5} />;
            })}
          </svg>
          <Particles count={40} color="110,220,255" size={[1, 3]} seed="tech2" glow />
        </AbsoluteFill>
      );
    case "food":
      return (
        <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 45%, #6A3A1E 0%, #2A160C 100%)" }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <rect x={-20} y={1500} width={1120} height={440} fill="#5A3A26" />
            <Plate x={540} y={760} w={560} glow={0.6} />
          </svg>
        </AbsoluteFill>
      );
    case "travel": {
      const cam = lerpCam({ lon: 20, lat: 15, z: 0.9 }, { lon: 60, lat: 12, z: 1.1 }, p);
      return (
        <AbsoluteFill>
          <NeonMap cam={cam} route={{ journey: { from: "lisbon", to: "kochi", route: "cape-of-good-hope" }, progress: Math.min(1, p * 1.4), icon: "dot" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Plane x={-150 + p * 1300} y={420 - Math.sin(p * Math.PI) * 120} angle={-8} s={1.4} />
          </svg>
        </AbsoluteFill>
      );
    }
    case "art":
      return <StudyRoom paint={Math.min(1, p * 1.5)} />;
  }
};

const InterestBeats: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beats = (props.beats as Beat[]) ?? [];
  // beat start times: from the voice sync (props.beatTimes, one per spoken word) or evenly spaced
  const even = dur / Math.max(1, beats.length);
  const times = Array.isArray(props.beatTimes) && (props.beatTimes as number[]).length === beats.length ? (props.beatTimes as number[]) : beats.map((_, k) => k * even);
  let i = 0;
  while (i < beats.length - 1 && t >= times[i + 1]) i++;
  const b = beats[i];
  const start = times[i];
  const len = (i < beats.length - 1 ? times[i + 1] : dur) - start;
  const local = t - start;
  const p = Math.min(1, local / Math.max(0.1, len));
  // whip: the new beat slides in from the right with motion blur (shorter when the words come fast)
  const whipLen = Math.min(0.18, len * 0.4);
  const whip = 1 - Easing.out(Easing.cubic)(Math.min(1, local / whipLen));
  const word = spring({ frame: f - (start + 0.04) * fps, fps, config: { damping: 12, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ background: "#0A0708", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${whip * 420}px) scale(${1.04 - 0.04 * p})`, filter: whip > 0.02 ? `blur(${whip * 18}px)` : undefined }}>
        <WorldBg world={b.world} p={p} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 25%, transparent 60%, rgba(0,0,0,0.65) 100%)" }} />
      <Mascot key={i} who="danish" pose={b.pose} x={b.world === "food" ? 740 : 560} y={1640} h={640} enter="pop" enterAt={start} glow={DANISH_GOLD} />
      {/* big kinetic topic word */}
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", transform: `scale(${0.6 + 0.4 * word}) rotate(${(1 - word) * -6}deg)`, opacity: Math.min(1, word * 1.5) }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 150, lineHeight: 1.1, color: "#FFF6DA", WebkitTextStroke: "6px #141014", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>{b.ml}</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.3em", color: "#FFD24A", textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>{b.en.toUpperCase()}</div>
      </div>
      <AbsoluteFill style={{ background: `rgba(255,220,120,${0.3 * whip})` }} />
    </AbsoluteFill>
  );
};

// 6 · Everything swirls around Danish; Jack panics
const CARDS = [
  { icon: "ball" as const, label: "സ്പോർട്സ്", color: "#E85D5D" },
  { icon: "guitar" as const, label: "സംഗീതം", color: "#7CD3F2" },
  { icon: "film" as const, label: "സിനിമ", color: "#F0CB74" },
  { icon: "scroll" as const, label: "ചരിത്രം", color: "#D9A066" },
  { icon: "planet" as const, label: "ശാസ്ത്രം", color: "#9C8CF0" },
  { icon: "plate" as const, label: "ഭക്ഷണം", color: "#7CF29B" },
  { icon: "book" as const, label: "കല", color: "#FF8FA3" },
];
const Swirl: React.FC<SceneProps> = () => {
  const t = useT();
  const spread = ramp(t, 0.1, 1.0, Easing.out(Easing.back(1.1)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 55%, #2A2410 0%, #0E0C06 60%, #050402 100%)" }}>
      <FloatingLetters count={22} opacity={0.5} seed="sw" />
      <OrbitCards cx={540} cy={1080} r={420} spread={spread} layer="back" cards={CARDS} />
      <Mascot who="danish" pose="presenting" x={560} y={1360} h={600} enter="pop" enterAt={0.05} glow={DANISH_GOLD} />
      <OrbitCards cx={540} cy={1080} r={420} spread={spread} layer="front" cards={CARDS} />
      <Mascot who="jack" x={250} y={1820} h={420} enter="slideL" enterAt={0.6} glow={JACK_RED} poses={[{ at: 0, pose: "overwhelmed" }, { at: 1.8, pose: "panicking" }]} />
    </AbsoluteFill>
  );
};

// End card: ~~Jack~~ → the channel logo (the user's artwork, on black)
const MascotLogo: React.FC<SceneProps> = () => {
  const t = useT();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const jack = ramp(t, 0.1, 0.35);
  const strike = ramp(t, 0.45, 0.75);
  const jackOut = ramp(t, 0.85, 1.05);
  const logo = spring({ frame: f - 0.95 * fps, fps, config: { damping: 13, stiffness: 120 } });
  const glow = 0.55 + 0.25 * Math.sin(t * 2.4);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ background: `radial-gradient(38% 22% at 50% 46%, rgba(255,190,60,${0.16 * glow * logo}), transparent 70%)` }} />
      <GodRays x={540} y={860} color="255,210,120" strength={0.55 * logo} count={9} />
      <Particles count={36} color="255,210,120" size={[1, 3]} seed="logo-p" glow />
      {/* the "Jack" gag */}
      {jackOut < 1 && (
        <div style={{ position: "absolute", top: 830, left: 0, right: 0, textAlign: "center", opacity: jack * (1 - jackOut), transform: `scale(${1 - 0.3 * jackOut})` }}>
          <div style={{ position: "relative", display: "inline-block", fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: "#E8E2D6" }}>
            Jack
            <div style={{ position: "absolute", left: -12, top: "52%", height: 16, width: `${strike * 115}%`, background: "#FF5A5F", borderRadius: 8, boxShadow: "0 0 18px #FF5A5F" }} />
          </div>
        </div>
      )}
      {/* the channel logo */}
      <div
        style={{
          position: "absolute",
          left: 540 - 640,
          top: 880 - 640,
          width: 1280,
          height: 1280,
          opacity: Math.min(1, logo * 1.4),
          transform: `scale(${0.7 + 0.3 * logo})`,
          filter: logo < 0.98 ? `blur(${(1 - logo) * 14}px)` : undefined,
          // the logo's black card melts into the black background (no visible square)
          mixBlendMode: "lighten",
        }}
      >
        <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <Mascot who="jack" pose="procrastinating" x={820} y={1880} h={300} enter="rise" enterAt={1.9} glow={JACK_RED} bob={0.4} />
    </AbsoluteFill>
  );
};

// 8 · Outro: Danish waves goodbye, Jack shrugs
const MascotOutro: React.FC<SceneProps> = () => (
  <SpotStage tint="#FFBE28" rays="255,220,140">
    <Mascot who="danish" pose="outro" x={600} y={1500} h={720} enter="pop" enterAt={0.1} glow={DANISH_GOLD} />
    <Mascot who="jack" pose="shrug" x={210} y={1560} h={380} enter="slideL" enterAt={0.5} glow={JACK_RED} bob={0.5} />
  </SpotStage>
);

export const MASCOT_SCENES = {
  jackIntro: JackIntro,
  jackSaying: JackSaying,
  jackMontage: JackMontage,
  danishIntro: DanishIntro,
  versus: Versus,
  interestBeats: InterestBeats,
  swirl: Swirl,
  dailyTopics: DailyTopics,
  threeCards: ThreeCards,
  mascotLogo: MascotLogo,
  mascotOutro: MascotOutro,
} as const;
