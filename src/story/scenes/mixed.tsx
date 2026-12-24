import React from "react";
import { AbsoluteFill, Easing, getStaticFiles, OffthreadVideo, staticFile } from "remotion";
import { LightLeak } from "../../overlay/Overlays";
import { lerpCam, NeonMap } from "../../world/NeonMap";
import { Scroll } from "../../world/Props";
import { Grade, Particles, ramp, useT } from "../../world25/Stage";
import { KAPPA25_SCENES } from "./kappa25";
import type { SceneProps } from "./index";

/* Hybrid film: Blender-rendered hero shots played inside the story engine, with 2.5D fallbacks. */

const has = (file: string) => getStaticFiles().some((f) => f.name === `blender/${file}`);

/** Plays a Blender shot from public/blender/<clip>. Falls back to a 2.5D scene if it isn't rendered yet. */
const BlenderClip: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const clip = String(props.clip ?? "");
  const fallback = props.fallback as keyof typeof KAPPA25_SCENES | undefined;
  if (!clip || !has(clip)) {
    const F = fallback ? KAPPA25_SCENES[fallback] : null;
    return F ? <F dur={dur} props={props} /> : <AbsoluteFill style={{ background: "#120c08" }} />;
  }
  const scroll = props.scroll ? ramp(t, dur * 0.55, dur * 0.55 + 1.2, Easing.out(Easing.cubic)) : 0;
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(`blender/${clip}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {props.particles !== false && <Particles count={22} color="255,215,150" size={[2, 4]} glow seed={`bp-${clip}`} area={[700, 1700]} />}
      {scroll > 0 && (
        <AbsoluteFill style={{ background: `rgba(10,8,4,${0.45 * scroll})`, backdropFilter: `blur(${6 * scroll}px)` }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Scroll x={540} y={960} w={640} p={scroll} title="അറിയിപ്പ്" />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Shot 3: Blender galleon at sunset, dissolving into the 2D neon route map. */
const VoyageMix: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const clip = String(props.clip ?? "ship.mp4");
  const split = dur * 0.5;
  const mix = ramp(t, split - 0.35, split + 0.35);
  const route = ramp(t, split + 0.2, dur - 0.4, Easing.inOut(Easing.quad));
  if (!has(clip)) {
    const F = KAPPA25_SCENES.p25Voyage;
    return <F dur={dur} props={props} />;
  }
  return (
    <AbsoluteFill>
      {mix < 1 && (
        <AbsoluteFill style={{ opacity: 1 - mix }}>
          <OffthreadVideo src={staticFile(`blender/${clip}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <Particles count={30} color="255,255,255" size={[2, 5]} seed="spray3d" rise speed={0.6} area={[1150, 1750]} />
          <LightLeak color="255,150,90" strength={1.1} />
        </AbsoluteFill>
      )}
      {mix > 0 && (
        <AbsoluteFill style={{ opacity: mix }}>
          <NeonMap
            cam={lerpCam({ lon: -10, lat: -5, z: 1.05 }, { lon: 30, lat: -8, z: 0.95 }, route)}
            route={{ journey: { from: "brazil", to: "kochi", route: "brazil-cape" }, progress: route, icon: "ship" }}
            pins={[
              { place: "brazil", labelMl: "ബ്രസീൽ", labelEn: "Brazil", color: "#7CF29B", show: 1 },
              { place: "kochi", labelMl: "കേരളം", labelEn: "Kerala", show: ramp(t, dur - 1, dur - 0.6) },
            ]}
          />
          <Particles count={50} color="140,220,255" size={[1, 3]} glow seed="st-mix" speed={2} />
          <Grade warm={0} vignette={0.9} tint="80,160,255" />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const MIXED_SCENES = {
  blenderClip: BlenderClip,
  voyageMix: VoyageMix,
} as const;
