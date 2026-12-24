#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "What is an incursion?" (vertical Short, 2026-11-24).

  python3 -I scripts/doomsday/build-dd-incursion.py [instagram|youtube]

Voice: one take (Doomsday/Incursion/Incursion Instagram.mp3). The YouTube take is the same take with only the CTA phrase
"Athuvare channel follow cheyyan marakkanda" (112.25–114.14) replaced by the user's subscribe clip (recordings/dd-incursion-
youtube.wav, cut at 112.09 / 114.29 in the pauses). Both polished with process_voice --enhance --df → narration-dd-incursion-
{ig,yt}.wav. Laid in as recorded, no stretch. Line starts: scripts/doomsday/cuts-dd-incursion-<platform>.json (pauses +
Malayalam Whisper per chunk; "w:" = word times from energy dips).
Clips (cut-reels.py, spec written here: reels-incursion.json → public/doomsday/incursion/): the Doomsday final trailer (4K)
full-screen; Doctor Strange in the Multiverse of Madness trailers (1080p scope, letterboxed) as sharp 1:1 widescreen frames
over a blurred copy (a 9:16 crop would be a 2.4× upscale); the Clea post-credit scene (4K HDR → tonemapped clea-sdr.mp4)
full-screen. Real motion only (slow ≤ maxSlow, no held frames).
Drawn multiverse diagrams: prop `multi` (src/story/scenes/doomsdayIncursion.tsx).
Music: instagram = Alan Silvestri "Portals" (Avengers: Endgame, Marvel Music official audio) from 25.36 s, so its 2:01.13
"assemble" stab lands on "Avengers" (95.77 s). youtube = Scott Buckley "Balefire" (CC BY 4.0) from 2:55.0: one unbroken
heroic stretch (−15 → −10 LUFS) from the first second, loudest at 4:35.5 (≈ 100.5 s, Doom), user asked for a high start.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

BASE = ID = "dd-incursion"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{BASE}-{PLAT}.json")))
C = {k: v for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: v for k, v in RAW.items() if k.startswith("w:")}
KEYS = list(C.keys())

WAV = f"audio/narration-{BASE}-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
T = lambda n: f"incursion/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
SX = lambda n: f"audio/sfx/doomsday/jean/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)

