import { z } from "zod";

/** Scenes available to stories. Each name maps to a component in src/story/scenes. */
export const SCENES = [
  // kappa story
  "verandah", "mapOrigin", "voyage", "villageDay", "famine", "palaceGarden", "aerialFields", "warHarbour", "outro",
  // channel intro
  "cardHook", "hostIntro", "sports", "music", "cinema", "historyLang", "sciTech", "foodTravel", "booksArt", "montage", "logoReveal", "hostOutro",
  // kappa story, cinematic 3D
  "k3Verandah", "k3Globe", "k3Voyage", "k3Village", "k3Famine", "k3Palace", "k3Fields", "k3Harbour", "k3Outro",
  // kappa story, 2.5D cinematic
  "p25Verandah", "p25Map", "p25Voyage", "p25Village", "p25Famine", "p25Palace", "p25Fields", "p25Harbour", "p25Outro",
  // hybrid film (Blender clips + 2.5D + 2D)
  "blenderClip", "voyageMix",
  // mascot videos (Jack & Danish)
  "jackIntro", "jackSaying", "jackMontage", "danishIntro", "versus", "interestBeats", "swirl", "dailyTopics", "threeCards", "mascotLogo", "mascotOutro",
  // football club series (real photos + Danish)
  "photoStage", "photoBeats", "clubTitle", "splitCompare", "clubsToLeagues", "leagueCards", "mascotSpot",
  // US politics explainer (us-midterm-2026)
  "newsHook", "moodSwap", "jackHeadline", "danishCall", "capitolStage", "switchBoard", "halfTime", "seatFlip", "driverSeat", "paperBills", "lockedChair", "recapBallots", "featureCard",
  // Ronaldo retirement tribute (ronaldo-retirement)
  "memeHook", "commentFlood", "questionReveal", "legendsWall", "legendBeats", "legendsLineup",
  "legendsGrid", "historyBook", "calendarFlip", "careerTimeline", "statCounter", "recordPodium", "worldCupRow", "trophyMoment", "trophyPair", "statsDust", "nationFlag", "moodDrop", "farewellStage", "legacyCards", "recordBoard", "goldMedal", "jackMock", "nameTransform", "expiryCrack", "carvedName", "thankYouHero",
  // movie suggestions: "എന്റെ കപ്പിലെ സിനിമ ചായ" (chaya-1917)
  "chayaHook", "clapperFacts", "warLandscape", "missionBrief", "missionMap", "troopsCounter", "trapReveal", "ticktock", "runQuestion", "posterCard", "cameraReveal", "oneTakeStrip", "cutsVsFlow", "followCam", "hiddenSeams", "trenchWalk", "awardsStage", "spotlightPerson", "verdictCard", "chayaOutro",
  // Deepavali explainer (deepavali)
  "diyaHook", "jackSure", "onlyStory", "diwaliTitle", "diyaRow", "storyBook", "ramayanaReveal", "exileBattle", "ayodhyaLights", "beliefCard", "southMap", "krishnaStory", "lakshmiCoins", "threeFaiths", "notJustParty", "darkToLight", "festivalOfLights", "festivalWheel", "commentBubbles",
  // Where did Jatayu fall? (jatayu)
  "skyBattle", "wingFall", "whereQuestion", "jackKerala", "indiaPins", "caseFile", "mapFly", "mapZoom", "placePhoto", "beliefRock", "sculptureScale", "directorSculptor", "ramaFinds", "wordSplit", "arrowSpring", "lastRites", "threePlaces", "valmikiBook", "verdict", "oneThing", "goldenJatayu", "jatayuComment",
  // GTA 6 explainer (gta6)
  "worldWaits", "logoSlam", "hitShelf", "calendarFlip", "questionCard", "budgetStack", "leonidaMap", "duoCards", "notJustGraphics", "livingWorld", "intoTheScreen", "releaseDate", "preload", "consoles", "firstThing", "choiceSplit", "gtaComment",
  "keralaToWorld", "guessFaces", "heroReveal", "riseFromCoast", "debutCard", "waitingYears", "inOutIn", "greyBench", "squad2024", "thinkBeat", "medalNoStage", "storyNotOver", "timeArrives", "knock", "knockoutStakes", "crownLift", "benchToHero", "quoteCard", "historyWritten", "keralaCelebrates", "birthdayHero",
  // Bigg Boss Malayalam explainer
  "bbHook", "bbLogo", "bbIndia", "bbHouse", "bbBeats", "bbTrophy", "bbCounter", "bbCast", "bbWeek", "bbPhoto", "bbTask", "bbJail", "bbAudience", "bbVote", "bbRecap",
  // Bigg Boss, landscape YouTube main video (bigg-boss-wide, 1920×1080)
  "nvBreaking", "nvQuestion", "nvComedy", "nvVersus", "nvPair", "nvSuspect", "nvMeter", "nvSecond", "nvBench", "nvStock", "nvBadges", "nvTimeline", "nvMorph", "nvAssets", "nvExit", "nvKress", "nvJobAd", "nvThink", "nvRobot",
  "bbwHook", "bbwLogo", "bbwIndia", "bbwHouse", "bbwBeats", "bbwTrophy", "bbwCounter", "bbwCast", "bbwWeek", "bbwPhoto", "bbwTask", "bbwJail", "bbwAudience", "bbwVote", "bbwRecap", "bbwOutro",
  // chess-names
  "chClipHook", "chClaim", "chLookClose", "chConfused", "chMistakeOrStory", "chBoardIntro", "chNames", "chTamil", "chTagSwap", "chManyNames", "chRewind", "chChaturanga", "chWordSplit", "chArmy", "chArmyToPieces", "chSpread", "chChanges", "chAncestor", "chShuffle", "chVerdict", "chTwoTags", "chComment",
  // rishyasringa (Vaisali × Ramayana, the name-fumble gag)
  "rsHook", "rsIntro", "rsFumble", "rsSticker", "rsForest", "rsDrought", "rsProphecy", "rsJourney", "rsRamayana", "rsDasharatha", "rsYagam", "rsSuccess", "rsBrothers", "rsBridge", "rsThree", "rsOutro",
  // DOOMSDAY COUNTDOWN series (theme "doomsday"; kit in src/series/doomsday)
  "ddCount", "ddWaiting", "ddEndgame", "ddTitle", "ddConnect", "ddRewind", "ddRecap", "ddBeats", "ddCalendar", "ddDaily", "ddReady", "ddJoin", "ddLockup", "ddStart",
  // DOOMSDAY COUNTDOWN recap episodes (film recaps, character journeys): src/story/scenes/doomsdayRecap.tsx
  "rcHook", "rcRewind", "rcFilmTitle", "rcEpisode", "rcStage", "rcCharacter", "rcRoster", "rcVersus", "rcPlan", "rcProgress", "ddSeriesCard", "rcWall", "rcPlatform", "ddJourneyCard",
  "rwStage", "rwClip", "rwJourney", "rwWall", "rwStats", "rwRoster", "rwVersus", "rwChapter", "rwSeries", "rwList", "rwFilm", "rwNext", "rwEnd", "rcNext",
  // "everything before Doomsday" boards: src/story/scenes/doomsdayBefore.tsx
  "rwDoors", "rwPart", "rwTimeline", "rwTeams",
  // AVENGERS DOOMSDAY ULTIMATE (user's own long explainer): src/story/scenes/ultimate.tsx
  "ufFilm", "ufScene", "ufTitle", "ufEarths", "ufRights", "ufMutants", "ufVersus", "ufTeam", "ufTimeline", "ufStones", "ufSnap", "ufIntro", "ufSpeed", "ufQuantum", "ufCollect", "ufDossier", "ufQuestions", "ufEnd",
  // Doomsday spoiler-free review (long): src/story/scenes/doomsdayReview.tsx
  "rvBoard",
  "exBoard", // Doomsday ending explained (doomsdayEnding.tsx)
  // full-screen trailer breakdown (dd-trailer-top5): src/story/scenes/doomsdayTrailer.tsx
  "ddFull",
  // MY CUP OF CINEMA movie-suggestion series: src/story/scenes/cupCinema.tsx
  "cupClip", "cupPhoto", "cupIntro", "cupMystery", "cupVerdict", "cupReveal", "cupComment", "cupOutro",
  // MOVIES & SERIES SUGGESTIONS series (theme "movies"; kit in src/series/movies): src/story/scenes/moviesSeries.tsx
  "msWall", "msCard", "msPick", "msFollow", "msClip", "msMix",
] as const;

