# Sources: bigg-boss

## Music (all CC BY 4.0, Kevin MacLeod, incompetech.com)
- "Funkorama": opening, what the show is
- "Scheming Weasel (faster version)": the week (nominations, tasks, jail)
- "Rollin at 5": weekend with the host, finale

Originals are in `music/bb/`; `scripts/make-bgm-bigg-boss.py` arranges them to the shot timings.

### Credit line for the description
Music: "Funkorama", "Scheming Weasel (faster version)" and "Rollin at 5" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/

## Photos
Supplied by the user in `public/bb/` (Bigg Boss Malayalam promo stills and episode screenshots; rights belong to Asianet / JioHotstar and the pages they came from). Converted and upscaled copies used by the scenes are in `public/bb/up/` (made with `scripts/upscale-photos.py`, originals untouched).

- The winner photos in the "title" shot are from earlier seasons' finales (the trophy photo is Season 5); no name or season is shown because Season 8 has no winner yet.

## Facts checked (12 Nov 2026)
- Season 8 began 6 Sept 2026, host Mohanlal, on Asianet and JioHotstar; planned for about 105 days.
- Bomb ("Atom Bomb" task, week 9) and ship ("Kappal Yathra", week 7) are Season 8 tasks. No diamond task was found in Season 8 coverage; the photo supplied is used as sent.
- Jail is not fixed to Friday; the day varies. The script says "usually" and shows a "things can change" card.
- The greyed-out faces in the "someone leaves every week" shot are housemates reported as already evicted (Gayathri, Rini, Sreelakshmi, Jaseela, Loletta, Eldho, Rakesh), from Wikipedia's Season 8 page; not checked against Asianet.
- India map outline: Wikimedia "States and UTs of India" SVG (CC BY-SA 4.0), already used in the sanju video.

## Landscape YouTube main video (`bigg-boss-wide`, 1920×1080)
- Same content, photos, music and credit line as above. Scenes: `src/story/scenes/biggboss-wide.tsx` (landscape layouts with the same props as the portrait scenes). Story: `src/data/stories/bigg-boss-wide.json` (`"format": "landscape"`).
- Voice: `public/audio/narration-bigg-boss-wide.wav` is the polished main take cut at 153.565 s (before the follow line). The end card is voiced by `recordings/bigg-boss-wide-youtube.m4a` (copy of `recordings/BB/Bb ytb ending.m4a`): "who will win this season, comment; subscribe".
- Rebuild:
  - `python3 -I scripts/voice/process_voice.py bigg-boss-wide-youtube-cta recordings/bigg-boss-wide-youtube.m4a --enhance --df`
  - `python3 -I scripts/voice/sync_voice.py bigg-boss-wide --lead=0.2 --tail=0.25 --cuts=6.912,9.405,14.425,18.133,21.52,26.14,28.093,31.297,32.9,39.195,41.435,45.587,49.413,55.28,58.005,63.88,67.265,70.505,74.22,79.257,84.59,92.692,98.507,104.093,110.55,112.722,114.817,119.457,124.547,127.332,132.463,136.26,140.222,143.727,149.27,151.472 --cta-youtube=public/audio/narration-bigg-boss-wide-youtube-cta.wav`
  - `python3 -I scripts/make-bgm-bigg-boss.py bigg-boss-wide`
  - `npm run platforms -- bigg-boss-wide youtube` → `out/bigg-boss-wide-youtube.mp4`
- End-card beat times (`commentAt`, `chipAt`, `subAt`, `btnAt` on the last shot) were set by hand from the clip; sync does not move them.
- `transitionSec` is 0.2667 (exactly 8 frames). With 0.25 the engine rounds each transition up to 8 frames while the voice timeline assumes 7.5, so the picture runs ahead of the voice by about 0.017 s per shot (0.6 s by the end of the 38-shot Shorts version).
