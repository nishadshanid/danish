import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";

/**
 * Code-drawn Kerala landscape kit: sky, palms, houses, ground, depth blur.
 * Everything is SVG in a 1080×1920 space and deterministic (seeded random).
 */

export type TimeOfDay = "dawn" | "day" | "dusk" | "night" | "famine";

export const SKY: Record<TimeOfDay, { top: string; mid: string; bottom: string; sun: string; sunY: number; haze: string }> = {
  dawn: { top: "#3B4A7A", mid: "#C98E86", bottom: "#F6C98E", sun: "#FFE3A8", sunY: 640, haze: "rgba(255,214,170,0.35)" },
  day: { top: "#5E9BD0", mid: "#A9CFE6", bottom: "#E9F1E8", sun: "#FFF6DA", sunY: 260, haze: "rgba(255,255,240,0.35)" },
  dusk: { top: "#2D2448", mid: "#A0526A", bottom: "#F2A65A", sun: "#FFD38A", sunY: 560, haze: "rgba(255,190,140,0.4)" },
  night: { top: "#060B1A", mid: "#0E1A33", bottom: "#1C2B4A", sun: "#E8EEFF", sunY: 300, haze: "rgba(120,150,220,0.15)" },
  famine: { top: "#8E8A7A", mid: "#C9B48C", bottom: "#E8D2A0", sun: "#FFF1C8", sunY: 300, haze: "rgba(255,240,200,0.4)" },
};

/** Gradient sky with sun, bokeh discs and drifting soft clouds. */
export const Sky: React.FC<{ time: TimeOfDay; height?: number; sunX?: number; stars?: boolean }> = ({ time, height = 1100, sunX = 700, stars }) => {
  const frame = useCurrentFrame();
  const c = SKY[time];
  const bokeh = useMemo(
    () => new Array(14).fill(0).map((_, i) => ({ x: random(`bk${i}`) * 1080, y: 200 + random(`bky${i}`) * 500, r: 20 + random(`bkr${i}`) * 50, a: 0.05 + random(`bka${i}`) * 0.1 })),
    [],
  );
  const starList = useMemo(() => new Array(90).fill(0).map((_, i) => ({ x: random(`st${i}`) * 1080, y: random(`sty${i}`) * 700, r: 0.8 + random(`str${i}`) * 1.8 })), []);
  return (
    <svg width={1080} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.top} />
          <stop offset="55%" stopColor={c.mid} />
          <stop offset="100%" stopColor={c.bottom} />
        </linearGradient>
        <radialGradient id={`sun-${time}`}>
          <stop offset="0%" stopColor={c.sun} stopOpacity="1" />
          <stop offset="20%" stopColor={c.sun} stopOpacity="0.9" />
          <stop offset="45%" stopColor={c.sun} stopOpacity="0.25" />
          <stop offset="100%" stopColor={c.sun} stopOpacity="0" />
        </radialGradient>
        <filter id="cloudBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <rect width={1080} height={height} fill={`url(#sky-${time})`} />
      {stars &&
        starList.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.35 + 0.35 * Math.sin(frame / 12 + i)} />
        ))}
      <circle cx={sunX} cy={c.sunY} r={time === "night" ? 160 : 300} fill={`url(#sun-${time})`} />
      {time === "night" && <circle cx={sunX} cy={c.sunY} r={46} fill="#F4F2E6" />}
      <g filter="url(#cloudBlur)" opacity={time === "night" ? 0.25 : 0.55}>
        {[0, 1, 2, 3].map((i) => {
          const x = ((random(`cl${i}`) * 1400 + frame * (0.3 + i * 0.1)) % 1500) - 200;
          return <ellipse key={i} cx={x} cy={180 + i * 90} rx={180 + i * 30} ry={34} fill="#fff" opacity={0.5} />;
        })}
      </g>
      {bokeh.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y + Math.sin(frame / 50 + i) * 6} r={b.r} fill={c.sun} opacity={b.a} filter="url(#cloudBlur)" />
      ))}
    </svg>
  );
};

