# dd-kang-dynasty: what happened to Kang and Avengers: The Kang Dynasty? (DOOMSDAY COUNTDOWN, day 14)

## Rebuild
1. `python3 -I scripts/doomsday/edit-dd-kang-dynasty.py`: raw take → `recordings/dd-kang-dynasty-{instagram,youtube}.wav`.
2. `python3 -I scripts/voice/process_voice.py dd-kang-dynasty-{ig,yt} recordings/dd-kang-dynasty-{instagram,youtube}.wav --enhance --df --no-trim`
3. `python3 -I scripts/doomsday/build-dd-kang-dynasty.py [instagram|youtube]`
4. `npx remotion render src/index.ts Story out/dd-kang-dynasty-<platform>.mp4 --props=out/props/dd-kang-dynasty-<platform>.json --concurrency=2 --timeout=180000`, then `master()` (−14 LUFS / −1.5 dBTP).

## Voice
- **Take:** `Doomsday/Kang/Kang_Dynasty.mp3` (copy: `recordings/dd-kang-dynasty-raw.mp3`), 87.5 s, one clean read, no retakes.
- **Instagram:** the take as recorded (14 clicks muted, room tone lowered in pauses).
- **YouTube:** only "follow" (85.384–85.594) replaced by "subscribe" from `recordings/dd-incursion-subscribe.m4a` (0.804–1.161 s), level-matched, 6 ms fades. Checked with Malayalam Whisper.
  - The word boundaries are tight ("channel follow cheyyaan" is read fast); the first attempt hit "channel" instead.
- No pause cuts, no time-stretch. Raw cue times are in the builder (`say(key, raw, …)`).

## Picture
- **Kang:** Ant-Man and the Wasp: Quantumania "New Trailer" `5WfTEZJnv_8` ("qn") and "Official Trailer" `ZlNFpri-Y40` ("qo"), Marvel Entertainment, 1080p, as widescreen frames. Shot ranges are named constants in the builder.
- **Thanos:** Avengers: Infinity War official trailer `6ZfuNTqbHE8` ("iw").
- **Doom:** official 4K Doomsday trailer `Wb8Tq_HD4E8`, full screen.
- Sources are in `media-src/doomsday/kang/` (yt-dlp 2026.10.26 from `tools/ytdlp`, `--js-runtimes node`, format 616; `--remux-video` and `--downloader ffmpeg` both gave broken files).
- **Drawn:** `KangBoard` (`src/story/scenes/doomsdayKang.tsx`, ddFull prop `kang`): mode `plates` (title plates that swap text, crack, break, take a stamp; a marker pill that slides between plates) and mode `count` (box office number). `BndBoard` cards gained a `sub` line.
- **Cards:** He Who Remains portrait from `media-src/doomsday/portraits/mcu/`; Kang and the "Council" image are frames from the Quantumania trailer (the Council image is a three-band composite, not the real post-credit shot).
- **The court case:** text plates only, no photos.
- **Deep hit:** one, on the Doom reveal.

## Facts
- Majors: found guilty of one count of misdemeanor assault and one harassment violation on 18 Dec 2023; Marvel dropped him that day (CNN, NBC, THR).
- Quantumania: about $476M worldwide (from memory; not re-confirmed in the search).
- Cretton leaving and the "Avengers 5" working title: from memory (Nov 2023 reports); the search only confirmed the working title.
- Feige (2025): Marvel started moving away from Kang around Quantumania, before the Majors case, because Kang "wasn't big enough" (GamesRadar, AV Club, Popverse). The take says "after Quantumania".
- Doom planned for Secret Wars: the take's version. Feige's own account (Empire, via SlashFilm) is that Doom was to be set up midway through The Kang Dynasty. On screen it is labelled "REPORTED PLAN".
- "2025-il announce cheytha": the films were announced in 2022 for 2025; the plate reads "PLANNED FOR 2025".

## Music
- **Instagram:** Alan Silvestri, "The Avengers" theme, placed so its last chord lands on the end card. Copyrighted, so expect a claim.
- **YouTube:** Scott Buckley "March of Midnight" from 0:52.
  - Credit: *Music: "March of Midnight" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
