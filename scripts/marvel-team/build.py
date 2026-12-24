#!/usr/bin/env python3
"""
marvel-team — couple game Reel ("Build the strongest team: Marvel edition").

  python3 -I scripts/marvel-team/build.py [--proxy]

1. Finds the pauses in the ORIGINAL take (speech band 150–3500 Hz) and shortens every pause longer than
   GAP_MAX to KEEP_GAP (no time-stretch; voice untouched). Every cut is frame-aligned (1/30 s) and placed
   at the quietest 10 ms point near the planned position, so picture and sound stay locked.
2. Writes src/series/marvel-team/edit.json  (segments + pick/beat times mapped to the output clock).
3. Writes the cut dialogue (original audio, no BGM/SFX, 6 ms fades at each join):
     public/marvel-team/dialogue.wav   (used by the video)
     out/marvel-team-dialogue.wav / .m4a  (deliverable: only the voices)
4. --proxy: graded, upright H.264 copy of the camera for Remotion (public/marvel-team/cam.mp4).
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402

FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
SRC = os.path.join(ROOT, "recordings", "marvel-team", "IMG_9127.MOV")
PUB = os.path.join(ROOT, "public", "marvel-team")
FPS = 30
SR = 48000
START, END = 7.0, 156.2  # 0–7 s is set-up before the game starts; end after the last laugh
GAP_MAX = 0.6  # pauses longer than this get shortened …
KEEP_GAP = 0.45  # … to this (split ~half after the last word, half before the next)
XF = 0.010

# ── what happens in the take (source seconds). Names from Whisper (en + ml) — see docs/sources-marvel-team.md ──
# power/speed/brain/overall are our own playful ratings (not official)
PICKS = [
    dict(id="wasp", at=28.81, en="WASP", ml="വാസ്പ്", img="hope-van-dyne.jpg", power=58, speed=88, brain=74, overall=64),
    dict(id="sif", at=34.89, en="LADY SIF", ml="ലേഡി സിഫ്", img="sif.jpg", power=72, speed=70, brain=66, overall=71),
    dict(id="widow", at=50.85, en="BLACK WIDOW", ml="ബ്ലാക്ക് വിഡോ", img="natasha-romanoff.jpg", power=55, speed=78, brain=90, overall=67),
    dict(id="shehulk", at=62.05, en="SHE-HULK", ml="ഷീ-ഹൾക്ക്", img="jennifer-walters.jpg", power=92, speed=62, brain=88, overall=86),
    dict(id="panther", at=71.58, en="BLACK PANTHER", ml="ബ്ലാക്ക് പാന്തർ", img="tchalla.jpg", power=80, speed=86, brain=88, overall=83),
    dict(id="groot", at=82.48, en="GROOT", ml="ഗ്രൂട്ട്", img="groot.jpg", power=84, speed=48, brain=40, overall=77),
    dict(id="strange", at=95.82, en="DOCTOR STRANGE", ml="ഡോക്ടർ സ്ട്രേഞ്ച്", img="stephen-strange.jpg", power=94, speed=70, brain=96, overall=93),
    dict(id="thanos", at=114.27, en="THANOS", ml="താനോസ്", img="thanos.jpg", power=99, speed=72, brain=90, overall=98),
    dict(id="vision", at=137.47, en="VISION", ml="വിഷൻ", img="vision.jpg", power=90, speed=84, brain=95, overall=91),
]
RECAP = [("vision", 137.47), ("thanos", 141.55), ("shehulk", 143.45), ("groot", 144.95)]
LAUGHS = [108.78]
COUNTDOWN = [149.88, 150.24, 150.6]  # "3, 2, 1" (estimated inside the 149.82–150.84 phrase)
TITLE = 7.15  # "Build the strongest team …"


def speech_env(y):
    sos = butter(4, [150, 3500], "bandpass", fs=SR, output="sos")
    v = sosfilt(sos, y)
    hop = SR // 100
    k = len(v) // hop
    e = 20 * np.log10(np.sqrt((v[: k * hop].reshape(k, hop) ** 2).mean(1)) + 1e-9)
    return np.convolve(e, np.ones(5) / 5, "same")


def quietest(e, t, span=0.12):
    """frame-aligned time within ±span of t with the lowest 10 ms energy"""
    best, bt = 1e9, t
    for f in range(int((t - span) * FPS), int((t + span) * FPS) + 1):
        tt = f / FPS
        i = int(round(tt * 100))
        if 0 <= i < len(e) and e[i] < best:
            best, bt = e[i], tt
    return bt


def main():
    os.makedirs(PUB, exist_ok=True)
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "src", "series", "marvel-team"), exist_ok=True)
    raw = os.path.join(PUB, "_raw.wav")
    subprocess.run([FF, "-y", "-v", "error", "-i", SRC, "-vn", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_f32le", raw], check=True)
    y, _ = sf.read(raw, dtype="float32")
    os.remove(raw)
    e = speech_env(y.mean(1))
    fl, sp = np.percentile(e, 10), np.percentile(e, 95)
    on = e > fl + 0.35 * (sp - fl)

    # long pauses inside [START, END]
    gaps, i, k = [], int(START * 100), int(END * 100)
    while i < k:
        if not on[i]:
            j = i
            while j < k and not on[j]:
                j += 1
            if (j - i) / 100 > GAP_MAX:
                gaps.append((i / 100, j / 100))
            i = j
        else:
            i += 1

    # segments: cut out the middle of each long pause, keeping KEEP_GAP split around it
    segs, a = [], round(START * FPS) / FPS
    for g0, g1 in gaps:
        out_t = quietest(e, g0 + KEEP_GAP * 0.5, 0.06)
        in_t = quietest(e, g1 - KEEP_GAP * 0.5, 0.06)
        if in_t - out_t < 2 / FPS:
            continue
        if out_t > a:
            segs.append([a, out_t])
        a = in_t
    segs.append([a, round(END * FPS) / FPS])

    # output clock
    out, t = [], 0.0
    for s0, s1 in segs:
        out.append(dict(src=round(s0, 4), end=round(s1, 4), at=round(t, 4)))
        t += s1 - s0
    total = round(t, 4)

    def m(ts):  # source → output time (inside a kept segment, or the next segment start)
        for sg in out:
            if ts < sg["end"]:
                return round(sg["at"] + max(0.0, ts - sg["src"]), 3)
        return total

    edit = dict(
        total=total,
        segments=out,
        title=m(TITLE),
        picks=[dict(p, at=m(p["at"])) for p in PICKS],
        recap=[dict(id=i_, at=m(t_)) for i_, t_ in RECAP],
        laughs=[m(t_) for t_ in LAUGHS],
        countdown=[m(t_) for t_ in COUNTDOWN],
    )
    with open(os.path.join(ROOT, "src", "series", "marvel-team", "edit.json"), "w") as f:
        json.dump(edit, f, ensure_ascii=False, indent=1)

    # cut dialogue: 10 ms equal-power crossfade at every join (each join sits inside a pause, so the room hum
    # runs on without a dip or tick); each piece borrows 5 ms of source on either side, total length unchanged
    h = int(XF * SR / 2)
    w = np.linspace(0, np.pi / 2, 2 * h, dtype=np.float32)[:, None]
    fin, fout = np.sin(w), np.cos(w)
    d = np.zeros((int(round(sum(b - a for a, b in segs) * SR)) + 2 * h, 2), np.float32)
    pos = 0
    for j, (s0, s1) in enumerate(segs):
        a, b = int(round(s0 * SR)), int(round(s1 * SR))
        c = y[a - h : b + h].copy()
        if j == 0:
            c[: 2 * h] *= fin
        else:
            c[: 2 * h] *= fin
        c[-2 * h :] *= fout
        d[pos : pos + len(c)] += c
        pos += b - a
    d = d[h : h + pos]
    sf.write(os.path.join(PUB, "dialogue.wav"), d, SR, subtype="PCM_24")
    sf.write(os.path.join(ROOT, "out", "marvel-team-dialogue.wav"), d, SR, subtype="PCM_24")
    subprocess.run([FF, "-y", "-v", "error", "-i", os.path.join(ROOT, "out", "marvel-team-dialogue.wav"), "-c:a", "aac", "-b:a", "256k", os.path.join(ROOT, "out", "marvel-team-dialogue.m4a")], check=True)

    print(f"{len(segs)} segments, {len(gaps)} pauses shortened, {END - START:.1f} s → {total:.2f} s")
    for p in edit["picks"]:
        print(f"  {p['en']:<15} {p['at']:7.2f}")

    if "--proxy" in sys.argv:
        grade = (
            "eq=contrast=1.12:saturation=1.18:gamma=0.92:brightness=-0.03,"
            "colorbalance=rs=-0.04:bs=0.06:rm=0.05:gm=0.01:bm=-0.04:rh=0.02:bh=-0.02,"
            "curves=master='0/0.02 0.25/0.2 0.75/0.8 1/0.97'"
        )
        subprocess.run(
            [FF, "-y", "-v", "error", "-stats", "-i", SRC, "-an", "-vf", f"format=yuv420p10le,{grade},format=yuv420p",
             "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-g", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
             os.path.join(PUB, "cam.mp4")],
            check=True,
        )


if __name__ == "__main__":
    main()
