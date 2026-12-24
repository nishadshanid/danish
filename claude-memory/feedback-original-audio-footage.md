---
name: feedback-original-audio-footage
description: "For the user's own camera footage (couple/game vlogs), keep the ORIGINAL audio; DeepFilter cleanup was rejected as \"not that good\""
metadata:
  node_type: memory
  type: feedback
  originSessionId: 82288429-4e59-491e-8efe-e48aad901a4d
  modified: 2026-11-24T09:52:55.985Z
---

On marvel-team (2026-11-24), the room audio had fan hum at about −35 dBFS. Running `process_voice --enhance --df` cut the noise floor from −32 to −59 dB. Even so, the user said: "Audio cleanup is not that good, it's okay go with original audio itself".

**Why:** on natural conversation footage, the neural denoise and EQ change how the voices sound. The user prefers the real room sound over a "cleaner" but processed one. This matches [[feedback-voice-tone]], where they dislike brightening.

**How to apply:**
- For their own camera footage, use the original audio. Cut it with crossfades only and level it at the master.
- Offer cleanup only as an option, with a before/after sample.
- Also deliver a dialogue-only file of the cut when asked; they wanted one here.

Related: [[marvel-team]].
