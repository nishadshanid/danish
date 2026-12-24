import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, io, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT } from "../../series/doomsday/tokens";
import { Field, Fill } from "./ultimate";
import { Back, Big, MODES, Stamp, Subs, Vignette, type SubT } from "./doomsdayReview";
import type { SceneProps } from "./index";

/* AVENGERS: DOOMSDAY — ending, mid-credit & post-credit explained (long YouTube video, 1920×1080, 2026-12-17).
   Scene `exBoard` = every rvBoard mode (doomsdayReview.tsx) plus the explainer boards drawn here: warn, chapters, tribute,
   worlds (Earths collide → Battleworld), domains (+ God Emperor Doom), cover (comic reference), nomad, arena, pod,
   sameface, stampede (dinosaur eye → Red Hulk riders), comics3, pieces, poll.
   No film footage exists for these scenes: they are drawn, with official trailer clips and real comic covers as references.
   Times in `b` (beatTimes) are shot seconds. Everything keeps moving (no frozen frames). No mascot. */

const W = 1920, H = 1080, CX = 960;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
type MP = { t: number; dur: number; p: Record<string, unknown>; b: number[] };
const img = (k: string) => staticFile(k);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Starfield (drifting) for space boards. */
const Stars: React.FC<{ t: number; n?: number; speed?: number }> = ({ t, n = 140, speed = 6 }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    {new Array(n).fill(0).map((_, i) => {
      const x = (rnd(i) * W + t * speed * (0.3 + rnd(i + 9))) % W, y = rnd(i + 3) * H;
      return <circle key={i} cx={x} cy={y} r={0.6 + rnd(i + 5) * 1.8} fill="#fff" opacity={0.25 + 0.5 * Math.abs(Math.sin(t * (0.5 + rnd(i + 7)) + i))} />;
    })}
  </svg>
);

/** A drawn planet: gradient sphere + continent blobs + rim light. */
const Planet: React.FC<{ x: number; y: number; r: number; hue: string; land: string; seed: number; t: number; id: string }> = ({ x, y, r, hue, land, seed, t, id }) => (
  <g>
    <defs>
      <radialGradient id={`pg${id}`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor={hue} /><stop offset="1" stopColor="#020403" /></radialGradient>
      <clipPath id={`pc${id}`}><circle cx={x} cy={y} r={r} /></clipPath>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#pg${id})`} />
    <g clipPath={`url(#pc${id})`} opacity={0.75}>
      {new Array(7).fill(0).map((_, i) => {
        const a = rnd(seed * 10 + i) * Math.PI * 2, d = rnd(seed * 10 + i + 50) * r * 0.75;
        const ox = ((t * 14 + rnd(seed + i) * 400) % (r * 3)) - r * 1.5;
        return <ellipse key={i} cx={x + Math.cos(a) * d + ox * 0.3} cy={y + Math.sin(a) * d} rx={r * (0.18 + 0.22 * rnd(seed + i * 3))} ry={r * (0.1 + 0.16 * rnd(seed + i * 5))} fill={land} transform={`rotate(${rnd(i + seed) * 180} ${x} ${y})`} />;
      })}
    </g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={hue} strokeOpacity="0.55" strokeWidth={r * 0.05} style={{ filter: `blur(${r * 0.04}px)` }} />
  </g>
);

/** Patchwork Battleworld: a sphere cut into irregular coloured domains with glowing seams. */
const ZONES = ["#2E5E3E", "#6B4A2B", "#3A4E6E", "#5E2E2E", "#4E5E2E", "#2E4E5E", "#5A3E6A", "#6E6A3A", "#3E6A5A", "#7A3E2E"];
const Battleworld: React.FC<{ x: number; y: number; r: number; t: number; k: number; spin?: number; split?: number }> = ({ x, y, r, t, k, spin = 6, split = 0 }) => {
  const n = 10, rot = t * spin;
  return (
    <g opacity={k}>
      <defs>
        <clipPath id="bwc"><circle cx={x} cy={y} r={r} /></clipPath>
        <radialGradient id="bwsh" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.75" /></radialGradient>
      </defs>
      <g clipPath="url(#bwc)">
        {new Array(n).fill(0).map((_, i) => {
          const a0 = (i / n) * 360 + rot + rnd(i) * 8, a1 = ((i + 1) / n) * 360 + rot + rnd(i + 1) * 8;
          const mid = ((a0 + a1) / 2) * Math.PI / 180, off = split * 26;
          const pts = [[x, y], ...new Array(7).fill(0).map((_, j) => { const a = (a0 + (a1 - a0) * (j / 6)) * Math.PI / 180, rr = r * 1.5; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; })];
          const d = pts.map(([px, py], j) => `${j ? "L" : "M"} ${px + Math.cos(mid) * off} ${py + Math.sin(mid) * off}`).join(" ") + " Z";
          return <path key={i} d={d} fill={ZONES[i % ZONES.length]} stroke={DD.glow} strokeWidth={3 + 2 * Math.sin(t * 3 + i)} strokeOpacity={0.8} />;
        })}
        <circle cx={x} cy={y} r={r * 0.33} fill="#3B3F3C" stroke={DD.glow} strokeWidth="3" />
      </g>
      <circle cx={x} cy={y} r={r} fill="url(#bwsh)" />
      <circle cx={x} cy={y} r={r + 6} fill="none" stroke={DD.glow} strokeOpacity={0.5 + 0.3 * Math.sin(t * 2)} strokeWidth="5" style={{ filter: "blur(3px)" }} />
    </g>
  );
};

// ─── modes ──────────────────────────────────────────────────────────────

/** warn: red alert — FULL SPOILERS stamp at b[0]; "MOVIE WATCHERS ONLY" at b[1]; 3-2-1 from b[2]. */
const ModeWarn: React.FC<MP> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 0.8, c = b[1] ?? 99, cd = b[2] ?? 99;
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  const n = cd < 90 && t > cd ? 3 - Math.floor((t - cd) / 0.7) : null;
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.5} blur={10} />
      <AbsoluteFill style={{ background: `radial-gradient(70% 70% at 50% 50%, rgba(${RGB.alert},${0.12 + 0.1 * pulse}), rgba(4,2,2,0.9))` }} />
      {new Array(2).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: -100, width: W + 200, top: i ? H - 120 : 60, height: 54, transform: `rotate(${i ? 2 : -2}deg)`, background: `repeating-linear-gradient(45deg, ${DD.alert} 0 40px, #160706 40px 80px)`, backgroundPositionX: t * (i ? -80 : 80), opacity: 0.7 }} />
      ))}
      <Big text={str(p.kicker, "WARNING")} x={CX} y={200} size={60} at={0.15} t={t} color={DD.alertGlow} spacing={0.3} />
      <div style={{ position: "absolute", left: CX - 1, top: 0, transform: `translateX(${shake(t, a, 14, 0.5)}px)` }}>
        <Stamp text={str(p.stampText, "FULL SPOILERS")} x={0} y={440} at={a} t={t} size={150} rot={-5} tone={RGB.alertGlow} />
      </div>
      {t > c && <Tag text={str(p.tag, "ONLY IF YOU'VE WATCHED THE MOVIE")} x={CX} y={660} at={c} size={46} tone="alert" />}
      {n !== null && n > 0 && <div style={{ position: "absolute", left: CX - 100, top: 720, width: 200, textAlign: "center", fontFamily: ddFonts.display, fontSize: 150, color: DD.white, opacity: 1 - ((t - cd) % 0.7) / 0.7, transform: `scale(${1.3 - 0.3 * (((t - cd) % 0.7) / 0.7)})` }}>{n}</div>}
      <Sfx at={a} src={DSFX.hitB} vol={0.34} />
      <Sfx at={0.2} src={DSFX.glitch} vol={0.22} />
      {c < 90 && <Sfx at={c} src={DSFX.click} vol={0.3} />}
      {cd < 90 && [0, 1, 2].map((i) => <Sfx key={i} at={cd + i * 0.7} src={DSFX.clockTick} vol={0.3} />)}
    </>
  );
};

