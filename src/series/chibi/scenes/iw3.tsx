import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";
import { Actor } from "../Actor";
import { FURY, TONY } from "../cast";
import { BUCKY, CAP_IW, gauntlet, GROOT, hex, HULKBUSTER, OUTRIDER, PANTHER, ROCKET, SPIDEY, STONES, stormbreaker, THANOS, THOR_IW, VISION, WANDA, WIDOW_IW } from "../castIW";
import { Bubble, Burst, PlaceTag, SpeedLines } from "../fx";
import { Beam, Bolt, Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, snap, walk } from "../rig";
import { Cam, GY } from "../sets";
import { Bifrost, Dusting, Farm, NycStreet, Titan, Wakanda } from "../setsIW";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** a wave of Outriders running toward the front line */
const Horde: React.FC<{ t: number; start: number; n?: number; stop?: number; blast?: number }> = ({ t, start, n = 14, stop = 99, blast = 99 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const st = start + rnd(i, 1) * 1.6;
      const p = c01((Math.min(t, stop) - st) / 2.2);
      if (t < st) return null;
      const x = 1250 - p * (380 + rnd(i, 2) * 260);
      const y = GY - 20 + rnd(i, 3) * 160 + p * 60;
      const hit = t > blast + rnd(i, 4) * 0.4;
      const fly = hit ? c01((t - blast - rnd(i, 4) * 0.4) / 0.6) : 0;
      return (
        <Actor key={i} who={OUTRIDER} x={x + fly * 400} y={y - fly * 500} s={0.7 + p * 0.25} pose={hit ? "flail" : addPose(poseAt(0, [[0, "punchL"]]), walk(t + i, 2.6, 1))} rot={fly * 200} gaze={-0.6} t={t} seed={i} mouth="flat" opacity={1 - fly} />
      );
    })}
  </>
);

