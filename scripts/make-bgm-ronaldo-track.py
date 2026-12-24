#!/usr/bin/env python3
"""Arrange a licensed/free track to the ronaldo-retirement shot timing.

    python3 -I scripts/make-bgm-ronaldo-track.py

Source: music/TheGreatSea.mp3 — "The Great Sea" by Scott Buckley, CC-BY 4.0
(www.scottbuckley.com.au). Credit it in the YouTube description / Instagram caption.

Sections follow src/data/stories/ronaldo-retirement.timed.json, so re-run after any timing change:
  intro → stats   : the track's slow build (cello growing into strings)
  moodDrop        : hard drop back to the solo-cello opening ("pakshe, nirbhaagyavashaal…")
  nameTransform → : the full-orchestra peak, placed so its biggest part lands on "Thank you"
Output: public/audio/bgm-ronaldo.wav at about -21.5 LUFS, peak <= -3 dBFS.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "pylib"))
import numpy as np  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
SRC = os.path.join(ROOT, "music", "TheGreatSea.mp3")
OUT = os.path.join(ROOT, "public", "audio", "bgm-ronaldo.wav")
SR = 48000

BUILD_FROM = 55.0  # track second where the video's opening starts (build peaks around the trophies)
CELLO_FROM = 0.0  # solo cello opening, used for the sad drop
PEAK_AT = 205.0  # track second of the loudest full-orchestra passage → lands on "Thank you"


def load():
    raw = subprocess.run([FF, "-v", "error", "-i", SRC, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def starts():
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", "ronaldo-retirement.timed.json")))
    tr = story.get("transitionSec", 0.3)
    t, out = 0.0, {}
    for i, sh in enumerate(story["shots"]):
        out.setdefault(sh["scene"], t)
        t += sh["durationSec"] - (0 if i == len(story["shots"]) - 1 else tr)
    return out, t


def lufs(path):
    log = subprocess.run([FF, "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])


def main():
    song = load()
    st, total = starts()
    drop, rise, thanks = st["moodDrop"], st["nameTransform"], st["thankYouHero"]
    n = int(total * SR)
    out = np.zeros((n, 2), np.float32)

    def lay(at, src_from, length, fade_in, fade_out):
        a, L = int(at * SR), int(length * SR)
        seg = song[int(src_from * SR) : int(src_from * SR) + L].copy()
        L = min(len(seg), n - a)
        seg = seg[:L]
        env = np.ones(L, np.float32)
        fi, fo = int(fade_in * SR), int(fade_out * SR)
        if fi:
            env[:fi] = np.linspace(0, 1, fi) ** 0.5
        if fo:
            env[-fo:] *= np.linspace(1, 0, fo) ** 2
        out[a : a + L] += seg * env[:, None]

    # 1) opening → the drop: the build (ends with a quick 0.35 s fall so the drop hits like a cut)
    lay(0.0, BUILD_FROM, drop + 0.35, 0.8, 0.35)
    # 2) the drop: solo cello, swelling in over ~1 s
    lay(drop + 0.1, CELLO_FROM + 2.0, rise - drop + 1.2, 1.0, 1.6)
    # 3) the rise: the orchestral peak, aligned so PEAK_AT plays at "Thank you"; long fade on the end card
    src = PEAK_AT - (thanks - rise) - 1.0
    lay(rise - 0.6, src - 0.6, total - rise + 0.6, 1.6, 3.5)

    tmp = OUT + ".tmp.wav"
    subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "pcm_f32le", tmp], input=out.tobytes(), check=True)
    gain = -21.5 - lufs(tmp)
    y = out * (10 ** (gain / 20))
    peak = float(np.abs(y).max())
    lim = 10 ** (-3 / 20)
    if peak > lim:
        y *= lim / peak
    subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "pcm_s16le", OUT], input=y.astype(np.float32).tobytes(), check=True)
    os.remove(tmp)
    print(f"bgm-ronaldo.wav: {total:.1f}s  drop@{drop:.2f} rise@{rise:.2f} thanks@{thanks:.2f}  -> {lufs(OUT):.1f} LUFS")


if __name__ == "__main__":
    main()
