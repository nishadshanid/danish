import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { c01, DoomBg, DoomCap, DoomClock, DoomFrame, DoomLockup, eo, expo, Flash, FlipCounter, io, lerp, seg, Sfx, shake, Shock, SteelTitle, Tag, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB, STEEL_TEXT } from "../../series/doomsday/tokens";
import { WATCHLIST } from "../../series/doomsday/watchlist";
import { Media } from "./ronaldo";
import type { SceneProps } from "./index";

/* DOOMSDAY COUNTDOWN — scenes (theme "doomsday"). No mascot in this series. Built only from the series kit
   (src/series/doomsday). Media lives in public/doomsday/<episode>/; a missing file shows a labelled panel.
   Content axis is x = 500 so text stays clear of the right 160 px; text sits between y 350 and 1440
   (the series chrome owns y 220–330). */

const CX = 500;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);
const I = (k: string) => `doomsday/intro/${k}.jpg`;
const arr = <T,>(v: unknown, d: T[]) => (Array.isArray(v) ? (v as T[]) : d);
const pic = (v: unknown, d: string) => (typeof v === "string" ? (v.includes("/") ? v : I(v)) : I(d));

/** Camera wrapper: shake on a hit + slow push. */
const Cam: React.FC<{ hit?: number; amp?: number; push?: number; children: React.ReactNode }> = ({ hit = -9, amp = 14, push = 0.03, children }) => {
  const t = useT();
  return <AbsoluteFill style={{ transform: `translate(${shake(t, hit, amp)}px, ${shake(t, hit + 0.02, amp * 0.7)}px) scale(${1 + push * Math.min(1, t / 6) + 0.035 * (1 - expo(seg(t, hit, hit + 0.5))) * (t > hit ? 1 : 0)})` }}>{children}</AbsoluteFill>;
};

// ─── 1 · "Only 30 days left" ─────────────────────────────────────────────
const DdCount: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const slam = num(props.slamAt, 1.0);
  const step = 0.3;
  const hit = slam + 0.2;
  const values = [{ at: -1, v: 33 }, { at: slam - 2 * step, v: 32 }, { at: slam - step, v: 31 }, { at: slam, v: 30 }];
  const pre = 0.9 + 0.1 * eo(seg(t, 0, slam));
  return (
    <AbsoluteFill>
      <DoomBg mood="void" seed={3} />
      <Cam hit={hit} amp={20} push={0.02}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${pre})`, transformOrigin: `${CX}px 760px` }}>
          <FlipCounter x={CX} y={760} size={430} values={values} />
        </div>
        <SteelTitle text="DAYS LEFT" x={CX} y={1010} size={150} at={hit} tracking={0.12} />
        <Shock at={hit} x={CX} y={760} />
      </Cam>
      <Flash at={hit} k={0.55} />
      <DoomCap en={str(props.en, "Only 30 days left")} ml={str(props.ml, "ഇനി വെറും 30 ദിവസം!")} hl={["30"]} y={1215} at={hit + 0.25} size={66} />
      <Sfx at={slam - 2 * step} src={DSFX.tickA} vol={0.5} />
      <Sfx at={slam - step} src={DSFX.tickB} vol={0.55} />
      <Sfx at={slam + 0.02} src={DSFX.boom} vol={0.8} />
    </AbsoluteFill>
  );
};

// ─── 3 · "the biggest film since Endgame" ────────────────────────────────
const DdEndgame: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const back = num(props.backAt, dur * 0.45);
  const k = io(seg(t, back, back + 0.75));
  const scan = (t * 0.45) % 1;
  return (
    <AbsoluteFill>
      <DoomBg seed={5} />
      <Cam push={0.03}>
        {/* the bigger, still-empty frame that takes the stage */}
        {t >= back + 0.15 && (
          <Sequence from={0} layout="none">
            <DoomFrame x={CX} y={650} w={900} h={560} at={back + 0.15} empty label="NEXT" sub="18 DEC 2026" float={false}>
              <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 3, background: DD.glow, boxShadow: `0 0 24px ${DD.glow}`, opacity: 0.7 }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.display, fontSize: 380, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: 0.5 + 0.2 * Math.sin(t * 4) }}>?</div>
            </DoomFrame>
          </Sequence>
        )}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${lerp(0, -270, k)}px, ${lerp(0, 352, k)}px) scale(${lerp(1, 0.36, k)})`, transformOrigin: `${CX}px 760px`, zIndex: 4 }}>
          <DoomFrame x={CX} y={760} w={900} h={520} at={0.1} src={pic(props.src, "endgame")} pos={str(props.pos, "50% 30%")} label={k < 0.4 ? "AVENGERS: ENDGAME" : undefined} sub="2019" gray={k * 0.7} kb={1.4} />
        </div>
      </Cam>
      <DoomCap en={str(props.en, "The biggest since Endgame")} hl={["biggest"]} y={1262} at={back + 0.5} size={58} />
      <Sfx at={back - 0.05} src={DSFX.whooshB} vol={0.28} />
      <Sfx at={back + 0.45} src={DSFX.lock} vol={0.35} />
    </AbsoluteFill>
  );
};

