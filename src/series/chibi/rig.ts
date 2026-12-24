import { Easing } from "remotion";

/* Chibi rig maths: poses, keyframe tweening, walk cycles. All angles in degrees.
   Limb angle convention: 0 = hanging straight down, 90 = horizontal OUTWARD (away from the body), 180 = straight up.
   Negative values swing across the body. Elbow / knee bend adds to the parent angle. */

export type Pose = {
  la: number; le: number; ra: number; re: number; // left/right shoulder + elbow (screen left / right)
  ll: number; lk: number; rl: number; rk: number; // left/right hip + knee
  lean: number; // body tilt, + = clockwise
  dy: number; // body drop (crouch / kneel) in rig units
  ht: number; // head tilt
};

export const POSES = {
  stand: { la: 10, le: 4, ra: 10, re: 4, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 0 },
  hips: { la: 42, le: -105, ra: 42, re: -105, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 },
  point: { la: 10, le: 4, ra: 96, re: -4, ll: 6, lk: 0, rl: 8, rk: 0, lean: 3, dy: 0, ht: 3 },
  pointL: { la: 96, le: -4, ra: 10, re: 4, ll: 8, lk: 0, rl: 6, rk: 0, lean: -3, dy: 0, ht: -3 },
  wave: { la: 10, le: 4, ra: 150, re: 22, ll: 5, lk: 0, rl: 5, rk: 0, lean: 2, dy: 0, ht: 4 },
  cheer: { la: 158, le: 12, ra: 158, re: 12, ll: 9, lk: 0, rl: 9, rk: 0, lean: 0, dy: -6, ht: 0 },
  raiseR: { la: 12, le: 4, ra: 168, re: 4, ll: 7, lk: 0, rl: 7, rk: 0, lean: -2, dy: 0, ht: -4 },
  punch: { la: 30, le: -110, ra: 92, re: 0, ll: 14, lk: 0, rl: 6, rk: 0, lean: 7, dy: 4, ht: 0 },
  punchL: { la: 92, le: 0, ra: 30, re: -110, ll: 6, lk: 0, rl: 14, rk: 0, lean: -7, dy: 4, ht: 0 },
  shrug: { la: 52, le: 78, ra: 52, re: 78, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: -4, ht: 8 },
  cross: { la: 14, le: -128, ra: 14, re: -128, ll: 7, lk: 0, rl: 7, rk: 0, lean: 0, dy: 0, ht: 0 },
  think: { la: 26, le: -104, ra: 26, re: -150, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 6 },
  block: { la: 18, le: 4, ra: 58, re: -88, ll: 14, lk: 0, rl: 10, rk: 0, lean: -3, dy: 4, ht: 0 },
  throwR: { la: 40, le: -20, ra: 122, re: 42, ll: 12, lk: 0, rl: 4, rk: 0, lean: -8, dy: 2, ht: -4 },
  crouch: { la: 30, le: -40, ra: 30, re: -40, ll: 42, lk: -78, rl: 42, rk: -78, lean: 0, dy: 26, ht: 0 },
  kneel: { la: 6, le: -20, ra: 6, re: -20, ll: 58, lk: -124, rl: 58, rk: -124, lean: 0, dy: 46, ht: 10 },
  land: { la: 70, le: -10, ra: 20, re: -60, ll: 50, lk: -100, rl: 34, rk: -64, lean: 4, dy: 40, ht: 0 },
  fly: { la: 18, le: 0, ra: 18, re: 0, ll: 2, lk: 6, rl: 2, rk: 6, lean: 0, dy: 0, ht: 0 },
  flyFwd: { la: 20, le: 0, ra: 92, re: 0, ll: 4, lk: 10, rl: 1, rk: 4, lean: 0, dy: 0, ht: 0 },
  carry: { la: 170, le: 0, ra: 170, re: 0, ll: 2, lk: 6, rl: 2, rk: 6, lean: 0, dy: 0, ht: 0 },
  hug: { la: 48, le: -118, ra: 48, re: -118, ll: 6, lk: 0, rl: 6, rk: 0, lean: 0, dy: 0, ht: 0 },
  surrender: { la: 124, le: -6, ra: 124, re: -6, ll: 6, lk: 0, rl: 6, rk: 0, lean: 0, dy: 0, ht: 6 },
  flail: { la: 140, le: 40, ra: 120, re: -30, ll: 30, lk: -20, rl: 20, rk: 30, lean: 0, dy: 0, ht: 0 },
  sceptre: { la: 10, le: 4, ra: 70, re: -62, ll: 6, lk: 0, rl: 6, rk: 0, lean: 0, dy: 0, ht: -3 },
  sceptreUp: { la: 60, le: 30, ra: 150, re: 8, ll: 12, lk: 0, rl: 8, rk: 0, lean: -2, dy: 0, ht: -6 },
  facepalm: { la: 12, le: 4, ra: 30, re: -156, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 2, ht: 10 },
  roar: { la: 70, le: 40, ra: 70, re: 40, ll: 24, lk: 0, rl: 24, rk: 0, lean: 0, dy: 10, ht: 0 },
  limp: { la: 40, le: 10, ra: 40, re: 10, ll: 18, lk: 10, rl: 18, rk: 10, lean: 0, dy: 0, ht: 14 },
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;
export type PoseLike = PoseName | Partial<Pose>;

export const resolvePose = (p: PoseLike): Pose =>
  typeof p === "string" ? POSES[p] : { ...POSES.stand, ...p };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => (o[key] = lerp(a[key], b[key], k)));
  return o;
};
export const addPose = (a: Pose, d: Partial<Pose>): Pose => {
  const o = { ...a };
  (Object.keys(d) as (keyof Pose)[]).forEach((key) => (o[key] = a[key] + (d[key] ?? 0)));
  return o;
};

