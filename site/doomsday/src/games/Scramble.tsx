import { useMemo, useState } from "react";
import { shuffle } from "../data";
import { buzz, Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";
import { HEROES } from "./teamData.ts";

const ROUNDS = 6;
const SECONDS = 25;
const letters = (name: string) => name.toUpperCase().replace(/[^A-Z]/g, "");
// names of 4 to 11 letters; spaces and dots are dropped ("M'Baku" → MBAKU)
const POOL = HEROES.filter((h) => letters(h.name).length >= 4 && letters(h.name).length <= 11);

function mix(word: string) {
  for (let i = 0; i < 20; i++) {
    const m = shuffle(word.split("")).join("");
    if (m !== word) return m;
  }
  return word.split("").reverse().join("");
}

/** Scrambled names: a hero's name with the letters mixed up and a blurred face as a hint. Tap the letters in order. */
export function Scramble({ onDone }: GameProps) {
  const rounds = useMemo(() => shuffle(POOL).slice(0, ROUNDS).map((h) => ({ h, word: letters(h.name), tiles: mix(letters(h.name)).split("") })), []);
  const [at, setAt] = useState(0);
  const [used, setUsed] = useState<number[]>([]); // tile positions, in the order they were tapped
  const [state, setState] = useState<null | "right" | "wrong" | "out">(null);
  const [shake, setShake] = useState(0);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => rounds.map(() => null));
  const score = useScore();
  const left = useTimerLeft();
  const r = rounds[at];
  const done = state === "right" || state === "out";

  const finish = (ok: boolean) => {
    setState(ok ? "right" : "out");
    setMarks((m) => m.map((v, k) => (k === at ? ok : v)));
    score.answer(ok, left.current);
  };
  const tap = (i: number) => {
    if (done || used.includes(i)) return;
    const now = [...used, i];
    setUsed(now);
    if (now.length < r.word.length) return;
    if (now.map((k) => r.tiles[k]).join("") === r.word) return finish(true);
    // wrong order: the letters go back, the clock keeps running
    buzz(false);
    setShake((s) => s + 1);
    setTimeout(() => setUsed([]), 380);
  };
  const next = () => {
    if (at + 1 === rounds.length) {
      const s = score.now();
      return onDone({ points: s.points, right: s.right, total: rounds.length });
    }
    left.current = 1;
    setAt(at + 1);
    setUsed([]);
    setState(null);
  };

  return (
    <>
      <Hud score={score} left={`${at + 1} / ${rounds.length}`} />
      <Timer seconds={SECONDS} id={at} stop={done} onOut={() => finish(false)} leftRef={left} />
      <Dots marks={marks} at={at} />
      <p className="g-intro center">Whose name is this? Tap the letters in the right order.</p>
      <div className={`g-frame scr-face ${done ? (state === "right" ? "ok" : "bad") : ""}`}>
        <img key={at} src={r.h.img} alt="" className={done ? "" : "unblur"} style={{ ["--secs" as string]: `${SECONDS}s` }} />
        {done && <span className="g-name">{r.h.name}</span>}
      </div>
      <div className={`scr-row answer ${shake ? "" : ""}`} key={`a${at}:${shake}`} data-shake={shake > 0 && used.length === r.word.length ? "1" : undefined}>
        {r.word.split("").map((_, i) => (
          <button key={i} className={`scr-tile ${used[i] != null || done ? "on" : ""}`} disabled={done || used[i] == null} onClick={() => setUsed(used.slice(0, i))}>
            {done ? r.word[i] : used[i] != null ? r.tiles[used[i]] : ""}
          </button>
        ))}
      </div>
      <div className="scr-row">
        {r.tiles.map((c, i) => (
          <button key={i} className={`scr-tile pool ${used.includes(i) || done ? "gone" : ""}`} disabled={done || used.includes(i)} onClick={() => tap(i)}>{c}</button>
        ))}
      </div>
      <div className="g-foot">
        {done ? <button className="btn primary block" onClick={next} autoFocus>{at + 1 === rounds.length ? "See my score" : "Next name"}</button> : used.length > 0 && <button className="btn ghost block small" onClick={() => setUsed([])}>Clear</button>}
      </div>
    </>
  );
}
