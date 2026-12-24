#!/usr/bin/env node
// Render the Instagram (Follow) and YouTube (Subscribe) versions of a synced story, then master both.
//
//   npm run platforms -- <id>                 → out/<id>-instagram.mp4, out/<id>-youtube.mp4
//   npm run platforms -- <id> youtube         → only one version
//
// Uses src/data/stories/<id>.timed.json. Each version uses public/audio/narration-<id>.<platform>.synced.wav when it
// exists (end-card clip from sync_voice --cta-*, or a phrase swapped by swap_line.py), otherwise the main narration.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { master } from "./voice/master.mjs";

const [id, only] = process.argv.slice(2);
if (!id) {
  console.error("usage: npm run platforms -- <story-id> [instagram|youtube]");
  process.exit(1);
}
const src = `src/data/stories/${id}.timed.json`;
if (!existsSync(src)) {
  console.error(`${src} not found — run npm run voice first`);
  process.exit(1);
}
const base = JSON.parse(readFileSync(src, "utf8"));
mkdirSync("out/props", { recursive: true });

for (const platform of ["instagram", "youtube"]) {
  if (only && only !== platform) continue;
  const props = { ...base, platform, audio: { ...base.audio } };
  // this platform's own narration: main take + its end-card clip (sync_voice --cta-*) or a swapped phrase (swap_line.py)
  if (existsSync(`public/audio/narration-${id}.${platform}.synced.wav`)) {
    props.audio.narration = `audio/narration-${id}.${platform}.synced.wav`;
    const env = `public/audio/narration-${id}.${platform}.env.json`;
    if (existsSync(env)) props.audio.voiceEnv = JSON.parse(readFileSync(env, "utf8"));
    console.log(`  (${platform} voice for the end card)`);
  }
  // "My Cup of Cinema" (cup-*): each platform has its own music bed (film score on Instagram, CC-BY on YouTube)
  const bed = `audio/bgm-${id}-${platform === "youtube" ? "yt" : "ig"}.wav`;
  if (id.startsWith("cup-") && existsSync(`public/${bed}`)) props.audio.bgm = bed;
  const propsPath = `out/props/${id}-${platform}.json`;
  writeFileSync(propsPath, JSON.stringify(props));
  const out = `out/${id}-${platform}.mp4`;
  console.log(`\n▶ ${platform}: rendering ${out}`);
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", "Story", out, `--props=${propsPath}`, "--log=error"], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
  console.log(`✔ ${out}  (${master(out)})`);
}
