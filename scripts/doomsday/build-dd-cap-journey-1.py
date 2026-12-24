#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN Character Journey: Captain America, part 1 (vertical Short, 2026-11-28).

  python3 -I scripts/doomsday/edit-dd-cap-journey-1.py          # once: raw take → both platform takes
  python3 -I scripts/voice/process_voice.py dd-cap-journey-1-ig recordings/dd-cap-journey-1-instagram.wav --enhance --no-trim
  python3 -I scripts/voice/process_voice.py dd-cap-journey-1-yt recordings/dd-cap-journey-1-youtube.wav --enhance --no-trim
  python3 -I scripts/doomsday/build-dd-cap-journey-1.py [instagram|youtube]

Voice: one take (Doomsday/Steve Rogers/Steve_Rogers_S1.mp3, Instagram). The editor drops a doubled "ennivarodoppam";
YouTube also loses "link bio-il undu" and gets "subscribe" for "follow". Cue times below are RAW take times; E() maps
them through the edit, N() adds the silences inserted for the three dialogue clips (never a time-stretch):
  hook  "You just don't know when to give up, do you?" / "I can do this all day." (First Avenger alley)
  ersk  "Not a perfect soldier, but a good man." (Erskine), after "…ayaalude manassaayirunnu"
  eol   "'Cause I'm with you till the end of the line." (Winter Soldier helicarrier), after "…vazhiyum thurakkunnu"
Each clip plays with its own sound (BGM fades out under it: clipAt/clipLen).
Music: instagram = Silvestri "Captain America March" → Avengers theme (at the Avengers turn) → Jackman "Captain America"
(The Winter Soldier, at the TWS turn); youtube = Scott Buckley "The Encounter" from 3:10 → "Emergent" from 2:00 (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-cap-journey-1"
EP = "cap-journey-1"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EMAP = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{BASE}.json")))[PLAT]
OFF, PRE, TR = 0.35, 0.22, 0.4

def E(t):
    """raw take time → edited take time"""
    r0, e0 = EMAP[0]
    for r, e in EMAP:
        if t >= r - 1e-6: r0, e0 = r, e
    return e0 + (t - r0)

# ── dialogue clips: [source key, in, out] ────────────────────────────────
M = "media-src/doomsday/cap-journey-1/yt-{}.mp4"
MC = "media-src/doomsday/captain-america-2011/yt-{}.mp4"
CLIPS = {
    "hook": ("hk", 61.2, 65.35),
    "ersk": ("er", 186.15, 192.4),
    "eol": ("eo", 82.7, 85.45),
}
LEAD, TAIL = 0.3, 0.3          # clip sound starts LEAD into its gap, gap ends TAIL after the clip
clen = {k: b - a for k, (_, a, b) in CLIPS.items()}
GAPS = [(0.0, "hook"), (E(15.72), "ersk"), (E(140.52), "eol")]   # edited-take positions (quiet pauses)
glen = {k: LEAD + clen[k] + TAIL for k in clen}
def N(t_raw):
    """raw take time → narration time (edited take + inserted clip gaps)"""
    e = E(t_raw)
    return e + sum(glen[k] for p, k in GAPS if p <= e + 1e-6)
def gap_start(key):
    p = next(p for p, k in GAPS if k == key)
    return p + sum(glen[k] for q, k in GAPS if q < p - 1e-6)

# ── voice with punch + the gaps ──────────────────────────────────────────
src_v = os.path.join(ROOT, f"public/audio/narration-{BASE}-{TAG}.wav")
tmp = os.path.join(ROOT, f"public/audio/narration-{BASE}-{TAG}-punch-nogap.wav")
punch = ("acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2:knee=4,"
         "equalizer=f=3000:t=q:w=1.2:g=2,equalizer=f=180:t=q:w=1:g=1,loudnorm=I=-16:TP=-1.5:LRA=7")
subprocess.run([FF, "-v", "error", "-y", "-i", src_v, "-af", punch, "-ar", "48000", "-ac", "1", tmp], check=True)
y, sr = sf.read(tmp)
y = y if y.ndim == 1 else y.mean(1)
os.remove(tmp)
parts, pos = [], 0
for p, k in GAPS:
    i = int(round(p * sr))
    parts += [y[pos:i], np.zeros(int(round(glen[k] * sr)))]
    pos = i
parts.append(y[pos:])
y = np.concatenate(parts).astype(np.float32)
WAV = f"audio/narration-{BASE}-{TAG}-punch.wav"
sf.write(os.path.join(ROOT, "public", WAV), y, sr)
END = len(y) / sr

# clip sounds (their own dialogue + score), short fades, levelled near the voice
os.makedirs(os.path.join(ROOT, f"public/audio/{EP}"), exist_ok=True)
SND = {}
for k, (s, a, b) in CLIPS.items():
    src = {"hk": M.format("IZnVoPw-fHw"), "er": M.format("wj5sjdL1d5U"), "eo": M.format("wIKM2ovzOKw")}[s]
    out = f"audio/{EP}/clip-{k}.wav"
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", os.path.join(ROOT, src), "-vn",
                    "-af", f"afade=t=in:d=0.06,afade=t=out:st={b - a - 0.2:.3f}:d=0.2,loudnorm=I=-15:TP=-2:LRA=9",
                    "-ar", "48000", "-ac", "2", os.path.join(ROOT, "public", out)], check=True)
    SND[k] = out

