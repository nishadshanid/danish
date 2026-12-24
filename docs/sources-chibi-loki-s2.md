# Loki Season 2 chibi recap (narrated): sources and rebuild notes

## Outputs
- `out/chibi-loki-s2-narrated-instagram.mp4`: Loki S2 score plus the "Karuppane Vaarumayya" hook and drop
- `out/chibi-loki-s2-narrated-youtube.mp4`: Scott Buckley "March of Midnight" + "The Summoning" (CC BY 4.0) plus the same song moments
- `out/chibi-loki-s2-narrated-youtube-safe.mp4`: Buckley only, with no Karuppu audio (a fallback if YouTube claims the song)

Composition: `ChibiLokiS2Narrated`, props `{ platform, safe }`, 148.91 s. Cast check: `ChibiLineupLokiS2`.

## Picture
- **Code:**
  - `src/series/chibi/ChibiLokiS2VO.tsx`;
  - shot starts in `lokiTimes2.ts`;
  - scenes in `scenes/lokiS2a-c.tsx`, written on output time with `useOT2(id)`.
- **New cast:** `castLoki2.tsx`, with LOKI_GOD, OB, OB_AUTHOR, TIMELY, B15, B15_DENTIST, DON and SYLVIE_MCD.
- **New sets:** `setsLoki2.tsx`, with the Loom + gantry, Threads, Workshop, BurgerJoint, Fair1893, Throne, TimeTree and StarSpace.
- **Song moments:** the song drop at 0.12 s (hook) and at MOCK_END = 126.40 s, where the user's mock "Ayya karuppare" ends. The tree shot starts there with a green flash instead of a wipe.
- **Date:** the take says "1883 Chicago"; the poster shows 1893 (the film's year).

## Voice
- **Source:** `recordings/chibi-loki-s2.mp3`, a copy of `~/Downloads/Loki_S2_Recap.mp3`. It is the user's Instagram take, 153.4 s.
- **`scripts/chibi/build-vo-loki2.py edit`:**
  - 48 clicks muted, 69 pauses lowered by 16 dB;
  - 45 pauses over 0.3 s shortened (−12.80 s), with the cut list in `recordings/chibi-loki-s2-cuts.json`;
  - the mock singing (raw 131.3–133.5) is kept untouched;
  - a 3.2 s song gap is inserted at raw 133.53;
  - YouTube: "follow" (raw 151.456–151.693) is replaced with "subscribe" from `recordings/dd-incursion-subscribe.m4a`.
- **Polish:** `process_voice.py chibi-loki2-{ig,yt} … --enhance --no-trim`, then `assemble`.
  - The lead is 4.0 s (a 3.6 s song hook + 0.4 s), so output time = edit time + 4.0.
- **QA:** the loudest join is −67.6 dB; the speech energy ratio is 1.000.

## Music (`scripts/chibi/build-bgm-loki2-vo.py`)
- **Karuppu song:**
  - `music/karuppu/8qu8xof6qWY.wav`, Sai Abhyankkar, "Karuppane Vaarumayya". It is copyrighted.
  - Its drop is at 63.97 s.
  - The hook plays 63.85→; the walk build runs from 115.3 s, so that the drop lands on 126.40.
- **Revision 1 (2026-12-09):** the user heard only the song; the first beds (Purpose Is Glorious / Emergent, ducked to 0.085) were inaudible pads. Story beds were replaced and DUCK raised to 0.18.
- **Instagram (Loki score, `music/doomsday/loki/`):** "TVA" 3.6–38.8 → "Chicago 1892" 38.8–75.4 → "Ascension" (1:49.97 stab on the boom) 75.4–115.3 → song → "Loki Green Theme" on the end card.
- **YouTube:** Buckley "March of Midnight" (0:18.4 → 3.6, then its 1:31 triumphant part from 60 s) → song → "The Summoning" end card.
- **YouTube-safe:** the same story bed, then "Emergent" for the walk; its 2:02.27 drop lands on 126.40 (+4 dB). Its 2:00.76 stab is the hook.
- **Credit for the YouTube description:** "Music: March of Midnight, The Summoning (and Emergent in the safe cut) by Scott Buckley, www.scottbuckley.com.au (CC BY 4.0)".
- **SFX:** `wahwah` only at "Did you cry?" on the end card. New earshot-bank takes: glitch, tapedown, thud, sparkle, paper, tick, marimba, blip, plop, swishsoft, whooshtight.
- **Music level:** in the composition, the hook and the song gap are lifted ×2.2, and the walk build swells ×1.5–1.6 under the voice.

## Rebuild
```
python3 -I scripts/chibi/build-vo-loki2.py edit
python3 -I scripts/voice/process_voice.py chibi-loki2-ig recordings/chibi-loki-s2-instagram.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-loki2-yt recordings/chibi-loki-s2-youtube.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-loki2.py assemble
python3 -I scripts/chibi/build-bgm-loki2-vo.py
npx remotion render ChibiLokiS2Narrated out/chibi-loki-s2-narrated-<name>.mp4 --props='{"platform":"youtube","safe":true}'
node -e "import('./scripts/voice/master.mjs').then(m=>m.master('out/chibi-loki-s2-narrated-<name>.mp4'))"
```
