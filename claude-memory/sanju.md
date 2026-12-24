---
name: sanju
description: "Sanju Samson birthday tribute (2026-11-11) — cinematic photo film, Scott Buckley music, minimal mascots, user photos/clips in public/sanju/"
metadata:
  node_type: memory
  type: project
  originSessionId: af775a9c-5cd7-430c-8ac7-a8fab5eea084
  modified: 2026-11-11T08:28:44.723Z
---

`sanju` (built 2026-11-11): emotional, BGM-led birthday tribute (Vizhinjam → 2026 T20 WC hero). The user asked for a style unlike GTA 6: "much more emotional and bgm rich", "elevation", mascots "minimal", "as much as pictures and clips".
- Scenes: `src/story/scenes/sanju.tsx` (`SANJU_SCENES`, all new names; `Film` letterbox wrapper, `Lower` captions, `Knock` with `which: wi|eng|nz`). Story `src/data/stories/sanju.json`.
- Assets keep the user's original file names (spaces/colons) in `public/sanju/` and `public/sanju/clips/`; `IMG` in the scene file maps them. Clips play muted.
- Voice: `process_voice --enhance --df` (user asked for more noise cancellation), `pace_voice --cap=0.45 --tempo=1.0`, manual cuts (in `docs/voice-report-sanju.md`), `sync_voice --lead=0.2 --tail=0.25`. One clean take, 1:59 → 1:52 paced; total video 2:01.
- `sync_voice.py` now honours `props.holdSec` (extra hold after a line) — used on `medalNoStage` for the black-out + heartbeat before "പക്ഷേ ആ കഥ…".
- Music: "Jul" (wait) + "Ascension" (build/triumph/piano ending), both Scott Buckley CC BY 4.0, arranged by `scripts/make-bgm-sanju.py`; chosen with earshot (Legionnaire read "aggressive", rejected). SFX `heartbeat.wav`, `crowd.wav` synthesised by `scripts/make-sfx-sanju.py`.
- **Revision 1 (2026-11-11):** real maps — `src/data/india-states.ts` (Wikimedia India states SVG, CC BY-SA 4.0, already in public/jatayu/) and `src/data/kerala-map.ts` (Kerala districts SVG, CC BY-SA 3.0), extracted by `scripts/extract-svg-paths.py`; `IndiaMap`/`KeralaMap` components in sanju.tsx. Photos < 1000 px upscaled 4× with Real-ESRGAN (`scripts/upscale-photos.py`, spandrel in tools/tts-venv, model tools/models/RealESRGAN_x4plus.pth) into public/sanju/up/, preferred by `U()`. Engine transition whoosh removed (`audio.sfx.transition` deleted) — the user found the repeated whoosh irritating. Captions moved into the Shorts/Reels safe zones ([[feedback-safe-zones]]).
- End card visual only (no CTA voice); caption asks for wishes in the comments. YouTube first, Instagram after approval.
- Found but not fixed: `calendarFlip` is defined in both `ronaldo.tsx` and `gta6.tsx` (gta6 wins) — rename before re-rendering Ronaldo.

**Why:** later revisions need the exact chain and the holdSec trick.
**How to apply:** rebuild = sync with the same cuts → `make-bgm-sanju.py` → `npm run platforms -- sanju youtube`. See [[feedback-youtube-first]], [[ronaldo-retirement]], [[feedback-voice-tone]].
- 2026-11-11: revision 1 approved; Instagram rendered. Both versions final (out/sanju-youtube.mp4, out/sanju-instagram.mp4).
