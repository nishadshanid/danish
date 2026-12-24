import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";

/* Painted sets: soft watercolour skies (blurred blobs) + flat ink-lined silhouettes, in parallax layers.
   Every set takes `cam` (x pan in px, for parallax) and `t`. Ground line GY. */

export const GY = 1360;
const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** soft painted sky: gradient + drifting blurred cloud blobs */
export const PaintSky: React.FC<{ top: string; mid: string; low: string; cloud?: string; t: number; cam?: number; seed?: number; n?: number }> = ({ top, mid, low, cloud = "rgba(255,255,255,0.55)", t, cam = 0, seed = 1, n = 9 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 48%, ${low} 75%)` }}>
    {Array.from({ length: n }, (_, i) => {
      const w = 260 + rnd(i, seed) * 420;
      const x = ((rnd(i, seed + 1) * 1500 - 200 + t * (6 + rnd(i, seed + 2) * 10) - cam * 0.15) % 1600) - 260;
      const y = 180 + rnd(i, seed + 3) * 820;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.36, borderRadius: "50%", background: cloud, filter: "blur(28px)" }} />;
    })}
  </AbsoluteFill>
);

/** a flat row of old-town facades */
const Facades: React.FC<{ y: number; cam: number; k: number; color: string; win: string; seed: number; h0: number; lit?: number }> = ({ y, cam, k, color, win, seed, h0, lit = 0.6 }) => {
  let x = -260 - ((cam * k) % 1) ;
  const items: React.ReactNode[] = [];
  let i = 0;
  while (x < 1400) {
    const w = 150 + rnd(i, seed) * 110;
    const h = h0 + rnd(i, seed + 1) * h0 * 0.6;
    const gable = rnd(i, seed + 2) > 0.45;
    const X = x - cam * k;
    const top = y - h;
    items.push(
      <g key={i}>
        <path d={gable ? `M${X},${y} L${X},${top + 40} L${X + w / 2},${top - 50} L${X + w},${top + 40} L${X + w},${y} Z` : `M${X},${y} L${X},${top} L${X + w},${top} L${X + w},${y} Z`} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {Array.from({ length: Math.floor((h - 50) / 70) }, (_, r) =>
          Array.from({ length: Math.max(1, Math.floor(w / 58)) }, (_, cI) => {
            const on = rnd(i * 31 + r * 7 + cI, seed + 9) < lit;
            return <rect key={`${r}-${cI}`} x={X + 18 + cI * ((w - 36) / Math.max(1, Math.floor(w / 58)))} y={top + 50 + r * 70} width={26} height={36} rx={5} fill={on ? win : "rgba(30,27,40,0.25)"} stroke={INK} strokeWidth={2.5} />;
          }),
        )}
      </g>,
    );
    x += w - 2;
    i++;
  }
  return <>{items}</>;
};

/** Stuttgart square at dusk: two facade rows, a museum colonnade, plaza tiles */
export const Stuttgart: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#6E5FA8" mid="#E9A0A6" low="#FFD3A1" t={t} cam={cam} seed={3} />
    <div style={{ position: "absolute", left: 640 - cam * 0.05, top: 760, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(closest-side, #FFF2C9, rgba(255,214,150,0))" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Facades y={GY - 140} cam={cam} k={0.25} color="#9C7FA8" win="#FFE3A3" seed={11} h0={300} lit={0.35} />
      <Facades y={GY - 40} cam={cam} k={0.5} color="#C59A8E" win="#FFD98A" seed={4} h0={240} lit={0.55} />
      {/* colonnade */}
      <g transform={`translate(${-cam * 0.75} 0)`}>
        <path d={`M120,${GY - 330} L960,${GY - 330} L900,${GY - 400} L180,${GY - 400} Z`} fill="#EEE2D0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={110} y={GY - 336} width={860} height={26} fill="#E2D3BE" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <rect x={150 + i * 108} y={GY - 310} width={34} height={270} fill="#F4EBDD" stroke={INK} strokeWidth={4} />
            <rect x={142 + i * 108} y={GY - 52} width={50} height={14} fill="#E2D3BE" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <rect x={100} y={GY - 40} width={880} height={40} fill="#D9C8B0" stroke={INK} strokeWidth={5} />
      </g>
    </svg>
    {/* plaza floor */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={GY} width={1080} height={1920 - GY} fill="#D8C3A8" />
      {Array.from({ length: 14 }, (_, i) => {
        const x0 = -400 + i * 140 - (cam % 140);
        return <line key={i} x1={540 + (x0 - 540) * 0.35} y1={GY} x2={x0 * 1.6 - 324} y2={1920} stroke="#BFA88C" strokeWidth={4} />;
      })}
      {[0, 1, 2, 3, 4].map((r) => {
        const y = GY + (Math.pow(1.6, r) - 1) * 70;
        return <line key={r} x1={0} y1={y} x2={1080} y2={y} stroke="#BFA88C" strokeWidth={4} />;
      })}
      <line x1={0} y1={GY} x2={1080} y2={GY} stroke={INK} strokeWidth={5} />
    </svg>
  </AbsoluteFill>
);

/** Stage camera: pan / zoom / shake wrapper for a whole shot */
export const Cam: React.FC<{ x?: number; y?: number; z?: number; rot?: number; children: React.ReactNode; ox?: number; oy?: number }> = ({ x = 0, y = 0, z = 1, rot = 0, ox = 540, oy = 1100, children }) => (
  <AbsoluteFill style={{ transform: `translate(${-x}px, ${-y}px) scale(${z}) rotate(${rot}deg)`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

/* ── more sets ─────────────────────────────────────────────────────────── */
const Floor: React.FC<{ c: string; line: string; cam?: number }> = ({ c, line, cam = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect x={0} y={GY} width={1080} height={1920 - GY} fill={c} />
    {Array.from({ length: 14 }, (_, i) => {
      const x0 = -400 + i * 140 - (cam % 140);
      return <line key={i} x1={540 + (x0 - 540) * 0.35} y1={GY} x2={x0 * 1.6 - 324} y2={1920} stroke={line} strokeWidth={4} />;
    })}
    <line x1={0} y1={GY} x2={1080} y2={GY} stroke={INK} strokeWidth={5} />
  </svg>
);

/** SHIELD underground lab: dark blue walls, pipes, catwalk */
export const Lab: React.FC<{ t: number; shake?: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#1C2340 0%,#2C3A63 60%,#3B4C7A 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={-20 + i * 170} y={420} width={130} height={GY - 420} fill="#26315A" stroke={INK} strokeWidth={4} />
      ))}
      {[520, 640].map((y, i) => <rect key={i} x={0} y={y} width={1080} height={22} fill="#4A5A8C" stroke={INK} strokeWidth={4} />)}
      <rect x={0} y={GY - 360} width={1080} height={24} fill="#55669A" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 95} y1={GY - 336} x2={i * 95} y2={GY - 300} stroke="#55669A" strokeWidth={6} />)}
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={90 + i * 180} cy={470} r={10} fill={Math.sin(t * 3 + i) > 0 ? "#FF5B5B" : "#7A2A3A"} />
      ))}
    </svg>
    <Floor c="#39456E" line="#2E3960" />
  </AbsoluteFill>
);

/** night forest clearing with moon */
export const Forest: React.FC<{ t: number; bend?: number; flash?: number }> = ({ t, bend = 0, flash = 0 }) => {
  const P = ({ x, h, k, c }: { x: number; h: number; k: number; c: string }) => {
    const dir = x < 540 ? -1 : 1;
    const b = bend * dir * k * (1 - Math.abs(x - 540) / 1400);
    const hh = h;
    return (
      <g transform={`rotate(${b} ${x} ${GY})`}>
        <rect x={x - 10} y={GY - hh * 0.22} width={20} height={hh * 0.22} fill="#3A2A22" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => {
          const yy = GY - hh * 0.18 - i * hh * 0.26;
          const w = hh * (0.42 - i * 0.1);
          return <path key={i} d={`M${x - w},${yy} L${x},${yy - hh * 0.42} L${x + w},${yy} Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
        })}
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#141B3A 0%,#2A3A6B 55%,#3E5A7E 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i, 21) * 1080} cy={rnd(i, 22) * 800} r={1.5 + rnd(i, 23) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
        <circle cx={800} cy={420} r={90} fill="#F4F1DA" stroke={INK} strokeWidth={5} />
        <circle cx={770} cy={400} r={16} fill="#DCD7B8" />
        {[60, 230, 400, 560, 730, 900, 1060].map((x, i) => <P key={`b${i}`} x={x} h={520 + rnd(i, 31) * 160} k={0.6} c="#22403F" />)}
        {[-30, 150, 950, 1110].map((x, i) => <P key={`f${i}`} x={x} h={760 + rnd(i, 32) * 140} k={1} c="#2F5C4E" />)}
      </svg>
      <Floor c="#2E4A3E" line="#294236" />
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(235,248,255,${flash})` }} />}
    </AbsoluteFill>
  );
};

/** Helicarrier lab: steel walls, big windows of clouds */
export const Heli: React.FC<{ t: number; red?: number }> = ({ t, red = 0 }) => (
  <AbsoluteFill style={{ background: "#58687C" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={360} width={1080} height={GY - 360} fill="#6E8096" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={60 + i * 340} y={480} width={280} height={420} rx={20} fill="#BFE3F7" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((c) => (
            <ellipse key={c} cx={60 + i * 340 + ((t * 40 + c * 140 + i * 90) % 380) - 50} cy={560 + c * 120} rx={70} ry={24} fill="#fff" opacity={0.85} />
          ))}
          <rect x={60 + i * 340} y={480} width={280} height={420} rx={20} fill="none" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <rect x={0} y={GY - 300} width={1080} height={30} fill="#8090A6" stroke={INK} strokeWidth={4} />
      <rect x={380} y={GY - 260} width={320} height={160} rx={12} fill="#3A4656" stroke={INK} strokeWidth={5} />
      <rect x={400} y={GY - 244} width={280} height={90} rx={6} fill="#6FD0FF" opacity={0.6} />
    </svg>
    <Floor c="#45536A" line="#3B475C" />
    {red > 0 && <AbsoluteFill style={{ background: `rgba(255,40,40,${red})`, mixBlendMode: "multiply" }} />}
  </AbsoluteFill>
);

/** New York at golden hour (ground street) */
export const NYC: React.FC<{ t: number; cam?: number; dark?: number }> = ({ t, cam = 0, dark = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#3E6FB0" mid="#9CC3E8" low="#FFD7A0" t={t} cam={cam} seed={7} />
    {dark > 0 && <AbsoluteFill style={{ background: `rgba(40,20,70,${dark})` }} />}
  </AbsoluteFill>
);

/** deep space */
export const Space: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 40%, #2A1F4E 0%, #0D0B1E 70%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={rnd(i, 41) * 1080} cy={rnd(i, 42) * 1920} r={1 + rnd(i, 43) * 2.6} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))} />)}
    </svg>
  </AbsoluteFill>
);

/** Stark penthouse (puny god) */
export const Penthouse: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#2E3346" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={360} width={1080} height={GY - 360} fill="#8FB3D6" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 135} y1={360} x2={i * 135} y2={GY} stroke={INK} strokeWidth={6} />)}
      <rect x={0} y={360} width={1080} height={GY - 360} fill="none" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={((i * 220 + t * 30) % 1300) - 100} cy={500 + (i % 3) * 140} r={30} fill="#5A4B7A" opacity={0.6} />)}
      <rect x={760} y={GY - 140} width={240} height={140} rx={10} fill="#4A3A30" stroke={INK} strokeWidth={5} />
    </svg>
    <Floor c="#C9B8A0" line="#B3A189" />
  </AbsoluteFill>
);

/** shawarma shop interior with a table in front */
export const ShawarmaShop: React.FC<{ t: number }> = () => (
  <AbsoluteFill style={{ background: "#E8B97A" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1080} height={1920} fill="#E3AE6E" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={(i % 6) * 190 + (Math.floor(i / 6) % 2) * 95 - 40} y={420 + Math.floor(i / 6) * 70} width={180} height={62} fill="#D69E5C" stroke="#B9844A" strokeWidth={4} />)}
      <rect x={140} y={620} width={800} height={150} rx={18} fill="#B9302E" stroke={INK} strokeWidth={6} />
      <text x={540} y={725} textAnchor="middle" fontFamily="Bebas Neue" fontSize={96} fill="#FFE9B8" letterSpacing={6}>SHAWARMA</text>
      <rect x={0} y={GY - 120} width={1080} height={2000} fill="#C9854A" />
    </svg>
  </AbsoluteFill>
);
