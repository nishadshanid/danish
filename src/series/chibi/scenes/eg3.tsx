import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { hammer, ShieldArt, TONY } from "../cast";
import { ArcReactor, CMARVEL, NanoGauntletArt, OLDCAP, PEGGY, RESCUE, SAM, brokenShield, stonesHand } from "../castEG";
import { CAP_IW, gauntlet, GROOT, hex, OUTRIDER, PANTHER, SPIDEY, STRANGE, THANOS, WANDA } from "../castIW";
import { Bubble, Burst, PlaceTag, SpeedLines } from "../fx";
import { Portal, Svg } from "../props";
import { INK, type Eyes, type Look } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, snap, walk } from "../rig";
import { Cam, GY } from "../sets";
import { Dusting } from "../setsIW";
import { Battlefield, Lake } from "../setsEG";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";


/* ── 11. Portals: everyone returns; "Avengers… assemble" (8.0 s) ── */
export const EG_PORTALS_SEC = 8.0;
export const PortalsEG: React.FC = () => {
  const t = useT();
  const ASSEMBLE = 5.6;
  const ports: { x: number; y: number; at: number; who: Look; s: number }[] = [
    { x: 160, y: GY + 20, at: 1.2, who: PANTHER, s: 0.9 },
    { x: 900, y: GY + 10, at: 1.7, who: STRANGE, s: 0.88 },
    { x: 330, y: GY - 40, at: 2.2, who: SPIDEY, s: 0.8 },
    { x: 740, y: GY - 50, at: 2.6, who: WANDA, s: 0.8 },
    { x: 560, y: GY - 90, at: 3.0, who: GROOT, s: 0.8 },
  ];
  const samX = 1250 - 1500 * c01((t - 0.6) / 0.9);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.12 + 0.1 * smooth(t / EG_PORTALS_SEC)} oy={1340}>
        <Battlefield t={t} dark={0.35 * (1 - c01((t - 1.2) / 2))} />
        <Svg>
          {ports.map((p, i) => (
            <Portal key={i} x={p.x} y={p.y - 160} r={c01((t - p.at + 0.4) / 0.4) * 140} t={t} rgb="255,150,40" />
          ))}
        </Svg>
        {ports.map((p, i) => {
          const k = c01((t - p.at) / 0.5);
          if (k <= 0) return null;
          return <Actor key={i} who={p.who} x={p.x} y={p.y + 60 * k} s={p.s} pose={t > ASSEMBLE ? "cheer" : "hips"} eyes="angry" mouth="flat" gaze={(540 - p.x) / 900} t={t} seed={i} opacity={k} />;
        })}
        <Actor who={SAM} x={samX} y={500} s={0.85} pose="fly" rot={-80} eyes="happy" mouth="grin" t={t} seed={9} shadow={false} />
        <Actor who={CAP_IW} x={540} y={FRONT + 40} s={1.2} pose={poseAt(t, [[0, { la: 20, le: 0, ra: 30, re: -40, ht: 12 }], [0.9, { la: 20, le: 0, ra: 30, re: -40, ht: -8 }], [ASSEMBLE, { la: 20, le: 0, ra: 170, re: 0 }]])} eyes={pick<Eyes>(t, [[0, "sad"], [0.9, "shocked"], [2.0, "happy"], [ASSEMBLE, "angry"]])} mouth={t > ASSEMBLE ? "teeth" : t > 2 ? "smile" : "flat"} gaze={pick(t, [[0, 0], [0.9, 0.6], [1.6, -0.4], [ASSEMBLE, 0]])} t={t} seed={10} holdL={brokenShield} holdR={t > ASSEMBLE - 0.2 ? hammer : undefined} />
        <Bubble t={t} at={0.9} until={2.0} x={820} y={FRONT - 720} tx={600} ty={FRONT - 480} r={78}>
          <HeadIcon who={SAM} s={0.55} t={t} eyes="happy" mouth="grin" />
        </Bubble>
        <PlaceTag t={t} at={ASSEMBLE + 0.15} text="AVENGERS... ASSEMBLE!" y={320} color="#E5333B" />
      </Cam>
      <FlashW t={t} at={ASSEMBLE} k={0.4} color="255,220,150" />
      <Sfx at={0.6} src={S("whoosh")} vol={0.35} />
      <Sfx at={0.9} src={S("popin")} vol={0.3} />
      {ports.map((p, i) => (
        <Sfx key={i} at={p.at - 0.3} src={S(i % 2 ? "zap" : "magic")} vol={0.25} />
      ))}
      <Sfx at={ASSEMBLE} src={S("punch")} vol={0.5} />
    </AbsoluteFill>
  );
};

