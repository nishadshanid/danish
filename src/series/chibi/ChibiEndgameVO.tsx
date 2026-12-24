import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Dip, Wipe } from "./ChibiRecap";
import { SmallTag, Snd } from "./ChibiRecapVO";
import type { ChibiEGProps } from "./ChibiEndgame";
import { AntEG, FarmEG, FiveYearsEG, HookEG, TitleEG } from "./scenes/eg1";
import { Big3EG, BombEG, HeistEG, HulkSnapEG, VormirEG } from "./scenes/eg2";
import { BattleEG, EndCardEG, FarewellEG, IronManEG, OldCapEG, PortalsEG } from "./scenes/eg3";
import { SnapScene } from "./scenes/iw3";
import { WarpCtx, type Anchors } from "./warp";
import vo from "./vo-eg.json";

/* Avengers: Endgame — narrated chibi recap (fast cut). The 16 scenes of the wordless cut (ChibiEndgame.tsx) plus the
   Infinity War snap as a "previously" flash, retimed to the user's take with warp anchors [real s from shot start, scene s].
   The wordless cut is unchanged (no WarpCtx there).
   Voice: public/audio/chibi/vo-eg-{ig,yt}.wav (scripts/chibi/build-vo-eg.py: pauses over 0.3 s shortened, 152.4 -> 138.7 s;
   YouTube has "subscribe" for "follow"). Music: public/audio/chibi/bgm-eg-vo-{ig,yt}.wav (scripts/chibi/build-bgm-eg-vo.py),
   its stab on "assemble" (ASSEMBLE) and a 1.3 s hole after Tony's snap (SNAP); ducked under the voice.
   Shot starts = edited-take time + 0.4 s lead, cut in the pause before each line (Malayalam Whisper + pause scan). */

export const CHIBI_EG_VO_SEC = 140.23;
const ID: Anchors = [[0, 0]];
type Shot = { id: string; at: number; a: Anchors; wipe?: boolean };
const SHOTS: Shot[] = [
  { id: "flash", at: 0, a: [[0, 0], [0.25, 0.8], [1.15, 3.0], [3.14, 4.8]] },
  { id: "hook", at: 3.14, a: [[0, 0], [2.5, 1.0], [4.9, 2.0], [5.1, 2.4], [5.6, 3.0], [9.61, 5.0]], wipe: false },
  { id: "title", at: 12.75, a: ID },
  { id: "farm", at: 16.32, a: [[0, 0], [0.6, 0.3], [1.6, 0.95], [2.1, 1.8], [4.9, 2.9], [6.6, 3.45], [6.8, 3.6], [8.68, 4.9]] },
  { id: "five", at: 25.0, a: [[0, 0], [3.5, 2.9], [3.7, 3.0], [6.8, 5.6]] },
  { id: "ant", at: 31.8, a: [[0, 0], [0.5, 0.5], [5.6, 1.7], [5.8, 1.8], [7.9, 2.8], [8.15, 3.2], [8.8, 4.3], [9.65, 5.0]] },
  { id: "heist", at: 41.45, a: [[0, 0], [3.0, 2.1], [3.3, 2.3], [8.0, 2.55], [8.2, 2.6], [10.3, 3.5], [10.9, 4.3], [13.6, 5.3], [15.17, 6.2]] },
  { id: "vormir", at: 56.62, a: [[0, 0], [4.3, 1.4], [8.2, 2.0], [8.6, 2.2], [9.6, 3.6], [10.7, 4.4]], wipe: false },
  { id: "hulk", at: 67.32, a: [[0, 0], [1.0, 0.4], [3.35, 1.6], [3.6, 1.9], [5.5, 3.4], [6.53, 4.2]] },
  { id: "bomb", at: 73.85, a: [[0, 0], [3.0, 0.9], [5.2, 1.6], [5.55, 1.9], [6.85, 3.2]] },
  { id: "big3", at: 80.7, a: [[0, 0], [3.5, 1.0], [4.6, 1.6], [5.9, 2.2], [6.8, 2.4], [8.22, 3.4]] },
  { id: "portals", at: 88.92, a: [[0, 0], [5.3, 0.55], [5.7, 0.9], [6.6, 1.1], [8.2, 3.1], [9.83, 5.6], [10.78, 6.6]], wipe: false },
  { id: "battle", at: 99.7, a: [[0, 0], [1.0, 1.3], [1.6, 2.4], [4.2, 4.9], [4.4, 5.0], [7.95, 6.9]] },
  { id: "iron", at: 107.65, a: [[0, 0], [1.75, 0.6], [3.6, 1.2], [5.5, 1.5], [6.2, 1.6], [7.4, 2.2], [7.8, 2.6], [9.6, 3.2], [12.17, 5.6]] },
  { id: "bye", at: 119.82, a: [[0, 0], [1.2, 1.0], [2.61, 3.0]], wipe: false },
  { id: "oldcap", at: 122.43, a: [[0, 0], [4.4, 1.2], [4.8, 1.3], [6.0, 2.1], [6.4, 3.6], [9.57, 6.0]], wipe: false },
  { id: "end", at: 132.0, a: ID },
];
const shot = (id: string) => SHOTS.find((s) => s.id === id)!;
const CTA_AT = 135.97 - shot("end").at; // "follow" / "subscribe" (edited take 135.57 + 0.4 lead)
export const EG_VO_ASSEMBLE = 98.75; // portals shot scene 5.6 -> music stab (build-bgm-eg-vo.py ASSEMBLE)
export const EG_VO_SNAP = 117.25; // Tony's snap (iron shot scene 3.2) -> music hole (build-bgm-eg-vo.py SNAP)

