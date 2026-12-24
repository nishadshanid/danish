import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { LOKI } from "../cast";
import { hammer } from "../cast";
import { BOASTFULLOKI, CLASSICLOKI, dagger, Gator, HWR, KIDLOKI, LOKI_TVA, MOBIUS, StatueHead, SYLVIE, TimeDoor, TimeKeeper } from "../castLoki";
import { Bubble, Burst, Glow, PlaceTag } from "../fx";
import { Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth, snap } from "../rig";
import { Cam } from "../sets";
import { Alioth, Citadel, Study, Timeline, TVAOffice, TVA_AMBER, VoidSet } from "../setsLoki";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { useOT, Words } from "./loki1";

const tag = (t: number, at: number, text: string, x: number, y: number, bg = "#fff", fg = INK, rot = -4, size = 70) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${snap(c01((t - at) / 0.25))}) rotate(${rot}deg)`, background: bg, color: fg, border: `6px solid ${INK}`, borderRadius: 12, padding: "4px 26px 0", fontFamily: "Bebas Neue", fontSize: size, boxShadow: `6px 6px 0 ${INK}`, zIndex: 50, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
const pop = (t: number, at: number) => snap(c01((t - at) / 0.3));

/* ── 11. Pruned isn't dead: the Void. Loki's fan club: Kid, Classic, Boastful … and Alligator Loki ── */
export const VoidLK: React.FC = () => {
  const { t, at } = useOT("void");
  const WAKE = 89.75, VOID = 91.24, FAN = 93.37, KID = 95.05, CLA = 95.85, BOA = 96.8, GAT = 97.94;
  const lineup = t > FAN;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={lineup ? 1.15 : 1.35} oy={1450}>
        <VoidSet t={t} />
        <Actor who={LOKI_TVA} x={lineup ? 170 : 540} y={FRONT + (lineup ? 40 : 60)} s={lineup ? 0.95 : 1.15} pose={poseAt(t, [[0, "kneel"], [WAKE + 0.8, "stand"], [VOID, "shrug"], [GAT + 0.5, "facepalm"]])} eyes={pick<Eyes>(t, [[0, "closed"], [WAKE + 0.4, "dizzy"], [VOID, "shocked"], [FAN, "normal"], [GAT + 0.5, "closed"]])} mouth={pick<Mouth>(t, [[0, "flat"], [VOID, "o"], [FAN, "smile"], [GAT + 0.5, "wavy"]])} gaze={lineup ? 0.6 : 0} t={t} seed={1} />
        {t > KID && <Actor who={KIDLOKI} x={380} y={FRONT + 50} s={pop(t, KID)} pose="wave" eyes="happy" mouth="grin" gaze={0.2} t={t} seed={2} />}
        {t > CLA && <Actor who={CLASSICLOKI} x={560} y={FRONT + 30} s={1.0 * pop(t, CLA)} pose="hips" eyes="smug" mouth="smirk" gaze={-0.1} t={t} seed={3} />}
        {t > BOA && <Actor who={BOASTFULLOKI} x={790} y={FRONT + 40} s={1.0 * pop(t, BOA)} pose="raiseR" eyes="happy" mouth="grin" gaze={-0.3} t={t} seed={4} holdR={hammer} />}
        {t > GAT && (
          <Svg>
            <Gator x={540} y={FRONT + 250} s={1.15 * pop(t, GAT)} t={t} chomp={t > GAT + 0.4 && t < GAT + 0.7 ? 1 : 0} />
          </Svg>
        )}
      </Cam>
      {t < VOID && tag(t, WAKE + 0.2, "NOT DEAD 👀", 540, 400, "#fff", INK, -3, 82)}
      <PlaceTag t={t} at={VOID} until={FAN - 0.05} text="THE VOID" x={540} y={400} color="#B89AE8" />
      {lineup && tag(t, FAN, "LOKI FAN CLUB", 540, 360, "#3FA052", "#fff", -3, 90)}
      <Words t={t} at={KID} until={CLA - 0.05} x={380} y={980} text="KID" size={70} color={TVA_AMBER} rot={0} />
      <Words t={t} at={CLA} until={BOA - 0.05} x={560} y={900} text="CLASSIC" size={70} color={TVA_AMBER} rot={0} />
      <Words t={t} at={BOA} until={GAT - 0.05} x={790} y={900} text="BOASTFUL" size={70} color={TVA_AMBER} rot={0} />
      {t > GAT + 0.4 && tag(t, GAT + 0.4, "SERIOUSLY?! 🐊", 540, 520, "#F2C040", INK, 4, 76)}
      <Sfx at={at(WAKE)} src={S("boing")} vol={0.25} />
      <Sfx at={at(VOID)} src={S("rumble")} vol={0.3} />
      <Sfx at={at(FAN)} src={S("popin")} vol={0.3} />
      <Sfx at={at(KID)} src={S("pop")} vol={0.3} />
      <Sfx at={at(CLA)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(BOA)} src={S("pop")} vol={0.3} />
      <Sfx at={at(GAT)} src={S("squeak")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 12. Alioth eats everything; Classic Loki's huge illusion — "Glorious purpose!"; Sylvie enchants Alioth ── */
export const AliothLK: React.FC = () => {
  const { t, at } = useOT("alioth");
  const RISE = 99.5, EAT = 101.44, ILL = 103.75, GP = 105.99, SYL = 107.69;
  const ill = outC(c01((t - ILL - 0.6) / 1.2));
  const illGone = c01((t - SYL + 0.4) / 0.5);
  const calm = c01((t - SYL - 0.4) / 0.5);
  const carY = 1100 - Math.max(0, (t - EAT) * 500);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 - 0.05 * smooth(c01((t - ILL) / 2))} oy={1450} x={shk(t, GP, 14)}>
        <VoidSet t={t} />
        <Alioth t={t} y={640} k={outC(c01((t - RISE) / 1.4))} calm={calm} />
        {t > EAT && t < EAT + 1.2 && (
          <Svg>
            <g transform={`translate(${540 + Math.sin(t * 6) * 20} ${carY}) scale(${1 - c01((t - EAT) / 1.2) * 0.8}) rotate(${(t - EAT) * 200})`}>
              <rect x={-70} y={-26} width={140} height={44} rx={12} fill="#3A8AE0" stroke={INK} strokeWidth={5} />
              {[-44, 44].map((wx) => <circle key={wx} cx={wx} cy={20} r={15} fill="#2A2A30" stroke={INK} strokeWidth={4} />)}
            </g>
          </Svg>
        )}
        {/* the illusion: a giant gold Asgard */}
        {ill > 0 && illGone < 1 && (
          <Svg style={{ opacity: 1 - illGone }}>
            <g transform={`translate(540 ${1280}) scale(${0.3 + 0.9 * ill})`} opacity={0.85}>
              {[-260, -150, -40, 70, 180].map((x, i) => <rect key={x} x={x} y={-260 - (i % 2 ? 180 : 320)} width={90} height={260 + (i % 2 ? 180 : 320)} fill="#F2C040" stroke="#FFF2C0" strokeWidth={6} />)}
              {[-215, -105, 5, 115, 225].map((x, i) => <path key={x} d={`M${x - 45},${-260 - (i % 2 ? 180 : 320)} L${x},${-360 - (i % 2 ? 180 : 320)} L${x + 45},${-260 - (i % 2 ? 180 : 320)} Z`} fill="#FFD86A" stroke="#FFF2C0" strokeWidth={6} />)}
            </g>
          </Svg>
        )}
        <Actor who={CLASSICLOKI} x={300} y={FRONT + 40} s={1.05} pose={t > ILL ? "cheer" : "stand"} eyes={t > ILL ? "glow" : "smug"} mouth={t > GP ? "open" : "smirk"} gaze={0.3} t={t} seed={1} opacity={1 - illGone} tint={t > ILL ? "drop-shadow(0 0 30px rgba(242,192,64,0.9))" : undefined} />
        <Actor who={SYLVIE} x={760} y={FRONT + 40} s={1.05} pose={t > SYL ? "raiseR" : "block"} eyes={t > SYL ? "glow" : "angry"} mouth="flat" gaze={-0.2} t={t} seed={2} />
        <Actor who={LOKI} x={560} y={FRONT + 120} s={0.95} pose={t > GP ? "shrug" : "point"} eyes={t > GP ? "happy" : "shocked"} mouth={t > GP ? "grin" : "o"} gaze={-0.3} t={t} seed={3} />
        {t > SYL && <Glow x={810} y={FRONT - 330} r={110 + 20 * Math.sin(t * 10)} color="120,255,160" />}
      </Cam>
      <PlaceTag t={t} at={RISE} until={EAT - 0.05} text="ALIOTH" x={540} y={330} color="#E36AA0" />
      {t > EAT && t < ILL && tag(t, EAT + 0.4, "EATS EVERYTHING 😋", 540, 330, "#fff", INK, 3, 76)}
      {t > GP - 0.05 && t < SYL && (
        <div style={{ position: "absolute", left: 540, top: 380, transform: `translate(-50%,-50%) scale(${snap(c01((t - GP) / 0.3))}) rotate(-4deg)`, whiteSpace: "nowrap", zIndex: 50, fontFamily: "Bebas Neue", fontSize: 120, lineHeight: 0.9, color: "#F2C040", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke", textShadow: `8px 8px 0 ${INK}`, textAlign: "center" }}>
          GLORIOUS<br />PURPOSE!
        </div>
      )}
      <Burst t={t} at={GP} x={540} y={380} r={260} color="#F2C040" />
      {t > SYL + 0.3 && tag(t, SYL + 0.3, "GOOD BOY 🐶", 540, 330, "#7FE38A", INK, -3, 80)}
      <Sfx at={at(RISE)} src={S("roar")} vol={0.3} />
      <Sfx at={at(EAT + 0.3)} src={S("snatch")} vol={0.3} />
      <Sfx at={at(EAT + 0.9)} src={S("burp")} vol={0.3} />
      <Sfx at={at(ILL + 0.5)} src={S("magic")} vol={0.35} />
      <Sfx at={at(GP)} src={S("cinehit")} vol={0.35} />
      <Sfx at={at(SYL + 0.3)} src={S("magic")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 13. Behind Alioth: a castle at the end of time; He Who Remains, the TVA's boss; the Time-Keepers were robots ── */
export const CitadelLK: React.FC = () => {
  const { t, at } = useOT("citadel");
  const IN = 112.4, BOSS = 114.61, TK = 115.8, BOT = 117.04;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {t < IN ? (
        <Cam z={0.9 + 0.35 * smooth(c01((t - 109.42) / 3))} oy={900}>
          <Citadel t={t} k={c01((t - 109.6) / 1.5)} />
          <Alioth t={t} y={1600} k={1} calm={1} />
        </Cam>
      ) : t < TK ? (
        <Cam z={1.35} oy={1450}>
          <Study t={t} />
          <Actor who={HWR} x={540} y={FRONT + 30} s={1.2} pose={poseAt(t, [[IN, "wave"], [IN + 0.8, "hips"], [BOSS, "shrug"]])} eyes={pick<Eyes>(t, [[IN, "happy"], [BOSS, "smug"]])} mouth={pick<Mouth>(t, [[IN, "grin"], [BOSS, "smirk"]])} gaze={0} t={t} seed={1} />
        </Cam>
      ) : (
        <Cam z={1.2} oy={1450} x={shk(t, BOT, 10)}>
          <TVAOffice t={t} dim={0.3} />
          <Svg>
            {[260, 540, 820].map((x, i) => (
              <TimeKeeper key={x} x={x} y={FRONT - 40} s={1.1} t={t} robot={t > BOT + i * 0.12 ? 1 : 0} seed={i} />
            ))}
          </Svg>
        </Cam>
      )}
      <Words t={t} at={109.7} until={IN - 0.05} x={540} y={330} text="THE END OF TIME" size={90} color="#B89AE8" />
      {t > IN && t < TK && tag(t, IN + 0.1, "HE WHO REMAINS", 540, 330, "#5A3A7A", "#fff", -3, 88)}
      {t > BOSS && t < TK && tag(t, BOSS, "TVA BOSS 👔", 540, 470, "#F2C040", INK, 4, 70)}
      {t > TK && t < BOT && tag(t, TK, "TIME-KEEPERS?", 540, 330, "#fff", INK, -3, 82)}
      {t > BOT && tag(t, BOT + 0.1, "ROBOTS 🤖", 540, 330, "#A8B0BC", INK, 3, 96)}
      <Sfx at={at(109.6)} src={S("riser")} vol={0.3} />
      <Sfx at={at(IN)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(BOSS)} src={S("ding")} vol={0.25} />
      <Sfx at={at(BOT)} src={S("knock")} vol={0.35} />
      <Sfx at={at(BOT + 0.12)} src={S("knock")} vol={0.3} />
      <Sfx at={at(BOT + 0.24)} src={S("knock")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 14. "Kill me and my variants come — worse." Loki: venda. Sylvie: venam. She stabs him; the multiverse opens ── */
export const HwrLK: React.FC = () => {
  const { t, at } = useOT("hwr");
  const SAY = 118.45, WORSE = 121.27, VENDA = 122.5, VENAM = 124.0, STAB = 125.75, MULTI = 127.12;
  const multi = t > MULTI;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!multi ? (
        <Cam z={t > VENDA && t < STAB ? 1.4 : 1.25} ox={t > VENDA && t < VENAM ? 360 : t > VENAM && t < STAB ? 720 : 540} oy={1450} x={shk(t, STAB, 16)}>
          <Study t={t} />
          {t < STAB + 0.6 && <Actor who={HWR} x={540} y={FRONT - 40} s={1.05} pose={poseAt(t, [[0, "hips"], [SAY, "shrug"], [WORSE, "point"], [STAB, "flail"]])} eyes={pick<Eyes>(t, [[0, "smug"], [WORSE, "angry"], [STAB, "shocked"]])} mouth={pick<Mouth>(t, [[0, "smirk"], [SAY, "open"], [STAB, "smile"]])} gaze={0} t={t} seed={1} opacity={1 - c01((t - STAB - 0.2) / 0.4)} />}
          <Actor who={LOKI} x={210} y={FRONT + 70} s={1.05} pose={t > VENDA ? { la: 60, le: -20, ra: 60, re: -20, ll: 6, lk: 0, rl: 6, rk: 0, lean: -3, dy: 0, ht: Math.sin(t * 14) * 8 * (t < VENDA + 0.8 ? 1 : 0) } : "stand"} eyes={t > STAB ? "shocked" : t > VENDA ? "sad" : "normal"} mouth={t > VENDA ? "frown" : "flat"} gaze={0.5} t={t} seed={2} />
          <Actor who={SYLVIE} x={t > STAB - 0.2 ? 470 : 860} y={FRONT + 70} s={1.05} pose={t > STAB - 0.2 ? "punchL" : t > VENAM ? "hips" : "cross"} eyes={t > VENAM ? "angry" : "normal"} mouth={t > VENAM ? "teeth" : "flat"} gaze={-0.5} t={t} seed={3} holdL={dagger} />
          <Bubble t={t} at={SAY + 0.2} until={WORSE - 0.05} x={540} y={FRONT - 760} tx={540} ty={FRONT - 420} r={110}>
            <text x={0} y={-20} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>KILL ME →</text>
            <text x={0} y={26} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>MY VARIANTS</text>
          </Bubble>
          <Bubble t={t} at={WORSE} until={VENDA - 0.05} x={540} y={FRONT - 760} tx={540} ty={FRONT - 420} r={100}>
            <text x={0} y={16} textAnchor="middle" fontFamily="Bebas Neue" fontSize={56} fill="#C8303A">WORSE ⚠️</text>
          </Bubble>
          {t > STAB && t < STAB + 0.3 && <Glow x={540} y={FRONT - 250} r={220} color="255,255,255" />}
        </Cam>
      ) : (
        <AbsoluteFill style={{ background: "#0C0A18" }}>
          <Svg>
            <Timeline x0={-60} x1={1140} y={900} t={t} many={outC(c01((t - MULTI) / 0.8)) * 1.6} />
          </Svg>
        </AbsoluteFill>
      )}
      {t > VENDA && t < VENAM && tag(t, VENDA + 0.3, "LOKI: VENDA ✋", 300, 420, "#3FA052", "#fff", -4, 78)}
      {t > VENAM && t < STAB && tag(t, VENAM + 0.3, "SYLVIE: VENAM 🗡️", 760, 420, "#E5333B", "#fff", 4, 78)}
      {multi && tag(t, MULTI, "MULTIVERSE: OPEN", 540, 420, "#B89AE8", INK, -3, 90)}
      <FlashW t={t} at={STAB} len={0.4} k={0.8} />
      <Sfx at={at(SAY)} src={S("bloop")} vol={0.25} />
      <Sfx at={at(WORSE)} src={S("sting")} vol={0.3} />
      <Sfx at={at(VENDA + 0.3)} src={S("pop")} vol={0.3} />
      <Sfx at={at(VENAM + 0.3)} src={S("pop")} vol={0.3} />
      <Sfx at={at(STAB - 0.15)} src={S("whip")} vol={0.4} />
      <Sfx at={at(MULTI)} src={S("riser")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 15. Back at the TVA: Mobius doesn't know him; the statue — He Who Remains — Kang is coming ── */
export const EndingLK: React.FC = () => {
  const { t, at } = useOT("ending");
  const BACK = 128.6, MOB = 130.39, STAT = 132.05, KANG = 135.1;
  const up = smooth(c01((t - STAT) / 1.4));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {t > STAT && (
        <AbsoluteFill style={{ background: "#2A1E16" }}>
          <Cam z={1.25 - 0.15 * up} oy={1200}>
            <TVAOffice t={t} dim={0.55} />
            <Svg>
              <Glow x={540} y={700} r={520} color="184,154,232" k={0.5 + 0.2 * Math.sin(t * 3)} />
              <StatueHead x={540} y={480 + 140 * (1 - up)} s={1.6} />
            </Svg>
            <Actor who={LOKI} x={300} y={1900} s={1.3} pose="surrender" eyes="shocked" mouth="o" gaze={0.3} t={t} seed={1} />
            <Actor who={MOBIUS} x={800} y={1910} s={1.25} pose="stand" eyes="side" mouth="flat" gaze={-0.3} t={t} seed={2} />
          </Cam>
        </AbsoluteFill>
      )}
      {t <= STAT && (
      <Cam z={1.3} oy={1450}>
        <TVAOffice t={t} />
        <Svg>
          <TimeDoor x={160} base={FRONT + 10} k={1 - c01((t - BACK - 1.0) / 0.3)} t={t} />
        </Svg>
        <Actor who={LOKI} x={160 + 260 * outC(c01((t - BACK) / 0.7))} y={FRONT + 40} s={1.1} pose={poseAt(t, [[0, "flail"], [BACK + 0.7, "point"], [MOB + 0.6, "shrug"], [STAT, "surrender"]])} eyes={pick<Eyes>(t, [[0, "shocked"], [BACK + 0.7, "happy"], [MOB + 0.6, "shocked"]])} mouth={pick<Mouth>(t, [[0, "o"], [BACK + 0.7, "grin"], [MOB + 0.6, "o"]])} gaze={0.5} t={t} seed={1} />
        <Actor who={MOBIUS} x={790} y={FRONT + 30} s={1.1} pose={t > MOB ? "shrug" : "cross"} eyes={t > MOB ? "side" : "normal"} mouth="flat" gaze={-0.4} t={t} seed={2} />
        <Bubble t={t} at={MOB} until={STAT} x={800} y={FRONT - 620} tx={790} ty={FRONT - 380} r={84}>
          <text x={0} y={-4} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>WHO ARE</text>
          <text x={0} y={34} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>YOU? 🤨</text>
        </Bubble>
      </Cam>
      )}
      {t > MOB + 0.2 && t < STAT && tag(t, MOB + 0.2, "FRIENDSHIP: RESET", 540, 330, "#fff", INK, -3, 76)}
      {t > 133.32 && t < KANG && tag(t, 133.32, "HE WHO REMAINS?!", 540, 1390, "#5A3A7A", "#fff", -3, 80)}
      {t > KANG && (
        <div style={{ position: "absolute", left: 540, top: 1370, transform: `translate(-50%,-50%) scale(${snap(c01((t - KANG) / 0.3))}) rotate(-5deg)`, whiteSpace: "nowrap", zIndex: 50, fontFamily: "Bebas Neue", fontSize: 200, lineHeight: 0.9, color: "#B89AE8", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}` }}>
          KANG.
        </div>
      )}
      <Sfx at={at(BACK)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(MOB)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(STAT)} src={S("riser")} vol={0.3} />
      <Sfx at={at(KANG - 0.2)} src={S("slidedown")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 16. End card: Season 2 soon, comment, follow / subscribe on the spoken word ── */
export const EndCardLK: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t: T } = useOT("end");
  const t = T - 136.05;
  return (
    <AbsoluteFill style={{ background: "#2E2014", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,820 L1600,780 L1600,860 Z" fill="#4A3420" transform={`rotate(${i * 20 + t * 10} 540 820)`} />
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${snap(c01(t / 0.4))})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${snap(c01((t - 0.25) / 0.35))}) rotate(-3deg)` }}>
        <div style={{ fontFamily: "Bebas Neue", fontSize: 150, lineHeight: 0.95, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}` }}>
          SEASON 2
          <br />
          <span style={{ color: "#3FA052" }}>COMING SOON</span>
        </div>
      </div>
      <Bubble t={t} at={0.9} x={300} y={1010} tx={260} ty={1110} r={84}>
        <HeadIcon who={LOKI} s={0.55} t={t} eyes="smug" mouth="smirk" />
      </Bubble>
      <Bubble t={t} at={1.1} x={540} y={980} tx={540} ty={1110} r={84}>
        <HeadIcon who={SYLVIE} s={0.6} t={t} eyes="happy" mouth="smile" />
      </Bubble>
      <Bubble t={t} at={1.3} x={780} y={1010} tx={820} ty={1110} r={84}>
        <HeadIcon who={MOBIUS} s={0.6} t={t} eyes="happy" mouth="grin" />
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
