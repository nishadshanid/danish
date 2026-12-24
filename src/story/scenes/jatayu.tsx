import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, random, Sequence, staticFile, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* "Where did Jatayu fall?" (jatayu): flat 2D / 2.5D. One India map carries the whole film: three pins
   (Chadayamangalam, Lepakshi, Taked) that end up joined into a golden Jatayu that flies up again,
   answering the fall in shot 2. Photos live in public/jatayu/ (free-licensed + the user's uploads);
   every scene has a drawn fallback so it renders before the photos arrive. Every `at` is seconds from shot start. */

const GOLD = "#FFC94A";
const SAFFRON = "#FF8A1E";
const CREAM = "#FFF4DC";
const INK = "#140A0C";
const BLOOD = "#C62828";
const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";

const hasFile = (p: string) => getStaticFiles().some((f) => f.name === p);
const pick = (...c: string[]) => c.find((p) => hasFile(p)) ?? null;
const n = (props: Record<string, unknown>, k: string, d: number) => (typeof props[k] === "number" ? (props[k] as number) : d);
const s_ = (props: Record<string, unknown>, k: string, d: string) => (typeof props[k] === "string" ? (props[k] as string) : d);

const popIn = (t: number, at: number, len = 0.35) => (t < at ? 0 : Easing.out(Easing.back(1.8))(Math.min(1, (t - at) / len)));

const SFX = {
  pop: "audio/sfx/pop.wav",
  whoosh: "audio/sfx/whoosh.wav",
  chime: "audio/sfx/chime.wav",
  stamp: "audio/sfx/stamp.wav",
  sting: "audio/sfx/sting.wav",
  arrow: "audio/sfx/arrow.wav",
  bell: "audio/sfx/temple-bell.wav",
  match: "audio/sfx/match-strike.wav",
  tick: "audio/sfx/tick.wav",
  sword: "audio/sfx/sword.wav",
  impact: "audio/sfx/impact.wav",
  wing: "audio/sfx/wing.wav",
  splash: "audio/sfx/splash.wav",
  page: "audio/sfx/page.wav",
  thud: "audio/sfx/thud.wav",
  clap: "audio/sfx/clapper.wav",
  rise: "audio/sfx/rise.wav",
};
const Sfx: React.FC<{ at: number; src: string; vol?: number; alt?: string }> = ({ at, src, vol = 0.4, alt }) => {
  const { fps } = useVideoConfig();
  const file = hasFile(src) ? src : alt && hasFile(alt) ? alt : null;
  if (!file || at < 0) return null;
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(file)} volume={vol} />
    </Sequence>
  );
};

type MascotSpec = { pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none"; at?: number };
const Danish: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.1} glow={DANISH_GOLD} />;
const Jack: React.FC<{ m: MascotSpec }> = ({ m }) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.2} glow={JACK_RED} bob={0.6} />;

// ─── photos (user's uploads first, then free-licensed, then drawn) ───────────
const P = (f: string) => `jatayu/${f}`;
const IMG = {
  battle: () => pick(P("ravi-varma-jatayu.jpg"), P("ravi-varma-jatayu.png")),
  earth: () => pick(P("jatayu-earth-center.jpg"), P("jatayu-earth-center.png"), P("jatayu-earth-center-2.jpg")),
  earth2: () => pick(P("jatayu-earth-center-2.jpg"), P("jatayu-earth-center.jpg")),
  earthClip: () => pick(P("jatayu-earth-center.mp4")),
  lepakshi: () => pick(P("lepakshi-jatayu-2.jpg"), P("lepakshi-jatayu.jpg"), P("lepakshi-temple.jpg")),
  lepakshiTemple: () => pick(P("lepakshi-temple.jpg"), P("lepakshi-jatayu.jpg")),
  taked: () => pick(P("sarvatirtha-taked.jpg"), P("sarvatirtha-taked.jpeg"), P("sarvatirtha-taked.png"), P("taked.jpg")),
  rajeev: () => pick(P("rajeev-anchal.jpg"), P("rajeev-anchal.jpeg"), P("rajeev-anchal.png")),
  guru: () => pick(P("guru-poster.jpg"), P("guru-poster.jpeg"), P("guru-poster.png")),
  valmiki: () => pick(P("valmiki.jpg"), P("valmiki.png")),
  ramaJatayu: () => pick(P("rama-jatayu.jpg"), P("rama-jatayu.png")),
};
type PhotoKey = keyof typeof IMG;

