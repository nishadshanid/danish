#!/usr/bin/env python3
"""Instagram comments helper (danishofalltrades).

Token: ~/.secrets/instagram.env  (IG_TOKEN=..., system-user token, Graph API via graph.facebook.com)

  python3 -I scripts/ig/ig_comments.py list [N]          recent N posts (default 5) + their comments
  python3 -I scripts/ig/ig_comments.py post <media_id>   all comments of one post, flags unanswered ones
  python3 -I scripts/ig/ig_comments.py reply <replies.json>
        replies.json = [{"comment_id": "...", "message": "..."}, ...]   posts each reply (only run after approval)
"""
import json
import os
import sys
import urllib.parse
import urllib.request

API = "https://graph.facebook.com/v25.0"
IG_USER = "17841439084645724"
ME = "danishofalltrades"


def token():
    for line in open(os.path.expanduser("~/.secrets/instagram.env")):
        if line.startswith("IG_TOKEN="):
            return line.split("=", 1)[1].strip()
    sys.exit("IG_TOKEN not found in ~/.secrets/instagram.env")


def call(path, params=None, method="GET"):
    params = dict(params or {}, access_token=token())
    data = None
    url = f"{API}/{path}"
    if method == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=data, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        sys.exit(f"API error {e.code}: {body}")


COMMENT_FIELDS = "id,username,text,timestamp,like_count,replies{id,username,text,timestamp}"


def all_comments(media_id):
    out, after = [], None
    while True:
        p = {"fields": COMMENT_FIELDS, "limit": 50}
        if after:
            p["after"] = after
        d = call(f"{media_id}/comments", p)
        out += d.get("data", [])
        after = d.get("paging", {}).get("cursors", {}).get("after")
        if not d.get("paging", {}).get("next"):
            return out


def show_comment(c):
    reps = c.get("replies", {}).get("data", [])
    answered = any(r.get("username") == ME for r in reps)
    mark = "  " if answered or c.get("username") == ME else "* "
    print(f"  {mark}[{c['id']}] @{c.get('username')}: {c.get('text', '')}")
    for r in reps:
        print(f"        ↳ @{r.get('username')}: {r.get('text', '')}")


def cmd_list(n=5):
    d = call(f"{IG_USER}/media", {"fields": "id,caption,timestamp,comments_count,permalink", "limit": n})
    for m in d.get("data", []):
        cap = (m.get("caption") or "").split("\n")[0][:70]
        print(f"\n# {m['timestamp'][:10]}  media {m['id']}  ({m['comments_count']} comments)  {cap}")
        print(f"  {m['permalink']}")
        if m["comments_count"]:
            for c in all_comments(m["id"]):
                show_comment(c)
    print("\n(* = no reply from you yet)")


def cmd_post(media_id):
    for c in all_comments(media_id):
        show_comment(c)
    print("\n(* = no reply from you yet)")


def cmd_reply(path):
    items = json.load(open(path))
    for it in items:
        r = call(f"{it['comment_id']}/replies", {"message": it["message"]}, method="POST")
        print(f"replied to {it['comment_id']}: {r.get('id')}")


def private_reply(comment_id, text):
    """One DM per comment (Instagram private reply), allowed within 7 days of the comment."""
    params = {"recipient": json.dumps({"comment_id": comment_id}), "message": json.dumps({"text": text})}
    return call(f"{IG_USER}/messages", params, method="POST")


def cmd_dm(comment_id, text_file):
    print(private_reply(comment_id, open(text_file).read().strip()))


CHAR_REEL = "18124031722763249"      # "Ningal ethu Doomsday character aanu?" (2 Dec)
GIVEAWAY_REEL = "18117819910860922"  # "Avengers: Doomsday free aayi kaanano?" (1 Dec)
SENT_LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "doom-sent.jsonl")

DM_FULL = """Hey! Here's your link 🎟️

Find your Doomsday character, play the games and win a FREE movie ticket:
https://doomsdaycountdown.pages.dev

How the ticket giveaway works, full details in this Reel 👇
https://www.instagram.com/reel/DgaPDdWpG8u/

Ningalkku kittiya character story-il share cheythu enne tag cheyyoo 💚"""

