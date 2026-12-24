# Sources: sanju (Sanju Samson birthday tribute)

## Music (both CC BY 4.0 — credit required in the description / caption)
- **"Ascension"** — Scott Buckley (www.scottbuckley.com.au), CC BY 4.0. `public/audio/bgm-sanju-src.{mp3,wav}`.
  Used from the turning point ("പക്ഷേ ആ കഥ അവിടെ അവസാനിച്ചില്ല") to the end: the build, the triumphant section under the three knocks and the trophy, then its soft piano ending under the birthday wish.
- **"Jul"** — Scott Buckley (www.scottbuckley.com.au), CC BY 4.0. `public/audio/bgm-sanju-alt-src.{mp3,wav}`.
  Used for the opening and the years of waiting (soft, melancholic strings).
- Arranged to the shots by `scripts/make-bgm-sanju.py` → `public/audio/bgm-sanju.wav`.

Credit line for the description:
```
Music: "Ascension" and "Jul" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
```

## Maps (both Wikimedia Commons, CC BY-SA — credit in the description)
- **India with states:** "States and UTs of India (unlabelled)" by Saravask and KCVelaga, CC BY-SA 4.0 — `public/jatayu/india-states-map.svg` → `src/data/india-states.ts` (extracted verbatim by `scripts/extract-svg-paths.py`). https://commons.wikimedia.org/wiki/File:States_and_UTs_of_India_(unlabelled).svg
- **Kerala districts:** "Kerala-administrative-divisions-map-en.svg" by Rajeshodayanchal, CC BY-SA 3.0 — `public/sanju/kerala-districts.svg` → `src/data/kerala-map.ts`. https://commons.wikimedia.org/wiki/File:Kerala-administrative-divisions-map-en.svg

Credit line for the description:
```
Maps: "States and UTs of India" by Saravask & KCVelaga (CC BY-SA 4.0) and "Kerala administrative divisions" by Rajeshodayanchal (CC BY-SA 3.0), via Wikimedia Commons
```

## Photo upscaling
- Photos under 1000 px were upscaled 4× with Real-ESRGAN (x4plus, run locally through spandrel; `scripts/upscale-photos.py`) into `public/sanju/up/`; the scene prefers those files. No content is generated — it is super-resolution of the user's own pictures. Clips are untouched.

## Sound effects
- Channel bank in `public/audio/sfx/` (pop, whoosh, chime, stamp, impact, thud, rise, tick, sting).
- `heartbeat.wav` and `crowd.wav` are synthesised by `scripts/make-sfx-sanju.py` (no recordings).

## Pictures and clips
- All photos and match clips in `public/sanju/` were supplied by the user (match footage © ICC / broadcasters; used for commentary). Clips play muted.

## Facts (checked 2026-11-11)
- Born 11 Nov 1994, Pulluvila (Vizhinjam area), Thiruvananthapuram. India debut July 2015 vs Zimbabwe, aged 20.
- 2024 T20 World Cup: in the squad, did not play a match.
- 2026 T20 World Cup: 97* vs West Indies (Super 8, Kolkata, 1 Mar); 89 vs England (semi-final, Mumbai, 5 Mar); 89 vs New Zealand (final, Ahmedabad, 8 Mar; India won by 96 runs). Player of the Tournament; 321 runs.
  - https://www.icc-cricket.com/tournaments/mens-t20-world-cup-2026/news/sanju-samson-adjudged-t20-world-cup-player-of-the-tournament
  - https://www.aljazeera.com/sports/2026/3/5/india-beat-england-to-reach-t20-world-cup-final-as-sanju-stars-again
  - https://www.dawn.com/news/1977119
  - https://www.cricket.com.au/news/4464600/india-new-zealand-mens-t20-world-cup-final-2026-report-scores-highlights
