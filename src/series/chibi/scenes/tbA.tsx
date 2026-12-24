import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { BOB, BUCKY, folderHeld, GHOST, gunHeld, knifeHeld, RED_GUARDIAN, SENTRY, shieldHeldW, STAR_Y, TASKMASTER, VALENTINA, WALKER, YELENA } from "../castTB";
import { Bubble } from "../fx";
import { Svg } from "../props";
import { INK, type Look } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { Office, Roof, Vault } from "../setsTB";
import { AT, W } from "../tbTimes";
import { HeadIcon } from "./opening";
import { c01, FRONT, S, Sfx, shk, useT as useTt } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";

/** output-time clock for a Thunderbolts* shot */
export const useOTt = (id: keyof typeof AT) => {
  const t = useTt() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};
/** a little screen with a head on it (Valentina on a call) */
export const Screen: React.FC<{ t: number; at: number; who: Look; x: number; y: number; w?: number; mouth?: "smirk" | "open" | "smile" | "o"; eyes?: "smug" | "shocked" | "angry" | "happy" }> = ({ t, at, who, x, y, w = 360, mouth = "smirk", eyes = "smug" }) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.72, transform: `translate(-50%,-50%) scale(${pop(t, at)})`, background: "#1E2230", border: `9px solid ${INK}`, borderRadius: 18, overflow: "hidden", boxShadow: `8px 8px 0 ${INK}` }}>
      <svg width={w} height={w * 0.72}>
        <g transform={`translate(${w / 2} ${w * 0.5})`}>
          <HeadIcon who={who} s={w / 330} t={t} eyes={eyes} mouth={mouth} />
        </g>
      </svg>
    </div>
  );
export const TEAM4 = [WALKER, GHOST, RED_GUARDIAN, TASKMASTER];

