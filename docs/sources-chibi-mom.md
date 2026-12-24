# Chibi recap: Doctor Strange in the Multiverse of Madness (narrated)

**Outputs:** `out/chibi-mom-narrated-instagram.mp4` and `out/chibi-mom-narrated-youtube.mp4` (153.5 s, 1080×1920, mastered to −14 LUFS / −1.5 dBTP).

## Voice
- **Source:** `recordings/chibi-mom.mp3`, a copy of `~/Downloads/Dr Strange MOM - isolated.mp3` (176.6 s). Malayalam Whisper found no retakes.
- **The user asked:** remove the noise, enhance, cut the gaps, and add a very little speed.
- **Build:** `scripts/chibi/build-vo-mom.py edit`:
  - **Gap noise:** breaths, clicks and room tone in every gap go down 30 dB.
  - **Gap trimming:** 55 gaps are shortened to at most 0.4 s, cut at the quietest point with 10 ms crossfades. 176.5 → 158.2 s.
  - **Speed:** then **1.04×, pitch preserved** (`rubberband` with formant preservation), so 158.2 → 152.1 s.
  - **Checks on the speed-up:** an earshot A/B against the unsped version still reads it as natural narration (z 6.0 vs 6.4, cosine 0.95). Envelope correlation is 0.96, with no dropouts.
  - **YouTube:** "follow" (raw 174.45–174.80) is swapped for "subscribe" from `recordings/dd-incursion-subscribe.m4a` [0.804:1.161]. Whisper confirms it.
- **Polish:** `process_voice.py chibi-mom-{ig,yt} recordings/chibi-mom-{instagram,youtube}-fast.wav --enhance --no-trim`, then `assemble` (0.4 s lead, 1 s tail).

## Picture
- **Composition:** `ChibiMoMNarrated` (prop `platform`), plus the cast sheet `ChibiLineupMoM`.
- **Code:** `src/series/chibi/ChibiMoMVO.tsx`, `castMoM.tsx`, `setsMoM.tsx`, `scenes/momA-C.tsx`, and `momTimes.ts` for the times.
- **Estimated word times** (no pause to anchor them): control, wanda, kids, the six Illuminati names, dead, eye, comment.

## Music
- **Build:** `scripts/chibi/build-bgm-mom-vo.py` writes `public/audio/chibi/bgm-mom-vo-{ig,yt}.wav`.
- **Mix:** ducked under speech, OPEN 0.3 / DUCK 0.18.
- **Instagram:** Danny Elfman, *Doctor Strange in the Multiverse of Madness* (Original Motion Picture Soundtrack), Hollywood Records / Marvel Music. Tracks are in `music/doomsday/mom/` (see `src.txt`). The cue order is:
  1. Main Titles;
  2. Gargantos;
  3. A Cup of Tea;
  4. Battle Time;
  5. A Cup of Tea;
  6. Gargantos;
  7. Wanda at Home;
  8. Main Titles.

  Copyrighted: Instagram only.
- **YouTube:** Scott Buckley, licensed CC BY 4.0. The tracks, in order: Eyes in the Void, Juggernaut, Katabasis, Balefire, Emergent, March of Midnight, Katabasis, The Endurance, The Summoning.
  - **Credit line:** "Music: Eyes in the Void, Juggernaut, Katabasis, Balefire, Emergent, March of Midnight, The Endurance, The Summoning by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0".

## SFX
- From the chibi bank.
- `wahwah` is used once only, at the ex's wedding.

## Rebuild
```
python3 -I scripts/chibi/build-vo-mom.py edit
python3 -I scripts/voice/process_voice.py chibi-mom-ig recordings/chibi-mom-instagram-fast.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-mom-yt recordings/chibi-mom-youtube-fast.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-mom.py assemble
python3 -I scripts/chibi/build-bgm-mom-vo.py
npx remotion render ChibiMoMNarrated out/chibi-mom-narrated-instagram.mp4 --props='{"platform":"instagram"}'   # and youtube, then master.mjs
```
