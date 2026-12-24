"""Cut a cartoon off a white background: flood-fill near-white from the borders, keep enclosed whites (face, shoes).
usage: python3 -I scripts/doomsday/cutout-white.py <src.png> <out.png>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "pylib"))
import numpy as np
from PIL import Image, ImageFilter
from collections import deque

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im).astype(np.int16)
H, W, _ = a.shape
light = (a.min(axis=2) > 200) & ((a.max(axis=2) - a.min(axis=2)) < 40)
bg = np.zeros((H, W), bool)
q = deque()
for x in range(W):
    for y in (0, H - 1):
        if light[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
for y in range(H):
    for x in (0, W - 1):
        if light[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and light[ny, nx] and not bg[ny, nx]:
            bg[ny, nx] = True; q.append((ny, nx))
alpha = Image.fromarray(((~bg) * 255).astype(np.uint8))
# grow 1px into the light fringe then soften
alpha = alpha.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
rgba = im.convert("RGBA"); rgba.putalpha(alpha)
bbox = rgba.getbbox(); rgba = rgba.crop(bbox)
rgba.save(out); print(out, rgba.size)
