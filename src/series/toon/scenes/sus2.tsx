import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { mixPose, poseAt, resolvePose, tw, smooth, outC, type Pose, type PoseLike } from "../../chibi/rig";
import { HIPS_D, ToonActorD, type ToonActorDProps } from "../ToonActorD";
import { G, INK } from "../ToonPuppet";
import type { DEyes, DLook } from "../ToonDetail";
import { THOR_D, hammerHeld } from "../castThor";
import { SIYA_D, pocketHeld } from "../castSiya";
import { DOOM_D } from "../castDoom";
import { REED_D } from "../castReed";
import { SAM_D, shieldHeldD } from "../castSam";
import { BEN_D, BUCKY_D, JOHNNY_D, RED_GUARDIAN_D, SUE_D, WALKER_D, YELENA_D } from "../castTeam";
import { SusSet } from "../setsSus";
import { Iris, Layer, NameCard, SquintBars, toScreen, type CamS } from "../toonFx";

/* "Doom looks sus", v2: the detailed cast, no dialogue text (the user dubs the lines later).
   One continuous stage; the camera cuts between framings.
   1 arrival · 2 the Avengers side · 3 Sam's line + Doom's eyes · 4 Reed vouches (stretch pat) · 5 Siya walks in
   6 "he only LOOKS like a thief" (Doom takes the hammer) · 7 "who are you?" · 8 Siya's entry · 9 the handle. */

export const SUS2_SEC = 45.5;
export const CUT2 = { s2: 5, s3: 7.6, s3b: 10.0, s4: 11.6, s5: 15.8, s5b: 18.2, s6: 22.0, s7: 27.6, s8: 32.4, s9: 40.4 };
/** spoken lines: [start, length]. Estimates until the dub arrives; mouths flap inside these. */
export const LINES2 = {
  sam1: [7.9, 2.0], reed: [12.0, 1.9], siya1: [18.5, 3.2], siya2: [22.4, 2.8],
  sam2: [28.6, 1.3], siya3: [32.9, 2.7], siya4: [36.3, 3.4],
} satisfies Record<string, [number, number]>;

const S = 0.8, SB = 0.7, GF = 1330, GB = 1258;
const HX = 652, HS = 1.12; // the hammer's spot beside Thor, and its size
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const within = (t: number, l: [number, number]) => t > l[0] && t < l[0] + l[1];
const rad = (d: number) => (d * Math.PI) / 180;

type A = Omit<ToonActorDProps, "t"> & { key: string };
const P = (p: PoseLike): Pose => resolvePose(p);

/** world position of an actor's hand (same maths as the rig) */
const handWorld = (look: DLook, x: number, y: number, s: number, pose: Pose, side: -1 | 1, len = 1): [number, number] => {
  const k = s * (look.scale ?? 1);
  const a1 = side > 0 ? pose.ra : pose.la, a2 = side > 0 ? pose.re : pose.le;
  const sx = side * ((look.sw ?? 64) - 9), sy = G.SH + 12;
  const ex = sx + side * Math.sin(rad(a1)) * G.UA * len, ey = sy + Math.cos(rad(a1)) * G.UA * len;
  const hx = ex + side * Math.sin(rad(a1 + a2)) * (G.FA * len + 12), hy = ey + Math.cos(rad(a1 + a2)) * (G.FA * len + 12);
  const th = rad(pose.lean), dx = hx, dy = hy - G.HIP;
  const rx = dx * Math.cos(th) - dy * Math.sin(th), ry = G.HIP + dx * Math.sin(th) + dy * Math.cos(th) + pose.dy * 1.8;
  return [x + rx * k, y + ry * k];
};

const POCKETS = { la: 32, le: -64, ra: 32, re: -64 };
const REST_THOR = { la: 15, le: -8, ra: 36, re: -78 };
const GLASSES = { la: 32, le: -64, ra: 110, re: 120, ht: -3 };