/** chapters: numbered rows appear at b[i]; `active` highlights one row. */
const ModeChapters: React.FC<MP> = ({ t, dur, p, b }) => {
  const items = arr<string>(p.items);
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.35} />
      <Field seed={23} />
      <Vignette />
      <Big text={str(p.title, "IN THIS VIDEO")} x={CX} y={110} size={96} at={0.1} t={t} steel />
      {items.map((it, i) => {
        const a = b[i] ?? 0.5 + i * 0.4, q = expo(seg(t, a, a + 0.45));
        const hot = t > a && t < a + 1.0;
        return (
          <div key={i} style={{ position: "absolute", left: 470, top: 290 + i * 135, width: 980, height: 105, display: "flex", alignItems: "center", gap: 34, opacity: q, transform: `translateX(${(1 - q) * -90}px)`, background: hot ? `rgba(${RGB.glow},0.14)` : "rgba(5,9,7,0.75)", border: `2px solid ${DD.glow}${hot ? "cc" : "44"}`, borderRadius: 12, padding: "0 34px" }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 78, color: DD.glow, width: 60 }}>{i + 1}</div>
            <div style={{ fontFamily: ddFonts.display, fontSize: 66, letterSpacing: "0.08em", color: DD.white, whiteSpace: "nowrap" }}>{it}</div>
          </div>
        );
      })}
      {items.map((_, i) => <Sfx key={i} at={b[i] ?? 0.5 + i * 0.4} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.click][i % 4]} vol={0.28} />)}
    </>
  );
};