/** A single coconut palm: curved trunk + a crown of feathery fronds that sway. */
export const Palm: React.FC<{ x: number; base: number; h: number; lean?: number; seed: string; color?: string; trunk?: string; sway?: number }> = ({
  x,
  base,
  h,
  lean = 0,
  seed,
  color = "#2F7A3A",
  trunk = "#7A5A3A",
  sway = 1,
}) => {
  const frame = useCurrentFrame();
  const topX = x + lean * h * 0.25;
  const topY = base - h;
  const s = Math.sin(frame / 28 + random(seed) * 6) * 3 * sway;
  const fronds = useMemo(() => {
    const n = 11;
    return new Array(n).fill(0).map((_, i) => {
      const ang = -Math.PI / 2 + ((i / (n - 1)) * 2 - 1) * 2.1 + (random(`${seed}f${i}`) - 0.5) * 0.25;
      return { ang, len: h * (0.32 + random(`${seed}l${i}`) * 0.1) };
    });
  }, [seed, h]);
  const w = Math.max(3, h * 0.035);
  return (
    <g>
      <path
        d={`M${x - w},${base} Q${x + lean * h * 0.1 - w * 0.6},${base - h * 0.55} ${topX - w * 0.5},${topY} L${topX + w * 0.5},${topY} Q${x + lean * h * 0.1 + w * 0.6},${base - h * 0.55} ${x + w},${base} Z`}
        fill={trunk}
      />
      <g transform={`rotate(${s} ${topX} ${topY})`}>
        {fronds.map((f, i) => {
          const droop = 0.55 + 0.3 * Math.abs(Math.cos(f.ang));
          const ex = topX + Math.cos(f.ang) * f.len;
          const ey = topY + Math.sin(f.ang) * f.len * 0.6 + f.len * droop * 0.55;
          const cx = topX + Math.cos(f.ang) * f.len * 0.55;
          const cy = topY + Math.sin(f.ang) * f.len * 0.6 - f.len * 0.12;
          // leaflets along the rib
          const leaflets: string[] = [];
          const k = 12;
          for (let j = 1; j < k; j++) {
            const t = j / k;
            const px = (1 - t) * (1 - t) * topX + 2 * (1 - t) * t * cx + t * t * ex;
            const py = (1 - t) * (1 - t) * topY + 2 * (1 - t) * t * cy + t * t * ey;
            const tx = 2 * (1 - t) * (cx - topX) + 2 * t * (ex - cx);
            const ty = 2 * (1 - t) * (cy - topY) + 2 * t * (ey - cy);
            const len = Math.hypot(tx, ty) || 1;
            const nx = -ty / len;
            const ny = tx / len;
            const ll = f.len * 0.2 * (1 - t * 0.6);
            leaflets.push(`M${px},${py} l${nx * ll + (tx / len) * ll * 0.5},${ny * ll + (ty / len) * ll * 0.5 + ll * 0.35}`);
            leaflets.push(`M${px},${py} l${-nx * ll + (tx / len) * ll * 0.5},${-ny * ll + (ty / len) * ll * 0.5 + ll * 0.35}`);
          }
          return (
            <g key={i}>
              <path d={`M${topX},${topY} Q${cx},${cy} ${ex},${ey}`} stroke={color} strokeWidth={Math.max(1.5, w * 0.45)} fill="none" />
              <path d={leaflets.join(" ")} stroke={color} strokeWidth={Math.max(1.2, w * 0.4)} strokeLinecap="round" fill="none" />
            </g>
          );
        })}
        <circle cx={topX} cy={topY + w} r={w * 1.1} fill="#5E4426" />
      </g>
    </g>
  );
};

/** A row of palms with seeded variety. */
export const PalmRow: React.FC<{ y: number; count: number; minH: number; maxH: number; seed: string; color?: string; trunk?: string; blur?: number; opacity?: number; xJitter?: number }> = ({
  y,
  count,
  minH,
  maxH,
  seed,
  color,
  trunk,
  blur = 0,
  opacity = 1,
  xJitter = 60,
}) => (
  <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0, filter: blur ? `blur(${blur}px)` : undefined, opacity, overflow: "visible" }}>
    {new Array(count).fill(0).map((_, i) => {
      const x = -60 + (i + 0.5) * (1200 / count) + (random(`${seed}x${i}`) - 0.5) * xJitter;
      const h = minH + random(`${seed}h${i}`) * (maxH - minH);
      return <Palm key={i} x={x} base={y + random(`${seed}b${i}`) * 20} h={h} lean={(random(`${seed}ln${i}`) - 0.5) * 0.8} seed={`${seed}${i}`} color={color} trunk={trunk} />;
    })}
  </svg>
);

