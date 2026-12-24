# Sources and rebuild: rishyasringa ("ഒരു കഥാപാത്രം, രണ്ട് ഇതിഹാസങ്ങൾ")

The sage Rishyasringa in the film Vaisali (1988) and in the Ramayana. The narrator's name fumbles and throat clears
are kept on purpose and played as the running gag.

## From the user
- `recordings/Rishyasringa/Rishyasringa.m4a` → copied to `recordings/rishyasringa.m4a`: one take, 61.0 s. The follow
  line is inside the take, so both platform versions use the same voice. Checked per pause segment with Malayalam
  Whisper: every line present. "വല്ലാത്തൊരു പേര്" is **not** spoken in the take (it was a note in the script), so it
  appears only as an on-screen stamp.
- Fumbles in the take (kept): 7.62–8.36 and 8.96–9.81 (the name, twice), throat clear 10.16–10.23;
  33.19–33.97 "പുത്രകാമേഷ്", throat clear 34.18–34.38; 48.46–48.75 "ഋഷ്യ", small sounds to 49.17.
- Stills, kept as sent in `public/vaisali/` and `public/ramayana/`. Cropped (thumbnail borders, caption banners,
  watermarks, black bars removed) and upscaled copies (Real-ESRGAN, `scripts/upscale-photos.py --blend=0.7`) are in
  `public/vaisali/up/` (sage, sage-two, forest, vaisali, king, rain1, rain2, poster) and `public/ramayana/up/`
  (rama, poster, dasharatha, yagam, brothers).

## Drawn in code
Drought scene, river / boat / palace, cradles, flames, name card, score chip, sticker, confetti:
`src/story/scenes/vaisali.tsx`. No AI footage, no 3D.

## Music (CC BY 4.0, Kevin MacLeod, incompetech.com)
- "Sneaky Adventure": Vaisali half, and again from the link to the end.
- "Dhaka": Ramayana half.
Arranged by `scripts/make-bgm-rishyasringa.py` (re-run after any timing change). It also cuts the music dead at each
fumble (`rsFumble`, from `props.failAt`) until the next shot.

Credit line for the description:
Music: "Sneaky Adventure" and "Dhaka" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/

## Sound effects
New from the earshot bank: `scramble.wav` (`glitch/scramble`), `fail.wav` (`pro_zip/down_warm`), `ding.wav`
(`pro_notify/ding_2045`). The rest are the project's existing effects.

## Content notes
- The king still is Lomapada (the script's line is about the rajaguru's advice); the tag names the king, the caption
  quotes the rajaguru.
- In the brothers still only Rama (centre) is identified; the other three names are shown as chips, not on faces.
- The last content line is spoken as "രസകരമായ കാര്യങ്ങൾ"; the on-screen text says "രസകരമായ ബന്ധങ്ങൾ" as scripted.

## Rebuild
```
python3 -I scripts/voice/process_voice.py rishyasringa recordings/rishyasringa.m4a --enhance --df
python3 -I scripts/voice/sync_voice.py rishyasringa --lead=0.15 --tail=0.2 --cuts=5.345,7.58,10.68,12.05,15.835,18.65,20.36,24.135,28.215,29.89,33.085,34.655,37.155,38.935,40.95,45.365,48.44,50.27,53.225,56.96
python3 -I scripts/make-bgm-rishyasringa.py
npm run platforms -- rishyasringa youtube     # then: instagram
```
Event times inside each shot (`at`, `at2`, `failAt`, `ahemAt`, `ats` in `src/data/stories/rishyasringa.json`) were
set by hand from the word timings in the take: shot time = lead (0.15; 0.5 for shot 1) + word time − line start + 0.05.
Line starts come from measured pauses (every cut below −43 dB); words inside a phrase are estimated to about ±0.15 s.
