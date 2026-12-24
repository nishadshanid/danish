---
name: my-cup-of-cinema
description: "\"My Cup of Cinema\" movie-suggestion series (from 2026-12-23): rules, kit in cupCinema.tsx, E01 cup-the-walk"
metadata:
  node_type: memory
  type: project
  originSessionId: 9ff0a99c-1284-4c81-b5a9-87872e21a0c4
  modified: 2026-12-23T16:41:44.179Z
---

Movie-suggestion series the user started on 2026-12-23 (they first called it "Movie Suggestion", then named it **My Cup of Cinema**). It replaces the never-recorded chaya draft ([[cinema-chaya-series]]), which stays untouched.

**Series rules (user):**
- Show the film's title and poster ONLY when they say the name; before that trailer scenes, real people/incidents, animations.
- No mascot in this series (user's choice).
- They say "Welcome to My Cup of Cinema, appo" inside the video; the cup animation (cup filling with cinema bits) plays on that line.
- Instagram = the film's own score; YouTube = non-copyrighted (CC-BY) track. SFX only where needed, nothing irritating ([[feedback-no-repeated-bass-hit]]).
- Voice: "enhance clarity, remove noise" → `process_voice --enhance --df`.
- Only the Instagram take comes; YouTube gets their own subscribe sentence ([[feedback-instagram-take-only]]).

**How to apply:** scenes `cup*` in `src/story/scenes/cupCinema.tsx` (cupClip, cupPhoto, cupIntro, cupMystery, cupVerdict, cupReveal, cupComment, cupOutro), all props-driven with in-shot times as fractions; use `cuts` (not `beats`, which triggers sync_voice montage mode). Assets in `public/cinema/<ep>/`, vertical trailer cuts 452×802 → 1080×1920. Music beds `scripts/make-bgm-cup.py <id> ig|yt <src> <start>`; `render-platforms.mjs` picks `bgm-<id>-ig/yt.wav` for ids starting `cup-`. YouTube voice: `scripts/cinema/cup-youtube-voice.py` with `recordings/cup-subscribe-line.wav`. Sync with `--lead=0.2 --tail=0.2` to keep their natural pace. Full rebuild + credits: `docs/sources-cup-the-walk.md`.

E01 `cup-the-walk` (The Walk, 2015): YouTube draft rendered 2026-12-23, awaiting review; Instagram after approval ([[feedback-youtube-first]]).

**Logo (decided 2026-12-23):** the user picked the **Clapper cup** (takeaway cup with a clapperboard lid, play button on the sleeve) over the reel-in-cup and film-strip options, and did not want the wide Montserrat wordmark. Wordmark now a condensed display face (Anton locally; Canva fontRef `YACgEcYqQ-A,0`). SVG component `ClapperCup` is exported from `src/thumbs/CupThumb.tsx`. Canva: design DAHekTytFws page 2. **The E01 video still shows the old side-view mug** in intro/tag/outro; swapping it needs the user's go-ahead (re-render).

**Thumbnail template (user's brief, 2026-12-23):** one common cover for every movie suggestion: Clapper cup logo + wordmark on top, Danish (`hero` pose, white sticker outline) bottom right, red "MOVIE SUGGESTION" label and "EPISODE NN" on the left, background = that film's frame blurred beyond recognition. English only (user: no Malayalam font), no film title/poster/hook. Local: `CupThumb` props `{art, episode}`, one entry per episode in `src/data/thumbs.json`, `npm run thumbs -- <id>`. Canva twin: design DAHekgyoXm8 "My Cup of Cinema — thumbnail template" (swap background picture + number). Canva `add_shape` accepts custom `path` + `view_box_width/height`; Malayalam in Canva needs the Gayathri font.
