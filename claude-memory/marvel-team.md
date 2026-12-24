---
name: marvel-team
description: "Couple game Reel (user + wife pick Marvel character slips): real-footage edit, split screen cards+cam, original audio, builder in scripts/marvel-team"
metadata:
  node_type: memory
  type: project
  originSessionId: 82288429-4e59-491e-8efe-e48aad901a4d
  modified: 2026-11-24T09:52:55.919Z
---

**Started 2026-11-24.** The user sent their own footage, `recordings/marvel-team/IMG_9127.MOV` (2:36, vertical). It shows them and their wife playing "build the strongest team · Marvel edition" by picking paper slips.

**What they asked for:**
- cut down to a Reel (they chose ~2 min)
- a character photo for every pick
- strength meters
- interesting BGM
- colour grade, animations and transitions
- a dialogue-only audio file of the cut

**How it's built:**
- This is NOT the story/sync_voice pipeline. It's a standalone composition `MarvelTeam` (`src/series/marvel-team/`) plus `scripts/marvel-team/{build.py, mix_bgm.py, render.mjs, stills.mjs}`. Rebuild steps are in `docs/sources-marvel-team.md`.
- Layout is a split screen: graphics on top (0–960), camera on the bottom (960–1920).
- No Danish mascot. It's their own vlog-style video.

**Audio:**
- The user rejected the cleanup ("audio cleanup is not that good, go with original audio"), so the original take is used.
- I added `--no-trim` to `process_voice.py`; it keeps the length for audio that sits under video.

**Unconfirmed:** pick names came from Whisper, and Lady Sif, the Strange timing and Vision are uncertain. The team split (who picked whom) is unknown.

**How to apply:** the user doesn't answer clarifying lists. When they say "give me the final", build with best guesses and flag them. See [[feedback-original-audio-footage]], [[creative-visual-gags]].
