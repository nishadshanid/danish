#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "the website + free ticket giveaway" (dd-site-tour, vertical Reel, 2026-12-01).

  npm run bd                                         # site preview on port 4730 (only needed for the recordings)
  node scripts/doomsday/capture-site-tour.mjs        # screen recordings + the five TVA cards → public/doomsday/site-tour/
  python3 -I scripts/voice/process_voice.py dd-site-tour-ig recordings/dd-site-tour-instagram.mp3 --enhance --df
  python3 -I scripts/doomsday/build-dd-site-tour.py
  npx remotion render src/index.ts Story out/dd-site-tour-raw.mp4 --props=out/props/dd-site-tour-instagram.json --concurrency=2 --timeout=180000
  then master to -14 LUFS (scripts/voice/master.mjs) → out/dd-site-tour-instagram.mp4

VOICE VERSION (user's take of 2026-12-01, one clean read, 83.6 s). The voice is never cut or re-timed: every shot starts
PRE seconds before its line (scripts/doomsday/cuts-dd-site-tour-instagram.json, times in the polished voice file; "w:" keys
are words inside a line that a picture has to land on). Instagram only: the ending is "comment DOOM, link by DM".
Music: Silvestri "The Avengers" from 32.35 s, so its last chord (115.4) lands on the end card; it ducks under the voice.
The voice says "HP points"; the site says XP, so the screen says XP.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-site-tour"
EP = "site-tour"
PLAT = "instagram"
TAG = "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
OFF, PRE, TR = 0.35, 0.22, 0.4
MARKS = json.load(open(os.path.join(ROOT, f"public/doomsday/{EP}/marks.json")))
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{ID}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
WAV = f"audio/narration-{ID}-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)

v = lambda line: round(OFF + C[line] - PRE, 2)          # video time a shot starts for the line
# shot key → the line it starts on
SHOTS = [("hook", None), ("site", "l5"), ("routes", "l7"), ("recap", "l10"), ("games", "l11"), ("play", "l12"), ("target", "l13"),
         ("cards", "l15"), ("rules", "l17"), ("two", "l21"), ("date", "l22"), ("cta", "l23"), ("go", "l25"), ("end", "l27")]
S = {k: (0.0 if ln is None else v(ln)) for k, ln in SHOTS}
ORDER = [k for k, _ in SHOTS]
TOTAL = round(S["end"] + 3.2, 2)
CAP = dict(capY=1368, capSize=40)   # one-line caption under the phone, inside the safe area (text ends by 1440)

DTF = "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4"
T = lambda n: f"{EP}/{n}"
def DT(a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy]
def V(segs, at=0, maxSlow=1.3, **kw):
    return dict(_reel=dict(segs=segs, maxSlow=maxSlow), at=round(at, 2), **kw)
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)
def clip(name, at, start, need):
    """A site recording inside the phone: it must run for `need` seconds from `start` without running out (no freezes)."""
    have = MARKS[name]["dur"] - start
    assert have >= need - 0.02, f"{name}: needs {need:.2f}s from {start:.2f}s but only {have:.2f}s is recorded"
    return dict(media=name, at=round(at, 2), **({"from": round(start, 2)} if start else {}))