export const Sus2Scene: React.FC = () => {
  const T = useCurrentFrame() / useVideoConfig().fps;
  const C = CUT2, L = LINES2;
  const enter = (final: number, a: number, b: number) => final - 640 * (1 - smooth(c01((T - a) / (b - a))));
  const walking = (a: number, b: number) => (T > a && T < b ? 1 : 0);

  /* ── positions ── */
  const shove = tw(T, [[0, 0], [17.5, 1, 0.3]], outC);
  const reedX = enter(250, 0.9, 3.3) - 45 * shove;
  const doomX = enter(400, 1.5, 3.9) + 100 * shove;
  const thorX = 762;
  const samX = tw(T, [[0, 935], [5.3, 910, 0.7]]);
  const siyaX = tw(T, [[0, -220], [15.9, 345, 1.6]]);
  const siyaY = GF + 18, siyaS = 0.82;
  const siyaIn = T >= 15.9;

  /* ── camera ── */
  const shots: [number, CamS, CamS?][] = [
    [0, { fx: 560, fy: 985, z: 0.95 }, { fx: 560, fy: 995, z: 1.03 }],
    [C.s2, { fx: 925, fy: 1010, z: 1.38 }, { fx: 915, fy: 1010, z: 1.46 }],
    [C.s3, { fx: 880, fy: 1000, z: 1.9 }, { fx: 870, fy: 995, z: 2.05 }],
    [C.s3b, { fx: 400, fy: 868, z: 3.3 }, { fx: 400, fy: 868, z: 3.7 }],
    [C.s4, { fx: 330, fy: 985, z: 1.9 }, { fx: 335, fy: 975, z: 2.02 }],
    [C.s5, { fx: 540, fy: 1000, z: 1.1 }, { fx: 460, fy: 1005, z: 1.26 }],
    [C.s5b, { fx: 345, fy: 1000, z: 1.9 }, { fx: 350, fy: 990, z: 2.05 }],
    [C.s6, { fx: 460, fy: 1075, z: 1.66 }, { fx: 545, fy: 1085, z: 1.84 }],
    [C.s7, { fx: 850, fy: 1030, z: 1.5 }, { fx: 835, fy: 1030, z: 1.6 }],
    [C.s8, { fx: 345, fy: 975, z: 2.55 }, { fx: 345, fy: 965, z: 2.85 }],
    [C.s9, { fx: 640, fy: 1040, z: 1.75 }, { fx: 625, fy: 1040, z: 1.9 }],
  ];
  let si = 0;
  shots.forEach(([at], i) => { if (T >= at) si = i; });
  const [st, c0, c1 = c0] = shots[si];
  const en = si + 1 < shots.length ? shots[si + 1][0] : SUS2_SEC;
  const ck = smooth(c01((T - st) / (en - st)));
  const settle = si ? 1 + 0.045 * (1 - outC(c01((T - st) / 0.3))) : 1;
  const cam: CamS = { fx: c0.fx + (c1.fx - c0.fx) * ck, fy: c0.fy + (c1.fy - c0.fy) * ck, z: (c0.z + (c1.z - c0.z) * ck) * settle };

  /* ── who looks where ── */
  const noticed = (x: number) => T >= 16.0 + Math.abs(x - 345) / 1500;
  const toSiya = (x: number) => Math.max(-0.95, Math.min(0.95, (siyaX - x) / 180));
  const gaze = (x: number, dflt: number) => (noticed(x) ? toSiya(x) : dflt);
  const startle = (x: number): DEyes => (T > 16.0 + Math.abs(x - 345) / 1500 && T < 17.9 ? "wide" : "normal");
  const talkSam = within(T, L.sam1) || within(T, L.sam2);
  const talkReed = within(T, L.reed);
  const talkSiya = within(T, L.siya1) || within(T, L.siya2) || within(T, L.siya3) || within(T, L.siya4);
  const crickets = T > C.s7 && T < C.s8;

  /* ── Fantastic Four ── */
  const ffWalk = (a: number, b: number) => walking(a, b) * 1.1;
  const knuck = T > 3.9 && T < 5.0;
  const ben: A = {
    key: "ben", look: BEN_D, x: enter(52, 0.3, 2.7), y: GB, s: SB,
    pose: poseAt(T, [[0, "stand"], [3.9, { la: 40, le: -125, ra: 40, re: -125 + Math.sin(T * 14) * 6 }], [5.0, "stand"], [27.8, "cross"]]),
    handL: knuck ? "fist" : "relax", handR: knuck ? "fist" : "relax",
    eyes: T > 27.6 ? "bored" : startle(52), mouth: knuck ? "smirk" : "flat", lookX: gaze(52, 0.8), walk: ffWalk(0.3, 2.7),
  };
  const sue: A = {
    key: "sue", look: SUE_D, x: enter(158, 0.6, 3.0), y: GB, s: SB,
    pose: poseAt(T, [[0, "stand"], [3.2, HIPS_D], [16.4, { la: 30, le: -150, ra: 12, re: 4 }], [18.4, HIPS_D], [27.8, "cross"]]),
    eyes: startle(158), brow: T > 27.6 ? "skeptic" : "auto", mouth: T > 16.3 && T < 18 ? "o" : T < 16 ? "smile" : "flat", lookX: gaze(158, 0.8), walk: ffWalk(0.6, 3.0),
  };
  const jWave = T > 3.3 && T < 4.9;
  const johnny: A = {
    key: "johnny", look: JOHNNY_D, x: enter(326, 0.8, 3.2) + 96 * shove, y: GB, s: SB,
    pose: poseAt(T, [[0, "stand"], [3.3, { la: 12, le: 6, ra: 150, re: 22 + Math.sin(T * 13) * 16, ht: 5 }], [4.9, "stand"], [18.6, HIPS_D], [26.2, { la: 30, le: -150, ra: 12, re: 4 }], [27.6, HIPS_D]]),
    handR: jWave ? "open" : "relax",
    eyes: jWave ? "happy" : T > 26.2 && T < 27.6 ? "wide" : startle(326), mouth: jWave ? "grin" : T > 16.2 && T < 18 ? "o" : T > 26.2 && T < 27.6 ? "o" : "smile",
    lookX: T > 26.0 && T < 27.6 ? 0.9 : gaze(326, 0.8), walk: ffWalk(0.8, 3.2),
  };
  const pat = T > 12.9 && T < 15.3;
  const reedArm = tw(T, [[0, 1], [12.3, 1.68, 0.35], [12.7, 1.5, 0.2], [15.3, 1, 0.3]], outC);
  const reed: A = {
    key: "reed", look: REED_D, x: reedX, y: GF, s: S,
    pose: poseAt(T, [[0, "stand"], [3.4, HIPS_D], [11.7, { la: 40, le: 60, ra: 30, re: 20, lean: 2 }], [12.3, { la: 36, le: -78, ra: 178, re: -70 + (pat ? Math.sin(T * 15) * 6 : 0), lean: 3, ht: 4 }], [15.3, HIPS_D], [16.3, { la: 60, le: 30, ra: 60, re: 30, lean: -5, ht: -4 }], [18.0, HIPS_D], [22.3, { la: 20, le: 30, ra: 20, re: 30, ht: 4 }], [27.4, HIPS_D]]),
    armLen: { r: reedArm }, handR: T > 11.7 && T < 15.5 ? "open" : "relax", handL: T > 11.7 && T < 12.3 ? "open" : T > 16.3 && T < 18 ? "open" : "relax",
    eyes: T > 12.3 && T < 15.6 ? "happy" : T > 22.3 && T < 27.4 ? "happy" : startle(reedX),
    mouth: T > 12.3 && T < 15.6 ? "grin" : T > 16.2 && T < 18 ? "o" : T > 22.3 && T < 27.4 ? "grin" : T > 9.5 && T < 11.7 ? "frown" : "smile",
    talk: talkReed, lookX: T > C.s4 && T < 15.8 ? 0.7 : gaze(250, 0.8), walk: ffWalk(0.9, 3.3),
  };

  /* ── Doom, and the theft ── */
  const REACH = P({ la: 12, le: 4, ra: 22, re: 0, ht: -8 }); // the gauntlet telescopes out to the handle
  const CARRY = P({ la: 12, le: 4, ra: 16, re: 0 });
  const TUCK = P({ la: 12, le: 4, ra: -16, re: -34 });
  const k1 = tw(T, [[0, 0], [23.3, 1, 0.95]]), k2 = tw(T, [[0, 0], [24.4, 1, 0.55]]), k3 = tw(T, [[0, 0], [25.05, 1, 0.5]]), k4 = tw(T, [[0, 0], [25.75, 1, 0.4]]);
  const doomBase = poseAt(T, [[0, "stand"], [13.5, { ra: 58, re: 96, ht: 4 }], [15.6, "stand"], [17.5, { lean: 9, ht: 6 }], [17.95, "stand"], [43.1, { la: 12, le: 4, ra: 28, re: -128, ht: -6 }]]);
  const doomPose = T > 23 && T < 30 ? mixPose(mixPose(mixPose(mixPose(doomBase, REACH, k1), CARRY, k2), TUCK, k3), P("stand"), k4) : doomBase;
  const doomArm = 1 + 0.37 * (k1 - k2);
  const stealing = T > 23.3 && T < 26.1;
  const doomLook = T < C.s3b ? 0.8 : T < C.s4 ? Math.sign(Math.sin((T - C.s3b) * 9)) * 0.95 : T < 13.4 ? -0.6 : T < 16.1 ? 0 : T < 23.2 ? -0.9 : stealing ? -0.95 : T < C.s7 ? 0.95 : T < C.s9 ? -0.9 : T < 43.0 ? 0 : 0.9;
  const doom: A = {
    key: "doom", look: DOOM_D, x: doomX, y: GF, s: S, pose: doomPose, armLen: { r: doomArm },
    handR: T > 13.5 && T < 15.7 ? "thumb" : T > 24.25 && T < 25.9 ? "fist" : stealing ? "open" : T > 43.1 ? "open" : "relax",
    eyes: T > C.s3b && T < C.s4 ? "wide" : T > 16.2 && T < 17.9 ? "wide" : T > 26.1 && T < C.s7 ? "happy" : T > 43.0 ? "wide" : "normal",
    lookX: doomLook, walk: walking(1.5, 3.9) * 0.6,
  };

  /* ── Avengers side ── */
  const sam: A = {
    key: "sam", look: SAM_D, x: samX, y: GF, s: S, hold: { r: shieldHeldD }, handR: "none",
    pose: poseAt(T, [[0, "stand"], [5.3, { la: 14, le: 4, ra: 58, re: -88, ll: 12, rl: 10, lean: -3 }], [7.8, { la: 96, le: -4, ra: 30, re: -40, lean: -4, ht: -3 }], [10.2, "stand"], [16.4, { la: 14, le: 4, ra: 58, re: -88, lean: 3 }], [18.2, "stand"], [28.5, { la: 50, le: 62, ra: 12, re: 4, lean: -4, ht: -7 }], [31.9, "stand"]]),
    handL: T > 7.8 && T < 10.3 ? "point" : T > 28.5 && T < 32 ? "open" : "relax",
    eyes: T < 16.2 ? "squint" : T < 17.9 ? "wide" : T < C.s7 ? "squint" : T < 28.4 ? "bored" : "squint", brow: T > C.s7 ? "skeptic" : "auto",
    mouth: T > C.s7 && T < 28.4 ? "flat" : "frown", talk: talkSam, lookX: T >= 41.4 ? -0.6 : gaze(samX, -0.9), walk: walking(5.3, 6.0) * 1.2,
  };
  const yelena: A = {
    key: "yelena", look: YELENA_D, x: 1060, y: GF, s: S,
    pose: poseAt(T, [[0, "cross"], [28.0, { la: 60, le: 70, ra: 14, re: -128 }], [29.2, "cross"]]),
    handL: T > 28 && T < 29.4 ? "open" : "relax",
    eyes: T > 16.3 && T < 17.9 ? "wide" : "bored", brow: T > C.s7 ? "skeptic" : "auto", mouth: T > C.s7 ? "smirk" : "flat",
    lookX: T > 28.0 && T < 29.3 ? -0.5 : gaze(1060, -0.9),
  };
  const bucky: A = { key: "bucky", look: BUCKY_D, x: 840, y: GB, s: SB, pose: "stand", eyes: crickets ? "bored" : T > 16.3 && T < 17.9 ? "wide" : "squint", mouth: "flat", lookX: gaze(840, -0.9) };
  const rgWave = T > 5.5 && T < 6.5;
  const rg: A = {
    key: "rg", look: RED_GUARDIAN_D, x: 990, y: GB, s: SB,
    pose: poseAt(T, [[0, HIPS_D], [5.5, { la: 12, le: 6, ra: 150, re: 22 + Math.sin(T * 14) * 16, ht: 5 }], [6.5, { la: 12, le: 6, ra: 12, re: 6, ht: 8, dy: 4 }], [7.4, HIPS_D], [28.0, { la: 12, le: 4, ra: 112, re: 122, ht: 8 }], [31.6, HIPS_D]]),
    handR: rgWave ? "open" : "relax",
    eyes: rgWave ? "happy" : T > 6.5 && T < 7.4 ? "sad" : crickets ? "squint" : "normal", mouth: rgWave ? "laugh" : T > 6.5 && T < 7.4 ? "flat" : crickets ? "o" : T < 5.5 ? "grin" : "flat",
    lookX: T > 6.5 && T < 7.4 ? 0.9 : gaze(990, -0.9),
  };
  const walker: A = { key: "walker", look: WALKER_D, x: 1126, y: GB, s: SB, pose: "cross", eyes: "angry", mouth: "frown", lookX: T > 5.6 && T < 7.4 ? -0.95 : gaze(1126, -0.9) };

  const grope = T > 29.9 && T < 30.7 ? Math.sin((T - 29.9) * 20) * 9 : 0;
  const sawIt = T > 30.7 && T < C.s8;
  const search = T >= C.s9 && T < 42.7;
  const accuse = T >= 42.7;
  const thor: A = {
    key: "thor", look: THOR_D, x: thorX, y: GF, s: S,
    pose: poseAt(T, [[0, REST_THOR], [18.3, "cross"], [29.9, { la: 15, le: -8 + grope, ra: 14, re: -128 }], [30.7, { la: 34, le: 50, ra: 34, re: 50, ht: 18, lean: -3 }], [C.s9, { la: 34, le: 96, ra: 34, re: 96, ht: 0 }], [42.7, { la: 96, le: -4, ra: 30, re: -110, lean: -6, ht: -4 }]]) as PoseLike,
    armLen: { l: 1.05 },
    handL: T < 18.3 ? "fist" : accuse ? "point" : T > 29.9 ? "open" : "relax", handR: T > 30.7 && !accuse ? "open" : "relax",
    eyes: T < 5.2 ? "normal" : T < 16.2 ? "squint" : T < 17.9 ? "wide" : sawIt || search ? "wide" : accuse ? "angry" : "normal",
    mouth: T < 5.2 ? "smile" : sawIt || search ? "o" : accuse ? "teeth" : "flat",
    lookX: sawIt ? -0.4 : search ? Math.sign(Math.sin((T - C.s9) * 4.6)) * 0.9 : accuse ? -0.95 : gaze(thorX, -0.9),
  };

  /* ── Siya ── */
  const specs = tw(T, [[0, 0], [33.25, 12, 0.3], [36.1, 0, 0.3]], outC);
  const siya: A = {
    key: "siya", look: SIYA_D, x: siyaX, y: siyaY, s: siyaS, flags: { specs },
    pose: poseAt(T, [[0, POCKETS], [17.3, { la: 32, le: -64, ra: 84, re: -6, lean: 3 }], [17.9, POCKETS],
      [18.5, { la: 32, le: -64, ra: 46, re: 96, ht: 4 }], [19.9, { la: 32, le: -64, ra: 74, re: 16, lean: 2, ht: 3 }], [21.6, POCKETS],
      [22.4, { la: 32, le: -64, ra: 56, re: 92 + Math.sin(T * 9) * 10, ht: 5 }], [25.2, POCKETS],
      [32.9, GLASSES], [34.2, { la: 104, le: 8, ra: 32, re: -64, lean: -3, ht: -5 }], [36.2, { la: 54, le: 80, ra: 54, re: 80, dy: -3, ht: 8 }], [39.4, POCKETS]]),
    hold: {
      l: T < 34.2 || T > 39.5 ? pocketHeld : undefined,
      r: (T < 17.3 || (T > 18.0 && T < 18.5) || (T > 21.7 && T < 22.4) || (T > 25.3 && T < 32.9) || (T > 34.3 && T < 36.2) || T > 39.5) ? pocketHeld : undefined,
    },
    handL: T < 34.2 || T > 39.5 ? "none" : "open",
    handR: T < 17.3 ? "none" : T < 18.0 ? "point" : T < 18.5 ? "none" : T < 19.9 ? "open" : T < 21.7 ? "point" : T < 22.4 ? "none" : T < 25.3 ? "open" : T < 32.9 ? "none" : T < 34.3 ? "relax" : T < 36.2 ? "none" : T < 39.5 ? "open" : "none",
    eyes: T > 33.2 && T < 36.1 ? "squint" : T > 39.2 ? "happy" : "normal", brow: T > 33.2 && T < 36.1 ? "skeptic" : "auto",
    mouth: T > 33.2 && T < 36.1 ? "smirk" : T > 39.2 ? "grin" : "smile", talk: talkSiya,
    lookX: T < 17.2 ? 0.8 : T < 18.0 ? 0.95 : T < C.s8 ? 0.75 : 0, walk: walking(15.9, 17.45) * 0.95,
  };

  /* ── the hammer: a stage prop so it can change owner ── */
  const groundH: [number, number] = [HX, GF - 120 * HS];
  const hand = handWorld(DOOM_D, doomX, GF, S, doomPose, 1, doomArm);
  const hidden: [number, number, number] = [doomX + 6, GF - 150, 4];
  const peek: [number, number, number] = [doomX + 128, GF - 200, 66];
  const take = smooth(c01((T - 24.15) / 0.2)), stow = k4, slip = tw(T, [[0, 0], [41.2, 1, 0.45]], outC);
  const mix3 = (a: number, b: number, k: number) => a + (b - a) * k;
  let ham = { x: groundH[0], y: groundH[1], rot: 0 };
  if (T > 24.15) ham = { x: mix3(groundH[0], hand[0], take), y: mix3(groundH[1], hand[1], take), rot: -6 * take };
  if (T > 25.75) ham = { x: mix3(hand[0], hidden[0], stow), y: mix3(hand[1], hidden[1], stow), rot: mix3(-6, hidden[2], stow) };
  if (T > 41.2) ham = { x: mix3(hidden[0], peek[0], slip), y: mix3(hidden[1], peek[1], slip), rot: mix3(hidden[2], peek[2], slip) + Math.sin(T * 9) * 2 * slip };

  const headOf = (a: A) => toScreen(cam, a.x, a.y - 522 * (a.s ?? 1) * (a.look.scale ?? 1));
  const act = (a: A) => { const { key, ...p } = a; return <ToonActorD key={key} uid={key} t={T} {...p} />; };
  const [dhx, dhy] = headOf(doom);
  const [thx, thy] = headOf(thor);
  const squint = tw(T, [[0, 0], [C.s3b, 1, 0.3]], outC) * (T < C.s4 ? 1 : 0);
  const noteT = T - 26.15;
  const W = { position: "absolute" as const, inset: 0, overflow: "visible" as const };
  const glow = tw(T, [[0, 1], [2.2, 0, 2.4]]);

  return (
    <AbsoluteFill style={{ background: "#27265E" }}>
      <SusSet cam={cam} t={T} portal={tw(T, [[0, 250], [1.6, 0, 2.2]])} />
      {/* evening light: a long warm pool on the plaza, and the cool flash of the closing portal */}
      <Layer cam={cam}>
        <svg width={1080} height={1920} style={W}>
          <defs>
            <radialGradient id="s2pool"><stop offset="0" stopColor="#FFD9A0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFD9A0" stopOpacity={0} /></radialGradient>
            <radialGradient id="s2port"><stop offset="0" stopColor="#8FD8FF" stopOpacity={0.6} /><stop offset="1" stopColor="#8FD8FF" stopOpacity={0} /></radialGradient>
          </defs>
          <ellipse cx={560} cy={GF + 4} rx={760} ry={120} fill="url(#s2pool)" />
          {glow > 0 && <ellipse cx={200} cy={GF - 60} rx={520} ry={420} fill="url(#s2port)" opacity={glow} />}
        </svg>
      </Layer>
      <Layer cam={cam}>
        {[ben, sue, johnny, bucky, rg, walker].map(act)}
        <svg width={1080} height={1920} style={W}>
          {T < 24.2 && <ellipse cx={HX} cy={GF + 3} rx={62} ry={11} fill="#1B1824" opacity={0.22} />}
          <g transform={`translate(${ham.x} ${ham.y}) rotate(${ham.rot}) scale(${HS})`}>{hammerHeld({ x: 0, y: 0, ang: 0, side: 1, t: T })}</g>
        </svg>
        {[doom, reed, thor, sam, yelena].map(act)}
        {siyaIn && act(siya)}
        <svg width={1080} height={1920} style={W}>
          {/* the handle catches the light */}
          {T > 41.5 && T < 43.6 && (
            <g transform={`translate(${doomX + 172} ${GF - 222}) scale(${0.7 + 0.5 * Math.abs(Math.sin((T - 41.5) * 5))}) rotate(${(T - 41.5) * 80})`}>
              <path d="M0,-34 L7,-7 L34,0 L7,7 L0,34 L-7,7 L-34,0 L-7,-7 Z" fill="#FFF3B0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            </g>
          )}
          {/* Doom sweats in the insert */}
          {T > 10.5 && T < C.s4 && <path transform={`translate(${doomX + 50} ${846 + (T - 10.5) * 30})`} d="M0,-13 Q9,2 0,9 Q-9,2 0,-13 Z" fill="#8FD3F4" stroke={INK} strokeWidth={2.4} />}
          {/* Doom whistles after the theft */}
          {noteT > 0 && noteT < 1.5 && [0, 1, 2].map((i) => {
            const k = noteT - i * 0.32;
            if (k < 0 || k > 1) return null;
            return (
              <g key={i} transform={`translate(${doomX + 66 + k * 46 + Math.sin(k * 9) * 8} ${862 - k * 90}) scale(${0.9 + i * 0.1})`} opacity={1 - k * k}>
                <ellipse cx={0} cy={0} rx={9} ry={7} fill={INK} transform="rotate(-20)" />
                <path d="M8,-2 L8,-32 L22,-26" stroke={INK} strokeWidth={4.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
          {/* dust where Siya's shove lands */}
          {T > 17.5 && T < 18.0 && [0, 1, 2].map((i) => <circle key={i} cx={doomX - 60 - i * 22} cy={GF - 6 - i * 8 - (T - 17.5) * 40} r={(10 + i * 4) * (1 + (T - 17.5) * 2)} fill="#E9DCEB" opacity={0.6 * (1 - (T - 17.5) * 2)} />)}
        </svg>
      </Layer>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 52%, rgba(16,10,30,0.42) 100%)" }} />

      <SquintBars k={squint} h={470} />
      {T > 1.0 && T < 4.75 && (
        <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) scale(${outC(c01((T - 1.0) / 0.25)) * (1 - outC(c01((T - 4.5) / 0.22)))}) rotate(-4deg)`, background: "#F2C84B", border: `7px solid ${INK}`, borderRadius: 18, padding: "6px 36px 0", fontFamily: "Bebas Neue", fontSize: 96, letterSpacing: 4, color: INK, boxShadow: `9px 9px 0 ${INK}`, whiteSpace: "nowrap", zIndex: 50 }}>EARTH-616</div>
      )}
      <NameCard t={T} at={34.3} until={36.1} y={1250} name="SIYA" sub="THE ELDER ONE" />
      {T > 30.9 && T < C.s8 && (
        <div style={{ position: "absolute", left: thx - 10, top: thy - 240, transform: `translate(-50%,-50%) scale(${outC(c01((T - 30.9) / 0.2))}) rotate(${-10 + Math.sin(T * 6) * 5}deg)`, fontFamily: "Bebas Neue", fontSize: 150, color: "#F2C84B", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", zIndex: 50 }}>?</div>
      )}
      <Iris k={smooth(c01((T - 44.0) / 0.9))} x={dhx} y={dhy} />
    </AbsoluteFill>
  );
};
