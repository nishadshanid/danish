---
name: landscape-format
description: How to make a 1920×1080 YouTube main video in this project, and the 0.25 s transition drift to avoid
metadata:
  type: project
---

The story engine supports `"format": "landscape"` (1920×1080) since the Bigg Boss main video (2026-11-12). The generic `Story` composition switches size from the story's `format`; the 180 s limit applies to portrait only. Scenes are hand-positioned, so a landscape video needs its own scene layouts (see `src/story/scenes/biggboss-wide.tsx` for the conventions: Danish right at x about 1700, feet y 1078; captions as lower thirds above y 960; week strip across the top). Render with `npm run platforms -- <id> youtube`.

**Transition drift:** `transitionSec: 0.25` is 7.5 frames; the engine rounds it to 8 while `sync_voice.py` assumes 7.5, so picture runs ahead of the voice by 0.017 s per shot (0.6 s at the end of a 38-shot video). Use `0.2667` (exactly 8 frames) for new stories. Existing 0.25 whip videos (bigg-boss Shorts, and likely others) have this drift; the user has not been asked to re-render them as of 2026-11-12.

**How to apply:** for any new story with whip transitions set `transitionSec` to 0.2667; for a landscape request, copy the portrait story, rename scenes to wide ones, and re-sync.