def build(key, d):
    s0 = S[key]
    L = lambda line: round(OFF + C[line] - PRE - s0, 2)   # where a later line starts inside this shot
    W = lambda word, lead=0.0: round(OFF + WT[word] - s0 - lead, 2)  # where a word is spoken inside this shot
    if key == "hook":
        # "Watch / Doomsday / for free": one trailer cut and one steel word per spoken word; "yes, you heard right";
        # then two printed tickets over a darker run of trailer shots
        w1, w2, w3 = round(OFF + C["l1"] - 0.05, 2), W("doomsday", 0.05), W("free", 0.05)
        return dict(beats=[
            V([DT(83.79, 85.92, 0.55)], 0, label="AVENGERS: DOOMSDAY · OFFICIAL TRAILER", tone="steel"),
            V([DT(138.22, 140.39, 0.5)], w2 - 0.03),
            V([DT(98.93, 99.97, 0.52)], w3 - 0.03),
            V([DT(158.1, 161.07, 0.30, 0.60)], L("l2"), en="Yes, you heard that right", hl=["right"]),
            V([DT(95.09, 96.26, 0.55), DT(97.72, 98.43, 0.6), DT(102.15, 103.43, 0.4, 0.6)], L("l3"), en="To watch Avengers: Doomsday", hl=["Avengers:", "Doomsday"]),
            V([DT(103.45, 105.14, 0.5)], L("l4"), en="Here's your chance", hl=["chance"])],
            site=[dict(mode="words", at=0.0, until=L("l2"), rows=[dict(text="WATCH", at=w1), dict(text="DOOMSDAY", at=w2), dict(text="FOR FREE", at=w3)]),
                  dict(mode="ticket", at=L("l3"), textAt=W("ticket"), text="FREE MOVIE TICKET?")], quiet=True, capAt=0.2, **CAP), None
    if key == "site":
        return dict(beats=[TXT(0, en="A giveaway is live on our website", hl=["giveaway"]), TXT(L("l6"), en="There's a lot to do here", hl=["lot"])],
            site=dict(mode="phone", at=0.0, enter=True, clips=[clip("home", 0, 0, d)]), **CAP), "flash"
    if key == "routes":
        # one continuous recording, made to these line times (capture-site-tour.mjs "routes": clip 0 = this shot's start)
        return dict(beats=[TXT(0, en="16 must-watch films before Doomsday", hl=["16", "must-watch"]),
                           TXT(L("l8"), en="Every Marvel film, in release order…", hl=["release", "order…"]),
                           TXT(W("story", 0.1), en="…or in story order", hl=["story", "order"]),
                           TXT(L("l9"), en="Watched it? Tick it off.", hl=["Tick"])],
            site=dict(mode="phone", at=0.0, clips=[clip("routes", 0, 0, d)]), **CAP), "flash"
    if key == "recap":
        return dict(beats=[TXT(0, en="Malayalam recaps of the must-watch films", hl=["Malayalam", "recaps"])],
            site=dict(mode="phone", at=0.0, clips=[clip("recap", 0, 0.3, d)]), **CAP), "flash"
    if key == "games":
        return dict(beats=[TXT(0, en="Then the quizzes and games", hl=["quizzes", "games"])],
            site=dict(mode="phone", at=0.0, clips=[clip("games", 0, 0.2, d)]), **CAP), "smoke"
    if key == "play":
        # each game cuts in on its spoken name; the +XP result on "points earn"
        a, b, x = W("first", 0.05), W("character", 0.05), W("xp", 0.05)
        c = MARKS["character"]
        cl = [clip("face", 0, 1.2, a + 0.3), clip("first", a, 0.4, b - a + 0.3), clip("character", b, max(0, c["card"] - 1.3), x - b + 0.3), clip("xp", x, 0, d - x)]
        caps = [(0, "Guess the Avenger", ["Avenger"]), (a, "Which Came First?", ["First?"]), (b, "Which Doomsday character are you?", ["character"]), (x, "Play and earn XP", ["XP"])]
        return dict(beats=[TXT(t, en=en, hl=hl) for t, en, hl in caps], site=dict(mode="phone", at=0.0, clips=cl), quiet=True, **CAP), "flash"
    if key == "target":
        rows = [("VARIANT", "everyone starts here"), ("TVA RECRUIT", "the staff badge"), ("HUNTER", "the field card"), ("AGENT", "the timeline card"), ("TIMEKEEPER", "the gold card")]
        ats = [0.3, 0.55, 0.8, 1.05, L("l14") + 0.4]
        return dict(beats=[TXT(0, en="You have just one target", hl=["one", "target"]), TXT(L("l14"), en="Reach Timekeeper", hl=["Timekeeper"])],
            site=dict(mode="ranks", at=0.0, title="YOUR ONE TARGET", rows=[dict(text=a, sub=b, at=t) for (a, b), t in zip(rows, ats)]), **CAP), "flash"
    if key == "cards":
        names = ["VARIANT CARD", "RECRUIT BADGE", "HUNTER CARD", "TIMELINE CARD", "TIMEKEEPER CARD"]
        ats = [0.3, 0.8, 1.3, 1.8, L("l16") + 0.5]
        return dict(beats=[TXT(0, en="Every level unlocks a TVA card", hl=["TVA", "card"]), TXT(L("l16"), en="Reach 25,000 XP…", hl=["25,000", "XP…"]),
                           TXT(W("photo"), en="…and unlock your own Timekeeper card", hl=["your", "own"])],
            site=dict(mode="cards", at=0.0, focusAt=W("photo"), rows=[dict(text=x, at=a) for x, a in zip(names, ats)]), **CAP), "smoke"
    if key == "rules":
        rows = [dict(text="REACH TIMEKEEPER", sub="Play the games and earn 25,000 XP", at=0.15),
                dict(text="SEND YOUR CLAIM", sub="Before 16 December", at=W("claim", 0.1)),
                dict(text="FOLLOW + SUBSCRIBE", sub="Instagram and YouTube", at=L("l19") + 0.1, icons=[L("l19") + 0.3, W("youtube")])]
        return dict(beats=[TXT(0, en="Then send your claim", hl=["claim"]), TXT(L("l18"), en="But don't miss this", hl=["don't", "miss"], ml="ഒരു കാര്യം കൂടി ശ്രദ്ധിക്കണം"),
                           TXT(L("l19"), en="Follow on Instagram, subscribe on YouTube", hl=["Follow", "subscribe"]), TXT(L("l20"), en="2 winners, picked by lucky draw", hl=["lucky", "draw"])],
            site=dict(mode="rules", at=0.0, drawAt=W("draw", 0.1), rows=rows), capY=1250), "flash"
    if key == "two":
        return dict(beats=[V([DT(127.6, 128.45, 0.45, 0.6), DT(126.22, 127.58, 0.15, 0.35), DT(135.4, 135.88, 0.45)], 0)],
            site=dict(mode="ticket", at=0.0, textAt=W("two"), text="2 WINNERS · 2 FREE TICKETS"), quiet=True, **CAP), "flash"
    if key == "date":
        return dict(beats=[V([DT(155.6, 157.7, 0.5), DT(151.1, 153.2, 0.45)], 0, en="Claims close on 16 December", hl=["16", "December"])],
            site=dict(mode="words", at=0.0, soft=True, rows=[dict(text="CLAIM BEFORE", at=0.2, size=150), dict(text="16 DECEMBER", at=W("december", 0.05), size=180)]), quiet=True, capAt=0.4, **CAP), "smoke"
    if key == "cta":
        return dict(beats=[TXT(0, en="Want the link to the website?", hl=["link"]), TXT(W("comment", 0.2), en='Comment "DOOM"', hl=['"DOOM"']), TXT(L("l24"), en="I'll DM you the link", hl=["DM"])],
            site=dict(mode="cta", at=0.0, typeAt=W("comment", 0.2), dmAt=L("l24")), capY=1250), "flash"
    if key == "go":
        a, b, c, e = L("l26"), W("play", 0.03), W("keeper", 0.03), W("earn", 0.03)
        return dict(beats=[V([DT(145.6, 146.95, 0.40)], 0, en="So what are you waiting for?", hl=["waiting"]),
                           V([DT(141.0, 142.4, 0.66)], a), V([DT(153.62, 155.4, 0.62)], b), V([DT(113.05, 114.5, 0.47)], c), V([DT(147.5, 149.0, 0.45)], e)],
            site=dict(mode="words", at=a, soft=True, rows=[dict(text="VISIT", at=a + 0.04), dict(text="PLAY", at=b + 0.04), dict(text="TIMEKEEPER", at=c + 0.04, size=170), dict(text="EARN THE TICKET", at=e + 0.04, size=165)]),
            quiet=True, capAt=0.2, **CAP), "flash"
    if key == "end":
        return dict(chrome=False, end=True, platform=PLAT, pressAt=1.3, en="Follow first, so the DM reaches you", hl=["Follow"]), "flash"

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
            name = f"{key}-{j}"
            REELS[name] = dict(w=1080, h=1920, need=round(need, 3), segs=rs["segs"], maxSlow=rs["maxSlow"])
            b["media"] = T(name)
    sh = dict(scene="rcPlatform" if key == "end" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{EP}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=DTF, srcSize=[3840, 1608], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.25,afade=t=out:st={TOTAL - 1.2:.2f}:d=1.2,atrim=0:{TOTAL + 0.3:.2f}"
src, start = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav"), round(115.4 - S["end"], 2)
credit = "Music: Alan Silvestri \"The Avengers\" (Marvel Music), from %.2f s" % start
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + TOTAL + 1},asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5:LRA=11,{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(4 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Win a free Avengers: Doomsday ticket: the Doomsday Countdown website", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=16, tag="FREE TICKET GIVEAWAY"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, TOTAL), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % TOTAL, "voice %.2f s" % (len(y) / sr), "|", credit)
for key, sh in zip(ORDER, out):
    print(f"  {key:6s} {S[key]:6.2f} {sh['durationSec']:5.2f}")
