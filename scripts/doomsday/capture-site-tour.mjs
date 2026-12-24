#!/usr/bin/env node
// Records the Doomsday Countdown website for the "site tour" video (dd-site-tour).
//
//   npm run bd                                   # the site preview must be running on port 4730
//   node scripts/doomsday/capture-site-tour.mjs [clip ...]
//
// Each clip is a scripted visit at phone size (400×640 CSS px, ×2 = 800×1280) with a visible tap dot.
// The recording is FRAME-EXACT: the page's clock is paused and stepped 1/30 s at a time (Chrome virtual time), and one
// screenshot is taken per step. Scrolls, transitions, timer bars and count-ups therefore move evenly whatever the PC is
// doing, and the clock waits while anything is still loading, so nothing pops in late. Before recording, every lazy
// picture on the page is loaded. Frames are joined into a 30 fps MP4 in public/doomsday/site-tour/.
// "cards" writes the five TVA cards as PNGs instead. marks.json keeps, per clip, the time of each event, so the
// video builder can start a clip at the right moment. Nothing personal is shown: the name is "Danish", the photo is
// the channel's Doom Danish picture, and the claim code is never opened.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "site/doomsday/package.json"));
const puppeteer = require("puppeteer-core");
const FF = path.join(ROOT, "tools/ffmpeg/ffmpeg");
const OUT = path.join(ROOT, "public/doomsday/site-tour");
const TMP = path.join(OUT, ".raw");
const BASE = process.env.SITE_BASE ?? "http://localhost:4730"; // the challenge clips (ch*) are recorded from the local challenge copy: SITE_BASE=http://localhost:4731
const [W, H, FPS] = [400, 640, 30];
mkdirSync(TMP, { recursive: true });