// ─── 4 · AVENGERS: DOOMSDAY — 30 days to release ─────────────────────────
const DdTitle: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const slam = num(props.slamAt, 0.55);
  const dateAt = num(props.dateAt, dur * 0.5);
  const pc = eo(seg(t, dateAt + 0.35, dateAt + 0.85));
  return (
    <AbsoluteFill>
      <DoomBg mood="storm" seed={7} />
      <Cam hit={slam + 0.12} amp={22}>
        {/* the "?" frame from the last shot, now poster-shaped … */}
        {t < slam + 0.1 && (
          <DoomFrame x={CX} y={728} w={540} h={810} empty enter="none" float={false}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ddFonts.display, fontSize: 380, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: 0.55 }}>?</div>
          </DoomFrame>
        )}
        {/* … answered by the poster on the slam */}
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${CX}px 728px`, transform: `scale(${1.22 - 0.22 * expo(seg(t, slam, slam + 0.45))})` }}>
          <DoomFrame x={CX} y={728} w={540} h={810} at={slam} src={pic(props.poster, "poster-doomsday")} pos="50% 50%" enter="none" kb={0.5} float={false} raw />
        </div>
        <Tag text={str(props.date, "18 DEC 2026")} x={CX - 170} y={1190} at={dateAt} size={50} />
        <div style={{ position: "absolute", inset: 0, opacity: pc, transform: `translateY(${(1 - pc) * 30}px)` }}>
          <FlipCounter x={CX + 95} y={1190} size={96} values={[{ at: -1, v: 30 }]} />
          <div style={{ position: "absolute", left: CX + 180, top: 1190 - 39, fontFamily: ddFonts.display, fontSize: 78, lineHeight: 1, letterSpacing: "0.06em", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>DAYS</div>
        </div>
        <Shock at={slam + 0.12} x={CX} y={728} r={1100} />
      </Cam>
      <Flash at={slam + 0.1} k={0.6} />
      <DoomCap en={str(props.en, "Only 30 days to release")} hl={["30 days"]} y={1262} at={dateAt + 0.6} size={56} w={860} />
      <Sfx at={Math.max(0, slam - 0.5)} src={DSFX.riserShort} vol={0.45} />
      <Sfx at={slam + 0.05} src={DSFX.braam} vol={0.8} />
      <Sfx at={dateAt} src={DSFX.click} vol={0.45} />
    </AbsoluteFill>
  );
};

// ─── 8 · six-beat montage ────────────────────────────────────────────────
type Beat = { kind: "detail" | "forgotten" | "hero" | "villain" | "turn" | "theory"; ml?: string; en?: string; hl?: string[]; src?: string; src2?: string; srcs?: string[]; pos?: string; pos2?: string; label?: string; sub?: string; label2?: string; fx?: number; fy?: number };

const Lens: React.FC<{ src: string; pos?: string; fx: number; fy: number; x: number; y: number; w: number; h: number }> = ({ src, pos, fx, fy, x, y, w, h }) => {
  const t = useT();
  const k = io(seg(t, 0.2, 0.75));
  const lx = lerp(x - w * 0.36, x - w / 2 + fx * w, k);
  const ly = lerp(y + h * 0.2, y - h / 2 + fy * h, k) + Math.sin(t * 3) * 4 * (1 - k);
  const r = 150;
  const z = 2.3;
  const lock = seg(t, 0.75, 0.95);
  return (
    <div style={{ position: "absolute", left: lx - r, top: ly - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", border: `5px solid ${DD.white}`, boxShadow: `0 0 0 3px ${DD.void}, 0 0 40px rgba(${RGB.glow},${0.4 + 0.5 * lock}), 0 20px 40px rgba(0,0,0,0.7)`, zIndex: 6, opacity: seg(t, 0.12, 0.3) }}>
      <div style={{ position: "absolute", left: -(lx - r - (x - w / 2)), top: -(ly - r - (y - h / 2)), width: w, height: h, transform: `scale(${z})`, transformOrigin: `${lx - (x - w / 2)}px ${ly - (y - h / 2)}px` }}>
        <Media src={src} pos={pos} zoom={1.04} />
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: `inset 0 0 50px rgba(0,0,0,0.55), inset 0 0 0 ${2 + 4 * lock}px rgba(${RGB.glow},${lock})` }} />
    </div>
  );
};

const BeatView: React.FC<{ b: Beat; i: number; n: number }> = ({ b, i, n }) => {
  const t = useT();
  const y = 780;
  const src = b.src ? pic(b.src, "") : undefined;
  const src2 = b.src2 ? pic(b.src2, "") : undefined;
  let body: React.ReactNode = null;
  if (b.kind === "detail") {
    body = (
      <>
        <DoomFrame x={CX} y={y} w={880} h={560} src={src} pos={b.pos} label={b.label} sub={b.sub} enter="right" kb={0.6} float={false} dim={0.25 * seg(t, 0.3, 0.8)} />
        {src && <Lens src={src} pos={b.pos} fx={b.fx ?? 0.6} fy={b.fy ?? 0.4} x={CX} y={y} w={880} h={560} />}
        <Sfx at={0.75} src={DSFX.lock} vol={0.45} />
      </>
    );
  } else if (b.kind === "forgotten") {
    const k = io(seg(t, 0.3, 0.95));
    body = (
      <>
        <DoomFrame x={CX} y={y} w={880} h={560} src={src} pos={b.pos} label={b.label} sub={b.sub} enter="up" gray={1 - k} kb={1.2} float={false}>
          {k > 0 && k < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${k * 100}%`, width: 4, background: DD.glow, boxShadow: `0 0 30px 6px rgba(${RGB.glow},0.7)` }} />}
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 5px)", opacity: 1 - k }} />
        </DoomFrame>
        <Sfx at={0.28} src={DSFX.swell} vol={0.4} />
      </>
    );
  } else if (b.kind === "hero" || b.kind === "villain") {
    const bad = b.kind === "villain";
    body = (
      <>
        {bad && <AbsoluteFill style={{ background: `radial-gradient(70% 50% at 50% 42%, rgba(${RGB.alert},${0.22 * seg(t, 0, 0.4)}), transparent)` }} />}
        <DoomFrame x={CX + 20} y={y - 10} w={600} h={780} src={src} pos={b.pos} label={b.label} sub={b.sub} tone={bad ? "alert" : "green"} enter={bad ? "left" : "right"} kb={1.4} float={false} />
        <Tag text={bad ? "VILLAIN" : "HERO"} x={CX + 20 - 300 + 96} y={y - 10 - 390 + 50} at={0.3} tone={bad ? "alert" : "green"} fill size={38} />
        <Sfx at={0.02} src={bad ? DSFX.slam : DSFX.whooshC} vol={bad ? 0.5 : 0.4} />
      </>
    );
  } else if (b.kind === "turn") {
    const k = io(seg(t, 0.4, 0.95));
    const ang = k * 180;
    const front = ang < 90;
    body = (
      <>
        <AbsoluteFill style={{ background: `radial-gradient(70% 50% at 50% 42%, rgba(${RGB.alert},${0.22 * seg(t, 0.65, 1)}), transparent)` }} />
        <div style={{ position: "absolute", inset: 0, perspective: 1800, perspectiveOrigin: `${CX}px ${y}px` }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${CX + 20}px ${y}px`, transform: `rotateY(${front ? ang : ang - 180}deg)` }}>
            {front ? <DoomFrame x={CX + 20} y={y - 10} w={600} h={780} src={src} pos={b.pos} label={b.label} tone="green" enter="up" kb={0.8} float={false} /> : <DoomFrame x={CX + 20} y={y - 10} w={600} h={780} src={src2} pos={b.pos2} label={b.label2 ?? b.label} tone="alert" enter="none" kb={0.8} float={false} />}
          </div>
        </div>
        <Tag text={front ? "HERO" : "VILLAIN"} x={CX + 20} y={y - 10 - 390 - 46} at={0.2} tone={front ? "green" : "alert"} fill size={40} />
        <Sfx at={0.4} src={DSFX.whooshA} vol={0.4} />
        <Sfx at={0.68} src={DSFX.glitch} vol={0.4} />
      </>
    );
  } else {
    const tiles = (b.srcs ?? []).slice(0, 3);
    const P3 = [
      { x: CX - 230, y: y - 210, r: -5 },
      { x: CX + 220, y: y - 120, r: 4 },
      { x: CX - 130, y: y + 190, r: 3 },
    ];
    const q = { x: CX + 230, y: y + 220 };
    body = (
      <>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 3 }}>
          {P3.map((a, j) => {
            const k = eo(seg(t, 0.35 + j * 0.12, 0.75 + j * 0.12));
            return <line key={j} x1={a.x} y1={a.y} x2={lerp(a.x, q.x, k)} y2={lerp(a.y, q.y, k)} stroke={DD.glow} strokeWidth={3} strokeDasharray="14 10" opacity={0.85} />;
          })}
        </svg>
        {P3.map((a, j) => (
          <DoomFrame key={j} x={a.x} y={a.y} w={380} h={290} rot={a.r} at={0.04 + j * 0.1} src={tiles[j] ? pic(tiles[j], "") : undefined} enter="up" kb={0.6} float={false} brackets={false} />
        ))}
        <div style={{ position: "absolute", left: q.x - 110, top: q.y - 110, width: 220, height: 220, borderRadius: "50%", border: `4px solid ${DD.glow}`, background: "rgba(4,6,5,0.9)", boxShadow: `0 0 50px rgba(${RGB.glow},0.5)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${expo(seg(t, 0.55, 0.95))})`, zIndex: 5 }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 190, lineHeight: 1, paddingTop: 14, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>?</div>
        </div>
        <Sfx at={0.55} src={DSFX.riserShort} vol={0.35} />
      </>
    );
  }
  return (
    <AbsoluteFill>
      {body}
      <div style={{ position: "absolute", left: 60, top: 352, display: "flex", alignItems: "baseline", gap: 10, fontFamily: ddFonts.display, lineHeight: 1, opacity: seg(t, 0, 0.2) }}>
        <span style={{ fontSize: 76, color: DD.glow }}>{String(i + 1).padStart(2, "0")}</span>
        <span style={{ fontSize: 40, color: DD.steel, opacity: 0.7 }}>/ {String(n).padStart(2, "0")}</span>
      </div>
      <DoomCap en={b.en ?? b.ml ?? ""} hl={b.hl} y={1240} at={0.06} size={62} tone={b.kind === "villain" ? "alert" : "green"} />
      <div style={{ position: "absolute", left: CX - (n * 62 - 12) / 2, top: 1424, display: "flex", gap: 12 }}>
        {new Array(n).fill(0).map((_, j) => (
          <div key={j} style={{ width: 50, height: 6, background: j === i ? DD.glow : j < i ? `rgba(${RGB.steel},0.6)` : `rgba(${RGB.steel},0.18)`, boxShadow: j === i ? `0 0 12px ${DD.glow}` : undefined }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const DdBeats: React.FC<SceneProps> = ({ dur, props }) => {
  const { fps } = useVideoConfig();
  const beats = (Array.isArray(props.beats) ? props.beats : []) as Beat[];
  const bt = Array.isArray(props.beatTimes) && (props.beatTimes as number[]).length === beats.length ? (props.beatTimes as number[]) : beats.map((_, i) => (i * dur) / Math.max(1, beats.length));
  return (
    <AbsoluteFill>
      <DoomBg seed={11} />
      {beats.map((b, i) => {
        const from = Math.round(bt[i] * fps);
        const to = i < beats.length - 1 ? Math.round(bt[i + 1] * fps) : Math.round(dur * fps) + 30;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            <BeatView b={b} i={i} n={beats.length} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── 12 · "Welcome to the DOOMSDAY COUNTDOWN" ────────────────────────────
const DdLockup: React.FC<SceneProps> = ({ props }) => {
  const slam = num(props.slamAt, 0.5);
  return (
    <AbsoluteFill>
      <DoomBg mood="storm" seed={13} />
      <Cam hit={slam + 0.12} amp={24}>
        <DoomLockup x={CX} y={590} size={215} at={slam - 0.3} />
        <Tag text={str(props.tag, "30 DAYS · 30 EPISODES")} x={CX} y={1030} at={slam + 0.75} size={44} />
        <Shock at={slam + 0.12} x={CX} y={720} r={1100} />
      </Cam>
      <Flash at={slam + 0.1} k={0.65} />
      <DoomCap en={str(props.en, "Welcome")} ml={str(props.ml, "സ്വാഗതം!")} y={1150} at={slam + 0.9} size={60} />
      <Sfx at={slam + 0.04} src={DSFX.slam} vol={0.8} />
    </AbsoluteFill>
  );
};

// ─── 2 · "the one we are all waiting for" ────────────────────────────────
const DdWaiting: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const tiles = arr<string>(props.tiles, ["wall-1", "wall-2", "wall-3", "wall-4", "wall-5", "wall-6", "wall-7", "wall-8"]);
  const order = [0, 3, 4, 1, 6, 2, 7, 5];
  const span = Math.max(1.2, dur - 1.6);
  return (
    <AbsoluteFill>
      <DoomBg seed={4} />
      {tiles.slice(0, 8).map((k, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const lit = seg(t, 0.35 + (order.indexOf(i) * span) / 8, 0.75 + (order.indexOf(i) * span) / 8);
        const drift = (col ? 1 : -1) * (t - dur / 2) * 9;
        return <DoomFrame key={i} x={col ? 735 : 275} y={455 + row * 212 + drift} w={430} h={196} at={0.04 + i * 0.05} src={pic(k, "")} enter={col ? "right" : "left"} gray={1 - lit} dim={0.5 * (1 - lit)} kb={0.8} float={false} brackets={lit > 0.5} pos="50% 25%" />;
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 56%, rgba(2,4,3,0.92) 66%, rgba(2,4,3,0.96) 100%)" }} />
      <DoomCap en={str(props.en, "The one we're all waiting for")} hl={["waiting"]} y={1240} at={0.5} size={58} />
      <Sfx at={0.3} src={DSFX.swell} vol={0.3} />
    </AbsoluteFill>
  );
};

// ─── 5 · "more than a multiverse film: it connects everything" ───────────
const DdConnect: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const linkAt = num(props.linkAt, dur * 0.34);
  const cards = arr<{ src: string; label: string; pos?: string }>(props.cards, [
    { src: "team-avengers", label: "AVENGERS" },
    { src: "team-xmen", label: "X-MEN" },
    { src: "team-f4", label: "FANTASTIC FOUR" },
    { src: "team-thunderbolts", label: "THUNDERBOLTS" },
  ]);
  const P4 = [
    { x: 268, y: 652 },
    { x: 732, y: 652 },
    { x: 268, y: 1012 },
    { x: 732, y: 1012 },
  ];
  const node = { x: CX, y: 832 };
  const done = linkAt + 0.5 + 4 * 0.28;
  const pulse = t > done ? 1 + 0.05 * Math.sin((t - done) * 6) : 1;
  return (
    <AbsoluteFill>
      <DoomBg seed={6} />
      <Cam hit={done} amp={8}>
        <Tag text="MORE THAN A" x={CX} y={368} at={0.5} size={32} />
        <SteelTitle text="MULTIVERSE MOVIE" x={CX} y={392} size={92} at={0.12} slam={false} tracking={0.05} />
        {cards.slice(0, 4).map((c, i) => (
          <DoomFrame key={i} x={P4[i].x} y={P4[i].y} w={420} h={300} at={linkAt + i * 0.14} src={pic(c.src, "")} pos={c.pos ?? "50% 25%"} enter={i % 2 ? "right" : "left"} kb={0.8} float={false}>
            <div style={{ position: "absolute", left: i % 2 ? undefined : 10, right: i % 2 ? 10 : undefined, bottom: 8, fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.12em", color: DD.white, textShadow: "0 2px 10px #000" }}>{c.label}</div>
          </DoomFrame>
        ))}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 3 }}>
          {P4.map((a, i) => {
            const k = eo(seg(t, linkAt + 0.5 + i * 0.28, linkAt + 0.9 + i * 0.28));
            const sx = a.x + (a.x < CX ? 120 : -120);
            const sy = a.y + (a.y < node.y ? 120 : -120);
            return k > 0 ? <line key={i} x1={sx} y1={sy} x2={lerp(sx, node.x, k)} y2={lerp(sy, node.y, k)} stroke={DD.glow} strokeWidth={4} opacity={0.9} style={{ filter: `drop-shadow(0 0 8px ${DD.glow})` }} /> : null;
          })}
        </svg>
        <div style={{ position: "absolute", left: node.x - 118, top: node.y - 118, width: 236, height: 236, borderRadius: "50%", background: "radial-gradient(circle, #0E1B14, #030504)", border: `4px solid ${DD.glow}`, boxShadow: `0 0 ${40 + 50 * seg(t, done, done + 0.3)}px rgba(${RGB.glow},0.6), 0 20px 40px rgba(0,0,0,0.8)`, transform: `scale(${expo(seg(t, linkAt + 0.3, linkAt + 0.8)) * pulse})`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 5 }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.06em", lineHeight: 0.95, textAlign: "center", backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingTop: 6 }}>
            DOOMS
            <br />
            DAY
          </div>
        </div>
        <Shock at={done} x={node.x} y={node.y} r={700} />
      </Cam>
      <DoomCap en={str(props.en, "Many stories. One film.")} hl={["One film."]} y={1240} at={linkAt + 0.4} size={60} />
      <Sfx at={linkAt} src={DSFX.whooshC} vol={0.35} />
      <Sfx at={done - 0.1} src={DSFX.lock} vol={0.5} />
    </AbsoluteFill>
  );
};

// ─── 6 · "there is a lot to remember first" (rewind) ─────────────────────
const DdRewind: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const films = arr<{ src: string; year: number }>(props.films, [
    { src: "poster-f4", year: 2025 },
    { src: "poster-dpw", year: 2024 },
    { src: "poster-nwh", year: 2021 },
    { src: "poster-endgame", year: 2019 },
    { src: "poster-infinitywar", year: 2018 },
    { src: "poster-civilwar", year: 2016 },
    { src: "poster-avengers", year: 2012 },
    { src: "poster-ironman", year: 2008 },
  ]);
  const a = 0.25;
  const b = Math.max(1.6, dur - 1.2);
  const step = 350;
  const scrollAt = (tt: number) => io(seg(tt, a, b)) * (films.length - 1) * step;
  const s = scrollAt(t);
  const vel = Math.abs(scrollAt(t + 0.02) - scrollAt(t - 0.02)) / 0.04;
  // when each poster crosses the centre → the year flips
  const values = films.map((f, i) => {
    if (i === 0) return { at: -1, v: f.year };
    let lo = a, hi = b;
    for (let k = 0; k < 18; k++) {
      const m = (lo + hi) / 2;
      if (scrollAt(m) < (i - 0.5) * step) lo = m;
      else hi = m;
    }
    return { at: lo, v: f.year };
  });
  const holes = new Array(16).fill(0);
  const y = 800;
  return (
    <AbsoluteFill>
      <DoomBg seed={8} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 300, height: 600, background: "#030504", borderTop: `2px solid rgba(${RGB.steel},0.5)`, borderBottom: `2px solid rgba(${RGB.steel},0.5)`, overflow: "hidden" }}>
        {[14, 558].map((hy) => (
          <div key={hy} style={{ position: "absolute", left: -(s % 80) - 80, top: hy, display: "flex", gap: 44 }}>
            {holes.concat(holes).map((_, i) => (
              <div key={i} style={{ width: 36, height: 26, borderRadius: 5, background: `rgba(${RGB.steel},0.22)` }} />
            ))}
          </div>
        ))}
        <div style={{ position: "absolute", inset: 0, filter: vel > 200 ? `blur(${Math.min(9, vel / 260).toFixed(1)}px)` : undefined }}>
          {films.map((f, i) => {
            const x = CX + s - i * step;
            if (x < -220 || x > 1300) return null;
            const near = 1 - c01(Math.abs(x - CX) / step);
            return (
              <div key={i} style={{ position: "absolute", left: x - 155, top: 300 - 232, width: 310, height: 464, border: `2px solid rgba(${RGB.steel},${0.4 + 0.5 * near})`, background: DD.panel, overflow: "hidden", transform: `scale(${0.9 + 0.1 * near})`, filter: `brightness(${0.55 + 0.45 * near})` }}>
                <Media src={pic(f.src, "")} pos="50% 20%" />
              </div>
            );
          })}
        </div>
      </div>
      <FlipCounter x={CX} y={400} size={120} digits={4} values={values} flip={0.14} />
      <div style={{ position: "absolute", left: 60, top: 1122, fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.16em", color: DD.glow, opacity: t < b ? 0.55 + 0.45 * Math.sin(t * 14) : 0.9 }}>◀◀ REWIND</div>
      <DoomCap en={str(props.en, "A lot to remember")} hl={["remember"]} y={1238} at={0.45} size={60} />
      <Sfx at={a - 0.05} src={DSFX.riser} vol={0.3} />
      <Sfx at={b - 0.05} src={DSFX.lock} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── 7 · "from Marvel's recaps to the characters' journeys" ──────────────
const DdRecap: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const sw = num(props.switchAt, dur * 0.5);
  const out = io(seg(t, sw - 0.1, sw + 0.45));
  // watch-list wall: 5 x 3 posters
  const TW = 160, TH = 240, TG = 14;
  const GX = CX - (5 * TW + 4 * TG) / 2, GY = 400;
  const tileAt = (i: number) => 0.25 + i * 0.125;
  const allIn = tileAt(14) + 0.3;
  const landedN = Math.max(0, Math.min(15, Math.floor((t - 0.25) / 0.125) + 1));
  const steps = arr<{ src: string; year: string; pos?: string }>(props.journey, [
    { src: "journey-1", year: "2011", pos: "42% 30%" },
    { src: "journey-2", year: "2017", pos: "45% 20%" },
    { src: "journey-3", year: "2026", pos: "80% 30%" },
  ]);
  const X3 = [205, 500, 795];
  return (
    <AbsoluteFill>
      <DoomBg seed={9} />
      {out < 1 && (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-out * 1100}px)`, opacity: 1 - out }}>
          {/* Marvel's official 15-title watch list, landing in list order */}
          <Tag text="MARVEL'S OFFICIAL WATCHLIST" x={GX} y={366} at={0.12} size={34} anchor="left" />
          <div style={{ position: "absolute", left: GX + 5 * TW + 4 * TG - 150, width: 150, top: 344, textAlign: "right", fontFamily: ddFonts.display, fontSize: 46, lineHeight: 1, letterSpacing: "0.06em", color: DD.steel, opacity: seg(t, 0.2, 0.4) }}>
            <span style={{ color: DD.glow }}>{String(landedN).padStart(2, "0")}</span> / 15
          </div>
          {WATCHLIST.map((w, i) => {
            const at = tileAt(i);
            const p = expo(seg(t, at, at + 0.32));
            if (p <= 0) return null;
            const glow = 1 - seg(t, at, at + 0.5);
            return (
              <div key={i} style={{ position: "absolute", left: GX + (i % 5) * (TW + TG), top: GY + Math.floor(i / 5) * (TH + TG), width: TW, height: TH, transform: `scale(${1.3 - 0.3 * p})`, opacity: Math.min(1, p * 2.2), border: `2px solid ${glow > 0.05 ? DD.glow : `rgba(${RGB.steel},0.7)`}`, boxShadow: `0 14px 28px rgba(0,0,0,0.7), 0 0 ${34 * glow}px rgba(${RGB.glow},${0.9 * glow})`, background: DD.panel, overflow: "hidden", boxSizing: "border-box" }}>
                <Media src={w.poster} pos="50% 30%" />
                <div style={{ position: "absolute", left: 0, top: 0, padding: "5px 9px 1px", background: "rgba(4,6,5,0.88)", borderRight: `2px solid ${DD.glow}`, borderBottom: `2px solid ${DD.glow}`, fontFamily: ddFonts.display, fontSize: 30, lineHeight: 1, letterSpacing: "0.06em", color: DD.white }}>{String(w.n).padStart(2, "0")}</div>
                {glow > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(${RGB.glow},${0.45 * glow})`, mixBlendMode: "screen" }} />}
              </div>
            );
          })}
          <Tag text="15 TITLES · ALL RECAPPED HERE" x={CX} y={GY + 3 * TH + 2 * TG + 44} at={allIn + 0.1} size={34} fill />
        </div>
      )}
      {t >= sw && (
        <Sequence from={0} layout="none">
          <div style={{ position: "absolute", left: X3[0], top: 1002, width: (X3[2] - X3[0]) * eo(seg(t, sw + 0.3, sw + 1.5)), height: 4, background: DD.glow, boxShadow: `0 0 12px ${DD.glow}`, zIndex: 3 }} />
          {steps.slice(0, 3).map((st, i) => {
            const at = sw + 0.15 + i * 0.5;
            const pn = expo(seg(t, at + 0.15, at + 0.5));
            return (
              <React.Fragment key={i}>
                <DoomFrame x={X3[i]} y={730} w={272} h={400} at={at} src={pic(st.src, "")} pos={st.pos ?? "50% 20%"} enter="up" kb={1} float={false} />
                <div style={{ position: "absolute", left: X3[i] - 13, top: 1004 - 13, width: 26, height: 26, borderRadius: "50%", background: DD.void, border: `4px solid ${DD.glow}`, transform: `scale(${pn})`, zIndex: 4 }} />
                <div style={{ position: "absolute", left: X3[i] - 100, width: 200, top: 1030, textAlign: "center", fontFamily: ddFonts.display, fontSize: 56, letterSpacing: "0.1em", color: i === 2 ? DD.glow : DD.white, opacity: pn, zIndex: 4 }}>{st.year}</div>
              </React.Fragment>
            );
          })}
          <Tag text={str(props.who, "THOR · THE JOURNEY")} x={CX} y={470} at={sw + 0.2} size={40} />
        </Sequence>
      )}
      <DoomCap en={str(props.en, "From the official watchlist")} hl={["official watchlist"]} y={1262} at={0.5} size={56} until={sw - 0.1} />
      <DoomCap en={str(props.en2, "To every character's journey")} hl={["journey"]} y={1238} at={sw + 0.3} size={56} />
      {[0, 2, 4, 6, 8, 10, 12].map((i, k) => (
        <Sfx key={i} at={tileAt(i)} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][k % 3]} vol={0.2} />
      ))}
      <Sfx at={tileAt(14)} src={DSFX.lock} vol={0.4} />
      <Sfx at={sw - 0.1} src={DSFX.whooshD} vol={0.5} />
    </AbsoluteFill>
  );
};

// ─── 9 · "all of it, in detail, over the next 30 days" ───────────────────
const DdCalendar: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const cols = 6, size = 124, gap = 16;
  const x0 = CX - (cols * size + (cols - 1) * gap) / 2;
  const y0 = 410;
  const wave = Math.max(1, dur - 2.2);
  const todayAt = 0.5 + wave + 0.15;
  return (
    <AbsoluteFill>
      <DoomBg seed={10} />
      <Cam hit={todayAt} amp={8}>
        {new Array(30).fill(0).map((_, i) => {
          const at = 0.3 + (i / 29) * wave;
          const p = expo(seg(t, at, at + 0.35));
          const today = i === 0 && t >= todayAt;
          const n = 30 - i;
          return (
            <div key={i} style={{ position: "absolute", left: x0 + (i % cols) * (size + gap), top: y0 + Math.floor(i / cols) * (size + gap), width: size, height: size, background: today ? DD.glow : `rgba(${RGB.moss},${0.25 + 0.5 * p})`, border: `2px solid ${p > 0.5 ? (today ? DD.white : DD.green) : `rgba(${RGB.steel},0.25)`}`, boxShadow: today ? `0 0 40px ${DD.glow}` : p > 0 && p < 1 ? `0 0 26px rgba(${RGB.glow},${0.8 * (1 - p)})` : undefined, transform: `scale(${today ? 1.08 : 0.9 + 0.1 * p})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: ddFonts.display, fontSize: 68, lineHeight: 1, paddingTop: 6, color: today ? DD.void : p > 0.5 ? DD.white : `rgba(${RGB.steel},0.35)` }}>{String(n).padStart(2, "0")}</div>
              {today && <div style={{ fontFamily: ddFonts.display, fontSize: 22, letterSpacing: "0.14em", color: DD.void, lineHeight: 1 }}>TODAY</div>}
            </div>
          );
        })}
        <Tag text="DAYS TO DOOMSDAY" x={x0} y={366} at={0.15} size={34} anchor="left" />
      </Cam>
      <DoomCap en={str(props.en, "The next 30 days, in detail")} ml={str(props.ml, "അടുത്ത 30 ദിവസം")} hl={["30 days", "30"]} y={1205} at={0.5} size={58} />
      <Sfx at={0.3} src={DSFX.riserShort} vol={0.3} />
      <Sfx at={todayAt} src={DSFX.click} vol={0.55} />
    </AbsoluteFill>
  );
};

