#!/usr/bin/env python3
"""Write src/data/stories/ms-one-night.json (AK vs AK + Maanagaram, "one-night movies").

    python3 -I scripts/movies/one-night-story.py      (run, sync_voice, run again, sync_voice again)

Clip cut times inside a shot depend on the shot's fitted length, so the second run reads ms-one-night.timed.json.
A segment = (start second in the shot, [clips]); its clips share the time until the next segment in proportion to
their lengths, slowed down (never below 0.5×) when the trailer shot is shorter than its slot.
"""
import json, os, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
D = "movies/one-night/"
def clip_len(n):
    return float(subprocess.run([os.path.join(ROOT, "tools/ffmpeg/ffprobe"), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(ROOT, "public", D, n + ".mp4")], capture_output=True, text=True).stdout)
timed = os.path.join(ROOT, "src/data/stories/ms-one-night.timed.json")
DUR = [s["durationSec"] for s in json.load(open(timed))["shots"]] if os.path.exists(timed) else None
N = [0]
def cuts(segs, guess):
    dur = DUR[N[0]] if DUR else guess
    out = []
    for i, (a, names) in enumerate(segs):
        b = segs[i + 1][0] if i + 1 < len(segs) else dur + 0.1
        L = [clip_len(n) - 0.08 for n in names]; t = a
        for n, l in zip(names, L):
            slot = (b - a) * l / sum(L)
            rate = min(1.0, l / slot)
            if rate < 0.5: print(f"  ! shot {N[0] + 1}: {n} needs rate {rate:.2f} (slot {slot:.2f}s, clip {l:.2f}s)")
            out.append({"clip": D + n + ".mp4", "at": round(t, 2), "rate": round(max(0.5, rate), 3), "z0": 1.0, "z1": 1.05})
            t += slot
    return out
def shot(nar, segs, guess, **props):
    s = {"scene": "msClip", "durationSec": guess, "narration": nar, "props": {"cuts": cuts(segs, guess), **props}}
    N[0] += 1
    return s
