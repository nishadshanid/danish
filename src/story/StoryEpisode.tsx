import { TransitionSeries, linearTiming, type TransitionPresentation, type TransitionPresentationComponentProps } from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Grain } from "../components/Background";
import "../fonts";
import { Caption, Counter, CtaButton, FloatWords, LightLeak, Pill, Question, Quote, Ring, Stamp, Title } from "../overlay/Overlays";
import { shotStarts, storyDurationSec, type Shot, type Story } from "./schema";
import { SCENE_COMPONENTS } from "./scenes";
import { Chrome } from "../series/doomsday/kit";
import { flashCut, shutter, smoke } from "../series/doomsday/transitions";
import { MsBackdrop } from "../series/movies/kit";
import { msFlash, msWipe } from "../series/movies/transitions";

/** Dissolve + gentle zoom + blur, like the reference's soft cuts. */
const DissolveZoom: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({ children, presentationDirection, presentationProgress }) => {
  const p = Easing.inOut(Easing.cubic)(presentationProgress);
  const entering = presentationDirection === "entering";
  const style: React.CSSProperties = entering
    ? { opacity: p, transform: `scale(${1.08 - 0.08 * p})`, filter: p < 0.999 ? `blur(${(1 - p) * 10}px)` : undefined }
    : { transform: `scale(${1 + 0.05 * p})`, filter: p > 0.001 ? `blur(${p * 6}px)` : undefined };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
const dissolveZoom = (): TransitionPresentation<Record<string, unknown>> => ({ component: DissolveZoom, props: {} });

/** Whip pan: fast horizontal slide with motion blur — for punchy, fast-paced edits. */
const Whip: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({ children, presentationDirection, presentationProgress }) => {
  const { width } = useVideoConfig();
  const p = Easing.inOut(Easing.cubic)(presentationProgress);
  const entering = presentationDirection === "entering";
  const x = entering ? (1 - p) * width : -p * width;
  const blur = Math.sin(p * Math.PI) * 22;
  return <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};
const whip = (): TransitionPresentation<Record<string, unknown>> => ({ component: Whip, props: {} });

const ShotOverlays: React.FC<{ shot: Shot; platform: Story["platform"] }> = ({ shot, platform }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {shot.overlays.map((o, i) => {
      switch (o.type) {
        case "counter":
          return <Counter key={i} {...o} />;
        case "stamp":
          return <Stamp key={i} {...o} />;
        case "float":
          return <FloatWords key={i} words={o.words} />;
        case "question":
          return <Question key={i} {...o} />;
        case "ring":
          return <Ring key={i} {...o} />;
        case "quote":
          return <Quote key={i} {...o} />;
        case "caption":
          return <Caption key={i} {...o} />;
        case "cta":
          return <CtaButton key={i} {...o} platform={platform} />;
        case "title":
          return <Title key={i} {...o} />;
      }
    })}
    <Pill pills={shot.pills} dur={shot.durationSec} />
  </AbsoluteFill>
);

/** Plain crossfade (theme "movies": the backdrop is shared, so only the content changes). */
const Fade: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({ children, presentationDirection, presentationProgress }) => (
  <AbsoluteFill style={{ opacity: presentationDirection === "entering" ? presentationProgress : 1 }}>{children}</AbsoluteFill>
);
const fade = (): TransitionPresentation<Record<string, unknown>> => ({ component: Fade, props: {} });

const presentationFor = (kind: string) => (kind === "mswipe" ? msWipe() : kind === "msflash" ? msFlash() : kind === "fade" ? fade() : kind === "whip" ? whip() : kind === "smoke" ? smoke() : kind === "shutter" ? shutter() : kind === "flash" ? flashCut() : dissolveZoom());

function existing(path?: string): string | null {
  if (!path) return null;
  const clean = path.replace(/^\/+/, "");
  return getStaticFiles().some((f) => f.name === clean) ? clean : null;
}

export const StoryEpisode: React.FC<Story> = (story) => {
  const { fps } = useVideoConfig();
  const tr = Math.round(story.transitionSec * fps);
  const total = Math.round(storyDurationSec(story) * fps);
  const starts = shotStarts(story);
  const narration = existing(story.audio.narration);
  const bgm = existing(story.audio.bgm);
  const whoosh = existing(story.audio.sfx.transition);
  const chime = existing(story.audio.sfx.reveal);
  const pop = existing(story.audio.sfx.pop);

  // voice activity at a given frame (0..1); falls back to "always speaking" when only a narration file exists
  const env = story.audio.voiceEnv;
  const speechAt = (f: number) => (env && env.length ? env[Math.max(0, Math.min(env.length - 1, Math.round(f)))] : narration ? 1 : 0);
  const duckGain = Math.pow(10, story.audio.duckDb / 20);
  // shots that play a clip with its own sound (props.clipAt + props.clipLen): the music fades out under the clip
  const clipWindows = story.shots.flatMap((sh, i) => (typeof sh.props.clipAt === "number" && typeof sh.props.clipLen === "number" ? [[(starts[i] + sh.props.clipAt) * fps, (starts[i] + sh.props.clipAt + sh.props.clipLen) * fps]] : []));
  const clipGain = (f: number) => clipWindows.reduce((g, [a, z]) => Math.min(g, interpolate(f, [a - 0.5 * fps, a, z - 0.2 * fps, z + 0.6 * fps], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 1);

  const doom = story.theme === "doomsday";
  const movies = story.theme === "movies";
  const cues: { at: number; src: string; vol: number }[] = [];
  story.shots.forEach((sh, i) => {
    // explicit cues (shot.sfx): the only engine cues in the doomsday theme, so no sound repeats by default
    sh.sfx.forEach((c) => {
      const src = existing(c.src);
      if (src) cues.push({ at: Math.max(0, starts[i] + c.at), src, vol: c.vol ?? story.audio.sfx.volume });
    });
    if (doom) return;
    if (i > 0 && whoosh) cues.push({ at: starts[i] - 0.1, src: whoosh, vol: story.audio.sfx.volume * 0.8 });
    // a pop on every montage beat (scenes that take props.beats)
    const beats = Array.isArray(sh.props.beats) ? (sh.props.beats as unknown[]).length : 0;
    const beatTimes = Array.isArray(sh.props.beatTimes) && (sh.props.beatTimes as number[]).length === beats ? (sh.props.beatTimes as number[]) : null;
    if (pop && beats)
      for (let k = 0; k < beats; k++) cues.push({ at: starts[i] + (beatTimes ? beatTimes[k] : (k * sh.durationSec) / beats), src: pop, vol: story.audio.sfx.volume * 0.9 });
    if (pop && ["jackIntro", "jackSaying", "danishIntro", "jackMontage", "swirl", "dailyTopics", "threeCards", "mascotLogo", "mascotOutro", "versus", "clubTitle", "leagueCards", "mascotSpot", "memeHook", "legendsLineup", "legendsGrid", "jackMock", "chayaHook", "posterCard", "verdictCard", "chayaOutro", "rsOutro"].includes(sh.scene)) cues.push({ at: starts[i] + 0.3, src: pop, vol: story.audio.sfx.volume * 0.8 });
    if (chime)
      sh.overlays.forEach((o) => {
        if (o.type === "stamp" || o.type === "quote" || o.type === "cta") cues.push({ at: starts[i] + o.at, src: chime, vol: story.audio.sfx.volume * 0.7 });
        if (o.type === "counter") cues.push({ at: starts[i] + o.at + (o.len ?? 1.6), src: chime, vol: story.audio.sfx.volume * 0.7 });
      });
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {movies && <MsBackdrop season={story.season} />}
      <TransitionSeries>
        {story.shots.flatMap((sh, i) => {
          const Scene = SCENE_COMPONENTS[sh.scene];
          const seq = (
            <TransitionSeries.Sequence key={`s${i}`} durationInFrames={Math.round(sh.durationSec * fps)} name={`${i + 1} · ${sh.scene}`}>
              <Scene dur={sh.durationSec} props={movies ? { ...sh.props, platform: story.platform } : sh.props} />
              <ShotOverlays shot={sh} platform={story.platform} />
            </TransitionSeries.Sequence>
          );
          return i === 0
            ? [seq]
            : [<TransitionSeries.Transition key={`t${i}`} timing={linearTiming({ durationInFrames: tr })} presentation={presentationFor(sh.transition ?? story.transition)} />, seq];
        })}
      </TransitionSeries>
      {story.series &&
        story.shots.map((sh, i) =>
          sh.props.chrome === false ? null : (
            <Sequence key={`c${i}`} from={Math.round(starts[i] * fps) + (i === 0 ? 0 : Math.round(tr / 2))} durationInFrames={Math.round((sh.durationSec - (i === story.shots.length - 1 ? 0 : story.transitionSec)) * fps)} name="series chrome">
              <Chrome day={story.series!.day} total={story.series!.total} tag={story.series!.tag} title={story.series!.title} films={story.series!.films} film={typeof sh.props.film === "number" ? sh.props.film : undefined} chapter={typeof sh.props.chapter === "string" ? sh.props.chapter : undefined} chapterN={typeof sh.props.chapterN === "number" ? sh.props.chapterN : undefined} chapterTotal={typeof sh.props.chapterTotal === "number" ? sh.props.chapterTotal : undefined} at={i === 0 || story.shots[i - 1].props.chrome === false ? 0.45 : -1} />
            </Sequence>
          ),
        )}
      {doom && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {/* doomsday grade: cold green lift in the highlights, crushed green-black shadows, heavy vignette */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,200,150,0.07) 0%, rgba(40,110,80,0.03) 45%, rgba(0,26,16,0.2) 100%)", mixBlendMode: "soft-light" }} />
          <AbsoluteFill style={{ background: "radial-gradient(100% 72% at 50% 46%, transparent 52%, rgba(0,3,2,0.62) 100%)" }} />
        </AbsoluteFill>
      )}
      {story.grade && !doom && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {/* shared film grade: warm highlights, teal-leaning shadows, light leak, vignette */}
          <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(255,170,90,${0.1 * story.grade.warm}) 0%, rgba(255,190,120,${0.04 * story.grade.warm}) 45%, rgba(20,60,80,${0.12 * story.grade.warm}) 100%)`, mixBlendMode: "soft-light" }} />
          <LightLeak strength={story.grade.leak} />
          <AbsoluteFill style={{ background: `radial-gradient(95% 70% at 50% 48%, transparent 50%, rgba(8,5,3,${0.6 * story.grade.vignette}) 100%)` }} />
        </AbsoluteFill>
      )}
      {!movies && <Grain />}

      {narration && (
        <Sequence from={Math.max(0, Math.round(story.audio.narrationOffsetSec * fps))} name="narration">
          <Audio src={staticFile(narration)} />
        </Sequence>
      )}
      {bgm && (
        <Audio
          src={staticFile(bgm)}
          loop
          volume={(f) => {
            // with a voice envelope the music dips only while words are spoken and swells back between lines
            const base = env ? story.audio.bgmVolume * (1 - (1 - duckGain) * speechAt(f)) : narration ? story.audio.bgmDuckedVolume : story.audio.bgmVolume;
            return base * clipGain(f) * interpolate(f, [0, fps, total - 2 * fps, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          }}
        />
      )}
      {cues.map((c) => ({ ...c, vol: c.vol * (env && speechAt(c.at * fps) > 0.5 ? 0.7 : 1) })).map((c, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(c.at * fps))} durationInFrames={3 * fps} name="sfx">
          <Audio src={staticFile(c.src)} volume={c.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
