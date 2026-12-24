#!/usr/bin/env python3
"""Arrange the rishyasringa background music to the timed shots.

    python3 -I scripts/make-bgm-rishyasringa.py

Sources (both CC BY 4.0, Kevin MacLeod, incompetech.com — credit in the description, see docs/sources-rishyasringa.md):
  public/audio/bgm-chess-names-src-Sneaky_Adventure.wav  "Sneaky Adventure"  [light, curious pizzicato]
  public/audio/bgm-jatayu-alt-src.wav                    "Dhaka"             [sarod, dilruba, drone]

Sections follow src/data/stories/rishyasringa.timed.json (re-run after any timing change):
  Vaisali half (hook → the boat)           : "Sneaky Adventure" from its start
  Ramayana half (rsRamayana → rsBrothers)  : "Dhaka"
  the link → end (rsBridge → logo)         : "Sneaky Adventure" again
The music cuts out dead at every name fumble (rsFumble, from props.failAt) and comes back with the next shot,
so the fumble and the throat clear sit in silence.
Output: public/audio/bgm-rishyasringa.wav, sections matched to about the same level, peak <= -3 dBFS.
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SNEAKY = os.path.join(ROOT, "public", "audio", "bgm-chess-names-src-Sneaky_Adventure.wav")
DHAKA = os.path.join(ROOT, "public", "audio", "bgm-jatayu-alt-src.wav")
OUT = os.path.join(ROOT, "public", "audio", "bgm-rishyasringa.wav")
SR = 48000
XF = 1.0  # crossfade seconds
TARGET = -22.0  # RMS dBFS (75th percentile of 400 ms windows) per section


def load(p):
    y, sr = sf.read(p, dtype="float32", always_2d=True)
    assert sr == SR, (p, sr)
    return y


def level(x):
    w = int(0.4 * SR)
    k = len(x) // w
    r = 20 * np.log10(np.sqrt((x[: k * w].mean(1).reshape(k, w) ** 2).mean(1)) + 1e-9)
    return float(np.percentile(r, 75)) if k else TARGET


def seg(src, a, length, gain_db=0.0):
    n = int(length * SR)
    a_i = int(a * SR) % len(src)
    piece = np.concatenate([src[a_i:], src] * 2)[:n]  # wraps if the section outlasts the track
    return piece * 10 ** ((TARGET - level(piece) + gain_db) / 20)


def main():
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", "rishyasringa.timed.json")))
    st, t = [], 0.0
    for sh in story["shots"]:
        st.append(t)
        t += sh["durationSec"] - story["transitionSec"]
    total = t + story["transitionSec"]
    first = {s["scene"]: i for i, s in reversed(list(enumerate(story["shots"])))}
    t_hist = st[first["rsRamayana"]] - 0.2
    t_back = st[first["rsBridge"]] - 0.3
    sneaky, dhaka = load(SNEAKY), load(DHAKA)
    sections = [
        (0.0, sneaky, 0.0, t_hist + XF, 0.0),
        (t_hist, dhaka, 16.0, t_back - t_hist + XF, 1.0),
        (t_back, sneaky, 24.0, total - t_back, 0.0),
    ]
    mix = np.zeros((int(total * SR) + SR, 2), np.float32)
    f = int(XF * SR)
    for k, (at, src, off, length, gdb) in enumerate(sections):
        p = seg(src, off, length, gdb)
        env = np.ones(len(p), np.float32)
        if k > 0:
            env[:f] = np.sin(np.linspace(0, np.pi / 2, f)) ** 2
        if k < len(sections) - 1:
            env[-f:] = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
        a = int(at * SR)
        n = min(len(p), len(mix) - a)
        mix[a:a + n] += p[:n] * env[:n, None]
    end = int(total * SR)
    fe = int(2.0 * SR)
    mix[end - fe:end] *= np.linspace(1, 0, fe)[:, None]
    mix = mix[:end]
    # dead stop at each fumble, back in with the next shot
    for i, sh in enumerate(story["shots"]):
        if sh["scene"] != "rsFumble":
            continue
        a = int((st[i] + float(sh["props"].get("failAt", 0.5))) * SR)
        b = int((st[i + 1] + 0.05) * SR)
        fo, fi = int(0.06 * SR), int(0.35 * SR)
        g = np.ones(len(mix), np.float32)
        g[a:a + fo] = np.linspace(1, 0, fo)
        g[a + fo:b] = 0
        g[b:b + fi] = np.linspace(0, 1, fi)
        mix *= g[:, None]
    peak = np.abs(mix).max()
    if peak > 10 ** (-3 / 20):
        mix *= 10 ** (-3 / 20) / peak
    sf.write(OUT, mix, SR, subtype="PCM_24")
    print(f"sections at {[round(s[0], 2) for s in sections]}, length {total:.2f}s → {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main()