/* ── 10. Wakanda: the front line meets the Outrider horde (8.0 s) ── */
export const IW_WAKANDA_SEC = 8.0;
export const WakandaScene: React.FC = () => {
  const t = useT();
  const CHARGE = 2.0, CLASH = 3.6;
  const ch = c01((t - CHARGE) / 1.6);
  const line = [
    { who: PANTHER, x: 120, s: 1.05 },
    { who: CAP_IW, x: 255, s: 1.05 },
    { who: BUCKY, x: 385, s: 1.02 },
    { who: WIDOW_IW, x: 510, s: 1.0 },
    { who: HULKBUSTER, x: 640, s: 0.78 },
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.12 + 0.06 * smooth(t / IW_WAKANDA_SEC)} oy={1340} x={[CLASH, 4.4, 5.2, 6.0].reduce((a, s) => a + shk(t, s, 10), 0)}>
        <Wakanda t={t} />
        <Horde t={t} start={0.4} n={20} stop={CLASH} />
        {line.map((h, i) => (
          <Actor key={i} who={h.who} x={h.x + ch * 120} y={FRONT} s={h.s} pose={addPose(poseAt(t, [[0, "stand"], [0.6, i === 0 ? "cross" : "hips"], [CHARGE, i % 2 ? "punch" : "point"], [6.6, "block"]]), t > CHARGE && t < CLASH ? walk(t, 2.4, 1) : {})} eyes={pick<Eyes>(t, [[0, "angry"], [6.6, "shocked"]])} mouth={t > CHARGE && t < 6.6 ? "teeth" : "flat"} gaze={0.5} t={t} seed={i} />
        ))}
        {[CLASH, 4.0, 4.4, 4.9, 5.2, 5.7, 6.0].map((a, i) => (
          <Burst key={i} t={t} at={a} x={480 + rnd(i, 9) * 500} y={FRONT - 300 - rnd(i, 8) * 200} r={90 + rnd(i, 7) * 60} color={i % 2 ? "#FFD43B" : "#FF9A3B"} len={0.35} word={i === 0 ? "CLASH!" : undefined} />
        ))}
        <Bubble t={t} at={6.7} x={420} y={FRONT - 720} tx={420} ty={FRONT - 460} icon="sweat" r={56} />
        <PlaceTag t={t} at={0.3} until={2.0} text="WAKANDA" y={300} color="#B36BFF" />
      </Cam>
      <Sfx at={0.4} src={S("rumble")} vol={0.4} />
      <Sfx at={0.65} src={S("knock")} vol={0.35} />
      <Sfx at={CHARGE} src={S("whoosh")} vol={0.45} />
      {[CLASH, 4.4, 5.2, 6.0].map((a, i) => (
        <Sfx key={i} at={a - 0.01} src={S(["punch", "knock", "land", "punch"][i])} vol={0.4} />
      ))}
      <Sfx at={6.7} src={S("bloop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 11. Thor arrives with Stormbreaker (5.0 s) ── */
export const IW_THOR_SEC = 5.0;
export const ThorArrivesScene: React.FC = () => {
  const t = useT();
  const HIT = 0.35, STRIKE = 1.6;
  const bif = t > HIT - 0.15 && t < HIT + 0.9 ? 1 - c01((t - HIT - 0.5) / 0.4) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1340} x={shk(t, HIT, 30, 0.6) + shk(t, STRIKE, 16)} y={shk(t, HIT, 22, 0.6)}>
        <Wakanda t={t} />
        <Horde t={t} start={-2.5} n={14} blast={STRIKE} />
        <Bifrost x={540} k={bif} />
        {t > HIT && (
          <>
            <Actor who={ROCKET} x={340} y={FRONT} s={1.2} pose="hips" eyes="smug" mouth="smirk" gaze={0.4} t={t} seed={2} />
            <Actor who={GROOT} x={760} y={FRONT} s={1.1} pose="stand" eyes="angry" mouth="flat" gaze={-0.3} t={t} seed={3} />
            <Actor who={THOR_IW} x={540} y={FRONT + 10} s={1.3} pose={poseAt(t, [[HIT, "land"], [0.9, "raiseR"], [STRIKE, "throwR"], [2.4, "raiseR"]])} eyes={t > 0.9 ? "glow" : "angry"} mouth={t > 0.9 ? "roar" : "flat"} t={t} seed={1} holdR={stormbreaker} />
          </>
        )}
        <Svg>
          {t > 1.0 && t < 2.6 && [0, 1, 2, 3].map((i) => (Math.floor(t * 14 + i) % 3 === 0 ? <Bolt key={i} x1={540 + 60} y1={FRONT - 560} x2={700 + i * 120} y2={GY + 60 + (i % 2) * 120} seed={i + Math.floor(t * 10)} w={10} /> : null))}
        </Svg>
        <Actor who={CAP_IW} x={150} y={FRONT + 60} s={1.0} pose={t > 2.8 ? "cheer" : "stand"} eyes={t > 2.8 ? "happy" : "shocked"} mouth={t > 2.8 ? "grin" : "o"} gaze={0.5} t={t} seed={4} />
        <Bubble t={t} at={2.9} x={170} y={FRONT - 640} tx={150} ty={FRONT - 400} icon="!" r={60} />
        <Bubble t={t} at={3.2} x={830} y={FRONT - 820} tx={600} ty={FRONT - 560} r={84}>
          <HeadIcon who={THANOS} s={0.6} t={t} eyes="smug" mouth="smirk" />
        </Bubble>
      </Cam>
      <FlashW t={t} at={HIT} k={0.9} />
      <Sfx at={HIT - 0.1} src={S("bigboom")} vol={0.55} />
      <Sfx at={0.9} src={S("zap")} vol={0.45} />
      <Sfx at={STRIKE} src={S("explode")} vol={0.45} />
      <Sfx at={2.9} src={S("popin")} vol={0.35} />
      <Sfx at={3.2} src={S("pop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 12. Wanda destroys the Mind Stone; Thanos turns time back and takes it (6.0 s) ── */
export const IW_VISION_SEC = 6.0;
export const VisionScene: React.FC = () => {
  const t = useT();
  const BREAK = 2.3, REWIND = 3.0, TAKE = 3.9;
  const visGone = t > BREAK && t < REWIND + 0.5;
  const rw = t > REWIND && t < REWIND + 0.55;
  const thx = 1150 - 300 * c01((t - 0.3) / 2.4);
  const stoneFly = c01((t - TAKE) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={rw ? 0 : 0.15}>
        <Cam z={1.15} oy={1320} x={shk(t, BREAK, 18)}>
          <Wakanda t={t} dome={0} />
          {rw && <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(59,196,107,0.25) 0 6px, rgba(0,0,0,0) 6px 18px)", zIndex: 30 }} />}
          <Actor who={WANDA} x={260} y={FRONT} s={1.15} pose={t < BREAK + 0.3 ? "point" : "kneel"} eyes={t < BREAK ? "sad" : "closed"} mouth="frown" gaze={0.5} t={t} seed={1} holdR={t < BREAK ? hex : undefined} />
          {!visGone && t < TAKE + 0.4 && (
            <Actor who={VISION} x={560} y={FRONT} s={1.15} pose={t > REWIND ? "kneel" : "kneel"} eyes={t > TAKE ? "closed" : "sad"} mouth="smile" gaze={-0.4} t={t} seed={2} />
          )}
          {t > TAKE + 0.4 && <Actor who={VISION} x={560} y={FRONT + 40} s={1.15} pose="limp" rot={86} eyes="closed" mouth="flat" t={t} seed={2} tint="grayscale(1) brightness(0.8)" />}
          <Actor who={THANOS} x={thx} y={FRONT} s={0.92} pose={poseAt(t, [[0, "stand"], [REWIND, { la: 160, le: 0 }], [TAKE - 0.2, { la: 70, le: -30 }], [TAKE + 0.6, "stand"]])} eyes={pick<Eyes>(t, [[0, "angry"], [TAKE + 0.5, "smug"]])} mouth={t > TAKE + 0.5 ? "smirk" : "flat"} gaze={-0.5} t={t} seed={3} holdL={gauntlet(t > TAKE + 0.5 ? 6 : 5, rw ? 1 : t > TAKE + 0.5 ? 0.8 + 0.2 * Math.sin(t * 8) : 0)} />
          <Svg>
            <Beam x1={330} y1={FRONT - 290} x2={560} y2={FRONT - 420} w={16} rgb="255,70,100" k={t > 0.6 && t < BREAK ? 1 : 0} />
            {stoneFly > 0 && stoneFly < 1 && (
              <g transform={`translate(${560 + (thx - 160 - 560) * outC(stoneFly)} ${FRONT - 420 + 60 * stoneFly})`}>
                <circle r={36} fill={STONES[5]} opacity={0.35} />
                <circle r={12} fill={STONES[5]} stroke={INK} strokeWidth={4} />
              </g>
            )}
          </Svg>
          <Burst t={t} at={BREAK} x={560} y={FRONT - 420} r={170} color="#F2D02E" len={0.5} />
          {rw && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 40 }}>
              <g transform={`translate(540 700) scale(${1 + Math.sin(t * 20) * 0.05})`}>
                <circle r={90} fill="#fff" stroke={INK} strokeWidth={6} />
                <path d="M10,-30 L-30,0 L10,30 Z M45,-30 L5,0 L45,30 Z" fill="#3BC46B" stroke={INK} strokeWidth={4} />
              </g>
            </svg>
          )}
          <Bubble t={t} at={0.7} until={2.2} x={170} y={FRONT - 700} tx={250} ty={FRONT - 440} icon="broken" r={58} />
        </Cam>
      </Grade>
      <FlashW t={t} at={BREAK} k={0.7} color="255,240,160" />
      <Sfx at={0.6} src={S("zap")} vol={0.35} />
      <Sfx at={BREAK - 0.02} src={S("explode")} vol={0.4} />
      <Sfx at={REWIND} src="audio/sfx/rewind.wav" vol={0.5} />
      <Sfx at={TAKE} src={S("snatch")} vol={0.45} />
      <Sfx at={TAKE + 0.5} src={S("magic")} vol={0.45} />
    </AbsoluteFill>
  );
};

/* ── 13. "You should have gone for the head." — SNAP (5.5 s) ── */
export const IW_SNAP_SEC = 5.5;
export const IW_SNAP_AT = 3.0;
export const SnapScene: React.FC = () => {
  const t = useT();
  const HIT = 0.8, SNAP = IW_SNAP_AT;
  const tf = c01((t - 0.1) / (HIT - 0.1));
  const gone = t > SNAP + 0.9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2 + 0.1 * smooth(c01((t - 1.2) / 1.8))} oy={1300} x={shk(t, HIT, 26, 0.5)} y={shk(t, HIT, 18, 0.5)}>
        <Wakanda t={t} dome={0} />
        {!gone && (
          <Actor who={THANOS} x={700} y={FRONT} s={0.95} pose={poseAt(t, [[0, "stand"], [HIT, "kneel"], [2.2, { la: 165, le: 0, ll: 58, lk: -124, rl: 58, rk: -124, dy: 46 }], [SNAP, { la: 165, le: 30, ll: 58, lk: -124, rl: 58, rk: -124, dy: 46 }]])} eyes={pick<Eyes>(t, [[0, "angry"], [HIT, "shocked"], [1.4, "smug"], [SNAP, "closed"]])} mouth={pick<Mouth>(t, [[0, "flat"], [HIT, "open"], [1.4, "smirk"]])} gaze={-0.4} t={t} seed={1} holdL={gauntlet(6, t > 2.2 ? 1 : 0.5)} opacity={t > SNAP + 0.5 ? 1 - c01((t - SNAP - 0.5) / 0.4) : 1} />
        )}
        <Actor who={THOR_IW} x={t < HIT ? -300 + 600 * outC(tf) : 300} y={t < HIT ? 600 + (FRONT - 600) * tf : FRONT} s={1.2} pose={t < HIT ? "punch" : poseAt(t, [[HIT, "punch"], [1.6, "stand"], [gone ? 4 : 99, "shrug"]])} eyes={pick<Eyes>(t, [[0, "glow"], [1.6, "angry"], [SNAP, "shocked"]])} mouth={t > SNAP ? "o" : "teeth"} gaze={0.5} t={t} seed={2} holdR={t < HIT + 0.1 ? stormbreaker : undefined} />
        <Svg>{t > HIT && !gone && <g transform={`translate(640 ${FRONT - 230}) rotate(-60)`}><rect x={-6} y={-10} width={12} height={90} rx={4} fill="#6B4A2A" stroke={INK} strokeWidth={4} /></g>}</Svg>
        <SpeedLines t={t} x={t < HIT ? -300 + 600 * outC(tf) : 300} y={FRONT - 260} dx={1} dy={0.4} on={t < HIT ? 1 : 0} />
        <Burst t={t} at={HIT} x={620} y={FRONT - 320} r={200} color="#9BE6FF" word="BOOM!" />
        <Bubble t={t} at={1.5} until={2.8} x={850} y={FRONT - 800} tx={740} ty={FRONT - 470} r={90}>
          <g>
            <HeadIcon who={THOR_IW} s={0.5} t={t} eyes="normal" mouth="o" />
            <path d="M-60,-62 L-30,-40" stroke="#E5333B" strokeWidth={9} strokeLinecap="round" />
            <path d="M-38,-56 L-28,-38 L-46,-36" fill="none" stroke="#E5333B" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </Bubble>
        <Bubble t={t} at={SNAP + 1.3} x={300} y={FRONT - 720} tx={300} ty={FRONT - 460} icon="?" r={66} />
      </Cam>
      <FlashW t={t} at={SNAP} k={1} len={0.9} />
      <Sfx at={0.1} src={S("jet")} vol={0.4} />
      <Sfx at={HIT - 0.02} src={S("bigboom")} vol={0.5} />
      <Sfx at={1.5} src={S("popin")} vol={0.35} />
      <Sfx at={2.2} src={S("riser")} vol={0.35} />
      <Sfx at={SNAP - 0.01} src={S("snap")} vol={0.8} />
    </AbsoluteFill>
  );
};

