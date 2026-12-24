import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../components/Icon";
import { FollowButtons, share, withName } from "../components/ui";
import { navigate } from "../router";
import { getStore, useBest } from "../store";
import { addXp, CH_GAMES, fmt, GAME_TYPES, LEVELS, VARIETY } from "../xp";
import { finishGame, startGame, useChallenge, type Counted, type Slot, type Ticket } from "../challenge";
import { setRandom } from "../data";
import { rng } from "./pool";
import type { Stat } from "./teamData.ts";
import { askJoin } from "../components/Challenge";


export interface GameResult {
  points: number;
  right: number;
  total: number;
  /** Optional 0–1 override for the rank (streak games have no fixed total). */
  grade?: number;
  /** Shown under the points, e.g. "Streak of 7". */
  line?: string;
}
export interface GameProps {
  /** Called once when the round is over. */
  onDone: (r: GameResult) => void;
  /** Only in a counted challenge play of Build your team: the threats the server set, and a way to send the picks and get the fight back. */
  server?: { threats?: Stat[]; send: (picks: string[]) => Promise<Counted> };
}
export interface GameDef {
  key: string; // unique, used for the best score
  title: string;
  /** Words for the share message, e.g. "the X-Men quiz". */
  shareAs: string;
  path?: string;
  /** Extra bookkeeping when a round ends (the daily challenge records its streak here). */
  onResult?: (r: GameResult) => void;
  /** Extra XP on top of the points, worked out before onResult runs. */
  xpBonus?: () => number;
  /** Which challenge play this is: a normal game (default), this surprise round, or the Boss round. */
  slot?: Slot;
  /** The name the challenge server knows this game by, when it differs from `key`. */
  chGame?: string;
  render: (p: GameProps) => ReactNode;
}

/* ---------- feedback helpers shared by every game ---------- */
export function buzz(ok: boolean) {
  try {
    navigator.vibrate?.(ok ? 18 : [50, 40, 50]);
  } catch {
    /* no vibration on this device */
  }
}

/** Points for one answer: quicker is worth more, and a streak multiplies it. */
export function award(timeLeft: number, streak: number, scale = 1) {
  const mult = streak >= 5 ? 3 : streak >= 3 ? 2 : streak >= 2 ? 1.5 : 1;
  return Math.round((100 + 100 * Math.max(0, Math.min(1, timeLeft))) * mult * scale);
}

/** Keeps points, the current streak and the number right, and tells the HUD what was just gained. */
export function useScore(scale = 1) {
  const [s, set] = useState({ points: 0, streak: 0, right: 0, gain: 0, n: 0 });
  const ref = useRef(s);
  ref.current = s;
  const answer = useCallback((ok: boolean, timeLeft = 0) => {
    const p = ref.current;
    const streak = ok ? p.streak + 1 : 0;
    const gain = ok ? award(timeLeft, streak, scale) : 0;
    const next = { points: p.points + gain, streak, right: p.right + (ok ? 1 : 0), gain, n: p.n + 1 };
    ref.current = next;
    set(next);
    buzz(ok);
    return next;
  }, [scale]);
  return { ...s, answer, now: () => ref.current };
}

export function Hud({ score, left, lives }: { score: ReturnType<typeof useScore>; left?: ReactNode; lives?: number }) {
  return (
    <div className="hud">
      <span className="hud-points" key={score.n}>
        <b>{score.points}</b> pts
        {score.gain > 0 && <i className="hud-gain">+{score.gain}</i>}
      </span>
      {left && <span className="hud-mid">{left}</span>}
      {lives != null && (
        <span className="lives" aria-label={`${lives} lives left`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < lives ? "" : "lost"}><Icon name="heart" size={17} /></span>
          ))}
        </span>
      )}
      <span className={`hud-streak ${score.streak >= 2 ? "on" : ""}`} aria-label={`Streak ${score.streak}`}>
        <Icon name="flame" size={15} /> x{score.streak}
      </span>
    </div>
  );
}

