#!/usr/bin/env python3
"""Cut a character out of a picture for a thumbnail (transparent PNG).

  python3 -I scripts/thumbs/cutout.py <src> <name> [--crop=x,y,w,h] [--model=isnet-general-use]

--crop is in fractions of the source (0..1) and is applied before cutting, so only the wanted character is in frame.
Writes public/thumbs/cut/<name>.png, trimmed to the character. Uses rembg (tools/pylib-cut, runs on this computer;
the model is downloaded once to ~/.u2net). Look at the result: hair and thin objects (claws) can need another source.
"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib-cut"))
from PIL import Image  # noqa: E402
from rembg import new_session, remove  # noqa: E402

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--"))
src, name = args
im = Image.open(src if os.path.isabs(src) else os.path.join(ROOT, src)).convert("RGB")
if "crop" in opt:
    x, y, w, h = (float(v) for v in opt["crop"].split(","))
    im = im.crop((int(x * im.width), int(y * im.height), int((x + w) * im.width), int((y + h) * im.height)))
out = remove(im, session=new_session(opt.get("model", "isnet-general-use")), post_process_mask=True)
box = out.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
out = out.crop(box)
dst = os.path.join(ROOT, "public", "thumbs", "cut", name + ".png")
os.makedirs(os.path.dirname(dst), exist_ok=True)
out.save(dst)
print(dst, out.size)