/* ── 12. Battle: Captain Marvel; the gauntlet relay; Wanda (7.0 s) ── */
export const EG_BATTLE_SEC = 7.0;
export const BattleEG: React.FC = () => {
  const t = useT();
  const SMASH = 1.2, RELAY = 2.4, WANDA_AT = 5.0;
  if (t < RELAY) {
    const cm = c01((t - 0.2) / (SMASH - 0.2));
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.1} oy={1000} x={shk(t, SMASH, 24)}>
          <Battlefield t={t} dark={0.25} />
          <Svg>
            <g transform={`translate(540 ${520 + (t > SMASH ? (t - SMASH) * (t - SMASH) * 500 : 0)}) rotate(${t > SMASH ? (t - SMASH) * 20 : 0})`}>
              <ellipse rx={480} ry={110} fill="#3A3048" stroke={INK} strokeWidth={8} />
              <ellipse rx={320} ry={60} fill="#55505F" />
              {t > SMASH && <path d="M-20,-110 L20,-30 L-10,20 L30,110" stroke="#FFD27A" strokeWidth={14} fill="none" />}
            </g>
          </Svg>
          <Actor who={CMARVEL} x={540} y={1500 - cm * 1000} s={1.0} pose="raiseR" eyes="angry" mouth="flat" t={t} seed={1} shadow={false} tint="drop-shadow(0 0 30px rgba(255,210,120,0.9))" />
          <SpeedLines t={t} x={540} y={1300 - cm * 1000} dx={0} dy={-1} on={cm > 0 && cm < 1 ? 1 : 0} n={8} len={300} spread={80} color="#FFE6A8" />
          <Burst t={t} at={SMASH} x={540} y={520} r={240} color="#FFD27A" word="SMASH!" />
        </Cam>
        <Sfx at={0.2} src={S("jet")} vol={0.45} />
        <Sfx at={SMASH - 0.02} src={S("explode")} vol={0.55} />
      </AbsoluteFill>
    );
  }
  const lt = t - RELAY;
  const holders = [
    { look: PANTHER, x: 170 },
    { look: SPIDEY, x: 420 },
    { look: RESCUE, x: 670 },
    { look: CMARVEL, x: 900 },
  ];
  const seg = Math.min(holders.length - 1, Math.floor(lt / 0.6));
  const k = c01((lt - seg * 0.6) / 0.6);
  const from = holders[seg], to = holders[Math.min(holders.length - 1, seg + 1)];
  const gx = from.x + (to.x - from.x) * outC(k), gy = FRONT - 330 - Math.sin(k * Math.PI) * 160;
  if (t < WANDA_AT) {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.12} oy={1320}>
          <Battlefield t={t} />
          {Array.from({ length: 6 }, (_, i) => (
            <Actor key={i} who={OUTRIDER} x={(i * 210 + lt * 220) % 1300 - 150} y={GY + 20 + (i % 2) * 40} s={0.75} pose={addPose(poseAt(0, [[0, "punch"]]), walk(t + i, 2.4, 1))} gaze={0.5} t={t} seed={i} mouth="flat" />
          ))}
          {holders.map((h, i) => (
            <Actor key={i} who={h.look} x={h.x} y={FRONT} s={1.0} pose={i === seg ? "throwR" : i === seg + 1 ? "raiseR" : "stand"} eyes={i === seg + 1 ? "shocked" : "angry"} mouth={i === seg + 1 ? "o" : "flat"} gaze={0.5} t={t} seed={i + 4} />
          ))}
          <Svg>
            <NanoGauntletArt x={gx} y={gy} lit={6} s={1.4} t={t} glow={0.6} />
          </Svg>
          <SpeedLines t={t} x={gx} y={gy} dx={1} dy={0} n={4} len={140} spread={24} />
        </Cam>
        {[0, 1, 2].map((i) => (
          <Sfx key={i} at={RELAY + i * 0.6} src={S(["swish", "whip", "stick"][i])} vol={0.35} />
        ))}
      </AbsoluteFill>
    );
  }
  const wt = t - WANDA_AT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.08 * smooth(wt / 2)} oy={1320} x={Math.sin(t * 40) * 4}>
        <Battlefield t={t} />
        <Actor who={WANDA} x={260} y={FRONT} s={1.15} pose={{ la: 120, le: -10, ra: 120, re: -10 }} eyes="angry" mouth="teeth" gaze={0.5} t={t} seed={1} holdR={hex} holdL={hex} />
        <Actor who={THANOS} x={720} y={FRONT - 120 * c01(wt / 1)} s={0.92} pose="flail" eyes="shocked" mouth="o" gaze={-0.5} t={t} seed={2} shadow={false} />
        <Svg>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={720} cy={FRONT - 200 - i * 110 - 120 * c01(wt / 1)} rx={170} ry={30} fill="none" stroke="#FF3B5C" strokeWidth={8} opacity={0.85} transform={`rotate(${Math.sin(t * 4 + i) * 8} 720 ${FRONT - 200 - i * 110})`} />
          ))}
        </Svg>
      </Cam>
      <Sfx at={WANDA_AT} src={S("zap")} vol={0.45} />
      <Sfx at={WANDA_AT + 0.2} src={S("riser")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 13. "I am Iron Man" (6.0 s) ── */
export const EG_IRON_SEC = 6.0;
export const IronManEG: React.FC = () => {
  const t = useT();
  const T_SNAP = 1.2, IRON = 2.6, SNAP2 = 3.2, SIT = 4.2;
  const stolen = t > T_SNAP;
  const outriders = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.1 * smooth(t / EG_IRON_SEC)} oy={1320} x={shk(t, SNAP2, 22, 0.6)}>
        <Battlefield t={t} />
        {outriders.map((i) => (
          <Dusting key={i} t={t} at={SNAP2 + 0.4 + i * 0.12} len={0.9} x={120 + i * 210} top={GY - 200} bottom={GY + 30}>
            <Actor who={OUTRIDER} x={120 + i * 210} y={GY + 20} s={0.72} pose="stand" gaze={0} t={t} seed={i} mouth="flat" />
          </Dusting>
        ))}
        <Dusting t={t} at={SIT + 0.5} len={1.3} x={740} top={FRONT - 460} bottom={FRONT}>
          <Actor who={THANOS} x={740} y={FRONT} s={0.92} pose={poseAt(t, [[0, { la: 160, le: 0 }], [T_SNAP + 0.3, { la: 90, le: -60 }], [SIT, { la: 20, le: -60, ra: 20, re: -60, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }]])} eyes={pick<Eyes>(t, [[0, "smug"], [T_SNAP + 0.3, "shocked"], [SIT, "sad"]])} mouth={t > T_SNAP + 0.3 ? "o" : "smirk"} gaze={-0.4} t={t} seed={1} holdL={gauntlet(stolen ? 0 : 6, 0)} />
        </Dusting>
        <Actor who={TONY} x={300} y={FRONT} s={1.15} pose={poseAt(t, [[0, "stand"], [IRON, { ra: 150, re: 10 }], [SNAP2 + 0.6, "kneel"]])} eyes={pick<Eyes>(t, [[0, "normal"], [IRON, "angry"], [SNAP2 + 0.5, "closed"]])} mouth={t > IRON ? "flat" : "smirk"} gaze={0.5} t={t} seed={2} holdR={t > 1.6 && t < SNAP2 + 0.6 ? stonesHand(t > IRON ? 1 : 0.4) : undefined} />
        <Bubble t={t} at={T_SNAP + 0.3} until={IRON + 0.2} x={880} y={FRONT - 760} tx={760} ty={FRONT - 480} icon="?" r={66} />
        <Bubble t={t} at={1.7} until={IRON} x={180} y={FRONT - 720} tx={280} ty={FRONT - 460} icon="dots" r={56} />
        {t > IRON && t < SNAP2 + 0.4 && (
          <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 120, color: "#F2C040", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke", transform: `scale(${snap(c01((t - IRON) / 0.3))})` }}>
            I AM IRON MAN
          </div>
        )}
      </Cam>
      <FlashW t={t} at={SNAP2} k={1} len={0.8} color="255,236,170" />
      <Sfx at={T_SNAP - 0.01} src={S("knock")} vol={0.5} />
      <Sfx at={T_SNAP + 0.3} src={S("bloop")} vol={0.35} />
      <Sfx at={1.6} src={S("magic")} vol={0.4} />
      <Sfx at={IRON} src={S("riser")} vol={0.4} />
      <Sfx at={SNAP2 - 0.01} src={S("snap")} vol={0.8} />
      <Sfx at={SNAP2 + 0.4} src={S("dust")} vol={0.4} />
      <Sfx at={SIT + 0.5} src={S("dust")} vol={0.45} />
    </AbsoluteFill>
  );
};

