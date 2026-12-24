import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { poseAt, tw, smooth, outC, type PoseLike } from "../../chibi/rig";
import { ToonActor, type ToonActorProps } from "../ToonActor";
import { INK, type TEyes } from "../ToonPuppet";
import { BEN, BUCKY, DOOM, Hammer, JOHNNY, RED_GUARDIAN, REED, SAM, SIYA, SUE, THOR, WALKER, YELENA, shieldHeld } from "../castSus";
import { SusSet } from "../setsSus";
import { Iris, Layer, NameCard, SpeechBubble, SquintBars, toScreen, type CamS } from "../toonFx";

/* "Doom looks sus": one continuous stage, the camera cuts between framings.
   Shots: 1 arrival · 2 Sam's line + squint insert · 3 Reed defends · 4 Siya walks in · 5 "only LOOKS like a thief" (hammer theft)
          6 "who are you?" · 7 Siya's entry line · 8 the hammer handle. */

export const SUS_SEC = 44;
export const CUT = { s2: 5, s2b: 8.3, s3: 10.8, s4: 15.2, s5: 21, s6: 27, s7: 32.2, s8: 40 };
/** bubbles: [at, until, say] */
export const LINES = {
  sam1: [5.5, 8.15, 1.7], reed: [11.2, 15.0, 1.5], siya1: [17.4, 20.8, 2.2], siya2: [21.4, 26.7, 2.4],
  sam2: [28.5, 32.0, 1.1], siya3: [32.7, 35.6, 1.5], siya4: [36.0, 39.8, 2.6],
} satisfies Record<string, [number, number, number]>;

const S = 0.8, SB = 0.72, GF = 1330, GB = 1262;
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const within = (t: number, l: [number, number, number]) => t > l[0] + 0.1 && t < l[0] + 0.25 + l[2];

type A = Omit<ToonActorProps, "t"> & { key: string };

