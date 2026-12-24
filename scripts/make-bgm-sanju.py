#!/usr/bin/env python3
"""Arrange the sanju background music to the timed shots.

    python3 -I scripts/make-bgm-sanju.py

Sources (both CC BY 4.0, credit in the description — see docs/sources-sanju.md):
  public/audio/bgm-sanju-alt-src.wav  "Jul" — Scott Buckley          [soft, melancholic strings: the wait]
  public/audio/bgm-sanju-src.wav      "Ascension" — Scott Buckley    [the build, the triumph, the piano ending]

Sections follow src/data/stories/sanju.timed.json (re-run after any timing change):
  hook → the bench (shots 1–13) : "Jul", with its swell on the name reveal; dips under the grey section;
                                   fades out in the black-out at the end of shot 13
  heartbeat (shot 14)            : silence until the crack ("അവസാനിച്ചില്ല")
  crack → trophy → quote         : "Ascension" from its breakdown, placed so the drop (≈239.5 s) lands on the
                                   first score slam (97*); the triumphant section runs under the knocks and the trophy
  birthday (shots 25–27)         : crossfade into "Ascension"'s soft piano ending, then a final fade
Output: public/audio/bgm-sanju.wav, sections level-matched, peak <= -3 dBFS.
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ASC = os.path.join(ROOT, "public", "audio", "bgm-sanju-src.wav")
JUL = os.path.join(ROOT, "public", "audio", "bgm-sanju-alt-src.wav")
OUT = os.path.join(ROOT, "public", "audio", "bgm-sanju.wav")
SR = 48000
DROP = 239.5  # Ascension: the rise out of the breakdown into the triumphant section
PIANO = 352.0  # Ascension: the soft piano ending
JUL_SWELL = 58.5  # Jul: a string swell
TARGET = -22.0  # loud-50% RMS dBFS per section before the mix


def load(p):
    y, sr = sf.read(p, dtype="float32", always_2d=True)
    assert sr == SR, (p, sr)
    return y


def level(x):
    w = int(0.4 * SR)
    k = len(x) // w
    if k < 2:
        return TARGET
    r = 20 * np.log10(np.sqrt((x[: k * w].mean(1).reshape(k, w) ** 2).mean(1)) + 1e-9)
    return float(np.percentile(r, 75))


def seg(src, a, length, gain_db=0.0):
    a_i = max(0, int(a * SR))
    piece = src[a_i:a_i + int(length * SR)]
    if len(piece) < int(length * SR):
        piece = np.concatenate([piece, np.zeros((int(length * SR) - len(piece), 2), np.float32)])
    g = 10 ** ((TARGET - level(piece) + gain_db) / 20)
    return piece * g


def main():
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", "sanju.timed.json")))
    tr = story["transitionSec"]
    starts, t = [], 0.0
    for sh in story["shots"]:
        starts.append(t)
        t += sh["durationSec"] - tr
    total = t + tr
    sc = [s["scene"] for s in story["shots"]]
    i_black = sc.index("storyNotOver")
    i_reveal = sc.index("heroReveal")
    i_knock = sc.index("knock")
    i_bday = sc.index("birthdayHero")
    t_black = starts[i_black]  # the black-out ends shot 13 and starts shot 14
    t_crack = t_black + float(story["shots"][i_black]["props"].get("crackAt", 1.25))
    t_slam = starts[i_knock] + float(story["shots"][i_knock]["props"].get("scoreAt", 2.2))
    t_bday = starts[i_bday]
    t_grey = starts[sc.index("greyBench")]
    t_think = starts[sc.index("thinkBeat")]
    t_reveal = starts[i_reveal] + float(story["shots"][i_reveal]["props"].get("slamAt", 0.25))

    asc, jul = load(ASC), load(JUL)
    mix = np.zeros((int(total * SR) + SR, 2), np.float32)

    def put(piece, at, fade_in=0.0, fade_out=0.0):
        a = int(at * SR)
        p = piece[: len(mix) - a].copy()
        if fade_in > 0:
            f = min(len(p), int(fade_in * SR))
            p[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None] ** 2
        if fade_out > 0:
            f = min(len(p), int(fade_out * SR))
            p[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
        mix[a:a + len(p)] += p

    # 1. "Jul": the swell lands on the name reveal; fades out into the black-out
    jul_len = t_black + 0.3
    put(seg(jul, JUL_SWELL - t_reveal, jul_len, -1.0), 0.0, fade_in=1.5, fade_out=0.9)
    # 2. "Ascension" from the breakdown: the drop lands on the first score slam
    asc_off = DROP - (t_slam - t_crack)
    xf = 1.6
    asc_len = t_bday - t_crack + xf
    put(seg(asc, asc_off, asc_len, +1.5), t_crack, fade_in=0.05, fade_out=xf)
    # 3. the piano ending under the birthday
    end_len = total - t_bday + 0.5
    put(seg(asc, PIANO, end_len, -2.0), t_bday, fade_in=xf, fade_out=0.0)

    # envelope: dip under the grey section, a breath on "think about it", silence for the heartbeat
    g = np.ones(len(mix), np.float32)

    def ramp_to(t0, t1, v0, v1):
        a, b = int(t0 * SR), int(t1 * SR)
        g[a:b] = np.linspace(v0, v1, b - a)
        g[b:] = v1

    ramp_to(t_grey - 0.3, t_grey + 0.6, 1.0, 0.6)
    ramp_to(t_think - 0.2, t_think + 0.4, 0.6, 0.4)
    ramp_to(t_black - 0.7, t_black - 0.1, 0.4, 0.0)
    ramp_to(t_crack - 0.02, t_crack, 0.0, 1.0)
    mix *= g[:, None]
    # final fade
    end = int(total * SR)
    fe = int(2.5 * SR)
    mix[end - fe:end] *= np.linspace(1, 0, fe)[:, None]
    mix = mix[:end]
    peak = np.abs(mix).max()
    if peak > 10 ** (-3 / 20):
        mix *= 10 ** (-3 / 20) / peak
    sf.write(OUT, mix, SR, subtype="PCM_24")
    print(f"Jul 0–{jul_len:.1f}s (swell on the reveal at {t_reveal:.2f}s) · silence {t_black - 0.1:.2f}–{t_crack:.2f}s · "
          f"Ascension from {asc_off:.1f}s at {t_crack:.2f}s, drop on 97* at {t_slam:.2f}s · piano from {t_bday:.2f}s · length {total:.2f}s")
    print(f"→ {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main()
