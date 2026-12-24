#!/usr/bin/env python3
"""Avengers Doomsday Ultimate — Part 2 recording (after the snap → Endgame → Multiverse Saga → Three Worlds → outro).

  python3 -I scripts/doomsday/build-dd-ultimate-2.py

Take: public/audio/narration-dd-ultimate-2.wav = the user's cleaned Part 2 recording (recordings/dd-ultimate-p2-edited.wav,
polished with --clean-only --df --dry) with every pause capped at 0.25 s (pace_voice --cap=0.25 --tempo=1.0, splice only).
Line starts (paced take seconds, keyed by docs/script-dd-ultimate-p2.txt line numbers) are in scripts/doomsday/cuts-dd-ultimate-2.json.
Stories: dd-ultimate-p3 (lines 1-183) and dd-ultimate-p4 (184-374 + end screen). Part 1's builder makes p1/p2.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ["ULT_TAKE"] = "2"
from ult_lib import *  # noqa: F401,F403

E616 = dict(id="EARTH-616", name="THE MCU", media="before/avengers-ny-attack", rgb="90,170,255")
E10005 = dict(id="EARTH-10005", name="FOX X-MEN", media="xmen-2000-long/team", rgb="255,200,90")
E828 = dict(id="EARTH-828", name="FANTASTIC FOUR", media="before/f4-four-street", rgb="255,106,92")

# ═══ after the snap: characters we skipped ═══════════════════════════════
film(1, B("before/infinity-war-wakanda-charge", en="So in Infinity War, they all turn to dust", hl=["dust"]), B("ult/stones--soul", 0.55, gray=0.6), stamp="Characters we skipped")
film(2, B("before/infinity-war-gauntlet", en="There are a few characters we haven't talked about yet", hl=["few", "characters"]))
film(3, B("before/fatws-sam-flying", name="SAM WILSON", alias="THE FALCON", tint="90,170,255", en="First: Sam Wilson, the Falcon", hl=["Sam", "Wilson,"]))
film(4, B("before/winter-soldier-helicarrier-crash", film="CAPTAIN AMERICA: THE WINTER SOLDIER (2014)", en="We first meet him in The Winter Soldier", hl=["Winter", "Soldier"]))
film(5, B("before/fatws-sam-plane-suit", en="He's no super soldier, but he flies with wings he built himself", hl=["wings"]), B("before/bnw-sam-wings-face", 0.55))
film(6, B("before/ant-man-scott-helmet-open", name="SCOTT LANG", alias="ANT-MAN", tint="255,106,92", en="Second: Ant-Man, Scott Lang", hl=["Ant-Man,"]))
film(7, B("before/ant-man-shrinks", en="He can shrink very small, or grow very big", hl=["small,", "big"]), B("before/ant-man-toy-train", 0.5))
film(8, B("before/ant-man-suit", en="He uses a suit: the Ant-Man suit", hl=["suit"]))
film(9, B("before/ant-man-hank-pym", name="HANK PYM", alias="CREATOR OF THE SUIT", tint="255,106,92", en="It was invented by another character: Hank Pym", hl=["Hank", "Pym"]))
film(10, B("before/ant-man-shrunk-run", en="With Pym's suit, Scott Lang shrinks and grows", hl=["shrinks", "grows"]), B("before/ant-man-scott-face", 0.6))
film(11, B("cap1-long/peggy", name="PEGGY CARTER", alias="AGENT · CAPTAIN AMERICA'S LOVE", tint="255,200,90", en="Another one we skipped: Peggy Carter", hl=["Peggy", "Carter"]))
film(12, B("cap1-long/peggy-radio", film="CAPTAIN AMERICA: THE FIRST AVENGER (2011)", en="In The First Avenger, she is Steve Rogers' love interest", hl=["love", "interest"]), B("cap1-long/peggy-cry", 0.6))
film(13, B("before/doomsday-steve-peggy-home", en="And as Captain Carter, she's a major character too", hl=["Captain", "Carter,"]))
film(14, B("before/infinity-war-thanos", en="So this many people die in Infinity War", hl=["die"]))
film(15, B("before/infinity-war-wanda-vision", en="Half of everyone goes, but the main Avengers survive", hl=["survive"]), B("before/endgame-steve-face", 0.5))
film(16, B("before/ant-man-shrinks", en="Meanwhile Scott Lang gets stuck in a place called the Quantum Realm", hl=["Quantum", "Realm"]), B("before/quantumania-quantum-realm-landscape", 0.55))
anim(17, "ufQuantum", times=(0.02, 0.22, 0.45, 0.7), en="The Quantum Realm: a space smaller than an atom", hl=["smaller", "atom"])
film(18, B("before/quantumania-quantum-realm-vista", en="He is trapped in that tiny space", hl=["trapped"]))
film(19, B("before/ant-man-scott-face", film="ANT-MAN AND THE WASP (2018)", en="That happens in Ant-Man and the Wasp", hl=["Ant-Man", "Wasp"]))

# ═══ Endgame ══════════════════════════════════════════════════════════════
anim(20, "ufTitle", "flash", media="before/encore-cap-leads-charge", kicker="AVENGERS: ENDGAME (2019)", title="THE TIME HEIST", size=170, titleY=400, sub="UNDO THE SNAP", subY=610,
     en="Then comes Avengers: Endgame", hl=["Endgame"], stamp="Endgame: the time heist")
film(21, B("before/endgame-thor-face", en="Its main story starts five years later", hl=["five", "years"], year=dict(frm=2018, to=2023, at=0.4, len=1.6)))
film(22, B("before/endgame-scott-lang-house", en="Back from the Quantum Realm, Scott Lang gives the Avengers the idea of time travel", hl=["time", "travel"]), B("before/endgame-white-suits", 0.5))
anim(23, "ufTimeline", mode="graph", times=(0.15, 0.3), word="THE PLAN", marks=[dict(x=520, label="2012"), dict(x=860, label="2014"), dict(x=1560, label="2023")],
     arcs=[dict(**{"from": 1560, "to": 520, "at": 0.0}), dict(**{"from": 1560, "to": 860, "at": 0.0})], branches=[],
     en="Go to the past, collect the stones, bring them to the present and bring everyone back", hl=["stones,", "everyone", "back"])
anim(24, "ufStones", mode="six", times=(0.05, 0.15, 0.25, 0.35, 0.45, 0.55), all=True, word="THE TIME HEIST", en="That's the time heist", hl=["time", "heist"])
film(25, B("before/endgame-white-suits", en="On this trip, two important things happen", hl=["two"]))
film(26, B("before/infinity-war-loki-tesseract", en="One: in 2012, Loki escapes with the Tesseract", hl=["Loki", "escapes"]))
film(27, B("before/avengers-loki", film="THE AVENGERS (2012)", en="They travel to 2012, the time of the first Avengers film, where Loki was", hl=["2012,"]))
anim(28, "ufTimeline", mode="graph", marks=[dict(x=520, label="2012"), dict(x=1560, label="2023")], arcs=[dict(**{"from": 1560, "to": 520, "at": 0.0})],
     branches=[dict(x=520, at=0.0, label="LOKI ESCAPES", rgb="73,209,139", media="before/avengers-loki")], times=(0.1, 0.4),
     en="The defeated Loki grabs the Tesseract and escapes from the Avengers", hl=["escapes"])
film(29, B("before/loki-s1-tva-arrest", film="LOKI (2021)", en="That is where the Loki series begins", hl=["Loki", "series"]))
film(30, B("ult/stones--soul", en="Two: to get the Soul Stone, Natasha, our Black Widow, gives her life", hl=["gives", "her", "life"]), B("before/endgame-natasha-range", 0.55))
film(31, B("before/endgame-white-suits", en="In the end Hulk snaps and brings back everyone Thanos erased", hl=["Hulk", "snaps"]), B("before/infinity-war-gauntlet", 0.45))
film(32, B("before/encore-thanos", en="But an older Thanos travels through time and brings his army to the present", hl=["army"]), B("before/encore-portals-army", 0.6))
film(33, B("before/encore-portals-army", en="Everyone who came back and the Avengers' army fight together", hl=["fight", "together"]), B("before/encore-cap-leads-charge", 0.35), B("before/encore-spider-man-portal", 0.7))
film(34, B("before/encore-tony-snap", en="Finally Tony Stark uses the stones and wipes out Thanos's army", hl=["Tony", "Stark"], flash=True))
film(35, B("before/endgame-tony-adrift", gray=0.5, en="But Tony Stark dies", hl=["dies"]))
film(36, B("before/encore-steve-time-platform", en="Steve Rogers goes back in time to return the stones", hl=["return"]))
film(37, B("ult/stones--time", en="Taking anything from the past, especially the stones, causes huge problems", hl=["huge", "problems"]))
anim(38, "ufStones", mode="six", times=(0.05, 0.12, 0.19, 0.26, 0.33, 0.4), word="PUT THEM BACK", en="So the stones must go back to the timelines they came from", hl=["back"])
anim(39, "ufTimeline", mode="graph", marks=[dict(x=520, label="2012"), dict(x=860, label="2014"), dict(x=1560, label="2023")],
     arcs=[dict(**{"from": 520, "to": 1560, "at": 0.0}), dict(**{"from": 860, "to": 1560, "at": 0.0})], branches=[],
     times=(0.4, 0.7), en="They took them from many timelines: 2012, 2014", hl=["2012,", "2014"])
anim(40, "ufTimeline", mode="graph", marks=[dict(x=420, label="1945"), dict(x=1560, label="2023")], arcs=[dict(**{"from": 1560, "to": 420, "at": 0.0})],
     branches=[dict(x=420, at=0.0, label="STEVE STAYS WITH PEGGY", rgb="255,200,90", media="cap1-long/peggy")], times=(0.2, 0.55),
     en="Steve returns the stones, but decides to live a life with Peggy Carter", hl=["Peggy", "Carter"])
film(41, B("before/doomsday-steve-teaser-face", en="The one who comes back to the present is an old Steve", hl=["old", "Steve"]))
film(42, B("before/bnw-sam-shield-landing", en="He hands his shield to Sam Wilson, the Falcon", hl=["shield"]), B("before/fatws-sam-cap-banner", 0.6))
film(43, B("before/encore-cap-leads-charge", en="This is where the Infinity Saga ends", hl=["Infinity", "Saga"]))
film(44, B("before/mom-universe-gap", en="But that ending is the background of the multiverse problem to come", hl=["multiverse"]))

# ═══ PART 3 · the Multiverse Saga ════════════════════════════════════════
anim(45, "ufTitle", "flash", media="before/mom-multiverse-fall", kicker="PART THREE", title="THE MULTIVERSE SAGA", size=160, titleY=400, sub="AND THE THIRD WORLD", subY=600,
     en="On to the next part: Part Three, the Multiverse Saga and the third world", hl=["Part", "Three,"], stamp="Part 3: the Multiverse Saga")
film(46, B("before/wandavision-town-arrival", film="WANDAVISION (2021)", en="Here Marvel brings many series into this universe, starting with WandaVision", hl=["series"]), stamp="WandaVision")
film(47, B("before/wandavision-couch-bw", en="The first of those series is WandaVision", hl=["WandaVision"]))
film(48, B("before/infinity-war-wanda-vision", en="Vision dies in Infinity War", hl=["dies"]))
film(49, B("ult/stones--mind", en="Thanos takes the stone from Vision's head", hl=["stone"]))
film(50, B("before/wandavision-vision-night-face", gray=0.6, en="And so Vision dies", hl=["Vision"]))
film(51, B("before/wandavision-wanda-dinner", en="Unable to bear the grief, Wanda turns the whole town of Westview into an artificial reality", hl=["Westview"]), B("before/wandavision-vision-over-town", 0.55))
film(52, B("before/wandavision-wanda-vision-70s", en="To live a life with Vision, she creates the Vision in her own mind", hl=["creates"]), B("before/wandavision-vision-dinner", 0.55))
film(53, B("before/wandavision-kitchen", en="Wanda has two children there: Tommy and Billy", hl=["Tommy", "Billy"]))
film(54, B("before/wandavision-wedding-dip", en="In the end Wanda ends that reality, after a lot of trouble", hl=["ends"]))
film(55, B("before/mom-wanda-red-magic", en="But her power becomes more dangerous", hl=["dangerous"]))
film(56, B("before/mom-scarlet-witch-face", name="THE SCARLET WITCH", alias="WANDA MAXIMOFF", tint="255,70,80", en="That's how she becomes the Scarlet Witch", hl=["Scarlet", "Witch"]))
film(57, B("before/fatws-sam-shield-throw", film="THE FALCON AND THE WINTER SOLDIER (2021)", en="Around this time Sam Wilson accepts the shield and becomes Captain America", hl=["Captain", "America"]), B("before/bnw-sam-shield-throw", 0.55), stamp="Sam, Bucky and Black Widow")
film(58, B("before/fatws-sam-bucky-therapy", name="BUCKY BARNES", alias="STEVE'S OLD FRIEND", tint="174,183,178", en="Bucky Barnes, the first Captain America Steve Rogers' friend, is with him too", hl=["Bucky", "Barnes,"]))
film(59, B("before/black-widow-natasha-field", film="BLACK WIDOW (2021)", en="Meanwhile Black Widow gets her own movie", hl=["Black", "Widow"]))
film(60, B("before/black-widow-natasha-laughing", en="Black Widow has already died", hl=["died"]))
film(61, B("before/black-widow-yelena-natasha-car", en="Black Widow is a title, a position", hl=["position"]))
film(62, B("before/black-widow-yelena-table", name="YELENA BELOVA", alias="THE NEW BLACK WIDOW", tint="174,183,178", en="Natasha died; her sister Yelena Belova becomes the next Black Widow", hl=["Yelena", "Belova"]))
film(63, B("before/black-widow-alexei-family-table", name="RED GUARDIAN", alias="ALEXEI · YELENA'S FATHER", tint="255,70,80", en="Her father figure, the Red Guardian, appears too", hl=["Red", "Guardian,"]), B("before/black-widow-red-guardian-fight", 0.6))
film(64, B("before/doomsday-yelena", en="These characters are major Doomsday characters; we'll talk about them later", hl=["Doomsday"]))

# ── Loki ─────────────────────────────────────────────────────────────────
film(65, B("before/loki-s1-tva-atrium", film="LOKI (2021-2023)", en="Next comes Loki and the multiverse concept", hl=["multiverse"]), stamp="Loki and the TVA")
film(66, B("before/loki-s1-tva-arrest", en="The Loki series begins when the TVA catches the Loki who escaped with the Tesseract", hl=["TVA"]))
film(67, B("before/loki-s1-tva-hall", en="TVA means Time Variance Authority", hl=["Time", "Variance", "Authority"]))
film(68, B("before/loki-s1-tva-escort", en="An organisation that protects the timeline", hl=["protects"]))
film(69, B("before/loki-s1-mobius", name="MOBIUS", alias="TVA AGENT", tint="255,190,70", en="There Loki meets Mobius and Sylvie", hl=["Mobius", "Sylvie"]), B("before/loki-s2-sylvie-door", 0.55, name="SYLVIE", alias="A LOKI VARIANT", tint="73,209,139"))
film(70, B("before/loki-s2-sylvie-door", en="Sylvie is a Loki from elsewhere in the multiverse: remember, there are many universes", hl=["many", "universes"]))
film(71, B("before/loki-s1-timeline-branch", en="In another universe, Loki was born a woman", hl=["woman"]))
film(72, B("before/loki-s2-sylvie-door", en="That female Loki is Sylvie", hl=["Sylvie"]))
film(73, B("before/loki-s1-loki-mobius-projector", en="There he meets his own variant", hl=["variant"]))
anim(74, "ufTimeline", mode="sacred", times=(0.3, 0.5, 0.7, 0.9), en="The TVA says there must be only one Sacred Timeline", hl=["one", "Sacred", "Timeline"])
anim(75, "ufTimeline", mode="sacred", times=(0.1, 0.3, 0.5, 0.7), en="If a mistake creates a new branch, that becomes another timeline", hl=["branch,"])
anim(76, "ufTimeline", mode="sacred", times=(0.05, 0.25, 0.45, 0.65), en="To stop that, any new branch is wiped out completely: it's pruned", hl=["pruned"])
film(77, B("before/loki-s1-loki-mobius-tva-city", en="Only that way does the universe stay in balance, says the TVA", hl=["balance,"]))
anim(78, "ufTimeline", mode="burst", times=(0.35,), en="But with the death of He Who Remains, the timeline breaks into many branches", hl=["many", "branches"])
film(79, B("before/loki-s2-hwr-mural", name="HE WHO REMAINS", alias="A KANG VARIANT", tint="200,140,255", en="He Who Remains was a variant of Kang: Marvel's planned next big villain, before Doomsday", hl=["Kang:"]), B("before/quantumania-kang-reveal", 0.6))
film(80, B("before/quantumania-kang-empire", en="Across the multiverse there were many Kang the Conquerors", hl=["Kang", "Conquerors"]))
film(81, B("before/quantumania-kang-walks", en="But Marvel dropped that film, after the actor's court cases", hl=["dropped"]))
film(82, B("before/doomsday-doom-throne", en="That's how they arrived at the Doomsday plan", hl=["Doomsday"]))
anim(83, "ufTimeline", mode="burst", times=(0.15,), cause="HE WHO REMAINS KILLED", word="MULTIVERSE IN CHAOS", en="Killing this TVA variant throws the whole multiverse into chaos", hl=["chaos"])
anim(84, "ufEarths", mode="field", word="ALTERNATE UNIVERSES", wordAt=0.6, earths=[dict(id="", name="", media="", rgb="90,170,255")], en="Not one universe: the doors open to many alternate universes", hl=["many"])
film(85, B("before/loki-s2-ob-workshop", film="LOKI SEASON 2 (2023)", en="Loki Season Two continues the story", hl=["Season", "Two"]))
film(86, B("before/loki-s2-loki-time-slip", en="To stop the timelines being destroyed, Loki sacrifices his own life", hl=["sacrifices"]), B("before/loki-s2-temporal-loom", 0.55))
anim(87, "ufTimeline", mode="tree", times=(0.05,), media="before/loki-s2-loki-automat", word="HOLDING THE TIMELINES", en="He stays in a position, holding every timeline together", hl=["every", "timeline"])
anim(88, "ufTimeline", mode="tree", times=(0.0,), media="before/loki-s2-loki-automat", word="GOD OF STORIES", en="From God of Mischief, Loki becomes the God of Stories", hl=["God", "of", "Stories"])
film(89, B("before/loki-s2-loki-mobius-tux", en="Loki's character journey is brilliant", hl=["brilliant"]))
film(90, B("before/avengers-loki", gray=0.3, en="It starts as a villain arc and is now a hero arc", hl=["villain", "hero"]), B("before/loki-s2-loki-automat", 0.5))
film(91, B("before/doomsday-loki", en="His role could be very important in Doomsday", hl=["important"]))

# ── Shang-Chi, No Way Home, Multiverse of Madness ───────────────────────
film(92, B("before/shang-chi-shang-chi-wakes", name="SHANG-CHI", alias="MASTER OF THE TEN RINGS", tint="255,190,70", film="SHANG-CHI (2021)", en="Another character: Shang-Chi", hl=["Shang-Chi"]), stamp="Shang-Chi and the Ten Rings")
film(93, B("before/shang-chi-wenwu-and-son", en="Shang-Chi takes the powerful Ten Rings from his father", hl=["Ten", "Rings"]), B("before/shang-chi-wenwu-rings-battle", 0.55))
film(94, B("before/shang-chi-ten-rings-arm", en="Ten rings", hl=["Ten"]))
film(95, B("before/shang-chi-rings-attack", en="With them, he gets a lot of power", hl=["power"]))
film(96, B("before/shang-chi-rings-duel", en="In a post-credit scene, the rings send out a mysterious signal", hl=["mysterious", "signal"]))
film(97, B("before/doomsday-shang-chi", en="What it means is still not clear; maybe Doomsday will answer it", hl=["Doomsday"]))
film(98, B("before/nwh-strange-sanctum", film="SPIDER-MAN: NO WAY HOME (2021)", en="Also in 2021 comes Spider-Man: No Way Home", hl=["No", "Way", "Home"]), stamp="No Way Home")
film(99, B("before/nwh-spell-goes-wrong", en="A spell by Doctor Strange goes wrong, and people from other universes enter the MCU", hl=["spell", "wrong,"]), B("before/nwh-sky-cracking", 0.55))
film(100, B("before/nwh-doc-ock-arrives", en="Characters from other universes come into the MCU", hl=["other", "universes"]))
anim(101, "ufEarths", mode="cross", times=(0.3, 0.6), earths=[E616, dict(id="TOBEY MAGUIRE'S WORLD", name="", media="before/nwh-doc-ock-arrives", rgb="255,200,90", chips=[dict(media="before/nwh-doc-ock-arrives", name="DOC OCK")]),
     dict(id="ANDREW GARFIELD'S WORLD", name="", media="before/nwh-pumpkin-bomb", rgb="200,140,255")], en="The older Spider-Man films, like Tobey Maguire's from 2002, were other universes", hl=["other", "universes"])
anim(102, "ufEarths", mode="cross", times=(0.2, 0.5), earths=[E616, dict(id="TOBEY MAGUIRE'S WORLD", name="", media="before/nwh-doc-ock-arrives", rgb="255,200,90", chips=[dict(media="before/nwh-pumpkin-bomb", name="GOBLIN")]),
     dict(id="ANDREW GARFIELD'S WORLD", name="", media="before/nwh-mirror-dimension", rgb="200,140,255")], en="They are all separate universes", hl=["separate"])
anim(103, "ufEarths", mode="split", times=(0.4,), earths=[dict(id="TOBEY'S UNIVERSE", name="SPIDER-MAN (2002)", media="before/nwh-doc-ock-arrives", rgb="255,200,90"), dict(id="ANDREW'S UNIVERSE", name="THE AMAZING SPIDER-MAN (2012)", media="before/nwh-mirror-dimension", rgb="200,140,255")],
     en="Tobey Maguire's Spider-Man is one universe; Andrew Garfield's is another", hl=["another"])
film(104, B("before/nwh-sky-cracking", en="People from those worlds come over here", hl=["come"]))
film(105, B("before/nwh-strange-astral-push", en="A real multiverse crossover happens", hl=["crossover"]))
film(106, B("before/nwh-peter-rain", en="In the end the whole world forgets Peter Parker, because of this multiverse problem", hl=["forgets"]))
film(107, B("before/mom-kamar-taj-cloud", film="DOCTOR STRANGE IN THE MULTIVERSE OF MADNESS (2022)", en="Next comes Multiverse of Madness", hl=["Multiverse", "of", "Madness"]), stamp="Multiverse of Madness: incursions")
film(108, B("before/mom-strange-overgrown-city", en="The second Doctor Strange film: Doctor Strange in the Multiverse of Madness", hl=["Doctor", "Strange"]))
film(109, B("before/mom-universe-gap", en="It introduces a concept directly tied to Doomsday: the incursion", hl=["incursion"]))
anim(110, "ufEarths", mode="incursion", times=(0.45, 0.75), earths=[dict(id="UNIVERSE A", name="", media="before/avengers-ny-skyline", rgb="90,170,255"), dict(id="UNIVERSE B", name="", media="before/mom-strange-overgrown-city", rgb="255,106,92")],
     en="When one universe collides with another, both worlds are destroyed", hl=["collides", "destroyed"])
anim(111, "ufEarths", mode="incursion", times=(0.15, 0.5), earths=[dict(id="UNIVERSE A", name="", media="before/avengers-ny-skyline", rgb="90,170,255"), dict(id="UNIVERSE B", name="", media="before/mom-strange-overgrown-city", rgb="255,106,92")],
     en="That's called an incursion", hl=["incursion"])
film(112, B("before/mom-multiverse-fall", en="It happens when there is more interference in the multiverse", hl=["interference"]))
film(113, B("before/mom-strange-meets-sinister", en="Like travelling from one universe to another, or problems like that", hl=["travelling"]))
film(114, B("before/mom-scarlet-witch-meditating", en="In this film, Wanda goes to other universes to find her children", hl=["children"]))
film(115, B("before/wandavision-town-arrival", en="Remember, Wanda created a reality in Westview", hl=["Westview"]))
film(116, B("before/wandavision-kitchen", en="She had children there", hl=["children"]))
film(117, B("before/mom-scarlet-witch-face", en="Looking into other universes, Wanda sees she has children there", hl=["children"]))
film(118, B("before/mom-wanda-red-magic", en="Her plan: bring those children into her universe", hl=["plan:"]))
film(119, B("before/mom-multiverse-fall", name="AMERICA CHAVEZ", alias="TRAVELS BETWEEN UNIVERSES", tint="90,170,255", en="There's a girl, America Chavez, who can travel between universes", hl=["America", "Chavez,"]))
film(120, B("before/mom-universe-gap", en="She can travel to other universes easily", hl=["easily"]))
film(121, B("before/mom-scarlet-witch-meditating", en="Wanda plans to use her to bring the children", hl=["use", "her"]))
film(122, B("before/mom-wanda-strange-orchard", en="So what happens to Wanda in the end?", hl=["end?"]))
film(123, B("before/mom-strange-illuminati-cuffs", en="She is defeated; Doctor Strange defeats her", hl=["defeated;"]))
film(124, B("before/mom-kamar-taj-cloud", en="Wanda brings a mountain down on herself, ready to die", hl=["mountain"]))
film(125, B("before/mom-strange-illuminati-cuffs", en="We also see a Professor X and a Reed Richards from another universe in this film", hl=["Professor", "X", "Reed", "Richards"]))
anim(126, "ufEarths", mode="split", times=(0.3,), earths=[dict(id="EARTH-838", name="MULTIVERSE OF MADNESS", media="before/mom-strange-illuminati-cuffs", rgb="200,140,255"), dict(E10005, name="DOOMSDAY'S X-MEN")],
     en="But they are not Doomsday's Fox X-Men or Fantastic Four: that's a different universe", hl=["different", "universe"])
film(127, B("before/mom-strange-overgrown-city", en="In the end, Clea says Strange caused an incursion", hl=["Clea"]))
film(128, B("before/mom-universe-gap", name="CLEA", alias="POST-CREDIT SCENE", tint="200,140,255", en="In the post-credit scene, a character named Clea appears", hl=["Clea"]))
film(129, B("before/mom-strange-overgrown-city", en="She says: because you went to other universes, there's an incursion; come with me to fix it", hl=["incursion;"]))
film(130, B("before/mom-strange-meets-sinister", en="So Doctor Strange goes to face the consequences", hl=["consequences"]))
anim(131, "ufEarths", mode="incursion", times=(0.3, 0.6), word="THE KEY TO DOOMSDAY", after="INCURSIONS", earths=[dict(id="", name="", media="before/avengers-ny-skyline", rgb="90,170,255"), dict(id="", name="", media="before/mom-strange-overgrown-city", rgb="255,106,92")],
     en="The incursion is the most important idea to understand Doomsday's multiverse conflict", hl=["most", "important"])

# ── Wakanda Forever ───────────────────────────────────────────────────────
film(132, B("before/wakanda-forever-funeral-white", film="BLACK PANTHER: WAKANDA FOREVER (2022)", en="The next film is Black Panther: Wakanda Forever", hl=["Wakanda", "Forever"]), stamp="Wakanda Forever")
film(133, B("before/black-panther-wakanda-golden-city", en="Black Panther is the hero, and Wakanda is his country", hl=["Wakanda"]))
film(134, B("before/wakanda-forever-tchalla-mural", en="In Wakanda Forever, the character T'Challa dies", hl=["T'Challa"]))
film(135, B("before/black-panther-tchalla-mask", en="Because the actor really died, in real life", hl=["real", "life"]))
film(136, B("before/wakanda-forever-funeral-dance", en="So they had to change the character's story", hl=["change"]))
film(137, B("before/wakanda-forever-funeral-white", en="So T'Challa is gone", hl=["gone"]))
film(138, B("before/doomsday-shuri-black-panther", name="SHURI", alias="THE NEW BLACK PANTHER", tint="200,140,255", en="His sister Shuri becomes the new Black Panther", hl=["Shuri"]))
film(139, B("before/wakanda-forever-talokan-underwater", en="Here we see an underwater civilisation called Talokan", hl=["Talokan"]))
film(140, B("before/wakanda-forever-namor-throne", name="NAMOR", alias="RULER OF TALOKAN", tint="60,200,190", en="Its ruler is Namor", hl=["Namor"]))
film(141, B("before/wakanda-forever-namor-rises", en="Namor is a mutant", hl=["mutant"]))
film(142, B("before/wakanda-forever-namor-attacks-wakanda", en="Wakanda and Talokan go to war", hl=["war"]))
film(143, B("before/wakanda-forever-namor-ramonda-beach", en="But in the end they make an agreement", hl=["agreement"]))
anim(144, "ufEarths", mode="planets", times=(0.3, 0.5, 0.7), word="SAME UNIVERSE · EARTH-616", planets=[dict(name="WAKANDA", rgb="200,140,255", media="before/black-panther-wakanda-golden-city"), dict(name="TALOKAN", rgb="60,200,190", media="before/wakanda-forever-talokan-underwater"), dict(name="NEW YORK", rgb="90,170,255", media="before/avengers-ny-skyline")],
     en="Important: Wakanda and Talokan are not different universes, just two nations in the MCU", hl=["not", "different", "universes,"])
film(145, B("before/black-panther-wakanda-city", en="Both nations have vibranium and are in the same world", hl=["vibranium"]))
film(146, B("before/wakanda-forever-talokan-sun", en="Talokan is just underwater: its people live beneath the sea", hl=["underwater:"]))

# ── Quantumania, The Marvels ──────────────────────────────────────────────
film(147, B("before/quantumania-family-suits", film="ANT-MAN AND THE WASP: QUANTUMANIA (2023)", en="Then in 2023 comes Ant-Man and the Wasp: Quantumania", hl=["Quantumania"]), stamp="Quantumania and The Marvels")
film(148, B("before/quantumania-kang-vs-scott", en="Scott Lang and his family face Kang the Conqueror in the Quantum Realm", hl=["Kang"]))
film(149, B("before/quantumania-kang-reveal", en="Marvel was once building Kang as the major villain", hl=["major", "villain"]))
film(150, B("before/doomsday-doom-mask-profile", en="But later Marvel shifted its focus to Doctor Doom", hl=["Doctor", "Doom"]))
film(151, B("before/quantumania-kang-city-view", en="So Kang's full story is not essential for Doomsday", hl=["not", "essential"]))
film(152, B("before/marvels-trio-walk-fight", film="THE MARVELS (2023)", en="Also in 2023 comes The Marvels", hl=["The", "Marvels"]))
anim(153, "ufTeam", title="THE MARVELS", times=(0.35, 0.55, 0.75), rgb="255,190,70", cards=[dict(media="before/marvels-carol-house", name="CAPTAIN MARVEL"), dict(media="before/marvels-monica-rambeau", name="MONICA RAMBEAU"), dict(media="before/ms-marvel-costume-smile", name="MS. MARVEL")],
     en="More characters we skipped: Captain Marvel, Monica Rambeau and Ms. Marvel", hl=["Captain", "Marvel,", "Monica", "Ms."])
film(154, B("before/marvels-carol-space-close", name="CAPTAIN MARVEL", alias="CAROL DANVERS", tint="255,190,70", en="Captain Marvel has Superman-level power", hl=["Superman-level"]))
film(155, B("before/marvels-monica-rambeau", name="MONICA RAMBEAU", tint="90,170,255", en="Monica Rambeau has powers too; she got them in WandaVision", hl=["WandaVision"]))
film(156, B("before/ms-marvel-kamala-room", name="MS. MARVEL", alias="KAMALA KHAN", tint="200,140,255", en="Ms. Marvel is a character with Pakistani roots", hl=["Pakistani"]), B("before/ms-marvel-flying-purple", 0.6))
film(157, B("before/marvels-trio-walk-fight", en="All of them have powers", hl=["powers"]))
film(158, B("before/marvels-tear-in-space", en="The Marvels, in 2023, is where all those powers collide and connect", hl=["collide"]))
film(159, B("before/marvels-monica-touches-tear", en="In the end, Monica gets trapped in another universe", hl=["trapped"]))
film(160, B("before/last-stand-beast", name="BEAST", alias="FROM THE X-MEN UNIVERSE", tint="255,200,90", en="When Monica opens her eyes, she sees Beast from the X-Men universe", hl=["Beast"]))
anim(161, "ufEarths", mode="cross", times=(0.25,), earths=[dict(E10005, name=""), dict(E616, name="", chips=[dict(media="before/marvels-monica-rambeau", name="MONICA")])],
     en="The first direct connection between the MCU and Fox's X-Men", hl=["first", "direct", "connection"])
film(162, B("before/marvels-monica-touches-tear", en="An MCU character goes to that universe: Monica Rambeau", hl=["Monica", "Rambeau"]))
anim(163, "ufEarths", mode="three", times=(0.1, 0.3, 0.5), earths=[E616, E10005, E828], en="The distance between the three worlds is getting smaller", hl=["three", "worlds"])

# ── Deadpool & Wolverine ─────────────────────────────────────────────────
film(164, B("before/dpw-walking-together", film="DEADPOOL & WOLVERINE (2024)", en="Then came Deadpool & Wolverine, and the return of Fox's universe", hl=["Fox's", "universe"]), stamp="Deadpool & Wolverine")
film(165, B("before/dpw-deadpool-tva", en="I talked about Deadpool earlier", hl=["Deadpool"]))
film(166, B("before/dpw-wolverine-yellow-suit", en="This film is built on Deadpool and Wolverine", hl=["Wolverine"]))
film(167, B("before/dpw-deadpool-unmasked", en="It's Deadpool's third film", hl=["third"]))
film(168, B("before/dpw-deadpool-void", en="Deadpool 1 and 2 had already been released", hl=["1", "2"]))
film(169, B("before/dpw-both-void", en="This film makes the connection between Fox's X-Men and the MCU multiverse clearer", hl=["connection"]))
film(170, B("before/dpw-deadpool-tva", en="The TVA contacts Deadpool", hl=["TVA"]))
film(171, B("before/logan-old-logan", gray=0.4, en="Why? Logan's death puts Deadpool's universe in danger, they say", hl=["Logan's", "death"]))
film(172, B("before/dpw-bar", en="So Deadpool finds another Wolverine variant", hl=["Wolverine", "variant"]))
film(173, B("before/dpw-void-base", en="They end up in a place called the Void", hl=["Void"]))
film(174, B("before/loki-s1-tva-hall", en="The Void first appears in the Loki series", hl=["Loki"]))
film(175, B("before/dpw-cassandra-nova", name="CASSANDRA NOVA", alias="PROFESSOR X'S TWIN", tint="255,106,92", en="There they meet the main villain, Cassandra Nova, Professor X's twin sister", hl=["Cassandra", "Nova,"]))
film(176, B("before/dpw-cassandra-nova", en="Not the Professor X we know: the twin of a Professor X from another universe", hl=["another", "universe"]))
film(177, B("before/doomsday-gambit-cards", name="GAMBIT", alias="CHANNING TATUM", tint="200,140,255", en="Here we see Channing Tatum's Gambit again", hl=["Gambit"]))
film(178, B("before/dpw-void-base", en="Gambit, Elektra, Blade, X-23 and other old characters return in this film", hl=["return"]))
film(179, B("before/dpw-both-void", en="This film is like a farewell to Fox's Marvel characters", hl=["farewell"]))
film(180, B("before/doomsday-gambit", en="But Gambit, Wolverine and Deadpool have a good chance of coming back in Doomsday", hl=["Doomsday"]))
film(181, B("before/doomsday-gambit-cards", en="Gambit is already confirmed; the others, we'll see in the film", hl=["confirmed;"]))
film(182, B("xmen-2000-long/team", en="One difference: the Fox characters come to the MCU, but their old universe is not merged", hl=["not", "merged"]))
anim(183, "ufEarths", mode="split", times=(0.3,), earths=[dict(E10005, name="FOX X-MEN"), dict(E616, name="THE MCU")], en="Their original world stays separate in the multiverse: two separate universes", hl=["separate"])

# ═══ (p4) Thunderbolts & the New Avengers ════════════════════════════════
film(184, B("before/thunderbolts-group-lineup", film="THUNDERBOLTS* (2025)", en="The next film: Thunderbolts* and the New Avengers", hl=["Thunderbolts*", "New", "Avengers"]), stamp="Thunderbolts* and the New Avengers")
film(185, B("before/thunderbolts-yelena-roof", en="Thunderbolts: remember Yelena, Natasha's sister, the new Black Widow", hl=["Yelena,"]))
anim(186, "ufTeam", title="THE THUNDERBOLTS", times=(0.15, 0.3, 0.45, 0.6, 0.78), rgb="174,183,178", cards=[dict(media="before/thunderbolts-yelena-close", name="YELENA"), dict(media="before/thunderbolts-bucky-desert", name="BUCKY"),
     dict(media="before/thunderbolts-red-guardian", name="RED GUARDIAN"), dict(media="before/fatws-john-walker-stadium", name="U.S. AGENT"), dict(media="before/thunderbolts-trio-ghost", name="GHOST", pos="70% 30%")],
     en="With them: Bucky Barnes, Steve's friend; the Red Guardian; and a character called U.S. Agent", hl=["Bucky", "Red", "Guardian;", "U.S.", "Agent"])
film(187, B("before/fatws-john-walker-stadium", name="U.S. AGENT", alias="JOHN WALKER", tint="90,170,255", en="Who's U.S. Agent? Many in the government didn't like Sam, the Falcon, being made Captain America", hl=["U.S.", "Agent?"]))
film(188, B("before/fatws-truck-fight", en="So they brought in this character to replace him: U.S. Agent", hl=["replace"]))
film(189, B("before/bnw-sam-shield-landing", en="But eventually the Falcon, Sam, does become Captain America", hl=["Captain", "America"]))
film(190, B("before/bnw-sam-wings-face", en="And another character later takes the Falcon title too", hl=["Falcon"]))
film(191, B("before/thunderbolts-trio-ghost", name="GHOST", tint="174,183,178", en="Another character: Ghost", hl=["Ghost"]))
film(192, B("before/black-widow-family-dinner", en="Ghost is a villain we see in the Black Widow film", hl=["villain"]))
film(193, B("before/thunderbolts-group-elevator", en="All of them come together on one mission", hl=["mission"]))
film(194, B("before/thunderbolts-bob-silhouette", name="BOB", alias="THE SENTRY", tint="255,200,90", en="There, a character called Bob becomes the Sentry", hl=["Sentry"]))
film(195, B("before/thunderbolts-group-crowd", en="That's where they meet Bob", hl=["Bob"]))
film(196, B("before/thunderbolts-bob-silhouette", en="He actually has superpowers: Superman-level power", hl=["Superman-level"]))
film(197, B("before/thunderbolts-group-sees-void", en="He shows that power there", hl=["power"]))
film(198, B("before/thunderbolts-group-sees-void", en="And the dark side inside him is a character called the Void", hl=["dark", "side", "Void"]))
anim(199, "ufVersus", times=(0.1, 0.4), crackAt=0.25, left=dict(media="before/dpw-void-base", name="THE VOID (PLACE)", lines=["LOKI · DEADPOOL & WOLVERINE"], rgb="200,140,255"),
     right=dict(media="before/thunderbolts-bob-silhouette", name="THE VOID (PERSON)", lines=["THUNDERBOLTS*"], rgb="255,106,92"), en="This is not the Void we talked about earlier, the one in the Loki series", hl=["not"])
film(200, B("before/thunderbolts-bob-silhouette", en="That one is a place; this Void is a character", hl=["place;", "character"]))
film(201, B("before/thunderbolts-group-lineup", en="The whole team saves the Sentry from inside the Void", hl=["saves"]))
film(202, B("before/thunderbolts-avengers-sign", en="At the end they get a new identity: the New Avengers", hl=["New", "Avengers"]))
film(203, B("before/thunderbolts-group-elevator", en="They all become one team", hl=["one", "team"]))
film(204, B("before/doomsday-avengers-tower", en="After Endgame, the Avengers team had fallen apart", hl=["fallen", "apart"]))
film(205, B("before/thunderbolts-group-crowd", en="So they form their own team: the New Avengers", hl=["New", "Avengers"]))
anim(206, "ufVersus", times=(0.1, 0.35), crackAt=0.25, left=dict(media="before/avengers-ny-attack", name="THE AVENGERS", lines=["SAM WILSON BUILDS IT"], rgb="90,170,255"),
     right=dict(media="before/thunderbolts-group-lineup", name="NEW AVENGERS", lines=["THE THUNDERBOLTS"], rgb="174,183,178"), en="Don't be confused: the original Avengers and the New Avengers are not the same team", hl=["not", "the", "same"])
film(207, B("before/bnw-sam-face", film="CAPTAIN AMERICA: BRAVE NEW WORLD (2025)", en="As Captain America, Sam Wilson has the job of building an Avengers team", hl=["Avengers", "team"]))
film(208, B("before/bnw-ross", en="After becoming Captain America, Sam faced many problems, like the U.S. Agent trouble", hl=["problems,"]), B("before/bnw-red-hulk-roar", 0.6))
film(209, B("before/bnw-sam-shield-throw", en="Still, it's Sam, today's Captain America, who plans to build an Avengers team", hl=["Sam,"]))
film(210, B("before/thunderbolts-group-lineup", en="The Thunderbolts are the characters I mentioned: Yelena, Bucky, Red Guardian, U.S. Agent", hl=["Thunderbolts"]))
film(211, B("before/thunderbolts-avengers-sign", en="They just got the name New Avengers", hl=["name"]))
film(212, B("before/thunderbolts-yelena-face", en="So these are two different teams", hl=["two", "different"]))
film(213, B("before/doomsday-bucky-hug", en="How these teams come together in Doomsday is an interesting question", hl=["together"]))

# ── Fantastic Four ───────────────────────────────────────────────────────
film(214, B("before/f4-retro-city", film="THE FANTASTIC FOUR: FIRST STEPS (2025)", en="Next: the Fantastic Four", hl=["Fantastic", "Four"]), stamp="Fantastic Four: Earth-828")
anim(215, "ufEarths", mode="focus", earths=[dict(E828, name="THE THIRD UNIVERSE")], en="This is the third universe", hl=["third"])
anim(216, "ufEarths", mode="three", times=(0.0, 0.0, 0.2), earths=[E616, E10005, E828], en="Now we move to the third world", hl=["third", "world"])
film(217, B("before/f4-retro-city", en="First Steps is not set in the MCU's main universe, but in an alternate one: Earth-828", hl=["Earth-828"]), B("before/f4-ship", 0.6))
film(218, B("before/f4-four-street", en="There are no Avengers here; the Fantastic Four are this world's main team", hl=["no", "Avengers"]))
film(219, B("before/doomsday-f4-walk-ship", en="Like the Avengers or the X-Men, they are this universe's main team", hl=["main", "team"]))
film(220, B("before/f4-reed-podium", name="REED RICHARDS", alias="MISTER FANTASTIC", tint="90,170,255", en="First character: Reed Richards", hl=["Reed", "Richards"]))
film(221, B("before/doomsday-reed", en="A brilliantly intelligent character", hl=["intelligent"]))
film(222, B("before/f4-reed-podium", en="He's called Mister Fantastic", hl=["Mister", "Fantastic"]))
film(224, B("before/f4-sue-powers", name="SUE STORM", alias="INVISIBLE WOMAN", tint="90,170,255", en="Next: Sue Storm", hl=["Sue", "Storm"]))
film(225, B("before/doomsday-sue-wave", en="Her hero name is the Invisible Woman", hl=["Invisible", "Woman"]))
film(226, B("before/f4-johnny-space", name="JOHNNY STORM", alias="HUMAN TORCH", tint="255,150,40", en="Next: Johnny Storm", hl=["Johnny", "Storm"]))
film(227, B("before/f4-johnny-space", en="Known as the Human Torch", hl=["Human", "Torch"]))
film(228, B("before/f4-ben-kitchen", name="BEN GRIMM", alias="THE THING", tint="255,150,40", en="Next: Ben Grimm, the Thing", hl=["Ben", "Grimm,"]))
anim(229, "ufTeam", title="NOT JUST A TEAM · A FAMILY", times=(0.05, 0.12, 0.19, 0.26), focus="all", rgb="90,170,255", cards=[dict(media="before/f4-reed-podium", name="REED"), dict(media="before/f4-sue-powers", name="SUE"), dict(media="before/f4-johnny-space", name="JOHNNY"), dict(media="before/f4-ben-kitchen", name="BEN")],
     en="They're not just a superhero team, they're a family", hl=["family"])
film(230, B("before/f4-silver-surfer", name="SILVER SURFER", tint="200,220,255", en="Into this world comes the Silver Surfer", hl=["Silver", "Surfer"]))
film(231, B("before/f4-galactus-shadow", name="GALACTUS", alias="DEVOURER OF WORLDS", tint="200,140,255", en="Galactus, a cosmic being who eats planets, comes for Earth", hl=["eats", "planets,"]), B("before/f4-galactus-street", 0.6))
film(232, B("before/f4-sue-powers", en="Reed and Sue have a son, Franklin Richards", hl=["Franklin"]))
film(233, B("before/f4-suiting-up", en="He has very powerful abilities", hl=["powerful"]))
film(234, B("before/f4-galactus-street", en="Galactus wants Franklin", hl=["Franklin"]))
film(235, B("before/f4-four-street", en="In the end the Fantastic Four save their world", hl=["save"]))
film(236, B("before/doomsday-doom-cape-back", en="In the post-credits we see a mystery figure: Doctor Doom, in a green cloak and iron mask", hl=["Doctor", "Doom,"]))
film(237, B("before/doomsday-doom-mask-side", en="This is the first time Doctor Doom is shown in the MCU", hl=["first", "time"]))
film(238, B("before/doomsday-reed", en="This is where the old comic rivalry between the Fantastic Four and Doom matters", hl=["rivalry"]))
anim(239, "ufVersus", times=(0.1, 0.35), crackAt=0.25, left=dict(media="before/f4-reed-podium", name="REED RICHARDS", lines=["GENIUS"], rgb="90,170,255"),
     right=dict(media="before/doomsday-doom-mask-lightning", name="DOCTOR DOOM", lines=["GENIUS"], rgb="73,209,139"), en="Reed Richards is Doom's biggest rival", hl=["biggest", "rival"])
film(240, B("before/doomsday-doom-eye", en="Doom is a genius scientist, but his personal rivalry with Reed runs very deep", hl=["personal", "rivalry"]))
anim(241, "ufEarths", mode="three", times=(0.05, 0.2, 0.35), earths=[E616, E10005, E828], en="And so the third universe also connects to Doomsday", hl=["third", "universe"])

# ── 2026: VisionQuest, Endgame encore, Brand New Day ─────────────────────
film(242, B("before/visionquest-white-vision", en="Now we arrive in 2026", hl=["2026"], year=dict(frm=2025, to=2026, at=0.3, len=0.8)), stamp="VisionQuest, Endgame encore, Brand New Day")
film(243, B("before/visionquest-vision-human", film="VISIONQUEST (2026)", en="A new series arrives: VisionQuest", hl=["VisionQuest"]))
film(244, B("before/agatha-coven-walk", en="It continues WandaVision and Agatha All Along", hl=["Agatha", "All", "Along"]))
film(245, B("before/agatha-arms-out", name="AGATHA HARKNESS", tint="200,140,255", en="Agatha is a villain from WandaVision; she has her own series too", hl=["Agatha"]))
film(246, B("before/visionquest-white-vision", name="WHITE VISION", tint="230,235,240", en="At the climax of WandaVision, a White Vision appears", hl=["White", "Vision"]))
film(247, B("ult/stones--mind", en="Remember: when the stone was taken from Vision's forehead, he died", hl=["died"]))
film(248, B("before/wandavision-vision-night-face", gray=0.8, en="A team called S.W.O.R.D. rebuilt him and gave him more power", hl=["S.W.O.R.D."]))
film(249, B("before/visionquest-white-vision", en="In that series this Vision gets back some of the old Vision's memories", hl=["memories"]))
film(250, B("before/visionquest-vision-human-2", en="VisionQuest is about Vision trying to understand his memories and identity", hl=["identity"]))
film(251, B("before/visionquest-ultron-robot", en="AI identities in his programming, like Ultron, Jarvis and Friday, matter in this story", hl=["Ultron,", "Jarvis", "Friday,"]))
film(252, B("before/ultron-ultron-first", en="Ultron, Jarvis, Friday and many more: AIs created by Tony Stark, Iron Man", hl=["Tony", "Stark,"]))
film(253, B("before/visionquest-trio", en="A boy, Thomas Shepherd, and his VisionQuest connection develop here", hl=["Thomas", "Shepherd,"]))
film(254, B("before/wandavision-kitchen", en="Thomas Shepherd is Tommy, Wanda's son", hl=["Tommy,"]))
film(255, B("before/agatha-coven-walk", en="Billy appears in this series too", hl=["Billy"]))
film(256, B("before/visionquest-bearded-man-vision", en="This story helps us understand the future of Wanda's children and Vision's identity", hl=["children", "identity"]))
film(257, B("before/encore-cap-leads-charge", film="AVENGERS: ENDGAME ENCORE", en="Then there's Avengers: Endgame Encore", hl=["Encore"]))
film(258, B("before/encore-portals-army", en="It's our old Endgame re-released, with some extra scenes", hl=["re-released,"]))
film(259, B("before/encore-tony-snap", en="An updated Endgame with new scenes added", hl=["new", "scenes"]))
film(260, B("before/encore-thanos", en="Among them are scenes that connect to Doomsday", hl=["Doomsday"]))
film(261, B("before/doomsday-steve-peggy-night", en="There's a scene where Loki comes into Steve and Peggy's ending", hl=["Loki"]))
film(262, B("before/doomsday-steve-peggy-home", en="Remember Endgame's climax, where Steve and Peggy dance", hl=["dance"]))
film(263, B("before/doomsday-loki", en="Loki shows up at the end of their story", hl=["Loki"]))
film(264, B("before/doomsday-steve-face", en="A new twist to their happy ending", hl=["twist"]))
film(265, B("before/doomsday-thor-steve-talk", en="This scene is a direct setup for Doomsday", hl=["direct", "setup"]))
film(266, B("before/bnd-spidey-swing", film="SPIDER-MAN: BRAND NEW DAY (2026)", en="The next film: Spider-Man: Brand New Day", hl=["Brand", "New", "Day"]))
film(267, B("before/bnd-peter-bed", en="After No Way Home, Peter Parker lives alone", hl=["alone"]))
film(268, B("before/bnd-peter-grave", en="The world has forgotten him", hl=["forgotten"]))
film(269, B("before/bnd-spidey-stretch", en="He fights crime as a full-time Spider-Man", hl=["full-time"]))
film(270, B("before/bnd-peter-bruised", en="Through that, new problems come into Peter's life", hl=["problems"]))
film(271, B("before/bnd-spidey-alone", en="But we can't be sure Spider-Man is directly in Doomsday", hl=["can't", "be", "sure"]))
film(272, B("before/doomsday-avengers-tower", en="Understand this: Marvel is now developing each character's story separately", hl=["separately"]))
film(273, B("before/mom-multiverse-fall", en="But their final destination is one big multiverse conflict", hl=["multiverse", "conflict"]))

# ═══ PART 4 · three worlds, one Doomsday ═════════════════════════════════
anim(274, "ufTitle", "flash", media="before/doomsday-doom-throne", kicker="PART FOUR", title="THREE WORLDS", title2="ONE DOOMSDAY", size=150, titleY=360,
     en="On to the last part: Part Four, Three Worlds, One Doomsday", hl=["Three", "Worlds,"], stamp="Part 4: three worlds, one Doomsday")
anim(275, "ufEarths", mode="three", times=(0.1, 0.3, 0.5), earths=[E616, E10005, E828], en="Three worlds: we've seen the stories of many films so far", hl=["Three", "worlds:"])
anim(276, "ufEarths", mode="three", times=(0.0, 0.0, 0.0), earths=[E616, E10005, E828], en="To understand Doomsday, we need to know how these three worlds differ", hl=["differ"])
anim(277, "ufEarths", mode="focus", earths=[dict(E10005, name="WORLD ONE")], en="World one: Fox's X-Men universe", hl=["X-Men"])
anim(278, "ufTeam", title="FOX X-MEN · EARTH-10005", times=(0.0, 0.15, 0.3, 0.45, 0.6, 0.78), rgb="255,200,90", cards=[dict(media="before/doomsday-professor-x", name="PROFESSOR X"), dict(media="before/doomsday-magneto-helmet", name="MAGNETO"),
     dict(media="before/doomsday-cyclops-visor", name="CYCLOPS"), dict(media="before/doomsday-mystique", name="MYSTIQUE"), dict(media="x2-2003-long/nc-face", name="NIGHTCRAWLER"), dict(media="before/doomsday-gambit", name="GAMBIT")],
     en="Professor X, Magneto, Cyclops, Mystique, Nightcrawler, Gambit", hl=["Nightcrawler,"])
film(279, B("x2-2003-long/nc-hall", name="NIGHTCRAWLER", alias="TELEPORTS IN AN INSTANT", tint="90,120,255", en="We haven't talked about Nightcrawler: he can teleport in an instant", hl=["teleport"]))
film(280, B("x2-2003-long/nc-oval", film="X2: X-MEN UNITED (2003)", en="He first appears in the second X-Men film", hl=["second"]))
film(281, B("xmen-2000-long/team", en="These mutants are the central characters of this world in Doomsday", hl=["mutants"]))
film(282, B("before/doomsday-magneto-chair", en="It's the same world from the old Fox X-Men films", hl=["Fox", "X-Men"]))
film(283, B("before/dpw-walking-together", en="Through Deadpool & Wolverine, this world connects to the multiverse story", hl=["connects"]))
anim(284, "ufEarths", mode="focus", earths=[dict(E616, name="WORLD TWO · MARVEL CINEMATIC UNIVERSE")], en="World two: the MCU, the Marvel Cinematic Universe", hl=["MCU,"])
film(285, B("before/avengers-iron-man-flight", en="The universe we followed from Iron Man to Avengers: Endgame", hl=["Iron", "Man", "Endgame"]), B("before/encore-cap-leads-charge", 0.5))
film(286, B("before/avengers-ny-attack", en="Here the Avengers are the main superhero team", hl=["Avengers"]))
anim(287, "ufEarths", mode="focus", times=(0.05, 0.2, 0.32, 0.45, 0.58, 0.72), earths=[dict(E616, name="ONE WORLD, MANY CORNERS", chips=[dict(media="before/doomsday-steve-face", name="CAPTAIN AMERICA"), dict(media="before/doomsday-thor-faces-camera", name="THOR"),
     dict(media="before/avengers-hulk", name="HULK"), dict(media="before/doomsday-sam-shield", name="SAM WILSON"), dict(media="before/doomsday-shang-chi", name="SHANG-CHI"), dict(media="before/doomsday-shuri-mbaku", name="WAKANDANS")])],
     en="Captain America, Thor, Hulk, Sam Wilson, Shang-Chi, the Wakandans and the New Avengers stand in different corners of this world", hl=["different", "corners"])
anim(288, "ufEarths", mode="focus", earths=[dict(E828, name="WORLD THREE · FANTASTIC FOUR")], en="World three: the Fantastic Four's universe, Earth-828", hl=["Earth-828"])
anim(289, "ufTeam", title="EARTH-828", times=(0.0, 0.25, 0.5, 0.75), rgb="90,170,255", cards=[dict(media="before/doomsday-reed", name="REED RICHARDS"), dict(media="before/doomsday-sue", name="SUE STORM"), dict(media="before/f4-johnny-space", name="JOHNNY STORM"), dict(media="before/doomsday-ben", name="BEN GRIMM")],
     en="Reed Richards, Sue Storm, Johnny Storm, Ben Grimm", hl=["Reed", "Sue", "Johnny", "Ben"])
film(290, B("before/f4-four-street", en="There are no Avengers there; the Fantastic Four are the main heroes", hl=["no", "Avengers;"]))
anim(291, "ufEarths", mode="planets", times=(0.35, 0.5, 0.65), word="ALL INSIDE EARTH-616", planets=[dict(name="WAKANDA", rgb="200,140,255", media="before/black-panther-wakanda-golden-city"), dict(name="TALOKAN", rgb="60,200,190", media="before/wakanda-forever-talokan-underwater"), dict(name="ASGARD", rgb="255,200,90", media="before/thor-asgard")],
     en="Note: Wakanda, Talokan and Asgard are places in the MCU, not different universes", hl=["places", "not"])
film(292, B("before/doomsday-wakanda-meets-f4", en="So what is going to happen in Doomsday?", hl=["Doomsday?"]))
anim(293, "ufIntro", times=(0.1, 0.3, 0.5), joinAt=0.72, title="COLLISION", teams=[dict(media="before/avengers-ny-attack", name="MCU", rgb="90,170,255"), dict(media="xmen-2000-long/team", name="X-MEN", rgb="255,200,90"), dict(media="before/f4-four-street", name="FANTASTIC FOUR", rgb="255,106,92")],
     en="Marvel's official description: heroes of three distinct universes head into a deadly collision", hl=["deadly", "collision"])
film(294, B("before/doomsday-f4-wakanda-handshake", en="Exactly how, we'll only know when the film releases", hl=["releases"]))
film(295, B("before/doomsday-doom-hall", en="But behind it all is one major threat: Doctor Doom", hl=["Doctor", "Doom"]), B("before/doomsday-doom-mask-lightning", 0.55))

# ── Doctor Doom ───────────────────────────────────────────────────────────
anim(296, "ufTitle", "flash", media="before/doomsday-doom-mask-profile", kicker="THE VILLAIN", title="WHO IS DOCTOR DOOM?", size=150, titleY=420,
     en="So who is Doctor Doom?", hl=["Doctor", "Doom?"], stamp="Who is Doctor Doom?")
anim(297, "ufDossier", times=(0.25,), rows=[dict(k="NAME", v="VICTOR VON DOOM")], en="His full name is Victor Von Doom", hl=["Victor", "Von", "Doom"])
anim(298, "ufDossier", times=(0.0, 0.3), rows=[dict(k="NAME", v="VICTOR VON DOOM"), dict(k="RULER OF", v="LATVERIA (FICTIONAL)")], en="He rules Latveria, a fictional country", hl=["Latveria,"])
anim(299, "ufDossier", times=(0.0, 0.0, 0.3), rows=[dict(k="NAME", v="VICTOR VON DOOM"), dict(k="RULER OF", v="LATVERIA (FICTIONAL)"), dict(k="SCIENCE", v="GENIUS SCIENTIST")], en="He's a genius scientist", hl=["genius", "scientist"])
anim(300, "ufDossier", times=(0.0, 0.0, 0.0, 0.3), rows=[dict(k="NAME", v="VICTOR VON DOOM"), dict(k="RULER OF", v="LATVERIA (FICTIONAL)"), dict(k="SCIENCE", v="GENIUS SCIENTIST"), dict(k="MAGIC", v="POWERFUL SORCERER")],
     en="And at the same time, a powerful sorcerer", hl=["sorcerer"])
anim(301, "ufDossier", times=(0.0, 0.0, 0.0, 0.0, 0.3), rows=[dict(k="NAME", v="VICTOR VON DOOM"), dict(k="RULER OF", v="LATVERIA (FICTIONAL)"), dict(k="SCIENCE", v="GENIUS SCIENTIST"), dict(k="MAGIC", v="POWERFUL SORCERER"), dict(k="DANGER", v="SCIENCE + MAGIC")],
     en="A character who can use science and magic equally", hl=["science", "magic"])
anim(302, "ufVersus", times=(0.1, 0.35), crackAt=0.25, left=dict(media="before/doomsday-reed", name="REED RICHARDS", lines=["FANTASTIC FOUR"], rgb="90,170,255"),
     right=dict(media="before/doomsday-doom-mask-side", name="DOCTOR DOOM", lines=["LATVERIA"], rgb="73,209,139"), en="In the comics, Doom has a big rivalry with the Fantastic Four and Reed Richards", hl=["rivalry"])
film(303, B("before/doomsday-doom-eye", en="Doom is always jealous of Reed's intelligence", hl=["jealous"]))
film(304, B("before/doomsday-doom-cape-back", en="But you can't see Doom as an ordinary villain", hl=["ordinary"]))
film(305, B("before/doomsday-doom-throne", en="He believes he works to save the world", hl=["save", "the", "world"]))
film(306, B("before/doomsday-doom-mask-profile", en="But his condition: the world must be under his control", hl=["his", "control"]))
anim(307, "ufEarths", mode="incursion", times=(0.3, 0.6), word="SECRET WARS (COMICS)", after="THE MULTIVERSE ENDS", earths=[dict(id="", name="", media="before/avengers-ny-skyline", rgb="90,170,255"), dict(id="", name="", media="before/f4-retro-city", rgb="255,106,92")],
     en="In the comics' Secret Wars, incursions destroy the multiverse", hl=["Secret", "Wars,", "destroy"])
anim(308, "ufEarths", mode="battleworld", times=(0.1, 0.6), media="before/doomsday-doom-mask-lightning", en="Doom uses the realities that survive to create a world called Battleworld", hl=["Battleworld"])
film(309, B("before/doomsday-doom-throne", en="And Doom rules it", hl=["rules"]))
film(310, B("before/doomsday-doom-hall", en="That's the comics; the film may differ, but it will most likely follow that story", hl=["comics;"]))
film(311, B("before/doomsday-doom-mask-lightning", en="The biggest question: why is Robert Downey Jr. playing Doctor Doom?", hl=["Robert", "Downey", "Jr."]))
film(312, B("before/infinity-war-tony-titan", en="We watched RDJ as Tony Stark for more than ten years", hl=["ten", "years"]), B("before/avengers-tony-face", 0.55))
film(313, B("before/doomsday-doom-mask-side", name="VICTOR VON DOOM", alias="ROBERT DOWNEY JR.", tint="73,209,139", en="But in the MCU's official introduction, his character's name is Victor Von Doom", hl=["Victor", "Von", "Doom"]))
anim(315, "ufVersus", times=(0.05, 0.25), crackAt=0.15, left=dict(media="before/avengers-tony-face", name="TONY STARK", lines=["IRON MAN"], rgb="255,106,92"),
     right=dict(media="before/doomsday-doom-mask-lightning", name="VICTOR VON DOOM", lines=["SAME ACTOR"], rgb="73,209,139"), en="We believe Doom and Tony Stark have no direct connection; we'll know once the film is out", hl=["no", "direct", "connection;"])

# ── the teams ─────────────────────────────────────────────────────────────
anim(316, "ufTitle", "flash", media="before/doomsday-thor-steve-lineup", kicker="AVENGERS: DOOMSDAY", title="THE TEAMS", size=170, titleY=410,
     en="Now let's look at the teams in Doomsday", hl=["teams"], stamp="The teams")
film(317, B("before/doomsday-sam", en="The major teams in Doomsday: first, the Avengers", hl=["Avengers"]))
film(318, B("before/avengers-ny-attack", en="The MCU's heroes", hl=["MCU's"]))
film(319, B("before/doomsday-sam-shield", name="SAM WILSON", alias="CAPTAIN AMERICA", tint="90,170,255", en="Sam Wilson is Captain America; Steve Rogers' shield is in his hands now", hl=["shield"]))
film(320, B("before/bnw-sam-wings-face", en="With him is a new Falcon, Joaquin Torres", hl=["Joaquin", "Torres"]))
film(321, B("before/doomsday-shang-chi", en="Shang-Chi's Ten Rings may matter in this story", hl=["Ten", "Rings"]))
film(322, B("before/doomsday-scott-cassie", en="Ant-Man and Cassie Lang", hl=["Cassie", "Lang"]))
anim(324, "ufTeam", title="NEW AVENGERS", times=(0.6,), rgb="174,183,178", cards=[dict(media="before/thunderbolts-group-lineup", name="THE THUNDERBOLTS")], en="Next: the New Avengers", hl=["New", "Avengers"])
film(325, B("before/thunderbolts-group-lineup", en="The Thunderbolts team", hl=["Thunderbolts"]))
anim(326, "ufTeam", title="NEW AVENGERS", times=(0.0, 0.12, 0.25, 0.4, 0.55, 0.7), rgb="174,183,178", cards=[dict(media="before/doomsday-yelena", name="YELENA"), dict(media="before/doomsday-bucky-hug", name="BUCKY"), dict(media="before/thunderbolts-red-guardian", name="RED GUARDIAN"),
     dict(media="before/fatws-john-walker-stadium", name="U.S. AGENT"), dict(media="before/thunderbolts-trio-ghost", name="GHOST", pos="70% 30%"), dict(media="before/thunderbolts-bob-silhouette", name="SENTRY / BOB")],
     en="Yelena Belova, Bucky Barnes, Red Guardian, U.S. Agent, Ghost, and Sentry, or Bob", hl=["Sentry,"])
film(327, B("before/thunderbolts-group-crowd", en="Their powers and backgrounds are very different from the original Avengers", hl=["different"]))
film(328, B("before/doomsday-bucky-hug", en="How they'll work with the original Avengers, we'll have to see", hl=["see"]))
film(329, B("before/doomsday-f4-walk-ship", en="Next: the Fantastic Four", hl=["Fantastic", "Four"]))
anim(330, "ufTeam", title="FANTASTIC FOUR", times=(0.0, 0.25, 0.5, 0.75), rgb="90,170,255", cards=[dict(media="before/doomsday-reed", name="REED RICHARDS"), dict(media="before/doomsday-sue", name="SUE STORM"), dict(media="before/f4-johnny-space", name="JOHNNY STORM"), dict(media="before/doomsday-ben", name="BEN GRIMM")],
     en="Reed Richards, Sue Storm, Johnny Storm, Ben Grimm", hl=["Reed", "Sue", "Johnny", "Ben"])
film(331, B("before/doomsday-steve-meets-f4", en="Heroes from their own universe", hl=["own", "universe"]))
film(332, B("before/doomsday-reed", en="Reed Richards already has a personal history with Doctor Doom", hl=["personal", "history"]))
film(333, B("before/doomsday-sue-wave", en="So this team will be especially important in stopping Doom", hl=["stopping", "Doom"]))
film(334, B("before/doomsday-professor-x", en="Next: the X-Men", hl=["X-Men"]))
film(335, B("before/doomsday-magneto-chair", en="This is where the old X-Men characters return", hl=["return"]))
anim(336, "ufTeam", title="FOX X-MEN", times=(0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82), rgb="255,200,90", cards=[dict(media="before/doomsday-professor-x", name="PROF. X"), dict(media="before/doomsday-magneto-helmet", name="MAGNETO"), dict(media="before/doomsday-cyclops-visor", name="CYCLOPS"),
     dict(media="before/doomsday-mystique", name="MYSTIQUE"), dict(media="before/last-stand-beast", name="BEAST"), dict(media="x2-2003-long/nc-face", name="NIGHTCRAWLER"), dict(media="before/doomsday-gambit", name="GAMBIT")],
     en="Fox's Professor X, Magneto, Cyclops, Mystique, Beast, Nightcrawler and Gambit", hl=["Fox's"])
film(337, B("before/doomsday-shuri-mbaku-palace", en="Next: Wakanda and Talokan", hl=["Wakanda", "Talokan"]))
film(338, B("before/black-panther-wakanda-golden-city", en="Two major civilisations in the MCU", hl=["civilisations"]), B("before/wakanda-forever-talokan-underwater", 0.5))
anim(339, "ufTeam", title="WAKANDA & TALOKAN", times=(0.1, 0.35, 0.6), rgb="200,140,255", cards=[dict(media="before/doomsday-shuri-black-panther", name="SHURI"), dict(media="before/doomsday-mbaku", name="M'BAKU"), dict(media="before/doomsday-namor", name="NAMOR")],
     en="Shuri, M'Baku and Namor will likely play a role in that team", hl=["Shuri,", "M'Baku", "Namor"])
anim(340, "ufTeam", title="OTHER KEY HEROES", times=(0.2, 0.4, 0.65), rgb="73,209,139", cards=[dict(media="before/doomsday-thor-faces-camera", name="THOR"), dict(media="before/doomsday-loki", name="LOKI", pos="88% 35%"), dict(media="before/doomsday-steve-face", name="STEVE ROGERS")],
     en="Other important heroes: Thor, Loki, and Steve Rogers from the old timeline", hl=["Thor,", "Loki,", "Steve", "Rogers"])
film(341, B("before/doomsday-thor-lightning-eyes", en="Their roles are very important too", hl=["important"]))
film(342, B("before/doomsday-steve-teaser-face", en="Steve Rogers' return is a big mystery", hl=["mystery"]))
film(343, B("before/doomsday-steve-baby", en="Why does Steve, who chose a peaceful life in Endgame, come back to this conflict?", hl=["peaceful", "life"]))
film(344, B("before/loki-s2-temporal-loom", en="And Loki is now holding the multiverse and the timelines", hl=["holding"]))
film(345, B("before/doomsday-loki", en="What will his role be? We'll find out", hl=["role"]))
anim(346, "ufCollect", times=(0.5, 0.6, 0.7, 0.8), word="DOOM COLLECTS", cards=[dict(media="before/infinity-war-doctor-strange", name="DOCTOR STRANGE"), dict(media="before/marvels-carol-house", name="CAPTAIN MARVEL"),
     dict(media="before/mom-scarlet-witch-face", name="SCARLET WITCH"), dict(media="before/avengers-hulk", name="HULK")],
     en="And, going by some post-credit scenes, Doom has already started collecting other characters", hl=["collecting"])
anim(347, "ufCollect", times=(0.05, 0.25, 0.45, 0.65), word="DOOM COLLECTS", cards=[dict(media="before/infinity-war-doctor-strange", name="DOCTOR STRANGE"), dict(media="before/marvels-carol-house", name="CAPTAIN MARVEL"),
     dict(media="before/mom-scarlet-witch-face", name="SCARLET WITCH"), dict(media="before/avengers-hulk", name="HULK")],
     en="Doctor Strange, Captain Marvel, the Scarlet Witch, Hulk", hl=["Doctor", "Strange,", "Captain", "Marvel,", "Scarlet", "Witch,", "Hulk"])
film(348, B("before/doomsday-doom-witches-walk", en="How these characters will work with Doom, we'll see in the film", hl=["with", "Doom,"]))

# ── the big questions ────────────────────────────────────────────────────
Q = ["WHAT IS DOOM'S REAL PLAN?", "HOW DO WE STOP THE INCURSIONS?", "REED VS DOOM: THE MAIN CONFLICT?", "HOW DOES STEVE'S RETURN CONNECT?", "WHAT IS LOKI'S ROLE?", "ONE TEAM: X-MEN + AVENGERS + F4?"]
anim(349, "ufTitle", "flash", media="before/doomsday-doom-eye", kicker="BEFORE DOOMSDAY", title="THE BIG QUESTIONS", size=160, titleY=410,
     en="The biggest questions before Doomsday: the three worlds have now reached one story", hl=["biggest", "questions"], stamp="The big questions")
film(350, B("before/doomsday-doom-hall", en="But Doomsday has many questions to answer", hl=["questions"]))
anim(351, "ufQuestions", items=Q, times=(0.15,), en="One: what is Doctor Doom's real plan?", hl=["real", "plan?"])
anim(352, "ufQuestions", items=Q, times=(-1.0,), en="Is he coming to destroy the multiverse, or to control it?", hl=["destroy", "control"])
anim(353, "ufQuestions", items=Q, times=(-2.0, 0.1), en="Next: how will the incursions be stopped?", hl=["incursions"])
anim(354, "ufQuestions", items=Q, times=(-2.0, -1.0), en="Will one universe have to be sacrificed to save another?", hl=["sacrificed"])
anim(355, "ufQuestions", items=Q, times=(-3.0, -2.0, 0.15), en="Three: will the Reed Richards and Doctor Doom rivalry be the main conflict?", hl=["main", "conflict?"])
anim(356, "ufQuestions", items=Q, times=(-4.0, -3.0, -2.0, 0.12), en="Four: how does Steve Rogers' return connect to the multiverse?", hl=["Steve", "Rogers'"])
anim(357, "ufQuestions", items=Q, times=(-5.0, -4.0, -3.0, -2.0, 0.15), en="Next: what will Loki's role be?", hl=["Loki's"])
anim(358, "ufQuestions", items=Q, times=(-6.0, -5.0, -4.0, -3.0, -2.0, 0.1), en="Six: will the X-Men, Avengers and Fantastic Four fight as one team?", hl=["one", "team?"])
film(359, B("before/doomsday-thor-steve-lineup", en="Beyond that, watch whether these characters survive", hl=["survive"]))
film(360, B("before/encore-portals-army", en="Because after Doomsday comes the next major film: Avengers: Secret Wars", hl=["Secret", "Wars"]))
film(361, B("before/doomsday-doom-throne", en="So Doomsday is not just a standalone Avengers film: it's the next big turning point of Marvel's multiverse story", hl=["turning", "point"]))
film(362, B("before/doomsday-avengers-tower", en="So those are the important stories you should know before Avengers: Doomsday", hl=["important", "stories"]))
anim(363, "ufEarths", mode="one", earths=[dict(E616, name="WHERE IT BEGAN")], en="A story that began in one universe", hl=["one", "universe"])
anim(364, "ufIntro", times=(0.0, 0.25, 0.45), joinAt=0.65, title="ONE CONFLICT", teams=[dict(media="before/avengers-ny-attack", name="MCU", rgb="90,170,255"), dict(media="xmen-2000-long/team", name="X-MEN", rgb="255,200,90"), dict(media="before/f4-four-street", name="FANTASTIC FOUR", rgb="255,106,92")],
     en="Then another universe, and finally three different worlds in one big conflict", hl=["three", "different", "worlds"])
anim(365, "ufEarths", mode="field", word="AND MANY MORE", wordAt=0.8, earths=[dict(E616, name="")], en="Not just these three: we may see many more universes in Doomsday", hl=["many", "more"])
anim(366, "ufIntro", times=(0.05, 0.2, 0.35), joinAt=0.65, title="DOCTOR DOOM", teams=[dict(media="xmen-2000-long/team", name="X-MEN", rgb="255,200,90"), dict(media="before/avengers-ny-attack", name="MCU", rgb="90,170,255"), dict(media="before/f4-four-street", name="FANTASTIC FOUR", rgb="255,106,92")],
     en="Fox's X-Men universe, the MCU, the Fantastic Four's universe: three worlds, one common threat, Doctor Doom", hl=["one", "common", "threat,"])

# ── outro: comment, share, subscribe ─────────────────────────────────────
POLL = [dict(media="xmen-2000-long/team", name="X-MEN", rgb="255,200,90"), dict(media="before/doomsday-f4-walk-ship", name="FANTASTIC FOUR", rgb="90,170,255"), dict(media="before/avengers-ny-attack", name="AVENGERS", rgb="255,106,92")]
anim(367, "ufQuestions", mode="poll", options=POLL, times=(0.35, 0.55, 0.75), commentAt=99, en="Who are you most excited to see?", hl=["most", "excited"], stamp="Outro")
anim(368, "ufQuestions", mode="poll", options=POLL, times=(0.0, 0.25, 0.55), commentAt=99, en="The X-Men, the Fantastic Four, or the original Avengers?", hl=["X-Men,", "Fantastic", "Four,", "Avengers?"])
anim(369, "ufQuestions", mode="poll", options=POLL, times=(-1.0, -1.0, -1.0), commentAt=0.05, en="Comment below!", hl=["Comment"])
film(370, B("before/encore-cap-leads-charge", en="Share this video with your Marvel-fan friends", hl=["Share"]))
film(371, B("before/doomsday-thor-lightning-montage", en="Avengers Doomsday reviews, explanations and theories: all on this channel", hl=["reviews,", "explanations", "theories:"]))
film(372, B("before/doomsday-steve-lifts-mjolnir", en="So don't forget to subscribe", hl=["subscribe"]))
film(373, B("before/doomsday-doom-mask-lightning", en="So, see you in Doomsday", hl=["see", "you", "in", "Doomsday"], flash=True))
film(374, B("before/doomsday-doom-throne", en="Thank you", hl=["Thank"]))

END_SCREEN = [(12.0, dict(scene="ufEnd", props=dict(media="before/doomsday-doom-throne"), narration="", transition="dissolve"))]
build("p3", LINES[0], 184, [("start", "encounter", 0.0), (45, "katabasis", 0.0), (132, "void", 0.0)], [])
build("p4", 184, None, [("start", "march", 0.0), (214, "endure", 0.0), (274, "balefire", 0.0), (349, "uprising", 0.0)], END_SCREEN)
finish()
