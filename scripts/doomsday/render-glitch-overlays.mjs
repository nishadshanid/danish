#!/usr/bin/env node
// Transparent glitch overlays for Canva, level 1 (faint) … 10 (total) → out/stories/countdown/glitch-overlays/glitch-L<nn>-{story,post}.png
//   node scripts/doomsday/render-glitch-overlays.mjs [levels…]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const want = process.argv.slice(2).map(Number).filter(Boolean);
const levels = want.length ? want : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const dir = "out/stories/countdown/glitch-overlays";
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const level of levels) {
  for (const [kind, id] of [["story", "DdGlitchStory"], ["post", "DdGlitchPost"]]) {
    const inputProps = { level };
    const composition = await selectComposition({ serveUrl, id, inputProps });
    const output = path.join(dir, `glitch-L${String(level).padStart(2, "0")}-${kind}.png`);
    await renderStill({ composition, serveUrl, output, inputProps, imageFormat: "png", logLevel: "error" });
    console.log(output);
  }
}
