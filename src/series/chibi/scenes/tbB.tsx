import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { Bike, BOB, BUCKY, Drone, GHOST, RED_GUARDIAN, SENTRY, TASKMASTER, Van, VOID, VOID_C, WALKER, YELENA } from "../castTB";
import { Dust, Glow, SpeedLines } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { smooth } from "../rig";
import { Cam } from "../sets";
import { DarkCity, Desert, Vault } from "../setsTB";
import { W } from "../tbTimes";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { pop, tag, walking } from "./lokiS2a";
import { useOTt } from "./tbA";

/* ── 9. Bob: a mysterious, normal-looking guy ── */
export const BobT: React.FC = () => {
  const { t, at } = useOTt("bob");
  const IN = W.bob + 0.1;
  const slide = smooth(c01((t - IN) / 0.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Vault t={t} open={1} />
        {[YELENA, WALKER, GHOST].map((w, i) => (
          <Actor key={i} who={w} x={130 + i * 170} y={FRONT - 60} s={0.8} pose={t > IN + 0.6 ? "stand" : "punch"} eyes={t > IN + 0.6 ? "side" : "angry"} mouth="flat" t={t} seed={i} gaze={0.8} opacity={w === GHOST ? 0.75 : 1} />
        ))}
        <Actor who={BOB} x={1240 - 420 * slide} y={FRONT - 60} s={1.05} pose={t > IN + 0.6 ? "wave" : walking(t, 1)} eyes="happy" mouth="grin" t={t} seed={7} flip />
      </Cam>
      {tag(t, IN + 0.5, "BOB 👋", 820, 820, "#A8C8D8", INK, 5, 86)}
      {tag(t, W.normal, "JUST A NORMAL GUY…?", 540, 320, "#fff", INK, -3, 70)}
      <Sfx at={at(IN)} src={S("squeak")} vol={0.3} />
      <Sfx at={at(IN + 0.6)} src={S("boing")} vol={0.3} />
      <Sfx at={at(W.normal)} src={S("crickets")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 10. but he has some special power ── */
export const PowerT: React.FC = () => {
  const { t, at } = useOTt("power");
  const P = W.power + 0.25;
  const glow = c01((t - P) / 0.3) * (0.7 + 0.3 * Math.sin(t * 14));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.6} oy={1250} x={shk(t, P, 6)}>
        <Vault t={t} open={1} />
        <Glow x={540} y={1050} r={320} color="255,216,74" k={glow} />
        <Actor who={BOB} x={540} y={FRONT - 60} s={1.1} pose="shrug" eyes={t > P ? "glow" : "normal"} mouth={t > P ? "o" : "smile"} t={t} seed={7} />
      </Cam>
      {tag(t, P + 0.15, "??? POWER ⚡", 540, 360, "#FFD84A", INK, -4, 84)}
      <Sfx at={at(P)} src={S("sparkle")} vol={0.35} />
      <Sfx at={at(P + 0.15)} src={S("magic")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 11–12. escape to New York via a desert highway… then a military attack ── */
export const EscapeT: React.FC = () => {
  const { t, at } = useOTt("escape");
  const ATK = W.attack;
  const booms = [ATK + 0.5, ATK + 1.4, ATK + 2.2];
  const crew = [YELENA, WALKER, RED_GUARDIAN, BOB];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450} x={booms.reduce((a, b) => a + shk(t, b, 10), 0)}>
        <Desert t={t} cam={t * 700} />
        <SpeedLines t={t} x={540} y={1150} dx={-1} dy={0} n={8} len={200} spread={500} color="rgba(255,255,255,0.6)" on={1} />
        <Svg><Van x={520} y={FRONT - 30} s={1.15} t={t} /></Svg>
        <Svg>
          {crew.map((w, i) => (
            <g key={i} transform={`translate(${380 + i * 85} ${FRONT - 225 + Math.sin(t * 20 + i) * 3})`}>
              <circle r={34} fill="#7AC8F2" stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </Svg>
        {crew.map((w, i) => (
          <Actor key={i} who={w} x={380 + i * 85} y={FRONT - 160} s={0.42} pose={t > ATK ? "flail" : i === 2 ? "cheer" : "stand"} eyes={t > ATK ? "shocked" : "happy"} mouth={t > ATK ? "o" : "smile"} t={t} seed={i} />
        ))}
        <Svg>{t > ATK - 0.3 && [0, 1, 2].map((i) => <Drone key={i} x={1250 - (t - ATK + 0.3) * 500 + i * 260} y={620 + i * 110} s={1.1} t={t} />)}</Svg>
        {booms.map((b, i) => (t > b && t < b + 0.7 ? <React.Fragment key={i}><Glow x={[300, 760, 520][i]} y={1180} r={30 + 180 * c01((t - b) / 0.2)} color="255,138,58" k={1 - c01((t - b) / 0.7)} /><Dust t={t} at={b} x={[300, 760, 520][i]} y={1300} /></React.Fragment> : null))}
      </Cam>
      {tag(t, W.escape + 0.2, "ESCAPE! → NEW YORK 🗽", 540, 320, "#fff", INK, -3, 70, ATK)}
      {tag(t, W.highway, "DESERT HIGHWAY 🌵", 540, 460, "#E8C88A", INK, 3, 62, ATK)}
      {tag(t, ATK + 0.1, "MILITARY ATTACK! 🚁", 540, 320, "#4A5240", "#fff", -3, 74)}
      <Sfx at={at(W.escape)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(W.escape + 0.3)} src={S("jet")} vol={0.15} />
      <Sfx at={at(ATK - 0.2)} src={S("riser")} vol={0.25} />
      {booms.map((b, i) => <Sfx key={i} at={at(b)} src={S(["explode", "pop", "dust"][i])} vol={0.3} />)}
    </AbsoluteFill>
  );
};

/* ── 13. Bucky arrives on a motorbike and joins ── */
export const BuckyT: React.FC = () => {
  const { t, at } = useOTt("bucky");
  const IN = W.bucky;
  const k = smooth(c01((t - IN) / 0.9));
  const bx = -300 + 760 * k;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Desert t={t} cam={t * 200} />
        {[YELENA, WALKER, RED_GUARDIAN, BOB].map((w, i) => (
          <Actor key={i} who={w} x={640 + i * 120} y={FRONT - 60} s={0.72} pose={t > IN + 1 ? "cheer" : "surrender"} eyes={t > IN + 1 ? "happy" : "shocked"} mouth={t > IN + 1 ? "grin" : "o"} t={t} seed={i} flip />
        ))}
        <Svg><Bike x={bx} y={FRONT - 10} s={1.1} t={t} /></Svg>
        <Actor who={BUCKY} x={bx - 10} y={FRONT - 120} s={0.9} pose={t > IN + 1 ? "wave" : "carry"} eyes="smug" mouth="smirk" t={t} seed={5} />
        {t < IN + 1 && <Dust t={t} at={IN + 0.2} x={bx - 140} y={FRONT} />}
      </Cam>
      {tag(t, IN + 0.9, "BUCKY JOINS 🏍️", 540, 340, "#2B3140", "#fff", -3, 84)}
      <Sfx at={at(IN - 0.1)} src={S("jet")} vol={0.3} />
      <Sfx at={at(IN + 0.9)} src={S("scratch")} vol={0.3} />
      <Sfx at={at(IN + 1.1)} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 14. they reach New York; there they learn Bob's real power ── */
export const NyT: React.FC = () => {
  const { t, at } = useOTt("ny");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450} x={-(t - W.ny) * 30}>
        <DarkCity t={t} cam={(t - W.ny) * 60} />
        {[YELENA, BUCKY, WALKER, RED_GUARDIAN, GHOST].map((w, i) => (
          <Actor key={i} who={w} x={120 + i * 150} y={FRONT - 60} s={0.72} pose={walking(t, 1.1)} eyes="normal" mouth="flat" t={t} seed={i} opacity={w === GHOST ? 0.75 : 1} />
        ))}
        <Actor who={BOB} x={870} y={FRONT - 60} s={0.85} pose={t > W.realPower ? "raiseR" : walking(t, 1.1)} eyes={t > W.realPower ? "glow" : "happy"} mouth="smile" t={t} seed={7} />
      </Cam>
      {tag(t, W.ny + 0.2, "NEW YORK 🗽", 540, 320, "#fff", INK, -3, 86)}
      {tag(t, W.realPower + 0.1, "BOB'S REAL POWER…", 540, 460, "#FFD84A", INK, 3, 66)}
      <Sfx at={at(W.ny)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(W.realPower)} src={S("riser")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 15. he's Sentry: Superman-level powers ── */
export const SentryT: React.FC = () => {
  const { t, at } = useOTt("sentry");
  const B = W.sentry;
  const up = smooth(c01((t - B - 0.3) / 0.8));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450} x={shk(t, B, 12)}>
        <DarkCity t={t} />
        <Glow x={540} y={1050 - 380 * up} r={420} color="255,226,154" k={c01((t - B) / 0.2)} />
        <Actor who={t > B ? SENTRY : BOB} x={540} y={FRONT - 60 - 380 * up} s={1.15} pose={t > B + 0.3 ? "fly" : "raiseR"} eyes={t > B ? "smug" : "shocked"} mouth="grin" t={t} seed={7} />
      </Cam>
      <FlashW t={t} at={B} len={0.3} k={0.8} color="#FFF3C8" />
      {tag(t, B + 0.2, "SENTRY ☀️", 540, 320, "#F2C040", INK, -4, 96)}
      {tag(t, W.superman, "SUPERMAN-LEVEL 💪", 540, 470, "#2A5AC8", "#fff", 3, 70)}
      <Sfx at={at(B)} src={S("cinehit")} vol={0.3} />
      <Sfx at={at(B + 0.3)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(W.superman)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 16. but there's a problem: the Void inside Bob ── */
export const VoidInT: React.FC = () => {
  const { t, at } = useOTt("voidIn");
  const V = W.voidW;
  const grow = smooth(c01((t - V) / 1.0));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <DarkCity t={t} dark={0.3 * grow} />
        <Svg>
          <ellipse cx={600} cy={FRONT - 40} rx={110 + 120 * grow} ry={26} fill={VOID_C} opacity={0.6} />
        </Svg>
        {grow > 0 && <Actor who={VOID} x={720} y={FRONT - 60} s={0.6 + 0.7 * grow} pose="roar" eyes="glow" mouth="flat" t={t} seed={9} opacity={0.4 + 0.6 * grow} />}
        <Actor who={BOB} x={400} y={FRONT - 60} s={1.0} pose={t > V ? "think" : "shrug"} eyes={t > V ? "sad" : "side"} mouth={t > V ? "wavy" : "flat"} t={t} seed={7} />
      </Cam>
      {tag(t, W.problem + 0.1, "PROBLEM ⚠️", 540, 320, "#E5333B", "#fff", -3, 80, V)}
      {tag(t, V + 0.3, "THE VOID ⚫", 540, 320, VOID_C, "#fff", 3, 90)}
      {tag(t, V + 0.8, "DANGEROUS PERSONALITY", 540, 470, "#fff", INK, -2, 56)}
      <Sfx at={at(W.problem)} src={S("tick")} vol={0.3} />
      <Sfx at={at(V)} src={S("rumble")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 17. if the Void takes over, it swallows everyone around into darkness ── */
export const SwallowT: React.FC = () => {
  const { t, at } = useOTt("swallow");
  const D = W.dark;
  const people = [0, 1, 2, 3, 4, 5];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450}>
        <DarkCity t={t} dark={0.3 + 0.5 * c01((t - W.swallow) / 3)} />
        <Actor who={VOID} x={540} y={FRONT - 120} s={1.2} pose="roar" eyes="glow" mouth="flat" t={t} seed={9} />
        {people.map((i) => {
          const gone = c01((t - (W.swallow + 0.4 + i * 0.45)) / 0.5);
          const x = 110 + i * 172;
          return (
            <Actor key={i} who={[YELENA, WALKER, GHOST, RED_GUARDIAN, BUCKY, TASKMASTER][i]} x={x + (540 - x) * gone * 0.4} y={FRONT + 40} s={0.6 * (1 - 0.4 * gone)} pose="flail" eyes="shocked" mouth="o" t={t} seed={i} opacity={1 - gone} tint={gone > 0.1 ? `brightness(${1 - 0.9 * gone})` : undefined} />
          );
        })}
      </Cam>
      {tag(t, W.swallow + 0.2, "SWALLOWS EVERYONE 😱", 540, 320, "#fff", INK, -3, 70)}
      {tag(t, D, "→ DARKNESS 🌑", 540, 460, VOID_C, "#fff", 3, 66)}
      {people.map((i) => <Sfx key={i} at={at(W.swallow + 0.4 + i * 0.45)} src={S(i % 2 ? "bloop" : "slidedown")} vol={0.2} />)}
    </AbsoluteFill>
  );
};
export { pop };
