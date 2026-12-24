#!/usr/bin/env python3
"""Avengers: Doomsday ending explained, P1: who is Nomad? (dd-ending-nomad Short, 1080×1920, 2026-12-17).

  python3 -I scripts/doomsday/edit-dd-ending-nomad.py            # once: take -> both platform takes
  python3 -I scripts/voice/process_voice.py dd-ending-nomad-ig recordings/dd-ending-nomad-instagram.wav --enhance --df --no-trim
  python3 -I scripts/voice/process_voice.py dd-ending-nomad-yt recordings/dd-ending-nomad-youtube.wav --enhance --df --no-trim
  python3 -I scripts/doomsday/build-dd-ending-nomad.py [instagram|youtube]

Voice: the user's one take (Instagram, with "follow"); YouTube swaps that word for their own "subscribe" (+0.053 s
after raw 42.662). No pause cuts, no time-stretch. Cue times are RAW take times; N() maps them to the platform take.
Line starts were checked with Malayalam Whisper on split windows; see docs/sources-dd-ending-nomad.md.
Picture: official Doomsday trailer / teaser clips, Endgame (Cap leads the charge), the Captain America #180 cover
(Nomad, 1974) and NomadBoard (src/story/scenes/doomsdayNomadShort.tsx, ddFull prop `nomad`).
Music (user): instagram = Silvestri "Portals" (Endgame), its closing statement on the end; youtube = Scott Buckley
"Juggernaut" (CC BY 4.0), its last build.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-ending-nomad"
EP = "ending-nomad"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EDITS = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{ID}.json")))
OFF, PRE, TR = 0.35, 0.22, 0.4
ENDTAIL = 2.2
SHIFT = EDITS["youtube"][-1]
N = (lambda t: t + (SHIFT[1] - SHIFT[0] if t >= SHIFT[0] else 0)) if YT else (lambda t: t)

WAV = f"audio/narration-{ID}-{TAG}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV))
y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr

DTF = "media-src/doomsday/trailer-top5/yt-Wb8Tq_HD4E8-4k.mp4"
SRCS = {"dt": dict(src=DTF, srcSize=[3840, 1608])}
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
RV = lambda mode, **kw: dict(mode=mode, **{k: v for k, v in kw.items() if v is not None})

SRCS["eg"] = dict(src="media-src/doomsday/cap-journey-2/L2NAh3CIdig.mkv", srcSize=[3840, 2160])
HALL = DT(83.79, 85.92, .55)
MASK = DT(98.93, 99.97, .52)
DOOMFIELD = DT(136.76, 138.22, .5)
STEVEFACE = DT(77.8, 80.7, .60)
CHARGE = [S("eg", 42.02, 43.32, .22), S("eg", 43.52, 44.47, .24)]
STEVES = [DT(129.6, 130.45, .58), DT(173.6, 175.2, .40)]   # Steve in the trailer, then with Thor

# stills for the drawn screens: portrait crops (2:3) around the subject, from the 4K trailer
STILLS = {"s-mask": (99.4, .52), "s-steve": (130.2, .58)}
os.makedirs(os.path.join(ROOT, f"public/doomsday/{EP}"), exist_ok=True)
for k, (ts, cx) in STILLS.items():
    p = os.path.join(ROOT, f"public/doomsday/{EP}/{k}.jpg")
    if not os.path.exists(p):
        w = int(1608 * 2 / 3); x = int(min(max(cx * 3840 - w / 2, 0), 3840 - w))
        subprocess.run([FF, "-v", "error", "-y", "-ss", str(ts), "-i", os.path.join(ROOT, DTF), "-frames:v", "1", "-vf", f"crop={w}:1608:{x}:0,scale=720:-2", "-q:v", "3", p], check=True)
COVER = "ending/comics/CaptainAmericaV1-180.jpg"
NM = lambda mode, **kw: dict(mode=mode, **{k: v for k, v in kw.items() if v is not None})

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── warning ──────────────────────────────────────────────────────────────
say("a1", 0.14, lambda r, d: dict(beats=[
    V([HALL, DOOMFIELD, MASK], 0, en="This video explains the ending of Doomsday — there will be spoilers", ml="സ്പോയിലർ ഉണ്ട്", hl=["ending", "spoilers"], tone="alert")],
    nomad=NM("warn", at=0, aAt=r(2.45)), capAt=0.15), None)
say("a2", 3.86, lambda r, d: dict(beats=[TXT(0, en="Haven't seen the movie? Skip this video now", hl=["Skip"], tone="alert")],
    nomad=NM("skip", at=0, times=[r(4.2), r(4.65), r(5.1)], aAt=r(5.45)), capY=1300), "flash")

# ── the question ─────────────────────────────────────────────────────────
say("a3", 6.16, lambda r, d: dict(beats=[V([STEVEFACE], 0, en="Who exactly is the Steve Rogers we see at the end of the movie?", hl=["Steve", "Rogers"])],
    nomad=NM("who", at=0, bAt=r(7.25), aAt=r(8.3))), "flash")
say("a4", 9.12, lambda r, d: dict(beats=[TXT(0, en="And what is this character called Nomad? Let's find out", ml="നോമാഡ് ആര്?", hl=["Nomad?"])],
    nomad=NM("stamp", at=0, times=[r(9.35), r(9.5), r(9.65), r(9.8), r(9.95)]), capY=1290), "smoke",
    sfx=lambda r: [FX(r(10.0), SD("boom"), 0.38)])   # the one deep hit of the video

# ── the comics ───────────────────────────────────────────────────────────
say("b1", 12.49, lambda r, d: dict(beats=[TXT(0, en="In a 1970s comics storyline, Steve loses his faith in power and the government…", hl=["1970s", "faith"])],
    nomad=NM("cover", at=0, media=COVER, aAt=r(13.45), bAt=r(15.9)), capY=1290), "flash")
say("b2", 18.29, lambda r, d: dict(beats=[TXT(0, en="…drops the name Captain America and takes a new one: Nomad", hl=["Nomad"])],
    nomad=NM("swap", at=0, aAt=r(19.55), bAt=r(20.6)), capY=1300), "flash")
say("b3", 22.48, lambda r, d: dict(beats=[TXT(0, en="Nomad means \"the man without a country\"", ml="രാജ്യം ഇല്ലാത്തവൻ", hl=["without", "country\""])],
    nomad=NM("dict", at=0, bAt=r(22.6), aAt=r(23.6)), capY=1290), "smoke")

# ── the ending ───────────────────────────────────────────────────────────
say("c1", 24.81, lambda r, d: dict(beats=[TXT(0, en="Here, after fighting as a warrior in the fighting pits, Steve is the one who knows the truth", hl=["truth"])],
    nomad=NM("pit", at=0, aAt=r(28.35)), capY=1300), "flash")
say("c2", 30.66, lambda r, d: dict(beats=[TXT(0, en="See it as a hint of a big resistance that could rise against Doom in Secret Wars", hl=["resistance", "Doom"])],
    nomad=NM("versus", at=0, media=f"{EP}/s-mask.jpg", media2=f"{EP}/s-steve.jpg", aAt=r(31.9), bAt=r(33.4)), capY=1300), "flash")
say("d1", 35.33, lambda r, d: dict(beats=[V(CHARGE, 0, en="We'll get to see Nomad again in Secret Wars…", hl=["Nomad", "Secret", "Wars…"]),
    V(STEVES, r(37.93), en="…so let's wait for it", hl=["wait"])],
    nomad=NM("wait", at=0, aAt=r(36.3))), "flash")
say("e1", 39.55, lambda r, d: dict(beats=[TXT(0, en="See you in the next video with another explanation", ml="അടുത്ത വീഡിയോയിൽ കാണാം", hl=["next", "video"])],
    nomad=NM("next", at=0, aAt=r(39.8), bAt=r(40.8)), capY=1290), "smoke")
say("h1", 42.11, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=round(d - 1.6, 2),
    en="What did the ending mean to you? Tell me in the comments", hl=["ending", "comments"]), "flash", scene="rcPlatform")

# ── fit the shots; turn every beat into its reel ────────────────────────
REELS = {}
def reel(name, segs, maxSlow, need, w=1080, h=1920):
    # one source per reel: a beat that mixes sources is split into consecutive reels by the caller
    srcs = [sg[6] for sg in segs]
    assert len(set(srcs)) == 1, f"{name}: one source per reel ({set(srcs)})"
    REELS[name] = dict(w=w, h=h, need=round(need, 3), segs=[sg[:6] for sg in segs], maxSlow=maxSlow, **SRCS[srcs[0]])

starts = [0.0 if i == 0 else OFF + s[1] for i, s in enumerate(shots)]
total = OFF + END + ENDTAIL
out = []
for i, (key, t0, scene, fn, tr, sfx) in enumerate(shots):
    s0 = starts[i]
    nxt = starts[i + 1] if i + 1 < len(starts) else total
    d = round(nxt - s0 + (TR if i + 1 < len(starts) else 0), 3)
    rel = (lambda s: (lambda t: round(OFF + N(t) - s, 2) if t is not None and t >= 0 else -1))(s0)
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
    src, start = os.path.join(ROOT, "music/doomsday/Juggernaut.mp3"), round(213.0 - total, 2)   # its last build, ending on its own close
    credit = "Music: \"Juggernaut\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/endgame/portals-gTyE3geyRmk.wav"), round(194.0 - total, 2)   # the last chord (track 190.6-193) lands on the end card, its decay under the Follow press
    credit = "Music: Alan Silvestri \"Portals\" (Avengers: Endgame, Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(3 * sr))])
story = dict(id=ID, seriesTitle="AVENGERS: DOOMSDAY", title="Avengers: Doomsday ending explained — who is Nomad?", theme="doomsday", platform=PLAT,
             transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
