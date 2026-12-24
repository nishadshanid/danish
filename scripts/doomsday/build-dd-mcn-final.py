#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "3 key X-Men: Cyclops, Mystique, Nightcrawler" (vertical Short, 2026-12-07).

  python3 -I scripts/doomsday/edit-dd-mcn-final.py     # once: raw take → both platform takes (YouTube: follow → subscribe)
  python3 -I scripts/voice/process_voice.py dd-mcn-final-ig recordings/dd-mcn-final-instagram.wav --enhance --df --no-trim
  python3 -I scripts/voice/process_voice.py dd-mcn-final-yt recordings/dd-mcn-final-youtube.wav --enhance --df --no-trim
  python3 -I scripts/doomsday/build-dd-mcn-final.py [instagram|youtube]

Voice: one clean take (Doomsday/MCN Final/MCN_FINAL.mp3). Cue times below are RAW take times (E() maps them through the edit).
Picture: Cyclops and Mystique from the 4K Doomsday trailer (full screen); older films as sharp widescreen frames:
X2 White House scene (Nightcrawler), Days of Future Past Paris scene (Mystique), The Last Stand lake scene, the
Apocalypse final trailer, the Doomsday Special Look (Cyclops) and First Class trailer 2 (Xavier, Magneto).
Music: instagram = John Ottman "Suite from X2" (the X-Men theme) from 18 s; youtube = Scott Buckley "Juggernaut"
finale (CC BY 4.0), ending on the end card.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-mcn-final"
EP = "mcn-final"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EMAP = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{BASE}.json")))[PLAT]
OFF, PRE, TR = 0.35, 0.22, 0.4
ENDTAIL = 1.6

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

SRCS = {
    "dt": dict(src="media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4", srcSize=[3840, 1608]),
    "ov": dict(src="media-src/doomsday/mcn/yt-StnmzjqMKRo.mp4", srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),                   # X2: Nightcrawler in the White House
    "df": dict(src="media-src/doomsday/mcn/yt-ijWWFq8iuUk.mp4", srcSize=[1920, 1080], srcBox=[130, 140, 1790, 800], srcFps="30/1"),    # Days of Future Past: Mystique in Paris
    "sl": dict(src="media-src/doomsday/mcn/yt-X1aFkAkFASk.mp4", srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),                   # Doomsday Special Look
    "ls": dict(src="media-src/doomsday/mcn/yt-KcvfyztYp4w.mp4", srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),                   # The Last Stand: the lake
    "ap": dict(src="media-src/doomsday/mcn/yt-Jer8XjMrUB4.mp4", srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),                   # Apocalypse final trailer
    "fc": dict(src="media-src/doomsday/magneto-profx/yt-UrbHykKUfTM.mp4", srcSize=[1280, 720], srcBox=[0, 86, 1280, 546]),           # First Class trailer 2
}
SD_DIR = os.path.join(ROOT, f"public/doomsday/{EP}")
os.makedirs(SD_DIR, exist_ok=True)

T = lambda n: f"{EP}/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
DT = lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S("dt", a, b, cx0, cx1, z, cy)
X = lambda k: (lambda a, b: S(k, a, b))
OV, DF, SL, LS, AP, FC = X("ov"), X("df"), X("sl"), X("ls"), X("ap"), X("fc")
def V(segs, at=0, maxSlow=1.3, **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), at=round(at, 2))
    d.update({k: v for k, v in kw.items() if v is not None})
    return d
def WIDE(segs, at=0, tag="", maxSlow=1.3, **kw):
    """a widescreen beat (1080×452 reel in a frame over a blurred copy): 1080p scope footage stays sharp"""
    d = V(segs, at, maxSlow, **kw)
    d["_wide"] = True
    d["wide"] = tag
    return d
def TXT(at=0, **kw):
    return dict(at=round(at, 2), **kw)

# 4K Doomsday trailer
CYC = lambda z=1.0, cy=.5: DT(141.0, 143.0, .53, .55, z, cy)   # his face sits at x 0.53–0.55 until the camera pushes past it at 143.0   # Cyclops, hand on his visor ("To me, my X-Men")
CYC_FRONT, BLAST, SENT = DT(161.09, 161.57, .45), DT(161.62, 162.03, .45), DT(162.17, 162.44, .50)
LINEUP, FIELD = DT(160.0, 161.05, .5), DT(143.65, 145.55, .48)
MYST = DT(145.6, 146.95, .62, .38)
HALL, WITCH, BOLT = DT(83.79, 85.92, .45, .6), DT(85.92, 86.67, 0.4), DT(95.09, 96.26, 0.55)

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── intro ────────────────────────────────────────────────────────────────
say("h1", 0.17, lambda r, d: dict(beats=[
    V([CYC_FRONT, BLAST, SENT], 0, maxSlow=1.4, label="CYCLOPS", en="3 key X-Men characters of Avengers: Doomsday", ml="പ്രധാനപ്പെട്ട X-Men കഥാപാത്രങ്ങൾ", hl=["3", "X-Men"]),
    WIDE([DF(136.55, 138.2)], 1.5, tag="MYSTIQUE"),
    WIDE([OV(68.9, 69.58), OV(128.12, 129.3)], 3.0, tag="NIGHTCRAWLER")],
    capAt=0.05, title=dict(text="X-MEN", at=0.12, size=230, y=1030)), None, sfx=lambda r: [FX(0.05, SD("glitch"), 0.35)])

