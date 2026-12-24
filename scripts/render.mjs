#!/usr/bin/env node
// Usage:
//   npm run render -- --all                                   # every episode → out/<id>.mp4
//   npm run render -- src/data/episodes/ep01-word-origins.json [extra remotion flags]
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const DIR = "src/data/episodes";
let files;
if (args[0] === "--all") {
  args.shift();
  files = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort().map((f) => `${DIR}/${f}`);
} else if (args[0]?.endsWith(".json")) {
  files = [args.shift()];
} else {
  files = [`${DIR}/ep01-word-origins.json`];
}

for (const file of files) {
  const path = resolve(file);
  if (!existsSync(path)) {
    console.error(`Episode file not found: ${path}`);
    process.exit(1);
  }
  const data = JSON.parse(readFileSync(path, "utf8"));
  const out = `out/${data.id}.mp4`;
  // Story files (illustrated format) have "shots"; fact episodes have "facts".
  const comp = Array.isArray(data.shots) ? "Story" : "Episode";
  console.log(`\n▶ ${file} → ${out} (${comp})`);
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", comp, out, `--props=${path}`, ...args], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
