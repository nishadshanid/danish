import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import "../../fonts";
import { useT as useRealT } from "../../world25/Stage";
import { Dip, Wipe, type ChibiProps } from "./ChibiRecap";
import { Bubble, PlaceTag } from "./fx";
import { Svg } from "./props";
import { INK } from "./Puppet";
import { snap } from "./rig";
import { AssembleScene, BaseScene, HeadIcon, TitleScene } from "./scenes/opening";
import { StuttgartScene } from "./scenes/stuttgart";
import { CoulsonScene, ForestScene, HeliScene } from "./scenes/fights";
import { NukeScene, NycScene, PunyScene, SPACE_IN, SPACE_OUT } from "./scenes/battle";
import { AsgardScene, EndCard, ShawarmaScene } from "./scenes/ending";
import { c01, S } from "./scenes/common";
import { toReal, WarpCtx, type Anchors } from "./warp";
import vo from "./vo-av2012.json";

/* The Avengers (2012) — narrated chibi recap. Same 13 scenes as the wordless cut (ChibiRecap.tsx), but every
   shot is as long as its spoken lines and each scene's key moments are pinned to the words with warp anchors
   [real s from shot start, scene s]. Voice: public/audio/chibi/vo-av-{ig,yt}.wav (scripts/chibi/build-vo-av2012.py;
   each platform keeps only its own Follow / Subscribe line). Music: Avengers theme (Instagram) / Scott Buckley
   "Uprising", CC BY 4.0 (YouTube), ducked under the voice from vo-av2012.json. */

export const CHIBI_VO_SEC = 139.0;
const ID: Anchors = [[0, 0]];
type Shot = { id: string; at: number; a: Anchors; wipe?: boolean };
const SHOTS: Shot[] = [
  { id: "base", at: 0, a: [[0, 0], [6.0, 1.65], [7.9, 2.95], [9.1, 3.75], [9.9, 4.35], [11.0, 5.0], [13.1, 7.3]] },
  { id: "title", at: 13.1, a: ID, wipe: false },
  { id: "assemble", at: 16.2, a: [[0, 0], [3.2, 1.0], [6.0, 2.7], [9.2, 4.4], [12.0, 6.4]] },
  { id: "stuttgart", at: 28.2, a: [[0, 0], [2.3, 1.65], [3.2, 2.3], [4.5, 3.4], [8.6, 4.35], [9.0, 4.75], [9.9, 5.55], [10.9, 6.9], [12.2, 7.6], [14.6, 9.1], [17.0, 10.4]] },
  { id: "forest", at: 45.2, a: [[0, 0], [2.6, 0.5], [3.4, 1.0], [4.6, 1.5], [5.6, 2.55], [6.6, 3.25], [8.2, 4.8], [10.9, 5.75], [11.9, 6.3], [13.1, 7.3]] },
  { id: "heli", at: 58.3, a: [[0, 0], [3.0, 0.3], [4.6, 1.0], [7.6, 3.9], [9.2, 4.9], [10.5, 5.6], [11.5, 6.6]] },
  { id: "coulson", at: 69.8, a: [[0, 0], [1.7, 1.0], [4.4, 3.0], [6.0, 4.15], [7.4, 5.0], [9.8, 5.5]], wipe: false },
  { id: "nyc", at: 79.6, a: [[0, 0], [5.0, 4.9], [9.1, 9.0]] },
  { id: "puny", at: 88.7, a: [[0, 0], [4.3, 1.15], [6.3, 1.9], [8.3, 3.65], [9.3, 4.4], [10.4, 5.4]] },
  { id: "nuke", at: 99.1, a: [[0, 0], [4.4, 1.2], [6.4, SPACE_IN], [9.3, 5.2], [11.4, 5.7], [12.6, SPACE_OUT], [13.8, 7.6], [14.9, 8.3], [15.8, 8.75], [18.2, 9.2], [19.1, 9.9]] },
  { id: "shawarma", at: 118.2, a: ID },
  { id: "asgard", at: 122.95, a: [[0, 0], [2.5, 2.4], [4.6, 3.1], [6.0, 3.8], [7.5, 5.3]] },
  { id: "end", at: 130.45, a: ID },
];
const shot = (id: string) => SHOTS.find((s) => s.id === id)!;
/** real time (whole video) of a scene moment */
const when = (id: string, sceneSec: number) => shot(id).at + toReal(shot(id).a, sceneSec);
const CTA_AT = 134.6 - shot("end").at; // the Follow / Subscribe line starts here

