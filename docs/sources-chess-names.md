# Sources and rebuild: chess-names ("മൂർത്തി എടുത്തത് ആനയാണോ?")

## From the user
- `recordings/Chess/20261113_161619 (1).m4a` → `recordings/chess-names.m4a`: one clean take, 95.2 s, every line present, no retakes (checked with Malayalam Whisper per pause segment). The follow line is inside the take, so both platform versions use the same voice.
- `public/chess/The clip.mp4` (Jailer 2 chess scene, 10.8 s) → `public/chess/clip.mp4`: black bars cropped (720×534 → 1080×802), first 0.1 s and the last 1.2 s (a different scene) cut, sound levelled to −16 LUFS. Plays with its own sound in shot 1, no subtitle.
- `public/chess/Screenshot.jpg` (601×468) → `public/chess/up/Screenshot.png` (Real-ESRGAN, `scripts/upscale-photos.py`).

## Drawn in code
All chess pieces, boards, the Chaturanga army units, flags, gates and the map are drawn in `src/story/scenes/chess.tsx`. No AI footage, no 3D.

## Music (CC BY 4.0, Kevin MacLeod, incompetech.com)
- "Sneaky Adventure": hook and the names section, and again from the verdict to the end.
- "Dhaka": the history section (rewind → shuffled names).
Arranged by `scripts/make-bgm-chess-names.py` (re-run after any timing change). The engine silences the music while the movie clip plays.

Credit line for the description:
Music: "Sneaky Adventure" and "Dhaka" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/

## Sound effects
`public/audio/sfx/clack.wav` (wooden piece) and `rewind.wav` come from the earshot bank (`knock/wood`, `downlifter/tape`). The rest are the project's existing effects.

## Content notes
- The script says "ജയിലറിലെ"; the film is Jailer 2, so the on-screen tag reads JAILER 2.
- "യാനൈക്കായ് / രഥക്കായ്" (shot 9) are shown as scripted; not independently confirmed. Shot 10 (rook = യാന, bishop = മന്ത്രി) matches common Tamil usage.
- The names in the map shot (ചത്രംഗ്, ശത്രഞ്ജ്) are additions, not in the script.

## Rebuild
```
python3 -I scripts/voice/process_voice.py chess-names recordings/chess-names.m4a --enhance --df
python3 -I scripts/voice/sync_voice.py chess-names --cuts=2.535,5.698,9.422,11.060,15.167,18.315,25.738,30.723,34.930,40.520,43.662,46.970,49.885,53.512,56.745,60.107,64.670,69.172,72.312,74.415,79.445,82.712,87.227,91.272
python3 -I scripts/make-bgm-chess-names.py
npm run platforms -- chess-names youtube     # then: instagram
```
Event times inside each shot (`at`, `at2`, `ats` in `src/data/stories/chess-names.json`) were set by hand from the word timings in the take. Line starts come from measured pauses; words inside a phrase are estimated to about ±0.2 s.
`node scripts/qa-stills.mjs chess-names <dir> [fractions] [shots]` renders QA frames.
