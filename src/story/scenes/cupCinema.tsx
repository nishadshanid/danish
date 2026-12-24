import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { fonts } from "../../theme";
import { useT } from "../../world25/Stage";
import type { SceneProps } from "./index";
import { has, lin, popIn, rnd } from "./ronaldo";

/* MY CUP OF CINEMA — movie-suggestion series (E01 = The Walk, id cup-the-walk; 2026-12-23).
   Series rule: the film's TITLE and POSTER stay hidden until the narrator says the name (cupReveal). Before that only
   trailer scenes (cupClip), real people / incidents (cupPhoto) and drawn animation. No mascot.
   Every scene is props-driven so the next episode only needs a new story JSON + files in public/cinema/<ep>/.
   Times inside a shot are FRACTIONS of the shot (0..1) so a re-timed take keeps the beats in place.
   Text stays in the Shorts/Reels safe zone: top ≥ 220, bottom ≤ 1440, 160 px clear on the right. */

const GOLD = "#FFC857";
const CREAM = "#FFF4DC";
const NIGHT = "#0B0E14";
const BROWN = "#5A2E12";
const RED = "#E5484D";

const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const eo = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const io = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const SHADOW = "0 4px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.85), 0 0 60px rgba(0,0,0,0.6)";

// ─── shared bits ─────────────────────────────────────────────────────────
/** small series tag, top-left, on every shot before/after the title moment */
const SeriesTag: React.FC<{ at?: number }> = ({ at = 0.2 }) => {
  const t = useT();
  const k = eo(lin(t, at, at + 0.4));
  return (
    <div style={{ position: "absolute", left: 48, top: 236, opacity: 0.92 * k, transform: `translateX(${(1 - k) * -40}px)`, display: "flex", alignItems: "center", gap: 12, padding: "9px 20px 9px 12px", borderRadius: 999, background: "rgba(11,14,20,0.62)", border: `2px solid rgba(255,200,87,0.55)` }}>
      <svg width={34} height={34} viewBox="0 0 34 34"><MiniCup /></svg>
      <span style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 24, letterSpacing: "0.14em", color: CREAM }}>MY CUP OF <span style={{ color: GOLD }}>CINEMA</span></span>
    </div>
  );
};
export const MiniCup: React.FC = () => (
  <g>
    <path d="M6 12 H24 L22 27 Q15 31 8 27 Z" fill={CREAM} />
    <path d="M24 15 Q31 15 30 20 Q29 25 23 24" fill="none" stroke={CREAM} strokeWidth={2.6} />
    <rect x={6} y={12} width={18} height={3.5} fill={GOLD} />
    <path d="M11 8 Q9 5 12 2 M17 8 Q15 5 18 2" stroke={GOLD} strokeWidth={2} fill="none" strokeLinecap="round" />
  </g>
);

type Cap = { at: number; until?: number; ml?: string; en?: string; y?: number; size?: number; hl?: string[] };
/** Malayalam line with a small English line under it */
const Caption: React.FC<{ c: Cap; dur: number }> = ({ c, dur }) => {
  const t = useT();
  const a = c.at * dur, b = (c.until ?? 1.01) * dur;
  if (t < a || t > b) return null;
  const k = eo(lin(t, a, a + 0.3)) * (1 - lin(t, b - 0.15, b));
  const y = c.y ?? 1230;
  const words = (c.ml ?? "").split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 170, top: y, textAlign: "center", opacity: k, transform: `translateY(${(1 - eo(lin(t, a, a + 0.3))) * 36}px)` }}>
      {c.ml && (
        <div style={{ fontFamily: fonts.mlDisplay, fontWeight: 800, fontSize: c.size ?? 76, lineHeight: 1.22, color: "#fff", textShadow: SHADOW }}>
          {words.map((w, i) => <span key={i} style={{ color: (c.hl ?? []).some((h) => w.includes(h)) ? GOLD : "#fff" }}>{w}{i < words.length - 1 ? " " : ""}</span>)}
        </div>
      )}
      {c.en && <div style={{ marginTop: 6, fontFamily: fonts.latin, fontWeight: 700, fontSize: 34, letterSpacing: "0.04em", color: CREAM, textShadow: SHADOW }}>{c.en}</div>}
    </div>
  );
};
const Captions: React.FC<{ props: Record<string, unknown>; dur: number }> = ({ props, dur }) => <>{arr<Cap>(props.captions).map((c, i) => <Caption key={i} c={c} dur={dur} />)}</>;

