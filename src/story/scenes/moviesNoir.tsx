import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { eo, io, lin, NZ, rnd } from "../../series/movies/kit";
import { useT } from "../../world25/Stage";

/* Black-and-gold ("noir") fx for msMix, first used by ms-1917-making ("How 1917 was shot").
   Built after the Doomsday series: bordered frames for every clip and photo, Bebas titles, numbered chapters.
   Each fx gets { f, dur }; all times are seconds from the shot start. Text stays inside y 220–1440, x ≤ 920. */

export type Fx = { kind: string; at?: number; until?: number; [k: string]: unknown };
type P = { f: Fx; dur: number };
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const n = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const s = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const NEVER = 1e6;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const pop = (t: number, at: number, d = 0.34) => {
  const k = lin(t, at, at + d);
  if (k <= 0) return 0;
  const c1 = 2.2, c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};
const win = (t: number, f: Fx, dur: number) => {
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  return { at, until, on: t >= at && t <= until, out: 1 - lin(t, until - 0.2, until) };
};
const D = NZ.display;
const SH = "0 3px 0 rgba(0,0,0,0.6), 0 0 26px rgba(0,0,0,0.9)";
const grad = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });
const Rich: React.FC<{ text: string }> = ({ text }) => <>{text.split("*").map((p, i) => (i % 2 ? <span key={i} style={{ color: NZ.gold }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}</>;

// ─── frame: every clip and photo sits in one ───
const Frame: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const x = n(f.x, 500), y = n(f.y, 760), w = n(f.w, 760), h = n(f.h, 560), enter = s(f.enter, "iris");
  const p = eo(lin(t, at, at + 0.55)), pb = eo(lin(t, at + 0.25, at + 0.7));
  const dx = enter === "left" ? -(1 - p) * 220 : enter === "right" ? (1 - p) * 220 : 0;
  const dy = (enter === "up" ? (1 - p) * 180 : enter === "drop" ? -(1 - p) * 260 : 0) + Math.sin(t * 0.9 + x * 0.013) * 4;
  const iris = enter === "iris" ? (1 - p) * 50 : 0;
  const m = 10, bl = Math.max(26, Math.min(w, h) * 0.09), off = 12 + (1 - pb) * 30;
  const corner = (sx: number, sy: number) => (
    <div style={{ position: "absolute", left: sx < 0 ? -off : undefined, right: sx > 0 ? -off : undefined, top: sy < 0 ? -off : undefined, bottom: sy > 0 ? -off : undefined, width: bl, height: bl, opacity: pb, borderLeft: sx < 0 ? `4px solid ${NZ.gold}` : undefined, borderRight: sx > 0 ? `4px solid ${NZ.gold}` : undefined, borderTop: sy < 0 ? `4px solid ${NZ.gold}` : undefined, borderBottom: sy > 0 ? `4px solid ${NZ.gold}` : undefined }} />
  );
  const zoom = 1.03 + 0.012 * (t - at);
  const media: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: s(f.pos, "50% 40%") };
  return (
    <div style={{ position: "absolute", left: x - w / 2 + dx, top: y - h / 2 + dy, width: w, height: h, opacity: (enter === "iris" ? 1 : Math.min(1, p * 1.8)) * out, transform: `rotate(${n(f.rot, 0)}deg) scale(${1.05 - 0.05 * p})` }}>
      <div style={{ position: "absolute", inset: 0, opacity: p, boxShadow: "0 34px 70px rgba(0,0,0,0.8), 0 0 90px rgba(242,184,75,0.16)" }} />
      <div style={{ position: "absolute", inset: 0, background: NZ.panel, border: "1px solid rgba(201,206,209,0.4)", clipPath: iris > 0.05 ? `inset(${iris}% 0 ${iris}% 0)` : undefined }}>
        <div style={{ position: "absolute", inset: m, overflow: "hidden", outline: "2px solid rgba(201,206,209,0.8)", background: "#000" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, filter: f.gray ? "grayscale(1) contrast(1.1)" : undefined }}>
            {f.clip ? (
              <Sequence from={Math.max(0, Math.round(at * fps))} layout="none">
                <OffthreadVideo src={staticFile(s(f.clip))} muted startFrom={Math.round(n(f.from, 0) * fps)} playbackRate={n(f.rate, 1)} style={media} />
              </Sequence>
            ) : f.src ? (
              <Img src={staticFile(s(f.src))} style={media} />
            ) : null}
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,4,3,0.12) 0%, rgba(5,4,3,0) 30%, rgba(5,4,3,0) 70%, rgba(5,4,3,0.45) 100%)" }} />
          {f.tag ? <div style={{ position: "absolute", left: 14, top: 12, fontFamily: D, fontSize: 40, letterSpacing: "0.12em", color: NZ.void, background: NZ.gold, padding: "4px 16px 0", opacity: pb }}>{s(f.tag)}</div> : null}
        </div>
      </div>
      {corner(-1, -1)}{corner(1, -1)}{corner(-1, 1)}{corner(1, 1)}
      {f.label ? (
        <div style={{ position: "absolute", left: 0, top: h + 22, display: "flex", alignItems: "center", gap: 14, opacity: pb, transform: `translateX(${(1 - pb) * -24}px)`, whiteSpace: "nowrap" }}>
          <div style={{ width: 10, height: 34, background: NZ.gold, boxShadow: "0 0 12px rgba(242,184,75,0.9)" }} />
          <div style={{ fontFamily: D, fontSize: n(f.labelSize, 46), letterSpacing: "0.12em", color: NZ.white, lineHeight: 1 }}>{s(f.label)}</div>
          {f.sub ? <div style={{ fontFamily: D, fontSize: n(f.labelSize, 46) - 8, letterSpacing: "0.12em", color: NZ.steel, opacity: 0.8, lineHeight: 1 }}>· {s(f.sub)}</div> : null}
        </div>
      ) : null}
    </div>
  );
};

