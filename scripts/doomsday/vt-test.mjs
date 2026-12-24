// Test of stepped (virtual-time) capture: node scripts/doomsday/vt-test.mjs <outDir>
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "site/doomsday/package.json"));
const puppeteer = require("puppeteer-core");
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--hide-scrollbars"] });
const page = await browser.newPage();
await page.setViewport({ width: 400, height: 640, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto("http://localhost:4730/blank", { waitUntil: "domcontentloaded" });
await page.evaluate(() => localStorage.setItem("bd.giveaway", "true"));
await page.goto("http://localhost:4730/games/first", { waitUntil: "networkidle0" });
const cdp = await page.createCDPSession();
const step = (ms) => new Promise((ok) => { cdp.once("Emulation.virtualTimeBudgetExpired", ok); cdp.send("Emulation.setVirtualTimePolicy", { policy: "advance", budget: ms }); });
await cdp.send("Emulation.setVirtualTimePolicy", { policy: "pause" });
const t0 = Date.now();
const log = [];
for (let f = 0; f < 90; f++) {
  await step(1000 / 30);
  if (f === 30) await page.evaluate(() => document.querySelector(".duo-card").click());
  const info = await page.evaluate(() => { const b = document.querySelector(".timer i"), c = document.querySelector(".duo-card"); return { now: Math.round(performance.now()), bar: b ? getComputedStyle(b).transform : "none-------------", card: c ? getComputedStyle(c).borderColor : "-" }; });
  const shot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
  writeFileSync(path.join(out, `f${String(f).padStart(3, "0")}.jpg`), Buffer.from(shot.data, "base64"));
  if (f % 10 === 0 || (f > 29 && f < 36)) log.push(`${f}: now ${info.now} bar ${info.bar.slice(7, 13)} border ${info.card}`);
}
console.log(log.join("\n"));
console.log("90 frames in", ((Date.now() - t0) / 1000).toFixed(1), "s real time");
await browser.close();
