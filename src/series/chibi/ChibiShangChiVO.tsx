import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { GOON, KATY, RAZOR_FIST, SHANG_CHI, SHANG_KID, SHANG_TEEN, SHAUN, WENWU, WENWU_ARMOR, WENWU_DAD, XIALING, XIALING_KID, YING_LI, YING_NAN } from "./castShangChi";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, CTA, SC_IDS, SC_VO_SEC, type ShotSC } from "./shangchiTimes";
import { FamilySC, KidsSC, RingsSC, TaLoSC, TitleSC, VillainSC, WeddingSC, YearsSC } from "./scenes/shangchiA";
import { BusSC, ClubSC, PendantSC, ReunionSC, ScaffSC, ShaunSC, TrainingSC, TrapSC } from "./scenes/shangchiB";
import { AttackSC, DragonSC, EndCardSC, RideSC, SaversSC, TaLoTrainSC, UnderwaterSC } from "./scenes/shangchiC";
import vo from "./vo-shangchi.json";

/* Shang-Chi and the Legend of the Ten Rings: narrated chibi recap. Scenes are written on the output timeline (shangchiTimes.ts).
   Voice: public/audio/chibi/vo-shangchi-{ig,yt}.wav (scripts/chibi/build-vo-shangchi.py: pauses trimmed; YouTube has
   "subscribe" for "follow"). Music: public/audio/chibi/bgm-shangchi-vo-{ig,yt}.wav (scripts/chibi/build-bgm-shangchi-vo.py):
   Instagram = Joel P. West's Shang-Chi score, YouTube = Scott Buckley (CC BY 4.0). */

export type ChibiShangChiProps = { platform: "instagram" | "youtube" };
export const CHIBI_SC_VO_SEC = SC_VO_SEC;
const SCENES: Record<ShotSC, React.FC> = {
  rings: RingsSC, years: YearsSC, wedding: WeddingSC, title: TitleSC, talo: TaLoSC, family: FamilySC, kids: KidsSC, villain: VillainSC,
  training: TrainingSC, shaun: ShaunSC, bus: BusSC, pendant: PendantSC, club: ClubSC, scaff: ScaffSC, reunion: ReunionSC, trap: TrapSC,
  talotrain: TaLoTrainSC, attack: AttackSC, dragon: DragonSC, underwater: UnderwaterSC, ride: RideSC, savers: SaversSC, end: () => null,
};

export const ChibiShangChiVO: React.FC<ChibiShangChiProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < SC_IDS.length ? AT[SC_IDS[i + 1]] : SC_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const tail = Math.min(1, Math.max(0, (SC_VO_SEC - s) / 0.6));
    return (OPEN + (DUCK - OPEN) * e) * tail;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SC_IDS.map((id, i) => {
        const Scene = SCENES[id];
        return (
          <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
            {id === "end" ? <EndCardSC platform={platform} ctaAt={CTA - AT.end} /> : <Scene />}
          </Sequence>
        );
      })}
      {SC_IDS.map((id, i) =>
        i > 0 ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-shangchi-ig.wav" : "audio/chibi/vo-shangchi-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-shangchi-vo-ig.wav" : "audio/chibi/bgm-shangchi-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupShangChi: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.8} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(560, [[WENWU_ARMOR, 150], [WENWU, 400], [WENWU_DAD, 660], [YING_LI, 910]])}
      {row(1000, [[YING_NAN, 150], [SHANG_KID, 340], [XIALING_KID, 500], [SHANG_TEEN, 660], [SHAUN, 900]])}
      {row(1440, [[SHANG_CHI, 150], [XIALING, 400], [KATY, 660], [RAZOR_FIST, 910]])}
      {row(1860, [[GOON, 300]])}
    </AbsoluteFill>
  );
};
