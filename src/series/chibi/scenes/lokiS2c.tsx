import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { HWR, LOKI_TVA, MOBIUS, SYLVIE, TimeDoor } from "../castLoki";
import { B15, B15_DENTIST, DON, JetSki, LOKI_GOD, OB, OB_AUTHOR } from "../castLoki2";
import { Bubble, Burst, Glow } from "../fx";
import { Svg } from "../props";
import { INK, type Eyes, type HeldProp, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth } from "../rig";
import { Cam, GY } from "../sets";
import { Timeline, TVAOffice } from "../setsLoki";
import { Loom, LOOM_GOLD, LOOM_GREEN, LoomSet, StarSpace, Threads, Throne, TimeTree } from "../setsLoki2";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { Words } from "./loki1";
import { big, pop, SIT, tag, useOT2, walking } from "./lokiS2a";
import { MOCK_END } from "../lokiTimes2";

const toothbrush: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-20)`}>
    <rect x={-8} y={-150} width={16} height={160} rx={6} fill="#5AC8FF" stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-190} width={32} height={46} rx={6} fill="#F2F2F2" stroke={INK} strokeWidth={4} />
  </g>
);
const book: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 20})`}>
    <rect x={-40} y={-56} width={80} height={100} rx={4} fill="#3A2A6A" stroke={INK} strokeWidth={4} />
    <text x={0} y={-6} textAnchor="middle" fontFamily="Bebas Neue" fontSize={26} fill={LOOM_GOLD}>SCI-FI</text>
    <circle cx={0} cy={22} r={10} fill="#5AC8FF" />
  </g>
);
const notepad: HeldProp = ({ x, y }) => (
  <g transform={`translate(${x} ${y - 10})`}>
    <rect x={-30} y={-40} width={60} height={76} rx={4} fill="#F2E6C8" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-20} y1={-24 + i * 16} x2={20} y2={-24 + i * 16} stroke="#8A8A8A" strokeWidth={3} />)}
  </g>
);
const Mini: React.FC<{ bg: string; floor: string; children: React.ReactNode }> = ({ bg, floor, children }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={GY} width={1080} height={1920 - GY} fill={floor} />
      <line x1={0} y1={GY} x2={1080} y2={GY} stroke={INK} strokeWidth={5} />
    </svg>
    {children}
  </AbsoluteFill>
);

