# dd-cap-journey-2: Captain America, Character Journey Part 2 (DOOMSDAY COUNTDOWN, day 19)

## Rebuild
1. `python3 -I scripts/doomsday/edit-dd-cap-journey-2.py`: makes both platform takes from the raw take (clicks, room tone, pauses, YouTube word swap).
2. `python3 -I scripts/voice/process_voice.py dd-cap-journey-2-{ig,yt} recordings/dd-cap-journey-2-{instagram,youtube}.wav --enhance --no-trim`
3. `python3 -I scripts/doomsday/build-dd-cap-journey-2.py [instagram|youtube]`: build with the platform you're about to render.
4. Render with `--concurrency=2`, then `master(file, {lufs: -12, tp: -1})`.

## Voice
**The take:** `Doomsday/Steve Rogers/Steve_Rogers_S2.mp3` (Instagram only), copied to `recordings/dd-cap-journey-2-instagram.mp3`.
- 174.5 s, mono, −20.9 LUFS, one clean read. Malayalam Whisper matched every line, with no retakes.

**Clean-up (the user asked: clean, enhance, remove noises):**
- 27 mouth clicks or lip smacks in or at the edge of pauses were muted. The list is in `edits-dd-cap-journey-2.json`.
- Room tone inside every pause was lowered by 16 dB.
- Then `--enhance`.
- **Result:** speech-to-pause gap went from 51 dB (raw) to 63.5 dB, and AudioSet "Clicking" is gone.

**Pauses:**
- The 26 pauses longer than 0.5 s were shortened to 0.35 s, taken from the middle of each pause, so the breath at both edges stays (174.5 → 165.1 s). The user chose this to fit the dialogue scenes under 3:00. Nothing is stretched.

**YouTube:**
- "follow" (raw 172.70–173.005, between "channel" and "cheyyoo") is replaced by "subscribe" from `recordings/dd-incursion-subscribe.m4a`.
- Malayalam ASR reads "ചാൻ സിക്രി ചെയ്യൂ" (channel s-cri cheyyoo), which is the swapped word.

## Dialogue scenes
All play full screen with subtitles (new rule). Each sits in a silence inserted into the voice, and the music fades out under it.

| Scene | Source | Clip range (s) | Placed after |
|---|---|---|---|
| hook: "Avengers… assemble." | Endgame 4K clip `eGPnjuDAWD4` (Clips Nation) | 195.25–198.1 + 201.2–204.3 | opens the video |
| "But he's my friend." / "So was I." | Civil War `rKl4-zC1WZs` (TopMovieClips) | 30.3–33.75 | "…Avengers-ine thakarkkunnu" |
| Thor "I knew it!" | Marvel official `5v0ZA47ZL8Y` | 57.35–59.55 | "…nimishangalil onnaayirunnathu" |

- The hook has one cut inside it, which removes 3 s of the camera pan and musical hush between "Avengers" and "assemble".
- **Encore Loki scene** (`8fhDOjtGkjw`, Filmey Box rip, 4K HDR, tonemapped to `encore-sdr.mp4` = original 55–105 s): shown silently under the narration. There wasn't room for its audio under 3:00.

## Footage
Everything is in `media-src/doomsday/cap-journey-2/`.

**Official Marvel uploads:**
- AoU trailer 2 `MZoO8QVMxkk` (not used)
- Civil War trailers `43NWzay3W4s` and `dKrVegVI0Us`
- Infinity War trailers `6ZfuNTqbHE8` and `QwievZ1Tx-8`
- Endgame trailer `TcMBFSGVi1c`
- Endgame Encore trailer `L2NAh3CIdig` (4K)
- shield handover clip `ESdg6lXNJA4` (4K)
- Mjolnir clip `5v0ZA47ZL8Y` (4K)
- the Doomsday final trailer 4K (from trailer-top5)

**Clip uploads:**
- Sokovia `lPpfK1K1qNU`
- returning the stones `oe50OYRvimo`
- the snap `TpkFz86EvCg`: 4K HDR, tonemapped to `snap-sdr.mp4` (= original 55–195 s)
- Encore Loki `8fhDOjtGkjw`

**Stills:** `public/doomsday/cap-journey-2/p-*.jpg`, extracted by the builder.

## Drawn
New `CapBoard` modes: `part1`, `alone`, `accords`, `split`, `snap`, `shield`, `knock`.
- The one deep hit is the snap (`boom`).
- The knock is two wood knocks (`clock-tock`).

## Music
- **Instagram:** Silvestri "The Avengers" → "Portals" from 0:50 at the Endgame turn → "Main on End" from 0 at the Encore turn. Copyrighted, so expect a claim.
- **YouTube:** Scott Buckley "The Endurance" from 2:10 → "March of Midnight" from 0:45 at the Endgame turn.
  - Credit: *Music: "The Endurance" and "March of Midnight" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
