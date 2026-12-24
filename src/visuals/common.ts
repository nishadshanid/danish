import { Easing, useCurrentFrame, useVideoConfig } from "remotion";

/** Seconds since the start of the enclosing Sequence. */
export function useSec() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return { t: frame / fps, dur: durationInFrames / fps, frame, fps };
}

const easeOut = Easing.out(Easing.cubic);
const easeInOut = Easing.inOut(Easing.cubic);

/** 0→1 progress of a beat starting at `start` lasting `len` seconds. */
export const prog = (t: number, start: number, len: number, kind: "out" | "inOut" | "linear" = "out") => {
  const x = Math.max(0, Math.min(1, (t - start) / len));
  return kind === "linear" ? x : kind === "out" ? easeOut(x) : easeInOut(x);
};

export const isLatin = (s: string) => /^[\p{Script=Latin}\p{Script=Greek}\p{N}\p{P}\p{S}\s]+$/u.test(s);

/** Visual band (everything between the headline and the body text). */
export const BAND = { top: 560, bottom: 1250, mid: 905 } as const;

/** Number of user-perceived characters (Malayalam conjuncts count once where ICU supports it). */
export const graphemes = (s: string) => {
  try {
    return [...new Intl.Segmenter("ml", { granularity: "grapheme" }).segment(s)].length;
  } catch {
    return s.length;
  }
};

/** Largest font size (≤ max) at which `s` fits in `width` px. Rough per-script advance widths. */
export const fitFont = (s: string, width: number, max: number) => {
  const em = isLatin(s) ? s.length * 0.52 : graphemes(s) * 0.78;
  return Math.max(28, Math.min(max, Math.floor(width / Math.max(1, em))));
};
