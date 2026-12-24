import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { ANDREW, DOC_OCK, ELECTRO, FINAL_SUIT, GOBLIN, JAMESON, LIZARD, MAY, MJ, NED, PETER, PETER_SUIT, SANDMAN, STRANGE, TOBEY, TOM } from "./castNWH";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, CTA, NWH_IDS, NWH_VO_SEC, type ShotNWH } from "./nwhTimes";
import { BrokenN, FamousN, InterruptN, MitN, OpenN, StrangeN, TitleN, VillainsN, WhyN } from "./scenes/nwhA";
import { CureN, GoblinN, HostelN, LineupN, MayN, MirrorN, OckN, PlansN, WrongN } from "./scenes/nwhB";
import { EndCardN, ForgetN, MjN, NewLifeN, NoHappyN, PortalN, RoofN, StatueN } from "./scenes/nwhC";
import vo from "./vo-nwh.json";

/* Spider-Man: No Way Home: narrated chibi recap. Scenes are written on the output timeline (nwhTimes.ts).
   Voice: public/audio/chibi/vo-nwh-{ig,yt}.wav (scripts/chibi/build-vo-nwh.py: noise in the gaps removed, gaps
   trimmed; YouTube has "subscribe" for "follow"). Music: public/audio/chibi/bgm-nwh-vo-{ig,yt}.wav
   (scripts/chibi/build-bgm-nwh-vo.py): Instagram = Michael Giacchino's NWH score, YouTube = Scott Buckley (CC BY 4.0). */

export type ChibiNWHProps = { platform: "instagram" | "youtube" };
export const CHIBI_NWH_VO_SEC = NWH_VO_SEC;
const SCENES: Record<ShotNWH, React.FC> = {
  open: OpenN, title: TitleN, famous: FamousN, mit: MitN, why: WhyN, strange: StrangeN, interrupt: InterruptN, broken: BrokenN,
  villains: VillainsN, ock: OckN, wrong: WrongN, lineup: LineupN, hostel: HostelN, plans: PlansN, mirror: MirrorN, cure: CureN,
  goblin: GoblinN, may: MayN, portal: PortalN, roof: RoofN, statue: StatueN, mj: MjN, nohappy: NoHappyN, forget: ForgetN,
  newlife: NewLifeN, end: () => null,
};

export const ChibiNWHVO: React.FC<ChibiNWHProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < NWH_IDS.length ? AT[NWH_IDS[i + 1]] : NWH_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const tail = Math.min(1, Math.max(0, (NWH_VO_SEC - s) / 0.6));
    return (OPEN + (DUCK - OPEN) * e) * tail;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {NWH_IDS.map((id, i) => {
        const Scene = SCENES[id];
        return (
          <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
            {id === "end" ? <EndCardN platform={platform} ctaAt={CTA - AT.end} /> : <Scene />}
          </Sequence>
        );
      })}
      {NWH_IDS.map((id, i) =>
        i > 0 ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-nwh-ig.wav" : "audio/chibi/vo-nwh-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-nwh-vo-ig.wav" : "audio/chibi/bgm-nwh-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupNWH: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.8} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(560, [[TOM, 150], [TOBEY, 400], [ANDREW, 660], [FINAL_SUIT, 910]])}
      {row(1000, [[PETER, 150], [PETER_SUIT, 340], [MJ, 530], [NED, 720], [MAY, 920]])}
      {row(1440, [[STRANGE, 150], [DOC_OCK, 420], [GOBLIN, 700], [JAMESON, 930]])}
      {row(1860, [[ELECTRO, 200], [SANDMAN, 520], [LIZARD, 800]])}
    </AbsoluteFill>
  );
};
