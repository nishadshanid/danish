import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { ToonActor } from "./ToonActor";
import { SUS_CAST, shieldHeld } from "./castSus";
import type { TEyes, TMouth } from "./ToonPuppet";
import type { PoseLike } from "../chibi/rig";

/* Cast sheet for the toon look check. */
const ROWS: [keyof typeof SUS_CAST, string, PoseLike, TEyes, TMouth][][] = [
  [["REED", "REED", "stand", "normal", "smile"], ["SUE", "SUE", "hips", "normal", "smile"], ["JOHNNY", "JOHNNY", "wave", "happy", "grin"], ["BEN", "BEN", "stand", "bored", "flat"]],
  [["DOOM", "DOOM", "stand", "normal", "flat"], ["SIYA", "SIYA", "hips", "normal", "smirk"], ["SAM", "SAM", "stand", "squint", "flat"], ["THOR", "THOR", "hips", "normal", "smile"]],
  [["YELENA", "YELENA", "cross", "bored", "flat"], ["BUCKY", "BUCKY", "stand", "normal", "flat"], ["RED_GUARDIAN", "RED GUARDIAN", "cheer", "happy", "grin"], ["WALKER", "WALKER", "cross", "angry", "frown"]],
];

export const ToonSusLineup: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      {ROWS.map((row, r) =>
        row.map(([id, name, pose, eyes, mouth], i) => {
          const x = 150 + i * 260, y = 620 + r * 610;
          return (
            <React.Fragment key={id}>
              <ToonActor look={SUS_CAST[id]} x={x} y={y} s={0.76} pose={pose} eyes={eyes} mouth={mouth} t={t + i + r} uid={id} hold={id === "SAM" ? { l: shieldHeld } : undefined} handR={id === "JOHNNY" ? "open" : "relax"} />
              <div style={{ position: "absolute", left: x - 130, top: y + 16, width: 260, textAlign: "center", fontFamily: "Bebas Neue", fontSize: 34, letterSpacing: 2, color: "#1B1824" }}>{name}</div>
            </React.Fragment>
          );
        }),
      )}
    </AbsoluteFill>
  );
};
