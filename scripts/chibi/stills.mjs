#!/usr/bin/env node
// Chibi QA stills: bundle once, render frames at given times.
//   node scripts/chibi/stills.mjs <compId> <outDir> <t1,t2,...> [scale=0.3] [platform]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const [id, outDir, times, scale = "0.3", platform = "youtube"] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { platform };
const composition = await selectComposition({ serveUrl, id, inputProps });
for (const ts of times.split(",").map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(ts * composition.fps));
  const output = path.join(outDir, `t${ts.toFixed(2).padStart(6, "0")}.jpg`);
  await renderStill({ composition, serveUrl, output, frame, inputProps, imageFormat: "jpeg", scale: Number(scale), logLevel: "error" });
  console.log(output);
}
// drop the temp bundle (each one copies public/, ~8 GB; they filled the disk on 2026-12-12)
rmSync(serveUrl, { recursive: true, force: true });
