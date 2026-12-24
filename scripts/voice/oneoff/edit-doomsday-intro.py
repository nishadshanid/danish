#!/usr/bin/env python3
"""doomsday-intro: the user sent two full takes (Instagram / YouTube) that are the same take except the
follow / subscribe sentence. Split the polished takes into the usual three pieces:

    public/audio/narration-doomsday-intro.wav                 main take, that sentence removed
    public/audio/narration-doomsday-intro-instagram-cta.wav   "... ellavarum follow cheythu vecholu"
    public/audio/narration-doomsday-intro-youtube-cta.wav     "... subscribe cheythu vecholu"

Inputs: public/audio/narration-doomsday-ig.wav / -yt.wav (process_voice.py --enhance on each full take).
Every cut is moved to the quietest 5 ms inside its pause and gets a 10 ms fade.

    python3 -I scripts/voice/oneoff/edit-doomsday-intro.py
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

A = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "public", "audio"))
ig, sr = sf.read(os.path.join(A, "narration-doomsday-ig.wav"), dtype="float32")
yt, sr2 = sf.read(os.path.join(A, "narration-doomsday-yt.wav"), dtype="float32")
assert sr == sr2


def quiet(y, a, b):
    """quietest 5 ms between a and b (seconds) → sample index"""
    w = int(0.005 * sr)
    i0, i1 = int(a * sr), int(b * sr)
    e = np.convolve(y[i0:i1] ** 2, np.ones(w) / w, mode="valid")
    k = int(np.argmin(e))
    print(f"   cut {(i0 + k + w // 2) / sr:.3f}s  level {10 * np.log10(e[k] + 1e-12):.1f} dB")
    return i0 + k + w // 2


def fade(x):
    n = int(0.010 * sr)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


print("instagram take: pause before / after the follow sentence")
i_a, i_b = quiet(ig, 62.25, 62.44), quiet(ig, 65.69, 65.86)
print("youtube take: pause before / after the subscribe sentence")
y_a, y_b = quiet(yt, 62.25, 62.38), quiet(yt, 65.50, 65.66)

main = np.concatenate([fade(ig[:i_a]), fade(ig[i_b:])])
pad = np.zeros(int(0.3 * sr), dtype="float32")
sf.write(os.path.join(A, "narration-doomsday-intro.wav"), main, sr, subtype="PCM_24")
sf.write(os.path.join(A, "narration-doomsday-intro-instagram-cta.wav"), np.concatenate([pad, fade(ig[i_a:i_b]), pad]), sr, subtype="PCM_24")
sf.write(os.path.join(A, "narration-doomsday-intro-youtube-cta.wav"), np.concatenate([pad, fade(yt[y_a:y_b]), pad]), sr, subtype="PCM_24")
print(f"main {len(main) / sr:.2f}s (join at {i_a / sr:.3f}s, removed {(i_b - i_a) / sr:.3f}s); cta ig {(i_b - i_a) / sr:.2f}s, yt {(y_b - y_a) / sr:.2f}s")