/* ── 1. villains, assassins and agents on one mission… all ready to kill each other ── */
export const OpenT: React.FC = () => {
  const { t, at } = useOTt("open");
  const KILL = W.kill + 0.2;
  const who = [YELENA, WALKER, GHOST, TASKMASTER];
  const holds = [knifeHeld, shieldHeldW, gunHeld, knifeHeld];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={shk(t, KILL, 10)}>
        <Roof t={t} cam={t * 20} />
        {who.map((w, i) => {
          const k = pop(t, W.group + 0.4 + i * 0.9);
          return k > 0 ? <Actor key={i} who={w} x={170 + i * 250} y={FRONT - 60} s={0.95 * k} pose={t > KILL ? "punch" : i % 2 ? "hips" : "cross"} eyes={t > KILL ? "angry" : "smug"} mouth={t > KILL ? "teeth" : "smirk"} t={t} seed={i} holdR={t > KILL ? holds[i] : undefined} flip={t > KILL && i % 2 === 1} /> : null;
        })}
      </Cam>
      {tag(t, W.group + 0.4, "VILLAINS", 200, 820, "#E5333B", "#fff", -6, 56, KILL)}
      {tag(t, W.group + 1.3, "ASSASSINS", 540, 760, "#2A2A34", "#fff", 4, 56, KILL)}
      {tag(t, W.group + 2.2, "AGENTS", 860, 820, "#24345E", "#fff", -4, 56, KILL)}
      {tag(t, W.group + 0.2, "ONE MISSION 🎯", 540, 320, "#fff", INK, -3, 76, KILL)}
      {tag(t, KILL + 0.3, "TEAMWORK? 🤝❌", 540, 320, STAR_Y, INK, 3, 80)}
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={at(W.group + 0.4 + i * 0.9)} src={S("popin")} vol={0.25} />)}
      <Sfx at={at(KILL)} src={S("snatch")} vol={0.35} />
      <Sfx at={at(KILL + 0.3)} src={S("sting")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 2. Title: Thunderbolts*, 90 seconds (*almost) ── */
export const TitleT: React.FC = () => {
  const { t: T, at } = useOTt("title");
  const t = T - AT.title;
  const ALMOST = W.ninety + 0.5 - AT.title;
  const slam = c01((t - 0.2) / 0.22);
  return (
    <AbsoluteFill style={{ background: "#14141A", overflow: "hidden", transform: `translate(${shk(t, 0.42, 16)}px, ${shk(t, 0.42, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={540} y1={780} x2={540 + Math.cos(i * 0.5236 + t * 0.2) * 1400} y2={780 + Math.sin(i * 0.5236 + t * 0.2) * 1400} stroke="#2A2A34" strokeWidth={40} />)}
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${2.2 - 1.2 * smooth(slam)}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ ...big(170, "#F2F2F2", 11) }}>THUNDERBOLTS<span style={{ color: STAR_Y }}>*</span></div>
        </div>
      )}
      {t > 0.8 && (
        <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%,0) scale(${snap(c01((t - 0.8) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 76, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          FULL MOVIE · IN 90 SECONDS*
        </div>
      )}
      {t > ALMOST && (
        <div style={{ position: "absolute", left: 770, top: 860, transform: `translate(-50%,0) scale(${snap(c01((t - ALMOST) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 60, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      <Svg>
        {[YELENA, BUCKY, RED_GUARDIAN, GHOST, WALKER, SENTRY].map((h, i) => {
          const kk = snap(c01((t - 1.0 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${145 + i * 158} 1240) scale(${kk})`}>
              <HeadIcon who={h} s={0.8} t={T} eyes="happy" mouth="smile" />
            </g>
          );
        })}
      </Svg>
      <Sfx at={at(AT.title + 0.1)} src={S("whip")} vol={0.4} />
      <Sfx at={at(AT.title + 0.4)} src={S("punch")} vol={0.4} />
      <Sfx at={at(AT.title + 0.8)} src={S("paper")} vol={0.4} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={at(AT.title + 1.0 + i * 0.1)} src={S(["blip", "plop", "tick", "marimba", "blip", "plop"][i])} vol={0.2} />)}
      <Sfx at={at(AT.title + ALMOST)} src={S("slidedown")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 3. it starts with Yelena; she works for Valentina ── */
export const YelenaT: React.FC = () => {
  const { t, at } = useOTt("yelena");
  const LAND = W.yelena + 0.5;
  const fall = smooth(c01((t - W.yelena) / 0.5));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={shk(t, LAND, 10)}>
        <Roof t={t} />
        <Actor who={YELENA} x={360} y={FRONT - 60 - 900 * (1 - fall)} s={1.15} pose={t > LAND + 0.3 ? "hips" : t > LAND ? "land" : "fly"} eyes={t > LAND + 0.3 ? "smug" : "angry"} mouth="flat" t={t} seed={1} />
      </Cam>
      <Screen t={t} at={W.valentina} who={VALENTINA} x={720} y={760} />
      {tag(t, LAND, "YELENA BELOVA", 300, 1060, "#6A7448", "#fff", -4, 62)}
      {tag(t, W.valentina + 0.3, "BOSS: VALENTINA 💼", 720, 520, "#2A2A34", "#fff", 4, 58)}
      <Sfx at={at(W.yelena)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(LAND)} src={S("land")} vol={0.35} />
      <Sfx at={at(W.valentina)} src={S("blip")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 4. no satisfaction in life; one mission after another ── */
export const NoSatT: React.FC = () => {
  const { t, at } = useOTt("nosat");
  const n = Math.max(0, Math.floor((t - W.mission) / 0.45));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450}>
        <Office t={t} />
        <Svg>
          <rect x={0} y={1180} width={1080} height={40} fill="#3A3A44" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 6 }, (_, i) => {
            const x = ((i * 220 + (t - AT.nosat) * 300) % 1320) - 120;
            return <g key={i} transform={`translate(${x} 1150)`}><rect x={-40} y={-30} width={80} height={56} rx={4} fill="#D8B868" stroke={INK} strokeWidth={4} /><text x={0} y={8} fontFamily="Bebas Neue" fontSize={26} textAnchor="middle" fill={INK}>MISSION</text></g>;
          })}
        </Svg>
        <Actor who={YELENA} x={300} y={FRONT - 60} s={1.1} pose={t > W.mission ? "limp" : "think"} eyes={t > W.mission ? "sad" : "side"} mouth={t > W.mission ? "wavy" : "flat"} t={t} seed={1} holdR={t > W.mission ? folderHeld : undefined} />
      </Cam>
      {tag(t, W.nosat + 0.2, "LIFE SATISFACTION: 0% 😐", 540, 320, "#fff", INK, -3, 66)}
      {t > W.mission && tag(t, W.mission, `MISSION ${37 + n}…`, 640, 520, STAR_Y, INK, 4, 76)}
      {Array.from({ length: 4 }, (_, i) => <Sfx key={i} at={at(W.mission + i * 0.45)} src={S("stick")} vol={0.22} />)}
      <Sfx at={at(W.mission + 1.6)} src={S("wahwah")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 5. Valentina sends her to a secret facility: not a normal mission ── */
export const FacilityT: React.FC = () => {
  const { t, at } = useOTt("facility");
  const NN = W.notNormal;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Vault t={t} open={smooth(c01((t - W.facility - 0.6) / 1.2))} />
        <Actor who={YELENA} x={540} y={FRONT - 60} s={1.1} pose={t > NN ? "surrender" : walking(t, 1.2)} eyes={t > NN ? "shocked" : "angry"} mouth={t > NN ? "o" : "flat"} t={t} seed={1} />
      </Cam>
      {tag(t, W.facility + 0.2, "SECRET FACILITY 🔒", 540, 320, "#fff", INK, -3, 76)}
      <Bubble t={t} at={NN} x={760} y={880} tx={600} ty={1100} icon="?" />
      {tag(t, NN + 0.4, "NOT A NORMAL MISSION…", 540, 440, "#E5333B", "#fff", 3, 62)}
      <Sfx at={at(W.facility + 0.6)} src={S("rumble")} vol={0.3} />
      <Sfx at={at(NN)} src={S("tick")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 6. there: John Walker, Ghost, Red Guardian, Taskmaster ── */
const LINE = [
  { who: WALKER, name: "JOHN WALKER", at: W.walker, hold: shieldHeldW, col: "#24345E" },
  { who: GHOST, name: "GHOST", at: W.ghost, hold: undefined, col: "#8A90A0" },
  { who: RED_GUARDIAN, name: "RED GUARDIAN", at: W.red, hold: undefined, col: "#C8282E" },
  { who: TASKMASTER, name: "TASKMASTER", at: W.task, hold: knifeHeld, col: "#3A4250" },
];
export const LineupT: React.FC = () => {
  const { t, at } = useOTt("lineup");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Vault t={t} open={1} />
      {LINE.map((m, i) => {
        const x = 270 + (i % 2) * 540, y = i < 2 ? 1040 : 1440;
        const k = pop(t, m.at);
        return k > 0 ? (
          <React.Fragment key={i}>
            <Actor who={m.who} x={x} y={y} s={1.25 * k} pose={i === 2 ? "cheer" : "hips"} eyes="smug" mouth={i === 2 ? "grin" : "smirk"} t={t} seed={i} holdR={m.hold} opacity={m.who === GHOST ? 0.65 + 0.35 * Math.abs(Math.sin(t * 3)) : 1} />
            {tag(t, m.at + 0.05, m.name, x, i < 2 ? 640 : 1040, m.col, "#fff", i % 2 ? 3 : -3, 52)}
          </React.Fragment>
        ) : null;
      })}
      {tag(t, W.avide, "WHO'S HERE? 👀", 540, 320, "#fff", INK, -3, 76)}
      {LINE.map((m, i) => <Sfx key={i} at={at(m.at)} src={S(["clang", "glitch", "boing", "snatch"][i])} vol={0.3} />)}
    </AbsoluteFill>
  );
};

/* ── 7. Valentina brought them all; the twist: they're meant to kill each other ── */
export const TwistT: React.FC = () => {
  const { t, at } = useOTt("twist");
  const KILL = W.killEach + 0.3;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Vault t={t} open={1} />
        {[YELENA, ...TEAM4].map((w, i) => (
          <Actor key={i} who={w} x={140 + i * 200} y={FRONT - 60} s={0.85} pose={t > KILL ? "flail" : "stand"} eyes={t > KILL ? "shocked" : "side"} mouth={t > KILL ? "o" : "flat"} t={t} seed={i} />
        ))}
      </Cam>
      <Screen t={t} at={W.brought} who={VALENTINA} x={540} y={620} w={420} />
      {t > KILL && (
        <Svg>
          {[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].filter((j) => j > i).map((j) => <line key={`${i}${j}`} x1={140 + i * 200} y1={1200} x2={140 + j * 200} y2={1200 - 60 * (j - i)} stroke="#E5333B" strokeWidth={4} strokeDasharray="12 8" opacity={c01((t - KILL) / 0.4)} />))}
          {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${140 + i * 200} 1080)`} opacity={c01((t - KILL - 0.2) / 0.3)}><circle r={34} fill="none" stroke="#E5333B" strokeWidth={5} /><path d="M-46,0 L46,0 M0,-46 L0,46" stroke="#E5333B" strokeWidth={4} /></g>)}
        </Svg>
      )}
      {tag(t, W.brought + 0.4, "ALL INVITED BY VALENTINA 💌", 540, 320, "#fff", INK, -3, 60, W.twist)}
      {tag(t, W.twist, "TWIST! 🌀", 540, 320, STAR_Y, INK, 3, 80, KILL)}
      {tag(t, KILL, "PLAN: KILL EACH OTHER ☠️", 540, 320, "#E5333B", "#fff", -3, 70)}
      <Sfx at={at(W.brought)} src={S("blip")} vol={0.3} />
      <Sfx at={at(W.twist)} src={S("sting")} vol={0.35} />
      <Sfx at={at(KILL)} src={S("zap")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 8. not a team: a death trap ── */
export const TrapT: React.FC = () => {
  const { t, at } = useOTt("trap");
  const DT = W.deathTrap;
  const holds = [knifeHeld, shieldHeldW, gunHeld, undefined, knifeHeld];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={Math.sin(t * 3) * 8}>
        <Vault t={t} open={1} />
        {[YELENA, ...TEAM4].map((w, i) => (
          <Actor key={i} who={w} x={150 + i * 195} y={FRONT - 60 + Math.sin(t * 4 + i) * 6} s={0.85} pose={i === 3 ? "punch" : "punch"} eyes="angry" mouth="teeth" t={t} seed={i} holdR={holds[i]} flip={i % 2 === 1} />
        ))}
      </Cam>
      {t > W.team && (
        <div style={{ position: "absolute", left: 540, top: 470, transform: `translate(-50%,-50%) rotateX(${t > DT ? 0 : 0}deg) scale(${pop(t, W.team)})`, perspective: 600 }}>
          <div style={{ transform: `rotateX(${t > DT ? 180 * (1 - snap(c01((t - DT) / 0.4))) : 0}deg)`, background: t > DT ? "#E5333B" : "#7FE38A", border: `7px solid ${INK}`, borderRadius: 16, padding: "8px 40px 0", ...big(110, "#fff", 0), textShadow: "none", WebkitTextStroke: "0px", boxShadow: `10px 10px 0 ${INK}` }}>
            {t > DT ? "DEATH TRAP 🪤" : "TEAM?"}
          </div>
        </div>
      )}
      {t < W.deathTrap && stamp(t, W.team + 0.4, "✗", 840, 380, "#E5333B", -12, 90)}
      <Sfx at={at(W.team)} src={S("popin")} vol={0.3} />
      <Sfx at={at(DT)} src={S("slidedown")} vol={0.3} />
      <Sfx at={at(DT + 0.1)} src={S("snap")} vol={0.35} />
    </AbsoluteFill>
  );
};
export { BOB };
