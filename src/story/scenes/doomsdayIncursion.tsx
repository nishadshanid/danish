import React from "react";
import { AbsoluteFill } from "remotion";
import { eo, expo, Flash, io, lerp, seg, Sfx, shake, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: what an incursion is (dd-incursion, 2026-11-24).
   Drawn 2D/2.5D multiverse diagrams that ddFull shows over a dark void (prop `multi`), between the trailer clips.
   Modes:
     many     : a slow field of universe bubbles; tags pop on three of them at `tags[i].at`
     boundary : two universes drift together, the membranes crack at the contact point (the one deep hit)
     fall     : one universe is pulled into the other, both crack red and dissolve to dust → "BOTH DESTROYED"
     scale    : PLANET ✕ → CITY ✕ → WHOLE UNIVERSE (the real scale of an incursion)
     storm    : the field again, with several collisions flashing at once ("more than one incursion")
   Everything stays inside the safe zone: drawings y 420–1150, captions below (capY 1250). */

const CX = 540;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const HUES = ["90,170,255", "120,255,190", "255,106,92", "190,120,255", "255,200,90", "80,220,255"];
const ALERT = "255,59,92";

export type Multi = {
  mode: "many" | "boundary" | "fall" | "scale" | "storm" | "countdown" | "center" | "choice" | "escape" | "battleworld";
  at: number; len?: number; tags?: { text: string; at: number }[]; hit?: number; until?: number;
  labels?: [string, string]; lockAt?: number; boomAt?: number; countAt?: number; nextAt?: number;
};

/** One universe: a glowing sphere with its own stars and a faint orbit ring (2.5D: depth scales and dims it). */
const Uni: React.FC<{ x: number; y: number; r: number; hue: string; seed: number; o?: number; crack?: number; red?: number; label?: string; lo?: number }> = ({ x, y, r, hue, seed, o = 1, crack = 0, red = 0, label, lo = 0 }) => {
  const t = useT();
  const col = red > 0 ? `${Math.round(lerp(+hue.split(",")[0], 255, red))},${Math.round(lerp(+hue.split(",")[1], 59, red))},${Math.round(lerp(+hue.split(",")[2], 92, red))}` : hue;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 36% 30%, rgba(${col},0.9), rgba(${col},0.35) 45%, rgba(4,6,5,0.92) 100%)`, boxShadow: `0 0 ${r * 0.5}px rgba(${col},0.55), inset ${-r * 0.18}px ${-r * 0.22}px ${r * 0.5}px rgba(0,0,0,0.7)` }} />
      <svg viewBox="-100 -100 200 200" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {new Array(14).fill(0).map((_, i) => {
          const a = rnd(seed, i) * 6.283 + t * (0.15 + 0.2 * rnd(seed, i + 30));
          const d = 20 + 60 * rnd(seed, i + 60);
          return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.8} r={1.2 + 1.8 * rnd(seed, i + 90)} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />;
        })}
        <ellipse cx={0} cy={0} rx={128} ry={30} fill="none" stroke={`rgba(${col},0.55)`} strokeWidth={1.6} transform={`rotate(${-18 + 6 * Math.sin(t * 0.7 + seed)})`} strokeDasharray="6 5" />
        {crack > 0 && new Array(7).fill(0).map((_, i) => {
          // jagged fracture lines running from the left edge (contact point) across the sphere
          const a0 = Math.PI + (i - 3) * 0.32;
          let px = Math.cos(a0) * 100, py = Math.sin(a0) * 100, dd = "M" + px.toFixed(1) + " " + py.toFixed(1);
          const steps = 6;
          for (let s = 1; s <= Math.round(steps * crack); s++) {
            px += 26 + 8 * rnd(seed + i, s); py += (rnd(seed + i, s + 9) - 0.5) * 40 + (i - 3) * 4;
            dd += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
          }
          return <path key={i} d={dd} fill="none" stroke="#fff" strokeWidth={2.4} style={{ filter: `drop-shadow(0 0 4px rgba(${ALERT},1))` }} />;
        })}
      </svg>
      {label && (
        <div style={{ position: "absolute", left: "50%", top: 2 * r + 16, transform: `translateX(-50%) translateY(${(1 - lo) * 20}px)`, opacity: lo, whiteSpace: "nowrap", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.14em", lineHeight: 1, color: DD.void, background: `rgb(${col})`, padding: "9px 18px 3px", boxShadow: `0 0 24px rgba(${col},0.6)` }}>{label}</div>
      )}
    </div>
  );
};

/** Depth-sorted field of small universes drifting slowly. */
const field = (t: number, n: number, seed = 1) =>
  new Array(n).fill(0).map((_, i) => {
    const z = 0.45 + 0.55 * rnd(i, seed + 4);
    return { i, z, x: 90 + 900 * rnd(i, seed) + 26 * Math.sin(t * 0.35 + i), y: 430 + 700 * rnd(i, seed + 1) + 20 * Math.cos(t * 0.3 + i * 1.7), r: 34 + 70 * z, hue: HUES[i % HUES.length] };
  }).sort((a, b) => a.z - b.z);

const Dust: React.FC<{ at: number; x: number; y: number; color: string; n?: number; spread?: number }> = ({ at, x, y, color, n = 70, spread = 520 }) => {
  const t = useT();
  if (t < at) return null;
  const k = eo(seg(t, at, at + 1.6));
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const a = rnd(i, 3) * 6.283, d = spread * (0.2 + 0.8 * rnd(i, 4)) * k, s = 3 + 7 * rnd(i, 5);
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d, top: y + Math.sin(a) * d * 0.85 + 60 * k * rnd(i, 6), width: s, height: s, borderRadius: "50%", background: `rgb(${color})`, boxShadow: `0 0 ${s * 2}px rgba(${color},0.9)`, opacity: (1 - k) * (0.6 + 0.4 * rnd(i, 7)) }} />;
      })}
    </>
  );
};

const Big: React.FC<{ text: string; at: number; y: number; color?: string; size?: number }> = ({ text, at, y, color = DD.white, size = 110 }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.35));
  return <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.05em", color, transform: `scale(${1.5 - 0.5 * p})`, opacity: Math.min(1, p * 2), textShadow: `0 0 40px rgba(${ALERT},0.6), 0 6px 0 rgba(0,0,0,0.7)` }}>{text}</div>;
};

/* ─── modes ─────────────────────────────────────────────────────────────── */
const Many: React.FC<Multi> = ({ at, tags = [] }) => {
  const t = useT();
  const a = eo(seg(t, at, at + 0.8));
  const picks = [3, 8, 12];
  const pts = field(t, 15);
  return (
    <>
      {pts.map((p) => {
        const k = tags.findIndex((_, j) => picks[j] === p.i);
        const on = k >= 0 && t >= tags[k].at;
        const lo = on ? expo(seg(t, tags[k].at, tags[k].at + 0.4)) : 0;
        const grow = 1 + 0.45 * lo;
        const dim = tags.some((tg) => t >= tg.at) && !on ? 0.45 : 1;
        return <Uni key={p.i} x={p.x} y={p.y} r={p.r * grow * (0.6 + 0.4 * a)} hue={p.hue} seed={p.i} o={a * (0.5 + 0.5 * p.z) * dim} label={on ? tags[k].text : undefined} lo={lo} />;
      })}
      {tags.map((tg, j) => <Sfx key={j} at={tg.at} src={[DSFX.tickA, DSFX.tickC, DSFX.tickB][j % 3]} vol={0.35} />)}
    </>
  );
};

const Boundary: React.FC<Multi> = ({ at, len = 2.6, hit: hitIn }) => {
  const t = useT();
  const hit = hitIn ?? at + len;
  const a = eo(seg(t, at, at + 0.5));
  const k = io(seg(t, at + 0.2, hit));
  const after = seg(t, hit, hit + 0.9);
  const r = 230;
  const xl = lerp(-60, CX - r + 18, k), xr = lerp(1140, CX + r - 18, k);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake(t, hit, 18)}px, ${shake(t, hit + 0.02, 14)}px)` }}>
      <Uni x={xl} y={780} r={r} hue={HUES[0]} seed={5} o={a} crack={after} red={after * 0.6} label="UNIVERSE A" lo={a} />
      <div style={{ position: "absolute", inset: 0, transform: "scaleX(-1)" }}>
        <Uni x={1080 - xr} y={780} r={r} hue={HUES[2]} seed={9} o={a} crack={after} red={after * 0.4} />
      </div>
      {/* the second label is drawn unmirrored */}
      <div style={{ position: "absolute", left: xr - 200, width: 400, top: 780 + r + 16, textAlign: "center", opacity: a }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.14em", color: DD.void, background: `rgb(${HUES[2]})`, padding: "9px 18px 3px" }}>UNIVERSE B</span>
      </div>
      {t >= hit && <div style={{ position: "absolute", left: CX - 14, top: 780 - 300, width: 28, height: 600, background: `linear-gradient(180deg, transparent, rgba(255,255,255,0.95), transparent)`, boxShadow: `0 0 60px 20px rgba(${ALERT},0.8)`, opacity: 1 - 0.5 * after }} />}
      <Shock at={hit} x={CX} y={780} tone="alert" r={900} />
      <Flash at={hit} k={0.8} tone="alert" />
      <Dust at={hit} x={CX} y={780} color={ALERT} n={50} spread={420} />
      <Sfx at={hit - 0.03} src={DSFX.boom} vol={0.75} />
      <Sfx at={at + 0.1} src={DSFX.riser} vol={0.3} />
    </div>
  );
};

