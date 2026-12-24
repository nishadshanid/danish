#!/usr/bin/env python3
"""Colour barcodes for the site's colour game, made from each film's official trailers and clips.

    python3 -I scripts/doomsday/hub/make-barcodes.py [ids…]

trailers.json maps title id -> list of YouTube ids (2-3 official videos). Each is downloaded low-res to
media-src/doomsday/barcodes/<id>-<n>.*, its logos / end card trimmed, black frames and white title cards dropped,
and every frame averaged to one colour. The sources are joined in order into
site/doomsday/public/barcodes/<id>.webp (1400x160).
"""
import colorsys, glob, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
from PIL import Image, ImageEnhance  # noqa: E402

OUT = os.path.join(ROOT, "site", "doomsday", "public", "barcodes")
SRC = os.path.join(ROOT, "media-src", "doomsday", "barcodes")
FF = os.path.join(ROOT, "tools", "ffmpeg")
HEAD, TAIL, FPS, W, H = 5.0, 14.0, 8, 1400, 160
SAT, BRIGHT = 1.55, 1.12  # trailer averages come out muddy; lift them so each film's grade reads

trailers = json.load(open(os.path.join(HERE, "trailers.json")))
ids = sys.argv[1:] or list(trailers)
os.makedirs(SRC, exist_ok=True)
os.makedirs(OUT, exist_ok=True)


def download(tid, n, yid):
    names = [f"{tid}-{n}.*"] + ([f"{tid}.*"] if n == 0 else [])  # the first source may be the older single download
    for pat in names:
        have = [p for p in glob.glob(os.path.join(SRC, pat)) if not p.endswith(".part")]
        if have:
            return have[0]
    env = dict(os.environ, PYTHONPATH=os.path.join(ROOT, "tools", "ytdlp"))
    r = subprocess.run(["python3", "-m", "yt_dlp", "--js-runtimes", "node", "-q", "--no-warnings", "--ffmpeg-location", FF,
                        "-f", "worstvideo[height>=144]/worst", "-o", os.path.join(SRC, f"{tid}-{n}.%(ext)s"),
                        f"https://www.youtube.com/watch?v={yid}"], env=env)
    have = glob.glob(os.path.join(SRC, f"{tid}-{n}.*"))
    if r.returncode != 0 or not have:
        print(f"  ! could not download {yid} for {tid}", flush=True)
        return None
    return have[0]


def colours(path):
    dur = float(subprocess.run([os.path.join(FF, "ffprobe"), "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip())
    raw = subprocess.run([os.path.join(FF, "ffmpeg"), "-v", "error", "-ss", str(HEAD), "-t", str(max(10, dur - HEAD - TAIL)),
                          "-i", path, "-vf", f"fps={FPS},crop=iw:ih*0.76,scale=1:1:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    cols = [tuple(raw[i:i + 3]) for i in range(0, len(raw) - 2, 3)]
    # drop black cuts / fades and white or grey title cards
    keep = [c for c in cols if max(c) > 22 and not (min(c) > 185) and not (max(c) - min(c) < 6 and max(c) > 90)
            and not (c[1] > 110 and c[0] < 70 and c[2] < 70)]  # green rating cards
    return keep or cols


for tid in ids:
    cols = []
    used = 0
    for n, yid in enumerate(trailers[tid]):
        path = download(tid, n, yid)
        if path:
            cols += colours(path)
            used += 1
    strip = Image.new("RGB", (len(cols), 1))
    strip.putdata(cols)
    img = strip.resize((W, 1), Image.BOX if len(cols) >= W else Image.NEAREST).resize((W, H), Image.NEAREST)
    img = ImageEnhance.Brightness(ImageEnhance.Color(img).enhance(SAT)).enhance(BRIGHT)
    out = os.path.join(OUT, f"{tid}.webp")
    img.save(out, "WEBP", quality=88)
    hues = [colorsys.rgb_to_hsv(*(v / 255 for v in c))[0] for c in cols]
    print(f"{tid:30s} {used} sources {len(cols):5d} frames  {os.path.getsize(out) // 1024} KB  mean hue {sum(hues) / len(hues):.2f}", flush=True)
