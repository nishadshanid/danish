---
name: voice-alignment-lessons
description: How the user's takes break automatic line/word alignment, and how to cut audio without stutters
metadata:
  type: project
---
The user reads lists fast and runs into the next sentence with almost no pause. In the intro take this made the auto aligner (and my first manual guess) misplace the montage end by ~1.6 s, which produced a "stuck" audio complaint twice.

**Why it matters:** chopped words / clip padding overlapping the next line are audible stutters the user notices immediately.

**How to apply:** verify every break with voiced-band (90–900 Hz) vs hiss (>3 kHz) energy and pyin pitch (phrase-final fall then reset); s/sh/ch hiss belongs to a word; check syllable rate is consistent (~6–8 syl/s). Cut at the quietest 5 ms point; pass `--cuts`/`--words`; confirm speech energy out/in ≈ 1.000. Montage beats ≥0.8 s by spacing words, never time-stretching. See [[revision-scope-discipline]], [[style-decisions]].

- **Never cut speech you think is extra.** In football-e01 the take ran longer than the script, and the extra was an ad-lib ("athava EPL"), not a repeated CTA. Cutting it lost real content and the user caught it. If the audio has more syllables than the script, ask the user, or keep it and update that shot's narration.
- **The default voice polish can sound over-processed on phone takes.** That is double denoise (noisereduce + afftdn), a gate and a room echo. `process_voice.py --natural` (also passed through by `npm run voice`) is lighter: one denoise at 0.45, a soft gate, gentler compression, no echo. Pauses still came out at about −70 dB.
- **The automatic list-word split (`voiced_dips` + `align`) can be badly off on fast lists.** In football-e01 v2 it cut "Football maathramalla" in half. The fix: measure the word edges yourself (the s/ch hiss belongs to the next word), recompute `beatTimes` with the ≥0.8 s rule in the timed JSON, then re-run `--keep-timing --words=`.
- **Don't split a list that's read without pauses into per-word clips with silence between them.** The user hears it as "stuck", twice now (v1 and v2 of football-e01). Keep the list line continuous and move only the pictures: set `beatTimes` to the measured word onsets, then run `--keep-timing` without `--words`. Use word-splitting only where there are real pauses between words.
  - **Why:** cuts inside connected speech, plus added gaps, sound like stutters, even with 12 ms fades.
  - **How to apply:** this overrides the CLAUDE.md "space them out by adding silence" advice when the words have no gaps. Pictures under 0.8 s are fine in a montage.

