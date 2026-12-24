#!/usr/bin/env python3
"""Download candidate stills/posters for the DOOMSDAY COUNTDOWN series from TMDB's public image pages.

    python3 -I scripts/doomsday/fetch-tmdb.py movie:299534:endgame tv:84958:loki ...
    python3 -I scripts/doomsday/fetch-tmdb.py --art movie:36657:xmen ...     (thumbnail art only)

Writes public/doomsday/src/<name>/b0..b7.jpg (backdrops, w1280) and p0..p2.jpg (posters, w780) plus index.json
(the TMDB file ids, for the sources doc). With --art it adds, for thumbnails: l0..l3.png (English title logos,
transparent, original size) and o0..o2.jpg (the same posters at original size), and skips the normal downloads.
TMDB's pages sometimes answer with a browser check instead of the list; then the count is 0. Do not work around it: put the
logo in by hand as <name>/logo.png (the thumbnails read that file) and note its source in index.json. Uses curl: TMDB answers 403 to python's urllib.
Note: images for an unreleased film include fan art; do not treat them as official stills.
"""
import json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "doomsday", "src"))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"


def get(url):
    r = subprocess.run(["curl", "-sL", "-m", "40", "-A", UA, url], capture_output=True)
    if r.returncode != 0 or len(r.stdout) < 500:
        raise RuntimeError(f"curl {r.returncode} {len(r.stdout)}")
    return r.stdout


ipath = os.path.join(ROOT, "index.json")
idx = json.load(open(ipath)) if os.path.exists(ipath) else {}
ART = "--art" in sys.argv
SETS = (("logos", 4, "en", "original", "l"), ("posters", 3, "en", "original", "o")) if ART else (("backdrops", 8, "xx", "w1280", "b"), ("posters", 3, "en", "w780", "p"))
for f in [a for a in sys.argv[1:] if not a.startswith("--")]:
    kind, fid, name = f.split(":")
    d = os.path.join(ROOT, name)
    os.makedirs(d, exist_ok=True)
    idx.setdefault(name, {})["tmdb"] = f"https://www.themoviedb.org/{kind}/{fid}"
    for what, n, lang, size, pre in SETS:
        try:
            html = get(f"https://www.themoviedb.org/{kind}/{fid}/images/{what}?image_language={lang}").decode("utf8", "ignore")
        except Exception as e:
            print(name, what, "ERR", e)
            continue
        paths = []
        for m in re.finditer(r"/t/p/original/([A-Za-z0-9]+\.(?:jpg|png))", html):
            if m.group(1) not in paths:
                paths.append(m.group(1))
        if ART and what == "posters" and idx[name].get("posters"):
            paths = idx[name]["posters"]  # the same posters as p0..p2, at original size
        else:
            idx[name][what] = paths[:n]
        for i, p in enumerate(paths[:n]):
            dst = os.path.join(d, f"{pre}{i}.{'png' if p.endswith('.png') else 'jpg'}")
            if not os.path.exists(dst):
                try:
                    open(dst, "wb").write(get(f"https://image.tmdb.org/t/p/{size}/{p}"))
                except Exception as e:
                    print(name, p, "ERR", e)
        print(name, what, len(paths), flush=True)
    json.dump(idx, open(ipath, "w"), indent=1)
