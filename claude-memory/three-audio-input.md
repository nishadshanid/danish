---
name: three-audio-input
description: For each new video the user sends three recordings — main content, Instagram follow line, YouTube subscribe line
metadata:
  type: feedback
---
From 2026-11-04 the user sends three audio files per video: the main content (no CTA inside), an Instagram "follow" line and a YouTube "subscribe" line.

**Why:** every video is posted on both Instagram and YouTube Shorts with platform-specific endings, and recording the CTA separately avoids splicing phrases inside the main take.

**How to apply:** end-card shot gets empty `narration` + `ctaNarration`; run `npm run voice -- <id> <main> --instagram=<ig> --youtube=<yt>`; when giving the Manglish script, list the two CTA lines separately. See [[workflow-new-chat-per-video]], [[style-decisions]].
