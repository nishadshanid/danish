#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "Avengers: Doomsday Final Trailer — top 5 moments" (vertical Short, 2026-11-23).

  python3 -I scripts/doomsday/build-dd-trailer-top5.py [youtube|instagram] [theme|safe]

Voice: public/audio/narration-dd-trailer-top5-<yt|ig>.wav (process_voice --enhance --df), laid in as recorded, except one
inserted silence (GAP) after "to me, my X-Men" (96.15 s, a -70 dB point) where Cyclops's real line from the trailer plays
with its own sound (BGM fades out under it through props.clipAt/clipLen). No time-stretch.
Line starts: scripts/doomsday/cuts-dd-trailer-top5-<platform>.json (pauses + Malayalam Whisper per chunk; "w:" = word times).
Clips: per-beat reels cut from the 4K trailer by scripts/doomsday/cut-reels.py (spec written here: reels-trailer-top5.json)
→ public/doomsday/trailer-top5-4k/, already 1080×1920 (pan baked in), real motion only (slow ≤ maxSlow, no held frames).
Music: theme = Alan Silvestri "The Avengers" (official audio, Marvel Music) from 0 s, so its loudest stretch (99.5–102.5 s)
lands on the charge right after the Cyclops clip; its quiet intro returns under the end card. Copyright-claim risk.
       safe  = Scott Buckley "Uprising" (CC BY 4.0) from 27.7 s, so its 2:06.98 drop lands on the same charge.
Writes src/data/stories/<id>(.timed).json with id dd-trailer-top5 (theme) or dd-trailer-top5-safe, and the bgm/voice wavs.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

BASE = "dd-trailer-top5"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "youtube"
MUSIC = sys.argv[2] if len(sys.argv) > 2 else "theme"
ID = BASE + ("-safe" if MUSIC == "safe" else "")
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
RAW = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{BASE}-{PLAT}.json")))
GAP0 = RAW["w:gap"]
CYC_SRC, CYC_LEN = 140.90, 2.45          # trailer time of "To me, my X-Men." (Whisper 141.0–143.0; music swell at 143.3)
GAP = CYC_LEN + 0.45
sh_ = lambda v: v + GAP if v >= GAP0 else v
C = {k: sh_(v) for k, v in RAW.items() if not k.startswith("w:")}
WT = {k[2:]: sh_(v) for k, v in RAW.items() if k.startswith("w:")}
WT["gap"] = GAP0
KEYS = list(C.keys())

# ── voice with the gap ───────────────────────────────────────────────────
y, sr = sf.read(os.path.join(ROOT, f"public/audio/narration-{BASE}-{TAG}.wav"))
y = y if y.ndim == 1 else y.mean(1)
g = int(GAP0 * sr)
y = np.concatenate([y[:g], np.zeros(int(GAP * sr)), y[g:]]).astype(np.float32)
WAV = f"audio/narration-{BASE}-{TAG}-gap.wav"
sf.write(os.path.join(ROOT, "public", WAV), y, sr)
END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 0.4

# Cyclops's own line from the trailer (the music under it is part of the trailer mix)
CYC = f"audio/{BASE}-cyclops.wav"
subprocess.run([FF, "-v", "error", "-y", "-ss", f"{CYC_SRC}", "-t", f"{CYC_LEN}", "-i", os.path.join(ROOT, "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8.mp4"),
                "-vn", "-af", f"afade=t=in:d=0.04,afade=t=out:st={CYC_LEN - 0.25}:d=0.25,loudnorm=I=-15:TP=-2:LRA=7", "-ar", "48000", "-ac", "2",
                os.path.join(ROOT, "public", CYC)], check=True)

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
T = lambda n: f"trailer-top5-4k/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
SX = lambda n: f"audio/sfx/doomsday/jean/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
SRC4K = "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4"
SW, SH = 3840, 1608

