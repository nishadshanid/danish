#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN Character Journey: Captain America, part 2 (vertical Short, 2026-11-28).

  python3 -I scripts/doomsday/edit-dd-cap-journey-2.py          # once: raw take → both platform takes (clicks, room tone, pauses)
  python3 -I scripts/voice/process_voice.py dd-cap-journey-2-ig recordings/dd-cap-journey-2-instagram.wav --enhance --no-trim
  python3 -I scripts/voice/process_voice.py dd-cap-journey-2-yt recordings/dd-cap-journey-2-youtube.wav --enhance --no-trim
  python3 -I scripts/doomsday/build-dd-cap-journey-2.py [instagram|youtube]

Voice: one take (Doomsday/Steve Rogers/Steve_Rogers_S2.mp3, Instagram). The editor mutes mouth clicks, lowers the room tone
in pauses and shortens pauses > 0.5 s to 0.35 s (to fit 3:00 with the dialogue scenes; the user chose this); YouTube gets
"subscribe" for "follow". Cue times below are RAW take times; E() maps them through the edit, N() adds the silences
inserted for the dialogue clips (never a time-stretch). User rule (2026-11-28): every dialogue scene plays FULL SCREEN with
proper captions (props.subs):
  hook "Avengers… assemble." (Endgame; one picture/sound cut inside the long musical pause)
  cw   "But he's my friend." / "So was I." (Civil War bunker), after "…Avengers-ine thakarkkunnu"
  mj   "I knew it!" (Thor, Endgame, after Steve lifts Mjolnir), after "…nimishangalil onnaayirunnathu"
