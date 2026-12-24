# dd-trailer-top5: Avengers: Doomsday Final Trailer, top 5 moments (2026-11-23)

DOOMSDAY COUNTDOWN Short (day 25 on the strip; my guess from release 18 Dec). Full-screen clips (user: "maximum screenspace"), no stick figures, no mascot.

## Voice
- Takes: `Doomsday/Trailer/Trailer {Youtube,Instagram}.m4a` → `recordings/dd-trailer-top5-{youtube,instagram}.m4a`. The two are the same take (correlation 1.000) up to the CTA at about 118 s.
- Clean single pass, no retakes. Raw peaks touch 0 dBFS (process_voice warning); I heard no clipping in the analysis, but it is worth a listen.
- Polish: `python3 -I scripts/voice/process_voice.py dd-trailer-top5-{yt,ig} recordings/dd-trailer-top5-{youtube,instagram}.m4a --enhance --df`.
- Line map: `scripts/doomsday/cuts-dd-trailer-top5-{youtube,instagram}.json`.
  - Built from pauses (−40 dB) plus Malayalam Whisper per chunk.
  - The "w:" keys are word times from energy dips.
  - "And number one" is at 92.05 and "To me, my X-Men" at 94.15, with a 1 s pause between them.
- One edit: 2.9 s of silence inserted at 96.15 s (a −47 dBFS point, between two words), so Cyclops's real line can play. The voice is not stretched, and the speech energy ratio is 1.000. The builder writes the voice with the gap to `public/audio/narration-dd-trailer-top5-{yt,ig}-gap.wav`.

## Trailer clips (revision 1)
- Source: "Avengers: Doomsday | Final Trailer", Marvel Entertainment, YouTube `Wb8Tq_HD4E8`, **4K VP9** (3840×1608): `media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`. (Rev 0 used the 1440p AV1 stream, about 1.2 Mbps: soft once upscaled.)
- Every beat is a pre-baked 1080×1920 "reel" (540×960 for the comment tiles), made by `scripts/doomsday/cut-reels.py` from `scripts/doomsday/reels-trailer-top5.json`, which the builder writes into `public/doomsday/trailer-top5-4k/`.
  - Steps: crop with a pan expression, lanczos scale, light unsharp, then join the real shots.
  - Slow motion is motion-interpolated (minterpolate mci) and capped at ×1.3 (×1.35–1.45 on a few beats).
  - **There are never held frames** (rev 0 froze the last frame for up to 5.6 s; the user found the pauses distracting). A reel that is short of footage fails the build.
- In/out points come from the ffmpeg scene-cut list, and every reel was checked with start/mid/end frames. `freezedetect=n=0.002:d=0.25` passes on all 61 reels.
- Cyclops's line "To me, my X-Men.": trailer 140.90–143.35, written to `public/audio/dd-trailer-top5-cyclops.wav` (−15 LUFS). The BGM fades out under it (`clipAt`/`clipLen`).
- Old rev 0 clips (`clips-trailer-top5.json`, `public/doomsday/trailer-top5/`) are no longer used.

## Scene
`ddFull` in `src/story/scenes/doomsdayTrailer.tsx` provides:
- full-bleed cover crop with pan and push
- split screen with a VS badge
- rank slam that parks as a badge
- target rings, stamps and steel titles
- gold/scarlet tints and sparks
- the two-worlds incursion diagram
- the comment-picks grid
- a clip sound

The end card is `rcPlatform end`.

## Music
- **Main (theme):** Alan Silvestri, "The Avengers" (Marvel Music official audio, YouTube `XNCQZ0wxphY`), in `music/doomsday/avengers/`.
  - Plays from 0 s, so its loudest stretch (99.5–102.5) lands on the team charge right after the Cyclops clip.
  - The track ends at 118 s; its quiet intro (0–9 s) returns as a bed under the comment line and end card.
  - **Copyrighted:** expect a Content ID claim.
- **Backup (safe):** Scott Buckley "Uprising" (CC BY 4.0), from 27.7 s, so its 2:06.98 drop lands on the same charge.
  - Credit: Music: "Uprising" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0).
- SFX: one deep hit only (`jean/deep-3` on the #1 slam); the rest are light accents.

## Build
```
python3 -I scripts/doomsday/build-dd-trailer-top5.py youtube theme   # → id dd-trailer-top5
node scripts/render-platforms.mjs dd-trailer-top5 youtube
python3 -I scripts/doomsday/build-dd-trailer-top5.py youtube safe    # → id dd-trailer-top5-safe
node scripts/render-platforms.mjs dd-trailer-top5-safe youtube
```
Rev 1 order (user asked): Instagram first.
```
python3 -I scripts/doomsday/build-dd-trailer-top5.py instagram theme
npx remotion render src/index.ts Story out/dd-trailer-top5-instagram.mp4 --props=out/props/dd-trailer-top5-instagram.json --timeout=180000 --concurrency=2 --crf=16   # then master
```
Use concurrency 2 on this machine; at 4 the render was killed for low memory.
