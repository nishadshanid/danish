import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Dip, Wipe } from "./ChibiRecap";
import { SmallTag, Snd } from "./ChibiRecapVO";
import type { ChibiIWProps } from "./ChibiInfinityWar";
import { HookScene, NyScene, SanctumScene, ShipScene, TitleIW } from "./scenes/iw1";
import { GuardiansScene, StrangeScene, TitanScene, VormirScene } from "./scenes/iw2";
import { DustScene, EndCardIW, FarmScene, IW_SNAP_AT, SnapScene, ThorArrivesScene, VisionScene, WakandaScene } from "./scenes/iw3";
import { toReal, WarpCtx, type Anchors } from "./warp";
import vo from "./vo-iw.json";

/* Avengers: Infinity War — narrated chibi recap. The 16 scenes of the wordless cut (ChibiInfinityWar.tsx), retimed to
   the user's take with warp anchors [real s from shot start, scene s]; the wordless cut is unchanged (no WarpCtx there).
   Voice: public/audio/chibi/vo-iw-{ig,yt}.wav (scripts/chibi/build-vo-iw.py; YouTube has "subscribe" for "follow").
   Music: public/audio/chibi/bgm-iw-vo-{ig,yt}.wav (scripts/chibi/build-bgm-iw-vo.py), ducked under the voice.
   Shot starts = take time + 0.4 s lead, cut in the pause before each line (times from a Malayalam Whisper pass). */

export const CHIBI_IW_VO_SEC = 137.15;
const ID: Anchors = [[0, 0]];
type Shot = { id: string; at: number; a: Anchors; wipe?: boolean };
const SHOTS: Shot[] = [
  { id: "title", at: 0, a: ID },
  { id: "hook", at: 5.26, a: [[0, 0], [1.9, 0.8], [3.3, 2.4], [4.0, 2.9], [5.2, 3.5], [7.94, 6.0]] },
  { id: "ship", at: 13.2, a: [[0, 0], [2.6, 0.3], [3.3, 0.95], [3.9, 2.05], [4.3, 2.7], [5.2, 4.25], [6.8, 5.0], [9.41, 7.0]] },
  { id: "sanctum", at: 22.61, a: [[0, 0], [3.6, 0.1], [4.6, 0.75], [6.2, 1.9], [7.5, 2.6], [8.85, 3.8]] },
  { id: "ny", at: 31.46, a: [[0, 0], [3.2, 0.3], [5.3, 0.6], [6.0, 1.25], [6.9, 1.9], [7.6, 2.4], [8.64, 3.6]] },
  { id: "guardians", at: 40.1, a: [[0, 0], [2.4, 0.1], [3.1, 0.75], [4.1, 1.7], [5.6, 4.1], [6.4, 4.9], [7.64, 6.0]] },
  { id: "vormir", at: 47.74, a: [[0, 0], [3.9, 0.6], [6.4, 2.0], [7.2, 2.8], [8.2, 3.7], [8.71, 4.2]], wipe: false },
  { id: "titan", at: 56.45, a: [[0, 0], [3.2, 1.0], [7.6, 2.6], [8.3, 3.1], [9.9, 3.7], [10.45, 4.0], [11.5, 5.0], [12.69, 6.0]] },
  { id: "strange", at: 69.14, a: [[0, 0], [1.2, 0.3], [3.6, 2.1], [4.5, 2.2], [5.4, 2.6], [6.6, 3.4], [7.72, 4.5]] },
  { id: "wakanda", at: 76.86, a: [[0, 0], [3.8, 0.9], [7.9, 1.9], [8.4, 2.0], [9.3, 3.6], [9.71, 4.1]] },
  { id: "thor", at: 86.57, a: [[0, 0], [2.0, 0.35], [3.2, 0.9], [5.0, 1.6], [6.0, 2.8], [7.1, 3.4]], wipe: false },
  { id: "vision", at: 93.67, a: [[0, 0], [0.4, 0.6], [2.2, 2.3], [3.4, 2.55], [5.4, 3.0], [6.3, 3.55], [7.6, 3.9], [8.6, 4.6], [10.09, 6.0]] },
  { id: "snap", at: 103.76, a: [[0, 0], [1.7, 0.8], [3.7, 1.4], [5.2, 2.2], [6.8, IW_SNAP_AT], [8.4, 3.9], [9.78, 5.0]] },
  { id: "dust", at: 113.54, a: [[0, 0], [0.1, 0.3], [0.55, 1.4], [1.5, 2.4], [3.9, 3.9], [6.2, 4.8], [7.51, 6.2]], wipe: false },
  { id: "farm", at: 121.05, a: [[0, 0], [1.6, 1.0], [4.7, 2.9], [5.4, 3.4], [6.0, 3.9], [7.0, 4.3], [7.9, 4.5], [8.98, 5.5]], wipe: false },
  { id: "end", at: 130.03, a: ID },
];
const shot = (id: string) => SHOTS.find((s) => s.id === id)!;
const at = (id: string, rel: number) => shot(id).at + rel;
const CTA_AT = 133.87 - shot("end").at; // "follow" / "subscribe" (take 133.47 + 0.4 lead)

