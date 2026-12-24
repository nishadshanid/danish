#!/usr/bin/env node
// Join separately rendered parts of one long video and master the result once.
//
//   node scripts/doomsday/join-parts.mjs <id> <parts=4> [--lufs=-14] [--tp=-1.5]
//
// Reads  out/<id>-p1-raw.mp4 … out/<id>-pN-raw.mp4  (unmastered renders of <id>-p1 … <id>-pN, same size / fps / codec)
// Writes out/<id>-youtube.mp4 (picture stream-copied, audio re-encoded once, then two-pass loudnorm).
// Each part starts and ends on black, so the joins are plain cuts. The audio is decoded and re-encoded as one stream,
// because stream-copied AAC leaves a priming gap (a tick) at every join.
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { master } from "../voice/master.mjs";

const FF = "tools/ffmpeg/ffmpeg", FP = "tools/ffmpeg/ffprobe";
const args = process.argv.slice(2);
const [id, nRaw = "4"] = args.filter((a) => !a.startsWith("--"));
const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
if (!id) throw new Error("usage: join-parts.mjs <id> <parts>");
const n = Number(nRaw);
const parts = Array.from({ length: n }, (_, i) => `out/${id}-p${i + 1}-raw.mp4`);
for (const p of parts) if (!existsSync(p)) throw new Error(`missing ${p}`);

const probe = (f) => JSON.parse(execFileSync(FP, ["-v", "error", "-show_streams", "-show_format", "-of", "json", f], { encoding: "utf8" }));
const sig = (f) => {
  const v = probe(f).streams.find((s) => s.codec_type === "video");
  return `${v.codec_name} ${v.width}x${v.height} ${v.r_frame_rate} ${v.pix_fmt}`;
};
const sigs = parts.map(sig);
if (new Set(sigs).size !== 1) throw new Error(`parts differ: ${sigs.join(" | ")}`);
let at = 0;
for (const p of parts) {
  const d = Number(probe(p).format.duration);
  console.log(`${p}  ${d.toFixed(2)} s  starts ${at.toFixed(2)}`);
  at += d;
}

const list = `out/${id}-parts.txt`;
writeFileSync(list, parts.map((p) => `file '${path.resolve(p)}'`).join("\n") + "\n");
const out = `out/${id}-youtube.mp4`;
execFileSync(FF, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", out], { stdio: "inherit" });
master(out, { lufs: Number(opt.lufs ?? -14), tp: Number(opt.tp ?? -1.5) });
console.log(`joined ${n} parts → ${out}  (${Number(probe(out).format.duration).toFixed(2)} s, parts sum ${at.toFixed(2)} s)`);