/** tribute: quiet spotlight on a cut-out (Professor X); words type in one at a time at b[i]. */
const ModeTribute: React.FC<MP> = ({ t, p, b }) => {
  const words = arr<string>(p.words);
  const fig = str(p.fig, "thumbs/cut/hq-profx.png");
  const lit = eo(seg(t, 0.1, 1.6));
  return (
    <>
      <AbsoluteFill style={{ background: "#020302" }} />
      <AbsoluteFill style={{ background: `radial-gradient(22% 60% at 33% 0%, rgba(255,250,235,${0.22 * lit}), transparent 70%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", opacity: lit }}>
        <defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe8" stopOpacity="0.25" /><stop offset="1" stopColor="#fffbe8" stopOpacity="0.02" /></linearGradient></defs>
        <path d="M 560 -20 L 700 -20 L 1000 1000 L 260 1000 Z" fill="url(#cone)" />
        {new Array(40).fill(0).map((_, i) => <circle key={i} cx={400 + rnd(i) * 500 + Math.sin(t * 0.4 + i) * 20} cy={(rnd(i + 4) * 1000 - t * (8 + rnd(i) * 10) + 2000) % 1000} r={1 + rnd(i + 2) * 2} fill="#fff" opacity={0.15 + 0.3 * rnd(i + 8)} />)}
        <ellipse cx="630" cy="985" rx="330" ry="40" fill="#fffbe8" opacity="0.08" />
      </svg>
      <Img src={img(fig)} style={{ position: "absolute", left: 360, top: 170, height: 820, opacity: lit, filter: `brightness(${0.75 + 0.15 * lit}) grayscale(${str(p.mono) ? 0.6 : 0.15})`, transform: `scale(${1 + 0.02 * Math.sin(t * 0.3)})` }} />
      <div style={{ position: "absolute", left: 1060, top: 200, width: 760 }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.3em", color: DD.steel, opacity: eo(seg(t, 0.6, 1.2)) }}>{str(p.kicker, "MID-CREDIT SCENE")}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 92, lineHeight: 1, letterSpacing: "0.04em", color: "#F4EAD0", opacity: eo(seg(t, 0.9, 1.5)), marginBottom: 40 }}>{str(p.title, "A TRIBUTE")}</div>
        {words.map((w, i) => {
          const a = b[i] ?? 1.5 + i * 0.8, n = Math.round(w.length * seg(t, a, a + 0.08 * w.length));
          return (
            <div key={i} style={{ fontFamily: ddFonts.display, fontSize: 104, lineHeight: 1.05, letterSpacing: "0.08em", color: i === words.length - 1 ? "#FFE7A8" : DD.white, textShadow: "0 0 30px rgba(255,231,168,0.35)", minHeight: 110 }}>
              {w.slice(0, n)}{t > a && n < w.length ? <span style={{ opacity: Math.round(t * 4) % 2 }}>|</span> : null}
            </div>
          );
        })}
      </div>
      {words.map((_, i) => <Sfx key={i} at={b[i] ?? 1.5 + i * 0.8} src={DSFX.tickA} vol={0.14} />)}
    </>
  );
};

/** worlds: Earths drift together, collide at b[0] (flash), patchwork Battleworld forms; title at b[1]; `split` domains at b[2]. */
const EARTHS = [["#2F6FB0", "#3E8E4E"], ["#8A3A2A", "#C27A3A"], ["#5A3E8A", "#2E8A7A"], ["#2E7A5A", "#7AA03A"], ["#7A6A2A", "#3A5A9A"]];
const ModeWorlds: React.FC<MP> = ({ t, p, b }) => {
  const hit = b[0] ?? 2.2, ttl = b[1] ?? 99, sp = b[2] ?? 99;
  const cx = CX, cy = 470;
  const pre = io(seg(t, 0, hit));
  const form = expo(seg(t, hit, hit + 1.0));
  const split = io(seg(t, sp, sp + 1.0));
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(80% 80% at 50% 45%, #08130D, #010201)" }} />
      <Stars t={t} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {t < hit + 0.4 && EARTHS.map(([h, l], i) => {
          const a = (i / EARTHS.length) * Math.PI * 2 + 0.4, d = lerp(820, 70, pre);
          return <Planet key={i} id={`e${i}`} x={cx + Math.cos(a) * d * 1.2} y={cy + Math.sin(a) * d * 0.62} r={lerp(120, 150, pre)} hue={h} land={l} seed={i + 1} t={t} />;
        })}
        {t > hit - 0.05 && <Battleworld x={cx} y={cy} r={300 * (0.85 + 0.15 * form)} t={t} k={form} split={split} />}
        {t > hit && t < hit + 1.6 && new Array(24).fill(0).map((_, i) => {
          const q = seg(t, hit, hit + 1.6), a = rnd(i) * Math.PI * 2, d = 320 + 700 * eo(q) * (0.5 + rnd(i + 3));
          return <rect key={i} x={cx + Math.cos(a) * d} y={cy + Math.sin(a) * d} width={14 + rnd(i) * 22} height={10 + rnd(i + 1) * 16} fill={EARTHS[i % 5][1]} opacity={1 - q} transform={`rotate(${t * 200 + i * 40} ${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d})`} />;
        })}
      </svg>
      <Shock at={hit} x={cx} y={cy} r={1400} />
      <Flash at={hit} k={0.55} />
      {ttl < 90 && <SteelTitle text={str(p.title, "BATTLEWORLD")} x={CX} y={800} size={150} at={ttl} tracking={0.1} />}
      {str(p.tag) && <Tag text={str(p.tag)} x={CX} y={110} at={num(p.tagAt, 0.3)} size={40} />}
      <Sfx at={0.2} src={DSFX.riser} vol={0.2} />
      <Sfx at={hit} src={DSFX.hitB} vol={0.34} />
      {ttl < 90 && <Sfx at={ttl} src={DSFX.shimmer} vol={0.28} />}
      {sp < 90 && <Sfx at={sp} src={DSFX.whooshB} vol={0.24} />}
    </>
  );
};

/** domains: Battleworld left, domain labels pop at b[i] around it; Doom rises at b[labels.length] with a halo + GOD EMPEROR DOOM. */
const ModeDomains: React.FC<MP> = ({ t, p, b }) => {
  const labels = arr<string>(p.labels);
  const da = b[labels.length] ?? 99;
  const cx = 640, cy = 560, r = 330;
  const rise = expo(seg(t, da, da + 1.2));
  const POS = [[-1, -0.8], [1, -0.7], [1.15, 0.15], [0.9, 0.85], [-1.1, 0.75], [-1.2, 0]];
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(80% 80% at 40% 50%, #08130D, #010201)" }} />
      <Stars t={t} n={90} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Battleworld x={cx} y={cy} r={r} t={t} k={1} spin={4} split={0.6} />
        {labels.map((_, i) => {
          const a = b[i] ?? 0.6 + i * 0.5, q = eo(seg(t, a, a + 0.4));
          const [ux, uy] = POS[i % POS.length], px = cx + ux * r * 0.55, py = cy + uy * r * 0.55, lx = cx + ux * (r + 120), ly = cy + uy * (r + 40);
          return q > 0 ? <g key={i} opacity={q}><circle cx={px} cy={py} r={9} fill={DD.glow} /><line x1={px} y1={py} x2={lerp(px, lx, q)} y2={lerp(py, ly, q)} stroke={DD.glow} strokeWidth="3" /></g> : null;
        })}
      </svg>
      {labels.map((l, i) => {
        const a = b[i] ?? 0.6 + i * 0.5; const [ux, uy] = POS[i % POS.length];
        return t > a ? <Tag key={i} text={l} x={cx + ux * (r + 120) + (ux > 0 ? 10 : -10)} y={cy + uy * (r + 40)} at={a + 0.2} size={36} anchor={ux > 0 ? "left" : "center"} /> : null;
      })}
      {t > da - 0.1 && (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(30% 50% at 82% 40%, rgba(${RGB.glow},${0.28 * rise}), transparent 70%)` }} />
          <svg width={W} height={H} style={{ position: "absolute", opacity: rise }}>
            <ellipse cx={1580} cy={250} rx={190} ry={44} fill="none" stroke="#FFE7A8" strokeWidth="8" style={{ filter: "drop-shadow(0 0 18px #FFE7A8)" }} transform={`rotate(${Math.sin(t) * 3} 1580 250)`} />
            {new Array(12).fill(0).map((_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.3; return <line key={i} x1={1580 + Math.cos(a) * 220} y1={420 + Math.sin(a) * 220} x2={1580 + Math.cos(a) * 420} y2={420 + Math.sin(a) * 420} stroke={DD.glow} strokeWidth="3" opacity="0.35" />; })}
          </svg>
          <Img src={img(str(p.fig, "thumbs/cut/cd-doom.png"))} style={{ position: "absolute", left: 1580 - 330, top: lerp(1100, 230, rise), height: 900, filter: `drop-shadow(0 0 40px rgba(${RGB.glow},0.6))` }} />
          <div style={{ position: "absolute", left: 1500 - 450, width: 900, top: 120, textAlign: "center", opacity: eo(seg(t, da + 0.8, da + 1.3)), fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.08em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 4px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 24px rgba(${RGB.glow},0.5))` }}>{str(p.title, "GOD EMPEROR DOOM")}</div>
        </>
      )}
      {str(p.top) && <Big text={str(p.top)} x={640} y={80} size={70} at={0.15} t={t} steel />}
      {labels.map((_, i) => <Sfx key={i} at={b[i] ?? 0.6 + i * 0.5} src={DSFX.click} vol={0.24} />)}
      {da < 90 && <Sfx at={da} src={DSFX.riserShort} vol={0.24} />}
      {da < 90 && <Sfx at={da + 1.0} src={DSFX.stingA} vol={0.3} />}
    </>
  );
};

/** cover: a real comic cover slides in, framed, with its title/year and a note at b[0]. */
const ModeCover: React.FC<MP> = ({ t, dur, p, b }) => {
  const q = expo(seg(t, 0.15, 0.8));
  const nt = b[0] ?? 1.2;
  const left = p.side === "right";
  const cx = left ? 1330 : 590;
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.35} blur={8} />
      <Field seed={29} />
      <Vignette />
      <div style={{ position: "absolute", left: cx - 250, top: 150, width: 500, height: 760, transform: `perspective(1600px) rotateY(${(1 - q) * (left ? -50 : 50) + Math.sin(t * 0.6) * 3}deg) translateX(${(1 - q) * (left ? 400 : -400)}px)`, opacity: q, boxShadow: `0 30px 80px rgba(0,0,0,0.8), 0 0 60px rgba(${RGB.glow},0.25)`, border: "8px solid #F2EEE4", borderRadius: 6, overflow: "hidden", background: "#111" }}>
        <Img src={img(str(p.cover))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, transparent ${lerp(-30, 120, seg(t, 0.8, 2.0))}%, rgba(255,255,255,0.28) ${lerp(-20, 130, seg(t, 0.8, 2.0))}%, transparent ${lerp(-10, 140, seg(t, 0.8, 2.0))}%)` }} />
      </div>
      <div style={{ position: "absolute", left: left ? 140 : 980, top: 260, width: 820 }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.3em", color: DD.glow, opacity: eo(seg(t, 0.4, 0.9)) }}>{str(p.kicker, "IN THE COMICS")}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 120, lineHeight: 0.95, letterSpacing: "0.03em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: expo(seg(t, 0.6, 1.1)), filter: "drop-shadow(0 4px 0 rgba(0,0,0,0.6))" }}>{str(p.title)}</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 70, color: DD.white, letterSpacing: "0.1em", opacity: eo(seg(t, 0.8, 1.2)) }}>{str(p.year)}</div>
        {t > nt && <div style={{ marginTop: 30, fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 38, lineHeight: 1.3, color: DD.white, opacity: eo(seg(t, nt, nt + 0.4)), borderLeft: `6px solid ${DD.glow}`, paddingLeft: 22 }}>{str(p.note)}</div>}
      </div>
      <Sfx at={0.15} src={DSFX.whooshC} vol={0.26} />
      <Sfx at={0.85} src={DSFX.shutter} vol={0.22} />
    </>
  );
};

