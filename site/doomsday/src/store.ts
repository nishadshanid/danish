import { useSyncExternalStore } from "react";

/* Everything a visitor does is kept on their own device (localStorage, prefix "bd."). */
const PREFIX = "bd.";
const listeners = new Set<() => void>();
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw != null) value = JSON.parse(raw) as T;
  } catch {
    /* private mode or blocked storage: keep the fallback */
  }
  cache.set(key, value);
  return value;
}

export function setStore<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* still works for this visit */
  }
  listeners.forEach((l) => l());
}

export function getStore<T>(key: string, fallback: T): T {
  return read(key, fallback);
}

export function useStore<T>(key: string, fallback: T): [T, (v: T) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => read(key, fallback),
  );
  return [value, (v: T) => setStore(key, v)];
}

export function useWatched() {
  const [list, set] = useStore<string[]>("watched", []);
  const has = (id: string) => list.includes(id);
  const toggle = (id: string) => set(has(id) ? list.filter((x) => x !== id) : [...list, id]);
  return { list, has, toggle };
}

/** Best score per game key, e.g. "quiz:x-men" → 4. */
export function useBest(key: string): [number | null, (score: number) => void] {
  const [scores, set] = useStore<Record<string, number>>("best", {});
  const save = (score: number) => {
    const now = getStore<Record<string, number>>("best", {});
    if (now[key] == null || score > now[key]) set({ ...now, [key]: score });
  };
  return [scores[key] ?? null, save];
}
