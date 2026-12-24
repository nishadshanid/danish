#!/usr/bin/env python3
"""Arrange the jatayu background music to the timed shots.

    python3 -I scripts/make-bgm-jatayu.py

Sources (both CC BY 4.0, credit in the description — see docs/sources-jatayu.md):
  public/audio/bgm-jatayu-src.wav      "Devastation and Revenge" — Kevin MacLeod (incompetech.com)  [epic]
  public/audio/bgm-jatayu-alt-src.wav  "Dhaka" — Kevin MacLeod (incompetech.com)                    [sarod/drone]

Sections follow src/data/stories/jatayu.timed.json (re-run after any timing change):
  battle  (shots 1–3)          : the epic section of "Devastation and Revenge" (from 1:40)
  journey (shot 4 → Valmiki)   : "Dhaka" — Indian sarod + drone while we travel Kerala → Andhra → Maharashtra
  mystery (Valmiki → "?")      : the dark low intro of "Devastation and Revenge"
  "one thing is certain"       : near silence (a breath before the finale)
  finale  (golden Jatayu → end): the epic build, placed so its loudest moment lands on "ധീരതയുടെയും ത്യാഗത്തിന്റെയും"
Output: public/audio/bgm-jatayu.wav, every section matched to about the same level, peak <= -3 dBFS.
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
EPIC = os.path.join(ROOT, "public", "audio", "bgm-jatayu-src.wav")
DHAKA = os.path.join(ROOT, "public", "audio", "bgm-jatayu-alt-src.wav")
OUT = os.path.join(ROOT, "public", "audio", "bgm-jatayu.wav")
SR = 48000
XF = 1.2  # crossfade seconds
TARGET = -22.0  # RMS dBFS (loud 50% of 400 ms windows) per section before the mix


def load(p):
    y, sr = sf.read(p, dtype="float32", always_2d=True)
    assert sr == SR, (p, sr)
    return y


def starts_of(story):
    out, t = [], 0.0
    for sh in story["shots"]:
        out.append(t)
        t += sh["durationSec"] - story["transitionSec"]
    return out, t + story["transitionSec"]


def main():
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", "jatayu.timed.json")))
    st, total = starts_of(story)
    idx = {name: [i for i, s in enumerate(story["shots"]) if s["scene"] == name] for name in {s["scene"] for s in story["shots"]}}
    t_jack = st[idx["jackKerala"][0]]
    t_valmiki = st[idx["valmikiBook"][0]]
    t_one = st[idx["oneThing"][0]]
    t_gold = st[idx["goldenJatayu"][0]]
    t_peak = st[idx["goldenJatayu"][1]] + 3.0  # "ധീരതയുടെയും…" in the second golden shot
    epic, dhaka = load(EPIC), load(DHAKA)

    def level(x):
        w = int(0.4 * SR)
        k = len(x) // w
        r = 20 * np.log10(np.sqrt((x[: k * w].mean(1).reshape(k, w) ** 2).mean(1)) + 1e-9)
        return float(np.percentile(r, 75)) if k else TARGET

    def seg(src, a, length, gain_db=0.0):
        a_i = int(a * SR)
        piece = src[a_i:a_i + int(length * SR)]
        if len(piece) < int(length * SR):
            piece = np.concatenate([piece, np.zeros((int(length * SR) - len(piece), 2), np.float32)])
        lufs = level(piece) if len(piece) > SR * 0.5 else TARGET
        g = 10 ** ((TARGET - lufs + gain_db) / 20) if np.isfinite(lufs) else 1.0
        return piece * g

    # (place at, source, source offset, length, extra gain dB)
    sections = [
        (0.0, epic, 100.0, t_jack + XF, 0.0),
        (t_jack, dhaka, 0.0, t_valmiki - t_jack + XF, 0.0),
        (t_valmiki, epic, 4.0, t_one - t_valmiki + XF, -1.5),
        (t_gold - 0.6, epic, 105.0 - (t_peak - (t_gold - 0.6)), total - t_gold + 0.6, 0.0),
    ]
    mix = np.zeros((int(total * SR) + SR, 2), np.float32)
    for k, (at, src, off, length, gdb) in enumerate(sections):
        p = seg(src, off, length, gdb)
        n = len(p)
        env = np.ones(n, np.float32)
        f = int(XF * SR)
        if k > 0:
            env[:f] = np.sin(np.linspace(0, np.pi / 2, f)) ** 2
        if k < len(sections) - 1:
            env[-f:] = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
        a = int(at * SR)
        mix[a:a + n] += p[: len(mix) - a] * env[: len(mix) - a, None]
    # a breath before the finale: dip under "one thing is certain"
    a, b = int(t_one * SR), int((t_gold - 0.6) * SR)
    dip = np.ones(len(mix), np.float32)
    ramp = int(0.4 * SR)
    dip[a:b] = 0.25
    dip[a:a + ramp] = np.linspace(1, 0.25, ramp)
    mix *= dip[:, None]
    # end fade
    fe = int(2.5 * SR)
    end = int(total * SR)
    mix[end - fe:end] *= np.linspace(1, 0, fe)[:, None]
    mix = mix[:end]
    peak = np.abs(mix).max()
    if peak > 10 ** (-3 / 20):
        mix *= 10 ** (-3 / 20) / peak
    sf.write(OUT, mix, SR, subtype="PCM_24")
    print(f"sections at {[round(s[0], 2) for s in sections]}, peak lands {t_peak:.2f}s, length {total:.2f}s")
    print(f"→ {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main()