const Scene: React.FC<{ id: string; platform: ChibiIWProps["platform"] }> = ({ id, platform }) => {
  switch (id) {
    case "title": return <TitleIW almostAt={4.3} />;
    case "hook": return <HookScene />;
    case "ship": return <ShipScene />;
    case "sanctum": return <SanctumScene />;
    case "ny": return <NyScene />;
    case "guardians": return <GuardiansScene />;
    case "vormir": return <VormirScene />;
    case "titan": return <TitanScene />;
    case "strange": return <StrangeScene />;
    case "wakanda": return <WakandaScene />;
    case "thor": return <ThorArrivesScene />;
    case "vision": return <VisionScene />;
    case "snap": return <SnapScene />;
    case "dust": return <DustScene />;
    case "farm": return <FarmScene />;
    default: return <EndCardIW platform={platform} ctaAt={CTA_AT} />;
  }
};

/** the jokes on top of the scenes, on real time. Vormir, the snap and the dusting stay serious. */
const Gags: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45 }}>
    {/* "Population control, Thanos style" */}
    <SmallTag t={t} at={at("hook", 6.1)} until={at("hook", 7.85)} x={540} y={430} text="POPULATION CONTROL™" bg="#F2B634" />
    <Snd at={at("hook", 6.1)} name="popin" vol={0.25} />
    {/* Hulk sent flying */}
    <Snd at={at("ship", 4.1)} name="boing" vol={0.35} />
    {/* Heimdall's courier service, Banner falls through the roof */}
    <SmallTag t={t} at={at("sanctum", 0.5)} until={at("sanctum", 3.4)} x={540} y={420} text="HEIMDALL COURIER SERVICE" rot={-3} />
    <Snd at={at("sanctum", 0.5)} name="popin" vol={0.22} />
    <Snd at={at("sanctum", 3.45)} name="slidedown" vol={0.35} />
    {/* Spidey jumped off the school bus */}
    <SmallTag t={t} at={at("ny", 6.1)} until={at("ny", 7.5)} x={430} y={860} text="*SKIPPED SCHOOL" />
    <Snd at={at("ny", 6.1)} name="squeak" vol={0.25} />
    {/* Thor on the windscreen */}
    <Snd at={at("guardians", 3.25)} name="slidedown" vol={0.28} />
    {/* Star-Lord's punch ruins the plan */}
    <Snd at={at("titan", 10.7)} name="birdie" vol={0.25} />
    <SmallTag t={t} at={at("titan", 11.8)} until={at("titan", 12.65)} x={540} y={430} text="THANKS, STAR-LORD." bg="#E5333B" fg="#fff" />
    {/* Hulk won't come out */}
    <SmallTag t={t} at={at("wakanda", 5.2)} until={at("wakanda", 7.7)} x={760} y={820} text="HULK: NOPE." bg="#8EE06A" rot={-4} />
    <Snd at={at("wakanda", 5.2)} name="slideup" vol={0.25} />
    {/* "oru minute…" */}
    <SmallTag t={t} at={at("vision", 3.35)} until={at("vision", 5.2)} x={760} y={430} text="WAIT A MINUTE..." />
    <Snd at={at("vision", 3.3)} name="scratch" vol={0.3} />
    {/* Wanda's effort, wasted */}
    <SmallTag t={t} at={at("vision", 9.1)} until={at("vision", 10.0)} x={300} y={860} text="WASTED." bg="#E5333B" fg="#fff" />
    <Snd at={at("vision", 9.0)} name="wahwah" vol={0.28} />
    {/* Fury's pager */}
    <SmallTag t={t} at={at("farm", 8.0)} until={at("farm", 8.9)} x={600} y={1000} text="*VIA PAGER. IN 2018." rot={-3} />
  </AbsoluteFill>
);

export const ChibiInfinityWarVO: React.FC<ChibiIWProps> = ({ platform = "instagram" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].at : CHIBI_IW_VO_SEC);
  const vor = shot("vormir").at, titan = shot("titan").at;
  const snapT = shot("snap").at + toReal(shot("snap").a, IW_SNAP_AT);
  const OPEN = 0.3, DUCK = 0.085; // music level in the gaps / under the voice (about -11 dB)
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const scene = interpolate(
      s,
      [0, 0.6, vor - 0.3, vor + 0.3, titan - 0.3, titan + 0.3, snapT + 1.3, snapT + 1.6, CHIBI_IW_VO_SEC - 0.6, CHIBI_IW_VO_SEC],
      [0, 1, 1, 0.55, 0.55, 1, 1, 1.25, 1.25, 0],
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
            <Wipe t={t} c={s.at} i={i + 2} />
            <Snd at={s.at - 0.2} name={["whip", "swish", "stick"][i % 3]} vol={0.13} />
          </React.Fragment>
        ) : null,
      )}
      {["vormir", "thor", "dust", "farm"].map((id) => (
        <Dip key={id} t={t} c={shot(id).at} />
      ))}
      <Audio src={staticFile(ig ? "audio/chibi/vo-iw-ig.wav" : "audio/chibi/vo-iw-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-iw-vo-ig.wav" : "audio/chibi/bgm-iw-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
