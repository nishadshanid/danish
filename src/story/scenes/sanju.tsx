import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, ramp, useT } from "../../world25/Stage";
import { Frame, Media, Sfx, has, popIn } from "./ronaldo";
import type { SceneProps } from "./index";
import { INDIA_STATES } from "../../data/india-states";
import { KERALA_MAP } from "../../data/kerala-map";

/* Sanju Samson birthday tribute (sanju): a cinematic, letterboxed photo film. Navy + India blue + gold.
   Colour arc: warm → grey (the wait) → black + heartbeat → colour floods back (the three knocks) → gold → warm.
   Danish appears only in the hook and "think about it"; no Jack. Every `at` is seconds from shot start. */

const NAVY = "#06101F";
const BLUE = "#1E63D0";
const GOLD = "#F5C542";
const CREAM = "#FFF6E6";
const RED = "#E8463C";
const GREEN = "#3CC46A";
const DANISH_GOLD = "rgba(255,190,40,0.8)";

const n = (props: Record<string, unknown>, k: string, d: number) => (typeof props[k] === "number" ? (props[k] as number) : d);
const s_ = (props: Record<string, unknown>, k: string, d: string) => (typeof props[k] === "string" ? (props[k] as string) : d);
const pick = (...c: string[]) => c.find((p) => has(p)) ?? undefined;
const P = (f: string) => `sanju/${f}`;
/** The Real-ESRGAN upscale (public/sanju/up/<name>.png, made by scripts/upscale-photos.py) wins when it exists. */
const U = (f: string) => pick(`sanju/up/${f.replace(/\.(jpe?g|webp|png)$/i, "")}.png`, P(f));
const IMG = {
  mohanlal: () => U("mohanlal.jpg"),
  mammootty: () => U("mammootty.jpg"),
  hero: () => U("Sanju hero portrait in India blue, best quality.jpg"),
  coast: () => U("Vizhinjam Pulluvila coast.jpg"),
  child1: () => U("childhood early cricket photo 1.jpg"),
  child2: () => U("childhood early cricket photo 2.jpeg"),
  debut: () => U("2015 debut photo.webp"),
  bench: () => U("sanju bench.jpeg"),
  bench2: () => U("sanju bench 2.jpg"),
  squad1: () => U("2024 World Cup squad with the trophy 1.jpeg"),
  squad2: () => U("2024 World Cup squad with the trophy 2.jpeg"),
  wi: () => U("2026 WC: 97* vs West Indies .webp"),
  wi2: () => U("2026 WC: 97* vs West Indies  2.jpeg"),
  eng: () => U("89 vs England.jpeg"),
  nz: () => U("89 vs New Zealand final.jpeg"),
  liftIndia: () => U("Trophy lift 2026 India.webp"),
  liftSanju: () => U("Trophy lift 2026 Sanju.jpeg"),
  pot: () => U("Player of the Tournament.jpeg"),
  fans: () => U("Kerala fans.jpeg"),
  fans2: () => U("Kerala fans 2.jpeg"),
  family: () => U("sanju family photo.jpeg"),
  family2: () => U("Sanju family photo 2.jpeg"),
  clipWI: () => pick(P("clips/2026 WC: 97* vs West Indies.mp4")),
  clipENG: () => pick(P("clips/89 vs England.mp4")),
  clipNZ: () => pick(P("clips/89 vs New Zealand final.mp4")),
  clipMedal: () => pick(P("clips/Sanju world cup medal.mp4")),
};
const SFX = {
  pop: "audio/sfx/pop.wav",
  whoosh: "audio/sfx/whoosh.wav",
  chime: "audio/sfx/chime.wav",
  stamp: "audio/sfx/stamp.wav",
  impact: "audio/sfx/impact.wav",
  thud: "audio/sfx/thud.wav",
  rise: "audio/sfx/rise.wav",
  tick: "audio/sfx/tick.wav",
  heartbeat: "audio/sfx/heartbeat.wav",
  crowd: "audio/sfx/crowd.wav",
  sting: "audio/sfx/sting.wav",
};

const Danish: React.FC<{ pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; at?: number; enter?: "pop" | "rise" | "slideR" | "slideL" | "none" }> = ({ pose, poses, x, y, h, flip, at = 0.15, enter = "rise" }) => (
  <Mascot who="danish" pose={pose} poses={poses} x={x} y={y} h={h} flip={flip} enter={enter} enterAt={at} glow={DANISH_GOLD} />
);

// ─── shared look ─────────────────────────────────────────────────────────────
/** The film frame: a dark background, children, then letterbox bars and a soft vignette. */
const Film: React.FC<{ children?: React.ReactNode; bg?: string; bars?: number; vignette?: number; shake?: number }> = ({ children, bg = NAVY, bars = 90, vignette = 0.55, shake = 0 }) => {
  const t = useT();
  const sx = shake ? Math.sin(t * 73) * 14 * shake : 0;
  const sy = shake ? Math.cos(t * 59) * 10 * shake : 0;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${1 + 0.02 * shake})` }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,${vignette}))`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bars, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bars, background: "#000" }} />
    </AbsoluteFill>
  );
};

/** Full-bleed photo with a slow Ken-Burns push (zoom from → to over the shot). */
const Full: React.FC<{ src?: string; clip?: string; clipFrom?: number; clipSec?: number; clipPos?: string; dur: number; from?: number; to?: number; pos?: string; filter?: string; opacity?: number }> = ({ src, clip, clipFrom, clipSec, clipPos, dur, from = 1.04, to = 1.14, pos = "50% 20%", filter, opacity = 1 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ opacity }}>
      <Media src={src} clip={clip} clipFrom={clipFrom} clipSec={clipSec} clipPos={clipPos} pos={pos} zoom={from + (to - from) * Math.min(1, t / Math.max(0.1, dur))} filter={filter} />
    </AbsoluteFill>
  );
};

/** Lower-third caption: a gold bar, Malayalam line, small English line. */
const Lower: React.FC<{ ml: string; en?: string; at?: number; y?: number; size?: number; color?: string; inset?: [number, number] }> = ({ ml, en, at = 0.3, y = 1300, size = 64, color = CREAM, inset = [0, 160] }) => {
  const t = useT();
  const k = ramp(t, at, at + 0.45, Easing.out(Easing.cubic));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 70 + inset[0], right: 70 + inset[1], top: y, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      <div style={{ width: 120 * k, height: 8, background: GOLD, borderRadius: 4, marginBottom: 14, boxShadow: `0 0 16px ${GOLD}88` }} />
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.2, color, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 28, letterSpacing: "0.2em", color: GOLD, textTransform: "uppercase", marginTop: 6, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>{en}</div>}
    </div>
  );
};

/** Big centred title with glow. */
const Title: React.FC<{ ml: string; en?: string; y: number; at: number; size?: number; color?: string; glow?: string; font?: string }> = ({ ml, en, y, at, size = 110, color = CREAM, glow = GOLD, font }) => {
  const t = useT();
  const s = popIn(t, at, 0.45);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, textAlign: "center", transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ fontFamily: font ?? fonts.ml, fontWeight: 900, fontSize: size, lineHeight: 1.15, color, textShadow: `0 0 24px ${glow}99, 0 0 70px ${glow}55, 0 8px 0 rgba(0,0,0,0.45)` }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.22em", color: GOLD, textTransform: "uppercase", marginTop: 10, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>{en}</div>}
    </div>
  );
};

