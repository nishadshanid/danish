import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { AnkleWings, Detector, NAMOR, OKOYE, PANTHER, RAMONDA, Ship, SHURI, TALOKAN, TCHALLA, VIB, vibHeld } from "../castWF";
import { Glow } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { Lab, Ocean, Throne, WakandaCity } from "../setsWF";
import { AT, W } from "../wfTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk, useT as useTt } from "./common";
import { big, tag } from "./lokiS2a";
import { stamp } from "./nwhA";

/** output-time clock for a Wakanda Forever shot */
export const useOTw = (id: keyof typeof AT) => {
  const t = useTt() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};
/** a soft memorial portrait (a framed head with a purple glow) */
export const Portrait: React.FC<{ t: number; at: number; x: number; y: number; s?: number; fade?: number }> = ({ t, at, x, y, s = 1, fade = 1 }) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s * (0.92 + 0.08 * smooth(c01((t - at) / 0.8)))})`, opacity: c01((t - at) / 0.8) * fade }}>
      <div style={{ width: 300, height: 360, borderRadius: 150, border: `9px solid #C8A84A`, background: "radial-gradient(circle at 50% 40%, #6A4A9A, #2A1A3A)", boxShadow: `0 0 60px rgba(154,122,242,0.6)`, overflow: "hidden" }}>
        <svg width={300} height={360}>
          <g transform="translate(150 200)">
            <HeadIcon who={TCHALLA} s={1.0} t={t} eyes="closed" mouth="smile" />
          </g>
        </svg>
      </div>
    </div>
  );

/* ── 1. Wakanda without Black Panther. King T'Challa has died. What now? ── */
export const OpenW: React.FC = () => {
  const { t, at } = useOTw("open");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1 + 0.04 * c01(t / 5)} oy={1450}>
        <WakandaCity t={t} dusk />
      </Cam>
      <AbsoluteFill style={{ background: "rgba(20,10,40,0.35)" }} />
      <Portrait t={t} at={W.king - 0.2} x={540} y={780} />
      {tag(t, W.bp, "WAKANDA… WITHOUT BLACK PANTHER", 540, 320, "#2A1A3A", "#fff", -2, 54)}
      {tag(t, W.king, "KING T'CHALLA 🕊️", 540, 1030, "#fff", INK, 2, 64)}
      {tag(t, W.ippo + 0.1, "WHAT NOW? 🤔", 540, 450, VIB, "#fff", 3, 60)}
      <Sfx at={at(W.king - 0.2)} src={S("sparkle")} vol={0.18} />
    </AbsoluteFill>
  );
};

