---
name: feedback-fast-pacing
description: "User wants fast, engaging pacing — tight pauses, list items on one slide, real licensed music over synth"
metadata:
  node_type: memory
  type: feedback
  originSessionId: cfe11729-cf6a-49f8-a388-73f337d9209a
  modified: 2026-11-20T06:52:02.555Z
---

On ronaldo-retirement (2026-11-07) the user said the voice pace was "very slow", asked for the legend montage on one slide ("make it fast"), and asked for a real emotional+motivational non-copyright track instead of the synth score. Their summary: "make this video engaging".

**Why:** default sync gaps (LEAD 0.35 + TAIL 0.45 + natural pauses) and one-picture-per-word montages felt sluggish for a 2-minute Reel.
**How to apply:** for long scripts, offer tight pacing up front: `pace_voice.py --tempo=1.0` (cap pauses only — NO time-stretch: the user heard x1.1 as robotic) and `sync_voice --lead=0.2 --tail=0.25`. Put list items on one slide, popping in as they're named. For emotional videos, suggest a CC-BY/royalty-free track (e.g. Scott Buckley) rather than synthesising one. See [[ronaldo-retirement]], [[voice-alignment-lessons]].

**Update (deepavali, 2026-11-08):** the user REJECTED pause capping here ("go with the original flow, the cut makes the video less engaging"). Default to their natural pauses; tighten only if they say it is slow. See [[deepavali]].

**Update (dd-jean-grey, 2026-11-20):** on a raw uncut take, the user asked for "only minimal silence, like after a long sentence 0.5 sec, otherwise go with the flow". This is now done with `clean_take.py --tight`: pauses are capped at 0.5 s after a sentence, 0.35 s after a short line and 0.25 s inside a line, and shorter pauses stay as recorded. The two requests don't contradict each other. The user dislikes long dead air from uncut takes (1.5–5 s gaps) but also dislikes choppy, capped flow. When cleaning a raw take, offer `--tight`. See [[clean-take-skill]].
**Update (chibi Endgame, 2026-12-08):** this time the user asked for pause cutting themselves. I trimmed pauses over 0.3 s to about 0.3 s, keeping a short breath. Wait for their verdict before making this the default for recaps.
