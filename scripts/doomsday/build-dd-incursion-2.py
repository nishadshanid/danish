#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "Incursion part 2: the price of stopping one" (vertical Short, 2026-11-25).

  python3 -I scripts/doomsday/build-dd-incursion-2.py [instagram|youtube]

Voice: one take (Doomsday/Incurion 2/Incursion_2.mp3, clean), edited to fit a 3-minute Short (user OK, 2026-11-25): the line
"Ithil paranja Battleworld-ine kurichu … mattoru video cheyyaam" dropped and pauses > 0.35 s shortened to 0.35 s (cut list
scripts/doomsday/edits-dd-incursion-2.json, same cuts in both takes → recordings/dd-incursion-2-{instagram,youtube}-edited.wav). YouTube: only the word "follow" (183.20–183.53, before the
"ch" of cheyyaan) replaced by "subscribe" from recordings/dd-incursion-subscribe.m4a (0.79–1.16) → recordings/
dd-incursion-2-youtube.wav (+0.040 s after the swap). process_voice --enhance (DeepFilter A/B: no gain, skipped), then the
punch stage (as dd-witches) and a −12 LUFS master. Line starts: scripts/doomsday/cuts-dd-incursion-2-<platform>.json.
Clips via cut-reels.py (spec reels-incursion-2.json → public/doomsday/incursion2/): Doomsday final trailer (4K) full-screen;
Tobey Maguire's Spider-Man (Sony's Spider-Man 2 re-release trailer, Spider-Man 3 official trailer) and Fox X-Men (Wolverine,
First Class, Apocalypse trailers from earlier episodes) as widescreen frames. Comics: New Avengers Vol 3 #1, Secret Wars #1.
Drawn: Multiverse modes countdown/center/choice/escape/battleworld/boundary/fall; witch boards clan/suspects (reused).
Music: instagram = Alan Silvestri "Main on End" (Avengers: Endgame, Marvel Music official audio) from 0 s.
youtube = Scott Buckley "Balefire" from 2:50.5 → crossfade at the fan-theory turn into "Eyes in the Void" big section (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-incursion-2"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{BASE}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
KEYS = list(C.keys())
EDITS = json.load(open(os.path.join(ROOT, "scripts/doomsday/edits-dd-incursion-2.json")))
def M(t):
    """raw-take time (as heard in the original recording) → edited-take time"""
    return t - sum((b - a) + 0.01 for a, b in EDITS if t >= b)

# ── voice with punch ─────────────────────────────────────────────────────
src_v = os.path.join(ROOT, f"public/audio/narration-{BASE}-{TAG}.wav")
WAV = f"audio/narration-{BASE}-{TAG}-punch.wav"
punch = ("acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2:knee=4,"
         "equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=180:t=q:w=1:g=1,loudnorm=I=-16:TP=-1.5:LRA=7")
subprocess.run([FF, "-v", "error", "-y", "-i", src_v, "-af", punch, "-ar", "48000", "-ac", "1", os.path.join(ROOT, "public", WAV)], check=True)
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

T = lambda n: f"incursion2/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

SRCS = {
    "dd": dict(src="media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4", srcSize=[3840, 1608]),
    "s2": dict(src="media-src/doomsday/incursion2/yt-7BK2Bg9liDk.mp4", srcSize=[1920, 1080], srcBox=[0, 42, 1920, 1000]),
    "s3": dict(src="media-src/doomsday/incursion2/yt-e5wUilOeOmg.mp4", srcSize=[1920, 1080], srcBox=[0, 82, 1920, 914]),
    "wv": dict(src="media-src/doomsday/wolverine/yt-HhojcbPz_aY.mp4", srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "fc": dict(src="media-src/doomsday/magneto-profx/yt-UrbHykKUfTM.mp4", srcSize=[1280, 720], srcBox=[0, 86, 1280, 546]),
    "ap": dict(src="media-src/doomsday/mcn/yt-Jer8XjMrUB4.mp4", srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),
}
def S(a, b, cx0=.5, cx1=None, z=1.0, cy=0.5, src="dd"):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
X = lambda src: (lambda a, b: S(a, b, src=src))
S2, S3, WV, FC, AP = X("s2"), X("s3"), X("wv"), X("fc"), X("ap")
def V(segs, at=0, maxSlow=1.3, rings=(), **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), _rings=list(rings), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def WIDE(segs, at=0, tag="", maxSlow=1.3, **kw):
    d = V(segs, at, maxSlow, **kw)
    d["_wide"] = True
    d["wide"] = tag
    return d
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)
def CARDS(items, at=0, tag="MARVEL COMICS", **kw):
    return dict(at=round(at, 2), cards=[dict(src=f"incursion2/{s}", label=l) for s, l in items], cardTag=tag, **kw)

shots = []
def shot(key, fn, transition=None, sfx=None):
    shots.append((key, fn, transition, sfx))

# Doomsday final trailer (4K)
PLAN = lambda cx, z=1.0: S(92.95, 94.25, cx, None, z)
SKYP, CRING, NYTOW, NYFLY = S(135.4, 135.88, .45), S(105.16, 105.5, .50), S(105.57, 105.97, .50), S(103.45, 105.14, .50)
HORIZ, LINEUP, RUINS, TOVER = S(126.22, 127.58, .15, .35), S(127.6, 128.45, .45, .60), S(100.69, 101.55, .60), S(102.15, 103.43, .40, .60)
DOOM, DSENT, DARMS = S(83.85, 85.8, .50), S(136.8, 138.2, .47), S(138.25, 140.35, .50)
DGREEN, DHAND, DMAGIC, DFACE1, DFACE2 = S(131.68, 132.12, .35), S(101.57, 102.13, .35), S(136.27, 136.75, .50), S(99.03, 99.42, .50), S(99.53, 99.96, .50)
TEAM, TBATTLE, SAMB, GAMB, REED = S(158.1, 161.07, .30, .60), S(155.6, 157.7, .50), S(147.5, 149.0, .45), S(144.3, 145.0, .48), S(153.62, 155.4, .62)
CYCV, BLAST1, BLAST2, MYST = S(141.0, 142.4, .66), S(161.09, 161.57, .45), S(161.62, 162.03, .45), S(145.6, 146.95, .40)
# Tobey: Spider-Man 2 (s2) and Spider-Man 3 (s3)
S2_SWING, S2_CRAWL, S2_MASK, S2_TRAIN, S2_PUNCH, S2_TRAINF = S2(125.0, 126.2), S2(47.34, 48.38), S2(113.32, 114.2), S2(123.12, 123.92), S2(133.72, 134.72), S2(135.47, 136.05)
S2_FIRE, S2_FLY, S2_SKY, S2_PETER = S2(118.41, 118.87), S2(119.62, 120.16), S2(127.12, 127.42), S2(109.61, 110.36)
S3_HANG, S3_FLAG, S3_JUMP, S3_FLY, S3_TORN = S3(8.3, 12.2), S3(12.8, 14.1), S3(133.3, 133.55), S3(135.8, 136.35), S3(138.05, 139.05)
# Fox X-Men
WOLV, MAG, XAV = [WV(97.95, 98.6), WV(114.9, 116.3)], [FC(97.95, 98.45), FC(94.2, 95.0)], [FC(83.35, 84.05), FC(93.3, 93.95), FC(89.0, 90.4)]

# ── the hook ─────────────────────────────────────────────────────────────
shot("a1", lambda r, d: dict(beats=[V([TEAM, TBATTLE], 0, en="What if the Avengers who protect the world set out to kill its people?", hl=["kill"],
    label="INCURSION · PART 2", stamp="TO KILL?", stampAt=r(M(3.0)))], capAt=0.25), sfx=lambda r: [FX(0.05, SD("riser-short"), 0.3)])
shot("a2", lambda r, d: dict(beats=[TXT(0, en="Last video, we talked about incursions", hl=["incursions"])], multi=dict(mode="fall", at=0.05, len=2.6)), "smoke")
shot("a3", lambda r, d: dict(beats=[V([PLAN(.73), HORIZ, LINEUP], 0, maxSlow=1.35, tone="alert", en="If an incursion happens, both universes are destroyed…", hl=["both"]),
    V([NYFLY, CRING, NYTOW], r(WT["a3b"]), en="…but there is one way to escape it", hl=["escape"])], title=dict(text="A WAY OUT", at=r(WT["a3b"]) + 0.5, size=170, y=640)), "flash",
     sfx=lambda r: [FX(r(WT["a3b"]) + 0.48, SD("sting-b"), 0.4)])
shot("a4", lambda r, d: dict(beats=[V([SKYP, CRING, NYTOW, TOVER], 0, en="But the price for it is huge", hl=["price"], tone="alert"),
    CARDS([("newavengers.jpg", "NEW AVENGERS #1")], r(WT["hickman"]), tag="COMICS · JONATHAN HICKMAN", en="In Jonathan Hickman's New Avengers storyline…", hl=["Hickman's"]),
    TXT(r(WT["eight"]), en="…once an incursion begins, there are about 8 hours before two Earths collide", hl=["8", "hours"])],
    title=dict(text="THE PRICE", at=r(M(13.6)), size=190, y=640, tone="alert", until=r(WT["hickman"]) - 0.2), multi=dict(mode="countdown", at=r(WT["eight"]), len=4.6)), "smoke",
     sfx=lambda r: [FX(r(M(13.58)), SD("hit-a"), 0.45)])
shot("a5", lambda r, d: dict(beats=[TXT(0, en="Why Earths?", hl=["Earths?"]), TXT(r(WT["theory"]), en="In Marvel's theory, Earth is the centre point of a universe", hl=["centre"]),
    TXT(r(WT["sothat"]), en="So when Earths collide in an incursion, the whole universe gets destroyed", hl=["whole", "universe"], tone="alert"),
    TXT(r(WT["closer"]), en="In those 8 hours, the two Earths keep coming closer", hl=["8", "hours,"])],
    multi=dict(mode="center", at=0.05, tags=[dict(text="EARTHS COLLIDE FIRST", at=r(WT["sothat"]))])), "flash")
shot("a6", lambda r, d: dict(beats=[TXT(0, en="If nothing is done in those 8 hours…", hl=["nothing"]), TXT(r(WT["a6b"]), en="…both Earths collide and both universes are completely destroyed", hl=["completely", "destroyed"], tone="alert")],
    multi=dict(mode="boundary", at=0.1, hit=r(M(41.2)))), "flash")
shot("a7", lambda r, d: dict(beats=[V([LINEUP, SAMB, TEAM], 0, en="So the Avengers have only 8 hours to save their world", hl=["8", "hours"], stamp="ONLY 8 HOURS", stampAt=r(M(45.3))),
    V([PLAN(.19), SKYP], r(WT["a7b"]), maxSlow=1.4, en="So what's the way out?", hl=["way", "out?"])], stampSize=100), "shutter")

# ── the solution and its price ───────────────────────────────────────────
shot("b1", lambda r, d: dict(beats=[TXT(0, en="The main solution in the comics:", hl=["solution"]), TXT(r(WT["destroy"]), en="destroy one of the two Earths before the collision", hl=["destroy"], tone="alert")],
    multi=dict(mode="choice", at=0.05, labels=["EARTH A", "EARTH B"], lockAt=r(WT["destroy"]), boomAt=r(M(54.3)))), "smoke")
shot("b2", lambda r, d: dict(beats=[V([RUINS, TOVER, NYFLY], 0, en="Then the incursion ends, and one universe survives", hl=["survives"]),
    TXT(r(WT["b2b"]), en="But what about the billions of people living on that Earth?", hl=["billions"], tone="alert"), TXT(r(WT["die"]), en="They would all have to die", hl=["die"], tone="alert")],
    multi=dict(mode="choice", at=r(WT["b2b"]), labels=["SAVED", "THEIR EARTH"], lockAt=r(WT["b2b"]) + 0.2, countAt=r(WT["b2b"]) + 0.5, boomAt=r(WT["die"]) + 0.1)), "flash")
shot("b3", lambda r, d: dict(beats=[V([DOOM, DARMS], 0, en="This is where the Avengers' biggest moral dilemma begins", hl=["moral", "dilemma"])],
    title=dict(text="MORAL DILEMMA", at=r(M(65.4)), size=118, y=640)), "smoke", sfx=lambda r: [FX(r(M(65.38)), SD("sting-a"), 0.45)])
shot("b4", lambda r, d: dict(beats=[V([PLAN(.19), PLAN(.73), HORIZ, LINEUP, SKYP], 0, maxSlow=1.4, en="Can you kill billions in another universe to save billions in yours?", hl=["kill", "save"],
    rings=[(0, .19, .38, 0.4, "OURS", 120, None), (1, .73, .33, 0.2, "THEIRS", 120, "alert")])], title=dict(text="WHO LIVES?", at=r(M(70.6)), size=170, y=600, tone="alert")), "flash")
shot("b5", lambda r, d: dict(beats=[CARDS([("newavengers.jpg", "THE ILLUMINATI")], 0, tag="COMICS · NEW AVENGERS (2013)", en="This is exactly the problem the Illuminati faced in Marvel Comics", hl=["Illuminati"]),
    TXT(r(WT["names"]) - 0.1, en="Reed Richards, Iron Man, Black Panther, Doctor Strange…", hl=["Reed", "Iron", "Black", "Doctor"])],
    witch=dict(mode="clan", at=r(WT["names"]) - 0.1, header="THE ILLUMINATI", tags=[dict(text="REED RICHARDS", at=r(WT["n1"])), dict(text="IRON MAN", at=r(WT["n2"])),
               dict(text="BLACK PANTHER", at=r(WT["n3"])), dict(text="DOCTOR STRANGE", at=r(WT["n4"]))])), "smoke")
shot("b6", lambda r, d: dict(beats=[V([REED, S(155.6, 157.0, .50)], 0, en="…all had to make this decision", hl=["decision"]),
    V([NYFLY, CRING, NYTOW, TOVER, RUINS], r(WT["ask"]), en="You may ask: why not move everyone off Earth?", hl=["move", "everyone"])],
    title=dict(text="EVACUATE?", at=r(M(83.6)), size=180, y=620)), "flash", sfx=lambda r: [FX(r(M(83.58)), SD("sting-b"), 0.4)])
shot("b7", lambda r, d: dict(beats=[V([HORIZ, TOVER], 0, en="But understand one thing…", hl=["understand"]), TXT(r(WT["notjust"]), en="The problem isn't just the Earth being destroyed", hl=["Earth"]),
    TXT(r(WT["uni"]), en="With the Earth's destruction, that universe dies too", hl=["universe", "dies"], tone="alert"),
    TXT(r(WT["ships"]), en="So saving a few people in spaceships or escape vessels doesn't save the universe", hl=["spaceships"])],
    multi=dict(mode="escape", at=r(WT["notjust"]) + 0.1, boomAt=r(M(97.2)))), "shutter")

# ── Secret Wars / Battleworld ────────────────────────────────────────────
shot("c1", lambda r, d: dict(beats=[V([DSENT, DFACE1, DFACE2, DHAND], 0, en="There's an interesting comic reference for this too", hl=["comic"]),
    CARDS([("secretwars.jpg", "SECRET WARS #1")], r(WT["sw"]), tag="COMICS · SECRET WARS (2015)", en="In 2015's Secret Wars, some characters survive the final incursion", hl=["Secret", "Wars,"])]), "flash")
shot("c2", lambda r, d: dict(beats=[V([DOOM, DGREEN, DMAGIC], 0, en="But when the rest of the multiverse is destroyed…", hl=["destroyed…"]),
    TXT(r(WT["doom"]), en="…Doctor Doom uses its remains to create a new world: Battleworld", hl=["Battleworld"]),
    TXT(r(WT["terrible"]), en="Secret Wars shows how terrible the fight to survive an incursion can get", hl=["terrible"], tone="alert")],
    multi=dict(mode="battleworld", at=r(WT["doom"]), nextAt=r(WT["terrible"]) + 2.4)), "smoke")

# ── the fan theory: Tobey vs Fox X-Men ──────────────────────────────────
shot("c4", lambda r, d: dict(beats=[V([CYCV, BLAST1, BLAST2, S(162.17, 162.44, .50), GAMB], 0, maxSlow=1.4, en="Now, the most interesting theory", hl=["interesting"])],
    title=dict(text="FAN THEORY", at=r(M(124.3)), size=190, y=640)), "flash", sfx=lambda r: [FX(r(M(124.28)), SD("hit-a"), 0.5)])
shot("d1", lambda r, d: dict(beats=[WIDE([S2_SWING, S2_SKY, S2_FLY, S2(130.46, 130.76), S2(48.46, 50.64)], 0, tag="TOBEY'S SPIDER-MAN", en="Some fans think Tobey Maguire's Spider-Man universe…", hl=["Tobey", "Maguire's"]),
    V([CYCV, GAMB, MYST], r(WT["fox"]), label="FOX X-MEN", tone="alert", en="…and the Fox X-Men universe could have an incursion in Avengers: Doomsday", hl=["Fox", "X-Men"])]), "smoke")
shot("d2", lambda r, d: dict(beats=[WIDE([S3_FLAG], 0, tag="TOBEY'S SPIDER-MAN", en="Just imagine.", hl=["imagine."]),
    WIDE([S2_PETER, S2_MASK], r(WT["side"]), tag="TOBEY'S SPIDER-MAN", en="On one side, Tobey's Spider-Man…", hl=["Tobey's"]),
    WIDE(WOLV, r(WT["x1"]), tag="WOLVERINE", en="…on the other, the X-Men: Wolverine, Cyclops, Magneto, Professor X", hl=["X-Men:"]),
    V([CYCV], r(WT["x2"]), label="CYCLOPS"), WIDE(MAG, r(WT["x3"]), tag="MAGNETO"), WIDE(XAV, r(WT["x4"]), tag="PROFESSOR X")]), "flash")
shot("d3", lambda r, d: dict(beats=[TXT(0, en="The Earths of the two universes are about to collide", hl=["collide"]), TXT(r(WT["realise"]), en="The X-Men realise one Earth must be destroyed", hl=["destroyed"], tone="alert")],
    multi=dict(mode="choice", at=0.05, labels=["X-MEN EARTH", "TOBEY'S EARTH"], lockAt=r(WT["realise"]) + 0.3)), "smoke")
shot("d4", lambda r, d: dict(beats=[V([CYCV, BLAST1, BLAST2, S(162.17, 162.44, .50), GAMB, MYST], 0, maxSlow=1.45, en="Would they destroy Tobey's universe to save their own?", hl=["destroy"], tone="alert"),
    WIDE([S2_TRAIN, S2_PUNCH, S2_TRAINF, S2(132.13, 132.72), S2(121.45, 121.87), S2(124.0, 124.42)], r(WT["fight"]), tag="TOBEY'S SPIDER-MAN", en="But what if Spider-Man fights back to save his world and its people?", hl=["fights", "back"])]), "flash")
shot("d5", lambda r, d: dict(beats=[WIDE([S3_TORN, S3_JUMP, S3_FLY, S3(124.8, 125.2), S3(131.15, 131.55), S3(41.65, 42.4), S3(44.55, 44.95)], 0, tag="TOBEY'S SPIDER-MAN", en="Then it won't be an ordinary superhero fight", hl=["ordinary"])]), "flash")
shot("d6", lambda r, d: dict(beats=[WIDE([S2_CRAWL], 0, tag="SPIDER-MAN", maxSlow=1.4), V([CYCV, BLAST1, BLAST2, S(162.17, 162.44, .50), GAMB], r(WT["vsx"]), label="X-MEN", tone="alert", en="Spider-Man versus X-Men", hl=["versus"])],
    title=dict(text="SPIDER-MAN VS X-MEN", at=0.4, size=130, y=640, tone="alert"), capAt=0.3), "smoke", sfx=lambda r: [FX(0.38, SD("hit-b"), 0.55), FX(r(WT["vsx"]), SD("slash-a"), 0.45)])
SUSP = lambda a1, a2, **kw: dict(mode="suspects", tags=[dict(text="SPIDER-MAN", at=a1, media="incursion2/p-tobey.jpg"), dict(text="X-MEN", at=a2, media="incursion2/p-xmen.jpg")], **kw)
shot("d7", lambda r, d: dict(beats=[TXT(0, en="So who is the real villain? The one who destroys another universe to save their own…", hl=["villain?"]),
    TXT(r(WT["or"]), en="…or the one who won't sacrifice their world to save billions?", hl=["sacrifice"], tone="alert")],
    witch=SUSP(r(M(163.9)), r(WT["or"]) + 0.2, at=0.05, allAt=r(M(168.3)), allText="WHO'S THE VILLAIN?")), "smoke")
shot("d8", lambda r, d: dict(beats=[V([DOOM, DSENT, DARMS], 0, en="Maybe this is the biggest conflict we'll see in Avengers: Doomsday", hl=["biggest", "conflict"])],
    title=dict(text="THE BIGGEST CONFLICT", at=r(M(171.4)), size=130, y=640, tone="alert")), "flash", sfx=lambda r: [FX(r(M(171.38)), SD("sting-a"), 0.45)])
shot("e1", lambda r, d: dict(beats=[TXT(0, en="Whose side are you on? Tobey's Spider-Man or the X-Men? Comment!", hl=["Comment!"])],
    witch=SUSP(r(WT["p1"]), r(WT["p2"]), at=0.05, allAt=0.2, allText="WHOSE SIDE?", commentAt=r(WT["comment"])), quiet=True), "flash")
shot("g1", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(WT["follow"]), en="More Marvel theories and updates: Danish of All Trades", hl=["Danish"]), "flash")

