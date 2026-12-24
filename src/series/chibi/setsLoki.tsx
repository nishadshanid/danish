import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";

/* Loki S1 sets: Gobi desert, the retro TVA (orange / brown, tubes, clocks), Time Theater, Lamentis, the Void,
   the Citadel at the end of time. Ground line GY. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const Ground: React.FC<{ c: string; line?: string; y?: number }> = ({ c, line, y = GY }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect x={0} y={y} width={1080} height={1920 - y} fill={c} />
    {line && Array.from({ length: 12 }, (_, i) => <line key={i} x1={540 + (i * 120 - 660) * 0.35} y1={y} x2={(i * 120 - 660) * 1.6 + 540} y2={1920} stroke={line} strokeWidth={4} />)}
    <line x1={0} y1={y} x2={1080} y2={y} stroke={INK} strokeWidth={5} />
  </svg>
);
export const TVA_ORANGE = "#F28A2E", TVA_AMBER = "#FFB24A", TVA_BROWN = "#6E4E34";

/** Gobi desert: hot sky, dunes */
export const Gobi: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#7FB8E0" mid="#F4D8A8" low="#F6C68A" t={t} seed={41} n={5} />
    <div style={{ position: "absolute", left: 760, top: 420, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(closest-side, #FFF6D0, rgba(255,230,160,0))" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M-20,${GY - 160} Q200,${GY - 300} 460,${GY - 170} Q700,${GY - 60} 1100,${GY - 230} L1100,${GY} L-20,${GY} Z`} fill="#E6B278" stroke={INK} strokeWidth={5} />
      <path d={`M-20,${GY - 60} Q300,${GY - 170} 620,${GY - 70} Q860,${GY} 1100,${GY - 90} L1100,${GY} L-20,${GY} Z`} fill="#D99E62" stroke={INK} strokeWidth={5} />
    </svg>
    <Ground c="#E8B676" />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${rnd(i, 3) * 1000},${GY + 60 + rnd(i, 4) * 400} q40,-14 80,0`} stroke="#C98E54" strokeWidth={5} fill="none" />)}
    </svg>
  </AbsoluteFill>
);

/** the TVA office: brown walls, orange light strips, pneumatic tubes, big clocks, desks */
export const TVAOffice: React.FC<{ t: number; dim?: number }> = ({ t, dim = 0 }) => (
  <AbsoluteFill style={{ background: "#3E2E22", filter: dim ? `brightness(${1 - dim * 0.45})` : undefined }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1080} height={GY} fill="#5A4030" />
      {/* tall windows with amber city of time */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={40 + i * 260} y={300} width={220} height={620} rx={10} fill="#E0A04A" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 5 }, (_, k) => <rect key={k} x={60 + i * 260 + k * 40} y={700 - rnd(i * 5 + k, 7) * 300} width={30} height={240 + rnd(i * 5 + k, 7) * 300} fill="#B8783A" opacity={0.8} />)}
          <line x1={150 + i * 260} y1={300} x2={150 + i * 260} y2={920} stroke={INK} strokeWidth={5} />
          <line x1={40 + i * 260} y1={600} x2={260 + i * 260} y2={600} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* light strip */}
      <rect x={0} y={230} width={1080} height={30} fill={TVA_AMBER} stroke={INK} strokeWidth={5} />
      {/* clock */}
      <g transform="translate(540 150)">
        <circle r={62} fill="#F2E6C8" stroke={INK} strokeWidth={7} />
        <line x1={0} y1={0} x2={Math.sin(t * 2) * 40} y2={-Math.cos(t * 2) * 40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.sin(t / 6) * 26} y2={-Math.cos(t / 6) * 26} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>
      <text x={150} y={170} fontFamily="Bebas Neue" fontSize={90} fill={TVA_AMBER} stroke={INK} strokeWidth={3}>TVA</text>
      {/* tubes */}
      {[100, 980].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={0} width={44} height={GY} fill="#8E6A44" stroke={INK} strokeWidth={5} />
          <rect x={x - 16} y={(t * 300 + x) % GY} width={32} height={60} rx={14} fill="#D8C090" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {/* wainscot */}
      <rect x={0} y={GY - 240} width={1080} height={240} fill="#4A3426" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={30 + i * 180} y={GY - 210} width={150} height={180} rx={6} fill="none" stroke="#2E2018" strokeWidth={4} />)}
    </svg>
    <Ground c="#8A6A48" line="#7A5A3A" />
  </AbsoluteFill>
);

/** an old desk with a retro computer (front prop) */
export const Desk: React.FC<{ x: number; y: number; s?: number; open?: number; t: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-160} width={400} height={30} rx={6} fill="#A07A4E" stroke={INK} strokeWidth={6} />
    <rect x={-190} y={-130} width={140} height={130} fill="#8A6640" stroke={INK} strokeWidth={6} />
    <rect x={50} y={-130} width={140} height={130} fill="#8A6640" stroke={INK} strokeWidth={6} />
    {/* drawer slides open toward the viewer */}
    <g transform={`translate(0 ${open * 40})`}>
      <rect x={-180} y={-120} width={120} height={50} rx={4} fill="#9A7448" stroke={INK} strokeWidth={5} />
      <circle cx={-120} cy={-95} r={7} fill={INK} />
    </g>
    {/* computer */}
    <rect x={60} y={-300} width={130} height={110} rx={10} fill="#D8C8A8" stroke={INK} strokeWidth={6} />
    <rect x={76} y={-286} width={98} height={74} rx={6} fill="#2E3A2E" stroke={INK} strokeWidth={4} />
    <rect x={100} y={-190} width={50} height={30} fill="#C8B898" stroke={INK} strokeWidth={5} />
  </g>
);

/** the Sacred Timeline: a glowing line with optional branches. Coordinates in svg space. */
export const Timeline: React.FC<{ x0: number; x1: number; y: number; t: number; branch?: number; bx?: number; red?: number; many?: number; color?: string }> = ({ x0, x1, y, t, branch = 0, bx = 600, red = 0, many = 0, color = "#7FE38A" }) => {
  const wob = (x: number) => Math.sin(x * 0.02 + t * 3) * 6;
  const pts = Array.from({ length: 40 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / 39;
    return `${x},${y + wob(x)}`;
  }).join(" ");
  return (
    <g>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={26} opacity={0.3} strokeLinecap="round" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polyline points={pts} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      {branch > 0 && (
        <path d={`M${bx},${y + wob(bx)} Q${bx + 80},${y - 10} ${bx + 80 + 160 * branch},${y - 120 * branch}`} fill="none" stroke={red > 0 ? "#FF4A4A" : color} strokeWidth={10} strokeLinecap="round" opacity={1 - red * 0} />
      )}
      {branch > 0 && red > 0 && <circle cx={bx + 80 + 160 * branch} cy={y - 120 * branch} r={18 + 6 * Math.sin(t * 12)} fill="#FF4A4A" opacity={0.7} />}
      {many > 0 &&
        Array.from({ length: 14 }, (_, i) => {
          const sx = x0 + ((x1 - x0) * (i + 0.5)) / 14;
          const dir = i % 2 ? -1 : 1;
          const len = many * (180 + rnd(i, 9) * 320);
          return <path key={i} d={`M${sx},${y + wob(sx)} Q${sx + 60},${y + dir * 40} ${sx + len * 0.7},${y + dir * len * 0.8}`} fill="none" stroke={["#7FE38A", "#5AC8FF", "#E36AE0", "#FFB24A"][i % 4]} strokeWidth={8} strokeLinecap="round" />;
        })}
    </g>
  );
};

/** Time Theater: dark room, a big screen (children render on it), rows of seats */
export const TimeTheater: React.FC<{ t: number; children?: React.ReactNode; glow?: string }> = ({ children, glow = "255,178,74" }) => (
  <AbsoluteFill style={{ background: "#241A14" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={70} y={300} width={940} height={640} rx={14} fill="#16110C" stroke="#8A6640" strokeWidth={14} />
      <rect x={70} y={300} width={940} height={640} rx={14} fill={`rgba(${glow},0.12)`} />
    </svg>
    <div style={{ position: "absolute", left: 84, top: 314, width: 912, height: 612, overflow: "hidden", borderRadius: 8 }}>{children}</div>
    <div style={{ position: "absolute", left: 0, top: 940, width: 1080, height: 500, background: `radial-gradient(ellipse at 50% 0%, rgba(${glow},0.25), rgba(0,0,0,0) 70%)` }} />
    <Ground c="#3A2A1E" />
  </AbsoluteFill>
);

/** Lamentis-1: purple sky, a huge moon (k 0..1 = how close), falling rocks, mining town silhouettes */
export const Lamentis: React.FC<{ t: number; k?: number }> = ({ t, k = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#2A1840" mid="#7A3A6E" low="#E07A5A" t={t} seed={51} cloud="rgba(255,190,200,0.25)" />
    <div style={{ position: "absolute", left: 540 - (260 + 300 * k), top: 520 - (260 + 300 * k) - 120 * (1 - k), width: 2 * (260 + 300 * k), height: 2 * (260 + 300 * k), borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #E8C8B8, #A87A8A 60%, #6A4A6A)", border: `8px solid ${INK}`, boxShadow: `0 0 ${80 + k * 120}px rgba(255,120,80,0.6)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const p = ((t * 0.6 + rnd(i, 5)) % 1);
        const x = rnd(i, 6) * 1080 - 100 + p * 220;
        const y = -100 + p * (GY + 100);
        return (
          <g key={i} opacity={p < 0.9 ? 1 : (1 - p) * 10}>
            <line x1={x - 50} y1={y - 90} x2={x} y2={y} stroke="#FFB070" strokeWidth={8} opacity={0.5} />
            <circle cx={x} cy={y} r={10 + rnd(i, 7) * 12} fill="#6A4A4A" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <path d={`M-20,${GY - 120} L120,${GY - 220} L240,${GY - 140} L380,${GY - 260} L520,${GY - 150} L700,${GY - 240} L860,${GY - 130} L1100,${GY - 210} L1100,${GY} L-20,${GY} Z`} fill="#3A2440" stroke={INK} strokeWidth={5} />
    </svg>
    <Ground c="#5A3A4A" />
  </AbsoluteFill>
);

/** the Void: dark purple storm, floating debris (a car, a ship, a sign), stormy ground */
export const VoidSet: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#140C24" mid="#3A2058" low="#7A4A7A" t={t} seed={61} cloud="rgba(160,110,200,0.35)" n={12} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* debris */}
      <g transform={`translate(${160 + Math.sin(t * 0.7) * 20} ${560 + Math.sin(t) * 14}) rotate(${-14 + t * 3})`}>
        <rect x={-80} y={-30} width={160} height={50} rx={14} fill="#C8303A" stroke={INK} strokeWidth={5} />
        <path d="M-50,-30 L-30,-62 L40,-62 L60,-30 Z" fill="#9FD8F0" stroke={INK} strokeWidth={5} />
        {[-50, 50].map((wx) => <circle key={wx} cx={wx} cy={24} r={18} fill="#2A2A30" stroke={INK} strokeWidth={5} />)}
      </g>
      <g transform={`translate(${880 + Math.sin(t * 0.5) * 16} ${420 + Math.cos(t * 0.8) * 12}) rotate(${18 - t * 2})`}>
        <path d="M-110,0 L80,-40 L130,0 L80,40 Z" fill="#8A92A0" stroke={INK} strokeWidth={5} />
        <circle cx={60} cy={0} r={12} fill="#7FE3FF" stroke={INK} strokeWidth={4} />
      </g>
      <g transform={`translate(${760 + Math.sin(t * 0.9) * 10} ${880}) rotate(${-8 + Math.sin(t) * 4})`}>
        <rect x={-70} y={-40} width={140} height={80} rx={8} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={INK}>TVA</text>
      </g>
      {/* lightning in the clouds */}
      {Math.sin(t * 1.7) > 0.96 && <path d="M600,120 L560,260 L620,260 L560,420" stroke="#E0C8FF" strokeWidth={8} fill="none" />}
      <path d={`M-20,${GY - 70} Q200,${GY - 140} 420,${GY - 80} Q640,${GY - 20} 860,${GY - 110} Q980,${GY - 150} 1100,${GY - 90} L1100,${GY} L-20,${GY} Z`} fill="#2A1C3A" stroke={INK} strokeWidth={5} />
    </svg>
    <Ground c="#3A2A4A" />
  </AbsoluteFill>
);

/** Alioth: a purple-red storm cloud with lightning and a glowing maw. k = size / presence 0..1, calm = enchanted */
export const Alioth: React.FC<{ t: number; x?: number; y?: number; k?: number; calm?: number }> = ({ t, x = 540, y = 640, k = 1, calm = 0 }) => {
  if (k <= 0) return null;
  const col = calm > 0.5 ? "130,200,150" : "200,70,120";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) scale(${0.4 + 0.8 * k})`}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + t * 0.3;
          const r = 210 + Math.sin(t * 2 + i) * 30;
          return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.7} r={150 + rnd(i, 3) * 60} fill={`rgba(${col},0.55)`} />;
        })}
        <ellipse cx={0} cy={0} rx={320} ry={240} fill="#3A1A3A" opacity={0.85} />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + t;
          return <path key={i} d={`M${Math.cos(a) * 80},${Math.sin(a) * 60} L${Math.cos(a + 0.3) * 200},${Math.sin(a + 0.3) * 150} L${Math.cos(a + 0.1) * 300},${Math.sin(a + 0.1) * 220}`} stroke={calm > 0.5 ? "#C8FFD8" : "#FF9AD0"} strokeWidth={8} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 9 + i)} />;
        })}
        <ellipse cx={0} cy={20} rx={110} ry={80 + Math.sin(t * 3) * 10} fill={calm > 0.5 ? "#9AF0B8" : "#FF5A8A"} opacity={0.75} />
        <ellipse cx={0} cy={20} rx={60} ry={40} fill="#FFF0F4" opacity={0.6} />
      </g>
    </svg>
  );
};

/** the Citadel at the end of time: a castle on a rock in a swirling time vortex */
export const Citadel: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <AbsoluteFill style={{ background: "#0C0A18" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} cx={540} cy={780} rx={120 + i * 70} ry={60 + i * 34} fill="none" stroke={["#5A3A9A", "#3A6AC8", "#9A4AB8"][i % 3]} strokeWidth={10} opacity={0.45} strokeDasharray={`${80 + i * 10} ${60 + i * 6}`} transform={`rotate(${(i % 2 ? 1 : -1) * t * (6 + i)} 540 780)`} />
      ))}
      <g transform={`translate(540 ${880 - 40 * k}) scale(${0.6 + 0.4 * k})`}>
        <path d="M-260,120 Q-200,320 0,420 Q200,320 260,120 Z" fill="#4A3A5A" stroke={INK} strokeWidth={6} />
        <rect x={-200} y={-120} width={400} height={240} fill="#8A8AA8" stroke={INK} strokeWidth={6} />
        {[-200, -110, 110, 200].map((tx) => <rect key={tx} x={tx - 34} y={-260} width={68} height={380} fill="#9A9AB8" stroke={INK} strokeWidth={6} />)}
        <rect x={-50} y={-360} width={100} height={480} fill="#A8A8C8" stroke={INK} strokeWidth={6} />
        <path d="M-60,-360 L0,-440 L60,-360 Z" fill="#6A5A9A" stroke={INK} strokeWidth={6} />
        {[-200, -110, 110, 200].map((tx) => <path key={tx} d={`M${tx - 40},-260 L${tx},-320 L${tx + 40},-260 Z`} fill="#6A5A9A" stroke={INK} strokeWidth={6} />)}
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-180 + (i % 4) * 100} y={-80 + Math.floor(i / 4) * 90} width={30} height={46} rx={14} fill="#FFD27A" stroke={INK} strokeWidth={4} opacity={0.7 + 0.3 * Math.sin(t * 2 + i)} />)}
      </g>
    </svg>
  </AbsoluteFill>
);

/** inside the Citadel: a grand study with a big window onto the vortex */
export const Study: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#2A2034" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d="M190,1000 L190,420 Q540,160 890,420 L890,1000 Z" fill="#160F2A" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx={540} cy={640} rx={60 + i * 50} ry={30 + i * 26} fill="none" stroke={["#5A3A9A", "#3A6AC8", "#9A4AB8"][i % 3]} strokeWidth={8} opacity={0.5} strokeDasharray="60 40" transform={`rotate(${(i % 2 ? 1 : -1) * t * (8 + i)} 540 640)`} />
      ))}
      <line x1={540} y1={300} x2={540} y2={1000} stroke={INK} strokeWidth={8} />
      <line x1={190} y1={700} x2={890} y2={700} stroke={INK} strokeWidth={8} />
      {[90, 990].map((x) => <rect key={x} x={x - 40} y={300} width={80} height={GY - 300} fill="#6A5A7A" stroke={INK} strokeWidth={6} />)}
      <rect x={0} y={GY - 200} width={1080} height={200} fill="#3A2C46" stroke={INK} strokeWidth={5} />
    </svg>
    <Ground c="#4A3A2A" line="#3A2C1E" />
  </AbsoluteFill>
);