# Reels (revision 1, user 2026-11-24: "clips are pausing", "quality not good"): every beat is cut from the 4K trailer by
# scripts/doomsday/cut-reels.py straight to its final size, from one or more REAL shots of the same moment.
# Slow motion ≤ maxSlow (motion-interpolated), never a held frame. In/outs sit inside the ffmpeg scene-cut list.
def S(a, b, cx0, cx1=None, z=1.0, cy=0.5):
    """trailer segment a–b (s), crop centre cx0→cx1 (fraction of the 3840 width), zoom, vertical centre"""
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy]
def V(segs, at=0, maxSlow=1.3, rings=(), **kw):
    """a full-screen beat; rings = (segment index, src x, src y, seconds into that segment, label, radius, tone)"""
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), _rings=list(rings), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def SP(top, bot, at=0, labels=("", ""), tones=(None, None), **kw):
    d = dict(split=[dict(_reel=dict(segs=top, maxSlow=1.3), label=labels[0], tone=tones[0]), dict(_reel=dict(segs=bot, maxSlow=1.3), label=labels[1], tone=tones[1])], at=round(at, 2))
    d.update(kw)
    return d

shots = []
def shot(key, fn, transition=None, sfx=None):
    shots.append((key, fn, transition, sfx))

# footage index (4K trailer times)
DOOM = S(83.85, 85.8, .50)                       # Doom in the green cathedral
WIT = lambda cx, z=1.0: S(85.95, 86.65, cx, None, z)  # the three hooded figures (0.7 s: only ever replayed, never held)
DSENT, DARMS = S(136.8, 138.2, .47), S(138.25, 140.35, .50)
DGREEN, DHAND, DMAGIC = S(131.68, 132.12, .35), S(101.57, 102.13, .35), S(136.27, 136.75, .50)
DFACE1, DFACE2 = S(99.03, 99.42, .50), S(99.53, 99.96, .50)
LRED, SAMF, SMOKE, SBLAST, SSIL, BEAM = S(113.05, 114.5, .47), S(114.55, 114.97, .41), S(114.99, 115.55, .50), S(115.88, 116.06, .50), S(116.17, 116.9, .50), S(116.92, 117.72, .55)
SAMB = S(147.5, 149.0, .45)                      # Sam's shield in the battle
GF1, GF2, GT1, GT2 = S(133.40, 133.74, .50), S(133.77, 134.0, .50), S(134.06, 134.5, .53), S(134.56, 134.67, .53)
TSTR, TSTR2, TSTR3 = S(95.12, 96.24, .46), S(96.27, 96.62, .50), S(96.73, 97.0, .50)
TFLY, THAM, TFACEL, TEYES = S(97.27, 97.70, .55, .75), S(97.94, 98.42, .50), S(98.61, 98.92, .45), S(100.03, 100.67, .30)
TFACE, TCOCK, TDARK, TOVER = S(124.72, 126.2, .26), S(110.2, 112.1, .45), S(91.64, 92.28, .35), S(102.15, 103.43, .40, .60)
TBATTLE, TEAM = S(155.6, 157.7, .50), S(158.1, 161.07, .30, .60)
PLAN = lambda cx, z=1.0: S(92.95, 94.25, cx, None, z)
NYFLY, CRING, NYTOW = S(103.45, 105.14, .50), S(105.16, 105.5, .50), S(105.57, 105.97, .50)
HORIZ, LINEUP, SKYP, RUINS = S(126.22, 127.58, .15, .35), S(127.6, 128.45, .45, .60), S(135.4, 135.88, .45), S(100.69, 101.55, .60)
CYCV, BLAST1, BLAST2, SENT = S(141.0, 142.4, .66), S(161.09, 161.57, .45), S(161.62, 162.03, .45), S(162.17, 162.44, .50)
GAMB, MYST, SHANG, REED = S(144.3, 145.0, .48), S(145.6, 146.95, .40), S(151.1, 153.2, .45), S(153.62, 155.4, .62)

