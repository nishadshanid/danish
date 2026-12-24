# dd-wolverine — Character Journey before Doomsday, episode 01: Wolverine (Short)

- Recordings: `recordings/dd-wolverine-youtube-full.m4a`, `recordings/dd-wolverine-instagram-full.m4a` (copies of `Doomsday/Wolverine/`).
- Voice: `python3 -I scripts/voice/process_voice.py dd-wolverine-yt recordings/dd-wolverine-youtube-full.m4a --enhance --df`. Laid in exactly as recorded.
- Line starts: `scripts/doomsday/cuts-dd-wolverine-youtube.json` (46 lines; take cut into short pieces at quiet points and transcribed with Malayalam Whisper; "WOLVERINE!" moved by hand to 25.59 s).
- Build: `python3 -I scripts/doomsday/build-dd-wolverine.py youtube` → story + music bed (`public/audio/bgm-dd-wolverine.wav`: "Emergent" from 35 s, dipped under the three losses, full again on "the story doesn't end there").
- Render: `node scripts/render-platforms.mjs dd-wolverine youtube`.
- New fixed title: CHARACTER JOURNEY card (`JourneyTitleCard` in `src/series/doomsday/kit.tsx`, scene `ddJourneyCard`); the strip shows CHARACTER JOURNEY and a film timeline (`series.title`, `series.films`, shot prop `film`).
- Clips: `scripts/doomsday/clips-wolverine.json` from 20 YouTube scene uploads in `media-src/doomsday/wolverine/` (X-Men Origins credits/father/adamantium/ending, X2 mansion, Last Stand Phoenix, The Wolverine train + Silver Samurai, DOFP future/1973/ending, Logan trailer/forest/death/grave, Deadpool & Wolverine mask/trailer/ending). X-Men (2000) clips reused.
- Heads: `scripts/doomsday/heads-wolverine.json` (young James, old Logan, Laura, yellow-suit Wolverine, Deadpool from clips; Spider-Man and Doctor Doom from marvel.fandom.com art). Victor is a plain figure.
- Covers: Uncanny X-Men #145 and Spider-Man Versus Wolverine #1 (marvel.fandom.com) in `public/doomsday/wolverine/covers/`.
- Music credit: Music: "Emergent" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0

## Revision 1 (2026-11-18): lighter sound effects
The deep "slam" hit (and boom/braam/final/drop) is replaced with light accents rendered from the earshot bank
(`slash-a/b`, `hit-a/b`, `sting-a/b`, `spark`, `shimmer`, `breath`, `fall` in `public/audio/sfx/doomsday/`). Picture, timing, voice and music unchanged.

## Instagram version
The Insta take is the same recording as the YouTube take up to 152.5 s ("…YouTube-il kaanaan pattum"); then "so subscribe the
YouTube channel" (from 152.49 s) and "follow Danish of All Trades" (from 154.22 s). Line map `scripts/doomsday/cuts-dd-wolverine-instagram.json`.
`python3 -I scripts/voice/process_voice.py dd-wolverine-ig recordings/dd-wolverine-instagram-full.m4a --enhance --df`,
`python3 -I scripts/doomsday/build-dd-wolverine.py instagram`, `node scripts/render-platforms.mjs dd-wolverine instagram`.
The builder overwrites the story files; the repo is left on `youtube`.

## Long YouTube video, landscape (2026-11-19)

- Recording `recordings/dd-wolverine-long.m4a` (copy of `Doomsday/Wolverine/20261119_105354.m4a`, 5 min 42 s).
- Voice: `python3 -I scripts/voice/process_voice.py dd-wolverine-long recordings/dd-wolverine-long.m4a --enhance --df`. Laid in exactly as recorded.
- Line starts: `scripts/doomsday/cuts-dd-wolverine-long.json` (96 lines; transcribed in pieces with Malayalam Whisper, every boundary in a quiet dip; b2/b3 split at 20.20 s by hand).
- Build: `python3 -I scripts/doomsday/build-dd-wolverine-long.py` (95 shots, 118 clip moments + stick/graphic scenes, 1920x1080).
- New wide scenes in `src/story/scenes/doomsdayWide.tsx`: `rwJourney`, `rwWall`, `rwStats`; grief mode on `rwStage`; chapter cards show the film line.
- Clips: `scripts/doomsday/clips-wolverine-long.json` at 720p → `public/doomsday/wolverine-long/` (Short's clips + 16 more: Stryker's offer, Victor, Kayla, Lady Deathstrike, funeral fight, Yashida, DOFP 1973, Mystique, Kitty, Logan limo, Laura fight, the kids, the Honda Odyssey fight, Cassandra Nova, the Time Ripper, old Xavier). X-Men (2000) clips from `public/doomsday/xmen-2000-long/`.
- Music: "The Encounter" until "the story doesn't end there", crossfaded into "Balefire" from 220 s; dipped under the losses. Built by the builder into `public/audio/bgm-dd-wolverine-long.wav`.
  Credits: Music: "The Encounter" and "Balefire" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
- Effects: light accent set; the deep "boom" only on the adamantium, Jean's death, the forest fight and Doctor Doom's reveal (each layered with another sound).
- Render: `node scripts/render-platforms.mjs dd-wolverine-long youtube`, renamed to `out/dd-wolverine-long.mp4`.
