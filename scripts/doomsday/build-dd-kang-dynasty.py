#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "what happened to Kang and Avengers: The Kang Dynasty?" (vertical Short, 2026-12-03).

  python3 -I scripts/doomsday/edit-dd-kang-dynasty.py     # once: raw take → both platform takes (YouTube: follow → subscribe)
  python3 -I scripts/voice/process_voice.py dd-kang-dynasty-ig recordings/dd-kang-dynasty-instagram.wav --enhance --df --no-trim
  python3 -I scripts/voice/process_voice.py dd-kang-dynasty-yt recordings/dd-kang-dynasty-youtube.wav --enhance --df --no-trim
  python3 -I scripts/doomsday/build-dd-kang-dynasty.py [instagram|youtube]

Voice: one clean take (Doomsday/Kang/Kang_Dynasty.mp3). Cue times below are RAW take times (E() maps them through the edit).
Picture: official trailers only. Kang from the two Ant-Man and the Wasp: Quantumania trailers and Thanos from the Infinity
War trailer (1080p scope, shown as sharp widescreen frames); Doom from the 4K Doomsday trailer (full screen). The film
titles, the case and the plan are drawn plates (doomsdayKang.tsx, ddFull prop `kang`); the Kang variants are cards (bnd).
No photos of the court case. Music: instagram = Silvestri's Avengers theme (its last chord on the end card);
youtube = Scott Buckley "March of Midnight" from 0:52 (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-kang-dynasty"
EP = "kang-dynasty"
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
    "qn": dict(src="media-src/doomsday/kang/yt-5WfTEZJnv_8.mp4", srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),   # Quantumania, new trailer
    "qo": dict(src="media-src/doomsday/kang/yt-ZlNFpri-Y40.mp4", srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),   # Quantumania, official trailer
    "iw": dict(src="media-src/doomsday/kang/yt-6ZfuNTqbHE8.mp4", srcSize=[1920, 798]),                                # Infinity War trailer
}
SD_DIR = os.path.join(ROOT, f"public/doomsday/{EP}")
os.makedirs(SD_DIR, exist_ok=True)

T = lambda n: f"{EP}/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
DT = lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S("dt", a, b, cx0, cx1, z, cy)
QN = lambda a, b: S("qn", a, b)
QO = lambda a, b: S("qo", a, b)
IW = lambda a, b: S("iw", a, b)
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

# Doom, from the official 4K Doomsday trailer (shot times from dd-doom-bandage)
HALL = lambda cx=.55, cx1=None: DT(83.79, 85.92, cx, cx1)
WITCH = DT(85.92, 86.67, 0.4)
BOLT = DT(95.09, 96.26, 0.55)
MASK1, MASK2 = DT(98.93, 99.97, 0.52), DT(97.72, 98.43, 0.6)
FIELD = lambda cx=.5, z=1.0: DT(138.22, 140.39, cx, None, z)
# Kang, from the Quantumania "new trailer" (qn); each range sits inside one shot
KANG_HELM = QN(37.05, 38.55)      # the helmet opens, Kang in the dark
KANG_STAND = QN(39.55, 41.12)     # Kang standing in his armour
KANG_BACK = QN(46.02, 47.82)      # Kang from behind, looking at his empire
KANG_COL = QN(51.30, 51.80)       # Kang close, colourful sky
KANG_WIN = QN(86.14, 86.83)       # Kang walks to the window
KANG_TEAL = QN(97.02, 97.95)      # Kang close, teal light
KANG_BLAST = QN(112.22, 112.70)   # Kang raises his hands
KANG_HURT = QN(119.02, 119.70)    # Kang strains in the fight
KANG_BOOTS = QN(126.27, 127.18)   # his boots on the time disc
KANG_WALK = QN(127.27, 128.38)    # Kang walks out in front of his army
Q_LOGO = QO(50.15, 53.80)         # Marvel Studios logo
Q_TITLE = QO(131.2, 136.5)        # QUANTUMANIA title card
THANOS = IW(70.1, 75.5)           # Thanos steps out of the portal

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)
KD = dict(kicker="AVENGERS", text="THE KANG DYNASTY")

# ── hook ─────────────────────────────────────────────────────────────────
say("h1", 0.21, lambda r, d: dict(beats=[
    WIDE([KANG_TEAL, KANG_COL, KANG_STAND], 0, tag="REMEMBER HIM?", en="Marvel deleted its biggest villain", hl=["deleted", "biggest", "villain"], tone="alert")],
    capAt=0.05, title=dict(text="REMEMBER HIM?", at=0.12, size=150, y=1030, tone="alert")), None, sfx=lambda r: [FX(0.05, SD("glitch"), 0.4)])
