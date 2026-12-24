import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT } from "../../world25/Stage";
import { Dip, Wipe } from "./ChibiRecap";
import { HookScene, IW_HOOK_SEC, IW_NY_SEC, IW_SANCTUM_SEC, IW_SHIP_SEC, IW_TITLE_SEC, NyScene, SanctumScene, ShipScene, TitleIW } from "./scenes/iw1";
import { GuardiansScene, IW_GUARD_SEC, IW_STRANGE_SEC, IW_TITAN_SEC, IW_VORMIR_SEC, StrangeScene, TitanScene, VormirScene } from "./scenes/iw2";
import { DustScene, EndCardIW, FarmScene, IW_DUST_SEC, IW_END_SEC, IW_FARM_SEC, IW_SNAP_AT, IW_SNAP_SEC, IW_THOR_SEC, IW_VISION_SEC, IW_WAKANDA_SEC, SnapScene, ThorArrivesScene, VisionScene, WakandaScene } from "./scenes/iw3";
import { S, Sfx } from "./scenes/common";

/* Avengers: Infinity War (2018) — wordless chibi recap.
   Instagram music: Avengers theme (from 8 s) until the snap, 1.3 s of silence, then Silvestri "Portals" (from 25 s, +7 dB).
   YouTube music: to be chosen (copyright-free). */

export type ChibiIWProps = { platform: "instagram" | "youtube" };
type Shot = { id: string; dur: number; C: React.FC<any>; wipe?: boolean };
export const IW_SHOTS: Shot[] = [
  { id: "hook", dur: IW_HOOK_SEC, C: HookScene },
  { id: "title", dur: IW_TITLE_SEC, C: TitleIW, wipe: false },
  { id: "ship", dur: IW_SHIP_SEC, C: ShipScene },
  { id: "sanctum", dur: IW_SANCTUM_SEC, C: SanctumScene },
  { id: "ny", dur: IW_NY_SEC, C: NyScene },
  { id: "guardians", dur: IW_GUARD_SEC, C: GuardiansScene },
  { id: "vormir", dur: IW_VORMIR_SEC, C: VormirScene, wipe: false },
  { id: "titan", dur: IW_TITAN_SEC, C: TitanScene },
  { id: "strange", dur: IW_STRANGE_SEC, C: StrangeScene },
  { id: "wakanda", dur: IW_WAKANDA_SEC, C: WakandaScene },
  { id: "thor", dur: IW_THOR_SEC, C: ThorArrivesScene, wipe: false },
  { id: "vision", dur: IW_VISION_SEC, C: VisionScene },
  { id: "snap", dur: IW_SNAP_SEC, C: SnapScene },
  { id: "dust", dur: IW_DUST_SEC, C: DustScene, wipe: false },
  { id: "farm", dur: IW_FARM_SEC, C: FarmScene, wipe: false },
  { id: "end", dur: IW_END_SEC, C: EndCardIW },
];
const starts = (() => {
  let t = 0;
  return IW_SHOTS.map((s) => {
    const a = t;
    t += s.dur;
    return a;
  });
})();
export const CHIBI_IW_SEC = IW_SHOTS.reduce((a, s) => a + s.dur, 0);
const at = (id: string) => starts[IW_SHOTS.findIndex((s) => s.id === id)];

export const ChibiInfinityWar: React.FC<ChibiIWProps> = ({ platform = "instagram" }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const vor = at("vormir"), titan = at("titan"), snapT = at("snap") + IW_SNAP_AT, end = at("end");
  const base = 0.3;
  const musicVol = (f: number) =>
    interpolate(
      f / fps,
      [vor - 0.3, vor + 0.3, titan - 0.3, titan + 0.2, snapT - 0.05, snapT + 0.1, end, CHIBI_IW_SEC],
      [base, 0.1, 0.1, base, base, 0.38, 0.38, 0.0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  const dips = ["vormir", "dust", "farm"].map(at);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {IW_SHOTS.map((s, i) => (
        <Sequence key={s.id} from={Math.round(starts[i] * fps)} durationInFrames={Math.round(s.dur * fps)}>
          {s.id === "end" ? <EndCardIW platform={platform} /> : <s.C />}
        </Sequence>
      ))}
      {IW_SHOTS.map((s, i) =>
        i > 0 && s.wipe !== false ? (
          <React.Fragment key={s.id}>
            <Wipe t={t} c={starts[i]} i={i + 2} />
            <Sfx at={starts[i] - 0.2} src={S(["whip", "swish", "stick"][i % 3])} vol={0.22} />
          </React.Fragment>
        ) : null,
      )}
      {dips.map((c) => (
        <Dip key={c} t={t} c={c} />
      ))}
      <Audio src={staticFile(platform === "instagram" ? "audio/chibi/bgm-iw-ig.wav" : "audio/chibi/bgm-iw-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
