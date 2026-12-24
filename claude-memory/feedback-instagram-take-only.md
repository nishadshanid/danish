---
name: feedback-instagram-take-only
description: From 2026-11-28 the user sends only the Instagram take; I derive the YouTube audio myself every video
metadata:
  node_type: memory
  type: feedback
  originSessionId: 33624a32-cdf9-4431-b81d-34308e1303ac
  modified: 2026-11-28T06:45:58.537Z
---

From now on the user records ONLY the Instagram version of each video (user, 2026-11-28: "from now on go on with this flow for all the video, only instagram version, change the audio accordingly").

**Why:** recording separate platform lines is extra work for them; the follow→subscribe word swap (dd-witches, dd-odinforce) worked.

**How to apply:** build the YouTube take from the Instagram one: swap "follow" for "subscribe" (clip from `recordings/dd-incursion-subscribe.m4a`, cut at quietest 5 ms, level-matched, 6 ms fades), and cut Instagram-only phrases such as "link bio-il undu". Check seams with ASR. Still render Instagram first, then YouTube. Overrides the three-recordings intake in CLAUDE.md and [[three-audio-input]].

**No follow line in the take** (Wakanda Forever, 2026-12-12): the YouTube version must still get a subscribe line. The user said "add the subscribe part to the youtube".
- Splice in their own earlier sentence "Athuvare subscribe cheythu vecholu, Danish of All Trades": `recordings/chibi-tb-youtube.wav`, before "Thank you".
- Never synthesize it.
