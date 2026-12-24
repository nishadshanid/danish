#!/usr/bin/env python3
"""Edit the raw dd-cap-journey-1 take (Instagram) into both platform takes.

  python3 -I scripts/doomsday/edit-dd-cap-journey-1.py

Both: drop the doubled "ennivarodoppam" (raw 81.14–82.03, both edges in quiet; the second copy flows into "Chitauri").
YouTube also: drop "link bio-il undu" (153.80 = quiet dip after "mathi" → 155.03, before "Appol"), keeping a 0.33 s pause;
swap "follow" (157.07–157.53, before "Danish") for "subscribe" from recordings/dd-incursion-subscribe.m4a (0.804–1.161),
level-matched, 6 ms fades. Writes recordings/dd-cap-journey-1-{instagram,youtube}.wav and the raw→edited maps.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np, soundfile as sf  # noqa: E402
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SR = 48000
def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
y = load(os.path.join(ROOT, "recordings/dd-cap-journey-1-instagram.mp3"))
sub = load(os.path.join(ROOT, "recordings/dd-incursion-subscribe.m4a"))
I = lambda t: int(round(t * SR))
def fade(x, ms=6, inn=True, out=True):
    x = x.copy(); n = int(SR * ms / 1000); r = np.linspace(0, 1, n, dtype=np.float32)
    if inn: x[:n] *= r
    if out: x[-n:] *= r[::-1]
    return x
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)

def build(ops):
    """ops: list of (raw_a, raw_b, replacement or None) sorted; returns audio + piecewise map points."""
    out, pos, mp, cur = [], 0.0, [], 0.0
    for a, b, rep in ops:
        seg = y[I(pos):I(a)]
        out.append(fade(seg, inn=pos > 0, out=True)); mp.append([pos, cur]); cur += len(seg) / SR
        if rep is not None:
            out.append(rep); cur += len(rep) / SR
        pos = b
    seg = y[I(pos):]
    out.append(fade(seg, out=False)); mp.append([pos, cur])
    return np.concatenate(out), mp

DUP = (81.14, 82.03, None)
ig, ig_map = build([DUP])
s = sub[I(0.804):I(1.161)]
s = fade(s * (rms(y[I(157.07):I(157.53)]) / rms(s)))
yt, yt_map = build([DUP, (153.80, 155.03, np.zeros(I(0.33), np.float32)), (157.07, 157.53, s)])
for name, x in (("instagram", ig), ("youtube", yt)):
    sf.write(os.path.join(ROOT, f"recordings/dd-cap-journey-1-{name}.wav"), x, SR, subtype="PCM_24")
json.dump(dict(instagram=ig_map, youtube=yt_map), open(os.path.join(ROOT, "scripts/doomsday/edits-dd-cap-journey-1.json"), "w"), indent=1)
print("ig %.2f s  yt %.2f s" % (len(ig) / SR, len(yt) / SR))
