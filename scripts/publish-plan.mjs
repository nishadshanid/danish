// Publish the Road to Doomsday plan to GitHub Pages (view-only copy).
//   npm run plan:publish
// Pushes ONLY the plan page to github.com/nishadshanid/dd:
//   index.html  ← docs/doomsday-plan.html
//   plan.json   (data; edited live by npm run plan / the phone — not overwritten here)
//   .nojekyll   (empty; tells Pages to serve files as-is)
// Nothing else from the video project is ever copied.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REMOTE = "git@github.com:nishadshanid/dd.git";
const DIR = path.join(os.homedir(), "Work", "dd");
const URL = "https://nishadshanid.github.io/dd/";

const git = (...args) => execFileSync("git", args, { cwd: DIR, stdio: ["ignore", "pipe", "inherit"] }).toString().trim();

if (!fs.existsSync(path.join(DIR, ".git"))) {
  console.log(`Cloning ${REMOTE} → ${DIR}`);
  execFileSync("git", ["clone", REMOTE, DIR], { stdio: "inherit" });
  // Empty repo: make sure the first branch is "main" (what Pages expects).
  try { git("rev-parse", "--verify", "HEAD"); } catch { git("symbolic-ref", "HEAD", "refs/heads/main"); }
} else {
  try { git("pull", "--ff-only", "--quiet"); } catch { /* empty remote: nothing to pull yet */ }
}

// plan.json in the repo is the master copy (edited from the laptop editor or the phone),
// so it is never overwritten here — only seeded if the repo has none yet.
if (!fs.existsSync(path.join(DIR, "plan.json"))) {
  fs.copyFileSync(path.join(root, "docs/doomsday-plan.json"), path.join(DIR, "plan.json"));
}
fs.copyFileSync(path.join(root, "docs/doomsday-plan.html"), path.join(DIR, "index.html"));
fs.writeFileSync(path.join(DIR, ".nojekyll"), "");

git("add", "index.html", "plan.json", ".nojekyll");
if (!git("status", "--porcelain")) {
  console.log(`Nothing changed. Site: ${URL}`);
  process.exit(0);
}
const stamp = new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
git("commit", "-m", `Update plan page ${stamp}`);
const branch = git("rev-parse", "--abbrev-ref", "HEAD");
execFileSync("git", ["push", "-u", "origin", branch], { cwd: DIR, stdio: "inherit" });
console.log(`Published. Site: ${URL}  (takes ~1 min to refresh)`);
