#!/usr/bin/env python3
"""Build site/doomsday-hub/data.json + posters from catalog.py using TMDB's public pages (curl; urllib gets 403).

    python3 -I scripts/doomsday/hub/build-data.py [--refetch]

Keeps hand-edited fields already in data.json (videos, level, note, stream, minutes) so re-running is safe.
Caches TMDB lookups in scripts/doomsday/hub/tmdb-cache.json.
"""
import json, os, re, subprocess, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from catalog import TITLES, EXTRA, QUICK  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SITE = os.path.join(ROOT, "site", "doomsday-hub")
POST = os.path.join(SITE, "posters")
FFMPEG = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
CACHE = os.path.join(HERE, "tmdb-cache.json")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
REFETCH = "--refetch" in sys.argv


def get(url):
    r = subprocess.run(["curl", "-sL", "-m", "40", "-A", UA, url], capture_output=True)
    if r.returncode != 0 or len(r.stdout) < 500:
        raise RuntimeError(f"curl {r.returncode} {len(r.stdout)} {url}")
    return r.stdout


def lookup(title, year, kind, fixed=None):
    if fixed:
        kind, fid = fixed.split("/")
        ids = [fid]
    else:
        q = urllib.parse.quote(re.sub(r"\s*\(.*\)", "", title))
        html = get(f"https://www.themoviedb.org/search/{kind}?query={q}").decode("utf8", "ignore")
        ids = []
        for m in re.finditer(rf'href="/{kind}/(\d+)[^"]*"', html):
            if m.group(1) not in ids:
                ids.append(m.group(1))
    for tid in ids[:6]:
        page = get(f"https://www.themoviedb.org/{kind}/{tid}").decode("utf8", "ignore")
        ym = re.search(r'<span class="tag release_date">\((\d{4})\)', page)
        if not fixed and ym and abs(int(ym.group(1)) - year) > 1:
            continue
        poster = re.search(r'"og:image" content="https://[^"]*/t/p/w500/([A-Za-z0-9]+\.jpg)', page)
        dur = re.search(r'"duration":"PT(?:(\d+)H)?(?:(\d+)M)?"', page)
        mins = (int(dur.group(1) or 0) * 60 + int(dur.group(2) or 0)) if dur else None
        # og:image is localized by the visitor's region; take the first English poster instead
        try:
            gal = get(f"https://www.themoviedb.org/{kind}/{tid}/images/posters?image_language=en").decode("utf8", "ignore")
            en = re.search(r"/t/p/original/([A-Za-z0-9]+\.jpg)", gal)
            if en:
                poster = en
        except Exception:
            pass
        return {"tmdb": f"https://www.themoviedb.org/{kind}/{tid}", "poster": poster.group(1) if poster else None, "minutes": mins}
    return None


cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
dpath = os.path.join(SITE, "data.json")
old = {t["id"]: t for t in json.load(open(dpath))["titles"]} if os.path.exists(dpath) else {}
os.makedirs(POST, exist_ok=True)

out = []
for (tid, title, year, typ, uni, level, story, kind, mins_override, note) in TITLES:
    if REFETCH or tid not in cache or (EXTRA.get(tid, {}).get("tmdb") and not (cache.get(tid) or {}).get("tmdb", "").endswith(EXTRA[tid]["tmdb"])):
        try:
            cache[tid] = lookup(title, year, kind, EXTRA.get(tid, {}).get("tmdb"))
        except Exception as e:
            print(tid, "ERR", e)
            cache[tid] = None
        json.dump(cache, open(CACHE, "w"), indent=1)
    info = cache.get(tid) or {}
    poster = f"posters/{tid}.webp"
    dst = os.path.join(SITE, poster)
    if info.get("poster") and (REFETCH or not os.path.exists(dst)):
        jpg = os.path.join(POST, f"{tid}.jpg")
        open(jpg, "wb").write(get(f"https://image.tmdb.org/t/p/w342/{info['poster']}"))
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", jpg, "-vf", "scale=240:-2", "-quality", "72", dst], check=True)
        os.remove(jpg)
    prev = old.get(tid, {})
    row = {
        "id": tid, "title": title, "year": year, "type": typ, "universe": uni,
        "level": level, "story": story, "quick": tid in QUICK,
        "minutes": mins_override or info.get("minutes") or (300 if typ == "series" else 125),
        "note": note,
        **({"tip": EXTRA[tid]["tip"]} if EXTRA.get(tid, {}).get("tip") else {}),
        **({"parts": EXTRA[tid]["parts"]} if EXTRA.get(tid, {}).get("parts") else {}),
        "poster": poster if os.path.exists(dst) else None,
        "tmdb": info.get("tmdb"),
        "videos": prev.get("videos", []),
        **({"watch": prev["watch"]} if prev.get("watch") else {}),
        **({"film": True} if prev.get("film") else {}),
    }
    out.append(row)
    print(f"{tid:32s} {row['minutes']:>4} min  {'poster' if row['poster'] else 'NO POSTER'}  {info.get('tmdb')}", flush=True)

base = json.load(open(dpath)) if os.path.exists(dpath) else {}
base["titles"] = out
base.setdefault("release", "2026-12-17T00:00:00+05:30")
base.setdefault("links", {"instagram": "", "youtube": ""})
base.setdefault("extras", [])
json.dump(base, open(dpath, "w"), indent=1, ensure_ascii=False)
print("wrote", dpath, len(out), "titles")
