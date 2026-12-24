# dd-review-long: Avengers: Doomsday spoiler-free review (long YouTube video, 2026-12-17)

## Rebuild
1. Take: `~/Downloads/Doomsday Long.m4a` → `recordings/dd-review-long-raw.m4a` (6:56, one read, no CTA line).
2. Clean (script `docs/script-dd-review-long.txt`, which has C1–C7 removed):
   `tools/tts-venv/bin/python -I scripts/voice/clean_take.py dd-review-long recordings/dd-review-long-raw.m4a --script=docs/script-dd-review-long.txt --split=140.73,229.25,278.99,388.14 --keep=204.85-205.35 --drop=56.7-61.0,88.5-92.2,140.9-142.2,147.2-151.7,229.4-232.4,279.2-281.9,372.0-378.2,383.1-388.0 --tight --render --preview --no-verify`
   → `recordings/dd-review-long-edited.wav` (330.4 s). All 20 joins are at −73 dB or quieter.
3. Polish: `python3 -I scripts/voice/process_voice.py dd-review-long recordings/dd-review-long-edited.wav --enhance --df --no-trim`. DF at 40 dB made no measurable difference over 28, so the standard chain was kept.
4. Clips: `python3 -I scripts/doomsday/cut-dd-review-long.py` → `public/doomsday/review-long/` (official 4K final trailer, cut inside detected shot cuts with 0.1–0.15 s margins).
5. Story and music bed: `python3 -I scripts/doomsday/build-dd-review-long.py`.
6. Render: `npx remotion render src/index.ts Story out/dd-review-long-youtube.mp4 --props=out/props/dd-review-long-youtube.json --concurrency=3 --timeout=180000`, then master to −14 LUFS / −1.5 dBTP.

## Audio edits (raw-take seconds)
| Cut | Raw | What |
|---|---|---|
| retake | 56.62–61.07 | first try of "Actually Doomsday-ekkal valiya cinematic event ayirikkum Secret Wars" (redone at 65.8) |
| C1 | 88.47–92.26 | "Because I genuinely believe Secret Wars is going to be another level" |
| C2 | 140.78–142.35 | "Athu kidilan scenes ayirunnu ellam" |
| C3 | 147.13–151.81 | false start "So avide ninnum thanne … scale … pratheekshikkunne" |
| false start | 229.33–232.44 | "Athu already nammal Infinity War-ilum Doomsday-" (restarted as "…Endgame-ilum") |
| C4 | 279.06–282.04 | "enikku personally work akatha chila emotional scenes vannittundennu mathram" |
| C6 | 372.05–378.18 | "aa…", "hm", "Ennal overall" |
| C7 | 383.01–388.14 | "Athukondu mattullavarude reviews … anubhavicharika" |
| **kept** C5 | ~290.2 | "athoru ithu" is glued into the words around it (no pause), so cutting it would stutter |

The C7 join (output 320.86 s) starts right at "Just go and watch". It was checked by Whisper but is worth a listen.

## Picture
- Spoiler-free: only official trailer footage. That means the 4K final trailer clips plus the `before/doomsday-*` library, and Iron Man (2008) for the RDJ wipe.
- Boards: `rvBoard` (`src/story/scenes/doomsdayReview.tsx`). Its modes are stamp, meter, expect, bridge, pace, scale, lock, doom, morph, cast, balance, tech, credits, tip, verdict, end and film.
  - Board backgrounds are stills, so no clip is ever held on a frozen frame.
  - Film beats are each no longer than their clip.
- On-screen wording:
  - "Infintium" in the audio is shown as **INFINITY VISION** (Disney theatre certification, per the user).
  - The missing post-credit scene is hedged as "reported".
- No mascot (Doomsday series).
- In-chunk timings (subtitle and beat changes inside one Whisper chunk) are estimated from syllable position.

## Music
- Scott Buckley, "The Encounter" (intro) → "Balefire" from 0 at chapter 1 (CC BY 4.0).
- The bed dips to 60 % under Doom (2:14–2:57) and under the emotional section.
