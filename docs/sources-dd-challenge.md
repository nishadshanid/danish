# dd-challenge: "One more Doomsday ticket: no lucky draw, highest score wins"

Built 2026-12-06. Instagram only (ending: comment "GAME", link by DM). Third website Reel; shares scenes and recordings with `dd-site-tour` and `dd-char-quiz`.

## Rebuild
1. Local challenge copy of the site (never the live one), from `site/doomsday`:
   `VITE_CHALLENGE=1 npx vite build --outDir dist-challenge`, then
   `npx wrangler pages dev dist-challenge --d1 DB --binding SECRET=local-test-secret-123456 --binding OWNER_KEY=local-owner-key-1234 --binding CH_LIVE=1 --port 4731 --persist-to .wrangler-test/db`
2. `SITE_BASE=http://localhost:4731 node scripts/doomsday/capture-site-tour.mjs chjoin chzoom chteam chbox chhigher` → `public/doomsday/site-tour/` (+ `marks.json`).
3. Top 10 Story image: ten sample players (`@you`, `@yourfriend`, …) joined on the local copy, totals set in the local database file, then `node site/doomsday/tools/desk-shots.mjs <dir>` → `story-top10.png`, copied to `public/doomsday/site-tour/ch-top10.png`.
4. `python3 -I scripts/voice/process_voice.py dd-challenge-ig recordings/dd-challenge-instagram.mp3 --enhance --df`
5. `python3 -I scripts/doomsday/build-dd-challenge.py` → trailer reels, music, `src/data/stories/dd-challenge(.timed).json`, `out/props/dd-challenge-instagram.json`.
6. `npx remotion render src/index.ts Story out/dd-challenge-raw.mp4 --props=out/props/dd-challenge-instagram.json --concurrency=2 --timeout=180000`
7. Master to −14 LUFS / −1.5 dBTP → `out/dd-challenge-instagram.mp4`.

## Sources
- **Voice:** `Doomsday/Giveaway 2/Giveaway_2_Final.mp3` (39.2 s, one take), copied to `recordings/dd-challenge-instagram.mp3`. Never cut, stretched or pitch-shifted; it starts 0.35 s into the video.
- **Line times:** `scripts/doomsday/cuts-dd-challenge-instagram.json`. Line starts are measured from pauses and voiced-band dips. **Estimated:** `ticket2` 10.60 ("ticket free aayi labikkum"), `dm` 32.00 ("Njaan … DM").
- **Site:** real recordings of the local challenge copy (same code as the live site), phone size 400×640 ×2, frame by frame. Player `@danish`, PIN typed as dots. The login clip `chjoin` is paced to the voice (handle on "Instagram ID", PIN on "PIN", gold on "login cheythu").
- **Leaderboard and Story:** sample handles only (`@you`, `@yourfriend`, …), no real players. Scores are made up.
- **Trailer shots:** official Avengers: Doomsday final trailer, 4K (`media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`); segments in the builder.
- **Music (user's choice):** Alan Silvestri, "Portals" (Avengers: Endgame), `music/doomsday/endgame/portals-gTyE3geyRmk.wav` (MarvelMusicVEVO official audio). One continuous run from 84.66 s, so the big theme (121.0 s) lands on the word VISIT at 36.34 s; fades out under the end card. Ducked 13 dB under the voice. May draw a copyright claim.

## Shots
| Shot | Starts | Picture |
|---|---|---|
| hook | 0.00 | Doom trailer cuts with DOOMSDAY / TICKET, a printed ticket slams in, "ONE MORE CHANCE" |
| noluck | 3.08 | lucky-draw wheel struck out and broken, NO LUCK NEEDED, controller + ONLY YOUR GAME |
| points | 7.25 | Poster zoom and Build your team in the phone, points counter racing to 18,450, the ticket drops in |
| login | 11.95 | Join / Log in → handle + PIN + two ticks → the site turns gold |
| play | 16.09 | gold mode: Box office battle, Higher or lower |
| board | 18.36 | 15 December · till 9 PM, then `@you` climbs to #1 and takes the ticket |
| story | 24.07 | Instagram Story frame with the Top 10 image, "EVERY DAY" |
| cta | 28.56 | comment "GAME" → DM with the link (no address on screen) |
| go | 34.88 | trailer cuts: VISIT / PLAY / WIN THE TICKET |
| end | 39.35 | Follow card |

## Notes
- Instagram only: "comment GAME → DM" does not work on YouTube.
- The comment → DM automation for the word "Game" must be set up on Instagram by the owner.
- New board pieces live in `src/story/scenes/doomsdaySite.tsx`: `noluck`, `board`, `story`, phone `small` + points counter, ticket `one`, cta `word` / `dmLine`.
