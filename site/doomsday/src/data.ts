import raw from "./data/titles.json";
import links from "./data/links.json";

export type Level = "essential" | "recommended" | "optional";
export interface Title {
  id: string;
  title: string;
  year: number;
  type: "film" | "series";
  universe: "mcu" | "xmen" | "spider" | "ff";
  level: Level;
  story: number;
  minutes: number;
  note: string;
  tip?: string;
  parts?: string[];
  barcode?: string;
  /** Worldwide box office in US dollars (films only). */
  gross?: number;
  watch?: { stream: { name: string; url: string }[]; rent: { name: string; url: string }[]; buy: { name: string; url: string }[] };
}
export interface Quiz { q: string; o: string[]; a: number; why: string; film?: string }
export type Game =
  | { type: "guess"; title: string; intro: string; items: { img: string; a: string }[]; pool: string[] }
  | { type: "said"; title: string; intro: string; items: { q: string; a: string }[]; pool: string[] }
  | { type: "match"; title: string; intro: string; pairs: [string, string][] }
  | { type: "order"; title: string; intro: string; items: { img?: string; label: string }[] };
export interface Film { id: string; story: string[]; matters: string; points?: string[]; quiz: Quiz[]; games: Game[] }

export const TITLES = raw.titles as unknown as Title[];
export const RELEASE = new Date(raw.release);
export const LINKS = links as { instagram: string; youtube: string; handle: string; recaps: Record<string, { youtube?: string; instagram?: string; long?: string }>; claim?: { form: string; nameField: string; codeField: string; handleField?: string; direct?: boolean } };
export const EXTRAS = raw.extras as { group: string; items: { title: string; tag: string; url: string; ig: string; long?: string }[] }[];

/* Marvel's official watch order (Loki counted as two seasons). */
export const MUST_ORDER = [
  "x-men", "x2", "captain-america-first-avenger", "avengers", "infinity-war", "endgame", "loki", "loki-2",
  "shang-chi", "no-way-home", "wakanda-forever", "brave-new-world", "deadpool-wolverine", "multiverse-of-madness",
  "thunderbolts", "fantastic-four-first-steps",
];
const byId = new Map(TITLES.map((t) => [t.id, t]));
export const title = (id: string) => byId.get(id);
export const MUST = MUST_ORDER.map((id) => byId.get(id)!).filter(Boolean);
export const mustIndex = (id: string) => MUST_ORDER.indexOf(id);

// posters are cached for a week; a poster file that was replaced gets a version here so visitors see the new one at once
const POSTER_VERSION: Record<string, number> = { "daredevil-born-again-2": 2, "loki-2": 2 };
export const poster = (id: string) => `/posters/${id}.webp${POSTER_VERSION[id] ? `?v=${POSTER_VERSION[id]}` : ""}`;
export const runtime = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ""}`.trim() : `${m}m`);

const filmFiles = import.meta.glob<{ default: Film }>("./data/films/*.json");
export async function loadFilm(id: string): Promise<Film | null> {
  const file = filmFiles[`./data/films/${id}.json`];
  return file ? (await file()).default : null;
}

/* The games' random numbers. Normally the browser's own; while a challenge game is open the game stage swaps in a
   generator started from the seed the server sent with the ticket, so the rounds cannot be seen in advance. */
let source: () => number = Math.random;
let fromServer = false;
export const random = () => source();
/** True while the open game was dealt by the challenge server. */
export const seeded = () => fromServer;
export function setRandom(fn: (() => number) | null, server = false) {
  source = fn ?? Math.random;
  fromServer = !!fn && server;
}
/** A random whole number from 0 to n − 1. */
export const pick = (n: number) => Math.floor(random() * n);

export function shuffle<T>(list: T[], rand: () => number = random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
