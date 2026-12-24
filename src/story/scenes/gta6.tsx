import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { Particles, ramp, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* "Why is the world waiting for GTA 6?" (gta6): flat 2D / 2.5D in a neon "Vice City night" look —
   synthwave sunset, perspective grid, palms, wanted stars. Game art comes from the user (public/gta6/);
   everything else is drawn. Every `at` is seconds from shot start. */

const PINK = "#FF3EA5";
const CYAN = "#2DE2E6";
const PURPLE = "#7B2FF7";
const ORANGE = "#FF9A3C";
const CREAM = "#FFF4E8";
const INK = "#0E0818";
const GOLD = "#FFD24A";
const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";

const hasFile = (p: string) => getStaticFiles().some((f) => f.name === p);
const pick = (...c: string[]) => c.find((p) => hasFile(p)) ?? null;
const n = (props: Record<string, unknown>, k: string, d: number) => (typeof props[k] === "number" ? (props[k] as number) : d);
const s_ = (props: Record<string, unknown>, k: string, d: string) => (typeof props[k] === "string" ? (props[k] as string) : d);
const popIn = (t: number, at: number, len = 0.35) => (t < at ? 0 : Easing.out(Easing.back(1.8))(Math.min(1, (t - at) / len)));

const G = (f: string) => `gta6/${f}`;
const IMG = {
  logo: () => pick(G("gta6-logo.png"), G("gta6-logo.jpg")),
  vcCover: () => pick(G("vice-city-cover.jpg")),
  saCover: () => pick(G("san-andreas-cover.jpg")),
  g5Cover: () => pick(G("gta5-cover.jpg")),
  rockstar: () => pick(G("rockstar-logo.png"), G("rockstar-logo.jpg")),
  viceCity: () => pick(G("vice-city.jpg")),
  jason: () => pick(G("jason.jpg")),
  lucia: () => pick(G("lucia.jpg")),
  cmp1: () => pick(G("gta5-vs-gta6.jpg")),
  cmp2: () => pick(G("gta5-vs-gta6-2.jpg")),
  clipRob: () => pick(G("clips/gta6-2.mp4")),
  clipDuo: () => pick(G("clips/gta6-1.mp4")),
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
  coins: "audio/sfx/coins.wav",
  siren: "audio/sfx/siren.wav",
  ping: "audio/sfx/ping.wav",
  blip: "audio/sfx/blip.wav",
  page: "audio/sfx/page.wav",
  whistle: "audio/sfx/whistle.wav",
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

// ─── synthwave stage: sky, striped sun, perspective grid, palms ──────────────
const Synth: React.FC<{ children?: React.ReactNode; sun?: boolean; grid?: boolean; palms?: boolean; dim?: number; shake?: number; hue?: "pink" | "cyan" | "red" }> = ({ children, sun = true, grid = true, palms = true, dim = 0, shake = 0, hue = "pink" }) => {
  const t = useT();
  const sx = shake ? Math.sin(t * 71) * 16 * shake : 0;
  const sy = shake ? Math.cos(t * 53) * 12 * shake : 0;
  const top = hue === "cyan" ? "#061A3A" : hue === "red" ? "#2A0610" : "#1A0636";
  const mid = hue === "cyan" ? "#1B3E7A" : hue === "red" ? "#6A0E2A" : "#5A1270";
  const hor = hue === "cyan" ? "#2DE2E6" : hue === "red" ? "#FF5A3C" : "#FF5FA0";
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 52%, ${hor} 66%, #120A2A 66.2%, #0B0618 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {new Array(40).fill(0).map((_, i) => (
            <circle key={i} cx={(i * 211) % 1080} cy={40 + ((i * 337) % 900)} r={1.2 + (i % 3)} fill="#FFE9F6" opacity={0.15 + 0.2 * Math.sin(t * 2 + i * 1.3)} />
          ))}
          {sun && (
            <g>
              <defs>
                <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFE14A" />
                  <stop offset="100%" stopColor={PINK} />
                </linearGradient>
                <clipPath id="sunClip">
                  <rect x={0} y={0} width={1080} height={1268} />
                </clipPath>
              </defs>
              <circle cx={540} cy={1180} r={330} fill="rgba(255,90,160,0.25)" filter="blur(30px)" />
              <g clipPath="url(#sunClip)">
                <circle cx={540} cy={1180} r={300} fill="url(#sunG)" />
                {new Array(7).fill(0).map((_, i) => (
                  <rect key={i} x={200} y={1110 + i * 26 + ((t * 20) % 26)} width={680} height={4 + i * 2.2} fill={mid} />
                ))}
              </g>
            </g>
          )}
          {grid && (
            <g stroke={hue === "cyan" ? CYAN : PINK} strokeWidth={2.5} opacity={0.75}>
              {new Array(23).fill(0).map((_, i) => {
                const x = -1100 + i * 150;
                return <line key={`v${i}`} x1={540} y1={1270} x2={x} y2={1920} />;
              })}
              {new Array(12).fill(0).map((_, i) => {
                const k = ((i + ((t * 1.2) % 1)) / 12) ** 2.2;
                return <line key={`h${i}`} x1={0} x2={1080} y1={1270 + k * 650} y2={1270 + k * 650} />;
              })}
            </g>
          )}
          {palms &&
            [
              [80, 1290, 1.2],
              [990, 1300, 1.0],
              [210, 1285, 0.7],
            ].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(t * 1.2 + i) * 2})`} fill="#0B0618">
                <path d="M-8,0 C-4,-120 6,-260 22,-380 L30,-378 C18,-260 10,-120 10,0 Z" />
                {[-150, -110, -60, -10, 30, 70].map((a, j) => (
                  <path key={j} d="M24,-380 C80,-420 150,-400 190,-340 C140,-370 80,-370 24,-372 Z" transform={`rotate(${a + 40} 24 -380)`} />
                ))}
              </g>
            ))}
        </svg>
        {dim > 0 && <AbsoluteFill style={{ background: `rgba(5,2,10,${dim})` }} />}
        <Particles count={22} color="255,120,200" size={[1.5, 3.5]} seed={`g6-${hue}`} speed={0.5} glow rise />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Neon headline (Malayalam) with an English line. */
const Neon: React.FC<{ ml: string; en?: string; y: number; s: number; size?: number; color?: string; glow?: string; font?: string }> = ({ ml, en, y, s, size = 100, color = CREAM, glow = PINK, font }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", transform: `scale(${s})`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ fontFamily: font ?? fonts.ml, fontWeight: 900, fontSize: size, color, lineHeight: 1.1, textShadow: `0 0 18px ${glow}, 0 0 46px ${glow}, 0 6px 0 rgba(0,0,0,0.5)` }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.18em", color: "#fff", textTransform: "uppercase", marginTop: 10, textShadow: `0 0 12px ${glow}` }}>{en}</div>}
    </div>
  );

const Stamp: React.FC<{ text: string; en?: string; x: number; y: number; at: number; color?: string; rot?: number; size?: number }> = ({ text, en, x, y, at, color = PINK, rot = -8, size = 80 }) => {
  const t = useT();
  if (t < at) return null;
  const k = Math.min(1, (t - at) / 0.16);
  const s = 2.2 - 1.2 * Easing.out(Easing.cubic)(k);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: k, padding: "10px 34px", border: `8px solid ${color}`, borderRadius: 16, color, fontFamily: fonts.ml, fontWeight: 900, fontSize: size, textAlign: "center", background: "rgba(10,4,20,0.55)", whiteSpace: "nowrap", lineHeight: 1.1, boxShadow: `0 0 30px ${color}`, zIndex: 9 }}>
      {text}
      {en && <div style={{ fontFamily: fonts.latin, fontSize: size * 0.34, letterSpacing: "0.18em" }}>{en}</div>}
    </div>
  );
};

/** Image card with neon border and slow push-in. */
const Card: React.FC<{ src: string | null; x: number; y: number; w: number; h: number; s?: number; rot?: number; color?: string; zoom?: number; fit?: "cover" | "contain"; pos?: string; label?: string; children?: React.ReactNode }> = ({ src, x, y, w, h, s = 1, rot = 0, color = PINK, zoom = 0, fit = "cover", pos = "50% 50%", label, children }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${s}) rotate(${rot}deg)`, borderRadius: 22, overflow: "hidden", border: `6px solid ${color}`, boxShadow: `0 0 36px ${color}, 0 24px 50px rgba(0,0,0,0.6)`, background: "#140A24" }}>
      {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, transform: `scale(${1 + zoom * 0.1})` }} /> : <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg, ${PURPLE}, ${PINK})` }} />}
      {children}
      {label && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 16px", background: "linear-gradient(transparent, rgba(0,0,0,0.85))", fontFamily: fonts.ml, fontWeight: 900, fontSize: 40, color: CREAM, textAlign: "center" }}>{label}</div>}
    </div>
  );

/** The GTA VI logo (supplied on black) — black drops out with a lighten blend. */
const Logo: React.FC<{ x: number; y: number; w: number; s?: number; glow?: number }> = ({ x, y, w, s = 1, glow = 1 }) => {
  const src = IMG.logo();
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.89, width: w, height: w * 1.78, transform: `scale(${s})`, filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,62,165,0.9))` }}>
      {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: w * 0.4, color: PINK, textAlign: "center", paddingTop: w * 0.6 }}>GTA VI</div>}
    </div>
  );
};

