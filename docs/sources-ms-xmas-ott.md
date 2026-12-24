# Movies & Series Suggestions: Christmas OTT Releases (`ms-xmas-ott`)

## Rebuild
1. Story: `python3 -I scripts/movies/xmas-ott-story.py` writes `src/data/stories/ms-xmas-ott.json` (cards, in-card times).
2. Voice: `python3 -I scripts/voice/process_voice.py ms-xmas-ott recordings/ms-xmas-ott.mp3 --enhance --df`
3. Sync: `python3 -I scripts/voice/sync_voice.py ms-xmas-ott --lead=0.2 --tail=0.2 --cuts=3.608,13.412,21.723,33.277,39.742,45.223,54.612,65.177,70.138,76.228,86.258,92.228,103.558,106.388`
4. Music: `python3 -I scripts/movies/make-bgm.py ms-xmas-ott music/movies/km-Jingle_Bells_3.mp3`
5. YouTube voice ("follow" at 108.29–108.67 of the polished take → "subscribe"): `python3 -I scripts/movies/youtube-voice.py ms-xmas-ott recordings/ms-xmas-ott.mp3 108.29 108.67`
6. `npm run platforms -- ms-xmas-ott youtube` (Instagram after approval).

In-card times (title, cast, platform, date) were placed from a Malayalam Whisper pass over pause-split chunks, so they are accurate to about ±0.3 s.

## Credits
- Music: "Jingle Bells 3" by Kevin MacLeod (incompetech.com), CC BY 4.0. **Credit in the description.**
- Posters: official key art via TMDB / IMDb / the title's own site (Merikutty Joseph Case). Alternates in `public/movies/xmas-ott/alt/`.
  - Vrushakarma: clean TMDB poster without studio credits (may be a fan poster); the certain-official ZEE5 one is `alt/vrushakarma-zee5.jpg`.
- Platform logos: Wikimedia Commons / Google Play. `manoramamax.png` and `jiohotstar.png` have their dark wordmark recoloured white for the dark background (originals kept beside them).
