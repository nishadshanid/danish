---
name: jatayu
description: jatayu video (built 2026-11-09) — where Jatayu fell; 3 places; scenes in jatayu.tsx; music arranged by make-bgm-jatayu.py
metadata:
  type: project
---
`jatayu` (2026-11-09): Chadayamangalam / Lepakshi / Taked-Sarvatirtha, Valmiki doesn't say, courage is the point. 2:33.

- One clean take (no retakes). Auto-align failed → 31 manual `--cuts` (in docs/voice-report-jatayu.md). Muted a stray "a" at 112.90–113.62 in the processed voice.
- User chose: the follow line inside the main take is used for BOTH versions (no separate CTA clips); comment ask is visual-only (jatayuComment scene).
- Scenes: `src/story/scenes/jatayu.tsx` (drawn Jatayu bird, Pushpaka, Rama silhouette, one India map with pins → golden Jatayu). Added Noto Sans Telugu font.
- Music: Kevin MacLeod "Devastation and Revenge" (epic) + "Dhaka" (sarod), CC BY — arranged by `scripts/make-bgm-jatayu.py`; re-run after timing changes. New SFX from earshot bank in public/audio/sfx (sword, impact, wing, splash, page, thud, clapper, rise).
- Photos from Commons in public/jatayu/ (credits docs/sources-jatayu.md). Placeholders (drawn) until the user sends: rajeev-anchal.jpg, guru-poster.jpg, sarvatirtha-taked.jpg (no free photo exists).

**Why:** later revisions in another chat need these facts.
**How to apply:** after photos arrive, only `npm run platforms -- jatayu` (timing unchanged). See [[voice-alignment-lessons]], [[creative-visual-gags]].
