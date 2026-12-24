#!/usr/bin/env python3
"""Fills the new site's film files: the 3 "why it matters" points and a face game per film, plus the trivia pool.

    python3 -I scripts/doomsday/hub/site-data.py

Edits site/doomsday/src/data/films/<id>.json in place (keeps quiz and the other games) and writes
site/doomsday/src/data/trivia.json from the daily story trivia in ~/Work/dd/plan.json. Safe to re-run.
"""
import json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
DATA = os.path.join(ROOT, "site", "doomsday", "src", "data")
PUB = os.path.join(ROOT, "site", "doomsday", "public")
slug = lambda n: re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")
INTRO = "A very close look that pulls back step by step. The faster you name them, the more you score."

POINTS = {
 "x2": ["Nightcrawler's first film. Alan Cumming plays him again in Doomsday.",
        "Stryker and Alkali Lake: this is where Logan got his metal claws.",
        "Jean gives her life at the dam, and the Phoenix story begins."],
 "captain-america-first-avenger": ["The Tesseract, which holds the Space Stone, starts its long journey here.",
        "Bucky falls from the train. He comes back as the Winter Soldier.",
        "Steve promises Peggy a dance. He keeps it at the end of Endgame."],
 "avengers": ["The team assembles for the first time.",
        "Loki and the Tesseract. Endgame returns to this exact battle, and a Loki escapes from it.",
        "The first look at Thanos, the one pulling the strings."],
 "infinity-war": ["Thanos collects all six Infinity Stones.",
        "The snap wipes out half of all life. The heroes lose for the first time.",
        "Everything after this, from Sam's shield to the broken multiverse, grows out of it."],
 "endgame": ["The time heist: the Avengers go back through earlier films to borrow the stones.",
        "Tony gives his life, and Steve hands the shield to Sam Wilson.",
        "The 2012 Loki slips away with the Tesseract. That one slip starts the Loki series."],
 "loki": ["Meet the TVA, the office that keeps one Sacred Timeline.",
        "He Who Remains warns that his other versions will go to war across realities.",
        "Sylvie kills him anyway, and the multiverse breaks open."],
 "loki-2": ["The timeline is branching out of control and the TVA can't hold it.",
        "Loki learns to control his time-slipping.",
        "He takes the throne at the end of time and holds every branch together himself."],
 "shang-chi": ["The Ten Rings are older and stranger than anyone thought.",
        "In the mid-credits scene the rings are sending a signal somewhere. Nobody knows where yet.",
        "Simu Liu's Shang-Chi is in the Doomsday cast."],
 "no-way-home": ["A spell goes wrong and visitors from other universes spill into the MCU.",
        "Three Spider-Men fight side by side.",
        "The fix costs Peter everything: the whole world forgets who he is."],
 "multiverse-of-madness": ["Incursions, two universes crashing into each other, are explained here. They are the core of Doomsday.",
        "Patrick Stewart's Professor X shows up as part of the Illuminati.",
        "It ends with Clea telling Strange he caused an incursion."],
 "wakanda-forever": ["Shuri becomes the new Black Panther.",
        "Namor and his underwater kingdom Talokan arrive as a new world power.",
        "Letitia Wright, Tenoch Huerta and Winston Duke are all in the Doomsday cast."],
 "brave-new-world": ["Sam Wilson is fully Captain America now, with Joaquin Torres as the new Falcon.",
        "President Ross turns into the Red Hulk.",
        "Sterns warns Sam that other worlds are coming. That points straight at Doomsday."],
 "deadpool-wolverine": ["Fox's X-Men world officially joins the MCU's multiverse.",
        "The TVA is back, with a new idea: every universe has an 'anchor being'.",
        "Channing Tatum's Gambit, seen here, is in the Doomsday cast."],
 "thunderbolts": ["Yelena, Bucky, Red Guardian, John Walker and Ghost become a team.",
        "Bob, the Sentry, and his dark side, the Void.",
        "They are renamed the New Avengers, and a ship marked '4' arrives in the post-credits scene."],
 "fantastic-four-first-steps": ["Marvel's First Family, on their own Earth, Earth-828.",
        "Franklin Richards is born with enormous power.",
        "Doctor Doom, the villain of Doomsday, makes his first appearance in the mid-credits scene."],
}