/** GTA-style wanted stars. */
const Wanted: React.FC<{ x: number; y: number; at: number; count?: number; size?: number }> = ({ x, y, at, count = 5, size = 70 }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", left: x - (count * size * 1.1) / 2, top: y, display: "flex", gap: size * 0.1 }}>
      {new Array(count).fill(0).map((_, i) => {
        const s = popIn(t, at + i * 0.12, 0.25);
        const blink = t > at + count * 0.12 ? 0.75 + 0.25 * Math.sin(t * 10 + i) : 1;
        return (
          <svg key={i} width={size} height={size} viewBox="-50 -50 100 100" style={{ transform: `scale(${s})`, opacity: blink }}>
            <path d="M0,-46 L13,-14 L46,-14 L19,6 L29,40 L0,20 L-29,40 L-19,6 L-46,-14 L-13,-14 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          </svg>
        );
      })}
    </div>
  );
};

/** Red/blue police light sweep. */
const Siren: React.FC<{ at: number; strength?: number }> = ({ at, strength = 1 }) => {
  const t = useT();
  if (t < at) return null;
  const k = Math.min(1, (t - at) / 0.3) * strength;
  const ph = Math.sin(t * 14) > 0;
  return <AbsoluteFill style={{ background: `radial-gradient(70% 50% at ${ph ? 0 : 100}% 20%, rgba(${ph ? "255,40,60" : "40,90,255"},${0.45 * k}), transparent 70%)`, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

const Counter: React.FC<{ from: number; to: number; at: number; len?: number; t: number; fmt?: (v: number) => string }> = ({ from, to, at, len = 1.2, t, fmt = (v) => Math.round(v).toLocaleString("en-IN") }) => {
  const k = Easing.out(Easing.cubic)(Math.max(0, Math.min(1, (t - at) / len)));
  return <>{fmt(from + (to - from) * k)}</>;
};

// ════════════════════════════════════════════════════════════════════════════
// 1 · worldWaits: a globe ringed by waiting people + a ticking clock
const WorldWaits: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const crowdAt = n(props, "crowdAt", 0.6);
  const clockAt = n(props, "clockAt", 1.8);
  const spin = t * 12;
  return (
    <Synth sun={false} palms={false} hue="cyan">
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="glb" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#4FC3F7" />
            <stop offset="100%" stopColor="#0B3A6A" />
          </radialGradient>
          <clipPath id="glbC">
            <circle cx={540} cy={900} r={300} />
          </clipPath>
        </defs>
        <circle cx={540} cy={900} r={330} fill="rgba(45,226,230,0.18)" filter="blur(20px)" />
        <circle cx={540} cy={900} r={300} fill="url(#glb)" />
        <g clipPath="url(#glbC)" fill="#2E9E5B" opacity={0.9}>
          {[0, 1, 2].map((k) => {
            const ox = ((spin * 4 + k * 360) % 1080) - 540 + 540 - 300;
            return (
              <g key={k} transform={`translate(${ox},0)`}>
                <path d="M120,760 C180,700 260,720 280,800 C300,880 220,920 180,1000 C140,900 80,840 120,760 Z" />
                <path d="M340,700 C420,660 500,690 520,760 C480,800 420,800 380,860 C340,820 320,760 340,700 Z" />
                <path d="M400,900 C460,880 520,920 500,1000 C470,1060 420,1080 400,1020 Z" />
              </g>
            );
          })}
        </g>
        {/* waiting people around the globe */}
        {new Array(18).fill(0).map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          const s = popIn(t, crowdAt + (i % 6) * 0.08, 0.3);
          const r = 360;
          const x = 540 + Math.cos(a) * r;
          const y = 900 + Math.sin(a) * r;
          const hop = Math.abs(Math.sin(t * 6 + i)) * 8;
          return (
            <g key={i} transform={`translate(${x},${y - hop}) rotate(${(a * 180) / Math.PI + 90}) scale(${s})`}>
              <circle cx={0} cy={-46} r={14} fill={[PINK, CYAN, ORANGE, GOLD][i % 4]} />
              <rect x={-12} y={-32} width={24} height={34} rx={8} fill={[PINK, CYAN, ORANGE, GOLD][i % 4]} />
            </g>
          );
        })}
      </svg>
      {/* clock */}
      {popIn(t, clockAt) > 0 && (
        <div style={{ position: "absolute", left: 540 - 110, top: 1300, width: 220, height: 220, transform: `scale(${popIn(t, clockAt)})` }}>
          <svg width={220} height={220} viewBox="-110 -110 220 220">
            <circle r={100} fill={INK} stroke={PINK} strokeWidth={10} />
            <line x1={0} y1={0} x2={0} y2={-60} stroke={CREAM} strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 40})`} />
            <line x1={0} y1={0} x2={0} y2={-82} stroke={CYAN} strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 360})`} />
            <circle r={10} fill={CREAM} />
          </svg>
        </div>
      )}
      <Danish m={{ pose: "curious", x: 860, y: 1930, h: 500, enter: "slideR", at: 0.2, flip: true }} />
      <Sfx at={crowdAt} src={SFX.pop} vol={0.3} />
      <Sfx at={clockAt} src={SFX.tick} vol={0.4} />
    </Synth>
  );
};

