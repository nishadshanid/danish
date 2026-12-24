import { useEffect, useState } from "react";
import { random, shuffle, type Quiz as Q } from "../data";
import { makeQuestions } from "./generate";
import { loadQuestions } from "./pool";
import { challengeOn } from "../challenge";
import { Quiz } from "./Quiz";
import type { GameProps } from "./Stage";

const LEVELS = [
  { id: "quick", name: "Quick", line: "8 questions · 15 seconds each", n: 8, seconds: 15 },
  { id: "full", name: "Full", line: "16 questions · 12 seconds each", n: 16, seconds: 12 },
  { id: "doom", name: "Doom mode", line: "30 questions · 8 seconds each", n: 30, seconds: 8 },
];

/** A timed quiz drawn from every question on the site. Pick a level first. */
export function Mega({ onDone }: GameProps) {
  const [level, setLevel] = useState<(typeof LEVELS)[number] | null>(null);
  const [qs, setQs] = useState<Q[] | null>(null);
  useEffect(() => {
    // about a third of the questions are made fresh from the film list, so no two quizzes are alike
    if (level) loadQuestions().then((all) => { const fresh = Math.round(level.n / 3); setQs(shuffle([...shuffle(all).slice(0, level.n - fresh), ...makeQuestions(fresh, random)])); });
  }, [level]);

  if (!level)
    return (
      <>
        <p className="g-intro">Questions from all 16 must-watch titles, mixed up. Faster answers score more, and a streak multiplies your points.</p>
        {challengeOn() && <p className="g-intro muted">For the challenge: Quick can reach about 220 points, Full about 500, and only Doom mode the full 1,000.</p>}
        <div className="opts">
          {LEVELS.map((l) => (
            <button key={l.id} className="opt level" onClick={() => setLevel(l)}>
              <b>{l.name}</b>
              <small>{l.line}</small>
            </button>
          ))}
        </div>
      </>
    );
  if (!qs) return <p className="g-intro">Loading questions…</p>;
  return <Quiz questions={qs} seconds={level.seconds} onDone={onDone} />;
}
