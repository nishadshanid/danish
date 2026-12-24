import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { BOB, BUCKY, GHOST, RED_GUARDIAN, remoteHeld, SENTRY, STAR_Y, VALENTINA, VOID, VOID_C, WALKER, YELENA } from "../castTB";
import { Bubble, Glow } from "../fx";
import { Portal, Svg } from "../props";
import { INK } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam } from "../sets";
import { DarkCity, MindSpace, Office, Press } from "../setsTB";
import { W } from "../tbTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";
import { useOTt } from "./tbA";

const TEAM6 = [YELENA, BUCKY, RED_GUARDIAN, GHOST, WALKER, BOB];

/* ── 18. Bob becomes Sentry… Valentina tries to control him → he turns into the Void ── */
export const ControlT: React.FC = () => {
  const { t, at } = useOTt("control");
  const PRESS = W.ctrl + 0.4, TURN = W.toVoid;
  const v = c01((t - TURN) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450} x={shk(t, TURN, 14)}>
        <Office t={t} />
        <Actor who={VALENTINA} x={250} y={FRONT - 60} s={1.0} pose={t > TURN + 0.3 ? "surrender" : "point"} eyes={t > TURN + 0.3 ? "shocked" : "smug"} mouth={t > TURN + 0.3 ? "o" : "smirk"} t={t} seed={3} holdR={t < TURN + 0.3 ? remoteHeld : undefined} />
        {v < 1 && <Actor who={SENTRY} x={760} y={FRONT - 60} s={1.05} pose={t > PRESS ? "flail" : "hips"} eyes={t > PRESS ? "dizzy" : "smug"} mouth={t > PRESS ? "wavy" : "smile"} t={t} seed={7} flip opacity={1 - v} />}
        {v > 0 && <Actor who={VOID} x={760} y={FRONT - 60} s={1.1} pose="roar" eyes="glow" mouth="flat" t={t} seed={9} flip opacity={v} />}
      </Cam>
      {t > PRESS && t < TURN && (
        <Svg>
          {[0, 1, 2].map((i) => <path key={i} d={`M${330 + i * 30},${820 - i * 20} q120,-60 300,0`} fill="none" stroke="#5AE87A" strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-t * 120} opacity={0.8} />)}
        </Svg>
      )}
      {tag(t, W.sentryOn, "BOB → SENTRY ☀️", 540, 320, "#F2C040", INK, -3, 72, W.ctrl)}
      {tag(t, W.ctrl, "CONTROL 🎮", 540, 320, "#2A2A34", "#fff", 3, 80, TURN)}
      {tag(t, TURN + 0.2, "OOPS… VOID ⚫", 540, 320, VOID_C, "#fff", -3, 84)}
      <Sfx at={at(W.sentryOn)} src={S("sparkle")} vol={0.3} />
      <Sfx at={at(PRESS)} src={S("blip")} vol={0.35} />
      <Sfx at={at(PRESS + 0.2)} src={S("glitch")} vol={0.3} />
      <Sfx at={at(TURN)} src={S("roar")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 19. now all of New York is a nightmare ── */
export const NightmareT: React.FC = () => {
  const { t, at } = useOTt("nightmare");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.0 + 0.05 * c01((t - W.nightmare) / 2)} oy={1450}>
        <DarkCity t={t} dark={0.5 + 0.5 * c01((t - W.nightmare) / 0.8)} />
        <Svg>
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={70 + i * 110} y={1200 - 60 * Math.abs(Math.sin(i * 1.7))} width={34} height={70} rx={14} fill={VOID_C} opacity={0.5 + 0.5 * c01((t - W.nightmare - i * 0.12) / 0.3)} />
          ))}
        </Svg>
      </Cam>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,${0.6 * c01((t - W.nightmare) / 1)}) 80%)` }} />
      {t > W.nightmare + 0.2 && (
        <div style={{ position: "absolute", top: 700, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.nightmare + 0.2)}) rotate(-3deg)` }}>
          <div style={{ ...big(110, "#fff", 9), lineHeight: 0.95 }}>
            NEW YORK:
            <br />
            <span style={{ color: "#9A8AE8" }}>NIGHTMARE MODE 🌑</span>
          </div>
        </div>
      )}
      <Sfx at={at(W.nightmare)} src={S("rumble")} vol={0.35} />
      <Sfx at={at(W.nightmare + 0.2)} src={S("sting")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 20. one way to beat him: go into Bob's darkness and save him ── */
export const OneWayT: React.FC = () => {
  const { t, at } = useOTt("oneway");
  const JUMP = W.inside + 0.4;
  const j = smooth(c01((t - JUMP) / 0.9));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450}>
        <DarkCity t={t} dark={0.85} />
        <Svg>
          <Portal x={540} y={900} r={260 * c01((t - W.inside) / 0.5)} t={t} rgb="40,30,60" dark />
        </Svg>
        {[YELENA, BUCKY, RED_GUARDIAN, WALKER, GHOST].map((w, i) => {
          const x0 = 140 + i * 200;
          const d = c01(j * 1.3 - i * 0.08);
          return <Actor key={i} who={w} x={x0 + (540 - x0) * d} y={FRONT - 60 - 360 * d} s={0.8 * (1 - 0.7 * d)} pose={t > JUMP ? "fly" : "cheer"} eyes="angry" mouth="teeth" t={t} seed={i} opacity={(w === GHOST ? 0.75 : 1) * (1 - c01(d * 1.4 - 0.4))} />;
        })}
      </Cam>
      {tag(t, W.oneway + 0.2, "ONLY ONE WAY ☝️", 540, 320, "#fff", INK, -3, 76, W.inside)}
      {tag(t, W.inside, "GO INSIDE BOB'S DARKNESS 🌀", 540, 320, VOID_C, "#fff", 3, 62)}
      <Sfx at={at(W.oneway)} src={S("tick")} vol={0.3} />
      <Sfx at={at(W.inside)} src={S("magic")} vol={0.3} />
      <Sfx at={at(JUMP)} src={S("slidedown")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 21. into Bob's mind; Yelena talks to him, helps him accept his past and pain ── */
export const MindT: React.FC = () => {
  const { t, at } = useOTt("mind");
  const TALK = W.talk, ACC = W.accept;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450}>
        <MindSpace t={t} light={0.4 * c01((t - ACC) / 2)} />
        <Actor who={YELENA} x={360} y={FRONT - 60} s={1.0} pose={t > ACC ? "hug" : t > TALK ? "wave" : walking(t, 0.9)} eyes={t > ACC ? "happy" : "sad"} mouth={t > TALK ? "smile" : "flat"} t={t} seed={1} />
        <Actor who={BOB} x={720} y={FRONT - 30} s={0.8} pose={t > ACC + 0.6 ? "stand" : "kneel"} eyes={t > ACC + 0.6 ? "happy" : "sad"} mouth={t > ACC + 0.6 ? "smile" : "wavy"} t={t} seed={7} flip />
      </Cam>
      {tag(t, W.mind + 0.2, "INSIDE BOB'S MIND 🧠", 540, 320, "#3A3A50", "#fff", -3, 70)}
      <Bubble t={t} at={TALK + 0.2} until={ACC} x={430} y={760} tx={380} ty={1000} icon="!" />
      <Bubble t={t} at={ACC + 0.2} x={540} y={720} tx={600} ty={980}>
        <text x={0} y={22} fontSize={70} textAnchor="middle">❤️</text>
      </Bubble>
      {tag(t, ACC + 0.4, "PAST + PAIN = OK 🫂", 540, 460, "#fff", INK, 3, 62)}
      <Sfx at={at(W.mind)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(TALK + 0.2)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(ACC + 0.2)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 22. Bob comes back from the Void ── */
export const BackT: React.FC = () => {
  const { t, at } = useOTt("back");
  const B = W.back + 0.3;
  const k = c01((t - B) / 0.6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1450}>
        <DarkCity t={t} dark={0.9 * (1 - k)} />
        <Glow x={540} y={1000} r={500} color="255,236,180" k={k * (1 - c01((t - B - 1) / 1))} />
        {TEAM6.map((w, i) => (
          <Actor key={i} who={w} x={i === 5 ? 540 : 110 + (i < 3 ? i : i + 1) * 145} y={FRONT - 60} s={i === 5 ? 0.95 : 0.75} pose={t > B + 0.4 ? (i === 5 ? "hug" : "cheer") : "stand"} eyes={t > B ? "happy" : "closed"} mouth={t > B ? "grin" : "flat"} t={t} seed={i} opacity={w === GHOST ? 0.75 : 1} />
        ))}
      </Cam>
      <FlashW t={t} at={B} len={0.35} k={0.7} color="#FFF6DA" />
      {tag(t, B + 0.4, "BOB IS BACK ✓", 540, 340, "#7FE38A", INK, -3, 90)}
      <Sfx at={at(B)} src={S("magic")} vol={0.3} />
      <Sfx at={at(B + 0.4)} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 23. but it's not over: Valentina's plans come out; arrest looms ── */
export const ExposedT: React.FC = () => {
  const { t, at } = useOTt("exposed");
  const P = W.plans, A = W.arrest;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1450} x={shk(t, A, 6)}>
        <Press t={t} />
        <Svg>
          <rect x={380} y={1080} width={320} height={300} fill="#5A3A2A" stroke={INK} strokeWidth={6} />
          <circle cx={540} cy={1180} r={40} fill={STAR_Y} stroke={INK} strokeWidth={4} />
        </Svg>
        <Actor who={VALENTINA} x={540} y={FRONT - 250} s={0.95} pose={t > A ? "surrender" : t > P ? "shrug" : "hips"} eyes={t > P ? "shocked" : "smug"} mouth={t > A ? "teeth" : t > P ? "o" : "smirk"} t={t} seed={3} />
        <Svg>
          {t > P && Array.from({ length: 8 }, (_, i) => {
            const p = (t - P - i * 0.12) * 0.7;
            if (p < 0) return null;
            return <rect key={i} x={540 + (i % 2 ? 1 : -1) * (60 + p * 600 * (0.5 + (i % 4) * 0.2))} y={900 - p * 500 + p * p * 700} width={70} height={90} fill="#F2EEE4" stroke={INK} strokeWidth={3} transform={`rotate(${p * 300 * (i % 2 ? 1 : -1)} ${540 + (i % 2 ? 1 : -1) * (60 + p * 400)} ${900})`} />;
          })}
          {t > A && [0, 1].map((i) => <circle key={i} cx={510 + i * 70} cy={950 + ((t - A) * 200 + i * 40) % 120} r={9} fill="#7AC8F2" />)}
        </Svg>
      </Cam>
      {tag(t, W.notOver, "STORY NOT OVER… 👀", 540, 320, "#fff", INK, -3, 70, P)}
      {tag(t, P + 0.1, "PLANS EXPOSED 📂", 540, 320, "#E5333B", "#fff", 3, 76, A)}
      {stamp(t, A + 0.2, "ARREST? 🚨", 540, 440, "#E5333B", -8, 96)}
      <Sfx at={at(W.notOver)} src={S("tick")} vol={0.3} />
      <Sfx at={at(P)} src={S("paper")} vol={0.4} />
      <Sfx at={at(A + 0.2)} src={S("knock")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 24. Valentina announces them all as a brand-new team ── */
const NAMES: [number, string][] = [[W.yel, "YELENA"], [W.bucky2, "BUCKY"], [W.red2, "RED GUARDIAN"], [W.ghost2, "GHOST"], [W.walker2, "JOHN WALKER"], [W.bob2, "BOB"]];
export const AnnounceT: React.FC = () => {
  const { t, at } = useOTt("announce");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450}>
        <Press t={t} />
        <Actor who={VALENTINA} x={540} y={FRONT - 250} s={0.75} pose={t > W.announce + 0.3 ? "cheer" : "point"} eyes="smug" mouth="grin" t={t} seed={3} />
        <Svg>
          <rect x={420} y={1150} width={240} height={150} fill="#5A3A2A" stroke={INK} strokeWidth={6} />
          <circle cx={540} cy={1220} r={30} fill={STAR_Y} stroke={INK} strokeWidth={4} />
        </Svg>
        {TEAM6.map((w, i) => {
          const k = pop(t, NAMES[i][0]);
          return k > 0 ? <Actor key={i} who={w} x={130 + i * 164} y={FRONT - 20} s={0.7 * k} pose={i === 2 ? "cheer" : i === 5 ? "wave" : "stand"} eyes={i === 0 ? "side" : "shocked"} mouth={i === 2 ? "grin" : "o"} t={t} seed={i} opacity={w === GHOST ? 0.75 : 1} /> : null;
        })}
      </Cam>
      {Array.from({ length: 5 }, (_, i) => <FlashW key={i} t={t} at={W.announce + 0.4 + i * 0.9} len={0.12} k={0.35} color="#fff" />)}
      {tag(t, W.announce + 0.2, "NEW TEAM! 📸", 540, 320, "#fff", INK, -3, 84)}
      {NAMES.map(([a, n], i) => (t > a ? <React.Fragment key={i}>{tag(t, a, n, 130 + i * 164, i % 2 ? 1330 : 1270, "#24345E", "#fff", i % 2 ? 4 : -4, 40)}</React.Fragment> : null))}
      {Array.from({ length: 5 }, (_, i) => <Sfx key={`f${i}`} at={at(W.announce + 0.4 + i * 0.9)} src={S("shutter")} vol={0.2} />)}
      {NAMES.map(([a], i) => <Sfx key={i} at={at(a)} src={S(["popin", "plop", "boing", "glitch", "clang", "squeak"][i])} vol={0.22} />)}
    </AbsoluteFill>
  );
};

/* ── 25. the team needs a name… "The New Avengers" ── */
export const NameT: React.FC = () => {
  const { t, at } = useOTt("name");
  const NA = W.newAvengers;
  const unroll = smooth(c01((t - NA) / 0.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05} oy={1450}>
        <Press t={t} />
        {TEAM6.map((w, i) => (
          <Actor key={i} who={w} x={130 + i * 164} y={FRONT - 20} s={0.7} pose={t > NA + 0.6 ? (i === 2 ? "cheer" : "surrender") : "think"} eyes={t > NA + 0.6 ? (i === 2 ? "happy" : "shocked") : "side"} mouth={t > NA + 0.6 ? (i === 2 ? "grin" : "o") : "flat"} t={t} seed={i} opacity={w === GHOST ? 0.75 : 1} />
        ))}
      </Cam>
      {tag(t, W.needName + 0.1, "TEAM NAME…? 🤔", 540, 320, "#fff", INK, -3, 80, NA)}
      {unroll > 0 && (
        <div style={{ position: "absolute", left: 90, top: 560, width: 900, height: 330 * unroll, overflow: "hidden", background: "#24345E", border: `8px solid ${INK}`, borderRadius: 10, boxShadow: `10px 10px 0 ${INK}` }}>
          <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", ...big(118, "#fff", 8), lineHeight: 0.95 }}>
            THE NEW
            <br />
            <span style={{ color: STAR_Y }}>AVENGERS*</span>
          </div>
        </div>
      )}
      {t > NA + 0.9 && (
        <div style={{ position: "absolute", left: 540, top: 950, transform: `translate(-50%,0) scale(${snap(c01((t - NA - 0.9) / 0.3))}) rotate(-4deg)`, background: "#fff", border: `5px solid ${INK}`, borderRadius: 12, padding: "4px 24px 0", fontFamily: "Bebas Neue", fontSize: 58, color: INK, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          THUNDERBOLTS<span style={{ color: "#E5333B" }}>*</span> = THE NEW AVENGERS
        </div>
      )}
      <Sfx at={at(W.needName)} src={S("tick")} vol={0.3} />
      <Sfx at={at(NA)} src={S("zipdown")} vol={0.35} />
      <Sfx at={at(NA + 0.6)} src={S("cinehit")} vol={0.3} />
      <Sfx at={at(NA + 0.9)} src={S("paper")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 26. end card: recap done, favourite moment, comment, follow/subscribe ── */
export const EndCardT: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t, at } = useOTt("end");
  const FAV = W.favourite + 0.1, COMMENT = W.comment;
  return (
    <AbsoluteFill style={{ background: "#14141A", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(540 820) rotate(${t * (i % 2 ? -12 : 15) + i * 30})`}>
            <circle r={180 + i * 110} fill="none" stroke={i % 2 ? "#2A2A3A" : "#3A3420"} strokeWidth={5} strokeDasharray={`${30 + i * 10} 18`} />
          </g>
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, W.recapDone)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 510, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.recapDone + 0.2)}) rotate(-3deg)` }}>
        <div style={{ ...big(110, "#fff", 8), lineHeight: 0.95 }}>
          THUNDERBOLTS<span style={{ color: STAR_Y }}>*</span>
          <br />
          <span style={{ color: STAR_Y, fontSize: 120 }}>DONE ✓</span>
        </div>
      </div>
      {tag(t, FAV, "FAVOURITE MOMENT? ⭐", 540, 870, "#fff", INK, 3, 80)}
      <Svg>
        {[YELENA, BUCKY, RED_GUARDIAN, GHOST, WALKER, SENTRY].map((h, i) => {
          const k = pop(t, W.recapDone + 0.9 + i * 0.15);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${145 + i * 158} 1110) scale(${k})`}>
              <HeadIcon who={h} s={0.85} t={t} eyes={i === 2 ? "smug" : "happy"} mouth="smile" />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - COMMENT) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1320} platform={platform} />
      <Sfx at={at(W.recapDone)} src={S("plop")} vol={0.35} />
      <Sfx at={at(W.recapDone + 0.2)} src={S("punch")} vol={0.3} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={at(W.recapDone + 0.9 + i * 0.15)} src={S(["blip", "marimba", "tick", "plop", "blip", "marimba"][i])} vol={0.22} />)}
      <Sfx at={at(FAV)} src={S("paper")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
