import { useMemo, useRef, useState } from "react";
import { poster, shuffle, TITLES } from "../data";
import { Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const PAIRS = 6;
const SECONDS = 60;

/** Find the matching posters before the clock runs out. Pairs in a row build a streak. */
export function Memory({ onDone }: GameProps) {
  const cards = useMemo(() => {
    const ids = shuffle(TITLES).slice(0, PAIRS).map((t) => t.id);
    return shuffle([...ids, ...ids]).map((id, i) => ({ id, key: i }));
  }, []);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const score = useScore(0.45); // many quick answers in a row: scaled so it pays like the other games
  const left = useTimerLeft();
  const lock = useRef(false);
  const ended = useRef(false);

  const finish = (delay: number) => {
    if (ended.current) return;
    ended.current = true;
    setOver(true);
    setTimeout(() => {
      const s = score.now();
      onDone({ points: s.points, right: s.right, total: PAIRS, line: `${s.right} of ${PAIRS} pairs found` });
    }, delay);
  };
  const flip = (i: number) => {
    if (lock.current || over || open.includes(i) || found.includes(cards[i].id)) return;
    const now = [...open, i];
    setOpen(now);
    if (now.length < 2) return;
    lock.current = true;
    const ok = cards[now[0]].id === cards[now[1]].id;
    setTimeout(() => {
      score.answer(ok, left.current);
      if (ok) {
        const f = [...found, cards[i].id];
        setFound(f);
        if (f.length === PAIRS) finish(600);
      }
      setOpen([]);
      lock.current = false;
    }, ok ? 350 : 800);
  };

  return (
    <>
      <Hud score={score} left={`${found.length} / ${PAIRS}`} />
      <Timer seconds={SECONDS} id="memory" stop={over} onOut={() => finish(300)} leftRef={left} />
      <div className="memory">
        {cards.map((c, i) => {
          const up = open.includes(i) || found.includes(c.id);
          return (
            <button key={c.key} className={`mcard ${up ? "up" : ""} ${found.includes(c.id) ? "found" : ""}`} onClick={() => flip(i)} aria-label={up ? "Poster" : "Hidden card"}>
              <span className="mcard-in">
                <span className="mcard-back" />
                <img className="mcard-front" src={poster(c.id)} alt="" />
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
