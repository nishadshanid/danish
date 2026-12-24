import { useMemo, useState } from "react";
import { PosterCard } from "../components/Poster";
import { TitleSheet } from "../components/Sheet";
import { FollowBand } from "../components/ui";
import { mustIndex, runtime, TITLES, type Title } from "../data";
import { useStore, useWatched } from "../store";

type Route = "must" | "recommended" | "all";
const ROUTES: { id: Route; label: string; pick: (t: Title) => boolean }[] = [
  { id: "must", label: "Must watch", pick: (t) => t.level === "essential" },
  { id: "recommended", label: "Recommended", pick: (t) => t.level !== "optional" },
  { id: "all", label: "Everything", pick: () => true },
];
const ERAS: [number, number][] = [[2000, 2007], [2008, 2012], [2013, 2016], [2017, 2019], [2020, 2022], [2023, 2026]];

export function Watch() {
  const [route, setRoute] = useStore<Route>("route", "must");
  const [order, setOrder] = useStore<"release" | "story">("order", "release");
  const [open, setOpen] = useState<Title | null>(null);
  const { has } = useWatched();

  const list = useMemo(() => {
    const picked = TITLES.filter(ROUTES.find((r) => r.id === route)!.pick);
    if (route === "must" && order === "release") return [...picked].sort((a, b) => mustIndex(a.id) - mustIndex(b.id)); // Marvel's own order
    return [...picked].sort((a, b) => (order === "story" ? a.story - b.story : a.year - b.year || a.story - b.story));
  }, [route, order]);
  const seen = list.filter((t) => has(t.id)).length;
  const left = list.filter((t) => !has(t.id)).reduce((a, t) => a + t.minutes, 0);
  const groups: { label: string | null; items: Title[] }[] =
    order === "release" && route !== "must"
      ? ERAS.map(([a, b]) => ({ label: `${a} – ${b}`, items: list.filter((t) => t.year >= a && t.year <= b) })).filter((g) => g.items.length)
      : [{ label: null, items: list }];

  return (
    <>
      <section className="page-title">
        <p className="eyebrow">The watch list</p>
        <h1>pick your route</h1>
        <p>Tap a poster for details. Tap the tick when you've watched it.</p>
      </section>

      <section style={{ marginTop: 22 }}>
        <div className="seg" role="tablist" aria-label="Route">
          {ROUTES.map((r) => {
            const items = TITLES.filter(r.pick);
            return (
              <button key={r.id} role="tab" aria-selected={route === r.id} className={route === r.id ? "on" : ""} onClick={() => setRoute(r.id)}>
                {r.label}
                <small>{items.length} titles · {Math.round(items.reduce((a, t) => a + t.minutes, 0) / 60)} h</small>
              </button>
            );
          })}
        </div>
        <div className="controls">
          <div className="seg slim" role="tablist" aria-label="Order">
            <button role="tab" aria-selected={order === "release"} className={order === "release" ? "on" : ""} onClick={() => setOrder("release")}>{route === "must" ? "Marvel's order" : "Release order"}</button>
            <button role="tab" aria-selected={order === "story"} className={order === "story" ? "on" : ""} onClick={() => setOrder("story")}>Story order</button>
          </div>
        </div>

        <div className="sticky-progress">
          <div className="bar"><i style={{ width: `${(seen / list.length) * 100}%` }} /></div>
          <div className="next-foot">
            <span><b>{seen}</b> of {list.length} watched</span>
            <span>{left ? `${runtime(left)} to go` : "Done. See you on the 17th."}</span>
          </div>
        </div>

        {groups.map((g) => (
          <div key={g.label ?? "all"}>
            {g.label ? <p className="era">{g.label}</p> : <div style={{ height: 18 }} />}
            <div className="grid">
              {g.items.map((t, i) => (
                <PosterCard key={t.id} t={t} rank={route === "must" ? (order === "release" ? mustIndex(t.id) + 1 : i + 1) : undefined} onOpen={setOpen} eager={i < 6} />
              ))}
            </div>
          </div>
        ))}

        <div className="final art" style={{ backgroundImage: "url(/art/doom-arms.webp)" }}>
          <p className="eyebrow">Then, 17 December</p>
          <h2>avengers: doomsday</h2>
        </div>
      </section>

      <section>
        <FollowBand line="Short on time? Danish recaps every must-watch film in minutes." />
      </section>
      {open && <TitleSheet t={open} onClose={() => setOpen(null)} />}
    </>
  );
}
