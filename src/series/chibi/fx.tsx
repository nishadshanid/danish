import React from "react";
import { Easing } from "remotion";
import { INK } from "./Puppet";

/* Cartoon FX for the chibi recaps: icon bubbles, impact bursts, speed lines, dust, dizzy stars, place tags. */

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const back = Easing.out(Easing.back(2.2));
const outC = Easing.out(Easing.cubic);
const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ── icons (drawn in a 100×100 box centred on 0,0) ─────────────────────── */
export type Icon = "?" | "!" | "heart" | "cube" | "anger" | "sweat" | "bulb" | "cards" | "shawarma" | "phone" | "broken" | "down" | "crown" | "flag" | "stars" | "eyeroll" | "fist" | "nuke" | "zzz" | "hammer" | "shield" | "green" | "loki" | "music" | "dots" | "x" | "check";

export const IconArt: React.FC<{ icon: Icon; t?: number }> = ({ icon, t = 0 }) => {
  const st = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (icon) {
    case "?":
      return <text x={0} y={34} textAnchor="middle" fontFamily="Bebas Neue" fontSize={104} fill="#E5333B" stroke={INK} strokeWidth={5} paintOrder="stroke">?</text>;
    case "!":
      return <text x={0} y={36} textAnchor="middle" fontFamily="Bebas Neue" fontSize={108} fill="#F7C21B" stroke={INK} strokeWidth={5} paintOrder="stroke">!</text>;
    case "x":
      return <path d="M-26,-26 L26,26 M26,-26 L-26,26" stroke="#E5333B" strokeWidth={16} strokeLinecap="round" />;
    case "check":
      return <path d="M-28,2 L-8,22 L30,-22" stroke="#3BAA5C" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    case "heart":
    case "broken":
      return (
        <g transform={`scale(${1 + Math.sin(t * 9) * 0.05})`}>
          <path d="M0,34 C-46,4 -44,-30 -20,-34 C-8,-36 0,-26 0,-18 C0,-26 8,-36 20,-34 C44,-30 46,4 0,34 Z" fill="#E5333B" {...st} />
          {icon === "broken" && <path d="M0,-18 L-8,-4 L6,6 L-4,20 L2,34" stroke={INK} strokeWidth={5} fill="none" />}
          <ellipse cx={-18} cy={-18} rx={8} ry={5} fill="#fff" opacity={0.6} transform="rotate(-30 -18 -18)" />
        </g>
      );
    case "cube":
      return (
        <g>
          <circle r={40} fill="#7FD8FF" opacity={0.35 + Math.sin(t * 6) * 0.1} />
          <path d="M0,-30 L28,-15 L28,17 L0,32 L-28,17 L-28,-15 Z" fill="#3FB8F5" {...st} />
          <path d="M-28,-15 L0,0 L28,-15 M0,0 L0,32" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M0,-30 L28,-15 L0,0 L-28,-15 Z" fill="#9BE6FF" />
        </g>
      );
    case "anger":
      return (
        <g fill="none" stroke="#E5333B" strokeWidth={9} strokeLinecap="round">
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M8,-30 Q8,-8 30,-8" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case "sweat":
      return <path d="M0,-34 C12,-12 24,4 24,16 A24,24 0 1,1 -24,16 C-24,4 -12,-12 0,-34 Z" fill="#7CCBFF" {...st} />;
    case "bulb":
      return (
        <g>
          <circle r={44} fill="#FFE27A" opacity={0.4} />
          <path d="M-20,12 C-36,-4 -30,-36 0,-36 C30,-36 36,-4 20,12 L18,22 L-18,22 Z" fill="#FFD43B" {...st} />
          <rect x={-16} y={22} width={32} height={14} rx={4} fill="#9AA0A8" {...st} />
        </g>
      );
    case "cards":
      return (
        <g>
          {[-14, 0, 14].map((x, i) => (
            <g key={x} transform={`translate(${x} 0) rotate(${(i - 1) * 14})`}>
              <rect x={-18} y={-28} width={36} height={52} rx={5} fill="#FFF8E7" {...st} strokeWidth={4} />
              <circle cx={0} cy={-6} r={8} fill={i === 1 ? "#2E57A8" : "#E5333B"} />
              {i === 2 && <path d="M8,10 q6,8 -2,14" stroke="#B3262E" strokeWidth={5} fill="none" />}
            </g>
          ))}
        </g>
      );
    case "shawarma":
      return (
        <g transform="rotate(-20)">
          <path d="M-14,-36 L14,-36 L20,30 Q0,40 -20,30 Z" fill="#F2D39B" {...st} />
          <path d="M-14,-36 Q0,-50 14,-36 Q0,-28 -14,-36 Z" fill="#8B5A2B" {...st} strokeWidth={4} />
          <path d="M-10,-30 L-6,-40 M0,-32 L2,-44 M8,-30 L10,-40" stroke="#5FA142" strokeWidth={5} />
          <path d="M-20,10 L20,0 M-20,22 L20,14" stroke="#D9A75A" strokeWidth={4} />
        </g>
      );
    case "phone":
      return (
        <g transform={`rotate(${Math.sin(t * 40) * 6})`}>
          <rect x={-20} y={-34} width={40} height={68} rx={8} fill="#2A2D35" {...st} />
          <rect x={-14} y={-24} width={28} height={40} rx={3} fill="#9BE6FF" />
          <path d="M-36,-20 q-8,10 0,20 M36,-20 q8,10 0,20" stroke={INK} strokeWidth={4} fill="none" />
        </g>
      );
    case "down":
      return <path d="M-14,-34 L14,-34 L14,0 L32,0 L0,34 L-32,0 L-14,0 Z" fill="#7B5BD6" {...st} />;
    case "crown":
      return <path d="M-34,20 L-34,-16 L-17,2 L0,-26 L17,2 L34,-16 L34,20 Z" fill="#F2B634" {...st} />;
    case "flag":
      return (
        <g>
          <line x1={-20} y1={-36} x2={-20} y2={36} stroke="#6B4A2A" strokeWidth={6} strokeLinecap="round" />
          <path d={`M-20,-34 Q4,${-42 + Math.sin(t * 8) * 4} 30,-30 L30,0 Q4,${-12 + Math.sin(t * 8 + 1) * 4} -20,-4 Z`} fill="#fff" {...st} strokeWidth={4} />
        </g>
      );
    case "stars":
      return (
        <g>
          {[0, 1, 2].map((i) => {
            const a = t * 5 + (i * Math.PI * 2) / 3;
            return <path key={i} transform={`translate(${Math.cos(a) * 30} ${Math.sin(a) * 10})`} d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="#FFD43B" stroke={INK} strokeWidth={3} />;
          })}
        </g>
      );
    case "eyeroll":
      return (
        <g>
          {[-18, 18].map((x) => (
            <g key={x}>
              <circle cx={x} cy={0} r={16} fill="#fff" stroke={INK} strokeWidth={4} />
              <circle cx={x + 4} cy={-9} r={6} fill={INK} />
            </g>
          ))}
        </g>
      );
    case "fist":
      return (
        <g>
          <rect x={-26} y={-20} width={52} height={40} rx={14} fill="#F6CFAE" {...st} />
          <path d="M-12,-20 L-12,0 M2,-20 L2,0 M16,-20 L16,0" stroke={INK} strokeWidth={4} />
        </g>
      );
    case "nuke":
      return (
        <g transform="rotate(-30)">
          <path d="M-10,-36 Q0,-50 10,-36 L10,26 L-10,26 Z" fill="#B8BEC8" {...st} />
          <path d="M-10,14 L-22,32 L-10,28 Z M10,14 L22,32 L10,28 Z" fill="#E5333B" {...st} strokeWidth={4} />
          <circle cx={0} cy={-8} r={7} fill="#F7C21B" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "zzz":
      return <text x={0} y={24} textAnchor="middle" fontFamily="Bebas Neue" fontSize={70} fill="#7B8AA8" stroke={INK} strokeWidth={3} paintOrder="stroke">ZZZ</text>;
    case "music":
      return <path d="M-10,24 A10,8 0 1,1 -10,23 M0,24 L0,-30 L26,-22 L26,14 A10,8 0 1,1 26,13" fill="#7B5BD6" {...st} strokeWidth={4} />;
    case "dots":
      return (
        <g>
          {[-24, 0, 24].map((x, i) => (
            <circle key={x} cx={x} cy={Math.sin(t * 8 - i) * 6} r={9} fill={INK} />
          ))}
        </g>
      );
    default:
      return null;
  }
};

/** Pop-in speech / thought bubble. (x, y) = bubble centre; (tx, ty) = tail tip (the speaker's mouth). */
export const Bubble: React.FC<{ t: number; at: number; until?: number; x: number; y: number; tx: number; ty: number; icon?: Icon; r?: number; thought?: boolean; children?: React.ReactNode; fill?: string }> = ({ t, at, until = 99, x, y, tx, ty, icon, r = 78, thought, children, fill = "#fff" }) => {
  if (t < at || t > until + 0.25) return null;
  const k = back(c01((t - at) / 0.32)) * (1 - outC(c01((t - until) / 0.2)));
  const wob = Math.sin((t - at) * 5) * 2;
  const ang = Math.atan2(ty - y, tx - x);
  const bx = x + Math.cos(ang) * r * 0.82, by = y + Math.sin(ang) * r * 0.82;
  const nx = -Math.sin(ang) * 20, ny = Math.cos(ang) * 20;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", zIndex: 40 }}>
      <g transform={`translate(${x} ${y}) scale(${k}) rotate(${wob}) translate(${-x} ${-y})`}>
        {thought ? (
          [0.35, 0.62].map((f, i) => <circle key={i} cx={x + (tx - x) * (0.7 + f * 0.3)} cy={y + (ty - y) * (0.7 + f * 0.3)} r={14 - i * 5} fill={fill} stroke={INK} strokeWidth={5} />)
        ) : (
          <path d={`M${bx + nx},${by + ny} L${x + (tx - x) * 0.92},${y + (ty - y) * 0.92} L${bx - nx},${by - ny} Z`} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        )}
        <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth={6} />
        {!thought && <path d={`M${bx + nx * 0.7},${by + ny * 0.7} L${bx - nx * 0.7},${by - ny * 0.7}`} stroke={fill} strokeWidth={10} />}
        <g transform={`translate(${x} ${y}) scale(${r / 78})`}>
          {icon && <IconArt icon={icon} t={t - at} />}
          {children}
        </g>
      </g>
    </svg>
  );
};

/** Comic impact burst (spiky star + ring) at (x, y) */
export const Burst: React.FC<{ t: number; at: number; x: number; y: number; r?: number; color?: string; len?: number; word?: string }> = ({ t, at, x, y, r = 120, color = "#FFD43B", len = 0.45, word }) => {
  const p = (t - at) / len;
  if (p < 0 || p > 1) return null;
  const k = back(c01(p * 3));
  const fade = 1 - c01((p - 0.6) / 0.4);
  const pts = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const rr = (i % 2 ? 0.5 : 1) * r * k * (0.85 + rnd(i, 3) * 0.3);
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", zIndex: 45, opacity: fade }}>
      <circle cx={x} cy={y} r={r * (0.6 + p * 1.2)} fill="none" stroke="#fff" strokeWidth={10 * (1 - p)} />
      <polygon points={pts} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {word && (
        <text x={x} y={y + r * 0.18} textAnchor="middle" fontFamily="Bebas Neue" fontSize={r * 0.62} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke" transform={`rotate(-8 ${x} ${y})`}>
          {word}
        </text>
      )}
    </svg>
  );
};

