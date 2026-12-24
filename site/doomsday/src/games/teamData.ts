/* "Build your team": pick 5 heroes inside a budget to stop Doom's plan of the day.
   Pure data and sums, no React and no browser calls, because the challenge server runs the very same scoring
   (functions/api) from the five picks alone, so a score cannot be made up on the phone.
   Stats and team links come from the earlier films only. Nothing here says what happens in Doomsday (site rule). */

import { TEAM_BEST } from "./teamBest.ts";

export const STATS = ["str", "mind", "speed", "tech", "mystic"] as const;
export type Stat = (typeof STATS)[number];
export const STAT_NAME: Record<Stat, string> = { str: "Strength", mind: "Mind", speed: "Speed", tech: "Tech", mystic: "Mystic" };
/** What the player is told about each kind of threat before drafting, and what the fight calls it. */
export const THREAT: Record<Stat, { clue: string; name: string }> = {
  str: { clue: "Doom's armour is at full power. Someone has to take the hits.", name: "Doom's armour" },
  mind: { clue: "He has a trap ready for the mind. Out-think him or walk into it.", name: "The mind trap" },
  speed: { clue: "He will strike in many places at once. Be everywhere.", name: "Strikes everywhere" },
  tech: { clue: "An army of Doombots is on the way. Machines against machines.", name: "The Doombot army" },
  mystic: { clue: "Dark sorcery is gathering. Steel alone will not stop it.", name: "Dark sorcery" },
};