// ─── backgrounds ────────────────────────────────────────────────────────────
type Mood = "storm" | "dusk" | "map" | "night" | "gold" | "board";
const MOODS: Record<Mood, [string, string, string, string]> = {
  storm: ["#5A1424", "#2A0C1A", "#0C0408", "255,90,60"],
  dusk: ["#C2562A", "#5A2340", "#1A0C1E", "255,170,90"],
  map: ["#3A2C1E", "#1E160F", "#0A0705", "255,200,120"],
  night: ["#1E1C44", "#0E0C24", "#05040C", "255,200,120"],
  gold: ["#8A4A10", "#3A1A08", "#0C0602", "255,210,110"],
  board: ["#4A2E1A", "#2A1A0E", "#0E0804", "255,200,140"],
};
const Bg: React.FC<{ mood: Mood; children?: React.ReactNode; embers?: boolean; shake?: number }> = ({ mood, children, embers = true, shake = 0 }) => {
  const t = useT();
  const [a, b, c, glow] = MOODS[mood];
  const sx = shake ? Math.sin(t * 71) * 18 * shake : 0;
  const sy = shake ? Math.cos(t * 53) * 14 * shake : 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 30%, ${a} 0%, ${b} 55%, ${c} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {(mood === "night" || mood === "dusk") && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {new Array(34).fill(0).map((_, i) => (
              <circle key={i} cx={(i * 211) % 1080} cy={60 + ((i * 337) % 900)} r={1.4 + (i % 3)} fill="#FFE9C4" opacity={(mood === "night" ? 0.25 : 0.1) + 0.2 * Math.sin(t * 2 + i * 1.3)} />
            ))}
          </svg>
        )}
        <AbsoluteFill style={{ background: `radial-gradient(70% 35% at 50% 100%, rgba(${glow},0.2), transparent 70%)` }} />
        {embers && <Particles count={26} color={glow} size={[1.5, 4]} seed={`jt-${mood}`} speed={0.6} glow rise />}
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Storm clouds drifting across, flat 2D. */
const Clouds: React.FC<{ y: number; color?: string; speed?: number; opacity?: number; seed?: string }> = ({ y, color = "#2A0E1C", speed = 1, opacity = 0.9, seed = "c" }) => {
  const t = useT();
  return (
    <svg width={1080} height={400} style={{ position: "absolute", left: 0, top: y - 200, opacity, overflow: "visible" }}>
      {new Array(7).fill(0).map((_, i) => {
        const x = ((i * 260 + t * 30 * speed * (0.6 + random(`${seed}${i}`))) % 1500) - 250;
        const r = 90 + random(`${seed}r${i}`) * 90;
        return (
          <g key={i} transform={`translate(${x}, ${200 + (random(`${seed}y${i}`) - 0.5) * 120})`}>
            <ellipse rx={r * 1.6} ry={r * 0.55} fill={color} />
            <circle cx={-r * 0.5} cy={-r * 0.25} r={r * 0.6} fill={color} />
            <circle cx={r * 0.4} cy={-r * 0.35} r={r * 0.7} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

/** Lightning flash: full-screen white blink + a bolt. */
const Lightning: React.FC<{ at: number; x?: number }> = ({ at, x = 760 }) => {
  const t = useT();
  const k = t - at;
  if (k < 0 || k > 0.5) return null;
  const a = k < 0.08 ? 1 : k < 0.14 ? 0.3 : k < 0.2 ? 0.8 : Math.max(0, 1 - (k - 0.2) / 0.3);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(255,240,230,${0.35 * a})`, mixBlendMode: "screen" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: a }}>
        <path d={`M${x},0 L${x - 40},180 L${x + 20},200 L${x - 50},420 L${x + 10},440 L${x - 70},700`} stroke="#FFF6E0" strokeWidth={8} fill="none" style={{ filter: "drop-shadow(0 0 18px #fff)" }} />
      </svg>
    </>
  );
};

// ─── Jatayu (side view, facing right) ─────────────────────────────────────
const WING = "M0,0 C-30,-110 -140,-190 -250,-175 L-222,-150 L-246,-128 L-205,-118 L-222,-92 L-178,-88 L-188,-62 L-140,-62 L-142,-40 C-90,-28 -40,-10 0,0 Z";
export const JatayuBird: React.FC<{ x: number; y: number; s?: number; flap?: number; rot?: number; cut?: number; gold?: number; lying?: boolean; headUp?: number; flip?: boolean; opacity?: number }> = ({ x, y, s = 1, flap = 0, rot = 0, cut = 0, gold = 0, lying = false, headUp = 0, flip = false, opacity = 1 }) => {
  const g = gold > 0.01;
  const body = g ? "url(#jgGold)" : "#6B3F1D";
  const wingFar = g ? "url(#jgGold)" : "#4A2A12";
  const wingNear = g ? "url(#jgGold)" : "#8A5428";
  const ang = lying ? -8 : -20 + flap * 55;
  const headRot = lying ? 28 - headUp * 40 : 0;
  return (
    <svg width={700 * s} height={700 * s} viewBox="-350 -350 700 700" style={{ position: "absolute", left: x - 350 * s, top: y - 350 * s, overflow: "visible", opacity, transform: `rotate(${rot}deg) scaleX(${flip ? -1 : 1})`, filter: g ? `drop-shadow(0 0 ${30 * gold}px rgba(255,200,80,${0.9 * gold}))` : "drop-shadow(0 12px 18px rgba(0,0,0,0.45))" }}>
      <defs>
        <linearGradient id="jgGold" x1="0" y1="-1" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="50%" stopColor="#FFC94A" />
          <stop offset="100%" stopColor="#E08A12" />
        </linearGradient>
        <clipPath id="jgCut">
          <rect x={-120 + 0 * cut} y={-400} width={400} height={800} />
        </clipPath>
      </defs>
      {/* far wing */}
      <g transform={`translate(-10,-14) rotate(${ang * 0.85 - 6}) scale(0.88)`}>
        <path d={WING} fill={wingFar} />
      </g>
      {/* tail fan */}
      <path d="M-60,4 L-170,-18 L-165,8 L-175,30 L-60,22 Z" fill={g ? "url(#jgGold)" : "#5A3216"} />
      {/* body */}
      <ellipse cx={0} cy={10} rx={84} ry={40} fill={body} />
      <ellipse cx={18} cy={26} rx={52} ry={18} fill={g ? "#FFE7A0" : "#C99A5E"} opacity={0.8} />
      {/* legs + talons */}
      {!lying && (
        <g stroke={g ? "#FFE08A" : "#E2A72E"} strokeWidth={8} strokeLinecap="round" fill="none">
          <path d="M10,44 L-6,78 M-6,78 L-20,86 M-6,78 L4,90" />
          <path d="M30,44 L24,80 M24,80 L10,90 M24,80 L36,92" />
        </g>
      )}
      {/* neck + head */}
      <g transform={`translate(70,-6) rotate(${headRot})`}>
        <path d="M-14,8 C0,-20 18,-30 34,-30 L40,4 Z" fill={g ? "url(#jgGold)" : "#F0E2C4"} />
        <circle cx={36} cy={-22} r={30} fill={g ? "url(#jgGold)" : "#F2E6CC"} />
        {/* crest */}
        <path d="M14,-40 L-10,-66 L22,-50 L8,-80 L36,-52 L38,-84 L50,-50 Z" fill={g ? "#FFE08A" : BLOOD} />
        {/* hooked beak */}
        <path d="M58,-30 C86,-34 100,-18 96,4 C90,-6 80,-12 60,-10 Z" fill={g ? "#FFF2B8" : "#F2B630"} stroke={g ? "none" : "#9A6A10"} strokeWidth={2} />
        <circle cx={48} cy={-28} r={6} fill={g ? "#8A4A10" : INK} />
        <circle cx={50} cy={-30} r={2} fill="#fff" />
      </g>
      {/* near wing (cut: the outer half is gone) */}
      <g transform={`translate(0,-4) rotate(${ang})`}>
        {cut > 0 ? (
          <g>
            <g clipPath="url(#jgCut)">
              <path d={WING} fill={wingNear} />
            </g>
            <path d="M-120,-150 L-108,-128 L-122,-110 L-104,-92 L-120,-70 L-110,-52" stroke={BLOOD} strokeWidth={6} fill="none" opacity={cut} />
          </g>
        ) : (
          <path d={WING} fill={wingNear} />
        )}
        <path d="M-30,-40 C-90,-90 -160,-120 -220,-140" stroke={g ? "#FFF2B8" : "#C98A48"} strokeWidth={5} fill="none" opacity={0.7} />
      </g>
    </svg>
  );
};

/** Ravana's flying chariot, with a ten-headed Ravana and Sita. Facing left. */
const Pushpaka: React.FC<{ x: number; y: number; s?: number; tilt?: number }> = ({ x, y, s = 1, tilt = 0 }) => {
  const t = useT();
  return (
    <svg width={600 * s} height={500 * s} viewBox="-300 -300 600 500" style={{ position: "absolute", left: x - 300 * s, top: y - 300 * s, overflow: "visible", transform: `rotate(${tilt + Math.sin(t * 2) * 2}deg)`, filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.5))" }}>
      {/* Ravana: ten heads in a row */}
      <g transform="translate(40,-120)">
        <rect x={-46} y={0} width={92} height={110} rx={20} fill="#2B1A3A" />
        {new Array(10).fill(0).map((_, i) => {
          const hx = (i - 4.5) * 30;
          const hy = -26 - Math.abs(i - 4.5) * -2;
          return (
            <g key={i}>
              <circle cx={hx} cy={hy} r={18} fill="#3E2A55" stroke="#140A0C" strokeWidth={3} />
              <path d={`M${hx - 12},${hy - 14} L${hx - 6},${hy - 34} L${hx},${hy - 18} L${hx + 6},${hy - 34} L${hx + 12},${hy - 14} Z`} fill={GOLD} />
              <circle cx={hx - 6} cy={hy - 2} r={3} fill="#FF5A3C" />
              <circle cx={hx + 6} cy={hy - 2} r={3} fill="#FF5A3C" />
            </g>
          );
        })}
        {/* sword arm */}
        <path d="M-40,30 L-120,-10" stroke="#3E2A55" strokeWidth={22} strokeLinecap="round" />
        <path d="M-120,-10 L-230,-80" stroke="#E8EEF5" strokeWidth={10} strokeLinecap="round" />
      </g>
      {/* Sita */}
      <g transform="translate(150,-80)">
        <path d="M-26,70 L-34,0 C-30,-30 30,-30 34,0 L26,70 Z" fill={SAFFRON} />
        <circle cx={0} cy={-26} r={18} fill="#B9784A" />
        <path d="M-20,-34 C-10,-56 20,-54 22,-26 L18,6 C10,-20 -4,-30 -20,-34 Z" fill="#1A0E0A" />
        <path d="M-30,-6 L-60,-40" stroke="#B9784A" strokeWidth={10} strokeLinecap="round" />
      </g>
      {/* hull */}
      <path d="M-270,0 C-200,90 200,90 270,0 L230,-10 C150,30 -150,30 -230,-10 Z" fill="#C88A22" stroke="#7A4A0A" strokeWidth={6} />
      <path d="M-230,-10 C-150,30 150,30 230,-10" stroke="#FFE08A" strokeWidth={6} fill="none" />
      <path d="M-280,-6 C-300,-40 -270,-70 -250,-40" stroke="#C88A22" strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* canopy */}
      <path d="M120,-10 L120,-170 M220,-6 L220,-170" stroke="#C88A22" strokeWidth={10} />
      <path d="M100,-170 C120,-260 220,-260 240,-170 Z" fill="#C88A22" stroke="#7A4A0A" strokeWidth={5} />
      <circle cx={170} cy={-250} r={10} fill={GOLD} />
      {/* clouds under */}
      <ellipse cx={-120} cy={70} rx={130} ry={34} fill="rgba(255,230,230,0.35)" />
      <ellipse cx={120} cy={80} rx={150} ry={30} fill="rgba(255,230,230,0.3)" />
    </svg>
  );
};

/** Rama as a flat silhouette with a bow and crown. (x, y) = feet. */
const Rama: React.FC<{ x: number; y: number; h?: number; kneel?: number; flip?: boolean; draw?: number; rim?: string }> = ({ x, y, h = 520, kneel = 0, flip = false, draw = 0, rim = "rgba(255,200,120,0.9)" }) => {
  const s = h / 520;
  const drop = kneel * 120;
  return (
    <svg width={400 * s} height={600 * s} viewBox="-200 -560 400 600" style={{ position: "absolute", left: x - 200 * s, top: y - 560 * s, overflow: "visible", transform: `scaleX(${flip ? -1 : 1})`, filter: `drop-shadow(0 0 14px ${rim})` }}>
      <g transform={`translate(0,${drop})`} fill="#16122A">
        {/* crown */}
        <path d="M-26,-500 L-30,-540 L-14,-524 L0,-556 L14,-524 L30,-540 L26,-500 Z" fill="#E8B23A" />
        <circle cx={0} cy={-470} r={36} />
        <path d="M-14,-438 L14,-438 L18,-420 L-18,-420 Z" />
        {/* torso + dhoti */}
        <path d="M-62,-420 C-70,-340 -60,-280 -48,-230 L48,-230 C60,-280 70,-340 62,-420 Z" />
        <path d="M-50,-232 L50,-232 L66,-120 L-66,-120 Z" fill="#E8B23A" opacity={0.9} />
        {/* bow on the back / drawn */}
        {draw > 0 ? (
          <g>
            <path d="M120,-460 C40,-380 40,-260 120,-180" stroke="#E8B23A" strokeWidth={10} fill="none" />
            <path d={`M120,-460 L${120 - 60 * draw},-320 L120,-180`} stroke="#F5E6C8" strokeWidth={3} fill="none" />
            <path d="M-50,-380 L120,-330" stroke="#16122A" strokeWidth={26} strokeLinecap="round" />
            <path d="M40,-330 L60,-330" stroke="#16122A" strokeWidth={26} strokeLinecap="round" />
          </g>
        ) : (
          <path d="M-100,-470 C-20,-420 -10,-300 -90,-210" stroke="#E8B23A" strokeWidth={9} fill="none" />
        )}
      </g>
      {/* legs: standing or kneeling */}
      {kneel < 0.5 ? (
        <g fill="#16122A">
          <path d="M-46,-122 L-12,-122 L-16,0 L-44,0 Z" />
          <path d="M12,-122 L46,-122 L44,0 L16,0 Z" />
        </g>
      ) : (
        <g fill="#16122A">
          <path d="M-56,-2 L-16,-2 L-10,-40 L60,-40 L64,0 L80,0 L80,-60 L-30,-60 L-50,-2 Z" />
        </g>
      )}
    </svg>
  );
};

const Feather: React.FC<{ x: number; y: number; s?: number; rot?: number; gold?: boolean; opacity?: number }> = ({ x, y, s = 1, rot = 0, gold = false, opacity = 1 }) => (
  <svg width={120 * s} height={240 * s} viewBox="-60 -120 120 240" style={{ position: "absolute", left: x - 60 * s, top: y - 120 * s, transform: `rotate(${rot}deg)`, overflow: "visible", opacity, filter: gold ? "drop-shadow(0 0 16px rgba(255,200,80,0.9))" : "drop-shadow(0 6px 8px rgba(0,0,0,0.4))" }}>
    <path d="M0,110 C-6,40 -40,-20 -10,-110 C30,-60 26,40 0,110 Z" fill={gold ? "#FFD36A" : "#8A5428"} />
    <path d="M0,110 C2,40 -2,-40 -10,-108" stroke={gold ? "#FFF2B8" : "#F0E2C4"} strokeWidth={4} fill="none" />
  </svg>
);

/** Ken-Burns photo in a frame, or a drawn stand-in. */
const Photo: React.FC<{ src: string | null; x: number; y: number; w: number; h: number; zoom?: number; tilt?: number; label?: string; fallback?: React.ReactNode; radius?: number; border?: string }> = ({ src, x, y, w, h, zoom = 0, tilt = 0, label, fallback, radius = 26, border = "6px solid #FFF4DC" }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: radius, overflow: "hidden", border, boxShadow: "0 24px 60px rgba(0,0,0,0.55)", transform: `rotate(${tilt}deg)`, background: "#2A1A10" }}>
    {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 65%", transform: `scale(${1.04 + zoom * 0.12})`, transformOrigin: "50% 65%" }} /> : fallback}
    {label && (
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "14px 18px", background: "linear-gradient(transparent, rgba(0,0,0,0.75))", fontFamily: fonts.ml, fontWeight: 800, fontSize: 34, color: CREAM }}>{label}</div>
    )}
  </div>
);

/** Drawn stand-ins (only shown until the real photo is in public/jatayu/). */
const DrawnRockBird: React.FC = () => (
  <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
    <rect width={800} height={600} fill="#7EB6D8" />
    <path d="M0,420 C150,300 300,280 420,300 C560,320 680,280 800,330 L800,600 L0,600 Z" fill="#6D6A5E" />
    <path d="M0,500 C200,460 600,470 800,500 L800,600 L0,600 Z" fill="#3E6B34" />
    <g transform="translate(400,300) scale(0.55)">
      <path d="M-300,0 C-200,-60 -100,-80 0,-60 C120,-40 240,-140 330,-200 C280,-90 220,-10 120,30 C40,60 -160,50 -300,0 Z" fill="#B8B0A0" />
      <circle cx={-250} cy={-30} r={40} fill="#C8C0B0" />
    </g>
  </svg>
);
const DrawnTemple: React.FC<{ tint?: string }> = ({ tint = "#C9A27A" }) => (
  <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
    <rect width={800} height={600} fill="#F2B880" />
    <rect y={460} width={800} height={140} fill="#7A5A3A" />
    <path d="M300,460 L300,300 L340,300 L360,180 L400,120 L440,180 L460,300 L500,300 L500,460 Z" fill={tint} stroke="#5A3A20" strokeWidth={6} />
    <path d="M370,460 L370,380 C370,350 430,350 430,380 L430,460 Z" fill="#3A2414" />
    <circle cx={400} cy={110} r={10} fill={GOLD} />
  </svg>
);
const DrawnPerson: React.FC<{ name: string }> = ({ name }) => (
  <svg width="100%" height="100%" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
    <rect width={400} height={500} fill="#3A2C4A" />
    <circle cx={200} cy={190} r={90} fill="#1E1628" />
    <path d="M60,500 C60,330 340,330 340,500 Z" fill="#1E1628" />
    <text x={200} y={470} textAnchor="middle" fontFamily="'Anek Malayalam'" fontWeight={800} fontSize={34} fill={CREAM}>{name}</text>
  </svg>
);
const DrawnPoster: React.FC = () => (
  <svg width="100%" height="100%" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2A0E3A" />
        <stop offset="100%" stopColor="#B8461E" />
      </linearGradient>
    </defs>
    <rect width={400} height={560} fill="url(#gp)" />
    <circle cx={200} cy={210} r={120} fill="rgba(255,200,90,0.35)" />
    <text x={200} y={420} textAnchor="middle" fontFamily="'Anek Malayalam'" fontWeight={800} fontSize={110} fill={GOLD}>ഗുരു</text>
    <text x={200} y={480} textAnchor="middle" fontFamily="'Noto Sans'" fontWeight={700} fontSize={34} fill={CREAM}>GURU · 1997</text>
  </svg>
);
const FALLBACK: Record<PhotoKey, React.ReactNode> = {
  battle: <div style={{ width: "100%", height: "100%", background: "#3A1420" }} />,
  earth: <DrawnRockBird />,
  earth2: <DrawnRockBird />,
  earthClip: <DrawnRockBird />,
  lepakshi: <DrawnTemple />,
  lepakshiTemple: <DrawnTemple />,
  taked: <DrawnTemple tint="#B8A48A" />,
  rajeev: <DrawnPerson name="രാജീവ് അഞ്ചൽ" />,
  guru: <DrawnPoster />,
  valmiki: <div style={{ width: "100%", height: "100%", background: "#3A2A1A" }} />,
  ramaJatayu: <div style={{ width: "100%", height: "100%", background: "#3A2A1A" }} />,
};

/** A big headline with a small English line under it (inside scenes, not the top pill). */
const Headline: React.FC<{ ml: string; en?: string; y: number; s: number; size?: number; color?: string }> = ({ ml, en, y, s, size = 96, color = GOLD }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", transform: `scale(${s})`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, color, lineHeight: 1.15, textShadow: "0 0 30px rgba(255,170,60,0.6), 0 6px 0 rgba(0,0,0,0.45)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", color: "#fff", textTransform: "uppercase", marginTop: 8, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{en}</div>}
    </div>
  );

const StampText: React.FC<{ text: string; en?: string; x: number; y: number; at: number; color?: string; rot?: number; size?: number }> = ({ text, en, x, y, at, color = BLOOD, rot = -10, size = 84 }) => {
  const t = useT();
  if (t < at) return null;
  const k = Math.min(1, (t - at) / 0.16);
  const s = 2.2 - 1.2 * Easing.out(Easing.cubic)(k);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: k, padding: "12px 36px", border: `8px solid ${color}`, borderRadius: 18, color, fontFamily: fonts.ml, fontWeight: 900, fontSize: size, textAlign: "center", background: "rgba(255,244,220,0.12)", whiteSpace: "nowrap", lineHeight: 1.1, zIndex: 9 }}>
      {text}
      {en && <div style={{ fontFamily: fonts.latin, fontSize: size * 0.34, letterSpacing: "0.18em" }}>{en}</div>}
    </div>
  );
};

// ─── India map (one map for the whole film) ────────────────────────────────
const INDIA: [number, number][] = [
  [68.2, 23.7], [70.4, 25.7], [69.6, 26.9], [70.8, 28.0], [72.2, 28.4], [73.4, 29.9], [74.5, 30.9], [74.6, 32.2], [74.0, 33.2], [73.8, 34.6], [74.6, 36.4], [76.0, 36.6], [77.8, 35.5], [78.9, 34.3], [78.7, 32.9], [79.2, 32.5], [78.6, 31.2], [80.2, 30.3], [81.1, 30.0], [82.0, 27.6], [84.0, 27.4], [86.0, 26.6], [88.1, 26.4], [88.2, 27.9], [88.8, 27.3], [89.8, 26.7], [92.0, 26.8], [94.0, 27.5], [95.5, 28.2], [96.9, 28.3], [97.3, 27.7], [95.2, 26.6], [94.6, 25.3], [94.1, 23.9], [93.3, 24.0], [92.6, 22.0], [92.2, 23.6], [91.6, 24.1], [92.3, 24.9], [90.0, 25.2], [89.8, 25.9], [88.6, 26.2], [88.1, 24.4], [88.7, 23.2], [89.0, 22.0], [87.0, 21.5], [86.8, 20.4], [85.0, 19.4], [84.0, 18.2], [82.3, 16.6], [81.0, 15.8], [80.2, 15.0], [80.3, 13.3], [79.9, 11.9], [79.8, 10.3], [78.9, 9.2], [77.5, 8.1], [76.6, 8.9], [76.3, 9.9], [75.8, 11.3], [74.9, 12.8], [74.4, 14.5], [73.5, 16.0], [73.0, 17.8], [72.8, 19.3], [72.9, 20.8], [72.6, 21.5], [70.8, 20.7], [69.0, 22.3],
];
const MAPK = 24;
const mx = (lon: number) => 192 + (lon - 68) * MAPK;
const my = (lat: number) => 560 + (37 - lat) * MAPK * 1.05;
const INDIA_D = INDIA.map(([lo, la], i) => `${i ? "L" : "M"}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join(" ") + " Z";

type PlaceKey = "kerala" | "andhra" | "maha" | "nashik" | "igatpuri" | "taked";
const PLACES: Record<PlaceKey, { lon: number; lat: number; ml: string; en: string; state: string; stateEn: string }> = {
  kerala: { lon: 76.87, lat: 8.87, ml: "ചടയമംഗലം", en: "Chadayamangalam", state: "കേരളം", stateEn: "Kerala" },
  andhra: { lon: 77.61, lat: 13.8, ml: "ലേപാക്ഷി", en: "Lepakshi", state: "ആന്ധ്രാപ്രദേശ്", stateEn: "Andhra Pradesh" },
  maha: { lon: 73.6, lat: 19.68, ml: "ടാക്കേഡ്", en: "Taked", state: "മഹാരാഷ്ട്ര", stateEn: "Maharashtra" },
  nashik: { lon: 73.79, lat: 20.0, ml: "നാസിക്", en: "Nashik", state: "", stateEn: "" },
  igatpuri: { lon: 73.56, lat: 19.7, ml: "ഇഗത്പുരി", en: "Igatpuri", state: "", stateEn: "" },
  taked: { lon: 73.64, lat: 19.62, ml: "ടാക്കേഡ്", en: "Taked", state: "", stateEn: "" },
};
const PX = (k: PlaceKey): [number, number] => [mx(PLACES[k].lon), my(PLACES[k].lat)];
const PIN_COLORS: Record<string, string> = { kerala: "#2BB36B", andhra: "#2B8CE0", maha: "#E8732B", nashik: "#E8732B", igatpuri: "#E8732B", taked: "#E8732B" };

type Cam = { x: number; y: number; z: number };
const camLerp = (a: Cam, b: Cam, k: number): Cam => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k) });
const FULL: Cam = { x: 540, y: 900, z: 1 };

/** Map pin that slams down; `q` adds a question mark, `glow` a pulsing ring. */
const Pin: React.FC<{ k: PlaceKey; at: number; z: number; label?: boolean; q?: number; glow?: number; gold?: number }> = ({ k, at, z, label = true, q = 0, glow = 0, gold = 0 }) => {
  const t = useT();
  if (t < at) return null;
  const [x, y] = PX(k);
  const lt = t - at;
  const drop = lt < 0.22 ? -120 * (1 - lt / 0.22) ** 2 : 0;
  const sq = lt > 0.22 && lt < 0.4 ? 1 - 0.18 * Math.sin(((lt - 0.22) / 0.18) * Math.PI) : 1;
  const inv = 1 / z;
  const color = gold > 0.5 ? GOLD : PIN_COLORS[k];
  return (
    <g transform={`translate(${x},${y}) scale(${inv})`}>
      {glow > 0 && <circle r={40 + 30 * ((t * 1.2) % 1)} fill="none" stroke={color} strokeWidth={5} opacity={glow * (1 - ((t * 1.2) % 1))} />}
      {lt < 0.6 && <ellipse rx={50 * (lt / 0.6)} ry={16 * (lt / 0.6)} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - lt / 0.6} />}
      <g transform={`translate(0,${drop}) scale(${2 - sq}, ${sq})`}>
        <path d="M0,0 C-14,-24 -26,-36 -26,-52 A26,26 0 1,1 26,-52 C26,-36 14,-24 0,0 Z" fill={color} stroke="#fff" strokeWidth={4} />
        <circle cy={-52} r={10} fill="#fff" />
      </g>
      {label && (
        <g transform="translate(36,-40)">
          <rect x={0} y={-30} width={PLACES[k].ml.length * 26 + 30} height={50} rx={14} fill="rgba(14,10,8,0.8)" stroke={color} strokeWidth={3} />
          <text x={15} y={6} fontFamily="'Anek Malayalam'" fontWeight={800} fontSize={34} fill={CREAM}>{PLACES[k].ml}</text>
        </g>
      )}
      {q > 0 && (
        <text x={0} y={-100} textAnchor="middle" fontFamily="'Noto Sans'" fontWeight={900} fontSize={80 * q} fill={GOLD} stroke={INK} strokeWidth={4}>?</text>
      )}
    </g>
  );
};

const MapLayer: React.FC<{ cam: Cam; children?: React.ReactNode; glowState?: PlaceKey | null; glowA?: number; fade?: number }> = ({ cam, children, glowState = null, glowA = 0, fade = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: fade }}>
    <defs>
      <filter id="mapGlow">
        <feGaussianBlur stdDeviation="10" />
      </filter>
      <pattern id="mapDots" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx={9} cy={9} r={2} fill="rgba(255,220,160,0.18)" />
      </pattern>
    </defs>
    <g transform={`translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})`}>
      <path d={INDIA_D} fill="rgba(255,190,90,0.25)" filter="url(#mapGlow)" />
      <path d={INDIA_D} fill="#5A3E24" stroke="#FFE3A0" strokeWidth={4 / cam.z} strokeLinejoin="round" />
      <path d={INDIA_D} fill="url(#mapDots)" />
      {glowState && glowA > 0 && <circle cx={PX(glowState)[0]} cy={PX(glowState)[1]} r={70} fill={PIN_COLORS[glowState]} opacity={0.35 * glowA} filter="url(#mapGlow)" />}
      {children}
    </g>
  </svg>
);

// ════════════════════════════════════════════════════════════════════════════
// 1 · skyBattle: Jatayu dives at Ravana's chariot; sword clash + lightning
const SkyBattle: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const diveAt = n(props, "diveAt", 0.2);
  const clashAt = n(props, "clashAt", Math.min(dur - 0.8, 2.2));
  const dive = ramp(t, diveAt, clashAt, Easing.out(Easing.cubic));
  const bx = -200 + dive * 560;
  const by = 380 + dive * 420;
  const flap = 0.5 + 0.5 * Math.sin(t * 9);
  const shake = t > clashAt && t < clashAt + 0.35 ? 1 - (t - clashAt) / 0.35 : 0;
  const painting = IMG.battle();
  return (
    <Bg mood="storm" shake={shake}>
      {painting && <Img src={staticFile(painting)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.22, filter: "blur(3px) saturate(0.8)", transform: `scale(${1.1 + t * 0.02})` }} />}
      <Clouds y={300} color="#3A0E20" seed="sb1" speed={1.4} />
      <Lightning at={clashAt - 0.05} x={820} />
      <Pushpaka x={760 - t * 20} y={1050} s={1.15} tilt={-4} />
      <JatayuBird x={bx} y={by} s={1.2} flap={flap} rot={18 - dive * 10} />
      {t > clashAt && t < clashAt + 0.4 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={560} cy={860} r={40 + (t - clashAt) * 500} fill="none" stroke="#FFF6E0" strokeWidth={10} opacity={1 - (t - clashAt) / 0.4} />
          {new Array(10).fill(0).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const r = 60 + (t - clashAt) * 700;
            return <line key={i} x1={560 + Math.cos(a) * r * 0.5} y1={860 + Math.sin(a) * r * 0.5} x2={560 + Math.cos(a) * r} y2={860 + Math.sin(a) * r} stroke={GOLD} strokeWidth={6} opacity={1 - (t - clashAt) / 0.4} />;
          })}
        </svg>
      )}
      <Clouds y={1700} color="#1E0610" seed="sb2" speed={2} />
      <Sfx at={diveAt} src={SFX.wing} vol={0.45} alt={SFX.whoosh} />
      <Sfx at={clashAt} src={SFX.sword} vol={0.5} alt={SFX.sting} />
    </Bg>
  );
};