const Fall: React.FC<Multi> = ({ at, len = 3.2 }) => {
  const t = useT();
  const a = eo(seg(t, at, at + 0.4));
  const pull = io(seg(t, at + 0.4, at + len * 0.55));
  const gone = at + len * 0.62;
  const die = seg(t, gone, gone + 0.6);
  const ra = lerp(150, 40, pull), rb = 250;
  const xa = lerp(250, CX, pull), ya = lerp(560, 780, pull);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake(t, gone, 14)}px, ${shake(t, gone + 0.02, 10)}px)` }}>
      {die < 1 && <Uni x={CX + 6 * Math.sin(t * 40) * pull} y={780} r={rb * (1 - 0.3 * die)} hue={HUES[0]} seed={5} o={a * (1 - die)} crack={pull} red={pull} />}
      {pull < 1 && <Uni x={xa} y={ya} r={ra} hue={HUES[2]} seed={9} o={a} red={pull * 0.5} />}
      {pull < 1 && pull > 0 && <svg style={{ position: "absolute", inset: 0, overflow: "visible" }}><path d={`M${xa} ${ya} Q ${(xa + CX) / 2 - 60} ${(ya + 780) / 2 + 80} ${CX} 780`} stroke={`rgba(${ALERT},${0.7 * (1 - pull)})`} strokeWidth={6} fill="none" strokeDasharray="14 10" /></svg>}
      <Dust at={gone} x={CX} y={780} color={ALERT} n={90} spread={600} />
      <Dust at={gone + 0.05} x={CX} y={780} color={HUES[0]} n={50} spread={500} />
      <Flash at={gone} k={0.6} tone="alert" />
      <Big text="BOTH DESTROYED" at={gone + 0.35} y={720} color={DD.alertGlow} />
      <Sfx at={at + 0.4} src={DSFX.fall} vol={0.4} />
      <Sfx at={gone - 0.02} src={DSFX.hitA} vol={0.55} />
      <Sfx at={gone + 0.33} src={DSFX.stingA} vol={0.45} />
    </div>
  );
};

const Scale: React.FC<Multi> = ({ at, tags = [] }) => {
  const t = useT();
  const steps = [
    { name: "A PLANET", y: 470 },
    { name: "A CITY", y: 700 },
    { name: "A WHOLE UNIVERSE", y: 930 },
  ].map((s, i) => ({ ...s, at: tags[i]?.at ?? at + i * 0.9 }));
  const icon = (i: number, p: number, hot: boolean) => {
    const c = hot ? ALERT : RGB.steel;
    if (i === 0) return <svg width={150} height={150} viewBox="-60 -60 120 120"><circle r={40} fill={`rgba(${c},0.25)`} stroke={`rgb(${c})`} strokeWidth={4} /><ellipse rx={58} ry={14} fill="none" stroke={`rgb(${c})`} strokeWidth={3} transform="rotate(-18)" /></svg>;
    if (i === 1) return <svg width={150} height={150} viewBox="0 0 120 120">{[[8, 50], [30, 26], [52, 60], [72, 38], [94, 66]].map(([x, h], k) => <rect key={k} x={x} y={110 - h - 20} width={18} height={h + 20} fill={`rgba(${c},0.3)`} stroke={`rgb(${c})`} strokeWidth={3} />)}</svg>;
    return <div style={{ width: 150, height: 150, position: "relative" }}><Uni x={75} y={75} r={62 * (1 + 0.15 * p)} hue={ALERT} seed={4} /></div>;
  };
  return (
    <>
      {steps.map((s, i) => {
        if (t < s.at) return null;
        const p = expo(seg(t, s.at, s.at + 0.35));
        const last = i === 2;
        const x = last ? 0 : expo(seg(t, s.at + 0.35, s.at + 0.6));
        return (
          <div key={i} style={{ position: "absolute", left: 110, width: 860, top: s.y, height: 190, display: "flex", alignItems: "center", gap: 40, opacity: Math.min(1, p * 2) * (last ? 1 : 1 - 0.45 * x), transform: `translateX(${(1 - p) * 120}px)` }}>
            {icon(i, p, last)}
            <div style={{ position: "relative", fontFamily: ddFonts.display, fontSize: last ? 92 : 84, lineHeight: 1, letterSpacing: "0.05em", color: last ? DD.alertGlow : DD.white, textShadow: last ? `0 0 30px rgba(${ALERT},0.7)` : "none" }}>
              {s.name}
              {!last && <div style={{ position: "absolute", left: -10, right: -10, top: "45%", height: 10, background: DD.alertGlow, transform: `scaleX(${x})`, transformOrigin: "left", boxShadow: `0 0 20px rgba(${ALERT},0.8)` }} />}
            </div>
            {!last && x > 0.5 && <div style={{ fontFamily: ddFonts.display, fontSize: 110, color: DD.alertGlow, marginLeft: "auto" }}>✕</div>}
          </div>
        );
      })}
      {steps.map((s, i) => <Sfx key={i} at={s.at} src={i === 2 ? DSFX.stingB : [DSFX.slashA, DSFX.slashB][i]} vol={i === 2 ? 0.5 : 0.35} />)}
      <Shock at={steps[2].at} x={CX} y={1025} tone="alert" r={700} />
    </>
  );
};

const Storm: React.FC<Multi> = ({ at, len = 3 }) => {
  const t = useT();
  const a = eo(seg(t, at, at + 0.6));
  const pts = field(t, 16, 7);
  const hits = [0.5, 0.9, 1.15, 1.5, 1.7, 2.1].map((d, j) => ({ t: at + d * Math.max(1, len / 2.6), p: pts[(j * 5 + 2) % pts.length] }));
  return (
    <>
      {pts.map((p) => {
        const h = hits.find((x) => x.p.i === p.i && t >= x.t);
        const k = h ? seg(t, h.t, h.t + 0.5) : 0;
        return <Uni key={p.i} x={p.x} y={p.y} r={p.r * (0.7 + 0.3 * a) * (1 - 0.6 * k)} hue={p.hue} seed={p.i} o={a * (0.5 + 0.5 * p.z) * (1 - k)} red={h ? 1 : 0} crack={k} />;
      })}
      {hits.map((h, j) => (
        <React.Fragment key={j}>
          <Shock at={h.t} x={h.p.x} y={h.p.y} tone="alert" r={260} />
          <Dust at={h.t} x={h.p.x} y={h.p.y} color={ALERT} n={26} spread={200} />
          <Sfx at={h.t} src={[DSFX.hitA, DSFX.hitB, DSFX.glitch][j % 3]} vol={0.22} />
        </React.Fragment>
      ))}
      <AbsoluteFill style={{ background: `radial-gradient(70% 50% at 50% 45%, rgba(${ALERT},0.18), transparent 70%)`, opacity: seg(t, at + 0.5, at + 2) * (0.7 + 0.3 * Math.sin(t * 8)), mixBlendMode: "screen" }} />
    </>
  );
};


/* ─── part 2 (dd-incursion-2): the 8-hour window and the price ─────────── */
/** A small drawn Earth: ocean sphere, drifting continents, atmosphere rim. */
const Earth: React.FC<{ x: number; y: number; r: number; o?: number; red?: number; crack?: number; seed?: number }> = ({ x, y, r, o = 1, red = 0, crack = 0, seed = 1 }) => {
  const t = useT();
  const sea = red > 0 ? `rgb(${Math.round(lerp(40, 200, red))},${Math.round(lerp(110, 40, red))},${Math.round(lerp(220, 60, red))})` : "rgb(40,110,220)";
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o }}>
      <svg viewBox="-100 -100 200 200" width={2 * r} height={2 * r} style={{ overflow: "visible", filter: `drop-shadow(0 0 ${r * 0.25}px rgba(${red > 0.3 ? ALERT : "90,170,255"},0.7))` }}>
        <defs>
          <radialGradient id={`es${seed}`} cx="35%" cy="30%" r="75%"><stop offset="0%" stopColor="#bfe3ff" stopOpacity={0.55} /><stop offset="45%" stopColor={sea} /><stop offset="100%" stopColor="#020610" /></radialGradient>
          <clipPath id={`ec${seed}`}><circle r={100} /></clipPath>
        </defs>
        <circle r={100} fill={`url(#es${seed})`} />
        <g clipPath={`url(#ec${seed})`} opacity={0.9}>
          {[[-40, -30, 38, 26], [20, 10, 30, 40], [-10, 45, 26, 18], [50, -45, 22, 16], [-70, 20, 18, 30]].map(([cx, cy, rx, ry], i) => {
            const dx = ((cx + t * 14 + 300) % 260) - 130;
            return <ellipse key={i} cx={dx} cy={cy} rx={rx} ry={ry} fill={red > 0.5 ? "rgb(90,30,30)" : "rgb(60,150,80)"} transform={`rotate(${i * 37} ${dx} ${cy})`} />;
          })}
        </g>
        <circle r={100} fill="none" stroke="rgba(190,230,255,0.6)" strokeWidth={4} />
        {crack > 0 && [0, 1, 2, 3, 4, 5].map((i) => {
          let px = 0, py = 0, dd = "M0 0";
          const a = (i / 6) * 6.283 + seed;
          for (let k = 1; k <= Math.round(5 * crack); k++) { px += Math.cos(a) * 20 + (rnd(i, k) - 0.5) * 14; py += Math.sin(a) * 20 + (rnd(i, k + 7) - 0.5) * 14; dd += ` L${px.toFixed(1)} ${py.toFixed(1)}`; }
          return <path key={i} d={dd} stroke="#fff" strokeWidth={3} fill="none" style={{ filter: `drop-shadow(0 0 4px rgb(${ALERT}))` }} />;
        })}
      </svg>
    </div>
  );
};

