import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { CUT, LINES, SusScene, SUS_SEC } from "./scenes/sus";

/* Sample scene for the alternate-ending cartoon series: "Doom looks sus". Bubbles only, no voice yet. */
export { SUS_SEC };

// [time, sfx in public/audio/sfx/chibi, volume]
const SFX: [number, string, number][] = [
  [0.15, "magic", 0.7], [1.0, "stick", 0.5],
  [CUT.s2, "swishsoft", 0.5], [LINES.sam1[0], "popin", 0.5],
  [CUT.s2b, "slideup", 0.22], [9.4, "bloop", 0.4],
  [CUT.s3, "swishsoft", 0.5], [LINES.reed[0], "popin", 0.5], [13.3, "ding", 0.4],
  [CUT.s4, "swishsoft", 0.5], [15.5, "marimba", 0.6], [16.85, "squeak", 0.5], [LINES.siya1[0], "popin", 0.5],
  [CUT.s5, "swishsoft", 0.5], [LINES.siya2[0], "popin", 0.5], [22.6, "slidedown", 0.16], [23.8, "snatch", 0.45], [25.4, "birdie", 0.55], [25.95, "birdie", 0.45],
  [27.1, "crickets", 0.9], [LINES.sam2[0], "popin", 0.5], [29.6, "plop", 0.7], [29.9, "boing", 0.35],
  [CUT.s7, "swishsoft", 0.5], [LINES.siya3[0], "popin", 0.5], [33.55, "whip", 0.6], [33.75, "sparkle", 0.4], [LINES.siya4[0], "popin", 0.5],
  [CUT.s8, "swishsoft", 0.5], [40.5, "sparkle", 0.45], [42.7, "zipup", 0.2],
];

export const ToonSus: React.FC = () => {
  const { fps } = useVideoConfig();
  // music drops out for the cricket beat and fades at the end
  const vol = (f: number) => {
    const t = f / fps;
    return 0.5 * interpolate(t, [0, 0.4, 26.8, 27.1, 28.2, 28.6, SUS_SEC - 1.3, SUS_SEC - 0.2], [0, 1, 1, 0.1, 0.1, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  return (
    <AbsoluteFill>
      <SusScene />
      <Audio src={staticFile("audio/bgm-chess-names-src-Sneaky_Adventure.wav")} volume={vol} />
      {SFX.map(([at, name, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)} layout="none">
          <Audio src={staticFile(`audio/sfx/chibi/${name}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