X = "films/x-men/faces/"
X2 = "films/x2/faces/"
M = "films/mcu/faces/"
# film -> (game title, [(answer, image path)], extra names for wrong options)
FACES = {
 "x2": ("Who's that mutant?", [("Nightcrawler", X2 + "nightcrawler.webp"), ("William Stryker", X2 + "stryker.webp"), ("Lady Deathstrike", X2 + "deathstrike.webp"),
        ("Iceman", X2 + "iceman.webp"), ("Pyro", X2 + "pyro.webp"), ("Magneto", X + "magneto.webp"), ("Logan", X + "logan.webp"),
        ("Professor X", X + "professor-x.webp"), ("Mystique", X + "mystique.webp"), ("Storm", X + "storm.webp")], ["Cyclops", "Jean Grey", "Rogue"]),
 "captain-america-first-avenger": ("Who's that face?", ["Steve Rogers", "Peggy Carter", "Bucky Barnes", "Red Skull", "Howard Stark", ("Dr. Erskine", M + "abraham-erskine.webp")], ["Colonel Phillips", "Arnim Zola", "Dum Dum Dugan"]),
 "avengers": ("Who's that Avenger?", ["Tony Stark", "Steve Rogers", "Thor", "Bruce Banner", "Natasha Romanoff", "Clint Barton", "Loki", "Nick Fury", "Phil Coulson"], ["Maria Hill"]),
 "infinity-war": ("Who's that?", ["Thanos", "Gamora", "Star-Lord", "Doctor Strange", "Peter Parker", "T'Challa", "Wanda Maximoff", "Vision", "Rocket", "Nebula"], ["Drax", "Mantis"]),
 "endgame": ("Who's that?", ["Tony Stark", "Steve Rogers", "Thor", "Bruce Banner", "Natasha Romanoff", "Clint Barton", "Scott Lang", "Nebula", "Rocket", "Carol Danvers", "Sam Wilson"], ["War Machine"]),
 "loki": ("Who's that at the TVA?", ["Loki", "Mobius", "Sylvie", "Ravonna Renslayer", "Hunter B-15", "He Who Remains"], ["Miss Minutes", "Casey", "Hunter C-20"]),
 "loki-2": ("Who's that at the TVA?", ["Loki", "Mobius", "Sylvie", "Ouroboros", "Ravonna Renslayer", "Hunter B-15", "He Who Remains"], ["Victor Timely", "Casey", "General Dox"]),
 "shang-chi": ("Who's that?", ["Shang-Chi", "Wenwu", "Katy", "Xialing", "Wong"], ["Ying Nan", "Razor Fist", "Trevor Slattery", "Death Dealer"]),
 "no-way-home": ("Who's that?", ["Peter Parker", "MJ", "Ned", "Doctor Strange", "Green Goblin", "Doc Ock", "Electro", "Wong"], ["Sandman", "The Lizard", "Aunt May"]),
 "multiverse-of-madness": ("Who's that?", ["Doctor Strange", "Wanda Maximoff", "America Chavez", "Wong", ("Professor X", X + "professor-x.webp")], ["Christine Palmer", "Baron Mordo", "Captain Carter", "Black Bolt"]),
 "wakanda-forever": ("Who's that?", ["Namor", "Okoye", "M'Baku", "Riri Williams", "Valentina", "T'Challa"], ["Shuri", "Namora", "Attuma", "Queen Ramonda"]),
 "brave-new-world": ("Who's that?", ["Sam Wilson", "Joaquin Torres", "Thaddeus Ross", "Samuel Sterns", "Isaiah Bradley", "Bucky Barnes"], ["Ruth Bat-Seraph", "Sidewinder", "Leila Taylor"]),
 "deadpool-wolverine": ("Who's that?", ["Deadpool", "Wolverine", "Cassandra Nova", "Hunter B-15", ("Pyro", X2 + "pyro.webp"), ("Sabretooth", X + "sabretooth.webp")], ["Mr. Paradox", "Gambit", "Elektra", "Blade", "X-23"]),
 "thunderbolts": ("Who's on the team?", ["Yelena Belova", "Bucky Barnes", "Red Guardian", "John Walker", "Ghost", "Bob", "Valentina"], ["Taskmaster", "Mel"]),
 "fantastic-four-first-steps": ("Who's that?", ["Reed Richards", "Sue Storm", "Johnny Storm", "Ben Grimm", "Silver Surfer", "Galactus", "Doctor Doom"], ["H.E.R.B.I.E.", "Mole Man"]),
}

for fid in sorted(set(POINTS) | set(FACES)):
    path = os.path.join(DATA, "films", fid + ".json")
    d = json.load(open(path))
    if fid in POINTS:
        d["points"] = POINTS[fid]
    if fid in FACES:
        title, people, extra = FACES[fid]
        items = []
        for p in people:
            name, img = p if isinstance(p, tuple) else (p, M + slug(p) + ".webp")
            assert os.path.exists(os.path.join(PUB, img)), f"{fid}: missing {img}"
            items.append({"img": img, "a": name})
        game = {"type": "guess", "title": title, "intro": INTRO, "items": items, "pool": [i["a"] for i in items] + extra}
        d["games"] = [game] + [g for g in d["games"] if g["type"] != "guess"]
    d["assets"] = [a for a in d.get("assets", []) if "heads" not in a[0]]
    json.dump(d, open(path, "w"), indent=1, ensure_ascii=False)
    print(f"{fid:32s} points {len(d.get('points', []))}  games {[g['type'] for g in d['games']]}")

# daily-story trivia -> extra quiz questions
plan = json.load(open(os.path.expanduser("~/Work/dd/plan.json")))
out, seen = [], set()
for day in plan["days"].values():
    for s in day["stories"]:
        if s["kind"] != "Trivia":
            continue
        for block in re.split(r"\n\s*\n", s["notes"]):
            q = re.search(r"Q\d+\.\s*(.+)", block)
            opts = re.findall(r"^([A-D])\)\s*(.+)$", block, re.M)
            ans = re.search(r"Answer:\s*([A-D])\)", block)
            if q and len(opts) == 4 and ans and q.group(1) not in seen:
                seen.add(q.group(1))
                out.append({"q": q.group(1).strip(), "o": [o[1].strip() for o in opts], "a": "ABCD".index(ans.group(1)), "why": ""})
json.dump(out, open(os.path.join(DATA, "trivia.json"), "w"), indent=1, ensure_ascii=False)
print("trivia questions:", len(out))