// ─── text ───
const Caps: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const lines = arr<{ at?: number; text: string; size?: number }>(f.lines), center = f.align === "center";
  return (
    <div style={{ position: "absolute", left: center ? 80 : 80, right: center ? 80 : 160, top: n(f.y, 1270), textAlign: center ? "center" : "left", opacity: out }}>
      {lines.map((l, i) => {
        const la = l.at ?? at + i * 0.22, k = eo(lin(t, la, la + 0.3));
        return (
          <div key={i} style={{ fontFamily: D, fontSize: l.size ?? n(f.size, 76), lineHeight: 1.02, letterSpacing: "0.03em", color: NZ.white, textShadow: SH, opacity: lin(t, la, la + 0.12), transform: `translateY(${(1 - k) * 26}px)` }}>
            <Rich text={l.text} />
          </div>
        );
      })}
    </div>
  );
};

const Title: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const lines = arr<{ at?: number; text: string; size?: number; gold?: boolean }>(f.lines), center = f.align !== "left";
  return (
    <div style={{ position: "absolute", left: 80, right: center ? 80 : 160, top: n(f.y, 520), textAlign: center ? "center" : "left", opacity: out }}>
      {lines.map((l, i) => {
        const la = l.at ?? at + i * 0.25, k = lin(t, la, la + 0.16);
        return (
          <div key={i} style={{ fontFamily: D, fontSize: l.size ?? n(f.size, 200), lineHeight: 0.95, letterSpacing: "0.02em", opacity: k, transform: `scale(${mix(1.9, 1, eo(k))})`, filter: "drop-shadow(0 8px 22px rgba(0,0,0,0.8))" }}>
            <span style={grad(l.gold ? NZ.goldText : NZ.steelText)}>{l.text}</span>
          </div>
        );
      })}
    </div>
  );
};

const Tags: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { on, out } = win(t, f, dur);
  if (!on) return null;
  return (
    <>
      {arr<{ at: number; text: string; x: number; y: number; fill?: boolean; red?: boolean }>(f.items).map((it, i) => {
        const k = pop(t, it.at, 0.3), c = it.red ? NZ.red : NZ.gold;
        return k > 0 ? (
          <div key={i} style={{ position: "absolute", left: it.x, top: it.y + Math.sin(t * 2 + i) * 3, fontFamily: D, fontSize: n(f.size, 44), letterSpacing: "0.1em", lineHeight: 1, padding: "10px 20px 6px", color: it.fill ? NZ.void : c, background: it.fill ? c : "rgba(5,4,3,0.82)", border: `3px solid ${c}`, whiteSpace: "nowrap", opacity: out, transform: `scale(${k})`, transformOrigin: "0% 50%" }}>{it.text}</div>
        ) : null;
      })}
    </>
  );
};

