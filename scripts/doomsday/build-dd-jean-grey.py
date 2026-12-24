#!/usr/bin/env python3
"""Build Doomsday "Character Journey" episode 02: Jean Grey (vertical Short).

  python3 -I scripts/doomsday/build-dd-jean-grey.py [youtube|instagram]

Voice: public/audio/narration-dd-jean-grey-<yt|ig>.wav (cleaned with scripts/voice/clean_take.py --tight, polished
--enhance --df), laid in exactly as recorded. Shots are fitted to the line starts in
scripts/doomsday/cuts-dd-jean-grey-<platform>.json (Malayalam Whisper per chunk; "w:" keys are word times).
Music: "March of Midnight" (Scott Buckley, CC BY 4.0), placed so its first big entry (18.2 s in the track) lands on
"JEAN GREY!", dipped under X2's sacrifice and the Last Stand death, near-silent on "the story didn't end there".
Sound: the Jean kit (public/audio/sfx/doomsday/jean/), three different deep hits used once each
(JEAN GREY!, PHOENIX!, DOCTOR DOOM), everything else light and varied.
Writes src/data/stories/dd-jean-grey(.timed).json and public/audio/bgm-dd-jean-grey.wav.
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
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-dd-jean-grey-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
KEYS = list(C.keys())
WAV = f"audio/narration-dd-jean-grey-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
J = lambda n: f"jean-grey/{n}"
MX = lambda n: f"xmen-2000/{n}"
X2 = lambda n: f"x2-2003/{n}"
MW = lambda n: f"wolverine/{n}"
JH = lambda n: f"jean-grey/heads/{n}"
HX = lambda n: f"xmen-2000/heads/{n}"
HW = lambda n: f"wolverine/heads/{n}"
FJ = "xmen-2000-long/jean-hearing"
FAMKE, SOPHIE, SADIE, PHX, LOGAN, XAV, CYC = HX("jean"), JH("sophie"), JH("sadie"), JH("phoenix"), HX("logan"), HX("xavier"), HX("cyclops")
SX = lambda n: f"audio/sfx/doomsday/jean/{n}.wav"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

FILMS = ["X-MEN · 2000", "X2 · 2003", "THE LAST STAND · 2006", "DAYS OF FUTURE PAST · 2014", "APOCALYPSE · 2016", "DARK PHOENIX · 2019", "BRAND NEW DAY · 2026", "AVENGERS: DOOMSDAY"]
shots = []
def shot(key, scene, fn, transition=None, film=None, sfx=None):
    shots.append((key, scene, fn, transition, film, sfx))
def stage(beats, **kw):
    return dict(beats=beats, **kw)
def B(media, en="", hl=(), at=None, **kw):
    b = dict(media=media, en=en, hl=list(hl))
    if at is not None: b["at"] = round(at, 2)
    b.update(kw)
    return b

# ── hook: two Jeans ──────────────────────────────────────────────────────
shot("a1", "rcVersus", lambda r, d: dict(phase=0, left=dict(media=FJ, name="JEAN · 2000", belief=""), right=dict(media=J("bnd-close"), name="JEAN · 2026", belief="", pos="80% 30%"),
    en="Which one is the real Jean Grey?", hl=["real"]), sfx=lambda r: [FX(0.1, SX("psy-hum"), 0.3)])
shot("a2", "ddJourneyCard", lambda r, d: dict(chrome=False, danish=True, chip="EPISODE 02 · JEAN GREY", capAt=99), "flash")

# ── cold open: the legend ────────────────────────────────────────────────
shot("b1", "rcStage", lambda r, d: stage([B(FJ, "She can read minds…", ["minds…"], at=0.1), B(J("apoc-face"), at=r(W("b1", 0.5)))], capAt=0.3, seed=60), "flash",
     sfx=lambda r: [FX(0.15, SX("psy-shine"), 0.4)])
shot("b2", "rcStage", lambda r, d: stage([B(X2("jean-lift"), "…crush enemies with a thought", ["thought"])], capAt=0.3, seed=61),
     sfx=lambda r: [FX(0.3, SX("tk-lift"), 0.45)])
shot("b3", "rcStage", lambda r, d: stage([B(J("ls-wild"), "…but she couldn't control the power inside her", ["control"], ml="സ്വന്തം ശക്തിയെ നിയന്ത്രിക്കാൻ കഴിയാതെ")], grief=True, capAt=0.3, seed=62), "smoke",
     sfx=lambda r: [FX(1.4, SX("crack"), 0.35)])
shot("b4", "rcStage", lambda r, d: stage([B(FJ, "A mutant who became the power the world fears", ["fears"], at=0.1),
    B(J("apoc-wings"), at=r(W("b4", 0.38))), B(J("ls-fire"), at=r(W("b4", 0.7)))], capAt=0.3, seed=63), "flash",
     sfx=lambda r: [FX(r(WT["jeangrey"]) - 2.8, SX("riser-t"), 0.35)])
shot("b5", "rcFilmTitle", lambda r, d: dict(title="JEAN GREY", media="jean-grey/ls-face.jpg", tag="TELEPATH · TELEKINETIC · PHOENIX", slamAt=r(WT["jeangrey"]) - 0.05, size=210, fire=True, quiet=True), "flash",
     sfx=lambda r: [FX(r(WT["jeangrey"]) - 0.1, SX("flame"), 0.45), FX(r(WT["jeangrey"]) - 0.05, SX("deep-1"), 0.55)])

# ── X-Men (2000), X2 ─────────────────────────────────────────────────────
shot("c1", "rcStage", lambda r, d: stage([B(FJ, "We first meet her in X-Men", ["X-Men"], label="X-MEN · 2000")], capAt=0.4, seed=64), "smoke", film=0)
shot("c2", "rcStage", lambda r, d: stage([B(MX("cerebro"), "Telepathy", ["Telepathy"], at=0.1, label="TELEPATHY"), B(X2("jean-lift"), "Telekinesis", ["Telekinesis"], at=r(W("c2", 0.45)), label="TELEKINESIS")], capAt=0.3, seed=65), film=0,
     sfx=lambda r: [FX(0.2, SX("psy-hum"), 0.3), FX(r(W("c2", 0.45)) + 0.05, SX("tk-lift"), 0.35)])
shot("c3", "rcStage", lambda r, d: dict(seed=66, tag="X-MEN", beats=[dict(en="Professor X's most powerful student", hl=["powerful"])], capAt=0.4, stick=dict(
    actors=[A(XAV, "PROFESSOR X", [K(0.2, x=24, face=1, pose="sitWave")], gear="chair", scale=0.85), A(FAMKE, "JEAN", [K(0.4, x=58, face=-1, pose="stand"), K(1.6, pose="hero")]),
            A(CYC, None, [K(0.7, x=82, face=-1, pose="stand")], scale=0.78)],
    fx=[dict(type="wave", at=1.6, x=58, y=0.6, r=40, dur=1.0), TXT("TOP STUDENT", 1.8, 50, 1.55, 84)], sfx=[dict(at=1.6, src="shimmer", vol=0.35)])), "shutter", film=0)
shot("c4", "rcStage", lambda r, d: stage([B(X2("jean-walk"), "Read minds · control thoughts", ["minds"], at=0.1, sfx="spark"),
    B(X2("jean-lift"), "Move things with her mind", ["mind"], at=r(WT["c4b"]) - 0.1)], capAt=0.3, seed=67), film=1,
     sfx=lambda r: [FX(r(WT["c4b"]), SX("tk-lift"), 0.35)])
shot("c5", "rcStage", lambda r, d: stage([B(X2("jean-end"), "In X2 she gives her life to save the X-Men", ["life"], label="X2 · 2003", ml="X-Men-നെ രക്ഷിക്കാൻ സ്വന്തം ജീവൻ")], grief=True, capAt=0.4, seed=68, stick=dict(
    actors=[A(FAMKE, "JEAN", [K(0.3, x=50, face=1, pose="stand"), K(1.1, pose="armsUp")])],
    fx=[dict(type="wave", at=1.1, x=50, y=0.5, r=50, dur=1.6)])), "smoke", film=1,
     sfx=lambda r: [FX(r(WT["c5b"]), SX("bloom"), 0.3)])

# ── the Phoenix ──────────────────────────────────────────────────────────
shot("d1", "rcStage", lambda r, d: stage([B(J("x2-lake"), "But her story didn't end there…", ["didn't"])], grief=True, capAt=0.35, seed=69), "smoke", film=1,
     sfx=lambda r: [FX(0.25, SX("heartbeat"), 0.6)])
shot("d2", "rcStage", lambda r, d: stage([B(J("ls-wild"), "Another power was waking inside her", ["waking"], tone="alert")], capAt=0.35, seed=70),
     sfx=lambda r: [FX(r(C["d3"]) - 1.0, SX("rev-dark"), 0.45)])
shot("d3", "rcFilmTitle", lambda r, d: dict(title="PHOENIX", media="jean-grey/apoc-phoenix.jpg", tag="THE PHOENIX FORCE", slamAt=0.35, size=250, fire=True, quiet=True), "flash",
     sfx=lambda r: [FX(0.3, SX("deep-2"), 0.55), FX(0.32, SX("fire"), 0.5)])

# ── The Last Stand ───────────────────────────────────────────────────────
shot("e1", "rcStage", lambda r, d: stage([B(J("ls-fire"), "The Last Stand: Jean comes back", ["back"], label="THE LAST STAND · 2006", tone="alert")], capAt=0.35, seed=71), "shutter", film=2,
     sfx=lambda r: [FX(0.2, SX("flame-b"), 0.3)])
shot("e2", "rcStage", lambda r, d: stage([B(J("ls-face"), "But this is not the Jean we knew", ["not"], tone="alert", stamp="NOT THE SAME", stampAt=1.0)], capAt=0.3, seed=72), film=2,
     sfx=lambda r: [FX(0.5, SX("glitch-b"), 0.3)])
shot("e3", "rcStage", lambda r, d: stage([B(J("ls-alcatraz"), "The Phoenix takes over. She can't control her feelings", ["can't"], tone="alert")], capAt=0.35, seed=73, reticle=True), "flash", film=2,
     sfx=lambda r: [FX(0.4, SX("rumble"), 0.45)])
shot("e4", "rcStage", lambda r, d: stage([B(MW("phoenix"), "Wolverine knows he can't save her", ["can't"])], grief=True, capAt=0.35, seed=74, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=30, face=1, pose="stand"), K(1.2, x=38, pose="walk", dur=0.8), K(2.0, pose="sad")], gear="claws"), A(PHX, "PHOENIX", [K(0.3, x=70, face=-1, pose="armsOut")], tone="alert")])), "smoke", film=2)
shot("e5", "rcStage", lambda r, d: stage([B(MW("jean-death"), "He has to end the one he loved most", ["loved"], ml="സ്വന്തം കൈകൊണ്ട്")], grief=True, capAt=0.35, seed=75), film=2,
     sfx=lambda r: [FX(0.1, SX("heartbeat"), 0.55)])
shot("e6", "rcStage", lambda r, d: dict(seed=76, beats=[dict(en="A hero's greatest strength…", hl=["strength…"])], capAt=0.3, grief=True, stick=dict(
    actors=[A(LOGAN, None, [K(0.1, x=44, face=1, pose="kneel")], gear="claws"), A(FAMKE, None, [K(0.1, x=62, face=-1, pose="fall")], tone="steel")])), "smoke")
shot("e7", "rcStage", lambda r, d: stage([B(MW("logan-grief"), "…becomes his greatest pain", ["pain"])], grief=True, capAt=0.3, seed=77),
     sfx=lambda r: [FX(0.3, SD("sting-b"), 0.35)])

# ── a new timeline ───────────────────────────────────────────────────────
shot("f1", "rcStage", lambda r, d: stage([B(MW("wake1973"), "Days of Future Past: Logan changes the future", ["future"], at=0.1, label="DAYS OF FUTURE PAST · 2014"),
    B(MW("reunion"), "Jean and Cyclops get a new life", ["new"], at=r(WT["f1jean"]) - 0.1)], capAt=0.35, seed=78), "flash", film=3,
     sfx=lambda r: [FX(r(WT["f1jean"]), SX("psy-shine"), 0.35)])
shot("f2", "rcStage", lambda r, d: stage([B(MW("reunion"), "Logan sees the ones he lost, again", ["again"])], capAt=0.35, seed=79, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=22, face=1, pose="stand"), K(1.0, x=34, pose="walk", dur=0.8), K(1.8, pose="armsOut")], gear="claws"),
            A(FAMKE, "JEAN", [K(0.5, x=64, face=-1, pose="stand"), K(1.9, pose="sitWave")]), A(CYC, "CYCLOPS", [K(0.6, x=82, face=-1, pose="stand")], scale=0.9)])), film=3)
shot("f3", "rcCharacter", lambda r, d: dict(seed=80, tag="A NEW JEAN GREY", cards=[dict(media=FJ, name="FAMKE JANSSEN", alias="2000 – 2014", at=0.15),
    dict(media=J("apoc-face"), name="SOPHIE TURNER", alias="2016 – 2019", at=0.9)], en="Then came Sophie Turner's Jean", hl=["Sophie"], capAt=1.5), "shutter", film=4,
     sfx=lambda r: [FX(0.85, SX("flip"), 0.4)])
shot("f4", "rcStage", lambda r, d: stage([B(J("apoc-face"), "In Apocalypse, her true power comes out", ["true"], at=0.1, label="X-MEN: APOCALYPSE · 2016"),
    B(J("apoc-phoenix"), at=r(W("f4", 0.5)), tone="alert")], capAt=0.3, seed=81), "flash", film=4,
     sfx=lambda r: [FX(r(W("f4", 0.5)) - 0.6, SX("riser-b"), 0.3), FX(r(W("f4", 0.5)), SX("flame"), 0.4)])
shot("f5", "rcStage", lambda r, d: stage([B(J("dp-flare"), "In Dark Phoenix, that power changes her life again", ["again"], at=0.1, label="DARK PHOENIX · 2019"),
    B(J("dp-face"), at=r(W("f5", 0.55)))], capAt=0.3, seed=82), "smoke", film=5,
     sfx=lambda r: [FX(0.3, SX("psy-hum"), 0.3), FX(r(W("f5", 0.55)), SX("crack"), 0.3)])
shot("f6", "rcStage", lambda r, d: stage([B(J("dp-tk"), "Jean is not a villain…", ["not"], stamp="NOT A VILLAIN", stampAt=0.55)], capAt=0.25, seed=83), film=5)
shot("f7", "rcStage", lambda r, d: stage([B(J("dp-street"), "…but if her power slips, no one is more dangerous", ["dangerous"], tone="alert")], capAt=0.3, seed=84, reticle=True), "flash", film=5,
     sfx=lambda r: [FX(0.5, SX("rumble"), 0.35)])

# ── the MCU ──────────────────────────────────────────────────────────────
shot("g1", "rcStage", lambda r, d: dict(seed=85, tag="CHAPTER 2", beats=[dict(en="Then a new chapter begins", hl=["new"])], capAt=0.4, stick=dict(
    actors=[A(SOPHIE, None, [K(0.1, x=40, face=1, pose="stand"), K(0.9, x=-20, pose="walk", dur=1.0)]), A(SADIE, "NEW JEAN", [K(1.3, x=120, face=-1, pose="walk"), K(1.3, x=56, pose="walk", dur=1.0), K(2.3, pose="stand")])],
    fx=[TXT("NEW CHAPTER", 1.2, 50, 1.5, 100)], sfx=[dict(at=1.2, src="click", vol=0.3)])), "shutter",
     sfx=lambda r: [FX(0.9, SX("page"), 0.5)])
shot("g2", "rcStage", lambda r, d: stage([B("jean-grey/bnd-poster.jpg", "Spider-Man: Brand New Day", ["Brand"], at=0.1, label="RELEASED · 2026", pos="50% 40%"),
    B(J("bnd-sadie"), "Sadie Sink's Jean Grey enters the MCU", ["MCU"], at=r(W("g2", 0.55)))], capAt=0.35, seed=86), "flash", film=6,
     sfx=lambda r: [FX(r(W("g2", 0.55)), SX("bloom"), 0.35)])
shot("g3", "rcVersus", lambda r, d: dict(phase=0, left=dict(media=FJ, name="X-MEN JEAN", belief=""), right=dict(media=J("bnd-close"), name="MCU JEAN", belief="", pos="80% 30%"),
    en="A brand new version of Jean", hl=["new"]), film=6)
shot("g4", "rcStage", lambda r, d: stage([B(J("bnd-pair"), "A big start for mutants in the MCU", ["mutants"])], capAt=0.35, seed=87), film=6,
     sfx=lambda r: [FX(0.4, SX("psy-shine"), 0.3)])

# ── Doomsday ─────────────────────────────────────────────────────────────
shot("h1", "rcFilmTitle", lambda r, d: dict(title="AVENGERS", title2="DOOMSDAY", media="src/doomsday/p0.jpg", tag="DECEMBER 18 · 2026", slamAt=r(W("h1", 0.45)), size=200), "flash", film=7)
shot("h2", "rcRoster", lambda r, d: dict(tag="WHO'S IN THE WAR", beats=[dict(media="src/avengers/p0.jpg", name="AVENGERS"), dict(media="src/f4/p0.jpg", name="FANTASTIC FOUR"),
    dict(media=MX("team"), name="THE OLD X-MEN"), dict(media="wolverine/heads/doom.png", name="DOCTOR DOOM", alias="THE VILLAIN")],
    beatTimes=[r(WT["avengers"]) + 0.05, r(WT["f4"]), r(WT["xmen"]), r(WT["doom"])]), film=7,
     sfx=lambda r: [FX(r(WT["doom"]) - 0.02, SX("deep-3"), 0.5)])
shot("h3", "rcStage", lambda r, d: dict(seed=88, tag="THE BIG WAR", beats=[dict(en="How much will her power matter in this war?", hl=["matter"])], capAt=0.4, stick=dict(
    actors=[A(HW("doom"), "DOOM", [K(0.2, x=84, face=-1, pose="armsOut")], tone="alert", gear="cape"), A(SADIE, "JEAN", [K(0.3, x=40, face=1, pose="stand"), K(1.5, pose="armsUp")]),
            A(HW("spiderman"), None, [K(0.5, x=14, face=1, pose="guard")], scale=0.8)],
    fx=[dict(type="wave", at=1.5, x=40, y=0.6, r=60, dur=1.0), dict(type="beam", at=1.6, dur=0.5, **{"from": [44, 0.6], "to": [80, 0.6]}, tone="green")],
    sfx=[dict(at=1.5, src="swell", vol=0.4)])), "shutter")
shot("h4", "rcStage", lambda r, d: dict(seed=89, tag="WHICH JEAN?", beats=[dict(en="Which Jean Grey will we see?", hl=["Which"])], capAt=0.4, stick=dict(
    actors=[A(FAMKE, None, [K(0.2, x=18, face=1, pose="stand")]), A(SOPHIE, None, [K(0.4, x=50, face=1, pose="stand")]), A(SADIE, None, [K(0.6, x=82, face=-1, pose="stand")])],
    fx=[TXT("?", 1.3, 50, 1.3, 170)], sfx=[dict(at=0.2, src="tickA", vol=0.3), dict(at=0.4, src="tickB", vol=0.3), dict(at=0.6, src="tickC", vol=0.3), dict(at=1.3, src="click", vol=0.35)])), "flash")
shot("h5", "rcRoster", lambda r, d: dict(tag="THE OPTIONS", beats=[dict(media=FJ, name="X-MEN JEAN", alias="THE ORIGINAL"), dict(media=J("bnd-jean"), name="MCU JEAN", alias="BRAND NEW DAY"),
    dict(media=J("dp-rebirth"), name="ANOTHER ONE?", alias="FROM THE MULTIVERSE")], beatTimes=[0.3, r(WT["which-bnd"]), r(WT["which-other"])]))
shot("h6", "rcStage", lambda r, d: stage([B(J("apoc-wings"), "How will the MCU show the Phoenix?", ["Phoenix?"], tone="alert")], capAt=0.35, seed=90), "flash",
     sfx=lambda r: [FX(0.3, SX("flame-b"), 0.35)])
shot("h7", "rcStage", lambda r, d: stage([B(J("dp-rebirth"), "We'll have to wait and see!", ["wait"])], capAt=0.3, seed=91),
     sfx=lambda r: [FX(0.6, SD("clock-tick"), 0.4), FX(1.6, SD("clock-tock"), 0.4)])

# ── finale ───────────────────────────────────────────────────────────────
shot("i1", "rcStage", lambda r, d: stage([B(FJ, "Whatever happens, Jean Grey…", ["Jean"], at=0.1), B(J("apoc-face"), at=r(W("i1", 0.4))), B(J("bnd-close"), at=r(WT["i1jean"]))], capAt=0.3, seed=92), "flash",
     sfx=lambda r: [FX(0.1, SX("riser-s"), 0.3)])
shot("i2", "rcStage", lambda r, d: stage([B(J("ls-face"), "…isn't just a mutant", ["mutant"], tone="alert")], capAt=0.25, seed=93))
shot("i3", "rcStage", lambda r, d: stage([B(J("apoc-wings"), "She is a legend!", ["legend!"], ml="അവൾ ഒരു LEGEND ആണ്!", tone="alert", stamp="LEGEND", stampAt=r(WT["legend"]) - 0.1)], capAt=0.25, seed=94), "flash")
shot("i4", "rcFilmTitle", lambda r, d: dict(title="JEAN GREY", title2="THE PHOENIX", media="jean-grey/apoc-wings.jpg", tag="CHARACTER JOURNEY · 02", slamAt=0.3, slam2At=r(WT["thephoenix"]), size=200, size2=150, fire=True, quiet=True), "flash",
     sfx=lambda r: [FX(0.25, SX("flame"), 0.4), FX(r(WT["thephoenix"]), SX("fire"), 0.5)])
shot("i5", "ddSeriesCard", lambda r, d: dict(chrome=False, chip="CHARACTER JOURNEY · 02", en="Doomsday Countdown continues…", hl=["continues…"], capAt=0.4), "flash")
shot("i6", "rcStage", lambda r, d: dict(seed=95, tag="NEXT VIDEO", beats=[dict(en="Famke, Sophie or Sadie? Comment your Jean!", hl=["Comment"])], capAt=0.3, stick=dict(
    actors=[A(FAMKE, "FAMKE", [K(0.2, x=18, face=1, pose="sitWave")]), A(SOPHIE, "SOPHIE", [K(0.35, x=50, face=1, pose="stand")]), A(SADIE, "SADIE", [K(0.5, x=82, face=-1, pose="sitWave")])],
    fx=[TXT("COMMENT", 1.0, 50, 1.45, 110)], sfx=[dict(at=1.0, src="click", vol=0.35)])), "shutter")
shot("i7", "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(W("i7", 0.5)), en="Thank you for watching!", hl=["Thank"]), "flash")

# ── fit the shots to the take ────────────────────────────────────────────
S = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.4
out = []
for i, (key, scene, fn, tr, film, sfx) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    props = fn(rel, d)
    if film is not None: props["film"] = film
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

# ── music: March of Midnight, its first big entry (18.2 s) on "JEAN GREY!" ──
v = lambda k: OFF + C[k]
DROP = 18.2
lead = OFF + WT["jeangrey"] - DROP          # > 0: the track starts this late
dips = [(v("c5"), v("d1"), 0.4), (v("d1"), v("d3") - 0.4, 0.12), (v("e4") - 0.3, v("f1"), 0.22), (v("h7"), v("i1"), 0.55)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
bgm = os.path.join(ROOT, "public/audio/bgm-dd-jean-grey.wav")
pre = f"adelay={int(lead * 1000)}:all=1," if lead > 0 else ""
ss = ["-ss", f"{-lead:.3f}"] if lead < 0 else []
subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffmpeg"), "-v", "error", "-y", *ss, "-i", os.path.join(ROOT, "music/doomsday/sb_marchofmidnight.mp3"),
                "-af", f"{pre}volume='{expr}':eval=frame,afade=t=in:st={max(0, lead):.2f}:d=1.2,afade=t=out:st={total - 2.5:.2f}:d=2.8,atrim=0:{total + 0.5:.2f}", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-jean-grey", seriesTitle="DOOMSDAY COUNTDOWN · CHARACTER JOURNEY", title="Character Journey 02 — Jean Grey", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=27, title=["CHARACTER", "JOURNEY"], films=FILMS), transitionSec=TR, shots=out,
             audio=dict(bgm="audio/bgm-dd-jean-grey.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-jean-grey" + suf), "w"), ensure_ascii=False, indent=1)
print(PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "music lead %.2f s" % lead)
for (key, scene, *_), s0, sh in zip(shots, S, out):
    print(f"  {key} {scene:13s} {s0:7.2f} {sh['durationSec']:5.2f}")
