# Movies & Series Suggestions: 1917 (`ms-1917`), animated suggestion

## Rebuild
1. Trailer (official trailer, 1080p, 2.39:1) → `media-src/movies/1917/trailer1.mp4`. YouTube refused downloads with a bot check on 2026-12-24 and dailymotion.com did not connect; the copy used is the Internet Archive item `y-2mate.com-1917-official-trailer-hd-1080p`.
2. Clips: `python3 -I scripts/movies/1917-clips.py` → `public/movies/1917/*.mp4` (9:16 window of the 800-px picture, 0.1 s trimmed at head and tail).
3. Voice: `python3 -I scripts/voice/process_voice.py ms-1917 recordings/ms-1917.mp3 --enhance --df`
4. Story + sync (run the pair twice):
   `python3 -I scripts/movies/1917-story.py` then
   `python3 -I scripts/voice/sync_voice.py ms-1917 --lead=0.2 --tail=0.2 --cuts=3.7,6.525,8.562,15.425,18.032,21.87,26.628,30.065,34.39,38.515,46.013,49.722,52.273,57.1`
5. Music: `python3 -I scripts/movies/make-bgm.py ms-1917 music/movies/km-Prelude_and_Action.mp3 17.5 -18` (the track's big lift lands near the title reveal).
6. YouTube voice ("follow" at 58.775–59.085 of the polished take → "subscribe"): `python3 -I scripts/movies/youtube-voice.py ms-1917 recordings/ms-1917.mp3 58.775 59.085` (after every sync).
7. `npm run platforms -- ms-1917`

Scene: `msMix` in `src/story/scenes/moviesAnim.tsx` (clips + timed `fx`: words, chips, stamp, card, route, type, rec, bubbles; drawn panels map, stakes, strips, awards). Event times in `1917-story.py` are take times, converted per shot by `T()`; word positions inside a line are estimates (about ±0.3 s).

## Facts used
- 1,600 men are in the attack the message must stop.
- Oscars (92nd Academy Awards, 2020): Cinematography, Visual Effects, Sound Mixing.

## Credits
- Music: "Prelude and Action" by Kevin MacLeod (incompetech.com), CC BY 4.0. **Credit in the description.**
- Footage: official trailer (Universal Pictures / DreamWorks), used for review and commentary.
- Poster: TMDB `iZf0KyrE25z1sage4SYFLCCrMi9`.