/* ── 2. …and a kingdom comes to target the most powerful nation? ── */
export const KingdomW: React.FC = () => {
  const { t, at } = useOTw("kingdom");
  const rise = smooth(c01((t - W.kingdomCome) / 1.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450} x={shk(t, W.kingdomCome + 1, 6)}>
        <WakandaCity t={t} water={0.12 + 0.18 * rise} />
      </Cam>
      {tag(t, W.kingdom + 0.1, "MOST POWERFUL NATION 💪", 540, 320, "#C8A84A", INK, -3, 64)}
      {rise > 0 && (
        <Svg>
          {[200, 540, 880].map((x, i) => (
            <g key={x} opacity={c01((t - W.kingdomCome - i * 0.2) / 0.4)}>
              <circle cx={x} cy={1920 - 330 * rise - 40} r={22} fill="#F2F2FF" stroke={INK} strokeWidth={4} />
              <circle cx={x} cy={1920 - 330 * rise - 40} r={8} fill={INK} />
            </g>
          ))}
        </Svg>
      )}
      {tag(t, W.kingdomCome + 0.3, "…A KINGDOM UNDER THE SEA? 🌊", 540, 460, "#2A7AA8", "#fff", 3, 58)}
      <Sfx at={at(W.kingdomCome)} src={S("rumble")} vol={0.3} />
      <Sfx at={at(W.kingdomCome + 0.4)} src={S("bloop")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 3. Title: Black Panther: Wakanda Forever, 90 seconds (*almost) ── */
export const TitleW: React.FC = () => {
  const { t: T, at } = useOTw("title");
  const t = T - AT.title;
  const ALMOST = W.ninety + 0.5 - AT.title;
  const slam = c01((t - 0.2) / 0.22);
  return (
    <AbsoluteFill style={{ background: "#120E1C", overflow: "hidden", transform: `translate(${shk(t, 0.42, 14)}px, ${shk(t, 0.42, 10)}px)` }}>
      <Glow x={540} y={760} r={600} color="154,122,242" k={0.6} />
      {slam > 0 && (
        <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", transform: `scale(${2.2 - 1.2 * smooth(slam)}) rotate(-3deg)`, opacity: slam }}>
          <div style={{ ...big(92, "#E8E0FF", 8), lineHeight: 0.9 }}>BLACK PANTHER</div>
          <div style={{ ...big(150, VIB, 10), lineHeight: 0.95 }}>WAKANDA FOREVER</div>
        </div>
      )}
      {t > 0.8 && (
        <div style={{ position: "absolute", left: 540, top: 800, transform: `translate(-50%,0) scale(${snap(c01((t - 0.8) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 76, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          FULL MOVIE · IN 90 SECONDS*
        </div>
      )}
      {t > ALMOST && (
        <div style={{ position: "absolute", left: 770, top: 900, transform: `translate(-50%,0) scale(${snap(c01((t - ALMOST) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 60, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      <Svg>
        {[SHURI, RAMONDA, OKOYE, NAMOR, PANTHER].map((h, i) => {
          const kk = snap(c01((t - 1.0 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${180 + i * 180} 1260) scale(${kk})`}>
              <HeadIcon who={h} s={0.85} t={T} eyes={i === 3 ? "smug" : "happy"} mouth="smile" />
            </g>
          );
        })}
      </Svg>
      <Sfx at={at(AT.title + 0.1)} src={S("whip")} vol={0.4} />
      <Sfx at={at(AT.title + 0.4)} src={S("cinehit")} vol={0.3} />
      <Sfx at={at(AT.title + 0.8)} src={S("paper")} vol={0.4} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={at(AT.title + 1.0 + i * 0.1)} src={S(["blip", "plop", "tick", "marimba", "blip"][i])} vol={0.2} />)}
      <Sfx at={at(AT.title + ALMOST)} src={S("slidedown")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 4. it starts with T'Challa's death; Shuri tries to save him with her tech ── */
export const ShuriW: React.FC = () => {
  const { t, at } = useOTw("shuri");
  const TYPE = W.shuri;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Lab t={t} />
        <Svg>
          <g transform={`translate(540 ${900 + Math.sin(t * 2) * 8})`} opacity={c01((t - TYPE) / 0.5)}>
            <circle r={150} fill={VIB} opacity={0.15} />
            <path d="M0,60 C-110,-20 -90,-120 0,-60 C90,-120 110,-20 0,60 Z" fill="none" stroke={VIB} strokeWidth={6} strokeDasharray="14 8" strokeDashoffset={-t * 40} />
            <text y={130} fontFamily="Bebas Neue" fontSize={44} textAnchor="middle" fill={VIB}>{`SYNTHESIZING… ${Math.min(99, Math.floor(c01((t - TYPE) / 2.4) * 99))}%`}</text>
          </g>
        </Svg>
        <Actor who={SHURI} x={540} y={FRONT - 60} s={1.1} pose={t > TYPE ? "think" : "stand"} eyes={t > TYPE ? "side" : "sad"} mouth="flat" t={t} seed={1} />
      </Cam>
      {tag(t, W.movieStart + 0.1, "THE KING IS SICK 💔", 540, 320, "#fff", INK, -2, 64, TYPE)}
      {tag(t, TYPE + 0.1, "SHURI'S TECH 🧪", 540, 320, VIB, "#fff", 3, 72)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} at={at(TYPE + 0.2 + i * 0.3)} src={S("tick")} vol={0.12} />)}
    </AbsoluteFill>
  );
};

/* ── 5. she can't; the king leaves us ── */
export const FailW: React.FC = () => {
  const { t, at } = useOTw("fail");
  const F = W.fail + 0.3, L = W.kingLeaves;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450}>
        <Lab t={t} red={t > F ? 1 : 0} />
        <Actor who={SHURI} x={540} y={FRONT - 40} s={1.1} pose={t > F + 0.3 ? "kneel" : "think"} eyes={t > F ? "sad" : "shocked"} mouth={t > F ? "wavy" : "o"} t={t} seed={1} />
      </Cam>
      {t > F && t < L && tag(t, F, "FAILED ✗", 540, 420, "#E5333B", "#fff", -3, 76)}
      <AbsoluteFill style={{ background: `rgba(10,6,20,${0.65 * c01((t - L) / 0.8)})` }} />
      <Portrait t={t} at={L + 0.1} x={540} y={760} s={0.9} />
      {tag(t, L + 0.5, "REST IN POWER, KING 🕊️", 540, 1040, "#2A1A3A", "#fff", 0, 60)}
      <Sfx at={at(F)} src={S("glitch")} vol={0.2} />
      <Sfx at={at(L + 0.1)} src={S("sparkle")} vol={0.15} />
    </AbsoluteFill>
  );
};

/* ── 6. Ramonda becomes queen ── */
export const RamondaW: React.FC = () => {
  const { t, at } = useOTw("ramonda");
  const R = W.ramonda + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Throne t={t} />
        <Actor who={RAMONDA} x={540} y={FRONT - 270} s={1.0} pose={t > R ? "hips" : "stand"} eyes={t > R ? "smug" : "normal"} mouth="smile" t={t} seed={2} />
        <Actor who={OKOYE} x={210} y={FRONT - 40} s={0.9} pose="cross" eyes="normal" mouth="flat" t={t} seed={3} />
        <Actor who={SHURI} x={870} y={FRONT - 40} s={0.85} pose="stand" eyes="sad" mouth="smile" t={t} seed={1} flip />
      </Cam>
      <FlashW t={t} at={R} len={0.25} k={0.4} color="#FFF3C8" />
      {tag(t, R + 0.1, "QUEEN RAMONDA 👑", 540, 340, "#F2EEE4", INK, -3, 84)}
      <Sfx at={at(R)} src={S("ding")} vol={0.3} />
      <Sfx at={at(R + 0.1)} src={S("magic")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 7. the problems aren't over: countries come for Wakanda's vibranium ── */
export const VibW: React.FC = () => {
  const { t, at } = useOTw("vib");
  const C = W.countries;
  const flags = ["#C8282E", "#2A5AC8", "#2A8A4A", "#E8B83A", "#7A2AA8"];
  return (
    <AbsoluteFill style={{ background: "#E8DCC0", overflow: "hidden" }}>
      <Svg>
        <path d="M380,700 Q470,620 600,660 Q700,760 690,900 Q660,1060 560,1160 Q470,1100 430,980 Q360,860 380,700 Z" fill="#C8A878" stroke={INK} strokeWidth={6} />
        <g transform={`translate(540 900) scale(${1 + 0.06 * Math.sin(t * 4)})`}>
          <circle r={60} fill={VIB} opacity={0.3} />
          <path d="M0,-40 L28,0 L0,40 L-28,0 Z" fill={VIB} stroke={INK} strokeWidth={5} />
        </g>
        {flags.map((col, i) => {
          const a = (i / flags.length) * Math.PI * 2 - Math.PI / 2;
          const k = smooth(c01((t - C - i * 0.3) / 0.8));
          const r = 470 - 240 * k;
          const x = 540 + Math.cos(a) * r, y = 900 + Math.sin(a) * r * 1.1;
          return (t > C + i * 0.3 ? (
            <g key={i} transform={`translate(${x} ${y})`}>
              <line x1={0} y1={0} x2={0} y2={-90} stroke={INK} strokeWidth={6} />
              <path d={`M0,-90 l70,${14 + Math.sin(t * 6 + i) * 6} l-70,22 Z`} fill={col} stroke={INK} strokeWidth={4} />
              <path d={`M${-Math.cos(a) * 30},${-Math.sin(a) * 30} L${-Math.cos(a) * 90},${-Math.sin(a) * 90}`} stroke="#E5333B" strokeWidth={8} markerEnd="" />
            </g>
          ) : null);
        })}
      </Svg>
      {tag(t, W.problems + 0.1, "PROBLEMS NOT OVER… 😬", 540, 320, "#fff", INK, -3, 66, C)}
      {tag(t, C + 0.1, "EVERYONE WANTS VIBRANIUM 💎", 540, 320, VIB, "#fff", 3, 62)}
      {stamp(t, C + 2.0, "WAKANDA ⚠️", 540, 1350, "#E5333B", -6, 70)}
      {flags.map((_, i) => <Sfx key={i} at={at(C + i * 0.3)} src={S("popin")} vol={0.2} />)}
    </AbsoluteFill>
  );
};

/* ── 8. a mission at sea to find vibranium ── */
export const OceanW: React.FC = () => {
  const { t, at } = useOTw("ocean");
  const O = W.ocean;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450}>
        <Ocean t={t} cam={t * 30} />
        <Svg>
          <Ship x={540} y={1060} s={1.2} t={t} />
          <Detector x={300} y={980} s={0.8} t={t} on={t > O + 0.8} />
        </Svg>
      </Cam>
      {tag(t, O + 0.1, "OCEAN MISSION 🚢", 540, 320, "#fff", INK, -3, 76)}
      {t > O + 1.4 && tag(t, O + 1.4, "VIBRANIUM DETECTED! 💎", 540, 470, VIB, "#fff", 3, 62)}
      <Sfx at={at(O)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(O + 0.8)} src={S("blip")} vol={0.3} />
      <Sfx at={at(O + 1.4)} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 9. a mysterious underwater kingdom attacks ── */
export const AttackW: React.FC = () => {
  const { t, at } = useOTw("attack");
  const A = W.underwater + 0.4;
  const tilt = 14 * smooth(c01((t - A - 0.6) / 0.8));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450} x={shk(t, A + 0.6, 10)}>
        <Ocean t={t} storm={1} />
        <Svg>
          <Ship x={540} y={1060} s={1.2} t={t} tilt={tilt} />
        </Svg>
        {[0, 1, 2, 3].map((i) => {
          const s0 = A + i * 0.25;
          const p = c01((t - s0) / 0.7);
          if (p <= 0) return null;
          const x = 160 + i * 250;
          return <Actor key={i} who={TALOKAN} x={x} y={1300 - 420 * Math.sin(p * Math.PI * 0.8)} s={0.75} pose={p < 1 ? "fly" : "punch"} eyes="angry" mouth="teeth" t={t} seed={i} flip={i > 1} />;
        })}
      </Cam>
      {tag(t, W.underwater + 0.1, "UNDERWATER KINGDOM?! 🌊", 540, 320, "#2A7AA8", "#fff", -3, 64)}
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={at(A + i * 0.25)} src={S(i % 2 ? "bloop" : "whoosh")} vol={0.25} />)}
      <Sfx at={at(A + 0.6)} src={S("thud")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 10. that's where we meet Namor ── */
export const NamorW: React.FC = () => {
  const { t, at } = useOTw("namor");
  const N = W.namorName;
  const up = smooth(c01((t - W.meet) / 1.0));
  const y = FRONT + 300 - 520 * up;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Ocean t={t} />
        <Actor who={NAMOR} x={540} y={y} s={1.2} pose={t > N ? "hips" : "fly"} eyes="smug" mouth="smirk" t={t} seed={5} holdR={t > N ? vibHeld : undefined} />
        <Svg>
          <AnkleWings x={540} y={y} s={1.2} t={t} />
        </Svg>
      </Cam>
      {tag(t, N, "NAMOR 🪽", 540, 330, "#3A9A6A", "#fff", -4, 96)}
      {tag(t, N + 0.6, "(YES, WINGS ON HIS ANKLES)", 540, 470, "#fff", INK, 3, 48)}
      <Sfx at={at(W.meet)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(N)} src={S("cinehit")} vol={0.25} />
      <Sfx at={at(N + 0.6)} src={S("squeak")} vol={0.25} />
    </AbsoluteFill>
  );
};
