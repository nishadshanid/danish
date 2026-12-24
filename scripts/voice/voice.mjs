#!/usr/bin/env node
// Polish a narration take, sync it to the story, render, and master the final loudness.
//
//   npm run voice -- <story-id> <recording>          e.g. npm run voice -- channel-intro-v2 recordings/intro.m4a
//   npm run voice -- <story-id> <main> --instagram=<follow clip> --youtube=<subscribe clip>
//   npm run voice -- <story-id> <recording> --no-render
//   npm run voice -- <story-id> <recording> --cuts=1.7,4.9,…   force line breaks (times from the report)
//   npm run voice -- <story-id> <recording> --dry              no room sheen on the voice
//   npm run voice -- <story-id> <recording> --natural          lighter, more natural polish (one gentle denoise, no echo)
//
// Output: out/<id>-instagram.mp4 + out/<id>-youtube.mp4 (audio mastered to −14 LUFS, true peak ≤ −1.5 dBTP) and docs/voice-report-<id>.md
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const [id, rec, ...rest] = process.argv.slice(2);
if (!id || !rec) {
  console.error("usage: npm run voice -- <story-id> <recording file>");
  process.exit(1);
}
if (!existsSync(rec)) {
  console.error(`recording not found: ${rec}`);
  process.exit(1);
}
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

console.log("\n▶ 1/3 polishing the voice");
run("python3", ["-I", "scripts/voice/process_voice.py", id, rec, ...rest.filter((a) => a === "--dry" || a === "--natural" || a === "--enhance")]);
// separate end-card recordings: --instagram=<file> (follow) and --youtube=<file> (subscribe)
const ctaArgs = [];
for (const plat of ["instagram", "youtube"]) {
  const arg = rest.find((a) => a.startsWith(`--${plat}=`));
  if (!arg) continue;
  const file = arg.slice(plat.length + 3);
  if (!existsSync(file)) {
    console.error(`${plat} recording not found: ${file}`);
    process.exit(1);
  }
  console.log(`\n▶ polishing the ${plat} end-card line`);
  run("python3", ["-I", "scripts/voice/process_voice.py", `${id}-${plat}-cta`, file, ...rest.filter((a) => a === "--dry" || a === "--natural" || a === "--enhance")]);
  ctaArgs.push(`--cta-${plat}=public/audio/narration-${id}-${plat}-cta.wav`);
}
console.log("\n▶ 2/3 syncing lines to shots");
run("python3", ["-I", "scripts/voice/sync_voice.py", id, ...ctaArgs, ...rest.filter((a) => a.startsWith("--cuts=") || a.startsWith("--words=") || a.startsWith("--lead=") || a.startsWith("--tail=") || a === "--keep-timing")]);
if (rest.includes("--no-render")) process.exit(0);

console.log("\n▶ 3/3 rendering Instagram + YouTube versions (mastered to −14 LUFS)");
run("node", ["scripts/render-platforms.mjs", id]);
console.log(`  report: docs/voice-report-${id}.md`);