/** Speed lines behind a moving thing, pointing along (dx, dy) */
export const SpeedLines: React.FC<{ t: number; x: number; y: number; dx: number; dy: number; n?: number; len?: number; spread?: number; color?: string; on?: number }> = ({ t, x, y, dx, dy, n = 7, len = 220, spread = 90, color = "#fff", on = 1 }) => {
  if (on <= 0) return null;
  const m = Math.hypot(dx, dy) || 1;
  const ux = dx / m, uy = dy / m;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: on }}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i / (n - 1) - 0.5) * spread * 2;
        const jit = ((t * 7 + rnd(i, 1)) % 1) * 60;
        const L = len * (0.5 + rnd(i, 2) * 0.6);
        const sx = x - ux * (40 + jit) - uy * off, sy = y - uy * (40 + jit) + ux * off;
        return <line key={i} x1={sx} y1={sy} x2={sx - ux * L} y2={sy - uy * L} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={0.85} />;
      })}
    </svg>
  );
};

/** Dust puffs from a landing at (x, y) */
export const Dust: React.FC<{ t: number; at: number; x: number; y: number; w?: number; color?: string }> = ({ t, at, x, y, w = 1, color = "#E9DCCB" }) => {
  const p = (t - at) / 0.8;
  if (p < 0 || p > 1) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: 1 - p }}>
      {Array.from({ length: 10 }, (_, i) => {
        const s = i < 5 ? -1 : 1;
        const d = outC(p) * (90 + rnd(i, 4) * 120) * w;
        return <circle key={i} cx={x + s * d + s * 30} cy={y - outC(p) * (10 + rnd(i, 5) * 40)} r={(16 + rnd(i, 6) * 18) * w * (1 - p * 0.4)} fill={color} stroke={INK} strokeWidth={4} />;
      })}
    </svg>
  );
};

/** Place tag: a sticker label that slaps on (STUTTGART, NEW YORK …) */
export const PlaceTag: React.FC<{ t: number; at: number; text: string; x?: number; y?: number; until?: number; color?: string }> = ({ t, at, text, x = 540, y = 300, until = 99, color = "#F7C21B" }) => {
  if (t < at || t > until + 0.3) return null;
  const k = back(c01((t - at) / 0.3)) * (1 - outC(c01((t - until) / 0.25)));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(-4deg)`, background: color, border: `6px solid ${INK}`, borderRadius: 16, padding: "6px 30px 0", fontFamily: "Bebas Neue", fontSize: 76, letterSpacing: 3, color: INK, boxShadow: `8px 8px 0 ${INK}`, zIndex: 50, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

/** Glow ring that pulses (mind-control taps, cube) */
export const Glow: React.FC<{ x: number; y: number; r: number; color?: string; k?: number }> = ({ x, y, r, color = "127,216,255", k = 1 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${color},${0.75 * k}), rgba(${color},0))`, mixBlendMode: "screen", pointerEvents: "none" }} />
  );
