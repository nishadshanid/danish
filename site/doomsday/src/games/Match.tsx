import { useMemo, useRef, useState } from "react";
import { shuffle } from "../data";
import { Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const SECONDS = 45;

/** Tap one on the left, then its partner on the right, before the clock runs out. Pairs in a row build a combo. */
export function Match({ pairs, intro, onDone }: GameProps & { pairs: [string, string][]; intro: string }) {
  const leftCol = useMemo(() => shuffle(pairs.map((p) => p[0])), [pairs]);
  const rightCol = useMemo(() => shuffle(pairs.map((p) => p[1])), [pairs]);
  const [sel, setSel] = useState<string | null>(null);
  const [solved, setSolved] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const score = useScore(0.4); // many quick answers in a row: scaled so it pays like the other games
  const left = useTimerLeft();
  const ended = useRef(false);
  const answer = (l: string) => pairs.find((p) => p[0] === l)![1];

  const finish = (delay: number) => {
    if (ended.current) return;
    ended.current = true;
    setOver(true);
    setTimeout(() => {
      const s = score.now();
      onDone({ points: s.points, right: s.right, total: pairs.length });
    }, delay);
  };
  const tapRight = (r: string) => {
    if (!sel || bad || over) return;
    if (answer(sel) === r) {
      const now = [...solved, sel];
      score.answer(true, left.current);
      setSolved(now);
      setSel(null);
      if (now.length === pairs.length) finish(700);
    } else {
      score.answer(false);
      setBad(r);
      setTimeout(() => {
        setBad(null);
        setSel(null);
      }, 480);
    }
  };
  const solvedRight = solved.map(answer);

  return (
    <>
      <Hud score={score} left={`${solved.length} / ${pairs.length}`} />
      <Timer seconds={SECONDS} id="match" stop={over} onOut={() => finish(300)} leftRef={left} />
      <p className="g-intro">{intro}</p>
      <div className="pairs">
        <div className="opts">
          {leftCol.map((l) => (
            <button key={l} className={`opt ${solved.includes(l) ? "right" : sel === l ? (bad ? "wrong" : "pick") : ""}`} disabled={solved.includes(l) || over} onClick={() => !bad && setSel(l)}>
              {l}
            </button>
          ))}
        </div>
        <div className="opts">
          {rightCol.map((r) => (
            <button key={r} className={`opt ${solvedRight.includes(r) ? "right" : bad === r ? "wrong" : ""}`} disabled={solvedRight.includes(r) || over} onClick={() => tapRight(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
