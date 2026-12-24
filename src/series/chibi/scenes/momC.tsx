import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { AMERICA, BILLY, CLEA, Darkhold, daggerHeld, HEX, hexHand, SCARLET, STAR, starHand, STRANGE, STRANGE_EYE, TOMMY, WANDA, WANDA_HOME, WONG, ZOMBIE } from "../castMoM";
import { runeHand } from "../castNWH";
import { Bubble, Burst, Glow } from "../fx";
import { Beam, Portal, Svg } from "../props";
import { INK } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { CrackSky } from "../setsNWH";
import { DarkDim, Graveyard, KamarTaj, Street, Wundagore } from "../setsMoM";
import { W } from "../momTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";
import { useOTm } from "./momA";

/* ── 18. to escape: dream walking: he controls his own dead body from another universe. Zombie Strange loading ── */
export const DreamwalkM: React.FC = () => {
  const { t, at } = useOTm("dreamwalk");
  const DW = W.dreamWalk, DEAD = W.dead, ZOM = W.zombie;
  const grave = t > DEAD;
  const rise = smooth(c01((t - ZOM) / 1.0));
  const bar = c01((t - ZOM + 0.2) / 1.2);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!grave ? (
        <>
          <DarkDim t={t} />
          <Cam z={1.25} oy={1450}>
            <Actor who={STRANGE} x={540} y={FRONT - 60} s={1.15} pose={t > DW ? "kneel" : "think"} eyes={t > DW ? "closed" : "side"} mouth="flat" t={t} seed={1} />
          </Cam>
          <Glow x={540} y={1050} r={260} color="200,140,255" k={0.7 * c01((t - DW) / 0.5)} />
          {tag(t, W.escapeW + 0.2, "HOW TO ESCAPE? 🤔", 540, 300, "#fff", INK, -3, 70, DW)}
          {tag(t, DW + 0.1, "DREAM WALKING 💭", 540, 300, "#C86AF2", "#fff", 3, 78)}
        </>
      ) : (
        <>
          <Graveyard t={t} />
          <Cam z={1.2} oy={1450} x={shk(t, ZOM, 10)}>
            <Svg><rect x={380} y={1330} width={320} height={60} rx={20} fill="#2A2018" stroke={INK} strokeWidth={5} /></Svg>
            {t > ZOM - 0.2 && <Actor who={ZOMBIE} x={540} y={FRONT - 60 + 260 * (1 - rise)} s={1.15} pose={rise < 1 ? "carry" : t > ZOM + 1.4 ? "cheer" : "limp"} eyes={t > ZOM + 1.4 ? "glow" : "dizzy"} mouth={t > ZOM + 1.4 ? "grin" : "wavy"} t={t} seed={2} />}
            <Svg><rect x={0} y={1366} width={1080} height={560} fill="#2A3240" /><line x1={0} y1={1366} x2={1080} y2={1366} stroke={INK} strokeWidth={5} /></Svg>
          </Cam>
          {tag(t, DEAD + 0.2, "HIS OWN DEAD BODY 🪦", 540, 300, "#fff", INK, -3, 70, ZOM)}
          {t > ZOM && (
            <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) scale(${pop(t, ZOM)}) rotate(-2deg)`, background: "#1E1B28", border: `6px solid ${INK}`, borderRadius: 16, padding: "12px 24px", boxShadow: `8px 8px 0 #000`, width: 700 }}>
              <div style={{ fontFamily: "Bebas Neue", fontSize: 64, color: "#9AE89A", textAlign: "center" }}>ZOMBIE STRANGE: {bar < 1 ? "LOADING…" : "READY 🧟"}</div>
              <div style={{ marginTop: 8, height: 34, border: "4px solid #9AE89A", borderRadius: 8 }}>
                <div style={{ width: `${bar * 100}%`, height: "100%", background: "#9AE89A" }} />
              </div>
            </div>
          )}
        </>
      )}
      <Sfx at={at(DW)} src={S("magic")} vol={0.3} />
      <Sfx at={at(DEAD)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(ZOM)} src={S("rumble")} vol={0.3} />
      <Sfx at={at(ZOM + 1.2)} src={S("boing")} vol={0.35} />
      <Sfx at={at(ZOM + 1.4)} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 19. after Wanda, to Wundagore Mountain ── */
