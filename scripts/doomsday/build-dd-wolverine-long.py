#!/usr/bin/env python3
"""Build the long YouTube video (1920x1080): Character Journey 01 — Wolverine.

  python3 -I scripts/doomsday/build-dd-wolverine-long.py

Voice: public/audio/narration-dd-wolverine-long.wav laid in exactly as recorded; shots fitted to the line starts in
scripts/doomsday/cuts-dd-wolverine-long.json (each checked with Malayalam Whisper, in quiet dips). W(key, f) estimates a
word inside a line. Music: "The Encounter" until "the story doesn't end there", then "Balefire" (both Scott Buckley,
CC BY 4.0), dipped under the losses. Writes src/data/stories/dd-wolverine-long(.timed).json.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

C = json.load(open(os.path.join(ROOT, "scripts/doomsday/cuts-dd-wolverine-long.json")))
KEYS = list(C.keys())
WAV = "audio/narration-dd-wolverine-long.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 8 / 30
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
M = lambda n: f"wolverine-long/{n}"
MX = lambda n: f"xmen-2000-long/{n}"
H = lambda n: f"wolverine/heads/{n}"
HX = lambda n: f"xmen-2000/heads/{n}"
LOGAN, OLD, YEL, JAMES, LAURA, DP, DOOM, SPIDEY = HX("logan"), H("oldlogan"), H("yellow"), H("james"), H("laura"), H("deadpool"), H("doom"), H("spiderman")
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
DANISH = lambda at=0.2, x=50, h=1.45: dict(type="image", src="doomsday/danish-doom.png", at=at, x=x, h=h, w=0.593)
CH = {"d": (1, "THE ORIGIN"), "e": (2, "THE X-MEN FAMILY"), "f": (3, "THE LONELY WARRIOR"), "g": (4, "CHANGING THE FUTURE"), "h": (5, "THE LAST CHAPTER"), "i": (6, "A DIFFERENT WOLVERINE"), "j": (7, "WHAT'S NEXT?")}
FILMS = ["X-MEN ORIGINS · 2009", "X-MEN · 2000", "X2 · 2003", "THE LAST STAND · 2006", "THE WOLVERINE · 2013", "DAYS OF FUTURE PAST · 2014", "LOGAN · 2017", "DEADPOOL & WOLVERINE · 2024"]

shots = []
def shot(key, scene, fn, transition=None, film=None):
    shots.append((key, scene, fn, transition, film))
def B(media, en="", hl=(), at=None, **kw):
    b = dict(media=media, en=en, hl=list(hl))
    if at is not None: b["at"] = round(at, 2)
    b.update(kw); return b
def clips(r, key, items, **kw):
    """items: [(media, en, hl, extra)] spread over the line at fractions 0, 1/n, 2/n …"""
    beats = []
    for i, it in enumerate(items):
        media, en, hl = it[0], it[1] if len(it) > 1 else "", it[2] if len(it) > 2 else ()
        extra = it[3] if len(it) > 3 else {}
        beats.append(B(media, en, hl, at=0.1 if i == 0 else r(W(key, i / len(items))), **extra))
    return dict(beats=beats, **kw)
def solo(en, hl=(), tag=None, capAt=0.4, seed=None, **stick):
    d = dict(beats=[dict(en=en, hl=list(hl))], capAt=capAt, stick=stick)
    if tag: d["tag"] = tag
    if seed: d["seed"] = seed
    return d

# ── intro ────────────────────────────────────────────────────────────────
shot("a1", "rwSeries", lambda r, d: dict(chrome=False, chip="WOLVERINE IN DOOMSDAY?", en="Not confirmed yet", hl=["confirmed"], capAt=2.3))
shot("a2", "rwStage", lambda r, d: solo("What do you think? Will he be there?", ["think?"], seed=200,
    actors=[A(YEL, None, [K(0.2, x=62, face=-1, pose="hero")], gear="claws")],
    fx=[DANISH(0.1, 26, 1.4), TXT("?", 0.6, 78, 1.3, 170), TXT("COMMENT: YES / NO", 1.0, 62, 1.62, 60)], sfx=[dict(at=0.6, src="click", vol=0.35)]), "shutter")
shot("a3", "rwStage", lambda r, d: clips(r, "a3", [(M("yellow-mask"), "If he is… that would be epic!", ["epic!"]), (M("dpw-fight"),)], seed=201), "flash")
shot("a4", "rwStage", lambda r, d: solo("But have you ever wondered…", ["wondered…"], seed=202, actors=[], fx=[DANISH(0.1, 50, 1.5)]), "smoke")
shot("a5", "rwStage", lambda r, d: clips(r, "a5", [(MX("claws"), "Even non-fans know him", ["know"]), (M("train"),), (M("forest"),)], seed=203), "flash")
shot("a6", "rwStage", lambda r, d: clips(r, "a6", [(MX("team"), "The OG X-Man", ["OG"]), (M("hero.jpg"), "Who was Wolverine? Let's see", ["Wolverine?"])], seed=204))
# the hook
shot("b1", "rwStage", lambda r, d: clips(r, "b1", [(M("war-civil"), "He lived for so many years", ["years"])], year={"from": 1845, "to": 1918, "at": 0.2, "len": 1.0}, seed=205), "flash")
shot("b2", "rwStage", lambda r, d: clips(r, "b2", [(M("war-ww2"), "Won so many wars", ["wars"]), (M("war-vietnam"),)], seed=206))
shot("b3", "rwStage", lambda r, d: clips(r, "b3", [(M("jean-death"), "Lost so many people", ["Lost"]), (M("death"),)], grief=True, seed=207))
shot("b4", "rwStage", lambda r, d: clips(r, "b4", [(MX("claws"), "Yet he never stopped fighting", ["never"], {"sfx": "slashA"})], seed=208), "flash")
shot("b5", "rwFilm", lambda r, d: dict(title="WOLVERINE", media="wolverine-long/hero.jpg", tag="MARVEL'S MOST DANGEROUS MUTANT", slamAt=max(0.3, r(W("b5", 0.75)) - 0.15), size=230), "flash")
shot("c1", "rwJourney", lambda r, d: dict(chrome=False, danish=True, chip="EPISODE 01 · WOLVERINE", capAt=99), "flash")
TILES = [(M("war-civil"), "ORIGINS", "2009"), (MX("claws"), "X-MEN", "2000"), (M("mansion1"), "X2", "2003"), (M("phoenix"), "THE LAST STAND", "2006"),
         (M("train"), "THE WOLVERINE", "2013"), (M("sentinels"), "DAYS OF FUTURE PAST", "2014"), (M("forest"), "LOGAN", "2017"), (M("yellow-mask"), "DEADPOOL & WOLVERINE", "2024")]
shot("c2", "rwWall", lambda r, d: dict(tag="THE JOURNEY · 8 FILMS", tiles=[dict(media=a, title=b, year=c) for a, b, c in TILES], en="From James Howlett to Deadpool", hl=["Deadpool"], capAt=0.5, seed=209), "shutter")

# ── 1 THE ORIGIN ─────────────────────────────────────────────────────────
shot("d1", "rwChapter", lambda r, d: dict(n=1, title="THE ORIGIN", sub="X-MEN ORIGINS: WOLVERINE · 2009", media=M("war-civil"), en="Canada, the 1800s", hl=["1800s"]), "flash", 0)
shot("d2", "rwStage", lambda r, d: clips(r, "d2", [(M("james"), "A boy named James Howlett", ["James"])], plate=dict(name="JAMES HOWLETT", alias="CANADA · 1845", at=0.4), seed=210), "smoke", 0)
shot("d3", "rwStage", lambda r, d: dict(clips(r, "d3", [(M("james"), "He loses his father", ["father"], {"label": "LOSS 1 · FATHER"}),
    (M("james-claws"), "Bone claws come out of his hands", ["claws"], {"ml": "അച്ഛനെ നഷ്ടപ്പെട്ട നിമിഷം"})], grief=True, seed=211), stick=dict(
    actors=[A(JAMES, "JAMES", [K(0.2, x=50, face=1, pose="sad", scale=0.75), K(r(W("d3", 0.55)), pose="kneel"), K(r(W("d3", 0.62)), pose="armsOut", gear="claws")])],
    fx=[dict(type="wave", at=r(W("d3", 0.62)), x=50, y=0.5, r=40, dur=1.0)], sfx=[dict(at=r(W("d3", 0.62)), src="slashB", vol=0.4)])), film=0)
shot("d4", "rwStage", lambda r, d: solo("And his wounds heal themselves", ["heal"], tag="HEALING FACTOR", seed=212,
    actors=[A(JAMES, None, [K(0.2, x=50, face=1, pose="stand", scale=0.8), K(0.8, pose="hit"), K(1.5, pose="stand")])],
    fx=[dict(type="impact", at=0.8, x=50, y=0.8, tone="alert"), dict(type="wave", at=1.5, x=50, y=0.6, r=30, dur=1.0), TXT("HEALED", 1.6, 74, 1.1, 90)],
    sfx=[dict(at=0.8, src="hitA", vol=0.4), dict(at=1.5, src="shimmer", vol=0.35)]), film=0)
shot("d5", "rwStage", lambda r, d: clips(r, "d5", [(M("brothers"), "War after war with his brother", ["brother"])], plate=dict(name="VICTOR CREED", alias="HIS BROTHER", at=r(W("d5", 0.2))), seed=213), film=0)
shot("d6", "rwStage", lambda r, d: clips(r, "d6", [(M("war-civil"), "The Civil War", ["Civil"], {"label": "1861 · CIVIL WAR"}), (M("war-ww1"), "World War I", ["War"], {"label": "1917 · WORLD WAR I"}),
    (M("war-ww2"), "World War II", ["War"], {"label": "1944 · WORLD WAR II"}), (M("war-vietnam"), "Vietnam", ["Vietnam"], {"label": "1973 · VIETNAM"})], seed=214), "flash", 0)
shot("d7", "rwStage", lambda r, d: clips(r, "d7", [(M("victor-fight"), "But the brothers drift apart", ["apart"])], seed=215, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.3, x=32, face=1, pose="stand"), K(1.6, pose="guard")], gear="claws"), A(None, "VICTOR", [K(0.4, x=68, face=-1, pose="stand"), K(1.4, face=1, pose="walk"), K(1.4, x=86, dur=1.0), K(2.6, face=-1, pose="guard")], tone="alert", gear="claws")],
    fx=[dict(type="crack", x=52, at=1.5)])), film=0)
shot("d8", "rwStage", lambda r, d: clips(r, "d8", [(M("stryker-offer"), "William Stryker picks him for Weapon X", ["Weapon"])], plate=dict(name="WILLIAM STRYKER", alias="WEAPON X", tone="alert", at=r(W("d8", 0.3))), seed=216), "shutter", 0)
shot("d9", "rwStage", lambda r, d: clips(r, "d9", [(M("tank"), "Adamantium, in his bones", ["Adamantium"], {"label": "WEAPON X"}), (M("adamantium"), "", (), {"sfx": "boom"})], seed=217), "flash", 0)
shot("d10", "rwStage", lambda r, d: solo("Now he's even more dangerous", ["dangerous"], tag="ADAMANTIUM CLAWS", seed=218,
    actors=[A(LOGAN, None, [K(0.15, x=50, face=1, pose="kneel"), K(0.7, pose="hero")], gear="claws")],
    fx=[dict(type="wave", at=0.7, x=50, y=0.6, r=42, dur=0.9), TXT("SNIKT!", 0.8, 76, 1.2, 110, "steel")], sfx=[dict(at=0.7, src="slashA", vol=0.45), dict(at=0.82, src="slashB", vol=0.35)]), film=0)
shot("d11", "rwStage", lambda r, d: clips(r, "d11", [(M("roar"), "He learns Stryker's real plan and escapes", ["escapes"])], seed=219, stick=dict(
    actors=[A(LOGAN, None, [K(0.3, x=30, face=1, pose="kneel"), K(1.2, pose="run"), K(1.2, x=104, pose="run", dur=1.4)], gear="claws"), A(None, "STRYKER", [K(0.3, x=78, face=-1, pose="point"), K(1.6, pose="hit")], tone="alert")],
    fx=[dict(type="impact", at=1.6, x=74, y=0.8)], sfx=[dict(at=1.6, src="hitB", vol=0.4)])), film=0)
shot("d12", "rwStage", lambda r, d: clips(r, "d12", [(M("kayla"), "He tries to start a new life", ["new"]), (M("memory"), "But he can't escape his past", ["past"])], seed=220), "smoke", 0)

# ── 2 THE X-MEN FAMILY ───────────────────────────────────────────────────
shot("e1", "rwChapter", lambda r, d: dict(n=2, title="THE X-MEN FAMILY", sub="X-MEN · X2 · THE LAST STAND", media=MX("cage"), en="Then: X-Men (2000)", hl=["X-Men"]), "flash", 1)
shot("e2", "rwStage", lambda r, d: clips(r, "e2", [(MX("cage"), "Lost, with no memory", ["memory"], {"label": "X-MEN · 2000"}), (MX("logan-rogue"), "He meets Rogue", ["Rogue"])], seed=221), "smoke", 1)
shot("e3", "rwStage", lambda r, d: clips(r, "e3", [(MX("rescue2"), "Protecting her, he meets the X-Men", ["X-Men"]), (MX("school"),)], seed=222), film=1)
shot("e4", "rwRoster", lambda r, d: dict(seed=223, tag="THE X-MEN", beatTimes=[0.15, round(r(W("e4", 0.25)), 2), round(r(W("e4", 0.45)), 2)], cards=[
    dict(media=MX("jean"), name="JEAN GREY", power="TELEKINESIS"), dict(media=MX("cyclops"), name="CYCLOPS", power="OPTIC BLASTS"), dict(media=MX("storm"), name="STORM", power="WEATHER")]), "shutter", 1)
shot("e5", "rwStage", lambda r, d: solo("A loner becomes part of the team", ["team"], seed=224,
    actors=[A(LOGAN, None, [K(0.1, x=6, face=1, pose="stand"), K(0.8, x=36, pose="walk", dur=1.6), K(2.5, pose="stand")], gear="claws")] +
           [A(HX(n), None, [K(0.3 + i * 0.15, x=x, face=-1, pose="sitWave" if n == "xavier" else "stand")], gear="chair" if n == "xavier" else None, scale=0.8) for i, (n, x) in enumerate([("xavier", 56), ("storm", 68), ("cyclops", 80), ("jean", 92)])],
    fx=[TXT("ALONE", 0.2, 10, 1.55, 70, "steel", until=1.3), TXT("FAMILY", 2.5, 70, 1.55, 100)], sfx=[dict(at=2.5, src="shimmer", vol=0.35)]), film=1)
shot("e6", "rwStage", lambda r, d: clips(r, "e6", [(M("mansion1"), "X2: Stryker attacks again", ["Stryker"], {"label": "X2 · 2003"}), (M("deathstrike"),)], seed=225), "flash", 2)
shot("e7", "rwStage", lambda r, d: dict(clips(r, "e7", [(M("mansion1"), "Soldiers storm the X-Mansion", ["X-Mansion"]), (M("mansion2"), "Logan takes them on alone", ["alone"])], seed=226), stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=50, face=1, pose="guard"), K(1.1, pose="punch"), K(1.9, face=-1, pose="punch"), K(2.8, face=1, pose="hero")], gear="claws")] +
           [A(None, None, [K(0.3 + i * 0.1, x=x, face=-1 if x > 50 else 1, pose="guard"), K(t0, pose="hit"), K(t0 + 0.4, pose="fall", x=x + (8 if x > 50 else -8), dur=0.4)], tone="steel", scale=0.85) for i, (x, t0) in enumerate([(78, 1.15), (22, 1.95), (88, 3.4)])],
    fx=[dict(type="impact", at=1.15, x=70, y=0.75), dict(type="impact", at=1.95, x=30, y=0.75)], sfx=[dict(at=1.15, src="slashA", vol=0.4), dict(at=1.95, src="hitA", vol=0.4), dict(at=3.4, src="slashB", vol=0.35)])), film=2)
shot("e8", "rwStage", lambda r, d: clips(r, "e8", [(M("mansion2"), "One of his best action moments", ["best"])], tag="FAN FAVOURITE", seed=227), film=2)
shot("e9", "rwStage", lambda r, d: clips(r, "e9", [(M("phoenix"), "The Last Stand: the Phoenix breaks loose", ["Phoenix"], {"label": "THE LAST STAND · 2006", "tone": "alert"})], seed=228), "shutter", 3)
shot("e10", "rwStage", lambda r, d: clips(r, "e10", [(M("jean-death"), "To save the world, he must kill Jean", ["Jean"], {"label": "LOSS 2 · JEAN", "ml": "സ്വന്തം കൈകൊണ്ട്", "sfx": "boom"})], grief=True, seed=229), "smoke", 3)
shot("e11", "rwStage", lambda r, d: clips(r, "e11", [(M("logan-grief"), "One of the deepest wounds of his life", ["deepest"])], grief=True, seed=230), film=3)

# ── 3 THE LONELY WARRIOR ─────────────────────────────────────────────────
shot("f1", "rwChapter", lambda r, d: dict(n=3, title="THE LONELY WARRIOR", sub="THE WOLVERINE · 2013", media=M("funeral"), en="After Jean, he lives cut off from everyone", hl=["cut off"]), "flash", 4)
shot("f2", "rwStage", lambda r, d: solo("The Wolverine (2013) begins", ["Wolverine"], seed=231,
    actors=[A(LOGAN, None, [K(0.1, x=10, face=1, pose="walk"), K(0.1, x=60, pose="walk", dur=2.0), K(2.2, pose="sad")])], fx=[TXT("ALONE", 0.5, 76, 1.4, 100, "steel")]), film=4)
shot("f3", "rwStage", lambda r, d: clips(r, "f3", [(M("yashida"), "In Japan, an old friend asks for him", ["Japan"], {"label": "THE WOLVERINE · 2013"})], plate=dict(name="YASHIDA", alias="AN OLD FRIEND", at=r(W("f3", 0.45))), seed=232), "smoke", 4)
shot("f4", "rwStage", lambda r, d: clips(r, "f4", [(M("funeral"), "Pulled into another big fight", ["fight"])], seed=233), film=4)
shot("f5", "rwStage", lambda r, d: dict(clips(r, "f5", [(M("train"), "The famous bullet-train fight", ["bullet-train"]), (M("train2"),)], seed=234), stick=dict(
    actors=[A(LOGAN, None, [K(0.2, x=30, face=1, pose="guard"), K(1.2, pose="punch"), K(2.2, pose="kneel")], gear="claws"), A(None, None, [K(0.3, x=70, face=-1, pose="guard"), K(1.25, pose="hit"), K(1.6, x=96, pose="fall", dur=0.5)], tone="steel")],
    fx=[dict(type="impact", at=1.25, x=60, y=0.75)], sfx=[dict(at=1.25, src="hitB", vol=0.4)])), "flash", 4)
shot("f6", "rwStage", lambda r, d: dict(clips(r, "f6", [(M("samurai"), "Then the Silver Samurai", ["Samurai"])], seed=235), stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=28, face=1, pose="guard"), K(1.0, x=42, pose="run", dur=0.4), K(1.4, pose="punch"), K(1.8, x=30, pose="hit", dur=0.4)], gear="claws"),
            A(None, "SILVER SAMURAI", [K(0.2, x=72, face=-1, pose="guard", scale=1.3), K(1.45, pose="punch")], tone="steel")],
    fx=[dict(type="impact", at=1.45, x=52, y=0.8)], sfx=[dict(at=1.45, src="slashA", vol=0.45)])), film=4)
shot("f7", "rwStage", lambda r, d: solo("He loses his adamantium claws", ["loses"], tag="THE END OF THE WOLVERINE", seed=236,
    actors=[A(LOGAN, None, [K(0.2, x=50, face=1, pose="hero", gear="claws"), K(r(W("f7", 0.35)), pose="hit", gear=[]), K(r(W("f7", 0.5)), pose="kneel"), K(r(W("f7", 0.75)), pose="stand")])],
    fx=[dict(type="impact", at=r(W("f7", 0.35)), x=50, y=0.85, tone="alert"), TXT("BONE CLAWS ONLY", r(W("f7", 0.55)), 78, 1.2, 70, "steel")], sfx=[dict(at=r(W("f7", 0.35)), src="slashB", vol=0.4)]), "shutter", 4)

# ── 4 CHANGING THE FUTURE ────────────────────────────────────────────────
shot("g1", "rwChapter", lambda r, d: dict(n=4, title="CHANGING THE FUTURE", sub="DAYS OF FUTURE PAST · 2014", media=M("sentinels"), tone="alert", en="The biggest change in his story", hl=["biggest"]), "flash", 5)
shot("g2", "rwStage", lambda r, d: clips(r, "g2", [(M("sentinels"), "Sentinels wipe out mutants", ["Sentinels"], {"tone": "alert", "label": "THE FUTURE"})], seed=237), "smoke", 5)
shot("g3", "rwStage", lambda r, d: solo("Most of the X-Men are dead", ["dead"], seed=238,
    actors=[A(HX(n), None, [K(0.1, x=x, face=1, pose="stand"), K(0.3 + i * 0.25, pose="fall", x=x + 4, dur=0.4)], gear="chair" if n == "xavier" else None) for i, (n, x) in enumerate([("storm", 18), ("cyclops", 38), ("jean", 58), ("xavier", 80)])],
    fx=[dict(type="wave", at=0.3, x=50, y=0.6, r=60, dur=1.2, tone="alert")]), film=5)
shot("g4", "rwStage", lambda r, d: clips(r, "g4", [(M("kitty"), "As a last hope, Logan's mind goes back", ["back"]), (M("sentback"),)], year={"from": 2023, "to": 1973, "at": r(W("g4", 0.5)), "len": 1.0}, seed=239), "flash", 5)
shot("g5", "rwStage", lambda r, d: clips(r, "g5", [(M("dofp-1973"), "Young Xavier, Magneto and Mystique", ["Young"], {"label": "1973"}), (M("mystique-gun"),)], seed=240), film=5)
shot("g6", "rwStage", lambda r, d: clips(r, "g6", [(M("wake1973"), "His mission: stop the disaster", ["disaster"])], seed=241), film=5)
shot("g7", "rwStage", lambda r, d: clips(r, "g7", [(M("mystique-gun"), "Mystique changes her mind. History changes", ["History"])], seed=242), film=5)
shot("g8", "rwStage", lambda r, d: solo("A brand-new future", ["new"], seed=243,
    actors=[A(LOGAN, None, [K(0.1, x=22, face=1, pose="stand")], gear="claws")],
    fx=[TXT("OLD FUTURE", 0.2, 66, 1.45, 70, "alert", until=1.2), TXT("NEW FUTURE", 1.3, 66, 1.45, 90), dict(type="wave", at=1.3, x=66, y=1.0, r=40, dur=1.0)], sfx=[dict(at=1.3, src="shimmer", vol=0.35)]), "flash", 5)
shot("g9", "rwStage", lambda r, d: clips(r, "g9", [(M("reunion"), "Jean, Cyclops and Xavier, alive again", ["alive"])], seed=244), film=5)
shot("g10", "rwStage", lambda r, d: solo("After so many years, his family again", ["family"], seed=245,
    actors=[A(LOGAN, None, [K(0.1, x=30, face=1, pose="stand"), K(1.0, pose="armsOut")], gear="claws")] +
           [A(HX(n), None, [K(0.3 + i * 0.2, x=x, face=-1, pose="stand")], scale=0.85) for i, (n, x) in enumerate([("jean", 56), ("cyclops", 72), ("xavier", 88)])],
    fx=[TXT("FAMILY", 1.2, 50, 1.6, 100)], sfx=[dict(at=1.2, src="shimmer", vol=0.35)]), film=5)

# ── 5 THE LAST CHAPTER ───────────────────────────────────────────────────
shot("h1", "rwChapter", lambda r, d: dict(n=5, title="THE LAST CHAPTER", sub="LOGAN · 2017", media=M("oldlogan"), en="A very different Wolverine", hl=["different"]), "flash", 6)
shot("h2", "rwStage", lambda r, d: clips(r, "h2", [(M("limo"), "Mutants are almost gone", ["gone"])], year={"from": 2017, "to": 2029, "at": 0.3, "len": 0.9}, seed=246), "smoke", 6)
shot("h3", "rwStage", lambda r, d: clips(r, "h3", [(M("oldlogan"), "The man who scared the world is old now", ["old"])], plate=dict(name="OLD LOGAN", alias="2029", at=r(W("h3", 0.5))), seed=247), film=6)
shot("h4", "rwStage", lambda r, d: solo("Healing fading. Adamantium poisoning him", ["poisoning"], tag="THE PRICE", seed=248,
    actors=[A(OLD, None, [K(0.1, x=50, face=1, pose="stand"), K(r(W("h4", 0.5)), pose="sad")], gear="claws")],
    fx=[dict(type="wave", at=r(W("h4", 0.45)), x=50, y=0.7, r=35, dur=1.4, tone="alert"), TXT("HEALING ↓", 0.4, 20, 1.3, 80, "alert"), TXT("POISON", r(W("h4", 0.5)), 80, 1.3, 80, "alert")]), film=6)
shot("h5", "rwStage", lambda r, d: clips(r, "h5", [(M("old-xavier"), "Professor X is old too", ["old"])], seed=249), film=6)
shot("h6", "rwStage", lambda r, d: clips(r, "h6", [(M("laura"), "Then Laura enters his life", ["Laura"])], plate=dict(name="LAURA", alias="X-23", at=r(W("h6", 0.4))), seed=250), "shutter", 6)
shot("h7", "rwStage", lambda r, d: clips(r, "h7", [(M("laura-fight"), "Same powers as Logan", ["Same"])], seed=251), film=6)
shot("h8", "rwStage", lambda r, d: solo("Made from his DNA", ["DNA"], seed=252,
    actors=[A(OLD, "LOGAN", [K(0.1, x=28, face=1, pose="stand")], gear="claws"), A(LAURA, "LAURA", [K(0.3, x=72, face=-1, pose="stand", scale=0.72), K(1.2, pose="guard", gear="claws")])],
    fx=[dict(type="drain", at=0.4, dur=1.4, **{"from": [32, 0.7], "to": [68, 0.55]}), TXT("DNA", 0.6, 50, 1.2, 100)], sfx=[dict(at=1.2, src="slashB", vol=0.35)]), film=6)
shot("h9", "rwStage", lambda r, d: clips(r, "h9", [(M("laura"), "At first, he doesn't want to protect her", ["doesn't"])], seed=253), film=6)
shot("h10", "rwStage", lambda r, d: solo("Slowly, she becomes like his daughter", ["daughter"], seed=254,
    actors=[A(OLD, None, [K(0.1, x=40, face=1, pose="stand"), K(1.0, pose="reach")], gear="claws"), A(LAURA, None, [K(0.2, x=62, face=-1, pose="stand", scale=0.72)])],
    fx=[TXT("FAMILY", 1.2, 52, 1.55, 90)], sfx=[dict(at=1.2, src="shimmer", vol=0.3)]), film=6)
shot("h11", "rwStage", lambda r, d: clips(r, "h11", [(M("kids"), "To save her and the kids, one last fight", ["last"]), (M("laura-fight"),)], seed=255), "flash", 6)
shot("h12", "rwStage", lambda r, d: clips(r, "h12", [(M("forest"), "The forest fight", ["forest"]), (M("forest2"), "All his strength", ["strength"], {"sfx": "boom"})], seed=256), "flash", 6)
shot("h13", "rwStage", lambda r, d: solo("But this time, he can't win", ["can't"], seed=257,
    actors=[A(OLD, None, [K(0.1, x=50, face=1, pose="guard"), K(0.8, pose="hit"), K(1.2, pose="kneel")], gear="claws")],
    fx=[dict(type="impact", at=0.8, x=50, y=0.8, tone="alert")], sfx=[dict(at=0.8, src="hitA", vol=0.35)]), film=6)
shot("h14", "rwStage", lambda r, d: clips(r, "h14", [(M("death"), "He gives his life for Laura", ["life"], {"label": "LOSS 3 · HIS LIFE"})], grief=True, seed=258), "smoke", 6)
shot("h15", "rwStage", lambda r, d: clips(r, "h15", [(M("death"), "And gives her a new life", ["new"])], grief=True, seed=259), film=6)
shot("h16", "rwStage", lambda r, d: solo("The man who once lost his family", ["lost"], seed=260,
    actors=[A(JAMES, None, [K(0.1, x=50, face=1, pose="sad", scale=0.75), K(0.9, head=OLD, scale=1.0, pose="stand", gear="claws")])], fx=[]), film=6)
shot("h17", "rwStage", lambda r, d: clips(r, "h17", [(M("grave"), "In the end, gave someone a family", ["family"], {"ml": "ഒരു കുടുംബം നൽകി"})], grief=True, seed=261), film=6)

# ── 6 A DIFFERENT WOLVERINE ──────────────────────────────────────────────
shot("i1", "rwChapter", lambda r, d: dict(n=6, title="A DIFFERENT WOLVERINE", sub="DEADPOOL & WOLVERINE · 2024", media=M("yellow-mask"), en="But his journey doesn't end there", hl=["doesn't"]), "flash", 7)
shot("i2", "rwStage", lambda r, d: clips(r, "i2", [(M("dpw-bar"), "A Wolverine from another universe", ["another"])], plate=dict(name="WOLVERINE", alias="ANOTHER UNIVERSE", at=r(W("i2", 0.45))), seed=262), "smoke", 7)
shot("i3", "rwStage", lambda r, d: solo("Living with the guilt of failing his world", ["guilt"], seed=263,
    actors=[A(YEL, None, [K(0.1, x=34, face=1, pose="kneel")], gear="claws")],
    fx=[dict(type="globe", at=0.2, x=70, y=0.7, r=0.4, tone="alert"), dict(type="crack", x=70, at=1.0), TXT("GUILT", 1.2, 34, 1.4, 90, "alert")], sfx=[dict(at=1.0, src="fall", vol=0.35)]), film=7)
shot("i4", "rwStage", lambda r, d: clips(r, "i4", [(M("yellow-walk"), "Deadpool brings him to Earth-10005", ["Earth-10005"], {"label": "EARTH-10005"})], seed=264), film=7)
shot("i5", "rwStage", lambda r, d: dict(clips(r, "i5", [(M("car-fight"), "First, a huge fight between them", ["fight"])], seed=265), stick=dict(
    actors=[A(YEL, "WOLVERINE", [K(0.2, x=34, face=1, pose="guard"), K(0.8, pose="punch"), K(1.4, pose="hit")], gear="claws"), A(DP, "DEADPOOL", [K(0.2, x=66, face=-1, pose="guard"), K(0.85, pose="hit"), K(1.35, pose="punch")], tone="alert")],
    fx=[dict(type="impact", at=0.85, x=58, y=0.8), dict(type="impact", at=1.4, x=42, y=0.8, tone="alert")], sfx=[dict(at=0.85, src="slashA", vol=0.4), dict(at=1.4, src="hitB", vol=0.4)])), "flash", 7)
shot("i6", "rwStage", lambda r, d: clips(r, "i6", [(M("cassandra"), "Then they team up against Cassandra Nova", ["Cassandra"]), (M("timeripper"), "and the Time Ripper", ["Time Ripper"])], plate=dict(name="CASSANDRA NOVA", alias="XAVIER'S TWIN", tone="alert", at=r(W("i6", 0.25))), seed=266), film=7)
shot("i7", "rwStage", lambda r, d: clips(r, "i7", [(M("car-fight"), "The Honda Odyssey fight", ["Honda"], {"label": "HONDA ODYSSEY"}), (M("yellow-mask"), "The yellow suit, finally", ["yellow"], {"label": "THE YELLOW SUIT", "sfx": "spark"})], seed=267), film=7)
shot("i8", "rwStage", lambda r, d: clips(r, "i8", [(M("dpw-fight"), "Together they save that world", ["save"])], seed=268), "flash", 7)
shot("i9", "rwStage", lambda r, d: clips(r, "i9", [(M("table"), "He stays in Deadpool's world", ["stays"])], seed=269), film=7)
shot("i10", "rwStage", lambda r, d: solo("Not the Logan who died in Logan", ["Not"], tag="REMEMBER", seed=270,
    actors=[A(OLD, "LOGAN · 2017", [K(0.1, x=26, face=1, pose="stand", o=0.55)], gear="claws", tone="steel"), A(YEL, "VARIANT · 2024", [K(0.3, x=74, face=-1, pose="hero")], gear="claws")],
    fx=[dict(type="crack", x=50, at=0.6), TXT("≠", 0.8, 50, 1.0, 160)], sfx=[dict(at=0.8, src="click", vol=0.35)]), "shutter", 7)
shot("i11", "rwStage", lambda r, d: solo("A Wolverine variant from another universe", ["variant"], seed=271,
    actors=[A(YEL, None, [K(0.1, x=40, face=1, pose="hero")], gear="claws"), A(DP, None, [K(0.3, x=62, face=-1, pose="stand")], tone="alert")],
    fx=[TXT("VARIANT", 0.4, 50, 1.62, 100)], sfx=[dict(at=0.4, src="stingA", vol=0.35)]), film=7)

# ── 7 WHAT'S NEXT? ───────────────────────────────────────────────────────
shot("j1", "rwChapter", lambda r, d: dict(n=7, title="WHAT'S NEXT?", sub="AVENGERS: DOOMSDAY", tone="alert", en="Now we wait for Avengers: Doomsday", hl=["Doomsday"]), "flash")
shot("j2", "rwStage", lambda r, d: solo("Robert Downey Jr. returns as Doctor Doom", ["Doctor Doom"], tag="DOCTOR DOOM", seed=272,
    actors=[A(DOOM, None, [K(0.1, x=50, face=1, pose="stand", scale=1.2), K(1.0, pose="armsUp")], tone="alert", gear="cape")],
    fx=[dict(type="wave", at=1.0, x=50, y=0.8, r=50, dur=1.0, tone="alert")], sfx=[dict(at=1.0, src="boom", vol=0.4), dict(at=1.0, src="stingB", vol=0.35)]), "flash")
shot("j3", "rwStage", lambda r, d: solo("Xavier, Magneto, Cyclops are coming back", ["back"], tag="THE X-MEN RETURN", seed=273,
    actors=[A(HX(n), n.upper(), [K(0.2 + i * 0.3, x=x, face=1 if x < 50 else -1, pose="sit" if n == "xavier" else "hero")], gear="chair" if n == "xavier" else ("cape" if n == "magneto" else None), tone="alert" if n == "magneto" else None) for i, (n, x) in enumerate([("xavier", 22), ("magneto", 50), ("cyclops", 78)])],
    sfx=[dict(at=0.2 + i * 0.3, src=["tickA", "tickB", "tickC"][i], vol=0.3) for i in range(3)]))
shot("j4", "rwStage", lambda r, d: solo("But will Wolverine be there?", ["Wolverine"], seed=274,
    actors=[A(YEL, None, [K(0.1, x=40, face=1, pose="hero")], gear="claws")], fx=[TXT("?", 0.3, 64, 1.3, 200), TXT("COMMENT: YES / NO", 0.6, 50, 1.65, 60)], sfx=[dict(at=0.3, src="click", vol=0.35)]), "shutter")
shot("j5", "rwStats", lambda r, d: dict(tag="IMAGINE THIS", left=dict(head=DOOM, name="DOCTOR DOOM", chips=["SORCERY", "SCIENCE", "ARMOUR"], tone="alert"), right=dict(head=YEL, name="WOLVERINE", chips=["ADAMANTIUM", "HEALING", "RAGE"]),
    en="Doom vs Wolverine. Just imagine!", hl=["Doom", "Wolverine."], chipsAt=1.0), "flash")
shot("j6", "rwStage", lambda r, d: solo("There's a comic reference for this", ["comic"], seed=275, actors=[], fx=[DANISH(0.1, 30, 1.45), TXT("COMIC", 0.5, 70, 1.2, 140)]), "shutter")
shot("j7", "rwStage", lambda r, d: dict(clips(r, "j7", [("wolverine/covers/uncanny-145.jpg", "The X-Men face Doom in his castle", ["Doom"], {"label": "UNCANNY X-MEN #145–147 · 1981", "pos": "50% 25%"})], seed=276), stick=dict(
    actors=[A(YEL, "WOLVERINE", [K(0.3, x=28, face=1, pose="guard"), K(2.0, x=44, pose="run", dur=0.4), K(2.4, pose="punch"), K(2.8, x=24, pose="hit", dur=0.4)], gear="claws"),
            A(DOOM, "DOCTOR DOOM", [K(0.4, x=72, face=-1, pose="stand"), K(1.6, pose="reach"), K(2.45, pose="armsOut")], tone="alert", gear="cape")],
    fx=[dict(type="beam", at=2.45, dur=0.4, **{"from": [64, 0.7], "to": [30, 0.7]}, tone="green"), dict(type="impact", at=2.8, x=28, y=0.7)], sfx=[dict(at=2.45, src="glitch", vol=0.35), dict(at=2.8, src="hitA", vol=0.35)])))
shot("j8", "rwStats", lambda r, d: dict(tag="ANOTHER PREDICTION", left=dict(head=SPIDEY, name="SPIDER-MAN", chips=[], tone="alert"), right=dict(head=YEL, name="WOLVERINE", chips=[]),
    en="Wolverine vs Spider-Man!", hl=["Spider-Man!"]), "flash")
shot("j9", "rwStage", lambda r, d: dict(clips(r, "j9", [("wolverine/covers/spidey-vs-wolverine-1.jpg", "They've already met in the comics", ["comics"], {"label": "SPIDER-MAN VS WOLVERINE #1 · 1987", "pos": "50% 30%"})], seed=277), stick=dict(
    actors=[A(YEL, None, [K(0.2, x=26, face=1, pose="guard"), K(1.5, x=44, pose="run", dur=0.4), K(1.9, pose="punch")], gear="claws"), A(SPIDEY, None, [K(0.3, x=74, face=-1, pose="guard"), K(1.95, pose="armsUp", x=82, dur=0.3)])],
    fx=[dict(type="impact", at=1.95, x=60, y=0.8)], sfx=[dict(at=1.95, src="slashB", vol=0.4)])))
shot("j10", "rwStats", lambda r, d: dict(tag="WHO WINS?", left=dict(head=SPIDEY, name="SPIDER-MAN", chips=["SPIDER-SENSE", "SPEED"], tone="alert"), right=dict(head=YEL, name="WOLVERINE", chips=["ADAMANTIUM CLAWS", "YEARS OF FIGHTING"]),
    en="Speed and spider-sense vs claws and experience", hl=["vs"], chipsAt=0.6, rightAt=round(r(C["j11"]), 2), capAt=0.5), "shutter")
shot("j12", "rwStage", lambda r, d: solo("Let's hope we get these fights!", ["fights!"], tag="WHO WINS? COMMENT", seed=278,
    actors=[A(DOOM, None, [K(0.2, x=10, face=1, pose="guard")], tone="alert", gear="cape"), A(YEL, None, [K(0.3, x=34, face=-1, pose="guard")], gear="claws"),
            A(YEL, None, [K(0.5, x=66, face=1, pose="guard")], gear="claws"), A(SPIDEY, None, [K(0.6, x=90, face=-1, pose="guard")])],
    fx=[TXT("VS", 0.4, 22, 1.05, 90, "alert"), TXT("VS", 0.6, 78, 1.05, 90, "alert")]))

# ── outro ────────────────────────────────────────────────────────────────
shot("k1", "rwStage", lambda r, d: solo("Wolverine: the first Character Journey", ["first"], tag="CHARACTER JOURNEY · 01", seed=279,
    actors=[A(JAMES, None, [K(0.1, x=14, face=1, pose="stand", scale=0.7)]), A(LOGAN, None, [K(0.3, x=38, face=1, pose="guard")], gear="claws"),
            A(OLD, None, [K(0.5, x=62, face=1, pose="stand")], gear="claws"), A(YEL, None, [K(0.7, x=86, face=1, pose="hero")], gear="claws")],
    sfx=[dict(at=0.1 + i * 0.2, src=["tickA", "tickB", "tickC", "lock"][i], vol=0.3) for i in range(4)]), "flash")
shot("k2", "rwStage", lambda r, d: solo("See you with the next character", ["next"], seed=280, actors=[], fx=[DANISH(0.1, 50, 1.5), TXT("NEXT CHARACTER?", 0.5, 50, 1.65, 70)]), "shutter")
shot("k3", "rwEnd", lambda r, d: dict(chrome=False, next="SUBSCRIBE · DOOMSDAY COUNTDOWN CONTINUES…", nextAt=0.8, en="Don't forget to subscribe. Thank you!", hl=["subscribe."], capAt=0.4), "flash")

# ── fit ──────────────────────────────────────────────────────────────────
S = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.6
out = []
for i, (key, scene, fn, tr, film) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    props = fn(rel, d)
    if film is not None: props["film"] = film
    if key[0] in CH:
        props.setdefault("chapterN", CH[key[0]][0]); props.setdefault("chapter", CH[key[0]][1])
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

# ── music: The Encounter → Balefire at "the story doesn't end there", dips under losses ──
v = lambda k: OFF + C[k]
cut = v("i1") - 0.6
bgm = os.path.join(ROOT, "public/audio/bgm-dd-wolverine-long.wav")
dips = [(v("b3"), v("b4"), 0.5), (v("d3"), v("d4"), 0.5), (v("e10"), v("f1"), 0.45), (v("h13"), v("i1") - 0.3, 0.3)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
fc = (f"[0:a]atrim=0:{cut + 1.5:.2f},asetpts=PTS-STARTPTS[a];[1:a]atrim=220:{220 + total - cut + 1:.2f},asetpts=PTS-STARTPTS[b];"
      f"[a][b]acrossfade=d=1.5:c1=tri:c2=tri,volume='{expr}':eval=frame,afade=t=in:d=1.0,afade=t=out:st={total - 3:.2f}:d=3.2[o]")
subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(ROOT, "music/doomsday/sb_monomyth_7_theencounter.mp3"), "-i", os.path.join(ROOT, "music/doomsday/Balefire.mp3"),
                "-filter_complex", fc, "-map", "[o]", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-wolverine-long", seriesTitle="DOOMSDAY COUNTDOWN · CHARACTER JOURNEY", title="Character Journey 01 — Wolverine (long)", theme="doomsday", format="landscape", platform="youtube",
             series=dict(name="doomsday", day=29, title=["CHARACTER", "JOURNEY"], films=FILMS), transitionSec=round(TR, 4), shots=out,
             audio=dict(bgm="audio/bgm-dd-wolverine-long.wav", bgmVolume=0.4, duckDb=-14, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.42)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-wolverine-long" + suf), "w"), ensure_ascii=False, indent=1)
print("shots", len(out), "beats", sum(max(1, len([b for b in s["props"].get("beats", []) if b.get("media")])) for s in out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
