import { useMemo, useState } from "react";
import { poster, random, shuffle, TITLES } from "../data";
import { lookalikes } from "./generate";
import { Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const ROUNDS = 8;
const SECONDS = 12;
const START = 7; // how far in the poster starts

/** Poster zoom: a tiny piece of a poster pulls back until the whole poster shows. Name the film early for more points. */
export function Zoom({ onDone }: GameProps) {
  const rounds = useMemo(
    () => shuffle(TITLES).slice(0, ROUNDS).map((t) => ({ t, fx: 15 + random() * 70, fy: 15 + random() * 70, opts: shuffle([t, ...lookalikes(t, random)]) })),
    [],
  );
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => rounds.map(() => null));
  const score = useScore();
  const left = useTimerLeft();
  const r = rounds[at];
  const ok = pick === r.t.id;

  const choose = (id: string) => {
    if (pick) return;
    setPick(id);
    setMarks((m) => m.map((v, k) => (k === at ? id === r.t.id : v)));
    score.answer(id === r.t.id, left.current);
  };
  const next = () => {
    if (at + 1 === rounds.length) {
      const s = score.now();
      return onDone({ points: s.points, right: s.right, total: rounds.length });
    }
    left.current = 1;
    setAt(at + 1);
    setPick(null);
  };

  return (
    <>
      <Hud score={score} left={`${at + 1} / ${rounds.length}`} />
      <Timer seconds={SECONDS} id={at} stop={!!pick} onOut={() => choose("none")} leftRef={left} />
      <Dots marks={marks} at={at} />
      <p className="g-intro center">A tiny piece of a poster. It pulls back as the clock runs. Which film is it?</p>
      <div className={`g-frame poster-frame ${pick ? (ok ? "ok" : "bad") : ""}`}>
        {/* the key restarts the pull-back for every poster */}
        <img key={at} src={poster(r.t.id)} alt="" className={pick ? "" : "zoom-out"} style={{ transformOrigin: `${r.fx}% ${r.fy}%`, ["--from" as string]: START, ["--secs" as string]: `${SECONDS}s` }} />
      </div>
      <div className="opts">
        {r.opts.map((o) => (
          <button key={o.id} className={`opt ${pick ? (o.id === r.t.id ? "right" : o.id === pick ? "wrong" : "gone") : ""}`} disabled={!!pick} onClick={() => choose(o.id)}>
            {o.title}
          </button>
        ))}
      </div>
      <div className="g-foot">
        {pick && <button className="btn primary block" onClick={next} autoFocus>{at + 1 === rounds.length ? "See my score" : "Next poster"}</button>}
      </div>
    </>
  );
}
