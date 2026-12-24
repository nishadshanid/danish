# dd-xmen-2000 — sources and rebuild notes

Doomsday Countdown, episode 01: X-Men (2000) full movie recap (Short). **Look preview only: no voice yet.**
Shot lengths are estimates from the dummy script; `npm run voice` will refit them when the recording arrives.

## Clips and stills (all from the film X-Men, 2000, 20th Century Fox)

Downloaded with yt-dlp (needs a current yt-dlp plus `--js-runtimes node`; the 2026.06 build gets HTTP 403) into
`media-src/doomsday/xmen-2000/` (kept outside `public/` so renders do not bundle 300 MB of sources).
Cut list with exact times: `scripts/doomsday/clips-xmen-2000.json`. Re-cut with
`python3 -I scripts/doomsday/cut-clips.py scripts/doomsday/clips-xmen-2000.json [name …]` → `public/doomsday/xmen-2000/`.

| YouTube id | What | Used for |
|---|---|---|
| s4Wqw8tqgdM | X-Men (2000) original trailer, HD Retro Trailers | storm, team, liberty |
| qq96fOkxKJU | Teaser + trailer, JoBlo Movie Network | school, summit, machine, Cyclops beam |
| NYPANONsUPo | "Poland 1944" opening scene (640×480, soft) | camp, erik, gate |
| rzyIUMtE574 | Logan meets Rogue, Movie Flik | logan, rogue, rogue-alone, logan-rogue |
| RE8W8JZbOHw | Rogue's first kiss, Filmey Box | rogue-touch |
| wPq-7WQVVdQ | Wolverine meets Professor X, Storm & Cyclops | xavier, cyclops |
| 8_ig0WOt5Fg | Magneto vs. police, Movie Flik | magneto, magneto-power (unused) |
| 65h9fSOkIb0 | Statue of Liberty clips, JoBlo Superheroes | jean, rogue-machine, statue, claws |

Posters (Avengers, Iron Man, Endgame, X-Men) are the TMDB files already in `public/doomsday/intro/`.

Notes: short moments are slowed at most ×1.6 and then hold their last frame; three night scenes are brightened
(`eq` in the cut list). The clips are copyrighted film footage used as short excerpts in a recap; that is the
user's call for the published version.

## Stick figures (revision 1, 2026-11-17)

Stick figures with the characters' faces act out nine shots under the clip (`stick` prop, `src/series/doomsday/stick.tsx`).
Heads: `python3 -I scripts/doomsday/cut-heads.py scripts/doomsday/heads-xmen-2000.json [name …]` → `public/doomsday/xmen-2000/heads/`
(face boxes picked by eye).
Revision 2: the user found screenshot faces unclear, so heads now come from promo portraits saved in
`media-src/doomsday/xmen-2000/heads/`: Logan = TMDB poster sr7vtmLuMAQs2B7ZGFNpPMlzuLK, Xavier = TMDB backdrop
9jmoUKnbUEkq0YpjPhhRZl6Kb1m, Storm = TMDB backdrop fUOSEfOoQQdI7k0Ua8ct0kyimZy (all movie 36657); Jean
(JeanGrey X1 promo.jpg), Rogue (Rogue X1 promo.jpg), Magneto (Magneto 01.jpg, without helmet) from xmenmovies.fandom.com.
Cyclops (visor close-up) and young Erik are still film frames: no better picture found. Figures are 250 px bodies
with 160 px heads. On shot 12 the stick figures replace the two small inset
pictures, on shot 19 they replace the row of four small pictures.

## Series title card

Shot 22 is `ddSeriesCard`: "DC" opens into DOOMSDAY COUNTDOWN. It takes no text props, so it is the same in every episode.
Used at the "Road to Doomsday" line; the words "ROAD TO" are no longer on screen.

## Music

Preview only: "Uprising" by Scott Buckley (CC BY 4.0), cut from 23.8 s so the drop lands on "The X-Men unite":
`tools/ffmpeg/ffmpeg -ss 23.8 -t 130.8 -i public/audio/bgm-doomsday-src.wav -af "afade=t=in:d=1.2,afade=t=out:st=128.6:d=2.2" public/audio/bgm-dd-xmen-2000.wav`
Credit: Music: "Uprising" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0

## Render

`node scripts/render-platforms.mjs dd-xmen-2000 youtube`, then renamed to `out/dd-xmen-2000-preview.mp4`.

## Open points

- Script says the opening is in Germany; the film's caption is "Poland 1944" and the preview shows that.
- All recap layouts are centred on x = 540 (pictures up to 840 wide, text up to 760 wide so it stays left of x 920).
- The shot-23 sign-off (logo + channel name) is my addition; the script has no follow/subscribe line yet.

## Real version with voice (2026-11-17)

