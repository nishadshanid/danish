// Local editor for the Road to Doomsday plan.
//   npm run plan  →  http://localhost:4321
// The master copy is plan.json in the GitHub repo nishadshanid/dd (local clone: ~/Work/dd),
// so the laptop and phone (editing on GitHub Pages) always share one plan.
//   GET  /plan.json → git pull, then serve ~/Work/dd/plan.json
//   PUT  /plan.json → git pull, check _rev, write, commit, push
// docs/doomsday-plan.json is kept as a mirror copy (+ .bak of the previous version).
// Listens on 127.0.0.1 only.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { exec, execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "docs/doomsday-plan.html");
const MIRROR = path.join(root, "docs/doomsday-plan.json");
const REPO = path.join(os.homedir(), "Work", "dd");
const REMOTE = "git@github.com:nishadshanid/dd.git";
const DATA = path.join(REPO, "plan.json");
const PORT = Number(process.env.PORT) || 4321;

const git = (...args) => execFileSync("git", args, { cwd: REPO, stdio: ["ignore", "pipe", "pipe"], timeout: 30000 }).toString().trim();

if (!fs.existsSync(path.join(REPO, ".git"))) execFileSync("git", ["clone", REMOTE, REPO], { stdio: "inherit" });

function pull() {
  try { git("pull", "--ff-only", "--quiet"); return true; }
  catch (e) { console.warn("git pull failed (offline?):", String(e.stderr || e.message).trim()); return false; }
}
function mirror() {
  if (!fs.existsSync(DATA)) return;
  if (fs.existsSync(MIRROR)) fs.copyFileSync(MIRROR, MIRROR + ".bak");
  fs.copyFileSync(DATA, MIRROR);
}
const readRev = () => { try { return JSON.parse(fs.readFileSync(DATA, "utf8"))._rev || 0; } catch { return 0; } };

// One save at a time.
let queue = Promise.resolve();
function save(data) {
  const job = queue.then(() => {
    pull();
    const rev = readRev();
    if ((data._rev || 0) !== rev) return { status: 409 };
    data._rev = rev + 1;
    data.updatedAt = new Date().toISOString();
    fs.writeFileSync(DATA + ".tmp", JSON.stringify(data, null, 2) + "\n");
    fs.renameSync(DATA + ".tmp", DATA);
    git("add", "plan.json");
    git("commit", "-q", "-m", "Update plan from laptop");
    try {
      git("push", "-q");
    } catch (e) {
      // Someone (phone) pushed in between: drop this commit, take theirs, ask the tab to reload.
      console.warn("push rejected, syncing with GitHub:", String(e.stderr || e.message).trim());
      try { git("fetch", "-q"); git("reset", "-q", "--hard", "origin/main"); } catch {}
      mirror();
      return { status: 409 };
    }
    mirror();
    return { status: 200, rev: data._rev };
  });
  queue = job.catch(() => {});
  return job;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    return fs.createReadStream(PAGE).pipe(res);
  }
  if (url.pathname === "/plan.json" && req.method === "GET") {
    queue.then(() => {
      pull(); mirror();
      if (!fs.existsSync(DATA)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      fs.createReadStream(DATA).pipe(res);
    });
    return;
  }
  if (url.pathname === "/plan.json" && req.method === "PUT") {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (c) => { body += c; if (body.length > 5e6) req.destroy(); });
    req.on("end", async () => {
      let data;
      try {
        data = JSON.parse(body);
        if (!data || !Array.isArray(data.phases)) throw new Error("not a plan");
      } catch (e) { res.writeHead(400, { "Content-Type": "text/plain" }); return res.end(String(e.message || e)); }
      try {
        const r = await save(data);
        if (r.status === 409) { res.writeHead(409, { "Content-Type": "text/plain" }); return res.end("stale"); }
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ rev: r.rev }));
      } catch (e) {
        console.error("save failed:", String(e.stderr || e.message).trim());
        res.writeHead(500, { "Content-Type": "text/plain" }); res.end("save failed");
      }
    });
    return;
  }
  res.writeHead(404); res.end();
});

server.listen(PORT, "127.0.0.1", () => {
  const link = `http://localhost:${PORT}`;
  console.log(`Road to Doomsday plan → ${link}`);
  console.log(`Saving to GitHub (nishadshanid/dd, clone at ${REPO}); mirror in docs/doomsday-plan.json  (Ctrl+C to stop)`);
  if (!process.argv.includes("--no-open")) exec(`${process.platform === "darwin" ? "open" : "xdg-open"} ${link}`, () => {});
});
