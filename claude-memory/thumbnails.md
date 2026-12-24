---
name: thumbnails
description: "Thumbnail system per video type; user's taste = poster elements + original title logo, classy, not whole poster"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 432f701d-9c9a-4815-9d3f-8d21b38059ac
  modified: 2026-12-02T07:56:17.300Z
---

Thumbnails are built per video type from one skeleton: `npm run thumbs` renders `src/data/thumbs.json` entries to `out/thumbs/<id>-cover.jpg` and `<id>-yt.jpg` (stills `ThumbDoom` 1080×1920 covers, `ThumbBold` 1920×1080 YouTube).

User feedback (2026-12-02):
- First version (film-still strips + plain text title + chips) was rejected as not good enough.
- Wanted: **elements of the original poster** and the **original title logo**, "classy but engaging". Explicitly **not the whole poster**.
- Then: **no Malayalam words on Doomsday thumbnails**; characters (poster band, chibi cast, Danish) a bit smaller. Malayalam is allowed on thumbnails of videos outside Doomsday.
- 2026-12-02, after seeing the recap batch: the cover where **poster art fills the full width** (X-Men) beat the oval spotlight (X2); the **type word ("MOVIE RECAP") must be big**, it tells what the video is; X2's title is **"X-Men United"**.
- **YouTube 16:9 thumbnails follow the user's reference** `thumnail ref/Wolverine Thumbnail.png`: bright worn colour field, type word huge behind a cut-out character, name in heavy letters in front. User chose: all YouTube thumbnails, colour per character/film, Doomsday logo, EP/part tag, channel name + logo only (no Danish figure). Cut-outs from official art (`scripts/thumbs/cutout.py`, rembg in `tools/pylib-cut`), never AI pictures.
- Later the same day: on covers the **poster must run uncut from its top edge** ("why are you cutting the poster on the top, use it fully"); Doomsday logo stays on top over it. Wolverine YouTube sample approved ("it is good"): **no tag on top**, Doomsday logo **bottom-left without a plate**, like the channel logo (transparent PNG at `public/doomsday/doomsday-countdown.png`).
- The cut-out style with a **group** of characters (X-Men, X2 recaps) was rejected as "too ugly"; it is good **only with one character**. Recap YouTube thumbnails instead use the film's official wide key art full-frame with a bottom bar: film logo left, solid green MOVIE RECAP block right (`RecapWide.tsx`, still `ThumbRecapWide`).
- Other video types should also carry a **character element**, e.g. in the background.
- Same type = same layout, with a small change between sub-kinds (normal recap = green accent, cartoon recap = chibi cast + yellow accent + CARTOON tab).

**Why:** the user wants each type recognisable at a glance and attractive enough to click.

**How to apply:** templates in `src/thumbs/` (`DoomThumb.tsx`, `parts.tsx` with `Element`: crop + feather + blend). Film logos at `public/doomsday/src/<film>/logo.png` (Wikimedia Commons, or TMDB when its page answers; never work around TMDB's browser check). All 41 images were rendered on 2026-12-02; the user approved each batch with "go ahead" but has not yet reviewed the Malayalam channel covers (`ChannelThumb.tsx`: topic picture full width from the top, series tab, Malayalam headline auto-fitted by measuring its real width, small English line, Danish bottom-right, channel logo bottom-left). Output is sorted into folders by video type (user asked 2026-12-02, "for easy lookup"): each entry's `folder` field → `out/thumbs/doomsday/<type>/` and `out/thumbs/channel/<type>/`. Related: [[doomsday-countdown]], [[chibi-recap]], [[feedback-safe-zones]].

2026-12-17 (dd-review-long): user's own "Zero to Doomsday" thumbnail (`~/Downloads/Doomsday.png`) is the reference text style for Doomsday long-video YouTube thumbnails: glowing Doom centre with green eyes, white wide-tracked Bebas top line, huge slanted Anton word with green→yellow-green gradient (#3FBF3A→#C8E62A), faint outlined ghost word behind. **A small Malayalam word is now OK on Doomsday thumbnails when the user asks** (here a കാണണോ? sticker tag). Built in PIL: `scripts/thumbs/dd-review-long-thumb.py --text`; Malayalam must be drawn as one run (per-letter drawing breaks shaping into dotted circles). Anton font in `public/fonts/Anton-Regular.ttf` (OFL).
