---
name: doomsday-ending-explained
description: dd-ending-explained — Doomsday ending / mid & post-credit explainer, landscape YouTube; exBoard drawn scenes + comic covers
metadata:
  type: project
---

dd-ending-explained (2026-12-17): full-spoiler explainer of the Doomsday ending, Patrick Stewart mid-credit tribute and InfinityVision-only Red Hulk post-credit scene. User choices: landscape YouTube only, Doomsday look, no mascot, visuals = "animation draws + comic images + trailer cuts" (no real film footage available).

- Take was one clean read; only cut = repeat "So ithu Tony Stark-inte vere oru variant aanu". Rebuild recipe in docs/sources-dd-ending-explained.md.
- Scene `exBoard` (src/story/scenes/doomsdayEnding.tsx) extends rvBoard modes from [[doomsday-review-long]] (helpers exported from doomsdayReview.tsx; end card now takes title/line/next*/noStars props).
- Comic covers fetched from English Wikipedia file pages (API, slow — it rate-limits) into public/doomsday/ending/comics.
- Music: Buckley Summoning → March of Midnight → Emergent. Post doc: docs/post-dd-ending-explained.md. Thumbnail still to make (Zero-to-Doomsday style, see [[thumbnails]]).
