import React from "react";
import { AbsoluteFill } from "remotion";

import { Bucket, C, CASSANDRA, Dog, Fig, GiantBones, JOHNNY, LOGAN, LOGAN_CAPE, LOGAN_PATCH, LOGAN_SHORT, NICE, pad, PARADOX, Sticker, TEAM, WADE } from "../castDW";
import { W } from "../dwTimes";
import { Bubble, Burst, Dust, Glow, SpeedLines } from "../fx";
import { Portal, Svg } from "../props";
import { INK, type Look } from "../Puppet";
import { poseAt, smooth, snap, tw } from "../rig";
import { Stage } from "../setsDW";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { Brawl, Emo, ol, useOD } from "./dwA";
import { pop, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";

const cross = (t: number, at: number, x: number, y: number, s = 1) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(t, at) * s}) rotate(-8deg)`, fontFamily: "Bebas Neue", fontSize: 200, color: "#E5333B", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke", zIndex: 55, lineHeight: 1 }}>✗</div>
  );

/* ── 8. Plan: a new Logan from another universe. The short one, the eye-patch one, the busy one, the too-handsome one ── */
export const ShopD: React.FC = () => {
  const { t, at } = useOD("shop");
  const SL: [number, Look, string, number][] = [[W.short, LOGAN_SHORT, "TOO SHORT", 190], [W.patch, LOGAN_PATCH, "TOO PIRATE", 420], [W.hulk, LOGAN, "BUSY (FIGHTING A BIG GREEN GUY)", 650], [W.superman, LOGAN_CAPE, "TOO… SUPER?", 880]];
  const shelf = t >= W.short - 0.25;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place={shelf ? "shop" : "office"} t={t} z={1.04} oy={1500}>
        {!shelf && (
          <>
            <Svg>
              <Portal x={800} y={FRONT - 230} r={190 * smooth(c01((t - W.newW) / 0.5))} t={t} rgb="255,160,60" />
            </Svg>
            <Fig who={WADE} name="WADE" x={tw(t, [[W.plan, 300], [W.newW + 0.6, 340], [W.newW + 1.6, 800]])} y={FRONT} s={1 - 0.5 * c01((t - W.newW - 1.2) / 0.5)} pose={t > W.newW + 0.6 ? walking(t, 1.8) : poseAt(t, [[W.plan, "think"], [W.plan + 0.7, "raiseR"]])} eyes="happy" mouth="grin" t={t} holdR={pad} opacity={1 - c01((t - W.newW - 1.6) / 0.2)} />
          </>
        )}
        {shelf && (
          <>
            {SL.map(([a, look, , x], i) => {
              const k = pop(t, a);
              if (k <= 0) return null;
              const busy = i === 2;
              return <Fig key={i} who={look} name="LOGAN" x={x} y={1150 + (1 - k) * 40} s={0.95} pose={busy ? "punch" : i === 3 ? "hips" : "cross"} eyes={i === 3 ? "smug" : "angry"} mouth={i === 3 ? "smirk" : "flat"} t={t} seed={i} tagK={k} opacity={busy ? 0.35 : 1} />;
            })}
            <Brawl t={t} x={650} y={1020} r={110} on={pop(t, W.hulk) * 0.9} cols={[C.logan, "#4AD86A"]} />
            <Fig who={WADE} name="WADE" x={540} y={FRONT + 110} s={0.86} pose={poseAt(t, [[W.short, "think"], [W.short + 0.7, "shrug"], [W.patch + 0.5, "facepalm"], [W.hulk + 0.6, "surrender"], [W.superman + 0.5, "shrug"]])} eyes="side" mouth="wavy" t={t} gaze={Math.sin(t * 1.4) * 0.6} />
          </>
        )}
      </Stage>
      {tag(t, W.plan + 0.1, "PLAN: SIMPLE 💡", 540, 300, "#FFD43B", INK, -3, 66, W.newW)}
      {tag(t, W.newW + 0.1, "GET A NEW LOGAN FROM ANOTHER UNIVERSE", 540, 300, "#fff", INK, 2, 42, W.short - 0.3)}
      {shelf && tag(t, W.short - 0.2, "LOGAN SHOPPING 🛒", 540, 300, C.logan, "#fff", -2, 64)}
      {SL.map(([a, , text, x], i) => (
        <React.Fragment key={i}>
          {cross(t, a + 0.65, 540 + (x - 540) * 1.04, 980, 0.8)}
          {tag(t, a + 0.3, text, Math.max(330, Math.min(750, x)), 480 + (i % 2) * 90, "#fff", INK, i % 2 ? 3 : -3, i === 2 ? 36 : 50, i < 3 ? SL[i + 1][0] + 0.1 : 999)}
          <Sfx at={at(a)} src={S(["plop", "pop", "punch", "sparkle"][i])} vol={0.25} />
          <Sfx at={at(a + 0.65)} src={S("tapedown")} vol={0.2} />
        </React.Fragment>
      ))}
      <Sfx at={at(W.newW)} src={S("magic")} vol={0.22} />
      <Sfx at={at(W.newW + 1.5)} src={S("zipup")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 9. Finally: one lying drunk in a bar. Paradox: this is the worst one ── */
export const BarD: React.FC = () => {
  const { t, at } = useOD("bar");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="bar" t={t} z={1.16}>
        <Svg>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${560 + i * 70} ${FRONT - 176}) rotate(${i === 2 ? 80 : 0})`}>
              <rect x={-16} y={-60} width={32} height={60} rx={6} fill="#FFE9A8" opacity={0.85} {...ol} />
            </g>
          ))}
        </Svg>
        <Fig who={LOGAN} name="LOGAN" x={700} y={FRONT - 30} s={1} rot={t > W.worst ? 14 : 22 + Math.sin(t * 1.5) * 3} pose={t > W.worst ? "shrug" : "limp"} eyes={t > W.worst ? "angry" : "closed"} mouth={t > W.worst ? "frown" : "wavy"} t={t} tagRot={10} />
        <Fig who={WADE} name="WADE" x={tw(t, [[W.atLast, -150], [W.bar, 300]])} y={FRONT} s={1} pose={t < W.bar ? walking(t, 1.6) : poseAt(t, [[W.bar, "point"], [W.thisOne, "cheer"], [W.worst, "facepalm"]])} eyes="happy" mouth="grin" t={t} holdL={pad} />
      </Stage>
      <Emo t={t} at={W.bar + 0.2} x={880} y={900} e="💤" size={90} until={W.worst} />
      {tag(t, W.atLast + 0.1, "FINALLY FOUND ONE…", 540, 300, "#fff", INK, -3, 60, W.bar + 0.1)}
      {tag(t, W.bar + 0.2, "…ASLEEP IN A BAR 🍺", 540, 300, "#E8C86A", INK, 2, 62, W.thisOne)}
      <Bubble t={t} at={W.thisOne} until={W.worst + 1.3} x={300} y={540} tx={300} ty={780} r={150} fill="#fff">
        <g transform="scale(0.754)">
        <text x={0} y={-6} textAnchor="middle" fontFamily="Bebas Neue" fontSize={52} fill={INK}>THIS ONE?!</text>
        <text x={0} y={34} textAnchor="middle" fontFamily="Bebas Neue" fontSize={26} fill={C.paradox}>— PARADOX</text>
      </g>
      </Bubble>
      {stamp(t, W.worst + 0.2, "WORST. LOGAN. EVER.", 560, 800, "#E5333B", -7, 84)}
      <Sfx at={at(W.bar)} src={S("popin")} vol={0.22} />
      <Sfx at={at(W.thisOne)} src={S("blip")} vol={0.25} />
      <Sfx at={at(W.worst + 0.2)} src={S("tapedown")} vol={0.32} />
      <Sfx at={at(W.worst + 0.7)} src={S("wahwah")} vol={0.22} />
    </AbsoluteFill>
  );
};

