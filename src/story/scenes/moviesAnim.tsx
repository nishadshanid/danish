import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { eo, io, lin, MS, Poster, rnd } from "../../series/movies/kit";
import { useT } from "../../world25/Stage";
import type { SceneProps } from "./index";
import { NOIR_FX } from "./moviesNoir";

/* MOVIES & SERIES SUGGESTIONS, animated suggestion videos (first: ms-1917).
   One scene, `msMix`: trailer clips (`cuts`, as in msClip) with a list of timed `fx` on top. An fx is either an
   overlay on the clip (words, chips, stamp, card, route, type, rec, bubbles) or a full-screen drawn panel
   (map, stakes, strips, awards). Every time is in SECONDS from the shot start; a negative time means "already
   happened" so a panel can carry on across a shot seam in the state the last shot left it in.
   Text stays in the safe zone: y 220–1440, x ≤ 920. */

type Cut = { clip: string; at?: number; from?: number; rate?: number; z0?: number; z1?: number };
type Fx = { kind: string; at?: number; until?: number; [k: string]: unknown };
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const n = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const s = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const NEVER = 1e6;
const TS = "0 3px 0 rgba(0,0,0,0.5), 0 0 24px rgba(0,0,0,0.85), 0 0 60px rgba(0,0,0,0.6)";
const PAPER = "#DCCBA3", INK = "#3A2A18", ENEMY = "#B3261E", KHAKI = "#6B6B3A", NIGHT = "#0B0F0D";
/** overshoot pop: 0 → 1.12 → 1 */
const pop = (t: number, at: number, d = 0.34) => {
  const k = lin(t, at, at + d);
  if (k <= 0) return 0;
  const c1 = 2.2, c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = (t: number, at: number, until: number, i = 0.3, o = 0.2) => lin(t, at, at + i) * (1 - lin(t, until - o, until));

const ClipLayer: React.FC<{ c: Cut; len: number }> = ({ c, len }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const z = (c.z0 ?? 1) + ((c.z1 ?? 1.05) - (c.z0 ?? 1)) * Math.min(1, t / Math.max(0.5, len));
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, background: "#000" }}>
      <OffthreadVideo src={staticFile(c.clip)} muted startFrom={Math.round((c.from ?? 0) * fps)} playbackRate={c.rate ?? 1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/** "*gold*" marks the highlighted words of a line */
const Rich: React.FC<{ text: string; hi?: string }> = ({ text, hi = MS.gold }) => (
  <>{text.split("*").map((p, i) => (i % 2 ? <span key={i} style={{ color: hi }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}</>
);

// ─── overlays on the clip ───
const Words: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  if (t < at || t > until) return null;
  const lines = arr<{ at?: number; text: string; size?: number; color?: string }>(f.lines);
  const dark = f.dark === true, center = f.align === "center";
  const out = 1 - lin(t, until - 0.18, until);
  return (
    <div style={{ position: "absolute", left: center ? 90 : 80, right: center ? 90 : 170, top: n(f.y, 1190), textAlign: center ? "center" : "left", opacity: out }}>
      {f.kicker ? <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.26em", color: dark ? ENEMY : MS.gold, textShadow: dark ? undefined : TS, marginBottom: 12, opacity: lin(t, at, at + 0.25) }}>{s(f.kicker)}</div> : null}
      {lines.map((l, i) => {
        const la = l.at ?? at + i * 0.25, k = pop(t, la, 0.3);
        return (
          <div key={i} style={{ fontFamily: MS.font, fontWeight: 900, fontSize: l.size ?? n(f.size, 70), lineHeight: 1.1, color: l.color ?? (dark ? INK : MS.white), textShadow: dark ? undefined : TS, opacity: lin(t, la, la + 0.12), transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: center ? "50% 60%" : "0% 60%" }}>
            <Rich text={l.text} hi={dark ? ENEMY : MS.gold} />
          </div>
        );
      })}
      {f.underline ? <div style={{ height: 8, width: 300 * eo(lin(t, n(f.underline, at) as number, (n(f.underline, at) as number) + 0.35)), background: dark ? ENEMY : MS.gold, borderRadius: 4, marginTop: 14, marginLeft: center ? "auto" : 0, marginRight: center ? "auto" : 0 }} /> : null}
    </div>
  );
};

const Chips: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  if (t < at || t > until) return null;
  const items = arr<{ at: number; text: string; sub?: string }>(f.items);
  return (
    <div style={{ position: "absolute", left: 80, top: n(f.y, 1150), opacity: 1 - lin(t, until - 0.18, until) }}>
      {items.map((it, i) => {
        const k = eo(lin(t, it.at, it.at + 0.4));
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 20, opacity: lin(t, it.at, it.at + 0.15), transform: `translateX(${(1 - k) * -220}px)` }}>
            <div style={{ width: 10, height: 92, background: MS.gold, borderRadius: 5, marginRight: 22, transform: `scaleY(${eo(lin(t, it.at + 0.1, it.at + 0.45))})` }} />
            <div style={{ background: "rgba(8,12,10,0.78)", padding: "14px 28px 16px", borderRadius: 14 }}>
              {it.sub && <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 26, letterSpacing: "0.22em", color: MS.gold }}>{it.sub}</div>}
              <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 58, color: MS.white, lineHeight: 1.1 }}>{it.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Stamp: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1), strike = n(f.strikeAt, NEVER);
  if (t < at || t > until) return null;
  const k = lin(t, at, at + 0.16), ks = eo(lin(t, strike, strike + 0.22)), drop = io(lin(t, strike + 0.55, strike + 1.0));
  const shake = t > at + 0.16 && t < at + 0.4 ? Math.sin((t - at) * 90) * 5 * (1 - lin(t, at + 0.16, at + 0.4)) : 0;
  const lines = s(f.text).split("|");
  return (
    <div style={{ position: "absolute", left: 80, right: 170, top: n(f.y, 620), display: "flex", justifyContent: "center", opacity: k * (1 - drop), transform: `translate(${shake}px, ${drop * 520}px) rotate(${-7 + drop * 24}deg) scale(${mix(2.3, 1, eo(k))})` }}>
      <div style={{ position: "relative", border: `10px solid ${MS.red}`, borderRadius: 18, padding: "18px 38px 22px", background: "rgba(10,10,10,0.55)" }}>
        {lines.map((l, i) => <div key={i} style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 76, letterSpacing: "0.04em", lineHeight: 1.08, color: "#F2545B", textAlign: "center", whiteSpace: "nowrap" }}>{l}</div>)}
        <div style={{ position: "absolute", left: -30, top: "50%", height: 16, width: `calc(${ks * 100}% + ${ks * 60}px)`, background: MS.white, borderRadius: 8, transform: "rotate(-4deg)", boxShadow: "0 4px 14px rgba(0,0,0,0.6)" }} />
      </div>
    </div>
  );
};

