#!/usr/bin/env python3
"""Art for the new site (site/doomsday): sharper posters for every title + a wide backdrop for the must-watch ones.

    python3 -I scripts/doomsday/hub/fetch-art.py [--refetch]

Reads scripts/doomsday/hub/tmdb-cache.json (poster file per title) and site/doomsday-hub/data.json.
Writes site/doomsday/public/posters/<id>.webp (400 px wide) and public/backdrops/<id>.webp (1280 px wide).
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PUB = os.path.join(ROOT, "site", "doomsday", "public")
FFMPEG = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
REFETCH = "--refetch" in sys.argv
cache = json.load(open(os.path.join(HERE, "tmdb-cache.json")))
titles = json.load(open(os.path.join(ROOT, "site", "doomsday-hub", "data.json")))["titles"]
bcache_path = os.path.join(HERE, "backdrop-cache.json")
bcache = json.load(open(bcache_path)) if os.path.exists(bcache_path) else {}


def get(url):
    r = subprocess.run(["curl", "-sL", "-m", "60", "-A", UA, url], capture_output=True)
    if r.returncode != 0 or len(r.stdout) < 500:
        raise RuntimeError(f"curl {r.returncode} {len(r.stdout)} {url}")
    return r.stdout


def webp(data, dst, width, q):
    tmp = dst + ".jpg"
    open(tmp, "wb").write(data)
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", tmp, "-vf", f"scale={width}:-2:flags=lanczos", "-quality", str(q), dst], check=True)
    os.remove(tmp)


def one(t):
    tid = t["id"]
    info = cache.get(tid) or {}
    msg = []
    dst = os.path.join(PUB, "posters", f"{tid}.webp")
    if info.get("poster") and (REFETCH or not os.path.exists(dst)):
        webp(get(f"https://image.tmdb.org/t/p/w780/{info['poster']}"), dst, 400, 74)
        msg.append("poster")
    if t["level"] == "essential" and info.get("tmdb"):
        dst = os.path.join(PUB, "backdrops", f"{tid}.webp")
        if REFETCH or not os.path.exists(dst):
            if not bcache.get(tid):
                # the gallery pages no longer list files to scripts; the title page itself names its main backdrop
                page = get(info["tmdb"]).decode("utf8", "ignore")
                m = re.search(r"/t/p/w(?:1920_and_h800_multi_faces|533_and_h300_face|533_and_h300_bestv2|1000_and_h450_multi_faces)/([A-Za-z0-9]+\.jpg)", page)
                bcache[tid] = m.group(1) if m else None
            if bcache[tid]:
                webp(get(f"https://image.tmdb.org/t/p/w1280/{bcache[tid]}"), dst, 1280, 68)
                msg.append("backdrop")
    return tid, msg


for d in ("posters", "backdrops"):
    os.makedirs(os.path.join(PUB, d), exist_ok=True)
with ThreadPoolExecutor(6) as ex:
    for tid, msg in ex.map(one, titles):
        if msg:
            print(f"{tid:34s} {' + '.join(msg)}", flush=True)
json.dump(bcache, open(bcache_path, "w"), indent=1)
print("posters", len(os.listdir(os.path.join(PUB, "posters"))), "backdrops", len(os.listdir(os.path.join(PUB, "backdrops"))))