export interface Hero { id: string; name: string; img: string; fy: number; teams: string[]; s: [number, number, number, number, number]; leader?: boolean; cost: number }
const M = "/films/mcu/faces/";
const X = "/films/x-men/faces/";
type Row = [id: string, name: string, img: string, teams: string, stats: [number, number, number, number, number], leader?: 1];
//                                                                   str mind speed tech mystic
const ROWS: Row[] = [
  ["thor", "Thor", M + "thor", "avengers asgard", [10, 5, 7, 2, 7]],
  ["loki", "Loki", M + "loki", "asgard tva", [5, 9, 6, 3, 8]],
  ["sam", "Captain America", M + "sam-wilson", "avengers", [6, 7, 7, 6, 1], 1],
  ["steve", "Steve Rogers", M + "steve-rogers", "avengers", [7, 7, 6, 3, 1], 1],
  ["tony", "Iron Man", M + "tony-stark", "avengers", [7, 10, 7, 10, 1], 1],
  ["hulk", "Hulk", M + "bruce-banner", "avengers", [10, 8, 4, 6, 1]],
  ["natasha", "Black Widow", M + "natasha-romanoff", "avengers widows", [5, 8, 7, 6, 1]],
  ["clint", "Hawkeye", M + "clint-barton", "avengers", [5, 6, 6, 6, 1]],
  ["wanda", "Scarlet Witch", M + "wanda-maximoff", "avengers", [3, 6, 5, 2, 10]],
  ["vision", "Vision", M + "vision", "avengers", [8, 9, 7, 9, 5]],
  ["carol", "Captain Marvel", M + "carol-danvers", "avengers", [10, 6, 10, 4, 8]],
  ["scott", "Ant-Man", M + "scott-lang", "avengers", [5, 6, 6, 8, 1]],
  ["peter", "Spider-Man", M + "peter-parker", "avengers", [8, 8, 9, 7, 1]],
  ["tchalla", "Black Panther", M + "t-challa", "avengers wakanda", [7, 8, 8, 8, 3], 1],
  ["strange", "Doctor Strange", M + "doctor-strange", "avengers sorcerers", [3, 9, 5, 3, 10]],
  ["wong", "Wong", M + "wong", "sorcerers", [3, 8, 4, 2, 9]],
  ["reed", "Mister Fantastic", M + "reed-richards", "fantastic", [3, 10, 4, 10, 2], 1],
  ["sue", "Invisible Woman", M + "sue-storm", "fantastic", [4, 7, 5, 4, 8]],
  ["johnny", "Human Torch", M + "johnny-storm", "fantastic", [6, 4, 9, 3, 7]],
  ["ben", "The Thing", M + "ben-grimm", "fantastic", [10, 4, 3, 3, 1]],
  ["yelena", "Yelena Belova", M + "yelena-belova", "thunderbolts widows", [5, 7, 7, 6, 1]],
  ["bucky", "Bucky Barnes", M + "bucky-barnes", "thunderbolts avengers", [8, 6, 6, 5, 1]],
  ["alexei", "Red Guardian", M + "red-guardian", "thunderbolts", [8, 3, 4, 2, 1]],
  ["ghost", "Ghost", M + "ghost", "thunderbolts", [4, 6, 8, 7, 3]],
  ["walker", "U.S. Agent", M + "john-walker", "thunderbolts", [8, 4, 5, 4, 1]],
  ["bob", "Sentry", M + "bob", "thunderbolts", [10, 3, 9, 1, 9]],
  ["namor", "Namor", M + "namor", "talokan", [9, 6, 8, 3, 4], 1],
  ["mbaku", "M'Baku", M + "m-baku", "wakanda", [8, 5, 5, 3, 2]],
  ["okoye", "Okoye", M + "okoye", "wakanda", [6, 6, 7, 6, 1]],
  ["riri", "Ironheart", M + "riri-williams", "wakanda", [6, 9, 6, 10, 1]],
  ["shang", "Shang-Chi", M + "shang-chi", "rings", [7, 6, 9, 2, 7]],
  ["xialing", "Xialing", M + "xialing", "rings", [6, 6, 8, 4, 2]],
  ["quill", "Star-Lord", M + "star-lord", "guardians", [5, 5, 6, 7, 2], 1],
  ["gamora", "Gamora", M + "gamora", "guardians", [7, 6, 8, 4, 1]],
  ["rocket", "Rocket", M + "rocket", "guardians", [3, 8, 6, 10, 1]],
  ["nebula", "Nebula", M + "nebula", "guardians", [7, 6, 6, 8, 1]],
  ["america", "America Chavez", M + "america-chavez", "sorcerers", [7, 4, 7, 2, 8]],
  ["sylvie", "Sylvie", M + "sylvie", "tva", [5, 7, 6, 4, 7]],
  ["deadpool", "Deadpool", M + "deadpool", "xmen", [7, 3, 7, 4, 2]],
  ["wolverine", "Wolverine", M + "wolverine", "xmen", [8, 5, 7, 2, 1]],
  ["xavier", "Professor X", X + "professor-x", "xmen", [1, 10, 1, 6, 9], 1],
  ["cyclops", "Cyclops", X + "cyclops", "xmen", [5, 7, 5, 4, 7], 1],
  ["jean", "Jean Grey", X + "jean-grey", "xmen", [3, 8, 5, 2, 10]],
  ["storm", "Storm", X + "storm", "xmen", [4, 6, 7, 2, 9]],
  ["rogue", "Rogue", X + "rogue", "xmen", [7, 4, 6, 2, 7]],
  ["magneto", "Magneto", X + "magneto", "brotherhood", [4, 9, 6, 8, 9], 1],
  ["mystique", "Mystique", X + "mystique", "brotherhood", [5, 8, 8, 5, 3]],
  ["surfer", "Silver Surfer", M + "silver-surfer", "cosmic", [9, 7, 10, 2, 10]],
];
export const TEAM_NAME: Record<string, string> = { avengers: "Avengers", asgard: "Asgard", fantastic: "Fantastic Four", thunderbolts: "Thunderbolts", widows: "Widows", wakanda: "Wakanda", sorcerers: "Sorcerers", guardians: "Guardians", xmen: "X-Men", brotherhood: "Brotherhood", tva: "TVA variants", rings: "Ten Rings", talokan: "Talokan", cosmic: "Cosmic" };
/** A hero's price: stronger all round costs more. From 1 (cheap) to 8. */
const price = (s: number[]) => Math.max(1, Math.min(8, Math.round((s.reduce((a, b) => a + b, 0) - 14) / 3)));
export const HEROES: Hero[] = ROWS.map(([id, name, img, teams, s, leader]) => ({ id, name, img: img + ".webp", fy: 0.15, teams: teams.split(" "), s, leader: !!leader, cost: price(s) }));
export const HERO = new Map(HEROES.map((h) => [h.id, h]));
export const TEAM_SIZE = 5;
export const BUDGET = 20;
export const TEAM_MAX = 1000;

