#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "build your team against Doom + win a ticket" (dd-team, vertical Reel, 2026-12-09).

  # the local challenge copy of the site (never the live one), then the recordings:
  cd site/doomsday && VITE_CHALLENGE=1 npx vite build --outDir dist-challenge && npx wrangler pages dev dist-challenge --d1 DB \\
      --binding SECRET=local-test-secret-123456 --binding OWNER_KEY=local-owner-key-1234 --binding CH_LIVE=1 --port 4731 --persist-to .wrangler-test/db
  SITE_BASE=http://localhost:4731 node scripts/doomsday/capture-site-tour.mjs tmteam        (chbox chhigher chzoom are reused from dd-challenge)
  python3 -I scripts/voice/process_voice.py dd-team-ig recordings/dd-team-instagram.mp3 --enhance --df
  python3 -I scripts/doomsday/build-dd-team.py
  npx remotion render src/index.ts Story out/dd-team-raw.mp4 --props=out/props/dd-team-instagram.json --concurrency=2 --timeout=180000
  then master to -14 LUFS → out/dd-team-instagram.mp4

Fourth Reel for the website (after dd-site-tour, dd-char-quiz, dd-challenge; scenes and recordings are shared, in public/doomsday/site-tour/).
The voice (one clean 33 s read) is never cut or re-timed: every shot starts PRE seconds before its line
(scripts/doomsday/cuts-dd-team-instagram.json; "w:" keys are words inside a line). Instagram only.
"My team" (my pick, cost 20 of 20): Steve Rogers, Wolverine, Spider-Man, Doctor Strange, Deadpool. In the recording it scores 787 and Doom wins.
Music (user's choice): Silvestri "The Avengers"; the hit at 49.5 s of the track lands on "MY TEAM"; the track's last chord is
crossfaded in for the end card. It ducks under the voice.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-team"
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
SHOTS = [("hook", None), ("budget", "l3"), ("plan", "l4"), ("fight", "l5"), ("more", "l6"), ("noluck", "l7"), ("cta", "l8"), ("go", "l9"), ("end", None)]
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
TEAM = [("steve-rogers", "STEVE ROGERS", 3), ("wolverine", "WOLVERINE", 3), ("peter-parker", "SPIDER-MAN", 6), ("doctor-strange", "DOCTOR STRANGE", 5), ("deadpool", "DEADPOOL", 3)]
POOL = ["thor", "tony-stark", "loki", "wanda-maximoff", "natasha-romanoff", "reed-richards", "wolverine", "peter-parker", "doctor-strange", "steve-rogers", "deadpool"]
TM = MARKS["tmteam"]
def left_after(n):
    return 20 - sum(c for _, _, c in TEAM[:n])
def build(key, d):
    s0 = S[key]
    L = lambda line: round(OFF + C[line] - PRE - s0, 2)
    W = lambda word, lead=0.0: round(OFF + WT[word] - s0 - lead, 2)
    if key == "hook":
        yt, wi, my = W("yourteam", 0.03), W("whoin", 0.03), round(OFF + C["l2"] - 0.03, 2)
        rows = [dict(text=nm, at=W(f"lock{i}")) for i, (_, nm, _) in enumerate(TEAM)]
        return dict(beats=[V([DT(138.22, 140.39, 0.5)], 0, en="If you built a team against Doctor Doom…", hl=["team", "Doctor", "Doom…"]),
                           V([DT(83.79, 85.92, 0.55)], wi, en="…who would be in it?", hl=["who"]),
                           V([DT(158.1, 161.07, 0.30, 0.60)], my, en="Here's my team", ml="എന്റെ ടീം", hl=["my", "team"])],
            site=[dict(mode="words", at=0.0, soft=True, y=540, rows=[dict(text="VS DOOM", at=0.08, size=215), dict(text="YOUR TEAM", at=yt, size=180), dict(text="WHO'S IN?", at=wi, size=185), dict(text="MY TEAM", at=my, size=215)]),
                  dict(mode="slots", at=yt + 0.05, rows=rows, faces=[f for f, _, _ in TEAM], pool=POOL)], quiet=True, capAt=0.2, **CAP), None
    if key == "budget":
        f0 = 0.2
        bud = [dict(at=0, left=20)] + [dict(at=round(TM[f"pick{i}"] - f0 + 0.12, 2), left=left_after(i + 1)) for i in range(3)]
        return dict(beats=[TXT(0, en="You can build one too, on a limited budget", hl=["limited", "budget"])],
            site=dict(mode="phone", at=0.0, enter=True, small=True, clips=[clip("tmteam", 0, f0, d)], budget=bud), quiet=True, **CAP), "flash"
    if key == "plan":
        f0 = TM["plan"]
        assert f0 + d <= TM["lock"] + 0.3, "plan shot runs into the lock tap"
        bud = [dict(at=-1, left=20), dict(at=0, left=left_after(3))] + [dict(at=round(TM[f"pick{i}"] - f0 + 0.12, 2), left=left_after(i + 1)) for i in (3, 4)]
        return dict(beats=[TXT(0, en="Read Doom's strengths and weaknesses", hl=["strengths", "weaknesses"]), TXT(TM["sort"] - f0 - 0.1, en="…then pick the right heroes", hl=["right", "heroes"]),
                           TXT(W("budget2"), en="All inside the budget", hl=["budget"])],
            site=dict(mode="phone", at=0.0, small=True, clips=[clip("tmteam", 0, f0, d)], budget=bud), quiet=True, **CAP), "shutter"
    if key == "fight":
        f0 = round(TM["fight"] - 0.12, 2)
        st = round(TM["stamp"] - f0 + 0.1, 2)
        return dict(beats=[TXT(0, en="Then the fight: will your team win or lose?", hl=["win", "lose?"]), TXT(st, en="Doom wins. Can your team beat him?", hl=["Doom", "wins."], tone="alert")],
            site=dict(mode="phone", at=0.0, clips=[clip("tmteam", 0, f0, d)]), quiet=True, **CAP), "smoke"
    if key == "more":
        n = round((d - TR) / 3, 2)
        tk = W("ticket", 0.1)
        cl = [clip("chbox", 0, 0.45, n + 0.3), clip("chhigher", n, MARKS["chhigher"]["answer1"] - 0.4, n + 0.3), clip("chzoom", 2 * n, 0.6, d - 2 * n)]
        return dict(beats=[TXT(0, en="Play the other games too", hl=["other", "games"]), TXT(tk, en="…and a movie ticket can be yours", hl=["ticket"])],
            site=dict(mode="phone", at=0.0, enter=True, small=True, gold=True, clips=cl, scoreAt=0.35, scoreTo=18450, ticketAt=tk), quiet=True, **CAP), "flash"
    if key == "noluck":
        st, mo, wn = W("illa", 0.05), W("most", 0.08), W("that")
        rows = [dict(text="@yourfriend", sub="17,920"), dict(text="@yourcousin", sub="16,880"), dict(text="@yourclassmate", sub="15,310"), dict(text="@yourbrother", sub="14,760")]
        return dict(beats=[TXT(0, en="This time: no lucky draw", hl=["no", "lucky", "draw"], tone="alert"), TXT(mo, en="Whoever has the most points gets the ticket", ml="ഏറ്റവും കൂടുതൽ പോയിന്റ്", hl=["most", "points", "ticket"])],
            site=[dict(mode="noluck", at=0.0, until=mo - 0.15, stampAt=st, luckAt=99, gameAt=99),
                  dict(mode="board", at=mo, date=[], drawAt=mo, climbAt=mo + 0.5, winAt=wn, rows=rows)], quiet=True, capAt=0.15, capY=1300, capSize=40), "smoke"
    if key == "cta":
        ty, dm = W("comment", 0.1), W("dm", 0.1)
        return dict(beats=[TXT(0, en="Want the website link and the details?", hl=["link", "details?"]), TXT(ty - 0.1, en='Comment "DOOM"', hl=['"DOOM"']), TXT(dm, en="I'll DM you the link", hl=["DM"])],
            site=dict(mode="cta", at=0.0, word="DOOM", dmLine="Build your team · win a ticket", typeAt=ty, dmAt=dm), capY=1345, capSize=40), "shutter"
    if key == "go":
        a, b, c = W("visit", 0.03), W("play", 0.03), W("win", 0.03)
        return dict(beats=[V([DT(145.6, 146.95, 0.40)], 0, en="So what are you waiting for?", hl=["waiting"]),
                           V([DT(141.0, 142.4, 0.66)], a), V([DT(147.5, 149.0, 0.45)], b), V([DT(155.6, 157.7, 0.5)], c)],
            site=dict(mode="words", at=a, soft=True, rows=[dict(text="VISIT", at=a + 0.04), dict(text="PLAY", at=b + 0.04), dict(text="WIN THE TICKET", at=c + 0.04, size=165)]),
            quiet=True, capAt=0.2, **CAP), "flash"
    if key == "end":
        return dict(chrome=False, end=True, platform=PLAT, pressAt=1.1, en='Follow, then comment "DOOM"', hl=["Follow,", '"DOOM"']), "flash"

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
            name = f"tm-{key}-{j}"
            REELS[name] = dict(w=1080, h=1920, need=round(need, 3), segs=rs["segs"], maxSlow=rs["maxSlow"])
            b["media"] = T(name)
    sh = dict(scene="rcPlatform" if key == "end" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{ID}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=DTF, srcSize=[3840, 1608], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music: "The Avengers"; the hit (49.5 s of the track) lands on "MY TEAM"; the last chord is crossfaded in for the end card ──
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
src = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav")
HIT = round(OFF + C["l2"], 2)
start = round(49.5 - HIT, 2)
turn = round(S["end"] - 1.6, 2)                 # video time the tail starts fading in
tail = round(115.4 - (S["end"] - turn), 2)
fade = f"afade=t=in:st=0:d=0.2,afade=t=out:st={TOTAL - 1.0:.2f}:d=1.0,atrim=0:{TOTAL + 0.3:.2f}"
fc = (f"[0:a]atrim={start}:{start + turn + 1.0},asetpts=PTS-STARTPTS[a];[1:a]atrim={tail}:{tail + 8},asetpts=PTS-STARTPTS[b];"
      f"[a][b]acrossfade=d=1.0:c1=tri:c2=tri,loudnorm=I=-15:TP=-1.5:LRA=11,{fade}")
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-i", src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
credit = "Music: Alan Silvestri \"The Avengers\" (Marvel Music), from %.2f s (hit at %.2f s of the video), tail from %.2f s" % (start, HIT, tail)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(5 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Build your team against Doom + win a ticket (website game)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=8, tag="BUILD YOUR TEAM"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, TOTAL), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % TOTAL, "voice %.2f s" % (len(y) / sr), "|", credit)
for key, sh in zip(ORDER, out):
    print(f"  {key:6s} {S[key]:6.2f} {sh['durationSec']:5.2f}")