const titles = JSON.parse(readFileSync(path.join(ROOT, "site/doomsday/src/data/titles.json"), "utf8")).titles;
const film = (id) => JSON.parse(readFileSync(path.join(ROOT, `site/doomsday/src/data/films/${id}.json`), "utf8"));
const marksFile = path.join(OUT, "marks.json");
const marks = existsSync(marksFile) ? JSON.parse(readFileSync(marksFile, "utf8")) : {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--hide-scrollbars"] });

/** A fresh "phone" with the wanted saved state. */
async function phone(state = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  // While time is stepped by hand, the timestamp Chrome passes to animation callbacks is not on the same clock as
  // performance.now(), and the site's timer bars and count-ups compare the two. Hand them the same clock.
  await page.evaluateOnNewDocument(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf(() => cb(performance.now()));
  });
  await page.goto(BASE + "/blank-for-setup", { waitUntil: "domcontentloaded" });
  await page.evaluate((s) => {
    for (const [k, v] of Object.entries(s)) localStorage.setItem("bd." + k, JSON.stringify(v));
  }, { giveaway: true, chIntro: true, name: "Danish", ...state });
  return page;
}
/** Loads every picture on the page (the site lazy-loads them), so none appears late while scrolling. Real time, off camera. */
async function preload(page) {
  await page.evaluate(async () => {
    document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
    const h = document.scrollingElement.scrollHeight;
    for (let y = 0; y <= h; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
    scrollTo(0, 0);
    await Promise.all([...document.images].map((i) => (i.complete ? i.decode().catch(() => {}) : new Promise((r) => { i.onload = i.onerror = r; }))));
    await document.fonts.ready;
  });
  await wait(250);
}

/** The stepped recorder. Time on the page only moves inside frames() / skip(). */
class Rec {
  constructor(page, cdp, name, policy) { Object.assign(this, { page, cdp, name, policy, n: 0, m: {} }); this.dir = path.join(TMP, name); rmSync(this.dir, { recursive: true, force: true }); mkdirSync(this.dir, { recursive: true }); }
  static async start(page, name, { live = false } = {}) {
    const cdp = await page.createCDPSession();
    const policy = live ? "advance" : "pauseIfNetworkFetchesPending"; // "advance" for pages with an embedded player that never goes idle
    await cdp.send("Emulation.setVirtualTimePolicy", { policy: "pause" });
    return new Rec(page, cdp, name, policy);
  }
  step() {
    return new Promise((ok) => { this.cdp.once("Emulation.virtualTimeBudgetExpired", ok); this.cdp.send("Emulation.setVirtualTimePolicy", { policy: this.policy, budget: 1000 / FPS }); });
  }
  async frames(k) {
    for (let i = 0; i < k; i++) {
      await this.step();
      const shot = await this.cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 93 });
      writeFileSync(path.join(this.dir, `f${String(this.n++).padStart(5, "0")}.jpg`), Buffer.from(shot.data, "base64"));
    }
  }
  sec(s) { return this.frames(Math.round(s * FPS)); }
  /** Lets time pass without recording (before the clip starts). */
  async skip(s) { for (let i = 0; i < Math.round(s * FPS); i++) await this.step(); }
  mark(k) { this.m[k] = +(this.n / FPS).toFixed(2); }
  /** Records until `sel` is on the page. */
  async until(sel, max = 8) { for (let i = 0; i < max * FPS && !(await this.page.$(sel)); i++) await this.frames(1); }
  async skipUntil(sel, max = 8) { for (let i = 0; i < max * FPS && !(await this.page.$(sel)); i++) await this.step(); }
  async end() {
    const out = path.join(OUT, this.name + ".mp4");
    execFileSync(FF, ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(this.dir, "f%05d.jpg"), "-vf", `scale=${W * 2}:${H * 2}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-an", out]);
    marks[this.name] = { ...this.m, dur: +(this.n / FPS).toFixed(2) };
    writeFileSync(marksFile, JSON.stringify(marks, null, 1));
    console.log(this.name, JSON.stringify(marks[this.name]));
  }
}

/** The tap dot: a soft ring that lands where the next tap happens. */
async function dot(page) {
  await page.evaluate(() => {
    if (document.getElementById("tapdot")) return;
    const s = document.createElement("style");
    s.textContent = "#tapdot{position:fixed;z-index:99999;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,.28);border:2.5px solid rgba(255,255,255,.95);box-shadow:0 0 22px rgba(125,255,180,.9);pointer-events:none;opacity:0;transform:scale(1.5);transition:opacity .12s,transform .14s}#tapdot.on{opacity:1;transform:scale(1)}#tapdot.hit{transform:scale(.72)}";
    document.head.appendChild(s);
    const d = document.createElement("div");
    d.id = "tapdot";
    document.body.appendChild(d);
  });
}
/** Shows the dot on an element for a few frames, then presses it. */
async function tapEl(rec, el, { press = "click", lead = 5 } = {}) {
  const page = rec.page;
  await dot(page);
  const b = await el.boundingBox();
  if (!b) return;
  const [x, y] = [b.x + b.width / 2, Math.min(H - 16, b.y + b.height / 2)];
  await page.evaluate((x, y) => { const d = document.getElementById("tapdot"); d.style.left = x + "px"; d.style.top = y + "px"; d.className = "on"; }, x, y);
  await rec.frames(lead);
  await page.evaluate(() => (document.getElementById("tapdot").className = "on hit"));
  if (press === "pointer") await el.evaluate((e) => e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 })));
  else if (press === "mouse") await page.mouse.click(x, y);
  else await el.evaluate((e) => e.click());
  await rec.frames(3);
  await page.evaluate(() => (document.getElementById("tapdot").className = ""));
}
const tap = async (rec, sel, nth = 0, o) => { const els = await rec.page.$$(sel); if (els[nth]) await tapEl(rec, els[nth], o); };
/** Starts an eased scroll of the page (or a scrolling box) to `top` lasting `ms` of page time; it plays as frames are recorded. */
const scroll = (page, top, ms = 900, sel = null) =>
  page.evaluate((top, ms, sel) => {
    const box = sel ? document.querySelector(sel) : document.scrollingElement;
    const from = box.scrollTop, t0 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; box.scrollTop = from + (top - from) * e; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, top, ms, sel);
const topOf = (page, sel, offset = 80) => page.$eval(sel, (e, o) => Math.max(0, e.getBoundingClientRect().top + scrollY - o), offset);
const texts = (page, sel) => page.$$eval(sel, (o) => o.map((x) => x.innerText.trim()));

const CLIPS = {
  // first visit: Home, the giveaway pop-up rises, it is closed, then a slow look down the Home page
  async home() {
    const page = await phone({ giveaway: false });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await preload(page);
    await page.reload({ waitUntil: "networkidle0" }); // restart the pop-up's own timer, pictures now cached
    // the user wants the TVA cards kept a surprise in the video: the pop-up's gold card is blurred in the recording only
    await page.addStyleTag({ content: ".give img{filter:blur(9px)}" });
    const rec = await Rec.start(page, "home");
    await rec.skip(0.5);
    await rec.until(".give");
    rec.mark("popup");
    await rec.sec(3.1);
    rec.mark("close");
    await tap(rec, ".give-x");
    await rec.sec(1.3);
    rec.mark("scroll");
    await scroll(page, await topOf(page, ".rail", 150), 4300);
    await rec.sec(4.6);
    await rec.end();
  },
  async watch() {
    const page = await phone();
    await page.goto(BASE + "/watch", { waitUntil: "networkidle0" });
    await preload(page);
    const rec = await Rec.start(page, "watch");
    await rec.skip(0.3);
    await scroll(page, await topOf(page, ".grid", 96), 1300);
    await rec.sec(1.5);
    for (let i = 0; i < 3; i++) { rec.mark("tick" + i); await tap(rec, ".poster-tick", i, { lead: 4 }); await rec.frames(4); }
    await scroll(page, (await topOf(page, ".grid", 96)) + 330, 2000);
    await rec.sec(2.1);
    rec.mark("open");
    await tap(rec, ".poster-open", 4);
    await rec.sec(2.0);
    await rec.end();
  },
  // the Watch tab in one go, timed to the voice (lines 7–9, clip time 0 = 14.20 s of the take): the 16 must-watch titles,
  // then "All" → Release order → Story order, then three posters are ticked
  async routes() {
    const page = await phone({ route: "must", order: "release" });
    await page.goto(BASE + "/watch", { waitUntil: "networkidle0" });
    await preload(page);
    for (const i of [2, 1, 0]) { await (await page.$$(".seg[aria-label=Route] button"))[i].evaluate((e) => e.click()); await wait(150); await preload(page); } // every route's posters cached
    const top = await topOf(page, ".seg", 84);
    await page.evaluate((y) => scrollTo(0, y), top);
    const rec = await Rec.start(page, "routes");
    const to = async (s) => { const k = Math.round(s * FPS) - rec.n; if (k > 0) await rec.frames(k); };
    await rec.skip(0.3);
    await scroll(page, top + 520, 3300);
    await to(3.5);
    await scroll(page, top, 1100);
    await to(5.55);
    rec.mark("all");
    await tap(rec, ".seg[aria-label=Route] button", 2);
    await to(7.45);
    rec.mark("release");
    await tap(rec, ".seg.slim button", 0);
    await scroll(page, top + 60, 1300);
    await to(9.2);
    rec.mark("story");
    await tap(rec, ".seg.slim button", 1);
    await to(9.9);
    await scroll(page, top + 760, 2300);
    await to(12.3);
    rec.mark("tick");
    const vis = [];
    for (const el of await page.$$(".poster-tick")) { const b = await el.boundingBox(); if (b && b.y > 130 && b.y + b.height < H - 70) vis.push(el); }
    for (const el of vis.slice(0, 3)) { await tapEl(rec, el, { lead: 4 }); await rec.frames(5); }
    await scroll(page, top + 900, 2200);
    await to(15.2);
    await rec.end();
  },
  // dd-char-quiz: the 24-character quiz. Five questions are answered off camera, then the last four are tapped quickly
  // and the result card appears (clip time 0 = the start of the script's "ee website-il poyittu…" shot)
  async quiz2() {
    const page = await phone({ followAsk: { ig: true, yt: true } }); // the follow pop-up stays out of the recording
    await page.goto(BASE + "/games/character", { waitUntil: "networkidle0" });
    await preload(page);
    for (let i = 0; i < 5; i++) { const o = await page.$$(".opts .opt"); await o[(i * 3) % o.length].evaluate((e) => e.click()); await wait(200); }
    const rec = await Rec.start(page, "quiz2");
    const to = async (s) => { const k = Math.round(s * FPS) - rec.n; if (k > 0) await rec.frames(k); };
    await rec.skip(0.6);
    for (let i = 0; i < 4; i++) {
      await to(0.75 + i * 0.7);
      rec.mark("tap" + i);
      await tap(rec, ".opts .opt", [1, 2, 0, 3][i], { lead: 4 });
    }
    await rec.until(".card-canvas.on", 6);
    rec.mark("card");
    await to(rec.n / FPS + 3.2);
    await rec.end();
  },
  // dd-char-quiz: the real Ant-Man share card ("Danish is Ant-Man"), drawn by the site itself. The quiz is answered
  // with the funny / warm-hearted answers until the result is Ant-Man.
  async antman() {
    const { QUESTIONS } = await import(path.join(ROOT, "site/doomsday/src/games/characterData.ts"));
    const page = await phone({ followAsk: { ig: true, yt: true } });
    await page.goto(BASE + "/games/character", { waitUntil: "networkidle0" });
    for (let play = 0; play < 25; play++) {
      for (let q = 0; q < 12 && (await page.$(".opts .opt")); q++) {
        const text = await page.$eval(".g-q", (e) => e.textContent);
        const answers = QUESTIONS.find((x) => x.q === text).a;
        const want = answers.find((a) => (a[1] === "joker" && a[2] === "heart") || (a[1] === "heart" && a[2] === "joker")) ?? answers.find((a) => a[1] === "joker" || a[1] === "heart") ?? answers[0];
        const opts = await page.$$(".opts .opt");
        for (const o of opts) if ((await o.evaluate((e) => e.textContent)) === want[0]) { await o.evaluate((e) => e.click()); break; }
        await wait(120);
      }
      await page.waitForSelector(".card-canvas.on", { timeout: 15000 });
      const who = await page.$eval(".rank", (e) => e.textContent);
      if (who === "Ant-Man") {
        const png = await page.$eval(".card-canvas", (c) => c.toDataURL("image/png"));
        writeFileSync(path.join(OUT, "card-antman.png"), Buffer.from(png.split(",")[1], "base64"));
        console.log("antman card written after", play + 1, "play(s)");
        return;
      }
      await page.$eval(".card-out .btn.ghost.block", (b) => b.click());
      await wait(200);
    }
    throw new Error("Ant-Man did not come up in 25 plays");
  },
  // the X-Men page: the recap video is started and plays, then the "why it matters" points
  async recap() {
    const page = await phone();
    await page.goto(BASE + "/t/x-men", { waitUntil: "networkidle2" });
    await preload(page);
    await wait(1200);
    const rec = await Rec.start(page, "recap", { live: true });
    await rec.skip(0.3);
    await scroll(page, await topOf(page, ".recap", 150), 1100);
    await rec.sec(1.3);
    rec.mark("play");
    await tapEl(rec, await page.$(".recap iframe"), { press: "mouse" });
    await rec.sec(3.3);
    rec.mark("points");
    await scroll(page, await topOf(page, ".points", 130), 1500);
    await rec.sec(2.6);
    await rec.end();
  },
  async games() {
    const page = await phone({ xp: 2350 });
    await page.goto(BASE + "/games", { waitUntil: "networkidle0" });
    await preload(page);
    const rec = await Rec.start(page, "games");
    await rec.skip(0.3);
    await scroll(page, 1900, 4200);
    await rec.sec(4.4);
    await rec.end();
  },
  // "Who is it?": the close-up pulls back, the right name is tapped, the whole portrait shows
  async face() {
    const page = await phone();
    const byImg = Object.fromEntries(film("avengers").games.filter((g) => g.type === "guess").flatMap((g) => g.items.map((it) => ["/" + it.img, it.a])));
    await page.goto(BASE + "/t/avengers", { waitUntil: "networkidle0" });
    await preload(page);
    const rec = await Rec.start(page, "face");
    await page.$$eval("button.tile", (t) => t[1].click());
    await rec.skipUntil(".g-frame img");
    await rec.skip(2.35); // the next pull-back of the picture comes 3 s after the round starts
    for (let round = 0; round < 2; round++) {
      await rec.sec(round ? 1.1 : 1.75);
      const src = await page.$eval(".g-frame img", (i) => i.getAttribute("src"));
      const names = await texts(page, ".stage .opt");
      rec.mark("answer" + round);
      await tap(rec, ".stage .opt", Math.max(0, names.indexOf(byImg[src])));
      await rec.sec(1.25);
      if (round === 0) { await tap(rec, ".g-foot .btn"); rec.mark("next"); }
    }
    await rec.end();
  },
  async colour() {
    const page = await phone();
    const byStrip = Object.fromEntries(titles.filter((t) => t.barcode).map((t) => ["/" + t.barcode, t.title]));
    await page.goto(BASE + "/games/colours", { waitUntil: "networkidle0" });
    await preload(page);
    await page.reload({ waitUntil: "networkidle0" });
    const rec = await Rec.start(page, "colour");
    await rec.skip(0.15);
    for (let round = 0; round < 3; round++) {
      await rec.sec(round ? 0.75 : 1.0);
      const src = await page.$eval(".g-colour .strip", (i) => i.getAttribute("src"));
      const names = await texts(page, ".stage .opt");
      rec.mark("answer" + round);
      await tap(rec, ".stage .opt", Math.max(0, names.indexOf(byStrip[src])));
      await rec.sec(1.05);
      await tap(rec, ".g-foot .btn");
      rec.mark("next" + round);
    }
    await rec.sec(0.6);
    await rec.end();
  },
  async first() {
    const page = await phone();
    const year = Object.fromEntries(titles.map((t) => [t.title, t.year]));
    await page.goto(BASE + "/games/first", { waitUntil: "networkidle0" });
    await preload(page);
    await page.reload({ waitUntil: "networkidle0" });
    const rec = await Rec.start(page, "first");
    await rec.skip(0.15);
    for (let round = 0; round < 4; round++) {
      await rec.until(".duo-card:not(:disabled)");
      await rec.sec(round ? 0.55 : 0.9);
      const names = await texts(page, ".duo-card .duo-title");
      rec.mark("answer" + round);
      await tap(rec, ".duo-card", year[names[0]] < year[names[1]] ? 0 : 1, { lead: 4 });
      await rec.sec(0.9);
    }
    await rec.end();
  },
  async slide() {
    const page = await phone();
    await page.goto(BASE + "/games/slide", { waitUntil: "networkidle0" });
    await preload(page);
    const read = () => page.$$eval(".slide > .stile", (els) => els.map((e) => (e.classList.contains("gap") ? 8 : Number(e.getAttribute("aria-label").split(" ")[1]) - 1)));
    const start = await read();
    const nb = (i) => [i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((j) => j >= 0 && j < 9);
    const prev = new Map([[start.join(""), null]]);
    const queue = [start];
    while (queue.length) {
      const b = queue.shift();
      if (b.join("") === "012345678") break;
      const g = b.indexOf(8);
      for (const j of nb(g)) { const c = [...b]; [c[g], c[j]] = [c[j], c[g]]; const k = c.join(""); if (!prev.has(k)) { prev.set(k, [b.join(""), j]); queue.push(c); } }
    }
    const moves = [];
    for (let k = "012345678"; prev.get(k); k = prev.get(k)[0]) moves.unshift(prev.get(k)[1]);
    const shown = Math.min(9, moves.length);
    const press = async (cell) => (await page.$$(".slide > .stile"))[cell].evaluate((e) => e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 })));
    for (const cell of moves.slice(0, moves.length - shown)) { await press(cell); await wait(30); }
    const rec = await Rec.start(page, "slide");
    await rec.sec(0.3);
    for (const cell of moves.slice(moves.length - shown)) { await tapEl(rec, (await page.$$(".slide > .stile"))[cell], { press: "pointer", lead: 3 }); await rec.frames(2); }
    rec.mark("solved");
    await rec.sec(2.4);
    await rec.end();
  },
  async character() {
    const page = await phone();
    await page.goto(BASE + "/games/character", { waitUntil: "networkidle0" });
    await preload(page);
    const rec = await Rec.start(page, "character");
    await rec.sec(0.5);
    for (const pick of [0, 0, 0, 1, 0, 2, 0]) { await tap(rec, ".stage .opt", pick, { lead: 4 }); await rec.frames(6); }
    rec.mark("result");
    await rec.until("canvas.card-canvas.on", 10);
    rec.mark("card");
    await rec.sec(0.9);
    await scroll(page, 96, 1100, ".stage-body");
    await rec.sec(2.6);
    await rec.end();
    console.log("  result:", await page.$eval(".card-out .rank", (e) => e.innerText));
  },
  // a finished game whose XP crosses into the Hunter rank: +XP, the bar, and the level-up button
  async xp() {
    const page = await phone({ xp: 4700 });
    const byStrip = Object.fromEntries(titles.filter((t) => t.barcode).map((t) => ["/" + t.barcode, t.title]));
    await page.goto(BASE + "/games/colours", { waitUntil: "networkidle0" });
    await preload(page);
    const click = (sel, nth = 0) => page.$$eval(sel, (els, n) => els[n]?.click(), nth);
    for (let i = 0; i < 20; i++) {
      const src = await page.$eval(".g-colour .strip", (im) => im.getAttribute("src"));
      const names = await texts(page, ".stage .opt");
      const right = names.indexOf(byStrip[src]);
      await click(".stage .opt", i < 8 ? right : (right + 1) % 4);
      await wait(120);
      if ((await page.$eval(".g-foot .btn", (b) => b.innerText)).includes("score")) break;
      await click(".g-foot .btn");
      await wait(120);
    }
    const rec = await Rec.start(page, "xp");
    await rec.sec(0.25);
    await tap(rec, ".g-foot .btn");
    rec.mark("result");
    await rec.sec(1.5);
    await scroll(page, 150, 900, ".stage-body");
    await rec.sec(3.0);
    await rec.end();
    console.log("  xp line:", (await page.$eval(".xp-gain", (e) => e.innerText)).replace(/\s+/g, " "));
  },
  // the five TVA cards as pictures, each cut out of the story-size card the site draws
  async cards() {
    const page = await phone({ xp: 26000 });
    await page.goto(BASE + "/games/tva", { waitUntil: "networkidle0" });
    await (await page.$(".file input")).uploadFile(path.join(ROOT, "site/doomsday/public/brand/danish-doom.png"));
    await wait(800);
    const CUT = [[70, 270, 940, 1260, 44], [34, 250, 1012, 1310, 40], [130, 150, 820, 1270, 46], [130, 150, 820, 1270, 46], [130, 150, 820, 1270, 46]];
    for (let i = 0; i < 5; i++) {
      await (await page.$$(".card-pick"))[i].evaluate((e) => e.click());
      await wait(700);
      const data = await page.$eval("canvas.card-canvas", (c, [x, y, w, h, r]) => {
        const o = document.createElement("canvas");
        o.width = w;
        o.height = h;
        const g = o.getContext("2d");
        g.beginPath();
        g.roundRect(0, 0, w, h, r);
        g.clip();
        g.drawImage(c, x, y, w, h, 0, 0, w, h);
        return o.toDataURL("image/png");
      }, CUT[i]);
      writeFileSync(path.join(OUT, `card-${i + 1}.png`), Buffer.from(data.split(",")[1], "base64"));
    }
    console.log("cards written");
  },
  // ── the challenge Reel (dd-challenge): record these from the local challenge copy, never from the live site ──
  // not logged in: tap "Join / Log in", type a handle and a PIN, tick both boxes, Join → the site turns gold; then the Games page
  async chjoin() {
    const page = await phone({ claimOk: { ig: false, yt: false } });
    await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    await preload(page);
    const rec = await Rec.start(page, "chjoin");
    await rec.sec(0.35);
    rec.mark("tap");
    await tap(rec, ".ch-strip .btn");
    await rec.until(".give.join");
    await rec.sec(0.4);
    rec.mark("handle"); // paced to the voice of dd-challenge: handle on "Instagram ID", PIN on "PIN", gold on "login"
    await page.focus(".join-form input[type=text]");
    for (const ch of "@danish") { await page.keyboard.type(ch); await rec.frames(3); }
    await rec.frames(13);
    rec.mark("pin");
    await page.focus(".join-form input[inputmode=numeric]");
    for (const ch of "1234") { await page.keyboard.type(ch); await rec.frames(3); }
    await page.evaluate(() => document.activeElement.blur());
    await rec.frames(4);
    rec.mark("ticks");
    await tap(rec, ".join-form .claim-ticks input", 0, { lead: 3 });
    await tap(rec, ".join-form .claim-ticks input", 1, { lead: 3 });
    await rec.frames(4);
    rec.mark("join");
    await tap(rec, ".join-form button[type=submit]");
    await rec.until(".ch-strip.in");
    rec.mark("gold");
    await rec.sec(1.6);
    rec.mark("play");
    await tap(rec, ".ch-strip .btn");
    await rec.sec(0.5);
    await scroll(page, 330, 1600);
    await rec.sec(2.4);
    await rec.end();
  },
  // Poster zoom, not logged in (green): three posters named right
  async chzoom() {
    const page = await phone();
    const byId = Object.fromEntries(titles.map((t) => [t.id, t.title]));
    await page.goto(BASE + "/games/zoom", { waitUntil: "networkidle0" });
    await preload(page);
    await page.reload({ waitUntil: "networkidle0" });
    const rec = await Rec.start(page, "chzoom");
    await rec.skip(0.15);
    for (let round = 0; round < 3; round++) {
      await rec.until(".opt:not(:disabled)");
      await rec.sec(round ? 0.7 : 1.0);
      const id = await page.$eval(".poster-frame img", (i) => i.getAttribute("src").split("/").pop().replace(".webp", ""));
      const names = await texts(page, ".opt");
      rec.mark("answer" + round);
      await tap(rec, ".opt", Math.max(0, names.indexOf(byId[id])), { lead: 4 });
      await rec.sec(0.9);
      if (round < 2) await tap(rec, ".g-foot .btn", 0, { lead: 3 });
    }
    await rec.end();
  },
  // Build your team, not logged in: five heroes picked, locked, the fight, the verdict
  async chteam() {
    const page = await phone();
    await page.goto(BASE + "/games/team", { waitUntil: "networkidle0" });
    await preload(page);
    await page.reload({ waitUntil: "networkidle0" });
    await page.waitForSelector(".team-grid");
    await preload(page);
    const rec = await Rec.start(page, "chteam");
    await rec.sec(0.5);
    for (let i = 0; i < 5; i++) {
      // the best hero still affordable that leaves enough for the rest (cheapest costs 1)
      const k = await page.evaluate((left) => {
        const spare = +document.querySelector(".team-budget b").innerText - left * 2;
        const all = [...document.querySelectorAll(".team-hero")];
        return all.findIndex((h) => !h.classList.contains("on") && !h.classList.contains("no") && +h.querySelector(".team-cost").innerText <= Math.max(2, spare));
      }, 4 - i);
      const hero = (await page.$$(".team-hero"))[Math.max(0, k)];
      await hero.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await rec.frames(3);
      rec.mark("pick" + i);
      await tapEl(rec, hero, { lead: 3 });
      await rec.frames(5);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await rec.sec(0.4);
    rec.mark("lock");
    await tap(rec, ".team-foot .btn");
    await rec.until(".team-start");
    await rec.sec(0.5);
    rec.mark("fight");
    await tap(rec, ".team-start");
    await rec.until(".team-verdict", 12);
    rec.mark("verdict");
    await rec.sec(1.6);
    await rec.end();
  },
  // logged in (gold): Box office battle and Higher or lower, four right answers each
  // "Build your team" for the dd-team Reel: a fixed, well-known team (cost 20 of 20), the plan clues and sort buttons,
  // then the fight in the arena (recorded at 2.8× so three rounds fit one spoken line), ending on DOOM WINS.
  async tmteam() {
    const { PLANS, STAT_NAME, HEROES, scoreTeam, STOP_AT } = await import(path.join(ROOT, "site/doomsday/src/games/teamData.ts"));
    const TEAM = ["steve", "wolverine", "peter", "strange", "deadpool"];
    const nameOf = (id) => HEROES.find((h) => h.id === id).name;
    const page = await phone();
    await page.goto(BASE + "/games/team", { waitUntil: "networkidle0" });
    let plan, fight;
    for (let i = 0; i < 40; i++) {
      await page.reload({ waitUntil: "networkidle0" });
      await page.waitForSelector(".team-grid");
      const names = await page.$$eval(".team-clues li b", (b) => b.map((x) => x.innerText.split("·").pop().trim().toLowerCase()));
      plan = PLANS.find((p) => p.key === names.map((nm) => Object.entries(STAT_NAME).find(([, v]) => v.toLowerCase() === nm)[0]).join("-"));
      fight = scoreTeam(TEAM, plan);
      if (fight.score >= STOP_AT - 160 && fight.score < STOP_AT - 15 && fight.rounds[0].cover < 0.75 && fight.rounds.some((r) => r.cover >= 0.75)) break; // Doom wins, but the team lands a hit
    }
    await preload(page);
    const hero = async (id) => (await page.evaluateHandle((nm) => [...document.querySelectorAll(".team-hero")].find((e) => e.querySelector(".team-name").innerText.trim() === nm), nameOf(id))).asElement();
    const pick = async (id, k) => {
      const el = await hero(id);
      await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "smooth" }));
      await rec.frames(9);
      rec.mark("pick" + k);
      await tapEl(rec, el, { lead: 3 });
      await rec.frames(6);
    };
    const rec = await Rec.start(page, "tmteam");
    await rec.sec(0.3);
    for (let k = 0; k < 3; k++) await pick(TEAM[k], k);
    await rec.sec(1.2);
    rec.mark("plan");
    await scroll(page, 0, 450, ".stage-body");
    await rec.sec(1.5);
    const sortBtn = async (stat) => (await page.evaluateHandle((nm) => [...document.querySelectorAll(".team-sort button")].find((b) => b.innerText.trim().toLowerCase() === nm.toLowerCase()), STAT_NAME[stat])).asElement();
    rec.mark("sort");
    await tapEl(rec, await sortBtn(plan.threats[1]), { lead: 5 });
    await rec.frames(8);
    await pick(TEAM[3], 3);
    await tapEl(rec, await sortBtn(plan.threats[2]), { lead: 5 });
    await rec.frames(8);
    await pick(TEAM[4], 4);
    await rec.sec(0.5);
    rec.mark("lock");
    await tap(rec, ".team-foot .btn");
    await rec.until(".team-start");
    await rec.sec(1.2);
    rec.mark("faceoff");
    await rec.sec(0.4);
    rec.mark("fight");
    await tap(rec, ".team-start", 0, { lead: 4 });
    // the fight at 2.8×: 2.8 steps of page time for each recorded frame
    let acc = 0;
    for (let i = 0; i < 12 * FPS && !(await page.$(".arena-stamp")); i++) {
      acc += 1.8;
      for (; acc >= 1; acc--) await rec.step();
      await rec.frames(1);
    }
    rec.mark("stamp");
    await rec.sec(3.2);
    await rec.end();
    console.log("tmteam plan", plan.key, "score", fight.score, "rounds", fight.rounds.map((r) => r.stat + ":" + r.cover.toFixed(2)).join(" "));
  },
  async chbox() { await duo("chbox", "boxoffice", (t) => t.gross ?? 0); },
  async chhigher() { await duo("chhigher", "higher", (t) => t.minutes ?? 0); },
  // logged in (gold): the Games page with the score card, the round cards and the game tiles
  async chpage() {
    const page = await phone({ ch: await login() });
    await page.goto(BASE + "/games", { waitUntil: "networkidle0" });
    await preload(page);
    const rec = await Rec.start(page, "chpage");
    await rec.sec(0.8);
    await scroll(page, await topOf(page, ".tiles, .tile", 300), 2600);
    await rec.sec(3.2);
    await rec.end();
  },
};
/** The challenge login of the recordings' player (made on the first call; the local copy only). */
async function login() {
  if (!/localhost|127\.0\.0\.1/.test(BASE)) throw new Error("challenge clips are recorded from a local copy only");
  const r = await fetch(BASE + "/api/join", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ handle: "danish", pin: "1234", dev: "capture" }) });
  const j = await r.json();
  if (!j.token) throw new Error("could not log in: " + JSON.stringify(j));
  return { token: j.token, handle: "danish" };
}
async function duo(name, game, value) {
  const page = await phone({ ch: await login() });
  const by = Object.fromEntries(titles.map((t) => [t.title, value(t)]));
  await page.goto(BASE + "/games/" + game, { waitUntil: "networkidle0" });
  await preload(page);
  const rec = await Rec.start(page, name);
  await rec.skip(0.15);
  for (let round = 0; round < 4; round++) {
    await rec.until(".duo-card:not(:disabled)");
    await rec.sec(round ? 0.5 : 0.8);
    const names = await texts(page, ".duo-card .duo-title");
    rec.mark("answer" + round);
    await tap(rec, ".duo-card", by[names[0]] > by[names[1]] ? 0 : 1, { lead: 4 });
    await rec.sec(0.9);
  }
  await rec.end();
}

const want = process.argv.slice(2);
for (const name of want.length ? want : Object.keys(CLIPS)) {
  if (!CLIPS[name]) { console.log("no such clip:", name); continue; }
  try {
    await CLIPS[name]();
  } catch (e) {
    console.log(name, "FAILED:", String(e).slice(0, 300));
  }
}
await browser.close();
rmSync(TMP, { recursive: true, force: true });
