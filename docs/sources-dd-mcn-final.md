# dd-mcn-final: 3 key X-Men (Cyclops · Mystique · Nightcrawler), Short, day 10 (2026-12-07)

Separate from the 157 s character journey `dd-mcn` (21 Nov). 17 shots, 62.5 s.

## Rebuild
```
python3 -I scripts/doomsday/edit-dd-mcn-final.py
python3 -I scripts/voice/process_voice.py dd-mcn-final-ig recordings/dd-mcn-final-instagram.wav --enhance --df --no-trim
python3 -I scripts/voice/process_voice.py dd-mcn-final-yt recordings/dd-mcn-final-youtube.wav --enhance --df --no-trim
python3 -I scripts/doomsday/build-dd-mcn-final.py [instagram|youtube]
npx remotion render src/index.ts Story out/dd-mcn-final-<platform>.mp4 --props=out/props/dd-mcn-final-<platform>.json --concurrency=2 --timeout=180000
```
Then master to −12 LUFS / −1 dBTP (`master(file, {lufs: -12, tp: -1})`). The builder rewrites the story JSON and the
shared reels, so build and render one platform at a time.

## Voice
- Take: `Doomsday/MCN Final/MCN_FINAL.mp3` → `recordings/dd-mcn-final-raw.mp3` (60.5 s, one clean read, Instagram wording).
- No pause cuts, no stretch. 16 clicks at pause edges muted, pause room tone −16 dB, then `--enhance --df`.
- YouTube: "follow" (raw 57.410–57.673) replaced by "subscribe" from `recordings/dd-incursion-subscribe.m4a`
  (0.804–1.161 s). Whisper reads the seam as "…subscribe cheyyoo Danish…". YouTube take is 0.09 s longer.
- Line starts (raw s), each at a pause, confirmed by Whisper per chunk:
  0.17 · 4.57 · 8.79 · 12.08 · 14.85 · 18.09 · 20.05 · 23.06 · 26.18 · 31.45 · 33.39 · 36.32 · 39.69 · 43.20 · 46.12 · 55.61 · 58.10
- Word cues: Cyclops 5.18, Mystique 18.92, Nightcrawler 32.0 (estimate, the name runs on from the word before),
  Professor X 49.05, Magneto 49.95, Jean Grey 50.61, Wolverine 51.56.

## Picture
| key | source |
|---|---|
| dt | Avengers: Doomsday final trailer, 4K (`trailer-top5/yt-Wb8Tq_HD4E8-4k`): Cyclops 141.0–143.0 (face at x 0.53–0.55), 161.09–162.44; Mystique 145.6–146.95; battlefield 143.65–145.55; Doom for the follow line |
| ov | X2, Nightcrawler in the White House (Movieclips, `mcn/yt-StnmzjqMKRo`), bars and watermark cropped |
| df | Days of Future Past, Mystique in Paris (`mcn/yt-ijWWFq8iuUk`, 30 fps); crop starts at x 130 to drop the channel logo |
| ls | The Last Stand, lake scene (`mcn/yt-KcvfyztYp4w`) |
| ap | X-Men: Apocalypse final trailer (`mcn/yt-Jer8XjMrUB4`) |
| sl | Avengers: Doomsday Special Look (`mcn/yt-X1aFkAkFASk`): Cyclops 66.88–67.98 |
| fc | X-Men: First Class trailer 2 (`magneto-profx/yt-UrbHykKUfTM`) |

"Already covered" cards reuse stills: `xmen-2000-long/team.jpg`, `magneto-profx/fc-helmet.jpg`, `jean-grey/ls-face.jpg`, `wolverine/hero.jpg`.

## Music
- Instagram: John Ottman, "Suite from X2" (the X-Men theme), from 18 s. Copyrighted; may draw a claim. Source in `music/doomsday/xmen/src.txt`.
- YouTube: "Juggernaut" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0), its finale, ending on the end card.
  Credit line for the description: `Music: "Juggernaut" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)`

## Notes
- The script says these characters were not seen in the Doomsday trailer; Cyclops and Mystique are in it, and their
  trailer shots are used. The on-screen caption says "3 key X-Men characters of Avengers: Doomsday".
