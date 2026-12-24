#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "Who are the Latverian witches?" (vertical Short, 2026-11-24).

  python3 -I scripts/doomsday/build-dd-witches.py [instagram|youtube]

Voice: one take (Doomsday/Latverian Witches/Latverian Witches - isolated.mp3). YouTube: only the word "follow" (125.552–
125.88) replaced by "subscribe" cut from the user's own clip recordings/dd-incursion-subscribe.m4a (0.79–1.16) →
recordings/dd-witches-youtube.wav (+0.042 s after the swap). Polished with process_voice --enhance (no DeepFilter: the take is
already isolated; earshot heard no gain from DF). Punch (user: "increase the volume for the punch"): an extra 3:1 compressor +
presence lift here, music lower under speech (bgmVolume 0.42, duck −13), and the final master at −12 LUFS / −1.0 dBTP.
Line starts: scripts/doomsday/cuts-dd-witches-<platform>.json (pauses + Malayalam Whisper per chunk, "w:" = word times).
Clips via cut-reels.py (spec reels-witches.json → public/doomsday/witches/): Doomsday final trailer 4K (witches, Doom),
VisionQuest trailer (4K), Multiverse of Madness trailer (Wanda) and Loki S2 trailer (Sylvie) as widescreen frames,
the Clea post-credit scene (4K, tonemapped). Comics: X-Men Legends Vol 2 #5–6 covers, Cynthia von Doom (Books of Doom #1).
Music: instagram = Michael Giacchino "The Master of the Mystic End Credits" (Doctor Strange, Marvel official audio) from 19.0 s;
youtube = Scott Buckley "Juggernaut" (CC BY 4.0) from 81.6 s (epic from the first second; its 1:25.97 stab lands on line 3).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-witches"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{BASE}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
KEYS = list(C.keys())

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

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
T = lambda n: f"witches/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
SX = lambda n: f"audio/sfx/doomsday/jean/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

SRCS = {
    "dd": dict(src="media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4", srcSize=[3840, 1608]),
    "mt": dict(src="media-src/doomsday/incursion/yt-aWzlQ2N6qqg-hq.mp4", srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
    "vq": dict(src="media-src/doomsday/witches/yt-oSVTAUKyrL8.mp4", srcSize=[3840, 2160], srcBox=[0, 276, 3840, 1608]),
    "lk": dict(src="media-src/doomsday/witches/yt-dug56u8NN7g.mp4", srcSize=[1920, 1080], srcBox=[0, 104, 1920, 872]),
    "clea": dict(src="media-src/doomsday/incursion/clea-sdr.mp4", srcSize=[3840, 2020], srcFps="30000/1001"),
}
def S(a, b, cx0=.5, cx1=None, z=1.0, cy=0.5, src="dd"):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
MT = lambda a, b: S(a, b, src="mt")
LK = lambda a, b: S(a, b, src="lk")
VQ = lambda a, b, cx=.5: S(a, b, cx, src="vq")
CL = lambda a, b, cx=.5, cx1=None: S(a, b, cx, cx1, src="clea")
def V(segs, at=0, maxSlow=1.3, rings=(), **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), _rings=list(rings), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def WIDE(segs, at=0, tag="", maxSlow=1.3, **kw):
    d = V(segs, at, maxSlow, **kw)
    d["_wide"] = True
    d["wide"] = tag
    return d
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)
def CARDS(items, at=0, tag="MARVEL COMICS", **kw):
    return dict(at=round(at, 2), cards=[dict(src=f"witches/{s}", label=l) for s, l in items], cardTag=tag, **kw)

shots = []
def shot(key, fn, transition=None, sfx=None):
    shots.append((key, fn, transition, sfx))

# footage: Doomsday final trailer (4K)
DOOM = S(83.85, 85.8, .50)
WIT = lambda cx, z=1.0: S(85.95, 86.65, cx, None, z)     # the three hooded figures (0.7 s: replayed at other crops, never held)
DSENT, DARMS = S(136.8, 138.2, .47), S(138.25, 140.35, .50)
DGREEN, DHAND, DMAGIC = S(131.68, 132.12, .35), S(101.57, 102.13, .35), S(136.27, 136.75, .50)
DFACE1, DFACE2, DSTORM = S(99.03, 99.42, .50), S(99.53, 99.96, .50), S(97.94, 98.42, .62)
# VisionQuest trailer (4K scope)
VQ_VIS, VQ_RED, VQ_BOT, VQ_WALK, VQ_BLAST, VQ_EN = VQ(65.65, 66.94, .5), VQ(67.5, 67.8), VQ(96.3, 96.58, .55), VQ(109.52, 110.03), VQ(110.98, 111.4), VQ(111.48, 112.15)
# Multiverse of Madness trailer: Wanda
W_SIT, W_CROWN, W_FACE = MT(46.66, 47.2), MT(113.55, 115.3), MT(111.73, 112.78)
# Loki S2 trailer: Sylvie
SY1, SY2, SY3, SY4 = LK(88.96, 89.76), LK(76.91, 77.95), LK(91.96, 92.84), LK(49.6, 52.6)
# Clea post-credit (clea-sdr.mp4)
C_FACE, C_TEAR, C_PORT = CL(2.66, 4.38, .52), CL(4.46, 6.6, .62), CL(10.33, 14.42, .78, .74)