/** nomad: Steve cut-out; CAPTAIN AMERICA label struck at b[0], NOMAD stamp b[1], meaning chip b[2]. */
const ModeNomad: React.FC<MP> = ({ t, dur, p, b }) => {
  const st = b[0] ?? 1, nm = b[1] ?? 2, mn = b[2] ?? 99;
  const strike = io(seg(t, st, st + 0.5));
  const fall = seg(t, st + 0.5, st + 1.4);
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.4} blur={6} />
      <Field seed={31} />
      <Vignette />
      <Img src={img(str(p.fig, "thumbs/cut/hq-steve.png"))} style={{ position: "absolute", left: 1150, top: 120, height: 960, filter: `drop-shadow(0 0 30px rgba(0,0,0,0.8)) brightness(${0.9 + 0.1 * Math.sin(t)})`, transform: `translateX(${(1 - expo(seg(t, 0, 0.7))) * 200}px)` }} />
      <div style={{ position: "absolute", left: 140, top: 250, transform: `translateY(${fall * fall * 700}px) rotate(${fall * 18}deg)`, opacity: 1 - fall }}>
        <div style={{ position: "relative", fontFamily: ddFonts.display, fontSize: 130, letterSpacing: "0.04em", color: "#7FA6E0", textShadow: "0 4px 0 rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>
          CAPTAIN AMERICA
          <div style={{ position: "absolute", left: -10, top: "48%", height: 14, width: `${strike * 105}%`, background: DD.alertGlow, boxShadow: `0 0 18px ${DD.alertGlow}`, transform: "rotate(-3deg)" }} />
        </div>
      </div>
      <Stamp text={str(p.word, "NOMAD")} x={560} y={430} at={nm} t={t} size={170} rot={-6} />
      {t > mn && <Tag text={str(p.meaning, "= THE MAN WITHOUT A COUNTRY")} x={560} y={640} at={mn} size={48} fill />}
      {str(p.tag) && t > num(p.tagAt, 99) && <Tag text={str(p.tag)} x={560} y={760} at={num(p.tagAt, 99)} size={40} />}
      <Sfx at={st} src={DSFX.slashA} vol={0.3} />
      <Sfx at={nm} src={DSFX.hitA} vol={0.32} />
      {mn < 90 && <Sfx at={mn} src={DSFX.click} vol={0.28} />}
    </>
  );
};