/** series chrome: the video's title and a five-step bar that fills as the chapters start */
const Chrome: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on } = win(t, f, dur);
  if (!on) return null;
  const step = n(f.step, 0), stepAt = n(f.stepAt, -1), k = lin(t, at, at + 0.4);
  return (
    <div style={{ position: "absolute", left: 80, top: 232, opacity: k }}>
      <div style={{ fontFamily: D, fontSize: 36, letterSpacing: "0.2em", color: NZ.gold, lineHeight: 1 }}>{s(f.title, "HOW 1917 WAS SHOT")}</div>
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = i < step ? 1 : i === step ? eo(lin(t, stepAt, stepAt + 0.5)) : 0;
          return (
            <div key={i} style={{ width: 96, height: 10, background: "rgba(201,206,209,0.22)" }}>
              <div style={{ width: `${fill * 100}%`, height: "100%", background: NZ.gold, boxShadow: fill > 0 ? "0 0 12px rgba(242,184,75,0.8)" : undefined }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** chapter card: a huge numeral and the step's name take the screen, then settle into a header */
const Chapter: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const hold = n(f.hold, 1.25), kc = 1 - io(lin(t, at + hold, at + hold + 0.45));
  const kn = lin(t, at, at + 0.16), kt = eo(lin(t, at + 0.22, at + 0.55)), kr = eo(lin(t, at + 0.35, at + 0.8));
  const num = s(f.n, "01"), name = s(f.name);
  return (
    <>
      {kc > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(5,4,3,${0.9 * kc})` }} />}
      <div style={{ position: "absolute", left: 80, top: mix(334, 600, kc), display: "flex", alignItems: kc > 0.5 ? "flex-start" : "baseline", flexDirection: kc > 0.5 ? "column" : "row", gap: kc > 0.5 ? 0 : 22, opacity: out }}>
        <div style={{ fontFamily: D, fontSize: mix(96, 470, kc), lineHeight: 0.9, opacity: kn, transform: `scale(${mix(1.6, 1, eo(kn))})`, transformOrigin: "0% 60%" }}>
          <span style={grad(NZ.goldText)}>{num}</span>
        </div>
        <div style={{ fontFamily: D, fontSize: mix(96, n(f.size, 170), kc), lineHeight: 0.95, letterSpacing: "0.02em", opacity: kt, transform: `translateX(${(1 - kt) * 60}px)`, whiteSpace: kc > 0.5 ? "normal" : "nowrap", maxWidth: 840 }}>
          <span style={grad(NZ.steelText)}>{name}</span>
        </div>
      </div>
      {kc > 0.02 && <div style={{ position: "absolute", left: 80, top: 590, height: 8, width: 760 * kr, background: NZ.gold, opacity: kc, boxShadow: "0 0 16px rgba(242,184,75,0.8)" }} />}
    </>
  );
};

const Tiles: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { on, out } = win(t, f, dur);
  if (!on) return null;
  return (
    <>
      {arr<{ at: number; text: string }>(f.items).map((it, i) => {
        const k = eo(lin(t, it.at, it.at + 0.4));
        return (
          <div key={i} style={{ position: "absolute", left: 80, top: n(f.y, 520) + i * 162, width: 840, height: 136, display: "flex", alignItems: "center", background: "rgba(14,11,7,0.92)", border: "1px solid rgba(201,206,209,0.35)", borderLeft: `10px solid ${NZ.gold}`, opacity: lin(t, it.at, it.at + 0.15) * out, transform: `translateX(${(1 - k) * 420}px) rotate(${(1 - k) * 6}deg)`, boxShadow: "0 18px 40px rgba(0,0,0,0.6)" }}>
            <div style={{ fontFamily: D, fontSize: 112, lineHeight: 1, width: 170, textAlign: "center", paddingTop: 8 }}><span style={grad(NZ.goldText)}>{String(i + 1).padStart(2, "0")}</span></div>
            <div style={{ fontFamily: D, fontSize: 70, letterSpacing: "0.04em", color: NZ.white, lineHeight: 1, paddingTop: 6 }}>{it.text}</div>
          </div>
        );
      })}
    </>
  );
};

// ─── drawn explainers ───
const PIECES = [{ w: 210, c: "#7C6A4A" }, { w: 270, c: "#4F6470" }, { w: 190, c: "#7A4A3A" }, { w: 250, c: "#55633F" }];
/** one film strip that splits into long takes and is stitched back with gold seams */
const SplitStrip: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const split = n(f.splitAt, NEVER), join = n(f.joinAt, NEVER), roll = n(f.rollAt, NEVER), y = n(f.y, 760), h = n(f.h, 230);
  const ks = eo(lin(t, split, split + 0.5)), kj = io(lin(t, join, join + 0.6)), open = ks * (1 - kj);
  const x0 = 80 - open * 30 - Math.max(0, t - roll) * 150, kin = eo(lin(t, at, at + 0.5));
  let x = x0;
  const reps = roll < NEVER / 2 ? 3 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out, transform: `translateX(${(1 - kin) * -1100}px)` }}>
      {Array.from({ length: reps * PIECES.length }).map((_, j) => {
        const i = j % PIECES.length, p = PIECES[i], px = x, dy = (i % 2 ? 1 : -1) * 46 * open;
        x += p.w + open * 26;
        const seam = j > 0 ? Math.max(0, kj - 0.6) * 2.5 * (1 - 0.55 * lin(t, join + 0.9, join + 2)) : 0;
        return (
          <React.Fragment key={j}>
            <div style={{ position: "absolute", left: px, top: y - h / 2 + dy, width: p.w, height: h, background: "#17120C", boxShadow: "0 16px 36px rgba(0,0,0,0.6)" }}>
              {[12, h - 30].map((hy) => Array.from({ length: Math.ceil(p.w / 46) }).map((__, q) => <div key={`${hy}${q}`} style={{ position: "absolute", left: 10 + q * 46, top: hy, width: 26, height: 18, borderRadius: 4, background: NZ.void }} />))}
              <div style={{ position: "absolute", left: 0, right: 0, top: 42, bottom: 42, background: `linear-gradient(180deg, ${p.c} 0%, #1a1611 120%)`, overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 44 + rnd(i, 2) * 30, background: "rgba(0,0,0,0.35)", borderTopLeftRadius: 80 * rnd(i, 1), borderTopRightRadius: 90 * rnd(i, 4) }} />
                <div style={{ position: "absolute", left: 30 + rnd(i, 7) * (p.w - 90), top: 20 + rnd(i, 8) * 20, width: 30, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.3)" }} />
              </div>
            </div>
            {open > 0.3 && j < PIECES.length && <div style={{ position: "absolute", left: px, top: y + h / 2 + dy + 14, width: p.w, textAlign: "center", fontFamily: D, fontSize: 36, letterSpacing: "0.12em", color: NZ.steel, opacity: (open - 0.3) / 0.7 }}>TAKE {i + 1}</div>}
            {seam > 0 && <div style={{ position: "absolute", left: px - 4, top: y - h / 2 - 16, width: 8, height: h + 32, background: NZ.gold, opacity: Math.min(1, seam), boxShadow: "0 0 26px 6px rgba(242,184,75,0.75)" }} />}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 80, top: y - h / 2 - 70, fontFamily: D, fontSize: 40, letterSpacing: "0.16em", color: NZ.gold, opacity: 1 - ks }}>{s(f.label, "ONE CONTINUOUS SHOT")}</div>
    </div>
  );
};

const CamIcon: React.FC<{ x: number; y: number; r?: number; sc?: number }> = ({ x, y, r = 0, sc = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${sc})`}>
    <rect x={-30} y={-20} width={46} height={40} rx={6} fill={NZ.gold} stroke={NZ.void} strokeWidth={4} />
    <path d="M 16 -8 L 40 -22 L 40 22 L 16 8 Z" fill={NZ.gold} stroke={NZ.void} strokeWidth={4} />
    <circle cx={-16} cy={-30} r={11} fill={NZ.gold} stroke={NZ.void} strokeWidth={4} /><circle cx={6} cy={-32} r={13} fill={NZ.gold} stroke={NZ.void} strokeWidth={4} />
  </g>
);
const cub = (P: number[][], p: number) => {
  const q = 1 - p;
  return [0, 1].map((a) => q * q * q * P[0][a] + 3 * q * q * p * P[1][a] + 3 * q * p * p * P[2][a] + p * p * p * P[3][a]);
};
const ROUTE = [[[170, 1190], [170, 930], [500, 1120], [500, 860]], [[500, 860], [500, 600], [860, 820], [840, 520]]];
const routeAt = (p: number) => (p < 0.5 ? cub(ROUTE[0], p * 2) : cub(ROUTE[1], p * 2 - 1));
const routeD = `M 170 1190 C 170 930 500 1120 500 860 C 500 600 860 820 840 520`;

/** top-down plan: the whole journey drawn as one line, camera and actors walking it, notes dropping on the way */
const SetMap: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const draw = n(f.drawAt, at + 0.3), len = n(f.drawLen, 3), cal = n(f.calAt, NEVER);
  const kp = lin(t, draw, draw + len), cam = routeAt(kp), a1 = routeAt(Math.min(1, kp + 0.05)), a2 = routeAt(Math.min(1, kp + 0.085));
  const zones = [{ x: 90, y: 1010, w: 330, h: 240, name: "TRENCH" }, { x: 300, y: 730, w: 420, h: 230, name: "NO MAN'S LAND" }, { x: 600, y: 440, w: 330, h: 230, name: "TOWN" }];
  const notes = arr<{ p: number; text: string }>(f.notes);
  const kc = eo(lin(t, cal, cal + 0.4)), page = Math.floor(Math.max(0, t - cal - 0.3) / 0.28), months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"];
  const flip = (Math.max(0, t - cal - 0.3) % 0.28) / 0.28;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out * lin(t, at, at + 0.3) }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {zones.map((z, i) => {
          const k = eo(lin(t, at + 0.1 + i * 0.15, at + 0.5 + i * 0.15));
          return (
            <g key={i} opacity={k}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={16} fill="rgba(201,206,209,0.06)" stroke={NZ.steel} strokeWidth={3} strokeDasharray="14 10" opacity={0.7} />
              <text x={z.x + 16} y={z.y + 44} fontFamily={D} fontSize={36} letterSpacing={4} fill={NZ.steel} opacity={0.85}>{z.name}</text>
            </g>
          );
        })}
        <path d={routeD} fill="none" stroke="rgba(242,184,75,0.25)" strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" />
        <path d={routeD} fill="none" stroke={NZ.gold} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kp} style={{ filter: "drop-shadow(0 0 10px rgba(242,184,75,0.7))" }} />
        {notes.map((nt, i) => {
          const p = routeAt(nt.p), k = pop(t, draw + len * nt.p, 0.3), left = p[0] > 560;
          return k > 0 ? (
            <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${k})`}>
              <circle r={15} fill={NZ.void} stroke={NZ.white} strokeWidth={5} />
              <rect x={left ? -30 - nt.text.length * 17.5 - 28 : 30} y={-27} width={nt.text.length * 17.5 + 28} height={54} fill="rgba(5,4,3,0.9)" stroke={NZ.white} strokeWidth={2} />
              <text x={left ? -44 : 44} y={13} textAnchor={left ? "end" : "start"} fontFamily={D} fontSize={38} letterSpacing={2.5} fill={NZ.white}>{nt.text}</text>
            </g>
          ) : null;
        })}
        {kp > 0 && kp < 1 && [a1, a2].map((a, i) => <circle key={i} cx={a[0] + (i ? 12 : -10)} cy={a[1]} r={13} fill={NZ.white} stroke={NZ.void} strokeWidth={4} />)}
        {kp > 0 && <CamIcon x={cam[0]} y={cam[1]} r={-60} sc={1.15} />}
      </svg>
      {kc > 0 && (
        <div style={{ position: "absolute", left: 96, top: 452, transform: `scale(${kc * 0.86})`, transformOrigin: "0% 0%" }}>
          <div style={{ width: 220, height: 220, background: NZ.white, borderRadius: 14, overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,0.7)" }}>
            <div style={{ height: 58, background: NZ.red }} />
            <div style={{ fontFamily: D, fontSize: 120, lineHeight: 1.25, textAlign: "center", color: NZ.void, transform: `rotateX(${flip < 0.5 ? flip * 150 : (1 - flip) * 150}deg)`, transformOrigin: "50% 0%" }}>{months[Math.min(months.length - 1, page)]}</div>
          </div>
          <div style={{ fontFamily: D, fontSize: 42, letterSpacing: "0.08em", color: NZ.gold, marginTop: 12, whiteSpace: "nowrap", textShadow: SH }}>{s(f.calLabel, "MONTHS BEFORE THE SHOOT")}</div>
        </div>
      )}
    </div>
  );
};

