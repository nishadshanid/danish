---
name: remotion-bundle-cleanup
description: Remotion bundles left in /tmp (~8 GB each, copy of public/) filled the 935 GB disk; always clean them
metadata:
  type: feedback
---
Every `bundle()` / `npx remotion render` leaves a `/tmp/remotion-webpack-bundle-*` copy of `public/`, about 8 GB each. On 2026-12-12 they filled the disk: about 600 GB, 0 MB free. The user OK'd deleting them.

**Why:** a full disk stops all renders and tool output mid-job.

**How to apply:**
- `scripts/chibi/stills.mjs`, `scripts/qa-stills.mjs` and `scripts/thumbs.mjs` now `rmSync` their bundle at the end.
- After each CLI render, run `rm -rf /tmp/remotion-webpack-bundle-*`, but only when no other render is running.
- If space runs low, check `/tmp` first.

Related: [[chibi-recap]].

**2026-12-23 mistake:** I deleted a `/tmp/remotion-webpack-bundle-*` folder that was another session's bundle still being built (`npm run thumbs`), and broke that render. A fresh bundle with no `node … render` process can still be in use: check `ps` for `esbuild --service` / `scripts/*.mjs` and the folder's age first, and only remove a bundle I can tie to my own finished command. `npx remotion still` cleans up after itself.
