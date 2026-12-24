#!/usr/bin/env python3
"""Loki Season 2 chibi recap, narrated: the user's Instagram take -> one tight voice track per platform.

Take: recordings/chibi-loki-s2.mp3 (153.4 s, one take, ends "...Danish of All Trades follow cheyyaan marakkaruthu. Thank you.")
Differences from S1 (build-vo-loki.py):
  - the user's mock singing "Ayya karuppare" (raw MOCK) is kept whole: no pause trimming inside or next to it
  - SONG_GAP s of silence inserted right after it (raw quiet point GAPAT) so the real song plays exposed
  - the take starts after a HOOK s song intro: LEAD = HOOK + 0.4

    python3 -I scripts/chibi/build-vo-loki2.py edit      # 1) raw -> recordings/chibi-loki-s2-{instagram,youtube}.wav (+ docs cut list)
    python3 -I scripts/voice/process_voice.py chibi-loki2-ig recordings/chibi-loki-s2-instagram.wav --enhance --no-trim
    python3 -I scripts/voice/process_voice.py chibi-loki2-yt recordings/chibi-loki-s2-youtube.wav --enhance --no-trim
    python3 -I scripts/chibi/build-vo-loki2.py assemble  # 2) polished -> public/audio/chibi/vo-loki2-{ig,yt}.wav + src/series/chibi/vo-loki2.json

edit:
  - mouth clicks at pause edges muted, room tone inside every pause lowered 16 dB (as build-vo-iw.py)
  - the user asked for a faster read this time: every pause longer than CAP_FROM is shortened to
    CAP + 0.1 * (d - CAP) (0.6 s -> 0.31 s, 1.0 s -> 0.35 s). The middle of the pause is removed, both edges
    (breath tails, word onsets) stay; joins at the quietest 5 ms inside the pause, 10 ms crossfade.
    No time-stretch, no pitch change.
  - YouTube only: "follow" (raw FOLLOW) replaced by "subscribe" from recordings/dd-incursion-subscribe.m4a
    (same slice as dd-kang-dynasty / chibi-infinity-war), level-matched, 6 ms fades.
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
HOOK = 3.6
LEAD, TAIL = HOOK + 0.4, 1.0
MOCK = (131.30, 133.50)   # raw: "Ayya karuppare" (Whisper 131.42-133.38) - no trimming in here
GAPAT = 133.62           # raw: quiet point after the singing where the song gap goes (searched +-0.1)
SONG_GAP = 3.2
CAP_FROM, CAP = 0.30, 0.28
FOLLOW = (151.445, 151.68)  # raw "follow" (Whisper windows + band scan: "Trades" ts-hiss ends 151.44, "cheyyaan" ch-hiss starts 151.70)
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


def quiet(y, t, w=0.015):
    k = I(0.005)
    best = None
    for c in range(I(t - w), I(t + w), I(0.001)):
        e = rms(y[c - k // 2: c + k // 2])
        if best is None or e < best[0]:
            best = (e, c / SR)
    return best[1]


def pauses_of(y):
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
    return merged, ev


def clean_take(y, merged, ev):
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
    pauses = [(a, b) for a, b in merged if b - a > 0.14]
    for a, b in pauses:
        duck(a + 0.04, b - 0.04, 10 ** (-16 / 20), ramp=0.02)
    return clean, len(clicks), len(pauses)


def plan_cuts(y, merged):
    """[(a, b)] raw ranges to remove: the middle of each long pause, joined at quiet points."""
    cuts = []
    for a, b in merged:
        d = b - a
        if d <= CAP_FROM or a < 0.3 or b > len(y) / SR - 0.3 or (b > MOCK[0] - 0.4 and a < MOCK[1] + 0.6):
            continue
        keep = CAP + 0.1 * (d - CAP)
        drop = d - keep
        mid = a + keep * 0.45  # keep a bit more after the word than before the next one
        c0 = quiet(y, mid, 0.01)
        c1 = quiet(y, c0 + drop, 0.01)
        if c1 - c0 > 0.03:
            cuts.append((round(c0, 4), round(c1, 4)))
    return cuts


def apply_cuts(x, cuts, xf=0.010):
    """remove each [a, b); the join is a 10 ms equal-gain crossfade centred on a (old) / b (new), so exactly b - a goes."""
    h = I(xf / 2)
    r = np.linspace(0, 1, 2 * h, dtype=np.float32)
    out, pos = [], 0
    for a, b in cuts:
        A, B = I(a), I(b)
        out.append(x[pos: A - h])
        out.append(x[A - h: A + h] * r[::-1] + x[B - h: B + h] * r)
        pos = B + h
    out.append(x[pos:])
    return np.concatenate(out)


def to_edit(t, cuts):
    """raw time -> edited time."""
    s = 0.0
    for a, b in cuts:
        if t >= b:
            s += b - a
        elif t > a:
            return a - s
    return t - s


def edit():
    y = load(os.path.join(R, "recordings/chibi-loki-s2.mp3"))
    merged, ev = pauses_of(y)
    clean, nclicks, npauses = clean_take(y, merged, ev)
    cuts = plan_cuts(y, merged)
    ig = apply_cuts(clean, cuts)
    gq = quiet(y, GAPAT, 0.1)
    G = I(to_edit(gq, cuts))
    gap = np.zeros(I(SONG_GAP), np.float32)
    ig = np.concatenate([fade(ig[:G], inn=False, ms=20), gap, fade(ig[G:], out=False, ms=20)])
    mock = (to_edit(MOCK[0], cuts), to_edit(MOCK[1], cuts))
    print(f"song gap at raw {gq:.3f} -> edit {G / SR:.3f} (+{SONG_GAP} s); mock singing edit {mock[0]:.3f}-{mock[1]:.3f}")
    removed = sum(b - a for a, b in cuts)
    print(f"clicks muted {nclicks}, pauses lowered {npauses}, pauses shortened {len(cuts)} (-{removed:.2f} s): {len(y) / SR:.2f} -> {len(ig) / SR:.2f} s")
    json.dump({"cuts": cuts, "cap_from": CAP_FROM, "cap": CAP, "gap_raw": gq, "gap_edit": G / SR, "song_gap": SONG_GAP}, open(os.path.join(R, "recordings/chibi-loki-s2-cuts.json"), "w"), indent=0)
    sf.write(os.path.join(R, "recordings/chibi-loki-s2-instagram.wav"), ig, SR, subtype="PCM_24")
    if FOLLOW[0] is None:
        print("FOLLOW not set yet: YouTube file not written")
        return
    f0, f1 = quiet(y, FOLLOW[0]), quiet(y, FOLLOW[1])
    sub = load(os.path.join(R, "recordings/dd-incursion-subscribe.m4a"))
    s = sub[I(0.804): I(1.161)]
    s = fade(s * (rms(y[I(f0): I(f1)]) / rms(s)))
    e0, e1 = to_edit(f0, cuts) + SONG_GAP, to_edit(f1, cuts) + SONG_GAP
    yt = np.concatenate([fade(ig[: I(e0)], inn=False), s, fade(ig[I(e1):], out=False)])
    sf.write(os.path.join(R, "recordings/chibi-loki-s2-youtube.wav"), yt, SR, subtype="PCM_24")
    print(f"follow raw {f0:.3f}-{f1:.3f} (edit {e0:.3f}-{e1:.3f}) -> subscribe {len(s) / SR:.3f} s; yt is {(len(yt) - len(ig)) / SR:+.3f} s")


def assemble():
    out = os.path.join(R, "public", "audio", "chibi")
    tr = {}
    for p, src in (("ig", "chibi-loki2-ig"), ("yt", "chibi-loki2-yt")):
        x, sr = sf.read(os.path.join(R, "public", "audio", f"narration-{src}.wav"), dtype="float32")
        if x.ndim > 1:
            x = x.mean(1)
        assert sr == SR, sr
        tr[p] = x
    m = max(len(v) for v in tr.values())
    for p in tr:
        tr[p] = np.concatenate([np.zeros(I(LEAD), np.float32), tr[p], np.zeros(m - len(tr[p]) + I(TAIL), np.float32)])
        sf.write(os.path.join(out, f"vo-loki2-{p}.wav"), tr[p], SR, subtype="PCM_24")
    ig, yt = tr["ig"], tr["yt"]
    h = SR // 10
    n = len(ig) // h
    r = lambda x: np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    e = np.clip((20 * np.log10(np.maximum(r(ig), r(yt))) + 45) / 15, 0, 1)
    held = np.array([e[max(0, i - 3): i + 4].max() for i in range(n)])
    sm = np.convolve(held, np.ones(5) / 5, mode="same")
    json.dump({"fps": 10, "sec": round(len(ig) / SR, 3), "lead": LEAD, "hook": HOOK, "env": [round(float(v), 2) for v in sm]}, open(os.path.join(R, "src", "series", "chibi", "vo-loki2.json"), "w"))
    print(f"vo-loki2-ig/yt: {len(ig) / SR:.2f} s")


if __name__ == "__main__":
    {"edit": edit, "assemble": assemble}[sys.argv[1]]()
