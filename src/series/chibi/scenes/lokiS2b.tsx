import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { dagger, HWR, LOKI_TVA, MINUTEMAN, MissMinutes, MOBIUS, RENSLAYER, SYLVIE, SYLVIE_HOOD, TimeDoor } from "../castLoki";
import { B15, OB, spatula, SYLVIE_MCD, TIMELY } from "../castLoki2";
import { Bubble, Burst, Glow, PlaceTag } from "../fx";
import { Svg } from "../props";
import { INK, type Eyes, type HeldProp, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth } from "../rig";
import { Cam } from "../sets";
import { TVAOffice, TVA_AMBER } from "../setsLoki";
import { BurgerJoint, Fair1893, Loom, LOOM_GOLD, LOOM_GREEN, LoomSet } from "../setsLoki2";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { Words } from "./loki1";
import { big, pop, Spag, tag, useOT2, walking } from "./lokiS2a";

const burger: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 30})`}>
    <ellipse cx={0} cy={-16} rx={42} ry={22} fill="#D8963E" stroke={INK} strokeWidth={4} />
    <rect x={-44} y={-10} width={88} height={13} rx={5} fill="#5A3020" stroke={INK} strokeWidth={4} />
    <path d="M-44,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 22,0" stroke="#6AB84A" strokeWidth={6} fill="none" />
    <path d="M-42,8 L42,8 Q42,26 0,26 Q-42,26 -42,8 Z" fill="#E8A04E" stroke={INK} strokeWidth={4} />
  </g>
);

/* ── 6. Where's Sylvie? 1982 Oklahoma, flipping burgers after opening the multiverse ── */
export const SylvieL2: React.FC = () => {
  const { t, at } = useOT2("sylvie");
  const WHERE = 39.0, MCD = 40.2, OPEN = 44.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {t < MCD ? (
        <AbsoluteFill style={{ background: "#10241C" }}>
          <Svg>
            <circle cx={540} cy={900} r={260 * pop(t, WHERE)} fill="#1E3A2C" stroke={INK} strokeWidth={8} />
            <g transform={`translate(540 1020) scale(${pop(t, WHERE) * 1.6})`}>
              <HeadIcon who={SYLVIE_HOOD} s={1} t={t} />
            </g>
            <text x={540} y={1330} textAnchor="middle" fontFamily="Bebas Neue" fontSize={190} fill="#F2F2F2" stroke={INK} strokeWidth={6} opacity={c01((t - WHERE - 0.2) / 0.2)}>?</text>
          </Svg>
          <Words t={t} at={WHERE} x={540} y={420} text="WHERE'S SYLVIE? 🔍" size={96} color={LOOM_GOLD} />
        </AbsoluteFill>
      ) : (
        <Cam z={1.25} oy={1420}>
          <BurgerJoint t={t}>
            <Actor who={SYLVIE_MCD} x={560} y={FRONT - 90} s={1.35} pose={poseAt(t, [[MCD, "stand"], [MCD + 0.5, "raiseR"], [OPEN, "shrug"], [OPEN + 1, "raiseR"]])} eyes={pick<Eyes>(t, [[MCD, "normal"], [OPEN, "smug"]])} mouth={pick<Mouth>(t, [[MCD, "flat"], [OPEN, "smirk"]])} gaze={0} t={t} seed={2} holdR={t > OPEN ? burger : spatula} />
          </BurgerJoint>
          <Svg>
            {/* the counter front sits in front of her */}
            <rect x={-20} y={FRONT - 120} width={1120} height={50} fill="#F2F2F2" stroke={INK} strokeWidth={6} />
            <rect x={-20} y={FRONT - 70} width={1120} height={520} fill="#C8303A" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 120} y={FRONT - 70} width={60} height={520} fill="#B02830" />)}
          </Svg>
        </Cam>
      )}
      {t > MCD && <PlaceTag t={t} at={MCD + 0.2} until={OPEN - 0.1} text="OKLAHOMA · 1982" x={540} y={330} color={TVA_AMBER} />}
      {t > OPEN && (
        <div style={{ position: "absolute", left: 540, top: 380, transform: `translate(-50%,-50%) scale(${pop(t, OPEN + 0.2)}) rotate(-3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "8px 28px 2px", boxShadow: `8px 8px 0 ${INK}`, textAlign: "center", zIndex: 50 }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 58, color: "#7A7A7A", textDecoration: "line-through", lineHeight: 1 }}>MULTIVERSE OPENER</div>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 76, color: "#C8303A", lineHeight: 1 }}>BURGER SELLER 🍔</div>
        </div>
      )}
      <Sfx at={at(WHERE)} src={S("marimba")} vol={0.3} />
      <Sfx at={at(MCD)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(MCD + 0.5)} src={S("ding")} vol={0.25} />
      <Sfx at={at(OPEN + 0.2)} src={S("plop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 7. Renslayer + Miss Minutes hunt a He Who Remains variant: Victor Timely, Chicago ── */
export const RensL2: React.FC = () => {
  const { t, at } = useOT2("rens");
  const HUNT = 46.8, NAME = 50.85, CHI = 52.05;
  const poster = outC(c01((t - NAME) / 0.45));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3} oy={1450}>
        <TVAOffice t={t} dim={0.5} />
        <Actor who={RENSLAYER} x={260} y={FRONT + 40} s={1.15} pose={t > NAME ? "point" : "think"} eyes={t > NAME ? "smug" : "angry"} mouth={t > NAME ? "smirk" : "flat"} gaze={0.5} t={t} seed={1} />
        <Svg>
          <MissMinutes x={820} y={FRONT - 330} s={0.9} t={t} wave={t > NAME ? 1 : 0.2} wink={t > CHI + 0.6 && t < CHI + 0.9} />
          {t < NAME && (
            <g transform={`translate(${540 + Math.sin(t * 2) * 60} 760)`}>
              <circle r={90} fill="rgba(200,240,255,0.25)" stroke={INK} strokeWidth={10} />
              <line x1={64} y1={64} x2={140} y2={140} stroke={INK} strokeWidth={22} strokeLinecap="round" />
              <g transform="translate(0 40) scale(0.55)"><HeadIcon who={HWR} s={1} t={t} eyes="smug" mouth="smirk" /></g>
            </g>
          )}
          {poster > 0 && (
            <g transform={`translate(560 ${-400 + 1180 * poster}) rotate(${-4 + 6 * (1 - poster)})`}>
              <rect x={-190} y={-290} width={380} height={500} fill="#F2E2B8" stroke={INK} strokeWidth={8} />
              <text x={0} y={-215} textAnchor="middle" fontFamily="Bebas Neue" fontSize={88} fill="#7A2A2A">WANTED</text>
              <rect x={-120} y={-190} width={240} height={220} fill="#E2CC98" stroke={INK} strokeWidth={5} />
              <g transform="translate(0 -40)"><HeadIcon who={TIMELY} s={0.9} t={t} eyes="shocked" mouth="o" /></g>
              <text x={0} y={100} textAnchor="middle" fontFamily="Bebas Neue" fontSize={58} fill={INK}>VICTOR TIMELY</text>
              {t > CHI && <text x={0} y={170} textAnchor="middle" fontFamily="Bebas Neue" fontSize={52} fill="#7A2A2A" opacity={c01((t - CHI) / 0.2)}>CHICAGO · 1893</text>}
            </g>
          )}
        </Svg>
      </Cam>
      {t < NAME && tag(t, HUNT, "HUNTING A HE WHO REMAINS VARIANT", 540, 330, "#5A3A7A", "#fff", -3, 58)}
      <Sfx at={at(HUNT)} src={S("sting")} vol={0.25} />
      <Sfx at={at(NAME)} src={S("slidedown")} vol={0.35} />
      <Sfx at={at(CHI)} src={S("stick")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 8. Timely: shy scientist with He Who Remains's face; stage fright; Sylvie lunges, Loki blocks ── */
export const TimelyL2: React.FC = () => {
  const { t, at } = useOT2("timely");
  const SHY = 54.4, SAME = 56.85, FRIGHT = 58.7, SYL = 60.85, BLOCK = 62.4;
  const same = t > SAME && t < FRIGHT;
  const shake = t > FRIGHT ? Math.sin(t * 55) * 5 : 0;
  const sylX = t < SYL ? 1250 : 1250 - 460 * outC(c01((t - SYL) / 0.6));
  const lokX = t < BLOCK ? -200 : -200 + 580 * outC(c01((t - BLOCK) / 0.3));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {same ? (
        <AbsoluteFill style={{ background: "#2A2034" }}>
          <Svg>
            <g transform={`translate(290 1050) scale(${1.5 * pop(t, SAME)})`}><HeadIcon who={HWR} s={1} t={t} eyes="smug" mouth="smirk" /></g>
            <g transform={`translate(790 1050) scale(${1.5 * pop(t, SAME + 0.15)})`}><HeadIcon who={TIMELY} s={1} t={t} eyes="shocked" mouth="wavy" /></g>
            <text x={540} y={960} textAnchor="middle" fontFamily="Bebas Neue" fontSize={200} fill="#fff" stroke={INK} strokeWidth={8} opacity={c01((t - SAME - 0.3) / 0.2)}>=</text>
          </Svg>
          {tag(t, SAME + 0.3, "SAME FACE 😐", 540, 420, "#fff", INK, -3, 96)}
          {tag(t, SAME + 0.2, "HE WHO REMAINS", 290, 1400, "#5A3A7A", "#fff", -3, 54)}
          {tag(t, SAME + 0.35, "VICTOR TIMELY", 790, 1400, "#7A5A3A", "#fff", 3, 54)}
        </AbsoluteFill>
      ) : (
        <Cam z={1.3} oy={1440} x={shk(t, BLOCK + 0.15, 14)}>
          <Fair1893 t={t} />
          <Actor who={TIMELY} x={540 + shake} y={FRONT - 100} s={1.15} pose={poseAt(t, [[0, "stand"], [SHY, "think"], [FRIGHT, "surrender"], [SYL + 0.4, "flail"]])} eyes={pick<Eyes>(t, [[0, "normal"], [SHY, "side"], [FRIGHT, "shocked"]])} mouth={pick<Mouth>(t, [[0, "smile"], [SHY, "wavy"], [FRIGHT, "o"]])} gaze={0} t={t} seed={1} />
          {t > SYL && <Actor who={SYLVIE} x={sylX} y={FRONT + 40} s={1.1} pose={t < BLOCK + 0.2 ? "punchL" : "cross"} eyes="angry" mouth={t < BLOCK + 0.2 ? "teeth" : "frown"} gaze={-0.5} t={t} seed={2} holdL={dagger} />}
          {t > BLOCK && <Actor who={LOKI_TVA} x={lokX} y={FRONT + 60} s={1.1} pose="block" eyes="angry" mouth="teeth" gaze={0.4} t={t} seed={3} flip />}
          <Bubble t={t} at={FRIGHT + 0.3} until={SYL} x={760} y={FRONT - 640} tx={600} ty={FRONT - 420} r={66} icon="sweat" />
          <Burst t={t} at={BLOCK + 0.15} x={610} y={FRONT - 330} r={150} color={LOOM_GREEN} word="BLOCK!" />
        </Cam>
      )}
      {!same && t < SAME && tag(t, SHY + 0.2, "SHY SCIENTIST 🔬", 540, 330, "#fff", INK, -3, 82)}
      {!same && t > FRIGHT && t < SYL && tag(t, FRIGHT + 0.2, "STAGE FRIGHT 😰", 540, 330, TVA_AMBER, INK, 3, 88)}
      {!same && t > SYL && tag(t, SYL + 0.3, "SYLVIE: 🗡️", 540, 330, "#E5333B", "#fff", -3, 84, BLOCK - 0.1)}
      {!same && tag(t, BLOCK + 0.3, "LOKI: NOPE ✋", 540, 330, "#3FA052", "#fff", 3, 88)}
      <Sfx at={at(SHY)} src={S("blip")} vol={0.25} />
      <Sfx at={at(SAME)} src={S("whip")} vol={0.3} />
      <Sfx at={at(SAME + 0.3)} src={S("marimba")} vol={0.25} />
      <Sfx at={at(FRIGHT)} src={S("zipdown")} vol={0.3} />
      <Sfx at={at(SYL)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(BLOCK + 0.1)} src={S("clang")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 9. Timely comes to the TVA; the plan: fit a throughput multiplier to the Loom ── */
export const PlanL2: React.FC = () => {
  const { t, at } = useOT2("plan");
  const ARR = 63.5, PLAN = 65.45, MULT = 67.3, SIMPLE = 69.6;
  const board = outC(c01((t - PLAN) / 0.4));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3} oy={1450}>
        <TVAOffice t={t} />
        <Svg>
          <TimeDoor x={160} base={FRONT + 10} k={1 - c01((t - ARR - 1.0) / 0.3)} t={t} />
          {board > 0 && (
            <g transform={`translate(560 ${880 - 60 * (1 - board)})`} opacity={board}>
              <rect x={-300} y={-260} width={600} height={420} rx={10} fill="#1E4A8A" stroke={INK} strokeWidth={8} />
              {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-300} y1={-260 + i * 60} x2={300} y2={-260 + i * 60} stroke="#3A6AAA" strokeWidth={2} />)}
              <g stroke="#E8F2FF" strokeWidth={5} fill="none">
                <path d="M-220,120 L-200,-160 L-120,-160 L-100,120 Z" />
                <rect x={-180} y={-140} width={40} height={240} />
                {t > MULT && (
                  <>
                    <path d="M-100,-40 L40,-40" strokeDasharray="12 10" />
                    <rect x={40} y={-110} width={200} height={140} rx={14} />
                    <circle cx={140} cy={-40} r={40} />
                    <path d="M120,-60 L160,-20 M160,-60 L120,-20" />
                  </>
                )}
              </g>
              {t > MULT && <text x={140} y={90} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={LOOM_GOLD}>THROUGHPUT</text>}
              {t > MULT && <text x={140} y={132} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={LOOM_GOLD}>MULTIPLIER</text>}
              <text x={-160} y={150} textAnchor="middle" fontFamily="Bebas Neue" fontSize={36} fill="#E8F2FF">LOOM</text>
            </g>
          )}
        </Svg>
        <Actor who={TIMELY} x={t < PLAN ? 160 + 220 * outC(c01((t - ARR) / 0.8)) : 220} y={FRONT + 40} s={1.1} pose={poseAt(t, [[0, "flail"], [ARR + 0.8, "cheer"], [PLAN, "point"], [MULT, "pointL"]])} eyes={pick<Eyes>(t, [[0, "shocked"], [ARR + 0.8, "happy"], [PLAN, "normal"], [MULT, "happy"]])} mouth={pick<Mouth>(t, [[0, "o"], [ARR + 0.8, "grin"], [PLAN, "open"], [MULT, "grin"]])} gaze={0.5} t={t} seed={1} flip={t > MULT} />
        <Actor who={OB} x={880} y={FRONT + 40} s={1.0} pose={t > MULT ? "cheer" : "think"} eyes={t > MULT ? "happy" : "normal"} mouth={t > MULT ? "grin" : "flat"} gaze={-0.5} t={t} seed={2} />
      </Cam>
      {t < PLAN && tag(t, ARR + 0.6, "TIMELY AT THE TVA 🤩", 540, 330, "#fff", INK, -3, 78)}
      {t > PLAN && t < SIMPLE && tag(t, PLAN + 0.1, "THE PLAN 📐", 540, 330, "#fff", INK, -3, 86)}
      {tag(t, SIMPLE, "SIMPLE. WHAT COULD GO WRONG?", 540, 330, LOOM_GOLD, INK, 3, 60)}
      <Sfx at={at(ARR)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(PLAN)} src={S("swish")} vol={0.3} />
      <Sfx at={at(MULT)} src={S("ding")} vol={0.25} />
      <Sfx at={at(SIMPLE)} src={S("paper")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 10. Anyone who goes near the Loom: spaghetti. Literally. ── */
export const SpagL2: React.FC = () => {
  const { t, at } = useOT2("spag");
  const GO = 71.45, SP = 73.2, WORD = 73.65, LIT = 74.6;
  const k = smooth(c01((t - SP) / 0.9));
  const x = 200 + 300 * smooth(c01((t - GO) / 1.7));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1350}>
        <LoomSet t={t}>
          <Loom t={t} x={800} base={1300} s={1.0} over={0.4} />
        </LoomSet>
        <Spag k={k} x={x} y={FRONT - 150} t={t}>
          <Actor who={MINUTEMAN} x={x} y={FRONT - 150} s={1.1} pose={t < SP ? walking(t, 1.0) : "surrender"} eyes={t < SP ? "normal" : "shocked"} mouth={t < SP ? "flat" : "o"} gaze={0.6} t={t} seed={1} />
        </Spag>
      </Cam>
      {t < SP && tag(t, GO + 0.2, "GOING NEAR THE LOOM…", 540, 330, "#fff", INK, -3, 76)}
      <Words t={t} at={WORD} until={LIT - 0.05} x={540} y={360} text="SPAGHETTI 🍝" size={130} color={LOOM_GOLD} />
      {t > LIT && <div style={{ position: "absolute", left: 540, top: 360, transform: `translate(-50%,-50%) scale(${pop(t, LIT)}) rotate(-4deg)`, zIndex: 50, ...big(140, "#fff", 9) }}>LITERALLY.</div>}
      <Sfx at={at(GO)} src={S("squeak")} vol={0.2} />
      <Sfx at={at(SP)} src={S("slideup")} vol={0.35} />
      <Sfx at={at(LIT)} src={S("blip")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 11. The Loom blows; Mobius, OB, B-15 all spaghetti; only Loki left ── */
export const BoomL2: React.FC = () => {
  const { t, at } = useOT2("boom");
  const BOOM = 76.25, M = 77.65, O = 78.35, B = 79.1, ALONE = 80.6;
  const boom = c01((t - BOOM) / 0.7);
  const team: [typeof MOBIUS, number, number][] = [[MOBIUS, 230, M], [OB, 420, O], [B15, 860, B]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1 + 0.08 * smooth(c01((t - ALONE) / 1.2))} oy={1350} x={shk(t, BOOM, 22, 0.7)}>
        <LoomSet t={t} red={t < BOOM + 0.6 ? 1 : 0}>
          <Loom t={t} x={540} base={1300} s={1.0} over={1} boom={boom} />
          {boom > 0 && boom < 1 && <circle cx={540} cy={800} r={100 + 900 * boom} fill="#FFF6C0" opacity={0.8 * (1 - boom)} />}
        </LoomSet>
        {team.map(([who, x, a], i) => (
          <Spag key={i} k={smooth(c01((t - a) / 0.8))} x={x} y={FRONT - 150} t={t}>
            <Actor who={who} x={x} y={FRONT - 150} s={1.0} pose={t > a - 0.2 ? "surrender" : "flail"} eyes="shocked" mouth="o" gaze={0} t={t} seed={i + 2} />
          </Spag>
        ))}
        <Actor who={LOKI_TVA} x={640} y={FRONT - 140} s={1.05} pose={t > ALONE ? "shrug" : "surrender"} eyes={t > ALONE ? "sad" : "shocked"} mouth={t > ALONE ? "wavy" : "o"} gaze={-0.2} t={t} seed={1} />
      </Cam>
      <FlashW t={t} at={BOOM} len={0.6} k={0.95} color="255,246,192" />
      {t < M && tag(t, BOOM + 0.5, "BOOM 💥", 540, 330, "#C8303A", "#fff", -3, 110)}
      {t > M && t < ALONE && tag(t, M, "MOBIUS · OB · B-15 = 🍝", 540, 330, "#fff", INK, 3, 76)}
      {tag(t, ALONE, "JUST LOKI. 🦗", 540, 330, "#3FA052", "#fff", -3, 92)}
      {t > M && t < ALONE + 0.3 && <Glow x={540} y={500} r={260} color="242,192,64" k={0.25} />}
      <Sfx at={at(BOOM)} src={S("explode")} vol={0.4} />
      <Sfx at={at(M)} src={S("tick")} vol={0.25} />
      <Sfx at={at(O)} src={S("marimba")} vol={0.25} />
      <Sfx at={at(B)} src={S("slideup")} vol={0.25} />
      <Sfx at={at(ALONE)} src={S("crickets")} vol={0.4} />
    </AbsoluteFill>
  );
};
