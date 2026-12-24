# dd-doom-bandage: Doctor Doom's mysterious bandage, the Lost Family Theory (DOOMSDAY COUNTDOWN, day 18)

## Rebuild
1. `python3 -I scripts/doomsday/edit-dd-doom-bandage.py`: both platform takes (7 clicks muted, pause room tone −16 dB, no pause cuts; YouTube "follow" 51.775–52.10 → "subscribe").
2. `python3 -I scripts/voice/process_voice.py dd-doom-bandage-{ig,yt} recordings/dd-doom-bandage-{instagram,youtube}.wav --enhance --no-trim`
3. `python3 -I scripts/doomsday/build-dd-doom-bandage.py [instagram|youtube]`, render (`--concurrency=2`), then `master(file, {lufs: -12, tp: -1})`.

## Voice
- **Take:** `Doomsday/Doom Costume/Doom_Costume.mp3` (Instagram), 53.9 s, one clean read (Malayalam Whisper matched every line).
- **YouTube:** ASR reads "ചാനൽ സ്വര്ക്കിൽ ചെയ്യ…", which is the swapped word.

## Picture
- **No video hook (user):** a drawn opener, then the official 4K Doomsday final trailer (`trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4`).
- **The band:** on Doom's left upper arm.
  - Hall shot 83.79–85.92 (band at source 2340,1300; zoom 2.2, cx .609, cy 1.0, ring at 690,985).
  - Battlefield 138.22–140.39 (zoom 1.8; the camera pans, so no ring).
- **Other Doom shots:** lightning 95.09–96.26, masks 97.72–98.43 and 98.93–99.97, green hand 101.56–101.81, witches 85.92–86.67.
- **Drawn:** `DoomBoard` (`src/story/scenes/doomsdayDoom.tsx`, ddFull prop `doom`), with modes opener / theories / family / inside / link.
- **Poll:** the witch "suspects" board (COSTUME DETAIL vs DEEPER STORY, plus COMMENT).
- **Deep hit:** one, on THE LOST FAMILY THEORY.
- **Background (press):** the SDCC costume display showed the cloth band, and fans tie it to a lost wife and child (and the trailer's woman-and-child tapestry). Not confirmed by Marvel; the script says so.

## Music (user: Avengers/Doom theme on Instagram, copyright-free on YouTube)
- **Instagram:** Silvestri "The Avengers" from 0:15. No official Doom theme exists, only fan recreations. Copyrighted, so expect a claim.
- **YouTube:** Scott Buckley "Juggernaut" from 1:50.
  - Credit: *Music: "Juggernaut" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
