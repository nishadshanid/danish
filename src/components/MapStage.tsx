import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { kerala, landmasses } from "../data/geo";
import { partialLine, toScreen, world, type Cam, type MapState } from "../lib/camera";
import { fonts, H, theme, W } from "../theme";

const pathOf = (pts: [number, number][], close = false) =>
  pts.length ? "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + (close ? "Z" : "") : "";

const project = (cam: Cam, pts: [number, number][]) => pts.map((p) => toScreen(cam, p));

const LAND_WORLD = landmasses.map((poly) => poly.map(world));
const KERALA_WORLD = kerala.map(world);

/** Graticule lines every 10°, as world-px polylines. */
const GRATICULE: [number, number][][] = (() => {
  const lines: [number, number][][] = [];
  for (let lon = -140; lon <= 160; lon += 10) lines.push([world([lon, -70]), world([lon, 70])]);
  for (let lat = -60; lat <= 70; lat += 10) lines.push([world([-140, lat]), world([160, lat])]);
  return lines;
})();

/**
 * The persistent map behind every scene. Everything is projected to screen
 * space in JS each frame so stroke widths and labels stay crisp at any zoom.
 */
export const MapStage: React.FC<{ state: MapState }> = ({ state }) => {
  const frame = useCurrentFrame();
  const { cam } = state;
  const keralaScreen = useMemo(() => project(cam, KERALA_WORLD), [cam]);

  // Kerala outline drawn progressively (stroke-dash with pathLength=1).
  const keralaD = pathOf(keralaScreen, true);
  const drawn = state.keralaDraw;

  return (
    <AbsoluteFill style={{ opacity: state.presence }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id="glowSoft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <radialGradient id="dotGlow">
            <stop offset="0%" stopColor={theme.goldBright} stopOpacity="1" />
            <stop offset="35%" stopColor={theme.gold} stopOpacity="0.55" />
            <stop offset="100%" stopColor={theme.gold} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Graticule */}
        <g stroke={theme.cream} strokeOpacity={0.05} strokeWidth={1} fill="none">
          {GRATICULE.map((l, i) => (
            <path key={i} d={pathOf(project(cam, l))} />
          ))}
        </g>

        {/* Land */}
        <g opacity={state.landOpacity}>
          {LAND_WORLD.map((poly, i) => (
            <path
              key={i}
              d={pathOf(project(cam, poly), true)}
              fill={theme.green}
              fillOpacity={0.1}
              stroke={theme.green}
              strokeOpacity={0.45}
              strokeWidth={1.4}
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Kerala: fill, glow, crisp outline */}
        <path d={keralaD} fill={theme.gold} fillOpacity={0.07 * drawn} />
        <path
          d={keralaD}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - drawn}
          fill="none"
          stroke={theme.gold}
          strokeOpacity={state.keralaGlow}
          strokeWidth={6}
          filter="url(#glow)"
        />
        <path
          d={keralaD}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - drawn}
          fill="none"
          stroke={theme.goldBright}
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Journeys */}
        {state.routes.map((r, i) => {
          if (r.opacity <= 0 || r.progress <= 0) return null;
          const { line, tip } = partialLine(r.pts, r.progress);
          const scr = project(cam, line);
          const d = pathOf(scr);
          const [tx, ty] = toScreen(cam, tip);
          const [sx, sy] = toScreen(cam, r.pts[0]);
          const travelling = r.active && r.progress < 0.999;
          return (
            <g key={i} opacity={r.opacity}>
              <path d={d} fill="none" stroke={theme.gold} strokeWidth={7} strokeOpacity={0.45} filter="url(#glowSoft)" />
              <path
                d={d}
                fill="none"
                stroke={theme.goldBright}
                strokeWidth={2.4}
                strokeDasharray={r.active ? undefined : "6 8"}
                strokeLinecap="round"
              />
              <circle cx={sx} cy={sy} r={6} fill={theme.cream} />
              {travelling ? (
                <>
                  <circle cx={tx} cy={ty} r={42 + 6 * Math.sin(frame / 4)} fill="url(#dotGlow)" />
                  <circle cx={tx} cy={ty} r={7} fill={theme.cream} />
                </>
              ) : (
                <circle cx={tx} cy={ty} r={r.active ? 9 : 5} fill={theme.goldBright} />
              )}
            </g>
          );
        })}

        {/* Markers and labels (screen space, constant size) */}
        {state.labels.map((l) => {
          if (l.opacity <= 0.01) return null;
          const [x, y] = toScreen(cam, l.at);
          const rightSide = x < W * 0.6;
          const ring = l.pulse > 0 && l.pulse < 1;
          return (
            <g key={l.key} opacity={l.opacity}>
              {ring && (
                <circle cx={x} cy={y} r={10 + l.pulse * 50} fill="none" stroke={theme.goldBright} strokeWidth={2} opacity={1 - l.pulse} />
              )}
              <circle cx={x} cy={y} r={l.emphasis ? 9 : 6} fill={l.emphasis ? theme.goldBright : theme.cream} />
              <text
                x={rightSide ? x + 20 : x - 20}
                y={y + 11}
                textAnchor={rightSide ? "start" : "end"}
                fontFamily={fonts.ml}
                fontSize={l.emphasis ? 36 : 30}
                fontWeight={l.emphasis ? 700 : 500}
                fill={l.emphasis ? theme.goldBright : theme.cream}
                style={{ paintOrder: "stroke" }}
                stroke={theme.bg0}
                strokeWidth={7}
                strokeOpacity={0.75}
              >
                {l.text}
                {l.year ? (
                  <tspan fontFamily={fonts.latin} fontSize={26} fontWeight={400} fill={theme.creamDim}>
                    {"  " + l.year}
                  </tspan>
                ) : null}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
