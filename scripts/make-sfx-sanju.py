#!/usr/bin/env python3
"""Two synthesised effects for the sanju tribute (no recordings used):
  public/audio/sfx/heartbeat.wav  two slow lub-dub beats (sub thumps with a little body)
  public/audio/sfx/crowd.wav      a stadium-roar swell (band-limited noise, fast rise, slow fall)
    python3 -I scripts/make-sfx-sanju.py
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "public", "audio", "sfx")
SR = 48000
rng = np.random.default_rng(7)


def thump(t0, f0=58.0, f1=38.0, dur=0.22, amp=1.0, body=0.35):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = f0 + (f1 - f0) * (tt / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-tt * 18) * (1 - np.exp(-tt * 900))
    x = np.sin(ph) * env
    # a little mid "body" (soft click of the valve)
    nb = int(0.03 * SR)
    tb = np.arange(nb) / SR
    b = rng.standard_normal(nb) * np.exp(-tb * 180) * body
    b = np.convolve(b, np.ones(12) / 12, mode="same")
    x[:nb] += b
    return t0, x * amp


def heartbeat():
    total = 2.2
    y = np.zeros(int(total * SR))
    for k in range(2):
        base = 0.05 + k * 1.0
        for t0, x in (thump(base, amp=1.0), thump(base + 0.17, f0=52, f1=34, dur=0.18, amp=0.75, body=0.25)):
            i = int(t0 * SR)
            y[i:i + len(x)] += x[: len(y) - i]
    y = np.tanh(y * 1.4) * 0.8
    return y


def crowd():
    dur = 3.2
    n = int(dur * SR)
    tt = np.arange(n) / SR
    w = rng.standard_normal(n)
    # band-pass: voices 300-2500 Hz, two biquads via FFT shaping
    X = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    shape = np.exp(-((np.log(f + 1) - np.log(900)) ** 2) / (2 * 0.9 ** 2))
    x = np.fft.irfft(X * shape, n)
    # roar texture: slow random amplitude modulation + a few "voices" swelling
    am = 1 + 0.35 * np.sin(2 * np.pi * 3.1 * tt + 1) * np.sin(2 * np.pi * 0.7 * tt)
    env = (1 - np.exp(-tt * 9)) * np.exp(-np.maximum(0, tt - 0.5) * 1.1)
    y = x * am * env
    y /= np.abs(y).max() + 1e-9
    return y * 0.7


def main():
    for name, y in (("heartbeat.wav", heartbeat()), ("crowd.wav", crowd())):
        p = os.path.join(OUT, name)
        sf.write(p, y.astype(np.float32), SR, subtype="PCM_24")
        print(f"→ {os.path.relpath(p, ROOT)} ({len(y) / SR:.2f}s, peak {20 * np.log10(np.abs(y).max()):.1f} dBFS)")


if __name__ == "__main__":
    main()
