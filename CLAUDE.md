# Danish of all Trades: video workshop

These are code-animated Malayalam Reels/Shorts, 1080×1920 at 30 fps, built with Remotion + React + TS. **One chat per video.** The user gives the script and their own recording. You plan, build and QA. They watch, ask for changes, and you finalize.

## Channel rules
- The language is Malayalam, with small English subtitles under the Malayalam text. The Follow CTA is in English.
- **Danish (yellow hoodie, the mascot) is the presenter and explains the content in every video.** Most shots are Danish shots, using poses like explaining, pointing, presenting, thinking and curious, next to the visuals of the topic.
- **Jack (red hoodie, "master of none") is optional.** Use him only when an example or contrast needs him, for example "the wrong way", "most people think…" or a misconception. Don't add him by default. In the plan, say which shots use Jack and why.
- **Style:**
  - 2D + 2.5D only: flat illustration, layered parallax, glows, particles.
  - **No Blender or 3D**; the user rejected both.
  - **No AI-generated footage.**
- **The user records their own voice.** Never synthesize or imitate it.
  - Use natural polish only: no auto-tune or pitch shifting.
- End with an engagement push: comment prompts (e.g. which festival or topic next), follow/subscribe, and a 'new topic next time' tease. Asking viewers to comment is encouraged (user, 2026-11-08).
- **Every video ships in two versions**, which differ only in the end card:
  - `out/<id>-instagram.mp4`: Instagram icon with "Follow".
  - `out/<id>-youtube.mp4`: YouTube icon with "Subscribe".
  - The story's `platform` field (default `instagram`) switches the `cta` overlay.
  - **The user sends only ONE recording per video: the Instagram take** (user, 2026-11-28, repeated 2026-12-24). Build the YouTube audio from it yourself, every video:
    - swap the word "follow" for their own recorded "subscribe" (`recordings/dd-incursion-subscribe.m4a` 0.804–1.161, level-matched, cuts at the quietest 5 ms, 6 ms fades)
    - if the take has no follow line, splice in their recorded subscribe sentence (`recordings/chibi-tb-youtube.wav`, "Athuvare subscribe cheythu vecholu, Danish of All Trades")
    - drop Instagram-only phrases such as "link bio-il undu"
    - never synthesize the voice; check the seam with ASR
  - The YouTube version must always carry the subscribe line and the "Subscribe" end card.

## Workflow for a new video
1. **Intake.**
   - Save the recording as `recordings/<id>.<ext>` (the Instagram take; the YouTube audio is derived from it, see Channel rules). Any format works, including the phone's `.m4a.mp4`. Older videos with separate platform clips used `recordings/<id>-instagram.<ext>` / `-youtube.<ext>` and `--instagram=` / `--youtube=`.
   - Measure the recording: `tools/ffmpeg/ffprobe`, `ebur128` loudness, `silencedetect` pauses.
   - **Raw take with retakes, fillers or noise?** (much longer than the script, or sentences repeated): clean it first with the `clean-take` skill (`scripts/voice/clean_take.py`). Then use `recordings/<id>-edited.wav` as the main recording.
2. **Plan (plan mode, get approval).**
   - **Line → shot table:** one shot per spoken line. Split very long lines across two shots, and merge tiny lines.
   - **Scenes:** reuse the scenes in `src/story/scenes/` and say which new ones to build.
   - **On-screen text:** Malayalam and English for each shot.
   - **Reads and motion:** follow `docs/animation-tips.md` (one read at a time, an event in every shot, acted pose changes, a transition at every seam).
   - **Line map from the take:** each line's time range. Check every break with pause width, syllable rate and pitch (see Pitfalls).
3. **Build.**
   - Write `src/data/stories/<id>.json` (schema: `src/story/schema.ts`).
   - New scenes go in `src/story/scenes/*.tsx`: add them to that file's scene map and to `SCENES` in `schema.ts`. If a scene is a "pop" moment, also add it to the pop-SFX list in `src/story/StoryEpisode.tsx`.
   - The end-card shot (e.g. `mascotLogo`) gets an empty `narration` and `"ctaNarration": {"instagram": "…", "youtube": "…"}`. That keeps it out of the main-take alignment.
   - Run `npm run voice -- <id> recordings/<main> --instagram=recordings/<ig> --youtube=recordings/<yt> [--cuts=t1,t2,…]`.
     - The end shot is sized for the longer of the two clips, so both versions have identical timing.
