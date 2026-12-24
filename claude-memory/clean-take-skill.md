---
name: clean-take-skill
description: Project skill clean-take + scripts/voice/clean_take.py removes retakes/fillers from a raw take using the script and Malayalam Whisper
metadata:
  node_type: memory
  type: project
  originSessionId: cfe11729-cf6a-49f8-a388-73f337d9209a
  modified: 2026-11-20T05:29:20.153Z
---

Built 2026-11-20 at the user's request: "give me the script + raw audio, return the cleaned audio, natural and seamless". The user restarts a sentence from its first word after a mistake, so the last complete attempt wins.

- **Project-only skill.** It lives in `.claude/skills/clean-take/SKILL.md`. The user chose project scope over all projects.
- **Run with the tts-venv:** `tools/tts-venv/bin/python -I scripts/voice/clean_take.py <id> <raw> --script=… [--render --preview --keep= --drop=]`
- **Output:** `recordings/<id>-edited.wav` (raw, unpolished) + `out/<id>-clean-preview.m4a` + `docs/take-edit-<id>.md`.
- **Whisper speed on this CPU:** about 4 s per chunk. Use 8 threads; 16 oversubscribes.
- **Token cap:** Malayalam runs about 40 tokens per second of speech, so cap tokens by clip length. A fixed 200-token cap truncated clips and let tiny clips loop.

**Why:** this replaces the one-off `oneoff/edit-deepavali-takes.py` approach. See [[deepavali]], [[voice-alignment-lessons]].
**How to apply:** use it at intake whenever a take has retakes. Unmatched speech is kept and the user is asked about it.

**Pitfall (dd-mcn, 2026-11-21):** a forced `--drop` of an earlier attempt can turn the NEXT short false start from `retake` into `keep`, because retake detection re-runs without the dropped chunk. The user heard "മറ്റൊരാൾ തന്റെ" twice. After adding any `--drop`, re-check that every former retake is still dropped (compare the retake list before and after), and drop leftover false starts explicitly.
