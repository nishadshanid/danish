import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { CASSANDRA, Fig, JOHNNY, LOGAN, NICE, PARADOX, PETER, TEAM, VANESSA, WADE, WADE_WIG } from "./castDW";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, CTA, DW_IDS, DW_VO_SEC, type ShotDW } from "./dwTimes";
import { FightD, LifeD, OfficeD, OpenD, PartyD, RipperD, TitleD } from "./scenes/dwA";
import { BarD, BaseD, CassD, JohnnyD, NiceD, ShopD, TeamD, VoidD } from "./scenes/dwB";
import { CorpsD, EndCardD, HomeD, MachineD, MaskD, PostD } from "./scenes/dwC";
import vo from "./vo-dw.json";

/* Deadpool & Wolverine: narrated chibi recap (Doomsday series). Scenes are written on the output timeline (dwTimes.ts).
   Cast: our own plain name-sticker figures (castDW.tsx), no film costumes.
   Voice: public/audio/chibi/vo-dw-{ig,yt}.wav (scripts/chibi/build-vo-dw.py).
   Music: public/audio/chibi/bgm-dw-vo-{ig,yt}.wav (scripts/chibi/build-bgm-dw-vo.py): Instagram = "Like a Prayer (Choir
   Version)" + Rob Simonsen's score; YouTube = Scott Buckley (CC BY 4.0). */

export type ChibiDWProps = { platform: "instagram" | "youtube" };
export const CHIBI_DW_VO_SEC = DW_VO_SEC;
const SCENES: Record<ShotDW, React.FC> = {
  open: OpenD, fight: FightD, title: TitleD, life: LifeD, party: PartyD, office: OfficeD, ripper: RipperD, shop: ShopD, bar: BarD,
  void: VoidD, johnny: JohnnyD, cass: CassD, nice: NiceD, team: TeamD, base: BaseD, corps: CorpsD, mask: MaskD, machine: MachineD,
  home: HomeD, post: PostD, end: () => null,
};

export const ChibiDWVO: React.FC<ChibiDWProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < DW_IDS.length ? AT[DW_IDS[i + 1]] : DW_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const tail = Math.min(1, Math.max(0, (DW_VO_SEC - s) / 0.6));
    return (OPEN + (DUCK - OPEN) * e) * tail;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {DW_IDS.map((id, i) => {
        const Scene = SCENES[id];
        return (
          <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
            {id === "end" ? <EndCardD platform={platform} ctaAt={CTA - AT.end} /> : <Scene />}
          </Sequence>
        );
      })}
      {DW_IDS.map((id, i) =>
        i > 0 ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-dw-ig.wav" : "audio/chibi/vo-dw-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-dw-vo-ig.wav" : "audio/chibi/bgm-dw-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupDW: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Fig>["who"], string, number][]) =>
    items.map(([who, name, x], i) => <Fig key={`${y}-${i}`} who={who} name={name} x={x} y={y} s={0.72} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(620, [[WADE, "WADE", 150], [WADE_WIG, "WADE", 350], [LOGAN, "LOGAN", 560], [PARADOX, "PARADOX", 770], [VANESSA, "VANESSA", 950]])}
      {row(1100, [[JOHNNY, "JOHNNY", 150], [CASSANDRA, "CASSANDRA", 350], [NICE, "NICE WADE", 550], [PETER, "PETER", 750], [TEAM.LAURA, "LAURA", 950]])}
      {row(1560, [[TEAM.ELEKTRA, "ELEKTRA", 250], [TEAM.BLADE, "BLADE", 540], [TEAM.GAMBIT, "GAMBIT", 830]])}
    </AbsoluteFill>
  );
};
