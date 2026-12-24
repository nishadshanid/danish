#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "Which Doomsday character are you?" (dd-char-quiz, vertical Reel, 2026-12-02).

  npm run bd                                                    # site preview on port 4730 (only for the recordings)
  node scripts/doomsday/capture-site-tour.mjs antman quiz2      # the Ant-Man share card + the quiz recording
  python3 -I scripts/voice/process_voice.py dd-char-quiz-ig recordings/dd-char-quiz-instagram.mp3 --enhance --df
  python3 -I scripts/doomsday/build-dd-char-quiz.py
  npx remotion render src/index.ts Story out/dd-char-quiz-raw.mp4 --props=out/props/dd-char-quiz-instagram.json --concurrency=2 --timeout=180000
  then master to -14 LUFS → out/dd-char-quiz-instagram.mp4

Second Reel for the website (the first is dd-site-tour; scenes and recordings are shared, in public/doomsday/site-tour/).
The voice (one clean 28 s read) is never cut or re-timed: every shot starts PRE seconds before its line
(scripts/doomsday/cuts-dd-char-quiz-instagram.json; "w:" keys are words inside a line). Instagram only.
Music (user's choice): Silvestri "The Avengers" from 47.05 s, so the hit at 49.5 lands as the Ant-Man card slams in;
the track's last chord (115.4) is crossfaded in to land on the end card. It ducks under the voice.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-char-quiz"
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
SHOTS = [("hook", None), ("quiz", "l4"), ("games", "l5"), ("ticket", "l6"), ("cta", "l7"), ("go", "l9"), ("end", None)]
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
# the share card as the site draws it, with its small "Make yours: <address>" line painted out (no address on screen)
subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(ROOT, f"public/doomsday/{EP}/card-antman.png"), "-vf", "drawbox=x=600:y=1798:w=440:h=56:color=0x080A09:t=fill",
                os.path.join(ROOT, f"public/doomsday/{EP}/card-antman-clean.png")], check=True)
FACES = ["doctor-doom", "thor", "mystique", "wolverine", "johnny-storm", "loki", "yelena-belova", "magneto", "steve-rogers", "ben-grimm",
         "namor", "cyclops", "sue-storm", "bucky-barnes", "professor-x", "shang-chi", "scott-lang"]

