---
name: feedback-safe-zones
description: "Captions and CTAs must sit inside the YouTube Shorts / Instagram Reels safe zones (bottom ~420 px, right ~150 px, top ~220 px are covered by app UI)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: af775a9c-5cd7-430c-8ac7-a8fab5eea084
  modified: 2026-11-11T09:30:37.430Z
---

Every on-screen caption, title and CTA must be readable on YouTube Shorts and Instagram Reels: keep text out of the bottom ≈420 px (Shorts title/channel row, Reels caption + username), the right ≈150 px between y≈1000–1550 (like/comment/share column) and the top ≈220 px (status bar / Shorts search). Rule used on sanju: caption bottom edge ≤ 1440 px, no text within 160 px of the right edge, nothing text-bearing above 220 px. Mascots and decoration may sit in the bands.

**Why:** the user (2026-11-11, sanju revision): "make sure that these video captions are visible on the youtube shorts and instagram reel". Earlier videos put lower-thirds at y≈1540 and the CTA at 1560, which the apps cover.
**How to apply:** design lower-thirds at y≈1300, end-card CTA at ≈1380, and draw the safe-zone bands on the QA contact sheet before delivering. See [[sanju]], [[feedback-engagement-ctas]].
