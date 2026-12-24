---
name: football-club-series
description: Football Club Series (started 2026-11-04) — real photos supplied by user into public/football/<ep>/, E01 built as football-e01
metadata:
  type: project
---
A Malayalam series on club football (one league per episode). E01 `football-e01` is the intro; E02 is the English Premier League.

- The user supplies real photos, league logos and club crests. They drop them straight into `public/football/e01/`, sometimes while the build is running, so re-check the folder before the final render.
- Crests and logos came as RGB on white backgrounds. Show them as white badges or tiles; CSS silhouette tricks fail on them.
- Scenes are in `src/story/scenes/football.tsx` (photoStage, photoBeats, clubTitle, splitCompare, clubsToLeagues, leagueCards, mascotSpot). Reuse them for later episodes.
- E01's take ended with an ad-lib, "…English Premier League athava EPL-ne parichayappedaam", which isn't in the script. I mistook it for a follow line, cut it, and the user noticed. The full take is now used (see [[voice-alignment-lessons]]).
- E01 voice uses `--natural`. The user said the default polish sounded bad: double denoise + gate + echo, because the room measured just over the 'noisy' threshold.

**Why:** the user asked for "original photos" of players, the trophy and logos, not drawn stand-ins.
**How to apply:** for each new football episode, give a file-name shot list for the photos and build with placeholders until they arrive. Never cut speech from the main take on a guess; ask first.
- **2026-11-05:** the user rewrote E01. The new story is Messi→Inter Miami, Inter Miami vs Al Nassr, confusion, then the series promise. It uses one recording for both platforms (no separate CTA clips) and ends with "see you in the next video". When there are no platform clips, delete any old `narration-<id>.<platform>.synced.wav`, otherwise `render-platforms` reuses them.
