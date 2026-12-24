#!/usr/bin/env python3
"""Arrange the bigg-boss background music to the timed shots.

    python3 -I scripts/make-bgm-bigg-boss.py [story-id]     (default bigg-boss; bigg-boss-wide for the landscape video)

Sources (Kevin MacLeod, incompetech.com, CC BY 4.0; credit in the description, see docs/sources-bigg-boss.md):
  A "Funkorama"               hook + what the show is            (start → the week begins)
  B "Scheming Weasel (faster)" the week: nominations, tasks, jail (week intro → weekend)
  C "Rollin at 5"             weekend with the host → finale     (weekend → end)
Each section starts at the top of its track on a shot boundary, level-matched, 1 s crossfades; C is cut so the
track's own ending lands on the end card. Re-run after any timing change.
Output: public/audio/bgm-<story-id>.wav, peak <= -3 dBFS.
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
A = os.path.join(ROOT, "public", "audio")
SR = 48000
XF = 1.0


def load(name):
    y, sr = sf.read(os.path.join(A, f"bgm-bigg-boss-src-{name}.wav"), dtype="float32", always_2d=True)
    assert sr == SR
    rms = np.sqrt((y ** 2).mean())
    return y * (0.12 / rms)  # level-match the three tracks


def take(y, off, n):
    """n samples of y from off, looping the track if it runs out."""
    out = np.zeros((n, 2), np.float32)
    pos, src = 0, int(off * SR)
    while pos < n:
        m = min(n - pos, len(y) - src)
        out[pos:pos + m] = y[src:src + m]
        pos += m
        src = 0
    return out


def main():
    vid = sys.argv[1] if len(sys.argv) > 1 else "bigg-boss"
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", f"{vid}.timed.json")))
    starts, t = [], 0.0
    for sh in story["shots"]:
        starts.append(t)
        t += sh["durationSec"] - story["transitionSec"]
    total = t + story["transitionSec"]
    shots = story["shots"]
    week = next(i for i, s in enumerate(shots) if s["scene"] in ("bbWeek", "bbwWeek") and s["props"].get("v") == "intro")
    wkend = next(i for i, s in enumerate(shots) if s["scene"] in ("bbPhoto", "bbwPhoto") and s["props"].get("fx") == "spot")
    tB, tC = starts[week], starts[wkend]
    n = int(total * SR)
    mix = np.zeros((n, 2), np.float32)
    ya, yb, yc = load("Funkorama"), load("Scheming_Weasel_faster"), load("Rollin_at_5")
    c_len = total - tC + XF
    c_off = max(0.0, len(yc) / SR - c_len - 0.3)  # so the track's real ending closes the video
    parts = [(ya, 0.0, 0.0, tB + XF), (yb, 0.0, tB, tC + XF), (yc, c_off, tC, total)]
    for k, (y, off, a, b) in enumerate(parts):
        i0, i1 = int(a * SR), min(n, int(b * SR))
        seg = take(y, off, i1 - i0)
        g = np.ones(i1 - i0, np.float32)
        x = int(XF * SR)
        if k > 0:
            g[:x] = np.sin(np.linspace(0, np.pi / 2, x)) ** 2
        if k < len(parts) - 1:
            g[-x:] *= np.cos(np.linspace(0, np.pi / 2, x)) ** 2
        mix[i0:i1] += seg * g[:, None]
    fi = int(0.3 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    fe = int(1.5 * SR)
    mix[-fe:] *= np.linspace(1, 0, fe)[:, None]
    mix *= 10 ** (-3 / 20) / max(np.abs(mix).max(), 1e-9)
    sf.write(os.path.join(A, f"bgm-{vid}.wav"), mix, SR, subtype="PCM_24")
    print(f"A 0-{tB:.2f}s  B {tB:.2f}-{tC:.2f}s  C {tC:.2f}-{total:.2f}s (from {c_off:.1f}s of the track)")


if __name__ == "__main__":
    main()
