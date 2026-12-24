#!/usr/bin/env python3
"""Movies & Series Suggestions: make the YouTube voice from the Instagram take (the word "follow" → "subscribe").

    python3 -I scripts/movies/youtube-voice.py <id> <raw take> <A> <B> [--flags="--enhance --df"]

A–B = the word "follow" in the POLISHED take (public/audio/narration-<id>.wav), in seconds; it must sit in the LAST line.
The word is swapped in the raw take for the user's own recorded "subscribe" (recordings/dd-incursion-subscribe.m4a
0.804–1.161, level-matched, cuts at the quietest 5 ms, 6 ms fades), the result is polished with the same chain
(id <id>-yt) and its last line replaces the last line of narration-<id>.synced.wav.
Writes recordings/<id>-youtube.wav, public/audio/narration-<id>.youtube.synced.wav + .youtube.env.json
(picked up by scripts/render-platforms.mjs). Nothing is synthesized or stretched. Re-run after every sync_voice run.
"""
import json, os, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib")); sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
import sync_voice as sv  # noqa: E402
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg"); SR = 48000
pos = [a for a in sys.argv[1:] if not a.startswith("--")]
vid, rawp, A, B = pos[0], pos[1], float(pos[2]), float(pos[3])
flags = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--flags=")), "--enhance --df").split()
I = lambda t: int(round(t * SR))
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def load(p):
    return np.frombuffer(subprocess.run([FF, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
def lag(a, b):  # samples by which b is later than a (rectified-envelope cross-correlation)
    ea, eb = np.abs(a), np.abs(b); k = 48
    ea = ea[: len(ea) // k * k].reshape(-1, k).mean(1); eb = eb[: len(eb) // k * k].reshape(-1, k).mean(1)
    c = np.correlate(eb - eb.mean(), ea - ea.mean(), "full"); return (int(np.argmax(c)) - (len(ea) - 1)) * k
aud = os.path.join(ROOT, "public", "audio")
raw = load(rawp); main = load(os.path.join(aud, f"narration-{vid}.wav"))
d = lag(main[: I(20)], raw[: I(22)]) / SR  # polished time + d = raw time
def quiet(y, t, w=0.03):
    k = I(0.005); best = None
    for c in range(I(t - w), I(t + w), I(0.001)):
        e = rms(y[c - k // 2: c + k // 2])
        if best is None or e < best[0]: best = (e, c / SR)
    return best[1]
a, b = quiet(raw, A + d), quiet(raw, B + d)
sub = load(os.path.join(ROOT, "recordings/dd-incursion-subscribe.m4a"))[I(0.804): I(1.161)]
sub = sub * (rms(raw[I(a): I(b)]) / rms(sub))
f = I(0.006); r = np.linspace(0, 1, f, dtype=np.float32)
sub[:f] *= r; sub[-f:] *= r[::-1]
head, tail = raw[: I(a)].copy(), raw[I(b):].copy(); head[-f:] *= r[::-1]; tail[:f] *= r
yt_raw = np.concatenate([head, sub, tail])
ytp = os.path.join(ROOT, "recordings", f"{vid}-youtube.wav"); sf.write(ytp, yt_raw, SR, subtype="PCM_24")
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/voice/process_voice.py"), f"{vid}-yt", ytp, *flags], check=True, stdout=subprocess.DEVNULL)
yt = load(os.path.join(aud, f"narration-{vid}-yt.wav"))
d2 = lag(main[: I(20)], yt[: I(20)])
assert abs(d2) < 0.02 * SR, f"polished takes do not line up ({d2 / SR:.3f}s)"
# the last line in the synced track: find where it was placed, and its start in the polished take (a pause before A)
syn, sr = sf.read(os.path.join(aud, f"narration-{vid}.synced.wav"), dtype="float32")
assert sr == SR
story = json.load(open(os.path.join(ROOT, "src/data/stories", f"{vid}.timed.json")))
total = sum(s["durationSec"] for s in story["shots"]) - story["transitionSec"] * (len(story["shots"]) - 1)
T = total - story["shots"][-1]["durationSec"]  # last shot's start
seg = main[I(A - 1.2): I(A - 0.1)]
win = syn[I(T): I(T + 4)]
off = I(T) + lag(seg, win) - I(A - 1.2)  # synced sample = polished sample + off
out = syn.copy()
cut = I(quiet(main, A - 0.05, 0.03))  # just before the word: everything from here comes from the YouTube take
out[cut + off:] = 0
out[cut + off - f: cut + off] *= r[::-1]
piece = yt[cut + d2:].copy(); piece[:f] *= r
n = min(len(piece), len(out) - (cut + off))
assert len(piece) - n < 0.3 * SR, "the YouTube line does not fit in the last shot"
out[cut + off: cut + off + n] += piece[:n]
sf.write(os.path.join(aud, f"narration-{vid}.youtube.synced.wav"), out, SR, subtype="PCM_24")
json.dump(sv.envelope(out, SR, len(out) / SR), open(os.path.join(aud, f"narration-{vid}.youtube.env.json"), "w"))
print(f"raw offset {d:+.3f}s; follow raw {a:.3f}–{b:.3f} ({b - a:.3f}s) → subscribe {len(sub) / SR:.3f}s; join in synced at {(cut + off) / SR:.3f}s; tail left {(len(out) - (cut + off) - len(piece)) / SR:+.2f}s")