/** bottom + top scrims so text reads over any footage */
const Scrim: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,7,10,${0.5 * k}) 0%, rgba(5,7,10,0) 22%, rgba(5,7,10,0) 52%, rgba(5,7,10,${0.72 * k}) 78%, rgba(5,7,10,${0.86 * k}) 100%)` }} />
);

// ─── cupClip: full-screen trailer cuts ───────────────────────────────────
type Cut = { clip: string; at?: number; rate?: number; z0?: number; z1?: number; wobble?: number; dim?: number; from?: number };
const ClipLayer: React.FC<{ c: Cut; len: number; ep: string }> = ({ c, len, ep }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const k = Math.min(1, t / Math.max(0.5, len));
  const z = mix(c.z0 ?? 1.02, c.z1 ?? 1.1, k) + 0.05 * (1 - eo(lin(t, 0, 0.25)));
  const w = c.wobble ?? 0;
  const file = `cinema/${ep}/${c.clip}.mp4`;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z + w * 0.03}) rotate(${w * Math.sin(t * 2.4) * 2.2}deg) translate(${w * Math.sin(t * 1.7) * 14}px, ${w * Math.cos(t * 2.1) * 10}px)` }}>
        {has(file) ? <OffthreadVideo src={staticFile(file)} muted startFrom={Math.round((c.from ?? 0) * fps)} playbackRate={c.rate ?? 1} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ color: "#fff", fontSize: 50, padding: 80 }}>{file}</div>}
      </AbsoluteFill>
      {c.dim ? <AbsoluteFill style={{ background: `rgba(6,8,12,${c.dim})` }} /> : null}
    </AbsoluteFill>
  );
};
const Cuts: React.FC<{ cuts: Cut[]; dur: number; ep: string }> = ({ cuts, dur, ep }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cuts.map((c, i) => {
        const a = (c.at ?? i / cuts.length) * dur;
        const b = i < cuts.length - 1 ? (cuts[i + 1].at ?? (i + 1) / cuts.length) * dur : dur + 1;
        return (
          <Sequence key={i} from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps) + 2)} layout="none">
            <ClipLayer c={c} len={b - a} ep={ep} />
          </Sequence>
        );
      })}
    </>
  );
};
type Counter = { at: number; until?: number; len: number; to: number; unit: string; ml?: string; y?: number };
const HeightCounter: React.FC<{ c: Counter; dur: number }> = ({ c, dur }) => {
  const t = useT();
  const a = c.at * dur;
  const u = (c.until ?? 2) * dur;
  if (t < a || t > u) return null;
  const k = io(lin(t, a, a + c.len * dur));
  const inK = eo(lin(t, a, a + 0.3)) * (1 - lin(t, u - 0.15, u));
  const y = c.y ?? 520;
  return (
    <div style={{ position: "absolute", left: 60, right: 170, top: y, opacity: inK, textAlign: "center" }}>
      {/* ruler that grows with the number */}
      <div style={{ position: "absolute", left: 40, top: 40, width: 6, height: 620, background: "rgba(255,255,255,0.22)", borderRadius: 3 }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 6, height: 620 * k, background: GOLD, borderRadius: 3, boxShadow: `0 0 18px ${GOLD}` }} />
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 6, bottom: (620 * i) / 4 - 2, width: 22, height: 4, background: "rgba(255,255,255,0.5)" }} />)}
      </div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 210, lineHeight: 1, color: "#fff", textShadow: SHADOW, transform: `scale(${1 + 0.06 * Math.sin(Math.min(1, lin(t, a + c.len * dur, a + c.len * dur + 0.3)) * Math.PI)})` }}>
        {Math.round(c.to * k)}<span style={{ fontSize: 96, color: GOLD, marginLeft: 12 }}>{c.unit}</span>
      </div>
      {c.ml && <div style={{ fontFamily: fonts.mlDisplay, fontWeight: 800, fontSize: 58, color: CREAM, textShadow: SHADOW, marginTop: 4 }}>{c.ml}</div>}
    </div>
  );
};
const CupClip: React.FC<SceneProps> = ({ dur, props }) => {
  const ep = str(props.ep, "the-walk");
  const counter = props.counter as Counter | undefined;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Cuts cuts={arr<Cut>(props.cuts)} dur={dur} ep={ep} />
      <Scrim k={num(props.scrim, 1)} />
      {counter && <HeightCounter c={counter} dur={dur} />}
      <Captions props={props} dur={dur} />
      {props.tag !== false && <SeriesTag />}
    </AbsoluteFill>
  );
};

