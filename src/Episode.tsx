import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Background, Grain, Vignette } from "./components/Background";
import { FloatingLetters } from "./components/FloatingLetters";
import { MapStage } from "./components/MapStage";
import type { Episode as EpisodeData } from "./data/schema";
import "./fonts";
import { makeMapStateFn } from "./lib/camera";
import { buildTimeline, FACT_BEATS, totalFrames } from "./lib/timeline";
import { Closing } from "./scenes/Closing";
import { Fact } from "./scenes/Fact";
import { Hook } from "./scenes/Hook";

/** Returns the path if the file exists in /public, else null (missing audio never breaks a render). */
function existing(path?: string): string | null {
  if (!path) return null;
  const clean = path.replace(/^\/+/, "");
  return getStaticFiles().some((f) => f.name === clean) ? clean : null;
}

export const Episode: React.FC<EpisodeData> = (ep) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slots = useMemo(() => buildTimeline(ep, fps), [ep, fps]);
  const total = totalFrames(slots);
  const mapStateAt = useMemo(() => makeMapStateFn(ep, slots, fps), [ep, slots, fps]);
  const mapState = mapStateAt(frame);

  const narration = existing(ep.audio.narration);
  const bgm = existing(ep.audio.bgm);
  const sfx = {
    transition: existing(ep.audio.sfx.transition),
    reveal: existing(ep.audio.sfx.reveal),
    tick: existing(ep.audio.sfx.tick),
  };
  const offset = Math.round(ep.audio.narrationOffsetSec * fps);
  const at = (sec: number) => Math.round(sec * fps);

  // Sound-effect cue list, derived from the same beats the visuals use.
  const cues: { from: number; src: string; vol: number }[] = [];
  slots.forEach((s) => {
    if (s.kind === "hook") return;
    if (sfx.transition) cues.push({ from: s.from - 4, src: sfx.transition, vol: ep.audio.sfx.volume });
    if (s.kind !== "fact") return;
    const v = ep.facts[s.index].visual;
    if (sfx.reveal) cues.push({ from: s.from + at(FACT_BEATS.payoff), src: sfx.reveal, vol: ep.audio.sfx.volume * 0.8 });
    if (sfx.tick && v.type === "timeline") {
      const n = v.events.length;
      v.events.forEach((_, i) =>
        cues.push({
          from: s.from + at(FACT_BEATS.visual + (FACT_BEATS.payoff - FACT_BEATS.visual + 0.4) * (n > 1 ? i / (n - 1) : 0) - 0.1),
          src: sfx.tick!,
          vol: ep.audio.sfx.volume * 0.7,
        }),
      );
    }
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#070908" }}>
      <Background />
      <MapStage state={mapState} />
      <FloatingLetters count={14} opacity={0.35} seed="global" />
      <Vignette />

      {slots.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.duration} name={s.kind === "fact" ? `fact ${s.index + 1} · ${ep.facts[s.index].visual.type}` : s.kind}>
          {s.kind === "hook" && <Hook ep={ep} />}
          {s.kind === "fact" && <Fact fact={ep.facts[s.index]} index={s.index} count={ep.facts.length} />}
          {s.kind === "closing" && <Closing ep={ep} />}
        </Sequence>
      ))}

      <Grain />

      {/* ── Audio: all optional; files missing from /public are skipped ── */}
      {narration && (
        <Sequence from={Math.max(0, offset)} name="narration">
          <Audio src={staticFile(narration)} startFrom={Math.max(0, -offset)} />
        </Sequence>
      )}
      {bgm && (
        <Audio
          src={staticFile(bgm)}
          loop
          volume={(f) => {
            const base = narration ? ep.audio.bgmDuckedVolume : ep.audio.bgmVolume;
            const fadeIn = interpolate(f, [0, fps], [0, 1], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [total - 2 * fps, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return base * fadeIn * fadeOut;
          }}
        />
      )}
      {cues.map((c, i) => (
        <Sequence key={`sfx${i}`} from={Math.max(0, c.from)} durationInFrames={3 * fps} name="sfx">
          <Audio src={staticFile(c.src)} volume={c.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
