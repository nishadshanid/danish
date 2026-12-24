/* Live lucky draw on the owner desk: load the checked player list, spin a wheel twice, make the winners poster.
   The list never goes into the site's code or to the server: it is loaded from the file and kept in this browser only.
   Spins have no limit: either one can be run again any number of times. */
import { useCallback, useEffect, useRef, useState } from "react";
import { BODY, loadImage, saveCanvas } from "../games/canvas";
import { drawDrawWinners } from "./posters";

interface Player { name: string; handle: string }
const KEY = "drawList";
const SIZE = 900; // wheel canvas, drawn at this size and scaled by CSS
const SPIN_MS = 6500;
const COLOURS = ["#0c5a33", "#17241c", "#6b4f1c"];

/** Reads "Name<TAB>@handle<TAB>code" lines (Winners List/for-claim-check.txt) or the final-list CSV. */
function parse(text: string): Player[] {
  const out: Player[] = [];
  const seen = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || /instagram handle/i.test(line)) continue;
    const cells = (line.includes("\t") ? line.split("\t") : line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"')) ?? [])
      .map((c) => c.trim())
      .filter(Boolean);
    const at = cells.find((c) => c.startsWith("@"));
    const name = cells.find((c) => c !== at && !/^\d+$/.test(c) && !/^TK-/i.test(c)) ?? "";
    const handle = at ? at.replace(/^@+/, "") : "";
    if (!handle && !name) continue;
    const id = (handle || name).toLowerCase();
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ name, handle });
  }
  return out;
}
const label = (p: Player) => (p.handle ? "@" + p.handle : p.name);
const same = (a: Player | null, b: Player | null) => !!a && !!b && label(a).toLowerCase() === label(b).toLowerCase();

/** A fair whole number in [0, n) from the browser's secure random. */
function fairPick(n: number) {
  const max = Math.floor(0x100000000 / n) * n;
  const u = new Uint32Array(1);
  do crypto.getRandomValues(u);
  while (u[0] >= max);
  return u[0] % n;
}

