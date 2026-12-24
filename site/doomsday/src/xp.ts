import { getStore, setStore, useStore } from "./store";

/* XP is the total of every game's points, kept on this device. Each level unlocks a new TVA card. */
export const LEVELS = [
  { name: "Variant", min: 0, card: "Variant card" },
  { name: "TVA Recruit", min: 1500, card: "Recruit badge" },
  { name: "Hunter", min: 5000, card: "Hunter card" },
  { name: "Agent", min: 12000, card: "Timeline card" },
  { name: "Timekeeper", min: 25000, card: "Timekeeper card" },
];

export function levelOf(xp: number) {
  let index = 0;
  LEVELS.forEach((l, i) => xp >= l.min && (index = i));
  const next = LEVELS[index + 1];
  const min = LEVELS[index].min;
  return { index, name: LEVELS[index].name, next, toGo: next ? next.min - xp : 0, progress: next ? (xp - min) / (next.min - min) : 1 };
}

/* Replaying the same game on the same day pays less, so nobody can reach the top by repeating one easy game:
   first play of the day gives full XP, the second gives half, later ones a tenth. Each game is full again the next day. */
const REPLAY = [1, 0.5];
const REPLAY_REST = 0.1;
/* Every game's points count 1.25× as XP (user, 2026-12-01: make Timekeeper "a little bit easy, not very tough"; the target stays 25,000). */
const BOOST = 1.25;
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/* Play history: how many games earned XP, on how many different days, and how much XP was already there when the
   history began (players from before the history existed). It travels inside the claim code, so the owner's checker
   can see how the XP was earned. */
export interface Hist { n: number; d: number; last: string; gx: number }
const NO_HIST: Hist = { n: 0, d: 0, last: "", gx: 0 };
export const playHistory = () => getStore<Hist>("hist", NO_HIST);

/* The seal: a check sum over the XP, the play history and today's replay log. If any of them is changed by hand in the
   browser's storage, the sum no longer fits and the progress starts again from zero. The site has no server, so this
   cannot stop someone who reads this code, but it stops editing the number, and the history in the claim code shows the rest. */
const SEAL = "tva-ledger-1610";
function sum(text: string) {
  let [a, b] = [2166136261, 3339675911];
  for (const c of text) {
    a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0;
    b = Math.imul(b ^ c.charCodeAt(0), 2246822519) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}
const sealNow = () => sum(`${SEAL}|${getStore<number>("xp", 0)}|${getStore<number>("played", 0)}|${JSON.stringify(playHistory())}|${JSON.stringify(getStore<PlayLog>("plays", NO_LOG))}`);
export function sealXp() {
  setStore("seal", sealNow());
}
/** Run once when the site opens. */
export function checkXp() {
  const seal = getStore<string>("seal", "");
  const xp = getStore<number>("xp", 0);
  if (!seal) {
    // a new visitor, or a player from before the seal existed: their XP is kept and marked as "from before the history"
    if (xp > 0) setStore("hist", { n: getStore<number>("played", 0), d: 1, last: "", gx: xp });
    return sealXp();
  }
  if (seal === sealNow()) return;
  setStore("xp", 0);
  setStore("played", 0);
  setStore("hist", NO_HIST);
  setStore("plays", { day: "", n: {} });
  sealXp();
}

/* Variety bonus (user, 2026-12-01): winning (scoring in) several different kinds of game on the same day pays extra,
   once per day each: most of them, then all of them. Only the games on the Games page count as "kinds". */
export const GAME_TYPES = ["daily", "first", "colours", "pixel", "mega", "timeline", "memory", "slide", "word"];
/** The games that count for the "highest score wins" challenge (the server's list is functions/_limits.ts; keep them the same). */
export const CH_GAMES = [...GAME_TYPES, "zoom", "odd", "higher", "boxoffice", "scramble", "team"];
export const VARIETY = [
  { need: 6, bonus: 750, name: "Explorer bonus" },
  { need: GAME_TYPES.length, bonus: 1500, name: "Full house bonus" },
];
type PlayLog = { day: string; n: Record<string, number>; won?: string[] };
const NO_LOG: PlayLog = { day: "", n: {} };
/** The kinds of game won today. */
export function useWonToday() {
  const [log] = useStore<PlayLog>("plays", NO_LOG);
  return log.day === today() ? log.won ?? [] : [];
}

/** Adds XP for a finished game (`key` names the game) and says whether a new level was reached. `bonus` is never reduced. */
export function addXp(points: number, key: string, bonus = 0) {
  const log = getStore<PlayLog>("plays", NO_LOG);
  const n = log.day === today() ? log.n : {};
  const wonBefore = log.day === today() ? log.won ?? [] : [];
  const won = points > 0 && GAME_TYPES.includes(key) && !wonBefore.includes(key) ? [...wonBefore, key] : wonBefore;
  const steps = VARIETY.filter((v) => wonBefore.length < v.need && won.length >= v.need);
  const variety = steps.reduce((a, v) => a + v.bonus, 0);
  const played = n[key] ?? 0;
  const factor = REPLAY[played] ?? REPLAY_REST;
  setStore("plays", { day: today(), n: { ...n, [key]: played + 1 }, won });
  const before = getStore<number>("xp", 0);
  const after = before + Math.max(0, Math.round(points * factor * BOOST)) + bonus + variety;
  setStore("xp", after);
  setStore("played", getStore<number>("played", 0) + 1);
  const h = playHistory();
  setStore("hist", { ...h, n: h.n + 1, d: h.d + (h.last === today() ? 0 : 1), last: today() });
  sealXp();
  const [a, b] = [levelOf(before), levelOf(after)];
  return { gained: after - before, total: after, level: b, leveled: b.index > a.index, variety, varietyName: steps.at(-1)?.name ?? "", won: won.length, factor, nextFactor: REPLAY[played + 1] ?? REPLAY_REST };
}

export function useXp() {
  const [xp] = useStore<number>("xp", 0);
  const [played] = useStore<number>("played", 0);
  return { xp, played, level: levelOf(xp) };
}
export const fmt = (n: number) => n.toLocaleString("en-IN");