// 2 · wingFall: the wing is cut, feathers burst, Jatayu spirals down and hits the ground
const WingFall: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const cutAt = n(props, "cutAt", 0.35);
  const hitAt = n(props, "hitAt", Math.max(cutAt + 1.2, dur - 0.9));
  const fall = ramp(t, cutAt + 0.15, hitAt, Easing.in(Easing.quad));
  const x = 520 + Math.sin(fall * 7) * 120 * (1 - fall);
  const y = 520 + fall * 900;
  const shake = t > hitAt && t < hitAt + 0.5 ? 1 - (t - hitAt) / 0.5 : 0;
  const landed = t >= hitAt;
  return (
    <Bg mood="storm" shake={shake}>
      <Clouds y={260} color="#3A0E20" seed="wf1" speed={1} />
      {/* ground: dark hills */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0,1500 C200,1420 400,1460 560,1430 C760,1400 900,1450 1080,1420 L1080,1920 L0,1920 Z" fill="#1A0A10" />
        <path d="M0,1620 C300,1580 700,1600 1080,1570 L1080,1920 L0,1920 Z" fill="#0C0408" />
      </svg>
      {/* smoke trail */}
      {!landed && fall > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {new Array(10).fill(0).map((_, i) => {
            const f = Math.max(0, fall - i * 0.05);
            return <circle key={i} cx={520 + Math.sin(f * 7) * 120 * (1 - f)} cy={520 + f * 900 - 40} r={30 + i * 6} fill="rgba(60,40,50,0.35)" opacity={1 - i / 10} />;
          })}
        </svg>
      )}
      <JatayuBird x={x} y={landed ? 1440 : y} s={1.05} flap={landed ? 0 : 0.3 + 0.2 * Math.sin(t * 20)} rot={landed ? 8 : fall * 540} cut={t > cutAt ? 1 : 0} lying={landed} />
      {/* slash + feather burst */}
      {t > cutAt && t < cutAt + 0.3 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={250} y1={300} x2={780} y2={700} stroke="#FFF6E0" strokeWidth={14 * (1 - (t - cutAt) / 0.3)} style={{ filter: "drop-shadow(0 0 20px #fff)" }} />
        </svg>
      )}
      {t > cutAt &&
        new Array(9).fill(0).map((_, i) => {
          const lt = t - cutAt;
          const a = random(`wf${i}`) * Math.PI * 2;
          const sp = 160 + random(`wfs${i}`) * 260;
          return <Feather key={i} x={480 + Math.cos(a) * sp * Math.min(1, lt)} y={480 + Math.sin(a) * sp * Math.min(1, lt) + lt * lt * 120} s={0.5 + random(`wfz${i}`) * 0.4} rot={lt * 200 * (i % 2 ? 1 : -1) + i * 40} opacity={Math.max(0, 1 - lt / 2.5)} />;
        })}
      {/* impact dust */}
      {landed && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {new Array(12).fill(0).map((_, i) => {
            const lt = t - hitAt;
            const dir = i % 2 ? 1 : -1;
            return <circle key={i} cx={x + dir * (40 + lt * (200 + i * 30))} cy={1460 - lt * (60 + i * 10)} r={30 + lt * 60} fill="rgba(120,90,80,0.4)" opacity={Math.max(0, 1 - lt / 1.2)} />;
          })}
        </svg>
      )}
      <Sfx at={cutAt} src={SFX.sword} vol={0.45} alt={SFX.sting} />
      <Sfx at={hitAt} src={SFX.impact} vol={0.6} alt={SFX.stamp} />
    </Bg>
  );
};

