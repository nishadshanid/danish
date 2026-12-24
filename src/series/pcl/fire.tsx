import React, { useLayoutEffect, useRef } from "react";
import { useCurrentFrame } from "remotion";

/* PCL fire kit: code-drawn 2.5D fire, embers and spark bursts.
   Everything is a pure function of the frame (seeded), so renders are deterministic. */

export const FPS = 30;
export type Palette = "fire" | "green" | "gold";

// colour ramps: hot core → mid → outer (rgb)
const RAMPS: Record<Palette, [number, number, number][]> = {
  fire: [[255, 244, 200], [255, 170, 40], [235, 70, 10], [120, 14, 6]],
  green: [[230, 255, 220], [140, 255, 70], [40, 200, 40], [6, 70, 20]],
  gold: [[255, 250, 225], [255, 214, 90], [235, 140, 20], [110, 50, 6]],
};

export const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ramp = (p: Palette, k: number) => {
  const r = RAMPS[p];
  const x = Math.max(0, Math.min(0.999, k)) * (r.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  return r[i].map((v, j) => Math.round(lerp(v, r[i + 1][j], f)));
};

const useCanvas = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
};

/** Rising particle flames along the bottom of the frame (drawn at half res, additive). */
export const FireBed: React.FC<{ palette?: Palette; intensity?: number; height?: number; seed?: number; opacity?: number }> = ({
  palette = "fire",
  intensity = 1,
  height = 0.55,
  seed = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const W = 540;
  const H = 960;
  const ref = useCanvas(
    W,
    H,
    (ctx) => {
      ctx.globalCompositeOperation = "lighter";
      // flame tongues: two passes (wide dim outer, narrow bright core)
      const nz = (x: number) => Math.sin(x) * 0.5 + Math.sin(x * 2.3 + 1.7) * 0.3 + Math.sin(x * 5.1 + 0.4) * 0.2;
      for (const pass of [0, 1, 0]) {
        const K = pass ? 17 : 10;
        for (let c = 0; c < K; c++) {
          const x = ((c + rnd(c, seed + 9 + pass)) / K) * W;
          const hgt = H * height * (pass ? 0.45 : 0.75) * (0.3 + 0.7 * rnd(c, seed + 13 + pass)) * (0.6 + 0.4 * (0.5 + 0.5 * nz(t * (2.2 + rnd(c, seed) * 1.5) + c * 1.9))) * (0.75 + 0.5 * intensity);
          const w = (pass ? 34 : 64) * (0.6 + rnd(c, seed + 1 + pass) * 0.9);
          const sway = nz(t * 3 + c * 2.7) * 38;
          const sway2 = nz(t * 4.1 + c) * 22;
          const top = H - hgt;
          const [ir, ig, ib] = ramp(palette, pass ? 0.2 : 0.5);
          const [or, og, ob] = ramp(palette, pass ? 0.4 : 0.95);
          const g = ctx.createLinearGradient(0, H, 0, top);
          g.addColorStop(0, `rgba(${ir},${ig},${ib},${pass ? 0.38 : 0.34})`);
          g.addColorStop(0.55, `rgba(${or},${og},${ob},${pass ? 0.22 : 0.2})`);
          g.addColorStop(1, `rgba(${or},${og},${ob},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x - w, H + 10);
          ctx.bezierCurveTo(x - w * 1.1, H - hgt * 0.35, x - w * 0.3 + sway2, H - hgt * 0.7, x + sway, top);
          ctx.bezierCurveTo(x + w * 0.3 + sway2, H - hgt * 0.7, x + w * 1.1, H - hgt * 0.35, x + w, H + 10);
          ctx.closePath();
          ctx.fill();
        }
      }
      const N = Math.round(300 * intensity);
      for (let i = 0; i < N; i++) {
        const life = 0.9 + rnd(i, seed) * 1.1; // seconds
        const ph = (t / life + rnd(i, seed + 2)) % 1; // 0..1 age
        const x0 = rnd(i, seed + 3) * (W + 120) - 60;
        const rise = H * height * (0.55 + rnd(i, seed + 4) * 0.6);
        const sway = Math.sin(t * (1.5 + rnd(i, seed + 5) * 2) + i) * 18 * ph;
        const x = x0 + sway + Math.sin(ph * 3 + i) * 10;
        const y = H + 40 - ph * rise;
        const r = (34 + rnd(i, seed + 6) * 46) * (1 - ph * 0.75);
        const [cr, cg, cb] = ramp(palette, ph * 1.05);
        const a = (1 - ph) * (ph < 0.08 ? ph / 0.08 : 1) * 0.2;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // hot glow band at the base
      const [br, bg, bb] = ramp(palette, 0.35);
      const lg = ctx.createLinearGradient(0, H, 0, H * (1 - height * 0.6));
      lg.addColorStop(0, `rgba(${br},${bg},${bb},${0.28 * intensity})`);
      lg.addColorStop(1, `rgba(${br},${bg},${bb},0)`);
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
    },
    [frame, palette, intensity, height, seed],
  );
  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, mixBlendMode: "screen", filter: "blur(3.5px) saturate(1.2)" }}
    />
  );
};

/** Embers drifting upward in 3 parallax layers. */
export const Embers: React.FC<{ palette?: Palette; count?: number; seed?: number; speed?: number; opacity?: number }> = ({
  palette = "fire",
  count = 90,
  seed = 7,
  speed = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const W = 1080;
  const H = 1920;
  const ref = useCanvas(
    W,
    H,
    (ctx) => {
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < count; i++) {
        const layer = i % 3; // 0 far, 2 near
        const v = (180 + layer * 170 + rnd(i, seed) * 120) * speed; // px/s
        const span = H + 200;
        const y = H + 100 - ((t * v + rnd(i, seed + 1) * span) % span);
        const x = rnd(i, seed + 2) * W + Math.sin(t * (1 + rnd(i, seed + 3) * 2) + i) * (20 + layer * 14);
        const r = 1.6 + layer * 1.6 + rnd(i, seed + 4) * 1.5;
        const flick = 0.55 + 0.45 * Math.sin(t * 14 + i * 3.1);
        const [cr, cg, cb] = ramp(palette, 0.15 + rnd(i, seed + 5) * 0.35);
        // short streak (motion trail)
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${0.35 * flick})`;
        ctx.lineWidth = r * 0.9;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(t * 2 + i) * 4, y + v * 0.045);
        ctx.stroke();
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        g.addColorStop(0, `rgba(255,255,235,${0.95 * flick})`);
        g.addColorStop(0.25, `rgba(${cr},${cg},${cb},${0.8 * flick})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
      }
    },
    [frame, palette, count, seed, speed],
  );
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity }} />;
};

export type Burst = { at: number; x: number; y: number; n?: number; power?: number; palette?: Palette; spread?: "radial" | "up" | "edge"; w?: number; h?: number };

/** Spark bursts with gravity and streaks. Bursts fire at absolute seconds `at` (composition time). */
export const Sparks: React.FC<{ bursts: Burst[]; seed?: number }> = ({ bursts, seed = 3 }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const W = 1080;
  const H = 1920;
  const ref = useCanvas(
    W,
    H,
    (ctx) => {
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      bursts.forEach((b, bi) => {
        const age = t - b.at;
        if (age < 0 || age > 1.6) return;
        const n = b.n ?? 70;
        const pw = b.power ?? 1;
        for (let i = 0; i < n; i++) {
          const k = bi * 1000 + i;
          const life = 0.6 + rnd(k, seed) * 0.9;
          if (age > life) continue;
          let ang = rnd(k, seed + 1) * Math.PI * 2;
          let ox = 0;
          let oy = 0;
          if (b.spread === "up") ang = -Math.PI / 2 + (rnd(k, seed + 1) - 0.5) * 1.6;
          if (b.spread === "edge") {
            // emit from a rectangle outline (card edges)
            const w = b.w ?? 700;
            const h = b.h ?? 1000;
            const per = rnd(k, seed + 7) * 2 * (w + h);
            if (per < w) { ox = per - w / 2; oy = -h / 2; ang = -Math.PI / 2 + (rnd(k, 9) - 0.5) * 1.8; }
            else if (per < w + h) { ox = w / 2; oy = per - w - h / 2; ang = (rnd(k, 9) - 0.5) * 1.8; }
            else if (per < 2 * w + h) { ox = per - w - h - w / 2; oy = h / 2; ang = Math.PI / 2 + (rnd(k, 9) - 0.5) * 1.8; }
            else { ox = -w / 2; oy = per - 2 * w - h - h / 2; ang = Math.PI + (rnd(k, 9) - 0.5) * 1.8; }
          }
          const v = (420 + rnd(k, seed + 2) * 980) * pw;
          const drag = Math.exp(-age * 1.6);
          const dist = (v * (1 - drag)) / 1.6;
          const x = b.x + ox + Math.cos(ang) * dist;
          const y = b.y + oy + Math.sin(ang) * dist + 520 * age * age;
          const vx = Math.cos(ang) * v * drag;
          const vy = Math.sin(ang) * v * drag + 1040 * age;
          const fade = 1 - age / life;
          const [cr, cg, cb] = ramp(b.palette ?? "fire", 0.1 + (1 - fade) * 0.5);
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${fade})`;
          ctx.lineWidth = 1.5 + rnd(k, seed + 3) * 2.8;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - vx * 0.03, y - vy * 0.03);
          ctx.stroke();
          ctx.fillStyle = `rgba(255,255,230,${fade})`;
          ctx.beginPath();
          ctx.arc(x, y, ctx.lineWidth * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    },
    [frame, bursts, seed],
  );
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

/** Smoke wisps (dark, slow) for the top of fiery frames. */
export const Smoke: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.7, seed = 11 }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const W = 270;
  const H = 480;
  const ref = useCanvas(
    W,
    H,
    (ctx) => {
      for (let i = 0; i < 40; i++) {
        const life = 4 + rnd(i, seed) * 3;
        const ph = (t / life + rnd(i, seed + 1)) % 1;
        const x = rnd(i, seed + 2) * W + Math.sin(t * 0.6 + i) * 20;
        const y = H * 0.75 - ph * H * 0.9;
        const r = 40 + ph * 70;
        const a = Math.sin(ph * Math.PI) * 0.22;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(30,18,22,${a})`);
        g.addColorStop(1, "rgba(30,18,22,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
    [frame, seed],
  );
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, filter: "blur(6px)" }} />;
};
