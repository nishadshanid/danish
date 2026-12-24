import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { LOKI } from "./cast";
import { BOASTFULLOKI, CLASSICLOKI, Gator, HWR, KIDLOKI, LOKI_TVA, MINUTEMAN, MissMinutes, MOBIUS, RENSLAYER, SYLVIE, SYLVIE_HOOD, TimeKeeper } from "./castLoki";
import { Dip, Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT, LOKI_VO_SEC, SHOT_IDS, type ShotId } from "./lokiTimes";
import { Svg } from "./props";
import { FutureLK, HookLK, MinutesLK, TitleLK, TvaLK } from "./scenes/loki1";
import { LamentisLK, LoveLK, MobiusLK, TwistLK, VariantLK } from "./scenes/loki2";
import { AliothLK, CitadelLK, EndCardLK, EndingLK, HwrLK, VoidLK } from "./scenes/loki3";
import vo from "./vo-loki.json";

/* Loki season 1 — narrated chibi recap (narrated only; no wordless cut). Scenes are written straight on the
   output timeline (lokiTimes.ts), so no warp anchors are needed.
   Voice: public/audio/chibi/vo-loki-{ig,yt}.wav (scripts/chibi/build-vo-loki.py: pauses over 0.3 s shortened,
   155.4 -> 142.0 s; YouTube has "subscribe" for "follow"). Music: public/audio/chibi/bgm-loki-vo-{ig,yt}.wav
   (scripts/chibi/build-bgm-loki-vo.py), ducked under the voice. */

export type ChibiLokiProps = { platform: "instagram" | "youtube" };
export const CHIBI_LOKI_VO_SEC = LOKI_VO_SEC;
const CTA_AT = 139.38 - AT.end; // "follow" / "subscribe" (edited take 138.98 + 0.4 lead)
const DIPS: ShotId[] = ["future", "void", "ending"];

const Scene: React.FC<{ id: ShotId; platform: ChibiLokiProps["platform"] }> = ({ id, platform }) => {
  switch (id) {
    case "hook": return <HookLK />;
    case "title": return <TitleLK />;
    case "tva": return <TvaLK />;
    case "minutes": return <MinutesLK />;
    case "future": return <FutureLK />;
    case "mobius": return <MobiusLK />;
    case "variant": return <VariantLK />;
    case "lamentis": return <LamentisLK />;
    case "love": return <LoveLK />;
    case "twist": return <TwistLK />;
    case "void": return <VoidLK />;
    case "alioth": return <AliothLK />;
    case "citadel": return <CitadelLK />;
    case "hwr": return <HwrLK />;
    case "ending": return <EndingLK />;
    default: return <EndCardLK platform={platform} ctaAt={CTA_AT} />;
  }
};

export const ChibiLokiVO: React.FC<ChibiLokiProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < SHOT_IDS.length ? AT[SHOT_IDS[i + 1]] : LOKI_VO_SEC);
  const OPEN = 0.3, DUCK = 0.085;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const scene = interpolate(
      s,
      [0, 0.3, AT.future - 0.3, AT.future + 0.3, AT.mobius - 0.3, AT.mobius + 0.3, LOKI_VO_SEC - 0.6, LOKI_VO_SEC],
      [0, 1, 1, 0.6, 0.6, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return (OPEN + (DUCK - OPEN) * e) * scene;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOT_IDS.map((id, i) => (
        <Sequence key={id} from={Math.round(AT[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT[id] * fps)}>
          <Scene id={id} platform={platform} />
        </Sequence>
      ))}
      {SHOT_IDS.map((id, i) =>
        i > 0 && !DIPS.includes(id) ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT[id]} i={i + 2} />
            <Snd at={AT[id] - 0.2} name={["whip", "swish", "stick"][i % 3]} vol={0.13} />
          </React.Fragment>
        ) : null,
      )}
      {DIPS.map((id) => (
        <Dip key={id} t={t} c={AT[id]} />
      ))}
      <Audio src={staticFile(ig ? "audio/chibi/vo-loki-ig.wav" : "audio/chibi/vo-loki-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-loki-vo-ig.wav" : "audio/chibi/bgm-loki-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupLoki: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.8} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(560, [[LOKI_TVA, 150], [MOBIUS, 400], [SYLVIE, 650], [SYLVIE_HOOD, 900]])}
      {row(1010, [[RENSLAYER, 150], [MINUTEMAN, 400], [HWR, 650], [LOKI, 900]])}
      {row(1460, [[KIDLOKI, 150], [CLASSICLOKI, 400], [BOASTFULLOKI, 680]])}
      <Svg>
        <MissMinutes x={900} y={1330} s={0.8} t={t} />
        <Gator x={300} y={1800} s={1} t={t} />
        <TimeKeeper x={700} y={1850} s={0.7} t={t} robot={0} />
        <TimeKeeper x={900} y={1850} s={0.7} t={t} robot={1} />
      </Svg>
    </AbsoluteFill>
  );
};
