#!/usr/bin/env python3
"""Build DOOMSDAY COUNTDOWN "Doomsday Keralathil release aaville?" (Kerala theatre dispute, vertical Short, 2026-12-08).

  python3 -I scripts/doomsday/edit-dd-theatre-issue.py          # once: raw take → both platform takes (clicks, room tone)
  python3 -I scripts/voice/process_voice.py dd-theatre-issue-ig recordings/dd-theatre-issue-instagram.wav --enhance --no-trim
  python3 -I scripts/voice/process_voice.py dd-theatre-issue-yt recordings/dd-theatre-issue-youtube.wav --enhance --no-trim
  python3 -I scripts/doomsday/build-dd-theatre-issue.py [instagram|youtube]

Voice: one take (Doomsday/Theatre Issue/Theatre_Issue_Final.mp3, Instagram); YouTube gets "subscribe" for "follow". No pause
cuts, no time-stretch. Cue times below are RAW take times (E() maps them through the edit). The voice says "December 18";
the screen shows DEC 17 (user, 2026-12-08: 17 is the date, keep the voice as it is).
Picture: drawn TheatreBoard (doomsdayTheatre.tsx, ddFull prop `theatre`) + the official 4K Doomsday trailer.
On-screen wording stays as hedged as the script: no percentages, no company or association names.
Music (user): instagram = Silvestri "The Avengers" (its last chord on the end card); youtube = Scott Buckley (CC BY 4.0).
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = BASE = "dd-theatre-issue"
EP = "theatre-issue"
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

YT_SRC, YT_START = "music/doomsday/sb_thesummoning.mp3", 27.0   # its build (0:30–1:45) runs under the whole video and peaks on the end card
YT_CREDIT = "Music: \"The Summoning\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
HALL = lambda cx=.55: DT(83.79, 85.92, cx)
WITCH, BOLT = DT(85.92, 86.67, 0.4), DT(95.09, 96.26, 0.55)
MASK1, MASK2, HAND = DT(98.93, 99.97, 0.52), DT(97.72, 98.43, 0.6), DT(101.56, 101.81, 0.45)
FIELD = lambda cx=.5: DT(138.22, 140.39, cx)
TEAM = [DT(160.0, 161.05, .5), DT(161.09, 161.57, .45), DT(161.62, 162.03, .45)]
DATE = "17"            # India release (user); the take says 18
TH = lambda mode, **kw: dict(mode=mode, **{k: v for k, v in kw.items() if v is not None})

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull"):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── the hook ─────────────────────────────────────────────────────────────
say("a1", 0.09, lambda r, d: dict(beats=[
    V([MASK1, MASK2, HAND, HALL()], 0, en="No Doomsday release in Kerala?", ml="കേരളത്തിൽ റിലീസ് ഇല്ലേ?", hl=["Kerala?"], tone="alert", stamp="NO KERALA RELEASE?", stampAt=r(0.8), label="AVENGERS: DOOMSDAY"),
    V([BOLT, FIELD()], r(2.42), en="What's the problem?", hl=["problem?"], stamp="WHAT'S THE PROBLEM?", stampAt=0.12, stampTone="green")], stampY=700, stampSize=96, capAt=0.25), None,
    sfx=lambda r: [FX(r(0.78), SD("boom"), 0.45)])   # the one deep hit of the video
say("a2", 3.83, lambda r, d: dict(beats=[
    V(TEAM, 0, en="To watch Avengers: Doomsday…", hl=["Avengers:", "Doomsday…"], label="AVENGERS: DOOMSDAY · OFFICIAL TRAILER", tone="steel"),
    TXT(r(4.95), en="…every Marvel fan in Kerala is waiting", hl=["Marvel", "fan", "waiting"])],
    theatre=TH("map", at=r(4.95), stampAt=r(6.15))), "flash")

# ── the new problem ──────────────────────────────────────────────────────
say("b1", 7.41, lambda r, d: dict(beats=[TXT(0, en="With the release days away, a new problem has come up in Kerala", hl=["new", "problem"], tone="alert")],
    theatre=TH("calendar", at=0.0, date=DATE, aAt=r(7.75), bAt=r(9.95), stampAt=r(10.25))), "smoke")
say("b2", 11.50, lambda r, d: dict(beats=[TXT(0, en="A dispute between distributors and theatre owners…", hl=["distributors", "theatre", "owners…"]),
    TXT(r(14.35), en="…may now affect the film's Kerala release", hl=["Kerala", "release"], tone="alert")],
    theatre=TH("versus", at=0.0, bAt=r(12.35), aAt=r(13.35), stampAt=r(15.3))), "flash")

# ── how the business works ───────────────────────────────────────────────
say("c1", 17.15, lambda r, d: dict(beats=[
    V([FIELD(.55)], 0, en="What really happened?", hl=["really"]),
    TXT(r(18.85), en="First, you need to know how the movie business works", hl=["movie", "business"])],
    theatre=TH("flow", at=r(18.85), aAt=r(19.25), bAt=r(20.75)), title=dict(text="WHAT REALLY HAPPENED?", at=0.3, size=96, y=660, until=r(18.7))), "smoke")
say("c2", 22.29, lambda r, d: dict(beats=[TXT(0, en="Say we buy a ₹300 ticket for a movie", ml="₹300-ന്റെ ഒരു ടിക്കറ്റ്", hl=["₹300", "ticket"])],
    theatre=TH("ticket", at=0.0, aAt=r(23.85))), "flash")
say("c3", 24.94, lambda r, d: dict(beats=[TXT(0, en="Not all of that money goes to the theatre owners", hl=["Not", "all"], tone="alert")],
    theatre=TH("gate", at=0.0, aAt=r(26.15), stampAt=r(26.5))), "flash")
say("c4", 27.46, lambda r, d: dict(beats=[TXT(0, en="A percentage goes to the distributors…", hl=["distributors…"]),
    TXT(r(29.4), en="…and the rest to the theatre owners. That's how the income is shared", hl=["theatre", "owners.", "shared"])],
    theatre=TH("split", at=0.0, aAt=r(27.75), bAt=r(28.45), cAt=r(29.5), stampAt=r(30.7))), "flash")

# ── the dispute ──────────────────────────────────────────────────────────
say("d1", 33.16, lambda r, d: dict(beats=[TXT(0, en="For Avengers: Doomsday, the fight is over this revenue sharing", ml="തർക്കം ഈ വരുമാന വീതത്തെ ചൊല്ലി", hl=["revenue", "sharing"], tone="alert")],
    theatre=TH("tug", at=0.0, stampAt=r(35.55))), "smoke")
say("d2", 37.62, lambda r, d: dict(beats=[TXT(0, en="According to reports, distributors want a bigger share of the film's income", hl=["reports,", "bigger", "share"])],
    theatre=TH("tug", at=0.0, chip="REPORTS", to=-1, aAt=r(39.5), stampAt=r(40.75), stampText="DISTRIBUTORS: A BIGGER SHARE")), "flash")
say("d3", 42.66, lambda r, d: dict(beats=[TXT(0, en="But the theatre owners are not ready to accept these terms", hl=["not", "ready"], tone="alert")],
    theatre=TH("tug", at=0.0, **{"from": -1}, to=0.3, aAt=r(43.5), bAt=r(44.45), stampAt=r(44.8), stampText="NOT ACCEPTED")), "flash")
say("d4", 46.11, lambda r, d: dict(beats=[TXT(0, en="They also disagree on the second week's shows and share", hl=["second", "week's", "shows", "share"])],
    theatre=TH("week2", at=0.0, aAt=r(47.45), bAt=r(48.55), stampAt=r(49.55), stampText="DIFFERENCE OF OPINION")), "smoke")

# ── the fans ─────────────────────────────────────────────────────────────
say("e1", 50.87, lambda r, d: dict(beats=[TXT(0, en="So there's worry for those who already booked…", hl=["already", "booked…"]),
    TXT(r(53.15), en="…and for those waiting to book new tickets", hl=["waiting", "to", "book"])],
    theatre=TH("phones", at=0.0, aAt=r(52.4), bAt=r(53.45))), "flash")
say("f1", 56.73, lambda r, d: dict(beats=[
    V([HALL(.5), WITCH, BOLT, MASK2], 0, en="But this doesn't mean the Kerala release will surely be stopped", hl=["doesn't", "mean"], stampTone="green")],
    theatre=TH("cancelled", at=0.05, clear=True, aAt=r(58.95))), "flash")
say("f2", 60.22, lambda r, d: dict(beats=[TXT(0, en="If the distributors and theatre owners reach an agreement, it can be solved", hl=["agreement,", "solved"])],
    theatre=TH("deal", at=0.0, aAt=r(61.5), stampAt=r(62.85))), "smoke")

# ── the question ─────────────────────────────────────────────────────────
say("g1", 64.72, lambda r, d: dict(beats=[TXT(0, en="So there's just one thing we need to know", hl=["one", "thing"]),
    TXT(r(67.67), en="Will Doomsday release in Kerala's theatres as expected?", ml="കേരളത്തിൽ റിലീസ് ആകുമോ?", hl=["release", "expected?"])],
    theatre=TH("marquee", at=0.0, date="DEC " + DATE, aAt=r(66.35), bAt=r(68.8), cAt=r(70.05)), capY=1262), "flash")
say("h1", 71.26, lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=r(73.32),
    en="For more updates — Danish of All Trades", hl=["Danish"]), "flash", scene="rcPlatform")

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
    src, start = os.path.join(ROOT, YT_SRC), YT_START
    credit = YT_CREDIT
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav"), round(115.4 - total, 2)   # the theme's last chord lands on the end card
    credit = "Music: Alan Silvestri \"The Avengers\" theme (Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="DOOMSDAY COUNTDOWN", title="Doomsday not releasing in Kerala? The distributor vs theatre owner dispute", theme="doomsday", platform=PLAT,
             series=dict(name="doomsday", day=9, tag="KERALA RELEASE"), transitionSec=TR, shots=out,
             audio=dict(bgm=f"audio/bgm-{ID}-{TAG}.wav", bgmVolume=0.42, duckDb=-13, narration=WAV, narrationOffsetSec=OFF,
                        voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.45)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(ROOT, "out/props"), exist_ok=True)
json.dump(story, open(os.path.join(ROOT, f"out/props/{ID}-{PLAT}.json"), "w"), ensure_ascii=False)
print(ID, PLAT, "shots", len(out), "total %.2f s" % total, "shortest %.2f" % min(s["durationSec"] for s in out), "|", credit)
for (key, *_), s0, sh in zip(shots, starts, out):
    print(f"  {key} {s0:7.2f} {sh['durationSec']:5.2f}")
