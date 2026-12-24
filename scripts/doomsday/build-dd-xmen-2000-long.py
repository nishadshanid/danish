#!/usr/bin/env python3
"""Build the long YouTube video (1920×1080) for Doomsday episode 01: X-Men (2000) full recap.

  python3 -I scripts/doomsday/build-dd-xmen-2000-long.py

Same method as build-dd-xmen-2000.py: the cleaned take (public/audio/narration-dd-xmen-2000-long.wav) is laid in exactly
as recorded and the shots are fitted to it. Line starts (take seconds) are in scripts/doomsday/cuts-dd-xmen-2000-long.json,
each checked with Malayalam Whisper and placed in a quiet dip. Word times inside a line are estimated with W(key, fraction).
Writes src/data/stories/dd-xmen-2000-long.json and .timed.json.
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

C = json.load(open(os.path.join(ROOT, "scripts/doomsday/cuts-dd-xmen-2000-long.json")))
KEYS = list(C.keys())
WAV = "audio/narration-dd-xmen-2000-long.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 8 / 30

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])       # a word inside line k, as a fraction of the line
H = lambda n: f"xmen-2000/heads/{n}"
M = lambda n: f"xmen-2000-long/{n}"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=H(head) if head else None, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
DANISH = lambda at=0.2, x=50, h=1.5: dict(type="image", src="doomsday/danish-doom.png", at=at, x=x, h=h, w=0.593)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}

CH = {"c1": (1, "MAGNETO · THE BEGINNING"), "c2": (2, "WOLVERINE AND ROGUE"), "c3": (3, "PROFESSOR X AND THE X-MEN"), "c4": (4, "PROFESSOR X VS MAGNETO"),
      "c5": (5, "MAGNETO'S PLAN"), "c6": (6, "ROGUE GETS KIDNAPPED"), "c7": (7, "THE FINAL BATTLE")}
shots = []
def shot(key, scene, fn, transition=None):
    shots.append((key, scene, fn, transition))
def clip(name, en, hl=(), tone=None, **kw):
    b = dict(media=M(name), en=en, hl=list(hl))
    if tone: b["tone"] = tone
    for k in ("label", "pos", "sfx", "stamp", "stampAt", "ml"):
        if k in kw: b[k] = kw.pop(k)
    return dict(beats=[b], **kw)

# ── intro ────────────────────────────────────────────────────────────────
shot("i0", "rwSeries", lambda r, d: dict(chrome=False, chip="30 DAYS LEFT", en="So much to watch before Doomsday", hl=["Doomsday"], capAt=2.2))
shot("i1", "rwList", lambda r, d: dict(n=0, title="15", sub="MOVIES & SERIES", en="Marvel's official list", hl=["official"]), "smoke")
shot("i2", "rwStage", lambda r, d: dict(seed=70, tag="FIRST ON THE LIST", beats=[dict(en="X-Men · full movie recap", hl=["X-Men"])], capAt=1.0, stick=dict(actors=[],
    fx=[DANISH(0.2, 30, 1.45), TXT("X-MEN", r(W("i2", 0.3)), 70, 1.05, 200), TXT("FULL RECAP", r(W("i2", 0.55)), 70, 0.45, 80, "steel")],
    sfx=[dict(at=r(W("i2", 0.3)), src="slam", vol=0.4)])), "shutter")
shot("i3", "rwStage", lambda r, d: clip("team", "People with powers unlike humans", ["powers"], seed=71), "flash")
shot("i4a", "rwStage", lambda r, d: clip("cerebro", "Some can read minds", ["minds"], label="PROFESSOR X", seed=72))
shot("i4b", "rwStage", lambda r, d: clip("storm-power", "Some control the weather", ["weather"], label="STORM", seed=73))
shot("i4c", "rwStage", lambda r, d: clip("claws", "Some carry weapons in their bodies", ["weapons"], label="WOLVERINE", sfx="slam", seed=74))
shot("i5", "rwStage", lambda r, d: dict(seed=75, tag="THEY ARE CALLED", beats=[dict(en="Mutants", hl=["Mutants"])], capAt=0.4, stick=dict(
    actors=[A(n, None, [K(0.2 + i * 0.15, x=x, face=f, pose=p)], gear=g) for i, (n, x, f, p, g) in enumerate([("xavier", 8, 1, "sit", "chair"), ("storm", 20, 1, "armsUp", None), ("logan", 80, -1, "guard", "claws"), ("jean", 92, -1, "reach", None)])],
    fx=[TXT("MUTANTS", 0.6, 50, 0.85, 170)])), "shutter")
shot("i6", "rwStage", lambda r, d: dict(seed=76, beats=[dict(en="Humans fear and hate them", hl=["fear", "hate"], tone="alert")], capAt=0.6, stick=dict(
    actors=[A("rogue", None, [K(0.2, x=22, face=1, pose="stand"), K(1.6, pose="sad")])] +
           [A(None, None, [K(0.3 + i * 0.1, x=x, face=-1, pose="stand"), K(1.0 + i * 0.12, pose="guard"), K(2.0 + i * 0.1, x=x + 8, pose="walk", dur=1.2)], tone="steel") for i, x in enumerate([48, 60, 72, 84])],
    fx=[TXT("FEAR", r(W("i6", 0.55)), 66, 1.35, 110, "alert"), TXT("HATE", r(W("i6", 0.75)), 85, 1.35, 110, "alert")])), "smoke")
shot("i7", "rwStage", lambda r, d: clip("hearing", "Humans vs mutants", ["vs"], seed=77))
shot("i8", "rwFilm", lambda r, d: dict(title="X-MEN", media="intro/list-01.jpg", tag="2000", slamAt=0.4, en="This is the story of X-Men (2000)", hl=["X-Men"]), "flash")
shot("i9", "rwStage", lambda r, d: dict(seed=78, beats=[dict(en="Let's go to the film", hl=["film"])], capAt=0.3, stick=dict(actors=[], fx=[DANISH(0.1, 50, 1.45)])), "shutter")

# ── 1 Magneto: the beginning ─────────────────────────────────────────────
shot("c1", "rwChapter", lambda r, d: dict(n=1, title="MAGNETO · THE BEGINNING", media=M("camp"), en="It begins in 1944", hl=["1944"]), "flash")
shot("c1b", "rwStage", lambda r, d: clip("camp", "World War II · a prison camp", ["War"], year={"from": 2000, "to": 1944, "at": 0.4, "len": 1.4}, label="POLAND · 1944", seed=80), "smoke")
shot("c1c", "rwStage", lambda r, d: clip("erik", "Torn from his parents", ["parents"], seed=81, plate=dict(name="ERIK LEHNSHERR", alias="A YOUNG BOY", lines=["TORN FROM HIS PARENTS"], at=r(W("c1c", 0.2)))))
shot("c1d", "rwStage", lambda r, d: clip("gate", "His anger wakes a power", ["anger"], label="THE GATES BEND", seed=82, stick=dict(
    actors=[A(None, None, [K(0.3, x=72, face=-1, pose="reach"), K(0.6, x=96, pose="walk", dur=1.8)], tone="steel"),
            A("erik", "ERIK", [K(0.2, x=40, face=1, pose="reach2"), K(r(W("c1d", 0.7)), pose="armsOut")], scale=0.8)],
    fx=[dict(type="bars", x=58, n=5, at=r(W("c1d", 0.72)), dir=1), dict(type="wave", at=r(W("c1d", 0.72)), x=40, y=0.6, r=35, dur=1.0)],
    sfx=[dict(at=r(W("c1d", 0.72)), src="swell", vol=0.4)])))
shot("c1e", "rwStage", lambda r, d: clip("gate", "He can control metal", ["metal"], sfx="glitch", seed=83))
shot("c1f", "rwStage", lambda r, d: dict(seed=84, beats=[dict(en="Soldiers drag him away", hl=["Soldiers"], tone="alert")], capAt=0.4, stick=dict(
    actors=[A("erik", None, [K(0.1, x=55, face=1, pose="reach2", scale=0.8), K(0.9, pose="hit"), K(1.2, x=30, pose="dragged", dur=0.9)]),
            A(None, None, [K(0.1, x=38, face=1, pose="guard"), K(0.8, pose="punch"), K(1.2, x=14, face=-1, pose="pull", dur=0.9)], tone="steel")],
    fx=[dict(type="impact", at=0.9, x=52, y=0.7, tone="alert")], sfx=[dict(at=0.9, src="slam", vol=0.4)])))
shot("c1g", "rwStage", lambda r, d: dict(seed=85, tag="YEARS PASS", beats=[dict(en="The boy grows into a powerful mutant", hl=["mutant"])], capAt=0.5, stick=dict(
    actors=[A("erik", None, [K(0.15, x=50, face=1, pose="stand", scale=0.62), K(r(W("c1g", 0.45)), scale=1.0, head=H("magneto"), gear="cape", tone="alert", pose="hero")])],
    fx=[dict(type="wave", at=r(W("c1g", 0.45)) + 0.2, x=50, y=0.7, r=30, dur=0.9, tone="alert")], sfx=[dict(at=r(W("c1g", 0.45)), src="swell", vol=0.4)])), "shutter")
shot("c1h", "rwStage", lambda r, d: clip("magneto", "Now his name is Magneto", ["Magneto"], tone="alert", seed=86, plate=dict(name="MAGNETO", alias="MASTER OF MAGNETISM", tone="alert", at=r(W("c1h", 0.6)))))

# ── 2 Wolverine and Rogue ────────────────────────────────────────────────
shot("c2", "rwChapter", lambda r, d: dict(n=2, title="WOLVERINE AND ROGUE", media=M("cage"), en="Now the story moves to Canada", hl=["Canada"]), "flash")
shot("c2b", "rwStage", lambda r, d: clip("cage", "Logan, in a bar in Canada", ["Logan"], seed=90, plate=dict(name="LOGAN", alias="A CAGE FIGHTER", at=r(W("c2b", 0.4)))), "smoke")
shot("c2c", "rwStage", lambda r, d: clip("heal", "Any wound heals fast", ["heals"], seed=91))
shot("c2d", "rwStage", lambda r, d: clip("claws", "Three sharp metal claws", ["claws"], sfx="slam", seed=92, plate=dict(name="WOLVERINE", alias="LOGAN", lines=["HEALS FAST", "3 METAL CLAWS"], at=r(W("c2d", 0.72)))))
shot("c2e", "rwStage", lambda r, d: clip("rogue", "Marie, later called Rogue", ["Rogue"], seed=93, plate=dict(name="ROGUE", alias="MARIE", at=r(W("c2e", 0.55)))), "shutter")
shot("c2f", "rwStage", lambda r, d: clip("rogue-touch", "Her touch takes power and memories", ["touch"], label="ONE TOUCH", seed=94, stick=dict(
    actors=[A("rogue", "ROGUE", [K(0.3, x=30, face=1, pose="stand"), K(0.7, pose="reach"), K(2.6, pose="stand")]),
            A(None, None, [K(0.3, x=62, face=-1, pose="stand"), K(1.0, pose="hit", tone="alert")], tone="steel")],
    fx=[dict(type="drain", at=0.9, dur=2.0, **{"from": [60, 0.62], "to": [36, 0.62]}, tone="alert")], sfx=[dict(at=0.9, src="glitch", vol=0.3)])))
shot("c2g", "rwStage", lambda r, d: dict(seed=95, tag="THE PROBLEM", beats=[dict(en="Her touch can even kill", hl=["kill"], tone="alert")], capAt=1.0, stick=dict(
    actors=[A("rogue", None, [K(0.2, x=38, face=1, pose="stand"), K(r(W("c2g", 0.35)), pose="reach"), K(r(W("c2g", 0.85)), pose="sad")]),
            A(None, None, [K(0.2, x=58, face=-1, pose="stand"), K(r(W("c2g", 0.45)), pose="hit", tone="alert"), K(r(W("c2g", 0.62)), pose="fall", x=66, dur=0.45)], tone="steel")],
    fx=[TXT("DANGER", r(W("c2g", 0.62)), 80, 1.3, 110, "alert")], sfx=[dict(at=r(W("c2g", 0.62)), src="drop", vol=0.4)])))
shot("c2h", "rwStage", lambda r, d: clip("rogue-alone", "She lives away, even from her family", ["family"], ml="സ്വന്തം വീട്ടുകാരിൽ നിന്ന് പോലും അകന്ന്", seed=96), "smoke")
shot("c2i", "rwStage", lambda r, d: clip("logan-rogue", "She travels with Logan", ["Logan"], seed=97))
shot("c2j", "rwStage", lambda r, d: clip("crash", "They are attacked on the road", ["attacked"], tone="alert", seed=98), "shutter")
shot("c2k", "rwStage", lambda r, d: clip("sabretooth", "Sabretooth attacks Logan", ["Sabretooth"], tone="alert", seed=99, stick=dict(
    actors=[A("logan", "LOGAN", [K(0.3, x=30, face=1, pose="guard"), K(1.2, pose="hit", x=14, dur=0.4), K(1.8, pose="fall", x=10, dur=0.4)], gear="claws"),
            A("sabretooth", "SABRETOOTH", [K(0.3, x=70, face=-1, pose="stand", scale=1.12), K(0.8, x=40, pose="run", dur=0.4), K(1.15, pose="punch")], tone="alert")],
    fx=[dict(type="impact", at=1.2, x=30, y=0.75, tone="alert")], sfx=[dict(at=1.2, src="slam", vol=0.45)])))
shot("c2l", "rwStage", lambda r, d: clip("rescue", "The X-Men arrive", ["X-Men"], seed=100), "flash")
shot("c2m", "rwStage", lambda r, d: clip("rescue2", "Cyclops and Storm save them", ["save"], seed=101))
shot("c2n", "rwStage", lambda r, d: dict(seed=102, beats=[dict(en="Taken to Professor X's school", hl=["school"])], capAt=0.4, stick=dict(
    actors=[A(n, None, [K(0.2 + i * 0.12, x=-8 - i * 9, face=1, pose="walk"), K(0.3 + i * 0.12, x=74 - i * 12, pose="walk", dur=1.8)]) for i, n in enumerate(["cyclops", "storm", "logan", "rogue"])],
    fx=[dict(type="door", x=88, w=11, top=1.3)])), "smoke")

# ── 3 Professor X and the X-Men ──────────────────────────────────────────
shot("c3", "rwChapter", lambda r, d: dict(n=3, title="PROFESSOR X AND THE X-MEN", media=M("xavier-talk"), en="Meet Professor Charles Xavier", hl=["Xavier"]), "flash")
shot("c3b", "rwStage", lambda r, d: clip("school", "He runs a school for mutants", ["school"], seed=110, plate=dict(name="XAVIER'S SCHOOL", alias="FOR GIFTED YOUNGSTERS", at=0.8)), "smoke")
shot("c3c", "rwStage", lambda r, d: clip("students", "Every student has a power", ["power"], seed=111))
shot("c3d", "rwStage", lambda r, d: dict(seed=112, tag="HIS GOAL", beats=[dict(en="Humans and mutants, together", hl=["together"])], capAt=1.0, stick=dict(
    actors=[A("xavier", None, [K(0.2, x=18, face=1, pose="sitWave")], gear="chair"),
            A(None, None, [K(0.3, x=40, face=1, pose="walk"), K(0.3, x=52, pose="walk", dur=1.2), K(1.8, pose="reach")], tone="steel"),
            A("rogue", None, [K(0.3, x=84, face=-1, pose="walk"), K(0.3, x=66, pose="walk", dur=1.2), K(1.8, pose="reach")])],
    fx=[TXT("TOGETHER", 2.0, 59, 1.45, 100)], sfx=[dict(at=2.0, src="lock", vol=0.4)])), "shutter")
shot("c3e", "rwStage", lambda r, d: clip("team", "His team: the X-Men", ["X-Men"], seed=113))
shot("c3f", "rwRoster", lambda r, d: dict(seed=114, tag="THE X-MEN", beatTimes=[0.15, round(r(C["c3g"]) - 0.1, 2), round(r(C["c3h"]) - 0.1, 2)], cards=[
    dict(media=M("cyclops"), name="CYCLOPS", power="EYE BEAMS"), dict(media=M("storm-power"), name="STORM", power="RAIN · WIND · LIGHTNING"),
    dict(media=M("jean"), name="JEAN GREY", power="MOVES THINGS WITH HER MIND")]), "shutter")
shot("c3i", "rwStage", lambda r, d: clip("xray", "Logan remembers nothing of his past", ["nothing"], seed=115), "smoke")
shot("c3j", "rwStage", lambda r, d: dict(seed=116, beats=[dict(en="Who is he? Where is he from?", hl=["Who", "Where"])], capAt=0.3, stick=dict(
    actors=[A("logan", None, [K(0.1, x=50, face=1, pose="stand"), K(1.0, pose="shrug")], gear="claws")],
    fx=[TXT("WHO?", 0.2, 26, 1.05, 120), TXT("FROM WHERE?", r(W("c3j", 0.4)), 76, 1.15, 90)], sfx=[dict(at=0.2, src="tickA", vol=0.3), dict(at=r(W("c3j", 0.4)), src="tickB", vol=0.3)])))
shot("c3k", "rwStage", lambda r, d: clip("logan", "He wants to find his past", ["past"], pos="24% 35%", seed=117))
shot("c3l", "rwStage", lambda r, d: clip("chess", "Another problem: his old friend Magneto", ["Magneto"], seed=118, tone="alert"), "smoke")

# ── 4 Professor X vs Magneto ─────────────────────────────────────────────
VS = dict(left=dict(media=M("xavier"), name="PROFESSOR X", pos="72% 30%"), right=dict(media=M("magneto"), name="MAGNETO", pos="40% 30%"))
xv = lambda keys: A("xavier", "XAVIER", keys, gear="chair")
mg = lambda keys: A("magneto", "MAGNETO", keys, gear="cape", tone="alert")
shot("c4", "rwChapter", lambda r, d: dict(n=4, title="PROFESSOR X VS MAGNETO", media=M("chess"), en="Once, they were good friends", hl=["friends"]), "flash")
shot("c4b", "rwVersus", lambda r, d: dict(**VS, link="OLD FRIENDS", crackAt=r(W("c4b", 0.5)), en="But they think differently about humans", hl=["differently"]), "smoke")
shot("c4c", "rwVersus", lambda r, d: dict(**VS, link="OLD FRIENDS", crackAt=-1, focus=1, en="Professor X: live together", hl=["together"]))
shot("c4d", "rwVersus", lambda r, d: dict(**VS, link="OLD FRIENDS", crackAt=-1, focus=2, breakAt=0.7, en="Magneto says no", hl=["no"]))
shot("c4e", "rwStage", lambda r, d: clip("camp", "As a child, he lived through human cruelty", ["cruelty"], tone="alert", seed=120), "shutter")
shot("c4f", "rwStage", lambda r, d: dict(seed=121, tag="WHAT MAGNETO BELIEVES", beats=[dict(en="Humans will never accept mutants", hl=["never"], tone="alert")], capAt=0.6, stick=dict(
    actors=[mg([K(0.2, x=20, face=1, pose="guard")])] + [A(None, None, [K(0.3 + i * 0.1, x=96 + i * 10, face=-1, pose="walk"), K(0.4 + i * 0.1, x=50 + i * 13, pose="walk", dur=2.0), K(2.6, pose="punch")], tone="steel") for i in range(4)],
    fx=[TXT("ONE DAY THEY WILL DESTROY US", r(W("c4f", 0.6)), 55, 1.3, 60, "alert")])), "smoke")
shot("c4g", "rwStage", lambda r, d: dict(seed=122, beats=[dict(en="Mutants must become stronger", hl=["stronger"], tone="alert")], capAt=0.5, stick=dict(
    actors=[mg([K(0.15, x=30, face=1, pose="stand"), K(0.8, pose="reach")])],
    fx=[dict(type="globe", at=0.3, x=68, y=0.72, r=0.42, tone="alert"), dict(type="wave", at=1.3, x=68, y=0.72, r=26, dur=1.2, tone="alert"), dict(type="drain", at=0.9, dur=2.6, **{"from": [38, 0.62], "to": [60, 0.7]}, tone="alert")],
    sfx=[dict(at=1.3, src="swell", vol=0.35)])))
shot("c4h", "rwRoster", lambda r, d: dict(seed=123, tag="MAGNETO'S TEAM", tone="alert", beatTimes=[0.2, round(r(W("c4h", 0.2)), 2), round(r(W("c4h", 0.36)), 2)], cards=[
    dict(media=M("mystique"), name="MYSTIQUE", power="SHAPE-SHIFTER"), dict(media=M("sabretooth"), name="SABRETOOTH", power="BRUTE STRENGTH"), dict(media=M("toad"), name="TOAD", power="LEAPS · LONG TONGUE")],
    en="Magneto builds a plan", hl=["plan"], capAt=round(r(W("c4h", 0.7)), 2)), "shutter")

# ── 5 Magneto's plan ─────────────────────────────────────────────────────
shot("c5", "rwChapter", lambda r, d: dict(n=5, title="MAGNETO'S PLAN", tone="alert", media=M("hearing"), en="America argues about mutants", hl=["mutants"]), "flash")
shot("c5b", "rwStage", lambda r, d: clip("kelly", "He wants a law to track mutants", ["law"], seed=130, plate=dict(name="SENATOR KELLY", alias="ROBERT KELLY", lines=["MUTANT REGISTRATION"], at=r(W("c5b", 0.55)))), "smoke")
shot("c5c", "rwStage", lambda r, d: dict(seed=131, beats=[dict(en="Magneto grows angrier", hl=["angrier"], tone="alert")], capAt=0.4, stick=dict(
    actors=[mg([K(0.1, x=50, face=1, pose="stand"), K(0.6, pose="guard"), K(1.2, pose="armsUp")])],
    fx=[dict(type="wave", at=1.2, x=50, y=0.8, r=40, dur=0.8, tone="alert"), dict(type="impact", at=1.25, x=50, y=1.1, tone="alert")], sfx=[dict(at=1.2, src="boom", vol=0.35)])))
shot("c5d", "rwStage", lambda r, d: clip("kelly-machine", "Magneto takes Kelly and changes his body", ["changes"], tone="alert", seed=132, stick=dict(
    actors=[A("kelly", "KELLY", [K(0.3, x=62, face=-1, pose="stand"), K(1.3, pose="armsOut", tone="alert")]), mg([K(0.3, x=18, face=1, pose="stand"), K(1.0, pose="reach")])],
    fx=[dict(type="machine", at=0.6, x=62, y=0.62, r=0.72, tone="alert"), dict(type="drain", at=1.2, dur=3.0, **{"from": [26, 0.62], "to": [56, 0.62]}, tone="alert")])), "shutter")
shot("c5e", "rwStage", lambda r, d: clip("kelly-cell", "Kelly gets mutant powers", ["powers"], seed=133))
shot("c5f", "rwStage", lambda r, d: clip("kelly-dies", "His body can't take it. He dies", ["dies"], tone="alert", seed=134))
shot("c5g", "rwStage", lambda r, d: clip("xavier-learns", "Professor X learns the next plan", ["plan"], seed=135), "smoke")
shot("c5h", "rwStage", lambda r, d: clip("summit", "Turn world leaders into mutants", ["leaders"], tone="alert", seed=136, stick=dict(h=210,
    actors=[A(None, None, [K(0.3 + i * 0.08, x=x, face=1 if i % 2 == 0 else -1, pose="stand"), K(r(W("c5h", 0.6)) + abs(i - 2) * 0.1, pose="hit", tone="alert"), K(r(W("c5h", 0.6)) + 0.7, pose="armsUp")], tone="steel") for i, x in enumerate([14, 32, 50, 68, 86])],
    fx=[dict(type="wave", at=r(W("c5h", 0.6)), x=50, y=1.6, r=62, dur=1.1, tone="alert")])))
shot("c5i", "rwStage", lambda r, d: clip("machine", "A special machine", ["machine"], label="MAGNETO'S MACHINE", tone="alert", seed=137))
shot("c5j", "rwStage", lambda r, d: clip("machine-on", "It changes human bodies", ["bodies"], tone="alert", seed=138))
shot("c5k", "rwStage", lambda r, d: dict(seed=139, beats=[dict(en="It needs a lot of power", hl=["power"], tone="alert")], capAt=0.3, stick=dict(
    actors=[mg([K(0.1, x=22, face=1, pose="point")])],
    fx=[dict(type="machine", at=0.1, x=62, y=0.62, r=0.6, tone="alert"), TXT("POWER: LOW", 0.5, 62, 0.62, 70, "alert")], sfx=[dict(at=0.5, src="glitch", vol=0.3)])))
shot("c5l", "rwStage", lambda r, d: clip("rogue", "So Magneto targets Rogue", ["Rogue"], tone="alert", reticle=True, seed=140))
shot("c5m", "rwStage", lambda r, d: clip("rogue-machine", "Rogue's power will run his machine", ["Rogue's"], tone="alert", pos="78% 40%", seed=141, stick=dict(
    actors=[A("rogue", None, [K(0.3, x=62, face=-1, pose="stand"), K(1.0, pose="armsOut", tone="alert")]), mg([K(0.3, x=16, face=1, pose="stand"), K(1.2, pose="reach")])],
    fx=[dict(type="machine", at=0.7, x=62, y=0.62, r=0.72, tone="alert"), dict(type="drain", at=1.6, dur=3.5, **{"from": [52, 0.62], "to": [62, 1.15]}, tone="alert")], sfx=[dict(at=0.9, src="shutter", vol=0.35)])))

# ── 6 Rogue gets kidnapped ───────────────────────────────────────────────
shot("c6", "rwChapter", lambda r, d: dict(n=6, title="ROGUE GETS KIDNAPPED", media=M("train"), en="Rogue leaves the school", hl=["leaves"]), "flash")
shot("c6b", "rwStage", lambda r, d: clip("rogue-taken", "Magneto's men take her", ["take"], tone="alert", seed=150, stick=dict(
    actors=[A("rogue", None, [K(0.2, x=30, face=1, pose="stand"), K(0.7, pose="hit"), K(1.0, x=92, pose="dragged", dur=1.5)]),
            mg([K(0.2, x=55, face=-1, pose="reach"), K(1.0, x=120, face=1, pose="pull", dur=1.5)])],
    fx=[dict(type="impact", at=0.7, x=40, y=0.7, tone="alert")], sfx=[dict(at=0.7, src="whooshA", vol=0.3)])), "smoke")
shot("c6c", "rwStage", lambda r, d: clip("claws", "Logan decides to save her", ["save"], sfx="slam", seed=151))
shot("c6d", "rwStage", lambda r, d: clip("jet", "The X-Men go after Magneto", ["X-Men"], seed=152, stick=dict(
    actors=[A(n, None, [K(0.2 + i * 0.15, x=-8, face=1, pose="run"), K(0.2 + i * 0.15, x=78 - i * 16, pose="run", dur=0.8), K(1.5, pose="hero")], gear="claws" if n == "logan" else None) for i, n in enumerate(["logan", "cyclops", "storm", "jean"])])))
shot("c6e", "rwStage", lambda r, d: clip("mystique-shift", "Mystique takes many forms to trick them", ["Mystique"], tone="alert", seed=153), "shutter")
shot("c6f", "rwStage", lambda r, d: clip("logan-mystique", "Logan sees who she really is", ["really"], seed=154, stick=dict(
    actors=[A("logan", "LOGAN", [K(0.2, x=30, face=1, pose="guard"), K(1.0, x=46, pose="run", dur=0.4), K(1.4, pose="punch")], gear="claws"),
            A("mystique", "MYSTIQUE", [K(0.2, x=68, face=-1, head=H("logan"), pose="stand"), K(1.45, pose="hit", head=H("mystique"), tone="alert"), K(1.9, x=80, pose="fall", dur=0.4)])],
    fx=[dict(type="impact", at=1.45, x=58, y=0.75, tone="alert")], sfx=[dict(at=1.45, src="slam", vol=0.4)])))
shot("c6g", "rwStage", lambda r, d: clip("liberty", "They reach Magneto", ["Magneto"], seed=155), "smoke")

# ── 7 The final battle ───────────────────────────────────────────────────
shot("c7", "rwChapter", lambda r, d: dict(n=7, title="THE FINAL BATTLE", tone="alert", media=M("statue"), en="The most important part", hl=["important"]), "flash")
shot("c7b", "rwStage", lambda r, d: clip("liberty", "Magneto's stage: the Statue of Liberty", ["Statue"], seed=160, plate=dict(name="STATUE OF LIBERTY", alias="NEW YORK", at=r(W("c7b", 0.55)))), "smoke")
shot("c7c", "rwStage", lambda r, d: clip("rogue-machine", "Rogue will run the machine", ["machine"], tone="alert", reticle=True, pos="78% 40%", seed=161))
shot("c7d", "rwStage", lambda r, d: dict(seed=162, beats=[dict(media=M("summit"), at=0.1, en="World leaders meet at Ellis Island", hl=["Ellis"], label="ELLIS ISLAND SUMMIT"),
    dict(media=M("machine-on"), at=r(W("c7d", 0.6)), en="Magneto wants to turn them into mutants", hl=["mutants"], tone="alert")]))
shot("c7e", "rwStage", lambda r, d: dict(seed=163, tag="X-MEN VS MAGNETO'S TEAM", beats=[dict(en="The X-Men arrive. The fight begins", hl=["fight"])], capAt=0.5, stick=dict(
    actors=[A(n, None, [K(0.1 + i * 0.1, x=6 + i * 11, face=1, pose="guard" if n == "logan" else "hero")], gear="claws" if n == "logan" else None) for i, n in enumerate(["logan", "cyclops", "storm", "jean"])] +
           [A(n, None, [K(0.5 + i * 0.1, x=94 - i * 11, face=-1, pose="guard" if i else "stand")], tone="alert", gear="cape" if n == "magneto" else None) for i, n in enumerate(["magneto", "sabretooth", "mystique", "toad"])],
    fx=[dict(type="crack", x=50, at=1.2), TXT("VS", 1.2, 50, 1.4, 140, "steel")], sfx=[dict(at=1.2, src="slam", vol=0.45)])), "shutter")
shot("c7f", "rwStage", lambda r, d: clip("sabretooth", "Logan takes on Magneto's men", ["Logan"], seed=164, stick=dict(
    actors=[A("logan", "LOGAN", [K(0.2, x=26, face=1, pose="guard"), K(0.6, x=46, pose="run", dur=0.4), K(1.0, pose="punch")], gear="claws"),
            A("sabretooth", "SABRETOOTH", [K(0.2, x=70, face=-1, pose="guard", scale=1.12), K(1.05, pose="hit", tone="alert"), K(1.6, x=82, pose="fall", dur=0.4)], tone="alert")],
    fx=[dict(type="impact", at=1.05, x=58, y=0.75)], sfx=[dict(at=1.05, src="slam", vol=0.4)])))
shot("c7g", "rwStage", lambda r, d: clip("cyclops-shot", "Cyclops uses his eye beams", ["eye"], seed=165))
shot("c7h", "rwStage", lambda r, d: clip("storm-power", "Storm turns the weather on them", ["weather"], seed=166))
shot("c7i", "rwStage", lambda r, d: clip("jean-help", "Jean Grey helps the others", ["helps"], seed=167))
shot("c7j", "rwStage", lambda r, d: clip("machine-on", "The machine starts", ["starts"], tone="alert", seed=168), "flash")
shot("c7k", "rwStage", lambda r, d: clip("rogue-pain", "It is hurting Rogue", ["Rogue"], tone="alert", seed=169))
shot("c7l", "rwStage", lambda r, d: clip("logan-climb", "Logan risks his life to save her", ["life"], seed=170, stick=dict(
    actors=[A("logan", "LOGAN", [K(0.2, x=10, face=1, pose="run"), K(0.2, x=48, pose="run", dur=0.9), K(1.2, pose="punch"), K(2.2, pose="reach")], gear="claws"),
            A("rogue", "ROGUE", [K(0.2, x=72, face=-1, pose="armsOut", tone="alert")])],
    fx=[dict(type="machine", at=0.1, x=72, y=0.62, r=0.7, tone="alert"), dict(type="impact", at=1.25, x=62, y=0.8)], sfx=[dict(at=1.25, src="slam", vol=0.4)])))
shot("c7m", "rwStage", lambda r, d: clip("save-rogue", "He saves Rogue", ["saves"], seed=171), "smoke")
shot("c7n", "rwStage", lambda r, d: clip("statue", "Magneto's plan fails", ["fails"], stamp="FAILED", stampAt=round(r(W("c7n", 0.75)) - 0.1, 2), seed=172))
shot("c7o", "rwStage", lambda r, d: clip("team", "The X-Men save the world", ["save"], seed=173), "shutter")

# ── outro ────────────────────────────────────────────────────────────────
shot("o1", "rwList", lambda r, d: dict(n=1, done=1, tickAt=0.6, en="That was the first X-Men film", hl=["first"]), "flash")
heads = ["logan", "xavier", "magneto", "rogue", "storm", "cyclops", "jean"]
shot("o2", "rwStage", lambda r, d: dict(seed=180, beats=[dict(en="Every character has more stories", hl=["stories"])], capAt=1.2, stick=dict(h=300,
    actors=[A(n, None, [K(0.2 + i * 0.22, x=8 + i * 14, face=1 if i < 4 else -1, pose="hero" if i % 2 == 0 else "stand")], tone="alert" if n == "magneto" else None, gear="chair" if n == "xavier" else ("cape" if n == "magneto" else None)) for i, n in enumerate(heads)],
    sfx=[dict(at=0.2 + i * 0.22, src=["tickA", "tickB", "tickC", "click"][i % 4], vol=0.25) for i in range(len(heads))])), "smoke")
shot("o3", "rwNext", lambda r, d: dict(media=M("claws"), title="WOLVERINE", kind="COMPLETE CHARACTER JOURNEY", titleAt=r(W("o3", 0.65)), en="The most important one", hl=["important"], capAt=0.4), "flash")
shot("o4", "rwStage", lambda r, d: dict(seed=181, beats=[dict(en="Who is he? What was he? Where is he now?", hl=["Who", "What", "Where"]), dict(at=r(C["o5"]), en="In the next video", hl=["next"])], capAt=0.3, stick=dict(
    actors=[A("logan", None, [K(0.1, x=50, face=1, pose="hero")], gear="claws")],
    fx=[TXT("WHO?", 0.2, 22, 1.05, 120), TXT("WHAT WAS HE?", r(W("o4", 0.33)), 78, 1.25, 84), TXT("WHERE NOW?", r(W("o4", 0.62)), 78, 0.6, 90, "alert")],
    sfx=[dict(at=0.2, src="tickA", vol=0.3), dict(at=r(W("o4", 0.33)), src="tickB", vol=0.3), dict(at=r(W("o4", 0.62)), src="tickC", vol=0.3)])), "shutter")
shot("o6", "rwEnd", lambda r, d: dict(chrome=False, next="NEXT: WOLVERINE", nextAt=1.6, en="See you in the next video!", hl=["next"], capAt=r(C["o7"])), "flash")

# ── fit the shots to the take ────────────────────────────────────────────
S = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.2
out = []
chap = None
for i, (key, scene, fn, tr) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    props = fn(rel, d)
    if key[:2] in CH and key[0] == "c":
        chap = CH[key[:2]]
    elif key[0] == "o":
        chap = None
    if chap:
        props.setdefault("chapterN", chap[0]); props.setdefault("chapter", chap[1])
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)
pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-xmen-2000-long", seriesTitle="DOOMSDAY COUNTDOWN", title="X-Men (2000) — Full Movie Recap (long)", theme="doomsday", format="landscape", platform="youtube",
             series=dict(name="doomsday", day=30, tag="EP 01 · X-MEN (2000) · FULL RECAP"), transitionSec=round(TR, 4), shots=out,
             audio=dict(bgm="audio/bgm-dd-xmen-2000-long.wav", bgmVolume=0.36, duckDb=-14, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.42)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-xmen-2000-long" + suf), "w"), ensure_ascii=False, indent=1)
print("shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