const pill = z.object({ at: z.number().default(0.15), ml: z.string(), en: z.string().optional() });

const overlay = z.discriminatedUnion("type", [
  z.object({ type: z.literal("counter"), at: z.number(), len: z.number().optional(), from: z.number(), to: z.number(), suffix: z.string().optional(), labelMl: z.string(), labelEn: z.string().optional(), y: z.number().optional() }),
  z.object({ type: z.literal("stamp"), at: z.number(), until: z.number().optional(), ml: z.string(), en: z.string().optional(), x: z.number().optional(), y: z.number().optional(), rotate: z.number().optional(), color: z.enum(["red", "amber"]).optional() }),
  z.object({ type: z.literal("float"), words: z.array(z.object({ text: z.string(), x: z.number(), y: z.number(), at: z.number(), size: z.number().optional(), color: z.string().optional() })) }),
  z.object({ type: z.literal("question"), at: z.number(), x: z.number(), y: z.number(), size: z.number().optional() }),
  z.object({ type: z.literal("ring"), at: z.number(), x: z.number(), y: z.number(), w: z.number().optional() }),
  z.object({ type: z.literal("quote"), at: z.number(), ml: z.string(), en: z.string().optional(), y: z.number().optional() }),
  z.object({ type: z.literal("caption"), at: z.number(), ml: z.string(), en: z.string().optional(), y: z.number(), size: z.number().optional() }),
  z.object({ type: z.literal("cta"), at: z.number(), ml: z.string(), y: z.number().optional() }),
  z.object({ type: z.literal("title"), at: z.number(), ml: z.string(), en: z.string().optional(), y: z.number(), size: z.number().optional(), until: z.number().optional() }),
]);

