import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { ANDREW, cure, CURE_GREEN, DOC_OCK, ELECTRO, FINAL_SUIT, Glider, GOBLIN, LIZARD, MJ, NED, PETER, Rune, RUNE, runeHand, SANDMAN, STRANGE, TOBEY, TOM } from "../castNWH";
import { Bubble, Burst, Glow, SpeedLines } from "../fx";
import { Portal, Svg } from "../props";
import { INK } from "../Puppet";
import { poseAt, smooth } from "../rig";
import { Cam } from "../sets";
import { Apartment, CrackSky, Liberty, NYCStreet, Rooftop, SnowCity } from "../setsNWH";
import { W } from "../nwhTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, SIT, tag } from "./lokiS2a";
import { stamp, useOTn } from "./nwhA";

/* ── 19. Ned opens a portal: one Peter... two Peters: the old Spider-Men return ── */
export const PortalN: React.FC = () => {
  const { t, at } = useOTn("portal");
  const OPEN = W.portal + 0.6, P2 = W.peter2, P3 = W.peter3;
  const r = 150 * smooth(c01((t - OPEN) / 0.6));
  const step = (a: number) => smooth(c01((t - a) / 0.5));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450}>
        <Apartment t={t} night />
        <Svg><Portal x={540} y={1100} r={r} t={t} rgb="255,165,58" dark /></Svg>
        <Actor who={NED} x={200} y={FRONT - 60} s={1.05} pose={t > P2 ? "surrender" : { la: 90, le: -20, ra: 90, re: -20, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 }} eyes={t > P2 ? "shocked" : "angry"} mouth={t > P2 ? "o" : "flat"} t={t} seed={3} holdR={t < P2 ? runeHand : undefined} />
        {t > P2 && <Actor who={TOBEY} x={540 + 220 * step(P2 + 0.2)} y={FRONT - 60} s={1.1} pose="wave" eyes="happy" t={t} seed={4} opacity={c01((t - P2) / 0.3)} />}
        {t > P3 && <Actor who={ANDREW} x={540 + 380 * step(P3 + 0.2)} y={FRONT - 60} s={1.1} flip pose="hips" eyes="happy" t={t} seed={5} opacity={c01((t - P3) / 0.3)} />}
      </Cam>
      {r > 0 && <Glow x={540} y={1080} r={r * 2.2} color="255,165,58" k={0.4} />}
      {tag(t, W.portal + 0.2, "NED: PORTAL ✨", 540, 300, RUNE, INK, -3, 76, P2 - 0.1)}
      {tag(t, P2 + 0.2, "PETER #2", 640, 420, "#fff", INK, -4, 76)}
      {tag(t, P3 + 0.2, "PETER #3", 820, 560, "#fff", INK, 4, 76)}
      {t > W.pazhaya + 0.4 && <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.pazhaya + 0.4)}) rotate(-3deg)`, ...big(84, "#F2C040", 7) }}>THE OLD SPIDER-MEN ARE BACK!</div>}
      <Sfx at={at(OPEN)} src={S("magic")} vol={0.3} />
      <Sfx at={at(P2)} src={S("popin")} vol={0.35} />
      <Sfx at={at(P3)} src={S("popin")} vol={0.35} />
      <Sfx at={at(W.pazhaya + 0.4)} src={S("cinehit")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 20. on the roof they find our Peter, comfort him; each lost someone: Ben, Gwen, May; then they build cures for everyone ── */
export const RoofN: React.FC = () => {
  const { t, at } = useOTn("roof");
  const MAKE = W.cures + 0.2;
  const make = t > MAKE;
  const lost: [number, string][] = [[W.ben, "UNCLE BEN"], [W.gwen, "GWEN"], [W.mayName, "AUNT MAY"]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        {make ? <Apartment t={t} lab wall="#C8D0D8" /> : <Rooftop t={t} />}
        {!make ? (
          <>
            <Actor who={TOBEY} x={250} y={FRONT - 60} s={1.05} pose={SIT} eyes="sad" t={t} seed={4} />
            <Actor who={TOM} x={540} y={FRONT - 60} s={1.05} pose={SIT} eyes={t > W.lost ? "sad" : "closed"} t={t} seed={1} />
            <Actor who={ANDREW} x={830} y={FRONT - 60} s={1.05} flip pose={t > W.comfort + 1 ? { la: 40, le: -60, ra: 80, re: -40, ll: 34, lk: -66, rl: 34, rk: -66, lean: 0, dy: 34, ht: 0 } : SIT} eyes="sad" t={t} seed={5} />
          </>
        ) : (
          <>
            {[TOBEY, TOM, ANDREW].map((w, i) => <Actor key={i} who={w} x={250 + i * 290} y={FRONT - 60} s={1.05} flip={i === 2} pose={poseAt(t, [[MAKE, "think"], [MAKE + 0.6 + i * 0.2, "cheer"]])} eyes="happy" t={t} seed={i + 4} holdR={t > MAKE + 0.6 + i * 0.2 ? cure : undefined} />)}
          </>
        )}
      </Cam>
      {!make && tag(t, W.comfort + 0.2, "PETER SUPPORT GROUP 🫂", 540, 300, "#fff", INK, -3, 70, W.lost)}
      {!make && lost.map(([a, name], i) => (
        <div key={i} style={{ position: "absolute", left: 250 + i * 290, top: 560, transform: `translate(-50%,0) scale(${pop(t, a)})`, background: "rgba(255,240,210,0.92)", border: `5px solid ${INK}`, borderRadius: 60, padding: "16px 22px 8px", fontFamily: "Bebas Neue", fontSize: 44, color: INK, whiteSpace: "nowrap", boxShadow: "0 0 24px rgba(255,220,150,0.6)" }}>
          🕯️ {name}
        </div>
      ))}
      {make && tag(t, MAKE + 0.1, "CURES FOR EVERYONE 💊", 540, 330, CURE_GREEN, INK, 3, 78)}
      {!make && lost.map(([a], i) => <Sfx key={i} at={at(a)} src={S("marimba")} vol={0.18} />)}
      <Sfx at={at(MAKE)} src={S("bloop")} vol={0.3} />
      {[0, 1, 2].map((i) => <Sfx key={`c${i}`} at={at(MAKE + 0.6 + i * 0.2)} src={S(["blip", "ding", "sparkle"][i])} vol={0.25} />)}
    </AbsoluteFill>
  );
};

/* ── 21. final fight on the Statue of Liberty: three Spider-Men, cures, every villain cured ── */
const cured = (t: number, a: number) => t > a;
export const StatueN: React.FC = () => {
  const { t, at } = useOTn("statue");
  const SHOTS = [W.cureShots + 0.4, W.cureShots + 1.0, W.villainsCured + 0.1, W.villainsCured + 0.6];
  const vil = [ELECTRO, SANDMAN, LIZARD, DOC_OCK];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1300} x={shk(t, SHOTS[0], 6)}>
        <Liberty t={t} cam={t * 6} />
        {[TOBEY, TOM, ANDREW].map((w, i) => <Actor key={i} who={w} x={120 + i * 170} y={760 + i * 300} s={0.85} pose={t > SHOTS[i] - 0.2 ? "point" : "fly"} eyes="angry" t={t} seed={i + 4} holdR={cure} shadow={false} />)}
        {vil.map((w, i) => (
          <Actor key={i} who={w} x={720 + (i % 2) * 220} y={900 + Math.floor(i / 2) * 420} s={0.85} flip pose={cured(t, SHOTS[i]) ? "stand" : "roar"} eyes={cured(t, SHOTS[i]) ? "happy" : "angry"} mouth={cured(t, SHOTS[i]) ? "smile" : "teeth"} t={t} seed={i} shadow={false} />
        ))}
        <Svg>
          {SHOTS.map((s, i) => {
            const k = c01((t - s + 0.25) / 0.25);
            return k > 0 && k < 1 ? <circle key={i} cx={300 + (720 + (i % 2) * 220 - 300) * k} cy={1000 + (800 + Math.floor(i / 2) * 420 - 1000) * k} r={14} fill={CURE_GREEN} stroke={INK} strokeWidth={3} /> : null;
          })}
        </Svg>
      </Cam>
      {SHOTS.map((s, i) => <div key={i}>{tag(t, s, "CURED ✓", 720 + (i % 2) * 220, 600 + Math.floor(i / 2) * 420, CURE_GREEN, INK, i % 2 ? 6 : -6, 48)}</div>)}
      {tag(t, W.statueW + 0.2, "FINAL FIGHT: STATUE OF LIBERTY 🗽", 540, 290, "#fff", INK, -3, 58, W.cureShots + 0.3)}
      {SHOTS.map((s, i) => <Burst key={i} t={t} at={s} x={720 + (i % 2) * 220} y={760 + Math.floor(i / 2) * 420} r={8} color={CURE_GREEN} />)}
      <Sfx at={at(W.statueW + 0.2)} src={S("whoosh")} vol={0.3} />
      {SHOTS.map((s, i) => <Sfx key={i} at={at(s)} src={S(["zap", "bloop", "sparkle", "ding"][i])} vol={0.28} />)}
    </AbsoluteFill>
  );
};

/* ── 22. Peter #3 catches MJ (he couldn't save Gwen); our Peter wants to kill the Goblin; Peter #2 stops him; Goblin cured ── */
export const MjN: React.FC = () => {
  const { t, at } = useOTn("mj");
  const FALL = W.andrew - 0.1, CATCH = W.andrew + 0.9, RAGE = W.tomRage + 0.3, STOP = W.tobey + 0.8, CURE_AT = W.goblinCured + 0.4;
  if (t < RAGE - 0.3) {
    const f = c01((t - FALL) / (CATCH - FALL));
    const caught = t > CATCH;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.05} oy={1100}>
          <Liberty t={t} />
          <Actor who={MJ} x={caught ? 600 : 520} y={caught ? 1230 : 500 + 720 * f * f} s={0.95} pose={caught ? "hug" : "flail"} eyes={caught ? "happy" : "shocked"} mouth={caught ? "smile" : "o"} t={t} seed={2} rot={caught ? 0 : f * 40} shadow={false} />
          <Actor who={ANDREW} x={caught ? 470 : 180 + 260 * smooth(c01((t - FALL - 0.3) / 0.7))} y={caught ? 1250 : 1100} s={1.0} pose={caught ? "carry" : "fly"} eyes={caught ? "happy" : "shocked"} t={t} seed={5} shadow={false} />
        </Cam>
        {!caught && <SpeedLines t={t} x={520} y={900} dx={0} dy={-1} n={8} />}
        {tag(t, W.andrew + 0.1, "PETER #3 → MJ", 540, 300, "#fff", INK, -3, 76, W.gwenLine)}
        {t > W.gwenLine && (
          <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.gwenLine)}) rotate(-3deg)` }}>
            <div style={{ ...big(72, "#fff", 6) }}>COULDN'T SAVE GWEN…</div>
            <div style={{ ...big(110, "#7FE38A", 9), marginTop: 8 }}>SAVED MJ ✓</div>
          </div>
        )}
        <Sfx at={at(FALL)} src={S("slidedown")} vol={0.3} />
        <Sfx at={at(CATCH)} src={S("land")} vol={0.3} />
        <Sfx at={at(W.gwenLine)} src={S("sparkle")} vol={0.3} />
      </AbsoluteFill>
    );
  }
  const stopped = t > STOP;
  const isCured = t > CURE_AT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450} x={shk(t, RAGE, 8)}>
        <Liberty t={t} />
        <Actor who={GOBLIN} x={820} y={FRONT - 60} s={1.05} flip pose={isCured ? "shrug" : "surrender"} eyes={isCured ? "sad" : "shocked"} mouth={isCured ? "wavy" : "o"} t={t} seed={2} tint={isCured ? "saturate(0.4) brightness(1.15)" : undefined} />
        <Actor who={TOM} x={580} y={FRONT - 60} s={1.1} pose={stopped ? "stand" : { la: 20, le: 4, ra: 170, re: 0, ll: 14, lk: 0, rl: 6, rk: 0, lean: 6, dy: 0, ht: 0 }} eyes={stopped ? "sad" : "angry"} t={t} seed={1} />
        {!stopped && <Svg><Glider x={560} y={760} s={0.6} t={t} /></Svg>}
        {t > W.tobey && <Actor who={TOBEY} x={stopped ? 330 : 120 + 210 * smooth(c01((t - W.tobey) / 0.7))} y={FRONT - 60} s={1.1} pose={stopped ? { la: 10, le: 4, ra: 120, re: -30, ll: 6, lk: 0, rl: 6, rk: 0, lean: 4, dy: 0, ht: 0 } : "fly"} eyes="sad" t={t} seed={4} holdR={t > CURE_AT - 0.5 && !isCured ? cure : undefined} />}
      </Cam>
      {isCured && <Glow x={820} y={1100} r={320} color="127,227,138" k={0.45 * (1 - c01((t - CURE_AT - 0.5) / 0.8)) + 0.1} />}
      {tag(t, RAGE, "RAGE MODE 😡", 540, 300, "#E5333B", "#fff", -4, 84, STOP - 0.1)}
      {tag(t, STOP, "PETER #2: \"NO.\" ✋", 540, 300, "#fff", INK, 3, 80, CURE_AT - 0.1)}
      {tag(t, CURE_AT, "GOBLIN: CURED ✓", 540, 300, CURE_GREEN, INK, -3, 84)}
      <Sfx at={at(RAGE)} src={S("roar")} vol={0.25} />
      <Sfx at={at(STOP)} src={S("snatch")} vol={0.3} />
      <Sfx at={at(CURE_AT)} src={S("sparkle")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 23a. all cured: happy ending? NO. The multiverse is still cracking ── */
export const NoHappyN: React.FC = () => {
  const { t, at } = useOTn("nohappy");
  const HE = W.happyEnd + 1.2, NO = W.alla, CRACK = W.multiverse;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450} x={shk(t, CRACK + 0.2, 10)}>
        <Liberty t={t} />
        {[TOBEY, TOM, ANDREW].map((w, i) => <Actor key={i} who={w} x={250 + i * 290} y={FRONT - 60} s={1.05} flip={i === 2} pose={t > CRACK ? "surrender" : "cheer"} eyes={t > CRACK ? "shocked" : "happy"} t={t} seed={i + 4} />)}
      </Cam>
      <CrackSky t={t} k={c01((t - CRACK) / 1.2)} seed={3} />
      {t > HE && (
        <div style={{ position: "absolute", top: 360, width: "100%", textAlign: "center", transform: `scale(${pop(t, HE)}) rotate(-3deg)` }}>
          <span style={{ position: "relative", ...big(120, "#7FE38A", 9) }}>
            HAPPY ENDING ✓
            {t > NO && <span style={{ position: "absolute", left: -10, right: -10, top: "45%", height: 18, background: "#E5333B", transform: `scaleX(${c01((t - NO) / 0.15)})`, transformOrigin: "left" }} />}
          </span>
        </div>
      )}
      {stamp(t, NO + 0.1, "NOPE.", 760, 560, "#E5333B", 10, 110)}
      <Sfx at={at(HE)} src={S("ding")} vol={0.3} />
      <Sfx at={at(NO)} src={S("scratch")} vol={0.35} />
      <Sfx at={at(CRACK + 0.2)} src={S("rumble")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 23b. "let everyone forget me": the spell; even MJ and Ned forget him ── */
export const ForgetN: React.FC = () => {
  const { t, at } = useOTn("forget");
  const CAST = W.spellCast + 0.2, BLANK = W.mjNed + 0.6;
  const wash = c01((t - CAST) / 1.2);
  const blank = t > BLANK;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!blank ? (
        <Cam z={1.2} oy={1450}>
          <Liberty t={t} />
          <Actor who={PETER} x={320} y={FRONT - 60} s={1.1} pose="stand" eyes="sad" mouth="flat" t={t} seed={1} />
          <Actor who={STRANGE} x={760} y={FRONT - 60} s={1.15} flip pose={t > CAST ? { la: 90, le: -20, ra: 90, re: -20, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 } : "think"} eyes="sad" mouth="flat" t={t} seed={2} holdR={t > CAST ? runeHand : undefined} holdL={t > CAST ? runeHand : undefined} />
          {t > CAST && <Svg><Rune x={540} y={800} r={140 + 900 * wash} t={t} opacity={1 - wash * 0.6} /></Svg>}
        </Cam>
      ) : (
        <Cam z={1.25} oy={1450}>
          <NYCStreet t={t} night={1} />
          <Actor who={MJ} x={620} y={FRONT - 60} s={1.05} flip pose="stand" eyes="side" mouth="flat" gaze={-0.5} t={t} seed={2} />
          <Actor who={NED} x={860} y={FRONT - 60} s={1.05} flip pose="stand" eyes="side" mouth="flat" gaze={-0.5} t={t} seed={3} />
          <Actor who={PETER} x={260} y={FRONT - 60} s={1.1} pose="wave" eyes="sad" mouth="smile" t={t} seed={1} />
        </Cam>
      )}
      {t > CAST && !blank && <AbsoluteFill style={{ background: `rgba(255,190,110,${0.35 * wash})` }} />}
      {tag(t, W.forgetMe + 0.3, "\"LET EVERYONE FORGET ME.\"", 540, 300, "#fff", INK, -3, 70, CAST)}
      {blank && <Bubble t={t} at={BLANK + 0.2} x={760} y={620} tx={680} ty={900} icon="?" />}
      {blank && tag(t, BLANK + 0.6, "\"WHO'S THAT?\" 💔", 620, 330, "#fff", INK, 3, 76)}
      <Sfx at={at(CAST)} src={S("magic")} vol={0.3} />
      <Sfx at={at(BLANK + 0.2)} src={S("plop")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 24. new flat, new suit; nobody knows Peter Parker; friendly neighbourhood Spider-Man ── */
export const NewLifeN: React.FC = () => {
  const { t, at } = useOTn("newlife");
  const SWING = W.friendly;
  if (t > SWING) {
    const k = (t - SWING) * 0.9;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <SnowCity t={t} cam={t * 120} />
        <Svg><path d={`M${540 + Math.sin(k * 2.4) * 260},${900 + Math.cos(k * 2.4) * 80} L540,0`} stroke="#fff" strokeWidth={5} /></Svg>
        <Actor who={FINAL_SUIT} x={540 + Math.sin(k * 2.4) * 260} y={1180 + Math.cos(k * 2.4) * 80} s={1.15} rot={Math.sin(k * 2.4) * -25} pose={{ la: 175, le: 0, ra: 40, re: -20, ll: 20, lk: -40, rl: 8, rk: 10, lean: 0, dy: 0, ht: 0 }} eyes="happy" t={t} seed={1} shadow={false} />
        <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", transform: `scale(${pop(t, SWING + 0.2)}) rotate(-3deg)` }}>
          <div style={{ ...big(64, "#fff", 6) }}>YOUR FRIENDLY NEIGHBOURHOOD</div>
          <div style={{ ...big(130, "#E5333B", 10), marginTop: 6 }}>SPIDER-MAN 🕷️</div>
        </div>
        <Sfx at={at(SWING)} src={S("whoosh")} vol={0.3} />
        <Sfx at={at(SWING + 0.2)} src={S("cinehit")} vol={0.25} />
      </AbsoluteFill>
    );
  }
  const suit = t > W.newSuit + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <Apartment t={t} wall="#C8B8A0" night />
        <Actor who={suit ? FINAL_SUIT : PETER} x={540} y={FRONT - 60} s={1.15} pose={suit ? "hips" : "stand"} eyes="happy" mouth="smile" t={t} seed={1} />
      </Cam>
      {suit && t < W.newSuit + 0.5 && <FlashW t={t} at={W.newSuit + 0.2} len={0.3} k={0.8} />}
      {tag(t, W.newFlat + 0.1, "NEW FLAT 🏠", 300, 330, "#fff", INK, -4, 72)}
      {tag(t, W.newSuit + 0.2, "NEW SUIT 🧵", 780, 330, "#fff", INK, 4, 72)}
      {tag(t, W.nobody + 0.2, "NOBODY KNOWS PETER PARKER", 540, 480, "#F2C040", INK, -3, 66)}
      <Sfx at={at(W.newFlat + 0.1)} src={S("plop")} vol={0.3} />
      <Sfx at={at(W.newSuit + 0.2)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(W.nobody + 0.2)} src={S("tick")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 25. End card: that's No Way Home; favourite moment? comment; follow / subscribe on the spoken word ── */
export const EndCardN: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t, at } = useOTn("end");
  const FAV = W.favourite + 0.1, COMMENT = W.comment;
  return (
    <AbsoluteFill style={{ background: "#12142E", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 16 }, (_, i) => <line key={i} x1={540} y1={820} x2={540 + Math.cos(i * 0.3927 + t * 0.08) * 1400} y2={820 + Math.sin(i * 0.3927 + t * 0.08) * 1400} stroke="#2A3060" strokeWidth={5} />)}
        {[160, 320, 500, 700].map((r) => <circle key={r} cx={540} cy={820} r={r + (t * 30) % 60} fill="none" stroke="#2A3060" strokeWidth={4} />)}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, W.recapDone)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.recapDone + 0.2)}) rotate(-3deg)` }}>
        <div style={{ ...big(120, "#fff", 9), lineHeight: 0.95 }}>
          NO WAY HOME
          <br />
          <span style={{ color: "#E5333B" }}>DONE ✓</span>
        </div>
      </div>
      {tag(t, FAV, "FAVOURITE MOMENT? 🕷️", 540, 870, "#fff", INK, 3, 80)}
      <Svg>
        {[TOM, TOBEY, ANDREW, STRANGE].map((h, i) => {
          const k = pop(t, W.recapDone + 0.9 + i * 0.15);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${210 + i * 220} 1110) scale(${k})`}>
              <HeadIcon who={h} s={1.05} t={t} eyes="happy" mouth="smile" />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - COMMENT) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1320} platform={platform} />
      <Sfx at={at(W.recapDone)} src={S("plop")} vol={0.35} />
      <Sfx at={at(W.recapDone + 0.2)} src={S("punch")} vol={0.3} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={at(W.recapDone + 0.9 + i * 0.15)} src={S(["blip", "marimba", "tick", "plop"][i])} vol={0.22} />)}
      <Sfx at={at(FAV)} src={S("paper")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
