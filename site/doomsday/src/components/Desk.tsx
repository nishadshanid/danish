/* The owner's page (/desk): the live ranking of the challenge, each player's game log, and the Top 10 image for Instagram Stories.
   It shows nothing without the owner key, which only the server knows. */
import { useCallback, useEffect, useRef, useState } from "react";
import { LINKS } from "../data";
import { BODY, CARD_H, CARD_W, cover, DISPLAY, fit, fontsReady, loadImage, rrect, saveCanvas, wrap } from "../games/canvas";
import { fmt } from "../xp";
import { DrawWheel } from "./DrawWheel";
import { posterBase, posterLogo, ticket } from "./posters";

interface Row { id: number; handle: string; total: number; reached: number; created: number; banned: number; games: number; days: number; refused: number; odd: number; shared: number }
interface Board { now: number; day: string; start: string; end: string; live: boolean; counts: { players: number; games: number }; players: Row[] }
interface Log { player: Row; games: { game: string; day: string; slot: string; cp: number; points: number; secs: number; at: number; counted: number; flag: string }[]; same: { handle: string; total: number }[]; limits: Record<string, { max: number }> }

const when = (ms: number) => (ms ? new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "–");
const FLAGS: Record<string, string> = { "over-max": "Refused: above the game's maximum", "too-fast": "Refused: faster than possible", "too-late": "Refused: sent too late", "near-max": "Near-perfect score", quick: "Very quick" };