// 2 / 18 · logoSlam: GTA VI slams in; finale adds a countdown and "MISSION PASSED"
const LogoSlam: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const finale = props.finale === true;
  const slamAt = n(props, "slamAt", finale ? Math.max(1.2, dur - 2.2) : 0.35);
  const passAt = n(props, "passAt", slamAt + 0.8);
  const k = t < slamAt ? 0 : Math.min(1, (t - slamAt) / 0.18);
  const s = t < slamAt ? 0 : 2.4 - 1.4 * Easing.out(Easing.cubic)(k);
  const shake = t > slamAt && t < slamAt + 0.45 ? 1 - (t - slamAt) / 0.45 : 0;
  const flash = t > slamAt && t < slamAt + 0.25 ? 1 - (t - slamAt) / 0.25 : 0;
  const count = finale ? Math.max(0, 13 - Math.floor(((t - 0.2) / Math.max(0.6, slamAt - 0.2)) * 13)) : 0;
  return (
    <Synth shake={shake}>
      {finale && t < slamAt && (
        <Neon ml={`${count}`} en="years… " y={620} s={1} size={340} color={CREAM} font={fonts.latin} />
      )}
      <Logo x={540} y={860} w={620} s={s} glow={1 + 0.3 * Math.sin(t * 4)} />
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,240,250,${0.8 * flash})` }} />}
      {finale && <Stamp text="ഒടുവിൽ!" en="MISSION PASSED" x={540} y={1340} at={passAt} color={GOLD} size={110} />}
      {finale && t > passAt && <Particles count={50} color="255,210,90" size={[3, 7]} seed="g6-conf" speed={2.5} glow rise />}
      <Sfx at={slamAt} src={SFX.impact} vol={0.6} />
      {finale && <Sfx at={passAt} src={SFX.chime} vol={0.45} />}
    </Synth>
  );
};

// 3 · hitShelf: Vice City, San Andreas, GTA 5 covers pop as they're named, then the Rockstar stamp
const HitShelf: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = [n(props, "vcAt", 1.0), n(props, "saAt", 1.8), n(props, "g5At", 2.6)];
  const rAt = n(props, "rockstarAt", dur - 2.6);
  const covers = [IMG.vcCover(), IMG.saCover(), IMG.g5Cover()];
  const names = ["Vice City", "San Andreas", "GTA V"];
  return (
    <Synth dim={0.25}>
      {covers.map((c, i) => {
        const s = popIn(t, a[i], 0.4);
        return (
          <React.Fragment key={i}>
            <Card src={c} x={200 + i * 340} y={760 + (i === 1 ? -50 : 0)} w={300} h={440} s={s} rot={(i - 1) * 6} color={[PINK, ORANGE, CYAN][i]} fit="cover" />
            {s > 0 && <div style={{ position: "absolute", left: 200 + i * 340 - 160, top: 1010 + (i === 1 ? -50 : 0), width: 320, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 34, color: CREAM, textShadow: `0 0 14px ${[PINK, ORANGE, CYAN][i]}`, transform: `scale(${s})` }}>{names[i]}</div>}
          </React.Fragment>
        );
      })}
      {popIn(t, rAt) > 0 && (
        <div style={{ position: "absolute", left: 540 - 150, top: 1180, width: 300, height: 300, transform: `scale(${popIn(t, rAt, 0.45)}) rotate(-6deg)`, borderRadius: 30, overflow: "hidden", boxShadow: `0 0 50px ${ORANGE}` }}>
          {IMG.rockstar() ? <Img src={staticFile(IMG.rockstar()!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: ORANGE }} />}
        </div>
      )}
      <Neon ml="Rockstar Games" en="Next big game" y={1520} s={popIn(t, rAt + 0.3)} size={70} font={fonts.latin} glow={ORANGE} />
      {a.map((x, i) => (
        <Sfx key={i} at={x} src={SFX.pop} vol={0.35} />
      ))}
      <Sfx at={rAt} src={SFX.stamp} vol={0.45} />
    </Synth>
  );
};

// 4 / 5 · calendarFlip: 2013 page with GTA V; then pages fly 2013 → 2026 while Jack falls asleep
const CalendarFlip: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = s_(props, "mode", "year");
  if (mode === "year") {
    const yearAt = n(props, "yearAt", 1.2);
    const s = popIn(t, yearAt, 0.45);
    return (
      <Synth hue="cyan">
        <Card src={IMG.g5Cover()} x={540} y={720} w={360} h={540} s={popIn(t, 0.2, 0.4)} rot={-4} color={CYAN} />
        {s > 0 && (
          <div style={{ position: "absolute", left: 540 - 230, top: 1060, width: 460, transform: `scale(${s}) rotate(3deg)`, borderRadius: 26, overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
            <div style={{ background: PINK, padding: "12px 0", textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: "0.2em" }}>GTA V</div>
            <div style={{ background: CREAM, padding: "10px 0 20px", textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 170, color: INK, lineHeight: 1 }}>2013</div>
          </div>
        )}
        <Danish m={{ pose: "explaining", x: 880, y: 1930, h: 440, enter: "slideR", at: 0.3, flip: true }} />
        <Sfx at={yearAt} src={SFX.stamp} vol={0.4} />
      </Synth>
    );
  }
  // wait: years fly by; Jack falls asleep, cobwebs grow
  const flyAt = n(props, "flyAt", 0.3);
  const endAt = n(props, "endAt", Math.min(dur - 1.0, flyAt + 2.4));
  const k = ramp(t, flyAt, endAt, Easing.inOut(Easing.quad));
  const year = Math.round(2013 + 13 * k);
  const web = ramp(t, flyAt + 0.8, endAt + 0.5);
  return (
    <Synth hue="cyan" dim={0.15}>
      {/* flying pages */}
      {k > 0 &&
        k < 1 &&
        new Array(6).fill(0).map((_, i) => {
          const ph = (t * 3 + i / 6) % 1;
          return <div key={i} style={{ position: "absolute", left: 400 + ph * 500, top: 560 - ph * 400 + i * 20, width: 200, height: 220, background: CREAM, borderRadius: 12, transform: `rotate(${ph * 140}deg)`, opacity: 1 - ph }} />;
        })}
      <div style={{ position: "absolute", left: 540 - 230, top: 470, width: 460, borderRadius: 26, overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
        <div style={{ background: year >= 2026 ? PINK : CYAN, padding: "12px 0", textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: "0.2em" }}>{year >= 2026 ? "GTA VI" : "WAITING…"}</div>
        <div style={{ background: CREAM, padding: "10px 0 20px", textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 170, color: INK, lineHeight: 1 }}>{year}</div>
      </div>
      <Neon ml="13 വർഷം" en="13 years of waiting" y={880} s={popIn(t, endAt, 0.45)} size={130} glow={CYAN} />
      {/* Jack waiting → asleep, with cobwebs */}
      <Jack m={{ poses: [{ at: 0, pose: "bored" }, { at: flyAt + 1.0, pose: "sleeping" }], x: 540, y: 1930, h: 640, enter: "rise", at: 0.15 }} />
      {web > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: web }}>
          {[
            [250, 1290],
            [830, 1300],
          ].map(([x, y], j) => (
            <g key={j} transform={`translate(${x},${y}) scale(${j ? -1 : 1},1)`} stroke="#E8E8F0" strokeWidth={2} fill="none" opacity={0.8}>
              {[0, 20, 40, 60, 80].map((a) => (
                <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 180} y2={Math.sin((a * Math.PI) / 180) * 180} />
              ))}
              {[50, 95, 140].map((r) => (
                <path key={r} d={`M${r},0 Q${r * 0.85},${r * 0.35} ${r * 0.77},${r * 0.64} Q${r * 0.45},${r * 0.75} ${r * 0.17},${r * 0.98}`} />
              ))}
            </g>
          ))}
        </svg>
      )}
      {t > flyAt + 1.0 && <div style={{ position: "absolute", left: 640, top: 1180 - ((t * 40) % 80), fontFamily: fonts.latin, fontWeight: 900, fontSize: 60, color: CREAM, opacity: 0.8 }}>z z z</div>}
      <Sfx at={flyAt} src={SFX.page} vol={0.35} />
      <Sfx at={endAt} src={SFX.stamp} vol={0.4} />
    </Synth>
  );
};

// 6 / 19 · questionCard: a big neon "?" with Danish thinking; `beat` = lights dim, "?" drops
const QuestionCard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const qAt = n(props, "qAt", 0.3);
  const ml = s_(props, "ml", "ഏറ്റവും വലിയ പ്രത്യേകത?");
  const en = s_(props, "en", "The biggest highlight?");
  const beat = props.beat === true;
  const drop = beat ? (t < qAt ? -800 : -800 * Math.max(0, 1 - (t - qAt) / 0.35) ** 2) : 0;
  const s = beat ? (t < qAt ? 0 : 1) : popIn(t, qAt, 0.5);
  return (
    <Synth sun={!beat} dim={beat ? 0.55 : 0.2}>
      <div style={{ position: "absolute", top: 380 + drop, left: 0, right: 0, textAlign: "center", transform: `scale(${s}) rotate(${Math.sin(t * 3) * 4}deg)`, fontFamily: fonts.latin, fontWeight: 900, fontSize: 640, color: CREAM, lineHeight: 1, textShadow: `0 0 30px ${PINK}, 0 0 80px ${PINK}` }}>?</div>
      <Neon ml={ml} en={en} y={1150} s={popIn(t, qAt + 0.4, 0.4)} size={70} glow={CYAN} />
      <Danish m={{ pose: "thinking", x: 540, y: 1940, h: 520, enter: "rise", at: 0.15 }} />
      <Sfx at={qAt} src={beat ? SFX.thud : SFX.pop} vol={0.45} />
    </Synth>
  );
};

// 7 · budgetStack: notes stack up, the counter rolls to ₹10,000 കോടി+
const BudgetStack: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const countAt = n(props, "countAt", 0.6);
  const estAt = n(props, "estAt", dur - 1.6);
  const stack = ramp(t, countAt, countAt + 1.6, Easing.out(Easing.cubic));
  const notes = Math.floor(stack * 22);
  return (
    <Synth dim={0.25}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(notes).fill(0).map((_, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          return (
            <g key={i} transform={`translate(${380 + col * 330 + Math.sin(i) * 6},${1560 - row * 34}) rotate(${Math.sin(i * 1.7) * 2})`}>
              <rect x={-150} y={-16} width={300} height={34} rx={4} fill="#3A9E5A" stroke="#1E5E32" strokeWidth={3} />
              <rect x={-30} y={-12} width={60} height={26} rx={4} fill="#E8F5E0" opacity={0.6} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", opacity: stack > 0 ? 1 : 0 }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 150, color: GOLD, lineHeight: 1, textShadow: `0 0 30px ${ORANGE}, 0 8px 0 rgba(0,0,0,0.5)` }}>
          ₹<Counter from={0} to={10000} at={countAt} len={1.6} t={t} />
        </div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 96, color: CREAM, textShadow: `0 0 20px ${PINK}` }}>കോടി+</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.18em", color: "#fff", marginTop: 6 }}>ESTIMATED BUDGET</div>
      </div>
      <Stamp text="ഏകദേശം" en="ESTIMATE" x={540} y={1000} at={estAt} color={CYAN} size={74} />
      <Sfx at={countAt} src={SFX.coins} vol={0.4} />
      <Sfx at={estAt} src={SFX.stamp} vol={0.4} />
    </Synth>
  );
};

// 8 · leonidaMap: a stylised fictional state (Florida-like) with Vice City glowing
const LeonidaMap: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mapAt = n(props, "mapAt", 0.6);
  const vcAt = n(props, "vcAt", dur - 2.2);
  const m = ramp(t, mapAt, mapAt + 0.8);
  const vc = popIn(t, vcAt, 0.45);
  return (
    <Synth hue="cyan" sun={false} palms={false}>
      {IMG.viceCity() && <Img src={staticFile(IMG.viceCity()!)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.25 * (1 - vc) + 0.7 * vc, filter: vc > 0 ? undefined : "blur(10px)" }} />}
      <AbsoluteFill style={{ background: `rgba(6,10,30,${0.55 - 0.25 * vc})` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540,900) scale(1.1)" opacity={m}>
          <path d="M-330,-330 L120,-340 L150,-280 L200,-300 C230,-200 250,-80 230,40 C210,160 170,260 110,330 C80,370 40,380 20,340 C40,260 0,180 -40,120 C-90,40 -130,-60 -190,-120 C-250,-180 -300,-230 -330,-330 Z" fill="rgba(45,226,230,0.18)" stroke={CYAN} strokeWidth={6} strokeDasharray={`${m * 2600} 2600`} />
          {/* swamp + keys */}
          <circle cx={30} cy={170} r={60} fill="rgba(60,180,100,0.35)" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-10 - i * 40} cy={380 + i * 16} r={9} fill={CYAN} opacity={0.7} />
          ))}
          {vc > 0 && (
            <g transform={`translate(170,240) scale(${vc})`}>
              <circle r={50 + 20 * Math.sin(t * 4)} fill="rgba(255,62,165,0.35)" />
              <path d="M0,0 C-14,-24 -26,-36 -26,-52 A26,26 0 1,1 26,-52 C26,-36 14,-24 0,0 Z" fill={PINK} stroke="#fff" strokeWidth={4} />
            </g>
          )}
        </g>
      </svg>
      <Neon ml="Leonida" en="A fictional US state" y={430} s={popIn(t, mapAt, 0.4)} size={110} font={fonts.latin} glow={CYAN} />
      <Neon ml="Vice City" en="Its most important place" y={1360} s={vc} size={130} font={fonts.latin} glow={PINK} />
      <Sfx at={mapAt} src={SFX.whoosh} vol={0.35} />
      <Sfx at={vcAt} src={SFX.ping} vol={0.4} alt={SFX.chime} />
    </Synth>
  );
};

// 9 / 10 · duoCards: Jason & Lucia; `crime` adds the robbery clip, a heart, wanted stars and sirens
const DuoCards: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const crime = props.crime === true;
  const jAt = n(props, "jasonAt", 0.5);
  const lAt = n(props, "luciaAt", 1.2);
  const heartAt = n(props, "heartAt", 0.6);
  const crimeAt = n(props, "crimeAt", 1.6);
  if (crime) {
    const clip = IMG.clipRob();
    const h = popIn(t, heartAt, 0.4);
    return (
      <Synth hue="red" dim={0.2}>
        <div style={{ position: "absolute", left: 60, top: 470, width: 960, height: 680, borderRadius: 26, overflow: "hidden", border: `6px solid ${PINK}`, boxShadow: `0 0 40px ${PINK}`, background: "#000", transform: `scale(${popIn(t, 0.1, 0.4)})` }}>
          {clip ? <OffthreadVideo src={staticFile(clip)} muted playbackRate={0.6} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
        </div>
        <Card src={IMG.jason()} x={250} y={1340} w={300} h={360} s={popIn(t, 0.2)} rot={-5} color={CYAN} pos="50% 20%" />
        <Card src={IMG.lucia()} x={830} y={1340} w={300} h={360} s={popIn(t, 0.3)} rot={5} color={PINK} pos="50% 30%" />
        {h > 0 && (
          <div style={{ position: "absolute", left: 540 - 80, top: 1260, fontSize: 150, transform: `scale(${h * (1 + 0.08 * Math.sin(t * 8))})`, filter: `drop-shadow(0 0 20px ${PINK})` }}>❤️</div>
        )}
        <Wanted x={540} y={1580} at={crimeAt} />
        <Siren at={crimeAt} />
        <Sfx at={heartAt} src={SFX.pop} vol={0.35} />
        <Sfx at={crimeAt} src={SFX.siren} vol={0.35} alt={SFX.whistle} />
      </Synth>
    );
  }
  return (
    <Synth>
      <Card src={IMG.jason()} x={290} y={840} w={440} h={620} s={popIn(t, jAt, 0.45)} rot={-4} color={CYAN} pos="50% 20%" label="Jason" />
      <Card src={IMG.lucia()} x={790} y={900} w={440} h={620} s={popIn(t, lAt, 0.45)} rot={4} color={PINK} pos="50% 30%" label="Lucia" />
      <Neon ml="പ്രധാന കഥാപാത്രങ്ങൾ" en="The main characters" y={1300} s={popIn(t, lAt + 0.3)} size={76} />
      <Sfx at={jAt} src={SFX.whoosh} vol={0.35} />
      <Sfx at={lAt} src={SFX.whoosh} vol={0.35} />
    </Synth>
  );
};

// 11 · notJustGraphics: Jack shrugs "just graphics?" — the GTA 5 / GTA 6 comparison wipes; Danish: not just that
const NotJustGraphics: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const wipeAt = n(props, "wipeAt", 1.4);
  const noAt = n(props, "noAt", dur - 1.4);
  const src = IMG.cmp1();
  const wipe = ramp(t, wipeAt, wipeAt + 0.9);
  return (
    <Synth dim={0.3}>
      {/* the comparison image: GTA 5 on top, GTA 6 below. We show one half at a time and wipe. */}
      <div style={{ position: "absolute", left: 90, top: 440, width: 900, height: 560, borderRadius: 24, overflow: "hidden", border: `6px solid ${wipe > 0.5 ? PINK : CYAN}`, boxShadow: `0 0 40px ${wipe > 0.5 ? PINK : CYAN}` }}>
        {src && (
          <>
            <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: 900, height: 1120, objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
              <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: -560, width: 900, height: 1120, objectFit: "cover" }} />
            </div>
          </>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, top: `${(1 - wipe) * 100}%`, height: 8, background: "#fff", boxShadow: "0 0 20px #fff", opacity: wipe > 0 && wipe < 1 ? 1 : 0 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1020, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 60, color: CREAM, textShadow: `0 0 16px ${wipe > 0.5 ? PINK : CYAN}` }}>{wipe > 0.5 ? "GTA 6" : "GTA 5"}</div>
      {/* Jack's speech bubble */}
      {popIn(t, 0.4) > 0 && (
        <div style={{ position: "absolute", left: 60, top: 1140, padding: "16px 28px", background: CREAM, border: `5px solid ${INK}`, borderRadius: 30, transform: `scale(${popIn(t, 0.4)})`, transformOrigin: "20% 100%", fontFamily: fonts.ml, fontWeight: 900, fontSize: 46, color: INK }}>
          ഗ്രാഫിക്സ് മാത്രം അല്ലേ?
          <div style={{ fontFamily: fonts.latin, fontSize: 22, letterSpacing: "0.14em" }}>JUST BETTER GRAPHICS?</div>
        </div>
      )}
      <Stamp text="അല്ല!" en="NOT JUST GRAPHICS" x={760} y={1320} at={noAt} color={PINK} size={96} />
      <Jack m={{ poses: [{ at: 0, pose: "overconfident" }, { at: noAt + 0.1, pose: "confused" }], x: 230, y: 1940, h: 520, enter: "slideL", at: 0.1 }} />
      <Danish m={{ pose: "pointing", x: 860, y: 1940, h: 460, enter: "slideR", at: noAt - 0.3, flip: true }} />
      <Sfx at={wipeAt} src={SFX.whoosh} vol={0.4} />
      <Sfx at={noAt} src={SFX.stamp} vol={0.45} />
    </Synth>
  );
};

// 12 · livingWorld: six tiles pop as each is named; then "a more living world"
const TILES: { icon: string; ml: string; en: string; color: string }[] = [
  { icon: "🧍", ml: "ആളുകളുടെ ജീവിതം", en: "People's lives", color: CYAN },
  { icon: "📱", ml: "സോഷ്യൽ മീഡിയ", en: "Social media", color: PINK },
  { icon: "▶️", ml: "വൈറൽ വീഡിയോ", en: "Viral videos", color: ORANGE },
  { icon: "🐊", ml: "വന്യജീവികൾ", en: "Wildlife", color: "#3ED37A" },
  { icon: "🚗", ml: "വാഹനങ്ങൾ", en: "Vehicles", color: PURPLE },
  { icon: "🌧️", ml: "കാലാവസ്ഥ", en: "Weather", color: "#5AA9FF" },
];
const LivingWorld: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = (Array.isArray(props.tileTimes) ? (props.tileTimes as number[]) : TILES.map((_, i) => 0.4 + i * 0.7)).slice(0, 6);
  const worldAt = n(props, "worldAt", dur - 2.4);
  const w = popIn(t, worldAt, 0.5);
  const bg = IMG.cmp2();
  return (
    <Synth dim={0.35}>
      {bg && <Img src={staticFile(bg)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 100%", opacity: 0.18 + 0.4 * w, filter: `blur(${8 - 8 * w}px)` }} />}
      {TILES.map((tile, i) => {
        const s = popIn(t, at[i] ?? 99, 0.35);
        if (s <= 0) return null;
        const col = i % 2;
        const row = Math.floor(i / 2);
        const fade = 1 - 0.65 * w;
        return (
          <div key={i} style={{ position: "absolute", left: 80 + col * 470, top: 440 + row * 260, width: 450, height: 230, transform: `scale(${s})`, opacity: fade, borderRadius: 26, background: "rgba(14,8,24,0.85)", border: `5px solid ${tile.color}`, boxShadow: `0 0 28px ${tile.color}`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px" }}>
            <div style={{ fontSize: 96 }}>{tile.icon}</div>
            <div>
              <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 44, color: CREAM, lineHeight: 1.15 }}>{tile.ml}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 22, letterSpacing: "0.14em", color: tile.color, textTransform: "uppercase" }}>{tile.en}</div>
            </div>
          </div>
        );
      })}
      <Neon ml="ജീവനുള്ള ഒരു ലോകം" en="A world that feels alive" y={1260} s={w} size={96} glow={CYAN} />
      {at.map((x, i) => (
        <Sfx key={i} at={x} src={SFX.pop} vol={0.3} />
      ))}
      <Sfx at={worldAt} src={SFX.chime} vol={0.4} />
    </Synth>
  );
};

// 13 · intoTheScreen: Danish plays; the TV grows and swallows the frame into Vice City
const IntoTheScreen: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const growAt = n(props, "growAt", 1.4);
  const g = ramp(t, growAt, growAt + 1.4, Easing.inOut(Easing.cubic));
  const clip = IMG.clipDuo();
  const w = 560 + g * 1500;
  const h = w * 0.62;
  return (
    <Synth sun={false} dim={0.4}>
      {/* living room floor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, bottom: 0, background: "#1A1028", opacity: 1 - g }} />
      <div style={{ position: "absolute", left: 540 - w / 2, top: 820 - h / 2, width: w, height: h, borderRadius: 24 * (1 - g), border: `${14 * (1 - g)}px solid #1A1A22`, overflow: "hidden", background: "#000", boxShadow: `0 0 ${60 + 60 * g}px ${PINK}` }}>
        {clip && t < 2.2 && <OffthreadVideo src={staticFile(clip)} muted playbackRate={0.6} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
        {IMG.viceCity() && <Img src={staticFile(IMG.viceCity()!)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: clip ? ramp(t, 1.5, 2.1) : 1, transform: `scale(${1.05 + 0.05 * g})` }} />}
      </div>
      {g < 0.7 && <Danish m={{ pose: "focused", x: 540, y: 1900 + g * 400, h: 520, enter: "rise", at: 0.1 }} />}
      {/* controller */}
      {g < 0.6 && (
        <svg width={260} height={160} viewBox="-130 -80 260 160" style={{ position: "absolute", left: 540 - 130, top: 1620 + g * 400, opacity: 1 - g / 0.6 }}>
          <path d="M-110,-20 C-110,-60 -60,-60 -40,-50 L40,-50 C60,-60 110,-60 110,-20 L120,40 C124,70 90,80 70,50 L40,20 L-40,20 L-70,50 C-90,80 -124,70 -120,40 Z" fill="#22202C" stroke={CYAN} strokeWidth={4} />
          <circle cx={60} cy={-20} r={8} fill={PINK} />
          <circle cx={80} cy={-2} r={8} fill={CYAN} />
        </svg>
      )}
      <Neon ml="മറ്റൊരു ലോകം" en="Like living in another world" y={1440} s={popIn(t, growAt + 1.2, 0.5)} size={100} glow={PINK} />
      <Sfx at={growAt} src={SFX.rise} vol={0.4} />
    </Synth>
  );
};

