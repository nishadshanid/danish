#!/usr/bin/env python3
"""Write src/data/stories/ms-1917.json ("1917", animated movie suggestion; title hidden until it is spoken).

    python3 -I scripts/movies/1917-story.py      (run, sync_voice, run again, sync_voice again)

Every event is given as a time in the polished take (seconds) and turned into shot time with T(): the line's audio
sits LEAD after the shot start, and the picture leads the word by 0.05 s. Clip cut times depend on the fitted shot
length, so the second run reads ms-1917.timed.json.
"""
import json, os, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
D = "movies/1917/"
ONSET = [0.18, 4.00, 6.55, 8.64, 15.47, 18.04, 21.91, 26.66, 30.14, 34.42, 38.53, 46.08, 49.76, 52.36, 57.15]  # speech start of each line
NEXT = ONSET[1:] + [61.9]
def clip_len(n):
    return float(subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffprobe"), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(ROOT, "public", D, n + ".mp4")], capture_output=True, text=True).stdout)
timed = os.path.join(ROOT, "src/data/stories/ms-1917.timed.json")
DUR = [s["durationSec"] for s in json.load(open(timed))["shots"]] if os.path.exists(timed) else None
N = [0]
def T(s):
    """take time → seconds in the current shot"""
    return round(s - ONSET[N[0]] + (0.5 if N[0] == 0 else 0.2) - 0.05, 2)
def dur():
    return DUR[N[0]] if DUR else round(NEXT[N[0]] - ONSET[N[0]] + 0.45, 2)
def cuts(segs):
    """segs: (take time or None = shot start, [clips], optional end take time). Clips share the stretch in proportion to their lengths, never slower than 0.5×."""
    out = []
    for i, seg in enumerate(segs):
        a = 0 if seg[0] is None else T(seg[0])
        b = T(seg[2]) if len(seg) > 2 else (T(segs[i + 1][0]) if i + 1 < len(segs) else dur() + 0.1)
        names = seg[1]; L = [clip_len(x.split("@")[0]) - 0.08 - (float(x.split("@")[1]) if "@" in x else 0) for x in names]; t = a
        for x, l in zip(names, L):
            slot = (b - a) * l / sum(L); rate = min(1.0, l / slot)
            if rate < 0.5: print(f"  ! shot {N[0] + 1}: {x} needs rate {rate:.2f} (slot {slot:.2f}s, clip {l:.2f}s)")
            c = {"clip": D + x.split("@")[0] + ".mp4", "at": round(t, 2), "rate": round(max(0.5, rate), 3), "z0": 1.0, "z1": 1.06}
            if "@" in x: c["from"] = float(x.split("@")[1])
            out.append(c); t += slot
    return out
SFX = lambda name, s, vol=0.3: {"at": max(0, T(s)), "src": f"audio/sfx/{name}.wav", "vol": vol}
shots = []
def shot(nar, segs, fx, sfx=(), **props):
    shots.append({"scene": "msMix", "durationSec": dur(), "narration": nar, "sfx": list(sfx), "props": {"cuts": cuts(segs), "fx": fx, **props}})
    N[0] += 1
POSTER = D + "poster.jpg"
MAPDONE = {"pinA": -9, "pinB": -9, "envAt": -9, "urgentAt": -9, "arcAt": -9}

# 1 hook: the film sits in a phone, then swallows the screen
shot("Ethengilum movie kanumpol ningal aa movie-kkullil petta pole thonniyittundo?", [(None, ["trench-walk", "trench-walk2"])],
     [{"kind": "words", "at": 0.25, "until": T(1.55), "y": 1330, "align": "center", "size": 66, "lines": [{"text": "Watching a movie…"}]},
      {"kind": "words", "at": T(1.75), "y": 1170, "size": 76, "lines": [{"at": T(1.75), "text": "Ever felt"}, {"at": T(2.05), "text": "*trapped inside*"}, {"at": T(2.5), "text": "a movie?"}]}],
     [SFX("whoosh", 1.45, 0.3)], swallow={"at": T(1.5), "len": 0.7})
# 2 the hidden title card
shot("Anganoru movie-ye kurichanu njan ee video-yil parayunnathu.", [(None, ["march"])],
     [{"kind": "card", "at": T(4.25), "tag": "TODAY'S MOVIE", "w": 470, "y": 360, "back": 0.75},
      {"kind": "words", "at": T(5.0), "y": 1090, "align": "center", "size": 60, "lines": [{"text": "Name comes at the *end*"}]}],
     [SFX("page", 4.2, 0.3)])
# 3 two British soldiers
shot("Ithu randu British pattalamarude kathayanu.", [(None, ["forest"])],
     [{"kind": "chips", "at": 0, "y": 1130, "items": [{"at": T(6.65), "text": "2 British soldiers"}, {"at": T(7.5), "sub": "THE YEAR", "text": "World War I"}]}],
     [SFX("blip", 6.65, 0.25), SFX("blip", 7.5, 0.25)])
# 4 not just another war film → the mission
shot("So pattalamarude katha ennu kekkumpol vedivappum karyangalum aanennu vicharichu kanathirikkalle. Ithu anganeyalla, ithu ivarkku oru urgent aayittu oru mission kodukkukayanu,",
     [(None, ["sandbags", "planes", "ridge-run", "officer", "plane-fire"], 13.4)],
     [{"kind": "stamp", "at": T(10.0), "strikeAt": T(12.35), "until": T(13.5), "y": 640, "text": "JUST ANOTHER|WAR FILM"},
      {"kind": "words", "at": T(12.4), "until": T(13.05), "y": 1190, "size": 90, "lines": [{"text": "*Not* this one."}]},
      {"kind": "map", "at": T(12.95), "hold": True, "pinA": T(13.3), "envAt": T(13.65), "urgentAt": T(13.95), "pinB": T(14.55)},
      {"kind": "words", "at": T(13.5), "dark": True, "y": 250, "size": 78, "kicker": "THE MISSION", "lines": [{"at": T(13.6), "text": "An *urgent* order"}]}],
     [SFX("stamp", 10.0, 0.32), SFX("page", 12.35, 0.25), SFX("whoosh", 12.9, 0.22), SFX("pop", 13.3, 0.28), SFX("stamp", 13.95, 0.2), SFX("pop", 14.55, 0.28)])
# 5 carry a message to another camp
shot("oru message ivarude veroru camp-ilotu ayachu kodukkan.", [],
     [{"kind": "map", "at": -9, "hold": True, **{**MAPDONE, "arcAt": T(15.9)}},
      {"kind": "words", "at": -1, "dark": True, "y": 250, "size": 74, "kicker": "THE MISSION", "lines": [{"at": T(15.6), "text": "Carry a *message*"}, {"at": T(16.6), "text": "to another camp"}]}],
     [SFX("arrow", 15.9, 0.22)])
# 6 what the message says, and what it costs
shot("Oru yudham thadayulla message aanu. Ee message ethiyillenkil aayirangalum marichu veezhum.", [],
     [{"kind": "map", "at": -9, "until": 0.7, "hold": True, **MAPDONE},
      {"kind": "stakes", "at": 0.05, "hold": True, "openAt": T(18.15), "textAt": T(18.75), "countAt": T(19.65), "countLen": 0.9, "fallAt": T(20.65), "total": 1600}],
     [SFX("page", 18.15, 0.28), SFX("thud", 18.75, 0.25), SFX("tick", 19.7, 0.2), SFX("tick", 20.0, 0.2), SFX("tick", 20.3, 0.2), SFX("fail", 20.75, 0.16)])
# 7 the problem: the way is enemy ground
shot("Pakshe ithil ettavum valiya prashnam enthanu vechu kazhinjal ivarkku povenda vazhi completely enemies-inte area aanu.", [(None, ["wire", "chalk"], 24.4)],
     [{"kind": "words", "at": T(22.0), "until": T(23.95), "y": 1150, "size": 84, "kicker": "BUT", "lines": [{"at": T(22.3), "text": "One *big* problem"}]},
      {"kind": "map", "at": T(23.9), "hold": True, **MAPDONE, "floodAt": T(24.55), "wireAt": T(25.0), "labelAt": T(25.45)},
      {"kind": "words", "at": T(24.2), "dark": True, "y": 250, "size": 74, "kicker": "THE ROUTE", "lines": [{"at": T(24.3), "text": "The only way…"}]}],
     [SFX("whoosh", 23.85, 0.22), SFX("rise", 24.5, 0.2), SFX("stamp", 25.45, 0.3)])
# 8 straight through it
shot("So ithinte ulliloode kadannu poyittu venam ivarkku avare matte camp-ilotu ethan.", [(27.95, ["nomans-run", "crawl", "flare"])],
     [{"kind": "map", "at": -9, "until": T(28.2), **MAPDONE, "floodAt": -9, "wireAt": -9, "labelAt": -9, "routeAt": T(26.75), "routeLen": 1.3},
      {"kind": "words", "at": -1, "until": T(28.1), "dark": True, "y": 250, "size": 74, "kicker": "THE ROUTE", "lines": [{"at": T(26.75), "text": "…is *straight through*"}]},
      {"kind": "route", "at": T(28.15), "p0": 0.3, "p1": 0.62},
      {"kind": "words", "at": T(28.3), "y": 1190, "size": 74, "lines": [{"text": "No way around."}]}],
     [SFX("tick", 26.8, 0.18), SFX("tick", 27.2, 0.18), SFX("tick", 27.6, 0.18), SFX("whoosh", 28.0, 0.22)])
# 9 will they make it?
shot("So avarkku athu ethichu kodukkan pattumo, ee aayirangale rakshikkan pattumo ennullathanu ee cinema parayunnathu.", [(None, ["dust-run", "arches", "church", "jump"])],
     [{"kind": "route", "at": 0, "p0": 0.62, "p1": 0.8},
      {"kind": "type", "at": 0, "y": 1130, "size": 68, "lines": [{"at": T(30.3), "text": "Will the message arrive?"}, {"at": T(31.75), "text": "Can *1,600* be saved?"}]}],
     [SFX("scramble", 30.3, 0.14), SFX("scramble", 31.75, 0.14)])
# 10 one more thing: it plays like a single shot
shot("So ithinte matte prathyekatha enthanu vechu kazhinjal ithu completely oru single shot aayittu edutha pole namukku thonnum.", [(None, ["tunnel", "bunker"], 36.6)],
     [{"kind": "words", "at": T(34.5), "until": T(36.2), "y": 1150, "size": 84, "kicker": "AND", "lines": [{"at": T(34.75), "text": "One more *special* thing"}]},
      {"kind": "strips", "at": T(36.1), "hold": True, "cutAt": T(36.5), "oneAt": T(37.05), "bigAt": T(37.5), "note": "It plays like a single shot"}],
     [SFX("whoosh", 36.05, 0.22), SFX("clack", 36.72, 0.2), SFX("clack", 36.94, 0.2), SFX("impact", 37.5, 0.26)])
# 11 start to end, the camera never cuts
shot("Athayathu katha thodangunna muthal avasanikkunna vare camera oru cut-o karyangalo illathe single shot-il eduthal engane irikkumo athupole namukku feel cheyyunna oru movie aanu.", [(None, ["battle-run"])],
     [{"kind": "rec", "at": 0.1, "toSec": 7140, "cutAt": T(41.0), "noteAt": T(43.2), "note": "Start to end, it feels like one take"}],
     [SFX("clapper", 38.6, 0.22), SFX("clack", 41.3, 0.22)])
# 12 three Oscars
shot("And also aa varshathe Oscar-ukalum moonnenam varikkoottiya cinema koode aanu.", [],
     [{"kind": "awards", "at": 0, "hold": True, "items": [{"at": T(47.15), "label": "Best Cinematography"}, {"at": T(47.75), "label": "Best Visual Effects"}, {"at": T(48.35), "label": "Best Sound Mixing"}]}],
     [SFX("ding", 47.45, 0.24), SFX("ding", 48.05, 0.24), SFX("ding", 48.65, 0.24)])
# 13 the name
shot("So cinemayude peranuu 1917.", [(None, ["door"])],
     [{"kind": "card", "at": -1, "tag": "THE MOVIE IS…", "w": 520, "y": 330, "flipAt": T(50.5), "poster": POSTER, "title": "1917", "sub": "2019 · Directed by Sam Mendes"}],
     [SFX("whoosh", 50.5, 0.26), SFX("chime", 50.95, 0.3)])
# 14 watch it, and comment
shot("So kandittillathavar theerchayayum kandu nokkuka. Kandavar undenkil cinemayude abhiprayam ningal enthaayalum comment cheyyuka.", [(None, ["door@2.4"])],
     [{"kind": "card", "at": -1, "flipAt": -5, "poster": POSTER, "w": 400, "y": 262, "title": "1917", "titleSize": 120, "titleY": 836},
      {"kind": "words", "at": T(52.5), "until": T(53.95), "y": 990, "align": "center", "size": 84, "lines": [{"text": "*Must* watch"}]},
      {"kind": "words", "at": T(54.0), "y": 990, "align": "center", "size": 66, "lines": [{"at": T(54.0), "text": "Seen it already?"}, {"at": T(55.3), "text": "*Comment* your review"}]},
      {"kind": "bubbles", "at": T(54.3), "items": [{"at": T(54.5), "x": 80, "y": 1190, "w": 330}, {"at": T(55.2), "x": 500, "y": 1215, "w": 360, "side": -1, "heart": True}, {"at": T(55.9), "x": 230, "y": 1330, "w": 380}]}],
     [SFX("pop", 54.5, 0.25), SFX("pop", 55.2, 0.25), SFX("pop", 55.9, 0.25)])
# 15 end card
shots.append({"scene": "msFollow", "durationSec": 5.5, "narration": "Namukku adutha video-yittu veendum kanam. Athuvare follow cheythu vecholu, Danish of All Trades. Thank you.",
              "props": {"cardAt": 0, "buttonAt": round(59.1 - 57.15 + 0.15, 2), "nameAt": 0.2}})
story = {"id": "ms-1917", "seriesTitle": "Movies & Series Suggestions", "title": "Movie suggestion: 1917", "transitionSec": 0.3, "transition": "fade", "platform": "youtube",
         "theme": "movies", "season": "plain", "shots": shots, "audio": {"bgm": "audio/bgm-ms-1917.wav", "bgmVolume": 0.9, "duckDb": -9, "sfx": {"volume": 0.3}}}
json.dump(story, open(os.path.join(ROOT, "src/data/stories/ms-1917.json"), "w"), indent=1, ensure_ascii=False)
print("written", "(fitted lengths)" if DUR else "(guessed lengths: sync, then run again)")
