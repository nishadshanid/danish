# ms-1917-making ("How 1917 was shot"): sources and rebuild

## Rebuild
1. Clips: `python3 scripts/movies/1917-making-clips.py` (from `media-src/movies/1917/bts480.mp4`), trailer clips from `scripts/movies/1917-clips.py`.
2. Voice: `python3 -I scripts/voice/process_voice.py ms-1917-making recordings/ms-1917-making.mp3 --enhance --df`
3. Story + sync (run the pair twice):
   `python3 -I scripts/movies/1917-making-story.py`
   `python3 -I scripts/voice/sync_voice.py ms-1917-making --lead=0.2 --tail=0.2 --cuts=6.402,9.897,18.077,20.81,31.658,37.637,48.447,54.62,64.31,68.655,80.435,88.427,95.495,102.078,105.535,112.907,116.472,123.192`
4. YouTube voice (after every sync): `python3 -I scripts/movies/youtube-voice.py ms-1917-making recordings/ms-1917-making.mp3 125.38 125.64`
   ("follow" is said very fast, 125.44–125.62 in the polished take; narrower ranges left a trace of the word.)
5. Music: `python3 -I scripts/movies/make-bgm.py ms-1917-making music/movies/km-Protofunk.mp3 6.0 -17`
6. Render: `npm run platforms -- ms-1917-making youtube` then `instagram`; cover `npm run thumbs -- ms-1917-making`.

## Footage and pictures
- Making-of clips: Universal's official behind-the-scenes featurettes for 1917, from the Internet Archive item `1917-bts` (480p copy). Copyrighted studio material, used as short muted excerpts in frames; may draw a Content ID claim.
- Film clips: official trailer (archive.org `y-2mate.com-1917-official-trailer-hd-1080p`).
- Photos of Sam Mendes and Roger Deakins: `public/cinema/1917/` (Wikimedia Commons, CC; see `docs/sources-chaya-1917.md`).
- Poster: TMDB `iZf0KyrE25z1sage4SYFLCCrMi9` (English).
- Everything else (film strip, set map, crane hand-off, sync bars, trench set, sun and cloud, hidden cut, statues) is drawn in code: `src/story/scenes/moviesNoir.tsx`.

## Music
"Protofunk" by Kevin MacLeod (incompetech.com), CC BY 4.0. Credit line is in the post copy.

## Facts shown on screen
- 3 Oscars from 10 nominations; Roger Deakins won Best Cinematography at the 2020 ceremony (as in the script).
- "They waited for clouds": exteriors were shot under cloud cover so the light matched between takes (from Deakins' own accounts; added by me, not in the script).
