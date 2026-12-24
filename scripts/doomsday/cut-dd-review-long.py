#!/usr/bin/env python3
"""Cut 1080p landscape clips for dd-review-long from the official 4K final trailer (spoiler-free picture only).
   python3 -I scripts/doomsday/cut-dd-review-long.py      → public/doomsday/review-long/<name>.mp4 + .jpg (mid frame)
Source 3840×1608 (2.39:1) → scale to 1080 high, crop 1920 wide at cx (0..1). Times from docs/sources-dd-review-short.md."""
import os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SRC = os.path.join(ROOT, "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4")
OUT = os.path.join(ROOT, "public/doomsday/review-long")
CLIPS = {  # name: (in, out, cx) — inside the shot cuts found by scene detection (0.08) + frame checks, 0.1–0.15 s margins
    "hall": (83.86, 85.80, 0.5), "mask": (98.97, 99.92, 0.5), "lightning": (95.13, 96.20, 0.5), "nyc": (92.40, 95.00, 0.5),
    "wasteland": (100.72, 101.50, 0.5), "tower": (103.52, 105.05, 0.5), "thorship": (110.25, 112.05, 0.5), "shipland": (117.85, 119.65, 0.5),
    "group": (123.40, 124.62, 0.5), "thor": (124.80, 126.12, 0.5), "steve": (129.20, 130.40, 0.5),
    "battleA": (136.82, 138.12, 0.5), "battleB": (138.30, 140.28, 0.5),
    "oner1": (140.50, 147.80, 0.5), "oner2": (147.80, 155.35, 0.5), "oner3": (155.95, 160.98, 0.5),
    "thorsteve": (170.06, 175.40, 0.5), "thortower": (178.12, 179.36, 0.5), "golden": (180.72, 182.08, 0.5),
}
os.makedirs(OUT, exist_ok=True)
for n, (a, b, cx) in CLIPS.items():
    o = os.path.join(OUT, n + ".mp4")
    if not os.path.exists(o):
        vf = f"scale=-2:1080:flags=lanczos,crop=1920:1080:(in_w-1920)*{cx}:0,format=yuv420p"
        subprocess.run([FF, "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-t", f"{b - a:.3f}", "-vf", vf, "-an", "-c:v", "libx264", "-crf", "17", "-preset", "slow", o], check=True)
        subprocess.run([FF, "-v", "error", "-y", "-ss", f"{(b - a) / 2:.3f}", "-i", o, "-frames:v", "1", "-q:v", "3", os.path.join(OUT, n + ".jpg")], check=True)
    print(n, "ok")