/* ── 14. The dusting (7.0 s, music silent → Portals) ── */
export const IW_DUST_SEC = 7.0;
export const DustScene: React.FC = () => {
  const t = useT();
  const TITAN = 3.9;
  if (t < TITAN) {
    const who = [
      { look: BUCKY, x: 260, at: 0.3 },
      { look: PANTHER, x: 820, at: 1.4 },
      { look: GROOT, x: 560, at: 2.4 },
    ];
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Grade grey={0.3}>
          <Cam z={1.15} oy={1320}>
            <Wakanda t={t} dome={0} />
            <Actor who={CAP_IW} x={420} y={FRONT + 60} s={1.1} pose={t > 0.6 ? "surrender" : "stand"} eyes={t > 0.6 ? "shocked" : "normal"} mouth={t > 0.6 ? "o" : "flat"} gaze={-0.4} t={t} seed={1} />
            <Actor who={ROCKET} x={700} y={FRONT + 60} s={1.15} pose={t > 2.6 ? "surrender" : "stand"} eyes={t > 2.6 ? "sad" : "normal"} mouth={t > 2.6 ? "frown" : "flat"} gaze={-0.3} t={t} seed={2} />
            {who.map((w, i) => (
              <Dusting key={i} t={t} at={w.at} len={1.3} x={w.x} top={FRONT - 420} bottom={FRONT}>
                <Actor who={w.look} x={w.x} y={FRONT - 40} s={1.05} pose="limp" eyes="sad" mouth="flat" gaze={0} t={t} seed={i + 4} />
              </Dusting>
            ))}
          </Cam>
        </Grade>
        <Sfx at={0.3} src={S("dust")} vol={0.4} />
        <Sfx at={1.4} src={S("dust")} vol={0.35} />
        <Sfx at={2.4} src={S("dust")} vol={0.35} />
      </AbsoluteFill>
    );
  }
  const lt = t - TITAN;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Grade grey={0.35}>
        <Cam z={1.3 + 0.08 * smooth(lt / 3.1)} oy={1380}>
          <Titan t={t} />
          <Actor who={TONY} x={430} y={FRONT} s={1.2} pose={poseAt(lt, [[0, "stand"], [0.4, "hug"], [2.4, "kneel"]])} eyes="sad" mouth="frown" gaze={0.5} t={t} seed={1} />
          <Dusting t={t} at={TITAN + 0.9} len={1.6} x={620} top={FRONT - 420} bottom={FRONT}>
            <Actor who={SPIDEY} x={620} y={FRONT} s={1.1} pose="hug" eyes="sad" gaze={-0.6} t={t} seed={2} />
          </Dusting>
          <Bubble t={t} at={TITAN + 0.3} until={TITAN + 1.4} x={760} y={FRONT - 700} tx={640} ty={FRONT - 440} icon="sweat" r={52} />
        </Cam>
      </Grade>
      <Sfx at={TITAN + 0.9} src={S("dust")} vol={0.45} />
    </AbsoluteFill>
  );
};

