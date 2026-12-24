# dd-x2-2003-long — sources and rebuild notes

Doomsday Countdown, recap episode 02 long version: X2: X-Men United (2003), landscape 1920×1080, 84 shots, 312.7 s, YouTube only.

- Recording: `recordings/dd-x2-2003-long.m4a` (copy of `Doomsday/X2/X2 Long.m4a`, 311.5 s, one clean take, no retakes; Whisper-checked line by line).
- Voice: `python3 -I scripts/voice/process_voice.py dd-x2-2003-long recordings/dd-x2-2003-long.m4a --enhance --df` → `public/audio/narration-dd-x2-2003-long.wav`. Laid in exactly as recorded (no cuts, no stretch).
- Line starts: `scripts/doomsday/cuts-dd-x2-2003-long.json` (75 lines; every start in a quiet dip; `w:x2` = 27.2 s, the spoken "X2" for the title slam). The take has one extra line not in the script: "ini nammal detail-ilekku nokkiyal" (29.0 s) → shot h4.
- Build: `python3 -I scripts/doomsday/build-dd-x2-2003-long.py` → story + music bed. A shot key `k@0.4` starts 40 % into line k (picture-only cut).
- Render: `node scripts/render-platforms.mjs dd-x2-2003-long youtube` → `out/dd-x2-2003-long-youtube.mp4`, copied to `out/dd-x2-2003-long.mp4`.
- Clips: `scripts/doomsday/clips-x2-2003-long.json` (91 clips, 720p) → `public/doomsday/x2-2003-long/`, sources in `media-src/doomsday/x2-2003/`. New for the long version: 00GutDs0eYI (church), xltXlqXDKQY (Bobby comes out), wwYSs75xnLA (Pyro vs police), EyDxRRpuWYs (Jason / Mutant 143), u48-_9XGIEc (Weapon X lab), uri7H6nnGUM (museum; Bandicam strip cropped), mbRy1y5600c (X-Jet chase), 0026hGRtVBc (Storm vs Jason), CJNA1HBx7BA (Cerebro), BCD3WpwIgLA (plastic prison), wXWoyVboDpI (dam / Jean; watermark cropped), o9v4LgjFfYA (mansion attack), NsJOVhUaVUA, TpQH941nw3Y. Reused: `xmen-2000-long/rogue`, `rogue-touch`.
- Clip names that don't match their picture: `jason-cerebro` is Storm with white eyes (used in the final battle), `cyclops-grief` is unused.
- Chapters: 8 (the Chrome strip now takes `chapterTotal`; rwChapter takes `total`).
- Music: Juggernaut (drum entry at 32.4 s on the X2 slam) → "The Endurance" from chapter 1 → Juggernaut finale (from 188 s) under the ending; dips after "he still can't remember" and from "Jean can't get out".
  Credits: Music: "Juggernaut" and "The Endurance" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
- Next-film teaser at the end shows Captain America: The First Avenger (no. 3 on the watch list); the script only says "adutha movie".
