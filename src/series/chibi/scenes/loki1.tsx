import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { LOKI } from "../cast";
import { CAP_Q, TONY_Q, ANT_Q } from "../castEG";
import { STONES, THANOS } from "../castIW";
import { LOKI_TVA, MINUTEMAN, MissMinutes, MOBIUS, TimeDoor, pruneStick, KIDLOKI, CLASSICLOKI, SYLVIE } from "../castLoki";
import { Bubble, Dust, Glow, PlaceTag } from "../fx";
import { AT } from "../lokiTimes";
import { cubeHeld, Cube, Svg } from "../props";
import { INK, type Eyes } from "../Puppet";
import { outC, pick, poseAt, smooth, snap, walk } from "../rig";
import { Cam, Penthouse } from "../sets";
import { Desk, Gobi, Timeline, TimeTheater, TVAOffice, TVA_AMBER } from "../setsLoki";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";

/** output-time clock for a shot: t = local + shot start; sfx(at) converts back */
export const useOT = (id: keyof typeof AT) => {
  const t = useT() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};
const bebas = (size: number, color = "#fff", stroke = 8): React.CSSProperties => ({ fontFamily: "Bebas Neue", fontSize: size, lineHeight: 0.9, color, WebkitTextStroke: `${stroke}px ${INK}`, paintOrder: "stroke", textShadow: `${stroke}px ${stroke}px 0 ${INK}`, letterSpacing: 4 });
export const Words: React.FC<{ t: number; at: number; until?: number; x: number; y: number; text: string; size?: number; color?: string; rot?: number }> = ({ t, at, until = 999, x, y, text, size = 90, color = "#fff", rot = -4 }) => {
  if (t < at || t > until + 0.2) return null;
  const k = snap(c01((t - at) / 0.25)) * (1 - c01((t - until) / 0.2));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(${rot}deg)`, whiteSpace: "nowrap", zIndex: 50, ...bebas(size, color, Math.max(5, size / 14)) }}>{text}</div>;
};

/* ── 1. Hook: 2012, the Tesseract slides to Loki, he vanishes; Gobi; "I am Loki of Asgard"; the TVA collects him ── */
export const HookLK: React.FC = () => {
  const { t, at } = useOT("hook");
  const GRAB = 3.4, ZAP = 4.3, CUT = 5.45, LAND = 5.75, IAM = 7.45, DOOR = 9.3, TAG = 10.3;
  const inGobi = t > CUT;
  const zap = c01((t - ZAP) / 0.35);
  const cubeX = t < GRAB ? 300 + 320 * smooth(c01((t - 1.6) / 1.6)) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!inGobi ? (
        <Cam z={1.2 + 0.1 * smooth(t / CUT)} oy={1420} x={shk(t, ZAP, 14)}>
          <Penthouse t={t} />
          <Actor who={TONY_Q} x={200} y={FRONT - 10} s={0.95} pose={t < 1.6 ? "stand" : "flail"} eyes={t > 1.6 ? "shocked" : "normal"} mouth={t > 1.6 ? "o" : "flat"} gaze={0.5} t={t} seed={1} />
          <Actor who={ANT_Q} x={330} y={FRONT + 70} s={0.75} pose={t < 1.6 ? "stand" : "surrender"} eyes={t > 1.6 ? "shocked" : "normal"} mouth="o" gaze={0.5} t={t} seed={2} />
          <Actor who={CAP_Q} x={140} y={FRONT + 120} s={0.9} pose={t > 2.0 ? "point" : "stand"} eyes={t > 2 ? "shocked" : "normal"} mouth="o" gaze={0.5} t={t} seed={3} />
          {t < GRAB + 0.05 && (
            <Svg>
              <Cube x={cubeX} y={FRONT - 30} s={0.7} t={t} />
            </Svg>
          )}
          <Actor who={LOKI} x={800} y={FRONT} s={1.05} pose={poseAt(t, [[0, { la: 20, le: -20, ra: 20, re: -20, ll: 6, lk: 0, rl: 6, rk: 0, lean: 0, dy: 0, ht: 10 }], [GRAB - 0.3, "crouch"], [GRAB + 0.3, "sceptreUp"]])} eyes={pick<Eyes>(t, [[0, "sad"], [2.2, "shocked"], [GRAB + 0.2, "smug"]])} mouth={t > GRAB + 0.2 ? "smirk" : "o"} gaze={-0.6} t={t} seed={4} holdR={t > GRAB ? cubeHeld : undefined} opacity={1 - zap} tint={t > ZAP - 0.2 ? "drop-shadow(0 0 30px rgba(90,190,255,0.9))" : undefined} />
          {zap > 0 && zap < 1 && <Glow x={800} y={FRONT - 180} r={160 + zap * 300} k={1 - zap} />}
          <Bubble t={t} at={GRAB + 0.3} until={ZAP} x={880} y={FRONT - 600} tx={830} ty={FRONT - 330} r={64} icon="cube" />
          <PlaceTag t={t} at={0.35} until={2.9} text="NEW YORK · 2012" x={540} y={330} />
        </Cam>
      ) : (
        <Cam z={1.28 - 0.05 * smooth(c01((t - CUT) / 5))} oy={1430} x={shk(t, LAND, 16)}>
          <Gobi t={t} />
          <Svg>
            <TimeDoor x={250} base={FRONT + 10} k={snap(c01((t - DOOR) / 0.35))} t={t} />
          </Svg>
          <Actor who={LOKI} x={640} y={t < LAND ? FRONT - 900 * (1 - c01((t - CUT) / (LAND - CUT))) : FRONT} s={1.1} pose={poseAt(t, [[CUT, "flail"], [LAND, "land"], [LAND + 0.7, "stand"], [IAM, "cheer"], [TAG - 0.1, "surrender"]], 0.25)} eyes={pick<Eyes>(t, [[CUT, "shocked"], [LAND + 0.7, "smug"], [DOOR + 0.2, "side"], [TAG, "shocked"]])} mouth={pick(t, [[CUT, "o"], [LAND + 0.7, "smirk"], [IAM, "grin"], [TAG, "o"]] as [number, "o" | "smirk" | "grin"][])} gaze={t > DOOR + 0.2 ? -0.6 : 0} t={t} seed={4} holdR={t < TAG ? cubeHeld : undefined} />
          <Dust t={t} at={LAND} x={640} y={FRONT} w={1.3} color="#EBC48E" />
          {t > DOOR + 0.25 && <Actor who={MINUTEMAN} x={250 + 180 * outC(c01((t - DOOR - 0.25) / 0.6))} y={FRONT + 6} s={1.0} pose={t < TAG - 0.15 ? { ...POSE_WALK, ...walk(t, 1.2, 0.8) } : "point"} eyes="angry" mouth="flat" gaze={0.5} t={t} seed={5} holdR={pruneStick(t > TAG - 0.2 && t < TAG + 0.3 ? 1 : 0)} />}
          {t > TAG && t < TAG + 0.25 && <Glow x={640} y={FRONT - 180} r={180} color="255,178,74" />}
          <Bubble t={t} at={IAM} until={DOOR + 0.1} x={760} y={FRONT - 640} tx={680} ty={FRONT - 360} r={110}>
            <text x={0} y={-12} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={INK}>I AM LOKI</text>
            <text x={0} y={34} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={INK}>OF ASGARD!</text>
          </Bubble>
          <PlaceTag t={t} at={CUT + 0.25} until={IAM - 0.1} text="GOBI DESERT" x={540} y={330} />
          <Words t={t} at={TAG + 0.05} x={540} y={430} text="ARRESTED." size={100} color="#FFB24A" />
        </Cam>
      )}
      <FlashW t={t} at={ZAP} len={0.5} color="170,220,255" />
      <Sfx at={at(1.6)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(GRAB)} src={S("snatch")} vol={0.4} />
      <Sfx at={at(ZAP)} src={S("zap")} vol={0.45} />
      <Sfx at={at(CUT)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(LAND)} src={S("land")} vol={0.45} />
      <Sfx at={at(DOOR)} src={S("magic")} vol={0.35} />
      <Sfx at={at(TAG)} src={S("zap")} vol={0.35} />
    </AbsoluteFill>
  );
};
const POSE_WALK = { la: 10, le: 4, ra: 10, re: 4, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 0 };

/* ── 2. Title: LOKI · season 1 · 6 episodes in 90 seconds *almost ── */
export const TitleLK: React.FC = () => {
  const { t: T, at } = useOT("title");
  const t = T - AT.title;
  const ALMOST = 14.05 - AT.title;
  const slam = c01((t - 0.12) / 0.22);
  const k = 2.2 - 1.2 * outC(slam);
  const heads = [LOKI, SYLVIE, MOBIUS, CLASSICLOKI, KIDLOKI];
  return (
    <AbsoluteFill style={{ background: "#2E2014", overflow: "hidden", transform: `translate(${shk(t, 0.34, 16)}px, ${shk(t, 0.34, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,900 L1600,860 L1600,940 Z" fill="#4A3420" transform={`rotate(${i * 20 + t * 14} 540 900)`} />
        ))}
        <Timeline x0={-40} x1={1120} y={1160} t={t} many={0.25 + 0.1 * Math.sin(t * 2)} />
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", transform: `scale(${k}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ ...bebas(300, "#3FA052", 12), letterSpacing: 16 }}>LOKI</div>
          <div style={{ ...bebas(110, TVA_AMBER, 8), marginTop: 10 }}>SEASON 1</div>
        </div>
      )}
      {t > 0.7 && (
        <div style={{ position: "absolute", left: 540, top: 900, transform: `translate(-50%,0) scale(${snap(c01((t - 0.7) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 72, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          6 EPISODES · IN 90 SECONDS*
        </div>
      )}
      {t > ALMOST && (
        <div style={{ position: "absolute", left: 800, top: 990, transform: `translate(-50%,0) scale(${snap(c01((t - ALMOST) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 58, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      <Svg>
        {heads.map((h, i) => {
          const kk = snap(c01((t - 1.2 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${170 + i * 185} 1330) scale(${kk})`}>
              <HeadIcon who={h} s={0.95} t={t} eyes={i === 0 ? "smug" : "normal"} mouth={i === 0 ? "smirk" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <Sfx at={0.1} src={S("whip")} vol={0.4} />
      <Sfx at={0.32} src={S("punch")} vol={0.5} />
      <Sfx at={0.7} src={S("popin")} vol={0.4} />
      <Sfx at={ALMOST - 0.25} src={S("slidedown")} vol={0.5} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={1.2 + i * 0.1} src={S(i % 2 ? "pop" : "bloop")} vol={0.25} />
      ))}
      {at(0) > 99 && null}
    </AbsoluteFill>
  );
};

/* ── 3. The TVA: time police; powers don't work; Infinity Stones as paperweights; crime = being alive ── */
export const TvaLK: React.FC = () => {
  const { t, at } = useOT("tva");
  const SIGN = 15.3, POLICE = 17.4, MAGIC = 19.4, FIZZ = 20.2, STONES_AT = 21.3, CRIME = 23.85, ALIVE = 25.1;
  const drawer = snap(c01((t - STONES_AT) / 0.4));
  const z = t < STONES_AT ? 1.3 + 0.05 * smooth(c01((t - SIGN) / 4)) : 1.5;
  const ox = t < STONES_AT ? 540 : 360;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z} ox={ox} oy={1450} x={shk(t, FIZZ, 8)}>
        <TVAOffice t={t} />
        <Svg>
          <Desk x={300} y={FRONT + 20} s={1.15} open={drawer} t={t} />
          {/* stones on the papers */}
          {drawer > 0 &&
            STONES.map((c, i) => (
              <g key={i} transform={`translate(${170 + i * 30} ${FRONT - 175 - Math.max(0, 40 - (t - STONES_AT - i * 0.08) * 200)})`} opacity={c01((t - STONES_AT - i * 0.08) / 0.1)}>
                <rect x={-14} y={-6} width={26} height={8} fill="#F2EDE2" stroke={INK} strokeWidth={2} />
                <circle cx={0} cy={-12} r={11} fill={c} stroke={INK} strokeWidth={3} />
                <circle cx={-3} cy={-15} r={3} fill="#fff" opacity={0.8} />
              </g>
            ))}
        </Svg>
        <Actor who={MOBIUS} x={160} y={FRONT - 10} s={0.85} pose={t > STONES_AT + 0.2 ? "shrug" : "cross"} eyes={t > STONES_AT + 0.2 ? "happy" : "normal"} mouth={t > STONES_AT + 0.2 ? "grin" : "smile"} gaze={0.5} t={t} seed={1} />
        <Actor who={LOKI_TVA} x={720} y={FRONT + 40} s={1.15} pose={poseAt(t, [[0, "cross"], [MAGIC, "sceptreUp"], [FIZZ + 0.15, "shrug"], [STONES_AT + 0.1, "surrender"], [CRIME + 0.3, "cross"]])} eyes={pick<Eyes>(t, [[0, "side"], [MAGIC, "angry"], [FIZZ + 0.1, "dizzy"], [STONES_AT + 0.1, "shocked"], [ALIVE, "angry"]])} mouth={pick(t, [[0, "flat"], [MAGIC, "teeth"], [FIZZ + 0.1, "wavy"], [STONES_AT + 0.1, "o"], [ALIVE, "frown"]] as [number, "flat" | "teeth" | "wavy" | "o" | "frown"][])} gaze={-0.5} t={t} seed={2} />
        {t > MAGIC && t < FIZZ && <Glow x={830} y={FRONT - 430} r={90 + 40 * Math.sin(t * 30)} color="80,220,120" />}
        {t > FIZZ && t < FIZZ + 0.8 && (
          <Svg>
            {[0, 1, 2].map((i) => <circle key={i} cx={830 + i * 18} cy={FRONT - 440 - (t - FIZZ) * 160 - i * 30} r={10 - i * 2} fill="#9A9A9A" opacity={1 - (t - FIZZ) / 0.8} />)}
          </Svg>
        )}
        <Actor who={MINUTEMAN} x={960} y={FRONT - 40} s={0.8} pose="cross" eyes="angry" mouth="flat" gaze={-0.5} t={t} seed={3} holdR={pruneStick(0)} />
        <Bubble t={t} at={CRIME} until={ALIVE - 0.05} x={640} y={FRONT - 640} tx={700} ty={FRONT - 380} r={70} icon="?" />
      </Cam>
      <Words t={t} at={SIGN} until={POLICE - 0.1} x={540} y={420} text="TIME VARIANCE AUTHORITY" size={78} color={TVA_AMBER} />
      <Words t={t} at={POLICE} until={MAGIC - 0.1} x={540} y={420} text="🚨 TIME POLICE 🚨" size={86} color="#fff" rot={3} />
      {t > ALIVE && (
        <div style={{ position: "absolute", left: 540, top: 520, transform: `translate(-50%,-50%) scale(${snap(c01((t - ALIVE) / 0.25))}) rotate(-6deg)`, border: `8px solid #C8303A`, borderRadius: 12, padding: "6px 30px 0", color: "#C8303A", fontFamily: "Bebas Neue", fontSize: 84, background: "rgba(255,245,230,0.92)", whiteSpace: "nowrap", zIndex: 50 }}>
          CRIME: BEING ALIVE
        </div>
      )}
      <Sfx at={at(SIGN)} src={S("popin")} vol={0.35} />
      <Sfx at={at(POLICE)} src={S("pop")} vol={0.3} />
      <Sfx at={at(MAGIC)} src={S("magic")} vol={0.3} />
      <Sfx at={at(FIZZ)} src={S("wahwah")} vol={0.35} />
      <Sfx at={at(STONES_AT)} src={S("zipdown")} vol={0.3} />
      <Sfx at={at(ALIVE)} src={S("punch")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 4. Miss Minutes explains: the Sacred Timeline, a branch = variant, then prune / delete ── */
export const MinutesLK: React.FC = () => {
  const { t, at } = useOT("minutes");
  const HI = 28.7, LINE = 29.7, BRANCH = 31.0, VAR = 31.75, PRUNE = 32.75, DEL = 33.35;
  const branch = outC(c01((t - BRANCH) / 0.6)) * (1 - c01((t - PRUNE - 0.1) / 0.25));
  const cut = t > PRUNE;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <TimeTheater t={t}>
        <AbsoluteFill style={{ background: "#1E3A2A" }}>
          <svg width={912} height={612} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={i * 80} x2={912} y2={i * 80} stroke="#2E5A3E" strokeWidth={2} />)}
            {t < LINE ? (
              <MissMinutes x={456} y={300} s={1.6} t={t} wave={t > HI ? 1 : 0} wink={t > HI + 0.4 && t < HI + 0.7} />
            ) : (
              <>
                <Timeline x0={40} x1={872} y={380} t={t} branch={branch} bx={420} red={t > VAR ? 1 : 0} />
                <MissMinutes x={140} y={160} s={0.7} t={t} wave={t > PRUNE ? 1 : 0.3} />
                {t > VAR && branch > 0.3 && <text x={720} y={200} textAnchor="middle" fontFamily="Bebas Neue" fontSize={60} fill="#FF4A4A" stroke={INK} strokeWidth={3}>VARIANT!</text>}
                {cut && t < PRUNE + 0.4 && <circle cx={580} cy={300} r={40 + (t - PRUNE) * 400} fill="#FFB24A" opacity={1 - (t - PRUNE) / 0.4} />}
              </>
            )}
          </svg>
        </AbsoluteFill>
      </TimeTheater>
      <Actor who={LOKI_TVA} x={830} y={1880} s={1.45} pose={t > PRUNE ? "surrender" : "cross"} eyes={pick<Eyes>(t, [[0, "side"], [HI, "normal"], [VAR, "shocked"], [DEL, "sad"]])} mouth={t > VAR ? "o" : "flat"} gaze={-0.3} t={t} seed={1} />
      <Words t={t} at={26.4} until={HI - 0.05} x={540} y={1140} text="A CARTOON CLOCK?!" size={76} rot={-3} />
      <Words t={t} at={HI} until={LINE - 0.05} x={540} y={240} text="MISS MINUTES" size={92} color="#FFB24A" />
      <Words t={t} at={LINE} until={VAR - 0.05} x={540} y={240} text="SACRED TIMELINE" size={92} color="#7FE38A" />
      {t > DEL && (
        <div style={{ position: "absolute", left: 300, top: 1140, transform: `translate(-50%,-50%) scale(${snap(c01((t - DEL) / 0.25))}) rotate(-4deg)`, background: "#C8303A", color: "#fff", border: `6px solid ${INK}`, borderRadius: 12, padding: "4px 26px 0", fontFamily: "Bebas Neue", fontSize: 76, boxShadow: `6px 6px 0 ${INK}`, zIndex: 50 }}>
          DELETE ✓
        </div>
      )}
      <Sfx at={at(26.3)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(HI)} src={S("ding")} vol={0.25} />
      <Sfx at={at(LINE)} src={S("swish")} vol={0.3} />
      <Sfx at={at(VAR)} src={S("sting")} vol={0.3} />
      <Sfx at={at(PRUNE)} src={S("zap")} vol={0.4} />
      <Sfx at={at(DEL)} src={S("pop")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 5. Loki sees his own future (quiet): mother's death, his death at Thanos's hand; the god of mischief cries ── */
export const FutureLK: React.FC = () => {
  const { t, at } = useOT("future");
  const MOM = 36.85, THAN = 37.95, CRY = 40.0;
  const scr = t < MOM ? 0 : t < THAN ? 1 : 2;
  const push = 0.5 * smooth(c01((t - CRY) / 1.4));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={t > MOM ? 0.35 : 0}>
        <Cam z={1 + 0.5 * push} ox={790} oy={1620}>
          <TimeTheater t={t} glow={scr === 2 ? "150,80,220" : "255,178,74"}>
            <AbsoluteFill style={{ background: scr === 0 ? "#2A2418" : scr === 1 ? "#3A3428" : "#24183A" }}>
              <svg width={912} height={612} style={{ position: "absolute", inset: 0 }}>
                {scr === 0 && (
                  <>
                    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={60 + i * 170} y={80} width={120} height={440} fill="#4A3E2A" opacity={0.5} />)}
                    <text x={456} y={330} textAnchor="middle" fontFamily="Bebas Neue" fontSize={90} fill="#FFB24A" opacity={0.85}>LOKI: THE FUTURE</text>
                  </>
                )}
                {scr === 1 && (
                  <g opacity={c01((t - MOM) / 0.3)}>
                    {/* mother: a soft silhouette fading to light */}
                    <circle cx={456} cy={210} r={70} fill="#1E1B28" opacity={0.85 - 0.5 * c01((t - MOM - 0.4) / 0.6)} />
                    <path d="M356,560 Q376,300 456,290 Q536,300 556,560 Z" fill="#1E1B28" opacity={0.85 - 0.5 * c01((t - MOM - 0.4) / 0.6)} />
                    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={420 + (i % 4) * 24 + (t - MOM) * 40} cy={300 - (t - MOM) * 120 - Math.floor(i / 4) * 30} r={5} fill="#FFE2A0" opacity={c01((t - MOM - 0.3) / 0.3)} />)}
                  </g>
                )}
                {scr === 2 && (
                  <g opacity={c01((t - THAN) / 0.3)} transform="translate(456 560) scale(0.95) translate(-456 -560)">
                    <svg x={0} y={0} width={912} height={612} viewBox="200 900 680 520">
                      <Actor who={THANOS} x={420} y={1400} s={1.05} pose={{ la: 10, le: 4, ra: 130, re: -10, ll: 8, lk: 0, rl: 8, rk: 0, lean: 3, dy: 0, ht: -4 }} eyes="angry" mouth="flat" gaze={0.5} t={t} seed={7} tint="brightness(0.25)" shadow={false} />
                      <Actor who={LOKI} x={690} y={1300 - 40 * c01((t - THAN) / 0.6)} s={0.95} pose="flail" eyes="shocked" mouth="o" gaze={-0.5} t={t} seed={8} tint="brightness(0.25)" shadow={false} />
                    </svg>
                  </g>
                )}
              </svg>
            </AbsoluteFill>
          </TimeTheater>
          <Actor who={LOKI_TVA} x={800} y={1880} s={1.45} pose={t > CRY ? { la: 20, le: -20, ra: 30, re: -150, ll: 6, lk: 0, rl: 6, rk: 0, lean: 0, dy: 6, ht: 12 } : t > MOM ? "surrender" : "cross"} eyes={pick<Eyes>(t, [[0, "side"], [MOM, "shocked"], [CRY, "sad"]])} mouth={t > CRY ? "wavy" : t > MOM ? "o" : "flat"} gaze={-0.4} t={t} seed={1} />
          {t > CRY + 0.3 && (
            <Svg>
              <path d={`M${775},${1880 - 370 + Math.min(110, (t - CRY - 0.3) * 80)} q-8,14 0,22 q8,-8 0,-22 Z`} fill="#8FD8FF" stroke={INK} strokeWidth={3} />
            </Svg>
          )}
        </Cam>
      </Grade>
      <Words t={t} at={MOM} until={THAN - 0.05} x={540} y={1150} text="MOTHER." size={80} color="#E8E2D6" rot={0} />
      <Words t={t} at={THAN} until={CRY - 0.05} x={540} y={1150} text="THANOS." size={80} color="#B89AE8" rot={0} />
      <Sfx at={at(MOM)} src={S("sting")} vol={0.25} />
      <Sfx at={at(THAN)} src={S("rumble")} vol={0.3} />
    </AbsoluteFill>
  );
};
