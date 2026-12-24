# dd-cap-journey-1: Captain America, Character Journey Part 1 (DOOMSDAY COUNTDOWN, day 20)

## Rebuild

1. `python3 -I scripts/doomsday/edit-dd-cap-journey-1.py` — makes both platform takes from the raw take.
2. `python3 -I scripts/voice/process_voice.py dd-cap-journey-1-{ig,yt} recordings/dd-cap-journey-1-{instagram,youtube}.wav --enhance --no-trim`
3. `python3 -I scripts/doomsday/build-dd-cap-journey-1.py [instagram|youtube]` — build with the platform you're about to render; the story file carries that platform's music.
4. Render and master: `master(file, {lufs: -12, tp: -1})`.

## Voice

The take is `Doomsday/Steve Rogers/Steve_Rogers_S1.mp3` (Instagram only), copied to `recordings/dd-cap-journey-1-instagram.mp3`. It's 159.3 s, mono, −20.6 LUFS. Malayalam Whisper matched every script line in order.

**Edits, in raw times** (map: `scripts/doomsday/edits-dd-cap-journey-1.json`):
- **Both versions:** the doubled "ennivarodoppam" is dropped (81.14–82.03, quiet at both edges; there is a −80 dB splice at 82.00). The second copy flows into "Chitauri".
- **YouTube only:**
  - "link bio-il undu" is dropped. Cut from 153.80 (dip after "mathi") to 155.03 (before "Appol"), leaving a 0.33 s pause.
  - "follow" (157.07–157.53, before "Danish") is replaced with "subscribe" from `recordings/dd-incursion-subscribe.m4a` (0.804–1.161), level-matched, 6 ms fades.
  - ASR reads the result as "…cheythaal mathi. Appol…" and "…subscribe Danish of All Trades".
- **Dialogue clips:** the builder inserts silence for three clips. The voice is never stretched.
  - **hook:** First Avenger alley, "You just don't know when to give up, do you?" / "I can do this all day." `IZnVoPw-fHw` 61.2–65.35 (TopMovieClips upload).
  - **ersk:** "Not a perfect soldier, but a good man." `wj5sjdL1d5U` 186.15–192.4. It sits after "…manassaayirunnu" (raw 15.72).
  - **eol:** "'Cause I'm with you till the end of the line." `wIKM2ovzOKw` 82.7–85.45. It sits after "…vazhiyum thurakkunnu" (raw 140.52).
  - "Hulk… smash" (`-yiPLjuV48A` 59.4–63.2) was left out to keep the video under 3:00.
- **Result:** 174.95 s total.

## Footage

- **First Avenger:** every source and segment comes from `dd-captain-america-2011` (`media-src/doomsday/captain-america-2011/`).
- **New, in `media-src/doomsday/cap-journey-1/`:**
  - Winter Soldier trailers 1 and 2 (`tbayiPxkUMM`, `7SlILk2WMTI`, Marvel Entertainment)
  - highway fight (`bp6hhq8DdgU`)
  - helicarrier final fight (`wIKM2ovzOKw`)
  - Avengers street and assemble (`oBqqI6NMeaM`)
  - "Cap gives orders" (`-yiPLjuV48A`, 720p 25 fps, watermark bottom-right; it stays outside the wide crop)
  - not used: `atOgj_ZaO7M` (4K HDR Chitauri) and `cfaaq_cvovs`
- **Avoid these source ranges:**
  - Trailer `JerVrbLldXw`: black cards at 108.53–109.57, 110.99–111.99 and 114.66–116.53.
  - Avengers trailer `eOrNdBpGMv8`: black flashes at 66.69–66.94, 67.82–68.03, 68.69–68.86, 69.36–69.49, 70.2–70.32 and 70.9–71.49.
  - TN (train, 4K): the shot changes at about 128.2.
  - WS trailer 1 `tbayiPxkUMM`: fades to black at 48.7–50.0.
- **Stills** in `public/doomsday/cap-journey-1/p-*.jpg`: cap, skinny, hero cards (Iron Man, Thor, Hulk, Widow, Hawkeye), bucky, ws, ice, shield.
- **Earlier-episode wall:** `wolverine/hero.jpg`, `jean-grey/dp-face.jpg`, `magneto-profx/fc-charles.jpg`, `fc-helmet.jpg`.
- **Still stretches:** freezedetect flags in b10-0, x2-0, b3-1, b4-1 and b2-1 are still moments that exist the same way in the source (waking up, Erskine's talk, the lab). There are no held frames.

## Drawn

`CapBoard` in `src/story/scenes/doomsdayCap.tsx`, passed as the ddFull prop `cap`. Modes:
- `rejected`: forms stamped 4F · REJECTED
- `serum`: BEFORE/AFTER, then "THE SERUM?" struck out and "IT WAS HIS HEART"
- `ice`: year counter 1945 → 2011, 70 YEARS
- `roster`: 5 heroes, plus Cap with a LEADER stamp
- `hydra`: the S.H.I.E.L.D. plate cracks open to show HYDRA
- `bucky`: the card flips to WINTER SOLDIER
- `wall`: 2×2 grid of earlier episodes

The journey title card (`ddJourneyCard`, "CAPTAIN AMERICA · PART 1") is shown without the mascot. The one deep hit (`boom`) is the Arctic crash.

## Music

- **Instagram** (copyrighted, so expect a claim):
  - Silvestri "Captain America March" (`music/doomsday/avengers/cap1/wltsGaeKIEI.wav`) from 0
  - → "The Avengers" (`avengers-theme-XNCQZ0wxphY.wav`) from 40 s, at the Avengers turn
  - → Jackman "Captain America" from The Winter Soldier (`music/doomsday/avengers/capj/AWukhfiSZVU.wav`, Henry Jackman Topic) from 7:00, at the Winter Soldier turn
  - 1.5 s crossfades
- **YouTube:** Scott Buckley "The Encounter" from about 3:10, then "Emergent" from 1:58 at the Winter Soldier turn.
  - Credit: *Music: "The Encounter" and "Emergent" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
- The BGM fades out under each dialogue clip (`clipAt`/`clipLen`).
