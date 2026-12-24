/* The challenge server (Cloudflare Pages Functions + a D1 database).
   Scores live here, not on the phone: a game counts only if the server handed out a ticket when it was opened
   and got the result back on that ticket, once, inside the limits in ../_limits.ts.
   Needs: DB (D1), SECRET (signs logins, scrambles PINs), OWNER_KEY (the owner page). CH_LIVE=1 forces the contest on for local tests. */
import cfg from "../../src/data/challenge.json";
import { planFor, scoreTeam, type Fight } from "../../src/games/teamData.ts";
import { GAMES, HOUR_FROM, HOUR_TO, HOURLY, HOURLY_COUNT, LIMITS, NAMES, ROUNDS_PER_DAY, TICKET_SECONDS } from "../_limits";

interface Stmt { bind(...v: unknown[]): Stmt; first<T = Record<string, unknown>>(): Promise<T | null>; all<T = Record<string, unknown>>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number; last_row_id: number } }> }
interface D1 { prepare(sql: string): Stmt; batch(s: Stmt[]): Promise<unknown> }
interface Env { DB: D1; SECRET: string; OWNER_KEY: string; CH_LIVE?: string }
interface Ctx { request: Request; env: Env; params: { path?: string[] } }

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (id INTEGER PRIMARY KEY, handle TEXT UNIQUE NOT NULL, pin TEXT NOT NULL, created INTEGER NOT NULL, ip TEXT, dev TEXT, fails INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0, reached INTEGER NOT NULL DEFAULT 0, banned INTEGER NOT NULL DEFAULT 0)`,
  // slot: 'g' = a normal game (two a day each), 'h09' … 'h22' = that hour's round, 'boss' = the daily Boss round
  `CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, player INTEGER NOT NULL, game TEXT NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL DEFAULT 'g', seed INTEGER NOT NULL DEFAULT 0, mult INTEGER NOT NULL DEFAULT 1, started INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS tickets_day ON tickets (player, day, slot, game)`,
  // points = what the game gave, cp = challenge points (every game is worth up to 1,000)
  `CREATE TABLE IF NOT EXISTS games (id INTEGER PRIMARY KEY, player INTEGER NOT NULL, game TEXT NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL DEFAULT 'g', points INTEGER NOT NULL, cp INTEGER NOT NULL DEFAULT 0, secs REAL NOT NULL, at INTEGER NOT NULL, counted INTEGER NOT NULL, flag TEXT NOT NULL DEFAULT '', ip TEXT, dev TEXT)`,
  `CREATE INDEX IF NOT EXISTS games_player ON games (player, at)`,
  `CREATE TABLE IF NOT EXISTS best (player INTEGER NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL, game TEXT NOT NULL, cp INTEGER NOT NULL, PRIMARY KEY (player, day, slot, game))`,
  `CREATE TABLE IF NOT EXISTS days (player INTEGER NOT NULL, day TEXT NOT NULL, points INTEGER NOT NULL, PRIMARY KEY (player, day))`,
  // the owner's own picks for an hour or a Boss round; anything not here runs by itself
  `CREATE TABLE IF NOT EXISTS specials (day TEXT NOT NULL, slot TEXT NOT NULL, game TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', mult INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, slot))`,
];
let ready = false;
async function db(env: Env) {
  if (!ready) {
    await env.DB.batch(SCHEMA.map((s) => env.DB.prepare(s)));
    ready = true;
  }
  return env.DB;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const fail = (error: string, status = 400, more: Record<string, unknown> = {}) => json({ error, ...more }, status);
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const sha = async (text: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
async function sign(env: Env, text: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text))).slice(0, 40);
}
/** The contest day, in India time, decided here and not by the phone's clock. */
const dayOf = (ms: number) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);
const START = Date.parse(cfg.start);
const END = Date.parse(cfg.end);
const isLive = (env: Env) => cfg.live || env.CH_LIVE === "1";
function closed(env: Env, now: number) {
  if (!isLive(env)) return "The challenge is not open.";
  if (env.CH_LIVE !== "1" && now < START) return "The challenge has not started yet.";
  if (now >= END) return "The challenge is over.";
  return "";
}
const ipOf = async (c: Ctx) => (await sha(c.env.SECRET + ":" + (c.request.headers.get("cf-connecting-ip") ?? "local"))).slice(0, 12);
const cleanDev = (v: unknown) => (typeof v === "string" ? v.replace(/[^A-Za-z0-9]/g, "").slice(0, 24) : "");

