"""Title catalog for the 'Before Doomsday' watch hub (site/doomsday-hub).

Each row: (id, title, year, type, universe, level, story_order, tmdb_kind, minutes_override, note)
  level: essential = Marvel's official watch list; recommended = strong context; optional = the rest.
  story_order: in-universe order within the whole hub (MCU timeline; other universes by their own story order).
  minutes_override: total minutes for series (whole season/s); None = read the runtime from TMDB.
build-data.py turns this into site/doomsday-hub/data.json (keeping any video links already there).
"""

E, R, O = "essential", "recommended", "optional"
MCU, XM, SP, FF = "mcu", "xmen", "spider", "ff"

TITLES = [
    # ---- MCU films ----
    ("iron-man", "Iron Man", 2008, "film", MCU, R, 103, "movie", None, "Where the MCU begins."),
    ("incredible-hulk", "The Incredible Hulk", 2008, "film", MCU, O, 105, "movie", None, "Ross and Banner's first clash."),
    ("iron-man-2", "Iron Man 2", 2010, "film", MCU, O, 104, "movie", None, ""),
    ("thor", "Thor", 2011, "film", MCU, O, 106, "movie", None, "Loki's story starts here."),
    ("captain-america-first-avenger", "Captain America: The First Avenger", 2011, "film", MCU, E, 101, "movie", None, "Steve Rogers, the Tesseract and HYDRA."),
    ("avengers", "The Avengers", 2012, "film", MCU, E, 107, "movie", None, "The team assembles for the first time."),
    ("iron-man-3", "Iron Man 3", 2013, "film", MCU, O, 109, "movie", None, ""),
    ("thor-dark-world", "Thor: The Dark World", 2013, "film", MCU, O, 108, "movie", None, ""),
    ("winter-soldier", "Captain America: The Winter Soldier", 2014, "film", MCU, R, 110, "movie", None, "Bucky, SHIELD falls."),
    ("guardians", "Guardians of the Galaxy", 2014, "film", MCU, R, 111, "movie", None, ""),
    ("age-of-ultron", "Avengers: Age of Ultron", 2015, "film", MCU, O, 113, "movie", None, "Wanda and Vision arrive."),
    ("ant-man", "Ant-Man", 2015, "film", MCU, O, 114, "movie", None, "The Quantum Realm."),
    ("civil-war", "Captain America: Civil War", 2016, "film", MCU, R, 115, "movie", None, "The Avengers split."),
    ("doctor-strange", "Doctor Strange", 2016, "film", MCU, R, 119, "movie", None, "Magic and the multiverse door."),
    ("guardians-2", "Guardians of the Galaxy Vol. 2", 2017, "film", MCU, O, 112, "movie", None, ""),
    ("homecoming", "Spider-Man: Homecoming", 2017, "film", MCU, O, 118, "movie", None, ""),
    ("ragnarok", "Thor: Ragnarok", 2017, "film", MCU, R, 120, "movie", None, "Leads straight into Infinity War."),
    ("black-panther", "Black Panther", 2018, "film", MCU, R, 117, "movie", None, "Wakanda's story."),
    ("infinity-war", "Avengers: Infinity War", 2018, "film", MCU, E, 122, "movie", None, "Thanos wins."),
    ("ant-man-wasp", "Ant-Man and the Wasp", 2018, "film", MCU, O, 121, "movie", None, ""),
    ("captain-marvel", "Captain Marvel", 2019, "film", MCU, O, 102, "movie", None, ""),
    ("endgame", "Avengers: Endgame", 2019, "film", MCU, E, 123, "movie", None, "Time heist and the final battle."),
    ("far-from-home", "Spider-Man: Far From Home", 2019, "film", MCU, O, 130, "movie", None, ""),
    ("black-widow", "Black Widow", 2021, "film", MCU, R, 116, "movie", None, "Yelena, Red Guardian: Thunderbolts setup."),
    ("shang-chi", "Shang-Chi and the Legend of the Ten Rings", 2021, "film", MCU, E, 127, "movie", None, "The Ten Rings and the signal."),
    ("eternals", "Eternals", 2021, "film", MCU, O, 129, "movie", None, ""),
    ("no-way-home", "Spider-Man: No Way Home", 2021, "film", MCU, E, 131, "movie", None, "Three Spider-Men, the multiverse cracks."),
    ("multiverse-of-madness", "Doctor Strange in the Multiverse of Madness", 2022, "film", MCU, E, 132, "movie", None, "Incursions explained."),
    ("love-and-thunder", "Thor: Love and Thunder", 2022, "film", MCU, O, 139, "movie", None, ""),
    ("wakanda-forever", "Black Panther: Wakanda Forever", 2022, "film", MCU, E, 140, "movie", None, "Namor and Talokan."),
    ("quantumania", "Ant-Man and the Wasp: Quantumania", 2023, "film", MCU, R, 141, "movie", None, "Kang and the Quantum Realm."),
    ("guardians-3", "Guardians of the Galaxy Vol. 3", 2023, "film", MCU, O, 142, "movie", None, ""),
    ("the-marvels", "The Marvels", 2023, "film", MCU, O, 144, "movie", None, "Ends with a big X-Men tease."),
    ("deadpool-wolverine", "Deadpool & Wolverine", 2024, "film", MCU, E, 150, "movie", None, "Fox's X-Men world meets the MCU."),
    ("brave-new-world", "Captain America: Brave New World", 2025, "film", MCU, E, 148, "movie", None, "Sam Wilson as Captain America."),
    ("thunderbolts", "Thunderbolts*", 2025, "film", MCU, E, 149, "movie", None, "The New Avengers."),
    ("fantastic-four-first-steps", "The Fantastic Four: First Steps", 2025, "film", MCU, E, 151, "movie", None, "Marvel's First Family, Earth-828."),
    # ---- MCU series ----
    ("wandavision", "WandaVision", 2021, "series", MCU, R, 126, "tv", 350, "Wanda becomes the Scarlet Witch."),
    ("falcon-winter-soldier", "The Falcon and the Winter Soldier", 2021, "series", MCU, R, 128, "tv", 300, "Sam takes up the shield."),
    ("loki", "Loki (Season 1)", 2021, "series", MCU, E, 124, "tv", 300, "The TVA, He Who Remains and the Sacred Timeline."),
    ("loki-2", "Loki (Season 2)", 2023, "series", MCU, E, 141.5, "tv", 300, "Loki's choice at the end of time."),
    ("what-if", "What If...?", 2021, "series", MCU, O, 125, "tv", 270, ""),
    ("hawkeye", "Hawkeye", 2021, "series", MCU, O, 133, "tv", 330, ""),
    ("moon-knight", "Moon Knight", 2022, "series", MCU, O, 134, "tv", 300, ""),
    ("ms-marvel", "Ms. Marvel", 2022, "series", MCU, O, 138, "tv", 300, "Kamala's mutation reveal."),
    ("she-hulk", "She-Hulk: Attorney at Law", 2022, "series", MCU, O, 137, "tv", 270, ""),
    ("secret-invasion", "Secret Invasion", 2023, "series", MCU, O, 143, "tv", 300, ""),
    ("echo", "Echo", 2024, "series", MCU, O, 135, "tv", 230, ""),
    ("x-men-97", "X-Men '97", 2024, "series", XM, R, 14, "tv", 300, "The animated X-Men return."),
    ("agatha", "Agatha All Along", 2024, "series", MCU, O, 145, "tv", 330, ""),
    ("daredevil-born-again", "Daredevil: Born Again (Season 1)", 2025, "series", MCU, O, 146, "tv", 400, ""),
    ("ironheart", "Ironheart", 2025, "series", MCU, O, 147, "tv", 270, ""),
    ("netflix-shows", "Daredevil & the Netflix shows", 2015, "series", MCU, O, 135.5, "tv", 4290, "Matt Murdock, Kingpin and Frank Castle before Born Again."),
    ("daredevil-born-again-2", "Daredevil: Born Again (Season 2)", 2026, "series", MCU, R, 146.5, "tv", 400, "Matt vs Mayor Fisk, round two."),
    ("wonder-man", "Wonder Man", 2026, "series", MCU, O, 152, "tv", 240, ""),
    ("punisher-special", "The Punisher: One Last Kill", 2026, "film", MCU, O, 152.5, "movie", None, "A Frank Castle special."),
    ("brand-new-day", "Spider-Man: Brand New Day", 2026, "film", MCU, R, 153, "movie", None, "Peter, alone, after No Way Home."),
    ("visionquest", "VisionQuest", 2026, "series", MCU, R, 154, "tv", 400, "Vision's return. The last stop before Doomsday."),
    # ---- Fox X-Men universe (story order 1..) ----
    ("x-men-first-class", "X-Men: First Class", 2011, "film", XM, R, 1, "movie", None, "Young Charles and Erik."),
    ("x-men-origins-wolverine", "X-Men Origins: Wolverine", 2009, "film", XM, O, 2, "movie", None, ""),
    ("x-men", "X-Men", 2000, "film", XM, E, 3, "movie", None, "Where the X-Men began on screen."),
    ("x2", "X2: X-Men United", 2003, "film", XM, E, 4, "movie", None, "Stryker and the Weapon X past."),
    ("last-stand", "X-Men: The Last Stand", 2006, "film", XM, O, 5, "movie", None, ""),
    ("the-wolverine", "The Wolverine", 2013, "film", XM, O, 6, "movie", None, ""),
    ("days-of-future-past", "X-Men: Days of Future Past", 2014, "film", XM, R, 7, "movie", None, "Both casts, one timeline fix."),
    ("apocalypse", "X-Men: Apocalypse", 2016, "film", XM, O, 8, "movie", None, ""),
    ("dark-phoenix", "Dark Phoenix", 2019, "film", XM, O, 9, "movie", None, ""),
    ("new-mutants", "The New Mutants", 2020, "film", XM, O, 10, "movie", None, ""),
    ("deadpool", "Deadpool", 2016, "film", XM, R, 11, "movie", None, "Before Deadpool & Wolverine."),
    ("deadpool-2", "Deadpool 2", 2018, "film", XM, R, 12, "movie", None, ""),
    ("logan", "Logan", 2017, "film", XM, R, 13, "movie", None, "Wolverine's goodbye (until it wasn't)."),
    # ---- Sony Spider-Man (story order 20..) ----
    ("spider-man-2002", "Spider-Man", 2002, "film", SP, R, 20, "movie", None, "Tobey's Peter, Green Goblin."),
    ("spider-man-2", "Spider-Man 2", 2004, "film", SP, O, 21, "movie", None, "Doc Ock."),
    ("spider-man-3", "Spider-Man 3", 2007, "film", SP, O, 22, "movie", None, "Sandman."),
    ("amazing-spider-man", "The Amazing Spider-Man", 2012, "film", SP, O, 23, "movie", None, "Andrew's Peter, Lizard."),
    ("amazing-spider-man-2", "The Amazing Spider-Man 2", 2014, "film", SP, R, 24, "movie", None, "Electro, and losing Gwen."),
    # ---- Fox Fantastic Four (story order 30..) ----
    ("fantastic-four-2005", "Fantastic Four", 2005, "film", FF, O, 30, "movie", None, ""),
    ("silver-surfer", "Fantastic Four: Rise of the Silver Surfer", 2007, "film", FF, O, 31, "movie", None, ""),
]