// ─── 10 · "a new episode every day; quizzes, games, surprises" ───────────
const Icon: React.FC<{ kind: "quiz" | "games" | "surprise"; t: number }> = ({ kind, t }) => {
  const st = { stroke: DD.white, strokeWidth: 6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "quiz")
    return (
      <svg width={150} height={150} viewBox="0 0 150 150">
        <polygon points="75,8 133,41 133,109 75,142 17,109 17,41" {...st} stroke={DD.glow} />
        <text x={75} y={106} textAnchor="middle" fontFamily="Bebas Neue" fontSize={96} fill={DD.white}>?</text>
      </svg>
    );
  if (kind === "games")
    return (
      <svg width={170} height={150} viewBox="0 0 170 150">
        <path d="M45,40 h80 a36,36 0 0 1 36,36 v8 a26,26 0 0 1 -48,14 l-8,-12 h-40 l-8,12 a26,26 0 0 1 -48,-14 v-8 a36,36 0 0 1 36,-36 z" {...st} stroke={DD.glow} />
        <path d="M50,62 v28 M36,76 h28" {...st} />
        <circle cx={112} cy={68} r={7} fill={DD.white} />
        <circle cx={130} cy={86} r={7} fill={DD.white} />
      </svg>
    );
  const sh = Math.sin(t * 22) * 4 * (0.5 + 0.5 * Math.sin(t * 3));
  return (
    <svg width={150} height={150} viewBox="0 0 150 150" style={{ transform: `rotate(${sh}deg)` }}>
      <rect x={22} y={58} width={106} height={78} {...st} stroke={DD.glow} />
      <rect x={14} y={38} width={122} height={24} {...st} stroke={DD.glow} />
      <path d="M75,38 v98 M75,38 c-30,-34 -52,-6 0,0 c30,-34 52,-6 0,0" {...st} />
      <text x={75} y={122} textAnchor="middle" fontFamily="Bebas Neue" fontSize={54} fill={DD.white} opacity={0}>?</text>
    </svg>
  );
};