/* ── 14. Farewell (6.0 s, grey + quiet) ── */
export const EG_BYE_SEC = 6.0;
export const FarewellEG: React.FC = () => {
  const t = useT();
  const LAKE = 3.4;
  if (t < LAKE) {
    const dim = 1 - c01((t - 1.0) / 1.8);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Grade grey={0.55}>
          <Cam z={1.25 + 0.1 * smooth(t / LAKE)} oy={1400}>
            <Battlefield t={t} />
            <Actor who={TONY} x={420} y={FRONT + 40} s={1.15} pose={{ la: 20, le: -10, ra: 30, re: -30, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40, ht: 12 }} rot={-8} eyes={t > 2.6 ? "closed" : "sad"} mouth="smile" gaze={0.3} t={t} seed={1} />
            <Actor who={RESCUE} x={640} y={FRONT + 40} s={1.05} pose="kneel" eyes="sad" mouth="frown" gaze={-0.5} t={t} seed={2} />
            <Actor who={SPIDEY} x={210} y={FRONT + 60} s={0.95} pose="kneel" eyes="sad" gaze={0.5} t={t} seed={3} />
            <Svg>
              <ArcReactor x={420} y={FRONT + 40 - 152} s={0.55} on={dim} />
            </Svg>
            <Bubble t={t} at={1.2} until={3.2} x={620} y={FRONT - 640} tx={480} ty={FRONT - 380} r={78}>
              <g>
                <path d="M0,34 C-46,4 -44,-30 -20,-34 C-8,-36 0,-26 0,-18 C0,-26 8,-36 20,-34 C44,-30 46,4 0,34 Z" fill="#E5333B" stroke={INK} strokeWidth={5} />
                <text y={8} textAnchor="middle" fontFamily="Bebas Neue" fontSize={32} fill="#fff">3000</text>
              </g>
            </Bubble>
          </Cam>
        </Grade>
        <Sfx at={1.0} src="audio/sfx/heartbeat.wav" vol={0.35} />
        <Sfx at={2.6} src={S("ding")} vol={0.15} />
      </AbsoluteFill>
    );
  }
  const lt = t - LAKE;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={0.2}>
        <Cam z={1.1 + 0.15 * smooth(lt / 2.6)} oy={1300}>
          <Lake t={t} />
          <Svg>
            <g transform={`translate(${540 + lt * 30} ${GY - 120 + Math.sin(t * 2) * 6})`}>
              <ellipse cx={0} cy={30} rx={90} ry={14} fill="#5A8AB0" opacity={0.6} />
              <ArcReactor x={0} y={0} s={1.0} on={0.6} />
            </g>
          </Svg>
        </Cam>
      </Grade>
      <Sfx at={LAKE + 0.3} src={S("bloop")} vol={0.15} />
    </AbsoluteFill>
  );
};