/** Rubber stamp that slams in (Latin text, Malayalam sub). */
const Stamp: React.FC<{ text: string; sub?: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number }> = ({ text, sub, x, y, at, rot = -8, color = RED, size = 100 }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.16);
  const sc = 2.2 - 1.2 * Easing.out(Easing.cubic)(p);
  const shake = p >= 1 && t - at < 0.4 ? Math.sin((t - at) * 90) * 6 * (1 - (t - at) / 0.4) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc}) translateX(${shake}px)`, opacity: Math.min(1, p * 2), zIndex: 6 }}>
      <div style={{ border: `10px solid ${color}`, borderRadius: 18, padding: "4px 30px", background: "rgba(10,8,12,0.35)", textAlign: "center", boxShadow: `0 0 40px ${color}66` }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: size, letterSpacing: "0.08em", color, lineHeight: 1.05 }}>{text}</div>
        {sub && <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size * 0.4, color }}>{sub}</div>}
      </div>
    </div>
  );
};

/** Rolling number. */
const Counter: React.FC<{ from: number; to: number; at: number; len: number; t: number; suffix?: string; size?: number; color?: string; y: number; glow?: boolean }> = ({ from, to, at, len, t, suffix = "", size = 300, color = CREAM, y, glow }) => {
  const k = t < at ? 0 : Easing.out(Easing.cubic)(Math.min(1, (t - at) / len));
  const v = Math.round(from + (to - from) * k);
  const hit = t > at + len && t < at + len + 0.25 ? 1 - (t - at - len) / 0.25 : 0;
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: size, lineHeight: 1, color, transform: `scale(${1 + 0.12 * hit})`, textShadow: glow ? `0 0 ${30 + 40 * hit}px ${GOLD}AA, 0 10px 0 rgba(0,0,0,0.5)` : "0 10px 0 rgba(0,0,0,0.5)" }}>
      {v}
      {suffix}
    </div>
  );
};

/** Rain streaks (grey mood). */
const Rain: React.FC<{ k: number }> = ({ k }) => {
  const t = useT();
  if (k <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.5 * k }}>
      {new Array(90).fill(0).map((_, i) => {
        const x = (i * 131) % 1140;
        const y = ((t * 1500 + i * 211) % 2100) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 60} stroke="#BFD0E8" strokeWidth={3} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** The real map: every state from the Wikimedia "States and UTs of India" SVG (CC BY-SA 4.0), Kerala in gold.
    Positioned so Kerala's centre sits at (x, y); `zoom` pushes in on Kerala; `draw` strokes the borders in. */
const KL_C = { x: 461, y: 1607 };
const KL_PIN = { x: 503, y: 1718 }; // Vizhinjam / Thiruvananthapuram, in the SVG's units
export const IndiaMap: React.FC<{ x: number; y: number; w: number; draw: number; kerala: number; zoom?: number; opacity?: number; pin?: number; rays?: number }> = ({ x, y, w, draw, kerala, zoom = 1, opacity = 1, pin = 0, rays = 0 }) => {
  const t = useT();
  const [, , vw, vh] = INDIA_STATES.viewBox.split(" ").map(Number);
  const h = (w * vh) / vw;
  const sc = w / vw;
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  if (opacity <= 0) return null;
  return (
    <svg width={w} height={h} viewBox={INDIA_STATES.viewBox} style={{ position: "absolute", left: x - KL_C.x * sc, top: y - KL_C.y * sc, overflow: "visible", opacity }}>
      <g transform={`translate(${KL_C.x},${KL_C.y}) scale(${zoom}) translate(${-KL_C.x},${-KL_C.y})`}>
        {INDIA_STATES.paths.map((p) => {
          const k = p.id === "kl";
          return (
            <path
              key={p.id}
              d={p.d}
              transform={p.transform || undefined}
              pathLength={1}
              fill={k ? GOLD : "#13244A"}
              fillOpacity={k ? kerala : 0.85 * draw}
              stroke={k ? "#FFE48A" : "#7FA6F0"}
              strokeWidth={(k ? 2.2 : 1.1) / zoom}
              strokeOpacity={k ? 0.95 : 0.55}
              strokeDasharray={1}
              strokeDashoffset={1 - draw}
              strokeLinejoin="round"
              style={k && kerala > 0 ? { filter: `drop-shadow(0 0 ${6 * pulse}px rgba(245,197,66,0.9))` } : undefined}
            />
          );
        })}
        {rays > 0 &&
          new Array(14).fill(0).map((_, i) => {
            const a = (i / 14) * Math.PI * 2 + t * 0.15;
            const len = (900 * rays * (0.6 + 0.4 * Math.sin(t * 2 + i))) / zoom;
            return <line key={i} x1={KL_PIN.x} y1={KL_PIN.y} x2={KL_PIN.x + Math.cos(a) * len} y2={KL_PIN.y + Math.sin(a) * len} stroke={GOLD} strokeWidth={2 / zoom} strokeLinecap="round" opacity={0.5 * rays} />;
          })}
        {pin > 0 && (
          <g transform={`translate(${KL_PIN.x},${KL_PIN.y})`} opacity={pin}>
            <circle r={(10 + 8 * pulse) / zoom} fill={GOLD} opacity={0.25} />
            <circle r={3.2 / zoom} fill="#FFF3C4" />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Kerala in detail: the 14 districts from the Wikimedia "Kerala administrative divisions" SVG (CC BY-SA 3.0). */
const KM_PIN = { x: 1930, y: 2890 };
const KeralaMap: React.FC<{ x: number; y: number; h: number; opacity: number; pin?: number; rays?: number; label?: number }> = ({ x, y, h, opacity, pin = 0, rays = 0, label = 0 }) => {
  const t = useT();
  const w = h * 0.9;
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  const fills = ["#17305E", "#1C396F", "#122750"];
  if (opacity <= 0) return null;
  const districts = KERALA_MAP.paths.filter((p) => !!p.fill && (p.fill as string) !== "none" && (p.fill as string) !== "#000000");
  const lines = KERALA_MAP.paths.filter((p) => !p.fill || (p.fill as string) === "none");
  return (
    <svg width={w} height={h} viewBox={KERALA_MAP.viewBox} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, overflow: "visible", opacity }}>
      {rays > 0 &&
        new Array(16).fill(0).map((_, i) => {
          const a = (i / 16) * Math.PI * 2 + t * 0.15;
          const len = 2600 * rays * (0.6 + 0.4 * Math.sin(t * 2 + i));
          return <line key={i} x1={KM_PIN.x} y1={KM_PIN.y} x2={KM_PIN.x + Math.cos(a) * len} y2={KM_PIN.y + Math.sin(a) * len} stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={0.5 * rays} />;
        })}
      <g style={{ filter: "drop-shadow(0 0 22px rgba(245,197,66,0.55))" }}>
        {districts.map((p, i) => (
          <path key={p.id} d={p.d} transform={p.transform || undefined} fill={fills[i % 3]} stroke={GOLD} strokeWidth={4} strokeOpacity={0.9} strokeLinejoin="round" />
        ))}
      </g>
      {lines.map((p) => (
        <path key={p.id} d={p.d} transform={p.transform || undefined} fill="none" stroke="#FFE48A" strokeWidth={3} strokeOpacity={0.75} />
      ))}
      {pin > 0 && (
        <g transform={`translate(${KM_PIN.x},${KM_PIN.y})`} opacity={pin}>
          <circle r={70 + 50 * pulse} fill={GOLD} opacity={0.25} />
          <circle r={26} fill="#FFF3C4" stroke={GOLD} strokeWidth={10} />
        </g>
      )}
      {label > 0 && (
        <text x={KM_PIN.x - 110} y={KM_PIN.y - 150} textAnchor="end" fontFamily={fonts.ml} fontWeight={800} fontSize={190} fill={CREAM} opacity={label} style={{ paintOrder: "stroke fill", stroke: "#06101F", strokeWidth: 30 }}>
          തിരുവനന്തപുരം
        </text>
      )}
    </svg>
  );
};

/** Night-stadium backdrop: a dark bowl of lights. */
const Stadium: React.FC<{ dim?: number; tint?: string }> = ({ dim = 0, tint = "#0D2246" }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 50% 38%, ${tint}, ${NAVY} 70%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(140).fill(0).map((_, i) => (
          <circle key={i} cx={(i * 97) % 1080} cy={120 + ((i * 173) % 700)} r={1 + (i % 3) * 0.8} fill="#DCE8FF" opacity={0.12 + 0.25 * Math.abs(Math.sin(t * 3 + i * 0.7))} />
        ))}
        {[180, 900].map((x, i) => (
          <g key={i}>
            <rect x={x - 70} y={150} width={140} height={34} rx={8} fill="#E8F0FF" opacity={0.9} />
            <polygon points={`${x - 70},184 ${x + 70},184 ${x + 300 * (i ? -1 : 1) + 340 * (i ? 1 : 0) * 0},1100 ${x - 300 * (i ? -1 : 1)},1100`} fill="rgba(220,235,255,0.07)" />
          </g>
        ))}
      </svg>
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(3,6,14,${dim})` }} />}
    </AbsoluteFill>
  );
};

