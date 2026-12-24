#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "What is the Odin Force?" (Thor, vertical Short, 2026-11-26).

  python3 -I scripts/doomsday/build-dd-odinforce.py [instagram|youtube]

Voice: one clean take (Doomsday/Odinforce/Odinforce_Thor.mp3, 143.3 s, Instagram follow line). YouTube: only the word
"follow" (141.625–141.940, before the "ch" of cheyyaan) replaced by "subscribe" from recordings/dd-incursion-subscribe.m4a
(0.804–1.161), level-matched, 6 ms fades → recordings/dd-odinforce-youtube.wav (+0.042 s after the swap).
process_voice --enhance, then the punch stage (as dd-witches) and a −12 LUFS master. The processed voice runs 0.04 s
ahead of the raw take; scripts/doomsday/cuts-dd-odinforce-<platform>.json already hold processed times.
Clips via cut-reels.py (spec reels-odinforce.json → public/doomsday/odinforce/): Doomsday final trailer (4K) and the
"Thor Will Return" teaser (4K) full-screen; Thor (2011) trailers 1+2, Thor: Ragnarok, Infinity War, Endgame trailers
(Marvel Entertainment, 1080p) as widescreen frames. Comics (Marvel fandom wiki): Odin (Banner of War Alpha #1),
Thor #353 (Odin vs Surtur), King Thor #1, Thor (2020) #1.
Drawn: OdinBoard modes orb/abilities/scale/succession/price/lightning (doomsdayOdinforce.tsx); witch suspects poll.
Music: instagram = Brian Tyler "Thor: The Dark World" (Marvel Music) 0–90 s, crossfade back to 74.5 s to fill 145 s.
youtube = Scott Buckley "Juggernaut" big section from 1:53.75 → crossfade at "Ini Doomsday-ilekku varaam" into
"March of Midnight" from 1:44 (both CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-odinforce"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{BASE}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}

# ── voice with punch ─────────────────────────────────────────────────────
src_v = os.path.join(ROOT, f"public/audio/narration-{BASE}-{TAG}.wav")
WAV = f"audio/narration-{BASE}-{TAG}-punch.wav"
punch = ("acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2:knee=4,"
         "equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=180:t=q:w=1:g=1,loudnorm=I=-16:TP=-1.5:LRA=7")
subprocess.run([FF, "-v", "error", "-y", "-i", src_v, "-af", punch, "-ar", "48000", "-ac", "1", os.path.join(ROOT, "public", WAV)], check=True)
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

T = lambda n: f"odinforce/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
M = "media-src/doomsday/odinforce"
SRCS = {
    "dd": dict(src="media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4", srcSize=[3840, 1608]),
    "tz": dict(src=f"{M}/yt-1clWprLC5Ak.mp4", srcSize=[3840, 2160], srcBox=[0, 278, 3840, 1604]),
    "t1": dict(src=f"{M}/yt-JOddp-nlNvQ.mp4", srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "t2": dict(src=f"{M}/yt-uHBnrJowBZE.mp4", srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "eg": dict(src=f"{M}/yt-TcMBFSGVi1c.mp4", srcSize=[1920, 1080], srcBox=[0, 142, 1920, 796]),
    "iw": dict(src=f"{M}/yt-QwievZ1Tx-8.mp4", srcSize=[1920, 798]),
    "rg": dict(src=f"{M}/yt-ue80QwXMRHg.mp4", srcSize=[1920, 798]),
}
def S(a, b, cx0=.5, cx1=None, z=1.0, cy=0.5, src="dd"):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
X = lambda src: (lambda a, b, cx0=.5, cx1=None, z=1.0: S(a, b, cx0, cx1, z, src=src))
TZ, T1, T2, EG, IW, RG = X("tz"), X("t1"), X("t2"), X("eg"), X("iw"), X("rg")
def V(segs, at=0, maxSlow=1.3, rings=(), **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), _rings=list(rings), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def WIDE(segs, at=0, tag="", maxSlow=1.3, **kw):
    d = V(segs, at, maxSlow, **kw)
    d["_wide"] = True
    d["wide"] = tag
    return d
def SP(top, bot, at=0, labels=("", ""), tones=(None, None), **kw):
    d = dict(split=[dict(_reel=dict(segs=top, maxSlow=1.3), label=labels[0], tone=tones[0]), dict(_reel=dict(segs=bot, maxSlow=1.3), label=labels[1], tone=tones[1])], at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)
def CARDS(items, at=0, tag="MARVEL COMICS", **kw):
    return dict(at=round(at, 2), cards=[dict(src=T(s), label=l) for s, l in items], cardTag=tag, **kw)

shots = []
def shot(key, fn, transition=None, sfx=None):
    shots.append((key, fn, transition, sfx))

# ── footage index ────────────────────────────────────────────────────────
# Doomsday final trailer (4K): the golden lightning (only ~1.2 s exists, replayed, never held), blue strikes, Doom
GOLD = [S(133.40, 133.74, .50), S(133.77, 134.0, .50), S(134.06, 134.5, .53)]
TSTR, TSTR2, TSTR3 = S(95.12, 96.24, .46), S(96.27, 96.62, .50), S(96.73, 97.0, .50)
TFLY, THAM, TFACEL, TEYES = S(97.27, 97.70, .55, .75), S(97.94, 98.42, .50), S(98.61, 98.92, .45), S(100.03, 100.67, .30)
TFACE, TCOCK, TDARK, TOVER = S(124.72, 126.2, .26), S(110.2, 112.1, .45), S(91.64, 92.28, .35), S(102.15, 103.43, .40, .60)
DOOM, DSENT, DARMS = S(83.85, 85.8, .50), S(136.8, 138.2, .47), S(138.25, 140.35, .50)
# Thor Will Return teaser (4K): golden forest, Thor praying (one long push-in), hands on the axe
TZ_FOREST, TZ_FACE1, TZ_FACE2, TZ_HANDS = TZ(36.7, 38.9), TZ(39.4, 47.0, .32, .34), TZ(47.0, 56.6, .34, .33), TZ(56.95, 59.9, .30, .36)
# Thor (2011) trailers: Asgard, Odin
T1_ASG, T1_ODIN_W, T1_ODIN_C, T1_ODIN_G, T1_ODIN_M, T1_HALL = T1(46.2, 47.75), T1(72.6, 73.45), T1(77.0, 77.45), T1(82.55, 83.25), T1(85.95, 86.75), T1(54.1, 56.0)
T2_ASG, T2_ODIN = T2(85.55, 86.5), T2(89.6, 90.7)
# blue-white lightning: Ragnarok, Infinity War, Endgame
RG_CITY, RG_RUN, RG_EYES, RG_HAM = RG(115.58, 116.45), RG(116.55, 118.45), RG(118.55, 120.95), RG(11.45, 12.0)
IW_LIGHT, EG_LIGHT = IW(73.58, 74.65), EG(94.9, 96.25)

# ── the hook ─────────────────────────────────────────────────────────────
shot("a1", lambda r, d: dict(beats=[V(GOLD + GOLD[:2], 0, tint="gold", en="What is the Odin Force?", hl=["Odin", "Force?"], label="THOR · ODIN FORCE"),
    V([TZ_FACE1], r(WT["q2"]), en="How does Thor get it?", hl=["Thor"]), V([TZ_HANDS], r(WT["q3"]), en="Does it have any limits?", hl=["limits?"])],
    title=dict(text="ODIN FORCE", at=0.45, size=190, y=640, color="#FFD27A", until=r(WT["q2"]) - 0.2), capAt=0.25),
    sfx=lambda r: [FX(0.05, SD("riser-short"), 0.3)])
shot("a2", lambda r, d: dict(beats=[V([TFACE, TFACEL], 0, en="We've seen Thor many times.", hl=["Thor"]),
    WIDE([EG_LIGHT], r(WT["thanos"]), tag="AVENGERS: ENDGAME", en="Fighting Thanos…", hl=["Thanos…"]),
    WIDE([RG_EYES, RG_HAM], r(WT["storm"]), tag="THOR: RAGNAROK", en="…crushing huge enemies with Stormbreaker", hl=["Stormbreaker"])]), "smoke")
shot("a3", lambda r, d: dict(beats=[V([DOOM, DSENT], 0, en="But in the new Avengers: Doomsday trailer…", hl=["Doomsday"]),
    V(GOLD + GOLD[:2], r(WT["gold1"]), tint="gold", tintAt=0.1, en="…did you notice Thor's golden lightning?", hl=["golden", "lightning?"],
      stamp="GOLDEN?", stampAt=0.9, stampTone="green")]), "flash", sfx=lambda r: [FX(r(WT["gold1"]), SD("hit-a"), 0.45)])
shot("a4", lambda r, d: dict(beats=[TXT(0, en="Maybe Thor now owns Odin's greatest power…", hl=["greatest", "power…"]),
    TXT(r(WT["of"]), en="…the Odin Force", hl=["Odin", "Force"]), TXT(r(WT["a5"]), en="So what is it? Let's look in detail.", hl=["detail."])],
    odin=dict(mode="orb", at=0.05, tags=[dict(text="WHAT IS IT?", at=r(WT["a5"]))])), "smoke")

# ── what it is ───────────────────────────────────────────────────────────
shot("b1", lambda r, d: dict(beats=[WIDE([T1_ASG], 0, tag="ASGARD · THOR (2011)", en="First, let's understand what the Odin Force is", hl=["Odin", "Force"]),
    CARDS([("odin.jpg", "ODIN · THE ALLFATHER")], r(WT["comics1"]), tag="MARVEL COMICS", en="In Marvel Comics, the Odin Force is the power of Odin, the Allfather of Asgard…", hl=["Odin,", "Allfather"]),
    WIDE([T2_ODIN, T2_ASG], r(WT["src"]), tag="ODIN · THOR (2011)", en="…his greatest magical energy source", hl=["magical", "energy"])]), "flash")
ABIL = ["STRENGTH", "ENERGY", "BARRIERS", "TELEPORT", "REALITY"]
shot("b2", lambda r, d: dict(beats=[V([TSTR, TSTR2, TSTR3], 0, en="It's not just a lightning power", hl=["not", "just"]),
    TXT(r(WT["ab1"]), en="Superhuman strength, energy manipulation, powerful magical barriers, teleportation, reality manipulation…", hl=["strength,", "energy", "barriers,", "teleportation,", "reality"]),
    TXT(r(WT["many"]), en="…one can use many abilities through it", hl=["many"])],
    odin=dict(mode="abilities", at=r(WT["ab1"]) - 0.15, tags=[dict(text=ABIL[i], at=r(WT[f"ab{i + 1}"])) for i in range(5)])), "smoke")
shot("b3", lambda r, d: dict(beats=[TXT(0, en="In short, it can lift you far above an ordinary Asgardian god…", hl=["far", "above"]),
    TXT(r(WT["cosmic"]), en="…it's a cosmic power", hl=["cosmic"]),
    WIDE([T1_ODIN_W, T1_ODIN_C, T1_ODIN_G, T1_ODIN_M, T1_HALL], r(WT["odin2"]), tag="ODIN · THOR (2011)", en="Odin used it to become one of Asgard's most powerful beings", hl=["most", "powerful"])],
    odin=dict(mode="scale", at=0.05, until=r(WT["odin2"]) - 0.1, tags=[dict(text="ASGARDIAN GOD", at=r(WT["god"]), v=0.35), dict(text="THE ODIN FORCE", at=r(WT["cosmic"]) - 0.2, v=1.25)])), "flash")

# ── how Thor gets it ─────────────────────────────────────────────────────
shot("b4", lambda r, d: dict(beats=[TXT(0, en="But how did Thor get this power?", hl=["how"]),
    TXT(r(WT["b5"]), en="In Marvel Comics, after Odin's death and succession…", hl=["Odin's", "death"]),
    TXT(r(WT["allf"]), en="…Thor becomes the Allfather…", hl=["Allfather…"]), TXT(r(WT["inherit"]), en="…and inherits the Odin Force", hl=["inherits"])],
    odin=dict(mode="succession", at=0.05, tags=[dict(text="ODIN", at=0.3, media=T("p-odin.jpg")), dict(text="THOR", at=r(WT["allf"]), media=T("p-thor-teaser.jpg"))])), "smoke")
shot("b6", lambda r, d: dict(beats=[CARDS([("thor6-1.jpg", "THOR (2020) #1"), ("kingthor.jpg", "KING THOR #1")], 0, tag="COMICS · THOR AS ALLFATHER",
    en="When Thor uses this power, it's often called the Thor Force", hl=["Thor", "Force"])],
    title=dict(text="THOR FORCE", at=r(WT["tforce"]), size=150, y=880, color="#FFD27A")), "flash", sfx=lambda r: [FX(r(WT["tforce"]), SD("sting-b"), 0.45)])
shot("b7", lambda r, d: dict(beats=[V([TSTR, TSTR2, TSTR3, TFLY, THAM, TFACEL, TEYES, TOVER], 0, tint="gold", tintAt=0.3,
    en="Through it, Thor's strength, durability and magical abilities all grow massively", hl=["strength,", "durability", "magical"],
    stamp="POWER UP", stampAt=r(WT["str"]) + 0.6, stampTone="green")], stampSize=110), "smoke")
shot("b8", lambda r, d: dict(beats=[TXT(0, en="So it could take Thor beyond the most powerful version we've seen so far", hl=["beyond"])],
    odin=dict(mode="scale", at=0.05, tags=[dict(text="ASGARDIAN GOD", at=0.2, v=0.35), dict(text="MCU THOR (SO FAR)", at=r(WT["mcuthor"]), v=0.7), dict(text="THOR + ODIN FORCE", at=r(WT["above"]), v=1.25)])), "flash")

# ── how powerful ─────────────────────────────────────────────────────────
shot("c1", lambda r, d: dict(beats=[WIDE([RG_CITY, RG_RUN], 0, tag="THOR: RAGNAROK", en="To understand how powerful the Odin Force is, here's one thing", hl=["how", "powerful"])],
    title=dict(text="HOW POWERFUL?", at=0.5, size=150, y=640)), "smoke", sfx=lambda r: [FX(0.48, SD("hit-b"), 0.45)])
shot("c2", lambda r, d: dict(beats=[CARDS([("thor353.jpg", "THOR #353")], 0, tag="COMICS · ODIN VS SURTUR",
    en="In the comics, Odin at full power has fought even cosmic-level threats", hl=["cosmic-level"])]), "flash")
shot("c3", lambda r, d: dict(beats=[TXT(0, en="Even energy manipulation that can affect reality is part of its abilities", hl=["reality"])],
    odin=dict(mode="orb", at=0.05, title="REALITY WARP", warpAt=0.4)), "smoke")
shot("c4", lambda r, d: dict(beats=[SP([TZ(47.0, 52.5, .34, .33)], [DOOM, DARMS], 0, labels=("THOR", "DOCTOR DOOM"), tones=(None, "alert"),
    en="If Thor gets this power, it could be his biggest weapon against Doctor Doom", hl=["biggest", "weapon"])]), "flash",
     sfx=lambda r: [FX(0.68, SD("slash-a"), 0.45)])

# ── the price ────────────────────────────────────────────────────────────
shot("d1", lambda r, d: dict(beats=[V([TEYES, TFACEL, THAM, TFLY], 0, en="But it has one limitation", hl=["limitation"], tone="alert"),
    TXT(r(WT["d2"]), en="Overusing the Odin Force drains its wielder badly…", hl=["drains"], tone="alert"),
    TXT(r(WT["sleep"]), en="…and can push them into a deep sleep to recover", hl=["deep", "sleep"])],
    title=dict(text="THE LIMIT", at=0.45, size=170, y=640, tone="alert", until=r(WT["d2"]) - 0.2),
    odin=dict(mode="price", at=r(WT["d2"]), stampAt=r(WT["sleep"]) + 0.5)), "shutter")
shot("d3", lambda r, d: dict(beats=[V([TZ_FACE2], 0, en="So using this power comes with a big price", hl=["big", "price"], stamp="THE PRICE", stampAt=1.2)]), "smoke")

# ── Doomsday: the golden lightning ───────────────────────────────────────
shot("e1", lambda r, d: dict(beats=[V([DARMS], 0, en="Now, back to Doomsday", hl=["Doomsday"]),
    TXT(r(WT["e2"]), en="So far in the MCU, Thor's lightning was mostly blue-white", hl=["blue-white"]),
    TXT(r(WT["e3"]), en="But in the new trailer, it turns golden yellow", hl=["golden", "yellow"])],
    odin=dict(mode="lightning", at=r(WT["e2"]), hitAt=r(WT["golden"]), tags=[dict(text="BLUE-WHITE", at=r(WT["bluew"]) - 0.4, media=T("p-thor-blue.jpg")),
                                                                        dict(text="GOLDEN", at=r(WT["golden"]), media=T("p-thor-gold.jpg"))])), "flash")
shot("e4", lambda r, d: dict(beats=[V(GOLD + GOLD + GOLD[:1], 0, tint="gold", en="This is the visual sign of the Odin Force", hl=["Odin", "Force"])],
    title=dict(text="ODIN FORCE", at=0.35, size=190, y=640, color="#FFD27A")), "flash", sfx=lambda r: [FX(0.33, SD("sting-a"), 0.45)])
shot("f1", lambda r, d: dict(beats=[V([TZ_FACE1], 0, label="THOR WILL RETURN · TEASER",
    en="And in the Doomsday teaser, there's a moment where Thor prays to his father, Odin", hl=["prays", "Odin"])]), "smoke")
shot("f2", lambda r, d: dict(beats=[V([TZ_FOREST], 0, en="Having to fight again to save the multiverse…", hl=["multiverse…"]),
    V([TZ(52.6, 56.6, .33, .35), TZ_HANDS], r(WT["allfather"]), en="…Thor asks Odin to give him the Allfather's strength", hl=["Allfather's", "strength"])]), "flash")
shot("f3", lambda r, d: dict(beats=[TXT(0, en="Put this together with the golden lightning…", hl=["golden"]),
    TXT(r(WT["unlock"]), en="…and the theory that Thor unlocks the Odin Force gets even stronger", hl=["unlocks"])],
    odin=dict(mode="orb", at=0.05, title="ODIN FORCE UNLOCKED?", tags=[dict(text="THE PRAYER", at=0.3), dict(text="+ GOLDEN LIGHTNING", at=1.1)])), "smoke")
POLL = lambda a1, a2, **kw: dict(mode="suspects", tags=[dict(text="THOR", at=a1, media=T("p-thor.jpg")), dict(text="DOOM", at=a2, media=T("p-doom.jpg"))], **kw)
shot("f4", lambda r, d: dict(beats=[SP([TSTR, TSTR2, TSTR3, TFLY, THAM, TFACEL, TEYES], [DSENT, DARMS, DOOM], 0, labels=("THOR", "DOCTOR DOOM"), tones=(None, "alert"),
    en="Now the biggest question: with this new power, can Thor defeat Doctor Doom?", hl=["defeat", "Doom?"]),
    TXT(r(WT["poll"]), en="We'll find out. Comment: can Thor beat Doom?", hl=["Comment:"])],
    title=dict(text="CAN THOR BEAT DOOM?", at=r(WT["tdoom"]), size=110, y=600, until=r(WT["poll"]) - 0.1),
    witch=POLL(r(WT["poll"]) + 0.05, r(WT["poll"]) + 0.2, at=r(WT["poll"]), allAt=r(WT["poll"]) + 0.1, allText="CAN THOR WIN?", commentAt=r(WT["poll"]) + 0.6)), "flash",
     sfx=lambda r: [FX(r(WT["tdoom"]), SD("hit-b"), 0.5)])
shot("g1", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(WT["follow"]), en="More Marvel theories and updates: Danish of All Trades", hl=["Danish"]), "flash")

# ── fit the shots to the take; turn every beat into its reel ────────────
REELS = {}
def reel(name, spec, need, w=1080, h=1920):
    segs = spec["segs"]
    srcs = {sg[6] for sg in segs}
    assert len(srcs) == 1, f"{name}: one source per reel ({srcs})"
    total = sum(sg[1] for sg in segs)
    slow = max(1.0, need / total)
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=spec["maxSlow"], **SRCS[srcs.pop()])
    return slow

S_ = [0.0] + [OFF + C[k] - PRE for k, *_ in shots[1:]]
total = OFF + END + 1.3
out = []
for i, (key, fn, tr, sfx) in enumerate(shots):
    nxt = S_[i + 1] if i + 1 < len(S_) else total
    d = round(nxt - S_[i] + (TR if i + 1 < len(S_) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + t - s, 2)))(S_[i])
    props = fn(rel, d)
    beats = props.get("beats", [])
    for j, b in enumerate(beats):
        a0 = b.get("at", 0)
        need = (beats[j + 1]["at"] if j + 1 < len(beats) else d) - a0 + 0.05
        if "_reel" in b:
            name = f"{key}-{j}"
            wide = b.pop("_wide", False)
            reel(name, b.pop("_reel"), need, h=452 if wide else 1920)
            b["media"] = T(name)
            b.pop("_rings", None)
        for h_, half in zip(("t", "b"), b.get("split", [])):
            name = f"{key}-{j}{h_}"
            reel(name, half.pop("_reel"), need, h=954)
            half["media"] = T(name)
            if half.get("tone") is None: half.pop("tone", None)
    sh = dict(scene="rcPlatform" if key == "g1" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, "scripts/doomsday/reels-odinforce.json")
json.dump(dict(dir="public/doomsday/odinforce", src=SRCS["dd"]["src"], srcSize=SRCS["dd"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.4,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
LN = "loudnorm=I=-18:TP=-2:LRA=11"
if YT:
    turn = OFF + C["e1"] - PRE - 1.2   # crossfade starts 1.2 s before "Ini Doomsday-ilekku varaam"
    a_src, b_src = os.path.join(ROOT, "music/doomsday/Juggernaut.mp3"), os.path.join(ROOT, "music/doomsday/sb_marchofmidnight.mp3")
    fc = (f"[0:a]atrim=113.75:{113.75 + turn + 1.5},asetpts=PTS-STARTPTS,{LN}[a];"
          f"[1:a]atrim=104.0:{104.0 + total - turn + 1},asetpts=PTS-STARTPTS,{LN}[b];"
          f"[a][b]acrossfade=d=1.5:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", a_src, "-i", b_src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"Juggernaut\" and \"March of Midnight\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src = os.path.join(ROOT, "music/doomsday/odinforce/darkworld.wav")
    fc = (f"[0:a]atrim=0:91.5,asetpts=PTS-STARTPTS[a];[1:a]atrim=74.5:131,asetpts=PTS-STARTPTS[b];"
          f"[a][b]acrossfade=d=1.5:c1=tri:c2=tri,{fade},{LN}")
    subprocess.run([FF, "-v", "error", "-y", "-i", src, "-i", src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"Thor: The Dark World\" by Brian Tyler (Thor: The Dark World, Marvel Music)"

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="What is the Odin Force? (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=22, tag="THOR · ODIN FORCE"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, S_, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
