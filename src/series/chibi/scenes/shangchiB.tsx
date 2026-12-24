import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { bambooPole, carKeys, GOON, KATY, mic, Pendant, pendantHeld, RAZOR_FIST, razorBlade, Ring, RING_BLUE, ringsOn, ropeDart, SHANG_TEEN, SHAUN, WENWU, XIALING, YING_LI } from "../castShangChi";
import { Bubble, Burst, Glow, PlaceTag, SpeedLines } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { outC, pick, poseAt, smooth, type PoseLike } from "../rig";
import { Cam, PaintSky } from "../sets";
import { BusInside, Courtyard, DiningHall, FightCage, KaraokeBar, Scaffold, SFCity, Table, TaLoLake } from "../setsShangChi";
import { W } from "../shangchiTimes";
import { c01, FRONT, S, Sfx, shk } from "./common";
import { big, pop, SIT, tag, walking } from "./lokiS2a";
import { useOTsc } from "./shangchiA";

const stamp = (t: number, at: number, text: string, x: number, y: number, col = "#E5333B", rot = -10, size = 96) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1 + 1.4 * (1 - outC(c01((t - at) / 0.18)))})`, opacity: c01((t - at) / 0.1), border: `9px solid ${col}`, borderRadius: 16, padding: "6px 26px 0", fontFamily: "Bebas Neue", fontSize: size, color: col, whiteSpace: "nowrap", background: "rgba(255,255,255,0.85)", zIndex: 60 }}>
      {text}
    </div>
  );

/* ── 9. raised as an assassin; first mission at 14; runs away to America ── */
const Plane: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`}>
    <path d="M-150,0 Q-160,-30 -100,-30 L130,-30 Q180,-20 180,0 Q180,20 130,24 L-100,24 Q-160,24 -150,0 Z" fill="#F2F2F2" stroke={INK} strokeWidth={6} />
    <path d="M-20,-10 L-90,-110 L-50,-110 L40,-10 Z M-20,14 L-80,100 L-40,100 L40,14 Z" fill="#C8CCD4" stroke={INK} strokeWidth={5} />
    <path d="M-150,-4 L-190,-70 L-160,-70 L-110,-20 Z" fill="#B8282E" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-60 + i * 36} cy={-8} r={9} fill="#5AC8FF" stroke={INK} strokeWidth={3} />)}
  </g>
);
export const TrainingSC: React.FC = () => {
  const { t, at } = useOTsc("training");
  const HITS = [W.assassin + 0.3, W.assassin + 0.8, W.assassin + 1.3, W.assassin + 1.8];
  const RUN = 40.4, SKY = 41.7;
  const sky = t > SKY;
  const tx = t < RUN ? 520 : 520 + 900 * smooth(c01((t - RUN) / 1.3));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!sky ? (
        <Cam z={1.25} oy={1450}>
          <Courtyard t={t} />
          <Actor who={WENWU} x={250} y={FRONT - 80} s={1.05} pose="cross" eyes="angry" mouth="flat" gaze={0.5} t={t} seed={1} holdR={ringsOn(0.6)} holdL={ringsOn(0.6)} />
          <Actor who={SHANG_TEEN} x={tx} y={FRONT - 40} s={1.05} pose={t > RUN ? walking(t, 2.6) : poseAt(t, HITS.flatMap((h, i) => [[h - 0.05, "punch"], [h + 0.2, i % 2 ? "block" : "stand"]] as [number, PoseLike][]), 0.12)} eyes={t > W.mission ? "shocked" : "angry"} mouth={t > RUN ? "o" : "flat"} gaze={0.3} t={t} seed={2} />
          {HITS.map((h, i) => <Burst key={i} t={t} at={h} x={720} y={1130} r={7} color="#F2C040" />)}
        </Cam>
      ) : (
        <AbsoluteFill>
          <PaintSky top="#4A8AC8" mid="#8AC0E8" low="#D8EAF6" t={t} cam={t * 80} seed={5} />
          <Svg>
            <Plane x={-200 + 1500 * smooth(c01((t - SKY) / 1.4))} y={900 - 120 * c01((t - SKY) / 1.4)} s={1.3} />
          </Svg>
        </AbsoluteFill>
      )}
      {!sky && tag(t, W.assassin + 0.1, "ASSASSIN SCHOOL 🥋", 540, 400, "#fff", INK, -3, 80, W.mission - 0.1)}
      {!sky && stamp(t, W.mission + 0.2, "MISSION #1 · AGE 14", 540, 520)}
      {!sky && t > RUN && tag(t, RUN + 0.2, "NOPE! 🏃", 760, 700, "#fff", INK, 6, 90)}
      {sky && tag(t, SKY + 0.4, "→ AMERICA 🇺🇸", 540, 480, "#fff", INK, -4, 96)}
      {HITS.map((h, i) => <Sfx key={i} at={at(h)} src={S(["punch", "knock", "punch", "thud"][i])} vol={0.3} />)}
      <Sfx at={at(W.mission + 0.2)} src={S("stick")} vol={0.4} />
      <Sfx at={at(RUN)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(SKY)} src={S("jet")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 10. new name "Shaun"; San Francisco valet + best friend Katy; parks cars by day, karaoke by night ── */
const Car: React.FC<{ x: number; y: number; col?: string }> = ({ x, y, col = "#F2C040" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-170,0 L-170,-60 Q-160,-80 -120,-84 L-80,-140 L80,-140 L130,-84 Q170,-80 175,-50 L175,0 Z" fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-66,-128 L-20,-128 L-20,-88 L-100,-88 Z M0,-128 L70,-128 L110,-88 L0,-88 Z" fill="#BFE6F0" stroke={INK} strokeWidth={5} />
    {[-100, 110].map((wx) => <circle key={wx} cx={wx} cy={0} r={38} fill="#2A2A30" stroke={INK} strokeWidth={6} />)}
  </g>
);
export const ShaunSC: React.FC = () => {
  const { t, at } = useOTsc("shaun");
  const NAME = W.shaun + 0.6, SF = W.sf, KATYIN = SF + 1.6, CAR = W.pakal + 0.1, KAR = 50.75, AMB = 51.9;
  const karaoke = t > KAR;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!karaoke ? (
        <Cam z={1.25} oy={1450}>
          <SFCity t={t} cam={t * 10} awning={t > SF} />
          {t > CAR && <Svg><Car x={-250 + 1600 * c01((t - CAR) / 1.2)} y={1500} /></Svg>}
          <Actor who={SHAUN} x={t > SF ? 360 : 540} y={FRONT - 60} s={1.15} pose={t > CAR ? "point" : t > SF ? "wave" : "hips"} eyes="happy" mouth="grin" t={t} seed={1} holdR={t > SF ? carKeys : undefined} />
          {t > KATYIN && <Actor who={KATY} x={720} y={FRONT - 60} s={1.12} flip pose={t > CAR ? "cheer" : "wave"} eyes="happy" mouth="grin" gaze={0.4} t={t} seed={2} opacity={pop(t, KATYIN)} />}
        </Cam>
      ) : (
        <Cam z={1.25} oy={1450}>
          <KaraokeBar t={t} />
          <Actor who={SHAUN} x={360} y={FRONT - 60} s={1.15} pose={pick(t, [[KAR, { la: 20, le: 4, ra: 60, re: -110 }], [KAR + 0.5, { la: 120, le: 20, ra: 60, re: -110 }]])} eyes="closed" mouth="open" t={t} seed={1} holdR={mic} />
          <Actor who={KATY} x={720} y={FRONT - 60} s={1.12} flip pose={{ la: 20, le: 4, ra: 60, re: -110 }} eyes="closed" mouth="open" t={t} seed={2} holdR={mic} />
        </Cam>
      )}
      {!karaoke && t > W.shaun && t < SF && (
        <div style={{ position: "absolute", left: 540, top: 430, transform: `translate(-50%,0) scale(${pop(t, W.shaun)}) rotate(-3deg)`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 16, padding: "10px 40px 0", textAlign: "center", boxShadow: `8px 8px 0 ${INK}` }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 44, color: "#888" }}>HELLO, MY NAME IS</div>
          <div style={{ position: "relative", fontFamily: "Bebas Neue", fontSize: 120, color: INK, lineHeight: 1 }}>
            {t < NAME ? "SHANG-CHI" : "SHAUN 😎"}
            {t > NAME - 0.35 && t < NAME && <div style={{ position: "absolute", left: 0, right: 0, top: "48%", height: 12, background: "#E5333B" }} />}
          </div>
        </div>
      )}
      {!karaoke && <PlaceTag t={t} at={SF + 0.2} text="SAN FRANCISCO" y={300} until={CAR} />}
      {!karaoke && tag(t, KATYIN + 0.2, "BEST FRIEND: KATY", 540, 470, "#fff", INK, 3, 70, CAR - 0.1)}
      {!karaoke && tag(t, CAR + 0.2, "DAY: PARK CARS 🚗", 540, 470, "#F2C040", INK, -3, 74)}
      {karaoke && tag(t, KAR + 0.1, "NIGHT: KARAOKE 🎤", 540, 380, "#F25AC8", "#fff", -3, 80)}
      {karaoke && <Bubble t={t} at={KAR + 0.3} x={540} y={620} tx={420} ty={900} icon="music" />}
      {karaoke && tag(t, AMB + 0.2, "AMBITION: 0% 😌", 540, 820, "#fff", INK, 4, 78)}
      <Sfx at={at(W.shaun + 0.1)} src={S("paper")} vol={0.4} />
      <Sfx at={at(NAME - 0.35)} src={S("scratch")} vol={0.3} />
      <Sfx at={at(SF)} src={S("swishsoft")} vol={0.3} />
      <Sfx at={at(KATYIN)} src={S("blip")} vol={0.3} />
      <Sfx at={at(CAR)} src={S("whoosh")} vol={0.35} />
      <Sfx at={at(KAR)} src={S("marimba")} vol={0.3} />
      <Sfx at={at(AMB + 0.2)} src={S("boing")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 11. bus attack: Ten Rings goons, Razor Fist; Shaun beats them all ── */
export const BusSC: React.FC = () => {
  const { t, at } = useOTsc("bus");
  const GOONS = W.bus + 0.9, RZ = W.razor + 0.2, FLUR = W.idichu, OUT = FLUR + 0.6;
  const fly = (i: number) => c01((t - OUT - i * 0.15) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450} x={shk(t, FLUR, 10) + shk(t, OUT, 12)}>
        <BusInside t={t} speed={1.4} tilt={Math.sin(t * 2.2) * 1.5} />
        <Actor who={KATY} x={190} y={FRONT - 40} s={1.05} pose={t > GOONS ? "surrender" : SIT} eyes={t > GOONS ? "shocked" : "happy"} mouth={t > GOONS ? "o" : "smile"} t={t} seed={2} />
        <Actor who={SHAUN} x={t > FLUR ? 520 : 380} y={FRONT - 40} s={1.12} pose={t > FLUR ? poseAt(t, [[FLUR, "punch"], [FLUR + 0.2, "block"], [FLUR + 0.4, "punch"], [FLUR + 0.6, "cheer"]], 0.1) : t > GOONS ? "block" : "stand"} eyes={t > FLUR ? "angry" : t > GOONS ? "shocked" : "normal"} mouth={t > OUT ? "grin" : "flat"} t={t} seed={1} />
        {[0, 1].map((i) => t > GOONS && <Actor key={i} who={GOON} x={760 + i * 110 + 400 * fly(i)} y={FRONT - 40 - 600 * fly(i)} rot={fly(i) * 360} s={1.0} flip pose={fly(i) > 0 ? "flail" : "punch"} eyes={fly(i) > 0 ? "dizzy" : "angry"} mouth="o" t={t} seed={5 + i} opacity={pop(t, GOONS + i * 0.15)} />)}
        {t > RZ && <Actor who={RAZOR_FIST} x={880 + 500 * fly(2)} y={FRONT - 30 - 500 * fly(2)} rot={fly(2) * 300} s={1.1} flip pose={fly(2) > 0 ? "flail" : "sceptre"} eyes={fly(2) > 0 ? "dizzy" : "angry"} mouth={fly(2) > 0 ? "o" : "teeth"} t={t} seed={7} holdR={razorBlade} opacity={pop(t, RZ)} />}
        {t > FLUR && t < OUT + 0.4 && <SpeedLines t={t} x={520} y={1150} dx={1} dy={0} n={10} />}
      </Cam>
      {tag(t, W.bus + 0.2, "BUS ATTACK! 🚌", 540, 400, "#E5333B", "#fff", -4, 84, RZ - 0.2)}
      {t > RZ && t < FLUR && (
        <div style={{ position: "absolute", left: 640, top: 560, transform: `translate(-50%,0) scale(${pop(t, RZ)}) rotate(5deg)`, ...big(90, "#E5333B", 8) }}>
          RAZOR FIST ⚔️
          <div style={{ ...big(44, "#fff", 5), marginTop: 6 }}>(HIS HAND IS A SWORD)</div>
        </div>
      )}
      {[0, 1, 2].map((i) => <Burst key={i} t={t} at={FLUR + i * 0.2} x={660 + i * 60} y={1120 - i * 40} r={9} color="#F2C040" />)}
      {tag(t, OUT + 0.6, "SHAUN: 1 · GOONS: 0", 540, 400, "#fff", INK, 3, 80)}
      <Sfx at={at(GOONS)} src={S("whooshtight")} vol={0.3} />
      <Sfx at={at(RZ)} src={S("clang")} vol={0.3} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(FLUR + i * 0.2)} src={S(["punch", "thud", "punch"][i])} vol={0.35} />)}
      <Sfx at={at(OUT)} src={S("slideup")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 12. they take Mom's pendant; next target: sister Xialing's pendant; off to Macau ── */
export const PendantSC: React.FC = () => {
  const { t, at } = useOTsc("pendant");
  const SNATCH = W.pendant + 0.4, TGT = W.target, MAP = W.macau - 0.1;
  const k = smooth(c01((t - SNATCH) / 0.4));
  if (t > MAP) {
    const f = smooth(c01((t - MAP - 0.3) / 1.4));
    return (
      <AbsoluteFill style={{ background: "#8AC8E8", overflow: "hidden" }}>
        <Svg>
          <path d="M80,700 Q200,540 360,620 Q420,760 300,900 Q160,960 80,700 Z" fill="#9AC87A" stroke={INK} strokeWidth={6} />
          <path d="M640,600 Q860,520 1000,700 Q960,900 800,940 Q640,880 640,600 Z" fill="#9AC87A" stroke={INK} strokeWidth={6} />
          <circle cx={220} cy={780} r={18} fill="#E5333B" stroke={INK} strokeWidth={4} />
          <circle cx={820} cy={760} r={18} fill="#E5333B" stroke={INK} strokeWidth={4} />
          <path d={`M220,780 Q520,${560} ${220 + 600 * f},${780 - 20 * f - Math.sin(f * Math.PI) * 220}`} stroke="#E5333B" strokeWidth={8} strokeDasharray="20 16" fill="none" />
          <text x={220} y={860} textAnchor="middle" fontFamily="Bebas Neue" fontSize={56} fill={INK}>SAN FRANCISCO</text>
          <text x={820} y={850} textAnchor="middle" fontFamily="Bebas Neue" fontSize={64} fill={INK}>MACAU</text>
        </Svg>
        <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", transform: `scale(${pop(t, MAP)}) rotate(-3deg)` }}>
          <div style={{ ...big(120, "#fff", 9) }}>SHAUN + KATY → MACAU</div>
        </div>
        <Sfx at={at(MAP + 0.3)} src={S("jet")} vol={0.3} />
      </AbsoluteFill>
    );
  }
  const tgt = t > TGT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!tgt ? (
        <Cam z={1.3} oy={1450}>
          <BusInside t={t} speed={0.4} />
          <Actor who={SHAUN} x={360} y={FRONT - 40} s={1.15} pose={t > SNATCH ? "surrender" : "stand"} eyes={t > SNATCH ? "shocked" : "normal"} mouth={t > SNATCH ? "o" : "flat"} t={t} seed={1} holdR={t < SNATCH ? pendantHeld : undefined} />
          <Actor who={RAZOR_FIST} x={760} y={FRONT - 30} s={1.1} flip pose={t > SNATCH ? "cheer" : "point"} eyes="smug" mouth="smirk" t={t} seed={7} holdR={razorBlade} holdL={t > SNATCH + 0.4 ? pendantHeld : undefined} />
          {t > SNATCH && t < SNATCH + 0.4 && <Svg><Pendant x={380 + 360 * k} y={1100 - Math.sin(k * Math.PI) * 200} s={1.1} /></Svg>}
        </Cam>
      ) : (
        <AbsoluteFill style={{ background: "#F2E6C8" }}>
          <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,0) scale(${pop(t, TGT)}) rotate(-2deg)`, ...big(140, "#E5333B", 9) }}>NEXT TARGET</div>
          <Svg>
            <g transform={`translate(540 1000) scale(${pop(t, TGT + 0.2)})`}>
              <rect x={-300} y={-360} width={600} height={720} fill="#fff" stroke={INK} strokeWidth={9} />
              <circle cx={0} cy={-40} r={230} fill="none" stroke="#E5333B" strokeWidth={10} />
              <path d="M-260,-40 L260,-40 M0,-300 L0,220" stroke="#E5333B" strokeWidth={6} />
            </g>
          </Svg>
          <Actor who={XIALING} x={540} y={1260} s={1.15} pose="hips" eyes="smug" mouth="smirk" t={t} seed={3} holdR={pendantHeld} opacity={pop(t, TGT + 0.3)} />
          <div style={{ position: "absolute", left: 540, top: 1400, transform: `translate(-50%,0) scale(${pop(t, TGT + 0.6)})`, ...big(90, INK, 0) }}>SISTER XIALING</div>
        </AbsoluteFill>
      )}
      {!tgt && tag(t, SNATCH + 0.3, "MOM'S PENDANT 😱", 540, 420, "#fff", INK, -3, 80)}
      <Sfx at={at(SNATCH)} src={S("snatch")} vol={0.35} />
      <Sfx at={at(TGT)} src={S("stick")} vol={0.35} />
      <Sfx at={at(TGT + 0.3)} src={S("blip")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 13a. Macau: Xialing runs an underground fight club; still angry her brother left ── */
export const ClubSC: React.FC = () => {
  const { t, at } = useOTsc("club");
  const KICK = W.club + 1.2, LAND = KICK + 0.55, MAD = W.deshyam;
  const f = c01((t - KICK) / 0.55);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450} x={shk(t, LAND, 14)}>
        <FightCage t={t} />
        <Actor who={SHAUN} x={400 - 260 * smooth(f)} y={FRONT - 40 - Math.sin(f * Math.PI) * 180} rot={-f * 80} s={1.1} pose={t > KICK ? "flail" : "block"} eyes={t > KICK ? "dizzy" : "normal"} mouth="o" t={t} seed={1} />
        <Actor who={XIALING} x={680} y={FRONT - 40} s={1.12} flip pose={poseAt(t, [[68.56, "block"], [KICK - 0.1, "punch"], [KICK + 0.4, "hips"], [MAD, "cross"]])} eyes="angry" mouth={t > MAD ? "teeth" : "smirk"} t={t} seed={3} holdR={t < MAD ? ropeDart : undefined} />
      </Cam>
      <PlaceTag t={t} at={W.club - 0.1} text="MACAU · FIGHT CLUB" y={300} />
      <Burst t={t} at={KICK} x={430} y={1120} r={11} color="#F25AC8" />
      <Bubble t={t} at={MAD + 0.1} x={800} y={640} tx={700} ty={900} icon="anger" />
      {tag(t, MAD + 0.3, "\"YOU LEFT ME!\" 😤", 540, 470, "#fff", INK, -3, 80)}
      <Sfx at={at(W.club)} src={S("whooshtight")} vol={0.3} />
      <Sfx at={at(KICK)} src={S("punch")} vol={0.4} />
      <Sfx at={at(LAND)} src={S("land")} vol={0.3} />
      <Sfx at={at(MAD + 0.1)} src={S("squeak")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 13b. the scaffolding fight; Ten Rings attack ── */
export const ScaffSC: React.FC = () => {
  const { t, at } = useOTsc("scaff");
  const A = W.scaff + 0.6, B = A + 0.9, RINGS = 76.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1300} x={shk(t, B, 10) + shk(t, RINGS + 0.4, 12)} y={-120 + 60 * Math.sin(t * 0.8)}>
        <Scaffold t={t} cam={t * 30} />
        <Actor who={SHAUN} x={360} y={1270} s={1.0} pose={poseAt(t, [[73.7, "block"], [A, "punch"], [A + 0.3, "block"], [B, "punch"]], 0.15)} eyes="angry" mouth="flat" t={t} seed={1} holdR={bambooPole} />
        <Actor who={XIALING} x={200} y={890} s={0.9} pose="punch" eyes="angry" mouth="flat" t={t} seed={3} holdR={ropeDart} />
        {[0, 1].map((i) => <Actor key={i} who={GOON} x={620 + i * 150} y={1270 - i * 380} s={0.95} flip pose={t > (i ? B : A) + 0.1 ? "flail" : "punch"} eyes={t > (i ? B : A) + 0.1 ? "dizzy" : "angry"} mouth="o" rot={t > (i ? B : A) + 0.1 ? 30 : 0} t={t} seed={5 + i} />)}
      </Cam>
      {t > RINGS && (
        <Svg>
          {[0, 1, 2].map((i) => {
            const k = c01((t - RINGS - i * 0.12) / 0.6);
            return k > 0 && k < 1 ? <Ring key={i} x={1100 - 800 * k} y={500 + i * 200 + Math.sin(k * 6) * 40} r={44} t={t} tilt={0.9} /> : null;
          })}
        </Svg>
      )}
      <Burst t={t} at={A + 0.1} x={560} y={1080} r={9} color="#F2C040" />
      <Burst t={t} at={B + 0.1} x={640} y={760} r={9} color="#F2C040" />
      {tag(t, W.scaff + 0.1, "SCAFFOLDING FIGHT 🎋", 540, 300, "#fff", INK, -3, 76, RINGS - 0.2)}
      {tag(t, RINGS + 0.2, "TEN RINGS ATTACK!", 540, 300, RING_BLUE, INK, 3, 80)}
      <Sfx at={at(A)} src={S("whip")} vol={0.3} />
      <Sfx at={at(A + 0.1)} src={S("clang")} vol={0.3} />
      <Sfx at={at(B + 0.1)} src={S("punch")} vol={0.35} />
      <Sfx at={at(RINGS)} src={S("zap")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 14. Dad shows up: family reunion (awkward) ── */
export const ReunionSC: React.FC = () => {
  const { t, at } = useOTsc("reunion");
  const IN = W.achan + 0.1, SIT_AT = 79.2;
  const sitting = t > SIT_AT;
  const wx = 1150 - 610 * smooth(c01((t - IN) / 1.1));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <DiningHall t={t} />
        {!sitting && <Actor who={WENWU} x={wx} y={FRONT - 60} s={1.15} flip pose={walking(t, 0.9)} eyes="smug" mouth="smirk" t={t} seed={1} holdR={ringsOn(0.5)} holdL={ringsOn(0.5)} />}
        {sitting && <Actor who={WENWU} x={540} y={FRONT - 120} s={1.1} pose={SIT} eyes="smug" mouth="smile" t={t} seed={1} holdR={ringsOn(0.5)} holdL={ringsOn(0.5)} />}
        {sitting && <Actor who={SHAUN} x={260} y={FRONT - 110} s={1.05} pose={SIT} eyes="side" mouth="flat" gaze={0.5} t={t} seed={2} />}
        {sitting && <Actor who={XIALING} x={820} y={FRONT - 110} s={1.05} flip pose={SIT} eyes="side" mouth="flat" gaze={0.5} t={t} seed={3} />}
        {sitting && <Table t={t} y={1370} />}
      </Cam>
      {tag(t, SIT_AT + 0.15, "FAMILY REUNION 😬", 540, 420, "#fff", INK, -3, 88)}
      {sitting && (
        <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 70, color: "#F2E6C8", opacity: c01((t - SIT_AT - 0.6) / 0.3) }}>
          ...awkward silence...
        </div>
      )}
      <Sfx at={at(IN)} src={S("knock")} vol={0.35} />
      <Sfx at={at(SIT_AT)} src={S("plop")} vol={0.3} />
      <Sfx at={at(SIT_AT + 0.5)} src={S("crickets")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 15. "Your mother is alive, in Ta Lo" — he hears her voice; it's a trap ── */
export const TrapSC: React.FC = () => {
  const { t, at } = useOTsc("trap");
  const GHOST = 83.0, VOICE = 84.4, TRAP = W.trap;
  const reveal = c01((t - TRAP) / 0.4);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1400}>
        <TaLoLake t={t} gate open={reveal} storm={reveal} />
        <Glow x={540} y={760} r={300} color={reveal ? "255,60,60" : "220,240,255"} k={t > GHOST ? 0.5 : 0} />
        {t > GHOST && <Actor who={YING_LI} x={540} y={980} s={0.9} pose="wave" eyes="happy" mouth="smile" t={t} seed={2} opacity={0.55 * pop(t, GHOST) * (1 - reveal)} tint="drop-shadow(0 0 20px rgba(220,240,255,0.9)) brightness(1.3)" shadow={false} />}
        <Actor who={WENWU} x={300} y={FRONT - 60} s={1.15} pose={t > VOICE ? "surrender" : "point"} eyes={t > VOICE ? "sad" : "normal"} mouth={t > VOICE ? "o" : "flat"} gaze={0.6} t={t} seed={1} holdR={ringsOn(0.8)} holdL={ringsOn(0.8)} />
        <Actor who={SHAUN} x={800} y={FRONT - 60} s={1.1} flip pose={t > TRAP ? "surrender" : "think"} eyes={t > TRAP ? "shocked" : "side"} mouth={t > TRAP ? "o" : "flat"} t={t} seed={2} />
      </Cam>
      {tag(t, W.parayunnu + 0.2, "\"YOUR MOM IS ALIVE!\"", 540, 360, "#fff", INK, -3, 78, GHOST + 0.8)}
      {t > VOICE && t < TRAP && (
        <Svg>
          {[0, 1, 2].map((i) => {
            const k = ((t - VOICE) * 0.8 + i / 3) % 1;
            return <path key={i} d={`M${540 - 60 - 160 * k},${700 - 40 * k} q-${20 + 40 * k},${80} 0,${160 + 40 * k} M${540 + 60 + 160 * k},${700 - 40 * k} q${20 + 40 * k},${80} 0,${160 + 40 * k}`} stroke="#E8F4FF" strokeWidth={6} fill="none" opacity={1 - k} />;
          })}
        </Svg>
      )}
      {tag(t, TRAP + 0.1, "IT'S A TRAP! ⚠️", 540, 380, "#E5333B", "#fff", 4, 96)}
      <Sfx at={at(GHOST)} src={S("sparkle")} vol={0.3} />
      <Sfx at={at(VOICE)} src={S("swishsoft")} vol={0.25} />
      <Sfx at={at(TRAP)} src={S("sting")} vol={0.35} />
    </AbsoluteFill>
  );
};
