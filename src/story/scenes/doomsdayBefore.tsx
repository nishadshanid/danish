import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { DoomBg, DoomCap, eo, expo, Flash, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT, toneHex, toneRgb, type Tone } from "../../series/doomsday/tokens";
import type { SceneProps } from "./index";

/* "Everything before Doomsday" (dd-before-doomsday): landscape boards that the wide recap kit does not have.
   rwDoors    the "start here" card: one door per kind of viewer, each lights on its spoken line
   rwPart     part title card with "previously" chips
   rwTimeline drawn multiverse board: sacred line → branches → incursion → battleworld
   rwTeams    roll call: one team, each member lands on their name with a status chip
   Same conventions as doomsdayWide.tsx: strip owns the top 140 px, one caption lower third at y ≈ 900. */

const CX = 960;
const CAP_Y = 900;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown, d: T[] = []) => (Array.isArray(v) ? (v as T[]) : d);
const tone = (v: unknown): Tone => (v === "alert" || v === "steel" ? v : "green");
const Cap: React.FC<Omit<React.ComponentProps<typeof DoomCap>, "y"> & { y?: number }> = ({ y = CAP_Y, ...p }) => <DoomCap x={CX} w={1500} size={44} y={y} {...p} />;
const steel: React.CSSProperties = { backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const times = (bt: number[], n: number, dur: number, first = 0.4) => new Array(n).fill(0).map((_, i) => (bt.length === n ? bt[i] : first + (i * (dur - first - 0.8)) / Math.max(1, n)));

// ─── start here: four doors ──────────────────────────────────────────────
type Door = { who: string; sub?: string; go: string; time?: string };
const RwDoors: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const doors = arr<Door>(props.doors);
  const at = times(arr<number>(props.beatTimes), doors.length, dur);
  let cur = -1;
  at.forEach((a, i) => {
    if (t >= a) cur = i;
  });
  const W = 400, H = 520, G = 36, x0 = CX - (doors.length * W + (doors.length - 1) * G) / 2;
  return (
    <AbsoluteFill>
      <DoomBg seed={81} />
      <Tag text={str(props.tag, "START HERE")} x={CX} y={205} at={0.1} size={44} fill />
      {doors.map((d, i) => {
        const p = expo(seg(t, 0.15 + i * 0.1, 0.65 + i * 0.1));
        const on = i === cur, seen = t >= at[i];
        const k = seen ? expo(seg(t, at[i], at[i] + 0.45)) : 0; // the door opens on its line
        const hex = on ? DD.glow : seen ? DD.green : `rgba(${RGB.steel},0.4)`;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + i * (W + G), top: 270, width: W, height: H, opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${on ? 1.04 : 1})`, border: `3px solid ${hex}`, background: "rgba(4,6,5,0.86)", boxShadow: on ? `0 0 46px rgba(${RGB.glow},0.5)` : undefined, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(${RGB.green},${0.32 * k}), rgba(${RGB.green},0) 70%)` }} />
            <div style={{ position: "absolute", left: 0, top: 0, padding: "6px 16px 0", background: seen ? DD.glow : `rgba(${RGB.steel},0.25)`, color: seen ? DD.void : DD.steel, fontFamily: ddFonts.display, fontSize: 44, lineHeight: 1.1 }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ position: "absolute", left: 28, right: 28, top: 96, fontFamily: ddFonts.display, fontSize: 60, lineHeight: 1, letterSpacing: "0.04em", ...steel }}>{d.who}</div>
            {d.sub && <div style={{ position: "absolute", left: 28, right: 28, top: 232, fontFamily: ddFonts.latin, fontWeight: 600, fontSize: 27, lineHeight: 1.25, color: DD.steel }}>{d.sub}</div>}
            <div style={{ position: "absolute", left: 28, right: 28, bottom: 30, opacity: k, transform: `translateY(${(1 - k) * 18}px)` }}>
              <div style={{ width: 70, height: 4, background: DD.glow, boxShadow: `0 0 12px ${DD.glow}`, marginBottom: 14 }} />
              <div style={{ fontFamily: ddFonts.display, fontSize: 38, lineHeight: 1.08, letterSpacing: "0.08em", color: DD.white }}>{d.go}</div>
              {d.time && <div style={{ marginTop: 8, fontFamily: ddFonts.display, fontSize: 64, lineHeight: 1, letterSpacing: "0.06em", color: DD.glow, textShadow: `0 0 22px rgba(${RGB.glow},0.6)` }}>{d.time}</div>}
            </div>
          </div>
        );
      })}
      {at.map((a, i) => <Sfx key={i} at={a} src={[DSFX.lock, DSFX.tickC, DSFX.click, DSFX.tickA][i % 4]} vol={0.4} />)}
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 0.6)} y={930} size={40} />}
    </AbsoluteFill>
  );
};

