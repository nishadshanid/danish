# dd-mcn: Character Journey ep 04 (Mystique · Cyclops · Nightcrawler)

## Voice
- **Raw take:** `Doomsday/MCN/Mystique Cyclops Nightcrawler (1).m4a`, copied to `recordings/dd-mcn-raw.m4a` (229.6 s).
- **Script:** `docs/script-dd-mcn.txt`.
- **Clean command** (common flags):
  `tools/tts-venv/bin/python -I scripts/voice/clean_take.py dd-mcn recordings/dd-mcn-raw.m4a --script=docs/script-dd-mcn.txt --split=21.45,142.71,192.135,219.39 --tight --render --preview`
  - Common drop list: `--drop=6.9-10.4,21.6-24.3,25.1-26.6,38.89-39.34,121.92-122.33,142.8-144.6,192.3-194.8,195.99-196.27,222.95-224.1`
  - YouTube: add `225.1-226.9` to the drop list (removes the follow line), plus `--keep=227.22-228.04` ("Thank you")
  - Instagram: add `219.5-220.7` to the drop list (removes the subscribe line)
- **Notes on the take:**
  - Only one "Thank you" was recorded (227.2 s, after the follow line), so both versions use it. The aborted "athuvare ch…" at 222.9 s was dropped.
  - Rev 1 dropped the 25.1 s "മറ്റൊരാൾ തന്റെ" false start, which a forced drop had flipped to keep.
  - The three "അറ്റായി പറ്റായി" chunks are Whisper hallucinations on breath or noise, so they were dropped.
- **Cleaned raw takes:** `recordings/dd-mcn-{youtube,instagram}-full.wav` (155.1 / 155.4 s).
- **Polish:** `python3 -I scripts/voice/process_voice.py dd-mcn-{yt,ig} recordings/dd-mcn-{youtube,instagram}-full.wav --enhance --df`, giving `public/audio/narration-dd-mcn-{yt,ig}.wav`. The polished files start 0.62 s earlier than the edited take, because the lead silence is trimmed.
- **Standalone audio delivery:** `out/dd-mcn-{youtube,instagram}-voice.{wav,m4a}`.
  - 0.5 s lead
  - stereo 48 k
  - −12.6 LUFS, −1.5 dBTP
  - ffmpeg chain: `adelay=500,pan=stereo,loudnorm I=-12 TP=-1.5,alimiter level=0`
- **Line map:** `scripts/doomsday/cuts-dd-mcn-youtube.json`.
  - Raw chunk starts were found in the edited take by sample cross-correlation (`out/dd-mcn-work/map.py`, correlation 1.000), then shifted −0.62 s.
  - `w:` word times come from energy dips (the three names, "ഒരാൾ", Cyclops beats, "Comment", "Thank you").
  - The tiny lines "നമുക്ക് നോക്കാം" and "നമുക്ക് കണ്ടു തന്നെ അറിയാം" are merged into the shot before them.

## Clips
- **Spec:** `scripts/doomsday/clips-mcn.json` → `public/doomsday/mcn/`. All clips were checked with full 2 fps strips.
- **Sources:** short excerpts from official trailers and studio/clip-channel uploads, in `media-src/doomsday/mcn/`:

  | file | source |
  |---|---|
  | yt-Jer8XjMrUB4 | X-Men: Apocalypse Final Trailer (20th Century Studios) |
  | yt-PfBVIHgQbYk | X-Men: Apocalypse Official Trailer (20th Century Studios), downloaded but not used |
  | yt-KcvfyztYp4w | X-Men: The Last Stand, Cyclops's lake scene (TopMovieClips) |
  | yt-ijWWFq8iuUk | Days of Future Past, Mystique in Paris (Moctale Clips; logo cropped) |
  | yt-X1aFkAkFASk | Avengers: Doomsday Special Look (Marvel Entertainment): Cyclops |
  | yt-irVNGjRFZGk | Avengers: Doomsday official trailer (Mystique), symlink to `magneto-profx/` |
  | yt-kH1XlwHQv9o | "The X-Men Will Return" (Marvel): Cyclops blast, symlink |
  | yt-00GutDs0eYI, yt-StnmzjqMKRo | X2 Nightcrawler (church, Oval Office), symlinks to `x2-2003/` |

- **Reused clips:**
  - `xmen-2000-long/`: mystique, cyclops-shot, team, magneto
  - `x2-2003-long/`: nc-rafters, nc-dagger, team-pose
- **Not usable:** `x2-2003-long/cyclops-grief` cuts to Iceman after 1.8 s, and `nc-tattoo` cuts to Storm.
- **Heads:** `xmen-2000/heads/{mystique,cyclops,xavier}`, `x2-2003/heads/nightcrawler`.

## Music
"The Summoning" by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0. It starts at 38 s: the dark stretch sits under Cyclops's loss, and the triumphant section (2:46) under the finale. Dips under "losing Jean" and the end card.

## Build
`python3 -I scripts/doomsday/build-dd-mcn.py youtube`, then `node scripts/render-platforms.mjs dd-mcn youtube`.

Instagram needs `cuts-dd-mcn-instagram.json`: the same as YouTube up to g1 (147.32), with g2 = the follow line and its own "thank you" time.