/* ── 10. Pruned: off to the Void, the multiverse dustbin. They start fighting at once ── */
export const VoidD: React.FC = () => {
  const { t, at } = useOD("void");
  const POOF = 58.2;
  const inVoid = t >= W.void - 0.3;
  const drop = c01((t - W.void) / 0.5);
  const brawl = c01((t - W.brawl - 0.3) / 0.3);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!inVoid ? (
        <Stage place="office" t={t} z={1.1} oy={1500} x={shk(t, POOF, 10)}>
          <Svg>
            <g transform={`translate(330 ${FRONT - 150})`}>
              <rect x={-60} y={0} width={120} height={150} fill="#6A4424" {...ol} />
              <circle cx={0} cy={-10 + (t > POOF - 0.1 ? 12 : 0)} r={44} fill="#E5333B" {...ol} />
              <text x={0} y={90} textAnchor="middle" fontFamily="Bebas Neue" fontSize={40} fill="#fff">PRUNE</text>
            </g>
          </Svg>
          <Fig who={PARADOX} name="PARADOX" x={170} y={FRONT} s={0.9} pose={poseAt(t, [[W.prune, "hips"], [POOF - 0.5, "point"], [POOF + 0.3, "cross"]])} eyes="smug" mouth="smirk" t={t} />
          {t < POOF + 0.15 && (
            <>
              <Fig who={WADE} name="WADE" x={620} y={FRONT} s={0.95 * (1 - c01((t - POOF) / 0.15))} flip pose="surrender" eyes="shocked" mouth="o" t={t} />
              <Fig who={LOGAN} name="LOGAN" x={880} y={FRONT} s={0.95 * (1 - c01((t - POOF) / 0.15))} flip pose="cross" eyes="angry" mouth="flat" t={t} />
            </>
          )}
          <Dust t={t} at={POOF} x={620} y={FRONT - 100} />
          <Dust t={t} at={POOF + 0.05} x={880} y={FRONT - 100} />
        </Stage>
      ) : (
        <Stage place="void" t={t} z={1.14} x={shk(t, W.void + 0.5, 12)}>
          {brawl < 1 && (
            <>
              <Fig who={WADE} name="WADE" x={360} y={FRONT - (1 - drop) * 1500} s={1} pose={drop < 1 ? "flail" : t > W.brawl ? "punch" : "land"} eyes={t > W.brawl ? "angry" : "dizzy"} mouth="teeth" t={t} />
              <Fig who={LOGAN} name="LOGAN" x={720} y={FRONT - (1 - c01((t - W.void - 0.15) / 0.5)) * 1500} s={1} flip pose={t > W.brawl ? "punch" : "land"} eyes="angry" mouth="teeth" t={t} />
            </>
          )}
          <Dust t={t} at={W.void + 0.5} x={360} y={FRONT} />
          <Dust t={t} at={W.void + 0.65} x={720} y={FRONT} />
          <Brawl t={t} x={540} y={FRONT - 190} r={230} on={snap(brawl)} />
          {brawl > 0 && (
            <>
              <Sticker x={540 + Math.cos(t * 5) * 250} y={FRONT - 420 + Math.sin(t * 5) * 60} name="WADE" col={C.wade} k={0.8} rot={Math.sin(t * 9) * 14} z={25} />
              <Sticker x={540 - Math.cos(t * 5) * 250} y={FRONT - 420 - Math.sin(t * 5) * 60} name="LOGAN" col={C.logan} k={0.8} rot={-Math.sin(t * 9) * 14} z={25} />
            </>
          )}
        </Stage>
      )}
      {tag(t, W.prune + 0.6, "BOTH: DELETED 🗑️", 560, 300, "#E5333B", "#fff", -3, 64, W.where)}
      {tag(t, W.where + 0.1, "SENT WHERE? 🤔", 540, 300, "#fff", INK, 2, 66, W.void - 0.2)}
      {tag(t, W.void + 0.1, "THE VOID", 540, 280, "#5A3A20", "#fff", -3, 92, W.healing - 0.1)}
      {tag(t, W.void + 0.6, "MULTIVERSE DUSTBIN 🗑️", 540, 400, "#fff", INK, 2, 52, W.healing - 0.1)}
      {tag(t, W.healing + 0.1, "HEALING FACTOR ×2", 540, 290, "#4AD86A", INK, -3, 64)}
      {tag(t, W.healing + 1.2, "= FIGHT NEVER ENDS ♻️", 540, 410, "#fff", INK, 2, 54)}
      <Sfx at={at(POOF - 0.1)} src={S("blip")} vol={0.25} />
      <Sfx at={at(POOF)} src={S("pop")} vol={0.35} />
      <Sfx at={at(W.void + 0.5)} src={S("land")} vol={0.3} />
      <Sfx at={at(W.brawl + 0.3)} src={S("punch")} vol={0.25} />
      <Sfx at={at(W.brawl + 0.9)} src={S("knock")} vol={0.2} />
      <Sfx at={at(W.brawl + 1.5)} src={S("boing")} vol={0.2} />
      <Sfx at={at(W.healing + 1.2)} src={S("squeak")} vol={0.2} />
    </AbsoluteFill>
  );
};

