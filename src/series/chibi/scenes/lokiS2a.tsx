import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { LOKI_TVA, MOBIUS, SYLVIE, TimeDoor } from "../castLoki";
import { LOKI_GOD, OB, TIMELY, ManualBook } from "../castLoki2";
import { Bubble, Dust, Glow, PlaceTag } from "../fx";
import { AT2 } from "../lokiTimes2";
import { Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth, snap, walk, type PoseLike } from "../rig";
import { Cam } from "../sets";
import { TVAOffice, TVA_AMBER, Timeline } from "../setsLoki";
import { Loom, LOOM_GOLD, LOOM_GREEN, LoomSet, Threads, Workshop } from "../setsLoki2";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk, useT } from "./common";
import { Words } from "./loki1";

/** output-time clock for a Loki S2 shot: t = local + shot start; at(x) converts an output time to local for Sfx */
export const useOT2 = (id: keyof typeof AT2) => {
  const t = useT() + AT2[id];
  return { t, at: (x: number) => x - AT2[id] };
};
export const tag = (t: number, at: number, text: string, x: number, y: number, bg = "#fff", fg = INK, rot = -4, size = 70, until = 999) =>
  t < at || t > until + 0.2 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${snap(c01((t - at) / 0.25)) * (1 - c01((t - until) / 0.2))}) rotate(${rot}deg)`, background: bg, color: fg, border: `6px solid ${INK}`, borderRadius: 12, padding: "4px 26px 0", fontFamily: "Bebas Neue", fontSize: size, boxShadow: `6px 6px 0 ${INK}`, zIndex: 50, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1 }}>
      {text}
    </div>
  );
export const big = (size: number, color: string, stroke = 9): React.CSSProperties => ({ fontFamily: "Bebas Neue", fontSize: size, lineHeight: 0.9, color, WebkitTextStroke: `${stroke}px ${INK}`, paintOrder: "stroke", textShadow: `${stroke}px ${stroke}px 0 ${INK}`, whiteSpace: "nowrap", textAlign: "center" });
export const pop = (t: number, at: number) => snap(c01((t - at) / 0.3));
export const WALKP = { la: 10, le: 4, ra: 10, re: 4, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 0 };
export const walking = (t: number, speed = 1.2): PoseLike => ({ ...WALKP, ...walk(t, speed, 0.9) });
export const SIT: PoseLike = { la: 40, le: -60, ra: 40, re: -60, ll: 34, lk: -66, rl: 34, rk: -66, lean: 0, dy: 34, ht: 0 };

/** "spaghettification": the wrapped actor stretches up into threads and fades (k 0..1) */
export const Spag: React.FC<{ k: number; x: number; y: number; children: React.ReactNode; t: number }> = ({ k, x, y, children, t }) => (
  <>
    {k < 1 && <AbsoluteFill style={{ transform: `scale(${1 - 0.75 * k}, ${1 + 2.4 * k})`, transformOrigin: `${x}px ${y}px`, opacity: 1 - c01((k - 0.55) / 0.45) }}>{children}</AbsoluteFill>}
    {k > 0 && (
      <Svg>
        <g opacity={k < 0.9 ? 1 : (1.3 - k) / 0.4}>
          {Array.from({ length: 7 }, (_, i) => {
            const dx = (i - 3) * 18 * (1 - k * 0.5);
            const top = y - 200 - 1400 * k;
            return <path key={i} d={`M${x + dx},${y - 60} C${x + dx + Math.sin(t * 9 + i) * 40},${y - 400 * k} ${x + dx - Math.sin(t * 7 + i) * 50},${top + 300} ${x + dx * 2},${top}`} stroke={[LOOM_GREEN, LOOM_GOLD, "#E8D8A8"][i % 3]} strokeWidth={10} fill="none" strokeLinecap="round" />;
          })}
        </g>
      </Svg>
    )}
  </>
);

/* ── 0. Hook (song): Loki walks the gantry to the Loom; his suit turns into the green robe and horns on the beat ── */
export const HookL2: React.FC = () => {
  const { t } = useOT2("hook");
  const DROP = 0.12, MORPH = 1.66, LIFT = 2.82;
  const god = c01((t - MORPH) / 0.2);
  const x = 300 + 230 * smooth(c01(t / 3.6));
  const pose: PoseLike = t < LIFT ? walking(t, 1.1) : "cheer";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.12 + 0.22 * smooth(c01(t / 3.9))} ox={620} oy={1380} x={shk(t, MORPH, 10)}>
        <LoomSet t={t}>
          <Loom t={t} x={800} base={1300} s={1.05} />
          <Glow x={800} y={620} r={300 + 40 * Math.sin(t * 6)} color="127,227,138" k={0.5} />
        </LoomSet>
        <Actor who={LOKI_TVA} x={x} y={FRONT - 150} s={1.15} pose={pose} eyes="angry" mouth="flat" gaze={0.6} t={t} seed={1} opacity={1 - god} />
        {god > 0 && <Actor who={LOKI_GOD} x={x} y={FRONT - 150} s={1.15} pose={pose} eyes={t > LIFT ? "glow" : "angry"} mouth="flat" gaze={0.6} t={t} seed={1} opacity={god} tint="drop-shadow(0 0 26px rgba(127,227,138,0.85))" />}
        {t > LIFT && (
          <Svg>
            <Threads t={t} x={x} y={FRONT - 520} k={outC(c01((t - LIFT) / 0.8))} n={14} up spread={160} len={700} />
          </Svg>
        )}
      </Cam>
      <FlashW t={t} at={DROP} len={0.4} k={0.7} color="127,227,138" />
      <FlashW t={t} at={MORPH} len={0.35} k={0.8} color="200,255,200" />
      {t > DROP && (
        <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", transform: `scale(${2 - outC(c01((t - DROP) / 0.3))}) rotate(-4deg)`, opacity: c01((t - DROP) / 0.15) }}>
          <div style={{ ...big(220, LOOM_GREEN, 11), letterSpacing: 14 }}>LOKI</div>
          <div style={{ ...big(96, LOOM_GOLD, 7), marginTop: 6 }}>SEASON 2</div>
        </div>
      )}
      <Sfx at={MORPH - 0.05} src={S("magic")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 1. Back at the TVA after S1: Loki runs in, Mobius doesn't know him ── */
export const BackL2: React.FC = () => {
  const { t, at } = useOT2("back");
  const IN = 4.25, MOB = 7.07, ERR = 7.9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3} oy={1450}>
        <TVAOffice t={t} />
        <Svg>
          <TimeDoor x={170} base={FRONT + 10} k={1 - c01((t - IN - 1.0) / 0.3)} t={t} />
        </Svg>
        <Actor who={LOKI_TVA} x={170 + 250 * outC(c01((t - IN) / 0.7))} y={FRONT + 40} s={1.1} pose={poseAt(t, [[0, "flail"], [IN + 0.7, "wave"], [MOB + 0.5, "shrug"]])} eyes={pick<Eyes>(t, [[0, "shocked"], [IN + 0.7, "happy"], [MOB + 0.5, "shocked"]])} mouth={pick<Mouth>(t, [[0, "o"], [IN + 0.7, "grin"], [MOB + 0.5, "o"]])} gaze={0.5} t={t} seed={1} />
        <Actor who={MOBIUS} x={800} y={FRONT + 30} s={1.1} pose={t > MOB ? "think" : "cross"} eyes={t > MOB ? "side" : "normal"} mouth="flat" gaze={-0.4} t={t} seed={2} />
        <Bubble t={t} at={MOB} x={810} y={FRONT - 620} tx={800} ty={FRONT - 380} r={84}>
          <text x={0} y={-4} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>WHO ARE</text>
          <text x={0} y={34} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill={INK}>YOU? 🤨</text>
        </Bubble>
      </Cam>
      <PlaceTag t={t} at={IN} until={MOB - 0.1} text="BACK AT THE TVA" x={540} y={330} color={TVA_AMBER} />
      {tag(t, ERR, "MOBIUS.EXE: NOT FOUND", 540, 330, "#C8303A", "#fff", -3, 74)}
      <Sfx at={at(IN)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(MOB)} src={S("blip")} vol={0.3} />
      <Sfx at={at(ERR)} src={S("glitch")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 2. Time slipping: present → past → future, then Loki the ping-pong ball ── */
export const SlipL2: React.FC = () => {
  const { t, at } = useOT2("slip");
  const SLIP = 10.5, PRES = 12.0, PAST = 12.95, FUT = 14.15, PING = 15.2, WORD = 16.2;
  const era = t < PRES ? -1 : t < PAST ? 0 : t < FUT ? 1 : 2;
  const filt = era === 1 ? "sepia(0.85) contrast(1.05)" : era === 2 ? "hue-rotate(150deg) saturate(1.3) brightness(0.9)" : undefined;
  const jit = t > SLIP && t < PING ? (Math.sin(t * 47) > 0.6 ? 14 : 0) : 0;
  if (t >= PING) {
    // ping-pong table: Loki's head bounces between two paddles
    const u = (t - PING) / 0.62;
    const ph = u % 1, dir = Math.floor(u) % 2 ? -1 : 1;
    const bx = 540 + dir * (ph * 2 - 1) * 330;
    const by = 1000 - Math.sin(ph * Math.PI) * 280;
    return (
      <AbsoluteFill style={{ background: "#1E5A3A", overflow: "hidden" }}>
        <Svg>
          <rect x={60} y={1080} width={960} height={40} fill="#14402A" stroke={INK} strokeWidth={6} />
          <line x1={540} y1={980} x2={540} y2={1080} stroke="#F2F2F2" strokeWidth={10} />
          <line x1={60} y1={1080} x2={1020} y2={1080} stroke="#F2F2F2" strokeWidth={6} />
          {[150, 930].map((px, i) => (
            <g key={px} transform={`translate(${px} 900) rotate(${(i ? -1 : 1) * (20 + 10 * Math.sin(t * 8))})`}>
              <rect x={-10} y={40} width={20} height={90} rx={6} fill="#8A5A34" stroke={INK} strokeWidth={5} />
              <ellipse cx={0} cy={0} rx={70} ry={80} fill={i ? "#2A2A30" : "#C8303A"} stroke={INK} strokeWidth={6} />
            </g>
          ))}
          <g transform={`translate(${bx} ${by}) rotate(${t * 720})`}>
            <HeadIcon who={LOKI_TVA} s={0.95} t={t} eyes="dizzy" mouth="wavy" />
          </g>
        </Svg>
        <Words t={t} at={WORD} x={540} y={420} text="🏓 PING-PONG LOKI" size={100} color={LOOM_GREEN} />
        {[0, 1, 2, 3].map((i) => <Sfx key={i} at={at(PING + 0.62 * i)} src={S("boing")} vol={0.22} />)}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", filter: filt }}>
      <Cam z={1.3} oy={1450} x={jit}>
        <TVAOffice t={t} dim={era === 2 ? 0.6 : 0} />
        {era === 2 && (
          <Svg>
            {[[200, 700, 30], [760, 520, -20], [520, 900, 10]].map(([x, y, r], i) => <path key={i} d={`M${x},${y} l60,40 l-30,50 l70,60`} stroke={INK} strokeWidth={8} fill="none" transform={`rotate(${r} ${x} ${y})`} />)}
          </Svg>
        )}
        <Actor who={LOKI_TVA} x={540} y={FRONT + 40} s={1.2} pose={poseAt(t, [[0, "stand"], [SLIP, "flail"], [PRES, "surrender"], [PAST, "flail"], [FUT, "surrender"]], 0.18)} eyes={pick<Eyes>(t, [[0, "normal"], [SLIP, "shocked"], [FUT, "dizzy"]])} mouth={pick<Mouth>(t, [[0, "flat"], [SLIP, "o"], [FUT, "wavy"]])} gaze={0} t={t} seed={1} />
        {jit > 0 && <Actor who={LOKI_TVA} x={540 - 26} y={FRONT + 40} s={1.2} pose="flail" eyes="shocked" mouth="o" gaze={0} t={t} seed={1} opacity={0.45} tint="hue-rotate(160deg)" shadow={false} />}
      </Cam>
      {t < PRES && tag(t, SLIP, "TIME SLIPPING ⚡", 540, 340, "#fff", INK, -3, 84)}
      {era === 0 && tag(t, PRES, "PRESENT", 540, 340, "#fff", INK, -3, 96)}
      {era === 1 && tag(t, PAST, "PAST 📜", 540, 340, "#E8D0A0", INK, 3, 96)}
      {era === 2 && tag(t, FUT, "FUTURE 🚀", 540, 340, "#5AC8FF", INK, -3, 96)}
      <Sfx at={at(SLIP)} src={S("zap")} vol={0.3} />
      <Sfx at={at(PRES)} src={S("whip")} vol={0.3} />
      <Sfx at={at(PAST)} src={S("whooshtight")} vol={0.3} />
      <Sfx at={at(FUT)} src={S("swishsoft")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 3. Title: LOKI · season 2 · 6 episodes in 90 seconds *again ── */
export const TitleL2: React.FC = () => {
  const { t: T } = useOT2("title");
  const t = T - AT2.title;
  const AGAIN = 20.3 - AT2.title;
  const slam = c01((t - 0.12) / 0.22);
  const k = 2.2 - 1.2 * outC(slam);
  const heads = [LOKI_TVA, SYLVIE, MOBIUS, OB, TIMELY];
  return (
    <AbsoluteFill style={{ background: "#10241C", overflow: "hidden", transform: `translate(${shk(t, 0.34, 16)}px, ${shk(t, 0.34, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,900 L1600,860 L1600,940 Z" fill="#1A3A2C" transform={`rotate(${i * 20 + t * 14} 540 900)`} />
        ))}
        <Timeline x0={-40} x1={1120} y={1160} t={t} many={0.3 + 0.1 * Math.sin(t * 2)} />
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", transform: `scale(${k}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ ...big(300, "#3FA052", 12), letterSpacing: 16 }}>LOKI</div>
          <div style={{ ...big(110, LOOM_GOLD, 8), marginTop: 10 }}>SEASON 2</div>
        </div>
      )}
      {t > 0.7 && (
        <div style={{ position: "absolute", left: 540, top: 900, transform: `translate(-50%,0) scale(${snap(c01((t - 0.7) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 72, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          6 EPISODES · IN 90 SECONDS*
        </div>
      )}
      {t > AGAIN && (
        <div style={{ position: "absolute", left: 800, top: 990, transform: `translate(-50%,0) scale(${snap(c01((t - AGAIN) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 58, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *AGAIN, ALMOST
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
      <Sfx at={0.32} src={S("punch")} vol={0.45} />
      <Sfx at={0.7} src={S("plop")} vol={0.4} />
      <Sfx at={AGAIN - 0.25} src={S("slidedown")} vol={0.45} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={1.2 + i * 0.1} src={S(["blip", "plop", "tick", "marimba"][i % 4])} vol={0.25} />
      ))}
    </AbsoluteFill>
  );
};

/* ── 4. Mobius trusts Loki again; they visit OB the repairman, who wrote the manual and never read it ── */
export const ObL2: React.FC = () => {
  const { t, at } = useOT2("ob");
  const TRUST = 22.3, SHOP = 23.4, OBIN = 24.45, MAN = 26.4, NEVER = 27.9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {t < SHOP ? (
        <Cam z={1.35} oy={1450}>
          <TVAOffice t={t} />
          <Actor who={LOKI_TVA} x={360} y={FRONT + 40} s={1.15} pose={t > TRUST ? "hug" : "shrug"} eyes={t > TRUST ? "happy" : "sad"} mouth={t > TRUST ? "grin" : "frown"} gaze={0.5} t={t} seed={1} />
          <Actor who={MOBIUS} x={720} y={FRONT + 30} s={1.15} pose={t > TRUST ? "hug" : "think"} eyes={t > TRUST ? "happy" : "side"} mouth={t > TRUST ? "grin" : "flat"} gaze={-0.5} t={t} seed={2} />
          <Bubble t={t} at={TRUST} x={540} y={FRONT - 640} tx={540} ty={FRONT - 420} r={70} icon="heart" />
        </Cam>
      ) : (
        <Cam z={1.3} oy={1450}>
          <Workshop t={t} />
          <Svg>
            {/* box pile OB pops out of */}
            {[0, 1, 2].map((i) => <rect key={i} x={560 + (i % 2) * 70} y={FRONT - 150 - i * 90} width={180} height={90} rx={6} fill={["#A08058", "#8A6A48", "#B89A6A"][i]} stroke={INK} strokeWidth={5} />)}
          </Svg>
          <Actor who={OB} x={680} y={FRONT + 40 - 90 * outC(c01((t - OBIN) / 0.35)) * (t < OBIN + 0.6 ? 1 : 0)} s={1.15} pose={poseAt(t, [[0, "stand"], [OBIN, "wave"], [MAN, "point"], [NEVER, "shrug"]])} eyes={pick<Eyes>(t, [[0, "normal"], [OBIN, "happy"], [NEVER, "side"]])} mouth={pick<Mouth>(t, [[0, "smile"], [OBIN, "grin"], [NEVER, "smirk"]])} gaze={-0.4} t={t} seed={3} opacity={c01((t - OBIN) / 0.1)} />
          <Actor who={LOKI_TVA} x={230} y={FRONT + 60} s={1.05} pose={t > NEVER ? "facepalm" : "stand"} eyes={t > NEVER ? "closed" : "normal"} mouth="flat" gaze={0.5} t={t} seed={1} />
          {t > MAN && (
            <Svg>
              <ManualBook x={430} y={FRONT - 250 + 40 * (1 - outC(c01((t - MAN) / 0.4)))} s={0.95} t={t} dust={1} />
            </Svg>
          )}
          <Dust t={t} at={NEVER} x={430} y={FRONT - 420} w={1.0} color="#CFC6B4" />
        </Cam>
      )}
      {t < SHOP && tag(t, TRUST, "TRUST: RESTORED ✓", 540, 330, "#7FE38A", INK, -3, 80)}
      {t > SHOP && tag(t, OBIN, "OB · TVA REPAIRMAN 🔧", 540, 330, "#fff", INK, -3, 76, MAN - 0.1)}
      {tag(t, NEVER, "NEVER READ IT 📕", 540, 330, TVA_AMBER, INK, 3, 86)}
      <Sfx at={at(TRUST)} src={S("ding")} vol={0.25} />
      <Sfx at={at(SHOP)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(OBIN)} src={S("boing")} vol={0.3} />
      <Sfx at={at(MAN)} src={S("paper")} vol={0.3} />
      <Sfx at={at(NEVER)} src={S("dust")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 5. The Temporal Loom: weaves the timeline like thread; branches overload it; it is about to blow ── */
export const LoomL2: React.FC = () => {
  const { t, at } = useOT2("loom");
  const NAME = 29.5, THREAD = 31.55, BRANCH = 34.1, BLOW = 36.95, OVER = 37.5;
  const load = 0.25 + 0.45 * smooth(c01((t - BRANCH) / 2.4)) + 0.3 * smooth(c01((t - BLOW) / 0.8));
  const over = c01((t - BLOW) / 0.8);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.05 + 0.1 * smooth(c01((t - AT2.loom) / 9))} oy={1300} x={shk(t, OVER, 12, 1.2)}>
        <LoomSet t={t} red={over}>
          <Loom t={t} x={540} base={1300} s={1.1} over={over} />
          {t > THREAD && t < BRANCH + 0.5 && <Timeline x0={60} x1={1020} y={330} t={t} color={LOOM_GREEN} />}
          {t > BRANCH && <Timeline x0={60} x1={1020} y={330} t={t} many={0.4 + 0.6 * smooth(c01((t - BRANCH) / 2))} />}
          {/* load meter */}
          <g transform="translate(960 760)">
            <rect x={-34} y={-320} width={68} height={340} rx={12} fill="#1A1E26" stroke={INK} strokeWidth={6} />
            <rect x={-24} y={10 - 320 * load} width={48} height={320 * load} rx={8} fill={load > 0.75 ? "#FF4A4A" : load > 0.5 ? LOOM_GOLD : LOOM_GREEN} />
            <text x={0} y={70} textAnchor="middle" fontFamily="Bebas Neue" fontSize={48} fill="#fff">LOAD</text>
          </g>
        </LoomSet>
        <Actor who={OB} x={220} y={FRONT - 150} s={0.95} pose={t > BLOW ? "flail" : "point"} eyes={t > BLOW ? "shocked" : "happy"} mouth={t > BLOW ? "o" : "smile"} gaze={0.5} t={t} seed={3} />
        <Actor who={LOKI_TVA} x={400} y={FRONT - 140} s={0.95} pose={t > BLOW ? "surrender" : "stand"} eyes={t > BLOW ? "shocked" : "normal"} mouth={t > BLOW ? "o" : "flat"} gaze={0.4} t={t} seed={1} />
      </Cam>
      <PlaceTag t={t} at={NAME} until={THREAD - 0.1} text="THE TEMPORAL LOOM" x={540} y={330} color={LOOM_GREEN} />
      {t < BRANCH && <Words t={t} at={THREAD} x={540} y={470} text="TIME = THREAD 🧵" size={84} color={LOOM_GOLD} />}
      {t < BLOW && tag(t, BRANCH + 0.3, "MORE BRANCHES = MORE LOAD", 540, 470, "#fff", INK, -3, 64)}
      {tag(t, OVER, "OVERLOAD ⚠️", 540, 470, "#C8303A", "#fff", 3, 96)}
      <Sfx at={at(NAME)} src={S("sparkle")} vol={0.3} />
      <Sfx at={at(THREAD)} src={S("swish")} vol={0.3} />
      <Sfx at={at(BRANCH)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(BLOW)} src={S("riser")} vol={0.3} />
      <Sfx at={at(OVER)} src={S("sting")} vol={0.3} />
    </AbsoluteFill>
  );
};
