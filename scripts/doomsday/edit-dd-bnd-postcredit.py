#!/usr/bin/env python3
"""Edit the raw dd-bnd-postcredit take (one read holding BOTH end lines) into the two platform takes.

  python3 -I scripts/doomsday/edit-dd-bnd-postcredit.py

1. Noise: mouth clicks at pause edges are muted and the room tone inside every pause is lowered 16 dB.
2. No pause cuts, no time-stretch.
3. Instagram keeps "…channel follow cheyyaan marakkanda" (to 56.08) + the link-in-bio lines (58.65–66.0) + "Thank you";
   YouTube keeps "more Doomsday content-inu channel subscribe cheyyaan marakkaruthu" (56.08–58.25) + "Thank you".
   The mixed line "channel follow cheyyaanum YouTube channel subscribe cheyyaanum…" (66.8–69.6) is dropped from both.
Writes recordings/dd-bnd-postcredit-{instagram,youtube}.wav and scripts/doomsday/edits-dd-bnd-postcredit.json (raw→edited).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np, soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SR = 48000
KEEP = next((float(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--keep=")), 0.35)
LONG = 99.0   # no pause cuts (56 s Short)


def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


y = load(os.path.join(ROOT, "recordings/dd-bnd-postcredit-raw.mp3"))
I = lambda t: int(round(t * SR))
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
db = lambda x: 20 * np.log10(x + 1e-9)

# ---- analysis on the raw take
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
        runs.append([i * 0.01, j * 0.01])
        i = j
    else:
        i += 1
merged = []
for a, b in runs:  # bridge 1-3 frame blips (a click inside a pause)
    if merged and a - merged[-1][1] <= 0.03:
        merged[-1][1] = b
    else:
        merged.append([a, b])
pauses = [(a, b) for a, b in merged if b - a >= 0.25]

# ---- 1. noise
clean = y.copy()
h25 = sosfilt(butter(4, 2500, "high", fs=SR, output="sos"), y)
w = I(0.002); n = len(h25) // w
e2 = db(np.sqrt((h25[:n * w].reshape(n, w) ** 2).mean(1)))
from scipy.ndimage import median_filter  # noqa: E402
spike = e2 - median_filter(e2, size=31)
clicks = []
for k in np.where((spike > 15) & (e2 > -55))[0]:
    t = k * w / SR
    fr = int(t / 0.01)
    near_pause = any(a - 0.03 <= t <= b + 0.03 for a, b in merged if b - a >= 0.12)
    if near_pause and ev[max(0, fr - 1):fr + 2].max() < -35 and (not clicks or t - clicks[-1] > 0.03):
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

# ---- 2. pause cuts (+ 3. the YouTube word swap)
def fade(x, ms=6, inn=True, out=True):
    x = x.copy(); k = int(SR * ms / 1000); r = np.linspace(0, 1, k, dtype=np.float32)
    if inn: x[:k] *= r
    if out: x[-k:] *= r[::-1]
    return x
cuts = []
for a, b in pauses:
    if b - a > LONG and a > 0.5 and b < len(y) / SR - 0.3:
        cuts.append((a + KEEP / 2, b - KEEP / 2, None))

def build(ops):
    out, pos, mp, cur = [], 0.0, [], 0.0
    for a, b, rep in sorted(ops):
        seg = clean[I(pos):I(a)]
        out.append(fade(seg, inn=pos > 0, out=True)); mp.append([round(pos, 4), round(cur, 4)]); cur += len(seg) / SR
        if rep is not None:
            out.append(rep); cur += len(rep) / SR
        pos = b
    seg = clean[I(pos):]
    out.append(fade(seg, out=False)); mp.append([round(pos, 4), round(cur, 4)])
    return np.concatenate(out), mp

def quiet(t, w=0.04):
    """quietest 5 ms point within ±w of t"""
    k = I(0.005); best = None
    for c in range(I(t - w), I(t + w), I(0.001)):
        e = rms(y[c - k // 2:c + k // 2])
        if best is None or e < best[0]: best = (e, c / SR)
    return best[1]
SIL = lambda d: np.zeros(I(d), np.float32)
X = quiet(56.08)          # "…marakkanda" | "more Doomsday content-inu channel subscribe…"
ig, ig_map = build(cuts + [(X, 58.60, SIL(0.40)), (66.06, 69.76, SIL(0.45))])
yt, yt_map = build(cuts + [(53.62, X, SIL(0.15)), (66.06, 69.76, SIL(0.45))])   # YouTube also keeps the link-in-bio (giveaway) lines (user, 2026-12-03)
print("split at %.3f" % X)
for name, x in (("instagram", ig), ("youtube", yt)):
    sf.write(os.path.join(ROOT, f"recordings/dd-bnd-postcredit-{name}.wav"), x, SR, subtype="PCM_24")
json.dump(dict(keep=KEEP, clicks=[round(t, 3) for t in clicks], cuts=[[round(a, 3), round(b, 3)] for a, b, _ in cuts],
               instagram=ig_map, youtube=yt_map),
          open(os.path.join(ROOT, "scripts/doomsday/edits-dd-bnd-postcredit.json"), "w"), indent=1)
print("raw %.2f s  pauses cut %d (%.2f s)  clicks muted %d  ig %.2f s  yt %.2f s" % (
    len(y) / SR, len(cuts), sum(b - a for a, b, _ in cuts), len(clicks), len(ig) / SR, len(yt) / SR))
