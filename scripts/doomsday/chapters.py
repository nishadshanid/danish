#!/usr/bin/env python3
"""YouTube chapter timestamps for a long video built as several part stories.

    python3 -I scripts/doomsday/chapters.py <id> <parts=4> [--json]

Reads src/data/stories/<id>-p1.timed.json … -pN.timed.json. A shot whose props carry "stamp" starts a timestamp with
that title; "part" on a shot starts a part header. Part offsets are the lengths of the earlier parts (sum of shots
minus the transition overlaps), which is exactly how the rendered files are joined.

YouTube rules applied: the first entry is 0:00, entries are at least 10 s apart (a shorter one is merged into the
entry before it as "A + B"), and there are at least three.
Prints the list; with --json prints [{t, title, part}] for the builder (the start-here card uses the same numbers).
"""
import json
import sys
from pathlib import Path

MIN_GAP = 10.0


def story_len(st):
    return sum(s["durationSec"] for s in st["shots"]) - st["transitionSec"] * (len(st["shots"]) - 1)


def stamps(sid, parts):
    out, off = [], 0.0
    for p in range(1, parts + 1):
        st = json.loads(Path(f"src/data/stories/{sid}-p{p}.timed.json").read_text())
        t = 0.0
        for sh in st["shots"]:
            pr = sh.get("props", {})
            if pr.get("stamp"):
                out.append({"t": off + t, "title": pr["stamp"], "part": pr.get("part")})
            t += sh["durationSec"] - st["transitionSec"]
        off += story_len(st)
    return out, off


def merge(st):
    if not st:
        return st
    st[0]["t"] = 0.0
    res = [dict(st[0])]
    for s in st[1:]:
        if s["t"] - res[-1]["t"] < MIN_GAP and not s.get("part"):
            res[-1]["title"] += " + " + s["title"]
        else:
            res.append(dict(s))
    return res


def clock(t, hours):
    t = int(t)  # round down, so the link never lands after the chapter card
    h, m, s = t // 3600, (t % 3600) // 60, t % 60
    return f"{h}:{m:02d}:{s:02d}" if hours else f"{m}:{s:02d}"


def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    sid, parts = a[0], int(a[1]) if len(a) > 1 else 4
    raw, total = stamps(sid, parts)
    st = merge(raw)
    if "--json" in sys.argv:
        print(json.dumps({"total": total, "stamps": st}, ensure_ascii=False, indent=1))
        return
    hours = total >= 3600
    for s in st:
        if s.get("part"):
            print(f"\n— {s['part']} —")
        print(f"{clock(s['t'], hours)} {s['title']}")
    print(f"\n# {len(st)} timestamps ({len(raw) - len(st)} merged), video {clock(total, hours)}", file=sys.stderr)
    if len(st) < 3:
        print("# fewer than 3 entries: YouTube will not show chapters", file=sys.stderr)


if __name__ == "__main__":
    main()
