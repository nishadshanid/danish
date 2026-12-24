import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor } from "../Actor";
import { bow, hammer, HULK_LOOK, shield, type CastId } from "../cast";
import { Bubble, Burst, Dust, IconArt, SpeedLines } from "../fx";
import { Leviathan, Mothership, Nuke, Portal, Skyline, Sled, StarkTower, Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth, type PoseName } from "../rig";
import { Cam, GY, NYC, Penthouse, Space } from "../sets";
import { c01, FlashW, FRONT, S, Sfx, shk, useT } from "./common";

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ── 8. Battle of New York: portal, invasion, the hero circle (9.5 s) ── */
export const NYC_SEC = 9.5;
const CIRCLE = 4.9;
export const NycScene: React.FC = () => {
  const t = useT();
  if (t < CIRCLE) {
    const PX = 540, PY = 330;
    const pr = c01((t - 0.7) / 0.8) * 230;
    const lev = c01((t - 2.7) / 2.3);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.05 + 0.08 * smooth(t / CIRCLE)} y={-40 * smooth(t / CIRCLE)} oy={900} x={shk(t, 0.8, 8)}>
          <NYC t={t} dark={0.25 * c01((t - 0.8) / 1)} />
          <Svg>
            <Portal x={PX} y={PY} r={pr} t={t} dark />
            {Array.from({ length: 16 }, (_, i) => {
              const st = 1.5 + i * 0.2;
              const p = c01((t - st) / 2.2);
              if (p <= 0) return null;
              const ang = -Math.PI / 2 + (rnd(i, 1) - 0.5) * 2.6 + Math.PI;
              const d = p * (500 + rnd(i, 2) * 600);
              const x = PX + Math.cos(ang) * d * 1.2, y = PY + 40 + Math.abs(Math.sin(ang)) * d * 0.9 + p * 200;
              return <Sled key={i} x={x} y={y} s={(0.45 + p * 0.5) * (x > PX ? -1 : 1) * -1} t={t} seed={i} />;
            })}
            {lev > 0 && <Leviathan x={PX + 120 - lev * 900} y={PY + 60 + lev * 520} s={0.35 + lev * 0.75} t={t} />}
          </Svg>
          <Svg>
            <Skyline base={1640} seed={5} color="#7E8FB0" h0={520} cam={t * 10} />
            <StarkTower x={760} base={1650} h={1120} t={t} beam={t > 0.25 ? 1 : 0} />
            <Skyline base={1800} seed={9} color="#5B6788" h0={300} cam={-t * 14} />
          </Svg>
        </Cam>
        <FlashW t={t} at={0.75} k={0.5} color="127,216,255" />
        <Sfx at={0.2} src={S("zap")} vol={0.4} />
        <Sfx at={0.7} src={S("whoosh")} vol={0.5} />
        {[1.6, 2.1, 2.6, 3.3, 3.9].map((a, i) => (
          <Sfx key={i} at={a} src={S(i % 2 ? "swish" : "whip")} vol={0.25} />
        ))}
        <Sfx at={2.7} src={S("rumble")} vol={0.5} />
      </AbsoluteFill>
    );
  }
  // hero circle
  const lt = t - CIRCLE;
  const heroes: { who: CastId; pose: PoseName; hold?: typeof shield; hold2?: typeof bow; s: number }[] = [
    { who: "cap", pose: "block", hold: shield, s: 1.1 },
    { who: "thor", pose: "raiseR", hold: hammer, s: 1.12 },
    { who: "ironman", pose: "point", s: 1.08 },
    { who: "hulk", pose: "roar", s: 0.82 },
    { who: "widow", pose: "hips", s: 1.05 },
    { who: "hawkeye", pose: "stand", hold2: bow, s: 1.05 },
  ];
  const rot = lt * 0.7;
  const placed = heroes
    .map((h, i) => {
      const a = rot + (i / heroes.length) * Math.PI * 2;
      return { ...h, i, a, x: 540 + Math.sin(a) * 330, depth: Math.cos(a), y: FRONT - 40 + Math.cos(a) * 110 };
    })
    .sort((p, q) => p.depth - q.depth);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.26 + 0.06 * smooth(lt / 4.6)} oy={1480} x={shk(t, CIRCLE + 3.3, 14)} y={shk(t, CIRCLE + 3.3, 10)}>
        <NYC t={t} dark={0.25} />
        <Svg>
          <Portal x={540} y={240} r={200} t={t} dark />
          {Array.from({ length: 6 }, (_, i) => (
            <Sled key={i} x={((i * 260 + lt * 260 * (i % 2 ? 1 : -1)) % 1500 + 1500) % 1500 - 200} y={420 + i * 70} s={0.5 * (i % 2 ? 1 : -1)} t={t} seed={i} />
          ))}
          <Skyline base={GY - 80} seed={5} color="#7E8FB0" h0={480} />
          <rect x={0} y={GY - 80} width={1080} height={1000} fill="#8C8F9A" />
          <line x1={0} y1={GY - 80} x2={1080} y2={GY - 80} stroke={INK} strokeWidth={5} />
          {[[140, GY + 60], [900, GY + 20], [300, GY + 380], [820, GY + 360]].map(([x, y], i) => (
            <path key={i} d={`M${x - 70},${y} L${x - 30},${y - 50} L${x + 20},${y - 30} L${x + 70},${y} Z`} fill="#6E7280" stroke={INK} strokeWidth={4} />
          ))}
          <ellipse cx={540} cy={FRONT - 40} rx={380} ry={130} fill="#000" opacity={0.08} />
        </Svg>
        {placed.map((h) => {
          const drop = c01((lt - h.i * 0.13) / 0.3);
          return (
            <Actor
              key={h.who}
              who={h.who === "hulk" ? HULK_LOOK : h.who}
              x={h.x}
              y={h.y - (1 - drop) * 900}
              s={h.s * (0.86 + 0.14 * (h.depth + 1) / 2)}
              pose={h.who === "hulk" && lt < 3.3 ? "hips" : h.pose}
              eyes="angry"
              mouth={h.who === "hulk" && lt > 3.3 ? "roar" : "flat"}
              gaze={Math.sin(h.a) * 0.8}
              t={t}
              seed={h.i}
              holdR={h.hold}
              holdL={h.hold2}
            />
          );
        })}
      </Cam>
      {heroes.map((_, i) => (
        <Sfx key={i} at={CIRCLE + i * 0.13 + 0.28} src={S(i % 2 ? "land" : "knock")} vol={0.3} />
      ))}
      <Sfx at={CIRCLE + 1.2} src={S("whoosh")} vol={0.35} />
      <Sfx at={CIRCLE + 3.3} src={S("roar")} vol={0.55} />
    </AbsoluteFill>
  );
};

