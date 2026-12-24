#!/usr/bin/env python3
"""Avengers: Doomsday spoiler-free review Short (dd-review-short, 1080×1920, 2026-12-17).

  python3 -I scripts/doomsday/edit-dd-review-short.py            # once: take -> both platform takes
  python3 -I scripts/voice/process_voice.py dd-review-short-ig recordings/dd-review-short-instagram.wav --enhance --df --no-trim
  python3 -I scripts/voice/process_voice.py dd-review-short-yt recordings/dd-review-short-youtube.wav --enhance --df --no-trim
  python3 -I scripts/doomsday/build-dd-review-short.py [instagram|youtube]

Voice: the user's one take (no CTA line). YouTube adds their own earlier "Athuvare subscribe cheythu vecholu, Danish of
All Trades" after the last line. No pause cuts, no time-stretch. Cue times are RAW take times (raw == edited here).
Line starts were checked with Whisper (Malayalam) on every doubtful break; see docs/sources-dd-review-short.md.
Picture: only the official 4K final trailer (spoiler-free) + ReviewBoard (src/story/scenes/doomsdayReviewShort.tsx,
ddFull prop `review`).
Music (user): instagram = Silvestri "The Avengers" (last chord on the end card); youtube = Scott Buckley "Balefire" from 2:55 (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-review-short"
EP = "review-short"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EDITS = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{ID}.json")))
OFF, PRE, TR = 0.35, 0.22, 0.4
ENDTAIL = 1.4 if YT else 2.8
N = lambda t: t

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

HALL = DT(83.79, 85.92, .55)
BOLT = DT(95.09, 96.26, .55)
MASK = DT(98.93, 99.97, .52)
FIELD = DT(138.22, 140.39, .5)
DOOMFIELD = DT(136.76, 138.22, .5)
CHARGE = DT(155.6, 157.7, .5)
SHIELD = DT(158.1, 161.07, .30, .60)
GROUP, THOR = DT(123.1, 124.71, .45), DT(124.71, 126.21, .5)
TEAM = [DT(160.0, 161.05, .5), DT(161.09, 161.57, .45), DT(161.62, 162.03, .45)]
TITLE = [DT(178.05, 179.43, .55), DT(180.68, 182.18, .5)]   # Thor in the tower, then the golden light over the city

# stills for the drawn screens (1920 wide, from the same 4K trailer)
STILLS = {"s-team": 156.6, "s-doom": 84.9}
os.makedirs(os.path.join(ROOT, f"public/doomsday/{EP}"), exist_ok=True)
for k, ts in STILLS.items():
    p = os.path.join(ROOT, f"public/doomsday/{EP}/{k}.jpg")
    if not os.path.exists(p):
        subprocess.run([FF, "-v", "error", "-y", "-ss", str(ts), "-i", os.path.join(ROOT, DTF), "-frames:v", "1", "-vf", "scale=1920:-2", "-q:v", "3", p], check=True)

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── hook ─────────────────────────────────────────────────────────────────
say("a1", 0.13, lambda r, d: dict(beats=[
    V([HALL, MASK], 0, en="Avengers: Doomsday — a spoiler-free review", ml="സ്പോയിലർ ഇല്ലാത്ത റിവ്യൂ", hl=["spoiler-free"], stamp="SPOILER-FREE", stampAt=r(1.15), stampTone="green")],
    review=RV("spoiler", at=0, aAt=r(0.95)), stampY=900, stampSize=110, capAt=0.15), None)
say("a2", 2.37, lambda r, d: dict(beats=[
    V([BOLT, FIELD, CHARGE], 0, en="Avengers: Doomsday is a hell of an experience", hl=["hell", "experience"])],
    title=dict(text="A HELL OF AN EXPERIENCE", at=r(3.95), size=92, y=780)), "flash",
    sfx=lambda r: [FX(r(3.93), SD("boom"), 0.4)])   # the one deep hit of the video

# ── the reviews ──────────────────────────────────────────────────────────
say("b1", 5.69, lambda r, d: dict(beats=[TXT(0, en="You've probably heard a lot of reviews already", hl=["lot", "reviews"])],
    review=RV("reviews", at=0, times=[r(5.85), r(6.3), r(6.75), r(7.2), r(7.65)]), capY=1300), "smoke")
say("b2", 8.18, lambda r, d: dict(beats=[TXT(0, en="Put all the negative things you heard aside for now", ml="നെഗറ്റീവുകൾ തൽക്കാലം മാറ്റിവെക്കൂ", hl=["negative", "aside"])],
    review=RV("sweep", at=0, aAt=r(9.75), bAt=r(10.75)), capY=1290), "flash")
say("b3", 11.40, lambda r, d: dict(beats=[TXT(0, en="Don't pre-judge it. Just go and watch the movie", hl=["pre-judge", "watch"])],
    review=RV("ticket", at=0, aAt=r(11.55)), capY=1300), "flash")
say("b4", 13.88, lambda r, d: dict(beats=[V([SHIELD], 0, en="Trust me, you will love it", hl=["love"])],
    review=RV("meter", at=0, aAt=r(14.15))), "flash")

# ── expectations ─────────────────────────────────────────────────────────
say("c1", 15.92, lambda r, d: dict(beats=[TXT(0, en="Don't go in expecting lots of cameos…", hl=["cameos…"]),
    TXT(r(18.2), en="…or a big surprise in every scene", hl=["surprise", "every", "scene"])],
    review=RV("expect", at=0, times=[r(16.35), r(18.25)], strikes=[r(17.75), r(20.25)], aAt=r(20.95)), capY=1300), "smoke")

# ── Secret Wars ──────────────────────────────────────────────────────────
say("d1", 22.16, lambda r, d: dict(beats=[TXT(0, en="Instead, see it as an introduction to Avengers: Secret Wars", hl=["introduction", "Secret", "Wars"])],
    review=RV("steps", at=0, bAt=r(24.0), aAt=r(25.3)), capY=1300), "flash")
say("d2", 26.66, lambda r, d: dict(beats=[TXT(0, en="…and as a step towards that big cinematic event", ml="ആ വലിയ ഇവന്റിലേക്കുള്ള ഒരു സ്റ്റെപ്പ്", hl=["step", "big", "event"])],
    review=RV("steps", at=0, aAt=-1, bAt=-1, cAt=r(27.55)), capY=1290), "flash")
say("d3", 31.19, lambda r, d: dict(beats=[V([DOOMFIELD, FIELD], 0, en="Watch it that way, and you'll enjoy it a lot more", hl=["enjoy", "more"])],
    review=RV("lens", at=0, aAt=r(31.6))), "smoke")

# ── where to watch ───────────────────────────────────────────────────────
say("e1", 34.74, lambda r, d: dict(beats=[TXT(0, en="One more thing: if you can, watch it in Infinity Vision", ml="ഇൻഫിനിറ്റി വിഷനിൽ തന്നെ കാണൂ", hl=["Infinity", "Vision"])],
    review=RV("infinity", at=0, media=f"{EP}/s-team.jpg", aAt=r(36.3)), capY=1290), "flash")
say("e2", 38.30, lambda r, d: dict(beats=[TXT(0, en="There are reports that some normal screens are missing the post-credit scene", hl=["post-credit", "missing"], tone="alert")],
    review=RV("postcredit", at=0, aAt=r(39.75), bAt=r(40.75), cAt=r(41.55)), capY=1290), "flash")
say("e3", 42.57, lambda r, d: dict(beats=[TXT(0, en="So keep this in mind when you choose your theatre", hl=["choose", "theatre"])],
    review=RV("choose", at=0, aAt=r(43.55), bAt=r(44.55)), capY=1300), "smoke")

# ── the detailed review ──────────────────────────────────────────────────
say("f1", 45.81, lambda r, d: dict(beats=[TXT(0, en="Our detailed review is already up on our YouTube channel", hl=["detailed", "review", "YouTube"]),
    TXT(r(50.29), en="Want to know more? Go watch it", hl=["more?", "watch"])],
    review=RV("ytcard", at=0, media=f"{EP}/s-doom.jpg", aAt=r(48.6), chip="ALREADY UPLOADED", tapAt=r(51.7)), capY=1320), "flash")

# ── close ────────────────────────────────────────────────────────────────
say("g1", 52.53, lambda r, d: dict(beats=[
    V([GROUP, THOR] + TEAM, 0, en="No spoilers, no big expectations — just watch Avengers: Doomsday", hl=["No", "spoilers,", "expectations"])],
    review=RV("finale", at=0, times=[r(53.75), r(55.4), r(57.05)])), "flash")
say("g2", 57.93, lambda r, d: dict(beats=[
    V(TITLE, 0, en="Enjoy the experience — you will love the movie", hl=["Enjoy", "love"], stamp="YOU WILL LOVE IT", stampAt=r(59.3), stampTone="green")],
    stampY=1060, stampSize=100), "flash")
if YT:
    s0 = EDITS["youtubeSub"][0]
    shots.append(("h1", s0 - PRE, "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=round(d - 1.5, 2),
                  en="Watched it? Rate it out of 10 in the comments", hl=["Rate", "10"]), "flash", None))
else:
    shot("h1", EDITS["lastWord"] + 0.25, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=round(d - 1.4, 2),
         en="Watched it? Rate it out of 10 in the comments", hl=["Rate", "10"]), "flash", scene="rcPlatform")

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
    src, start = os.path.join(ROOT, "music/doomsday/Balefire.mp3"), 175.0   # "high from the start" section (as dd-incursion / dd-bnd)
    credit = "Music: \"Balefire\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav"), round(115.4 - total, 2)   # the theme's last chord lands on the end
    credit = "Music: Alan Silvestri \"The Avengers\" theme (Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(3 * sr))])
story = dict(id=ID, seriesTitle="AVENGERS: DOOMSDAY", title="Avengers: Doomsday — spoiler-free review", theme="doomsday", platform=PLAT,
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
