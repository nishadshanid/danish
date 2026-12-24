#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN recap ep 03: Captain America: The First Avenger (vertical Short, 2026-11-25).

  python3 -I scripts/doomsday/build-dd-captain-america-2011.py [youtube|instagram]

Voice: one clean take (Doomsday/Cap 1/Captain America 1.mp3 → recordings/dd-captain-america-2011.mp3), the same for both
versions (its closing line asks for both "YouTube channel subscribe" and "channel follow"). process_voice --enhance
--no-trim (DeepFilter A/B: no gain), then the punch stage (as dd-witches) and a −12 LUFS master.
Line starts: scripts/doomsday/cuts-dd-captain-america-2011.json (every line found by Malayalam Whisper; line 3 starts at a
−56 dB dip 0.04 s after line 2, the only break with no pause).
Clips via cut-reels.py (spec reels-captain-america-2011.json → public/doomsday/cap1/): Marvel Entertainment's 4K official
clips (transformation, train, Red Skull fight) full-screen; the 1080p trailers and scene clips as 1:1 widescreen frames.
Music: youtube = Scott Buckley "The Endurance" (CC BY 4.0) from 0 s (its quiet stretch sits under Bucky / the crash, its
lift lands on "70 years later"); instagram = Alan Silvestri "Captain America March" → "This Is My Choice" under the crash
and loss → back to the March for "70 years later" (Marvel Music official audio).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-captain-america-2011"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "youtube"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{BASE}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
EP = "cap1"

# ── voice with punch ─────────────────────────────────────────────────────
src_v = os.path.join(ROOT, f"public/audio/narration-{BASE}.wav")
WAV = f"audio/narration-{BASE}-punch.wav"
punch = ("acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2:knee=4,"
         "equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=180:t=q:w=1:g=1,loudnorm=I=-16:TP=-1.5:LRA=7")
out_v = os.path.join(ROOT, "public", WAV)
if not os.path.exists(out_v) or os.path.getmtime(out_v) < os.path.getmtime(src_v):
    subprocess.run([FF, "-v", "error", "-y", "-i", src_v, "-af", punch, "-ar", "48000", "-ac", "1", out_v], check=True)
y, sr = sf.read(out_v)
y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