# ── hook ─────────────────────────────────────────────────────────────────
shot("a1", lambda r, d: dict(beats=[V([DOOM], 0, en="Avengers: Doomsday", ml="ട്രെയിലർ പുറത്തിറങ്ങി", hl=["Doomsday"], label="FINAL TRAILER"),
    V([GT1, GT2], r(0.75)), V([BLAST2], r(1.3), maxSlow=1.4), V([S(158.1, 159.4, .35, .45)], r(1.8))], capAt=0.25),
    sfx=lambda r: [FX(0.05, SD("riser-short"), 0.3)])
shot("a2", lambda r, d: dict(beats=[V([DSENT, DARMS], 0, en="The top 5 moments", hl=["top", "5"])], title=dict(text="TOP 5 MOMENTS", at=r(2.75), size=180, y=700)), "flash",
     sfx=lambda r: [FX(r(2.73), SD("hit-a"), 0.5)])

# ── #5 Avengers vs X-Men ────────────────────────────────────────────────
shot("b1", lambda r, d: dict(beats=[V([LRED, SAMF, SMOKE, SBLAST])], rank=dict(n=5, title="AVENGERS VS X-MEN", at=0.15, len=r(7.0) - 0.15)), "smoke",
     sfx=lambda r: [FX(0.15, SD("slash-a"), 0.55), FX(r(WT["b1b"]), SD("sting-a"), 0.35)])
shot("b2", lambda r, d: dict(badge=5, beats=[V([S(113.6, 114.5, .47), SMOKE, SBLAST, BEAM], 0, en="Sam Wilson's Captain America vs Cyclops", hl=["vs"]),
    V([SSIL, SAMB], r(W("b2", 0.5)), en="Did you see this fight?", hl=["fight?"])]), "flash")
shot("b3", lambda r, d: dict(badge=5, beats=[SP([SAMF, SSIL, SAMB], [LRED, CYCV], 0, labels=("AVENGERS", "X-MEN"), tones=(None, "alert"),
    en="Avengers on one side… X-Men on the other", hl=["Avengers", "X-Men"])], capY=1270), "shutter",
     sfx=lambda r: [FX(0.75, SD("hit-b"), 0.45)])
shot("b4", lambda r, d: dict(badge=5, beats=[V([DOOM, DARMS], 0, en="Before uniting against Doom… will they clash?", hl=["clash?"], stamp="CLASH FIRST?", stampAt=r(W("b4", 0.62)))]), "smoke")
shot("b5", lambda r, d: dict(badge=5, beats=[V([S(113.05, 113.9, .47), SAMF, SMOKE, SBLAST, BEAM, SSIL], 0, en="Heroes from different universes: just a misunderstanding?",
    hl=["misunderstanding?"], stamp="MISUNDERSTANDING?", stampAt=r(W("b5", 0.62)), stampTone="green"),
    V([SAMB], r(WT["b5b"]), en="We'll just have to watch!", hl=["watch!"])], stampSize=92), "flash")

# ── #4 Thor's golden lightning ──────────────────────────────────────────
shot("c1", lambda r, d: dict(beats=[V([GF1, GF2, GT1, GT2, TSTR, TSTR2], 0, tint="gold")], rank=dict(n=4, title="THOR'S GOLDEN LIGHTNING", at=0.15, len=r(23.9) - 0.15),
    sparks=dict(at=r(WT["c1b"]))), "smoke", sfx=lambda r: [FX(0.15, SD("slash-b"), 0.55), FX(r(WT["c1b"]), SD("spark"), 0.45)])
shot("c2", lambda r, d: dict(badge=4, beats=[V([TSTR, TSTR2], 0, en="We've seen Thor's lightning many times", hl=["lightning"]),
    V([TSTR3, TFLY, THAM, TFACEL], r(W("c2", 0.5)))]), "flash")
shot("c3", lambda r, d: dict(badge=4, beats=[V([GF1, GF2, GT1, S(133.77, 134.0, .50, None, 1.3), S(134.06, 134.5, .53, None, 1.4)], 0, tint="gold", tintAt=0.3,
    en="But this GOLD lightning in the trailer…", hl=["GOLD"]), V([TFACE], r(W("c3", 0.55)), tint="gold")], sparks=dict(at=0.4)), "flash",
     sfx=lambda r: [FX(0.35, SD("shimmer"), 0.45)])
