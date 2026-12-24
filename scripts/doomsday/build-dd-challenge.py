#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "one more Doomsday ticket: no lucky draw, highest score wins" (dd-challenge, vertical Reel, 2026-12-06).

  # the local challenge copy of the site (never the live one), then the recordings:
  cd site/doomsday && VITE_CHALLENGE=1 npx vite build --outDir dist-challenge && npx wrangler pages dev dist-challenge --d1 DB \\
      --binding SECRET=local-test-secret-123456 --binding OWNER_KEY=local-owner-key-1234 --binding CH_LIVE=1 --port 4731 --persist-to .wrangler-test/db
  SITE_BASE=http://localhost:4731 node scripts/doomsday/capture-site-tour.mjs chjoin chzoom chteam chbox chhigher
  python3 -I scripts/voice/process_voice.py dd-challenge-ig recordings/dd-challenge-instagram.mp3 --enhance --df
  python3 -I scripts/doomsday/build-dd-challenge.py
  npx remotion render src/index.ts Story out/dd-challenge-raw.mp4 --props=out/props/dd-challenge-instagram.json --concurrency=2 --timeout=180000
  then master to -14 LUFS → out/dd-challenge-instagram.mp4

Third Reel for the website (after dd-site-tour and dd-char-quiz; scenes and recordings are shared, in public/doomsday/site-tour/).
The voice (one clean 39 s read) is never cut or re-timed: every shot starts PRE seconds before its line
(scripts/doomsday/cuts-dd-challenge-instagram.json; "w:" keys are words inside a line). Instagram only.
Music (user's choice): Silvestri "Portals" (Avengers: Endgame). One continuous run, placed so the big theme (121.0 s of the
track) lands on "Website visit cheyyoo" (the word VISIT); it fades out under the end card. It ducks under the voice.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-challenge"
EP = "site-tour"          # recordings and reels live with the first website Reel
PLAT, TAG = "instagram", "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
OFF, PRE, TR = 0.35, 0.22, 0.4
MARKS = json.load(open(os.path.join(ROOT, f"public/doomsday/{EP}/marks.json")))
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{ID}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
WAV = f"audio/narration-{ID}-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)

v = lambda line: round(OFF + C[line] - PRE, 2)
SHOTS = [("hook", None), ("noluck", "l2"), ("points", "l3"), ("login", "l4"), ("play", "l5"), ("board", "l6"), ("story", "l7"), ("cta", "l8"), ("go", "l9"), ("end", None)]
S = {k: (0.0 if ln is None else v(ln)) for k, ln in SHOTS}
S["end"] = round(OFF + C["end"] + 0.1, 2)
ORDER = [k for k, _ in SHOTS]
TOTAL = round(S["end"] + 2.9, 2)
CAP = dict(capY=1368, capSize=40)

DTF = "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4"
T = lambda n: f"{EP}/{n}"
def DT(a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy]
def V(segs, at=0, maxSlow=1.3, **kw):
    return dict(_reel=dict(segs=segs, maxSlow=maxSlow), at=round(at, 2), **kw)
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)
def clip(name, at, start, need):
    have = MARKS[name]["dur"] - start
    assert have >= need - 0.02, f"{name}: needs {need:.2f}s from {start:.2f}s but only {have:.2f}s is recorded"
    return dict(media=name, at=round(at, 2), **({"from": round(start, 2)} if start else {}))
