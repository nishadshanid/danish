import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * 2.5D cinematic stage.
 *
 * Flat, detailed illustration layers are placed at real depths (z) and filmed
 * by a moving camera. Each layer is authored in screen pixels as it looks when
 * the camera is at its start (cx = cy = cz = 0). As the camera moves:
 *   scale  = z / (z - cz)                       (dolly in/out)
 *   offset = -(cx, cy) * Z0 / (z - cz)           (truck/crane — near layers move more)
 *   blur   = |(z - cz) - focus| * dofStrength    (depth of field)
 * plus atmospheric haze between layers.
 */

export interface Cam25 {
  cx: number;
  cy: number;
  cz: number;
  /** distance (from the camera) that is in sharp focus */
  focus: number;
}

export interface CamKey25 extends Partial<Cam25> {
  t: number;
}

const Z0 = 10;
const ease = Easing.inOut(Easing.cubic);

export function cam25At(keys: CamKey25[], t: number): Cam25 {
  const full = keys.map((k, i) => ({
    t: k.t,
    cx: k.cx ?? keys[Math.max(0, i - 1)].cx ?? 0,
    cy: k.cy ?? keys[Math.max(0, i - 1)].cy ?? 0,
    cz: k.cz ?? keys[Math.max(0, i - 1)].cz ?? 0,
    focus: k.focus ?? keys[Math.max(0, i - 1)].focus ?? 6,
  }));
  if (t <= full[0].t) return full[0];
  for (let i = 0; i < full.length - 1; i++) {
    const a = full[i];
    const b = full[i + 1];
    if (t <= b.t) {
      const k = ease((t - a.t) / Math.max(1e-6, b.t - a.t));
      return { cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, cz: a.cz + (b.cz - a.cz) * k, focus: a.focus + (b.focus - a.focus) * k };
    }
  }
  return full[full.length - 1];
}

export interface LayerSpec {
  z: number;
  node: React.ReactNode;
  /** haze tint over this layer, 0…1 (atmospheric perspective) */
  haze?: number;
  /** extra blur multiplier (e.g. 0 for the sky) */
  dof?: number;
  /** drawn with no camera movement (sky backdrops) */
  fixed?: boolean;
}

