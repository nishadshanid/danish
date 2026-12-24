#!/usr/bin/env python3
"""PCL tournament video: player photos from the auction PDF images -> label-free cut-outs + photo tiles.
usage: <venv>/bin/python -I scripts/pcl/prep_tournament.py <pdfimages dir> <out dir>
Images come from `pdfimages -j IMG_1347.pdf <dir>/im` (page 1 = poster, page 41 has an extra smask)."""
import sys, os, glob, subprocess
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from rembg import remove, new_session

SRC, OUT = sys.argv[1:3]
os.makedirs(f"{OUT}/faces", exist_ok=True)
os.makedirs(f"{OUT}/photos", exist_ok=True)
lst = subprocess.run(["pdfimages", "-list", "/home/nishad/Work/PCL/GENERAL/IMG_1347.pdf"], capture_output=True, text=True).stdout.splitlines()[2:]
rows = [l.split() for l in lst]
imgs = [(int(r[0]), int(r[1])) for r in rows if r[5] == "rgb" and int(r[0]) >= 2]  # (page, num)
sess = new_session("isnet-general-use")


def label_box(im):
    """bbox (x0, y0, x1, y1) of the white name label: the biggest near-white, rectangle-filling
    component (text strokes filled as holes) at least a third of the width wide. None if not found."""
    from scipy import ndimage
    g = np.asarray(im.convert("L"))
    white = ndimage.binary_fill_holes(g >= 232)
    lab, n = ndimage.label(white)
    h, w = g.shape
    best, area = None, 0
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        ys, xs = sl
        bw, bh = xs.stop - xs.start, ys.stop - ys.start
        if bw < w * 0.3 or bh < h * 0.04:
            continue
        fill = (lab[sl] == i).mean()
        if fill > 0.9 and bw * bh > area:
            best, area = (xs.start, ys.start, xs.stop, ys.stop), bw * bh
    return best


# manual source crops (fractions) where the subject is off-centre or shares the frame
OVERRIDE = {45: (0.42, 0.0, 1.0, 1.0)}
RAW = {12: (0.45, 0.15, 1.0, 0.62), 37: (0.0, 0.0, 1.0, 0.6)}  # crop the raw image directly (label detection fooled by sky)

for k, (page, num) in enumerate(imgs):
    f = f"{SRC}/im-{num:03d}.jpg"
    im = Image.open(f).convert("RGB")
    box = label_box(im) if (k + 1) not in RAW else None
    if (k + 1) in RAW:
        fx0, fy0, fx1, fy1 = RAW[k + 1]
        im = im.crop((int(im.width * fx0), int(im.height * fy0), int(im.width * fx1), int(im.height * fy1)))
    y0, y1 = (box[1], box[3]) if box else (im.height, im.height)
    if box:
        if (y0 + y1) / 2 > im.height * 0.5:
            im = im.crop((0, 0, im.width, max(y0 - 8, int(im.height * 0.35))))
        else:
            im = im.crop((0, min(y1 + 8, int(im.height * 0.6)), im.width, im.height))
    name = f"{k + 1:02d}"
    if k + 1 in OVERRIDE:
        fx0, fy0, fx1, fy1 = OVERRIDE[k + 1]
        im = im.crop((int(im.width * fx0), int(im.height * fy0), int(im.width * fx1), int(im.height * fy1)))
    # photo tile: top-weighted 4:5 crop
    W, H = im.size
    tw = min(W, int(H * 0.8))
    th = int(tw * 1.25)
    th = min(th, H)
    r = remove(im, session=sess, post_process_mask=True)
    al = np.asarray(r.getchannel("A")) > 60
    ys, xs = np.nonzero(al)
    if len(ys) == 0:
        print(name, "no person", flush=True)
        continue
    top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    ph = bot - top
    # head centre: centroid of the top 8% of the person
    hx = int(xs[ys < top + max(8, ph * 0.08)].mean())
    # shoulder width: widest row in the top 35%
    widths = [al[y].sum() for y in range(top, top + int(ph * 0.35))]
    sw = max(widths)
    ch = int(min(ph, max(sw * 1.25, (right - left) * 0.85)))
    cw = int(min(right - left, sw * 1.15))
    cx0 = max(0, hx - cw // 2)
    face = r.crop((cx0, max(0, top - int(ch * 0.06)), cx0 + cw, top + ch))
    rgb = face.convert("RGB"); a = face.getchannel("A")
    rgb = ImageEnhance.Contrast(rgb).enhance(1.05)
    rgb = ImageEnhance.Color(rgb).enhance(1.05).filter(ImageFilter.UnsharpMask(1.2, 35, 2))
    face = rgb.convert("RGBA"); face.putalpha(a)
    if face.height > 900:
        face = face.resize((int(face.width * 900 / face.height), 900), Image.LANCZOS)
    face.save(f"{OUT}/faces/{name}.png")
    # photo tile centred on the head
    px0 = int(np.clip(hx - tw / 2, 0, W - tw))
    py0 = int(np.clip(top - th * 0.12, 0, H - th))
    tile = im.crop((px0, py0, px0 + tw, py0 + th)).resize((480, 600), Image.LANCZOS)
    tile = ImageEnhance.Contrast(tile).enhance(1.05)
    tile.save(f"{OUT}/photos/{name}.jpg", quality=90)
    print(name, "page", page, "label", (y0, y1), "face", face.size, flush=True)