M = "media-src/doomsday/captain-america-2011/yt-{}.mp4"
SRCS = {
    "t1": dict(src=M.format("JerVrbLldXw"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),     # trailer 1
    "t2": dict(src=M.format("W4DlMggBPvc"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),     # trailer 2
    "tf": dict(src=M.format("dmb2k5e-_w4"), srcSize=[3840, 2160], srcBox=[0, 280, 3840, 1600]),    # transformation (4K)
    "tn": dict(src=M.format("THJ1kTC6UFs"), srcSize=[3840, 2160], srcBox=[0, 280, 3840, 1600]),    # train (4K)
    "rs": dict(src=M.format("1iDIXDgXyXY"), srcSize=[3840, 2160], srcBox=[0, 280, 3840, 1600]),    # Red Skull fight (4K)
    "rb": dict(src=M.format("ajNwoS3Nsas"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),     # soldiers brought back
    "ic": dict(src=M.format("21WaGYBlb9M"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),     # found in the ice
    "pc": dict(src=M.format("ORPBvVqdVIQ"), srcSize=[1280, 720], srcBox=[0, 0, 1280, 720]),        # plane crash / radio
    "wk": dict(src=M.format("gZa82Xz1nys"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),     # wakes up, Times Square
    "us": dict(src=M.format("rtSrWn7eYbU"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),     # USO show
    "av": dict(src=M.format("eOrNdBpGMv8"), srcSize=[1920, 1080], srcBox=[0, 22, 1920, 1036]),     # The Avengers (2012) trailer
}
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
X = lambda src: (lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S(src, a, b, cx0, cx1, z, cy))
T1, T2, TF, TN, RS, RB, IC, PC, WK, US, AV = (X(k) for k in ("t1", "t2", "tf", "tn", "rs", "rb", "ic", "pc", "wk", "us", "av"))

def V(segs, at=0, maxSlow=1.3, **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def WIDE(segs, at=0, tag="", maxSlow=1.3, **kw):
    d = V(segs, at, maxSlow, **kw)
    d["_wide"] = True
    d["wide"] = tag
    return d
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)

shots = []
def shot(key, t0, scene, fn, transition=None, sfx=None):
    shots.append((key, t0, scene, fn, transition, sfx))

# ── 1–3: the film, the list ──────────────────────────────────────────────
shot("a1", C["L01"], "rcFilmTitle", lambda r, d: dict(title="CAPTAIN AMERICA", _media=dict(segs=[TN(120.0, 120.5), TN(123.6, 126.0)], need=d, w=1080, h=1920),
     tag="THE FIRST AVENGER · 2011", slamAt=0.55, size=150, pos="50% 40%"))
shot("a2", C["L02"], "ddSeriesCard", lambda r, d: dict(chrome=False, chip="MARVEL'S WATCH LIST", en="Marvel's list: 15 titles to watch before Doomsday", hl=["15"], capAt=1.6), "smoke")
shot("a3", C["L03"], "rcProgress", lambda r, d: dict(done=2, en="#3 on the list: Captain America: The First Avenger", hl=["#3"], tickAt=0.45), "shutter")

# ── 4–6: the hook ────────────────────────────────────────────────────────
shot("b1", C["L04"], "ddFull", lambda r, d: dict(beats=[
    WIDE([T1(9.4, 11.0)], 0, tag="BROOKLYN · 1943", en="A young man with no physical strength…", hl=["no", "physical", "strength…"]),
    WIDE([T1(11.0, 15.2)], r(WT["palathavana"]), tag="ARMY RECRUITING", en="…rejected by the army again and again", hl=["rejected"])]), "flash")
shot("b2", C["L05"], "ddFull", lambda r, d: dict(beats=[
    WIDE([T1(143.1, 145.9)], 0, tag="", en="…finally becomes the symbol of a nation in the world's biggest war", hl=["symbol"]),
    WIDE([T2(107.7, 110.6)], r(WT["raajyam"]), tag="WORLD WAR II")],
    title=dict(text="A NATION'S SYMBOL", at=r(WT["raajyam"]) + 0.35, size=120, y=640)), "smoke", sfx=lambda r: [FX(r(WT["raajyam"]) + 0.33, SD("sting-b"), 0.4)])
shot("b3", C["L06"], "ddFull", lambda r, d: dict(beats=[V([TN(126.0, 128.6)], 0, en="That's Steve Rogers. Captain America.", hl=["Steve", "Rogers.", "Captain", "America."], label="STEVE ROGERS")],
    title=dict(text="CAPTAIN AMERICA", at=r(WT["captain"]), size=124, y=640), capAt=0.25), "flash", sfx=lambda r: [FX(r(WT["captain"]) - 0.02, SD("hit-a"), 0.45)])

# ── 7–10: rejected → Erskine → super soldier → the show ─────────────────
shot("c1", C["L07"], "ddFull", lambda r, d: dict(beats=[
    WIDE([T1(6.3, 8.2)], 0, tag="WORLD WAR II", en="World War II. Steve Rogers wants to join the army…", hl=["join"]),
    WIDE([T2(6.6, 8.1)], r(26.4), tag="BROOKLYN"),
    WIDE([T1(26.0, 31.1)], r(WT["strong"]), tag="BROOKLYN", en="…but he isn't physically strong", hl=["strong"]),
    WIDE([T2(25.2, 27.2), T2(27.3, 28.1)], r(WT["reject"]), tag="ARMY RECRUITING", en="…so he's rejected again and again", hl=["rejected"], stamp="REJECTED AGAIN", stampAt=0.5)]), "smoke")
shot("c2", C["L08"], "ddFull", lambda r, d: dict(beats=[
    V([TF(99.6, 100.6), TF(105.5, 107.35)], 0, maxSlow=1.35, en="But Dr. Abraham Erskine sees his courage and his heart…", hl=["courage", "heart…"], label="DR. ABRAHAM ERSKINE"),
    V([TF(48.95, 52.4), TF(52.5, 54.1)], r(WT["avane"]), en="…and makes him part of the Super Soldier experiment", hl=["Super", "Soldier"])],
    title=dict(text="SUPER SOLDIER PROJECT", at=r(WT["avane"]) + 0.3, size=104, y=640)), "flash")
shot("c3", C["L09"], "ddFull", lambda r, d: dict(beats=[
    V([TF(131.6, 134.2), TF(194.3, 195.9), TF(197.6, 199.6)], 0, en="Through the experiment…", hl=["experiment…"], tint="blue"),
    V([TF(251.7, 258.0)], r(WT["shaktan"]), en="…Steve Rogers becomes a powerful super soldier", hl=["powerful"])],
    title=dict(text="SUPER SOLDIER", at=r(WT["shaktan"]) + 0.15, size=150, y=640)), "flash", sfx=lambda r: [FX(r(WT["shaktan"]) + 0.13, SD("hit-b"), 0.45)])
shot("c4", C["L10"], "ddFull", lambda r, d: dict(beats=[
    WIDE([US(15.0, 20.5)], 0, tag="NOT TO WAR…", en="But at first, he isn't sent to war…", hl=["war…"]),
    WIDE([US(26.0, 33.0), US(70.0, 73.5)], r(WT["america"]), tag="THE STAR-SPANGLED MAN", en="…he does stage shows as 'Captain America' to promote America", hl=["stage", "shows"], stamp="PROPAGANDA", stampAt=2.2, stampTone="green")]), "shutter")

# ── 11–14: Hydra, the rescue, the team ──────────────────────────────────
shot("d1", C["L11"], "ddFull", lambda r, d: dict(beats=[
    WIDE([T2(80.6, 83.4)], 0, tag="HYDRA", en="Meanwhile, Hydra's leader…", hl=["Hydra's"]),
    V([RS(89.6, 91.1)], r(51.0), label="RED SKULL", tone="alert", en="…the Red Skull…", hl=["Red", "Skull…"]),
    V([RS(118.6, 127.9)], r(WT["tesseract"]), tint="blue", en="…uses the Tesseract to build super weapons and conquer the world", hl=["Tesseract"], label="THE TESSERACT")]), "smoke",
     sfx=lambda r: [FX(r(51.0), SD("slash-a"), 0.4), FX(r(WT["tesseract"]) + 0.1, SD("shimmer"), 0.4)])
shot("d2", C["L12"], "ddFull", lambda r, d: dict(beats=[
    WIDE([RB(58.5, 62.5)], 0, tag="BUCKY BARNES", en="Steve's friend Bucky and other soldiers…", hl=["Bucky"]),
    WIDE([T2(80.6, 82.5)], r(WT["hydrapidi"]), tag="CAPTURED", tone="alert", en="…are in Hydra's hands", hl=["Hydra's"]),
    WIDE([T1(108.6, 114.3)], r(WT["swantham"]), tag="BEHIND ENEMY LINES", en="Steve goes to rescue them, on his own decision", hl=["own"], stamp="HIS OWN CHOICE", stampAt=1.2, stampTone="green")]), "flash")
shot("d3", C["L13"], "ddFull", lambda r, d: dict(beats=[
    WIDE([RB(100.0, 102.4)], 0, tag="THE RESCUE", en="He saves hundreds of soldiers…", hl=["hundreds"]),
    WIDE([T2(96.1, 97.2), T2(97.3, 101.2)], r(WT["plans"]), tag="HYDRA'S PLANS", en="…and learns about Hydra's plans", hl=["plans"])],
    title=dict(text="400 SOLDIERS SAVED", at=0.9, size=120, y=640, until=r(WT["plans"]) - 0.15)), "smoke", sfx=lambda r: [FX(0.88, SD("sting-a"), 0.4)])
shot("d4", C["L14"], "rcRoster", lambda r, d: dict(tag="THE TEAM", beatTimes=[0.15, r(71.6), r(72.6)], beats=[
    dict(_media=dict(segs=[TF(199.7, 203.9)], need=d, w=740, h=552), name="PEGGY CARTER", alias="AGENT · SSR", power="Steve's partner", pos="50% 40%"),
    dict(_media=dict(segs=[TF(190.5, 192.9)], need=d - r(71.6), w=740, h=552), name="HOWARD STARK", alias="ENGINEER", power="Builds the gear", pos="50% 40%"),
    dict(_media=dict(segs=[RB(96.0, 99.0)], need=d - r(72.6), w=740, h=552), name="BUCKY BARNES", alias="BEST FRIEND", power="Always at his side", pos="50% 40%")]), "shutter")
shot("d5", WT["hydraketire"] - 0.1, "ddFull", lambda r, d: dict(beats=[
    WIDE([T1(122.4, 125.2), T1(127.05, 128.1)], 0, tag="HOWLING COMMANDOS", en="…and Steve starts fighting Hydra", hl=["fighting", "Hydra"])]), "flash")

# ── 15–20: Bucky, the plane, the ice ────────────────────────────────────
shot("e1", C["L15"], "ddFull", lambda r, d: dict(beats=[
    V([TN(128.8, 130.8)], 0, en="But during a mission…", hl=["mission…"]),
    V([TN(140.4, 146.3), TN(151.95, 153.95), TN(154.5, 157.6)], r(WT["bucky"]), en="…Bucky falls from a train", hl=["falls"], tone="alert"),
    V([TN(157.75, 163.5)], r(79.6), en="…and Steve believes he's dead", hl=["dead"], tint="blue")], quiet=True), "smoke",
     sfx=lambda r: [FX(r(WT["bucky"]) + 0.6, SD("fall"), 0.45)])
shot("e2", C["L16"], "ddFull", lambda r, d: dict(beats=[
    V([RS(83.3, 86.5)], 0, label="RED SKULL", tone="alert", en="Meanwhile the Red Skull…", hl=["Red", "Skull…"]),
    WIDE([T2(89.45, 90.45), T2(91.7, 93.7), T2(93.75, 94.85)], r(83.0), tag="VALKYRIE", en="…gets ready to attack America's cities with the Tesseract", hl=["America's", "cities"])],
    title=dict(text="TARGET: AMERICA", at=r(84.6), size=140, y=640, tone="alert")), "flash", sfx=lambda r: [FX(r(84.58), SD("sting-a"), 0.45)])
shot("e3", C["L17"], "ddFull", lambda r, d: dict(beats=[
    V([RS(63.8, 65.9), RS(72.7, 74.6)], 0, en="To stop him, Steve boards a plane, one last time", hl=["one", "last", "time"])]), "shutter")
shot("e4", C["L18"], "ddFull", lambda r, d: dict(beats=[
    V([RS(86.7, 88.4), RS(88.5, 89.5)], 0, en="Facing the Red Skull…", hl=["Red", "Skull…"]),
    V([RS(139.95, 144.4), RS(144.5, 150.8), RS(150.9, 153.5)], r(WT["tess2"]), tint="blue", en="…the Tesseract slips from his hand, and the Red Skull vanishes", hl=["vanishes"])],
    title=dict(text="GONE", at=r(93.4), size=200, y=640)), "flash", sfx=lambda r: [FX(r(93.38), SD("glitch"), 0.4)])
shot("e5", C["L19"], "ddFull", lambda r, d: dict(beats=[
    V([RS(162.4, 168.4)], 0, en="But the plane can't be stopped…", hl=["can't"]),
    WIDE([PC(122.75, 127.05)], r(WT["janavaasam"]), tag="LAST CALL", en="…so it won't crash into a city full of people…", hl=["city"]),
    WIDE([PC(117.3, 122.6)], r(WT["manju"]), tag="THE ARCTIC", en="…Steve crashes it into the ice", hl=["ice"], tone="alert")], quiet=True), "smoke",
     sfx=lambda r: [FX(r(WT["manju"]) + 1.0, SD("boom"), 0.5)])  # the one deep hit of the video
shot("e6", C["L20"], "ddFull", lambda r, d: dict(beats=[
    WIDE([PC(132.5, 136.6)], 0, tag="PEGGY CARTER", en="Steve Rogers saved the world…", hl=["saved"]),
    WIDE([PC(170.4, 175.0)], r(WT["jeevitham"]), tag="", en="…and gave up his life", hl=["life"], tone="alert")],
    title=dict(text="HE SAVED THE WORLD", at=0.5, size=110, y=640, until=r(WT["jeevitham"]) - 0.1), quiet=True), "smoke")

# ── 21–24: 70 years later ───────────────────────────────────────────────
shot("f1", C["L21"], "ddFull", lambda r, d: dict(beats=[
    WIDE([IC(60.5, 66.0)], 0, tag="THE ARCTIC · 2011", en="But almost 70 years later…", hl=["70", "years"]),
    WIDE([IC(155.1, 159.8)], r(WT["arctic"]), tag="FOUND", en="…Steve Rogers is found alive in the Arctic", hl=["alive"])],
    title=dict(text="70 YEARS LATER", at=0.35, size=150, y=640, until=r(WT["arctic"]) - 0.1)), "flash", sfx=lambda r: [FX(0.33, SD("hit-a"), 0.45)])
shot("f2", C["L22"], "ddFull", lambda r, d: dict(beats=[
    WIDE([WK(0.3, 8.0)], 0, tag="", en="When he wakes up, the world has changed…", hl=["changed…"]),
    WIDE([WK(116.8, 124.5)], r(WT["kaalam2"]), tag="NEW YORK · TODAY", en="…and the time he lost has changed too", hl=["time"])]), "smoke")
shot("f3", C["L23"], "ddFull", lambda r, d: dict(beats=[
    WIDE([AV(65.3, 68.8), AV(74.75, 76.2)], 0, tag="THE AVENGERS · 2012", en="That's where Captain America becomes part of the Avengers", hl=["Avengers"])],
    title=dict(text="AVENGERS", at=r(116.9), size=170, y=640)), "flash", sfx=lambda r: [FX(r(116.88), SD("sting-b"), 0.45)])
shot("f4", C["L24"], "ddFull", lambda r, d: dict(beats=[
    WIDE([PC(127.2, 129.0)], 0, tag="", en="Time didn't change him…", hl=["didn't"]),
    WIDE([WK(142.2, 145.4)], r(WT["pakshe"]), tag="", en="…but the world he lost never came back", hl=["never"], tone="alert")], quiet=True), "smoke")

# ── 25–26: progress, channel, CTA ───────────────────────────────────────
shot("g1", C["L25"], "rcProgress", lambda r, d: dict(done=3, en="Watch-list recap #3: Captain America: The First Avenger", hl=["#3:"], tickAt=0.6), "flash")
shot("g2", WT["xmen"] - 0.1, "ddFull", lambda r, d: dict(beats=[
    dict(at=0, cards=[dict(src="intro/list-01.jpg", label="X-MEN (2000)"), dict(src="intro/list-02.jpg", label="X2 (2003)")], cardTag="ALREADY ON THE CHANNEL",
         en="X-Men and X2 recaps are already on the channel", hl=["X-Men", "X2"])]), "shutter")
shot("g3", C["L26"], "rcPlatform", lambda r, d: dict(platform="youtube", tag="LONGER VERSION · TONIGHT", title="SUBSCRIBE", pressAt=r(WT["subscribe"]),
     en="A longer version goes up on YouTube tonight", hl=["tonight"]), "flash")
shot("g4", WT["follow"] - 0.1, "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(WT["follow"]) + 0.15,
     en="Which Cap moment is your favourite? Comment!", hl=["Comment!"]), "flash")

# ── fit the shots to the take; turn every clip spec into its reel ───────
REELS = {}
def reel(name, segs, need, maxSlow=1.3, w=1080, h=1920):
    srcs = {sg[6] for sg in segs}
    assert len(srcs) == 1, f"{name}: one source per reel ({srcs})"
    total = sum(sg[1] for sg in segs)
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=maxSlow, **SRCS[srcs.pop()])
    return f"{EP}/{name}"

S_ = [0.0] + [OFF + t0 - PRE for _, t0, *_ in shots[1:]]
total = OFF + END + 1.3
out = []
for i, (key, t0, scene, fn, tr, sfx) in enumerate(shots):
    nxt = S_[i + 1] if i + 1 < len(S_) else total
    d = round(nxt - S_[i] + (TR if i + 1 < len(S_) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S_[i])
    props = fn(rel, d)
    if "_media" in props:
        m = props.pop("_media")
        props["media"] = reel(f"{key}-m", m["segs"], m["need"] + 0.05, w=m["w"], h=m["h"])
    for j, b in enumerate(props.get("beats", [])):
        if "_media" in b:
            m = b.pop("_media")
            b["media"] = reel(f"{key}-c{j}", m["segs"], m["need"] + 0.05, w=m["w"], h=m["h"])
    beats = props.get("beats", []) if scene == "ddFull" else []
    for j, b in enumerate(beats):
        a0 = b.get("at", 0)
        need = (beats[j + 1]["at"] if j + 1 < len(beats) else d) - a0 + 0.05
        if "_reel" in b:
            wide = b.pop("_wide", False)
            spec = b.pop("_reel")
            b["media"] = reel(f"{key}-{j}", spec["segs"], need, spec["maxSlow"], h=452 if wide else 1920)
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, "scripts/doomsday/reels-captain-america-2011.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=SRCS["tf"]["src"], srcSize=SRCS["tf"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
if "--no-reels" not in sys.argv:
    subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.4,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
t_crash = OFF + C["L19"] - PRE          # video time the crash shot starts
t_70 = OFF + C["L21"] - PRE             # "70 years later"
t_bk0, t_bk1 = OFF + C["L15"] - PRE, OFF + C["L16"] - PRE
if YT:
    src = os.path.join(ROOT, "music/doomsday/sb_monomyth_8_theendurance.mp3")
    subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"{fade},loudnorm=I=-18:TP=-2:LRA=11", "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"The Endurance\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    march = os.path.join(ROOT, "music/doomsday/avengers/cap1/wltsGaeKIEI.wav")
    choice = os.path.join(ROOT, "music/doomsday/avengers/cap1/CT_-T5dRDr0.wav")
    CH0 = 150.0                          # "This Is My Choice": the strings swell
    M2 = 100.0                           # where the March picks up again for "70 years later"
    xf = 1.5
    dip = f"volume=enable='between(t,{t_bk0:.2f},{t_bk1:.2f})':volume=0.55"
    fc = (f"[0:a]atrim=0:{t_crash + xf:.2f},asetpts=PTS-STARTPTS,{dip},loudnorm=I=-18:TP=-2:LRA=11[a];"
          f"[1:a]atrim={CH0}:{CH0 + (t_70 - t_crash) + 2 * xf:.2f},asetpts=PTS-STARTPTS,loudnorm=I=-19:TP=-2:LRA=11[b];"
          f"[0:a]atrim={M2}:{M2 + total - t_70 + 2:.2f},asetpts=PTS-STARTPTS,loudnorm=I=-18:TP=-2:LRA=11[c];"
          f"[a][b]acrossfade=d={xf}:c1=tri:c2=tri[ab];[ab][c]acrossfade=d={xf}:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", march, "-i", choice, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"Captain America March\" and \"This Is My Choice\" by Alan Silvestri (Captain America: The First Avenger, Marvel Music)"

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Captain America: The First Avenger – Recap (Before Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=23, tag="RECAP · EP 03"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, t0, scene, *_), s0, sh in zip(shots, S_, out):
    print(f"  {key:3} {scene:12} {s0:7.2f} {sh['durationSec']:5.2f}")