/** Opponent badge. */
const Badge: React.FC<{ code: string; name: string; x: number; y: number; at: number; color: string }> = ({ code, name, x, y, at, color }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, display: "flex", alignItems: "center", gap: 16, background: "rgba(0,0,0,0.55)", border: `3px solid ${color}`, borderRadius: 60, padding: "10px 28px 10px 12px" }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 24, color: "#fff" }}>{code}</div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.1em", color: CREAM, textTransform: "uppercase" }}>{name}</div>
    </div>
  );
};

// ─── 1 · keralaToWorld: the real map draws in, Kerala lights up, the camera pushes into Kerala, rays spread ──
const KeralaToWorld: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const raysAt = n(props, "raysAt", 1.4);
  const draw = ramp(t, 0.1, 1.0);
  const kerala = ramp(t, 0.7, 1.1);
  const push = ramp(t, raysAt - 0.2, raysAt + 1.1, Easing.inOut(Easing.cubic));
  const zoom = 1 + 3.4 * push;
  const detail = ramp(t, raysAt + 0.55, raysAt + 1.0);
  const rays = ramp(t, raysAt + 0.9, raysAt + 2.0);
  const cx = 540;
  const cy = 770;
  return (
    <Film>
      <Stadium dim={0.35} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={cx} cy={cy} rx={430} ry={400} fill="rgba(30,99,208,0.08)" stroke="rgba(120,160,255,0.25)" strokeWidth={2} />
        {rays > 0 &&
          new Array(10).fill(0).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.3;
            const r = 430 + (i % 3) * 50;
            const s = popIn(t, raysAt + 1.2 + i * 0.1, 0.3);
            return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r * 0.9} r={9 * s} fill={GOLD} opacity={0.85} />;
          })}
      </svg>
      <IndiaMap x={cx} y={cy} w={720} draw={draw} kerala={kerala} zoom={zoom} opacity={1 - detail} pin={kerala} />
      <KeralaMap x={cx} y={cy} h={600} opacity={detail} pin={1} rays={rays} label={ramp(t, raysAt + 1.1, raysAt + 1.5)} />
      <Particles count={30} color="255,215,120" size={[1, 3]} seed="kw" glow rise speed={0.6} />
      <Lower ml="ലോകം മുഴുവൻ അറിയുന്ന മലയാളി?" en="Known to the whole world?" at={0.4} y={1300} inset={[0, 360]} />
      <Danish poses={[{ at: 0, pose: "curious" }, { at: raysAt, pose: "pointing" }]} x={880} y={1900} h={440} flip at={0.2} />
      <Sfx at={0.15} src={SFX.tick} vol={0.25} />
      <Sfx at={raysAt} src={SFX.rise} vol={0.35} />
    </Film>
  );
};

// ─── 2/3 · guessFaces: Mohanlal, Mammootty… or someone else? ─────────────────
const GuessFaces: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const tease = props.tease === true;
  const lalAt = n(props, "lalAt", 0.3);
  const mamAt = n(props, "mamAt", 1.3);
  const qAt = n(props, "qAt", 2.4);
  const out = tease ? ramp(t, 0.1, 0.7, Easing.in(Easing.cubic)) : 0;
  const grow = tease ? ramp(t, 0.4, 1.6, Easing.out(Easing.cubic)) : 0;
  const crack = tease ? ramp(t, Math.max(0.8, dur - 1.6), dur) : 0;
  const qs = tease ? 1 : popIn(t, qAt, 0.45);
  const qx = tease ? 880 - 340 * grow : 880;
  const qy = tease ? 800 + 40 * grow : 800;
  const qw = tease ? 300 + 260 * grow : 300;
  return (
    <Film>
      <Stadium dim={0.45} />
      {tease && <GodRays x={540} y={qy} color="255,215,120" strength={1.6 * crack} count={11} />}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-520 * out}px)`, opacity: 1 - out }}>
        <Frame x={200} y={800} w={300} h={380} at={tease ? 0 : lalAt} src={IMG.mohanlal()} pos="50% 15%" label="ലാലേട്ടൻ" border={CREAM} rot={-4} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${520 * out}px)`, opacity: 1 - out }}>
        <Frame x={540} y={800} w={300} h={380} at={tease ? 0 : mamAt} src={IMG.mammootty()} pos="50% 15%" label="മമ്മൂക്ക" border={CREAM} rot={3} />
      </div>
      {qs > 0 && (
        <div style={{ position: "absolute", left: qx - qw / 2, top: qy - qw * 0.62, width: qw, height: qw * 1.24, transform: `scale(${Math.min(1, qs)}) rotate(${tease ? 0 : -3}deg)`, opacity: Math.min(1, qs * 1.5), borderRadius: 26, overflow: "hidden", background: "#0B1326", border: `8px solid ${GOLD}`, boxShadow: `0 22px 40px rgba(0,0,0,0.6), 0 0 ${40 + 120 * crack}px rgba(245,197,66,${0.35 + 0.5 * crack})` }}>
          <svg viewBox="0 0 100 124" width="100%" height="100%">
            <circle cx={50} cy={46} r={22} fill="#1B2E52" />
            <path d="M12,124 C14,92 30,78 50,78 C70,78 86,92 88,124 Z" fill="#1B2E52" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: qw * 0.6, color: GOLD, textShadow: `0 0 30px ${GOLD}AA`, opacity: 1 - crack }}>?</div>
          {crack > 0 && <AbsoluteFill style={{ background: `rgba(255,240,200,${crack * 0.9})` }} />}
        </div>
      )}
      {!tease && <Lower ml="ലാലേട്ടൻ? മമ്മൂക്ക? മറ്റാരെങ്കിലും?" en="Lalettan? Mammookka? Someone else?" at={lalAt} y={1300} size={56} inset={[0, 360]} />}
      {tease && <Lower ml="എനിക്ക് തോന്നുന്നത് മറ്റൊരാളാണ്…" en="I think it's someone else…" at={0.3} y={1300} size={56} inset={[0, 360]} />}
      <Danish poses={tease ? [{ at: 0, pose: "thinking" }, { at: 0.9, pose: "pointing" }] : [{ at: 0, pose: "thinking" }]} x={880} y={1900} h={400} at={0.1} flip />
      {!tease && <Sfx at={lalAt} src={SFX.pop} vol={0.35} />}
      {!tease && <Sfx at={mamAt} src={SFX.pop} vol={0.35} />}
      {!tease && <Sfx at={qAt} src={SFX.pop} vol={0.4} />}
      {tease && <Sfx at={Math.max(0.8, dur - 1.6)} src={SFX.rise} vol={0.45} />}
    </Film>
  );
};

