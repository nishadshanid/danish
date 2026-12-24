#!/usr/bin/env python3
"""Build Doomsday "Character Journey" episode 01: Wolverine (vertical Short).

  python3 -I scripts/doomsday/build-dd-wolverine.py [youtube|instagram]

The cleaned take (public/audio/narration-dd-wolverine-<yt|ig>.wav) is laid in exactly as recorded; shots are fitted to the
line starts in scripts/doomsday/cuts-dd-wolverine-<platform>.json (each checked with Malayalam Whisper, all in quiet dips).
Word times inside a line are estimated with W(key, fraction). Also writes the music bed with dips under the three losses
and a lift on "the story doesn't end there". Writes src/data/stories/dd-wolverine(.timed).json.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

PLAT = sys.argv[1] if len(sys.argv) > 1 else "youtube"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
C = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-dd-wolverine-{PLAT}.json")))
C = {k: v for k, v in C.items() if not k.startswith("w:")}
KEYS = list(C.keys())
WAV = f"audio/narration-dd-wolverine-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
H = lambda n: f"wolverine/heads/{n}"
HX = lambda n: f"xmen-2000/heads/{n}"
M = lambda n: f"wolverine/{n}"
MX = lambda n: f"xmen-2000/{n}"
ML = lambda n: f"xmen-2000-long/{n}"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
DANISH = lambda at=0.2, x=50, h=1.45: dict(type="image", src="doomsday/danish-doom.png", at=at, x=x, h=h, w=0.593)
LOGAN, OLD, YEL, JAMES = HX("logan"), H("oldlogan"), H("yellow"), H("james")

FILMS = ["X-MEN ORIGINS · 2009", "X-MEN · 2000", "X2 · 2003", "THE LAST STAND · 2006", "THE WOLVERINE · 2013", "DAYS OF FUTURE PAST · 2014", "LOGAN · 2017", "DEADPOOL & WOLVERINE · 2024"]
shots = []
def shot(key, scene, fn, transition=None, film=None):
    shots.append((key, scene, fn, transition, film))
def stage(beats, **kw):
    return dict(beats=beats, **kw)
def B(media, en="", hl=(), at=None, **kw):
    b = dict(media=media, en=en, hl=list(hl))
    if at is not None: b["at"] = round(at, 2)
    b.update(kw)
    return b

# ── cold open ────────────────────────────────────────────────────────────
shot("a1", "ddSeriesCard", lambda r, d: dict(chrome=False, chip="HUGH JACKMAN · ON THE LIST", en="Wolverine in Doomsday?", hl=["Doomsday?"], capAt=0.3))
shot("a3", "rcStage", lambda r, d: dict(seed=60, tag="WHY SO LOVED?", beats=[dict(en="Why such a huge fanbase?", hl=["fanbase"])], capAt=0.4, stick=dict(
    actors=[A(YEL, None, [K(0.1, x=50, face=1, pose="hero")], gear="claws")] +
           [A(None, None, [K(0.3 + i * 0.12, x=x, face=1 if x < 50 else -1, pose="stand"), K(0.9 + i * 0.1, pose="armsUp")], tone="steel", scale=0.7) for i, x in enumerate([12, 26, 74, 88])],
    fx=[TXT("?", 1.2, 64, 1.3, 150)], sfx=[dict(at=1.2, src="click", vol=0.35)])), "shutter")
shot("a4", "rcStage", lambda r, d: stage([B(MX("claws"), "Even non-fans know Logan", ["Logan"], at=0.1),
    B(M("train"), at=r(W("a4", 0.4))), B(M("forest"), at=r(W("a4", 0.7)))], seed=61), "flash")
# "come, let me tell you · Character Journey before Doomsday, episode 1": one shot, so the title has time to land
shot("a5", "ddJourneyCard", lambda r, d: dict(chrome=False, danish=True, chip="EPISODE 01 · WOLVERINE", capAt=99), "flash")

# ── the hook: years, wars, losses ────────────────────────────────────────
shot("b1", "rcStage", lambda r, d: stage([B(M("war-civil"), "He lived for so many years", ["years"])], year={"from": 1845, "to": 1918, "at": 0.2, "len": 1.0}, capAt=0.2, seed=63))
shot("b2", "rcStage", lambda r, d: stage([B(M("war-ww2"), "Won so many wars", ["wars"], at=0.1), B(M("war-vietnam"), at=r(W("b2", 0.5)))], capAt=0.2, seed=64))
shot("b3", "rcStage", lambda r, d: stage([B(M("jean-death"), "Lost so many people", ["Lost"], at=0.1), B(M("death"), at=r(W("b3", 0.5)))], grief=True, capAt=0.2, seed=65))
shot("b4", "rcStage", lambda r, d: stage([B(MX("claws"), "Yet he never stopped fighting", ["never"], sfx="slashA")], capAt=0.2, seed=66), "flash")
shot("b5", "rcFilmTitle", lambda r, d: dict(title="WOLVERINE", media="wolverine/hero.jpg", tag="MARVEL'S MOST DANGEROUS MUTANT", slamAt=max(0.3, r(W("b5", 0.78)) - 0.15), size=230), "flash")

# ── origins ──────────────────────────────────────────────────────────────
shot("b6", "rcCharacter", lambda r, d: dict(seed=67, tag="HIS REAL NAME", cards=[dict(media=M("james"), name="JAMES HOWLETT", alias="CANADA · 1845", at=0.2)]), "smoke", film=0)
shot("b7", "rcStage", lambda r, d: stage([B(M("james"), "He loses his father", ["father"], at=0.1, label="LOSS 1 · FATHER"),
    B(M("james"), "The bone claws come out", ["claws"], ml="അച്ഛനെ നഷ്ടപ്പെട്ട നിമിഷം", at=r(W("b7", 0.55)), sfx="glitch")], grief=True, capAt=0.4, seed=68, stick=dict(
    actors=[A(JAMES, "JAMES", [K(0.2, x=50, face=1, pose="sad", scale=0.75), K(r(W("b7", 0.55)), pose="kneel"), K(r(W("b7", 0.62)), pose="armsOut", gear="claws")])],
    fx=[dict(type="wave", at=r(W("b7", 0.62)), x=50, y=0.5, r=40, dur=1.0)], sfx=[dict(at=r(W("b7", 0.62)), src="hitA", vol=0.4)])), film=0)
shot("b8", "rcStage", lambda r, d: stage([B(M("war-ww1"), "War after war with brother Victor", ["Victor"], label="VICTOR CREED · BROTHER")], capAt=0.5, seed=69, stick=dict(
    actors=[A(JAMES, "JAMES", [K(0.3, x=40, face=-1, pose="guard")], gear="claws"), A(None, "VICTOR", [K(0.4, x=60, face=1, pose="guard")], tone="alert", gear="claws")],
    fx=[dict(type="impact", at=1.4, x=22, y=0.8), dict(type="impact", at=2.2, x=78, y=0.8, tone="alert")])), "shutter", film=0)
shot("c1", "rcStage", lambda r, d: stage([B(M("tank"), "Weapon X", ["Weapon"], at=0.1, label="X-MEN ORIGINS · WOLVERINE"),
    B(M("adamantium"), "Adamantium bonded to his bones", ["Adamantium"], at=r(W("c1", 0.55)), sfx="swell")], tag="WEAPON X", capAt=0.6, seed=70), "flash", film=0)
shot("c2", "rcStage", lambda r, d: stage([B(M("roar"), "Heals himself · unbreakable claws", ["unbreakable"])], capAt=0.4, seed=71, stick=dict(
    actors=[A(LOGAN, None, [K(0.2, x=50, face=1, pose="stand"), K(1.0, pose="hero")], gear="claws")],
    fx=[dict(type="wave", at=1.0, x=50, y=0.7, r=40, dur=0.9), TXT("ADAMANTIUM", 1.2, 50, 1.4, 72, "steel")], sfx=[dict(at=1.0, src="slashB", vol=0.4)])), film=0)
shot("c3", "rcStage", lambda r, d: stage([B(M("memory"), "The price was huge", ["price"], label="HIS MEMORY, GONE")], grief=True, tag="THE PRICE", capAt=0.4, seed=72), "smoke", film=0)

# ── X-Men years ──────────────────────────────────────────────────────────
shot("d1", "rcStage", lambda r, d: stage([B(MX("logan-rogue"), "Saving Rogue changes his life", ["Rogue"], at=0.1, label="X-MEN · 2000"), B(ML("save-rogue"), at=r(W("d1", 0.55)))], capAt=0.4, seed=73), "flash", film=1)
shot("d2", "rcStage", lambda r, d: dict(seed=74, beats=[dict(en="He becomes part of the X-Men family", hl=["family"])], capAt=0.5, stick=dict(
    actors=[A(LOGAN, None, [K(0.1, x=8, face=1, pose="stand"), K(0.9, x=34, pose="walk", dur=1.6), K(2.6, pose="stand")], gear="claws")] +
           [A(HX(n), None, [K(0.3 + i * 0.15, x=x, face=-1, pose="sitWave" if n == "xavier" else "stand")], gear="chair" if n == "xavier" else None, scale=0.78) for i, (n, x) in enumerate([("xavier", 52), ("storm", 66), ("cyclops", 80), ("jean", 94)])],
    fx=[TXT("ALONE", 0.2, 12, 1.55, 70, "steel", until=1.4), TXT("FAMILY", 2.6, 62, 1.55, 90)], sfx=[dict(at=2.6, src="shimmer", vol=0.35)])), film=1)
shot("d3", "rcStage", lambda r, d: stage([B(M("mansion1"), "One man against an army", ["army"], at=0.1, label="X2 · 2003"), B(M("mansion2"), at=r(W("d3", 0.5)))], capAt=0.4, seed=75, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=50, face=1, pose="guard"), K(1.1, pose="punch"), K(1.9, face=-1, pose="punch"), K(2.8, face=1, pose="hero")], gear="claws")] +
           [A(None, None, [K(0.3 + i * 0.1, x=x, face=-1 if x > 50 else 1, pose="guard"), K(t0, pose="hit"), K(t0 + 0.4, pose="fall", x=x + (8 if x > 50 else -8), dur=0.4)], tone="steel", scale=0.85) for i, (x, t0) in enumerate([(78, 1.15), (22, 1.95), (88, 3.4)])],
    fx=[dict(type="impact", at=1.15, x=70, y=0.75), dict(type="impact", at=1.95, x=30, y=0.75)], sfx=[dict(at=1.15, src="hitB", vol=0.4), dict(at=1.95, src="slashA", vol=0.35)])), "flash", film=2)
shot("d4", "rcStage", lambda r, d: stage([B(M("phoenix"), "Jean, the woman he loved", ["loved"], at=0.1, label="LOSS 2 · JEAN"),
    B(M("jean-death"), "He had to kill her himself", ["himself"], ml="സ്വന്തം കൈകൊണ്ട്", at=r(W("d4", 0.55)))], grief=True, tag="THE LAST STAND · 2006", capAt=0.4, seed=76), "smoke", film=3)
shot("d5", "rcStage", lambda r, d: stage([B(M("logan-grief"), "Alone again", ["Alone"])], grief=True, capAt=0.2, seed=77), film=3)

# ── The Wolverine, Days of Future Past ───────────────────────────────────
shot("e1", "rcStage", lambda r, d: stage([B(M("train"), "The bullet-train fight", ["bullet-train"], at=0.1, label="THE WOLVERINE · 2013"), B(M("train2"), at=r(W("e1", 0.5)))], capAt=0.3, seed=78, stick=dict(
    actors=[A(LOGAN, None, [K(0.2, x=30, face=1, pose="guard"), K(1.2, pose="punch"), K(2.2, pose="kneel")], gear="claws"), A(None, None, [K(0.3, x=70, face=-1, pose="guard"), K(1.25, pose="hit"), K(1.6, x=96, pose="fall", dur=0.5)], tone="steel")],
    fx=[dict(type="impact", at=1.25, x=60, y=0.75)], sfx=[dict(at=1.25, src="hitA", vol=0.4)])), "flash", film=4)
shot("e2", "rcStage", lambda r, d: stage([B(M("samurai"), "Then the Silver Samurai", ["Samurai"])], capAt=0.3, seed=79, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=28, face=1, pose="guard"), K(1.0, x=42, pose="run", dur=0.4), K(1.4, pose="punch"), K(1.8, x=30, pose="hit", dur=0.4)], gear="claws"),
            A(None, "SILVER SAMURAI", [K(0.2, x=72, face=-1, pose="guard", scale=1.3), K(1.45, pose="punch")], tone="steel")],
    fx=[dict(type="impact", at=1.45, x=52, y=0.8)], sfx=[dict(at=1.45, src="slashB", vol=0.45)])), film=4)
shot("e3", "rcStage", lambda r, d: stage([B(M("sentinels"), "Sentinels wipe out mutants", ["Sentinels"], tone="alert", label="DAYS OF FUTURE PAST · 2014")], capAt=0.5, seed=80), "shutter", film=5)
shot("e4", "rcStage", lambda r, d: stage([B(M("sentback"), "Logan goes back in time", ["back"])], year={"from": 2023, "to": 1973, "at": 0.2, "len": 1.0}, capAt=0.6, seed=81), "smoke", film=5)
shot("e5", "rcStage", lambda r, d: stage([B(M("wake1973"), "1973 changes. The timeline changes", ["timeline"], at=0.1, label="1973"), B(M("reunion"), at=r(W("e5", 0.6)))], capAt=0.4, seed=82), film=5)
shot("e6", "rcStage", lambda r, d: stage([B(M("reunion"), "Jean and Cyclops, alive again", ["alive"])], capAt=0.5, seed=83), film=5)

# ── Logan ────────────────────────────────────────────────────────────────
shot("f1", "rcCharacter", lambda r, d: dict(seed=84, tag="LOGAN · 2017", cards=[dict(media=M("oldlogan"), name="OLD LOGAN", alias="HIS HEALING IS FADING", at=0.2)]), "smoke", film=6)
shot("f2", "rcStage", lambda r, d: stage([B(M("laura"), "He fights again, for Laura", ["Laura"])], capAt=0.4, seed=85, stick=dict(
    actors=[A(OLD, "LOGAN", [K(0.2, x=58, face=-1, pose="guard")], gear="claws"), A(H("laura"), "LAURA", [K(0.4, x=36, face=1, pose="stand", scale=0.7), K(1.5, pose="guard")], gear="claws")],
    sfx=[dict(at=1.5, src="click", vol=0.3)])), film=6)
shot("f3", "rcStage", lambda r, d: stage([B(M("forest"), "One last fight in the forest", ["last"], at=0.1), B(M("forest2"), at=r(W("f3", 0.5)))], capAt=0.4, seed=86), "flash", film=6)
shot("f4", "rcStage", lambda r, d: stage([B(M("death"), "He gives his life for Laura", ["life"], label="LOSS 3 · HIS LIFE")], grief=True, capAt=0.5, seed=87), "smoke", film=6)
shot("f5", "rcStage", lambda r, d: stage([B(M("grave"), "He lost his family, and gave her one", ["family"], ml="കുടുംബം നഷ്ടപ്പെട്ടവൻ, ഒരു കുടുംബം നൽകി")], grief=True, capAt=0.6, seed=88), film=6)

# ── not the end ──────────────────────────────────────────────────────────
shot("g1", "rcStage", lambda r, d: dict(seed=89, beats=[dict(en="But his story doesn't end there!", hl=["doesn't"])], capAt=0.3, stick=dict(
    actors=[A(YEL, None, [K(0.15, x=50, face=1, pose="kneel"), K(0.9, pose="hero")], gear="claws")],
    fx=[dict(type="wave", at=0.9, x=50, y=0.7, r=50, dur=1.0), TXT("NOT THE END", 1.0, 50, 1.6, 110)], sfx=[dict(at=0.9, src="shimmer", vol=0.5)])), "flash")
shot("g2", "rcStage", lambda r, d: stage([B(M("dpw-bar"), "Deadpool finds another Wolverine", ["another"], at=0.1, label="DEADPOOL & WOLVERINE · 2024"), B(M("yellow-walk"), at=r(W("g2", 0.55)))], capAt=0.4, seed=90), "shutter", film=7)
shot("g3", "rcStage", lambda r, d: stage([B(M("dpw-fight"), "Together they save that world", ["save"], label="EARTH-10005")], capAt=0.4, seed=91, stick=dict(
    actors=[A(YEL, "WOLVERINE", [K(0.2, x=-10, face=1, pose="run"), K(0.2, x=38, pose="run", dur=0.8), K(1.2, pose="hero")], gear="claws"),
            A(H("deadpool"), "DEADPOOL", [K(0.3, x=110, face=-1, pose="run"), K(0.3, x=62, pose="run", dur=0.8), K(1.3, pose="guard")], tone="alert")],
    sfx=[dict(at=1.2, src="hitB", vol=0.4)])), film=7)
shot("g4", "rcStage", lambda r, d: stage([B(M("table"), "Logan has a family again", ["family"])], capAt=0.4, seed=92), film=7)

# ── Doomsday questions ───────────────────────────────────────────────────
XM = [("xavier", "chair"), ("storm", None), ("cyclops", None), ("jean", None)]
shot("h1", "rcStage", lambda r, d: dict(seed=93, tag="IN DOOMSDAY?", beats=[dict(en="With the X-Men, in Doomsday?", hl=["Doomsday?"])], capAt=0.5, stick=dict(
    actors=[A(YEL, None, [K(0.1, x=50, face=1, pose="hero")], gear="claws")] + [A(HX(n), None, [K(0.4 + i * 0.15, x=x, face=1 if x < 50 else -1, pose="sit" if g else "stand")], gear=g, scale=0.78) for i, ((n, g), x) in enumerate(zip(XM, [8, 24, 76, 92]))],
    fx=[TXT("?", 1.2, 64, 1.3, 150)], sfx=[dict(at=1.2, src="click", vol=0.35)])), "shutter")
shot("h2", "rcStage", lambda r, d: stage([B("wolverine/covers/uncanny-145.jpg", "Doom vs Wolverine", ["Doom"], label="UNCANNY X-MEN #145–147", pos="50% 30%")], capAt=0.5, seed=94, stick=dict(
    actors=[A(YEL, "WOLVERINE", [K(0.3, x=28, face=1, pose="guard"), K(1.6, x=44, pose="run", dur=0.4), K(2.0, pose="punch"), K(2.4, x=24, pose="hit", dur=0.4)], gear="claws"),
            A(H("doom"), "DOCTOR DOOM", [K(0.4, x=72, face=-1, pose="stand"), K(1.2, pose="reach"), K(2.05, pose="armsOut")], tone="alert", gear="cape")],
    fx=[dict(type="beam", at=2.05, dur=0.4, **{"from": [64, 0.7], "to": [30, 0.7]}, tone="green"), dict(type="impact", at=2.4, x=28, y=0.7)], sfx=[dict(at=2.05, src="glitch", vol=0.4)])), "flash")
shot("h3", "rcStage", lambda r, d: dict(seed=95, tag="BIGGEST FAN PREDICTION", beats=[dict(en="Wolverine vs Spider-Man!", hl=["Spider-Man!"])], capAt=0.6, stick=dict(
    actors=[A(YEL, "WOLVERINE", [K(0.2, x=24, face=1, pose="guard")], gear="claws"), A(H("spiderman"), "SPIDER-MAN", [K(0.3, x=76, face=-1, pose="guard")])],
    fx=[TXT("VS", 0.9, 50, 1.0, 200, "alert")], sfx=[dict(at=0.9, src="slashA", vol=0.5)])), "shutter")
shot("h4", "rcStage", lambda r, d: stage([B("wolverine/covers/spidey-vs-wolverine-1.jpg", "They've already met in the comics", ["comics"], label="SPIDER-MAN VS WOLVERINE #1 · 1987", pos="50% 35%")], capAt=0.5, seed=96, stick=dict(
    actors=[A(YEL, None, [K(0.2, x=26, face=1, pose="guard"), K(1.5, x=44, pose="run", dur=0.4), K(1.9, pose="punch")], gear="claws"), A(H("spiderman"), None, [K(0.3, x=74, face=-1, pose="guard"), K(1.95, pose="armsUp", x=82, dur=0.3)])],
    fx=[dict(type="impact", at=1.95, x=60, y=0.8)], sfx=[dict(at=1.95, src="hitA", vol=0.4)])))
shot("h5", "rcStage", lambda r, d: dict(seed=97, tag="MOST AWAITED", beats=[dict(en="The fights fans want most", hl=["most"])], capAt=0.4, stick=dict(
    actors=[A(H("doom"), None, [K(0.2, x=10, face=1, pose="guard")], tone="alert", gear="cape"), A(YEL, None, [K(0.3, x=34, face=-1, pose="guard")], gear="claws"),
            A(YEL, None, [K(0.5, x=66, face=1, pose="guard")], gear="claws"), A(H("spiderman"), None, [K(0.6, x=90, face=-1, pose="guard")])],
    fx=[TXT("VS", 0.4, 22, 1.05, 90, "alert"), TXT("VS", 0.6, 78, 1.05, 90, "alert")])))

# ── close ────────────────────────────────────────────────────────────────
shot("i1", "rcStage", lambda r, d: dict(seed=98, tag="CHARACTER JOURNEY · 01", beats=[dict(en="The first character: Wolverine", hl=["Wolverine"])], capAt=0.4, stick=dict(
    actors=[A(JAMES, None, [K(0.1, x=14, face=1, pose="stand", scale=0.7)]), A(LOGAN, None, [K(0.3, x=38, face=1, pose="guard")], gear="claws"),
            A(OLD, None, [K(0.5, x=62, face=1, pose="stand")], gear="claws", scale=0.88), A(YEL, None, [K(0.7, x=86, face=1, pose="hero")], gear="claws", scale=0.88)],
    sfx=[dict(at=0.1 + i * 0.2, src=["tickA", "tickB", "tickC", "lock"][i], vol=0.3) for i in range(4)])), "flash")
shot("i2", "rcStage", lambda r, d: stage([B(MX("claws"), "Only a small part of Logan's story", ["small"])], capAt=0.3, seed=99))
shot("i3", "rcPlatform", lambda r, d: dict(platform="youtube", tag="FULL VERSION" if YT else "LINK IN BIO", pressAt=99, en="A longer part is on YouTube", hl=["longer"]), "shutter")
if YT:
    shot("i4", "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(W("i4", 0.55)), en="Doomsday Countdown continues…", hl=["continues…"]), "flash")
else:
    # Instagram take: "so subscribe the YouTube channel" · "and follow Danish of All Trades for more"
    shot("i4", "rcPlatform", lambda r, d: dict(platform="youtube", tag="LINK IN BIO", title="SUBSCRIBE", pressAt=r(W("i4", 0.5)), en="Subscribe on YouTube", hl=["YouTube"]), "shutter")
    shot("i5", "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(W("i5", 0.6)), en="Doomsday Countdown continues…", hl=["continues…"]), "flash")

# ── fit the shots to the take ────────────────────────────────────────────
S = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.4
out = []
for i, (key, scene, fn, tr, film) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    props = fn(rel, d)
    if film is not None: props["film"] = film
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

# ── music: Emergent from 35 s, dips under the losses, lift on "doesn't end there" ──
v = lambda k: OFF + C[k]
dips = [(v("b7"), v("b8"), 0.55), (v("d4"), v("e1"), 0.45), (v("f4") - 0.3, v("g1"), 0.18)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
bgm = os.path.join(ROOT, "public/audio/bgm-dd-wolverine.wav")
subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffmpeg"), "-v", "error", "-y", "-ss", "35", "-t", f"{total + 0.5:.2f}", "-i", os.path.join(ROOT, "music/doomsday/sb_emergent.mp3"),
                "-af", f"volume='{expr}':eval=frame,afade=t=in:d=1.0,afade=t=out:st={total - 2.5:.2f}:d=2.8", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-wolverine", seriesTitle="DOOMSDAY COUNTDOWN · CHARACTER JOURNEY", title="Character Journey 01 — Wolverine", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=29, title=["CHARACTER", "JOURNEY"], films=FILMS), transitionSec=TR, shots=out,
             audio=dict(bgm="audio/bgm-dd-wolverine.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-wolverine" + suf), "w"), ensure_ascii=False, indent=1)
print(PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
