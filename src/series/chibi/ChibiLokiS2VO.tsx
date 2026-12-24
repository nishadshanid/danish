import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { MOBIUS, SYLVIE } from "./castLoki";
import { B15, B15_DENTIST, DON, LOKI_GOD, OB, OB_AUTHOR, SYLVIE_MCD, TIMELY } from "./castLoki2";
import { Wipe } from "./ChibiRecap";
import { Snd } from "./ChibiRecapVO";
import { AT2, LOKI2_VO_SEC, MOCK_END, SHOT2_IDS, type Shot2 } from "./lokiTimes2";
import { BackL2, HookL2, LoomL2, ObL2, SlipL2, TitleL2 } from "./scenes/lokiS2a";
import { BoomL2, PlanL2, RensL2, SpagL2, SylvieL2, TimelyL2 } from "./scenes/lokiS2b";
import { ControlL2, EndCardL2, LivesL2, LoopL2, TreeL2, TruthL2, WalkL2 } from "./scenes/lokiS2c";
import vo from "./vo-loki2.json";

/* Loki season 2: narrated chibi recap. Scenes are written on the output timeline (lokiTimes2.ts).
   Voice: public/audio/chibi/vo-loki2-{ig,yt}.wav (scripts/chibi/build-vo-loki2.py: 3.6 s song hook first, pauses
   over 0.3 s shortened, the user's mock "Ayya karuppare" kept whole + a 3.2 s song gap after it; YouTube has
   "subscribe" for "follow"). Music: public/audio/chibi/bgm-loki2-vo-{ig,yt,ytsafe}.wav (scripts/chibi/build-bgm-loki2-vo.py):
   the "Karuppane Vaarumayya" hook + walk/drop on ig and yt; ytsafe = Buckley only. */

export type ChibiLokiS2Props = { platform: "instagram" | "youtube"; safe?: boolean };
export const CHIBI_LOKI2_VO_SEC = LOKI2_VO_SEC;
const CTA_AT = 145.85 - AT2.end; // "follow" / "subscribe" (edited take 141.85 + 4.0 lead)
const NO_WIPE: Shot2[] = ["tree"]; // the song drop: a green flash instead

const Scene: React.FC<{ id: Shot2; platform: ChibiLokiS2Props["platform"] }> = ({ id, platform }) => {
  switch (id) {
    case "hook": return <HookL2 />;
    case "back": return <BackL2 />;
    case "slip": return <SlipL2 />;
    case "title": return <TitleL2 />;
    case "ob": return <ObL2 />;
    case "loom": return <LoomL2 />;
    case "sylvie": return <SylvieL2 />;
    case "rens": return <RensL2 />;
    case "timely": return <TimelyL2 />;
    case "plan": return <PlanL2 />;
    case "spag": return <SpagL2 />;
    case "boom": return <BoomL2 />;
    case "lives": return <LivesL2 />;
    case "control": return <ControlL2 />;
    case "loop": return <LoopL2 />;
    case "truth": return <TruthL2 />;
    case "walk": return <WalkL2 />;
    case "tree": return <TreeL2 />;
    default: return <EndCardL2 platform={platform} ctaAt={CTA_AT} />;
  }
};

export const ChibiLokiS2VO: React.FC<ChibiLokiS2Props> = ({ platform = "instagram", safe = false }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < SHOT2_IDS.length ? AT2[SHOT2_IDS[i + 1]] : LOKI2_VO_SEC);
  const OPEN = 0.3, DUCK = 0.18;
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    // the song hook and the song drop are the high moments: up front; the walk build swells under the voice
    const scene = interpolate(
      s,
      [0, 3.6, 4.3, AT2.walk, AT2.walk + 0.9, MOCK_END - 2.1, MOCK_END - 0.05, MOCK_END + 3.4, MOCK_END + 3.9, AT2.end - 0.4, LOKI2_VO_SEC - 0.6, LOKI2_VO_SEC],
      [2.2, 2.2, 1, 1, 1.5, 1.6, 2.2, 2.2, 1.2, 1.2, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return (OPEN + (DUCK - OPEN) * e) * scene;
  };
  const bed = ig ? "bgm-loki2-vo-ig.wav" : safe ? "bgm-loki2-vo-ytsafe.wav" : "bgm-loki2-vo-yt.wav";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOT2_IDS.map((id, i) => (
        <Sequence key={id} from={Math.round(AT2[id] * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(AT2[id] * fps)}>
          <Scene id={id} platform={platform} />
        </Sequence>
      ))}
      {SHOT2_IDS.map((id, i) =>
        i > 0 && !NO_WIPE.includes(id) ? (
          <React.Fragment key={id}>
            <Wipe t={t} c={AT2[id]} i={i + 2} />
            <Snd at={AT2[id] - 0.2} name={["whip", "swishsoft", "stick", "whooshtight", "swish"][i % 5]} vol={0.1} />
          </React.Fragment>
        ) : null,
      )}
      <Audio src={staticFile(ig ? "audio/chibi/vo-loki2-ig.wav" : "audio/chibi/vo-loki2-yt.wav")} />
      <Audio src={staticFile(`audio/chibi/${bed}`)} volume={musicVol} />
    </AbsoluteFill>
  );
};

/** cast sheet for the look check */
export const ChibiLineupLokiS2: React.FC = () => {
  const t = useRealT();
  const row = (y: number, items: [React.ComponentProps<typeof Actor>["who"], number][]) =>
    items.map(([who, x], i) => <Actor key={`${y}-${i}`} who={who} x={x} y={y} s={0.8} pose="stand" eyes="normal" mouth="smile" t={t} seed={i} />);
  return (
    <AbsoluteFill style={{ background: "#E9DCC6" }}>
      {row(600, [[LOKI_GOD, 170], [OB, 420], [TIMELY, 660], [B15, 900]])}
      {row(1100, [[DON, 170], [B15_DENTIST, 420], [OB_AUTHOR, 660], [SYLVIE_MCD, 900]])}
      {row(1600, [[MOBIUS, 300], [SYLVIE, 700]])}
    </AbsoluteFill>
  );
};