/** arena: a fighting pit (sand oval, crowd), a lone fighter in the middle; tags at b[0], b[1]. */
const ModeArena: React.FC<MP> = ({ t, p, b }) => {
  const a = b[0] ?? 1, c = b[1] ?? 99;
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #120D08 0%, #2A1C10 45%, #070503 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs><radialGradient id="sand" cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#B08A55" /><stop offset="1" stopColor="#3A2814" /></radialGradient></defs>
        {new Array(3).fill(0).map((_, row) => new Array(34).fill(0).map((__, i) => {
          const x = (i / 33) * (W + 80) - 40, y = 300 + row * 70 + Math.abs(Math.sin(t * (3 + rnd(i + row * 40) * 3) + i)) * -14;
          return <g key={`${row}-${i}`} opacity={0.55 + row * 0.15}><circle cx={x} cy={y} r={16 + row * 2} fill="#0B0704" /><rect x={x - 20} y={y + 12} width={40 + row * 4} height={60} rx={14} fill="#0B0704" />{rnd(i + row) > 0.6 && <line x1={x + 14} y1={y + 18} x2={x + 30} y2={y - 26 + Math.sin(t * 8 + i) * 8} stroke="#0B0704" strokeWidth="10" strokeLinecap="round" />}</g>;
        }))}
        <ellipse cx={CX} cy={760} rx={820} ry={230} fill="url(#sand)" stroke="#5A3E20" strokeWidth="14" />
        <ellipse cx={CX} cy={790} rx={120} ry={26} fill="#000" opacity="0.4" />
        {new Array(16).fill(0).map((_, i) => <circle key={i} cx={(rnd(i) * W + t * 30) % W} cy={600 + rnd(i + 1) * 300} r={2 + rnd(i) * 3} fill="#D8B27A" opacity={0.3} />)}
      </svg>
      <Img src={img(str(p.fig, "thumbs/cut/hq-steve.png"))} style={{ position: "absolute", left: CX - 160, top: 360, height: 450, filter: "brightness(0.8) sepia(0.3)" }} />
      <Big text={str(p.title, "THE FIGHTING PITS")} x={CX} y={90} size={96} at={0.1} t={t} steel />
      {t > a && <Tag text={str(p.tag, "THE ONE WHO REMEMBERS THE TRUTH")} x={CX} y={220} at={a} size={44} fill />}
      {c < 90 && t > c && <Tag text={str(p.tag2, "THE SPARK OF A RESISTANCE?")} x={CX} y={300} at={c} size={40} tone="alert" />}
      <Sfx at={0.2} src={DSFX.swell} vol={0.16} />
      <Sfx at={a} src={DSFX.click} vol={0.28} />
      {c < 90 && <Sfx at={c} src={DSFX.stingB} vol={0.26} />}
    </>
  );
};

/** pod: two Earths collide (incursion) at b[0]; an escape pod streaks out; crash at b[1]; tag at b[2]. */
const ModePod: React.FC<MP> = ({ t, p, b }) => {
  const hit = b[0] ?? 1.2, cr = b[1] ?? 99, tg = b[2] ?? 99;
  const app = io(seg(t, 0, hit));
  const fly = seg(t, hit + 0.2, Math.min(cr, hit + 4));
  const px = lerp(520, 1700, eo(fly)), py = lerp(430, 760, fly * fly);
  const crashed = t > cr;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(80% 80% at 30% 40%, #0A1410, #010201)" }} />
      <Stars t={t} speed={12} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {t < hit + 0.3 && <><Planet id="pa" x={lerp(250, 470, app)} y={430} r={190} hue="#2F6FB0" land="#3E8E4E" seed={2} t={t} /><Planet id="pb" x={lerp(860, 600, app)} y={420} r={170} hue="#8A3A2A" land="#C27A3A" seed={5} t={t} /></>}
        {t > hit && new Array(30).fill(0).map((_, i) => {
          const q = seg(t, hit, hit + 2.5), a = rnd(i) * Math.PI * 2, d = 60 + 600 * eo(q) * (0.4 + rnd(i + 2));
          return <circle key={i} cx={530 + Math.cos(a) * d} cy={425 + Math.sin(a) * d} r={6 + rnd(i) * 18} fill={i % 2 ? "#C27A3A" : "#FF8A3A"} opacity={(1 - q) * 0.9} />;
        })}
        {t > hit + 0.2 && !crashed && (
          <g>
            <line x1={px} y1={py} x2={px - 260 * (0.5 + fly)} y2={py - 80 * fly} stroke={DD.glow} strokeWidth="10" strokeLinecap="round" opacity="0.6" style={{ filter: "blur(4px)" }} />
            <ellipse cx={px} cy={py} rx={34} ry={18} fill="#C9D2CE" stroke={DD.glow} strokeWidth="4" transform={`rotate(${15 + fly * 20} ${px} ${py})`} />
            <circle cx={px + 10} cy={py - 2} r={7} fill={DD.glow} />
          </g>
        )}
        {crashed && (
          <g>
            <rect x={0} y={800} width={W} height={280} fill="#0E1510" />
            <ellipse cx={1700} cy={805} rx={140 * expo(seg(t, cr, cr + 0.5))} ry={24} fill="#1A2A1E" />
            <ellipse cx={1690} cy={790} rx={40} ry={20} fill="#C9D2CE" stroke={DD.glow} strokeWidth="4" transform="rotate(28 1690 790)" />
            {new Array(10).fill(0).map((_, i) => { const q = seg(t, cr, cr + 1.6); return <circle key={i} cx={1700 + (rnd(i) - 0.5) * 300 * q} cy={790 - 200 * q * rnd(i + 3)} r={20 + 40 * q} fill="#3A3A34" opacity={0.5 * (1 - q)} />; })}
          </g>
        )}
      </svg>
      <Flash at={hit} k={0.4} />
      {crashed && <Shock at={cr} x={1700} y={800} r={900} />}
      <Big text={str(p.title, "AN INCURSION… AND A POD")} x={CX} y={80} size={84} at={0.1} t={t} steel />
      {tg < 90 && t > tg && <Tag text={str(p.tag, "A TONY STARK VARIANT")} x={CX} y={640} at={tg} size={54} fill />}
      <Sfx at={hit} src={DSFX.hitB} vol={0.3} />
      <Sfx at={hit + 0.25} src={DSFX.whooshD} vol={0.26} />
      {cr < 90 && <Sfx at={cr} src={DSFX.hitA} vol={0.3} />}
      {tg < 90 && <Sfx at={tg} src={DSFX.stingB} vol={0.26} />}
    </>
  );
};