/* ── 15. The farm; Fury's pager (5.5 s) ── */
export const IW_FARM_SEC = 5.5;
export const FarmScene: React.FC = () => {
  const t = useT();
  const FURY_AT = 2.9;
  if (t < FURY_AT) {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.08 + 0.2 * smooth(t / FURY_AT)} oy={1320} x={t * 14}>
          <Farm t={t} />
          <Actor who={THANOS} x={620} y={FRONT - 30} s={0.9} pose={{ la: 20, le: -60, ra: 20, re: -60, ll: 80, lk: -90, rl: 80, rk: -90, dy: 40 }} eyes={t > 1.0 ? "happy" : "closed"} mouth="smile" gaze={0.4} t={t} seed={1} holdL={gauntlet(6, 0)} />
        </Cam>
        <Sfx at={1.0} src={S("ding")} vol={0.2} />
      </AbsoluteFill>
    );
  }
  const lt = t - FURY_AT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.18 + 0.16 * smooth(lt / 2.6)} oy={1320} x={-lt * 12}>
        <NycStreet t={t} />
        <Dusting t={t} at={FURY_AT + 1.0} len={1.1} x={480} top={FRONT - 420} bottom={FRONT}>
          <Actor who={FURY} x={480} y={FRONT} s={1.2} pose={{ la: 10, le: 4, ra: 40, re: -100 }} eyes="shocked" mouth="o" gaze={0.3} t={t} seed={2} />
        </Dusting>
        <Svg>
          <g transform={`translate(${t > FURY_AT + 1.4 ? 600 : 560} ${t > FURY_AT + 1.4 ? FRONT - 10 : FRONT - 260}) rotate(${t > FURY_AT + 1.4 ? 80 : 0})`}>
            <rect x={-30} y={-50} width={60} height={100} rx={10} fill="#2A2D35" stroke={INK} strokeWidth={5} />
            <rect x={-20} y={-38} width={40} height={40} rx={4} fill={lt > 0.5 ? "#F28AC2" : "#556"} />
            {lt > 0.5 && <path d="M0,-34 L4,-22 L16,-18 L4,-14 L0,-2 L-4,-14 L-16,-18 L-4,-22 Z" fill="#F2D02E" stroke={INK} strokeWidth={2} />}
            {lt > 0.5 && <circle cx={0} cy={-18} r={40 + Math.sin(t * 8) * 6} fill="#F2D02E" opacity={0.25} />}
          </g>
        </Svg>
      </Cam>
      <Sfx at={FURY_AT + 0.5} src={S("zipup")} vol={0.35} />
      <Sfx at={FURY_AT + 1.0} src={S("dust")} vol={0.4} />
      <Sfx at={FURY_AT + 1.6} src={S("ding")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 16. End card: Endgame next? + Follow (5.0 s) ── */
export const IW_END_SEC = 5.0;
export const EndCardIW: React.FC<{ platform: "instagram" | "youtube"; ctaAt?: number }> = ({ platform, ctaAt = 2.0 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: "#4A2E7A", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,820 L1600,780 L1600,860 Z" fill="#5E3C96" transform={`rotate(${i * 20 + t * 10} 540 820)`} />
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${snap(c01(t / 0.4))})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${snap(c01((t - 0.25) / 0.35))}) rotate(-3deg)` }}>
        <div style={{ fontFamily: "Bebas Neue", fontSize: 150, lineHeight: 0.95, color: "#F2B634", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}` }}>
          ENDGAME
          <br />
          NEXT?
        </div>
      </div>
      <Bubble t={t} at={0.9} x={300} y={1010} tx={260} ty={1110} r={84} icon="?" />
      <Bubble t={t} at={1.1} x={540} y={980} tx={540} ty={1110} r={84}>
        <HeadIcon who="ironman" s={0.6} t={t} eyes="angry" />
      </Bubble>
      <Bubble t={t} at={1.3} x={780} y={1010} tx={820} ty={1110} r={84}>
        <HeadIcon who={THANOS} s={0.55} t={t} eyes="smug" mouth="smirk" />
      </Bubble>
      <div style={{ position: "absolute", top: 1150, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - 1.5) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1290} platform={platform} />
      <Sfx at={0.0} src={S("popin")} vol={0.4} />
      <Sfx at={0.25} src={S("punch")} vol={0.4} />
      <Sfx at={0.9} src={S("pop")} vol={0.3} />
      <Sfx at={1.1} src={S("bloop")} vol={0.3} />
      <Sfx at={1.3} src={S("pop")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