const Reel: React.FC<{ size: number; rot: number }> = ({ size, rot }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ transform: `rotate(${rot}deg)` }}>
    <circle r={46} fill="none" stroke={MS.gold} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={Math.cos((i * 72 * Math.PI) / 180) * 26} cy={Math.sin((i * 72 * Math.PI) / 180) * 26} r={10} fill={MS.gold} opacity={0.85} />)}
    <circle r={6} fill={MS.gold} />
  </svg>
);

/** the hidden-title card: flips in blank (reel + blocks), flips to the poster at `flipAt`, then the title slams in */
const Card: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1), flip = n(f.flipAt, NEVER);
  if (t < at || t > until) return null;
  const w = n(f.w, 520), h = Math.round(w * 1.4), top = n(f.y, 330), left = n(f.x, (1080 - w) / 2);
  const kin = eo(lin(t, at, at + 0.45)), kf = io(lin(t, flip, flip + 0.5));
  const angle = (1 - kin) * -90 + kf * 180, front = angle < 90;
  const out = 1 - lin(t, until - 0.2, until);
  const float = Math.sin(t * 2.2) * 8;
  const title = s(f.title), ta = flip + 0.42, kt = lin(t, ta, ta + 0.14);
  const sc = w / 520;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {f.tag && front ? <div style={{ position: "absolute", left: 0, right: 0, top: top - 74, textAlign: "center", fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.34em", color: MS.gold, textShadow: TS, opacity: lin(t, at + 0.3, at + 0.6) }}>{s(f.tag)}</div> : null}
      <div style={{ position: "absolute", left, top: top + float * (1 - kf), width: w, height: h, perspective: 1600 }}>
        <div style={{ width: w, height: h, transform: `rotateY(${front ? angle : angle - 180}deg) scale(${1 + 0.08 * Math.sin(kf * Math.PI)})`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", borderRadius: 22 }}>
          {front ? (
            <div style={{ width: w, height: h, borderRadius: 22, background: "linear-gradient(160deg, #1B2A24 0%, #0C1512 100%)", border: `5px solid ${MS.gold}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46 * sc }}>
              <Reel size={210 * sc} rot={t * 120} />
              <div style={{ display: "flex", gap: 16 * sc }}>
                {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 62 * sc, height: 84 * sc, borderRadius: 10, background: MS.gold, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 5 - i * 0.9)) }} />)}
              </div>
            </div>
          ) : (
            <Poster src={s(f.poster)} w={w} radius={22} />
          )}
        </div>
      </div>
      {title && t >= ta ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: n(f.titleY, top + h + 30), textAlign: "center" }}>
          <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: n(f.titleSize, 230), lineHeight: 1, letterSpacing: "0.02em", color: MS.white, textShadow: TS, opacity: kt, transform: `scale(${mix(2.4, 1, eo(kt))})` }}>{title}</div>
          {f.sub ? <div style={{ marginTop: 16, fontFamily: MS.font, fontWeight: 700, fontSize: 40, color: MS.gold, textShadow: TS, opacity: lin(t, ta + 0.4, ta + 0.7), transform: `translateY(${(1 - eo(lin(t, ta + 0.4, ta + 0.8))) * 18}px)` }}>{s(f.sub)}</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** small route bar at the top: start flag, dotted line through a red stretch, a moving dot */
const Route: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  if (t < at || t > until) return null;
  const p = mix(n(f.p0, 0.1), n(f.p1, 0.7), lin(t, at, until)), k = inOut(t, at, until, 0.35, 0.2);
  const x0 = 110, x1 = 890, y = n(f.y, 290), N = 26;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
      <rect x={60} y={y - 62} width={880} height={124} rx={26} fill="rgba(8,12,10,0.72)" />
      <rect x={mix(x0, x1, 0.22)} y={y - 22} width={(x1 - x0) * 0.56} height={44} rx={10} fill={ENEMY} opacity={0.55} />
      {Array.from({ length: N }).map((_, i) => {
        const q = i / (N - 1);
        return <circle key={i} cx={mix(x0, x1, q)} cy={y} r={q <= p ? 7 : 5} fill={q <= p ? MS.gold : "rgba(255,255,255,0.45)"} />;
      })}
      <circle cx={x0} cy={y} r={16} fill={KHAKI} stroke="#fff" strokeWidth={4} />
      <circle cx={x1} cy={y} r={16} fill="none" stroke="#fff" strokeWidth={4} />
      <circle cx={x1} cy={y} r={6} fill="#fff" />
      <circle cx={mix(x0, x1, p)} cy={y} r={15 + 3 * Math.sin(t * 9)} fill={MS.gold} stroke="#fff" strokeWidth={4} />
      <text x={mix(x0, x1, 0.5)} y={y - 32} textAnchor="middle" fontFamily={MS.font} fontWeight={800} fontSize={22} letterSpacing={5} fill="#fff" opacity={0.9}>ENEMY TERRITORY</text>
    </svg>
  );
};

const Typed: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  if (t < at || t > until) return null;
  const lines = arr<{ at: number; text: string }>(f.lines), cps = n(f.cps, 30);
  return (
    <div style={{ position: "absolute", left: 80, right: 170, top: n(f.y, 1150), opacity: 1 - lin(t, until - 0.18, until) }}>
      {lines.map((l, i) => {
        if (t < l.at) return null;
        const plain = l.text.replace(/\*/g, ""), shown = Math.min(plain.length, Math.floor((t - l.at) * cps));
        // keep the * marks balanced while typing
        let out = "", c = 0;
        for (const ch of l.text) { if (ch === "*") { out += ch; continue; } if (c >= shown) break; out += ch; c++; }
        if ((out.match(/\*/g) ?? []).length % 2) out += "*";
        const typing = shown < plain.length;
        return (
          <div key={i} style={{ fontFamily: MS.font, fontWeight: 900, fontSize: n(f.size, 66), lineHeight: 1.14, color: MS.white, textShadow: TS, marginBottom: 14 }}>
            <Rich text={out} />{typing && <span style={{ color: MS.gold }}>▌</span>}
          </div>
        );
      })}
    </div>
  );
};

const Scissors: React.FC<{ size: number; open: number; color?: string }> = ({ size, open, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {[-1, 1].map((d) => (
      <g key={d} transform={`rotate(${d * (8 + open * 20)})`}>
        <line x1={-4} y1={0} x2={44} y2={0} stroke={color} strokeWidth={9} strokeLinecap="round" />
        <circle cx={-22} cy={d * 14} r={13} fill="none" stroke={color} strokeWidth={8} />
      </g>
    ))}
  </svg>
);

/** camera viewfinder: REC dot, a timer that never stops, and a "0 CUTS" badge */
const Rec: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1), cutAt = n(f.cutAt, NEVER), noteAt = n(f.noteAt, NEVER);
  if (t < at || t > until) return null;
  const k = inOut(t, at, until, 0.25, 0.2);
  const sec = Math.floor(n(f.toSec, 7140) * Math.pow(lin(t, at + 0.2, until - 0.3), 1.6));
  const tc = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((v) => String(v).padStart(2, "0")).join(":");
  const kc = pop(t, cutAt), kx = eo(lin(t, cutAt + 0.3, cutAt + 0.55));
  const corner = (x: number, y: number, sx: number, sy: number) => <path key={`${x}${y}`} d={`M ${x} ${y + sy * 70} L ${x} ${y} L ${x + sx * 70} ${y}`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.85} />;
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {corner(70, 235, 1, 1)}{corner(930, 235, -1, 1)}{corner(70, 1430, 1, -1)}{corner(930, 1430, -1, -1)}
      </svg>
      <div style={{ position: "absolute", left: 104, top: 262, display: "flex", alignItems: "center", gap: 16, background: "rgba(0,0,0,0.55)", padding: "10px 22px", borderRadius: 12 }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: "#FF3B30", opacity: Math.sin(t * 6) > -0.3 ? 1 : 0.25 }} />
        <div style={{ fontFamily: MS.font, fontWeight: 800, fontSize: 36, color: "#fff", letterSpacing: "0.08em" }}>REC</div>
        <div style={{ fontFamily: "'Roboto Mono', 'DejaVu Sans Mono', monospace", fontWeight: 700, fontSize: 40, color: "#fff", marginLeft: 12, width: 210 }}>{tc}</div>
      </div>
      {t >= cutAt && (
        <div style={{ position: "absolute", left: 80, top: 1130, display: "flex", alignItems: "center", gap: 26, transform: `scale(${0.5 + 0.5 * kc})`, transformOrigin: "0% 50%", opacity: lin(t, cutAt, cutAt + 0.1) }}>
          <div style={{ position: "relative", width: 150, height: 150, borderRadius: 75, background: "rgba(8,12,10,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Scissors size={104} open={1 - kx} />
            <div style={{ position: "absolute", left: 6, top: 68, width: 138 * kx, height: 13, background: MS.red, borderRadius: 7, transform: "rotate(-38deg)", transformOrigin: "50% 50%" }} />
          </div>
          <div>
            <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 112, lineHeight: 1, color: MS.white, textShadow: TS }}><span style={{ color: MS.gold }}>0</span> CUTS</div>
            <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 40, color: MS.white, textShadow: TS, marginTop: 10, opacity: lin(t, noteAt, noteAt + 0.3), transform: `translateY(${(1 - eo(lin(t, noteAt, noteAt + 0.35))) * 16}px)` }}>{s(f.note, "Start to end, it feels like one take")}</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Bubbles: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  if (t < at || t > until) return null;
  const items = arr<{ at: number; x: number; y: number; w: number; side?: number; heart?: boolean }>(f.items);
  return (
    <AbsoluteFill style={{ opacity: 1 - lin(t, until - 0.2, until) }}>
      {items.map((b, i) => {
        const k = pop(t, b.at), side = b.side ?? 1, bob = Math.sin(t * 2.4 + i * 1.7) * 6;
        const typing = t < b.at + 0.9;
        return (
          <div key={i} style={{ position: "absolute", left: b.x, top: b.y + bob, width: b.w, opacity: lin(t, b.at, b.at + 0.1), transform: `scale(${k})`, transformOrigin: side > 0 ? "0% 100%" : "100% 100%" }}>
            <div style={{ background: side > 0 ? "#FFFFFF" : MS.gold, borderRadius: 34, borderBottomLeftRadius: side > 0 ? 6 : 34, borderBottomRightRadius: side > 0 ? 34 : 6, padding: "26px 30px", boxShadow: "0 14px 34px rgba(0,0,0,0.45)", minHeight: 44 }}>
              {typing ? (
                <div style={{ display: "flex", gap: 12, height: 44, alignItems: "center" }}>{[0, 1, 2].map((d) => <div key={d} style={{ width: 18, height: 18, borderRadius: 9, background: "#555", transform: `translateY(${Math.sin(t * 12 - d * 0.9) * 7}px)` }} />)}</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ height: 16, borderRadius: 8, background: "rgba(0,0,0,0.55)", width: `${eo(lin(t, b.at + 0.9, b.at + 1.2)) * 100}%` }} />
                  <div style={{ height: 16, borderRadius: 8, background: "rgba(0,0,0,0.35)", width: `${eo(lin(t, b.at + 1.0, b.at + 1.35)) * (55 + rnd(i, 3) * 30)}%` }} />
                </div>
              )}
            </div>
            {b.heart && <div style={{ position: "absolute", right: -14, top: -22, fontSize: 50, transform: `scale(${pop(t, b.at + 1.3)})` }}>❤️</div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── full-screen drawn panels ───
/** panels wipe in as a growing circle and leave with a quick fade */
const Panel: React.FC<{ f: Fx; dur: number; bg: string; children: React.ReactNode; ox?: number; oy?: number }> = ({ f, dur, bg, children, ox = 540, oy = 900 }) => {
  const t = useT();
  const at = n(f.at, 0), until = n(f.until, dur + 1);
  if (t < at || t > until) return null;
  const k = io(lin(t, at, at + 0.5));
  return (
    <AbsoluteFill style={{ background: bg, clipPath: k < 1 ? `circle(${k * 2300}px at ${ox}px ${oy}px)` : undefined, opacity: f.hold ? 1 : 1 - lin(t, until - 0.2, until) }}>
      {children}
    </AbsoluteFill>
  );
};

const A = { x: 230, y: 1330 }, B = { x: 780, y: 640 };
const bez = (p: number) => {
  const P = [A, { x: 230, y: 880 }, { x: 780, y: 1090 }, B], q = 1 - p;
  return { x: q * q * q * P[0].x + 3 * q * q * p * P[1].x + 3 * q * p * p * P[2].x + p * p * p * P[3].x, y: q * q * q * P[0].y + 3 * q * q * p * P[1].y + 3 * q * p * p * P[2].y + p * p * p * P[3].y };
};
const Envelope: React.FC<{ w: number; urgent: number }> = ({ w, urgent }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 100 70" style={{ overflow: "visible" }}>
    <rect x={2} y={2} width={96} height={66} rx={6} fill="#FBF3DC" stroke={INK} strokeWidth={3} />
    <path d="M 2 6 L 50 40 L 98 6" fill="none" stroke={INK} strokeWidth={3} />
    <circle cx={50} cy={42} r={9} fill={ENEMY} />
    {urgent > 0 && (
      <g transform={`translate(50 14) rotate(-10) scale(${mix(2.2, 1, eo(urgent))})`} opacity={Math.min(1, urgent * 3)}>
        <rect x={-34} y={-11} width={68} height={22} rx={4} fill="#FBF3DC" stroke={ENEMY} strokeWidth={3} />
        <text x={0} y={6} textAnchor="middle" fontFamily={MS.font} fontWeight={900} fontSize={15} fill={ENEMY} letterSpacing={1.5}>URGENT</text>
      </g>
    )}
  </svg>
);
const Pin: React.FC<{ x: number; y: number; k: number; label: string; color: string; left?: boolean }> = ({ x, y, k, label, color, left }) => (
  <g transform={`translate(${x} ${y - (1 - Math.min(1, k)) * 420})`} opacity={Math.min(1, k * 4)}>
    <ellipse cx={0} cy={6} rx={34 * Math.min(1, k)} ry={10} fill="rgba(0,0,0,0.25)" />
    <g transform={`scale(${1.35 * (k > 0.99 ? 1 : 1 + (1 - k) * 0.2)})`}>
      <path d="M 0 0 C -44 -52 -40 -108 0 -108 C 40 -108 44 -52 0 0 Z" fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-70} r={15} fill="#FBF3DC" />
    </g>
    <text x={0} y={62} textAnchor="middle" fontFamily={MS.font} fontWeight={900} fontSize={46} fill={INK}>{label}</text>
  </g>
);

const MapPanel: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const pinA = n(f.pinA, NEVER), pinB = n(f.pinB, NEVER), env = n(f.envAt, NEVER), urgent = n(f.urgentAt, NEVER), arc = n(f.arcAt, NEVER);
  const flood = n(f.floodAt, NEVER), wire = n(f.wireAt, NEVER), label = n(f.labelAt, NEVER), route = n(f.routeAt, NEVER);
  const kf = eo(lin(t, flood, flood + 0.9)), kw = lin(t, wire, wire + 0.8), kl = pop(t, label), kr = lin(t, route, route + n(f.routeLen, 2.5)) * n(f.routeTo, 0.42);
  const ka = lin(t, arc, arc + 1.1), ke = pop(t, env);
  const N = 44, ep = route < NEVER / 2 && t > route ? bez(kr) : { x: A.x + 215, y: A.y - 20 };
  const wob = Math.sin(t * 7) * (ke >= 1 ? 5 : 0);
  const wirePath = (y0: number) => Array.from({ length: 13 }).map((_, i) => `${i ? "L" : "M"} ${80 + i * 78} ${y0 + (i % 2 ? -26 : 26) - i * 22}`).join(" ");
  return (
    <Panel f={f} dur={dur} bg={PAPER} ox={n(f.ox, 540)} oy={n(f.oy, 900)}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="mapv" cx="50%" cy="46%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#5A3D1A" stopOpacity={0.35} /></radialGradient>
          <pattern id="hatch" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width={22} height={22} fill={ENEMY} opacity={0.72} /><line x1={0} y1={0} x2={0} y2={22} stroke="#7E130E" strokeWidth={7} opacity={0.55} /></pattern>
          <clipPath id="floodc"><circle cx={540} cy={930} r={kf * 430} /></clipPath>
        </defs>
        {Array.from({ length: 13 }).map((_, i) => <line key={`g${i}`} x1={0} y1={i * 160} x2={1080} y2={i * 160} stroke={INK} strokeWidth={1.5} opacity={0.1} />)}
        {Array.from({ length: 8 }).map((_, i) => <line key={`v${i}`} x1={i * 160} y1={0} x2={i * 160} y2={1920} stroke={INK} strokeWidth={1.5} opacity={0.1} />)}
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={`c${i}`} cx={330 + i * 20} cy={1520 - i * 12} rx={320 - i * 55} ry={170 - i * 30} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.16} />)}
        {[0, 1, 2, 3].map((i) => <ellipse key={`d${i}`} cx={800 - i * 14} cy={300 + i * 8} rx={270 - i * 55} ry={140 - i * 28} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.16} />)}
        <path d="M -20 1420 L 120 1380 L 200 1440 L 330 1390 L 420 1450 L 560 1400 L 640 1470 L 1100 1420" fill="none" stroke={KHAKI} strokeWidth={12} strokeLinejoin="round" opacity={0.75} />
        <path d="M -20 380 L 150 330 L 260 390 L 420 320 L 520 380 L 700 330 L 1100 300" fill="none" stroke={KHAKI} strokeWidth={12} strokeLinejoin="round" opacity={0.75} />
        {/* enemy ground */}
        <g clipPath="url(#floodc)">
          <path d="M -40 1180 C 200 1090 320 1230 560 1150 C 780 1080 900 1170 1120 1050 L 1120 730 C 900 810 760 690 540 750 C 320 810 180 710 -40 790 Z" fill="url(#hatch)" />
        </g>
        {kw > 0 && [1215, 850].map((y0, i) => (
          <g key={`w${i}`}>
            <path d={wirePath(y0)} fill="none" stroke={INK} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lin(kw, i * 0.25, 0.75 + i * 0.25)} />
            {Array.from({ length: 12 }).map((_, j) => lin(kw, i * 0.25, 0.75 + i * 0.25) > (j + 0.5) / 12 && <path key={j} d={`M ${119 + j * 78 - 12} ${y0 - j * 22 - 11 - 12} l 24 24 m 0 -24 l -24 24`} stroke={INK} strokeWidth={5} />)}
          </g>
        ))}
        {/* planned line A → B */}
        {ka > 0 && <path d={`M ${A.x} ${A.y - 60} C 230 880 780 1090 ${B.x} ${B.y + 10}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 26" opacity={route < NEVER / 2 && t > route ? 0.35 : 0.8} pathLength={undefined} style={{ clipPath: `inset(${(1 - ka) * 100}% 0 0 0)` }} />}
        {/* the route actually walked */}
        {kr > 0 && Array.from({ length: N }).map((_, i) => {
          const q = (i / (N - 1)) * n(f.routeTo, 0.42);
          if (q > kr) return null;
          const p = bez(q);
          return <circle key={`r${i}`} cx={p.x} cy={p.y - 30 * (1 - q)} r={9} fill={MS.gold} stroke={INK} strokeWidth={4} />;
        })}
        <Pin x={A.x} y={A.y} k={pinA < NEVER / 2 ? pop(t, pinA, 0.45) : 0} label="CAMP A" color={KHAKI} />
        <Pin x={B.x} y={B.y} k={pinB < NEVER / 2 ? pop(t, pinB, 0.45) : 0} label="CAMP B" color="#2F6F8F" left />
        {kl > 0 && (
          <g transform={`translate(540 945) rotate(-9) scale(${kl})`}>
            <rect x={-330} y={-62} width={660} height={124} rx={14} fill="#FBF3DC" stroke={ENEMY} strokeWidth={9} />
            <text x={0} y={20} textAnchor="middle" fontFamily={MS.font} fontWeight={900} fontSize={60} fill={ENEMY} letterSpacing={3}>ENEMY TERRITORY</text>
          </g>
        )}
        <rect width={1080} height={1920} fill="url(#mapv)" />
      </svg>
      {ke > 0 && (
        <div style={{ position: "absolute", left: ep.x - 110, top: ep.y - 110 + wob, transform: `scale(${ke}) rotate(${-6 + Math.sin(t * 3) * 3}deg)`, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))" }}>
          <Envelope w={220} urgent={lin(t, urgent, urgent + 0.2)} />
        </div>
      )}
    </Panel>
  );
};

const Soldier: React.FC<{ x: number; y: number; k: number; red: number }> = ({ x, y, k, red }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(${red * 82})`} opacity={1 - red * 0.35}>
    <rect x={-13} y={-4} width={26} height={36} rx={9} fill={red > 0.5 ? ENEMY : KHAKI} />
    <circle cx={0} cy={-16} r={10} fill={red > 0.5 ? "#8E1F18" : "#C9A77A"} />
    <path d="M -17 -17 Q 0 -38 17 -17 Z" fill={red > 0.5 ? "#6E1611" : "#4A4A28"} />
  </g>
);

/** the letter opens ("STOP THE ATTACK"), then the men who depend on it are counted, then fall */
const StakesPanel: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const open = n(f.openAt, 0.2), text = n(f.textAt, 0.7), count = n(f.countAt, 1.6), countLen = n(f.countLen, 1.2), fall = n(f.fallAt, NEVER);
  const ko = eo(lin(t, open, open + 0.45)), kc = lin(t, count, count + countLen), total = n(f.total, 1600);
  const cols = 14, rows = 8, shown = Math.floor(kc * cols * rows);
  const num = Math.round(total * eo(kc)).toLocaleString("en-US");
  const kfall = lin(t, fall, fall + 0.9);
  return (
    <Panel f={f} dur={dur} bg={PAPER} ox={n(f.ox, 350)} oy={n(f.oy, 1080)}>
      <div style={{ position: "absolute", left: 90, right: 170, top: 262, transform: `scaleY(${ko})`, transformOrigin: "50% 0%", background: "#FBF3DC", border: `4px solid ${INK}`, borderRadius: 10, padding: "30px 36px 36px", boxShadow: "0 16px 30px rgba(60,40,10,0.3)" }}>
        <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 28, letterSpacing: "0.3em", color: INK, opacity: 0.7 }}>THE MESSAGE</div>
        <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 92, lineHeight: 1.02, color: ENEMY, marginTop: 12, opacity: lin(t, text, text + 0.1), transform: `scale(${mix(1.5, 1, eo(lin(t, text, text + 0.2)))})`, transformOrigin: "0% 50%" }}>STOP THE ATTACK</div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 660, opacity: lin(t, count - 0.2, count) }}>
        <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 190, lineHeight: 1, color: kfall > 0.3 ? ENEMY : INK }}>{num}</div>
        <div style={{ fontFamily: MS.font, fontWeight: 800, fontSize: 46, color: INK, marginTop: 4 }}>{kfall > 0.3 ? s(f.after, "lives lost if it's late") : s(f.label, "soldiers' lives")}</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          if (i >= shown) return null;
          const c = i % cols, r = Math.floor(i / cols);
          const order = (c + r * 0.6 + rnd(i, 5) * 2) / (cols + rows * 0.6 + 2);
          return <Soldier key={i} x={118 + c * 60} y={1010 + r * 56} k={Math.min(1, (kc * cols * rows - i) / 6)} red={lin(kfall, order * 0.8, order * 0.8 + 0.2)} />;
        })}
      </svg>
    </Panel>
  );
};

const Strip: React.FC<{ y: number; h: number; children: React.ReactNode; holes: number; shift: number }> = ({ y, h, children, holes, shift }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: h, background: "#15110D", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.6)" }}>
    {[14, h - 34].map((hy) => Array.from({ length: holes + 2 }).map((_, i) => <div key={`${hy}-${i}`} style={{ position: "absolute", left: i * (1080 / holes) - (shift % (1080 / holes)), top: hy, width: 30, height: 20, borderRadius: 5, background: NIGHT }} />))}
    {children}
  </div>
);

/** a normal film is cut into shots (snip, snip); this one is a single strip that never breaks */
const StripsPanel: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0), cut = n(f.cutAt, 0.7), one = n(f.oneAt, 2.2), big = n(f.bigAt, one + 0.5);
  const cols = ["#5B7A8C", "#8C6B4A", "#4F6B4A", "#8C4A4A", "#6B5B8C", "#7A7A4A"];
  const fw = 250, shift = (t - at) * 40, shift2 = Math.max(0, t - one) * 330;
  const k2 = eo(lin(t, one, one + 0.5)), kb = lin(t, big, big + 0.14);
  return (
    <Panel f={f} dur={dur} bg={NIGHT} ox={540} oy={n(f.oy, 700)}>
      <div style={{ position: "absolute", left: 80, top: 262, fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.26em", color: MS.soft, opacity: lin(t, at + 0.2, at + 0.5) }}>A NORMAL FILM</div>
      <Strip y={320} h={300} holes={18} shift={shift}>
        {cols.map((c, i) => {
          const ci = cut + i * 0.22, sep = eo(lin(t, ci, ci + 0.25)) * 26;
          return (
            <div key={i} style={{ position: "absolute", left: -40 + i * (fw + 14) - shift + (i - 2) * sep, top: 48, width: fw, height: 204, borderRadius: 8, background: `linear-gradient(170deg, ${c} 0%, #1c1c1c 140%)`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60 + rnd(i, 2) * 50, background: "rgba(0,0,0,0.35)", borderTopLeftRadius: 80 * rnd(i, 1), borderTopRightRadius: 90 * rnd(i, 4) }} />
              <div style={{ position: "absolute", left: 30 + rnd(i, 7) * 120, top: 36 + rnd(i, 8) * 30, width: 44, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.35)" }} />
            </div>
          );
        })}
      </Strip>
      {[1, 2, 3].map((i) => {
        const ci = cut + i * 0.22, k = lin(t, ci - 0.12, ci + 0.3);
        if (k <= 0 || k >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: -40 + i * (fw + 14) - shift - 7 - 55, top: 320 + 95 - (1 - eo(lin(t, ci - 0.12, ci))) * 160, transform: "rotate(90deg)", opacity: 1 - lin(t, ci + 0.15, ci + 0.3) }}>
            <Scissors size={110} open={1 - lin(t, ci - 0.04, ci + 0.04)} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 80, top: 640, fontFamily: MS.font, fontWeight: 800, fontSize: 40, color: MS.red, opacity: lin(t, cut + 0.5, cut + 0.8) }}>cut · cut · cut · cut</div>
      <div style={{ position: "absolute", left: 80, top: 790, fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.26em", color: MS.gold, opacity: k2 }}>THIS FILM</div>
      <div style={{ opacity: k2, transform: `translateX(${(1 - k2) * 1080}px)` }}>
        <Strip y={848} h={300} holes={18} shift={shift2}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 48, height: 204, background: "linear-gradient(180deg, #9DB2B0 0%, #C8C2A4 55%, #6B5B3A 56%, #4A3C24 100%)", overflow: "hidden" }}>
            <svg width={1080} height={204} style={{ position: "absolute" }}>
              {Array.from({ length: 9 }).map((_, i) => {
                const x = ((i * 190 - shift2 * 0.5) % 1700 + 1700) % 1700 - 200;
                return <path key={`h${i}`} d={`M ${x} 115 q 60 -${30 + rnd(i, 1) * 40} 150 0 Z`} fill="#8A8566" opacity={0.7} />;
              })}
              {Array.from({ length: 12 }).map((_, i) => {
                const x = ((i * 150 - shift2) % 1800 + 1800) % 1800 - 300;
                return <g key={`p${i}`}><line x1={x} y1={70 + rnd(i, 3) * 20} x2={x + 8} y2={150} stroke="#2E2416" strokeWidth={6} /><path d={`M ${x - 40} 150 q 50 -26 110 0 Z`} fill="#3A2E1C" /></g>;
              })}
              <g transform={`translate(${300 + Math.sin(t * 2) * 14} ${150 + Math.abs(Math.sin(t * 13)) * -10})`}>
                <rect x={-11} y={-44} width={22} height={34} rx={8} fill="#3F3F22" />
                <circle cx={0} cy={-54} r={10} fill="#C9A77A" /><path d="M -15 -55 Q 0 -74 15 -55 Z" fill="#2E2E18" />
                <line x1={-4} y1={-10} x2={-4 + Math.sin(t * 13) * 16} y2={8} stroke="#3F3F22" strokeWidth={8} strokeLinecap="round" />
                <line x1={4} y1={-10} x2={4 - Math.sin(t * 13) * 16} y2={8} stroke="#3F3F22" strokeWidth={8} strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </Strip>
      </div>
      {t >= big && (
        <div style={{ position: "absolute", left: 80, right: 170, top: 1180 }}>
          <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 144, whiteSpace: "nowrap", lineHeight: 1, color: MS.gold, opacity: kb, transform: `scale(${mix(2, 1, eo(kb))})`, transformOrigin: "0% 50%" }}>ONE SHOT</div>
          <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 42, color: MS.white, marginTop: 14, opacity: lin(t, big + 0.4, big + 0.7) }}>{s(f.note, "No cuts you can see")}</div>
        </div>
      )}
    </Panel>
  );
};