/** sameface: split screen, left vs right stills, glowing divider; "SAME FACE" at b[0]; tag b[1]. */
const ModeSameFace: React.FC<MP> = ({ t, dur, p, b }) => {
  const a = b[0] ?? 1, c = b[1] ?? 99;
  const open = io(seg(t, 0.05, 0.8));
  const half = W / 2;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: half, height: H, overflow: "hidden", transform: `translateX(${(1 - open) * -half}px)` }}>
        <div style={{ position: "absolute", left: -half / 2, width: W, height: H }}><Fill media={str(p.left)} pos={str(p.leftPos, "50% 35%")} push={0.08} len={dur} filter="contrast(1.05) saturate(1.05)" /></div>
      </div>
      <div style={{ position: "absolute", left: half, top: 0, width: half, height: H, overflow: "hidden", transform: `translateX(${(1 - open) * half}px)` }}>
        <div style={{ position: "absolute", left: -half / 2, width: W, height: H }}><Fill media={str(p.right)} pos={str(p.rightPos, "50% 35%")} push={0.08} len={dur} filter="contrast(1.1) saturate(0.95)" /></div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 30%, transparent 65%, rgba(0,0,0,0.7) 100%)" }} />
      <div style={{ position: "absolute", left: half - 4, top: 0, width: 8, height: H, background: DD.glow, boxShadow: `0 0 40px 10px rgba(${RGB.glow},${0.5 + 0.2 * Math.sin(t * 4)})`, opacity: open }} />
      <Big text={str(p.leftName, "TONY STARK (VARIANT)")} x={half / 2} y={90} size={66} at={0.5} t={t} color="#FFD27A" />
      <Big text={str(p.rightName, "DOCTOR DOOM")} x={half + half / 2} y={90} size={66} at={0.5} t={t} color={DD.glow} />
      <Stamp text={str(p.word, "SAME FACE")} x={CX} y={480} at={a} t={t} size={120} rot={-4} />
      {c < 90 && t > c && <Tag text={str(p.tag, "THE FACE-OFF IN SECRET WARS")} x={CX} y={680} at={c} size={46} fill />}
      <Sfx at={0.1} src={DSFX.whooshB} vol={0.26} />
      <Sfx at={a} src={DSFX.hitA} vol={0.32} />
      {c < 90 && <Sfx at={c} src={DSFX.stingA} vol={0.26} />}
    </>
  );
};

/** stampede: a reptile eye fills the frame, blinks; camera pulls back from b[0] to red dinosaurs with Red Hulk riders.
    b[1] "NOT ONE…", b[2] "…A WHOLE ARMY OF RED HULKS". */
const Dino: React.FC<{ x: number; y: number; s: number; t: number; i: number }> = ({ x, y, s, t, i }) => {
  const g = Math.sin(t * 9 + i * 1.7);
  return (
    <g transform={`translate(${x} ${y + g * 6 * s}) scale(${s})`}>
      <path d="M -120 -10 C -90 -70 20 -80 60 -60 C 90 -90 130 -100 160 -80 L 175 -70 L 150 -58 L 120 -60 C 110 -40 90 -20 70 -10 C 40 0 -40 10 -90 5 C -140 0 -200 -10 -260 -40 C -200 -20 -150 -15 -120 -10 Z" fill="#7A1410" />
      <path d={`M 20 -10 L ${30 + g * 18} 50 L ${50 + g * 18} 52 L 50 -12 Z`} fill="#5E0E0B" />
      <path d={`M -60 -5 L ${-50 - g * 18} 52 L ${-30 - g * 18} 54 L -30 -8 Z`} fill="#5E0E0B" />
      <circle cx="150" cy="-78" r="4" fill="#FFD23A" />
      <g transform="translate(-10 -78)">
        <ellipse cx="0" cy="-30" rx="26" ry="32" fill="#C8241B" />
        <circle cx="0" cy="-78" r="17" fill="#C8241B" />
        <path d={`M 18 -48 L 52 ${-70 + g * 8} L 58 ${-62 + g * 8} L 24 -36 Z`} fill="#C8241B" />
        <path d="M -20 -48 L -44 -20 L -36 -14 L -14 -36 Z" fill="#C8241B" />
        <rect x="-22" y="-8" width="44" height="14" rx="5" fill="#1A1A1A" />
      </g>
    </g>
  );
};
const ModeStampede: React.FC<MP> = ({ t, p, b }) => {
  const pull = b[0] ?? 1.4, one = b[1] ?? 99, many = b[2] ?? 99;
  const z = io(seg(t, pull, pull + 1.8));
  const scale = lerp(7, 1, z);
  const blink = t < pull ? Math.max(0, 1 - Math.abs(t - 0.9) / 0.12) : 0;
  const n = t > many ? 9 : t > one ? 1 : 9;
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #3A120C 0%, #7A2A14 40%, #2A0E08 70%, #0A0402 100%)" }} />
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "1105px 405px" }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <circle cx={1500} cy={260} r={120} fill="#FF9A4A" opacity="0.35" />
          {new Array(5).fill(0).map((_, i) => <path key={i} d={`M ${-100 + i * 450} 640 Q ${120 + i * 450} ${520 - rnd(i) * 80} ${340 + i * 450} 640 Z`} fill="#3A160C" opacity="0.8" />)}
          <rect x={0} y={630} width={W} height={450} fill="#2A1208" />
          {new Array(n).fill(0).map((_, i) => {
            const row = i % 3, x = ((i * 260 + t * (140 + row * 30)) % (W + 600)) - 300, y = 700 + row * 110;
            const big = n === 1;
            return <Dino key={i} x={big ? 1060 : x} y={big ? 760 : y} s={big ? 1.6 : 0.7 + row * 0.25} t={t} i={i} />;
          })}
          {new Array(40).fill(0).map((_, i) => <circle key={i} cx={(rnd(i) * W - t * 200 + W * 4) % W} cy={760 + rnd(i + 1) * 250} r={10 + rnd(i) * 30} fill="#5A3018" opacity={0.25} />)}
        </svg>
      </AbsoluteFill>
      {z < 1 && (
        <AbsoluteFill style={{ opacity: 1 - seg(t, pull + 0.2, pull + 1.0) }}>
          <svg width={W} height={H}>
            <defs><radialGradient id="iris" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE14A" /><stop offset="0.6" stopColor="#E09A1A" /><stop offset="1" stopColor="#5A2A08" /></radialGradient></defs>
            <rect width={W} height={H} fill="#3A0E0A" />
            {new Array(60).fill(0).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 1) * H} r={30 + rnd(i + 2) * 60} fill="#4E1410" stroke="#2A0806" strokeWidth="4" />)}
            <ellipse cx={CX} cy={H / 2} rx={520} ry={300 * (1 - blink)} fill="url(#iris)" stroke="#1A0402" strokeWidth="18" />
            <ellipse cx={CX} cy={H / 2} rx={46 + 10 * Math.sin(t * 2)} ry={260 * (1 - blink)} fill="#080202" />
            <ellipse cx={CX - 160} cy={H / 2 - 120} rx={60} ry={30} fill="#fff" opacity={0.3 * (1 - blink)} />
          </svg>
        </AbsoluteFill>
      )}
      {t > one && t < many && <Big text={str(p.oneText, "NOT JUST ONE…")} x={CX} y={120} size={110} at={one} t={t} steel />}
      {t > many && <Big text={str(p.manyText, "…A WHOLE ARMY OF RED HULKS")} x={CX} y={120} size={100} at={many} t={t} color="#FF6A5C" />}
      {str(p.badge) && <Tag text={str(p.badge)} x={CX} y={60} at={0.2} size={34} />}
      <Sfx at={0.85} src={DSFX.breath} vol={0.24} />
      <Sfx at={pull} src={DSFX.whooshD} vol={0.28} />
      {one < 90 && <Sfx at={one} src={DSFX.hitA} vol={0.28} />}
      {many < 90 && <Sfx at={many} src={DSFX.stingA} vol={0.3} />}
    </>
  );
};

