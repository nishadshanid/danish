import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { GodRays, Particles, useT } from "../../world25/Stage";
import type { SceneProps } from "./index";
import { Frame, has, lin, popIn, rnd, Sfx, SFX, Slam } from "./ronaldo";

/* "എന്റെ കപ്പിലെ സിനിമ ചായ" (movie-suggestion series). E01 = 1917 (chaya-1917).
   Everything is drawn 2D / 2.5D. Real images (poster, actor stills) live in public/cinema/<ep>/ and
   fall back to drawn stand-ins until the files exist. All in-shot timings are fractions of `dur`
   where they follow the voice, so a re-timed take keeps the beats in place. */

const GOLD = "#FFD24A";
const CREAM = "#FFF3D6";
const INK = "#15110D";
const FLARE = "255,150,70";
const BLOOD = "#D8392B";
const DANISH_GOLD = "rgba(255,190,40,0.8)";
const JACK_RED = "rgba(230,70,60,0.75)";

type MSpec = { pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none"; at?: number; speech?: { at: number; until?: number; ml: string; en?: string; side?: "left" | "right" } };
const Danish: React.FC<MSpec> = (m) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.15} glow={DANISH_GOLD} speech={m.speech} />;
const Jack: React.FC<MSpec> = (m) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.1} glow={JACK_RED} bob={0.6} speech={m.speech} />;

const SVG: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

const P = (props: Record<string, unknown>, k: string, d: string) => (typeof props[k] === "string" ? (props[k] as string) : d);

// ═══ shared drawn props ═══════════════════════════════════════════════════

/** WWI soldier silhouette (Brodie helmet, pack, rifle). Origin = feet centre, height ≈ 200 units × s. */
const Soldier: React.FC<{ x: number; y: number; s?: number; run?: number; phase?: number; fill?: string; rifle?: boolean; flip?: boolean }> = ({ x, y, s = 1, run = 0, phase = 0, fill = INK, rifle = true, flip }) => {
  const sw = Math.sin(phase) * 32 * run;
  const bob = Math.abs(Math.sin(phase)) * 6 * run;
  const lean = 10 * run;
  return (
    <g transform={`translate(${x},${y - bob * s}) scale(${flip ? -s : s},${s})`}>
      {/* legs */}
      <g transform="translate(0,-92)">
        <rect x={-9} y={0} width={16} height={92} rx={7} fill={fill} transform={`rotate(${sw})`} />
        <rect x={-7} y={0} width={16} height={92} rx={7} fill={fill} transform={`rotate(${-sw})`} />
      </g>
      <g transform={`translate(0,-92) rotate(${lean})`}>
        {/* torso + pack */}
        <rect x={-20} y={-78} width={40} height={84} rx={14} fill={fill} />
        <rect x={-38} y={-72} width={24} height={50} rx={8} fill={fill} />
        {/* arm + rifle */}
        <g transform={`translate(4,-66) rotate(${40 - sw * 0.6})`}>
          <rect x={-6} y={0} width={13} height={60} rx={6} fill={fill} />
        </g>
        {rifle && <rect x={-4} y={-120} width={7} height={120} rx={3} fill={fill} transform={`rotate(${28 + run * 18},0,-40)`} />}
        {/* head + Brodie helmet */}
        <circle cx={2} cy={-92} r={15} fill={fill} />
        <ellipse cx={2} cy={-100} rx={30} ry={6} fill={fill} />
        <path d="M-16,-100 Q2,-128 20,-100 Z" fill={fill} />
      </g>
    </g>
  );
};

/** Kerala glass-tumbler chaya with froth and steam. Origin = glass bottom centre. */
const TeaGlass: React.FC<{ x: number; y: number; s?: number; steam?: number; level?: number; ripple?: number }> = ({ x, y, s = 1, steam = 1, level = 1, ripple = 0 }) => {
  const t = useT();
  const top = -260;
  const surf = top + 40 + (1 - level) * 120;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={120} ry={16} fill="rgba(0,0,0,0.45)" />
      <defs>
        <linearGradient id="tea" x1="0" x2="1">
          <stop offset="0" stopColor="#9A5A28" />
          <stop offset="0.5" stopColor="#D69454" />
          <stop offset="1" stopColor="#8A4E22" />
        </linearGradient>
        <clipPath id="glass">
          <path d={`M-92,${top} L92,${top} L70,0 L-70,0 Z`} />
        </clipPath>
      </defs>
      <g clipPath="url(#glass)">
        <rect x={-100} y={surf} width={200} height={300} fill="url(#tea)" />
        <ellipse cx={0} cy={surf} rx={92} ry={12} fill="#F3DDB8" />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={-40 + k * 38} cy={surf - 2} r={7 + k} fill="#FFF4DE" opacity={0.85} />
        ))}
        {ripple > 0 &&
          [0, 1, 2].map((k) => {
            const r = ((ripple * 2 + k * 0.33) % 1) * 90;
            return <ellipse key={k} cx={0} cy={surf} rx={r} ry={r * 0.14} fill="none" stroke="#FFF4DE" strokeWidth={3} opacity={1 - r / 90} />;
          })}
      </g>
      <path d={`M-92,${top} L92,${top} L70,0 L-70,0 Z`} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.55)" strokeWidth={5} />
      {[-60, -20, 20, 60].map((gx, k) => (
        <line key={k} x1={gx * 1.15} y1={top + 10} x2={gx * 0.85} y2={-10} stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
      ))}
      {steam > 0 &&
        [0, 1, 2].map((k) => {
          const ph = t * 1.4 + k * 2.1;
          const sx = -40 + k * 40;
          const d = `M${sx},${top - 10} C${sx + 30 * Math.sin(ph)},${top - 70} ${sx - 30 * Math.sin(ph + 1)},${top - 130} ${sx + 20 * Math.sin(ph + 2)},${top - 200}`;
          return <path key={k} d={d} fill="none" stroke="rgba(255,250,240,0.5)" strokeWidth={14} strokeLinecap="round" opacity={steam * (0.5 + 0.3 * Math.sin(ph))} style={{ filter: "blur(6px)" }} />;
        })}
    </g>
  );
};

/** Drawn 1917 poster: used when public/cinema/1917/poster.jpg is not there yet. */
const DrawnPoster: React.FC<{ title: string }> = ({ title }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F2A35A 0%, #C8622C 38%, #4A2010 70%, #120806 100%)", overflow: "hidden" }}>
      <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <circle cx={200} cy={250} r={90 + 4 * Math.sin(t * 3)} fill="rgba(255,230,170,0.55)" style={{ filter: "blur(18px)" }} />
        <path d="M0,420 Q60,380 120,410 T260,400 T400,415 L400,600 L0,600 Z" fill="#1A0D08" />
        {[30, 90, 300, 350].map((px, k) => (
          <path key={k} d={`M${px},420 l${6 - k * 3},-${40 + k * 12} l${4},${2} l-${3},${38 + k * 12} Z`} fill="#1A0D08" />
        ))}
        <Soldier x={200} y={430} s={0.95} run={1} phase={t * 9} fill="#1A0D08" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: "9%", textAlign: "center", fontFamily: fonts.latinSerif, fontWeight: 700, fontSize: 120, letterSpacing: "0.04em", color: "#F7E6C8", textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{title}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: "6%", textAlign: "center", fontFamily: fonts.latin, fontWeight: 700, fontSize: 22, letterSpacing: "0.3em", color: "rgba(255,240,220,0.8)" }}>TIME IS THE ENEMY</div>
    </div>
  );
};