- Script: the user's final script (34 shots). Recordings: `recordings/dd-xmen-2000-youtube-full.m4a`, `-instagram-full.m4a` (full takes, almost no pauses).
- Voice: `python3 -I scripts/voice/process_voice.py dd-xmen-2000-yt recordings/dd-xmen-2000-youtube-full.m4a --enhance --df`.
  The voice is laid in exactly as recorded (no cuts, no moves); shots are fitted to it by
  `python3 -I scripts/doomsday/build-dd-xmen-2000.py youtube`, which reads the line starts from
  `scripts/doomsday/cuts-dd-xmen-2000-youtube.json` (each boundary checked with Malayalam Whisper, all at energy dips) and writes
  the story + timed story. Word times inside lines (names, "failed", "subscribe") are in `WT` in that script.
- Instagram: process the Insta take as `dd-xmen-2000-ig`, make `cuts-dd-xmen-2000-instagram.json` the same way, run the builder with `instagram`.
- Layout modes in `rcStage`: clip only (4:3, 840x630), clip + stick stage, stick only (no beat has media). Each beat's clip restarts on its beat.
- New clips: cerebro, xavier-talk (yt _IbfBwZe7nE), storm-power (fe32Iag9RCQ), heal (vuotCQoBsrM), cage (6R99FEsWf4w). Magneto helmet head: frame at 94.4 s of zzblrQ-l9sg.
- Music: `tools/ffmpeg/ffmpeg -ss 27.2 -t 135.6 -i public/audio/bgm-doomsday-src.wav -af "afade=t=in:d=1.2,afade=t=out:st=133.0:d=2.6" public/audio/bgm-dd-xmen-2000.wav` (drop on "X-Men unite").
- Render: `node scripts/render-platforms.mjs dd-xmen-2000 youtube`. The no-voice look test is kept as story `dd-xmen-2000-preview`.

### Instagram version (2026-11-17)

The Insta take is the same recording as the YouTube take up to 131.2 s; only the last sentence differs ("follow" instead of
"subscribe"). "Link in bio" is not spoken, so the Instagram cut shows LINK IN BIO on the YouTube card instead.
`python3 -I scripts/voice/process_voice.py dd-xmen-2000-ig recordings/dd-xmen-2000-instagram-full.m4a --enhance --df`,
`python3 -I scripts/doomsday/build-dd-xmen-2000.py instagram`, `node scripts/render-platforms.mjs dd-xmen-2000 instagram`.
The builder overwrites the story files, so run it with the platform you are about to render (the repo is left on `youtube`).

## Long YouTube video, landscape (2026-11-18)

- Script: the user's long script (intro, 7 chapters, outro). Recording `recordings/dd-xmen-2000-long.m4a` (copy of `Doomsday/X-Man/XMan Long.m4a`, 5 min 27 s).
- Voice: `python3 -I scripts/voice/process_voice.py dd-xmen-2000-long recordings/dd-xmen-2000-long.m4a --enhance --df`. Laid in exactly as recorded.
- Line starts: `scripts/doomsday/cuts-dd-xmen-2000-long.json` (96 lines; every boundary in a quiet dip, the estimated ones checked with Malayalam Whisper; "Magneto" at 66.9 s moved by hand).
- Build: `python3 -I scripts/doomsday/build-dd-xmen-2000-long.py` → `src/data/stories/dd-xmen-2000-long(.timed).json` (92 shots, 1920x1080).
- Scenes: `src/story/scenes/doomsdayWide.tsx` (rwStage with clip / clip + name panel / clip + stick / stick-only layouts, rwRoster, rwVersus, rwChapter, rwSeries, rwList, rwFilm, rwNext, rwEnd). The series strip shows the chapter on the right in landscape (`chapter`, `chapterN` shot props).
- Clips: `scripts/doomsday/clips-xmen-2000-long.json` at 720p → `public/doomsday/xmen-2000-long/`. Extra sources: iYgbWj4nDNA (Senate hearing), O6Hut2-A-8E (Kelly in the machine), TsHw_Lujuro (Kelly dies, Xavier learns the plan), 7UWhj4Mrk3c (Mystique vs Wolverine), QTXRUJ-95pk (crash, Sabretooth), OzNkupc4bIo (Cyclops and Storm rescue), s7YsRUiGNHA (statue: machine, Rogue, Cyclops, Jean), DlaMvv_xJYs (Logan saves Rogue; watermark cropped), cX3PVOWsm5I (X-Jet), m6nJzm8FMdM (chess).
- New heads: Sabretooth (X1 Creed.jpg), Mystique (X1 Mystique.jpg), Toad (Toad promo.jpg), all xmenmovies.fandom.com; Kelly (frame of iYgbWj4nDNA at 15 s).
- Music: "Balefire" by Scott Buckley (CC BY 4.0), unedited from the start, fade at the end; it peaks under chapter 7:
  `tools/ffmpeg/ffmpeg -i music/doomsday/Balefire.mp3 -t 329 -af "afade=t=in:d=1.0,afade=t=out:st=325.5:d=3.5" -ar 48000 public/audio/bgm-dd-xmen-2000-long.wav`
  Credit: Music: "Balefire" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
- Render: `node scripts/render-platforms.mjs dd-xmen-2000-long youtube`, renamed to `out/dd-xmen-2000-long.mp4`.
