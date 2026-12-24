#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "Doctor Doom's mysterious bandage" (Lost Family Theory, vertical Short, 2026-11-29).

  python3 -I scripts/doomsday/edit-dd-doom-bandage.py          # once: raw take → both platform takes (clicks, room tone)
  python3 -I scripts/voice/process_voice.py dd-doom-bandage-ig recordings/dd-doom-bandage-instagram.wav --enhance --no-trim
  python3 -I scripts/voice/process_voice.py dd-doom-bandage-yt recordings/dd-doom-bandage-youtube.wav --enhance --no-trim
  python3 -I scripts/doomsday/build-dd-doom-bandage.py [instagram|youtube]

Voice: one take (Doomsday/Doom Costume/Doom_Costume.mp3, Instagram); YouTube gets "subscribe" for "follow". No pause
cuts, no time-stretch. Cue times below are RAW take times (E() maps them through the edit). No video hook (user): a
drawn opener, then the official 4K Doomsday trailer shows the band on Doom's left arm (target ring).
Music (user): instagram = Silvestri "The Avengers" from 0:15 (engaging; no official Doom theme exists);
youtube = Scott Buckley "Juggernaut" from 1:50 (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-doom-bandage"
EP = "doom-bandage"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EMAP = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{BASE}.json")))[PLAT]
OFF, PRE, TR = 0.35, 0.22, 0.4
ENDTAIL = 1.4

def E(t):
    r0, e0 = EMAP[0]
    for r, e in EMAP:
        if t >= r - 1e-6: r0, e0 = r, e
    return e0 + (t - r0)
N = E

# ── voice with punch ─────────────────────────────────────────────────────
src_v = os.path.join(ROOT, f"public/audio/narration-{BASE}-{TAG}.wav")
WAV = f"audio/narration-{BASE}-{TAG}-punch.wav"
punch = ("acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2:knee=4,"
         "equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=180:t=q:w=1:g=1,loudnorm=I=-16:TP=-1.5:LRA=7")
subprocess.run([FF, "-v", "error", "-y", "-i", src_v, "-af", punch, "-ar", "48000", "-ac", "1", os.path.join(ROOT, "public", WAV)], check=True)
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr

DTF = "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4"
SRCS = {"dt": dict(src=DTF, srcSize=[3840, 1608])}

# ── stills (cached) ──────────────────────────────────────────────────────
SD_DIR = os.path.join(ROOT, f"public/doomsday/{EP}")
os.makedirs(SD_DIR, exist_ok=True)
STILLS = {"p-band": (84.8, "crop=1600:1000:1600:500"), "p-mask": (99.4, "crop=2400:1608:720:0"), "p-doom": (84.5, "crop=1800:1608:1020:0")}
for name, (t, crop) in STILLS.items():
    out = os.path.join(SD_DIR, name + ".jpg")
    if not os.path.exists(out):
        subprocess.run([FF, "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", os.path.join(ROOT, DTF), "-frames:v", "1", "-vf", crop + ",scale=1280:-2", "-q:v", "2", out], check=True)

T = lambda n: f"{EP}/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
DT = lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S("dt", a, b, cx0, cx1, z, cy)
def V(segs, at=0, maxSlow=1.3, **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)

# the band on Doom's left arm, framed: hall shot (band at src 2340,1300) and battlefield (2580,1100)
HALL_BAND = lambda a=83.79, b=85.92: DT(a, b, 0.609, None, 2.2, 1.0)
RING_HALL = dict(x=690, y=985, r=190)
FIELD_BAND = lambda: DT(138.22, 140.39, 0.672, None, 1.8, 0.672)
RING_FIELD = dict(x=330, y=760, r=170)

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── the costume detail ───────────────────────────────────────────────────
say("a1", 0.0, lambda r, d: dict(beats=[TXT(0, en="Did you notice this one thing in Doctor Doom's costume?", hl=["Doctor", "Doom's", "costume?"])],
    doom=dict(mode="opener", at=0.0), capAt=0.4), None)
say("a2", 2.99, lambda r, d: dict(beats=[
    V([DT(83.79, 85.92, 0.55)], 0, en="This mysterious bandage on Doom's arm…", hl=["mysterious", "bandage"], label="AVENGERS: DOOMSDAY · OFFICIAL TRAILER", tone="steel"),
    V([HALL_BAND(84.4, 85.92)], r(4.55), push=0.05, label="THE BANDAGE", rings=[dict(RING_HALL, at=0.15)])]), "flash",
    sfx=lambda r: [FX(r(4.6), SD("lock"), 0.4)])
say("a3", 6.17, lambda r, d: dict(beats=[
    V([FIELD_BAND()], 0, push=0.04, en="Why would Doom wear it?", hl=["Why"], stamp="WHY?", stampAt=0.9)], stampY=430), "flash")

# ── the theories ─────────────────────────────────────────────────────────
THEORIES = [("Just part of the armour?", 8.45, ""), ("An old battle wound?", 9.15, ""), ("A symbol of Latveria?", 9.85, ""), ("Something from someone he lost…", 10.55, "hot")]
say("b1", 8.15, lambda r, d: dict(beats=[TXT(0, en="Fans are already discussing lots of theories about it", hl=["theories"])],
    doom=dict(mode="theories", at=0.05, tags=[dict(text=x, at=r(t), sub=s) for x, t, s in THEORIES])), "smoke")
say("b2", 11.28, lambda r, d: dict(beats=[
    V([DT(83.79, 85.92, 0.5), DT(85.92, 86.67, 0.4)], 0, tint="gold", en="The most interesting one is the Lost Family Theory", hl=["Lost", "Family", "Theory"])],
    title=dict(text="THE LOST FAMILY THEORY", at=r(13.05), size=104, y=640)), "flash",
    sfx=lambda r: [FX(r(13.03), SD("boom"), 0.5)])   # the one deep hit of the video

# ── the theory itself ────────────────────────────────────────────────────
say("c1", 14.55, lambda r, d: dict(beats=[TXT(0, en="It says Doom once had a family of his own…", hl=["family"]),
    TXT(r(17.25), en="…and to remember the wife and child he lost, he ties a piece of their clothing on his arm", hl=["wife", "child", "lost,"])],
    doom=dict(mode="family", at=0.05, tags=[dict(text="HIS OWN FAMILY", at=r(15.3))], crumbleAt=r(18.9), wrapAt=r(21.1), stampAt=r(22.3))), "flash")

# ── think about it ───────────────────────────────────────────────────────
say("d1", 24.12, lambda r, d: dict(beats=[
    V([DT(95.09, 96.26, 0.55)], 0, en="Think about it…", hl=["Think"]),
    V([DT(138.22, 140.39, 0.5)], r(25.28), en="…the Doctor Doom who wants to rule the whole world…", hl=["rule"], label="RULER OF THE WORLD", tone="alert"),
    V([DT(98.93, 99.97, 0.52), DT(97.72, 98.43, 0.6), DT(101.56, 101.81, 0.45)], r(27.55), en="…the man everyone fears…", hl=["fears…"], stamp="FEARED BY ALL", stampAt=0.6)], stampY=430), "smoke")
say("d2", 29.70, lambda r, d: dict(beats=[TXT(0, en="…what if, inside him, a man still grieves the family he lost?", hl=["grieves"])],
    doom=dict(mode="inside", at=0.05, tags=[dict(text="DOCTOR DOOM", at=0.05, media=T("p-mask.jpg"))], stampAt=r(31.6))), "flash")

# ── not just a costume ───────────────────────────────────────────────────
say("e1", 34.11, lambda r, d: dict(beats=[
    V([HALL_BAND()], 0, push=0.05, en="Seen that way, the bandage isn't just a costume detail", hl=["isn't", "just"], rings=[dict(RING_HALL, at=0.2)]),
    V([FIELD_BAND()], r(35.75), push=0.04, stamp="NOT JUST A COSTUME", stampAt=0.15, stampTone="green")], stampY=430), "flash")
say("e2", 37.03, lambda r, d: dict(beats=[TXT(0, en="It could be an emotional link to Doom's past", hl=["past"])],
    doom=dict(mode="link", at=0.05, tags=[dict(text="", at=0.05, media=T("p-band.jpg"), pos="35% 70%")], stampAt=r(38.7))), "smoke")
say("e3", 40.02, lambda r, d: dict(beats=[
    V([DT(98.93, 99.97, 0.52), DT(83.79, 85.92, 0.5)], 0, en="But Marvel hasn't officially confirmed any of this", hl=["hasn't"], tone="alert",
      stamp="NOT CONFIRMED", stampAt=1.5, stampTone="alert")], stampY=860), "flash")

# ── your turn ────────────────────────────────────────────────────────────
say("f1", 43.25, lambda r, d: dict(beats=[TXT(0, en="What do you think?", hl=["you"]),
    TXT(r(44.52), en="Just a costume detail… or a deeper story behind it?", hl=["costume", "detail…", "deeper", "story"])],
    witch=dict(mode="suspects", at=0.0, allAt=0.15, allText="WHAT DO YOU THINK?", commentAt=r(48.36),
               tags=[dict(text="COSTUME DETAIL", at=r(44.6), media=T("p-band.jpg")), dict(text="DEEPER STORY", at=r(46.3), media=T("p-mask.jpg"))])), "flash")
say("g1", 49.40, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(51.8),
    en="More Doomsday content like this — Danish of All Trades", hl=["Danish"]), "flash", scene="rcPlatform")