const Poster: React.FC<{ x: number; y: number; w: number; h: number; src?: string; title?: string; rot?: number; glow?: number; style?: React.CSSProperties }> = ({ x, y, w, h, src, title = "1917", rot = 0, glow = 0.5, style }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, borderRadius: 14, overflow: "hidden", border: "6px solid #F4E6C8", boxShadow: `0 30px 60px rgba(0,0,0,0.6), 0 0 ${90 * glow}px rgba(${FLARE},${glow})`, ...style }}>
    {has(src) ? <Img src={staticFile(src!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <DrawnPoster title={title} />}
  </div>
);

/** A film strip of `n` frames. `seams` marks frame indices drawn with a stitched seam; `gaps` pushes cut frames apart. */
const FilmStrip: React.FC<{ x: number; y: number; frameW?: number; h?: number; n: number; offset?: number; tint?: (i: number) => string; gaps?: number[]; gapPx?: number; seamGlow?: number; seams?: number[]; content?: (i: number) => React.ReactNode }> = ({ x, y, frameW = 220, h = 200, n, offset = 0, tint, gaps = [], gapPx = 0, seamGlow = 0, seams = [], content }) => {
  const els: React.ReactNode[] = [];
  let cx = x - offset;
  for (let i = 0; i < n; i++) {
    if (gaps.includes(i)) cx += gapPx;
    const fx = cx;
    els.push(
      <g key={i} transform={`translate(${fx},${y - h / 2}) rotate(${gaps.includes(i) ? (rnd(i) - 0.5) * gapPx * 0.06 : 0},${frameW / 2},${h / 2})`}>
        <rect x={0} y={0} width={frameW} height={h} fill="#141110" />
        {new Array(5).fill(0).map((_, k) => (
          <g key={k}>
            <rect x={14 + k * (frameW / 5)} y={10} width={20} height={16} rx={3} fill="#E9DFC8" opacity={0.85} />
            <rect x={14 + k * (frameW / 5)} y={h - 26} width={20} height={16} rx={3} fill="#E9DFC8" opacity={0.85} />
          </g>
        ))}
        <rect x={10} y={36} width={frameW - 20} height={h - 72} rx={6} fill={tint ? tint(i) : "#B87A42"} />
        <g transform={`translate(${frameW / 2},${h - 40})`}>{content ? content(i) : null}</g>
      </g>,
    );
    if (seams.includes(i)) {
      els.push(
        <g key={`s${i}`} transform={`translate(${fx},${y - h / 2})`}>
          <line x1={0} y1={0} x2={0} y2={h} stroke={GOLD} strokeWidth={6} opacity={seamGlow} style={{ filter: `drop-shadow(0 0 14px ${GOLD})` }} />
          {new Array(6).fill(0).map((_, k) => (
            <line key={k} x1={-10} y1={20 + k * ((h - 30) / 6)} x2={10} y2={30 + k * ((h - 30) / 6)} stroke={GOLD} strokeWidth={4} opacity={seamGlow} />
          ))}
        </g>,
      );
    }
    cx += frameW;
  }
  return <g>{els}</g>;
};
const STRIP_TINTS = ["#B5713A", "#8E5A34", "#C98A4C", "#6E5A44", "#A86A3A", "#7C6248"];
const stripContent = (i: number) => {
  const k = i % 4;
  if (k === 0) return <Soldier x={0} y={0} s={0.6} run={1} phase={i} />;
  if (k === 1)
    return (
      <g>
        <Soldier x={-24} y={0} s={0.5} run={0.6} phase={i * 2} />
        <Soldier x={26} y={0} s={0.5} run={0.6} phase={i * 2 + 1.5} />
      </g>
    );
  if (k === 2) return <path d="M-90,0 L-60,-60 L-30,-30 L0,-80 L40,-20 L90,0 Z" fill={INK} opacity={0.85} />;
  return <circle cx={0} cy={-50} r={34} fill="rgba(255,230,170,0.9)" />;
};

/** Smoky battlefield sky with drifting smoke and an optional flare. */
const WarSky: React.FC<{ hue?: "dusk" | "night"; children?: React.ReactNode; flare?: number }> = ({ hue = "dusk", children, flare = 0 }) => {
  const t = useT();
  const bg = hue === "dusk" ? "linear-gradient(180deg, #2B1A14 0%, #7A3E1E 38%, #C9763A 52%, #4A2A18 68%, #160F0B 100%)" : "linear-gradient(180deg, #0B0D14 0%, #1F1C26 40%, #4A2C1C 58%, #120C0A 100%)";
  const fx = 300 + ((t * 120) % 600);
  const fy = 420 + Math.pow((fx - 600) / 300, 2) * 140;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {flare > 0 && <AbsoluteFill style={{ background: `radial-gradient(40% 25% at ${(fx / 1080) * 100}% ${(fy / 1920) * 100}%, rgba(${FLARE},${0.45 * flare}), transparent 70%)` }} />}
      <SVG>
        {new Array(7).fill(0).map((_, k) => {
          const x = ((rnd(k) * 1400 + t * (14 + k * 4)) % 1500) - 200;
          return <ellipse key={k} cx={x} cy={500 + rnd(k, 1) * 600} rx={260 + rnd(k, 2) * 200} ry={90 + rnd(k, 3) * 60} fill="rgba(60,48,40,0.45)" style={{ filter: "blur(30px)" }} />;
        })}
        {flare > 0 && (
          <g opacity={flare}>
            <circle cx={fx} cy={fy} r={9} fill="#FFF2C8" />
            <circle cx={fx} cy={fy} r={40} fill={`rgba(${FLARE},0.45)`} style={{ filter: "blur(10px)" }} />
          </g>
        )}
      </SVG>
      {children}
      <Particles count={40} color="255,190,140" size={[1, 3]} seed="ash" rise speed={0.6} />
    </AbsoluteFill>
  );
};

/** Ridge with broken trees, posts and barbed wire. */
const Ridge: React.FC<{ y: number; color?: string; shift?: number; wire?: boolean; scale?: number }> = ({ y, color = "#1A120D", shift = 0, wire, scale = 1 }) => {
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = i * 60 - 120 - (shift % 60);
    pts.push(`${x},${y - Math.sin(i * 1.3 + Math.floor(shift / 60) * 1.3) * 18 * scale - rnd(i + Math.floor(shift / 60), 4) * 20 * scale}`);
  }
  return (
    <g>
      <polygon points={`-200,1920 ${pts.join(" ")} 1300,1920`} fill={color} />
      {new Array(6).fill(0).map((_, k) => {
        const x = ((k * 230 + 80 - shift) % 1380 + 1380) % 1380 - 150;
        return (
          <g key={k} transform={`translate(${x},${y - 10}) scale(${scale})`}>
            {k % 2 === 0 ? <path d="M0,0 L4,-150 L-24,-200 M3,-110 L32,-150 M2,-70 L-20,-100" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" /> : <rect x={-4} y={-70} width={8} height={70} fill={color} />}
          </g>
        );
      })}
      {wire && (
        <path d={new Array(30).fill(0).map((_, i) => `${i === 0 ? "M" : "L"}${i * 40 - 60 - (shift % 40)},${y - 40 + (i % 2 ? -14 : 12)}`).join(" ")} stroke={color} strokeWidth={3} fill="none" />
      )}
    </g>
  );
};

/** Card with a typed headline line (wipe reveal so Malayalam clusters stay intact). */
const Wipe: React.FC<{ text: string; sub?: string; x?: number; y: number; at: number; len?: number; size?: number; color?: string; align?: "center" | "left" }> = ({ text, sub, x = 540, y, at, len = 0.7, size = 64, color = CREAM, align = "center" }) => {
  const t = useT();
  const p = lin(t, at, at + len);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, textAlign: align, clipPath: `inset(0 ${100 - p * 100}% 0 0)` }}>
      <div style={{ display: "inline-block", fontFamily: fonts.ml, fontWeight: 800, fontSize: size, color, lineHeight: 1.2, WebkitTextStroke: "5px #120C08", paintOrder: "stroke fill", textShadow: "0 6px 16px rgba(0,0,0,0.6)" }}>{text}</div>
      {sub && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.24em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.85)" }}>{sub}</div>}
    </div>
  );
};

const TagLabel: React.FC<{ text: string; x: number; y: number; at: number; color?: string; size?: number; font?: string }> = ({ text, x, y, at, color = GOLD, size = 34, font = fonts.latin }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, padding: "8px 24px", borderRadius: 14, background: "rgba(12,9,7,0.78)", border: `3px solid ${color}`, fontFamily: font, fontWeight: 800, fontSize: size, letterSpacing: font === fonts.latin ? "0.12em" : 0, color, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>
      {text}
    </div>
  );
};

const WarmRoom: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 42%, #5A3418 0%, #2A170C 55%, #0E0806 100%)" }}>
    <SVG>
      {new Array(14).fill(0).map((_, k) => (
        <circle key={k} cx={rnd(k, 1) * 1080} cy={200 + rnd(k, 2) * 1200} r={30 + rnd(k, 3) * 60} fill={`rgba(255,${170 + rnd(k) * 60},90,${0.08 + rnd(k, 5) * 0.1})`} style={{ filter: "blur(8px)" }} />
      ))}
      <rect x={0} y={1640} width={1080} height={280} fill="#3A2214" />
      <rect x={0} y={1640} width={1080} height={10} fill="#5A3820" />
    </SVG>
    {children}
  </AbsoluteFill>
);

// ═══ 1. chayaHook ═══════════════════════════════════════════════════════
const ChayaHook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const title = P(props, "title", "1917");
  const genre = P(props, "genre", "WAR MOVIE");
  const rise = Easing.out(Easing.cubic)(lin(t, 0.18 * dur, 0.42 * dur));
  const slamAt = 0.66 * dur;
  const flash = t > slamAt ? Math.max(0, 1 - (t - slamAt) / 0.35) : 0;
  const shake = t > slamAt && t < slamAt + 0.45 ? Math.sin(t * 95) * 14 * (1 - (t - slamAt) / 0.45) : 0;
  const s = popIn(t, slamAt, 0.25);
  return (
    <WarmRoom>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
        <SVG>
          {/* steam ribbon that turns into a film strip */}
          {new Array(10).fill(0).map((_, k) => {
            const p = k / 10;
            if (p > rise * 1.05) return null;
            const yy = 1500 - p * 600;
            const xx = 800 - p * 260 + Math.sin(p * 7 + t * 2) * 50;
            return (
              <g key={k} transform={`translate(${xx},${yy}) rotate(${Math.sin(p * 7 + t * 2) * 20})`} opacity={0.35 + 0.5 * p}>
                <rect x={-50} y={-30} width={100} height={60} rx={6} fill="#1A1410" />
                <rect x={-40} y={-18} width={80} height={36} rx={4} fill={STRIP_TINTS[k % 6]} />
              </g>
            );
          })}
          <TeaGlass x={800} y={1820} s={1.05} />
        </SVG>
        {rise > 0 && <Poster x={540} y={1180 - 420 * rise} w={460} h={660} src={P(props, "poster", "cinema/1917/poster.jpg")} title={title} rot={-3 * (1 - rise) + 2} glow={0.4 + 0.3 * flash} style={{ opacity: Math.min(1, rise * 2), transform: `rotate(${2 - 5 * (1 - rise)}deg) scale(${0.4 + 0.6 * rise})` }} />}
        <TagLabel text={genre} x={540} y={1110} at={0.48 * dur} color="#FF9A5A" size={40} />
        {s > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", transform: `scale(${2.2 - 1.2 * Math.min(1, s)})`, opacity: Math.min(1, s * 2) }}>
            <span style={{ fontFamily: fonts.latinSerif, fontWeight: 700, fontSize: 230, color: CREAM, letterSpacing: "0.05em", textShadow: `0 0 50px rgba(${FLARE},0.9), 0 10px 0 #2A1408` }}>{title}</span>
          </div>
        )}
      </AbsoluteFill>
      <Danish pose="explaining" poses={[{ at: slamAt, pose: "pointing" }]} x={230} y={1900} h={560} at={0.1} />
      <AbsoluteFill style={{ background: `rgba(255,220,170,${flash * 0.7})`, pointerEvents: "none" }} />
      <Sfx at={slamAt} src={SFX.sting} vol={0.5} />
    </WarmRoom>
  );
};