// 14 · releaseDate: "19 NOV" calendar slams, confetti
const ReleaseDate: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const dateAt = n(props, "dateAt", 0.8);
  const k = t < dateAt ? 0 : Math.min(1, (t - dateAt) / 0.18);
  const s = t < dateAt ? 0 : 2.2 - 1.2 * Easing.out(Easing.cubic)(k);
  return (
    <Synth shake={t > dateAt && t < dateAt + 0.35 ? 1 - (t - dateAt) / 0.35 : 0}>
      {s > 0 && (
        <div style={{ position: "absolute", left: 540 - 260, top: 520, width: 520, transform: `scale(${s})`, borderRadius: 34, overflow: "hidden", boxShadow: `0 0 60px ${PINK}` }}>
          <div style={{ background: PINK, padding: "16px 0", textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 64, color: "#fff", letterSpacing: "0.25em" }}>NOV</div>
          <div style={{ background: CREAM, padding: "0 0 20px", textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 300, color: INK, lineHeight: 1.05 }}>19</div>
        </div>
      )}
      <Neon ml="റിലീസ്" en="Release · 2026" y={1080} s={popIn(t, dateAt + 0.3)} size={110} />
      {t > dateAt && <Particles count={50} color="255,120,200" size={[3, 7]} seed="g6-rel" speed={2.2} glow rise />}
      <Sfx at={dateAt} src={SFX.impact} vol={0.5} />
    </Synth>
  );
};

