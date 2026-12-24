import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { IRONMAN, TONY } from "../cast";
import { CMARVEL, FATTHOR, MORGAN, NEBULA, SMARTHULK, ANTMAN } from "../castEG";
import { CAP_IW, gauntlet, ROCKET, THANOS, THOR_IW } from "../castIW";
import { Bubble, Dust, PlaceTag } from "../fx";
import { Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth, snap } from "../rig";
import { Cam, GY } from "../sets";
import { Farm } from "../setsIW";
import { Cockpit, Compound, NewAsgard } from "../setsEG";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";

/* ── 1. Hook: Tony adrift; Captain Marvel brings the ship home (5.0 s) ── */
export const EG_HOOK_SEC = 5.0;
export const HookEG: React.FC = () => {
  const t = useT();
  const GLOW = 2.4;
  const glow = c01((t - GLOW) / 1.2);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1 + 0.12 * smooth(t / EG_HOOK_SEC)} oy={1350} x={(t - 2.5) * 8}>
        <Cockpit t={t} glow={glow} />
        <Actor who={TONY} x={460} y={FRONT} s={1.2} pose={poseAt(t, [[0, { la: 20, le: -60, ra: 20, re: -60, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }], [GLOW + 0.4, { la: 40, le: -20, ra: 120, re: 40, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }]])} eyes={pick<Eyes>(t, [[0, "sad"], [1.6, "closed"], [GLOW + 0.3, "shocked"]])} mouth={t > GLOW + 0.3 ? "o" : "frown"} gaze={0.2} t={t} seed={1} tint={glow > 0 ? `brightness(${1 + glow * 0.4})` : undefined} />
        <Actor who={NEBULA} x={800} y={GY + 40} s={0.9} pose="stand" eyes={t > GLOW + 0.3 ? "shocked" : "sad"} mouth="flat" gaze={-0.5} t={t} seed={2} tint={glow > 0 ? `brightness(${1 + glow * 0.4})` : undefined} />
        <Bubble t={t} at={0.3} until={GLOW} x={240} y={FRONT - 700} tx={420} ty={FRONT - 460} r={80} thought>
          <g>
            <rect x={-44} y={-24} width={80} height={48} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
            <rect x={38} y={-10} width={10} height={20} rx={3} fill={INK} />
            <rect x={-36} y={-16} width={14} height={32} rx={3} fill="#E5333B" opacity={0.5 + 0.5 * Math.sin(t * 10)} />
          </g>
        </Bubble>
        {t > GLOW + 0.6 && (
          <Actor who={CMARVEL} x={540} y={760 + Math.sin(t * 3) * 10} s={0.9 + glow * 0.3} pose="fly" eyes="angry" mouth="flat" t={t} seed={3} shadow={false} tint="drop-shadow(0 0 30px rgba(255,210,120,0.9))" />
        )}
        <Bubble t={t} at={GLOW + 0.6} x={300} y={FRONT - 720} tx={430} ty={FRONT - 460} icon="!" r={62} />
      </Cam>
      <Sfx at={0.3} src={S("bloop")} vol={0.3} />
      <Sfx at={1.0} src={S("ding")} vol={0.15} />
      <Sfx at={GLOW} src={S("riser")} vol={0.45} />
      <Sfx at={GLOW + 0.6} src={S("magic")} vol={0.45} />
    </AbsoluteFill>
  );
};

