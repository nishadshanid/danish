# Chibi recap: Thunderbolts* (narrated)

**Outputs:** `out/chibi-tb-narrated-instagram.mp4` and `out/chibi-tb-narrated-youtube.mp4` (131.3 s, 1080×1920, mastered to −14 LUFS / −1.5 dBTP).

## Voice
- **Source:** `recordings/chibi-tb.mp3`, a copy of `~/Downloads/Thunderbolts Recap.mp3` (148.2 s). Malayalam Whisper found no retakes.
- **The user asked:** clean up and cut the gaps; **no speed change** ("dont have to increase the speed").
- **Build:** `scripts/chibi/build-vo-tb.py edit`:
  - **Gap noise:** every gap goes down 30 dB.
  - **Gap trimming:** 43 gaps are shortened to at most 0.4 s, cut at the quietest point with 10 ms crossfades. 148.2 → 129.8 s.
  - **YouTube:** "follow" (raw 145.48–145.77, found with a band scan and Whisper) is swapped for "subscribe" from `recordings/dd-incursion-subscribe.m4a` [0.804:1.161]. Whisper hears "subscri-" in its place.
- **Polish:** `process_voice.py chibi-tb-{ig,yt} recordings/chibi-tb-{instagram,youtube}.wav --enhance --no-trim`, then `assemble` (0.4 s lead, 1 s tail).

## Picture
- **Composition:** `ChibiTBNarrated` (prop `platform`), plus the cast sheet `ChibiLineupTB`.
- **Code:** `src/series/chibi/ChibiTBVO.tsx`, `castTB.tsx`, `setsTB.tsx`, `scenes/tbA-C.tsx`, and `tbTimes.ts` for the times.
- **Cast:** our own designs (no actor likeness): Yelena, Red Guardian, John Walker, Ghost, Taskmaster, Valentina, Bob, Sentry, the Void. Bucky reuses `BUCKY` from castIW.
- **Estimated word times** (no pause to anchor them): walker, attack, the six names in the announcement, newAvengers.

## Music
- **Build:** `scripts/chibi/build-bgm-tb-vo.py` writes `public/audio/chibi/bgm-tb-vo-{ig,yt}.wav`.
- **Mix:** ducked under speech, OPEN 0.3 / DUCK 0.18.
- **Instagram:** Son Lux, *Thunderbolts\** (Original Motion Picture Soundtrack), Marvel Music (official MarvelMusicVEVO uploads). Tracks are in `music/doomsday/tb/` (see `src.txt`). The cue order is:
  1. Thunderbolts*;
  2. No Use Fighting;
  3. Penthouse Fight;
  4. It's Bucky! (lined up with Bucky's bike entrance);
  5. Introducing Sentry;
  6. No Use Fighting (its heavy end);
  7. Not Alone;
  8. Yelena's Choice;
  9. Thunderbolts* (The New Avengers Remix).

  Copyrighted: Instagram only.
- **YouTube:** Scott Buckley, licensed CC BY 4.0. The tracks, in order: Uprising, Eyes in the Void, Juggernaut, Balefire, The Encounter, March of Midnight, Katabasis, Emergent, The Endurance.
  - **Credit line:** "Music: Uprising, Eyes in the Void, Juggernaut, Balefire, The Encounter, March of Midnight, Katabasis, Emergent, The Endurance by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0".

## SFX
- From the chibi bank.
- `wahwah` is used once only, at "mission after mission".

## Rebuild
```
python3 -I scripts/chibi/build-vo-tb.py edit
python3 -I scripts/voice/process_voice.py chibi-tb-ig recordings/chibi-tb-instagram.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-tb-yt recordings/chibi-tb-youtube.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-tb.py assemble
python3 -I scripts/chibi/build-bgm-tb-vo.py
npx remotion render ChibiTBNarrated out/chibi-tb-narrated-instagram.mp4 --props='{"platform":"instagram"}'   # and youtube, then master.mjs
rm -rf /tmp/remotion-webpack-bundle-*   # renders/stills leave ~8 GB bundles behind
```
