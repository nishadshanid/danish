#!/usr/bin/env node
// MCU trivia Instagram Story stills (Doomsday look). Options go on IG's Quiz sticker, not the image.
//   node scripts/doomsday/render-mcu-quiz.mjs [set1|set2] [name filter…]
// set1 (4 Dec 2026) → out/stories/mcu-quiz/, setN → out/stories/mcu-quiz-N/ (set3 = 6 Dec)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const SETS = {
  set1: {
    dir: "out/stories/mcu-quiz",
    q: ["Where was Stormbreaker forged?", "Which Infinity Stone was inside Loki's scepter?", "Who killed Tony Stark's parents?", "In Endgame, which year did Tony & Steve travel to for the Tesseract?", "Which country does Doctor Doom rule?"],
  },
  set2: {
    dir: "out/stories/mcu-quiz-2",
    tag: "ROUND 2 · DOOMSDAY EDITION",
    q: ["What's the name of the AI that replaced JARVIS?", "Who picked up Mjolnir and handed it to Thor in Age of Ultron?", "What was Star-Lord's ship called in Guardians of the Galaxy?", "How many Infinity Stones did Thanos have on Titan?", "What is Doctor Doom's first name?"],
    qBg: { bg: "doomsday/quiz/doom-storm.jpg", bgY: -380 },
    endBg: { bg: "doomsday/quiz/doom-hand.jpg", bgY: 0 },
    a: ["FRIDAY", "Vision", "Milano", "4", "Victor"],
    ansBg: { bg: "doomsday/quiz/doom-hall.jpg", bgY: -230 },
  },
  set3: {
    dir: "out/stories/mcu-quiz-3",
    tag: "ROUND 3 · DOOMSDAY EDITION",
    q: ["Which Infinity Stone was hidden on Vormir?", "What gives the Black Panther his powers?", "Which planet is Thanos from?", "Which Sokovian city did Ultron lift into the sky?", "Which actor plays Doctor Doom in Doomsday?"],
    qBg: { bg: "doomsday/quiz/thor-lightning.jpg", bgY: -380 },
    endBg: { bg: "doomsday/quiz/doom-army.jpg", bgY: -60 },
    a: ["Soul Stone", "Heart-Shaped Herb", "Titan", "Novi Grad", "Robert Downey Jr."],
    ansBg: { bg: "doomsday/quiz/doom-army.jpg", bgY: -330 },
  },
};
// `node render-mcu-quiz.mjs <set> answers` renders only the next-day answer reveal (needs `a`) → <dir>/mcu-quiz-answers.png
// `node render-mcu-quiz.mjs ask` renders the "Ask me a question" Story (14 Dec) → out/stories/doomsday-ask/ask-me-a-question.png
const [setName = "set1", ...only] = process.argv.slice(2);
if (setName === "ask") {
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
  const inputProps = { kind: "ask" };
  const composition = await selectComposition({ serveUrl, id: "DdQuizStory", inputProps });
  mkdirSync("out/stories/doomsday-ask", { recursive: true });
  const output = "out/stories/doomsday-ask/ask-me-a-question.png";
  await renderStill({ composition, serveUrl, output, inputProps, imageFormat: "png", logLevel: "error" });
  console.log(output);
  process.exit(0);
}
const S = SETS[setName];
if (!S) throw new Error(`unknown set ${setName}`);
const total = S.q.length;
const list = [
  ["mcu-quiz-0-intro", { kind: "intro", total, tag: S.tag, ...S.endBg }],
  ...S.q.map((question, i) => [`mcu-quiz-${i + 1}-question`, { kind: "question", n: i + 1, total, question, ...S.qBg }]),
  ["mcu-quiz-6-thanks", { kind: "thanks", ...S.endBg }],
];
if (S.a) list.push(["mcu-quiz-answers", { kind: "answers", title: (S.tag ?? "ROUND 1").split(" ·")[0], answers: S.q.map((q, i) => ({ q, a: S.a[i] })), footer: "TODAY'S ROUND IS LIVE · PLAY NOW", ...(S.ansBg ?? S.endBg) }]);
mkdirSync(S.dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const [name, inputProps] of list.filter(([n]) => !only.length || only.some((o) => n.includes(o)))) {
  const composition = await selectComposition({ serveUrl, id: "DdQuizStory", inputProps });
  const output = path.join(S.dir, `${name}.png`);
  await renderStill({ composition, serveUrl, output, inputProps, imageFormat: "png", logLevel: "error" });
  console.log(output);
}