const Statue: React.FC<{ x: number; y: number; k: number; shine: number }> = ({ x, y, k, shine }) => (
  <g transform={`translate(${x} ${y - (1 - Math.min(k, 1)) * 1100}) scale(${1.45 * (k > 1 ? 1 + (k - 1) * 0.6 : 1)}, ${1.45 * (k > 1 ? 1 - (k - 1) * 0.9 : 1)})`}>
    <defs><linearGradient id="gold" x1="0" x2="1"><stop offset="0%" stopColor="#B8862B" /><stop offset="45%" stopColor="#FFE9A8" /><stop offset="100%" stopColor="#B8862B" /></linearGradient></defs>
    <ellipse cx={0} cy={0} rx={78} ry={16} fill="rgba(0,0,0,0.5)" />
    <rect x={-64} y={-44} width={128} height={44} rx={8} fill="#1b1b1b" stroke="url(#gold)" strokeWidth={4} />
    <rect x={-46} y={-66} width={92} height={24} rx={6} fill="url(#gold)" />
    <path d="M -22 -66 L -30 -210 Q -34 -262 0 -270 Q 34 -262 30 -210 L 22 -66 Z" fill="url(#gold)" />
    <circle cx={0} cy={-300} r={30} fill="url(#gold)" />
    <rect x={-5} y={-250} width={10} height={170} rx={5} fill="#8A6420" opacity={0.6} />
    <rect x={-60 + shine * 120} y={-330} width={16} height={290} fill="#fff" opacity={0.35 * Math.sin(Math.min(1, Math.max(0, shine)) * Math.PI)} transform="skewX(-14)" />
  </g>
);
const Spark: React.FC<{ x: number; y: number; k: number; r: number }> = ({ x, y, k, r }) => (
  <path transform={`translate(${x} ${y}) scale(${k * r}) rotate(${k * 90})`} d="M 0 -10 Q 1.5 -1.5 10 0 Q 1.5 1.5 0 10 Q -1.5 1.5 -10 0 Q -1.5 -1.5 0 -10 Z" fill="#FFE9A8" />
);

