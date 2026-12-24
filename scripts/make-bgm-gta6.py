#!/usr/bin/env python3
"""Arrange the gta6 background music to the timed shots.

    python3 -I scripts/make-bgm-gta6.py

Source: public/audio/bgm-gta6-src.wav — "Newer Wave" by Kevin MacLeod (incompetech.com), CC BY 4.0.
Credit it in the description (docs/sources-gta6.md).

One continuous stretch of the track, placed so its hook drop (0:54.5, after the 0:40 breakdown) lands on the
GTA VI logo slam in shot 2; the track then runs on into its biggest section (1:55–2:30) for the finale.
The music dips under "ഇനി ഒരു ചോദ്യം…" and fades out at the end. Re-run after any timing change.
Output: public/audio/bgm-gta6.wav, peak <= -3 dBFS.
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "public", "audio", "bgm-gta6-src.wav")
OUT = os.path.join(ROOT, "public", "audio", "bgm-gta6.wav")
SR = 48000
DROP = 54.5  # the hook drop in the source track


def main():
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", "gta6.timed.json")))
    starts, t = [], 0.0
    for sh in story["shots"]:
        starts.append(t)
        t += sh["durationSec"] - story["transitionSec"]
    total = t + story["transitionSec"]
    sc = [s["scene"] for s in story["shots"]]
    slam = starts[sc.index("logoSlam")] + float(story["shots"][sc.index("logoSlam")]["props"].get("slamAt", 0.4))
    q = [i for i, s in enumerate(story["shots"]) if s["scene"] == "questionCard" and s["props"].get("beat")][0]
    q_a, q_b = starts[q], starts[q + 1]
    y, sr = sf.read(SRC, dtype="float32", always_2d=True)
    assert sr == SR
    off = DROP - slam
    a = int(off * SR)
    n = int(total * SR)
    mix = y[a:a + n].copy()
    if len(mix) < n:
        mix = np.concatenate([mix, np.zeros((n - len(mix), 2), np.float32)])
    g = np.ones(n, np.float32)
    fi = int(0.4 * SR)
    g[:fi] = np.linspace(0, 1, fi)  # soft start (we enter mid-breakdown)
    i0, i1, r = int(q_a * SR), int(q_b * SR), int(0.3 * SR)
    g[i0:i1] = 0.3
    g[i0 - r:i0] = np.linspace(1, 0.3, r)
    g[i1:i1 + r] = np.linspace(0.3, 1, r)
    fe = int(2.5 * SR)
    g[-fe:] *= np.linspace(1, 0, fe)
    mix *= g[:, None]
    peak = np.abs(mix).max()
    mix *= 10 ** (-3 / 20) / max(peak, 1e-9)
    sf.write(OUT, mix, SR, subtype="PCM_24")
    print(f"track from {off:.2f}s; drop on the logo at {slam:.2f}s; dip {q_a:.2f}-{q_b:.2f}s; length {total:.2f}s")


if __name__ == "__main__":
    main()
