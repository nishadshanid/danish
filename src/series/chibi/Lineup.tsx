import React from "react";
import { AbsoluteFill } from "remotion";
import "../../fonts";
import { useT } from "../../world25/Stage";
import { Actor } from "./Actor";
import { bow, hammer, repulsor, sceptre, shield, type CastId } from "./cast";
import type { HeldProp } from "./Puppet";
import type { PoseName } from "./rig";

/* Character sheet for the look test: every puppet with its default prop and a pose. */
type Row = { y: number; s: number; items: { who: CastId; pose?: PoseName; holdR?: HeldProp; holdL?: HeldProp; eyes?: "normal" | "angry" | "smug" | "happy"; mouth?: "smile" | "smirk" | "grin" | "flat" | "roar" }[] };
const ROWS: Row[] = [
  { y: 760, s: 0.82, items: [{ who: "ironman", pose: "point", holdR: repulsor }, { who: "cap", pose: "block", holdR: shield, eyes: "angry", mouth: "flat" }, { who: "thor", pose: "raiseR", holdR: hammer, mouth: "grin" }, { who: "hulk", pose: "roar", eyes: "angry", mouth: "roar" }] },
  { y: 1240, s: 0.8, items: [{ who: "widow", pose: "hips", mouth: "smirk" }, { who: "hawkeye", pose: "stand", holdL: bow, eyes: "angry", mouth: "flat" }, { who: "banner", pose: "shrug", mouth: "flat" }, { who: "tony", pose: "hips", eyes: "smug", mouth: "smirk" }] },
  { y: 1700, s: 0.7, items: [{ who: "loki", pose: "sceptre", holdR: sceptre, eyes: "smug", mouth: "smirk" }, { who: "fury", pose: "cross", eyes: "angry", mouth: "flat" }, { who: "coulson", pose: "wave", eyes: "happy", mouth: "grin" }, { who: "selvig", pose: "think" }, { who: "chitauri", pose: "punch" }] },
];

export const ChibiLineup: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#FBE9D7 0%,#F3D9E6 55%,#DCE4F5 100%)" }}>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 110, color: "#1E1B28", letterSpacing: 4 }}>THE AVENGERS · CAST</div>
      {ROWS.map((r, ri) =>
        r.items.map((it, i) => {
          const n = r.items.length;
          const x = 540 + (i - (n - 1) / 2) * (n > 4 ? 205 : 250);
          return (
            <React.Fragment key={`${ri}${i}`}>
              <Actor who={it.who} x={x} y={r.y} s={r.s} pose={it.pose} holdR={it.holdR} holdL={it.holdL} eyes={it.eyes} mouth={it.mouth} t={t} seed={ri * 5 + i} />
              <div style={{ position: "absolute", left: x - 120, width: 240, top: r.y + 18, textAlign: "center", fontFamily: "Bebas Neue", fontSize: 34, color: "#1E1B28", opacity: 0.75 }}>{it.who.toUpperCase()}</div>
            </React.Fragment>
          );
        }),
      )}
    </AbsoluteFill>
  );
};