const DdDaily: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const quizAt = num(props.quizAt, dur * 0.36);
  const gamesAt = num(props.gamesAt, dur * 0.52);
  const surpriseAt = num(props.surpriseAt, dur * 0.72);
  const flips = [0.55, 1.0, 1.45].filter((f) => f < quizAt - 0.2);
  let n = 0;
  flips.forEach((f) => {
    if (t >= f) n++;
  });
  const Card: React.FC<{ k: number; style?: React.CSSProperties }> = ({ k, style }) => (
    <div style={{ position: "absolute", left: CX - 280, top: 420, width: 560, height: 300, background: `linear-gradient(160deg, #13201A, ${DD.panel})`, border: `2px solid rgba(${RGB.steel},0.6)`, boxShadow: "0 24px 50px rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", boxSizing: "border-box", ...style }}>
      <div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.2em", color: DD.glow, lineHeight: 1 }}>EPISODE</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 34, letterSpacing: "0.16em", color: DD.steel, lineHeight: 1.3 }}>DAY {31 - k}</div>
      </div>
      <div style={{ fontFamily: ddFonts.display, fontSize: 230, lineHeight: 1, paddingTop: 18, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{String(k).padStart(2, "0")}</div>
    </div>
  );
  const fp = n > 0 ? seg(t, flips[n - 1], flips[n - 1] + 0.32) : 1;
  const enter = expo(seg(t, 0.08, 0.6));
  const tiles: { kind: "quiz" | "games" | "surprise"; at: number; label: string }[] = [
    { kind: "quiz", at: quizAt, label: "QUIZ" },
    { kind: "games", at: gamesAt, label: "GAMES" },
    { kind: "surprise", at: surpriseAt, label: "SURPRISE" },
  ];
  return (
    <AbsoluteFill>
      <DoomBg seed={12} />
      <div style={{ position: "absolute", inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 80}px)` }}>
        {[2, 1].map((d) => (
          <div key={d} style={{ position: "absolute", left: CX - 280 + d * 14, top: 420 + d * 14, width: 560, height: 300, background: DD.panel, border: `2px solid rgba(${RGB.steel},${0.3 - d * 0.08})` }} />
        ))}
        <Card k={n + 1} />
        {fp < 1 && <Card k={n} style={{ transform: `translate(${-fp * 90}px, ${-eo(fp) * 330}px) rotate(${-fp * 9}deg)`, opacity: 1 - fp ** 2 }} />}
        <Tag text="EVERY DAY · NEW EPISODE" x={CX - 280} y={378} at={0.3} size={34} anchor="left" />
      </div>
      {tiles.map((c, i) => {
        const p = expo(seg(t, c.at, c.at + 0.45));
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 205 + i * 295 - 135, top: 800, width: 270, height: 300, background: "rgba(7,11,9,0.92)", border: `2px solid ${DD.green}`, boxShadow: `0 0 ${30 * (1 - seg(t, c.at, c.at + 0.8)) + 12}px rgba(${RGB.glow},0.45), 0 18px 36px rgba(0,0,0,0.7)`, transform: `translateY(${(1 - p) * 90}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 2), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <Icon kind={c.kind} t={t} />
            <div style={{ fontFamily: ddFonts.display, fontSize: 50, letterSpacing: "0.14em", color: DD.white, lineHeight: 1 }}>{c.label}</div>
          </div>
        );
      })}
      <DoomCap en={str(props.en, "New episode every day")} hl={["every day"]} y={1205} at={0.5} size={60} until={quizAt - 0.15} />
      <DoomCap en={str(props.en2, "Quizzes · Games · Surprises")} hl={["Surprises"]} y={1205} at={quizAt + 0.15} size={58} />
      {flips.map((f, i) => (
        <Sfx key={i} at={f} src={[DSFX.tickC, DSFX.tickA, DSFX.tickB][i % 3]} vol={0.5} />
      ))}
      <Sfx at={quizAt} src={DSFX.click} vol={0.45} />
      <Sfx at={gamesAt} src={DSFX.tickB} vol={0.5} />
      <Sfx at={surpriseAt} src={DSFX.swell} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── 11 · "let's get ready together" ─────────────────────────────────────
