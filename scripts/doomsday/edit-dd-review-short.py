#!/usr/bin/env python3
"""Doomsday spoiler-free review Short (dd-review-short, 2026-12-17): the user's one take -> both platform takes.

Take: ~/Downloads/Doomsday_Review_Short.mp3 -> recordings/dd-review-short-raw.mp3 (60.7 s, one clean read, no CTA line).
1. Noise (user asked "remove the background noise"): mouth clicks at pause edges muted, room tone inside every
   pause lowered 16 dB (same as dd-theatre-issue). DeepFilterNet then runs in process_voice (--df).
2. No pause cuts, no time-stretch.
3. Instagram: the take as recorded.  YouTube: the take + the user's own earlier recorded
   "Athuvare subscribe cheythu vecholu, Danish of All Trades" (recordings/chibi-tb-youtube.wav [126.78:129.10],
   speech-RMS matched, 12 ms fades) after "you will love the movie". Nothing synthesized.

    python3 -I scripts/doomsday/edit-dd-review-short.py
    python3 -I scripts/voice/process_voice.py dd-review-short-ig recordings/dd-review-short-instagram.wav --enhance --df --no-trim
    python3 -I scripts/voice/process_voice.py dd-review-short-yt recordings/dd-review-short-youtube.wav --enhance --df --no-trim

Writes scripts/doomsday/edits-dd-review-short.json (raw time == edited time; youtubeSub = where the line sits).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np, soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402
from scipy.ndimage import median_filter  # noqa: E402
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SR = 48000
SUBLINE = ("recordings/chibi-tb-youtube.wav", 126.78, 129.10)
SUBGAP = 0.5


def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", os.path.join(ROOT, p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


y = load("recordings/dd-review-short-raw.mp3")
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


# trim trailing room tone of the main take to 0.15 s after the last word, then the subscribe line
last_word = max((a for a, b in merged if b >= len(y) / SR - 0.02), default=len(y) / SR)
ig = clean
sf.write(os.path.join(ROOT, "recordings/dd-review-short-instagram.wav"), ig, SR, subtype="PCM_24")
src, s0, s1 = SUBLINE
sub = load(src)[I(s0): I(s1)]
sub = fade(sub * (speech_rms(y) / speech_rms(sub)))
head = fade(clean[: I(last_word + 0.15)], inn=False)
yt = np.concatenate([head, np.zeros(I(SUBGAP), np.float32), sub, np.zeros(I(0.4), np.float32)])
sf.write(os.path.join(ROOT, "recordings/dd-review-short-youtube.wav"), yt, SR, subtype="PCM_24")
sub_at = last_word + 0.15 + SUBGAP
json.dump(dict(clicks=[round(t, 3) for t in clicks], pauses=[[round(a, 2), round(b, 2)] for a, b in pauses],
               instagram=[[0.0, 0.0]], youtube=[[0.0, 0.0]], lastWord=round(last_word, 3),
               youtubeSub=[round(sub_at, 3), round(sub_at + (s1 - s0), 3)]),
          open(os.path.join(ROOT, "scripts/doomsday/edits-dd-review-short.json"), "w"), indent=1)
print("raw %.2f s  pauses %d  clicks muted %d  last word ends %.2f  ig %.2f s  yt %.2f s  sub at %.2f"
      % (len(y) / SR, len(pauses), len(clicks), last_word, len(ig) / SR, len(yt) / SR, sub_at))
print("pauses:", " ".join(f"{a:.2f}-{b:.2f}" for a, b in pauses))
