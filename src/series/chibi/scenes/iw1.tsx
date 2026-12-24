import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor } from "../Actor";
import { civilian, HULK_LOOK, LOKI, THOR } from "../cast";
import { gauntlet, mandala, MAW, SPIDEY, STONES, STRANGE, THANOS, THOR_IW, CAP_IW } from "../castIW";
import { Bubble, Burst, Dust, PlaceTag, SpeedLines } from "../fx";
import { Cube, cubeHeld, Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, snap, walk } from "../rig";
import { BANNER, IRONMAN } from "../cast";
import { Cam, GY, Space } from "../sets";
import { Dusting, NycStreet, Sanctum, ShipWreck } from "../setsIW";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk, useT } from "./common";

/** six stones in a ring (bubble content) */
export const StoneRing: React.FC<{ t: number; n?: number; r?: number }> = ({ t, n = 6, r = 34 }) => (
  <g>
    {STONES.map((c, i) => {
      const a = (i / 6) * Math.PI * 2 + t * 0.8;
      return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={13} fill={i < n ? c : "#C9C2B0"} stroke={INK} strokeWidth={4} />;
    })}
  </g>
);

/* ── 1. Hook: Thanos's dream — six stones, one snap, half are gone (6.0 s) ── */
export const IW_HOOK_SEC = 6.0;
export const HookScene: React.FC = () => {
  const t = useT();
  const SNAP = 2.9;
  const row = [0, 1, 2, 3, 4, 5, 6, 7];
  const gone = new Set([1, 3, 4, 6]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.08 + 0.18 * smooth(t / IW_HOOK_SEC)} oy={1350} x={shk(t, SNAP, 14) + (t - 3) * 8}>
        <Space t={t} />
        <Svg>
          <ellipse cx={540} cy={GY + 40} rx={560} ry={90} fill="#3A3048" stroke={INK} strokeWidth={6} />
          <rect x={-20} y={GY + 40} width={1120} height={800} fill="#3A3048" />
        </Svg>
        <Actor who={THANOS} x={540} y={GY + 40} s={1.0} pose={poseAt(t, [[0, "stand"], [0.4, { la: 150, le: 20 }], [2.5, { la: 165, le: 0 }], [SNAP + 0.3, "cross"]])} eyes={pick<Eyes>(t, [[0, "normal"], [0.9, "smug"], [SNAP + 0.2, "closed"], [4.2, "smug"]])} mouth={t > SNAP + 0.2 ? "smirk" : "flat"} t={t} seed={1} holdL={gauntlet(t > 2.4 ? 6 : 0, t > 2.4 && t < SNAP + 0.4 ? 1 : 0)} />
        {row.map((i) => {
          const x = 110 + i * 123;
          const look = civilian(i);
          const actor = <Actor who={look} x={x} y={FRONT + 120} s={0.55} pose={t > SNAP + 0.3 ? "surrender" : "stand"} eyes={t > SNAP + 0.3 ? "shocked" : "normal"} mouth={t > SNAP + 0.3 ? "o" : "smile"} gaze={(540 - x) / 900} t={t} seed={i} />;
          return gone.has(i) ? (
            <Dusting key={i} t={t} at={SNAP + 0.4 + (i % 3) * 0.15} len={1.1} x={x} top={FRONT - 90} bottom={FRONT + 120}>
              {actor}
            </Dusting>
          ) : (
            <React.Fragment key={i}>{actor}</React.Fragment>
          );
        })}
        <Bubble t={t} at={0.8} until={2.4} x={300} y={GY - 640} tx={460} ty={GY - 400} r={96} thought>
          <StoneRing t={t} n={Math.min(6, Math.floor((t - 0.8) * 5))} />
        </Bubble>
      </Cam>
      <FlashW t={t} at={SNAP} k={0.85} />
      <Sfx at={0.8} src={S("popin")} vol={0.35} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} at={1.0 + i * 0.2} src={S(i % 2 ? "bloop" : "pop")} vol={0.22} />
      ))}
      <Sfx at={2.4} src={S("magic")} vol={0.4} />
      <Sfx at={SNAP - 0.02} src={S("snap")} vol={0.7} />
      <Sfx at={SNAP + 0.45} src={S("dust")} vol={0.45} />
    </AbsoluteFill>
  );
};

