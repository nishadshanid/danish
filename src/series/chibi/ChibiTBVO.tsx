import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { BOB, BUCKY, GHOST, RED_GUARDIAN, SENTRY, TASKMASTER, VALENTINA, VOID, WALKER, YELENA } from "./castTB";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, CTA, TB_IDS, TB_VO_SEC, type ShotTB } from "./tbTimes";
import { FacilityT, LineupT, NoSatT, OpenT, TitleT, TrapT, TwistT, YelenaT } from "./scenes/tbA";
import { BobT, BuckyT, EscapeT, NyT, PowerT, SentryT, SwallowT, VoidInT } from "./scenes/tbB";
import { AnnounceT, BackT, ControlT, EndCardT, ExposedT, MindT, NameT, NightmareT, OneWayT } from "./scenes/tbC";
import vo from "./vo-tb.json";

/* Thunderbolts*: narrated chibi recap. Scenes are written on the output timeline (tbTimes.ts).
   Voice: public/audio/chibi/vo-tb-{ig,yt}.wav (scripts/chibi/build-vo-tb.py: noise in the gaps removed, gaps trimmed,
   no speed change; YouTube has "subscribe" for "follow"). Music: public/audio/chibi/bgm-tb-vo-{ig,yt}.wav
   (scripts/chibi/build-bgm-tb-vo.py): Instagram = Son Lux's Thunderbolts* score, YouTube = Scott Buckley (CC BY 4.0). */

export type ChibiTBProps = { platform: "instagram" | "youtube" };
export const CHIBI_TB_VO_SEC = TB_VO_SEC;
const SCENES: Record<ShotTB, React.FC> = {
  open: OpenT, title: TitleT, yelena: YelenaT, nosat: NoSatT, facility: FacilityT, lineup: LineupT, twist: TwistT, trap: TrapT,
  bob: BobT, power: PowerT, escape: EscapeT, bucky: BuckyT, ny: NyT, sentry: SentryT, voidIn: VoidInT, swallow: SwallowT,
  control: ControlT, nightmare: NightmareT, oneway: OneWayT, mind: MindT, back: BackT, exposed: ExposedT, announce: AnnounceT,
  name: NameT, end: () => null,
};

export const ChibiTBVO: React.FC<ChibiTBProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < TB_IDS.length ? AT[TB_IDS[i + 1]] : TB_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const tail = Math.min(1, Math.max(0, (TB_VO_SEC - s) / 0.6));
    return (OPEN + (DUCK - OPEN) * e) * tail;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TB_IDS.map((id, i) => {
        const Scene = SCENES[id];
        return (
          <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
            {id === "end" ? <EndCardT platform={platform} ctaAt={CTA - AT.end} /> : <Scene />}
          </Sequence>
        );
      })}
      {TB_IDS.map((id, i) =>
        i > 0 ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-tb-ig.wav" : "audio/chibi/vo-tb-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-tb-vo-ig.wav" : "audio/chibi/bgm-tb-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupTB: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.72} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(560, [[YELENA, 150], [BUCKY, 350], [RED_GUARDIAN, 560], [GHOST, 770], [WALKER, 950]])}
      {row(1060, [[TASKMASTER, 150], [VALENTINA, 350], [BOB, 550], [SENTRY, 750], [VOID, 950]])}
    </AbsoluteFill>
  );
};
