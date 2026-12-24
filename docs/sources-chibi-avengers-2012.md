# Chibi recap — The Avengers (2012), wordless version

The style is from the user's reference (`~/Downloads/reference.mp4`): a wordless chibi cartoon recap with icon bubbles. All art is drawn in code: our own chibi designs on one SVG puppet rig. There is no footage and no AI imagery.

## Build
- Composition: `ChibiAvengers2012` (`src/series/chibi/ChibiRecap.tsx`), 91.6 s, props `{ platform }`.
- Render:
  `npx remotion render src/index.ts ChibiAvengers2012 out/chibi-avengers-2012-<platform>.mp4 --props='{"platform":"<platform>"}' --concurrency=2`
- Master:
  `node -e 'import("./scripts/voice/master.mjs").then(m=>m.master("out/chibi-avengers-2012-<platform>.mp4",{lufs:-12,tp:-1}))'`
- QA stills: `node scripts/chibi/stills.mjs ChibiAvengers2012 <dir> <t1,t2,…> [scale] [platform]`

## Beats (start s)
| Start | Beat |
|---|---|
| 0.0 | SHIELD base |
| 8.0 | Title |
| 10.6 | Fury assembles |
| 18.1 | Stuttgart |
| 28.6 | Forest fight |
| 36.6 | Helicarrier / Hulk |
| 45.6 | Coulson |
| 51.1 | New York + hero circle (56.0) |
| 60.6 | Puny god |
| 66.6 | Nuke |
| 76.1 | Shawarma |
| 81.1 | Asgard + purple tease |
| 86.6 | End card |

## Music
- **YouTube:** Scott Buckley, "Uprising" (CC BY 4.0), from 73.5 s, so its drop lands on the hero circle. Bed: `public/audio/chibi/bgm-yt.wav`. Credit line: *Music: "Uprising" by Scott Buckley, www.scottbuckley.com.au (CC BY 4.0)*.
- **Instagram:** Avengers theme (Silvestri), from 8 s. Bed: `public/audio/chibi/bgm-ig.wav`. This carries a copyright-claim risk.
- **Volume shaping** in `ChibiRecap.tsx`:
  - dips to 0.07 for Coulson, then swells on "unite"
  - silent in space (nuke shot 3.8–6.4 s)
  - low under the shawarma chewing

## SFX
- Rendered from the earshot bank into `public/audio/sfx/chibi/`.
- `roar.wav` is a layer of a slowed gritty whoosh, a sub drop and a low-passed blast.
- The deep `bigboom` is used only twice: the hammer-on-shield hit and the last "SMASH".

# Narrated version (2026-12-02)

Composition `ChibiAvengers2012Narrated` (`src/series/chibi/ChibiRecapVO.tsx`), 139.0 s. Same 13 scenes as the wordless cut; the wordless composition is unchanged (13 stills compared before/after, identical).

## Voice
- Take: `recordings/chibi-avengers-2012.mp3` (138.6 s, one take with both the Follow and the Subscribe line).
- Polish: `python3 -I scripts/voice/process_voice.py chibi-avengers-2012 recordings/chibi-avengers-2012.mp3 --enhance --no-trim`. Noise floor was already −61 dBFS, so no DeepFilter. No pitch or speed change.
- Per-platform tracks: `python3 -I scripts/chibi/build-vo-av2012.py` writes `public/audio/chibi/vo-av-ig.wav` (Subscribe removed) and `vo-av-yt.wav` (Follow removed), plus `src/series/chibi/vo-av2012.json` (ducking envelope).
  - Cuts (take seconds, quietest 5 ms, all below −60 dB): 121.328 (1.3 s of silence added here for the shawarma gag), 132.909, 135.267, 137.767.
  - 0.4 s lead-in. "Thank you" is at 137.1 s in both versions.
- Sentence times came from a Malayalam Whisper pass; word positions inside a sentence are estimated.

## Picture timing
- `src/series/chibi/warp.tsx`: each shot has anchors `[real s, scene s]`; `useT` and `Sfx` from `scenes/common.tsx` follow them. With no warp context they are identity.
- Shot starts (s): base 0, title 13.1, assemble 16.2, Stuttgart 28.2, forest 45.2, helicarrier 58.3, Coulson 69.8, New York 79.6, puny god 88.7, nuke 99.1, shawarma 118.2, Asgard 122.95, end card 130.45.

## Gags and funny SFX
- Title "IN 90 SECONDS*" + "*ALMOST"; sleepy civilian during Loki's speech; boing on the shield bonk; "HELICOPTER* / *OK, HELICARRIER"; Coulson's halo ghost with a tick; crickets + record scratch before Hulk's smash; "PUNY GOD." tag; crickets + burp in the silent shawarma beat.
- `python3 -I scripts/chibi/make-funny-sfx.py` synthesises boing, slidedown, slideup, scratch, wahwah, crickets, squeak, birdie, burp into `public/audio/sfx/chibi/`.

## Music
- Instagram: Avengers theme, first 20.4 s then the whole track again (1 s crossfade) so the theme lands on the hero circle. `public/audio/chibi/bgm-av-vo-ig.wav`. Copyright-claim risk.
- YouTube: Scott Buckley "Uprising" (CC BY 4.0) from 44.9 s. `public/audio/chibi/bgm-av-vo-yt.wav`. Credit: *Music: "Uprising" by Scott Buckley, www.scottbuckley.com.au (CC BY 4.0)*.
- Ducked about 11 dB under the voice; silent in space; low in the shawarma beat.

## Render
```
npx remotion render src/index.ts ChibiAvengers2012Narrated out/chibi-avengers-2012-narrated-<platform>.mp4 --props='{"platform":"<platform>"}' --concurrency=4
node -e 'import("./scripts/voice/master.mjs").then(m=>console.log(m.master("out/chibi-avengers-2012-narrated-<platform>.mp4")))'
```