# ── hook ─────────────────────────────────────────────────────────────────
shot("a1", lambda r, d: dict(beats=[V([S(83.85, 84.9, .50), WIT(.50), DMAGIC, DGREEN], 0, maxSlow=1.45, en="Who are the Latverian witches?", hl=["Latverian", "witches?"], label="DOOMSDAY TRAILER")],
    title=dict(text="LATVERIAN WITCHES", at=r(0.95), size=140, y=660, tone="green"), capAt=0.25), sfx=lambda r: [FX(0.05, SD("riser-short"), 0.3), FX(r(0.93), SD("hit-a"), 0.5)])
shot("a2", lambda r, d: dict(beats=[V([DFACE1, DFACE2, DHAND, DGREEN, DMAGIC], 0, en="And what's their link to Doom?", hl=["Doom?"]),
    V([WIT(.34, 1.2), WIT(.70, 1.2)], r(3.0), maxSlow=1.45, tint="green")]), "flash")
shot("a3", lambda r, d: dict(beats=[V([DOOM, DSENT], 0, en="Did you notice the mysterious hooded figures behind Doctor Doom?", hl=["hooded", "figures"]),
    V([WIT(.34)], r(WT["hooded"]), maxSlow=1.45, rings=[(0, .26, .32, 0.1, "1", 100, None), (0, .42, .33, 0.35, "2", 100, None)]),
    V([WIT(.70), DMAGIC, DGREEN], r(WT["hooded"]) + 0.95, rings=[(0, .70, .40, 0.1, "3", 110, None)])]), "smoke")
shot("a4", lambda r, d: dict(beats=[V([S(83.85, 85.8, .50, None, 1.2), DARMS], 0, en="But who are they? What are their powers? Let's find out", hl=["who", "powers?"],
    stamp="WHO?", stampAt=r(10.0), stampTone="green")], title=dict(text="POWERS?", at=r(11.0), size=170, y=600, tone="alert", until=r(WT["a4b"]))), "flash",
     sfx=lambda r: [FX(r(10.98), SD("sting-a"), 0.4)])

# ── Latveria and Doom's magic ───────────────────────────────────────────
shot("b1", lambda r, d: dict(beats=[TXT(0, en="Latveria: a fictional European country ruled by Doctor Doom", hl=["Latveria:", "Doom"], ml="ലാറ്റ്വേരിയ")], witch=dict(mode="map", at=0.05)), "smoke")
shot("b2", lambda r, d: dict(beats=[V([DSENT, DARMS], 0, label="SCIENTIST", en="In the comics, Doom isn't just a scientist…", hl=["scientist…"]),
    V([DFACE1, DHAND, DGREEN, DMAGIC, DFACE2], r(WT["magic"]), label="SORCERER", en="…he's also a very powerful magic user", hl=["magic"])],
    title=dict(text="MAGIC USER", at=r(WT["magic"]) + 0.5, size=170, y=600), sparks=dict(at=r(WT["magic"]), color="green")), "flash",
     sfx=lambda r: [FX(r(WT["magic"]), SD("shimmer"), 0.4)])
shot("b3", lambda r, d: dict(beats=[CARDS([("cynthia.jpg", "CYNTHIA VON DOOM")], 0, tag="COMICS · BOOKS OF DOOM #1", en="Doom's own mother, Cynthia von Doom, was a witch", hl=["mother,", "witch"],
    stamp="MOTHER = WITCH", stampAt=r(24.6))], stampSize=96), "flash")
shot("b4", lambda r, d: dict(beats=[V([DGREEN, DMAGIC, DHAND, DSTORM, DFACE2, DSENT], 0, tint="green", en="So Doom has a very deep connection with magic", hl=["magic"])], sparks=dict(at=0.4, color="green")), "shutter")
shot("b5", lambda r, d: dict(beats=[V([WIT(.42, 1.2), DOOM, DARMS], 0, maxSlow=1.35, en="Latveria has had magic users and supernatural elements in the comics before", hl=["supernatural"],
    stamp="SUPERNATURAL", stampAt=r(33.0), stampTone="green")]), "flash")

