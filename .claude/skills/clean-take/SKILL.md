---
name: clean-take
description: Clean a raw voice recording against its script. Removes retakes and false starts (the user restarts a sentence from its first word after a mistake), filler sounds (aa/umm), noise bursts and dead air. Keeps the last complete take of every line and joins the pieces at quiet points so the result sounds natural and seamless. Use when the user gives a script plus a raw/long/messy recording and asks to cut, clean or edit the audio, remove mistakes or retakes, or "give back the updated audio".
---

# Clean a raw take

The user records in one go. When a word goes wrong, they stop and **restart the sentence from its first word**, so the raw file is much longer than the script. Your job is to return a take that has every script line once, in order, using the **last complete attempt** of each line. It must sound like a single natural read.

## Inputs
- **The raw recording.** Save it as `recordings/<id>-raw.<ext>`. Never overwrite the user's original.
- **The script.** Use one of:
  - `docs/script-<id>.md` (numbered Manglish lines)
  - a `.txt` the user pastes, one line per sentence, Manglish or Malayalam; save it in the scratchpad or `docs/`
  - the story `src/data/stories/<id>.json`

  Notes in `[..]` and the `/` `//` pause cues are ignored.

## Steps
1. **Analyse.** Run it in the background, since Whisper takes about 4 s per chunk on this CPU and a 3-min take takes about 5 min. Results are cached, so re-runs are instant.
   ```
   tools/tts-venv/bin/python -I scripts/voice/clean_take.py <id> recordings/<id>-raw.<ext> --script=<script>
   ```
   This writes `docs/take-edit-<id>.md` and `.json`. Every chunk gets a time, its Whisper text, the matched line, a score and one of these labels:

   | Label | Meaning | What happens |
   |---|---|---|
   | `keep` | matches the next part of the script | kept |
   | `retake` | an earlier attempt that a later restart redid | dropped |
   | `filler` | aa / umm / an unmatched tiny sound | dropped |
   | `noise` | no speech, or a stray blip | dropped |
   | `unknown` | speech that matches no line, possibly an ad-lib | **kept**, listed |
2. **Review the report yourself before rendering.** Malayalam Whisper is rough: it gets names and English words wrong, but the consonant skeleton matching handles most of it. Look at:
   - every `retake` whose note says **CHECK**: unmatched speech dropped inside a retake, or a restart with no pause to cut at
   - every `unknown`: is it an ad-lib (keep it) or a mumble ("sorry", "one more time")?
   - lines with coverage < 70 % or doubled > 30 % (⚠️ rows)
   - "redo may be shorter than the attempt it replaced": the last attempt might be the incomplete one

   Fix wrong calls with `--keep=a-b` / `--drop=a-b` (raw-take seconds). If a call is truly unclear, look at the energy and pitch around it, or listen with earshot (`find` / `describe` on that stretch). If it's still unclear, **ask the user** with the time and the Whisper text. Don't guess.
3. **Render and verify.**
   ```
   … clean_take.py <id> <raw> --script=<script> --render --preview [--keep=…] [--drop=…]
   ```
   - `recordings/<id>-edited.wav`: the edited **raw** take (no polish), the input for `npm run voice`.
   - `out/<id>-clean-preview.m4a`: the same take polished (`process_voice --enhance --df`), for the user to listen to on the phone.
   - It runs a second Whisper pass on the edited take; check that every line has coverage ≥ 60 %.
4. **QA before handing over.**
   - Every join level in the report's Joins table should be below −40 dB, ideally below −55. A join above −40 means the cut is in sound, so move it with `--drop`/`--keep` or ask.
   - Join pauses should sit around the take's own median, 0.25–0.7 s: no rushed joins, no dead gaps.
   - Run earshot `timeline` on the preview: no clicks or doubled words at the joins listed in "In output".
   - The length should be plausible: syllable rate around 6–8 syl/s overall.
5. **Hand over in a short message.** Include:
   - original length → edited length
   - how many retakes and fillers were removed
   - the preview path and the `recordings/<id>-edited.wav` path
   - any "ad-lib or mistake?" questions, with times and text
   - the `--keep/--drop` used, so the edit can be rebuilt

   If this take is for a video, continue with the normal workflow: `npm run voice -- <id> recordings/<id>-edited.wav …`. Pass `--clean-only` or other polish flags as usual, and nothing is processed twice because the edited file is still raw.

## Hard rules
- **Never time-stretch, pitch-shift or speed up the voice.** Only whole pauses and whole chunks are removed. The user hears stretching as robotic.
- **Cut only inside real pauses** (≥ 0.12 s), at the quietest 5 ms point, with 10 ms crossfades. A cut in connected speech sounds "stuck", and the user notices every time.
- **Remove a filler inside a sentence only when a pause separates it.** A filler glued to a word stays.
- **Never silently drop speech that matches no script line.** It may be an ad-lib; football-e01 lost one that way. It stays in and gets listed.
- **The s/sh/ch hiss belongs to a word, never to a pause.** The tool keeps 40 ms around every speech edge for this.
- Keep the user's natural pauses. Don't cap or tighten them unless asked: on deepavali, capping was rejected.

## Tuning knobs
- **`--tight`** is the user's preference for raw uncut takes. It caps every pause:
  - 0.5 s after a sentence
  - 0.35 s after a short line
  - 0.25 s inside a line

  Pauses that are already shorter stay exactly as recorded, and only silence from the middle of a long pause is removed. The ceilings live in `TIGHT_END/SHORT/INNER`.
- **`--split=t`** cuts a chunk at a measured quiet dip. Use it when a restart has almost no pause, for example a doubled word at the start of a line. Then `--drop` the bad half.
- **Two platform end lines in one take.** Render twice, each time with `--drop` on the other platform's line plus its leftover attempts, and `--keep` on its own short "thank you".
- **Loudness for standalone delivery:** stereo at −14 LUFS. ffmpeg reads a mono file 3 dB lower than it plays, and `-ac 2` lowers each channel by 3 dB, so measure after the conversion.
- `--pause=<s>` fixes the join pause when not using `--tight`; the default is the take's median.
- `MIN_PAUSE`, `EDGE`, `BLIP` are at the top of `scripts/voice/clean_take.py`.
- The work files are in `out/clean-take/<id>/`: `raw.wav`, `det.wav` (DeepFilterNet copy used for detection) and `asr.json` (Whisper cache, cleared automatically when the recording changes).