// 15 / 16 · preload: "TODAY · NOV 10" + a download bar; `size` = a storage meter rolling to 212 GB
const Preload: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = s_(props, "mode", "start");
  if (mode === "size") {
    const gbAt = n(props, "gbAt", 0.6);
    const fill = ramp(t, gbAt, gbAt + 1.4, Easing.out(Easing.cubic));
    return (
      <Synth hue="cyan" dim={0.3}>
        <div style={{ position: "absolute", top: 480, left: 0, right: 0, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 220, color: CREAM, lineHeight: 1, textShadow: `0 0 30px ${CYAN}` }}>
          <Counter from={0} to={212} at={gbAt} len={1.4} t={t} />
          <span style={{ fontSize: 110 }}> GB</span>
        </div>
        <div style={{ position: "absolute", left: 140, top: 820, width: 800, height: 80, borderRadius: 40, border: `5px solid ${CYAN}`, overflow: "hidden", background: "rgba(10,20,40,0.7)" }}>
          <div style={{ width: `${fill * 100}%`, height: "100%", background: `linear-gradient(90deg, ${CYAN}, ${PINK})` }} />
        </div>
        <div style={{ position: "absolute", top: 920, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 900, fontSize: 56, color: CREAM }}>
          ഏകദേശം · <span style={{ fontFamily: fonts.latin, fontSize: 30, letterSpacing: "0.16em" }}>UP TO 212 GB</span>
        </div>
        <Danish m={{ poses: [{ at: 0, pose: "explaining" }, { at: gbAt + 1.2, pose: "curious" }], x: 540, y: 1940, h: 560, enter: "rise", at: 0.15 }} />
        <Sfx at={gbAt} src={SFX.blip} vol={0.35} alt={SFX.tick} />
        <Sfx at={gbAt + 1.4} src={SFX.ping} vol={0.4} alt={SFX.chime} />
      </Synth>
    );
  }
  const todayAt = n(props, "todayAt", 0.3);
  const barAt = n(props, "barAt", 1.6);
  const doneAt = n(props, "doneAt", dur - 1.4);
  const prog = ramp(t, barAt, doneAt, Easing.inOut(Easing.quad));
  return (
    <Synth hue="cyan" dim={0.3}>
      {popIn(t, todayAt) > 0 && (
        <div style={{ position: "absolute", left: 540 - 300, top: 460, width: 600, textAlign: "center", transform: `scale(${popIn(t, todayAt)})`, padding: "18px 0", borderRadius: 24, background: PINK, boxShadow: `0 0 40px ${PINK}` }}>
          <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 80, color: "#fff", lineHeight: 1.1 }}>ഇന്ന് · നവംബർ 10</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: "#fff" }}>PRE-LOAD STARTS TODAY</div>
        </div>
      )}
      {t > barAt && (
        <div style={{ position: "absolute", left: 120, top: 800, width: 840 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, color: CREAM, marginBottom: 12 }}>
            <span>⬇ Grand Theft Auto VI</span>
            <span>{Math.round(prog * 100)}%</span>
          </div>
          <div style={{ height: 60, borderRadius: 30, border: `5px solid ${CYAN}`, overflow: "hidden", background: "rgba(10,20,40,0.7)" }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", background: `repeating-linear-gradient(45deg, ${CYAN}, ${CYAN} 20px, #7FF3F5 20px, #7FF3F5 40px)`, backgroundPosition: `${t * 60}px 0` }} />
          </div>
        </div>
      )}
      <Neon ml="ഇപ്പോൾ തന്നെ ഡൗൺലോഡ്" en="Pre-ordered? Download now" y={1000} s={popIn(t, doneAt, 0.4)} size={70} glow={CYAN} />
      <Danish m={{ pose: "presenting", x: 860, y: 1940, h: 480, enter: "slideR", at: 0.2, flip: true }} />
      <Sfx at={todayAt} src={SFX.stamp} vol={0.4} />
      <Sfx at={barAt} src={SFX.blip} vol={0.3} alt={SFX.tick} />
      <Sfx at={doneAt} src={SFX.ping} vol={0.4} alt={SFX.chime} />
    </Synth>
  );
};

