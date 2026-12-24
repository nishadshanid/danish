---
name: feedback-autostart-after-plan
description: "Once a plan is approved, run it end to end without pausing for approval; if it is queued behind another session, start as soon as that session finishes"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2c4f2511-0ea5-4871-9523-c1c814dc64b5
  modified: 2026-12-16T23:16:34.910Z
---

On 2026-12-17 (Doomsday review long), the user said that once they approve a plan that is queued behind another session's work (there, the Short + Reel), I should start it directly when that work finishes, without asking again, and without stopping mid-way for approval (for example, of the audio preview).

**Why:** they queue work across sessions and don't want to babysit hand-offs.

**How to apply:** after plan approval, poll the other session's status and outputs, and then run intake → clean → build → render → deliver in one go. Report at the end. Ask only about real blockers. Related: [[doomsday-countdown]], [[feedback-youtube-first]].
