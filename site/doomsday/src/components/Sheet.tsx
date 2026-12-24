import { useEffect } from "react";
import { createPortal } from "react-dom";
import { mustIndex, poster, runtime, type Title } from "../data";
import { navigate } from "../router";
import { useWatched } from "../store";
import { Icon } from "./Icon";

export function WhereToWatch({ t }: { t: Title }) {
  const stream = t.watch?.stream ?? [];
  const paid = [...(t.watch?.rent ?? []), ...(t.watch?.buy ?? [])].filter((p, i, a) => a.findIndex((x) => x.name === p.name) === i);
  if (!stream.length && !paid.length) return <p className="where">Not streaming in India right now.</p>;
  const list = stream.length ? stream : paid;
  return (
    <p className="where">
      {stream.length ? "Stream on " : "Rent or buy on "}
      {list.slice(0, 3).map((s, i) => (
        <span key={s.name}>
          {i > 0 && ", "}
          <a href={s.url} target="_blank" rel="noopener">{s.name} ↗</a>
        </span>
      ))}
    </p>
  );
}

/** Details for one title, sliding up from the bottom on phones. */
export function TitleSheet({ t, onClose }: { t: Title; onClose: () => void }) {
  const { has, toggle } = useWatched();
  const done = has(t.id);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);
  const must = mustIndex(t.id) >= 0;
  return createPortal(
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t.title}>
        <div className="sheet-grip" />
        <div className="sheet-top">
          <img src={poster(t.id)} alt="" width="400" height="600" />
          <div>
            <span className={`tag ${must ? "green" : ""}`}>{must ? "Must watch" : t.level === "recommended" ? "Recommended" : "Extra"}</span>
            <h3>{t.title}</h3>
            <p className="meta">{t.year} · {t.type === "series" ? "Series" : "Film"} · {runtime(t.minutes)}</p>
            <WhereToWatch t={t} />
          </div>
        </div>
        <p className="sheet-note">{t.note}</p>
        {t.tip && <p className="sheet-tip">{t.tip}</p>}
        {t.parts && <p className="sheet-tip">{t.parts.join(" · ")}</p>}
        <div className="sheet-actions">
          {must && (
            <button className="btn primary" onClick={() => { onClose(); navigate(`/t/${t.id}`); }}>
              Recap and games <Icon name="arrow" size={18} />
            </button>
          )}
          <button className={`btn ghost ${done ? "watched" : ""}`} onClick={() => toggle(t.id)}>
            <Icon name="check" size={18} /> {done ? "Watched" : "Mark as watched"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
