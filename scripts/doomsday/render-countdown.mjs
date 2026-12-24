#!/usr/bin/env node
// Doomsday 10-day character countdown (v2, clean + growing glitch) → out/stories/countdown/day-<n>-{story,post}.png
//   node scripts/doomsday/render-countdown.mjs [days…]      (no args = every day in the table)
//   node scripts/doomsday/render-countdown.mjs --preview=5,1  render the glitch level of those days with day 10's art
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

// days left → character. India release 17 Dec 2026, so Day 10 = 7 Dec … Day 1 (Doom) = 16 Dec. Sources: docs/sources-dd-countdown.md
const DAYS = {
  10: { cut: "thumbs/cut/cd-gambit.png", story: { x: -40, y: 140, h: 1780 }, post: { x: 25, y: 75, h: 1380 }, fade: [0.68, 1.0] },
  9: { cut: "thumbs/cut/cd-wanda.png", faceY: 0.08, story: { x: -77, y: 148, h: 1780 }, post: { x: -2, y: 90, h: 1380 }, fade: [0.65, 0.98] },
  8: { cut: "thumbs/cut/cd-reed.png", faceY: 0.44, story: { x: -353, y: 100, h: 1500 }, post: { x: -232, y: 54, h: 1150 }, fade: [0.7, 1.0] },
  7: { cut: "thumbs/cut/cd-cyclops.png", faceY: 0.075, story: { x: -336, y: 158, h: 1760 }, post: { x: -202, y: 98, h: 1360 }, fade: [0.65, 0.98] },
  6: { cut: "thumbs/cut/cd-magneto.png", faceY: 0.06, story: { x: -404, y: 178, h: 1700 }, post: { x: -260, y: 111, h: 1320 }, fade: [0.65, 0.98] },
  5: { cut: "thumbs/cut/cd-profx.png", faceY: 0.08, story: { x: -212, y: 159, h: 1640 }, post: { x: -107, y: 98, h: 1280 }, fade: [0.68, 1.0] },
  4: { cut: "thumbs/cut/cd-sam.png", faceY: 0.05, story: { x: -669, y: 190, h: 1600 }, post: { x: -474, y: 118, h: 1250 }, fade: [0.65, 0.98] },
  3: { cut: "thumbs/cut/cd-thor.png", faceY: 0.13, story: { x: -632, y: 56, h: 1800 }, post: { x: -438, y: 18, h: 1400 }, fade: [0.65, 0.98] },
  2: { cut: "thumbs/cut/cd-steve.png", faceY: 0.09, story: { x: -235, y: 135, h: 1720 }, post: { x: -127, y: 79, h: 1340 }, fade: [0.62, 0.95] },
  1: { cut: "thumbs/cut/cd-doom.png", story: { x: -240, y: 110, h: 1800 }, post: { x: -100, y: 60, h: 1360 }, fade: [0.62, 0.98] },
};
const args = process.argv.slice(2);
const prev = (args.find((a) => a.startsWith("--preview=")) ?? "").slice(10).split(",").filter(Boolean).map(Number);
const want = args.filter((a) => !a.startsWith("--")).map(Number);
const jobs = prev.length
  ? prev.map((d) => [`preview-glitch-day-${d}`, { ...(DAYS[d] ?? DAYS[10]), days: d }])
  : Object.entries(DAYS).filter(([d]) => !want.length || want.includes(Number(d))).map(([d, c]) => [`day-${d}`, { ...c, days: Number(d) }]);
const dir = "out/stories/countdown";
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const [name, inputProps] of jobs) {
  if (!existsSync(path.join("public", inputProps.cut))) { console.warn(`${name}: no cut-out yet`); continue; }
  for (const [kind, id] of [["story", "DdCountdownStory"], ["post", "DdCountdownPost"]]) {
    const composition = await selectComposition({ serveUrl, id, inputProps });
    const output = path.join(dir, `${name}-${kind}.png`);
    await renderStill({ composition, serveUrl, output, inputProps, imageFormat: "png", logLevel: "error" });
    console.log(output, `${composition.width}x${composition.height}`);
  }
}
