import { Easing, interpolate } from "remotion";
import { places, routes, type LonLat } from "../data/geo";
import type { Episode, Fact } from "../data/schema";
import { W } from "../theme";
import { FACT_BEATS, type SceneSlot } from "./timeline";

/** Pixels per degree at zoom 1 (≈120° of longitude across the frame). */
export const K = 9;
/** Screen-space centre of the map (a little above the frame centre). */
export const MAP_CY = 900;

export interface Cam {
  /** focus, in world px (lon*K, -lat*K) */
  fx: number;
  fy: number;
  z: number;
}

export const world = ([lon, lat]: LonLat): [number, number] => [lon * K, -lat * K];

export const toScreen = (cam: Cam, [x, y]: [number, number]): [number, number] => [
  W / 2 + (x - cam.fx) * cam.z,
  MAP_CY + (y - cam.fy) * cam.z,
];

// ─── Route geometry ──────────────────────────────────────────────────────

const routeCache = new Map<string, [number, number][]>();

/** Smooth (Catmull-Rom) polyline in world px for a word's journey. */
export interface Journey {
  from: string;
  to: string;
  route: string;
}

export function routeSamples(geo: Journey): [number, number][] {
  const key = `${geo.from}|${geo.to}|${geo.route}`;
  const hit = routeCache.get(key);
  if (hit) return hit;

  const a = places[geo.from].at;
  const b = places[geo.to].at;
  let pts: LonLat[];
  if (geo.route === "arc") {
    // Simple bowed curve: control point offset perpendicular to the chord.
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    pts = [a, [mx - dy * 0.25, my + dx * 0.25], b];
  } else {
    pts = [a, ...routes[geo.route], b];
  }
  const P = pts.map(world);
  const out: [number, number][] = [];
  const steps = 24;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (q0: number, q1: number, q2: number, q3: number) =>
        0.5 * (2 * q1 + (-q0 + q2) * t + (2 * q0 - 5 * q1 + 4 * q2 - q3) * t2 + (-q0 + 3 * q1 - 3 * q2 + q3) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(P[P.length - 1]);
  routeCache.set(key, out);
  return out;
}

/** Cut a polyline at fraction `p` of its length; returns the partial line and its tip. */
export function partialLine(pts: [number, number][], p: number) {
  if (p <= 0) return { line: [pts[0]], tip: pts[0] };
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(d);
    total += d;
  }
  let target = Math.min(1, p) * total;
  const line: [number, number][] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (target <= seg[i - 1]) {
      const r = seg[i - 1] === 0 ? 0 : target / seg[i - 1];
      const tip: [number, number] = [
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r,
      ];
      line.push(tip);
      return { line, tip };
    }
    target -= seg[i - 1];
    line.push(pts[i]);
  }
  return { line, tip: pts[pts.length - 1] };
}

// ─── Per-fact map content ────────────────────────────────────────────────

export interface FactMap {
  journeys: (Journey & { labelMl?: string })[];
  markers: { place: string; labelMl?: string; year?: string }[];
  zoom: number;
  /** true when the map is the star of this fact (brighter) */
  prominent: boolean;
  /** place labels on the map (off when the fact's own typography already names them) */
  labels: boolean;
}

export function factMap(f: Fact): FactMap {
  const v = f.visual;
  if (v.type === "map") return { journeys: v.journeys, markers: v.markers, zoom: v.zoom, prominent: true, labels: true };
  if (v.type === "wordOrigin" && v.journey) return { journeys: [v.journey], markers: [], zoom: 1, prominent: true, labels: false };
  return { journeys: [], markers: [], zoom: 1, prominent: false, labels: false };
}

// ─── Camera keyframes ────────────────────────────────────────────────────

interface KF extends Cam {
  f: number;
}

const KERALA = world(places.kerala.at);

/** Fit points into the visual band of the frame (≈ 940 × 640 px). */
function fit(points: [number, number][], boxW = 940, boxH = 620): Cam {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const z = Math.min(boxW / Math.max(1, x1 - x0), boxH / Math.max(1, y1 - y0));
  return { fx: (x0 + x1) / 2, fy: (y0 + y1) / 2, z: Math.max(0.5, Math.min(14, z)) };
}

function buildKeyframes(ep: Episode, slots: SceneSlot[], fps: number): KF[] {
  const kfs: KF[] = [];
  const add = (f: number, c: Cam) => kfs.push({ f: Math.round(f), ...c });

  for (const s of slots) {
    const end = s.from + s.duration;
    const sec = (t: number) => s.from + t * fps;
    if (s.kind === "hook") {
      add(s.from, { fx: KERALA[0], fy: KERALA[1], z: 19 });
      add(end - Math.min(30, s.duration * 0.3), { fx: KERALA[0], fy: KERALA[1], z: 23 });
    } else if (s.kind === "fact") {
      const m = factMap(ep.facts[s.index]);
      if (!m.prominent) {
        // Quiet backdrop: Kerala, drifting a little differently for each fact.
        const dx = (s.index % 2 ? 1 : -1) * 40;
        add(s.from, { fx: KERALA[0] + dx, fy: KERALA[1] - 30, z: 4.2 });
        add(end - FACT_BEATS.exitLead * fps, { fx: KERALA[0] - dx, fy: KERALA[1] + 30, z: 4.8 });
        continue;
      }
      const pts = [
        ...m.journeys.flatMap((j) => routeSamples(j)),
        ...m.markers.map((mk) => world(places[mk.place].at)),
      ];
      const ov = fit(pts);
      ov.z = Math.min(14, ov.z * m.zoom);
      add(s.from, { ...ov, z: ov.z * 0.82 });
      add(sec(FACT_BEATS.visual), ov);
      if (m.journeys.length === 1) {
        const dst = world(places[m.journeys[0].to].at);
        add(sec(FACT_BEATS.payoff), { fx: (dst[0] + ov.fx * 2) / 3, fy: (dst[1] + ov.fy * 2) / 3, z: ov.z * 1.3 });
        add(end - FACT_BEATS.exitLead * fps, { fx: (dst[0] + ov.fx) / 2, fy: (dst[1] + ov.fy) / 2, z: ov.z * 1.55 });
      } else {
        add(end - FACT_BEATS.exitLead * fps, { ...ov, z: ov.z * 1.15 });
      }
    } else {
      add(s.from + s.duration * 0.2, { fx: KERALA[0], fy: KERALA[1], z: 7 });
      add(end, { fx: KERALA[0], fy: KERALA[1], z: 9 });
    }
  }
  return kfs.sort((a, b) => a.f - b.f);
}

