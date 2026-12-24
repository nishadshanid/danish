---
name: nvidia-ceo
description: "\"NVIDIA CEO resigned\" comedy news Short (id nvidia-ceo); YouTube and Instagram versions both rendered 2026-11-13"
metadata:
  type: project
---

"NVIDIA CEO രാജിവെച്ചു!" (Jensen Huang resignation, 12 Nov 2026), id `nvidia-ceo`, portrait Short, 1:52, 23 shots. `out/nvidia-ceo-youtube.mp4` rendered 2026-11-13 first; the user asked for the Instagram version without giving change requests, so `out/nvidia-ceo-instagram.mp4` was rendered the same day.

- One recording (`recordings/nvidia-ceo.m4a`, copy of `recordings/NVIDIA/…`), follow line inside the take, used for both versions. No retakes (Whisper-checked). User said the take had a lot of background noise; `--enhance --df` left pauses at −55 dB or lower.
- User dropped 9 photos in `public/NVIDIA/` (capital letters) after I listed what was needed in the plan; tidy copies in `public/NVIDIA/up/`. The Colette Kress photo is 235×177 and soft; a larger one was requested.
- Scenes: `src/story/scenes/nvidia.tsx` (`nv*`), dark circuit-board look in NVIDIA green. Allegation shots carry a "REPORTED" tag; Alice Huang and the second executive are "?" silhouettes, never photos (my choice, because the reports are unconfirmed).
- Event times in shot props are hand-set from word timings; cuts, music arrangement (`scripts/make-bgm-nvidia-ceo.py`: Sneaky Snitch / Inspired / Hidden Agenda, CC BY) and rebuild commands are in `docs/sources-nvidia-ceo.md`.
- The 🧥 emoji renders as a blue coat here, so the leather jacket is drawn (`Jacket` in nvidia.tsx).

Related: [[bigg-boss]], [[creative-visual-gags]], [[feedback-safe-zones]], [[landscape-format]].