// ─── part card ───────────────────────────────────────────────────────────
const RwPart: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const n = num(props.n, 1), total = num(props.total, 4);
  const tn = tone(props.tone);
  const prev = arr<string>(props.prev);
  const at = times(arr<number>(props.beatTimes), prev.length, dur, 1.3);
  const media = str(props.media, "");
  const fade = Math.min(eo(seg(t, 0, 0.5)), props.out === true ? 1 - seg(t, dur - 0.6, dur - 0.05) : 1); // parts start (and may end) on black, so the joins are plain cuts
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fade }}>
        <DoomBg seed={84 + n} mood="storm" tone={tn === "alert" ? "alert" : "green"} />
        {media && (
          <AbsoluteFill style={{ opacity: 0.2, filter: "grayscale(0.6) blur(3px)", transform: `scale(${1.04 + 0.03 * (t / Math.max(1, dur))})` }}>
            <Img src={staticFile(`doomsday/${media}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{ background: "radial-gradient(70% 70% at 50% 45%, rgba(4,6,5,0.2), rgba(4,6,5,0.94))" }} />
        <AbsoluteFill style={{ transform: `translate(${shake(t, 0.5, 14)}px, ${shake(t, 0.52, 9)}px)` }}>
          <Tag text={`PART ${n} OF ${total}`} x={CX} y={250} at={0.2} size={42} tone={tn} />
          <SteelTitle text={str(props.title, "")} x={CX} y={310} size={num(props.size, 170)} at={0.5} tracking={0.05} tone={tn} />
          {str(props.years, "") && <SteelTitle text={str(props.years, "")} x={CX} y={520} size={84} at={0.9} slam={false} tracking={0.14} tone={tn} color={toneHex(tn)} />}
          <Shock at={0.5} x={CX} y={400} r={1200} tone={tn} />
          {prev.length > 0 && <Tag text={str(props.prevTag, "SO FAR")} x={CX} y={668} at={Math.max(0, at[0] - 0.3)} size={30} tone="steel" />}
          <div style={{ position: "absolute", left: 160, width: 1600, top: 712, display: "flex", justifyContent: "center", gap: 18, flexWrap: "wrap" }}>
            {prev.map((s, i) => {
              const q = eo(seg(t, at[i], at[i] + 0.35));
              return (
                <span key={i} style={{ opacity: q, transform: `translateY(${(1 - q) * 16}px)`, fontFamily: ddFonts.display, fontSize: 38, letterSpacing: "0.1em", color: DD.white, padding: "9px 20px 3px", border: `2px solid rgba(${RGB.steel},0.5)`, background: "rgba(4,6,5,0.85)", whiteSpace: "nowrap" }}>{s}</span>
              );
            })}
          </div>
        </AbsoluteFill>
        {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 1.2)} tone={tn} y={930} size={40} />}
        <Flash at={0.5} k={0.35} tone={tn} />
      </AbsoluteFill>
      <Sfx at={0.45} src={DSFX.stingA} vol={0.45} />
      {at.map((a, i) => <Sfx key={i} at={a} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.26} />)}
    </AbsoluteFill>
  );
};

// ─── drawn multiverse board ──────────────────────────────────────────────
/** props.mode: "sacred" (one line, TVA prunes a branch) · "branch" (the line splits into many) ·
    "incursion" (two worlds meet) · "battleworld" (worlds fall into one patchwork). `at` = when the event happens. */
const RwTimeline: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mode = str(props.mode, "branch");
  const at = num(props.at, Math.min(1.6, dur * 0.4));
  const labels = arr<string>(props.labels);
  const draw = eo(seg(t, 0.2, 1.2));
  const ev = eo(seg(t, at, at + 1.4));
  const Y = 570;
  const branches = new Array(mode === "sacred" ? 1 : 9).fill(0).map((_, i) => {
    const s = i % 2 === 0 ? -1 : 1, k = Math.floor(i / 2) + 1;
    const x = 420 + i * 120, len = mode === "sacred" ? 300 : 260 + ((i * 53) % 180), rise = s * (40 + k * 30);
    return { x, d: `M ${x} ${Y} C ${x + len * 0.35} ${Y}, ${x + len * 0.55} ${Y + rise}, ${x + len} ${Y + rise}`, delay: mode === "sacred" ? 0 : i * 0.09, len: len * 1.25 };
  });
  const sacredCut = mode === "sacred" ? eo(seg(t, at + 0.9, at + 1.3)) : 0;
  const worlds = mode === "battleworld" ? 7 : 2;
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 88)} tone={mode === "incursion" || mode === "battleworld" ? "alert" : "green"} mood={mode === "sacred" ? "calm" : "storm"} />
      {str(props.tag, "") && <Tag text={str(props.tag, "")} x={CX} y={188} at={0.15} size={32} fill tone={mode === "incursion" ? "alert" : "green"} />}
      <AbsoluteFill style={{ transform: `translate(${shake(t, mode === "sacred" ? at + 0.9 : at, 12)}px, 0) scale(${1 + 0.025 * Math.min(1, t / Math.max(1, dur))})` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {(mode === "sacred" || mode === "branch") && (
            <>
              <line x1={160} y1={Y} x2={160 + 1600 * draw} y2={Y} stroke={DD.glow} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${DD.glow})` }} />
              {branches.map((b, i) => {
                const k = eo(seg(t, at + b.delay, at + b.delay + 0.8));
                if (k <= 0) return null;
                return <path key={i} d={b.d} fill="none" stroke={mode === "sacred" ? DD.alertGlow : DD.white} strokeWidth={mode === "sacred" ? 5 : 3.5} strokeLinecap="round" strokeDasharray={b.len} strokeDashoffset={b.len * (1 - k)} opacity={(mode === "sacred" ? 1 - sacredCut : 0.85) * (0.75 + 0.25 * Math.sin(t * 5 + i))} style={{ filter: `drop-shadow(0 0 10px ${mode === "sacred" ? DD.alertGlow : DD.glow})` }} />;
              })}
              {mode === "sacred" && sacredCut > 0 && sacredCut < 1 && <circle cx={branches[0].x} cy={Y} r={18 + 90 * sacredCut} fill="none" stroke={DD.white} strokeWidth={5 * (1 - sacredCut)} />}
            </>
          )}
          {(mode === "incursion" || mode === "battleworld") &&
            new Array(worlds).fill(0).map((_, i) => {
              const a0 = (i / worlds) * Math.PI * 2 + 0.4, R0 = mode === "incursion" ? 430 : 520;
              const R = lerp(R0, mode === "incursion" ? 105 : 70 + (i % 3) * 28, ev);
              const x = CX + Math.cos(a0 + (mode === "battleworld" ? ev * 1.2 : 0)) * R * (mode === "incursion" ? (i === 0 ? -1 : 1) / Math.cos(a0) : 1);
              const y = mode === "incursion" ? Y : Y + Math.sin(a0 + ev * 1.2) * R * 0.62;
              const r = mode === "incursion" ? 150 : 90;
              const hot = mode === "incursion" ? ev : ev * 0.8;
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r={r} fill={`rgba(${i % 2 ? RGB.alert : RGB.green},0.22)`} stroke={i % 2 ? DD.alertGlow : DD.glow} strokeWidth={4} style={{ filter: `drop-shadow(0 0 ${14 + 30 * hot}px ${i % 2 ? DD.alertGlow : DD.glow})` }} />
                  <ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="none" stroke={`rgba(${RGB.steel},0.45)`} strokeWidth={2} transform={`rotate(${t * 14 + i * 40} ${x} ${y})`} />
                  <ellipse cx={x} cy={y} rx={r * 0.55} ry={r} fill="none" stroke={`rgba(${RGB.steel},0.3)`} strokeWidth={2} />
                </g>
              );
            })}
          {mode === "incursion" && ev > 0.75 && <circle cx={CX} cy={Y} r={30 + 500 * seg(ev, 0.75, 1)} fill="none" stroke="#fff" strokeWidth={10 * (1 - seg(ev, 0.75, 1))} />}
        </svg>
        {labels.map((l, i) => {
          const q = eo(seg(t, 0.5 + i * 0.3, 0.9 + i * 0.3));
          const pos = mode === "incursion" ? [{ x: 430, y: 770 }, { x: 1490, y: 770 }][i] : mode === "battleworld" ? { x: CX, y: 790 } : [{ x: 300, y: Y + 46 }, { x: 1500, y: 260 }, { x: 1500, y: 760 }][i];
          if (!pos) return null;
          return <div key={i} style={{ position: "absolute", left: pos.x - 300, width: 600, top: pos.y, textAlign: "center", opacity: q, fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.14em", color: DD.white, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>{l}</div>;
        })}
        {str(props.word, "") && <SteelTitle text={str(props.word, "")} x={CX} y={225} size={num(props.wordSize, 120)} at={at + (mode === "sacred" ? 1.0 : 0.9)} tone={mode === "sacred" || mode === "branch" ? "green" : "alert"} />}
      </AbsoluteFill>
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 0.6)} tone={mode === "incursion" || mode === "battleworld" ? "alert" : "green"} />}
      {(mode === "incursion" || mode === "sacred") && <Flash at={mode === "sacred" ? at + 0.9 : at + 1.05} k={0.4} tone={mode === "sacred" ? "green" : "alert"} />}
      <Sfx at={0.2} src={DSFX.whooshC} vol={0.25} />
      <Sfx at={mode === "sacred" ? at + 0.88 : at} src={mode === "branch" ? DSFX.glitch : mode === "sacred" ? DSFX.slashA : DSFX.riserShort} vol={0.35} />
      {mode === "incursion" && <Sfx at={at + 1.03} src={DSFX.stingB} vol={0.5} />}
    </AbsoluteFill>
  );
};

