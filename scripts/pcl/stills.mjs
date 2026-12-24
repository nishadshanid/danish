#!/usr/bin/env node
// QA stills for PclTeamMystery: node scripts/pcl/stills.mjs <outDir> t1,t2,... [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
const [outDir, ts, sc = "0.4", id = "PclTeamMystery"] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { withSong: false };
const composition = await selectComposition({ serveUrl, id, inputProps });
for (const s of ts.split(",").map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * 30));
  const output = path.join(outDir, `t${s.toFixed(2).padStart(5, "0")}.jpg`);
  await renderStill({ composition, serveUrl, output, frame, inputProps, imageFormat: "jpeg", scale: Number(sc), logLevel: "error" });
  console.log(output);
}
rmSync(serveUrl, { recursive: true, force: true });
