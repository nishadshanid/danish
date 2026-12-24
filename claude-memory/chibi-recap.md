---
name: chibi-recap
description: "Chibi cartoon movie recap (The Avengers 2012) — code-drawn SVG puppet rig, wordless + Malayalam-narrated versions, look test stage"
metadata:
  node_type: memory
  type: project
  originSessionId: 49dd9f6c-40c1-4536-b26e-cd68ef92fe69
  modified: 2026-11-30T11:30:24.146Z
---

**What the user asked (2026-11-30):** "a recap like the reference". The reference is `~/Downloads/reference.mp4`: a 70 s wordless chibi cartoon of Fantastic Four, with icon speech bubbles, music + SFX and a letterbox. The folder `Doomsday/Movie Recap Reference/` was empty.

**User's choices:**
- Movie: **The Avengers (2012)**.
- Format: full 9:16, about 60–90 s.
- Versions: **both** a wordless and a Malayalam-narrated version, then they keep whichever works better.

**Code** (`src/series/chibi/`):
- `rig.ts`: poses, `poseAt` / `tw` / `pick` tracks, `walk`.
- `Puppet.tsx`: the SVG rig, with expressions and blink.
- `cast.tsx`: 13 characters plus held props (shield, hammer, sceptre, bow, repulsor).
- `Actor.tsx`: places a puppet on stage.
- `fx.tsx`: Bubble with icons, Burst, SpeedLines, Dust, PlaceTag, Glow.
- `sets.tsx`: PaintSky, Stuttgart, Cam.
- `scenes/stuttgart.tsx`.
- Compositions: `ChibiLineup` (cast sheet) and `ChibiTest`.

**SFX:** earshot bank renders in `public/audio/sfx/chibi/`.

**Look test sent 2026-11-30:**
- `out/chibi-test-stuttgart.mp4` (10.5 s, Avengers theme 20–31 s, −12 LUFS)
- `out/chibi-avengers-cast.png`

**Full wordless version (2026-11-30):** the user said "go ahead with the full wordless version" after the look test.
- Composition `ChibiAvengers2012` (`ChibiRecap.tsx`): 13 beats, 91.7 s.
- Scenes are in `scenes/{opening,stuttgart,fights,battle,ending}.tsx`.
- YouTube rendered: `out/chibi-avengers-2012-youtube.mp4`, music Buckley Uprising from 73.5 s, −12.6 LUFS.
- Instagram (Avengers theme) waits for approval.
- Notes and the rebuild recipe are in `docs/sources-chibi-avengers-2012.md`.
- QA tool: `scripts/chibi/stills.mjs`.

