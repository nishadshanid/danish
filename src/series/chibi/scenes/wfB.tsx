import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { AnkleWings, Detector, herbHeld, KILLMONGER, NAMOR, OKOYE, RAMONDA, RIRI, SHURI, spearHeld, TALOKAN, VIB } from "../castWF";
import { Glow } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { Ancestral, Dorm, Lab, Talokan, Throne, WakandaCity } from "../setsWF";
import { W } from "../wfTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { pop, tag, walking } from "./lokiS2a";
import { useOTw } from "./wfA";

/* ── 11. Namor is no ordinary villain: the ruler of Talokan ── */
export const TalokanW: React.FC = () => {
  const { t, at } = useOTw("talokan");
  const T = W.talokan;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Talokan t={t} />
        {[0, 1].map((i) => <Actor key={i} who={TALOKAN} x={[200, 880][i]} y={FRONT - 40} s={0.8} pose="stand" eyes="normal" mouth="flat" t={t} seed={i + 2} holdR={spearHeld} flip={i === 1} />)}
        <Actor who={NAMOR} x={540} y={FRONT - 60 + Math.sin(t * 2) * 8} s={1.15} pose={t > T ? "cross" : "hips"} eyes="smug" mouth="smirk" t={t} seed={5} />
        <Svg>
          <AnkleWings x={540} y={FRONT - 60 + Math.sin(t * 2) * 8} s={1.15} t={t} />
        </Svg>
      </Cam>
      {tag(t, W.notNormal + 0.1, "NOT A NORMAL VILLAIN", 540, 320, "#fff", INK, -3, 66, T)}
      {tag(t, T + 0.1, "KING OF TALOKAN 🌊👑", 540, 320, "#2A8A7A", "#fff", 3, 72)}
      <Sfx at={at(W.notNormal)} src={S("tick")} vol={0.25} />
      <Sfx at={at(T)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(T + 0.2)} src={S("magic")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 12. his kingdom has vibranium too; he doesn't want the world to find it ── */
export const HasVibW: React.FC = () => {
  const { t, at } = useOTw("hasVib");
  const NO = W.noLike + 0.4;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450}>
        <Talokan t={t} />
        <Svg>
          {Array.from({ length: 9 }, (_, i) => {
            const k = pop(t, W.hasVib + 0.1 + i * 0.08);
            const x = 720 + ((i % 3) - 1) * 60 + (Math.floor(i / 3) % 2) * 30, y = 1260 - Math.floor(i / 3) * 50;
            return k > 0 ? <path key={i} transform={`translate(${x} ${y}) scale(${k})`} d="M0,-30 L22,0 L0,30 L-22,0 Z" fill={VIB} stroke={INK} strokeWidth={4} /> : null;
          })}
        </Svg>
        <Actor who={NAMOR} x={360} y={FRONT - 60} s={1.1} pose={t > NO ? "point" : "hips"} eyes={t > NO ? "angry" : "smug"} mouth={t > NO ? "frown" : "smirk"} t={t} seed={5} rot={t > NO ? Math.sin(t * 14) * 3 : 0} />
        <Svg>
          <AnkleWings x={360} y={FRONT - 60} s={1.1} t={t} />
        </Svg>
      </Cam>
      {tag(t, W.hasVib + 0.2, "TALOKAN HAS VIBRANIUM TOO 💎", 540, 320, VIB, "#fff", -3, 58)}
      {tag(t, NO, "WORLD FINDS IT? NO 🙅", 540, 460, "#E5333B", "#fff", 3, 66)}
      {Array.from({ length: 3 }, (_, i) => <Sfx key={i} at={at(W.hasVib + 0.1 + i * 0.24)} src={S("blip")} vol={0.2} />)}
      <Sfx at={at(NO)} src={S("knock")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 13. behind it: a US scientist's vibranium-detector… built by Riri Williams, an MIT student ── */
export const RiriW: React.FC = () => {
  const { t, at } = useOTw("riri");
  const R = W.riri;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Dorm t={t} />
        <Svg>
          <Detector x={720} y={1180} s={1.1} t={t} on={t > W.machine} />
        </Svg>
        {t > R - 0.3 && <Actor who={RIRI} x={320} y={FRONT - 60} s={1.0 * pop(t, R - 0.3)} pose={t > R + 0.6 ? "hips" : "wave"} eyes="smug" mouth="grin" t={t} seed={4} />}
      </Cam>
      {tag(t, W.scientist + 0.1, "THE DETECTOR 📡", 540, 320, "#fff", INK, -3, 76, R)}
      {tag(t, R + 0.1, "MADE BY RIRI WILLIAMS", 540, 320, "#C82A2E", "#fff", 3, 66)}
      {tag(t, R + 0.8, "MIT STUDENT 🎓 (19!)", 540, 460, "#fff", INK, -2, 56)}
      <Sfx at={at(W.machine)} src={S("blip")} vol={0.3} />
      <Sfx at={at(R - 0.3)} src={S("popin")} vol={0.3} />
      <Sfx at={at(R + 0.8)} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 14. Namor comes to Wakanda with a deal: bring Riri ── */
export const DealW: React.FC = () => {
  const { t, at } = useOTw("deal");
  const D = W.deal, B = W.bringRiri;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Throne t={t} />
        <Actor who={RAMONDA} x={540} y={FRONT - 270} s={0.95} pose={t > B ? "cross" : "stand"} eyes={t > B ? "angry" : "normal"} mouth="flat" t={t} seed={2} />
        <Actor who={SHURI} x={830} y={FRONT - 40} s={0.85} pose="think" eyes="side" mouth="flat" t={t} seed={1} flip />
        <Actor who={NAMOR} x={230} y={FRONT - 40} s={1.0} pose={t > D ? "point" : walking(t, 1)} eyes="smug" mouth="smirk" t={t} seed={5} />
        <Svg>
          <AnkleWings x={230} y={FRONT - 40} s={1.0} t={t} />
        </Svg>
      </Cam>
      {tag(t, W.namorComes + 0.1, "NAMOR IN WAKANDA 👀", 540, 320, "#3A9A6A", "#fff", -3, 70, D)}
      {t > D && (
        <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,0) scale(${snap(c01((t - D) / 0.3))}) rotate(-2deg)`, background: "#F2EEE4", border: `7px solid ${INK}`, borderRadius: 14, padding: "12px 34px 4px", fontFamily: "Bebas Neue", color: INK, boxShadow: `10px 10px 0 ${INK}`, textAlign: "center", whiteSpace: "nowrap" }}>
          <div style={{ fontSize: 48, letterSpacing: 3 }}>📜 THE DEAL</div>
          <div style={{ fontSize: 70, opacity: c01((t - B) / 0.3) }}>BRING RIRI ➜</div>
        </div>
      )}
      <Sfx at={at(W.namorComes)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(D)} src={S("paper")} vol={0.4} />
      <Sfx at={at(B)} src={S("stick")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 15. …or war with Wakanda. And so the fight begins ── */
export const WarW: React.FC = () => {
  const { t, at } = useOTw("war");
  const F = W.fight + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450} x={shk(t, F, 10)}>
        <WakandaCity t={t} water={0.15 + 0.2 * c01((t - F) / 2)} />
        <Actor who={OKOYE} x={260} y={FRONT - 60} s={0.95} pose={t > F ? "punch" : "cross"} eyes="angry" mouth="teeth" t={t} seed={3} holdR={spearHeld} />
        <Actor who={TALOKAN} x={760} y={FRONT - 60} s={0.95} pose={t > F ? "punch" : "stand"} eyes="angry" mouth="teeth" t={t} seed={6} holdR={spearHeld} flip />
      </Cam>
      {t > W.war && (
        <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.war)}) rotate(-3deg)` }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 54, color: "#fff", textShadow: `3px 3px 0 ${INK}` }}>…OR</div>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 130, color: "#E5333B", WebkitTextStroke: `4px ${INK}`, lineHeight: 0.9 }}>⚔️ WAR</div>
        </div>
      )}
      <Sfx at={at(W.war)} src={S("sting")} vol={0.3} />
      <Sfx at={at(F)} src={S("clang")} vol={0.3} />
      <Sfx at={at(F + 0.5)} src={S("punch")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 16. in the fight, Ramonda dies (gentle) ── */
export const RamondaDiesW: React.FC = () => {
  const { t, at } = useOTw("ramondaDies");
  const k = c01((t - W.ramondaDies) / 1.0);
  return (
    <AbsoluteFill style={{ background: "#120E1C", overflow: "hidden" }}>
      <Glow x={540} y={820} r={420} color="200,190,240" k={0.6 * k} />
      <div style={{ position: "absolute", left: 540, top: 800, transform: `translate(-50%,-50%) scale(${0.95 + 0.05 * k})`, opacity: k }}>
        <div style={{ width: 300, height: 360, borderRadius: 150, border: "9px solid #E8E0D0", background: "radial-gradient(circle at 50% 40%, #5A5A7A, #1E1A2A)", overflow: "hidden" }}>
          <svg width={300} height={360}>
            <g transform="translate(150 210)">
              <HeadIcon who={RAMONDA} s={0.95} t={t} eyes="closed" mouth="smile" />
            </g>
          </svg>
        </div>
      </div>
      {tag(t, W.ramondaDies + 0.4, "QUEEN RAMONDA 🕊️", 540, 1080, "#F2EEE4", INK, 0, 64)}
      <Sfx at={at(W.ramondaDies)} src={S("sparkle")} vol={0.12} />
    </AbsoluteFill>
  );
};

/* ── 17. Shuri's anger at Namor grows ── */
export const AngerW: React.FC = () => {
  const { t, at } = useOTw("anger");
  const m = smooth(c01((t - W.anger - 0.2) / 2.0));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3} oy={1350} x={Math.sin(t * 30) * 3 * m}>
        <Lab t={t} red={m > 0.6 ? 1 : 0} />
        <Glow x={540} y={1050} r={360} color="229,51,59" k={0.6 * m} />
        <Actor who={SHURI} x={540} y={FRONT - 60} s={1.15} pose="block" eyes="angry" mouth="teeth" t={t} seed={1} />
      </Cam>
      <div style={{ position: "absolute", left: 140, top: 400, width: 800, height: 70, border: `6px solid ${INK}`, borderRadius: 35, background: "#fff", overflow: "hidden" }}>
        <div style={{ width: `${8 + 92 * m}%`, height: "100%", background: "linear-gradient(90deg, #F2C83A, #E5333B)" }} />
      </div>
      {tag(t, W.anger + 0.1, "ANGER AT NAMOR 😡", 540, 320, "#E5333B", "#fff", -3, 70)}
      <Sfx at={at(W.anger + 0.2)} src={S("riser")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 18. Shuri recreates the heart-shaped herb to make a new Black Panther ── */
export const HerbW: React.FC = () => {
  const { t, at } = useOTw("herb");
  const H = W.herb + 1.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Lab t={t} />
        <Svg>
          {[380, 540, 700].map((x, i) => (
            <g key={x} transform={`translate(${x} 1120)`}>
              <rect x={-16} y={-90} width={32} height={90} rx={14} fill="none" stroke={INK} strokeWidth={4} />
              <rect x={-12} y={-60 + 20 * Math.sin(t * 3 + i)} width={24} height={56 - 20 * Math.sin(t * 3 + i)} rx={10} fill={VIB} opacity={0.8} />
            </g>
          ))}
        </Svg>
        <Glow x={540} y={900} r={260} color="154,122,242" k={c01((t - H) / 0.4)} />
        <Actor who={SHURI} x={540} y={FRONT - 60} s={1.1} pose={t > H ? "raiseR" : "think"} eyes={t > H ? "happy" : "side"} mouth={t > H ? "grin" : "flat"} t={t} seed={1} holdR={t > H ? herbHeld : undefined} />
      </Cam>
      {tag(t, W.herb + 0.2, "NEW BLACK PANTHER NEEDS…", 540, 320, "#fff", INK, -3, 60, H)}
      {tag(t, H, "HEART-SHAPED HERB 💜", 540, 320, VIB, "#fff", 3, 74)}
      <Sfx at={at(W.herb + 0.3)} src={S("bloop")} vol={0.2} />
      <Sfx at={at(H)} src={S("sparkle")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 19. she drinks it → the Ancestral Plane. And who does she see? Killmonger! ── */
export const AncestralW: React.FC = () => {
  const { t, at } = useOTw("ancestral");
  const K = W.killmonger;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <FlashW t={t} at={W.ancestral} len={0.4} k={0.8} color="#E8D8FF" />
      <Cam z={1.1} oy={1450}>
        <Ancestral t={t} />
        <Actor who={SHURI} x={280} y={FRONT - 60} s={1.0} pose={t > K ? "surrender" : "stand"} eyes={t > K ? "shocked" : "side"} mouth={t > K ? "o" : "flat"} t={t} seed={1} />
        {t > W.who && <Actor who={KILLMONGER} x={760} y={FRONT - 60} s={1.05} pose={t > K ? "hips" : "stand"} eyes="smug" mouth="smirk" t={t} seed={8} flip tint={t < K ? "brightness(0)" : undefined} opacity={c01((t - W.who) / 0.5)} />}
      </Cam>
      {tag(t, W.ancestral + 0.2, "ANCESTRAL PLANE ✨", 540, 320, "#6A3A8A", "#fff", -3, 70, W.who)}
      {tag(t, W.who + 0.1, "WHO'S THERE…? 👀", 540, 320, "#fff", INK, 3, 70, K)}
      {tag(t, K, "KILLMONGER?! 😳", 540, 320, "#4A4A3A", "#fff", -4, 86)}
      <Sfx at={at(W.ancestral)} src={S("magic")} vol={0.3} />
      <Sfx at={at(W.who)} src={S("tick")} vol={0.25} />
      <Sfx at={at(K)} src={S("sting")} vol={0.3} />
    </AbsoluteFill>
  );
};