// ─── 4 · heroReveal: light burst → Sanju, the name slams ────────────────────
const HeroReveal: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const slamAt = n(props, "slamAt", 0.5);
  const flash = t < 0.5 ? 1 - t / 0.5 : 0;
  const z = 1.3 - 0.22 * ramp(t, 0, 1.2, Easing.out(Easing.cubic));
  const blur = 18 * (1 - ramp(t, 0, 0.7));
  const k = t < slamAt ? 0 : Math.min(1, (t - slamAt) / 0.18);
  const sc = 2.2 - 1.2 * Easing.out(Easing.cubic)(k);
  const shake = t > slamAt && t < slamAt + 0.4 ? 1 - (t - slamAt) / 0.4 : 0;
  const glow = 0.6 + 0.4 * Math.sin(t * 3);
  return (
    <Film shake={shake * 0.6} vignette={0.7}>
      <AbsoluteFill style={{ filter: `blur(${blur}px)` }}>
        <Media src={IMG.hero()} pos="50% 12%" zoom={z} filter="brightness(0.95) contrast(1.05)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.1), transparent 30%, transparent 55%, rgba(0,0,0,0.85) 85%)" }} />
      <GodRays x={540} y={700} color="255,215,120" strength={0.7 * (1 - t / dur) + 0.3} count={11} />
      <Particles count={60} color="255,215,120" size={[1.5, 4]} seed="hero" glow rise speed={1.4} />
      {t >= slamAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", transform: `scale(${sc})`, opacity: Math.min(1, k * 2) }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 132, lineHeight: 1.1, color: CREAM, textShadow: `0 0 ${30 * glow}px ${GOLD}AA, 0 0 80px ${GOLD}55, 0 10px 0 rgba(0,0,0,0.5)` }}>സഞ്ജു സാംസൺ</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 54, letterSpacing: "0.3em", color: GOLD, marginTop: 8, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>SANJU SAMSON</div>
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,244,214,${flash})` }} />}
      {t > slamAt && t < slamAt + 0.2 && <AbsoluteFill style={{ background: `rgba(255,244,214,${0.7 * (1 - (t - slamAt) / 0.2)})` }} />}
      <Sfx at={slamAt} src={SFX.impact} vol={0.6} />
      <Sfx at={slamAt + 0.05} src={SFX.crowd} vol={0.35} />
    </Film>
  );
};

// ─── 5 · riseFromCoast: the camera climbs from the coast to the stadium ──────
const RiseFromCoast: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const climb = ramp(t, 0.3, Math.max(1.5, dur - 0.6), Easing.inOut(Easing.cubic));
  const H = 3300;
  const y = -(H - 1920) * climb;
  const path = ramp(t, 0.5, Math.max(1.6, dur - 0.4));
  const topAt = n(props, "topAt", dur * 0.55);
  return (
    <Film>
      <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: H }}>
        {/* top: the stadium */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1500, overflow: "hidden" }}>
          <Media src={IMG.fans()} pos="50% 40%" zoom={1.12} filter="brightness(0.95)" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 60%, #06101F 100%)" }} />
        </div>
        {/* bottom: the coast */}
        <div style={{ position: "absolute", left: 0, top: 1700, width: 1080, height: 1600, overflow: "hidden" }}>
          <Media src={IMG.coast()} pos="50% 60%" zoom={1.1} filter="brightness(0.85) saturate(0.9)" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #06101F 0%, transparent 35%)" }} />
        </div>
        {/* gold path */}
        <svg width={1080} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M300,2900 C600,2600 200,2200 540,1900 C860,1600 400,1200 540,700" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeDasharray={3200} strokeDashoffset={3200 * (1 - path)} opacity={0.9} style={{ filter: `drop-shadow(0 0 12px ${GOLD})` }} />
        </svg>
        <Frame x={740} y={2520} w={420} h={320} at={0.2} src={IMG.child2()} pos="50% 30%" label="വിഴിഞ്ഞം" border={CREAM} rot={-5} bob={false} />
        <Frame x={330} y={1700} w={400} h={300} at={0.9} src={IMG.child1()} pos="50% 20%" border={CREAM} rot={4} bob={false} />
      </div>
      <Particles count={24} color="255,215,120" size={[1, 3]} seed="rise" glow rise speed={0.8} />
      <Lower ml="വിഴിഞ്ഞത്തുനിന്ന് ക്രിക്കറ്റ് ലോകത്തിന്റെ നെറുകയിലേക്ക്" en="From Vizhinjam to the top of the world" at={topAt} y={1260} size={46} inset={[0, 440]} />
      <Sfx at={0.5} src={SFX.rise} vol={0.3} />
    </Film>
  );
};

// ─── 6 · debutCard: 2015, debut at 20 ────────────────────────────────────────
const DebutCard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const yearAt = n(props, "yearAt", 0.5);
  const ageAt = n(props, "ageAt", 1.6);
  return (
    <Film>
      <Stadium dim={0.2} />
      <Frame x={540} y={840} w={860} h={640} at={0.1} src={IMG.debut()} pos="50% 30%" border={CREAM} kb={t / dur} bob={false} />
      <Stamp text="2015" sub="അരങ്ങേറ്റം" x={300} y={1130} at={yearAt} color={GOLD} size={120} rot={-8} />
      <Stamp text="AGE 20" sub="ഇരുപതാം വയസ്സിൽ" x={790} y={1170} at={ageAt} color={CREAM} size={84} rot={5} />
      <Lower ml="ഇന്ത്യൻ ടീമിനുവേണ്ടി അരങ്ങേറ്റം" en="India debut · 2015" at={0.4} y={1300} size={56} />
      <Sfx at={yearAt} src={SFX.stamp} vol={0.5} />
      <Sfx at={ageAt} src={SFX.stamp} vol={0.4} />
    </Film>
  );
};

// ─── 7 · waitingYears: the years tick by, colour drains ──────────────────────
const WaitingYears: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const fromAt = n(props, "fromAt", 0.8);
  const years = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];
  const step = Math.max(0.25, (dur - fromAt - 0.6) / years.length);
  const drain = ramp(t, fromAt, dur - 0.3);
  return (
    <Film>
      <AbsoluteFill style={{ filter: `grayscale(${drain}) brightness(${1 - 0.4 * drain})` }}>
        <Stadium dim={0.35} />
        <Full src={IMG.debut()} dur={dur} from={1.1} to={1.22} pos="50% 30%" filter="brightness(0.6)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.3), transparent 30%, transparent 60%, rgba(0,0,0,0.85))" }} />
      {/* timeline */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={90} y1={1080} x2={990} y2={1080} stroke="rgba(255,255,255,0.3)" strokeWidth={4} />
        {years.map((yr, i) => {
          const s = popIn(t, fromAt + i * step, 0.3);
          const x = 110 + (i / (years.length - 1)) * 860;
          return (
            <g key={yr} opacity={Math.min(1, s)}>
              <circle cx={x} cy={1080} r={10 * s} fill={CREAM} />
              <text x={x} y={1140} textAnchor="middle" fontFamily={fonts.latin} fontWeight={800} fontSize={34} fill={CREAM} opacity={0.9}>{yr}</text>
            </g>
          );
        })}
      </svg>
      {/* hourglass */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540,820)" opacity={0.95}>
          <path d="M-70,-120 L70,-120 L10,0 L70,120 L-70,120 L-10,0 Z" fill="none" stroke={CREAM} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M-58,-110 L58,-110 L0,${-110 + 100 * drain} Z`} fill={GOLD} opacity={0.9} />
          <path d={`M-62,114 L62,114 L0,${114 - 90 * drain} Z`} fill={GOLD} opacity={0.9} />
          <line x1={0} y1={-10} x2={0} y2={110} stroke={GOLD} strokeWidth={4} strokeDasharray="6 10" strokeDashoffset={-t * 120} />
        </g>
      </svg>
      <Lower ml="തന്റെതായ ഒരു സ്ഥാനം കണ്ടെത്താൻ വർഷങ്ങളോളം കാത്തിരിപ്പ്…" en="Years of waiting for a place of his own" at={0.3} y={1300} size={54} />
      {years.map((yr, i) => (
        <Sfx key={yr} at={fromAt + i * step} src={SFX.tick} vol={0.3} />
      ))}
    </Film>
  );
};

// ─── 8 · inOutIn: in the team, out, back in ──────────────────────────────────
const InOutIn: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const inAt = n(props, "inAt", 0.4);
  const outAt = n(props, "outAt", 1.3);
  const backAt = n(props, "backAt", 2.3);
  const kin = ramp(t, inAt, inAt + 0.5, Easing.out(Easing.back(1.4)));
  const kout = ramp(t, outAt, outAt + 0.5, Easing.in(Easing.cubic));
  const kback = ramp(t, backAt, backAt + 0.5, Easing.out(Easing.back(1.4)));
  const x = -760 + 760 * kin + 900 * kout - 900 * kback;
  const gray = kout * (1 - kback);
  return (
    <Film>
      <Stadium dim={0.3} />
      {/* door frame */}
      <div style={{ position: "absolute", left: 540 - 330, top: 440, width: 660, height: 760, border: `12px solid ${BLUE}`, borderRadius: 20, boxShadow: `inset 0 0 80px rgba(30,99,208,0.35), 0 0 40px rgba(30,99,208,0.35)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.3em", color: "#8FB4FF" }}>TEAM INDIA</div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${x}px)` }}>
        <Frame x={540} y={820} w={480} h={600} at={0} src={IMG.bench2()} pos="50% 25%" border={CREAM} gray={gray} bob={false} />
      </div>
      <Stamp text="IN" sub="ടീമിൽ" x={300} y={600} at={inAt + 0.4} color={GREEN} size={96} rot={-10} />
      <Stamp text="OUT" sub="പുറത്ത്" x={790} y={620} at={outAt + 0.3} color={RED} size={96} rot={8} />
      <Stamp text="IN" sub="വീണ്ടും" x={540} y={1120} at={backAt + 0.4} color={GREEN} size={110} rot={-6} />
      <Lower ml="ടീമിൽ വന്നു, പുറത്തായി, വീണ്ടും തിരിച്ചുവന്നു" en="In, out, back in again" at={0.3} y={1300} size={54} />
      <Sfx at={inAt + 0.4} src={SFX.stamp} vol={0.45} />
      <Sfx at={outAt + 0.3} src={SFX.thud} vol={0.5} />
      <Sfx at={backAt + 0.4} src={SFX.stamp} vol={0.45} />
    </Film>
  );
};

