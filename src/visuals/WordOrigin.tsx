import React from "react";
import { GlowText } from "../components/Text";
import type { VisualOf } from "../data/schema";
import { revealStyle } from "../lib/gsap";
import { FACT_BEATS as B } from "../lib/timeline";
import { fonts, theme } from "../theme";
import { BAND, prog, useSec } from "./common";

const CERTAINTY = {
  direct: { ml: "നേരിട്ട് കടമെടുത്തത്", color: theme.green },
  via: { ml: "ഇടനില ഭാഷകൾ വഴി", color: theme.gold },
  uncertain: { ml: "ഉറവിടം ഉറപ്പില്ല", color: theme.amber },
} as const;

/**
 * Word-origin treatment: source word → pathway chain (one chip per language,
 * lighting up in order) → the Malayalam word lands with a glow.
 */
export const WordOrigin: React.FC<{ v: VisualOf<"wordOrigin"> }> = ({ v }) => {
  const { t } = useSec();
  const orig = prog(t, B.visual - 0.3, 0.9);
  const steps = v.pathway.length;
  const stepGap = (B.payoff - B.visual - 0.2) / steps;
  const ml = prog(t, B.payoff, 1.0);
  const glow = prog(t, B.payoff + 0.2, 0.5) * (1 - 0.4 * prog(t, B.payoff + 0.8, 1.4, "inOut"));
  const sweep = prog(t, B.payoff + 0.3, 1.3, "inOut");
  const meta = prog(t, B.payoff + 0.7, 0.6);

  return (
    <div style={{ position: "absolute", top: BAND.top - 10, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* Source word */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 26, ...revealStyle(orig, { y: 24, blur: 14 }) }}>
        <span style={{ fontFamily: fonts.latinSerif, fontStyle: "italic", fontSize: 96, color: theme.cream, textShadow: "0 4px 26px rgba(0,0,0,0.8)" }}>
          {v.original}
        </span>
        {v.originalScript && (
          <span style={{ fontFamily: fonts.script, fontSize: 64, fontWeight: 700, color: theme.creamDim }}>{v.originalScript}</span>
        )}
      </div>

      {/* Pathway chain */}
      <div style={{ marginTop: 34, display: "flex", alignItems: "center", flexWrap: "wrap", justifyContent: "center", rowGap: 14, padding: "0 50px" }}>
        {v.pathway.map((step, i) => {
          const p = prog(t, B.visual + 0.1 + i * stepGap, 0.55);
          const last = i === steps - 1;
          const lit = prog(t, B.visual + 0.1 + (i + 1) * stepGap, 0.3);
          return (
            <React.Fragment key={i}>
              {i > 0 && (
                <svg width={56} height={24} style={{ opacity: p, margin: "0 6px" }}>
                  <line x1={4} y1={12} x2={4 + 40 * p} y2={12} stroke={theme.gold} strokeWidth={2.5} />
                  <path d="M40 5 L50 12 L40 19" fill="none" stroke={theme.gold} strokeWidth={2.5} opacity={p > 0.9 ? 1 : 0} />
                </svg>
              )}
              <div
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  border: `1.5px solid ${last ? theme.goldBright : `rgba(212,168,75,${0.3 + 0.4 * (1 - lit)})`}`,
                  background: last ? "rgba(212,168,75,0.16)" : "rgba(14,20,17,0.82)",
                  boxShadow: `0 0 ${24 * (1 - lit) * p}px rgba(212,168,75,0.45)`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  ...revealStyle(p, { y: 12, blur: 8 }),
                }}
              >
                <span style={{ fontFamily: fonts.ml, fontWeight: 600, fontSize: 31, color: last ? theme.goldBright : theme.cream }}>{step.langMl}</span>
                {step.form && <span style={{ fontFamily: fonts.script, fontSize: 25, color: theme.creamDim, marginTop: -2 }}>{step.form}</span>}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* The Malayalam word */}
      <div style={{ position: "relative", marginTop: 26 }}>
        <div
          style={{
            position: "absolute",
            left: -260,
            right: -260,
            top: -60,
            bottom: -60,
            background: "radial-gradient(closest-side, rgba(6,9,7,0.85), rgba(6,9,7,0))",
            opacity: ml,
          }}
        />
        <GlowText
          intensity={glow}
          style={{ position: "relative", fontFamily: fonts.mlDisplay, fontWeight: 800, fontSize: 210, lineHeight: 1.15, ...revealStyle(ml, { y: 40, blur: 22, scale: 0.12 }) }}
        >
          <span
            style={{
              backgroundImage: `linear-gradient(100deg, ${theme.gold} 0%, ${theme.goldBright} ${sweep * 100 - 14}%, #FFF3D6 ${sweep * 100}%, ${theme.goldBright} ${sweep * 100 + 14}%, ${theme.gold} 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {v.malayalam}
          </span>
        </GlowText>
      </div>

      <div style={{ display: "flex", gap: 22, alignItems: "center", marginTop: 2, ...revealStyle(meta, { y: 12, blur: 6 }) }}>
        <span style={{ fontFamily: fonts.latin, fontSize: 30, letterSpacing: "0.22em", color: theme.green, textTransform: "uppercase" }}>{v.meaning}</span>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: theme.goldDim }} />
        <span style={{ fontFamily: fonts.ml, fontSize: 28, fontWeight: 500, color: CERTAINTY[v.certainty].color }}>{CERTAINTY[v.certainty].ml}</span>
      </div>
    </div>
  );
};