/* Infinity War cast sheet */
import { gauntlet, hex, IW_CAST, mandala, stormbreaker } from "./castIW";
const IW_ROWS: { y: number; s: number; items: { who: keyof typeof IW_CAST; pose?: PoseName; holdR?: HeldProp; holdL?: HeldProp; eyes?: "normal" | "angry" | "smug" | "happy"; mouth?: "smile" | "smirk" | "grin" | "flat" | "roar" }[] }[] = [
  { y: 760, s: 0.7, items: [{ who: "thanos", pose: "raiseR", holdL: gauntlet(6, 0.6), eyes: "smug", mouth: "smirk" }, { who: "spidey", pose: "point" }, { who: "strange", pose: "block", holdR: mandala, eyes: "angry", mouth: "flat" }, { who: "thorIW", pose: "raiseR", holdR: stormbreaker, eyes: "angry", mouth: "grin" }] },
  { y: 1210, s: 0.72, items: [{ who: "starlord", pose: "hips", mouth: "smirk" }, { who: "gamora", pose: "cross", mouth: "flat" }, { who: "rocket", pose: "hips", eyes: "smug", mouth: "smirk" }, { who: "groot", pose: "wave", eyes: "happy" }, { who: "wanda", pose: "point", holdR: hex, eyes: "angry", mouth: "flat" }] },
  { y: 1660, s: 0.64, items: [{ who: "vision", pose: "stand" }, { who: "panther", pose: "cross" }, { who: "bucky", pose: "hips", mouth: "flat" }, { who: "capIW", pose: "hips", eyes: "angry", mouth: "flat" }, { who: "widowIW", pose: "hips", mouth: "smirk" }, { who: "outrider", pose: "punch", mouth: "flat" }] },
];
export const ChibiLineupIW: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#2A1F4E 0%,#5A3E8A 55%,#E9A0A6 100%)" }}>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 100, color: "#fff", letterSpacing: 4 }}>INFINITY WAR · CAST</div>
      {IW_ROWS.map((r, ri) =>
        r.items.map((it, i) => {
          const n = r.items.length;
          const x = 540 + (i - (n - 1) / 2) * (n > 5 ? 170 : n > 4 ? 205 : 250);
          return (
            <React.Fragment key={`${ri}${i}`}>
              <Actor who={IW_CAST[it.who]} x={x} y={r.y} s={r.s} pose={it.pose} holdR={it.holdR} holdL={it.holdL} eyes={it.eyes} mouth={it.mouth} t={t} seed={ri * 5 + i} />
              <div style={{ position: "absolute", left: x - 120, width: 240, top: r.y + 18, textAlign: "center", fontFamily: "Bebas Neue", fontSize: 32, color: "#fff", opacity: 0.85 }}>{it.who.toUpperCase()}</div>
            </React.Fragment>
          );
        }),
      )}
    </AbsoluteFill>
  );
};

/* Endgame cast sheet */
import { EG_CAST, nanoGauntlet, brokenShield } from "./castEG";
const EG_ROWS: { y: number; s: number; items: { who: keyof typeof EG_CAST; pose?: PoseName; holdR?: HeldProp; holdL?: HeldProp; eyes?: "normal" | "angry" | "smug" | "happy"; mouth?: "smile" | "smirk" | "grin" | "flat" }[] }[] = [
  { y: 760, s: 0.72, items: [{ who: "cmarvel", pose: "punch", eyes: "angry", mouth: "flat" }, { who: "nebula", pose: "cross", eyes: "angry", mouth: "flat" }, { who: "antman", pose: "shrug", mouth: "grin" }, { who: "ronin", pose: "stand", eyes: "angry", mouth: "flat" }] },
  { y: 1210, s: 0.72, items: [{ who: "fatthor", pose: "hips", mouth: "grin" }, { who: "smarthulk", pose: "wave", holdR: nanoGauntlet(6, 0.5), eyes: "happy", mouth: "grin" }, { who: "warmachine", pose: "point" }, { who: "oldcap", pose: "stand", eyes: "happy" }] },
  { y: 1660, s: 0.66, items: [{ who: "sam", pose: "hips", mouth: "smile" }, { who: "rescue", pose: "point" }, { who: "morgan", pose: "wave", eyes: "happy", mouth: "grin" }, { who: "capQ", pose: "block", holdR: brokenShield, eyes: "angry", mouth: "flat" }, { who: "tonyQ", pose: "hips", eyes: "smug", mouth: "smirk" }, { who: "widowQ", pose: "hips" }] },
];
export const ChibiLineupEG: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1E2A4E 0%,#3E5C9A 55%,#F2C48A 100%)" }}>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 100, color: "#fff", letterSpacing: 4 }}>ENDGAME · CAST</div>
      {EG_ROWS.map((r, ri) =>
        r.items.map((it, i) => {
          const n = r.items.length;
          const x = 540 + (i - (n - 1) / 2) * (n > 5 ? 170 : n > 4 ? 205 : 250);
          return (
            <React.Fragment key={`${ri}${i}`}>
              <Actor who={EG_CAST[it.who]} x={x} y={r.y} s={r.s} pose={it.pose} holdR={it.holdR} holdL={it.holdL} eyes={it.eyes} mouth={it.mouth} t={t} seed={ri * 5 + i} />
              <div style={{ position: "absolute", left: x - 120, width: 240, top: r.y + 18, textAlign: "center", fontFamily: "Bebas Neue", fontSize: 32, color: "#fff", opacity: 0.85 }}>{it.who.toUpperCase()}</div>
            </React.Fragment>
          );
        }),
      )}
    </AbsoluteFill>
  );
};