shot("c4", lambda r, d: dict(badge=4, beats=[V([S(134.06, 134.5, .53, None, 1.3), GT2, TBATTLE], 0, tint="gold", en="A more powerful form of the Odin Force he inherited from Odin?",
    hl=["Odin", "Force"], stamp="ODIN FORCE?", stampAt=r(W("c4", 0.25)), stampTone="green"), V([TCOCK], r(W("c4", 0.62)), tint="gold")], sparks=dict(at=0.2)), "shutter")
shot("c5", lambda r, d: dict(badge=4, beats=[V([TEYES, TFACEL, TDARK, THAM, TOVER], 0, tint="gold", tintAt=0.8, en="Through this movie, Thor takes the Odin Force…", hl=["Odin", "Force…"])]), "flash")
shot("c6", lambda r, d: dict(badge=4, beats=[V([S(155.6, 158.0, .50), TFLY], 0, en="…and becomes the most powerful Thor ever", hl=["most", "powerful"]),
    V([TFACE], r(WT["c6b"]), en="We wait for that!", hl=["wait"])], title=dict(text="PEAK THOR", at=r(W("c6", 0.35)), size=210, y=640)), "flash",
     sfx=lambda r: [FX(r(W("c6", 0.35)), SX("psy-shine"), 0.35)])

# ── #3 Multiple incursion ───────────────────────────────────────────────
shot("d1", lambda r, d: dict(beats=[V([PLAN(.73), SKYP, CRING, NYTOW, TOVER])], rank=dict(n=3, title="MULTIPLE INCURSION", at=0.15, len=r(44.35) - 0.15)), "smoke",
     sfx=lambda r: [FX(0.15, SD("hit-a"), 0.55), FX(r(WT["d1b"]), SX("rev-dark"), 0.35)])
shot("d2", lambda r, d: dict(badge=3, beats=[V([PLAN(.19), S(104.3, 105.14, .50)], 0, maxSlow=1.45, en="Two massive planets in New York's sky", hl=["planets"], rings=[(0, .19, .38, 0.5, "WORLD 1", 120, None)]),
    V([PLAN(.73), S(103.45, 104.3, .50)], 2.6, maxSlow=1.45, rings=[(0, .73, .33, 0.25, "WORLD 2", 120, "alert")])]), "flash")
shot("d3", lambda r, d: dict(badge=3, beats=[V([HORIZ, LINEUP, SKYP, TOVER, RUINS], 0, en="Not an ordinary invasion… a sign the multiverse is breaking", hl=["multiverse"], tone="alert",
    stamp="INCURSION", stampAt=r(W("d3", 0.55)))]), "smoke")
shot("d4", lambda r, d: dict(badge=3, beats=[V([PLAN(.73, 1.35), RUINS, TOVER], 0, maxSlow=1.45, en="One Earth is already damaged", hl=["damaged"], tone="alert",
    rings=[(0, .73, .33, 0.4, "DAMAGED", 150, "alert")])]), "flash")
shot("d5", lambda r, d: dict(badge=3, beats=[V([SKYP, NYFLY, CRING, NYTOW, S(126.22, 127.0, .20)], 0, maxSlow=1.35, en="When universes collide into ours…", hl=["collide"], tone="alert")],
    collide=dict(at=0.6, len=r(C["d6"]) - 0.9)), "shutter", sfx=lambda r: [FX(0.6, SX("riser-s"), 0.35), FX(r(C["d6"]) - 0.3, SD("hit-b"), 0.5)])
shot("d6", lambda r, d: dict(badge=3, beats=[V([S(126.22, 127.58, .20, .35), LINEUP], 0, en="…that's an incursion", hl=["incursion"])], title=dict(text="INCURSION", at=0.45, size=220, y=650, tone="alert")), "flash",
     sfx=lambda r: [FX(0.43, SD("sting-b"), 0.45)])