// ─── 9 · greyBench: talent, no chances ───────────────────────────────────────
const GreyBench: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const drain = ramp(t, 0, 1.2);
  return (
    <Film vignette={0.85}>
      <AbsoluteFill style={{ filter: `grayscale(${0.6 + 0.4 * drain}) brightness(${0.75 - 0.2 * drain})` }}>
        <Full src={IMG.bench2()} dur={dur} from={1.08} to={1.2} pos="50% 30%" />
      </AbsoluteFill>
      <Rain k={drain} />
      <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 50% 40%, transparent, rgba(0,0,0,${0.75 * drain}))` }} />
      <Lower ml="ഒരുപാട് കഴിവുണ്ടായിട്ടും… അവസരങ്ങൾക്കായി കാത്തിരിപ്പ്" en="So much talent · so few chances" at={0.4} y={1300} size={54} color="#D8DEE8" />
    </Film>
  );
};

// ─── 10/11 · squad2024: in the World Cup squad… matches played: 0 ───────────
const Squad2024: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const zero = props.zero === true;
  const ringAt = n(props, "ringAt", 1.4);
  const zeroAt = n(props, "zeroAt", 1.2);
  const drain = zero ? ramp(t, 0, 1.0) : 0;
  const ring = zero ? 0 : ramp(t, ringAt, ringAt + 0.6, Easing.out(Easing.cubic));
  const rx = n(props, "ringX", 540);
  const ry = n(props, "ringY", 520);
  return (
    <Film>
      <AbsoluteFill style={{ filter: `grayscale(${drain}) brightness(${1 - 0.45 * drain})` }}>
        <Full src={IMG.squad1()} dur={dur} from={zero ? 1.14 : 1.04} to={zero ? 1.22 : 1.14} pos="50% 15%" />
        {!zero && <Particles count={40} color="255,215,120" size={[2, 5]} seed="wc24" glow speed={1.2} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.2), transparent 30%, transparent 55%, rgba(0,0,0,0.85) 85%)" }} />
      {!zero && ring > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={rx} cy={ry} r={150} fill="none" stroke={GOLD} strokeWidth={10} strokeDasharray={942} strokeDashoffset={942 * (1 - ring)} transform={`rotate(-90 ${rx} ${ry})`} style={{ filter: `drop-shadow(0 0 14px ${GOLD})` }} />
        </svg>
      )}
      {!zero && <Stamp text="2024" sub="ലോകകപ്പ് ടീം" x={300} y={1150} at={0.5} color={GOLD} size={110} rot={-8} />}
      {zero && (
        <div style={{ position: "absolute", left: 120, right: 120, top: 940, background: "rgba(0,0,0,0.7)", border: `4px solid rgba(255,255,255,0.25)`, borderRadius: 20, padding: "24px 20px", textAlign: "center" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.3em", color: "#C8D0DC" }}>MATCHES PLAYED</div>
          <Counter from={5} to={0} at={zeroAt} len={0.9} t={t} size={180} color={RED} y={56} />
          <div style={{ height: 190 }} />
        </div>
      )}
      {!zero && <Lower ml="2024-ൽ ലോകകപ്പ് ടീമിൽ സഞ്ജുവും ഉണ്ടായിരുന്നു" en="In the 2024 World Cup squad" at={0.3} y={1300} size={54} />}
      {zero && <Lower ml="പക്ഷേ ഒരു മത്സരം പോലും കളിക്കാൻ അവസരം ലഭിച്ചില്ല" en="Not a single match" at={0.3} y={1300} size={54} color="#D8DEE8" />}
      {!zero && <Sfx at={0.5} src={SFX.stamp} vol={0.45} />}
      {!zero && <Sfx at={ringAt} src={SFX.chime} vol={0.3} />}
      {zero && <Sfx at={zeroAt + 0.9} src={SFX.thud} vol={0.6} />}
    </Film>
  );
};

// ─── 12 · thinkBeat: think about it… ─────────────────────────────────────────
const ThinkBeat: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <Film bg="#020408" vignette={0.9}>
      <Frame x={540} y={820} w={620} h={760} at={0} src={IMG.bench2()} pos="50% 20%" gray={0.9} kb={t / dur} border="#2A2E38" glow="rgba(0,0,0,0)" bob={false} />
      <AbsoluteFill style={{ background: `radial-gradient(60% 45% at 50% 42%, transparent, rgba(0,0,0,0.85))` }} />
      <Lower ml="ഒന്ന് ചിന്തിച്ചുനോക്കൂ…" en="Think about it" at={0.3} y={1300} size={70} color="#D8DEE8" inset={[0, 320]} />
      <Danish pose="thinking" x={880} y={1900} h={360} at={0.2} flip />
    </Film>
  );
};

// ─── 13 · medalNoStage: champion, but never played ───────────────────────────
const MedalNoStage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const swallowAt = n(props, "swallowAt", dur * 0.55);
  const sw = ramp(t, swallowAt, swallowAt + 1.0, Easing.inOut(Easing.cubic));
  const split = 540 - 540 * sw;
  return (
    <Film vignette={0.8}>
      {/* left: the celebration in colour */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(0 ${1080 - split}px 0 0)` }}>
        <Full src={IMG.squad2()} dur={dur} from={1.1} to={1.2} pos="50% 25%" />
        <Particles count={30} color="255,215,120" size={[2, 5]} seed="cel" glow speed={1.2} />
      </div>
      {/* right: the sideline in grey */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(0 0 0 ${split}px)`, filter: "grayscale(1) brightness(0.55)" }}>
        <Full src={IMG.bench2()} dur={dur} from={1.05} to={1.15} pos="42% 30%" />
      </div>
      <div style={{ position: "absolute", left: split - 4, top: 0, width: 8, height: 1920, background: GOLD, boxShadow: `0 0 20px ${GOLD}`, opacity: 1 - sw }} />
      <Rain k={sw} />
      <Lower ml="ലോകകപ്പ് ടീമിന്റെ ഭാഗമായിട്ടും… തെളിയിക്കാൻ കഴിയാതെ പോയ ഒരാൾ" en="A champion who never got to play" at={0.4} y={1300} size={52} color="#D8DEE8" />
      {/* the last beat: everything goes black and a heartbeat starts (shot 14 picks it up) */}
      <AbsoluteFill style={{ background: "#000", opacity: ramp(t, dur - 0.7, dur - 0.15) }} />
      <Sfx at={dur - 0.75} src={SFX.heartbeat} vol={0.55} />
    </Film>
  );
};

// ─── 14 · storyNotOver: black, a heartbeat, then colour cracks in ───────────
const StoryNotOver: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const crackAt = n(props, "crackAt", 1.4);
  const beat = (Math.max(0, Math.sin((t - 0.1) * Math.PI * 1.25)) ** 8) * (t < crackAt ? 1 : 0);
  const open = ramp(t, crackAt, crackAt + 0.9, Easing.out(Easing.cubic));
  const r = 60 + 1500 * open;
  const flash = t > crackAt && t < crackAt + 0.25 ? 1 - (t - crackAt) / 0.25 : 0;
  const pk = popIn(t, 0.25, 0.4);
  return (
    <Film bg="#000" bars={110} vignette={0.3} shake={flash * 0.5}>
      <AbsoluteFill style={{ background: `radial-gradient(40% 30% at 50% 50%, rgba(200,40,50,${0.25 * beat}), transparent)` }} />
      {t >= crackAt && (
        <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r}px at 540px 900px)` }}>
          <Full src={IMG.liftSanju()} dur={dur} from={1.2} to={1.1} pos="50% 20%" />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.3), transparent 35%, transparent 55%, rgba(0,0,0,0.85) 85%)" }} />
          <Particles count={60} color="255,215,120" size={[2, 5]} seed="crack" glow rise speed={1.6} />
        </div>
      )}
      {t >= crackAt && <GodRays x={540} y={900} color="255,215,120" strength={1.4 * (1 - open * 0.5)} count={13} />}
      {pk > 0 && t < crackAt + 0.3 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 840, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 150, color: "#fff", transform: `scale(${Math.min(1, pk)})`, opacity: Math.min(1, pk) * (1 - Math.max(0, (t - crackAt) / 0.3)) }}>
          പക്ഷേ…
        </div>
      )}
      <Title ml="ആ കഥ അവിടെ അവസാനിച്ചില്ല!" en="The story wasn't over" y={1180} at={crackAt + 0.25} size={92} />
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,244,214,${0.9 * flash})` }} />}
      <Sfx at={0.1} src={SFX.heartbeat} vol={0.6} />
      <Sfx at={crackAt} src={SFX.impact} vol={0.7} />
      <Sfx at={crackAt + 0.1} src={SFX.crowd} vol={0.4} />
    </Film>
  );
};

// ─── 15 · timeArrives: 11 years… 2026 ────────────────────────────────────────
const TimeArrives: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const yearAt = n(props, "yearAt", 1.8);
  const k = t < yearAt ? 0 : Math.min(1, (t - yearAt) / 0.18);
  const sc = 2.2 - 1.2 * Easing.out(Easing.cubic)(k);
  const shake = t > yearAt && t < yearAt + 0.4 ? 1 - (t - yearAt) / 0.4 : 0;
  return (
    <Film shake={shake * 0.5}>
      <Full src={IMG.fans()} dur={dur} from={1.06} to={1.18} pos="50% 35%" filter="brightness(0.9)" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35), transparent 30%, transparent 55%, rgba(0,0,0,0.85) 85%)" }} />
      <Particles count={40} color="255,215,120" size={[1.5, 4]} seed="time" glow rise speed={1.2} />
      {t < yearAt + 0.3 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", opacity: 1 - Math.max(0, (t - yearAt) / 0.3) }}>
          <Counter from={1} to={11} at={0.2} len={1.1} t={t} size={300} color={CREAM} y={0} glow />
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 70, color: GOLD, marginTop: 300, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>വർഷത്തെ കാത്തിരിപ്പ്</div>
        </div>
      )}
      {t >= yearAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", transform: `scale(${sc})`, opacity: Math.min(1, k * 2) }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 320, lineHeight: 1, color: GOLD, textShadow: `0 0 40px ${GOLD}AA, 0 12px 0 rgba(0,0,0,0.5)` }}>2026</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 70, color: CREAM, marginTop: 10, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>സഞ്ജുവിന്റെ സമയം വന്നെത്തി</div>
        </div>
      )}
      <Lower ml="പതിനൊന്ന് വർഷത്തെ കാത്തിരിപ്പിനൊടുവിൽ…" en="After eleven years · his time came" at={0.3} y={1300} size={54} />
      {new Array(11).fill(0).map((_, i) => (
        <Sfx key={i} at={0.2 + (i / 10) * 1.1} src={SFX.tick} vol={0.22} />
      ))}
      <Sfx at={yearAt} src={SFX.impact} vol={0.55} />
    </Film>
  );
};

// ─── 16–18 · knock: one innings, the score slams in ─────────────────────────
const KNOCKS = {
  wi: { score: "97", star: true, code: "WI", name: "West Indies", color: "#7A1F2B", venue: "KOLKATA · SUPER 8", clip: IMG.clipWI, photo: IMG.wi, clipFrom: 35.0, clipPos: "50% 45%" },
  eng: { score: "89", star: false, code: "ENG", name: "England", color: "#B22234", venue: "MUMBAI · SEMI-FINAL", clip: IMG.clipENG, photo: IMG.eng, clipFrom: 8.6, clipPos: "50% 40%" },
  nz: { score: "89", star: false, code: "NZ", name: "New Zealand", color: "#1F2A44", venue: "AHMEDABAD · FINAL", clip: IMG.clipNZ, photo: IMG.nz, clipFrom: 0.0, clipPos: "50% 40%" },
} as const;
type KnockKey = keyof typeof KNOCKS;

const Knock: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const key = (s_(props, "which", "wi") as KnockKey) in KNOCKS ? (s_(props, "which", "wi") as KnockKey) : "wi";
  const K = KNOCKS[key];
  const idx = n(props, "index", 1);
  const scoreAt = n(props, "scoreAt", 1.4);
  const clipSec = n(props, "clipSec", 2.6);
  const prev = (["wi", "eng", "nz"] as KnockKey[]).slice(0, idx - 1);
  const k = t < scoreAt ? 0 : Math.min(1, (t - scoreAt) / 0.16);
  const sc = 2.4 - 1.4 * Easing.out(Easing.cubic)(k);
  const shake = t > scoreAt && t < scoreAt + 0.45 ? (1 - (t - scoreAt) / 0.45) * (0.5 + 0.35 * idx) : 0;
  const flash = t > scoreAt && t < scoreAt + 0.2 ? 1 - (t - scoreAt) / 0.2 : 0;
  const glow = 0.6 + 0.4 * Math.sin(t * 4);
  return (
    <Film shake={shake} vignette={0.6}>
      <Full clip={K.clip()} src={K.photo()} clipFrom={K.clipFrom} clipSec={clipSec} clipPos={K.clipPos} dur={dur} from={1.1} to={1.18} pos="50% 20%" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45), transparent 28%, transparent 50%, rgba(0,0,0,0.85) 82%)" }} />
      {/* earlier knocks as tiles */}
      {prev.map((p, i) => (
        <div key={p} style={{ position: "absolute", left: 60 + i * 230, top: 250, width: 210, height: 120, borderRadius: 16, background: "rgba(0,0,0,0.6)", border: `3px solid ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 56, color: GOLD, lineHeight: 1 }}>
            {KNOCKS[p].score}
            {KNOCKS[p].star ? "*" : ""}
          </div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 22, letterSpacing: "0.2em", color: CREAM }}>vs {KNOCKS[p].code}</div>
        </div>
      ))}
      <Badge code={K.code} name={K.name} x={540} y={1120} at={0.25} color={K.color} />
      {t >= scoreAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", transform: `scale(${sc})`, opacity: Math.min(1, k * 2) }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 330, lineHeight: 1, color: GOLD, textShadow: `0 0 ${40 * glow}px ${GOLD}AA, 0 0 120px ${GOLD}55, 0 14px 0 rgba(0,0,0,0.5)` }}>
            {K.score}
            {K.star && <span style={{ fontSize: 200, verticalAlign: "top" }}>*</span>}
          </div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.3em", color: CREAM, marginTop: -10, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>{K.venue}</div>
        </div>
      )}
      {t >= scoreAt && <Particles count={30 + 20 * idx} color="255,215,120" size={[2, 5]} seed={`k${idx}`} glow rise speed={1.6} />}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,244,214,${0.75 * flash})` }} />}
      <Lower ml={s_(props, "ml", "")} en={s_(props, "en", "")} at={0.3} y={400} size={50} />
      <Sfx at={Math.max(0, scoreAt - 0.8)} src={SFX.rise} vol={0.35} />
      <Sfx at={scoreAt} src={SFX.impact} vol={0.5 + 0.1 * idx} />
      <Sfx at={scoreAt + 0.05} src={SFX.crowd} vol={0.3 + 0.1 * idx} />
    </Film>
  );
};

// ─── 19 · knockoutStakes: three do-or-die matches ───────────────────────────
const KnockoutStakes: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const bandAt = n(props, "bandAt", 1.2);
  const dieAt = n(props, "dieAt", 2.6);
  const band = ramp(t, bandAt, bandAt + 0.5, Easing.out(Easing.cubic));
  const pulse = 0.5 + 0.5 * Math.max(0, Math.sin(t * Math.PI * 1.5)) ** 6;
  const cards: { k: KnockKey; x: number }[] = [
    { k: "wi", x: 200 },
    { k: "eng", x: 540 },
    { k: "nz", x: 880 },
  ];
  return (
    <Film vignette={0.7}>
      <Stadium dim={0.4} tint="#2A0E16" />
      <AbsoluteFill style={{ background: `radial-gradient(60% 45% at 50% 45%, rgba(232,70,60,${0.18 * pulse}), transparent)` }} />
      {cards.map(({ k, x }, i) => (
        <Frame key={k} x={x} y={700} w={300} h={400} at={0.15 + i * 0.18} src={KNOCKS[k].photo()} pos="50% 20%" border={CREAM} rot={(i - 1) * 4} bob={false}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 64, color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>
            {KNOCKS[k].score}
            {KNOCKS[k].star ? "*" : ""}
          </div>
        </Frame>
      ))}
      {band > 0 && (
        <div style={{ position: "absolute", left: -100, top: 960, width: 1280, transform: `rotate(-5deg) scaleX(${band})`, transformOrigin: "50% 50%", background: RED, padding: "16px 0", textAlign: "center", boxShadow: `0 0 ${30 + 30 * pulse}px rgba(232,70,60,0.8)` }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 56, letterSpacing: "0.25em", color: "#fff" }}>KNOCKOUT · KNOCKOUT · KNOCKOUT</div>
        </div>
      )}
      <Stamp text="DO OR DIE" sub="തോറ്റാൽ ഇന്ത്യ പുറത്ത്" x={540} y={1190} at={dieAt} color="#FF6A5A" size={92} rot={-6} />
      <Lower ml="മൂന്നും knock-out മത്സരങ്ങൾ… തോറ്റാൽ പുറത്ത്" en="Three knockouts · lose and go home" at={0.3} y={1330} size={50} />
      <Sfx at={0.1} src={SFX.heartbeat} vol={0.45} />
      <Sfx at={dieAt} src={SFX.stamp} vol={0.55} />
    </Film>
  );
};

// ─── 20 · crownLift: the trophy, then Player of the Tournament ───────────────
const CrownLift: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const potAt = n(props, "potAt", Math.max(1.5, dur - 2.2));
  const burst = t < 0.6 ? 1 - t / 0.6 : 0;
  const pot = ramp(t, potAt, potAt + 0.5, Easing.out(Easing.back(1.3)));
  return (
    <Film vignette={0.6}>
      <Full src={IMG.liftSanju()} dur={dur} from={1.06} to={1.16} pos="50% 20%" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25), transparent 30%, transparent 50%, rgba(0,0,0,0.85) 85%)" }} />
      <GodRays x={540} y={600} color="255,215,120" strength={1.2} count={13} />
      <Particles count={90} color="255,215,120" size={[2, 7]} seed="conf" glow speed={2.2} />
      <Particles count={50} color="255,255,255" size={[2, 5]} seed="conf2" speed={2.6} />
      <Title ml="ലോക കിരീടം!" en="World Champions" y={980} at={0.3} size={120} />
      {pot > 0 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1130, transform: `translateY(${(1 - pot) * 120}px) scale(${0.8 + 0.2 * pot})`, opacity: Math.min(1, pot * 1.5), display: "flex", alignItems: "center", gap: 24, background: "rgba(0,0,0,0.72)", border: `5px solid ${GOLD}`, borderRadius: 26, padding: 16, boxShadow: `0 0 50px ${GOLD}66` }}>
          <div style={{ width: 200, height: 250, borderRadius: 14, overflow: "hidden", flex: "none" }}>
            <Media clip={IMG.clipMedal()} clipFrom={5.6} clipPos="50% 70%" src={IMG.pot()} pos="50% 10%" zoom={1.25} />
          </div>
          <div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 50, lineHeight: 1.05, color: GOLD, letterSpacing: "0.04em" }}>PLAYER OF THE TOURNAMENT</div>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color: CREAM, marginTop: 10 }}>ടൂർണമെന്റിലെ താരം · 321 റൺസ്</div>
          </div>
        </div>
      )}
      {burst > 0 && <AbsoluteFill style={{ background: `rgba(255,244,214,${0.85 * burst})` }} />}
      <Sfx at={0} src={SFX.impact} vol={0.6} />
      <Sfx at={0.05} src={SFX.crowd} vol={0.5} />
      <Sfx at={potAt} src={SFX.chime} vol={0.5} />
    </Film>
  );
};

// ─── 21 · benchToHero: the same man ─────────────────────────────────────────
const BenchToHero: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const wipeAt = n(props, "wipeAt", 1.2);
  const w = ramp(t, wipeAt, wipeAt + 1.1, Easing.inOut(Easing.cubic));
  const x = 1080 * w;
  return (
    <Film vignette={0.6}>
      <div style={{ position: "absolute", inset: 0, filter: "grayscale(1) brightness(0.55)" }}>
        <Full src={IMG.bench2()} dur={dur} from={1.1} to={1.16} pos="50% 20%" />
        <Rain k={1 - w} />
      </div>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${1080 - x}px 0 0)` }}>
        <Full src={IMG.pot()} dur={dur} from={1.12} to={1.2} pos="50% 15%" />
        <Particles count={40} color="255,215,120" size={[1.5, 4]} seed="same" glow rise speed={1.2} />
      </div>
      {w > 0 && w < 1 && <div style={{ position: "absolute", left: x - 6, top: 0, width: 12, height: 1920, background: GOLD, boxShadow: `0 0 30px ${GOLD}` }} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.2), transparent 30%, transparent 55%, rgba(0,0,0,0.85) 85%)" }} />
      <Title ml="അതേ മനുഷ്യൻ" en="The same man" y={980} at={wipeAt + 0.6} size={120} />
      <Lower ml="ഒരിക്കൽ അവസരം ലഭിക്കാതിരുന്ന അതേ മനുഷ്യൻ, ഇന്ന് ലോകകപ്പ് വിജയത്തിന്റെ നായകൻ" en="Once benched · now the hero of a World Cup" at={0.3} y={1300} size={50} />
      <Sfx at={wipeAt + 0.6} src={SFX.chime} vol={0.4} />
    </Film>
  );
};

