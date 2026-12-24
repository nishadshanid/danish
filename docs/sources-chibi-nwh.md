# Chibi recap: Spider-Man: No Way Home (narrated)

**Outputs:** `out/chibi-nwh-narrated-instagram.mp4` and `out/chibi-nwh-narrated-youtube.mp4` (149.5 s, 1080×1920, mastered to −14 LUFS / −1.5 dBTP).

## Voice
- **Source:** `recordings/chibi-nwh.mp3`, a copy of `Doomsday/NWH/Spiderman NWH Recap Final - isolated.mp3` (163.7 s). Malayalam Whisper found no retakes.
- **Build:** `python3 -I scripts/chibi/build-vo-nwh.py edit`. The user asked to remove the noises and the gaps:
  - **Gaps:** every stretch of at least 0.18 s with the voiced band under −42 dB. The sound touching each edge is kept (word-final decay, s/ch hiss of the next word). Everything else in the gap goes down 30 dB: breaths, clicks, lip smacks and room tone.
  - **Trimming:** 51 gaps were shortened to min(0.4, 0.25 + 0.05 × excess), cut only inside the silenced part with 10 ms crossfades. The start and end dead air is trimmed. 163.6 → 148.0 s.
  - **Result:** pause interiors went from −61 dB to −87.5 dB (median), and the speech energy ratio is 1.0000 (nothing clipped).
  - **YouTube:** "follow" (raw 160.04–160.32) is swapped for "subscribe" from `recordings/dd-incursion-subscribe.m4a` [0.804:1.161].
- Then `process_voice.py chibi-nwh-{ig,yt} … --enhance --no-trim` and `build-vo-nwh.py assemble` (0.4 s lead, 1 s tail).
- **Outputs:** `public/audio/chibi/vo-nwh-{ig,yt}.wav`, `src/series/chibi/vo-nwh.json` and `recordings/chibi-nwh-cuts.json`.
- No time-stretch and no pitch shift.

## Picture
- **Composition:** `ChibiNWHNarrated` (prop `platform`), plus the cast sheet `ChibiLineupNWH`.
- **Code:**
  - `src/series/chibi/ChibiNWHVO.tsx`;
  - `castNWH.tsx`: Spider-Man and Strange are reused from castIW, and the three Spider-Men are told apart by suit colour and eye lenses;
  - `setsNWH.tsx`, `scenes/nwhA-C.tsx`;
  - `nwhTimes.ts` holds the shot starts (`AT`) and word times (`W`).
- **Estimated word times** (no pause to anchor them): nedNo, mayNo, lizard, hostel, fixed, lastWords, gwen and andrew.

## Music
- **Build:** `scripts/chibi/build-bgm-nwh-vo.py` writes `public/audio/chibi/bgm-nwh-vo-{ig,yt}.wav`.
- **Mix:** the music is ducked under speech: OPEN 0.3, DUCK 0.18.
- **Instagram:** Michael Giacchino, *Spider-Man: No Way Home* (Original Motion Picture Soundtrack), Sony Classical. Files are in `music/doomsday/nwh/` (see `src.txt`). The cue order is:
  1. Arachnoverture;
  2. Damage Control (its hit on "Hello, Peter");
  3. Sling vs Bling;
  4. Goblin His Inner Demons (loud, then its quiet part under May);
  5. Forget Me Knots (swell on Peter #2);
  6. Liberty Parlance;
  7. Forget Me Knots (final climb);
  8. Arachnoverture.

  Copyrighted: Instagram only.
- **YouTube:** Scott Buckley, licensed CC BY 4.0. The tracks, in order: Eyes in the Void, Juggernaut, Balefire, Katabasis, The Endurance, Emergent, The Summoning.
  - **Credit line:** "Music: Eyes in the Void, Juggernaut, Balefire, Katabasis, The Endurance, Emergent, The Summoning by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0".

## SFX
- From the `public/audio/sfx/chibi/` bank.
- `wahwah` is used once only, on the MIT rejection.

## Rebuild
```
python3 -I scripts/chibi/build-vo-nwh.py edit
python3 -I scripts/voice/process_voice.py chibi-nwh-ig recordings/chibi-nwh-instagram.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-nwh-yt recordings/chibi-nwh-youtube.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-nwh.py assemble
PYTHONPATH=tools/pylib python3 -I scripts/chibi/build-bgm-nwh-vo.py
npx remotion render ChibiNWHNarrated out/chibi-nwh-narrated-instagram.mp4 --props='{"platform":"instagram"}'   # and youtube
node -e "import('./scripts/voice/master.mjs').then(m=>m.master('out/chibi-nwh-narrated-instagram.mp4'))"        # and youtube
```
