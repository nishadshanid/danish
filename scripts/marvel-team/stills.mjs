import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [outDir, times, platform="instagram"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { platform };
const comp = await selectComposition({ serveUrl, id: "MarvelTeam", inputProps });
for (const t of times.split(",").map(Number)) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(t * 30));
  await renderStill({ serveUrl, composition: comp, frame, output: path.join(outDir, `t${t.toFixed(2).padStart(7,"0")}.jpg`), imageFormat: "jpeg", scale: 0.4, inputProps });
}
console.log("done", comp.durationInFrames);
