import { useMemo, useState } from "react";
import { poster, TITLES, type Title, pick } from "../data";
import { Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const SECONDS = 6;
const MAX_ROUNDS = 15; // a perfect run ends here
const SCALE = 0.15; // every round is a 50/50 pick, so each one pays less than a quiz answer

/** Two titles at least `gap` years apart; the gap shrinks as the streak grows, so it gets harder. */
function pair(streak: number, avoid: string[]): [Title, Title] {
  const gap = streak < 2 ? 5 : streak < 4 ? 3 : streak < 7 ? 2 : 1;
  for (let i = 0; i < 400; i++) {
    const a = TITLES[pick(TITLES.length)];
    const b = TITLES[pick(TITLES.length)];
    const d = Math.abs(a.year - b.year);
    if (a.id !== b.id && d >= gap && d <= gap * 2 + 1 && !avoid.includes(a.id) && !avoid.includes(b.id)) return [a, b];
  }
  const [a, b] = TITLES.filter((t) => !avoid.includes(t.id));
  return a.year === b.year ? [TITLES[0], TITLES[TITLES.length - 1]] : [a, b];
}

/** Which came first? Tap the older one. One mistake ends the run. */
export function First({ onDone }: GameProps) {
  const first = useMemo(() => pair(0, []), []);
  const [duo, setDuo] = useState(first);
  const [pick, setPick] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const score = useScore(SCALE);
  const left = useTimerLeft();
  const older = duo[0].year < duo[1].year ? duo[0] : duo[1];

  const end = () => {
    const s = score.now();
    onDone({ points: s.points, right: s.right, total: s.right, grade: Math.min(1, s.right / MAX_ROUNDS), line: s.right ? `Streak of ${s.right}` : "No streak this time" });
  };
  const choose = (id: string) => {
    if (pick) return;
    const ok = id === older.id;
    setPick(id || "none");
    const s = score.answer(ok, left.current);
    setTimeout(() => {
      if (!ok || s.right >= MAX_ROUNDS) return end();
      left.current = 1;
      setDuo(pair(s.streak, duo.map((t) => t.id)));
      setPick(null);
      setRound((r) => r + 1);
    }, ok ? 1000 : 1700);
  };

  return (
    <>
      <Hud score={score} left={`Round ${round + 1}`} />
      <Timer seconds={SECONDS} id={round} stop={!!pick} onOut={() => choose("")} leftRef={left} />
      <p className="g-q center">Which came out first?</p>
      <div className="duo">
        {duo.map((t) => (
          <button key={t.id + round} className={`duo-card ${pick ? (t.id === older.id ? "right" : t.id === pick ? "wrong" : "gone") : ""}`} disabled={!!pick} onClick={() => choose(t.id)}>
            <img src={poster(t.id)} alt="" />
            <span className="duo-title">{t.title}</span>
            <span className="duo-year">{pick ? t.year : "?"}</span>
          </button>
        ))}
        <span className="duo-vs">or</span>
      </div>
      <p className="g-intro center" style={{ marginTop: 14 }}>{pick ? (pick === older.id ? "Right!" : pick === "none" ? "Too slow." : "Wrong one. Run over.") : `One mistake ends the run. It gets harder as you go. ${MAX_ROUNDS} in a row is a perfect run.`}</p>
    </>
  );
}