export function DrawWheel() {
  const [players, setPlayers] = useState<Player[]>(() => parse(localStorage.getItem(KEY) ?? ""));
  const [paste, setPaste] = useState("");
  const [win, setWin] = useState<(Player | null)[]>([null, null]);
  const [spinning, setSpinning] = useState<number | null>(null);
  const [lit, setLit] = useState<number | null>(null);
  const [poster, setPoster] = useState(false);
  const wheel = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const posterCanvas = useRef<HTMLCanvasElement>(null);
  const rot = useRef(0);
  const logo = useRef<HTMLImageElement | null>(null);
  const audio = useRef<AudioContext | null>(null);

  const draw = useCallback(
    (hi: number | null) => {
      const c = wheel.current;
      if (!c) return;
      c.width = SIZE;
      c.height = SIZE;
      const ctx = c.getContext("2d")!;
      const n = players.length;
      const R = SIZE / 2 - 30;
      const cx = SIZE / 2;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      ctx.translate(cx, cx);
      // outer gold ring
      ctx.beginPath();
      ctx.arc(0, 0, R + 16, 0, Math.PI * 2);
      ctx.fillStyle = "#3a2c10";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffd67a";
      ctx.stroke();
      if (n) {
        const s = (Math.PI * 2) / n;
        const fs = Math.max(9, Math.min(26, Math.floor(R * s * 0.72)));
        for (let i = 0; i < n; i++) {
          const a0 = rot.current + i * s;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, R, a0, a0 + s);
          ctx.closePath();
          ctx.fillStyle = i === hi ? "#ffd67a" : COLOURS[i % COLOURS.length];
          ctx.fill();
          if (n <= 200) {
            ctx.strokeStyle = "rgba(4,6,5,0.55)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          ctx.save();
          ctx.rotate(a0 + s / 2);
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillStyle = i === hi ? "#1d1a15" : "#f4eee3";
          ctx.font = `${i === hi ? 800 : 600} ${fs}px ${BODY}`;
          let t = label(players[i]);
          if (t.length > 20) t = t.slice(0, 19) + "…";
          ctx.fillText(t, R - 14, 1);
          ctx.restore();
        }
      }
      // hub with the logo
      ctx.beginPath();
      ctx.arc(0, 0, 120, 0, Math.PI * 2);
      ctx.fillStyle = "#040605";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#ffd67a";
      ctx.stroke();
      if (logo.current) {
        const L = logo.current;
        const w = 190;
        const h = (w * L.height) / L.width;
        ctx.drawImage(L, -w / 2, -h / 2, w, h);
      }
      ctx.restore();
      // pointer at the top
      ctx.beginPath();
      ctx.moveTo(cx - 30, 6);
      ctx.lineTo(cx + 30, 6);
      ctx.lineTo(cx, 70);
      ctx.closePath();
      ctx.fillStyle = "#2fd67d";
      ctx.shadowColor = "rgba(47,214,125,0.8)";
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#040605";
      ctx.stroke();
    },
    [players],
  );

  useEffect(() => {
    loadImage("/brand/logo-card.png").then((i) => { logo.current = i; draw(lit); }, () => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => draw(lit), [draw, lit]);

  /** Which slice is under the pointer right now. */
  const under = () => {
    const n = players.length;
    const s = (Math.PI * 2) / n;
    const a = (((-Math.PI / 2 - rot.current) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(a / s) % n;
  };
  const tick = () => {
    try {
      const A = (audio.current ??= new AudioContext());
      const o = A.createOscillator();
      const g = A.createGain();
      o.type = "triangle";
      o.frequency.value = 1500;
      g.gain.setValueAtTime(0.06, A.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + 0.035);
      o.connect(g).connect(A.destination);
      o.start();
      o.stop(A.currentTime + 0.04);
    } catch {
      /* no sound */
    }
  };

  const spin = (slot: 0 | 1) => {
    if (spinning !== null || !players.length) return;
    const other = win[1 - slot];
    const pool = players.map((_, i) => i).filter((i) => !same(players[i], other));
    if (!pool.length) return;
    const k = pool[fairPick(pool.length)];
    const n = players.length;
    const s = (Math.PI * 2) / n;
    const jitter = (fairPick(1000) / 1000 - 0.5) * 0.6; // land somewhere inside the slice, not always the middle
    const from = rot.current;
    let to = -Math.PI / 2 - (k + 0.5 + jitter) * s;
    to += Math.ceil((from + Math.PI * 2 * 7 - to) / (Math.PI * 2)) * Math.PI * 2; // at least 7 full turns
    setSpinning(slot);
    setLit(null);
    setPoster(false);
    const w = [...win];
    w[slot] = null;
    setWin(w);
    audio.current?.resume();
    const t0 = performance.now();
    let last = under();
    let lastTick = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / SPIN_MS);
      const e = 1 - Math.pow(1 - t, 4);
      rot.current = from + (to - from) * e;
      const u = under();
      if (u !== last && now - lastTick > 28) {
        tick();
        lastTick = now;
      }
      last = u;
      if (t < 1) {
        draw(null);
        requestAnimationFrame(step);
      } else {
        rot.current = to % (Math.PI * 2);
        const got = under();
        const done = [...w];
        done[slot] = players[got];
        setWin(done);
        setLit(got);
        setSpinning(null);
        draw(got);
      }
    };
    requestAnimationFrame(step);
  };

  const load = (text: string) => {
    const list = parse(text);
    if (!list.length) return;
    localStorage.setItem(KEY, text);
    setPlayers(list);
    setWin([null, null]);
    setLit(null);
    setPoster(false);
    setPaste("");
  };
  const makePoster = async () => {
    setPoster(true);
    await new Promise((r) => requestAnimationFrame(r));
    if (posterCanvas.current) await drawDrawWinners(posterCanvas.current, win.filter(Boolean).map((p) => ({ name: p!.name, handle: p!.handle ? "@" + p!.handle : "" })));
  };
  const full = () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <div className="desk-log draw-box">
      <h2>Live lucky draw</h2>
      <p className="muted">
        Load <b>Winners List/for-claim-check.txt</b> (or final-list.csv). The list stays only in this browser. Spin as many times as you like: each spin picks fresh, and winner 2 can never be winner 1.
      </p>
      <div className="desk-actions">
        <label className="btn ghost small draw-file">
          Load list file
          <input type="file" accept=".txt,.csv,.tsv,text/plain,text/csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) f.text().then(load); e.target.value = ""; }} />
        </label>
        <input className="draw-paste" placeholder="…or paste the list here" value={paste} onChange={(e) => setPaste(e.target.value)} />
        <button className="btn ghost small" disabled={!paste.trim()} onClick={() => load(paste)}>Use pasted list</button>
        {players.length > 0 && <button className="btn ghost small" onClick={() => { localStorage.removeItem(KEY); setPlayers([]); setWin([null, null]); setLit(null); setPoster(false); }}>Clear list</button>}
      </div>
      <p className="draw-count">{players.length ? `${players.length} players loaded` : "No list loaded yet"}</p>
      {players.length > 0 && (
        <>
          <div className="draw-stage" ref={stage}>
            <canvas ref={wheel} className="draw-wheel" />
            <div className="draw-results">
              {[0, 1].map((i) => (
                <div key={i} className={`draw-result${spinning === i ? " draw-live" : ""}${win[i] ? " draw-won" : ""}`}>
                  <span>Winner {i + 1}</span>
                  {spinning === i ? <b>Spinning…</b> : win[i] ? <><b>{label(win[i]!)}</b>{win[i]!.handle && <small>{win[i]!.name}</small>}</> : <b className="draw-empty">—</b>}
                </div>
              ))}
            </div>
            <div className="desk-actions draw-buttons">
              <button className="btn primary small" disabled={spinning !== null} onClick={() => spin(0)}>{win[0] ? "Spin winner 1 again" : "Spin for winner 1"}</button>
              <button className="btn primary small" disabled={spinning !== null} onClick={() => spin(1)}>{win[1] ? "Spin winner 2 again" : "Spin for winner 2"}</button>
              <button className="btn ghost small" disabled={spinning !== null} onClick={() => { setWin([null, null]); setLit(null); setPoster(false); }}>Reset</button>
              <button className="btn ghost small" onClick={full}>Full screen</button>
            </div>
          </div>
          <div className="desk-actions">
            <button className="btn primary small" disabled={!win[0] || !win[1] || spinning !== null} onClick={makePoster}>Poster: lucky draw winners</button>
          </div>
          {poster && (
            <div className="desk-story">
              <canvas ref={posterCanvas} />
              <button className="btn primary small" onClick={() => saveCanvas(posterCanvas.current!, "doomsday-lucky-draw-winners.png")}>Save image</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
