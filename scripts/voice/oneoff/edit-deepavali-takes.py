#!/usr/bin/env python3
"""deepavali: the take has retakes/false starts. Keep the last complete take of each line.
v2 (2026-11-08, user: "original flow is better"): NO pause capping.
Input  public/audio/narration-deepavali.full.wav (process_voice --enhance --df, natural pauses)
Output public/audio/narration-deepavali.wav. Every edit point is a measured quiet point (< -55 dB) between words,
joined with a 10 ms crossfade, so each join keeps the natural ~0.3 s pause.
Dropped (full-take time): 15.62-16.11 lip noise · 23.64-27.44 L7 false start · 31.45-38.39 L8 take 1 (incomplete)
54.68-63.25 L11 two false starts · 74.85-79.62 L13 false start · 92.22-95.48 L15 false start · 99.22-118.85 L16 takes 1-3
135.76-140.81 L20 false start · 145.65-end off-mic mumble."""
import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np, soundfile as sf
KEEP = [(0.0, 15.615), (16.105, 23.64), (27.44, 31.45), (38.39, 54.68), (63.25, 74.85), (79.62, 92.215), (95.48, 99.22), (118.85, 135.755), (140.81, 145.645)]
y, sr = sf.read(os.path.join(ROOT, "public/audio/narration-deepavali.full.wav"), dtype="float32")
xf = int(0.01 * sr)
out = None
for a, b in KEEP:
    s = y[int(a * sr):int(b * sr)].copy()
    if out is None:
        out = s
        continue
    r = np.linspace(0, 1, xf, dtype=np.float32)
    r = r[:, None] if s.ndim > 1 else r
    out[-xf:] = out[-xf:] * (1 - r) + s[:xf] * r
    out = np.concatenate([out, s[xf:]])
pad = np.zeros((int(0.4 * sr),) + out.shape[1:], dtype=np.float32)
out = np.concatenate([out, pad])
sf.write(os.path.join(ROOT, "public/audio/narration-deepavali.wav"), out, sr, subtype="PCM_24")
pos = 0.0
for a, b in KEEP:
    print(f"kept {a:7.2f}-{b:7.2f} -> starts at {pos:7.2f}")
    pos += b - a - 0.01
print(f"length {len(out)/sr:.2f}s")
