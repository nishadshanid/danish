import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, Easing } from "remotion";

/* Seam transitions for the black-and-gold ("noir") look of Movies & Series Suggestions, after the Doomsday set:
   mswipe  — the next shot is uncovered by a slanted band of warm light
   msflash — hard cut inside a short gold-white flash (chapter starts) */
type P = TransitionPresentationComponentProps<Record<string, unknown>>;
const io = Easing.inOut(Easing.cubic);

const Wipe: React.FC<P> = ({ children, presentationDirection, presentationProgress }) => {
  const p = io(presentationProgress);
  if (presentationDirection === "exiting") return <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * p})`, filter: p > 0.01 ? `brightness(${1 - 0.4 * p})` : undefined }}>{children}</AbsoluteFill>;
  const edge = -30 + p * 160;
  const mask = `linear-gradient(105deg, #000 ${edge - 28}%, transparent ${edge}%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>{children}</AbsoluteFill>
      {p > 0.01 && p < 0.99 && <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${edge - 40}%, rgba(242,184,75,0.45) ${edge - 16}%, rgba(255,240,200,0.5) ${edge - 6}%, transparent ${edge + 10}%)`, mixBlendMode: "screen", filter: "blur(14px)" }} />}
    </AbsoluteFill>
  );
};

const Flash: React.FC<P> = ({ children, presentationDirection, presentationProgress }) => {
  const p = presentationProgress;
  const f = Math.max(0, 1 - Math.abs(p - 0.5) * 3.2);
  const glow = f > 0 ? <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 45%, #fff, rgba(255,214,130,0.85) 50%, rgba(242,184,75,0.4) 100%)", opacity: f * 0.8 }} /> : null;
  if (presentationDirection === "exiting")
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * p})` }}>{children}</AbsoluteFill>
        {p < 0.5 && glow}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ opacity: p < 0.5 ? 0 : 1 }}>
      <AbsoluteFill style={{ transform: `scale(${1.08 - 0.08 * Easing.out(Easing.cubic)(Math.max(0, p * 2 - 1))})` }}>{children}</AbsoluteFill>
      {glow}
    </AbsoluteFill>
  );
};

const mk = (component: React.FC<P>) => (): TransitionPresentation<Record<string, unknown>> => ({ component, props: {} });
export const msWipe = mk(Wipe);
export const msFlash = mk(Flash);