// 3 / 28 · whereQuestion: a giant "?" — a feather drifts down and becomes its dot
const WhereQuestion: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const qAt = n(props, "qAt", 0.3);
  const again = props.again === true;
  const landAt = n(props, "landAt", Math.min(dur - 0.6, qAt + 1.6));
  const fk = ramp(t, qAt, landAt, Easing.inOut(Easing.sin));
  const fx = 540 + Math.sin(fk * 9) * 140 * (1 - fk);
  const fy = 420 + fk * 820;
  const s = popIn(t, qAt, 0.5);
  const wob = Math.sin(t * 3) * 3;
  return (
    <Bg mood={again ? "night" : "storm"}>
      <GodRays x={540} y={760} color={again ? "180,170,255" : "255,170,110"} strength={0.6} count={8} />
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, textAlign: "center", transform: `scale(${s}) rotate(${wob}deg)`, fontFamily: fonts.latin, fontWeight: 900, fontSize: 820, lineHeight: 1, color: GOLD, textShadow: "0 0 60px rgba(255,170,60,0.7), 0 16px 0 rgba(0,0,0,0.4)" }}>?</div>
      <Feather x={fx} y={fy} s={1.1} rot={Math.sin(fk * 9) * 40} gold={t > landAt} />
      {!again && <Danish m={{ pose: "curious", x: 860, y: 1920, h: 520, enter: "slideR", at: 0.15, flip: true }} />}
      {again && <Danish m={{ pose: "thinking", x: 220, y: 1920, h: 520, enter: "slideL", at: 0.15 }} />}
      <Sfx at={qAt} src={SFX.pop} vol={0.35} />
      <Sfx at={landAt} src={SFX.chime} vol={0.3} />
    </Bg>
  );
};

// 4 · jackKerala: Jack is sure — holds up a big "KERALA!" sign
const JackKerala: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const signAt = n(props, "signAt", 0.5);
  const s = popIn(t, signAt, 0.4);
  const bob = Math.sin(t * 5) * 6;
  return (
    <Bg mood="map">
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <g transform="translate(540,1000) scale(1.5) translate(-540,-900)">
          <path d={INDIA_D} fill="#5A3E24" stroke="#FFE3A0" strokeWidth={3} />
        </g>
      </svg>
      {s > 0 && (
        <div style={{ position: "absolute", left: 330, top: 560 + bob, transform: `scale(${s}) rotate(-6deg)`, transformOrigin: "50% 100%" }}>
          <div style={{ padding: "26px 54px", background: "#FFF4DC", border: "8px solid #140A0C", borderRadius: 26, boxShadow: "0 12px 0 rgba(0,0,0,0.35)", fontFamily: fonts.ml, fontWeight: 900, fontSize: 120, color: "#1E7D3A", lineHeight: 1 }}>
            കേരളം!
            <div style={{ fontFamily: fonts.latin, fontSize: 40, color: INK, letterSpacing: "0.2em", textAlign: "center" }}>KERALA</div>
          </div>
          <div style={{ width: 20, height: 260, background: "#7A4A20", margin: "0 auto", border: "4px solid #140A0C" }} />
        </div>
      )}
      <Jack m={{ pose: "overconfident", x: 300, y: 1920, h: 760, enter: "slideL", at: 0.1 }} />
      <Sfx at={signAt} src={SFX.pop} vol={0.4} />
    </Bg>
  );
};

// 5 / 26 · indiaPins: pins slam onto the map (claims), or each pin gets a "?" (Valmiki doesn't say)
const IndiaPins: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = s_(props, "mode", "claims");
  const keralaAt = n(props, "keralaAt", 0.1);
  const andhraAt = n(props, "andhraAt", 0.8);
  const mahaAt = n(props, "mahaAt", 1.5);
  const cam = camLerp(FULL, { x: 560, y: 1020, z: 1.25 }, ramp(t, 0, dur, Easing.inOut(Easing.sin)));
  if (mode === "unsaid") {
    const q1 = n(props, "q1At", 1.4);
    const q2 = n(props, "q2At", 2.4);
    const q3 = n(props, "q3At", 3.2);
    const sayAt = n(props, "sayAt", dur - 1.6);
    const bookS = popIn(t, 0.2, 0.5);
    return (
      <Bg mood="map">
        <MapLayer cam={cam}>
          <Pin k="kerala" at={0} z={cam.z} q={popIn(t, q1)} />
          <Pin k="andhra" at={0} z={cam.z} q={popIn(t, q2)} />
          <Pin k="maha" at={0} z={cam.z} q={popIn(t, q3)} />
        </MapLayer>
        {/* the open Ramayana: no pin on its pages */}
        <div style={{ position: "absolute", left: 540 - 200, top: 1560, width: 400, height: 200, transform: `scale(${bookS})`, transformOrigin: "50% 100%" }}>
          <PalmLeafBook open={1} />
        </div>
        <StampText text="പറയുന്നില്ല" en="NOT MENTIONED" x={540} y={560} at={sayAt} />
        <Sfx at={q1} src={SFX.pop} vol={0.3} />
        <Sfx at={q2} src={SFX.pop} vol={0.3} />
        <Sfx at={q3} src={SFX.pop} vol={0.3} />
        <Sfx at={sayAt} src={SFX.stamp} vol={0.45} />
      </Bg>
    );
  }
  return (
    <Bg mood="map">
      <MapLayer cam={cam}>
        <Pin k="kerala" at={keralaAt} z={cam.z} />
        <Pin k="andhra" at={andhraAt} z={cam.z} />
        <Pin k="maha" at={mahaAt} z={cam.z} />
      </MapLayer>
      <Jack m={{ poses: [{ at: 0, pose: "overconfident" }, { at: andhraAt + 0.1, pose: "confused" }], x: 870, y: 1920, h: 480, enter: "slideR", at: 0.05, flip: true }} />
      <Sfx at={andhraAt} src={SFX.thud} vol={0.5} alt={SFX.stamp} />
      <Sfx at={mahaAt} src={SFX.thud} vol={0.5} alt={SFX.stamp} />
    </Bg>
  );
};

