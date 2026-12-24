# dd-team: "Build your team against Doom" + ticket (Reel, Instagram only, 2026-12-09)

Output: `out/dd-team-instagram.mp4` (35.65 s). Cover: `out/thumbs/doomsday/series-extras/dd-team-cover.jpg`.

## Rebuild
1. Local challenge copy of the site on port 4731 (see the top of `scripts/doomsday/build-dd-team.py`); never the live site.
2. `SITE_BASE=http://localhost:4731 node scripts/doomsday/capture-site-tour.mjs tmteam` (the plan is random; the tool reloads until my team loses with one round held).
3. `python3 -I scripts/voice/process_voice.py dd-team-ig recordings/dd-team-instagram.mp3 --enhance --df`
4. `python3 -I scripts/doomsday/build-dd-team.py`
5. `npx remotion render src/index.ts Story out/dd-team-raw.mp4 --props=out/props/dd-team-instagram.json --concurrency=2 --timeout=180000`, then master (`scripts/voice/master.mjs`) to −14 LUFS / −1.5 dBTP.

## Timing (`scripts/doomsday/cuts-dd-team-instagram.json`, seconds in the cleaned take)
Measured from pauses + a Malayalam Whisper pass: l1 0.16, l2 3.28, l3 4.76, l4 7.16, l5 11.20, l6 15.18, l7 18.80, l8 23.12, l9 28.54, budget2 10.04, lose 13.18, most 20.70, comment 25.38, dm 26.38, visit 29.72, win 31.30.
Estimated (no clear pause): yourteam 1.10, whoin 2.10, lock0–4, ticket 17.25, illa 20.05, that 21.85, play 30.64.
The voice is never cut, stretched or pitch-shifted.

## Content
- My team (cost 20 of 20): Steve Rogers, Wolverine, Spider-Man, Doctor Strange, Deadpool. In the recording: plan strength-mind-tech, score 787, Doom wins.
- The fight in the recording is played at 2.8× so three rounds fit the spoken line.
- Hero photos: the site's own face pictures (`public/doomsday/site-tour/team/`). Trailer cuts: official Avengers: Doomsday trailer (`media-src/doomsday/trailer-top5/`).
- Music: Alan Silvestri "The Avengers" (Marvel Music), from 45.87 s; the hit lands on "MY TEAM" (3.63 s); last chord crossfaded in for the end card. May draw a copyright claim.
- Leaderboard handles are samples. No site address is readable.
