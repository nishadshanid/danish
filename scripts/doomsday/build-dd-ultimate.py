#!/usr/bin/env python3
"""Build "Avengers Doomsday Ultimate" (the user's own long explainer, YouTube 1920×1080) from the paced take.

  python3 -I scripts/doomsday/build-dd-ultimate.py [--cut]      (--cut: re-cut the used clips at 1080p first)

Take: public/audio/narration-dd-ultimate.wav = the user's final Part 1 recording with every pause capped at 0.25 s
(scripts/voice/pace_voice.py --cap=0.25 --tempo=1.0: no stretch, no pitch change). Line starts (take seconds, keyed by
the script line number in docs/script-dd-ultimate-p1.txt) are in scripts/doomsday/cuts-dd-ultimate.json.
The recording is cut into stories at quiet points (the engine caps a story at 15 min): p1 = intro, universes, X-Men;
p2 = the MCU to the snap. Later recordings become p3…; join-parts.mjs joins them all into out/dd-ultimate-youtube.mp4.
Movie moments with their own sound (ufScene) sit in silences inserted at a quiet point (never inside the voice).
Scenes: src/story/scenes/ultimate.tsx. Music: Scott Buckley (CC BY 4.0), one bed per section, crossfaded.
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("ULT_TAKE", "1")
from ult_lib import *  # noqa: F401,F403
import ult_lib as U

# ═══ PART 1 · intro ══════════════════════════════════════════════════════
anim(1, "ufTitle", "flash", media="before/doomsday-doom-hall", kicker="MARVEL'S BIGGEST CROSSOVER", title="AVENGERS: DOOMSDAY", size=170, titleY=380, sub="THE ULTIMATE GUIDE", subY=600,
     en="Avengers: Doomsday, the biggest crossover in Marvel history", hl=["biggest", "crossover"], capAt=1.4, stamp="Intro")
anim(2, "ufIntro", times=(0.12, 0.32, 0.5), joinAt=None, teams=[dict(media="before/avengers-ny-attack", name="AVENGERS", rgb="90,170,255"),
     dict(media="xmen-2000-long/team", name="X-MEN", rgb="255,200,90"), dict(media="before/f4-four-street", name="FANTASTIC FOUR", rgb="255,106,92")],
     en="Avengers, X-Men and the Fantastic Four: heroes from three universes in one film", hl=["three", "universes"])
film(3, B("before/doomsday-f4-arrive", en="But how do they all end up in one film?", hl=["one", "film?"]), B("before/doomsday-wakanda-meets-f4", 0.5))
film(4, B("before/doomsday-doom-mask-lightning", en="And who is Doctor Doom?", hl=["Doctor", "Doom?"], name="DOCTOR DOOM", alias="THE VILLAIN OF DOOMSDAY", tint="255,106,92"))
anim(5, "ufEarths", mode="three", times=(0.05, 0.3, 0.55), earths=[E616, E10005, E828], en="The MCU, Fox's X-Men, the Fantastic Four: where do they all come from?", hl=["where"])
film(6, B("xmen-2000-long/statue", en="To understand it, we go back through many films", hl=["back"]), B("cap1-long/cap-hero", 0.3),
     B("before/avengers-ny-attack", 0.55, en="The key stories from 2000 to 2026 and how they connect", hl=["2000", "2026"]), B("before/doomsday-doom-throne", 0.82))
film(7, B("before/doomsday-thor-steve-lineup", en="Everything here is chosen for Doomsday", hl=["Doomsday"]))
film(8, B("before/doomsday-avengers-tower", en="That is how this video is made", hl=["made"]))
anim(9, "ufTitle", media="before/doomsday-doom-throne", kicker="TIMESTAMPS IN THE DESCRIPTION", title="SKIP WHAT YOU KNOW", size=150, titleY=420, sub="EVERY PART HAS A TIMESTAMP", subY=600,
     en="Every part has a timestamp: skip what you already know", hl=["timestamp:"], sting="b")
anim(10, "ufTitle", "flash", media="before/doomsday-doom-eye", kicker="CHAPTER 1", title="THE THREE UNIVERSES", size=160, titleY=400, sub="WHO COMES FROM WHERE", subY=600,
     en="Let's begin: what do we need to know first?", hl=["first?"], stamp="The three universes")
anim(12, "ufTeam", title="THE BIG SUPERHERO GROUPS", times=(0.1, 0.4, 0.7), rgb="90,170,255", cards=[
    dict(media="before/avengers-ny-attack", name="AVENGERS"), dict(media="xmen-2000-long/team", name="X-MEN"), dict(media="before/f4-four-street", name="FANTASTIC FOUR")],
    en="Which are the major superhero groups?", hl=["groups?"])
anim(13, "ufEarths", mode="three", times=(0.35, 0.6, 0.82), earths=[E616, E10005, E828], en="The groups in Doomsday: the MCU, the X-Men and the Fantastic Four", hl=["MCU,", "X-Men", "Fantastic", "Four"])
anim(14, "ufEarths", mode="one", earths=[dict(E616, name="MARVEL'S MAIN LINE: THE MCU")], en="Marvel's main MCU line is Earth-616", hl=["Earth-616"])
anim(15, "ufEarths", mode="field", wordAt=1.2, earths=[dict(E616, name="")], en="Why 616? Because Marvel has a multiverse", hl=["multiverse"])
anim(16, "ufEarths", mode="field", word="MANY UNIVERSES", wordAt=0.4, earths=[dict(OURS)], en="Many universes like ours, each with its own heroes", hl=["Many", "universes"])
film(17, B("before/mom-universe-gap", en="So many worlds exist, says Marvel", hl=["worlds"]), B("before/mom-multiverse-fall", 0.5))
anim(18, "ufEarths", mode="focus", times=(0.25, 0.5, 0.75), earths=[dict(E616, chips=[dict(media="before/avengers-iron-man-flight", name="IRON MAN"), dict(media="before/avengers-captain-america", name="CAPTAIN AMERICA"), dict(media="before/thor-thor-face", name="THOR")])],
     en="The heroes we grew up with live in Earth-616", hl=["Earth-616"])
film(19, B("before/avengers-iron-man-flight", en="Iron Man, Tom Holland's Spider-Man…", hl=["Iron", "Man,", "Spider-Man…"]), B("before/nwh-peter-mj-swing", 0.3),
     B("before/avengers-ny-attack", 0.55, en="…the Avengers and the New Avengers: all Earth-616", hl=["Earth-616"]), B("before/thunderbolts-avengers-sign", 0.8))
anim(20, "ufEarths", mode="one", earths=[dict(E10005, name="THE X-MEN UNIVERSE")], en="Next: Earth-10005, the X-Men universe", hl=["Earth-10005,"])
anim(21, "ufRights", films=["X-MEN", "WOLVERINE", "DEADPOOL"], en="This one belongs to Fox", hl=["Fox"])
anim(22, "ufRights", films=["X-MEN", "WOLVERINE", "DEADPOOL"], en="Fox is a different studio: it produced all the X-Men films", hl=["different", "studio:"])
anim(23, "ufRights", films=["X-MEN", "WOLVERINE", "DEADPOOL"], backAt=0.4, en="Now the rights are back with Marvel", hl=["Marvel"])
anim(24, "ufEarths", mode="focus", times=(0.15, 0.35, 0.5, 0.65), earths=[dict(E10005, chips=[dict(media="xmen-2000-long/logan", name="WOLVERINE"), dict(media="xmen-2000-long/xavier", name="PROFESSOR X"),
     dict(media="xmen-2000-long/magneto", name="MAGNETO"), dict(media="xmen-2000-long/cyclops", name="CYCLOPS")])], en="Home of Wolverine, Professor X, Magneto and Cyclops", hl=["Wolverine,"])
anim(25, "ufEarths", mode="one", earths=[dict(E828, name="THE FANTASTIC FOUR UNIVERSE", media="before/f4-retro-city")], en="Then there is Earth-828…", hl=["Earth-828…"])
film(26, B("before/f4-retro-city", en="…the universe of the Fantastic Four", hl=["Fantastic", "Four"]))
film(27, B("before/f4-four-street", en="The Fantastic Four: another superhero team", hl=["team"]))
anim(28, "ufTeam", title="THE FANTASTIC FOUR", times=(0.3, 0.48, 0.64, 0.8), rgb="255,106,92", cards=[
    dict(media="before/doomsday-reed", name="REED RICHARDS", power="MR. FANTASTIC"), dict(media="before/doomsday-sue", name="SUE STORM", power="INVISIBLE WOMAN"),
    dict(media="before/f4-johnny-flame", name="JOHNNY STORM", power="HUMAN TORCH"), dict(media="before/doomsday-ben", name="BEN GRIMM", power="THE THING")], en="Reed Richards, Sue, Johnny and Ben", hl=["Reed"])
anim(29, "ufEarths", mode="three", times=(0.05, 0.1, 0.15), earths=[E616, E10005, E828], en="These are the main universes", hl=["main"])
anim(30, "ufEarths", mode="field", word="AND MANY MORE", wordAt=0.6, earths=[dict(OURS, id="", name="")], en="There are many more: that's for another video", hl=["another", "video"])
anim(31, "ufEarths", mode="three", times=(0.1, 0.25, 0.4), earths=[E616, E10005, E828], en="For now, only the ones that matter", hl=["matter"])

# ═══ X-MEN ═══════════════════════════════════════════════════════════════
anim(32, "ufTitle", "flash", media="xmen-2000-long/team", kicker="CHAPTER 2 · EARTH-10005", title="THE X-MEN YEARS", size=170, titleY=400, sub="2000 – 2017", subY=600,
     en="First story: the X-Men of Earth-10005", hl=["X-Men"], stamp="The X-Men years (2000-2017)")
film(33, B("xmen-2000-long/statue", film="X-MEN (2000)", en="The year 2000", hl=["2000"]))
film(34, B("xmen-2000-long/school", en="Another superhero world of Marvel", hl=["superhero", "world"]))
anim(35, "ufMutants", times=(0.05, 0.4, 9.0), en="Here some people are born with a special genetic mutation", hl=["mutation"])
anim(36, "ufMutants", times=(0.05, 0.05, 9.0), word="MUTANTS", en="They are called mutants", hl=["mutants"])
film(37, B("xmen-2000-long/storm-power", film="X-MEN (2000)", en="Every mutant has a special power", hl=["power"]), B("xmen-2000-long/cyclops-shot", 0.35), B("xmen-2000-long/magneto-power", 0.7))
anim(38, "ufMutants", times=(0.0, 0.0, 0.35), en="But humans can't accept them: their powers make people afraid", hl=["afraid"])
anim(39, "ufVersus", times=(0.3, 0.55), crackAt=None, left=dict(media="xmen-2000-long/xavier", name="PROFESSOR X", lines=["LIVE IN PEACE"], rgb="90,170,255"),
     right=dict(media="xmen-2000-long/magneto", name="MAGNETO", lines=["MUTANTS FIRST"], rgb="255,106,92"), en="Professor X and Magneto believe in two different answers", hl=["two", "different"])
film(40, B("xmen-2000-long/xavier", name="PROFESSOR X", alias="CHARLES XAVIER · TELEPATH", tint="90,170,255", en="Professor Charles Xavier can read and control minds", hl=["minds"]), B("xmen-2000-long/cerebro", 0.55))
film(41, B("xmen-2000-long/xavier-talk", en="His dream: humans and mutants living together in peace", hl=["peace"]))
film(42, B("xmen-2000-long/school", en="So he builds a school and a superhero team", hl=["school", "team"]))
film(43, B("xmen-2000-long/team", en="That team is the X-Men", hl=["X-Men"]))
film(44, B("xmen-2000-long/magneto", name="MAGNETO", alias="ERIK LEHNSHERR", tint="255,106,92", en="The other man: Erik Lehnsherr, Magneto", hl=["Magneto"]))
film(45, B("xmen-2000-long/magneto-power", en="A mutant with the power to control metal", hl=["metal"]))
film(46, B("xmen-2000-long/camp", gray=0.7, en="As a child he lived through a Nazi concentration camp…", hl=["Nazi"]), B("xmen-2000-long/erik", 0.55, en="…so he believes humans will never accept mutants", hl=["never"]))
film(47, B("magneto-profx/mx-hand", en="Mutants must stand above humans, says Magneto", hl=["above"]))
film(48, B("magneto-profx/mx-chess", en="Once close friends, they are now on opposite sides", hl=["opposite"]))
anim(49, "ufTeam", title="THE X-MEN", times=(0.18, 0.32, 0.46, 0.6, 0.76), rgb="255,200,90", cards=[
    dict(media="xmen-2000-long/cyclops", name="CYCLOPS"), dict(media="xmen-2000-long/jean", name="JEAN GREY"), dict(media="xmen-2000-long/storm", name="STORM"),
    dict(media="xmen-2000-long/logan", name="WOLVERINE"), dict(media="xmen-2000-long/rogue", name="ROGUE")], en="The X-Men: Cyclops, Jean Grey, Storm, Wolverine, Rogue", hl=["X-Men:"])
film(50, B("before/doomsday-mystique", name="MYSTIQUE", alias="ON MAGNETO'S SIDE", tint="255,106,92", en="With Magneto stands Mystique", hl=["Mystique"]))
film(51, B("xmen-2000-long/team", en="Each of them has a different power", hl=["power"]))
film(52, B("xmen-2000-long/cyclops-shot", name="CYCLOPS", alias="OPTIC BLASTS", en="Cyclops shoots lasers from his eyes", hl=["lasers"]))
film(53, B("xmen-2000-long/jean", name="JEAN GREY", alias="TELEPATHY", en="Jean Grey can control minds", hl=["minds"]))
film(54, B("xmen-2000-long/storm-power", name="STORM", alias="WEATHER", en="Storm controls the weather", hl=["weather"]))
film(55, B("xmen-2000-long/claws", name="WOLVERINE", alias="ADAMANTIUM CLAWS · HEALING", en="Wolverine has adamantium claws and heals himself", hl=["adamantium"]), B("xmen-2000-long/heal", 0.6))
film(56, B("xmen-2000-long/team", en="That's how each one has a power", hl=["power"]))
film(57, B("xmen-2000-long/mystique-shift", name="MYSTIQUE", alias="SHAPE-SHIFTER", tint="255,106,92", en="Mystique can turn into anyone she wants", hl=["anyone"]))
film(58, B("xmen-2000-long/machine", en="In the first film, Magneto builds a machine…", hl=["machine…"]), B("xmen-2000-long/summit", 0.45), B("xmen-2000-long/machine-on", 0.7, en="…to turn the world's leaders into mutants", hl=["leaders"]))
film(59, B("xmen-2000-long/rescue", en="The X-Men stop him", hl=["stop"]), B("xmen-2000-long/statue", 0.5))
film(60, B("x2-2003-long/team-pose", film="X2 (2003)", en="The next film: X2", hl=["X2"]))
film(61, B("x2-2003-long/school-sign", en="It came out in 2003", hl=["2003"]))
film(62, B("x2-2003-long/stryker", name="WILLIAM STRYKER", alias="MILITARY OFFICER", tint="255,106,92", en="William Stryker, a military officer who wants to destroy mutants", hl=["destroy"]))
film(63, B("x2-2003-long/man-raid", en="He attacks Professor X's school", hl=["school"]), B("x2-2003-long/escape-kids", 0.5))
film(64, B("x2-2003-long/weaponx", en="Stryker is tied to Wolverine's past", hl=["past"]))
film(65, B("x2-2003-long/logan-alkali", en="He is the one who put the adamantium in Logan's body", hl=["adamantium"]))
film(66, B("x2-2003-long/magneto-walk", en="For the first time, the X-Men and Magneto work together", hl=["together"]), B("x2-2003-long/team-pose", 0.5))
film(67, B("x2-2003-long/jean-lift", en="In the end, Jean Grey gives her life to save the team", hl=["life"]), B("x2-2003-long/jean-end", 0.55))
film(68, B("before/last-stand-jean-returns-lake", film="X-MEN: THE LAST STAND (2006)", en="In 2006's The Last Stand, Jean returns as the Phoenix", hl=["Phoenix"]), B("before/last-stand-phoenix-dark-face", 0.6, name="PHOENIX", alias="JEAN GREY", tint="255,106,92"))
film(69, B("before/last-stand-phoenix-rises", en="Her power becomes terrifying", hl=["terrifying"]))
film(70, B("before/last-stand-xavier-phoenix", en="She loses control, and Professor X and Cyclops die", hl=["die"]), B("before/last-stand-xavier-last-smile", 0.6))
film(71, B("before/last-stand-wolverine-jean-faceoff", en="In the end, Wolverine has to kill Jean", hl=["kill"]), B("before/last-stand-wolverine-stabs-jean", 0.55))
film(72, B("before/last-stand-magneto", en="This film also brings the 'cure', a drug that makes mutants human", hl=["cure"]))
film(73, B("before/last-stand-beast", name="BEAST", alias="HANK McCOY", en="Here we also meet Beast", hl=["Beast"]))
film(74, B("before/last-stand-beast-trailer", en="(More on him when we reach Doomsday)", hl=[]))
film(75, B("before/origins-wolverine-claws", film="X-MEN ORIGINS: WOLVERINE (2009)", en="Then, in 2009: X-Men Origins: Wolverine", hl=["Origins:"]))
film(76, B("before/origins-weapon-x-tank", en="Logan's past, the weapons, the secret projects…", hl=["past,"]), B("before/origins-wolverine-adamantium", 0.4), B("before/origins-wolverine-rage", 0.75))
film(77, B("before/origins-gambit-cards", name="GAMBIT", alias="REMY LEBEAU", en="Here we first meet Gambit", hl=["Gambit"]))
film(78, B("before/origins-gambit-staff", en="Remy LeBeau charges playing cards with energy and attacks", hl=["cards"]), B("before/doomsday-gambit-cards", 0.6))
film(79, B("before/dofp-sentinel-ship", film="X-MEN: DAYS OF FUTURE PAST (2014)", en="Next: Days of Future Past, 2014", hl=["Days", "of", "Future", "Past,"]))
film(80, B("before/dofp-old-xavier-magneto", en="The most important film to understand the X-Men universe", hl=["most", "important"]))
film(81, B("wolverine-long/sentinels", en="In the future, giant robots called Sentinels hunt mutants and humans", hl=["Sentinels"]), B("before/dofp-future-ships", 0.6))
film(82, B("before/dofp-wolverine-sent-back", en="Wolverine's mind is sent back to 1973…", hl=["1973…"]), B("before/dofp-wolverine-1973", 0.3),
     B("before/dofp-young-charles", 0.55, en="…to bring young Professor X and Magneto together", hl=["together"]), B("before/dofp-young-erik", 0.8))
film(83, B("before/dofp-mystique", en="Something Mystique does changes history", hl=["history"]))
anim(84, "ufTimeline", mode="dofp", times=(0.0, 0.2, 0.7), en="And a new timeline is born", hl=["new", "timeline"])
film(85, B("wolverine-long/reunion", en="Jean Grey, Cyclops and Professor X are alive again", hl=["alive"]), B("wolverine-long/mansion2", 0.5))
film(86, B("wolverine-long/wake1973", en="That's the future we see", hl=["future"]))
anim(87, "ufTimeline", mode="many", times=(0.1, 0.55, 0.8, 0.95), word="MULTIPLE TIMELINES", en="The X-Men films have multiple timelines", hl=["multiple", "timelines"])
anim(88, "ufTimeline", mode="many", times=(0.0, 0.2, 0.5, 0.75), word="CHANGE IT, AND IT BRANCHES", en="Change the past or the future, and it becomes another timeline", hl=["another"])
anim(89, "ufTimeline", mode="many", times=(0.0, 0.3, 0.55, 0.8), word="NEW TIMELINES", en="One line runs straight; every change creates a new one", hl=["new", "one"])
film(90, B("before/logan-old-logan", film="LOGAN (2017)", en="In 2017's Logan, an old Wolverine…", hl=["old"]), B("before/logan-laura", 0.4), B("wolverine-long/grave", 0.75, en="…gives his life to save a child", hl=["life"]))
film(91, B("wolverine-long/grave", en="A big chapter of Fox's X-Men world ends here", hl=["ends"]))
film(92, B("before/doomsday-cyclops-visor", en="But their story isn't over: they're coming to Doomsday", hl=["Doomsday"]), B("before/doomsday-magneto-helmet", 0.5))
anim(93, "ufTeam", title="X-MEN IN DOOMSDAY", times=(0.2, 0.32, 0.44, 0.56, 0.68), rgb="255,200,90", cards=[
    dict(media="before/doomsday-professor-x", name="PROFESSOR X"), dict(media="before/doomsday-cyclops-visor", name="CYCLOPS"), dict(media="before/doomsday-magneto-helmet", name="MAGNETO"),
    dict(media="before/doomsday-mystique", name="MYSTIQUE"), dict(media="before/last-stand-beast", name="BEAST")], en="Professor X, Cyclops, Magneto, Mystique, Beast", hl=["Doomsday"])
film(94, B("before/doomsday-gambit", en="Others may come too, a surprise; especially Wolverine", hl=["Wolverine"]), B("before/dpw-wolverine-face", 0.6))
film(95, B("before/dpw-deadpool-tva", en="Beyond these films, one more X-Men character: Deadpool", hl=["Deadpool"]))
film(96, B("before/dpw-deadpool-unmasked", name="DEADPOOL", alias="WADE WILSON", tint="255,106,92", en="Deadpool can also regenerate", hl=["regenerate"]))
film(97, B("before/dpw-deadpool-void", en="Any wound heals almost at once", hl=["heals"]))
film(98, B("before/dpw-walking-together", en="Will he be in Doomsday? We'll have to see", hl=["Doomsday?"]))
film(99, B("before/dpw-both-void", en="There's more to say about him in the next section", hl=["next"]))
film(100, B("xmen-2000-long/team", en="That's the story of the X-Men", hl=["X-Men"]))

# ═══ PART 2 · the MCU ═════════════════════════════════════════════════════
P2 = 101
anim(101, "ufTitle", "flash", media="before/avengers-ny-attack", kicker="CHAPTER 3 · EARTH-616", title="THE MARVEL CINEMATIC UNIVERSE", size=128, titleY=410, sub="2008 – 2018", subY=580,
     en="Next: the Marvel Cinematic Universe, 2008 to 2019", hl=["Marvel", "Cinematic", "Universe,"], stamp="The MCU (2008-2018)")
film(102, B("before/avengers-iron-man-flight", en="From 2008 all the way to Avengers: Doomsday…", hl=["2008"]), B("before/civil-war-teams-charge", 0.35), B("before/infinity-war-wakanda-charge", 0.6),
     B("before/doomsday-thor-steve-lineup", 0.82, en="…the movies and series of one universe", hl=["one", "universe"]))
anim(103, "ufEarths", mode="one", earths=[dict(E616, name="WHERE THE MCU HAPPENS")], en="The MCU's Earth is Earth-616", hl=["Earth-616"])
anim(104, "ufEarths", mode="split", times=(0.4,), earths=[E616, E10005], en="Earth-10005, which we saw earlier, is a different universe", hl=["different"])
anim(106, "ufEarths", mode="split", times=(0.05,), earths=[E616, E10005], en="Characters from one don't exist in the other", hl=["don't"])
film(108, B("before/avengers-team-lab", en="The MCU is the universe Marvel Studios built", hl=["Marvel", "Studios"]))
film(109, B("before/avengers-iron-man-night", en="Every hero gets his own story", hl=["own"]), B("cap1-long/cap-shield", 0.35), B("before/thor-mjolnir", 0.7))
film(110, B("before/avengers-ny-attack", en="And the central team of this world is the Avengers", hl=["Avengers"]))
film(111, B("before/avengers-team-lab", en="The Avengers: a superhero team", hl=["team"]))
anim(112, "ufVersus", times=(0.1, 0.5), crackAt=None, left=dict(media="xmen-2000-long/team", name="X-MEN", lines=["EARTH-10005"], rgb="255,200,90"),
     right=dict(media="before/avengers-ny-attack", name="AVENGERS", lines=["EARTH-616"], rgb="90,170,255"), en="Like the X-Men, but in this world: the Avengers", hl=["Avengers"])
film(113, B("ult/iron-man--suit", film="IRON MAN (2008)", en="The first MCU film: Iron Man, 2008", hl=["Iron", "Man,"]))
film(114, B("ult/iron-man--flight", en="This is where the universe begins", hl=["begins"]))
film(115, B("ult/iron-man--tony", name="TONY STARK", alias="GENIUS · BILLIONAIRE", tint="255,106,92", en="Tony Stark: a genius billionaire businessman", hl=["genius"]))
film(116, B("ult/iron-man--cave", en="Kidnapped and held captive…", hl=["Kidnapped"]), B("ult/iron-man--mark1", 0.55, en="…he builds an iron suit to save his own life", hl=["iron", "suit"]))
film(117, B("ult/iron-man--suit", en="That suit becomes the superhero Iron Man", hl=["Iron", "Man"]))
film(118, B("ult/iron-man--reactor", en="The arc reactor in his chest keeps him alive", hl=["arc", "reactor"]))
film(119, B("ult/iron-man--press", en="At the end, Tony says the famous line…", hl=["famous"], quote="I AM IRON MAN", quoteAt=0.55))
film(120, B("ult/iron-man--flight", en="That's how Iron Man begins", hl=["begins"]))
film(121, B("cap1-long/cap-hero", film="CAPTAIN AMERICA: THE FIRST AVENGER (2011)", en="The next hero: Captain America", hl=["Captain", "America"]))
film(122, B("cap1-long/steve-hope", name="STEVE ROGERS", alias="CAPTAIN AMERICA", tint="90,170,255", en="In The First Avenger we first meet Steve Rogers", hl=["Steve", "Rogers"]))
film(123, B("cap1-long/alley", en="At first he is thin and weak, no serum, nothing", hl=["weak,"]), B("cap1-long/rejected", 0.55))
film(124, B("cap1-long/serum", en="Then the super-soldier serum makes him Captain America", hl=["super-soldier"]), B("cap1-long/super-steve", 0.55))
film(125, B("cap1-long/hydra", en="His main enemy: an organisation called Hydra", hl=["Hydra"]), B("cap1-long/redskull", 0.55, name="RED SKULL", alias="HEAD OF HYDRA", tint="255,106,92"))
film(126, B("cap1-long/tesseract", en="Hydra has a mysterious blue cube: the Tesseract", hl=["Tesseract"]))
film(127, B("cap1-long/hydra-base", en="They want to destroy the world with it…", hl=["destroy"]), B("cap1-long/commandos", 0.5, en="…and Captain America fights to stop them", hl=["stop"]))
film(128, B("cap1-long/plane-arctic", en="To stop them, Steve crashes the plane into the ice", hl=["ice"]), B("cap1-long/crash", 0.6))
film(129, B("cap1-long/ice-found", en="And he stays frozen there for 70 years", hl=["70", "years"], year=dict(frm=1945, to=2011, at=0.6, len=1.8)))
film(130, B("cap1-long/peggy-cry", en="Everyone thinks he is dead: this was during the Second World War", hl=["dead:"]))
film(131, B("cap1-long/wakes", en="70 years later, in 2011, Steve wakes up: the serum kept him alive", hl=["wakes", "up:"]))
film(132, B("cap1-long/fury", en="S.H.I.E.L.D. finds him and makes him an Avenger", hl=["Avenger"]), B("cap1-long/avengers", 0.6))
film(133, B("before/thor-thor-face", film="THOR (2011)", name="THOR", alias="GOD OF THUNDER", tint="90,170,255", en="Next: Thor", hl=["Thor"]))
film(134, B("before/thor-mjolnir", en="Thor is a god", hl=["god"]))
film(135, B("before/thor-asgard", en="From Asgard: another world, not another universe", hl=["not"]))
anim(136, "ufEarths", mode="planets", times=(0.1, 0.25, 0.4, 0.55, 0.7), planets=[dict(name="EARTH", rgb="90,170,255", media="before/avengers-ny-skyline"), dict(name="ASGARD", rgb="255,200,90", media="before/thor-asgard"),
     dict(name="XANDAR", rgb="176,90,255"), dict(name="TITAN", rgb="255,106,92"), dict(name="SAKAAR", rgb="73,209,139")], en="Earth-616 has many planets, just like ours", hl=["planets,"])
anim(137, "ufEarths", mode="planets", times=(0.0, 0.0, 0.0, 0.0, 0.0), planets=[dict(name="EARTH", rgb="90,170,255", media="before/avengers-ny-skyline"), dict(name="ASGARD", rgb="255,200,90", media="before/thor-asgard"),
     dict(name="XANDAR", rgb="176,90,255"), dict(name="TITAN", rgb="255,106,92"), dict(name="SAKAAR", rgb="73,209,139")], word="EVERY UNIVERSE HAS MANY PLANETS", en="Every universe has many planets", hl=["many"])
film(138, B("before/thor-asgard-throne-hall", en="A hero from the planet Asgard. Who?", hl=["Asgard."]))
film(139, B("before/thor-mjolnir", en="Thor.", hl=["Thor."]))
film(140, B("before/thor-odin", en="Here begin the stories of Thor, Loki and Odin", hl=["Thor,", "Loki", "Odin"], name="ODIN", alias="KING OF ASGARD"))
film(141, B("before/doomsday-thor-lightning-montage", en="Thor is the god of thunder", hl=["thunder"]))
film(142, B("before/thor-loki", name="LOKI", alias="GOD OF MISCHIEF", tint="73,209,139", en="Loki is his adopted brother, the God of Mischief", hl=["Mischief"]))
film(143, B("ult/hulk--banner", name="BRUCE BANNER", alias="THE HULK", tint="73,209,139", en="Then there's Bruce Banner", hl=["Bruce", "Banner"]))
film(144, B("ult/hulk--hulk", en="After a gamma radiation experiment, he turns into the Hulk when angry", hl=["Hulk"]))
film(145, B("before/avengers-black-widow", name="BLACK WIDOW", alias="NATASHA ROMANOFF", en="Also here: Black Widow and Hawkeye", hl=["Black", "Widow", "Hawkeye"]), B("before/avengers-hawkeye", 0.5, name="HAWKEYE", alias="CLINT BARTON"))
anim(146, "ufTeam", title="THE AVENGERS · 2012", times=(0.12, 0.24, 0.36, 0.48, 0.6, 0.72), rgb="90,170,255", cards=[
    dict(media="before/avengers-iron-man-flight", name="IRON MAN"), dict(media="before/avengers-captain-america", name="CAPTAIN AMERICA"), dict(media="before/thor-thor-face", name="THOR"),
    dict(media="before/avengers-hulk", name="HULK"), dict(media="before/avengers-black-widow", name="BLACK WIDOW"), dict(media="before/avengers-hawkeye", name="HAWKEYE")],
    en="Together they become The Avengers in 2012", hl=["The", "Avengers"], stamp="The Avengers (2012)")
film(147, B("before/avengers-loki", film="THE AVENGERS (2012)", en="Loki uses the Tesseract, the weapon we saw earlier…", hl=["Tesseract,"]))
film(148, B("before/avengers-ny-attack", en="…to bring an alien invasion to New York", hl=["alien", "invasion"]))
film(149, B("before/avengers-ny-skyline", en="The Avengers team rises to stop it", hl=["stop"]), B("before/avengers-iron-man-night", 0.5))
film(150, B("before/avengers-team-lab", en="That's the story of the first Avengers film", hl=["first"]))
film(151, B("before/avengers-ny-skyline", en="And they win", hl=["win"]))
film(152, B("before/avengers-loki", en="Why did Loki turn villain? Someone sent him…", hl=["sent"]), B("before/infinity-war-thanos", 0.55, name="THANOS", alias="THE MAD TITAN", tint="176,90,255", en="…a much bigger villain: Thanos", hl=["Thanos"]))
film(153, B("before/infinity-war-thanos", en="More on him soon", hl=["soon"]))
film(154, B("before/winter-soldier-steve-face", film="CAPTAIN AMERICA: THE WINTER SOLDIER (2014)", en="Then come The Winter Soldier and, in 2015, Age of Ultron", hl=["Winter", "Soldier", "Ultron"]), B("before/ultron-ultron-first", 0.6))
film(155, B("cap1-long/bucky", en="In the first Captain America, Steve has a best friend: Bucky Barnes", hl=["Bucky", "Barnes"]))
film(156, B("cap1-long/train", en="We were shown he died", hl=["died"]))
film(157, B("before/winter-soldier-bucky-highway", name="THE WINTER SOLDIER", alias="BUCKY BARNES", tint="255,106,92", en="But he's alive: Hydra brainwashed him into the Winter Soldier", hl=["brainwashed"]), B("before/winter-soldier-steve-vs-bucky", 0.55, en="He fights Captain America, and later comes back to him", hl=["fights"]))
film(158, B("before/ultron-tony", film="AVENGERS: AGE OF ULTRON (2015)", en="In Age of Ultron, Tony and Bruce Banner create an AI: Ultron", hl=["AI:", "Ultron"]), B("before/ultron-ultron-first", 0.6, name="ULTRON", alias="ARTIFICIAL INTELLIGENCE", tint="255,106,92"))
film(159, B("before/avengers-tony-banner", en="Why? To protect humanity", hl=["protect"]))
film(160, B("before/ultron-ultron-first", en="But their mistakes lead to what?", hl=["mistakes"]))
film(161, B("before/ultron-ultron-fight", en="Ultron decides to wipe out humanity", hl=["wipe", "out"]), B("before/ultron-hulkbuster", 0.5))
film(162, B("before/ultron-wanda", name="WANDA MAXIMOFF", alias="SCARLET WITCH", tint="255,60,80", en="This film introduces Wanda Maximoff", hl=["Wanda"]))
film(163, B("before/mom-wanda-red-magic", en="A very powerful hero", hl=["powerful"]))
film(164, B("ult/ultron--vision", name="VISION", alias="AN AI WITH A BODY", tint="255,214,64", en="And here we also meet Vision", hl=["Vision"]))
film(165, B("ult/ultron--vision", en="When Ultron goes wrong, Tony's other AI becomes Vision", hl=["Vision"]))
film(166, B("before/ultron-ultron-fight", en="Together they fight Ultron and win", hl=["win"]), B("before/ultron-hulkbuster", 0.5))
anim(167, "ufStones", mode="focus", stone="mind", media="ult/stones--mind", holder="IN VISION'S FOREHEAD", holderAt=0.5, en="In Vision's forehead is the Mind Stone", hl=["Mind", "Stone"])
anim(168, "ufStones", mode="six", word="THE INFINITY STONES", times=(0.45, 0.55, 0.65, 0.74, 0.83, 0.92), en="What's the Mind Stone? There are six stones: Mind, Space, Time, Reality, Power, Soul", hl=["six", "stones:"], stamp="The six Infinity Stones")
anim(169, "ufStones", mode="six", all=True, en="Six stones in total", hl=["Six"])
film(170, B("before/infinity-war-gauntlet", en="Whoever holds all six can do anything they imagine", hl=["anything"]))
anim(171, "ufStones", mode="focus", stone="mind", media="before/infinity-war-wanda-vision", holder="VISION", holderAt=0.3, en="Of the six, the Mind Stone is in Vision's forehead", hl=["Mind", "Stone"])
anim(172, "ufStones", mode="focus", stone="mind", media="before/avengers-loki", holder="LOKI'S SCEPTRE", holderAt=0.3, path=["THE AVENGERS (2012)", "LOKI'S SCEPTRE"], times=(0.3, 0.55),
     en="It came from Loki's sceptre in The Avengers", hl=["sceptre"])
anim(173, "ufStones", mode="focus", stone="mind", media="ult/ultron--vision", holder="VISION", holderAt=0.2, path=["LOKI'S SCEPTRE", "ULTRON", "VISION"], times=(0.15, 0.4, 0.65),
     en="That's how they got it and created Vision", hl=["Vision"])
film(174, B("before/civil-war-faceoff", film="CAPTAIN AMERICA: CIVIL WAR (2016)", en="In 2016's Civil War, an agreement says governments must control the Avengers", hl=["control"]))
anim(175, "ufVersus", times=(0.05, 0.45), crackAt=None, left=dict(media="before/avengers-tony-face", name="TONY", lines=["SIGNS"], rgb="255,106,92"),
     right=dict(media="before/avengers-captain-america", name="STEVE", lines=["REFUSES"], rgb="90,170,255"), en="Tony supports it; Steve opposes it", hl=["supports", "opposes"])
film(176, B("before/civil-war-teams-charge", en="The Avengers fight each other", hl=["each", "other"]), B("before/civil-war-tony-vs-steve", 0.5))
film(177, B("before/civil-war-shield-strike", en="In the end it all gets settled", hl=["settled"]))
film(178, B("before/black-panther-suit-street", film="BLACK PANTHER (2018)", en="Then in 2018, a new film: Black Panther", hl=["Black", "Panther"]))
film(179, B("before/black-panther-wakanda-arrival", en="Black Panther is a country, and its king", hl=["king"]))
film(180, B("before/black-panther-wakanda-golden-city", en="The king of Wakanda is the Black Panther", hl=["Wakanda"]))
film(181, B("before/black-panther-wakanda-city", en="We need to know Wakanda better", hl=["Wakanda"]))
film(182, B("before/black-panther-wakanda-golden-city", en="A hidden African kingdom far ahead in technology", hl=["technology"]))
film(183, B("before/black-panther-shuri-lab", en="Its technology runs on a rare metal: vibranium", hl=["vibranium"]))
film(184, B("before/black-panther-tchalla-mask", name="T'CHALLA", alias="KING OF WAKANDA", tint="176,90,255", en="The king's name is T'Challa", hl=["T'Challa"]))
film(185, B("before/civil-war-black-panther", en="The king is called the Black Panther", hl=["Black", "Panther"]))
film(186, B("before/black-panther-shuri-lab", name="SHURI", alias="HIS BRILLIANT SISTER", tint="176,90,255", en="Shuri is his brilliant sister", hl=["Shuri"]))
film(187, B("before/doomsday-mbaku", name="M'BAKU", en="Other important characters: M'Baku, and Okoye", hl=["M'Baku,", "Okoye"]), B("before/black-panther-warrior-falls", 0.55))
anim(188, "ufEarths", mode="planets", times=(0.1, 0.1, 0.1, 0.1, 0.1), word="WAKANDA IS ON EARTH-616", planets=[dict(name="WAKANDA", rgb="176,90,255", media="before/black-panther-wakanda-golden-city"),
     dict(name="NEW YORK", rgb="90,170,255", media="before/avengers-ny-skyline")], en="Wakanda is a country in the MCU, not another universe", hl=["not"])
film(189, B("before/black-panther-wakanda-city", en="The same timeline, the same world", hl=["same"]))
film(190, B("before/infinity-war-thanos", film="AVENGERS: INFINITY WAR (2018)", en="After that comes Infinity War", hl=["Infinity", "War"]), stamp="Infinity War (2018)")
film(191, B("before/infinity-war-wakanda-charge", en="In 2018, the Avengers' biggest film yet", hl=["biggest"]))
film(192, B("before/infinity-war-thanos", en="Here we finally see Thanos as the real villain", hl=["villain"], name="THANOS", alias="THE MAD TITAN", tint="176,90,255"))
anim(193, "ufStones", mode="gauntlet", times=(0.2, 0.28, 0.36, 0.44, 0.52, 0.6), en="His goal: collect all six stones and wipe out half of all life with one snap", hl=["half"])
film(194, B("before/encore-thanos", en="He believes killing half will bring the universe balance", hl=["balance"]))
anim(195, "ufStones", mode="six", all=True, word="SIX STONES, SIX PLACES", en="Each stone was in someone else's hands", hl=["someone"])
anim(196, "ufStones", mode="six", times=(0.2, 0.3, 0.4, 0.5, 0.6, 0.7), word="WHO HAD THEM?", en="Through the stones, let's meet the characters we missed", hl=["missed"])
anim(197, "ufStones", mode="focus", stone="mind", media="ult/stones--mind", holder="VISION", holderAt=0.4, en="First, the Mind Stone: in Vision's forehead", hl=["Mind", "Stone:"])
anim(198, "ufStones", mode="focus", stone="time", media="ult/stones--time", en="Second: the Time Stone", hl=["Time", "Stone"])
anim(199, "ufStones", mode="focus", stone="time", media="ult/stones--time", holder="CONTROLS TIME", holderAt=0.3, en="A stone that can control time", hl=["time"])
film(200, B("before/infinity-war-doctor-strange", name="DOCTOR STRANGE", alias="KEEPER OF THE TIME STONE", tint="60,230,120", en="It is with Doctor Strange", hl=["Doctor", "Strange"]))
film(201, B("before/nwh-strange-sanctum", en="A supreme sorcerer", hl=["sorcerer"]))
anim(202, "ufStones", mode="focus", stone="power", media="ult/stones--power", en="Next, the Power Stone", hl=["Power", "Stone"])
film(203, B("ult/gotg--team", name="GUARDIANS OF THE GALAXY", alias="A TEAM IN SPACE", tint="176,90,255", en="The Guardians of the Galaxy: a team in space, in this same universe", hl=["Guardians"]), B("before/gotg3-star-lord", 0.6))
anim(204, "ufStones", mode="focus", stone="power", media="ult/stones--power", holder="THE GUARDIANS", holderAt=0.2, path=["THE GUARDIANS", "XANDAR (NOVA CORPS)"], times=(0.25, 0.6),
     en="They had it, and gave it to others to keep safe", hl=["keep", "safe"])
anim(205, "ufStones", mode="focus", stone="space", media="ult/stones--space", en="Then the Space Stone", hl=["Space", "Stone"])
anim(206, "ufStones", mode="focus", stone="space", media="ult/stones--space", holder="THE TESSERACT", holderAt=0.3, en="The Space Stone we later see with the Avengers", hl=["Space"])
anim(207, "ufStones", mode="focus", stone="space", media="cap1-long/tesseract", holder="INSIDE THE TESSERACT", holderAt=0.2, path=["CAPTAIN AMERICA (2011)", "THE TESSERACT"], times=(0.3, 0.6),
     en="It was inside the Tesseract from the first Captain America film", hl=["Tesseract"])
anim(208, "ufStones", mode="focus", stone="space", media="before/infinity-war-loki-tesseract", holder="LOKI", holderAt=0.2, path=["TESSERACT", "ASGARD", "LOKI"], times=(0.1, 0.35, 0.65),
     en="Later it reached Asgard, and through Asgard, Loki", hl=["Loki"])
anim(209, "ufStones", mode="focus", stone="reality", media="ult/stones--reality", en="Next: the Reality Stone", hl=["Reality", "Stone"])
anim(210, "ufStones", mode="focus", stone="reality", media="ult/stones--reality", holder="THE AETHER", holderAt=0.3, path=["THOR: THE DARK WORLD (2013)"], times=(0.4,),
     en="We first see it in a Thor film", hl=["Thor"])
anim(211, "ufStones", mode="focus", stone="reality", media="ult/stones--reality", holder="GIVEN AWAY TO KEEP", holderAt=0.2, path=["ASGARD", "THE COLLECTOR"], times=(0.3, 0.6),
     en="It too was given to someone else to keep", hl=["keep"])
anim(212, "ufStones", mode="focus", stone="soul", media="ult/stones--soul", en="And the last stone: the Soul Stone", hl=["Soul", "Stone"])
anim(213, "ufStones", mode="focus", stone="soul", media="ult/stones--soul", holder="ON VORMIR", holderAt=0.3, en="The Soul Stone is on a place called Vormir", hl=["Vormir"])
anim(214, "ufStones", mode="focus", stone="soul", media="ult/stones--soul", holder="A SACRIFICE", holderAt=0.5, path=["VORMIR", "SACRIFICE WHAT YOU LOVE"], times=(0.4, 0.7),
     en="To get it, you must sacrifice someone you love", hl=["sacrifice"])
anim(215, "ufStones", mode="gauntlet", times=(0.05, 0.13, 0.21, 0.29, 0.37, 0.45), en="In the end Thanos gets all six stones and wipes out half the universe", hl=["half"])

if 119 in C: scene("iron", "ult/sc-iron-man", "audio/ult/sc-iron-man.wav", nxt(119) - 0.12, json.load(open(os.path.join(ROOT, "public/audio/ult/sc-iron-man.json")))["len"] if os.path.exists(os.path.join(ROOT, "public/audio/ult/sc-iron-man.json")) else 0,
                       json.load(open(os.path.join(ROOT, "public/audio/ult/sc-iron-man.json")))["subs"] if os.path.exists(os.path.join(ROOT, "public/audio/ult/sc-iron-man.json")) else [])
card("speed", C[10] - 0.12, 4.6, dict(scene="ufSpeed", props=dict(media="before/doomsday-doom-hall"), transition="dissolve"))
scene("snap", "ult/sc-snap", "audio/ult/sc-snap.wav", TAKE_END, 15.5, [(0.5, 2.4, "You…", "THANOS"), (3.0, 5.2, "…you should've…", "THANOS"), (9.0, 11.4, "…gone for the head.", "THANOS")])

END_CARDS = [(4.0, dict(scene="ufSnap", props=dict(snapAt=0.3, word="HALF OF ALL LIFE", en="Half of all life… gone", hl=["gone"]), narration="", transition="dissolve"))]
build("p1", LINES[0], P2, [("start", "void", 0.0), (32, "summon", 0.0), (79, "emergent", 20.0)], [])
build("p2", P2, None, [("start", "endure", 0.0), (154, "march", 0.0), (190, "jugg", 0.0)], END_CARDS)
finish()