/** Palm-leaf manuscript (old Indian book), open 0..1. */
const PalmLeafBook: React.FC<{ open: number; glow?: number }> = ({ open, glow = 0 }) => (
  <svg width="100%" height="100%" viewBox="-230 -115 460 230" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${30 * glow}px rgba(255,200,90,0.8))` : "drop-shadow(0 16px 20px rgba(0,0,0,0.5))" }}>
    {new Array(5).fill(0).map((_, i) => {
      const spread = open * (i - 2) * 26;
      return (
        <g key={i} transform={`translate(0,${spread}) rotate(${open * (i - 2) * 2})`}>
          <rect x={-220} y={-34} width={440} height={68} rx={30} fill={i % 2 ? "#E8C98A" : "#DDBB78"} stroke="#7A5A2A" strokeWidth={3} />
          {new Array(4).fill(0).map((_, j) => (
            <line key={j} x1={-180} x2={180} y1={-18 + j * 12} y2={-18 + j * 12} stroke="#6A4A20" strokeWidth={2} strokeDasharray="10 6 22 6" opacity={0.6} />
          ))}
          <circle cx={-120} cy={0} r={7} fill="#7A5A2A" />
          <circle cx={120} cy={0} r={7} fill="#7A5A2A" />
        </g>
      );
    })}
  </svg>
);

// 6 · caseFile: a detective board with three photos and red string, "CASE OPEN"
const CaseFile: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const p1 = n(props, "p1At", 0.3);
  const p2 = n(props, "p2At", 0.6);
  const p3 = n(props, "p3At", 0.9);
  const stringAt = n(props, "stringAt", 1.3);
  const stampAt = n(props, "stampAt", Math.max(stringAt + 0.6, dur - 1.4));
  const cards: { key: PhotoKey; x: number; y: number; r: number; at: number; label: string }[] = [
    { key: "earth", x: 300, y: 720, r: -6, at: p1, label: "കേരളം" },
    { key: "lepakshi", x: 780, y: 760, r: 5, at: p2, label: "ആന്ധ്ര" },
    { key: "taked", x: 520, y: 1140, r: -3, at: p3, label: "മഹാരാഷ്ട്ര" },
  ];
  const str = ramp(t, stringAt, stringAt + 0.6);
  return (
    <Bg mood="board" embers={false}>
      {/* cork board */}
      <div style={{ position: "absolute", left: 60, top: 420, width: 960, height: 1040, borderRadius: 24, background: "radial-gradient(circle at 30% 30%, #B98A5A, #8A5E36)", border: "18px solid #4A2E18", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", top: 460, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 62, color: INK }}>ജടായു വീണ സ്ഥലം?</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 3 }}>
        {str > 0 && (
          <path d={`M300,620 L${300 + (780 - 300) * Math.min(1, str * 2)},${620 + (660 - 620) * Math.min(1, str * 2)} ${str > 0.5 ? `L${780 + (520 - 780) * (str - 0.5) * 2},${660 + (1040 - 660) * (str - 0.5) * 2}` : ""}`} stroke="#D32F2F" strokeWidth={6} fill="none" />
        )}
        {str >= 1 && <path d="M520,1040 L300,620" stroke="#D32F2F" strokeWidth={6} fill="none" />}
      </svg>
      {cards.map((c, i) => {
        const s = popIn(t, c.at, 0.35);
        if (s <= 0) return null;
        const src = IMG[c.key]();
        return (
          <div key={i} style={{ position: "absolute", left: c.x - 170, top: c.y - 180, width: 340, height: 380, transform: `rotate(${c.r}deg) scale(${s})`, background: "#FFF8EA", padding: "16px 16px 0", boxShadow: "0 14px 30px rgba(0,0,0,0.45)", zIndex: 2 }}>
            <div style={{ width: 308, height: 290, overflow: "hidden", background: "#333" }}>{src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : FALLBACK[c.key]}</div>
            <div style={{ textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 38, color: INK, paddingTop: 6 }}>{c.label}</div>
            <div style={{ position: "absolute", left: 150, top: -12, width: 36, height: 36, borderRadius: "50%", background: "#D32F2F", border: "4px solid #7A1010" }} />
          </div>
        );
      })}
      <StampText text="കേസ് തുറന്നു" en="CASE OPEN" x={560} y={1400} at={stampAt} />
      <Danish m={{ poses: [{ at: 0, pose: "curious" }, { at: stampAt - 0.2, pose: "pointing" }], x: 900, y: 1920, h: 520, enter: "slideR", at: 0.1, flip: true }} />
      {cards.map((c, i) => (
        <Sfx key={i} at={c.at} src={SFX.pop} vol={0.3} />
      ))}
      <Sfx at={stampAt} src={SFX.stamp} vol={0.45} />
    </Bg>
  );
};

// 7 / 12 / 18 / 19 · mapFly: the camera flies to a place; a dotted route + feather from the previous pin.
// With `stops` (mapZoom) it zooms in step by step: Nashik → Igatpuri → Taked.
const MapFly: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const to = s_(props, "to", "kerala") as PlaceKey;
  const from = (typeof props.from === "string" ? props.from : null) as PlaceKey | null;
  const num = s_(props, "num", "01");
  const done = (Array.isArray(props.done) ? props.done : []) as PlaceKey[];
  const flyAt = n(props, "flyAt", 0.2);
  const flyEnd = n(props, "flyEnd", Math.min(dur - 0.8, flyAt + 1.3));
  const chipAt = n(props, "chipAt", flyEnd - 0.3);
  const k = ramp(t, flyAt, flyEnd);
  const [tx, ty] = PX(to);
  const start: Cam = from ? { x: (PX(from)[0] + tx) / 2, y: (PX(from)[1] + ty) / 2, z: 1.3 } : FULL;
  const end: Cam = { x: tx, y: ty - 30, z: 2.6 };
  const cam = camLerp(start, end, k);
  const route = from ? ramp(t, flyAt * 0.5, flyEnd) : 0;
  const [fx, fy] = from ? PX(from) : [tx, ty];
  const cx = (fx + tx) / 2 - 80;
  const cy = (fy + ty) / 2;
  const bez = (u: number): [number, number] => [(1 - u) * (1 - u) * fx + 2 * (1 - u) * u * cx + u * u * tx, (1 - u) * (1 - u) * fy + 2 * (1 - u) * u * cy + u * u * ty];
  const pts = new Array(41).fill(0).map((_, i) => bez((i / 40) * route));
  const chip = popIn(t, chipAt, 0.4);
  const P0 = PLACES[to];
  return (
    <Bg mood="map">
      <MapLayer cam={cam} glowState={to} glowA={k}>
        {from && route > 0 && <path d={"M" + pts.map((p) => `${p[0]},${p[1]}`).join("L")} stroke={GOLD} strokeWidth={5 / cam.z} strokeDasharray={`${14 / cam.z} ${10 / cam.z}`} fill="none" />}
        {done.map((d) => (
          <Pin key={d} k={d} at={0} z={cam.z} label={false} />
        ))}
        <Pin k={to} at={flyEnd - 0.1} z={cam.z} label={false} glow={1} />
      </MapLayer>
      {from && route > 0 && route < 1 && <Feather x={540 + (bez(route)[0] - cam.x) * cam.z} y={960 + (bez(route)[1] - cam.y) * cam.z} s={0.6} rot={60 + route * 40} gold />}
      {chip > 0 && (
        <div style={{ position: "absolute", top: 1280, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${chip})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "18px 44px", borderRadius: 999, background: "rgba(14,10,8,0.85)", border: `5px solid ${PIN_COLORS[to]}`, boxShadow: `0 0 40px ${PIN_COLORS[to]}` }}>
            <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 72, color: PIN_COLORS[to] }}>{num}</div>
            <div>
              <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 70, color: CREAM, lineHeight: 1.05 }}>{P0.state}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 28, letterSpacing: "0.16em", color: "#fff" }}>{P0.stateEn.toUpperCase()}</div>
            </div>
          </div>
        </div>
      )}
      <Sfx at={flyAt} src={SFX.whoosh} vol={0.35} />
      <Sfx at={flyEnd - 0.1} src={SFX.thud} vol={0.45} alt={SFX.pop} />
    </Bg>
  );
};

const MapZoom: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a1 = n(props, "nashikAt", 0.3);
  const a2 = n(props, "igatAt", 1.4);
  const a3 = n(props, "takedAt", 2.4);
  const storyAt = n(props, "storyAt", dur - 1.6);
  const cams: Cam[] = [
    { x: PX("maha")[0], y: PX("maha")[1] - 20, z: 2.6 },
    { x: PX("nashik")[0], y: PX("nashik")[1], z: 4 },
    { x: PX("igatpuri")[0], y: PX("igatpuri")[1], z: 6 },
    { x: PX("taked")[0], y: PX("taked")[1] - 10, z: 8 },
  ];
  const k1 = ramp(t, a1, a1 + 0.6);
  const k2 = ramp(t, a2, a2 + 0.6);
  const k3 = ramp(t, a3, a3 + 0.6);
  const cam = k3 > 0 ? camLerp(cams[2], cams[3], k3) : k2 > 0 ? camLerp(cams[1], cams[2], k2) : camLerp(cams[0], cams[1], k1);
  const tags: { at: number; ml: string; en: string; y: number }[] = [
    { at: a1, ml: "നാസിക് ജില്ല", en: "Nashik district", y: 1180 },
    { at: a2, ml: "ഇഗത്പുരി താലൂക്ക്", en: "Igatpuri taluk", y: 1300 },
    { at: a3, ml: "ടാക്കേഡ്", en: "Taked", y: 1420 },
  ];
  const bird = popIn(t, storyAt, 0.6);
  return (
    <Bg mood="map">
      <MapLayer cam={cam}>
        <Pin k="kerala" at={0} z={cam.z} label={false} />
        <Pin k="andhra" at={0} z={cam.z} label={false} />
        <Pin k="taked" at={a3} z={cam.z} label={false} glow={1} />
        {/* district rings */}
        {k1 > 0 && <circle cx={PX("nashik")[0]} cy={PX("nashik")[1]} r={34} fill="none" stroke={GOLD} strokeWidth={3 / cam.z} strokeDasharray={`${8 / cam.z} ${6 / cam.z}`} opacity={k1 * (1 - k3)} />}
        {k2 > 0 && <circle cx={PX("igatpuri")[0]} cy={PX("igatpuri")[1]} r={14} fill="none" stroke={CREAM} strokeWidth={3 / cam.z} strokeDasharray={`${6 / cam.z} ${4 / cam.z}`} opacity={k2} />}
      </MapLayer>
      {tags.map((g, i) => {
        const s = popIn(t, g.at, 0.35);
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", top: g.y, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
            <div style={{ padding: "12px 34px", borderRadius: 18, background: i === 2 ? "#E8732B" : "rgba(14,10,8,0.85)", border: "4px solid #FFE3A0", textAlign: "center" }}>
              <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: i === 2 ? 64 : 50, color: CREAM, lineHeight: 1.1 }}>{g.ml}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 24, letterSpacing: "0.16em", color: "#fff" }}>{g.en.toUpperCase()}</div>
            </div>
          </div>
        );
      })}
      {bird > 0 && (
        <div style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, bird) }}>
          <JatayuBird x={540} y={700} s={0.55 * bird} lying cut={1} />
        </div>
      )}
      {tags.map((g, i) => (
        <Sfx key={i} at={g.at} src={SFX.pop} vol={0.3} />
      ))}
    </Bg>
  );
};

// 8 / 9 / 13 / 23 · placePhoto: a real place photo with a slow push-in; optional feather, stamp, title
const PlacePhoto: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const key = s_(props, "photo", "earth") as PhotoKey;
  const tag = s_(props, "tag", "");
  const tagEn = s_(props, "tagEn", "");
  const stamp = s_(props, "stamp", "");
  const stampEn = s_(props, "stampEn", "");
  const stampAt = n(props, "stampAt", dur - 1.2);
  const featherAt = n(props, "featherAt", -1);
  const title = s_(props, "title", "");
  const titleAt = n(props, "titleAt", 0.8);
  const pose = s_(props, "pose", "pointing") as AnyPose;
  const src = IMG[key]();
  const k = ramp(t, 0, dur, Easing.linear);
  const fk = featherAt >= 0 ? ramp(t, featherAt, featherAt + 1.8, Easing.inOut(Easing.sin)) : 0;
  const tagS = popIn(t, 0.5, 0.4);
  return (
    <Bg mood={key === "taked" ? "dusk" : "map"}>
      {src && <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.25, filter: "blur(18px)", transform: "scale(1.2)" }} />}
      <Photo src={src} x={540} y={900} w={920} h={980} zoom={k} fallback={FALLBACK[key]} />
      {tag && tagS > 0 && (
        <div style={{ position: "absolute", left: 90, top: 1300, transform: `scale(${tagS})`, transformOrigin: "0 50%", display: "flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 999, background: "rgba(14,10,8,0.85)", border: `4px solid ${GOLD}` }}>
          <svg width={40} height={52} viewBox="-26 -80 52 82">
            <path d="M0,0 C-14,-24 -26,-36 -26,-52 A26,26 0 1,1 26,-52 C26,-36 14,-24 0,0 Z" fill="#E53935" stroke="#fff" strokeWidth={4} />
          </svg>
          <div>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 44, color: CREAM, lineHeight: 1.1 }}>{tag}</div>
            {tagEn && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: "#fff" }}>{tagEn.toUpperCase()}</div>}
          </div>
        </div>
      )}
      {featherAt >= 0 && t > featherAt && <Feather x={540 + Math.sin(fk * 8) * 120 * (1 - fk)} y={380 + fk * 560} s={1} rot={Math.sin(fk * 8) * 50} gold={fk >= 1} />}
      {title && <Headline ml={title} y={1060} s={popIn(t, titleAt, 0.5)} size={120} />}
      {stamp && <StampText text={stamp} en={stampEn} x={540} y={1140} at={stampAt} color={GOLD} />}
      <Danish m={{ pose, x: 900, y: 1930, h: 440, enter: "slideR", at: 0.2, flip: true }} />
      {stamp && <Sfx at={stampAt} src={SFX.stamp} vol={0.4} />}
      {title && <Sfx at={titleAt} src={SFX.bell} vol={0.3} alt={SFX.chime} />}
    </Bg>
  );
};

// 10 · sculptureScale: tiny Danish next to the giant sculpture; a clapperboard snaps in on "cinema"
const SculptureScale: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const sizeAt = n(props, "sizeAt", 0.6);
  const cinemaAt = n(props, "cinemaAt", dur - 1.5);
  const src = IMG.earth2();
  const clap = popIn(t, cinemaAt, 0.4);
  const snap = t > cinemaAt + 0.35 ? 0 : t > cinemaAt ? -24 * (1 - (t - cinemaAt) / 0.35) : -24;
  const ruler = ramp(t, sizeAt, sizeAt + 0.8);
  return (
    <Bg mood="map">
      <Photo src={src} x={540} y={860} w={980} h={860} zoom={ramp(t, 0, dur, Easing.linear)} fallback={FALLBACK.earth} />
      {/* size ruler */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={80} y1={1330} x2={80 + 920 * ruler} y2={1330} stroke={GOLD} strokeWidth={6} />
        <line x1={80} y1={1310} x2={80} y2={1350} stroke={GOLD} strokeWidth={6} />
        {ruler >= 1 && <line x1={1000} y1={1310} x2={1000} y2={1350} stroke={GOLD} strokeWidth={6} />}
      </svg>
      {ruler > 0.6 && (
        <div style={{ position: "absolute", top: 1360, left: 0, right: 0, textAlign: "center", opacity: (ruler - 0.6) / 0.4 }}>
          <span style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 58, color: CREAM }}>കൂറ്റൻ ശിൽപ്പം</span>
          <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 26, letterSpacing: "0.16em", color: "#fff" }}>A GIANT SCULPTURE</div>
        </div>
      )}
      <Danish m={{ pose: "curious", x: 150, y: 1310, h: 200, enter: "pop", at: sizeAt }} />
      {clap > 0 && (
        <div style={{ position: "absolute", left: 660, top: 1520, width: 330, transform: `scale(${clap}) rotate(8deg)` }}>
          <svg width={330} height={260} viewBox="0 0 330 260">
            <g transform={`rotate(${snap} 10 70)`}>
              <rect x={10} y={30} width={310} height={44} fill="#222" />
              {new Array(6).fill(0).map((_, i) => (
                <path key={i} d={`M${20 + i * 52},30 L${50 + i * 52},30 L${30 + i * 52},74 L${0 + i * 52},74 Z`} fill="#fff" />
              ))}
            </g>
            <rect x={10} y={74} width={310} height={170} rx={8} fill="#222" />
            <text x={165} y={180} textAnchor="middle" fontFamily="'Anek Malayalam'" fontWeight={800} fontSize={54} fill="#fff">സിനിമ</text>
          </svg>
        </div>
      )}
      <Sfx at={cinemaAt + 0.3} src={SFX.clap} vol={0.5} alt={SFX.stamp} />
    </Bg>
  );
};

// 11 · directorSculptor: Guru poster → Rajeev Anchal → a chisel line draws the sculpture
const DirectorSculptor: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const guruAt = n(props, "guruAt", 0.3);
  const nameAt = n(props, "nameAt", 1.8);
  const sculptAt = n(props, "sculptAt", Math.max(nameAt + 1, dur - 2.4));
  const g = popIn(t, guruAt, 0.45);
  const p = popIn(t, nameAt, 0.45);
  const draw = ramp(t, sculptAt, sculptAt + 1.6);
  return (
    <Bg mood="dusk">
      {g > 0 && (
        <div style={{ position: "absolute", left: 70, top: 470, width: 400, height: 560, transform: `scale(${g}) rotate(-4deg)` }}>
          <Photo src={IMG.guru()} x={200} y={280} w={400} h={560} fallback={FALLBACK.guru} radius={12} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 48, color: GOLD }}>ഗുരു (1997)</div>
        </div>
      )}
      {p > 0 && (
        <div style={{ position: "absolute", left: 590, top: 500, width: 420, height: 520, transform: `scale(${p}) rotate(3deg)` }}>
          <Photo src={IMG.rajeev()} x={210} y={260} w={420} h={520} fallback={FALLBACK.rajeev} radius={12} />
          <div style={{ position: "absolute", left: -40, right: -40, top: 550, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 50, color: CREAM }}>രാജീവ് അഞ്ചൽ</div>
          <div style={{ position: "absolute", left: -40, right: -40, top: 612, textAlign: "center", fontFamily: fonts.latin, fontWeight: 700, fontSize: 24, letterSpacing: "0.16em", color: "#fff" }}>RAJEEV ANCHAL</div>
        </div>
      )}
      {p > 0 && g > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M480,760 C520,720 560,720 590,750" stroke={GOLD} strokeWidth={6} fill="none" strokeDasharray="12 8" opacity={p} />
        </svg>
      )}
      {draw > 0 && (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform="translate(540,1420) scale(1.25)" style={{ filter: "drop-shadow(0 0 14px rgba(255,200,80,0.9))" }}>
              <path d="M-300,40 C-200,-20 -100,-40 0,-20 C120,0 240,-100 330,-160 C280,-50 220,30 120,70 C40,100 -160,90 -300,40 Z M-300,40 C-280,-20 -230,-40 -210,-10" stroke={GOLD} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={`${draw} 1`} />
            </g>
          </svg>
          <div style={{ position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 60, color: CREAM, opacity: draw }}>
            സംവിധായകൻ <span style={{ color: GOLD }}>→</span> ശിൽപി
            <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 26, letterSpacing: "0.16em", color: "#fff" }}>DIRECTOR → SCULPTOR</div>
          </div>
        </>
      )}
      <Sfx at={guruAt} src={SFX.pop} vol={0.35} />
      <Sfx at={nameAt} src={SFX.pop} vol={0.35} />
      <Sfx at={sculptAt} src={SFX.chime} vol={0.35} />
    </Bg>
  );
};

// 14 / 20 · ramaFinds: dusk; Rama walks in and kneels beside the wounded Jatayu
const RamaFinds: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const walkAt = n(props, "walkAt", 0.3);
  const kneelAt = n(props, "kneelAt", Math.max(walkAt + 1.4, dur - 1.6));
  const place = s_(props, "place", "");
  const walk = ramp(t, walkAt, kneelAt, Easing.out(Easing.quad));
  const kneel = ramp(t, kneelAt, kneelAt + 0.4);
  const halo = ramp(t, kneelAt + 0.2, kneelAt + 1.2);
  const ref = IMG.ramaJatayu();
  return (
    <Bg mood="dusk">
      {ref && <Img src={staticFile(ref)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.18, filter: "blur(4px)" }} />}
      {/* sun + rocks */}
      <div style={{ position: "absolute", left: 540 - 220, top: 760, width: 440, height: 440, borderRadius: "50%", background: "radial-gradient(circle, #FFD27A, #FF8A3C 60%, transparent 70%)", opacity: 0.85 }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0,1180 C120,1080 260,1100 340,1150 C420,1060 560,1040 660,1120 C760,1060 920,1080 1080,1150 L1080,1920 L0,1920 Z" fill="#3A1A2A" />
        <path d="M0,1400 C300,1350 700,1370 1080,1340 L1080,1920 L0,1920 Z" fill="#1E0C18" />
      </svg>
      <div style={{ position: "absolute", left: 300 - 200, top: 1270, width: 400, height: 260, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,210,120,${0.5 * halo}), transparent)` }} />
      <JatayuBird x={330} y={1400} s={0.85} lying cut={1} headUp={halo} />
      <Rama x={980 - walk * 400} y={1500} h={560} kneel={kneel} flip />
      {place && (
        <div style={{ position: "absolute", left: 60, top: 1640, fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color: CREAM, opacity: popIn(t, 0.6) }}>📍 {place}</div>
      )}
      <Sfx at={kneelAt + 0.2} src={SFX.chime} vol={0.3} />
    </Bg>
  );
};

