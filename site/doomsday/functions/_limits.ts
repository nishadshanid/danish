/* Server-side limits for the "highest score wins" challenge. One row per game that counts.
   max      the highest score the game can give (worked out from src/games/*.tsx; see the note on each row)
   base     the fewest seconds any scoring play can take
   per1000  extra seconds needed for every 1,000 points (nobody can answer faster than this)
   worth    challenge points for a perfect play (1,000 unless said otherwise)
   A result above `max`, or faster than base + per1000, is refused and marked in the log.
   Quiz-type scoring (award() in src/games/Stage.tsx): a right answer gives at most 200, times the streak multiplier
   1, 1.5, 2, 2, 3, 3, … so N right answers in a row give at most 1300 + 600 × (N − 4) for N ≥ 4. */
export interface Limit { max: number; base: number; per1000: number; worth?: number }
export const LIMITS: Record<string, Limit> = {
  daily: { max: 3100, base: 8, per1000: 2.5 }, // 7 rounds
  colours: { max: 8500, base: 6, per1000: 2.5 }, // 16 films
  pixel: { max: 2500, base: 6, per1000: 2.5 }, // 6 posters
  mega: { max: 16900, base: 8, per1000: 2.5 }, // Doom mode, 30 questions
  first: { max: 1200, base: 2, per1000: 10 }, // 15 rounds × 0.15, with a forced 1 s wait after each
  memory: { max: 1150, base: 5, per1000: 3 }, // 6 pairs × 0.45
  timeline: { max: 1600, base: 4, per1000: 0 }, // (6 × 100 + 200) × 2
  slide: { max: 1000, base: 4, per1000: 0 }, // 350 + 650 × time left
  word: { max: 900, base: 4, per1000: 0 }, // right on the first try: 6 × 150
  zoom: { max: 3700, base: 6, per1000: 2.5 }, // 8 posters
  odd: { max: 3700, base: 6, per1000: 2.5 }, // 8 rounds
  higher: { max: 1200, base: 2, per1000: 10 }, // 15 rounds × 0.15, like "first"
  boxoffice: { max: 1200, base: 2, per1000: 10 }, // 15 rounds × 0.15
  scramble: { max: 2500, base: 8, per1000: 5 }, // 6 names
  team: { max: 1000, base: 8, per1000: 0 }, // worked out by the server from the five picks
  boss: { max: 7900, base: 15, per1000: 2.5, worth: 2000 }, // 15 mixed rounds, once a day
};
/** The 15 games on the Games page: two counted plays a day each. */
export const GAMES = Object.keys(LIMITS).filter((g) => g !== "boss");
/** Games that can be the hourly round: short, and dealt fresh from the seed. */
export const HOURLY = ["colours", "pixel", "first", "memory", "timeline", "zoom", "odd", "higher", "boxoffice", "scramble"];
/** Hourly rounds run from 9 am to 11 pm India time: the rounds of 9, 10, … 22 o'clock. */
export const HOUR_FROM = 9;
export const HOUR_TO = 23;
/** Only this many hourly rounds count each day (the player's best ones). */
export const HOURLY_COUNT = 5;
/** Surprise rounds do not run every hour: the server picks this many secret hours a day (the owner can add more). */
export const ROUNDS_PER_DAY = 5;
/** A ticket is good for this long after the game was opened. */
export const TICKET_SECONDS = 30 * 60;
export const NAMES: Record<string, string> = { daily: "Daily challenge", colours: "Guess the film from its colours", pixel: "Pixel poster", mega: "The mega quiz", first: "Which came first?", memory: "Memory match", timeline: "Timeline", slide: "Sliding poster", word: "Codename", zoom: "Poster zoom", odd: "Odd one out", higher: "Higher or lower", boxoffice: "Box office battle", scramble: "Scrambled names", team: "Build your team", boss: "Boss round" };
