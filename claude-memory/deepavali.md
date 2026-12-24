---
name: deepavali
description: Deepavali explainer (2026-11-08) — take had retakes edited out, comment line missing, Ramayana movie stills, scenes in diwali.tsx
metadata:
  type: project
---
`deepavali` (built 2026-11-08): why we celebrate Diwali — Ram (Ramayana movie stills from the user), Krishna/Narakasura, Lakshmi, Jain/Sikh, darkness→light, Festival of Lights, comment ask, follow. 93 s.

- **The user's take had retakes and false starts** (lines repeated 2–4 times). Detected with a Malayalam Whisper model run per pause-segment (`vrclc/Whisper-small-Malayalam`, via tools/tts-venv torch+transformers); kept the last full take of each line in `scripts/voice/oneoff/edit-deepavali-takes.py`. Kept the ad-lib "vaa nokkaam" after line 3.
- **"appo ellaavarkkum happy deepavali … comment cheyyoo" was not recorded**; shot 19 (commentBubbles) is visual-only until the user sends it.
- Same audio both platforms (follow line from the take); no separate CTA clips.
- Movie stills from the user in `public/diwali/` (ram-vs-ravana.jpg had Instagram UI → cropped copy). Free paintings/photos + SFX by subagent; credits in docs/sources-deepavali.md. BGM "Vadodora" (Kevin MacLeod, CC BY) — needs credit.
- Rebuild recipe: docs/voice-report-deepavali.md.

- **v2 after feedback:** user said the paced voice (pauses capped at 0.3 s) was less engaging and asked for better quality → `--enhance --df`, NO pause capping, default sync lead/tail, retakes still removed. 98 s.

**Why:** later revisions in another chat need these facts.
**How to apply:** for future takes, run the per-segment ASR check early — retakes break syllable DP silently. Reuse diwali.tsx (Diya, Firework, Framed, Rangoli) for festival videos. See [[voice-alignment-lessons]], [[feedback-engagement-ctas]].
