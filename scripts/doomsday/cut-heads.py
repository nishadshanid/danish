#!/usr/bin/env python3
"""Cut round character heads for the stick figures.

  python3 -I scripts/doomsday/cut-heads.py scripts/doomsday/heads-<episode>.json [name ...]

Spec: {"dir": "public/doomsday/<episode>", "heads": [{"name", "src", "t"?, "cx", "cy", "size", "gamma"?}]}
`src` is a still or clip inside `dir`, or a portrait under media-src/ (path from the project root); cx / cy / size are in a 960-wide frame. Writes <dir>/heads/<name>.png (384 px, round).
"""
import json, os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
from PIL import Image, ImageDraw, ImageOps  # noqa: E402

spec = json.load(open(sys.argv[1]))
only = sys.argv[2:]
d = os.path.join(ROOT, spec["dir"])
os.makedirs(os.path.join(d, "heads"), exist_ok=True)
for hd in spec["heads"]:
    if only and hd["name"] not in only:
        continue
    src = os.path.join(ROOT, hd["src"]) if hd["src"].startswith("media-src/") else os.path.join(d, hd["src"])
    if src.endswith(".mp4"):
        tmp = os.path.join(tempfile.mkdtemp(), "f.png")
        subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffmpeg"), "-v", "error", "-y", "-ss", str(hd.get("t", 0)), "-i", src, "-frames:v", "1", tmp], check=True)
        src = tmp
    im = Image.open(src).convert("RGB")
    k = im.width / 960
    r = hd["size"] / 2
    box = [int((hd["cx"] - r) * k), int((hd["cy"] - r) * k), int((hd["cx"] + r) * k), int((hd["cy"] + r) * k)]
    im = im.crop(box).resize((384, 384), Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=(0.5, 0.5))
    g = hd.get("gamma", 1.0)
    if g != 1.0:
        im = im.point(lambda v: int(255 * (v / 255) ** (1 / g)))
    mask = Image.new("L", (1024, 1024), 0)
    ImageDraw.Draw(mask).ellipse([4, 4, 1020, 1020], fill=255)
    im.putalpha(mask.resize((384, 384), Image.LANCZOS))
    out = os.path.join(d, "heads", hd["name"] + ".png")
    im.save(out)
    print(out)
