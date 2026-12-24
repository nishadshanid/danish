import { useMemo } from "react";
import { poster, shuffle, TITLES } from "../data";
import { Order } from "./Order";
import type { GameProps } from "./Stage";

/** Six titles from six different years: put them in release order. */
export function Timeline({ onDone }: GameProps) {
  const items = useMemo(() => {
    const years = new Set<number>();
    const picked = shuffle(TITLES).filter((t) => !years.has(t.year) && !!years.add(t.year)).slice(0, 6);
    return picked.sort((a, b) => a.year - b.year).map((t) => ({ img: poster(t.id).slice(1), label: t.title, note: String(t.year) }));
  }, []);
  return <Order items={items} tall intro="Tap the posters from the oldest release to the newest." onDone={(r) => onDone({ ...r, points: r.points * 2 })} />;
}
