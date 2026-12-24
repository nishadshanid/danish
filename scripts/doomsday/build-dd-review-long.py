#!/usr/bin/env python3
"""Build "Avengers: Doomsday — spoiler-free review" (long YouTube video, 1920×1080, 2026-12-17).

  python3 -I scripts/doomsday/build-dd-review-long.py      → src/data/stories/dd-review-long(.timed).json + music bed

Voice: public/audio/narration-dd-review-long.wav = recordings/dd-review-long-edited.wav (clean_take, cuts C1–C7 + one
retake + one false start, --tight) polished with process_voice --enhance --df --no-trim (same timing as the edited take).
Shots are anchored on RAW-take seconds (Whisper chunk starts in docs/take-edit-dd-review-long.json; in-chunk points are
estimated by syllable position) and mapped to the edited take through the Joins table of docs/take-edit-dd-review-long.md.
Picture: official Doomsday trailer footage only (spoiler-free): public/doomsday/review-long (cut-dd-review-long.py, 4K final
trailer) + the before/ library. Board scenes are stills (.jpg) so nothing ever holds a frozen clip; film beats never run
past their clip. Scenes: rvBoard (src/story/scenes/doomsdayReview.tsx) + ufTitle. No mascot (Doomsday series rule).
Music: Scott Buckley "The Encounter" (intro) → "Balefire" (CC BY 4.0), dips under Doom / emotion.
"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-review-long"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
FP = os.path.join(ROOT, "tools/ffmpeg/ffprobe")
WAV = f"audio/narration-{ID}.wav"
y, sr = sf.read(os.path.join(ROOT, "public", WAV)); y = y if y.ndim == 1 else y.mean(1)
END = len(y) / sr
OFF, PRE, TR = 0.45, 0.18, 8 / 30

# ── raw take → edited take ───────────────────────────────────────────────
md = open(os.path.join(ROOT, f"docs/take-edit-{ID}.md")).read()
JOINS = [(float(m.group(1)), float(m.group(2))) for m in re.finditer(r"^\| [\d.]+ \| [\d.]+ \| ([\d.]+) \| .*? \| [\d.]+ \| ([\d.]+) \|$", md, re.M)]
FIRST = 0.67                      # first kept chunk 0.92 − 0.25 lead (clean_take --tight)
def O(t):                          # raw seconds → narration seconds
    v = t - FIRST
    for cr, ao in JOINS:
        if t >= cr - 1e-6: v = ao + (t - cr)
    return v
def S(t): return OFF + O(t)        # raw seconds → story seconds

# ── clip lengths (film beats never outrun their clip) ─────────────────────
_len = {}
def clen(k):
    if k not in _len:
        f = os.path.join(ROOT, "public/doomsday", k + ".mp4")
        _len[k] = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    return _len[k]
def lib(n): return f"ult/before--doomsday-{n}" if os.path.exists(os.path.join(ROOT, f"public/doomsday/ult/before--doomsday-{n}.mp4")) else f"before/doomsday-{n}"
RL = lambda n: f"review-long/{n}"
J = lambda k: k + ".jpg"

# ── shot table: (raw anchor, scene, props-maker, transition) ──────────────
SH = []
def subs_of(lst):
    return [(x[0], x[1], list(x[2]) if len(x) > 2 else []) for x in lst]
def add(raw, scene, props, tr="dissolve", subs=(), beats=(), stamp=None):
    SH.append(dict(raw=raw, scene=scene, props=props, tr=tr, subs=list(subs), beats=list(beats), stamp=stamp))
def film(raw, pool, subs=(), quote=None, tag=None, tr="dissolve", stamp=None):
    add(raw, "rvBoard", dict(mode="film", pool=pool, quote=quote, tag=tag), tr, subs, stamp=stamp)
def board(raw, mode, subs=(), beats=(), tr="dissolve", stamp=None, **p):
    add(raw, "rvBoard", dict(mode=mode, **p), tr, subs, beats, stamp)
def title(raw, subs=(), tr="flash", stamp=None, **p):
    add(raw, "ufTitle", p, tr, subs, stamp=stamp)

X1, X2 = "A cameo every 5 minutes", "Surprise after surprise"
Y1, Y2 = "A big story", "Characters you get to know"
# ═══ INTRO ═══
board(0.0, "stamp", media=J(RL("hall")), backK=0.8, kicker="FINALLY WATCHED IT", title="AVENGERS: DOOMSDAY", stampText="SPOILER-FREE REVIEW", beats=[3.4], tr="dissolve", stamp="Intro",
      subs=[(0.95, "After all the waiting, I finally watched Doomsday", ["Doomsday"]), (3.4, "This is a spoiler-free review", ["spoiler-free"])])
film(5.87, [RL("oner1")], quote=dict(text="A HELL OF AN EXPERIENCE", at=8.75),
     subs=[(5.95, "After watching it, I have just one thing to say", ["one"]), (8.75, "This movie is a hell of an experience", ["hell", "experience"])])
board(11.98, "meter", media=J(RL("mask")), title="EXPECTATIONS", after="KNOW THIS BEFORE YOU GO", beats=[19.75],
      subs=[(12.05, "But before you go, there are a few things to know", ["few", "things"]), (15.3, "Because if you go in with huge expectations…", ["huge", "expectations…"]),
            (19.75, "…many things may not feel the way you hoped", ["not"])])
film(23.07, [RL("golden"), RL("thorship"), RL("thortower")], subs=[(23.15, "At the same time, you'll see things you never expected", ["never", "expected"])])
film(26.54, [lib("steve-teaser-face"), RL("thor")], subs=[(26.6, "So here is what I thought of the film…", ["thought"])])
board(29.01, "expect", media="review-short/s-team.jpg", title="THIS REVIEW", items=[],
      subs=[(29.05, "…what you should expect, and what you shouldn't", ["expect,", "shouldn't"]), (35.1, "That's what this spoiler-free review is about", ["spoiler-free"])])
# ═══ 1 · CAMEOS ═══
title(38.58, media=J(RL("group")), kicker="#1 · THE MOST IMPORTANT THING", title="THE CAMEOS", size=180, titleY=390, sub="ADJUST YOUR EXPECTATIONS", subY=620, stamp="1. Cameos",
      subs=[(38.62, "First, the most important thing", ["important"])])
board(42.63, "expect", media="review-short/s-team.jpg", title="BEFORE YOU GO", items=[dict(text=X1, ok=False), dict(text=X2, ok=False)], beats=[42.9, 48.2],
      subs=[(42.66, "After the trailers, don't go in expecting lots of cameos", ["cameos"]), (45.62, "Many of us think Marvel will pack it with characters and surprises", ["characters", "surprises"])])
board(51.32, "bridge", media=J(RL("hall")), left=J(RL("hall")), title="WHERE DID THE SURPRISES GO?", beats=[54.3, 68.6, None],
      subs=[(51.36, "But I feel Marvel moved a lot of that to Secret Wars", ["Secret", "Wars"]), (65.8, "Actually, Secret Wars will be a far bigger event than Doomsday", ["bigger", "event"])])
film(70.13, [RL("battleA"), RL("battleB")], subs=[(70.18, "And you can feel that in this film", ["feel"])])
board(73.72, "bridge", media=J(RL("mask")), left=J(RL("hall")), title="DOOMSDAY → SECRET WARS", beats=[73.8, None, 76.9],
      subs=[(73.76, "To me, Doomsday is one big introduction to Secret Wars", ["introduction"])])
board(79.13, "expect", media="review-short/s-team.jpg", title="BEFORE YOU GO", shown=2, beats=[84.3, 85.6],
      items=[dict(text=X1, ok=False), dict(text=X2, ok=False), dict(text=Y1, ok=True), dict(text=Y2, ok=True)],
      subs=[(79.17, "So don't wait for a big cameo every five minutes", ["five", "minutes"]), (84.2, "Focus on the story and the characters it's telling", ["story", "characters"])])
# ═══ 2 · PACING ═══
title(94.55, media=J(lib("doom-throne")), kicker="#2", title="PACING", size=200, titleY=380, sub="A SLOW-BURN FIRST HALF", subY=620, stamp="2. Pacing",
      subs=[(94.6, "Now, the pacing…", ["pacing…"])])
board(96.75, "pace", media=J(lib("doom-throne")), beats=[98.6, 106.3, None],
      subs=[(96.8, "…parts of the first half are a little slow", ["slow"]), (100.78, "Some scenes don't move as fast as you'd expect", ["fast"]),
            (103.3, "But I don't see that as a big negative", ["big", "negative"]), (106.2, "This isn't Infinity War, full intensity from start to end", ["Infinity", "War,"])])
film(113.1, [lib("doom-throne"), lib("doom-witches-walk")], tag=dict(text="TIME TO BUILD THE CHARACTERS", at=113.3),
     subs=[(113.14, "It takes time to set up characters, their journeys and motives", ["journeys", "motives"]), (119.68, "…especially when it comes to Doom", ["Doom"])])
board(121.66, "meter", media=J(RL("oner2")), title="NON-STOP ACTION?", left="SLOW-BURN", right="NON-STOP", from_=0.9, to=0.55, after="LOWER IT A LITTLE", beats=[128.0],
      subs=[(121.7, "So if you're going in for a non-stop action entertainer…", ["non-stop"]), (128.0, "…lower that expectation a little", ["lower"])])
# ═══ 3 · ACTION ═══
title(130.46, media=J(RL("battleB")), kicker="#3", title="THE ACTION", size=200, titleY=380, sub="BIG AND WELL MADE", subY=620, stamp="3. Action",
      subs=[(130.5, "Now the action: it's all done really well", ["action:"])])
film(132.6, [RL("battleA"), RL("lightning"), RL("battleB")], subs=[(133.4, "Especially the action sequence at the very start", ["very", "start"])])
board(137.14, "scale", media=RL("oner3"), word="BRILLIANT", beats=[137.2], subs=[(137.2, "That one was brilliant", ["brilliant"])])
board(138.55, "lock", media=J(RL("battleA")), tag="EXPERIENCE IT YOURSELF", beats=[139.3], subs=[(138.6, "Go experience it: I'm not going to spoil it", ["spoil"])])
board(154.69, "scale", media=RL("oner2"), word="SCALE", tag="SET IN THE OPENING", beats=[157.8],
      subs=[(154.73, "That opening tells you clearly how big this film is", ["big"])])
film(161.49, [RL("oner3"), RL("wasteland")], subs=[(161.53, "Overall, no disappointment in the action", ["no", "disappointment"]), (164.7, "In the theatre, those moments hit hard", ["hit", "hard"])])
# ═══ 4 · DOOM ═══
board(170.16, "doom", media=J(RL("hall")), kicker="THE MOST IMPORTANT PART", title="DOCTOR DOOM", chips=["THE CORE OF THE FILM"], beats=[174.4], stamp="4. Doctor Doom",
      subs=[(170.2, "Now the most important part: Doctor Doom", ["Doctor", "Doom"]), (174.12, "From start to end, Doom is the core of this film", ["core"])])
film(178.91, [lib("doom-throne"), lib("doom-witches-walk")], subs=[(178.95, "He's not orbiting someone else: the story and direction revolve around Doom", ["revolve", "Doom"])])
board(186.55, "doom", media="quiz/doom-mask2.jpg", kicker="THE FILM ESTABLISHES", title="DOOM", chips=["HIS JOURNEY", "HIS MOTIVATION", "HIS PLACE IN THE STORY"], beats=[186.9, 188.6, 190.3],
      subs=[(186.6, "His journey, his motivation, his place in the story: all clearly set up", ["journey,", "motivation,"])])
board(194.16, "morph", left="ult/iron-man--suit.jpg", right=J(RL("mask")), beats=[198.8],
      subs=[(194.2, "In the MCU we've only seen RDJ as Iron Man", ["Iron", "Man"]), (198.78, "How he becomes Doom here is really interesting", ["Doom"])])
film(204.88, [lib("doom-eye"), lib("doom-cape-back"), lib("doom-mask-side")], quote=dict(text="ADIPOLI", at=205.0, until=208.3),
     subs=[(204.95, "That was brilliant", ["brilliant"]), (208.4, "You'll want to know more about Doom, and see him again in Secret Wars", ["Secret", "Wars"])])
# ═══ 5 · CAST ═══
film(216.36, [RL("thorsteve"), RL("group")], stamp="5. The cast",
     subs=[(216.4, "Steve Rogers, Thor and the other main characters…", ["Steve", "Rogers,", "Thor"]), (220.07, "…every performance was great", ["great"])])
TILES = [dict(media=J(lib("steve-face")), name="STEVE"), dict(media=J(RL("thor")), name="THOR"), dict(media=J(RL("mask")), name="DOOM"), dict(media=J(lib("sam")), name="SAM"),
         dict(media=J(lib("shuri-black-panther")), name="SHURI"), dict(media=J(lib("reed")), name="REED"), dict(media=J(lib("magneto-helmet")), name="MAGNETO"), dict(media=J(lib("gambit")), name="GAMBIT")]
board(224.16, "cast", tiles=TILES, beats=[225.0, 233.5, None],
      subs=[(224.2, "With so many characters, giving everyone weight is not easy", ["not", "easy"]), (233.12, "The Russo Brothers already proved they can, in Infinity War and Endgame", ["Russo", "Brothers"])])
film(237.48, [RL("shipland"), RL("tower"), RL("group"), RL("steve")],
     subs=[(237.52, "A few characters just pass through…", ["pass", "through…"]), (241.2, "…but everyone else gets equal space and real importance", ["equal", "space"])])
film(248.77, [lib("shang-chi"), lib("yelena"), lib("mbaku"), lib("namor")], tag=dict(text="UNDERDOGS GET THEIR MOMENTS", at=249.2),
     subs=[(248.8, "Even some of the underdog characters get really good scenes", ["underdog"])])
# ═══ 6 · EMOTION ═══
film(260.58, [lib("steve-peggy-home"), lib("bucky-hug")], stamp="6. Emotional moments",
     subs=[(260.62, "The film does have emotional moments", ["emotional"])])
board(264.3, "balance", media=J(lib("steve-peggy-night")), left="SOME DIDN'T WORK", leftOk=False, right="SOME WORKED", rightOk=True, beats=[264.5, 267.0, 269.8],
      subs=[(264.35, "Some didn't really work for me…", ["didn't"]), (267.0, "…and some worked really well", ["worked"]), (269.82, "So I have a balanced opinion there", ["balanced"]),
            (276.22, "They're not bad scenes at all", ["not", "bad"])])
# ═══ 7 · VFX + MUSIC ═══
board(282.67, "tech", media=J(RL("lightning")), beats=[283.3, 284.6], stamp="7. VFX & music",
      subs=[(282.7, "VFX and music: top notch", ["top", "notch"]), (286.3, "It's Marvel: they've put it all at the top level", ["top"]), (289.4, "No complaints at all, it was all great", ["No", "complaints"])])
# ═══ 8 · CREDIT SCENES ═══
board(292.95, "credits", media=J(RL("golden")), hot=0, beats=[294.7, 295.6, 297.4, 302.9], stamp="8. Mid & post-credit scenes",
      subs=[(292.98, "Finally: the mid-credit and post-credit scenes", ["mid-credit", "post-credit"]), (297.12, "Both are a big lead into Secret Wars", ["Secret", "Wars"]),
            (299.8, "When they came, my excitement was another level, especially the mid-credit scene", ["mid-credit"])])
film(306.58, [RL("nyc"), RL("wasteland"), RL("golden")], subs=[(306.62, "They give you a small hint of what's coming in Secret Wars", ["hint"])])
board(314.95, "tip", media=J(RL("tower")), beats=[319.3, 325.1, None], stamp="Theatre tip",
      subs=[(315.0, "One thing to say: if you can, watch it on an Infinity Vision screen", ["Infinity", "Vision"]), (319.28, "Some normal theatres are reportedly missing the post-credit scene", ["missing"]),
            (325.1, "As far as I know, Infinity Vision shows both scenes", ["both"]), (330.16, "Keep that in mind when you pick a theatre", ["theatre"])])
title(335.82, media=J(RL("golden")), kicker="COMING IN THE NEXT VIDEO", title="FULL SPOILER EXPLANATION", size=130, titleY=410, sub="MID & POST-CREDIT SCENES", subY=600, tr="dissolve",
      subs=[(335.86, "A full spoiler explanation of both scenes: in another video", ["another", "video"])])
# ═══ 9 · VERDICT ═══
board(343.16, "expect", media="review-short/s-team.jpg", title="MY ADVICE", shown=4, beats=[350.0, 356.5], stamp="9. Verdict",
      items=[dict(text=X1, ok=False), dict(text=X2, ok=False), dict(text=Y1, ok=True), dict(text=Y2, ok=True), dict(text="Your own experience", ok=True), dict(text="Predicting every surprise", ok=False)],
      subs=[(343.2, "Last thing: you've probably seen a lot of reviews already", ["reviews"]), (347.0, "The negatives, the positives: forget all of it", ["forget"]),
            (353.52, "Go for your own experience, without predicting every surprise", ["own", "experience,"])])
board(360.38, "bridge", media=J(RL("mask")), left=J(RL("hall")), title="WATCH IT LIKE THIS", beats=[360.45, None, 361.4],
      subs=[(360.42, "Watch it as one big introduction to Secret Wars", ["introduction"])])
film(364.18, [lib("steve-face"), RL("thorsteve")],
     subs=[(364.22, "Personally, I loved this movie", ["loved"]), (366.44, "Some things I expected didn't come…", ["didn't"]), (368.8, "…but some things were better than I expected", ["better"])])
board(379.26, "verdict", media="review-short/s-team.jpg", stampText="GENUINELY SATISFIED", beats=[381.6, 388.3],
      subs=[(379.3, "Overall, as an experience, I'm genuinely satisfied", ["genuinely", "satisfied"]), (388.2, "Just go and watch Avengers: Doomsday. You'll love the experience", ["go", "and", "watch"])])
film(404.93, [RL("golden"), RL("thortower"), RL("hall")],
     subs=[(404.97, "The rest of the explanation is for the next video", ["next", "video"]), (408.7, "Until then, enjoy Doomsday…", ["enjoy"])])
board(410.73, "stamp", media=J(RL("hall")), kicker="", title="SEE YOU IN SECRET WARS", size=150, stampText="THANK YOU", beats=[415.15],
      subs=[(410.77, "…and I'll see you in Secret Wars", ["Secret", "Wars"])])
END_CARD = 12.0

# ── assemble ─────────────────────────────────────────────────────────────
for k, s in enumerate(SH):
    s["t"] = 0.0 if k == 0 else S(s["raw"]) - PRE
total_voice = OFF + END + 0.6
shots = []
for k, s in enumerate(SH):
    t0 = s["t"]; t1 = SH[k + 1]["t"] if k + 1 < len(SH) else total_voice
    d = round(t1 - t0 + TR, 3)
    rel = lambda raw, t0=t0: round(S(raw) - t0, 2)
    p = dict(s["props"])
    if "from_" in p: p["from"] = p.pop("from_")
    if s["beats"]: p["beatTimes"] = [(rel(b) if b is not None else 99) for b in s["beats"]]
    if p.get("quote"): p["quote"] = dict(p["quote"], at=rel(p["quote"]["at"]), **({"until": rel(p["quote"]["until"])} if "until" in p["quote"] else {}))
    if p.get("tag") and isinstance(p["tag"], dict): p["tag"] = dict(p["tag"], at=rel(p["tag"]["at"]))
    sb = [(rel(a), en, hl) for a, en, hl in subs_of(s["subs"])]
    sub_list = [dict(at=max(0.15, a), until=(sb[i + 1][0] - 0.15 if i + 1 < len(sb) else round(d - TR - 0.1, 2)), en=en, hl=hl) for i, (a, en, hl) in enumerate(sb)]
    if s["scene"] == "ufTitle":
        p["en"], p["hl"], p["capAt"] = (sub_list[0]["en"], sub_list[0]["hl"], sub_list[0]["at"]) if sub_list else ("", [], 1.0)
        if len(sub_list) > 1:   # ufTitle shows one line; a second line goes to the next shot's start instead
            print(f"  note: ufTitle at raw {s['raw']} has {len(sub_list)} subs; only the first is shown")
    else:
        p["subs"] = sub_list
    if p.get("mode") == "film":           # fill the shot with beats, each ≤ its clip length − 0.1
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
shots.append(dict(scene="rvBoard", durationSec=round(END_CARD, 3), props=dict(mode="end", media=J(RL("hall")), stamp="End"), narration="", transition="dissolve"))
total = sum(s["durationSec"] for s in shots) - TR * (len(shots) - 1)

# ── music bed ────────────────────────────────────────────────────────────
MU = os.path.join(ROOT, "music/doomsday/")
def track(name, off, L):
    raw = subprocess.run([FF, "-v", "error", "-ss", str(off), "-t", f"{L:.3f}", "-i", MU + name, "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
bg = np.zeros((int((total + 1) * sr), 2), np.float32)
x0 = S(38.58) - 1.5                                  # Balefire comes in under the first chapter card
a = track("sb_monomyth_7_theencounter.mp3", 0, x0 + 3)
n = min(len(a), len(bg)); fi = int(1.0 * sr); a[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None]
fo = int(3 * sr); a[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[:, None]; bg[:len(a)] += a[:len(bg)]
b = track("Balefire.mp3", 0, total - x0 + 1)
fi = int(2.5 * sr); b[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None]
i0 = int(x0 * sr); m = min(len(b), len(bg) - i0); bg[i0:i0 + m] += b[:m]
if len(b) < int((total - x0) * sr) - sr: print(f"  note: Balefire shorter than needed ({len(b)/sr:.1f} s)")
def dip(r0, r1, k=0.6, ramp=1.5):                   # softer bed under Doom / emotion
    g = np.ones(len(bg), np.float32); a0, a1 = int(S(r0) * sr), int(S(r1) * sr); rr = int(ramp * sr)
    g[a0:a1] = k; g[a0 - rr:a0] = np.linspace(1, k, rr); g[a1:a1 + rr] = np.linspace(k, 1, rr)
    bg[:] *= g[:, None]
dip(170.0, 216.0); dip(260.4, 282.5)
fo = int(4 * sr); e = int(total * sr); bg[max(0, e - fo):e] *= np.linspace(1, 0, min(fo, e), dtype=np.float32)[:, None]; bg[e:] = 0
BGM = f"audio/bgm-{ID}.wav"; sf.write(os.path.join(ROOT, "public", BGM), bg, sr)

pad = np.concatenate([np.zeros(int(OFF * sr)), y, np.zeros(int(2 * sr))]).astype(np.float32)
story = dict(id=ID, title="Avengers: Doomsday — spoiler-free review", theme="doomsday", format="landscape", platform="youtube", transitionSec=round(TR, 4), shots=shots,
             audio=dict(bgm=BGM, bgmVolume=0.34, duckDb=-13, narration=WAV, narrationOffsetSec=OFF, voiceEnv=envelope(pad, sr, total), sfx=dict(volume=0.42)))
for suf in (".json", ".timed.json"):
    json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}" + suf), "w"), ensure_ascii=False, indent=1)
print(f"shots {len(shots)}  total {total:.2f} s  shortest {min(s['durationSec'] for s in shots):.2f}  voice ends {OFF + END:.2f}")
t = 0.0
for s in shots:
    if s["props"].get("stamp"): print(f"  {int(t // 60)}:{int(t % 60):02d} {s['props']['stamp']}")
    t += s["durationSec"] - TR