// ═══ 2. clapperFacts ════════════════════════════════════════════════════
const ClapperFacts: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const beats = [0.06, 0.36, 0.64].map((f) => f * dur);
  const slates = ["WORLD WAR I", "2019", "DIR. SAM MENDES"];
  let cur = -1;
  beats.forEach((b, i) => {
    if (t >= b) cur = i;
  });
  const lastBeat = cur >= 0 ? beats[cur] : 0;
  const snap = cur >= 0 ? Math.min(1, (t - lastBeat) / 0.12) : 0;
  const armAngle = cur < 0 ? -28 : t - lastBeat < 0.12 ? -28 * (1 - snap) : Math.min(-0.01, -28 * lin(t, lastBeat + 0.5, lastBeat + 0.8));
  const cards = [
    { at: beats[0] + 0.15, ml: "ഒന്നാം ലോകമഹായുദ്ധം", en: "World War I", kind: "helmet" },
    { at: beats[1] + 0.15, ml: "2019", en: "Released", kind: "year" },
    { at: beats[2] + 0.15, ml: "സാം മെൻഡിസ്", en: "Director", kind: "photo" },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 35%, #3A2A1C 0%, #160F0A 70%)" }}>
      <GodRays x={540} y={300} color="255,210,150" strength={0.35} />
      <SVG>
        <g transform="translate(540,660)">
          <rect x={-360} y={-20} width={720} height={300} rx={18} fill="#1A1714" stroke="#EDE3CF" strokeWidth={6} />
          {/* slate text */}
          <text x={0} y={110} textAnchor="middle" fontFamily="Noto Sans" fontWeight={800} fontSize={cur === 2 ? 64 : 92} fill="#F2E8D2">
            {cur >= 0 ? slates[cur] : ""}
          </text>
          <line x1={-340} y1={170} x2={340} y2={170} stroke="#EDE3CF" strokeWidth={3} opacity={0.6} />
          <text x={-320} y={225} fontFamily="Noto Sans" fontWeight={700} fontSize={34} fill="#CFC3AA">SCENE 1917</text>
          <text x={320} y={225} textAnchor="end" fontFamily="Noto Sans" fontWeight={700} fontSize={34} fill="#CFC3AA">TAKE {Math.max(1, cur + 1)}</text>
          {/* hinged arm */}
          <g transform={`translate(-360,-20) rotate(${armAngle})`}>
            <rect x={0} y={-70} width={720} height={70} rx={10} fill="#EDE3CF" />
            {new Array(6).fill(0).map((_, k) => (
              <path key={k} d={`M${k * 125 + 10},-70 l60,0 l-40,70 l-60,0 Z`} fill="#1A1714" />
            ))}
          </g>
          <rect x={-360} y={-20} width={720} height={60} fill="#EDE3CF" />
          {new Array(6).fill(0).map((_, k) => (
            <path key={k} d={`M${-360 + k * 125 + 50},-20 l60,0 l-40,60 l-60,0 Z`} fill="#1A1714" />
          ))}
        </g>
      </SVG>
      {cards.map((c, i) => {
        const s = popIn(t, c.at, 0.45);
        if (s <= 0) return null;
        const x = 190 + i * 350;
        return (
          <div key={i} style={{ position: "absolute", left: x - 160, top: 1060 + (1 - Math.min(1, s)) * 200, width: 320, height: 430, transform: `rotate(${(i - 1) * 4}deg) scale(${0.8 + 0.2 * s})`, opacity: Math.min(1, s * 1.5), borderRadius: 22, background: "#F2E6CC", boxShadow: "0 20px 40px rgba(0,0,0,0.55)", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 14, right: 14, top: 14, height: 280, borderRadius: 14, overflow: "hidden", background: "#2A1E14" }}>
              {c.kind === "photo" ? (
                has("cinema/1917/sam-mendes.jpg") ? <Img src={staticFile("cinema/1917/sam-mendes.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%" }} /> : null
              ) : c.kind === "helmet" ? (
                <svg viewBox="0 0 200 180" style={{ width: "100%", height: "100%" }}>
                  <rect width={200} height={180} fill="#5A3A20" />
                  <ellipse cx={100} cy={120} rx={86} ry={16} fill="#2A2418" />
                  <path d="M40,120 Q100,30 160,120 Z" fill="#3E3828" />
                  <path d="M60,112 Q100,52 140,112" fill="none" stroke="#6A6046" strokeWidth={5} />
                </svg>
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg,#B5452C,#6A2414)", fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: "#FFF3D6" }}>2019</div>
              )}
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 304, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: c.ml.length > 12 ? 34 : 46, color: INK, lineHeight: 1.15, padding: "0 10px" }}>{c.ml}</div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 22, letterSpacing: "0.16em", color: "#8A5A2A" }}>{c.en.toUpperCase()}</div>
          </div>
        );
      })}
      <Danish pose="explaining" poses={[{ at: beats[2], pose: "pointing" }]} x={880} y={1910} h={400} at={0.3} />
      {beats.map((b, i) => (
        <Sfx key={i} at={b + 0.1} src={SFX.stamp} vol={0.3} />
      ))}
    </AbsoluteFill>
  );
};

// ═══ 3. warLandscape ════════════════════════════════════════════════════
const WarLandscape: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const burnAt = 0.3 * dur;
  const r = Math.max(0, (t - burnAt) / 0.9) * 1400;
  const push = 1 + 0.08 * lin(t, 0, dur);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <WarSky flare={lin(t, burnAt + 0.6, burnAt + 1.2)}>
          <SVG>
            <Ridge y={1150} color="#3A2A20" shift={t * 20} scale={0.7} />
            <Ridge y={1350} color="#22170F" shift={t * 45} wire />
            <Ridge y={1600} color="#120C08" shift={t * 90} scale={1.4} wire />
            {/* sandbags */}
            {new Array(9).fill(0).map((_, k) => (
              <ellipse key={k} cx={k * 130 - ((t * 90) % 130)} cy={1700} rx={80} ry={36} fill="#0C0806" />
            ))}
          </SVG>
        </WarSky>
      </AbsoluteFill>
      <Wipe text="ഒന്നാം ലോകമഹായുദ്ധം" sub="WORLD WAR I · 1914–1918" y={1420} at={burnAt + 1.0} len={0.8} size={74} />
      {/* chapter card burning away */}
      {r < 1400 && (
        <AbsoluteFill style={{ WebkitMaskImage: `radial-gradient(circle at 58% 52%, transparent ${r}px, black ${r + 50}px)`, maskImage: `radial-gradient(circle at 58% 52%, transparent ${r}px, black ${r + 50}px)` }}>
          <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 50%, #EAD9B4, #C6A877 80%, #8A6A40)" }} />
          <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center" }}>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.4em", color: "#6A4A22" }}>CHAPTER 1</div>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 200, color: "#2A1A0C", lineHeight: 1.1 }}>കഥ</div>
            <div style={{ fontFamily: fonts.latinSerif, fontSize: 46, color: "#5A3A18", letterSpacing: "0.2em" }}>THE STORY</div>
          </div>
        </AbsoluteFill>
      )}
      {r > 0 && r < 1400 && <AbsoluteFill style={{ background: `radial-gradient(circle at 58% 52%, transparent ${r - 10}px, rgba(255,140,40,0.95) ${r + 10}px, rgba(255,90,20,0.6) ${r + 34}px, transparent ${r + 60}px)`, mixBlendMode: "screen" }} />}
      <Sfx at={burnAt} src={SFX.whoosh} vol={0.3} />
    </AbsoluteFill>
  );
};

