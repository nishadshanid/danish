import { RELEASE, title, type Film, type Quiz } from "../data";
import { getStore, setStore } from "../store";

/** Small seeded random number maker, so the daily challenge is the same for everyone on a given day. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const films = import.meta.glob<{ default: Film }>("../data/films/*.json");
let cache: Promise<Quiz[]> | null = null;
/** Every quiz question on the site: 5 per must-watch film plus the daily-story trivia. */
export function loadQuestions(): Promise<Quiz[]> {
  cache ??= (async () => {
    const all = await Promise.all(Object.keys(films).sort().map((k) => films[k]()));
    const more = import.meta.glob<{ default: Quiz[] }>("../data/trivia*.json"); // trivia.json plus later batches (trivia2.json, …)
    const trivia = (await Promise.all(Object.keys(more).sort().map((k) => more[k]()))).flatMap((m) => m.default);
    const seen = new Set<string>();
    // film questions carry their film's name, shown above the question, so none is unclear out of context
    const fromFilms = all.flatMap((f) => f.default.quiz.map((q) => ({ ...q, film: title(f.default.id)?.title })));
    return [...fromFilms, ...trivia].filter((q) => !seen.has(q.q) && !!seen.add(q.q));
  })();
  return cache;
}
/** Every clean character portrait used by the film pages' face games. */
export async function loadFaces(): Promise<{ img: string; a: string; pool: string[] }[]> {
  const all = await Promise.all(Object.keys(films).sort().map((k) => films[k]()));
  const seen = new Set<string>();
  return all.flatMap((f) => f.default.games.flatMap((g) => (g.type === "guess" ? g.items.map((it) => ({ ...it, pool: g.pool })) : []))).filter((it) => !seen.has(it.a) && !!seen.add(it.a));
}

/* ---------- daily challenge ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function daysLeft(d = new Date()) {
  return Math.max(0, Math.ceil((RELEASE.getTime() - d.getTime()) / 86400000));
}
export function daySeed(key = dayKey()) {
  return Number(key.replaceAll("-", ""));
}
type Log = Record<string, number>; // date -> points
export function dailyState() {
  const log = getStore<Log>("daily", {});
  let streak = 0;
  const d = new Date();
  if (log[dayKey(d)] == null) d.setDate(d.getDate() - 1); // today not played yet: count up to yesterday
  while (log[dayKey(d)] != null) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return { doneToday: log[dayKey()] != null, today: log[dayKey()] ?? null, streak, days: Object.keys(log).length };
}
export function recordDaily(points: number) {
  const log = getStore<Log>("daily", {});
  const key = dayKey();
  if (log[key] == null || points > log[key]) setStore("daily", { ...log, [key]: points });
}