say("h2", 1.82, lambda r, d: dict(beats=[
    TXT(0, en="Or do you remember the film “Avengers: The Kang Dynasty”?", hl=["Kang", "Dynasty”?"]),
    TXT(r(5.33), en="What happened to that film?", ml="ആ സിനിമയ്ക്ക് എന്ത് പറ്റി?", hl=["What", "happened"], tone="alert"),
    V([HALL(0.5)], r(6.42), tint="green")],
    kang=dict(mode="plates", at=0.0, until=r(6.42) - 0.1, plates=[dict(at=r(2.25), sub="PLANNED FOR MAY 2025", stamp="CANCELLED", stampAt=r(3.75), crackAt=r(5.40), breakAt=r(5.95), **KD)])), "flash")

# ── who Kang was ─────────────────────────────────────────────────────────
say("a1", 7.08, lambda r, d: dict(beats=[
    WIDE([KANG_STAND, KANG_WALK], 0, tag="ANT-MAN AND THE WASP: QUANTUMANIA", en="This character was Kang", hl=["Kang"])],
    title=dict(text="KANG", at=r(7.75), size=250, y=1010)), "flash")
say("a2", 9.09, lambda r, d: dict(beats=[
    WIDE([THANOS], 0, tag="THANOS · THE INFINITY SAGA", en="After Thanos…", hl=["Thanos…"]),
    WIDE([KANG_BACK, KANG_WIN], r(10.50), tag="KANG THE CONQUEROR · THE MULTIVERSE SAGA", en="…Kang the Conqueror was to be the MCU's next biggest villain", hl=["Kang", "Conqueror", "biggest", "villain"],
         stamp="NEXT BIG BAD", stampAt=r(11.55) - r(10.50), stampTone="green")], stampY=1090, stampSize=100), "smoke")
say("b1", 13.43, lambda r, d: dict(beats=[
    TXT(0, en="We saw him as He Who Remains in Loki…", hl=["He", "Who", "Remains"]),
    TXT(r(15.67), en="…as Kang in Ant-Man and the Wasp: Quantumania…", hl=["Kang", "Quantumania…"]),
    TXT(r(17.32), en="…and then as the Council of Kangs", hl=["Council", "Kangs"])],
    bnd=dict(mode="list", at=0.0, header="ONE ACTOR, MANY KANGS", headerAt=0.1, cards=[
        dict(text="HE WHO REMAINS", sub="LOKI · 2021", media=T("p-hwr.jpg"), pos="50% 12%", at=r(13.75)),
        dict(text="KANG", sub="QUANTUMANIA · 2023", media=T("p-kang.jpg"), pos="50% 20%", at=r(15.90)),
        dict(text="COUNCIL OF KANGS", sub="POST-CREDIT SCENE", media=T("p-council.jpg"), pos="50% 50%", at=r(18.05))])), "flash")

# ── the plan ─────────────────────────────────────────────────────────────
say("c0", 21.34, lambda r, d: dict(beats=[
    WIDE([Q_LOGO], 0, tag="MARVEL STUDIOS · THE MULTIVERSE SAGA", en="Marvel had announced two Avengers films…", hl=["two", "Avengers", "films…"])]), "smoke")
say("c1", 23.72, lambda r, d: dict(beats=[
    TXT(0, en="Avengers: The Kang Dynasty…", hl=["Kang", "Dynasty…"]),
    TXT(r(25.43), en="…and after that, Secret Wars", hl=["Secret", "Wars"]),
    TXT(r(27.45), en="But then everything started going wrong", ml="പക്ഷേ എല്ലാം തെറ്റി", hl=["everything", "wrong"], tone="alert")],
    kang=dict(mode="plates", at=0.0, header="THE PLAN", headerAt=0.05, plates=[
        dict(at=0.12, sub="PLANNED FOR 2025", crackAt=r(27.95), **KD),
        dict(at=r(26.12), kicker="AVENGERS", text="SECRET WARS", sub="RIGHT AFTER IT", crackAt=r(28.15))])), "flash")

# ── 01: Quantumania ──────────────────────────────────────────────────────
say("d1", 29.27, lambda r, d: dict(beats=[
    WIDE([Q_TITLE], 0, tag="01 · QUANTUMANIA", en="First: Quantumania took a big fall at the box office", hl=["First:", "big", "fall"],
         stamp="FLOP", stampAt=r(31.95))],
    kang=dict(mode="count", at=r(30.55), clear=True, label="WORLDWIDE BOX OFFICE", to=476, prefix="$", suffix="M", dur=0.9, y=470),
    stampY=1010, stampSize=120), "smoke")
