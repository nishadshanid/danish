#!/usr/bin/env python3
"""Music beds for the narrated Loki S1 chibi recap (ChibiLokiS1Narrated, TOTAL s).

Three parts per bed, each RMS-matched; the composition ducks the bed under the voice.
    1) 0 -> VOID          the TVA half (arrest, TVA, Mobius, Sylvie, Lamentis, the twist)
    2) VOID -> END        the Void half, placed so its accent lands on "Glorious purpose" (GP)
    3) END -> TOTAL       the end card: the opening stab of part 1's track again
Instagram (copyrighted): Natalie Holt "TVA" from 0.45 s -> "Loki Green Theme" (1:45.88 accent on GP) -> "TVA" opening
YouTube (CC BY 4.0):     Scott Buckley "Eyes in the Void" from 0.95 s -> "The Summoning" (2:18.70 accent on GP) -> "Eyes in the Void" opening

    python3 -I scripts/chibi/build-bgm-loki-vo.py
"""
import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 143.51
VOID, GP, END = 89.55, 105.99, 136.05  # keep in step with src/series/chibi/lokiTimes.ts
M = os.path.join(R, "music", "doomsday")


def load(p, start, dur):
    raw = subprocess.run([FF, "-v", "error", "-ss", str(start), "-t", str(dur), "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    n = int(round(dur * SR))
    return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def level(x, target):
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


def bed(first, s1, second, accent, s3, name, db1=-20.0, db2=-19.5, db3=-21.0):
    a = ramp(level(load(first, s1, VOID + 0.2), db1), 0.05, 0.5)
    b = ramp(level(load(second, accent - (GP - VOID), END - VOID + 0.3), db2), 0.3, 0.5)
    c = ramp(level(load(first, s3, TOTAL - END), db3), 0.02, 1.2)
    x = np.zeros((int(round(TOTAL * SR)), 2), np.float32)
    x[: len(a)] += a
    i = int(round((VOID - 0.1) * SR))
    x[i: i + len(b)] += b[: len(x) - i]
    j = int(round(END * SR))
    x[j: j + len(c)] += c[: len(x) - j]
    peak = np.abs(x).max()
    if peak > 0.89:
        x *= 0.89 / peak
    sf.write(os.path.join(R, "public", "audio", "chibi", name), x, SR, subtype="PCM_24")
    print(name, f"{len(x) / SR:.2f}s")


tva = os.path.join(M, "loki", "183tEhupiSQ.wav")
bed(tva, 0.45, os.path.join(M, "loki", "yV_76cm2BWU.wav"), 105.88, 0.45, "bgm-loki-vo-ig.wav", db2=-21.0)
eyes = os.path.join(M, "EyesInTheVoid.mp3")
bed(eyes, 0.95, os.path.join(M, "sb_thesummoning.mp3"), 138.70, 0.95, "bgm-loki-vo-yt.wav")
