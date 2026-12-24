#!/usr/bin/env python3
"""Build Doomsday Countdown recap episode 02: X2: X-Men United (vertical Short).

  python3 -I scripts/doomsday/build-dd-x2-2003.py [youtube|instagram]

The cleaned take (public/audio/narration-dd-x2-2003-<yt|ig>.wav) is laid in exactly as recorded; shots are fitted to the
line starts in scripts/doomsday/cuts-dd-x2-2003-<platform>.json (every boundary a quiet dip, checked with Malayalam Whisper).
Word times inside lines ("w:<name>" keys) are quiet dips between the words. Also writes the music bed ("Juggernaut",
Scott Buckley, CC BY 4.0) with its drum entry on the X2 title slam and a dip under Jean's sacrifice.
Writes src/data/stories/dd-x2-2003(.timed).json.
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
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-dd-x2-2003-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
KEYS = list(C.keys())
WAV = f"audio/narration-dd-x2-2003-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.35

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
H = lambda n: f"x2-2003/heads/{n}"
HX = lambda n: f"xmen-2000/heads/{n}"
M = lambda n: f"x2-2003/{n}"
ML = lambda n: f"xmen-2000-long/{n}"
MW = lambda n: f"wolverine/{n}"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
def B(media, en="", hl=(), at=None, **kw):
    b = dict(media=media, en=en, hl=list(hl))
    if at is not None: b["at"] = round(at, 2)
    b.update(kw)
    return b
stage = lambda beats, **kw: dict(beats=beats, **kw)
LOGAN, MAG, XAV, STORM, JEAN, CYC, ROGUE, MYST = (HX(n) for n in ("logan", "magneto", "xavier", "storm", "jean", "cyclops", "rogue", "mystique"))
STRY, NC, ICE, PYRO, DS = (H(n) for n in ("stryker", "nightcrawler", "iceman", "pyro", "deathstrike"))

shots = []
def shot(key, scene, fn, transition=None):
    shots.append((key, scene, fn, transition))

# ── intro: the watch list, film 2 ────────────────────────────────────────
shot("a1", "ddSeriesCard", lambda r, d: dict(chrome=False, chip="MARVEL'S WATCH LIST", en="Watch these before Doomsday", hl=["Doomsday"], capAt=1.6))
shot("a2", "rcProgress", lambda r, d: dict(done=1, en="Film 1 recap: done. Now film 2", hl=["film 2"], tickAt=r(WT["done"])), "smoke")
shot("a3", "rcEpisode", lambda r, d: dict(n=2, kind="FULL MOVIE RECAP", en=""), "shutter")

# ── the hook ─────────────────────────────────────────────────────────────
crowd = [12, 27, 42, 58, 73, 88]
shot("b1", "rcStage", lambda r, d: stage([B(M("stryker"), "One man's plan: erase every mutant", ["erase"], label="ONE MAN'S PLAN", tone="alert")], capAt=0.5, seed=60, stick=dict(h=175,
    actors=[A(None, None, [K(0.3 + i * 0.07, x=x, face=1 if i % 2 else -1, pose="stand"), K(2.0 + abs(i - 2.5) * 0.15, pose="hit", tone="alert"), K(2.5 + abs(i - 2.5) * 0.15, pose="fall", o=0.0, dur=0.6)], tone="steel") for i, x in enumerate(crowd)],
    fx=[dict(type="wave", at=2.0, x=50, y=0.6, r=60, dur=1.0, tone="alert")], sfx=[dict(at=2.0, src="glitch", vol=0.35)])), "flash")
shot("b2", "rcStage", lambda r, d: stage([B(M("team-pose"), "To stop it, the X-Men…", ["X-Men…"], at=0.1),
    B(M("magneto-helm"), "…must team up with Magneto!", ["Magneto!"], ml="ഏറ്റവും വലിയ ശത്രുവിനോടൊപ്പം", at=r(WT["magneto"]) - 0.1, tone="alert")], capAt=0.4, seed=61, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=-12, face=1, pose="walk"), K(0.2, x=22, pose="walk", dur=1.4), K(1.7, pose="guard"), K(r(WT["magneto"]) + 2.0, x=40, pose="reach", dur=0.6)], gear="claws"),
            A(MAG, "MAGNETO", [K(r(WT["magneto"]) - 0.3, x=112, face=-1, pose="walk"), K(r(WT["magneto"]) - 0.3, x=78, pose="walk", dur=1.2), K(r(WT["magneto"]) + 1.0, pose="guard"),
                               K(r(WT["magneto"]) + 2.0, x=60, pose="reach", dur=0.6)], gear="cape", tone="alert")],
    fx=[TXT("ENEMIES", r(WT["magneto"]) + 0.3, 50, 1.55, 80, "alert", until=r(WT["magneto"]) + 1.9), TXT("UNITED", r(WT["magneto"]) + 2.6, 50, 1.55, 110),
        dict(type="impact", at=r(WT["magneto"]) + 2.6, x=50, y=0.75)],
    sfx=[dict(at=r(WT["magneto"]) + 2.6, src="hitB", vol=0.4)])), "shutter")
shot("b3", "rcFilmTitle", lambda r, d: dict(title="X2", media="intro/list-02.jpg", tag="X-MEN UNITED · 2003", slamAt=max(0.3, r(WT["x2"]) - 0.05), size=300), "flash")

# ── the story ────────────────────────────────────────────────────────────
shot("c1", "rcStage", lambda r, d: stage([B(M("nc-hall"), "Nightcrawler, a mutant…", ["Nightcrawler,"], at=0.1, label="NIGHTCRAWLER", sfx="whooshB"),
    B(M("wh-seal"), "…breaks into the White House", ["White House"], at=r(WT["whitehouse"]) - 0.1),
    B(M("nc-dagger"), "and attacks the US President", ["President"], at=r(WT["president"]) - 0.1, tone="alert", sfx="slashA")], capAt=0.3, seed=62), "flash")
shot("c2", "rcStage", lambda r, d: stage([B(M("fear"), "Human fear of mutants grows", ["fear"], label="AFTER THE ATTACK")], capAt=0.3, seed=63, stick=dict(h=180,
    actors=[A(NC, None, [K(0.3, x=78, face=-1, pose="stand", scale=0.9)])] +
           [A(None, None, [K(0.2 + i * 0.1, x=x, face=1, pose="stand"), K(1.1 + i * 0.12, x=x - 10, pose="hit", dur=0.5)], tone="steel", scale=0.85) for i, x in enumerate([22, 38, 54])],
    fx=[TXT("FEAR", 1.1, 40, 1.5, 96, "alert")], sfx=[dict(at=1.1, src="tickC", vol=0.35)])), "smoke")
shot("c3", "rcStage", lambda r, d: stage([B(M("man-heli"), "William Stryker attacks Xavier's school", ["Stryker"], at=0.1, label="WILLIAM STRYKER", tone="alert"),
    B(M("man-raid"), "Mutants are captured", ["captured"], at=r(WT["captured"]) - 0.1)], capAt=0.4, seed=64, stick=dict(
    actors=[A(STRY, "STRYKER", [K(0.3, x=20, face=1, pose="stand")], tone="alert"),
            A(None, None, [K(0.4, x=40, face=1, pose="guard")], tone="steel", scale=0.85), A(None, None, [K(0.5, x=52, face=1, pose="guard")], tone="steel", scale=0.85),
            A(None, None, [K(0.3, x=82, face=-1, pose="stand", scale=0.7), K(r(WT["captured"]), pose="hit"), K(r(WT["captured"]) + 0.4, pose="kneel")], scale=0.7),
            A(None, None, [K(0.3, x=94, face=-1, pose="stand", scale=0.7), K(r(WT["captured"]) + 0.15, pose="hit"), K(r(WT["captured"]) + 0.55, pose="kneel")], scale=0.7)],
    fx=[dict(type="bars", x=88, n=5, at=r(WT["captured"]) + 0.3, dir=-1)], sfx=[dict(at=r(WT["captured"]) + 0.3, src="lock", vol=0.4)])), "shutter")
four = [(LOGAN, "WOLVERINE", "claws"), (ROGUE, "ROGUE", None), (ICE, "ICEMAN", None), (PYRO, "PYRO", None)]
shot("c4", "rcStage", lambda r, d: stage([B(M("escape-kids"), "But four of them escape", ["escape"], label="THE ESCAPE")], capAt=0.4, seed=65, stick=dict(
    actors=[A(hd, nm, [K(0.25 + i * 0.35, x=12 + i * 25, face=1, pose="stand"), K(2.9 + i * 0.12, pose="run"), K(3.1 + i * 0.12, x=118 + i * 6, pose="run", dur=1.5)], gear=g, scale=0.88) for i, (hd, nm, g) in enumerate(four)],
    sfx=[dict(at=0.25 + i * 0.35, src=["tickA", "tickB", "tickC", "lock"][i], vol=0.3) for i in range(4)] + [dict(at=2.9, src="whooshA", vol=0.3)])), "flash")
xm = [(XAV, "chair"), (STORM, None), (CYC, None), (JEAN, None)]
shot("c5", "rcStage", lambda r, d: dict(seed=66, tag="NOW", beats=[dict(en="A bigger problem for the X-Men", hl=["bigger"])], capAt=0.3, stick=dict(
    actors=[A(hd, None, [K(0.1 + i * 0.1, x=14 + i * 24, face=1 if i < 2 else -1, pose="sit" if g else "stand"), K(1.0, pose="sitReach" if g else "armsUp")], gear=g, scale=0.85) for i, (hd, g) in enumerate(xm)],
    fx=[TXT("!", 0.9, 50, 1.35, 190, "alert")], sfx=[dict(at=0.9, src="stingB", vol=0.45)])), "shutter")
row = [14, 32, 50, 68, 86]
shot("c6", "rcPlan", lambda r, d: dict(tag="STRYKER'S REAL PLAN", steps=[dict(media=M("cerebro-x"), label="PROFESSOR X"), dict(media=M("magneto-cerebro"), label="CEREBRO")], after="EVERY MUTANT · AT ONCE",
    en="Use Xavier to kill every mutant", hl=["every"], ml="ഒരേസമയം", at1=0.2, at2=r(WT["xavier"]), at3=r(WT["atonce"]), stick=dict(h=175, at=0.3,
    actors=[A(None, None, [K(0.4 + i * 0.08, x=x, face=1 if i % 2 == 0 else -1, pose="stand"), K(r(WT["atonce"]) + 0.1 + abs(i - 2) * 0.1, pose="hit", tone="alert"), K(r(WT["atonce"]) + 0.6 + abs(i - 2) * 0.1, pose="fall", dur=0.4)], tone="steel") for i, x in enumerate(row)],
    fx=[dict(type="wave", at=r(WT["atonce"]), x=50, y=1.6, r=62, dur=1.1, tone="alert")])), "smoke")

# ── Magneto ──────────────────────────────────────────────────────────────
shot("d1", "rcStage", lambda r, d: stage([B(M("prison-blood"), "Magneto escapes his plastic prison", ["escapes"], at=0.1, label="MAGNETO + MYSTIQUE", sfx="glitch"),
    B(M("prison-escape"), "Magneto & Mystique are free", ["free"], at=r(W("d1", 0.55)))], capAt=0.3, seed=67), "flash")
shot("d2", "rcStage", lambda r, d: stage([B(ML("chess"), "Jailed at the end of film 1", ["film 1"], at=0.1, label="X-MEN · 2000 · ENDING"),
    B(M("magneto-walk"), "This is where they broke out", ["broke out"], at=r(WT["brokeout"]) - 0.1, label="X2 · 2003")], capAt=0.4, seed=68), "smoke")
shot("d3", "rcStage", lambda r, d: stage([B(M("cerebro-x"), "To save Xavier and every mutant…", ["save"], at=0.1),
    B(M("team-pose"), "…X-Men join hands with Magneto", ["Magneto"], at=r(WT["kaikorkk"]) - 0.1)], capAt=0.4, seed=69, stick=dict(
    actors=[A(STORM, None, [K(0.2, x=10, face=1, pose="stand")], scale=0.8), A(LOGAN, None, [K(0.3, x=28, face=1, pose="guard")], gear="claws"),
            A(MAG, None, [K(0.4, x=74, face=-1, pose="stand"), K(r(WT["kaikorkk"]), x=54, pose="reach", dur=0.6)], gear="cape", tone="alert"),
            A(MYST, None, [K(0.5, x=90, face=-1, pose="stand")], scale=0.8)],
    fx=[TXT("ALLIES", r(WT["kaikorkk"]) + 0.5, 42, 1.55, 100), dict(type="impact", at=r(WT["kaikorkk"]) + 0.5, x=42, y=0.75)],
    sfx=[dict(at=r(WT["kaikorkk"]) + 0.5, src="hitA", vol=0.4)])), "shutter")

# ── Wolverine's past ─────────────────────────────────────────────────────
shot("e1", "rcStage", lambda r, d: stage([B(M("logan-alkali"), "Wolverine finds the truth about his past", ["truth"], label="ALKALI LAKE")], grief=True, capAt=0.3, seed=70), "smoke")
shot("e2", "rcStage", lambda r, d: stage([B(M("weaponx"), "Metal bonded to his bones", ["Metal"], at=0.1, label="WEAPON X"),
    B(M("claws-blood"), "His memories wiped", ["memories"], at=r(WT["memories"]) - 0.1, sfx="glitch"),
    B(M("stryker-grab"), "Stryker was behind it all", ["Stryker"], at=r(WT["behind"]) - 0.1, tone="alert", stamp="STRYKER", stampAt=round(r(W("e2", 0.82)) - r(WT["behind"]) + 0.1, 2))],
    capAt=0.3, seed=71), "flash")
shot("e3", "rcStage", lambda r, d: stage([B(M("deathstrike"), "X-Men + Magneto fight back", ["fight"], at=0.1, label="LADY DEATHSTRIKE"), B(M("ds-fight"), at=r(W("e3", 0.5)))], capAt=0.3, seed=72, stick=dict(
    actors=[A(LOGAN, "LOGAN", [K(0.2, x=26, face=1, pose="guard"), K(1.1, x=42, pose="run", dur=0.4), K(1.5, pose="punch"), K(1.9, x=30, pose="hit", dur=0.4), K(2.6, x=46, pose="run", dur=0.4), K(3.0, pose="punch"), K(3.5, pose="hero")], gear="claws"),
            A(DS, "DEATHSTRIKE", [K(0.3, x=74, face=-1, pose="guard"), K(1.55, pose="punch"), K(3.05, pose="hit"), K(3.4, x=74, pose="fall", dur=0.4)], gear="claws", tone="alert")],
    fx=[dict(type="impact", at=1.55, x=50, y=0.8, tone="alert"), dict(type="impact", at=3.05, x=62, y=0.75)],
    sfx=[dict(at=1.55, src="slashA", vol=0.4), dict(at=3.05, src="slashB", vol=0.4)])), "shutter")

# ── Jean ─────────────────────────────────────────────────────────────────
shot("f1", "rcStage", lambda r, d: stage([B(M("dam"), "Then the dam breaks", ["dam"], at=0.1, label="ALKALI LAKE DAM", sfx="whooshD"),
    B(M("jean-walk"), "Jean makes a huge sacrifice", ["sacrifice"], at=r(W("f1", 0.45)))], grief=True, capAt=0.3, seed=73), "smoke")
shot("f2", "rcStage", lambda r, d: stage([B(M("jean-lift"), "Her power saves the X-Men", ["saves"], at=0.1, label="JEAN GREY"),
    B(M("jean-end"), "…and she vanishes under the water", ["vanishes"], ml="വെള്ളത്തിനടിയിൽ", at=r(WT["water"]) - 0.1)], grief=True, capAt=0.3, seed=74), "smoke")

# ── close ────────────────────────────────────────────────────────────────
shot("g1", "rcProgress", lambda r, d: dict(done=2, en="That was X2", hl=["X2"], tickAt=0.6), "flash")
shot("g2", "rcStage", lambda r, d: dict(seed=75, tag="SHORT VERSION", beats=[dict(en="A longer version comes tonight", hl=["longer"])], capAt=r(W("g2", 0.55)), stick=dict(
    actors=[A(LOGAN, None, [K(0.1, x=22, face=1, pose="hero")], gear="claws"), A(JEAN, None, [K(0.25, x=78, face=-1, pose="stand")])],
    fx=[TXT("SHORT", 0.3, 50, 1.45, 90, "steel", until=r(W("g2", 0.5))), dict(type="clock", at=r(W("g2", 0.55)), x=50, y=0.85, r=0.3)],
    sfx=[dict(at=r(W("g2", 0.55)), src="tickA", vol=0.35)])), "shutter")
shot("g3", "rcPlatform", lambda r, d: dict(platform="youtube", tag="FULL RECAP · TONIGHT" if YT else "LINK IN BIO", title="SUBSCRIBE", pressAt=r(WT["subscribe"]),
    en="On our YouTube channel tonight" if YT else "On YouTube tonight · link in bio", hl=["tonight"]), "flash")
names = [(LOGAN, "claws"), (XAV, "chair"), (MAG, "cape"), (JEAN, None), (NC, None)]
shot("g5", "rcStage", lambda r, d: dict(seed=76, tag="MORE RECAPS · CHARACTER JOURNEYS", beats=[dict(en="More recaps & character journeys", hl=["journeys"])], capAt=0.4, stick=dict(h=215,
    actors=[A(hd, None, [K(0.3 + i * 0.35, x=10 + i * 20, face=1 if i < 3 else -1, pose="hero" if i % 2 == 0 else "stand")], gear=g, tone="alert" if hd == MAG else None) for i, (hd, g) in enumerate(names)],
    sfx=[dict(at=0.3 + i * 0.35, src=["tickA", "tickB", "tickC", "click", "lock"][i], vol=0.3) for i in range(5)])), "smoke")
shot("h1", "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(W("h1", 0.5)), en="Comment: which character next?", hl=["Comment:"]), "flash")

# ── fit the shots to the take ────────────────────────────────────────────
S = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.2
out = []
for i, (key, scene, fn, tr) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    sh = dict(scene=scene, durationSec=d, props=fn(rel, d), narration="")
    if tr: sh["transition"] = tr
    out.append(sh)

# ── music: Juggernaut from 7.43 s so its drum entry (32.4 s) lands on the X2 slam; dip under Jean ──
v = lambda k: OFF + C[k]
MSTART = 32.4 - (OFF + WT["x2"])
dips = [(v("f1"), v("g1") - 0.2, 0.5)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
bgm = os.path.join(ROOT, "public/audio/bgm-dd-x2-2003.wav")
subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffmpeg"), "-v", "error", "-y", "-ss", f"{MSTART:.3f}", "-t", f"{total + 0.5:.2f}", "-i", os.path.join(ROOT, "music/doomsday/Juggernaut.mp3"),
                "-af", f"volume='{expr}':eval=frame,afade=t=in:d=1.0,afade=t=out:st={total - 2.5:.2f}:d=2.8", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-x2-2003", seriesTitle="DOOMSDAY COUNTDOWN", title="X2: X-Men United (2003) — Full Movie Recap", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=28, tag="EP 02 · X2 (2003) · PHASE 1"), transitionSec=TR, shots=out,
             audio=dict(bgm="audio/bgm-dd-x2-2003.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-x2-2003" + suf), "w"), ensure_ascii=False, indent=1)
print(PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
for (k, *_), s, st in zip(shots, out, S): print("%-4s %-13s start %6.2f dur %5.2f" % (k, s["scene"], st, s["durationSec"]))