4. **QA before showing anything.**
   - `npx tsc --noEmit`.
   - Build a contact sheet of frames at each line start plus 2–3 montage beats, and look at it.
   - Check that montage words start about 0.07 s after their picture.
   - Check that no audio is duplicated or lost: speech energy of `narration-<id>.synced.wav` vs `narration-<id>.wav` should be ≈ 1.000.
   - Every cut point should sit in quiet audio (below about −40 dB).
   - The final `ebur128` should read about −14 LUFS, with true peak ≤ about −1.5.
5. **Deliver.** Give the user `out/<id>-instagram.mp4` and `out/<id>-youtube.mp4`, plus honest notes on anything estimated, for example a timing placed by analysis rather than certainty.
   - If a platform clip comes later, re-run `npm run voice` with it. To redo only the audio of an approved video, use `--keep-timing`.
6. **Revise, changing only what was asked.**
   - **"Video is perfect, fix the audio":** back up `src/data/stories/<id>.timed.json` to the scratchpad. Then run `python3 -I scripts/voice/sync_voice.py <id> --keep-timing --cuts=… [--words=…]`, re-render, and master. **Prove** that the shot durations and props are identical to the backup.
   - Script, animation or text changes: edit the story JSON or scenes, then re-run `npm run voice`.
   - A new take: run `npm run voice` again with the new file.
7. **Finalize.** The voice report `docs/voice-report-<id>.md` keeps the exact `--cuts` used. Mention them so the video can be rebuilt.

If the user asks for the script to record, give it in **Manglish** (romanized Malayalam), one line per shot, with pause cues. Put the two end-card lines **separately** after it, one per platform, for example:
- "Follow cheythuvecholoo, namukku oro divasavum oro kaaryangal padikkaam!"
- "Subscribe cheythuvecholoo, …"

Remind the user to leave about 1 s of silence around each recording. `npm run script` writes `docs/script-<id>.md`.

## Voice pipeline (`scripts/voice/`)
- **`process_voice.py <id> <file> [--dry]`**
  - Steps: denoise (gentle noisereduce; `afftdn` only if the room is noisy), high-pass, de-click, soft gate, warm/presence/air EQ, de-esser, 2-stage compression, a faint room sheen (`--dry` turns it off), then two-pass loudnorm to −16 LUFS and the limiter.
  - Pitch is analysed and reported, never shifted.
  - Output: `public/audio/narration-<id>.wav`.
- **`sync_voice.py <id> [story.json] [--cuts=…] [--keep-timing] [--words=…]`**
  - Splits the take into lines with a syllable-weighted DP (or `--cuts`). Places each line `LEAD` 0.35 s after its shot starts, and fits shot lengths.
  - In a montage shot (`props.beats`), each word gets its own beat of at least `BEAT` 0.8 s. `props.beatTimes` drives `InterestBeats`.
  - Writes `src/data/stories/<id>.timed.json` and `public/audio/narration-<id>.synced.wav`, plus `voiceEnv`, which ducks the music about 12 dB under speech only.
- **`voice.mjs`** (`npm run voice`): process → sync → `scripts/render-platforms.mjs`. That script renders both platform versions from `<id>.timed.json` and masters each to −14 LUFS / −1.5 dBTP via `scripts/voice/master.mjs`. `voice.mjs` passes through `--cuts=`, `--words=`, `--keep-timing` and `--dry`.
- **`npm run platforms -- <id> [instagram|youtube]`**: re-renders the platform versions without re-syncing.
- **`sync_voice.py --cta-instagram=<wav> --cta-youtube=<wav>`** (passed by `voice.mjs`) writes `narration-<id>.<platform>.synced.wav` and `.env.json`: the main placements plus that platform's clip at the end shot. `render-platforms` picks these up automatically.
- **`swap_line.py <id> <variant> <clip> [--line= --part=]`** is for replacing a phrase *inside* a take, as was done for the intro. It polishes the clip and replaces that phrase only in `narration-<id>.<variant>.synced.wav` (+ `.env.json`). If the new phrase is longer, the rest of the line shifts later. The main audio is never touched.
- **Tools:** use `tools/ffmpeg/ffmpeg` (full static build); Remotion's bundled ffmpeg lacks filters. The Python libs are in `tools/pylib` and the scripts add that path themselves; run them with `python3 -I`.