/** the camera rides a crane arm down, is unclipped, and carries on on a moving rig: its path never breaks */
const Handoff: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const hand = n(f.handAt, at + 2), G = 1130;
  const kd = io(lin(t, at + 0.3, hand)), ku = io(lin(t, hand + 0.2, hand + 1.4)), kv = io(lin(t, hand + 0.25, hand + 2.4));
  const ang = mix(-38, 26, kd) - ku * 50, rad = (ang * Math.PI) / 180, px = 250, py = 620, L = 470;
  const tip = [px + Math.cos(rad) * L, py + Math.sin(rad) * L];
  const vx = mix(640, 900, kv), handK = lin(t, hand, hand + 0.2);
  const cam = handK <= 0 ? [tip[0], tip[1] + 44] : [mix(tip[0], vx, Math.min(1, handK * 1.2)), mix(tip[1] + 44, G - 150, Math.min(1, handK * 1.2))];
  const trail = Array.from({ length: 60 }).map((_, i) => {
    const tt = at + 0.3 + (i / 59) * (hand + 2.4 - at - 0.3);
    if (tt > t) return null;
    const kd2 = io(lin(tt, at + 0.3, hand)), a2 = (mix(-38, 26, kd2) * Math.PI) / 180, kv2 = io(lin(tt, hand + 0.25, hand + 2.4));
    const p = tt < hand ? [px + Math.cos(a2) * L, py + Math.sin(a2) * L + 44] : [mix(640, 900, kv2), G - 150];
    return <circle key={i} cx={p[0]} cy={p[1]} r={6} fill={NZ.gold} opacity={0.75} />;
  });
  const ring = lin(t, hand, hand + 0.6);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out * lin(t, at, at + 0.3) }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={0} y1={G} x2={1080} y2={G} stroke={NZ.steel} strokeWidth={4} opacity={0.5} />
        {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={i * 90 - ((t * 60) % 90) * (kv > 0 && kv < 1 ? 1 : 0)} y1={G + 18} x2={i * 90 + 40 - ((t * 60) % 90) * (kv > 0 && kv < 1 ? 1 : 0)} y2={G + 18} stroke={NZ.steel} strokeWidth={4} opacity={0.25} />)}
        {trail}
        {/* crane */}
        <path d={`M 170 ${G} L 250 ${G - 120} L 330 ${G} Z`} fill="#2A241A" stroke={NZ.steel} strokeWidth={4} />
        <rect x={236} y={py} width={28} height={G - 120 - py} fill="#3A3226" stroke={NZ.steel} strokeWidth={4} />
        <g transform={`translate(${px} ${py}) rotate(${ang})`}>
          <rect x={-150} y={-14} width={L + 150} height={28} rx={6} fill="#4A4030" stroke={NZ.steel} strokeWidth={4} />
          <rect x={-190} y={-34} width={70} height={68} rx={8} fill="#2A241A" stroke={NZ.steel} strokeWidth={4} />
        </g>
        <circle cx={px} cy={py} r={20} fill={NZ.gold} stroke={NZ.void} strokeWidth={5} />
        <line x1={tip[0]} y1={tip[1]} x2={tip[0]} y2={tip[1] + 30} stroke={NZ.steel} strokeWidth={5} />
        {/* moving rig */}
        <g transform={`translate(${vx} ${G})`}>
          <rect x={-120} y={-92} width={240} height={62} rx={12} fill="#3A3226" stroke={NZ.steel} strokeWidth={4} />
          <rect x={-14} y={-134} width={28} height={46} fill="#4A4030" stroke={NZ.steel} strokeWidth={4} />
          {[-72, 72].map((wx) => <g key={wx} transform={`translate(${wx} -22) rotate(${kv * 900})`}><circle r={30} fill="#15110B" stroke={NZ.steel} strokeWidth={5} /><line x1={-30} y1={0} x2={30} y2={0} stroke={NZ.steel} strokeWidth={4} /></g>)}
        </g>
        {ring > 0 && ring < 1 && <circle cx={640} cy={G - 150} r={30 + ring * 130} fill="none" stroke={NZ.gold} strokeWidth={8 * (1 - ring)} />}
        <CamIcon x={cam[0]} y={cam[1]} sc={1.5} />
        <text x={250} y={G + 78} textAnchor="middle" fontFamily={D} fontSize={46} letterSpacing={4} fill={NZ.steel}>CRANE</text>
        <text x={Math.min(vx, 800)} y={G + 78} textAnchor="middle" fontFamily={D} fontSize={46} letterSpacing={4} fill={NZ.steel} opacity={lin(t, hand - 0.4, hand)}>MOVING RIG</text>
      </svg>
    </div>
  );
};

