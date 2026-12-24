#!/usr/bin/env python3
"""
Prepare the enhanced character art (white backgrounds) as transparent sprites.

  python3 -I scripts/prepare-characters.py

Reads characters/Danish/*.png and characters/Jack/*.png, removes the pure-white
background (including white gaps enclosed between arms and body, but keeping eye
whites and teeth, which sit inside cream skin), anti-aliases the cut edge toward the
black outline, trims, and writes public/characters/<who>/<pose>.png plus
src/characters/manifest.json. Also copies the channel logo to public/brand/logo.png.
"""
import json
import os
import shutil
from collections import deque

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "characters")

# pose name → source file (Danish uses the V2 art with effect lines; `-plain` = V1)
DANISH = {
    "hero": "Danish V1_enhanced.png",
    "hero-rays": "Danish V2_enhanced.png",
    "explaining": "Danish Explaining V2_enhanced.png",
    "pointing": "Danish Pointing V2_enhanced.png",
    "thinking": "Danish Thinking V2_enhanced.png",
    "presenting": "Danish Presenting V2_enhanced.png",
    "curious": "Danish Curious V2_enhanced.png",
    "helping": "Danish Helping V2_enhanced.png",
    "learning": "Danish Learning V2_enhanced.png",
    "creating": "Danish Creating V2_enhanced.png",
    "focused": "Danish Focus V2_enhanced.png",
    "celebrating": "Danish Celebrating V2_enhanced.png",
    "confident": "Danish Confident V2_enhanced.png",
    "outro": "Danish Outro V2_enhanced.png",
    "explaining-plain": "Danish Explaining V1_enhanced.png",
    "pointing-plain": "Danish Pointing V1_enhanced.png",
    "thinking-plain": "Danish Thinking V1_enhanced.png",
    "presenting-plain": "Danish Presenting V1_enhanced.png",
    "curious-plain": "Danish Curious V1_enhanced.png",
    "helping-plain": "Danish Helping V1_enhanced.png",
    "learning-plain": "Danish Learning V1_enhanced.png",
    "creating-plain": "Danish creating V1_enhanced.png",
    "focused-plain": "Danish Focused V1_enhanced.png",
    "celebrating-plain": "Danish Celebrating V1_enhanced.png",
    "confident-plain": "Danish Confident V1_enhanced.png",
    "outro-plain": "Danish Outro V1_enhanced.png",
}
JACK = {
    "hero": "Jack V2_enhanced.png",
    "hero-plain": "Jack V1_enhanced.png",
    "neutral": "Jack Neutral_enhanced.png",
    "shrug": "Jack IDK_enhanced.png",
    "confused": "Jack Confused_enhanced.png",
    "bored": "Jack Bored_enhanced.png",
    "overwhelmed": "Jack Overwelmed_enhanced.png",
    "procrastinating": "Jack Procrastination_enhanced.png",
    "trying": "Jack Trying_enhanced.png",
    "gaveup": "Jack GaveUp_enhanced.png",
    "distracted": "Jack Distracted_enhanced.png",
    "overconfident": "Jack Overconfident_enhanced.png",
    "panicking": "Jack Panicking_enhanced.png",
    "sleeping": "Jack Sleeping_enhanced.png",
}


def is_white(p):
    return min(p) >= 244 and max(p) - min(p) <= 8


def is_cream(p):
    r, g, b = p
    return (r + g + b) / 3 > 205 and 10 <= max(p) - min(p) <= 45 and r >= g >= b


