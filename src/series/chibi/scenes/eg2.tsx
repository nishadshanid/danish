import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { CAP, HammerArt, hammer, IRONMAN, shield } from "../cast";
import { ANT_Q, CAP_Q, HAWK_Q, HULK_Q, NEB_Q, NEBULA, SMARTHULK, THOR_Q, TONY_Q, WARMACHINE, WIDOW_Q, brokenShield, nanoGauntlet } from "../castEG";
import { CAP_IW, STONES, stormbreaker, THANOS, THOR_IW } from "../castIW";
import { Bubble, Burst, PlaceTag, SpeedLines } from "../fx";
import { Bolt, Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, walk } from "../rig";
import { Cam, GY } from "../sets";
import { Vormir } from "../setsIW";
import { AsgardHall, Battlefield, Compound, Corridor, Morag, Quantum } from "../setsEG";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";

const Panel: React.FC<{ t: number; at: number; top: number; from: -1 | 1; label: string; children: (lt: number) => React.ReactNode }> = ({ t, at, top, from, label, children }) => {
  if (t < at) return null;
  const k = outC(c01((t - at) / 0.35));
  return (
    <div style={{ position: "absolute", left: 40 + from * (1 - k) * 1100, top, width: 1000, height: 420, borderRadius: 26, border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, overflow: "hidden", transform: `rotate(${(1 - k) * from * 6}deg)` }}>
      <div style={{ position: "absolute", left: -40, top: -1100, width: 1080, height: 1920 }}>{children(t - at)}</div>
      <div style={{ position: "absolute", left: 18, top: 14, background: "#F2C040", border: `5px solid ${INK}`, borderRadius: 10, padding: "0 14px", fontFamily: "Bebas Neue", fontSize: 44, color: INK }}>{label}</div>
    </div>
  );
};

