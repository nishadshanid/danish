---
name: feedback-no-repeated-bass-hit
description: User finds a deep bass hit on every important moment irritating; use light, varied accents instead
metadata:
  type: feedback
---

On 2026-11-18 (Wolverine Short) the user said the bass sound on important scenes is irritating and asked not to use it every time, use other SFX.

**Why:** the Doomsday kit's `slam` (3.6 s, mostly sub-bass) played ~16 times per video (every stick punch, stamp and title slam), plus boom/braam/final/drop.

**How to apply:** default to the light accents in `DSFX` (slashA/B, hitA/B, stingA/B, spark, shimmer, breath, fall; files in `public/audio/sfx/doomsday/`, rendered from the earshot bank). At most one deep hit per video, and vary sounds so the same accent never repeats back to back. Series scenes already switched. Related: [[doomsday-countdown]].

**Also (2026-12-09, Loki S2 chibi):** the sad trombone `wahwah` used 5× irritated too: any comic sting at most once per video. The same goes for chibi pops: vary them (blip/plop/tick/marimba/paper/sparkle in `public/audio/sfx/chibi/`).
**Story music must be audible:** on Loki S2 the user heard "only the Karuppare BGM": ambient pads ducked to 0.085 vanish under narration. Use rhythmic/thematic tracks under the story and DUCK ≈ 0.18 (music ~20 dB under voice).