export const WundagoreM: React.FC = () => {
  const { t, at } = useOTm("wundagore");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05 + 0.1 * smooth(c01((t - W.wundagore) / 2))} oy={1200}>
        <Wundagore t={t} />
        <Actor who={ZOMBIE} x={260} y={FRONT - 60} s={1.0} pose={walking(t, 1.0)} eyes="glow" mouth="flat" t={t} seed={1} />
        <Actor who={AMERICA} x={380} y={FRONT - 60} s={0.9} pose={walking(t + 0.4, 1.0)} eyes="angry" mouth="flat" t={t} seed={2} />
      </Cam>
      {tag(t, W.wundagore + 0.1, "WUNDAGORE MOUNTAIN ⛰️", 540, 300, "#3A2A30", "#fff", -3, 74)}
      <Sfx at={at(W.wundagore)} src={S("rumble")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 20. Wanda takes America's power; Strange shows her her kids; the kids are scared and cry ── */
export const KidsM: React.FC = () => {
  const { t, at } = useOTm("kids");
  const SHOW = W.showKids, SCARED = W.scared;
  const beam = t > W.takePower && t < SHOW;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <Wundagore t={t} />
        <Svg>{beam && <Beam x1={820} y1={900} x2={360} y2={1150} w={34} rgb="122,216,255" k={0.8 + 0.2 * Math.sin(t * 20)} />}</Svg>
        <Actor who={SCARLET} x={360} y={FRONT - 60} s={1.2} pose={t > SCARED ? "limp" : t > SHOW ? "surrender" : "sceptreUp"} eyes={t > SCARED ? "sad" : t > SHOW ? "shocked" : "angry"} mouth={t > SCARED ? "wavy" : t > SHOW ? "o" : "smirk"} t={t} seed={1} holdR={t < SHOW ? hexHand : undefined} />
        {t < SHOW && <Actor who={AMERICA} x={820} y={1000} s={0.85} pose="carry" eyes="closed" mouth="frown" t={t} seed={2} holdR={starHand} />}
      </Cam>
      {t > SHOW && (
        <div style={{ position: "absolute", left: 560, top: 560, width: 460, height: 640, transform: `scale(${pop(t, SHOW)})`, transformOrigin: "50% 50%", borderRadius: 30, border: `10px solid ${INK}`, overflow: "hidden", background: "#F2E2C8", boxShadow: `0 0 60px rgba(122,216,255,0.8)` }}>
          <div style={{ position: "absolute", inset: 0, transform: "translate(-560px,-560px)" }}>
            <Actor who={WANDA_HOME} x={850} y={1150} s={0.85} pose="hug" eyes={t > SCARED ? "sad" : "happy"} mouth={t > SCARED ? "frown" : "smile"} t={t} seed={3} />
            <Actor who={BILLY} x={700} y={1160} s={0.9} pose={t > SCARED ? "surrender" : "wave"} eyes={t > SCARED ? "shocked" : "happy"} mouth={t > SCARED ? "o" : "grin"} t={t} seed={4} />
            <Actor who={TOMMY} x={960} y={1160} s={0.9} pose={t > SCARED ? "surrender" : "wave"} eyes={t > SCARED ? "shocked" : "happy"} mouth={t > SCARED ? "wavy" : "grin"} t={t} seed={5} flip />
          </div>
        </div>
      )}
      <Bubble t={t} at={SCARED + 0.2} x={700} y={460} tx={720} ty={600} icon="sweat" />
      {tag(t, W.takePower, "TAKING HER POWER ⭐", 540, 300, HEX, "#fff", -3, 66, SHOW)}
      {tag(t, SHOW + 0.2, "HER KIDS 👦👦", 540, 300, "#FFE29A", INK, 3, 72, SCARED)}
      {tag(t, SCARED + 0.1, "KIDS: 😱😭", 540, 300, "#fff", INK, -3, 76)}
      <Sfx at={at(W.takePower)} src={S("riser")} vol={0.3} />
      <Sfx at={at(SHOW)} src={S("sparkle")} vol={0.35} />
      <Sfx at={at(SCARED)} src={S("squeak")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 21. she sees her mistake; destroys every copy of the Darkhold ── */
export const RealiseM: React.FC = () => {
  const { t, at } = useOTm("realise");
  const SEE = W.realise + 0.3, DES = W.destroy + 0.3;
  const books = [0, 1, 2, 3, 4].map((i) => DES + i * 0.28);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <Wundagore t={t} />
        <Svg>
          {books.map((b, i) => t < b ? <Darkhold key={i} x={150 + i * 195} y={620 + (i % 2) * 90} s={0.8} t={t} /> : null)}
        </Svg>
        <Actor who={t > SEE ? WANDA : SCARLET} x={540} y={FRONT - 60} s={1.2} pose={t > DES - 0.3 ? "sceptreUp" : t > SEE ? "facepalm" : "limp"} eyes={t > SEE ? (t > DES ? "angry" : "sad") : "sad"} mouth={t > SEE ? "frown" : "wavy"} t={t} seed={1} holdR={t > DES - 0.3 ? hexHand : undefined} />
      </Cam>
      <FlashW t={t} at={SEE} color="255,230,230" k={0.5} />
      {books.map((b, i) => <Burst key={i} t={t} at={b} x={150 + i * 195} y={620 + (i % 2) * 90} r={90} color={HEX} word={i === 4 ? "BOOM!" : undefined} />)}
      {tag(t, SEE + 0.1, "OOPS… MY MISTAKE 💔", 540, 300, "#fff", INK, -3, 70, DES)}
      {tag(t, books[4] + 0.4, "ALL DARKHOLDS: DESTROYED ✓", 540, 300, "#7FE38A", INK, 3, 62)}
      <Sfx at={at(SEE)} src={S("sparkle")} vol={0.25} />
      {books.map((b, i) => <Sfx key={i} at={at(b)} src={S(i === 4 ? "explode" : "pop")} vol={i === 4 ? 0.3 : 0.3} />)}
    </AbsoluteFill>
  );
};

/* ── 22. Wanda traps herself under Wundagore Mountain ── */
export const TrapM: React.FC = () => {
  const { t, at } = useOTm("trap");
  const FALL = W.trapped;
  const col = smooth(c01((t - FALL) / 1.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450} x={shk(t, FALL, 16, 1.2)}>
        <Wundagore t={t} collapse={col} />
        <Actor who={WANDA} x={540} y={FRONT - 60} s={1.15} pose="sceptreUp" eyes="closed" mouth="flat" t={t} seed={1} opacity={1 - c01((t - FALL - 0.6) / 0.8)} />
      </Cam>
      <AbsoluteFill style={{ background: `rgba(30,10,16,${0.6 * c01((t - FALL - 0.8) / 1.0)})` }} />
      {tag(t, W.trap + 0.2, "WANDA'S CHOICE…", 540, 300, "#fff", INK, -3, 70)}
      {tag(t, FALL + 1.4, "WANDA… ✗ ?", 540, 760, "#C8303A", "#fff", 3, 84)}
      <Sfx at={at(FALL)} src={S("rumble")} vol={0.45} />
      <Sfx at={at(FALL + 0.5)} src={S("dust")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 23. back home; America starts training at Kamar-Taj ── */
export const HomeM: React.FC = () => {
  const { t, at } = useOTm("home");
  const KT = W.kamar + 0.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <KamarTaj t={t} />
        <Actor who={WONG} x={220} y={FRONT - 60} s={1.05} pose={t > KT + 0.6 ? "raiseR" : "cross"} eyes={t > KT + 0.6 ? "happy" : "normal"} mouth="smile" t={t} seed={1} />
        <Actor who={AMERICA} x={560} y={FRONT - 60} s={1.05} pose={t > KT ? (Math.floor((t - KT) * 2.5) % 2 ? "punch" : "punchL") : "cheer"} eyes={t > KT ? "angry" : "happy"} mouth={t > KT ? "teeth" : "grin"} t={t} seed={2} holdR={t > KT ? starHand : undefined} />
        <Actor who={STRANGE} x={860} y={FRONT - 60} s={1.05} pose="hips" eyes="happy" mouth="smile" t={t} seed={3} flip />
      </Cam>
      {tag(t, W.home + 0.2, "BACK HOME 🏠", 540, 300, "#fff", INK, -3, 74, KT)}
      {tag(t, KT, "KAMAR-TAJ TRAINING 🥋", 540, 300, "#FFA53A", INK, 3, 70)}
      {tag(t, KT + 0.8, "👍", 220, 900, "#fff", INK, -6, 70)}
      <Sfx at={at(W.home)} src={S("ding")} vol={0.3} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={at(KT + i * 0.4)} src={S(i % 2 ? "whooshtight" : "swish")} vol={0.25} />)}
    </AbsoluteFill>
  );
};

/* ── 24. Strange has one small problem: the Darkhold side effect: a third eye ── */
export const EyeM: React.FC = () => {
  const { t, at } = useOTm("eye");
  const TURN = W.eye - 0.3, EYE = W.eye + 0.1;
  const z = 1.2 + 1.5 * smooth(c01((t - TURN) / 0.5));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z} oy={t > TURN ? 1060 : 1450} ox={540}>
        <Street t={t} cam={t < TURN ? t * 40 : TURN * 40} />
        <Actor who={t > EYE ? STRANGE_EYE : STRANGE} x={540} y={FRONT - 60} s={1.1} pose={t > TURN ? "stand" : walking(t, 1.2)} eyes={t > EYE + 0.4 ? "shocked" : "normal"} mouth={t > EYE + 0.4 ? "o" : "smile"} t={t} seed={1} />
      </Cam>
      {tag(t, W.problem + 0.2, "ONE SMALL PROBLEM…", 540, 300, "#fff", INK, -3, 70, TURN)}
      {tag(t, W.sideEffect, "DARKHOLD SIDE EFFECT ⚠️", 540, 420, "#1E1418", "#FF8A9A", 3, 60, TURN)}
      {t > EYE && <div style={{ position: "absolute", top: 300, width: "100%", transform: `scale(${pop(t, EYE)}) rotate(-4deg)` }}><div style={{ ...big(130, "#C86AF2", 10) }}>THIRD EYE 👁️</div></div>}
      <Sfx at={at(W.problem)} src={S("tick")} vol={0.25} />
      <Sfx at={at(TURN)} src={S("whip")} vol={0.3} />
      <Sfx at={at(EYE)} src={S("sting")} vol={0.4} />
      <Sfx at={at(EYE + 0.4)} src={S("squeak")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 25. post-credit: Clea; an incursion; "come with me" ── */
export const CleaM: React.FC = () => {
  const { t, at } = useOTm("clea");
  const IN = W.clea, INC = W.incursion + 0.2, GO = W.comeWith + 0.6;
  const exit = smooth(c01((t - GO) / 1.0));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DarkDim t={t} />
      <Svg>
        <CrackSky t={t} k={c01((t - INC) / 0.6)} seed={7} />
        <Portal x={760} y={1100} r={200 * snap(c01((t - IN + 0.3) / 0.4))} t={t} rgb="170,110,255" dark />
      </Svg>
      <Cam z={1.1} oy={1450}>
        <Actor who={STRANGE_EYE} x={300 + 420 * exit} y={FRONT - 60} s={1.05 * (1 - 0.5 * exit)} pose={t > GO ? walking(t, 1.2) : t > INC ? "shrug" : "stand"} eyes={t > INC ? "side" : "shocked"} mouth={t > GO ? "smirk" : "o"} t={t} seed={1} opacity={1 - c01((t - GO - 0.8) / 0.3)} />
        {t > IN && <Actor who={CLEA} x={720} y={FRONT - 60} s={1.05 * pop(t, IN) * (1 - 0.4 * exit)} pose={t > GO - 0.5 ? "pointL" : "hips"} eyes="smug" mouth="smirk" t={t} seed={2} holdR={daggerHeld} flip opacity={1 - c01((t - GO - 0.8) / 0.3)} />}
      </Cam>
      {tag(t, W.postCredit + 0.1, "POST-CREDIT SCENE 🎬", 540, 300, "#fff", INK, -3, 70, IN)}
      {tag(t, IN + 0.2, "CLEA", 720, 860, "#C86AF2", "#fff", 4, 70, GO + 0.6)}
      {stamp(t, INC, "INCURSION ⚠️", 540, 420, "#E5333B", -6, 90)}
      {tag(t, GO, "\"COME WITH ME.\"", 540, 620, "#fff", INK, 3, 64)}
      <Sfx at={at(W.postCredit)} src={S("tapedown")} vol={0.3} />
      <Sfx at={at(IN)} src={S("magic")} vol={0.35} />
      <Sfx at={at(INC)} src={S("glitch")} vol={0.35} />
      <Sfx at={at(GO + 0.6)} src={S("whoosh")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 26. end card: favourite moment? comment, follow / subscribe ── */
export const EndCardM: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t, at } = useOTm("end");
  const FAV = W.favourite + 0.1, COMMENT = W.comment;
  return (
    <AbsoluteFill style={{ background: "#1A0E2E", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(540 820) rotate(${t * (i % 2 ? -12 : 15) + i * 30})`}>
            <circle r={180 + i * 110} fill="none" stroke={i % 2 ? "#3A2A5A" : "#5A2A2A"} strokeWidth={5} strokeDasharray={`${30 + i * 10} 18`} />
          </g>
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, W.recapDone)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 510, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.recapDone + 0.2)}) rotate(-3deg)` }}>
        <div style={{ ...big(96, "#fff", 8), lineHeight: 0.95 }}>
          MULTIVERSE OF MADNESS
          <br />
          <span style={{ color: "#FFA53A", fontSize: 120 }}>DONE ✓</span>
        </div>
      </div>
      {tag(t, FAV, "FAVOURITE MOMENT? 👁️", 540, 870, "#fff", INK, 3, 80)}
      <Svg>
        {[STRANGE, AMERICA, SCARLET, WONG, STRANGE_EYE].map((h, i) => {
          const k = pop(t, W.recapDone + 0.9 + i * 0.15);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${180 + i * 180} 1110) scale(${k})`}>
              <HeadIcon who={h} s={0.95} t={t} eyes={i === 2 ? "smug" : "happy"} mouth="smile" />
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
export { STAR, runeHand };
