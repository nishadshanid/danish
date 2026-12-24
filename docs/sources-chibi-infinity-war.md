# Chibi recap — Avengers: Infinity War (2018), wordless

The same engine as `chibi-avengers-2012` (see `docs/sources-chibi-avengers-2012.md`).

## Code and build
- **Composition:** `ChibiInfinityWar` (`src/series/chibi/ChibiInfinityWar.tsx`), 96.1 s, props `{ platform }`.
- **New cast:** `src/series/chibi/castIW.tsx`. It has Thanos with a gauntlet that lights 0–6 stones, Spider-Man, Strange, the Guardians, Wanda, Vision, Panther, Bucky (metal arm via the new `armL` look field), Hulkbuster, Outriders, Maw, and IW versions of Cap, Thor and Widow. Cast sheet: `ChibiLineupIW`.
- **Sets and effects:** `src/series/chibi/setsIW.tsx`, with `Dusting` (top-down mask plus flakes) and `Bifrost`.
- **Scenes:** `scenes/iw1.tsx` (hook, title, ship, Sanctum, NY), `iw2.tsx` (Guardians, Vormir, Titan, Strange), `iw3.tsx` (Wakanda, Thor, Vision, snap, dust, farm and pager, end card).
- **Render:**
  `npx remotion render src/index.ts ChibiInfinityWar out/chibi-infinity-war-<platform>.mp4 --props='{"platform":"<platform>"}' --concurrency=2`
- **Master:** `master(file, {lufs:-12, tp:-1.5})`.

## Beats (start s)
| Start | Beat |
|---|---|
| 0 | Hook |
| 6.0 | Title |
| 8.6 | Ship |
| 15.6 | Sanctum |
| 20.6 | NY |
| 28.1 | Guardians |
| 34.1 | Vormir |
| 40.6 | Titan |
| 48.6 | Strange |
| 54.1 | Wakanda |
| 62.1 | Thor |
| 67.1 | Vision |
| 73.1 | Snap (snap at 76.1) |
| 78.6 | Dust |
| 85.6 | Farm |
| 91.1 | End |

## Music
**Instagram:** `public/audio/chibi/bgm-iw-ig.wav`.
- 0–76.1 s: the Avengers theme (Silvestri), taken from 8 s of the track.
- Then 1.3 s of silence on the snap.
- Then "Portals" (Silvestri), taken from 25 s of the track and raised 7 dB.
- Both tracks are copyrighted.

**YouTube:** not built yet. It needs a copyright-free bed: `bgm-iw-yt.wav`.

## SFX
- New `snap.wav`: a click and a knock snap, plus a shimmer tail.
- New `dust.wav`: a paper swipe plus an air-fall downlifter.
- Both are in `public/audio/sfx/chibi/`.

# Narrated version (2026-12-04)

Composition `ChibiInfinityWarNarrated` (`src/series/chibi/ChibiInfinityWarVO.tsx`), 137.15 s. The same 16 scenes as the wordless cut, retimed to the voice with warp anchors (`src/series/chibi/warp.tsx`). The scenes now read `useT` from `scenes/common.tsx` (identity without a warp); the wordless cut was compared on 16 stills before and after and is unchanged.

## Voice
- Take: `recordings/chibi-infinity-war.mp3` (135.7 s, the user's Instagram take only; the script is the user's own, pasted 2026-12-04). The title line comes first, so the title shot now opens the video.
- `python3 -I scripts/chibi/build-vo-iw.py edit`: 22 mouth clicks muted, room tone in 37 pauses lowered 16 dB. YouTube: "follow" (133.466–133.749 s, joined speech) replaced by "subscribe" from `recordings/dd-incursion-subscribe.m4a` (slice 0.804–1.161 s), level-matched, 6 ms fades. Whisper reads "subscri… cheythu vecholu".
- Polish: `process_voice.py chibi-infinity-war-{ig,yt} recordings/chibi-infinity-war-{instagram,youtube}.wav --enhance --no-trim` (noise floor −52.6 → −58 dBFS quiet-10 %, no pitch/speed change, no DeepFilter).
- `python3 -I scripts/chibi/build-vo-iw.py assemble` → `public/audio/chibi/vo-iw-{ig,yt}.wav` (0.4 s lead) + `src/series/chibi/vo-iw.json` (ducking envelope).
- Line times come from a Malayalam Whisper pass plus a pause scan; word positions inside a line are estimated.

## Shot starts (s)
title 0 · hook 5.26 · ship 13.2 · Sanctum 22.61 · NY 31.46 · Guardians 40.1 · Vormir 47.74 · Titan 56.45 · Strange 69.14 · Wakanda 76.86 · Thor 86.57 · Vision 93.67 · snap 103.76 (snap at 110.56) · dust 113.54 · farm 121.05 · end 130.03

## Gags
"*ALMOST" on the title; POPULATION CONTROL™; boing as Hulk flies; HEIMDALL COURIER SERVICE + slide whistle as Banner falls; *SKIPPED SCHOOL; slide-down on the windscreen; birdies + THANKS, STAR-LORD.; HULK: NOPE.; WAIT A MINUTE... + scratch; WASTED. + wah-wah; *VIA PAGER. IN 2018. Vormir, the snap and the dusting stay serious.

## Music (`python3 -I scripts/chibi/build-bgm-iw-vo.py`)
- Instagram: Avengers theme (Silvestri) from 8 s up to the snap, 1.3 s silence, "Portals" from 25 s. `bgm-iw-vo-ig.wav`. Copyright-claim risk.
- YouTube: Scott Buckley "Juggernaut" from 7.43 s up to the snap, 1.3 s silence, "The Endurance" from 1:15. `bgm-iw-vo-yt.wav`. Credit: *Music: "Juggernaut" and "The Endurance" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
- Ducked about 11 dB under the voice; dipped at Vormir.

## Render
```
npx remotion render src/index.ts ChibiInfinityWarNarrated out/chibi-infinity-war-narrated-<platform>.mp4 --props='{"platform":"<platform>"}' --concurrency=4
node -e 'import("./scripts/voice/master.mjs").then(m=>console.log(m.master("out/chibi-infinity-war-narrated-<platform>.mp4")))'
```
