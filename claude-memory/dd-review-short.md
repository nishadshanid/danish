---
name: dd-review-short
description: "Doomsday spoiler-free review Short/Reel (2026-12-17) — 64 s, trailer-only picture, ReviewBoard in doomsdayReviewShort.tsx, both versions rendered"
metadata:
  node_type: memory
  type: project
  originSessionId: 1a573e56-9924-466c-87b9-0b19cead6ba1
  modified: 2026-12-16T23:53:21.093Z
---

2026-12-17 (India release day): `dd-review-short`, a 60.7 s user take (clean, no CTA line) about Avengers: Doomsday. Its message: ignore the negative reviews, don't expect cameos or surprises, treat it as the intro to Secret Wars, watch it in **Infinity Vision**, and see the detailed review on YouTube.

- **Infinity Vision:** the user explained it is a Disney certification for theatres. It is shown as a type-only seal, no logo.
- **Rebuild:** `docs/sources-dd-review-short.md`. Edit with `edit-dd-review-short.py`, process with `--enhance --df`, build with `build-dd-review-short.py [platform]`, master to −12 LUFS / −1 dBTP.
- **Board:** `ReviewBoard` in `src/story/scenes/doomsdayReviewShort.tsx` (ddFull prop `review`). The long review (another session) owns `doomsdayReview.tsx` / rvBoard. See [[feedback-parallel-session-files]].
- **Music:**
  - Instagram: Avengers theme.
  - YouTube: Balefire from 2:55.
- **End card:**
  - YouTube: the subscribe line from chibi-tb-youtube.wav ([[feedback-instagram-take-only]]).
  - Instagram: Follow on screen only.
  - Both: a visual "Rate it /10" comment prompt.
- **Lesson:** drawn boards tripped freezedetect (1–4 s holds), so ReviewBoard gets a slow push-in on every drawn mode.
- Both versions were rendered on 2026-12-17 (−12 LUFS, −1 dBTP) and are awaiting the user's review. The long-review session was told it can start.
- Related: [[doomsday-countdown]].

Thumbnail (2026-12-17): thumbs.json entry `dd-review-short` (doom template, poster o0 top 72%, film logo, kind REVIEW, label 100% SPOILER-FREE) → out/thumbs/doomsday/review/dd-review-short-cover.jpg; awaiting user review.