const Plate: React.FC<{ text: string; at: number; y: number; color?: string; size?: number; fill?: boolean }> = ({ text, at, y, color = DD.glow, size = 46, fill }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.35));
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 24}px)` }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.12em", lineHeight: 1, color: fill ? DD.void : color, background: fill ? color : "rgba(4,6,5,0.75)", border: fill ? "none" : `3px solid ${color}`, padding: "10px 20px 4px" }}>{text}</span>
    </div>
  );
};

/** 08:00:00 races to 00:00:00 while two Earths close the gap. */
const Countdown: React.FC<Multi> = ({ at, len = 4, hit }) => {
  const t = useT();
  const k = io(seg(t, at + 0.3, at + len));
  const secs = Math.max(0, Math.round(8 * 3600 * (1 - k)));
  const hh = String(Math.floor(secs / 3600)).padStart(2, "0"), mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const end = at + len;
  const sh = k > 0.8 ? Math.sin(t * 60) * 6 * (k - 0.8) * 5 : 0;
  return (
    <>
      <Plate text="INCURSION" at={at + 0.1} y={420} color={DD.alertGlow} size={44} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: ddFonts.display, fontSize: 170, lineHeight: 1, letterSpacing: "0.04em", color: k > 0.85 ? DD.alertGlow : DD.white, textShadow: `0 0 40px rgba(${k > 0.85 ? ALERT : RGB.glow},0.7)`, fontVariantNumeric: "tabular-nums" }}>{hh}:{mm}:{ss}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 680, transform: `translateX(${sh}px)` }}>
        <Earth x={lerp(240, 452, k)} y={200} r={130} seed={3} red={k > 0.9 ? (k - 0.9) * 6 : 0} />
        <Earth x={lerp(840, 628, k)} y={200} r={130} seed={7} red={k > 0.9 ? (k - 0.9) * 6 : 0} />
      </div>
      <Plate text="8 HOURS" at={at + 0.4} y={1060} color={DD.glow} size={50} fill />
      {hit !== undefined && <><Shock at={hit} x={CX} y={880} tone="alert" r={700} /><Flash at={hit} k={0.6} tone="alert" /><Sfx at={hit - 0.02} src={DSFX.hitB} vol={0.5} /></>}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={i} at={at + 0.3 + (i * (len - 0.3)) / 8} src={i % 2 ? DSFX.clockTock : DSFX.clockTick} vol={0.3} />)}
      {end && null}
    </>
  );
};

/** Earth sits at the centre of its universe; two universes meet Earth-first. */
const Center: React.FC<Multi> = ({ at, tags = [] }) => {
  const t = useT();
  const split = tags[0]?.at;
  const k = split !== undefined ? io(seg(t, split, split + 1.0)) : 0;
  const pulse = ((t - at) % 1.4) / 1.4;
  const one = (cx: number, r: number, hue: string, seed: number) => (
    <>
      <Uni x={cx} y={790} r={r} hue={hue} seed={seed} o={0.9} />
      {[0, 0.5].map((d, j) => { const p = (pulse + d) % 1; return <div key={j} style={{ position: "absolute", left: cx - r * p, top: 790 - r * p, width: 2 * r * p, height: 2 * r * p, borderRadius: "50%", border: `3px solid rgba(${RGB.glow},${0.8 * (1 - p)})` }} />; })}
      <Earth x={cx} y={790} r={r * 0.24} seed={seed} />
    </>
  );
  return (
    <>
      {k < 1 && <div style={{ position: "absolute", inset: 0, opacity: 1 - k }}>{one(CX, 330, "120,170,255", 2)}</div>}
      {k > 0 && <div style={{ position: "absolute", inset: 0, opacity: k }}>{one(lerp(CX, 300, k), 220, "90,170,255", 4)}{one(lerp(CX, 780, k), 220, "255,106,92", 6)}
        <svg style={{ position: "absolute", inset: 0, overflow: "visible" }}><path d="M380 790 L470 790 M700 790 L610 790" stroke={DD.alertGlow} strokeWidth={6} strokeDasharray="10 8" /></svg></div>}
      <Plate text="EARTH = CENTRE OF THE UNIVERSE" at={at + 0.6} y={1090} color={DD.glow} size={42} />
      {split !== undefined && <Plate text={tags[0].text || "EARTHS COLLIDE FIRST"} at={split + 0.4} y={420} color={DD.alertGlow} size={42} />}
      <Sfx at={at + 0.6} src={DSFX.shimmer} vol={0.35} />
    </>
  );
};

/** Two Earths: lock on one, destroy it; the other universe survives. */
const Choice: React.FC<Multi> = ({ at, labels = ["OUR EARTH", "THEIR EARTH"], lockAt, boomAt, countAt }) => {
  const t = useT();
  const a = eo(seg(t, at, at + 0.5));
  const lock = lockAt !== undefined ? expo(seg(t, lockAt, lockAt + 0.5)) : 0;
  const boom = boomAt !== undefined ? seg(t, boomAt, boomAt + 0.5) : 0;
  const saved = boomAt !== undefined ? eo(seg(t, boomAt + 0.4, boomAt + 1.2)) : 0;
  const cnt = countAt !== undefined ? eo(seg(t, countAt, countAt + 1.6)) : 0;
  const RX = 770, LX = 310, Y = 760;
  const n = Math.round(8_000_000_000 * cnt).toLocaleString("en-US");
  return (
    <>
      <Earth x={LX} y={Y} r={150} seed={3} o={a} />
      <div style={{ position: "absolute", left: LX - 160, width: 320, top: Y + 180, textAlign: "center", fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.12em", color: saved > 0 ? DD.glow : DD.white, opacity: a }}>{labels[0]}</div>
      {saved > 0 && <div style={{ position: "absolute", left: LX - 230, top: Y - 230, width: 460, height: 460, borderRadius: "50%", boxShadow: `0 0 120px 40px rgba(${RGB.glow},${0.35 * saved})` }} />}
      {boom < 1 && <Earth x={RX + (boom > 0 ? Math.sin(t * 80) * 6 : 0)} y={Y} r={150} seed={7} o={a * (1 - boom)} red={lock * 0.6 + boom} crack={boom * 1.5} />}
      <div style={{ position: "absolute", left: RX - 160, width: 320, top: Y + 180, textAlign: "center", fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.12em", color: lock > 0 ? DD.alertGlow : DD.white, opacity: a }}>{labels[1]}</div>
      {lock > 0 && boom < 1 && (
        <svg viewBox="-100 -100 200 200" style={{ position: "absolute", left: RX - 190, top: Y - 190, width: 380, height: 380, overflow: "visible", opacity: lock * (1 - boom), transform: `scale(${1.6 - 0.6 * lock}) rotate(${t * 40}deg)` }}>
          <circle r={86} fill="none" stroke={DD.alertGlow} strokeWidth={4} strokeDasharray="20 10" />
          {[0, 90, 180, 270].map((d) => <line key={d} x1={0} y1={-100} x2={0} y2={-60} stroke={DD.alertGlow} strokeWidth={5} transform={`rotate(${d})`} />)}
        </svg>
      )}
      {boomAt !== undefined && <><Dust at={boomAt} x={RX} y={Y} color={ALERT} n={90} spread={420} /><Dust at={boomAt + 0.05} x={RX} y={Y} color="90,170,255" n={50} spread={360} /><Flash at={boomAt} k={0.55} tone="alert" /><Sfx at={boomAt - 0.02} src={DSFX.hitA} vol={0.55} /></>}
      {lockAt !== undefined && <Sfx at={lockAt} src={DSFX.lock} vol={0.45} />}
      {lockAt !== undefined && <Plate text="DESTROY ONE EARTH" at={lockAt + 0.2} y={430} color={DD.alertGlow} size={46} />}
      {boomAt !== undefined && <Plate text="ONE UNIVERSE SAVED" at={boomAt + 0.7} y={1090} color={DD.glow} size={44} fill />}
      {countAt !== undefined && t >= countAt && (
        <div style={{ position: "absolute", left: RX - 260, width: 520, top: Y - 70, textAlign: "center", opacity: Math.min(1, seg(t, countAt, countAt + 0.3) * 2) }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 60, lineHeight: 1, color: DD.alertGlow, fontVariantNumeric: "tabular-nums", textShadow: `0 0 30px rgba(${ALERT},0.8)` }}>{n}</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.2em", color: DD.white, marginTop: 8 }}>LIVES</div>
        </div>
      )}
    </>
  );
};

/** Ships flee Earth, but the whole universe collapses behind them. */
const Escape: React.FC<Multi> = ({ at, boomAt }) => {
  const t = useT();
  const b = boomAt ?? at + 2.6;
  const col = io(seg(t, b, b + 1.2));
  const R = 360 * (1 - col);
  return (
    <>
      {col < 1 && <Uni x={CX} y={780} r={Math.max(4, R)} hue={col > 0 ? ALERT : "120,170,255"} seed={2} o={1 - col * 0.3} red={col} />}
      {col < 0.9 && <Earth x={CX} y={780} r={90 * (1 - col)} seed={5} red={col * 2} />}
      {new Array(14).fill(0).map((_, i) => {
        const st = at + 0.3 + i * 0.12;
        if (t < st) return null;
        const a = rnd(i, 3) * 6.283, d = 110 + (t - st) * (70 + 40 * rnd(i, 4));
        const pulled = col > 0 ? 1 - col : 1;
        const x = CX + Math.cos(a) * d * pulled, y = 780 + Math.sin(a) * d * pulled;
        if (col > 0.95) return null;
        return <div key={i} style={{ position: "absolute", left: x - 12, top: y - 12, width: 24, height: 24, transform: `rotate(${(a * 180) / Math.PI + 90}deg)`, opacity: 1 - col }}><svg viewBox="0 0 24 24" width={24} height={24}><path d="M12 0 L20 22 L12 17 L4 22 Z" fill="#dff" /></svg></div>;
      })}
      <Shock at={b} x={CX} y={780} tone="alert" r={800} />
      <Plate text="EVACUATE?" at={at + 0.3} y={420} color={DD.glow} size={46} />
      <Plate text="THE UNIVERSE DIES TOO" at={b + 0.6} y={1090} color={DD.alertGlow} size={46} fill />
      <Sfx at={at + 0.3} src={DSFX.riserShort} vol={0.3} />
      <Sfx at={b} src={DSFX.fall} vol={0.45} />
    </>
  );
};

/** Battleworld: fragments of many worlds lock into one patchwork planet. */
const Battleworld: React.FC<Multi> = ({ at, nextAt }) => {
  const t = useT();
  const R = 300, N = 22;
  const set = expo(seg(t, at + 1.6, at + 2.0));
  return (
    <>
      <div style={{ position: "absolute", left: CX - R, top: 780 - R, width: 2 * R, height: 2 * R, transform: `rotate(${(t - at) * 4}deg)` }}>
        <svg viewBox="-110 -110 220 220" width={2 * R} height={2 * R} style={{ overflow: "visible", filter: `drop-shadow(0 0 ${20 + 30 * set}px rgba(${RGB.glow},0.6))` }}>
          <defs><clipPath id="bwc"><circle r={100} /></clipPath></defs>
          <g clipPath="url(#bwc)">
            {new Array(N).fill(0).map((_, i) => {
              const a0 = (i / N) * 6.283, a1 = ((i + 1) / N) * 6.283;
              const ring = i % 2 ? 100 : 60;
              const st = at + 0.1 + i * 0.06;
              const p = expo(seg(t, st, st + 0.6));
              const fly = (1 - p) * 300;
              const mx = Math.cos((a0 + a1) / 2) * fly, my = Math.sin((a0 + a1) / 2) * fly;
              const hue = [`rgb(${60 + 140 * rnd(i, 1)},${60 + 90 * rnd(i, 2)},${50 + 60 * rnd(i, 3)})`];
              const d = `M0 0 L${Math.cos(a0) * ring * 1.4} ${Math.sin(a0) * ring * 1.4} L${Math.cos(a1) * ring * 1.4} ${Math.sin(a1) * ring * 1.4} Z`;
              return <path key={i} d={d} fill={hue[0]} stroke={`rgba(${RGB.glow},0.9)`} strokeWidth={1.4} transform={`translate(${mx} ${my})`} opacity={p} />;
            })}
          </g>
          <circle r={100} fill="none" stroke={`rgba(${RGB.glow},${0.4 + 0.6 * set})`} strokeWidth={3} />
        </svg>
      </div>
      <Plate text="BATTLEWORLD" at={at + 1.7} y={1110} color={DD.white} size={70} />
      <Plate text="SECRET WARS (2015) · BUILT BY DOOM" at={at + 2.0} y={425} color={DD.glow} size={36} />
      {nextAt !== undefined && <Plate text="DETAILED VIDEO SOON" at={nextAt} y={1220 - 120} color={DD.glow} size={40} fill />}
      <Sfx at={at + 1.6} src={DSFX.slam} vol={0.45} />
      <Sfx at={at + 0.1} src={DSFX.riserShort} vol={0.3} />
    </>
  );
};

/** Drawn over a dark void (or a heavily dimmed clip) inside ddFull. */
export const Multiverse: React.FC<Multi & { dim?: number }> = (m) => {
  const t = useT();
  if (t < m.at - 0.05 || (m.until !== undefined && t > m.until + 0.3)) return null;
  const a = eo(seg(t, m.at, m.at + 0.4)) * (m.until !== undefined ? 1 - seg(t, m.until, m.until + 0.3) : 1);
  const M = { many: Many, boundary: Boundary, fall: Fall, scale: Scale, storm: Storm, countdown: Countdown, center: Center, choice: Choice, escape: Escape, battleworld: Battleworld }[m.mode] ?? Many;
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: m.until !== undefined ? 1 - seg(t, m.until, m.until + 0.3) : 1 }}>
      <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 42%, rgba(${RGB.glow},0.08), rgba(4,6,5,0.96) 70%)`, opacity: a * (m.dim ?? 0.94) }} />
      {/* drifting star dust behind the universes: keeps the frame alive even when a diagram has settled */}
      {new Array(90).fill(0).map((_, i) => {
        const sp = 18 + 40 * rnd(i, 14), s = 2 + 3 * rnd(i, 13);
        const yy = 300 + ((1100 * rnd(i, 12) - (t - m.at) * sp) % 1100 + 1100) % 1100;
        return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 11) + 14 * Math.sin(t * 0.6 + i), top: yy, width: s, height: s, borderRadius: "50%", background: i % 5 ? "#fff" : `rgb(${RGB.glow})`, boxShadow: `0 0 ${s * 2}px rgba(255,255,255,0.6)`, opacity: a * (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.4 + i))) }} />;
      })}
      {/* slow camera push and drift on the diagram itself (never a still frame) */}
      <AbsoluteFill style={{ transform: `translate(${10 * Math.sin((t - m.at) * 0.5)}px, ${-8 * Math.min(t - m.at, 5)}px) scale(${1 + 0.014 * Math.min(t - m.at, 8)})`, transformOrigin: "50% 42%" }}>
        <M {...m} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
