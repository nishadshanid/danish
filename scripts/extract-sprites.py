#!/usr/bin/env python3
"""
Cut the Jack and Danish pose sheets into transparent sprites.

  python3 -I scripts/extract-sprites.py

Each pose is cropped by a hand-tuned box (above its text label). The dark sheet
background is removed by flood-filling from the crop border through pixels close
to the background colour; black outlines and dark-grey trousers stop the fill,
so they are kept. Output: public/characters/<who>/<pose>.png + src/characters/manifest.json
"""
import json
import os
from collections import deque

from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

COLS_D = [10, 262, 500, 742, 1010, 1270, 1530]
COLS_J = [10, 258, 490, 728, 975, 1225, 1530]

SHEETS = {
    "danish": {
        "file": "characters/Danish of All Trades.png",
        "extra_keys": [(40, 37, 44)],  # grey blob behind the hero pose
        "poses": {
            "hero": (175, 15, 445, 348),
            # the two left cells sit under the hero pose, so they start lower
            **{name: (COLS_D[i], (340, 352)[i] if i < 2 else 292, COLS_D[i + 1], 558) for i, name in enumerate(["explaining", "pointing", "thinking", "presenting", "curious", "helping"])},
            **{name: (COLS_D[i], 628, COLS_D[i + 1], 885) for i, name in enumerate(["learning", "creating", "focused", "celebrating", "confident", "outro"])},
        },
    },
    "jack": {
        "file": "characters/Jack of All Trades.png",
        "extra_keys": [],
        "poses": {
            "hero": (180, 40, 620, 368),
            **{name: (COLS_J[i] + (15 if i == 5 else 0), 368 if i < 3 else 340, COLS_J[i + 1], 597) for i, name in enumerate(["neutral", "shrug", "confused", "bored", "overwhelmed", "procrastinating"])},
            **{name: (COLS_J[i], 680, COLS_J[i + 1], 899) for i, name in enumerate(["trying", "gaveup", "distracted", "overconfident", "panicking", "sleeping"])},
        },
    },
}

TOL = 8  # max colour distance for a pixel to count as background
SCALE = 3  # output upscale factor


def dist(a, b):
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]), abs(a[2] - b[2]))


def key_out(img, bg, extra, ring=False):
    w, h = img.size
    px = img.load()
    keys = [bg] + list(extra)

    def is_bg(c):
        if any(dist(c, k) <= (TOL if k is bg else 7) for k in keys):
            return True
        # the soft edge of the grey blob behind the hero pose (between outline-black and trouser-grey)
        return ring and 9 <= max(c) <= 44 and max(c) - min(c) <= 9
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            q.append((x, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        if not is_bg(px[x, y][:3]):
            continue
        seen[i] = 1
        if x > 0:
            q.append((x - 1, y))
        if x < w - 1:
            q.append((x + 1, y))
        if y > 0:
            q.append((x, y - 1))
        if y < h - 1:
            q.append((x, y + 1))
    alpha = Image.new("L", (w, h), 255)
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            if seen[y * w + x]:
                ap[x, y] = 0
    # soften the cut edge by a hair
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.6))
    out = img.convert("RGBA")
    out.putalpha(alpha)
    return out


def main():
    manifest = {}
    for who, cfg in SHEETS.items():
        sheet = Image.open(os.path.join(ROOT, cfg["file"])).convert("RGB")
        bg = sheet.getpixel((8, 8))
        outdir = os.path.join(ROOT, "public", "characters", who)
        os.makedirs(outdir, exist_ok=True)
        manifest[who] = {}
        for pose, box in cfg["poses"].items():
            crop = sheet.crop(box)
            sprite = key_out(crop, bg, cfg["extra_keys"], ring=(who == "danish" and pose == "hero"))
            bbox = sprite.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
            if bbox:
                sprite = sprite.crop((max(0, bbox[0] - 2), max(0, bbox[1] - 2), min(sprite.width, bbox[2] + 2), min(sprite.height, bbox[3] + 2)))
            # 3× Lanczos upscale + gentle sharpening so the bold outlines stay crisp on a 1080×1920 frame
            sprite = sprite.resize((sprite.width * SCALE, sprite.height * SCALE), Image.LANCZOS)
            rgb = sprite.convert("RGB").filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
            alpha = sprite.getchannel("A").filter(ImageFilter.UnsharpMask(radius=1.5, percent=60, threshold=0))
            sprite = rgb.convert("RGBA")
            sprite.putalpha(alpha)
            path = os.path.join(outdir, f"{pose}.png")
            sprite.save(path, optimize=True)
            manifest[who][pose] = {"file": f"characters/{who}/{pose}.png", "w": sprite.width, "h": sprite.height}
            print(f"{who}/{pose}: {sprite.width}x{sprite.height}")
    os.makedirs(os.path.join(ROOT, "src", "characters"), exist_ok=True)
    with open(os.path.join(ROOT, "src", "characters", "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)


if __name__ == "__main__":
    main()