/* ── 15. Old Cap: the shield to Sam; a dance with Peggy (6.0 s) ── */
export const EG_OLDCAP_SEC = 6.0;
export const OldCapEG: React.FC = () => {
  const t = useT();
  const DANCE = 3.6;
  if (t < DANCE) {
    const pass = c01((t - 1.4) / 0.6);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.15 + 0.08 * smooth(t / DANCE)} oy={1320}>
          <Lake t={t} />
          <Svg>
            <rect x={220} y={FRONT - 120} width={260} height={30} rx={8} fill="#8E5A34" stroke={INK} strokeWidth={5} />
            <rect x={240} y={FRONT - 90} width={20} height={90} fill="#6E4428" stroke={INK} strokeWidth={4} />
            <rect x={440} y={FRONT - 90} width={20} height={90} fill="#6E4428" stroke={INK} strokeWidth={4} />
          </Svg>
          <Actor who={OLDCAP} x={350} y={FRONT - 60} s={1.1} pose={poseAt(t, [[0, { la: 20, le: -60, ra: 20, re: -60, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }], [1.3, { la: 20, le: -60, ra: 80, re: -20, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }]])} eyes="happy" mouth="smile" gaze={0.5} t={t} seed={1} />
          <Actor who={SAM} x={760} y={FRONT} s={1.1} pose={pass >= 1 ? "cheer" : "stand"} eyes={pass >= 1 ? "happy" : "shocked"} mouth={pass >= 1 ? "grin" : "o"} gaze={-0.5} t={t} seed={2} holdL={pass >= 1 ? ({ x, y, side }) => <ShieldArt x={x + side * 6} y={y + 4} /> : undefined} />
          <Svg>{pass > 0 && pass < 1 && <ShieldArt x={460 + 240 * outC(pass)} y={FRONT - 330 - Math.sin(pass * Math.PI) * 80} r={50} />}</Svg>
          <Bubble t={t} at={2.1} x={900} y={FRONT - 740} tx={780} ty={FRONT - 460} icon="heart" r={60} />
        </Cam>
        <Sfx at={1.4} src={S("swish")} vol={0.35} />
        <Sfx at={2.0} src={S("clang")} vol={0.3} />
        <Sfx at={2.1} src={S("pop")} vol={0.3} />
      </AbsoluteFill>
    );
  }
  const lt = t - DANCE;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#F2A66B" }}>
      <Svg>
        <rect x={140} y={520} width={800} height={900} rx={30} fill="#FFD49A" stroke={INK} strokeWidth={10} />
        <line x1={540} y1={520} x2={540} y2={1420} stroke={INK} strokeWidth={10} />
        <line x1={140} y1={970} x2={940} y2={970} stroke={INK} strokeWidth={10} />
      </Svg>
      <Actor who={CAP_IW} x={455 + Math.sin(lt * 2) * 20} y={1400} s={1.7} pose="hug" t={t} seed={3} tint="brightness(0)" shadow={false} gaze={0.5} />
      <Actor who={PEGGY} x={645 + Math.sin(lt * 2) * 20} y={1400} s={1.62} pose="hug" t={t} seed={4} tint="brightness(0)" shadow={false} gaze={-0.5} />
      <Svg>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${300 + i * 240} ${460 - ((lt * 60 + i * 50) % 120)}) scale(0.7)`} opacity={0.7}>
            <path d="M-10,24 A10,8 0 1,1 -10,23 M0,24 L0,-30 L26,-22 L26,14 A10,8 0 1,1 26,13" fill="#7B5BD6" stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </Svg>
    </AbsoluteFill>
  );
};

/* ── 16. End card (5.0 s) ── */
export const EG_END_SEC = 5.0;
export const EndCardEG: React.FC<{ platform: "instagram" | "youtube"; ctaAt?: number }> = ({ platform, ctaAt = 2.0 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "#1E2A4E", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,820 L1600,780 L1600,860 Z" fill="#2E3E6E" transform={`rotate(${i * 20 + t * 10} 540 820)`} />
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${snap(c01(t / 0.4))})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${snap(c01((t - 0.25) / 0.35))}) rotate(-3deg)` }}>
        <div style={{ fontFamily: "Bebas Neue", fontSize: 150, lineHeight: 0.95, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}` }}>
          WHICH MOVIE
          <br />
          NEXT?
        </div>
      </div>
      <Bubble t={t} at={0.9} x={300} y={1010} tx={260} ty={1110} r={84} icon="?" />
      <Bubble t={t} at={1.1} x={540} y={980} tx={540} ty={1110} r={84}>
        <HeadIcon who="tony" s={0.6} t={t} eyes="happy" mouth="smirk" />
      </Bubble>
      <Bubble t={t} at={1.3} x={780} y={1010} tx={820} ty={1110} r={84}>
        <HeadIcon who={CAP_IW} s={0.6} t={t} eyes="happy" mouth="smile" />
      </Bubble>
      <div style={{ position: "absolute", top: 1150, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - 1.5) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1290} platform={platform} />
      <Sfx at={0.0} src={S("popin")} vol={0.4} />
      <Sfx at={0.25} src={S("punch")} vol={0.4} />
      <Sfx at={0.9} src={S("pop")} vol={0.3} />
      <Sfx at={1.1} src={S("bloop")} vol={0.3} />
      <Sfx at={1.3} src={S("pop")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

