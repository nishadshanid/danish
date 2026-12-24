import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT } from "../../world25/Stage";
import { Dip, Wipe } from "./ChibiRecap";
import { AntEG, EG_ANT_SEC, EG_FARM_SEC, EG_FIVE_SEC, EG_HOOK_SEC, EG_TITLE_SEC, FarmEG, FiveYearsEG, HookEG, TitleEG } from "./scenes/eg1";
import { Big3EG, BombEG, EG_BIG3_SEC, EG_BOMB_SEC, EG_HEIST_SEC, EG_HULK_SEC, EG_VORMIR_SEC, HeistEG, HulkSnapEG, VormirEG } from "./scenes/eg2";
import { BattleEG, EG_BATTLE_SEC, EG_BYE_SEC, EG_END_SEC, EG_IRON_SEC, EG_OLDCAP_SEC, EG_PORTALS_SEC, EndCardEG, FarewellEG, IronManEG, OldCapEG, PortalsEG } from "./scenes/eg3";
import { S, Sfx } from "./scenes/common";

/* Avengers: Endgame (2019) — wordless chibi recap.
   Instagram music: Silvestri "Main on End" 0–57.6 s → "Portals" from 115.2 s (its 2:01.13 stab lands on ASSEMBLE)
   → the quiet opening of "Portals" (from 22 s, +8 dB) under the farewell, Old Cap and the end card. */

export type ChibiEGProps = { platform: "instagram" | "youtube" };
type Shot = { id: string; dur: number; C: React.FC<any>; wipe?: boolean };
export const EG_SHOTS: Shot[] = [
  { id: "hook", dur: EG_HOOK_SEC, C: HookEG },
  { id: "title", dur: EG_TITLE_SEC, C: TitleEG, wipe: false },
  { id: "farm", dur: EG_FARM_SEC, C: FarmEG },
  { id: "five", dur: EG_FIVE_SEC, C: FiveYearsEG },
  { id: "ant", dur: EG_ANT_SEC, C: AntEG },
  { id: "heist", dur: EG_HEIST_SEC, C: HeistEG },
  { id: "vormir", dur: EG_VORMIR_SEC, C: VormirEG, wipe: false },
  { id: "hulk", dur: EG_HULK_SEC, C: HulkSnapEG },
  { id: "bomb", dur: EG_BOMB_SEC, C: BombEG },
  { id: "big3", dur: EG_BIG3_SEC, C: Big3EG },
  { id: "portals", dur: EG_PORTALS_SEC, C: PortalsEG, wipe: false },
  { id: "battle", dur: EG_BATTLE_SEC, C: BattleEG },
  { id: "iron", dur: EG_IRON_SEC, C: IronManEG },
  { id: "bye", dur: EG_BYE_SEC, C: FarewellEG, wipe: false },
  { id: "oldcap", dur: EG_OLDCAP_SEC, C: OldCapEG, wipe: false },
  { id: "end", dur: EG_END_SEC, C: EndCardEG },
];
const starts = (() => {
  let t = 0;
  return EG_SHOTS.map((s) => {
    const a = t;
    t += s.dur;
    return a;
  });
})();
export const CHIBI_EG_SEC = EG_SHOTS.reduce((a, s) => a + s.dur, 0);
const at = (id: string) => starts[EG_SHOTS.findIndex((s) => s.id === id)];

export const ChibiEndgame: React.FC<ChibiEGProps> = ({ platform = "instagram" }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const vor = at("vormir"), hulk = at("hulk"), iron = at("iron"), end = at("end");
  const base = 0.3;
  const musicVol = (f: number) =>
    interpolate(
      f / fps,
      [vor - 0.3, vor + 0.3, hulk - 0.3, hulk + 0.2, iron + 3.1, iron + 3.4, iron + 5.6, iron + 6.0, end, CHIBI_EG_SEC],
      [base, 0.08, 0.08, base, base * 1.1, 0.08, 0.08, 0.34, 0.34, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  const dips = ["vormir", "portals", "bye", "oldcap"].map(at);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {EG_SHOTS.map((s, i) => (
        <Sequence key={s.id} from={Math.round(starts[i] * fps)} durationInFrames={Math.round(s.dur * fps)}>
          {s.id === "end" ? <EndCardEG platform={platform} /> : <s.C />}
        </Sequence>
      ))}
      {EG_SHOTS.map((s, i) =>
        i > 0 && s.wipe !== false ? (
          <React.Fragment key={s.id}>
            <Wipe t={t} c={starts[i]} i={i + 4} />
            <Sfx at={starts[i] - 0.2} src={S(["whip", "swish", "stick"][i % 3])} vol={0.22} />
          </React.Fragment>
        ) : null,
      )}
      {dips.map((c) => (
        <Dip key={c} t={t} c={c} />
      ))}
      <Audio src={staticFile(platform === "instagram" ? "audio/chibi/bgm-eg-ig.wav" : "audio/chibi/bgm-eg-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