/** Traditional Kerala house: cream walls, terracotta hip roof, windows that can glow. */
export const House: React.FC<{ x: number; base: number; w: number; lit?: number; wall?: string; roof?: string }> = ({ x, base, w, lit = 0, wall = "#F1E6D2", roof = "#C8553A" }) => {
  const h = w * 0.42;
  const rh = w * 0.3;
  const win = lit > 0 ? `rgba(255,${200 + 20 * lit},${110},${0.35 + 0.65 * lit})` : "#3A3A3A";
  return (
    <g>
      <ellipse cx={x + w / 2} cy={base + 4} rx={w * 0.6} ry={8} fill="rgba(0,0,0,0.18)" />
      <rect x={x} y={base - h} width={w} height={h} fill={wall} />
      <rect x={x} y={base - h * 0.18} width={w} height={h * 0.18} fill="#C9B79A" />
      <path d={`M${x - w * 0.1},${base - h} L${x + w * 0.18},${base - h - rh} L${x + w * 0.82},${base - h - rh} L${x + w * 1.1},${base - h} Z`} fill={roof} />
      <path d={`M${x - w * 0.1},${base - h} L${x + w * 1.1},${base - h} L${x + w * 1.08},${base - h + 6} L${x - w * 0.08},${base - h + 6} Z`} fill="#8E3524" />
      {[0.33, 0.66].map((t) => (
        <line key={t} x1={x + w * 0.05} y1={base - h - rh * t} x2={x + w * 0.95} y2={base - h - rh * t} stroke="#A84630" strokeWidth={2} />
      ))}
      <rect x={x + w * 0.42} y={base - h * 0.78} width={w * 0.16} height={h * 0.6} fill="#5A3A28" />
      <rect x={x + w * 0.12} y={base - h * 0.7} width={w * 0.18} height={h * 0.32} fill={win} />
      <rect x={x + w * 0.7} y={base - h * 0.7} width={w * 0.18} height={h * 0.32} fill={win} />
      {lit > 0 && (
        <>
          <circle cx={x + w * 0.21} cy={base - h * 0.54} r={w * 0.25} fill="rgba(255,200,110,0.18)" opacity={lit} />
          <circle cx={x + w * 0.79} cy={base - h * 0.54} r={w * 0.25} fill="rgba(255,200,110,0.18)" opacity={lit} />
        </>
      )}
    </g>
  );
};

export const HouseRow: React.FC<{ y: number; count: number; w: number; seed: string; lit?: number; dim?: number }> = ({ y, count, w, seed, lit = 0, dim = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0, filter: dim ? `brightness(${1 - dim})` : undefined }}>
    {new Array(count).fill(0).map((_, i) => {
      const x = -w * 0.4 + i * (1080 + w * 0.8) / count + (random(`${seed}${i}`) - 0.5) * 30;
      return <House key={i} x={x} base={y} w={w} lit={lit} />;
    })}
  </svg>
);

/** Ground: grass verge, laterite road, front lawn. */
export const Ground: React.FC<{ horizon: number; road?: [number, number]; grass?: string; roadColor?: string; dry?: boolean }> = ({
  horizon,
  road = [1130, 1420],
  grass = "#3F8A3E",
  roadColor = "#C9774A",
  dry,
}) => {
  const g = dry ? "#A99A5E" : grass;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <rect x={0} y={horizon} width={1080} height={1920 - horizon} fill={g} />
      <rect x={0} y={horizon} width={1080} height={40} fill={dry ? "#8E8048" : "#2F6F31"} opacity={0.6} />
      <rect x={0} y={road[0]} width={1080} height={road[1] - road[0]} fill={dry ? "#C49A6A" : roadColor} />
      <rect x={0} y={road[0]} width={1080} height={10} fill="rgba(0,0,0,0.12)" />
      {[0.3, 0.55, 0.8].map((t) => (
        <rect key={t} x={0} y={road[0] + (road[1] - road[0]) * t} width={1080} height={3} fill="rgba(255,255,255,0.07)" />
      ))}
      {dry &&
        new Array(40).fill(0).map((_, i) => (
          <path
            key={i}
            d={`M${random(`cr${i}`) * 1080},${road[1] + 30 + random(`cry${i}`) * 400} l${20 + random(`crl${i}`) * 40},${10 - random(`crd${i}`) * 20} l${15},${12}`}
            stroke="#7A6A3A"
            strokeWidth={2}
            fill="none"
          />
        ))}
    </svg>
  );
};

/** Blurred foreground grass blades (depth of field). */
export const ForegroundGrass: React.FC<{ y: number; color?: string; blur?: number; dry?: boolean }> = ({ y, color = "#2E6B2E", blur = 6, dry }) => {
  const frame = useCurrentFrame();
  const c = dry ? "#7E7040" : color;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0, filter: `blur(${blur}px)` }}>
      <rect x={0} y={y + 60} width={1080} height={1920 - y} fill={c} />
      {new Array(70).fill(0).map((_, i) => {
        const x = random(`gb${i}`) * 1100 - 10;
        const h = 60 + random(`gbh${i}`) * 110;
        const sw = Math.sin(frame / 20 + i) * 6;
        return <path key={i} d={`M${x - 8},${y + 80} Q${x + sw},${y + 80 - h * 0.6} ${x + sw * 2 + 10},${y + 80 - h} Q${x + 4},${y + 80 - h * 0.5} ${x + 8},${y + 80} Z`} fill={c} />;
      })}
    </svg>
  );
};

/** Wrap a layer in a gentle camera drift (push-in + pan) for the whole shot. */
export const Camera: React.FC<{ p: number; from?: { s: number; x: number; y: number }; to?: { s: number; x: number; y: number }; children: React.ReactNode }> = ({
  p,
  from = { s: 1, x: 0, y: 0 },
  to = { s: 1.06, x: 0, y: 0 },
  children,
}) => {
  const s = from.s + (to.s - from.s) * p;
  const x = from.x + (to.x - from.x) * p;
  const y = from.y + (to.y - from.y) * p;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: "50% 55%" }}>{children}</div>;
};