/** actors, dialogue and camera as three tracks that have to hit every beat together; one slip and the take restarts */
const SyncBars: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const sync = n(f.syncAt, at + 1.2), slip = n(f.slipAt, NEVER), takes = arr<number>(f.takes), y0 = n(f.y, 560), gap = n(f.gap, 170);
  const rows = arr<string>(f.rows).length ? arr<string>(f.rows) : ["ACTORS", "DIALOGUE", "CAMERA"];
  const ks = eo(lin(t, sync, sync + 0.6)), last = takes.filter((x) => t >= x).pop(), origin = last ?? at;
  const base = ((t - origin) * 0.42) % 1, slipping = t >= slip && (last === undefined || last < slip);
  const take = takes.filter((x) => t >= x).length + n(f.take0, 1), kt = last !== undefined ? pop(t, last, 0.3) : 1;
  const X0 = 80, X1 = 920, beats = [0.2, 0.4, 0.6, 0.8];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out * lin(t, at, at + 0.3) }}>
      {beats.map((b, i) => <div key={i} style={{ position: "absolute", left: mix(X0, X1, b) - 2, top: y0 - 30, width: 4, height: gap * (rows.length - 1) + 110, background: NZ.gold, opacity: 0.12 + 0.5 * ks * Math.max(0, 1 - Math.abs(base - b) * 9) }} />)}
      {rows.map((r, i) => {
        const offs = [0.13, -0.09, 0.19][i % 3] * (1 - ks), bad = slipping && i === 0;
        const ph = (((base + offs - (bad ? Math.min(0.16, (t - slip) * 0.3) : 0)) % 1) + 1) % 1, x = mix(X0, X1, ph);
        const hit = ks * Math.max(0, ...beats.map((b) => 1 - Math.abs(ph - b) * 12)), c = bad ? NZ.red : NZ.gold;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: X0, top: y0 + i * gap - 62, fontFamily: D, fontSize: 44, letterSpacing: "0.12em", color: bad ? NZ.red : NZ.white, textShadow: SH }}>{r}</div>
            <div style={{ position: "absolute", left: X0, top: y0 + i * gap, width: X1 - X0, height: 14, background: "rgba(201,206,209,0.2)", borderRadius: 7 }}>
              <div style={{ width: `${ph * 100}%`, height: "100%", background: c, borderRadius: 7, opacity: 0.8 }} />
            </div>
            <div style={{ position: "absolute", left: x - 22, top: y0 + i * gap - 15 + (bad ? Math.sin(t * 60) * 5 : 0), width: 44, height: 44, borderRadius: 22, background: c, border: `5px solid ${NZ.void}`, transform: `scale(${1 + hit * 0.45})`, boxShadow: `0 0 ${10 + hit * 30}px ${c}` }} />
          </React.Fragment>
        );
      })}
      {ks > 0.5 && !slipping && slip > NEVER / 2 && <div style={{ position: "absolute", left: X0, top: y0 + gap * rows.length - 40, fontFamily: D, fontSize: 60, letterSpacing: "0.1em", color: NZ.gold, opacity: (ks - 0.5) * 2, textShadow: SH }}>{s(f.note, "ALL ON THE SAME BEAT")}</div>}
      {(takes.length > 0 || slip < NEVER / 2) && (
        <div style={{ position: "absolute", left: X0, top: y0 + gap * rows.length - 50, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ fontFamily: D, fontSize: 96, lineHeight: 1, padding: "14px 28px 6px", background: NZ.white, color: NZ.void, transform: `scale(${0.7 + 0.3 * kt})`, transformOrigin: "0% 50%", boxShadow: "0 14px 30px rgba(0,0,0,0.6)" }}>TAKE {String(take).padStart(2, "0")}</div>
          {slipping && <div style={{ fontFamily: D, fontSize: 80, letterSpacing: "0.06em", lineHeight: 1, color: NZ.red, border: `6px solid ${NZ.red}`, padding: "12px 20px 4px", transform: `rotate(-5deg) scale(${mix(2, 1, eo(lin(t, slip, slip + 0.18)))})`, opacity: lin(t, slip, slip + 0.1), background: "rgba(5,4,3,0.85)" }}>MISTAKE</div>}
        </div>
      )}
    </div>
  );
};

