# dd-captain-america-2011: Recap ep 03 (Captain America: The First Avenger): audio clean

- Raw take: `Doomsday/Cap 1/first avenger.m4a`, copied to `recordings/dd-captain-america-2011-raw.m4a` (167.4 s).
- Script: `docs/script-dd-captain-america-2011.txt` (26 lines; the two CTA lines each end with their own "Thank you").
- Clean command (common flags):
  `tools/tts-venv/bin/python -I scripts/voice/clean_take.py dd-captain-america-2011 recordings/dd-captain-america-2011-raw.m4a --script=docs/script-dd-captain-america-2011.txt --tight --render --preview --keep=2.3-2.8`
  - Common drop list: `--drop=144.2-145.9`
  - YouTube: add `162.0-166.7` (removes the Follow line and its thank-you)
  - Instagram: add `156.3-161.0` (removes the Subscribe line and its thank-you)
- Manual calls:
  - `--keep=2.3-2.8`: "പതിനാറ്" (the "16" of "15 അല്ല, 16"). Auto-labelled as a retake.
  - `--drop` 144.3 s: aborted "ഇതായിരുന്നു Dooms…", redone at 146.9 s.
- Auto-removed: 11 retakes (lines 2, 6, 8, 13 ×3, 16, 17), 1 noise blip.
- Cleaned raw takes: `recordings/dd-captain-america-2011-{youtube,instagram}-full.wav`.
- Polish: `process_voice.py dd-captain-america-2011-{yt,ig} … --enhance --df`, giving `public/audio/narration-dd-captain-america-2011-{yt,ig}.wav`.
- Delivery: `out/dd-captain-america-2011-{youtube,instagram}-voice.{wav,m4a}`.
  - 125.6 / 125.5 s
  - 0.5 s lead, speech starts at 0.73 s
  - stereo 48 k
  - −12.7 LUFS, −1.5 dBTP
  - same chain as dd-mcn
- QA:
  - joins at −71…−120 dB
  - earshot timeline: no clipping, no clicks, gaps 0.3–0.7 s
