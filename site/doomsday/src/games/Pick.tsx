import { useEffect, useMemo, useState } from "react";
import { shuffle, random } from "../data";
import { Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

interface Item { img?: string; q?: string; a: string }
const ZOOM = [4.5, 3, 2, 1.4]; // close-up steps; the answer shows the whole picture
const SECONDS = 12;

/** A close-up portrait that pulls back in steps while the clock runs; the whole picture and the name show once answered. Give it a `key` per round. */
export function ZoomFace({ img, fx, fy, seconds = SECONDS, done, ok, name }: { img: string; fx: number; fy: number; seconds?: number; done: boolean; ok: boolean; name: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setStep((s) => Math.min(ZOOM.length - 1, s + 1)), (seconds * 1000) / ZOOM.length);
    return () => clearInterval(id);
  }, [done, seconds]);
  return (
    <div className={`g-frame ${done ? (ok ? "ok" : "bad") : ""}`}>
      <img src={"/" + img} alt="" style={{ transformOrigin: `${fx}% ${fy}%`, transform: `scale(${done ? 1 : ZOOM[step]})`, transition: step === 0 && !done ? "none" : "transform .7s cubic-bezier(.2,.8,.2,1)" }} />
      {done && <span className="g-name">{name}</span>}
    </div>
  );
}

/** "Who is it?" rounds: a close-up portrait that pulls back step by step, or a quote, with four names to pick from. */
export function Pick({ items, pool, intro, onDone }: GameProps & { items: Item[]; pool: string[]; intro: string }) {
  const rounds = useMemo(
    () =>
      shuffle(items)
        .slice(0, 6)
        .map((it) => ({
          ...it,
          opts: shuffle([it.a, ...shuffle(pool.filter((p) => p !== it.a)).slice(0, 3)]),
          // where the close-up looks: around the face, which sits in the upper middle of a portrait
          fx: 38 + random() * 24,
          fy: 20 + random() * 22,
        })),
    [items, pool],
  );
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => rounds.map(() => null));
  const score = useScore();
  const left = useTimerLeft();
  const r = rounds[at];

  const choose = (name: string) => {
    if (pick) return;
    const ok = name === r.a;
    setPick(name);
    setMarks((m) => m.map((v, k) => (k === at ? ok : v)));
    score.answer(ok, left.current);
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
      <Timer seconds={r.img ? SECONDS : 15} id={at} stop={!!pick} onOut={() => choose("—")} leftRef={left} />
      <Dots marks={marks} at={at} />
      {at === 0 && !pick && <p className="g-intro">{intro}</p>}
      {r.img ? (
        <ZoomFace key={at} img={r.img} fx={r.fx} fy={r.fy} done={!!pick} ok={pick === r.a} name={r.a} />
      ) : (
        <p className="g-q">“{r.q}”</p>
      )}
      <div className="opts two">
        {r.opts.map((o) => (
          <button key={o} className={`opt ${pick != null ? (o === r.a ? "right" : o === pick ? "wrong" : "gone") : ""}`} disabled={pick != null} onClick={() => choose(o)}>
            {o}
          </button>
        ))}
      </div>
      <div className="g-foot">
        {pick != null && (
          <button className="btn primary block" onClick={next} autoFocus>
            {at + 1 === rounds.length ? "See my score" : "Next"}
          </button>
        )}
      </div>
    </>
  );
}