// 15–17 · wordSplit: "ലേ പക്ഷി" → Rise + Bird → ലേപാക്ഷി signboard
const WordSplit: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = s_(props, "mode", "say");
  if (mode === "say") {
    const sayAt = n(props, "sayAt", 1.4);
    const b = popIn(t, sayAt, 0.45);
    return (
      <Bg mood="dusk">
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M0,1400 C300,1350 700,1370 1080,1340 L1080,1920 L0,1920 Z" fill="#1E0C18" />
        </svg>
        <JatayuBird x={320} y={1420} s={0.75} lying cut={1} />
        <Rama x={760} y={1520} h={520} kneel={1} flip />
        {b > 0 && (
          <div style={{ position: "absolute", left: 140, top: 520, width: 800, transform: `scale(${b})`, transformOrigin: "80% 100%" }}>
            <div style={{ background: "#FFF4DC", border: "8px solid #140A0C", borderRadius: 60, padding: "40px 30px", textAlign: "center", boxShadow: "0 14px 0 rgba(0,0,0,0.3)" }}>
              <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 150, color: "#B8461E", lineHeight: 1.05 }}>"ലേ പക്ഷി"</div>
              <div style={{ fontFamily: "'Noto Sans Telugu', sans-serif", fontWeight: 700, fontSize: 64, color: INK, marginTop: 6 }}>లే పక్షి</div>
            </div>
            <svg width={800} height={120} style={{ display: "block" }}>
              <path d="M560,0 L640,110 L660,0 Z" fill="#FFF4DC" stroke="#140A0C" strokeWidth={8} strokeLinejoin="round" />
              <rect x={548} y={-8} width={124} height={14} fill="#FFF4DC" />
            </svg>
          </div>
        )}
        <Sfx at={sayAt} src={SFX.pop} vol={0.4} />
      </Bg>
    );
  }
  if (mode === "meaning") {
    const teluguAt = n(props, "teluguAt", 0.6);
    const riseAt = n(props, "riseAt", 1.6);
    const birdAt = n(props, "birdAt", 2.4);
    const split = ramp(t, 0.2, 0.7, Easing.out(Easing.back(1.4)));
    const r = popIn(t, riseAt, 0.4);
    const bd = popIn(t, birdAt, 0.4);
    const lift = ramp(t, riseAt, riseAt + 1.0);
    const tile = (txt: string, x: number, color: string) => (
      <div style={{ position: "absolute", left: x - 200, top: 560, width: 400, textAlign: "center", padding: "26px 0", background: color, border: "8px solid #140A0C", borderRadius: 30, fontFamily: fonts.ml, fontWeight: 900, fontSize: 130, color: "#FFF4DC", lineHeight: 1.1, boxShadow: "0 12px 0 rgba(0,0,0,0.35)" }}>{txt}</div>
    );
    return (
      <Bg mood="dusk">
        <div style={{ position: "absolute", top: 440, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 48, color: CREAM, opacity: popIn(t, teluguAt) }}>
          തെലുങ്കിൽ <span style={{ fontFamily: fonts.latin, fontSize: 30, letterSpacing: "0.14em" }}>· IN TELUGU</span>
        </div>
        {tile("ലേ", 540 - 230 * split, "#B8461E")}
        {tile("പക്ഷി", 540 + 230 * split, "#2B6CB0")}
        {r > 0 && (
          <div style={{ position: "absolute", left: 310 - 220, top: 830, width: 440, textAlign: "center", transform: `scale(${r})` }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 64, color: GOLD }}>എഴുന്നേൽക്കൂ</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.16em", color: "#fff" }}>RISE</div>
          </div>
        )}
        {bd > 0 && (
          <div style={{ position: "absolute", left: 770 - 220, top: 830, width: 440, textAlign: "center", transform: `scale(${bd})` }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 64, color: GOLD }}>പക്ഷീ</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.16em", color: "#fff" }}>O BIRD</div>
          </div>
        )}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M0,1500 C300,1450 700,1470 1080,1440 L1080,1920 L0,1920 Z" fill="#1E0C18" />
        </svg>
        <JatayuBird x={540} y={1440 - lift * 40} s={0.85} lying={lift < 0.5} cut={1} headUp={lift} />
        <Sfx at={riseAt} src={SFX.pop} vol={0.35} />
        <Sfx at={birdAt} src={SFX.pop} vol={0.35} />
      </Bg>
    );
  }
  // merge: ലേ + പക്ഷി slide together into a village signboard
  const mergeAt = n(props, "mergeAt", 0.4);
  const boardAt = n(props, "boardAt", mergeAt + 0.9);
  const m = ramp(t, mergeAt, mergeAt + 0.6, Easing.inOut(Easing.cubic));
  const board = popIn(t, boardAt, 0.5);
  return (
    <Bg mood="map">
      {board <= 0 && (
        <>
          <div style={{ position: "absolute", left: 540 - 230 + 140 * m - 200, top: 640, width: 400, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 140, color: "#FF9A5A" }}>ലേ</div>
          <div style={{ position: "absolute", left: 540 + 230 - 140 * m - 200, top: 640, width: 400, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 140, color: "#7AB8FF" }}>പക്ഷി</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 110, color: GOLD, opacity: 1 - m }}>+</div>
        </>
      )}
      {board > 0 && (
        <div style={{ position: "absolute", left: 140, top: 560, width: 800, transform: `scale(${board})`, transformOrigin: "50% 100%" }}>
          <div style={{ background: "#1E7D3A", border: "10px solid #FFF4DC", borderRadius: 26, padding: "34px 0", textAlign: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 150, color: "#FFF4DC", lineHeight: 1.05 }}>ലേപാക്ഷി</div>
            <div style={{ fontFamily: "'Noto Sans Telugu', sans-serif", fontWeight: 700, fontSize: 56, color: "#FFF4DC" }}>లేపాక్షి</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.3em", color: "#FFF4DC" }}>LEPAKSHI</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "0 160px" }}>
            <div style={{ width: 26, height: 420, background: "#5A3A20" }} />
            <div style={{ width: 26, height: 420, background: "#5A3A20" }} />
          </div>
        </div>
      )}
      <Danish m={{ pose: "presenting", x: 880, y: 1930, h: 480, enter: "slideR", at: 0.2, flip: true }} />
      <Sfx at={mergeAt + 0.55} src={SFX.pop} vol={0.35} />
      <Sfx at={boardAt} src={SFX.chime} vol={0.4} />
    </Bg>
  );
};