export const Stage25D: React.FC<{
  keys: CamKey25[];
  layers: LayerSpec[];
  hazeColor?: string;
  dofStrength?: number;
  /** base overscan so pans never reveal layer edges */
  overscan?: number;
}> = ({ keys, layers, hazeColor = "rgba(255,200,160,1)", dofStrength = 2.2, overscan = 1.12 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = cam25At(keys, frame / fps);
  const ordered = [...layers].sort((a, b) => b.z - a.z);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {ordered.map((L, i) => {
        if (L.fixed) {
          return (
            <AbsoluteFill key={i} style={{ transform: `scale(${overscan})` }}>
              {L.node}
            </AbsoluteFill>
          );
        }
        const d = Math.max(0.35, L.z - cam.cz);
        const s = (L.z / d) * overscan;
        const ox = (-cam.cx * Z0) / d;
        const oy = (-cam.cy * Z0) / d;
        const blur = Math.min(14, Math.abs(d - cam.focus) * dofStrength * (L.dof ?? 1) * (d < cam.focus ? 1.3 : 0.5));
        return (
          <AbsoluteFill
            key={i}
            style={{
              transform: `translate(${ox}px, ${oy}px) scale(${s})`,
              transformOrigin: "540px 960px",
              filter: blur > 0.25 ? `blur(${blur.toFixed(2)}px)` : undefined,
            }}
          >
            {L.node}
            {L.haze ? <AbsoluteFill style={{ background: hazeColor, opacity: L.haze, mixBlendMode: "screen" }} /> : null}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ─── Light & atmosphere ───────────────────────────────────────────────── */

/** Volumetric-looking sun rays (god rays) from a point, slowly breathing. */
export const GodRays: React.FC<{ x: number; y: number; color?: string; strength?: number; count?: number }> = ({ x, y, color = "255,220,160", strength = 1, count = 9 }) => {
  const frame = useCurrentFrame();
  const rays = useMemo(() => new Array(count).fill(0).map((_, i) => ({ a: 205 + (i / (count - 1)) * 130 + (random(`gr${i}`) - 0.5) * 10, w: 3 + random(`grw${i}`) * 7, o: 0.35 + random(`gro${i}`) * 0.5 })), [count]);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id={`gr-${x}-${y}`} cx={x} cy={y} r={1900} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={`rgba(${color},${0.55 * strength})`} />
            <stop offset="60%" stopColor={`rgba(${color},${0.08 * strength})`} />
            <stop offset="100%" stopColor={`rgba(${color},0)`} />
          </radialGradient>
          <filter id="rayblur">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g filter="url(#rayblur)">
          {rays.map((r, i) => {
            const a = ((r.a + Math.sin(frame / 90 + i) * 3) * Math.PI) / 180;
            const w = (r.w * Math.PI) / 180;
            const L = 2600;
            const p1 = [x + Math.cos(a - w / 2) * L, y - Math.sin(a - w / 2) * L];
            const p2 = [x + Math.cos(a + w / 2) * L, y - Math.sin(a + w / 2) * L];
            return <path key={i} d={`M${x},${y} L${p1[0]},${p1[1]} L${p2[0]},${p2[1]} Z`} fill={`url(#gr-${x}-${y})`} opacity={r.o * (0.75 + 0.25 * Math.sin(frame / 40 + i * 1.7))} />;
          })}
        </g>
        <circle cx={x} cy={y} r={160} fill={`rgba(${color},${0.35 * strength})`} filter="url(#rayblur)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Floating particles (dust, pollen, fireflies, spray) with their own parallax depth. */
export const Particles: React.FC<{ count?: number; color?: string; size?: [number, number]; speed?: number; seed?: string; glow?: boolean; rise?: boolean; area?: [number, number] }> = ({
  count = 50,
  color = "255,240,210",
  size = [2, 6],
  speed = 1,
  seed = "pt",
  glow,
  rise,
  area = [0, 1920],
}) => {
  const frame = useCurrentFrame();
  const items = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => ({
        x: random(`${seed}x${i}`) * 1080,
        y: area[0] + random(`${seed}y${i}`) * (area[1] - area[0]),
        r: size[0] + random(`${seed}r${i}`) * (size[1] - size[0]),
        ph: random(`${seed}p${i}`) * 6.28,
        sp: 0.4 + random(`${seed}s${i}`) * 0.8,
        depth: random(`${seed}d${i}`),
      })),
    [count, seed, size, area],
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <svg width={1080} height={1920}>
        {items.map((p, i) => {
          const t = frame / 30;
          const x = p.x + Math.sin(t * 0.6 * p.sp + p.ph) * 30 + t * 6 * speed * (p.depth - 0.3);
          const y = rise ? ((p.y - t * 40 * p.sp * speed) % 1920 + 1920) % 1920 : p.y + Math.cos(t * 0.5 * p.sp + p.ph) * 22;
          const a = glow ? 0.45 + 0.55 * Math.sin(t * 2.2 * p.sp + p.ph) : 0.35 + 0.4 * p.depth;
          const r = p.r * (0.6 + p.depth * 0.9);
          return (
            <g key={i}>
              {glow && <circle cx={((x % 1100) + 1100) % 1100} cy={y} r={r * 4} fill={`rgba(${color},${0.18 * a})`} />}
              <circle cx={((x % 1100) + 1100) % 1100} cy={y} r={r} fill={`rgba(${color},${a})`} style={{ filter: p.depth < 0.25 ? "blur(2px)" : undefined }} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Big out-of-focus foreground leaves framing the shot (sit on the nearest layer). */
export const ForegroundFronds: React.FC<{ color?: string; side?: "both" | "left" | "right"; y?: number }> = ({ color = "#1E4A26", side = "both", y = 0 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 35) * 4;
  const frond = (flip: boolean) => (
    <g transform={`translate(${flip ? 1080 : 0} ${y}) scale(${flip ? -1 : 1} 1) rotate(${sway} 0 0)`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M-40,${200 + i * 260} Q${180 + i * 30},${120 + i * 250} ${360 + i * 20},${260 + i * 240} Q${200 + i * 20},${300 + i * 250} -40,${330 + i * 260} Z`}
          fill={color}
          opacity={0.95}
        />
      ))}
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {side !== "right" && frond(false)}
      {side !== "left" && frond(true)}
    </svg>
  );
};

/** Low-lying fog band (sits between depth layers). */
export const FogBand: React.FC<{ y: number; h?: number; color?: string; opacity?: number }> = ({ y, h = 260, color = "255,220,200", opacity = 0.5 }) => {
  const frame = useCurrentFrame();
  const dx = Math.sin(frame / 120) * 40;
  return (
    <div
      style={{
        position: "absolute",
        left: -200 + dx,
        right: -200 - dx,
        top: y,
        height: h,
        background: `radial-gradient(60% 50% at 50% 50%, rgba(${color},${opacity}), rgba(${color},0) 75%)`,
        filter: "blur(20px)",
      }}
    />
  );
};

/** Colour grade + vignette + slight lens glow on top of a finished shot. */
export const Grade: React.FC<{ warm?: number; vignette?: number; tint?: string }> = ({ warm = 0.5, vignette = 0.8, tint = "255,170,90" }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${tint},${0.12 * warm}) 0%, transparent 40%, transparent 70%, rgba(20,10,30,${0.25 * vignette}) 100%)`, mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: `radial-gradient(90% 65% at 50% 48%, transparent 45%, rgba(5,4,10,${0.65 * vignette}) 100%)` }} />
  </AbsoluteFill>
);

export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

export const ramp = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