# ── their powers ────────────────────────────────────────────────────────
shot("c1", lambda r, d: dict(beats=[V([WIT(.70, 1.25), DMAGIC, DGREEN, DFACE1, S(83.85, 85.0, .5, None, 1.3)], 0, en="The trailer hasn't revealed their powers yet", hl=["powers"])],
    title=dict(text="POWERS: ???", at=r(37.0), size=160, y=600, tone="alert")), "flash", sfx=lambda r: [FX(r(36.98), SD("glitch"), 0.35)])
shot("c2", lambda r, d: dict(beats=[TXT(0, en="If they are witches: spell casting, magical energy manipulation, rituals, mystical powers…", hl=["witches:"])],
    witch=dict(mode="powers", at=0.05, tags=[dict(text="SPELL CASTING", at=r(WT["p1"])), dict(text="ENERGY MANIPULATION", at=r(WT["p2"])),
                                            dict(text="RITUALS", at=r(WT["p3"])), dict(text="MYSTIC POWERS", at=r(WT["p4"]))])), "smoke")
shot("c3", lambda r, d: dict(beats=[V([DSENT, DARMS, DOOM], 0, en="An interesting comic reference for superpowered people in Latveria…", hl=["Latveria…"]),
    CARDS([("xml5.jpg", "#5"), ("xml6.jpg", "#6")], r(WT["xml"]), tag="X-MEN LEGENDS · 2021", en="…X-Men Legends #5 and #6 (2021)", hl=["X-Men", "Legends"])]), "flash")
shot("c4", lambda r, d: dict(beats=[TXT(0, en="In these comics, Doom captures the Zefiro clan: Imbolc, Lughnasa, Beltane, Samhain…", hl=["Zefiro"]),
    V([DHAND, DGREEN, DMAGIC, DFACE1, DFACE2, DSTORM, S(136.8, 137.6, .47)], r(WT["exper"]), maxSlow=1.45, tint="green", en="…and runs experiments on their powers", hl=["experiments"])],
    witch=dict(mode="clan", at=0.05, until=r(WT["exper"]) - 0.25, stampAt=r(WT["capture"]),
               tags=[dict(text="IMBOLC", at=r(WT["n1"])), dict(text="LUGHNASA", at=r(WT["n2"])), dict(text="BELTANE", at=r(WT["n3"])), dict(text="SAMHAIN", at=r(WT["n4"]))]),
    title=dict(text="EXPERIMENTS", at=r(WT["exper"]) + 0.4, size=160, y=600, tone="alert")), "smoke")
shot("c5", lambda r, d: dict(beats=[V([WIT(.34, 1.2), WIT(.70, 1.2), WIT(.50, 1.35)], 0, maxSlow=1.45, en="We can't say this is the trailer witches' story…", hl=["can't"],
    stamp="NOT CONFIRMED", stampAt=r(67.9)), V([DOOM, DSENT, DARMS], r(WT["c5b"]), en="…but Latveria and Doom's experiments have been in the comics before", hl=["experiments"])], stampSize=96), "flash")

# ── the theories ────────────────────────────────────────────────────────
shot("d1", lambda r, d: dict(beats=[V([WIT(.42)], 0, maxSlow=1.45, en="The most interesting part: is one of them Wanda Maximoff?", hl=["Wanda", "Maximoff?"]),
    V([WIT(.70, 1.25)], 0.95, maxSlow=1.45, tint="scarlet", rings=[(0, .70, .40, 0.1, "WANDA?", 170, "scarlet")]),
    V([WIT(.70, 1.6)], 1.9, maxSlow=1.45, tint="scarlet", rings=[(0, .70, .40, 0.05, "WANDA?", 200, "scarlet")]),
    V([DOOM, DMAGIC], 2.85, tint="scarlet")]), "smoke", sfx=lambda r: [FX(0.95, SX("psy-hum"), 0.4)])
shot("d2", lambda r, d: dict(beats=[V([VQ_VIS, VQ(54.22, 55.81), VQ_RED, VQ(61.98, 63.06), VQ_BOT, VQ_WALK, VQ_BLAST, VQ_EN], 0, label="VISIONQUEST", en="We've already seen Doom come to collect Wanda in VisionQuest's post-credits", hl=["Wanda"]),
    WIDE([W_SIT, W_FACE, W_CROWN], r(WT["d2b"]), tag="WANDA · MULTIVERSE OF MADNESS", en="So the chances of Wanda are high", hl=["high"], tone="alert")],
    title=dict(text="CHANCES: HIGH", at=r(WT["d2b"]) + 0.6, size=140, y=1040, tone="alert")), "flash", sfx=lambda r: [FX(r(WT["d2b"]) + 0.58, SD("sting-b"), 0.4)])