AK, MA = D + "ak-vs-ak.jpg", D + "maanagaram.jpg"
shots = [
    shot("Oratte rathri kondu katha parayunna cinemakal ishtamano? Oru rathriyil complete story nadakkunna type of cinemakal.", [(0, ["m-aerial"]), (2.9, ["ak-street", "m-road", "m-windshield"])], 6.0,
         labels=[{"at": 0.6, "until": 2.85, "text": "One night."}, {"at": 2.95, "text": "One night. One complete story."}]),
    shot("Anganathe randu cinemakal aanu nammal innu nokkan ponathu.", [(0, ["ak-uniform2", "m-pray"])], 2.9, labels=[{"at": 0.3, "text": "2 movies. 1 night each."}]),
    shot("First one aanu AK vs AK. Anil Kapoor-um Anurag Kashyap-um swantham peril abhinayicha cinema aanu ithu.", [(0, ["ak-argue", "ak-stage"])], 5.8,
         poster={"src": AK, "at": 0.8, "title": "AK vs AK", "sub": "2020 · Hindi", "sub2": "Anil Kapoor & Anurag Kashyap play themselves", "sub2At": 1.95, "tag": "MOVIE 1"}),
    shot("Ithil Anil Kapoor ettavum famous aayittulla oru superstar aanu, Bollywood superstar aanu. Anurag Kashyap ettavum famous aayittulla oru Bollywood samvidhayakanum aanu.",
         [(0, ["ak-anil-smile", "ak-phone", "ak-uniform2"]), (4.4, ["ak-anurag-chair"])], 8.1,
         labels=[{"at": 0.3, "until": 4.3, "kicker": "ANIL KAPOOR", "text": "The Bollywood superstar"}, {"at": 4.45, "kicker": "ANURAG KASHYAP", "text": "The famous director"}]),
    shot("Ivar randuperum oru interview-il nadakkunna prashnavum athinappurathekku ee prashnam valare valuthayittu Anil Kapoor-nu ethire Anurag Kashyap nadathunna oru revenge-um,",
         [(0, ["ak-argue", "ak-stage"]), (6.3, ["ak-phone-show", "ak-police3"])], 8.6,
         labels=[{"at": 0.5, "until": 6.2, "text": "It starts with a fight at an interview"}, {"at": 6.35, "text": "Then comes the revenge"}]),
    shot("athethanne makale thattikondu povunnathum, ee makale kandethan vendittu Anil Kapoor-nu limited time kodukkunnathum, athu vechu engane Anil Kapoor ee Anurag Kashyap-ine kalli ennathu thanne makale kandethum ennullathum, national-wide aayittu ee issue engane maarunnu ennullathum ellam kanikkunna oru kidilan cinema aanu ithu.",
         [(0, ["ak-daughter", "ak-plead", "ak-box", "ak-phone", "ak-street"]), (3.8, ["ak-bookstore", "ak-police", "ak-anurag-yell", "ak-police2"]), (8.8, ["ak-crowd", "ak-crowd2", "ak-crowd3", "ak-filming"])], 13.3,
         labels=[{"at": 0.3, "until": 3.7, "text": "His daughter is kidnapped"}, {"at": 3.85, "until": 8.7, "text": "Limited time to find her"}, {"at": 8.85, "text": "And the whole country is watching"}]),
    shot("Ithu completely fictional story aanu, pakshe namukku kanumpol ithu real aayittu nadanna oru story aanennu vare namukku thonni povum. Athrakku oru interesting cinematic experience aanu ee cinema. Kanathavar undenkil theerchayayum kandu nokkuka.",
         [(0, ["ak-anurag-chair2", "ak-anil-smile", "ak-anurag-chair", "ak-uniform2"]), (8.1, ["ak-stage"])], 10.5,
         labels=[{"at": 0.4, "until": 2.6, "text": "100% fiction."}, {"at": 2.7, "until": 8.0, "text": "100% fiction. But it feels real."}],
         poster={"src": AK, "at": 8.15, "title": "AK vs AK", "sub": "Must watch", "tag": "MOVIE 1"}),
    shot("Aduthathanu Maanagaram. Ithu almost ellavarum kanda movie aayirikkum. Kanathavar undenkil theerchayayum kandu nokkuka. Lokesh Kanagaraj-inte first directorial debut aanu ithu.",
         [(0, ["m-smoke", "m-aerial2", "m-office", "m-sri-sit", "m-pray"])], 8.6,
         poster={"src": MA, "at": 0.55, "title": "Maanagaram", "sub": "2017 · Tamil", "sub2": "Lokesh Kanagaraj's debut film", "sub2At": 5.3, "tag": "MOVIE 2"}),
    shot("Chennai city-il nadakkunna kure characters-inte story aanu ee cinema parayunnathu. Athayathu oru joli anweshichittu city-il ethunna oral, athupole local aayittulla oru gangster, pinne oru cab driver, pinne kure normal aayittulla manushyamar,",
         [(0, ["m-aerial", "m-road"]), (3.95, ["m-office", "m-sri-sit"]), (6.6, ["m-gangclose", "m-boss", "m-gangphone"]), (8.45, ["m-taxi-driver", "m-cab"]), (9.75, ["m-pray"])], 11.6,
         labels=[{"at": 0.3, "until": 3.85, "kicker": "CHENNAI", "text": "One city. Many lives."}, {"at": 4.0, "until": 6.5, "text": "A man looking for a job"}, {"at": 6.65, "until": 8.35, "text": "A local gangster"}, {"at": 8.5, "until": 9.65, "text": "A cab driver"}, {"at": 9.8, "text": "And ordinary people"}]),
    shot("ivarude ellam jeevithangal thammil oru bandhavum illatha reethiyil avatharippichittu avasanam thammil enthenkilum okke oru bandhangal, connections konduvarunna oru movie aanu ithu.",
         [(0, ["m-cab", "m-sundeep2", "m-taxi-driver"]), (4.1, ["m-van", "m-road"])], 8.0,
         labels=[{"at": 1.0, "until": 4.0, "text": "Strangers at first"}, {"at": 4.15, "text": "All connected by the end"}]),
    shot("Ithil orupadu events nadakkunnundu, kidnapping aayittum, unexpected aayittulla encounters aayittum, angane oro sambhavavum adutha sambhavathilekku nayichu aa katha oru valiya oru chaos aayittu maarukayanu cheyyuka.",
         [(0, ["m-shopphone", "m-knife", "m-beating"]), (1.85, ["m-sri-held"]), (4.4, ["m-smoke", "m-gangclose", "m-gangphone"]), (7.3, ["m-windshield", "m-aerial"])], 9.7,
         labels=[{"at": 1.9, "until": 4.3, "text": "A kidnapping"}, {"at": 4.45, "until": 7.2, "text": "One event leads to the next"}, {"at": 7.35, "text": "Until it is all chaos"}]),
    shot("Appo ee movie kanathavar undenkil theerchayayum kandu nokkuka. Ee randu cinemakalum different aayittulla storytelling style ulla cinema aanu. Pakshe randilum oro second-ilum aduthu enthanu sambhavikkan ponathu ennulla oru curiosity ulla cinemakal aanu.",
         [(0, ["m-road", "m-walk"]), (2.25, ["m-aerial", "ak-stage", "m-van"])], 10.0,
         poster={"src": MA, "at": 0.25, "until": 2.3, "mode": "corner"}, labels=[{"at": 0.3, "until": 2.2, "kicker": "MAANAGARAM", "text": "Must watch"}],
         duo={"at": 2.3, "posters": [AK, MA], "lines": [{"at": 2.5, "until": 5.3, "text": "Two different styles"}, {"at": 5.4, "text": "Same question: what happens next?"}]}),
    {"scene": "msFollow", "durationSec": 8, "narration": "So, ee randu movies-um kanathavar undenkil theerchayayum kandu nokkuka. Adutha video-yil namukku veendum kanam. Athuvare follow cheythu vecholu, Danish of All Trades. Thank you.",
     "props": {"duo": {"at": 0.1, "until": 4.15, "posters": [AK, MA], "lines": [{"at": 0.4, "text": "Watch both"}]}, "cardAt": 4.15, "buttonAt": 0.35, "nameAt": 1.3}},
]
story = {"id": "ms-one-night", "seriesTitle": "Movies & Series Suggestions", "title": "One-night movies: AK vs AK + Maanagaram", "transitionSec": 0.3, "transition": "fade", "platform": "youtube",
         "theme": "movies", "season": "plain", "shots": shots, "audio": {"bgm": "audio/bgm-ms-one-night.wav", "bgmVolume": 0.9, "duckDb": -10, "sfx": {"volume": 0.3}}}
json.dump(story, open(os.path.join(ROOT, "src/data/stories/ms-one-night.json"), "w"), indent=1, ensure_ascii=False)
print("written", "(fitted lengths)" if DUR else "(guessed lengths: sync, then run again)")