DM_SHORT = """Hey! Here's your link 🎟️

Find your Doomsday character, play the games and win a FREE movie ticket:
https://doomsdaycountdown.pages.dev

Ningalkku kittiya character story-il share cheythu enne tag cheyyoo 💚"""

FUN_REPLIES = [
    "Link DM-il ethi 🎟️ Follow cheythillel Doom vannu chodikkum 😤💚",
    "Doom has spoken: check your DM 🛡️ and follow the page!",
    "DM-il nokku, ticket-nte vazhi avide und 🎟️ Follow cheyyaan marakkalle 💚",
    "Your Doomsday link has arrived 📩 Follow cheythaal multiverse safe 😎",
    "Sent to your DM ⚡ Follow illaathe ticket illa, Thanos-nu polum 😂",
    "DM check cheyyu 👀 Follow button-um onnu amarthikko 💚",
    "Link DM-il ethi 🔥 Follow cheyyu, TVA nokkunnund 👀😂",
    "Your link just snapped into your DM 🫰 Follow the page too!",
    "DM-il link ready 🎟️ Follow cheythaal luck koodum 🍀💚",
    "Check DM! 📩 Doom-nte order aanu: follow cheyyuka 👑😂",
    "Link ayachittund 💚 Follow cheythu game thudangikko 🎮",
    "DM nokku 🛡️ Avengers assemble, followers assemble 😄💚",
]


def doom_targets():
    done = set()
    if os.path.exists(SENT_LOG):
        for line in open(SENT_LOG):
            r = json.loads(line)
            if r.get("dm_ok") or r.get("dm_failed"):
                done.add(r["username"])
    targets, seen = [], set(done)
    for media, dm in ((GIVEAWAY_REEL, DM_SHORT), (CHAR_REEL, DM_FULL)):
        cs = sorted(all_comments(media), key=lambda c: c.get("timestamp", ""))
        for c in cs:
            u = c.get("username")
            if u == ME or "doom" not in (c.get("text") or "").lower():
                continue
            if any(r.get("username") == ME for r in c.get("replies", {}).get("data", [])):
                seen.add(u)  # already handled by hand / LinkDM
                continue
            if u in seen:
                continue
            seen.add(u)
            targets.append({"comment_id": c["id"], "username": u, "media": media, "dm": dm,
                            "text": c.get("text"), "timestamp": c.get("timestamp")})
    return targets


def cmd_doom_run(args):
    import random
    import time
    send = "--send" in args
    limit = next((int(a.split("=")[1]) for a in args if a.startswith("--limit=")), None)
    ts = doom_targets()
    dm_only = "--dm-only" in args
    gap = next((tuple(float(x) for x in a.split("=")[1].split(",")) for a in args if a.startswith("--gap=")), None)
    if "--newest-first" in args:
        ts.sort(key=lambda t: t["timestamp"] or "", reverse=True)
    print(f"{len(ts)} targets (giveaway reel {sum(t['media'] == GIVEAWAY_REEL for t in ts)}, character reel {sum(t['media'] == CHAR_REEL for t in ts)})")
    if limit:
        ts = ts[:limit]
    if not send:
        for t in ts[:10]:
            print(f"  {t['timestamp'][:16]} @{t['username']}: {t['text']}")
        print("dry run; add --send to post")
        return
    last = None
    i = 0
    while i < len(ts):
        t = ts[i]
        i += 1
        reply = random.choice([r for r in FUN_REPLIES if r != last])
        last = reply
        rec = {"username": t["username"], "comment_id": t["comment_id"], "media": t["media"], "time": time.strftime("%H:%M:%S")}
        try:
            rec["dm"] = private_reply(t["comment_id"], t["dm"])
            rec["dm_ok"] = True
            if dm_only:
                rec["reply_pending"] = True
            else:
                rec["reply"] = call(f"{t['comment_id']}/replies", {"message": reply}, method="POST")
                rec["reply_text"] = reply
        except SystemExit as e:
            if "2534023" in str(e) and not rec.get("dm_ok"):
                rec["skipped"] = "already DMed (LinkDM)"
                rec["dm_ok"] = True  # so reruns skip them
            elif ('"is_transient":true' in str(e) or '"code":4,' in str(e) or '"code":32,' in str(e)) and not rec.get("dm_ok"):
                print(f"[{i}/{len(ts)}] @{t['username']}: rate limit, waiting 10 min :: {str(e)[:150]}", flush=True)
                time.sleep(600)
                i -= 1  # retry same person
                continue
            elif '"code":190' not in str(e) and "We limit how often" not in str(e) and "API error 400" in str(e) and not rec.get("dm_ok"):
                # this one person can't be messaged (deleted account, comment gone, ...): skip, keep going
                rec["skipped"] = "cannot DM: " + str(e)[:160]
                rec["dm_failed"] = True
            else:
                rec["error"] = str(e)
        with open(SENT_LOG, "a") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        status = rec.get("error") or rec.get("skipped") or "OK"
        print(f"[{i}/{len(ts)}] @{t['username']}: {status}", flush=True)
        if "skipped" in rec:
            time.sleep(3)
            continue
        if "error" in rec:
            print("stopping on error")
            return
        if i < len(ts):
            time.sleep(random.uniform(*gap) if gap else random.uniform(20, 24) if dm_only else random.uniform(10, 15))
    print("done")