// 21 · arrowSpring: Rama shoots an arrow into the ground; water bursts up for Jatayu
const ArrowSpring: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const shootAt = n(props, "shootAt", 1.0);
  const springAt = n(props, "springAt", Math.max(shootAt + 0.6, dur - 1.8));
  const fly = ramp(t, shootAt, shootAt + 0.3, Easing.in(Easing.quad));
  const ax = 330 + fly * 260;
  const ay = 1030 + fly * 380;
  const w = ramp(t, springAt, springAt + 0.6, Easing.out(Easing.cubic));
  const draw = t < shootAt ? ramp(t, 0.2, shootAt) : 0;
  return (
    <Bg mood="dusk">
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0,1400 C300,1360 700,1380 1080,1350 L1080,1920 L0,1920 Z" fill="#3A1E14" />
        <path d="M0,1520 C300,1500 700,1510 1080,1490 L1080,1920 L0,1920 Z" fill="#1E0C08" />
        {/* the crack */}
        {t > shootAt + 0.3 && <path d="M590,1420 L560,1460 L600,1480 L570,1530 M590,1420 L630,1450 L610,1490" stroke="#140A0C" strokeWidth={8} fill="none" />}
      </svg>
      <Rama x={230} y={1420} h={560} draw={draw} />
      {t >= shootAt && t < shootAt + 0.3 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={ax - 90} y1={ay - 130} x2={ax} y2={ay} stroke="#F5E6C8" strokeWidth={8} />
          <path d={`M${ax},${ay} l-24,-6 l10,-22 Z`} fill={GOLD} />
        </svg>
      )}
      {t >= shootAt + 0.3 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={500} y1={1290} x2={590} y2={1420} stroke="#F5E6C8" strokeWidth={8} />
        </svg>
      )}
      {/* water column + droplets */}
      {w > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="wtr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6FBFF" />
              <stop offset="100%" stopColor="#3AA7D8" />
            </linearGradient>
          </defs>
          <path d={`M560,1430 C${555 - 10 * Math.sin(t * 12)},${1430 - 500 * w} ${625 + 10 * Math.sin(t * 12)},${1430 - 500 * w} 620,1430 Z`} fill="url(#wtr)" opacity={0.92} />
          {new Array(26).fill(0).map((_, i) => {
            const ph = ((t - springAt) * (0.8 + random(`d${i}`) * 0.6) + random(`dp${i}`)) % 1;
            const dir = (random(`dx${i}`) - 0.5) * 2;
            const x = 590 + dir * 260 * ph;
            const y = 1430 - 520 * w * (4 * ph * (1 - ph)) - 20;
            return <circle key={i} cx={x} cy={y} r={6 + random(`dr${i}`) * 8} fill="#BFF0FF" opacity={0.9} />;
          })}
          <ellipse cx={590} cy={1440} rx={160 * w} ry={26 * w} fill="#3AA7D8" opacity={0.7} />
        </svg>
      )}
      <JatayuBird x={850} y={1410} s={0.7} lying cut={1} headUp={w} flip />
      <Sfx at={shootAt} src={SFX.arrow} vol={0.5} />
      <Sfx at={springAt} src={SFX.splash} vol={0.5} alt={SFX.whoosh} />
    </Bg>
  );
};

// 22 · lastRites: a lamp is lit; a single golden feather rises into the stars (quiet, respectful)
const LastRites: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const lightAt = n(props, "lightAt", 0.6);
  const rise = ramp(t, lightAt + 0.4, dur, Easing.inOut(Easing.sin));
  return (
    <Bg mood="night">
      <GodRays x={540} y={1300} color="255,190,90" strength={0.45 * ramp(t, lightAt, lightAt + 0.8)} count={7} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0,1500 C300,1470 700,1480 1080,1460 L1080,1920 L0,1920 Z" fill="#0E0A18" />
      </svg>
      <Diya x={540} y={1520} w={140} lit={ramp(t, lightAt, lightAt + 0.3)} />
      <Feather x={540 + Math.sin(rise * 6) * 60} y={1240 - rise * 760} s={0.9} rot={Math.sin(rise * 6) * 25} gold opacity={rise > 0 ? 1 : 0} />
      <Sfx at={lightAt} src={SFX.match} vol={0.35} />
      <Sfx at={lightAt + 0.4} src={SFX.bell} vol={0.25} />
    </Bg>
  );
};

