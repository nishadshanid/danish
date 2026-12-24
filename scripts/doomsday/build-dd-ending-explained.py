#!/usr/bin/env python3
"""Build "Avengers: Doomsday — ending, mid-credit & post-credit explained" (long YouTube video, 1920×1080, 2026-12-17).

  python3 -I scripts/doomsday/build-dd-ending-explained.py   → src/data/stories/dd-ending-explained(.timed).json + music bed

Voice: public/audio/narration-dd-ending-explained.wav = recordings/dd-ending-explained-edited.wav (clean_take: one clean read,
only the repeat "So ithu Tony Stark-inte vere oru variant aanu" cut, raw 121.09–123.78) polished with
process_voice --enhance --df --no-trim. Shots are anchored on RAW-take seconds (Whisper chunk starts in
docs/take-edit-dd-ending-explained.md; in-chunk points estimated by syllable position) and mapped through its Joins table.
Picture: drawn explainer boards (exBoard, src/story/scenes/doomsdayEnding.tsx) + official trailer clips from the library
(public/doomsday/ult, before, review-long) + real comic covers (public/doomsday/ending/comics, Wikipedia, for reference).
No film footage of the actual scenes exists here. No mascot (Doomsday series rule).
Music: Scott Buckley (CC BY 4.0) "The Summoning" (intro + tribute) → "March of Midnight" → "Emergent" (outro).
"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-ending-explained"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
FP = os.path.join(ROOT, "tools/ffmpeg/ffprobe")
WAV = f"audio/narration-{ID}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.45, 0.18, 8 / 30
SCENE = "exBoard"

# ── raw take → edited take ───────────────────────────────────────────────
md = open(os.path.join(ROOT, f"docs/take-edit-{ID}.md")).read()
JOINS = [(float(m.group(1)), float(m.group(2))) for m in re.finditer(r"^\| [\d.]+ \| [\d.]+ \| ([\d.]+) \| .*? \| [\d.]+ \| ([\d.]+) \|$", md, re.M)]
FIRST = 0.004
def O(t):
    v = t - FIRST
    for cr, ao in JOINS:
        if t >= cr - 1e-6: v = ao + (t - cr)
    return v
def S(t): return OFF + O(t)

# ── media ────────────────────────────────────────────────────────────────
def R(n):
    for d in ("ult/", "ult/before--", "before/", "review-long/"):
        if os.path.exists(os.path.join(ROOT, f"public/doomsday/{d}{n}.mp4")): return d + n
    raise SystemExit(f"missing clip {n}")
J = lambda k: k + ".jpg"
_len = {}
def clen(k):
    if k not in _len:
        f = os.path.join(ROOT, "public/doomsday", k + ".mp4")
        _len[k] = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    return _len[k]
CO = lambda n: f"doomsday/ending/comics/{n}"     # comic covers (Img paths from public/)

# ── shot table ───────────────────────────────────────────────────────────
SH = []
def add(raw, scene, props, tr="dissolve", subs=(), beats=(), stamp=None):
    SH.append(dict(raw=raw, scene=scene, props=props, tr=tr, subs=list(subs), beats=list(beats), stamp=stamp))
def film(raw, pool, subs=(), quote=None, tag=None, tr="dissolve", stamp=None):
    add(raw, SCENE, dict(mode="film", pool=[R(x) for x in pool], quote=quote, tag=tag), tr, subs, stamp=stamp)
def board(raw, mode, subs=(), beats=(), tr="dissolve", stamp=None, **p):
    add(raw, SCENE, dict(mode=mode, **p), tr, subs, beats, stamp)
def title(raw, subs=(), tr="flash", stamp=None, **p):
    add(raw, "ufTitle", p, tr, subs, stamp=stamp)

# ═══ INTRO ═══
board(0.0, "stamp", media=J(R("hall")), backK=0.8, kicker="ENDING EXPLAINED", title="AVENGERS: DOOMSDAY", stampText="MID & POST-CREDIT SCENES", beats=[3.3], stamp="Intro",
      subs=[(0.2, "Everyone who watched Doomsday has one big question…", ["Doomsday"]), (3.3, "…what happened in the mid-credit and post-credit scenes?", ["mid-credit", "post-credit"])])
board(6.83, "tip", media=J(R("golden")), kicker="THE POST-CREDIT SCENE", name="INFINITYVISION", note="Shown only on InfinityVision screens",
      subs=[(6.9, "Especially the post-credit scene shown only on InfinityVision screens…", ["InfinityVision"]), (9.6, "…what does it mean?", ["mean?"])])
board(11.22, "chapters", media=J(R("mask")), title="IN THIS VIDEO", items=["THE ENDING", "THE MID-CREDIT SCENE", "THE INFINITYVISION POST-CREDIT", "THE COMIC LINKS"], beats=[11.8, 12.5, 13.6, 15.2],
      subs=[(11.25, "Today: the ending, the mid-credit scene, the InfinityVision post-credit scene…", ["ending,"]), (15.0, "…and the comic references behind them", ["comic"])])
board(18.03, "warn", media=J(R("battleA")), beats=[18.1, 19.2, 21.4],
      subs=[(18.05, "Important: keep watching only if you've seen the movie", ["seen"]), (21.25, "This video is complete spoilers", ["complete", "spoilers"])])
# ═══ 1 · MID-CREDIT ═══
film(24.04, ["doomsday-thor-steve-lineup", "group", "doomsday-shuri-mbaku-palace"], tag=dict(text="THE MID-CREDIT SCENE", at=24.2), stamp="1. The mid-credit scene",
     subs=[(24.1, "Usually a Marvel mid-credit scene brings in a new character…", ["new", "character…"]), (26.3, "…or some other twist", ["twist"])])
film(29.89, ["doomsday-professor-x", "xmen-2000-long--xavier"],
     subs=[(29.95, "But in Doomsday's mid-credit scene…", ["mid-credit"]), (31.65, "…it's a tribute to Patrick Stewart, our Professor X", ["Patrick", "Stewart,"])])
board(34.5, "tribute", fig="thumbs/cut/hq-profx.png", kicker="MID-CREDIT SCENE", title="A TRIBUTE", words=["OUR PROFESSOR", "OUR CAPTAIN", "OUR FRIEND"], beats=[36.9, 37.9, 38.7],
      subs=[(34.6, "A truly emotional tribute", ["emotional"]), (36.8, "\"Our professor, our captain, our friend\"…", []), (39.7, "…those are the words on screen", ["words"])])
# ═══ 2 · THE ENDING ═══
title(41.89, media=J(R("wasteland")), kicker="#2", title="THE ENDING", size=200, titleY=380, sub="WELCOME TO BATTLEWORLD", subY=620, stamp="2. The ending: Battleworld",
      subs=[(41.95, "Now, what happened at the end of the film?", ["end"])])
board(44.87, "worlds", beats=[46.9, 50.2], tag="MANY UNIVERSES COLLIDE", tagAt=0.3,
      subs=[(44.9, "When many universes collide and break apart…", ["collide"]), (47.6, "…Doom builds a new world from the pieces: Battleworld", ["Battleworld"])])
board(51.58, "cover", media=J(R("wasteland")), cover=CO("Secret_Wars.jpg"), kicker="IN THE COMICS", title="SECRET WARS", year="2015", note="Battleworld first appeared here", beats=[53.4],
      subs=[(51.6, "The same idea from the 2015 Secret Wars comics…", ["2015", "Secret", "Wars"]), (54.5, "…now coming to the big screen", ["big", "screen"])])
board(56.92, "domains", top="BATTLEWORLD", labels=["DOOMSTADT", "GREENLAND", "THE DEADLANDS", "SPIDER-ISLAND"], beats=[59.4, 60.0, 60.6, 61.2, 62.9],
      subs=[(56.95, "In the comics, pieces of many universes become regions called domains…", ["domains…"]), (62.9, "…and above them all, ruling like a god: God Emperor Doom", ["God", "Emperor", "Doom"])])
film(66.51, ["doomsday-doom-throne", "doomsday-doom-mask-lightning", "doomsday-doom-cape-back"], tag=dict(text="RETURNS IN SECRET WARS", at=67.5),
     subs=[(66.55, "The ending shows God Emperor Doom returning in Avengers: Secret Wars", ["Secret", "Wars"])])
# ═══ 3 · NOMAD ═══
film(71.25, ["doomsday-steve-face", "steve", "doomsday-steve-teaser-face"], stamp="3. Steve Rogers: Nomad",
     subs=[(71.3, "In this new world, most people's memories are wiped…", ["memories"]), (73.6, "…but one character stands out: Steve Rogers, now Nomad", ["Nomad"])])
board(78.34, "cover", media=J(R("steve")), cover=CO("CaptainAmericaV1-180.jpg"), kicker="IN THE COMICS", title="NOMAD", year="CAPTAIN AMERICA #180 · 1974", note="Steve loses faith in power and the government", beats=[80.6], side="right",
      subs=[(78.4, "In a 1970s comics storyline, Steve loses faith in power and the government…", ["1970s"])])
board(84.4, "nomad", media=J(R("steve")), beats=[85.9, 86.9, 89.25],
      subs=[(84.5, "…drops the Captain America label and takes a new name: Nomad", ["Nomad"]), (89.2, "Nomad means \"the man without a country\"", ["without", "country\""])])
board(91.94, "arena", beats=[94.0, 99],
      subs=[(91.95, "After fighting as a warrior in the fighting pits, Steve is the one who knows the truth", ["truth"])])
film(97.88, ["doomsday-steve-lifts-mjolnir", "thorsteve", "encore-cap-leads-charge"], tag=dict(text="THE START OF A RESISTANCE?", at=98.5),
     subs=[(97.9, "A hint of a big resistance that could rise against Doom in Secret Wars", ["resistance"])])
# ═══ 4 · TONY STARK VARIANT ═══
title(102.31, media=J(R("iron-man--suit")), kicker="ANOTHER BIG TWIST", title="A TONY STARK VARIANT", size=150, titleY=400, sub="ARRIVES IN THIS WORLD", subY=600, stamp="4. The Tony Stark variant",
      subs=[(102.35, "Another big twist at the end: a Tony Stark variant arrives in this world", ["Tony", "Stark"])])
board(106.88, "pod", beats=[107.7, 110.4, 111.6],
      subs=[(106.9, "At the start of the film, we saw a pod escape an incursion", ["pod"]), (110.35, "At the end, that pays off: a Tony Stark variant appears", ["Tony", "Stark", "variant"])])
film(113.99, ["iron-man--flight", "sc-iron-man", "iron-man--suit"], tag=dict(text="STARK CELESTIAL", at=115.2),
     subs=[(114.0, "We also see the name \"Stark Celestial\", from the Iron Man comics", ["Stark", "Celestial\","]), (118.25, "So this isn't the Tony Stark from the main timeline", ["isn't"])])
board(123.94, "sameface", left=J(R("avengers-tony-face")), right=J(R("mask")), beats=[124.6, 127.8],
      subs=[(124.0, "Doctor Doom and a Tony Stark with the same face, facing off…", ["same", "face,"]), (127.0, "…another really interesting point for Secret Wars", ["Secret", "Wars"])])
# ═══ 5 · POST-CREDIT ═══
board(129.76, "tip", media=J(R("lightning")), kicker="THE POST-CREDIT SCENE", name="INFINITYVISION", note="Shown only on InfinityVision screens", stamp="5. The InfinityVision post-credit scene",
      subs=[(129.8, "Now the post-credit scene shown only on InfinityVision screens", ["InfinityVision"])])
board(133.0, "stampede", badge="INFINITYVISION POST-CREDIT", beats=[135.3, 140.8, 141.6],
      subs=[(133.05, "It starts on a close-up of a dinosaur's eye…", ["eye…"]), (135.2, "…the camera pulls back: Red Hulks riding red dinosaurs", ["Red", "Hulks"]), (140.8, "Not one, but a whole group of Red Hulks", ["group"])])
# ═══ 6 · COMIC LINKS ═══
CARDS = [dict(name="GREENLAND", line="A Hulk domain on Battleworld"), dict(media=CO("Ka-Zar_by_Jack_Kirby.jpg"), name="SAVAGE LAND", line="Home of dinosaurs"),
         dict(media=CO("Devildino.jpg"), name="DEVIL DINOSAUR", line="Jack Kirby's red dinosaur", q=True)]
board(143.47, "comics3", media=J(R("wasteland")), title="3 COMIC LINKS", cards=CARDS, beats=[144.6, 145.2, 145.8], hot=0, stamp="6. The comic links",
      subs=[(143.5, "Fans are mainly discussing three comic connections", ["three"]), (146.85, "One: Greenland", ["Greenland"])])
film(148.34, ["bnw-red-hulk-roar", "bnw-red-hulk-fire", "hulk--hulk"], tag=dict(text="GREENLAND: A HULK DOMAIN", at=148.6),
     subs=[(148.4, "On Secret Wars' Battleworld, Greenland is a dangerous region full of Hulks and gamma creatures", ["Hulks"])])
board(154.28, "cover", media=J(R("wasteland")), cover=CO("Ka-Zar_by_Jack_Kirby.jpg"), kicker="LINK #2", title="SAVAGE LAND", year="MARVEL COMICS", note="Dinosaurs and prehistoric creatures still live here", beats=[156.2],
      subs=[(154.3, "Two: the Savage Land", ["Savage", "Land"]), (156.2, "A famous Marvel place where dinosaurs and prehistoric creatures still live", ["dinosaurs"])])
board(163.72, "cover", media=J(R("lightning")), cover=CO("Devildino.jpg"), kicker="LINK #3", title="DEVIL DINOSAUR", year="1978 · JACK KIRBY", note="Is this red dinosaur connected? We'll have to wait and see", beats=[168.3], side="right",
      subs=[(163.75, "Three: Devil Dinosaur", ["Devil", "Dinosaur"]), (165.4, "Is it linked to Jack Kirby's red Devil Dinosaur? We'll have to wait and see", ["Jack", "Kirby's"])])
board(172.61, "domains", top="BATTLEWORLD", labels=["GREENLAND", "SAVAGE LAND", "DOOMSTADT", "…AND MANY MORE"], beats=[173.4, 174.2, 175.0, 177.0, None],
      subs=[(172.65, "A glimpse of how different and varied Battleworld's lands will be", ["different", "varied"])])
# ═══ 7 · WHAT IT MEANS ═══
board(180.94, "bridge", media=J(R("hall")), left=J(R("hall")), title="THE STORY DOESN'T END HERE", bigTag="A WAR ON BATTLEWORLD", beats=[186.6, 188.0, None], stamp="7. What it all means",
      subs=[(180.95, "In short, the story doesn't end when Doomsday ends…", ["doesn't", "end"]), (184.9, "…it opens the road to a huge war on Battleworld: Avengers: Secret Wars", ["Secret", "Wars"])])
board(190.37, "pieces", media=J(R("golden")), chips=["GOD EMPEROR DOOM", "NOMAD", "TONY STARK VARIANT", "RED HULKS", "DINOSAURS"], beats=[190.5, 191.45, 192.2, 193.5, 194.5],
      subs=[(190.4, "God Emperor Doom, Nomad, the Tony Stark variant, Red Hulks and dinosaurs…", []), (196.25, "…Doomsday is a big introduction to the film where it all comes together", ["introduction"])])
# ═══ OUTRO ═══
board(201.06, "poll", media=J(R("golden")), stamp="Your turn",
      questions=[dict(q="Did your theatre show the post-credit scene?", opts=["YES", "NO"]), dict(q="Did you watch it on an InfinityVision screen?", opts=["YES", "NO"]),
                 dict(q="Which Battleworld comic story do you want to see most?", opts=["GREENLAND", "SAVAGE LAND", "DEVIL DINOSAUR", "OTHER"])], beats=[201.1, 203.7, 206.4],
      subs=[(201.1, "Did your theatre show this post-credit scene?", ["post-credit"]), (203.7, "Did you watch it on an InfinityVision screen?", ["InfinityVision"]),
            (206.4, "Which Battleworld comic story do you most want to see?", ["Battleworld"]), (209.9, "Tell me in the comments below", ["comments"])])
board(211.08, "stamp", media=J(R("hall")), kicker="SEE YOU IN SECRET WARS", title="DANISH OF ALL TRADES", size=130, stampText="THANK YOU", beats=[217.45],
      subs=[(211.1, "If you liked the video, like, share and subscribe", ["subscribe"]), (214.75, "See you in the next video…", ["next"]), (216.6, "…until then, thank you from Danish of All Trades", ["Danish", "of", "All", "Trades"])])
END_CARD = 12.0
END_PROPS = dict(mode="end", media=J(R("hall")), title="WHICH STORY NEXT?", line="COMMENT: GREENLAND · SAVAGE LAND · DEVIL DINOSAUR", nextK="WATCH NEXT", next1="SPOILER-FREE", next2="REVIEW", noStars=True, stamp="End")

# ── assemble (same as build-dd-review-long.py) ───────────────────────────
for k, s in enumerate(SH):
    s["t"] = 0.0 if k == 0 else S(s["raw"]) - PRE
total_voice = OFF + END + 0.6
shots = []
for k, s in enumerate(SH):
    t0 = s["t"]; t1 = SH[k + 1]["t"] if k + 1 < len(SH) else total_voice
    d = round(t1 - t0 + TR, 3)
    rel = lambda raw, t0=t0: round(S(raw) - t0, 2)
    p = dict(s["props"])
    if s["beats"]: p["beatTimes"] = [(rel(b) if b is not None and b < 900 and b != 99 else 99) for b in s["beats"]]
    if "tagAt" in p: p["tagAt"] = p["tagAt"]
    if p.get("quote"): p["quote"] = dict(p["quote"], at=rel(p["quote"]["at"]), **({"until": rel(p["quote"]["until"])} if "until" in p["quote"] else {}))
    if p.get("tag") and isinstance(p["tag"], dict): p["tag"] = dict(p["tag"], at=rel(p["tag"]["at"]))
    sb = [(rel(a), en, list(hl)) for a, en, hl in s["subs"]]
    sub_list = [dict(at=max(0.15, a), until=(sb[i + 1][0] - 0.15 if i + 1 < len(sb) else round(d - TR - 0.1, 2)), en=en, hl=hl) for i, (a, en, hl) in enumerate(sb)]
    if s["scene"] == "ufTitle":
        p["en"], p["hl"], p["capAt"] = (sub_list[0]["en"], sub_list[0]["hl"], sub_list[0]["at"]) if sub_list else ("", [], 1.0)
        if len(sub_list) > 1: print(f"  note: ufTitle at raw {s['raw']} has {len(sub_list)} subs; only the first is shown")
    else:
        p["subs"] = sub_list
    if p.get("mode") == "film":
        pool, beats, at, i = p.pop("pool"), [], 0.0, 0
        while at < d - 0.05:
            m = pool[i % len(pool)]; L = clen(m) - 0.1
            beats.append(dict(media=m, at=round(at, 3)))
            at += min(L, max(1.2, (d + 0.3) / max(1, len(pool)))) if len(pool) > 1 else L
            i += 1
            if len(pool) == 1 and at < d - 0.05:
                raise SystemExit(f"film at raw {s['raw']}: {m} ({L + 0.1:.2f}s) shorter than the shot ({d:.2f}s): add clips")
        p["beats"] = beats
        p = {k2: v for k2, v in p.items() if v is not None}
    if s["stamp"]: p["stamp"] = s["stamp"]
    shots.append(dict(scene=s["scene"], durationSec=d, props=p, narration="", transition=s["tr"]))
shots.append(dict(scene=SCENE, durationSec=round(END_CARD, 3), props=END_PROPS, narration="", transition="dissolve"))
total = sum(s["durationSec"] for s in shots) - TR * (len(shots) - 1)

# media check
miss = []
def chk(v):
    if isinstance(v, str) and re.search(r"\.(jpg|png)$", v):
        for c in (f"public/doomsday/{v}", f"public/{v}"):
            if os.path.exists(os.path.join(ROOT, c)): return
        miss.append(v)
    elif isinstance(v, dict): [chk(x) for x in v.values()]
    elif isinstance(v, list): [chk(x) for x in v]
for s in shots: chk(s["props"])
if miss: raise SystemExit(f"missing media: {sorted(set(miss))}")

# ── music bed ────────────────────────────────────────────────────────────
MU = os.path.join(ROOT, "music/doomsday/")
def track(name, off, L):
    raw = subprocess.run([FF, "-v", "error", "-ss", str(off), "-t", f"{L:.3f}", "-i", MU + name, "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
bg = np.zeros((int((total + 1) * sr), 2), np.float32)
def place(name, off, t0, t1, fin=2.0, fout=3.0):
    a = track(name, off, t1 - t0)
    fi, fo = int(fin * sr), int(fout * sr)
    a[:fi] *= np.linspace(0, 1, min(fi, len(a)), dtype=np.float32)[:, None]
    a[-fo:] *= np.linspace(1, 0, min(fo, len(a)), dtype=np.float32)[:, None]
    i0 = int(t0 * sr); m = min(len(a), len(bg) - i0); bg[i0:i0 + m] += a[:m]
    if len(a) < int((t1 - t0) * sr) - sr: print(f"  note: {name} shorter than needed")
x1 = S(41.89) - 1.0                       # March of Midnight under "THE ENDING" card
x2 = S(201.06) - 1.5                      # Emergent for the outro
place("sb_thesummoning.mp3", 0, 0, x1 + 3, fin=0.6)
place("sb_marchofmidnight.mp3", 0, x1, x2 + 3, fin=2.5)
place("sb_emergent.mp3", 20, x2, total + 0.5, fin=2.5, fout=4.0)
def dip(r0, r1, k=0.5, ramp=1.5):
    g = np.ones(len(bg), np.float32); a0, a1 = int(S(r0) * sr), int(S(r1) * sr); rr = int(ramp * sr)
    g[a0:a1] = k; g[a0 - rr:a0] = np.linspace(1, k, rr); g[a1:a1 + rr] = np.linspace(k, 1, rr)
    bg[:] *= g[:, None]
dip(29.8, 41.6, 0.45)                     # Professor X tribute
e = int(total * sr); bg[e:] = 0
BGM = f"audio/bgm-{ID}.wav"; sf.write(os.path.join(ROOT, "public", BGM), bg, sr)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))]).astype(np.float32)
story = dict(id=ID, title="Avengers: Doomsday — ending & credit scenes explained", theme="doomsday", format="landscape", platform="youtube", transitionSec=round(TR, 4), shots=shots,
             audio=dict(bgm=BGM, bgmVolume=0.34, duckDb=-13, narration=WAV, narrationOffsetSec=OFF, voiceEnv=envelope(pad, sr, total), sfx=dict(volume=0.42)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
print(f"shots {len(shots)}  total {total:.2f} s  shortest {min(s['durationSec'] for s in shots):.2f}  voice ends {OFF + END:.2f}")
t = 0.0
for s in shots:
    if s["props"].get("stamp"): print(f"  {int(t // 60)}:{int(t % 60):02d} {s['props']['stamp']}")
    t += s["durationSec"] - TR
