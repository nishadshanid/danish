# dd-review-short: "Avengers: Doomsday spoiler-free review" (Short / Reel, 2026-12-17)

## Rebuild
1. `python3 -I scripts/doomsday/edit-dd-review-short.py`: makes both platform takes. It mutes clicks (5), lowers the room tone in pauses by 16 dB, and makes no pause cuts. YouTube adds the subscribe line.
2. `python3 -I scripts/voice/process_voice.py dd-review-short-{ig,yt} recordings/dd-review-short-{instagram,youtube}.wav --enhance --df --no-trim`
3. `python3 -I scripts/doomsday/build-dd-review-short.py [instagram|youtube]`. It rewrites the shared story JSON, so build and render one platform at a time.
4. `npx remotion render src/index.ts Story out/dd-review-short-<platform>.mp4 --props=out/props/dd-review-short-<platform>.json --concurrency=2 --timeout=180000`, then `master(file, {lufs: -12, tp: -1})` (scripts/voice/master.mjs).

## Voice
- **Take:** `~/Downloads/Doomsday_Review_Short.mp3` → `recordings/dd-review-short-raw.mp3`. 60.65 s, one clean read, no CTA line.
- **Line starts (raw s):** 0.13, 2.37, 5.69, 8.18, 11.40, 13.86, 15.92, 22.16, 26.66, 31.19, 34.74, 38.30, 42.57, 45.81, 50.29, 52.53, 57.93.
  - The breaks with no real pause were checked with Malayalam Whisper on split windows and cut at the quietest 5 ms (all −50 dB or quieter): 5.67, 8.18, 13.83, 38.32, 52.46.
  - Cues inside lines (strikes, ticks, stamps) are estimated from syllable position.
- **YouTube:** after the last word (60.10) come 0.5 s of silence, then the user's own "Athuvare subscribe cheythu vecholu, Danish of All Trades" (`recordings/chibi-tb-youtube.wav` 126.78–129.10, speech-RMS matched). Checked by ASR.
- **Instagram:** no follow line in the take, so the end card shows FOLLOW on screen only.
- **Cleanup:**
  - DeepFilterNet (28 dB) plus the series' `--enhance` chain.
  - Pause noise: raw −51…−60 dB, after cleanup mostly digital silence; a couple of breath spots sit around −54 dB.
  - The enhance EQ makes the voice a little brighter (centroid 2185 → 2550 Hz). This is the same chain as every Doomsday video. `--clean-only --df=40` keeps the raw tone (2214 Hz) if the user prefers it.

## Picture
- **Footage:** only the official 4K final trailer (`media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`), so the picture is spoiler-free.
  - Hall 83.79–85.92, mask 98.93–99.97, lightning 95.09–96.26, battlefield 136.76–140.39, charge 155.6–157.7, shield pan 158.1–161.07.
  - Group 123.1–124.71, Thor 124.71–126.21, team 160.0–162.03.
  - Thor in the tower 178.05–179.43, golden light 180.68–182.18.
  - Stills: `public/doomsday/review-short/s-team.jpg` (156.6) and `s-doom.jpg` (84.9).
- **Shot-cut index of the 4K trailer:** scene threshold 0.25. It misses most of the cuts in 140–161 (the fast battle montage).
- **Drawn:** `ReviewBoard` (`src/story/scenes/doomsdayReviewShort.tsx`, ddFull prop `review`), modes spoiler / reviews / sweep / ticket / meter / expect / steps / lens / infinity / postcredit / choose / ytcard / finale.
  - The long review's board is a separate file (`doomsdayReview.tsx`, rvBoard).
- **Wording:**
  - The review cards are generic made-up handles, with no outlet names.
  - The post-credit issue is shown as "REPORTS" / "MISSING?".
  - Infinity Vision is shown as a type-only seal, with no Disney logo.
- **End card:** rcPlatform with a visual comment prompt, "Watched it? Rate it out of 10 in the comments".
- **Deep hit:** one, on "A HELL OF AN EXPERIENCE".

## Music
- **Instagram:** Alan Silvestri, "The Avengers" theme; its last chord lands on the end card. It's copyrighted, so expect a claim.
- **YouTube:** Scott Buckley, "Balefire" from 2:55.
  - Credit: *Music: "Balefire" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