# ── fit the shots to the take; turn every beat into its reel ────────────
REELS = {}
def reel(name, spec, need, w=1080, h=1920):
    segs = spec["segs"]
    srcs = {sg[6] for sg in segs}
    assert len(srcs) == 1, f"{name}: one source per reel ({srcs})"
    total = sum(sg[1] for sg in segs)
    slow = max(1.0, need / total)
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=spec["maxSlow"], **SRCS[srcs.pop()])
    return slow
def screen(name, sg, sx, sy, k_in, w=1080, h=1920):
    SW, SH = REELS[name].get("srcBox", [0, 0] + REELS[name]["srcSize"])[2:]
    st, du, cx0, cx1, z, cy = sg[:6]
    ch = min(SH, SH / z); cw = ch * w / h
    cx = cx0 + (cx1 - cx0) * min(1, k_in)
    x0 = max(0, min(SW - cw, cx * SW - cw / 2)); y0 = max(0, min(SH - ch, cy * SH - ch / 2))
    k = h / ch
    return round((sx * SW - x0) * k), round((sy * SH - y0) * k)

S_ = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.3
out = []
for i, (key, fn, tr, sfx) in enumerate(shots):
    nxt = S_[i + 1] if i + 1 < len(S_) else total
    d = round(nxt - S_[i] + (TR if i + 1 < len(S_) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S_[i])
    props = fn(rel, d)
    beats = props.get("beats", [])
    for j, b in enumerate(beats):
        a0 = b.get("at", 0)
        need = (beats[j + 1]["at"] if j + 1 < len(beats) else d) - a0 + 0.05
        if "_reel" in b:
            name = f"{key}-{j}"
            wide = b.pop("_wide", False)
            slow = reel(name, b.pop("_reel"), need, h=452 if wide else 1920)
            b["media"] = T(name)
            rings = []
            segs = REELS[name]["segs"]
            for (si, sx, sy, off, label, rad, tn) in b.pop("_rings"):
                t0 = sum(sg[1] for sg in segs[:si]) * slow
                x, yv = screen(name, segs[si], sx, sy, off / (segs[si][1] * slow))
                rg = dict(x=x, y=yv, at=round(t0 + off, 2), until=round(t0 + segs[si][1] * slow, 2), label=label, r=rad)
                if tn: rg["tone"] = tn
                rings.append(rg)
            if rings: b["rings"] = rings
    sh = dict(scene="rcPlatform" if key == "g1" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, "scripts/doomsday/reels-incursion-2.json")
json.dump(dict(dir="public/doomsday/incursion2", src=SRCS["dd"]["src"], srcSize=SRCS["dd"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.4,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
if YT:
    turn = OFF + C["c4"] - PRE - 1.2   # crossfade starts 1.2 s before the "fan theory" shot
    a_src, b_src = os.path.join(ROOT, "music/doomsday/Balefire.mp3"), os.path.join(ROOT, "music/doomsday/EyesInTheVoid.mp3")
    b_start = 156.34 - 1.2 - 0.3        # Eyes in the Void big section (2:36.3) lands as the shot cuts in
    fc = (f"[0:a]atrim={170.5}:{170.5 + turn + 1.5},asetpts=PTS-STARTPTS,loudnorm=I=-18:TP=-2:LRA=11[a];"
          f"[1:a]atrim={b_start}:{b_start + total - turn + 1},asetpts=PTS-STARTPTS,loudnorm=I=-18:TP=-2:LRA=11[b];"
          f"[a][b]acrossfade=d=1.5:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", a_src, "-i", b_src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = ("Music: \"Balefire\" and \"Eyes in the Void\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)")
else:
    src = os.path.join(ROOT, "music/doomsday/avengers/incursion2/mainonend.wav")
    subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"{fade},loudnorm=I=-18:TP=-2:LRA=11", "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"Main on End\" by Alan Silvestri (Avengers: Endgame, Marvel Music)"

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Incursion Part 2: The Price (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=23, tag="INCURSION · PART 2"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, S_, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
