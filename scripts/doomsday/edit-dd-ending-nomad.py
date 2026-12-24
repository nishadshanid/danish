#!/usr/bin/env python3
"""Doomsday ending explained P1: Nomad Short (dd-ending-nomad, 2026-12-17): the user's one take -> both platform takes.

Take: ~/Downloads/Ending Explanation Short P1.m4a -> recordings/dd-ending-nomad-raw.m4a (45.5 s, one clean read).
1. Noise (user asked "remove the background noise"): mouth clicks at pause edges muted, room tone inside every
   pause lowered 16 dB. DeepFilterNet then runs in process_voice (--df). No pause cuts, no time-stretch.
2. Instagram: the take as recorded.  YouTube: "follow" in "Athuvare follow cheythu vecholu" (~42.35-42.65, found by
   envelope + Malayalam Whisper on split windows) replaced by the user's own "subscribe"
   (recordings/dd-incursion-subscribe.m4a [0.804:1.161], same slice as dd-theatre-issue), level-matched, cuts at the
   quietest 5 ms, 6 ms fades. Nothing synthesized.

    python3 -I scripts/doomsday/edit-dd-ending-nomad.py
    python3 -I scripts/voice/process_voice.py dd-ending-nomad-ig recordings/dd-ending-nomad-instagram.wav --enhance --df --no-trim
    python3 -I scripts/voice/process_voice.py dd-ending-nomad-yt recordings/dd-ending-nomad-youtube.wav --enhance --df --no-trim

Writes scripts/doomsday/edits-dd-ending-nomad.json: youtube map [[raw, yt]] (times after the swap shift by delta).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np, soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402
from scipy.ndimage import median_filter  # noqa: E402
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SR = 48000


def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", os.path.join(ROOT, p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


y = load("recordings/dd-ending-nomad-raw.m4a")
y *= 0.84  # the AAC decode overshoots 0 dBFS (peak 1.13); keep it below full scale so the 24-bit WAV is not clipped
I = lambda t: int(round(t * SR))
db = lambda x: 20 * np.log10(x + 1e-9)

voiced = sosfilt(butter(4, [90, 900], "band", fs=SR, output="sos"), y)
hiss = sosfilt(butter(4, 3000, "high", fs=SR, output="sos"), y)
hop = I(0.01)
def env(x):
    n = len(x) // hop
    return db(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)))
ev, eh = env(voiced), env(hiss)
quiet = (ev < -45) & (eh < -48)
runs, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        runs.append([i * 0.01, j * 0.01]); i = j
    else:
        i += 1
merged = []
for a, b in runs:
    if merged and a - merged[-1][1] <= 0.03:
        merged[-1][1] = b
    else:
        merged.append([a, b])
pauses = [(a, b) for a, b in merged if b - a >= 0.12]

clean = y.copy()
h25 = sosfilt(butter(4, 2500, "high", fs=SR, output="sos"), y)
w = I(0.002); n = len(h25) // w
e2 = db(np.sqrt((h25[:n * w].reshape(n, w) ** 2).mean(1)))
spike = e2 - median_filter(e2, size=31)
clicks = []
for k in np.where((spike > 15) & (e2 > -55))[0]:
    t = k * w / SR
    fr = int(t / 0.01)
    near = any(a - 0.03 <= t <= b + 0.03 for a, b in pauses)
    if near and ev[max(0, fr - 1):fr + 2].max() < -35 and (not clicks or t - clicks[-1] > 0.03):
        clicks.append(t)
def duck(a, b, g, ramp=0.006):
    a, b = max(0, I(a)), min(len(clean), I(b))
    if b - a < 4:
        return
    r = I(ramp); m = np.full(b - a, g, np.float32)
    rr = min(r, (b - a) // 2)
    m[:rr] = np.linspace(1, g, rr); m[-rr:] = np.linspace(g, 1, rr)
    clean[a:b] *= m
for t in clicks:
    duck(t - 0.008, t + 0.014, 0.03)
for a, b in pauses:
    if b - a > 0.14:
        duck(a + 0.04, b - 0.04, 10 ** (-16 / 20), ramp=0.02)
# leading / trailing room tone (before the first word, after the last)
if merged and merged[0][0] == 0 and merged[0][1] > 0.1:
    duck(0, merged[0][1] - 0.03, 10 ** (-16 / 20), ramp=0.02)
if merged and merged[-1][1] >= len(y) / SR - 0.02 and merged[-1][1] - merged[-1][0] > 0.1:
    duck(merged[-1][0] + 0.03, len(y) / SR, 10 ** (-16 / 20), ramp=0.02)


def fade(x, ms=12, inn=True, out=True):
    x = x.copy(); k = int(SR * ms / 1000); r = np.linspace(0, 1, k, dtype=np.float32)
    if inn: x[:k] *= r
    if out: x[-k:] *= r[::-1]
    return x


def speech_rms(x):
    h = I(0.02); n = len(x) // h
    f = np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1))
    return float(np.sqrt(np.mean(np.sort(f)[n // 2:] ** 2)))



def rms(x):
    return float(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)


def quietest(t, w):
    """quietest 5 ms point within +-w of t (on the raw take)"""
    k = I(0.005); best = None
    for c in range(I(t - w), I(t + w), I(0.001)):
        e = rms(y[c - k // 2:c + k // 2])
        if best is None or e < best[0]:
            best = (e, c / SR)
    return best[1]


FOLLOW = (quietest(42.345, 0.015), quietest(42.65, 0.02))
sub = load("recordings/dd-incursion-subscribe.m4a")[I(0.804):I(1.161)]
sub = fade(sub * (rms(y[I(FOLLOW[0]):I(FOLLOW[1])]) / rms(sub)), ms=6)
ig = clean
yt = np.concatenate([fade(clean[:I(FOLLOW[0])], ms=6, inn=False), sub, fade(clean[I(FOLLOW[1]):], ms=6, out=False)])
for name, x in (("instagram", ig), ("youtube", yt)):
    sf.write(os.path.join(ROOT, f"recordings/dd-ending-nomad-{name}.wav"), x, SR, subtype="PCM_24")
delta = len(sub) / SR - (FOLLOW[1] - FOLLOW[0])
json.dump(dict(clicks=[round(t, 3) for t in clicks], pauses=[[round(a, 2), round(b, 2)] for a, b in pauses],
               follow=[round(FOLLOW[0], 3), round(FOLLOW[1], 3)], subscribeLen=round(len(sub) / SR, 3),
               instagram=[[0.0, 0.0]], youtube=[[0.0, 0.0], [round(FOLLOW[1], 3), round(FOLLOW[1] + delta, 3)]]),
          open(os.path.join(ROOT, "scripts/doomsday/edits-dd-ending-nomad.json"), "w"), indent=1)
print("raw %.2f s  pauses %d  clicks muted %d  follow %.3f-%.3f -> subscribe %.3f s  ig %.2f  yt %.2f"
      % (len(y) / SR, len(pauses), len(clicks), FOLLOW[0], FOLLOW[1], len(sub) / SR, len(ig) / SR, len(yt) / SR))
print("pauses:", " ".join(f"{a:.2f}-{b:.2f}" for a, b in pauses))
