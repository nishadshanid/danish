import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { AMERICA, BILLY, BOLT, CARTER, CHRISTINE, CLEA, DEFENDER, PROFX, RAMBEAU, REED, SCARLET, SINISTER, STRANGE, STRANGE838, STRANGE_EYE, STRANGE_TUX, TOMMY, WANDA, WANDA_HOME, WONG, ZOMBIE } from "./castMoM";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, CTA, MOM_IDS, MOM_VO_SEC, type ShotMoM } from "./momTimes";
import { DreamM, GargantosM, MonsterM, OpenM, PowerM, SaveM, TitleM, WeddingM } from "./scenes/momA";
import { EscapeM, IllumM, NeedM, NotOldM, SameM, VariantM, VishantiM, Wanda838M, WhoM } from "./scenes/momB";
import { CleaM, DreamwalkM, EndCardM, EyeM, HomeM, KidsM, RealiseM, TrapM, WundagoreM } from "./scenes/momC";
import vo from "./vo-mom.json";

/* Doctor Strange in the Multiverse of Madness: narrated chibi recap. Scenes are written on the output timeline (momTimes.ts).
   Voice: public/audio/chibi/vo-mom-{ig,yt}.wav (scripts/chibi/build-vo-mom.py: noise in the gaps removed, gaps
   trimmed, 1.04x pitch-preserving speed-up; YouTube has "subscribe" for "follow"). Music: public/audio/chibi/bgm-mom-vo-{ig,yt}.wav
   (scripts/chibi/build-bgm-mom-vo.py): Instagram = Danny Elfman's MoM score, YouTube = Scott Buckley (CC BY 4.0). */

export type ChibiMoMProps = { platform: "instagram" | "youtube" };
export const CHIBI_MOM_VO_SEC = MOM_VO_SEC;
const SCENES: Record<ShotMoM, React.FC> = {
  open: OpenM, title: TitleM, dream: DreamM, monster: MonsterM, wedding: WeddingM, gargantos: GargantosM, save: SaveM, power: PowerM,
  who: WhoM, notold: NotOldM, need: NeedM, escape: EscapeM, same: SameM, illum: IllumM, wanda838: Wanda838M, variant: VariantM,
  vishanti: VishantiM, dreamwalk: DreamwalkM, wundagore: WundagoreM, kids: KidsM, realise: RealiseM, trap: TrapM, home: HomeM,
  eye: EyeM, clea: CleaM, end: () => null,
};

export const ChibiMoMVO: React.FC<ChibiMoMProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < MOM_IDS.length ? AT[MOM_IDS[i + 1]] : MOM_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const tail = Math.min(1, Math.max(0, (MOM_VO_SEC - s) / 0.6));
    return (OPEN + (DUCK - OPEN) * e) * tail;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {MOM_IDS.map((id, i) => {
        const Scene = SCENES[id];
        return (
          <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
            {id === "end" ? <EndCardM platform={platform} ctaAt={CTA - AT.end} /> : <Scene />}
          </Sequence>
        );
      })}
      {MOM_IDS.map((id, i) =>
        i > 0 ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-mom-ig.wav" : "audio/chibi/vo-mom-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-mom-vo-ig.wav" : "audio/chibi/bgm-mom-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupMoM: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.72} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(480, [[STRANGE, 130], [STRANGE_EYE, 320], [DEFENDER, 510], [STRANGE838, 700], [SINISTER, 890]])}
      {row(900, [[ZOMBIE, 130], [STRANGE_TUX, 320], [AMERICA, 510], [WONG, 700], [CHRISTINE, 900]])}
      {row(1320, [[WANDA, 130], [SCARLET, 320], [WANDA_HOME, 510], [BILLY, 660], [TOMMY, 780], [CLEA, 940]])}
      {row(1760, [[PROFX, 140], [CARTER, 330], [RAMBEAU, 520], [BOLT, 710], [REED, 910]])}
    </AbsoluteFill>
  );
};