async function tokenFor(env: Env, id: number) {
  const body = `${id}.${Math.floor(END / 1000) + 30 * 86400}`;
  return `${body}.${await sign(env, body)}`;
}
async function playerOf(c: Ctx) {
  const t = (c.request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  const [id, exp, mac] = t.split(".");
  if (!id || !exp || !mac || mac !== (await sign(c.env, `${id}.${exp}`)) || +exp * 1000 < Date.now()) return null;
  const d = await db(c.env);
  const p = await d.prepare("SELECT id, handle, total, banned FROM players WHERE id = ?").bind(+id).first<{ id: number; handle: string; total: number; banned: number }>();
  return p && !p.banned ? p : null;
}
const hourOf = (ms: number) => new Date(ms + 5.5 * 3600e3).getUTCHours();
const slotOf = (hour: number) => "h" + String(hour).padStart(2, "0");
/** A number from 0 to 2³² − 1 that only the server can work out. */
const secretNumber = async (env: Env, text: string) => parseInt((await sign(env, text)).slice(0, 8), 16);
interface Special { game: string; title: string; mult: number }
/** What runs in a slot: the owner's pick if there is one, otherwise the server's own choice. */
async function special(env: Env, d: D1, day: string, slot: string): Promise<Special> {
  const own = await d.prepare("SELECT game, title, mult FROM specials WHERE day = ? AND slot = ?").bind(day, slot).first<Special>();
  if (own && LIMITS[own.game]) return own;
  if (slot === "boss") return { game: "boss", title: "", mult: 1 };
  // the day's hourly games come from one secret shuffle of the list, so the same game never runs two hours in a row
  let x = (await secretNumber(env, `hours:${day}`)) || 1;
  const order = [...HOURLY];
  for (let i = order.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = x % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { game: order[(+slot.slice(1) - HOUR_FROM) % order.length], title: "", mult: 1 };
}
/** The hours with a surprise round on a day: a secret pick of a few hours between 9 am and 11 pm, plus any hour the owner
    has set a round for. The site never shows them ahead of time; the owner posts them on the Instagram Story. */
async function roundHours(env: Env, d: D1, day: string): Promise<Set<number>> {
  let x = (await secretNumber(env, `roundhours:${day}`)) || 1;
  const hours = Array.from({ length: HOUR_TO - HOUR_FROM }, (_, i) => HOUR_FROM + i);
  for (let i = hours.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = x % (i + 1);
    [hours[i], hours[j]] = [hours[j], hours[i]];
  }
  const own = (await d.prepare("SELECT slot FROM specials WHERE day = ? AND slot LIKE 'h%'").bind(day).all<{ slot: string }>()).results.map((r) => +r.slot.slice(1));
  return new Set([...hours.slice(0, ROUNDS_PER_DAY), ...own]);
}
/** A day's challenge points: every normal game's best, the best few hourly rounds, and the Boss round. */
async function dayPoints(d: D1, id: number, day: string) {
  const rows = (await d.prepare("SELECT slot, cp FROM best WHERE player = ? AND day = ?").bind(id, day).all<{ slot: string; cp: number }>()).results;
  const hourly = rows.filter((r) => r.slot.startsWith("h")).map((r) => r.cp).sort((a, b) => b - a);
  const kept = hourly.slice(0, HOURLY_COUNT).reduce((a, b) => a + b, 0);
  return { games: rows.filter((r) => r.slot === "g").reduce((a, r) => a + r.cp, 0), hourly: kept, hourlyPlayed: hourly.length, boss: rows.find((r) => r.slot === "boss")?.cp ?? 0 };
}
async function summary(d: D1, id: number, day: string) {
  const p = await d.prepare("SELECT handle, total FROM players WHERE id = ?").bind(id).first<{ handle: string; total: number }>();
  const best = await d.prepare("SELECT game, cp FROM best WHERE player = ? AND day = ? AND slot = 'g'").bind(id, day).all<{ game: string; cp: number }>();
  const used = await d.prepare("SELECT game, COUNT(*) AS n FROM tickets WHERE player = ? AND day = ? AND slot = 'g' GROUP BY game").bind(id, day).all<{ game: string; n: number }>();
  const plays: Record<string, { n: number; best: number }> = {};
  for (const u of used.results) plays[u.game] = { n: u.n, best: 0 };
  for (const b of best.results) plays[b.game] = { n: plays[b.game]?.n ?? 0, best: b.cp };
  const pts = await dayPoints(d, id, day);
  return { handle: p!.handle, total: p!.total, today: pts.games + pts.hourly + pts.boss, parts: pts, day, plays, perDay: cfg.playsPerDay, games: GAMES, hourlyCount: HOURLY_COUNT, end: cfg.end };
}

/* ---------- player calls ---------- */
async function join(c: Ctx) {
  const now = Date.now();
  const why = closed(c.env, now);
  if (why) return fail(why, 403);
  const b = (await c.request.json().catch(() => ({}))) as { handle?: string; pin?: string; dev?: string };
  const handle = String(b.handle ?? "").trim().replace(/^@+/, "").toLowerCase();
  const pin = String(b.pin ?? "");
  if (!/^[a-z0-9._]{2,30}$/.test(handle)) return fail("Type your Instagram handle, like danishofalltrades.");
  if (!/^\d{4}$/.test(pin)) return fail("The PIN is 4 digits.");
  const d = await db(c.env);
  const [ip, dev] = [await ipOf(c), cleanDev(b.dev)];
  const hash = await sha(`${c.env.SECRET}:${handle}:${pin}`);
  const p = await d.prepare("SELECT id, pin, fails, locked, banned FROM players WHERE handle = ?").bind(handle).first<{ id: number; pin: string; fails: number; locked: number; banned: number }>();
  if (p) {
    if (p.banned) return fail("This handle cannot play the challenge. DM us on Instagram if that is a mistake.", 403);
    if (p.locked > now) return fail(`Too many wrong PINs. Try again in ${Math.ceil((p.locked - now) / 60000)} minutes.`, 429);
    if (p.pin !== hash) {
      const fails = p.fails + 1;
      await d.prepare("UPDATE players SET fails = ?, locked = ? WHERE id = ?").bind(fails >= 5 ? 0 : fails, fails >= 5 ? now + 15 * 60000 : 0, p.id).run();
      return fail(fails >= 5 ? "Too many wrong PINs. Try again in 15 minutes." : "This handle has already joined, and that is not its PIN.", 401);
    }
    await d.prepare("UPDATE players SET fails = 0, locked = 0 WHERE id = ?").bind(p.id).run();
    return json({ token: await tokenFor(c.env, p.id), created: false, me: await summary(d, p.id, dayOf(now)) });
  }
  // a new player: only a few new handles a day from one phone. The network limit is loose on purpose:
  // phone networks in India put thousands of people behind one address, so it only stops a flood.
  const since = now - 86400e3;
  const made = await d.prepare("SELECT SUM(ip = ?1) AS byIp, SUM(dev = ?2 AND ?2 <> '') AS byDev FROM players WHERE created > ?3").bind(ip, dev, since).first<{ byIp: number | null; byDev: number | null }>();
  if ((made?.byIp ?? 0) >= 150 || (made?.byDev ?? 0) >= 3) return fail("Too many new handles from here today. Try again tomorrow.", 429);
  const r = await d.prepare("INSERT INTO players (handle, pin, created, ip, dev) VALUES (?, ?, ?, ?, ?)").bind(handle, hash, now, ip, dev).run();
  return json({ token: await tokenFor(c.env, r.meta.last_row_id), created: true, me: await summary(d, r.meta.last_row_id, dayOf(now)) });
}

async function start(c: Ctx) {
  const now = Date.now();
  const why = closed(c.env, now);
  if (why) return fail(why, 403);
  const p = await playerOf(c);
  if (!p) return fail("Join the challenge first.", 401);
  const b = (await c.request.json().catch(() => ({}))) as { game?: string; slot?: string };
  const d = await db(c.env);
  const day = dayOf(now);
  let game = String(b.game ?? "");
  let slot = "g";
  let mult = 1;
  let perDay = cfg.playsPerDay;
  if (b.slot === "hour" || b.slot === "boss") {
    const hour = hourOf(now);
    if (b.slot === "hour" && (hour < HOUR_FROM || hour >= HOUR_TO || !(await roundHours(c.env, d, day)).has(hour))) return fail("No surprise round right now. Today's times are on our Instagram Story.", 403);
    slot = b.slot === "hour" ? slotOf(hour) : "boss";
    const sp = await special(c.env, d, day, slot);
    [game, mult, perDay] = [sp.game, sp.mult, 1];
  } else if (!GAMES.includes(game)) return fail("This game is not part of the challenge.");
  const used = (await d.prepare("SELECT COUNT(*) AS n FROM tickets WHERE player = ? AND day = ? AND slot = ? AND (slot <> 'g' OR game = ?)").bind(p.id, day, slot, game).first<{ n: number }>())!.n;
  if (used >= perDay) return json({ ticket: null, play: used, perDay, game });
  const id = crypto.randomUUID();
  // an hourly round is the same kind of game for everyone, but each player is dealt their own rounds
  const seed = slot === "g" ? crypto.getRandomValues(new Uint32Array(1))[0] : await secretNumber(c.env, `deal:${day}:${slot}:${p.id}`);
  await d.prepare("INSERT INTO tickets (id, player, game, day, slot, seed, mult, started) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(id, p.id, game, day, slot, seed, mult, now).run();
  // Build your team: the phone is told the three threats, not how heavy each one is
  const plan = game === "team" ? { threats: planFor(await secretNumber(c.env, "team:" + id)).threats } : undefined;
  return json({ ticket: id, seed, play: used + 1, perDay, game, mult, plan });
}

async function finish(c: Ctx) {
  const now = Date.now();
  const p = await playerOf(c);
  if (!p) return fail("Join the challenge first.", 401);
  const b = (await c.request.json().catch(() => ({}))) as { ticket?: string; points?: number; dev?: string; picks?: string[] };
  const d = await db(c.env);
  const t = await d.prepare("SELECT id, game, day, slot, mult, started, done FROM tickets WHERE id = ? AND player = ?").bind(String(b.ticket ?? ""), p.id).first<{ id: string; game: string; day: string; slot: string; mult: number; started: number; done: number }>();
  if (!t) return fail("No such game ticket.", 404);
  let points = Number(b.points);
  let fight: Fight | undefined;
  if (t.game === "team") {
    // the score comes from the five picks, worked out here; whatever number the phone sent is ignored
    fight = scoreTeam(Array.isArray(b.picks) ? b.picks.map(String) : [], planFor(await secretNumber(c.env, "team:" + t.id)));
    if (!fight.ok) return fail(fight.error ?? "Bad team."); // the ticket is not used up: the player can fix the team
    points = fight.score;
  }
  if (!Number.isInteger(points) || points < 0) return fail("Bad result.");
  // a ticket is used up in one step, so the same result cannot be sent twice
  const took = await d.prepare("UPDATE tickets SET done = 1 WHERE id = ? AND done = 0").bind(t.id).run();
  if (!took.meta.changes) return fail("This game was already counted.", 409);
  const lim = LIMITS[t.game];
  const secs = (now - t.started) / 1000;
  const need = points > 0 ? lim.base + (points / 1000) * lim.per1000 : 0;
  let flag = "";
  if (points > lim.max) flag = "over-max";
  else if (secs < need) flag = "too-fast";
  else if (secs > TICKET_SECONDS || now >= END + 60000) flag = "too-late";
  const ok = !flag;
  if (ok && points >= lim.max * 0.9) flag = "near-max";
  else if (ok && points > 0 && secs < need * 1.6) flag = "quick";
  const worth = lim.worth ?? 1000;
  const cp = ok ? Math.min(worth, Math.round((worth * points) / lim.max)) * t.mult : 0;
  let gained = 0;
  if (cp > 0) {
    const old = (await d.prepare("SELECT cp FROM best WHERE player = ? AND day = ? AND slot = ? AND game = ?").bind(p.id, t.day, t.slot, t.game).first<{ cp: number }>())?.cp ?? 0;
    if (cp > old) {
      await d.prepare("INSERT INTO best (player, day, slot, game, cp) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (player, day, slot, game) DO UPDATE SET cp = ?5").bind(p.id, t.day, t.slot, t.game, cp).run();
      const pts = await dayPoints(d, p.id, t.day);
      await d.prepare("INSERT INTO days (player, day, points) VALUES (?1, ?2, ?3) ON CONFLICT (player, day) DO UPDATE SET points = ?3").bind(p.id, t.day, pts.games + pts.hourly + pts.boss).run();
      const total = (await d.prepare("SELECT COALESCE(SUM(points), 0) AS n FROM days WHERE player = ?").bind(p.id).first<{ n: number }>())!.n;
      gained = total - p.total;
      if (gained > 0) await d.prepare("UPDATE players SET total = ?, reached = ? WHERE id = ?").bind(total, now, p.id).run();
    }
  }
  await d.prepare("INSERT INTO games (player, game, day, slot, points, cp, secs, at, counted, flag, ip, dev) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(p.id, t.game, t.day, t.slot, points, cp, Math.round(secs * 10) / 10, now, ok ? 1 : 0, flag, await ipOf(c), cleanDev(b.dev)).run();
  return json({ counted: ok, cp, gained, slot: t.slot === "g" ? "g" : t.slot === "boss" ? "boss" : "hour", reason: ok ? "" : "This result could not be counted.", fight, me: await summary(d, p.id, dayOf(now)) });
}

async function me(c: Ctx) {
  const p = await playerOf(c);
  if (!p) return fail("Join the challenge first.", 401);
  return json(await summary(await db(c.env), p.id, dayOf(Date.now())));
}

/** What is on right now: this hour's round and today's Boss round. Works without a login (then nothing is marked as played). */
async function live(c: Ctx) {
  const now = Date.now();
  if (closed(c.env, now)) return json({ on: false });
  const d = await db(c.env);
  const [day, hour] = [dayOf(now), hourOf(now)];
  const p = await playerOf(c);
  const mine = p ? (await d.prepare("SELECT t.slot, t.done, COALESCE(b.cp, 0) AS cp FROM tickets t LEFT JOIN best b ON b.player = t.player AND b.day = t.day AND b.slot = t.slot WHERE t.player = ? AND t.day = ? AND t.slot <> 'g'").bind(p.id, day).all<{ slot: string; done: number; cp: number }>()).results : [];
  const mark = (slot: string) => ({ played: mine.some((m) => m.slot === slot), cp: mine.find((m) => m.slot === slot)?.cp ?? 0 });
  const open = hour >= HOUR_FROM && hour < HOUR_TO && (await roundHours(c.env, d, day)).has(hour);
  const hourStart = now - ((now + 5.5 * 3600e3) % 3600e3);
  const sp = open ? await special(c.env, d, day, slotOf(hour)) : null;
  const boss = await special(c.env, d, day, "boss");
  return json({
    on: true, day, hour, from: HOUR_FROM, to: HOUR_TO, hourlyCount: HOURLY_COUNT,
    hourly: sp ? { game: sp.game, name: sp.title || NAMES[sp.game], mult: sp.mult, ends: hourStart + 3600e3, ...mark(slotOf(hour)) } : null,
    next: hourStart + 3600e3, // only "look again at the top of the hour": the next round's time is not given away
    boss: { game: boss.game, name: boss.title || NAMES[boss.game], mult: boss.mult, ...mark("boss") },
  });
}

/* ---------- owner calls ---------- */
const isOwner = (c: Ctx) => !!c.env.OWNER_KEY && c.env.OWNER_KEY.length >= 12 && c.request.headers.get("x-owner-key") === c.env.OWNER_KEY;
async function board(c: Ctx) {
  const d = await db(c.env);
  const rows = await d.prepare(
    `SELECT p.id, p.handle, p.total, p.reached, p.created, p.banned, p.ip, p.dev,
       (SELECT COUNT(*) FROM games g WHERE g.player = p.id) AS games,
       (SELECT COUNT(DISTINCT g.day) FROM games g WHERE g.player = p.id) AS days,
       (SELECT COUNT(*) FROM games g WHERE g.player = p.id AND g.counted = 0) AS refused,
       (SELECT COUNT(*) FROM games g WHERE g.player = p.id AND g.flag IN ('near-max', 'quick')) AS odd,
       (SELECT COUNT(*) FROM players q WHERE q.id <> p.id AND q.dev = p.dev AND p.dev <> '') AS shared
     FROM players p ORDER BY p.banned ASC, p.total DESC, p.reached ASC LIMIT 500`,
  ).all();
  const n = await d.prepare("SELECT COUNT(*) AS players, (SELECT COUNT(*) FROM games) AS games FROM players").first();
  return json({ now: Date.now(), day: dayOf(Date.now()), start: cfg.start, end: cfg.end, live: isLive(c.env), counts: n, players: rows.results.map(({ ip: _ip, dev: _dev, ...r }) => r) });
}
async function player(c: Ctx) {
  const handle = new URL(c.request.url).searchParams.get("handle") ?? "";
  const d = await db(c.env);
  const p = await d.prepare("SELECT id, handle, total, reached, created, banned FROM players WHERE handle = ?").bind(handle).first<{ id: number }>();
  if (!p) return fail("No such player.", 404);
  const games = await d.prepare("SELECT game, day, slot, points, cp, secs, at, counted, flag FROM games WHERE player = ? ORDER BY at DESC LIMIT 400").bind(p.id).all();
  const same = await d.prepare("SELECT q.handle, q.total FROM players q, players p WHERE p.id = ?1 AND q.id <> p.id AND q.dev = p.dev AND p.dev <> '' LIMIT 30").bind(p.id).all();
  return json({ player: p, games: games.results, same: same.results, limits: LIMITS });
}
/** block: the player leaves the ranking. release: also frees the handle, so its real owner can join. unblock: back in. */
async function mark(c: Ctx) {
  const b = (await c.request.json().catch(() => ({}))) as { handle?: string; action?: string };
  const d = await db(c.env);
  const p = await d.prepare("SELECT id, handle FROM players WHERE handle = ?").bind(String(b.handle ?? "")).first<{ id: number; handle: string }>();
  if (!p) return fail("No such player.", 404);
  if (b.action === "block") await d.prepare("UPDATE players SET banned = 1 WHERE id = ?").bind(p.id).run();
  else if (b.action === "unblock") await d.prepare("UPDATE players SET banned = 0 WHERE id = ?").bind(p.id).run();
  else if (b.action === "release") await d.prepare("UPDATE players SET banned = 1, handle = ? WHERE id = ?").bind(`${p.handle}~${p.id}`, p.id).run();
  else return fail("Unknown action.");
  return json({ ok: true });
}

/** The owner's day plan: every hourly round and the Boss round of a day, with what will run in each. */
async function schedule(c: Ctx) {
  const d = await db(c.env);
  const day = new URL(c.request.url).searchParams.get("day") || dayOf(Date.now());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail("Bad day.");
  const own = new Set((await d.prepare("SELECT slot FROM specials WHERE day = ?").bind(day).all<{ slot: string }>()).results.map((r) => r.slot));
  const slots = ["boss", ...Array.from({ length: HOUR_TO - HOUR_FROM }, (_, i) => slotOf(HOUR_FROM + i))];
  const rows = [];
  const on = await roundHours(c.env, d, day);
  for (const slot of slots) {
    const sp = await special(c.env, d, day, slot);
    rows.push({ slot, game: sp.game, name: sp.title || NAMES[sp.game], mult: sp.mult, own: own.has(slot), on: slot === "boss" || on.has(+slot.slice(1)) });
  }
  return json({ day, today: dayOf(Date.now()), hour: hourOf(Date.now()), rows, hourly: HOURLY.map((g) => ({ game: g, name: NAMES[g] })) });
}
/** Set or clear the owner's pick for one slot. An hour can be any hourly game; the Boss round can only get a title and double points. */
async function setSpecial(c: Ctx) {
  const b = (await c.request.json().catch(() => ({}))) as { day?: string; slot?: string; game?: string; title?: string; mult?: number; clear?: boolean };
  const day = String(b.day ?? "");
  const slot = String(b.slot ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !(slot === "boss" || /^h(09|1\d|2[0-2])$/.test(slot))) return fail("Bad day or slot.");
  const d = await db(c.env);
  if (b.clear) {
    await d.prepare("DELETE FROM specials WHERE day = ? AND slot = ?").bind(day, slot).run();
    return json({ ok: true });
  }
  const game = slot === "boss" ? "boss" : String(b.game ?? "");
  if (slot !== "boss" && !HOURLY.includes(game)) return fail("That game cannot be an hourly round.");
  const mult = b.mult === 2 ? 2 : 1;
  const title = String(b.title ?? "").replace(/[<>]/g, "").trim().slice(0, 40);
  await d.prepare("INSERT INTO specials (day, slot, game, title, mult) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (day, slot) DO UPDATE SET game = ?3, title = ?4, mult = ?5").bind(day, slot, game, title, mult).run();
  return json({ ok: true });
}

export async function onRequest(c: Ctx): Promise<Response> {
  const path = (c.params.path ?? []).join("/");
  const post = c.request.method === "POST";
  try {
    if (!c.env.DB || !c.env.SECRET) return fail("The challenge server is not set up.", 503);
    if (path === "join" && post) return await join(c);
    if (path === "start" && post) return await start(c);
    if (path === "finish" && post) return await finish(c);
    if (path === "me") return await me(c);
    if (path === "now") return await live(c);
    if (path.startsWith("owner/")) {
      if (!isOwner(c)) return fail("Owner key needed.", 401);
      if (path === "owner/board") return await board(c);
      if (path === "owner/player") return await player(c);
      if (path === "owner/mark" && post) return await mark(c);
      if (path === "owner/schedule") return await schedule(c);
      if (path === "owner/special" && post) return await setSpecial(c);
    }
    return fail("Not found.", 404);
  } catch (e) {
    console.error(e);
    return fail("Something went wrong on the server. Try again.", 500);
  }
}