// ─── cupPhoto: real person / real incident ───────────────────────────────
type Photo = { src: string; at?: number; mode?: "cover" | "print"; pos?: string; z0?: number; z1?: number; shiftY?: number; label?: string; labelAt?: number; sub?: string; chip?: string; credit?: string; gray?: number };
type Wire = { at: number; until?: number; len: number; x1: number; y1: number; x2: number; y2: number; walkAt?: number };
const PhotoLayer: React.FC<{ p: Photo; len: number; ep: string }> = ({ p, len, ep }) => {
  const t = useT();
  const k = Math.min(1, t / Math.max(0.5, len));
  const file = `cinema/${ep}/${p.src}`;
  const z = mix(p.z0 ?? 1.04, p.z1 ?? 1.14, k);
  const filt = p.gray ? `grayscale(${p.gray}) contrast(1.08)` : undefined;
  if (p.mode === "print") {
    const s = popIn(t, 0.05, 0.5);
    return (
      <AbsoluteFill style={{ background: NIGHT, overflow: "hidden" }}>
        <AbsoluteFill style={{ filter: "blur(30px) brightness(0.4)", transform: "scale(1.25)" }}><Img src={staticFile(file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>
        <div style={{ position: "absolute", left: 50, top: 560, width: 980, transform: `rotate(${-2.5 * Math.min(1, s)}deg) scale(${(0.8 + 0.2 * s) * mix(1, 1.05, k)})`, opacity: Math.min(1, s * 1.5), background: "#F4EEE4", padding: "18px 18px 70px", boxShadow: "0 30px 70px rgba(0,0,0,0.7)" }}>
          <Img src={staticFile(file)} style={{ width: "100%", display: "block", filter: filt }} />
          {p.credit && <div style={{ position: "absolute", left: 22, bottom: 18, fontFamily: fonts.latin, fontWeight: 700, fontSize: 28, color: "#3a332b", letterSpacing: "0.04em" }}>{p.credit}</div>}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: NIGHT, overflow: "hidden" }}>
      {p.shiftY ? <AbsoluteFill style={{ filter: "blur(24px) brightness(0.8)", transform: "scale(1.3)", transformOrigin: "50% 0%" }}><Img src={staticFile(file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos ?? "50% 30%" }} /></AbsoluteFill> : null}
      <AbsoluteFill style={{ transform: `translateY(${p.shiftY ?? 0}px) scale(${z})`, transformOrigin: "50% 30%" }}>
        <Img src={staticFile(file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos ?? "50% 30%", filter: filt }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const PhotoLabel: React.FC<{ p: Photo }> = ({ p }) => {
  const t = useT();
  if (!p.label && !p.chip) return null;
  const la = p.labelAt ?? 0.35;
  const k = eo(lin(t, la, la + 0.4));
  return (
    <>
      {p.chip && (
        <div style={{ position: "absolute", left: 48, top: 320, padding: "8px 20px", borderRadius: 10, background: RED, fontFamily: fonts.latin, fontWeight: 900, fontSize: 30, letterSpacing: "0.14em", color: "#fff", opacity: eo(lin(t, 0.2, 0.5)), transform: `scale(${popIn(t, 0.2, 0.4)})`, transformOrigin: "0 50%" }}>{p.chip}</div>
      )}
      {p.label && (
        <div style={{ position: "absolute", left: 60, right: 170, top: 1180, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
          <div style={{ display: "inline-block", borderLeft: `10px solid ${GOLD}`, paddingLeft: 24 }}>
            <div style={{ fontFamily: fonts.mlDisplay, fontWeight: 800, fontSize: 84, lineHeight: 1.15, color: "#fff", textShadow: SHADOW }}>{p.label}</div>
            {p.sub && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 38, letterSpacing: "0.05em", color: GOLD, textShadow: SHADOW, marginTop: 4 }}>{p.sub}</div>}
          </div>
        </div>
      )}
      {p.credit && p.mode !== "print" && <div style={{ position: "absolute", left: 60, top: 1400, fontFamily: fonts.latin, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.6)", textShadow: SHADOW }}>{p.credit}</div>}
    </>
  );
};
/** a wire drawn between two points, then a tiny walker crosses it */
const WireDraw: React.FC<{ w: Wire; dur: number }> = ({ w, dur }) => {
  const t = useT();
  const a = w.at * dur;
  if (t < a || t > (w.until ?? 2) * dur) return null;
  const k = io(lin(t, a, a + w.len * dur));
  const L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
  const sag = 16;
  const d = `M${w.x1} ${w.y1} Q${(w.x1 + w.x2) / 2} ${(w.y1 + w.y2) / 2 + sag} ${w.x2} ${w.y2}`;
  const wa = (w.walkAt ?? w.at + w.len) * dur;
  const wk = lin(t, wa, dur + 0.5) * 0.62;
  const px = mix(w.x1, w.x2, wk), py = mix(w.y1, w.y2, wk) + sag * 2 * wk * (1 - wk) * 2;
  const sway = Math.sin(t * 5) * 5;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth={9} strokeDasharray={L * 1.05} strokeDashoffset={L * 1.05 * (1 - k)} strokeLinecap="round" />
      <path d={d} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray={L * 1.05} strokeDashoffset={L * 1.05 * (1 - k)} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />
      {[w.x1, w.x2].map((x, i) => (k > (i ? 0.97 : 0) ? <circle key={i} cx={x} cy={i ? w.y2 : w.y1} r={10} fill={GOLD} stroke="#000" strokeWidth={3} /> : null))}
      {t >= wa && (
        <g transform={`translate(${px} ${py})`} opacity={lin(t, wa, wa + 0.25)}>
          <line x1={-46} y1={-30 + sway} x2={46} y2={-30 - sway} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={-4} x2={0} y2={-36} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          <circle cx={0} cy={-46} r={9} fill="#fff" />
          <circle cx={0} cy={0} r={30} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.5 + 0.5 * Math.sin(t * 6)} />
        </g>
      )}
    </svg>
  );
};
const CupPhoto: React.FC<SceneProps> = ({ dur, props }) => {
  const { fps } = useVideoConfig();
  const ep = str(props.ep, "the-walk");
  const photos = arr<Photo>(props.photos);
  const wire = props.wire as Wire | undefined;
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      {photos.map((p, i) => {
        const a = (p.at ?? i / photos.length) * dur;
        const b = i < photos.length - 1 ? (photos[i + 1].at ?? (i + 1) / photos.length) * dur : dur + 1;
        return (
          <Sequence key={i} from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps) + 2)} layout="none">
            <PhotoLayer p={p} len={b - a} ep={ep} />
            <Scrim k={p.mode === "print" ? 0.5 : 1} />
            <PhotoLabel p={p} />
          </Sequence>
        );
      })}
      {wire && <WireDraw w={wire} dur={dur} />}
      <Captions props={props} dur={dur} />
      <SeriesTag />
    </AbsoluteFill>
  );
};

