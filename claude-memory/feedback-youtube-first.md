---
name: feedback-youtube-first
description: render only the YouTube version until the user gives final approval; Instagram after
metadata:
  type: feedback
---
From 2026-11-10 (gta6): "from now onwards first generate youtube version only, after the final approval only generate the instagram version".

**Why:** saves render time during revisions; Instagram only differs in the end card.
**How to apply:** use `npm run platforms -- <id> youtube` (or voice.mjs then only the youtube render) for every draft and revision; run the instagram render only after the user says the video is final. See [[three-audio-input]], [[workflow-new-chat-per-video]].
