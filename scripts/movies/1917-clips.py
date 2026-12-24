#!/usr/bin/env python3
"""Cut the vertical clips for ms-1917 from the official trailer (media-src/movies/1917/trailer1.mp4, 2.39:1 picture
at y 138, 804 px tall).

    python3 -I scripts/movies/1917-clips.py [name ...]

Each entry: name, start, length (s), crop centre x (fraction of the width), optional end x (slow pan across the shot).
The crop is a 9:16 window of the picture scaled to 1080×1920, muted. 0.1 s is trimmed from the head and tail and the
first two frames dropped, because trailers bleed 2–3 frames of the neighbouring shot around a cut.
"""
import os, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
SRC, Y, H = os.path.join(ROOT, "media-src/movies/1917/trailer1.mp4"), 140, 800
CLIPS = [
    ("trench-walk", 2.3, 2.5, 0.5), ("trench-walk2", 4.85, 1.2, 0.5), ("two-talk", 6.1, 0.95, 0.6),
    ("dugout", 10.0, 1.65, 0.3), ("march", 11.95, 2.9, 0.5), ("dugout2", 16.0, 1.6, 0.66),
    ("forest", 19.2, 2.7, 0.75), ("nomans-run", 22.0, 1.15, 0.3), ("wire", 23.2, 2.1, 0.5),
    ("officer", 26.7, 1.25, 0.78), ("chalk", 29.2, 1.8, 0.5), ("ridge-run", 31.85, 0.7, 0.5),
    ("door", 35.15, 5.85, 0.55), ("tunnel", 47.0, 1.5, 0.78), ("bunker", 55.0, 3.0, 0.55),
    ("dust-run", 70.2, 2.3, 0.45), ("burning-town", 85.0, 0.85, 0.58), ("ridge-smoke", 85.9, 1.15, 0.4),
    ("planes", 87.1, 1.05, 0.72), ("crawl", 88.2, 1.15, 0.5), ("farm", 89.4, 1.1, 0.5),
    ("flare", 93.0, 0.9, 0.5), ("jump", 93.9, 1.2, 0.47), ("gate", 100.95, 0.6, 0.5),
    ("arches", 102.2, 1.3, 0.55), ("plane-fire", 103.6, 0.75, 0.5), ("church", 109.6, 1.3, 0.42),
    ("river", 112.4, 1.1, 0.62), ("sandbags", 114.2, 0.95, 0.6), ("faces", 120.0, 3.1, 0.3),
    ("battle-run", 123.25, 6.9, 0.58),
]
only = sys.argv[1:]
out = os.path.join(ROOT, "public/movies/1917"); os.makedirs(out, exist_ok=True)
w = int(H * 9 / 16) // 2 * 2
for c in CLIPS:
    name, a, d, xc = c[:4]; x1 = c[4] if len(c) > 4 else xc
    if only and name not in only: continue
    a, d = a + 0.1, d - 0.16
    px = lambda f: max(0, min(1920 - w, int(f * 1920 - w / 2)))
    n = max(1, round(d * 24))
    xe = f"{px(xc)}+({px(x1) - px(xc)})*min(n/{n}\\,1)" if x1 != xc else str(px(xc))
    subprocess.run([FF, "-v", "error", "-y", "-ss", str(a), "-t", str(d), "-i", SRC, "-an",
                    "-vf", f"fps=24,select=gte(n\\,2),setpts=N/24/TB,crop={w}:{H}:{xe}:{Y},scale=1080:1920:flags=lanczos",
                    "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "24", os.path.join(out, name + ".mp4")], check=True)
print("done")
