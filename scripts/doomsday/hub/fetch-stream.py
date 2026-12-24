#!/usr/bin/env python3
"""Fill 'where to watch in India' for every title in site/doomsday-hub/data.json from JustWatch's public GraphQL API.

    python3 -I scripts/doomsday/hub/fetch-stream.py

Writes titles[].watch = {"stream": [{name, key, url}], "rent": [...], "buy": [...], "checked": "YYYY-MM-DD"}.
Only main services are kept (no telecom/DTH resellers such as VI or Airtel). Hand-set rows with "watchLocked": true are left alone.
"""
import datetime, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from catalog import EXTRA  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DATA = os.path.join(ROOT, "site", "doomsday-hub", "data.json")
API = "https://apis.justwatch.com/graphql"
Q = """query($c:Country!,$l:Language!,$f:TitleFilter){popularTitles(country:$c,first:8,filter:$f){edges{node{
objectType content(country:$c,language:$l){title originalReleaseYear}
offers(country:$c,platform:WEB){monetizationType presentationType retailPrice(language:$l) package{clearName technicalName} standardWebURL}}}}}"""

# technicalName -> display name, in the order they should appear
KEEP = {
    "jiohotstar": "JioHotstar", "hotstar": "JioHotstar", "netflix": "Netflix", "amazonprime": "Prime Video",
    "amazon": "Prime Video", "amazonprimevideowithads": "Prime Video", "sonyliv": "Sony LIV", "zee5": "ZEE5",
    "itunes": "Apple TV", "play": "Google Play", "youtube": "YouTube", "lionsgateplay": "Lionsgate Play",
}
ORDER = list(dict.fromkeys(KEEP.values()))


def gql(query, title, kind):
    body = json.dumps({"query": Q, "variables": {"c": "IN", "l": "en", "f": {"searchQuery": query, "objectTypes": [kind]}}})
    r = subprocess.run(["curl", "-s", "-m", "30", API, "-H", "content-type: application/json", "-A", "Mozilla/5.0", "-d", body],
                       capture_output=True, text=True)
    return json.loads(r.stdout)["data"]["popularTitles"]["edges"]


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower().replace("&", "and"))


def pick(edges, title, year):
    best = None
    for e in edges:
        n = e["node"]; c = n["content"]
        dy = abs((c.get("originalReleaseYear") or 0) - year)
        if dy > 1:
            continue
        score = (norm(c["title"]) == norm(title), -dy)
        if best is None or score > best[0]:
            best = (score, n)
    return best[1] if best else None


d = json.load(open(DATA))
today = datetime.date.today().isoformat()
for t in d["titles"]:
    if t.get("watchLocked"):
        continue
    q, yr = EXTRA.get(t["id"], {}).get("jw") or (re.sub(r"\s*\(.*\)", "", t["title"]), t["year"])
    kind = "SHOW" if t["type"] == "series" else "MOVIE"
    try:
        node = pick(gql(q, t["title"], kind), q, yr)
    except Exception as e:
        print(t["id"], "ERR", e); continue
    w = {"stream": [], "rent": [], "buy": [], "free": [], "checked": today}
    if node:
        seen = set()
        for o in node["offers"]:
            name = KEEP.get(o["package"]["technicalName"])
            mt = {"FLATRATE": "stream", "ADS": "free", "FREE": "free", "RENT": "rent", "BUY": "buy"}.get(o["monetizationType"])
            if not name or not mt or (mt, name) in seen:
                continue
            seen.add((mt, name))
            w[mt].append({"name": name, "url": o["standardWebURL"], **({"price": o["retailPrice"]} if o.get("retailPrice") else {})})
        for k in ("stream", "rent", "buy", "free"):
            w[k].sort(key=lambda x: ORDER.index(x["name"]))
        w["matched"] = f'{node["content"]["title"]} ({node["content"]["originalReleaseYear"]})'
    t["watch"] = w
    s = ", ".join(x["name"] for x in w["stream"]) or "-"
    r = ", ".join(x["name"] for x in w["rent"] + w["buy"]) or "-"
    print(f'{t["id"]:30s} stream: {s:28s} rent/buy: {r:30s} [{w.get("matched", "NO MATCH")}]', flush=True)

json.dump(d, open(DATA, "w"), indent=1, ensure_ascii=False)
