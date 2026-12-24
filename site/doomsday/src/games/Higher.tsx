import { useMemo, useState } from "react";
import { pick as pickN, poster, runtime, TITLES, type Title } from "../data";
import { Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const SECONDS = 7;
const MAX_ROUNDS = 15; // a perfect run ends here
const SCALE = 0.15; // every round is a 50/50 pick, so each one pays less than a quiz answer
const FILMS = TITLES.filter((t) => t.type === "film");
const money = (n: number) => (n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : `$${Math.round(n / 1e6)}M`);

const MODES = {
  /** Which film runs longer? The gap shrinks as the streak grows. */
  time: { pool: FILMS, value: (t: Title) => t.minutes, show: (t: Title) => runtime(t.minutes), ask: "Which film is longer?", far: (a: number, b: number, streak: number) => Math.abs(a - b) >= (streak < 3 ? 25 : streak < 7 ? 14 : 6) },
  /** Which film collected more at the box office? Never asked when the two are within 8% of each other. */
  money: { pool: FILMS.filter((t) => t.gross), value: (t: Title) => t.gross!, show: (t: Title) => money(t.gross!), ask: "Which film collected more worldwide?", far: (a: number, b: number, streak: number) => Math.max(a, b) / Math.min(a, b) >= (streak < 3 ? 1.8 : streak < 7 ? 1.3 : 1.08) },
};
type Mode = keyof typeof MODES;

function pair(mode: Mode, streak: number, avoid: string[]): [Title, Title] {
  const m = MODES[mode];
  for (let i = 0; i < 600; i++) {
    const a = m.pool[pickN(m.pool.length)];
    const b = m.pool[pickN(m.pool.length)];
    if (a.id !== b.id && m.far(m.value(a), m.value(b), streak) && !avoid.includes(a.id) && !avoid.includes(b.id)) return [a, b];
  }
  const sorted = [...m.pool].sort((a, b) => m.value(a) - m.value(b));
  return [sorted[0], sorted[sorted.length - 1]];
}

/** Higher or lower: two films, tap the bigger one (running time, or box office). One mistake ends the run. */
export function Higher({ onDone, mode }: GameProps & { mode: Mode }) {
  const m = MODES[mode];
  const first = useMemo(() => pair(mode, 0, []), [mode]);
  const [duo, setDuo] = useState(first);
  const [pick, setPick] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const score = useScore(SCALE);
  const left = useTimerLeft();
  const bigger = m.value(duo[0]) > m.value(duo[1]) ? duo[0] : duo[1];

  const end = () => {
    const s = score.now();
    onDone({ points: s.points, right: s.right, total: s.right, grade: Math.min(1, s.right / MAX_ROUNDS), line: s.right ? `Streak of ${s.right}` : "No streak this time" });
  };
  const choose = (id: string) => {
    if (pick) return;
    const ok = id === bigger.id;
    setPick(id || "none");
    const s = score.answer(ok, left.current);
    setTimeout(() => {
      if (!ok || s.right >= MAX_ROUNDS) return end();
      left.current = 1;
      setDuo(pair(mode, s.streak, duo.map((t) => t.id)));
      setPick(null);
      setRound((r) => r + 1);
    }, ok ? 1100 : 1900);
  };

  return (
    <>
      <Hud score={score} left={`Round ${round + 1}`} />
      <Timer seconds={SECONDS} id={round} stop={!!pick} onOut={() => choose("")} leftRef={left} />
      <p className="g-q center">{m.ask}</p>
      <div className="duo">
        {duo.map((t) => (
          <button key={t.id + round} className={`duo-card ${pick ? (t.id === bigger.id ? "right" : t.id === pick ? "wrong" : "gone") : ""}`} disabled={!!pick} onClick={() => choose(t.id)}>
            <img src={poster(t.id)} alt="" />
            <span className="duo-title">{t.title}</span>
            <span className="duo-year small">{pick ? m.show(t) : "?"}</span>
          </button>
        ))}
        <span className="duo-vs">or</span>
      </div>
      <p className="g-intro center" style={{ marginTop: 14 }}>{pick ? (pick === bigger.id ? "Right!" : pick === "none" ? "Too slow." : "Wrong one. Run over.") : `One mistake ends the run. It gets closer as you go. ${MAX_ROUNDS} in a row is a perfect run.`}</p>
    </>
  );
}
