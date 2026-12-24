# Chibi recap: Black Panther: Wakanda Forever (narrated)

**Outputs:** `out/chibi-wf-narrated-instagram.mp4` and `out/chibi-wf-narrated-youtube.mp4` (120.0 s, 1080×1920, mastered to −14 LUFS / −1.5 dBTP).

## Voice
- **Source:** `recordings/chibi-wf.mp3`, a copy of `~/Downloads/BP WE Recap.mp3` (133.5 s). Malayalam Whisper found no retakes.
- **No speed change.**
- **Build:** `scripts/chibi/build-vo-wf.py edit`:
  - **Gap noise:** every gap goes down 30 dB.
  - **Gap trimming:** 48 gaps are shortened to at most 0.4 s, cut at the quietest point with 10 ms crossfades. 133.5 → 115.8 s.
- **YouTube:** the take had no follow/subscribe line, and the user asked for the subscribe part on YouTube.
  - The user's own recorded sentence "Athuvare subscribe cheythu vecholu, Danish of All Trades" is inserted before "Thank you". It comes from `recordings/chibi-tb-youtube.wav` [126.78:129.10], the Thunderbolts* take with its follow→subscribe swap.
  - It is RMS-matched, with 0.24 s pauses on each side. The insert point is the quiet point at raw 131.525.
  - Whisper confirms the ending; an earshot A/B still reads it as natural narration. Nothing is synthesized.
  - Instagram is as recorded; its Follow button is visual only.
- **Polish:** `process_voice.py chibi-wf-{ig,yt} recordings/chibi-wf-{instagram,youtube}.wav --enhance --no-trim`, then `assemble` (0.4 s lead, 1 s tail; both padded to the YouTube length).

## Picture
- **Composition:** `ChibiWFNarrated` (prop `platform`), plus the cast sheet `ChibiLineupWF`.
- **Code:** `src/series/chibi/ChibiWFVO.tsx`, `castWF.tsx`, `setsWF.tsx`, `scenes/wfA-C.tsx`, and `wfTimes.ts` for the times.
- **Cast:** our own designs (no actor likeness): Shuri, Shuri as Black Panther, Ramonda, T'Challa (memorial portrait only), Namor (with flapping ankle wings), a Talokan warrior, Riri, Nakia, Okoye, Killmonger, Toussaint.
- **Tone:** T'Challa's and Ramonda's deaths are shown as soft portraits with no comic SFX.
- **Estimated word times:** kingdomCome, ninety, namorName, weakness, subscribe.

## Music
- **Build:** `scripts/chibi/build-bgm-wf-vo.py` writes `public/audio/chibi/bgm-wf-vo-{ig,yt}.wav`.
- **Mix:** OPEN 0.3 / DUCK 0.18.
- **Instagram:** Ludwig Göransson, *Black Panther: Wakanda Forever* (Original Score), Hollywood Records / Marvel Music (official MarvelMusicVEVO and artist-topic uploads). Tracks are in `music/doomsday/wf/` (see `src.txt`). The cue order is:
  1. T'Challa;
  2. Wakanda;
  3. Namor;
  4. Yucatán;
  5. Namor's Throne;
  6. T'Challa;
  7. We Know What You Whisper;
  8. Wakanda Forever;
  9. Wakanda;
  10. Wakanda Forever.

  Copyrighted: Instagram only.
- **YouTube:** Scott Buckley, licensed CC BY 4.0. The tracks, in order: Katabasis, Uprising, Eyes in the Void, The Encounter, Juggernaut, Katabasis, March of Midnight, Balefire, Emergent, The Endurance.
  - **Credit line:** "Music: Katabasis, Uprising, Eyes in the Void, The Encounter, Juggernaut, March of Midnight, Balefire, Emergent, The Endurance by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0".

## SFX
- From the chibi bank.
- `wahwah` is used once only, when Namor wilts in the desert.

## Rebuild
```
python3 -I scripts/chibi/build-vo-wf.py edit
python3 -I scripts/voice/process_voice.py chibi-wf-ig recordings/chibi-wf-instagram.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-wf-yt recordings/chibi-wf-youtube.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-wf.py assemble
python3 -I scripts/chibi/build-bgm-wf-vo.py
npx remotion render ChibiWFNarrated out/chibi-wf-narrated-instagram.mp4 --props='{"platform":"instagram"}'   # and youtube, then master.mjs
rm -rf /tmp/remotion-webpack-bundle-*
```