shot("d3", lambda r, d: dict(beats=[WIDE([SY1, SY2], 0, maxSlow=1.35, tag="SYLVIE · LOKI SEASON 2", en="Next theory: Sylvie…", hl=["Sylvie…"], stamp="SYLVIE?", stampAt=0.6, stampTone="green"),
    WIDE([SY3, SY4], r(WT["loki"]), tag="SYLVIE · LOKI SEASON 2", en="…Loki's female variant, as one of the witches", hl=["Loki's", "variant,"])]), "smoke")
shot("d4", lambda r, d: dict(beats=[V([C_FACE, C_TEAR, C_PORT], 0, en="And Clea, whom we saw in Multiverse of Madness, may be one of them too", hl=["Clea,"], label="CLEA · MULTIVERSE OF MADNESS",
    rings=[(0, .585, .36, 0.25, "CLEA?", 170, "scarlet")])]), "flash")

# ── what if all three ───────────────────────────────────────────────────
SUS = lambda w1, w2, w3: [dict(text="WANDA", at=w1, media="witches/p-wanda.jpg"), dict(text="SYLVIE", at=w2, media="witches/p-sylvie.jpg"), dict(text="CLEA", at=w3, media="witches/p-clea.jpg")]
shot("e1", lambda r, d: dict(beats=[TXT(0, en="Wanda, Sylvie, Clea…", hl=["Wanda,", "Sylvie,", "Clea…"]), TXT(r(WT["strong"]), en="Even one of them with Doom makes this team strong…", hl=["strong…"]),
    TXT(r(WT["all"]), en="…but imagine if all of them are there!", hl=["all"], tone="alert")],
    witch=dict(mode="suspects", at=0.05, tags=SUS(r(WT["s1"]), r(WT["s2"]), r(WT["s3"])), allAt=r(WT["all"]) + 0.3)), "smoke")
shot("e2", lambda r, d: dict(beats=[V([WIT(.50, 1.3), DOOM, DGREEN, DMAGIC], 0, en="So who are Doom's mysterious witches? What powers will they have?", hl=["witches?", "powers"]),
    TXT(r(WT["e2b"]), en="Wanda, Sylvie, Clea… one of them, or all? Your theories? Comment!", hl=["Comment!"])],
    witch=dict(mode="suspects", at=r(WT["e2b"]), tags=SUS(r(WT["t1"]), r(WT["t2"]), r(WT["t3"])), allAt=r(WT["tall"]), commentAt=r(WT["comment"])), quiet=True), "flash")
shot("g1", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(WT["follow"]), en="More Doomsday content: thank you!", hl=["Doomsday"]), "flash")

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
def screen(name, sg, sx, sy, k_in, w=1080, h=1920):
    SW, SH = REELS[name].get("srcBox", [0, 0] + REELS[name]["srcSize"])[2:]
    st, du, cx0, cx1, z, cy = sg[:6]
    ch = min(SH, SH / z); cw = ch * w / h
    cx = cx0 + (cx1 - cx0) * min(1, k_in)
    x0 = max(0, min(SW - cw, cx * SW - cw / 2)); y0 = max(0, min(SH - ch, cy * SH - ch / 2))
    k = h / ch
    return round((sx * SW - x0) * k), round((sy * SH - y0) * k)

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
            slow = reel(name, b.pop("_reel"), need, h=452 if wide else 1920)
            b["media"] = T(name)
            rings = []
            segs = REELS[name]["segs"]
            for (si, sx, sy, off, label, rad, tn) in b.pop("_rings"):
                t0 = sum(sg[1] for sg in segs[:si]) * slow
                x, yv = screen(name, segs[si], sx, sy, off / (segs[si][1] * slow))
                rg = dict(x=x, y=yv, at=round(t0 + off, 2), until=round(t0 + segs[si][1] * slow, 2), label=label, r=rad)
                if tn: rg["tone"] = tn
                rings.append(rg)
            if rings: b["rings"] = rings
    sh = dict(scene="rcPlatform" if key == "g1" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, "scripts/doomsday/reels-witches.json")
json.dump(dict(dir="public/doomsday/witches", src=SRCS["dd"]["src"], srcSize=SRCS["dd"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music (levelled to -18 LUFS, sits lower under the punchier voice) ──
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.4,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
if YT:
    src, start = os.path.join(ROOT, "music/doomsday/Juggernaut.mp3"), 81.6
    credit = "Music: \"Juggernaut\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/witches/mystic.wav"), 19.0
    credit = "Music: \"The Master of the Mystic End Credits\" by Michael Giacchino (Doctor Strange, Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-ss", f"{start}", "-i", src, "-af", f"{fade},loudnorm=I=-18:TP=-2:LRA=11", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Who are the Latverian Witches? (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=24, tag="LATVERIAN WITCHES"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, S_, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
