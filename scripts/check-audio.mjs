#!/usr/bin/env node
// Usage: npm run check-audio   — lists each episode's audio files and whether they exist in /public.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const DIR = "src/data/episodes";
for (const f of readdirSync(DIR).filter((x) => x.endsWith(".json")).sort()) {
  const ep = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8"));
  const a = ep.audio ?? {};
  console.log(`\n${ep.id}`);
  for (const [k, p] of [["narration", a.narration], ["bgm", a.bgm], ["sfx.transition", a.sfx?.transition], ["sfx.reveal", a.sfx?.reveal], ["sfx.tick", a.sfx?.tick]]) {
    if (!p) console.log(`  –  ${k.padEnd(15)} (not configured)`);
    else {
      const ok = existsSync(`public/${p}`);
      console.log(`  ${ok ? "✓" : "✗"}  ${k.padEnd(15)} public/${p}${ok ? "" : k === "narration" ? "   (not recorded yet; the video renders without it)" : "   (missing; run npm run make-audio)"}`);
    }
  }
}
