import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor } from "../Actor";
import { BANNER, hammer, HULK_LOOK, repulsor, sceptre, shield } from "../cast";
import { Bubble, Burst, Dust, IconArt, SpeedLines } from "../fx";
import { Beam, Bolt, GlassCell, Svg } from "../props";
import type { Eyes, Mouth } from "../Puppet";
import { addPose, outC, pick, poseAt, smooth, tw, walk } from "../rig";
import { Cam, Forest, GY, Heli } from "../sets";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk, useT } from "./common";

/* ── 5. Forest: Thor takes Loki; Thor vs Iron Man; hammer meets shield (8.0 s) ── */
export const FOREST_SEC = 8.0;
export const ForestScene: React.FC = () => {
  const t = useT();
  const PART2 = 2.55;
  const CLASH = 3.25, SLAM = 5.75;
  const z = 1.16 + 0.05 * smooth(t / FOREST_SEC);
  const sx = shk(t, CLASH, 16) + shk(t, SLAM, 34, 0.7) + shk(t, 1.0, 12);
  const sy = shk(t, SLAM, 26, 0.7);
  const bend = t > SLAM ? 34 * Math.exp(-(t - SLAM) * 2.2) * Math.cos((t - SLAM) * 9) + 4 : 0;
  const flash = t > 0.55 && t < 0.75 ? 0.55 : t > 0.9 && t < 1.0 ? 0.4 : 0;

  if (t < PART2) {
    // part 1: Thor drops in and carries Loki off
    const TL = 1.0;
    const away = c01((t - 1.3) / 0.5);
    const thx = 540 - 760 * away * away, thy = (t < TL ? -300 + (FRONT + 300) * c01((t - 0.85) / 0.15) : FRONT) - 900 * away * away;
    const imGo = c01((t - 1.95) / 0.45);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={z} x={sx} y={sy} oy={1320}>
          <Forest t={t} flash={flash} />
          <Svg>{t > 0.88 && t < 1.05 && <Bolt x1={560} y1={-100} x2={540} y2={FRONT - 100} seed={3} w={18} />}</Svg>
          <Actor who="cap" x={230} y={FRONT} s={1.25} pose={poseAt(t, [[0, "hips"], [1.3, "pointL"], [1.9, "facepalm"]])} eyes={pick<Eyes>(t, [[0, "normal"], [0.6, "shocked"], [1.9, "closed"]])} mouth={pick<Mouth>(t, [[0, "smile"], [0.6, "o"], [1.9, "frown"]])} gaze={0.5} t={t} seed={1} holdR={shield} />
          {t < 1.3 && <Actor who="loki" x={540} y={FRONT} s={1.25} pose="cross" eyes={pick<Eyes>(t, [[0, "smug"], [0.6, "shocked"]])} mouth={pick<Mouth>(t, [[0, "smirk"], [0.6, "o"]])} t={t} seed={2} />}
          {t > 0.85 && (
            <>
              <SpeedLines t={t} x={thx} y={thy - 200} dx={-1} dy={-1} on={away > 0 && away < 1 ? 1 : 0} />
              <Actor who="thor" x={thx} y={thy} s={1.3} pose={t < 1.3 ? "land" : "fly"} rot={away * -30} eyes="angry" mouth="flat" t={t} seed={3} holdR={hammer} />
              {t >= 1.3 && <Actor who="loki" x={thx + 120} y={thy + 40} s={1.15} pose="flail" rot={-50} eyes="shocked" mouth="open" t={t} seed={2} />}
            </>
          )}
          <Actor who="ironman" x={850 - 1200 * imGo * imGo} y={FRONT - 1000 * imGo * imGo} s={1.25} pose={imGo > 0 ? "flyFwd" : poseAt(t, [[0, "stand"], [1.3, "shrug"]])} rot={imGo * -40} eyes="angry" gaze={-0.5} t={t} seed={4} />
          <Dust t={t} at={1.0} x={540} y={FRONT} w={1.1} color="#5D7A6A" />
          <Bubble t={t} at={1.35} until={2.5} x={230} y={FRONT - 620} tx={230} ty={FRONT - 400} icon="!" r={66} />
          <Bubble t={t} at={1.5} until={1.95} x={850} y={FRONT - 620} tx={850} ty={FRONT - 400} icon="anger" r={66} />
        </Cam>
        <FlashW t={t} at={0.9} k={0.7} len={0.25} />
        <Sfx at={0.55} src={S("zap")} vol={0.35} />
        <Sfx at={0.9} src={S("clang")} vol={0.35} />
        <Sfx at={1.3} src={S("whoosh")} vol={0.5} />
        <Sfx at={1.35} src={S("popin")} vol={0.35} />
        <Sfx at={1.95} src={S("jet")} vol={0.45} />
      </AbsoluteFill>
    );
  }

  // part 2: clash
  const lt = t - PART2;
  const rush = c01((t - 2.7) / 0.55);
  const bounce = c01((t - CLASH) / 0.35);
  const thx = t < CLASH ? 180 + 300 * rush * rush : 480 - 200 * outC(bounce);
  const imx = t < CLASH ? 900 - 300 * rush * rush : 600 + 220 * outC(bounce);
  const capLand = 5.1;
  const capY = t < capLand ? -300 + (FRONT + 300) * c01((t - 4.8) / 0.3) ** 2 : FRONT;
  const dazed = t > SLAM + 0.5;
  const thPose = poseAt(t, [[0, "punch"], [CLASH, "flail"], [3.7, "raiseR"], [4.2, "throwR"], [4.8, "stand"], [5.25, "raiseR"], [SLAM - 0.08, "punch"], [SLAM + 0.5, "kneel"]], 0.2);
  const imPose = poseAt(t, [[0, "punchL"], [CLASH, "flail"], [3.7, "stand"], [4.15, "pointL"], [4.8, "stand"], [SLAM + 0.5, "kneel"]], 0.2);
  const thorX = t > 5.25 ? 420 : thx;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z + 0.04} x={sx} y={sy} oy={1320}>
        <Forest t={t} bend={bend} />
        {/* Loki watching from a rock, enjoying it */}
        <Svg>
          <ellipse cx={980} cy={GY + 30} rx={120} ry={60} fill="#6F7682" stroke="#1E1B28" strokeWidth={5} />
        </Svg>
        <Actor who="loki" x={980} y={GY - 10} s={0.8} pose={poseAt(lt, [[0, "cross"], [3.3, "cheer"]])} eyes={lt > 3.2 ? "happy" : "smug"} mouth={lt > 3.2 ? "grin" : "smirk"} gaze={-0.6} t={t} seed={7} />
        <Svg>{t > 3.85 && t < 3.98 && <Bolt x1={thorX + 30} y1={-100} x2={thorX + 80} y2={FRONT - 470} seed={5} w={14} />}</Svg>
        <Svg>
          <Beam x1={thorX + 80} y1={FRONT - 330} x2={540} y2={FRONT - 330} w={20} k={t > 4.2 && t < 4.75 ? 1 : 0} />
          <Beam x1={imx - 80} y1={FRONT - 330} x2={540} y2={FRONT - 330} w={20} rgb="190,246,255" k={t > 4.2 && t < 4.75 ? 1 : 0} />
        </Svg>
        <Actor who="thor" x={thorX} y={FRONT} s={1.3} pose={thPose} eyes={dazed ? "dizzy" : "angry"} mouth={dazed ? "wavy" : "teeth"} gaze={0.5} t={t} seed={3} holdR={hammer} rot={t > CLASH && t < CLASH + 0.35 ? -15 : 0} />
        <Actor who="ironman" x={imx} y={FRONT} s={1.25} pose={imPose} eyes={dazed ? "dizzy" : "angry"} gaze={-0.5} t={t} seed={4} holdL={t > 4.15 && t < 4.8 ? repulsor : undefined} rot={t > CLASH && t < CLASH + 0.35 ? 15 : 0} />
        {t > 4.8 && (
          <Actor who="cap" x={560} y={capY} s={1.25} pose={poseAt(t, [[0, "fly"], [capLand, "block"], [SLAM + 0.5, "kneel"]], 0.2)} eyes={dazed ? "dizzy" : "angry"} mouth={dazed ? "wavy" : "flat"} t={t} seed={1} holdR={shield} />
        )}
        <Dust t={t} at={capLand} x={560} y={FRONT} />
        <Burst t={t} at={CLASH} x={540} y={FRONT - 330} r={170} word="CLANG!" />
        <Burst t={t} at={4.25} x={540} y={FRONT - 330} r={120} color="#9BE6FF" len={0.5} />
        <Burst t={t} at={SLAM} x={600} y={FRONT - 330} r={260} color="#FFFFFF" len={0.6} word="BOOM!" />
        {dazed && (
          <Svg>
            {[thorX, 560, imx].map((x, i) => (
              <g key={i} transform={`translate(${x} ${FRONT - 470 + 46}) scale(1.4)`}>
                <IconArt icon="stars" t={t + i} />
              </g>
            ))}
          </Svg>
        )}
        <Bubble t={t} at={7.0} x={560} y={FRONT - 700} tx={560} ty={FRONT - 470} icon="?" r={62} />
        <Bubble t={t} at={6.0} until={7.2} x={860} y={GY - 360} tx={950} ty={GY - 250} icon="heart" r={52} />
      </Cam>
      <FlashW t={t} at={SLAM} k={1} len={0.6} />
      <Sfx at={2.65} src={S("whip")} vol={0.4} />
      <Sfx at={CLASH - 0.01} src={S("clang")} vol={0.45} />
      <Sfx at={CLASH} src={S("punch")} vol={0.5} />
      <Sfx at={3.85} src={S("zap")} vol={0.35} />
      <Sfx at={4.18} src={S("zipup")} vol={0.4} />
      <Sfx at={4.8} src={S("stick")} vol={0.3} />
      <Sfx at={capLand - 0.02} src={S("land")} vol={0.4} />
      <Sfx at={5.25} src={S("snatch")} vol={0.4} />
      <Sfx at={SLAM - 0.02} src={S("bigboom")} vol={0.6} />
      <Sfx at={SLAM} src={S("knock")} vol={0.5} />
      <Sfx at={6.0} src={S("bloop")} vol={0.3} />
      <Sfx at={7.0} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 6. Helicarrier: argument → explosion → Hulk (9.0 s) ── */