def cmd_reply_pass(args):
    """Fun comment reply for everyone in doom-sent.jsonl who got a DM (by us or LinkDM) but no comment reply yet."""
    import random
    import time
    rows = [json.loads(l) for l in open(SENT_LOG)]
    replied = {r["comment_id"] for r in rows if r.get("reply") or r.get("reply_done")}
    todo, seen = [], set()
    for r in rows:
        if r.get("dm_ok") and r["comment_id"] not in replied and r["comment_id"] not in seen:
            seen.add(r["comment_id"])
            todo.append(r)
    # skip comments that already have a reply from the account (e.g. replied by hand)
    have = set()
    for media in (GIVEAWAY_REEL, CHAR_REEL):
        for c in all_comments(media):
            if any(x.get("username") == ME for x in c.get("replies", {}).get("data", [])):
                have.add(c["id"])
    todo = [r for r in todo if r["comment_id"] not in have]
    print(f"{len(todo)} comment replies to post", flush=True)
    if "--send" not in args:
        return
    last, i = None, 0
    while i < len(todo):
        r = todo[i]
        i += 1
        reply = random.choice([x for x in FUN_REPLIES if x != last])
        try:
            res = call(f"{r['comment_id']}/replies", {"message": reply}, method="POST")
        except SystemExit as e:
            if '"is_transient":true' in str(e) or '"code":4,' in str(e) or '"code":32,' in str(e):
                print(f"[{i}/{len(todo)}] @{r['username']}: rate limit, waiting 10 min", flush=True)
                time.sleep(600)
                i -= 1
                continue
            print(f"[{i}/{len(todo)}] @{r['username']}: {e}", flush=True)
            continue
        last = reply
        with open(SENT_LOG, "a") as f:
            f.write(json.dumps({"username": r["username"], "comment_id": r["comment_id"], "reply_done": True,
                                "reply": res, "reply_text": reply, "time": time.strftime("%H:%M:%S")}, ensure_ascii=False) + "\n")
        print(f"[{i}/{len(todo)}] @{r['username']}: replied", flush=True)
        time.sleep(random.uniform(20, 24))
    print("replies done", flush=True)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "list":
        cmd_list(int(a[1]) if len(a) > 1 else 5)
    elif a[0] == "post":
        cmd_post(a[1])
    elif a[0] == "reply":
        cmd_reply(a[1])
    elif a[0] == "reply-pass":
        cmd_reply_pass(a[1:])
    elif a[0] == "doom-run":
        cmd_doom_run(a[1:])
    elif a[0] == "dm":
        cmd_dm(a[1], a[2])
    else:
        print(__doc__)