/** the set as a plan: a trench is dug along the camera's path, ruined houses go up at its end, then the camera travels it */
const SetBuild: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const len = n(f.len, 3), N = 8;
  const pts = Array.from({ length: N + 1 }).map((_, i) => [110 + i * 78, 1100 - i * 50 + (i % 2 ? 30 : -30)]);
  const kw = eo(lin(t, at + 0.15, at + 0.15 + len * 0.55)), kc = io(lin(t, at + len * 0.45, at + len * 1.1));
  const line = (dy: number) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1] + dy}`).join(" ");
  const ci = Math.min(N - 0.001, kc * N), a = pts[Math.floor(ci)], b = pts[Math.floor(ci) + 1], fr = ci % 1;
  const houses = [{ x: 700, y: 470, w: 200, h: 150 }, { x: 520, y: 520, w: 150, h: 130 }];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out * lin(t, at, at + 0.3) }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d={`${line(-52)} ${pts.slice().reverse().map((p) => `L ${p[0]} ${p[1] + 52}`).join(" ")} Z`} fill="rgba(138,107,63,0.16)" opacity={kw} />
        {[-52, 52].map((dy) => (
          <g key={dy}>
            <path d={line(dy)} fill="none" stroke="#8A6B3F" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kw} />
            {pts.slice(0, N).flatMap((p, i) => [0.25, 0.75].map((u) => {
              const k = pop(t, at + 0.15 + ((i + u) / N) * len * 0.55, 0.25), q = pts[i + 1];
              return k > 0 ? <ellipse key={`${i}${u}`} cx={mix(p[0], q[0], u)} cy={mix(p[1], q[1], u) + dy * 1.42} rx={21 * k} ry={13 * k} fill="#6B5D3E" stroke={NZ.void} strokeWidth={3} /> : null;
            }))}
          </g>
        ))}
        {houses.map((h, i) => {
          const k = pop(t, at + 0.15 + len * 0.5 + i * 0.25, 0.35);
          return k > 0 ? (
            <g key={i} transform={`translate(${h.x + h.w / 2} ${h.y + h.h}) scale(${k})`}>
              <path d={`M ${-h.w / 2} 0 L ${-h.w / 2} ${-h.h * 0.62} L ${-h.w * 0.1} ${-h.h} L ${h.w * 0.12} ${-h.h * 0.8} L ${h.w * 0.2} ${-h.h * 0.92} L ${h.w / 2} ${-h.h * 0.5} L ${h.w / 2} 0 Z`} fill="rgba(201,206,209,0.12)" stroke={NZ.steel} strokeWidth={5} strokeLinejoin="round" />
              <rect x={-h.w * 0.28} y={-h.h * 0.45} width={h.w * 0.2} height={h.h * 0.22} fill="none" stroke={NZ.steel} strokeWidth={4} />
              <rect x={h.w * 0.1} y={-h.h * 0.36} width={h.w * 0.2} height={h.h * 0.36} fill="none" stroke={NZ.steel} strokeWidth={4} />
            </g>
          ) : null;
        })}
        <path d={line(0)} fill="none" stroke={NZ.gold} strokeWidth={7} strokeDasharray="4 18" strokeLinecap="round" opacity={0.9 * lin(t, at + len * 0.35, at + len * 0.5)} />
        {kc > 0 && <CamIcon x={mix(a[0], b[0], fr)} y={mix(a[1], b[1], fr)} sc={1.5} />}
        <text x={110} y={1210 - 20} fontFamily={D} fontSize={42} letterSpacing={4} fill={NZ.steel} opacity={0.8 * kw}>TRENCH SET</text>
      </svg>
    </div>
  );
};

/** natural light only: the crew waits until a cloud covers the sun, then rolls */
const SunCloud: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const cloud = n(f.cloudAt, at + 1.5), kc = io(lin(t, cloud, cloud + 1.1)), y = n(f.y, 470), h = n(f.h, 520);
  const roll = pop(t, cloud + 1.0, 0.3);
  return (
    <div style={{ position: "absolute", left: 80, top: y, width: 840, height: h, overflow: "hidden", border: "2px solid rgba(201,206,209,0.7)", opacity: out * lin(t, at, at + 0.3), boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${kc > 0.5 ? "#8E9AA0" : "#6FA8D6"} 0%, ${kc > 0.5 ? "#B9C0BE" : "#CFE6F2"} 70%)`, filter: `brightness(${1 - kc * 0.12})` }} />
      <svg width={840} height={h} style={{ position: "absolute" }}>
        <g transform="translate(200 150)">
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={-124} stroke="#FFD866" strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 30 + t * 14})`} opacity={1 - kc} />)}
          <circle r={68} fill="#FFD866" opacity={1 - kc * 0.55} />
        </g>
        <g transform={`translate(${mix(1000, 210, kc)} 150)`} fill="#E9ECEB">
          <ellipse cx={0} cy={10} rx={170} ry={70} /><ellipse cx={-90} cy={-30} rx={90} ry={64} /><ellipse cx={70} cy={-44} rx={110} ry={76} /><ellipse cx={170} cy={14} rx={90} ry={54} />
        </g>
        <rect x={0} y={h - 130} width={840} height={130} fill={kc > 0.5 ? "#6E6A55" : "#8C8050"} />
        <g transform={`translate(560 ${h - 130})`}>
          <ellipse cx={mix(90, 0, kc)} cy={10} rx={mix(120, 60, kc)} ry={16} fill="#000" opacity={mix(0.6, 0.16, kc)} />
          <rect x={-22} y={-110} width={44} height={80} rx={16} fill="#4A4A28" /><circle cx={0} cy={-132} r={22} fill="#C9A77A" /><path d="M -34 -134 Q 0 -178 34 -134 Z" fill="#33331C" />
          <rect x={-18} y={-34} width={14} height={40} fill="#4A4A28" /><rect x={4} y={-34} width={14} height={40} fill="#4A4A28" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 24, bottom: 22, fontFamily: D, fontSize: 56, letterSpacing: "0.08em", lineHeight: 1, padding: "10px 20px 4px", background: kc > 0.9 ? NZ.gold : NZ.red, color: kc > 0.9 ? NZ.void : "#fff", transform: `scale(${kc > 0.9 ? 0.8 + 0.2 * roll : 1})`, transformOrigin: "0% 100%" }}>{kc > 0.9 ? s(f.go, "CLOUD COVER · ROLL CAMERA") : s(f.wait, "TOO SUNNY · WAIT")}</div>
    </div>
  );
};

const SCENES = [["#C7A66B", "#6B5B3A"], ["#33466B", "#141C2E"], ["#8A4A32", "#2A1710"]];
/** hidden cut: the view goes dark (or something crosses the lens) and comes back as the next take */
const HiddenCut: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const passes = arr<{ at: number; mode?: string; label?: string }>(f.passes), y = n(f.y, 470), W = 840, H = n(f.h, 470), PL = 1.0;
  const done = passes.filter((p) => t >= p.at + PL / 2).length;
  const cur = passes.find((p) => t >= p.at && t <= p.at + PL);
  const k = cur ? lin(t, cur.at, cur.at + PL) : 0, sc = SCENES[done % SCENES.length];
  const total = passes.length + 1, head = (done + (cur ? (k < 0.5 ? 0.5 + k : k - 0.5) : 0.5 * lin(t, (passes[done - 1]?.at ?? at) + PL / 2, (passes[done]?.at ?? dur) ))) / total;
  const TY = y + H + 70;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out * lin(t, at, at + 0.3) }}>
      <div style={{ position: "absolute", left: 80, top: y, width: W, height: H, overflow: "hidden", outline: "2px solid rgba(201,206,209,0.8)", boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${sc[0]} 0%, ${sc[1]} 100%)` }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const x = (((i * 170 - t * 120) % 1190) + 1190) % 1190 - 170;
            return <path key={i} d={`M ${x} ${H - 70} q 70 -${50 + rnd(i, done) * 70} 170 0 Z`} fill="rgba(0,0,0,0.3)" />;
          })}
          <rect x={0} y={H - 72} width={W} height={72} fill="rgba(0,0,0,0.42)" />
          <g transform={`translate(${W / 2} ${H - 72 + Math.abs(Math.sin(t * 12)) * -8})`}>
            <rect x={-20} y={-96} width={40} height={70} rx={14} fill="#1E1E12" /><circle cx={0} cy={-114} r={19} fill="#D9B98A" /><path d="M -30 -116 Q 0 -154 30 -116 Z" fill="#14140C" />
            <line x1={-8} y1={-26} x2={-8 + Math.sin(t * 12) * 20} y2={4} stroke="#1E1E12" strokeWidth={13} strokeLinecap="round" /><line x1={8} y1={-26} x2={8 - Math.sin(t * 12) * 20} y2={4} stroke="#1E1E12" strokeWidth={13} strokeLinecap="round" />
          </g>
        </svg>
        {cur && cur.mode !== "object" && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: Math.min(1, Math.sin(k * Math.PI) * 1.9) }} />}
        {cur && cur.mode === "object" && (
          <div style={{ position: "absolute", top: -20, bottom: -20, width: W * 1.5, left: mix(W, -W * 1.5, k), background: "#070605" }}>
            <div style={{ position: "absolute", left: -70, top: 60, width: 140, height: 140, borderRadius: 70, background: "#070605" }} /><div style={{ position: "absolute", right: -70, top: 60, width: 140, height: 140, borderRadius: 70, background: "#070605" }} />
          </div>
        )}
        <div style={{ position: "absolute", left: 16, top: 12, fontFamily: D, fontSize: 34, letterSpacing: "0.14em", color: NZ.void, background: NZ.gold, padding: "2px 14px 0" }}>TAKE {String.fromCharCode(65 + done)}</div>
        {cur && <div style={{ position: "absolute", right: 16, top: 12, fontFamily: D, fontSize: 34, letterSpacing: "0.12em", color: NZ.white, background: "rgba(0,0,0,0.6)", padding: "2px 14px 0" }}>{cur.label ?? (cur.mode === "object" ? "SOMETHING CROSSES THE LENS" : "CAMERA GOES INTO THE DARK")}</div>}
      </div>
      {/* timeline */}
      <div style={{ position: "absolute", left: 80, top: TY, width: W, height: 26, display: "flex", gap: 0 }}>
        {Array.from({ length: total }).map((_, i) => <div key={i} style={{ flex: 1, background: i <= done ? `linear-gradient(90deg, ${SCENES[i % 3][0]}, ${SCENES[i % 3][1]})` : "rgba(201,206,209,0.18)", opacity: i <= done ? 1 : 0.6 }} />)}
      </div>
      {passes.map((p, i) => {
        const kk = pop(t, p.at + PL / 2 - 0.05, 0.3), x = 80 + (W * (i + 1)) / total;
        return kk > 0 ? (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 4, top: TY - 16, width: 8, height: 58, background: NZ.gold, boxShadow: "0 0 20px 4px rgba(242,184,75,0.8)", transform: `scaleY(${kk})` }} />
            <div style={{ position: "absolute", left: x - 110, top: TY + 52, width: 220, textAlign: "center", fontFamily: D, fontSize: 42, letterSpacing: "0.1em", color: NZ.gold, transform: `scale(${kk})`, textShadow: SH }}>HIDDEN CUT</div>
          </React.Fragment>
        ) : null;
      })}
      <div style={{ position: "absolute", left: 80 + W * Math.min(1, head) - 3, top: TY - 10, width: 6, height: 46, background: NZ.white }} />
    </div>
  );
};