say("d2", 33.04, lambda r, d: dict(beats=[
    WIDE([KANG_HURT, KANG_BLAST, KANG_BOOTS], 0, tag="KANG · QUANTUMANIA", en="People did not really take to Kang", hl=["did", "not"], tone="alert",
         stamp="NOT A HIT", stampAt=0.75)], stampY=1090, stampSize=96), "flash")

# ── 02: the actor ────────────────────────────────────────────────────────
say("e1", 34.82, lambda r, d: dict(beats=[
    WIDE([KANG_HELM, KANG_COL], 0, tag="02 · THE BIGGER PROBLEM", tint="alert", en="The second one was the major issue", hl=["second", "major", "issue"], tone="alert")],
    title=dict(text="02", at=0.3, size=230, y=1010, tone="alert")), "smoke")
say("e2", 36.81, lambda r, d: dict(beats=[
    TXT(0, en="Jonathan Majors, who played Kang, was arrested", hl=["Jonathan", "Majors,", "arrested"])],
    kang=dict(mode="plates", at=0.0, plates=[dict(at=0.15, kicker="THE ACTOR WHO PLAYED KANG", text="JONATHAN MAJORS", sub="MARCH 2023", stamp="ARRESTED", stampAt=r(38.52))])), "flash")
say("e3", 39.70, lambda r, d: dict(beats=[
    TXT(0, en="In a case involving a woman, in December 2023…", hl=["December", "2023…"]),
    TXT(r(42.86), en="…the court found him guilty", hl=["guilty"], tone="alert")],
    kang=dict(mode="plates", at=0.0, plates=[dict(at=0.15, kicker="NEW YORK COURT", text="18 DEC 2023", sub="ASSAULT AND HARASSMENT", stamp="GUILTY", stampAt=r(43.58))])), "smoke")
say("e4", 44.86, lambda r, d: dict(beats=[
    TXT(0, en="That same day, Marvel dropped him", hl=["same", "day,", "dropped"], tone="alert")],
    bnd=dict(mode="list", at=0.0, header="MARVEL STUDIOS", headerAt=0.05, cards=[
        dict(text="KANG", sub="JONATHAN MAJORS", media=T("p-kang.jpg"), pos="50% 20%", at=0.12, markAt=r(45.72), mark="DROPPED")])), "flash")
say("f1", 46.87, lambda r, d: dict(beats=[
    TXT(0, en="Director Destin Daniel Cretton left the film too", hl=["Destin", "Daniel", "Cretton", "left"])],
    kang=dict(mode="plates", at=0.0, plates=[dict(at=0.15, kicker="DIRECTOR", text="DESTIN DANIEL CRETTON", sub="AVENGERS: THE KANG DYNASTY", stamp="LEFT", stampAt=r(48.95))])), "smoke")
say("f2", 50.20, lambda r, d: dict(beats=[
    TXT(0, en="With that, the title changed…", hl=["title", "changed…"]),
    TXT(r(51.28), en="…to just “Avengers 5”", hl=["“Avengers", "5”"])],
    kang=dict(mode="plates", at=0.0, plates=[dict(at=0.12, swaps=[dict(at=r(51.30), kicker="UNTITLED", text="AVENGERS 5", sub="NO KANG IN THE NAME")], **KD)])), "flash")

# ── the surprise ─────────────────────────────────────────────────────────
say("g1", 52.85, lambda r, d: dict(beats=[
    V([HALL(0.5, 0.58), WITCH], 0, en="Then, at Comic-Con 2024, came the big surprise…", hl=["Comic-Con", "2024,", "surprise…"], label="SAN DIEGO COMIC-CON · JULY 2024", tone="steel")]), "smoke")
say("g2", 55.92, lambda r, d: dict(beats=[
    V([FIELD(0.5)], 0, en="Robert Downey Jr. is coming back…", hl=["Robert", "Downey", "Jr."], label="ROBERT DOWNEY JR. RETURNS"),
    V([MASK1, MASK2, BOLT], r(57.66), tint="green", en="…as Doctor Doom!", hl=["Doctor", "Doom!"])],
    title=dict(text="DOOM", at=r(57.66) + 0.12, size=300, y=560)), "flash",
    sfx=lambda r: [FX(r(57.66) + 0.1, SD("boom"), 0.5)])   # the one deep hit of the video