const DdReady: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const full = num(props.fullAt, Math.max(1.4, dur - 1.3));
  const k = io(seg(t, 0.3, full));
  const y = 780, R = 290, N = 30;
  const done = t >= full;
  return (
    <AbsoluteFill>
      <DoomBg seed={14} mood={done ? "storm" : "calm"} />
      <Cam hit={full} amp={12}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {new Array(N).fill(0).map((_, i) => {
            const a = ((i / N) * 360 - 90) * (Math.PI / 180);
            const on = i / N < k;
            return <line key={i} x1={CX + Math.cos(a) * (R - 34)} y1={y + Math.sin(a) * (R - 34)} x2={CX + Math.cos(a) * R} y2={y + Math.sin(a) * R} stroke={on ? DD.glow : `rgba(${RGB.steel},0.25)`} strokeWidth={12} style={on ? { filter: `drop-shadow(0 0 8px ${DD.glow})` } : undefined} />;
          })}
          <circle cx={CX} cy={y} r={R - 62} fill="rgba(4,6,5,0.75)" stroke={`rgba(${RGB.steel},0.45)`} strokeWidth={2} />
        </svg>
        <div style={{ position: "absolute", left: CX - 300, width: 600, top: y - 120, textAlign: "center", fontFamily: ddFonts.display, fontSize: 210, lineHeight: 1, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          {Math.round(k * 100)}
          <span style={{ fontSize: 100 }}>%</span>
        </div>
        <div style={{ position: "absolute", left: CX - 300, width: 600, top: y + 70, textAlign: "center", fontFamily: ddFonts.display, fontSize: done ? 60 : 44, letterSpacing: done ? "0.3em" : "0.16em", color: done ? DD.glow : DD.steel }}>{done ? "READY" : "GETTING READY"}</div>
        <Shock at={full} x={CX} y={y} r={900} />
      </Cam>
      <Flash at={full} k={0.4} />
      <DoomCap en={str(props.en, "Let's get ready together")} ml={str(props.ml, "നമുക്കൊരുമിച്ച് Ready ആവാം")} hl={["ready"]} y={1205} at={0.5} size={60} />
      <Sfx at={Math.max(0, full - 0.95)} src={DSFX.riserShort} vol={0.4} />
      <Sfx at={full} src={DSFX.drop} vol={0.28} />
    </AbsoluteFill>
  );
};

// ─── 12 · follow / subscribe (the button is the story's `cta` overlay) ───
const DdJoin: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const y = 640, R = 200;
  const p = expo(seg(t, 0.1, 0.7));
  const askAt = num(props.askAt, dur * 0.55);
  const pa = expo(seg(t, askAt, askAt + 0.5));
  return (
    <AbsoluteFill>
      <DoomBg seed={15} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: p }}>
        <circle cx={CX} cy={y} r={R + 34} fill="none" stroke={DD.glow} strokeWidth={3} strokeDasharray="4 18" transform={`rotate(${t * 14} ${CX} ${y})`} />
        <circle cx={CX} cy={y} r={R + 14} fill="none" stroke={`rgba(${RGB.steel},0.8)`} strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: CX - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: "50%", overflow: "hidden", transform: `scale(${p})`, boxShadow: `0 0 70px rgba(${RGB.glow},0.45), 0 24px 50px rgba(0,0,0,0.8)`, background: "#000" }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <DoomCap en={str(props.en, "Don't miss a day")} hl={["miss"]} y={1130} at={0.45} size={62} />
      <div style={{ position: "absolute", left: CX - 400, width: 800, top: 1340, display: "flex", justifyContent: "center", opacity: pa, transform: `translateY(${(1 - pa) * 30}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px 10px", background: "rgba(7,11,9,0.92)", border: `2px solid ${DD.green}`, borderRadius: 40 }}>
          <svg width={44} height={40} viewBox="0 0 44 40">
            <path d="M4,4 h36 v24 h-20 l-10,9 v-9 h-6 z" fill="none" stroke={DD.glow} strokeWidth={4} strokeLinejoin="round" />
          </svg>
          <div style={{ fontFamily: ddFonts.display, fontSize: 38, letterSpacing: "0.1em", color: DD.white, lineHeight: 1 }}>{str(props.ask, "COMMENT · YOUR FAVOURITE AVENGER?")}</div>
        </div>
      </div>
      <Sfx at={0.1} src={DSFX.whooshA} vol={0.35} />
      <Sfx at={askAt} src={DSFX.click} vol={0.4} />
    </AbsoluteFill>
  );
};

// ─── 14 · "The countdown starts NOW" ─────────────────────────────────────
const DdStart: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const now = num(props.nowAt, 1.5);
  const hit = now + 0.1;
  const N = 5; // ticks after NOW: the hand reaches twelve on the last one
  const ticks = Math.max(0, Math.min(N, Math.floor(t - hit)));
  const last = hit + N;
  const run = t >= hit;
  const v = (a: string, b: string, list: number[]) => [{ at: -1, v: a }, { at: hit, v: b }, ...list.map((s, i) => ({ at: hit + 1 + i, v: String(s) }))];
  const cols = [
    { label: "DAYS", values: v("30", "29", []) },
    { label: "HRS", values: v("00", "23", []) },
    { label: "MIN", values: v("00", "59", []) },
    { label: "SEC", values: v("00", "59", [58, 57, 56, 55, 54].slice(0, N)) },
  ];
  const size = 132, pair = size * 0.7 * 2 + size * 0.07, gap = 42;
  const x0 = CX - (4 * pair + 3 * gap) / 2 + pair / 2;
  const fade = seg(t, last + 0.55, last + 0.95);
  void dur;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 1 - fade }}>
        <DoomBg mood={run ? "storm" : "void"} seed={16} />
        <Cam hit={hit} amp={26}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${CX}px 345px`, transform: `scale(${expo(seg(t, 0.15, 0.7)) * (1 + 0.06 * (1 - seg(t, hit + ticks, hit + ticks + 0.25)) * (ticks > 0 ? 1 : 0))})` }}>
            <DoomClock x={CX} y={345} r={104} ticks={ticks} tickAt={hit + ticks} tone={ticks >= N ? "alert" : "green"} />
          </div>
          <SteelTitle text="THE COUNTDOWN" x={CX} y={470} size={112} at={0.12} slam={false} tracking={0.08} />
          <SteelTitle text="STARTS NOW" x={CX} y={590} size={196} at={now} sweepAt={now + 0.5} />
          {cols.map((c, i) => (
            <React.Fragment key={i}>
              <FlipCounter x={x0 + i * (pair + gap)} y={960} size={size} values={c.values} />
              <div style={{ position: "absolute", left: x0 + i * (pair + gap) - 100, width: 200, top: 1046, textAlign: "center", fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.22em", color: run ? DD.glow : DD.steel }}>{c.label}</div>
              {i < 3 && <div style={{ position: "absolute", left: x0 + i * (pair + gap) + pair / 2 + gap / 2 - 10, width: 20, top: 960 - 62, textAlign: "center", fontFamily: ddFonts.display, fontSize: 100, lineHeight: 1, color: DD.steel, opacity: run ? 0.5 + 0.5 * Math.cos((t - hit) * Math.PI * 2) : 0.6 }}>:</div>}
            </React.Fragment>
          ))}
          <Shock at={hit} x={CX} y={760} r={1200} />
          <Shock at={last} x={CX} y={345} r={900} tone="alert" />
        </Cam>
        <Flash at={hit} k={0.7} />
        <Flash at={last} k={0.45} tone="alert" />
        <DoomCap en={str(props.en, "See you tomorrow · Day 29")} hl={["Day 29"]} y={1180} at={hit + 0.3} size={58} />
      </AbsoluteFill>
      <Sfx at={Math.max(0, now - 0.9)} src={DSFX.riserShort} vol={0.4} />
      <Sfx at={now + 0.02} src={DSFX.final} vol={0.85} />
      {new Array(N).fill(0).map((_, i) => (
        <Sfx key={i} at={hit + i + 1 - 0.012} src={i % 2 ? DSFX.clockTock : DSFX.clockTick} vol={Math.min(1, 0.6 + i * 0.09)} />
      ))}
      <Sfx at={last} src={DSFX.boom} vol={0.55} />
    </AbsoluteFill>
  );
};

export const DOOMSDAY_SCENES = {
  ddCount: DdCount,
  ddWaiting: DdWaiting,
  ddEndgame: DdEndgame,
  ddTitle: DdTitle,
  ddConnect: DdConnect,
  ddRewind: DdRewind,
  ddRecap: DdRecap,
  ddBeats: DdBeats,
  ddCalendar: DdCalendar,
  ddDaily: DdDaily,
  ddReady: DdReady,
  ddJoin: DdJoin,
  ddLockup: DdLockup,
  ddStart: DdStart,
};