const AwardsPanel: React.FC<{ f: Fx; dur: number }> = ({ f, dur }) => {
  const t = useT();
  const at = n(f.at, 0);
  const items = arr<{ at: number; label: string }>(f.items), xs = [190, 500, 810];
  const landed = items.filter((it) => t >= it.at + 0.3).length;
  const kn = items.length ? pop(t, (items[Math.max(0, landed - 1)]?.at ?? 0) + 0.3, 0.25) : 1;
  return (
    <Panel f={f} dur={dur} bg="radial-gradient(ellipse at 50% 45%, #2A2210 0%, #0B0F0D 70%)" ox={540} oy={900}>
      <div style={{ position: "absolute", left: 80, right: 170, top: 262, fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.26em", color: MS.gold, opacity: lin(t, at + 0.2, at + 0.5) }}>{s(f.kicker, "ACADEMY AWARDS · 2020")}</div>
      <div style={{ position: "absolute", left: 80, top: 320, display: "flex", alignItems: "baseline", gap: 26, opacity: lin(t, at + 0.25, at + 0.5) }}>
        <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 250, lineHeight: 1, color: MS.gold, transform: `scale(${landed ? 0.7 + 0.3 * kn : 1})`, transformOrigin: "50% 70%", width: 170, textAlign: "center" }}>{landed || ""}</div>
        <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 120, lineHeight: 1, color: MS.white }}>OSCARS</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {items.map((it, i) => {
          const k = lin(t, it.at, it.at + 0.3), sq = t > it.at + 0.3 && t < it.at + 0.5 ? 1 + Math.sin(lin(t, it.at + 0.3, it.at + 0.5) * Math.PI) * 0.12 : k;
          return k > 0 ? <Statue key={i} x={xs[i]} y={1190} k={sq} shine={lin(t, it.at + 0.5, it.at + 1.2)} /> : null;
        })}
        {items.map((it, i) => Array.from({ length: 5 }).map((_, j) => {
          const a = it.at + 0.3 + j * 0.13, k = Math.sin(lin(t, a, a + 0.7) * Math.PI);
          return k > 0 ? <Spark key={`${i}-${j}`} x={xs[i] + (rnd(i, j) - 0.5) * 230} y={720 + rnd(j, i + 3) * 400} k={k} r={2 + rnd(i + j, 9) * 2.4} /> : null;
        }))}
      </svg>
      {items.map((it, i) => (
        <div key={i} style={{ position: "absolute", left: xs[i] - 135, width: 270, top: 1240, textAlign: "center", fontFamily: MS.font, fontWeight: 800, fontSize: 34, lineHeight: 1.15, color: MS.white, opacity: lin(t, it.at + 0.35, it.at + 0.6), transform: `translateY(${(1 - eo(lin(t, it.at + 0.35, it.at + 0.7))) * 20}px)` }}>{it.label}</div>
      ))}
    </Panel>
  );
};

