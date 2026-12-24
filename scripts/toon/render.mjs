#!/usr/bin/env node
// Toon scenes: bundle once, render a composition to MP4, master to −14 LUFS / −1.5 dBTP, drop the temp bundle.
//   node scripts/toon/render.mjs <compId> <out.mp4>
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { rmSync } from "node:fs";
import path from "node:path";
import { master } from "../voice/master.mjs";

const [id, out] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
try {
  const composition = await selectComposition({ serveUrl, id });
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 17, outputLocation: out, logLevel: "error", onProgress: ({ progress }) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); } });
} finally {
  rmSync(serveUrl, { recursive: true, force: true });
}
console.log(`\n${out}: ${master(out)}`);