const GOLD_ID = "nzgold";
const Statue: React.FC<{ x: number; y: number; k: number; sc?: number }> = ({ x, y, k, sc = 1 }) => (
  <g transform={`translate(${x} ${y - (1 - Math.min(k, 1)) * 1100}) scale(${sc * (k > 1 ? 1 + (k - 1) * 0.6 : 1)}, ${sc * (k > 1 ? 1 - (k - 1) * 0.9 : 1)})`}>
    <defs><linearGradient id={GOLD_ID} x1="0" x2="1"><stop offset="0%" stopColor="#B8862B" /><stop offset="45%" stopColor="#FFE9A8" /><stop offset="100%" stopColor="#B8862B" /></linearGradient></defs>
    <rect x={-64} y={-44} width={128} height={44} rx={8} fill="#1b1b1b" stroke={`url(#${GOLD_ID})`} strokeWidth={4} />
    <rect x={-46} y={-66} width={92} height={24} rx={6} fill={`url(#${GOLD_ID})`} />
    <path d="M -22 -66 L -30 -210 Q -34 -262 0 -270 Q 34 -262 30 -210 L 22 -66 Z" fill={`url(#${GOLD_ID})`} />
    <circle cx={0} cy={-300} r={30} fill={`url(#${GOLD_ID})`} />
  </g>
);
const statueK = (t: number, at: number) => {
  const k = lin(t, at, at + 0.3);
  return t > at + 0.3 && t < at + 0.5 ? 1 + Math.sin(lin(t, at + 0.3, at + 0.5) * Math.PI) * 0.12 : k;
};
const StatueFx: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: out }}>
      <Statue x={n(f.x, 760)} y={n(f.y, 1100)} k={statueK(t, at)} sc={n(f.scale, 1.6)} />
      {Array.from({ length: 6 }).map((_, j) => {
        const a = at + 0.3 + j * 0.12, k = Math.sin(lin(t, a, a + 0.7) * Math.PI);
        return k > 0 ? <path key={j} transform={`translate(${n(f.x, 760) + (rnd(j, 2) - 0.5) * 300} ${n(f.y, 1100) - 100 - rnd(j, 5) * 420}) scale(${k * (2 + rnd(j, 9) * 2.4)}) rotate(${k * 90})`} d="M 0 -10 Q 1.5 -1.5 10 0 Q 1.5 1.5 0 10 Q -1.5 1.5 -10 0 Q -1.5 -1.5 0 -10 Z" fill="#FFE9A8" /> : null;
      })}
    </svg>
  );
};