def build(key, d):
    s0 = S[key]
    L = lambda line: round(OFF + C[line] - PRE - s0, 2)
    W = lambda word, lead=0.0: round(OFF + WT[word] - s0 - lead, 2)
    if key == "hook":
        land, ask = round(OFF + C["l2"], 2), round(OFF + C["l3"] - 0.1, 2)
        rows = [dict(text="WHICH", at=round(OFF + C["l1"] - 0.05, 2), size=200), dict(text="CHARACTER", at=W("character", 0.05), size=150), dict(text="ARE YOU?", at=W("you", 0.05), size=180)]
        return dict(beats=[TXT(0), TXT(land, en="I'm Ant-Man", hl=["Ant-Man"]), TXT(ask, en="Want to know yours?", hl=["yours?"])],
            site=dict(mode="faces", at=0.0, faces=FACES, card="card-antman-clean.png", landAt=land, askAt=ask, rows=rows), quiet=True, capAt=0.1, **CAP), None
    if key == "quiz":
        card = MARKS["quiz2"]["card"]
        return dict(beats=[TXT(0, en="Answer a few questions on the website", hl=["few", "questions"]), TXT(card + 0.1, en="…and meet your character", hl=["your", "character"])],
            site=dict(mode="phone", at=0.0, enter=True, clips=[clip("quiz2", 0, 0, d)]), quiet=True, **CAP), "flash"
    if key == "games":
        n = round((d - TR) / 4, 2)
        m = MARKS
        cl = [clip("face", 0, 1.2, n + 0.3), clip("colour", n, 0.6, n + 0.3), clip("first", 2 * n, 0.4, n + 0.3), clip("slide", 3 * n, max(0, m["slide"]["solved"] - 0.9), d - 3 * n)]
        return dict(beats=[TXT(0, en="And a lot more games", hl=["lot", "more"])], site=dict(mode="phone", at=0.0, clips=cl), quiet=True, **CAP), "flash"
    if key == "ticket":
        return dict(beats=[V([DT(95.09, 96.26, 0.55), DT(97.72, 98.43, 0.6), DT(102.15, 103.43, 0.4, 0.6)], 0, en="Play them and win a movie ticket", hl=["win", "ticket"])],
            site=dict(mode="ticket", at=0.0, textAt=W("ticket", 0.1), text="WIN A FREE MOVIE TICKET"), quiet=True, capAt=0.3, **CAP), "flash"
    if key == "cta":
        return dict(beats=[TXT(0, en="Want the link to this website?", hl=["link"]), TXT(W("follow", 0.1), en='Follow, then comment "DOOM"', hl=["Follow,", '"DOOM"']), TXT(L("l8"), en="I'll DM you the link", hl=["DM"])],
            site=dict(mode="cta", at=0.0, followAt=W("follow") + 0.45, typeAt=W("doom", 0.15), dmAt=L("l8")), capY=1345, capSize=40), "smoke"
    if key == "go":
        a, b, c = L("l10"), W("win", 0.03), W("watch", 0.03)
        return dict(beats=[V([DT(158.1, 161.07, 0.30, 0.60)], 0, en="So what are you waiting for?", hl=["waiting"]),
                           V([DT(141.0, 142.4, 0.66)], a), V([DT(147.5, 149.0, 0.45)], b), V([DT(83.79, 85.92, 0.55)], c)],
            site=dict(mode="words", at=a, soft=True, rows=[dict(text="PLAY", at=a + 0.04), dict(text="WIN THE TICKET", at=b + 0.04, size=165), dict(text="WATCH THE FILM", at=c + 0.04, size=165)]),
            quiet=True, capAt=0.2, **CAP), "flash"
    if key == "end":
        return dict(chrome=False, end=True, platform=PLAT, pressAt=1.1, en="Follow first, so the DM reaches you", hl=["Follow"]), "flash"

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
            name = f"cq-{key}-{j}"
            REELS[name] = dict(w=1080, h=1920, need=round(need, 3), segs=rs["segs"], maxSlow=rs["maxSlow"])
            b["media"] = T(name)
    sh = dict(scene="rcPlatform" if key == "end" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{ID}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=DTF, srcSize=[3840, 1608], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music: main run from the hit, the track's last chord crossfaded in for the end card ──
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
src = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav")
start = round(49.5 - (OFF + C["l2"]), 2)
turn = round(S["end"] - 1.6, 2)                 # video time the tail starts fading in
tail = round(115.4 - (S["end"] - turn), 2)
fade = f"afade=t=in:st=0:d=0.2,afade=t=out:st={TOTAL - 1.0:.2f}:d=1.0,atrim=0:{TOTAL + 0.3:.2f}"
fc = (f"[0:a]atrim={start}:{start + turn + 1.0},asetpts=PTS-STARTPTS[a];[1:a]atrim={tail}:{tail + 8},asetpts=PTS-STARTPTS[b];"
      f"[a][b]acrossfade=d=1.0:c1=tri:c2=tri,loudnorm=I=-15:TP=-1.5:LRA=11,{fade}")
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-i", src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
credit = "Music: Alan Silvestri \"The Avengers\" (Marvel Music), from %.2f s, tail from %.2f s" % (start, tail)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(5 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Which Doomsday character are you? (website quiz + ticket giveaway)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=15, tag="WHICH CHARACTER ARE YOU?"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, TOTAL), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % TOTAL, "voice %.2f s" % (len(y) / sr), "|", credit)
for key, sh in zip(ORDER, out):
    print(f"  {key:6s} {S[key]:6.2f} {sh['durationSec']:5.2f}")
