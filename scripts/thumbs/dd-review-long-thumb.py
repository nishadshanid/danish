#!/usr/bin/env python3
"""Text-free YouTube thumbnails (1920×1080) for dd-review-long (user adds the text).
   python3 -I scripts/thumbs/dd-review-long-thumb.py → out/thumbs/doomsday/long/dd-review-long-notext-{a,b,c}.jpg
One character only (the group cut-out style was rejected): Doom from the official poster cut-out (public/thumbs/cut/cd-doom.png)
over a graded frame of the official 4K final trailer (public/thumbs/review-long/bg-*.png). Left ~45 % kept calm for text."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageChops

W, H = 1920, 1080
OUT = os.path.join(ROOT, "out/thumbs/doomsday/long"); os.makedirs(OUT, exist_ok=True)
doom = Image.open(os.path.join(ROOT, "public/thumbs/cut/cd-doom.png")).convert("RGBA")

def cover(im, cx=0.5, cy=0.5):
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - W) * cx); y = int((im.height - H) * cy)
    return im.crop((x, y, x + W, y + H))

def grade(im, blur, dark, green):
    im = im.convert("RGB").filter(ImageFilter.GaussianBlur(blur))
    im = ImageEnhance.Brightness(im).enhance(dark); im = ImageEnhance.Color(im).enhance(0.75)
    a = np.asarray(im).astype(np.float32)
    tint = np.array([0.80, 1.0 + green, 0.85]); a = a * tint
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def radial(cx, cy, r, rgb, k):
    yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - cx) / r) ** 2 + ((yy - cy) / (r * 0.8)) ** 2)
    m = np.clip(1 - d, 0, 1) ** 1.6 * k
    return Image.fromarray(np.dstack([np.full((H, W), c, np.uint8) for c in rgb] + [(m * 255).astype(np.uint8)]), "RGBA")

def vignette(img, k=0.75):
    yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    m = np.clip((d - 0.55) / 0.9, 0, 1) * k
    a = np.asarray(img).astype(np.float32) * (1 - m[..., None])
    return Image.fromarray(a.astype(np.uint8))

def left_shade(img, w=0.55, k=0.55):
    xx = np.linspace(0, 1, W)[None, :].repeat(H, 0); m = np.clip((w - xx) / w, 0, 1) ** 1.3 * k
    a = np.asarray(img).astype(np.float32) * (1 - m[..., None])
    return Image.fromarray(a.astype(np.uint8))

def rim(fig, rgb=(120, 255, 170), r=10, k=0.45):
    al = fig.split()[3]; g = al.filter(ImageFilter.GaussianBlur(r))
    glow = Image.new("RGBA", fig.size, rgb + (0,)); glow.putalpha(g.point(lambda v: int(v * k)))
    return glow

def make(name, bgfile, cx, cy, fig_h, fig_cx, fig_y, crop_frac, blur=6, dark=0.55, green=0.18, glow=(1300, 420)):
    bg = grade(cover(Image.open(os.path.join(ROOT, "public/thumbs/review-long", bgfile)), cx, cy), blur, dark, green)
    canvas = bg.convert("RGBA")
    canvas.alpha_composite(radial(glow[0], glow[1], 820, (73, 209, 139), 0.45))
    f = doom.crop((0, 0, doom.width, int(doom.height * crop_frac)))            # waist-up crop
    s = fig_h / f.height; f = f.resize((round(f.width * s), fig_h), Image.LANCZOS)
    f = ImageEnhance.Contrast(f).enhance(1.08)
    fig_x = int(fig_cx - f.width / 2)
    sh = Image.new("RGBA", f.size, (0, 0, 0, 0)); sh.putalpha(f.split()[3].filter(ImageFilter.GaussianBlur(30)).point(lambda v: int(v * 0.7)))
    canvas.alpha_composite(sh, (fig_x + 25, fig_y + 30))
    canvas.alpha_composite(rim(f), (fig_x, fig_y))
    canvas.alpha_composite(f, (fig_x, fig_y))
    # fade the figure's cut bottom edge into the frame
    yy = np.linspace(0, 1, H)[:, None].repeat(W, 1); m = np.clip((yy - 0.82) / 0.18, 0, 1) ** 1.2 * 0.85
    out = canvas.convert("RGB"); a = np.asarray(out).astype(np.float32) * (1 - m[..., None]); out = Image.fromarray(a.astype(np.uint8))
    out = vignette(left_shade(out))
    p = os.path.join(OUT, f"dd-review-long-notext-{name}.jpg"); out.save(p, quality=94); print(p)

# a: battlefield (the Sentinels, Doom far away), Doom big on the right
if not {"--text", "--ending"} & set(sys.argv): make("a", "bg-137.2.png", 0.5, 0.5, 1150, 1390, 30, 0.6)
# b: golden light over the city, Doom right (warmer)
if not {"--text", "--ending"} & set(sys.argv): make("b", "bg-181.6.png", 0.5, 0.5, 1150, 1390, 30, 0.6, blur=7, dark=0.5, green=0.12)
# c: lightning field, Doom right, more of the torso
if not {"--text", "--ending"} & set(sys.argv): make("c", "bg-95.6.png", 0.5, 0.5, 1120, 1400, 60, 0.68, blur=5, dark=0.5, green=0.05, glow=(1300, 380))


# ---------- final YouTube thumbnail with text (user, 2026-12-17): style of their "Zero to Doomsday" thumbnail ----------
from PIL import ImageDraw, ImageFont
F = lambda n: os.path.join(ROOT, "public/fonts", n)

def text_layer(txt, font, fill, spacing=0, stroke=0, stroke_fill=None):
    """Draw text (with letter spacing) on its own RGBA layer, trimmed to its box."""
    d0 = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    widths = [d0.textlength(c, font=font) for c in txt]
    if spacing == 0: widths = [d0.textlength(txt, font=font)]
    w = int(sum(widths) + spacing * (len(txt) - 1) + stroke * 2 + 40); a, b = font.getmetrics(); h = a + b + stroke * 2 + 40
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); x = 20 + stroke
    if spacing == 0:  # one run, so Malayalam conjuncts/vowel signs shape correctly
        d.text((x, 20 + stroke), txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill, features=["-kern"] if False else None)
        return lay.crop(lay.getbbox())
    for c, cw in zip(txt, widths):
        d.text((x, 20 + stroke), c, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill); x += cw + spacing
    return lay.crop(lay.getbbox())

def skew(lay, k=0.21):
    w, h = lay.size; extra = int(h * k)
    return lay.transform((w + extra, h), Image.AFFINE, (1, -k, -extra if k < 0 else 0, 0, 1, 0), Image.BICUBIC) if k < 0 else \
           lay.transform((w + extra, h), Image.AFFINE, (1, k, -extra, 0, 1, 0), Image.BICUBIC)

def gradient_fill(mask, top=(63, 191, 58), bot=(200, 230, 42)):
    w, h = mask.size; t = np.linspace(0, 1, h)[:, None, None]
    g = (np.array(top) * (1 - t) + np.array(bot) * t).repeat(w, 1).astype(np.uint8)
    im = Image.fromarray(g, "RGB").convert("RGBA"); im.putalpha(mask); return im

def shadow(lay, r=18, k=0.85, off=(10, 14)):
    sh = Image.new("RGBA", (lay.width + 120, lay.height + 120), (0, 0, 0, 0))
    m = Image.new("L", sh.size, 0); m.paste(lay.split()[3], (60 + off[0], 60 + off[1]))
    sh.putalpha(m.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * k))); return sh

def make_text():
    bg = grade(cover(Image.open(os.path.join(ROOT, "public/thumbs/review-long/bg-137.2.png"))), 6, 0.5, 0.18)
    c = bg.convert("RGBA")
    c.alpha_composite(radial(960, 330, 700, (73, 209, 139), 0.55))
    # ghost outline word behind, full width
    g = ImageFont.truetype(F("Anton-Regular.ttf"), 620)
    ghost = skew(text_layer("HYPE?", g, (0, 0, 0, 0), spacing=30, stroke=4, stroke_fill=(255, 255, 255, 60)))
    ghost = ghost.resize((1880, int(ghost.height * 1880 / ghost.width)), Image.LANCZOS)
    c.alpha_composite(ghost, (20, 1080 - ghost.height - 40))
    # Doom centred, waist-up, glow + eyes
    f = doom.crop((0, 0, doom.width, int(doom.height * 0.6))); fh = 900; s = fh / f.height
    f = ImageEnhance.Contrast(f.resize((round(f.width * s), fh), Image.LANCZOS)).enhance(1.1)
    fa = np.asarray(f.split()[3]).astype(np.float32); hh, ww = fa.shape
    fade = np.clip((1 - np.linspace(0, 1, hh)) / 0.3, 0, 1)[:, None] * np.clip(np.minimum(np.linspace(0, 1, ww), 1 - np.linspace(0, 1, ww)) / 0.1, 0, 1)[None, :]
    f.putalpha(Image.fromarray((fa * fade).astype(np.uint8)))
    fx, fy = 960 - f.width // 2 + 30, 10
    gl = rim(f, (90, 255, 130), r=40, k=0.7); c.alpha_composite(gl, (fx, fy)); c.alpha_composite(rim(f, (140, 255, 170), r=8, k=0.5), (fx, fy))
    c.alpha_composite(f, (fx, fy))
    for ex, ey in EYES:  # eye slits in cd-doom pixel coords → canvas
        X, Y = fx + ex * s, fy + ey * s
        eye = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(eye)
        d.ellipse((X - 26, Y - 12, X + 26, Y + 12), fill=(120, 255, 140, 255)); eye = eye.filter(ImageFilter.GaussianBlur(14)); c.alpha_composite(eye)
        core = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(core).ellipse((X - 13, Y - 5, X + 13, Y + 5), fill=(225, 255, 225, 255))
        c.alpha_composite(core.filter(ImageFilter.GaussianBlur(2)))
    out = c.convert("RGB")
    yy = np.linspace(0, 1, H)[:, None].repeat(W, 1); m = np.clip((yy - 0.45) / 0.55, 0, 1) ** 1.1 * 0.8
    out = Image.fromarray((np.asarray(out).astype(np.float32) * (1 - m[..., None])).astype(np.uint8))
    c = vignette(out, 0.85).convert("RGBA")
    # WORTH THE (white, wide tracking)
    top = text_layer("WORTH THE", ImageFont.truetype(F("BebasNeue-Regular.ttf"), 190), (255, 255, 255, 255), spacing=26, stroke=3, stroke_fill=(255, 255, 255, 255))
    ty = 490; c.alpha_composite(shadow(top, 16, 0.8), (960 - top.width // 2 - 60, ty - 60)); c.alpha_composite(top, (960 - top.width // 2, ty))
    # HYPE? big slanted gradient
    big = skew(text_layer("HYPE?", ImageFont.truetype(F("Anton-Regular.ttf"), 340), (255, 255, 255, 255), spacing=6))
    edge = big.split()[3].filter(ImageFilter.MaxFilter(9))
    edge_l = Image.new("RGBA", big.size, (10, 25, 10, 255)); edge_l.putalpha(edge)
    hx, hy = 960 - big.width // 2, ty + top.height + 18
    c.alpha_composite(shadow(big, 22, 0.9), (hx - 60, hy - 60)); c.alpha_composite(edge_l, (hx, hy)); c.alpha_composite(gradient_fill(big.split()[3]), (hx, hy))
    # Malayalam sticker tag, top-right of HYPE?
    mf = ImageFont.truetype(F("AnekMalayalam-Variable.ttf"), 92)
    try: mf.set_variation_by_name("ExtraBold")
    except Exception: pass
    ml = text_layer("കാണണോ?", mf, (12, 20, 12, 255))
    pad = 26; tag = Image.new("RGBA", (ml.width + pad * 2, ml.height + pad * 2 - 4), (0, 0, 0, 0)); d = ImageDraw.Draw(tag)
    d.rounded_rectangle((0, 0, tag.width - 1, tag.height - 1), 18, fill=(200, 230, 42, 255), outline=(10, 25, 10, 255), width=6)
    tag.alpha_composite(ml, (pad, pad - 2)); tag = tag.rotate(8, expand=True, resample=Image.BICUBIC)
    tx, tyy = hx + big.width - 110, hy + 40
    c.alpha_composite(shadow(tag, 12, 0.8, (6, 10)), (tx - 60, tyy - 60)); c.alpha_composite(tag, (tx, tyy))
    # Doomsday logo bottom-left, no plate
    lg = Image.open(os.path.join(ROOT, "public/doomsday/doomsday-countdown.png")).convert("RGBA"); lg.thumbnail((300, 130))
    c.alpha_composite(lg, (44, H - lg.height - 36))
    out = c.convert("RGB"); p = os.path.join(OUT, "dd-review-long-yt.jpg"); out.save(p, quality=92); print(p, os.path.getsize(p) // 1024, "KB")

EYES = [(850, 228), (920, 228)]
if "--text" in sys.argv: make_text()


# ---------- dd-ending-explained thumbnail (user, 2026-12-17): their Doom-smoke image + Malayalam headline ----------
def make_ending():
    """Revision 2: Doom centred, text block centred across the lower middle (like the user's Zero to Doomsday thumbnail);
    line 1 serif (Noto Serif Malayalam Bold), line 2 solid Doom green #49D18B (Anek ExtraBold), English line Bebas."""
    src = Image.open(os.path.join(ROOT, "public/thumbs/ending/doom-smoke.jpg")).convert("RGB")
    z = 1.10; w = round(W * z); h = round(w * src.height / src.width)
    big = src.resize((w, h), Image.LANCZOS)
    x0 = (w - W) // 2; y0 = min(h - H, 100); c = big.crop((x0, y0, x0 + W, y0 + H)).convert("RGBA")
    c.alpha_composite(radial(960, 500, 700, (73, 209, 139), 0.22))
    yy = np.linspace(0, 1, H)[:, None].repeat(W, 1); m = np.clip((yy - 0.45) / 0.55, 0, 1) ** 1.2 * 0.85
    out = Image.fromarray((np.asarray(c.convert("RGB")).astype(np.float32) * (1 - m[..., None])).astype(np.uint8))
    out = vignette(out, 0.7).convert("RGBA")
    lg = Image.open(os.path.join(ROOT, "public/doomsday/src/doomsday/l0.png")).convert("RGBA")
    lg = lg.resize((400, round(lg.height * 400 / lg.width)), Image.LANCZOS)
    out.alpha_composite(shadow(lg, 14, 0.7, (4, 8)), (60 - 60, 50 - 60)); out.alpha_composite(lg, (60, 50))
    f1 = ImageFont.truetype(F("NotoSerifMalayalam-Bold.ttf"), 104)
    f2 = ImageFont.truetype(F("AnekMalayalam-Variable.ttf"), 168)
    try: f2.set_variation_by_name("ExtraBold")
    except Exception: pass
    l1 = text_layer("അവസാനം എന്താണ്", f1, (255, 255, 255, 255))
    l2 = text_layer("സംഭവിച്ചത്?", f2, (73, 209, 139, 255))
    en = text_layer("DOOMSDAY ENDING EXPLAINED", ImageFont.truetype(F("BebasNeue-Regular.ttf"), 64), (255, 255, 255, 255), spacing=8, stroke=1, stroke_fill=(255, 255, 255, 255))
    g1, g2 = 26, 30
    y3 = H - 40 - en.height; y2 = y3 - g2 - l2.height; y1 = y2 - g1 - l1.height
    def put(lay, y, edge=False):
        x = 960 - lay.width // 2
        out.alpha_composite(shadow(lay, 18, 0.9), (x - 60, y - 60))
        if edge:
            e = Image.new("RGBA", lay.size, (8, 22, 10, 255)); e.putalpha(lay.split()[3].filter(ImageFilter.MaxFilter(9))); out.alpha_composite(e, (x, y))
        out.alpha_composite(lay, (x, y))
    put(l1, y1); put(l2, y2, edge=True); put(en, y3)
    p = os.path.join(OUT, "dd-ending-explained-yt.jpg"); out.convert("RGB").save(p, quality=92); print(p, os.path.getsize(p) // 1024, "KB", "text top", y1)

if "--ending" in sys.argv: make_ending()