/** a snappy acted ease: a little overshoot */
export const snap = Easing.out(Easing.back(1.5));
export const smooth = Easing.inOut(Easing.cubic);
export const outC = Easing.out(Easing.cubic);

/** Pose track: [[at, pose], ...]. Each key is reached `len` s after `at` (the move starts at `at`). */
export const poseAt = (t: number, keys: [number, PoseLike][], len = 0.28, ease = snap): Pose => {
  let cur = resolvePose(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [at, p] = keys[i];
    if (t <= at) break;
    const k = Math.min(1, (t - at) / len);
    cur = mixPose(cur, resolvePose(p), ease(k));
  }
  return cur;
};

/** Number track: [[at, v], ...] — moves from the previous value starting at `at`, over `len`. */
export const tw = (t: number, keys: [number, number, number?][], ease: (x: number) => number = smooth): number => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, to, len = 0.4] = keys[i];
    if (t <= at) break;
    const k = Math.min(1, (t - at) / Math.max(0.001, len));
    v = lerp(v, to, ease(k));
  }
  return v;
};

/** Discrete track: last value whose time has passed */
export const pick = <T,>(t: number, keys: [number, T][]): T => {
  let v = keys[0][1];
  for (const [at, x] of keys) if (t >= at) v = x;
  return v;
};

/** Walk / run cycle offsets to add on top of a pose (front view: legs lift, arms swing, body bobs) */
export const walk = (t: number, speed = 1, amp = 1): Partial<Pose> => {
  const ph = t * Math.PI * 2 * 1.9 * speed;
  const s = Math.sin(ph);
  return {
    ll: 6 * amp * Math.max(0, s), lk: -34 * amp * Math.max(0, s),
    rl: 6 * amp * Math.max(0, -s), rk: -34 * amp * Math.max(0, -s),
    la: 16 * amp * s, ra: -16 * amp * s, le: -10 * amp, re: -10 * amp,
    dy: -5 * amp * Math.abs(Math.cos(ph)),
    lean: 2 * amp * s,
  };
};