export const HELI_SEC = 9.0;
export const HeliScene: React.FC = () => {
  const t = useT();
  const BOOM = 3.9, HULK = 5.6;
  const z = 1.14 + 0.06 * smooth(t / HELI_SEC);
  const sx = shk(t, BOOM, 30, 0.6) + shk(t, HULK, 18, 0.5) + (t > 5.8 && t < 6.8 ? Math.sin(t * 60) * 5 : 0);
  const sy = shk(t, BOOM, 20, 0.6);
  const red = t > BOOM ? 0.25 + 0.2 * Math.sin((t - BOOM) * 8) : 0;
  const fallen = (at: number, dir: number) => tw(t, [[0, 0], [BOOM, dir * 75, 0.3], [4.6 + Math.abs(dir) * 0.1, 0, 0.3]], outC);
  const grow = c01((t - 4.9) / (HULK - 4.9));
  const isHulk = t >= HULK;
  const flee = c01((t - 6.7) / 1.2);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={z} x={sx} y={sy} oy={1320}>
        <Heli t={t} red={red} />
        <Actor who="loki" x={230} y={GY + 30} s={1.05} pose={poseAt(t, [[0, "cross"], [BOOM + 0.3, "cheer"]])} eyes={t > BOOM ? "happy" : "smug"} mouth={t > BOOM ? "grin" : "smirk"} gaze={0.5} t={t} seed={1} />
        <Svg>
          <GlassCell x={230} base={GY + 50} w={300} h={520} />
        </Svg>
        {/* Banner → Hulk at the back right */}
        {!isHulk ? (
          <Actor who={BANNER} x={930} y={GY + 60} s={1.1 + grow * 0.4} pose={poseAt(t, [[0, "stand"], [2.6, "shrug"], [BOOM, "flail"], [4.6, "crouch"]])} rot={fallen(BOOM, 1) * 0.5} eyes={pick<Eyes>(t, [[0, "normal"], [2.6, "sad"], [4.6, "angry"]])} mouth={pick<Mouth>(t, [[0, "smile"], [2.6, "wavy"], [4.6, "teeth"]])} gaze={-0.4} t={t} seed={2} tint={grow > 0 ? `drop-shadow(0 0 ${30 * grow}px rgba(120,230,90,${grow})) hue-rotate(${grow * 60}deg)` : undefined} squash={grow > 0 ? Math.sin(t * 50) * 0.04 * grow : 0} />
        ) : (
          <Actor who={HULK_LOOK} x={900} y={GY + 90} s={1.0} pose={poseAt(t - HULK, [[0, "crouch"], [0.15, "roar"], [1.3, "cheer"], [2.2, "roar"]], 0.15)} eyes="angry" mouth={t - HULK < 1.2 || t - HULK > 2.2 ? "roar" : "teeth"} gaze={-0.4} t={t} seed={2} squash={t - HULK < 0.2 ? -0.12 * (1 - (t - HULK) / 0.2) : 0} />
        )}
        <Actor who="tony" x={300 - 700 * flee * flee} y={FRONT} s={1.25} pose={addPose(poseAt(t, [[0, "hips"], [1.0, "point"], [2.0, "cross"], [3.2, "point"], [BOOM, "flail"], [6.0, "surrender"]]), t > 6.7 ? walk(t, 2, 1) : {})} rot={fallen(BOOM, -1)} eyes={pick<Eyes>(t, [[0, "smug"], [1.0, "angry"], [BOOM, "shocked"]])} mouth={pick<Mouth>(t, [[0, "smirk"], [1.0, "teeth"], [BOOM, "open"]])} gaze={0.5} t={t} seed={3} />
        <Actor who="cap" x={520 - 900 * flee * flee} y={FRONT} s={1.25} pose={addPose(poseAt(t, [[0, "stand"], [1.4, "pointL"], [2.4, "hips"], [3.0, "pointL"], [BOOM, "flail"], [6.0, "block"]]), t > 6.7 ? walk(t, 2, 1) : {})} rot={fallen(BOOM, -1.2)} eyes={pick<Eyes>(t, [[0, "normal"], [1.4, "angry"], [BOOM, "shocked"]])} mouth={pick<Mouth>(t, [[0, "smile"], [1.4, "flat"], [BOOM, "open"]])} gaze={-0.5} t={t} seed={4} holdR={shield} />
        <Actor who="thor" x={740} y={FRONT + 20} s={1.3} pose={poseAt(t, [[0, "hips"], [1.8, "raiseR"], [2.8, "cross"], [BOOM, "flail"], [6.2, "raiseR"], [7.6, "punch"]])} rot={fallen(BOOM, 1.1)} eyes={pick<Eyes>(t, [[0, "normal"], [1.8, "angry"], [BOOM, "shocked"], [6.2, "angry"]])} mouth={pick<Mouth>(t, [[0, "smile"], [1.8, "teeth"], [BOOM, "open"], [6.2, "teeth"]])} gaze={t > 6 ? 0.2 : -0.5} t={t} seed={5} holdR={hammer} />
        <Burst t={t} at={BOOM} x={800} y={GY - 560} r={240} color="#FF9A3B" len={0.7} word="BOOM!" />
        <Burst t={t} at={HULK} x={900} y={GY - 320} r={200} color="#8EE06A" len={0.5} />
        <Bubble t={t} at={0.3} until={1.2} x={420} y={GY - 520} tx={300} ty={GY - 320} icon="crown" r={64} thought />
        <Bubble t={t} at={1.0} until={2.0} x={190} y={FRONT - 640} tx={280} ty={FRONT - 420} icon="anger" r={66} />
        <Bubble t={t} at={1.45} until={2.4} x={540} y={FRONT - 720} tx={520} ty={FRONT - 460} icon="fist" r={66} />
        <Bubble t={t} at={1.85} until={2.9} x={800} y={FRONT - 760} tx={750} ty={FRONT - 480} icon="anger" r={66} />
        <Bubble t={t} at={2.25} until={3.2} x={190} y={FRONT - 640} tx={280} ty={FRONT - 420} icon="eyeroll" r={66} />
        <Bubble t={t} at={2.6} until={3.85} x={930} y={GY - 560} tx={930} ty={GY - 340} icon="sweat" r={56} />
        <Bubble t={t} at={3.0} until={3.85} x={540} y={FRONT - 720} tx={520} ty={FRONT - 460} icon="x" r={66} />
        <Bubble t={t} at={6.0} until={6.8} x={300} y={FRONT - 660} tx={300} ty={FRONT - 440} icon="!" r={62} />
        <Bubble t={t} at={6.05} until={6.8} x={540} y={FRONT - 720} tx={520} ty={FRONT - 460} icon="!" r={62} />
        <Bubble t={t} at={7.4} x={230} y={GY - 600} tx={230} ty={GY - 380} icon="music" r={60} />
      </Cam>
      <FlashW t={t} at={BOOM} k={0.8} color="255,200,140" />
      <FlashW t={t} at={HULK} k={0.6} color="190,255,170" />
      <Sfx at={1.0} src={S("pop")} vol={0.3} />
      <Sfx at={1.45} src={S("bloop")} vol={0.3} />
      <Sfx at={1.85} src={S("pop")} vol={0.3} />
      <Sfx at={2.25} src={S("bloop")} vol={0.3} />
      <Sfx at={3.0} src={S("popin")} vol={0.35} />
      <Sfx at={BOOM - 0.02} src={S("explode")} vol={0.6} />
      <Sfx at={4.9} src={S("snatch")} vol={0.45} />
      <Sfx at={HULK - 0.02} src={S("punch")} vol={0.55} />
      <Sfx at={HULK + 0.1} src={S("roar")} vol={0.6} />
      <Sfx at={6.0} src={S("ding")} vol={0.25} />
      <Sfx at={6.7} src={S("whip")} vol={0.35} />
      <Sfx at={7.4} src={S("bloop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 7. Coulson falls; the team unites (5.5 s) ── */
export const COULSON_SEC = 5.5;
export const CoulsonScene: React.FC = () => {
  const t = useT();
  const STAB = 1.0, CUT = 3.0, UNITE = 4.15;
  const grey = t < UNITE ? 1 : 1 - c01((t - UNITE) / 0.4);
  if (t < CUT) {
    const fall = c01((t - 1.25) / 1.0);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Grade grey={grey}>
          <Cam z={1.2 + 0.08 * smooth(t / CUT)} oy={1320}>
            <Heli t={t} />
            <Actor who="loki" x={800} y={FRONT} s={1.25} pose={poseAt(t, [[0, "sceptre"], [STAB - 0.2, "punchL"], [STAB + 0.4, "sceptre"]])} eyes="smug" mouth="smirk" gaze={-0.5} t={t} seed={1} holdR={sceptre} />
            <Actor who="coulson" x={380} y={FRONT + (fall * 60)} s={1.25} pose={poseAt(t, [[0, "stand"], [STAB, "limp"]])} rot={-82 * outC(fall)} eyes={t > STAB + 0.15 ? "closed" : "normal"} mouth={t > STAB ? "smile" : "flat"} gaze={0.5} t={t} seed={2} />
            <Svg>
              {[0, 1, 2].map((i) => {
                const p = c01((t - 1.4 - i * 0.12) / 1.6);
                if (p <= 0) return null;
                const x = 380 + (i - 1) * 90 + Math.sin(p * 6 + i) * 30;
                const y = FRONT - 420 - p * 180 + p * p * 460;
                return (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${p * 200 * (i - 1)}) scale(0.9)`}>
                    <rect x={-30} y={-44} width={60} height={88} rx={7} fill="#FFF8E7" stroke="#1E1B28" strokeWidth={5} />
                    <circle cx={0} cy={-8} r={14} fill={i === 1 ? "#2E57A8" : "#E5333B"} />
                  </g>
                );
              })}
            </Svg>
          </Cam>
          <FlashW t={t} at={STAB} k={0.5} color="127,216,255" />
        </Grade>
        <Sfx at={STAB - 0.05} src={S("zipdown")} vol={0.35} />
        <Sfx at={1.4} src="audio/sfx/heartbeat.wav" vol={0.35} />
      </AbsoluteFill>
    );
  }
  const lt = t - CUT;
  const angry = t > UNITE;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#3B4656" }}>
      <Grade grey={grey}>
        <AbsoluteFill style={{ background: angry ? "radial-gradient(circle at 50% 50%, #F7C21B 0%, #E5833B 70%)" : "#4E5A6C" }} />
        <Svg>
          <g transform={`translate(${300 - lt * 10} 980) scale(1.0)`}>
            <HeadIcon who="cap" s={2.1} eyes={angry ? "angry" : "sad"} mouth={angry ? "flat" : "frown"} t={t} />
          </g>
          <g transform={`translate(${780 + lt * 10} 980) scale(1.0)`}>
            <HeadIcon who="tony" s={2.1} eyes={angry ? "angry" : "sad"} mouth={angry ? "teeth" : "frown"} t={t} />
          </g>
          <g transform={`translate(540 1400) rotate(${Math.sin(lt * 2) * 4}) scale(2.2)`}>
            <IconArt icon="cards" t={lt} />
          </g>
        </Svg>
        <Bubble t={t} at={UNITE + 0.1} x={300} y={600} tx={300} ty={760} icon="fist" r={80} />
        <Bubble t={t} at={UNITE + 0.25} x={780} y={600} tx={780} ty={760} icon="fist" r={80} />
      </Grade>
      <Sfx at={CUT + 0.1} src={S("ding")} vol={0.2} />
      <Sfx at={UNITE} src={S("whoosh")} vol={0.45} />
      <Sfx at={UNITE + 0.1} src={S("popin")} vol={0.4} />
      <Sfx at={UNITE + 0.25} src={S("popin")} vol={0.35} />
    </AbsoluteFill>
  );
};
