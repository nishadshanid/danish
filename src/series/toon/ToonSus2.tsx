import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { CUT2 as C, Sus2Scene, SUS2_SEC } from "./scenes/sus2";

/* "Doom looks sus", v2: detailed cast, music and effects only. The voices are dubbed later by the user. */
export { SUS2_SEC };

// [time, sfx in public/audio/sfx/chibi, volume]
const SFX: [number, string, number][] = [
  [0.15, "magic", 0.7], [1.0, "stick", 0.5], [3.3, "bloop", 0.3], [4.0, "knock", 0.4], [4.3, "knock", 0.35],
  [C.s2, "swishsoft", 0.5], [5.4, "whooshtight", 0.3], [5.6, "bloop", 0.3], [6.5, "slidedown", 0.14],
  [C.s3, "swishsoft", 0.45], [C.s3b, "slideup", 0.2], [10.5, "plop", 0.35],
  [C.s4, "swishsoft", 0.45], [12.3, "zipup", 0.3], [12.95, "tick", 0.5], [13.25, "tick", 0.5], [13.55, "ding", 0.4], [15.3, "zipdown", 0.25],
  [C.s5, "marimba", 0.55], [17.5, "squeak", 0.5], [17.55, "dust", 0.35],
  [C.s5b, "swishsoft", 0.45],
  [C.s6, "swishsoft", 0.45], [23.3, "slidedown", 0.14], [24.2, "snatch", 0.45], [25.1, "swishsoft", 0.3], [26.15, "birdie", 0.55], [26.7, "birdie", 0.45],
  [C.s7 + 0.1, "crickets", 0.9], [30.0, "tick", 0.4], [30.25, "tick", 0.4], [30.9, "boing", 0.35],
  [C.s8, "swishsoft", 0.45], [33.25, "slidedown", 0.16], [34.3, "whip", 0.55], [34.5, "sparkle", 0.4], [36.2, "pop", 0.35],
  [C.s9, "swishsoft", 0.45], [41.2, "squeak", 0.45], [41.5, "sparkle", 0.45], [42.7, "stick", 0.5], [44.0, "zipup", 0.2],
];

export const ToonSus2: React.FC = () => {
  const { fps } = useVideoConfig();
  // music drops out for the cricket beat and fades at the end
  const vol = (f: number) => {
    const t = f / fps;
    return 0.5 * interpolate(t, [0, 0.4, C.s7 - 0.2, C.s7 + 0.1, 28.4, 28.8, SUS2_SEC - 1.3, SUS2_SEC - 0.2], [0, 1, 1, 0.1, 0.1, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  return (
    <AbsoluteFill>
      <Sus2Scene />
      <Audio src={staticFile("audio/bgm-chess-names-src-Sneaky_Adventure.wav")} volume={vol} />
      {SFX.map(([at, name, v], i) => (
        <Sequence key={i} from={Math.round(at * fps)} layout="none">
          <Audio src={staticFile(`audio/sfx/chibi/${name}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
