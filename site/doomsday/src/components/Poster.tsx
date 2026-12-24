import { poster, runtime, type Title } from "../data";
import { useWatched } from "../store";
import { Icon } from "./Icon";

/** A poster tile with its title and details underneath. `rank` shows the list number; the tick marks it watched. */
export function PosterCard({ t, rank, onOpen, eager, tick = true }: { t: Title; rank?: number; onOpen: (t: Title) => void; eager?: boolean; tick?: boolean }) {
  const { has, toggle } = useWatched();
  const done = has(t.id);
  return (
    <div className={`poster ${done ? "done" : ""}`}>
      <button className="poster-open" onClick={() => onOpen(t)} aria-label={`${t.title} (${t.year})`}>
        <span className="poster-art">
          <img src={poster(t.id)} alt="" loading={eager ? "eager" : "lazy"} width="400" height="600" />
        </span>
        <span className="poster-cap">
          {rank != null && <span className="poster-rank">{String(rank).padStart(2, "0")}</span>}
          <span className="poster-title">{t.title}</span>
          <span className="poster-meta">
            {t.year} · {t.type === "series" ? "Series · " : ""}{runtime(t.minutes)}
            {t.level === "essential" && rank == null && <b> · Must</b>}
          </span>
        </span>
      </button>
      {tick && (
        <button className="poster-tick" onClick={() => toggle(t.id)} aria-pressed={done} aria-label={done ? `Mark ${t.title} as not watched` : `Mark ${t.title} as watched`}>
          <Icon name="check" size={16} />
        </button>
      )}
    </div>
  );
}