say("g3", 58.87, lambda r, d: dict(beats=[
    TXT(0, en="And so The Kang Dynasty…", hl=["Kang", "Dynasty…"]),
    TXT(r(60.32), en="…became Avengers: Doomsday", hl=["Avengers:", "Doomsday"])],
    kang=dict(mode="plates", at=0.0, plates=[dict(at=0.12, sub="CANCELLED", swaps=[dict(at=r(60.32), kicker="AVENGERS", text="DOOMSDAY", sub="18 DECEMBER 2026", tone="green")], **KD)])), "flash")

# ── what Marvel says ─────────────────────────────────────────────────────
say("i1", 62.07, lambda r, d: dict(beats=[
    WIDE([KANG_BACK, KANG_WIN, KANG_BOOTS, KANG_WALK], 0, tag="KEVIN FEIGE · HEAD OF MARVEL STUDIOS", en="Kevin Feige himself said: right after Quantumania, they planned to move away from Kang", hl=["Kevin", "Feige", "move", "away"],
         stamp="MOVING ON", stampAt=r(64.85), stampTone="green")], stampY=1090, stampSize=100, capSize=48), "smoke")
say("i2", 66.62, lambda r, d: dict(beats=[
    TXT(0, en="The plan we heard later: after Kang Dynasty…", hl=["plan", "later:"]),
    TXT(r(69.03), en="…Doom was to arrive in Secret Wars", hl=["Doom", "Secret", "Wars"]),
    TXT(r(71.41), en="They only moved him a little earlier", hl=["little", "earlier"])],
    kang=dict(mode="plates", at=0.0, header="REPORTED PLAN", headerAt=0.05,
              plates=[dict(at=r(67.70), swaps=[dict(at=r(72.35), kicker="AVENGERS", text="DOOMSDAY", tone="green")], **KD),
                      dict(at=r(68.85), kicker="AVENGERS", text="SECRET WARS")],
              marker=dict(text="DOOM", at=r(70.0), on=1, moveAt=r(71.55), to=0))), "flash")

# ── your turn ────────────────────────────────────────────────────────────
say("j1", 73.64, lambda r, d: dict(beats=[
    WIDE([KANG_TEAL, KANG_COL], 0, tag="KANG", en="What do you think?", hl=["you"]),
    WIDE([KANG_STAND], r(75.22), tag="KANG", en="Is there any chance Kang comes back?", ml="കാങ് തിരിച്ചുവരുമോ?", hl=["Kang", "comes", "back?"],
         stamp="KANG RETURNS?", stampAt=0.55, stampTone="green")], stampY=1090, stampSize=96), "smoke")
say("j2", 76.75, lambda r, d: dict(beats=[
    WIDE([KANG_HELM, KANG_BLAST], 0, tag="KANG", tint="alert", en="I don't think so at all", hl=["don't"], tone="alert", stamp="NO CHANCE", stampAt=r(77.25))],
    stampY=1090, stampSize=110), "flash")
say("j3", 78.39, lambda r, d: dict(beats=[
    TXT(0, en="If they had made the Kang film instead…", hl=["Kang", "film"]),
    TXT(r(80.32), en="…would it have had more hype than this?", hl=["more", "hype"]),
    TXT(r(82.39), en="Comment below!", ml="കമന്റ് ചെയ്യൂ", hl=["Comment"])],
    witch=dict(mode="suspects", at=0.0, allAt=0.15, allText="MORE HYPE?", commentAt=r(82.39),
               tags=[dict(text="KANG DYNASTY?", at=r(78.60), media=T("p-kang.jpg")), dict(text="DOOMSDAY?", at=r(80.40), media=T("p-doom.jpg"))])), "flash")
WORD = "subscribe" if YT else "follow"
say("k1", 83.41, lambda r, d: dict(beats=[
    V([HALL(0.45, 0.6), WITCH, BOLT], 0, en=f"For more content like this, {WORD} {'to ' if YT else ''}the channel", hl=[WORD], stamp=WORD.upper(), stampAt=r(85.40), stampTone="green")], stampY=700), "smoke")
say("k2", 86.66, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=0.9,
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
    src, start = os.path.join(ROOT, "music/doomsday/sb_marchofmidnight.mp3"), 52.0   # its loudest stretch (1:45–2:30) sits on the Doom reveal
    credit = "Music: \"March of Midnight\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav"), round(115.4 - total, 2)   # the theme's last chord lands on the end card
    credit = "Music: Alan Silvestri \"The Avengers\" theme (Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="What happened to Kang and Avengers: The Kang Dynasty?", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=14, tag="WHAT HAPPENED TO KANG?"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