// ─── 22 · quoteCard: some dreams take time ───────────────────────────────────
const QuoteCard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const line2At = n(props, "line2At", dur * 0.5);
  const l1 = ramp(t, 0.3, 1.0);
  const l2 = ramp(t, line2At, line2At + 0.7);
  return (
    <Film vignette={0.7}>
      <Full src={IMG.liftIndia()} dur={dur} from={1.08} to={1.18} pos="50% 40%" filter="brightness(0.55) saturate(0.8)" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.4), rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.8))" }} />
      <Particles count={40} color="255,215,120" size={[1, 3]} seed="quote" glow rise speed={0.6} />
      <div style={{ position: "absolute", left: 70, right: 230, top: 600, textAlign: "center" }}>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`, fontFamily: fonts.ml, fontWeight: 800, fontSize: 72, lineHeight: 1.3, color: CREAM, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>ചില സ്വപ്നങ്ങൾ നടക്കാൻ വൈകിയേക്കാം.</div>
        <div style={{ opacity: l1, fontFamily: fonts.latin, fontWeight: 700, fontSize: 28, letterSpacing: "0.2em", color: GOLD, marginTop: 10 }}>SOME DREAMS TAKE TIME</div>
        <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 30}px)`, fontFamily: fonts.ml, fontWeight: 800, fontSize: 72, lineHeight: 1.3, color: CREAM, marginTop: 70, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>ചില യാത്രകൾ പ്രതീക്ഷിച്ചതിലും നീണ്ടുപോയേക്കാം.</div>
        <div style={{ opacity: l2, fontFamily: fonts.latin, fontWeight: 700, fontSize: 28, letterSpacing: "0.2em", color: GOLD, marginTop: 10 }}>SOME JOURNEYS RUN LONGER THAN PLANNED</div>
      </div>
      <Sfx at={line2At} src={SFX.chime} vol={0.25} />
    </Film>
  );
};