// ─── drawn kit: stage, cup, flying cinema bits, "?" poster ───────────────
const Stage: React.FC<{ glow?: number; children?: React.ReactNode }> = ({ glow = 1, children }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 58%, #2A1A12 0%, #14101A 55%, ${NIGHT} 100%)`, overflow: "hidden" }}>
      {/* soft projector beams */}
      {[-1, 1].map((s) => <div key={s} style={{ position: "absolute", left: 540 - 90, top: -200, width: 180, height: 1500, background: `linear-gradient(180deg, rgba(255,214,140,${0.16 * glow}) 0%, rgba(255,214,140,0) 100%)`, transformOrigin: "50% 0", transform: `rotate(${s * (22 + 3 * Math.sin(t * 0.7 + s))}deg)`, filter: "blur(30px)" }} />)}
      {Array.from({ length: 26 }).map((_, i) => {
        const x = rnd(i, 1) * 1080, sp = 30 + rnd(i, 2) * 50, y = (rnd(i, 3) * 1920 - t * sp + 3840) % 1920;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 5 + rnd(i, 4) * 5, height: 5 + rnd(i, 4) * 5, borderRadius: 9, background: GOLD, opacity: 0.15 + 0.3 * rnd(i, 5), filter: "blur(1px)" }} />;
      })}
      {children}
    </AbsoluteFill>
  );
};
/** the series cup: cream mug, gold band, film-strip steam. Origin = centre of the rim. */
const Cup: React.FC<{ x: number; y: number; s?: number; steam?: number; tilt?: number; splash?: number }> = ({ x, y, s = 1, steam = 1, tilt = 0, splash = 0 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
        {/* film-strip steam */}
        {steam > 0 && [-70, 0, 70].map((dx, i) => {
          const ph = t * 1.4 + i * 1.7;
          const p = `M${dx} -30 C${dx + 50 * Math.sin(ph)} -130 ${dx - 50 * Math.sin(ph + 1)} -230 ${dx + 26 * Math.sin(ph + 2)} -340`;
          return (
            <g key={i} opacity={0.75 * steam}>
              <path d={p} fill="none" stroke="rgba(255,244,220,0.5)" strokeWidth={30} strokeLinecap="round" />
              <path d={p} fill="none" stroke={NIGHT} strokeWidth={5} strokeDasharray="10 16" strokeDashoffset={-t * 40} transform="translate(-10 0)" />
              <path d={p} fill="none" stroke={NIGHT} strokeWidth={5} strokeDasharray="10 16" strokeDashoffset={-t * 40} transform="translate(10 0)" />
            </g>
          );
        })}
        <ellipse cx={0} cy={330} rx={300} ry={34} fill="rgba(0,0,0,0.45)" />
        <ellipse cx={0} cy={310} rx={270} ry={30} fill="#E9DDC4" />
        <ellipse cx={0} cy={302} rx={270} ry={30} fill={CREAM} />
        <path d="M196 60 Q330 50 318 150 Q306 240 170 232" fill="none" stroke={CREAM} strokeWidth={34} strokeLinecap="round" />
        <path d="M-210 0 L-176 270 Q0 330 176 270 L210 0 Z" fill={CREAM} />
        <path d="M-210 0 L-176 270 Q-120 292 -80 300 L-120 0 Z" fill="rgba(0,0,0,0.07)" />
        <path d="M-200 78 L-190 150 Q0 196 190 150 L200 78 Q0 122 -200 78 Z" fill={GOLD} />
        {/* film perforations on the gold band */}
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-168 + i * 40} y={104 + 16 * Math.sin((i / 8) * Math.PI)} width={18} height={24} rx={4} fill={BROWN} opacity={0.75} />)}
        <ellipse cx={0} cy={0} rx={210} ry={44} fill="#E9DDC4" />
        <ellipse cx={0} cy={4} rx={188} ry={34} fill={BROWN} />
        <ellipse cx={-40} cy={-2} rx={90} ry={12} fill="rgba(255,220,170,0.25)" />
        {splash > 0 && [-1, 1, -0.4, 0.5].map((d, i) => <circle key={i} cx={d * 150 * splash} cy={-90 * Math.sin(splash * Math.PI) - i * 12} r={11 - i * 1.5} fill={BROWN} opacity={1 - splash} />)}
      </g>
    </svg>
  );
};
export const QCard: React.FC<{ w: number; h: number; year?: string }> = ({ w, h, year }) => (
  <div style={{ width: w, height: h, borderRadius: w * 0.05, background: `linear-gradient(160deg, #20242F 0%, #10131A 100%)`, border: `${Math.max(3, w * 0.014)}px solid ${GOLD}`, boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 ${w * 0.12}px rgba(255,200,87,0.25)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative" }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 14px, transparent 14px 28px)" }} />
    <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: w * 0.62, lineHeight: 1, color: GOLD, textShadow: `0 0 ${w * 0.1}px rgba(255,200,87,0.6)` }}>?</div>
    {year && <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: w * 0.13, letterSpacing: "0.12em", color: CREAM, marginTop: w * 0.02 }}>{year}</div>}
  </div>
);
const Bit: React.FC<{ kind: number; s?: number }> = ({ kind, s = 1 }) => {
  const k = kind % 5;
  if (k === 0) return <div style={{ transform: `scale(${s})` }}><QCard w={110} h={160} /></div>;
  if (k === 1) // ticket
    return (
      <div style={{ transform: `scale(${s})`, width: 170, height: 84, borderRadius: 12, background: RED, border: "4px dashed rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 30, letterSpacing: "0.1em", color: "#fff" }}>TICKET</div>
    );
  if (k === 2) // film strip piece
    return (
      <div style={{ transform: `scale(${s})`, width: 210, height: 96, background: "#111", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 10px", boxShadow: "0 0 0 3px #333" }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 52, height: 58, borderRadius: 4, background: ["#5EC8E5", GOLD, "#F28B66"][i] }} />)}
      </div>
    );
  if (k === 3) // clapper
    return (
      <svg width={150 * s} height={130 * s} viewBox="0 0 150 130">
        <rect x={6} y={44} width={138} height={80} rx={8} fill="#1b1e26" stroke={CREAM} strokeWidth={4} />
        <g transform="rotate(-14 10 40)"><rect x={6} y={14} width={138} height={26} rx={5} fill={CREAM} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${18 + i * 34} 14 l16 0 l-12 26 l-16 0 z`} fill="#1b1e26" />)}</g>
        <rect x={20} y={64} width={110} height={8} fill={GOLD} /><rect x={20} y={86} width={70} height={8} fill="rgba(255,255,255,0.5)" />
      </svg>
    );
  return ( // popcorn
    <svg width={120 * s} height={150 * s} viewBox="0 0 120 150">
      {[[30, 36], [60, 24], [90, 36], [44, 50], [76, 50]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={20} fill="#FFE9A8" stroke="#E8C56A" strokeWidth={3} />)}
      <path d="M16 54 H104 L92 144 H28 Z" fill="#fff" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${24 + i * 30} 54 h16 l-4 90 h-12 z`} fill={RED} />)}
    </svg>
  );
};

// ─── cupIntro: "Welcome to My Cup of Cinema" ─────────────────────────────
const CupIntro: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const logoAt = num(props.logoAt, 0.3) * dur;
  const outAt = num(props.outAt, 0.86) * dur;
  const cupIn = popIn(t, 0.05, 0.55);
  const out = io(lin(t, outAt, dur));
  const cx = 540, cy = 1000;
  const N = 14;
  const k1 = eo(lin(t, logoAt, logoAt + 0.35)), k2 = popIn(t, num(props.wordAt, 0.4) * dur, 0.45);
  return (
    <Stage>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.9 * out}) translateY(${-out * 160}px)`, opacity: 1 - lin(t, dur - 0.18, dur) * 0.6 }}>
        {/* cinema bits arc out of the dark and drop into the cup */}
        {Array.from({ length: N }).map((_, i) => {
          const start = 0.12 + (i / N) * Math.max(0.6, outAt - 0.5);
          const k = lin(t, start, start + 0.7);
          if (k <= 0 || k >= 1) return null;
          const side = i % 2 ? 1 : -1;
          const x0 = cx + side * (380 + rnd(i, 7) * 240), y0 = 300 + rnd(i, 8) * 260;
          const e = k * k;
          const x = mix(x0, cx + side * rnd(i, 9) * 110, eo(k)), y = mix(y0, cy - 10, e) - Math.sin(k * Math.PI) * 220;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${side * (40 - 300 * k) + rnd(i, 3) * 60}deg) scale(${mix(1.25, 0.35, e)})`, opacity: Math.min(1, k * 5) * (1 - lin(k, 0.86, 1)) }}>
              <Bit kind={i} />
            </div>
          );
        })}
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - Math.min(1, cupIn)) * 500}px)` }}>
          <Cup x={cx} y={cy} s={1.25 * (0.9 + 0.1 * cupIn) * (1 + 0.025 * Math.sin(t * 9) * (t < outAt ? 1 : 0))} steam={lin(t, 0.5, 1.1)} />
        </div>
        {/* lockup */}
        <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 74, letterSpacing: "0.2em", color: CREAM, opacity: k1, transform: `translateY(${(1 - k1) * -40}px)`, textShadow: SHADOW }}>MY CUP OF</div>
          <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 196, lineHeight: 1.02, letterSpacing: "0.03em", color: GOLD, transform: `scale(${k2})`, opacity: Math.min(1, k2 * 2), textShadow: `0 8px 0 ${BROWN}, 0 0 70px rgba(255,200,87,0.55)` }}>CINEMA</div>
          <div style={{ fontFamily: fonts.mlDisplay, fontWeight: 700, fontSize: 46, color: CREAM, opacity: eo(lin(t, logoAt + 0.6, logoAt + 0.95)), marginTop: 6, textShadow: SHADOW }}>{str(props.sub, "ഒരു കപ്പ് · ഒരു സിനിമ")}</div>
        </div>
      </AbsoluteFill>
    </Stage>
  );
};

// ─── cupMystery: a film exists, name still hidden ────────────────────────
const CupMystery: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const s = popIn(t, 0.1, 0.5);
  const yr = popIn(t, num(props.yearAt, 0.45) * dur, 0.4);
  return (
    <Stage>
      <div style={{ position: "absolute", left: 540, top: 800, transform: `translate(-50%,-50%) rotate(${-4 + 4 * Math.min(1, s) + Math.sin(t * 1.6) * 1.5}deg) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.6) }}>
        <QCard w={560} h={820} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1150, transform: `translate(-50%,-50%) rotate(${6 - 4 * Math.min(1, yr)}deg) scale(${yr})`, padding: "6px 44px", borderRadius: 18, background: CREAM, border: `8px solid ${NIGHT}`, fontFamily: fonts.latin, fontWeight: 900, fontSize: 130, color: NIGHT, boxShadow: "0 18px 40px rgba(0,0,0,0.6)" }}>{str(props.year, "2015")}</div>
      <Captions props={props} dur={dur} />
      <SeriesTag />
    </Stage>
  );
};