/* ── 9. "Puny god": Hulk swings Loki like a rag (6.0 s) ── */
export const PUNY_SEC = 6.0;
export const PunyScene: React.FC = () => {
  const t = useT();
  const GRAB = 1.9;
  const slams = [2.25, 2.6, 2.95, 3.3, 3.65];
  const DROP = 3.95;
  const z = 1.15;
  const shakeAll = slams.reduce((a, s) => a + shk(t, s, 18, 0.3), 0) + shk(t, DROP, 20);
  // swing angle φ: 0 = Loki overhead, ±125 = head on the floor
  let phi = 0;
  if (t >= GRAB && t < slams[0]) phi = 125 * smooth(c01((t - GRAB) / (slams[0] - GRAB)));
  for (let i = 0; i < slams.length - 1; i++) {
    if (t >= slams[i] && t < slams[i + 1]) {
      const k = (t - slams[i]) / (slams[i + 1] - slams[i]);
      const from = i % 2 ? -125 : 125;
      phi = from - 2 * from * (k * k);
    }
  }
  if (t >= slams[slams.length - 1]) phi = 125;
  const HX = 470;
  const px = HX + 40, py = FRONT - 300 - 220 * (1 - Math.abs(phi) / 125);
  const head = (p: number) => ({ x: px + Math.sin((p * Math.PI) / 180) * 330, y: py - Math.cos((p * Math.PI) / 180) * 330 });
  const swinging = t >= GRAB && t < DROP;
  const hulkPose: PoseName = !swinging ? (t < GRAB ? "stand" : "hips") : Math.abs(phi) < 50 ? "raiseR" : phi > 0 ? "punch" : "punchL";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z} x={shakeAll} y={shakeAll * 0.6} oy={1320}>
        <Penthouse t={t} />
        <Actor who={HULK_LOOK} x={HX} y={FRONT + 10} s={0.95} pose={hulkPose} eyes={t > DROP + 0.4 ? "smug" : "angry"} mouth={t > DROP + 0.4 ? "smirk" : t > GRAB ? "teeth" : "flat"} gaze={0.4} t={t} seed={1} />
        {!swinging && t < GRAB && (
          <Actor who="loki" x={790} y={FRONT} s={1.2} pose={poseAt(t, [[0, "sceptreUp"], [0.7, "pointL"], [1.3, "hips"]])} eyes={pick<Eyes>(t, [[0, "angry"], [1.5, "shocked"]])} mouth={pick<Mouth>(t, [[0, "open"], [0.35, "teeth"], [0.7, "open"], [1.5, "o"]])} gaze={-0.6} t={t} seed={2} />
        )}
        {swinging && (
          <div style={{ position: "absolute", inset: 0, transform: `rotate(${180 + phi}deg)`, transformOrigin: `${px}px ${py}px` }}>
            <Actor who="loki" x={px} y={py} s={1.1} pose="flail" eyes="shocked" mouth="open" t={t} seed={2} shadow={false} />
          </div>
        )}
        {t >= DROP && (
          <>
            <Svg>
              <ellipse cx={780} cy={FRONT + 10} rx={230} ry={40} fill="#8E7D66" stroke={INK} strokeWidth={5} />
              {[0, 1, 2, 3].map((i) => <line key={i} x1={780 + (i - 1.5) * 90} y1={FRONT} x2={780 + (i - 1.5) * 140} y2={FRONT + 60} stroke={INK} strokeWidth={4} />)}
            </Svg>
            <Actor who="loki" x={720} y={FRONT + 60} s={1.1} pose="limp" rot={90} eyes="dizzy" mouth="wavy" t={t} seed={2} shadow={false} squash={t < DROP + 0.15 ? -0.2 : 0} />
            <Svg>
              <g transform={`translate(860 ${FRONT - 60}) scale(1.4)`}>
                <IconArt icon="stars" t={t} />
              </g>
            </Svg>
          </>
        )}
        {slams.map((s, i) => {
          const h = head(i % 2 ? -125 : 125);
          return <Burst key={i} t={t} at={s} x={h.x} y={Math.min(FRONT - 40, h.y)} r={110 + i * 12} word={i === 4 ? "SMASH!" : undefined} color={i % 2 ? "#FFD43B" : "#FF9A3B"} len={0.35} />;
        })}
        <Bubble t={t} at={0.3} until={1.6} x={880} y={FRONT - 690} tx={800} ty={FRONT - 460} icon="crown" r={70} />
        <Bubble t={t} at={0.75} until={1.6} x={640} y={FRONT - 760} tx={720} ty={FRONT - 470} icon="anger" r={56} />
        <Bubble t={t} at={1.2} until={1.9} x={260} y={FRONT - 720} tx={400} ty={FRONT - 540} icon="dots" r={62} />
        <Bubble t={t} at={4.6} x={680} y={FRONT - 380} tx={760} ty={FRONT - 120} icon="dots" r={56} />
      </Cam>
      <Sfx at={0.3} src={S("popin")} vol={0.35} />
      <Sfx at={0.75} src={S("pop")} vol={0.3} />
      <Sfx at={1.2} src={S("bloop")} vol={0.3} />
      <Sfx at={GRAB} src={S("snatch")} vol={0.4} />
      {slams.map((s, i) => (
        <Sfx key={i} at={s - 0.01} src={S(["punch", "knock", "land", "punch", "bigboom"][i])} vol={i === 4 ? 0.5 : 0.45} />
      ))}
      <Sfx at={DROP} src={S("knock")} vol={0.35} />
      <Sfx at={4.6} src={S("bloop")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 10. The nuke: Iron Man carries it up through the portal; falls; Hulk catches (9.5 s) ── */
export const NUKE_SEC = 9.5;
export const SPACE_IN = 3.8, SPACE_OUT = 6.4;
export const NukeScene: React.FC = () => {
  const t = useT();
  if (t < SPACE_IN) {
    const GRABT = 1.2;
    const climb = c01((t - 1.45) / (SPACE_IN - 1.45));
    const camY = 1600 * climb * climb; // world scrolls down as we climb
    const nx = t < GRABT ? -250 + 800 * c01(t / GRABT) : 560;
    const ny = 1050;
    const imx = t < GRABT ? 1250 - 650 * outC(c01((t - 0.75) / 0.45)) : 600;
    const imy = t < GRABT ? 1000 : 1150 - 300 * climb;
    const portalY = -1350 + camY;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <NYC t={t} dark={0.3} />
        <Svg>
          <g transform={`translate(0 ${camY * 0.5})`}>
            <Portal x={540} y={-400} r={260} t={t} dark />
          </g>
          <Portal x={540} y={portalY} r={260} t={t} dark />
          <g transform={`translate(0 ${camY})`}>
            <Skyline base={1700} seed={5} color="#7E8FB0" h0={620} />
            <StarkTower x={820} base={1720} h={1150} t={t} beam={0} />
          </g>
          {t >= GRABT && <SpeedLines t={t} x={imx} y={imy - 150} dx={0} dy={-1} n={8} len={320} spread={120} on={climb > 0 ? 1 : 0} />}
          {t < GRABT && <Nuke x={nx} y={ny} t={t} />}
          {t >= GRABT && <Nuke x={imx} y={imy - 330} ang={-90} t={t} s={0.95} />}
        </Svg>
        <Actor who="ironman" x={imx} y={imy} s={1.15} pose={t < GRABT ? "flyFwd" : "carry"} rot={t < GRABT ? -20 : 0} eyes="angry" t={t} seed={1} gaze={t < GRABT ? -0.6 : 0} />
        <Bubble t={t} at={0.15} until={1.1} x={300} y={760} tx={300} ty={980} icon="nuke" r={72} />
        <Sfx at={0.0} src={S("jet")} vol={0.4} />
        <Sfx at={0.7} src={S("whip")} vol={0.4} />
        <Sfx at={GRABT} src={S("knock")} vol={0.4} />
        <Sfx at={1.45} src={S("riser")} vol={0.5} />
      </AbsoluteFill>
    );
  }
  if (t < SPACE_OUT) {
    // space: silent
    const lt = t - SPACE_IN;
    const rel = c01((lt - 0.3) / 1.0);
    const boom = c01((lt - 1.4) / 1.0);
    const fall = c01((lt - 1.9) / 0.7);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${1.02 + lt * 0.04}) translateY(${lt * 12}px)` }}>
          <Space t={t * 3} />
        </AbsoluteFill>
        <Svg>
          <Mothership x={540 + Math.sin(lt * 1.5) * 12} y={620 + lt * 10} s={1.1 + lt * 0.03} t={t} />
          {rel < 1 && <Nuke x={540} y={1200 - rel * 520} ang={-90} t={t} s={0.95 - rel * 0.4} />}
          {boom > 0 && (
            <g opacity={1 - c01((lt - 2.1) / 0.5) * 0.6}>
              <circle cx={540} cy={640} r={80 + boom * 820} fill="#FFB33B" opacity={0.85} />
              <circle cx={540} cy={640} r={50 + boom * 600} fill="#FFE27A" />
              <circle cx={540} cy={640} r={20 + boom * 330} fill="#fff" />
            </g>
          )}
        </Svg>
        <Actor who="ironman" x={540} y={1500 + fall * fall * 700} s={1.15} pose={lt < 0.3 ? "carry" : lt < 1.9 ? "fly" : "limp"} rot={fall * 30} eyes={lt > 1.7 ? "closed" : "angry"} t={t} seed={1} tint={boom > 0 ? `brightness(${1 + boom * 0.5})` : undefined} />
      </AbsoluteFill>
    );
  }
  // back in the sky: portal closes, Iron Man falls, Hulk catches
  const lt = t - SPACE_OUT;
  const pr = 260 * (1 - c01((lt - 0.2) / 0.9));
  const CATCH = 1.2, LAND = 1.55, ROAR = 1.9, WAKE = 2.35;
  const imFall = c01((lt - 0.05) / (CATCH - 0.05));
  const imY = 220 + (900 - 220) * imFall * imFall;
  const hulkJump = c01((lt - 0.75) / (CATCH - 0.75));
  const hx = 1250 - (1250 - 640) * outC(hulkJump), hy = t < SPACE_OUT + CATCH ? FRONT - Math.sin(hulkJump * Math.PI * 0.5) * 520 : FRONT - 520 + 520 * c01((lt - CATCH) / (LAND - CATCH)) ** 2;
  const onGround = lt >= LAND + 0.15;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.08} x={shk(t, SPACE_OUT + LAND, 24)} y={shk(t, SPACE_OUT + LAND, 18) + shk(t, SPACE_OUT + ROAR, 10)} oy={1300}>
        <NYC t={t} dark={0.15} />
        <Svg>
          <Portal x={540} y={240} r={pr} t={t} dark />
          <Skyline base={GY - 80} seed={5} color="#7E8FB0" h0={480} />
          <rect x={0} y={GY - 80} width={1080} height={1000} fill="#8C8F9A" />
          <line x1={0} y1={GY - 80} x2={1080} y2={GY - 80} stroke={INK} strokeWidth={5} />
        </Svg>
        {!onGround && lt < CATCH && <Actor who="ironman" x={560} y={imY} s={1.1} pose="limp" rot={170} eyes="closed" t={t} seed={1} shadow={false} />}
        {lt > 0.7 && (
          <Actor who={HULK_LOOK} x={onGround ? 820 : hx} y={onGround ? FRONT : hy} s={0.95} pose={onGround ? poseAt(lt, [[0, "crouch"], [ROAR, "roar"], [WAKE + 0.4, "hips"]]) : "carry"} eyes="angry" mouth={lt > ROAR && lt < WAKE + 0.3 ? "roar" : "flat"} gaze={-0.6} t={t} seed={2} />
        )}
        {lt >= CATCH && !onGround && <Actor who="ironman" x={hx} y={hy - 470} s={1.0} pose="limp" rot={90} eyes="closed" t={t} seed={1} shadow={false} />}
        {onGround && (
          <Actor who={lt > WAKE ? "tony" : "ironman"} x={440} y={FRONT + 20} s={1.15} pose={lt > WAKE ? "flail" : "limp"} rot={lt > WAKE ? 90 - 70 * outC(c01((lt - WAKE) / 0.25)) : 90} eyes={lt > WAKE ? "shocked" : "closed"} mouth={lt > WAKE ? "open" : "flat"} gaze={0.4} t={t} seed={1} />
        )}
        <Dust t={t} at={SPACE_OUT + LAND} x={700} y={FRONT} w={1.4} color="#B8B2A6" />
        <Bubble t={t} at={SPACE_OUT + WAKE + 0.45} x={300} y={FRONT - 620} tx={420} ty={FRONT - 380} icon="shawarma" r={80} thought />
      </Cam>
      <Sfx at={SPACE_OUT} src={S("whoosh")} vol={0.45} />
      <Sfx at={SPACE_OUT + 0.75} src={S("stick")} vol={0.4} />
      <Sfx at={SPACE_OUT + CATCH} src={S("knock")} vol={0.4} />
      <Sfx at={SPACE_OUT + LAND - 0.02} src={S("land")} vol={0.55} />
      <Sfx at={SPACE_OUT + ROAR} src={S("roar")} vol={0.6} />
      <Sfx at={SPACE_OUT + WAKE} src={S("zipup")} vol={0.4} />
      <Sfx at={SPACE_OUT + WAKE + 0.45} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