// ─── 23 · historyWritten: history gets written ───────────────────────────────
const HistoryWritten: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const writeAt = n(props, "writeAt", 1.2);
  const w = ramp(t, writeAt, writeAt + 1.4, Easing.inOut(Easing.cubic));
  const en = ramp(t, writeAt + 1.5, writeAt + 2.0);
  const sweep = ramp(t, writeAt + 1.4, writeAt + 2.2);
  return (
    <Film vignette={0.7}>
      <Full src={IMG.liftIndia()} dur={dur} from={1.15} to={1.05} pos="50% 35%" filter="brightness(0.7)" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35), transparent 35%, transparent 50%, rgba(0,0,0,0.85) 85%)" }} />
      <Particles count={50} color="255,215,120" size={[1.5, 4]} seed="hist" glow rise speed={1} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 880, textAlign: "center" }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 112, lineHeight: 1.2, color: GOLD, clipPath: `inset(0 ${100 - 100 * w}% 0 0)`, textShadow: `0 0 30px ${GOLD}AA, 0 8px 0 rgba(0,0,0,0.5)` }}>ചരിത്രം എഴുതപ്പെടും</div>
          {w > 0 && w < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${100 * w}%`, width: 6, background: "#fff", boxShadow: `0 0 24px ${GOLD}` }} />}
          {sweep > 0 && sweep < 1 && <div style={{ position: "absolute", top: -20, bottom: -20, left: `${-20 + 140 * sweep}%`, width: "20%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", mixBlendMode: "screen" }} />}
        </div>
        <div style={{ opacity: en, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.25em", color: CREAM, marginTop: 16, textShadow: "0 3px 12px rgba(0,0,0,0.9)" }}>HISTORY GETS WRITTEN</div>
      </div>
      <Lower ml="കാത്തിരിക്കാൻ തയ്യാറുള്ളവരുടെ ജീവിതത്തിൽ…" en="For those willing to wait…" at={0.3} y={1300} size={54} />
      <Sfx at={writeAt} src={SFX.rise} vol={0.3} />
      <Sfx at={writeAt + 1.4} src={SFX.chime} vol={0.45} />
    </Film>
  );
};

// ─── 24 · keralaCelebrates: a Malayali's dream, celebrated by the world (the map returns behind the photos) ──
const KeralaCelebrates: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const popAt = n(props, "popAt", 0.3);
  const worldAt = n(props, "worldAt", dur * 0.55);
  const glow = ramp(t, worldAt, worldAt + 0.6);
  const rays = ramp(t, worldAt + 0.3, worldAt + 1.3);
  const photos = [
    { src: IMG.fans2(), x: 290, y: 520, w: 380, h: 380, rot: -5, pos: "50% 30%" },
    { src: IMG.liftIndia(), x: 790, y: 520, w: 380, h: 380, rot: 4, pos: "50% 45%" },
    { src: IMG.fans(), x: 290, y: 930, w: 380, h: 380, rot: 3, pos: "50% 40%" },
    { src: IMG.pot(), x: 790, y: 930, w: 380, h: 380, rot: -4, pos: "50% 15%" },
  ];
  return (
    <Film>
      <Stadium dim={0.25} tint="#1A2E5A" />
      <IndiaMap x={540} y={1000} w={760} draw={1} kerala={0.4 + 0.6 * glow} opacity={0.6 + 0.4 * glow} pin={glow} rays={rays} />
      <Particles count={60} color="255,215,120" size={[2, 6]} seed="kc" glow speed={1.8} />
      {photos.map((p, i) => (
        <Frame key={i} x={p.x} y={p.y} w={p.w} h={p.h} at={popAt + i * 0.22} src={p.src} pos={p.pos} rot={p.rot} border={CREAM} bob={false} />
      ))}
      <Lower ml="ഒരു മലയാളിയുടെ സ്വപ്നം, ലോകം മുഴുവൻ ആഘോഷിച്ച കഥ" en="A Malayali's dream the world celebrated" at={0.3} y={1300} size={54} />
      {photos.map((_, i) => (
        <Sfx key={i} at={popAt + i * 0.22} src={SFX.pop} vol={0.3} />
      ))}
      <Sfx at={worldAt} src={SFX.rise} vol={0.35} />
    </Film>
  );
};

// ─── 25/26 · birthdayHero: happy birthday, Sanju ─────────────────────────────
const Heart: React.FC<{ x: number; y: number; size: number; at: number }> = ({ x, y, size, at }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  const beat = 1 + 0.08 * Math.max(0, Math.sin((t - at) * Math.PI * 2.2)) ** 4;
  return (
    <svg width={size} height={size} viewBox="-50 -45 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s * beat})`, filter: "drop-shadow(0 0 18px rgba(255,80,100,0.8))" }}>
      <path d="M0,38 C-40,10 -46,-22 -24,-34 C-10,-41 0,-30 0,-22 C0,-30 10,-41 24,-34 C46,-22 40,10 0,38 Z" fill="#FF4D6A" />
    </svg>
  );
};