/** "3 wins" with three statues, "10 nominations" with ten markers */
const Counters: React.FC<P> = ({ f, dur }) => {
  const t = useT();
  const { at, on, out } = win(t, f, dur);
  if (!on) return null;
  const winAt = n(f.winAt, at + 0.3), nomAt = n(f.nomAt, at + 1.6), wins = n(f.wins, 3), noms = n(f.noms, 10);
  const landed = Array.from({ length: wins }).filter((_, i) => t >= winAt + i * 0.32 + 0.3).length;
  const shown = Math.min(noms, Math.floor(lin(t, nomAt, nomAt + 1.0) * noms + 0.001));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <div style={{ position: "absolute", left: 80, top: 440, display: "flex", alignItems: "baseline", gap: 24, opacity: lin(t, winAt - 0.1, winAt + 0.1) }}>
        <div style={{ fontFamily: D, fontSize: 300, lineHeight: 0.9, width: 150, textAlign: "center" }}><span style={grad(NZ.goldText)}>{landed}</span></div>
        <div style={{ fontFamily: D, fontSize: 130, lineHeight: 1 }}><span style={grad(NZ.steelText)}>OSCARS WON</span></div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: wins }).map((_, i) => (lin(t, winAt + i * 0.32, winAt + i * 0.32 + 0.3) > 0 ? <Statue key={i} x={200 + i * 250} y={1010} k={statueK(t, winAt + i * 0.32)} sc={0.95} /> : null))}
      </svg>
      <div style={{ position: "absolute", left: 80, top: 1060, display: "flex", alignItems: "baseline", gap: 24, opacity: lin(t, nomAt - 0.1, nomAt + 0.1) }}>
        <div style={{ fontFamily: D, fontSize: 200, lineHeight: 0.9, width: 190, textAlign: "center", color: NZ.white }}>{shown}</div>
        <div style={{ fontFamily: D, fontSize: 96, lineHeight: 1, color: NZ.white }}>NOMINATIONS</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 1270, display: "flex", gap: 14 }}>
        {Array.from({ length: noms }).map((_, i) => <div key={i} style={{ width: 68, height: 68, borderRadius: 34, border: `4px solid ${i < wins ? NZ.gold : NZ.steel}`, background: i < shown ? (i < wins ? NZ.gold : "rgba(201,206,209,0.85)") : "transparent", transform: `scale(${i < shown ? pop(t, nomAt + (i / noms) * 1.0, 0.25) : 0.8})`, opacity: i < shown ? 1 : 0.35 }} />)}
      </div>
    </div>
  );
};

export const NOIR_FX: Record<string, React.FC<P>> = { frame: Frame, caps: Caps, title: Title, tags: Tags, chrome: Chrome, chapter: Chapter, tiles: Tiles, splitStrip: SplitStrip, setMap: SetMap, handoff: Handoff, syncBars: SyncBars, setBuild: SetBuild, sunCloud: SunCloud, hiddenCut: HiddenCut, statue: StatueFx, counters: Counters };
