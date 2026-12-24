import React from "react";
import { AbsoluteFill } from "remotion";

import { AGENT, Anchor, bone, Bone, C, Car, Fig, Grave, GUEST, LOGAN, Machine, pad, PARADOX, Planet, shovel, Skull, Sticker, VANESSA, WADE, WADE_WIG } from "../castDW";
import { AT, W, type ShotDW } from "../dwTimes";
import { Burst, Dust, Glow, SpeedLines } from "../fx";
import { Svg } from "../props";
import { INK, type Look } from "../Puppet";
import { pick, poseAt, smooth, snap, tw, type PoseLike } from "../rig";
import { Stage } from "../setsDW";
import { c01, FRONT, S, Sfx, shk, useT as useTt } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";

/** output-time clock for a Deadpool & Wolverine shot */
export const useOD = (id: ShotDW) => {
  const t = useTt() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};
export const ol = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };

/** a cartoon fight cloud: puffs, stars and a few flying fists (on = 0..1) */
export const Brawl: React.FC<{ t: number; x: number; y: number; r?: number; on: number; cols?: string[] }> = ({ t, x, y, r = 200, on, cols = [C.wade, C.logan] }) =>
  on <= 0 ? null : (
    <Svg z={20}>
      <g transform={`translate(${x} ${y}) scale(${on})`}>
        {Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * Math.PI * 2 + Math.sin(t * 3 + i) * 0.2;
          const rr = r * (0.55 + 0.2 * Math.sin(t * 9 + i * 2));
          return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr * 0.7} r={r * (0.34 + 0.08 * Math.sin(t * 11 + i))} fill="#F2EDE2" {...ol} />;
        })}
        <circle r={r * 0.7} fill="#F2EDE2" />
        {Array.from({ length: 6 }, (_, i) => {
          const a = t * (i % 2 ? 7 : -6) + i * 1.1;
          const rr = r * (0.9 + 0.25 * Math.sin(t * 13 + i * 3));
          return (
            <g key={i} transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.7})`}>
              <line x1={0} y1={0} x2={-Math.cos(a) * 60} y2={-Math.sin(a) * 42} stroke={INK} strokeWidth={26} strokeLinecap="round" />
              <line x1={0} y1={0} x2={-Math.cos(a) * 60} y2={-Math.sin(a) * 42} stroke={cols[i % cols.length]} strokeWidth={16} strokeLinecap="round" />
              <circle r={20} fill="#F6CFAE" {...ol} />
            </g>
          );
        })}
        {Array.from({ length: 5 }, (_, i) => {
          const a = t * 4 + i * 1.3;
          return (
            <text key={i} x={Math.cos(a) * r * 0.5} y={Math.sin(a * 1.3) * r * 0.4} fontSize={60} textAnchor="middle" transform={`rotate(${t * 200 + i * 60} ${Math.cos(a) * r * 0.5} ${Math.sin(a * 1.3) * r * 0.4})`}>
              {["💥", "⭐", "💢", "✨", "💫"][i]}
            </text>
          );
        })}
      </g>
    </Svg>
  );

/** emoji that pops and floats */
export const Emo: React.FC<{ t: number; at: number; x: number; y: number; e: string; size?: number; until?: number; rise?: number }> = ({ t, at, x, y, e, size = 90, until = 999, rise = 0 }) =>
  t < at || t > until ? null : (
    <div style={{ position: "absolute", left: x, top: y - rise * (t - at), transform: `translate(-50%,-50%) scale(${pop(t, at)})`, fontSize: size, zIndex: 45, opacity: rise ? 1 - c01((t - at - 0.8) / 0.6) : 1 }}>{e}</div>
  );
const DANCE: PoseLike[] = ["punch", "cheer", "punchL", "wave", "throwR", "hips"];

/* ── 1. Wade digs up a grave: only a metal skeleton ── */
export const OpenD: React.FC = () => {
  const { t, at } = useOD("open");
  const found = c01((t - W.found) / 0.4);
  const digPose = t < W.found - 0.2 ? poseAt(t % 0.7, [[0, "throwR"], [0.35, "crouch"]], 0.2) : poseAt(t, [[W.found - 0.2, "crouch"], [W.found + 0.2, "surrender"]]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="grave" t={t} z={1.16 + 0.05 * c01(t / 5)}>
        <Svg>
          <Grave x={360} y={FRONT - 60} name="LOGAN" dug={c01(t / 3)} />
          {found > 0 && (
            <g transform={`translate(0 ${-120 * snap(found)})`}>
              <Skull x={520} y={FRONT - 60} s={1.1} rot={Math.sin(t * 5) * 6} />
              <Bone x={420} y={FRONT - 20} rot={60} />
              <Bone x={610} y={FRONT - 10} rot={-50} />
            </g>
          )}
        </Svg>
        <Fig who={WADE} name="WADE" x={770} y={FRONT} s={1} flip pose={digPose} eyes={found > 0 ? "shocked" : "angry"} mouth={found > 0 ? "o" : "teeth"} t={t} holdR={found > 0 ? undefined : shovel} />
        {found > 0 && <Glow x={520} y={FRONT - 190} r={220} color="220,230,255" k={0.6 + 0.2 * Math.sin(t * 8)} />}
      </Stage>
      {tag(t, W.dig + 0.1, "MIDNIGHT · A GRAVE 🪦", 540, 320, "#1A2340", "#fff", -3, 60, W.found - 0.2)}
      {tag(t, W.found + 0.2, "JUST… METAL BONES?! ✨", 540, 330, "#DDE3EC", INK, 3, 62)}
      {[0.5, 1.2, 1.9, 2.6, 3.3].map((k) => <Sfx key={k} at={at(k)} src={S(k % 1.4 < 0.7 ? "thud" : "dust")} vol={0.16} />)}
      <Sfx at={at(W.found)} src={S("sparkle")} vol={0.28} />
    </AbsoluteFill>
  );
};

/* ── 2. Time cops arrive; Wade fights them with the bones, dancing ── */
export const FightD: React.FC = () => {
  const { t, at } = useOD("fight");
  const HIT = [7.6, 8.5, 9.4];
  const beat = Math.floor((t - 7.0) / 0.45);
  const dance: PoseLike = t < 7.0 ? "hips" : DANCE[((beat % DANCE.length) + DANCE.length) % DANCE.length];
  const rest = t > W.noRest;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="grave" t={t} z={1.18} x={shk(t, HIT[0], 8) + shk(t, HIT[1], 8) + shk(t, HIT[2], 8)}>
        <Svg>
          <Grave x={150} y={FRONT - 70} name="LOGAN" dug={1} />
        </Svg>
        {HIT.map((h, i) => {
          const inX = tw(t, [[W.tva + i * 0.25, 1300, 0.5], [W.tva + 0.6 + i * 0.25, 640 + i * 130]]);
          const fly = c01((t - h) / 0.7);
          return <Fig key={i} who={AGENT} name={i === 1 ? "TIME COP" : undefined} x={inX + fly * 700} y={FRONT - (i % 2) * 30 - Math.sin(fly * Math.PI) * 500} s={0.9} flip rot={fly * 540} pose={fly > 0 ? "flail" : "point"} eyes={fly > 0 ? "dizzy" : "angry"} mouth={fly > 0 ? "o" : "flat"} t={t} seed={i} z={5 - i} />;
        })}
        <Fig who={WADE} name="WADE" x={tw(t, [[7.0, 380], [7.5, 500], [9.6, 560]])} y={FRONT - (t > 7.0 && t < 10.6 ? Math.abs(Math.sin((t - 7.0) * 7)) * 36 : 0)} s={1.02} pose={rest ? "shrug" : dance} eyes={rest ? "smug" : "happy"} mouth="grin" t={t} holdR={bone} holdL={bone} z={8} />
        {rest && (
          <Svg z={9}>
            <g transform={`translate(830 ${FRONT - 150 - 30 * pop(t, W.noRest)})`}>
              <Skull x={0} y={0} s={1.2} rot={Math.sin(t * 6) * 8} />
            </g>
          </Svg>
        )}
      </Stage>
      {HIT.map((h, i) => <Burst key={h} t={t} at={h} x={640 + i * 90} y={1120 - i * 70} r={130} word={["BONK", "DOINK", "TOK"][i]} color={["#FFD43B", "#7AD8B0", "#F2A6C8"][i]} />)}
      {tag(t, W.tva + 0.2, "TIME COPS! 🚨", 540, 320, "#34466A", "#fff", -3, 68, 7.3)}
      {tag(t, 7.4, "WEAPON: THE BONES 🦴 + DANCING 🕺", 540, 320, "#fff", INK, 2, 50, W.noRest - 0.2)}
      {tag(t, W.noRest + 0.15, "LOGAN: NO REST, EVEN NOW 💀", 540, 330, "#DDE3EC", INK, -2, 54)}
      <Emo t={t} at={W.noRest + 0.5} x={900} y={1010} e="💦" size={70} />
      <Sfx at={at(W.tva + 0.3)} src={S("whoosh")} vol={0.2} />
      {HIT.map((h, i) => <Sfx key={h} at={at(h)} src={S(["knock", "boing", "pop"][i])} vol={0.3} />)}
      {[7.0, 7.9, 8.8, 9.7].map((k) => <Sfx key={k} at={at(k + 0.22)} src={S("tick")} vol={0.12} />)}
      <Sfx at={at(W.noRest + 0.1)} src={S("squeak")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 3. Title ── */
export const TitleD: React.FC = () => {
  const { t: T, at } = useOD("title");
  const t = T - AT.title;
  const slam = c01((t - 0.2) / 0.22);
  return (
    <AbsoluteFill style={{ background: "#181420", overflow: "hidden", transform: `translate(${shk(t, 0.42, 14)}px, ${shk(t, 0.42, 10)}px)` }}>
      <Glow x={540} y={760} r={620} color="42,166,160" k={0.5} />
      <Glow x={540} y={900} r={520} color="122,90,200" k={0.5} />
      {slam > 0 && (
        <div style={{ position: "absolute", top: 440, width: "100%", textAlign: "center", transform: `scale(${2.2 - 1.2 * smooth(slam)}) rotate(-3deg)`, opacity: slam }}>
          <div style={{ ...big(150, "#7AE0D8", 10), lineHeight: 0.95 }}>DEADPOOL</div>
          <div style={{ ...big(90, "#fff", 8), lineHeight: 0.9 }}>&amp;</div>
          <div style={{ ...big(150, "#B8A0F2", 10), lineHeight: 0.95 }}>WOLVERINE</div>
        </div>
      )}
      {t > 1.0 && (
        <div style={{ position: "absolute", left: 540, top: 880, transform: `translate(-50%,0) scale(${snap(c01((t - 1.0) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 72, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          RECAP · IN 90 SECONDS*
        </div>
      )}
      {t > 1.9 && (
        <div style={{ position: "absolute", left: 700, top: 985, transform: `translate(-50%,0) scale(${snap(c01((t - 1.9) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 56, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *OK, ALMOST 180
        </div>
      )}
      <Fig who={WADE} name="WADE" x={330} y={1420} s={0.8} pose={t > 1.9 ? "shrug" : "cheer"} eyes="happy" mouth="grin" t={T} tagK={pop(t, 0.7)} opacity={c01((t - 0.6) / 0.2)} />
      <Fig who={LOGAN} name="LOGAN" x={750} y={1420} s={0.8} flip pose={t > 1.9 ? "facepalm" : "cross"} eyes="angry" mouth="flat" t={T} tagK={pop(t, 0.85)} opacity={c01((t - 0.75) / 0.2)} />
      <Sfx at={0.2} src={S("punch")} vol={0.3} />
      <Sfx at={1.0} src={S("paper")} vol={0.3} />
      <Sfx at={1.9} src={S("boing")} vol={0.3} />
      <Sfx at={at(AT.title + 0.7)} src={S("plop")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 4. Vanessa gone, suit in the cupboard, a wig; job: used cars ── */
export const LifeD: React.FC = () => {
  const { t, at } = useOD("life");
  const WIG = 18.3, lot = t >= W.job;
  const door = c01((t - 17.3) / 0.35);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!lot ? (
        <Stage place="room" t={t} z={1.16}>
          <Svg>
            <g transform={`translate(800 ${FRONT - 120})`}>
              <rect x={-130} y={-420} width={260} height={440} rx={10} fill="#8A5A34" {...ol} />
              <rect x={-100} y={-200} width={200} height={130} rx={8} fill="#C8A070" {...ol} />
              <text x={0} y={-150} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>HERO SUIT</text>
              <text x={0} y={-104} textAnchor="middle" fontFamily="Bebas Neue" fontSize={30} fill="#6A4424">(RETIRED)</text>
              <rect x={-130} y={-420} width={260 * door} height={440} rx={10} fill="#A8744A" {...ol} />
              {door > 0.9 && <circle cx={100} cy={-200} r={12} fill="#FFD43B" {...ol} />}
            </g>
          </Svg>
          <Fig who={VANESSA} name="VANESSA" x={tw(t, [[16.2, 250], [17.3, -200]])} y={FRONT} s={0.95} flip pose={walking(t, 1.4)} eyes="sad" mouth="frown" t={t} />
          <Fig who={t > WIG ? WADE_WIG : WADE} name="WADE" x={500} y={FRONT} s={1} pose={t > WIG ? "shrug" : "limp"} eyes="sad" mouth={t > WIG ? "wavy" : "frown"} t={t} squash={t > WIG && t < WIG + 0.2 ? 0.2 : 0} />
          {t < WIG && t > WIG - 0.5 && (
            <Svg z={10}>
              <path d="M-60,0 Q-50,-70 10,-60 Q80,-50 66,0 Q20,-40 -60,0 Z" fill="#C8A04A" {...ol} transform={`translate(500 ${FRONT - 280 - (WIG - t) * 1400}) rotate(-9)`} />
            </Svg>
          )}
        </Stage>
      ) : (
        <Stage place="lot" t={t} z={1.12}>
          <Svg>
            <Car x={250} y={FRONT - 90} s={0.9} c="#E8B04A" price="₹ CHEAP" />
            <Car x={840} y={FRONT - 110} s={0.8} c="#C8423A" price="50% OFF" flip />
          </Svg>
          <Fig who={WADE_WIG} name="WADE" x={540} y={FRONT + 30} s={1} pose={poseAt(t, [[W.job, "wave"], [W.job + 0.9, "point"], [W.job + 1.4, "wave"]])} eyes="happy" mouth="grin" t={t} />
        </Stage>
      )}
      {tag(t, W.vanessa + 0.15, "VANESSA: GONE 💔", 400, 340, "#E06A9A", "#fff", -3, 60, W.job - 0.1)}
      {tag(t, 17.4, "SUIT: IN THE CUPBOARD", 560, 460, "#fff", INK, 2, 52, W.job - 0.1)}
      {tag(t, WIG + 0.1, "HAIR: A WIG 💇", 420, 580, "#C8A04A", INK, -2, 56, W.job - 0.1)}
      {tag(t, W.job + 0.1, "JOB?", 540, 320, "#fff", INK, -3, 80, W.job + 0.9)}
      {tag(t, W.job + 1.0, "USED CAR SALESMAN 🚗", 540, 320, "#FFD43B", INK, 2, 62)}
      <Sfx at={at(W.vanessa + 0.15)} src={S("slidedown")} vol={0.2} />
      <Sfx at={at(17.3)} src={S("knock")} vol={0.28} />
      <Sfx at={at(WIG)} src={S("plop")} vol={0.35} />
      <Sfx at={at(W.job + 1.0)} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 5. Birthday party; the time cops grab him ── */
export const PartyD: React.FC = () => {
  const { t, at } = useOD("party");
  const GRAB = 22.5;
  const door = c01((t - GRAB + 0.5) / 0.3);
  const yank = c01((t - GRAB) / 0.35);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="room" t={t} z={1.14}>
        <Svg>
          {[150, 330, 700, 900].map((x, i) => (
            <g key={x} transform={`translate(${x} ${500 + Math.sin(t * 2 + i) * 14})`}>
              <path d="M0,60 q10,80 -6,190" stroke={INK} strokeWidth={3} fill="none" />
              <ellipse cx={0} cy={0} rx={50} ry={62} fill={["#E5333B", "#FFD43B", "#3A8AE8", "#4AD86A"][i]} {...ol} />
            </g>
          ))}
          <rect x={860} y={FRONT - 420} width={190 * door} height={420} rx={8} fill="#FFB84A" {...ol} opacity={door > 0 ? 1 : 0} />
          <g transform={`translate(300 ${FRONT - 40})`}>
            <rect x={-80} y={-70} width={160} height={70} rx={10} fill="#F2A6C8" {...ol} />
            <rect x={-60} y={-120} width={120} height={56} rx={10} fill="#FFF4E0" {...ol} />
            {[-30, 0, 30].map((k) => <rect key={k} x={k - 4} y={-150} width={8} height={32} fill="#3A8AE8" stroke={INK} strokeWidth={3} />)}
            {[-30, 0, 30].map((k) => <circle key={`f${k}`} cx={k} cy={-158 + Math.sin(t * 20 + k) * 2} r={7} fill="#FFD43B" />)}
          </g>
        </Svg>
        {[0, 1, 2].map((i) => <Fig key={i} who={GUEST(i)} x={110 + i * 150 + (i === 2 ? 60 : 0)} y={FRONT - 20 + (i % 2) * 30} s={0.82} pose={yank > 0 ? "surrender" : "cheer"} eyes={yank > 0 ? "shocked" : "happy"} mouth={yank > 0 ? "o" : "grin"} t={t} seed={i} />)}
        <Fig who={AGENT} x={tw(t, [[GRAB - 0.4, 1200], [GRAB, 800], [GRAB + 0.4, 1250]])} y={FRONT} s={0.92} flip pose="punchL" eyes="angry" mouth="flat" t={t} />
        <Fig who={WADE_WIG} name="WADE" x={600 + yank * 700} y={FRONT} s={1} rot={yank * 50} pose={yank > 0 ? "flail" : "cheer"} eyes={yank > 0 ? "shocked" : "happy"} mouth={yank > 0 ? "o" : "grin"} t={t} />
      </Stage>
      <SpeedLines t={t} x={980} y={1200} dx={1} dy={0} on={yank > 0 && yank < 1 ? 1 : 0} />
      {tag(t, W.party + 0.1, "HAPPY BIRTHDAY, WADE 🎂", 540, 320, "#F2A6C8", INK, -3, 60, GRAB - 0.1)}
      {tag(t, GRAB + 0.1, "…KIDNAPPED BY TIME COPS 🚨", 540, 320, "#34466A", "#fff", 2, 56)}
      <Sfx at={at(W.party + 0.1)} src={S("popin")} vol={0.25} />
      <Sfx at={at(GRAB - 0.5)} src={S("zipup")} vol={0.22} />
      <Sfx at={at(GRAB)} src={S("snatch")} vol={0.35} />
    </AbsoluteFill>
  );
};

/** the wall screen: a planet hanging on an anchor */
const Screen: React.FC<{ t: number; sick: number; name: number; sink: number }> = ({ t, sick, name, sink }) => (
  <>
    <Svg>
      <rect x={190} y={330} width={700} height={640} rx={24} fill="#1E2430" {...ol} />
      <g transform={`translate(0 ${sink * 120})`}>
        <Planet x={540} y={520} r={120} t={t} sick={sick} />
        <path d="M540,640 L540,720" stroke="#B8BEC8" strokeWidth={10} strokeDasharray="14 8" opacity={1 - sink} />
      </g>
      <g opacity={1 - sink * 0.75}>
        <Anchor x={540} y={850} s={0.72} rot={sink * 24} c={sink > 0.5 ? "#5A6070" : "#B8BEC8"} />
      </g>
    </Svg>
    {name > 0 && <Sticker x={720} y={900} name="LOGAN" col={C.logan} k={name} rot={6} />}
  </>
);

/* ── 6. Mr. Paradox: your universe is dying; its anchor being died. Who? Logan ── */
export const OfficeD: React.FC = () => {
  const { t, at } = useOD("office");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="office" t={t} z={1.08} oy={1500}>
        <Screen t={t} sick={c01((t - 25.6) / 0.3)} name={pop(t, W.loganAns)} sink={smooth(c01((t - W.holds - 0.6) / 0.8))} />
        <Fig who={PARADOX} name="PARADOX" x={190} y={FRONT} s={0.92} pose={poseAt(t, [[W.paradox, "hips"], [W.paradox + 0.9, "point"], [W.who, "shrug"], [W.loganAns, "point"]])} eyes="smug" mouth={t % 0.4 < 0.2 ? "open" : "smirk"} t={t} />
        <Fig who={WADE_WIG} name="WADE" x={900} y={FRONT} s={0.92} flip pose={poseAt(t, [[W.paradox, "cross"], [25.6, "surrender"], [W.who, "think"], [W.loganAns, "facepalm"]])} eyes={t > 25.6 ? "shocked" : "side"} mouth={t > 25.6 ? "o" : "flat"} t={t} />
      </Stage>
      {tag(t, W.paradox + 1.4, "YOUR UNIVERSE IS DYING ☠️", 540, 260, "#E5333B", "#fff", -2, 56, W.because + 0.2)}
      {tag(t, W.because + 0.3, "ITS ANCHOR BEING DIED ⚓", 540, 260, "#fff", INK, 2, 56, W.who)}
      {tag(t, W.who + 0.05, "WHO'S THE ANCHOR? 🤔", 540, 260, "#FFD43B", INK, -3, 60, W.loganAns)}
      {tag(t, W.holds + 0.1, "HE HELD IT ALL UP", 540, 260, C.logan, "#fff", 2, 60)}
      {stamp(t, W.loganAns + 0.1, "LOGAN ✝", 540, 640, "#E5333B", -10, 110)}
      <Sfx at={at(25.6)} src={S("slidedown")} vol={0.25} />
      <Sfx at={at(W.who)} src={S("blip")} vol={0.2} />
      <Sfx at={at(W.loganAns + 0.1)} src={S("tapedown")} vol={0.32} />
      <Sfx at={at(W.holds + 0.6)} src={S("zipdown")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 7. Paradox can't wait: the Time Ripper. Wade steals the pad and runs ── */
export const RipperD: React.FC = () => {
  const { t, at } = useOD("ripper");
  const run = c01((t - W.tempad - 0.5) / 1.1);
  const grab = t > W.tempad + 0.25;
  const paradoxLook: Look = PARADOX;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="office" t={t} z={1.1} oy={1500} x={shk(t, W.ripper + 0.2, 10)}>
        <Svg>
          <g transform={`translate(0 ${(1 - snap(c01((t - W.ripper) / 0.35))) * -1500})`}>
            <Machine x={540} y={FRONT - 150} t={t} k={c01((t - W.ripper - 0.6) / 1.4) * 0.7} />
          </g>
          <g transform={`translate(540 ${520 + Math.sin(t * 30) * 6 * c01((t - W.ripper - 0.8) / 1)})`}>
            <Planet x={0} y={0} r={84} t={t} sick={1} />
          </g>
          {!grab && (
            <g transform={`translate(830 ${FRONT - 150})`}>
              <rect x={-22} y={-30} width={44} height={60} rx={8} fill="#E8892E" {...ol} />
            </g>
          )}
          <rect x={760} y={FRONT - 120} width={150} height={20} rx={6} fill="#6A4424" {...ol} />
          <rect x={822} y={FRONT - 100} width={24} height={100} fill="#6A4424" {...ol} />
        </Svg>
        <Fig who={paradoxLook} name="PARADOX" x={210} y={FRONT} s={0.92} pose={poseAt(t, [[W.impatient, "think"], [W.ripper, "raiseR"], [W.tempad + 0.4, "surrender"]])} eyes={t > W.tempad + 0.4 ? "shocked" : "smug"} mouth={t > W.tempad + 0.4 ? "o" : "smirk"} t={t} />
        <Fig who={WADE_WIG} name="WADE" x={tw(t, [[W.tempad - 0.3, 930], [W.tempad + 0.25, 880]]) - run * 1300} y={FRONT} s={0.92} flip={run > 0 || t < W.tempad} pose={run > 0 ? walking(t, 2.4) : grab ? "raiseR" : "think"} eyes={grab ? "smug" : "side"} mouth={grab ? "grin" : "flat"} t={t} holdR={grab ? pad : undefined} />
      </Stage>
      <SpeedLines t={t} x={400} y={1260} dx={-1} dy={0} on={run > 0 && run < 1 ? 1 : 0} />
      {tag(t, W.impatient + 0.1, "PARADOX: TOO SLOW ⏱️", 540, 260, "#fff", INK, -3, 58, W.ripper)}
      {tag(t, W.ripper + 0.4, "KILL THE UNIVERSE FASTER", 540, 260, "#E5333B", "#fff", 2, 54, W.tempad - 0.1)}
      {tag(t, W.tempad + 0.3, "YOINK! 🏃💨", 540, 260, "#E8892E", "#fff", -3, 76)}
      <Sfx at={at(W.impatient + 0.1)} src={S("tick")} vol={0.2} />
      <Sfx at={at(W.impatient + 0.5)} src={S("tick")} vol={0.2} />
      <Sfx at={at(W.ripper + 0.3)} src={S("land")} vol={0.3} />
      <Sfx at={at(W.ripper + 0.9)} src={S("riser")} vol={0.16} />
      <Sfx at={at(W.tempad + 0.25)} src={S("snatch")} vol={0.32} />
      <Sfx at={at(W.tempad + 0.6)} src={S("zipup")} vol={0.25} />
    </AbsoluteFill>
  );
};
export { Dust, pick };
