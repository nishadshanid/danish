# dd-bnd-postcredit: the new post-credit scene in the Brand New Day re-release (DOOMSDAY COUNTDOWN, day 15)

## Rebuild
1. `python3 -I scripts/doomsday/edit-dd-bnd-postcredit.py`: raw take → `recordings/dd-bnd-postcredit-{instagram,youtube}.wav`.
2. `python3 -I scripts/voice/process_voice.py dd-bnd-postcredit-{ig,yt} recordings/dd-bnd-postcredit-{instagram,youtube}.wav --enhance --df --no-trim`
3. `python3 -I scripts/doomsday/build-dd-bnd-postcredit.py [instagram|youtube]`
4. `npx remotion render src/index.ts Story out/dd-bnd-postcredit-<platform>.mp4 --props=out/props/dd-bnd-postcredit-<platform>.json --concurrency=2 --timeout=180000`, then `master()` (−14 LUFS / −1.5 dBTP).

## Voice
- **Take:** `Doomsday/BND PCS/BND_PCS.mp3` (copy: `recordings/dd-bnd-postcredit-raw.mp3`), 70.8 s, one clean read that holds both end lines. Chunk transcript: `docs/take-edit-dd-bnd-postcredit.md` (its "retake" labels are wrong; nothing was a retake).
- **Instagram (65.4 s):** everything up to "…channel follow cheyyaan marakkanda" (ends 56.095), the link-in-bio lines (58.65–66.0), "Thank you" (69.83).
- **YouTube (65.2 s):** main part to 53.3, then "more Doomsday content-inu channel subscribe cheyyaan marakkaruthu" (56.095–58.25), the link-in-bio (giveaway) lines (58.65–66.0, added on the user's request 2026-12-03), "Thank you".
- **Dropped from both:** the mixed line "So channel follow cheyyaanum YouTube channel subscribe cheyyaanum marakkaruthu" (66.8–69.6).
- The follow and subscribe sentences run together with no pause; the split at 56.095 is the quietest 5 ms point, checked by ASR on both sides.
- No pause cuts, no time-stretch. Raw cue times are in the builder (`say(key, raw, …)`).

## Picture
- **No leaked video.** News sites carry only official promo images; the leak frames exist only in embedded X posts, which were not fetched.
- **Optional leak stills:** put `a.jpg` (Strange enters), `b.jpg` (Strange and Wong talk), `c.jpg` (green breach) in `Doomsday/BND PCS/leak/` and rebuild. They replace beats b3-1, d1-1 and d2-2 as framed stills labelled "LEAKED SCENE".
- **Strange, Wong, the Sanctum:** Doctor Strange in the Multiverse of Madness official trailer `aWzlQ2N6qqg` ("mt") and teaser `Rt_UqUm38BI` ("mq"), as widescreen frames. Shot ranges are named constants in the builder.
- **Doom:** official 4K Doomsday trailer `Wb8Tq_HD4E8`, full screen.
- **Opener still:** official Brand New Day promo image (`public/doomsday/bnd-postcredit/bnd-key.jpg`).
- **Drawn:** `BndBoard` (`src/story/scenes/doomsdayBnd.tsx`, ddFull prop `bnd`, mode `list`): portrait cards with TAKEN / NEXT / NOW marks. Portraits from `media-src/doomsday/portraits/mcu/`.
- **Poll:** witch "suspects" board (THOR? / SPIDER-MAN?, COMMENT).
- **Both versions:** follow / subscribe shot, then the site home recording in the phone (`site-tour/home`) for the link-in-bio lines.
- **Deep hit:** one, on DOOM entering.
- **Lesson:** the 10-column 1 fps sheet was misread by one row (10 s); probe exact frames before trusting a sheet time.

## Facts (press reports of the leak, not confirmed by Marvel or Sony)
- Re-release "(Brand New) Brand New Day", about 10 min of new footage, US 4 Dec 2026; the scene leaked from early overseas screenings.
- Wong in the Sanctum; Strange arrives from the Mirror Dimension; "Banner, Captain Marvel, and me"; the Sanctum is not strong enough; green glow, Doom breaks in.
- Hulk and Scarlet Witch being taken come from reports of the Endgame Encore and VisionQuest post-credit scenes.
- Sources: Kotaku, Reactor, GamesRadar, SuperHeroHype, ComicBookMovie, ComingSoon (2–3 Dec 2026).

## Music
- **Instagram:** Michael Giacchino "The Master of the Mystic End Credits" (Doctor Strange) from 0:19. Copyrighted, so expect a claim.
- **YouTube:** Scott Buckley "Balefire" from 2:55.
  - Credit: *Music: "Balefire" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)*
