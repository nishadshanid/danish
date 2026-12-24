"""Cut the 8 icon players out of the four team posters in ~/Work/PCL/GENERAL -> public/pcl/tournament/faces/50..57.png
Run with the rembg venv: <venv python> -I scripts/pcl/prep_icons.py"""
import sys, os
sys.path.insert(0, os.path.join(os.getcwd(), "tools/pylib"))
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from rembg import remove, new_session

G = os.path.expanduser("~/Work/PCL/GENERAL")
OUT = "public/pcl/tournament/faces"
sess = new_session("isnet-general-use")
# (poster, crop box of one person, label)
ICONS = [
    ("WhatsApp Image 2026-12-18 at 1.06.22 PM.jpeg", (0, 380, 410, 880), "musfir"),
    ("WhatsApp Image 2026-12-18 at 1.06.22 PM.jpeg", (420, 400, 864, 880), "muhsin"),
    ("WhatsApp Image 2026-12-18 at 1.06.25 PM (1).jpeg", (90, 540, 560, 1240), "nisam"),
    ("WhatsApp Image 2026-12-18 at 1.06.25 PM (1).jpeg", (600, 480, 1130, 1260), "abhi"),
    ("WhatsApp Image 2026-12-18 at 1.06.25 PM.jpeg", (60, 620, 570, 1200), "kabi"),
    ("WhatsApp Image 2026-12-18 at 1.06.25 PM.jpeg", (590, 620, 1110, 1200), "rashid"),
    ("WhatsApp Image 2026-12-18 at 1.06.26 PM.jpeg", (40, 800, 320, 1240), "shemi"),
    ("WhatsApp Image 2026-12-18 at 1.06.26 PM.jpeg", (510, 800, 800, 1240), "op"),
]
for k, (f, box, label) in enumerate(ICONS):
    im = Image.open(f"{G}/{f}").convert("RGB").crop(box)
    r = remove(im, session=sess, post_process_mask=True)
    al = np.asarray(r.getchannel("A")) > 60
    # keep the largest connected blob (drops poster bits)
    from scipy import ndimage
    lab, n = ndimage.label(al)
    if n > 1:
        sizes = ndimage.sum(al, lab, range(1, n + 1))
        keep = lab == (int(np.argmax(sizes)) + 1)
        a = np.asarray(r.getchannel("A")).copy(); a[~keep] = 0
        r.putalpha(Image.fromarray(a)); al = keep
    ys, xs = np.nonzero(al)
    top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    ph = bot - top
    hx = int(xs[ys < top + max(8, ph * 0.08)].mean())
    sw = max(al[y].sum() for y in range(top, top + int(ph * 0.35)))
    ch = int(min(ph, max(sw * 1.25, (right - left) * 0.85)))
    cw = int(min(right - left, sw * 1.15))
    cx0 = max(0, hx - cw // 2)
    face = r.crop((cx0, max(0, top - int(ch * 0.06)), cx0 + cw, top + ch))
    rgb = face.convert("RGB"); a = face.getchannel("A")
    rgb = ImageEnhance.Contrast(rgb).enhance(1.03).filter(ImageFilter.UnsharpMask(1.2, 35, 2))
    face = rgb.convert("RGBA"); face.putalpha(a)
    if face.height < 600:
        face = face.resize((int(face.width * 600 / face.height), 600), Image.LANCZOS)
    face.save(f"{OUT}/{50 + k}.png")
    print(50 + k, label, face.size, flush=True)
