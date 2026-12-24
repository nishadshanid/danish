# Chibi recap: Deadpool & Wolverine (narrated, Doomsday series)

**Outputs:** `out/chibi-dw-narrated-youtube.mp4` and `out/chibi-dw-narrated-instagram.mp4` (177.3 s, 1080×1920, mastered to −14 LUFS / −1.5 dBTP).

## Voice
- **Source:** `recordings/chibi-dw.mp3`, a copy of `~/Downloads/D and P recap - isolated.mp3` (242.3 s). Malayalam Whisper found no retakes. The script as recorded is in `docs/script-chibi-deadpool-wolverine.md`.
- **No speed change.**
- **Under 3 minutes** (the user asked to cut the audio): speech alone is about 196 s, so pauses could not do it.
  - **Pauses:** every pause goes down 30 dB and is capped at 0.27 s, cut at the quietest point with 10 ms crossfades.
  - **Six sentences / blocks removed** (raw times), each from inside the pause before to inside the pause after:
    1. 19.87–28.53 "Katha thudangunnathu… Happy Hogan… Aaru varsham kazhinju"
    2. 53.91–60.79 "Wade-nu oru offer… Ente friends illaathe venda"
    3. 69.11–71.20 "Multiverse-il thanne shopping nadathaan povukayaanu Wade"
    4. 93.91–97.94 "Loki kandavarkku ariyaam… Alioth… ellaathineyum thinnum"
    5. 141.89–148.84 "Avante car eduthukondu… Caro? Total loss"
    6. 231.02–232.87 "Ithaayirunnu Deadpool & Wolverine-inte recap"
  - Result: 242.3 → 175.7 s.
- **YouTube:** "Athuvare follow cheythu vecholu, Danish of All Trades" (raw 237.19–239.65) is replaced by the user's own recorded "Athuvare subscribe cheythu vecholu, Danish of All Trades" from `recordings/chibi-tb-youtube.wav` [126.78:129.10], RMS-matched. Nothing is synthesized. Instagram is as recorded.
- **Polish:** `process_voice.py chibi-dw-{ig,yt} … --enhance --no-trim`, then `assemble` (0.4 s lead, 1 s tail).

## Picture
- **Composition:** `ChibiDWNarrated` (prop `platform`), plus the cast sheet `ChibiLineupDW`.
- **Code:** `src/series/chibi/ChibiDWVO.tsx`, `castDW.tsx`, `setsDW.tsx`, `scenes/dwA-C.tsx`, and `dwTimes.ts` for the times.
- **Cast:** our own plain figures, one flat colour each, with a "HELLO my name is" sticker over the head (WADE, LOGAN, PARADOX…). No film costumes, masks, claws or logos. Props are generic (shovel, cartoon bones, a bucket as the helmet, a paper bag as the mask, a labelled machine).
- **No captions** (the user's standing choice for chibi recaps).
- **Estimated word times:** the four team names, the four names in the Wade army list, "comment".

## Music
- **YouTube:** `scripts/chibi/build-bgm-dw-vo.py` writes `public/audio/chibi/bgm-dw-vo-yt.wav`. Scott Buckley, CC BY 4.0, OPEN 0.3 / DUCK 0.18. Order: Uprising, Emergent, Eyes in the Void, March of Midnight, Juggernaut, Katabasis, The Encounter, Balefire, Uprising, Juggernaut, The Endurance.
  - **Credit line:** "Music: Uprising, Emergent, Eyes in the Void, March of Midnight, Juggernaut, Katabasis, The Encounter, Balefire, The Endurance by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0".
- **Instagram** (re-rendered 2026-12-14 at the user's request): `bgm-dw-vo-ig.wav` from the same script, files in `music/doomsday/dw/` (`src.txt`), OPEN 0.3 / DUCK 0.18.
  - "Like a Prayer (Choir Version)" (Madonna's official upload) for the open and title (0–15.9 s) and from the machine finale to the end (140.5 s →).
  - Rob Simonsen's *Deadpool & Wolverine* score in between: Name for Myself, Death or Enslavement, I Love This Part, Hideout, He's Not Gonna Make It, Name for Myself, LFG ×2.
  - "Deadpool Has a Theme" and "Eating My Feelings" would not download (403) and are not used.
  - Don't add a song from Instagram's library on top.

## SFX
- From the chibi bank, light and varied. `wahwah` is used once (the "worst Logan" stamp).

## Rebuild
```
python3 -I scripts/chibi/build-vo-dw.py edit
python3 -I scripts/voice/process_voice.py chibi-dw-ig recordings/chibi-dw-instagram.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-dw-yt recordings/chibi-dw-youtube.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-dw.py assemble
python3 -I scripts/chibi/build-bgm-dw-vo.py
npx remotion render ChibiDWNarrated out/chibi-dw-narrated-youtube.mp4 --props='{"platform":"youtube"}'   # and instagram (now with its own bed), then master.mjs
rm -rf /tmp/remotion-webpack-bundle-*
```
