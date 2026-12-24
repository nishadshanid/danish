# dd-char-quiz: "Ningal ethu Doomsday character aanu?" (website Reel 2)

Built 2026-12-02. Instagram only (ending: follow, comment "DOOM", link by DM). Shares scenes and recordings with `dd-site-tour`.

## Rebuild
1. `npm run bd` (site preview on port 4730; only to record again).
2. `node scripts/doomsday/capture-site-tour.mjs antman quiz2` → `card-antman.png` and `quiz2.mp4` in `public/doomsday/site-tour/`.
3. `python3 -I scripts/voice/process_voice.py dd-char-quiz-ig recordings/dd-char-quiz-instagram.mp3 --enhance --df`
4. `python3 -I scripts/doomsday/build-dd-char-quiz.py`
5. `npx remotion render src/index.ts Story out/dd-char-quiz-raw.mp4 --props=out/props/dd-char-quiz-instagram.json --concurrency=2 --timeout=180000`, master to −14 LUFS / −1.5 dBTP → `out/dd-char-quiz-instagram.mp4`.

## Voice
- Take: `Doomsday/Website/Ticket_Giveaway_2_Final.mp3` (28.0 s, one clean read, nothing cut or re-timed). Polished with `--enhance --df`; the take was already clean, the noise cleaner changed the pauses by about 1 dB only.
- Line times: `scripts/doomsday/cuts-dd-char-quiz-instagram.json`. Line starts are measured from the pauses; `win` 25.50 and `watch` 26.62 from dips. **Estimated:** `character` 0.70, `you` 1.40, `ticket` 13.60, `doom` 19.60 (`follow` 18.54 is the start of the phrase "channel follow…").
- Voice alone: `out/dd-char-quiz-voice.m4a`.

## Shots
| Shot | Start | Lines | What |
|---|---|---|---|
| hook | 0.0 | 1–3 | character portraits shuffle with WHICH / CHARACTER / ARE YOU?, the real "Danish is Ant-Man" share card slams in, a "?" card joins it |
| quiz | 5.18 | 4 | phone: the last four quiz questions tapped, result card (Magneto in the recording) |
| games | 9.80 | 5 | four games, 0.7 s each: face, colours, which came first, sliding poster |
| ticket | 12.60 | 6 | two printed tickets, "WIN A FREE MOVIE TICKET" |
| cta | 15.59 | 7–8 | Follow → Following, comment "DOOM", the DM with the link |
| go | 23.25 | 9–10 | trailer shots: PLAY / WIN THE TICKET / WATCH THE FILM |
| end | 27.95 | – | follow card + channel logo (total 30.85 s) |

## Sources
- Site recordings and the share card: the site itself (local preview of the live build), name "Danish". The card's small "Make yours: <address>" line is painted out (no address on screen).
- Portraits: the site's own character pictures (`site/doomsday/public/films/*/faces/`).
- Trailer shots: official Avengers: Doomsday final trailer, 4K; segments in the builder.
- Music (user's choice): Alan Silvestri, "The Avengers", from 47.05 s (hit at 49.5 on the Ant-Man card), last chord crossfaded in from 113.8 s for the end card. May draw a copyright claim.