/** Clay diya with a flickering flame. (x, y) = bottom centre. */
const Diya: React.FC<{ x: number; y: number; w: number; lit?: number }> = ({ x, y, w, lit = 1 }) => {
  const t = useT();
  const fl = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29);
  const sway = 4 * Math.sin(t * 6);
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x - w, top: y - h * 2.2, width: w * 2, height: h * 2.2 }}>
      {lit > 0 && <div style={{ position: "absolute", left: w * 0.1 - w, top: -w * 1.2, width: w * 3.8, height: w * 3.8, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,190,80,${0.55 * lit}), rgba(255,140,40,${0.15 * lit}) 55%, transparent)` }} />}
      <svg width={w * 2} height={h * 2.2} viewBox="-100 -150 200 220" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {lit > 0 && (
          <g transform={`scale(${lit})`}>
            <path d={`M0,-8 C-22,-30 -14,-70 ${sway},-${105 * fl} C14,-70 22,-30 0,-8 Z`} fill="#FFB12B" />
            <path d={`M0,-10 C-11,-28 -7,-52 ${sway * 0.6},-${74 * fl} C7,-52 11,-28 0,-10 Z`} fill="#FFF2B0" />
          </g>
        )}
        <path d="M-92,-8 Q-80,58 0,62 Q80,58 92,-8 Q60,10 0,12 Q-60,10 -92,-8 Z" fill="#B5502A" />
        <path d="M-92,-8 Q-60,10 0,12 Q60,10 92,-8 Q60,-22 0,-22 Q-60,-22 -92,-8 Z" fill="#7A2E14" />
      </svg>
    </div>
  );
};

// 24 · threePlaces: three photo cards deal in, "3 places · 3 legends"
const ThreePlaces: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = [n(props, "c1At", 0.3), n(props, "c2At", 0.6), n(props, "c3At", 0.9)];
  const legendsAt = n(props, "legendsAt", dur - 1.6);
  const cards: { key: PhotoKey; ml: string; en: string; color: string }[] = [
    { key: "earth", ml: "ചടയമംഗലം", en: "Kerala", color: PIN_COLORS.kerala },
    { key: "lepakshi", ml: "ലേപാക്ഷി", en: "Andhra", color: PIN_COLORS.andhra },
    { key: "taked", ml: "ടാക്കേഡ്", en: "Maharashtra", color: PIN_COLORS.maha },
  ];
  const l1 = popIn(t, a[0], 0.4);
  const l2 = popIn(t, legendsAt, 0.4);
  return (
    <Bg mood="map">
      {cards.map((c, i) => {
        const s = popIn(t, a[i], 0.4);
        if (s <= 0) return null;
        const x = 200 + i * 340;
        return (
          <div key={i} style={{ position: "absolute", left: x - 150, top: 760 + (i === 1 ? -40 : 0), width: 300, transform: `scale(${s}) rotate(${(i - 1) * 5}deg)` }}>
            <div style={{ width: 300, height: 400, borderRadius: 22, overflow: "hidden", border: `6px solid ${c.color}`, boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>{IMG[c.key]() ? <Img src={staticFile(IMG[c.key]()!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : FALLBACK[c.key]}</div>
            <div style={{ textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 40, color: CREAM, marginTop: 12 }}>{c.ml}</div>
            <div style={{ textAlign: "center", fontFamily: fonts.latin, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: "#fff" }}>{c.en.toUpperCase()}</div>
          </div>
        );
      })}
      <Headline ml="3 സ്ഥലങ്ങൾ" en="3 places" y={470} s={l1} size={110} />
      <Headline ml="3 ഐതിഹ്യങ്ങൾ" en="3 different legends" y={1340} s={l2} size={100} color={CREAM} />
      {a.map((x, i) => (
        <Sfx key={i} at={x} src={SFX.pop} vol={0.3} />
      ))}
      <Sfx at={legendsAt} src={SFX.chime} vol={0.35} />
    </Bg>
  );
};

// 25 · valmikiBook: the palm-leaf Ramayana opens; Danish wonders
const ValmikiBook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const openAt = n(props, "openAt", 0.9);
  const open = ramp(t, openAt, openAt + 0.7, Easing.out(Easing.back(1.3)));
  const v = IMG.valmiki();
  return (
    <Bg mood="night">
      {v && <Photo src={v} x={540} y={760} w={560} h={640} zoom={ramp(t, 0, dur)} radius={300} border="6px solid rgba(255,220,160,0.6)" />}
      <GodRays x={540} y={1200} color="255,210,130" strength={0.5 * open} count={8} />
      <div style={{ position: "absolute", left: 540 - 300, top: 1100, width: 600, height: 300 }}>
        <PalmLeafBook open={open} glow={open} />
      </div>
      <div style={{ position: "absolute", top: 1420, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 70, color: GOLD, opacity: open }}>
        വാല്മീകി രാമായണം
        <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 26, letterSpacing: "0.16em", color: "#fff" }}>WHAT DOES IT SAY?</div>
      </div>
      <Danish m={{ pose: "thinking", x: 880, y: 1930, h: 420, enter: "slideR", at: 0.2, flip: true }} />
      <Sfx at={openAt} src={SFX.page} vol={0.45} alt={SFX.whoosh} />
    </Bg>
  );
};

// 27 · verdict: "UNCONFIRMED" over the three places; Jack's KERALA sign droops (callback to shot 4)
const Verdict: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const stampAt = n(props, "stampAt", dur - 2.2);
  const droop = ramp(t, stampAt + 0.2, stampAt + 0.8, Easing.out(Easing.bounce));
  const cam = camLerp(FULL, { x: 560, y: 980, z: 1.15 }, ramp(t, 0, dur));
  return (
    <Bg mood="map">
      <MapLayer cam={cam}>
        <Pin k="kerala" at={0} z={cam.z} q={1} />
        <Pin k="andhra" at={0} z={cam.z} q={1} />
        <Pin k="maha" at={0} z={cam.z} q={1} />
      </MapLayer>
      <StampText text="ഉറപ്പില്ല" en="NOT HISTORICALLY PROVEN" x={540} y={600} at={stampAt} size={110} />
      {/* Jack with his drooping sign */}
      <div style={{ position: "absolute", left: 360, top: 1350, transform: `rotate(${-6 + droop * 50}deg)`, transformOrigin: "50% 100%" }}>
        <div style={{ padding: "10px 26px", background: "#FFF4DC", border: "6px solid #140A0C", borderRadius: 18, fontFamily: fonts.ml, fontWeight: 900, fontSize: 56, color: "#1E7D3A" }}>കേരളം!</div>
        <div style={{ width: 14, height: 160, background: "#7A4A20", margin: "0 auto" }} />
      </div>
      <Jack m={{ poses: [{ at: 0, pose: "overconfident" }, { at: stampAt + 0.2, pose: "gaveup" }], x: 220, y: 1930, h: 600, enter: "slideL", at: 0.2 }} />
      <Sfx at={stampAt} src={SFX.stamp} vol={0.5} />
    </Bg>
  );
};

// 29 · oneThing: lights drop, a spotlight snaps onto Danish
const OneThing: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const lightAt = n(props, "lightAt", 0.6);
  const l = ramp(t, lightAt, lightAt + 0.15);
  return (
    <AbsoluteFill style={{ background: "#050304" }}>
      <AbsoluteFill style={{ background: `radial-gradient(30% 50% at 50% 70%, rgba(255,220,150,${0.45 * l}), transparent 75%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: l }}>
        <path d="M480,0 L600,0 L900,1800 L180,1800 Z" fill="rgba(255,230,170,0.12)" />
        <ellipse cx={540} cy={1800} rx={360} ry={50} fill="rgba(255,230,170,0.25)" />
      </svg>
      {l > 0 && <Danish m={{ pose: "confident", x: 540, y: 1820, h: 760, enter: "pop", at: lightAt }} />}
      <Headline ml="ഒരു കാര്യം ഉറപ്പ്" en="One thing is certain" y={520} s={popIn(t, lightAt + 0.2, 0.4)} size={96} />
      <Sfx at={lightAt} src={SFX.tick} vol={0.5} alt={SFX.stamp} />
    </AbsoluteFill>
  );
};

// 30 / 31 · goldenJatayu: the three pins glow, gold lines join them into a Jatayu with wings spread,
// then the golden bird lifts off the map and soars (answers the fall of shot 2)
const GoldenJatayu: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = s_(props, "mode", "form");
  const courageAt = n(props, "courageAt", dur * 0.6);
  const sacrificeAt = n(props, "sacrificeAt", -1);
  if (mode === "form") {
    const linkAt = n(props, "linkAt", 0.5);
    const birdAt = n(props, "birdAt", 1.6);
    const link = ramp(t, linkAt, linkAt + 0.9);
    const bird = ramp(t, birdAt, birdAt + 1.2);
    const [kx, ky] = PX("kerala");
    const [ax, ay] = PX("andhra");
    const [mx_, my_] = PX("maha");
    const cam = camLerp(FULL, { x: 560, y: 980, z: 1.1 }, ramp(t, 0, dur));
    return (
      <Bg mood="gold">
        <MapLayer cam={cam} fade={1 - bird * 0.4}>
          <Pin k="kerala" at={0} z={cam.z} label={false} glow={1} gold={link} />
          <Pin k="andhra" at={0} z={cam.z} label={false} glow={1} gold={link} />
          <Pin k="maha" at={0} z={cam.z} label={false} glow={1} gold={link} />
          {link > 0 && (
            <path d={`M${kx},${ky} L${ax},${ay} L${mx_},${my_} Z`} stroke={GOLD} strokeWidth={6 / cam.z} fill={`rgba(255,200,80,${0.15 * link})`} pathLength={1} strokeDasharray={`${link} 1`} style={{ filter: "drop-shadow(0 0 10px rgba(255,200,80,0.9))" }} />
          )}
        </MapLayer>
        {bird > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: bird }}>
            <JatayuBird x={560} y={960} s={1.45 * (0.8 + 0.2 * bird)} gold={bird} flap={0.5 + 0.1 * Math.sin(t * 2)} />
          </div>
        )}
        <Headline ml="ധീരത" en="Courage" y={1380} s={popIn(t, courageAt, 0.5)} size={150} />
        <Sfx at={linkAt} src={SFX.chime} vol={0.35} />
        <Sfx at={birdAt - 1.0} src={SFX.rise} vol={0.4} alt={SFX.sting} />
      </Bg>
    );
  }
  // fly
  const liftAt = n(props, "liftAt", 0.3);
  const lift = ramp(t, liftAt, dur, Easing.in(Easing.quad));
  const flap = 0.5 + 0.5 * Math.sin(t * 7);
  return (
    <Bg mood="gold">
      <GodRays x={540} y={300} color="255,220,140" strength={0.9} count={10} />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 20%, rgba(255,230,160,${0.3 + 0.3 * lift}), transparent)` }} />
      <JatayuBird x={540 + Math.sin(t * 1.4) * 30} y={980 - lift * 700} s={1.45 - lift * 0.5} gold={1} flap={flap} rot={-12} />
      <Particles count={40} color="255,220,140" size={[2, 6]} seed="gj-fly" speed={1.5} glow rise />
      <Headline ml="ധീരത" en="Courage" y={1240} s={popIn(t, courageAt, 0.5)} size={130} />
      {sacrificeAt >= 0 && <Headline ml="ത്യാഗം" en="Sacrifice" y={1460} s={popIn(t, sacrificeAt, 0.5)} size={130} color={CREAM} />}
      <Sfx at={liftAt} src={SFX.wing} vol={0.4} alt={SFX.whoosh} />
      <Sfx at={courageAt} src={SFX.chime} vol={0.35} />
      {sacrificeAt >= 0 && <Sfx at={sacrificeAt} src={SFX.chime} vol={0.35} />}
    </Bg>
  );
};

// 32 · jatayuComment: visual-only comment ask — which of the three have you visited?
const JatayuComment: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const titleAt = n(props, "titleAt", 0.2);
  const chipsAt = n(props, "chipsAt", 0.8);
  const buttonAt = n(props, "buttonAt", Math.max(1.6, dur - 1.6));
  const tap = buttonAt + 0.6;
  const press = t > tap && t < tap + 0.25 ? 0.9 : 1;
  const chips = [
    { ml: "ചടയമംഗലം", color: PIN_COLORS.kerala },
    { ml: "ലേപാക്ഷി", color: PIN_COLORS.andhra },
    { ml: "ടാക്കേഡ്", color: PIN_COLORS.maha },
  ];
  return (
    <Bg mood="gold">
      <Headline ml="നിങ്ങൾ ഏത് സ്ഥലം കണ്ടിട്ടുണ്ട്?" en="Which one have you visited?" y={420} s={popIn(t, titleAt, 0.45)} size={66} color={CREAM} />
      {chips.map((c, i) => {
        const s = popIn(t, chipsAt + i * 0.25, 0.35);
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 200, top: 680 + i * 150, width: 680, transform: `scale(${s})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#FFF8E8", borderRadius: 26, padding: "16px 24px", border: "4px solid #140A0C", boxShadow: "0 8px 0 rgba(0,0,0,0.25)" }}>
              <div style={{ width: 54, height: 54, borderRadius: "50%", background: c.color, flexShrink: 0 }} />
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 50, color: INK }}>{c.ml}</div>
            </div>
          </div>
        );
      })}
      {(() => {
        const s = popIn(t, buttonAt, 0.4);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 220, top: 1170, transform: `scale(${s * press})`, display: "flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 999, background: "linear-gradient(90deg, #FF8A1E, #E8336D)", border: "5px solid #fff", boxShadow: "0 0 40px rgba(255,120,80,0.6)" }}>
            <svg width={56} height={56} viewBox="0 0 24 24">
              <path d="M4,4 H20 V16 H9 L4,20 Z" fill="#fff" />
            </svg>
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 52, color: "#fff" }}>കമന്റ് ചെയ്യൂ</div>
          </div>
        );
      })()}
      <Danish m={{ pose: "pointing", x: 840, y: 1930, h: 520, enter: "slideR", at: 0.1, flip: true }} />
      {chips.map((_, i) => (
        <Sfx key={i} at={chipsAt + i * 0.25} src={SFX.pop} vol={0.25} />
      ))}
      <Sfx at={tap} src={SFX.pop} vol={0.4} />
    </Bg>
  );
};

export const JATAYU_SCENES = {
  skyBattle: SkyBattle,
  wingFall: WingFall,
  whereQuestion: WhereQuestion,
  jackKerala: JackKerala,
  indiaPins: IndiaPins,
  caseFile: CaseFile,
  mapFly: MapFly,
  mapZoom: MapZoom,
  placePhoto: PlacePhoto,
  beliefRock: PlacePhoto,
  sculptureScale: SculptureScale,
  directorSculptor: DirectorSculptor,
  ramaFinds: RamaFinds,
  wordSplit: WordSplit,
  arrowSpring: ArrowSpring,
  lastRites: LastRites,
  threePlaces: ThreePlaces,
  valmikiBook: ValmikiBook,
  verdict: Verdict,
  oneThing: OneThing,
  goldenJatayu: GoldenJatayu,
  jatayuComment: JatayuComment,
} as const;