export const SusScene: React.FC = () => {
  const T = useCurrentFrame() / useVideoConfig().fps;
  const enter = (final: number, a: number, b: number) => final - 620 * (1 - smooth(c01((T - a) / (b - a))));
  const walking = (a: number, b: number) => (T > a && T < b ? 1 : 0);

  /* ── positions ── */
  const shove = tw(T, [[0, 0], [16.85, 1, 0.3]], outC);
  const reedX = enter(250, 0.9, 3.3) - 35 * shove;
  const doomX = enter(390, 1.5, 3.9) + 90 * shove;
  const thorX = tw(T, [[0, 640], [6.2, 505, 1.6], [16.85, 662, 0.3], [40.2, 725, 0.5]]);
  const siyaX = tw(T, [[0, -200], [15.4, 345, 1.55]]);
  const siyaY = GF + 15, siyaS = 0.82;

  /* ── camera ── */
  const shots: [number, CamS][] = [
    [0, { fx: 540, fy: 925, z: 1.12 + 0.07 * (T / 5) }],
    [CUT.s2, { fx: 760, fy: 990, z: 1.85 }],
    [CUT.s2b, { fx: 425, fy: 892, z: 3.2 }],
    [CUT.s3, { fx: 360, fy: 1000, z: 1.7 }],
    [CUT.s4, { fx: 330, fy: 1010, z: 1.5 }],
    [CUT.s5, { fx: 430, fy: 1000, z: 1.7 }],
    [CUT.s6, { fx: 800, fy: 1000, z: 1.6 }],
    [CUT.s7, { fx: 345, fy: 965, z: 2.3 }],
    [CUT.s8, { fx: 600, fy: 1045, z: 1.85 }],
  ];
  let si = 0;
  shots.forEach(([at], i) => { if (T >= at) si = i; });
  const [st, base] = shots[si];
  const cam: CamS = { ...base, z: base.z * (1 + 0.012 * (T - st)) * (si ? 1 + 0.04 * (1 - outC(c01((T - st) / 0.3))) : 1) };

  /* ── gaze ── */
  const atSiya = (x: number) => T >= 15.6 + Math.abs(x - 345) / 1800;
  const gaze = (x: number, dflt: number) => (T >= 41.2 ? 0 : atSiya(x) ? Math.sign(siyaX - x) * 0.9 : dflt);
  const talkSam = within(T, LINES.sam1) || within(T, LINES.sam2);
  const talkReed = within(T, LINES.reed);
  const talkSiya = within(T, LINES.siya1) || within(T, LINES.siya2) || within(T, LINES.siya3) || within(T, LINES.siya4);
  const shocked: TEyes = T > 15.8 && T < 17.6 ? "wide" : "normal";

  /* ── the FF side ── */
  const ffWalk = (a: number, b: number) => walking(a, b) * 1.1;
  const ben: A = { key: "ben", look: BEN, x: enter(112, 0.4, 2.8), y: GB, s: SB, pose: "stand", eyes: T > 27 ? "bored" : shocked, mouth: "flat", lookX: gaze(112, 0.8), walk: ffWalk(0.4, 2.8) };
  const sue: A = { key: "sue", look: SUE, x: enter(205, 0.6, 3.0), y: GB, s: SB, pose: T > 3.2 ? "hips" : "stand", eyes: shocked, mouth: T > 17 ? "flat" : "smile", lookX: gaze(190, 0.8), walk: ffWalk(0.6, 3.0) };
  const johnny: A = { key: "johnny", look: JOHNNY, x: enter(318, 0.8, 3.2), y: GB, s: SB, pose: poseAt(T, [[0, "stand"], [3.4, "wave"], [4.7, "stand"]]), handR: T > 3.4 && T < 4.9 ? "open" : "relax", eyes: T > 3.4 && T < 4.7 ? "happy" : shocked, mouth: T > 3.4 && T < 4.7 ? "grin" : T > 17 ? "o" : "smile", lookX: gaze(318, 0.8), walk: ffWalk(0.8, 3.2) };
  const reed: A = {
    key: "reed", look: REED, x: reedX, y: GF, s: S,
    pose: poseAt(T, [[0, "stand"], [11.0, { ra: 35, re: 145, lean: 3 }], [15.9, { la: 60, le: 30, ra: 60, re: 30, lean: -5, ht: -4 }], [17.6, "stand"], [21.3, { la: 14, le: 20, ra: 14, re: 20, lean: -3, ht: -3 }], [27, "stand"]]),
    handR: T > 11 && T < 16 ? "open" : "relax", handL: T > 15.9 && T < 17.6 ? "open" : "relax",
    eyes: T > 21.3 && T < 27 ? "happy" : shocked, brow: T > 21.3 && T < 27 ? "sad" : "auto",
    mouth: T > 21.3 && T < 27 ? "teeth" : T > 15.8 && T < 17.6 ? "o" : T > 10.8 && T < 15.2 ? "smile" : "flat",
    talk: talkReed, lookX: T > 10.8 && T < 15.6 ? 0.7 : gaze(250, 0.8), walk: ffWalk(0.9, 3.3),
  };
  const stealK = tw(T, [[0, 0], [22.5, 1, 1.0], [25.0, 0, 0.5]]);
  const doomLook = T < CUT.s2b ? 0.8 : T < CUT.s3 ? Math.sign(Math.sin((T - CUT.s2b) * 5.2)) * 0.95 : T < 15.6 ? 0 : T < 25.4 ? -0.9 : T < CUT.s8 ? 0 : T < 42.3 ? -0.9 : 0.95;
  const doomBase = poseAt(T, [[0, "stand"], [13.2, { ra: 58, re: 96, ht: 3 }], [15.7, "stand"]]);
  const doom: A = {
    key: "doom", look: DOOM, x: doomX, y: GF, s: S,
    pose: stealK > 0 ? { ...doomBase, ra: 10 + 24 * stealK, re: 4 - 4 * stealK, ht: -5 * stealK } : doomBase,
    handR: T > 13.2 && T < 15.8 ? "thumb" : stealK > 0.5 ? "open" : "relax",
    eyes: T > CUT.s2b && T < CUT.s3 ? "wide" : "normal", lookX: doomLook, walk: walking(1.5, 3.9) * 0.6,
  };

  /* ── the Avengers side ── */
  const sam: A = {
    key: "sam", look: SAM, x: 770, y: GF, s: S, hold: { r: shieldHeld },
    pose: poseAt(T, [[0, "stand"], [5.6, "pointL"], [8.6, "stand"], [28.5, { la: 46, le: 64, lean: -4, ht: -5 }], [31.8, "stand"]]),
    handL: T > 5.6 && T < 8.8 ? "point" : T > 28.5 && T < 32 ? "open" : "relax",
    eyes: T < CUT.s4 ? "squint" : T < 17.6 ? "wide" : T < 27 ? "squint" : T < 28.4 ? "bored" : "squint", brow: T > 27 ? "skeptic" : "auto",
    mouth: T > 27 && T < 28.4 ? "flat" : "frown", talk: talkSam, lookX: T >= 41.2 ? 0 : -0.9,
  };
  const yelena: A = { key: "yelena", look: YELENA, x: 900, y: GF, s: S, pose: "cross", eyes: T > 15.8 && T < 17.6 ? "wide" : "bored", brow: T > 27 ? "skeptic" : "auto", mouth: "flat", lookX: T >= 41.2 ? 0 : -0.9 };
  const walker: A = { key: "walker", look: WALKER, x: 690, y: GB, s: SB, pose: "cross", eyes: "angry", mouth: "frown", lookX: T >= 41.2 ? 0 : -0.9 };
  const bucky: A = { key: "bucky", look: BUCKY, x: 832, y: GB, s: SB, pose: "stand", eyes: T > 27 ? "bored" : "squint", mouth: "flat", lookX: T >= 41.2 ? 0 : -0.9 };
  const rg: A = {
    key: "rg", look: RED_GUARDIAN, x: 962, y: GB, s: SB,
    pose: poseAt(T, [[0, "hips"], [27.3, { la: 12, le: 4, ra: 40, re: -168, ht: 8 }], [31.5, "hips"]]),
    eyes: T > 27.3 && T < 31.5 ? "squint" : "normal", mouth: T > 27.3 && T < 31.5 ? "o" : T < 15 ? "grin" : "flat", lookX: T >= 41.2 ? 0 : -0.9,
  };
  const pat = T > 29.6 && T < CUT.s7 ? Math.sin((T - 29.6) * 16) * 6 : 0;
  const search = T >= CUT.s8;
  const thor: A = {
    key: "thor", look: THOR, x: thorX, y: GF, s: S,
    pose: poseAt(T, [[0, "hips"], [6.2, "stand"], [7.9, { la: 26, le: -104, ra: 26, re: -150, lean: -7, ht: -6 }], [15.8, "cross"], [29.6, { la: 24 + pat, le: -58, ra: 24 - pat, re: -58, ht: 16, lean: 0 }], [40.0, { la: 30, le: 100, ra: 30, re: 100, ht: 0 }], [42.3, { la: 30, le: -110, ra: 96, re: 0, lean: -5, ht: -4 }]]) as PoseLike,
    handR: T > 42.3 ? "point" : T > 29.6 ? "open" : "relax", handL: T > 29.6 && T < 42.3 ? "open" : "relax",
    eyes: T < 6.2 ? "normal" : T < 15.8 ? "squint" : T < 17.6 ? "wide" : T < 29.6 ? "normal" : T < 42.3 ? "wide" : "angry",
    mouth: T < 6.2 ? "smile" : T > 29.6 && T < 42.3 ? "o" : T >= 42.3 ? "teeth" : "flat",
    lookX: T < 29.6 ? -0.9 : search ? (T > 42.3 ? -0.95 : Math.sign(Math.sin((T - 40) * 4.4)) * 0.9) : 0,
    walk: walking(6.2, 7.8) * 1.1,
  };

  /* ── Siya ── */
  const siya: A = {
    key: "siya", look: SIYA, x: siyaX, y: siyaY, s: siyaS,
    pose: poseAt(T, [[0, "stand"], [16.9, "hips"], [18.3, { la: 42, le: -105, ra: 44, re: 86, ht: 4 }], [20.4, "hips"], [21.2, { la: 35, le: 145, ra: 42, re: 76, lean: 2, ht: 3 }], [26.6, "hips"], [32.6, { la: 28, le: 104, ra: 28, re: 104, dy: -2, ht: 6 }], [33.5, { la: 42, le: -105, ra: 24, re: 152, ht: -4 }], [35.9, { la: 30, le: 102, ra: 30, re: 102, ht: 6 }], [39.3, "hips"]]),
    handR: T > 18.3 && T < 20.4 ? "open" : T > 21.2 && T < 26.6 ? "point" : T > 32.6 && T < 33.5 ? "open" : T > 35.9 && T < 39.3 ? "open" : "relax",
    handL: T > 21.2 && T < 26.6 ? "open" : T > 32.6 && T < 33.5 ? "open" : T > 35.9 && T < 39.3 ? "open" : "relax",
    eyes: T > 33.5 && T < 35.8 ? "squint" : T > 39 ? "happy" : "normal", brow: T > 33.5 && T < 35.8 ? "skeptic" : "auto",
    mouth: T > 33.5 && T < 35.8 ? "smirk" : T > 39 ? "grin" : "smile", talk: talkSiya,
    lookX: T < 17 ? 0.8 : T < 21 ? 0.7 : T < CUT.s6 ? 0.8 : T < CUT.s7 ? 0.8 : 0, walk: walking(15.4, 16.9) * 0.95,
  };

  /* ── hammer (a stage prop so it can change owner) ── */
  const hk = smooth(c01((T - 23.7) / 1.2));
  const ham = T < CUT.s8
    ? { x: thorX - 36 + (doomX + 12 - (thorX - 36)) * hk, y: 1098 + 26 * hk, rot: -32 * hk }
    : { x: doomX + 146, y: 1112 + Math.sin(T * 9) * 1.5, rot: 58 + Math.sin(T * 9) * 3 };

  const mouthOf = (a: A) => toScreen(cam, a.x + (a.lookX ?? 0) * 5 * (a.s ?? 1), a.y - 488 * (a.s ?? 1) * (a.look.scale ?? 1));
  const headOf = (a: A) => toScreen(cam, a.x, a.y - 522 * (a.s ?? 1) * (a.look.scale ?? 1));
  const act = (a: A) => { const { key, ...p } = a; return <ToonActor key={key} uid={key} t={T} {...p} />; };
  const bub = (l: [number, number, number], who: A, x: number, bottom: number, w: number, ml: string, en: string) => {
    const [tx, ty] = mouthOf(who);
    return <SpeechBubble t={T} at={l[0]} until={l[1]} say={l[2]} x={x} bottom={bottom} w={w} ml={ml} en={en} tx={tx} ty={ty - 26} />;
  };
  const [dhx, dhy] = headOf(doom);
  const [thx, thy] = headOf(thor);
  const squint = tw(T, [[0, 0], [CUT.s2b, 1, 0.35]], outC) * (T < CUT.s3 ? 1 : 0);
  const noteT = T - 25.4;

  return (
    <AbsoluteFill style={{ background: "#27265E" }}>
      <SusSet cam={cam} t={T} portal={tw(T, [[0, 250], [1.6, 0, 2.2]])} />
      <Layer cam={cam}>
        {[ben, sue, johnny, walker, bucky, rg].map(act)}
        {act(thor)}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Hammer x={ham.x} y={ham.y} rot={ham.rot} s={0.8} />
          {T > 40.5 && T < 42.6 && (
            <g transform={`translate(${doomX + 150} ${1104}) scale(${0.7 + 0.5 * Math.abs(Math.sin((T - 40.5) * 5))}) rotate(${(T - 40.5) * 80})`}>
              <path d="M0,-34 L7,-7 L34,0 L7,7 L0,34 L-7,7 L-34,0 L-7,-7 Z" fill="#FFF3B0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            </g>
          )}
        </svg>
        {[doom, reed, sam, yelena].map(act)}
        {act(siya)}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Doom sweats in the squint insert */}
          {T > 9.4 && T < CUT.s3 && (
            <path transform={`translate(${doomX + 44} ${862 + (T - 9.4) * 26})`} d="M0,-13 Q9,2 0,9 Q-9,2 0,-13 Z" fill="#8FD3F4" stroke={INK} strokeWidth={2.4} />
          )}
          {/* Doom whistles after the theft */}
          {noteT > 0 && noteT < 1.7 && [0, 1, 2].map((i) => {
            const k = noteT - i * 0.35;
            if (k < 0 || k > 1) return null;
            return (
              <g key={i} transform={`translate(${doomX - 60 - k * 46 + Math.sin(k * 9) * 8} ${880 - k * 90}) scale(${0.9 + i * 0.1})`} opacity={1 - k * k}>
                <ellipse cx={0} cy={0} rx={9} ry={7} fill={INK} transform="rotate(-20)" />
                <path d="M8,-2 L8,-32 L22,-26" stroke={INK} strokeWidth={4.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>
      </Layer>

      <SquintBars k={squint} h={500} />
      {/* place tag */}
      {T > 1.0 && T < 4.75 && (
        <div style={{ position: "absolute", left: 540, top: 310, transform: `translate(-50%,-50%) scale(${outC(c01((T - 1.0) / 0.25)) * (1 - outC(c01((T - 4.5) / 0.22)))}) rotate(-4deg)`, background: "#F2C84B", border: `7px solid ${INK}`, borderRadius: 18, padding: "6px 36px 0", fontFamily: "Bebas Neue", fontSize: 96, letterSpacing: 4, color: INK, boxShadow: `9px 9px 0 ${INK}`, whiteSpace: "nowrap", zIndex: 50 }}>EARTH-616</div>
      )}
      {bub(LINES.sam1, sam, 500, 640, 720, "ഇയാളെ കണ്ടിട്ട് എന്തോ ഒരു വശപ്പിശക്...", "This guy looks sus...")}
      {bub(LINES.reed, reed, 480, 640, 620, "ഏയ്, ഡൂം നമ്മുടെ ആളാ!", "No no, Doom is with us!")}
      {bub(LINES.siya1, siya, 520, 640, 760, "അല്ല പയ്യനേ, എന്റെ കൂടെയും ഉണ്ട് ഇതുപോലൊരുത്തൻ.", "No lad, I've got one just like him too.")}
      {bub(LINES.siya2, siya, 500, 630, 740, "കണ്ടാൽ ഒരു കള്ളലക്ഷണം ഉണ്ടെന്നേ ഉള്ളൂ.", "He only LOOKS like a thief.")}
      {bub(LINES.sam2, sam, 590, 650, 560, "അല്ല... താനാരാ?", "Wait... who are YOU?")}
      {bub(LINES.siya3, siya, 520, 640, 700, "ഞാൻ... ‘തെറിക്കുത്’ സിയ എൻട്രി!", "Me? ‘Therikkuthu’... Siya entry!")}
      {bub(LINES.siya4, siya, 520, 640, 760, "മൾട്ടിവേഴ്സ് അല്ലേ... അപ്പൊ ഞാനും ചുമ്മാ വന്നെന്നേ ഉള്ളൂ.", "It's the multiverse, no? So I just dropped in.")}
      <NameCard t={T} at={33.6} until={35.55} y={1290} name="SIYA" sub="THE ELDER ONE" />
      {/* Thor notices the empty belt */}
      {T > 29.9 && T < CUT.s7 && (
        <div style={{ position: "absolute", left: thx - 10, top: thy - 250, transform: `translate(-50%,-50%) scale(${outC(c01((T - 29.9) / 0.2))}) rotate(${-10 + Math.sin(T * 6) * 5}deg)`, fontFamily: "Bebas Neue", fontSize: 150, color: "#F2C84B", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", zIndex: 50 }}>?</div>
      )}
      <Iris k={smooth(c01((T - 42.7) / 0.9))} x={dhx} y={dhy} />
    </AbsoluteFill>
  );
};