/* ── 12. Loki slips through time to find them: new lives, no memories — dentist, sci-fi author, jet-ski dad ── */
export const LivesL2: React.FC = () => {
  const { t, at } = useOT2("lives");
  const SEARCH = 82.3, MEM = 86.85, DENT = 88.0, AUTH = 89.6, DONT = 91.5, DAD = 92.4;
  let body: React.ReactNode;
  if (t < DENT) {
    const flick = Math.sin(t * 31) > 0.85;
    body = (
      <Cam z={1.3} oy={1450}>
        <TVAOffice t={t} dim={0.4} />
        <Svg>
          {[200, 540, 880].map((x, i) => <TimeDoor key={x} x={x} base={FRONT + 10} k={pop(t, SEARCH + i * 0.4)} t={t} w={180} h={330} />)}
        </Svg>
        <Actor who={LOKI_TVA} x={200 + 340 * Math.floor(c01((t - SEARCH) / 3.6) * 2.99)} y={FRONT + 40} s={1.1} pose={t < MEM ? "point" : "think"} eyes={t < MEM ? "angry" : "sad"} mouth="flat" gaze={0.3} t={t} seed={1} opacity={flick ? 0.35 : 1} />
        <Bubble t={t} at={MEM} x={760} y={FRONT - 640} tx={600} ty={FRONT - 420} r={70} icon="?" />
      </Cam>
    );
  } else if (t < AUTH) {
    body = (
      <Mini bg="#BFE6F0" floor="#E8F4F8">
        <Svg>
          <g transform="translate(830 900)"><path d="M-110,-120 Q-120,-200 -50,-200 Q0,-180 50,-200 Q120,-200 110,-120 Q100,40 60,120 Q40,150 20,60 Q0,20 -20,60 Q-40,150 -60,120 Q-100,40 -110,-120 Z" fill="#F2F2F2" stroke={INK} strokeWidth={8} /></g>
        </Svg>
        <Cam z={1.25} oy={1450}><Actor who={B15_DENTIST} x={400} y={FRONT + 40} s={1.2} pose="raiseR" eyes="happy" mouth="grin" gaze={0.4} t={t} seed={4} holdR={toothbrush} /></Cam>
      </Mini>
    );
  } else if (t < DONT) {
    body = (
      <Mini bg="#4A3A6A" floor="#6A5A4A">
        <Svg>
          <rect x={560} y={GY - 260} width={400} height={30} fill="#8A6A48" stroke={INK} strokeWidth={6} />
          <rect x={620} y={GY - 380} width={220} height={120} rx={14} fill="#3A3A3A" stroke={INK} strokeWidth={6} />
          <rect x={660} y={GY - 470} width={140} height={100} fill="#F2F2F2" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 160 + 40} y={300} width={110} height={160} rx={6} fill={["#E36A6A", "#5AC8FF", LOOM_GOLD][i % 3]} stroke={INK} strokeWidth={5} opacity={0.8} />)}
        </Svg>
        <Cam z={1.25} oy={1450}><Actor who={OB_AUTHOR} x={380} y={FRONT + 40} s={1.15} pose="raiseR" eyes="happy" mouth="grin" gaze={0.4} t={t} seed={3} holdR={book} /></Cam>
      </Mini>
    );
  } else {
    body = (
      <Mini bg="#8AD0F0" floor="#F2D8A0">
        <Svg>
          <circle cx={880} cy={300} r={90} fill="#FFF2A0" stroke={INK} strokeWidth={6} />
          <rect x={0} y={GY - 140} width={1080} height={140} fill="#3A9AD8" />
          <rect x={80} y={560} width={420} height={140} rx={10} fill="#F2F2F2" stroke={INK} strokeWidth={6} />
          <text x={290} y={620} textAnchor="middle" fontFamily="Bebas Neue" fontSize={56} fill="#C8303A">JET SKIS</text>
          <text x={290} y={680} textAnchor="middle" fontFamily="Bebas Neue" fontSize={48} fill={INK}>4 SALE · ASK DON</text>
        </Svg>
        <Cam z={1.2} oy={1450}>
          <Svg><JetSki x={760} y={FRONT - 40} s={1.3} t={t} /></Svg>
          <Actor who={DON} x={330} y={FRONT + 40} s={1.15} pose={t > DAD ? "hug" : "point"} eyes="happy" mouth="grin" gaze={0.5} t={t} seed={2} />
          {t > DAD && <Actor who={{ ...DON, scale: 0.55 }} x={180} y={FRONT + 60} s={pop(t, DAD)} pose="cheer" eyes="happy" mouth="grin" gaze={0.4} t={t} seed={7} />}
          {t > DAD + 0.15 && <Actor who={{ ...B15_DENTIST, scale: 0.5, body: "#E36A6A", arm: "#E36A6A", fore: "#E36A6A", torso: undefined }} x={480} y={FRONT + 70} s={pop(t, DAD + 0.15)} pose="wave" eyes="happy" mouth="grin" gaze={-0.4} t={t} seed={8} />}
        </Cam>
      </Mini>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {body}
      {t < MEM && tag(t, SEARCH + 0.3, "SEARCH PARTY 🔍", 540, 330, "#fff", INK, -3, 84)}
      {t > MEM && t < DENT && tag(t, MEM, "MEMORY: 0% 🧠", 540, 330, "#C8303A", "#fff", 3, 88)}
      {t > DENT && t < AUTH && tag(t, DENT + 0.1, "B-15: DENTIST 🦷", 540, 330, "#fff", INK, -3, 88)}
      {t > AUTH && t < DONT && tag(t, AUTH + 0.1, "OB: SCI-FI AUTHOR 📚", 540, 330, "#fff", INK, 3, 84)}
      {t > DONT && tag(t, DONT + 0.1, "MOBIUS: JET-SKI DAD 🌊", 540, 330, "#fff", INK, -3, 80)}
      {t > DAD && tag(t, DAD + 0.5, "LIVING THE DREAM", 540, 470, LOOM_GOLD, INK, 4, 66)}
      <Sfx at={at(SEARCH)} src={S("zap")} vol={0.25} />
      <Sfx at={at(MEM)} src={S("tapedown")} vol={0.3} />
      <Sfx at={at(DENT)} src={S("whip")} vol={0.3} />
      <Sfx at={at(AUTH)} src={S("whooshtight")} vol={0.3} />
      <Sfx at={at(DONT)} src={S("swishsoft")} vol={0.3} />
      <Sfx at={at(DAD)} src={S("plop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 13. Loki learns to control the time slips; brings everyone back to the TVA ── */
export const ControlL2: React.FC = () => {
  const { t, at } = useOT2("control");
  const CTRL = 95.6, BACK = 97.35;
  const frozen = t > CTRL;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3} oy={1450}>
        <div style={{ position: "absolute", inset: 0, filter: frozen ? "grayscale(0.85) brightness(0.8)" : undefined }}>
          <TVAOffice t={frozen ? CTRL : t} />
        </div>
        <Svg>
          {[180, 900].map((x, i) => <TimeDoor key={x} x={x} base={FRONT + 10} k={pop(t, BACK + i * 0.15) * (1 - c01((t - BACK - 1.0) / 0.3))} t={t} w={180} h={330} />)}
        </Svg>
        {t > BACK && <Actor who={MOBIUS} x={180 + 60 * outC(c01((t - BACK) / 0.5))} y={FRONT + 40} s={1.0} pose="wave" eyes="happy" mouth="grin" gaze={0.4} t={t} seed={2} />}
        {t > BACK + 0.15 && <Actor who={OB} x={900 - 60 * outC(c01((t - BACK - 0.15) / 0.5))} y={FRONT + 40} s={1.0} pose="cheer" eyes="happy" mouth="grin" gaze={-0.4} t={t} seed={3} />}
        {t > BACK + 0.3 && <Actor who={B15} x={720} y={FRONT + 90} s={pop(t, BACK + 0.3)} pose="hips" eyes="smug" mouth="smirk" gaze={-0.3} t={t} seed={4} />}
        <Actor who={LOKI_TVA} x={460} y={FRONT + 60} s={1.15} pose={poseAt(t, [[0, "flail"], [CTRL - 0.3, "raiseR"], [BACK, "cheer"]])} eyes={pick<Eyes>(t, [[0, "shocked"], [CTRL - 0.3, "glow"], [BACK, "happy"]])} mouth={pick<Mouth>(t, [[0, "o"], [CTRL - 0.3, "flat"], [BACK, "grin"]])} gaze={0} t={t} seed={1} opacity={t < CTRL - 0.3 && Math.sin(t * 29) > 0.8 ? 0.4 : 1} tint={frozen && t < BACK ? "drop-shadow(0 0 24px rgba(127,227,138,0.9))" : undefined} />
      </Cam>
      {t < BACK && tag(t, CTRL, "TIME SLIP: CONTROLLED 🎮", 540, 330, "#3FA052", "#fff", -3, 76)}
      {tag(t, BACK + 0.4, "TEAM: BACK ✓", 540, 330, "#fff", INK, 3, 92)}
      <FlashW t={t} at={CTRL} len={0.3} k={0.5} color="127,227,138" />
      <Sfx at={at(94.5)} src={S("zap")} vol={0.25} />
      <Sfx at={at(CTRL)} src={S("snap")} vol={0.4} />
      <Sfx at={at(BACK)} src={S("magic")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 14. The Loom breaks again; Loki loops back in time again and again, learning from OB — 100 years, 1000 years ── */
export const LoopL2: React.FC = () => {
  const { t, at } = useOT2("loop");
  const BREAK = 99.45, REW = 101.15, LEARN = 103.9, Y100 = 106.9, Y1000 = 107.85;
  const loops = Math.floor(1 + Math.max(0, t - REW) * 9);
  let body: React.ReactNode;
  if (t < REW) {
    body = (
      <Cam z={1.1} oy={1350} x={shk(t, BREAK + 0.3, 16)}>
        <LoomSet t={t} red={1}>
          <Loom t={t} x={540} base={1300} s={1.0} over={1} />
        </LoomSet>
        <Actor who={LOKI_TVA} x={300} y={FRONT - 140} s={1.0} pose="facepalm" eyes="closed" mouth="wavy" gaze={0.4} t={t} seed={1} />
      </Cam>
    );
  } else {
    body = (
      <Cam z={1.3} oy={1450}>
        <TVAOffice t={t} dim={0.3} />
        <Svg>
          <g transform="translate(700 820)">
            <rect x={-230} y={-170} width={460} height={300} rx={8} fill="#24402E" stroke="#8A6640" strokeWidth={14} />
            <g stroke="#F2F2F2" strokeWidth={5} fill="none" opacity={c01((t - LEARN) / 0.3)}>
              <path d="M-180,60 L-160,-120 L-110,-120 L-90,60 Z" />
              <path d="M-40,-40 L60,-40 M10,-90 L10,10" />
              <text x={110} y={-10} fontFamily="Bebas Neue" fontSize={60} fill="#F2F2F2" stroke="none">= ?</text>
            </g>
          </g>
        </Svg>
        <Actor who={OB} x={800} y={FRONT + 40} s={1.05} pose={t > LEARN ? "pointL" : "stand"} eyes="happy" mouth="open" gaze={-0.5} t={t} seed={3} />
        <Actor who={LOKI_TVA} x={300} y={FRONT + 60} s={1.1} pose={t > LEARN ? "think" : "flail"} eyes={t > Y1000 ? "dizzy" : t > LEARN ? "normal" : "shocked"} mouth={t > Y1000 ? "wavy" : "flat"} gaze={0.5} t={t} seed={1} holdR={t > LEARN ? notepad : undefined} />
      </Cam>
    );
  }
  const rew = t > REW && t < LEARN;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, filter: rew ? "hue-rotate(90deg) saturate(0.7)" : undefined }}>{body}</div>
      {rew && (
        <Svg>
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={0} y={((i * 211 + t * 2600) % 1920)} width={1080} height={14} fill="#fff" opacity={0.25} />)}
          <text x={540} y={1020} textAnchor="middle" fontFamily="Bebas Neue" fontSize={260} fill="#fff" stroke={INK} strokeWidth={10} opacity={0.85}>⏪</text>
        </Svg>
      )}
      {t < REW && tag(t, BREAK + 0.3, "LOOM: BROKEN. AGAIN.", 540, 330, "#C8303A", "#fff", -3, 84)}
      {rew && tag(t, REW + 0.2, `LOOP #${loops}`, 540, 330, "#fff", INK, 3, 96)}
      {t > LEARN && t < Y100 && tag(t, LEARN + 0.2, "TUITION WITH OB 📓", 540, 330, "#fff", INK, -3, 84)}
      {t > Y100 && t < Y1000 && <div style={{ position: "absolute", left: 540, top: 360, transform: `translate(-50%,-50%) scale(${pop(t, Y100)}) rotate(-4deg)`, zIndex: 50, ...big(150, LOOM_GOLD) }}>100 YEARS</div>}
      {t > Y1000 && <div style={{ position: "absolute", left: 540, top: 360, transform: `translate(-50%,-50%) scale(${pop(t, Y1000)}) rotate(3deg)`, zIndex: 50, ...big(170, "#FF6A4A") }}>1000 YEARS</div>}
      <Sfx at={at(BREAK)} src={S("explode")} vol={0.25} />
      <Sfx at={at(REW)} src={S("scratch")} vol={0.35} />
      <Sfx at={at(LEARN)} src={S("marimba")} vol={0.25} />
      <Sfx at={at(Y100)} src={S("tick")} vol={0.3} />
      <Sfx at={at(Y1000)} src={S("punch")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 15. The Loom can't be fixed: it was He Who Remains's plan — keep one timeline, kill the rest ── */
export const TruthL2: React.FC = () => {
  const { t, at } = useOT2("truth");
  const FIX = 108.9, PLAN = 111.7, KEEP = 114.0;
  if (t > KEEP) {
    const cut = c01((t - KEEP - 0.8) / 0.6);
    return (
      <AbsoluteFill style={{ background: "#0C0A18", overflow: "hidden" }}>
        <Svg>
          <Timeline x0={-60} x1={1140} y={1000} t={t} many={1.4 * (1 - cut)} />
          {cut > 0 && Array.from({ length: 6 }, (_, i) => <text key={i} x={120 + i * 170} y={760 + (i % 2) * 480} textAnchor="middle" fontFamily="Bebas Neue" fontSize={110} fill="#FF4A4A" opacity={cut}>✕</text>)}
        </Svg>
        {tag(t, KEEP + 0.2, "KEEP 1 · DELETE THE REST", 540, 360, "#C8303A", "#fff", -3, 76)}
        <Sfx at={at(KEEP + 0.8)} src={S("zap")} vol={0.35} />
      </AbsoluteFill>
    );
  }
  const ghost = c01((t - PLAN) / 0.6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1350}>
        <LoomSet t={t} red={0.6}>
          <Loom t={t} x={540} base={1300} s={1.0} over={0.7} />
          {ghost > 0 && (
            <g opacity={0.85 * ghost}>
              <circle cx={540} cy={640} r={330} fill="rgba(120,70,180,0.35)" />
              <g transform={`translate(540 ${800 - 40 * ghost}) scale(2.3)`}><HeadIcon who={HWR} s={1} t={t} eyes="smug" mouth="smirk" /></g>
            </g>
          )}
        </LoomSet>
        <Actor who={LOKI_TVA} x={300} y={FRONT - 140} s={1.05} pose={t > PLAN ? "surrender" : "kneel"} eyes={t > PLAN ? "shocked" : "sad"} mouth={t > PLAN ? "o" : "frown"} gaze={0.5} t={t} seed={1} />
      </Cam>
      {t < PLAN && tag(t, FIX + 0.3, "UNFIXABLE ❌", 540, 330, "#fff", INK, -3, 96)}
      {tag(t, PLAN + 0.3, "IT WAS HIS PLAN 😈", 540, 330, "#5A3A7A", "#fff", 3, 88)}
      <Sfx at={at(FIX)} src={S("thud")} vol={0.3} />
      <Sfx at={at(PLAN)} src={S("sting")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 16. The walk (song build): Loki decides; walks the gantry, becomes the god, breaks the Loom, takes the threads;
       sits on the throne at the end of time; the user's mock "Ayya karuppare" ── */
export const WalkL2: React.FC = () => {
  const { t, at } = useOT2("walk");
  const DEC = 116.85, GO = 118.7, MORPH = 119.7, BREAK = 120.7, THRONE = 121.75, MOCK = 124.4;
  const god = c01((t - MORPH) / 0.25);
  if (t < GO) {
    const z = 1.3 + 0.4 * smooth(c01((t - DEC) / 1.8));
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={z} ox={540} oy={1150}>
          <LoomSet t={t} gantry={false}><Loom t={t} x={540} base={1500} s={1.2} over={0.5} /></LoomSet>
          <Actor who={LOKI_TVA} x={540} y={1560} s={1.3} pose="stand" eyes={t > DEC + 0.8 ? "glow" : "angry"} mouth="flat" gaze={0} t={t} seed={1} />
        </Cam>
        <Words t={t} at={DEC + 0.3} x={540} y={330} text="LOKI DECIDES." size={120} color={LOOM_GREEN} />
        <Sfx at={at(DEC)} src={S("whoosh")} vol={0.25} />
      </AbsoluteFill>
    );
  }
  if (t < THRONE) {
    const x = 120 + 380 * smooth(c01((t - GO) / 1.9));
    const pose = t < BREAK ? walking(t, 1.1) : "cheer";
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.15 + 0.15 * smooth(c01((t - GO) / 3))} ox={620} oy={1380} x={shk(t, BREAK, 16, 0.6)}>
          <LoomSet t={t}>
            <Loom t={t} x={800} base={1300} s={1.05} over={0.6} boom={c01((t - BREAK) / 0.5)} />
          </LoomSet>
          <Actor who={LOKI_TVA} x={x} y={FRONT - 150} s={1.15} pose={pose} eyes="angry" mouth="flat" gaze={0.6} t={t} seed={1} opacity={1 - god} />
          {god > 0 && <Actor who={LOKI_GOD} x={x} y={FRONT - 150} s={1.15} pose={pose} eyes={t > BREAK ? "glow" : "angry"} mouth="flat" gaze={0.6} t={t} seed={1} opacity={god} tint="drop-shadow(0 0 26px rgba(127,227,138,0.85))" />}
          {t > BREAK && <Svg><Threads t={t} x={x} y={FRONT - 520} k={outC(c01((t - BREAK) / 0.7))} n={16} up spread={200} len={800} /></Svg>}
        </Cam>
        <FlashW t={t} at={MORPH} len={0.35} k={0.7} color="200,255,200" />
        <FlashW t={t} at={BREAK} len={0.5} k={0.8} color="255,246,192" />
        {t > BREAK && tag(t, BREAK + 0.2, "ALL TIMELINES: IN HIS HANDS", 540, 330, "#3FA052", "#fff", -3, 66)}
        <Sfx at={at(MORPH)} src={S("magic")} vol={0.3} />
        <Sfx at={at(BREAK)} src={S("explode")} vol={0.25} />
      </AbsoluteFill>
    );
  }
  const sitK = outC(c01((t - THRONE) / 0.5));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.35 + 0.25 * smooth(c01((t - THRONE) / 4.6))} ox={540} oy={1250}>
        <StarSpace t={t} />
        <Svg>
          <Threads t={t} x={540} y={900} k={1} n={22} up spread={220} len={1100} />
          <Throne x={540} y={1420} s={1.0} t={t} />
        </Svg>
        <Actor who={LOKI_GOD} x={540} y={1420 - 60 * (1 - sitK)} s={1.05} pose={t < MOCK ? SIT : { la: 150, le: 10, ra: 40, re: -60, ll: 34, lk: -66, rl: 34, rk: -66, lean: Math.sin(t * 9) * 4, dy: 34, ht: Math.sin(t * 9) * 8 }} eyes={t > MOCK ? "happy" : "glow"} mouth={t > MOCK ? "open" : "flat"} gaze={0} t={t} seed={1} tint="drop-shadow(0 0 24px rgba(127,227,138,0.8))" />
        {t > MOCK && (
          <Svg>
            {Array.from({ length: 6 }, (_, i) => {
              const p = ((t - MOCK) * 0.7 + i / 6) % 1;
              return <text key={i} x={540 + (i % 2 ? 1 : -1) * (120 + p * 160)} y={1000 - p * 420} textAnchor="middle" fontSize={70} opacity={1 - p} fill={LOOM_GOLD}>{i % 2 ? "♪" : "♫"}</text>;
            })}
          </Svg>
        )}
      </Cam>
      {t < MOCK && tag(t, THRONE + 0.3, "THE THRONE AT THE END OF TIME", 540, 330, "#1E3A2C", LOOM_GOLD, -3, 64)}
      {t > MOCK && <Words t={t} at={MOCK + 0.1} x={540} y={360} text="🎶 AYYA KARUPPAREE 🎶" size={92} color={LOOM_GOLD} />}
      <Sfx at={at(THRONE)} src={S("land")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 17. The song drops: pull back to the tree of timelines; Glorious purpose; God of Mischief → God of Stories ── */
export const TreeL2: React.FC = () => {
  const { t, at } = useOT2("tree");
  const DROP = MOCK_END, NAME = 130.1, GP = 132.85, GOM = 134.05, GOS = 135.35, ALONE = 136.8;
  const pull = smooth(c01((t - DROP) / 3.3));
  const grow = outC(c01((t - DROP - 0.2) / 3.0));
  const alone = smooth(c01((t - ALONE) / 1.4));
  const z = ALONE < t ? 1.0 + 0.6 * alone : 2.6 - 1.6 * pull;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z} ox={540} oy={1500}>
        <StarSpace t={t} />
        <Svg>
          <TimeTree t={t} x={540} base={1440} s={1.25} k={grow} />
          <Glow x={540} y={1400} r={200 + 30 * Math.sin(t * 4)} color="127,227,138" k={0.5} />
          <Throne x={540} y={1560} s={0.42} t={t} />
        </Svg>
        <Actor who={LOKI_GOD} x={540} y={1560} s={0.44} pose={SIT} eyes={t > ALONE ? "sad" : "glow"} mouth="flat" gaze={0} t={t} seed={1} tint="drop-shadow(0 0 14px rgba(127,227,138,0.9))" />
      </Cam>
      <FlashW t={t} at={DROP} len={0.6} k={0.9} color="127,227,138" />
      <Burst t={t} at={DROP + 0.05} x={540} y={1150} r={240} color={LOOM_GREEN} />
      {t < GP && tag(t, NAME, "THE TREE OF TIMELINES 🌳", 540, 330, "#1E3A2C", LOOM_GREEN, -3, 76)}
      {t > GP - 0.05 && t < GOM && (
        <div style={{ position: "absolute", left: 540, top: 380, transform: `translate(-50%,-50%) scale(${pop(t, GP)}) rotate(-4deg)`, zIndex: 50, ...big(132, LOOM_GOLD) }}>
          GLORIOUS
          <br />
          PURPOSE
        </div>
      )}
      <Burst t={t} at={GP} x={540} y={380} r={260} color={LOOM_GOLD} />
      {t > GOM && t < ALONE && (
        <div style={{ position: "absolute", left: 540, top: 380, transform: "translate(-50%,-50%) rotate(-3deg)", zIndex: 50, textAlign: "center" }}>
          <div style={{ ...big(96, "#9A9A9A", 7), transform: `scale(${pop(t, GOM)})`, position: "relative" }}>
            GOD OF MISCHIEF
            {t > GOS - 0.2 && <div style={{ position: "absolute", left: -10, right: -10, top: "42%", height: 14, background: "#C8303A", border: `4px solid ${INK}`, transform: `scaleX(${c01((t - GOS + 0.2) / 0.2)})`, transformOrigin: "left" }} />}
          </div>
          {t > GOS && <div style={{ ...big(130, LOOM_GREEN), marginTop: 18, transform: `scale(${pop(t, GOS)})` }}>GOD OF STORIES</div>}
        </div>
      )}
      {tag(t, ALONE + 0.2, "ALONE. FOR ALL OF US. 💚", 540, 360, "#1E3A2C", "#fff", -3, 80)}
      <Sfx at={at(GP)} src={S("cinehit")} vol={0.3} />
      <Sfx at={at(GOM)} src={S("blip")} vol={0.25} />
      <Sfx at={at(GOS - 0.2)} src={S("swish")} vol={0.3} />
      <Sfx at={at(GOS)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 18. End card: did you cry? comment; follow / subscribe on the spoken word ── */
export const EndCardL2: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t: T } = useOT2("end");
  const t = T - 138.55;
  const CRY = 140.5 - 138.55, LIKE = 142.3 - 138.55, COMMENT = 143.6 - 138.55;
  return (
    <AbsoluteFill style={{ background: "#10241C", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,820 L1600,780 L1600,860 Z" fill="#1A3A2C" transform={`rotate(${i * 20 + t * 10} 540 820)`} />
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, 0)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${pop(t, 0.2)}) rotate(-3deg)` }}>
        <div style={{ ...big(130, "#fff", 9), lineHeight: 0.95 }}>
          LOKI SEASON 2
          <br />
          <span style={{ color: LOOM_GREEN }}>DONE ✓</span>
        </div>
      </div>
      {t > CRY && t < LIKE && tag(t, CRY, "DID YOU CRY? 😭", 540, 870, "#fff", INK, 3, 88)}
      {t > LIKE && tag(t, LIKE, "THE ENDING: ❤️ OR 💔?", 540, 870, "#fff", INK, -3, 80)}
      <Svg>
        {[LOKI_GOD, SYLVIE, MOBIUS, OB].map((h, i) => {
          const k = pop(t, 0.9 + i * 0.15);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${210 + i * 220} 1110) scale(${k})`}>
              <HeadIcon who={h} s={1.05} t={t} eyes={t > CRY && i === 0 ? "sad" : "happy"} mouth={t > CRY && i === 0 ? "wavy" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - COMMENT) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1320} platform={platform} />
      <Sfx at={0.0} src={S("plop")} vol={0.35} />
      <Sfx at={0.2} src={S("punch")} vol={0.35} />
      <Sfx at={0.9} src={S("blip")} vol={0.25} />
      <Sfx at={1.05} src={S("marimba")} vol={0.25} />
      <Sfx at={1.2} src={S("tick")} vol={0.25} />
      <Sfx at={1.35} src={S("plop")} vol={0.25} />
      <Sfx at={CRY} src={S("wahwah")} vol={0.25} />
      <Sfx at={LIKE} src={S("ding")} vol={0.25} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
