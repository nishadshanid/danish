# dd-incursion: "What is an Incursion?" (2026-11-24)

DOOMSDAY COUNTDOWN Short, day 24 on the strip (24 days to 18 Dec). It explains incursions with trailer clips and drawn multiverse diagrams. There is no mascot and no stickman.

## Voice
- **Take:** one take, `Doomsday/Incursion/Incursion Instagram.mp3` → `recordings/dd-incursion-instagram.mp3` (115.8 s, clean, no retakes). It ends with "Athuvare channel follow cheyyan marakkanda. Thank you."
- **YouTube take:** `recordings/dd-incursion-youtube.wav` is the same take with only the follow phrase (112.25–114.14) replaced by `Doomsday/Incursion/Channel Subscribe.m4a` ("Athuvare channel subscribe cheyyan marakkanda", 0.33–2.21 s).
  - The joins sit in the pauses (cut at 112.09 / 114.29, clip from 0.15 s), with 20 ms fades.
  - Both recordings measure −21.3 LUFS raw, so no level change was needed.
  - "Thank you" comes from the main take in both versions.
- **Polish:** `process_voice.py dd-incursion-{ig,yt} … --enhance --df` (−16 LUFS). The timing is unchanged; only the trailing silence is trimmed.
- **Line map:** `scripts/doomsday/cuts-dd-incursion-{instagram,youtube}.json`.
  - Pauses come from silencedetect −40 dB. Each chunk was checked with Malayalam Whisper (vrclc/Whisper-small-Malayalam, via `tools/tts-venv`).
  - The "w:" word times come from energy dips.
  - "Avengers / X-Men / Fantastic Four" are at 95.42 / 96.04 / 96.54.

## Clips
All are cut by `scripts/doomsday/cut-reels.py` from the spec `scripts/doomsday/reels-incursion.json` (the builder writes it) into `public/doomsday/incursion/`.

- **Avengers: Doomsday Final Trailer** (Marvel, YouTube `Wb8Tq_HD4E8`, 4K): `media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`, shown full-screen 1080×1920.
- **Doctor Strange in the Multiverse of Madness:** official trailer `aWzlQ2N6qqg` and teaser `Rt_UqUm38BI` (Marvel), in the best available 1080p (format 616), at `media-src/doomsday/incursion/*-hq.mp4`.
  - The picture area is 1920×804 (`srcBox`, letterboxed).
  - It is shown as a 1080×452 widescreen frame over a blurred copy of itself (`wide` beat). A 9:16 crop would be a 2.4× upscale, which would look soft (the user's quality complaint on dd-trailer-top5).
- **Clea post-credit scene:** there is no official upload. The source is a 4K HDR fan-channel clip (`TvSIxHWctZI`), tonemapped (zscale + hable) to `media-src/doomsday/incursion/clea-sdr.mp4`, which covers original 13.0–37.5 s.
- `cut-reels.py` gained per-reel `src` / `srcSize` / `srcFps` / `srcBox`.

## Drawn scenes
`Multiverse` (`src/story/scenes/doomsdayIncursion.tsx`), used through the ddFull prop `multi`. Modes:
- `many`: universe field, with tags OWN REALITY / TIMELINE / HEROES
- `boundary`: two universes collide; the one deep hit, `boom`
- `fall`: one falls into the other, ending on "BOTH DESTROYED"
- `scale`: planet ✕, city ✕, whole universe
- `storm`: several incursions at once

ddFull also gained `wide` beats (the widescreen flashback frame).

## Music
- **Instagram:** Alan Silvestri, "Portals" (Avengers: Endgame; Marvel Music official audio `gTyE3geyRmk`), from 25.36 s. Its 2:01.13 "assemble" stab lands on "Avengers" (95.77 s in the video). Copyrighted: expect a claim.
- **YouTube:** Scott Buckley, "Balefire" (CC BY 4.0), from 2:55.0. The user asked for "a high moment from the starting itself".
  - 175–295 s is one unbroken heroic stretch (−15 → −10 LUFS), with a stab at 2:58.78 on "What is an incursion?" (3.8 s) and its loudest part (4:35.5) on Doom (about 100.5 s).
  - The first pick, "Eyes in the Void", only got big from 95 s on.
  - Credit: Music: "Balefire" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0).
- Both are levelled to −18 LUFS before the mix (bgmVolume 0.5, duck −12 dB).

## Build
```
python3 -I scripts/doomsday/build-dd-incursion.py instagram   # writes story + out/props/dd-incursion-instagram.json
npx remotion render src/index.ts Story out/dd-incursion-instagram.mp4 --props=out/props/dd-incursion-instagram.json --timeout=180000 --concurrency=2 --crf=16
# then master: node -e 'import("./scripts/voice/master.mjs").then(m=>console.log(m.master("out/dd-incursion-instagram.mp4")))'
```
YouTube is the same with `youtube`.
