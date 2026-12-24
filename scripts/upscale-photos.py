#!/usr/bin/env python3
"""Upscale small photos with Real-ESRGAN x4 (local, CPU) — super-resolution of the user's own pictures.

    tools/tts-venv/bin/python -I scripts/upscale-photos.py public/sanju [--min=1000] [--max=2000] [--out=public/sanju/up] [--blend=0.7] [--blend-only]

Every jpg/jpeg/webp/png whose longer side is under --min px is upscaled 4x (tiled), then resized so the longer side
is --max px (Lanczos) and written as PNG to --out with the same base name. Originals are never touched.
Model: tools/models/RealESRGAN_x4plus.pth (xinntao/Real-ESRGAN, BSD-3) loaded through spandrel.
--blend=0.7 mixes 70% upscale with 30% of the plain-resized original (keeps natural grain on skin, avoids the
"painted" look); --blend-only re-blends the PNGs already in --out from the originals without running the model.
"""
import os
import sys
import time

import numpy as np
import torch
from PIL import Image
from spandrel import ModelLoader

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODEL = os.path.join(ROOT, "tools", "models", "RealESRGAN_x4plus.pth")


def upscale(model, img, tile=256, pad=16):
    x = torch.from_numpy(np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0).permute(2, 0, 1)[None]
    _, _, h, w = x.shape
    out = torch.zeros((1, 3, h * 4, w * 4))
    for y0 in range(0, h, tile):
        for x0 in range(0, w, tile):
            y1, x1 = min(h, y0 + tile), min(w, x0 + tile)
            ya, xa = max(0, y0 - pad), max(0, x0 - pad)
            yb, xb = min(h, y1 + pad), min(w, x1 + pad)
            with torch.no_grad():
                o = model(x[:, :, ya:yb, xa:xb])
            out[:, :, y0 * 4:y1 * 4, x0 * 4:x1 * 4] = o[:, :, (y0 - ya) * 4:(y0 - ya) * 4 + (y1 - y0) * 4, (x0 - xa) * 4:(x0 - xa) * 4 + (x1 - x0) * 4]
    arr = (out[0].permute(1, 2, 0).clamp(0, 1).numpy() * 255).round().astype(np.uint8)
    return Image.fromarray(arr)


def blend(up, img, k):
    base = img.convert("RGB").resize(up.size, Image.BICUBIC)
    return Image.blend(base, up.convert("RGB"), k)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opts = dict(a[2:].split("=", 1) if "=" in a else (a[2:], "1") for a in sys.argv[1:] if a.startswith("--"))
    src = args[0]
    lo, hi = int(opts.get("min", 1000)), int(opts.get("max", 2000))
    k = float(opts.get("blend", 1.0))
    out_dir = opts.get("out", os.path.join(src, "up"))
    os.makedirs(out_dir, exist_ok=True)
    if "blend-only" in opts:
        for name in sorted(os.listdir(src)):
            base, ext = os.path.splitext(name)
            p = os.path.join(out_dir, base + ".png")
            if ext.lower() not in (".jpg", ".jpeg", ".webp", ".png") or not os.path.exists(p):
                continue
            up = Image.open(p)
            blend(up, Image.open(os.path.join(src, name)), k).save(p, optimize=True)
            print(f"blend {name} ({k:.0%} upscale)")
        return
    torch.set_num_threads(max(1, os.cpu_count() - 1))
    model = ModelLoader().load_from_file(MODEL).model.eval()
    for name in sorted(os.listdir(src)):
        base, ext = os.path.splitext(name)
        if ext.lower() not in (".jpg", ".jpeg", ".webp", ".png"):
            continue
        img = Image.open(os.path.join(src, name))
        if max(img.size) >= lo:
            print(f"skip  {name} ({img.size[0]}x{img.size[1]})")
            continue
        t0 = time.time()
        up = upscale(model, img)
        s = hi / max(up.size)
        if s < 1:
            up = up.resize((round(up.size[0] * s), round(up.size[1] * s)), Image.LANCZOS)
        if k < 1:
            up = blend(up, img, k)
        p = os.path.join(out_dir, base + ".png")
        up.save(p, optimize=True)
        print(f"up    {name} {img.size[0]}x{img.size[1]} → {up.size[0]}x{up.size[1]}  {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
