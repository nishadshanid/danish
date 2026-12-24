#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "the new post-credit scene in the Brand New Day re-release" (vertical Short, 2026-12-03).

  python3 -I scripts/doomsday/edit-dd-bnd-postcredit.py     # once: raw take → both platform takes
  python3 -I scripts/voice/process_voice.py dd-bnd-postcredit-ig recordings/dd-bnd-postcredit-instagram.wav --enhance --df --no-trim
  python3 -I scripts/voice/process_voice.py dd-bnd-postcredit-yt recordings/dd-bnd-postcredit-youtube.wav --enhance --df --no-trim
  python3 -I scripts/doomsday/build-dd-bnd-postcredit.py [instagram|youtube]

Voice: one take (Doomsday/BND PCS/BND_PCS.mp3) that holds both end lines; the editor keeps the follow + link-in-bio lines
for Instagram and the subscribe line for YouTube. Cue times below are RAW take times (E() maps them through the edit).
Picture: no leaked video. Official footage only: Doctor Strange in the Multiverse of Madness trailers (Strange, Wong, the
Sanctum; 1080p scope, shown as sharp widescreen frames), the 4K Doomsday trailer (Doom, full screen), portrait cards on a
drawn "Doom's list" board (doomsdayBnd.tsx). Optional stills of the leaked scene: drop a.jpg / b.jpg / c.jpg into
"Doomsday/BND PCS/leak/" (Strange enters / Strange and Wong talk / the green breach) and rebuild; they replace three beats.
Music (user): instagram = an engaging Marvel theme → Giacchino "The Master of the Mystic End Credits" (Doctor Strange)
from 0:19; youtube = copyright-free → Scott Buckley "Balefire" from 2:55 (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-bnd-postcredit"
EP = "bnd-postcredit"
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
    "mt": dict(src="media-src/doomsday/incursion/yt-aWzlQ2N6qqg-hq.mp4", srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
    "mq": dict(src="media-src/doomsday/incursion/yt-Rt_UqUm38BI-hq.mp4", srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
}
SD_DIR = os.path.join(ROOT, f"public/doomsday/{EP}")
os.makedirs(SD_DIR, exist_ok=True)

T = lambda n: f"{EP}/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
DT = lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S("dt", a, b, cx0, cx1, z, cy)
MT = lambda a, b: S("mt", a, b)
MQ = lambda a, b: S("mq", a, b)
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

# optional stills of the leaked scene (the user's own screenshots); without them the official footage stays
LEAK_SRC = os.path.join(ROOT, "Doomsday/BND PCS/leak")
def LEAK(name, at, fallback, **kw):
    for ext in ("jpg", "jpeg", "png", "webp"):
        p = os.path.join(LEAK_SRC, f"{name}.{ext}")
        if os.path.exists(p):
            out = os.path.join(SD_DIR, f"leak-{name}.jpg")
            subprocess.run([FF, "-v", "error", "-y", "-i", p, "-vf", "scale=1600:-2:flags=lanczos,eq=contrast=1.06:saturation=1.05,unsharp=5:5:0.6", "-q:v", "2", out], check=True)
            return dict(media=T(f"leak-{name}.jpg"), wide="LEAKED SCENE · RE-RELEASE POST-CREDIT", at=round(at, 2), **kw)
    fallback.update(kw)
    return fallback

# Doom, from the official 4K Doomsday trailer (shot times from dd-doom-bandage)
HALL = lambda cx=.55, cx1=None: DT(83.79, 85.92, cx, cx1)
WITCH = DT(85.92, 86.67, 0.4)
BOLT = DT(95.09, 96.26, 0.55)
MASK1, MASK2 = DT(98.93, 99.97, 0.52), DT(97.72, 98.43, 0.6)
FIELD = lambda cx=.5, z=1.0: DT(138.22, 140.39, cx, None, z)
# Doctor Strange in the Multiverse of Madness (official trailer "mt" / teaser "mq"), each inside one shot of the trailer
SANCTUM = MQ(105.42, 107.60)        # the dark hall with the round window
WONG_CU = MT(32.72, 34.06)          # Wong, close
WONG_KT = MT(41.72, 42.45)          # Wong at Kamar-Taj
GLASS = MQ(35.22, 37.02)            # the window shatters
EMERGE = MQ(108.60, 111.80)         # Strange steps out in front of the broken window
RUINS = MT(66.46, 69.88)            # Strange looks around, shaken
STREET = MQ(37.22, 39.02)           # Strange, close, on the street
PAIR = MQ(89.48, 91.90)             # Strange and Wong side by side
IN_SANCTUM = MT(34.20, 35.42)       # Strange inside the Sanctum
STRANGE_CU = MQ(114.05, 116.90)     # Strange, close, worried

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── the news ─────────────────────────────────────────────────────────────
say("a1", 0.21, lambda r, d: dict(beats=[
    V([HALL(0.5, 0.58)], 0, en="A brand new Doomsday scene has just arrived…", hl=["new", "Doomsday", "scene"], label="AVENGERS: DOOMSDAY", tone="steel"),
    dict(media=T("bnd-key.jpg"), wide="SPIDER-MAN: BRAND NEW DAY", at=r(1.72), en="…inside the Spider-Man: Brand New Day re-release", hl=["Brand", "New", "Day", "re-release"],
         stamp="RE-RELEASE", stampAt=r(2.98) - r(1.72), stampTone="green")], stampY=1040, capAt=0.3), None)
say("a2", 3.96, lambda r, d: dict(beats=[
    V([MASK1, MASK2, BOLT], 0, tint="alert", tone="alert", en="Spoiler alert! Let's take a look at that scene", ml="സ്പോയിലർ അലേർട്ട്!", hl=["Spoiler", "alert!"])],
    title=dict(text="SPOILER ALERT", at=0.3, size=128, y=660, tone="alert")), "flash")

# ── the scene ────────────────────────────────────────────────────────────
say("b1", 6.15, lambda r, d: dict(beats=[
    WIDE([SANCTUM], 0, tag="SANCTUM SANCTORUM · NEW YORK", en="The scene opens inside the Sanctum Sanctorum", hl=["Sanctum", "Sanctorum"])]), "smoke")
say("b2", 8.16, lambda r, d: dict(beats=[
    WIDE([WONG_CU, WONG_KT], 0, tag="WONG", en="Wong is standing there, all alone", hl=["Wong", "alone"])]), "flash")
say("b3", 9.86, lambda r, d: dict(beats=[
    WIDE([GLASS], 0, tag="THE MIRROR DIMENSION", en="Suddenly Doctor Strange runs in from another dimension…", hl=["Doctor", "Strange"]),
    LEAK("a", r(10.95), WIDE([EMERGE], r(10.95), tag="DOCTOR STRANGE")),
    WIDE([RUINS], r(12.50), tag="DOCTOR STRANGE", en="…and he is terrified", hl=["terrified"], tone="alert", stamp="TERRIFIED", stampAt=0.45)], stampY=1090, stampSize=96), "flash")

# ── what Strange says ────────────────────────────────────────────────────
say("c1", 13.85, lambda r, d: dict(beats=[
    TXT(0, en="He says the Multiverse is collapsing…", hl=["Multiverse", "collapsing…"]),
    V([WITCH, HALL(0.5)], r(15.61), tint="green", en="…and everyone who can stop it is being taken away", hl=["everyone", "taken", "away"], label="WHO IS TAKING THEM?"),
    WIDE([STREET], r(19.15), tag="DOCTOR STRANGE", en="That is what Doctor Strange tells Wong", hl=["Doctor", "Strange"])],
    multi=dict(mode="storm", at=0.0, len=1.9, until=r(15.61) - 0.15)), "smoke")
say("c2", 20.68, lambda r, d: dict(beats=[TXT(0, en="“Banner… Captain Marvel… and next, it's me.”", hl=["Banner…", "Captain", "Marvel…", "me.”"])],
    bnd=dict(mode="list", at=0.0, cards=[
        dict(text="BANNER", media=T("p-hulk.jpg"), pos="42% 12%", at=r(20.68), markAt=r(20.68) + 0.4),
        dict(text="CAPTAIN MARVEL", media=T("p-carol.jpg"), pos="50% 12%", at=r(21.40), markAt=r(21.40) + 0.5),
        dict(text="DOCTOR STRANGE", media=T("p-strange.jpg"), pos="50% 20%", at=r(22.30), markAt=r(22.30) + 0.5, mark="NEXT", tone="green")])), "flash")

# ── Wong's question, Strange's answer ────────────────────────────────────
say("d1", 23.98, lambda r, d: dict(beats=[
    WIDE([WONG_CU], 0, tag="WONG", en="Wong asks him…", hl=["Wong"]),
    LEAK("b", r(25.25), WIDE([PAIR], r(25.25), tag="WONG & STRANGE"), en="“Then why didn't you come to the Sanctum sooner?”", hl=["why", "sooner?”"])]), "smoke")
say("d2", 28.02, lambda r, d: dict(beats=[
    WIDE([IN_SANCTUM], 0, tag="DOCTOR STRANGE", en="And Strange replies…", hl=["Strange"]),
    WIDE([STRANGE_CU], r(29.26), tag="DOCTOR STRANGE", en="“This Sanctum isn't strong enough to stop what is coming.”", hl=["isn't", "strong", "enough"], tone="alert",
         stamp="NOT STRONG ENOUGH", stampAt=r(31.25) - r(29.26)),
    LEAK("c", r(32.78), WIDE([SANCTUM], r(32.78), tag="THE SANCTUM"), tint="green", en="Right then, a green light fills the room…", hl=["green", "light"])],
    stampY=1090, stampSize=92), "flash")
say("e1", 35.12, lambda r, d: dict(beats=[
    V([BOLT, MASK1, MASK2], 0, tint="green", en="Doom smashes the Sanctum open and walks in", hl=["Doom"])],
    title=dict(text="DOOM", at=0.32, size=300, y=560)), "flash",
    sfx=lambda r: [FX(0.3, SD("boom"), 0.5)])   # the one deep hit of the video
say("e2", 37.91, lambda r, d: dict(beats=[TXT(0)], title=dict(text="CUT.", at=0.22, size=260, y=700, tone="steel"), quiet=True), "flash",
    sfx=lambda r: [FX(0.2, SD("glitch"), 0.4)])

# ── what it means ────────────────────────────────────────────────────────
say("f1", 38.76, lambda r, d: dict(beats=[
    V([HALL(0.62, 0.52)], 0, en="So one thing is now certain…", hl=["certain…"]),
    V([FIELD(0.5)], r(40.14), en="Doom's list keeps getting longer", hl=["Doom's", "list"])],
    title=dict(text="DOOM'S LIST", at=r(40.14) + 0.2, size=150, y=640)), "smoke")
say("f2", 42.24, lambda r, d: dict(beats=[TXT(0, en="Hulk, Scarlet Witch, Captain Marvel… now Strange and Wong", hl=["now", "Strange", "Wong"])],
    bnd=dict(mode="list", at=0.0, header="DOOM'S LIST", headerAt=0.0, cards=[
        dict(text="HULK", media=T("p-hulk.jpg"), pos="42% 12%", at=r(42.24), markAt=r(42.24) + 0.3),
        dict(text="SCARLET WITCH", media=T("p-wanda.jpg"), pos="50% 30%", at=r(42.56), markAt=r(42.56) + 0.6),
        dict(text="CAPTAIN MARVEL", media=T("p-carol.jpg"), pos="50% 12%", at=r(43.68), markAt=r(43.68) + 0.5),
        dict(text="DOCTOR STRANGE", media=T("p-strange.jpg"), pos="50% 25%", at=r(44.75), markAt=r(44.75) + 0.45, mark="NOW"),
        dict(text="WONG", media=T("p-wong.jpg"), pos="50% 10%", at=r(45.45), markAt=r(45.45) + 0.4, mark="NOW")])), "flash")
say("f3", 46.48, lambda r, d: dict(beats=[
    V([WITCH, HALL(0.4, 0.6), MASK1, BOLT], 0, push=0.04, en="Doom is removing them all, before Doomsday begins", hl=["before", "Doomsday"],
      stamp="BEFORE DOOMSDAY", stampAt=r(47.95), stampTone="green")], stampY=440), "smoke")

# ── your turn ────────────────────────────────────────────────────────────
say("g1", 50.68, lambda r, d: dict(beats=[TXT(0, en="What do you think?", hl=["you"]),
    TXT(r(51.78), en="Who will be Doom's next target?", ml="അടുത്തത് ആര്?", hl=["next", "target?"])],
    witch=dict(mode="suspects", at=0.0, allAt=0.15, allText="WHO'S NEXT?", commentAt=r(52.75),
               tags=[dict(text="THOR?", at=r(51.80), media=T("p-thor.jpg")), dict(text="SPIDER-MAN?", at=r(52.25), media=T("p-peter.jpg"))])), "flash")

# both versions: follow / subscribe shot, the link-in-bio (giveaway) lines over the site, end card
if YT:
    say("h0", 56.10, lambda r, d: dict(beats=[
        V([HALL(0.45, 0.6), WITCH], 0, en="For more Doomsday content, subscribe to the channel", hl=["subscribe"], stamp="SUBSCRIBE", stampAt=r(57.25), stampTone="green")], stampY=700), "smoke")
else:
    say("h0", 53.87, lambda r, d: dict(beats=[
        V([HALL(0.45, 0.6), WITCH], 0, en="For more Doomsday content, follow the channel", hl=["follow"], stamp="FOLLOW", stampAt=r(55.2), stampTone="green")], stampY=700), "smoke")
MARKS = json.load(open(os.path.join(ROOT, "public/doomsday/site-tour/marks.json")))
def link(r, d):
    assert MARKS["home"]["dur"] >= d - 0.02, f"site clip too short for {d:.2f}s"
    en = "Link in our Instagram bio: Doomsday games, and a chance to win a Doomsday ticket" if YT else "Link in bio: Doomsday games, and a chance to win a Doomsday ticket"
    return dict(beats=[TXT(0, en=en, hl=["Link", "bio:", "ticket"])],
                site=[dict(mode="phone", at=0.0, enter=True, clips=[dict(media="home", at=0.0)])], quiet=True, capY=1368, capSize=40)
say("h1", 58.65, link, "flash")
say("h2", 69.83, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=0.9,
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
    src, start = os.path.join(ROOT, "music/doomsday/Balefire.mp3"), 175.0
    credit = "Music: \"Balefire\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/witches/mystic.wav"), 19.0
    credit = "Music: Michael Giacchino \"The Master of the Mystic End Credits\" (Doctor Strange, Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="The new post-credit scene in the Spider-Man: Brand New Day re-release (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=15, tag="NEW POST-CREDIT SCENE"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