/** Drawn consoles (no brand logos). */
const Console: React.FC<{ kind: "ps5" | "xsx" | "xss"; x: number; y: number; s: number }> = ({ kind, x, y, s }) =>
  s <= 0 ? null : (
    <svg width={260} height={380} viewBox="-130 -190 260 380" style={{ position: "absolute", left: x - 130, top: y - 190, transform: `scale(${s})`, overflow: "visible", filter: "drop-shadow(0 0 24px rgba(45,226,230,0.6))" }}>
      {kind === "ps5" && (
        <g>
          <path d="M-70,-170 C-110,-60 -110,60 -70,170 L-30,170 L-30,-170 Z" fill="#F4F4F8" />
          <rect x={-30} y={-165} width={60} height={330} rx={10} fill="#111" />
          <path d="M70,-170 C110,-60 110,60 70,170 L30,170 L30,-170 Z" fill="#F4F4F8" />
          <rect x={-10} y={-140} width={20} height={280} fill="#2A6CF0" opacity={0.6} />
        </g>
      )}
      {kind === "xsx" && (
        <g>
          <rect x={-80} y={-170} width={160} height={340} rx={12} fill="#141416" />
          <ellipse cx={0} cy={-170} rx={70} ry={16} fill="#2A2A2E" />
          <ellipse cx={0} cy={-170} rx={56} ry={10} fill="#3ED37A" opacity={0.5} />
        </g>
      )}
      {kind === "xss" && (
        <g>
          <rect x={-60} y={-110} width={120} height={280} rx={10} fill="#F4F4F8" />
          <circle cx={0} cy={-50} r={42} fill="#111" />
          <circle cx={0} cy={-50} r={34} fill="none" stroke="#333" strokeWidth={4} />
        </g>
      )}
    </svg>
  );

