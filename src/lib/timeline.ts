import type { Episode } from "../data/schema";

export type SceneKind = "hook" | "fact" | "closing";

export interface SceneSlot {
  kind: SceneKind;
  /** Fact index for kind === "fact" */
  index: number;
  from: number;
  duration: number;
}

/** Single source of truth for when each scene starts and ends (in frames). */
export function buildTimeline(ep: Episode, fps: number): SceneSlot[] {
  const slots: SceneSlot[] = [];
  let cursor = 0;
  const push = (kind: SceneKind, index: number, sec: number) => {
    const duration = Math.round(sec * fps);
    slots.push({ kind, index, from: cursor, duration });
    cursor += duration;
  };
  push("hook", 0, ep.hook.durationSec);
  ep.facts.forEach((f, i) => push("fact", i, f.durationSec));
  push("closing", 0, ep.closing.durationSec);
  return slots;
}

export const totalFrames = (slots: SceneSlot[]) => slots.reduce((acc, s) => Math.max(acc, s.from + s.duration), 0);

/**
 * Beat times (seconds from fact start). Shared by the fact frame, the visuals,
 * the map camera and the sound effects so everything lands together.
 */
export const FACT_BEATS = {
  /** the shared fact-transition wipe occupies 0 → transition */
  transition: 0.8,
  chip: 0.45,
  headline: 0.6,
  /** the fact's visual starts building */
  visual: 1.3,
  /** the visual's key moment (word reveal, counter lands, route arrives…) */
  payoff: 3.8,
  body: 4.6,
  /** seconds before the end when the exit starts */
  exitLead: 0.55,
} as const;
