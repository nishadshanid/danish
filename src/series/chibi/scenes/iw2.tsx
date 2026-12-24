import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor } from "../Actor";
import { IRONMAN, TONY } from "../cast";
import { GAMORA, gauntlet, GauntletArt, GROOT, mandala, ROCKET, SPIDEY, STARLORD, STONES, STRANGE, THANOS, THOR_IW } from "../castIW";
import { Bubble, Burst, PlaceTag } from "../fx";
import { Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, walk } from "../rig";
import { Cam, GY, Space } from "../sets";
import { Titan, Vormir } from "../setsIW";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";

/* ── 6. Thor splats on the Guardians' windscreen; Thor flexes; leaves with Rocket + Groot (6.0 s) ── */
export const IW_GUARD_SEC = 6.0;
export const GuardiansScene: React.FC = () => {
  const t = useT();
  const SPLAT = 0.75, INSIDE = 1.7;
  if (t < INSIDE) {
    const k = c01((t - 0.1) / (SPLAT - 0.1));
    const sx = 1300 - 760 * k, sy = 300 + 700 * k;
    const s = 0.4 + 1.3 * k * k;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Space t={t} />
        <Actor who={THOR_IW} x={t < SPLAT ? sx : 540} y={t < SPLAT ? sy + 300 * s : 1260 + (t - SPLAT) * 120} s={t < SPLAT ? s : 1.7} pose={t < SPLAT ? "flail" : "cheer"} rot={t < SPLAT ? t * 600 : 0} eyes={t < SPLAT ? "closed" : "dizzy"} mouth="o" t={t} seed={1} shadow={false} squash={t > SPLAT && t < SPLAT + 0.15 ? -0.3 : 0} />
        <Svg>
          <circle cx={540} cy={960} r={560} fill="none" stroke="#3A3E48" strokeWidth={60} />
          <circle cx={540} cy={960} r={530} fill="rgba(190,235,255,0.12)" stroke={INK} strokeWidth={8} />
          {t > SPLAT && <path d={`M440,820 l-60,-80 M600,840 l70,-60 M520,1100 l-30,90 M640,1060 l80,40`} stroke="#fff" strokeWidth={5} opacity={0.8} />}
        </Svg>
        <Sfx at={0.1} src={S("whoosh")} vol={0.4} />
        <Sfx at={SPLAT - 0.01} src={S("knock")} vol={0.6} />
        <Sfx at={SPLAT} src={S("bloop")} vol={0.45} />
      </AbsoluteFill>
    );
  }
  const lt = t - INSIDE;
  const exit = c01((t - 4.9) / 1.0);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1320}>
        <Space t={t} />
        <Svg>
          <rect x={0} y={GY - 40} width={1080} height={900} fill="#4A4E5A" />
          <line x1={0} y1={GY - 40} x2={1080} y2={GY - 40} stroke={INK} strokeWidth={5} />
          <rect x={0} y={320} width={1080} height={80} fill="#3A3E48" />
        </Svg>
        <Actor who={STARLORD} x={210} y={FRONT} s={1.15} pose={poseAt(lt, [[0, "hips"], [1.2, "cross"]])} eyes={lt > 1.0 ? "angry" : "normal"} mouth={lt > 1.0 ? "flat" : "smile"} gaze={0.5} t={t} seed={2} />
        <Actor who={GAMORA} x={390} y={FRONT} s={1.12} pose="hips" eyes={lt > 0.8 ? "happy" : "normal"} mouth="smile" gaze={0.5} t={t} seed={3} />
        <Actor who={ROCKET} x={560 + exit * exit * 700} y={FRONT} s={1.15} pose={addPose(poseAt(lt, [[0, "hips"], [2.6, "point"]]), exit > 0 ? walk(t, 2, 1) : {})} eyes="smug" mouth="smirk" gaze={0.4} t={t} seed={4} />
        <Actor who={GROOT} x={680 + exit * exit * 700} y={FRONT} s={1.1} pose={exit > 0 ? addPose(POSE_STAND, walk(t, 2, 1)) : "stand"} eyes="normal" mouth="flat" gaze={0.4} t={t} seed={5} />
        <Actor who={THOR_IW} x={870 + exit * exit * 700} y={FRONT} s={1.2} pose={addPose(poseAt(lt, [[0, "stand"], [0.4, "cheer"], [1.6, "hips"], [2.6, "point"]]), exit > 0 ? walk(t, 2, 1) : {})} eyes={lt > 0.4 ? "happy" : "normal"} mouth="grin" gaze={-0.4} t={t} seed={1} />
        <Bubble t={t} at={INSIDE + 0.5} until={INSIDE + 1.6} x={400} y={FRONT - 720} tx={390} ty={FRONT - 440} icon="heart" r={60} />
        <Bubble t={t} at={INSIDE + 1.1} until={INSIDE + 2.6} x={190} y={FRONT - 720} tx={210} ty={FRONT - 440} icon="anger" r={60} />
        <Bubble t={t} at={INSIDE + 2.4} until={5.0} x={830} y={FRONT - 760} tx={870} ty={FRONT - 470} r={84} thought>
          <g transform="translate(-6 -50) scale(0.8)">
            <path d="M0,0 L0,90" stroke="#6B4A2A" strokeWidth={12} strokeLinecap="round" />
            <path d="M6,20 Q60,10 62,56 Q50,80 6,74 Z" fill="#B8BEC8" stroke={INK} strokeWidth={6} />
          </g>
        </Bubble>
      </Cam>
      <Sfx at={INSIDE} src={S("whip")} vol={0.3} />
      <Sfx at={INSIDE + 0.4} src={S("ding")} vol={0.3} />
      <Sfx at={INSIDE + 0.5} src={S("pop")} vol={0.3} />
      <Sfx at={INSIDE + 1.1} src={S("bloop")} vol={0.3} />
      <Sfx at={INSIDE + 2.4} src={S("popin")} vol={0.35} />
      <Sfx at={4.9} src={S("jet")} vol={0.4} />
    </AbsoluteFill>
  );
};
const POSE_STAND = { la: 10, le: 4, ra: 10, re: 4, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 0 };

