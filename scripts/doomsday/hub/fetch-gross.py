#!/usr/bin/env python3
"""Worldwide box office for every film on the Doomsday site, for the "Box office" game.

    python3 -I scripts/doomsday/hub/fetch-gross.py

Reads the "gross" line of each film's English Wikipedia infobox through Wikipedia's API, keeps the answers in
scripts/doomsday/hub/gross-cache.json, and writes "gross" (US dollars) into site/doomsday/src/data/titles.json.
Series have no box office and are left alone. Run it again after anything rebuilds titles.json.
"""
import json, os, re, subprocess, time, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
TITLES = os.path.abspath(os.path.join(HERE, "..", "..", "..", "site", "doomsday", "src", "data", "titles.json"))
CACHE = os.path.join(HERE, "gross-cache.json")
UA = "film-data-fetch/1.0 (one-off box office lookup)"

raw = open(TITLES, encoding="utf8").read()
data = json.loads(raw)
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
def api(**q):
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({"format": "json", "formatversion": 2, **q})
    for pause in (0, 5, 20, 60):  # Wikipedia asks fast callers to slow down: wait and try again
        time.sleep(pause)
        r = subprocess.run(["curl", "-sL", "-m", "40", "-A", UA, url], capture_output=True)
        try:
            return json.loads(r.stdout.decode("utf8", "ignore"))
        except ValueError:
            continue
    return {}


def money(text):
    """'$585.8 million' / '$2.799 billion' / '$1,518,815,515' -> dollars. Takes the first amount in the field."""
    text = re.sub(r"<ref.*?(/>|</ref>)|\{\{efn.*?\}\}", "", text, flags=re.S).replace("&nbsp;", " ").replace("{{nbsp}}", " ")
    m = re.search(r"\$\s*([\d,]+(?:\.\d+)?)(?:[\s\-–]*(?:[\d.]+)?\s*(billion|million))?", text)
    if not m:
        return None
    v = float(m.group(1).replace(",", ""))
    return int(v * {"billion": 1e9, "million": 1e6, None: 1}[m.group(2)])


for t in data["titles"]:
    if t["type"] != "film" or cache.get(t["id"]):
        continue
    hits = api(action="query", list="search", srsearch=f'{t["title"]} {t["year"]} film', srlimit=3).get("query", {}).get("search", [])
    got = None
    for h in hits:
        pages = api(action="query", prop="revisions", rvprop="content", rvslots="main", rvsection=0, titles=h["title"]).get("query", {}).get("pages", [])
        text = pages[0]["revisions"][0]["slots"]["main"]["content"] if pages and pages[0].get("revisions") else ""
        year = re.search(r"\|\s*released\s*=.*?(\d{4})", text, flags=re.S)
        m = re.search(r"\|\s*gross\s*=\s*(.+)", text)
        if m and "Infobox film" in text and (not year or abs(int(year.group(1)) - t["year"]) <= 1):
            got = {"gross": money(m.group(1)), "page": h["title"]}
            break
        time.sleep(1)
    cache[t["id"]] = got
    print(f'{t["id"]:34s} {got}')
    json.dump(cache, open(CACHE, "w"), indent=1)
    time.sleep(1.2)
n = 0
for t in data["titles"]:
    g = (cache.get(t["id"]) or {}).get("gross")
    if g and g > 1_000_000:
        t["gross"] = g
        n += 1
    else:
        t.pop("gross", None)
indent = 1 if raw.startswith("{\n ") and not raw.startswith("{\n  ") else 2
json.dump(data, open(TITLES, "w", encoding="utf8"), indent=indent, ensure_ascii=False)
print(f"{n} films with box office written to titles.json")
