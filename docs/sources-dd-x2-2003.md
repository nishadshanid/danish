# dd-x2-2003 — sources and rebuild notes

Doomsday Countdown, recap episode 02: X2: X-Men United (2003), vertical Short (25 shots, 113.8 s). Series tag: DAY 28, EP 02.

- Recordings: `recordings/dd-x2-2003-youtube-full.m4a`, `-instagram-full.m4a` (copies of `Doomsday/X2/`). Same take sample-for-sample up to 110.2 s;
  only the last line differs ("ee channel subscribe…" / "ee page follow…"). "YouTube channel subscribe" at 103–106 s is in both.
- Voice: `python3 -I scripts/voice/process_voice.py dd-x2-2003-yt recordings/dd-x2-2003-youtube-full.m4a --enhance --df` (and `-ig`). Laid in exactly as recorded.
  Residual energy in the quietest frames is 100–1000 Hz speech tails, not hiss.
- Line starts: `scripts/doomsday/cuts-dd-x2-2003-{youtube,instagram}.json` (26 lines, every boundary at a quiet dip, each piece transcribed with Malayalam Whisper).
  Word times `w:*` are dips between words; `w:president` (30.9) and `w:atonce` (54.6) are estimates.
- Build: `python3 -I scripts/doomsday/build-dd-x2-2003.py youtube|instagram` → story + `public/audio/bgm-dd-x2-2003.wav`. Run with the platform you are about to render.
- Render: `node scripts/render-platforms.mjs dd-x2-2003 youtube|instagram`.
- Clips: `scripts/doomsday/clips-x2-2003.json` → `public/doomsday/x2-2003/` from `media-src/doomsday/x2-2003/` (yt-dlp 2026.10.26 + `--js-runtimes node`):
  luHcOYS1HxQ (trailer 1), SIPrQ63O7uM (trailer 2: White House seal, Bobby's family), StnmzjqMKRo (White House breach), o_NIP6Liwcc (mansion attack),
  JpGjeUGSi5Y (Magneto prison escape), RKKFD6KLPt8 (Weapon X flashback, Deathstrike), 84W7HrlB0PI (Logan and Stryker), jZjWVUxkyqc (Cerebro-2),
  ksgsX7ElSWY (Stryker's soldiers, team promo walk), FrLqM4-W53s (Jean's sacrifice). Callback clip: `xmen-2000-long/chess.mp4`.
- Heads: `scripts/doomsday/heads-x2-2003.json` (Stryker, Pyro, Nightcrawler, Iceman, Deathstrike from xmenmovies.fandom.com promo images) + X-Men (2000) heads.
- Music: "Juggernaut" by Scott Buckley, from 7.43 s so its drum entry (32.4 s) lands on the X2 title slam; dipped to 50 % under Jean's sacrifice.
  Credit: Music: "Juggernaut" by Scott Buckley (www.scottbuckley.com.au) — released under CC BY 4.0
- SFX: light accents only (slash, hit, tick, glitch, sting); no deep boom.
