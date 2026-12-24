---
name: revision-scope-discipline
description: When the user says part of a video is perfect, change only what they named and prove the rest is untouched
metadata:
  type: feedback
---
When the user approves part of the output ("video is perfect, don't change it, correct the audio only"), change only the named part and verify the rest is identical.

**Why:** they said exactly this when an audio stutter remained after they had approved the visuals (2026-11-04).

**How to apply:** for audio-only fixes, back up `<id>.timed.json`, run `sync_voice.py --keep-timing --cuts=… --words=…`, and compare shot durations/props with the backup before rendering. See [[workflow-new-chat-per-video]].
