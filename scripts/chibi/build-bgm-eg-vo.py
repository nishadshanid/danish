#!/usr/bin/env python3
"""Music beds for the narrated Endgame chibi recap (ChibiEndgameNarrated, TOTAL s).

Three parts per bed, each RMS-matched; the composition ducks the bed under the voice.
    1) 0 -> PORTALS            a driving track (start of the recap up to "Avengers... assemble")
    2) PORTALS -> SNAP         the big track, placed so its stab lands on "assemble" (ASSEMBLE)
    3) SNAP + GAP -> end       quiet, after Tony's snap (1.3 s of silence first)
Instagram (copyrighted): Avengers theme from 8 s -> Silvestri "Portals" (stab at 121.0 s) -> quiet opening of "Portals" from 22 s
YouTube (CC BY 4.0):     Scott Buckley "Juggernaut" from 7.43 s -> "Uprising" (stab at 127.0 s) -> "The Endurance" from 75 s

    python3 -I scripts/chibi/build-bgm-eg-vo.py
"""
import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 140.23
PORTALS, ASSEMBLE, SNAP, GAP = 88.92, 98.75, 117.3, 1.3  # keep in step with ChibiEndgameVO.tsx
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


def bed(drive, s1, big, stab, quiet, s3, name, quiet_db=-21.0):
    a = ramp(level(load(drive, s1, PORTALS + 0.15), -20.0), 0.05, 0.4)
    b = ramp(level(load(big, stab - (ASSEMBLE - PORTALS), SNAP - PORTALS), -19.0), 0.25, 0.05)
    c = ramp(level(load(quiet, s3, TOTAL - SNAP - GAP), quiet_db), 0.8, 1.5)
    x = np.zeros((int(round(TOTAL * SR)), 2), np.float32)
    x[: len(a)] += a  # a's 0.4 s fade-out overlaps the first 0.15 s of b (b fades in over 0.25 s)
    i = int(round(PORTALS * SR))
    x[i: i + len(b)] += b
    j = int(round((SNAP + GAP) * SR))
    x[j: j + len(c)] += c[: len(x) - j]
    peak = np.abs(x).max()
    if peak > 0.89:
        x *= 0.89 / peak
    sf.write(os.path.join(R, "public", "audio", "chibi", name), x, SR, subtype="PCM_24")
    print(name, f"{len(x) / SR:.2f}s")


portals = os.path.join(M, "endgame", "portals-gTyE3geyRmk.wav")
bed(os.path.join(M, "avengers", "avengers-theme-XNCQZ0wxphY.wav"), 8.0, portals, 121.0, portals, 22.0, "bgm-eg-vo-ig.wav", quiet_db=-22.0)
bed(os.path.join(M, "Juggernaut.mp3"), 7.43, os.path.join(M, "Uprising.mp3"), 127.0, os.path.join(M, "sb_monomyth_8_theendurance.mp3"), 75.0, "bgm-eg-vo-yt.wav")
