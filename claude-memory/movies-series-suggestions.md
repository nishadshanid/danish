---
name: movies-series-suggestions
description: "\"Movies & Series Suggestions\" series (from 2026-12-24): clean English-only look, no mascot; kit in src/series/movies; first video ms-xmas-ott"
metadata:
  type: project
---

Series the user started on 2026-12-24 ("movies and series suggestions", 10+ videos planned, organised like Doomsday). Separate from [[my-cup-of-cinema]].

**User's brief:** clean look, no Malayalam text on screen, nothing unneeded; opening shows all posters blurred, then each title's poster with platform and date. Chosen in Q&A: no mascot; card = poster + title + cast they name + platform + date. Seasonal feel on request (Christmas for the first one) plus a non-copyrighted score on both versions. See [[feedback-clean-look]].

**How to apply:** story `theme: "movies"`, `transition: "fade"`, ids `ms-*`; scenes `msWall/msCard/msPick/msFollow` in `src/story/scenes/moviesSeries.tsx`, backdrop + parts in `src/series/movies/kit.tsx` (`season: "xmas" | "plain"`). Posters `public/movies/<ep>/`, platform logos `public/movies/platforms/`. Scripts in `scripts/movies/` (story generator, make-bgm, youtube-voice). Details in CLAUDE.md and `docs/sources-ms-xmas-ott.md`.

`ms-xmas-ott` (Christmas OTT releases, Dec 24–25 2026): YouTube draft rendered 2026-12-24, awaiting review; Instagram after approval ([[feedback-youtube-first]]).

**Suggestion videos with clips (user, 2026-12-24, ms-one-night):** poster appears when the movie's name is spoken, trailer clips the rest of the time; clips full screen, reframed clip by clip (user's choice over a letterboxed whole-frame view); short English fact labels; engaging copyright-free BGM mixed louder than usual ("audience can enjoy the BGM also"); no seasonal dressing unless asked. Scene `msClip` (cuts + labels + poster + two-poster `duo`), `msFollow` takes a `duo` intro. Clips: `scripts/movies/<ep>-clips.py` (auto-trim to cut-free stretches) and `<ep>-story.py`. yt-dlp needs `tools/ytdlp` + `--force-ipv4` here. The user's takes have few pauses: break shots only at true pauses and time picture changes inside the shot. Each video also gets a cover (`MoviesThumb`) and `docs/post-<id>.md`.

`ms-one-night` (AK vs AK + Maanagaram): both versions + cover rendered 2026-12-24, awaiting review. Lesson: trailer clips need 2–3 frames trimmed at each end (neighbouring shot bleeds in) and a scan for stray cuts.

**More animation wanted (user, 2026-12-24, on ms-1917):** the one-night video was "too simple, only normal text"; they asked for animation and a more eventful video. Chosen: drawn explainer moments mixed with clips, film name + poster hidden until the spoken name (when the name comes at the end), English only. Built as scene `msMix` in `src/story/scenes/moviesAnim.tsx` (clips + timed `fx`: words/chips/stamp/card/route/type/rec/bubbles and drawn panels map/stakes/strips/awards); story from `scripts/movies/1917-story.py` with take-time `T()` helper. Reuse and extend this for later suggestion videos; plain labels on clips are not enough. (My reading: every line should have a visible event.)
Trailer sourcing: YouTube gave a bot check via yt-dlp that day and dailymotion.com did not connect; archive.org had a 1080p copy. `ms-1917` rendered 2026-12-24, awaiting review.

**2026-12-24, video 4 `ms-1917-making` ("How 1917 was shot"):** user said "don't have to set the background as green always, make it much more better, take inspiration from doomsday video series", "use the bgm much more better than last, like a common entertaining bgm", "plan better". They chose: black + warm gold, behind-the-scenes clips + drawn diagrams, upbeat groove music, English only. Built as `season: "noir"` with framed clips and chapter cards (`moviesNoir.tsx`); music Protofunk (Kevin MacLeod). Making-of footage came from archive.org item `1917-bts`. Status: awaiting review.
**How to apply:** vary the backdrop per video (my reading: they do not want one fixed colour for the series); prefer groove/beat music over orchestral unless the topic needs it.
