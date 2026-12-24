import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { cure, CURE_GREEN, DOC_OCK, ELECTRO, Glider, GOBLIN, LIZARD, MAY, PETER, PETER_SUIT, PumpkinBomb, RUNE, runeHand, SANDMAN, SPIDEY, STRANGE } from "../castNWH";
import { Bubble, Burst, Glow, SpeedLines } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { poseAt, smooth } from "../rig";
import { Cam } from "../sets";
import { Apartment, Basement, Bridge, Car, Cell, MirrorDim } from "../setsNWH";
import { AT, W } from "../nwhTimes";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, tag } from "./lokiS2a";
import { stamp, useOTn } from "./nwhA";

/* ── 10. on the bridge: Doc Ock, four metal arms, "Hello, Peter" ── */
export const OckN: React.FC = () => {
  const { t, at } = useOTn("ock");
  const RISE = W.ockIn + 1.0, HELLO = W.hello;
  const r = smooth(c01((t - RISE) / 0.9));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450} x={shk(t, RISE + 0.4, 10)}>
        <Bridge t={t} cam={t * 6} />
        <Svg>
          <Car x={180} col="#3A78C8" />
          <Car x={960} col="#F2C040" rot={t > RISE + 0.3 ? -8 * c01((t - RISE - 0.3) / 0.3) : 0} />
        </Svg>
        <Actor who={SPIDEY} x={280} y={FRONT - 60} s={1.05} pose={t > HELLO ? "surrender" : "block"} eyes={t > HELLO ? "shocked" : "normal"} t={t} seed={1} />
        <Actor who={DOC_OCK} x={720} y={FRONT - 60 - 260 * r} s={1.15} flip pose={t > HELLO ? "wave" : "hips"} eyes="smug" mouth={t > HELLO && t < HELLO + 0.5 ? "open" : "smirk"} t={t} seed={2} opacity={c01((t - W.ockIn - 0.2) / 0.4)} />
      </Cam>
      {tag(t, W.ockIn + 0.4, "DOC OCK 🐙 (4 METAL ARMS)", 540, 320, "#fff", INK, -3, 70, HELLO - 0.1)}
      {t > HELLO && (
        <div style={{ position: "absolute", left: 600, top: 380, transform: `translate(-50%,0) scale(${pop(t, HELLO)}) rotate(-4deg)`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "10px 40px 0", ...big(110, INK, 0), boxShadow: `8px 8px 0 ${INK}` }}>
          "HELLO, PETER." 👋
        </div>
      )}
      <Sfx at={at(W.ockIn + 0.2)} src={S("rumble")} vol={0.3} />
      <Sfx at={at(RISE)} src={S("clang")} vol={0.3} />
      <Sfx at={at(RISE + 0.4)} src={S("thud")} vol={0.3} />
      <Sfx at={at(HELLO)} src={S("popin")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 11. Ock pulls the mask off: "You're not my Peter Parker" ── */
export const WrongN: React.FC = () => {
  const { t, at } = useOTn("wrong");
  const PULL = W.confused + 0.2, Q = W.neeAara;
  const off = t > PULL + 0.3;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.4} ox={540} oy={1300}>
        <Bridge t={t} />
        <Actor who={off ? PETER_SUIT : SPIDEY} x={360} y={FRONT - 30} s={1.1} pose={off ? "shrug" : "block"} eyes={off ? "side" : "normal"} mouth={off ? "wavy" : undefined} t={t} seed={1} />
        <Actor who={DOC_OCK} x={720} y={FRONT - 120} s={1.15} flip pose={t > Q ? "think" : "point"} eyes={t > PULL ? "side" : "smug"} mouth="flat" t={t} seed={2} />
      </Cam>
      <Bubble t={t} at={PULL + 0.4} x={820} y={520} tx={740} ty={760} icon="?" />
      {stamp(t, Q + 0.6, "WRONG PETER", 380, 470, "#E5333B", -10, 92)}
      {tag(t, Q, "\"WHO ARE YOU?\"", 600, 330, "#fff", INK, 3, 68)}
      <Sfx at={at(PULL)} src={S("snatch")} vol={0.3} />
      <Sfx at={at(PULL + 0.4)} src={S("plop")} vol={0.3} />
      <Sfx at={at(Q + 0.6)} src={S("stick")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 12. then Green Goblin, Electro, Sandman, Lizard: one after another ── */
export const LineupN: React.FC = () => {
  const { t, at } = useOTn("lineup");
  const items: [typeof GOBLIN, string, number, string][] = [
    [GOBLIN, "GREEN GOBLIN 🎃", W.goblin, "#4E8A3A"],
    [ELECTRO, "ELECTRO ⚡", W.electro, "#F2D040"],
    [SANDMAN, "SANDMAN ⏳", W.sandman, "#D8B878"],
    [LIZARD, "LIZARD 🦎", W.lizard, "#5E9A42"],
  ];
  return (
    <AbsoluteFill style={{ background: "#14122A", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={0} y={500 + i * 200} width={1080} height={4} fill="#2A2850" />)}
        {[1, 2, 3, 4, 5, 6].map((f) => <text key={f} x={30} y={1380 - f * 140} fontFamily="Bebas Neue" fontSize={36} fill="#3A3870">{`${f}'`}</text>)}
      </Svg>
      {items.map(([w, name, a, col], i) => {
        const k = c01((t - a) / 0.25);
        if (k <= 0) return null;
        const x = 150 + i * 255;
        return (
          <React.Fragment key={i}>
            <Actor who={w} x={x + (1 - k) * 600} y={1380} s={1.0} pose={i === 0 ? "roar" : i === 1 ? "cheer" : i === 2 ? "cross" : "roar"} eyes="angry" mouth="teeth" t={t} seed={i} flip={i > 1} />
            <div style={{ position: "absolute", left: x, top: 1430, transform: `translate(-50%,0) scale(${pop(t, a + 0.05)}) rotate(${i % 2 ? 4 : -4}deg)`, background: col, border: `5px solid ${INK}`, borderRadius: 10, padding: "2px 12px 0", fontFamily: "Bebas Neue", fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{name}</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", transform: `scale(${pop(t, AT.lineup + 0.2)}) rotate(-3deg)`, ...big(110, "#fff", 9) }}>VILLAIN LINE-UP</div>
      {tag(t, W.nere + 0.1, "…AND MORE 😵", 540, 470, "#F2C040", INK, 3, 70)}
      {items.map(([, , a], i) => <Sfx key={i} at={at(a)} src={S(["whooshtight", "zap", "dust", "squeak"][i])} vol={0.3} />)}
      <Sfx at={at(AT.lineup + 0.2)} src={S("cinehit")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 13. Strange locks them in the basement: the Sanctum is now a villain hostel ── */
export const HostelN: React.FC = () => {
  const { t, at } = useOTn("hostel");
  const SIGN = W.hostel;
  const cells: [typeof GOBLIN, number, number][] = [[DOC_OCK, 200, 1220], [ELECTRO, 540, 1220], [LIZARD, 880, 1220]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1300}>
        <Basement t={t} />
        {cells.map(([w, x, y], i) => <Actor key={i} who={w} x={x} y={y} s={0.85} pose={i === 2 ? { la: 40, le: -130, ra: 40, re: -60, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 4 } : i === 0 ? "cross" : "shrug"} eyes={i === 0 ? "smug" : "side"} mouth={i === 2 ? (Math.floor(t * 5) % 2 ? "open" : "flat") : "flat"} t={t} seed={i} />)}
        <Svg>
          {cells.map(([, x, y], i) => <Cell key={i} x={x} y={y + 10} t={t} w={300} h={470} k={c01((t - W.cell - i * 0.15) / 0.3)} />)}
        </Svg>
      </Cam>
      {t > SIGN && (
        <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,0) scale(${pop(t, SIGN)}) rotate(-3deg)`, background: "#2A6A4A", border: `8px solid ${INK}`, borderRadius: 14, padding: "6px 34px 0", ...big(96, "#fff", 6), boxShadow: `8px 8px 0 ${INK}` }}>
          VILLAIN HOSTEL 🏨
          <div style={{ ...big(40, "#F2C040", 3) }}>★★☆☆☆ · NO CHECK-OUT</div>
        </div>
      )}
      {tag(t, W.cell + 0.1, "BASEMENT CELLS 🔒", 540, 330, "#fff", INK, 3, 70, SIGN - 0.1)}
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(W.cell + i * 0.15)} src={S("clang")} vol={0.22} />)}
      <Sfx at={at(SIGN)} src={S("ding")} vol={0.3} />
      <Sfx at={at(SIGN + 0.7)} src={S("burp")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 14. Strange's plan: send them back (to die). Peter's plan: cure them first ── */
const Box: React.FC<{ x: number; y: number; col: string; label: string; k: number; glow?: string }> = ({ x, y, col, label, k, glow }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: col, border: `7px solid ${INK}`, borderRadius: 18, padding: "10px 24px 0", ...big(64, "#fff", 5), boxShadow: glow ? `0 0 40px ${glow}, 8px 8px 0 ${INK}` : `8px 8px 0 ${INK}` }}>{label}</div>
  );
export const PlansN: React.FC = () => {
  const { t, at } = useOTn("plans");
  const P1 = W.strangePlan + 0.3, P2 = W.peterPlan + 0.3;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450}>
        <Basement t={t} />
        <Actor who={STRANGE} x={260} y={FRONT - 60} s={1.1} pose={t > P2 ? "cross" : "point"} eyes={t > P2 ? "angry" : "smug"} mouth="flat" gaze={0.4} t={t} seed={2} />
        <Actor who={PETER} x={800} y={FRONT - 60} s={1.1} flip pose={t > P2 ? "cheer" : "think"} eyes={t > P2 ? "happy" : "side"} mouth={t > P2 ? "grin" : "flat"} t={t} seed={1} holdR={t > W.cureW ? cure : undefined} />
      </Cam>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(229,51,59,0.12) 50%, rgba(127,227,138,0.12) 50%)" }} />
      <div style={{ position: "absolute", left: 538, top: 220, width: 6, height: 1250, background: INK }} />
      <Box x={280} y={480} col="#8A2A3A" label="SEND BACK ☠️" k={pop(t, P1)} />
      <Box x={800} y={480} col="#2A8A4A" label="CURE THEM 💊" k={pop(t, P2)} glow="rgba(127,227,138,0.6)" />
      {tag(t, W.marikkum, "(THEY DIE THERE)", 280, 600, "#fff", INK, -4, 50)}
      {tag(t, W.cureW + 0.2, "THEN SEND BACK", 800, 600, "#fff", INK, 4, 50)}
      <Sfx at={at(P1)} src={S("cinehit")} vol={0.22} />
      <Sfx at={at(P2)} src={S("sparkle")} vol={0.3} />
      <Sfx at={at(W.cureW + 0.2)} src={S("marimba")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 15. mirror-dimension fight with Strange; Peter wins: with geometry ── */
export const MirrorN: React.FC = () => {
  const { t, at } = useOTn("mirror");
  const FOLD = W.mirror + 0.3, WEB = W.jayikkunnu + 0.2, GEO = W.geometry;
  const fold = smooth(c01((t - FOLD) / 1.2));
  const caught = t > WEB + 0.3;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <MirrorDim t={t} fold={fold} />
      <Cam z={1.1} oy={1300} rot={caught ? 0 : Math.sin(t * 1.4) * 6 * fold}>
        <Actor who={SPIDEY} x={300 + Math.sin(t * 2) * 30 * (caught ? 0 : 1)} y={1200 + Math.cos(t * 2) * 40 * (caught ? 0 : 1)} s={1.0} rot={caught ? 0 : t * 40 % 360} pose={caught ? "hips" : poseAt(t, [[65.67, "fly"], [WEB - 0.2, "point"]])} eyes={caught ? "smug" : "angry"} t={t} seed={1} shadow={false} />
        <Actor who={STRANGE} x={760} y={1260} s={1.05} flip pose={caught ? "surrender" : { la: 90, le: -20, ra: 90, re: -20, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 }} eyes={caught ? "shocked" : "angry"} mouth={caught ? "o" : "teeth"} t={t} seed={2} holdR={caught ? undefined : runeHand} holdL={caught ? undefined : runeHand} shadow={false} />
        {t > WEB && (
          <Svg>
            <path d={`M380,1060 L${380 + 360 * c01((t - WEB) / 0.25)},1000`} stroke="#fff" strokeWidth={6} />
            {caught && <g transform="translate(760 1020)">{[0, 60, 120].map((a) => <ellipse key={a} rx={110} ry={30} fill="none" stroke="#fff" strokeWidth={6} transform={`rotate(${a})`} />)}</g>}
          </Svg>
        )}
      </Cam>
      {tag(t, W.mirror + 0.1, "MIRROR DIMENSION 🪞", 540, 300, "#fff", INK, -3, 72, W.engane - 0.1)}
      {t > GEO && (
        <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", transform: `scale(${pop(t, GEO)}) rotate(-4deg)` }}>
          <div style={{ ...big(130, RUNE, 10) }}>GEOMETRY 📐</div>
          <div style={{ ...big(50, "#fff", 5), marginTop: 6 }}>(HIGH SCHOOL MATHS WINS)</div>
        </div>
      )}
      <Bubble t={t} at={W.engane} x={540} y={560} tx={600} ty={860} icon="?" until={GEO - 0.05} />
      <Sfx at={at(FOLD)} src={S("glitch")} vol={0.25} />
      <Sfx at={at(WEB)} src={S("zipup")} vol={0.3} />
      <Sfx at={at(WEB + 0.3)} src={S("snatch")} vol={0.3} />
      <Sfx at={at(GEO)} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 16. Happy's flat: Peter makes a cure; Ock's chip fixed ── */
export const CureN: React.FC = () => {
  const { t, at } = useOTn("cure");
  const FIX = W.fixed;
  const fixed = t > FIX;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <Apartment t={t} lab wall="#C8D0D8" />
        <Actor who={PETER} x={300} y={FRONT - 60} s={1.1} pose={t > W.chip ? "point" : "think"} eyes="happy" mouth="grin" t={t} seed={1} holdR={t < W.chip ? cure : undefined} />
        <Actor who={DOC_OCK} x={740} y={FRONT - 60} s={1.1} flip pose={fixed ? "cheer" : "stand"} eyes={fixed ? "happy" : "angry"} mouth={fixed ? "grin" : "flat"} t={t} seed={2} />
      </Cam>
      {t > W.chip && (
        <div style={{ position: "absolute", left: 760, top: 470, width: 240, height: 140, transform: `translate(-50%,0) scale(${pop(t, W.chip)})`, background: fixed ? CURE_GREEN : "#E5333B", border: `7px solid ${INK}`, borderRadius: 14, boxShadow: `8px 8px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...big(64, "#fff", 5) }}>
          {fixed ? "CHIP ✓" : `CHIP ${Math.floor(t * 10) % 2 ? "⚠️" : "❌"}`}
        </div>
      )}
      {tag(t, W.happy + 0.2, "HAPPY'S FLAT · LAB MODE 🧪", 540, 300, "#fff", INK, -3, 66, W.chip)}
      {fixed && <Glow x={740} y={1100} r={300} color="127,227,138" k={0.4 * (1 - c01((t - FIX - 0.6) / 0.8)) + 0.1} />}
      <Sfx at={at(W.happy + 0.2)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(W.chip)} src={S("glitch")} vol={0.25} />
      <Sfx at={at(FIX)} src={S("sparkle")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 17. but the Goblin comes back; everything breaks; the big fight; May gets hit ── */
export const GoblinN: React.FC = () => {
  const { t, at } = useOTn("goblin");
  const MASK = W.goblinBack + 0.2, MESS = W.kulam2, FIGHT = W.bigFight, HIT = W.mayHit + 0.2;
  const gx = 900 - 520 * smooth(c01((t - MASK - 0.4) / 0.6));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1450} x={shk(t, MESS, 12) + shk(t, FIGHT + 0.2, 10) + shk(t, HIT, 14)}>
        <Apartment t={t} lab wall="#B8C0C8" />
        <Actor who={MAY} x={200} y={FRONT - 60} s={1.05} pose={t > HIT ? "limp" : t > FIGHT ? "surrender" : "stand"} eyes={t > HIT ? "closed" : "shocked"} mouth="o" t={t} seed={3} rot={t > HIT ? -12 * c01((t - HIT) / 0.4) : 0} />
        <Actor who={SPIDEY} x={t > FIGHT ? 560 : 640} y={FRONT - 60} s={1.1} pose={t > FIGHT ? poseAt(t, [[FIGHT, "punch"], [FIGHT + 0.4, "block"], [FIGHT + 0.8, "punch"], [FIGHT + 1.2, "block"]], 0.12) : "block"} eyes="angry" t={t} seed={1} />
        <Svg><Glider x={gx} y={1000} s={0.9} t={t} flip /></Svg>
        <Actor who={GOBLIN} x={gx} y={980} s={1.0} flip pose={t > FIGHT ? "punch" : "roar"} eyes="angry" mouth="teeth" t={t} seed={2} shadow={false} />
        {t > MESS && <Svg>{[0, 1, 2].map((i) => <PumpkinBomb key={i} x={300 + i * 250 + Math.sin(t * 5 + i) * 30} y={800 + ((t - MESS) * 200 + i * 80) % 300} s={1.2} />)}</Svg>}
      </Cam>
      {t > MASK && t < MASK + 0.5 && (
        <AbsoluteFill style={{ background: `rgba(78,138,58,${0.6 * (1 - (t - MASK) / 0.5)})` }} />
      )}
      {tag(t, MASK, "GOBLIN IS BACK 😈", 540, 300, "#4E8A3A", "#fff", -3, 80, MESS)}
      {tag(t, MESS + 0.1, "EVERYTHING: RUINED", 540, 300, "#E5333B", "#fff", 3, 76, FIGHT)}
      <Burst t={t} at={FIGHT + 0.1} x={620} y={1100} r={12} color="#F2C040" />
      <Burst t={t} at={FIGHT + 0.9} x={540} y={1060} r={12} color="#7FE38A" />
      <FlashW t={t} at={HIT} len={0.5} k={0.7} />
      <Sfx at={at(MASK)} src={S("sting")} vol={0.3} />
      <Sfx at={at(MASK + 0.4)} src={S("jet")} vol={0.3} />
      <Sfx at={at(MESS)} src={S("explode")} vol={0.25} />
      <Sfx at={at(FIGHT + 0.1)} src={S("punch")} vol={0.35} />
      <Sfx at={at(FIGHT + 0.9)} src={S("thud")} vol={0.3} />
      <Sfx at={at(HIT)} src={S("whoosh")} vol={0.25} />
      {t > FIGHT && <SpeedLines t={t} x={600} y={1100} dx={-1} dy={0} n={8} on={c01(1 - (t - FIGHT - 1.4) / 0.3)} />}
    </AbsoluteFill>
  );
};

/* ── 18. May's last words: "with great power comes great responsibility"; Peter breaks (quiet, soft light, no gore) ── */
export const MayN: React.FC = () => {
  const { t, at } = useOTn("may");
  const Q = W.quote, ALONE = W.thakarnnu;
  const alone = t > ALONE;
  const fade = c01((t - ALONE + 0.6) / 0.8);
  return (
    <AbsoluteFill style={{ background: "#1A1E30", overflow: "hidden" }}>
      <Cam z={1.35} oy={1400}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,230,180,0.35), rgba(0,0,0,0) 60%)" }} />
        <Svg><rect x={0} y={1360} width={1080} height={560} fill="#24283A" /></Svg>
        <Actor who={MAY} x={440} y={FRONT - 120} s={1.05} pose="kneel" eyes="closed" mouth="smile" t={t} seed={3} opacity={1 - fade} tint={t > ALONE - 0.6 ? "brightness(1.6)" : undefined} />
        <Actor who={PETER_SUIT} x={alone ? 540 : 660} y={FRONT - 120} s={1.05} flip={!alone} pose={alone ? "kneel" : "hug"} eyes={alone ? "sad" : "sad"} mouth="wavy" t={t} seed={1} />
        {t > ALONE - 0.6 && (
          <Svg>
            {Array.from({ length: 14 }, (_, i) => {
              const k = c01((t - ALONE + 0.6 - (i % 5) * 0.1) / 1.6);
              return <circle key={i} cx={440 + Math.sin(i * 2.1) * 80} cy={1180 - 500 * k - (i % 4) * 30} r={5 + (i % 3) * 3} fill="#FFE9B8" opacity={(1 - k) * c01(k * 6)} />;
            })}
          </Svg>
        )}
      </Cam>
      {t > Q && (
        <div style={{ position: "absolute", top: 330, left: 80, right: 80, textAlign: "center", opacity: c01((t - Q) / 0.5), fontFamily: "Bebas Neue", fontSize: 92, lineHeight: 1.05, color: "#FFE9B8", textShadow: "0 0 30px rgba(255,200,120,0.7)" }}>
          "WITH GREAT POWER…
          <br />
          <span style={{ opacity: c01((t - W.responsibility) / 0.4) }}>…COMES GREAT RESPONSIBILITY."</span>
        </div>
      )}
      <Sfx at={at(Q)} src={S("sparkle")} vol={0.2} />
      <Sfx at={at(ALONE)} src={S("swishsoft")} vol={0.2} />
    </AbsoluteFill>
  );
};
