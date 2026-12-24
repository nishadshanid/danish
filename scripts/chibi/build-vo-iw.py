#!/usr/bin/env python3
"""Avengers: Infinity War chibi recap, narrated: the user's Instagram take -> one voice track per platform.

Take: recordings/chibi-infinity-war.mp3 (135.7 s, one take, ends "...channel follow cheythu vecholu. Thank you.")

    python3 -I scripts/chibi/build-vo-iw.py edit      # 1) raw -> recordings/chibi-infinity-war-{instagram,youtube}.wav
    python3 -I scripts/voice/process_voice.py chibi-infinity-war-ig recordings/chibi-infinity-war-instagram.wav --enhance --no-trim
    python3 -I scripts/voice/process_voice.py chibi-infinity-war-yt recordings/chibi-infinity-war-youtube.wav --enhance --no-trim
    python3 -I scripts/chibi/build-vo-iw.py assemble  # 2) polished -> public/audio/chibi/vo-iw-{ig,yt}.wav + src/series/chibi/vo-iw.json

edit:
  - mouth clicks at pause edges muted, room tone inside every pause lowered 16 dB (same as edit-dd-kang-dynasty.py)
  - YouTube only: "follow" (133.455-133.74 s; joined speech, cut at the quietest 5 ms of each edge) replaced by
    "subscribe" from recordings/dd-incursion-subscribe.m4a (same slice as dd-kang-dynasty), level-matched, 6 ms fades.
  - no pause cuts, no time-stretch, no pitch change.
assemble: 0.4 s lead-in + 1.0 s tail; speech envelope (10 fps) for music ducking.
"""
import json, os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402
from scipy.ndimage import median_filter  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
LEAD, TAIL = 0.4, 1.0
I = lambda t: int(round(t * SR))
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
db = lambda x: 20 * np.log10(x + 1e-9)


def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def fade(x, ms=6, inn=True, out=True):
    x = x.copy()
    k = int(SR * ms / 1000)
    r = np.linspace(0, 1, k, dtype=np.float32)
    if inn:
        x[:k] *= r
    if out:
        x[-k:] *= r[::-1]
    return x


def edit():
    y = load(os.path.join(R, "recordings/chibi-infinity-war.mp3"))
    voiced = sosfilt(butter(4, [90, 900], "band", fs=SR, output="sos"), y)
    hiss = sosfilt(butter(4, 3000, "high", fs=SR, output="sos"), y)
    hop = I(0.01)

    def env(x):
        n = len(x) // hop
        return db(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)))

    ev, eh = env(voiced), env(hiss)
    q = (ev < -45) & (eh < -48)
    runs, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]:
                j += 1
            runs.append([i * 0.01, j * 0.01])
            i = j
        else:
            i += 1
    merged = []
    for a, b in runs:
        if merged and a - merged[-1][1] <= 0.03:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    pauses = [(a, b) for a, b in merged if b - a >= 0.25]

    clean = y.copy()
    h25 = sosfilt(butter(4, 2500, "high", fs=SR, output="sos"), y)
    w = I(0.002)
    n = len(h25) // w
    e2 = db(np.sqrt((h25[: n * w].reshape(n, w) ** 2).mean(1)))
    spike = e2 - median_filter(e2, size=31)
    clicks = []
    for k in np.where((spike > 15) & (e2 > -55))[0]:
        t = k * w / SR
        fr = int(t / 0.01)
        near = any(a - 0.03 <= t <= b + 0.03 for a, b in merged if b - a >= 0.12)
        if near and ev[max(0, fr - 1): fr + 2].max() < -35 and (not clicks or t - clicks[-1] > 0.03):
            clicks.append(t)

    def duck(a, b, g, ramp=0.006):
        a, b = max(0, I(a)), min(len(clean), I(b))
        if b - a < 4:
            return
        r = I(ramp)
        m = np.full(b - a, g, np.float32)
        rr = min(r, (b - a) // 2)
        m[:rr] = np.linspace(1, g, rr)
        m[-rr:] = np.linspace(g, 1, rr)
        clean[a:b] *= m

    for t in clicks:
        duck(t - 0.008, t + 0.014, 0.03)
    for a, b in pauses:
        if b - a > 0.14:
            duck(a + 0.04, b - 0.04, 10 ** (-16 / 20), ramp=0.02)

    def quiet(t, w=0.015):
        k = I(0.005)
        best = None
        for c in range(I(t - w), I(t + w), I(0.001)):
            e = rms(y[c - k // 2: c + k // 2])
            if best is None or e < best[0]:
                best = (e, c / SR)
        return best[1]

    f0, f1 = quiet(133.455), quiet(133.74)
    sub = load(os.path.join(R, "recordings/dd-incursion-subscribe.m4a"))
    s = sub[I(0.804): I(1.161)]
    s = fade(s * (rms(y[I(f0): I(f1)]) / rms(s)))
    yt = np.concatenate([fade(clean[: I(f0)], inn=False), s, fade(clean[I(f1):], out=False)])
    sf.write(os.path.join(R, "recordings/chibi-infinity-war-instagram.wav"), clean, SR, subtype="PCM_24")
    sf.write(os.path.join(R, "recordings/chibi-infinity-war-youtube.wav"), yt, SR, subtype="PCM_24")
    print(f"clicks muted {len(clicks)}, pauses lowered {sum(1 for a, b in pauses if b - a > 0.14)}")
    print(f"follow {f0:.3f}-{f1:.3f} ({f1 - f0:.3f} s) -> subscribe {len(s) / SR:.3f} s; yt is {(len(yt) - len(clean)) / SR:+.3f} s")


def assemble():
    out = os.path.join(R, "public", "audio", "chibi")
    tr = {}
    for p, src in (("ig", "chibi-infinity-war-ig"), ("yt", "chibi-infinity-war-yt")):
        x, sr = sf.read(os.path.join(R, "public", "audio", f"narration-{src}.wav"), dtype="float32")
        if x.ndim > 1:
            x = x.mean(1)
        assert sr == SR, sr
        tr[p] = x
    m = max(len(v) for v in tr.values())
    for p in tr:
        tr[p] = np.concatenate([np.zeros(I(LEAD), np.float32), tr[p], np.zeros(m - len(tr[p]) + I(TAIL), np.float32)])
        sf.write(os.path.join(out, f"vo-iw-{p}.wav"), tr[p], SR, subtype="PCM_24")
    ig, yt = tr["ig"], tr["yt"]
    h = SR // 10
    n = len(ig) // h
    r = lambda x: np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    e = np.clip((20 * np.log10(np.maximum(r(ig), r(yt))) + 45) / 15, 0, 1)
    held = np.array([e[max(0, i - 3): i + 4].max() for i in range(n)])
    sm = np.convolve(held, np.ones(5) / 5, mode="same")
    json.dump({"fps": 10, "sec": round(len(ig) / SR, 3), "lead": LEAD, "env": [round(float(v), 2) for v in sm]}, open(os.path.join(R, "src", "series", "chibi", "vo-iw.json"), "w"))
    print(f"vo-iw-ig/yt: {len(ig) / SR:.2f} s")


{"edit": edit, "assemble": assemble}[sys.argv[1]]()