// ═══ 4. missionBrief ════════════════════════════════════════════════════
const SoldierPortrait: React.FC<{ src: string; name: string; x: number; y: number; at: number; rot: number }> = ({ src, name, x, y, at, rot }) => {
  const t = useT();
  const s = popIn(t, at, 0.5);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 180, top: y - 230, width: 360, height: 480, transform: `rotate(${rot}deg) rotateY(${(1 - Math.min(1, s)) * 90}deg) scale(${0.85 + 0.15 * s})`, background: "#F2E8D2", borderRadius: 10, boxShadow: "0 24px 44px rgba(0,0,0,0.6)", padding: 18, boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: 360, borderRadius: 6, overflow: "hidden", position: "relative", background: "linear-gradient(180deg,#C8925A,#6A4024)" }}>
        {has(src) ? (
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "sepia(0.35)" }} />
        ) : (
          <svg viewBox="0 0 300 360" style={{ width: "100%", height: "100%" }}>
            <Soldier x={150} y={420} s={1.9} fill="#2A1A10" />
          </svg>
        )}
      </div>
      <div style={{ textAlign: "center", fontFamily: fonts.latinSerif, fontWeight: 700, fontSize: 44, color: INK, marginTop: 14, letterSpacing: "0.06em" }}>{name}</div>
      <div style={{ position: "absolute", top: -14, left: 150, width: 60, height: 26, background: "rgba(240,220,170,0.75)", transform: "rotate(-4deg)" }} />
    </div>
  );
};
const MissionBrief: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const envAt = 0.52 * dur;
  const env = Easing.out(Easing.cubic)(lin(t, envAt, envAt + 0.6));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2A2018 0%, #1A130D 60%, #0E0A07 100%)" }}>
      {/* lamp cone */}
      <AbsoluteFill style={{ background: "radial-gradient(45% 30% at 50% 72%, rgba(255,200,120,0.35), transparent 70%)" }} />
      <SVG>
        {new Array(10).fill(0).map((_, k) => (
          <line key={k} x1={0} y1={360 + k * 90} x2={1080} y2={360 + k * 90} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
        ))}
        <rect x={0} y={1280} width={1080} height={640} fill="#3A2616" />
        <rect x={0} y={1280} width={1080} height={14} fill="#5A3C22" />
      </SVG>
      <SoldierPortrait src="cinema/1917/schofield.jpg" name="SCHOFIELD" x={300} y={700} at={0.1 * dur} rot={-5} />
      <SoldierPortrait src="cinema/1917/blake.jpg" name="BLAKE" x={780} y={700} at={0.25 * dur} rot={5} />
      {/* the envelope sliding across the desk */}
      {env > 0 && (
        <SVG>
          <g transform={`translate(${1300 - 700 * env},1430) rotate(${-6 + 6 * env})`}>
            <rect x={-210} y={-120} width={420} height={240} rx={10} fill="#E8D6B0" stroke="#8A6A40" strokeWidth={4} />
            <path d="M-210,-120 L0,30 L210,-120" fill="none" stroke="#8A6A40" strokeWidth={4} />
            <circle cx={0} cy={30} r={44} fill={BLOOD} />
            <circle cx={0} cy={30} r={30} fill="none" stroke="#8A1E14" strokeWidth={5} />
            <text x={0} y={42} textAnchor="middle" fontFamily="Noto Serif" fontWeight={700} fontSize={34} fill="#FFD8C8">M</text>
          </g>
        </SVG>
      )}
      {t > envAt + 0.7 && <Slam text="URGENT" x={640} y={1600} at={envAt + 0.7} size={86} rot={-8} />}
      <Danish pose="explaining" x={140} y={1910} h={420} at={0.4} flip />
    </AbsoluteFill>
  );
};

// ═══ 5. missionMap ══════════════════════════════════════════════════════
const ROUTE: [number, number][] = [
  [210, 1390],
  [300, 1220],
  [430, 1150],
  [520, 990],
  [470, 860],
  [610, 740],
  [760, 690],
  [860, 560],
];
const along = (pts: [number, number][], p: number) => {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = p * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) {
      const k = d / segs[i];
      return { x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, i };
    }
    d -= segs[i];
  }
  return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], i: segs.length - 1 };
};
const MissionMap: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const p = Easing.inOut(Easing.cubic)(lin(t, 0.12 * dur, 0.85 * dur));
  const head = along(ROUTE, p);
  const drawn = [...ROUTE.slice(0, head.i + 1), [head.x, head.y] as [number, number]];
  const unfold = Easing.out(Easing.back(1.2))(lin(t, 0, 0.5));
  return (
    <AbsoluteFill style={{ background: "#1A120C" }}>
      <AbsoluteFill style={{ transform: `perspective(1600px) rotateX(${(1 - unfold) * 70}deg) scale(${0.9 + 0.1 * unfold})`, transformOrigin: "50% 100%" }}>
        <SVG>
          <defs>
            <pattern id="hatch" width={24} height={24} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={24} height={24} fill="rgba(200,50,40,0.18)" />
              <line x1={0} y1={0} x2={0} y2={24} stroke="rgba(190,40,30,0.55)" strokeWidth={6} />
            </pattern>
          </defs>
          <rect x={60} y={380} width={960} height={1180} rx={16} fill="#E4D2A8" stroke="#8A6A40" strokeWidth={6} />
          {new Array(8).fill(0).map((_, k) => (
            <g key={k} opacity={0.25}>
              <line x1={60 + k * 120} y1={380} x2={60 + k * 120} y2={1560} stroke="#8A6A40" strokeWidth={2} />
              <line x1={60} y1={380 + k * 148} x2={1020} y2={380 + k * 148} stroke="#8A6A40" strokeWidth={2} />
            </g>
          ))}
          {/* contours + river */}
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={760} cy={1180} rx={120 + k * 60} ry={70 + k * 40} fill="none" stroke="#A88A5A" strokeWidth={3} opacity={0.6} />
          ))}
          <path d="M60,820 C260,760 360,940 560,880 S860,980 1020,920" fill="none" stroke="#6A8AA0" strokeWidth={14} opacity={0.7} />
          {/* enemy territory */}
          <path d="M120,1100 C300,1000 640,1040 980,960 L980,640 C700,700 400,640 120,760 Z" fill="url(#hatch)" stroke="rgba(180,40,30,0.7)" strokeWidth={4} strokeDasharray="14 10" opacity={lin(t, 0.25 * dur, 0.4 * dur)} />
          {/* route */}
          <polyline points={drawn.map((q) => q.join(",")).join(" ")} fill="none" stroke="#2A1A0C" strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
          {/* start + target flags */}
          <g transform="translate(210,1390)">
            <rect x={-6} y={-90} width={8} height={90} fill="#2A1A0C" />
            <path d="M2,-90 L70,-74 L2,-58 Z" fill="#2A5FB0" />
          </g>
          <g transform="translate(860,560)">
            <circle r={36 + 8 * Math.sin(t * 6)} fill="none" stroke={BLOOD} strokeWidth={6} opacity={0.8} />
            <rect x={-6} y={-90} width={8} height={90} fill="#2A1A0C" />
            <path d="M2,-90 L70,-74 L2,-58 Z" fill="#2A5FB0" />
          </g>
          {/* travelling envelope */}
          <g transform={`translate(${head.x},${head.y - 40}) rotate(${Math.sin(t * 8) * 6})`}>
            <rect x={-38} y={-26} width={76} height={52} rx={6} fill="#FFF3D6" stroke="#2A1A0C" strokeWidth={4} />
            <path d="M-38,-26 L0,6 L38,-26" fill="none" stroke="#2A1A0C" strokeWidth={4} />
            <circle cx={0} cy={6} r={9} fill={BLOOD} />
          </g>
        </SVG>
        <TagLabel text="ബ്രിട്ടീഷ് ക്യാമ്പ്" x={300} y={1480} at={0.1 * dur} font={fonts.ml} color="#2A5FB0" size={36} />
        <TagLabel text="ശത്രു പ്രദേശം" x={720} y={880} at={0.3 * dur} font={fonts.ml} color={BLOOD} size={40} />
        <TagLabel text="സന്ദേശം" x={860} y={450} at={0.8 * dur} font={fonts.ml} color={GOLD} size={38} />
      </AbsoluteFill>
      <Sfx at={0.1} src={SFX.whoosh} vol={0.25} />
    </AbsoluteFill>
  );
};

// ═══ 6. troopsCounter ═══════════════════════════════════════════════════
const Troops: React.FC<{ fill: number; march: number; rows?: number; y0?: number; fog?: number }> = ({ fill, march, rows = 6, y0 = 900 }) => {
  const t = useT();
  const els: React.ReactNode[] = [];
  const per = 13;
  for (let r = 0; r < rows; r++) {
    const s = 0.35 + r * 0.13;
    const y = y0 + r * 110;
    for (let c = 0; c < per; c++) {
      const idx = r * per + c;
      if (idx / (rows * per) > fill) continue;
      const x = ((c * (1180 / per) + rnd(idx) * 30 + march * (30 + r * 10)) % 1240) - 80;
      els.push(<Soldier key={idx} x={x} y={y} s={s} run={0.45} phase={t * 7 + idx} fill={`rgb(${20 + (rows - r) * 9},${16 + (rows - r) * 7},${12 + (rows - r) * 5})`} />);
    }
  }
  return <g>{els}</g>;
};
const BigCounter: React.FC<{ to: number; at: number; len: number; y: number; label: string; en?: string }> = ({ to, at, len, y, label, en }) => {
  const t = useT();
  const p = Easing.out(Easing.cubic)(lin(t, at, at + len));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center" }}>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 210, color: GOLD, lineHeight: 1, textShadow: `0 0 40px rgba(255,200,80,0.6), 0 10px 0 #3A2408`, transform: `scale(${p >= 1 ? 1 + 0.08 * Math.max(0, 1 - (t - at - len) / 0.3) : 1})` }}>{Math.round(to * p)}</div>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: CREAM, WebkitTextStroke: "4px #120C08", paintOrder: "stroke fill" }}>{label}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 28, letterSpacing: "0.22em", color: "#E8C89A" }}>{en}</div>}
    </div>
  );
};
const TroopsCounter: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <WarSky>
      <SVG>
        <Ridge y={980} color="#3A2A20" scale={0.6} shift={t * 10} />
        <Troops fill={lin(t, 0.2, 0.65 * dur)} march={t} />
      </SVG>
      <BigCounter to={1600} at={0.2} len={0.6 * dur} y={380} label="സൈനികർ" en="Soldiers ready to attack" />
      <Sfx at={0.6 * dur + 0.2} src={SFX.chime} vol={0.3} />
    </WarSky>
  );
};