async function drawTop(canvas: HTMLCanvasElement, rows: Row[], day: string) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();
  ctx.fillStyle = "#040605";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  try {
    ctx.globalAlpha = 0.34;
    cover(ctx, await loadImage("/art/doom-back.webp"), 0, 0, CARD_W, CARD_H, 0.5, 0.2);
  } catch {
    /* plain background */
  }
  ctx.globalAlpha = 1;
  const shade = ctx.createLinearGradient(0, 0, 0, CARD_H);
  shade.addColorStop(0, "rgba(4,6,5,0.55)");
  shade.addColorStop(0.3, "rgba(4,6,5,0.8)");
  shade.addColorStop(1, "rgba(4,6,5,0.96)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  // heading (kept below the top 250 px, where Instagram puts its own buttons)
  ctx.textAlign = "center";
  ctx.fillStyle = "#2fd67d";
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText("D O O M S D A Y   C H A L L E N G E", CARD_W / 2, 320);
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 132px ${DISPLAY}`;
  ctx.fillText("top 10", CARD_W / 2, 450);
  ctx.fillStyle = "#9aa69f";
  ctx.font = `600 32px ${BODY}`;
  const d = new Date(day + "T12:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  ctx.fillText(`${d} · highest score wins the ticket`, CARD_W / 2, 512);
  // rows
  const top = rows.filter((r) => !r.banned && r.total > 0).slice(0, 10);
  const H = 88; // ten rows end at 1,490, clear of the logo
  top.forEach((r, i) => {
    const y = 556 + i * (H + 6);
    const first = i === 0;
    rrect(ctx, 90, y, CARD_W - 180, H, 24);
    ctx.fillStyle = first ? "rgba(230,180,80,0.22)" : "rgba(244,238,227,0.07)";
    ctx.fill();
    ctx.strokeStyle = first ? "rgba(255,214,122,0.9)" : "rgba(244,238,227,0.14)";
    ctx.lineWidth = first ? 3 : 1.5;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = first ? "#ffd67a" : i < 3 ? "#2fd67d" : "#9aa69f";
    ctx.font = `800 46px ${DISPLAY}`;
    ctx.fillText(String(i + 1), 150, y + 60);
    ctx.textAlign = "right";
    ctx.fillStyle = first ? "#ffd67a" : "#f4eee3";
    ctx.font = `800 44px ${DISPLAY}`;
    const pts = fmt(r.total);
    ctx.fillText(pts, CARD_W - 124, y + 59);
    const ptsW = ctx.measureText(pts).width;
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4eee3";
    fit(ctx, "@" + r.handle, 700, BODY, 40, CARD_W - 124 - ptsW - 40 - 210);
    ctx.fillText("@" + r.handle, 210, y + 58);
  });
  if (!top.length) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#9aa69f";
    ctx.font = `600 40px ${BODY}`;
    ctx.fillText("No scores yet. Be the first!", CARD_W / 2, 800);
  }
  // footer (kept above the bottom 300 px)
  try {
    const logo = await loadImage("/brand/logo-card.png");
    ctx.drawImage(logo, CARD_W / 2 - 100, 1612 - 200 * (logo.height / logo.width), 200, 200 * (logo.height / logo.width));
  } catch {
    /* no logo */
  }
  ctx.textAlign = "left";
}

/* ---------- wrap-up posters (16 December 2026): the challenge winner, the live lucky draw, thank you ---------- */
interface Wrap { winner: string; points: number; players: number; games: number; when: string; date: string; on: string }
async function drawWinner(canvas: HTMLCanvasElement, d: Wrap) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await posterBase(ctx, "/art/doom-back.webp");
  ctx.fillStyle = "#ffd67a";
  ctx.font = `800 46px ${BODY}`;
  ctx.fillText("T H E   T I C K E T   C H A L L E N G E", CARD_W / 2, 420);
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 150px ${DISPLAY}`;
  ctx.fillText("winner", CARD_W / 2, 570);
  // the handle, as big as it fits
  const h = "@" + d.winner.replace(/^@/, "");
  ctx.fillStyle = "#ffd67a";
  fit(ctx, h, 800, DISPLAY, 120, CARD_W - 160);
  ctx.shadowColor = "rgba(255,205,110,0.7)";
  ctx.shadowBlur = 40;
  ctx.fillText(h, CARD_W / 2, 760);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d8d2c6";
  ctx.font = `700 44px ${BODY}`;
  ctx.fillText(`${fmt(d.points)} challenge points · #1`, CARD_W / 2, 850);
  ticket(ctx, CARD_W / 2, 1090, 720);
  ctx.fillStyle = "#f4eee3";
  ctx.font = `700 44px ${BODY}`;
  ctx.fillText("wins a ticket to Avengers: Doomsday", CARD_W / 2, 1340);
  ctx.fillStyle = "#9aa69f";
  ctx.font = `600 36px ${BODY}`;
  ctx.fillText(`Thank you to all ${fmt(d.players)} players!`, CARD_W / 2, 1420);
  await posterLogo(ctx);
}
async function drawLiveDraw(canvas: HTMLCanvasElement, d: Wrap) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await posterBase(ctx, "/art/gold-card.webp", 0.5, 0.35);
  ctx.fillStyle = "#ffd67a";
  ctx.font = `800 46px ${BODY}`;
  ctx.fillText("L U C K Y   D R A W", CARD_W / 2, 420);
  // a red LIVE badge
  ctx.font = `800 64px ${BODY}`;
  const w = ctx.measureText("● LIVE").width + 90;
  rrect(ctx, CARD_W / 2 - w / 2, 470, w, 104, 52);
  ctx.fillStyle = "#e23b30";
  ctx.shadowColor = "rgba(226,59,48,0.8)";
  ctx.shadowBlur = 40;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fff";
  ctx.fillText("● LIVE", CARD_W / 2, 545);
  ctx.fillStyle = "#f4eee3";
  fit(ctx, d.when.toLowerCase(), 800, DISPLAY, 170, CARD_W - 140);
  ctx.fillText(d.when.toLowerCase(), CARD_W / 2, 760);
  ctx.fillStyle = "#ffd67a";
  ctx.font = `800 72px ${DISPLAY}`;
  ctx.fillText(d.date.toLowerCase(), CARD_W / 2, 860);
  ctx.fillStyle = "#d8d2c6";
  ctx.font = `700 52px ${BODY}`;
  ctx.fillText(`on ${d.on}`, CARD_W / 2, 950);
  ticket(ctx, CARD_W / 2 - 120, 1150, 520, -0.09);
  ticket(ctx, CARD_W / 2 + 130, 1185, 520, 0.06);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 50px ${BODY}`;
  ctx.fillText("2 winners · 2 Doomsday tickets", CARD_W / 2, 1400);
  ctx.fillStyle = "#9aa69f";
  ctx.font = `600 34px ${BODY}`;
  ctx.fillText("Picked live from every Timekeeper who sent a claim", CARD_W / 2, 1460);
  await posterLogo(ctx);
}
async function drawThanks(canvas: HTMLCanvasElement, d: Wrap) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await posterBase(ctx, "/art/doom-stand.webp");
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 190px ${DISPLAY}`;
  ctx.fillText("thank", CARD_W / 2, 560);
  ctx.fillStyle = "#ffd67a";
  ctx.shadowColor = "rgba(255,205,110,0.6)";
  ctx.shadowBlur = 40;
  ctx.fillText("you!", CARD_W / 2, 740);
  ctx.shadowBlur = 0;
  const stat = (n: number, label: string, x: number) => {
    rrect(ctx, x - 220, 830, 440, 250, 32);
    ctx.fillStyle = "rgba(244,238,227,0.07)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,214,122,0.55)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffd67a";
    fit(ctx, fmt(n), 800, DISPLAY, 120, 380);
    ctx.fillText(fmt(n), x, 975);
    ctx.fillStyle = "#d8d2c6";
    ctx.font = `700 36px ${BODY}`;
    ctx.fillText(label, x, 1040);
  };
  stat(d.players, "players", CARD_W / 2 - 235);
  stat(d.games, "games played", CARD_W / 2 + 235);
  ctx.fillStyle = "#f4eee3";
  ctx.font = `700 44px ${BODY}`;
  for (const [i, line] of ["Thank you for playing the games", "and joining the giveaways!"].entries()) ctx.fillText(line, CARD_W / 2, 1180 + i * 60);
  ctx.fillStyle = "#2fd67d";
  ctx.font = `700 40px ${BODY}`;
  ctx.fillText("All the games stay open. Keep playing!", CARD_W / 2, 1350);
  ctx.fillStyle = "#9aa69f";
  ctx.font = `600 34px ${BODY}`;
  ctx.fillText("Avengers: Doomsday · in cinemas 17 December", CARD_W / 2, 1420);
  await posterLogo(ctx);
}

