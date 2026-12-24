---
name: feedback-voice-tone
description: User hears any brightening EQ as "pitch too high, irritating" — they want their original voice, only denoised (--clean-only --df)
metadata:
  type: feedback
---

On ronaldo-retirement (2026-11-07), `process_voice --enhance` plus extra clarity EQ (spectral centroid 716 → 983 Hz, 2–5 kHz +4 dB over raw) drew "the voice pitch is too high, which makes the audio irritating". The real pitch had not moved (+0.3 semitone, measurement effect). `--natural --df` (centroid about 810 Hz) was still "high". The user then asked for **their original voice: noise removal + speed only** → `process_voice --clean-only --df` (no EQ/gate/compression; tone = raw).

**Why:** the user's ears read brightness as pitch. A thin, bright presenter EQ is tiring on their voice.
**How to apply:** for this user, default to `--clean-only --df` (their untouched voice, denoised). Add any tonal processing only if they ask, and keep it subtle. When asked for "better quality", improve cleanliness (DeepFilterNet), not brightness. If they say "pitch too high", check the centroid/EQ first; never pitch-shift (see [[style-decisions]]). Related: [[ronaldo-retirement]].

**Update (same day):** the real complaint turned out to be **"robotic"**: the x1.1 rubberband time-stretch (and maybe DeepFilterNet). The user's reference for "perfect" is us-midterm-2026: `--enhance`, no stretch, no DF. **Never time-stretch this user's voice.** For pace, only shorten pauses (`pace_voice --tempo=1.0`) and tighten lead/tail. See [[feedback-fast-pacing]].

**Update (deepavali, 2026-11-08):** asked for "voice quality a bit more" → `--enhance --df` (DF cleans noise; centroid went slightly DOWN 2806→2685 Hz, so no brightening). Pending their verdict.

**Exception (2026-12-11, MoM chibi recap):** the user explicitly asked to "add very little speed". I used 1.04× rubberband with formants preserved and checked it with earshot A/B. Only speed up the voice when the user asks, keep it at 1.03–1.05×, and say so in the delivery so they can veto it.
