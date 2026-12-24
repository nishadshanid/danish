#!/usr/bin/env python3
"""Convert a film page's images to WebP and flag the title in data.json.

    python3 -I scripts/doomsday/hub/film-assets.py x-men [more ids…]

Reads site/doomsday-hub/films/<id>.json "assets": [[source path (repo-relative), out name, width, optional [x, y, w, h] crop fractions], …]
and writes site/doomsday-hub/films/<id>/<out name>. Sets titles[].film = true for that id in data.json.
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SITE = os.path.join(ROOT, "site", "doomsday-hub")
FFMPEG = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")

dpath = os.path.join(SITE, "data.json")
data = json.load(open(dpath))
for fid in sys.argv[1:]:
    spec = json.load(open(os.path.join(SITE, "films", f"{fid}.json")))
    out = os.path.join(SITE, "films", fid)
    os.makedirs(out, exist_ok=True)
    for a in spec.get("assets", []):
        src, name, w = a[:3]
        vf = f"scale={w}:-2"
        if len(a) > 3:  # optional crop [x, y, w, h] as fractions of the source
            x, y, cw, ch = a[3]
            vf = f"crop=iw*{cw}:ih*{ch}:iw*{x}:ih*{y}," + vf
        dst = os.path.join(out, name)
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", os.path.join(ROOT, src), "-vf", vf, "-quality", "74", dst], check=True)
        print(f"{name:24s} {os.path.getsize(dst) // 1024} KB")
    for t in data["titles"]:
        if t["id"] == fid:
            t["film"] = True
json.dump(data, open(dpath, "w"), indent=1, ensure_ascii=False)