/* ── 7. Vormir: the Soul Stone's price (6.5 s, quiet) ── */
export const IW_VORMIR_SEC = 6.5;
export const VormirScene: React.FC = () => {
  const t = useT();
  const FALL = 2.8, SOUL = 3.7;
  const gFall = c01((t - FALL) / 0.6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={0.35}>
        <Cam z={1.14 + 0.2 * smooth(t / IW_VORMIR_SEC)} oy={1320} x={(t - 3) * 10}>
          <Vormir t={t} flash={t > SOUL && t < SOUL + 0.8 ? 0.6 * (1 - (t - SOUL) / 0.8) : 0} />
          <Actor who={THANOS} x={440} y={FRONT - 40} s={0.95} pose={poseAt(t, [[0, "stand"], [1.0, "facepalm"], [2.5, { la: 30, le: -20, ra: 80, re: -10 }], [SOUL + 0.4, "kneel"]])} eyes={pick<Eyes>(t, [[0, "sad"], [2.5, "closed"], [SOUL + 0.3, "sad"]])} mouth="frown" gaze={0.5} t={t} seed={1} holdL={gauntlet(t > SOUL + 0.2 ? 4 : 3, t > SOUL && t < SOUL + 1 ? 1 : 0)} />
          {gFall < 1 && <Actor who={GAMORA} x={720 + gFall * 120} y={FRONT - 40 + gFall * gFall * 700} s={1.1} pose={gFall > 0 ? "flail" : poseAt(t, [[0, "hips"], [2.0, "surrender"]])} rot={gFall * 40} eyes={pick<Eyes>(t, [[0, "angry"], [2.0, "shocked"]])} mouth={t > 2.0 ? "o" : "flat"} gaze={-0.5} t={t} seed={2} opacity={1 - gFall} />}
          <Bubble t={t} at={0.5} until={2.3} x={220} y={FRONT - 760} tx={380} ty={FRONT - 520} icon="broken" r={70} thought />
          <Bubble t={t} at={1.3} until={2.6} x={430} y={FRONT - 820} tx={440} ty={FRONT - 520} icon="sweat" r={44} />
          <Svg>
            {t > SOUL && (
              <g transform={`translate(${440 + 70} ${FRONT - 280 - c01((t - SOUL) / 1) * 120}) scale(${1 + Math.sin(t * 6) * 0.1})`} opacity={1 - c01((t - SOUL - 1.2) / 0.5)}>
                <circle r={50} fill={STONES[3]} opacity={0.35} />
                <circle r={16} fill={STONES[3]} stroke={INK} strokeWidth={4} />
              </g>
            )}
          </Svg>
          <PlaceTag t={t} at={0.25} until={1.8} text="VORMIR" y={300} color="#F28A2E" />
        </Cam>
      </Grade>
      <Sfx at={0.5} src={S("bloop")} vol={0.2} />
      <Sfx at={FALL} src={S("zipdown")} vol={0.25} />
      <Sfx at={SOUL} src={S("magic")} vol={0.45} />
      <Sfx at={SOUL + 0.1} src="audio/sfx/heartbeat.wav" vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 8. Titan: almost got the gauntlet off — then Star-Lord (8.0 s) ── */
export const IW_TITAN_SEC = 8.0;
export const TitanScene: React.FC = () => {
  const t = useT();
  const PULL0 = 1.0, PUNCH = 4.0, BLAST = 5.0;
  const off = t < PUNCH ? c01((t - PULL0) / 2.4) * 0.75 : 0.75 * (1 - c01((t - 4.5) / 0.3));
  const fling = c01((t - BLAST) / 0.5);
  const thx = 540, thy = FRONT - 20;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.06 * smooth(t / IW_TITAN_SEC)} oy={1320} x={shk(t, PUNCH, 14) + shk(t, BLAST, 30, 0.6)} y={shk(t, BLAST, 20, 0.6)}>
        <Titan t={t} />
        <Svg>
          {/* web from Spidey to Thanos's right arm, orange bands from Strange */}
          {t < BLAST && <line x1={190} y1={GY - 200} x2={thx + 120} y2={thy - 260} stroke="#fff" strokeWidth={6} />}
          {t < BLAST && [0, 1].map((i) => <ellipse key={i} cx={thx} cy={thy - 180 - i * 120} rx={200} ry={34} fill="none" stroke="#FFAA3C" strokeWidth={8} opacity={0.85} transform={`rotate(${Math.sin(t * 3 + i) * 6} ${thx} ${thy - 180 - i * 120})`} />)}
        </Svg>
        <Actor who={THANOS} x={thx} y={thy} s={0.92} pose={poseAt(t, [[0, { la: 60, le: 0, ra: 70, re: 0 }], [PUNCH, "flail"], [4.5, "stand"], [BLAST - 0.2, { la: 160, le: 0 }], [BLAST + 0.4, "hips"]], 0.2)} eyes={pick<Eyes>(t, [[0, "closed"], [PUNCH, "shocked"], [4.4, "angry"]])} mouth={pick<Mouth>(t, [[0, "wavy"], [PUNCH, "o"], [4.4, "teeth"]])} t={t} seed={1} holdL={off > 0.05 ? undefined : gauntlet(4, t > BLAST - 0.2 && t < BLAST + 0.4 ? 1 : 0)} />
        <Svg>{off > 0.05 && <g transform={`translate(${thx - 130 - off * 200} ${thy - 260 + off * 40}) rotate(${-off * 40})`}><GauntletArt x={0} y={0} lit={4} s={1.3} t={t} /></g>}</Svg>
        <Actor who={SPIDEY} x={170 - fling * 300} y={GY + 60 - fling * 200} s={0.95} pose={t < BLAST ? "point" : "flail"} rot={fling * -80} eyes={t < BLAST ? "angry" : "shocked"} gaze={0.5} t={t} seed={2} />
        <Actor who={IRONMAN} x={thx - 230 - off * 120 - fling * 260} y={FRONT + 40 - fling * 150} s={1.05} pose={t < BLAST ? { la: 92, le: -10, ra: 70, re: -30, ll: 30, lk: -20, rl: 10, rk: 0, lean: -10, dy: 6, ht: 0 } : "flail"} rot={fling * -70} eyes="angry" gaze={0.6} t={t} seed={3} />
        <Actor who={STRANGE} x={820 + fling * 300} y={GY + 30 - fling * 200} s={0.95} pose={t < BLAST ? "block" : "flail"} rot={fling * 80} eyes={t < BLAST ? "angry" : "shocked"} mouth="flat" gaze={-0.5} t={t} seed={4} holdR={t < BLAST ? mandala : undefined} />
        <Actor who={STARLORD} x={t < 3.7 ? 920 : 920 - 200 * outC(c01((t - 3.7) / 0.3)) + fling * 400} y={FRONT + 60 - fling * 150} s={1.1} pose={poseAt(t, [[0, "point"], [3.2, "shrug"], [3.7, "punchL"], [4.3, "stand"], [BLAST, "flail"]], 0.15)} rot={fling * 70} eyes={pick<Eyes>(t, [[0, "normal"], [3.2, "sad"], [3.6, "angry"]])} mouth={pick<Mouth>(t, [[0, "smile"], [3.2, "frown"], [3.6, "teeth"]])} gaze={-0.5} t={t} seed={5} />
        <Bubble t={t} at={2.0} until={3.0} x={320} y={FRONT - 720} tx={280} ty={FRONT - 440} icon="check" r={58} />
        <Bubble t={t} at={3.1} until={4.0} x={900} y={FRONT - 720} tx={920} ty={FRONT - 440} icon="broken" r={64} />
        <Bubble t={t} at={4.1} until={5.0} x={250} y={FRONT - 760} tx={250} ty={FRONT - 460} icon="x" r={58} />
        <Burst t={t} at={PUNCH} x={thx + 60} y={thy - 420} r={130} word="NO!" />
        <Burst t={t} at={BLAST} x={thx - 60} y={thy - 380} r={300} color="#B36BFF" len={0.6} />
        <PlaceTag t={t} at={0.25} until={1.6} text="TITAN" y={300} color="#F28A2E" />
      </Cam>
      <FlashW t={t} at={BLAST} k={0.6} color="200,150,255" />
      <Sfx at={PULL0} src={S("riser")} vol={0.35} />
      <Sfx at={2.0} src={S("ding")} vol={0.25} />
      <Sfx at={3.1} src={S("bloop")} vol={0.3} />
      <Sfx at={PUNCH - 0.01} src={S("punch")} vol={0.55} />
      <Sfx at={4.1} src={S("pop")} vol={0.3} />
      <Sfx at={BLAST - 0.02} src={S("explode")} vol={0.5} />
    </AbsoluteFill>
  );
};

