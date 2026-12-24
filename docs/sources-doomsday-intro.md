# Sources: doomsday-intro (DOOMSDAY COUNTDOWN, Day 30)

## Music (CC BY 4.0 — credit required in the description / caption)
- **"Uprising"** — Scott Buckley (www.scottbuckley.com.au), CC BY 4.0. `music/doomsday/Uprising.mp3` → `public/audio/bgm-doomsday-src.wav`.
  https://www.scottbuckley.com.au/library/wp-content/uploads/2024/07/Uprising.mp3
- Arranged by `scripts/make-bgm-doomsday-intro.py` → `public/audio/bgm-doomsday-intro.wav`: the track's silent break sits under the Endgame shot, its drop (127.0 s) lands on the DOOMSDAY title, 8 s (two bars) are removed at 155 s so the track's own stop falls just after "NOW". Re-run after any timing change.
- Other candidates kept in `music/doomsday/` (all Scott Buckley, CC BY 4.0): Juggernaut, Eyes in the Void, Katabasis I, The Encounter, March of Midnight, Emergent, The Endurance, Balefire, The Summoning.

Credit line:
```
Music: "Uprising" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
```

## Sound effects (earshot bank, rendered to `public/audio/sfx/doomsday/`)
boom = impact/deep · braam = impact/blast · slam = impact/metal · final = impact/classic · drop = sub_drop/long · riser = riser/tension · riser-short = riser/dark · swell = reverse_swell/dark · whoosh-a = whoosh_big/cape · whoosh-b = whoosh_big/deep · whoosh-c = pro_whoosh_big/windy · whoosh-d = swish/soft · shutter = shutter/film · tick-a = click/thock · tick-b = tap/table · tick-c = fit/key/thock · clock-tick / clock-tock = knock/wood at F4 / C4 with a short hall echo added in ffmpeg · glitch = pro_glitch/framelock · click = toggle/rocker · lock = toggle/latch

## Font
- Bebas Neue (SIL OFL 1.1), `public/fonts/BebasNeue-Regular.ttf`.

## Pictures (© Marvel Studios / Disney / 20th Century Studios; used for commentary)
Downloaded from TMDB's public image pages with `scripts/doomsday/fetch-tmdb.py` into `public/doomsday/src/<film>/` (file ids in `public/doomsday/src/index.json`); the picks are copied to `public/doomsday/intro/`:

| File | From |
|---|---|
| endgame, recap, wall-4, poster-endgame | Avengers: Endgame (b2, b3, b0, p0) |
| detail, wall-1, team-avengers, poster-avengers | The Avengers (b5, b0, b2, p0) |
| forgotten | Captain America: The First Avenger (b6) |
| hero, poster-ironman | Iron Man (b3, p0) |
| villain, wall-3, poster-infinitywar | Avengers: Infinity War (b2, b0, p0) |
| turn-a, wall-5, poster-civilwar | Captain America: Civil War (b7, b0, p0) |
| turn-b | Doctor Strange in the Multiverse of Madness (b2) |
| theory-1 | Loki (b4) |
| theory-2, team-xmen | X-Men: Days of Future Past (b6, b1) |
| theory-3, team-f4, poster-f4 | The Fantastic Four: First Steps (b0, b1, p0) |
| team-thunderbolts | Thunderbolts* (b3) |
| wall-2 / wall-6 / wall-7 / wall-8 | Age of Ultron / Guardians of the Galaxy / Black Panther / No Way Home |
| poster-dpw, poster-nwh | Deadpool & Wolverine, Spider-Man: No Way Home |
| journey-1 / journey-2 | Thor (b6) / Thor: Ragnarok (b7) |
| poster-doomsday | TMDB "Avengers: Doomsday" poster p0 (`1zqWkLwC1zLBBBtIWzmkmWeMWnT.jpg`, full size), chosen by the user — **not confirmed as an official poster** |
| journey-3 | TMDB "Avengers: Doomsday" backdrop b3 (Thor) — **not verified as an official still**; TMDB images for an unreleased film can be fan-made. Swap if unsure. |

The film title is now shown by the poster (revision 1). The DOOMSDAY COUNTDOWN series lockup is our own design (`DoomLockup` in the kit: steel italic letters, the second O is a doomsday clock).

## Voice
- The user sent two full takes (`Doomsday/Intro Video/Recordings/`), identical except the follow / subscribe sentence. Both polished with `process_voice.py … --enhance` (ids `doomsday-ig`, `doomsday-yt`), then split by `scripts/voice/oneoff/edit-doomsday-intro.py` into the main take + one clip per platform.
- Rebuild (keeps the approved timing):
```
python3 -I scripts/voice/oneoff/edit-doomsday-intro.py
python3 -I scripts/voice/sync_voice.py doomsday-intro --keep-timing --lead=0.2 --tail=0.25 \
  --cta-instagram=public/audio/narration-doomsday-intro-instagram-cta.wav --cta-youtube=public/audio/narration-doomsday-intro-youtube-cta.wav \
  --cuts=2.12,6.50,11.93,16.48,22.98,26.50,33.70,45.97,50.28,58.84,62.31,64.87 --words=36.156,37.96,39.201,40.592,42.556
python3 -I scripts/make-bgm-doomsday-intro.py
node scripts/render-platforms.mjs doomsday-intro youtube
```
- The montage beat times in `doomsday-intro.timed.json` (`0, 2.48, 4.36, 5.65, 7.06, 8.87`, shot 12.9 s) were set by hand to the natural word timing; the automatic split had merged "heroes" into "forgotten events".

## Facts (checked 2026-11-16)
- Avengers: Doomsday releases 18 Dec 2026 (moved from May 2026 in May 2025); Day 30 = 18 Nov 2026.

## Revision 1 (2026-11-17)
- Removed the "AVENGERS: DOOMSDAY" tag from the opening shot; poster replaces the typed title on shot 4; new series lockup on shot 13 and a clock mark in the top strip.
- Ending: after "NOW" the clock runs 5 more seconds with a tick / tock each second; the dial's hand reaches twelve on the last one. Only `ddStart` changed length (5.47 → 8.1 s; total 80.5 s). `holdSec` 4.35 in `doomsday-intro.json` gives the same length on a fresh sync.

## Revision 2 (2026-11-17)
- **Recap shot = Marvel's official watch list** (15 titles, given by the user; data in `src/series/doomsday/watchlist.ts`): X-Men (2000), X2, Captain America: The First Avenger, The Avengers, Infinity War, Endgame, Loki S1–2, Shang-Chi, Spider-Man: No Way Home, Black Panther: Wakanda Forever, Captain America: Brave New World, Deadpool & Wolverine, Doctor Strange in the Multiverse of Madness, Thunderbolts*, The Fantastic Four: First Steps. Posters `public/doomsday/intro/list-01…15.jpg` = TMDB poster p0 of each title (`public/doomsday/src/{xmen,x2,capfa,avengers,infinitywar,endgame,loki,shangchi,nwh,wakandaforever,bravenewworld,dpw,mom,thunderbolts,f4}/p0.jpg`).
- **On-screen text is English-first** in this series; Malayalam stays as one short line on four shots only (opening, 30-day grid, ready gauge, series title). The spoken voice is unchanged.
- No timing changed in this revision.
