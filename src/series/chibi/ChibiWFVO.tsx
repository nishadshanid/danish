import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { KILLMONGER, NAKIA, NAMOR, OKOYE, RAMONDA, RIRI, SHURI, SHURI_BP, TALOKAN, TCHALLA, TOUSSAINT } from "./castWF";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, CTA, WF_IDS, WF_VO_SEC, type ShotWF } from "./wfTimes";
import { AttackW, FailW, KingdomW, NamorW, OceanW, OpenW, RamondaW, ShuriW, TitleW, VibW } from "./scenes/wfA";
import { AncestralW, AngerW, DealW, HasVibW, HerbW, RamondaDiesW, RiriW, TalokanW, WarW } from "./scenes/wfB";
import { AgreeW, DesertW, EndCardW, FightW, NewBPW, PeaceW, RevengeW, SonW, TwistW } from "./scenes/wfC";
import vo from "./vo-wf.json";

/* Black Panther: Wakanda Forever: narrated chibi recap. Scenes are written on the output timeline (wfTimes.ts).
   Voice: public/audio/chibi/vo-wf-{ig,yt}.wav (scripts/chibi/build-vo-wf.py: noise in the gaps removed, gaps trimmed,
   no speed change; YouTube has the user's own "Athuvare subscribe cheythu vecholu, Danish of All Trades" inserted before
   "Thank you"). Music: public/audio/chibi/bgm-wf-vo-{ig,yt}.wav (scripts/chibi/build-bgm-wf-vo.py): Instagram = Ludwig
   Göransson's Wakanda Forever score, YouTube = Scott Buckley (CC BY 4.0). */

export type ChibiWFProps = { platform: "instagram" | "youtube" };
export const CHIBI_WF_VO_SEC = WF_VO_SEC;
const SCENES: Record<ShotWF, React.FC> = {
  open: OpenW, kingdom: KingdomW, title: TitleW, shuri: ShuriW, fail: FailW, ramonda: RamondaW, vib: VibW, ocean: OceanW,
  attack: AttackW, namor: NamorW, talokan: TalokanW, hasVib: HasVibW, riri: RiriW, deal: DealW, war: WarW,
  ramondaDies: RamondaDiesW, anger: AngerW, herb: HerbW, ancestral: AncestralW, revenge: RevengeW, newBP: NewBPW,
  fight: FightW, desert: DesertW, peace: PeaceW, agree: AgreeW, twist: TwistW, son: SonW, end: () => null,
};

export const ChibiWFVO: React.FC<ChibiWFProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < WF_IDS.length ? AT[WF_IDS[i + 1]] : WF_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const tail = Math.min(1, Math.max(0, (WF_VO_SEC - s) / 0.6));
    return (OPEN + (DUCK - OPEN) * e) * tail;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {WF_IDS.map((id, i) => {
        const Scene = SCENES[id];
        return (
          <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
            {id === "end" ? <EndCardW platform={platform} ctaAt={CTA - AT.end} /> : <Scene />}
          </Sequence>
        );
      })}
      {WF_IDS.map((id, i) =>
        i > 0 ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-wf-ig.wav" : "audio/chibi/vo-wf-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-wf-vo-ig.wav" : "audio/chibi/bgm-wf-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupWF: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.72} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(560, [[SHURI, 150], [SHURI_BP, 350], [RAMONDA, 560], [TCHALLA, 770], [OKOYE, 950]])}
      {row(1060, [[NAMOR, 150], [TALOKAN, 350], [RIRI, 550], [NAKIA, 750], [KILLMONGER, 950]])}
      {row(1500, [[TOUSSAINT, 540]])}
    </AbsoluteFill>
  );
};