// ─── roll call ───────────────────────────────────────────────────────────
type Member = { name: string; role?: string; now?: string; status?: string; img?: string; pos?: string };
const STATUS: Record<string, Tone> = { ACTIVE: "green", ALIVE: "green", BACK: "green", MISSING: "alert", TAKEN: "alert", DEAD: "alert", UNKNOWN: "steel", "NOT CONFIRMED": "steel", MAYBE: "steel", UNLIKELY: "steel" };
/** props: team (title), universe (tag), members[] ({name, role, now, status, img: public path}), beatTimes, tone. */
const RwTeams: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const mem = arr<Member>(props.members);
  const n = mem.length;
  const at = times(arr<number>(props.beatTimes), n, dur, 1.0);
  let cur = -1;
  at.forEach((a, i) => {
    if (t >= a) cur = i;
  });
  const tn = tone(props.tone);
  const cols = n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / Math.max(1, cols));
  const W = rows > 1 ? Math.min(560, Math.floor(1700 / Math.max(1, cols)) - 30) : Math.min(430, Math.floor(1700 / Math.max(1, cols)) - 30), G = 30;
  const H = rows > 1 ? 268 : 500, top = rows > 1 ? 312 : 330, D = rows > 1 ? 168 : 190;
  return (
    <AbsoluteFill>
      <DoomBg seed={num(props.seed, 91)} tone={tn === "alert" ? "alert" : "green"} />
      <div style={{ position: "absolute", left: 110, top: 168, display: "flex", alignItems: "flex-end", gap: 26 }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 104, lineHeight: 0.9, letterSpacing: "0.04em", ...steel, opacity: eo(seg(t, 0.1, 0.5)), transform: `translateX(${(1 - expo(seg(t, 0.1, 0.6))) * -50}px)` }}>{str(props.team, "")}</div>
        {str(props.universe, "") && <div style={{ marginBottom: 14, opacity: eo(seg(t, 0.4, 0.8)), fontFamily: ddFonts.display, fontSize: 34, letterSpacing: "0.16em", color: toneHex(tn), border: `2px solid ${toneHex(tn)}`, padding: "6px 16px 1px", background: "rgba(4,6,5,0.8)" }}>{str(props.universe, "")}</div>}
      </div>
      <div style={{ position: "absolute", left: 110, top: 280, width: 1700 * eo(seg(t, 0.2, 0.9)), height: 3, background: `linear-gradient(90deg, ${toneHex(tn)}, rgba(${toneRgb(tn)},0))` }} />
      {mem.map((m, i) => {
        if (t < at[i]) return null;
        const p = expo(seg(t, at[i], at[i] + 0.45));
        const c = i % cols, r = Math.floor(i / cols);
        const inRow = r === rows - 1 ? n - r * cols : cols;
        const x = CX - (inRow * W + (inRow - 1) * G) / 2 + c * (W + G), y = top + r * (H + 26);
        const on = i === cur;
        const st = (m.status ?? "").toUpperCase(), stTone = STATUS[st] ?? "steel";
        const sq = eo(seg(t, at[i] + 0.35, at[i] + 0.65));
        const ini = m.name.split(/[\s,]+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: W, height: H, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 34}px) scale(${on ? 1.03 : 1})`, border: `2px solid ${on ? DD.glow : `rgba(${RGB.steel},0.38)`}`, background: "rgba(4,6,5,0.86)", boxShadow: on ? `0 0 38px rgba(${RGB.glow},0.45)` : undefined, display: rows > 1 ? "flex" : "block", alignItems: "center", gap: 18, padding: rows > 1 ? "0 20px" : "26px 22px 0", boxSizing: "border-box", textAlign: rows > 1 ? "left" : "center" }}>
            <div style={{ width: D, height: D, flex: "none", margin: rows > 1 ? 0 : "0 auto 18px", borderRadius: "50%", overflow: "hidden", border: `4px solid ${toneHex(stTone === "steel" ? tn : stTone)}`, background: `radial-gradient(circle at 50% 35%, rgba(${RGB.green},0.5), ${DD.void})`, display: "flex", alignItems: "center", justifyContent: "center", filter: st === "DEAD" ? "grayscale(1)" : st === "UNLIKELY" ? "grayscale(0.7) brightness(0.75)" : undefined }}>
              {m.img ? <Img src={staticFile(m.img)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: m.pos ?? "50% 18%" }} /> : <span style={{ fontFamily: ddFonts.display, fontSize: D * 0.46, color: DD.steel, paddingTop: D * 0.05 }}>{ini}</span>}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: m.name.length > 14 ? 42 : 54, lineHeight: 1, letterSpacing: "0.04em", ...steel }}>{m.name}</div>
              {m.role && <div style={{ marginTop: 4, fontFamily: ddFonts.display, fontSize: 28, letterSpacing: "0.14em", color: toneHex(tn) }}>{m.role}</div>}
              {m.now && <div style={{ marginTop: 8, fontFamily: ddFonts.latin, fontWeight: 600, fontSize: rows > 1 ? 25 : 26, lineHeight: 1.22, color: DD.white, opacity: sq }}>{m.now}</div>}
              {st && <div style={{ marginTop: 10, opacity: sq, transform: `scale(${1.25 - 0.25 * sq})`, transformOrigin: rows > 1 ? "0 50%" : "50% 50%" }}><span style={{ display: "inline-block", fontFamily: ddFonts.display, fontSize: 28, letterSpacing: "0.16em", padding: "5px 14px 0", color: st === "MAYBE" ? DD.glow : st === "UNLIKELY" ? DD.steel : stTone === "green" ? DD.void : DD.white, background: st === "MAYBE" ? `rgba(${RGB.green},0.22)` : st === "UNLIKELY" ? "rgba(174,183,178,0.08)" : stTone === "green" ? DD.glow : stTone === "alert" ? DD.alert : "rgba(174,183,178,0.25)", border: st === "MAYBE" ? `2px solid ${DD.glow}` : st === "UNLIKELY" ? `2px dashed ${DD.steelDim}` : stTone === "steel" ? `2px solid ${DD.steel}` : undefined }}>{st}</span></div>}
            </div>
          </div>
        );
      })}
      {at.map((a, i) => (
        <React.Fragment key={i}>
          <Sfx at={a} src={[DSFX.whooshA, DSFX.whooshC, DSFX.whooshD][i % 3]} vol={0.2} />
          <Sfx at={a + 0.35} src={[DSFX.tickC, DSFX.click, DSFX.tickA, DSFX.lock][i % 4]} vol={0.3} />
        </React.Fragment>
      ))}
      {str(props.en, "") && <Cap en={str(props.en, "")} hl={arr<string>(props.hl)} at={num(props.capAt, 0.7)} tone={tn} y={940} size={40} />}
    </AbsoluteFill>
  );
};

export const DOOMSDAY_BEFORE_SCENES = {
  rwDoors: RwDoors,
  rwPart: RwPart,
  rwTimeline: RwTimeline,
  rwTeams: RwTeams,
};
