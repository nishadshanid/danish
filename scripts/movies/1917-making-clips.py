#!/usr/bin/env python3
"""Cut the making-of clips for ms-1917-making from the official behind-the-scenes film
(media-src/movies/1917/bts480.mp4, archive.org item 1917-bts, 854x480, picture at y 62, 356 high).
Clips keep the whole wide picture (1708x712, muted); the frame in the video crops them (fx `frame`, `pos`).
Each range sits inside one camera shot, 0.12 s away from both cuts."""
import subprocess, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = f"{ROOT}/media-src/movies/1917/bts480.mp4"
OUT = f"{ROOT}/public/movies/1917/bts"
CLIPS = [  # name, shot start, shot end
    ("viewfinder", 9.0, 10.97), ("mendes-table", 10.97, 12.25), ("trench-boom", 76.94, 78.86), ("trench-crew", 80.86, 83.19), ("storyboard", 98.08, 105.38),
    ("deakins-rig", 132.4, 134.2), ("mendes-direct", 134.2, 138.49), ("forest-steadi", 197.6, 205.96), ("farm-cam", 242.4, 244.87), ("farm-close", 244.87, 247.5),
    ("clapper", 270.27, 272.4), ("model", 382.69, 384.99), ("plan", 395.91, 400.71), ("carry", 409.34, 411.18), ("wire-rig", 422.5, 424.6), ("march-rig", 424.6, 427.6),
    ("crane-track", 433.53, 435.24), ("steadi", 501.33, 505.09), ("crane-car", 547.87, 551.63), ("track-car", 570.06, 574.6),
    ("operators", 578.02, 583.03), ("trench-aerial", 661.63, 664.26), ("church", 819.35, 825.73),
]
os.makedirs(OUT, exist_ok=True)
only = sys.argv[1:]
for name, a, b in CLIPS:
    if only and name not in only: continue
    a, b = a + 0.14, b - 0.14
    subprocess.run([f"{ROOT}/tools/ffmpeg/ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-t", f"{b - a:.3f}", "-an",
                    "-vf", "crop=854:356:0:62,scale=1708:712:flags=lanczos,unsharp=5:5:0.6,fps=24", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", f"{OUT}/{name}.mp4"], check=True)
    print(name, round(b - a, 2))
