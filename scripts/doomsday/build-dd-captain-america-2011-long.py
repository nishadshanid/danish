#!/usr/bin/env python3
"""Build the long YouTube video (1920×1080) for Doomsday recap episode 03: Captain America: The First Avenger (2011).

  python3 -I scripts/doomsday/build-dd-captain-america-2011-long.py

Method of build-dd-x2-2003-long.py (take laid in as recorded, shots fitted to it; line starts in
scripts/doomsday/cuts-dd-captain-america-2011-long.json) plus five movie scenes that play full screen with their own
sound (rwClip). For each scene a silence is inserted into the narration at a quiet pause (GAPS: take second, scene);
N() maps take time to narration time. The voice is never cut inside sound and never stretched.
Clips: scripts/doomsday/clips-captain-america-2011-long(-scenes).json, cut with cut-clips.py.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-captain-america-2011-long"
EP = "cap1-long"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
C = json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{ID}.json")))
KEYS = list(C)
y, sr = sf.read(os.path.join(ROOT, f"public/audio/narration-{ID}.wav")); y = y if y.ndim == 1 else y.mean(1)
TAKE_END = len(y) / sr
OFF, PRE, TR = 0.35, 0.22, 8 / 30
LEAD, TAIL = 0.35, 0.35

# ── movie scenes: source, in, out, where the gap goes (take s), subtitles (clip s) ─────────
MS = "media-src/doomsday/"
SC = {
    "sc1": dict(src=MS + "cap-journey-1/yt-wj5sjdL1d5U.mp4", a=186.15, b=192.4, pos=29.45, lufs=-16,
                subs=[(0.5, 3.1, "Not a perfect soldier…", "DR. ERSKINE"), (3.1, 6.0, "…but a good man.", "DR. ERSKINE")]),
    "sc2": dict(src=MS + "captain-america-2011/yt-dmb2k5e-_w4.mp4", a=252.9, b=262.5, pos=36.95, lufs=-17, subs=[]),
    "sc3": dict(src=MS + "captain-america-2011/yt-THJ1kTC6UFs.mp4", a=140.3, b=157.6, pos=100.17, lufs=-17,
                subs=[(1.3, 2.6, "Bucky!", "STEVE"), (6.6, 7.7, "Hang on!", "STEVE"), (9.0, 10.7, "Grab my hand!", "STEVE")]),
    "sc4": dict(src=MS + "captain-america-2011/yt-G-8KdXFCpOw.mp4", a=108.0, b=128.3, pos=120.57, lufs=-16,
                subs=[(0.8, 2.9, "You know, I still don't know how to dance.", "STEVE"), (9.0, 10.0, "I'll show you how.", "PEGGY"), (10.7, 11.8, "Just be there.", "PEGGY"),
                      (12.2, 15.0, "We'll have the band play something slow.", "STEVE"), (15.2, 17.6, "I'd hate to step on your…", "STEVE")]),
    "sc5": dict(src=MS + "captain-america-2011/yt-gZa82Xz1nys.mp4", a=142.1, b=154.5, pos=136.89, lufs=-16,
                subs=[(1.3, 3.9, "…we thought it best to break it to you slowly.", "NICK FURY"), (4.5, 5.6, "Break what?", "STEVE"),
                      (8.3, 9.5, "You've been asleep, Cap…", "NICK FURY"), (10.5, 12.0, "…for almost 70 years.", "NICK FURY")]),
}
def quiet(p, w=0.12):                       # quietest 5 ms point near p
    n = int(0.005 * sr); best = None
    for i in range(int((p - w) * sr), int((p + w) * sr), n // 2):
        e = float(np.sqrt(np.mean(y[i:i + n] ** 2)) + 1e-9)
        if best is None or e < best[0]: best = (e, i / sr + 0.0025)
    return best[1], 20 * np.log10(best[0])
for k, s in SC.items():
    s["pos"], db = quiet(s["pos"]); s["len"] = s["b"] - s["a"]; s["glen"] = LEAD + s["len"] + TAIL
    print(f"gap {k} at take {s['pos']:.3f} s  ({db:.0f} dB)  scene {s['len']:.2f} s")
GAPS = sorted((s["pos"], k) for k, s in SC.items())
N = lambda t: t + sum(SC[k]["glen"] for p, k in GAPS if p <= t + 1e-6)
gap_start = lambda key: SC[key]["pos"] + sum(SC[k]["glen"] for p, k in GAPS if p < SC[key]["pos"] - 1e-6)

# narration with the silences; scene sounds
parts, pos = [], 0
for p, k in GAPS:
    i = int(round(p * sr)); f = int(0.004 * sr)
    seg = y[pos:i].copy(); seg[-f:] *= np.linspace(1, 0, f); parts += [seg, np.zeros(int(round(SC[k]["glen"] * sr)))]
    pos = i
tail = y[pos:].copy(); parts.append(tail)
for j in range(2, len(parts), 2): parts[j] = parts[j].copy(); parts[j][:int(0.004 * sr)] *= np.linspace(0, 1, int(0.004 * sr))
yg = np.concatenate(parts).astype(np.float32)
WAV = f"audio/narration-{ID}-gaps.wav"
sf.write(os.path.join(ROOT, "public", WAV), yg, sr)
END = len(yg) / sr
os.makedirs(os.path.join(ROOT, f"public/audio/{EP}"), exist_ok=True)
for k, s in SC.items():
    s["snd"] = f"audio/{EP}/{k}.wav"; L = s["len"]
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{s['a']:.3f}", "-t", f"{L:.3f}", "-i", os.path.join(ROOT, s["src"]), "-vn",
                    "-af", f"afade=t=in:d=0.25,afade=t=out:st={L - 0.35:.3f}:d=0.35,loudnorm=I={s['lufs']}:TP=-2:LRA=11",
                    "-ar", "48000", "-ac", "2", os.path.join(ROOT, "public", s["snd"])], check=True)

def NEXT(k):
    i = KEYS.index(k)
    return C[KEYS[i + 1]] if i + 1 < len(KEYS) else TAKE_END
W = lambda k, f: C[k] + f * (NEXT(k) - C[k])
def T(key):
    if "@" in key:
        k, f = key.split("@"); return W(k, float(f))
    return C[key]
M = lambda n: f"{EP}/{n}"
FILM = "CAPTAIN AMERICA: THE FIRST AVENGER"
CH = {"c1": (1, "THE KID FROM BROOKLYN"), "c2": (2, "SUPER SOLDIER"), "c3": (3, "CAPTAIN AMERICA IS BORN"), "c4": (4, "HYDRA & RED SKULL"),
      "c5": (5, "THE SACRIFICE"), "c6": (6, "SEVENTY YEARS LATER")}
NCH = len(CH)
shots = []
def shot(key, scene, fn, transition=None):
    shots.append((key, scene, fn, transition))
def scene(k):
    s = SC[k]
    shots.append((k, "rwClip", lambda r, d: dict(chrome=False, media=M(k), sound=s["snd"], at=LEAD, len=round(s["len"], 3), film=FILM, clipAt=LEAD, clipLen=round(s["len"], 3),
                                                  subs=[dict(at=a, until=b, text=t, who=w) for a, b, t, w in s["subs"]]), "flash"))
def clip(name, en, hl=(), tone=None, **kw):
    b = dict(media=M(name) if "/" not in name else name, en=en, hl=list(hl))
    if tone: b["tone"] = tone
    for k in ("label", "pos", "sfx", "stamp", "stampAt", "ml"):
        if k in kw: b[k] = kw.pop(k)
    return dict(beats=[b], **kw)
def B(name, en, hl=(), at=0.1, **kw):
    return dict(media=M(name) if "/" not in name else name, en=en, hl=list(hl), at=round(at, 2), **kw)
def beats(*bs, **kw):
    return dict(beats=list(bs), **kw)

# ── opening ──────────────────────────────────────────────────────────────
shot("i1", "rwFilm", lambda r, d: dict(chrome=False, title="CAPTAIN AMERICA", size=128, titleY=330, media="intro/list-03.jpg", tag="THE FIRST AVENGER · 2011", slamAt=0.5,
                                       en="The full recap of Captain America: The First Avenger", hl=["recap"], capAt=1.2))
shot("i2", "rwStage", lambda r, d: clip("cap-hero", "In the MCU, Captain America's story begins here", ["begins"], label="MARVEL CINEMATIC UNIVERSE", seed=60, capAt=0.4), "smoke")

# ── 1 the kid from Brooklyn ──────────────────────────────────────────────
shot("c1", "rwChapter", lambda r, d: dict(n=1, title=CH["c1"][1], size=110, media=M("brooklyn"), sub="NEW YORK · THE 1940s", en="The 1940s: the time of the Second World War", hl=["Second", "World", "War"]), "flash")
shot("s1", "rwStage", lambda r, d: clip("steve-hope", "A small young man from New York: Steve Rogers", ["Steve", "Rogers"], seed=61, plate=dict(name="STEVE ROGERS", alias="BROOKLYN, NEW YORK", lines=["SMALL · SICKLY · STUBBORN"], at=0.6)), "smoke")
shot("s2", "rwStage", lambda r, d: beats(B("alley", "His body is very weak…", ["weak…"], ml="ശരീരം ദുർബലം, മനസ്സ് അല്ല"),
    B("exam", "…but he badly wants to join the army and fight for his country", ["army"], at=r(W("s2", 0.42)), label="ARMY RECRUITMENT"), capAt=0.3, seed=62), "shutter")
shot("s3", "rwStage", lambda r, d: beats(B("rejected", "His size and his health problems…", ["health"], tone="alert", label="MEDICAL RECORD"),
    B("stamp", "…get him rejected again and again", ["rejected"], at=r(W("s3", 0.56)), tone="alert", sfx="lock"), capAt=0.3, seed=63), "smoke")
shot("s4", "rwStage", lambda r, d: clip("erskine", "Dr. Erskine sees his courage and good heart, and gives him a chance", ["courage", "chance"], seed=64,
    plate=dict(name="DR. ABRAHAM ERSKINE", alias="SCIENTIST", lines=["SEES THE MAN, NOT THE MUSCLE"], at=1.0)), "flash")
scene("sc1")

# ── 2 super soldier ──────────────────────────────────────────────────────
shot("c2", "rwChapter", lambda r, d: dict(n=2, title=CH["c2"][1], media=M("lab"), sub="THE EXPERIMENT", en="Steve joins the super-soldier experiment", hl=["super-soldier"]), "flash")
shot("s5", "rwStage", lambda r, d: clip("serum", "A special serum goes in, and his body starts to change", ["serum"], seed=65, label="THE SERUM", sfx="swell"), "smoke")
scene("sc2")
shot("s6", "rwStage", lambda r, d: clip("super-steve", "The weak Steve is now a strong, fast super soldier", ["super", "soldier"], seed=66, stamp="SUPER SOLDIER", stampAt=r(W("s6", 0.62)), ml="ശക്തനും വേഗതയേറിയവനും"), "flash")
shot("s7", "rwStage", lambda r, d: clip("erskine-end", "But right after the experiment, Erskine is killed", ["killed"], tone="alert", seed=67, label="A HYDRA SPY", grief=True), "smoke")
shot("s8", "rwStage", lambda r, d: clip("vials", "With him, the secret of the serum is lost", ["lost"], tone="alert", seed=68, stamp="FORMULA LOST", stampAt=1.3), "shutter")

# ── 3 Captain America is born ────────────────────────────────────────────
shot("c3", "rwChapter", lambda r, d: dict(n=3, title=CH["c3"][1], size=96, media=M("uso-bg"), en="Instead of sending Steve to the war…", hl=["war…"]), "flash")
shot("c3@0.5", "rwStage", lambda r, d: clip("uso", "…the army puts him in a propaganda show", ["show"], seed=69, label="USO TOUR"), "smoke")
shot("s9", "rwStage", lambda r, d: clip("uso-cap", "That's how he gets the name Captain America", ["Captain", "America"], seed=70, stamp="CAPTAIN AMERICA", stampAt=0.7), "flash")
shot("s10", "rwStage", lambda r, d: beats(B("bucky", "His friend Bucky Barnes and other soldiers are in enemy hands…", ["Bucky", "Barnes"], tone="alert", label="CAPTURED"),
    B("decides", "…so Steve decides to save them", ["save"], at=r(W("s10", 0.66)), ml="അവരെ രക്ഷിക്കാൻ തീരുമാനിക്കുന്നു"), capAt=0.3, seed=71), "smoke")
shot("s11", "rwStage", lambda r, d: clip("cap-shield", "This is where Captain America truly becomes a hero", ["hero"], seed=72, stamp="A REAL HERO", stampAt=1.4), "flash")
shot("s12", "rwStage", lambda r, d: beats(B("march", "He frees the soldiers held by Hydra…", ["frees"], label="THE RESCUE"),
    B("found-bucky", "…and then finds Bucky", ["Bucky"], at=r(W("s12", 0.6))), capAt=0.3, seed=73), "shutter")

# ── 4 Hydra & Red Skull ──────────────────────────────────────────────────
shot("c4", "rwChapter", lambda r, d: dict(n=4, title=CH["c4"][1], tone="alert", media=M("hydra"), en="Now he understands what Hydra is…", hl=["Hydra"]), "flash")
shot("c4@0.5", "rwStage", lambda r, d: clip("hydra-base", "…far more dangerous than an ordinary army", ["dangerous"], tone="alert", seed=74, label="HYDRA"), "smoke")
shot("s13", "rwStage", lambda r, d: clip("redskull", "Hydra's leader: Johann Schmidt, the Red Skull", ["Red", "Skull"], tone="alert", seed=75,
    plate=dict(name="RED SKULL", alias="JOHANN SCHMIDT", lines=["HEAD OF HYDRA"], tone="alert", at=0.6)), "flash")
shot("s14", "rwStage", lambda r, d: clip("tesseract", "His plan: conquer the world with the Tesseract", ["Tesseract"], seed=76, label="THE TESSERACT", sfx="shimmer"), "smoke")
RT = lambda r: [0.2, round(r(W("s15", 0.2)), 2), round(r(W("s15", 0.38)), 2)]
shot("s15", "rwRoster", lambda r, d: dict(seed=77, tag="THE TEAM AGAINST HYDRA", beatTimes=RT(r), cards=[
    dict(media=M("peggy"), name="PEGGY CARTER", power="AGENT"), dict(media=M("phillips"), name="COL. PHILLIPS", power="COMMANDER"), dict(media=M("stark"), name="HOWARD STARK", power="INVENTOR")],
    en="With them, Captain America takes the fight to Hydra", hl=["Hydra"], capAt=round(r(W("s15", 0.6)), 2)), "shutter")
shot("s16", "rwStage", lambda r, d: beats(B("commandos", "They attack Hydra's bases, one after another…", ["bases,"], tone="alert"),
    B("wreck", "…and wreck Red Skull's plans", ["wreck"], at=r(W("s16", 0.55))), capAt=0.3, seed=78), "smoke")

# ── 5 the sacrifice ──────────────────────────────────────────────────────
shot("c5", "rwChapter", lambda r, d: dict(n=5, title=CH["c5"][1], media=M("train"), en="On one mission, Bucky falls from a train and disappears", hl=["Bucky", "falls"]), "flash")
scene("sc3")
shot("s17", "rwStage", lambda r, d: clip("steve-grief", "Steve believes Bucky is dead", ["dead"], seed=79, grief=True, ml="ബക്കി മരിച്ചു എന്ന് സ്റ്റീവ് കരുതുന്നു"), "smoke")
shot("s18", "rwStage", lambda r, d: clip("board-plane", "In the end, Steve boards a plane to face the Red Skull", ["plane"], seed=80, label="THE VALKYRIE"), "flash")
shot("s19", "rwStage", lambda r, d: beats(B("skull-tess", "Red Skull tries to use the Tesseract…", ["Tesseract…"], tone="alert"),
    B("skull-gone", "…and it carries him away to another place", ["away"], at=r(W("s19", 0.55)), stamp="GONE", stampAt=1.3, sfx="whooshB"), capAt=0.3, seed=81), "smoke")
shot("s20", "rwStage", lambda r, d: clip("plane-arctic", "But the plane is out of control, heading for the Arctic", ["Arctic"], tone="alert", seed=82, label="ARCTIC OCEAN"), "shutter")
shot("s21", "rwStage", lambda r, d: beats(B("steve-pilot", "A crash where people live would put so many in danger…", ["danger…"], tone="alert"),
    B("peggy-radio", "…so Steve speaks to Peggy one last time", ["last", "time"], at=r(W("s21", 0.68))), capAt=0.3, seed=83), "smoke")
scene("sc4")
shot("s22", "rwStage", lambda r, d: clip("crash", "…and puts the plane down into the ice", ["ice"], seed=84, ml="മഞ്ഞുപാളികൾക്കിടയിലേക്ക്", sfx="boom", label="THE ARCTIC"), "flash")
shot("s23", "rwStage", lambda r, d: clip("peggy-cry", "Everyone believes Captain America is dead", ["dead"], seed=85, grief=True), "smoke")

# ── 6 seventy years later ────────────────────────────────────────────────
shot("c6", "rwChapter", lambda r, d: dict(n=6, title=CH["c6"][1], size=104, media=M("ice-found"), en="About 70 years later, S.H.I.E.L.D. finds him", hl=["70", "years"]), "flash")
shot("s24", "rwStage", lambda r, d: clip("wakes", "Steve wakes up: the world he knew is gone", ["gone"], seed=86, year={"from": 1945, "to": 2011, "at": 0.7, "len": 1.8}), "smoke")
scene("sc5")
shot("s25", "rwStage", lambda r, d: clip("fury", "Nick Fury comes to him with a new mission", ["new", "mission"], seed=87, plate=dict(name="NICK FURY", alias="DIRECTOR OF S.H.I.E.L.D.", lines=["A NEW MISSION"], at=0.6)), "flash")
shot("s26", "rwStage", lambda r, d: clip("avengers", "And so begins Captain America's road to the Avengers", ["Avengers"], seed=88, stamp="AVENGERS", stampAt=r(W("s26", 0.55)), label="NEXT: 2012"), "shutter")

# ── ending ───────────────────────────────────────────────────────────────
shot("e1", "rwList", lambda r, d: dict(n=3, done=3, tickAt=0.8, en="That was Captain America: The First Avenger", hl=["First", "Avenger"]), "flash")
shot("e2", "rwNext", lambda r, d: dict(media="intro/list-04.jpg", title="THE AVENGERS", size=120, kind="FILM 04 · 2012", tag="NEXT ON THE LIST", pos="50% 25%", titleAt=0.5, en="See you in the next recap", hl=["next"]), "smoke")
shot("e3", "rwEnd", lambda r, d: dict(chrome=False, next="SUBSCRIBE · THANK YOU", nextAt=0.9, en="Don't forget to subscribe. Thank you!", hl=["subscribe."], capAt=0.4), "flash")

# ── fit the shots ────────────────────────────────────────────────────────
def start(key, scn):
    return OFF + gap_start(key) if scn == "rwClip" else OFF + N(T(key)) - PRE
S = [0.0] + [start(k, sc) for k, sc, *_ in shots[1:]]
total = OFF + END + 1.5
out, chap = [], None
for i, (key, scn, fn, tr) in enumerate(shots):
    nxt = S[i + 1] if i + 1 < len(S) else total
    d = round(nxt - S[i] + (TR if i + 1 < len(S) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + N(t) - s, 2)))(S[i])
    props = fn(rel, d)
    base = key.split("@")[0]
    if base in CH: chap = CH[base]
    elif base[0] in "ie": chap = None
    if chap and scn != "rwClip":
        props.setdefault("chapterN", chap[0]); props.setdefault("chapter", chap[1]); props.setdefault("chapterTotal", NCH)
    if scn == "rwChapter": props["total"] = NCH
    sh = dict(scene=scn, durationSec=d, props=props, narration="")
    if tr: sh["transition"] = tr
    out.append(sh)
    # footage long enough? (no held frames)
    for b in props.get("beats", []) + ([props] if scn in ("rwChapter",) else []):
        m = b.get("media")
        if m and not m.endswith(".jpg"):
            p = os.path.join(ROOT, "public/doomsday", m + ".mp4")
            L = float(subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffprobe"), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
            bs = props.get("beats", [])
            j = bs.index(b) if b in bs else 0
            a0 = b.get("at", 0.1) if bs else 0
            a1 = (bs[j + 1]["at"] + 0.5) if bs and j + 1 < len(bs) else d
            if L + 0.02 < a1 - a0: print(f"  SHORT {key} {m}: clip {L:.2f} s, on screen {a1 - a0:.2f} s")

# ── music: Scott Buckley, The Endurance (CC BY 4.0); the engine fades it out under each movie scene ──
bgm = os.path.join(ROOT, f"public/audio/bgm-{ID}.wav")
subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(ROOT, "music/doomsday/sb_monomyth_8_theendurance.mp3"),
                "-af", f"atrim=0:{total + 0.5:.2f},afade=t=in:d=1.0,afade=t=out:st={total - 3:.2f}:d=3.2", "-ar", "48000", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), yg, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Captain America: The First Avenger (2011) — Full Movie Recap (long)", theme="doomsday", format="landscape", platform="youtube",
             series=dict(name="doomsday", day=9, tag="EP 03 · CAPTAIN AMERICA (2011) · FULL RECAP"), transitionSec=round(TR, 4), shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}.wav", bgmVolume=0.38, duckDb=-14, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.42)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
print("shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "longest %.2f" % max(s["durationSec"] for s in out))
print("voice energy gapped/take: %.4f" % (float(np.sum(yg.astype(np.float64) ** 2)) / float(np.sum(y.astype(np.float64) ** 2))))
