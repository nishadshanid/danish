---
name: doomsday-plan-page
description: Road to Doomsday content-plan page — master copy is plan.json in github nishadshanid/dd; edit on laptop (npm run plan) or phone (Pages + GitHub key)
metadata:
  node_type: memory
  type: project
  originSessionId: 5b092ece-e616-4ea0-91c5-32df9e47e00c
  modified: 2026-11-20T05:34:58.632Z
---

The 30-day Avengers: Doomsday content plan (62 topics, upload dates/times, daily stories: trivia 5×MCQ, countdown, poll, share) — page source `docs/doomsday-plan.html`.

- **Master data = `plan.json` in github.com/nishadshanid/dd** (clone ~/Work/dd). `docs/doomsday-plan.json` is only a mirror.
- Laptop: `npm run plan` → http://localhost:4321; scripts/plan-server.mjs git-pulls on load, and on save checks `_rev`, commits + pushes (409 on stale/push race).
- Phone/any browser: https://nishadshanid.github.io/dd/ is view-only until "✎ Edit" + a fine-grained GitHub key (Contents R/W on dd) stored in that browser; saves via GitHub contents API with sha (409/422 → reload).
- Page changes: `npm run plan:publish` pushes index.html (+ .nojekyll) only; never overwrites plan.json.
- To edit data as Claude: `git -C ~/Work/dd pull`, edit plan.json, bump `_rev`, commit + push (not just the docs mirror).
- Push only plan files to dd, nothing else from the Videos project; no README. Public view chosen 2026-11-20.
- Doomsday releases 17 Dec 2026 (India); deadline 16 Dec; release day not counted.

Related: [[doomsday-countdown]]
