import React, { createContext, useContext } from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { has } from "../../story/scenes/ronaldo";

/* Time warp for narrated cuts. A chibi scene is written against its own clock ("scene seconds"). The narrated
   version pins scene moments to spoken words with anchors [realSec, sceneSec] (both from the shot start) and
   plays the scene at a varying speed between them. With no WarpCtx everything is identity, so the wordless cuts
   are untouched. */
export type Anchors = [number, number][];
export type Warp = { a: Anchors; sfxGain?: number };
export const WarpCtx = createContext<Warp | null>(null);

const pw = (a: Anchors, x: number, from: 0 | 1, to: 0 | 1) => {
  if (x <= a[0][from]) return a[0][to] + (x - a[0][from]);
  for (let i = 1; i < a.length; i++) {
    if (x <= a[i][from]) {
      const p = (x - a[i - 1][from]) / Math.max(1e-6, a[i][from] - a[i - 1][from]);
      return a[i - 1][to] + p * (a[i][to] - a[i - 1][to]);
    }
  }
  const l = a[a.length - 1];
  return l[to] + (x - l[from]);
};
export const toScene = (a: Anchors, real: number) => pw(a, real, 0, 1);
export const toReal = (a: Anchors, scene: number) => pw(a, scene, 1, 0);

/** real seconds since the enclosing Sequence started */
export const useLiveT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
/** scene seconds (warped when a WarpCtx is present) */
export const useT = () => {
  const live = useLiveT();
  const w = useContext(WarpCtx);
  return w ? toScene(w.a, live) : live;
};

/** a sound at scene time `at`; follows the warp so it stays on its picture */
export const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 0.35 }) => {
  const { fps } = useVideoConfig();
  const w = useContext(WarpCtx);
  if (!has(src) || at < 0) return null;
  const real = w ? toReal(w.a, at) : at;
  return (
    <Sequence from={Math.round(real * fps)} layout="none">
      <Audio src={staticFile(src)} volume={vol * (w?.sfxGain ?? 1)} />
    </Sequence>
  );
};