// ─── cupVerdict: three ticks over dimmed footage ─────────────────────────
type Point = { at: number; en: string; ml?: string };
const CupVerdict: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const ep = str(props.ep, "the-walk");
  const pts = arr<Point>(props.points);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Cuts cuts={arr<Cut>(props.cuts)} dur={dur} ep={ep} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,8,12,0.55), rgba(6,8,12,0.8))" }} />
      {pts.map((p, i) => {
        const a = p.at * dur;
        const k = popIn(t, a, 0.4), e = eo(lin(t, a, a + 0.35));
        if (t < a) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 70, right: 170, top: 560 + i * 250, display: "flex", alignItems: "center", gap: 30, opacity: Math.min(1, e * 1.5), transform: `translateX(${(1 - e) * -90}px)` }}>
            <div style={{ flex: "0 0 auto", width: 120, height: 120, borderRadius: 60, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, boxShadow: `0 0 40px rgba(255,200,87,0.6)` }}>
              <svg width={70} height={70} viewBox="0 0 70 70"><path d="M12 37 L29 53 L58 18" fill="none" stroke={NIGHT} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - lin(t, a + 0.1, a + 0.4))} /></svg>
            </div>
            <div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 66, lineHeight: 1.08, color: "#fff", textShadow: SHADOW }}>{p.en}</div>
              {p.ml && <div style={{ fontFamily: fonts.mlDisplay, fontWeight: 700, fontSize: 44, color: GOLD, textShadow: SHADOW }}>{p.ml}</div>}
            </div>
          </div>
        );
      })}
      <SeriesTag />
    </AbsoluteFill>
  );
};

