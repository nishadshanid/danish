#!/usr/bin/env python3
"""Build Doomsday "Character Journey" episode 04: Mystique, Cyclops & Nightcrawler (vertical Short).

  python3 -I scripts/doomsday/build-dd-mcn.py [youtube|instagram]

Voice: public/audio/narration-dd-mcn-<yt|ig>.wav (cleaned with clean_take.py --tight, polished --enhance --df), laid in
exactly as recorded. Shots are fitted to the line starts in scripts/doomsday/cuts-dd-mcn-<platform>.json (raw-take chunk
starts located in the edited take by cross-correlation, then shifted to the polished file; "w:" keys are mid-line word
times from energy dips).
Music: "The Summoning" (Scott Buckley, CC BY 4.0) entered at 38 s, so its quiet dark stretch sits under Cyclops's loss and
its triumphant section (2:46) lands on "three lives… the whole multiverse". Dipped under the grief line and the end card.
Writes src/data/stories/dd-mcn(.timed).json and public/audio/bgm-dd-mcn.wav.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-mcn"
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
M = lambda n: f"mcn/{n}"
XL = lambda n: f"xmen-2000-long/{n}"
X2 = lambda n: f"x2-2003-long/{n}"
HX = lambda n: f"xmen-2000/heads/{n}"
MYS, CYC, XAV, MAG, JEAN = HX("mystique"), HX("cyclops"), HX("xavier"), HX("magneto"), HX("jean")
NC = "x2-2003/heads/nightcrawler"
SX = lambda n: f"audio/sfx/doomsday/jean/{n}.wav"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
def A(head=None, name=None, keys=None, **kw):
    d = {k: v for k, v in dict(head=head, name=name, **kw).items() if v is not None}
    d["keys"] = keys; return d
K = lambda at, **kw: dict(at=round(at, 2), **kw)
TXT = lambda text, at, x, y, size=90, tone=None, until=None: {k: v for k, v in dict(type="text", text=text, at=round(at, 2), x=x, y=y, size=size, tone=tone, until=until).items() if v is not None}
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

FILMS = ["X-MEN · 2000", "X2 · 2003", "THE LAST STAND · 2006", "DAYS OF FUTURE PAST · 2014", "APOCALYPSE · 2016", "AVENGERS: DOOMSDAY"]
X1, XX, LS, DF, AP, AD = range(6)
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
BAMF = lambda at: [FX(at, SX("glitch-b"), 0.35), FX(at + 0.05, SD("whoosh-c") if os.path.exists(os.path.join(ROOT, "public", SD("whoosh-c"))) else SX("rev-ring"), 0.25)]

# ── hook: three names, one question ──────────────────────────────────────
shot("a1", "rcRoster", lambda r, d: dict(tag="WHAT CONNECTS THEM?", beatTimes=[0.15, r(WT["cyc"]) - 0.05, r(WT["night"]) - 0.05], beats=[
    dict(media=M("dofp-eyes"), name="MYSTIQUE", power="SHAPESHIFTER", pos="50% 40%"),
    dict(media=XL("cyclops-shot"), name="CYCLOPS", power="OPTIC BLAST", pos="50% 35%"),
    dict(media=M("nc-face"), name="NIGHTCRAWLER", power="TELEPORTER", pos="50% 40%", size=70)]),
    sfx=lambda r: [FX(r(WT["bandham"]), SD("sting-b"), 0.3)])
shot("a2", "ddJourneyCard", lambda r, d: dict(chrome=False, danish=True, chip="EPISODE 04 · THREE X-MEN", capAt=99), "flash")
shot("a3", "rcStage", lambda r, d: stage([B(M("ap-mystique"), "One fought for her own identity…", ["identity…"], at=0.1, label="MYSTIQUE"),
    B(M("ap-team"), "…one lived to protect his team", ["team"], at=r(WT["one2"]) - 0.1, label="CYCLOPS")], capAt=0.3, seed=80), "shutter", film=AP,
     sfx=lambda r: [FX(r(WT["one2"]), SX("psy-shine"), 0.3)])
shot("a4", "rcStage", lambda r, d: stage([B(X2("nc-rafters"), "The other feared his own powers… and hid from the world", ["hid"], label="NIGHTCRAWLER",
    ml="ലോകത്തിൽ നിന്ന് ഒളിച്ചു")], capAt=0.3, seed=81), "smoke", film=XX, sfx=lambda r: BAMF(0.3))
shot("a5", "rcStage", lambda r, d: stage([B(M("sl-cyclops"), "But in Avengers: Doomsday…", ["Doomsday…"], at=0.1, label="AVENGERS: DOOMSDAY"),
    B(M("dt-mystique"), "…what will happen to their stories? Let's see.", ["stories?"], at=r(W("a5", 0.45)))], capAt=0.3, seed=82), "flash", film=AD,
     sfx=lambda r: [FX(0.1, SX("riser-s"), 0.3), FX(r(W("a5", 0.45)), SX("psy-shine"), 0.3)])

# ── Mystique: identity ───────────────────────────────────────────────────
shot("b1", "rcFilmTitle", lambda r, d: dict(title="MYSTIQUE", media=M("dofp-eyes.jpg"), tag="HATED · FEARED · SINCE CHILDHOOD", slamAt=r(W("b1", 0.62)), size=180, pos="50% 40%"), "flash",
     sfx=lambda r: [FX(r(W("b1", 0.62)), SX("tk-lift"), 0.35)])
shot("b2", "rcStage", lambda r, d: stage([B(XL("mystique"), "Because of how she looked…", ["looked…"], at=0.1, label="X-MEN · 2000"),
    B(M("ap-raven"), "…she knew the world would never accept her", ["never"], at=r(W("b2", 0.42)), label="RAVEN", ml="ലോകം അംഗീകരിക്കില്ല")], capAt=0.3, seed=83), "shutter", film=X1,
     sfx=lambda r: [FX(0.3, SX("heartbeat"), 0.4)])
shot("b3", "rcStage", lambda r, d: stage([B(M("ap-charles"), "When Professor X took her in…", ["Professor"], at=0.1, label="CHARLES XAVIER"),
    B(M("ap-raven2"), "…she hoped humans and mutants could live together", ["together"], at=r(W("b3", 0.4)))], capAt=0.3, seed=84), "smoke", film=AP,
     sfx=lambda r: [FX(r(W("b3", 0.4)), SX("bloom"), 0.3)])
shot("b4", "rcVersus", lambda r, d: dict(phase=0, left=dict(media=M("dofp-kick"), name="HUMAN CRUELTY", belief=""), right=dict(media=XL("magneto"), name="MAGNETO", belief=""),
    en="Human cruelty and Magneto's ideas slowly turned her down another path", hl=["another"]), "flash", film=DF,
     sfx=lambda r: [FX(0.6, SX("rev-dark"), 0.35)])
shot("b5", "rcStage", lambda r, d: stage([B(M("ap-raven-mask"), "Once Xavier's closest friend…", ["friend…"], at=0.1, label="RAVEN"),
    B(M("ap-raven-lead"), "…she became a fighter for her own mutant people", ["fighter"], at=r(WT["b5b"]) - 0.1, label="LEADER", ml="mutant സമൂഹത്തിനായി")], capAt=0.3, seed=85), "shutter", film=AP,
     sfx=lambda r: [FX(r(WT["b5b"]), SX("crack"), 0.3)])
shot("b6", "rcStage", lambda r, d: stage([B(M("dt-mystique"), "In Doomsday… which side will she stand on?", ["side"], label="AVENGERS: DOOMSDAY", stamp="WHICH SIDE?", stampAt=1.6)],
    capAt=0.25, seed=86, reticle=True), "flash", film=AD, sfx=lambda r: [FX(0.15, SX("riser-t"), 0.3)])

# ── Cyclops: control ─────────────────────────────────────────────────────
shot("c1", "rcFilmTitle", lambda r, d: dict(title="CYCLOPS", media=XL("cyclops-shot.jpg"), tag="LEADER OF THE X-MEN", slamAt=0.25, size=190, pos="50% 35%"), "flash",
     sfx=lambda r: [FX(0.25, SX("deep-1"), 0.45)])
shot("c2", "rcStage", lambda r, d: dict(seed=87, tag="SCOTT SUMMERS", beats=[dict(en="His whole life: between control… and responsibility", hl=["control…", "responsibility"])], capAt=0.4, stick=dict(
    actors=[A(CYC, "SCOTT", [K(0.2, x=50, face=1, pose="stand"), K(1.4, pose="armsOut"), K(3.4, pose="hero")])],
    fx=[TXT("CONTROL", 1.0, 22, 1.45, 76), TXT("DUTY", 2.6, 80, 1.45, 76, tone="alert"), dict(type="beam", at=3.6, dur=0.6, **{"from": [56, 0.95]}, to=[100, 0.9])],
    sfx=[dict(at=1.0, src="click", vol=0.3), dict(at=2.6, src="tickA", vol=0.3), dict(at=3.6, src="swell", vol=0.35)])), "shutter", film=X1)
shot("c3", "rcStage", lambda r, d: stage([B(M("ap-scott-glasses"), "He needed a visor to hold back the power in his eyes…", ["visor"], at=0.1, label="APOCALYPSE · 2016"),
    B(XL("cyclops-shot"), "…and had to hold back even his own emotions", ["emotions"], at=r(W("c3", 0.5)), label="SCOTT SUMMERS")], capAt=0.3, seed=88), "flash", film=AP,
     sfx=lambda r: [FX(r(W("c3", 0.5)), SX("psy-hum"), 0.3)])
shot("c4", "rcStage", lambda r, d: stage([B(XL("team"), "Professor X's most trusted student…", ["trusted"], at=0.1, label="PROFESSOR X"),
    B(M("ap-scott-jean"), "…the one who loved Jean Grey…", ["Jean"], at=r(WT["c4b"]) - 0.1, label="JEAN GREY"),
    B(X2("team-pose"), "…the leader who carried the X-Men", ["leader"], at=r(WT["c4c"]) - 0.1, label="X-MEN")], capAt=0.3, seed=89), "shutter", film=X1,
     sfx=lambda r: [FX(r(WT["c4b"]), SX("bloom"), 0.3), FX(r(WT["c4c"]), SD("sting-b"), 0.25)])
shot("c5", "rcStage", lambda r, d: stage([B(M("ls-cry"), "But the pain of losing his team and Jean…", ["losing"], at=0.1, label="THE LAST STAND · 2006", ml="നഷ്ടപ്പെട്ട വേദന"),
    B(M("mx-beam"), "…made him an even stronger leader", ["stronger"], at=r(W("c5", 0.52)))], capAt=0.3, seed=90), "smoke", film=LS,
     sfx=lambda r: [FX(0.2, SX("heartbeat"), 0.5), FX(r(W("c5", 0.52)), SX("psy-shine"), 0.35)])
shot("c6", "rcStage", lambda r, d: stage([B(M("sl-cyclops"), "In Doomsday… will Cyclops come back to lead the X-Men?", ["lead"], label="AVENGERS: DOOMSDAY", stamp="LEADER?", stampAt=1.5)],
    capAt=0.25, seed=91, reticle=True), "flash", film=AD, sfx=lambda r: [FX(0.15, SX("riser-t"), 0.3)])

# ── Nightcrawler: heart ──────────────────────────────────────────────────
shot("d1", "rcFilmTitle", lambda r, d: dict(title="NIGHTCRAWLER", media=M("nc-face.jpg"), tag="BLUE SKIN · TELEPORTATION", slamAt=0.25, size=136, pos="50% 40%"), "smoke",
     sfx=lambda r: BAMF(0.25) + [FX(r(WT["d1c"]), SX("glitch-b"), 0.3)])
shot("d2", "rcStage", lambda r, d: stage([B(X2("nc-rafters"), "But he had an even bigger heart", ["heart"], label="X2 · 2003", ml="അതിനേക്കാൾ വലിയൊരു മനസ്സ്")], capAt=0.25, seed=92), "shutter", film=XX,
     sfx=lambda r: [FX(0.3, SX("bloom"), 0.3)])
shot("d3", "rcStage", lambda r, d: dict(seed=93, tag="KURT WAGNER", beats=[dict(en="Feared and hated for his look, Kurt tried to run away from the world", hl=["run"])], capAt=0.4, stick=dict(
    actors=[A(None, "HUMAN", [K(0.3, x=16, face=1, pose="stand"), K(1.4, pose="point")], tone="steel", scale=0.9),
            A(None, "HUMAN", [K(0.4, x=32, face=1, pose="stand"), K(1.6, pose="point")], tone="steel", scale=0.85),
            A(NC, "KURT", [K(0.2, x=62, face=-1, pose="stand"), K(2.2, pose="sad"), K(4.2, x=96, face=1, pose="run", dur=1.0)])],
    fx=[TXT("MONSTER!", 1.5, 24, 1.5, 80, tone="alert", until=4.0), TXT("HIDING", 5.0, 50, 1.55, 96)],
    sfx=[dict(at=1.5, src="click", vol=0.3), dict(at=4.2, src="swell", vol=0.3)])), "smoke", film=XX)
shot("d4", "rcStage", lambda r, d: stage([B(M("ap-team"), "But when he met the X-Men…", ["X-Men…"], at=0.1, label="APOCALYPSE · 2016"),
    B(M("ap-cagefight"), "…he knew his gift was meant to save others", ["save"], at=r(W("d4", 0.42)))], capAt=0.3, seed=94), "flash", film=AP,
     sfx=lambda r: BAMF(r(W("d4", 0.42)) + 0.9))
shot("d5", "rcStage", lambda r, d: stage([B(X2("nc-dagger"), "His look may be scary…", ["scary…"], at=0.1, label="KURT WAGNER"),
    B(M("ap-nc-cage"), "…but his heart was the purest of all the X-Men", ["purest"], at=r(W("d5", 0.4)), ml="ഏറ്റവും pure")], capAt=0.3, seed=95), "shutter", film=XX,
     sfx=lambda r: [FX(r(W("d5", 0.4)), SX("psy-shine"), 0.3)])
shot("d6", "rcStage", lambda r, d: stage([B(M("nc-oval"), "In a huge Doomsday battle, how big a game-changer will his teleportation be?", ["game-changer"], at=0.1, label="TELEPORT"),
    B(M("ap-cagefight"), "We'll see!", ["see!"], at=r(C["e1"]) - 1.6)], capAt=0.3, seed=96), "smoke", film=AD,
     sfx=lambda r: BAMF(0.8) + [FX(r(C["e1"]) - 1.3, SD("clock-tick"), 0.35)])

# ── three lives → the multiverse ─────────────────────────────────────────
shot("e1", "rcRoster", lambda r, d: dict(tag="THREE LIVES · THREE FIGHTS", beatTimes=[0.15, 0.75, 1.35], beats=[
    dict(media=M("ap-raven-mask"), name="MYSTIQUE", power="IDENTITY", pos="50% 35%"),
    dict(media=M("ls-eyes"), name="CYCLOPS", power="CONTROL", pos="50% 40%"),
    dict(media=M("nc-face"), name="NIGHTCRAWLER", power="FAITH", pos="50% 40%", size=70)]), "flash",
    sfx=lambda r: [FX(r(WT["e1b"]), SX("rev-ring"), 0.3)])
shot("e2", "rcStage", lambda r, d: stage([B(M("ap-team"), "If they unite again in Doomsday…", ["unite"], at=0.1, label="AVENGERS: DOOMSDAY"),
    B(M("sl-cyclops"), "…this fight won't be for mutants alone", ["alone"], at=r(W("e2", 0.45)))], capAt=0.3, seed=97), "shutter", film=AD,
     sfx=lambda r: [FX(r(W("e2", 0.45)), SX("riser-b"), 0.3)])
shot("e3", "rcStage", lambda r, d: dict(seed=98, tag="THE MULTIVERSE", beats=[dict(en="Maybe for the whole multiverse", hl=["multiverse"])], capAt=0.3, stick=dict(
    actors=[A(MYS, "MYSTIQUE", [K(0.2, x=18, face=1, pose="stand"), K(0.9, pose="hero")], scale=0.85), A(CYC, "CYCLOPS", [K(0.25, x=50, face=1, pose="stand"), K(0.9, pose="armsOut")]),
            A(NC, "NIGHTCRAWLER", [K(0.3, x=82, face=-1, pose="stand"), K(0.9, pose="hero")], scale=0.85)],
    fx=[dict(type="globe", at=0.3, x=50, y=0.95, r=0.42), TXT("MULTIVERSE", 1.0, 50, 1.55, 96)], sfx=[dict(at=0.3, src="swell", vol=0.35)])), "flash", film=AD)

# ── engagement + finale ──────────────────────────────────────────────────
shot("f1", "rcStage", lambda r, d: dict(seed=99, tag="YOUR PICK", beats=[dict(en="Who do you want to see most in Doomsday? Comment!", hl=["Comment!"])], capAt=0.35, stick=dict(
    actors=[A(MYS, "MYSTIQUE", [K(0.2, x=18, face=1, pose="stand"), K(1.0, pose="wave")], scale=0.85), A(CYC, "CYCLOPS", [K(0.35, x=50, face=1, pose="stand"), K(1.3, pose="point")]),
            A(NC, "NIGHTCRAWLER", [K(0.5, x=82, face=-1, pose="stand"), K(1.6, pose="wave")], scale=0.85)],
    fx=[TXT("?", 1.0, 50, 1.6, 120, until=r(WT["comment"]) - 0.1), TXT("COMMENT", r(WT["comment"]), 50, 1.55, 110, tone="alert")],
    sfx=[dict(at=1.0, src="tickA", vol=0.3), dict(at=r(WT["comment"]), src="click", vol=0.4)])), "flash")
shot("g1", "rcStage", lambda r, d: dict(seed=100, tag="NEXT EPISODE", beats=[dict(en="Character Journey before Doomsday: the next character, next time", hl=["next"])], capAt=0.35, stick=dict(
    actors=[A(XAV, "CHARLES", [K(0.2, x=22, face=1, pose="sit")], gear="chair", scale=0.9), A(None, "???", [K(0.35, x=78, face=-1, pose="stand"), K(1.4, pose="hero")], tone="steel")],
    fx=[TXT("?", 1.0, 78, 1.95, 150)], sfx=[dict(at=1.0, src="click", vol=0.35)])), "flash")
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

# ── music: The Summoning from 38 s (dark stretch under Cyclops's loss, triumph under the finale) ──
v = lambda k: OFF + C[k]
START = 38.0
dips = [(v("c5"), v("c5") + 3.2, 0.3), (v("g2") + 0.3, total, 0.55)]
expr = "*".join(f"(1-{1 - g:.2f}*clip((t-{a:.2f})/0.8,0,1)*clip(({b:.2f}-t)/0.6,0,1))" for a, b, g in dips)
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}.wav")
subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffmpeg"), "-v", "error", "-y", "-ss", f"{START:.3f}", "-i", os.path.join(ROOT, "music/doomsday/sb_thesummoning.mp3"),
                "-af", f"volume='{expr}':eval=frame,afade=t=in:st=0:d=1.5,afade=t=out:st={total - 2.5:.2f}:d=2.8,atrim=0:{total + 0.5:.2f}", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN · CHARACTER JOURNEY", title="Character Journey 04 — Mystique, Cyclops & Nightcrawler", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=25, title=["CHARACTER", "JOURNEY"], films=FILMS), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
print(PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out))
for (key, scene, *_), s0, sh in zip(shots, S, out):
    print(f"  {key} {scene:13s} {s0:7.2f} {sh['durationSec']:5.2f}")
