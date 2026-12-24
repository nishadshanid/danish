# dd-jean-grey: Character Journey before Doomsday, episode 02: Jean Grey (Short)

## Voice
- **Recording.** `recordings/dd-jean-grey-raw.m4a` (copy of `Doomsday/Jean Grey/Jean Grey Uncut.m4a`, 3:37, one take with retakes and both end lines).
- **Clean.** `tools/tts-venv/bin/python -I scripts/voice/clean_take.py dd-jean-grey recordings/dd-jean-grey-raw.m4a --script=docs/script-dd-jean-grey.txt --split=8.17,43.05 --render --tight`, plus per-platform drops:
  - Instagram: `--drop=7.2-8.1,48.5-49.9,143.5-144.3,212.5-217 --keep=211.0-211.6`
  - YouTube: `--drop=7.2-8.1,48.5-49.9,143.5-144.3,202.6-212.3 --keep=215.4-216.2`

  Output → `recordings/dd-jean-grey-{instagram,youtube}-full.wav` (about 147 s). Script lines 42–44 were not recorded, which is fine (user).
- **Polish.** `python3 -I scripts/voice/process_voice.py dd-jean-grey-{ig,yt} recordings/dd-jean-grey-{instagram,youtube}-full.wav --enhance --df`.
- **Line map.** `scripts/doomsday/cuts-dd-jean-grey-youtube.json`: `clean_take.py` analysis on the polished voice, with Malayalam Whisper on every chunk. `w:` word times come from measured quiet dips (roll call, "which Jean", DOFP).

## Build / render
- `python3 -I scripts/doomsday/build-dd-jean-grey.py youtube` → story, plus the music bed `public/audio/bgm-dd-jean-grey.wav`.
- `node scripts/render-platforms.mjs dd-jean-grey youtube`.

## Media
- **Clips.** `scripts/doomsday/clips-jean-grey.json` → `public/doomsday/jean-grey/`, cut from official/licensed YouTube uploads in `media-src/doomsday/jean-grey/`:

  | Film | Source | Upload ID |
  |---|---|---|
  | X-Men: Apocalypse | Phoenix scene | osGFO_PxRr0 |
  | Dark Phoenix | final trailer | azvR__GRQic |
  | Dark Phoenix | "A Phoenix Will Rise" | LaGM8SJRc5k |
  | Dark Phoenix | death/rebirth | ClDQQqVhXcw |
  | The Last Stand | Alcatraz / Phoenix | BMqchrj56oU |
  | X2 | ending lake | KfLBmrza8ew |
  | Spider-Man: Brand New Day | "The World Is Grey", Sony | lS6TdzVVusY |
  | Spider-Man: Brand New Day | Sadie's reveal card, Sony | W8VsQ8zM-60 |
  | Spider-Man: Brand New Day | Peter saves Jean, Movieclips (watermark cropped) | QEYC-OySs4s |

  Reused clips: X-Men 2000 (`jean`, `cerebro`, `team`), X2 (`jean-lift/walk/end`), Wolverine ep (`phoenix`, `jean-death`, `reunion`, `wake1973`, `logan-grief`).
- **Heads.** `scripts/doomsday/heads-jean-grey.json`: Sophie (Apocalypse close-up), Sadie (BND teaser), Phoenix Famke (Last Stand). Famke / Xavier / Cyclops / Logan / Doom / Spider-Man heads are reused.
- **Posters.** TMDB stills in `public/doomsday/src/` (Doomsday p0 is the user's earlier pick, not confirmed official).

## Sound
- **Music.** "March of Midnight" starts 0.97 s in, so its first big entry (18.2 s) lands on "JEAN GREY!". It dips under X2's sacrifice (0.4), is near-silent on "the story didn't end there" (0.12), dips under the Last Stand death (0.22) and on "wait and see" (0.55), and peaks naturally on the Doomsday section and the finale.
- **SFX.** The Jean kit is in `public/audio/sfx/doomsday/jean/` (DSFX keys in `src/series/doomsday/tokens.ts`):
  - rendered from the earshot bank: psy-hum/shine, tk-lift, flame(-b), crack, glitch-b, rumble, rev-dark/ring, page, flip, bloom(-rev), riser-t/s/b, fall, deep-1/2/3
  - made in code: `heartbeat`, `fire`

  Deep hits: three, all different, once each: JEAN GREY! (deep-1), PHOENIX! (deep-2), DOCTOR DOOM (deep-3).

## Credits
Music: "March of Midnight" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