## Pitfalls learned the hard way
- **The user reads lists fast and runs into the next sentence with almost no pause.** Auto alignment can put a line break in the wrong place. Confirm every break with:
  - **voiced-band energy (90–900 Hz)** vs **hiss (> 3 kHz)**: the s/sh/ch/ksh hiss belongs to the *next or same* word, never to a pause
  - **pyin pitch:** a phrase-final fall, then a reset
  - **consistent syllable rate** across lines, about 6–8 syllables/s; list lines are slower because of the pauses
- If a break is doubtful, fix it with `--cuts`, and use `--words` for montage words. Choose each cut at the **quietest 5 ms point** between the two words.
- **A cut inside sound, or clip padding that overlaps a neighbouring line, makes an audible "stuck" or stutter.** The user will notice.
- **Picture beats follow the spoken words.** If words come faster than 0.8 s, space them out by adding silence between words. Never time-stretch the voice.
- `alimiter` needs `level=0`, or it re-normalises to 0 dBFS.
- If a line is longer than its fixed shot (keep-timing mode), shorten the internal pauses to 0.25 s and let at most about 0.7 s spill into the next shot.

## Where things are
- **Other machines:** the workshop is in the private repo `git@github.com:nishadshanid/danish.git`. On a fresh clone (Linux or macOS) run `bash scripts/setup.sh` (see `SETUP.md`): it rebuilds `tools/` and copies the memory notes from `claude-memory/` into Claude's memory folder. Media of finished videos (`recordings/`, `media-src/`, `music/`, most of `public/`, `out/`) is not in the repo. Before a commit, `bash scripts/setup.sh --save-memory` refreshes `claude-memory/`.
- **Story engine:** `src/story/StoryEpisode.tsx` (transitions, overlays, grade, audio/SFX/ducking), `src/story/schema.ts`, `src/Root.tsx`.
- **Characters:**
  - `src/characters/Mascot.tsx`, with pose list in `src/characters/manifest.json`. The user's art is in `characters/Danish/` and `characters/Jack/`, regenerated by `scripts/prepare-characters.py`.
  - Danish poses: hero, explaining, pointing, thinking, presenting, curious, helping, learning, creating, focused, celebrating, confident, outro (plus `-plain`).
  - Jack poses: hero, neutral, shrug, confused, bored, overwhelmed, procrastinating, trying, gaveup, distracted, overconfident, panicking, sleeping.
- **Mascot scenes** (`src/story/scenes/mascot.tsx`): jackIntro, jackSaying, jackMontage, danishIntro, versus, interestBeats, swirl, dailyTopics, threeCards, mascotLogo, mascotOutro.
- **Overlays** (`src/overlay/Overlays.tsx`): pill, stamp, float, quote, caption, cta, title, counter, question, ring.
- **Props:** `src/world/Props*.tsx`. 2.5D helpers: `src/world25/Stage.tsx`.
- **Music and SFX:** `scripts/make-audio.mjs`, which writes `public/audio/bgm-*.wav` and `public/audio/sfx/*`.
- **Logo:** `public/brand/logo.png`. **Fonts:** Anek Malayalam (main) plus Noto, in `public/fonts`.
- **Thumbnails:** `npm run thumbs [-- <id>…]` renders `src/data/thumbs.json` to `out/thumbs/<folder>/<id>-cover.jpg` (1080×1920) and `<id>-yt.jpg` (1920×1080, long videos); each entry's `folder` sorts images by video type (`doomsday/movie-recap`, `channel/sports`, …). Templates are in `src/thumbs/`: `DoomThumb.tsx` (dark Short covers), `BoldThumb.tsx` (YouTube, single-character videos: big type word behind a cut-out character, after `thumnail ref/`), `RecapWide.tsx` (YouTube, movie recaps: full official key art + bottom bar), `ChannelThumb.tsx` (Malayalam channel videos: topic picture, Malayalam headline, Danish), shared `parts.tsx`. Character cut-outs: `python3 -I scripts/thumbs/cutout.py <src> <name> [--crop=…]` writes `public/thumbs/cut/<name>.png`. Doomsday thumbnails carry no Malayalam; they use pieces of the poster and the film logo at `public/doomsday/src/<film>/logo.png`, never the whole poster.
- **Animation tips:** `docs/animation-tips.md` (timing reads, keeping characters alive, transitions, motion principles, QA strips).
- **Reference build:** `channel-intro-v2` (`src/data/stories/channel-intro-v2.json` + `.timed.json`), rebuilt with `--keep-timing --cuts=1.73,4.87,8.73,10.75,18.23,25.72,29.67,34.16 --words=11.73,12.45,13.16,13.87,14.46,15.43,16.02,16.85,17.54`.

