---
name: before-doomsday-long
description: "\"Everything before Avengers: Doomsday\" long landscape YouTube video (dd-before-doomsday) — approved plan, user's structure choices, script status"
metadata:
  node_type: memory
  type: project
  originSessionId: 85265bab-7514-4fb9-bb76-1e5b11ff0aaf
  modified: 2026-12-10T17:12:18.471Z
---

One long landscape YouTube video (plan item t61), id `dd-before-doomsday`, go-live target 14 Dec 2026 (India release 17 Dec). Plan approved 2026-12-10: `~/.claude/plans/i-want-to-plan-quiet-clover.md`.

**User's choices (2026-12-10):**
- Claude writes the Manglish script, user edits and records; Doomsday series look, no mascot; YouTube only.
- **Release-year order, starting with X-Men (2000)**; Gambit must be mentioned.
- Must cover **every character, every current team and each character's current status** (roll-call board), **VisionQuest**, and the **recent post-credit scenes** (Endgame Encore, VisionQuest, Brand New Day re-release).
- Four parts only (user asked if more parts were needed; answer was no): 1 X-Men years, 2 Infinity Saga, 3 Multiverse years 2021–2026, 4 Doomsday. Finer timestamps (one per film/show and per team, about 45) inside them.
- Four "start here" routes for four viewer types (newcomer, up to Endgame, all MCU but no X-Men, die-hard).

**Build approach:** four stories (`dd-before-doomsday-p1..p4`, engine caps a story at 900 s) rendered separately, joined with ffmpeg, mastered once; one recording per part in `Doomsday/Before Doomsday/`; new wide scenes rwDoors, rwPart, rwTimeline, rwTeams; `chapters.py` writes the YouTube timestamp list from `props.stamp`.

**Status 2026-12-10:** script draft 1 at `docs/script-dd-before-doomsday.md` (about 2,960 words, estimated 20–21 min with clips, shorter than the 28:30 chapter targets in the plan); official trailers downloading to `media-src/doomsday/before/` (index.json). Lines marked (check) are 2026 facts taken from press write-ups (VisionQuest, Encore, Brand New Day) for the user to confirm. Built 2026-12-10 (type-checked, test frames looked at): `src/story/scenes/doomsdayBefore.tsx` (rwDoors, rwPart, rwTimeline modes sacred/branch/incursion/battleworld, rwTeams with status chips; member `img` is a public path, initials if missing), `scripts/doomsday/join-parts.mjs` (expects `out/<id>-pN-raw.mp4`, untested until parts exist) and `scripts/doomsday/chapters.py` (untested on real stories). Still to do: per-part builder, clip cutting, head crops for the roll call, thumbnail. Nothing recorded yet.

**Clip library (2026-12-11):** 360 muted 720p clips in `public/doomsday/before/` (`<slug>-<what>.mp4`), specs `scripts/doomsday/clips-before-{a,b,c}.json` (explicit `crop` per clip; auto crop-detect fails on dark shots), catalogues with what each clip shows in `media-src/doomsday/before/_index/catalog-{a,b,c}.json`, shot index tool `scripts/doomsday/index-sources.py` (scene detection misses many cuts; frame-check every clip). Not in any trailer: Nightcrawler, Beast, Sentry/Bob, Sylvie, He Who Remains, Love (only a dark bedside shot), Loki on the throne, M'Baku (2018), Vision (Ultron trailer), Gambit in D&W, Encore's new scenes; the Doomsday desert handshake is Wakanda (M'Baku and Ben), not Talokan. `witches/yt-AVjdUMbaEsA.mp4` is MPEG-TS with keyframes only at shot starts: cuts from it must start at a shot start. No Iron Man (2008) or Last Stand trailer on official channels.

Related: [[doomsday-countdown]], [[cap-first-avenger-long]], [[landscape-format]], [[feedback-fullscreen-dialogue]]

2026-12-11: user confirmed Ms. Marvel is IN Doomsday (now in roll call, ch15). Ch16 rebuilt as "Not confirmed yet" with two groups the user asked for: "May appear" (Strange/Wong, Wanda, Vision+sons, Hulk, Captain Marvel, Monica, Spider-Man, Deadpool & Wolverine, Guardians, Kamala's young team) and "Probably not" (Eternals, Daredevil/Kingpin, She-Hulk, Moon Knight, Echo, Agatha, Clint, Fury, Valkyrie, Blade, Kang, Galactus/Surfer). Groups are the channel's guess, said as such. rwTeams has MAYBE / UNLIKELY chips. Extra trailers (GotG3, Eternals, Disney+ shows) → clips-before-d.json / catalog-d.json.
