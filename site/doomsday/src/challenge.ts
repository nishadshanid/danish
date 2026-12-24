/* The "highest score wins" challenge, player side. Scores are kept by the server (functions/api); this file only
   holds the login it was given and asks the server for tickets and totals. Nothing here can raise a score by itself. */
import cfg from "./data/challenge.json";
import type { Fight, Stat } from "./games/teamData.ts";
import { getStore, setStore, useStore } from "./store";

export interface Me { handle: string; total: number; today: number; parts: { games: number; hourly: number; hourlyPlayed: number; boss: number }; day: string; plays: Record<string, { n: number; best: number }>; perDay: number; games: string[]; hourlyCount: number; end: string }
type Login = { token: string; handle: string };
const NO_LOGIN: Login = { token: "", handle: "" }; // one shared fallback for "ch" (the store keeps the first one it sees)
const NO_ME: Me | null = null;

/** Off in normal builds until challenge.json says live. VITE_CHALLENGE=1 turns it on for local tests only. */
const LIVE = cfg.live || import.meta.env.VITE_CHALLENGE === "1";
const FORCED = !cfg.live && import.meta.env.VITE_CHALLENGE === "1";
export const CHALLENGE_END = new Date(cfg.end);
export const PLAYS_PER_DAY = cfg.playsPerDay;
/** True while the contest is running. */
export const challengeOn = () => LIVE && Date.now() < CHALLENGE_END.getTime() && (FORCED || Date.now() >= Date.parse(cfg.start));

function device() {
  let id = getStore<string>("chDev", "");
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20);
    setStore("chDev", id);
  }
  return id;
}
async function api<T>(path: string, body?: unknown): Promise<T> {
  const token = getStore<Login>("ch", NO_LOGIN).token;
  const res = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    headers: { ...(body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: "Bearer " + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (res.status === 401 && path !== "join" && token) leave(); // the login is no longer good
  if (!res.ok) throw new Error(data.error || "Could not reach the challenge server.");
  return data;
}

export const joined = () => !!getStore<Login>("ch", NO_LOGIN).token;
export function leave() {
  setStore("ch", NO_LOGIN);
  setStore("chMe", NO_ME);
}
export async function join(handle: string, pin: string) {
  const r = await api<{ token: string; created: boolean; me: Me }>("join", { handle, pin, dev: device() });
  setStore("ch", { token: r.token, handle: r.me.handle });
  setStore("chMe", r.me);
  return r;
}
export async function refresh() {
  if (!joined()) return;
  try {
    setStore("chMe", await api<Me>("me"));
  } catch {
    /* offline: keep what is shown */
  }
}

export type Slot = "g" | "hour" | "boss";
export type Ticket = { ticket: string | null; seed?: number; play: number; perDay: number; game: string; mult?: number; plan?: { threats: Stat[] } } | { error: string };
/** Asked when a game opens. No ticket means today's plays of this game are used up (or there is no connection). */
export async function startGame(game: string, slot: Slot = "g"): Promise<Ticket> {
  try {
    return await api<Exclude<Ticket, { error: string }>>("start", slot === "g" ? { game } : { slot });
  } catch (e) {
    return { error: e instanceof Error && navigator.onLine ? e.message : "No internet, so this game is not counted for the challenge." };
  }
}
export type Counted = { counted: boolean; cp: number; gained: number; slot: Slot; reason: string; fight?: Fight; me: Me } | { error: string };
/** Sent when the game ends. Tried three times, since a lost result is a lost play. `picks` is only for Build your team. */
export async function finishGame(ticket: string, points: number, picks?: string[]): Promise<Counted> {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await api<Exclude<Counted, { error: string }>>("finish", { ticket, points, picks, dev: device() });
      setStore("chMe", r.me);
      return r;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (i === 2 || /already counted|No such|team|hero|budget/i.test(msg)) return { error: msg && navigator.onLine ? msg : "No internet: this result did not reach the challenge server." };
      await new Promise((ok) => setTimeout(ok, 800 * (i + 1)));
    }
  }
  return { error: "Could not send the result." };
}

/* ---------- what is on right now: the hourly round and the Boss round ---------- */
export interface Live {
  on: boolean; day: string; hour: number; from: number; to: number; hourlyCount: number; next: number;
  hourly: { game: string; name: string; mult: number; ends: number; played: boolean; cp: number } | null;
  boss: { game: string; name: string; mult: number; played: boolean; cp: number };
}
const NO_LIVE: Live | null = null;
export async function refreshLive() {
  try {
    const l = await api<Live>("now");
    setStore("chLive", l.on ? l : NO_LIVE);
  } catch {
    /* offline: keep what is shown */
  }
}
export function useLive() {
  const [live] = useStore<Live | null>("chLive", NO_LIVE);
  return live;
}

export function useChallenge() {
  const [login] = useStore<Login>("ch", NO_LOGIN);
  const [me] = useStore<Me | null>("chMe", NO_ME);
  return { on: challengeOn(), joined: !!login.token, handle: login.handle, me };
}