const Scene: React.FC<{ id: string; platform: ChibiEGProps["platform"] }> = ({ id, platform }) => {
  switch (id) {
    case "flash": return <SnapScene />;
    case "hook": return <HookEG />;
    case "title": return <TitleEG almostAt={2.95} />;
    case "farm": return <FarmEG />;
    case "five": return <FiveYearsEG />;
    case "ant": return <AntEG />;
    case "heist": return <HeistEG />;
    case "vormir": return <VormirEG />;
    case "hulk": return <HulkSnapEG />;
    case "bomb": return <BombEG />;
    case "big3": return <Big3EG />;
    case "portals": return <PortalsEG />;
    case "battle": return <BattleEG />;
    case "iron": return <IronManEG />;
    case "bye": return <FarewellEG />;
    case "oldcap": return <OldCapEG />;
    default: return <EndCardEG platform={platform} ctaAt={CTA_AT} />;
  }
};

/** the jokes on top of the scenes, on real (output) time. Vormir, the portals and the farewell stay serious. */
const Gags: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45 }}>
    {/* "Thanos snap cheythathaanu nammal kazhinja video-il kandathu" */}
    <SmallTag t={t} at={0.15} until={2.95} x={540} y={300} text="PREVIOUSLY..." bg="#F2C040" rot={-3} size={58} />
    {/* Tony adrift */}
    <SmallTag t={t} at={3.45} until={5.6} x={540} y={430} text="OXYGEN: 1%" bg="#E5333B" fg="#fff" />
    <Snd at={3.45} name="popin" vol={0.22} />
    <SmallTag t={t} at={5.95} until={7.9} x={540} y={430} text="TIC-TAC-TOE CHAMPIONSHIP" rot={-3} />
    <Snd at={5.95} name="pop" vol={0.25} />
    <SmallTag t={t} at={11.4} until={12.65} x={540} y={430} text="UBER EXPRESS: 5 STARS" bg="#F2C040" />
    <Snd at={11.35} name="whoosh" vol={0.3} />
    {/* "Thanos paranjapole thanne" */}
    <SmallTag t={t} at={23.65} until={24.95} x={540} y={430} text="*WENT FOR THE HEAD" bg="#E5333B" fg="#fff" />
    <Snd at={23.65} name="ding" vol={0.25} />
    {/* six-pack -> family pack */}
    <SmallTag t={t} at={27.5} until={28.65} x={700} y={430} text="FAMILY PACK" bg="#F2C040" rot={-4} size={58} />
    <Snd at={27.55} name="burp" vol={0.35} />
    <SmallTag t={t} at={30.6} until={31.7} x={540} y={430} text="BANNER + HULK = SMART HULK" bg="#8EE06A" />
    <Snd at={30.6} name="ding" vol={0.25} />
    {/* the rat */}
    <SmallTag t={t} at={34.75} until={36.4} x={760} y={430} text="RAT = MVP" bg="#F2C040" rot={4} size={58} />
    <Snd at={34.8} name="squeak" vol={0.3} />
    {/* America's ass */}
    <SmallTag t={t} at={50.55} until={52.2} x={760} y={650} text="AMERICA'S ASS" bg="#E5333B" fg="#fff" rot={-4} />
    <Snd at={51.5} name="slidedown" vol={0.3} />
    {/* Thor and his mum */}
    <SmallTag t={t} at={53.6} until={55.0} x={330} y={1090} text="MAMA'S BOY" rot={-3} />
    <Snd at={53.6} name="slideup" vol={0.25} />
    {/* "kai verinju poyi" */}
    <SmallTag t={t} at={71.6} until={72.7} x={760} y={430} text="OUCH." bg="#E5333B" fg="#fff" size={58} />
    <Snd at={71.6} name="knock" vol={0.3} />
    {/* "kaaranam Nebula" */}
    <SmallTag t={t} at={76.95} until={77.95} x={540} y={430} text="*THANKS, NEBULA" rot={-3} />
    <Snd at={76.95} name="bloop" vol={0.3} />
    {/* Cap lifts Mjolnir */}
    <SmallTag t={t} at={86.65} until={87.4} x={300} y={430} text="WORTHY!" bg="#F2C040" size={58} />
    {/* Thanos's snap does nothing */}
    <Snd at={111.6} name="scratch" vol={0.3} />
    <SmallTag t={t} at={111.95} until={113.05} x={540} y={430} text="*NOTHING HAPPENED" />
    <Snd at={111.95} name="crickets" vol={0.4} dur={1.1} />
    {/* "avasaanam aa date nadannu" */}
    <SmallTag t={t} at={130.4} until={131.85} x={540} y={430} text="DATE: FINALLY DONE" bg="#F2C040" rot={-3} />
    <Snd at={130.4} name="ding" vol={0.3} />
  </AbsoluteFill>
);

