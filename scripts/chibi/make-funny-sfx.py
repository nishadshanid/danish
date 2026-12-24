#!/usr/bin/env python3
"""Cartoon comedy SFX for the chibi recaps, synthesised in code (no samples) -> public/audio/sfx/chibi/.

    boing      spring twang                 slidedown / slideup   slide whistle
    scratch    record scratch               wahwah                sad muted-trumpet "wah wah wah waaah"
    crickets   awkward-silence crickets     squeak                rubber toy squeak
    birdie     dizzy tweets                 burp                  small burp

    python3 -I scripts/chibi/make-funny-sfx.py
"""
import os, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402

SR = 48000
OUT = os.path.join(R, "public", "audio", "sfx", "chibi")
rng = np.random.default_rng(7)


def T(d):
    return np.arange(int(d * SR)) / SR


def osc(freq):
    """sine from a per-sample frequency curve"""
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def edge(x, a=0.004, r=0.03):
    x = x.copy()
    na, nr = int(a * SR), int(r * SR)
    x[:na] *= np.linspace(0, 1, na)
    x[-nr:] *= np.linspace(1, 0, nr)
    return x


def save(name, x, peak=0.7):
    x = edge(x.astype(np.float64))
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(os.path.join(OUT, name + ".wav"), np.stack([x, x], 1).astype(np.float32), SR, subtype="PCM_16")
    print(f"{name}.wav  {len(x) / SR:.2f}s")


# boing: pitch wobbles around a falling centre, like a plucked spring
t = T(0.75)
f = 430 * np.exp(-t * 0.9) * (1 + 0.38 * np.sin(2 * np.pi * 13 * t) * np.exp(-t * 2.2))
x = (osc(f) + 0.45 * osc(2 * f) + 0.2 * osc(3.02 * f)) * np.exp(-t * 4.2)
save("boing", x)

# slide whistle: breathy sine gliding down / up with a little vibrato
for name, f0, f1, d in (("slidedown", 1500, 420, 0.7), ("slideup", 480, 1650, 0.55)):
    t = T(d)
    p = (t / d) ** 1.4
    f = f0 * (f1 / f0) ** p * (1 + 0.012 * np.sin(2 * np.pi * 6.5 * t))
    x = osc(f) + 0.18 * osc(2 * f) + 0.05 * bp(rng.standard_normal(len(t)), 2000, 7000)
    x *= np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.12)
    save(name, x, 0.6)

# record scratch: band-passed noise whose centre is dragged back and forth, two strokes
t = T(0.42)
pos = np.where(t < 0.2, np.sin(np.pi * t / 0.2), -0.8 * np.sin(np.pi * (t - 0.2) / 0.22))
spd = np.abs(np.gradient(pos)) * SR / 12
n = rng.standard_normal(len(t))
k = np.clip(spd, 0, 1)
# faster drag = brighter: crossfade a dull and a bright noise band by the drag speed
x = (bp(n, 350, 1100) * (1 - k) + bp(n, 1500, 6500) * k) * np.clip(spd * 1.6, 0, 1)
x += 0.5 * osc(260 + 900 * k) * k
save("scratch", x, 0.65)

# sad trumpet: four falling notes, the last one long with a wah (low-pass sweep) and a droop
notes = [(392, 0.26), (370, 0.26), (349, 0.26), (330, 0.85)]
parts = []
for i, (hz, d) in enumerate(notes):
    t = T(d)
    droop = 1 - (0.07 * (t / d) ** 2 if i == 3 else 0.012 * t / d)
    f = hz * droop * (1 + (0.01 * np.sin(2 * np.pi * 5.5 * t) if i == 3 else 0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 14))
    # "wah": open then close the mute on each note
    wah = np.sin(np.pi * np.minimum(1, t / (d * 0.9))) ** 2
    y = lp(saw, 550) * (1 - wah) + lp(saw, 2400) * wah
    y *= np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / (0.25 if i == 3 else 0.05))
    parts += [y, np.zeros(int(0.035 * SR))]
save("wahwah", np.concatenate(parts), 0.55)

# crickets: fast pulsed high chirps, two insects slightly detuned, soft
t = T(2.4)
x = np.zeros(len(t))
for hz, rate, ph, g in ((4300, 2.1, 0.0, 1.0), (4750, 1.7, 0.4, 0.6)):
    grp = (np.sin(2 * np.pi * rate * t + ph) > 0.25).astype(float)  # chirp groups
    trill = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 34 * t))  # the pulses inside a chirp
    x += g * np.sin(2 * np.pi * hz * t) * lp(grp * trill, 300)
x *= np.minimum(1, t / 0.15) * np.minimum(1, (2.4 - t) / 0.4)
save("crickets", x, 0.3)

# rubber squeak: quick up-down chirp with a nasal second partial
t = T(0.22)
f = 900 + 1500 * np.sin(np.pi * t / 0.22) ** 1.5
x = (osc(f) + 0.5 * osc(2.01 * f)) * np.sin(np.pi * t / 0.22) ** 0.6
save("squeak", x, 0.5)

# dizzy birdies: three little tweets
parts = []
for hz in (2900, 3400, 3100):
    t = T(0.11)
    f = hz * (1 + 0.16 * np.sin(2 * np.pi * 26 * t)) * (1 + 0.5 * t)
    parts += [osc(f) * np.sin(np.pi * t / 0.11), np.zeros(int(0.07 * SR))]
save("birdie", np.concatenate(parts), 0.4)

# burp: low rough pulse train with a moving formant
t = T(0.38)
f = 78 + 30 * np.sin(np.pi * t / 0.38) + 6 * rng.standard_normal(len(t)).cumsum() / 60
ph = 2 * np.pi * np.cumsum(f) / SR
pulse = np.maximum(0, np.sin(ph)) ** 6
x = bp(pulse + 0.15 * rng.standard_normal(len(t)), 250, 900) + 0.6 * bp(pulse, 900, 1700)
x *= np.sin(np.pi * t / 0.38) ** 0.5
save("burp", x, 0.5)
