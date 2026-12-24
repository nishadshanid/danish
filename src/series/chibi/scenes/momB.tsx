import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { AMERICA, BILLY, BOLT, CARTER, Darkhold, HEX, hexHand, PROFX, RAMBEAU, REED, SCARLET, shieldHeld, SINISTER, starHand, STRANGE, STRANGE838, TOMMY, Vishanti, WANDA, forkHeld } from "../castMoM";
import { runeHand } from "../castNWH";
import { Bubble, Burst, Glow } from "../fx";
import { Beam, Svg } from "../props";
import { INK } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { CrackSky } from "../setsNWH";
import { City838, Hall, KamarTaj, Orchard } from "../setsMoM";
import { W } from "../momTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";
import { useOTm } from "./momA";

/* ── 9. who's behind it? Wanda ── */
export const WhoM: React.FC = () => {
  const { t, at } = useOTm("who");
  const REV = W.wanda;
  const walkIn = smooth(c01((t - W.who) / 1.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2 + 0.12 * smooth(c01((t - REV) / 0.5))} oy={1450} ox={700}>
        <Orchard t={t} />
        <Actor who={STRANGE} x={120 + 260 * walkIn} y={FRONT - 60} s={1.05} pose={t > REV ? "surrender" : walkIn < 1 ? walking(t, 1.3) : "think"} eyes={t > REV ? "shocked" : "side"} mouth={t > REV ? "o" : "flat"} t={t} seed={1} />
        <Actor who={WANDA} x={760} y={FRONT - 60} s={1.05} pose={t > REV ? "hips" : "stand"} eyes={t > REV ? "smug" : "closed"} mouth="smile" t={t} seed={2} flip={t < REV} />
      </Cam>
      <Bubble t={t} at={W.who + 0.2} until={REV - 0.1} x={420} y={700} tx={360} ty={990} icon="?" />
      {tag(t, W.who + 0.2, "WHO'S BEHIND THIS? 🕵️", 540, 300, "#fff", INK, -3, 70, REV - 0.1)}
      {tag(t, REV + 0.1, "WANDA MAXIMOFF 🍎", 540, 330, "#C8303A", "#fff", 3, 80)}
      <Sfx at={at(W.who)} src={S("tick")} vol={0.25} />
      <Sfx at={at(REV)} src={S("sting")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 10. not the old Wanda: the Darkhold; her sons Billy & Tommy ── */
export const NotOldM: React.FC = () => {
  const { t, at } = useOTm("notold");
  const TURN = W.notOld + 0.8, BOOK = W.darkhold + 0.1, KIDS = W.kids + 0.2;
  const red = t > TURN ? 1 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450} x={shk(t, TURN, 12)}>
        <Orchard t={t} red={red} />
        <Actor who={t > TURN ? SCARLET : WANDA} x={420} y={FRONT - 60} s={1.15} pose={t > BOOK ? "sceptre" : "hips"} eyes={t > TURN ? "angry" : "smug"} mouth={t > TURN ? "smirk" : "smile"} t={t} seed={1} holdR={t > TURN ? hexHand : undefined} />
      </Cam>
      <FlashW t={t} at={TURN} color="229,51,75" />
      <Svg>{t > BOOK && <Darkhold x={800} y={900} s={1.2 * pop(t, BOOK)} t={t} />}</Svg>
      {t > KIDS && (
        <Bubble t={t} at={KIDS} x={760} y={560} tx={520} ty={900} r={150} thought>
          <g transform="translate(-55 -40) scale(0.5)"><HeadIcon who={BILLY} s={1.4} t={t} eyes="happy" mouth="grin" /></g>
          <g transform="translate(55 -40) scale(0.5)"><HeadIcon who={TOMMY} s={1.4} t={t} eyes="happy" mouth="grin" /></g>
        </Bubble>
      )}
      {tag(t, W.notOld + 0.2, "NOT THE OLD WANDA…", 540, 300, "#fff", INK, -3, 68, BOOK)}
      {tag(t, BOOK + 0.2, "THE DARKHOLD 📕", 760, 1110, "#1E1418", "#FF8A9A", 4, 60)}
      {tag(t, KIDS + 0.6, "BILLY + TOMMY", 760, 360, "#FFE29A", INK, 3, 62)}
      <Sfx at={at(TURN)} src={S("glitch")} vol={0.35} />
      <Sfx at={at(BOOK)} src={S("rumble")} vol={0.3} />
      <Sfx at={at(KIDS)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 11. she needs America's power; attacks Strange; villain mode ON ── */
export const NeedM: React.FC = () => {
  const { t, at } = useOTm("need");
  const GRAB = W.grab + 0.3, HIT = W.attack + 0.2, VIL = W.villain + 0.1;
  const fly = c01((t - HIT) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={shk(t, HIT, 14)}>
        <KamarTaj t={t} />
        <Svg>{t > HIT && t < HIT + 0.5 && <Beam x1={330} y1={1180} x2={700} y2={1150} w={30} rgb="229,51,75" k={1 - fly} />}</Svg>
        <Actor who={SCARLET} x={260} y={FRONT - 60} s={1.15} pose={t > HIT - 0.2 ? "punch" : "sceptre"} eyes="angry" mouth="smirk" t={t} seed={1} holdR={hexHand} />
        <Actor who={STRANGE} x={720 + 150 * smooth(fly)} y={FRONT - 60 - 200 * Math.sin(Math.PI * fly)} s={1.05} pose={t > HIT ? "flail" : "block"} eyes={t > HIT ? "dizzy" : "angry"} mouth={t > HIT ? "o" : "flat"} t={t} seed={2} rot={fly * 25} holdR={t < HIT ? runeHand : undefined} flip />
        <Actor who={AMERICA} x={560} y={FRONT - 60 - (t > GRAB ? 120 * smooth(c01((t - GRAB) / 0.5)) : 0)} s={0.95} pose={t > GRAB ? "flail" : "surrender"} eyes="shocked" mouth="o" t={t} seed={3} />
        {t > GRAB && <Svg><circle cx={560} cy={1260 - 120 * smooth(c01((t - GRAB) / 0.5))} r={150} fill={HEX} opacity={0.22} /></Svg>}
      </Cam>
      <AbsoluteFill style={{ background: `rgba(120,0,20,${0.25 * c01((t - VIL) / 0.3)})` }} />
      <Burst t={t} at={HIT} x={760} y={1100} r={120} color={HEX} word="WHAM!" />
      {tag(t, W.need + 0.2, "NEEDS: AMERICA'S POWER ⭐", 540, 300, "#fff", INK, -3, 64, VIL)}
      {t > VIL && (
        <div style={{ position: "absolute", left: 540, top: 420, transform: `translate(-50%,-50%) scale(${pop(t, VIL)}) rotate(-3deg)`, display: "flex", alignItems: "center", gap: 22, background: "#1E1418", border: `6px solid ${INK}`, borderRadius: 18, padding: "10px 26px", boxShadow: `8px 8px 0 ${INK}` }}>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 72, color: "#fff" }}>VILLAIN MODE</div>
          <div style={{ width: 120, height: 60, borderRadius: 30, background: HEX, border: `5px solid ${INK}`, position: "relative" }}>
            <div style={{ position: "absolute", top: 4, left: 4 + 58 * snap(c01((t - VIL - 0.2) / 0.25)), width: 42, height: 42, borderRadius: 21, background: "#fff", border: `4px solid ${INK}` }} />
          </div>
          <div style={{ fontFamily: "Bebas Neue", fontSize: 72, color: HEX }}>ON</div>
        </div>
      )}
      <Sfx at={at(GRAB)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(HIT)} src={S("zap")} vol={0.35} />
      <Sfx at={at(HIT + 0.1)} src={S("punch")} vol={0.3} />
      <Sfx at={at(VIL + 0.2)} src={S("snap")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 12. escape through the multiverse → Earth-838 ── */
const VERSES = [
  { bg: "#F2D040", c: "#E5333B", name: "CARTOON" },
  { bg: "#8ACAE8", c: "#3A6AC8", name: "PAINT" },
  { bg: "#5AC87A", c: "#2A7A3A", name: "BLOCKS" },
  { bg: "#F2A0B0", c: "#C8306A", name: "???" },
];
export const EscapeM: React.FC = () => {
  const { t, at } = useOTm("escape");
  const LAND = W.e838 + 0.1;
  const i = Math.floor((t - W.escape) / 0.55);
  const v = VERSES[((i % 4) + 4) % 4];
  const falling = t < LAND;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: falling ? v.bg : "#2A8A8A" }}>
      {falling ? (
        <Svg>
          {i % 4 === 0 && Array.from({ length: 8 }, (_, k) => <circle key={k} cx={(k * 160 + 80)} cy={((k * 240 + t * 900) % 2100) - 100} r={60} fill={v.c} stroke={INK} strokeWidth={6} />)}
          {i % 4 === 1 && Array.from({ length: 10 }, (_, k) => <path key={k} d={`M${k * 120 - 60},${((k * 300 + t * 900) % 2100) - 100} q60,-80 120,0 t120,0`} stroke={v.c} strokeWidth={30} fill="none" strokeLinecap="round" />)}
          {i % 4 === 2 && Array.from({ length: 14 }, (_, k) => <rect key={k} x={(k * 137) % 1000} y={((k * 190 + t * 900) % 2100) - 100} width={90} height={90} fill={v.c} stroke={INK} strokeWidth={6} />)}
          {i % 4 === 3 && Array.from({ length: 12 }, (_, k) => <text key={k} x={(k * 151) % 1000} y={((k * 210 + t * 900) % 2100) - 100} fontSize={90}>{"🍕🎵⭐🐟"[k % 4]}</text>)}
        </Svg>
      ) : (
        <City838 t={t} />
      )}
      <Cam z={1.1} oy={1100}>
        <Actor who={STRANGE} x={falling ? 400 : 380} y={falling ? 1100 : FRONT - 60} s={1.05} pose={falling ? "flail" : "land"} eyes={falling ? "shocked" : "dizzy"} mouth="o" t={t} seed={1} rot={falling ? t * 300 : 0} />
        <Actor who={AMERICA} x={falling ? 680 : 700} y={falling ? 1000 : FRONT - 60} s={0.95} pose={falling ? "flail" : "cheer"} eyes={falling ? "happy" : "happy"} mouth="grin" t={t} seed={2} rot={falling ? -t * 260 : 0} />
      </Cam>
      {falling && tag(t, W.escape + 0.3, "ESCAPE! 🌀", 540, 320, "#fff", INK, -3, 76)}
      {t > LAND && (
        <div style={{ position: "absolute", left: 540, top: 430, transform: `translate(-50%,-50%) translateY(${-900 * (1 - snap(c01((t - LAND) / 0.4)))}px) rotate(-4deg)`, background: "#2E6A4E", border: `8px solid ${INK}`, borderRadius: 14, padding: "8px 40px 0", ...big(120, "#fff", 0), textShadow: "none", WebkitTextStroke: "0px", boxShadow: `10px 10px 0 ${INK}` }}>EARTH-838</div>
      )}
      {Array.from({ length: 6 }, (_, k) => <Sfx key={k} at={at(W.escape + 0.55 * k)} src={S(k % 2 ? "whooshtight" : "swish")} vol={0.25} />)}
      <Sfx at={at(LAND)} src={S("land")} vol={0.4} />
      <Sfx at={at(LAND + 0.4)} src={S("thud")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 13. same as ours… with small differences ── */
export const SameM: React.FC = () => {
  const { t, at } = useOTm("same");
  const DIFF = W.diff;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.18} oy={1450}>
        <City838 t={t} />
        <Svg>
          <rect x={720} y={760} width={22} height={600} fill="#3A3A44" stroke={INK} strokeWidth={4} />
          <rect x={660} y={600} width={140} height={260} rx={20} fill="#2A2A30" stroke={INK} strokeWidth={6} />
          <circle cx={730} cy={665} r={40} fill={t > DIFF ? "#5AE87A" : "#4A5A4A"} stroke={INK} strokeWidth={4} />
          <circle cx={730} cy={790} r={40} fill={t > DIFF + 1.2 ? "#E8504A" : "#5A4A4A"} stroke={INK} strokeWidth={4} />
        </Svg>
        <Actor who={STRANGE} x={300} y={FRONT - 60} s={1.1} pose={t > DIFF + 1.2 ? "shrug" : "point"} eyes={t > DIFF + 1.2 ? "dizzy" : "side"} mouth={t > DIFF + 1.2 ? "wavy" : "flat"} gaze={1} t={t} seed={1} />
      </Cam>
      {tag(t, W.same + 0.2, "SAME… 🤔", 540, 300, "#fff", INK, -3, 76, DIFF - 0.1)}
      {tag(t, DIFF, "…BUT DIFFERENT", 540, 300, "#F2D040", INK, 3, 76)}
      {tag(t, DIFF + 0.3, "GREEN = STOP", 840, 560, "#5AE87A", INK, 5, 52)}
      {tag(t, DIFF + 1.2, "RED = GO 🤯", 840, 960, "#E8504A", "#fff", -5, 52)}
      <Sfx at={at(DIFF)} src={S("blip")} vol={0.3} />
      <Sfx at={at(DIFF + 1.2)} src={S("boing")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 14. the Illuminati: Professor X, Captain Carter, Captain Marvel, Black Bolt, Mr. Fantastic, another Strange ── */
const ILLUM = [
  { who: PROFX, name: "PROFESSOR X", at: W.profX, hold: undefined, pose: "cross" as const },
  { who: CARTER, name: "CAPTAIN CARTER", at: W.carter, hold: shieldHeld, pose: "hips" as const },
  { who: RAMBEAU, name: "CAPTAIN MARVEL", at: W.marvel, hold: undefined, pose: "hips" as const },
  { who: BOLT, name: "BLACK BOLT", at: W.bolt, hold: forkHeld, pose: "cross" as const },
  { who: REED, name: "MR. FANTASTIC", at: W.fantastic, hold: undefined, pose: "point" as const },
  { who: STRANGE838, name: "STRANGE-838", at: W.strange838, hold: runeHand, pose: "sceptre" as const },
];
export const IllumM: React.FC = () => {
  const { t, at } = useOTm("illum");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Hall t={t} />
      {ILLUM.map((m, i) => {
        const x = 190 + (i % 3) * 350, y = i < 3 ? 880 : 1250;
        const k = pop(t, m.at);
        return k > 0 ? (
          <React.Fragment key={i}>
            <Actor who={m.who} x={x} y={y} s={0.82 * k} pose={m.pose} eyes="smug" mouth="smirk" t={t} seed={i} holdR={m.hold} />
            {tag(t, m.at + 0.1, m.name, x, y + 50, ["#F2C040", "#5A7AE8", "#E5333B", "#B8C0D0", "#7AD8FF", "#7FE38A"][i], INK, i % 2 ? 3 : -3, 40)}
          </React.Fragment>
        ) : null;
      })}
      {tag(t, W.illum + 0.2, "THE ILLUMINATI 🔺", 540, 300, "#1E1B28", "#F2C040", -3, 84)}
      {ILLUM.map((m, i) => <Sfx key={i} at={at(m.at)} src={S(["popin", "clang", "zap", "pop", "boing", "magic"][i])} vol={0.3} />)}
      <Sfx at={at(W.illum)} src={S("cinehit")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 15. Wanda arrives and takes them all out: a superhero team came, and went ── */
export const Wanda838M: React.FC = () => {
  const { t, at } = useOTm("wanda838");
  const OUT0 = W.takeout - 0.3;
  const out = ILLUM.map((_, i) => OUT0 + i * 0.32);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Hall t={t} dark={c01((t - W.wandaIn) / 0.6)} />
      {ILLUM.map((m, i) => {
        const x = 190 + (i % 3) * 350, y = i < 3 ? 880 : 1250;
        const gone = c01((t - out[i]) / 0.35);
        return (
          <React.Fragment key={i}>
            <Actor who={m.who} x={x} y={y} s={0.82 * (1 - 0.9 * gone)} pose={gone > 0 ? "flail" : "block"} eyes={gone > 0 ? "dizzy" : "shocked"} mouth="o" t={t} seed={i} rot={gone * 200} opacity={1 - gone} />
            {t > out[i] && <div>{stamp(t, out[i], "✗", x, y - 140, "#E5333B", -10, 90)}</div>}
          </React.Fragment>
        );
      })}
      <Actor who={SCARLET} x={540} y={1640} s={1.25 * pop(t, W.wandaIn)} pose="sceptreUp" eyes="angry" mouth="smirk" t={t} seed={9} holdR={hexHand} />
      {tag(t, W.wandaIn + 0.2, "WANDA ARRIVES 🔴", 540, 300, HEX, "#fff", -3, 74, W.cameWent)}
      {tag(t, W.cameWent, "TEAM LIFESPAN: 5 SEC ⏱️", 540, 300, "#fff", INK, 3, 70)}
      <Sfx at={at(W.wandaIn)} src={S("sting")} vol={0.35} />
      {out.map((o, i) => <Sfx key={i} at={at(o)} src={S(["punch", "zap", "thud", "squeak", "punch", "zap"][i])} vol={0.3} />)}
      <Sfx at={at(W.cameWent + 0.2)} src={S("crickets")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 16. the 838 variant of Strange used the Darkhold and caused big trouble ── */
export const VariantM: React.FC = () => {
  const { t, at } = useOTm("variant");
  const BAD = W.problems + 0.4;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#2A1E1A" }}>
      <div style={{ position: "absolute", left: 90, top: 360, width: 900, height: 1080, border: `10px solid ${INK}`, borderRadius: 24, overflow: "hidden", background: "#4A3A2E", boxShadow: `14px 14px 0 ${INK}`, filter: "sepia(0.45)" }}>
        <Svg>
          <CrackSky t={t} k={c01((t - BAD) / 0.6)} seed={4} />
        </Svg>
        <div style={{ position: "absolute", inset: 0, transform: `translate(-90px,-360px) translate(${shk(t, BAD, 12)}px, 0)` }}>
          <Actor who={SINISTER} x={540} y={1330} s={1.6} pose="sceptreUp" eyes="angry" mouth="teeth" t={t} seed={1} holdR={({ x, y, t: tt }) => <Darkhold x={x} y={y - 40} s={0.6} t={tt} />} />
        </div>
      </div>
      <Glow x={540} y={900} r={300} color="229,51,75" k={0.4 * c01((t - BAD) / 0.5)} />
      {tag(t, W.variant + 0.1, "FLASHBACK 📼 EARTH-838", 540, 300, "#fff", INK, -3, 64)}
      {tag(t, W.variant + 1.2, "838 STRANGE + DARKHOLD", 540, 1380, "#1E1418", "#FF8A9A", 3, 60)}
      {stamp(t, BAD, "BIG PROBLEMS ⚠️", 540, 760, "#E5333B", -8, 86)}
      <Sfx at={at(W.variant)} src={S("tapedown")} vol={0.3} />
      <Sfx at={at(BAD)} src={S("glitch")} vol={0.35} />
      <Sfx at={at(BAD + 0.1)} src={S("stick")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 17. the Book of Vishanti hunt; Wanda catches them ── */
export const VishantiM: React.FC = () => {
  const { t, at } = useOTm("vishanti");
  const CAUGHT = W.caught + 0.1;
  const dust = c01((t - CAUGHT - 0.3) / 0.8);
  const lift = smooth(c01((t - CAUGHT - 0.4) / 0.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(circle at 50% 40%, #6A4A2A, #2A1A12 70%)" }}>
      <Svg>
        <rect x={420} y={1060} width={240} height={300} fill="#8A7A6A" stroke={INK} strokeWidth={6} />
        <Vishanti x={540} y={900} s={1.1} t={t} dust={dust} />
        <rect x={0} y={1360} width={1080} height={560} fill="#3A2A1E" />
        <line x1={0} y1={1360} x2={1080} y2={1360} stroke={INK} strokeWidth={5} />
      </Svg>
      <Cam z={1.1} oy={1450} x={shk(t, CAUGHT, 12)}>
        <Actor who={STRANGE} x={240} y={FRONT - 60} s={1.0} pose={t > CAUGHT ? "surrender" : "point"} eyes={t > CAUGHT ? "shocked" : "happy"} mouth={t > CAUGHT ? "o" : "grin"} t={t} seed={1} />
        <Actor who={AMERICA} x={820} y={FRONT - 60 - 260 * lift} s={0.95} pose={t > CAUGHT ? "flail" : "cheer"} eyes={t > CAUGHT ? "shocked" : "happy"} mouth={t > CAUGHT ? "o" : "grin"} t={t} seed={2} flip holdR={t < CAUGHT ? starHand : undefined} />
        {t > CAUGHT && <Actor who={SCARLET} x={540} y={FRONT - 60} s={1.15 * pop(t, CAUGHT)} pose="sceptreUp" eyes="angry" mouth="smirk" t={t} seed={3} holdR={hexHand} />}
        {t > CAUGHT && <Svg><circle cx={820} cy={1250 - 260 * lift} r={150} fill={HEX} opacity={0.25} /></Svg>}
      </Cam>
      {tag(t, W.vishanti2 + 0.2, "FIND THE BOOK 📖", 540, 300, "#FFE29A", INK, -3, 72, CAUGHT)}
      {tag(t, CAUGHT + 0.2, "CAUGHT! 🔴", 540, 300, HEX, "#fff", 3, 80)}
      {tag(t, CAUGHT + 1.0, "BOOK: 💨", 540, 640, "#fff", INK, -4, 60)}
      <Sfx at={at(W.vishanti2)} src={S("sparkle")} vol={0.3} />
      <Sfx at={at(CAUGHT)} src={S("sting")} vol={0.35} />
      <Sfx at={at(CAUGHT + 0.3)} src={S("dust")} vol={0.35} />
    </AbsoluteFill>
  );
};
export { WANDA, Burst, HeadIcon };
