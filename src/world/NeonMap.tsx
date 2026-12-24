import React from "react";
import { useCurrentFrame } from "remotion";
import { kerala, landmasses, places, type LonLat } from "../data/geo";
import { partialLine, routeSamples, world, type Journey } from "../lib/camera";
import { fonts } from "../theme";

export interface NeonCam {
  lon: number;
  lat: number;
  z: number;
}

const project = (cam: NeonCam, p: [number, number]): [number, number] => {
  const [fx, fy] = world([cam.lon, cam.lat]);
  return [540 + (p[0] - fx) * cam.z, 960 + (p[1] - fy) * cam.z];
};
const d = (pts: [number, number][], close = false) => "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + (close ? "Z" : "");

const LAND = landmasses.map((l) => l.map(world));
const KER = kerala.map(world);

/** Interpolate a camera in log-zoom space. */
export const lerpCam = (a: NeonCam, b: NeonCam, t: number): NeonCam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t);
  return { lon: a.lon + (b.lon - a.lon) * t, lat: a.lat + (b.lat - a.lat) * t, z };
};

/** Dark navy "tech" world map with neon outlines, pins and a travelling arc. */
export const NeonMap: React.FC<{
  cam: NeonCam;
  pins?: { place: string; labelMl: string; labelEn?: string; color?: string; show: number }[];
  route?: { journey: Journey; progress: number; color?: string; icon?: "ship" | "dot" };
  keralaGlow?: number;
}> = ({ cam, pins = [], route, keralaGlow = 1 }) => {
  const frame = useCurrentFrame();
  const grat: [number, number][][] = [];
  for (let lon = -140; lon <= 160; lon += 10) grat.push([world([lon, -70]), world([lon, 70])]);
  for (let lat = -60; lat <= 70; lat += 10) grat.push([world([-140, lat]), world([160, lat])]);
  let routeEl: React.ReactNode = null;
  if (route && route.progress > 0) {
    const pts = routeSamples(route.journey);
    const { line, tip } = partialLine(pts, route.progress);
    const scr = line.map((p) => project(cam, p));
    const [tx, ty] = project(cam, tip);
    const c = route.color ?? "#F0CB74";
    routeEl = (
      <g>
        <path d={d(scr)} fill="none" stroke={c} strokeWidth={8} opacity={0.35} filter="url(#nglow)" />
        <path d={d(scr)} fill="none" stroke={c} strokeWidth={3.5} strokeDasharray="10 9" strokeLinecap="round" />
        {route.progress < 0.995 && (
          <g transform={`translate(${tx} ${ty})`}>
            <circle r={26} fill={c} opacity={0.25} filter="url(#nglow)" />
            {route.icon === "ship" ? (
              <g transform="scale(0.9)">
                <path d="M-18,4 L18,4 L12,14 L-12,14 Z" fill="#F4E9CF" />
                <line x1={0} y1={4} x2={0} y2={-22} stroke="#F4E9CF" strokeWidth={2.5} />
                <path d="M2,-20 L16,-4 L2,-4 Z" fill="#F4E9CF" />
              </g>
            ) : (
              <circle r={8} fill="#fff" />
            )}
          </g>
        )}
      </g>
    );
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <radialGradient id="navy" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#0E2238" />
          <stop offset="100%" stopColor="#040A14" />
        </radialGradient>
        <filter id="nglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#navy)" />
      <g stroke="#3AB6D8" strokeOpacity={0.08} strokeWidth={1}>
        {grat.map((l, i) => (
          <path key={i} d={d(l.map((p) => project(cam, p)))} />
        ))}
      </g>
      {LAND.map((poly, i) => {
        const pd = d(poly.map((p) => project(cam, p)), true);
        return (
          <g key={i}>
            <path d={pd} fill="#0F2A3F" stroke="#41C6E8" strokeOpacity={0.4} strokeWidth={6} filter="url(#nglow)" />
            <path d={pd} fill="#10304A" stroke="#6FDDF5" strokeWidth={1.8} strokeLinejoin="round" />
          </g>
        );
      })}
      <path d={d(KER.map((p) => project(cam, p)), true)} fill="rgba(240,203,116,0.25)" stroke="#F0CB74" strokeWidth={6} opacity={keralaGlow * 0.6} filter="url(#nglow)" />
      <path d={d(KER.map((p) => project(cam, p)), true)} fill="rgba(240,203,116,0.18)" stroke="#F0CB74" strokeWidth={2.2} opacity={keralaGlow} />
      {routeEl}
      {pins.map((p, i) => {
        if (p.show <= 0) return null;
        const [x, y] = project(cam, world(places[p.place].at as LonLat));
        const c = p.color ?? "#F0CB74";
        const pulse = (frame / 40 + i * 0.3) % 1;
        const right = x < 700;
        return (
          <g key={i} opacity={Math.min(1, p.show)}>
            <circle cx={x} cy={y} r={14 + pulse * 46} fill="none" stroke={c} strokeWidth={2.5} opacity={1 - pulse} />
            <circle cx={x} cy={y} r={22} fill={c} opacity={0.3} filter="url(#nglow)" />
            <circle cx={x} cy={y} r={9} fill={c} />
            <text x={right ? x + 24 : x - 24} y={y + 4} textAnchor={right ? "start" : "end"} fontFamily={fonts.ml} fontWeight={800} fontSize={40} fill="#fff" style={{ paintOrder: "stroke" }} stroke="#040A14" strokeWidth={8}>
              {p.labelMl}
            </text>
            {p.labelEn && (
              <text x={right ? x + 24 : x - 24} y={y + 38} textAnchor={right ? "start" : "end"} fontFamily={fonts.latin} fontWeight={700} fontSize={22} letterSpacing="0.12em" fill={c} style={{ paintOrder: "stroke" }} stroke="#040A14" strokeWidth={6}>
                {p.labelEn.toUpperCase()}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
