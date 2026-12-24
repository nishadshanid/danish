#!/usr/bin/env python3
"""Build the story for Doomsday episode 01 (X-Men 2000 recap) on the recorded voice.

  python3 -I scripts/doomsday/build-dd-xmen-2000.py [youtube|instagram]

The take is spoken almost without pauses, so the voice is laid in exactly as recorded (no cuts, no moves, no stretch)
and the shots are fitted to it: scripts/doomsday/cuts-dd-xmen-2000-<platform>.json holds where each line starts in the
cleaned take (public/audio/narration-dd-xmen-2000-<yt|ig>.wav), found by ear-checks with Whisper + energy dips.
Writes src/data/stories/dd-xmen-2000.json and .timed.json (same content) for that platform.
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

PLAT = sys.argv[1] if len(sys.argv) > 1 else "youtube"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
C = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-dd-xmen-2000-{PLAT}.json")))
WAV = f"audio/narration-dd-xmen-2000-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.3   # voice offset in the video; picture leads the line; transition
W = dict(C)                      # word times inside lines (take seconds)
W.update(json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-dd-xmen-2000-{PLAT}.json"))).get("_words", {}) if False else {})
X = lambda k: C[k]
H = lambda n: f"xmen-2000/heads/{n}"
M = lambda n: f"xmen-2000/{n}"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=H(head) if head else None, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)

shots = []   # (start key, scene, props builder(rel, dur), transition)
def shot(key, scene, fn, transition=None, narr=""):
    shots.append((key, scene, fn, transition, narr))

# extra word times (take seconds) picked from energy dips; instagram cuts file may override them under "w:<name>"
WT = {"days": 1.2, "line2": X("2"), "fifteen": 8.05, "xmen": 17.97, "gift": 26.2, "curse": 27.0, "erikname": 38.27, "metal": 43.01,
      "magneto": 46.2, "logan": 49.1, "rogue": 50.66, "cyclops": 74.34, "jean": 75.16, "storm": 76.07, "neveraccept": 83.6,
      "liberty2": 105.0, "failed": 107.2, "subscribe": 115.6, "characters": 119.6, "wolverine": 124.5, "sub2": 131.6}
WT.update({k[2:]: v for k, v in C.items() if k.startswith("w:")})

shot("1", "ddSeriesCard", lambda r, d: dict(chrome=False, chip="30 DAYS LEFT", en="So much to watch", hl=["So much"], capAt=r(WT["line2"]) + 0.15))
shot("3", "rcWall", lambda r, d: dict(en="Marvel made a shortlist", hl=["shortlist"]), "smoke")
shot("3b", "rcProgress", lambda r, d: dict(done=0, en="15 movies & series", hl=["15"], tickAt=99), "shutter")
shot("4", "rcStage", lambda r, d: dict(tag="NO TIME TO WATCH?", beats=[dict(en="This video is for you", hl=["you"])], capAt=1.3, stick=dict(
    actors=[],
    fx=[dict(type="image", src="doomsday/danish-doom.png", at=0.2, x=50, h=1.45, w=0.593),
        dict(type="clock", at=0.5, x=84, y=0.8, r=0.28), dict(type="text", text="?", at=1.7, x=17, y=0.85, size=220)],
    sfx=[dict(at=0.5, src="tickA", vol=0.35), dict(at=1.7, src="click", vol=0.35)])), "smoke")
shot("5a", "rcEpisode", lambda r, d: dict(n=1, kind="FULL MOVIE RECAP", en=""), "shutter")
shot("5b", "rcFilmTitle", lambda r, d: dict(title="X-MEN", media="intro/list-01.jpg", tag="2000", slamAt=max(0.35, r(WT["xmen"]) - 0.1)), "flash")
shot("6", "rcStage", lambda r, d: dict(beats=[dict(media=M("team"), en="People with powers", hl=["powers"])], capAt=0.5, seed=31), "smoke")
shot("7a", "rcStage", lambda r, d: dict(seed=32, capSize=64, beats=[
    dict(media=M("cerebro"), at=0.1, label="PROFESSOR X", en="Read minds", hl=["minds"]),
    dict(media=M("storm-power"), at=r(X("7b")) - 0.1, label="STORM", en="Control weather", hl=["weather"]),
    dict(media=M("claws"), at=r(X("7c")) - 0.1, label="WOLVERINE", en="Body as a weapon", hl=["weapon"])]))
shot("8", "rcStage", lambda r, d: dict(seed=33, beats=[dict(en="Gift or curse?", ml="അനുഗ്രഹമോ ശാപമോ?", hl=["Gift", "curse", "അനുഗ്രഹമോ", "ശാപമോ"])], capAt=0.5, stick=dict(
    actors=[A("rogue", None, [K(0.15, x=50, face=1, pose="stand"), K(r(WT["gift"]) - 0.2, pose="shrug")])],
    fx=[dict(type="split", at=0.15, x=50, top=1.42), dict(type="text", text="GIFT", at=r(WT["gift"]) - 0.1, x=22, y=1.2, size=96),
        dict(type="text", text="CURSE", at=r(WT["curse"]) - 0.1, x=78, y=1.2, size=96, tone="alert")],
    sfx=[dict(at=r(WT["gift"]) - 0.1, src="click", vol=0.35), dict(at=r(WT["curse"]) - 0.1, src="glitch", vol=0.3)])), "shutter")
shot("9", "rcHook", lambda r, d: dict(media="intro/list-01.jpg", label="X-MEN", sub="2000", en="The story of X-Men", hl=["X-Men"], askAt=99), "flash")
shot("10", "rcStage", lambda r, d: dict(seed=34, beats=[dict(media=M("camp"), en="World War II", hl=["War"])], year={"from": 2000, "to": 1944, "at": 0.4, "len": 1.2}, capAt=1.4), "smoke")
shot("11", "rcStage", lambda r, d: dict(seed=35, beats=[dict(media=M("erik"), label="TORN FROM HIS PARENTS", en="Erik Lehnsherr", hl=["Erik"])], capAt=r(WT["erikname"]) - 0.1))
shot("12", "rcStage", lambda r, d: dict(seed=36, tag="HIS POWER WAKES", beats=[dict(media=M("gate"), label="THE GATES BEND", en="He controls metal", hl=["metal"], sfx="glitch")], capAt=r(WT["metal"]) - 0.1, stick=dict(
    actors=[A(None, None, [K(0.3, x=22, face=1, pose="reach"), K(0.7, x=8, pose="walk", dur=1.5), K(2.2, pose="reach"), K(2.7, pose="hit"), K(3.6, pose="stand")], tone="steel"),
            A(None, None, [K(0.35, x=38, face=1, pose="reach"), K(0.7, x=24, pose="walk", dur=1.5), K(2.2, pose="reach"), K(2.9, pose="hit"), K(3.8, pose="stand")], tone="steel"),
            A("erik", "ERIK", [K(0.25, x=56, face=1, pose="reach2"), K(0.7, x=42, pose="reach2", dur=1.5), K(4.4, pose="kneel")], scale=0.8)],
    fx=[dict(type="bars", x=72, n=6, at=2.2, dir=-1), dict(type="wave", at=2.2, x=50, y=0.6, r=30, dur=1.0)], sfx=[dict(at=2.2, src="swell", vol=0.4)])))
shot("13", "rcStage", lambda r, d: dict(seed=37, tag="YEARS LATER", beats=[dict(en="Erik becomes Magneto", hl=["Magneto"], tone="alert")], capAt=r(WT["magneto"]), stick=dict(
    actors=[A("erik", None, [K(0.15, x=50, face=1, pose="stand", scale=0.72), K(r(WT["magneto"]) - 0.35, head=H("magneto"), scale=1.0, gear="cape", tone="alert", pose="hero")])],
    fx=[dict(type="wave", at=r(WT["magneto"]) - 0.2, x=50, y=0.7, r=45, dur=0.9, tone="alert")],
    sfx=[dict(at=r(WT["magneto"]) - 0.25, src="slam", vol=0.5)])), "shutter")
shot("14", "rcCharacter", lambda r, d: dict(seed=38, tag="NOW, THE STORY", cards=[
    dict(media=M("cage"), name="LOGAN", alias="WOLVERINE", at=max(0.2, r(WT["logan"]) - 0.3), pos="50% 30%"),
    dict(media=M("rogue"), name="ROGUE", alias="A RUNAWAY", at=r(WT["rogue"]) - 0.3)]), "smoke")
shot("15a", "rcStage", lambda r, d: dict(seed=39, beats=[
    dict(media=M("heal"), at=0.1, label="LOGAN", en="Heals fast", hl=["Heals"]),
    dict(media=M("claws"), at=r(X("15b")) - 0.1, label="LOGAN", en="Metal claws", hl=["claws"], sfx="slam")]))
shot("16", "rcStage", lambda r, d: dict(seed=40, beats=[dict(media=M("rogue-touch"), label="ONE TOUCH", en="Rogue absorbs power", hl=["absorbs"])], capAt=1.6, stick=dict(
    actors=[A("rogue", "ROGUE", [K(0.3, x=34, face=1, pose="stand"), K(0.8, pose="reach"), K(3.0, pose="hit"), K(3.9, pose="stand")]),
            A(None, None, [K(0.4, x=58, face=-1, pose="stand"), K(1.3, pose="hit", tone="alert"), K(2.6, pose="fall", dur=0.45)], tone="steel")],
    fx=[dict(type="drain", at=1.1, dur=1.7, **{"from": [55, 0.62], "to": [44, 0.62]}, tone="alert")],
    sfx=[dict(at=1.1, src="glitch", vol=0.3), dict(at=2.6, src="drop", vol=0.35)])), "shutter")
shot("17", "rcStage", lambda r, d: dict(seed=41, beats=[dict(en="They reach Professor X", hl=["Professor X"])], capAt=1.0, stick=dict(h=300,
    actors=[A("xavier", None, [K(0.15, x=80, face=-1, pose="sit"), K(1.2, pose="sitWave")], gear="chair"),
            A("logan", None, [K(0.2, x=-10, face=1, pose="walk"), K(0.2, x=24, pose="walk", dur=1.5)]),
            A("rogue", None, [K(0.3, x=-10, face=1, pose="walk"), K(0.5, x=50, pose="walk", dur=1.6)])],
    sfx=[dict(at=1.9, src="click", vol=0.3)])), "smoke")
shot("18a", "rcStage", lambda r, d: dict(seed=42, beats=[
    dict(media=M("school"), at=0.1, label="XAVIER'S SCHOOL", en="A school for mutants", hl=["mutants"]),
    dict(media=M("xavier-talk"), at=r(X("18b")) - 0.1, label="HIS DREAM", en="Humans & mutants in peace", hl=["peace"])]))
shot("19", "rcRoster", lambda r, d: dict(tag="THE X-MEN", beatTimes=[round(r(WT[k]) - 0.08, 2) for k in ("cyclops", "jean", "storm")], beats=[
    dict(media=M("cyclops"), name="CYCLOPS", power="OPTIC BLASTS"), dict(media=M("jean"), name="JEAN GREY", power="TELEKINESIS"),
    dict(media=M("storm"), name="STORM", power="CONTROLS WEATHER")]), "shutter")
VS = dict(left=dict(media=M("xavier"), name="PROFESSOR X", belief="Live together", hl=["together"], pos="72% 30%"),
          right=dict(media=M("magneto"), name="MAGNETO", belief="Humans will never accept us", hl=["never"], pos="40% 30%"))
xv = lambda keys: A("xavier", "XAVIER", keys, gear="chair")
mg = lambda keys: A("magneto", "MAGNETO", keys, gear="cape", tone="alert")
shot("20", "rcVersus", lambda r, d: dict(phase=0, en="Not everyone agrees", hl=["Not"], **VS, stick=dict(
    actors=[xv([K(0.3, x=27, face=1, pose="sit")]), mg([K(0.5, x=73, face=-1, pose="stand")])], fx=[dict(type="crack", x=50, at=1.0)])), "smoke")
shot("21", "rcVersus", lambda r, d: dict(phase=2, link="OLD FRIENDS", breakAt=r(WT["neveraccept"]), **VS, stick=dict(at=0,
    actors=[xv([K(0, x=27, face=1, pose="sitReach", o=0.7)]),
            mg([K(0, x=73, face=-1, pose="stand"), K(0.7, pose="guard"), K(r(WT["neveraccept"]), face=1, pose="stand"), K(r(WT["neveraccept"]) + 0.4, x=92, pose="walk", dur=1.6)])],
    fx=[dict(type="crack", x=50, at=-1), dict(type="impact", at=r(WT["neveraccept"]), x=50, y=0.6, tone="alert")])))
shot("22", "rcStage", lambda r, d: dict(seed=43, tag="MAGNETO'S ANSWER", beats=[dict(en="Mutants must rule", hl=["rule"], tone="alert")], capAt=1.2, stick=dict(
    actors=[A("magneto", None, [K(0.15, x=28, face=1, pose="stand"), K(0.8, pose="reach")], gear="cape", tone="alert")],
    fx=[dict(type="globe", at=0.3, x=72, y=0.72, r=0.4, tone="alert"), dict(type="wave", at=1.3, x=72, y=0.72, r=30, dur=1.2, tone="alert"), dict(type="drain", at=0.9, dur=3.0, **{"from": [40, 0.62], "to": [58, 0.7]}, tone="alert")],
    sfx=[dict(at=1.3, src="swell", vol=0.35)])), "shutter")
row = [14, 32, 50, 68, 86]
shot("23", "rcPlan", lambda r, d: dict(tag="MAGNETO'S MACHINE", steps=[dict(media=M("summit"), label="HUMANS"), dict(media=M("machine"), label="THE MACHINE")], after="TURNED INTO MUTANTS",
    en="Turns humans into mutants", hl=["mutants"], at1=0.2, at2=1.0, at3=2.3, stick=dict(h=175, at=0.3,
    actors=[A(None, None, [K(0.4 + i * 0.08, x=x, face=1 if i % 2 == 0 else -1, pose="stand"), K(2.4 + abs(i - 2) * 0.12, pose="hit", tone="alert"), K(3.1 + abs(i - 2) * 0.1, pose="armsUp")], tone="steel") for i, x in enumerate(row)],
    fx=[dict(type="wave", at=2.3, x=50, y=1.6, r=62, dur=1.1, tone="alert")])), "smoke")
shot("24", "rcStage", lambda r, d: dict(seed=44, reticle=True, beats=[dict(media=M("rogue-machine"), tone="alert", label="THE POWER SOURCE", en="It needs Rogue's power", hl=["Rogue's"], pos="78% 40%")], capAt=0.6), "shutter")
shot("25", "rcStage", lambda r, d: dict(seed=45, tag="KIDNAPPED", beats=[dict(en="Magneto takes Rogue", hl=["Rogue"], tone="alert")], capAt=0.5, stick=dict(h=300,
    actors=[A("rogue", None, [K(0.15, x=28, face=1, pose="stand"), K(0.6, pose="hit"), K(0.95, x=94, pose="dragged", dur=1.5)]),
            A("magneto", None, [K(0.15, x=54, face=-1, pose="reach"), K(0.95, x=120, face=1, pose="pull", dur=1.5)], gear="cape", tone="alert")],
    fx=[dict(type="impact", at=0.6, x=40, y=0.7, tone="alert")], sfx=[dict(at=0.6, src="whooshA", vol=0.35)])))
shot("26", "rcStage", lambda r, d: dict(seed=46, beats=[dict(media=M("team"), en="The X-Men unite", hl=["unite"])], capAt=0.5), "flash")
def fight(r, d):
    f = r(WT["failed"])       # Magneto falls on "failed"
    b2 = r(WT["liberty2"])
    return dict(seed=47, beats=[dict(media=M("liberty"), at=0.1, label="STATUE OF LIBERTY", en="The final fight", hl=["final"]),
                                dict(media=M("statue"), at=b2, en="Magneto's plan", hl=["plan"], stamp="FAILED", stampAt=round(f - b2, 2))],
        stick=dict(actors=[
            A("cyclops", "CYCLOPS", [K(f - 2.2, x=8, face=1, pose="stand"), K(f - 1.9, pose="reach")]),
            A("logan", "LOGAN", [K(0.3, x=24, face=1, pose="guard"), K(0.6, x=44, pose="run", dur=0.5), K(1.15, pose="punch"), K(1.45, x=31, pose="hit", dur=0.45), K(1.95, pose="kneel"), K(f - 0.95, x=44, pose="run", dur=0.5), K(f - 0.35, pose="punch"), K(f + 0.5, pose="hero")], gear="claws"),
            A("magneto", "MAGNETO", [K(0.3, x=67, face=-1, pose="stand"), K(1.1, pose="reach"), K(1.9, pose="stand"), K(f - 1.45, pose="hit", x=70, dur=0.3), K(f - 0.8, pose="guard"), K(f - 0.05, pose="fall", x=60, dur=0.4)], gear="cape", tone="alert")],
          fx=[dict(type="wave", at=1.25, x=56, y=0.62, r=24, dur=0.6, tone="alert"), dict(type="impact", at=1.4, x=48, y=0.7, tone="alert"),
              dict(type="beam", at=f - 1.6, dur=0.45, **{"from": [15, 0.97], "to": [62, 0.95]}), dict(type="impact", at=f - 1.5, x=65, y=0.95, tone="alert"), dict(type="impact", at=f - 0.08, x=58, y=0.7)],
          sfx=[dict(at=1.25, src="whooshA", vol=0.3), dict(at=f - 1.6, src="glitch", vol=0.4), dict(at=f - 0.1, src="boom", vol=0.4)]))
shot("27", "rcStage", fight, "shutter")
shot("28a", "rcProgress", lambda r, d: dict(done=1, en="That was the short version", hl=["short"], tickAt=0.7), "smoke")
# the Instagram take says the same words here ("YouTube channel … subscribe"); the Instagram cut adds LINK IN BIO on screen
shot("29a", "rcPlatform", lambda r, d: dict(platform="youtube", tag="FULL VERSION" if YT else "LINK IN BIO", pressAt=r(WT["subscribe"]), en="Longer version on the channel" if YT else "Longer version on YouTube", hl=["Longer"]), "shutter")
names = ["logan", "xavier", "magneto", "storm", "rogue"]
shot("30", "rcStage", lambda r, d: dict(seed=48, tag="NOT JUST RECAPS", beats=[dict(en="Full character journeys", hl=["journeys"])], capAt=1.9, stick=dict(h=215,
    actors=[A(n, None, [K(0.5 + i * 0.4, x=10 + i * 20, face=1 if i < 3 else -1, pose="hero" if i % 2 == 0 else "stand")], tone="alert" if n == "magneto" else None, gear="chair" if n == "xavier" else ("cape" if n == "magneto" else None)) for i, n in enumerate(names)],
    sfx=[dict(at=0.5 + i * 0.4, src=["tickA", "tickB", "tickC", "click", "lock"][i], vol=0.3) for i in range(5)])), "smoke")
shot("31", "rcStage", lambda r, d: dict(seed=49, tag="FIRST CHARACTER", beats=[dict(media=M("claws"), en="Wolverine", hl=["Wolverine"], sfx="slam")], capAt=0.8, capSize=84), "flash")
shot("32a", "rcStage", lambda r, d: dict(seed=50, beats=[dict(en="Next video", hl=["Next"])], capAt=r(X("32d")), stick=dict(
    actors=[A("logan", None, [K(0.1, x=50, face=1, pose="hero")], gear="claws")],
    fx=[dict(type="text", text="WHO?", at=0.15, x=17, y=0.95, size=92), dict(type="text", text="FROM WHERE?", at=r(X("32b")), x=80, y=1.22, size=62),
        dict(type="text", text="WHERE NOW?", at=r(X("32c")), x=81, y=0.62, size=66, tone="alert")],
    sfx=[dict(at=0.15, src="tickA", vol=0.35), dict(at=r(X("32b")), src="tickB", vol=0.35), dict(at=r(X("32c")), src="tickC", vol=0.35)])), "shutter")
shot("33", "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(WT["sub2"]) + 0.5, en="More Doomsday content", hl=["Doomsday"]), "flash")

# ── fit the shots to the take ────────────────────────────────────────────
C2 = dict(C); C2["3b"] = WT["fifteen"]
starts_take = [C2[k] for k, *_ in shots]
S = [0.0] + [OFF + t - PRE for t in starts_take[1:]]
total = OFF + END + 0.9
out = []
for i, (key, scene, fn, tr, narr) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S[i])
    sh = dict(scene=scene, durationSec=d, props=fn(rel, d), narration="")
    if tr: sh["transition"] = tr
    out.append(sh)
pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id="dd-xmen-2000", seriesTitle="DOOMSDAY COUNTDOWN", title="X-Men (2000) — Full Movie Recap", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=30, tag="EP 01 · X-MEN (2000) · PHASE 1"), transitionSec=TR, shots=out,
             audio=dict(bgm="audio/bgm-dd-xmen-2000.wav", bgmVolume=0.4, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, "src/data/stories/dd-xmen-2000" + suf), "w"), ensure_ascii=False, indent=1)
print(PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
for (k, *_), s, st in zip(shots, out, S): print("%-4s %-13s start %6.2f dur %5.2f" % (k, s["scene"], st, s["durationSec"]))
