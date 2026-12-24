#!/usr/bin/env python3
"""Promo Short for the long video "Avengers: Doomsday — The Ultimate Guide" (dd-ultimate-promo, 1080×1920, 2026-12-15).

  python3 -I scripts/doomsday/edit-dd-ultimate-promo.py            # once: take -> both platform takes
  python3 -I scripts/voice/process_voice.py dd-ultimate-promo-ig recordings/dd-ultimate-promo-instagram.wav --enhance --no-trim
  python3 -I scripts/voice/process_voice.py dd-ultimate-promo-yt recordings/dd-ultimate-promo-youtube.wav --enhance --no-trim
  python3 -I scripts/doomsday/build-dd-ultimate-promo.py [instagram|youtube]

Voice: the user's one take (Instagram wording). YouTube drops "link bio-yil ... DM" and ends with their own earlier
"Athuvare subscribe cheythu vecholu, Danish of All Trades". No pause cuts, no time-stretch. Cue times are RAW take times.
Picture: the official 4K Doomsday trailer full-bleed (open + close) and the PromoBoard (doomsdayPromo.tsx, ddFull prop
`promo`): viewer cards, a player with real excerpts of the long video (public/doomsday/ultimate-promo/x-*.mp4) and its
chapters, the YouTube card, (IG) the profile + comment "Marvel" → DM.
Music (user): instagram = Silvestri "The Avengers" (last chord on the end); youtube = Scott Buckley "Uprising" (CC BY 4.0), its climax.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-ultimate-promo"
EP = "ultimate-promo"
PLAT = sys.argv[1] if len(sys.argv) > 1 else "instagram"
YT = PLAT == "youtube"
TAG = "yt" if YT else "ig"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
EDITS = json.load(open(os.path.join(ROOT, f"scripts/doomsday/edits-{ID}.json")))
EMAP = EDITS[PLAT]
OFF, PRE, TR = 0.35, 0.22, 0.4
ENDTAIL = 1.4


def E(t):
    r0, e0 = EMAP[0]
    for r, e in EMAP:
        if t >= r - 1e-6: r0, e0 = r, e
    return e0 + (t - r0)
N = E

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

HALL = DT(83.79, 85.92, .5)
MASK = DT(98.93, 99.97, .52)
LINEUP = DT(160.0, 161.05, .5)
FIELD = DT(138.22, 140.39, .5)
BOLT = DT(95.09, 96.26, .55)
X = lambda n: f"{EP}/x-{n}"
CL = lambda r, *items: [dict(media=X(n), at=r(t) if i else 0.0, ts=ts) for i, (n, t, ts) in enumerate(items)]
P = lambda mode, **kw: dict(mode=mode, **{k: v for k, v in kw.items() if v is not None})

shots = []
def shot(key, t0, fn, transition=None, sfx=None, scene="ddFull", rawrel=True):
    shots.append((key, t0, scene, fn, transition, sfx))
def say(key, raw, *a, **kw):
    shot(key, N(raw) - PRE, *a, **kw)

# ── hook ─────────────────────────────────────────────────────────────────
say("a1", 0.19, lambda r, d: dict(beats=[
    V([HALL, MASK], 0, en="Avengers: Doomsday is almost here", ml="ഡൂംസ്ഡേ റിലീസിന് എത്തി", hl=["Doomsday"], stamp="DOOMSDAY IS HERE", stampAt=r(0.55), stampTone="green")],
    stampY=1000, stampSize=104, capAt=0.2), None,
    sfx=lambda r: [FX(r(0.55), SD("slam"), 0.35)])
say("a2", 1.66, lambda r, d: dict(beats=[
    TXT(0, en="Never watched Marvel or X-Men?", hl=["Never", "watched"]),
    TXT(r(4.65), en="Watched it all? This video is ready for you", hl=["all?", "ready"])],
    promo=P("viewers", at=0, aAt=r(2.0), bAt=r(3.4), cAt=r(4.7), dAt=r(6.17)), capY=1290), "flash",
    sfx=lambda r: [FX(r(2.0), SD("tick-a"), 0.35), FX(r(3.4), SD("tick-b"), 0.35), FX(r(4.7), SD("tick-c"), 0.35), FX(r(6.17), SD("whoosh-a"), 0.4)])

# ── what's inside ────────────────────────────────────────────────────────
say("b1", 7.50, lambda r, d: dict(beats=[
    TXT(0, en="New to it all? We made a quick recap", ml="പുതിയവർക്ക് ഒരു ക്വിക്ക് റീക്യാപ്പ്", hl=["quick", "recap"], stamp="QUICK RECAP", stampAt=r(10.05), stampTone="green")],
    promo=P("player", at=0, clips=CL(r, ("xm2", 7.5, 240), ("av1", 8.1, 470), ("ts1", 8.7, 520), ("inf", 9.3, 870), ("th", 9.9, 960))),
    stampY=820, stampSize=110, capY=1290), "smoke",
    sfx=lambda r: [FX(r(10.05), SD("hit-a"), 0.3)])
say("b2", 11.49, lambda r, d: dict(beats=[
    TXT(0, en="Everything explained simply, in a short time", hl=["simply,", "short"])],
    promo=P("player", at=0, clips=CL(r, ("e3", 11.49, 75), ("mu", 12.2, 170), ("st", 12.9, 770), ("rd", 13.6, 2010))), capY=1290), "flash",
    sfx=lambda r: [FX(r(12.2), SD("whoosh-b"), 0.25), FX(r(13.6), SD("whoosh-c"), 0.25)])

# ── for those who've seen it all ─────────────────────────────────────────
say("c1", 14.58, lambda r, d: dict(beats=[
    TXT(0, en="Seen it all already? Here's how it helps you", hl=["Seen", "all", "helps"])],
    promo=P("player", at=0, dim=True, clips=CL(r, ("dc", 14.58, 2420))),
    title=dict(text="SEEN IT ALL?", at=r(15.1), size=150, y=600), capY=1290), "flash",
    sfx=lambda r: [FX(r(15.1), SD("sting-a"), 0.3)])
say("c2", 17.31, lambda r, d: dict(beats=[
    TXT(0, en="Every part of the video has a timestamp", hl=["Every", "part", "timestamp"]),
    TXT(r(20.23), en="So you can watch it your own way", hl=["your", "own", "way"])],
    promo=P("player", at=0, ticksAt=r(17.7), listAt=r(19.4), clips=CL(r, ("p4", 17.31, 2158), ("dp", 19.4, 1700), ("lk", 21.4, 1264))), capY=1300), "smoke",
    sfx=lambda r: [FX(r(17.7), SD("riser-short"), 0.3), FX(r(19.4), SD("click"), 0.4)])

# ── pick your part ───────────────────────────────────────────────────────
say("d1", 23.27, lambda r, d: dict(beats=[
    TXT(0, en="Seen Marvel but not X-Men? Watch just that part", hl=["not", "X-Men?"])],
    promo=P("player", at=0, hl=dict(i=2, at=r(23.9), label="X-MEN ONLY?"), clips=CL(r, ("xm1", 23.27, 200), ("xm3", 24.9, 300))), capY=1300), "flash",
    sfx=lambda r: [FX(r(23.9), SD("lock"), 0.4)])
say("d2", 26.28, lambda r, d: dict(beats=[
    TXT(0, en="Nothing after Endgame? Jump right to it", hl=["after", "Endgame?"])],
    promo=P("player", at=0, hl=dict(i=9, at=r(27.2), label="AFTER ENDGAME?"), clips=CL(r, ("bp", 26.28, 1580), ("lk", 27.2, 1270), ("lk2", 28.6, 1300))), capY=1300), "flash",
    sfx=lambda r: [FX(r(27.2), SD("lock"), 0.4)])
say("d3", 30.06, lambda r, d: dict(beats=[
    TXT(0, en="Seen everything? There's a quick Doomsday recap too", hl=["quick", "Doomsday", "recap"])],
    promo=P("player", at=0, hl=dict(i=21, at=r(33.3), label="JUST DOOMSDAY?"), clips=CL(r, ("dp", 30.06, 1700), ("p4", 33.3, 2158), ("de", 34.6, 2300), ("dm", 35.8, 2350))), capY=1300), "flash",
    sfx=lambda r: [FX(r(33.3), SD("lock"), 0.4)])
say("e1", 37.31, lambda r, d: dict(beats=[
    TXT(0, en="Watch it the way you like", ml="നിങ്ങൾക്ക് ഇഷ്ടമുള്ള രീതിയിൽ", hl=["you", "like"], stamp="YOUR WAY", stampAt=r(39.0), stampTone="green")],
    promo=P("player", at=0, paths=dict(at=r(37.6)), clips=CL(r, ("rd", 37.31, 2010))), stampY=640, stampSize=120, capY=1300), "smoke",
    sfx=lambda r: [FX(r(37.6), SD("tick-a"), 0.3), FX(r(38.05), SD("tick-b"), 0.3), FX(r(38.5), SD("tick-c"), 0.3), FX(r(39.0), SD("hit-b"), 0.3)])

# ── where to watch ───────────────────────────────────────────────────────
say("f1", 39.94, lambda r, d: dict(beats=[
    TXT(0, en="The full video is on our YouTube channel", hl=["YouTube"])],
    promo=P("ytcard", at=0, tapAt=r(41.1)), capY=1300), "flash",
    sfx=lambda r: [FX(r(41.1), SD("click"), 0.45)])
if not YT:
    say("g1", 41.80, lambda r, d: dict(beats=[
        TXT(0, en="The channel link is in our bio", hl=["link", "bio"])],
        promo=P("igProfile", at=0, aAt=r(42.6)), capY=1300), "flash",
        sfx=lambda r: [FX(r(42.6), SD("whoosh-d"), 0.3)])
    say("g2", 43.62, lambda r, d: dict(beats=[
        TXT(0, en="Want the link? Follow and comment “Marvel”", hl=["Follow", "“Marvel”"]),
        TXT(r(47.4), en="I'll send it to your DMs", hl=["DMs"])],
        promo=P("commentDM", at=0, aAt=r(45.4), bAt=r(46.4), cAt=r(47.6)), capY=1300), "flash",
        sfx=lambda r: [FX(r(46.4), SD("click"), 0.45), FX(r(47.6), SD("spark"), 0.35)])

# ── close ────────────────────────────────────────────────────────────────
say("h1", 49.53, lambda r, d: dict(beats=[
    V([LINEUP, BOLT, FIELD, MASK], 0, en="So why wait? Watch it and get ready for Doomsday", hl=["get", "ready", "Doomsday"], stamp="GET READY", stampAt=r(52.15), stampTone="green")],
    promo=P("logo", aAt=r(51.0), clear=True), stampY=1060, stampSize=104), "flash",
    sfx=lambda r: [FX(r(51.0), SD("swell"), 0.3)])
if YT:
    s0 = EDITS["youtubeSub"][0]
    shots.append(("h2", s0 - PRE, "rcPlatform", lambda r, d: dict(chrome=False, end=True, platform=PLAT, pressAt=round(d - 1.6, 2),
                  en="Subscribe — Danish of All Trades", hl=["Subscribe"]), "flash", None))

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
    src, start = os.path.join(ROOT, "music/doomsday/Uprising.mp3"), round(197.5 - total, 2)   # its climax runs out on the end card
    credit = "Music: \"Uprising\" by Scott Buckley – www.scottbuckley.com.au (CC BY 4.0)"
else:
    src, start = os.path.join(ROOT, "music/doomsday/avengers/avengers-theme-XNCQZ0wxphY.wav"), round(115.4 - total, 2)   # the theme's last chord lands on the end
    credit = "Music: Alan Silvestri \"The Avengers\" theme (Marvel Music)"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", f"atrim={start}:{start + total + 1},asetpts=PTS-STARTPTS,{LN},{fade}", "-ar", "48000", "-ac", "2", bgm], check=True)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))])
story = dict(id=ID, seriesTitle="AVENGERS: DOOMSDAY", title="Avengers: Doomsday — The Ultimate Guide (promo)", theme="doomsday", platform=PLAT,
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
