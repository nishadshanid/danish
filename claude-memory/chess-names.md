---
name: chess-names
description: "Jailer 2 chess-scene explainer (2026-11-13) — movie clip plays with its own sound, drawn chess kit in chess.tsx, YouTube draft first"
metadata:
  node_type: memory
  type: project
  originSessionId: 948b786d-7175-4d53-a3e5-2abd57e7175d
  modified: 2026-11-13T12:38:57.738Z
---

`chess-names` (built 2026-11-13): why the Jailer 2 chess scene says "not the elephant" — piece names in Malayalam vs Tamil, back to Chaturanga. About 122 s, 25 shots.

- The user's movie clip plays **with its own sound** after line 1 (user chose this) and **without a subtitle** (user's call). Engine support: a shot with `props.clipAt` + `props.clipLen` silences the BGM for that window (`StoryEpisode.tsx`); the scene plays the clip unmuted.
- Reusable drawn kit in `src/story/scenes/chess.tsx`: `Piece` (6 kinds, optional eyes), `Unit` (elephant/horse/chariot/soldier/minister, `carved` variant), tilted `Board` (chequered or Chaturanga cloth), `OldMap` (NeonMap washed to parchment).
- One clean take, follow line inside it, no separate platform clips. Voice chain `--enhance --df`.
- `scripts/qa-stills.mjs <id> <dir> [fractions] [shots]` renders QA frames for any synced story (bundles once).
- Sources, cuts and rebuild commands: `docs/sources-chess-names.md`.

**Why:** later revisions in another chat need these facts.
**How to apply:** reuse the chess kit and the clip-with-sound props for future movie-scene explainers. See [[feedback-youtube-first]], [[cinema-chaya-series]].
