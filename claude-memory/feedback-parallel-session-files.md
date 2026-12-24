---
name: feedback-parallel-session-files
description: "Other Claude sessions work in this repo at the same time — check a file doesn't exist before Write; use video-specific file names"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 1a573e56-9924-466c-87b9-0b19cead6ba1
  modified: 2026-12-16T23:53:24.815Z
---

On 2026-12-17 I overwrote `src/story/scenes/doomsdayReview.tsx`, which the parallel long-review session had created 5 minutes earlier. I restored it from that session's transcript, `~/.claude/projects/-home-nishad-Work-Videos/<session>.jsonl` (its Write tool input).

**Why:** the user queues several videos across sessions in the same repo, so generic names like doomsdayReview collide.

**How to apply:**
- Before writing a new file, check that the path does not exist (`ls`). Name new scene, builder and asset files after the video id (e.g. doomsdayReviewShort.tsx).
- If something is clobbered anyway, restore it from the other session's jsonl and tell that session through SendMessage.
- Also check for running renders before starting one.
- Related: [[dd-review-short]], [[doomsday-countdown]].
