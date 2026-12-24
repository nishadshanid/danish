import { useMemo, useState } from "react";
import { poster, shuffle, TITLES, random } from "../data";
import { lookalikes } from "./generate";
import { Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const POOL = TITLES.filter((t) => t.barcode);

/** Name the film from its colours. Three lives; keep going through all 16 strips. */
export function Colours({ onDone }: GameProps) {
  const rounds = useMemo(() => shuffle(POOL).slice(0, 16).map((t) => ({ t, opts: shuffle([t, ...lookalikes(t, random, POOL)]) })), []);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const score = useScore();
  const left = useTimerLeft();
  const [lives, setLives] = useState(3);
  const r = rounds[at];

  const choose = (id: string) => {
    if (pick) return;
    setPick(id);
    score.answer(id === r.t.id, left.current);
    if (id !== r.t.id) setLives((l) => l - 1);
  };
  const over = lives === 0 || at + 1 === rounds.length;
  const next = () => {
    if (over) {
      const s = score.now();
      return onDone({ points: s.points, right: s.right, total: rounds.length, grade: Math.min(1, s.right / 10), line: `${s.right} films named` });
    }
    left.current = 1;
    setAt(at + 1);
    setPick(null);
  };

  return (
    <>
      <Hud score={score} left={`Film ${at + 1}`} lives={lives} />
      <Timer seconds={12} id={at} stop={!!pick} onOut={() => choose("none")} leftRef={left} />
      <p className="g-intro">Every stripe is one moment from the film's trailers, squeezed into a single colour. Which film is it?</p>
      <div className={`g-colour ${pick ? "rev" : ""}`}>
        <img className="strip" src={"/" + r.t.barcode} alt="" />
        <div className="reveal"><img src={poster(r.t.id)} alt="" /></div>
      </div>
      <div className="opts">
        {r.opts.map((o) => (
          <button key={o.id} className={`opt ${pick ? (o.id === r.t.id ? "right" : o.id === pick ? "wrong" : "gone") : ""}`} disabled={!!pick} onClick={() => choose(o.id)}>
            {o.title}
          </button>
        ))}
      </div>
      <div className="g-foot">
        {pick && (
          <button className="btn primary block" onClick={next} autoFocus>
            {over ? "See my score" : "Next film"}
          </button>
        )}
      </div>
    </>
  );
}
