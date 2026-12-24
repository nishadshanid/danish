#!/usr/bin/env python3
"""Write src/data/stories/ms-1917-making.json ("How 1917 was shot"; black-and-gold look, framed clips + drawn explainers).

    python3 -I scripts/movies/1917-making-story.py      (run, sync_voice, run again, sync_voice again)

Events are written as times in the polished take and turned into shot time with T(). Frames (fx `frame`) hold
making-of clips (movies/1917/bts/, wide) or trailer clips (movies/1917/, tall); F() slows a clip that is shorter
than its slot, never below 0.45x."""
import json, os, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ID = "ms-1917-making"
ONSET = [0.22, 6.54, 10.41, 18.29, 20.92, 31.85, 37.76, 48.89, 54.66, 64.63, 68.76, 80.63, 88.75, 95.64, 102.21, 105.78, 113.2, 116.88, 123.56]
NEXT = ONSET[1:] + [128.4]
timed = os.path.join(ROOT, f"src/data/stories/{ID}.timed.json")
DUR = [s["durationSec"] for s in json.load(open(timed))["shots"]] if os.path.exists(timed) else None
N = [0]
def T(s): return round(s - ONSET[N[0]] + (0.5 if N[0] == 0 else 0.2) - 0.05, 2)
def dur(): return DUR[N[0]] if DUR else round(NEXT[N[0]] - ONSET[N[0]] + 0.45, 2)
def clip_len(p):
    return float(subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffprobe"), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(ROOT, "public", p)], capture_output=True, text=True).stdout)
def F(clip, a, b=None, **kw):
    """framed clip from shot time a to b (None = shot end)"""
    p = f"movies/1917/{clip}.mp4"; end = (dur() + 0.2) if b is None else b
    slot = end - max(0, a); rate = min(1.0, (clip_len(p) - 0.1 - kw.get("from", 0)) / slot)
    if rate < 0.45: print(f"  ! shot {N[0] + 1}: {clip} rate {rate:.2f}")
    f = {"kind": "frame", "clip": p, "at": a, "rate": round(max(0.45, rate), 3), **kw}
    if b is not None: f["until"] = b
    return f
SFX = lambda name, s, vol=0.28: {"at": max(0, T(s)), "src": f"audio/sfx/{name}.wav", "vol": vol}
shots = []
def shot(nar, fx, sfx=(), tr=None):
    sh = {"scene": "msMix", "durationSec": dur(), "narration": nar, "sfx": list(sfx), "props": {"cuts": [], "fx": fx}}
    if tr: sh["transition"] = tr
    shots.append(sh); N[0] += 1
BIG = {"x": 500, "y": 740, "w": 840, "h": 520}
def chrome(step, new=False): return {"kind": "chrome", "at": -1 if not new or step > 1 else 0.2, "step": step, "stepAt": 0.35 if new else -9}
def chapter(n, name, hold=1.3, **kw): return {"kind": "chapter", "at": 0.12, "n": n, "name": name, "hold": hold, **kw}

# 1 last video: "one shot"
shot("1917 enna movie full aayittu ore shot-il aanu shoot cheythathu ennu last video-il paranjirunnu.",
     [F("battle-run", 0.2, x=500, y=700, w=620, h=780, tag="LAST VIDEO", pos="50% 50%"),
      {"kind": "title", "at": T(2.6), "y": 1170, "size": 210, "lines": [{"text": "ONE SHOT?"}]},
      {"kind": "tags", "at": 0, "size": 56, "items": [{"at": T(4.6), "text": "REALLY?", "x": 690, "y": 1010, "fill": True, "red": True}]}],
     [SFX("whoosh", 0.3, 0.25), SFX("thud", 2.6, 0.22), SFX("pop", 4.6)])
# 2 not literally one shot
shot("Actually ee movie literally oru single shot alla.",
     [{"kind": "splitStrip", "at": 0.15, "y": 700, "h": 330},
      {"kind": "tags", "at": 0, "size": 92, "items": [{"at": T(8.5), "text": "NOT ONE SHOT", "x": 80, "y": 1000, "fill": True, "red": True}]}],
     [SFX("whoosh", 6.5, 0.22), SFX("stamp", 8.5, 0.3)], tr="mswipe")
# 3 many long takes, cleverly edited
shot("Pakaram multiple long takes cleverly edit cheythu oru continuous shot pole thonnippikkukayanu.",
     [{"kind": "splitStrip", "at": -5, "y": 700, "h": 330, "splitAt": T(10.9), "joinAt": T(14.4)},
      {"kind": "caps", "at": T(11.3), "until": T(14.3), "y": 1040, "size": 120, "lines": [{"text": "MANY *LONG TAKES*"}]},
      {"kind": "caps", "at": T(14.6), "y": 1040, "size": 110, "lines": [{"at": T(14.6), "text": "CLEVERLY *STITCHED*"}, {"at": T(15.8), "text": "TO LOOK LIKE ONE", "size": 80}]}],
     [SFX("scramble", 10.9, 0.2), SFX("lock", 14.7, 0.26)])
# 4 the steps
shot("Ithu possible aakkiyathu different steps aanu.",
     [{"kind": "title", "at": 0.2, "y": 300, "size": 170, "align": "left", "lines": [{"text": "5 STEPS", "gold": True}]},
      {"kind": "tiles", "at": 0, "y": 520, "items": [{"at": 0.45 + i * 0.3, "text": x} for i, x in enumerate(["PLANNING", "CAMERA TECH", "COORDINATION", "LIGHTING & SETS", "EDITING"])]}],
     [{"at": 0.45 + i * 0.3, "src": "audio/sfx/page.wav", "vol": 0.2} for i in range(5)], tr="mswipe")
# 5 planning
shot("First aanu planning. Ee movie-de story oru continuous journey pole aanu. Camera movements-um actors-inte positions-um scene transitions-um ellam masangalkku mumbe plan cheythirunnu.",
     [chrome(1, True), chapter("01", "PLANNING"),
      F("bts/storyboard", T(22.4), T(26.1), x=500, y=700, w=840, h=400, tag="STORYBOARDS", enter="left"),
      F("bts/plan", T(23.6), T(26.1), x=500, y=1150, w=840, h=400, tag="SET PLANS", enter="right"),
      {"kind": "setMap", "at": T(26.1), "drawAt": T(26.3), "drawLen": 2.9, "calAt": T(29.3), "notes": [{"p": 0.03, "text": "CAMERA MOVES"}, {"p": 0.42, "text": "ACTOR POSITIONS"}, {"p": 0.82, "text": "TRANSITIONS"}]}],
     [SFX("clapper", 20.95), SFX("whoosh", 22.4, 0.2), SFX("whoosh", 23.6, 0.2), SFX("arrow", 26.3, 0.2), SFX("page", 29.4, 0.25), SFX("page", 29.95, 0.2), SFX("page", 30.5, 0.2)], tr="msflash")
# 6 Mendes + Deakins
shot("Director Sam Mendes-um cinematographer Roger Deakins-um oro scene-um detail aayi choreograph cheythu.",
     [chrome(1),
      {"kind": "frame", "src": "cinema/1917/sam-mendes.jpg", "at": 0.2, "x": 285, "y": 640, "w": 390, "h": 480, "tag": "DIRECTOR", "label": "SAM MENDES", "labelSize": 44, "enter": "left", "pos": "50% 20%"},
      {"kind": "frame", "src": "cinema/1917/roger-deakins.jpg", "at": T(33.1), "x": 715, "y": 640, "w": 390, "h": 480, "tag": "CAMERA", "label": "ROGER DEAKINS", "labelSize": 44, "enter": "right", "pos": "50% 20%"},
      F("bts/viewfinder", T(34.9), T(36.2), x=500, y=1180, w=840, h=360, enter="up", pos="60% 40%"),
      F("bts/model", T(36.2), None, x=500, y=1180, w=840, h=360, enter="none", pos="40% 40%"),
      {"kind": "tags", "at": 0, "size": 40, "items": [{"at": T(35.3), "text": "EVERY SCENE CHOREOGRAPHED", "x": 100, "y": 1296, "fill": True}]}],
     [SFX("whoosh", 31.85, 0.22), SFX("whoosh", 33.1, 0.22), SFX("pop", 35.3)], tr="mswipe")
# 7 camera technology
shot("Randamathu aanu camera technology. Ithrayum complicated aaya camera movements-inu Steadicam, Technocranes-um, wire rigs pole ulla different equipment use cheythu.",
     [chrome(2, True), chapter("02", "CAMERA TECH"),
      F("bts/forest-steadi", T(39.6), T(42.95), **BIG, enter="iris"),
      {"kind": "caps", "at": T(40.0), "until": T(42.95), "y": 1080, "size": 92, "lines": [{"text": "COMPLEX *CAMERA MOVES*"}]},
      F("bts/steadi", T(43.0), None, x=500, y=590, w=840, h=290, tag="STEADICAM", enter="left", pos="50% 30%"),
      F("bts/crane-car", T(44.05), None, x=500, y=920, w=840, h=290, tag="TECHNOCRANE", enter="right", pos="70% 40%"),
      F("bts/wire-rig", T(45.3), None, x=500, y=1250, w=840, h=290, tag="WIRE RIG", enter="left", pos="55% 20%")],
     [SFX("clapper", 37.8), SFX("whoosh", 39.6, 0.2), SFX("blip", 43.0), SFX("blip", 44.05), SFX("blip", 45.3)], tr="msflash")
# 8 the hand-off
shot("Oru scene-il camera oru crane-il ninnu matte oru moving rig-ilekku pass cheythittundu.",
     [chrome(2), {"kind": "handoff", "at": 0.15, "handAt": T(52.0)},
      {"kind": "caps", "at": T(52.1), "y": 1240, "size": 88, "lines": [{"at": T(52.1), "text": "CAMERA *HANDED OVER*"}, {"at": T(53.2), "text": "WHILE STILL ROLLING", "size": 70}]}],
     [SFX("rise", 49.3, 0.16), SFX("lock", 52.0, 0.3)], tr="mswipe")
# 9 coordination
shot("Third aanu actors-inteyum crew-inteyum coordination. Camera continuous aayi move cheyyunnathu kondu actors-inte walking speed, dialogue, camera movement ellam perfect time-il aayirikkanam.",
     [chrome(3, True), chapter("03", "COORDINATION", hold=1.9, size=150),
      F("bts/operators", T(57.5), T(60.2), x=500, y=650, w=840, h=380, enter="iris", pos="60% 40%"),
      F("bts/track-car", T(60.2), None, x=500, y=650, w=840, h=380, enter="none"),
      {"kind": "syncBars", "at": T(58.6), "syncAt": T(62.3), "y": 990, "gap": 125, "rows": ["WALKING SPEED", "DIALOGUE", "CAMERA"], "note": "ALL IN *PERFECT TIME*".replace("*", "")}],
     [SFX("clapper", 54.7), SFX("whoosh", 57.5, 0.2), SFX("tick", 59.3, 0.2), SFX("tick", 60.2, 0.2), SFX("tick", 61.1, 0.2), SFX("chime", 62.9, 0.2)], tr="msflash")
# 10 one mistake
shot("Oru cheriya mistake sambhavichal polum aa long take muzhuvan veendum shoot cheyyendi varum.",
     [chrome(3), F("bts/trench-crew", -1, T(66.9), x=500, y=650, w=840, h=380, enter="none"),
      F("bts/clapper", T(66.9), None, x=500, y=650, w=840, h=380, enter="none", pos="65% 50%"),
      {"kind": "syncBars", "at": -5, "syncAt": -5, "slipAt": T(65.5), "takes": [T(66.9), T(67.7)], "y": 990, "gap": 125, "rows": ["WALKING SPEED", "DIALOGUE", "CAMERA"]}],
     [SFX("fail", 65.5, 0.26), SFX("rewind", 66.7, 0.22), SFX("clapper", 66.95, 0.26), SFX("clapper", 67.75, 0.26)])
# 11 sets
shot("Fourth aanu lighting and set design. Trenches-um battlefields-um damaged buildings-um ellam camera continuous aayi move cheyyan pattunna reethiyil specially construct cheythirunnu.",
     [chrome(4, True), chapter("04", "LIGHTING & SETS", hold=1.6, size=140),
      F("bts/trench-aerial", T(71.6), T(73.0), **BIG, tag="TRENCHES", enter="iris"),
      F("bts/crane-track", T(73.0), T(74.3), **BIG, tag="BATTLEFIELDS", enter="none"),
      F("bts/farm-cam", T(74.3), T(76.0), **BIG, tag="DAMAGED BUILDINGS", enter="none"),
      {"kind": "setBuild", "at": T(76.0), "len": 2.6},
      {"kind": "caps", "at": T(76.4), "y": 1240, "size": 84, "lines": [{"at": T(76.4), "text": "BUILT FOR THE"}, {"at": T(76.9), "text": "*CAMERA'S PATH*", "size": 104}]}],
     [SFX("clapper", 68.8), SFX("whoosh", 71.6, 0.2), SFX("blip", 73.0, 0.2), SFX("blip", 74.3, 0.2), SFX("scramble", 76.1, 0.16)], tr="msflash")
# 12 natural light
shot("Lighting-um natural aayi thonnanam, camera-yil visible aakaruthu. Especially outdoor scenes-il natural light conditions valare important aayirunnu.",
     [chrome(4), F("bts/church", 0.15, T(83.75), **BIG, enter="iris"),
      {"kind": "caps", "at": 0.5, "until": T(83.75), "y": 1080, "size": 92, "lines": [{"at": 0.5, "text": "LIGHT MUST LOOK *NATURAL*", "size": 84}, {"at": T(82.3), "text": "NO LAMP *IN THE SHOT*", "size": 84}]},
      {"kind": "sunCloud", "at": T(83.8), "cloudAt": T(85.5), "y": 480, "h": 520},
      {"kind": "caps", "at": T(84.0), "y": 1080, "size": 84, "lines": [{"at": T(84.0), "text": "OUTDOORS: *NATURAL LIGHT*"}, {"at": T(86.6), "text": "THEY WAITED FOR *CLOUDS*"}]}],
     [SFX("whoosh", 80.6, 0.2), SFX("pop", 82.3, 0.22), SFX("whoosh", 83.8, 0.2), SFX("ding", 86.6, 0.2)], tr="mswipe")
# 13 editing
shot("And last aanu editing. Multiple long takes thammil connect cheyyumpol cuts audience notice cheyyaruthu.",
     [chrome(5, True), chapter("05", "EDITING"),
      F("door", T(90.5), None, x=285, y=760, w=390, h=600, tag="TAKE A", enter="left", pos="50% 50%"),
      F("battle-run", T(91.2), None, x=715, y=760, w=390, h=600, tag="TAKE B", enter="right", pos="50% 50%"),
      {"kind": "tags", "at": 0, "size": 60, "items": [{"at": T(92.3), "text": "CUT", "x": 432, "y": 720, "fill": True}]},
      {"kind": "caps", "at": T(93.3), "y": 1140, "size": 88, "lines": [{"at": T(93.3), "text": "NOBODY SHOULD"}, {"at": T(93.9), "text": "*NOTICE THE CUT*", "size": 104}]}],
     [SFX("clapper", 88.8), SFX("whoosh", 90.5, 0.2), SFX("whoosh", 91.2, 0.2), SFX("pop", 92.3)], tr="msflash")
# 14 hidden cuts
shot("Athinu vendi camera dark areas-iloode pokumpozho, allenkil oru object frame cover cheyyumpozho aanu hidden cuts use cheythathu.",
     [chrome(5), {"kind": "hiddenCut", "at": 0.1, "y": 480, "h": 470, "passes": [{"at": T(96.7)}, {"at": T(99.4), "mode": "object"}]},
      {"kind": "caps", "at": T(96.4), "until": T(98.55), "y": 1210, "size": 92, "lines": [{"text": "CUT IN THE *DARK*"}]},
      {"kind": "caps", "at": T(98.7), "y": 1210, "size": 92, "lines": [{"text": "OR BEHIND AN *OBJECT*"}]}],
     [SFX("whoosh", 96.7, 0.2), SFX("tick", 97.2, 0.3), SFX("whoosh", 99.4, 0.2), SFX("tick", 99.9, 0.3)], tr="mswipe")
# 15 one continuous journey
shot("Angane aanu multiple shots oru continuous journey aayi maariyathu.",
     [chrome(5), {"kind": "splitStrip", "at": 0.1, "y": 700, "h": 330, "splitAt": -5, "joinAt": T(103.0), "rollAt": T(103.9)},
      {"kind": "caps", "at": T(103.6), "y": 1040, "size": 120, "lines": [{"at": T(103.6), "text": "ONE *CONTINUOUS*"}, {"at": T(104.2), "text": "JOURNEY"}]}],
     [SFX("lock", 103.3, 0.26), SFX("rise", 103.9, 0.14)])
# 16 Deakins' Oscar
shot("Ee incredible cinematography-kku aanu Roger Deakins-inu 2020-il Oscar award kittiyathu, Best Cinematography-kku.",
     [{"kind": "frame", "src": "cinema/1917/roger-deakins.jpg", "at": 0.2, "x": 340, "y": 760, "w": 500, "h": 620, "label": "ROGER DEAKINS", "enter": "left", "pos": "50% 20%"},
      {"kind": "tags", "at": 0, "size": 56, "items": [{"at": T(108.6), "text": "OSCARS 2020", "x": 560, "y": 470, "fill": True}]},
      {"kind": "statue", "at": T(109.7), "x": 770, "y": 1060, "scale": 1.5},
      {"kind": "caps", "at": T(111.4), "y": 1210, "size": 98, "lines": [{"text": "BEST *CINEMATOGRAPHY*"}]}],
     [SFX("whoosh", 105.8, 0.2), SFX("pop", 108.6), SFX("ding", 110.0, 0.28)], tr="msflash")
# 17 three Oscars, ten nominations
shot("Movie-kku total moonnu Oscar award-ukalum pathu nominations-um kittiyittundu.",
     [{"kind": "counters", "at": 0, "winAt": T(113.7), "nomAt": T(115.0)}],
     [SFX("ding", 114.0 + i * 0.32, 0.22) for i in range(3)] + [SFX("tick", 115.0 + i * 0.1, 0.16) for i in range(0, 10, 2)], tr="mswipe")
# 18 the magic
shot("1917 enna movie-yude magic storytelling mathramalla, athu create cheytha filmmaking techniques koodi aanu.",
     [{"kind": "frame", "src": "movies/1917/poster.jpg", "at": 0.2, "x": 500, "y": 740, "w": 440, "h": 630, "enter": "iris", "pos": "50% 50%"},
      {"kind": "caps", "at": T(118.4), "until": T(120.5), "y": 1150, "size": 92, "align": "center", "lines": [{"text": "NOT JUST *STORYTELLING*"}]},
      {"kind": "tags", "at": 0, "size": 46, "items": [{"at": T(120.7) + i * 0.22, "text": x, "x": px, "y": py, "fill": i % 2 == 0} for i, (x, px, py) in enumerate([("PLANNING", 80, 470), ("CAMERA TECH", 640, 590), ("COORDINATION", 80, 740), ("LIGHTING & SETS", 560, 880), ("EDITING", 80, 1000)])]},
      {"kind": "caps", "at": T(120.7), "y": 1150, "size": 92, "align": "center", "lines": [{"text": "IT'S THE *FILMMAKING*"}]}],
     [SFX("whoosh", 116.9, 0.2)] + [SFX("pop", 120.7 + i * 0.22, 0.2) for i in range(5)])
# 19 end card
shots.append({"scene": "msFollow", "durationSec": 5.4, "narration": "Adutha video-yittu namukku veendum kanam. Athuvare follow cheyyan marakkanda, Danish of All Trades. Thank you.",
              "props": {"cardAt": 0, "buttonAt": round(125.7 - 123.56 + 0.15, 2), "nameAt": 0.2}})
story = {"id": ID, "seriesTitle": "Movies & Series Suggestions", "title": "How 1917 was shot", "transitionSec": 0.3, "transition": "fade", "platform": "youtube",
         "theme": "movies", "season": "noir", "shots": shots, "audio": {"bgm": f"audio/bgm-{ID}.wav", "bgmVolume": 0.9, "duckDb": -9, "sfx": {"volume": 0.3}}}
json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}.json"), "w"), indent=1, ensure_ascii=False)
print("written", "(fitted lengths)" if DUR else "(guessed lengths: sync, then run again)")
