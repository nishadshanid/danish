# marvel-team: couple game Reel ("Build the strongest team · Marvel edition")

The user and their wife pick paper slips with Marvel characters. The footage is theirs: `recordings/marvel-team/IMG_9127.MOV` (2:36, vertical, HEVC).

## Rebuild
```
python3 -I scripts/marvel-team/build.py --proxy     # cut list + edit.json + dialogue.wav (+ graded cam.mp4 proxy)
python3 -I scripts/marvel-team/mix_bgm.py           # ducked music bed
node scripts/marvel-team/render.mjs [instagram|youtube]
node scripts/marvel-team/stills.mjs <dir> 20.1,58.5  # QA stills at output times
```
- **Audio:** the ORIGINAL take is used, untouched. The user tried a DeepFilter cleanup and said "not that good, go with original".
- **Cut:** every pause longer than 0.6 s is shortened to 0.45 s. Cuts sit at the quietest frame-aligned point, with 10 ms crossfades. There is no time-stretch.
  - Source 7.0–156.2 s → 124.63 s, plus a 4 s end card.
- **Dialogue-only deliverable:** `out/marvel-team-dialogue.wav` / `.m4a` (the cut, no BGM or SFX, original level).

## Picks (from Whisper en + ml; not confirmed by the user)
| Source time | Pick | Confidence |
|---|---|---|
| 28.8 | Wasp | high |
| 34.9 | Lady Sif | low ("ladies…" / "lidi s…") |
| ~50.9 | Black Widow | high |
| 62.1 | She-Hulk | high |
| 71.6 | Black Panther | high |
| 82.5 | Groot (they say "baby Groot" too; the card shows adult Groot) | high |
| ~95.8 | Doctor Strange | medium; the exact word time is estimated |
| 114.3 | Thanos | high |
| 137.5 | Vision (named first in the recap; the pick moment wasn't found) | medium |

- The recap at 137–147 names Vision, Thanos, She-Hulk and Groot, and the board highlights each one.
- "3, 2, 1" at about 149.9 / 150.2 / 150.6 is estimated inside the phrase.
- Team split (who picked what) is unknown, so the video shows one pick board, and the end card asks "Who's the strongest?".
- The Power, Speed, Brain and Strength ratings are our own playful numbers.

## Media
- Character portraits: Marvel Cinematic Universe Wiki (fandom) page images. Originals are in `media-src/marvel-team/*.img`, and 720×960 crops in `public/marvel-team/`.
- Music: "Juggernaut" by Scott Buckley (www.scottbuckley.com.au), released under CC BY 4.0. Used from 85.4 s to 214.0 s, so the track's ending lands on the end card.
  - Credit line for the caption: `Music: "Juggernaut" by Scott Buckley – CC BY 4.0`
- SFX: project bank (`public/audio/sfx`).