/* ── 6. Time heist (9.0 s) ── */
export const EG_HEIST_SEC = 9.0;
export const HeistEG: React.FC = () => {
  const t = useT();
  const PANELS = 2.3;
  if (t < PANELS) {
    const team = [CAP_Q, TONY_Q, THOR_Q, HULK_Q, WIDOW_Q, HAWK_Q, ANT_Q, NEB_Q];
    const shrink = c01((t - 1.5) / 0.6);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Quantum t={t} />
        {team.map((l, i) => {
          const row = i < 4 ? 0 : 1;
          const x = 200 + (i % 4) * 230 + row * 60;
          return <Actor key={i} who={l} x={540 + (x - 540) * (1 - shrink)} y={(row ? FRONT + 60 : GY + 40) - shrink * 500} s={(row ? 1.0 : 0.85) * (1 - shrink * 0.95)} pose={i % 2 ? "hips" : "cross"} eyes="angry" mouth="flat" gaze={(540 - x) / 900} t={t} seed={i} />;
        })}
        <FlashW t={t} at={1.5} k={0.5} color="255,120,220" />
        <Sfx at={0.2} src={S("riser")} vol={0.35} />
        <Sfx at={1.5} src={S("zipdown")} vol={0.45} />
      </AbsoluteFill>
    );
  }
  const PY = 1100 + 400; // feet inside the panel's stage
  return (
    <AbsoluteFill style={{ background: "#1E1630", overflow: "hidden" }}>
      <Panel t={t} at={PANELS} top={300} from={-1} label="NEW YORK 2012">
        {(lt) => (
          <>
            <Corridor t={t} />
            <Actor who={CAP_Q} x={320} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.3, "punch"], [0.8, "stand"], [1.2, "shrug"]])} eyes={lt > 1.2 ? "normal" : "angry"} mouth={lt > 1.2 ? "smirk" : "flat"} gaze={0.5} t={t} seed={1} />
            <Actor who={CAP} x={740} y={PY} s={0.92} pose={poseAt(lt, [[0, "block"], [0.3, "flail"], [0.8, "block"]])} eyes={lt > 1.2 ? "shocked" : "angry"} mouth={lt > 1.2 ? "o" : "flat"} gaze={-0.5} t={t} seed={2} holdR={shield} />
            <Bubble t={lt} at={1.2} x={180} y={PY - 330} tx={300} ty={PY - 260} icon="heart" r={52} />
            <Bubble t={lt} at={1.4} x={880} y={PY - 330} tx={760} ty={PY - 260} icon="?" r={52} />
          </>
        )}
      </Panel>
      <Panel t={t} at={PANELS + 2.0} top={740} from={1} label="ASGARD 2013">
        {(lt) => {
          const fly = c01((lt - 0.4) / 0.6);
          return (
            <>
              <AsgardHall t={t} />
              <Actor who={THOR_Q} x={420} y={PY} s={0.95} pose={poseAt(lt, [[0, "stand"], [0.3, "raiseR"]])} eyes={lt > 1.0 ? "happy" : "normal"} mouth={lt > 1.0 ? "grin" : "o"} gaze={0.5} t={t} seed={3} holdR={lt > 1.0 ? hammer : undefined} />
              <Svg>{lt > 0.3 && lt < 1.0 && <HammerArt x={1000 - 560 * outC(fly)} y={PY - 260 - 60 * fly} ang={-60 + 60 * fly} k={1.3} glow={1} />}</Svg>
              <SpeedLines t={t} x={1000 - 560 * outC(fly)} y={PY - 260} dx={-1} dy={0} on={lt > 0.3 && lt < 1.0 ? 1 : 0} n={5} len={180} spread={30} />
              <Bubble t={lt} at={1.1} x={700} y={PY - 330} tx={500} ty={PY - 260} icon="heart" r={56} />
            </>
          );
        }}
      </Panel>
      <Panel t={t} at={PANELS + 4.0} top={1180} from={-1} label="MORAG 2014">
        {(lt) => (
          <>
            <Morag t={t} />
            <Actor who={WARMACHINE} x={600} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.4, "raiseR"]])} eyes="happy" gaze={-0.3} t={t} seed={4} />
            <Actor who={NEBULA} x={340} y={PY} s={0.92} pose="cross" eyes="smug" mouth="smirk" gaze={0.5} t={t} seed={5} />
            <Svg>
              <g transform={`translate(${650} ${PY - 380 - c01((lt - 0.4) / 0.4) * 60})`}>
                <circle r={40} fill={STONES[0]} opacity={0.35} />
                <circle r={16} fill={STONES[0]} stroke={INK} strokeWidth={4} />
              </g>
            </Svg>
          </>
        )}
      </Panel>
      <Sfx at={PANELS} src={S("whip")} vol={0.35} />
      <Sfx at={PANELS + 0.3} src={S("punch")} vol={0.4} />
      <Sfx at={PANELS + 1.2} src={S("pop")} vol={0.3} />
      <Sfx at={PANELS + 2.0} src={S("whip")} vol={0.35} />
      <Sfx at={PANELS + 2.4} src={S("whoosh")} vol={0.4} />
      <Sfx at={PANELS + 3.0} src={S("clang")} vol={0.4} />
      <Sfx at={PANELS + 4.0} src={S("whip")} vol={0.35} />
      <Sfx at={PANELS + 4.4} src={S("magic")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 7. Vormir: Natasha's sacrifice (6.0 s, quiet) ── */
export const EG_VORMIR_SEC = 6.0;
export const VormirEG: React.FC = () => {
  const t = useT();
  const JUMP = 2.2, SOUL = 3.6;
  const run = c01((t - 1.4) / (JUMP - 1.4));
  const fall = c01((t - JUMP) / 0.7);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={0.45}>
        <Cam z={1.15 + 0.16 * smooth(t / EG_VORMIR_SEC)} oy={1320} x={(t - 3) * 8}>
          <Vormir t={t} flash={t > SOUL && t < SOUL + 0.8 ? 0.6 * (1 - (t - SOUL) / 0.8) : 0} />
          {fall < 1 && (
            <Actor who={WIDOW_Q} x={500 + 280 * run + fall * 100} y={FRONT - 40 + fall * fall * 700} s={1.1} pose={t < 1.4 ? "stand" : t < JUMP ? addPose(poseAt(0, [[0, "stand"]]), walk(t, 2.6, 1)) : "flail"} rot={fall * 30} eyes={t > 1.2 ? "closed" : "sad"} mouth="smile" gaze={0.5} t={t} seed={1} opacity={1 - fall} />
          )}
          <Actor who={HAWK_Q} x={360} y={FRONT - 40} s={1.1} pose={poseAt(t, [[0, "stand"], [JUMP - 0.2, "point"], [SOUL + 0.3, "kneel"]])} eyes={pick<Eyes>(t, [[0, "sad"], [JUMP - 0.2, "shocked"], [SOUL, "closed"]])} mouth={t > JUMP ? "open" : "frown"} gaze={0.6} t={t} seed={2} />
          <Bubble t={t} at={0.4} until={1.3} x={620} y={FRONT - 760} tx={520} ty={FRONT - 480} icon="heart" r={58} />
          <Bubble t={t} at={JUMP} until={SOUL} x={260} y={FRONT - 760} tx={340} ty={FRONT - 480} icon="!" r={62} />
          <Svg>
            {t > SOUL && (
              <g transform={`translate(${430} ${FRONT - 200 - c01((t - SOUL) / 1) * 60})`}>
                <circle r={50} fill={STONES[3]} opacity={0.35} />
                <circle r={15} fill={STONES[3]} stroke={INK} strokeWidth={4} />
              </g>
            )}
          </Svg>
          <PlaceTag t={t} at={0.2} until={1.4} text="VORMIR" y={300} color="#F28A2E" />
        </Cam>
      </Grade>
      <Sfx at={JUMP - 0.1} src={S("zipdown")} vol={0.3} />
      <Sfx at={JUMP + 0.1} src="audio/sfx/heartbeat.wav" vol={0.35} />
      <Sfx at={SOUL} src={S("magic")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 8. Hulk snaps everyone back (5.0 s) ── */
export const EG_HULK_SEC = 5.0;
export const HulkSnapEG: React.FC = () => {
  const t = useT();
  const SNAP = 1.9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.18 + 0.1 * smooth(t / EG_HULK_SEC)} oy={1320} x={t < SNAP ? Math.sin(t * 40) * 4 * c01((t - 0.5) / 1) : shk(t, SNAP, 20)}>
        <Compound t={t} />
        <Actor who={SMARTHULK} x={540} y={FRONT} s={1.0} pose={poseAt(t, [[0, "stand"], [0.4, { ra: 160, re: 0, la: 30, le: -20 }], [SNAP + 0.4, { ra: 40, re: 0, la: 30, le: -20, ht: 10 }]])} eyes={pick<Eyes>(t, [[0, "angry"], [0.6, "closed"], [SNAP + 0.4, "dizzy"]])} mouth={pick<Mouth>(t, [[0, "flat"], [0.6, "teeth"], [SNAP + 0.4, "wavy"]])} t={t} seed={1} holdR={nanoGauntlet(6, t > 0.4 && t < SNAP + 0.3 ? 1 : 0.2)} />
        <Actor who={TONY_Q} x={220} y={FRONT + 40} s={1.05} pose={t > SNAP ? "surrender" : "block"} eyes={t > SNAP ? "shocked" : "angry"} mouth="o" gaze={0.5} t={t} seed={2} />
        <Actor who={HAWK_Q} x={860} y={FRONT + 40} s={1.05} pose={t > 3.0 ? "cheer" : "block"} eyes={t > 3.0 ? "happy" : "angry"} mouth={t > 3.0 ? "grin" : "flat"} gaze={-0.5} t={t} seed={3} />
        <Svg>
          {t > SNAP + 0.5 && [0, 1, 2].map((i) => <ellipse key={i} cx={600 + i * 20} cy={FRONT - 540 - ((t * 60 + i * 40) % 160)} rx={20} ry={14} fill="#7A7A80" opacity={0.5} />)}
          {t > 2.8 &&
            Array.from({ length: 7 }, (_, i) => {
              const x = ((t - 2.8) * 260 + i * 140) % 1300 - 100;
              const y = 520 + (i % 3) * 70 + Math.sin(t * 6 + i) * 10;
              const f = Math.sin(t * 14 + i) * 10;
              return <path key={i} d={`M${x - 20},${y - f} Q${x - 10},${y - 14} ${x},${y} Q${x + 10},${y - 14} ${x + 20},${y - f}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
            })}
        </Svg>
        <Bubble t={t} at={3.4} x={860} y={FRONT - 720} tx={860} ty={FRONT - 440} icon="phone" r={64} />
      </Cam>
      <FlashW t={t} at={SNAP} k={1} len={0.6} />
      <Sfx at={0.4} src={S("magic")} vol={0.45} />
      <Sfx at={0.6} src={S("riser")} vol={0.4} />
      <Sfx at={SNAP - 0.01} src={S("snap")} vol={0.8} />
      <Sfx at={3.4} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 9. Thanos bombs the compound (5.0 s) ── */
export const EG_BOMB_SEC = 5.0;
export const BombEG: React.FC = () => {
  const t = useT();
  const BOOM = 1.9;
  const ruined = t > BOOM + 0.2 ? 1 : 0;
  const thIn = c01((t - 3.0) / 1.0);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.12 + 0.08 * smooth(t / EG_BOMB_SEC)} oy={1320} x={shk(t, BOOM, 36, 0.8) + (t > 0.8 && t < BOOM ? Math.sin(t * 50) * 4 : 0)} y={shk(t, BOOM, 26, 0.8)}>
        <Compound t={t} ruined={ruined} />
        <Svg>
          {t < BOOM + 0.6 && (
            <g transform={`translate(540 ${260 + (1 - c01(t / 0.8)) * -300})`}>
              <ellipse rx={560} ry={130} fill="#3A3048" stroke={INK} strokeWidth={8} />
              <ellipse rx={380} ry={70} fill="#55505F" />
            </g>
          )}
          {t > 0.8 && t < BOOM && Array.from({ length: 10 }, (_, i) => {
            const k = ((t - 0.8) * 3 + i * 0.13) % 1;
            const x = 120 + i * 92;
            return <line key={i} x1={x} y1={380 + k * 600} x2={x} y2={380 + k * 600 + 140} stroke="#FFB33B" strokeWidth={14} strokeLinecap="round" />;
          })}
        </Svg>
        {thIn > 0 && <Actor who={THANOS} x={1150 - 400 * outC(thIn)} y={FRONT} s={0.92} pose={thIn < 1 ? addPose(poseAt(0, [[0, "stand"]]), walk(t, 1, 0.8)) : "hips"} eyes="smug" mouth="smirk" gaze={-0.5} t={t} seed={1} />}
        {[1.0, 1.3, 1.6].map((a, i) => <Burst key={i} t={t} at={a} x={260 + i * 280} y={GY - 200} r={110} color="#FF9A3B" len={0.4} />)}
        <Burst t={t} at={BOOM} x={540} y={GY - 300} r={340} color="#FFB33B" len={0.8} word="BOOM!" />
      </Cam>
      <FlashW t={t} at={BOOM} k={0.9} color="255,200,140" len={0.7} />
      <Sfx at={0.0} src={S("rumble")} vol={0.45} />
      <Sfx at={1.0} src={S("punch")} vol={0.35} />
      <Sfx at={1.3} src={S("land")} vol={0.35} />
      <Sfx at={BOOM - 0.02} src={S("explode")} vol={0.6} />
      <Sfx at={3.0} src={S("knock")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 10. Big three vs Thanos: Cap lifts Mjolnir (7.0 s) ── */
export const EG_BIG3_SEC = 7.0;
export const Big3EG: React.FC = () => {
  const t = useT();
  const CATCH = 2.2, STRIKE = 3.2, BREAK = 5.4;
  const fly = c01((t - 1.6) / (CATCH - 1.6));
  const capX = t < STRIKE ? 220 : t < BREAK ? 220 + 220 * outC(c01((t - STRIKE) / 0.4)) : 480 - 300 * outC(c01((t - BREAK) / 0.4));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.06 * smooth(t / EG_BIG3_SEC)} oy={1320} x={shk(t, STRIKE + 0.4, 16) + shk(t, BREAK, 24)}>
        <Battlefield t={t} />
        <Actor who={THANOS} x={760} y={FRONT} s={0.92} pose={poseAt(t, [[0, { la: 60, le: -40, ra: 40, re: -60 }], [STRIKE + 0.4, "flail"], [4.4, "stand"], [BREAK - 0.3, "raiseR"], [BREAK, "punchL"]], 0.18)} eyes={pick<Eyes>(t, [[0, "smug"], [CATCH, "shocked"], [4.4, "angry"]])} mouth={pick<Mouth>(t, [[0, "smirk"], [CATCH, "o"], [4.4, "teeth"]])} gaze={-0.5} t={t} seed={1} holdR={stormbreaker} />
        <Actor who={THOR_IW} x={470} y={FRONT + 70} s={1.05} pose="limp" rot={70} eyes={t > CATCH + 0.2 ? "happy" : "closed"} mouth={t > CATCH + 0.2 ? "grin" : "frown"} t={t} seed={2} />
        <Actor who={IRONMAN} x={120} y={GY + 50} s={0.85} pose="limp" rot={-80} eyes="closed" t={t} seed={3} />
        <Actor who={CAP_IW} x={capX} y={FRONT} s={1.15} pose={poseAt(t, [[0, "block"], [CATCH - 0.1, "raiseR"], [STRIKE, "punch"], [4.0, "raiseR"], [BREAK, "flail"], [BREAK + 0.5, "kneel"]], 0.18)} eyes={pick<Eyes>(t, [[0, "angry"], [BREAK, "shocked"], [BREAK + 0.6, "angry"]])} mouth="flat" gaze={0.5} t={t} seed={4} holdR={t > CATCH ? hammer : undefined} holdL={t < BREAK ? shield : brokenShield} />
        <Svg>{fly > 0 && fly < 1 && <HammerArt x={-100 + (capX + 80 - -100) * outC(fly)} y={700 + (FRONT - 520 - 700) * fly} ang={-90 + fly * 90} k={1.3} glow={1} />}</Svg>
        <SpeedLines t={t} x={-100 + (capX + 80 + 100) * outC(fly)} y={700 + (FRONT - 520 - 700) * fly} dx={1} dy={0.3} on={fly > 0 && fly < 1 ? 1 : 0} n={5} len={180} spread={30} />
        <Svg>{t > STRIKE + 0.2 && t < STRIKE + 0.6 && <Bolt x1={capX + 60} y1={-100} x2={720} y2={FRONT - 300} seed={7} w={16} />}</Svg>
        <Burst t={t} at={STRIKE + 0.4} x={720} y={FRONT - 330} r={170} color="#9BE6FF" word="ZAP!" />
        <Burst t={t} at={BREAK} x={capX + 40} y={FRONT - 300} r={150} color="#FFD43B" word="CRACK!" />
        <Bubble t={t} at={CATCH + 0.2} until={STRIKE + 0.6} x={600} y={FRONT - 760} tx={560} ty={FRONT - 260} r={104}>
          <g transform="scale(1.35)">
            <path d="M0,34 C-46,4 -44,-30 -20,-34 C-8,-36 0,-26 0,-18 C0,-26 8,-36 20,-34 C44,-30 46,4 0,34 Z" fill="#E5333B" stroke={INK} strokeWidth={5} />
            <text y={8} textAnchor="middle" fontFamily="Bebas Neue" fontSize={30} fill="#fff">I KNEW IT!</text>
          </g>
        </Bubble>
      </Cam>
      <Sfx at={1.6} src={S("whoosh")} vol={0.4} />
      <Sfx at={CATCH} src={S("clang")} vol={0.45} />
      <Sfx at={CATCH + 0.2} src={S("popin")} vol={0.35} />
      <Sfx at={STRIKE + 0.2} src={S("zap")} vol={0.45} />
      <Sfx at={STRIKE + 0.4} src={S("punch")} vol={0.45} />
      <Sfx at={BREAK - 0.01} src={S("bigboom")} vol={0.45} />
    </AbsoluteFill>
  );
};

