#!/usr/bin/env python3
"""Music beds for the narrated Infinity War chibi recap (ChibiInfinityWarNarrated, 137.15 s).

Both beds: a big track up to the snap (SNAP s), 1.3 s of silence, then a sad track for the dusting / farm / end.
    Instagram: Avengers theme (Silvestri) from 8 s -> Silvestri "Portals" from 25 s        (copyrighted)
    YouTube:   Scott Buckley "Juggernaut" from 7.43 s -> "The Endurance" from 75 s       (CC BY 4.0)
Each part is RMS-matched to -20 dBFS; the composition ducks it under the voice.

    python3 -I scripts/chibi/build-bgm-iw-vo.py
"""
import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL, SNAP, GAP = 137.15, 110.56, 1.3
M = os.path.join(R, "music", "doomsday")


def load(p, start, dur):
    raw = subprocess.run([FF, "-v", "error", "-ss", str(start), "-t", str(dur), "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def level(x, target=-20.0):
    r = np.sqrt(np.mean(x ** 2)) + 1e-9
    return x * (10 ** (target / 20) / r)


def ramp(x, fin, fout):
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def bed(first, s1, second, s2, name):
    a = ramp(level(load(first, s1, SNAP)), 0.05, 0.03)
    b_len = TOTAL - SNAP - GAP
    b = ramp(level(load(second, s2, b_len), -21.0), 0.8, 1.5)
    x = np.concatenate([a, np.zeros((int(GAP * SR), 2), np.float32), b])
    peak = np.abs(x).max()
    if peak > 0.89:
        x *= 0.89 / peak
    sf.write(os.path.join(R, "public", "audio", "chibi", name), x, SR, subtype="PCM_24")
    print(name, f"{len(x) / SR:.2f}s")


bed(os.path.join(M, "avengers", "avengers-theme-XNCQZ0wxphY.wav"), 8.0, os.path.join(M, "avengers", "incursion", "portals.wav"), 25.0, "bgm-iw-vo-ig.wav")
bed(os.path.join(M, "Juggernaut.mp3"), 7.43, os.path.join(M, "sb_monomyth_8_theendurance.mp3"), 75.0, "bgm-iw-vo-yt.wav")
