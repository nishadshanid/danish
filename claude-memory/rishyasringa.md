---
name: rishyasringa
description: "Vaisali × Ramayana comedy Short (2026-11-15): name fumbles kept as the running gag; scenes in vaisali.tsx; YouTube draft first"
metadata:
  node_type: memory
  type: project
  originSessionId: 5bd32afe-51ef-4fd6-adc6-1b222efe07e2
  modified: 2026-11-15T16:47:49.960Z
---

`rishyasringa` (built 2026-11-15): the sage Rishyasringa in Vaisali (1988) and in the new Ramayana film. About 71 s, 21 shots.

- The user **fumbles the name on purpose-kept takes** (3 times, plus "Putrakameshti" once) with throat clears, and asked for these to be the comedy. Built as a running gag: tangling name card, fail counter chip, "ഈ കഥാപാത്രം" sticker, one success moment, end-card "say it in one breath" comment challenge. Music cuts dead at each fumble (done in `scripts/make-bgm-rishyasringa.py`).
- Bracketed notes in the user's script (e.g. "like saying vallatha oru peru") are directions for me, not spoken lines; check the take with Whisper before treating them as narration.
- One take, follow line inside it, used for both versions. Voice chain `--enhance --df`; pacing `--lead=0.15 --tail=0.2` (default gaps made the 61 s take 80 s).
- Scenes: `src/story/scenes/vaisali.tsx` (`rs*`). Stills as sent in `public/vaisali/`, `public/ramayana/`; cropped + upscaled in `up/`.
- Cuts, sources and rebuild commands: `docs/sources-rishyasringa.md`.

**Why:** later revisions in another chat need these facts.
**How to apply:** for revisions, re-run sync with the cuts in the sources doc, then `make-bgm-rishyasringa.py`, then `npm run platforms -- rishyasringa youtube`. See [[feedback-youtube-first]], [[creative-visual-gags]], [[chess-names]].
