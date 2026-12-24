# Movies & Series Suggestions: One-night movies, AK vs AK + Maanagaram (`ms-one-night`)

## Rebuild
1. Trailers (video only, 1080p) into `media-src/movies/one-night/`: `env PYTHONPATH=tools/ytdlp python3 tools/ytdlp/bin/yt-dlp --js-runtimes node --force-ipv4 -f 137 …` (without `--force-ipv4` yt-dlp hangs on this machine; the system yt-dlp is too old).
   - AK vs AK official trailer, Netflix India: YouTube `lXZPMb51IQU`
   - Maanagaram official trailer: YouTube `R7MR12XOMGQ`
2. Clips: `python3 -I scripts/movies/one-night-clips.py` (9:16 crop per clip, trimmed to stretches without a cut) → `public/movies/one-night/*.mp4`.
3. Voice: `python3 -I scripts/voice/process_voice.py ms-one-night recordings/ms-one-night.mp3 --enhance --df`
4. Story + sync (run the pair twice; the second pass spreads the clips over the fitted shot lengths):
   `python3 -I scripts/movies/one-night-story.py` then
   `python3 -I scripts/voice/sync_voice.py ms-one-night --lead=0.2 --tail=0.2 --cuts=5.858,8.307,13.562,21.133,29.203,41.848,51.802,60.208,71.377,79.008,88.127,97.858`
5. Music: `python3 -I scripts/movies/make-bgm.py ms-one-night music/movies/km-Hitman.mp3 0 -18`
6. YouTube voice ("follow" at 102.37–102.69 of the polished take → "subscribe"): `python3 -I scripts/movies/youtube-voice.py ms-one-night recordings/ms-one-night.mp3 102.37 102.69` (after every sync).
7. `npm run platforms -- ms-one-night`

The take has few real pauses, so shots break only at the 12 true pauses; picture changes inside a shot are timed from a Malayalam Whisper pass (about ±0.3 s).

## Credits
- Music: "Hitman" by Kevin MacLeod (incompetech.com), CC BY 4.0. **Credit in the description.**
- Footage: official trailers (Netflix India; Potential Studios), used for review and commentary.
- Posters: TMDB (AK vs AK `4ULEEvH0hDYnbWN3nClrb88sYCF`, Maanagaram `vZjFz8O1xy8TSe6EGNsLtUzA1DZ`).