const Flames: React.FC<{ x: number; y: number; t: number; k: number }> = ({ x, y, t, k }) =>
  k <= 0 ? null : (
    <Svg z={12}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = -Math.PI / 2 + (i - 3) * 0.5;
        const h = (90 + 40 * Math.sin(t * 18 + i * 2)) * k;
        return <path key={i} d={`M${x + Math.cos(a) * 80 - 26},${y + Math.sin(a) * 110 + 30} q26,${-h} 26,${-h - 40} q10,40 26,${h + 40} Z`} fill={i % 2 ? "#FFD43B" : "#F2792E"} {...ol} />;
      })}
    </Svg>
  );

/* ── 11. Someone arrives. "Captain America?" No: Johnny, the flame guy. Caught in five seconds ── */
export const JohnnyD: React.FC = () => {
  const { t, at } = useOD("johnny");
  const reveal = t >= W.johnny + 0.9;
  const fire = c01((t - W.torch) / 0.3) * (1 - c01((t - W.caught - 0.5) / 0.2));
  const up = smooth(c01((t - W.flies) / 0.8)) - smooth(c01((t - W.caught - 0.5) / 0.4));
  const jx = tw(t, [[W.someone, 1250], [W.someone + 1.3, 760]]);
  const net = c01((t - W.caught - 0.15) / 0.35);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="void" t={t} z={1.1}>
        <Fig who={WADE} name="WADE" x={230} y={FRONT} s={0.95} pose={poseAt(t, [[W.someone, "think"], [W.cap, "cheer"], [W.no, "limp"], [W.johnny + 0.9, "shrug"], [W.flies, "point"]])} eyes={t > W.cap && t < W.no ? "happy" : "side"} mouth={t > W.cap && t < W.no ? "grin" : "flat"} t={t} gaze={0.6} />
        <Fig who={LOGAN} name="LOGAN" x={420} y={FRONT + 30} s={0.95} pose="cross" eyes="angry" mouth="flat" t={t} gaze={0.6} />
        <Flames x={jx} y={FRONT - 90 - up * 520} t={t} k={fire} />
        <Fig who={JOHNNY} name={reveal ? "JOHNNY" : "???"} x={jx} y={FRONT - up * 520} s={0.98} flip pose={t < W.someone + 1.3 ? walking(t, 1.3) : fire > 0 ? "cheer" : t > W.caught + 0.5 ? "limp" : "hips"} eyes={t > W.caught + 0.5 ? "dizzy" : "happy"} mouth={t > W.caught + 0.5 ? "wavy" : "grin"} t={t} tint={reveal ? undefined : "brightness(0)"} z={13} />
        <Svg z={14}>
          {net > 0 && (
            <g transform={`translate(${jx} ${FRONT - 1100 + net * 240 + smooth(c01((t - W.caught - 0.5) / 0.4)) * 520})`}>
              <path d="M-130,0 Q0,-90 130,0 L110,250 L-110,250 Z" fill="rgba(255,255,255,0.25)" {...ol} />
              {[-80, -40, 0, 40, 80].map((k) => <path key={k} d={`M${k},-40 L${k * 0.85},250`} stroke={INK} strokeWidth={3} />)}
              {[40, 110, 180].map((k) => <path key={k} d={`M-120,${k} L120,${k}`} stroke={INK} strokeWidth={3} />)}
            </g>
          )}
        </Svg>
      </Stage>
      <Bubble t={t} at={W.cap} until={W.johnny + 0.7} x={300} y={640} tx={250} ty={900} r={140}>
        <g transform="scale(0.808)">
        <text x={0} y={-10} textAnchor="middle" fontSize={70}>🛡️⭐</text>
        <text x={0} y={46} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={INK}>CAPTAIN?!</text>
      </g>
      </Bubble>
      {tag(t, W.someone + 0.1, "SOMEONE'S COMING… 👀", 540, 300, "#fff", INK, -3, 58, W.cap)}
      {t < W.johnny + 0.9 && stamp(t, W.no, "NOPE", 330, 640, "#E5333B", -12, 120)}
      {tag(t, W.johnny + 0.9, "SAME FACE · DIFFERENT GUY", 540, 300, C.johnny, "#fff", 2, 52, W.torch)}
      {tag(t, W.torch + 0.05, "JOHNNY, THE FLAME GUY 🔥", 540, 300, "#F2792E", "#fff", -3, 56, W.caught)}
      {tag(t, W.caught + 0.2, "CAUGHT IN 5 SECONDS ⏱️", 540, 300, "#fff", INK, 2, 60)}
      <Sfx at={at(W.cap)} src={S("sparkle")} vol={0.22} />
      <Sfx at={at(W.no)} src={S("scratch")} vol={0.3} />
      <Sfx at={at(W.johnny + 0.9)} src={S("popin")} vol={0.25} />
      <Sfx at={at(W.torch)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(W.flies)} src={S("slideup")} vol={0.25} />
      <Sfx at={at(W.caught + 0.2)} src={S("snatch")} vol={0.3} />
      <Sfx at={at(W.caught + 0.6)} src={S("slidedown")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 12. Cassandra, queen of the Void: the professor's twin, same powers, full villain. Johnny pays for Wade's lie ── */
export const CassD: React.FC = () => {
  const { t, at } = useOD("cass");
  const poof = t >= W.dead - 0.25;
  const poke = c01((t - W.mind) / 0.4) * (1 - c01((t - W.blame) / 0.3));
  const cx = 760 - poke * 220;
  const LIST: [number, string][] = [[W.bald, "SAME BALD HEAD ✓"], [W.bald + 1.0, "SAME POWERS ✓"], [W.bald + 2.0, "FULL VILLAIN MODE 😈"]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="void" t={t} z={1.1} x={shk(t, W.dead - 0.25, 10)}>
        <Svg>
          <g transform={`translate(790 ${FRONT})`}>
            <path d="M-120,0 L-120,-330 Q0,-420 120,-330 L120,0 Z" fill="#5A4A6A" {...ol} />
            <rect x={-140} y={-110} width={280} height={110} rx={14} fill="#7A6A8A" {...ol} />
          </g>
        </Svg>
        <Fig who={CASSANDRA} name="CASSANDRA" x={cx} y={FRONT - (poke > 0 ? 0 : 60)} s={1} flip pose={poke > 0 ? "pointL" : poseAt(t, [[W.queen, "hips"], [W.twin, "cross"], [W.blame + 0.6, "think"], [W.johnnyThen, "raiseR"], [W.dead, "hips"]])} eyes={t > W.johnnyThen ? "angry" : "smug"} mouth="smirk" t={t} z={6} />
        <Fig who={WADE} name="WADE" x={380} y={FRONT} s={0.95} pose={poseAt(t, [[W.queen, "stand"], [W.mind, "surrender"], [W.blame, "pointL"], [W.dead, "surrender"], [W.sorry, "shrug"]])} eyes={poke > 0 ? "dizzy" : t > W.dead ? "shocked" : "side"} mouth={poke > 0 ? "wavy" : t > W.sorry ? "wavy" : "o"} t={t} />
        {!poof && <Fig who={JOHNNY} name="JOHNNY" x={170} y={FRONT + 40} s={0.85} pose={t > W.blame ? "surrender" : "limp"} eyes={t > W.blame ? "shocked" : "sad"} mouth="o" t={t} />}
        <Dust t={t} at={W.dead - 0.25} x={170} y={FRONT - 60} w={1.3} />
        {poof && <Sticker x={180} y={FRONT + 30 - 200 * (1 - c01((t - W.dead + 0.25) / 0.4))} name="JOHNNY" col={C.johnny} k={0.8} rot={-20 + 50 * c01((t - W.dead + 0.25) / 0.4)} z={8} />}
        {poke > 0 && (
          <Svg z={9}>
            {[0, 1, 2].map((i) => <path key={i} d={`M${330 + i * 26},${FRONT - 250 - i * 10} q14,-${20 + Math.sin(t * 20 + i) * 10} 28,0`} stroke="#B06AC8" strokeWidth={6} fill="none" strokeLinecap="round" />)}
          </Svg>
        )}
      </Stage>
      {poke > 0 && [0, 1, 2].map((i) => <Emo key={i} t={t} at={W.mind + 0.5 + i * 0.5} x={200 + i * 110} y={760 - i * 40} e={["🌮", "🦄", "💭"][i]} size={76} until={W.blame} rise={50} />)}
      {tag(t, W.queen + 0.1, "QUEEN OF THE VOID 👑", 540, 280, C.cass, "#fff", -3, 62, W.twin)}
      {tag(t, W.twin + 0.05, "THE PROFESSOR'S TWIN SISTER", 540, 280, "#fff", INK, 2, 50, W.bald)}
      {LIST.map(([a, text], i) => tag(t, a + 0.05, text, 430, 280 + i * 100, i === 2 ? "#E5333B" : "#fff", i === 2 ? "#fff" : INK, i % 2 ? 2 : -2, 52, W.mind - 0.1))}
      {tag(t, W.mind + 0.15, "READS MINDS · FINGERS IN 🧠", 540, 280, "#B06AC8", "#fff", -3, 50, W.blame)}
      <Bubble t={t} at={W.blame + 0.2} until={W.johnnyThen + 0.4} x={420} y={560} tx={330} ty={880} r={150}>
        <g transform="scale(0.754)">
        <text x={0} y={-14} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill={INK}>JOHNNY SAID</text>
        <text x={0} y={30} textAnchor="middle" fontFamily="Bebas Neue" fontSize={44} fill="#E5333B">BAD THINGS!</text>
        <text x={0} y={76} textAnchor="middle" fontSize={40}>👉</text>
      </g>
      </Bubble>
      {stamp(t, W.dead + 0.1, "R.I.P. JOHNNY", 420, 620, "#E5333B", -8, 96)}
      {tag(t, W.sorry + 0.05, "SORRY, JOHNNY 🙏", 420, 800, "#fff", INK, 3, 58)}
      <Sfx at={at(W.queen + 0.1)} src={S("sting")} vol={0.16} />
      {LIST.map(([a], i) => <Sfx key={i} at={at(a + 0.05)} src={S(["tick", "tick", "glitch"][i])} vol={0.22} />)}
      <Sfx at={at(W.mind + 0.1)} src={S("squeak")} vol={0.25} />
      <Sfx at={at(W.blame + 0.2)} src={S("blip")} vol={0.22} />
      <Sfx at={at(W.johnnyThen + 0.5)} src={S("snap")} vol={0.3} />
      <Sfx at={at(W.dead - 0.25)} src={S("pop")} vol={0.32} />
      <Sfx at={at(W.sorry)} src={S("crickets")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 13. They escape and meet the nice one with great hair, and the prettiest dog ── */
export const NiceD: React.FC = () => {
  const { t, at } = useOD("nice");
  const run = c01((t - W.escape) / 1.6);
  const stop = t > W.nice - 0.1;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="void" t={t} z={1.1} x={stop ? 0 : -200 + run * 200}>
        <Fig who={WADE} name="WADE" x={-80 + run * 480} y={FRONT} s={0.95} pose={stop ? poseAt(t, [[W.nice, "stand"], [W.hair, "surrender"], [W.dog, "cheer"]]) : walking(t, 2.2)} eyes={stop ? "shocked" : "angry"} mouth={stop ? "o" : "teeth"} t={t} gaze={0.7} />
        <Fig who={LOGAN} name="LOGAN" x={-250 + run * 480} y={FRONT + 30} s={0.95} pose={stop ? "cross" : walking(t + 0.3, 2.2)} eyes="angry" mouth="flat" t={t} gaze={0.7} />
        <Fig who={NICE} name="NICE WADE" x={tw(t, [[W.nice, 1250], [W.nice + 0.9, 760]])} y={FRONT} s={1} flip pose={poseAt(t, [[W.nice, "wave"], [W.hair, "hips"], [W.dog, "pointL"]])} eyes="happy" mouth="smile" t={t} />
        <Svg z={10}>
          <Dog x={tw(t, [[W.dog, 1300], [W.dog + 0.8, 930]])} y={FRONT + 60 - Math.abs(Math.sin(t * 9)) * 14} s={0.85} t={t} flip />
        </Svg>
        {t > W.dog + 0.8 && <Sticker x={930} y={FRONT - 120} name="DOG WADE" col="#C8A070" k={pop(t, W.dog + 0.8) * 0.7} rot={4} z={11} />}
      </Stage>
      <SpeedLines t={t} x={200} y={1250} dx={1} dy={0} on={stop ? 0 : 1} />
      {[0, 1, 2, 3].map((i) => <Emo key={i} t={t} at={W.hair + i * 0.25} x={650 + i * 80} y={840 + (i % 2) * 120} e="✨" size={70} until={W.dog + 1} />)}
      {[0, 1, 2].map((i) => <Emo key={`h${i}`} t={t} at={W.prettiest + 0.4 + i * 0.3} x={820 + i * 60} y={1180} e="💖" size={64} rise={90} />)}
      {tag(t, W.escape + 0.1, "RUN! 🏃🏃", 540, 300, "#fff", INK, -3, 72, W.nice)}
      {tag(t, W.nice + 0.9, "THE NICE ONE", 540, 290, C.nice, INK, 2, 70, W.dog)}
      {tag(t, W.hair + 0.1, "GREAT HAIR · HANDSOME · INNOCENT", 540, 400, "#fff", INK, -2, 42, W.dog)}
      {tag(t, W.prettiest + 0.1, "WORLD'S PRETTIEST DOG*", 540, 290, "#F2A6C8", INK, -3, 58)}
      {tag(t, W.prettiest + 0.9, "*DEBATABLE", 700, 390, "#fff", INK, 4, 40)}
      <Sfx at={at(W.escape + 0.1)} src={S("zipup")} vol={0.22} />
      <Sfx at={at(W.nice + 0.9)} src={S("sparkle")} vol={0.25} />
      <Sfx at={at(W.dog + 0.4)} src={S("squeak")} vol={0.25} />
      <Sfx at={at(W.prettiest + 0.4)} src={S("marimba")} vol={0.22} />
    </AbsoluteFill>
  );
};

/* ── 14. They wake up to a resistance team: heroes the world forgot ── */
export const TeamD: React.FC = () => {
  const { t, at } = useOD("team");
  const open = smooth(c01((t - W.woke) / 0.9));
  const N: [number, Look, string, number][] = [[W.names, TEAM.ELEKTRA, "ELEKTRA", 190], [W.names + 0.75, TEAM.BLADE, "BLADE", 420], [W.names + 1.45, TEAM.GAMBIT, "GAMBIT", 650], [W.names + 2.3, TEAM.LAURA, "LAURA", 880]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="void" t={t} z={1.08}>
        {N.map(([a, look, name, x], i) => {
          const k = pop(t, a);
          return k <= 0 ? null : <Fig key={name} who={look} name={name} x={x} y={FRONT + (i % 2) * 40 + (1 - k) * 60} s={0.9} pose={i === 3 ? "wave" : (["hips", "cross", "shrug"] as const)[i]} eyes={i === 1 ? "angry" : "normal"} mouth={i === 2 ? "smirk" : "flat"} t={t} seed={i} tagK={k} />;
        })}
        {t > W.forgotten && (
          <Svg z={20}>
            {[100, 980].map((x, i) => (
              <g key={x} transform={`translate(${x} 600) scale(${pop(t, W.forgotten + i * 0.2) * (i ? -1 : 1)} ${pop(t, W.forgotten + i * 0.2)})`} opacity={0.8}>
                {[0, 1, 2, 3].map((k) => <path key={k} d={`M-100,-100 L${120 * Math.cos(k * 0.5)},${120 * Math.sin(k * 0.5) + 40}`} stroke="#fff" strokeWidth={3} />)}
                {[40, 80, 120].map((r) => <path key={r} d={`M${-100 + r},-100 A${r},${r} 0 0,1 ${-100 + r * Math.cos(1.5)},${-100 + r * Math.sin(1.5)}`} stroke="#fff" strokeWidth={3} fill="none" />)}
              </g>
            ))}
          </Svg>
        )}
      </Stage>
      <AbsoluteFill style={{ background: "#000", height: 960 * (1 - open), zIndex: 70 }} />
      <AbsoluteFill style={{ background: "#000", top: 960 + 960 * open, height: 960, zIndex: 70 }} />
      {tag(t, W.woke + 0.7, "WAKE UP… A SECRET TEAM 🤫", 540, 290, "#fff", INK, -3, 56, W.laura)}
      {tag(t, W.laura + 0.05, "↑ THE KID FROM 'LOGAN' 🎬", 700, 1060, "#E8B04A", INK, 3, 46, W.forgotten + 1.4)}
      {tag(t, W.forgotten + 0.1, "HEROES THE WORLD FORGOT 🕸️", 540, 290, "#5A4A6A", "#fff", 2, 54)}
      {N.map(([a], i) => <Sfx key={i} at={at(a)} src={S(["plop", "pop", "blip", "marimba"][i])} vol={0.25} />)}
      <Sfx at={at(W.woke)} src={S("slideup")} vol={0.15} />
      <Sfx at={at(W.forgotten + 0.1)} src={S("dust")} vol={0.2} />
    </AbsoluteFill>
  );
};

/* ── 15. They attack the base (a giant skeleton). Bucket on her head: power off. She's shot, Logan saves her, she opens a portal home ── */
export const BaseD: React.FC = () => {
  const { t, at } = useOD("base");
  const inside = t >= W.base - 0.2;
  const CL = W.helmet + 0.9;
  const on = t >= CL && t < W.saves + 0.7;
  const off = c01((t - W.saves - 0.7) / 0.5);
  const shot = t >= W.shot + 0.35 && t < W.saves + 0.9;
  const pr = smooth(c01((t - W.thanks - 1.8) / 0.6));
  const go = c01((t - W.home - 0.05) / 0.55);
  const drop = c01((t - W.helmet - 0.5) / 0.4);
  const cx = 800, cy = FRONT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!inside ? (
        <Stage place="void" t={t} z={1.1} x={(t - W.attack) * 60}>
          {[TEAM.LAURA, TEAM.GAMBIT, TEAM.BLADE, TEAM.ELEKTRA, LOGAN, WADE].map((who, i) => (
            <Fig key={i} who={who} name={i === 4 ? "LOGAN" : i === 5 ? "WADE" : undefined} x={-520 + i * 150 + (t - W.attack + 0.4) * 330} y={FRONT + (i % 2) * 44} s={0.86} pose={walking(t + i * 0.13, 2.4)} eyes="angry" mouth="teeth" t={t} seed={i} />
          ))}
        </Stage>
      ) : (
        <Stage place="void" t={t} z={1.06} x={shk(t, CL, 10) + shk(t, W.shot + 0.35, 14)}>
          <Svg>
            <GiantBones x={300} y={FRONT - 150} s={1.15} />
            <Portal x={540} y={FRONT - 330} r={210 * pr} t={t} rgb="255,170,60" />
          </Svg>
          <Fig who={CASSANDRA} name="CASSANDRA" x={cx} y={cy} s={0.98} flip rot={shot ? -78 : 0} pose={shot ? "limp" : on ? "flail" : t > W.thanks ? poseAt(t, [[W.thanks, "hips"], [W.thanks + 1.5, "raiseR"]]) : "hips"} eyes={shot ? "closed" : on ? "dizzy" : t > W.thanks ? "happy" : "angry"} mouth={on ? "wavy" : t > W.thanks ? "smile" : "smirk"} t={t} z={5} tagK={on || shot ? 0 : 1} />
          <Svg z={6}>
            {t > W.helmet + 0.5 && off < 1 && <Bucket x={cx + (shot ? -170 : 0) + off * 420} y={(shot ? cy - 70 : cy - 215) - (1 - drop) * 900 - Math.sin(off * Math.PI) * 300} s={1.05} rot={(shot ? -78 : 0) + off * 400} />}
            {t > W.thanks + 1.5 && pr < 1 && <circle cx={cx - 90} cy={cy - 250} r={30} fill="none" stroke="#FFB84A" strokeWidth={10} />}
          </Svg>
          <Fig who={LOGAN} name="LOGAN" x={tw(t, [[W.saves, 380], [W.saves + 0.6, 620], [W.thanks, 420], [W.home, 420], [W.home + 0.5, 540]])} y={FRONT + 30 - go * 300} s={0.95 * (1 - go * 0.8)} pose={t > W.saves + 0.5 && t < W.thanks ? "raiseR" : go > 0 ? "cheer" : "cross"} eyes={t > W.shot + 0.35 && t < W.thanks ? "shocked" : "angry"} mouth="flat" t={t} opacity={1 - c01((go - 0.8) / 0.2)} z={7} />
          <Fig who={WADE} name="WADE" x={tw(t, [[W.home, 200], [W.home + 0.55, 520]])} y={FRONT - go * 300} s={0.95 * (1 - go * 0.8)} pose={go > 0 ? "cheer" : poseAt(t, [[W.base, "think"], [CL, "cheer"], [W.shot + 0.35, "surrender"], [W.thanks, "cheer"]])} eyes={t > W.shot + 0.35 && t < W.thanks ? "shocked" : "happy"} mouth="grin" t={t} opacity={1 - c01((go - 0.8) / 0.2)} z={7} />
          {on && !shot && <Sticker x={cx} y={cy - 330} name="POWER: OFF" col="#8A929E" k={pop(t, W.powerOff)} rot={5} z={9} />}
        </Stage>
      )}
      <SpeedLines t={t} x={300} y={1250} dx={1} dy={0} on={inside ? 0 : 1} />
      <Burst t={t} at={W.shot + 0.35} x={860} y={1080} r={150} word="BANG" color="#F2792E" />
      <FlashW t={t} at={W.home + 0.6} len={0.4} k={0.8} />
      {tag(t, W.attack + 0.1, "ATTACK THE BASE! ⚔️", 540, 300, "#E5333B", "#fff", -3, 66, W.base - 0.3)}
      {tag(t, W.base + 0.1, "THE BASE: A GIANT SKELETON ☠️", 540, 280, "#E9E2D0", INK, 2, 50, W.helmet + 0.3)}
      {tag(t, W.helmet + 0.4, "HELMET ON HER HEAD 🪣", 540, 280, "#A8B0BC", INK, -3, 56, W.shot)}
      {tag(t, W.shot + 0.5, "SHE'S SHOT!", 540, 280, "#E5333B", "#fff", 2, 66, W.saves + 0.2)}
      {tag(t, W.saves + 0.3, "LOGAN PULLS IT OFF · SAVES HER", 540, 280, C.logan, "#fff", -2, 48, W.thanks)}
      {tag(t, W.thanks + 0.1, "THANK-YOU GIFT:", 540, 270, "#fff", INK, -3, 56, W.home + 0.6)}
      {tag(t, W.thanks + 1.9, "A PORTAL HOME 🌀", 540, 380, "#FFB84A", INK, 2, 62, W.home + 0.6)}
      <Sfx at={at(W.attack + 0.1)} src={S("whooshtight")} vol={0.22} />
      <Sfx at={at(W.base + 0.1)} src={S("rumble")} vol={0.2} />
      <Sfx at={at(CL)} src={S("clang")} vol={0.3} />
      <Sfx at={at(W.powerOff)} src={S("zipdown")} vol={0.25} />
      <Sfx at={at(W.shot + 0.35)} src={S("pop")} vol={0.35} />
      <Sfx at={at(W.saves + 0.7)} src={S("boing")} vol={0.25} />
      <Sfx at={at(W.thanks + 1.8)} src={S("magic")} vol={0.25} />
      <Sfx at={at(W.home + 0.1)} src={S("zipup")} vol={0.25} />
    </AbsoluteFill>
  );
};
export { Glow, snap };
