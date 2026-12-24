#!/usr/bin/env python3
"""Build Doomsday "Character Journey" episode 03: Professor X & Magneto (vertical Short).

  python3 -I scripts/doomsday/build-dd-magneto-profx.py [youtube|instagram]

Voice: public/audio/narration-dd-magneto-profx-<yt|ig>.wav (cleaned with clean_take.py --tight, polished --enhance --df),
laid in exactly as recorded. Shots are fitted to the line starts in scripts/doomsday/cuts-dd-magneto-profx-<platform>.json
(speech onsets measured in the polished voice; "w:" keys are mid-line word times).
Music: "The Encounter" (Scott Buckley, CC BY 4.0) entered at 143.5 s, so its peak sits under the Doomsday section and its
natural drop (252 s) lands on "wait and see"; dipped under the Holocaust line. One deep hit in the whole video ("fight").
Writes src/data/stories/dd-magneto-profx(.timed).json and public/audio/bgm-dd-magneto-profx.wav.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-magneto-profx"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "youtube"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{ID}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
KEYS = list(C.keys())
WAV = f"audio/narration-{ID}-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
MP = lambda n: f"magneto-profx/{n}"
XL = lambda n: f"xmen-2000-long/{n}"
X2 = lambda n: f"x2-2003-long/{n}"
HX = lambda n: f"xmen-2000/heads/{n}"
HP = lambda n: f"magneto-profx/heads/{n}"
XAV, MAG, CHY, ERY = HX("xavier"), HX("magneto"), HP("charles"), HP("erik")
SX = lambda n: f"audio/sfx/doomsday/jean/{n}.wav"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

FILMS = ["FIRST CLASS · 2011", "X-MEN · 2000", "X2 · 2003", "DAYS OF FUTURE PAST · 2014", "AVENGERS: DOOMSDAY"]
FC, X1, XX, DF, AD = range(5)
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

# ── hook: friends → enemies ──────────────────────────────────────────────
shot("a1", "rcVersus", lambda r, d: dict(phase=0, left=dict(media=MP("fc-charles"), name="CHARLES", belief=""), right=dict(media=MP("fc-erik"), name="ERIK", belief=""),
    en="Best friends… who became sworn enemies", hl=["enemies"]), film=FC, sfx=lambda r: [FX(0.1, SX("psy-hum"), 0.3)])
shot("a2", "rcStage", lambda r, d: stage([B(MP("fc-pair"), "Two friends. One goal.", ["goal."], at=0.1), B(MP("fc-jet"), at=r(W("a2", 0.5)))], capAt=0.3, seed=60), "flash", film=FC,
     sfx=lambda r: [FX(r(W("a2", 0.5)), SX("psy-shine"), 0.35)])
shot("a3", "rcStage", lambda r, d: stage([B(MP("fc-charles"), "Their faith in humans led one to hope…", ["hope…"], at=0.1),
    B(MP("df-stadium"), "…and the other to revenge", ["revenge"], at=r(WT["a3b"]) - 0.1, tone="alert", ml="പ്രതീക്ഷ · പ്രതികാരം")], capAt=0.3, seed=61), "smoke", film=DF,
     sfx=lambda r: [FX(r(WT["a3b"]), SX("rev-dark"), 0.4)])
shot("a4", "ddJourneyCard", lambda r, d: dict(chrome=False, danish=True, chip="EPISODE 03 · PROFESSOR X & MAGNETO", capAt=99), "flash")
shot("a5", "rcFilmTitle", lambda r, d: dict(title="PROFESSOR X", title2="MAGNETO", media=MP("dt-xavier.jpg"), tag="TWO FRIENDS · TWO PATHS", slamAt=0.25, slam2At=r(WT["magneto"]), size=170, size2=170), "flash",
     sfx=lambda r: [FX(r(WT["magneto"]), SX("tk-lift"), 0.4)])

# ── Charles: the dream ───────────────────────────────────────────────────
shot("b1", "rcStage", lambda r, d: dict(seed=62, tag="CHARLES XAVIER", beats=[dict(en="Since he was young, Charles believed mutants and humans could live together", hl=["together"])], capAt=0.4, stick=dict(
    actors=[A(None, "HUMAN", [K(0.3, x=18, face=1, pose="stand"), K(2.4, x=34, pose="walk", dur=0.8), K(3.2, pose="reach")], tone="steel", scale=0.9),
            A(CHY, "CHARLES", [K(0.2, x=50, face=1, pose="stand"), K(1.2, pose="armsOut")]),
            A(None, "MUTANT", [K(0.4, x=82, face=-1, pose="stand"), K(2.4, x=66, pose="walk", dur=0.8), K(3.2, pose="reach")], scale=0.9)],
    fx=[dict(type="wave", at=1.2, x=50, y=0.6, r=50, dur=1.2), TXT("TOGETHER", 3.3, 50, 1.55, 96)], sfx=[dict(at=1.2, src="shimmer", vol=0.3), dict(at=3.3, src="click", vol=0.3)])), "shutter", film=FC)
shot("b2", "rcStage", lambda r, d: stage([B(MP("df-charles"), "His dream: mutants in control of their powers…", ["dream:"], at=0.1, label="CEREBRO"),
    B(MP("fc-students"), "…living in peace with humans", ["peace"], at=r(W("b2", 0.55)))], capAt=0.3, seed=63), film=FC,
     sfx=lambda r: [FX(0.2, SX("psy-hum"), 0.3)])
shot("b3", "rcStage", lambda r, d: stage([B(XL("team"), "So he formed the X-Men…", ["X-Men…"], at=0.1, label="X-MEN · 2000"),
    B(MP("fc-mansion"), "…and built Xavier's School, a home for mutants", ["home"], at=r(W("b3", 0.5)), label="XAVIER'S SCHOOL", ml="mutants-ന് ഒരു home")], capAt=0.3, seed=64), "flash", film=X1,
     sfx=lambda r: [FX(r(W("b3", 0.5)), SX("bloom"), 0.3)])

# ── the world says no ────────────────────────────────────────────────────
shot("c1", "rcStage", lambda r, d: stage([B(MP("df-panic"), "But the world was the opposite of his hopes", ["opposite"], tone="alert")], capAt=0.3, seed=65), "smoke", film=DF,
     sfx=lambda r: [FX(0.4, SX("rumble"), 0.35)])
shot("c2", "rcVersus", lambda r, d: dict(phase=0, left=dict(media=X2("fear"), name="HUMANS", belief=""), right=dict(media=XL("magneto"), name="MAGNETO", belief=""),
    en="Humans who fear mutants… and Magneto, who sees humans as the enemy", hl=["fear", "enemy"]), film=X1)
shot("c3", "rcStage", lambda r, d: stage([B(X2("xavier-sad"), "Still, he never let go of his belief…", ["never"], at=0.1, label="PROFESSOR X"),
    B(XL("students"), "…and gave his life to save the next generation", ["next"], at=r(W("c3", 0.5)))], capAt=0.3, seed=66), "shutter", film=XX)

# ── Erik: a different story ──────────────────────────────────────────────
shot("d1", "rcStage", lambda r, d: stage([B(MP("fc-erik"), "But his closest friend, Erik Lehnsherr…", ["Erik"], at=0.1, label="ERIK LEHNSHERR"),
    B(X2("magneto-walk"), "…had a completely different story", ["different"], at=r(W("d1", 0.5)), tone="alert")], capAt=0.3, seed=67), "shutter", film=FC,
     sfx=lambda r: [FX(r(W("d1", 0.5)), SD("sting-b"), 0.3)])
shot("d2", "rcStage", lambda r, d: stage([B(XL("gate"), "He lost his family in the Holocaust", ["family"], at=0.1, ml="സ്വന്തം കുടുംബം നഷ്ടപ്പെട്ടു"),
    B(XL("erik"), "He saw human cruelty with his own eyes", ["cruelty"], at=r(WT["d2b"]) - 0.1)], grief=True, capAt=0.3, seed=68), "smoke", film=X1,
     sfx=lambda r: [FX(0.2, SX("heartbeat"), 0.55)])
shot("d3", "rcStage", lambda r, d: stage([B(X2("magneto-talk"), "He feared it would happen to mutants too", ["mutants"], tone="alert")], capAt=0.3, seed=69), film=XX,
     sfx=lambda r: [FX(0.5, SX("crack"), 0.3)])
shot("d4", "rcStage", lambda r, d: dict(seed=70, tag="MAGNETO", beats=[dict(en="Better for mutants to be strong… than live in peace with humans", hl=["strong…"])], capAt=0.4, stick=dict(
    actors=[A(None, None, [K(0.3, x=16, face=1, pose="stand"), K(2.0, pose="fall")], tone="steel", scale=0.85),
            A(MAG, "MAGNETO", [K(0.2, x=52, face=-1, pose="stand"), K(1.6, pose="armsUp")], tone="alert", gear="cape"),
            A(None, None, [K(0.4, x=86, face=-1, pose="stand"), K(2.1, pose="fall")], tone="steel", scale=0.85)],
    fx=[dict(type="wave", at=1.6, x=52, y=0.6, r=70, dur=1.2, tone="alert"), TXT("STRONGER", 2.4, 50, 1.55, 104, tone="alert")],
    sfx=[dict(at=1.6, src="swell", vol=0.4)])), "flash", film=X1)
shot("d5", "rcStage", lambda r, d: stage([B(MP("df-erik-dc"), "And if needed, fight the humans", ["fight"], tone="alert")], capAt=0.3, seed=71, reticle=True), "flash", film=DF,
     sfx=lambda r: [FX(0.45, SX("deep-1"), 0.5)])

# ── friends, enemies, friends ────────────────────────────────────────────
shot("e1", "rcVersus", lambda r, d: dict(phase=2, left=dict(media=MP("fc-charles"), name="CHARLES", belief=""), right=dict(media=MP("fc-helmet"), name="MAGNETO",
    belief="He loved Charles, but their ideas made them enemies", hl=["enemies"]), link="OLD FRIENDS", breakAt=r(W("e1", 0.5))), "smoke", film=FC)
shot("e2", "rcStage", lambda r, d: stage([B(XL("chess"), "No matter how many times they fought…", ["fought…"])], capAt=0.3, seed=72), "shutter", film=X1,
     sfx=lambda r: [FX(0.6, SD("clock-tick"), 0.3)])
shot("e3", "rcStage", lambda r, d: stage([B(X2("xavier-magneto"), "…their friendship never truly ended", ["friendship"], ml="friendship ഒരിക്കലും അവസാനിച്ചില്ല")], capAt=0.3, seed=73), film=XX,
     sfx=lambda r: [FX(0.3, SX("bloom"), 0.3)])

# ── Doomsday ─────────────────────────────────────────────────────────────
shot("f1", "rcStage", lambda r, d: stage([B(MP("mx-chess"), "In Avengers: Doomsday, both of them return", ["return"], at=0.1, label="AVENGERS: DOOMSDAY"),
    B(MP("dt-xavier"), at=r(W("f1", 0.5)))], capAt=0.3, seed=74), "flash", film=AD,
     sfx=lambda r: [FX(0.1, SX("riser-s"), 0.3), FX(r(W("f1", 0.5)), SX("psy-shine"), 0.35)])
shot("f2", "rcStage", lambda r, d: stage([B(MP("dt-lineup"), "This time they must save humans and mutants together", ["together"])], capAt=0.3, seed=75), film=AD)
shot("f2b", "rcStage", lambda r, d: dict(seed=76, tag="THE MULTIVERSE", beats=[dict(en="…and the whole multiverse", hl=["multiverse"])], capAt=0.3, stick=dict(
    actors=[A(XAV, "PROFESSOR X", [K(0.2, x=20, face=1, pose="sit")], gear="chair", scale=0.9), A(MAG, "MAGNETO", [K(0.3, x=80, face=-1, pose="stand"), K(1.0, pose="armsOut")], tone="alert", gear="cape")],
    fx=[dict(type="globe", at=0.3, x=50, y=0.95, r=0.42), TXT("MULTIVERSE", 1.2, 50, 1.55, 96)], sfx=[dict(at=0.3, src="swell", vol=0.35)])), "shutter", film=AD)
shot("f3", "rcVersus", lambda r, d: dict(phase=0, left=dict(media=MP("dt-xavier"), name="PROFESSOR X", belief=""), right=dict(media=X2("magneto-helm"), name="MAGNETO", belief=""),
    en="Will they set old differences aside and fight together?", hl=["together?"]), "flash", film=AD)
shot("f4", "rcStage", lambda r, d: stage([B(MP("mx-hand"), "We'll have to wait and see!", ["wait"])], capAt=0.25, seed=77), film=AD,
     sfx=lambda r: [FX(0.5, SD("clock-tick"), 0.4), FX(1.3, SD("clock-tock"), 0.4)])

# ── finale ───────────────────────────────────────────────────────────────
shot("g1", "rcStage", lambda r, d: dict(seed=78, tag="NEXT EPISODE", beats=[dict(en="Next episode: the next character. Who should it be? Comment!", hl=["Comment!"])], capAt=0.35, stick=dict(
    actors=[A(XAV, "CHARLES", [K(0.2, x=22, face=1, pose="sit")], gear="chair", scale=0.9), A(MAG, "ERIK", [K(0.35, x=78, face=-1, pose="stand"), K(1.4, pose="point")], gear="cape")],
    fx=[TXT("?", 1.0, 50, 1.25, 170), TXT("COMMENT", 2.6, 50, 1.55, 110)], sfx=[dict(at=1.0, src="click", vol=0.35), dict(at=2.6, src="tickA", vol=0.3)])), "flash")
shot("g2", "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(W("g2", 0.45)), en="Thank you for watching!", hl=["Thank"]), "flash")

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

# ── music: The Encounter from 143.5 s (peak under Doomsday, its drop on "wait and see") ──
v = lambda k: OFF + C[k]
START = 143.5
dips = [(v("d2"), v("d3") - 0.3, 0.25), (v("f4") + 1.2, v("g2"), 0.6)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}.wav")
subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffmpeg"), "-v", "error", "-y", "-ss", f"{START:.3f}", "-i", os.path.join(ROOT, "music/doomsday/sb_monomyth_7_theencounter.mp3"),
                "-af", f"volume='{expr}':eval=frame,afade=t=in:st=0:d=1.5,afade=t=out:st={total - 2.5:.2f}:d=2.8,atrim=0:{total + 0.5:.2f}", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN · CHARACTER JOURNEY", title="Character Journey 03 — Professor X & Magneto", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=26, title=["CHARACTER", "JOURNEY"], films=FILMS), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
print(PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
for (key, scene, *_), s0, sh in zip(shots, S, out):
    print(f"  {key} {scene:13s} {s0:7.2f} {sh['durationSec']:5.2f}")