SRCS = {
    "dd": dict(src="media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4", srcSize=[3840, 1608]),
    "mt": dict(src="media-src/doomsday/incursion/yt-aWzlQ2N6qqg-hq.mp4", srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
    "mq": dict(src="media-src/doomsday/incursion/yt-Rt_UqUm38BI-hq.mp4", srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
    "clea": dict(src="media-src/doomsday/incursion/clea-sdr.mp4", srcSize=[3840, 2020], srcFps="30000/1001"),
}
def S(a, b, cx0=.5, cx1=None, z=1.0, cy=0.5, src="dd"):
    """segment a–b (s) of a source, crop centre cx0→cx1 (fraction of width), zoom, vertical centre"""
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
MT = lambda a, b: S(a, b, src="mt")
MQ = lambda a, b: S(a, b, src="mq")
CL = lambda a, b, cx=.5, cx1=None, z=1.0: S(a, b, cx, cx1, z, src="clea")
def V(segs, at=0, maxSlow=1.3, rings=(), **kw):
    """a full-screen beat; rings = (segment index, src x, src y, seconds into that segment, label, radius, tone)"""
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), _rings=list(rings), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def WIDE(segs, at=0, tag="MULTIVERSE OF MADNESS (2022)", maxSlow=1.3, **kw):
    """a widescreen flashback beat (1080×452 reel, framed)"""
    d = V(segs, at, maxSlow, **kw)
    d["_wide"] = True
    d["wide"] = tag
    return d
def TXT(at=0, **kw):
    """a beat with no picture (the drawn multiverse fills the frame)"""
    return dict(at=round(at, 2), **kw)

shots = []
def shot(key, fn, transition=None, sfx=None):
    shots.append((key, fn, transition, sfx))

# footage: Doomsday final trailer (4K times)
PLAN = lambda cx, z=1.0: S(92.95, 94.25, cx, None, z)   # two planets over New York
SKYP, CRING, NYTOW, NYFLY = S(135.4, 135.88, .45), S(105.16, 105.5, .50), S(105.57, 105.97, .50), S(103.45, 105.14, .50)
HORIZ, LINEUP, RUINS, TOVER = S(126.22, 127.58, .15, .35), S(127.6, 128.45, .45, .60), S(100.69, 101.55, .60), S(102.15, 103.43, .40, .60)
DOOM, DGREEN, DHAND, DMAGIC = S(83.85, 85.8, .50), S(131.68, 132.12, .35), S(101.57, 102.13, .35), S(136.27, 136.75, .50)
DFACE1, DFACE2, DSENT, DARMS = S(99.03, 99.42, .50), S(99.53, 99.96, .50), S(136.8, 138.2, .47), S(138.25, 140.35, .50)
SAMB, GAMB, REED, TBATTLE, BLAST1 = S(147.5, 149.0, .45), S(144.3, 145.0, .48), S(153.62, 155.4, .62), S(155.6, 157.7, .50), S(161.09, 161.57, .45)
# Multiverse of Madness: trailer (mt) and teaser (mq), scope picture area only
MT_BLUE, MT_FALL, MT_FRAG, MT_FRAG2, MT_RED, MT_DARK = MT(13.05, 13.85), MT(13.93, 14.43), MT(95.47, 96.31), MT(96.39, 96.85), MT(96.93, 98.27), MT(123.71, 125.0)
MQ_FALL1, MQ_FALL2, MQ_TITLE = MQ(78.41, 81.58), MQ(81.66, 85.75), MQ(121.6, 124.9)
# Clea post-credit scene (clea-sdr.mp4 = original 13.0–37.5 s)
C_IN, C_SF, C_FACE, C_TEAR = CL(0.39, 1.47, .58), CL(1.55, 2.58, .50), CL(2.66, 4.38, .52), CL(4.46, 6.6, .62)
C_S3, C_PORT, C_WALK, C_EYE = CL(14.5, 15.3, .50), CL(10.33, 14.42, .78, .74), CL(16.5, 17.9, .55), CL(17.97, 20.6, .50)
C_TWO = [CL(20.67, 22.1, .42), CL(22.25, 23.83, .65)]   # two shots (cut at 22.17): Clea, then Strange

# ── hook ─────────────────────────────────────────────────────────────────
shot("a1", lambda r, d: dict(beats=[V([PLAN(.73), SKYP, CRING, NYTOW, HORIZ], 0, en="Avengers: Doomsday", ml="ഇൻകർഷൻ", hl=["Doomsday"], label="DOOMSDAY TRAILER")],
    title=dict(text="INCURSION", at=r(2.75), size=230, y=640, tone="alert")), sfx=lambda r: [FX(0.05, SD("riser-short"), 0.3), FX(r(2.73), SD("hit-a"), 0.5)])
shot("a2", lambda r, d: dict(beats=[V([LINEUP, RUINS, TOVER], 0, en="What is an incursion? Let me explain", hl=["incursion?"], stamp="WHAT IS IT?", stampAt=0.35, stampTone="green")]), "flash")

# ── the trailer shot ─────────────────────────────────────────────────────
shot("b1", lambda r, d: dict(beats=[V([NYFLY], 0, en="In the new trailer, New York's sky…", hl=["New", "York's"]),
    V([PLAN(.19), S(104.3, 105.14, .50)], r(WT["b1b"]), maxSlow=1.45, en="…two massive planets appear", hl=["planets"], rings=[(0, .19, .38, 0.35, "WORLD 1", 120, None)]),
    V([PLAN(.73), CRING], r(WT["b1b"]) + 2.2, maxSlow=1.45, rings=[(0, .73, .33, 0.2, "WORLD 2", 120, "alert")])]), "smoke")
shot("b2", lambda r, d: dict(beats=[V([HORIZ, SKYP], 0, en="This is not just a visual effect", hl=["not"], stamp="NOT JUST VFX", stampAt=0.5)]), "flash")
shot("b3", lambda r, d: dict(beats=[V([TOVER, RUINS, DSENT], 0, tone="alert", en="It's a sign of the biggest disaster coming to the MCU", hl=["biggest", "disaster"],
    stamp="BIGGEST DISASTER", stampAt=r(15.4)), V([LINEUP, SKYP], r(WT["b3b"]), tint="alert")], stampSize=96,
    title=dict(text="INCURSION", at=r(WT["b3b"]), size=200, y=640, tone="alert")), "flash")

# ── what it is (drawn) ──────────────────────────────────────────────────
shot("c1", lambda r, d: dict(beats=[TXT(0, en="The multiverse has countless universes", hl=["multiverse"], ml="മൾട്ടിവേഴ്സ്")], multi=dict(mode="many", at=0.05)), "smoke")
shot("c2", lambda r, d: dict(beats=[TXT(0, en="Each with its own reality, its own timeline, its own characters", hl=["reality,", "timeline,", "characters"])],
    multi=dict(mode="many", at=0.0, tags=[dict(text="OWN REALITY", at=r(WT["real"])), dict(text="OWN TIMELINE", at=r(WT["time"])), dict(text="OWN HEROES", at=r(WT["char"]))])), "flash")
shot("c3", lambda r, d: dict(beats=[TXT(0, en="But sometimes the boundary between two universes breaks…", hl=["boundary"]), TXT(r(WT["c3b"]), en="…and they collide", hl=["collide"], tone="alert")],
    multi=dict(mode="boundary", at=0.2, hit=r(WT["c3b"]) + 0.45)), "flash")
shot("c4", lambda r, d: dict(beats=[V([HORIZ, LINEUP], 0, en="This is called an incursion", hl=["incursion"], tone="alert")],
    collide=dict(at=0.1, len=1.0), title=dict(text="INCURSION", at=1.25, size=230, y=640, tone="alert")), "flash",
     sfx=lambda r: [FX(1.1, SD("hit-b"), 0.45), FX(1.23, SD("sting-b"), 0.4)])
shot("c5", lambda r, d: dict(beats=[V([RUINS, TOVER, SKYP, CRING, NYTOW, LINEUP], 0, tint="alert", tintAt=1.5, tone="alert",
    en="When two universes collide, reality itself starts to break", hl=["reality"])]), "shutter", sfx=lambda r: [FX(1.5, SX("glitch-b"), 0.35)])
shot("c6", lambda r, d: dict(beats=[TXT(0, en="In the end, one universe falls into the other…", hl=["falls"]), TXT(r(WT["c6b"]), en="…and both universes can be destroyed", hl=["destroyed"], tone="alert")],
    multi=dict(mode="fall", at=0.25, len=(r(42.95) - 0.25) / 0.62)), "smoke")
shot("c7", lambda r, d: dict(beats=[TXT(0, en="Not a planet, not a city being destroyed…", hl=["planet,", "city"]), TXT(r(C["c8"]) if "c8" in C else r(49.81), en="…a whole universe ceasing to exist", hl=["universe"], tone="alert")],
    multi=dict(mode="scale", at=0.1, tags=[dict(text="", at=r(WT["planet"])), dict(text="", at=r(WT["city"])), dict(text="", at=r(49.81))])), "flash")

# ── Multiverse of Madness ───────────────────────────────────────────────
shot("d1", lambda r, d: dict(beats=[WIDE([MQ_FALL1], 0, en="In the MCU, we first saw this seriously in Doctor Strange in the Multiverse of Madness", hl=["Multiverse", "of", "Madness"]),
    WIDE([MQ_TITLE], r(55.0))]), "smoke")
shot("d2", lambda r, d: dict(beats=[WIDE([MQ_FALL2], 0, en="Crossing from one universe into another is dangerous", hl=["dangerous"], tone="alert")]), "flash")
shot("d3", lambda r, d: dict(beats=[WIDE([MT_BLUE, MT_FALL, MT_FRAG, MT_FRAG2, MT_RED, MT_DARK], 0, en="Actions that affect another universe's reality can cause an incursion", hl=["incursion"],
    stamp="CAUSE OF INCURSION", stampAt=r(64.3))], stampSize=88), "flash")
shot("d4", lambda r, d: dict(beats=[V([C_SF, C_S3], 0, label="POST-CREDIT SCENE", en="Remember the post-credit scene…", hl=["post-credit"]),
    V([C_FACE, C_TEAR], r(WT["d4b"]), en="…where Clea takes Strange away?", hl=["Clea"], rings=[(0, .585, .36, 0.25, "CLEA", 170, "scarlet")])]), "smoke")
shot("d5", lambda r, d: dict(beats=[V([C_EYE], 0, en="Strange caused an incursion…", hl=["incursion…"], tone="alert", stamp="HE CAUSED ONE", stampAt=r(72.2)),
    V([C_PORT], r(WT["d5b"]), en="…and Clea takes him to fix it", hl=["fix"]), V([C_WALK] + C_TWO, r(WT["d5c"]))], stampSize=100), "flash")
shot("d6", lambda r, d: dict(beats=[V([SKYP, PLAN(.73, 1.2), CRING, NYFLY], 0, maxSlow=1.35, en="So incursions have already begun in the MCU", hl=["already"], tone="alert")],
    title=dict(text="ALREADY STARTED", at=r(79.4), size=150, y=640, tone="alert")), "flash", sfx=lambda r: [FX(r(79.38), SD("sting-a"), 0.45)])

# ── Doomsday: many at once ──────────────────────────────────────────────
shot("e1", lambda r, d: dict(beats=[V([PLAN(.19), PLAN(.73), S(104.3, 105.14, .50)], 0, en="Look closely at this shot in the Doomsday trailer…", hl=["Doomsday"],
    rings=[(0, .19, .38, 0.3, "1", 110, None), (1, .73, .33, 0.2, "2", 110, "alert")]),
    TXT(r(WT["e1b"]), en="…are several incursions happening at once?", hl=["several"], tone="alert")],
    multi=dict(mode="storm", at=r(WT["e1b"]), len=3.0)), "smoke")
shot("e2", lambda r, d: dict(beats=[V([HORIZ, TOVER, RUINS, DMAGIC], 0, tint="alert", tone="alert", en="Universes collapsing one by one…", hl=["one", "by", "one…"]),
    ]), "flash")
shot("e3", lambda r, d: dict(beats=[V([SAMB, S(158.1, 159.4, .35, .45)], 0, en="Are the Avengers alone enough to stop this?", hl=["enough"], stamp="ENOUGH?", stampAt=r(93.5), stampTone="green")]), "shutter")
shot("e4", lambda r, d: dict(beats=[V([S(158.1, 159.0, .30, .45)], 0, en="Maybe that's why Avengers, X-Men and the Fantastic Four all come together", hl=["Avengers,", "X-Men", "Fantastic", "Four"]),
    V([SAMB], r(WT["av"]) - 0.05, label="AVENGERS"), V([GAMB], r(WT["xm"]) - 0.05, label="X-MEN", tone="alert"), V([REED], r(WT["ff"]) - 0.05, label="FANTASTIC FOUR"),
    V([TBATTLE, BLAST1], r(WT["all"]) - 0.05)]), "flash",
     sfx=lambda r: [FX(r(WT["av"]), SD("hit-a"), 0.45), FX(r(WT["xm"]), SD("hit-b"), 0.4), FX(r(WT["ff"]), SD("slash-b"), 0.4)])

# ── Doom ─────────────────────────────────────────────────────────────────
shot("e5", lambda r, d: dict(beats=[V([DOOM, DHAND, DGREEN], 0, en="Is Doctor Doom coming to stop the incursions…", hl=["stop"], stamp="STOP IT?", stampAt=r(100.4), stampTone="green"),
    V([DFACE1, DFACE2, DMAGIC, DSENT, DARMS], r(WT["e5b"]), tint="green", en="…or to use the multiverse's destruction for his own goal?", hl=["own", "goal?"], tone="alert")],
    title=dict(text="OR USE IT?", at=r(103.1), size=170, y=640, tone="alert")), "smoke", sfx=lambda r: [FX(r(103.08), SD("sting-a"), 0.45)])
shot("e6", lambda r, d: dict(beats=[V([S(83.85, 85.8, .50, None, 1.15), S(138.25, 139.6, .50)], 0, tint="green", en="That's the biggest mystery we'll uncover in Doomsday", hl=["mystery"])],
    title=dict(text="THE MYSTERY", at=r(106.6), size=190, y=640)), "flash", sfx=lambda r: [FX(r(106.58), SX("psy-shine"), 0.35)])
shot("e7", lambda r, d: dict(beats=[V([PLAN(.73, 1.2), SKYP, CRING, NYTOW], 0, en="How can an incursion be stopped?", hl=["stopped?"], stamp="HOW TO STOP IT?", stampAt=r(109.4), stampTone="green"),
    V([NYFLY], r(WT["e7b"]), en="Let's see in the next video", hl=["next", "video"])], stampSize=96,
    title=dict(text="NEXT VIDEO", at=r(WT["e7b"]) + 0.15, size=170, y=640)), "flash")
shot("g1", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(C["g1"]) + 0.6, en="More Doomsday content: thank you!", hl=["Doomsday"]), "flash")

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
    """source point → screen px for a segment's crop (pan position at fraction k_in of the segment)"""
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

spec_path = os.path.join(ROOT, "scripts/doomsday/reels-incursion.json")
json.dump(dict(dir="public/doomsday/incursion", src=SRCS["dd"]["src"], srcSize=SRCS["dd"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music (levelled to -18 LUFS so both versions sit the same under the voice) ──
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.5,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
if YT:
    src, start = os.path.join(ROOT, "music/doomsday/Balefire.mp3"), 175.0   # user: a high moment from the very start
    credit = "Music: \"Balefire\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/incursion/portals.wav"), 25.36
    credit = "Music: \"Portals\" by Alan Silvestri (Avengers: Endgame, Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-ss", f"{start}", "-i", src, "-af", f"{fade},loudnorm=I=-18:TP=-2:LRA=11", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="What is an Incursion? (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=24, tag="INCURSION EXPLAINED"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.5, duckDb=-12, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, S_, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