export const ChibiEndgameVO: React.FC<ChibiEGProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].at : CHIBI_EG_VO_SEC);
  const vor = shot("vormir").at, hulk = shot("hulk").at;
  const OPEN = 0.3, DUCK = 0.085; // music level in the gaps / under the voice (about -11 dB)
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const scene = interpolate(
      s,
      [0, 0.3, vor - 0.3, vor + 0.3, hulk - 0.3, hulk + 0.3, EG_VO_ASSEMBLE - 0.2, EG_VO_ASSEMBLE, EG_VO_SNAP + 1.3, EG_VO_SNAP + 1.6, CHIBI_EG_VO_SEC - 0.6, CHIBI_EG_VO_SEC],
      [0, 1, 1, 0.55, 0.55, 1, 1, 1.15, 1.15, 1.25, 1.25, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return (OPEN + (DUCK - OPEN) * e) * scene;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={s.id} from={Math.round(s.at * fps)} durationInFrames={Math.round(end(i) * fps) - Math.round(s.at * fps)}>
          <WarpCtx.Provider value={{ a: s.a, sfxGain: 0.6 }}>
            <Scene id={s.id} platform={platform} />
          </WarpCtx.Provider>
        </Sequence>
      ))}
      <Gags t={t} />
      {SHOTS.map((s, i) =>
        i > 0 && s.wipe !== false ? (
          <React.Fragment key={s.id}>
            <Wipe t={t} c={s.at} i={i + 4} />
            <Snd at={s.at - 0.2} name={["whip", "swish", "stick"][i % 3]} vol={0.13} />
          </React.Fragment>
        ) : null,
      )}
      {["hook", "vormir", "portals", "bye", "oldcap"].map((id) => (
        <Dip key={id} t={t} c={shot(id).at} />
      ))}
      <Audio src={staticFile(ig ? "audio/chibi/vo-eg-ig.wav" : "audio/chibi/vo-eg-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-eg-vo-ig.wav" : "audio/chibi/bgm-eg-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
