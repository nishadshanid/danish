# Loki Season 1: narrated chibi recap

**Composition:** `ChibiLokiS1Narrated` (`src/series/chibi/ChibiLokiVO.tsx`), 143.5 s, 16 shots. It is narrated only; there is no wordless cut.

**Outputs:**
- `out/chibi-loki-s1-narrated-instagram.mp4`
- `out/chibi-loki-s1-narrated-youtube.mp4`

Both are mastered to −14 LUFS / −1.5 dBTP.

## Code
- **Cast:** `src/series/chibi/castLoki.tsx`. Our own designs on the shared rig:
  - Loki (TVA jacket), Mobius, Sylvie (open and hooded), Renslayer, a Minuteman, He Who Remains;
  - Kid, Classic and Boastful Loki;
  - props: Alligator Loki, Miss Minutes, Time Door, prune stick, dagger, Time-Keepers (robe → robot), the statue head.
  - Cast sheet composition: `ChibiLineupLoki`.
- **Sets:** `src/series/chibi/setsLoki.tsx`. Gobi, TVA office plus desk, Sacred Timeline, Time Theater, Lamentis, the Void, Alioth, the Citadel and the study.
- **Scenes:** `scenes/loki1-3.tsx`. They are written on output time: `useOT(id)` gives `t` = local time + `AT[id]`.
- **Shot starts:** `src/series/chibi/lokiTimes.ts`. Each shot is cut in the pause before its line, using the line map from Malayalam Whisper on the edited take (+0.4 s).

## Voice
- **Source:** `recordings/chibi-loki-s1.mp3`, the user's Instagram take, 155.4 s.
- **`scripts/chibi/build-vo-loki.py edit`:**
  - 39 clicks muted, 76 pauses lowered by 16 dB;
  - 55 pauses over 0.3 s shortened to 0.28 s + 10 % of the excess (−13.38 s), giving 142.0 s;
  - the cut list is in `recordings/chibi-loki-s1-cuts.json`.
- **Checks:** every join is −55.7 dB or quieter; the speech energy ratio is 1.000. No time-stretch or pitch change.
- **YouTube:** "follow" (raw 152.356–152.618 s) is replaced by "subscribe" from `recordings/dd-incursion-subscribe.m4a`. The YouTube track is +0.095 s longer.
- **Polish:** `process_voice.py chibi-loki-{ig,yt} … --enhance --no-trim`, then `build-vo-loki.py assemble`. This writes `public/audio/chibi/vo-loki-{ig,yt}.wav` and `src/series/chibi/vo-loki.json`.
- **CTA:** the CTA button appears at 139.38 s, on the spoken "follow" / "subscribe".

## Music
Built by `scripts/chibi/build-bgm-loki-vo.py`, which writes `public/audio/chibi/bgm-loki-vo-{ig,yt}.wav`. The bed is ducked under the voice and dipped to 0.6 under the Future shot.

| Version | 0–89.55 s (TVA half) | 89.55–136.05 s (Void half) | End card |
|---|---|---|---|
| **Instagram** | Natalie Holt, "TVA" | "Loki Green Theme", with its 1:45.88 accent on "Glorious purpose" (105.99 s) | "TVA" opening again |
| **YouTube** | Scott Buckley, "Eyes in the Void" | "The Summoning", with its 2:18.70 accent on "Glorious purpose" | "Eyes in the Void" opening again |

- **Instagram sources:** both tracks are in `music/doomsday/loki/` (see `src.txt`). They are copyrighted, so there is a claim risk.
- **YouTube sources:** CC BY 4.0. The credit must go in the description.

## Rebuild
```
python3 -I scripts/chibi/build-vo-loki.py edit
python3 -I scripts/voice/process_voice.py chibi-loki-ig recordings/chibi-loki-s1-instagram.wav --enhance --no-trim
python3 -I scripts/voice/process_voice.py chibi-loki-yt recordings/chibi-loki-s1-youtube.wav --enhance --no-trim
python3 -I scripts/chibi/build-vo-loki.py assemble
python3 -I scripts/chibi/build-bgm-loki-vo.py
npx remotion render src/index.ts ChibiLokiS1Narrated out/chibi-loki-s1-narrated-<platform>.mp4 --props='{"platform":"<platform>"}'
node -e "import('./scripts/voice/master.mjs').then(m=>m.master('out/chibi-loki-s1-narrated-<platform>.mp4'))"
```
