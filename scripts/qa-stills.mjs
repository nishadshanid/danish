#!/usr/bin/env node
// QA stills: bundle once, then render chosen moments of a synced story at reduced scale.
//
//   node scripts/qa-stills.mjs <id> <outDir> [fracs=0.45,0.92] [shots=1,2,5]
//
// For every shot (or only the listed ones) it writes <outDir>/sNN-<k>.jpg at each fraction of the shot's length.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

const [id, outDir, fr = "0.45,0.92", only] = process.argv.slice(2);
const story = JSON.parse(readFileSync(`src/data/stories/${id}.timed.json`, "utf8"));
const fracs = fr.split(",").map(Number);
const pick = only ? only.split(",").map(Number) : null;
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Story", inputProps: story });
let t = 0;
for (let i = 0; i < story.shots.length; i++) {
  const d = story.shots[i].durationSec;
  if (!pick || pick.includes(i + 1))
    for (let k = 0; k < fracs.length; k++) {
      const frame = Math.min(composition.durationInFrames - 1, Math.round((t + d * fracs[k]) * composition.fps));
      const output = path.join(outDir, `s${String(i + 1).padStart(2, "0")}-${k}.jpg`);
      await renderStill({ composition, serveUrl, output, frame, inputProps: story, imageFormat: "jpeg", scale: 0.4, logLevel: "error" });
      console.log(output, `t=${(frame / composition.fps).toFixed(2)}`);
    }
  t += d - story.transitionSec;
}
// drop the temp bundle (each one copies public/, ~8 GB)
rmSync(serveUrl, { recursive: true, force: true });
