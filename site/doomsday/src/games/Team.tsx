import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { askFollow, withName } from "../components/ui";
import { LINKS, pick as pickN } from "../data";
import { useStore } from "../store";
import { BODY, CARD_H, CARD_W, cover, DISPLAY, drawFooter, fit, fontsReady, loadImage, saveCanvas, shareCanvas } from "./canvas";
import { buzz, type GameProps } from "./Stage";
import { TeamArena } from "./TeamArena";
import { BUDGET, HERO, HEROES, PLANS, scoreTeam, STAT_NAME, STATS, STOP_AT, TEAM_SIZE, THREAT, verdict, type Fight, type Hero, type Stat } from "./teamData.ts";

const SHORT: Record<Stat, string> = { str: "STR", mind: "MIND", speed: "SPD", tech: "TECH", mystic: "MYS" };

/** The share card, laid out like a film poster: Doom towers over the top, the five heroes stand in a line of
    slanted panels below him, and the question sits under them. It does not give the result away. */
async function drawCard(canvas: HTMLCanvasElement, team: Hero[], name: string) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();
  ctx.fillStyle = "#030504";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  // Doom, arms wide, across the whole top
  try {
    cover(ctx, await loadImage("/art/doom-arms.webp"), 0, 0, CARD_W, 1150, 0.47, 0.3, 1.0);
  } catch {
    /* plain background */
  }
  const tint = ctx.createLinearGradient(0, 0, 0, 1150);
  tint.addColorStop(0, "rgba(3,5,4,0.9)");
  tint.addColorStop(0.22, "rgba(3,5,4,0.35)");
  tint.addColorStop(0.55, "rgba(6,40,22,0.18)");
  tint.addColorStop(0.86, "rgba(3,5,4,0.82)");
  tint.addColorStop(1, "#030504");
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, CARD_W, 1152);
  // a green glow rising from the team towards him
  const glow = ctx.createRadialGradient(CARD_W / 2, 1300, 40, CARD_W / 2, 1300, 760);
  glow.addColorStop(0, "rgba(47,214,125,0.34)");
  glow.addColorStop(1, "rgba(47,214,125,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // heading
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#2fd67d";
  ctx.font = `700 30px ${BODY}`;
  ctx.fillText("B U I L D   Y O U R   T E A M", CARD_W / 2, 292);
  ctx.fillStyle = "#f4eee3";
  const title = (name ? `Team ${name}` : "My team").toLowerCase();
  fit(ctx, title, 800, DISPLAY, 118, CARD_W - 160);
  ctx.fillText(title, CARD_W / 2, 404);
  ctx.shadowBlur = 0;

  // the slash between the two sides, with VS on it
  const Y = 1010;
  ctx.save();
  ctx.translate(CARD_W / 2, Y);
  ctx.rotate(-0.07);
  const slash = ctx.createLinearGradient(-640, 0, 640, 0);
  slash.addColorStop(0, "rgba(255,214,122,0)");
  slash.addColorStop(0.5, "rgba(255,214,122,0.95)");
  slash.addColorStop(1, "rgba(255,214,122,0)");
  ctx.fillStyle = slash;
  ctx.fillRect(-640, -3, 1280, 6);
  ctx.shadowColor = "rgba(255,200,90,0.9)";
  ctx.shadowBlur = 50;
  ctx.fillStyle = "#ffd67a";
  ctx.font = `800 150px ${DISPLAY}`;
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#030504";
  ctx.strokeText("VS", 0, 52);
  ctx.fillText("VS", 0, 52);
  ctx.restore();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 30px ${BODY}`;
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 16;
  ctx.textAlign = "right";
  ctx.fillText("D O C T O R   D O O M", CARD_W - 70, Y - 78);
  ctx.shadowBlur = 0;

  // the five, shoulder to shoulder: slanted panels, the middle one a step forward
  const W = 196, H = 372, GAP = 8, LEAN = 30;
  const x0 = (CARD_W - (5 * W + 4 * GAP)) / 2 + LEAN / 2;
  const lift = [34, 14, 0, 14, 34];
  const panel = (x: number, y: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + W, y);
    ctx.lineTo(x + W - LEAN, y + H);
    ctx.lineTo(x - LEAN, y + H);
    ctx.closePath();
  };
  for (let i = 0; i < team.length; i++) {
    const h = team[i];
    const x = x0 + i * (W + GAP);
    const y = 1096 + lift[i];
    ctx.save();
    panel(x, y);
    ctx.clip();
    ctx.fillStyle = "#0b1410";
    ctx.fillRect(x - LEAN, y, W + LEAN, H);
    try {
      cover(ctx, await loadImage(h.img), x - LEAN, y, W + LEAN, H, 0.5, h.fy, 1.04);
    } catch {
      /* a missing face leaves a dark panel */
    }
    const shade = ctx.createLinearGradient(0, y + H * 0.5, 0, y + H);
    shade.addColorStop(0, "rgba(3,5,4,0)");
    shade.addColorStop(1, "rgba(3,5,4,0.96)");
    ctx.fillStyle = shade;
    ctx.fillRect(x - LEAN, y, W + LEAN, H);
    ctx.restore();
    ctx.save();
    panel(x, y);
    ctx.shadowColor = "rgba(47,214,125,0.9)";
    ctx.shadowBlur = 22;
    ctx.strokeStyle = i === 2 ? "#ffd67a" : "#2fd67d";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    // name along the foot of the panel, in up to two lines
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4eee3";
    const words = h.name.toUpperCase().split(" ");
    const lines = words.length > 1 && h.name.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [h.name.toUpperCase()];
    const cx = x + W / 2 - LEAN * 0.9;
    lines.forEach((line, k) => {
      fit(ctx, line, 800, BODY, 25, W - 44);
      ctx.fillText(line, cx, y + H - 22 - (lines.length - 1 - k) * 28);
    });
  }

  // the question
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd67a";
  ctx.shadowColor = "rgba(255,200,90,0.45)";
  ctx.shadowBlur = 30;
  fit(ctx, "will my team survive doom?", 800, DISPLAY, 84, CARD_W - 110);
  ctx.fillText("will my team survive doom?", CARD_W / 2, 1590);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#c9d2cc";
  ctx.font = `600 32px ${BODY}`;
  ctx.fillText("Build your five and find out", CARD_W / 2, 1642);
  ctx.textAlign = "left";
  await drawFooter(ctx, LINKS.handle, 1740);
}

/** Build your team: pick five heroes inside the budget, then watch them meet Doom's plan. */
export function Team({ onDone, server }: GameProps) {
  // a counted challenge play gets its threats from the server; otherwise a plan is picked here
  const local = useMemo(() => PLANS[pickN(PLANS.length)], []);
  const threats = server?.threats ?? local.threats;
  const [picks, setPicks] = useState<string[]>([]);
  const [sort, setSort] = useState<Stat | "cost">(threats[0]);
  const [fight, setFight] = useState<Fight | null>(null);
  const [step, setStep] = useState(0); // how much of the fight has been shown
  const [started, setStarted] = useState(false); // the player pressed "Start fight"
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [card, setCard] = useState(false);
  const [name] = useStore<string>("name", "");
  const canvas = useRef<HTMLCanvasElement>(null);
  const team = picks.map((id) => HERO.get(id)!);
  const cost = team.reduce((a, h) => a + h.cost, 0);
  const list = useMemo(() => [...HEROES].sort((a, b) => (sort === "cost" ? a.cost - b.cost : b.s[STATS.indexOf(sort)] - a.s[STATS.indexOf(sort)]) || a.name.localeCompare(b.name)), [sort]);

  const toggle = (h: Hero) => {
    setError("");
    if (picks.includes(h.id)) return setPicks(picks.filter((p) => p !== h.id));
    if (picks.length >= TEAM_SIZE) return setError(`Five heroes only. Tap one of yours to drop them.`);
    if (cost + h.cost > BUDGET) return setError(`${h.name} costs ${h.cost}. You have ${BUDGET - cost} left.`);
    buzz(true);
    setPicks([...picks, h.id]);
  };
  const lock = async () => {
    setBusy(true);
    setError("");
    let f: Fight | null = null;
    if (server) {
      const r = await server.send(picks);
      if ("error" in r) setError(r.error);
      else f = r.fight ?? null;
    } else f = scoreTeam(picks, local);
    setBusy(false);
    if (f?.ok) setFight(f);
    else if (f) setError(f.error ?? "This team cannot be used.");
  };
  // the fight plays out one threat at a time, then the links, then the verdict
  const last = fight ? fight.rounds.length + 1 : 0;
  useEffect(() => {
    if (!fight || !started || step >= last) return;
    const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const round = fight.rounds[step];
    // a round plays out in the arena first, then its bar fills; the last step is the pause before the decision
    const t = setTimeout(() => { setStep((s) => s + 1); buzz(round ? round.cover >= 0.75 : true); }, calm ? 500 : round ? 2300 : 1400);
    return () => clearTimeout(t);
  }, [fight, started, step, last]);
  // the decision is shown in the arena: bring it back on screen, whatever the list below scrolled to
  useEffect(() => {
    if (!fight || step < last) return;
    const t = setTimeout(() => document.querySelector(".arena")?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
    return () => clearTimeout(t);
  }, [fight, step, last]);
  useEffect(() => {
    if (card && canvas.current) drawCard(canvas.current, team, name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, name]);
  const out = async (how: "share" | "save") => {
    const n = await withName();
    await drawCard(canvas.current!, team, n);
    const file = "doomsday-my-team.png";
    if (how === "save") await saveCanvas(canvas.current!, file);
    else await shareCanvas(canvas.current!, file, `${n ? `Team ${n}` : "My team"} vs Doctor Doom. Will we survive? Build yours: ${location.origin}/games/team`);
    setTimeout(askFollow, 700);
  };

  if (fight)
    return (
      <div className="team-fight">
        <p className="eyebrow center">{step >= last ? "The decision" : started ? "Doom makes his move" : "Your team is locked"}</p>
        <TeamArena team={team} fight={fight} step={step} started={started} />
        {!started && (
          <div className="g-foot">
            <button className="btn primary block team-start" autoFocus onClick={() => { buzz(true); setStarted(true); }}>Start fight</button>
          </div>
        )}
        {started && step < last && <button className="team-skip" onClick={() => setStep(last)}>Skip</button>}
        <div className="team-rounds">
          {fight.rounds.map((r, i) => (
            <div key={r.stat} className={`team-round ${i < step ? "on" : ""}`}>
              <p><b>{THREAT[r.stat].name}</b><span>{i < step ? `${HERO.get(r.best)!.name} steps up` : "…"}</span></p>
              <div className="bar"><i style={{ width: i < step ? `${Math.round(Math.sqrt(r.cover) * 100)}%` : 0 }} className={r.cover >= 0.9 ? "" : r.cover >= 0.6 ? "mid" : "low"} /></div>
              <small>
                {i < step ? (
                  <>
                    {r.cover >= 0.97 ? "Stopped cold." : r.cover >= 0.75 ? "Held." : r.cover >= 0.5 ? "It hurt." : "Broken through."}
                    <em>Your team's {STAT_NAME[r.stat].toLowerCase()}: <b>{r.power}</b> of {r.need} needed · {[45, 33, 22][i]}% of the fight</em>
                  </>
                ) : ""}
              </small>
            </div>
          ))}
          <div className={`team-round links ${step > fight.rounds.length ? "on" : ""}`}>
            <p><b>Team links</b></p>
            <small>{fight.links.length ? fight.links.map((l) => `${l.text} (+${l.points})`).join(" · ") : "No links between these five."}</small>
          </div>
        </div>
        {step >= last && (
          <>
            <h3 className="rank center team-verdict">{verdict(fight.score)}</h3>
            <p className="team-why center">Your team scored <b>{fight.score}</b> of 1,000 against the best team possible for this plan. <b>{STOP_AT}</b> or more stops Doom.</p>
            {card && <canvas ref={canvas} className="card-canvas on" />}
            {card ? (
              <div className="result-actions">
                <button className="btn primary" onClick={() => out("share")}><Icon name="share" size={18} /> Share</button>
                <button className="btn ghost" onClick={() => out("save")}>Save image</button>
              </div>
            ) : (
              <button className="btn ghost block" style={{ marginBottom: 10 }} onClick={() => setCard(true)}>Make my team card</button>
            )}
            <div className="g-foot">
              <button className="btn primary block" onClick={() => onDone({ points: fight.score, right: fight.rounds.filter((r) => r.cover >= 0.75).length, total: fight.rounds.length, grade: fight.score / 1000, line: `${fight.rounds.filter((r) => r.cover >= 0.75).length} of 3 threats held` })}>See my score</button>
            </div>
          </>
        )}
      </div>
    );

  return (
    <div className="team">
      <p className="eyebrow">Doom's plan</p>
      <ol className="team-clues">{threats.map((t, i) => <li key={t}><b>{i === 0 ? "Biggest threat" : i === 1 ? "Second" : "Third"} · {STAT_NAME[t]}</b>{THREAT[t].clue}</li>)}</ol>
      <div className="team-tray">
        {Array.from({ length: TEAM_SIZE }, (_, i) => team[i]).map((h, i) => (
          <button key={i} className={`team-slot ${h ? "on" : ""}`} onClick={() => h && toggle(h)} aria-label={h ? `Drop ${h.name}` : "Empty slot"}>{h ? <img src={h.img} alt="" /> : <span>{i + 1}</span>}</button>
        ))}
        <div className={`team-budget ${cost > BUDGET - 2 ? "tight" : ""}`}><b>{BUDGET - cost}</b><span>left of {BUDGET}</span></div>
      </div>
      {error && <p className="join-error">{error}</p>}
      <div className="team-sort">
        <span>Sort</span>
        {([...STATS, "cost"] as const).map((k) => <button key={k} className={sort === k ? "on" : ""} onClick={() => setSort(k)}>{k === "cost" ? "Cost" : STAT_NAME[k]}</button>)}
      </div>
      <div className="team-grid">
        {list.map((h) => {
          const on = picks.includes(h.id);
          const no = !on && (picks.length >= TEAM_SIZE || cost + h.cost > BUDGET);
          return (
            <button key={h.id} className={`team-hero ${on ? "on" : ""} ${no ? "no" : ""}`} onClick={() => toggle(h)}>
              <img src={h.img} alt="" loading="lazy" />
              <b className="team-cost">{h.cost}</b>
              <span className="team-name">{h.name}</span>
              <span className="team-stats">{STATS.map((k, i) => <i key={k} className={threats.includes(k) ? "want" : ""} title={STAT_NAME[k]}><em style={{ height: `${h.s[i] * 10}%` }} /><u>{SHORT[k]}</u></i>)}</span>
            </button>
          );
        })}
      </div>
      <div className="g-foot team-foot">
        <button className="btn primary block" disabled={picks.length !== TEAM_SIZE || busy} onClick={lock}>{busy ? "Sending your team…" : picks.length === TEAM_SIZE ? "Lock team and face Doom" : `Pick ${TEAM_SIZE - picks.length} more`}</button>
      </div>
    </div>
  );
}
