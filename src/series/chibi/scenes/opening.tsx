import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor } from "../Actor";
import { bow, CAST, sceptre, type CastId } from "../cast";
import { Bubble, Dust, Glow } from "../fx";
import { Beam, Cube, cubeHeld, Portal, Svg } from "../props";
import { Puppet, INK, type Eyes, type Look, type Mouth } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, snap, tw, walk } from "../rig";
import { Cam, GY, Lab } from "../sets";
import { c01, FlashW, FRONT, S, Sfx, shk, useT } from "./common";

/** a character's head, centred, for use inside bubbles / title rows */
export const HeadIcon: React.FC<{ who: CastId | Look; s?: number; eyes?: Eyes; mouth?: Mouth; t?: number }> = ({ who, s = 0.5, eyes, mouth, t = 0 }) => {
  const look = typeof who === "string" ? CAST[who] : who;
  const hk = look.headK ?? 1;
  const hy = -146 - 66 * hk + 18;
  return (
    <g transform={`scale(${s}) translate(0 ${-hy})`}>
      <Puppet look={look} headOnly eyes={eyes} mouth={mouth} t={t} />
    </g>
  );
};

/* ── 1. SHIELD base: the cube opens a portal, Loki arrives, takes Hawkeye + Selvig, steals the cube (8.0 s) ── */
export const BASE_SEC = 8.0;
export const BaseScene: React.FC = () => {
  const t = useT();
  const PX = 600, PY = 700; // portal
  const CX = 600, CY = GY - 70; // cube on pedestal
  const LAND = 2.95;
  const pr = tw(t, [[0, 0], [1.7, 190, 0.5], [3.1, 0, 0.45]], outC);
  const cubeGlow = 0.6 + 0.6 * c01((t - 0.3) / 1.4) + Math.sin(t * 14) * 0.15 * c01((t - 0.8) / 1);
  const z = 1.16 + 0.06 * smooth(Math.min(1, t / BASE_SEC));
  const sx = shk(t, LAND, 14) + (1 - c01(t / 1.6)) * 30, sy = shk(t, LAND, 10) - (1 - c01(t / 1.6)) * 20;

  // Loki
  const lFall = c01((t - 2.45) / (LAND - 2.45));
  const ly = t < LAND ? PY + 120 + (FRONT - PY - 120) * lFall * lFall : FRONT;
  const exitL = c01((t - 6.3) / 1.6);
  const lx = PX + 720 * exitL * exitL;
  let lp = poseAt(t, [[0, "fly"], [LAND - 0.03, "land"], [3.35, "sceptre"], [3.7, "point"], [4.3, "point"], [5.0, "stand"], [5.8, "wave"], [6.3, "stand"]], 0.24);
  if (t > 6.3) lp = addPose(lp, walk(t, 1.2, 1));
  const lEyes = pick<Eyes>(t, [[0, "closed"], [LAND + 0.2, "smug"]]);
  const lMouth = pick<Mouth>(t, [[0, "flat"], [LAND + 0.3, "grin"], [4.0, "smirk"], [5.8, "grin"]]);

  // Hawkeye (right) + Selvig (back left)
  const hx = 880 + 560 * c01((t - 6.0) / 1.5) ** 2;
  const svx = 410 + 1000 * c01((t - 6.5) / 1.5) ** 2;
  const hawkGlow = t > 4.0, selGlow = t > 4.6;
  let hp = poseAt(t, [[0, "stand"], [1.0, "block"], [3.0, "stand"], [3.95, "limp"], [4.4, "stand"]], 0.25);
  if (t > 6.0) hp = addPose(hp, walk(t, 1.2, 0.8));
  let sp = poseAt(t, [[0, "think"], [0.8, "shrug"], [2.2, "surrender"], [4.55, "limp"], [5.0, "stand"]], 0.25);
  if (t > 6.5) sp = addPose(sp, walk(t, 1.2, 0.8));

  // Fury (left)
  const fp = poseAt(t, [[0, "cross"], [1.0, "point"], [2.3, "block"], [5.2, "pointL"], [6.0, "point"], [6.9, "facepalm"]], 0.25);

  // cube flies to Loki's hand 5.0 → 5.4
  const cf = c01((t - 5.0) / 0.4);
  const handX = lx - 70, handY = FRONT - 120;
  const cubeX = CX + (handX - CX) * outC(cf), cubeY = CY + (handY - CY) * outC(cf) - Math.sin(cf * Math.PI) * 120;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z} x={sx} y={sy} oy={1320}>
        <Lab t={t} />
        <Svg>
          <Portal x={PX} y={PY} r={pr} t={t} />
          <Beam x1={CX} y1={CY} x2={PX} y2={PY} w={24} k={t > 1.55 && t < 2.6 ? 1 - c01((t - 2.4) / 0.2) : 0} />
          {/* pedestal */}
          <path d={`M${CX - 90},${GY + 60} L${CX - 60},${CY + 40} L${CX + 60},${CY + 40} L${CX + 90},${GY + 60} Z`} fill="#6A7AA8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={CX - 80} y={CY + 26} width={160} height={24} rx={8} fill="#8B9AC6" stroke={INK} strokeWidth={5} />
          {t < 5.0 && <Cube x={CX} y={CY} s={1.15} t={t} glow={cubeGlow} />}
        </Svg>
        <Actor who="selvig" x={svx} y={GY + 70} s={1.1} pose={sp} eyes={selGlow ? "glow" : pick<Eyes>(t, [[0, "normal"], [0.8, "shocked"]])} mouth={selGlow ? "flat" : pick<Mouth>(t, [[0, "smile"], [0.8, "o"]])} gaze={selGlow ? 0.6 : 0.5} t={t} seed={1} />
        <Actor who="fury" x={210} y={FRONT} s={1.3} pose={fp} eyes={pick<Eyes>(t, [[0, "normal"], [1.0, "angry"], [6.9, "closed"]])} mouth={pick<Mouth>(t, [[0, "flat"], [5.2, "open"], [6.9, "frown"]])} gaze={0.5} t={t} seed={2} />
        <Actor who="hawkeye" x={hx} y={FRONT} s={1.3} pose={hp} eyes={hawkGlow ? "glow" : "angry"} mouth="flat" gaze={hawkGlow ? 0.6 : -0.5} t={t} seed={3} holdL={bow} />
        {t > 2.4 && (
          <Actor who="loki" x={lx} y={ly} s={1.35} pose={lp} eyes={lEyes} mouth={lMouth} gaze={t > 6.3 ? 0.7 : t > 4.2 ? -0.4 : t > 3.7 ? 0.5 : 0} t={t} seed={4} holdR={sceptre} holdL={t > 5.4 ? cubeHeld : undefined} rot={t < LAND ? Math.sin(t * 20) * 6 : 0} />
        )}
        <Svg>
          {t > 5.0 && t < 5.4 && <Cube x={cubeX} y={cubeY} s={0.9} t={t} />}
          <Beam x1={lx + 60} y1={FRONT - 470} x2={hx - 10} y2={FRONT - 330} w={12} k={t > 3.75 && t < 4.15 ? 1 : 0} />
          <Beam x1={lx + 20} y1={FRONT - 470} x2={svx} y2={GY + 70 - 300} w={12} k={t > 4.35 && t < 4.75 ? 1 : 0} />
        </Svg>
        <Glow x={hx} y={FRONT - 330} r={130} k={t > 3.9 && t < 4.4 ? 1 - (t - 3.9) / 0.5 : 0} />
        <Glow x={svx} y={GY - 230} r={110} k={t > 4.5 && t < 5.0 ? 1 - (t - 4.5) / 0.5 : 0} />
        <Dust t={t} at={LAND} x={PX} y={FRONT} w={1.2} color="#8C98C2" />
        <Bubble t={t} at={1.0} until={2.3} x={260} y={FRONT - 640} tx={230} ty={FRONT - 420} icon="!" r={74} />
        <Bubble t={t} at={0.85} until={2.3} x={480} y={GY - 420} tx={360} ty={GY - 230} icon="?" r={60} />
        <Bubble t={t} at={5.25} until={6.6} x={290} y={FRONT - 650} tx={230} ty={FRONT - 420} icon="anger" r={74} />
        <Bubble t={t} at={5.85} until={6.9} x={lx + 200} y={FRONT - 700} tx={lx + 60} ty={FRONT - 470} icon="cube" r={74} thought />
        <Bubble t={t} at={7.0} until={8.2} x={340} y={FRONT - 660} tx={230} ty={FRONT - 420} icon="phone" r={80} />
      </Cam>
      <FlashW t={t} at={1.65} k={0.6} />
      <Sfx at={0.2} src={S("magic")} vol={0.35} />
      <Sfx at={0.85} src={S("bloop")} vol={0.35} />
      <Sfx at={1.0} src={S("popin")} vol={0.45} />
      <Sfx at={1.5} src={S("snatch")} vol={0.5} />
      <Sfx at={1.65} src={S("zap")} vol={0.45} />
      <Sfx at={2.4} src={S("whoosh")} vol={0.5} />
      <Sfx at={LAND - 0.02} src={S("land")} vol={0.5} />
      <Sfx at={3.75} src={S("zipup")} vol={0.4} />
      <Sfx at={4.35} src={S("zipdown")} vol={0.4} />
      <Sfx at={5.0} src={S("swish")} vol={0.4} />
      <Sfx at={5.25} src={S("pop")} vol={0.4} />
      <Sfx at={5.85} src={S("ding")} vol={0.3} />
      <Sfx at={7.0} src={S("popin")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 2. Title (2.6 s) ── */
export const TITLE_SEC = 2.6;
export const TitleScene: React.FC<{ almostAt?: number }> = ({ almostAt }) => {
  const t = useT();
  const slam = c01((t - 0.12) / 0.22);
  const k = 2.2 - 1.2 * outC(slam);
  const heads: CastId[] = ["ironman", "cap", "thor", "hulk", "widow", "hawkeye"];
  return (
    <AbsoluteFill style={{ background: "#F7C21B", overflow: "hidden", transform: `translate(${shk(t, 0.34, 16)}px, ${shk(t, 0.34, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,900 L1600,860 L1600,940 Z" fill="#FFD84D" transform={`rotate(${i * 20 + t * 14} 540 900)`} />
        ))}
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", transform: `scale(${k}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 210, lineHeight: 0.9, color: "#E5333B", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: `12px 12px 0 ${INK}`, letterSpacing: 6 }}>
            THE
            <br />
            AVENGERS
          </div>
        </div>
      )}
      {t > 0.6 && (
        <div style={{ position: "absolute", left: 540, top: 1020, transform: `translate(-50%,0) scale(${snap(c01((t - 0.6) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 34px 0", fontFamily: "Bebas Neue", fontSize: 84, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: almostAt !== undefined ? "nowrap" : undefined }}>
          2012 · IN 90 SECONDS{almostAt !== undefined ? "*" : ""}
        </div>
      )}
      {almostAt !== undefined && t > almostAt && (
        <div style={{ position: "absolute", left: 800, top: 1112, transform: `translate(-50%,0) scale(${snap(c01((t - almostAt) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 58, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      {almostAt !== undefined && <Sfx at={almostAt - 0.25} src={S("slidedown")} vol={0.5} />}
      <Svg>
        {heads.map((h, i) => {
          const at = 1.0 + i * 0.1;
          const kk = snap(c01((t - at) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={h} transform={`translate(${140 + i * 160} 1330) scale(${kk})`}>
              <HeadIcon who={h} s={0.95} t={t} eyes={h === "hulk" ? "angry" : "happy"} mouth={h === "hulk" ? "roar" : "grin"} />
            </g>
          );
        })}
      </Svg>
      <Sfx at={0.1} src={S("whip")} vol={0.4} />
      <Sfx at={0.32} src={S("punch")} vol={0.55} />
      <Sfx at={0.6} src={S("popin")} vol={0.4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} at={1.0 + i * 0.1} src={S(i % 2 ? "pop" : "bloop")} vol={0.25} />
      ))}
    </AbsoluteFill>
  );
};

/* ── 3. Fury assembles: three recruit panels (7.5 s) ── */
export const ASSEMBLE_SEC = 7.5;
const Panel: React.FC<{ t: number; at: number; top: number; bg: string; from: -1 | 1; children: (lt: number) => React.ReactNode }> = ({ t, at, top, bg, from, children }) => {
  if (t < at) return null;
  const k = outC(c01((t - at) / 0.35));
  const lt = t - at;
  return (
    <div style={{ position: "absolute", left: 40 + from * (1 - k) * 1100, top, width: 1000, height: 420, borderRadius: 26, border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, overflow: "hidden", background: bg, transform: `rotate(${(1 - k) * from * 6}deg)` }}>
      <div style={{ position: "absolute", left: -40, top: 0, width: 1080, height: 420 }}>{children(lt)}</div>
    </div>
  );
};

export const AssembleScene: React.FC = () => {
  const t = useT();
  const PY = 400; // feet line inside a panel
  return (
    <AbsoluteFill style={{ background: "#26315A", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={(i * 97) % 1080} cy={((i * 263 + t * 40) % 2100) - 90} r={6} fill="#3A4778" />
        ))}
      </Svg>
      {/* Fury makes the call (top) */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 300 }}>
        <Actor who="fury" x={540 + Math.sin(t * 2) * 6} y={1250 - 955 * smooth(c01((t - 0.75) / 0.35))} s={1.5 - 0.78 * smooth(c01((t - 0.75) / 0.35))} pose={t > 0.3 ? { ra: 30, re: -150 } : "stand"} eyes="angry" mouth={Math.floor(t * 6) % 2 ? "open" : "flat"} t={t} seed={1} gaze={0.2} />
      </div>
      <Bubble t={t} at={0.2} until={0.72} x={820} y={560} tx={640} ty={760} icon="phone" r={90} />
      <Bubble t={t} at={1.1} until={7.6} x={770} y={150} tx={620} ty={170} icon="phone" r={56} />

      <Panel t={t} at={1.0} top={310} bg="linear-gradient(180deg,#F6B26B,#E8935A)" from={-1}>
        {(lt) => (
          <>
            <Actor who="widow" x={330} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.4, "wave"], [1.4, "hips"]])} eyes="smug" mouth="smirk" gaze={0.5} t={t} seed={2} />
            <Actor who="banner" x={740} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.7, "shrug"], [1.6, "surrender"]])} eyes={lt > 0.7 ? "shocked" : "normal"} mouth={lt > 0.7 ? "wavy" : "smile"} gaze={-0.5} t={t} seed={3} />
            <Bubble t={lt} at={0.9} x={900} y={110} tx={790} ty={150} r={72} thought>
              <HeadIcon who="hulk" s={0.62} eyes="angry" mouth="roar" t={t} />
            </Bubble>
          </>
        )}
      </Panel>
      <Panel t={t} at={2.7} top={745} bg="linear-gradient(180deg,#B9C2CE,#8C97A6)" from={1}>
        {(lt) => {
          const bag = c01((lt - 0.35) / 0.6);
          return (
            <>
              <Svg>
                <g transform={`translate(${830 + bag * 400} ${70 - bag * 140}) rotate(${bag * 160})`}>
                  <line x1={0} y1={-200} x2={0} y2={0} stroke={INK} strokeWidth={5} />
                  <rect x={-55} y={0} width={110} height={230} rx={40} fill="#B9302E" stroke={INK} strokeWidth={6} />
                </g>
              </Svg>
              <Actor who="coulson" x={300} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.9, "cheer"]])} eyes={lt > 0.9 ? "happy" : "normal"} mouth={lt > 0.9 ? "grin" : "smile"} gaze={0.5} t={t} seed={4} />
              <Actor who="cap" x={680} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.25, "punch"], [0.75, "stand"], [1.4, "shrug"]])} eyes={lt > 1.4 ? "normal" : "angry"} mouth={lt > 1.4 ? "o" : "flat"} gaze={lt > 1.0 ? -0.5 : 0.5} t={t} seed={5} />
              <Bubble t={lt} at={1.0} x={180} y={110} tx={280} ty={150} icon="heart" r={66} />
              <Bubble t={lt} at={1.45} x={820} y={110} tx={700} ty={150} icon="?" r={60} />
            </>
          );
        }}
      </Panel>
      <Panel t={t} at={4.4} top={1180} bg="linear-gradient(180deg,#9CC3E8,#6E9CCB)" from={-1}>
        {(lt) => (
          <>
            <Actor who="tony" x={560} y={PY} s={0.92} pose={poseAt(lt, [[0, "stand"], [0.3, "hips"], [1.5, "cross"]])} eyes={lt > 0.5 ? "smug" : "normal"} mouth="smirk" gaze={0.3} t={t} seed={6} />
            <Bubble t={lt} at={0.6} x={790} y={120} tx={640} ty={160} icon="eyeroll" r={70} />
            <Bubble t={lt} at={1.6} x={320} y={120} tx={480} ty={160} icon="cube" r={60} thought />
          </>
        )}
      </Panel>
      <Sfx at={0.35} src={S("popin")} vol={0.4} />
      <Sfx at={1.0} src={S("whip")} vol={0.35} />
      <Sfx at={1.9} src={S("bloop")} vol={0.3} />
      <Sfx at={2.7} src={S("whip")} vol={0.35} />
      <Sfx at={2.95} src={S("punch")} vol={0.4} />
      <Sfx at={3.7} src={S("ding")} vol={0.3} />
      <Sfx at={4.4} src={S("whip")} vol={0.35} />
      <Sfx at={5.0} src={S("pop")} vol={0.35} />
      <Sfx at={6.0} src={S("magic")} vol={0.25} />
    </AbsoluteFill>
  );
};
