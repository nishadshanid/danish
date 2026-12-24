import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT } from "../../world25/Stage";
import { INK } from "./Puppet";
import { AssembleScene, ASSEMBLE_SEC, BaseScene, BASE_SEC, TitleScene, TITLE_SEC } from "./scenes/opening";
import { StuttgartScene, STUTTGART_SEC } from "./scenes/stuttgart";
import { CoulsonScene, COULSON_SEC, ForestScene, FOREST_SEC, HeliScene, HELI_SEC } from "./scenes/fights";
import { NukeScene, NUKE_SEC, NycScene, NYC_SEC, PunyScene, PUNY_SEC, SPACE_IN, SPACE_OUT } from "./scenes/battle";
import { AsgardScene, ASGARD_SEC, EndCard, END_SEC, ShawarmaScene, SHAWARMA_SEC } from "./scenes/ending";
import { S, Sfx } from "./scenes/common";

/* The Avengers (2012) — wordless chibi recap. 13 beats back to back; a comic wipe hides every cut.
   Music: Instagram = Avengers theme (from 8 s); YouTube = Scott Buckley "Uprising" (CC BY 4.0) from 73.5 s so its
   drop lands on the hero circle. Music dips for Coulson, cuts out in space, and drops under the shawarma gag. */

export type ChibiProps = { platform: "instagram" | "youtube" };
type Shot = { id: string; dur: number; C: React.FC<any>; wipe?: boolean };

export const SHOTS: Shot[] = [
  { id: "base", dur: BASE_SEC, C: BaseScene },
  { id: "title", dur: TITLE_SEC, C: TitleScene, wipe: false },
  { id: "assemble", dur: ASSEMBLE_SEC, C: AssembleScene },
  { id: "stuttgart", dur: STUTTGART_SEC, C: StuttgartScene },
  { id: "forest", dur: FOREST_SEC, C: ForestScene },
  { id: "heli", dur: HELI_SEC, C: HeliScene },
  { id: "coulson", dur: COULSON_SEC, C: CoulsonScene, wipe: false },
  { id: "nyc", dur: NYC_SEC, C: NycScene },
  { id: "puny", dur: PUNY_SEC, C: PunyScene },
  { id: "nuke", dur: NUKE_SEC, C: NukeScene },
  { id: "shawarma", dur: SHAWARMA_SEC, C: ShawarmaScene },
  { id: "asgard", dur: ASGARD_SEC, C: AsgardScene },
  { id: "end", dur: END_SEC, C: EndCard },
];
export const starts = (() => {
  let t = 0;
  return SHOTS.map((s) => {
    const a = t;
    t += s.dur;
    return a;
  });
})();
export const CHIBI_SEC = SHOTS.reduce((a, s) => a + s.dur, 0);
const at = (id: string) => starts[SHOTS.findIndex((s) => s.id === id)];

const WIPE_COLORS = ["#F7C21B", "#E5333B", "#2E57A8", "#5EA545", "#7B5BD6", "#FF8A3D"];
/** diagonal comic wipe centred on a cut at time `c` */
export const Wipe: React.FC<{ t: number; c: number; i: number }> = ({ t, c, i }) => {
  const len = 0.42;
  const p = (t - (c - len / 2)) / len;
  if (p < 0 || p > 1) return null;
  const x = interpolate(p, [0, 1], [-2300, 1500]);
  const col = WIPE_COLORS[i % WIPE_COLORS.length];
  return (
    <AbsoluteFill style={{ zIndex: 90, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -400, width: 1500, height: 2800, background: col, transform: "skewX(-18deg)", borderLeft: `14px solid ${INK}`, borderRight: `14px solid ${INK}` }} />
      <div style={{ position: "absolute", left: x + 220, top: -400, width: 90, height: 2800, background: "#fff", opacity: 0.35, transform: "skewX(-18deg)" }} />
    </AbsoluteFill>
  );
};

/** dip-to-black for the quiet Coulson cut */
export const Dip: React.FC<{ t: number; c: number }> = ({ t, c }) => {
  const d = Math.abs(t - c);
  if (d > 0.3) return null;
  return <AbsoluteFill style={{ background: "#000", opacity: 1 - d / 0.3, zIndex: 90 }} />;
};

export const ChibiRecap: React.FC<ChibiProps> = ({ platform = "youtube" }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const cou = at("coulson"), nuke = at("nuke"), shaw = at("shawarma"), end = at("end");
  const base = 0.3;
  const musicVol = (f: number) => {
    const s = f / fps;
    const k = interpolate(
      s,
      [cou - 0.3, cou + 0.2, cou + 4.0, cou + 4.3, nuke + SPACE_IN - 0.1, nuke + SPACE_IN + 0.05, nuke + SPACE_OUT - 0.05, nuke + SPACE_OUT + 0.1, shaw - 0.1, shaw + 0.3, shaw + 4.6, shaw + 5.0, end, CHIBI_SEC],
      [base, 0.07, 0.07, base * 1.25, base, 0, 0, base * 1.2, base, 0.1, 0.1, base, base * 0.85, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return k;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={s.id} from={Math.round(starts[i] * fps)} durationInFrames={Math.round(s.dur * fps)}>
          {s.id === "end" ? <EndCard platform={platform} /> : <s.C />}
        </Sequence>
      ))}
      {SHOTS.map((s, i) =>
        i > 0 && s.wipe !== false ? (
          <React.Fragment key={s.id}>
            <Wipe t={t} c={starts[i]} i={i} />
            <Sfx at={starts[i] - 0.2} src={S(["whip", "swish", "stick"][i % 3])} vol={0.22} />
          </React.Fragment>
        ) : null,
      )}
      <Dip t={t} c={cou} />
      <Audio src={staticFile(platform === "instagram" ? "audio/chibi/bgm-ig.wav" : "audio/chibi/bgm-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