const BirthdayHero: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const en = props.en === true;
  const wishAt = n(props, "wishAt", 1.0);
  const cardsAt = n(props, "cardsAt", 0.4);
  const glow = 0.6 + 0.4 * Math.sin(t * 2.4);
  const fadeIn = en ? 1 : ramp(t, 0, 0.6);
  return (
    <Film bg="#000" bars={110} vignette={0.55}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Media src={IMG.hero()} pos="50% 12%" zoom={1.08 + 0.1 * (t / dur) + (en ? 0.1 : 0)} filter="brightness(0.9) contrast(1.05) sepia(0.12)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25), transparent 30%, transparent 50%, rgba(0,0,0,0.92) 85%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 30%, rgba(255,200,90,${0.12 * glow}), transparent)` }} />
      <Particles count={en ? 90 : 50} color="255,215,120" size={[1.5, 5]} seed="bday" glow rise speed={en ? 1.6 : 1} />
      {en && <Particles count={50} color="255,120,150" size={[2, 5]} seed="bday2" speed={2} />}
      <Frame x={150} y={1000} w={300} h={380} at={cardsAt} src={IMG.family2()} pos="50% 20%" border={CREAM} rot={-8} />
      <Frame x={930} y={1000} w={300} h={380} at={cardsAt + 0.3} src={IMG.family()} pos="50% 30%" border={CREAM} rot={7} />
      {!en && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1220, textAlign: "center", opacity: ramp(t, wishAt, wishAt + 0.6), transform: `translateY(${(1 - ramp(t, wishAt, wishAt + 0.6)) * 40}px)` }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 104, lineHeight: 1.15, color: GOLD, textShadow: `0 0 ${50 * glow}px rgba(245,197,66,0.8), 0 6px 0 rgba(0,0,0,0.5)` }}>ജന്മദിനാശംസകൾ!</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 48, color: CREAM, marginTop: 8, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>നമ്മുടെ സ്വന്തം സഞ്ജുവിന്</div>
        </div>
      )}
      {en && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", opacity: ramp(t, wishAt, wishAt + 0.6), transform: `translateY(${(1 - ramp(t, wishAt, wishAt + 0.6)) * 40}px)` }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 60, color: CREAM, letterSpacing: "0.1em", textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>HAPPY BIRTHDAY,</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 72, lineHeight: 1.1, color: GOLD, letterSpacing: "0.04em", textShadow: `0 0 ${50 * glow}px rgba(245,197,66,0.8), 0 6px 0 rgba(0,0,0,0.5)` }}>
            SANJU VISHWANATH
            <br />
            SAMSON
          </div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 34, letterSpacing: "0.35em", color: CREAM, marginTop: 14, opacity: 0.9 }}>11 · 11 · 1994</div>
        </div>
      )}
      {en && <Heart x={540} y={1050} size={150} at={wishAt + 0.4} />}
      <Sfx at={wishAt} src={SFX.chime} vol={0.45} />
      {en && <Sfx at={wishAt + 0.4} src={SFX.pop} vol={0.35} />}
    </Film>
  );
};

export const SANJU_SCENES = {
  keralaToWorld: KeralaToWorld,
  guessFaces: GuessFaces,
  heroReveal: HeroReveal,
  riseFromCoast: RiseFromCoast,
  debutCard: DebutCard,
  waitingYears: WaitingYears,
  inOutIn: InOutIn,
  greyBench: GreyBench,
  squad2024: Squad2024,
  thinkBeat: ThinkBeat,
  medalNoStage: MedalNoStage,
  storyNotOver: StoryNotOver,
  timeArrives: TimeArrives,
  knock: Knock,
  knockoutStakes: KnockoutStakes,
  crownLift: CrownLift,
  benchToHero: BenchToHero,
  quoteCard: QuoteCard,
  historyWritten: HistoryWritten,
  keralaCelebrates: KeralaCelebrates,
  birthdayHero: BirthdayHero,
} as const;
