import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { DD, RGB } from "./tokens";

/* DOOMSDAY COUNTDOWN seam transitions. A story picks one per shot (shot.transition) so seams are not all alike:
   smoke   — the next shot is uncovered by a band of green fog crossing the frame
   shutter — two steel blades close on the old shot and open on the new one
   flash   — hard cut inside a short green-white flash (for hits) */

type P = TransitionPresentationComponentProps<Record<string, unknown>>;
const io = Easing.inOut(Easing.cubic);

const Smoke: React.FC<P> = ({ children, presentationDirection, presentationProgress }) => {
  const p = io(presentationProgress);
  if (presentationDirection === "exiting") return <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * p})`, filter: p > 0.01 ? `brightness(${1 - 0.35 * p})` : undefined }}>{children}</AbsoluteFill>;
  const edge = -30 + p * 160; // % along a slanted axis
  const mask = `linear-gradient(105deg, #000 ${edge - 28}%, transparent ${edge}%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>{children}</AbsoluteFill>
      {p > 0.01 && p < 0.99 && <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${edge - 46}%, rgba(${RGB.green},0.5) ${edge - 20}%, rgba(${RGB.glow},0.3) ${edge - 8}%, transparent ${edge + 12}%)`, mixBlendMode: "screen", filter: "blur(18px)" }} />}
    </AbsoluteFill>
  );
};

const Blades: React.FC<{ k: number }> = ({ k }) => (
  <>
    {[0, 1].map((i) => (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, height: "50.5%", top: i === 0 ? `${-50.5 * (1 - k)}%` : undefined, bottom: i === 1 ? `${-50.5 * (1 - k)}%` : undefined, background: `linear-gradient(${i === 0 ? 180 : 0}deg, #020303 0%, #0A120E 88%, #16221C 100%)`, borderBottom: i === 0 ? `3px solid ${DD.steel}` : undefined, borderTop: i === 1 ? `3px solid ${DD.steel}` : undefined, boxShadow: `0 0 30px rgba(${RGB.glow},0.35)` }} />
    ))}
  </>
);
const Shutter: React.FC<P> = ({ children, presentationDirection, presentationProgress }) => {
  const p = presentationProgress;
  if (presentationDirection === "exiting")
    return (
      <AbsoluteFill>
        {children}
        <Blades k={Easing.in(Easing.cubic)(Math.min(1, p * 2))} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ opacity: p < 0.5 ? 0 : 1 }}>
      {children}
      <Blades k={1 - Easing.out(Easing.cubic)(Math.max(0, p * 2 - 1))} />
    </AbsoluteFill>
  );
};

const FlashCut: React.FC<P> = ({ children, presentationDirection, presentationProgress }) => {
  const p = presentationProgress;
  const f = Math.max(0, 1 - Math.abs(p - 0.5) * 3.2);
  if (presentationDirection === "exiting") return <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * p})` }}>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ opacity: p < 0.5 ? 0 : 1 }}>
      <AbsoluteFill style={{ transform: `scale(${1.08 - 0.08 * Easing.out(Easing.cubic)(Math.max(0, p * 2 - 1))})` }}>{children}</AbsoluteFill>
      {f > 0 && <AbsoluteFill style={{ background: `radial-gradient(80% 60% at 50% 45%, #fff, rgba(${RGB.glow},0.85) 50%, rgba(${RGB.green},0.5) 100%)`, opacity: f * 0.85 }} />}
    </AbsoluteFill>
  );
};

/* The flash must also cover the outgoing shot before the cut: draw it on the exiting side too. */
const FlashCutBoth: React.FC<P> = (props) => {
  const p = props.presentationProgress;
  const f = Math.max(0, 1 - Math.abs(p - 0.5) * 3.2);
  if (props.presentationDirection === "exiting")
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * p})` }}>{props.children}</AbsoluteFill>
        {f > 0 && p < 0.5 && <AbsoluteFill style={{ background: `radial-gradient(80% 60% at 50% 45%, #fff, rgba(${RGB.glow},0.85) 50%, rgba(${RGB.green},0.5) 100%)`, opacity: f * 0.85 }} />}
      </AbsoluteFill>
    );
  return <FlashCut {...props} />;
};

const mk = (component: React.FC<P>) => (): TransitionPresentation<Record<string, unknown>> => ({ component, props: {} });
export const smoke = mk(Smoke);
export const shutter = mk(Shutter);
export const flashCut = mk(FlashCutBoth);