/** comics3: three reference cards flip in at b[i]; a card with q:true gets a pulsing "?"; `hot` index glows. */
type Card = { media?: string; name: string; line: string; q?: boolean; tone?: string };
const ModeComics3: React.FC<MP> = ({ t, dur, p, b }) => {
  const cards = arr<Card>(p.cards);
  const hot = num(p.hot, -1);
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={37} />
      <Vignette />
      <Big text={str(p.title, "3 COMIC LINKS")} x={CX} y={70} size={92} at={0.1} t={t} steel />
      {cards.map((c, i) => {
        const a = b[i] ?? 0.5 + i * 0.6, q = io(seg(t, a, a + 0.6));
        const x = 170 + i * 560, isHot = hot === i || (hot < 0 && t > a && (i === cards.length - 1 || t < (b[i + 1] ?? 99)));
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 200, width: 500, height: 680, perspective: 1600 }}>
            <div style={{ position: "absolute", inset: 0, transform: `rotateY(${(1 - q) * 180}deg) translateY(${Math.sin(t * 1.2 + i) * 5}px)`, transformStyle: "preserve-3d", opacity: q > 0 ? 1 : 0 }}>
              <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", borderRadius: 16, overflow: "hidden", border: `3px solid ${isHot ? DD.glow : DD.steel + "77"}`, background: "#070B09", boxShadow: isHot ? `0 0 50px rgba(${RGB.glow},0.45)` : "0 20px 50px rgba(0,0,0,0.7)" }}>
                <div style={{ height: 430, overflow: "hidden", position: "relative", background: c.tone ?? "#0E2A18" }}>
                  {c.media ? <Img src={img(c.media)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", transform: `scale(${1.04 + 0.03 * Math.sin(t * 0.5 + i)})` }} />
                    : <svg width={500} height={430}>{new Array(9).fill(0).map((_, k) => <path key={k} d={`M ${-40 + k * 70} 430 L ${20 + k * 70} ${200 - rnd(k) * 140} L ${90 + k * 70} 430 Z`} fill={k % 2 ? "#2E7A3A" : "#1E5A2A"} />)}<circle cx={380} cy={110} r={60} fill="#9BFF6A" opacity={0.5 + 0.2 * Math.sin(t * 3)} style={{ filter: "blur(8px)" }} /></svg>}
                  {c.q && <div style={{ position: "absolute", right: 24, top: 18, fontFamily: ddFonts.display, fontSize: 120, color: DD.alertGlow, transform: `scale(${1 + 0.12 * Math.sin(t * 5)})`, textShadow: "0 0 20px rgba(255,106,92,0.7)" }}>?</div>}
                </div>
                <div style={{ padding: "20px 28px" }}>
                  <div style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.2em", color: DD.glow }}>{`#${i + 1}`}</div>
                  <div style={{ fontFamily: ddFonts.display, fontSize: 74, lineHeight: 1, color: DD.white, whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ marginTop: 10, fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 28, lineHeight: 1.25, color: DD.steel }}>{c.line}</div>
                </div>
              </div>
              <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", borderRadius: 16, background: `repeating-linear-gradient(45deg, #0B1A12 0 20px, #070B09 20px 40px)`, border: `3px solid ${DD.steel}55` }} />
            </div>
          </div>
        );
      })}
      {cards.map((_, i) => <Sfx key={i} at={b[i] ?? 0.5 + i * 0.6} src={DSFX.shutter} vol={0.26} />)}
    </>
  );
};

