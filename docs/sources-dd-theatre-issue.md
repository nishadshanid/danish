# dd-theatre-issue: "Doomsday Keralathil release aaville?" (DOOMSDAY COUNTDOWN, day 9, 2026-12-08)

The reported revenue-sharing dispute between distributors and theatre owners that may affect the Kerala release.

## Rebuild
1. `python3 -I scripts/doomsday/edit-dd-theatre-issue.py`: both platform takes (12 clicks muted, pause room tone −16 dB, no pause cuts; YouTube "follow" 73.308–73.558 → "subscribe").
2. `python3 -I scripts/voice/process_voice.py dd-theatre-issue-{ig,yt} recordings/dd-theatre-issue-{instagram,youtube}.wav --enhance --no-trim`
3. `python3 -I scripts/doomsday/build-dd-theatre-issue.py [instagram|youtube]`
4. `npx remotion render src/index.ts Story out/dd-theatre-issue-<platform>.mp4 --props=out/props/dd-theatre-issue-<platform>.json --concurrency=2 --timeout=180000`, then `master(file, {lufs: -12, tp: -1})`.

The builder rewrites the shared story JSON, so build and render one platform at a time.

## Voice
- **Take:** `Doomsday/Theatre Issue/Theatre_Issue_Final.mp3` (Instagram wording), 76.8 s, one clean read. Copy: `recordings/dd-theatre-issue-raw.mp3`.
- **Line starts (raw s):** 0.09, 2.48, 3.83, 7.41, 11.50, 17.15, 18.99, 22.29, 24.94, 27.46, 33.16, 37.62, 42.66, 46.11, 50.87, 56.73, 60.22, 64.72, 67.67, 71.26, 74.21, 75.92.
  - 11.50 and 67.67 are sentence starts with almost no pause; placed by analysis (a 0.3 s gap at 11.2–11.5; the "s" of "December" at 67.9).
  - Cues inside lines (stamps, flips) are estimated from syllable position.
- **YouTube:** only the word "follow" is swapped for "subscribe" (slice 0.804–1.161 of `recordings/dd-incursion-subscribe.m4a`); both splice points sit below −48 dB. The line now reads "nammude page subscribe cheyyoo".
- **Date:** the voice says "December 18" twice (7.4 s and 67.7 s). The screen shows **DEC 17** (user: 17 is the date, keep the voice as it is).

## Picture
- **Drawn:** `TheatreBoard` (`src/story/scenes/doomsdayTheatre.tsx`, ddFull prop `theatre`), modes map / calendar / versus / flow / ticket / gate / split / tug / week2 / phones / cancelled / deal / marquee. Kerala outline from `src/data/kerala-map.ts`.
- **Footage:** official 4K Doomsday final trailer (`media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`): Doom masks 97.72–99.97, hall 83.79–85.92, lightning 95.09–96.26, battlefield 138.22–140.39, team 160.0–162.03.
- **Wording:** as hedged as the script. No percentages, no company or association names; "REPORTS", "?" and "NOT CONFIRMED".
- **Deep hit:** one, on the hook stamp.

## Music (user: MCU music on Instagram, copyright-free on YouTube)
- **Instagram:** Alan Silvestri, "The Avengers" theme; its last chord lands on the end card. Copyrighted, so expect a claim.
- **YouTube:** Scott Buckley, "The Summoning" from 0:27 (its build runs under the whole video).
  - Credit: *Music: "The Summoning" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
