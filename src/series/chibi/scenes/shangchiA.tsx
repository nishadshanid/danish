import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { babyHeld, KATY, Ring, RING_BLUE, ringsOn, SHANG_CHI, SHANG_KID, TALO_RED, WENWU, WENWU_ARMOR, WENWU_DAD, XIALING, XIALING_KID, YING_LI } from "../castShangChi";
import { GOLD } from "../castLoki";
import { Bubble, Burst, Glow, PlaceTag } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { outC, poseAt, smooth, snap } from "../rig";
import { Cam } from "../sets";
import { AncientField, BambooForest, Courtyard, HomeRoom, RingBlast } from "../setsShangChi";
import { AT, W } from "../shangchiTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk, useT } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";

/** output-time clock for a Shang-Chi shot: t = output time; at(x) = local time for Sfx */
export const useOTsc = (id: keyof typeof AT) => {
  const t = useT() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};
/** ten rings arcing in from the sky onto (x, y), landing at `land` */
export const RingsFly: React.FC<{ t: number; from: number; land: number; x: number; y: number }> = ({ t, from, land, x, y }) => (
  <Svg>
    {Array.from({ length: 10 }, (_, i) => {
      const a = Math.min(from + i * 0.08, land - 0.25);
      const k = c01((t - a) / (land - a));
      if (t < a || k >= 1) return null;
      const sx = 540 + Math.cos(i * 0.63) * 640, sy = 200 + (i % 3) * 120;
      const e = smooth(k);
      return <Ring key={i} x={sx + (x - sx) * e} y={sy + (y - sy) * e - Math.sin(e * Math.PI) * 220} r={40 - 16 * e} t={t + i} />;
    })}
  </Svg>
);
const WED = (k: number) => (
  <g transform={`scale(${k})`}>
    <circle r={40} fill="none" stroke={INK} strokeWidth={20} />
    <circle r={40} fill="none" stroke={GOLD} strokeWidth={12} />
    <path d="M-14,-60 l14,-22 l14,22 l-14,10 Z" fill="#BFE6F0" stroke={INK} strokeWidth={4} />
  </g>
);

