import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import "../../fonts";
import { StuttgartScene, STUTTGART_SEC } from "./scenes/stuttgart";

/* Look test for the chibi recap: Stuttgart beat with music + SFX. */
export const CHIBI_TEST_SEC = STUTTGART_SEC;
export const ChibiTest: React.FC = () => (
  <AbsoluteFill>
    <StuttgartScene />
    <Audio src={staticFile("audio/chibi/test-bgm.wav")} volume={0.32} />
  </AbsoluteFill>
);
