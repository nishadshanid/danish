# dd-captain-america-2011-long: sources and rebuild notes

Long YouTube recap (1920×1080) of *Captain America: The First Avenger* (2011), Doomsday Countdown EP 03.
Output: `out/dd-captain-america-2011-long.mp4`.

## Rebuild
1. Voice: `python3 -I scripts/voice/process_voice.py dd-captain-america-2011-long recordings/dd-captain-america-2011-long.mp3 --enhance --no-trim`
   (raw take already measured 54.5 dB SNR, so DeepFilter was not used; no pause cuts, no stretch, no pitch change).
2. Clips: `python3 -I scripts/doomsday/cut-clips.py scripts/doomsday/clips-captain-america-2011-long.json` and the same with `…-long-scenes.json`.
3. Story + music + scene sound: `python3 -I scripts/doomsday/build-dd-captain-america-2011-long.py`
4. Render: `npx remotion render src/index.ts Story out/dd-captain-america-2011-long.raw.mp4 --props=out/props/dd-captain-america-2011-long.json --concurrency=2 --timeout=180000`, then master to −14 LUFS / −1.5 dBTP (`scripts/voice/master.mjs`).

Line starts (take seconds) are in `scripts/doomsday/cuts-dd-captain-america-2011-long.json`. They were placed from pause and syllable-rate analysis; only the first two lines were confirmed with Malayalam Whisper.

## Movie scenes with their own sound (rwClip)
| Scene | Source file (media-src/doomsday) | In–out (s) | Gap in the take (s) |
|---|---|---|---|
| Erskine: "Not a perfect soldier, but a good man" | cap-journey-1/yt-wj5sjdL1d5U | 186.15–192.40 | 29.53 |
| The pod opens | captain-america-2011/yt-dmb2k5e-_w4 | 252.9–262.5 | 37.06 |
| Bucky's fall | captain-america-2011/yt-THJ1kTC6UFs | 140.3–157.6 | 100.27 |
| Steve and Peggy on the radio | captain-america-2011/yt-G-8KdXFCpOw | 108.0–128.3 | 120.69 (mid-sentence pause) |
| Nick Fury, Times Square | captain-america-2011/yt-gZa82Xz1nys | 142.1–154.5 | 137.00 |

Subtitles were transcribed with English Whisper and timed from the clip's speech energy. The music fades out under each scene (engine `clipAt`/`clipLen`).

## Footage
All from official clips and trailers already downloaded for the Short (`media-src/doomsday/captain-america-2011`, `cap-journey-1`); The Avengers (2012) trailer for the last line. Posters: `public/doomsday/intro/list-03.jpg`, `list-04.jpg`.
The 4K clip `yt-1iDIXDgXyXY` carries a "Now streaming on Disney+" line in its top bar, so its clips use a fixed crop.

## Music
"The Endurance" by Scott Buckley, released under CC BY 4.0 (www.scottbuckley.com.au).
Credit line for the description: `Music: "The Endurance" by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au`

The film's own audio plays in the five scenes, so a Content ID claim is possible.