const ease = Easing.inOut(Easing.cubic);

function cameraAt(kfs: KF[], frame: number): Cam {
  if (frame <= kfs[0].f) return kfs[0];
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (frame >= a.f && frame <= b.f) {
      const t = ease(b.f === a.f ? 1 : (frame - a.f) / (b.f - a.f));
      const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t);
      // Big zoom changes: pan in proportion to the change in view width so
      // the screen motion stays smooth instead of whipping away.
      let u = t;
      if (Math.abs(Math.log(b.z / a.z)) > 0.4) u = (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
      return { fx: a.fx + (b.fx - a.fx) * u, fy: a.fy + (b.fy - a.fy) * u, z };
    }
  }
  return kfs[kfs.length - 1];
}

// ─── Full map state for a frame ──────────────────────────────────────────

export interface RouteState {
  pts: [number, number][];
  progress: number;
  opacity: number;
  active: boolean;
}

export interface Label {
  key: string;
  at: [number, number];
  text: string;
  year?: string;
  opacity: number;
  emphasis: boolean;
  pulse: number;
}

export interface MapState {
  cam: Cam;
  keralaDraw: number;
  keralaGlow: number;
  landOpacity: number;
  /** 0…1 how strongly the map should show (prominent map facts = 1) */
  presence: number;
  routes: RouteState[];
  labels: Label[];
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function makeMapStateFn(ep: Episode, slots: SceneSlot[], fps: number) {
  const kfs = buildKeyframes(ep, slots, fps);
  const hook = slots[0];
  const factSlots = slots.filter((s) => s.kind === "fact");
  const maps = ep.facts.map(factMap);

  return (frame: number): MapState => {
    const cam = cameraAt(kfs, frame);
    const keralaDraw = interpolate(frame, [hook.from + 4, hook.from + hook.duration * 0.6], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    });
    const keralaGlow = 0.55 + 0.25 * Math.sin(frame / 18);

    const routes: RouteState[] = [];
    const labels: Label[] = [];
    let presence = frame < hook.from + hook.duration ? 1 : 0.9;

    const s = factSlots.find((fs) => frame >= fs.from && frame < fs.from + fs.duration);
    if (s) {
      const m = maps[s.index];
      const local = (frame - s.from) / fps;
      const dur = s.duration / fps;
      const fadeOut = clamp01((dur - local) / 0.5);
      const fadeIn = clamp01(local / 0.4);
      // ease presence between facts so the map doesn't pop
      const want = m.prominent ? 1 : 0.32;
      presence = want;
      if (local < 0.6) {
        const prev = s.index > 0 ? (maps[s.index - 1].prominent ? 1 : 0.32) : 1;
        presence = prev + (want - prev) * Easing.inOut(Easing.cubic)(local / 0.6);
      }
      m.journeys.forEach((j, ji) => {
        const t0 = FACT_BEATS.visual + ji * 0.6;
        const p = clamp01((local - t0) / (FACT_BEATS.payoff - FACT_BEATS.visual));
        routes.push({ pts: routeSamples(j), progress: Easing.inOut(Easing.cubic)(p), opacity: fadeOut * fadeIn, active: true });
        labels.push({
          key: `f${ji}`,
          at: world(places[j.from].at),
          text: places[j.from].nameMl,
          opacity: m.labels ? clamp01((local - t0 + 0.4) / 0.5) * fadeOut : 0,
          emphasis: false,
          pulse: 0,
        });
        labels.push({
          key: `t${ji}`,
          at: world(places[j.to].at),
          text: j.labelMl ?? places[j.to].nameMl,
          opacity: m.labels ? clamp01((local - FACT_BEATS.payoff - ji * 0.6 + 0.3) / 0.5) * fadeOut : 0,
          emphasis: true,
          pulse: clamp01(local - FACT_BEATS.payoff),
        });
      });
      m.markers.forEach((mk, mi) => {
        const t0 = FACT_BEATS.visual + 0.3 + mi * 0.45;
        labels.push({
          key: `m${mi}`,
          at: world(places[mk.place].at),
          text: mk.labelMl ?? places[mk.place].nameMl,
          year: mk.year,
          opacity: clamp01((local - t0) / 0.5) * fadeOut,
          emphasis: mi === 0,
          pulse: clamp01((local - t0) / 1.2),
        });
      });
    }

    // The coarse world landmass fades back when we're zoomed into Kerala.
    const landOpacity = interpolate(cam.z, [1, 6, 14], [1, 0.75, 0.4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return { cam, keralaDraw, keralaGlow, landOpacity, presence, routes, labels };
  };
}