shot("d7", lambda r, d: dict(badge=3, beats=[V([PLAN(.19, 1.2), CRING, NYFLY], 0, maxSlow=1.4, en="A detailed video on this… coming soon", hl=["soon"], stamp="VIDEO SOON", stampAt=r(W("d7", 0.45)), stampTone="green")]), "flash")

# ── #2 Doom's Latverian witches ─────────────────────────────────────────
shot("e1", lambda r, d: dict(beats=[V([DOOM, WIT(.50), DGREEN, DMAGIC])], rank=dict(n=2, title="DOOM'S LATVERIAN WITCHES", at=0.15, len=r(68.5) - 0.15)), "smoke",
     sfx=lambda r: [FX(0.15, SD("slash-a"), 0.55), FX(r(WT["e1b"]), SX("glitch-b"), 0.3)])
shot("e2", lambda r, d: dict(badge=2, beats=[V([DOOM], 0, en="Three mysterious hooded figures behind Doctor Doom", hl=["hooded"]),
    V([WIT(.34)], 2.45, maxSlow=1.45, rings=[(0, .26, .32, 0.1, "1", 100, None), (0, .42, .33, 0.35, "2", 100, None)]),
    V([WIT(.70)], 3.3, maxSlow=1.45, rings=[(0, .70, .40, 0.1, "3", 110, None)])]), "flash")
shot("e3", lambda r, d: dict(badge=2, beats=[V([DFACE1, DFACE2, DHAND, DGREEN, DMAGIC, S(138.25, 139.2, .50)], 0, en="Many believe they are Latverian witches", hl=["Latverian", "witches"],
    stamp="LATVERIAN WITCHES?", stampAt=r(W("e3", 0.5)), stampTone="green")], stampSize=86), "shutter")
shot("e4", lambda r, d: dict(badge=2, beats=[V([WIT(.42)], 0, maxSlow=1.45, en="The most interesting part: one of them may be Wanda Maximoff", hl=["Wanda", "Maximoff"]),
    V([WIT(.70, 1.25)], 0.95, maxSlow=1.45, tint="scarlet", rings=[(0, .70, .40, 0.1, "WANDA?", 170, "scarlet")]),
    V([WIT(.70, 1.6)], 1.9, maxSlow=1.45, tint="scarlet", rings=[(0, .70, .40, 0.05, "WANDA?", 200, "scarlet")]),
    V([DOOM, DMAGIC], 2.85, tint="scarlet")]), "flash", sfx=lambda r: [FX(0.95, SX("psy-hum"), 0.4)])
shot("e5", lambda r, d: dict(badge=2, beats=[V([DHAND, DGREEN, DFACE1, DFACE2, DMAGIC, S(97.94, 98.42, .62)], 0, en="VisionQuest's post-credit scene: Doom comes to collect Wanda", hl=["VisionQuest", "Wanda"]),
    V([DSENT, S(83.85, 84.9, .50)], r(W("e5", 0.55)))]), "flash")
shot("e6", lambda r, d: dict(badge=2, beats=[V([WIT(.70, 1.1)], 0, maxSlow=1.45, tint="scarlet", en="So Wanda's return is almost confirmed", hl=["Wanda's", "return"],
    stamp="ALMOST CONFIRMED", stampAt=r(W("e6", 0.55)), stampTone="green"), V([DOOM, DGREEN], 0.95, tint="scarlet"), V([WIT(.42)], 3.6, maxSlow=1.45, tint="scarlet"),
    V([DARMS], 4.55, tint="scarlet")], stampSize=96), "shutter", sfx=lambda r: [FX(0.3, SX("bloom"), 0.3)])

