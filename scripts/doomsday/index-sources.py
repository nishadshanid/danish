#!/usr/bin/env python3
"""Shot index + contact sheets for every source in media-src/doomsday/before/index.json.

    python3 -I scripts/doomsday/index-sources.py [slug ...]

For each source file writes, in media-src/doomsday/before/_index/<slug>[-k]/:
  shots.json   [{i, start, end, dur}]  from ffmpeg scene detection (gt(scene,0.25)); trailer shots are short, so
               clips must be picked inside one shot (or joined shots of the same scene), never across a cut
  sheet-NN.jpg contact sheets, one tile per shot (its middle frame), 6 columns × 5 rows, 320 px wide tiles,
               read left to right, top to bottom; tile k on sheet NN is shot (NN-1)*30 + k
Shots under 0.5 s are kept in shots.json but get no tile.
"""
import json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
FP = os.path.join(ROOT, "tools", "ffmpeg", "ffprobe")
BASE = os.path.join(ROOT, "media-src", "doomsday", "before")
idx = json.load(open(os.path.join(BASE, "index.json")))
only = sys.argv[1:]
seen = {}
for e in idx:
    if not e.get("file") or (only and e["slug"] not in only):
        continue
    k = seen.get(e["slug"], 0)
    seen[e["slug"]] = k + 1
    name = e["slug"] + (f"-{k + 1}" if k else "")
    src = os.path.join(ROOT, e["file"])
    out = os.path.join(BASE, "_index", name)
    if os.path.exists(os.path.join(out, "shots.json")):
        continue
    os.makedirs(out, exist_ok=True)
    dur = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip())
    err = subprocess.run([FF, "-hide_banner", "-i", src, "-map", "0:v:0", "-vf", "scale=480:-2,select='gt(scene,0.25)',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    cuts = [0.0] + [float(x) for x in re.findall(r"pts_time:([\d.]+)", err)] + [dur]
    shots = [{"i": i, "start": round(a, 3), "end": round(b, 3), "dur": round(b - a, 3)} for i, (a, b) in enumerate(zip(cuts, cuts[1:])) if b - a > 0.08]
    for i, s in enumerate(shots):
        s["i"] = i
    tiles = [s for s in shots if s["dur"] >= 0.5]
    for s in tiles:
        s["tile"] = tiles.index(s)
    tmp = os.path.join(out, "t")
    os.makedirs(tmp, exist_ok=True)
    for s in tiles:
        subprocess.run([FF, "-y", "-loglevel", "error", "-ss", f"{(s['start'] + s['end']) / 2:.3f}", "-i", src, "-map", "0:v:0", "-frames:v", "1", "-vf", "scale=320:180:force_original_aspect_ratio=decrease,pad=320:180:(ow-iw)/2:(oh-ih)/2", "-q:v", "4", os.path.join(tmp, f"{s['tile']:04d}.jpg")])
    for n in range(0, len(tiles), 30):
        subprocess.run([FF, "-y", "-loglevel", "error", "-start_number", str(n), "-i", os.path.join(tmp, "%04d.jpg"), "-frames:v", "1", "-vf", "tile=6x5:padding=4:color=white", "-q:v", "4", os.path.join(out, f"sheet-{n // 30 + 1:02d}.jpg")])
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    json.dump({"slug": e["slug"], "file": e["file"], "title": e.get("upload_title") or e.get("title"), "duration": dur, "shots": shots}, open(os.path.join(out, "shots.json"), "w"), indent=1)
    print(name, f"{dur:.0f}s", len(shots), "shots", len(tiles), "tiles", flush=True)