/* ── 1. 1000 years ago, Xu Wenwu gets ten magic rings ── */
export const RingsSC: React.FC = () => {
  const { t, at } = useOTsc("rings");
  const LAND = 3.0;
  const on = t > LAND;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2 + 0.12 * smooth(c01(t / 4.7))} oy={1300} x={shk(t, LAND, 12)}>
        <AncientField t={t} cam={t * 20} />
        <Actor who={WENWU_ARMOR} x={540} y={FRONT - 90} s={1.25} pose={on ? "cheer" : poseAt(t, [[0, "stand"], [1.6, "surrender"]])} eyes={on ? "smug" : "shocked"} mouth={on ? "grin" : "o"} gaze={on ? 0 : -0.3} t={t} seed={1} holdR={on ? ringsOn(1) : undefined} holdL={on ? ringsOn(1) : undefined} />
        {on && <Glow x={540} y={1060} r={300} color="90,200,255" k={0.5 * (1 - c01((t - LAND) / 1.2)) + 0.2} />}
      </Cam>
      <RingsFly t={t} from={0.6} land={LAND} x={540} y={1040} />
      <PlaceTag t={t} at={0.2} text="1000 YEARS AGO" y={300} />
      {tag(t, 3.25, "THE TEN RINGS", 540, 520, RING_BLUE, INK, -4, 84)}
      <FlashW t={t} at={LAND} len={0.4} k={0.7} color="160,225,255" />
      <Sfx at={at(0.6)} src={S("magic")} vol={0.3} />
      <Sfx at={at(1.6)} src={S("zipup")} vol={0.25} />
      <Sfx at={at(LAND)} src={S("cinehit")} vol={0.3} />
      <Sfx at={at(3.25)} src={S("plop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 2. lives 1000 years, takes kingdoms, wins wars ── */
const Castle: React.FC<{ x: number; y: number; flag: number; fall: number }> = ({ x, y, flag, fall }) => (
  <g transform={`translate(${x} ${y}) rotate(${fall * 18}) translate(0 ${fall * 60})`}>
    <rect x={-80} y={-160} width={160} height={160} fill="#B8A890" stroke={INK} strokeWidth={6} />
    {[-80, -30, 20].map((k) => <rect key={k} x={k} y={-190} width={40} height={34} fill="#B8A890" stroke={INK} strokeWidth={5} />)}
    <rect x={-24} y={-70} width={48} height={70} rx={20} fill="#4A3A2A" stroke={INK} strokeWidth={5} />
    <line x1={0} y1={-190} x2={0} y2={-280} stroke={INK} strokeWidth={6} />
    <path d="M0,-280 L80,-258 L0,-232 Z" fill={flag > 0.5 ? RING_BLUE : "#C8443A"} stroke={INK} strokeWidth={4} />
    {flag > 0.5 && <circle cx={34} cy={-256} r={10} fill="none" stroke={INK} strokeWidth={4} />}
  </g>
);
export const YearsSC: React.FC = () => {
  const { t, at } = useOTsc("years");
  const KING = 6.25, WAR = 7.35;
  const yr = Math.round(1 + 999 * smooth(c01((t - 5.0) / 3.2)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1300} x={shk(t, WAR, 10)}>
        <AncientField t={t} cam={60 + t * 20} />
        <Svg>{[0, 1, 2].map((i) => <Castle key={i} x={620 + i * 170} y={1340 - i * 20} flag={c01((t - KING - i * 0.22) / 0.1)} fall={0} />)}</Svg>
        <Actor who={WENWU_ARMOR} x={250} y={FRONT - 90} s={1.15} pose={poseAt(t, [[4.75, "hips"], [KING - 0.1, "punch"], [KING + 0.4, "hips"], [WAR - 0.1, "cheer"]])} eyes="smug" mouth="smirk" t={t} seed={1} holdR={ringsOn(1)} holdL={ringsOn(1)} />
        {[0, 1, 2].map((i) => <Svg key={i}><RingBlast x1={360} y1={1060} x2={640 + i * 170} y2={1050} k={(t - KING - i * 0.22) / 0.35} /></Svg>)}
      </Cam>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", transform: `scale(${pop(t, 5.0)}) rotate(-3deg)` }}>
        <div style={{ ...big(150, "#F2E6C8", 10) }}>YEAR {yr}</div>
      </div>
      {tag(t, WAR, "UNDEFEATED 💪", 540, 540, "#fff", INK, 4, 80)}
      <Sfx at={at(5.0)} src={S("tick")} vol={0.3} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(KING + i * 0.22)} src={S(["zap", "blip", "marimba"][i])} vol={0.25} />)}
      <Sfx at={at(WAR)} src={S("punch")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 3. ...but no wedding ring ── */
export const WeddingSC: React.FC = () => {
  const { t, at } = useOTsc("wedding");
  const RING = W.wedding + 0.25, NO = RING + 0.75;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.55} ox={540} oy={1250}>
        <AncientField t={t} cam={140} />
        <Actor who={WENWU_ARMOR} x={540} y={FRONT - 60} s={1.2} pose={poseAt(t, [[8.4, "hips"], [W.pakshe + 0.4, "think"], [NO, "shrug"]])} eyes={t > NO ? "sad" : t > W.pakshe + 0.4 ? "side" : "smug"} mouth={t > NO ? "wavy" : "flat"} gaze={-0.3} t={t} seed={1} holdR={ringsOn(1)} holdL={ringsOn(1)} />
      </Cam>
      <Bubble t={t} at={W.pakshe + 0.5} x={790} y={560} tx={640} ty={860} icon="?" />
      {t > RING && (
        <Svg>
          <g transform={`translate(540 430)`}>
            <circle r={130 * pop(t, RING)} fill="#fff" stroke={INK} strokeWidth={8} />
            {WED(pop(t, RING) * 1.6)}
            {t > NO && <path d={`M-90,-90 L90,90 M90,-90 L-90,90`} stroke="#E5333B" strokeWidth={22 * pop(t, NO)} strokeLinecap="round" />}
          </g>
        </Svg>
      )}
      {tag(t, NO + 0.2, "WEDDING RING: 0", 540, 680, "#fff", INK, -4, 74)}
      <Sfx at={at(W.pakshe + 0.5)} src={S("plop")} vol={0.3} />
      <Sfx at={at(RING)} src={S("sparkle")} vol={0.3} />
      <Sfx at={at(NO)} src={S("wahwah")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 4. Title: Shang-Chi and the Legend of the Ten Rings, in 90 seconds (*almost) ── */
export const TitleSC: React.FC = () => {
  const { t: T, at } = useOTsc("title");
  const t = T - AT.title;
  const ALMOST = 15.75 - AT.title;
  const slam = c01((t - 0.15) / 0.22);
  return (
    <AbsoluteFill style={{ background: "#2A0E12", overflow: "hidden", transform: `translate(${shk(t, 0.37, 16)}px, ${shk(t, 0.37, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => <path key={i} d="M540,900 L1600,860 L1600,940 Z" fill="#3A1418" transform={`rotate(${i * 20 + t * 14} 540 900)`} />)}
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + t * 0.8;
          return <Ring key={i} x={540 + Math.cos(a) * 420} y={900 + Math.sin(a) * 160} r={36} t={t + i} />;
        })}
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 440, width: "100%", textAlign: "center", transform: `scale(${2.2 - 1.2 * outC(slam)}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ ...big(250, TALO_RED, 12), letterSpacing: 8 }}>SHANG-CHI</div>
          <div style={{ ...big(74, GOLD, 7), marginTop: 14 }}>AND THE LEGEND OF THE TEN RINGS</div>
        </div>
      )}
      {t > 0.8 && (
        <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,0) scale(${snap(c01((t - 0.8) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 76, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          FULL MOVIE · IN 90 SECONDS*
        </div>
      )}
      {t > ALMOST && (
        <div style={{ position: "absolute", left: 790, top: 920, transform: `translate(-50%,0) scale(${snap(c01((t - ALMOST) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 60, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      <Svg>
        {[SHANG_CHI, KATY, XIALING, WENWU, YING_LI].map((h, i) => {
          const kk = snap(c01((t - 1.3 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${170 + i * 185} 1330) scale(${kk})`}>
              <HeadIcon who={h} s={0.95} t={t} eyes={i === 3 ? "smug" : "happy"} mouth={i === 3 ? "smirk" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <Sfx at={at(AT.title + 0.1)} src={S("whip")} vol={0.4} />
      <Sfx at={at(AT.title + 0.35)} src={S("punch")} vol={0.4} />
      <Sfx at={at(AT.title + 0.8)} src={S("paper")} vol={0.4} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={at(AT.title + 1.3 + i * 0.1)} src={S(["blip", "plop", "tick", "marimba", "blip"][i])} vol={0.2} />)}
      <Sfx at={at(15.5)} src={S("slidedown")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 5. Ta Lo: the hidden village; guardian Ying Li; a fight... then love ── */
const ribbon = (t: number, x: number, y: number, k: number) => (
  <g opacity={k}>
    {[0, 1, 2].map((i) => <path key={i} d={`M${x},${y} q${80 + i * 30},${-60 + Math.sin(t * 6 + i) * 50} ${200 + i * 40},${-20 + i * 30}`} stroke={["#F2EDE2", TALO_RED, "#F2C8C8"][i]} strokeWidth={10 - i * 2} fill="none" strokeLinecap="round" />)}
  </g>
);
export const TaLoSC: React.FC = () => {
  const { t, at } = useOTsc("talo");
  const GATE = W.talo + 1.2, YL = W.yingli + 0.1, F1 = W.fight + 0.1, F2 = F1 + 0.7, LOVE = 23.0;
  const wx = 120 + 260 * smooth(c01((t - W.talo) / 2.0));
  const fighting = t > F1 && t < LOVE;
  const love = t > LOVE;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450} x={shk(t, F1, 8) + shk(t, F2, 8)}>
        <BambooForest t={t} cam={t * 14} gate={smooth(c01((t - GATE) / 1.0))} />
        <Actor who={WENWU_ARMOR} x={love ? 430 : wx} y={FRONT - 70} s={1.1} pose={t < W.talo + 2 ? walking(t) : love ? "stand" : fighting ? poseAt(t, [[F1, "punch"], [F1 + 0.35, "block"], [F2, "punch"], [F2 + 0.35, "block"]], 0.2) : "hips"} eyes={love ? "happy" : fighting ? "angry" : "normal"} mouth={love ? "smile" : "flat"} gaze={0.5} t={t} seed={1} holdR={ringsOn(1)} holdL={ringsOn(1)} />
        {t > YL && <Actor who={YING_LI} x={love ? 650 : 720} y={FRONT - 70} s={1.1} flip pose={love ? "stand" : fighting ? poseAt(t, [[F1, "block"], [F1 + 0.35, "punch"], [F2, "block"], [F2 + 0.35, "point"]], 0.2) : "block"} eyes={love ? "happy" : "angry"} mouth={love ? "smile" : "flat"} gaze={0.5} t={t} seed={2} opacity={pop(t, YL)} />}
        <Svg>
          <RingBlast x1={wx + 80} y1={1180} x2={660} y2={1170} k={(t - F1) / 0.35} />
          <RingBlast x1={wx + 80} y1={1120} x2={660} y2={1180} k={(t - F2) / 0.35} />
          {fighting && ribbon(t, 640, 1150, 1)}
        </Svg>
      </Cam>
      <PlaceTag t={t} at={W.talo + 0.2} text="TA LO · MAGIC VILLAGE" y={300} />
      {tag(t, YL + 0.3, "GUARDIAN: YING LI", 540, 520, "#fff", INK, 3, 70, LOVE - 0.3)}
      <Burst t={t} at={F1 + 0.2} x={600} y={1170} r={10} color="#5AC8FF" />
      <Burst t={t} at={F2 + 0.2} x={600} y={1170} r={10} color="#F2EDE2" />
      {love && (
        <Svg>
          {Array.from({ length: 8 }, (_, i) => {
            const k = c01((t - LOVE - i * 0.06) / 0.8);
            return k > 0 && k < 1 ? <path key={i} transform={`translate(${540 + Math.cos(i) * 160 * k} ${880 - 300 * k}) scale(${1.2 - k * 0.5})`} d="M0,10 C-30,-20 -10,-40 0,-20 C10,-40 30,-20 0,10 Z" fill="#E5333B" opacity={1 - k} /> : null;
          })}
        </Svg>
      )}
      {tag(t, LOVE + 0.15, "FIGHT → LOVE ❤️", 540, 520, "#F2B8C6", INK, -4, 80)}
      <Sfx at={at(W.talo)} src={S("swishsoft")} vol={0.3} />
      <Sfx at={at(GATE)} src={S("slideup")} vol={0.25} />
      <Sfx at={at(YL)} src={S("whooshtight")} vol={0.3} />
      <Sfx at={at(F1)} src={S("whip")} vol={0.3} />
      <Sfx at={at(F1 + 0.2)} src={S("punch")} vol={0.35} />
      <Sfx at={at(F2 + 0.2)} src={S("clang")} vol={0.3} />
      <Sfx at={at(LOVE)} src={S("birdie")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 6. rings off, Wenwu = family man ── */
export const FamilySC: React.FC = () => {
  const { t, at } = useOTsc("family");
  const BOX = W.family + 0.2, DAD = W.family + 1.4;
  const dad = t > DAD;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <HomeRoom t={t} />
        <Actor who={dad ? WENWU_DAD : WENWU_ARMOR} x={420} y={FRONT - 60} s={1.1} pose={dad ? { la: 40, le: -90, ra: 40, re: -90 } : poseAt(t, [[23.67, "stand"], [BOX, "carry"]])} eyes="happy" mouth="grin" t={t} seed={1} holdR={dad ? babyHeld : t < BOX + 0.3 ? ringsOn(1) : undefined} holdL={t < BOX + 0.3 ? ringsOn(1) : undefined} />
        <Actor who={YING_LI} x={660} y={FRONT - 60} s={1.1} flip pose="stand" eyes="happy" mouth="smile" gaze={0.4} t={t} seed={2} />
        <Svg>
          <g transform="translate(900 1340)">
            <rect x={-80} y={-70} width={160} height={70} fill="#8A5A2A" stroke={INK} strokeWidth={5} />
            <path d={`M-84,-70 L${-84 + 168 * Math.cos(smooth(c01((t - BOX - 0.5) / 0.4)) * 1.3)},${-70 - 168 * Math.sin((1 - smooth(c01((t - BOX - 0.5) / 0.4))) * 1.3)}`} stroke="#6A4220" strokeWidth={14} strokeLinecap="round" />
          </g>
          {Array.from({ length: 4 }, (_, i) => {
            const k = c01((t - BOX - i * 0.07) / 0.45);
            return k > 0 && k < 1 ? <Ring key={i} x={480 + (900 - 480) * k} y={1100 + (1300 - 1100) * k - Math.sin(k * Math.PI) * 160} r={30} t={t} glow={1 - k} /> : null;
          })}
        </Svg>
      </Cam>
      {tag(t, DAD + 0.2, "FAMILY MAN 🏡", 540, 420, "#fff", INK, -4, 84)}
      <Sfx at={at(BOX + 0.4)} src={S("plop")} vol={0.3} />
      <Sfx at={at(BOX + 0.9)} src={S("knock")} vol={0.3} />
      <Sfx at={at(DAD)} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 7. two kids; old enemies come; Ying Li is taken (kept soft: she fades to light) ── */
export const KidsSC: React.FC = () => {
  const { t, at } = useOTsc("kids");
  const EN = W.enemies + 0.1, GONE = 30.7, CRACK = 31.0;
  const dark = c01((t - EN) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <HomeRoom t={t} crack={c01((t - CRACK) / 0.2)} dark={dark} />
        <Actor who={YING_LI} x={540} y={FRONT - 70} s={1.1} pose={t > EN ? "block" : "stand"} eyes={t > EN ? "angry" : "happy"} mouth={t > EN ? "flat" : "smile"} t={t} seed={2} opacity={1 - c01((t - GONE) / 0.5)} tint={t > GONE ? "brightness(2.5)" : undefined} />
        <Actor who={SHANG_KID} x={300} y={FRONT - 40} s={1.05} pose={t > EN ? "surrender" : "wave"} eyes={t > GONE ? "sad" : t > EN ? "shocked" : "happy"} mouth={t > GONE ? "wavy" : t > EN ? "o" : "grin"} t={t} seed={3} />
        <Actor who={XIALING_KID} x={780} y={FRONT - 40} s={1.05} flip pose={t > EN ? "surrender" : "cheer"} eyes={t > GONE ? "sad" : t > EN ? "shocked" : "happy"} mouth={t > GONE ? "wavy" : t > EN ? "o" : "grin"} t={t} seed={4} />
        {t > EN && (
          <Svg>
            {[0, 1, 2].map((i) => <ellipse key={i} cx={960 - i * 70} cy={1100} rx={60} ry={230} fill="#0E0A16" opacity={0.6 * dark * (1 - c01((t - GONE) / 0.6))} />)}
          </Svg>
        )}
      </Cam>
      {tag(t, W.kids + 0.2, "SHANG-CHI + XIALING", 540, 420, "#fff", INK, 3, 72, EN - 0.2)}
      <FlashW t={t} at={GONE} len={0.5} k={0.8} />
      <Sfx at={at(W.kids)} src={S("marimba")} vol={0.3} />
      <Sfx at={at(EN)} src={S("sting")} vol={0.3} />
      <Sfx at={at(CRACK)} src={S("thud")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 8. the rings go back on: family man -> villain ── */
export const VillainSC: React.FC = () => {
  const { t, at } = useOTsc("villain");
  const ON = W.villain + 0.6, EVIL = 33.9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3 + 0.15 * smooth(c01((t - 32) / 3.5))} oy={1400} x={shk(t, ON, 10)}>
        <Courtyard t={t} night={1} />
        <Glow x={540} y={1050} r={420} color={t > EVIL ? "255,60,60" : "90,200,255"} k={t > ON ? 0.55 : 0} />
        <Actor who={WENWU} x={540} y={FRONT - 70} s={1.2} pose={t > EVIL ? "roar" : t > ON ? "punch" : "stand"} eyes={t > EVIL ? "glow" : t > ON ? "angry" : "sad"} mouth={t > EVIL ? "teeth" : "flat"} t={t} seed={1} holdR={t > ON ? ringsOn(1) : undefined} holdL={t > ON ? ringsOn(1) : undefined} tint={t > EVIL ? "drop-shadow(0 0 22px rgba(255,60,60,0.8))" : undefined} />
      </Cam>
      <RingsFly t={t} from={W.villain} land={ON} x={540} y={1060} />
      {tag(t, EVIL, "VILLAIN MODE: ON 😈", 540, 420, "#E5333B", "#fff", -4, 84)}
      <Sfx at={at(W.villain)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(ON)} src={S("zap")} vol={0.35} />
      <Sfx at={at(EVIL)} src={S("cinehit")} vol={0.3} />
    </AbsoluteFill>
  );
};
