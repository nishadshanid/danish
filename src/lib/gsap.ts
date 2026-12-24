import { gsap } from "gsap";
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Deterministic GSAP for Remotion.
 *
 * GSAP normally runs on requestAnimationFrame, which Remotion's frame-by-frame
 * renderer can't capture. Here we build a *paused* timeline that tweens plain
 * numeric values and seek it to `frame / fps` on every render. The result is
 * a snapshot of numbers to apply as styles. Scrubbing in any direction in
 * Studio, and parallel rendering, always produce the same frame.
 */
export type Values = Record<string, number>;

export interface TL<V extends Values> {
  /** Tween `key` from→to starting at `at` seconds for `dur` seconds. */
  tween: (key: keyof V & string, from: number, to: number, at: number, dur: number, ease?: string) => TL<V>;
  /** Tween several keys at once with the same timing. */
  tweens: (from: Partial<V>, to: Partial<V>, at: number, dur: number, ease?: string) => TL<V>;
}

export function useGsap<V extends Values>(initial: V, build: (tl: TL<V>) => void, deps: unknown[] = []): V {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { timeline, state } = useMemo(() => {
    const state = { ...initial };
    const timeline = gsap.timeline({ paused: true });
    const api: TL<V> = {
      tween(key, from, to, at, dur, ease = "power3.out") {
        timeline.fromTo(
          state,
          { [key]: from },
          { [key]: to, duration: dur, ease, immediateRender: false },
          at,
        );
        return api;
      },
      tweens(from, to, at, dur, ease = "power3.out") {
        timeline.fromTo(state, { ...from }, { ...to, duration: dur, ease, immediateRender: false }, at);
        return api;
      },
    };
    build(api);
    return { timeline, state };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  timeline.seek(frame / fps, true);
  return { ...state };
}

/** Helper: style for a blur/opacity/translate reveal driven by a 0→1 value. */
export function revealStyle(p: number, opts: { y?: number; blur?: number; scale?: number } = {}) {
  const { y = 28, blur = 14, scale = 0 } = opts;
  return {
    opacity: p,
    filter: p >= 0.999 ? undefined : `blur(${(1 - p) * blur}px)`,
    transform: `translateY(${(1 - p) * y}px) scale(${1 + (1 - p) * scale})`,
  } as const;
}
