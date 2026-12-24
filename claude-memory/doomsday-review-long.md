---
name: doomsday-review-long
description: "dd-review-long — Avengers Doomsday spoiler-free review, long landscape YouTube video (2026-12-17); rvBoard scenes, audio cuts, status"
metadata:
  node_type: memory
  type: project
  originSessionId: 2c4f2511-0ea5-4871-9523-c1c814dc64b5
  modified: 2026-12-17T00:45:07.166Z
---

2026-12-17: the user's own Manglish script plus one uncut take (`~/Downloads/Doomsday Long.m4a`). It is the long version of the review; the Short is `dd-review-short`, made by another session.

User's choices:
- Doomsday-series look, no mascot.
- "Animations where needed".
- Any non-copyright music: used Buckley "The Encounter" → "Balefire".
- Visual end card (rating comment + subscribe + "credit scenes explained next").
- On screen, "Infintium" is **INFINITY VISION**, a Disney theatre certification.
- YouTube only.
- After plan approval, run straight through with no approval stops ([[feedback-autostart-after-plan]]).

Build:
- Builder: `scripts/doomsday/build-dd-review-long.py`. Shots are anchored on raw-take seconds and mapped through the Joins table in `docs/take-edit-dd-review-long.md`.
- Scene: `rvBoard`, with 17 modes, in `src/story/scenes/doomsdayReview.tsx`. The Short's own board is the separate file `doomsdayReviewShort.tsx`; the other session once overwrote this file by mistake.
- Clips: `scripts/doomsday/cut-dd-review-long.py` (4K final trailer → `public/doomsday/review-long/`).
- Rebuild recipe and cut list: `docs/sources-dd-review-long.md`. Post copy and chapters: `docs/post-dd-review-long.md`.

Lessons:
- The Short session's trailer times leaked neighbouring shots at their ends. Re-detect cuts with `select=gt(scene,0.08)` on the 4K file, and check the last frame with `-sseof`.
- The dark 140–155 s battle stretch has cuts the detector misses.
- Board media must be .jpg stills (an mp4 freezes past its end).

Related: [[doomsday-countdown]], [[doomsday-ultimate]], [[clean-take-skill]], [[feedback-fix-script-mistakes]].