// ═══ 7. trapReveal ══════════════════════════════════════════════════════
const TrapReveal: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const clear = lin(t, 0.25 * dur, 0.5 * dur);
  const trap = lin(t, 0.45 * dur, 0.62 * dur);
  const snapAt = 0.62 * dur;
  const jaw = t > snapAt ? Math.min(1, (t - snapAt) / 0.12) : 0;
  return (
    <WarSky hue="night">
      <SVG>
        <Ridge y={1000} color="#1A1418" scale={0.7} />
        {/* hidden enemy guns on the ridge */}
        {[640, 800, 950].map((x, k) => (
          <g key={k} transform={`translate(${x},${960 - k * 20})`} opacity={clear}>
            <rect x={-60} y={-30} width={120} height={40} rx={10} fill="#0A0808" />
            <rect x={-130} y={-22} width={100} height={12} fill="#0A0808" />
            <circle cx={-130} cy={-16} r={10 + 6 * Math.sin(t * 9 + k)} fill={BLOOD} opacity={0.9} style={{ filter: "blur(2px)" }} />
          </g>
        ))}
        <Troops fill={1} march={t * 0.8} rows={4} y0={1180} />
        {/* giant trap */}
        <g transform="translate(700,1500)" opacity={trap} style={{ filter: `drop-shadow(0 0 18px ${BLOOD})` }}>
          <ellipse cx={0} cy={0} rx={300} ry={60} fill="none" stroke={BLOOD} strokeWidth={10} />
          <g transform={`rotate(${-60 + 60 * jaw})`}>
            <path d="M-300,0 A300,300 0 0 1 300,0" fill="none" stroke={BLOOD} strokeWidth={10} />
            {new Array(9).fill(0).map((_, k) => {
              const a = Math.PI + (k + 0.5) * (Math.PI / 9);
              return <path key={k} d={`M${Math.cos(a) * 300},${Math.sin(a) * 300} L${Math.cos(a) * 250},${Math.sin(a) * 250}`} stroke={BLOOD} strokeWidth={10} />;
            })}
          </g>
          <g transform={`scale(1,-1) rotate(${-60 + 60 * jaw})`}>
            <path d="M-300,0 A300,300 0 0 1 300,0" fill="none" stroke={BLOOD} strokeWidth={10} opacity={0.6} />
          </g>
        </g>
      </SVG>
      {/* fog that clears */}
      <AbsoluteFill style={{ background: `linear-gradient(90deg, transparent 20%, rgba(150,140,130,${0.85 * (1 - clear)}) 55%, rgba(150,140,130,${0.95 * (1 - clear)}) 100%)`, filter: "blur(20px)" }} />
      <Slam text="TRAP!" sub="ഇതൊരു കെണിയാണ്" x={540} y={620} at={snapAt + 0.05} size={130} />
      <Sfx at={snapAt} src={SFX.gavel} vol={0.45} />
    </WarSky>
  );
};

// ═══ 8. ticktock ════════════════════════════════════════════════════════
const Ticktock: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const speed = 1 + t * 1.8;
  const minute = t * 90 * speed;
  const hour = minute / 12;
  const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2.4)), 12);
  const candles = 8;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(60% 45% at 50% 42%, #3A1E14 0%, #140A08 75%)" }}>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${200 + 120 * beat}px rgba(200,20,10,${0.35 + 0.4 * beat})` }} />
      <SVG>
        <g transform={`translate(540,830) scale(${1 + 0.02 * beat})`}>
          <path d="M0,-370 C-40,-460 40,-460 0,-520" stroke="#C9A14A" strokeWidth={10} fill="none" />
          <circle cx={0} cy={-350} r={30} fill="none" stroke="#C9A14A" strokeWidth={12} />
          <circle r={330} fill="#C9A14A" />
          <circle r={300} fill="#F4EAD2" />
          {new Array(60).fill(0).map((_, k) => {
            const a = (k / 60) * Math.PI * 2;
            const long = k % 5 === 0;
            return <line key={k} x1={Math.sin(a) * (long ? 250 : 270)} y1={-Math.cos(a) * (long ? 250 : 270)} x2={Math.sin(a) * 290} y2={-Math.cos(a) * 290} stroke={INK} strokeWidth={long ? 8 : 3} />;
          })}
          {[12, 3, 6, 9].map((n, k) => (
            <text key={n} x={Math.sin((k * Math.PI) / 2) * 205} y={-Math.cos((k * Math.PI) / 2) * 205 + 22} textAnchor="middle" fontFamily="Noto Serif" fontWeight={700} fontSize={64} fill={INK}>
              {n}
            </text>
          ))}
          <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hour})`} />
          <line x1={0} y1={30} x2={0} y2={-240} stroke={BLOOD} strokeWidth={8} strokeLinecap="round" transform={`rotate(${minute})`} />
          <circle r={18} fill={INK} />
        </g>
        {/* lives as candle flames going out */}
        {new Array(candles).fill(0).map((_, k) => {
          const x = 150 + k * 112;
          const outAt = 0.35 * dur + k * ((0.5 * dur) / candles);
          const lit = 1 - lin(t, outAt, outAt + 0.25);
          return (
            <g key={k} transform={`translate(${x},1460)`}>
              <rect x={-16} y={0} width={32} height={110} rx={6} fill="#EDE0C4" />
              {lit > 0 && (
                <g opacity={lit}>
                  <circle cx={0} cy={-30} r={34} fill="rgba(255,170,60,0.35)" style={{ filter: "blur(8px)" }} />
                  <path d={`M0,-62 C${14 + 4 * Math.sin(t * 13 + k)},-30 14,-6 0,0 C-14,-6 -14,-30 0,-62 Z`} fill="#FFC24A" />
                </g>
              )}
              {lit < 1 && lit > 0.01 ? null : lit <= 0.01 && <path d={`M0,-10 q12,-30 -4,-60`} stroke="rgba(200,200,200,0.4)" strokeWidth={6} fill="none" style={{ filter: "blur(3px)" }} />}
            </g>
          );
        })}
      </SVG>
      <Wipe text="സമയം വളരെ കുറവ്!" sub="TIME IS RUNNING OUT" y={1640} at={0.62 * dur} size={70} color="#FFD0B8" />
      {new Array(Math.ceil(dur / 0.5)).fill(0).map((_, k) => (
        <Sfx key={k} at={k * 0.5} src={SFX.tick} vol={0.18} />
      ))}
    </AbsoluteFill>
  );
};

// ═══ 9. runQuestion ═════════════════════════════════════════════════════
const RunQuestion: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <WarSky flare={1}>
      <SVG>
        <Ridge y={1100} color="#3A2418" shift={t * 60} scale={0.7} />
        <Ridge y={1300} color="#1A100A" shift={t * 160} wire />
        <Soldier x={430} y={1290} s={2.2} run={1} phase={t * 11} fill="#0E0806" />
        <Soldier x={640} y={1300} s={2.2} run={1} phase={t * 11 + 2} fill="#0E0806" />
        <Ridge y={1560} color="#080504" shift={t * 360} scale={1.4} />
      </SVG>
      <Danish pose="curious" x={860} y={1910} h={460} at={0.3 * dur} />
    </WarSky>
  );
};

// ═══ 10. posterCard ═════════════════════════════════════════════════════
const PosterCard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const s = Easing.out(Easing.back(1.4))(lin(t, 0.05, 0.6));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(55% 40% at 50% 40%, #5A2C14 0%, #1A0E08 70%)" }}>
      <GodRays x={540} y={180} color="255,200,140" strength={0.6} />
      <Particles count={30} color="255,200,140" size={[1, 3]} seed="pc" glow />
      <Poster x={500} y={860} w={520} h={760} src={P(props, "poster", "cinema/1917/poster.jpg")} title={P(props, "title", "1917")} glow={0.6} style={{ transform: `translateY(${(1 - s) * -900}px) rotate(${-3 + 3 * s}deg)` }} />
      <Danish pose="pointing" x={880} y={1910} h={520} at={0.25 * dur} flip />
      <Sfx at={0.45} src={SFX.stamp} vol={0.35} />
    </AbsoluteFill>
  );
};

// ═══ 11. cameraReveal ═══════════════════════════════════════════════════
const VintageCamera: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const t = useT();
  const rot = t * 140;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {[-110, 110].map((rx, k) => (
        <g key={k} transform={`translate(${rx},-230) rotate(${rot})`}>
          <circle r={120} fill="#1A1714" stroke="#C9A14A" strokeWidth={8} />
          {new Array(5).fill(0).map((_, j) => {
            const a = (j / 5) * Math.PI * 2;
            return <circle key={j} cx={Math.cos(a) * 66} cy={Math.sin(a) * 66} r={28} fill="#3A332C" />;
          })}
          <circle r={20} fill="#C9A14A" />
        </g>
      ))}
      <rect x={-230} y={-120} width={420} height={260} rx={24} fill="#24201C" stroke="#C9A14A" strokeWidth={6} />
      <rect x={190} y={-60} width={60} height={140} rx={8} fill="#3A332C" />
      <rect x={250} y={-90} width={110} height={200} rx={10} fill="#1A1714" stroke="#C9A14A" strokeWidth={6} />
      <circle cx={305} cy={10} r={52} fill="#0A0A10" stroke="#8AA0C0" strokeWidth={6} />
      <circle cx={290} cy={-6} r={14} fill="rgba(200,220,255,0.6)" />
      <rect x={-200} y={-90} width={90} height={60} rx={8} fill={BLOOD} opacity={0.5 + 0.5 * Math.round((Math.sin(t * 6) + 1) / 2)} />
      <text x={-155} y={-48} textAnchor="middle" fontFamily="Noto Sans" fontWeight={800} fontSize={32} fill="#fff">REC</text>
      <rect x={-30} y={140} width={30} height={200} fill="#1A1714" />
      <path d="M-15,340 L-140,520 M-15,340 L110,520 M-15,340 L-15,520" stroke="#1A1714" strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};
const CameraReveal: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const shutAt = 0.25 * dur;
  const close = lin(t, shutAt, shutAt + 0.25);
  const away = Easing.in(Easing.cubic)(lin(t, shutAt + 0.3, shutAt + 0.7));
  const dropAt = 0.5 * dur;
  const drop = Easing.out(Easing.bounce)(lin(t, dropAt, dropAt + 0.6));
  const flash = t > dropAt + 0.45 ? Math.max(0, 1 - (t - dropAt - 0.45) / 0.3) : 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(60% 45% at 45% 45%, #2E2620 0%, #0E0B09 75%)" }}>
      {t > dropAt && <AbsoluteFill style={{ background: `conic-gradient(from 165deg at 45% 0%, transparent 0deg, rgba(255,230,180,${0.22 * drop}) 15deg, transparent 30deg)` }} />}
      {away < 1 && (
        <SVG>
          <g transform={`translate(${470 - away * 1100},860) rotate(${-away * 30})`}>
            {/* storybook: left page fixed, right page folds onto it */}
            <rect x={-330} y={-230} width={330} height={460} rx={10} fill="#F2E6CC" stroke="#6A4A22" strokeWidth={6} />
            <g transform={`scale(${1 - 2 * close},1)`}>
              <rect x={0} y={-230} width={330} height={460} rx={10} fill={close > 0.5 ? "#7A2A1A" : "#F2E6CC"} stroke="#6A4A22" strokeWidth={6} />
            </g>
            {close < 0.5 && (
              <>
                <text x={-165} y={30} textAnchor="middle" fontFamily="Anek Malayalam" fontWeight={800} fontSize={140} fill="#2A1A0C">കഥ</text>
                <Soldier x={165} y={120} s={1.1} run={1} phase={t * 9} fill="#2A1A0C" />
              </>
            )}
          </g>
        </SVG>
      )}
      {t > dropAt && (
        <SVG>
          <g transform={`translate(0,${(1 - drop) * -1300})`}>
            <VintageCamera x={440} y={900} s={1.2} />
          </g>
        </SVG>
      )}
      <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.85})` }} />
      <Wipe text="ചിത്രീകരിച്ച രീതി!" sub="THE WAY IT WAS SHOT" x={60} align="left" y={1620} at={dropAt + 0.6} size={70} color={GOLD} />
      <Danish pose="thinking" poses={[{ at: dropAt + 0.5, pose: "pointing" }]} x={930} y={1910} h={400} at={0.1} />
      <Sfx at={shutAt} src={SFX.whoosh} vol={0.3} />
      <Sfx at={dropAt + 0.45} src={SFX.stamp} vol={0.4} />
    </AbsoluteFill>
  );
};

