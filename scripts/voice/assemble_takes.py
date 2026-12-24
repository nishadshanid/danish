#!/usr/bin/env python3
"""
Check AI takes and join them into one narration with the user's pause lengths.

  python3 -I scripts/voice/assemble_takes.py <story-id> [--pick=3:2,7:1]   (line:seed overrides)

Reads  out/ai-voice-takes/<story-id>/line<NN>_s<seed>.wav
Writes recordings/<story-id>.wav  and prints the --cuts to use (midpoints of the inserted pauses).
Each take is trimmed to its speech (+60 ms), checked for clipping, long inner silences and speaking rate.
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import butter, find_peaks, sosfiltfilt  # noqa: E402

SR = 44100
# pauses between lines in the user's own E01 take (s); 0.28 joins the two halves of one sentence
GAPS = [0.78, 0.82, 0.94, 1.08, 0.28, 0.81, 1.05, 1.60, 1.05, 1.15, 0.92]


def rms_db(y, sr, win=0.02):
    n = int(win * sr)
    k = len(y) // n
    return 20 * np.log10(np.sqrt(np.mean(y[: k * n].reshape(k, n) ** 2, axis=1)) + 1e-9)


def analyse(path):
    y, sr = sf.read(path, dtype="float32")
    y = y.mean(1) if y.ndim > 1 else y
    if sr != SR:
        import librosa

        y = librosa.resample(y, orig_sr=sr, target_sr=SR)
        sr = SR
    r = rms_db(y, sr)
    act = np.where(r > r.max() - 38)[0]
    a, b = act[0] * 0.02, (act[-1] + 1) * 0.02
    a, b = max(0, a - 0.06), min(len(y) / sr, b + 0.06)
    seg = y[int(a * sr) : int(b * sr)]
    inner = r[act[0] : act[-1] + 1] < r.max() - 38
    runs, cur = [], 0
    for q in inner:
        cur = cur + 1 if q else 0
        runs.append(cur)
    longest_gap = max(runs, default=0) * 0.02
    v = sosfiltfilt(butter(4, [250, 2500], "bp", fs=sr, output="sos"), seg)
    hop = int(sr * 0.005)
    e = 20 * np.log10(np.sqrt(np.convolve(v**2, np.ones(hop * 6) / (hop * 6), "same")[::hop]) + 1e-9)
    pk, _ = find_peaks(e, prominence=4, distance=16, height=e.max() - 25)
    return dict(y=seg, dur=len(seg) / sr, rate=len(pk) / max(0.1, len(seg) / sr), gap=longest_gap, clip=float(np.mean(np.abs(seg) > 0.99)))


def main():
    sid = sys.argv[1]
    opts = dict(a[2:].split("=", 1) for a in sys.argv[2:] if a.startswith("--") and "=" in a)
    pick = {int(k): int(v) for k, v in (x.split(":") for x in opts["pick"].split(","))} if "pick" in opts else {}
    d = os.path.join(ROOT, "out", "ai-voice-takes", sid)
    meta = json.load(open(os.path.join(d, "meta.json")))
    n = len(meta["lines"])
    chosen = []
    for i in range(1, n + 1):
        files = sorted(glob.glob(os.path.join(d, f"line{i:02d}_s*.wav")))
        if not files:
            sys.exit(f"line {i}: no takes yet")
        stats = []
        for f in files:
            s = analyse(f)
            seed = int(re.search(r"_s(\d+)\.wav$", f).group(1))
            # score: no long inner silence, no clipping, rate close to a natural ~5 nuclei/s
            score = abs(s["rate"] - 5.0) + (5 if s["gap"] > 0.7 else 0) + (5 if s["clip"] > 1e-4 else 0)
            stats.append((score, seed, s))
            print(f"line {i:02d} seed {seed}: {s['dur']:.2f}s  rate {s['rate']:.1f}/s  longest inner gap {s['gap']:.2f}s  clip {s['clip']:.1e}")
        stats.sort(key=lambda x: x[0])
        best = next((x for x in stats if x[1] == pick.get(i)), stats[0])
        chosen.append((best[1], best[2]))
    out = [np.zeros(int(1.0 * SR), np.float32)]
    t = 1.0
    cuts = []
    for i, (seed, s) in enumerate(chosen):
        out.append(s["y"])
        t += s["dur"]
        if i < len(chosen) - 1:
            g = GAPS[i] if i < len(GAPS) else 0.9
            cuts.append(round(t + g / 2, 2))
            out.append(np.zeros(int(g * SR), np.float32))
            t += g
    out.append(np.zeros(int(1.0 * SR), np.float32))
    y = np.concatenate(out)
    path = os.path.join(ROOT, "recordings", f"{sid}.wav")
    sf.write(path, y, SR, subtype="PCM_24")
    print("seeds used:", ",".join(f"{i + 1}:{s}" for i, (s, _) in enumerate(chosen)))
    print(f"→ {os.path.relpath(path, ROOT)}  ({len(y) / SR:.1f}s)")
    print("raw cuts (before process_voice trims the lead):", ",".join(map(str, cuts)))


if __name__ == "__main__":
    main()
