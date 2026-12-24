import React from "react";
import { AbsoluteFill } from "remotion";
import { Chip, RevealWords } from "../components/Text";
import { CATEGORIES, toLines, type Fact as FactData } from "../data/schema";
import { revealStyle } from "../lib/gsap";
import { FACT_BEATS as B } from "../lib/timeline";
import { fonts, theme } from "../theme";
import { prog, useSec } from "../visuals/common";
import { Compare, Glyphs, Illustration, MapTag, Stat, Timeline } from "../visuals/Others";
import { WordOrigin } from "../visuals/WordOrigin";

const CERTAINTY_BADGE = {
  established: null,
  debated: "തർക്കവിഷയം",
  tradition: "പാരമ്പര്യ കഥ",
} as const;

/** Picks the visual treatment for a fact. Add new types here + in schema.ts. */
const Visual: React.FC<{ fact: FactData }> = ({ fact }) => {
  const v = fact.visual;
  switch (v.type) {
    case "wordOrigin":
      return <WordOrigin v={v} />;
    case "map":
      return <MapTag v={v} />;
    case "timeline":
      return <Timeline v={v} />;
    case "stat":
      return <Stat v={v} />;
    case "compare":
      return <Compare v={v} />;
    case "glyphs":
      return <Glyphs v={v} />;
    case "illustration":
      return <Illustration v={v} />;
  }
};

/**
 * The shared transition between facts: a gold light sweep with the fact
 * number. Identical every time so the episode has a consistent rhythm.
 */
const FactTransition: React.FC<{ number: number }> = ({ number }) => {
  const { t } = useSec();
  if (t > B.transition + 0.1) return null;
  const veil = 0.6 * (1 - prog(t, 0.05, 0.65, "inOut"));
  const sweep = prog(t, 0, 0.7, "inOut");
  const num = prog(t, 0, 0.25) * (1 - prog(t, 0.45, 0.35));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(5,7,6,${veil})` }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: -200 + sweep * 2320,
          height: 180,
          background: "linear-gradient(180deg, transparent, rgba(240,203,116,0.10) 45%, rgba(255,240,200,0.32) 50%, rgba(240,203,116,0.10) 55%, transparent)",
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: fonts.ml,
            fontWeight: 800,
            fontSize: 300,
            color: theme.goldBright,
            opacity: num * 0.9,
            filter: `blur(${(1 - num) * 12}px)`,
            transform: `scale(${1.15 - 0.15 * num})`,
            textShadow: "0 0 60px rgba(240,203,116,0.5)",
          }}
        >
          {String(number).padStart(2, "0")}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Fact: React.FC<{ fact: FactData; index: number; count: number }> = ({ fact, index, count }) => {
  const { t, dur } = useSec();
  const exit = prog(t, dur - B.exitLead, B.exitLead, "inOut");
  const chip = prog(t, B.chip, 0.6);
  const badge = CERTAINTY_BADGE[fact.certainty];
  const headLines = toLines(fact.headlineMl);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: 1 - exit,
          filter: exit > 0.001 ? `blur(${exit * 12}px)` : undefined,
          transform: `translateY(${-exit * 26}px)`,
        }}
      >
        {/* Header: number · category · certainty */}
        <div style={{ position: "absolute", top: 190, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 16, ...revealStyle(chip, { y: 10, blur: 6 }) }}>
          <span style={{ fontFamily: fonts.latin, fontSize: 28, letterSpacing: "0.25em", color: theme.creamDim }}>
            {String(index + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}
          </span>
          <Chip style={{ fontSize: 30, padding: "8px 24px" }}>{CATEGORIES[fact.category]}</Chip>
          {badge && (
            <Chip style={{ fontSize: 28, padding: "8px 22px", color: theme.amber, border: `1.5px solid rgba(227,155,76,0.5)` }}>{badge}</Chip>
          )}
        </div>

        {/* Headline */}
        <div style={{ position: "absolute", top: 280, width: "100%", padding: "0 64px", display: "flex", flexDirection: "column", gap: 0 }}>
          {headLines.map((line, i) => (
            <RevealWords
              key={i}
              text={line}
              start={B.headline + i * 0.3}
              stagger={0.07}
              style={{
                fontFamily: fonts.mlDisplay,
                fontWeight: 750,
                fontSize: headLines.length > 1 ? 70 : 78,
                lineHeight: 1.28,
                color: theme.cream,
                textShadow: "0 3px 24px rgba(0,0,0,0.75)",
              }}
            />
          ))}
        </div>

        <Visual fact={fact} />

        {/* Body */}
        <div style={{ position: "absolute", top: 1300, width: "100%", padding: "0 70px", display: "flex", flexDirection: "column", gap: 2 }}>
          {toLines(fact.bodyMl).map((line, i) => (
            <RevealWords
              key={i}
              text={line}
              start={B.body + i * 0.4}
              stagger={0.055}
              style={{ fontFamily: fonts.ml, fontWeight: 400, fontSize: 43, lineHeight: 1.45, color: theme.cream, textShadow: "0 2px 16px rgba(0,0,0,0.85)" }}
            />
          ))}
        </div>
      </AbsoluteFill>
      <FactTransition number={index + 1} />
    </AbsoluteFill>
  );
};
