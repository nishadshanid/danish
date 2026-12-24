#!/usr/bin/env python3
"""Build the long YouTube video (1920×1080) for Doomsday recap episode 02: X2: X-Men United (2003).

  python3 -I scripts/doomsday/build-dd-x2-2003-long.py

Same method as build-dd-xmen-2000-long.py: the cleaned take (public/audio/narration-dd-x2-2003-long.wav) is laid in
exactly as recorded and the shots are fitted to it. Line starts (take seconds) are in scripts/doomsday/cuts-dd-x2-2003-long.json,
each at a quiet dip and checked with Malayalam Whisper. A shot key "k@0.4" starts 40 % into line k (a picture-only cut;
the voice is never cut). Writes src/data/stories/dd-x2-2003-long(.timed).json and the music bed.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
C = json.load(open(os.path.join(ROOT, "scripts/doomsday/cuts-dd-x2-2003-long.json")))
KEYS = [k for k in C if not k.startswith("w:")]
WAV = "audio/narration-dd-x2-2003-long.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 8 / 30

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])       # a point inside line k, as a fraction of the line
def T(key):                                         # take time where a shot starts
    if "@" in key:
        k, f = key.split("@"); return W(k, float(f))
    return C[key]
H1 = lambda n: f"xmen-2000/heads/{n}"
H2 = lambda n: f"x2-2003/heads/{n}"
LOGAN, XAV, MAG, MYST, ROGUE, STORM, JEAN, CYC = (H1(n) for n in ("logan", "xavier", "magneto", "mystique", "rogue", "storm", "jean", "cyclops"))
STRY, NC, ICE, PYRO, DS = (H2(n) for n in ("stryker", "nightcrawler", "iceman", "pyro", "deathstrike"))
M = lambda n: f"x2-2003-long/{n}"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
DANISH = lambda at=0.2, x=50, h=1.5: dict(type="image", src="doomsday/danish-doom.png", at=at, x=x, h=h, w=0.593)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
SX = lambda at, src, vol=0.35: dict(at=round(at, 2), src=src, vol=vol)

CH = {"c1": (1, "THE STORY BEGINS"), "a1": (2, "STRYKER'S ATTACK"), "m1": (3, "MAGNETO'S ESCAPE"), "x1": (4, "X-MEN AND MAGNETO"),
      "p1": (5, "STRYKER'S REAL PLAN"), "w1": (6, "WOLVERINE'S PAST"), "f1": (7, "THE FINAL PLAN"), "j1": (8, "JEAN GREY'S SACRIFICE")}
shots = []
def shot(key, scene, fn, transition=None):
    shots.append((key, scene, fn, transition))
def clip(name, en, hl=(), tone=None, **kw):
    b = dict(media=M(name) if "/" not in name else name, en=en, hl=list(hl))
    if tone: b["tone"] = tone
    for k in ("label", "pos", "sfx", "stamp", "stampAt", "ml"):
        if k in kw: b[k] = kw.pop(k)
    return dict(beats=[b], **kw)
def B(name, en, hl=(), at=0.1, **kw):
    return dict(media=M(name) if "/" not in name else name, en=en, hl=list(hl), at=round(at, 2), **kw)
def beats(*bs, **kw):
    return dict(beats=list(bs), **kw)

# ── intro ────────────────────────────────────────────────────────────────
shot("i1", "rwSeries", lambda r, d: dict(chrome=False, chip="FILM 2 OF 15", en="Marvel's list: watch these before Doomsday", hl=["Doomsday"], capAt=1.6))
shot("i2", "rwList", lambda r, d: dict(n=0, title="15", sub="MOVIES & SERIES", en="A 15-title watch list", hl=["15"], capAt=0.5), "smoke")
shot("i3", "rwList", lambda r, d: dict(n=2, done=1, tickAt=r(W("i3", 0.25)), en="X-Men: done. Now film 2 — X2", hl=["X2"], capAt=r(W("i3", 0.55))), "shutter")

# ── the hook ─────────────────────────────────────────────────────────────
crowd = [10, 24, 38, 52, 66, 80, 94]
shot("h1", "rwStage", lambda r, d: clip("stryker", "One man plans to erase every mutant", ["erase"], label="ONE MAN'S PLAN", tone="alert", seed=60, capAt=0.4, stick=dict(h=210,
    actors=[A(None, None, [K(0.3 + i * 0.07, x=x, face=1 if i % 2 else -1, pose="stand"), K(1.9 + abs(i - 3) * 0.12, pose="hit", tone="alert"), K(2.4 + abs(i - 3) * 0.12, pose="fall", o=0.0, dur=0.6)], tone="steel") for i, x in enumerate(crowd)],
    fx=[dict(type="wave", at=1.9, x=50, y=0.6, r=60, dur=1.0, tone="alert")], sfx=[SX(1.9, "glitch")])), "flash")
UN = lambda r: r(W("h2", 0.62))
shot("h2", "rwStage", lambda r, d: beats(B("team-pose", "To stop it, the X-Men…", ["X-Men…"]),
    B("magneto-helm", "…must unite with their worst enemy, Magneto!", ["Magneto!"], at=UN(r) - 0.1, tone="alert", ml="ഏറ്റവും വലിയ ശത്രുവിനോടൊപ്പം"), capAt=0.4, seed=61, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=-12, face=1, pose="walk"), K(0.2, x=22, pose="walk", dur=1.4), K(1.7, pose="guard"), K(UN(r) + 2.0, x=40, pose="reach", dur=0.6)], gear="claws"),
            A(MAG, "MAGNETO", [K(UN(r) - 0.3, x=112, face=-1, pose="walk"), K(UN(r) - 0.3, x=78, pose="walk", dur=1.2), K(UN(r) + 1.0, pose="guard"), K(UN(r) + 2.0, x=60, pose="reach", dur=0.6)], gear="cape", tone="alert")],
    fx=[TXT("ENEMIES", UN(r) + 0.3, 50, 1.55, 80, "alert", until=UN(r) + 1.9), TXT("UNITED", UN(r) + 2.6, 50, 1.55, 110), dict(type="impact", at=UN(r) + 2.6, x=50, y=0.75)],
    sfx=[SX(UN(r) + 2.6, "hitB", 0.4)])), "shutter")
shot("h3", "rwFilm", lambda r, d: dict(title="X2", media="intro/list-02.jpg", tag="X-MEN UNITED · 2003", slamAt=max(0.3, r(C["w:x2"]) - 0.05), en="This is the story of X2: X-Men United", hl=["X2:"]), "flash")
shot("h4", "rwStage", lambda r, d: dict(seed=62, beats=[dict(en="Now, into the details", hl=["details"])], capAt=0.3, stick=dict(actors=[], fx=[DANISH(0.1, 50, 1.45)])), "shutter")

# ── 1 the story begins ───────────────────────────────────────────────────
shot("c1", "rwChapter", lambda r, d: dict(n=1, title="THE STORY BEGINS", media=M("nc-hall"), en="Nightcrawler, a mutant…", hl=["Nightcrawler,"]), "flash")
shot("c1@0.42", "rwStage", lambda r, d: beats(B("wh-seal", "…breaks into the White House", ["White House"], label="WASHINGTON D.C."),
    B("nc-dagger", "…and attacks the US President", ["President"], at=r(W("c1", 0.75)) - 0.1, tone="alert", sfx="slashA"), capAt=0.2, seed=63), "smoke")
shot("s2", "rwStage", lambda r, d: clip("nc-oval", "He can teleport", ["teleport"], seed=64, plate=dict(name="NIGHTCRAWLER", alias="KURT WAGNER", lines=["TELEPORTS"], at=0.5)), "shutter")
shot("s3", "rwStage", lambda r, d: dict(seed=65, tag="BAMF!", beats=[dict(en="Gone from one place, instantly in another", hl=["instantly"])], capAt=0.3, stick=dict(
    actors=[A(NC, "NIGHTCRAWLER", [K(0.1, x=18, face=1, pose="guard"), K(0.9, o=0.0, dur=0.12), K(1.0, x=78, face=-1), K(1.12, o=1.0, dur=0.12), K(2.2, o=0.0, dur=0.12), K(2.3, x=48, face=1), K(2.42, o=1.0, dur=0.12, pose="hero")])],
    fx=[dict(type="wave", at=0.9, x=18, y=0.7, r=18, dur=0.6), dict(type="wave", at=1.1, x=78, y=0.7, r=18, dur=0.6), dict(type="wave", at=2.2, x=78, y=0.7, r=18, dur=0.6), dict(type="wave", at=2.4, x=48, y=0.7, r=18, dur=0.6)],
    sfx=[SX(0.9, "whooshA", 0.3), SX(2.2, "whooshB", 0.3)])))
shot("s4", "rwStage", lambda r, d: clip("fear", "After this, fear of mutants grows", ["fear"], label="AFTER THE ATTACK", seed=66, stick=dict(h=200,
    actors=[A(None, None, [K(0.2 + i * 0.1, x=x, face=1, pose="stand"), K(1.1 + i * 0.12, x=x - 10, pose="hit", dur=0.5)], tone="steel", scale=0.85) for i, x in enumerate([60, 74, 88])],
    fx=[TXT("FEAR", 1.1, 30, 1.4, 110, "alert")], sfx=[SX(1.1, "tickC")])), "smoke")
shot("s5", "rwStage", lambda r, d: clip("logan-alkali", "Logan goes to a military base to learn about his past", ["past"], seed=67, plate=dict(name="LOGAN", alias="WOLVERINE", lines=["SEARCHING FOR HIS PAST"], at=1.0)), "flash")
shot("s6", "rwStage", lambda r, d: beats(B("facility", "He searches the place…", ["searches"], label="ALKALI LAKE"), B("logan-dark", "…but finds no clear answers", ["no"], at=r(W("s6", 0.5))), capAt=0.3, seed=68))
SCH = lambda r: [round(r(W("s7", f)), 2) for f in (0.38, 0.55, 0.7)]
shot("s7", "rwRoster", lambda r, d: dict(seed=69, tag="MEANWHILE · XAVIER'S SCHOOL", beatTimes=[0.2] + SCH(r)[1:], cards=[
    dict(media="xmen-2000-long/rogue", name="ROGUE", power="MARIE"), dict(media=M("bobby-cup"), name="BOBBY", power="ICEMAN"), dict(media=M("pyro-lighter"), name="JOHN", power="PYRO")],
    en="Rogue, Bobby and John carry on with their lives", hl=["lives"], capAt=round(r(W("s7", 0.8)), 2)), "smoke")
shot("s8", "rwStage", lambda r, d: clip("xmen-2000-long/rogue-touch", "One touch takes your memories and powers", ["touch"], label="ROGUE", seed=70, stick=dict(
    actors=[A(ROGUE, "ROGUE", [K(0.3, x=30, face=1, pose="stand"), K(0.7, pose="reach"), K(2.6, pose="stand")]),
            A(None, None, [K(0.3, x=62, face=-1, pose="stand"), K(1.0, pose="hit", tone="alert")], tone="steel")],
    fx=[dict(type="drain", at=0.9, dur=2.0, **{"from": [60, 0.62], "to": [36, 0.62]}, tone="alert")], sfx=[SX(0.9, "glitch", 0.3)])), "shutter")
shot("s9", "rwStage", lambda r, d: clip("rogue-bobby", "So she can't even touch anyone normally", ["touch"], seed=71, ml="സാധാരണ പോലെ സ്പർശിക്കാൻ പോലും കഴിയില്ല"))
shot("s10", "rwStage", lambda r, d: clip("bobby-cup", "Bobby Drake controls ice", ["ice"], seed=72, plate=dict(name="ICEMAN", alias="BOBBY DRAKE", lines=["CONTROLS ICE"], at=0.6), sfx="shimmer"), "flash")
shot("s11", "rwStage", lambda r, d: clip("pyro-lighter", "John Allerdyce controls fire", ["fire"], seed=73, plate=dict(name="PYRO", alias="JOHN ALLERDYCE", lines=["CONTROLS FIRE"], at=0.5), sfx="spark"))
shot("s12", "rwStage", lambda r, d: clip("museum-trouble", "Even they face problems because of their powers", ["problems"], seed=74), "smoke")

# ── 2 Stryker's attack ───────────────────────────────────────────────────
shot("a1", "rwChapter", lambda r, d: dict(n=2, title="STRYKER'S ATTACK", tone="alert", media=M("man-heli"), en="William Stryker sends soldiers…", hl=["Stryker"]), "flash")
shot("a1@0.5", "rwStage", lambda r, d: clip("stryker", "…to attack Xavier's school", ["school"], tone="alert", seed=80, plate=dict(name="WILLIAM STRYKER", alias="COLONEL", tone="alert", at=0.3)), "smoke")
shot("a2", "rwStage", lambda r, d: beats(B("man-rappel", "They break in…", ["break"], tone="alert"), B("man-raid", "…and start grabbing mutants", ["grabbing"], at=r(W("a2", 0.45)), tone="alert"), capAt=0.2, seed=81), "shutter")
shot("a3", "rwStage", lambda r, d: clip("man-logan", "Wolverine faces them", ["Wolverine"], seed=82, sfx="slashA"))
shot("a4", "rwStage", lambda r, d: clip("man-fight", "A huge fight with his adamantium claws", ["claws"], seed=83, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=30, face=1, pose="guard"), K(0.6, x=50, pose="run", dur=0.35), K(0.95, pose="punch"), K(1.6, x=40, face=-1, pose="guard"), K(2.0, pose="punch")], gear="claws"),
            A(None, None, [K(0.2, x=74, face=-1, pose="guard"), K(1.0, pose="hit"), K(1.3, x=88, pose="fall", dur=0.4)], tone="steel"),
            A(None, None, [K(0.2, x=8, face=1, pose="guard"), K(2.05, pose="hit"), K(2.3, x=-4, pose="fall", dur=0.4)], tone="steel")],
    fx=[dict(type="impact", at=1.0, x=64, y=0.75), dict(type="impact", at=2.05, x=26, y=0.75)], sfx=[SX(1.0, "slashB", 0.4), SX(2.05, "hitA", 0.4)])), "flash")
shot("a5", "rwStage", lambda r, d: clip("man-force", "But Stryker came with a huge force", ["huge"], tone="alert", seed=84, stick=dict(h=200,
    actors=[A(None, None, [K(0.2 + i * 0.12, x=110 + i * 8, face=-1, pose="walk"), K(0.2 + i * 0.12, x=40 + i * 9, pose="walk", dur=1.8), K(2.2, pose="guard")], tone="steel", scale=0.8) for i in range(7)])), "smoke")
four = [(LOGAN, "WOLVERINE", "claws"), (ROGUE, "ROGUE", None), (ICE, "ICEMAN", None), (PYRO, "PYRO", None)]
shot("a6", "rwStage", lambda r, d: clip("escape-kids", "Wolverine, Rogue, Bobby, John: a few escape", ["escape"], label="THE ESCAPE", seed=85, stick=dict(
    actors=[A(hd, nm, [K(0.25 + i * 0.35, x=12 + i * 22, face=1, pose="stand"), K(2.9 + i * 0.12, pose="run"), K(3.1 + i * 0.12, x=118 + i * 6, pose="run", dur=1.5)], gear=g, scale=0.88) for i, (hd, nm, g) in enumerate(four)],
    sfx=[SX(0.25 + i * 0.35, ["tickA", "tickB", "tickC", "lock"][i], 0.3) for i in range(4)] + [SX(2.9, "whooshA", 0.3)])), "shutter")
shot("a7", "rwStage", lambda r, d: clip("man-stryker", "Professor X and Cyclops are captured", ["captured"], tone="alert", seed=86, stick=dict(
    actors=[A(XAV, "XAVIER", [K(0.2, x=58, face=-1, pose="sit")], gear="chair"), A(CYC, "CYCLOPS", [K(0.3, x=74, face=-1, pose="stand"), K(1.2, pose="sad")])],
    fx=[dict(type="bars", x=66, n=6, at=1.0, dir=-1)], sfx=[SX(1.0, "lock", 0.45)])), "flash")
shot("a8", "rwStage", lambda r, d: beats(B("church", "Jean Grey and Storm go to find Nightcrawler", ["Nightcrawler"], label="A CHURCH IN BOSTON"),
    B("nc-rafters", "", [], at=r(W("a8", 0.6))), capAt=0.3, seed=87), "smoke")
shot("a9", "rwStage", lambda r, d: clip("nc-face", "They need to know what was behind the attack", ["behind"], seed=88))
shot("a10", "rwStage", lambda r, d: clip("jean-touch", "Jean sees he didn't do it by choice", ["choice"], seed=89))
shot("a11", "rwStage", lambda r, d: clip("nc-tattoo", "His mind was being controlled", ["controlled"], tone="alert", seed=90, stamp="MIND CONTROLLED", stampAt=0.6, sfx="glitch"), "flash")

# ── 3 Magneto's escape ───────────────────────────────────────────────────
shot("m1", "rwChapter", lambda r, d: dict(n=3, title="MAGNETO'S ESCAPE", media=M("prison-plastic"), en="Magneto is still in prison", hl=["prison"]), "flash")
shot("m2", "rwStage", lambda r, d: clip("prison-cell", "Mystique makes a plan to free him", ["Mystique"], seed=100, label="A PLASTIC PRISON", stick=dict(
    actors=[A(MYST, "MYSTIQUE", [K(0.3, x=14, face=1, pose="stand", tone="alert"), K(1.4, pose="point")])])), "smoke")
shot("m3", "rwStage", lambda r, d: clip("guard", "She takes the form of a prison guard", ["guard"], seed=101, stick=dict(
    actors=[A(MYST, "MYSTIQUE", [K(0.2, x=18, face=1, pose="stand", tone="alert"), K(1.3, head="", tone="steel", pose="hero")])],
    fx=[dict(type="wave", at=1.2, x=18, y=0.75, r=20, dur=0.7, tone="alert")], sfx=[SX(1.2, "shimmer", 0.4)])))
shot("m4", "rwStage", lambda r, d: clip("prison-blood", "She puts metal into his blood", ["metal", "blood"], tone="alert", seed=102, label="IRON IN THE BLOOD"), "shutter")
shot("m5", "rwStage", lambda r, d: beats(B("prison-metal", "Magneto pulls the metal out…", ["metal"], tone="alert", sfx="swell"),
    B("prison-escape", "…and breaks out of the prison", ["breaks"], at=r(W("m5", 0.5)), sfx="braam"), capAt=0.2, seed=103), "smoke")
shot("m6", "rwStage", lambda r, d: clip("magneto-walk", "Magneto is free again", ["free"], seed=104, stamp="FREE", stampAt=1.2), "flash")

# ── 4 X-Men and Magneto ──────────────────────────────────────────────────
shot("x1", "rwChapter", lambda r, d: dict(n=4, title="X-MEN AND MAGNETO", media=M("bobby-home"), en="Wolverine and the others reach Bobby's house", hl=["Bobby's"]), "flash")
shot("x2", "rwStage", lambda r, d: clip("bobby-parents", "His family finds out he's a mutant", ["mutant"], seed=110, ml="അവൻ ഒരു mutant ആണെന്ന് അറിയുമ്പോൾ"), "smoke")
shot("x3", "rwStage", lambda r, d: beats(B("bobby-brother", "Even his own family fears him", ["fears"]), B("police", "", [], at=r(W("x3", 0.55)), tone="alert"), capAt=0.3, seed=111))
shot("x4", "rwStage", lambda r, d: dict(seed=112, tag="WHAT THE FILM SHOWS", beats=[dict(en="How much rejection mutants face", hl=["rejection"], tone="alert")], capAt=0.4, stick=dict(
    actors=[A(ICE, "BOBBY", [K(0.2, x=30, face=1, pose="reach"), K(1.8, pose="sad")])] +
           [A(None, None, [K(0.3 + i * 0.1, x=x, face=-1, pose="stand"), K(1.0 + i * 0.1, x=x + 14, pose="walk", dur=0.9), K(1.9, face=-1, pose="stand")], tone="steel") for i, x in enumerate([56, 68, 80])],
    fx=[TXT("REJECTED", 1.6, 68, 1.12, 90, "alert")], sfx=[SX(1.6, "drop", 0.4)])), "shutter")
shot("x5", "rwStage", lambda r, d: beats(B("jet-chase", "From there they go…", ["go…"]), B("magneto-helm", "…to Magneto", ["Magneto"], at=r(W("x5", 0.55)), tone="alert"), capAt=0.3, seed=113), "smoke")
shot("x6", "rwStage", lambda r, d: dict(seed=114, tag="AN OFFER", beats=[dict(en="Magneto and Mystique offer to help stop Stryker", hl=["help"])], capAt=0.4, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=22, face=1, pose="guard")], gear="claws"), A(STORM, None, [K(0.3, x=10, face=1, pose="stand")]),
            A(MAG, "MAGNETO", [K(0.4, x=74, face=-1, pose="stand"), K(1.4, pose="reach")], gear="cape", tone="alert"), A(MYST, "MYSTIQUE", [K(0.5, x=88, face=-1, pose="stand")], tone="alert")],
    fx=[TXT("STOP STRYKER?", 1.6, 50, 1.15, 70)], sfx=[SX(1.6, "tickB", 0.35)])))
shot("x7", "rwStage", lambda r, d: dict(seed=115, beats=[dict(en="But the X-Men can't fully trust Magneto", hl=["trust"], tone="alert")], capAt=0.3, stick=dict(
    actors=[A(LOGAN, None, [K(0.1, x=30, face=1, pose="guard"), K(1.2, pose="shrug")], gear="claws"), A(MAG, None, [K(0.1, x=70, face=-1, pose="stand")], gear="cape", tone="alert")],
    fx=[TXT("TRUST?", 0.8, 50, 1.4, 110, "alert"), dict(type="crack", x=50, at=1.4)], sfx=[SX(1.4, "glitch", 0.3)])), "shutter")
VS = dict(left=dict(media=M("xavier-magneto"), name="PROFESSOR X", pos="30% 30%"), right=dict(media=M("magneto-helm"), name="MAGNETO", pos="50% 30%"))
shot("x8", "rwVersus", lambda r, d: dict(**VS, link="HUMANS & MUTANTS", crackAt=r(W("x8", 0.55)), en="Their ideas about humans are worlds apart", hl=["apart"]), "smoke")

# ── 5 Stryker's real plan ────────────────────────────────────────────────
shot("p1", "rwChapter", lambda r, d: dict(n=5, title="STRYKER'S REAL PLAN", tone="alert", media=M("cerebro-x"), en="Stryker's real plan comes out", hl=["real"]), "flash")
shot("p2", "rwStage", lambda r, d: clip("cerebro-x", "Use Xavier and Cerebro to kill every mutant at once", ["every", "once"], tone="alert", seed=120, label="CEREBRO", stick=dict(h=200,
    actors=[A(None, None, [K(0.3 + i * 0.08, x=x, face=1 if i % 2 else -1, pose="stand"), K(r(W("p2", 0.75)) + abs(i - 3) * 0.08, pose="hit", tone="alert"), K(r(W("p2", 0.75)) + 0.5 + abs(i - 3) * 0.08, pose="fall", o=0.0, dur=0.6)], tone="steel", scale=0.75) for i, x in enumerate(crowd)],
    fx=[dict(type="wave", at=r(W("p2", 0.75)), x=50, y=1.4, r=62, dur=1.1, tone="alert")], sfx=[SX(r(W("p2", 0.75)), "swell", 0.35)])), "smoke")
shot("p3", "rwStage", lambda r, d: beats(B("cerebro-white", "With Cerebro, Xavier can find…", ["Cerebro,"]), B("cerebro-dots", "…every mutant on Earth", ["every"], at=r(W("p3", 0.45))), capAt=0.2, seed=121), "shutter")
shot("p4", "rwStage", lambda r, d: clip("jason", "Stryker controls him through his son, Jason", ["Jason"], tone="alert", seed=122, plate=dict(name="JASON STRYKER", alias="MUTANT 143", tone="alert", at=r(W("p4", 0.6)))), "flash")
shot("p5", "rwStage", lambda r, d: clip("jason-girl", "Jason creates illusions", ["illusions"], seed=123, label="ILLUSIONS", sfx="shimmer"))
shot("p6", "rwStage", lambda r, d: beats(B("xavier-illusion", "He makes Xavier believe false things…", ["false"]), B("xavier-device", "…and puts his own thoughts in Xavier's mind", ["mind"], at=r(W("p6", 0.5)), tone="alert"), capAt=0.3, seed=124), "smoke")
shot("p7", "rwStage", lambda r, d: clip("xavier-pain", "Xavier, hooked to Cerebro: a plan to kill every mutant", ["kill"], tone="alert", seed=125, stamp="EVERY MUTANT", stampAt=r(W("p7", 0.7)), sfx="braam"), "shutter")

# ── 6 Wolverine's past ───────────────────────────────────────────────────
shot("w1", "rwChapter", lambda r, d: dict(n=6, title="WOLVERINE'S PAST", media=M("facility"), en="Wolverine reaches Stryker's base", hl=["Stryker's"]), "flash")
shot("w2", "rwStage", lambda r, d: beats(B("xray", "There he finds the truth about his past", ["truth"], label="ALKALI LAKE"), B("flash", "", [], at=r(W("w2", 0.55)), sfx="glitch"), capAt=0.3, seed=130, grief=True), "smoke")
shot("w3", "rwStage", lambda r, d: beats(B("tank", "The adamantium experiment on his body…", ["adamantium"]),
    B("stryker-grab", "…was Stryker's work", ["Stryker's"], at=r(W("w3", 0.6)), tone="alert", stamp="IT WAS STRYKER", stampAt=r(W("w3", 0.6)) + 0.8), capAt=0.2, seed=131), "shutter")
shot("w4", "rwStage", lambda r, d: beats(B("weaponx", "His lost memories, his use as a weapon…", ["weapon…"], tone="alert"),
    B("claws-blood", "…all part of the same experiments", ["experiments"], at=r(W("w4", 0.55)), tone="alert"), capAt=0.2, seed=132, grief=True), "flash")
shot("w5", "rwStage", lambda r, d: clip("deathstrike", "Lady Deathstrike stands in his way", ["Deathstrike"], tone="alert", seed=133, plate=dict(name="LADY DEATHSTRIKE", alias="YURIKO OYAMA", tone="alert", at=0.6)), "smoke")
shot("w6", "rwStage", lambda r, d: dict(seed=134, tag="SAME METAL", beats=[dict(en="She has adamantium claws, just like him", hl=["adamantium"])], capAt=0.3, stick=dict(
    actors=[A(LOGAN, "WOLVERINE", [K(0.2, x=26, face=1, pose="stand"), K(0.8, pose="guard")], gear="claws"), A(DS, "DEATHSTRIKE", [K(0.4, x=74, face=-1, pose="stand", tone="alert"), K(1.3, pose="guard")], gear="claws", tone="alert")],
    fx=[TXT("=", 1.4, 50, 1.2, 140)], sfx=[SX(0.8, "slashA", 0.35), SX(1.3, "slashB", 0.35)])), "shutter")
shot("w7", "rwStage", lambda r, d: beats(B("ds-fight", "A brutal fight", ["brutal"], tone="alert"), B("ds-fight2", "", [], at=r(W("w7", 0.5))), capAt=0.2, seed=135, stick=dict(
    actors=[A(LOGAN, None, [K(0.2, x=24, face=1, pose="guard"), K(0.6, x=42, pose="run", dur=0.3), K(0.9, pose="punch"), K(1.5, pose="hit", x=34, dur=0.3), K(2.1, pose="punch", x=44, dur=0.3)], gear="claws"),
            A(DS, None, [K(0.2, x=76, face=-1, pose="guard"), K(0.95, pose="hit", x=66, dur=0.3), K(1.45, pose="punch", x=54, dur=0.3), K(2.15, pose="hit", x=62, dur=0.3)], gear="claws", tone="alert")],
    fx=[dict(type="impact", at=0.95, x=56, y=0.75), dict(type="impact", at=1.5, x=46, y=0.75, tone="alert"), dict(type="impact", at=2.15, x=54, y=0.75)],
    sfx=[SX(0.95, "slashA", 0.4), SX(1.5, "hitA", 0.4), SX(2.15, "slashB", 0.4)])), "flash")
shot("w8", "rwStage", lambda r, d: clip("ds-fight3", "Wolverine defeats her", ["defeats"], seed=136, stamp="DEFEATED", stampAt=1.0))
shot("w9", "rwStage", lambda r, d: clip("logan-dark", "But even now he can't remember everything", ["remember"], seed=137, grief=True), "smoke")

# ── 7 the final plan ─────────────────────────────────────────────────────
shot("f1", "rwChapter", lambda r, d: dict(n=7, title="THE FINAL PLAN", tone="alert", media=M("magneto-cerebro"), en="Magneto and Mystique seem to help…", hl=["seem"]), "flash")
shot("f2", "rwStage", lambda r, d: clip("magneto-cerebro", "But Magneto's real aim: wipe out humans", ["humans"], tone="alert", seed=140, ml="മനുഷ്യരെ ഇല്ലാതാക്കുക"), "smoke")
shot("f3", "rwStage", lambda r, d: clip("cerebro-burn", "He turns Stryker's Cerebro to his own plan", ["own"], tone="alert", seed=141, label="CEREBRO, REVERSED", sfx="glitch"), "shutter")
shot("f4", "rwStage", lambda r, d: beats(B("cerebro-red", "Xavier's power, now aimed at every human", ["human"], tone="alert"), B("xavier-red", "", [], at=r(W("f4", 0.55)), tone="alert"), capAt=0.3, seed=142, stick=dict(h=200,
    actors=[A(None, None, [K(0.3 + i * 0.08, x=x, face=1 if i % 2 else -1, pose="stand"), K(r(W("f4", 0.6)) + abs(i - 3) * 0.08, pose="hit", tone="alert")], tone="steel", scale=0.75) for i, x in enumerate(crowd)],
    fx=[dict(type="wave", at=r(W("f4", 0.6)), x=50, y=1.4, r=62, dur=1.1, tone="alert")], sfx=[SX(r(W("f4", 0.6)), "swell", 0.35)])), "flash")
shot("f5", "rwStage", lambda r, d: dict(seed=143, tag="AGAIN", beats=[dict(en="The X-Men and Magneto clash again", hl=["clash"], tone="alert")], capAt=0.3, stick=dict(
    actors=[A(n, None, [K(0.1 + i * 0.1, x=8 + i * 12, face=1, pose="guard" if n == LOGAN else "hero")], gear="claws" if n == LOGAN else None) for i, n in enumerate([LOGAN, STORM, JEAN, NC])] +
           [A(MAG, None, [K(0.5, x=88, face=-1, pose="armsOut")], gear="cape", tone="alert"), A(MYST, None, [K(0.6, x=74, face=-1, pose="guard")], tone="alert")],
    fx=[dict(type="crack", x=60, at=1.0), TXT("VS", 1.0, 60, 1.4, 130, "steel")], sfx=[SX(1.0, "slam", 0.4)])), "shutter")
VS2 = dict(left=dict(media=M("magneto-helm"), name="MAGNETO", pos="50% 30%"), right=dict(media=M("team-pose"), name="XAVIER'S X-MEN", pos="50% 40%"))
shot("f6", "rwVersus", lambda r, d: dict(**VS2, link="ONE WORLD", crackAt=-1, focus=1, en="On one side, Magneto: end the humans", hl=["end"]), "smoke")
shot("f7", "rwVersus", lambda r, d: dict(**VS2, link="ONE WORLD", crackAt=-1, focus=2, en="On the other, the X-Men: live in peace together", hl=["peace"]))

# ── 8 Jean Grey's sacrifice ──────────────────────────────────────────────
shot("j1", "rwChapter", lambda r, d: dict(n=8, title="JEAN GREY'S SACRIFICE", media=M("jean-out"), en="A final battle at Stryker's base", hl=["final"]), "flash")
shot("j2", "rwStage", lambda r, d: beats(B("storm-tornado", "Everyone fights for their own goal", ["own"]), B("jason-cerebro", "", [], at=r(W("j2", 0.5))), capAt=0.3, seed=150), "smoke")
shot("j3", "rwStage", lambda r, d: beats(B("dam", "The dam breaks, water floods the base", ["water"], tone="alert", sfx="braam"), B("dam2", "", [], at=r(W("j3", 0.55))), capAt=0.3, seed=151), "flash")
shot("j4", "rwStage", lambda r, d: clip("jet-arrive", "The X-Men escape in their jet", ["jet"], seed=152, label="THE X-JET"), "shutter")
shot("j5", "rwStage", lambda r, d: clip("jet-flood", "But the flood is about to smash it", ["smash"], tone="alert", seed=153))
shot("j6", "rwStage", lambda r, d: clip("jean-out", "Jean holds back the water with her power", ["holds"], seed=154, ml="വെള്ളത്തെ തടഞ്ഞുനിർത്തുന്നു", sfx="swell"), "flash")
shot("j7", "rwStage", lambda r, d: clip("jean-lift", "She lifts the jet into the air", ["lifts"], seed=155))
shot("j8", "rwStage", lambda r, d: clip("jet-away", "Everyone is saved", ["saved"], seed=156), "smoke")
shot("j9", "rwStage", lambda r, d: clip("jean-hold", "But Jean can't get out", ["can't"], seed=157, grief=True), "smoke")
shot("j10", "rwStage", lambda r, d: clip("phoenix", "She holds the flood to save the X-Men", ["save"], seed=158, grief=True))
shot("j11", "rwStage", lambda r, d: beats(B("jean-end", "And Jean vanishes under the water", ["vanishes"], ml="വെള്ളത്തിനടിയിൽ അപ്രത്യക്ഷയാകുന്നു"), B("xavier-sad", "", [], at=r(W("j11", 0.6))), capAt=0.3, seed=159, grief=True), "smoke")

# ── ending ───────────────────────────────────────────────────────────────
shot("e1", "rwList", lambda r, d: dict(n=2, done=2, tickAt=0.8, en="That was X2: X-Men United", hl=["X2:"]), "flash")
shot("e2", "rwSeries", lambda r, d: dict(chrome=False, chip="FILM 2 OF 15 · DONE", en="Film 2 of our Doomsday Countdown series", hl=["Doomsday"], capAt=0.4), "smoke")
shot("e3", "rwNext", lambda r, d: dict(media="intro/list-03.jpg", title="CAPTAIN AMERICA", size=110, kind="FILM 03 · THE FIRST AVENGER", tag="NEXT ON THE LIST", pos="50% 25%", titleAt=0.5, en="See you in the next recap", hl=["next"]), "flash")
shot("e4", "rwEnd", lambda r, d: dict(chrome=False, next="SUBSCRIBE · THANK YOU", nextAt=0.9, en="Subscribe to the channel. Thank you!", hl=["Subscribe"], capAt=0.4), "flash")

# ── fit the shots to the take ────────────────────────────────────────────
S = [0.0] + [OFF + T(k) - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.5
out, chap = [], None
for i, (key, scene, fn, tr) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    props = fn(rel, d)
    base = key.split("@")[0]
    if base in CH:
        chap = CH[base]
    elif base[0] in "ie" and base[1:].isdigit():
        chap = None
    if chap:
        props.setdefault("chapterN", chap[0]); props.setdefault("chapter", chap[1]); props.setdefault("chapterTotal", 8)
    if scene == "rwChapter": props["total"] = 8
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

# ── music: Juggernaut (drum entry on the X2 title) → The Endurance from chapter 1 → Juggernaut finale at the end ──
v = lambda k: OFF + T(k)
TITLE = OFF + C["w:x2"]
JSTART = 32.4 - TITLE                     # Juggernaut's drum entry (32.4 s) lands on the X2 slam
cut1 = v("c1") - 0.4                       # into The Endurance at the first chapter
cut2 = v("e1") - 0.5                       # Juggernaut finale (from 190 s) under the ending
bgm = os.path.join(ROOT, "public/audio/bgm-dd-x2-2003-long.wav")
dips = [(v("w9"), v("f1") - 0.3, 0.55), (v("j9"), v("e1") - 0.6, 0.4)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
fc = (f"[0:a]atrim={JSTART:.3f}:{JSTART + cut1 + 1.5:.3f},asetpts=PTS-STARTPTS[a];"
      f"[1:a]atrim=0:{cut2 - cut1 + 1.5:.3f},asetpts=PTS-STARTPTS[b];"
      f"[2:a]atrim=188:{188 + total - cut2 + 1.5:.3f},asetpts=PTS-STARTPTS[c];"
      f"[a][b]acrossfade=d=1.5:c1=tri:c2=tri[ab];[ab][c]acrossfade=d=1.5:c1=tri:c2=tri,"
      f"volume='{expr}':eval=frame,afade=t=in:d=1.0,afade=t=out:st={total - 3:.2f}:d=3.2[o]")
J = os.path.join(ROOT, "music/doomsday/Juggernaut.mp3")
subprocess.run([FF, "-v", "error", "-y", "-i", J, "-i", os.path.join(ROOT, "music/doomsday/sb_monomyth_8_theendurance.mp3"), "-i", J,
                "-filter_complex", fc, "-map", "[o]", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-x2-2003-long", seriesTitle="DOOMSDAY COUNTDOWN", title="X2: X-Men United (2003) — Full Movie Recap (long)", theme="doomsday", format="landscape", platform="youtube",
             series=dict(name="doomsday", day=28, tag="EP 02 · X2 (2003) · FULL RECAP"), transitionSec=round(TR, 4), shots=out,
             audio=dict(bgm="audio/bgm-dd-x2-2003-long.wav", bgmVolume=0.38, duckDb=-14, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.42)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-x2-2003-long" + suf), "w"), ensure_ascii=False, indent=1)
print("shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "longest %.2f" % max(s["durationSec"] for s in out))
