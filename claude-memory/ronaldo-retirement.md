---
name: ronaldo-retirement
description: "Ronaldo international-retirement tribute (2026-11-07) — 2:12 long, no CTA voice, emotional synth score, scenes in ronaldo.tsx"
metadata:
  node_type: memory
  type: project
  originSessionId: d0fe58f6-6d8d-4668-b61c-45ae676dd26d
  modified: 2026-11-06T19:57:09.993Z
---

`ronaldo-retirement` (built 2026-11-07): a Malayalam tribute, "Penaldo" mockery → legacy → "Thank you, Cristiano". The take is 2:07, so the 90 s cap in `schema.ts` and `sync_voice.py` was raised to 180 s.

- **No follow/subscribe recordings.** The user said the end card needs only video + BGM. Both platform versions are still rendered.
- **BGM:** the user rejected the synth score ("not emotional+motivational") and asked for a real non-copyright track. It is now "The Great Sea" by Scott Buckley (CC-BY 4.0, credit required), arranged by `scripts/make-bgm-ronaldo-track.py` to the timed shots. Rerun it after any timing change.
- **Pace:** the user said the voice was "very slow". Fixed by `scripts/voice/pace_voice.py` (pauses capped at 0.3 s, ×1.1 rubberband, pitch kept) plus `sync_voice --lead=0.2 --tail=0.25`. 2:12 → 1:52. The user wants fast, engaging pacing; montage pictures should all sit on one slide, not one per word.
- **Voice uses `--enhance`.** The raw phone take was low-mid heavy/dull; `--enhance` gave more presence at the same noise floor as `--natural`.
- **Auto alignment failed on this take.** The fix was a DP over syllable nuclei (300–2500 Hz envelope peaks) with digits expanded to spoken syllables (`sync_voice.syllables("234")` = 1), giving the cuts in `docs/voice-report-ronaldo-retirement.md`. "pakshe, nirbhaagyavashaal" runs into the next line with only an 85 ms gap. See [[voice-alignment-lessons]].
- **Photos are in `public/football/ronaldo/`.** The trophy ".png" files are JPEGs on white, shown as white tiles. The first `cr-iconic.jpg` was blank; the user resent it plus a correct `euro-trophy.png` (2026-11-07). It is used in recordPodium, nameTransform and thankYouHero. Re-render with `npm run platforms` only (timing unchanged).

**Why:** a later revision in another chat needs these facts.
**How to apply:** reuse `ronaldo.tsx` scenes (statCounter, careerTimeline, trophyMoment…) for other player tributes; see [[football-club-series]], [[creative-visual-gags]].

- **Final, approved by the user ("It is perfect"):** the only later ask was "enhance the voice a little more". Done with `process_voice --enhance --df` (DeepFilterNet) + a gentle clarity EQ, paced with `pace_voice --plan=<old unpaced>` so the edit points are identical. **Lesson:** `sync_voice --keep-timing` re-derives placements and moved lines up to 0.4 s vs a non-keep sync. To swap only the audio, reproduce the original placements instead (`scripts/voice/oneoff/relay-ronaldo-retirement.py`) and prove the lag is ~0 ms.
- **Then the user said the voice pitch was "too high, irritating".** Real pitch was unchanged; the cause was the bright `--enhance` EQ (centroid 716 → 983 Hz). `--natural --df` was still "high"; final = `--clean-only --df` (original voice, denoise + speed only). See [[feedback-voice-tone]].
- **Final voice:** `--enhance` + pauses capped at 0.3 s, **no time-stretch** (the user called x1.1 "robotic" and compared it with the midterm voice, which was "perfect"). Length 2:01.