// ═══ 12. oneTakeStrip ═══════════════════════════════════════════════════
const Timecode: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const total = t * 37;
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(Math.floor(total % 60)).padStart(2, "0");
  const ff = String(Math.floor((total * 24) % 24)).padStart(2, "0");
  return <div style={{ position: "absolute", left: x, top: y, fontFamily: "monospace", fontWeight: 700, fontSize: 52, color: "#FF6A5A", letterSpacing: "0.08em" }}>● {mm}:{ss}:{ff}</div>;
};
const OneTakeStrip: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 45%, #2A1E16 0%, #0C0907 80%)" }}>
      <SVG>
        <g transform="rotate(-8,540,800)">
          <FilmStrip x={-200} y={800} n={12} offset={(t * 260) % 1320} tint={(i) => STRIP_TINTS[i % 6]} content={stripContent} />
          <FilmStrip x={1120} y={800} n={12} offset={(t * 260) % 1320} tint={(i) => STRIP_TINTS[(i + 3) % 6]} content={stripContent} />
        </g>
      </SVG>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 120, color: GOLD, letterSpacing: "0.06em", textShadow: "0 0 40px rgba(255,200,80,0.6)", transform: `scale(${popIn(t, 0.2 * dur, 0.4)})` }}>ONE SHOT</div>
      <div style={{ position: "absolute", left: 120, top: 1080, padding: "18px 30px", background: "#1A1714", border: "4px solid #EDE3CF", borderRadius: 14 }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, color: "#EDE3CF", letterSpacing: "0.12em" }}>TAKE</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 130, color: "#EDE3CF", lineHeight: 1 }}>1</div>
      </div>
      <Timecode t={t} x={420} y={1150} />
      <Danish pose="explaining" x={820} y={1910} h={480} at={0.2} />
    </AbsoluteFill>
  );
};

// ═══ 13a. cutsVsFlow ════════════════════════════════════════════════════
const CutsVsFlow: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const cutTimes = [0.12, 0.24, 0.36, 0.48].map((f) => f * dur);
  const nCut = cutTimes.filter((c) => t >= c).length;
  const flowAt = 0.55 * dur;
  const flow = lin(t, flowAt, flowAt + 0.5);
  const scissorX = 120 + ((t / (0.5 * dur)) % 1) * 840;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1E1612 0%, #120D0A 100%)" }}>
      <Wipe text="സാധാരണ സിനിമ" sub="A NORMAL FILM" y={400} at={0.05} size={60} />
      <SVG>
        <FilmStrip x={-40} y={720} frameW={200} h={180} n={6} offset={0} tint={(i) => STRIP_TINTS[(i * 2) % 6]} gaps={[1, 2, 3, 4].slice(0, nCut)} gapPx={40} content={stripContent} />
        {t < 0.5 * dur && (
          <g transform={`translate(${scissorX},720) rotate(90)`}>
            <circle cx={-30} cy={60} r={22} fill="none" stroke="#E8E8E8" strokeWidth={8} />
            <circle cx={30} cy={60} r={22} fill="none" stroke="#E8E8E8" strokeWidth={8} />
            <path d={`M-20,40 L${10 * Math.sin(t * 20)},-80 M20,40 L${-10 * Math.sin(t * 20)},-80`} stroke="#E8E8E8" strokeWidth={10} strokeLinecap="round" />
          </g>
        )}
      </SVG>
      {cutTimes.map((c, i) => (t >= c && t < c + 0.8 ? <TagLabel key={i} text="CUT!" x={200 + i * 210} y={890 + (i % 2) * 40} at={c} color="#FF6A5A" size={36} /> : null))}
      {flow > 0 && (
        <>
          <div style={{ opacity: flow }}>
            <Wipe text="1917" sub="ONE FLOWING SHOT" y={1040} at={flowAt} size={70} color={GOLD} />
          </div>
          <SVG style={{ opacity: flow }}>
            <g style={{ filter: "drop-shadow(0 0 22px rgba(255,200,80,0.6))" }}>
              <FilmStrip x={-40} y={1380} frameW={200} h={180} n={14} offset={(t * 200) % 1400} tint={(i) => STRIP_TINTS[i % 6]} content={stripContent} />
            </g>
          </SVG>
        </>
      )}
      {cutTimes.map((c, i) => (
        <Sfx key={i} at={c} src={SFX.stamp} vol={0.22} />
      ))}
      <Danish pose="explaining" x={900} y={1910} h={380} at={flowAt} />
    </AbsoluteFill>
  );
};

// ═══ 13b. followCam ═════════════════════════════════════════════════════
const FollowCam: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const brk = (x: number, y: number, sx: number, sy: number) => <path d={`M${x},${y + sy * 60} L${x},${y} L${x + sx * 60},${y}`} stroke="#fff" strokeWidth={8} fill="none" />;
  const lock = popIn(t, 0.15 * dur, 0.4);
  return (
    <WarSky flare={0.6}>
      <SVG>
        <Ridge y={1050} color="#3A2418" shift={t * 50} scale={0.7} />
        <Ridge y={1250} color="#1E140C" shift={t * 120} wire />
        <Soldier x={460} y={1300} s={1.9} run={0.8} phase={t * 9} />
        <Soldier x={640} y={1310} s={1.9} run={0.8} phase={t * 9 + 2.2} />
        {/* trench supports passing in the foreground */}
        {new Array(5).fill(0).map((_, k) => {
          const x = ((k * 520 - t * 420) % 2600 + 2600) % 2600 - 260;
          return <rect key={k} x={x} y={900} width={46} height={1100} fill="#0A0604" />;
        })}
        <rect x={0} y={1500} width={1080} height={420} fill="#0E0906" />
        {/* the camera rig gliding alongside */}
        <g transform={`translate(${880 + Math.sin(t * 2) * 10},1580)`}>
          <rect x={-90} y={-60} width={180} height={110} rx={14} fill="#24201C" stroke="#C9A14A" strokeWidth={5} />
          <circle cx={-110} cy={-6} r={36} fill="#0A0A10" stroke="#8AA0C0" strokeWidth={5} />
          <rect x={-10} y={50} width={20} height={200} fill="#24201C" />
        </g>
        {/* viewfinder locked on the two soldiers */}
        <g opacity={lock} transform={`translate(${550},${1080}) scale(${0.85 + 0.15 * lock}) translate(${-550},${-1080})`}>
          {brk(300, 780, 1, 1)}
          {brk(800, 780, -1, 1)}
          {brk(300, 1380, 1, -1)}
          {brk(800, 1380, -1, -1)}
          <circle cx={550} cy={1080} r={14} fill="none" stroke="#fff" strokeWidth={4} />
        </g>
      </SVG>
      <Timecode t={t + 20} x={330} y={700} />
      <Wipe text="ക്യാമറ കൂടെ തന്നെ!" sub="THE CAMERA NEVER LEAVES THEM" y={1700} at={0.35 * dur} size={66} color={GOLD} />
    </WarSky>
  );
};