/** pieces: chips fly into a glowing SECRET WARS core at b[i]; core flares at the end. */
const ModePieces: React.FC<MP> = ({ t, dur, p, b }) => {
  const chips = arr<string>(p.chips);
  const last = (b[chips.length - 1] ?? 3) + 0.6;
  const flare = expo(seg(t, last, last + 0.6));
  const POS = [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6], [0, -1], [0, 1]];
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.35} />
      <Stars t={t} n={80} />
      <Vignette />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {[0, 1, 2].map((i) => <circle key={i} cx={CX} cy={500} r={(170 + i * 50) * (1 + 0.2 * flare)} fill="none" stroke={`rgba(${RGB.glow},${0.45 - i * 0.12})`} strokeWidth={4 - i} strokeDasharray={i === 1 ? "30 20" : undefined} transform={`rotate(${t * (i % 2 ? -25 : 20)} ${CX} 500)`} />)}
      </svg>
      <div style={{ position: "absolute", left: CX - 300, top: 500 - 90, width: 600, textAlign: "center", fontFamily: ddFonts.display, fontSize: 104, lineHeight: 0.9, color: DD.white, textShadow: `0 0 ${30 + 40 * flare}px rgba(${RGB.glow},0.9)` }}>{str(p.core1, "SECRET")}<br />{str(p.core2, "WARS")}</div>
      {chips.map((c, i) => {
        const a = b[i] ?? 0.5 + i * 0.6, q = io(seg(t, a, a + 0.7));
        const [ux, uy] = POS[i % POS.length];
        const x = CX + ux * lerp(1100, 560, q), y = 500 + uy * lerp(700, 300, q);
        return t > a ? <div key={i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", padding: "10px 28px 6px", border: `2px solid ${DD.glow}`, background: "rgba(4,6,5,0.85)", fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.12em", color: DD.white, whiteSpace: "nowrap", boxShadow: `0 0 24px rgba(${RGB.glow},0.35)` }}>{c}</div> : null;
      })}
      <Big text={str(p.title, "THE ROAD TO SECRET WARS")} x={CX} y={70} size={84} at={0.1} t={t} steel />
      {chips.map((_, i) => <Sfx key={i} at={b[i] ?? 0.5 + i * 0.6} src={[DSFX.whooshA, DSFX.whooshC, DSFX.whooshB, DSFX.whooshD][i % 4]} vol={0.22} />)}
      <Sfx at={last} src={DSFX.shimmer} vol={0.3} />
    </>
  );
};

/** poll: question cards at b[i] with YES/NO bars or option chips; comment bubbles float up. */
type Q = { q: string; opts: string[] };
const ModePoll: React.FC<MP> = ({ t, dur, p, b }) => {
  const qs = arr<Q>(p.questions);
  return (
    <>
      <Back media={str(p.media)} dur={dur} k={0.3} />
      <Field seed={41} />
      <Vignette />
      <Big text={str(p.title, "TELL ME IN THE COMMENTS")} x={CX} y={70} size={88} at={0.1} t={t} steel />
      {qs.map((qq, i) => {
        const a = b[i] ?? 0.5 + i * 1.5, q = expo(seg(t, a, a + 0.5));
        return (
          <div key={i} style={{ position: "absolute", left: 220, top: 210 + i * 230, width: 1480, opacity: q, transform: `translateY(${(1 - q) * 40}px)`, background: "rgba(5,9,7,0.82)", border: `2px solid ${DD.glow}55`, borderRadius: 16, padding: "22px 36px" }}>
            <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 44, color: DD.white, whiteSpace: "nowrap" }}>{qq.q}</div>
            <div style={{ display: "flex", gap: 22, marginTop: 16 }}>
              {qq.opts.map((o, k) => {
                const oq = expo(seg(t, a + 0.3 + k * 0.15, a + 0.6 + k * 0.15));
                return <div key={k} style={{ opacity: oq, transform: `scale(${0.8 + 0.2 * oq})`, padding: "8px 26px 4px", borderRadius: 30, border: `2px solid ${DD.glow}`, background: k === 0 ? `rgba(${RGB.glow},0.18)` : "transparent", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.1em", color: DD.white, whiteSpace: "nowrap" }}>{o}</div>;
              })}
            </div>
          </div>
        );
      })}
      {new Array(7).fill(0).map((_, i) => {
        const a = 0.8 + i * 0.7, q = seg(t, a, a + 3.5);
        return q > 0 && q < 1 ? (
          <div key={i} style={{ position: "absolute", left: 1730 + rnd(i) * 110, top: lerp(1000, 200, q), opacity: Math.sin(q * Math.PI), transform: `scale(${0.8 + 0.3 * rnd(i + 2)})` }}>
            <svg width="90" height="80" viewBox="0 0 90 80"><path d="M10 8 h70 a8 8 0 0 1 8 8 v34 a8 8 0 0 1 -8 8 h-40 l-16 14 v-14 h-14 a8 8 0 0 1 -8 -8 v-34 a8 8 0 0 1 8 -8z" fill={i % 2 ? DD.glow : DD.white} opacity="0.85" /><circle cx="30" cy="33" r="5" fill={DD.void} /><circle cx="45" cy="33" r="5" fill={DD.void} /><circle cx="60" cy="33" r="5" fill={DD.void} /></svg>
          </div>
        ) : null;
      })}
      {qs.map((_, i) => <Sfx key={i} at={b[i] ?? 0.5 + i * 1.5} src={DSFX.click} vol={0.3} />)}
    </>
  );
};

const EX_MODES: Record<string, React.FC<MP>> = {
  ...MODES, warn: ModeWarn, chapters: ModeChapters, tribute: ModeTribute, worlds: ModeWorlds, domains: ModeDomains, cover: ModeCover,
  nomad: ModeNomad, arena: ModeArena, pod: ModePod, sameface: ModeSameFace, stampede: ModeStampede, comics3: ModeComics3, pieces: ModePieces, poll: ModePoll,
};

const ExBoard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const M = EX_MODES[str(props.mode, "stamp")] ?? EX_MODES.stamp;
  const b = arr<number>(props.beatTimes);
  const still = str(props.mode) === "film" || str(props.mode) === "sameface";
  return (
    <AbsoluteFill style={{ background: DD.void, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: still ? undefined : `scale(${1.0 + 0.045 * Math.min(1, t / Math.max(1, dur))}) translate(${Math.sin(t * 0.35) * 6}px, ${Math.cos(t * 0.3) * 4}px)` }}>
        <M t={t} dur={dur} p={props} b={b} />
      </AbsoluteFill>
      <Subs subs={arr<SubT>(props.subs)} />
    </AbsoluteFill>
  );
};

export const ENDING_SCENES = { exBoard: ExBoard };