// ─── cupReveal: the "?" card turns into the real poster ──────────────────
const PosterImg: React.FC<{ ep: string; w: number; h: number }> = ({ ep, w, h }) => (
  <div style={{ width: w, height: h, borderRadius: w * 0.035, overflow: "hidden", border: `${Math.max(3, w * 0.012)}px solid ${CREAM}`, boxShadow: `0 30px 80px rgba(0,0,0,0.75), 0 0 ${w * 0.18}px rgba(255,200,87,0.35)`, background: "#111" }}>
    <Img src={staticFile(`cinema/${ep}/poster.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);
const CupReveal: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const ep = str(props.ep, "the-walk");
  const flipAt = num(props.flipAt, 0.5) * dur;
  const f = io(lin(t, flipAt - 0.18, flipAt + 0.22)); // 0 = "?" side, 1 = poster side
  const ang = f * 180;
  const front = ang > 90;
  const shake = t < flipAt - 0.18 ? Math.sin(t * 30) * 3 * lin(t, flipAt - 0.9, flipAt - 0.18) : 0;
  const land = popIn(t, flipAt + 0.1, 0.45);
  const W = 700, H = 1050;
  const tk = eo(lin(t, flipAt + 0.25, flipAt + 0.6));
  return (
    <Stage glow={1 + 1.2 * f}>
      {/* rays behind the poster once it turns */}
      <div style={{ position: "absolute", left: 540 - 900, top: 800 - 900, width: 1800, height: 1800, opacity: 0.5 * f, background: `repeating-conic-gradient(from ${t * 14}deg, rgba(255,200,87,0.22) 0 8deg, transparent 8deg 20deg)`, maskImage: "radial-gradient(circle, #000 20%, transparent 68%)", WebkitMaskImage: "radial-gradient(circle, #000 20%, transparent 68%)" }} />
      <div style={{ position: "absolute", left: 540, top: 850, transform: `translate(-50%,-50%) translateX(${shake}px) perspective(1600px) rotateY(${front ? ang - 180 : ang}deg) scale(${(front ? 0.92 + 0.08 * land : 0.74 + 0.06 * Math.sin(t * 2)) * (1 + 0.03 * Math.min(1, lin(t, flipAt + 0.5, dur)))})` }}>
        {front ? <PosterImg ep={ep} w={W} h={H} /> : <QCard w={W * 0.8} h={H * 0.8} year={str(props.year)} />}
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: 0.5 * Math.max(0, 1 - Math.abs(t - flipAt - 0.02) / 0.14) }} />
      {/* title line under the poster */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1392, textAlign: "center", opacity: tk, transform: `translateY(${(1 - tk) * 30}px)` }}>
        <span style={{ display: "inline-block", padding: "6px 30px", borderRadius: 14, background: GOLD, fontFamily: fonts.latin, fontWeight: 900, fontSize: 50, letterSpacing: "0.06em", color: NIGHT }}>{str(props.title)} <span style={{ opacity: 0.7 }}>· {str(props.year)}</span></span>
      </div>
      {t < flipAt - 0.1 && <Captions props={props} dur={dur} />}
      <SeriesTag />
    </Stage>
  );
};

// ─── cupComment: seen it? comment / not seen? watch ──────────────────────
const Bubble: React.FC<{ x: number; y: number; w: number; at: number; side: number; lines: number }> = ({ x, y, w, at, side, lines }) => {
  const t = useT();
  const k = popIn(t, at, 0.4);
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y - (t - at) * 14, width: w, transform: `scale(${k})`, transformOrigin: side > 0 ? "100% 100%" : "0 100%", background: "#fff", borderRadius: 28, padding: "20px 24px", boxShadow: "0 14px 30px rgba(0,0,0,0.45)", display: "flex", gap: 16, alignItems: "center" }}>
      <div style={{ flex: "0 0 auto", width: 54, height: 54, borderRadius: 27, background: [GOLD, "#5EC8E5", "#F28B66", "#9AD67A"][Math.round(x + y) % 4] }} />
      <div style={{ flex: 1 }}>{Array.from({ length: lines }).map((_, i) => <div key={i} style={{ height: 14, borderRadius: 7, background: i ? "#d9d4cc" : "#8f8a82", width: `${i === lines - 1 && lines > 1 ? 60 : 100}%`, marginTop: i ? 10 : 0 }} />)}</div>
    </div>
  );
};
const CupComment: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const ep = str(props.ep, "the-walk");
  const s = popIn(t, 0.0, 0.4);
  const stampAt = num(props.stampAt, 0.62) * dur;
  const st = popIn(t, stampAt, 0.3);
  return (
    <Stage>
      <div style={{ position: "absolute", left: 300, top: 700, transform: `translate(-50%,-50%) rotate(${-5 + Math.sin(t * 1.3) * 1.2}deg) scale(${0.92 + 0.08 * s})` }}>
        <PosterImg ep={ep} w={430} h={645} />
      </div>
      <Bubble x={560} y={470} w={330} at={0.12 * dur} side={1} lines={2} />
      <Bubble x={600} y={660} w={280} at={0.22 * dur} side={1} lines={1} />
      <Bubble x={540} y={820} w={350} at={0.32 * dur} side={1} lines={2} />
      {t >= stampAt && (
        <div style={{ position: "absolute", left: 300, top: 930, transform: `translate(-50%,-50%) rotate(-9deg) scale(${2.2 - 1.2 * Math.min(1, st)})`, opacity: Math.min(1, st * 2), border: `8px solid ${RED}`, borderRadius: 16, padding: "6px 26px", fontFamily: fonts.latin, fontWeight: 900, fontSize: 62, letterSpacing: "0.06em", color: RED, background: "rgba(11,14,20,0.82)" }}>MUST WATCH</div>
      )}
      <Captions props={props} dur={dur} />
      <SeriesTag />
    </Stage>
  );
};

// ─── cupOutro: poster back into the cup, next "?" pops, end card ─────────
const CupOutro: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const ep = str(props.ep, "the-walk");
  const drop = io(lin(t, 0.15, 0.85));
  const nextAt = num(props.nextAt, 0.22) * dur;
  const nk = popIn(t, nextAt, 0.5);
  const cx = 540, cy = 720;
  const logoK = eo(lin(t, num(props.logoAt, 0.5) * dur, num(props.logoAt, 0.5) * dur + 0.4));
  return (
    <Stage>
      {/* poster sinks into the cup */}
      {drop < 1 && (
        <div style={{ position: "absolute", left: cx, top: mix(470, cy + 20, drop), transform: `translate(-50%,-50%) rotate(${mix(-5, 12, drop)}deg) scale(${mix(0.78, 0.12, drop)})`, opacity: 1 - lin(drop, 0.85, 1) }}>
          <PosterImg ep={ep} w={430} h={645} />
        </div>
      )}
      <Cup x={cx} y={cy} s={0.95} steam={t < nextAt ? 1 : 0} splash={lin(t, 0.8, 1.3)} />
      {/* next mystery card rises out */}
      {t >= nextAt && (
        <div style={{ position: "absolute", left: cx, top: mix(cy, 500, Math.min(1, nk)), transform: `translate(-50%,-50%) rotate(${Math.sin(t * 1.8) * 3}deg) scale(${0.3 + 0.7 * Math.min(1, nk)})` }}>
          <QCard w={250} h={366} />
          <div style={{ position: "absolute", left: -220, right: -220, top: -78, textAlign: "center", fontFamily: fonts.latin, fontWeight: 900, fontSize: 46, letterSpacing: "0.16em", color: CREAM, textShadow: SHADOW }}>NEXT SUGGESTION</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1100, textAlign: "center", opacity: logoK, transform: `translateY(${(1 - logoK) * 30}px)` }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 900, fontSize: 60, letterSpacing: "0.04em", color: "#fff", textShadow: SHADOW }}>Danish <span style={{ color: GOLD }}>of all Trades</span></div>
      </div>
      <Captions props={props} dur={dur} />
    </Stage>
  );
};

export const CUP_SCENES = {
  cupClip: CupClip,
  cupPhoto: CupPhoto,
  cupIntro: CupIntro,
  cupMystery: CupMystery,
  cupVerdict: CupVerdict,
  cupReveal: CupReveal,
  cupComment: CupComment,
  cupOutro: CupOutro,
};