// ═══ 14. hiddenSeams (Jack: the "it's really one shot" misconception) ═══
const HiddenSeams: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const turn = 0.36 * dur;
  const glow = lin(t, turn + 0.4, turn + 1.0);
  const lens = lin(t, turn + 1.0, dur - 0.6);
  const seams = [3, 6, 9];
  const lx = 140 + lens * 820;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 40%, #2A2018 0%, #0E0A08 80%)" }}>
      <SVG>
        <FilmStrip x={-60} y={760} n={12} frameW={200} h={200} offset={t * 40} tint={(i) => ["#A86A3A", "#8E5A34", "#6E5A44", "#B5713A"][Math.floor(i / 3) % 4]} seams={seams} seamGlow={glow} content={stripContent} />
        {lens > 0 && lens < 1 && (
          <g transform={`translate(${lx},760)`}>
            <circle r={150} fill="rgba(255,240,200,0.12)" stroke="#E8D8B0" strokeWidth={12} />
            <rect x={90} y={100} width={30} height={170} rx={12} fill="#6A4A22" transform="rotate(-40)" />
          </g>
        )}
      </SVG>
      {t >= turn && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 950, textAlign: "center", opacity: glow }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 88, color: GOLD, textShadow: "0 0 30px rgba(255,200,80,0.6)" }}>ONE-SHOT EFFECT</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 50, color: CREAM }}>നീളമുള്ള ഷോട്ടുകൾ, മറഞ്ഞ ജോയിന്റുകൾ</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 26, letterSpacing: "0.18em", color: "#E8C89A", marginTop: 6 }}>LONG TAKES · HIDDEN JOINS</div>
        </div>
      )}
      <Jack pose="overconfident" poses={[{ at: turn, pose: "confused" }]} x={250} y={1910} h={540} at={0.05} speech={{ at: 0.25, until: turn, ml: "ഒറ്റ ഷോട്ട് തന്നെ!", en: "It's ONE shot!", side: "right" }} />
      <Danish pose="thinking" poses={[{ at: turn, pose: "explaining" }]} x={840} y={1910} h={540} at={0.3} flip speech={{ at: turn + 0.1, until: turn + 2.0, ml: "Technically, അല്ല!", en: "Not really!", side: "left" }} />
      <Slam text="✗" x={420} y={1330} at={turn} size={100} rot={0} />
      <Sfx at={turn + 0.4} src={SFX.chime} vol={0.35} />
    </AbsoluteFill>
  );
};

// ═══ 15. trenchWalk (2.5D POV dolly) ════════════════════════════════════
const TrenchWalk: React.FC<SceneProps> = () => {
  const t = useT();
  const vx = 540 + Math.sin(t * 0.8) * 20;
  const vy = 900;
  const bob = Math.sin(t * 7) * 8;
  const supports: React.ReactNode[] = [];
  for (let k = 0; k < 10; k++) {
    const z = ((k * 0.6 - t * 0.9) % 6 + 6) % 6 + 0.35;
    const sc = 1 / z;
    const half = 1100 * sc;
    const top = vy - 600 * sc;
    const bot = vy + 900 * sc;
    const a = Math.min(1, (6 - z) / 1.5);
    supports.push(
      <g key={k} opacity={a}>
        <rect x={vx - half - 30 * sc} y={top} width={60 * sc} height={bot - top} fill="#2A1C12" />
        <rect x={vx + half - 30 * sc} y={top} width={60 * sc} height={bot - top} fill="#2A1C12" />
        <rect x={vx - half} y={bot - 10 * sc} width={half * 2} height={22 * sc} fill="#3A2818" />
      </g>,
    );
  }
  const boom = Math.max(0, Math.sin(t * 1.7) - 0.85) * 6.6;
  return (
    <AbsoluteFill style={{ transform: `translateY(${bob}px)` }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1C1418 0%, #6A3A20 45%, #2A1A10 60%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(40% 20% at 70% 30%, rgba(255,160,70,${boom * 0.8}), transparent 70%)` }} />
      <SVG>
        {/* trench walls converging to the vanishing point */}
        <polygon points={`0,0 ${vx - 60},${vy - 40} ${vx - 60},${vy + 60} 0,1920`} fill="#3A2A1C" />
        <polygon points={`1080,0 ${vx + 60},${vy - 40} ${vx + 60},${vy + 60} 1080,1920`} fill="#33251A" />
        <polygon points={`0,1920 ${vx - 60},${vy + 60} ${vx + 60},${vy + 60} 1080,1920`} fill="#1E140C" />
        {/* duckboards */}
        {new Array(12).fill(0).map((_, k) => {
          const z = ((k * 0.5 - t * 0.9) % 6 + 6) % 6 + 0.35;
          const y = vy + 900 / z;
          const w = 300 / z;
          return <rect key={k} x={vx - w} y={y} width={w * 2} height={Math.max(2, 26 / z)} fill="#4A3220" opacity={Math.min(1, (6 - z) / 1.5)} />;
        })}
        {supports}
        {/* soldiers ahead */}
        <Soldier x={vx - 40} y={vy + 170} s={0.85} run={0.7} phase={t * 8} />
        <Soldier x={vx + 50} y={vy + 160} s={0.8} run={0.7} phase={t * 8 + 2} />
      </SVG>
      <Particles count={50} color="255,190,140" size={[1, 4]} seed="tw" speed={1.5} />
      <Wipe text="നമ്മളും അവരോടൊപ്പം" sub="YOU ARE RIGHT THERE" y={1540} at={1.2} size={72} color={GOLD} />
    </AbsoluteFill>
  );
};

// ═══ 16–17. awardsStage ═════════════════════════════════════════════════
const ReelTrophy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} style={{ filter: "drop-shadow(0 0 22px rgba(255,210,90,0.7))" }}>
      <rect x={-70} y={-40} width={140} height={40} rx={6} fill="#6A4A1A" />
      <rect x={-50} y={-70} width={100} height={30} rx={6} fill="#8A6020" />
      <path d="M-14,-70 L-24,-200 L24,-200 L14,-70 Z" fill="#E8B84A" />
      <g transform={`translate(0,-270) rotate(${t * 30})`}>
        <circle r={80} fill="#F0CB74" stroke="#B8862A" strokeWidth={6} />
        {new Array(6).fill(0).map((_, k) => {
          const a = (k / 6) * Math.PI * 2;
          return <circle key={k} cx={Math.cos(a) * 46} cy={Math.sin(a) * 46} r={18} fill="#B8862A" />;
        })}
        <circle r={14} fill="#FFF0C0" />
      </g>
    </g>
  );
};
const AWARD_ICONS = ["camera", "spark", "wave"] as const;
const AwardIcon: React.FC<{ kind: (typeof AWARD_ICONS)[number] }> = ({ kind }) => (
  <svg viewBox="-50 -50 100 100" width={80} height={80}>
    {kind === "camera" && (
      <g fill="#1A1410">
        <rect x={-34} y={-14} width={50} height={36} rx={6} />
        <path d="M16,-4 L36,-16 L36,30 L16,18 Z" />
        <circle cx={-20} cy={-26} r={12} />
        <circle cx={4} cy={-26} r={12} />
      </g>
    )}
    {kind === "spark" && <path d="M0,-40 L10,-10 L40,0 L10,10 L0,40 L-10,10 L-40,0 L-10,-10 Z" fill="#1A1410" />}
    {kind === "wave" && <path d="M-40,0 L-28,0 L-20,-26 L-10,26 L0,-36 L10,30 L20,-18 L28,0 L40,0" fill="none" stroke="#1A1410" strokeWidth={8} strokeLinejoin="round" />}
  </svg>
);
const AwardsStage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const phase = (props.phase as number) ?? 1;
  const xs = [200, 540, 880];
  const labels = (props.labels as string[]) ?? ["CINEMATOGRAPHY", "VISUAL EFFECTS", "SOUND MIXING"];
  const plaqueAt = [0.08, 0.36, 0.64].map((f) => f * dur);
  const sweep = Math.sin(t * 1.3) * 18;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 55%, #3A1414 0%, #120606 70%)" }}>
      {/* curtains */}
      <SVG>
        {[0, 1].map((side) => (
          <g key={side}>
            {new Array(5).fill(0).map((_, k) => (
              <rect key={k} x={side ? 1080 - (k + 1) * 34 : k * 34} y={0} width={34} height={1920} fill={k % 2 ? "#5A0E12" : "#7A1418"} />
            ))}
          </g>
        ))}
        <rect x={0} y={1180} width={1080} height={740} fill="#1A0A08" />
        <ellipse cx={540} cy={1200} rx={520} ry={60} fill="#3A1A10" />
      </SVG>
      {[-1, 1].map((d) => (
        <AbsoluteFill key={d} style={{ background: `conic-gradient(from ${180 + d * 20 + sweep * d}deg at ${50 + d * 35}% 0%, transparent 0deg, rgba(255,235,190,0.18) 10deg, transparent 22deg)` }} />
      ))}
      <Particles count={40} color="255,215,120" size={[1, 3]} seed="aw" glow />
      <SVG>
        {xs.map((x, i) => {
          const rise = phase === 1 ? Easing.out(Easing.back(1.3))(lin(t, 0.3 + i * 0.35, 0.9 + i * 0.35)) : 1;
          return <ReelTrophy key={i} x={x} y={1200 + (1 - rise) * 600} s={0.95} />;
        })}
      </SVG>
      {phase === 1 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", transform: `scale(${popIn(t, 0.2, 0.4)})` }}>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 70, letterSpacing: "0.2em", color: "#F7E6C8" }}>OSCARS 2020</div>
          </div>
          <BigCounter to={3} at={1.4} len={0.5} y={1240} label="പുരസ്കാരങ്ങൾ" en="Academy Awards won" />
        </>
      )}
      {phase === 2 &&
        xs.map((x, i) => {
          const s = popIn(t, plaqueAt[i], 0.45);
          if (s <= 0) return null;
          return (
            <div key={i} style={{ position: "absolute", left: x - 160, top: 1260, width: 320, transform: `scale(${s})`, textAlign: "center" }}>
              <div style={{ margin: "0 auto", width: 110, height: 110, borderRadius: 60, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 30px rgba(255,210,90,0.7)" }}>
                <AwardIcon kind={AWARD_ICONS[i]} />
              </div>
              <div style={{ marginTop: 12, fontFamily: fonts.latin, fontWeight: 800, fontSize: 22, letterSpacing: "0.1em", color: "#E8C89A" }}>BEST</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, color: CREAM, lineHeight: 1.1 }}>{labels[i]}</div>
            </div>
          );
        })}
      <Danish pose={phase === 1 ? "explaining" : "celebrating"} x={phase === 1 ? 900 : 540} y={1915} h={phase === 1 ? 300 : 330} at={phase === 1 ? 0.5 : 0.05} enter="rise" />
      {phase === 2 && plaqueAt.map((a, i) => <Sfx key={i} at={a} src={SFX.chime} vol={0.3} />)}
    </AbsoluteFill>
  );
};