# Extra per-title data: tmdb id (skips search), JustWatch search override, watch-order tip, quick route, bundle parts.
EXTRA = {
    "loki": {"tmdb": "tv/84958", "tip": "Stop after Season 1. Season 2 comes later, after Quantumania."},
    "loki-2": {"tmdb": "tv/84958", "jw": ("Loki", 2021)},
    "netflix-shows": {"tmdb": "tv/61889", "jw": ("Daredevil", 2015),
                       "parts": ["Daredevil S1", "Jessica Jones S1", "Daredevil S2", "The Punisher S1", "Daredevil S3", "The Punisher S2"]},
    "daredevil-born-again": {"tmdb": "tv/202555"},
    "daredevil-born-again-2": {"tmdb": "tv/202555", "jw": ("Daredevil: Born Again", 2025)},
    "wonder-man": {"tmdb": "tv/198178"},
    "punisher-special": {"tmdb": "movie/1439930"},
    "brand-new-day": {"tmdb": "movie/969681"},
    "visionquest": {"tmdb": "tv/213375"},
    "hawkeye": {"tip": "Watch episodes 1-5, then No Way Home, then the finale."},
    "black-widow": {"tip": "Save the post-credits scene for after Hawkeye."},
    "no-way-home": {"tip": "Watch the five Sony Spider-Man films first if you can."},
    "days-of-future-past": {"tip": "First Class right before this makes it land better."},
    "endgame": {"tip": "No post-credits scene, but stay for the cast sign-off."},
    "the-marvels": {"tip": "Do not skip the mid-credits scene."},
    "thunderbolts": {"tip": "Stay for the post-credits scene."},
    "fantastic-four-first-steps": {"tip": "The post-credits scene leads straight into Doomsday."},
    "deadpool-wolverine": {"tip": "Easier to enjoy after Logan and the Deadpool films."},
}
# Quick route: the shortest path that still makes Doomsday make sense.
QUICK = ["avengers", "civil-war", "infinity-war", "endgame", "loki", "no-way-home", "multiverse-of-madness",
         "x-men", "logan", "deadpool-wolverine", "brave-new-world", "thunderbolts", "fantastic-four-first-steps"]
