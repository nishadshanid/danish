#!/usr/bin/env node
// marvel-team: render one or both platform versions and master to −14 LUFS / −1.5 dBTP.
//   node scripts/marvel-team/render.mjs [instagram|youtube]
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { master } from "../voice/master.mjs";

const only = process.argv[2];
mkdirSync("out/props", { recursive: true });
for (const platform of ["instagram", "youtube"]) {
  if (only && only !== platform) continue;
  const props = `out/props/marvel-team-${platform}.json`;
  writeFileSync(props, JSON.stringify({ platform }));
  const out = `out/marvel-team-${platform}.mp4`;
  console.log(`▶ ${platform}: ${out}`);
  const r = spawnSync("npx", ["remotion", "render", "src/index.ts", "MarvelTeam", out, `--props=${props}`, "--log=error", "--crf=17"], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
  console.log(`✔ ${out}  (${master(out, { lufs: -14, tp: -2.2 })})`);
}
