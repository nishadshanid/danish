#!/usr/bin/env node
// Toon stills: bundle once, render many stills, drop only this run's bundle.
//   node scripts/toon/stills.mjs <outDir> <scale> <compId[@frame]> [...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { rmSync, mkdirSync } from "node:fs";
import path from "node:path";

const [outDir, scale, ...items] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
try {
  const comps = {};
  for (const it of items) {
    const [id, fr = "0"] = it.split("@");
    comps[id] ??= await selectComposition({ serveUrl, id });
    const output = path.join(outDir, `${id}${it.includes("@") ? "-" + fr.padStart(4, "0") : ""}.jpg`);
    await renderStill({ composition: comps[id], serveUrl, frame: Number(fr), output, scale: Number(scale), imageFormat: "jpeg", jpegQuality: Number(process.env.JQ ?? 90), logLevel: "error" });
    console.log(output);
  }
} finally {
  rmSync(serveUrl, { recursive: true, force: true });
}