## Working with the user
- Messages are short and informal. Reply in plain language with short status updates. Be honest about guesses.
- Ask only when a choice really changes the result. Otherwise pick a sensible default and say so.

## Series: Movies & Series Suggestions (from 2026-12-24)
OTT round-ups and movie/series picks; many videos planned. First video: `ms-xmas-ott` (rebuild notes in `docs/sources-ms-xmas-ott.md`).
- **Look (user's brief):** clean. English text only (no Malayalam on screen), no mascot, no frames with question marks, no colour grade / light leak / vignette / grain, nothing decorative that isn't needed.
- **Format:** opening = all posters together, blurred, with the video's title. Then one card per title: poster, title, the cast the user names, platform logo and date. End = poster grid with a comment ask, then a Follow / Subscribe card.
- **Code:** story `theme: "movies"` + `transition: "fade"`. `StoryEpisode` then draws the shared backdrop (`MsBackdrop` in `src/series/movies/kit.tsx`; `season: "xmas"` = snow + string lights, `"plain"` for other times of year) under every shot and passes `props.platform` to the scenes. Scenes `msWall`, `msCard`, `msPick`, `msFollow` are in `src/story/scenes/moviesSeries.tsx`; `…At` props are seconds from the shot start, taken from the voice.
- **Suggestion videos with clips** (`ms-one-night`): `msClip` plays full-screen trailer clips reframed clip by clip, with timed labels, a poster on the spoken title and a two-poster moment; cut clips with `scripts/movies/<ep>-clips.py`, build the story with `<ep>-story.py`. Music is mixed louder here (`bgmVolume` 0.9, `duckDb` −10). Trailers: `tools/ytdlp` with `--js-runtimes node --force-ipv4`.
- **Animated suggestion videos** (`ms-1917`; the user found plain labels on clips too simple): scene `msMix` in `src/story/scenes/moviesAnim.tsx` = clips plus a timed `fx` list (words, chips, stamp, hidden-title card, route bar, typed lines, REC timer, comment bubbles, and drawn panels: map, stakes, film strips, awards). Give every line an event. If the film's name is spoken late, keep title and poster hidden until then. Story built by `scripts/movies/<ep>-story.py`, where events are written as take times.
- **Black-and-gold explainer look** (`ms-1917-making`; the user asked to stop using the green backdrop every time and to take after the Doomsday series): story `season: "noir"` = near-black backdrop with gold dust. `msMix` with empty `cuts` and the fx in `src/story/scenes/moviesNoir.tsx`: every clip or photo in a bordered `frame`, Bebas `title` / `caps` / `tags`, `chrome` (video title + 5-step bar), `chapter` cards, and drawn explainers (`splitStrip`, `setMap`, `handoff`, `syncBars`, `setBuild`, `sunCloud`, `hiddenCut`, `statue`, `counters`). Per-shot transitions `mswipe` / `msflash` (`src/series/movies/transitions.tsx`). Music for this kind: an upbeat groove, not orchestral.
- **Every video also gets** a cover (`MoviesThumb`, `npm run thumbs -- <id>`) and post copy in `docs/post-<id>.md`.
- **Assets:** posters in `public/movies/<ep>/`, platform logos in `public/movies/platforms/` (reuse), music in `music/movies/`. Story ids start with `ms-`.
- **Audio:** voice `process_voice --enhance --df`; sync with `--lead=0.2 --tail=0.2` and manual `--cuts`. One non-copyrighted bed for both versions: `scripts/movies/make-bgm.py`. YouTube voice: `scripts/movies/youtube-voice.py` (re-run after every sync).

## Other channel: FirstPrinciples (separate project)
English engineering explainers live in `/home/nishad/Work/FirstPrinciples`, which has its own `CLAUDE.md`. Its rules are separate: AI voice (Kokoro), code-built 3D toon or 2.5D isometric kits, and a stickman host. None of that applies to this Malayalam channel, and nothing from there should be copied here. It shares only `tools/ffmpeg` (symlinked).
