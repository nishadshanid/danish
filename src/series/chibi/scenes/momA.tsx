import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { hairCap } from "../castLoki";
import { AMERICA, CHRISTINE, DEFENDER, Demon, Gargantos, SCARLET, STAR, StarPortal, starHand, STRANGE, STRANGE_EYE, STRANGE_TUX, Vishanti, WONG } from "../castMoM";
import { Rune, runeHand } from "../castNWH";
import { Bubble, Burst, SpeedLines } from "../fx";
import { Svg } from "../props";
import { INK, type Look } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { DreamSpace, Street, Wedding } from "../setsMoM";
import { AT, W } from "../momTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk, useT as useTm } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";

/** output-time clock for a Multiverse of Madness shot */
export const useOTm = (id: keyof typeof AT) => {
  const t = useTm() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};
/** fast running pose */
export const running = (t: number) => walking(t, 3.2);
const PALETTES = [
  ["#2A0E4A", "#7A3AAA"], ["#0E3A4A", "#3AAAC8"], ["#4A2A0E", "#E8A040"], ["#0E4A2A", "#5AC87A"], ["#4A0E1E", "#E85A6A"],
];

/* ── 1. a girl running through the multiverse; her power: opening portals ── */
export const OpenM: React.FC = () => {
  const { t, at } = useOTm("open");
  const STOP = W.power - 0.1, OPEN = W.portals + 0.3;
  const hop = Math.floor(t / 0.7);
  const pal = PALETTES[t < STOP ? hop % PALETTES.length : 4];
  const run = t < STOP;
  const ph = (t % 0.7) / 0.7;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(circle at 50% 45%, ${pal[1]}, ${pal[0]} 70%)` }}>
      <Svg>
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 211) % 1080} cy={(i * 137) % 1300 + 200} r={3 + (i % 3) * 2} fill="#fff" opacity={0.5} />)}
        {run && <StarPortal x={540} y={900} r={300} t={t} open={Math.sin(ph * Math.PI) ** 0.5} />}
        {t > OPEN && <StarPortal x={760} y={980} r={230} t={t} open={snap(c01((t - OPEN) / 0.35))} />}
        <rect x={0} y={1360} width={1080} height={560} fill="rgba(10,6,24,0.55)" />
      </Svg>
      <SpeedLines t={t} x={540} y={1100} dx={-1} dy={0} n={14} len={260} spread={700} color="rgba(255,255,255,0.5)" on={run ? 1 : 0} />
      <Cam z={1.2} oy={1450} x={shk(t, OPEN, 10)}>
        <Actor who={AMERICA} x={run ? 540 : 380} y={FRONT - 60} s={1.25} pose={run ? running(t) : t > OPEN - 0.3 ? "punch" : "shrug"} eyes={run ? "angry" : t > OPEN ? "smug" : "side"} mouth={run ? "teeth" : t > OPEN ? "smirk" : "o"} t={t} seed={1} holdR={t > OPEN - 0.3 ? starHand : undefined} rot={run ? 6 : 0} />
      </Cam>
      {tag(t, W.girl + 0.3, "RUNNING… THROUGH UNIVERSES 🏃‍♀️", 540, 330, "#fff", INK, -3, 64, STOP)}
      <Bubble t={t} at={W.power} until={OPEN - 0.2} x={640} y={640} tx={420} ty={900} icon="?" />
      {tag(t, OPEN + 0.1, "POWER: OPENS PORTALS ⭐", 540, 380, "#7AD8FF", INK, 3, 78)}
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={at(0.35 + i * 0.7)} src={S(i % 2 ? "whooshtight" : "swish")} vol={0.25} />)}
      <Sfx at={at(W.power)} src={S("boing")} vol={0.25} />
      <Sfx at={at(OPEN)} src={S("magic")} vol={0.4} />
      <Sfx at={at(OPEN + 0.1)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 2. Title: Doctor Strange in the Multiverse of Madness, 90 seconds (*almost) ── */
export const TitleM: React.FC = () => {
  const { t: T, at } = useOTm("title");
  const t = T - AT.title;
  const ALMOST = W.ninety + 0.45 - AT.title;
  const slam = c01((t - 0.2) / 0.22);
  return (
    <AbsoluteFill style={{ background: "#1A0E2E", overflow: "hidden", transform: `translate(${shk(t, 0.42, 16)}px, ${shk(t, 0.42, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(540 860) rotate(${t * (i % 2 ? -20 : 25) + i * 30})`}>
            <circle r={180 + i * 110} fill="none" stroke={i % 2 ? "#4A2A7A" : "#7A3A2A"} strokeWidth={6} strokeDasharray={`${30 + i * 10} 18`} />
          </g>
        ))}
        <circle cx={540} cy={860} r={70 + 8 * Math.sin(t * 4)} fill="rgba(255,165,58,0.25)" />
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 420, width: "100%", textAlign: "center", transform: `scale(${2.2 - 1.2 * smooth(slam)}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ ...big(140, "#FFA53A", 11) }}>DOCTOR STRANGE</div>
          <div style={{ ...big(78, "#fff", 8), marginTop: 14 }}>IN THE MULTIVERSE OF</div>
          <div style={{ ...big(130, "#C86AF2", 10), marginTop: 6 }}>MADNESS</div>
        </div>
      )}
      {t > 1.0 && (
        <div style={{ position: "absolute", left: 540, top: 900, transform: `translate(-50%,0) scale(${snap(c01((t - 1.0) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 76, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          FULL MOVIE · IN 90 SECONDS*
        </div>
      )}
      {t > ALMOST && (
        <div style={{ position: "absolute", left: 770, top: 1000, transform: `translate(-50%,0) scale(${snap(c01((t - ALMOST) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 60, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      <Svg>
        {[STRANGE, AMERICA, SCARLET, WONG, STRANGE_EYE].map((h, i) => {
          const kk = snap(c01((t - 1.5 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${170 + i * 185} 1360) scale(${kk})`}>
              <HeadIcon who={h} s={0.95} t={T} eyes={i === 2 ? "angry" : "happy"} mouth={i === 2 ? "smirk" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <Sfx at={at(AT.title + 0.1)} src={S("whip")} vol={0.4} />
      <Sfx at={at(AT.title + 0.4)} src={S("punch")} vol={0.4} />
      <Sfx at={at(AT.title + 1.0)} src={S("paper")} vol={0.4} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={at(AT.title + 1.5 + i * 0.1)} src={S(["blip", "plop", "tick", "marimba", "blip"][i])} vol={0.2} />)}
      <Sfx at={at(AT.title + ALMOST)} src={S("slidedown")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 3. dream: America + Defender Strange hunt the Book of Vishanti ── */
export const DreamM: React.FC = () => {
  const { t, at } = useOTm("dream");
  const BOOK = W.book + 0.3;
  const stop = t > BOOK;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <DreamSpace t={t} cam={stop ? BOOK * 300 : t * 300} />
        <Actor who={DEFENDER} x={380} y={FRONT - 60} s={1.1} pose={stop ? "point" : running(t)} eyes={stop ? "shocked" : "angry"} mouth={stop ? "o" : "flat"} t={t} seed={1} holdL={stop ? undefined : runeHand} />
        <Actor who={AMERICA} x={640} y={FRONT - 60} s={1.05} pose={stop ? "surrender" : running(t + 0.3)} eyes={stop ? "shocked" : "angry"} mouth={stop ? "o" : "teeth"} t={t} seed={2} />
      </Cam>
      <Svg>{t > BOOK && <Vishanti x={540} y={720} s={1.1 * pop(t, BOOK)} t={t} />}</Svg>
      {tag(t, W.dream + 0.2, "DREAM SEQUENCE 💭", 540, 300, "#C86AF2", "#fff", -3, 66, W.defender - 0.1)}
      {tag(t, W.defender, "AMERICA CHAVEZ", 700, 1000, "#7AD8FF", INK, 4, 56, BOOK)}
      {tag(t, W.defender + 0.7, "DEFENDER STRANGE", 360, 1080, "#FFA53A", INK, -4, 56, BOOK)}
      {tag(t, W.vishanti, "BOOK OF VISHANTI 📖", 540, 470, "#FFE29A", INK, -2, 72)}
      <Sfx at={at(W.dream)} src={S("magic")} vol={0.25} />
      <Sfx at={at(W.defender)} src={S("blip")} vol={0.25} />
      <Sfx at={at(BOOK)} src={S("sparkle")} vol={0.4} />
      <Sfx at={at(W.vishanti)} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 4. a monster attacks; Defender Strange dies; America portals into our universe ── */
export const MonsterM: React.FC = () => {
  const { t, at } = useOTm("monster");
  const IN = W.monster + 0.1, DIE = W.dies + 0.2, POR = W.portalUs + 0.2;
  const drop = smooth(c01((t - IN) / 0.6));
  const dead = t > DIE;
  const fall = c01((t - POR - 0.6) / 0.9);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={shk(t, IN + 0.5, 12) + shk(t, DIE, 16)}>
        <DreamSpace t={t} cam={600} />
        <Svg>
          <Demon x={540} y={-200 + 620 * drop} s={1.3} t={t} />
          {t > POR && <StarPortal x={720} y={1260} r={170} t={t} open={snap(c01((t - POR) / 0.3)) * (1 - c01((t - POR - 1.6) / 0.3))} />}
        </Svg>
        <Actor who={DEFENDER} x={330} y={FRONT - 60} s={1.1} pose={dead ? "limp" : t > IN + 0.5 ? "block" : "stand"} eyes={dead ? "dizzy" : "shocked"} mouth={dead ? "wavy" : "o"} t={t} seed={1} rot={dead ? -80 * smooth(c01((t - DIE) / 0.4)) : 0} opacity={dead ? 1 - 0.6 * c01((t - DIE - 1) / 0.6) : 1} holdR={!dead && t > IN + 0.5 ? runeHand : undefined} />
        {fall < 1 && <Actor who={AMERICA} x={dead ? 600 + 120 * fall : 640} y={FRONT - 60 - 60 * fall} s={1.05 * (1 - 0.8 * fall)} pose={t > POR ? "punch" : "surrender"} eyes="shocked" mouth="o" t={t} seed={2} rot={fall * 180} holdR={t > POR ? starHand : undefined} />}
      </Cam>
      <Burst t={t} at={DIE} x={340} y={1200} r={110} color="#C86AF2" word="BONK!" />
      {tag(t, IN + 0.3, "MONSTER! 👾", 540, 300, "#C86AF2", "#fff", 3, 70, DIE)}
      {tag(t, DIE + 0.4, "DEFENDER STRANGE: ✗", 380, 900, "#fff", INK, -5, 60, POR)}
      {tag(t, POR + 0.4, "→ OUR UNIVERSE 🌍", 540, 330, "#7AD8FF", INK, -3, 70)}
      <Sfx at={at(IN)} src={S("roar")} vol={0.35} />
      <Sfx at={at(IN + 0.5)} src={S("zap")} vol={0.25} />
      <Sfx at={at(DIE)} src={S("thud")} vol={0.4} />
      <Sfx at={at(POR)} src={S("magic")} vol={0.35} />
      <Sfx at={at(POR + 0.6)} src={S("slidedown")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 5. our Strange at a wedding: his ex's. Paavam Strange ── */
const GROOM: Look = { ...STRANGE_TUX, headTop: undefined, headClip: (c) => hairCap(c, "#C8A050", -14) };
export const WeddingM: React.FC = () => {
  const { t, at } = useOTm("wedding");
  const EX = W.ex + 0.2, PAA = W.paavam + 0.1;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.18 + 0.1 * smooth(c01((t - PAA) / 0.6))} oy={1450} ox={260}>
        <Wedding t={t} />
        <Actor who={CHRISTINE} x={590} y={FRONT - 60} s={1.05} pose={t > EX ? "hug" : "wave"} eyes="happy" mouth="grin" t={t} seed={2} />
        <Actor who={GROOM} x={780} y={FRONT - 60} s={1.05} pose="hug" eyes="happy" mouth="smile" t={t} seed={3} flip />
        <Actor who={STRANGE_TUX} x={250} y={FRONT - 60} s={1.1} pose={t > PAA ? "limp" : "stand"} eyes={t > PAA ? "sad" : "happy"} mouth={t > PAA ? "wavy" : "smile"} gaze={1} t={t} seed={1} />
      </Cam>
      {tag(t, W.wedding + 0.2, "A WEDDING 💍", 540, 300, "#fff", INK, -3, 70, EX - 0.1)}
      {tag(t, EX, "…HIS EX'S WEDDING 💔", 540, 300, "#F2A0B0", INK, 3, 72)}
      <Bubble t={t} at={EX + 0.6} x={420} y={760} tx={300} ty={1010} icon="sweat" />
      {stamp(t, PAA, "PAAVAM STRANGE", 540, 560, "#5A7AE8", -8, 86)}
      <Sfx at={at(W.wedding)} src={S("ding")} vol={0.3} />
      <Sfx at={at(EX)} src={S("scratch")} vol={0.35} />
      <Sfx at={at(PAA)} src={S("stick")} vol={0.35} />
      <Sfx at={at(PAA + 0.3)} src={S("wahwah")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 6. a monster attacks America in New York ── */
export const GargantosM: React.FC = () => {
  const { t, at } = useOTm("gargantos");
  const IN = W.gargantos + 0.2;
  const rise = smooth(c01((t - IN) / 0.7));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450} x={shk(t, IN + 0.6, 14)}>
        <Street t={t} />
        <Svg><Gargantos x={600} y={1300 - 560 * rise} s={1.05} t={t} swipe={Math.max(0, Math.sin((t - IN) * 3)) * c01((t - IN - 0.8) / 0.3)} /></Svg>
        <Actor who={AMERICA} x={240} y={FRONT - 60} s={1.1} pose={running(t)} eyes="shocked" mouth="o" t={t} seed={1} flip />
      </Cam>
      {tag(t, W.ny, "NEW YORK 🗽", 300, 320, "#fff", INK, -4, 60)}
      {tag(t, IN + 0.6, "TARGET: AMERICA 🎯", 640, 420, "#E5333B", "#fff", 4, 62)}
      <Sfx at={at(IN)} src={S("rumble")} vol={0.4} />
      <Sfx at={at(IN + 0.6)} src={S("roar")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 7. Strange and Wong save her ── */
export const SaveM: React.FC = () => {
  const { t, at } = useOTm("save");
  const POKE = W.wong + 0.9;
  const hurt = t > POKE ? 1 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450} x={shk(t, POKE, 14)}>
        <Street t={t} />
        <Svg>
          <Gargantos x={600} y={740 + (hurt ? 40 * c01((t - POKE) / 0.3) : 0)} s={1.05} t={t} hurt={hurt} />
          <Rune x={330} y={1150} r={120} t={t} opacity={c01((t - W.save) / 0.3)} />
        </Svg>
        <Actor who={WONG} x={200} y={FRONT - 60} s={1.1} pose="sceptre" eyes="angry" mouth="flat" t={t} seed={1} holdR={runeHand} />
        <Actor who={STRANGE} x={540 + 120 * smooth(c01((t - W.wong) / 0.8))} y={FRONT - 60 - 300 * Math.sin(Math.PI * c01((t - W.wong) / 0.9))} s={1.05} pose={t > W.wong ? "punch" : "sceptre"} eyes="angry" mouth="teeth" t={t} seed={2} holdR={runeHand} />
        <Actor who={AMERICA} x={880} y={FRONT - 60} s={1.0} pose={hurt ? "cheer" : "surrender"} eyes={hurt ? "happy" : "shocked"} mouth={hurt ? "grin" : "o"} t={t} seed={3} flip />
      </Cam>
      <Burst t={t} at={POKE} x={620} y={760} r={130} color="#FFA53A" word="POKE!" />
      {tag(t, W.save + 0.2, "STRANGE + WONG", 540, 300, "#FFA53A", INK, -3, 70)}
      {tag(t, POKE + 0.6, "SAVED ✓", 820, 1000, "#7FE38A", INK, 6, 64)}
      <Sfx at={at(W.save)} src={S("magic")} vol={0.3} />
      <Sfx at={at(W.wong)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(POKE)} src={S("squeak")} vol={0.4} />
      <Sfx at={at(POKE + 0.05)} src={S("punch")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 8. America: she can travel the multiverse, but can't control it ── */
export const PowerM: React.FC = () => {
  const { t, at } = useOTm("power");
  const CTRL = W.control + 0.2;
  const pops = [0, 1, 2, 3, 4].map((i) => CTRL + 0.35 + i * 0.32);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(#2A1A4A, #4A2A7A)" }}>
      <Svg>
        {[[200, 520, 130], [860, 600, 110], [300, 980, 100], [820, 1100, 140], [540, 420, 90]].map(([x, y, r], i) => <StarPortal key={i} x={x} y={y} r={r} t={t} open={snap(c01((t - pops[i]) / 0.25)) * (1 - c01((t - pops[i] - 0.5) / 0.2))} />)}
        <rect x={0} y={1360} width={1080} height={560} fill="#1E1230" />
        <line x1={0} y1={1360} x2={1080} y2={1360} stroke={INK} strokeWidth={5} />
      </Svg>
      <Cam z={1.25} oy={1450}>
        <Actor who={STRANGE} x={300} y={FRONT - 60} s={1.05} pose={t > CTRL + 0.4 ? "facepalm" : "think"} eyes={t > CTRL + 0.4 ? "closed" : "side"} mouth="flat" t={t} seed={1} />
        <Actor who={AMERICA} x={720} y={FRONT - 60} s={1.05} pose={t > CTRL ? "flail" : "shrug"} eyes={t > CTRL ? "shocked" : "happy"} mouth={t > CTRL ? "o" : "grin"} t={t} seed={2} flip holdR={starHand} />
      </Cam>
      {tag(t, W.multiverse, "MULTIVERSE TRAVEL ✓", 540, 320, "#7AD8FF", INK, -3, 72)}
      {tag(t, CTRL, "CONTROL: 0% 😬", 540, 440, "#E5333B", "#fff", 4, 78)}
      <Sfx at={at(W.multiverse)} src={S("sparkle")} vol={0.3} />
      {pops.map((p, i) => <Sfx key={i} at={at(p)} src={S(i % 2 ? "pop" : "popin")} vol={0.25} />)}
    </AbsoluteFill>
  );
};
export { STAR, FlashW };
