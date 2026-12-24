import { useMemo, useState } from "react";
import { shuffle } from "../data";
import { buzz, type GameProps } from "./Stage";

/** Tap the scenes from first to last. Tap a numbered one again to take it back. */
export function Order({ items, intro, onDone, tall }: GameProps & { items: { img?: string; label: string; note?: string }[]; intro: string; tall?: boolean }) {
  const mixed = useMemo(() => {
    let m = shuffle(items);
    if (m.every((x, i) => x === items[i])) m = [...m].reverse();
    return m;
  }, [items]);
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const full = picked.length === items.length;
  const correct = picked.filter((label, i) => items[i].label === label).length;

  const tap = (label: string) => {
    if (checked) return;
    buzz(true);
    setPicked((p) => (p.includes(label) ? p.filter((x) => x !== label) : [...p, label]));
  };

  return (
    <>
      <div className="g-status">
        <span>{checked ? `${correct} of ${items.length} in the right place` : `${picked.length} of ${items.length} placed`}</span>
        {!checked && picked.length > 0 && <button onClick={() => setPicked([])}>Reset</button>}
      </div>
      <p className="g-intro">{intro}</p>
      <div className={`order-list ${tall ? "tall" : ""}`}>
        {mixed.map((it) => {
          const n = picked.indexOf(it.label);
          const state = n < 0 ? "" : !checked ? "pick" : items[n].label === it.label ? "right" : "wrong";
          return (
            <button key={it.label} className={`order-item ${state} ${it.img ? "" : "text"}`} onClick={() => tap(it.label)}>
              {it.img && <img src={"/" + it.img} alt="" loading="lazy" />}
              {n >= 0 && <b>{n + 1}</b>}
              <span>{it.label}{checked && it.note ? <em> · {it.note}</em> : null}</span>
            </button>
          );
        })}
      </div>
      <div className="g-foot">
        {!checked && (
          <button className="btn primary block" disabled={!full} style={{ opacity: full ? 1 : 0.35 }} onClick={() => { setChecked(true); buzz(correct === items.length); }}>
            Check my order
          </button>
        )}
        {checked && (
          <button className="btn primary block" onClick={() => onDone({ points: correct * 100 + (correct === items.length ? 200 : 0), right: correct, total: items.length })} autoFocus>
            See my score
          </button>
        )}
      </div>
    </>
  );
}
