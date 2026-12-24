---
name: cinema-chaya-series
description: "എന്റെ കപ്പിലെ സിനിമ ചായ" movie-suggestion series (started 2026-11-08); E01 chaya-1917, scenes in cinema.tsx
metadata:
  type: project
---
A movie-suggestion series. E01 `chaya-1917` (1917, dir. Sam Mendes) was first built as a **silent draft before any recording**: shot lengths estimated at about 7 syl/s, and `chaya-1917.timed.json` hand-copied from the story JSON so `npm run platforms` works.

- Scenes are in `src/story/scenes/cinema.tsx`. Reusable per episode via props (`poster`, `title`): chayaHook (tea glass → steam film strip → poster), posterCard, verdictCard (two switches → MUST WATCH), chayaOutro (poster sinks into chaya + comment bubbles).
- In-shot beats are fractions of `dur`, so re-timing after `npm run voice` keeps them aligned.
- Images go in `public/cinema/<ep>/`. Mendes and Deakins are CC photos from Wikimedia. The poster and actor stills (`poster.jpg`, `schofield.jpg`, `blake.jpg`) fall back to drawn stand-ins until the user supplies them.
- BGM: `scripts/make-bgm-chaya.py <id> [start]` cuts The Great Sea (CC-BY) from 98 s so the peak lands on awards → verdict. Re-run it after any timing change.
- Recording script: `docs/script-chaya-1917.md` (Manglish). Credits: `docs/sources-chaya-1917.md`.

**Why:** a later chat will add the recordings and photos.
**How to apply:** when recordings arrive, run `npm run voice` with the three files, then re-run make-bgm-chaya.py, then `npm run platforms`. Reuse cinema.tsx for later episodes. See [[creative-visual-gags]], [[feedback-engagement-ctas]].