const FX: Record<string, React.FC<{ f: Fx; dur: number }>> = { words: Words, chips: Chips, stamp: Stamp, card: Card, route: Route, type: Typed, rec: Rec, bubbles: Bubbles, map: MapPanel, stakes: StakesPanel, strips: StripsPanel, awards: AwardsPanel, ...NOIR_FX };

const MsMix: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const cuts = arr<Cut>(props.cuts), fx = arr<Fx>(props.fx);
  const sw = props.swallow as { at: number; len?: number } | undefined;
  // the clip steps back (blur + dim) behind a card, and gets a soft band behind text
  const back = Math.max(0, ...fx.filter((f) => f.kind === "card" || f.kind === "bubbles").map((f) => inOut(t, n(f.at, 0), n(f.until, dur + 1), 0.4, 0.25) * n(f.back, 1)));
  const band = Math.max(0, ...fx.filter((f) => ["words", "type", "chips", "rec"].includes(f.kind) && f.dark !== true && n(f.y, 1190) > 900).map((f) => inOut(t, n(f.at, 0), n(f.until, dur + 1), 0.3, 0.2)));
  const ks = sw ? io(lin(t, sw.at, sw.at + (sw.len ?? 0.7))) : 1;
  const sc = mix(0.6, 1, ks);
  return (
    <AbsoluteFill style={{ background: (sw && ks < 1) || cuts.length === 0 ? "transparent" : "#000" }}>
      <AbsoluteFill style={{ transform: sw ? `translateY(${(1 - ks) * -170}px) scale(${sc})` : undefined, borderRadius: sw ? (1 - ks) * 90 : 0, overflow: "hidden", boxShadow: sw && ks < 1 ? `0 0 0 ${22 * (1 - ks)}px #0c0c0c, 0 0 0 ${28 * (1 - ks)}px #3a3a3a, 0 60px 120px rgba(0,0,0,0.6)` : undefined }}>
        <AbsoluteFill style={{ filter: back > 0.01 ? `blur(${back * 22}px) brightness(${1 - back * 0.6})` : undefined, transform: back > 0.01 ? `scale(${1 + back * 0.08})` : undefined }}>
          {cuts.map((c, i) => {
            const a = c.at ?? 0, b = i < cuts.length - 1 ? cuts[i + 1].at ?? dur : dur + 0.5;
            return (
              <Sequence key={i} from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps))} layout="none">
                <ClipLayer c={c} len={b - a} />
              </Sequence>
            );
          })}
        </AbsoluteFill>
        {band > 0 && ks >= 1 && <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 48%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.55) 76%, rgba(0,0,0,0.12) 92%, transparent 100%)", opacity: band * (1 - back) }} />}
      </AbsoluteFill>
      {fx.map((f, i) => {
        const C = FX[f.kind];
        return C ? <C key={i} f={f} dur={dur} /> : null;
      })}
    </AbsoluteFill>
  );
};

export const MOVIES_ANIM_SCENES = { msMix: MsMix };