def cut(img):
    w, h = img.size
    px = list(img.getdata())
    n = w * h
    white = bytearray(1 if is_white(px[i]) else 0 for i in range(n))
    remove = bytearray(n)
    seen = bytearray(n)
    for start in range(n):
        if not white[start] or seen[start]:
            continue
        comp = []
        border = False
        q = deque([start])
        seen[start] = 1
        while q:
            i = q.popleft()
            comp.append(i)
            x, y = i % w, i // w
            if x == 0 or y == 0 or x == w - 1 or y == h - 1:
                border = True
            for j in (i - 1 if x > 0 else -1, i + 1 if x < w - 1 else -1, i - w if y > 0 else -1, i + w if y < h - 1 else -1):
                if j >= 0 and white[j] and not seen[j]:
                    seen[j] = 1
                    q.append(j)
        drop = border
        if not border:
            # enclosed white: a gap between arm and body (surrounded by hoodie/trousers) is removed;
            # eye whites, teeth, chart boards and thought bubbles (surrounded by skin or outline) stay.
            cream = clothes = 0
            step = max(1, len(comp) // 300)
            for i in comp[::step]:
                x, y = i % w, i // w
                for d in (5, 10, 16, 24):
                    for dx, dy in ((d, 0), (-d, 0), (0, d), (0, -d)):
                        xx, yy = x + dx, y + dy
                        if not (0 <= xx < w and 0 <= yy < h):
                            continue
                        p = px[yy * w + xx]
                        L = sum(p) / 3
                        c = max(p) - min(p)
                        if is_white(p) or max(p) < 40 or (c <= 12 and L > 90):
                            continue  # background, outline black, or anti-aliasing grey
                        if is_cream(p):
                            cream += 1
                        elif c > 45 or (c <= 12 and 25 <= L <= 90):
                            clothes += 1
            drop = clothes > 0 and clothes >= 3 * cream
        if drop:
            for i in comp:
                remove[i] = 1
    # alpha + anti-aliased edges toward the black outline
    alpha = bytearray(255 for _ in range(n))
    out = list(px)
    for i in range(n):
        if remove[i]:
            alpha[i] = 0
    for i in range(n):
        if remove[i]:
            continue
        x, y = i % w, i // w
        near = False
        for dy in (-2, -1, 0, 1, 2):
            yy = y + dy
            if yy < 0 or yy >= h:
                continue
            for dx in (-2, -1, 0, 1, 2):
                xx = x + dx
                if 0 <= xx < w and remove[yy * w + xx]:
                    near = True
                    break
            if near:
                break
        if not near:
            continue
        p = px[i]
        if max(p) - min(p) <= 14:
            L = sum(p) / 3
            a = max(0, min(255, int((255 - L) * 255 / 230)))
            alpha[i] = a
            out[i] = (0, 0, 0)
    res = Image.new("RGBA", (w, h))
    res.putdata([(c[0], c[1], c[2], alpha[k]) for k, c in enumerate(out)])
    bbox = res.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    if bbox:
        res = res.crop((max(0, bbox[0] - 2), max(0, bbox[1] - 2), min(w, bbox[2] + 2), min(h, bbox[3] + 2)))
    return res


def main():
    manifest = {}
    for who, table, folder in (("danish", DANISH, "Danish"), ("jack", JACK, "Jack")):
        outdir = os.path.join(ROOT, "public", "characters", who)
        if os.path.isdir(outdir):
            shutil.rmtree(outdir)
        os.makedirs(outdir)
        manifest[who] = {}
        for pose, fname in table.items():
            img = Image.open(os.path.join(SRC, folder, fname)).convert("RGB")
            spr = cut(img)
            spr.save(os.path.join(outdir, f"{pose}.png"), optimize=True)
            manifest[who][pose] = {"file": f"characters/{who}/{pose}.png", "w": spr.width, "h": spr.height}
            print(f"{who}/{pose}: {spr.width}x{spr.height}")
    with open(os.path.join(ROOT, "src", "characters", "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    os.makedirs(os.path.join(ROOT, "public", "brand"), exist_ok=True)
    shutil.copy(os.path.join(SRC, "Danish of all Trades Logo.png"), os.path.join(ROOT, "public", "brand", "logo.png"))
    print("logo → public/brand/logo.png")


if __name__ == "__main__":
    main()