# ── 01 Cyclops ───────────────────────────────────────────────────────────
say("c1", 4.57, lambda r, d: dict(beats=[
    V([CYC()], 0, label="01 / 03", en="First: Cyclops", hl=["Cyclops"]),
    WIDE([AP(74.78, 75.37), AP(145.43, 146.93)], r(6.30), tag="REAL NAME", maxSlow=1.35, en="His real name is Scott Summers", ml="സ്കോട്ട് സമ്മേഴ്സ്", hl=["Scott", "Summers"],
         stamp="SCOTT SUMMERS", stampAt=0.45, stampTone="green")],
    title=dict(text="CYCLOPS", at=r(5.18), size=210, y=1010, until=r(6.30) - 0.15), stampY=1090, stampSize=96), "flash",
    sfx=lambda r: [FX(r(5.18), SD("slam"), 0.4)])
say("c2", 8.79, lambda r, d: dict(beats=[
    WIDE([LS(37.72, 40.1)], 0, tag="OPTIC BLAST", en="He fires powerful laser beams from his eyes", hl=["laser", "beams", "eyes"], tone="alert"),
    WIDE([AP(95.25, 96.55)], r(10.61), tag="OPTIC BLAST", maxSlow=1.45, tint="alert")]), "smoke",
    sfx=lambda r: [FX(0.55, SD("spark"), 0.4)])
say("c3", 12.08, lambda r, d: dict(beats=[
    WIDE([SL(66.88, 67.98)], 0, tag="THE VISOR", maxSlow=1.4, en="A special visor keeps it under control", hl=["visor", "control"]),
    V([CYC(1.45, .55)], 1.45, label="THE VISOR")]), "flash")
say("c4", 14.85, lambda r, d: dict(beats=[
    V([CYC_FRONT, BLAST, FIELD], 0, maxSlow=1.35, en="One of the main leaders of the X-Men", ml="X-Men ടീമിന്റെ ലീഡർ", hl=["leaders"], stamp="LEADER", stampAt=r(16.2), stampTone="green")],
    stampY=820), "smoke")

# ── 02 Mystique ──────────────────────────────────────────────────────────
say("m1", 18.09, lambda r, d: dict(beats=[
    WIDE([DF(125.05, 128.65)], 0, tag="02 / 03", en="Second: Mystique", hl=["Mystique"])],
    title=dict(text="MYSTIQUE", at=r(18.92), size=200, y=1030)), "flash",
    sfx=lambda r: [FX(r(18.92), SD("hit-a"), 0.4)])
say("m2", 20.05, lambda r, d: dict(beats=[
    WIDE([DF(116.6, 119.2), DF(121.6, 122.95)], 0, tag="SHAPE-SHIFTER", en="A mutant who can take anyone's form", ml="ആരുടെ രൂപവും എടുക്കും", hl=["anyone's", "form"])]), "smoke",
    sfx=lambda r: [FX(0.6, SD("shimmer"), 0.4)])
say("m3", 23.06, lambda r, d: dict(beats=[
    WIDE([DF(111.1, 113.4)], 0, tag="SHE SEES HIM…", en="She sees someone…", hl=["sees"]),
    WIDE([DF(159.65, 160.85), DF(161.1, 162.6)], r(24.25), tag="…AND BECOMES HIM", en="…and becomes exactly them", hl=["becomes"], tone="alert")]), "flash",
    sfx=lambda r: [FX(r(24.25) + 1.0, SD("shimmer"), 0.35)])
say("m4", 26.18, lambda r, d: dict(beats=[
    V([MYST], 0, maxSlow=1.5, en="In the X-Men films, she is sometimes…", hl=["sometimes…"]),
    WIDE([FC(83.35, 84.05), FC(93.3, 93.95)], r(27.89), tag="WITH PROFESSOR X", en="…on Professor X's side…", hl=["Professor", "X's"]),
    WIDE([FC(97.95, 98.45), FC(94.2, 95.0), FC(70.0, 71.1)], r(29.25), tag="WITH MAGNETO", en="…and sometimes on Magneto's side", hl=["Magneto's"], tone="alert")]), "smoke")