// ═══ 18. spotlightPerson ════════════════════════════════════════════════
const SpotlightPerson: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const src = P(props, "src", "cinema/1917/roger-deakins.jpg");
  const focus = lin(t, 0.1, 0.9);
  const brk = (x: number, y: number, sx: number, sy: number) => <path d={`M${x},${y + sy * 80} L${x},${y} L${x + sx * 80},${y}`} stroke="#fff" strokeWidth={9} fill="none" />;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(55% 40% at 50% 42%, #4A3418 0%, #120C06 75%)" }}>
      <GodRays x={540} y={150} color="255,215,140" strength={0.7} />
      <Particles count={36} color="255,215,120" size={[1, 3]} seed="sp" glow />
      <div style={{ filter: `blur(${(1 - focus) * 16}px)` }}>
        <Frame x={540} y={830} w={560} h={720} src={src} pos="50% 25%" at={0} border="#F0CB74" glow="rgba(255,200,80,0.6)" bob={false} />
      </div>
      <SVG>
        {brk(200, 420, 1, 1)}
        {brk(880, 420, -1, 1)}
        {brk(200, 1240, 1, -1)}
        {brk(880, 1240, -1, -1)}
        <text x={220} y={1300} fontFamily="monospace" fontWeight={700} fontSize={34} fill="#fff" opacity={0.85}>
          f/2.8 · 1/48 · ISO 800
        </text>
      </SVG>
      <div style={{ position: "absolute", left: 230, top: 450, fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, color: "#FF5A4A", opacity: Math.round((Math.sin(t * 6) + 1) / 2) }}>● REC</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1350, textAlign: "center", transform: `scale(${popIn(t, 0.25 * dur, 0.4)})` }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 76, color: GOLD, WebkitTextStroke: "5px #120C08", paintOrder: "stroke fill" }}>{P(props, "nameMl", "റോജർ ഡീക്കിൻസ്")}</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 32, letterSpacing: "0.22em", color: CREAM }}>{P(props, "role", "ROGER DEAKINS · CINEMATOGRAPHER")}</div>
      </div>
      <Danish pose="pointing" x={150} y={1915} h={380} at={0.35 * dur} flip />
    </AbsoluteFill>
  );
};

// ═══ 19. verdictCard ════════════════════════════════════════════════════
const VerdictCard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const on1 = lin(t, 0.12 * dur, 0.12 * dur + 0.25);
  const on2 = lin(t, 0.32 * dur, 0.32 * dur + 0.25);
  const lit = lin(t, 0.5 * dur, 0.5 * dur + 0.4);
  const stampAt = 0.68 * dur;
  const sw = (y: number, on: number, ml: string) => (
    <div style={{ position: "absolute", left: 50, top: y, width: 420, padding: "20px 22px", borderRadius: 22, background: "rgba(20,14,10,0.85)", border: `4px solid ${on > 0.5 ? GOLD : "#5A4A3A"}`, boxShadow: on > 0.5 ? "0 0 30px rgba(255,200,80,0.5)" : undefined, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: 110, height: 60, borderRadius: 30, background: on > 0.5 ? "#3AA25A" : "#3A3430", position: "relative", flex: "none" }}>
        <div style={{ position: "absolute", top: 6, left: 6 + on * 50, width: 48, height: 48, borderRadius: 24, background: "#F4EEE4" }} />
      </div>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 38, color: CREAM, lineHeight: 1.15 }}>{ml}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(60% 45% at 65% 42%, #4A2A14 0%, #120A06 75%)" }}>
      {sw(560, on1, "War Movies ഇഷ്ടമാണ്")}
      {sw(800, on2, "ഇഷ്ടമല്ല")}
      <SVG>
        {[
          [470, 620, on1],
          [470, 860, on2],
        ].map(([x, y, on], k) => (
          <path key={k} d={`M${x},${y} C${x + 60},${y} ${x + 40},760 ${560},760`} stroke={on > 0.5 ? GOLD : "#4A3A2A"} strokeWidth={8} fill="none" strokeDasharray={on > 0.5 ? "0" : "10 10"} style={{ filter: on > 0.5 ? `drop-shadow(0 0 10px ${GOLD})` : undefined }} />
        ))}
      </SVG>
      <Poster x={790} y={780} w={420} h={600} src={P(props, "poster", "cinema/1917/poster.jpg")} title={P(props, "title", "1917")} glow={0.15 + 0.75 * lit} style={{ filter: `brightness(${0.45 + 0.55 * lit})` }} />
      <Wipe text="വ്യത്യസ്തമായ Cinematic Experience" sub="A DIFFERENT KIND OF CINEMA" y={1150} at={0.45 * dur} size={52} />
      <Slam text="MUST WATCH" sub="തീർച്ചയായും കാണണം" x={790} y={900} at={stampAt} size={84} rot={-10} color="#FF5A3C" />
      <Danish pose="thinking" poses={[{ at: stampAt, pose: "confident" }]} x={250} y={1910} h={520} at={0.1} />
      <Sfx at={0.12 * dur} src={SFX.tick} vol={0.4} />
      <Sfx at={0.32 * dur} src={SFX.tick} vol={0.4} />
      <Sfx at={stampAt} src={SFX.stamp} vol={0.5} />
    </AbsoluteFill>
  );
};

// ═══ 20. chayaOutro ═════════════════════════════════════════════════════
const ChayaOutro: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const sink = Easing.in(Easing.cubic)(lin(t, 0.1 * dur, 0.42 * dur));
  const ripple = t > 0.42 * dur ? lin(t, 0.42 * dur, dur) : 0;
  const heart = lin(t, 0.45 * dur, 0.75 * dur);
  const hp = (u: number) => {
    const x = 16 * Math.pow(Math.sin(u), 3);
    const y = -(13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u));
    return [700 + x * 9, 1000 + y * 9];
  };
  const heartPts = new Array(Math.floor(60 * heart) + 1).fill(0).map((_, k) => hp((k / 60) * Math.PI * 2).join(",")).join(" ");
  const bubbles = (props.comments as string[]) ?? ["നിങ്ങളുടെ favourite war movie?", "അടുത്ത കപ്പിൽ ഏത് സിനിമ?"];
  return (
    <WarmRoom>
      {sink < 1 && <Poster x={700} y={700 + sink * 780} w={360 * (1 - sink * 0.85)} h={520 * (1 - sink * 0.85)} src={P(props, "poster", "cinema/1917/poster.jpg")} title={P(props, "title", "1917")} glow={0.4} style={{ transform: `rotate(${sink * 25}deg)` }} />}
      <SVG>
        <TeaGlass x={700} y={1760} s={1.15} ripple={ripple} />
        {heart > 0 && <polyline points={heartPts} fill="none" stroke="rgba(255,248,236,0.75)" strokeWidth={16} strokeLinecap="round" style={{ filter: "blur(3px)" }} />}
      </SVG>
      {/* comment prompts */}
      {bubbles.map((b, i) => {
        const s = popIn(t, (0.55 + i * 0.13) * dur, 0.4);
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 60 + i * 120, top: 420 + i * 170, transform: `scale(${s})`, transformOrigin: "0 100%", padding: "18px 28px", borderRadius: "28px 28px 28px 6px", background: "#FFF6E6", boxShadow: "0 12px 30px rgba(0,0,0,0.45)", fontFamily: fonts.ml, fontWeight: 800, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>
            {b}
          </div>
        );
      })}
      <Danish pose="celebrating" x={280} y={1900} h={600} at={0.1} />
      <Sfx at={0.42 * dur} src={SFX.pop} vol={0.4} />
    </WarmRoom>
  );
};

export const CINEMA_SCENES = {
  chayaHook: ChayaHook,
  clapperFacts: ClapperFacts,
  warLandscape: WarLandscape,
  missionBrief: MissionBrief,
  missionMap: MissionMap,
  troopsCounter: TroopsCounter,
  trapReveal: TrapReveal,
  ticktock: Ticktock,
  runQuestion: RunQuestion,
  posterCard: PosterCard,
  cameraReveal: CameraReveal,
  oneTakeStrip: OneTakeStrip,
  cutsVsFlow: CutsVsFlow,
  followCam: FollowCam,
  hiddenSeams: HiddenSeams,
  trenchWalk: TrenchWalk,
  awardsStage: AwardsStage,
  spotlightPerson: SpotlightPerson,
  verdictCard: VerdictCard,
  chayaOutro: ChayaOutro,
} as const;

