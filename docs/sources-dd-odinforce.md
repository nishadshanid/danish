# dd-odinforce: "What is the Odin Force?" (DOOMSDAY COUNTDOWN, day 22)

**Builder:** `python3 -I scripts/doomsday/build-dd-odinforce.py [instagram|youtube]`, which writes `out/props/dd-odinforce-<platform>.json`. Render, then master at −12 LUFS / −1.0 dBTP.

## Voice
- **Take:** `Doomsday/Odinforce/Odinforce_Thor.mp3` → `recordings/dd-odinforce-instagram.mp3`. 143.3 s, clean, one take, ends with the follow line.
- **YouTube take:** `recordings/dd-odinforce-youtube.wav`.
  - The word "follow" (raw 141.625–141.940, just before the "ch" of *cheyyaan*) is replaced by "subscribe" from `recordings/dd-incursion-subscribe.m4a` (0.804–1.161 s). Cut points are the quietest 5 ms, the clip is level-matched, with 6 ms fades. The take ends up 0.042 s longer.
  - ASR of the seam reads "സ്സ്ക്രി ചെയ്യ…" ("subscribe cheyya…").
- **Processing:** `process_voice.py dd-odinforce-{ig,yt} … --enhance`, then the punch stage in the builder.
  - The processed voice runs 0.04 s ahead of the raw take.
  - The cuts files (`scripts/doomsday/cuts-dd-odinforce-*.json`) already hold processed times.
- **Line map:** Malayalam Whisper per pause chunk, plus energy-dip word times. The script is in `scratchpad/odin/words.py`.

## Footage
All trailers are official Marvel Entertainment uploads, downloaded to `media-src/doomsday/odinforce/`. Every reel was checked with a start/mid/end contact sheet and freezedetect, with no holds.

| Source | ID | Used as |
|---|---|---|
| Avengers: Doomsday final trailer (4K) | Wb8Tq_HD4E8 | full-screen: golden lightning 133.40–134.50 (only ~1.1 s exists, so it is replayed, never held); blue strikes 95–101; Thor face 124.7; Doom |
| "Thor Will Return" Doomsday teaser (4K) | 1clWprLC5Ak | full-screen: golden forest 36.7–38.9; Thor praying (one push-in, 39.4–56.6, crop cx ≈ .33); hands 56.95–59.9 |
| Thor (2011) trailer 1 | JOddp-nlNvQ | wide: Asgard, Odin on the throne, the hall |
| Thor (2011) trailer 2 | uHBnrJowBZE | wide: Odin helmet, Asgard |
| Thor: Ragnarok trailer | ue80QwXMRHg | wide: Bifrost lightning, glowing eyes, hammer |
| Avengers: Infinity War trailer | QwievZ1Tx-8 | downloaded, not used in the cut |
| Avengers: Endgame trailer | TcMBFSGVi1c | wide: Thor with blue lightning 94.9–96.25; still for the BLUE-WHITE panel |
| Endgame Encore trailer (4K) | L2NAh3CIdig | downloaded, not used |

- **Caution:** the Doomsday trailer at 91.64–92.28 (the "TDARK" segment in the top-5 builder) is **Scott Lang and Cassie**, not Thor. Don't use it for Thor.
- **Stills** in `public/doomsday/odinforce/`:
  - `p-thor.jpg`, `p-thor-gold.jpg` (Doomsday 134.3)
  - `p-doom.jpg` (84.5)
  - `p-odin.jpg` (Thor 2011, 72.9)
  - `p-thor-teaser.jpg` (teaser 46)
  - `p-thor-blue.jpg` (Endgame 95.6)

## Comics (Marvel fandom wiki)
- `odin.jpg`: Odin, from *Hulk vs. Thor: Banner of War Alpha* #1
- `thor353.jpg`: *Thor* #353 (Odin vs Surtur)
- `kingthor.jpg`: *King Thor* #1 (textless)
- `thor6-1.jpg`: *Thor* (2020) #1 (Cates)

## Music
- **Instagram:** Brian Tyler, "Thor: The Dark World" (score, YouTube `uUTwmRouPeE`) → `music/doomsday/odinforce/darkworld.wav`. It plays 0–91.5 s, then crossfades (1.5 s) back to 74.5 s to fill 145 s. It's copyrighted, so expect a claim.
- **YouTube:** Scott Buckley "Juggernaut" from 1:53.75 (its high section), crossfading 1.2 s before "Ini Doomsday-ilekku varaam" into "March of Midnight" from 1:44.
  - Credit: *Music: "Juggernaut" and "March of Midnight" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*

## Drawn
- `src/story/scenes/doomsdayOdinforce.tsx` (`OdinBoard`, through the ddFull prop `odin`):
  - orb (with warpAt)
  - abilities
  - scale
  - succession
  - price (Odinsleep)
  - lightning (blue vs gold; the one deep hit is on "golden")
- The ending poll reuses the witch `suspects` board: CAN THOR WIN? THOR / DOOM, plus COMMENT.