# ── #1 "To me, my X-Men" ─────────────────────────────────────────────────
# the Cyclops beat plays at real speed from 140.90 together with its own sound, and runs on into the trailer's next shot
shot("f1", lambda r, d: dict(beats=[V([DSENT, DGREEN], 0), V([DARMS], r(WT["xmen"]) - 0.1),
    V([S(140.9, 143.58, .66), S(143.62, 145.6, .48)], r(GAP0 + 0.05), maxSlow=1.0, label="CYCLOPS", tone="alert")],
    rank=dict(n=1, title="THE BIGGEST MOMENT", at=0.15, len=r(WT["xmen"]) - 0.3), title=dict(text="TO ME, MY X-MEN", at=r(WT["xmen"]), size=150, y=700, until=r(GAP0)),
    sound=dict(src=CYC, at=r(GAP0 + 0.05), vol=1.0), clipAt=r(GAP0 + 0.05), clipLen=CYC_LEN), "smoke",
     sfx=lambda r: [FX(0.13, SX("deep-3"), 0.6), FX(r(WT["xmen"]), SD("sting-a"), 0.45)])
shot("f2", lambda r, d: dict(badge=1, beats=[V([SAMB], 0, label="AVENGERS", en="Avengers, X-Men, Fantastic Four", hl=["Avengers", "X-Men", "Fantastic", "Four"]),
    V([GAMB], r(WT["f2x"]) - 0.05, label="X-MEN"), V([REED], r(WT["f2f"]) - 0.05, label="FANTASTIC FOUR")]), "flash",
     sfx=lambda r: [FX(0.1, SD("hit-a"), 0.5), FX(r(WT["f2x"]), SD("hit-b"), 0.45), FX(r(WT["f2f"]), SD("slash-b"), 0.45)])
shot("f3", lambda r, d: dict(badge=1, beats=[V([CYCV, BLAST1, BLAST2, SENT], 0, maxSlow=1.45, en="…with Cyclops's iconic line", hl=["Cyclops's"])]), "flash",
     sfx=lambda r: [FX(r(W("f3", 0.3)), SX("psy-shine"), 0.35)])
shot("f4", lambda r, d: dict(badge=1, beats=[V([TEAM], 0, en="Everyone charges together against Doom", hl=["Doom"]),
    V([S(138.25, 139.6, .50)], r(W("f4", 0.5)), en="…and Doom's Sentinel army", hl=["Sentinel"]), V([DSENT, SENT], r(W("f4", 0.8)))]), "flash",
     sfx=lambda r: [FX(r(W("f4", 0.8)), SD("slash-a"), 0.45)])
shot("f5", lambda r, d: dict(badge=1, beats=[V([MYST, S(149.3, 149.9, .50)], 0, maxSlow=1.35, en="The biggest superhero team-up we've waited for in the MCU", hl=["biggest", "team-up"]),
    V([SHANG], r(W("f5", 0.35))), V([TBATTLE], r(W("f5", 0.68)))], title=dict(text="BIGGEST TEAM-UP", at=r(W("f5", 0.35)), size=150, y=620, until=r(W("f5", 0.9)))), "flash")
shot("f6", lambda r, d: dict(badge=1, beats=[V([S(158.1, 161.07, .40, .55, 1.1)], 0, en="What moment could be bigger than this?", hl=["bigger"])]), "shutter")

# ── engagement + end card ───────────────────────────────────────────────
PICK_SEGS = {"pick-5": S(116.92, 117.4, .55), "pick-4": S(134.1, 134.4, .53), "pick-3": S(92.8, 93.2, .73), "pick-2": S(86.2, 86.5, .34), "pick-1": S(141.6, 142.0, .66)}
PICKS = [dict(media=T("pick-5"), n=5, title="AVENGERS VS X-MEN"), dict(media=T("pick-4"), n=4, title="GOLD LIGHTNING"),
         dict(media=T("pick-3"), n=3, title="INCURSION"), dict(media=T("pick-2"), n=2, title="LATVERIAN WITCHES"),
         dict(media=T("pick-1"), n=1, title="TO ME, MY X-MEN")]
