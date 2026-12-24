#!/usr/bin/env python3
"""Clean character portraits for the face game, from each film's fandom wiki.

    python3 -I scripts/doomsday/hub/fetch-portraits.py <film-id> [--list "Page name"]

portraits.json: {film: {wiki, faces: {Name: "Page title" | "File:Exact file.jpg"}}}.
A page title takes that page's main (infobox) picture; "File:…" takes that exact file.
Originals are kept in media-src/doomsday/portraits/<film>/; the site gets a 4:5 crop, 480x600 WebP, in
site/doomsday/public/films/<film>/faces/<slug>.webp. Optional crop per face: "Name": ["File:x.jpg", top_fraction].
--list prints every picture on a wiki page, to pick a better one.
"""
import json, os, re, subprocess, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
FFMPEG = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
FFPROBE = os.path.join(ROOT, "tools", "ffmpeg", "ffprobe")
spec = json.load(open(os.path.join(HERE, "portraits.json")))
film = sys.argv[1]
wiki = spec[film]["wiki"]


def api(**params):
    url = f"https://{wiki}/api.php?" + urllib.parse.urlencode({"format": "json", "redirects": 1, **params})
    r = subprocess.run(["curl", "-sL", "-m", "40", "-A", "Mozilla/5.0", url], capture_output=True, check=True)
    return json.loads(r.stdout)


def file_url(name):
    pages = api(action="query", titles=name, prop="imageinfo", iiprop="url|size")["query"]["pages"]
    info = next(iter(pages.values())).get("imageinfo")
    return info[0] if info else None


if "--list" in sys.argv:
    page = sys.argv[sys.argv.index("--list") + 1]
    d = api(action="query", titles=page, generator="images", gimlimit=200, prop="imageinfo", iiprop="size")
    for p in sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p["title"]):
        i = (p.get("imageinfo") or [{}])[0]
        print(f"{i.get('width', 0):5d}x{i.get('height', 0):<5d} {p['title']}")
    sys.exit()

raw_dir = os.path.join(ROOT, "media-src", "doomsday", "portraits", film)
out_dir = os.path.join(ROOT, "site", "doomsday", "public", "films", film, "faces")
os.makedirs(raw_dir, exist_ok=True)
os.makedirs(out_dir, exist_ok=True)
for name, src in spec[film]["faces"].items():
    src, top = (src, None) if isinstance(src, str) else src
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    if src.startswith("File:"):
        info = file_url(src)
        url = info and info["url"]
    else:
        page = next(iter(api(action="query", titles=src, prop="pageimages", piprop="original")["query"]["pages"].values()))
        url = (page.get("original") or {}).get("source")
    if not url:
        print(f"{name:14s} NO IMAGE for {src}")
        continue
    raw = os.path.join(raw_dir, slug + os.path.splitext(urllib.parse.urlparse(url).path.split("/revision")[0])[1].lower())
    subprocess.run(["curl", "-sL", "-m", "60", "-A", "Mozilla/5.0", "-o", raw, url], check=True)
    w, h = map(int, subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                    "-of", "csv=p=0", raw], capture_output=True, text=True).stdout.strip().split(",")[:2])
    # 4:5 window, full width if the picture is tall enough; faces sit near the top of promo art
    cw = min(w, int(h * 0.8))
    ch = int(cw / 0.8)
    y = int((h - ch) * (0.12 if top is None else top))
    out = os.path.join(out_dir, slug + ".webp")
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", raw, "-frames:v", "1", "-vf", f"crop={cw}:{ch}:{(w - cw) // 2}:{y},scale=480:600:flags=lanczos",
                    "-quality", "84", out], check=True)
    print(f"{name:14s} {w}x{h}  {os.path.basename(urllib.parse.unquote(url.split('/revision')[0]))}  -> faces/{slug}.webp")
