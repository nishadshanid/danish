# dd-ending-explained — sources and rebuild

## Rebuild
1. Take: `recordings/dd-ending-explained-raw.m4a` (= ~/Downloads/Ending and Post Credit Final.m4a, 220.4 s, one clean read).
2. Clean: `tools/tts-venv/bin/python -I scripts/voice/clean_take.py dd-ending-explained recordings/dd-ending-explained-raw.m4a --script=docs/script-dd-ending-explained.txt --keep=0-121.0,123.5-220.5 --drop=121.1-123.4 --render --preview --no-verify`
   (Whisper's line matching drifts on Manglish, so every chunk is force-kept; the only cut is the repeat "So ithu Tony Stark-inte vere oru variant aanu", raw 121.09–123.78, join at −76 dB.)
3. Polish: `python3 -I scripts/voice/process_voice.py dd-ending-explained recordings/dd-ending-explained-edited.wav --enhance --df --no-trim` → 217.3 s.
4. Story + music: `python3 -I scripts/doomsday/build-dd-ending-explained.py`.
5. Render: `npx remotion render src/index.ts Story out/dd-ending-explained-youtube.mp4 --props=out/props/dd-ending-explained-youtube.json --concurrency=3 --timeout=180000`, then master −14 LUFS / −1.5 dBTP (`scripts/voice/master.mjs`).

## Picture
- Scenes: `exBoard` (src/story/scenes/doomsdayEnding.tsx) = all rvBoard modes + warn, chapters, tribute, worlds, domains, cover, nomad, arena, pod, sameface, stampede, comics3, pieces, poll.
- Clips: official trailer cuts already in public/doomsday/{review-long, ult, before}.
- Comic covers (public/doomsday/ending/comics, from English Wikipedia file pages, low resolution, shown for reference):
  - Secret_Wars.jpg — Secret Wars (2015) #1
  - CaptainAmericaV1-180.jpg — Captain America #180 (1974, Nomad)
  - Ka-Zar_by_Jack_Kirby.jpg — X-Men #10 (Ka-Zar / Savage Land)
  - Devildino.jpg — Devil Dinosaur #1 (1978, Jack Kirby)
  - Greenland has no cover: drawn card + Red Hulk clips.
- Cut-outs: public/thumbs/cut/hq-profx.png, hq-steve.png, cd-doom.png.

## Music
Scott Buckley, CC BY 4.0: The Summoning (0 → "The Ending" card), March of Midnight (→ outro), Emergent from 0:20 (outro + end card). Bed at 0.45 under the Professor X tribute.
