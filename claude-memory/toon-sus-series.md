---
name: toon-sus-series
description: "Alternate-ending comedy cartoon series (name TBD); adult toon rig in src/series/toon; sample \"Doom looks sus\" sent 2026-12-23"
metadata:
  node_type: memory
  type: project
  originSessionId: f42c0c88-7c09-47fb-b2eb-628a8e7c6c18
  modified: 2026-12-23T13:23:56.327Z
---

**Idea (2026-12-23):** a "how it should have ended"-type comedy series in the user's own style; series name not decided. The user asked for one sample scene first.

**User's asks for the look:** characters "much more older", not chibi; more detail; talky parody-cartoon feel. Guest characters from other films can walk in (sample: Siya, Mammootty's smuggler from the Tamil film OM Chapter 1).

**User's choices for the sample:** speech bubbles first (Malayalam + small English), they record the lines after approving the look; vertical 9:16; Avengers side = Sam, Thor + Thunderbolts; ending gag = Doom pockets Thor's hammer.

**Code:** `src/series/toon/` — `ToonPuppet.tsx` (adult rig, reuses pose maths from `../chibi/rig.ts`), `ToonActor.tsx`, `castSus.tsx` (12 looks + Hammer prop), `setsSus.tsx`, `toonFx.tsx` (camera with parallax, SpeechBubble, NameCard, Iris), `scenes/sus.tsx`, compositions `ToonSus` and `ToonSusLineup`. Render: `node scripts/toon/render.mjs ToonSus out/toon-sus-sample.mp4` (renders, masters, removes the bundle).

**My guesses, not confirmed:** Siya's look (white shirt, veshti, gold, tinted glasses; no reference photo found); "therikkithu siya entry" read as a mass-entry catchphrase ("Therikkuthu").

**Feedback (2026-12-23):** after the sample the user asked for a more parody-cartoon face and hand style and said "give me the image first, the characters" (show a character still before any motion or scene work). The v2 code-drawn sheet (`Toon2.tsx`, `castSus2.tsx`, `out/toon-sus-cast-v2.jpg`) was rejected: the faces "don't have any match" to the intended characters. The user then asked for a prompt to generate the character art in another image model. I gave a generic style prompt (body sheet + faces/hands sheet) with the character line left for them to fill in. My reading: stop redrawing faces in code for this series; wait for their images. Later the same day: the user rejected the invented spoof names ("remove the thambi and all"), wants **one character at a time** starting with the muscular one with stronger facial expressions, generated in Google Flow; chose that I animate here in code (I can't connect to Adobe Express). `docs/toon-character-prompts.md` now holds only a body prompt + expression-sheet prompt with a blank `Character:` line that the user fills in.

**Verdicts (2026-12-23, evening):** the user said v1 (`out/toon-sus-cast.jpg`) "was much better" and the muscular sketch (`ToonMuscleSheet`) was "utter waste". Decision: I draw in code, v1 proportions with much more detail (muscles etc.), **one character at a time, each image = full body + expressions**, starting with Thor. So the Google Flow route is dropped unless they raise it again.

**Detailed rig:** `ToonDetail.tsx` (`ToonD`, `DLook`: muscle-profile limbs, limb bands, structured head, jaw drop, roar/laugh mouths) on the v1 skeleton; `castThor.tsx` (`THOR_D`, `hammerHeld`); sheet `ToonThorSheet` → `npx remotion still src/index.ts ToonThorSheet out/toon-thor-sheet.jpg --scale=2`. Siya reference photos saved in `reference/toon/` (siya.webp, siya-2.jpg).

**Siya (2026-12-23):** the user said "now do siya" right after the Thor sheet without commenting on Thor (my reading: Thor look accepted for now, not explicitly approved). `castSiya.tsx` (`SIYA_D`, `pocketHeld`, `flags.specs` slides the sunglasses down) drawn from the two posters: swept dark hair, full beard, gold square aviators, loose grey linen shirt with rolled sleeves, gold chain, watch/bracelet, brown trousers. Sheet `ToonSiyaSheet` → `out/toon-siya-sheet.jpg`.

**Siya fix + Doom (2026-12-23/24):** user asked to trim Siya's beard and moustache to match the poster (done: short jaw-hugging beard, moustache to the mouth corners). Then "now do doom": `castDoom.tsx` (`DOOM_D`) from the stained-glass Doomsday poster: hood with dark lining, riveted steel mask whose eye slots and mouth grille act, cowl with disc clasps + chain (`front` hook), quilted tunic, belt, robe, plate limbs. Rig gained `helmet`/`face`, `front`, `bulk`, hand `"none"`, `bands.foreL`. Sheet `ToonDoomSheet` → `out/toon-doom-sheet.jpg`.

**Reed (2026-12-24):** `castReed.tsx` (`REED_D`) from the First Steps art: swept dark hair, grey temples, moustache + stubble, blue ribbed suit, white collar/yoke, "4" emblem, white gloves and boots (blue team suit chosen over the white jacket of the Doomsday poster; my choice). Rig gained `armLen` for the stretch. Sheet `ToonReedSheet` → `out/toon-reed-sheet.jpg`. Sheets for Thor/Siya/Doom re-rendered pixel-identical after the rig edits.

**Sam (2026-12-24):** `castSam.tsx` (`SAM_D`, `shieldHeldD`, `flags.wings`) from the Brave New World / Doomsday art: close crop, goatee, navy suit with star + chest wings, red shoulders, belly stripes, silver gauntlets, red gloves/boots, no cowl. Sheet `ToonSamSheet` → `out/toon-sam-sheet.jpg`.

**Status:** Thor, Siya, Doom, Reed, Sam sheets sent (the five speaking roles of the scene); the user moves on to the next character without comment when a look is acceptable. Next: any other cast the user names, then re-cast the scene with the approved looks, voice recording, series name, title card, CTA. v1 sample `out/toon-sus-sample.mp4` unchanged. Related: [[chibi-recap]].


**2026-12-24 — v2 scene built.** User asked for the video with the detailed cast, "plan properly", and **no dialogue text on screen**; chose "dub later" (I animate on estimated line timings, they record after watching, I re-time) and "draw the rest of the cast first".
- Seven more looks in `src/series/toon/castTeam.tsx` (Sue, Johnny, Ben, Yelena, Bucky, Red Guardian, Walker), sheets via shared `ToonSheet.tsx` + `ToonTeamSheets.tsx` → `out/toon-<name>-sheet.jpg`. Not yet reviewed by the user.
- Scene `scenes/sus2.tsx` + `ToonSus2.tsx` (comp `ToonSus2`, 45.5 s) → `out/toon-sus-v2.mp4`; stage wrapper `ToonActorD.tsx`; line timings in `LINES2`, cuts in `CUT2`. v1 scene untouched.
- `node scripts/toon/stills.mjs <outDir> <scale> <Comp[@frame]>…` renders many stills from one bundle (JPEG quality differs from `npx remotion still`, so use the CLI for pixel-identical comparisons).
- Awaiting: user review of video + seven sheets, then their voice recording for the re-time.