/* ── 9. Strange sees 14,000,605 futures; gives up the Time Stone (5.5 s) ── */
export const IW_STRANGE_SEC = 5.5;
export const StrangeScene: React.FC = () => {
  const t = useT();
  const GIVE = 3.4;
  const n = Math.floor(14000605 * smooth(c01((t - 0.3) / 1.8)));
  const fly = c01((t - GIVE) / 0.8);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1320}>
        <Titan t={t} />
        <AbsoluteFill style={{ background: `rgba(30,20,40,${t < 2.6 ? 0.35 : 0})` }} />
        {t < 2.6 &&
          [-3, -2, -1, 1, 2, 3].map((i) => (
            <Actor key={i} who={STRANGE} x={540 + Math.sin(t * 22 + i) * 70 * Math.abs(i)} y={FRONT - 60} s={1.1} pose="cross" eyes="closed" mouth="flat" t={t} seed={1} opacity={0.18} shadow={false} />
          ))}
        <Actor who={STRANGE} x={t < 2.6 ? 540 : 300} y={FRONT - (t < 2.6 ? 60 : 0)} s={1.1} pose={poseAt(t, [[0, "cross"], [2.6, "stand"], [GIVE - 0.2, "point"], [GIVE + 0.8, "stand"]])} eyes={t < 2.6 ? "closed" : "sad"} mouth="flat" gaze={t < 2.6 ? 0 : 0.5} t={t} seed={1} />
        {t > 2.6 && (
          <>
            <Actor who={TONY} x={600} y={FRONT + 20} s={1.0} pose="limp" rot={78} eyes={t > GIVE + 0.6 ? "shocked" : "closed"} mouth={t > GIVE + 0.6 ? "o" : "flat"} t={t} seed={2} />
            <Actor who={THANOS} x={860} y={FRONT} s={0.92} pose={poseAt(t, [[0, "stand"], [GIVE + 0.6, { la: 150, le: 10 }]])} eyes="smug" mouth="smirk" gaze={-0.5} t={t} seed={3} holdL={gauntlet(t > GIVE + 0.8 ? 5 : 4, t > GIVE + 0.8 && t < GIVE + 1.4 ? 1 : 0)} />
          </>
        )}
        <Svg>
          {fly > 0 && fly < 1 && (
            <g transform={`translate(${300 + 480 * outC(fly)} ${FRONT - 280 - Math.sin(fly * Math.PI) * 220})`}>
              <circle r={40} fill={STONES[4]} opacity={0.35} />
              <circle r={14} fill={STONES[4]} stroke={INK} strokeWidth={4} />
            </g>
          )}
        </Svg>
        {t > 0.3 && t < 2.6 && (
          <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 130, color: "#3BC46B", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke", letterSpacing: 4 }}>
            {n.toLocaleString("en-US")}
          </div>
        )}
        <Bubble t={t} at={2.2} until={3.3} x={540} y={FRONT - 760} tx={540} ty={FRONT - 470} r={86}>
          <text y={36} textAnchor="middle" fontFamily="Bebas Neue" fontSize={110} fill="#3BC46B" stroke={INK} strokeWidth={5} paintOrder="stroke">1</text>
        </Bubble>
        <Bubble t={t} at={GIVE + 0.9} x={620} y={FRONT - 520} tx={620} ty={FRONT - 260} icon="?" r={60} />
      </Cam>
      <Sfx at={0.3} src={S("riser")} vol={0.35} />
      <Sfx at={2.2} src={S("ding")} vol={0.4} />
      <Sfx at={GIVE} src={S("magic")} vol={0.4} />
      <Sfx at={GIVE + 0.85} src={S("clang")} vol={0.3} />
      <Sfx at={GIVE + 0.9} src={S("bloop")} vol={0.25} />
    </AbsoluteFill>
  );
};

