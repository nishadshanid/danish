import { useMemo, useState } from "react";
import { shuffle, type Quiz as Q } from "../data";
import { Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const SECONDS = 15;

export function Quiz({ questions, onDone, seconds = SECONDS }: GameProps & { questions: Q[]; seconds?: number }) {
  // options are shuffled each run so the answer isn't always in the same slot
  const qs = useMemo(() => questions.map((q) => ({ ...q, opts: shuffle(q.o.map((text, i) => ({ text, right: i === q.a }))) })), [questions]);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<number | null>(null); // -1 = ran out of time
  const [marks, setMarks] = useState<(boolean | null)[]>(() => qs.map(() => null));
  const score = useScore();
  const left = useTimerLeft();
  const q = qs[at];

  const choose = (i: number) => {
    if (pick != null) return;
    const ok = i >= 0 && q.opts[i].right;
    setPick(i);
    setMarks((m) => m.map((v, k) => (k === at ? ok : v)));
    score.answer(ok, left.current);
  };
  const next = () => {
    if (at + 1 === qs.length) {
      const s = score.now();
      return onDone({ points: s.points, right: s.right, total: qs.length });
    }
    left.current = 1;
    setAt(at + 1);
    setPick(null);
  };

  return (
    <>
      <Hud score={score} left={`${at + 1} / ${qs.length}`} />
      <Timer seconds={seconds} id={at} stop={pick != null} onOut={() => choose(-1)} leftRef={left} />
      <Dots marks={marks} at={at} />
      {q.film && <p className="q-film">{q.film}</p>}
      <p className="g-q">{q.q}</p>
      <div className="opts">
        {q.opts.map((o, i) => (
          <button key={o.text} className={`opt ${pick != null ? (o.right ? "right" : i === pick ? "wrong" : "gone") : ""}`} disabled={pick != null} onClick={() => choose(i)}>
            {o.text}
          </button>
        ))}
      </div>
      {pick != null && (q.why || pick === -1) && <p className="why">{pick === -1 ? "Time's up. " : ""}{q.why}</p>}
      <div className="g-foot">
        {pick != null && (
          <button className="btn primary block" onClick={next} autoFocus>
            {at + 1 === qs.length ? "See my score" : "Next"}
          </button>
        )}
      </div>
    </>
  );
}
