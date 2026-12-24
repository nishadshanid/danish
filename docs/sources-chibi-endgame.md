# Chibi recap — Avengers: Endgame (2019), wordless

The same engine as the 2012 and Infinity War recaps.

## Code and build
- **Composition:** `ChibiEndgame` (`src/series/chibi/ChibiEndgame.tsx`), 95.6 s, props `{ platform }`.
- **Cast:** `src/series/chibi/castEG.tsx`. It has Captain Marvel, Nebula, Ant-Man, Ronin, Fat Thor, Smart Hulk, War Machine, Old Cap, Sam, Rescue, Morgan, Peggy, and `quantum(look)` suits. Props: Nano Gauntlet, stones-on-hand, broken shield, arc reactor. Cast sheet: `ChibiLineupEG`.
- **Sets:** `src/series/chibi/setsEG.tsx` (cockpit, compound whole and ruined, New Asgard, quantum tunnel, 2012 corridor, Asgard hall, Morag, battlefield, lake).
- **Scenes:** `scenes/eg1.tsx`, `eg2.tsx`, `eg3.tsx`.
- **Render:**
  `npx remotion render src/index.ts ChibiEndgame out/chibi-endgame-<platform>.mp4 --props='{"platform":"<platform>"}' --concurrency=2`
- **Master:** `master(file, {lufs:-12, tp:-1.5})`.

## Beats (start s)
| Start | Beat |
|---|---|
| 0 | Hook |
| 5 | Title |
| 7.6 | Farm |
| 13.6 | 5 years later |
| 19.6 | Ant-Man |
| 25.6 | Heist |
| 34.6 | Vormir |
| 40.6 | Hulk snap |
| 45.6 | Bomb |
| 50.6 | Big three |
| 57.6 | Portals ("ASSEMBLE" at 63.2) |
| 65.6 | Battle |
| 72.6 | "I am Iron Man" (snap at 75.8) |
| 78.6 | Farewell |
| 84.6 | Old Cap |
| 90.6 | End |

## Music
**Instagram:** `public/audio/chibi/bgm-eg-ig.wav`, all Silvestri tracks, all copyrighted.
- 0–57.6 s: "Main on End".
- At 57.3 s: "Portals", taken from 115.2 s of the track. Its 2:01.13 stab lands near "ASSEMBLE".
- At 78.4 s: the quiet opening of "Portals", taken from 22 s of the track and raised 8 dB.

The volume dips for Vormir and after Tony's snap.

**YouTube:** `bgm-eg-yt.wav`, not made yet.

## Narrated version (`ChibiEndgameNarrated`, 140.23 s)
The user's own take (`~/Downloads/Endgame_Recap_Final.mp3` → `recordings/chibi-endgame.mp3`, 152.4 s, Instagram only). The user asked for a fast, funny cut with the pauses removed.

**Voice** (`scripts/chibi/build-vo-eg.py`):
- `edit`: clicks muted (30), pause room tone −16 dB (82), and **pauses over 0.3 s shortened** to 0.28 s + 10 % of the excess. 60 cuts, −13.7 s, so 152.4 → 138.7 s. Every join is ≤ −52 dB; speech energy ratio 1.000. The cut list is in `recordings/chibi-endgame-cuts.json`. No stretch, no pitch change.
- YouTube: "follow" (raw 149.268–149.493) → "subscribe" from `recordings/dd-incursion-subscribe.m4a`.
- Then `process_voice.py chibi-endgame-{ig,yt} … --enhance --no-trim`, then `assemble` → `public/audio/chibi/vo-eg-{ig,yt}.wav` + `src/series/chibi/vo-eg.json`.

**Picture** (`src/series/chibi/ChibiEndgameVO.tsx`):
- The 16 scenes plus the Infinity War `SnapScene` as a "PREVIOUSLY..." flash (0–3.14 s, for "Thanos snap cheythathaanu nammal kazhinja video-il kandathu"). Retimed with warp anchors.
- Scene edits: eg1–3 now import `useT` from `./common` (warp-aware); `TitleEG` takes `almostAt` and `EndCardEG` takes `ctaAt`. The wordless cut is proven unchanged: 17 stills identical.
- Shot starts (s): flash 0, hook 3.14, title 12.75, farm 16.32, five 25.0, ant 31.8, heist 41.45, vormir 56.62, hulk 67.32, bomb 73.85, big3 80.7, portals 88.92 (ASSEMBLE at 98.75), battle 99.7, iron 107.65 (Tony's snap 117.25), bye 119.82, oldcap 122.43, end 132.0 (CTA 135.97).
- Gags: PREVIOUSLY..., OXYGEN: 1%, TIC-TAC-TOE CHAMPIONSHIP, UBER EXPRESS: 5 STARS + whoosh, *ALMOST, *WENT FOR THE HEAD, FAMILY PACK + burp, SMART HULK, RAT = MVP + squeak, AMERICA'S ASS + slidedown, MAMA'S BOY + slideup, OUCH., *THANKS, NEBULA, WORTHY!, scratch + crickets + *NOTHING HAPPENED, DATE: FINALLY DONE. Vormir, the portals and the farewell stay serious.

**Music** (`scripts/chibi/build-bgm-eg-vo.py`, ducked by `vo-eg.json`):
- Instagram: Avengers theme from 8 s → Silvestri "Portals" (stab at 121.0 s on "assemble") → 1.3 s hole after Tony's snap → the quiet opening of "Portals" from 22 s. All copyrighted.
- YouTube: Scott Buckley "Juggernaut" from 7.43 s → "Uprising" (stab at 127.0 s on "assemble") → "The Endurance" from 75 s.
  Credit: *Music: "Juggernaut", "Uprising" and "The Endurance" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*

**Render:**
```
npx remotion render src/index.ts ChibiEndgameNarrated out/chibi-endgame-narrated-<platform>.mp4 --props='{"platform":"<platform>"}'
node -e 'import("./scripts/voice/master.mjs").then(m=>console.log(m.master("out/chibi-endgame-narrated-<platform>.mp4")))'
```