// 17 · consoles: PS5, Xbox Series X, Series S pop as named
const Consoles: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = [n(props, "psAt", 0.8), n(props, "xsxAt", 1.6), n(props, "xssAt", 2.3)];
  const labels = ["PlayStation 5", "Xbox Series X", "Xbox Series S"];
  const kinds: ("ps5" | "xsx" | "xss")[] = ["ps5", "xsx", "xss"];
  return (
    <Synth>
      {kinds.map((k, i) => {
        const s = popIn(t, a[i], 0.4);
        return (
          <React.Fragment key={k}>
            <Console kind={k} x={200 + i * 340} y={800} s={s} />
            {s > 0 && <div style={{ position: "absolute", left: 200 + i * 340 - 160, top: 1010, width: 320, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 36, color: CREAM, textShadow: `0 0 14px ${CYAN}`, transform: `scale(${s})` }}>{labels[i]}</div>}
          </React.Fragment>
        );
      })}
      <Neon ml="ആദ്യഘട്ടത്തിൽ" en="At launch" y={430} s={popIn(t, 0.3)} size={80} />
      {a.map((x, i) => (
        <Sfx key={i} at={x} src={SFX.pop} vol={0.35} />
      ))}
    </Synth>
  );
};

// 20 · firstThing: Danish with a controller, thought bubble with Jason & Lucia
const FirstThing: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const bubbleAt = n(props, "bubbleAt", 1.0);
  const b = popIn(t, bubbleAt, 0.45);
  return (
    <Synth>
      {b > 0 && (
        <div style={{ position: "absolute", left: 120, top: 440, width: 840, height: 640, transform: `scale(${b})`, transformOrigin: "50% 100%" }}>
          <div style={{ width: 840, height: 560, borderRadius: 280, background: CREAM, border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
            <Logo x={0} y={0} w={0} s={0} />
            <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 92, color: INK, textAlign: "center", lineHeight: 1.15 }}>
              ആദ്യം
              <br />
              എന്ത്? 🎮
              <div style={{ fontFamily: fonts.latin, fontSize: 32, letterSpacing: "0.16em" }}>WHAT FIRST?</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 470, top: 570, width: 50, height: 50, borderRadius: "50%", background: CREAM, border: `6px solid ${INK}` }} />
        </div>
      )}
      <Danish m={{ pose: "thinking", x: 600, y: 1940, h: 640, enter: "rise", at: 0.15 }} />
      <Sfx at={bubbleAt} src={SFX.pop} vol={0.4} />
    </Synth>
  );
};