/* ---------- Doom's plan ---------- */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export interface Plan { key: string; threats: Stat[]; weights: number[]; need: number[] }
const WEIGHTS = [0.45, 0.33, 0.22];
const NEED = [27, 25, 23];
/** Every plan there is: three different threats in order of weight (60 of them). */
export const PLANS: Plan[] = STATS.flatMap((a) => STATS.filter((b) => b !== a).flatMap((b) => STATS.filter((c) => c !== a && c !== b).map((c) => ({ key: `${a}-${b}-${c}`, threats: [a, b, c], weights: WEIGHTS, need: NEED }))));
/** The plan for a seed. The first threat is the heaviest; `need` is how much of that stat fully stops it. */
export function planFor(seed: number): Plan {
  return PLANS[Math.floor(rng(seed)() * PLANS.length)];
}

/* ---------- scoring ---------- */
const DEPTH = [1, 0.8, 0.6, 0.4, 0.2]; // the best hero for a threat counts fully, each next one a little less
export interface Fight {
  ok: boolean;
  error?: string;
  score: number;
  /** Points before measuring against the best possible team. */
  raw: number;
  cost: number;
  rounds: { stat: Stat; power: number; need: number; cover: number; best: string; points: number }[];
  links: { text: string; points: number }[];
}
export function scoreTeam(picks: string[], plan: Plan): Fight {
  const bad = (error: string): Fight => ({ ok: false, error, score: 0, raw: 0, cost: 0, rounds: [], links: [] });
  if (!Array.isArray(picks) || picks.length !== TEAM_SIZE || new Set(picks).size !== TEAM_SIZE) return bad(`Pick ${TEAM_SIZE} different heroes.`);
  const team = picks.map((id) => HERO.get(id));
  if (team.some((h) => !h)) return bad("Unknown hero.");
  const heroes = team as Hero[];
  const cost = heroes.reduce((a, h) => a + h.cost, 0);
  if (cost > BUDGET) return bad("This team is over the budget.");
  const rounds = plan.threats.map((stat, k) => {
    const i = STATS.indexOf(stat);
    const sorted = [...heroes].sort((a, b) => b.s[i] - a.s[i]);
    const power = sorted.reduce((a, h, n) => a + h.s[i] * DEPTH[n], 0);
    const cover = Math.min(1, power / plan.need[k]) ** 2; // falling a little short costs a lot
    return { stat, power: Math.round(power * 10) / 10, need: plan.need[k], cover, best: sorted[0].id, points: Math.round(800 * plan.weights[k] * cover) };
  });
  const links: Fight["links"] = [];
  const counts = new Map<string, number>();
  for (const h of heroes) for (const t of h.teams) counts.set(t, (counts.get(t) ?? 0) + 1);
  let teamPoints = 0;
  for (const [t, n] of counts) {
    if (n < 2) continue;
    const p = Math.min(100 - teamPoints, 25 * (n - 1));
    if (p > 0) links.push({ text: `${n} from ${TEAM_NAME[t] ?? t}`, points: p });
    teamPoints += Math.max(0, p);
  }
  if (heroes.some((h) => h.leader)) links.push({ text: "A leader on the team", points: 40 });
  if (STATS.every((_, i) => heroes.some((h) => h.s[i] >= 6))) links.push({ text: "No weak spot", points: 60 });
  const raw = rounds.reduce((a, r) => a + r.points, 0) + links.reduce((a, l) => a + l.points, 0);
  // some plans are harder than others, so the score is measured against the best team there is for this plan:
  // the perfect draft is always worth 1,000 (TEAM_BEST is made by tools/team-best.mjs; run it after changing anything here)
  const best = TEAM_BEST[plan.key] ?? raw;
  return { ok: true, score: Math.min(TEAM_MAX, Math.round((TEAM_MAX * raw) / Math.max(1, best))), raw, cost, rounds, links };
}
/** A team stops Doom at 775 of 1,000 (the user's choice, 2026-12-09): about 13% of all possible teams get there, and players who
    read the clues do better than that. This only decides the wording and the ending of the fight; the score is untouched. */
export const STOP_AT = 775;
export const CLOSE_AT = 700;
export const verdict = (score: number) => (score >= STOP_AT ? "Doom is stopped." : score >= CLOSE_AT ? "So close. Doom wins, but only just." : "Doom wins. Your team falls.");
