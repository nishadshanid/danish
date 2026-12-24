#!/usr/bin/env node
// Thumbnails: bundle once, then render every entry of src/data/thumbs.json (or only the given ids) to out/thumbs/<folder>/
// (each entry's `folder`, e.g. "doomsday/movie-recap", sorts the images by video type).
//
//   node scripts/thumbs.mjs [id ...]
//
// layout "portrait" = 1080×1920 Short/Reel cover, "wide" = 1920×1080 YouTube thumbnail.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

const COMP = { doom: { portrait: "ThumbDoom" }, bold: { portrait: "ThumbBoldTall", wide: "ThumbBold" }, recap: { wide: "ThumbRecapWide" }, ultimate: { portrait: "ThumbUltimateTall", wide: "ThumbUltimate" }, cup: { portrait: "ThumbCup" }, movies: { portrait: "ThumbMovies" }, channel: { portrait: "ThumbChannel", wide: "ThumbChannelWide" } };
const only = process.argv.slice(2);
const list = JSON.parse(readFileSync("src/data/thumbs.json", "utf8")).filter((e) => !only.length || only.includes(e.id));
if (!list.length) throw new Error("no matching entries in src/data/thumbs.json");
mkdirSync("out/thumbs", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const e of list) {
  const id = COMP[e.template]?.[e.layout];
  if (!id) throw new Error(`no thumbnail template "${e.template}" for layout "${e.layout}"`);
  const composition = await selectComposition({ serveUrl, id, inputProps: e.props });
  const dir = path.join("out/thumbs", e.folder ?? "");
  mkdirSync(dir, { recursive: true });
  const output = path.join(dir, `${e.id}-${e.layout === "wide" ? "yt" : "cover"}.jpg`);
  await renderStill({ composition, serveUrl, output, inputProps: e.props, imageFormat: "jpeg", jpegQuality: 92, logLevel: "error" });
  console.log(output, `${composition.width}x${composition.height}`);
}
// drop the temp bundle (each one copies public/, ~8 GB)
rmSync(serveUrl, { recursive: true, force: true });