T = lambda n: f"{EP}/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
SRCS = {
    # Captain America: The First Avenger (from dd-captain-america-2011)
    "t1": dict(src=MC.format("JerVrbLldXw"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),
    "t2": dict(src=MC.format("W4DlMggBPvc"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),
    "tf": dict(src=MC.format("dmb2k5e-_w4"), srcSize=[3840, 2160], srcBox=[0, 280, 3840, 1600]),
    "tn": dict(src=MC.format("THJ1kTC6UFs"), srcSize=[3840, 2160], srcBox=[0, 280, 3840, 1600]),
    "rs": dict(src=MC.format("1iDIXDgXyXY"), srcSize=[3840, 2160], srcBox=[0, 280, 3840, 1600]),
    "rb": dict(src=MC.format("ajNwoS3Nsas"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "pc": dict(src=MC.format("ORPBvVqdVIQ"), srcSize=[1280, 720], srcBox=[0, 0, 1280, 720]),
    "wk": dict(src=MC.format("gZa82Xz1nys"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "us": dict(src=MC.format("rtSrWn7eYbU"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "av": dict(src=MC.format("eOrNdBpGMv8"), srcSize=[1920, 1080], srcBox=[0, 22, 1920, 1036]),
    # new: dialogue scenes, The Avengers (2012), The Winter Soldier
    "hk": dict(src=M.format("IZnVoPw-fHw"), srcSize=[1920, 1080], srcBox=[0, 132, 1920, 816]),
    "er": dict(src=M.format("wj5sjdL1d5U"), srcSize=[1920, 1080], srcBox=[0, 0, 1920, 1080]),
    "eo": dict(src=M.format("wIKM2ovzOKw"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),
    "ab": dict(src=M.format("oBqqI6NMeaM"), srcSize=[1920, 1080], srcBox=[0, 0, 1920, 1080]),
    "ao": dict(src=M.format("-yiPLjuV48A"), srcSize=[1280, 720], srcBox=[0, 0, 1280, 720], srcFps="25/1"),
    "s1": dict(src=M.format("tbayiPxkUMM"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),
    "s2": dict(src=M.format("7SlILk2WMTI"), srcSize=[1920, 800], srcBox=[0, 0, 1920, 800]),
    "hw": dict(src=M.format("bp6hhq8DdgU"), srcSize=[1920, 1080], srcBox=[0, 140, 1920, 800]),
}
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
X = lambda src: (lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S(src, a, b, cx0, cx1, z, cy))
T1, T2, TF, TN, RS, RB, PC, WK, US, AV = (X(k) for k in ("t1", "t2", "tf", "tn", "rs", "rb", "pc", "wk", "us", "av"))
HK, ER, EO, AB, AO, S1, S2, HW = (X(k) for k in ("hk", "er", "eo", "ab", "ao", "s1", "s2", "hw"))

def V(segs, at=0, maxSlow=1.3, **kw):
    d = dict(_reel=dict(segs=segs, maxSlow=maxSlow), at=round(at, 2))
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

shots = []   # (key, narration start, scene, fn, transition, sfx)
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)
def clip(key, ck, fn, transition="flash"):
    """a shot whose picture is the dialogue clip in sync with its sound"""
    g0 = gap_start(ck)
    s, a, b = CLIPS[ck]
    t0 = g0 if ck != "hook" else -OFF        # the hook opens the video at 0
    lead = (g0 + LEAD) - t0                  # where the sound starts inside the shot
    seg = (lambda need: [X(s)(a - lead, a - lead + need + 0.1)])
    shot(key, t0, lambda r, d: dict(_clip=dict(seg=seg, at=lead, len=clen[ck], snd=SND[ck]), **fn(r, d)), transition)

# ── 0: the hook — "I can do this all day" ───────────────────────────────
clip("x1", "hook", lambda r, d: dict(beats=[dict(at=0, _wideclip=True, wide="CAPTAIN AMERICA: THE FIRST AVENGER", en="\"You just don't know when to give up, do you?\"", hl=["give", "up,"])],
     title=dict(text="\"I CAN DO THIS ALL DAY.\"", at=3.25, size=92, y=380), capAt=0.7))

# ── 1–3: the reject who became a hero; it was his heart ─────────────────
shot_a1 = lambda r, d: dict(beats=[TXT(0, en="A young man with no physical strength…", hl=["no", "physical", "strength…"]),
    TXT(r(3.2), en="…rejected by the army again and again", hl=["rejected"])],
    cap=dict(mode="rejected", at=0.05, tags=[dict(text="#1", at=0.35), dict(text="#2", at=r(2.4)), dict(text="#3", at=r(3.6))]))
say("a1", 0.0, shot_a1, "flash", sfx=lambda r: [FX(0.05, SD("riser-short"), 0.3)])
say("a2", 5.60, lambda r, d: dict(beats=[
    V([TF(131.6, 134.2), TF(194.3, 195.9), TF(197.6, 199.6)], 0, tint="blue", en="But once he got the super soldier serum…", hl=["super", "soldier", "serum…"], label="PROJECT REBIRTH"),
    V([TN(123.6, 126.0), TN(126.0, 128.15)], r(8.7), en="…he became one of the world's greatest heroes", hl=["greatest", "heroes"])],
    title=dict(text="CAPTAIN AMERICA", at=r(8.75), size=124, y=640)), "smoke", sfx=lambda r: [FX(r(8.73), SD("hit-a"), 0.45)])
say("a3", 10.90, lambda r, d: dict(beats=[TXT(0, en="But it wasn't the serum that made Steve Rogers Captain America…", hl=["serum"]),
    TXT(r(14.5), en="…it was his heart", hl=["heart"])],
    cap=dict(mode="serum", at=0.05, tags=[dict(text="STEVE ROGERS", sub="BEFORE", at=0.15, media=T("p-skinny.jpg")),
                                          dict(text="CAPTAIN AMERICA", sub="AFTER", at=r(12.2), media=T("p-cap.jpg"))], stampAt=r(14.5))), "flash")
clip("x2", "ersk", lambda r, d: dict(beats=[dict(at=0, _wideclip=True, wide="DR. ABRAHAM ERSKINE", en="\"Not a perfect soldier, but a good man.\"", hl=["good", "man."])], quiet=True), "smoke")

# ── 4–14: Captain America: The First Avenger ────────────────────────────
say("b1", 15.89, lambda r, d: dict(chrome=False, chip="CAPTAIN AMERICA · PART 1", en="We first meet Steve Rogers in Captain America: The First Avenger", hl=["The", "First", "Avenger"], capAt=1.0),
    "flash", scene="ddJourneyCard")
say("b2", 19.64, lambda r, d: dict(beats=[
    WIDE([T1(6.3, 8.2), T1(26.0, 28.4)], 0, tag="WORLD WAR II", en="In World War II, the physically weak Steve Rogers…", hl=["weak"]),
    WIDE([T2(25.2, 27.2), T2(27.3, 28.1)], r(23.6), tag="ARMY RECRUITING", en="…tries to join the army again and again, and is rejected", hl=["rejected"], stamp="REJECTED", stampAt=0.7)]), "smoke")
say("b3", 26.41, lambda r, d: dict(beats=[
    V([TF(99.6, 100.6), TF(105.5, 107.35)], 0, maxSlow=1.35, en="But Dr. Abraham Erskine sees his courage and his heart…", hl=["courage", "heart…"], label="DR. ABRAHAM ERSKINE"),
    V([TF(48.95, 52.4), TF(52.5, 54.1)], r(29.4), en="…and chooses him for the super soldier experiment", hl=["super", "soldier"])],
    title=dict(text="PROJECT REBIRTH", at=r(29.7), size=130, y=640)), "flash", sfx=lambda r: [FX(r(29.68), SD("sting-b"), 0.4)])
say("b4", 32.35, lambda r, d: dict(beats=[
    V([TF(131.6, 134.2), TF(194.3, 195.9)], 0, tint="blue", en="The experiment works…", hl=["works…"]),
    V([TF(251.7, 258.0)], r(33.9), en="…and Steve becomes a powerful super soldier", hl=["powerful"])],
    title=dict(text="SUPER SOLDIER", at=r(34.1), size=150, y=640)), "flash", sfx=lambda r: [FX(r(34.08), SD("hit-b"), 0.45)])
say("b5", 36.70, lambda r, d: dict(beats=[
    WIDE([US(15.0, 20.5)], 0, tag="NOT TO WAR…", en="But at first, he isn't sent to war…", hl=["war…"]),
    WIDE([US(26.0, 33.0)], r(38.7), tag="THE STAR-SPANGLED MAN", en="…'Captain America' is used to promote America", hl=["promote"], stamp="MASCOT?", stampAt=1.2, stampTone="alert")]), "shutter")
say("b6", 42.25, lambda r, d: dict(beats=[
    WIDE([RB(58.5, 62.5)], 0, tag="BUCKY BARNES", en="When he learns his friend Bucky and other soldiers are in Hydra's hands…", hl=["Bucky", "Hydra's"]),
    WIDE([T1(109.65, 110.9), T1(112.15, 114.55), T1(116.65, 119.5)], r(45.7), tag="BEHIND ENEMY LINES", en="…Steve goes to rescue them, on his own decision", hl=["own"], stamp="HIS OWN CHOICE", stampAt=0.9, stampTone="green")]), "flash")
say("b7", 48.53, lambda r, d: dict(beats=[
    V([RS(89.6, 91.1), RS(83.3, 86.5)], 0, label="RED SKULL", tone="alert", en="There he learns about the Red Skull's plans…", hl=["Red", "Skull's"]),
    WIDE([T1(122.4, 125.2), T1(127.05, 128.1)], r(50.9), tag="HOWLING COMMANDOS", en="…and fights against Hydra", hl=["Hydra"])]), "smoke",
    sfx=lambda r: [FX(r(48.8), SD("slash-a"), 0.4)])
say("b8", 53.55, lambda r, d: dict(beats=[
    V([TN(140.4, 146.3)], 0, tone="alert", en="Then he loses Bucky…", hl=["loses", "Bucky…"]),
    V([RS(162.4, 168.4)], r(55.4), en="…and to save the world, he gives up his own life…", hl=["own", "life…"]),
    WIDE([PC(117.3, 122.6)], r(57.6), tag="THE ARCTIC", en="…crashing the plane into the Arctic", hl=["Arctic"], tone="alert")], quiet=True), "smoke",
    sfx=lambda r: [FX(r(53.9), SD("fall"), 0.4), FX(r(58.9), SD("boom"), 0.5)])   # the one deep hit of the video
say("b9", 60.34, lambda r, d: dict(beats=[TXT(0, en="Almost 70 years later, Steve wakes up again", hl=["70", "years"])],
    cap=dict(mode="ice", at=0.05, tags=[dict(text="", at=0.1, media=T("p-ice.jpg"))], stampAt=r(62.2))), "flash")
say("b10", 63.58, lambda r, d: dict(beats=[
    WIDE([WK(0.3, 8.0)], 0, tag="", en="But the world he lost…", hl=["lost…"]),
    WIDE([WK(116.8, 124.5)], r(65.8), tag="NEW YORK · TODAY", en="…his friends, his time, everything had changed", hl=["everything"])], quiet=True), "smoke")

# ── 15–19: The Avengers (2012) ──────────────────────────────────────────
say("c1", 69.17, lambda r, d: dict(beats=[
    WIDE([AV(65.3, 66.65), AV(66.97, 67.8), AV(74.75, 76.2)], 0, tag="THE AVENGERS · 2012", en="Next we see Steve Rogers in The Avengers", hl=["The", "Avengers"])],
    title=dict(text="THE AVENGERS", at=r(70.4), size=150, y=640)), "flash", sfx=lambda r: [FX(r(70.38), SD("sting-b"), 0.45)])
say("c2", 72.43, lambda r, d: dict(beats=[
    WIDE([AB(41.17, 44.8)], 0, tag="A MAN OUT OF TIME", en="Trying to fit into a new world…", hl=["new", "world…"]),
    WIDE([AB(2.54, 4.59), AB(4.59, 11.18)], r(74.4), tag="NICK FURY'S TEAM", en="…under Nick Fury, Steve becomes part of the Avengers team", hl=["Avengers"])]), "smoke")
HEROES = [("IRON MAN", 78.22, "p-ironman.jpg"), ("THOR", 78.91, "p-thor.jpg"), ("HULK", 79.44, "p-hulk.jpg"), ("BLACK WIDOW", 79.95, "p-widow.jpg"), ("HAWKEYE", 80.65, "p-hawkeye.jpg")]
say("c3", 78.22, lambda r, d: dict(beats=[
    TXT(0, en="With Iron Man, Thor, Hulk, Black Widow and Hawkeye…", hl=["Iron", "Man,", "Thor,", "Hulk,", "Black", "Widow", "Hawkeye…"]),
    V([AO(100.16, 101.44), AO(103.6, 104.48), AO(105.0, 106.92)], r(82.75), en="…when the Chitauri army attacks New York…", hl=["Chitauri"], tint="blue", label="BATTLE OF NEW YORK"),
    V([AO(39.4, 41.08), AO(60.84, 62.3)], r(85.2), en="…Steve becomes a warrior once again", hl=["warrior"])],
    cap=dict(mode="roster", at=0.0, until=r(82.6), tags=[dict(text=n, at=r(t) - 0.05, media=T(m)) for n, t, m in HEROES])), "flash",
    sfx=lambda r: [FX(r(82.73), SD("whoosh-c"), 0.35)])
say("c4", 87.30, lambda r, d: dict(beats=[
    V([AO(27.6, 33.12)], 0, en="But this time, he isn't alone", hl=["alone"]),
    V([AB(28.61, 30.2), AB(62.65, 64.19), AB(79.41, 82.0)], r(88.86), en="He brings very different heroes together and helps them fight as one team…", hl=["one", "team…"]),
    TXT(r(93.6), en="…and becomes the Avengers' true leader", hl=["true", "leader"])],
    cap=dict(mode="roster", at=r(93.55), tags=[dict(text=n, at=r(93.55) + 0.03 * i, media=T(m)) for i, (n, _, m) in enumerate(HEROES)] +
             [dict(text="CAPTAIN AMERICA", at=r(93.8), media=T("p-cap.jpg"))], stampAt=r(94.3), stampText="LEADER")), "smoke")
say("c6", 95.99, lambda r, d: dict(beats=[
    WIDE([WK(142.2, 145.4)], 0, tag="AFTER NEW YORK", en="After New York, Steve saved the world again…", hl=["again…"]),
    WIDE([PC(132.5, 136.6)], r(98.4), tag="PEGGY CARTER", en="…but his heart was still in the past", hl=["past"], tint="blue")], quiet=True), "smoke")

# ── 20–28: Captain America: The Winter Soldier ──────────────────────────
say("d1", 101.27, lambda r, d: dict(beats=[
    WIDE([S1(51.26, 51.97), S1(59.48, 60.06), S1(60.06, 64.06)], 0, tag="THE WINTER SOLDIER · 2014", en="Then we see Steve in Captain America: The Winter Soldier", hl=["The", "Winter", "Soldier"])],
    title=dict(text="THE WINTER SOLDIER", at=r(102.6), size=130, y=640)), "flash", sfx=lambda r: [FX(r(102.58), SD("sting-a"), 0.45)])
say("d2", 104.46, lambda r, d: dict(beats=[
    WIDE([S1(46.95, 47.88), S1(47.95, 48.6), S1(50.2, 51.2), S1(57.14, 58.02)], 0, tag="S.H.I.E.L.D.", en="Trying to live in the new world, Steve works with SHIELD", hl=["SHIELD"])]), "smoke")
say("d3", 108.27, lambda r, d: dict(beats=[TXT(0, en="But he finds Hydra hiding inside the very agency meant to protect the world", hl=["Hydra", "hiding"], tone="alert")],
    cap=dict(mode="hydra", at=0.05, tags=[dict(text="", at=0.05, media=T("p-shield.jpg"))], stampAt=r(110.55))), "shutter")
say("d4", 113.08, lambda r, d: dict(beats=[
    WIDE([HW(15.56, 16.06), HW(93.64, 94.89), HW(96.1, 97.39), HW(97.39, 99.14)], 0, tag="", en="Meanwhile, his friend Bucky Barnes, believed dead years ago…", hl=["Bucky", "Barnes,"]),
    TXT(r(116.5), en="…returns as the Winter Soldier", hl=["Winter", "Soldier"], tone="alert")],
    cap=dict(mode="bucky", at=r(116.45), tags=[dict(text="BUCKY BARNES", sub="1943 · BEST FRIEND", at=r(116.45), media=T("p-bucky.jpg"), pos="30% 25%"),
                                              dict(text="WINTER SOLDIER", sub="HYDRA'S ASSASSIN", at=r(117.3), media=T("p-ws.jpg"))], flipAt=r(117.3))), "flash")
say("d5", 119.17, lambda r, d: dict(beats=[
    WIDE([S2(110.53, 111.07), S2(112.02, 112.45), S2(142.89, 143.48), S2(49.01, 50.13)], 0, tag="THE WINTER SOLDIER", tone="alert",
         en="Bucky is now a killer controlled by Hydra", hl=["killer"])]), "smoke")
say("d6", 121.96, lambda r, d: dict(beats=[
    WIDE([HW(17.93, 20.6), HW(64.06, 64.61)], 0, tag="", en="He even attacks Steve…", hl=["attacks"]),
    WIDE([HW(100.85, 104.52)], r(123.4), tag="", en="…everyone sees him as an enemy", hl=["enemy"], tone="alert")]), "flash",
    sfx=lambda r: [FX(0.25, SD("slash-b"), 0.4)])
say("d7", 125.41, lambda r, d: dict(beats=[
    SP([HW(104.52, 107.6)], [HW(111.44, 114.11)], 0, labels=("STEVE", "BUCKY"), tones=(None, "alert"), en="But Steve won't kill him…", hl=["won't"]),
    WIDE([HW(41.0, 42.46), HW(73.82, 76.28)], r(127.7), tag="", en="…because in his eyes, Bucky is still his old friend", hl=["old", "friend"], stamp="STILL HIS FRIEND", stampAt=1.4, stampTone="green")]), "smoke")
say("d8", 131.20, lambda r, d: dict(beats=[
    WIDE([S2(141.72, 142.52), S2(130.09, 131.67), S2(125.54, 126.13), S2(121.08, 121.75)], 0, tag="", en="In the fight to take down Hydra, Steve tries to save his friend", hl=["save", "his", "friend"])]), "flash")
say("d9", 134.94, lambda r, d: dict(beats=[
    WIDE([EO(4.88, 5.71), EO(5.71, 8.18)], 0, tag="THE HELICARRIER", en="In the end, instead of killing Bucky…", hl=["instead"]),
    WIDE([EO(55.93, 62.0)], r(137.0), tag="", en="…he stands with him, and opens the way to bring his memories back", hl=["memories"])], quiet=True), "smoke")
clip("x3", "eol", lambda r, d: dict(beats=[dict(at=0, _wideclip=True, wide="", en="\"'Cause I'm with you till the end of the line.\"", hl=["end", "of", "the", "line."])], quiet=True), "smoke")

# ── 29–31: part 1, the channel, CTA ─────────────────────────────────────
say("e1", 140.65, lambda r, d: dict(beats=[V([TN(123.6, 126.0), TN(126.0, 128.15)], 0, en="This is the first video of Captain America's character journey", hl=["first", "video"])],
    title=dict(text="PART 1", at=r(141.2), size=200, y=640)), "flash", sfx=lambda r: [FX(r(141.18), SD("hit-a"), 0.45)])
WALL = [("WOLVERINE", 144.25, "wolverine/hero.jpg"), ("JEAN GREY", 145.0, "jean-grey/dp-face.jpg"),
        ("PROFESSOR X", 145.65, "magneto-profx/fc-charles.jpg"), ("MAGNETO", 146.35, "magneto-profx/fc-helmet.jpg")]
say("e2", 143.56, lambda r, d: dict(beats=[TXT(0, en="We've already done the journeys of Wolverine, Jean Grey, Professor X and Magneto…", hl=["Wolverine,", "Jean", "Grey,", "Professor", "X", "Magneto…"]),
    TXT(r(149.2), en="…you can find them on the channel", hl=["channel"])],
    cap=dict(mode="wall", at=0.05, tags=[dict(text=n, at=r(t) - 0.05, media=m) for n, t, m in WALL], stampAt=r(149.3), stampText="ON THE CHANNEL")), "flash")
say("e3", 151.01, lambda r, d: dict(platform="youtube", tag="ON THIS CHANNEL" if YT else "LINK IN BIO", title="SUBSCRIBE", pressAt=r(153.3),
    en="Want the detailed video? Subscribe on YouTube", hl=["Subscribe"]), "shutter", scene="rcPlatform")
say("g1", 155.03, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(157.1),
    en="Part 2 soon · More Doomsday content: Danish of All Trades", hl=["Part", "2", "Danish"]), "flash", scene="rcPlatform")

# ── fit the shots; turn every beat into its reel ────────────────────────
REELS = {}
def reel(name, segs, maxSlow, need, w=1080, h=1920):
    srcs = {sg[6] for sg in segs}
    assert len(srcs) == 1, f"{name}: one source per reel ({srcs})"
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=maxSlow, **SRCS[srcs.pop()])

starts = [0.0 if s[1] < 0 else OFF + s[1] for s in shots]
total = OFF + END + 1.3
out = []
for i, (key, t0, scene, fn, tr, sfx) in enumerate(shots):
    s0 = starts[i]
    nxt = starts[i + 1] if i + 1 < len(starts) else total
    d = round(nxt - s0 + (TR if i + 1 < len(starts) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + N(t) - s, 2) if t is not None else None))(s0)
    props = fn(rel, d)
    cl = props.pop("_clip", None)
    beats = props.get("beats", [])
    for j, b in enumerate(beats):
        a0 = b.get("at", 0)
        need = (beats[j + 1]["at"] if j + 1 < len(beats) else d) - a0 + 0.05
        if b.pop("_wideclip", False):
            name = f"{key}-{j}"
            reel(name, cl["seg"](need), 1.0, need, h=452)
            b["media"] = T(name)
        if "_reel" in b:
            name = f"{key}-{j}"
            wide = b.pop("_wide", False)
            rs = b.pop("_reel")
            reel(name, rs["segs"], rs["maxSlow"], need, h=452 if wide else 1920)
            b["media"] = T(name)
        for h_, half in zip(("t", "b"), b.get("split", [])):
            name = f"{key}-{j}{h_}"
            rs = half.pop("_reel")
            reel(name, rs["segs"], rs["maxSlow"], need, h=954)
            half["media"] = T(name)
            if half.get("tone") is None: half.pop("tone", None)
    if cl:
        props.update(sound=dict(src=cl["snd"], at=round(cl["at"], 3), vol=1.0), clipAt=round(cl["at"], 3), clipLen=round(cl["len"], 3))
    sh = dict(scene=scene, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    if sfx: sh["sfx"] = sfx(rel)
    out.append(sh)

spec_path = os.path.join(ROOT, f"scripts/doomsday/reels-{EP}.json")
json.dump(dict(dir=f"public/doomsday/{EP}", src=SRCS["tf"]["src"], srcSize=SRCS["tf"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.4,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
LN = "loudnorm=I=-18:TP=-2:LRA=11"
k_av = starts[[s[0] for s in shots].index("c1")] - 1.0    # crossfades start 1 s before the section's first shot
k_ws = starts[[s[0] for s in shots].index("d1")] - 1.0
XF = 1.5
if YT:
    a_src, b_src = os.path.join(ROOT, "music/doomsday/sb_monomyth_7_theencounter.mp3"), os.path.join(ROOT, "music/doomsday/sb_emergent.mp3")
    a0 = min(190.0, 306.0 - k_ws - XF)
    fc = (f"[0:a]atrim={a0}:{a0 + k_ws + XF},asetpts=PTS-STARTPTS,{LN}[a];"
          f"[1:a]atrim=118.0:{118.0 + total - k_ws + 1},asetpts=PTS-STARTPTS,{LN}[b];"
          f"[a][b]acrossfade=d={XF}:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", a_src, "-i", b_src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"The Encounter\" and \"Emergent\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    A = os.path.join(ROOT, "music/doomsday/avengers/cap1/wltsGaeKIEI.wav")       # Silvestri, Captain America March
    B = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav")  # Silvestri, The Avengers
    C3 = os.path.join(ROOT, "music/doomsday/avengers/capj/AWukhfiSZVU.wav")        # Jackman, Captain America (TWS)
    lb = k_ws - k_av + XF
    fc = (f"[0:a]atrim=0:{k_av + XF},asetpts=PTS-STARTPTS,{LN}[a];"
          f"[1:a]atrim=40.0:{40.0 + lb},asetpts=PTS-STARTPTS,{LN}[b];"
          f"[2:a]atrim=420.0:{420.0 + total - k_ws + 1},asetpts=PTS-STARTPTS,{LN}[c];"
          f"[a][b]acrossfade=d={XF}:c1=tri:c2=tri[ab];[ab][c]acrossfade=d={XF}:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", A, "-i", B, "-i", C3, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: Alan Silvestri \"Captain America March\" & \"The Avengers\"; Henry Jackman \"Captain America\" (Marvel Music)"

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Captain America: Character Journey, Part 1 (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=20, tag="CHARACTER JOURNEY · CAP PART 1"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