Music: instagram = Silvestri "The Avengers" → "Portals" (Endgame turn) → "Main on End" (Encore turn);
youtube = Scott Buckley "The Endurance" from 2:10 → "March of Midnight" from 0:45 (Endgame turn) (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-cap-journey-2"
EP = "cap-journey-2"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EMAP = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{BASE}.json")))[PLAT]
OFF, PRE, TR = 0.35, 0.22, 0.4
ENDTAIL = 1.1

def E(t):
    """raw take time → edited take time"""
    r0, e0 = EMAP[0]
    for r, e in EMAP:
        if t >= r - 1e-6: r0, e0 = r, e
    return e0 + (t - r0)

# ── dialogue clips: source key, [(in, out), …] joined, subs [(src_t0, src_t1, text, who)] ─────
M = "media-src/doomsday/cap-journey-2/{}"
CLIPS = {
    "hook": ("as", [(195.85, 198.1), (201.2, 204.3)], [(195.9, 197.9, "Avengers…", "CAPTAIN AMERICA"), (203.05, 204.3, "…assemble.", "CAPTAIN AMERICA")]),
    "cw": ("cw", [(30.3, 33.75)], [(30.3, 31.9, "But he's my friend.", "STEVE"), (32.55, 33.75, "So was I.", "TONY")]),
    "mj": ("mj", [(57.35, 59.55)], [(58.3, 59.55, "I knew it!", "THOR")]),
}
LEAD, TAIL = 0.2, 0.25          # clip sound starts LEAD into its gap, gap ends TAIL after the clip
clen = {k: sum(b - a for a, b in r) for k, (_, r, _s) in CLIPS.items()}
GAPS = [(0.0, "hook"), (E(61.37), "cw"), (E(116.55), "mj")]   # edited-take positions (quiet pauses)
glen = {k: LEAD + clen[k] + TAIL for k in clen}
def N(t_raw):
    e = E(t_raw)
    return e + sum(glen[k] for p, k in GAPS if p <= e + 1e-6)
def gap_start(key):
    p = next(p for p, k in GAPS if k == key)
    return p + sum(glen[k] for q, k in GAPS if q < p - 1e-6)
def clip_time(key, ts):
    """source time inside a clip's ranges → seconds from the clip sound's start"""
    off = 0.0
    for a, b in CLIPS[key][1]:
        if a - 0.3 <= ts <= b + 1e-6:
            return off + max(0.0, ts - a)
        off += b - a
    return off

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

SRCS = {
    # dialogue scenes (full screen) and 4K Endgame-era footage
    "as": dict(src=M.format("eGPnjuDAWD4.mkv"), srcSize=[3840, 1608]),
    "cw": dict(src=M.format("rKl4-zC1WZs.mkv"), srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
    "mj": dict(src=M.format("5v0ZA47ZL8Y.mkv"), srcSize=[3840, 2160], srcBox=[0, 276, 3840, 1608]),
    "en": dict(src=M.format("encore-sdr.mp4"), srcSize=[3840, 2070], srcFps="30000/1001"),
    "ec": dict(src=M.format("L2NAh3CIdig.mkv"), srcSize=[3840, 2160], srcBox=[0, 276, 3840, 1608]),
    "sh": dict(src=M.format("ESdg6lXNJA4.mkv"), srcSize=[3840, 2160], srcBox=[0, 276, 3840, 1608]),
    "sn": dict(src=M.format("snap-sdr.mp4"), srcSize=[3840, 2020]),
    "dt": dict(src="media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4", srcSize=[3840, 1608]),
    # 1080p trailers and clips (shown as wide frames)
    "sk": dict(src=M.format("lPpfK1K1qNU.mkv"), srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
    "c1": dict(src=M.format("43NWzay3W4s.mkv"), srcSize=[1920, 798]),
    "c2": dict(src=M.format("dKrVegVI0Us.mkv"), srcSize=[1920, 798]),
    "i1": dict(src=M.format("6ZfuNTqbHE8.mkv"), srcSize=[1920, 798]),
    "i2": dict(src=M.format("QwievZ1Tx-8.mkv"), srcSize=[1920, 798]),
    "eg": dict(src=M.format("TcMBFSGVi1c.mkv"), srcSize=[1920, 1080], srcBox=[0, 142, 1920, 796]),
    "st": dict(src=M.format("oe50OYRvimo.mkv"), srcSize=[1920, 1080], srcBox=[0, 138, 1920, 804]),
}
CLIPSRC = {k: os.path.join(ROOT, SRCS[s]["src"]) for k, (s, _r, _s) in CLIPS.items()}

# clip sounds (their own dialogue + score), joined ranges with short fades, levelled near the voice
os.makedirs(os.path.join(ROOT, f"public/audio/{EP}"), exist_ok=True)
SND = {}
for k, (s, rngs, _subs) in CLIPS.items():
    out = f"audio/{EP}/clip-{k}.wav"
    ins, fc = [], ""
    for j, (a, b) in enumerate(rngs):
        ins += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", CLIPSRC[k]]
        fi = 0.06 if j == 0 else 0.03
        fc += f"[{j}:a]aformat=channel_layouts=stereo:sample_rates=48000,afade=t=in:d={fi},afade=t=out:st={b - a - 0.2:.3f}:d=0.2[p{j}];"
    fc += "".join(f"[p{j}]" for j in range(len(rngs))) + f"concat=n={len(rngs)}:v=0:a=1,loudnorm=I=-15:TP=-2:LRA=9[o]"
    subprocess.run([FF, "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-ac", "2",
                    os.path.join(ROOT, "public", out)], check=True)
    SND[k] = out

# ── stills for the drawn boards (one frame each, cached) ─────────────────
STILLS = {
    "p-family": ("eg", 40.4), "p-steve": ("eg", 36.3),
    "p-cap": ("c2", 88.5), "p-bucky": ("c2", 87.0), "p-falcon": ("c1", 110.75),
    "p-ironman": ("c1", 76.5), "p-panther": ("c1", 111.3), "p-widow": ("c2", 110.0),
    "p-capw": ("i2", 89.1), "p-buckyw": ("i2", 88.5), "p-thor": ("eg", 95.6), "p-pantherw": ("i1", 113.3), "p-widoww": ("i1", 27.7),
    "p-old": ("sh", 71.0), "p-sam": ("sh", 76.0), "p-loki": ("en", 26.6),
}
SD_DIR = os.path.join(ROOT, f"public/doomsday/{EP}")
os.makedirs(SD_DIR, exist_ok=True)
for name, (s, t) in STILLS.items():
    out = os.path.join(SD_DIR, name + ".jpg")
    if os.path.exists(out):
        continue
    box = SRCS[s].get("srcBox")
    vf = (f"crop={box[2]}:{box[3]}:{box[0]}:{box[1]}," if box else "") + "scale=1280:-2"
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", os.path.join(ROOT, SRCS[s]["src"]), "-frames:v", "1", "-vf", vf, "-q:v", "2", out], check=True)

T = lambda n: f"{EP}/{n}"
SD = lambda n: f"audio/sfx/doomsday/{n}.wav"
FX = lambda at, src, vol=0.4: dict(at=round(at, 2), src=src, vol=vol)
def S(src, a, b, cx0=.5, cx1=None, z=1.0, cy=0.5):
    return [round(a, 3), round(b - a, 3), cx0, cx0 if cx1 is None else cx1, z, cy, src]
X = lambda src: (lambda a, b, cx0=.5, cx1=None, z=1.0, cy=0.5: S(src, a, b, cx0, cx1, z, cy))
AS, CW, MJ, EN, EC, SH, SN, DT = (X(k) for k in ("as", "cw", "mj", "en", "ec", "sh", "sn", "dt"))
SK, C1, C2, I1, I2, EG, ST = (X(k) for k in ("sk", "c1", "c2", "i1", "i2", "eg", "st"))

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
def clip(key, ck, film, cx=0.5, transition="flash"):
    """a FULL-SCREEN dialogue shot: the clip picture in sync with its sound, movie subtitles"""
    g0 = gap_start(ck)
    s, rngs, subs = CLIPS[ck]
    t0 = g0 if ck != "hook" else -OFF        # the hook opens the video at 0
    lead = (g0 + LEAD) - t0                  # where the sound starts inside the shot
    def seg(need):
        segs, (a0, b0) = [], rngs[0]
        segs.append(X(s)(a0 - lead, b0, cx))
        for a, b in rngs[1:]:
            segs.append(X(s)(a, b, cx))
        left = need + 0.1 - (lead + clen[ck])
        if left > 0:
            segs[-1] = X(s)(segs[-1][0], segs[-1][0] + segs[-1][1] + left, cx)
        return segs
    items = [dict(at=round(lead + clip_time(ck, a), 2), until=round(lead + clip_time(ck, b), 2), text=txt, who=who) for a, b, txt, who in subs]
    shot(key, t0, lambda r, d: dict(_clip=dict(seg=seg, at=lead, len=clen[ck], snd=SND[ck]), beats=[dict(at=0, _fullclip=True)],
                                    subs=dict(items=items, film=film), quiet=True), transition)

# ── 0: hook — "Avengers… assemble." ────────────────────────────────────
clip("x1", "hook", "AVENGERS: ENDGAME", cx=0.47)

# ── 1–2: part 2 of the journey ──────────────────────────────────────────
say("a1", 0.0, lambda r, d: dict(chrome=False, chip="CAPTAIN AMERICA · PART 2", en="Next we see Captain America in Avengers: Age of Ultron", hl=["Age", "of", "Ultron"], capAt=0.8),
    "flash", scene="ddJourneyCard")
say("a2", 3.44, lambda r, d: dict(beats=[TXT(0, en="This is part 2 of Captain America's character journey", hl=["part", "2"]),
    TXT(r(6.16), en="Part 1 is already on the channel — please check it out", hl=["Part", "1"])],
    cap=dict(mode="part1", at=0.05, tags=[dict(text="CAPTAIN AMERICA", sub="PART 1 · ON THE CHANNEL", at=0.1, media="cap-journey-1/p-cap.jpg")], stampAt=r(8.43))), "flash")

# ── 3–5: Avengers: Age of Ultron ────────────────────────────────────────
say("b1", 9.49, lambda r, d: dict(beats=[
    WIDE([SK(37.27, 40.02)], 0, tag="AGE OF ULTRON · 2015", en="Protecting the world as an Avenger, Steve…", hl=["Avenger,"]),
    WIDE([SK(47.78, 51.4)], r(12.0), tag="ULTRON", tone="alert", en="…faces Ultron, who was built to protect us but tries to wipe out humanity", hl=["Ultron,", "humanity"]),
    WIDE([SK(64.30, 65.27), SK(65.27, 66.6)], r(15.25), tag="", en="…a new kind of challenge", hl=["challenge"])],
    title=dict(text="AGE OF ULTRON", at=r(9.7), size=140, y=640, until=r(11.6))), "flash", sfx=lambda r: [FX(r(9.68), SD("sting-b"), 0.45)])
say("b2", 17.73, lambda r, d: dict(beats=[
    WIDE([SK(3.04, 6.04)], 0, tag="SOKOVIA", en="In the final battle in Sokovia…", hl=["Sokovia…"]),
    WIDE([SK(40.02, 42.6), SK(37.27, 38.6)], r(19.3), tag="", en="…the Avengers unite again to save the world", hl=["unite"])]), "smoke")
say("b3", 22.09, lambda r, d: dict(beats=[
    WIDE([EG(35.54, 37.16), EG(90.26, 91.59), EG(110.28, 111.82)], 0, tag="A MAN OUT OF TIME", en="Through it all, Steve realises his life is given only to war", hl=["only", "to", "war"], tint="blue")], quiet=True), "smoke")
say("b4", 26.98, lambda r, d: dict(beats=[TXT(0, en="The others had homes, families and lives — Steve had lost all of it", hl=["lost"])],
    cap=dict(mode="alone", at=0.05, tags=[dict(text="THE OTHERS", at=0.1, media=T("p-family.jpg")), dict(text="STEVE", at=0.35, media=T("p-steve.jpg")),
        dict(text="HOME", at=r(27.75)), dict(text="FAMILY", at=r(28.35)), dict(text="LIFE", at=r(29.05))], stampAt=r(30.3), stampText="ALL LOST")), "flash")

# ── 6–15: Captain America: Civil War ────────────────────────────────────
say("c1", 31.92, lambda r, d: dict(beats=[
    WIDE([C1(49.30, 50.47), C1(50.47, 51.38), C1(51.38, 53.05)], 0, tag="CIVIL WAR · 2016", en="Then in Civil War, the Sokovia Accords come to control the Avengers…", hl=["Sokovia", "Accords"]),
    TXT(r(34.6), en="…and Steve stands against them", hl=["against"])],
    title=dict(text="CIVIL WAR", at=r(32.5), size=160, y=640, until=r(34.4)),
    cap=dict(mode="accords", at=r(34.55), tags=[dict(text="T. STARK", at=r(35.1))], stampAt=r(36.9))), "flash",
    sfx=lambda r: [FX(r(32.48), SD("sting-a"), 0.45)])
say("c2", 38.50, lambda r, d: dict(beats=[
    WIDE([C2(33.45, 35.66), C2(35.66, 36.95), C2(47.38, 48.30)], 0, tag="", en="Because he won't hand the power to decide right and wrong to any one government", hl=["right", "and", "wrong"],
         stamp="WHO DECIDES?", stampAt=2.3, stampTone="alert")]), "smoke")
TEAM = [("CAPTAIN AMERICA", "cap", "p-cap.jpg"), ("BUCKY", "cap", "p-bucky.jpg"), ("FALCON", "cap", "p-falcon.jpg"),
        ("IRON MAN", "iron", "p-ironman.jpg"), ("BLACK PANTHER", "iron", "p-panther.jpg"), ("BLACK WIDOW", "iron", "p-widow.jpg")]
say("c3", 43.82, lambda r, d: dict(beats=[
    WIDE([C2(59.81, 62.44)], 0, tag="STEVE & TONY", en="His bond with Tony Stark breaks…", hl=["Tony", "Stark"]),
    TXT(r(46.3), en="…and the Avengers split in two", hl=["split"], tone="alert")],
    cap=dict(mode="split", at=r(46.25), tags=[dict(text=n, sub=s, at=r(46.25) + 0.06 * i, media=T(m)) for i, (n, s, m) in enumerate(TEAM)], flipAt=r(46.9))), "flash")
say("c4", 48.76, lambda r, d: dict(beats=[
    WIDE([C2(86.50, 87.67), C2(75.41, 75.95), C2(71.74, 72.49)], 0, tag="BUCKY BARNES", en="But Steve's biggest problem was Bucky", hl=["Bucky"])]), "smoke")
say("c5", 51.65, lambda r, d: dict(beats=[
    WIDE([C2(62.44, 65.40), C2(66.53, 67.65)], 0, tag="", en="Even with crimes pinned on Bucky, Steve keeps trying to save him", hl=["save"], stamp="FRAMED", stampAt=1.0, stampTone="alert")]), "flash",
    sfx=lambda r: [FX(0.3, SD("slash-a"), 0.35)])
say("c6", 55.51, lambda r, d: dict(beats=[
    WIDE([C2(125.92, 126.96), C2(126.96, 128.13), C2(111.49, 112.07), C2(112.07, 112.70)], 0, tag="THE AIRPORT", en="In the end, he even has to fight his own friends", hl=["own", "friends"])]), "smoke")
say("c7", 58.74, lambda r, d: dict(beats=[
    SP([C2(117.24, 119.95)], [C2(119.95, 123.08)], 0, labels=("TONY", "STEVE"), tones=("alert", None), en="The fight between Tony and Steve breaks the Avengers", hl=["breaks"])]), "flash",
    sfx=lambda r: [FX(0.3, SD("slash-b"), 0.35)])
clip("x2", "cw", "CAPTAIN AMERICA: CIVIL WAR", cx=0.32)
say("c8", 62.47, lambda r, d: dict(beats=[
    WIDE([CW(128.4, 131.6), CW(138.3, 140.6)], 0, tag="", en="Steve leaves his shield behind and walks away with Bucky", hl=["shield"])], quiet=True), "smoke")
say("c9", 65.53, lambda r, d: dict(beats=[
    WIDE([CW(140.6, 142.2), CW(125.6, 127.8)], 0, tag="", en="This was the biggest change in Steve's life", hl=["biggest", "change"]),
    WIDE([I1(85.21, 88.80)], r(68.32), tag="", en="No longer 'Captain America' — now Steve Rogers, the man who saves his friend", hl=["Steve", "Rogers,"]),
    WIDE([I2(47.42, 48.42), I2(88.84, 89.42), I2(48.42, 49.26)], r(71.3), tag="")],
    title=dict(text="STEVE ROGERS", at=r(71.6), size=150, y=640)), "flash", sfx=lambda r: [FX(r(71.58), SD("hit-a"), 0.45)])

# ── 16–21: Avengers: Infinity War ───────────────────────────────────────
say("d1", 74.12, lambda r, d: dict(beats=[
    WIDE([I1(68.32, 71.5)], 0, tag="THANOS", tone="alert", en="Then in Infinity War, when Thanos comes for Earth…", hl=["Thanos"]),
    WIDE([I2(47.42, 48.42), I2(48.42, 49.26), I2(88.84, 89.42)], r(76.9), tag="WAKANDA", en="…Steve returns to save the world again", hl=["returns"])],
    title=dict(text="INFINITY WAR", at=r(74.5), size=150, y=640, until=r(76.6))), "flash", sfx=lambda r: [FX(r(74.48), SD("sting-b"), 0.45)])
say("d2", 79.57, lambda r, d: dict(beats=[
    WIDE([I2(78.33, 80.46), I2(100.27, 102.4)], 0, tag="", tone="alert", en="But this enemy was stronger than any before", hl=["stronger"])]), "smoke")
say("d3", 83.07, lambda r, d: dict(beats=[
    WIDE([I1(95.14, 96.10), I1(96.10, 97.06), I1(114.86, 115.78), I1(117.49, 118.6)], 0, tag="THE INFINITY STONES", en="In the battle for the Infinity Stones, the Avengers are defeated", hl=["defeated"],
         stamp="DEFEATED", stampAt=2.6, stampTone="alert")]), "flash")
say("d4", 87.67, lambda r, d: dict(beats=[
    WIDE([I2(104.44, 106.23), I2(106.23, 106.98), I2(108.36, 109.86)], 0, tag="", en="Steve and many heroes try to stop Thanos…", hl=["stop"]),
    V([SN(11.6, 15.3)], r(90.96), en="…but in the end, Thanos snaps his fingers", hl=["snaps"], tone="alert")], quiet=True), "smoke",
    sfx=lambda r: [FX(r(91.9), SD("boom"), 0.5)])   # the one deep hit of the video
say("d5", 92.76, lambda r, d: dict(beats=[TXT(0, en="Half of all life is gone", hl=["Half"], tone="alert")],
    cap=dict(mode="snap", at=0.05, tags=[dict(text=n, at=0.1 + 0.05 * i, media=T(m)) for i, (n, m) in enumerate(
        [("CAP", "p-capw.jpg"), ("BUCKY", "p-buckyw.jpg"), ("THOR", "p-thor.jpg"), ("BLACK PANTHER", "p-pantherw.jpg"), ("FALCON", "p-falcon.jpg"), ("BLACK WIDOW", "p-widoww.jpg")])], stampAt=r(93.3))), "flash")
say("d6", 95.12, lambda r, d: dict(beats=[
    V([SN(118.0, 121.2)], 0, en="Steve loses his friends, and the world", hl=["loses"], tint="blue")], quiet=True), "smoke")

# ── 22–31: Avengers: Endgame ────────────────────────────────────────────
say("e1", 98.68, lambda r, d: dict(beats=[
    WIDE([EG(110.28, 111.82), EG(111.82, 113.82), EG(113.82, 115.2), EG(115.2, 116.16)], 0, tag="5 YEARS LATER", en="Then in Endgame, five years later, the Avengers make one last attempt to bring back the lost", hl=["one", "last"])],
    title=dict(text="ENDGAME", at=r(99.0), size=170, y=640, until=r(101.3))), "flash", sfx=lambda r: [FX(r(98.98), SD("sting-a"), 0.45)])
say("e2", 104.45, lambda r, d: dict(beats=[
    V([EC(64.40, 66.07), EC(67.53, 68.11), EC(68.94, 70.07), EC(72.66, 73.86), EC(70.07, 71.7)], 0, label="THE TIME HEIST", en="Through the time heist, they bring back the Infinity Stones and defeat Thanos", hl=["time", "heist,"])]), "smoke")
say("e3", 109.81, lambda r, d: dict(beats=[
    V([MJ(88.05, 90.47), MJ(90.47, 92.4), MJ(92.4, 93.8)], 0, en="In the final battle, the moment Steve lifts Mjolnir and fights Thanos…", hl=["Mjolnir"]),
    V([MJ(96.0, 99.0)], r(114.22), en="…is one of the biggest moments of his journey", hl=["biggest"])],
    title=dict(text="WORTHY", at=r(111.6), size=190, y=640, until=r(114.0))), "flash", sfx=lambda r: [FX(r(111.58), SD("hit-b"), 0.45)])
clip("x3", "mj", "AVENGERS: ENDGAME", cx=0.6)
say("e4", 116.88, lambda r, d: dict(beats=[
    V([AS(184.2, 186.7)], 0, en="In the end, the Avengers win", hl=["win"])]), "smoke")
say("e5", 118.81, lambda r, d: dict(beats=[
    WIDE([ST(80.04, 82.6)], 0, tag="", en="But Steve had one last decision to make", hl=["decision"]),
    WIDE([ST(63.35, 66.0), ST(82.6, 84.0)], r(121.46), tag="RETURNING THE STONES", en="Steve went back in time to return the Infinity Stones…", hl=["back", "in", "time"])]), "smoke")
say("e6", 124.72, lambda r, d: dict(beats=[
    WIDE([SH(38.37, 42.2)], 0, tag="", en="…and never came back, choosing the happiness he never had", hl=["happiness"]),
    V([EN(0.3, 4.2)], r(128.63), label="PEGGY CARTER", en="An ordinary life with Peggy Carter", hl=["Peggy", "Carter"], tint="gold")], quiet=True), "smoke")
say("e7", 131.63, lambda r, d: dict(beats=[
    V([SH(68.44, 71.6, 0.36)], 0, en="Years later, an old Steve returns…", hl=["old"])], quiet=True), "smoke")
say("e8", 134.35, lambda r, d: dict(beats=[TXT(0, en="…and hands his shield to Sam Wilson", hl=["Sam", "Wilson"])],
    cap=dict(mode="shield", at=0.05, tags=[dict(text="STEVE ROGERS", at=0.1, media=T("p-old.jpg")), dict(text="SAM WILSON", at=0.3, media=T("p-sam.jpg"))], flipAt=r(135.2))), "flash")
say("e9", 137.04, lambda r, d: dict(beats=[
    V([SH(153.0, 156.0), SH(182.77, 184.6)], 0, en="So the legacy of Captain America passes to the next generation", hl=["next", "generation"], stamp="THE LEGACY CONTINUES", stampAt=1.6, stampTone="green")]), "smoke")

# ── 32–37: the Endgame Encore ending ────────────────────────────────────
say("f1", 140.70, lambda r, d: dict(beats=[
    V([EC(38.54, 42.0)], 0, en="But the ending of Avengers: Endgame Encore, out just a few months ago…", hl=["Encore,"]),
    V([EC(42.0, 45.4)], r(144.43), en="…gives this story another twist", hl=["twist"])],
    title=dict(text="ENDGAME: ENCORE", at=r(141.4), size=130, y=640), stampY=880), "flash", sfx=lambda r: [FX(r(141.38), SD("sting-b"), 0.45)])
say("f2", 146.39, lambda r, d: dict(beats=[
    V([EN(4.2, 8.3)], 0, en="As Steve and Peggy share their long-awaited dance…", hl=["dance…"], tint="gold"),
    TXT(r(149.54), en="…suddenly, a knock at the door", hl=["knock"])],
    cap=dict(mode="knock", at=r(149.5), tags=[dict(text="KNOCK", sub="knock", at=r(149.95)), dict(text="KNOCK", sub="knock", at=r(150.35))], flipAt=r(151.6))), "flash")
say("f3", 151.56, lambda r, d: dict(beats=[
    V([EN(11.6, 14.4), EN(22.0, 24.6)], 0, label="LOKI", tone="green", en="Peggy opens the door — and it's Loki", hl=["Loki"])]), "flash",
    sfx=lambda r: [FX(r(152.6), SD("sting-a"), 0.4)])
say("f4", 153.69, lambda r, d: dict(beats=[
    V([EN(24.6, 28.8)], 0, en="Loki says he has come to help Steve and Peggy", hl=["help"])], quiet=True), "smoke")
say("f5", 157.03, lambda r, d: dict(beats=[TXT(0, en="Why did Loki come looking for them?", hl=["Why"]),
    TXT(r(158.9), en="Is Steve's old life connected again?", hl=["old", "life"]),
    TXT(r(161.5), en="Does Steve Rogers have a part in the future of the multiverse?", hl=["multiverse?"])],
    cap=dict(mode="knock", at=0.05, tags=[dict(text="LOKI", sub="loki", at=0.05, media=T("p-loki.jpg"), pos="56% 30%"),
        dict(text="WHY LOKI?", sub="q", at=0.4), dict(text="HIS OLD LIFE?", sub="q", at=r(159.0)), dict(text="THE MULTIVERSE?", sub="q", at=r(161.6))], flipAt=-1)), "flash")
say("f6", 164.17, lambda r, d: dict(beats=[
    V([DT(18.8, 20.1), DT(34.0, 37.4, 0.6), DT(45.5, 46.6)], 0, en="We'll find the answers in Avengers: Doomsday", hl=["Doomsday"])],
    title=dict(text="DOOMSDAY · DEC 18", at=r(165.2), size=120, y=640)), "flash", sfx=lambda r: [FX(r(165.18), SD("hit-a"), 0.45)])
say("f7", 166.55, lambda r, d: dict(beats=[
    V([DT(155.6, 159.5)], 0, en="Theories and predictions about this — in the next video", hl=["next", "video"])],
    title=dict(text="NEXT: THEORIES", at=r(167.6), size=130, y=640)), "smoke")
say("g1", 169.85, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(172.75),
    en="For more Doomsday content like this — Danish of All Trades", hl=["Danish"]), "flash", scene="rcPlatform")

# ── fit the shots; turn every beat into its reel ────────────────────────
REELS = {}
def reel(name, segs, maxSlow, need, w=1080, h=1920):
    srcs = {sg[6] for sg in segs}
    assert len(srcs) == 1, f"{name}: one source per reel ({srcs})"
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=maxSlow, **SRCS[srcs.pop()])

starts = [0.0 if s[1] < 0 else OFF + s[1] for s in shots]
total = OFF + END + ENDTAIL
assert total < 180.0, f"total {total:.2f} s is over the 3:00 Short limit"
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
        if b.pop("_fullclip", False):
            name = f"{key}-{j}"
            reel(name, cl["seg"](need), 1.0, need)
            b["media"] = T(name)
            b["push"] = 0.015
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
json.dump(dict(dir=f"public/doomsday/{EP}", src=SRCS["as"]["src"], srcSize=SRCS["as"]["srcSize"], reels=REELS), open(spec_path, "w"), indent=1)
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/doomsday/cut-reels.py"), spec_path], check=True)

# ── music ────────────────────────────────────────────────────────────────
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}-{TAG}.wav")
fade = f"afade=t=in:st=0:d=0.4,afade=t=out:st={total - 2.0:.2f}:d=2.2,atrim=0:{total + 0.5:.2f}"
LN = "loudnorm=I=-18:TP=-2:LRA=11"
k_eg = starts[[s[0] for s in shots].index("e1")] - 1.0    # crossfades start 1 s before the section's first shot
k_en = starts[[s[0] for s in shots].index("f1")] - 1.0
XF = 1.5
if YT:
    a_src, b_src = os.path.join(ROOT, "music/doomsday/sb_monomyth_8_theendurance.mp3"), os.path.join(ROOT, "music/doomsday/sb_marchofmidnight.mp3")
    a0 = 130.0
    fc = (f"[0:a]atrim={a0}:{a0 + k_eg + XF},asetpts=PTS-STARTPTS,{LN}[a];"
          f"[1:a]atrim=45.0:{45.0 + total - k_eg + 1},asetpts=PTS-STARTPTS,{LN}[b];"
          f"[a][b]acrossfade=d={XF}:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", a_src, "-i", b_src, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: \"The Endurance\" and \"March of Midnight\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    A = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav")   # Silvestri, The Avengers
    B = os.path.join(ROOT, "music/doomsday/avengers/incursion/portals.wav")          # Silvestri, Portals
    C3 = os.path.join(ROOT, "music/doomsday/avengers/incursion2/mainonend.wav")      # Silvestri, Main on End
    a0 = max(0.0, 127.0 - (k_eg + XF) - 0.5)
    lb = k_en - k_eg + XF
    fc = (f"[0:a]atrim={a0}:{a0 + k_eg + XF},asetpts=PTS-STARTPTS,{LN}[a];"
          f"[1:a]atrim=50.0:{50.0 + lb},asetpts=PTS-STARTPTS,{LN}[b];"
          f"[2:a]atrim=0:{total - k_en + 1},asetpts=PTS-STARTPTS,{LN}[c];"
          f"[a][b]acrossfade=d={XF}:c1=tri:c2=tri[ab];[ab][c]acrossfade=d={XF}:c1=tri:c2=tri,{fade}")
    subprocess.run([FF, "-v", "error", "-y", "-i", A, "-i", B, "-i", C3, "-filter_complex", fc, "-ar", "48000", "-ac", "2", bgm], check=True)
    credit = "Music: Alan Silvestri \"The Avengers\", \"Portals\", \"Main on End\" (Marvel Music)"

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Captain America: Character Journey, Part 2 (Avengers: Doomsday)", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=19, tag="CHARACTER JOURNEY · CAP PART 2"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
