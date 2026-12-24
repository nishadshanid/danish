#!/usr/bin/env node
// Usage: npm run script            (all episodes)
//        npm run script -- <file>  (one episode)
// Writes docs/script-<id>.md (narration + timecodes, for recording) and
// docs/sources-<id>.md (source list, ready to paste into the video description).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const DIR = "src/data/episodes";
const files = process.argv[2] ? [process.argv[2]] : readdirSync(DIR).filter((f) => f.endsWith(".json")).sort().map((f) => `${DIR}/${f}`);
const ts = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const one = (v) => [].concat(v).join(" ");
// Mirrors FACT_BEATS in src/lib/timeline.ts
const PAYOFF = 3.8;
const BODY = 4.6;

mkdirSync("docs", { recursive: true });

/** Story format (illustrated, "shots"): one row per shot, timecodes include transition overlaps. */
function exportStory(st) {
  const tr = st.transitionSec ?? 0.4;
  let t = 0;
  let md = `# ${st.seriesTitle}: ${st.title}\n\nRecord against these timecodes and save the take as \`public/${st.audio?.narration ?? "audio/narration.wav"}\`.\n\n`;
  md += `| # | Scene | Start | End | Narration | On screen |\n|---|---|---|---|---|---|\n`;
  const srcs = [];
  st.shots.forEach((sh, i) => {
    const pills = (sh.pills ?? []).map((p) => p.ml).join(" → ");
    md += `| ${i + 1} | ${sh.scene} | ${ts(t)} | ${ts(t + sh.durationSec)} | ${sh.narration ?? ""} | ${pills} |\n`;
    (sh.sources ?? []).forEach((x) => srcs.push(`- (shot ${i + 1}) ${x}`));
    t += sh.durationSec - tr;
  });
  md += `\nTotal: ${ts(t + tr)}\n`;
  writeFileSync(`docs/script-${st.id}.md`, md);
  writeFileSync(`docs/sources-${st.id}.md`, `# Sources: ${st.title}\n\n${srcs.join("\n")}\n`);
  console.log(`docs/script-${st.id}.md, docs/sources-${st.id}.md`);
}

const storyDir = "src/data/stories";
if (!process.argv[2]) {
  try {
    readdirSync(storyDir).filter((f) => f.endsWith(".json")).forEach((f) => exportStory(JSON.parse(readFileSync(`${storyDir}/${f}`, "utf8"))));
  } catch {}
}

for (const path of files) {
  const ep = JSON.parse(readFileSync(path, "utf8"));
  if (Array.isArray(ep.shots)) {
    exportStory(ep);
    continue;
  }
  const scenes = [
    { label: "Hook", sec: ep.hook.durationSec ?? 4, onScreen: one(ep.hook.text), narration: ep.hook.narration },
    ...ep.facts.map((f, i) => ({
      label: `Fact ${i + 1} (${f.category}, ${f.visual.type})`,
      sec: f.durationSec ?? 10,
      onScreen: `**${one(f.headlineMl)}**: ${one(f.bodyMl)}`,
      narration: f.narration,
    })),
    { label: "Closing", sec: ep.closing.durationSec ?? 5, onScreen: one(ep.closing.line), narration: ep.closing.narration },
  ];
  let t = 0;
  let md = `# ${ep.seriesTitle}, episode ${ep.episodeNumber}: ${ep.episodeTitle}\n\n`;
  md += `Record one continuous take against these timecodes and save it as \`public/${ep.audio?.narration ?? "audio/narration.wav"}\`. You can also record one take per scene and join them.\n\n`;
  md += `In each fact, the visual's key moment lands at about +${PAYOFF}s and the body text appears at about +${BODY}s. Keep a short breath at each fact change; the whoosh fills it.\n\n`;
  md += `| # | Scene | Start | End | Narration | On screen |\n|---|---|---|---|---|---|\n`;
  scenes.forEach((s, i) => {
    md += `| ${i + 1} | ${s.label} | ${ts(t)} | ${ts(t + s.sec)} | ${s.narration ?? ""} | ${s.onScreen} |\n`;
    t += s.sec;
  });
  md += `\nTotal: ${ts(t)}\n\n## Narration only (teleprompter)\n\n`;
  t = 0;
  md += scenes.map((s) => { const r = `**[${ts(t)}] ${s.label}**\n\n${s.narration ?? ""}\n`; t += s.sec; return r; }).join("\n");
  writeFileSync(`docs/script-${ep.id}.md`, md);

  let src = `# Sources: ${ep.seriesTitle} ${ep.episodeNumber} (${ep.episodeTitle})\n\n`;
  ep.facts.forEach((f, i) => {
    const badge = f.certainty && f.certainty !== "established" ? ` _(${f.certainty})_` : "";
    src += `${i + 1}. **${one(f.headlineMl)}**${badge}\n`;
    f.sources.forEach((s) => (src += `   - ${s}\n`));
  });
  writeFileSync(`docs/sources-${ep.id}.md`, src);
  console.log(`docs/script-${ep.id}.md, docs/sources-${ep.id}.md (${t}s)`);
}