/* ── 2. Title (2.6 s) ── */
export const IW_TITLE_SEC = 2.6;
export const TitleIW: React.FC<{ almostAt?: number }> = ({ almostAt }) => {
  const t = useT();
  const slam = c01((t - 0.12) / 0.22);
  const k = 2.2 - 1.2 * outC(slam);
  const heads = [IRONMAN, CAP_IW, THOR_IW, SPIDEY, STRANGE];
  return (
    <AbsoluteFill style={{ background: "#4A2E7A", overflow: "hidden", transform: `translate(${shk(t, 0.34, 16)}px, ${shk(t, 0.34, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,900 L1600,860 L1600,940 Z" fill="#5E3C96" transform={`rotate(${i * 20 + t * 14} 540 900)`} />
        ))}
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${k}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 150, lineHeight: 0.9, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}`, letterSpacing: 6 }}>AVENGERS</div>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 190, lineHeight: 0.9, color: "#F2B634", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: `12px 12px 0 ${INK}`, letterSpacing: 4 }}>INFINITY WAR</div>
        </div>
      )}
      {t > 0.6 && (
        <div style={{ position: "absolute", left: 540, top: 960, transform: `translate(-50%,0) scale(${snap(c01((t - 0.6) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 34px 0", fontFamily: "Bebas Neue", fontSize: 80, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: almostAt !== undefined ? "nowrap" : undefined }}>
          2018 · IN 90 SECONDS{almostAt !== undefined ? "*" : ""}
        </div>
      )}
      {almostAt !== undefined && t > almostAt && (
        <div style={{ position: "absolute", left: 800, top: 1052, transform: `translate(-50%,0) scale(${snap(c01((t - almostAt) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 58, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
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
        {t > 1.6 && (
          <g transform={`translate(540 1560) scale(${snap(c01((t - 1.6) / 0.3))})`}>
            <HeadIcon who={THANOS} s={1.3} t={t} eyes="smug" mouth="smirk" />
          </g>
        )}
      </Svg>
      <Sfx at={0.1} src={S("whip")} vol={0.4} />
      <Sfx at={0.32} src={S("punch")} vol={0.55} />
      <Sfx at={0.6} src={S("popin")} vol={0.4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={1.0 + i * 0.1} src={S(i % 2 ? "pop" : "bloop")} vol={0.25} />
      ))}
      <Sfx at={1.6} src={S("rumble")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 3. Asgardian ship: Hulk is beaten, Loki's trick fails, Space Stone taken (7.0 s) ── */
export const IW_SHIP_SEC = 7.0;
export const ShipScene: React.FC = () => {
  const t = useT();
  const HPUNCH = 0.95, TPUNCH = 2.05, CRUSH = 5.0;
  const hx = t < HPUNCH ? -200 + 600 * outC(c01((t - 0.2) / 0.75)) : t < TPUNCH ? 400 : 400 - 1000 * outC(c01((t - TPUNCH) / 0.5));
  const thx = t < HPUNCH ? 700 : 700 + 50 * outC(c01((t - HPUNCH) / 0.3)) - 50 * c01((t - 1.5) / 0.4);
  const lit = t > CRUSH + 0.25 ? 2 : 1;
  const lokiOn = t > 2.6;
  const lokiFall = c01((t - 4.25) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.05 * smooth(t / IW_SHIP_SEC)} oy={1320} x={shk(t, HPUNCH, 14) + shk(t, TPUNCH, 24) + shk(t, CRUSH, 12)} y={shk(t, TPUNCH, 16)}>
        <ShipWreck t={t} />
        <Actor who={THOR} x={930} y={GY + 10} s={0.8} pose="limp" rot={-86} eyes={t > 4.3 ? "sad" : "closed"} mouth={t > 4.3 ? "open" : "flat"} t={t} seed={5} />
        <Actor who={THANOS} x={thx} y={FRONT} s={0.95} pose={poseAt(t, [[0, "stand"], [HPUNCH, "flail"], [1.5, "stand"], [1.85, "punchL"], [2.5, "stand"], [3.5, { la: 60, le: -40 }], [CRUSH, { la: 150, le: 10 }], [5.8, "stand"]], 0.2)} eyes={pick<Eyes>(t, [[0, "smug"], [HPUNCH, "shocked"], [1.5, "smug"]])} mouth={pick<Mouth>(t, [[0, "smirk"], [HPUNCH, "o"], [1.5, "smirk"]])} gaze={-0.5} t={t} seed={1} holdL={gauntlet(lit, t > CRUSH && t < CRUSH + 0.6 ? 1 : 0)} />
        {t < TPUNCH + 0.6 && (
          <Actor who={HULK_LOOK} x={hx} y={FRONT} s={0.9} pose={t < TPUNCH ? addPose(poseAt(t, [[0, "punch"], [HPUNCH + 0.3, "roar"]]), t < HPUNCH ? walk(t, 2.2, 1) : {}) : "flail"} rot={t > TPUNCH ? -40 : 0} eyes={t > TPUNCH ? "dizzy" : "angry"} mouth={t > TPUNCH ? "o" : "roar"} gaze={0.5} t={t} seed={2} />
        )}
        {lokiOn && (
          <Actor who={LOKI} x={360} y={FRONT + 30 * lokiFall} s={1.15} pose={poseAt(t, [[0, "stand"], [3.0, { ra: 80, re: -40 }], [3.7, "stand"], [4.25, "limp"]])} rot={80 * outC(lokiFall)} eyes={t > 4.25 ? "closed" : "smug"} mouth={t > 4.25 ? "flat" : "smirk"} gaze={0.5} t={t} seed={3} holdR={t < 3.7 ? cubeHeld : undefined} tint={lokiFall > 0 ? `grayscale(${lokiFall})` : undefined} opacity={1 - 0.3 * lokiFall} />
        )}
        <Svg>{t > 3.7 && t < CRUSH && <Cube x={thx - 200} y={FRONT - 330} s={0.7} t={t} />}</Svg>
        <Burst t={t} at={HPUNCH} x={560} y={FRONT - 340} r={140} />
        <Burst t={t} at={TPUNCH} x={500} y={FRONT - 330} r={190} color="#B36BFF" word="POW!" />
        <Burst t={t} at={CRUSH} x={thx - 200} y={FRONT - 470} r={150} color="#7FD8FF" len={0.5} />
        <Bubble t={t} at={3.0} until={3.9} x={240} y={FRONT - 660} tx={330} ty={FRONT - 440} icon="cube" r={64} />
        <Bubble t={t} at={4.5} until={6.9} x={880} y={GY - 380} tx={930} ty={GY - 120} icon="broken" r={62} />
        <PlaceTag t={t} at={0.25} until={1.6} text="SPACE STONE" y={330} color="#7FD8FF" />
      </Cam>
      <Sfx at={0.2} src={S("whip")} vol={0.35} />
      <Sfx at={HPUNCH - 0.01} src={S("punch")} vol={0.5} />
      <Sfx at={TPUNCH - 0.01} src={S("bigboom")} vol={0.5} />
      <Sfx at={TPUNCH + 0.15} src={S("whoosh")} vol={0.4} />
      <Sfx at={3.0} src={S("popin")} vol={0.35} />
      <Sfx at={4.25} src={S("zipdown")} vol={0.3} />
      <Sfx at={4.5} src="audio/sfx/heartbeat.wav" vol={0.25} />
      <Sfx at={CRUSH - 0.02} src={S("clang")} vol={0.4} />
      <Sfx at={CRUSH + 0.2} src={S("magic")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 4. Banner crashes into the Sanctum (5.0 s) ── */
export const IW_SANCTUM_SEC = 5.0;
export const SanctumScene: React.FC = () => {
  const t = useT();
  const LAND = 0.75;
  const by = t < LAND ? -200 + (FRONT + 200) * c01((t - 0.1) / (LAND - 0.1)) ** 2 : FRONT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1320} x={shk(t, LAND, 22)} y={shk(t, LAND, 16)}>
        <Sanctum t={t} hole={t > 0.3 ? 1 : 0} />
        <Actor who={STRANGE} x={260} y={FRONT} s={1.2} pose={poseAt(t, [[0, "think"], [LAND, "block"], [3.1, "pointL"], [3.2, "point"]])} eyes={pick<Eyes>(t, [[0, "normal"], [LAND, "shocked"], [2.6, "angry"]])} mouth={pick<Mouth>(t, [[0, "smile"], [LAND, "o"], [2.6, "flat"]])} gaze={0.5} t={t} seed={1} holdR={t > LAND && t < 2.0 ? mandala : undefined} />
        <Actor who={BANNER} x={620} y={by} s={1.2} pose={t < LAND ? "flail" : poseAt(t, [[LAND, "kneel"], [1.5, "surrender"], [2.0, "flail"]])} rot={t < LAND ? t * 400 : 0} eyes={pick<Eyes>(t, [[0, "shocked"], [LAND, "dizzy"], [1.5, "shocked"]])} mouth={t > 1.5 ? "open" : "o"} gaze={-0.4} t={t} seed={2} />
        <Dust t={t} at={LAND} x={620} y={FRONT} w={1.3} color="#9A7A5A" />
        <Bubble t={t} at={1.9} x={760} y={FRONT - 720} tx={650} ty={FRONT - 460} r={96}>
          <HeadIcon who={THANOS} s={0.7} t={t} eyes="smug" mouth="smirk" />
        </Bubble>
        <Bubble t={t} at={2.6} x={250} y={FRONT - 700} tx={260} ty={FRONT - 440} icon="!" r={66} />
        <PlaceTag t={t} at={1.0} until={2.4} text="NEW YORK" y={300} />
      </Cam>
      <Sfx at={0.1} src={S("whoosh")} vol={0.45} />
      <Sfx at={LAND - 0.02} src={S("land")} vol={0.55} />
      <Sfx at={LAND + 0.05} src={S("knock")} vol={0.4} />
      <Sfx at={1.9} src={S("popin")} vol={0.4} />
      <Sfx at={2.6} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 5. New York: Iron Man, Spider-Man, Strange vs Maw; Strange taken (7.5 s) ── */
export const IW_NY_SEC = 7.5;
export const NyScene: React.FC = () => {
  const t = useT();
  const TAKE = 2.4;
  const sLift = c01((t - TAKE) / 1.6);
  const spGo = c01((t - 4.3) / 1.0);
  const imGo = c01((t - 4.9) / 0.9);
  const spLand = 1.25;
  const spx = t < spLand ? -100 + 520 * outC(c01((t - 0.6) / (spLand - 0.6))) : 420;
  const spy = t < spLand ? 400 + (FRONT - 400) * c01((t - 0.6) / (spLand - 0.6)) : FRONT - spGo * spGo * 1400;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.12} oy={1320}>
        <NycStreet t={t} />
        <Svg>
          <g transform={`translate(${560 + t * 6} ${420 - spGo * 80})`}>
            <ellipse rx={420} ry={110} fill="#6E7280" stroke={INK} strokeWidth={8} />
            <ellipse rx={260} ry={60} fill="#B8D8F0" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-330 + i * 94} cy={70} r={10} fill="#9BEBFF" />)}
          </g>
          {t > TAKE && sLift < 1 && <path d={`M${720},${FRONT - 300 - sLift * 900} L${620},${520} L${820},${520} Z`} fill="#9BEBFF" opacity={0.25} />}
          {t > 0.6 && t < spLand + 0.1 && <line x1={-60} y1={-100} x2={spx + 40} y2={spy - 300} stroke="#fff" strokeWidth={5} />}
          {t > 4.2 && t < 5.6 && <line x1={spx + 40} y1={spy - 300} x2={720} y2={FRONT - 300 - sLift * 900} stroke="#fff" strokeWidth={5} />}
        </Svg>
        <Actor who={MAW} x={900} y={FRONT - 60 + Math.sin(t * 2) * 10} s={1.0} pose={poseAt(t, [[0, "stand"], [TAKE - 0.2, { ra: 130, re: -10 }]])} eyes="smug" mouth="flat" gaze={-0.5} t={t} seed={4} shadow={false} />
        <Actor who={IRONMAN} x={220} y={FRONT - imGo * imGo * 1500} s={1.15} pose={imGo > 0 ? "fly" : poseAt(t, [[0, "land"], [0.5, "point"], [2.8, "pointL"], [3.0, "point"]])} eyes="angry" gaze={0.5} t={t} seed={1} />
        <Actor who={SPIDEY} x={spx} y={spy} s={1.05} pose={t < spLand ? "raiseR" : poseAt(t, [[spLand, "land"], [1.6, "point"], [TAKE + 0.4, "shrug"], [4.2, "raiseR"]])} rot={t < spLand ? 20 : 0} eyes={pick<Eyes>(t, [[0, "normal"], [TAKE + 0.4, "shocked"], [4.2, "angry"]])} gaze={0.5} t={t} seed={2} />
        <Actor who={STRANGE} x={720} y={FRONT - sLift * sLift * 900} s={1.1} pose={t > TAKE ? "flail" : "block"} rot={t > TAKE ? Math.sin(t * 8) * 10 : 0} eyes={t > TAKE ? "shocked" : "angry"} mouth={t > TAKE ? "open" : "flat"} gaze={-0.3} t={t} seed={3} holdR={t < TAKE ? mandala : undefined} />
        <Dust t={t} at={spLand} x={420} y={FRONT} w={0.8} color="#B8B2A6" />
        <SpeedLines t={t} x={220} y={FRONT - 200 - imGo * imGo * 1500} dx={0} dy={-1} on={imGo > 0 && imGo < 1 ? 1 : 0} />
        <Bubble t={t} at={TAKE + 0.5} until={4.2} x={300} y={FRONT - 720} tx={400} ty={FRONT - 440} icon="!" r={66} />
        <Bubble t={t} at={1.7} until={2.4} x={560} y={FRONT - 700} tx={440} ty={FRONT - 430} icon="heart" r={58} />
      </Cam>
      <Sfx at={0.2} src={S("land")} vol={0.4} />
      <Sfx at={0.6} src={S("swish")} vol={0.4} />
      <Sfx at={spLand} src={S("knock")} vol={0.35} />
      <Sfx at={1.7} src={S("pop")} vol={0.3} />
      <Sfx at={TAKE - 0.1} src={S("zipup")} vol={0.4} />
      <Sfx at={TAKE + 0.5} src={S("popin")} vol={0.35} />
      <Sfx at={4.2} src={S("stick")} vol={0.4} />
      <Sfx at={4.9} src={S("jet")} vol={0.45} />
    </AbsoluteFill>
  );
};