/**
 * A shrinking bar. `id` restarts it; `stop` freezes it. Calls onOut once when it empties.
 * Read how much is left (1 → 0) from the ref returned by useTimerLeft.
 */
export function Timer({ seconds, id, stop, onOut, leftRef }: { seconds: number; id: string | number; stop: boolean; onOut: () => void; leftRef: { current: number } }) {
  const bar = useRef<HTMLElement>(null);
  const out = useRef(onOut);
  out.current = onOut;
  useEffect(() => {
    if (stop) return;
    const start = performance.now() - (1 - leftRef.current) * seconds * 1000;
    let raf = 0;
    const tick = (t: number) => {
      const left = Math.max(0, 1 - (t - start) / (seconds * 1000));
      leftRef.current = left;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${left})`;
        bar.current.classList.toggle("low", left < 0.3);
      }
      if (left <= 0) return out.current();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, stop, seconds]);
  return <div className="timer" aria-hidden="true"><i ref={bar} /></div>;
}
/** Holds the timer's remaining share; reset it to 1 when a new question starts. */
export function useTimerLeft() {
  return useRef(1);
}

export function Dots({ marks, at }: { marks: (boolean | null)[]; at: number }) {
  return (
    <div className="dots" aria-hidden="true">
      {marks.map((m, i) => (
        <i key={i} className={m === true ? "ok" : m === false ? "no" : i === at ? "now" : ""} />
      ))}
    </div>
  );
}

/* ---------- result screen ---------- */
const RANKS: [number, string, string][] = [
  [1, "Sorcerer Supreme", "Flawless. Even Doom would hire you."],
  [0.75, "Avenger", "Sharp. You're ready for Doomsday."],
  [0.45, "New Recruit", "Not bad. One more recap and you've got it."],
  [0, "TVA Variant", "Pruned. Time for a rewatch before the 17th."],
];
function rank(grade: number) {
  return RANKS.find(([min]) => grade >= min)!;
}

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        dur: 1.6 + Math.random() * 1.4,
        rot: Math.random() * 360,
        color: ["#2fd67d", "#7dffb4", "#f4eee3", "#0c5a33"][i % 4],
        w: 6 + Math.random() * 6,
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, width: b.w, height: b.w * 0.45, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, transform: `rotate(${b.rot}deg)` }} />
      ))}
    </div>
  );
}

/** The full-screen window on its own, for tools that are not scored games. */
export function StageShell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);
  return createPortal(
    <div className="stage-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="stage" role="dialog" aria-modal="true" aria-label={title}>
        <div className="stage-head">
          <h3>{title}</h3>
          <button className="stage-close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="stage-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/** Full-screen game holder: plays one game, then shows the score, rank, share and follow buttons. */
export function GameStage({ game, onClose }: { game: GameDef; onClose: () => void }) {
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<(GameResult & { newBest: boolean; before: number | null; xp: ReturnType<typeof addXp>; bonus: number }) | null>(null);
  const [best, saveBest] = useBest(game.key);

  // the challenge: the server hands out a ticket (with the shuffle) when the game opens and takes the result back on it
  const ch = useChallenge();
  const slot = game.slot ?? "g";
  const chGame = game.chGame ?? game.key;
  const inChallenge = ch.on && (slot !== "g" || CH_GAMES.includes(chGame));
  const counts = inChallenge && ch.joined;
  const asked = useRef<{ run: number; got: Promise<Ticket> } | null>(null);
  const sent = useRef<{ run: number; got: Promise<Counted> } | null>(null);
  const [started, setStarted] = useState<{ run: number; t: Ticket } | null>(null);
  const [ended, setEnded] = useState<{ run: number; c: Counted | "sending" } | null>(null);
  const chStart = started?.run === run ? started.t : null;
  const chEnd = ended?.run === run ? ended.c : null;
  useEffect(() => {
    if (!counts || asked.current?.run === run) return;
    const got = startGame(chGame, slot);
    asked.current = { run, got };
    got.then((t) => asked.current?.run === run && setStarted({ run, t }));
  }, [run, counts, chGame, slot]);
  const ticket = chStart && !("error" in chStart) && chStart.ticket ? chStart : null;
  /** Sends the result once per play, whoever asks first (the team game sends its picks before the fight is shown). */
  const send = useCallback((points: number, picks?: string[]): Promise<Counted> => {
    if (sent.current?.run === run) return sent.current.got;
    const got: Promise<Counted> = !ticket?.ticket ? Promise.resolve({ error: "Not counted." }) : finishGame(ticket.ticket, points, picks);
    // a team the server turned down (over budget, say) can be fixed and sent again
    got.then((c) => "error" in c && picks ? (sent.current = null) : setEnded({ run, c }));
    sent.current = { run, got };
    if (!picks) setEnded({ run, c: "sending" });
    return got;
  }, [run, ticket]);
  // the game's random numbers: from the server's seed in a counted play, the browser's own otherwise
  const localSeed = useMemo(() => (Math.random() * 2 ** 32) >>> 0, [run]); // eslint-disable-line react-hooks/exhaustive-deps
  const seed = ticket?.seed ?? null;
  const rand = useMemo(() => rng(seed ?? localSeed), [seed, localSeed]);
  const waiting = counts && !chStart; // do not deal the rounds before the server's seed is here
  if (!result && !waiting) setRandom(rand, seed != null);
  useEffect(() => () => setRandom(null), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);

  const done = (r: GameResult) => {
    const bonus = r.points > 0 ? game.xpBonus?.() ?? 0 : 0;
    game.onResult?.(r);
    const before = getStore<Record<string, number>>("best", {})[game.key] ?? null;
    saveBest(r.points);
    setResult({ ...r, before, bonus, xp: addXp(r.points, game.key, bonus), newBest: r.points > 0 && (before == null || r.points > before) });
    if (counts && ticket) send(r.points);
  };
  const kind = slot === "hour" ? "this surprise round" : slot === "boss" ? "today's Boss round" : "this game";
  const chLine = !inChallenge ? null : !ch.joined ? (
    <p className="ch-gain off">This did not count for the challenge. <button onClick={askJoin}>Join the challenge</button></p>
  ) : chEnd === "sending" || (!chEnd && !chStart) || (!chEnd && ticket) ? (
    <p className="ch-gain">Sending your score to the challenge…</p>
  ) : chEnd && "error" in chEnd ? (
    <p className="ch-gain off">Challenge: {chEnd.error}</p>
  ) : chEnd ? (
    <p className={`ch-gain ${chEnd.counted ? "" : "off"}`}>
      {!chEnd.counted ? <>Challenge: {chEnd.reason}</> : <><b>{fmt(chEnd.cp)} challenge points</b> for {kind}{chEnd.gained > 0 ? <> · +{fmt(chEnd.gained)} to your total</> : chEnd.slot === "hour" && chEnd.cp > 0 ? <> · your best {chEnd.me.hourlyCount} hourly rounds of the day count</> : chEnd.cp > 0 ? <> · your better score today stays</> : null}</>}
      <span>Total {fmt(chEnd.me.total)} · today {fmt(chEnd.me.today)}</span>
    </p>
  ) : chStart && "error" in chStart ? (
    <p className="ch-gain off">Challenge: {chStart.error}</p>
  ) : (
    <p className="ch-gain off">Challenge: {slot === "g" ? "both plays of this game are used today, so this one was for XP only. Back tomorrow." : `you have already played ${kind}.`}</p>
  );
  const chHead = !counts || result || !chStart ? null : "error" in chStart ? chStart.error : chStart.ticket ? (slot === "g" ? `Challenge: play ${chStart.play} of ${chStart.perDay} today · worth up to 1,000` : `Challenge: ${kind}${(chStart.mult ?? 1) > 1 ? " · DOUBLE POINTS" : ""} · one play`) : slot === "g" ? "Challenge: both plays used today. This one is for XP only." : `Challenge: you have already played ${kind}. This one is for XP only.`;
  const again = () => {
    setResult(null);
    setRun((r) => r + 1);
  };
  const grade = result ? result.grade ?? (result.total ? result.right / result.total : 0) : 0;
  const [, rankName, rankLine] = rank(grade);

  // drawn on <body> so it always sits above the page, top bar and tabs
  return createPortal(
    <div className="stage-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="stage" role="dialog" aria-modal="true" aria-label={game.title}>
        <div className="stage-head">
          <h3>{game.title}</h3>
          <button className="stage-close" onClick={onClose} aria-label="Close game">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="stage-body">
          {chHead && <p className="ch-head">{chHead}</p>}
          {result ? (
            <div className="result">
              {grade >= 0.75 && <Confetti />}
              <img className="result-danish" src="/brand/danish-doom.webp" alt="" />
              <p className="eyebrow">Your rank</p>
              <h3 className="rank">{rankName}</h3>
              <div className="score"><CountUp to={result.points} /><small> pts</small></div>
              <p className="result-line">{result.line ?? `${result.right} of ${result.total} right`} · {rankLine}</p>
              {result.newBest ? <p className="best new">New best!</p> : best != null && <p className="best">Your best: {best} pts</p>}
              {chLine}
              <div className={`xp-gain ${result.xp.leveled ? "up" : ""}`}>
                <p>
                  <b>+{fmt(result.xp.gained)} XP</b>
                  {result.bonus > 0 && <i> incl. {result.bonus} daily bonus</i>}
                  {result.xp.variety > 0 && <i> incl. {fmt(result.xp.variety)} {result.xp.varietyName.toLowerCase()}</i>}
                  {result.xp.factor < 1 && <i> replay today: {Math.round(result.xp.factor * 100)}% XP</i>}
                  <span>{result.xp.level.name} · {fmt(result.xp.total)} XP</span>
                </p>
                <div className="bar"><i style={{ width: `${result.xp.level.progress * 100}%` }} /></div>
                {result.xp.leveled ? (
                  <button className="btn primary block small" onClick={() => navigate("/games/tva")}>
                    Level up: {result.xp.level.name}! Get your {LEVELS[result.xp.level.index].card}
                  </button>
                ) : (
                  <small>
                    {result.xp.level.next && <>{fmt(result.xp.level.toGo)} XP to {result.xp.level.next.name} and the {result.xp.level.next.card}. </>}
                    Playing this again today gives {Math.round(result.xp.nextFactor * 100)}% XP. Try a different game for full XP, or come back tomorrow.
                    {result.xp.won < GAME_TYPES.length && <> {result.xp.won} of {GAME_TYPES.length} kinds of game won today: win {VARIETY[0].need} for +{fmt(VARIETY[0].bonus)} XP, all {GAME_TYPES.length} for +{fmt(VARIETY[1].bonus)} more.</>}
                  </small>
                )}
              </div>
              <div className="result-actions">
                <button
                  className="btn primary"
                  onClick={async () => {
                    const name = await withName();
                    share(`${name ? `${name} is` : "I'm"} "${rankName}" with ${result.points} points on ${game.shareAs} at Doomsday Countdown (${result.xp.level.name}, ${fmt(result.xp.total)} XP). Can you beat it?`, game.path ?? location.pathname);
                  }}
                >
                  <Icon name="share" size={18} /> Share
                </button>
                <button className="btn ghost" onClick={again}>
                  <Icon name="replay" size={18} /> Again
                </button>
              </div>
              <div className="result-follow">
                <p>New games and recaps every day until Doomsday.</p>
                <FollowButtons compact />
              </div>
            </div>
          ) : (
            waiting ? <p className="g-intro center">Getting your challenge ticket…</p> : <div key={`${run}:${seed ?? "local"}`} style={{ display: "contents" }}>{game.render({ onDone: done, server: ticket ? { threats: ticket.plan?.threats, send: (picks) => send(0, picks) } : undefined })}</div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
