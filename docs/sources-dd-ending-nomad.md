# dd-ending-nomad: sources and rebuild

Avengers: Doomsday ending explained, P1: who is Nomad? Short/Reel, 1080×1920, 2026-12-17.

## Rebuild
1. Take: `recordings/dd-ending-nomad-raw.m4a` (= ~/Downloads/Ending Explanation Short P1.m4a, 45.5 s, one clean read, Instagram wording with "follow").
2. `python3 -I scripts/doomsday/edit-dd-ending-nomad.py`:
   - scales the take by 0.84 (the AAC decode overshoots 0 dBFS, peak 1.13), mutes clicks (3), and lowers the room tone in pauses by 16 dB
   - YouTube: "follow" (raw 42.358–42.662) → "subscribe" (`recordings/dd-incursion-subscribe.m4a` [0.804:1.161]), level-matched, 6 ms fades; everything after shifts +0.053 s
3. `python3 -I scripts/voice/process_voice.py dd-ending-nomad-ig recordings/dd-ending-nomad-instagram.wav --enhance --df --no-trim` (and `-yt … youtube.wav`). The pause floor goes from about −53 to −76…−82 dB.
4. `python3 -I scripts/doomsday/build-dd-ending-nomad.py instagram|youtube` (reels, story, music, props).
5. `npx remotion render src/index.ts Story out/dd-ending-nomad-<platform>.mp4 --props=out/props/dd-ending-nomad-<platform>.json --concurrency=2 --timeout=180000`, then `master(file, {lufs: -12, tp: -1})` (scripts/voice/master.mjs).

## Line starts (raw take; checked with Malayalam Whisper on split windows)
0.14 warning · 3.86 skip · 6.16 who is Steve · 9.12 Nomad? (11.19 "vaa, nokkaam") · 12.49 1970s comics · 18.29 name change · 22.48 meaning · 24.81 fighting pits · 30.66 resistance · 35.33 Secret Wars (37.93 "wait cheyyaam") · 39.55 next video · 42.11 follow/subscribe line.
The cues inside a line (strike, flip, ticks, chips) are estimated from the syllable rate.

## Picture
- Board: `NomadBoard` (src/story/scenes/doomsdayNomadShort.tsx, ddFull prop `nomad`): warn, skip, who, stamp, cover, swap, dict, pit, versus, wait, next.
- Trailer (4K final trailer, media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4): Doom hall 83.79–85.92, Doom field 136.76–138.22, mask 98.93–99.97, Steve face 77.8–80.7, Steve 129.6–130.45, Steve with Thor 173.6–175.2. Stills: s-mask 99.4, s-steve 130.2.
- Endgame, Cap leads the charge: media-src/doomsday/cap-journey-2/L2NAh3CIdig.mkv 42.02–43.32, 43.52–44.47.
- Comic cover: public/doomsday/ending/comics/CaptainAmericaV1-180.jpg (Captain America #180, 1974, from the long ending video).
- The one deep hit is the boom on "NOMAD" (raw 10.0).

## Music
- Instagram: Alan Silvestri "Portals" (Avengers: Endgame), the closing statement, ending at 194.0 s of the track (last chord 190.6–193 on the end card).
- YouTube: Scott Buckley "Juggernaut" (CC BY 4.0), the last build, ending at 213 s of the track.
- Mix: bgmVolume 0.42, duck −13 dB.