// 21 · choiceSplit: A = cruise Vice City (sunset); B = steal a car, chase the police (sirens, stars)
const ChoiceSplit: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const aAt = n(props, "aAt", 0.4);
  const bAt = n(props, "bAt", dur / 2);
  const a = popIn(t, aAt, 0.45);
  const b = popIn(t, bAt, 0.45);
  return (
    <Synth dim={0.35}>
      {a > 0 && (
        <div style={{ position: "absolute", left: 60, top: 430, width: 960, height: 540, transform: `scale(${a})`, borderRadius: 26, overflow: "hidden", border: `6px solid ${CYAN}`, boxShadow: `0 0 40px ${CYAN}` }}>
          {IMG.viceCity() && <Img src={staticFile(IMG.viceCity()!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          <div style={{ position: "absolute", left: 20, top: 20, width: 90, height: 90, borderRadius: "50%", background: CYAN, fontFamily: fonts.latin, fontWeight: 900, fontSize: 64, color: INK, textAlign: "center", lineHeight: "90px" }}>A</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "16px", background: "linear-gradient(transparent, rgba(0,0,0,0.85))", fontFamily: fonts.ml, fontWeight: 900, fontSize: 54, color: CREAM, textAlign: "center" }}>Vice City ചുറ്റിക്കാണൽ</div>
        </div>
      )}
      {b > 0 && (
        <div style={{ position: "absolute", left: 60, top: 1010, width: 960, height: 540, transform: `scale(${b})`, borderRadius: 26, overflow: "hidden", border: `6px solid ${PINK}`, boxShadow: `0 0 40px ${PINK}`, background: "linear-gradient(180deg, #2A0610, #0B0618)" }}>
          {/* car chase: a car and a police car racing on a road */}
          <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
            <rect y={330} width={960} height={210} fill="#1A1424" />
            {new Array(8).fill(0).map((_, i) => (
              <rect key={i} x={((i * 160 - t * 900) % 1280 + 1280) % 1280 - 160} y={430} width={90} height={12} fill="#FFD24A" />
            ))}
            <g transform={`translate(${560 + Math.sin(t * 8) * 6},360)`}>
              <rect x={0} y={0} width={240} height={60} rx={14} fill={PINK} />
              <path d="M40,0 L80,-40 L170,-40 L200,0 Z" fill={PINK} />
              <circle cx={50} cy={64} r={22} fill="#111" />
              <circle cx={190} cy={64} r={22} fill="#111" />
            </g>
            <g transform={`translate(${160 + Math.sin(t * 7 + 1) * 8},370)`}>
              <rect x={0} y={0} width={230} height={56} rx={14} fill="#F4F4F8" />
              <path d="M40,0 L76,-36 L160,-36 L190,0 Z" fill="#111" />
              <rect x={90} y={-50} width={50} height={14} rx={4} fill={Math.sin(t * 14) > 0 ? "#FF2A3C" : "#2A5AFF"} />
              <circle cx={50} cy={60} r={22} fill="#111" />
              <circle cx={180} cy={60} r={22} fill="#111" />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 20, top: 20, width: 90, height: 90, borderRadius: "50%", background: PINK, fontFamily: fonts.latin, fontWeight: 900, fontSize: 64, color: "#fff", textAlign: "center", lineHeight: "90px" }}>B</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "16px", background: "linear-gradient(transparent, rgba(0,0,0,0.85))", fontFamily: fonts.ml, fontWeight: 900, fontSize: 54, color: CREAM, textAlign: "center" }}>കാറും പോലീസ് ചേസും</div>
        </div>
      )}
      {b > 0 && <Wanted x={540} y={1580} at={bAt + 0.3} count={5} size={60} />}
      <Siren at={bAt} strength={0.6} />
      <Sfx at={aAt} src={SFX.whoosh} vol={0.35} />
      <Sfx at={bAt} src={SFX.siren} vol={0.35} alt={SFX.whistle} />
    </Synth>
  );
};

// 22 · gtaComment: comment bubbles A / B + "comment" button
const GtaComment: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const bubblesAt = n(props, "bubblesAt", 0.3);
  const buttonAt = n(props, "buttonAt", Math.max(0.9, dur - 1.6));
  const tap = buttonAt + 0.6;
  const press = t > tap && t < tap + 0.25 ? 0.9 : 1;
  const B = [
    { ml: "A — Vice City ചുറ്റിക്കാണും 🌴", c: CYAN },
    { ml: "B — നേരെ പോലീസ് ചേസ്! 🚓", c: PINK },
    { ml: "രണ്ടും! 😎", c: ORANGE },
  ];
  return (
    <Synth>
      <Neon ml="കമന്റിൽ പറയൂ!" en="Tell us in the comments" y={420} s={popIn(t, 0.1, 0.45)} size={100} />
      {B.map((b, i) => {
        const s = popIn(t, bubblesAt + i * 0.25, 0.35);
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 120, top: 680 + i * 150, width: 840, transform: `scale(${s})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#FFF8F0", borderRadius: 26, padding: "16px 24px", border: `4px solid ${INK}`, boxShadow: `0 0 24px ${b.c}` }}>
              <div style={{ width: 54, height: 54, borderRadius: "50%", background: b.c, flexShrink: 0 }} />
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 44, color: INK }}>{b.ml}</div>
            </div>
          </div>
        );
      })}
      {popIn(t, buttonAt) > 0 && (
        <div style={{ position: "absolute", left: 230, top: 1170, transform: `scale(${popIn(t, buttonAt, 0.4) * press})`, display: "flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 999, background: `linear-gradient(90deg, ${PINK}, ${PURPLE})`, border: "5px solid #fff", boxShadow: `0 0 40px ${PINK}` }}>
          <svg width={56} height={56} viewBox="0 0 24 24">
            <path d="M4,4 H20 V16 H9 L4,20 Z" fill="#fff" />
          </svg>
          <div style={{ fontFamily: fonts.ml, fontWeight: 900, fontSize: 52, color: "#fff" }}>കമന്റ് ചെയ്യൂ</div>
        </div>
      )}
      <Danish m={{ pose: "pointing", x: 860, y: 1940, h: 480, enter: "slideR", at: 0.1, flip: true }} />
      {B.map((_, i) => (
        <Sfx key={i} at={bubblesAt + i * 0.25} src={SFX.pop} vol={0.25} />
      ))}
      <Sfx at={tap} src={SFX.pop} vol={0.4} />
    </Synth>
  );
};

export const GTA6_SCENES = {
  worldWaits: WorldWaits,
  logoSlam: LogoSlam,
  hitShelf: HitShelf,
  calendarFlip: CalendarFlip,
  questionCard: QuestionCard,
  budgetStack: BudgetStack,
  leonidaMap: LeonidaMap,
  duoCards: DuoCards,
  notJustGraphics: NotJustGraphics,
  livingWorld: LivingWorld,
  intoTheScreen: IntoTheScreen,
  releaseDate: ReleaseDate,
  preload: Preload,
  consoles: Consoles,
  firstThing: FirstThing,
  choiceSplit: ChoiceSplit,
  gtaComment: GtaComment,
} as const;
