# dd-incursion-2: Incursion Part 2, "the price" (2026-11-25)

DOOMSDAY COUNTDOWN Short, day 23. It follows `dd-incursion` and covers:
- the 8-hour window
- Earth as the centre of a universe
- destroying one Earth
- the Illuminati
- why evacuating fails
- Secret Wars and Battleworld
- the fan theory: Tobey's Spider-Man vs the Fox X-Men

## Voice
- **Take:** `Doomsday/Incurion 2/Incursion_2.mp3` → `recordings/dd-incursion-2-instagram.mp3` (184.6 s, clean).
- **Length edit (user chose "drop one line + light trim", so the video stays a ≤3:00 Short):**
  - The line "Ithil paranja Battleworld-ine kurichu namukku detail aayi mattoru video cheyyaam" (120.23–123.12) is dropped.
  - Every pause longer than 0.35 s is shortened to 0.35 s.
  - The cut list is `scripts/doomsday/edits-dd-incursion-2.json` (25 cuts, 6.77 s), giving `recordings/dd-incursion-2-{instagram,youtube}-edited.wav` (177.7 s).
  - The builder's `M()` maps raw-take times through these cuts.
- **YouTube:** only "follow" (183.20–183.53) is swapped for "subscribe" from `recordings/dd-incursion-subscribe.m4a` (0.79–1.16), giving `recordings/dd-incursion-2-youtube.wav`.
- **Polish:** `process_voice --enhance`. DeepFilter was A/B'd with earshot and gave no gain, so it was skipped. The punch stage is in the builder, and the master is at −12 LUFS.

## Footage
- **Doomsday final trailer (4K):** planets, the Earth-wall, Avengers, Reed, Doom, and the X-Men (Cyclops, Gambit, Mystique, the blasts).
- **Tobey Maguire (widescreen frames):**
  - Sony Pictures India "Spider-Man 2 re-release trailer" (`7BK2Bg9liDk`). Its "re-releasing" text overlays sit outside the 2.39 crop.
  - Sony "Spider-Man 3 official trailer" (`e5wUilOeOmg`).
- **Fox X-Men (widescreen frames):**
  - Wolverine in the Weapon X tank (`wolverine/yt-HhojcbPz_aY`)
  - Magneto and Professor X from the X-Men: First Class trailer (`magneto-profx/yt-UrbHykKUfTM`)
- **Comics:** New Avengers Vol 3 #1 (Epting variant, the Illuminati) and Secret Wars (2015) #1, from the Marvel fandom wiki. Battleworld is drawn, because the wiki image was the wrong era.

## Music
- **Instagram:** Alan Silvestri, "Main on End" (Avengers: Endgame, Marvel Music `4B3gCHbDu94`), from 0 s. Copyrighted.
- **YouTube:** Scott Buckley, "Balefire" from 2:50.5, crossfading (1.5 s) at the fan-theory turn into "Eyes in the Void" from 2:34.8.
  - Credit: Music: "Balefire" and "Eyes in the Void" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0).

## Build
```
python3 -I scripts/doomsday/build-dd-incursion-2.py instagram|youtube
npx remotion render src/index.ts Story out/dd-incursion-2-<p>.mp4 --props=out/props/dd-incursion-2-<p>.json --timeout=180000 --concurrency=2 --crf=16
# master({lufs:-12,tp:-1.0}) via scripts/voice/master.mjs
```
Story schema limit: 15–180 s.
