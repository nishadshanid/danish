#!/usr/bin/env python3
"""My Cup of Cinema: make the YouTube voice from the Instagram take (follow → subscribe).

    python3 -I scripts/cinema/cup-youtube-voice.py <id> <A> <B> [shift_sec]   (shift = start the sentence this much later, to balance the pauses)

The user records only the Instagram take ("…follow cheythu vecholu, Danish of All Trades"). For YouTube that whole
sentence, between synced-time A and B (both inside pauses), is replaced by their own recorded
"Athuvare subscribe cheythu vecholu, Danish of All Trades" (recordings/cup-subscribe-line.wav = chibi-tb-youtube.wav 126.77–129.10, polished
with the same chain as public/audio/narration-<id>-sub.wav). Nothing is synthesized, stretched or pitch-shifted.
Writes public/audio/narration-<id>.youtube.synced.wav + .youtube.env.json (used by render-platforms).
Re-run after every sync_voice run (the synced file is rebuilt there).
"""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib")); sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf
import sync_voice as sv

vid, A, B = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
aud = os.path.join(ROOT, "public", "audio")
y, sr = sf.read(os.path.join(aud, f"narration-{vid}.synced.wav"), dtype="float32")
if y.ndim > 1: y = y.mean(1)
s, sr2 = sf.read(os.path.join(aud, f"narration-{vid}-sub.wav"), dtype="float32")
if s.ndim > 1: s = s.mean(1)
assert sr == sr2
n = int(sr * 0.005)
def env(x):
    k = len(x) // n
    return 20 * np.log10(np.sqrt(np.mean(x[: k * n].reshape(k, n) ** 2, axis=1)) + 1e-12)
def quiet(a, b):
    e = env(y[int(a * sr): int(b * sr)]); i = int(np.argmin(e)); return a + i * 0.005 + 0.0025, float(e[i])
def speech_rms(x):
    e = env(x); m = np.repeat(e > e.max() - 25, n); return 20 * np.log10(np.sqrt(np.mean(x[: len(m)][m] ** 2)) + 1e-12)
a, ea = quiet(A - 0.12, A + 0.12); b, eb = quiet(B - 0.12, B + 0.12)
# speech part of the subscribe sentence
e = env(s); on = np.flatnonzero(e > e.max() - 38); s0 = max(0, on[0] * n - int(0.03 * sr)); s1 = min(len(s), (on[-1] + 1) * n + int(0.08 * sr))
sub = s[s0:s1].copy()
gain = 10 ** ((speech_rms(y[int((a - 2.2) * sr): int(a * sr)]) - speech_rms(sub)) / 20)
sub *= gain
f = int(0.008 * sr); sub[:f] *= np.linspace(0, 1, f); sub[-f:] *= np.linspace(1, 0, f)
out = y.copy()
ia, ib = int(a * sr), int(b * sr)
out[ia - f: ia] *= np.linspace(1, 0, f); out[ia:ib] = 0; out[ib: ib + f] *= np.linspace(0, 1, f)
old = np.flatnonzero(env(y[ia:ib]) > -38)
start = ia + old[0] * n + int((float(sys.argv[4]) if len(sys.argv) > 4 else 0) * sr)  # where the old sentence started (+ shift)
assert start + len(sub) <= ib, f"subscribe sentence ({len(sub)/sr:.2f}s) does not fit in {(ib-start)/sr:.2f}s"
out[start: start + len(sub)] += sub
sf.write(os.path.join(aud, f"narration-{vid}.youtube.synced.wav"), out, sr, subtype="PCM_24")
json.dump(sv.envelope(out, sr, len(out) / sr), open(os.path.join(aud, f"narration-{vid}.youtube.env.json"), "w"))
print(f"cut {a:.3f} ({ea:.0f} dB) … {b:.3f} ({eb:.0f} dB); subscribe sentence {len(sub)/sr:.2f}s at {start/sr:.2f}s, gain {20*np.log10(gain):+.1f} dB; pause before 'thank you' now {(ib - start - len(sub))/sr + 0:.2f}s longer side")
