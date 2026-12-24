# dd-site-tour: "Free Doomsday ticket" website Reel

Voice version built 2026-12-01 (Instagram only). The earlier voiceless preview is `out/dd-site-tour-preview-instagram.mp4`.

## Rebuild
1. `npm run bd` (site preview on port 4730; only needed to record the site again).
2. `node scripts/doomsday/capture-site-tour.mjs` → screen recordings, the five TVA cards and `marks.json` in `public/doomsday/site-tour/`. A single clip can be redone by name, e.g. `… capture-site-tour.mjs routes`.
3. `python3 -I scripts/voice/process_voice.py dd-site-tour-ig recordings/dd-site-tour-instagram.mp3 --enhance --df` → `public/audio/narration-dd-site-tour-ig.wav`.
4. `python3 -I scripts/doomsday/build-dd-site-tour.py` → trailer reels, music, `src/data/stories/dd-site-tour(.timed).json`, `out/props/dd-site-tour-instagram.json`.
5. `npx remotion render src/index.ts Story out/dd-site-tour-raw.mp4 --props=out/props/dd-site-tour-instagram.json --concurrency=2 --timeout=180000`, then master to −14 LUFS / −1.5 dBTP → `out/dd-site-tour-instagram.mp4`.

## Voice
- **Take:** `Doomsday/Website/20261201_152705.mp3` (copy: `recordings/dd-site-tour-instagram.mp3`), 83.8 s, one clean read. All 27 script lines are present once and in order (checked with `clean_take.py` analysis, report `docs/take-edit-dd-site-tour.md`); nothing was cut and nothing re-timed.
- **Polish:** `--enhance --df`. DeepFilter was kept because it lowers the noise in the pauses by 5–10 dB (about −63 → −70 dB) for about 1 dB less brightness. Pitch and speed untouched.
- **Line times:** `scripts/doomsday/cuts-dd-site-tour-instagram.json`. Line starts come from the pauses; `w:` keys are words inside a line. Measured from dips: release 21.87, story 23.56, first 35.68, character 36.70, xp 39.50, photo 51.32, two 67.62, play 80.04, keeper 80.92, earn 81.91. **Estimated** (no dip to measure): doomsday 0.55, free 1.15, ticket 5.30, all 20.10, claim 55.50, youtube 60.40, draw 64.00, december 70.90.
- **Standalone voice:** `out/dd-site-tour-voice.m4a` (stereo, −13 LUFS, speech starts 0.5 s in).
- The script is in `docs/script-dd-site-tour.txt`. The voice says "HP points"; the site says XP, so the screen says XP.

## Sources
- **Site:** real recordings of doomsdaycountdown.pages.dev (taken from the local preview of the same build), phone size 400×640 ×2, with a drawn tap dot, recorded frame by frame (Chrome virtual time). Name "Danish", photo = the channel's Doom Danish picture. No claim code is shown. The clip `routes` (Watch tab: must-watch list → Everything → Release order → Story order → three ticks) is choreographed to the voice: clip time 0 = 14.20 s of the take.
- **Trailer shots:** official Avengers: Doomsday final trailer, 4K (`media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`); segments are listed in the builder.
- **Recap shown inside the site:** the channel's own X-Men long video, playing in the page's YouTube player.
- **Music:** Alan Silvestri, "The Avengers" (`music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav`) from 32.35 s, so the last chord (115.4) lands on the end card. Ducked about 13 dB under the voice. May draw a copyright claim.

## Shots (video time = take time + 0.13 s)
| Shot | Start | Lines | What |
|---|---|---|---|
| hook | 0.0 | 1–4 | three trailer cuts with steel words WATCH / DOOMSDAY / FOR FREE, "Yes, you heard that right", two printed tickets "FREE MOVIE TICKET?" |
| site | 8.68 | 5–6 | phone rises: the giveaway pop-up, closed, then Home scrolls |
| routes | 14.55 | 7–9 | must-watch list, Everything in release order, story order, three ticks |
| recap | 28.24 | 10 | X-Men page, recap video plays |
| games | 32.28 | 11 | Games tab scroll |
| play | 34.75 | 12 | Guess the Avenger → Which Came First → character quiz → +XP result, each on its spoken name |
| target | 41.15 | 13–14 | five ranks, gold TIMEKEEPER on "Time Keeper" |
| cards | 44.72 | 15–16 | TVA cards fan out; gold card comes forward on "own photo, name" |
| rules | 55.05 | 17–20 | 1 Reach Timekeeper, 2 Send your claim, 3 Follow + subscribe (icons), lucky-draw banner |
| two | 66.85 | 21 | the two tickets, "2 WINNERS · 2 FREE TICKETS" |
| date | 69.69 | 22 | CLAIM BEFORE / 16 DECEMBER |
| cta | 72.43 | 23–24 | comment "DOOM" → DM with the link |
| go | 77.87 | 25–26 | VISIT / PLAY / TIMEKEEPER / EARN THE TICKET over trailer cuts |
| end | 83.05 | 27 | follow + channel logo (total 86.25 s) |

## Notes
- Instagram only. "Comment DOOM → DM" does not work on YouTube, so a YouTube version needs a different ending.
- The colour and sliding-poster games are not in the montage: the script names only three games.
- No "link in bio", no address on screen (user's instruction).
- Clips must never be shorter than their slot: the builder checks each recording's and each trailer reel's length and stops if one would run out.