const Scene: React.FC<{ id: string; platform: ChibiProps["platform"] }> = ({ id, platform }) => {
  switch (id) {
    case "base": return <BaseScene />;
    case "title": return <TitleScene almostAt={2.55} />;
    case "assemble": return <AssembleScene />;
    case "stuttgart": return <StuttgartScene />;
    case "forest": return <ForestScene />;
    case "heli": return <HeliScene />;
    case "coulson": return <CoulsonScene />;
    case "nyc": return <NycScene />;
    case "puny": return <PunyScene />;
    case "nuke": return <NukeScene />;
    case "shawarma": return <ShawarmaScene />;
    case "asgard": return <AsgardScene />;
    default: return <EndCard platform={platform} ctaAt={CTA_AT} />;
  }
};

/** a sound at a real time of the whole video; `dur` trims long ones (crickets) */
export const Snd: React.FC<{ at: number; name: string; vol?: number; dur?: number }> = ({ at, name, vol = 0.35, dur }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} durationInFrames={dur ? Math.round(dur * fps) : undefined} layout="none">
      <Audio src={staticFile(S(name))} volume={(f) => (dur ? vol * Math.min(1, (dur * fps - f) / (0.25 * fps)) : vol)} />
    </Sequence>
  );
};

export const SmallTag: React.FC<{ t: number; at: number; until: number; x: number; y: number; text: string; bg?: string; fg?: string; rot?: number; size?: number }> = ({ t, at, until, x, y, text, bg = "#fff", fg = INK, rot = 3, size = 46 }) => {
  if (t < at || t > until) return null;
  const k = snap(c01((t - at) / 0.25)) * (1 - c01((t - until + 0.2) / 0.2));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(${rot}deg)`, background: bg, color: fg, border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 20px 0", fontFamily: "Bebas Neue", fontSize: size, letterSpacing: 1.5, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap", zIndex: 50 }}>
      {text}
    </div>
  );
};

/** the jokes that ride on top of the scenes, all on real time */
const Gags: React.FC<{ t: number }> = ({ t }) => {
  const hit = when("stuttgart", 4.75), flag = when("stuttgart", 7.95);
  const heli = shot("heli").at, ghost = 77.3, ghostEnd = shot("nyc").at - 0.1;
  const stare = 93.3, puny = 98.0;
  const gk = c01((t - ghost) / 0.5);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45 }}>
      {/* Tony's eye roll */}
      <Snd at={when("assemble", 5.0) - 0.1} name="slideup" vol={0.22} />
      {/* Loki's speech goes on a bit: someone in the crowd nods off */}
      <Bubble t={t} at={33.5} until={36.3} x={965} y={930} tx={915} ty={1085} icon="zzz" r={54} thought />
      <Snd at={33.5} name="bloop" vol={0.2} />
      <Snd at={hit + 0.05} name="boing" vol={0.4} />
      <Snd at={flag} name="squeak" vol={0.3} />
      {/* three heroes flat */}
      <Snd at={when("forest", 6.3)} name="birdie" vol={0.3} />
      <Snd at={when("forest", 6.3) + 0.75} name="birdie" vol={0.22} />
      {/* "helicopter" */}
      <PlaceTag t={t} at={heli + 0.5} until={heli + 2.7} text="HELICOPTER*" y={330} />
      <SmallTag t={t} at={heli + 1.2} until={heli + 2.9} x={600} y={425} text="*OK, HELICARRIER" />
      <Snd at={heli + 0.5} name="popin" vol={0.25} />
      <Snd at={heli + 1.15} name="squeak" vol={0.25} />
      {/* "somebody always has to go first": Coulson's ghost approves */}
      {t > ghost && t < ghostEnd && (
        <Svg>
          <g transform={`translate(${540 + Math.sin(t * 2.2) * 14} ${1960 - 290 * snap(gk) - Math.sin(t * 3) * 10})`} opacity={0.9 * (1 - c01((t - ghostEnd + 0.25) / 0.25))}>
            <ellipse cx={0} cy={-185} rx={86} ry={19} fill="none" stroke={INK} strokeWidth={20} />
            <ellipse cx={0} cy={-185} rx={86} ry={19} fill="none" stroke="#FFD43B" strokeWidth={11} />
            <HeadIcon who="coulson" s={1.7} eyes="happy" mouth="grin" t={t} />
          </g>
        </Svg>
      )}
      <Bubble t={t} at={ghost + 0.6} until={ghostEnd - 0.2} x={830} y={1490} tx={680} ty={1620} icon="check" r={70} />
      <Snd at={ghost + 0.1} name="wahwah" vol={0.3} />
      {/* Hulk says nothing */}
      <Snd at={stare} name="crickets" vol={0.55} dur={1.45} />
      <Snd at={stare + 1.5} name="scratch" vol={0.35} />
      <PlaceTag t={t} at={puny} until={puny + 0.95} text="PUNY GOD." y={420} color="#8EE06A" />
      <Snd at={puny} name="popin" vol={0.3} />
      {/* Tony wakes up */}
      <Snd at={when("nuke", 8.75)} name="squeak" vol={0.28} />
      {/* shawarma: the silent beat */}
      <Snd at={vo.gagAt - 0.15} name="crickets" vol={0.6} dur={1.4} />
      <Snd at={vo.gagAt + 0.55} name="burp" vol={0.4} />
      <Bubble t={t} at={vo.gagAt + 0.55} until={vo.gagAt + 1.2} x={170} y={720} tx={140} ty={920} icon="music" r={50} />
    </AbsoluteFill>
  );
};

export const ChibiRecapVO: React.FC<ChibiProps> = ({ platform = "youtube" }) => {
  const t = useRealT();
  const { fps } = useVideoConfig();
  const ig = platform === "instagram";
  const end = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].at : CHIBI_VO_SEC);
  const cou = shot("coulson").at, nuke = shot("nuke"), endAt = shot("end").at;
  const spIn = nuke.at + toReal(nuke.a, SPACE_IN), spOut = nuke.at + toReal(nuke.a, SPACE_OUT);
  const OPEN = 0.3, DUCK = 0.085; // music level in the gaps / under the voice (about -11 dB)
  const musicVol = (f: number) => {
    const s = f / fps;
    const e = vo.env[Math.min(vo.env.length - 1, Math.floor(s * vo.fps))] ?? 0;
    const scene = interpolate(
      s,
      [0, 0.6, cou - 0.3, cou + 0.3, cou + 5.8, cou + 6.3, spIn - 0.15, spIn + 0.1, spOut - 0.1, spOut + 0.2, vo.gagAt - 0.3, vo.gagAt, vo.gagAt + vo.gag, vo.gagAt + vo.gag + 0.3, endAt + 6.5, CHIBI_VO_SEC - 0.3],
      [0, 1, 1, 0.55, 0.55, 1, 1, 0, 0, 1, 1, 0.15, 0.15, 1, 1, 0],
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
            <Wipe t={t} c={s.at} i={i} />
            <Snd at={s.at - 0.2} name={["whip", "swish", "stick"][i % 3]} vol={0.13} />
          </React.Fragment>
        ) : null,
      )}
      <Dip t={t} c={cou} />
      <Audio src={staticFile(ig ? "audio/chibi/vo-av-ig.wav" : "audio/chibi/vo-av-yt.wav")} />
      <Audio src={staticFile(ig ? "audio/chibi/bgm-av-vo-ig.wav" : "audio/chibi/bgm-av-vo-yt.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
