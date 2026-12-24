import React from "react";
import { AbsoluteFill } from "remotion";
import { Sfx, useT } from "./common";
import { Actor } from "../Actor";
import { civilian, repulsor, sceptre, shield, ShieldArt } from "../cast";
import { Bubble, Burst, Dust, Glow, IconArt, PlaceTag, SpeedLines } from "../fx";
import { addPose, outC, pick, poseAt, smooth, tw, walk } from "../rig";
import { Cam, GY, Stuttgart } from "../sets";

/* Beat 3 — Stuttgart (≈10.5 s). Loki makes the crowd kneel; Cap's shield bonks him; Cap and Iron Man land;
   Loki surrenders with a smug white flag; the heroes trade a "?". */

export const STUTTGART_SEC = 10.5;
const S = (f: string) => `audio/sfx/chibi/${f}.wav`;

const HIT = 4.75; // shield hits Loki
const CAP_LAND = 5.55;
const IM_LAND = 6.9;

export const StuttgartScene: React.FC = () => {
  const t = useT();

  // camera: slow push, kicks on hits
  const z = 1.18 + 0.08 * smooth(Math.min(1, t / STUTTGART_SEC));
  const shk = (at: number, a: number) => (t > at && t < at + 0.4 ? Math.sin((t - at) * 70) * a * (1 - (t - at) / 0.4) ** 2 : 0);
  const sx = shk(HIT, 14) + shk(IM_LAND, 22);
  const sy = shk(IM_LAND, 16);

  // ── Loki ──
  const lokiWalkEnd = 1.6;
  const lx = tw(t, [[0, 1300], [0.2, 540, 1.4], [HIT, 560, 0.35]], outC);
  const walking = t > 0.2 && t < lokiWalkEnd;
  let lp = poseAt(t, [[0, "stand"], [1.65, "sceptreUp"], [3.4, "hips"], [HIT, "flail"], [HIT + 0.45, "limp"], [7.6, "stand"], [7.85, "surrender"]], 0.26);
  if (walking) lp = addPose(lp, walk(t, 1.1, 1));
  const lRot = tw(t, [[0, 0], [HIT, 84, 0.32], [7.55, 0, 0.35]], outC);
  const lEyes = pick(t, [[0, "smug" as const], [HIT, "shocked" as const], [HIT + 0.3, "dizzy" as const], [7.6, "smug" as const]]);
  const lMouth = pick(t, [[0, "smirk" as const], [1.8, "grin" as const], [3.4, "smirk" as const], [HIT, "o" as const], [7.6, "smirk" as const]]);
  const lGaze = pick(t, [[0, -0.6], [1.6, 0], [5.0, 0.5], [7.9, 0]]);
  const sceptreGlow = tw(t, [[0, 0.4], [1.7, 1.4, 0.2], [3.0, 0.5, 0.5]]);

  // ── crowd ──
  const crowd = [
    { x: 90, y: GY - 6, s: 0.72, i: 0 }, { x: 250, y: GY + 4, s: 0.74, i: 1 }, { x: 400, y: GY - 10, s: 0.7, i: 2 },
    { x: 700, y: GY - 14, s: 0.7, i: 3 }, { x: 850, y: GY - 6, s: 0.72, i: 4 }, { x: 1000, y: GY + 4, s: 0.74, i: 5 },
  ];
  const fg: { x: number; y: number; s: number; i: number }[] = [];

  // ── shield flight: from off-left to Loki's head, then ricochet up-left; caught by Cap ──
  const shOn = t > 4.35 && t < CAP_LAND + 0.1;
  const fly = (t - 4.35) / (HIT - 4.35);
  const back = (t - HIT) / 0.6;
  const shX = t < HIT ? -120 + (540 - -120) * outC(Math.min(1, fly)) : 540 - 300 * Math.min(1, back);
  const shY = t < HIT ? GY - 270 + Math.sin(Math.min(1, fly) * Math.PI) * -60 : GY - 270 - 520 * Math.sin(Math.min(1, back) * Math.PI * 0.5);

  // ── Cap ──
  const capY = tw(t, [[0, -300], [5.2, GY + 190, CAP_LAND - 5.2]], (x) => x * x);
  const capPose = poseAt(t, [[0, "fly"], [CAP_LAND - 0.05, "land"], [CAP_LAND + 0.4, "block"], [9.0, "shrug"]], 0.24);
  const capEyes = pick(t, [[0, "angry" as const], [9.0, "normal" as const]]);
  const capMouth = pick(t, [[0, "flat" as const], [9.0, "o" as const]]);
  const capHasShield = t > CAP_LAND + 0.08;

  // ── Iron Man ──
  const imP = Math.min(1, Math.max(0, (t - 6.0) / (IM_LAND - 6.0)));
  const imX = 1300 + (860 - 1300) * outC(imP);
  const imY = -300 + (GY + 60 - -300) * (imP * imP);
  const imPose = poseAt(t, [[0, "flyFwd"], [IM_LAND - 0.04, "land"], [IM_LAND + 0.5, "pointL"], [9.15, "shrug"]], 0.24);
  const imRot = t < IM_LAND ? -18 : 0;

  const civPose = (i: number) => poseAt(t, [[0, "stand"], [2.3 + i * 0.07, "kneel"]], 0.3);
  const civEyes = (i: number) => pick(t, [[0, "normal" as const], [2.3 + i * 0.07, "shocked" as const], [3.2, "sad" as const]]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Cam z={z} x={sx} y={sy} oy={1320}>
        <Stuttgart t={t} cam={t * 6} />
        {crowd.map((c) => (
          <Actor key={c.i} who={civilian(c.i)} x={c.x} y={c.y} s={c.s} pose={civPose(c.i)} eyes={civEyes(c.i)} mouth={t > 2.3 ? "wavy" : "smile"} t={t} seed={c.i * 3} gaze={c.x < 540 ? 0.4 : -0.4} />
        ))}
        <Glow x={lx} y={GY + 130 - 470} r={160 * sceptreGlow} k={sceptreGlow > 0.6 && t < 3.2 ? sceptreGlow - 0.4 : 0} />
        <Actor who="loki" x={lx} y={GY + 130 + (Math.abs(lRot) / 84) * 100} s={1.35} pose={lp} rot={lRot} eyes={lEyes} mouth={lMouth} gaze={lGaze} t={t} seed={2} holdR={t < HIT ? sceptre : undefined} />
        {t >= HIT + 0.3 && t < 7.5 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><g transform={`translate(${lx + 150} ${GY + 30}) scale(1.6)`}><IconArt icon="stars" t={t} /></g></svg>}
        <SpeedLines t={t} x={shX} y={shY} dx={t < HIT ? 1 : -1} dy={t < HIT ? 0 : -1} on={shOn && t < CAP_LAND - 0.2 ? 1 : 0} n={5} len={160} spread={30} />
        {shOn && !capHasShield && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><ShieldArt x={shX} y={shY} r={50} spin={t * 900} tilt={0.9} /></svg>}
        {t > 5.0 && <Actor who="cap" x={250} y={capY} s={1.3} pose={capPose} eyes={capEyes} mouth={capMouth} gaze={0.5} t={t} seed={4} holdR={capHasShield ? shield : undefined} />}
        <SpeedLines t={t} x={imX} y={imY - 200} dx={-350} dy={GY + 430} on={t > 6.0 && t < IM_LAND ? 1 : 0} n={6} len={260} spread={60} />
        {t > 6.0 && <Actor who="ironman" x={imX} y={imY} s={1.2} pose={imPose} rot={imRot} eyes={t > 9.15 ? "normal" : "angry"} gaze={-0.5} t={t} seed={6} holdL={t > IM_LAND + 0.5 && t < 9.15 ? repulsor : undefined} />}
        <Dust t={t} at={CAP_LAND} x={250} y={GY + 190} w={0.9} />
        <Dust t={t} at={IM_LAND} x={860} y={GY + 60} w={1.2} />
        {fg.map((c) => (
          <Actor key={c.i} who={civilian(c.i)} x={c.x} y={c.y} s={c.s} pose={civPose(c.i - 3)} eyes={civEyes(c.i - 3)} mouth="wavy" t={t} seed={c.i * 5} gaze={c.x < 540 ? 0.5 : -0.5} />
        ))}
        {/* bubbles + bursts ride with the camera */}
      <Bubble t={t} at={2.0} until={3.25} x={lx + 230} y={GY - 640} tx={lx + 60} ty={GY - 330} icon="down" r={90} />
      <Bubble t={t} at={2.6} until={3.4} x={130} y={GY - 330} tx={100} ty={GY - 200} icon="sweat" r={46} />
      <Bubble t={t} at={2.7} until={3.4} x={960} y={GY - 330} tx={990} ty={GY - 200} icon="sweat" r={46} />
      <Bubble t={t} at={3.4} until={4.35} x={lx - 240} y={GY - 640} tx={lx - 70} ty={GY - 360} icon="crown" r={90} thought />
      <Burst t={t} at={HIT} x={540} y={GY - 300} r={170} word="BONK!" />
      <Bubble t={t} at={7.95} until={10.4} x={lx + 40} y={GY - 640} tx={lx + 10} ty={GY - 360} icon="flag" r={88} />
      <Bubble t={t} at={9.1} until={10.4} x={250} y={GY - 430} tx={250} ty={GY - 200} icon="?" r={70} />
      <Bubble t={t} at={9.28} until={10.4} x={850} y={GY - 560} tx={850} ty={GY - 330} icon="?" r={70} />
      </Cam>
      <PlaceTag t={t} at={0.35} until={2.3} text="STUTTGART" y={330} />

      {/* sound */}
      <Sfx at={0.3} src={S("whip")} vol={0.25} />
      <Sfx at={1.68} src={S("magic")} vol={0.4} />
      <Sfx at={2.0} src={S("popin")} vol={0.5} />
      <Sfx at={2.3} src={S("zipdown")} vol={0.35} />
      <Sfx at={2.6} src={S("bloop")} vol={0.3} />
      <Sfx at={3.4} src={S("pop")} vol={0.45} />
      <Sfx at={4.3} src={S("swish")} vol={0.5} />
      <Sfx at={HIT - 0.01} src={S("clang")} vol={0.45} />
      <Sfx at={HIT} src={S("knock")} vol={0.6} />
      <Sfx at={5.1} src={S("stick")} vol={0.3} />
      <Sfx at={CAP_LAND - 0.02} src={S("land")} vol={0.45} />
      <Sfx at={5.95} src={S("jet")} vol={0.45} />
      <Sfx at={IM_LAND - 0.02} src={S("punch")} vol={0.6} />
      <Sfx at={IM_LAND + 0.5} src={S("zipup")} vol={0.3} />
      <Sfx at={7.95} src={S("popin")} vol={0.45} />
      <Sfx at={9.1} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};
