/* Quiz questions made fresh from the film list itself (years, running times, universes, box office), so there is no
   fixed set to learn by heart. Every question has exactly one right answer: ties are never asked.
   tools/question-check.mjs runs this thousands of times and checks that. */
import { runtime, shuffle, TITLES, type Quiz, type Title } from "../data";

type Rand = () => number;
const FILMS = TITLES.filter((t) => t.type === "film");
const UNIVERSE: Record<string, string> = { mcu: "the Marvel Cinematic Universe", xmen: "Fox's X-Men films", spider: "Sony's Spider-Man films", ff: "the older Fantastic Four films" };
const money = (n: number) => (n >= 1e9 ? `$${(n / 1e9).toFixed(2)} billion` : `$${Math.round(n / 1e6)} million`);
const ask = (q: string, right: string, wrong: string[], why: string, rand: Rand): Quiz => {
  const o = shuffle([right, ...wrong], rand);
  return { q, o, a: o.indexOf(right), why };
};
/** Up to `n` titles from `pool` whose `value`s are at least `gap` apart from each other. */
function spread(pool: Title[], n: number, value: (t: Title) => number, gap: number, rand: Rand) {
  const out: Title[] = [];
  for (const t of shuffle(pool, rand)) {
    if (out.every((o) => Math.abs(value(o) - value(t)) >= gap)) out.push(t);
    if (out.length === n) break;
  }
  return out;
}

const MAKERS: ((rand: Rand) => Quiz | null)[] = [
  // which came out first / last
  (rand) => {
    const four = spread(TITLES, 4, (t) => t.year, 1, rand);
    if (four.length < 4) return null;
    const first = rand() < 0.5;
    const right = [...four].sort((a, b) => (first ? a.year - b.year : b.year - a.year))[0];
    return ask(first ? "Which of these came out first?" : "Which of these is the newest?", right.title, four.filter((t) => t !== right).map((t) => t.title), four.sort((a, b) => a.year - b.year).map((t) => `${t.title} (${t.year})`).join(", ") + ".", rand);
  },
  // the release year of one title
  (rand) => {
    const t = TITLES[Math.floor(rand() * TITLES.length)];
    const near = shuffle([-3, -2, -1, 1, 2, 3], rand).slice(0, 3).map((d) => String(t.year + d));
    return ask(`In which year did ${t.title} come out?`, String(t.year), near, "", rand);
  },
  // longest / shortest film
  (rand) => {
    const four = spread(FILMS, 4, (t) => t.minutes, 6, rand);
    if (four.length < 4) return null;
    const long = rand() < 0.5;
    const right = [...four].sort((a, b) => (long ? b.minutes - a.minutes : a.minutes - b.minutes))[0];
    return ask(long ? "Which of these films is the longest?" : "Which of these films is the shortest?", right.title, four.filter((t) => t !== right).map((t) => t.title), four.sort((a, b) => b.minutes - a.minutes).map((t) => `${t.title} (${runtime(t.minutes)})`).join(", ") + ".", rand);
  },
  // the one that is not from the same universe
  (rand) => {
    const [home, away] = rand() < 0.6 ? ["mcu", shuffle(["xmen", "spider", "ff"], rand)[0]] : [shuffle(["xmen", "spider"], rand)[0], "mcu"];
    const odd = shuffle(TITLES.filter((t) => t.universe === away), rand)[0];
    const rest = shuffle(TITLES.filter((t) => t.universe === home), rand).slice(0, 3);
    if (!odd || rest.length < 3) return null;
    return ask(`Which of these is NOT part of ${UNIVERSE[home]}?`, odd.title, rest.map((t) => t.title), `${odd.title} belongs to ${UNIVERSE[away]}.`, rand);
  },
  // the series among films, or the film among series
  (rand) => {
    const series = rand() < 0.5;
    const odd = shuffle(TITLES.filter((t) => (t.type === "series") === series), rand)[0];
    const rest = shuffle(TITLES.filter((t) => (t.type === "series") !== series), rand).slice(0, 3);
    return ask(series ? "Which of these is a series, not a film?" : "Which of these is a film, not a series?", odd.title, rest.map((t) => t.title), "", rand);
  },
  // two titles from the same year
  (rand) => {
    const t = TITLES[Math.floor(rand() * TITLES.length)];
    const same = shuffle(TITLES.filter((x) => x.year === t.year && x !== t), rand)[0];
    const others = spread(TITLES.filter((x) => x.year !== t.year), 3, (x) => x.year, 1, rand);
    if (!same || others.length < 3) return null;
    return ask(`Which of these came out in the same year as ${t.title}?`, same.title, others.map((x) => x.title), `Both came out in ${t.year}.`, rand);
  },
  // box office: the biggest of four (only asked when they are clearly apart)
  (rand) => {
    const pool = FILMS.filter((t) => t.gross);
    const four: Title[] = [];
    for (const t of shuffle(pool, rand)) {
      if (four.every((o) => Math.max(o.gross!, t.gross!) / Math.min(o.gross!, t.gross!) >= 1.08)) four.push(t);
      if (four.length === 4) break;
    }
    if (four.length < 4) return null;
    const right = [...four].sort((a, b) => b.gross! - a.gross!)[0];
    return ask("Which of these films collected the most money worldwide?", right.title, four.filter((t) => t !== right).map((t) => t.title), four.sort((a, b) => b.gross! - a.gross!).map((t) => `${t.title} (${money(t.gross!)})`).join(", ") + ".", rand);
  },
];

/** `n` different made-up-on-the-spot questions. */
export function makeQuestions(n: number, rand: Rand): Quiz[] {
  const out: Quiz[] = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < n && i < n * 40; i++) {
    const q = MAKERS[Math.floor(rand() * MAKERS.length)](rand);
    if (!q || seen.has(q.q + q.o[q.a]) || new Set(q.o).size !== 4) continue;
    seen.add(q.q + q.o[q.a]);
    out.push(q);
  }
  return out;
}

/** Three wrong film names that could pass for the right one: same universe and close in time where possible. */
export function lookalikes(t: Title, rand: Rand, pool: Title[] = TITLES): Title[] {
  const others = shuffle(pool.filter((x) => x.id !== t.id), rand);
  const near = others.filter((x) => x.universe === t.universe && Math.abs(x.year - t.year) <= 5);
  return [...near, ...others.filter((x) => !near.includes(x))].slice(0, 3);
}
