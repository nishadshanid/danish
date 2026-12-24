#!/usr/bin/env python3
"""The Avengers (2012) chibi recap, narrated: one polished take -> one voice track per platform.

The take (public/audio/narration-chibi-avengers-2012.wav, process_voice.py --enhance --no-trim) ends with
"... Follow cheythu vecholu. ... Subscribe cheythu vecholu. Thank you." Each platform keeps only its own line:

    public/audio/chibi/vo-av-ig.wav   Subscribe line removed
    public/audio/chibi/vo-av-yt.wav   Follow line removed

A short silence pads the earlier one so "Thank you" sits at the same time in both versions.
A beat of silence (GAG s) is added after the shawarma line for the silent-chewing gag. Nothing is stretched.
Every cut is at the quietest 5 ms of its pause with 10 ms fades. Also writes src/series/chibi/vo-av2012.json
(speech envelope at 10 fps for music ducking).

    python3 -I scripts/chibi/build-vo-av2012.py
"""
import json, os, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

LEAD = 0.4  # silence before the take
GAG = 1.3  # silent beat after "mindaathe shawarma kazhichu"
TAIL = 0.9
y, sr = sf.read(os.path.join(R, "public", "audio", "narration-chibi-avengers-2012.wav"), dtype="float32")
if y.ndim > 1:
    y = y.mean(1)


def quiet(a, b, name):
    w = int(0.005 * sr)
    i0, i1 = int(a * sr), int(b * sr)
    e = np.convolve(y[i0:i1] ** 2, np.ones(w) / w, mode="valid")
    k = int(np.argmin(e))
    print(f"   {name}: cut {(i0 + k + w // 2) / sr:.3f}s  level {10 * np.log10(e[k] + 1e-12):.1f} dB")
    return i0 + k + w // 2


def fade(x):
    n = int(0.010 * sr)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def sil(sec):
    return np.zeros(int(round(sec * sr)), dtype="float32")


# pauses (take seconds), from the Whisper pass + silence scan
g = quiet(120.95, 121.36, "after shawarma line")
c0 = quiet(132.72, 132.92, "before Follow")
c1 = quiet(134.60, 135.28, "between Follow and Subscribe")
c2 = quiet(137.15, 137.79, "before Thank you")
# Instagram: take[:c1] + "Thank you" (take[c2:]).  YouTube: take[:c0] + Subscribe + "Thank you" (take[c1:]).
# "Thank you" would land at c1 (Instagram) or c0 + c2 - c1 (YouTube); pad the earlier one with silence.
d = (c0 + c2 - c1) - c1
pad_ig, pad_yt = sil(max(0, d) / sr), sil(max(0, -d) / sr)
head = [sil(LEAD), fade(y[:g]), sil(GAG)]
ig = np.concatenate(head + [fade(y[g:c1]), pad_ig, fade(y[c2:]), sil(TAIL)])
yt = np.concatenate(head + [fade(y[g:c0]), fade(y[c1:c2]), pad_yt, fade(y[c2:]), sil(TAIL)])
assert len(ig) == len(yt)
rem = c2 - c1 - max(0, d)
out = os.path.join(R, "public", "audio", "chibi")
sf.write(os.path.join(out, "vo-av-ig.wav"), ig, sr, subtype="PCM_24")
sf.write(os.path.join(out, "vo-av-yt.wav"), yt, sr, subtype="PCM_24")

# speech envelope, 10 fps, 0..1 (max of both versions so the music ducks the same way in both)
h = sr // 10
n = len(ig) // h
rms = lambda x: np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
db = 20 * np.log10(np.maximum(rms(ig), rms(yt)))
env = np.clip((db + 45) / 15, 0, 1)
# hold 0.3 s so short gaps between words don't pump, then smooth
held = np.array([env[max(0, i - 3): i + 4].max() for i in range(n)])
sm = np.convolve(held, np.ones(5) / 5, mode="same")
json.dump(
    {"fps": 10, "sec": round(len(ig) / sr, 3), "lead": LEAD, "gagAt": round(LEAD + g / sr, 3), "gag": GAG, "env": [round(float(v), 2) for v in sm]},
    open(os.path.join(R, "src", "series", "chibi", "vo-av2012.json"), "w"),
)
print(f"length {len(ig) / sr:.2f}s; pad ig {max(0, d) / sr:.3f}s yt {max(0, -d) / sr:.3f}s; Follow/Subscribe from {LEAD + GAG + c0 / sr:.2f}s; thank-you at {LEAD + GAG + max(c1, c0 + c2 - c1) / sr:.2f}s")
