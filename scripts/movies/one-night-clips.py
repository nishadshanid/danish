#!/usr/bin/env python3
"""Cut the vertical clips for ms-one-night from the official trailers (media-src/movies/one-night/).

    python3 -I scripts/movies/one-night-clips.py [name ...]

Each entry: name, trailer, start, length (s), crop centre x (fraction of the width). The crop is a 9:16 window of the
picture (AK vs AK: full height; Maanagaram: the 818-px active area of the letterboxed trailer), scaled to 1080×1920, muted.
"""
import os, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SRC = {"ak": ("lXZPMb51IQU.mp4", 0, 1080), "m": ("R7MR12XOMGQ.mp4", 130, 818)}
CLIPS = [("ak-police2", "ak", 106.2, 1.2, 0.66), ("ak-anurag-yell", "ak", 104.3, 1.75, 0.22),  # start/length trimmed to the longest stretch without a cut (scene detection on the cropped clip)
    ("ak-stage", "ak", 6.2, 3.4, 0.33),
    ("ak-argue", "ak", 3.3, 2.1, 0.27),
    ("ak-anil-smile", "ak", 10.1, 1.31, 0.47),
    ("ak-anurag-chair", "ak", 35.35, 3.3, 0.42),
    ("ak-anurag-chair2", "ak", 24.75, 1.4, 0.42),
    ("ak-anil-uniform", "ak", 27.65, 0.45, 0.5),
    ("ak-daughter", "ak", 29.04, 0.72, 0.62),
    ("ak-street", "ak", 30.28, 1.18, 0.45),
    ("ak-plead", "ak", 34.0, 1.1, 0.5),
    ("ak-phone", "ak", 44.0, 1.0, 0.55),
    ("ak-crowd", "ak", 45.34, 1.36, 0.45),
    ("ak-filming", "ak", 47.91, 1.19, 0.5),
    ("ak-night-crowd", "ak", 50.0, 1.19, 0.3),
    ("ak-kick", "ak", 52.0, 1.23, 0.5),
    ("ak-close", "ak", 60.22, 0.56, 0.35),
    ("ak-phone-show", "ak", 61.0, 1.3, 0.5),
    ("ak-crowd2", "ak", 64.42, 1.06, 0.5),
    ("ak-taxi", "ak", 77.0, 0.56, 0.5),
    ("ak-uniform2", "ak", 79.26, 0.94, 0.55),
    ("ak-bookstore", "ak", 88.1, 0.9, 0.4),
    ("ak-crowd3", "ak", 89.0, 0.61, 0.6),
    ("ak-box", "ak", 92.09, 0.81, 0.47),
    ("ak-police", "ak", 101.4, 2.3, 0.55),
    ("ak-police3", "ak", 110.55, 1.95, 0.5),
    ("m-aerial", "m", 7.1, 3.6, 0.5),
    ("m-walk", "m", 5.65, 1.11, 0.5),
    ("m-road", "m", 17.47, 0.97, 0.5),
    ("m-office", "m", 4.23, 1.37, 0.33),
    ("m-smoke", "m", 0.36, 1.84, 0.62),
    ("m-sundeep2", "m", 30.3, 1.02, 0.3),
    ("m-van", "m", 32.45, 2.5, 0.5),
    ("m-boss", "m", 35.1, 0.65, 0.42),
    ("m-cab", "m", 41.2, 1.9, 0.4),
    ("m-sri-held", "m", 44.34, 2.14, 0.6),
    ("m-sri-sit", "m", 51.0, 1.4, 0.57),
    ("m-pray", "m", 57.38, 1.65, 0.5),
    ("m-taxi-driver", "m", 71.4, 0.9, 0.55),
    ("m-gangphone", "m", 75.3, 0.8, 0.3),
    ("m-punch", "m", 77.22, 0.93, 0.4),
    ("m-angry", "m", 80.7, 1.2, 0.45),
    ("m-gangclose", "m", 83.35, 0.7, 0.5),
    ("m-beating", "m", 91.45, 1.3, 0.35),
    ("m-computer", "m", 96.6, 0.9, 0.5),
    ("m-windshield", "m", 97.6, 0.65, 0.5),
    ("m-aerial2", "m", 98.5, 0.69, 0.55),
    ("m-street", "m", 99.5, 0.56, 0.6),
    ("m-knife", "m", 100.62, 0.48, 0.4),
    ("m-shopphone", "m", 101.85, 1.02, 0.5),
]
# extra frames to skip at the head / length to keep, where a scan (scene > 0.12) still found a stray cut
HEAD = {"ak-anurag-chair": .17, "ak-bookstore": .09, "ak-box": .13, "ak-close": .09, "ak-crowd2": .09, "ak-crowd3": .09, "ak-filming": .09, "ak-kick": .09, "ak-police": .09, "m-street": .09}
KEEP = {"ak-daughter": .40, "ak-anurag-chair2": 1.0, "ak-bookstore": .45, "ak-crowd2": .33}
only = sys.argv[1:]
out = os.path.join(ROOT, "public/movies/one-night"); os.makedirs(out, exist_ok=True)
for name, s, a, d, xc in CLIPS:
    if only and name not in only: continue
    f, y, h = SRC[s]; w = int(h * 9 / 16) // 2 * 2
    x = max(0, min(1920 - w, int(xc * 1920 - w / 2)))
    a, d = a + 0.1, d - 0.16
    hd = HEAD.get(name, 0); a, d = a + hd, min(d - hd, KEEP.get(name, 99))  # safety margin: trailers bleed 2–3 frames of the neighbouring shot around a cut
    subprocess.run([FF, "-v", "error", "-y", "-ss", str(a), "-t", str(d), "-i", os.path.join(ROOT, "media-src/movies/one-night", f), "-an",
                    "-vf", f"select=gte(n\\,2),setpts=N/24/TB,crop={w}:{h}:{x}:{y},scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "24",
                    os.path.join(out, name + ".mp4")], check=True)
print("done")