shot("f7", lambda r, d: dict(beats=[V([S(149.2, 152.0, .50), S(155.6, 156.9, .50)], 0, en="Which moment hyped you the most? Comment!", hl=["Comment!"])], quiet=True, capY=1270,
    picks=dict(items=PICKS, at=0.3, commentAt=r(WT["comment"]))), "flash",
     sfx=lambda r: [FX(0.3, SD("whoosh-b"), 0.3), FX(r(WT["comment"]), SD("click"), 0.45)])
shot("g1", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(WT["press"]) + 0.4, en="More Doomsday content: thank you!", hl=["Doomsday"]), "flash")

# ── fit the shots to the take; turn every beat into its reel ────────────
REELS = {n: dict(w=540, h=960, need=0, segs=[sg], maxSlow=1.0) for n, sg in PICK_SEGS.items()}
def reel(name, spec, need, w=1080, h=1920):
    segs = spec["segs"]
    total = sum(sg[1] for sg in segs)
    slow = max(1.0, need / total)
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=segs, maxSlow=spec["maxSlow"])
    return slow
def screen(sg, sx, sy, k_in, w=1080, h=1920):
    """source point → screen px for a segment's crop (pan position at fraction k_in of the segment)"""
    st, du, cx0, cx1, z, cy = sg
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
            slow = reel(name, b.pop("_reel"), need)
            b["media"] = T(name)
            rings = []
            segs = REELS[name]["segs"]
            for (si, sx, sy, off, label, rad, tn) in b.pop("_rings"):
                t0 = sum(sg[1] for sg in segs[:si]) * slow
                x, yv = screen(segs[si], sx, sy, off / (segs[si][1] * slow))
                rg = dict(x=x, y=yv, at=round(t0 + off, 2), until=round(t0 + segs[si][1] * slow, 2), label=label, r=rad)
                if tn: rg["tone"] = tn
                rings.append(rg)
            if rings: b["rings"] = rings
        for h_, half in zip(("t", "b"), b.get("split", [])):
            name = f"{key}-{j}{h_}"
            reel(name, half.pop("_reel"), need, h=954)
            half["media"] = T(name)
            if half.get("tone") is None: half.pop("tone", None)
    sh = dict(scene="rcPlatform" if key == "g1" else "ddFull", durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, "scripts/doomsday/reels-trailer-top5.json")
json.dump(dict(dir="public/doomsday/trailer-top5-4k", src=SRC4K, srcSize=[SW, SH], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)
# ── music ────────────────────────────────────────────────────────────────
v = lambda k: OFF + C[k]
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}.wav")
fade_end = f"afade=t=out:st={total - 2.0:.2f}:d=2.2"
if MUSIC == "safe":
    src = os.path.join(ROOT, "music/doomsday/Uprising.mp3")
    subprocess.run([FF, "-v", "error", "-y", "-ss", "27.7", "-i", src, "-af", f"afade=t=in:st=0:d=0.6,{fade_end},atrim=0:{total + 0.5:.2f}", "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"Uprising\" by Scott Buckley (CC BY 4.0)"
else:
    src = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav")
    tail_at = 117.9  # the theme's own ending is done by ~118.3; its quiet intro returns as a bed under the comment/end card
    fc = (f"[0:a]atrim=0:{tail_at + 0.6},afade=t=out:st={tail_at - 0.2}:d=0.8[a];"
          f"[1:a]atrim=0:{total - tail_at + 1},afade=t=in:d=0.8,volume=1.6,adelay={int(tail_at * 1000)}|{int(tail_at * 1000)}[b];"
          f"[a][b]amix=inputs=2:normalize=0:duration=longest,{fade_end},atrim=0:{total + 0.5:.2f}")
    subprocess.run([FF, "-v", "error", "-y", "-i", src, "-i", src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"The Avengers\" by Alan Silvestri (Marvel Music)"

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Avengers: Doomsday Final Trailer — Top 5 Moments", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=25, tag="FINAL TRAILER · TOP 5"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}.wav", bgmVolume=0.5, duckDb=-12, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, S_, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
