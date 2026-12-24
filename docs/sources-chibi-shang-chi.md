# Chibi recap: Shang-Chi and the Legend of the Ten Rings (narrated)

**Outputs:** `out/chibi-shang-chi-narrated-instagram.mp4` and `out/chibi-shang-chi-narrated-youtube.mp4` (130.9 s, 1080×1920, mastered to −14 LUFS / −1.5 dBTP).

## Voice
- **Source:** `recordings/chibi-shang-chi.mp3`, a copy of `Doomsday/ShangChi/ShangiChi Recap Final.mp3` (142.8 s). Malayalam Whisper found no retakes.
- **Build:** `python3 -I scripts/chibi/build-vo-shangchi.py`. It runs in this order:
  1. **edit:**
     - clicks muted, pauses −16 dB;
     - 45 pauses trimmed: over 0.3 s → 0.28 + 0.1 × excess, cut at quiet points with 10 ms crossfades;
     - for YouTube, "Follow" (140.00–140.615 in the raw take) is swapped for "Subscribe" from `recordings/dd-incursion-subscribe.m4a` [0.804:1.161].
  2. **polish:** `process_voice.py --enhance --no-trim`, run as `chibi-shangchi-ig` / `chibi-shangchi-yt`.
  3. **assemble:** LEAD 0.4 s, 1 s tail.
- **Outputs:**
  - `public/audio/chibi/vo-shangchi-{ig,yt}.wav`;
  - `src/series/chibi/vo-shangchi.json`, the 10 fps ducking envelope;
  - `recordings/chibi-shang-chi-cuts.json`, the cut list.
- No time-stretch and no pitch shift; the voice is only cut inside silence.

## Picture
- **Composition:** `ChibiShangChiNarrated` (prop `platform`), plus the cast sheet `ChibiLineupShangChi`.
- **Code:**
  - `src/series/chibi/ChibiShangChiVO.tsx`;
  - `castShangChi.tsx`, `setsShangChi.tsx`, `scenes/shangchiA-C.tsx`;
  - `shangchiTimes.ts` holds the shot starts (`AT`) and word times (`W`) on the output timeline.
- **Estimated word times** (placed by analysis): "love" ≈ 23.1, "karaoke" ≈ 50.8, "family reunion" ≈ 79.3. The "boom" onset is 117.72.

## Music
- **Build:** `scripts/chibi/build-bgm-shangchi-vo.py` writes `public/audio/chibi/bgm-shangchi-vo-{ig,yt}.wav`.
- **Mix:** the music is ducked under speech: OPEN 0.3, DUCK 0.18.
- **Instagram:** Joel P. West, *Shang-Chi and the Legend of the Ten Rings* (Original Score), Marvel Music. Files are in `music/doomsday/shangchi/` (see `src.txt`). The cue order is:
  1. Xu Shang-Chi (theme);
  2. Revenge;
  3. Stay in the Pocket;
  4. Is This What You Wanted? (its stab lands on the dragon rise at 102.2 s);
  5. the theme again for the "boom" at 117.72 s and the end card.

  Copyrighted: Instagram only.
- **YouTube:** Scott Buckley, licensed CC BY 4.0. The tracks, in order: Eyes in the Void, Juggernaut, Balefire, The Endurance, The Summoning.
  - **Credit line:** "Music: Eyes in the Void, Juggernaut, Balefire, The Endurance, The Summoning by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0".

## SFX
- From the `public/audio/sfx/chibi/` bank.
- `wahwah` is used once only, on the "no wedding ring" gag (shot 3).
- Wipe sounds rotate through whip / swishsoft / stick / whooshtight / swish.

## Rebuild
```
python3 -I scripts/chibi/build-vo-shangchi.py
PYTHONPATH=tools/pylib python3 -I scripts/chibi/build-bgm-shangchi-vo.py
npx remotion render ChibiShangChiNarrated out/chibi-shang-chi-narrated-instagram.mp4 --props='{"platform":"instagram"}'
npx remotion render ChibiShangChiNarrated out/chibi-shang-chi-narrated-youtube.mp4 --props='{"platform":"youtube"}'
node -e "import('./scripts/voice/master.mjs').then(m=>m.master('out/chibi-shang-chi-narrated-instagram.mp4'))"   # and youtube
```
