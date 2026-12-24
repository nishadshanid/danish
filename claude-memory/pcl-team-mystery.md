---
name: pcl-team-mystery
description: "PCL Season 4 cricket Reels: TEAM MYSTERY intro (approved) + whole-tournament hype Reel PclTournament (60 players, Chatha Pacha, 11 photos pending)"
metadata:
  node_type: memory
  type: project
  originSessionId: dd9e5d3f-8401-4399-bb31-cb9b29594b90
  modified: 2026-12-19T07:49:26.802Z
---

The user's own cricket team intro Reel (2026-12-19). It is not a channel video: no Danish mascot, no Malayalam captions, no CTA.
- Source assets: `~/Work/PCL` (poster session; ABU is captain, POPZ is icon, ZAKARIYA has no photo so he uses the plain jersey placeholder).
- Code: composition `PclTeamMystery` in `src/series/pcl/TeamMystery.tsx`, with the fire kit in `fire.tsx` and timing in `timing.json` (seconds from the song's 2:06).
- Assets: `public/pcl/team-mystery/`. Players were cut out with rembg (venv in the old PCL scratchpad).
- Stills: `node scripts/pcl/stills.mjs <dir> t1,t2 [scale]`.
- Music: "Theekkali Aarambham" (I'm Game) 2:06–2:47.
  - 2:06–2:17: intro (Phoenix org, PCL S4, date/venue, team logo).
  - 2:17 on: squad cards, then POPZ icon, then ABU captain last, then the lineup.
  - The user wants the "never give up" lyric included.
- The user asked for a fiery background, fire sparks and amazing card motion on every player intro.
- Render needs `--timeout=120000 --concurrency=4` (canvas fire is heavy).
- Related: [[feedback-no-repeated-bass-hit]].
- Rendered `out/pcl-team-mystery.mp4` (2026-12-19), awaiting the user's review.
- Song: from YouTube via `tools/ytdlp` with `--remote-components ejs:github -f 234`. The HLS audio works because the node n-solver crashes on the DASH formats.
- Clip: `public/pcl/team-mystery/song.wav`, −14 LUFS.
- Beat analysis: 152 BPM. The "Never give up" shout is at song 138.4 s (clip 12.38). There is a break from 139.4–140.6, and the first card lands on the "I'm game" hit at 140.71.
- The build-up opens (clip 11.0) with a silhouette squad and a NEVER GIVE UP slam, then a padlock unlocks on the drop.
- **Revision 1 (2026-12-19):**
  - Song extended to 2:06–2:49 (43 s).
  - Real jersey numbers from `~/Work/PCL/TEAM MYSTERY/J Number.jpeg`, shown as strings with no count-up.
  - CAPTAIN title moved to a gold ribbon.
  - The English 'I'm game mother f—' (clip 14.7–15.8) is covered by a THE SQUAD title. The user kept that audio.
  - Squad now starts on 'Kali' at clip 16.45.
- The Team Mystery revision was approved.

**Second video: the whole-tournament hype Reel (2026-12-19)**
- Composition `PclTournament` in `src/series/pcl/Tournament.tsx`. Shared helpers are in `kit.tsx`. Data: `tournamentTiming.json`, `tournamentNames.json` (60 names as typed), `tournamentMosaic.json`, `tournamentClips.json`.
- The user's rules:
  - faces and names appear at random and are NEVER paired
  - no jerseys
  - real YouTube cricket shots (ICC compilations, cut with `scripts/pcl/cut_tournament_clips.py`; sources in `docs/sources-pcl-tournament.md`)
  - ends with a face mosaic that forms the batsman mark, then PCL SEASON 4, the 5 crests, and "20 DECEMBER 2026 · DIEGO SPORTS ACADEMY"
- Music: Chatha Pacha 0:05.94–0:29.09 plus 1:11.66–1:33.86, joined bar-to-bar at 23.15 (136 BPM).
- Faces: 49 from `GENERAL/IMG_1347.pdf` via `scripts/pcl/prep_tournament.py` into `public/pcl/tournament/faces/NN.png`.
- 11 photos still pending from the user: the 10 team leaders plus Zakariya Yahyappu. When they arrive, add them as faces/50+ and bump `FACE_COUNT`.
- **Tournament revision 1 (2026-12-19):**
  - The user asked for fewer random face storms.
  - Longer scenes for the tournament logo (2 bars), the organizer (1 bar) and each team crest (1 bar each).
  - Text slams: 60/5/1, THE BATTLE BEGINS, date + venue, WHO WILL LIFT THE CUP?
  - The opening is now a fly-through of soft-edged blurred faces coming from the camera; the user dislikes hard cut-out edges.
  - The middle tunnel was removed; the mosaic ending was kept.
  - The wall is 6×10 = 60 tiles, with "?" silhouettes for missing photos.
  - Cricket shots went from 18 to 9.
  - The 8 icons were cut from the 4 team posters in GENERAL (faces 50–57, `scripts/pcl/prep_icons.py`). The ROYAL LIONS folder is not used for this video.
