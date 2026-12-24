import { useEffect, useMemo, useRef, useState } from "react";
import { MUST, poster, pick } from "../data";
import { buzz, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const N = 3;
const SECONDS = 150;
const neighbours = (i: number) => [i % N > 0 ? i - 1 : -1, i % N < N - 1 ? i + 1 : -1, i - N, i + N].filter((j) => j >= 0 && j < N * N);

/** A poster cut into 9 tiles with one missing. Slide them back into place. */
export function Slide({ onDone }: GameProps) {
  const film = useMemo(() => MUST[pick(MUST.length)], []);
  // start from solved and make random legal moves, so it can always be solved
  const start = useMemo(() => {
    const b = Array.from({ length: N * N }, (_, i) => i); // value N*N-1 is the gap
    let gap = N * N - 1;
    let last = -1;
    for (let k = 0; k < 60; k++) {
      const opts = neighbours(gap).filter((j) => j !== last);
      const j = opts[pick(opts.length)];
      [b[gap], b[j]] = [b[j], b[gap]];
      last = gap;
      gap = j;
    }
    return b;
  }, []);
  const [board, setBoard] = useState(start);
  const [moves, setMoves] = useState(0);
  const [over, setOver] = useState(false);
  const [peek, setPeek] = useState(false);
  const score = useScore();
  const left = useTimerLeft();
  const ended = useRef(false);

  const finish = (solved: boolean, m: number) => {
    if (ended.current) return;
    ended.current = true;
    setOver(true);
    const inPlace = board.filter((v, i) => v === i && v !== N * N - 1).length;
    const points = solved ? Math.max(300, Math.round(350 + 650 * left.current - m * 3)) : inPlace * 40;
    setTimeout(() => onDone({ points, right: solved ? 1 : 0, total: 1, grade: solved ? Math.min(1, 0.5 + left.current) : inPlace / 16, line: solved ? `Solved in ${m} moves` : `${inPlace} of 8 tiles in place` }), solved ? 900 : 300);
  };
  // Pressing a tile slides it into the gap. A tile further along the same row or column pushes the whole line.
  const tap = (i: number) => {
    if (over) return;
    let gap = board.indexOf(N * N - 1);
    const sameRow = Math.floor(i / N) === Math.floor(gap / N);
    const sameCol = i % N === gap % N;
    if (i === gap || (!sameRow && !sameCol)) return;
    const step = (sameRow ? 1 : N) * (i > gap ? 1 : -1);
    const b = [...board];
    let n = 0;
    while (gap !== i) {
      [b[gap], b[gap + step]] = [b[gap + step], b[gap]];
      gap += step;
      n++;
    }
    setBoard(b);
    setMoves(moves + n);
    buzz(true);
    if (b.every((v, k) => v === k)) finish(true, moves + n);
  };
  // arrow keys on a keyboard: the tile next to the gap moves in the arrow's direction
  const tapRef = useRef(tap);
  tapRef.current = tap;
  const boardRef = useRef(board);
  boardRef.current = board;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const gap = boardRef.current.indexOf(N * N - 1);
      const from = { ArrowLeft: gap % N < N - 1 ? gap + 1 : -1, ArrowRight: gap % N > 0 ? gap - 1 : -1, ArrowUp: gap + N < N * N ? gap + N : -1, ArrowDown: gap - N }[e.key];
      if (from == null) return;
      e.preventDefault();
      if (from >= 0) tapRef.current(from);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const gapAt = board.indexOf(N * N - 1);
  const movable = (i: number) => !over && i !== gapAt && (Math.floor(i / N) === Math.floor(gapAt / N) || i % N === gapAt % N);

  return (
    <>
      <Hud score={score} left={`${moves} moves`} />
      <Timer seconds={SECONDS} id="slide" stop={over} onOut={() => finish(false, moves)} leftRef={left} />
      <p className="g-intro">Click or drag a tile towards the gap to slide it (arrow keys work too). Rebuild the {film.title} poster.</p>
      <div className={`slide ${over && board.every((v, k) => v === k) ? "solved" : ""}`}>
        {board.map((v, i) =>
          v === N * N - 1 && !over ? (
            <span key={v} className="stile gap" />
          ) : (
            <button
              key={v}
              className={`stile ${movable(i) ? "can" : ""}`}
              onPointerDown={(e) => {
                if (e.button === 0) tap(i); // on press, so a drag works the same as a click
              }}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && tap(i)}
              draggable={false}
              style={{ backgroundImage: `url(${poster(film.id)})`, backgroundSize: `${N * 100}% ${N * 100}%`, backgroundPosition: `${((v % N) / (N - 1)) * 100}% ${(Math.floor(v / N) / (N - 1)) * 100}%` }}
              aria-label={`Tile ${v + 1}`}
            />
          ),
        )}
        {peek && <img className="slide-peek" src={poster(film.id)} alt="" onPointerDown={() => setPeek(false)} />}
      </div>
      <div className="g-foot">
        <button className="btn ghost block" onClick={() => setPeek(!peek)}>
          {peek ? "Hide the poster" : "Show the finished poster"}
        </button>
      </div>
    </>
  );
}