export const shotSchema = z.object({
  scene: z.enum(SCENES),
  durationSec: z.number().min(1).max(30),
  pills: z.array(pill).default([]),
  overlays: z.array(overlay).default([]),
  /** free-form props passed to the scene component */
  props: z.record(z.string(), z.unknown()).default({}),
  narration: z.string().default(""),
  /** end-card voice per platform (separate recordings); text is for the script/report only */
  ctaNarration: z.object({ instagram: z.string().optional(), youtube: z.string().optional() }).optional(),
  sources: z.array(z.string()).default([]),
  /** how this shot arrives (overrides story.transition); smoke / shutter / flash belong to the doomsday theme */
  transition: z.enum(["dissolve", "whip", "smoke", "shutter", "flash", "fade", "mswipe", "msflash"]).optional(),
  /** extra sound cues for this shot: `at` is seconds from the shot's start (may be negative, to lead a seam) */
  sfx: z.array(z.object({ at: z.number(), src: z.string(), vol: z.number().optional() })).default([]),
});

export const storySchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    seriesTitle: z.string(),
    title: z.string(),
    transitionSec: z.number().min(0.1).max(1).default(0.4),
    /** "dissolve" (soft zoom) or "whip" (fast slide with motion blur, for punchy edits) */
    transition: z.enum(["dissolve", "whip", "fade"]).default("dissolve"),
    /** which end card to show: Instagram "Follow" or YouTube "Subscribe" (render both with scripts/render-platforms.mjs) */
    platform: z.enum(["instagram", "youtube"]).default("instagram"),
    /** frame shape: "portrait" 1080×1920 (Reels/Shorts, the default) or "landscape" 1920×1080 (YouTube main video; needs scenes laid out for it) */
    format: z.enum(["portrait", "landscape"]).default("portrait"),
    /** series look: "doomsday" = dark steel/green grade, no automatic seam whoosh or pops (cues come from shot.sfx and the scenes) */
    /** "movies" = Movies & Series Suggestions: clean snowy backdrop under every shot (props season), no grain, scenes get props.platform */
    theme: z.enum(["default", "doomsday", "movies"]).default("default"),
    /** backdrop season for the "movies" theme: "xmas" (snow + lights) or "plain" */
    season: z.string().optional(),
    /** series chrome (lockup + day chip) drawn over every shot unless shot.props.chrome === false */
    series: z.object({ name: z.literal("doomsday"), day: z.number(), total: z.number().default(30), /** episode line under the lockup, e.g. "EP 01 · X-MEN (2000)" */ tag: z.string().optional(), /** lockup words in the strip (default DOOMSDAY, COUNTDOWN) */ title: z.array(z.string()).optional(), /** film timeline shown under the strip; a shot picks one with props.film */ films: z.array(z.string()).optional() }).optional(),
    /** One colour grade over every shot so mixed techniques read as a single film */
    grade: z.object({ warm: z.number().default(1), leak: z.number().default(0.6), vignette: z.number().default(0.7) }).optional(),
    shots: z.array(shotSchema).min(2),
    audio: z
      .object({
        narration: z.string().optional(),
        bgm: z.string().optional(),
        bgmVolume: z.number().default(0.4),
        bgmDuckedVolume: z.number().default(0.14),
        narrationOffsetSec: z.number().default(0),
        /** per-frame voice activity 0..1 (written by scripts/voice/sync_voice.py) — drives music ducking */
        voiceEnv: z.array(z.number()).optional(),
        /** how far the music dips under the voice, in dB (used with voiceEnv) */
        duckDb: z.number().default(-12),
        sfx: z.object({ transition: z.string().optional(), reveal: z.string().optional(), pop: z.string().optional(), volume: z.number().default(0.45) }).default({ volume: 0.45 }),
      })
      .default({ bgmVolume: 0.4, bgmDuckedVolume: 0.14, narrationOffsetSec: 0, duckDb: -12, sfx: { volume: 0.45 } }),
  })
  .superRefine((s, ctx) => {
    const total = storyDurationSec(s);
    const max = s.format === "landscape" ? 900 : 180; // the 3-minute cap is a Shorts/Reels limit
    if (total < 15 || total > max) ctx.addIssue({ code: "custom", path: ["shots"], message: `Story length is ${total.toFixed(1)}s; keep it 15–${max}s.` });
    s.shots.forEach((sh, i) => {
      if (sh.durationSec <= s.transitionSec * 2) ctx.addIssue({ code: "custom", path: ["shots", i, "durationSec"], message: "Shot is shorter than two transitions." });
    });
  });

export type Story = z.output<typeof storySchema>;
export type Shot = z.output<typeof shotSchema>;

/** Transitions overlap neighbouring shots, so they shorten the total. */
export function storyDurationSec(s: { shots: { durationSec: number }[]; transitionSec: number }) {
  return s.shots.reduce((a, sh) => a + sh.durationSec, 0) - s.transitionSec * (s.shots.length - 1);
}

/** Start time (seconds) of each shot on the final timeline. */
export function shotStarts(s: Story): number[] {
  const out: number[] = [];
  let t = 0;
  s.shots.forEach((sh) => {
    out.push(t);
    t += sh.durationSec - s.transitionSec;
  });
  return out;
}

export function parseStory(input: unknown): Story {
  const r = storySchema.safeParse(input);
  if (!r.success) throw new Error("Story JSON is invalid:\n" + r.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`).join("\n"));
  return r.data;
}
