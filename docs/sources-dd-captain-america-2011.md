# dd-captain-america-2011: sources and rebuild notes

Doomsday Countdown, recap ep 03: **Captain America: The First Avenger** (2011). Vertical Short, 29 shots, 143.3 s. Series tag: DAY 23, RECAP · EP 03 (the plan page had it on 22 Nov, and it slipped).

The first take (21 Nov, "15 alla, 16" script) is superseded. Its audio moved to `recordings/old/`, its script is `docs/script-dd-captain-america-2011-v1.txt`, and its clean-take notes are `docs/sources-dd-captain-america-2011-v1-audio.md`.

## Voice
- Take: `Doomsday/Cap 1/Captain America 1.mp3`, copied to `recordings/dd-captain-america-2011.mp3`. It is 141.7 s, mono, −22 LUFS.
- **One clean take serves both versions.** The closing line asks for both "YouTube channel subscribe" and "channel follow".
- Malayalam Whisper check (`clean_take.py` analysis only, report `docs/take-edit-dd-captain-america-2011.md`): all 26 script lines, in order, no retakes, so no cleaning.
- Polish: `python3 -I scripts/voice/process_voice.py dd-captain-america-2011 recordings/dd-captain-america-2011.mp3 --enhance --no-trim`.
  - `--no-trim` keeps the raw take's timing.
  - The DeepFilter A/B showed no gain, so it was not used.
- The builder adds the punch stage (as dd-witches) → `public/audio/narration-dd-captain-america-2011-punch.wav`.
- Line starts: `scripts/doomsday/cuts-dd-captain-america-2011.json`.
  - Every line was matched by Whisper.
  - Line 3 ("athile moonnaamathu…") starts at a −56 dB dip at 8.29 s, 0.04 s after line 2 ends. Whisper on the split pieces confirmed it.
  - Word times `w:*` are chunk onsets minus about 0.1 s.

## Build and render
- Build: `python3 -I scripts/doomsday/build-dd-captain-america-2011.py youtube|instagram`.
  - It writes the story, the reels and `public/audio/bgm-dd-captain-america-2011-{yt,ig}.wav`.
  - Build with the platform you are about to render: the story carries that platform's music.
- Render: `npx remotion render src/index.ts Story out/dd-captain-america-2011-<platform>.mp4 --props=out/props/dd-captain-america-2011-<platform>.json --concurrency=2 --timeout=180000`.
- Master: `master(file, {lufs: -12, tp: -1})` from `scripts/voice/master.mjs`.

## Clips
Spec: `scripts/doomsday/reels-captain-america-2011.json`, written into `public/doomsday/cap1/`. Sources are in `media-src/doomsday/captain-america-2011/` (current yt-dlp + `--js-runtimes node --ffmpeg-location tools/ffmpeg`).
- **Full-screen, Marvel Entertainment 4K official clips:**
  - dmb2k5e-_w4 (transformation)
  - THJ1kTC6UFs (train / Bucky)
  - 1iDIXDgXyXY (Cap vs Red Skull; Marvel watermark top-left, outside the 9:16 crop)
- **1:1 widescreen frames (1080p):**
  - JerVrbLldXw, W4DlMggBPvc (official trailers 1 and 2)
  - ajNwoS3Nsas (soldiers brought back)
  - 21WaGYBlb9M (found in the ice; the shield is at 155–160 s)
  - ORPBvVqdVIQ (crash / Peggy radio, 720p, BESTCLIPS mark bottom-left)
  - gZa82Xz1nys (wakes up, Times Square)
  - rtSrWn7eYbU (USO show)
  - eOrNdBpGMv8 (The Avengers 2012 trailer)
- Every reel was checked at start, 33 %, 66 % and end; no held frames (the cut-reels guard). Trailer 1 fades in from black at 5–6.3 s, and its "THIS SUMMER" card sits at 125.3–126.9 s; both are excluded.
- Posters: `doomsday/intro/list-01.jpg`, `list-02.jpg` (X-Men, X2 cards).

## Music
- **YouTube:** "The Endurance" by Scott Buckley, from 0 s. Its quiet stretch (75–100 s) sits under Bucky's fall and the crash, and it lifts at about 105 s on "70 years later".
  - Credit: Music: "The Endurance" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)
- **Instagram:** Alan Silvestri, official Marvel Music audio from the "Alan Silvestri - Topic" channel. Files are in `music/doomsday/avengers/cap1/`.
  - "Captain America March" (wltsGaeKIEI), dipped to 55 % under Bucky's fall.
  - Crossfade into "This Is My Choice" (CT_-T5dRDr0, from 150 s) for the crash and loss.
  - Back to the March (from 100 s) at "70 years later".
- SFX: light accents. The **one deep hit** (`boom`) lands on the crash into the ice.