/* ── 2. Title (2.6 s) ── */
export const EG_TITLE_SEC = 2.6;
export const TitleEG: React.FC<{ almostAt?: number }> = ({ almostAt }) => {
  const t = useT();
  const slam = c01((t - 0.12) / 0.22);
  const k = 2.2 - 1.2 * outC(slam);
  const heads = [IRONMAN, CAP_IW, THOR_IW, CMARVEL, ANTMAN];
  return (
    <AbsoluteFill style={{ background: "#1E2A4E", overflow: "hidden", transform: `translate(${shk(t, 0.34, 16)}px, ${shk(t, 0.34, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,900 L1600,860 L1600,940 Z" fill="#2E3E6E" transform={`rotate(${i * 20 + t * 14} 540 900)`} />
        ))}
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${k}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 150, lineHeight: 0.9, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}`, letterSpacing: 6 }}>AVENGERS</div>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 210, lineHeight: 0.9, color: "#C8303A", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: `12px 12px 0 ${INK}`, letterSpacing: 6 }}>ENDGAME</div>
        </div>
      )}
      {t > 0.6 && (
        <div style={{ position: "absolute", left: 540, top: 970, transform: `translate(-50%,0) scale(${snap(c01((t - 0.6) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 34px 0", fontFamily: "Bebas Neue", fontSize: 80, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: almostAt !== undefined ? "nowrap" : undefined }}>
          {almostAt !== undefined ? "2019 · IN 90 SECONDS*" : "2019 · IN 100 SECONDS"}
        </div>
      )}
      {almostAt !== undefined && t > almostAt && (
        <div style={{ position: "absolute", left: 800, top: 1062, transform: `translate(-50%,0) scale(${snap(c01((t - almostAt) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 58, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      {almostAt !== undefined && <Sfx at={almostAt - 0.25} src={S("slidedown")} vol={0.5} />}
      <Svg>
        {heads.map((h, i) => {
          const kk = snap(c01((t - 1.0 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${170 + i * 185} 1300) scale(${kk})`}>
              <HeadIcon who={h} s={0.95} t={t} eyes="angry" mouth="flat" />
            </g>
          );
        })}
      </Svg>
      <Sfx at={0.1} src={S("whip")} vol={0.4} />
      <Sfx at={0.32} src={S("punch")} vol={0.55} />
      <Sfx at={0.6} src={S("popin")} vol={0.4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={1.0 + i * 0.1} src={S(i % 2 ? "pop" : "bloop")} vol={0.25} />
      ))}
    </AbsoluteFill>
  );
};

/* ── 3. Thanos's farm: the stones are gone (6.0 s) ── */
export const EG_FARM_SEC = 6.0;
export const FarmEG: React.FC = () => {
  const t = useT();
  const STORM = 0.3, SWING = 3.6;
  const rush = c01((t - STORM) / 0.6);
  const thGone = t > SWING + 0.15;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={t > SWING ? 0.5 : 0}>
        <Cam z={1.15 + 0.06 * smooth(t / EG_FARM_SEC)} oy={1320} x={shk(t, STORM + 0.6, 14) + shk(t, SWING, 20)}>
          <Farm t={t} />
          {!thGone && (
            <Actor who={THANOS} x={640} y={FRONT - 30} s={0.9} pose={poseAt(t, [[0, { la: 20, le: -60, ra: 20, re: -60, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }], [STORM + 0.6, "flail"], [1.4, { la: 60, le: 0, ra: 40, re: 0, ll: 60, lk: -110, rl: 60, rk: -110, dy: 46 }]])} eyes={pick<Eyes>(t, [[0, "closed"], [STORM + 0.6, "shocked"], [1.6, "smug"]])} mouth={t > 1.6 ? "smirk" : "o"} gaze={-0.3} t={t} seed={1} holdL={gauntlet(0)} />
          )}
          <Actor who={CMARVEL} x={1000 - 120 * outC(rush)} y={FRONT - 40} s={1.05} pose={t < STORM + 0.6 ? "fly" : "punchL"} eyes="angry" mouth="flat" gaze={-0.5} t={t} seed={2} />
          <Actor who={CAP_IW} x={150 + 120 * outC(rush)} y={FRONT + 40} s={1.05} pose={t < 2.4 ? "point" : "facepalm"} eyes={t > 2.4 ? "sad" : "angry"} mouth={t > 2.4 ? "frown" : "flat"} gaze={0.5} t={t} seed={3} />
          <Actor who={THOR_IW} x={380 + 60 * outC(rush)} y={FRONT + 60} s={1.15} pose={poseAt(t, [[0, "stand"], [3.0, "raiseR"], [SWING, "punch"], [4.4, "stand"]], 0.15)} eyes={t > 3.0 ? "angry" : "normal"} mouth={t > 3.0 ? "teeth" : "flat"} gaze={0.5} t={t} seed={4} />
          <Bubble t={t} at={1.8} until={3.3} x={820} y={FRONT - 760} tx={700} ty={FRONT - 470} r={90}>
            <g>
              <circle r={42} fill="none" stroke="#C9C2B0" strokeWidth={10} strokeDasharray="14 10" />
              <path d="M-26,-26 L26,26 M26,-26 L-26,26" stroke="#E5333B" strokeWidth={14} strokeLinecap="round" />
            </g>
          </Bubble>
          <Bubble t={t} at={4.2} x={250} y={FRONT - 760} tx={280} ty={FRONT - 460} icon="broken" r={64} />
        </Cam>
      </Grade>
      <FlashW t={t} at={SWING} k={1} len={0.5} />
      <Sfx at={STORM} src={S("whoosh")} vol={0.45} />
      <Sfx at={STORM + 0.6} src={S("punch")} vol={0.45} />
      <Sfx at={1.8} src={S("popin")} vol={0.35} />
      <Sfx at={3.0} src={S("snatch")} vol={0.35} />
      <Sfx at={SWING} src={S("stick")} vol={0.5} />
      <Sfx at={4.2} src="audio/sfx/heartbeat.wav" vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 4. Five years later: Fat Thor + Smart Hulk (6.0 s) ── */
export const EG_FIVE_SEC = 6.0;
export const FiveYearsEG: React.FC = () => {
  const t = useT();
  const HULK = 3.0;
  if (t < HULK) {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.15 + 0.08 * smooth(t / HULK)} oy={1320}>
          <NewAsgard t={t} />
          <Actor who={FATTHOR} x={430} y={FRONT} s={1.2} pose={{ la: 40, le: -100, ra: 40, re: -110, ll: 40, lk: -60, rl: 40, rk: -60, dy: 24 }} eyes="normal" mouth={Math.floor(t * 5) % 2 ? "grin" : "open"} gaze={0.5} t={t} seed={1} />
          <Actor who={ROCKET} x={180} y={FRONT + 20} s={1.1} pose="facepalm" eyes="closed" mouth="frown" gaze={0.4} t={t} seed={2} />
          <Bubble t={t} at={1.2} x={600} y={FRONT - 760} tx={470} ty={FRONT - 460} icon="music" r={62} />
          <Bubble t={t} at={1.7} x={180} y={FRONT - 600} tx={180} ty={FRONT - 330} icon="sweat" r={52} />
        </Cam>
        <PlaceTag t={t} at={0.15} until={2.6} text="5 YEARS LATER" y={300} color="#F2C040" />
        <Sfx at={0.15} src={S("punch")} vol={0.4} />
        <Sfx at={1.2} src={S("pop")} vol={0.3} />
        <Sfx at={1.7} src={S("bloop")} vol={0.3} />
      </AbsoluteFill>
    );
  }
  const lt = t - HULK;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.08 * smooth(lt / 3)} oy={1320}>
        <Compound t={t} />
        <Actor who={SMARTHULK} x={460} y={FRONT} s={0.95} pose={poseAt(lt, [[0, "wave"], [0.8, { ra: 150, re: 30, la: 30, le: -20 }]])} eyes="happy" mouth="grin" gaze={0.5} t={t} seed={3} />
        <Svg>
          <g transform={`translate(700 ${FRONT - 640})`}>
            <rect x={-34} y={-56} width={68} height={112} rx={10} fill="#2A2D35" stroke={INK} strokeWidth={5} />
            <rect x={-26} y={-44} width={52} height={80} rx={4} fill="#9BE6FF" />
          </g>
        </Svg>
        <FlashW t={lt} at={1.0} k={0.6} len={0.25} />
        <FlashW t={lt} at={1.8} k={0.6} len={0.25} />
        <Bubble t={t} at={HULK + 0.5} x={240} y={FRONT - 760} tx={400} ty={FRONT - 520} icon="heart" r={62} />
      </Cam>
      <Sfx at={HULK + 0.5} src={S("popin")} vol={0.35} />
      <Sfx at={HULK + 1.0} src={S("shutter")} vol={0.4} />
      <Sfx at={HULK + 1.8} src={S("shutter")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 5. Ant-Man is back: time travel idea (6.0 s) ── */
export const EG_ANT_SEC = 6.0;
export const AntEG: React.FC = () => {
  const t = useT();
  const POP = 0.5, TONY_AT = 3.2;
  if (t < TONY_AT) {
    const sizeGag = t > 1.8 && t < 2.8;
    const ageK = sizeGag ? (Math.floor((t - 1.8) * 5) % 3) : -1;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.15} oy={1320} x={shk(t, POP, 12)}>
          <Compound t={t} />
          <Svg>
            <g>
              <rect x={560} y={GY - 160} width={420} height={260} rx={30} fill="#D9C27A" stroke={INK} strokeWidth={7} />
              <rect x={600} y={GY - 130} width={140} height={90} rx={10} fill="#9CC3E8" stroke={INK} strokeWidth={5} />
              {[640, 900].map((x) => <circle key={x} cx={x} cy={GY + 110} r={44} fill="#2A2D35" stroke={INK} strokeWidth={6} />)}
            </g>
          </Svg>
          {t > POP && (
            <Actor who={ANTMAN} x={420} y={FRONT} s={ageK === 0 ? 0.6 : ageK === 1 ? 1.15 : 1.15} pose={poseAt(t, [[POP, "land"], [0.9, "shrug"], [2.8, "surrender"]])} eyes={pick<Eyes>(t, [[0, "shocked"], [0.9, "normal"], [2.8, "happy"]])} mouth={pick<Mouth>(t, [[0, "o"], [0.9, "wavy"], [2.8, "grin"]])} gaze={0.3} t={t} seed={1} tint={ageK === 1 ? "grayscale(0.8) sepia(0.3)" : undefined} />
          )}
          <Dust t={t} at={POP} x={420} y={FRONT} />
          <Bubble t={t} at={1.0} until={1.8} x={240} y={FRONT - 720} tx={380} ty={FRONT - 460} icon="?" r={64} />
          <Bubble t={t} at={2.85} x={240} y={FRONT - 720} tx={380} ty={FRONT - 460} icon="bulb" r={64} />
        </Cam>
        <Sfx at={POP - 0.05} src={S("zipup")} vol={0.45} />
        <Sfx at={POP} src={S("land")} vol={0.4} />
        <Sfx at={1.0} src={S("bloop")} vol={0.3} />
        {[1.8, 2.0, 2.2, 2.4, 2.6].map((a, i) => (
          <Sfx key={i} at={a} src={S(i % 2 ? "zipup" : "zipdown")} vol={0.25} />
        ))}
        <Sfx at={2.85} src={S("ding")} vol={0.35} />
      </AbsoluteFill>
    );
  }
  const lt = t - TONY_AT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2 + 0.06 * smooth(lt / 2.8)} oy={1320}>
        <Farm t={t + 10} />
        <Actor who={TONY} x={420} y={FRONT} s={1.2} pose={poseAt(lt, [[0, "think"], [1.2, "cheer"]])} eyes={lt > 1.2 ? "happy" : "normal"} mouth={lt > 1.2 ? "grin" : "flat"} gaze={0.4} t={t} seed={2} />
        <Actor who={MORGAN} x={680} y={FRONT} s={1.3} pose={lt > 1.4 ? "cheer" : "stand"} eyes="happy" mouth="grin" gaze={-0.4} t={t} seed={3} />
        <Bubble t={t} at={TONY_AT + 1.1} x={420} y={FRONT - 760} tx={420} ty={FRONT - 480} icon="bulb" r={70} />
        <Bubble t={t} at={TONY_AT + 1.6} x={760} y={FRONT - 460} tx={690} ty={FRONT - 240} icon="heart" r={52} />
      </Cam>
      <Sfx at={TONY_AT + 1.1} src={S("ding")} vol={0.4} />
      <Sfx at={TONY_AT + 1.6} src={S("pop")} vol={0.3} />
    </AbsoluteFill>
  );
};