**Next:** if the user wants changes, change only those; then render Instagram and write the Manglish script for the narrated version. (Older note: the plan for the remaining beats (plan: `~/.claude/plans/doomsday-movierecapreference-in-this-fo-zazzy-beaver.md`), then write the Manglish script for the narrated version.

**Infinity War (2026-11-30):** a second chibi recap, also wordless.
- The user first asked for a Manglish narration script (`docs/script-chibi-infinity-war.md`, Instagram version). Then they said "render the instagram version of avengers infinity war" and chose "wordless".
- Composition `ChibiInfinityWar`, 96.1 s. Cast in `castIW.tsx`, sets and the `Dusting` effect in `setsIW.tsx`, scenes in `scenes/iw1-3.tsx`.
- Instagram render: `out/chibi-infinity-war-instagram.mp4`. Music: Avengers theme until the snap, then silence, then Portals.
- The YouTube version needs a copyright-free bed (`bgm-iw-yt.wav`, not made yet).
- Notes: `docs/sources-chibi-infinity-war.md`.
- The Avengers 2012 Instagram version is still not rendered.

**Endgame (2026-11-30):** the user said "give me for endgame also", meaning the same wordless Instagram video.
- Composition `ChibiEndgame`, 95.6 s. Cast in `castEG.tsx`, sets in `setsEG.tsx`, scenes in `eg1-3.tsx`.
- Instagram render: `out/chibi-endgame-instagram.mp4`.
- Notes: `docs/sources-chibi-endgame.md`.
- The YouTube beds for Infinity War and Endgame are still to be made.

**Avengers 2012 narrated version (2026-12-02):** the user recorded the narration (one take holding both the Follow and Subscribe lines) and asked for enhanced voice, MCU music on Instagram, copyright-free on YouTube, and "a little bit funny" with funny SFX.
- Composition `ChibiAvengers2012Narrated` (`ChibiRecapVO.tsx`), 139 s. Scenes are retimed to the voice with `warp.tsx` anchors, not rewritten; the wordless cut stays identical.
- User chose: **no captions** on the chibi recap, and the "90 seconds" line turned into a joke ("*ALMOST").
- Voice: `--enhance --no-trim`; `scripts/chibi/build-vo-av2012.py` makes one track per platform by dropping the other platform's line.
- Funny SFX are synthesised by `scripts/chibi/make-funny-sfx.py` (boing, slide whistle, scratch, wahwah, crickets, squeak, birdie, burp).
- Renders: `out/chibi-avengers-2012-narrated-{instagram,youtube}.mp4`. Rebuild notes in `docs/sources-chibi-avengers-2012.md`. Waiting for the user's verdict.

**Infinity War narrated (2026-12-04):** user pasted their own (funnier) script + Instagram-only take `Doomsday/Infinity War/Infinity_War_Recap.mp3`; asked for MCU music on IG, copyright-free on YT, enhanced voice, follow→subscribe for YT.
- Composition `ChibiInfinityWarNarrated` (`ChibiInfinityWarVO.tsx`), 137.15 s; title shot moved first (the take opens with it). IW scenes now import `useT` from `scenes/common.tsx` (warp-aware).
- Voice: `scripts/chibi/build-vo-iw.py edit|assemble` (clicks muted, pauses −16 dB, subscribe swap) + process_voice `--enhance --no-trim`. Beds: `scripts/chibi/build-bgm-iw-vo.py` (IG theme→Portals, YT Juggernaut→The Endurance).
- Renders `out/chibi-infinity-war-narrated-{instagram,youtube}.mp4`; notes in `docs/sources-chibi-infinity-war.md`. Waiting for the user's verdict.

**Lessons:**
- Chibi arms are short: arms raised over the head hide behind the head, so use V-shaped poses.
- At camera zoom 1.2 or more, keep actors within x 250–860.

**Endgame narrated version (2026-12-08):** `ChibiEndgameNarrated` (`ChibiEndgameVO.tsx`), 140.2 s, built the same way as the Infinity War narrated cut.
- **Ask:** the user asked for it fast and funny, with the pauses cut. Their words: "audio content have soo many pauses may be, cut that".
- **Pause trimming:** `build-vo-eg.py` trims every pause over 0.3 s to 0.28 s + 10 % of the excess, so 152.4 → 138.7 s. This was asked for this time; see [[feedback-fast-pacing]], where they had rejected pause capping on deepavali.
- **Opening:** the IW `SnapScene` plays as a "PREVIOUSLY..." flash.
- **Music:** the stab lands on "assemble" (IG Portals at 121.0 s; YT Uprising at 127.0 s).
- **Status:** both versions rendered; waiting on the user's verdict. Notes in `docs/sources-chibi-endgame.md`.

**Loki S1 narrated (2026-12-08):** `ChibiLokiS1Narrated` (`ChibiLokiVO.tsx`), 143.5 s, narrated only (no wordless cut).
- **New code:** cast `castLoki.tsx`, sets `setsLoki.tsx`, scenes `loki1-3.tsx`. Scenes are written straight on output time (`lokiTimes.ts` + `useOT`), with no warp.
- **Voice:** the user chose to trim pauses like Endgame. `build-vo-loki.py` takes the take from 155.4 to 142.0 s.
- **Music:**
  - IG: Natalie Holt "TVA", then "Green Theme" (in `music/doomsday/loki`, downloaded with `tools/ytdlp`; the system yt-dlp gets 403).
  - YT: Buckley "Eyes in the Void", then "The Summoning".
- **Lesson:** at the default zoom the actors read small. Use Cam z ≈ 1.25–1.35 with oy ≈ 1450 for floor shots.
- **Status:** notes in `docs/sources-chibi-loki-s1.md`. Waiting on the user's verdict.

## Loki S2 narrated (2026-12-09)
- **Build:** `ChibiLokiS2Narrated` (props platform + safe), with `castLoki2` / `setsLoki2` / `scenes/lokiS2a-c`. Notes are in `docs/sources-chibi-loki-s2.md`.
- **User asked for** the "Karuppane Vaarumayya" song (Sai Abhyankkar, from Karuppu):
  - as a 3–4 s hook, with Loki walking to the Loom;
  - as the ending high moment, where their own mock singing "Ayya karuppare" hands into the real drop.
  - The song is in both the IG and YT versions, plus a YT-safe copy that uses Buckley only.
- **How:** the voice edit keeps the mock singing intact and inserts a 3.2 s gap after it. The song's pre-drop build is lined up so the drop lands exactly at the end of the mock singing.
- **Status:** rendered, waiting on the user's verdict.

## Shang-Chi narrated (2026-12-10)
- **Build:** `ChibiShangChiNarrated` (prop: platform), with castShangChi / setsShangChi / scenes/shangchiA-C and the `shangchiTimes.ts` output timeline. Notes are in `docs/sources-chibi-shang-chi.md`.
- **User asked for:**
  - noise removal and enhancement, plus trimmed pauses (142.8 → 130.9 s);
  - the IG take turned into a YT version (follow → subscribe swap);
  - IG music: the Joel P. West Shang-Chi score; YT music: Buckley.
- **Status:** both versions rendered; thumbnail + post copy (`docs/post-chibi-nwh-narrated.md`) done 2026-12-11.

## No Way Home narrated (2026-12-10)
- **Build:** `ChibiNWHNarrated`, with castNWH / setsNWH / scenes/nwhA-C and `nwhTimes.ts`. Notes are in `docs/sources-chibi-nwh.md`.
- **The user wrote the script themselves** and sent an "isolated" take.
- **On the plan, the user asked to "remove the noises and gaps":**
  - breaths and clicks inside the gaps are taken down 30 dB, keeping the hiss that touches the words;
  - gaps are capped at 0.4 s, tighter than Shang-Chi's 0.28 + 0.1 × excess.
- **Status:** both versions rendered; thumbnail + post copy (`docs/post-chibi-nwh-narrated.md`) done 2026-12-11.

## Multiverse of Madness narrated (2026-12-11)
- **Build:** `ChibiMoMNarrated`, with castMoM / setsMoM / scenes/momA-C and `momTimes.ts`. Notes are in `docs/sources-chibi-mom.md`.
- **The user asked for "very little speed" on the voice:**
  - 1.04× with rubberband (pitch and formants preserved), applied after the gap edit;
  - an earshot A/B still reads it as natural;
  - this is the one exception to the no-stretch rule (1.1× was robotic before).
- **Status:** both versions rendered, waiting on the user's verdict.

## Thunderbolts* narrated (2026-12-12)
- **Build:** `ChibiTBNarrated`, with castTB / setsTB / scenes/tbA-C and `tbTimes.ts`. Notes are in `docs/sources-chibi-tb.md`.
- **Voice:** no speed change; the user said so explicitly.
- **Instagram music:** official Son Lux score from MarvelMusicVEVO, in `music/doomsday/tb/`.
- **Status:** both versions, the thumbnail and the caption (`docs/post-chibi-tb-narrated.md`) are done. TMDB gave logos only (no posters), so the cover uses the `l3` logo with no poster strip.

## Wakanda Forever narrated (2026-12-12)
- **Build:** `ChibiWFNarrated`, with castWF / setsWF / scenes/wfA-C and `wfTimes.ts`. Notes are in `docs/sources-chibi-wf.md`.
- **Voice:** no speed change.
- **No follow line in the take.** The user asked for subscribe on YouTube, so their own "Athuvare subscribe cheythu vecholu, Danish of All Trades" was spliced in from the Thunderbolts* YouTube take, before "Thank you".
- **Status:** both versions, the thumbnail (TMDB `l2` silver logo; no posters) and the caption (`docs/post-chibi-wf-narrated.md`) are done.

## Deadpool & Wolverine narrated (2026-12-13)
- **Build:** `ChibiDWNarrated`, with castDW / setsDW / scenes/dwA-C and `dwTimes.ts`. Notes are in `docs/sources-chibi-dw.md`.
- **Cast is different from the earlier recaps:** I declined to draw the Marvel characters as costumed chibi puppets for this one; the user chose "name-tag chibis" (plain one-colour figures with a "HELLO my name is" sticker, generic props). On 2026-12-14 the user asked for Marvel score + "Like a Prayer" baked into the Instagram version (like WF/TB): choir version at the open/title and the machine finale → end, Simonsen score between (`music/doomsday/dw/`). YouTube uses Scott Buckley (CC BY).
- **User asked for the video under 3 minutes by cutting the audio:** the take was 242 s with ~196 s of speech, so pauses were capped at 0.27 s and six whole sentences were removed (list in the notes). No speed change. Result 177.3 s.
- **YouTube:** follow -> the user's own recorded subscribe line from the Thunderbolts* take.
- **Status:** both versions rendered, waiting on the user's verdict.
