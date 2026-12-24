---
name: instagram-comments-api
description: "Instagram comment reading/replying set up 2026-12-02 — scripts/ig/ig_comments.py, token in ~/.secrets/instagram.env, graph.facebook.com"
metadata:
  node_type: memory
  type: reference
  originSessionId: 9089d227-26ba-42ae-b073-8cf5cb125a34
  modified: 2026-12-02T16:39:52.625Z
---

Set up 2026-12-02 (user went through Meta developer app "Danish Comments", Unified login, business portfolio, Instagram Tester role, a configuration in step 1 was required before Generate token).

- Token: `~/.secrets/instagram.env` (`IG_TOKEN=`, EAA… system-user token, never expires). Never print it or ask the user to paste it in chat.
- Works on **graph.facebook.com/v25.0** (NOT graph.instagram.com). IG user id 17841439084645724 (@danishofalltrades).
- Tool: `python3 -I scripts/ig/ig_comments.py list [N] | post <media_id> | reply <replies.json>`. `*` marks comments without a reply from the account.
- Permissions granted: instagram_basic, instagram_manage_comments, instagram_manage_messages (DMs work), content_publish, ads.
- Always show drafted replies and get the user's OK before running `reply` (posting is public).
- User's own reply style: "Please check DM and Follow🔥/❤️/🙌", "Thanks❤️". Comment-keyword "Doom" = giveaway entry (DM the link).
- **`doom-run [--send] [--limit=N]`** (2026-12-02): DM + random fun comment reply ("sent to DM + follow", user asked for varied fun replies) to every "doom" commenter on the giveaway/character Reels; log `scripts/ig/doom-sent.jsonl` makes reruns skip done people; error subcode 2534023 = already DMed (LinkDM) → skipped. DMs to ordinary followers work in Development mode (no App Review needed). User used LinkDM before; it hit its limit and is off. Update CHAR_REEL/GIVEAWAY_REEL ids for new giveaway Reels.
- 2026-12-02 night: Meta caps the app at ~200 calls/hour (Development mode; error code 4 "Application request limit reached", rolling hour; reads seem separate). User chose: DMs first (`doom-run --send --dm-only --newest-first`, newest comments first since LinkDM covered the oldest), then comment replies automatically without asking (`reply-pass --send`, covers LinkDM-DMed people too). Both retry every 10 min on the limit.
- **2026-12-02 23:39 Instagram ACTION BLOCK** ("We limit how often you can post, comment or do other things…") after ~35 API DMs + ~24 comment replies in ~20 min (plus ~170 failed DM attempts earlier). This is an account-level anti-spam block, not the app limit: stop at once (script now treats it as a hard stop). Stopped the night run; resume next morning much slower.
- 2026-12-03 00:29: block came back (code 368, "sentry_block_data") after only 3 DMs at ~2 min spacing, 50 min after the first block. Slow pace does NOT get past an active block; the account needs ~24–48 h of no bulk sending. `doom-slow.sh` = DMs-only slow runner (stops for good on any error).
- **2026-12-03 user decision: no more automated DMs or bulk comment replies ("if it is a risk no need to do that").** Giveaway link now in the bio; Stories `DdSorryStory` / `DdBioStory` (src/series/doomsday/sorry.tsx → out/stories/). For future giveaways suggest "link in bio" CTA, not comment→DM. Don't restart doom-run/doom-slow unless the user asks.