# ── fit the shots; turn every beat into its reel ────────────────────────
REELS = {}
def reel(name, segs, maxSlow, need, w=1080, h=1920):
    srcs = {sg[6] for sg in segs}
    assert len(srcs) == 1, f"{name}: one source per reel ({srcs})"
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=maxSlow, **SRCS[srcs.pop()])

starts = [0.0 if i == 0 else OFF + s[1] for i, s in enumerate(shots)]
total = OFF + END + ENDTAIL
out = []
for i, (key, t0, scene, fn, tr, sfx) in enumerate(shots):
    s0 = starts[i]
    nxt = starts[i + 1] if i + 1 < len(starts) else total
    d = round(nxt - s0 + (TR if i + 1 < len(starts) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + N(t) - s, 2) if t is not None else None))(s0)
    props = fn(rel, d)
    beats = props.get("beats", [])
    for j, b in enumerate(beats):
        a0 = b.get("at", 0)
        need = (beats[j + 1]["at"] if j + 1 < len(beats) else d) - a0 + 0.05
        if "_reel" in b:
            name = f"{key}-{j}"
            rs = b.pop("_reel")
            reel(name, rs["segs"], rs["maxSlow"], need)
            b["media"] = T(name)
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{EP}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=DTF, srcSize=[3840, 1608], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.3,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
LN = "loudnorm=I=-18:TP=-2:LRA=11"
if YT:
    src, start = os.path.join(ROOT, "music/doomsday/Juggernaut.mp3"), 110.0
    credit = "Music: \"Juggernaut\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav"), 15.0
    credit = "Music: Alan Silvestri \"The Avengers\" (Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Doctor Doom's Mysterious Bandage: the Lost Family Theory (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=18, tag="DOOM THEORY"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