interface Slot { slot: string; game: string; name: string; mult: number; own: boolean; on: boolean }
interface Sched { day: string; today: string; hour: number; rows: Slot[]; hourly: { game: string; name: string }[] }
const hourName = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? "am" : "pm"}`;
const slotName = (slot: string) => (slot === "boss" ? "Boss round" : hourName(+slot.slice(1)));
const NEW_GAMES = ["Build your team", "Poster zoom", "Odd one out", "Higher or lower", "Box office battle", "Scrambled names"];

/** A Story image with one message: a small heading, a big title and a few lines. Text stays between 250 and 1620 px. */
async function drawNote(canvas: HTMLCanvasElement, n: { eyebrow: string; title: string; lines: string[]; tag?: string; art?: string; small?: boolean }): Promise<number> {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();
  ctx.fillStyle = "#040605";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  try {
    ctx.globalAlpha = 0.5;
    cover(ctx, await loadImage(n.art ?? "/art/doom-back.webp"), 0, 0, CARD_W, CARD_H, 0.5, 0.2);
  } catch {
    /* plain background */
  }
  ctx.globalAlpha = 1;
  const shade = ctx.createLinearGradient(0, 0, 0, CARD_H);
  shade.addColorStop(0, "rgba(4,6,5,0.5)");
  shade.addColorStop(0.45, "rgba(4,6,5,0.82)");
  shade.addColorStop(1, "rgba(4,6,5,0.96)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#2fd67d";
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText("D O O M S D A Y   C H A L L E N G E", CARD_W / 2, 560);
  ctx.fillStyle = "#ffd67a";
  ctx.font = `800 44px ${BODY}`;
  ctx.fillText(n.eyebrow.toUpperCase(), CARD_W / 2, 660);
  ctx.fillStyle = "#f4eee3";
  let y: number;
  if (n.small) {
    // one line, so a list fits under it
    fit(ctx, n.title.toLowerCase(), 800, DISPLAY, 84, CARD_W - 200);
    ctx.fillText(n.title.toLowerCase(), CARD_W / 2, 760);
    y = 800;
  } else {
    ctx.font = `800 112px ${DISPLAY}`;
    y = wrap(ctx, n.title.toLowerCase(), CARD_W / 2, 800, CARD_W - 200, 118, 3);
  }
  if (n.tag) {
    ctx.font = `800 40px ${BODY}`;
    const w = ctx.measureText(n.tag).width + 70;
    rrect(ctx, CARD_W / 2 - w / 2, y - 40, w, 78, 39);
    ctx.fillStyle = "#e6b450";
    ctx.fill();
    ctx.fillStyle = "#1a1405";
    ctx.fillText(n.tag, CARD_W / 2, y + 14);
    y += 120;
  }
  ctx.fillStyle = "#d8d2c6";
  ctx.font = `600 42px ${BODY}`;
  for (const line of n.lines) y = wrap(ctx, line, CARD_W / 2, y + 20, CARD_W - 240, 58, 3);
  ctx.fillStyle = "#2fd67d";
  ctx.font = `700 40px ${BODY}`;
  ctx.fillText("Play at the link in bio", CARD_W / 2, 1500);
  try {
    const logo = await loadImage("/brand/logo-card.png");
    ctx.drawImage(logo, CARD_W / 2 - 110, 1620 - 220 * (logo.height / logo.width), 220, 220 * (logo.height / logo.width));
  } catch {
    /* no logo */
  }
  ctx.textAlign = "left";
  return y;
}

/** Story image: today's surprise-round times. Only people who see the Story know when to play. */
async function drawTimes(canvas: HTMLCanvasElement, day: string, rounds: { time: string; twice: boolean }[]) {
  const top = await drawNote(canvas, { eyebrow: new Date(day + "T12:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }), title: "today's surprise rounds", lines: [], small: true });
  const ctx = canvas.getContext("2d")!;
  const H = rounds.length > 6 ? 76 : 88;
  rounds.forEach((r, i) => {
    const y = top + i * (H + 10);
    rrect(ctx, 190, y, CARD_W - 380, H, 26);
    ctx.fillStyle = r.twice ? "rgba(230,180,80,0.22)" : "rgba(244,238,227,0.08)";
    ctx.fill();
    ctx.strokeStyle = r.twice ? "rgba(255,214,122,0.9)" : "rgba(244,238,227,0.18)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4eee3";
    ctx.font = `800 48px ${DISPLAY}`;
    ctx.fillText(r.time, 240, y + 60);
    ctx.textAlign = "right";
    ctx.fillStyle = r.twice ? "#ffd67a" : "#9aa69f";
    ctx.font = `700 30px ${BODY}`;
    ctx.fillText(r.twice ? "DOUBLE POINTS" : "open for 1 hour", CARD_W - 240, y + 56);
  });
  ctx.textAlign = "left";
}

function SlotRow({ row, games, now, onSave }: { row: Slot; games: Sched["hourly"]; now: boolean; onSave: (body: Record<string, unknown>) => void }) {
  const [game, setGame] = useState(row.game);
  const [title, setTitle] = useState(row.own && row.name !== games.find((g) => g.game === row.game)?.name && row.name !== "Boss round" ? row.name : "");
  const [twice, setTwice] = useState(row.mult === 2);
  return (
    <tr className={`${now ? "now" : ""} ${row.on ? "" : "off"}`}>
      <td><b>{slotName(row.slot)}</b>{now ? " · live" : ""}</td>
      <td>{row.slot === "boss" ? "15 mixed rounds" : <select value={game} onChange={(e) => setGame(e.target.value)}>{games.map((g) => <option key={g.game} value={g.game}>{g.name}</option>)}</select>}</td>
      <td><input value={title} maxLength={40} placeholder="Own title (optional)" onChange={(e) => setTitle(e.target.value)} /></td>
      <td><label><input type="checkbox" checked={twice} onChange={(e) => setTwice(e.target.checked)} /> ×2</label></td>
      <td>{row.own ? "On · your pick" : row.on ? "On · automatic" : "No round"}</td>
      <td>
        <button className="btn ghost small" onClick={() => onSave({ slot: row.slot, game, title, mult: twice ? 2 : 1 })}>{row.on ? "Save" : "Add a round"}</button>
        {row.own && <button className="btn ghost small" onClick={() => onSave({ slot: row.slot, clear: true })}>Clear</button>}
      </td>
    </tr>
  );
}

export function Desk() {
  const [key, setKey] = useState(() => sessionStorage.getItem("deskKey") ?? "");
  const [typed, setTyped] = useState("");
  const [board, setBoard] = useState<Board | null>(null);
  const [log, setLog] = useState<Log | null>(null);
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState("");
  const [sched, setSched] = useState<Sched | null>(null);
  const [newGame, setNewGame] = useState(NEW_GAMES[0]);
  const [wrap, setWrap] = useState<Omit<Wrap, "points" | "players" | "games"> & { players: string; games: string }>({ winner: "", when: "Tonight · 10 PM", date: "16 December", on: "Instagram", players: "", games: "" });

  const call = useCallback(async <T,>(path: string, body?: unknown, k = key): Promise<T> => {
    const res = await fetch("/api/owner/" + path, { method: body ? "POST" : "GET", headers: { "x-owner-key": k, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not reach the server.");
    return data as T;
  }, [key]);
  const load = useCallback(async (k = key) => {
    if (!k) return;
    try {
      setBoard(await call<Board>("board", undefined, k));
      setError("");
    } catch (e) {
      setBoard(null);
      setError(e instanceof Error ? e.message : "Error");
      if (e instanceof Error && /Owner key/.test(e.message)) {
        sessionStorage.removeItem("deskKey");
        setKey("");
        setTyped("");
      }
    }
  }, [call, key]);
  useEffect(() => {
    load();
  }, [load]);

  if (!key || !board)
    return (
      <section className="desk">
        <h1>owner desk</h1>
        <form className="claim-form" onSubmit={(e) => { e.preventDefault(); sessionStorage.setItem("deskKey", typed.trim()); setKey(typed.trim()); }}>
          <label className="field"><span>Owner key</span><input type="password" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></label>
          <button className="btn primary block" type="submit">Open</button>
        </form>
        {error && <p className="join-error">{error}</p>}
      </section>
    );

  const ranked = board.players.filter((p) => !p.banned);
  const open = async (handle: string) => setLog(await call<Log>("player?handle=" + encodeURIComponent(handle)));
  const mark = async (handle: string, action: string, ask: string) => {
    if (!confirm(ask)) return;
    await call("mark", { handle, action });
    setLog(null);
    load();
  };
  const story = async (name: string, draw: (c: HTMLCanvasElement) => Promise<unknown>) => {
    setShown(name);
    await new Promise((r) => setTimeout(r));
    await draw(canvas.current!);
  };
  const plan = async (day?: string) => setSched(await call<Sched>("schedule" + (day ? "?day=" + day : "")));
  const saveSlot = async (body: Record<string, unknown>) => {
    try {
      await call("special", { day: sched!.day, ...body });
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
    await plan(sched!.day);
  };
  const nextDay = (day: string, by: number) => new Date(Date.parse(day + "T12:00:00Z") + by * 86400000).toISOString().slice(0, 10);
  // the two "what is on" Story images read today's plan first
  const today = async () => (sched && sched.day === sched.today ? sched : await call<Sched>("schedule"));
  const hourStory = async () => {
    const t = await today();
    const row = t.rows.find((r) => r.slot === "h" + String(t.hour).padStart(2, "0"));
    if (!row || !row.on) return setError("No surprise round is on this hour. Open the Schedule to see today's times.");
    await story(`hourly-${t.day}-${t.hour}`, (c) => drawNote(c, { eyebrow: "Surprise round · live now", title: row.name, tag: row.mult === 2 ? "DOUBLE POINTS" : undefined, lines: [`One play. Up to ${fmt(1000 * row.mult)} points.`, `Ends at ${hourName(t.hour + 1)} sharp.`] }));
  };
  const timesStory = async () => {
    const t = await today();
    const on = t.rows.filter((r) => r.slot !== "boss" && r.on);
    await story(`times-${t.day}`, (c) => drawTimes(c, t.day, on.map((r) => ({ time: hourName(+r.slot.slice(1)), twice: r.mult === 2 }))));
  };
  const bossStory = async () => {
    const t = await today();
    const row = t.rows.find((r) => r.slot === "boss")!;
    await story(`boss-${t.day}`, (c) => drawNote(c, { eyebrow: "Today only", title: row.name, tag: row.mult === 2 ? "DOUBLE POINTS" : undefined, lines: ["15 mixed rounds. One play.", `Up to ${fmt(2000 * row.mult)} points. Gone at midnight.`], art: "/art/doom-stand.webp" }));
  };
  const top5 = ranked.filter((p) => p.total > 0).slice(0, 5);
  const wrapData = (): Wrap => {
    const w = top5.find((p) => p.handle === wrap.winner) ?? top5[0];
    return { ...wrap, winner: w?.handle ?? "", points: w?.total ?? 0, players: +wrap.players || board.counts.players, games: +wrap.games || board.counts.games };
  };
  return (
    <section className="desk">
      <h1>owner desk</h1>
      <p className="muted">{board.live ? "Challenge is ON" : "Challenge is OFF"} · ends {when(Date.parse(board.end))} · {board.counts.players} players · {board.counts.games} games played · updated {when(board.now)}</p>
      <div className="desk-actions">
        <button className="btn ghost small" onClick={() => load()}>Refresh</button>
        <button className="btn primary small" onClick={() => story(`top10-${board.day}`, (c) => drawTop(c, board.players, board.day))}>Story: Top 10</button>
        <button className="btn ghost small" onClick={timesStory}>Story: today's round times</button>
        <button className="btn ghost small" onClick={hourStory}>Story: round live now</button>
        <button className="btn ghost small" onClick={bossStory}>Story: today's Boss round</button>
        <select value={newGame} onChange={(e) => setNewGame(e.target.value)}>{NEW_GAMES.map((g) => <option key={g}>{g}</option>)}</select>
        <button className="btn ghost small" onClick={() => story(`new-${newGame.toLowerCase().replace(/\W+/g, "-")}`, (c) => drawNote(c, { eyebrow: "New game added", title: newGame, lines: ["Worth up to 1,000 challenge points.", "Two plays a day. Your best one counts."] }))}>Story: new game</button>
        <button className="btn ghost small" onClick={() => (sched ? setSched(null) : plan())}>{sched ? "Hide schedule" : "Schedule"}</button>
        <button className="btn ghost small" onClick={() => { sessionStorage.removeItem("deskKey"); setKey(""); setBoard(null); }}>Lock</button>
      </div>
      <div className="desk-log desk-wrap">
        <h2>Wrap-up posters</h2>
        <p className="muted">The winner list leaves out banned players. Pick someone else if #1 fails the follow / subscribe check. Empty number fields use the real counts.</p>
        <div className="desk-actions">
          <label className="field"><span>Winner</span><select value={wrap.winner || top5[0]?.handle || ""} onChange={(e) => setWrap({ ...wrap, winner: e.target.value })}>{top5.map((p, i) => <option key={p.handle} value={p.handle}>#{i + 1} @{p.handle} · {fmt(p.total)}</option>)}</select></label>
          <label className="field"><span>Players</span><input inputMode="numeric" placeholder={String(board.counts.players)} value={wrap.players} onChange={(e) => setWrap({ ...wrap, players: e.target.value.replace(/\D/g, "") })} /></label>
          <label className="field"><span>Games played</span><input inputMode="numeric" placeholder={String(board.counts.games)} value={wrap.games} onChange={(e) => setWrap({ ...wrap, games: e.target.value.replace(/\D/g, "") })} /></label>
        </div>
        <div className="desk-actions">
          <label className="field"><span>Live: when</span><input value={wrap.when} onChange={(e) => setWrap({ ...wrap, when: e.target.value })} /></label>
          <label className="field"><span>Live: date</span><input value={wrap.date} onChange={(e) => setWrap({ ...wrap, date: e.target.value })} /></label>
          <label className="field"><span>Live: on</span><input value={wrap.on} onChange={(e) => setWrap({ ...wrap, on: e.target.value })} /></label>
        </div>
        <div className="desk-actions">
          <button className="btn primary small" disabled={!top5.length} onClick={() => story("winner", (c) => drawWinner(c, wrapData()))}>Poster: challenge winner</button>
          <button className="btn primary small" onClick={() => story("live-draw", (c) => drawLiveDraw(c, wrapData()))}>Poster: live lucky draw</button>
          <button className="btn primary small" onClick={() => story("thank-you", (c) => drawThanks(c, wrapData()))}>Poster: thank you</button>
        </div>
      </div>
      <DrawWheel />
      {shown && (
        <div className="desk-story">
          <canvas ref={canvas} />
          <button className="btn primary small" onClick={() => saveCanvas(canvas.current!, `doomsday-${shown}.png`)}>Save image</button>
        </div>
      )}
      {error && <p className="join-error">{error}</p>}
      {sched && (
        <div className="desk-log desk-sched">
          <h2>Schedule · {sched.day}{sched.day === sched.today ? " (today)" : ""}</h2>
          <p className="muted">Each day the server picks 5 secret hours for surprise rounds. The site never shows the times ahead; post them with "Story: today's round times". You can change a round's game, or add a round at any other hour. A pick can be changed until that round starts.</p>
          <div className="desk-actions">
            <button className="btn ghost small" onClick={() => plan(nextDay(sched.day, -1))}>← Day before</button>
            <button className="btn ghost small" onClick={() => plan()}>Today</button>
            <button className="btn ghost small" onClick={() => plan(nextDay(sched.day, 1))}>Next day →</button>
          </div>
          <div className="desk-table">
            <table>
              <thead><tr><th>When</th><th>Game</th><th>Title</th><th>Points</th><th>Set by</th><th></th></tr></thead>
              <tbody>{sched.rows.map((r) => <SlotRow key={`${sched.day}:${r.slot}:${r.game}:${r.name}:${r.mult}:${r.own}`} row={r} games={sched.hourly} now={sched.day === sched.today && r.slot === "h" + String(sched.hour).padStart(2, "0")} onSave={saveSlot} />)}</tbody>
            </table>
          </div>
        </div>
      )}
      <div className="desk-table">
        <table>
          <thead><tr><th>#</th><th>Handle</th><th>Points</th><th>Reached</th><th>Games</th><th>Days</th><th>Watch</th></tr></thead>
          <tbody>
            {board.players.map((p) => {
              const rank = ranked.indexOf(p) + 1;
              const notes = [p.refused && `${p.refused} refused`, p.odd && `${p.odd} unusual`, p.shared && `${p.shared} other handle${p.shared > 1 ? "s" : ""} on the same phone`].filter(Boolean).join(" · ");
              return (
                <tr key={p.id} className={p.banned ? "out" : ""} onClick={() => open(p.handle)}>
                  <td>{p.banned ? "×" : rank}</td>
                  <td><a href={`https://www.instagram.com/${p.handle.split("~")[0]}`} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>@{p.handle}</a></td>
                  <td><b>{fmt(p.total)}</b></td>
                  <td>{when(p.reached)}</td>
                  <td>{p.games}</td>
                  <td>{p.days}</td>
                  <td className={notes ? "warn" : ""}>{p.banned ? "Blocked" : notes || "OK"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {log && (
        <div className="desk-log">
          <h2>@{log.player.handle} · {fmt(log.player.total)} points</h2>
          <p className="muted">Joined {when(log.player.created)}. {log.same.length ? `Same phone as: ${log.same.map((s) => `@${s.handle} (${fmt(s.total)})`).join(", ")}.` : "No other handle from the same phone."}</p>
          <div className="desk-actions">
            {log.player.banned ? <button className="btn ghost small" onClick={() => mark(log.player.handle, "unblock", "Put this player back in the ranking?")}>Unblock</button> : <button className="btn ghost small" onClick={() => mark(log.player.handle, "block", "Remove this player from the ranking? Their games stay in the log.")}>Block (cheating)</button>}
            <button className="btn ghost small" onClick={() => mark(log.player.handle, "release", "Free this handle so its real owner can join? This player is blocked and loses the name.")}>Release handle</button>
            <button className="btn ghost small" onClick={() => setLog(null)}>Close</button>
          </div>
          <div className="desk-table">
            <table>
              <thead><tr><th>When</th><th>Game</th><th>Round</th><th>Score</th><th>Of max</th><th>Challenge pts</th><th>Seconds</th><th>Note</th></tr></thead>
              <tbody>
                {log.games.map((g, i) => (
                  <tr key={i} className={g.counted ? "" : "out"}>
                    <td>{when(g.at)}</td>
                    <td>{g.game}</td>
                    <td>{g.slot === "g" ? "Game" : slotName(g.slot)}</td>
                    <td>{fmt(g.points)}</td>
                    <td>{Math.round((g.points / (log.limits[g.game]?.max ?? 1)) * 100)}%</td>
                    <td><b>{fmt(g.cp)}</b></td>
                    <td>{g.secs}</td>
                    <td className={g.flag ? "warn" : ""}>{FLAGS[g.flag] ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="muted">Handle shown publicly: {LINKS.handle}. The Story image leaves the top and bottom clear for Instagram's own buttons.</p>
    </section>
  );
}
