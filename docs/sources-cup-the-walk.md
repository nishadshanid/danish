# My Cup of Cinema E01: The Walk (`cup-the-walk`)

## Rebuild
1. Voice take = `recordings/cup-the-walk.m4a` with the later line "Welcome to My Cup of Cinema, appo" (`recordings/cup-the-walk-welcome.m4a`, level-matched −6.2 dB) spliced in at 24.727 s → `recordings/cup-the-walk-joined.wav`.
2. `python3 -I scripts/voice/process_voice.py cup-the-walk recordings/cup-the-walk-joined.wav --enhance --df`
3. `python3 -I scripts/voice/sync_voice.py cup-the-walk --lead=0.2 --tail=0.2 --cuts=7.218,9.387,14.098,20.423,24.138,27.707,35.977,39.477,43.833,48.987,52.657,57.297`
4. YouTube voice (follow → subscribe sentence): `python3 -I scripts/voice/process_voice.py cup-the-walk-sub recordings/cup-subscribe-line.wav --enhance --df`, then `python3 -I scripts/cinema/cup-youtube-voice.py cup-the-walk 60.15 63.30 0.2` (re-run after every sync).
5. Music: `python3 -I scripts/make-bgm-cup.py cup-the-walk ig music/cinema/the-walk/silvestri-the-walk.m4a 219` and `… yt music/doomsday/sb_emergent.mp3 119`.
6. `npm run platforms -- cup-the-walk youtube` (Instagram after approval).

## Credits
- Trailer: "THE WALK – Official Trailer" (Sony Pictures Entertainment, YouTube `GR1EmTKAWIw`), source in `media-src/cinema/the-walk/`; vertical cuts in `public/cinema/the-walk/*.mp4` (452×802 window of the 2.39:1 picture, scaled to 1080×1920).
- Poster: official one-sheet (TMDB).
- Philippe Petit, 2009: `PhilippePetitAAFeb09.jpg`, Wikimedia Commons, CC BY 3.0 (credit shown on screen).
- Philippe Petit on the wire, Aug 1974 (Allentown, Pennsylvania — the same month as the Twin Towers walk, not that walk itself): Wikimedia Commons, public domain.
- Twin Towers aerial (March 2001): Wikimedia Commons, public domain.
- Music, YouTube: "Emergent" by Scott Buckley, CC-BY 4.0 (www.scottbuckley.com.au) — **credit in the description**.
- Music, Instagram: "The Walk" by Alan Silvestri (film score).