def build(key, d):
    s0 = S[key]
    L = lambda line: round(OFF + C[line] - PRE - s0, 2)
    W = lambda word, lead=0.0: round(OFF + WT[word] - s0 - lead, 2)
    if key == "hook":
        tk, slam = W("ticket", 0.03), W("again", 0.05)
        return dict(beats=[V([DT(83.79, 85.92, 0.55)], 0), V([DT(98.93, 99.97, 0.52)], tk),
                           V([DT(138.22, 140.39, 0.5)], slam, en="One more chance to win a Doomsday ticket", ml="വീണ്ടും ഒരു അവസരം", hl=["One", "more", "ticket"])],
            site=[dict(mode="words", at=0.0, until=slam, rows=[dict(text="DOOMSDAY", at=0.08, size=215), dict(text="TICKET", at=tk + 0.03, size=300)]),
                  dict(mode="ticket", one=True, at=slam, textAt=slam + 0.45, text="ONE MORE CHANCE")], quiet=True, capY=1290, capSize=40), None
    if key == "noluck":
        st, lk, gm = W("illa", 0.05), W("luck"), W("game", 0.05)
        return dict(beats=[TXT(0, en="This time: no lucky draw", hl=["no", "lucky", "draw"], tone="alert"), TXT(lk, en="You don't need luck", hl=["luck"]), TXT(gm, en="Only your game matters", hl=["your", "game"])],
            site=dict(mode="noluck", at=0.0, stampAt=st, luckAt=lk, gameAt=gm), quiet=True, capAt=0.15, **CAP), "smoke"
    if key == "points":
        n = round((d - TR) / 3, 2)
        tk = W("ticket2", 0.1)
        cl = [clip("chzoom", 0, 0.6, n + 0.3), clip("chteam", n, 0.35, n + 0.3), clip("chteam", 2 * n, MARKS["chteam"]["fight"] + 0.3, d - 2 * n)]
        return dict(beats=[TXT(0, en="Play the most games, score the most points", hl=["most", "points"]), TXT(tk, en="…and the ticket is yours, free", hl=["ticket", "free"])],
            site=dict(mode="phone", at=0.0, enter=True, small=True, clips=cl, scoreAt=0.35, scoreTo=18450, ticketAt=tk), quiet=True, **CAP), "flash"
    if key == "login":
        gold = MARKS["chjoin"]["gold"]
        return dict(beats=[TXT(0, en="Log in with your Instagram ID + any PIN", hl=["Instagram", "ID", "PIN"]), TXT(gold - 0.1, en="You're in. The site turns gold", hl=["gold"])],
            site=dict(mode="phone", at=0.0, enter=True, clips=[clip("chjoin", 0, 0, d)]), quiet=True, **CAP), "shutter"
    if key == "play":
        n = round((d - TR) / 2, 2)
        cl = [clip("chbox", 0, 0.45, n + 0.3), clip("chhigher", n, MARKS["chhigher"]["answer1"] - 0.4, d - n)]
        return dict(beats=[TXT(0, en="Play more. Score more.", hl=["Score"])], site=dict(mode="phone", at=0.0, gold=True, clips=cl), quiet=True, **CAP), "flash"
    if key == "board":
        dr, cb, wn = W("kalichu"), W("most"), W("that", -0.3)
        rows = [dict(text="@yourfriend", sub="17,920"), dict(text="@yourcousin", sub="16,880"), dict(text="@yourclassmate", sub="15,310"), dict(text="@yourbrother", sub="14,760")]
        return dict(beats=[TXT(0, en="Play till 15 December, 9 PM", hl=["15", "December,", "9", "PM"]), TXT(cb - 0.3, en="Whoever scores the most…", hl=["most…"]), TXT(wn, en="…gets the ticket, free", hl=["ticket,", "free"])],
            site=dict(mode="board", at=0.0, drawAt=dr, climbAt=cb, winAt=wn, rows=rows), quiet=True, capY=1300, capSize=40), "smoke"
    if key == "story":
        return dict(beats=[TXT(0, en="The Top 10 goes on our Story every day", hl=["Top", "10", "Story"]), TXT(2.5, en="See who is leading right now", hl=["leading"])],
            site=dict(mode="story", at=0.0, until=d, badgeAt=1.0, image="ch-top10.png"), quiet=True, **CAP), "shutter"
    if key == "cta":
        ty, dm = W("comment", 0.15), W("dm", 0.22)
        return dict(beats=[TXT(0, en="Want this website and all the details?", hl=["website"]), TXT(ty - 0.1, en='Comment "GAME"', hl=['"GAME"']), TXT(dm, en="I'll DM you the link and the details", hl=["DM"])],
            site=dict(mode="cta", at=0.0, word="GAME", dmLine="Play · top score wins a ticket", typeAt=ty, dmAt=dm), capY=1345, capSize=40), "smoke"
    if key == "go":
        a, b, c = W("visit", 0.03), W("play", 0.03), W("win", 0.03)
        return dict(beats=[V([DT(158.1, 161.07, 0.30, 0.60)], 0, en="So what are you waiting for?", hl=["waiting"]),
                           V([DT(141.0, 142.4, 0.66)], a), V([DT(155.6, 157.7, 0.5)], b), V([DT(147.5, 149.0, 0.45)], c)],
            site=dict(mode="words", at=a, soft=True, rows=[dict(text="VISIT", at=a + 0.04), dict(text="PLAY", at=b + 0.04), dict(text="WIN THE TICKET", at=c + 0.04, size=165)]),
            quiet=True, capAt=0.2, **CAP), "flash"
    if key == "end":
        return dict(chrome=False, end=True, platform=PLAT, pressAt=1.1, en='Follow, then comment "GAME"', hl=["Follow,", '"GAME"']), "flash"

REELS = {}
out = []
for i, key in enumerate(ORDER):
    s0 = S[key]
    last = i + 1 == len(ORDER)
    d = round((TOTAL if last else S[ORDER[i + 1]] + TR) - s0, 3)
    props, tr = build(key, d)
    beats = props.get("beats", [])
    for j, b in enumerate(beats):
        if "_reel" in b:
            need = (beats[j + 1]["at"] if j + 1 < len(beats) else d) - b["at"] + 0.05
            rs = b.pop("_reel")
            have = sum(sg[1] for sg in rs["segs"]) * rs["maxSlow"]
            assert have >= need, f"{key}-{j}: trailer shots give {have:.2f}s, the beat needs {need:.2f}s"
            name = f"ch-{key}-{j}"
            REELS[name] = dict(w=1080, h=1920, need=round(need, 3), segs=rs["segs"], maxSlow=rs["maxSlow"])
            b["media"] = T(name)
    sh = dict(scene="rcPlatform" if key == "end" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{ID}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=DTF, srcSize=[3840, 1608], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music: one continuous run of "Portals"; the big theme (121.0 s) lands on the word VISIT; fade out under the end card ──
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
src = os.path.join(ROOT, "music/doomsday/endgame/portals-gTyE3geyRmk.wav")
HIT = round(OFF + WT["visit"] + 0.01, 2)          # video time of VISIT
start = round(121.0 - HIT, 2)
fc = (f"[0:a]atrim={start}:{start + TOTAL + 0.4},asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5:LRA=11,"
      f"afade=t=in:st=0:d=0.25,afade=t=out:st={TOTAL - 1.5:.2f}:d=1.5,atrim=0:{TOTAL + 0.3:.2f}")
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
credit = "Music: Alan Silvestri \"Portals\" (Avengers: Endgame, Marvel Music), from %.2f s; theme hit at %.2f s of the video" % (start, HIT)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(5 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="One more Doomsday ticket: no lucky draw, highest score wins (challenge)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=11, tag="WIN A FREE TICKET"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, TOTAL), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % TOTAL, "voice %.2f s" % (len(y) / sr), "|", credit)
for key, sh in zip(ORDER, out):
    print(f"  {key:6s} {S[key]:6.2f} {sh['durationSec']:5.2f}")