# ── 03 Nightcrawler ──────────────────────────────────────────────────────
say("n1", 31.45, lambda r, d: dict(beats=[
    WIDE([OV(117.75, 119.75)], 0, tag="03 / 03", en="Last: Nightcrawler", hl=["Nightcrawler"])],
    title=dict(text="NIGHTCRAWLER", at=r(32.0), size=132, y=1040)), "flash",
    sfx=lambda r: [FX(r(32.0), SD("hit-b"), 0.4)])
say("n2", 33.39, lambda r, d: dict(beats=[
    WIDE([OV(96.3, 97.6), OV(102.05, 103.45)], 0, tag="TELEPORTER", en="A mutant who can teleport", ml="ടെലിപോർട്ട് ചെയ്യും", hl=["teleport"], stamp="BAMF!", stampAt=0.7, stampTone="green")],
    stampY=1090, stampSize=110), "smoke")
say("n3", 36.32, lambda r, d: dict(beats=[
    WIDE([OV(59.8, 61.55), OV(63.05, 64.5)], 0, tag="HERE → THERE", en="From one place to another, in a blink", hl=["one", "another,", "blink"])]), "flash",
    sfx=lambda r: [FX(1.3, SD("whoosh-b"), 0.3)])
say("n4", 39.69, lambda r, d: dict(beats=[
    WIDE([OV(128.1, 129.33)], 0, tag="BLUE SKIN", maxSlow=1.4, en="Blue skin…", hl=["Blue"]),
    WIDE([OV(110.25, 112.6)], r(41.0), tag="A TAIL", en="…and a tail: that is his look", hl=["tail:"])]), "smoke")
say("n5", 43.20, lambda r, d: dict(beats=[
    WIDE([OV(115.0, 116.5), OV(124.5, 126.05)], 0, tag="REAL NAME", en="His real name is Kurt Wagner", ml="കർട്ട് വാഗ്നർ", hl=["Kurt", "Wagner"],
         stamp="KURT WAGNER", stampAt=r(44.45), stampTone="green")], stampY=1090, stampSize=100), "flash")

# ── already covered ──────────────────────────────────────────────────────
say("e1", 46.12, lambda r, d: dict(beats=[
    V([MYST, FIELD], 0, en="These are key characters of the X-Men universe", hl=["X-Men", "universe"]),
    TXT(r(48.27), en="We have already covered these four", hl=["already", "four"]),
    TXT(r(53.80), en="You can find them on the channel", ml="ചാനലിൽ കാണാം", hl=["channel"])],
    bnd=dict(mode="list", at=r(48.27) - 0.1, header="ALREADY COVERED", headerAt=r(48.27), cards=[
        dict(text="PROFESSOR X", media="xmen-2000-long/team.jpg", pos="50% 30%", at=r(49.05), markAt=r(53.9), mark="WATCH", tone="green"),
        dict(text="MAGNETO", media="magneto-profx/fc-helmet.jpg", pos="50% 30%", at=r(49.95), markAt=r(54.1), mark="WATCH", tone="green"),
        dict(text="JEAN GREY", media="jean-grey/ls-face.jpg", pos="50% 30%", at=r(50.61), markAt=r(54.3), mark="WATCH", tone="green"),
        dict(text="WOLVERINE", media="wolverine/hero.jpg", pos="50% 20%", at=r(51.56), markAt=r(54.5), mark="WATCH", tone="green")])), "smoke")
WORD = "subscribe" if YT else "follow"
say("k1", 55.61, lambda r, d: dict(beats=[
    V([HALL, WITCH, BOLT], 0, en=f"For more Doomsday content like this, {WORD}", hl=[WORD], stamp=WORD.upper(), stampAt=r(57.42), stampTone="green")], stampY=700), "smoke")
say("k2", 58.10, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=0.9,
    en="More Doomsday content — Danish of All Trades", hl=["Danish"]), "flash", scene="rcPlatform")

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
            reel(name, rs["segs"], rs["maxSlow"], need, h=452 if b.pop("_wide", False) else 1920)
            b["media"] = T(name)
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{EP}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=SRCS["dt"]["src"], srcSize=SRCS["dt"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.3,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
LN = "loudnorm=I=-18:TP=-2:LRA=11"
if YT:
    src, start = os.path.join(ROOT, "music/doomsday/Juggernaut.mp3"), round(213.0 - total, 2)   # the loud finale; its last hit lands on the end card
    credit = "Music: \"Juggernaut\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/xmen/suite-from-x2-eAtwLvsHb48.wav"), 18.0   # the X-Men theme builds in under the intro and is at full size by Cyclops
    credit = "Music: John Ottman \"Suite from X2\" (X-Men theme)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="3 key X-Men: Cyclops, Mystique, Nightcrawler", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=10, tag="3 KEY X-MEN"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
