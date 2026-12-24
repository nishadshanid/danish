import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { AnkleWings, KILLMONGER, NAKIA, NAMOR, OKOYE, RIRI, Ship, SHURI, SHURI_BP, spearHeld, TALOKAN, TOUSSAINT, VIB } from "../castWF";
import { Bubble, Glow } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { smooth } from "../rig";
import { Cam } from "../sets";
import { Ancestral, Beach, Dunes, Ocean, WakandaCity } from "../setsWF";
import { W } from "../wfTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, tag } from "./lokiS2a";
import { stamp } from "./nwhA";
import { useOTw } from "./wfA";

/* ── 20. Killmonger tells her: take revenge ── */
export const RevengeW: React.FC = () => {
  const { t, at } = useOTw("revenge");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <Ancestral t={t} />
        <Actor who={SHURI} x={300} y={FRONT - 60} s={1.0} pose="think" eyes="side" mouth="flat" t={t} seed={1} />
        <Actor who={KILLMONGER} x={740} y={FRONT - 60} s={1.05} pose="point" eyes="smug" mouth="smirk" t={t} seed={8} flip />
      </Cam>
      <Bubble t={t} at={W.revenge + 0.1} x={700} y={720} tx={740} ty={1000} r={120}>
        <text x={0} y={12} fontFamily="Bebas Neue" fontSize={40} textAnchor="middle" fill="#E5333B">REVENGE 🔥</text>
      </Bubble>
      <Bubble t={t} at={W.revenge + 1.0} x={300} y={800} tx={300} ty={1040} icon="?" />
      <Sfx at={at(W.revenge + 0.1)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(W.revenge + 1.0)} src={S("tick")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 21. Shuri becomes the new Black Panther ── */
export const NewBPW: React.FC = () => {
  const { t, at } = useOTw("newBP");
  const B = W.newBP + 0.6;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={shk(t, B, 10)}>
        <WakandaCity t={t} dusk />
        <Glow x={540} y={1000} r={460} color="154,122,242" k={c01((t - B) / 0.3) * (1 - 0.5 * c01((t - B - 1) / 1))} />
        <Actor who={t > B ? SHURI_BP : SHURI} x={540} y={FRONT - 60} s={1.2} pose={t > B + 0.2 ? "land" : "raiseR"} eyes={t > B ? "glow" : "angry"} mouth="flat" t={t} seed={1} />
      </Cam>
      <FlashW t={t} at={B} len={0.35} k={0.9} color="#E8D8FF" />
      {tag(t, B + 0.2, "THE NEW BLACK PANTHER 🐾", 540, 330, "#24242C", "#fff", -3, 70)}
      <Sfx at={at(B - 0.4)} src={S("riser")} vol={0.3} />
      <Sfx at={at(B)} src={S("cinehit")} vol={0.35} />
      <Sfx at={at(B + 0.3)} src={S("roar")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 22. then: Wakanda vs Talokan, at sea ── */
export const FightW: React.FC = () => {
  const { t, at } = useOTw("fight");
  const F = W.fight2;
  const hits = [F + 0.3, F + 0.9, F + 1.5];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450} x={hits.reduce((a, h) => a + shk(t, h, 8), 0)}>
        <Ocean t={t} storm={1} />
        <Svg>
          <Ship x={540} y={1060} s={1.3} t={t} />
        </Svg>
        <Actor who={SHURI_BP} x={330} y={1010} s={0.9} pose={Math.floor((t - F) * 2.2) % 2 ? "punch" : "block"} eyes="glow" mouth="flat" t={t} seed={1} />
        <Actor who={NAMOR} x={720 + Math.sin(t * 3) * 20} y={900 + Math.sin(t * 4) * 30} s={0.9} pose={Math.floor((t - F) * 2.2) % 2 ? "block" : "punch"} eyes="angry" mouth="teeth" t={t} seed={5} flip />
        <Svg>
          <AnkleWings x={720 + Math.sin(t * 3) * 20} y={900 + Math.sin(t * 4) * 30} s={0.9} t={t} flip />
          {hits.map((h, i) => (t > h && t < h + 0.5 ? <g key={i} transform={`translate(${[200, 860, 420][i]} 1150)`} opacity={1 - c01((t - h) / 0.5)}>{Array.from({ length: 7 }, (_, k) => <circle key={k} cx={Math.cos(k) * 60 * c01((t - h) / 0.3)} cy={-Math.abs(Math.sin(k)) * 120 * c01((t - h) / 0.3)} r={14} fill="#A8E0F8" stroke={INK} strokeWidth={3} />)}</g> : null))}
        </Svg>
      </Cam>
      {tag(t, F + 0.1, "WAKANDA ⚔️ TALOKAN", 540, 320, "#fff", INK, -3, 80)}
      {hits.map((h, i) => <Sfx key={i} at={at(h)} src={S(["punch", "clang", "whip"][i])} vol={0.3} />)}
    </AbsoluteFill>
  );
};

/* ── 23. Namor dragged to the desert: his weakness (no water) ── */
export const DesertW: React.FC = () => {
  const { t, at } = useOTw("desert");
  const D = W.desert, WK = W.weakness;
  const dry = smooth(c01((t - WK) / 1.2));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Dunes t={t} />
        <Actor who={SHURI_BP} x={300} y={FRONT - 60} s={1.0} pose={t > WK ? "hips" : "punch"} eyes="glow" mouth="flat" t={t} seed={1} />
        <Actor who={NAMOR} x={720} y={FRONT - 60 + 30 * dry} s={1.05} pose={t > WK + 0.3 ? "limp" : "flail"} eyes={t > WK ? "dizzy" : "shocked"} mouth={t > WK ? "wavy" : "o"} t={t} seed={5} flip tint={dry > 0 ? `saturate(${1 - 0.6 * dry}) brightness(${1 - 0.15 * dry})` : undefined} />
        <Svg>
          <AnkleWings x={720} y={FRONT - 60 + 30 * dry} s={1.05} t={t} flip droop={dry} />
        </Svg>
      </Cam>
      {tag(t, D + 0.1, "TO THE DESERT 🏜️", 540, 320, "#E8B86A", INK, -3, 76, WK)}
      {tag(t, WK + 0.1, "WEAKNESS: NO WATER 💧❌", 540, 320, "#E5333B", "#fff", 3, 66)}
      {stamp(t, WK + 1.0, "WILTING… 🥀", 740, 900, "#8A6A3A", -8, 56)}
      <Sfx at={at(D)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(WK)} src={S("slidedown")} vol={0.3} />
      <Sfx at={at(WK + 1.0)} src={S("wahwah")} vol={0.22} />
    </AbsoluteFill>
  );
};

/* ── 24. Namor loses; Shuri doesn't kill him; she lets him live, for peace ── */
export const PeaceW: React.FC = () => {
  const { t, at } = useOTw("peace");
  const NK = W.notKill + 0.2, P = W.peace + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Dunes t={t} />
        <Actor who={NAMOR} x={680} y={FRONT - 30} s={1.0} pose={t > P ? "stand" : "kneel"} eyes={t > P ? "normal" : "sad"} mouth={t > P ? "smile" : "frown"} t={t} seed={5} flip />
        <Actor who={SHURI_BP} x={360} y={FRONT - 60} s={1.05} pose={t > P ? "point" : t > NK ? "stand" : "punch"} eyes="glow" mouth="flat" t={t} seed={1} holdR={t < NK ? spearHeld : undefined} />
        <Svg>
          <AnkleWings x={680} y={FRONT - 30} s={1.0} t={t} flip droop={t > P ? 0 : 1} />
          {t > NK && t < NK + 1.2 && <g transform={`translate(${430 + 120 * c01((t - NK) / 0.6)} ${1150 + 250 * c01((t - NK) / 0.6) ** 2}) rotate(${80 * c01((t - NK) / 0.6)})`}><rect x={-5} y={-110} width={10} height={180} rx={4} fill="#8A6A3A" stroke={INK} strokeWidth={4} /></g>}
        </Svg>
      </Cam>
      {tag(t, W.loses + 0.1, "NAMOR LOSES", 540, 320, "#fff", INK, -3, 76, NK)}
      {tag(t, NK + 0.1, "BUT SHE DOESN'T KILL HIM", 540, 320, "#24242C", "#fff", 3, 60, P)}
      {tag(t, P, "PEACE 🤝", 540, 320, "#7FE38A", INK, -3, 96)}
      <Sfx at={at(W.loses)} src={S("thud")} vol={0.3} />
      <Sfx at={at(NK + 0.1)} src={S("clang")} vol={0.2} />
      <Sfx at={at(P)} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 25. an agreement between the two kingdoms ── */
export const AgreeW: React.FC = () => {
  const { t, at } = useOTw("agree");
  const A = W.agree;
  const k = smooth(c01((t - A - 0.3) / 0.8));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#6A4A9A, #2A7AA8)", overflow: "hidden" }}>
      <Svg>
        {[-1, 1].map((s) => {
          const x = 540 + s * (360 - 170 * k);
          return (
            <g key={s} transform={`translate(${x} 900)`}>
              <line x1={0} y1={0} x2={0} y2={-260} stroke={INK} strokeWidth={10} />
              <path d={`M0,-260 l${-s * 180},${20 + Math.sin(t * 5 + s) * 8} l${s * 180},60 Z`} fill={s < 0 ? VIB : "#3A9A6A"} stroke={INK} strokeWidth={5} />
              <text x={-s * 80} y={-200} fontFamily="Bebas Neue" fontSize={34} textAnchor="middle" fill="#fff">{s < 0 ? "WAKANDA" : "TALOKAN"}</text>
            </g>
          );
        })}
        {k > 0.95 && <text x={540} y={1180} fontSize={160} textAnchor="middle" transform={`scale(${pop(t, A + 1.1)})`} style={{ transformOrigin: "540px 1130px" }}>🤝</text>}
        <g transform={`translate(540 1330) scale(${pop(t, A + 1.4)})`}>
          <rect x={-200} y={-50} width={400} height={100} rx={12} fill="#F2E8C8" stroke={INK} strokeWidth={5} />
          <text y={18} fontFamily="Bebas Neue" fontSize={56} textAnchor="middle" fill={INK}>📜 AGREEMENT</text>
        </g>
      </Svg>
      {tag(t, A + 0.1, "TWO KINGDOMS 🌍🌊", 540, 320, "#fff", INK, -3, 76)}
      <Sfx at={at(A + 0.3)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(A + 1.1)} src={S("snap")} vol={0.3} />
      <Sfx at={at(A + 1.4)} src={S("paper")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 26. the twist: Shuri goes to Haiti; Nakia has a surprise ── */
export const TwistW: React.FC = () => {
  const { t, at } = useOTw("twist");
  const N = W.nakia + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Beach t={t} />
        <Actor who={SHURI} x={260} y={FRONT - 60} s={1.0} pose={t > N ? "think" : "stand"} eyes={t > N ? "side" : "happy"} mouth="smile" t={t} seed={1} />
        {t > W.haiti && <Actor who={NAKIA} x={700} y={FRONT - 60} s={1.0 * pop(t, W.haiti + 0.2)} pose={t > N ? "point" : "wave"} eyes="happy" mouth="grin" t={t} seed={9} flip />}
      </Cam>
      {tag(t, W.twist + 0.1, "TWIST AT THE END! 🌀", 540, 320, "#fff", INK, -3, 74, W.haiti)}
      {tag(t, W.haiti, "HAITI 🌴", 540, 320, "#F2A86A", INK, 3, 86)}
      {tag(t, N, "NAKIA: \"SURPRISE…\" 🎁", 540, 460, "#3A8A4A", "#fff", -3, 58)}
      <Sfx at={at(W.twist)} src={S("sting")} vol={0.25} />
      <Sfx at={at(W.haiti + 0.2)} src={S("popin")} vol={0.25} />
      <Sfx at={at(N)} src={S("tick")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 27. T'Challa's son, Toussaint… his Wakandan name: Prince T'Challa ── */
export const SonW: React.FC = () => {
  const { t, at } = useOTw("son");
  const P = W.prince + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450}>
        <Beach t={t} />
        <Actor who={SHURI} x={250} y={FRONT - 60} s={1.0} pose={t > P ? "hug" : "surrender"} eyes={t > P ? "happy" : "shocked"} mouth={t > P ? "smile" : "o"} t={t} seed={1} />
        <Actor who={NAKIA} x={830} y={FRONT - 60} s={0.95} pose="stand" eyes="happy" mouth="smile" t={t} seed={9} flip />
        <Actor who={TOUSSAINT} x={560} y={FRONT - 60} s={1.0 * pop(t, W.son + 0.1)} pose={t > W.toussaint ? "wave" : "stand"} eyes="happy" mouth="grin" t={t} seed={10} />
      </Cam>
      {tag(t, W.son + 0.2, "T'CHALLA'S SON?! 😲", 540, 320, "#fff", INK, -3, 74, W.realName)}
      {tag(t, W.toussaint, "TOUSSAINT", 560, 840, "#3A5A8A", "#fff", 3, 56, P)}
      {t > P && (
        <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", transform: `scale(${pop(t, P)}) rotate(-3deg)` }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 50, color: "#fff", textShadow: `3px 3px 0 ${INK}` }}>HIS WAKANDAN NAME:</div>
          <div style={{ ...big(116, "#E8C86A", 8), lineHeight: 0.95 }}>PRINCE T'CHALLA 👑</div>
        </div>
      )}
      <Glow x={560} y={1150} r={300} color="232,200,106" k={0.5 * c01((t - P) / 0.5)} />
      <Sfx at={at(W.son + 0.1)} src={S("popin")} vol={0.3} />
      <Sfx at={at(P)} src={S("magic")} vol={0.3} />
      <Sfx at={at(P + 0.2)} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 28. end card: recap done, favourite moment, comment, follow/subscribe ── */
export const EndCardW: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t, at } = useOTw("end");
  const FAV = W.favourite + 0.1, COMMENT = W.comment;
  return (
    <AbsoluteFill style={{ background: "#120E1C", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(540 820) rotate(${t * (i % 2 ? -12 : 15) + i * 30})`}>
            <circle r={180 + i * 110} fill="none" stroke={i % 2 ? "#2A2A44" : "#3A2A5A"} strokeWidth={5} strokeDasharray={`${30 + i * 10} 18`} />
          </g>
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, W.recapDone)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 510, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.recapDone + 0.2)}) rotate(-3deg)` }}>
        <div style={{ ...big(104, "#fff", 8), lineHeight: 0.95 }}>
          WAKANDA FOREVER
          <br />
          <span style={{ color: VIB, fontSize: 120 }}>DONE ✓</span>
        </div>
      </div>
      {tag(t, FAV, "FAVOURITE MOMENT? 💜", 540, 870, "#fff", INK, 3, 80)}
      <Svg>
        {[SHURI_BP, NAMOR, OKOYE, RIRI, TALOKAN].map((h, i) => {
          const k = pop(t, W.recapDone + 0.9 + i * 0.15);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${180 + i * 180} 1110) scale(${k})`}>
              <HeadIcon who={h} s={0.9} t={t} eyes={i === 1 ? "smug" : "happy"} mouth="smile" />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - COMMENT) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1320} platform={platform} />
      <Sfx at={at(W.recapDone)} src={S("plop")} vol={0.35} />
      <Sfx at={at(W.recapDone + 0.2)} src={S("punch")} vol={0.3} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={at(W.recapDone + 0.9 + i * 0.15)} src={S(["blip", "marimba", "tick", "plop", "blip"][i])} vol={0.22} />)}
      <Sfx at={at(FAV)} src={S("paper")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
