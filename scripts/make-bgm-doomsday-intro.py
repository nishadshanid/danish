#!/usr/bin/env python3
"""Arrange the DOOMSDAY COUNTDOWN intro music to the timed shots.

    python3 -I scripts/make-bgm-doomsday-intro.py [--scan]

Source: public/audio/bgm-doomsday-src.wav = "Uprising" by Scott Buckley (CC BY 4.0; credit in docs/sources-doomsday-intro.md).
The track is 60 BPM with beats on whole seconds: a build (to 121 s), a near-silent break (121–127 s), a big
drop at 127.0 s, a climax, and a hard stop at 196 s.

Arrangement, from src/data/stories/doomsday-intro.timed.json (re-run after any timing change):
  * the drop (127.0 s) lands on the DOOMSDAY title slam (ddTitle start + slamAt + 0.1), so the break sits
    under the "biggest since Endgame" shot;
  * whole bars are removed from the climax (beat-locked crossfade at the best-matching bar, found by --scan)
    so the track's own ending falls just after "NOW";
  * the climax is held a few dB lower than the build so it never fights the voice.
Output: public/audio/bgm-doomsday-intro.wav, peak <= -3 dBFS.
"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "public", "audio", "bgm-doomsday-src.wav")
OUT = os.path.join(ROOT, "public", "audio", "bgm-doomsday-intro.wav")
DROP, END = 127.0, 196.0
SPLICE = 155.0  # bar (127 + 4k) where the removed bars start; best bar-aligned match in --scan

story = json.load(open(os.path.join(ROOT, "src", "data", "stories", "doomsday-intro.timed.json")))
tr = story["transitionSec"]
starts, t = {}, 0.0
for sh in story["shots"]:
    starts[sh["scene"]] = t
    t += sh["durationSec"] - tr
total = t + tr
props = {sh["scene"]: sh.get("props", {}) for sh in story["shots"]}
title = starts["ddTitle"] + props["ddTitle"].get("slamAt", 0.55) + 0.1
now = starts["ddStart"] + props["ddStart"].get("nowAt", 1.5) + 0.1
off = DROP - title  # track time = video time + off (before the splice)
remove = round((END - off) - (now + 0.5))  # whole beats, so the stop falls ~0.5 s after NOW
print(f"title slam {title:.2f}s, NOW {now:.2f}s, total {total:.2f}s → offset {off:.2f}s, remove {remove}s; music stops at video {END - off - remove:.2f}s")

y, sr = sf.read(SRC, dtype="float32", always_2d=True)

if "--scan" in sys.argv:
    m = y.mean(1)
    def feat(a):
        seg = m[int((a - 2) * sr): int((a + 2) * sr)]
        f = np.abs(np.fft.rfft(seg.reshape(-1, int(0.25 * sr)) * np.hanning(int(0.25 * sr)), axis=1))[:, :400]
        return np.log1p(f).ravel()
    res = []
    for a in range(134, int(END - remove - 6)):
        fa, fb = feat(a), feat(a + remove)
        res.append((float(np.dot(fa, fb) / (np.linalg.norm(fa) * np.linalg.norm(fb))), a))
    for c, a in sorted(res, reverse=True)[:8]:
        print(f"  splice at {a}s → {a + remove}s  similarity {c:.3f}")
    sys.exit()

def piece(a, b):
    return y[int(a * sr): int(b * sr)].copy()

X = 0.6  # crossfade
a = piece(off, SPLICE + X / 2)
b = piece(SPLICE + remove - X / 2, END + 6)
n = int(X * sr)
k = np.linspace(0, np.pi / 2, n)[:, None]
mix = np.concatenate([a[:-n], a[-n:] * np.cos(k) + b[:n] * np.sin(k), b[n:]])
mix = mix[: int((total + 0.5) * sr)]
tt = np.arange(len(mix)) / sr
# gain: build as is; climax held lower; a touch back up for the lockup → NOW
g_db = np.interp(tt, [0, title - 0.2, title + 0.3, title + 4, starts["ddLockup"], starts["ddLockup"] + 0.6, total], [0, 0, -1.0, -4.0, -4.0, -2.0, -2.0])
mix *= (10 ** (g_db / 20))[:, None]
mix *= np.clip(tt / 0.8, 0, 1)[:, None]
mix *= np.clip((total + 0.4 - tt) / 1.2, 0, 1)[:, None]
peak = float(np.abs(mix).max())
if peak > 10 ** (-3 / 20):
    mix *= 10 ** (-3 / 20) / peak
sf.write(OUT, mix, sr, subtype="PCM_24")
print(f"→ {OUT} {len(mix) / sr:.2f}s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")
