import { useEffect, useMemo, useRef, useState } from "react";
import { poster, shuffle, TITLES, random } from "../data";
import { lookalikes } from "./generate";
import { Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

const STEPS = [5, 8, 13, 22]; // poster width in blocks; it sharpens step by step
const SECONDS = 12;

/** One poster drawn in big blocks that sharpen step by step; the real poster shows once answered. Give it a `key` per round. */
export function PixelPoster({ id, seconds = SECONDS, done, ok }: { id: string; seconds?: number; done: boolean; ok: boolean }) {
  const [step, setStep] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement | null>(null);
  const draw = (s: number) => {
    const c = canvas.current;
    if (!c || !img.current) return;
    const w = STEPS[s];
    c.width = w;
    c.height = Math.round(w * 1.5);
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img.current, 0, 0, c.width, c.height);
  };
  useEffect(() => {
    const im = new Image();
    im.src = poster(id);
    im.onload = () => {
      img.current = im;
      draw(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => draw(step), [step]);
  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), (seconds * 1000) / STEPS.length);
    return () => clearInterval(t);
  }, [done, seconds]);
  return <div className={`g-frame poster-frame ${done ? (ok ? "ok" : "bad") : ""}`}>{done ? <img src={poster(id)} alt="" /> : <canvas ref={canvas} className="pixel" />}</div>;
}

/** A poster shown in big blocks that sharpens over time. Name the film early for more points. */
export function Pixel({ onDone }: GameProps) {
  const rounds = useMemo(() => shuffle(TITLES).slice(0, 6).map((t) => ({ t, opts: shuffle([t, ...lookalikes(t, random)]) })), []);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => rounds.map(() => null));
  const score = useScore();
  const left = useTimerLeft();
  const r = rounds[at];

  const choose = (id: string) => {
    if (pick) return;
    const ok = id === r.t.id;
    setPick(id);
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
      <Timer seconds={SECONDS} id={at} stop={!!pick} onOut={() => choose("none")} leftRef={left} />
      <Dots marks={marks} at={at} />
      <PixelPoster key={at} id={r.t.id} done={!!pick} ok={pick === r.t.id} />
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
            {at + 1 === rounds.length ? "See my score" : "Next"}
          </button>
        )}
      </div>
    </>
  );
}
