import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import type { AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { ramp, useT } from "../../world25/Stage";
import { arr, Badge, Bars, BLUE, Cap, Chip, CREAM, Danish, DAYS_EN, DAYS_ML, DEEP, Door, ease, EVICTED, Eye, Gear, GOLD, GOLD_HI, GREEN, INK, Jack, num, out, posesOf, RED, RED_HI, S, Stamp, Token, TONES, TrophyArt, U, type Item, type MSpec, type PhotoSpec, type Tone } from "./biggboss";
import { Frame, has, lin, popIn, rnd, Sfx } from "./ronaldo";
import { IndiaMap } from "./sanju";
import type { SceneProps } from "./index";

/* Landscape (1920×1080) layouts of the Bigg Boss explainer for the YouTube main video (bigg-boss-wide).
   Same props and timings as the portrait scenes in biggboss.tsx; only the positions differ: visuals take the
   left two thirds, Danish stands on the right, captions are lower thirds (text stays above y 960 and inside
   96 px side margins). */

const W = 1920, H = 1080;
const FLOOR = 1078; // mascot baseline
const DX = 1680; // Danish's usual spot

// ─── set dressing ────────────────────────────────────────────────────────
const BgW: React.FC<{ tone?: Tone; beams?: number }> = ({ tone = "red", beams = 1 }) => {
  const t = useT();
  const [a, b] = TONES[tone];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 95% at 50% 38%, ${a} 0%, ${b} 62%, ${INK} 100%)`, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.12 }}>
        {new Array(13).fill(0).map((_, i) => (
          <path key={i} d={`M${-600 + i * 260},${H} L${960 + (i - 6) * 60},${560}`} stroke={GOLD} strokeWidth={2} />
        ))}
        {new Array(6).fill(0).map((_, i) => (
          <ellipse key={`e${i}`} cx={960} cy={H} rx={320 + i * 300} ry={50 + i * 52} fill="none" stroke={GOLD} strokeWidth={2} />
        ))}
      </svg>
      {beams > 0 &&
        [0, 1].map((i) => {
          const ang = (i ? -1 : 1) * (26 + Math.sin(t * 0.7 + i * 2.1) * 16);
          return <div key={i} style={{ position: "absolute", left: i ? 1500 : 160, top: -260, width: 300, height: 1700, transformOrigin: "50% 0%", transform: `rotate(${ang}deg)`, background: `linear-gradient(180deg, rgba(255,220,150,${0.2 * beams}), rgba(255,200,120,0))`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)", mixBlendMode: "screen" }} />;
        })}
      <div style={{ position: "absolute", left: -200, right: -200, bottom: -300, height: 560, background: `radial-gradient(50% 50% at 50% 50%, rgba(245,194,75,0.26), rgba(245,194,75,0))` }} />
      {new Array(54).fill(0).map((_, i) => {
        const sp = 0.4 + rnd(i, 2) * 0.8;
        const y = (((rnd(i, 1) * H - t * 34 * sp) % H) + H) % H;
        const x = rnd(i, 3) * W + Math.sin(t * 0.6 * sp + i) * 30;
        const r = 2 + rnd(i, 4) * 3;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: "rgb(255,200,110)", boxShadow: "0 0 10px rgba(255,200,110,0.9)", opacity: 0.25 + 0.5 * Math.abs(Math.sin(t * 2.2 * sp + i)), mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

/** Confetti / hearts / sparkles that fall or rise from `at` inside `area` [x0, x1, y0, y1]. */
const RainW: React.FC<{ at: number; kind?: "confetti" | "hearts" | "sparks"; n?: number; area?: [number, number, number, number] }> = ({ at, kind = "confetti", n = 46, area = [0, W, -40, H] }) => {
  const t = useT();
  if (t < at) return null;
  const lt = t - at;
  const cols = [GOLD, GOLD_HI, RED_HI, "#fff", GREEN, BLUE];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 4 }}>
      {new Array(n).fill(0).map((_, i) => {
        const x = area[0] + rnd(i, 1) * (area[1] - area[0]) + Math.sin(lt * 2 + i) * 26;
        const sp = 0.45 + rnd(i, 2) * 0.7;
        const cyc = (((lt * sp * 0.5 + rnd(i, 3)) % 1) + 1) % 1;
        const up = kind === "hearts";
        const y = up ? area[3] - cyc * (area[3] - area[2]) : area[2] + cyc * (area[3] - area[2]);
        const o = Math.min(1, lt * 3) * (cyc < 0.85 ? 1 : (1 - cyc) / 0.15);
        if (kind === "hearts") return <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 34 + rnd(i, 4) * 40, opacity: o, transform: `rotate(${Math.sin(lt * 3 + i) * 14}deg)` }}>❤️</div>;
        if (kind === "sparks") return <div key={i} style={{ position: "absolute", left: x, top: y, width: 10, height: 10, borderRadius: 5, background: GOLD_HI, boxShadow: `0 0 16px ${GOLD}`, opacity: o * (0.5 + 0.5 * Math.sin(lt * 9 + i)) }} />;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14 + rnd(i, 5) * 12, height: 20 + rnd(i, 6) * 14, background: cols[i % cols.length], opacity: o, transform: `rotate(${lt * 200 * (rnd(i, 7) - 0.5) + i * 40}deg) scaleY(${Math.cos(lt * 5 + i)})`, borderRadius: 3 }} />;
      })}
    </AbsoluteFill>
  );
};

// ─── week tracker, across the top ────────────────────────────────────────
const HUD_W = 150, HUD_GAP = 14;
const HUD_X = (i: number) => (W - (7 * HUD_W + 6 * HUD_GAP)) / 2 + i * (HUD_W + HUD_GAP);

const HudW: React.FC<{ on?: number[]; at?: number; unroll?: number; y?: number; xs?: number[]; lift?: number[] }> = ({ on = [], at = 0.2, unroll, y = 48, xs, lift }) => {
  const t = useT();
  return (
    <>
      {DAYS_ML.map((d, i) => {
        const inn = unroll === undefined ? 1 : popIn(t, unroll + i * 0.09, 0.3);
        if (inn <= 0) return null;
        const lit = on.includes(i) ? popIn(t, at + on.indexOf(i) * 0.12, 0.35) : 0;
        const l = Math.min(1, lit);
        return (
          <div key={i} style={{ position: "absolute", left: xs ? xs[i] : HUD_X(i), top: y - (lift ? lift[i] : 0) - 6 * l, width: HUD_W, height: 92, borderRadius: 20, transform: `scale(${inn * (1 + 0.08 * lit)})`, background: l > 0.5 ? `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})` : "rgba(40,8,14,0.82)", border: `3px solid ${l > 0.5 ? "#fff" : "rgba(245,194,75,0.55)"}`, boxShadow: l > 0.5 ? `0 0 34px ${GOLD}, 0 8px 18px rgba(0,0,0,0.5)` : "0 8px 18px rgba(0,0,0,0.45)", textAlign: "center", zIndex: 5 }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 34, lineHeight: 1, marginTop: 16, color: l > 0.5 ? INK : "rgba(255,244,220,0.75)" }}>{d}</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 20, letterSpacing: "0.12em", marginTop: 8, color: l > 0.5 ? DEEP : "rgba(245,194,75,0.7)" }}>{DAYS_EN[i]}</div>
          </div>
        );
      })}
    </>
  );
};

const big = (size: number, color = GOLD): React.CSSProperties => ({ fontFamily: fonts.latin, fontWeight: 800, fontSize: size, lineHeight: 1, color, WebkitTextStroke: `${Math.max(5, size * 0.03)}px #0B0507`, paintOrder: "stroke fill" });

// ═══ 1. hook: bomb? diamond? ship? ═══════════════════════════════════════
const BbwHook: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const [a, b, c] = arr(props.ats, [0.3, 1.6, 2.9]);
  const ask = num(props.askAt, 4.4);
  const sh = t > ask ? Math.sin((t - ask) * 30) * 6 * Math.max(0, 1 - (t - ask) / 0.5) : 0;
  const cards = [
    { k: "task-bomb", at: a, x: 340, y: 400, rot: -4, icon: "💣", ml: "ബോംബ്?", pos: "50% 40%" },
    { k: "task-diamond", at: b, x: 850, y: 600, rot: 3, icon: "💎", ml: "ഡയമണ്ട്?", pos: "50% 12%" },
    { k: "task-ship", at: c, x: 1310, y: 400, rot: -3, icon: "🚢", ml: "കപ്പൽ യാത്ര?", pos: "50% 60%" },
  ];
  return (
    <AbsoluteFill>
      <BgW />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sh}px)` }}>
        {cards.map((cd, i) => {
          const lt = t - cd.at;
          const wave = i === 2 ? Math.sin(t * 2.4) * 2.5 : 0;
          return (
            <React.Fragment key={cd.k}>
              <Frame x={cd.x} y={cd.y} w={580} h={340} rot={cd.rot + wave} at={cd.at} src={U(cd.k)} pos={cd.pos} border={GOLD} kb={lin(t, cd.at, cd.at + 4)} glow="rgba(255,90,60,0.4)" />
              <Badge icon={cd.icon} x={cd.x - 255} y={cd.y - 170} d={150} at={cd.at + 0.12} shake={i === 0} pulse={i === 1} />
              <Chip ml={cd.ml} x={cd.x} y={cd.y + 215} at={cd.at + 0.22} size={58} />
              {i === 0 && lt > 0.2 && <div style={{ position: "absolute", left: cd.x - 208, top: cd.y - 248, width: 26, height: 26, borderRadius: 13, background: "#FFD35A", boxShadow: "0 0 30px 12px rgba(255,150,40,0.9)", transform: `scale(${0.7 + 0.6 * Math.abs(Math.sin(t * 21))})`, zIndex: 4 }} />}
              <Sfx at={cd.at} src={S(i === 0 ? "match-strike" : i === 1 ? "chime" : "splash")} vol={0.4} />
            </React.Fragment>
          );
        })}
      </div>
      <Stamp text="?!" x={1250} y={840} at={ask} rot={10} color={GOLD} size={150} />
      <Sfx at={ask} src={S("impact")} vol={0.4} />
      <Danish x={1730} y={FLOOR} h={480} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: ask, pose: "thinking" }])} at={0.2} />
    </AbsoluteFill>
  );
};

// ═══ 2. the logo ═════════════════════════════════════════════════════════
const BbwLogo: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.slamAt, 0.4);
  const p = lin(t, at, at + 0.2);
  const sc = t < at ? 0 : 2.4 - 1.4 * out(p);
  const sh = t > at + 0.2 ? Math.sin((t - at) * 60) * 9 * Math.max(0, 1 - (t - at - 0.2) / 0.35) : 0;
  const sweep = ((t - at) * 0.55) % 1.6;
  const LW = 1020, LH = 574, cx = 1110, cy = 430;
  return (
    <AbsoluteFill>
      <BgW beams={1.4} />
      <div style={{ position: "absolute", left: cx - LW / 2 + sh, top: cy - LH / 2, width: LW, height: LH, transform: `scale(${sc * (1 + 0.04 * lin(t, at, dur))})`, opacity: Math.min(1, p * 2), borderRadius: 30, overflow: "hidden", border: `8px solid ${GOLD}`, boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 110px rgba(255,60,40,0.55)" }}>
        {has(U("logo")) ? <Img src={staticFile(U("logo"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: DEEP }} />}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-40 + sweep * 110}%`, width: "22%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.4), transparent)", transform: "skewX(-18deg)" }} />
      </div>
      {t > at && t < at + 0.25 && <AbsoluteFill style={{ background: "#fff", opacity: 0.55 * (1 - (t - at) / 0.25) }} />}
      <Chip ml="മലയാളം · സീസൺ 8" en="Bigg Boss Malayalam" x={cx} y={850} at={at + 0.45} size={58} />
      <Sfx at={at} src={S("impact")} vol={0.5} />
      <Sfx at={at + 0.1} src={S("sting")} vol={0.3} />
      <Danish x={290} y={FLOOR} h={640} poses={posesOf(props.poses, [{ at: 0, pose: "pointing" }])} enter="slideL" at={at + 0.3} />
    </AbsoluteFill>
  );
};

// ═══ 3. many languages, one show ═════════════════════════════════════════
const BbwIndia: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const ats = arr(props.ats, [0.9, 1.2, 1.5, 1.8, 2.1, 2.4]);
  const mlAt = num(props.mlAt, 3.2);
  // portrait map anchor (440,1085) w 800 → here anchor (KX,KY), scale K
  const KX = 520, KY = 880, K = 0.95;
  const P = (x: number, y: number) => ({ x: KX + (x - 440) * K, y: KY + (y - 1085) * K });
  const langs = [
    { n: "HINDI", ...P(500, 560) },
    { n: "BENGALI", ...P(790, 720) },
    { n: "MARATHI", ...P(280, 800) },
    { n: "TELUGU", ...P(620, 900) },
    { n: "KANNADA", ...P(310, 990) },
    { n: "TAMIL", ...P(680, 1090) },
  ];
  return (
    <AbsoluteFill>
      <BgW tone="blue" beams={0.5} />
      <AbsoluteFill style={{ filter: "brightness(2.6) saturate(1.15)" }}>
        <IndiaMap x={KX} y={KY} w={800 * K} draw={ramp(t, 0.1, 1.3)} kerala={ramp(t, mlAt, mlAt + 0.4)} pin={ramp(t, mlAt, mlAt + 0.4)} rays={0.5 * ramp(t, mlAt, mlAt + 0.6)} />
      </AbsoluteFill>
      {langs.map((l, i) => (
        <React.Fragment key={l.n}>
          <Chip ml={`👁 ${l.n}`} x={l.x} y={l.y} at={ats[i] ?? 1 + i * 0.3} size={36} />
          <Sfx at={ats[i] ?? 1 + i * 0.3} src={S("pop")} vol={0.25} />
        </React.Fragment>
      ))}
      <Chip ml="👁 മലയാളം" x={KX - 150} y={KY + 70} at={mlAt} size={58} color={INK} bg={`linear-gradient(180deg, ${GOLD_HI}, ${GOLD})`} />
      <Sfx at={mlAt} src={S("chime")} vol={0.4} />
      <Cap ml="പല ഭാഷകൾ, ഒരു ഷോ" en="Many languages, one show" x={1260} w={640} y={250} at={num(props.capAt, 1.4)} size={78} />
      <Danish x={1560} y={FLOOR} h={560} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: mlAt, pose: "celebrating" }])} />
    </AbsoluteFill>
  );
};

// ═══ house: mystery / inOut / machine / enter / sealed ═══════════════════
const BbwHouse: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v = (props.v as string) ?? "mystery";
  const k = (props.photo as string) ?? "house-3";
  const A = num(props.at, 1.0);
  const B = num(props.at2, 2.4);
  const zoom = v === "enter" ? ramp(t, dur - 0.85, dur, Easing.in(Easing.cubic)) : 0;
  // photo frame per variant
  const F = { mystery: [780, 440, 1120, 630], machine: [780, 440, 1120, 630], inOut: [780, 400, 1000, 562], enter: [1080, 470, 960, 540], sealed: [1070, 470, 960, 540] }[v] ?? [780, 440, 1120, 630];
  const [FX, FY, FW, FH] = F;
  const GROUND = 1000;
  const doorX = v === "enter" ? 1080 : 780;
  const blue = v === "machine" ? ramp(t, A, A + 0.5) : 0;
  const dim = v === "mystery" ? 0.5 : 1;
  const domeAt = A;
  const domeP = v === "sealed" ? (t < domeAt ? 0 : Easing.out(Easing.bounce)(Math.min(1, (t - domeAt) / 0.7))) : 0;
  const things = ["📱", "📺", "📰", "📶"];
  const thingAts = arr(props.ats, [B, B + 0.35, B + 0.7, B + 1.05]);
  return (
    <AbsoluteFill>
      <BgW tone={v === "machine" ? "blue" : "red"} />
      <AbsoluteFill style={{ transform: `scale(${1 + zoom * 6})`, transformOrigin: `${doorX}px ${GROUND - 150}px` }}>
        <div style={{ position: "absolute", left: FX - FW / 2, top: FY - FH / 2, width: FW, height: FH, borderRadius: 28, overflow: "hidden", border: `8px solid ${blue > 0.5 ? "#7FD8FF" : GOLD}`, boxShadow: "0 26px 50px rgba(0,0,0,0.6), 0 0 80px rgba(245,194,75,0.3)", transform: `scale(${popIn(t, 0.05, 0.45)})` }}>
          {has(U(k)) && <Img src={staticFile(U(k))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.08 * lin(t, 0, dur)})`, filter: blue > 0 ? `grayscale(${blue}) brightness(${1 - 0.35 * blue}) contrast(${1 + 0.4 * blue})` : `brightness(${dim})` }} />}
          {blue > 0 && (
            <>
              <div style={{ position: "absolute", inset: 0, background: `rgba(20,90,200,${0.55 * blue})`, mixBlendMode: "screen" }} />
              <div style={{ position: "absolute", inset: 0, opacity: 0.5 * blue, backgroundImage: "linear-gradient(rgba(160,220,255,0.6) 2px, transparent 2px), linear-gradient(90deg, rgba(160,220,255,0.6) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
            </>
          )}
          {v === "mystery" && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 60% at 50% 50%, rgba(10,4,8,0.1), rgba(10,4,8,0.75))" }} />}
        </div>

        {v === "mystery" && (
          <>
            <div style={{ position: "absolute", left: FX - 150, top: FY - 210 + Math.sin(t * 2.2) * 12, width: 300, textAlign: "center", ...big(380), WebkitTextStroke: "10px #0B0507", transform: `scale(${popIn(t, A, 0.45)}) rotate(${Math.sin(t * 1.4) * 6}deg)`, textShadow: "0 0 60px rgba(245,194,75,0.7)", zIndex: 3 }}>?</div>
            <Sfx at={A} src={S("pop")} vol={0.4} />
            <Cap ml="ഉള്ളിൽ എന്താണ് നടക്കുന്നത്?" en="What happens inside?" x={FX} w={1100} y={820} at={A + 0.3} size={70} />
            <Danish x={DX} y={FLOOR} h={580} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: A, pose: "thinking" }])} />
          </>
        )}

        {v === "machine" && (
          <>
            {blue > 0.2 && (
              <div style={{ opacity: lin(blue, 0.2, 0.7) }}>
                <Gear x={FX - 200} y={FY - 20} r={150} speed={70} />
                <Gear x={FX + 110} y={FY + 80} r={116} speed={-91} color="#B8ECFF" />
                <Gear x={FX + 280} y={FY - 120} r={86} speed={123} />
              </div>
            )}
            <Sfx at={A} src={S("rise")} vol={0.3} />
            <Cap ml="എന്താണ് ഇതിന്റെ വർക്കിംഗ്?" en="How does it work?" x={FX} w={1100} y={820} at={num(props.capAt, A + 0.6)} size={70} />
            <Danish x={DX} y={FLOOR} h={580} poses={posesOf(props.poses, [{ at: 0, pose: "thinking" }, { at: A + 0.6, pose: "curious" }])} />
          </>
        )}

        {(v === "inOut" || v === "enter") && <Door x={doorX} y={GROUND} />}
        {(v === "inOut" || v === "enter") && <div style={{ position: "absolute", left: 0, right: 0, top: GROUND - 2, height: 8, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />}

        {v === "inOut" && (
          <>
            {new Array(6).fill(0).map((_, i) => {
              const st = A + i * 0.28;
              const p = ease(lin(t, st, st + 0.95));
              if (t < st) return null;
              return <Token key={i} i={[1, 9, 12, 16, 4, 20][i]} x={-90 + p * (doorX + 90)} y={GROUND - 85 - Math.abs(Math.sin(p * 9)) * 16} d={130} scale={1 - 0.5 * lin(p, 0.8, 1)} opacity={1 - lin(p, 0.86, 1)} />;
            })}
            {[0, 1].map((i) => {
              const st = B + i * 0.6;
              const p = ease(lin(t, st, st + 1.1));
              if (t < st) return null;
              const x = doorX + p * 640;
              return (
                <React.Fragment key={i}>
                  <Token i={[5, 17][i]} x={x} y={GROUND - 85 - Math.abs(Math.sin(p * 9)) * 14} d={130} scale={0.5 + 0.5 * lin(p, 0, 0.2)} gray={0.7} opacity={1 - lin(p, 0.8, 1)} />
                  <div style={{ position: "absolute", left: x - 100, top: GROUND - 85, fontSize: 64, zIndex: 3, opacity: lin(p, 0.05, 0.2) * (1 - lin(p, 0.8, 1)) }}>🧳</div>
                </React.Fragment>
              );
            })}
            <Chip ml="അകത്തേക്ക് →" en="In" x={330} y={790} at={A} size={54} bg="rgba(20,90,50,0.9)" />
            <Chip ml="← പുറത്തേക്ക്" en="Out" x={1230} y={790} at={B} size={54} bg="rgba(130,16,24,0.92)" />
            <Sfx at={A} src={S("pop")} vol={0.3} />
            <Sfx at={B} src={S("thud")} vol={0.35} />
            <Danish x={1710} y={FLOOR} h={520} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
          </>
        )}

        {v === "enter" && (
          <>
            <Danish x={300} y={FLOOR} h={640} poses={posesOf(props.poses, [{ at: 0, pose: "helping" }, { at: A, pose: "presenting" }])} enter="slideL" />
            <Cap ml="വരൂ, നോക്കാം!" en="Come, let's look" x={1080} w={800} y={52} at={0.25} size={78} />
            <Sfx at={dur - 0.85} src={S("rise")} vol={0.35} />
          </>
        )}

        {v === "sealed" && (
          <>
            <svg width={W} height={H} style={{ position: "absolute", top: -(1 - domeP) * 1100, zIndex: 3 }}>
              <path d={`M${FX - 570},800 L${FX - 570},480 Q${FX - 570},110 ${FX},110 Q${FX + 570},110 ${FX + 570},480 L${FX + 570},800 Z`} fill="rgba(140,220,255,0.12)" stroke="rgba(190,235,255,0.9)" strokeWidth={8} />
              <path d={`M${FX - 450},470 Q${FX - 420},240 ${FX - 170},170`} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={12} strokeLinecap="round" />
            </svg>
            <Sfx at={domeAt + 0.25} src={S("thud")} vol={0.45} />
            {things.map((ic, i) => {
              const st = thingAts[i] ?? B + i * 0.35;
              if (t < st) return null;
              const lt = t - st;
              const left = i % 2 === 0;
              const hitX = left ? FX - 540 : FX + 540;
              const startX = left ? -160 : W + 160;
              const yy = 200 + i * 60;
              const hitY = 400 + (i > 1 ? 110 : 0);
              const p1 = Math.min(1, lt / 0.3);
              const p2 = lin(lt, 0.3, 1.0);
              const x = lt < 0.3 ? startX + (hitX - startX) * p1 : hitX + (left ? -1 : 1) * p2 * 130;
              const y = lt < 0.3 ? yy + (hitY - yy) * p1 : hitY + p2 * p2 * 330;
              return (
                <React.Fragment key={i}>
                  <div style={{ position: "absolute", left: x - 55, top: y - 55, fontSize: 110, lineHeight: 1, transform: `rotate(${lt * (left ? -260 : 260)}deg)`, zIndex: 4, opacity: 1 - lin(lt, 1.1, 1.5) * 0.5 }}>{ic}</div>
                  {lt > 0.3 && lt < 0.75 && <div style={{ position: "absolute", left: hitX - 60, top: hitY - 80, ...big(130, RED_HI), zIndex: 5, transform: `scale(${1 + (lt - 0.3)})`, opacity: 1 - lin(lt, 0.5, 0.75) }}>✕</div>}
                  <Sfx at={st + 0.3} src={S("blip")} vol={0.3} />
                </React.Fragment>
              );
            })}
            <Eye x={FX - 400} y={250} w={120} at={domeAt + 0.6} look={1} />
            <Eye x={FX + 400} y={250} w={120} at={domeAt + 0.75} look={-1} />
            <Cap ml="പുറംലോകവുമായി ബന്ധമില്ല" en="No contact with the outside world" x={FX} w={1100} y={830} at={num(props.capAt, B)} size={68} />
            <Danish x={250} y={FLOOR} h={560} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "confident" }])} enter="slideL" />
          </>
        )}
      </AbsoluteFill>
      {zoom > 0 && <AbsoluteFill style={{ background: GOLD_HI, opacity: lin(zoom, 0.55, 1) }} />}
    </AbsoluteFill>
  );
};

// ═══ three icon beats (fights · friendships · tasks) ═════════════════════
const BbwBeats: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const items = (props.items as Item[]) ?? [];
  const spots = [
    { x: 310, y: 400 },
    { x: 790, y: 500 },
    { x: 1270, y: 400 },
  ];
  return (
    <AbsoluteFill>
      <BgW />
      {items.slice(0, 3).map((it, i) => (
        <React.Fragment key={i}>
          {t > it.at && <div style={{ position: "absolute", left: spots[i].x - 280, top: spots[i].y - 280, width: 560, height: 560, borderRadius: "50%", background: `radial-gradient(circle, ${["rgba(255,80,60,0.35)", "rgba(255,120,170,0.35)", "rgba(245,194,75,0.35)"][i]}, transparent 68%)`, transform: `scale(${1 + 0.08 * Math.sin(t * 4 + i)})` }} />}
          <Badge icon={it.icon} x={spots[i].x} y={spots[i].y} d={330} at={it.at} shake={i === 0} pulse={i === 1} spin={i === 2} />
          <Chip ml={it.ml} en={it.en} x={spots[i].x} y={spots[i].y + 235} at={it.at + 0.15} size={62} />
          <Sfx at={it.at} src={S(["sword", "ping", "tick"][i])} vol={0.35} />
          <Sfx at={it.at} src={S("pop")} vol={0.3} />
        </React.Fragment>
      ))}
      {props.cap ? <Cap ml={props.cap as string} en={props.capEn as string} x={790} w={1100} y={850} at={num(props.capAt, 3)} size={62} /> : null}
      <Danish x={1700} y={FLOOR} h={520} poses={posesOf(props.poses, items.slice(0, 3).map((it, i) => ({ at: it.at, pose: (["curious", "celebrating", "explaining"] as AnyPose[])[i] })))} />
    </AbsoluteFill>
  );
};

// ═══ trophy: mystery winner / real winner ════════════════════════════════
const BbwTrophy: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v = (props.v as string) ?? "mystery";
  const A = num(props.at, 0.7);
  if (v === "winner") {
    return (
      <AbsoluteFill>
        <BgW tone="gold" beams={1.5} />
        <Frame x={590} y={430} w={860} h={620} rot={-2} at={0.1} src={U("finale-winner-2")} pos="0% 40%" border={GOLD} kb={lin(t, 0, dur)} glow="rgba(255,210,90,0.6)" />
        <Frame x={1270} y={520} w={500} h={375} rot={4} at={A} src={U("finale-winner")} pos="50% 40%" border={CREAM} kb={lin(t, A, dur)} />
        <RainW at={0.2} kind="confetti" n={90} />
        <Stamp text="കിരീടം!" x={1280} y={200} at={A + 0.3} rot={-8} color={GOLD} size={110} ml />
        <Cap ml="Bigg Boss വിജയി" en="The title" x={760} w={900} y={830} at={A + 0.6} size={74} />
        <Sfx at={0.15} src={S("crowd")} vol={0.4} />
        <Sfx at={A + 0.3} src={S("stamp")} vol={0.4} />
        <Danish x={1700} y={FLOOR} h={480} poses={posesOf(props.poses, [{ at: 0, pose: "celebrating" }])} />
      </AbsoluteFill>
    );
  }
  const spot = ramp(t, 0.2, 0.8);
  const cx = 800;
  return (
    <AbsoluteFill>
      <BgW tone="gold" beams={0.4} />
      <AbsoluteFill style={{ background: `rgba(6,3,4,${0.72})` }} />
      <div style={{ position: "absolute", left: cx - 420, top: -80, width: 840, height: 1200, background: "linear-gradient(180deg, rgba(255,230,160,0.55), rgba(255,220,140,0.04))", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)", opacity: spot, filter: "blur(10px)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: cx - 460, top: 900, width: 920, height: 150, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,225,150,0.6), transparent 70%)", opacity: spot }} />
      <svg width={540} height={760} viewBox="0 0 320 450" style={{ position: "absolute", left: cx - 380, top: 230, opacity: spot, transform: `translateY(${Math.sin(t * 1.6) * 6}px)` }}>
        <circle cx={160} cy={110} r={62} fill="#120A0C" stroke="rgba(245,194,75,0.5)" strokeWidth={4} />
        <path d="M40,450 Q44,210 160,200 Q276,210 280,450 Z" fill="#120A0C" stroke="rgba(245,194,75,0.5)" strokeWidth={4} />
        <text x={160} y={138} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={84} fill={GOLD}>?</text>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${popIn(t, A, 0.45)}) rotate(${Math.sin(t * 2) * 4}deg)`, transformOrigin: `${cx + 250}px 560px` }}>
        <TrophyArt x={cx + 250} y={540} h={420} />
      </div>
      <RainW at={A} kind="sparks" n={26} area={[cx + 40, cx + 460, 240, 820]} />
      <Sfx at={A} src={S("chime")} vol={0.45} />
      <Cap ml="അവസാനം ഒരു വിജയി" en="In the end, one winner" x={cx} w={1000} y={840} at={num(props.capAt, A + 0.2)} size={72} />
      <Danish x={DX} y={FLOOR} h={520} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: A, pose: "celebrating" }])} at={0.3} />
    </AbsoluteFill>
  );
};

// ═══ 100 days · 15 weeks ═════════════════════════════════════════════════
const BbwCounter: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const A = num(props.countAt, 0.8);
  const B = num(props.weeksAt, 3.2);
  const n = Math.round(100 * out(lin(t, A, A + 1.5)));
  const wk = Math.floor(lin(t, B, B + 1.3) * 15.01);
  return (
    <AbsoluteFill>
      <BgW />
      {new Array(10).fill(0).map((_, i) => {
        const st = A + i * 0.14;
        const lt = t - st;
        if (lt < 0 || lt > 1.3) return null;
        const p = lt / 1.3;
        return (
          <div key={i} style={{ position: "absolute", left: 460 + (rnd(i, 1) - 0.5) * 300 + p * (rnd(i, 2) - 0.5) * 1000, top: 580 - p * 520 - Math.sin(p * 3.14) * 120, width: 120, height: 140, borderRadius: 12, background: CREAM, borderTop: `26px solid ${RED}`, opacity: 1 - p, transform: `rotate(${p * 300 * (rnd(i, 3) - 0.5)}deg) scale(${0.7 + 0.3 * (1 - p)})`, boxShadow: "0 10px 20px rgba(0,0,0,0.4)", textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 56, lineHeight: "112px", color: DEEP }}>
            {i * 10 + 7}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 110, width: 820, top: 250, textAlign: "center", transform: `scale(${popIn(t, A - 0.3, 0.4) * (1 + 0.05 * Math.sin(t * 30) * (n < 100 && t > A ? 1 : 0))})` }}>
        <div style={{ ...big(400), WebkitTextStroke: "10px #0B0507", textShadow: "0 12px 0 rgba(0,0,0,0.4), 0 0 80px rgba(245,194,75,0.55)" }}>{n}</div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 110, lineHeight: 1.1, color: CREAM, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill" }}>ദിവസം</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.3em", color: GOLD }}>DAYS</div>
      </div>
      {t > A && t < A + 1.5 && [0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={A + i * 0.25} src={S("tick")} vol={0.25} />)}
      <Sfx at={A + 1.5} src={S("impact")} vol={0.35} />
      <div style={{ position: "absolute", left: 990, top: 330, width: 500, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", opacity: lin(t, B - 0.2, B) }}>
        {new Array(15).fill(0).map((_, i) => (
          <div key={i} style={{ width: 86, height: 86, borderRadius: 16, background: i < wk ? `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})` : "rgba(40,8,14,0.85)", border: `3px solid ${i < wk ? "#fff" : "rgba(245,194,75,0.5)"}`, transform: `scale(${i === wk - 1 ? 1.15 : 1})`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, lineHeight: "82px", textAlign: "center", color: i < wk ? INK : "rgba(245,194,75,0.5)", boxShadow: i < wk ? `0 0 22px ${GOLD}` : undefined, boxSizing: "border-box" }}>{i + 1}</div>
        ))}
      </div>
      <Sfx at={B} src={S("coins")} vol={0.3} />
      <Cap ml="15 ആഴ്ച" en="15 weeks" x={1240} w={520} y={670} at={B + 0.5} size={100} />
      <Danish x={1720} y={FLOOR} h={480} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A + 1.5, pose: "presenting" }, { at: B + 0.5, pose: "confident" }])} />
    </AbsoluteFill>
  );
};

// ═══ cast: strangers / nominate / list / shrinking / finalists ═══════════
const GRID = (i: number, y0 = 250) => ({ x: 200 + (i % 7) * 178, y: y0 + Math.floor(i / 7) * 190 });
const GCX = 734; // grid centre x

const BbwCast: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "strangers";
  const A = num(props.at, 0.4);
  const B = num(props.at2, 2.2);
  const C = num(props.at3, 3.6);

  if (v === "strangers") {
    return (
      <AbsoluteFill>
        <BgW />
        {new Array(21).fill(0).map((_, i) => {
          const g = GRID(i, 210);
          return <Token key={i} i={i} x={g.x + Math.sin(t * 1.3 + i) * 5} y={g.y + Math.cos(t * 1.1 + i * 2) * 5} d={156} at={A + i * 0.06} />;
        })}
        {[0, 2, 6, 8, 11, 13, 17, 19].map((i, k2) => {
          const g = GRID(i, 210);
          return <div key={i} style={{ position: "absolute", left: g.x + 64, top: g.y + 52, ...big(84), transform: `scale(${popIn(t, B + k2 * 0.12, 0.3)}) rotate(${Math.sin(t * 3 + i) * 10}deg)`, zIndex: 4 }}>?</div>;
        })}
        <Sfx at={A} src={S("page")} vol={0.3} />
        <Sfx at={B} src={S("pop")} vol={0.3} />
        <Cap ml="പരസ്പരം പരിചയമില്ലാത്തവർ" en="Strangers to each other" x={GCX} w={1200} y={820} at={num(props.capAt, B)} size={70} />
        <Danish x={DX} y={FLOOR} h={540} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "curious" }])} />
      </AbsoluteFill>
    );
  }

  if (v === "nominate") {
    const cx = 960, cy = 500, RX = 340, RY = 250;
    const ids = [8, 2, 10, 12, 6, 13, 20];
    const pos = (j: number) => ({ x: cx + Math.cos((j / 8) * 6.283 + 1.571) * RX, y: cy + Math.sin((j / 8) * 6.283 + 1.571) * RY });
    // j = 0 is Jack (bottom); arrows: [from, to]
    const shots: [number, number][] = [[2, 0], [5, 0], [7, 3], [3, 0], [1, 6], [6, 3], [4, 0]];
    const votes = (j: number) => shots.filter(([, to], n2) => to === j && t > A + n2 * 0.3 + 0.3).length;
    return (
      <AbsoluteFill>
        <BgW />
        <HudW on={[0]} at={0} />
        <svg width={W} height={H} style={{ position: "absolute", zIndex: 1 }}>
          {shots.map(([f, to], n2) => {
            const st = A + n2 * 0.3;
            const p = out(lin(t, st, st + 0.3));
            if (t < st) return null;
            const a = pos(f), b = pos(to);
            const fade = 1 - lin(t, st + 0.9, st + 1.5) * 0.65;
            return <line key={n2} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p} stroke={RED_HI} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 18" opacity={fade} />;
          })}
        </svg>
        {new Array(8).fill(0).map((_, j) => {
          const p = pos(j);
          const n2 = votes(j);
          return (
            <React.Fragment key={j}>
              <Token jack={j === 0} i={ids[(j + 6) % 7]} x={p.x} y={p.y} d={j === 0 ? 180 : 146} at={0.1 + j * 0.05} ring={n2 >= 2 ? RED_HI : GOLD} scale={n2 > 0 && j !== 0 ? 1.06 : 1} />
              {n2 > 0 && <div style={{ position: "absolute", left: p.x + 38, top: p.y - 100, width: 74, height: 74, borderRadius: 37, background: RED, border: "4px solid #fff", fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, lineHeight: "66px", textAlign: "center", color: "#fff", zIndex: 5, boxSizing: "border-box" }}>{n2}</div>}
            </React.Fragment>
          );
        })}
        {shots.map((_, n2) => <Sfx key={n2} at={A + n2 * 0.3} src={S("arrow")} vol={0.22} />)}
        <Eye x={cx} y={cy - 10} w={200} at={0.2} />
        <Cap ml="ആര് പുറത്തുപോകണം?" en="Who should leave?" x={cx} w={900} y={860} at={num(props.capAt, A + 0.4)} size={72} />
        <Jack x={250} y={FLOOR} h={540} poses={posesOf(props.jack, [{ at: 0, pose: "neutral" }, { at: A + 0.5, pose: "confused" }, { at: A + 1.3, pose: "panicking" }])} />
        <Danish x={DX} y={FLOOR} h={540} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A + 1.3, pose: "pointing" }])} />
      </AbsoluteFill>
    );
  }

  if (v === "list") {
    const back = props.back === true;
    const rows = [{ jack: true, i: 0 }, { jack: false, i: 12 }, { jack: false, i: 20 }];
    const sp = back ? 1 + Math.floor(((t - A) * 1.6 + 30) % 3) : -1;
    const bx = back ? 640 : 920, by = 560, bw = 900, bh = 740;
    const drop = popIn(t, 0.1, 0.45);
    return (
      <AbsoluteFill>
        <BgW />
        <HudW on={back ? [5, 6] : [0]} at={0} />
        <div style={{ position: "absolute", left: bx - bw / 2, top: by - bh / 2 - (1 - Math.min(1, drop)) * 900, width: bw, height: bh, borderRadius: 34, background: `linear-gradient(180deg, #7A0E18, ${DEEP})`, border: `8px solid ${RED_HI}`, boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 90px rgba(255,60,60,0.45)", transform: `rotate(${(1 - Math.min(1, drop)) * -8}deg)`, boxSizing: "border-box" }}>
          <div style={{ textAlign: "center", marginTop: 16, fontFamily: fonts.ml, fontWeight: 800, fontSize: 70, color: CREAM, lineHeight: 1.1 }}>എവിക്ഷൻ ലിസ്റ്റ്</div>
          <div style={{ textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.3em", color: GOLD }}>EVICTION LIST</div>
          {rows.map((r, n2) => {
            const st = (back ? 0.3 : A) + n2 * (back ? 0.12 : 0.45);
            const p = out(lin(t, st, st + 0.4));
            const hot = sp === n2 + 1 || (back && t > C && n2 === 0);
            return (
              <div key={n2} style={{ position: "absolute", left: 40 + (1 - p) * 900, top: 172 + n2 * 178, width: bw - 96, height: 156, borderRadius: 26, background: hot ? "rgba(255,220,120,0.28)" : "rgba(10,3,5,0.5)", border: `4px solid ${hot ? GOLD_HI : "rgba(245,194,75,0.4)"}`, opacity: p }}>
                <Token jack={r.jack} i={r.i} x={90} y={76} d={132} />
                <div style={{ position: "absolute", left: 190, top: 44, width: 340, height: 26, borderRadius: 13, background: "rgba(255,244,220,0.5)" }} />
                <div style={{ position: "absolute", left: 190, top: 90, width: 210, height: 20, borderRadius: 10, background: "rgba(255,244,220,0.25)" }} />
                <div style={{ position: "absolute", right: 22, top: 50, padding: "4px 18px", borderRadius: 14, border: `4px solid ${RED_HI}`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 32, letterSpacing: "0.08em", color: RED_HI, transform: `rotate(-6deg) scale(${popIn(t, st + 0.35, 0.25)})` }}>NOMINATED</div>
              </div>
            );
          })}
        </div>
        {!back && rows.map((_, n2) => <Sfx key={n2} at={A + n2 * 0.45} src={S("stamp")} vol={0.35} />)}
        {back && <Sfx at={A} src={S("heartbeat")} vol={0.5} />}
        {back && has(U("eviction")) && <Frame x={1290} y={420} w={360} h={450} rot={5} at={C} src={U("eviction")} pos="50% 30%" border={CREAM} glow="rgba(255,60,60,0.6)" />}
        {back && <Sfx at={C} src={S("siren")} vol={0.25} />}
        {!back && <Jack x={230} y={FLOOR} h={520} poses={posesOf(props.jack, [{ at: 0, pose: "panicking" }, { at: A + 0.6, pose: "overwhelmed" }])} />}
        {back && <Cap ml="എവിക്ഷൻ" en="Eviction" x={1290} w={460} y={720} at={num(props.capAt, A)} size={84} color={RED_HI} />}
        <Danish x={back ? 1760 : 1700} y={FLOOR} h={back ? 440 : 520} poses={posesOf(props.poses, [{ at: 0, pose: back ? "curious" : "explaining" }])} />
      </AbsoluteFill>
    );
  }

  if (v === "shrinking") {
    const step = num(props.step, 0.5);
    const gone = (i: number) => {
      const n2 = EVICTED.indexOf(i);
      return n2 >= 0 ? lin(t, A + n2 * step, A + n2 * step + 0.3) : 0;
    };
    const week = 1 + Math.min(EVICTED.length, Math.max(0, Math.floor((t - A) / step) + 1));
    return (
      <AbsoluteFill>
        <BgW />
        <div style={{ position: "absolute", left: GCX - 400, width: 800, top: 40, textAlign: "center", zIndex: 5 }}>
          <span style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 80, color: CREAM, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill" }}>ആഴ്ച </span>
          <span style={{ display: "inline-block", ...big(100), lineHeight: undefined, transform: `scale(${1 + 0.25 * Math.max(0, 1 - (((t - A) / step) % 1) * 4)})` }}>{t < A ? 1 : week}</span>
        </div>
        {new Array(21).fill(0).map((_, i) => {
          const g = GRID(i, 270);
          const q = gone(i);
          return (
            <React.Fragment key={i}>
              <Token i={i} x={g.x} y={g.y + q * 14} d={156} at={0.05 + i * 0.02} gray={q} scale={1 - 0.14 * q} ring={q > 0.5 ? "#555" : GOLD} />
              {q > 0 && <div style={{ position: "absolute", left: g.x - 46, top: g.y - 62, ...big(110, RED_HI), WebkitTextStroke: "5px #0B0507", zIndex: 4, transform: `scale(${2 - Math.min(1, q)})`, opacity: q }}>✕</div>}
            </React.Fragment>
          );
        })}
        {EVICTED.map((_, n2) => <Sfx key={n2} at={A + n2 * step} src={S("thud")} vol={0.28} />)}
        <Cap ml="ഓരോ ആഴ്ചയും ഒരാൾ പുറത്ത്" en="Someone leaves every week" x={GCX} w={1200} y={850} at={num(props.capAt, A + 0.3)} size={68} />
        <Danish x={DX} y={FLOOR} h={520} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }])} />
      </AbsoluteFill>
    );
  }

  // finalists
  const hs = [0.5, 0.7, 1, 0.62, 0.44];
  const BASE = 820, MAXH = 440, pcx = 840;
  return (
    <AbsoluteFill>
      <BgW tone="gold" beams={1.3} />
      {hs.map((h, i) => {
        const x = pcx + (i - 2) * 230;
        const base = 0.55 + 0.25 * Math.sin(i * 2.1);
        const grow = t < B ? base * out(lin(t, A + i * 0.1, A + i * 0.1 + 0.7)) * (1 + 0.06 * Math.sin(t * 6 + i * 2)) : base + (h - base) * ease(lin(t, B, B + 0.9));
        const H2 = MAXH * grow * (i === 2 ? 1 : 0.9);
        const win = i === 2 && t > B + 0.8;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 75, top: BASE - H2, width: 150, height: H2, borderRadius: "18px 18px 0 0", background: win ? `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})` : "linear-gradient(180deg, #D2343C, #6A0E16)", boxShadow: win ? `0 0 50px ${GOLD}` : "0 0 20px rgba(0,0,0,0.5)" }} />
            <Token unknown i={i * 3} x={x} y={BASE - H2 - 86} d={150} at={A + i * 0.1} ring={win ? "#fff" : GOLD} />
            {win && <div style={{ position: "absolute", left: x - 50, top: BASE - H2 - 262, fontSize: 100, lineHeight: 1, transform: `scale(${popIn(t, B + 0.8, 0.4)}) rotate(${Math.sin(t * 3) * 6}deg)`, zIndex: 5 }}>👑</div>}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: pcx - 620, width: 1240, top: BASE, height: 8, background: GOLD }} />
      <Sfx at={A} src={S("rise")} vol={0.35} />
      <Sfx at={B + 0.8} src={S("chime")} vol={0.45} />
      {t > B + 0.8 && <RainW at={B + 0.8} kind="sparks" n={36} area={[pcx - 620, pcx + 620, 80, 800]} />}
      <Chip ml="📱 പ്രേക്ഷകരുടെ വോട്ട്" en="Audience votes decide" x={400} y={190} at={num(props.capAt, A + 0.5)} size={54} />
      <Cap ml="ഫൈനൽ" en="The finale" x={pcx} w={700} y={836} at={0.2} size={96} color={GOLD} />
      <Danish x={1700} y={FLOOR} h={500} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B + 0.8, pose: "celebrating" }])} />
    </AbsoluteFill>
  );
};

// ═══ the week: intro / shuffle / loop ════════════════════════════════════
const BbwWeek: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "intro";
  const A = num(props.at, 0.8);
  const B = num(props.at2, 2.4);
  if (v === "intro") {
    const icons = ["🗳️", "🎯", "🎯", "🎯", "🔒", "🎤", "🚪"];
    return (
      <AbsoluteFill>
        <BgW />
        <HudW unroll={A} />
        {DAYS_ML.map((_, i) => <Sfx key={i} at={A + i * 0.09} src={S("tick")} vol={0.22} />)}
        <div style={{ position: "absolute", left: 110, top: 300, width: 1340, height: 370, borderRadius: 36, background: CREAM, borderTop: `96px solid ${RED}`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", transform: `scale(${popIn(t, 0.15, 0.45)}) rotate(${Math.sin(t * 1.2) * 0.8}deg)`, boxSizing: "border-box" }}>
          <div style={{ position: "absolute", top: -90, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: CREAM }}>ഒരു ആഴ്ച</div>
          <div style={{ display: "flex", gap: 18, padding: "34px 30px", justifyContent: "center" }}>
            {icons.map((ic, i) => {
              const fl = lin(t, B + i * 0.12, B + i * 0.12 + 0.3);
              return (
                <div key={i} style={{ width: 164, height: 206, borderRadius: 22, background: fl > 0.5 ? DEEP : "#E6D6B4", border: `4px solid ${GOLD}`, transform: `scaleX(${Math.abs(1 - 2 * fl)})`, textAlign: "center", boxSizing: "border-box" }}>
                  <div style={{ fontSize: 88, lineHeight: "134px", color: DEEP, fontFamily: fonts.latin, fontWeight: 800 }}>{fl > 0.5 ? ic : "?"}</div>
                  <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.1em", color: fl > 0.5 ? GOLD : DEEP }}>{DAYS_EN[i]}</div>
                </div>
              );
            })}
          </div>
        </div>
        <Sfx at={B} src={S("page")} vol={0.35} />
        <Cap ml="വീട്ടിലെ ഒരു ആഴ്ച" en="One week in the house" x={780} w={1100} y={770} at={num(props.capAt, A + 0.4)} size={76} />
        <Danish x={1720} y={FLOOR} h={500} poses={posesOf(props.poses, [{ at: 0, pose: "presenting" }, { at: B, pose: "explaining" }])} />
      </AbsoluteFill>
    );
  }
  if (v === "shuffle") {
    const sw = ease(lin(t, A, A + 0.7));
    const sw2 = ease(lin(t, A + 0.9, A + 1.6));
    const xs = DAYS_ML.map((_, i) => HUD_X(i));
    const lift = DAYS_ML.map(() => 0);
    const swap = (a: number, b: number, p: number, up: number) => {
      const xa = HUD_X(a), xb = HUD_X(b);
      xs[a] = xa + (xb - xa) * p;
      xs[b] = xb + (xa - xb) * p;
      lift[a] = Math.sin(p * Math.PI) * up;
      lift[b] = -Math.sin(p * Math.PI) * up;
    };
    swap(0, 4, sw, 60);
    swap(2, 5, sw2, 50);
    const flip = lin(t, B, B + 0.45);
    return (
      <AbsoluteFill>
        <BgW />
        <HudW xs={xs} lift={lift} y={110} />
        <Sfx at={A} src={S("whoosh")} vol={0.3} />
        <Sfx at={A + 0.9} src={S("whoosh")} vol={0.3} />
        <Eye x={560} y={520} w={480} at={0.15} look={Math.sin(t * 2.2)} />
        <div style={{ position: "absolute", left: 1150 - 210, top: 390, width: 420, height: 260, borderRadius: 30, background: flip > 0.5 ? `linear-gradient(160deg, ${GOLD_HI}, ${GOLD})` : DEEP, border: `8px solid ${flip > 0.5 ? "#fff" : GOLD}`, transform: `scale(${popIn(t, B - 0.3, 0.3)}) scaleX(${Math.abs(1 - 2 * flip)}) rotate(${Math.sin(t * 2) * 3}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.55), 0 0 60px rgba(245,194,75,0.4)", textAlign: "center", boxSizing: "border-box" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 104, lineHeight: "160px", letterSpacing: "0.06em", color: flip > 0.5 ? DEEP : GOLD }}>{flip > 0.5 ? "TWIST" : "?"}</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 50, lineHeight: 1, color: DEEP, opacity: flip > 0.5 ? 1 : 0 }}>ട്വിസ്റ്റ്</div>
        </div>
        <Sfx at={B} src={S("sting")} vol={0.35} />
        <Cap ml="ഗെയിമിനനുസരിച്ച് മാറ്റങ്ങൾ വരാം" en="Things can change with the game" x={800} w={1300} y={800} at={num(props.capAt, A + 0.3)} size={70} />
        <Danish x={1700} y={FLOOR} h={520} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "confident" }])} />
      </AbsoluteFill>
    );
  }
  // loop
  const day = Math.floor(t * 7) % 7;
  const wk = Math.min(15, 1 + Math.floor(lin(t, A, A + num(props.len, 3)) * 14.99));
  const ring = ["🗳️", "🎯", "🔒", "🎤", "📱", "🚪", "🃏", "🎉"];
  const left = Math.max(5, 21 - wk);
  const cx = 560, cy = 520, R = 240;
  return (
    <AbsoluteFill>
      <BgW />
      <HudW on={[day]} at={-1} />
      <div style={{ position: "absolute", left: cx - 300, top: cy - 300, width: 600, height: 600, transform: `rotate(${t * 70}deg)` }}>
        {ring.map((ic, i) => {
          const a = (i / ring.length) * 6.283;
          return <div key={i} style={{ position: "absolute", left: 300 + Math.cos(a) * R - 60, top: 300 + Math.sin(a) * R - 60, width: 120, height: 120, borderRadius: 60, background: DEEP, border: `5px solid ${GOLD}`, fontSize: 64, lineHeight: "110px", textAlign: "center", transform: `rotate(${-t * 70}deg)`, boxSizing: "border-box", boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }}>{ic}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: cx - 180, top: cy - 140, width: 360, textAlign: "center", zIndex: 4 }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 60, color: CREAM, lineHeight: 1 }}>ആഴ്ച</div>
        <div style={{ ...big(200), WebkitTextStroke: "8px #0B0507" }}>{wk}</div>
      </div>
      <div style={{ position: "absolute", left: 960, top: 330, width: 540, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.2em", color: GOLD }}>WEEK 1 → 15</div>
      <div style={{ position: "absolute", left: 960, top: 390, width: 540, height: 44, borderRadius: 22, background: "rgba(10,3,5,0.7)", border: `3px solid ${GOLD}`, overflow: "hidden", boxSizing: "border-box" }}>
        <div style={{ width: `${(wk / 15) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${RED}, ${GOLD})` }} />
      </div>
      <Chip ml={`👥 ${left}`} en="in the house" x={1230} y={540} at={0.3} size={64} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={i} at={A + i * 0.4} src={S("tick")} vol={0.22} />)}
      <Cap ml="ഗെയിം മുന്നോട്ട്" en="The game moves on" x={1200} w={640} y={690} at={num(props.capAt, 0.5)} size={72} />
      <Danish x={1730} y={FLOOR} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A + 1.5, pose: "confident" }])} />
    </AbsoluteFill>
  );
};

// ═══ generic photo shot: photo(s) + day tracker + one effect ═════════════
const BbwPhoto: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photos = (props.photos as PhotoSpec[]) ?? [];
  const days = props.days as number[] | undefined;
  const fx = props.fx as string | undefined;
  const A = num(props.fxAt, 0.8);
  const chips = (props.chips as Item[]) ?? [];
  const title = props.title as { ml: string; en?: string; at?: number; y?: number; x?: number; w?: number; size?: number; color?: string } | undefined;
  const d = (props.danish as Partial<MSpec>) ?? {};
  const tone = (props.tone as Tone) ?? "red";
  const first = photos[0];
  const DEF = { x: 780, y: days ? 480 : 440, w: 1040, h: 585 };
  const fxX = first?.x ?? DEF.x, fxY = first?.y ?? DEF.y, fxW = first?.w ?? DEF.w, fxH = first?.h ?? DEF.h;
  const riseAt = num(props.riseAt, 0.1);
  const rise = fx === "spot" ? 1 - out(lin(t, riseAt, riseAt + 0.8)) : 0;
  const pre = props.pre as { ml: string; en?: string } | undefined;
  const chipX = num(props.chipsX, 1090);
  return (
    <AbsoluteFill>
      <BgW tone={tone} beams={fx === "spot" ? 1.8 : 1} />
      {days && <HudW on={days} at={num(props.dayAt, 0.15)} />}
      {days && <Sfx at={num(props.dayAt, 0.15)} src={S("ping")} vol={0.35} />}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${rise * 800}px)` }}>
        {photos.map((p, i) => (
          <Frame key={i} x={p.x ?? DEF.x} y={p.y ?? DEF.y} w={p.w ?? DEF.w} h={p.h ?? DEF.h} rot={p.rot ?? 0} at={p.at ?? 0.1 + i * 0.5} src={U(p.k)} pos={p.pos ?? "50% 35%"} border={GOLD} kb={lin(t, p.at ?? 0, dur)} glow={fx === "spot" ? "rgba(255,220,130,0.75)" : "rgba(255,90,60,0.4)"} />
        ))}
      </div>
      {photos.slice(1).map((p, i) => <Sfx key={i} at={p.at ?? 0.6} src={S("pop")} vol={0.3} />)}
      {fx === "bars" && (
        <>
          <Bars x={fxX} y={fxY} w={fxW + 30} h={fxH + 40} at={A} n={11} />
          <Sfx at={A + 0.28} src={S("lock")} vol={0.5} />
          <Sfx at={A + 0.3} src={S("thud")} vol={0.4} />
        </>
      )}
      {fx === "hearts" && <RainW at={A} kind="hearts" n={30} area={[fxX - fxW / 2, fxX + fxW / 2, 120, 900]} />}
      {fx === "hearts" && <Sfx at={A} src={S("chime")} vol={0.35} />}
      {fx === "confetti" && <RainW at={A} kind="confetti" n={90} />}
      {fx === "confetti" && <Sfx at={A} src={S("firecracker")} vol={0.25} />}
      {fx === "spot" && (
        <>
          <RainW at={A} kind="sparks" n={40} area={[fxX - fxW / 2 - 60, fxX + fxW / 2 + 60, 100, 820]} />
          <Sfx at={riseAt + 0.1} src={S("crowd")} vol={0.45} />
          <Sfx at={riseAt} src={S("rise")} vol={0.3} />
        </>
      )}
      {fx === "card" && (() => {
        const fl = lin(t, A, A + 0.5);
        const kx = fxX + fxW / 2 + 40, ky = fxY + 40;
        return (
          <>
            <div style={{ position: "absolute", left: kx - 120, top: ky - 165, width: 240, height: 330, borderRadius: 24, background: fl > 0.5 ? CREAM : DEEP, border: `7px solid ${GOLD}`, transform: `scale(${popIn(t, A - 0.3, 0.3)}) scaleX(${Math.abs(1 - 2 * fl)}) rotate(${8 + Math.sin(t * 2) * 4}deg)`, boxShadow: "0 22px 44px rgba(0,0,0,0.6), 0 0 50px rgba(245,194,75,0.5)", textAlign: "center", zIndex: 5, boxSizing: "border-box" }}>
              <div style={{ fontSize: 140, lineHeight: "220px" }}>{fl > 0.5 ? "🃏" : ""}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.08em", color: RED, opacity: fl > 0.5 ? 1 : 0 }}>WILD CARD</div>
            </div>
            <Sfx at={A} src={S("page")} vol={0.4} />
            <Sfx at={A + 0.4} src={S("chime")} vol={0.35} />
            {t > A + 0.4 && <RainW at={A + 0.4} kind="sparks" n={22} area={[kx - 200, kx + 200, ky - 240, ky + 240]} />}
          </>
        );
      })()}
      {chips.map((c, i) => {
        const y = num(props.chipsY, 300) + i * 200;
        return (
          <React.Fragment key={i}>
            <Badge icon={c.icon} x={chipX} y={y} d={150} at={c.at} pulse />
            <div style={{ position: "absolute", left: chipX + 96, width: 380, top: y - 50, transform: `scale(${popIn(t, c.at + 0.12, 0.3)})`, transformOrigin: "0% 50%", zIndex: 4 }}>
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: CREAM, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill" }}>{c.ml}</div>
              {c.en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 26, letterSpacing: "0.12em", color: GOLD }}>{c.en.toUpperCase()}</div>}
            </div>
            <Sfx at={c.at} src={S("pop")} vol={0.32} />
          </React.Fragment>
        );
      })}
      {pre && t < riseAt + 0.3 && (
        <div style={{ opacity: 1 - lin(t, riseAt, riseAt + 0.3), transform: `translateY(${-lin(t, riseAt, riseAt + 0.3) * 200}px)` }}>
          <Cap ml={pre.ml} en={pre.en} x={780} w={1200} y={380} at={0.15} size={150} color={GOLD} />
        </div>
      )}
      {title && <Cap ml={title.ml} en={title.en} x={title.x ?? fxX} w={title.w ?? 1200} y={title.y ?? 820} at={title.at ?? 0.5} size={title.size ?? 76} color={title.color ?? CREAM} />}
      {props.jack ? <Jack x={230} y={FLOOR} h={480} poses={posesOf((props.jack as { poses?: unknown }).poses, [{ at: 0, pose: "neutral" }])} /> : null}
      <Danish x={d.x ?? DX} y={FLOOR} h={d.h ?? 520} flip={d.flip} enter={d.enter} poses={posesOf(d.poses, [{ at: 0, pose: "explaining" }])} />
    </AbsoluteFill>
  );
};

// ═══ tasks: solo vs group / perks ════════════════════════════════════════
const BbwTask: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "soloGroup";
  const A = num(props.at, 0.5);
  const B = num(props.at2, 2.0);
  const C = num(props.at3, 3.2);
  if (v === "soloGroup") {
    const tilt = Math.sin(t * 2.6) * 7;
    const pull = Math.sin(t * 2.2) * 34 + Math.sin(t * 5.1) * 8;
    const gIn = popIn(t, B, 0.4);
    const PW = 700, PH = 480, PY = 250;
    const panel = (x: number, s: number): React.CSSProperties => ({ position: "absolute", left: x, top: PY, width: PW, height: PH, borderRadius: 34, background: "rgba(10,3,5,0.5)", border: `4px solid rgba(245,194,75,0.5)`, transform: `scale(${s})`, overflow: "hidden", boxSizing: "border-box" });
    return (
      <AbsoluteFill>
        <BgW />
        <HudW on={[1, 2, 3]} at={0} />
        <div style={panel(80, popIn(t, A, 0.4))}>
          <div style={{ position: "absolute", left: 120, top: 330, width: 460, height: 22, borderRadius: 11, background: GOLD, transform: `rotate(${tilt}deg)` }} />
          <div style={{ position: "absolute", left: 320, top: 342, width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderBottom: `110px solid ${RED}` }} />
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tilt * 9}px, ${Math.abs(tilt) * 1.2}px) rotate(${tilt}deg)`, transformOrigin: "350px 340px" }}>
            <Token i={9} x={350} y={232} d={190} />
          </div>
        </div>
        <Chip ml="വ്യക്തിഗതം" en="Solo" x={430} y={PY + PH + 60} at={A + 0.2} size={62} />
        <div style={panel(830, gIn)}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 258, height: 14, borderRadius: 7, background: "#C9A26A" }} />
          <div style={{ position: "absolute", left: 350 + pull * 0.6 - 8, top: 215, width: 16, height: 100, background: RED_HI, borderRadius: 6 }} />
          {[0, 1, 2].map((i) => <Token key={`r${i}`} i={[2, 12, 20][i]} x={80 + i * 96 + pull * 0.6} y={255 + Math.sin(t * 9 + i) * 5} d={118} ring={RED_HI} />)}
          {[0, 1, 2].map((i) => <Token key={`b${i}`} i={[6, 10, 13][i]} x={428 + i * 96 + pull * 0.6} y={255 + Math.cos(t * 9 + i) * 5} d={118} ring={BLUE} />)}
        </div>
        <Chip ml="ഗ്രൂപ്പ്" en="Group" x={1180} y={PY + PH + 60} at={B + 0.2} size={62} />
        <Sfx at={A} src={S("pop")} vol={0.3} />
        <Sfx at={B} src={S("whistle")} vol={0.3} />
        <Danish x={1740} y={FLOOR} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
      </AbsoluteFill>
    );
  }
  // perks
  const cx = 880, cy = 500;
  const sh = popIn(t, B, 0.5);
  return (
    <AbsoluteFill>
      <BgW tone="gold" />
      <HudW on={[1, 2, 3]} at={-1} />
      <Token i={9} x={cx} y={cy} d={320} at={0.1} ring={GOLD_HI} />
      <div style={{ position: "absolute", left: cx - 80, top: cy - 285, fontSize: 150, lineHeight: 1, transform: `scale(${popIn(t, A, 0.4)}) rotate(${-8 + Math.sin(t * 2.4) * 5}deg)`, zIndex: 5 }}>👑</div>
      <Chip ml="ക്യാപ്റ്റൻസി" en="Captaincy" x={cx - 480} y={cy - 60} at={A + 0.1} size={58} />
      {sh > 0 && <div style={{ position: "absolute", left: cx - 245, top: cy - 245, width: 490, height: 490, borderRadius: "50%", border: `10px solid rgba(140,220,255,0.95)`, background: "radial-gradient(circle, rgba(140,220,255,0.05) 55%, rgba(140,220,255,0.35))", boxShadow: "0 0 70px rgba(120,210,255,0.8)", transform: `scale(${sh * (1 + 0.03 * Math.sin(t * 5))})`, zIndex: 4, boxSizing: "border-box" }} />}
      <Badge icon="🛡️" x={cx + 225} y={cy + 150} d={150} at={B} />
      <Chip ml="ഇമ്യൂണിറ്റി" en="Immunity" x={cx + 480} y={cy - 60} at={B + 0.1} size={58} />
      {[0, 1, 2, 3].map((i) => {
        const st = C + i * 0.32;
        const lt = t - st;
        if (lt < 0 || lt > 1.1) return null;
        const a = [-2.6, -0.5, 2.7, 0.4][i];
        const r = lt < 0.28 ? 900 - (lt / 0.28) * 645 : 255 + (lt - 0.28) * 520;
        const bounced = lt >= 0.28;
        return <div key={i} style={{ position: "absolute", left: cx + Math.cos(a) * r - 50, top: cy + Math.sin(a) * r - 12 + (bounced ? (lt - 0.28) * (lt - 0.28) * 600 : 0), width: 100, height: 24, borderRadius: 12, background: RED_HI, transform: `rotate(${(a * 180) / Math.PI + (bounced ? lt * 500 : 180)}deg)`, opacity: 1 - lin(lt, 0.8, 1.1), zIndex: 6, boxShadow: "0 0 16px rgba(255,60,60,0.8)" }} />;
      })}
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={C + i * 0.32 + 0.28} src={S("ping")} vol={0.3} />)}
      <Sfx at={A} src={S("chime")} vol={0.4} />
      <Sfx at={B} src={S("rise")} vol={0.3} />
      <Cap ml="ജയിച്ചാൽ പ്രത്യേക ആനുകൂല്യം" en="Win a task, win a perk" x={cx} w={1300} y={850} at={num(props.capAt, C)} size={62} />
      <Jack x={220} y={FLOOR} h={470} poses={posesOf(props.jack, [{ at: 0, pose: "trying" }, { at: B, pose: "gaveup" }])} at={0.5} />
      <Danish x={1710} y={FLOOR} h={500} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A, pose: "celebrating" }, { at: B, pose: "confident" }])} />
    </AbsoluteFill>
  );
};

// ═══ jail: choose / sentence ═════════════════════════════════════════════
const BbwJail: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "choose";
  const A = num(props.at, 0.5);
  const B = num(props.at2, 2.2);
  const C = num(props.at3, 3.8);
  if (v === "choose") {
    const needle = 60 - 120 * Easing.out(Easing.bounce)(lin(t, A, A + 1.0));
    const walk = ease(lin(t, C, C + 1.0));
    const ids = [2, 6, 10, 13, 20];
    const TX = (i: number) => 760 + i * 150, TY = 280;
    const cellX = 1310, cellY = 700;
    return (
      <AbsoluteFill>
        <BgW />
        <HudW on={[4]} at={-1} />
        <svg width={520} height={300} viewBox="-130 -130 260 150" style={{ position: "absolute", left: 130, top: 190, transform: `scale(${popIn(t, 0.1, 0.4)})`, overflow: "visible" }}>
          <path d="M-110,0 A110,110 0 0 1 -55,-95" fill="none" stroke={RED_HI} strokeWidth={30} />
          <path d="M-55,-95 A110,110 0 0 1 55,-95" fill="none" stroke={GOLD} strokeWidth={30} />
          <path d="M55,-95 A110,110 0 0 1 110,0" fill="none" stroke={GREEN} strokeWidth={30} />
          <g transform={`rotate(${needle})`}>
            <path d="M-7,0 L0,-104 L7,0 Z" fill={CREAM} />
          </g>
          <circle r={14} fill={CREAM} />
        </svg>
        <Sfx at={A} src={S("thud")} vol={0.35} />
        <Chip ml="👎 മോശം പ്രകടനം" en="Worst performance" x={390} y={560} at={A + 0.6} size={56} bg="rgba(130,16,24,0.92)" />
        {ids.map((id, i) => <Token key={i} i={id} x={TX(i)} y={TY} d={136} at={B - 0.3 + i * 0.05} />)}
        <svg width={W} height={H} style={{ position: "absolute", zIndex: 3 }}>
          {ids.map((_, i) => {
            const p = out(lin(t, B + i * 0.1, B + i * 0.1 + 0.3));
            if (p <= 0 || t > C + 0.2) return null;
            const tx = i % 2 === 0 ? 800 : 1010, ty = 610;
            const sx = TX(i), sy = TY + 74;
            return <line key={i} x1={sx} y1={sy} x2={sx + (tx - sx) * p} y2={sy + (ty - sy) * p} stroke={RED_HI} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />;
          })}
        </svg>
        <Sfx at={B} src={S("arrow")} vol={0.3} />
        <div style={{ position: "absolute", left: cellX - 160, top: cellY - 180, width: 320, height: 360, borderRadius: 20, background: "#15090C", border: "8px solid #5B5F6B", opacity: lin(t, B, B + 0.3), zIndex: 1, boxSizing: "border-box" }} />
        <Token jack x={800 + walk * (cellX - 60 - 800)} y={700 - Math.abs(Math.sin(walk * 10)) * 14} d={190} at={B - 0.2} ring={RED_HI} z={2} />
        <Token i={12} x={1010 + walk * (cellX + 80 - 1010)} y={730 - Math.abs(Math.cos(walk * 10)) * 14} d={150} at={B - 0.15} ring={RED_HI} z={2} />
        <Bars x={cellX} y={cellY} w={330} h={370} at={C + 1.0} n={6} />
        <Sfx at={C + 1.3} src={S("lock")} vol={0.5} />
        <Chip ml="ഒന്നോ രണ്ടോ പേർ ജയിലിലേക്ക്" en="One or two go to jail" x={840} y={920} at={num(props.capAt, B + 0.4)} size={54} />
        <Danish x={1720} y={FLOOR} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
      </AbsoluteFill>
    );
  }
  // sentence
  const hand = lin(t, A, A + 1.6) * 720;
  const swing = Math.sin((t - B) * 3) * 14 * Math.max(0.3, 1 - (t - B) / 4);
  const keyDrop = out(lin(t, B, B + 0.5));
  const cx = 840;
  return (
    <AbsoluteFill>
      <BgW tone="blue" beams={0.4} />
      <HudW on={[4]} at={-1} />
      <div style={{ position: "absolute", left: cx - 300, top: 190, width: 600, height: 800, borderRadius: 26, background: "linear-gradient(180deg, #1C1418, #0B0709)", border: "10px solid #5B5F6B", boxShadow: "inset 0 0 80px rgba(0,0,0,0.8), 0 26px 50px rgba(0,0,0,0.6)", boxSizing: "border-box" }} />
      <Jack x={cx} y={975} h={600} poses={posesOf(props.jack, [{ at: 0, pose: "bored" }, { at: B + 0.4, pose: "trying" }])} enter="pop" at={0.05} />
      <Bars x={cx} y={590} w={620} h={820} at={0.25} n={8} />
      <Sfx at={0.55} src={S("lock")} vol={0.5} />
      <div style={{ position: "absolute", left: 180, top: 250, width: 230, height: 230, borderRadius: 115, background: CREAM, border: `10px solid ${GOLD}`, transform: `scale(${popIn(t, A - 0.2, 0.4)})`, boxShadow: "0 16px 30px rgba(0,0,0,0.5)", zIndex: 5, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 101, top: 24, width: 8, height: 81, background: DEEP, borderRadius: 4, transformOrigin: "50% 100%", transform: `rotate(${hand}deg)` }} />
        <div style={{ position: "absolute", left: 102, top: 52, width: 6, height: 53, background: RED, borderRadius: 3, transformOrigin: "50% 100%", transform: `rotate(${hand / 12}deg)` }} />
        <div style={{ position: "absolute", left: 95, top: 95, width: 20, height: 20, borderRadius: 10, background: DEEP }} />
      </div>
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={A + i * 0.3} src={S("tick")} vol={0.25} />)}
      <Chip ml="1 ദിവസം ജയിൽ" en="One day in jail" x={295} y={580} at={A + 0.3} size={56} />
      <div style={{ position: "absolute", left: 1330, top: 150, width: 6, height: 300 * keyDrop, background: "#C9A26A", transformOrigin: "50% 0%", transform: `rotate(${swing}deg)`, zIndex: 6, opacity: t > B ? 1 : 0 }}>
        <div style={{ position: "absolute", left: -62, bottom: -120, fontSize: 120, lineHeight: 1, transform: "rotate(40deg)" }}>🔑</div>
      </div>
      <Sfx at={B} src={S("ping")} vol={0.4} />
      <Chip ml="ജയിൽ ടാസ്ക്" en="Jail task" x={1340} y={690} at={B + 0.5} size={56} bg="rgba(20,90,50,0.92)" />
      {C < 0 && null}
      <Danish x={1720} y={FLOOR} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

// ═══ the audience ════════════════════════════════════════════════════════
const BbwAudience: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const A = num(props.at, 0.3);
  const B = num(props.at2, 1.4);
  const pull = ease(lin(t, A, A + 0.9));
  const tvW = W - pull * 1040, tvH = tvW * 0.5625;
  const tvY = 540 - pull * 220;
  const cx = 900;
  return (
    <AbsoluteFill>
      <BgW tone="blue" beams={0.3} />
      <AbsoluteFill style={{ background: `rgba(4,4,10,${0.5 * pull})` }} />
      <div style={{ position: "absolute", left: 960 - (960 - cx) * pull - tvW / 2, top: tvY - tvH / 2, width: tvW, height: tvH, borderRadius: 24 * pull, overflow: "hidden", border: `${14 * pull}px solid #111`, boxShadow: `0 0 ${120 * pull}px rgba(120,170,255,0.6)`, boxSizing: "border-box" }}>
        {has(U("mohanlal-2")) && <Img src={staticFile(U("mohanlal-2"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <div style={{ position: "absolute", left: cx - 60, top: tvY + tvH / 2, width: 120, height: 40 * pull, background: "#111" }} />
      <div style={{ position: "absolute", left: cx - 560, top: 800 + (1 - pull) * 700, width: 1120, height: 400, borderRadius: "70px 70px 30px 30px", background: "linear-gradient(180deg, #7A1420, #3B0710)", boxShadow: "0 -6px 0 rgba(255,255,255,0.08) inset" }} />
      {[0, 1, 2, 3].map((i) => {
        const x = cx - 390 + i * 260;
        const y = 690 + (1 - pull) * 700;
        const glow = 0.6 + 0.4 * Math.sin(t * 4 + i * 2);
        return (
          <div key={i} style={{ position: "absolute", left: x - 110, top: y, width: 220, height: 420 }}>
            <div style={{ position: "absolute", left: 50, top: 0, width: 120, height: 120, borderRadius: 60, background: "#140A10" }} />
            <div style={{ position: "absolute", left: 0, top: 110, width: 220, height: 300, borderRadius: "90px 90px 20px 20px", background: "#140A10" }} />
            <div style={{ position: "absolute", left: 76, top: 170 - (t > B ? Math.abs(Math.sin((t - B) * 5 + i)) * 26 : 0), width: 68, height: 116, borderRadius: 12, background: `rgba(160,210,255,${glow})`, border: "5px solid #222", boxShadow: `0 0 40px rgba(140,200,255,${glow})`, boxSizing: "border-box" }} />
          </div>
        );
      })}
      <Sfx at={A} src={S("whoosh")} vol={0.3} />
      <Stamp text="നിങ്ങൾ!" x={1500} y={230} at={B} rot={6} color={GOLD} size={104} ml />
      <Sfx at={B} src={S("impact")} vol={0.4} />
      <Cap ml="പ്രേക്ഷകരുടെ റോൾ" en="The audience's role" x={cx} w={1000} y={580} at={num(props.capAt, B + 0.3)} size={76} />
      <Danish x={1700} y={FLOOR} h={540} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

// ═══ voting: phone / bars ════════════════════════════════════════════════
const BbwVote: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "phone";
  const A = num(props.at, 1.2);
  const B = num(props.at2, 2.6);
  const C = num(props.at3, 4.0);
  if (v === "phone") {
    const tap = lin(t, A - 0.35, A);
    const fill = out(lin(t, A, A + 0.9));
    const rows = [{ jack: false, i: 12 }, { jack: false, i: 20 }, { jack: true, i: 0 }];
    const K = 0.88, PX = 300, PY = 172; // phone drawn 560×900, scaled
    return (
      <AbsoluteFill>
        <BgW tone="blue" />
        <HudW on={[5, 6]} at={-1} />
        <div style={{ position: "absolute", left: PX, top: PY, width: 560, height: 900, transform: `scale(${K})`, transformOrigin: "0 0" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: "#0B0B12", border: "12px solid #2A2A36", boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 70px rgba(100,160,255,0.35)", transform: `scale(${popIn(t, 0.1, 0.45)}) rotate(-2deg)`, overflow: "hidden", boxSizing: "border-box" }}>
            <div style={{ textAlign: "center", marginTop: 34, fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, letterSpacing: "0.12em", color: GOLD }}>VOTE</div>
            <div style={{ textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 36, color: CREAM }}>ആരെ സേവ് ചെയ്യണം?</div>
            {rows.map((r, n2) => {
              const sel = n2 === 0;
              const w = sel ? 60 + 230 * fill : 60 + [0, 60, 20][n2];
              return (
                <div key={n2} style={{ position: "absolute", left: 28, top: 190 + n2 * 215, width: 480, height: 190, borderRadius: 30, background: sel && t > A ? "rgba(45,190,108,0.22)" : "rgba(255,255,255,0.06)", border: `4px solid ${sel && t > A ? GREEN : "rgba(255,255,255,0.18)"}`, boxSizing: "border-box" }}>
                  <Token jack={r.jack} i={r.i} x={96} y={94} d={140} ring={sel && t > A ? GREEN : GOLD} />
                  <div style={{ position: "absolute", left: 190, top: 48, width: w, height: 30, borderRadius: 15, background: sel ? GREEN : "rgba(255,244,220,0.45)" }} />
                  <div style={{ position: "absolute", left: 190, top: 100, padding: "4px 26px", borderRadius: 24, background: sel && t > A ? GREEN : RED, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, color: "#fff", transform: `scale(${sel && t > A && t < A + 0.2 ? 0.88 : 1})` }}>{sel && t > A ? "SAVED ✓" : "VOTE"}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ position: "absolute", left: PX + (380 - tap * 110) * K, top: PY + (410 - tap * 150) * K, fontSize: 150, lineHeight: 1, zIndex: 6, transform: `rotate(-20deg) scale(${t > A && t < A + 0.15 ? 0.85 : 1})`, opacity: lin(t, A - 0.5, A - 0.3) * (1 - lin(t, A + 0.6, A + 0.9)) }}>👆</div>
        <Sfx at={A} src={S("blip")} vol={0.45} />
        <Sfx at={A + 0.15} src={S("chime")} vol={0.35} />
        {t > A && <RainW at={A} kind="hearts" n={18} area={[PX, PX + 520, 180, 700]} />}
        <Cap ml="വോട്ട് ചെയ്ത് സേവ് ചെയ്യാം" en="Vote to save your favourite" x={1190} w={640} y={380} at={num(props.capAt, A + 0.3)} size={76} />
        <Danish x={1700} y={FLOOR} h={480} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A, pose: "celebrating" }])} />
      </AbsoluteFill>
    );
  }
  // bars
  const target = [0.82, 0.66, 0.9, 0.2];
  const who = [{ i: 12 }, { i: 20 }, { i: 9 }, { jack: true, i: 0 }];
  const exit = ease(lin(t, C, C + 1.3));
  const BASE = 900, BX = (i: number) => 470 + i * 270;
  return (
    <AbsoluteFill>
      <BgW />
      <HudW on={[5, 6]} at={-1} />
      {target.map((h, i) => {
        const x = BX(i);
        const g = out(lin(t, A + i * 0.08, A + 1.4)) * h * (t < A + 1.4 ? 1 + 0.05 * Math.sin(t * 9 + i * 3) : 1);
        const H2 = 600 * g;
        const low = i === 3 && t > B;
        const gone = i === 3 ? exit : 0;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 85, top: BASE - H2, width: 170, height: H2, borderRadius: "20px 20px 0 0", background: low ? `linear-gradient(180deg, ${RED_HI}, #6A0E16)` : `linear-gradient(180deg, ${GREEN}, #0E5A32)`, boxShadow: low ? "0 0 50px rgba(255,60,60,0.8)" : undefined, opacity: 1 - 0.6 * gone }} />
            <div style={{ position: "absolute", left: x - 85, top: BASE - H2 + 14, width: 170, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 42, color: "#fff", opacity: H2 > 80 ? 1 : 0 }}>{Math.round(g * 40)}%</div>
            {gone < 0.02 && <Token jack={(who[i] as { jack?: boolean }).jack} i={who[i].i} x={x} y={BASE - H2 - 84} d={150} at={0.1 + i * 0.06} ring={low ? RED_HI : GOLD} />}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 300, width: 1150, top: BASE, height: 8, background: GOLD }} />
      <Sfx at={A} src={S("rise")} vol={0.35} />
      <Chip ml="കുറവ് വോട്ട്" en="Fewest votes" x={BX(3)} y={560} at={B} size={52} bg="rgba(130,16,24,0.95)" />
      <Sfx at={B} src={S("siren")} vol={0.25} />
      {t > C && (
        <>
          <div style={{ position: "absolute", left: BX(3) - exit * (BX(3) + 260), top: 0, zIndex: 6 }}>
            <Jack x={0} y={FLOOR} h={470} poses={posesOf(props.jack, [{ at: C, pose: "gaveup" }])} enter="none" at={0} flip />
            <div style={{ position: "absolute", left: -210, top: FLOOR - 150, fontSize: 130, lineHeight: 1 }}>🧳</div>
          </div>
          <Stamp text="പുറത്ത്!" x={BX(3) + 20} y={380} at={C + 0.5} color={RED_HI} size={92} ml />
          <Sfx at={C + 0.5} src={S("stamp")} vol={0.45} />
        </>
      )}
      <Danish x={1710} y={FLOOR} h={500} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

// ═══ recap: the week as one line ═════════════════════════════════════════
const BbwRecap: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const A = num(props.at, 0.3);
  const step = num(props.step, 0.22);
  const steps = [
    { ic: "🗳️", ml: "നോമിനേഷൻ" },
    { ic: "🎯", ml: "ടാസ്ക്" },
    { ic: "🔒", ml: "ജയിൽ" },
    { ic: "🎤", ml: "വീക്കെൻഡ്" },
    { ic: "📱", ml: "വോട്ട്" },
    { ic: "🚪", ml: "എവിക്ഷൻ" },
  ];
  const X = (i: number) => 190 + i * 215, Y = 400;
  const endAt = A + 6 * step + 0.1;
  const loop = lin(t, endAt, endAt + 0.6);
  return (
    <AbsoluteFill>
      <BgW tone="gold" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {steps.slice(0, 5).map((_, i) => (
          <line key={i} x1={X(i) + 88} y1={Y} x2={X(i) + 88 + 24 * lin(t, A + (i + 1) * step - 0.1, A + (i + 1) * step)} y2={Y} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
        ))}
        {/* back to Monday */}
        <path d={`M${X(5)},${Y + 150} Q${X(5)},${Y + 290} ${X(5) - 160},${Y + 290} L${X(0) + 160},${Y + 290} Q${X(0)},${Y + 290} ${X(0)},${Y + 160}`} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray="6 22" strokeLinecap="round" pathLength={1} strokeDashoffset={0} opacity={loop} />
        <path d={`M${X(0) - 22},${Y + 190} L${X(0)},${Y + 156} L${X(0) + 22},${Y + 190}`} fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={loop} />
      </svg>
      {steps.map((s, i) => {
        const at = A + i * step;
        return (
          <React.Fragment key={i}>
            <Badge icon={s.ic} x={X(i)} y={Y} d={160} at={at} />
            <div style={{ position: "absolute", left: X(i) - 110, width: 220, top: Y + 86, textAlign: "center", whiteSpace: "nowrap", fontFamily: fonts.ml, fontWeight: 800, fontSize: 34, color: CREAM, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill", transform: `scale(${popIn(t, at + 0.1, 0.3)})`, zIndex: 4 }}>{s.ml}</div>
            <Sfx at={at} src={S("pop")} vol={0.28} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: X(2) + 107 - 300, width: 600, top: Y + 252, textAlign: "center", whiteSpace: "nowrap", transform: `scale(${popIn(t, endAt, 0.4)})`, zIndex: 4 }}>
        <span style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 56, color: GOLD, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill", background: "rgba(40,20,4,0.9)", padding: "4px 26px", borderRadius: 30 }}>↻ ഓരോ ആഴ്ചയും</span>
      </div>
      <div style={{ position: "absolute", left: 1470 - 130, top: Y - 150, width: 260, textAlign: "center", transform: `scale(${popIn(t, endAt + 0.25, 0.45)})`, zIndex: 4 }}>
        <div style={{ fontSize: 190, lineHeight: 1, filter: "drop-shadow(0 0 30px rgba(245,194,75,0.9))" }}>🏆</div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 46, color: CREAM, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill" }}>വിജയി</div>
      </div>
      <Sfx at={endAt + 0.25} src={S("chime")} vol={0.4} />
      <Cap ml="ഇതാണ് Bigg Boss-ന്റെ വർക്കിംഗ്" en="That's how Bigg Boss works" x={760} w={1300} y={830} at={endAt + 0.4} size={72} />
      <Danish x={1750} y={FLOOR} h={460} poses={posesOf(props.poses, [{ at: 0, pose: "confident" }, { at: endAt + 0.25, pose: "celebrating" }])} />
    </AbsoluteFill>
  );
};

// ═══ outro: comment ask, then subscribe (voiced by the separate YouTube clip) ═
const BbwOutro: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const Q = num(props.commentAt, 0.2); // "who will win this season?"
  const CM = num(props.chipAt, 3.4); // "comment"
  const SUB = num(props.subAt, 5.2); // "for more like this…"
  const BTN = num(props.btnAt, 8.4); // "…subscribe"
  const away = ease(lin(t, SUB - 0.1, SUB + 0.4));
  const alive = new Array(21).fill(0).map((_, i) => i).filter((i) => !EVICTED.includes(i));
  const logo = popIn(t, SUB + 0.15, 0.5);
  const btn = popIn(t, BTN, 0.4);
  const press = t > BTN + 0.9 && t < BTN + 1.1 ? 0.92 : 1;
  const done = t > BTN + 1.0;
  const bell = t > BTN + 1.0 ? Math.sin((t - BTN - 1.0) * 26) * 18 * Math.max(0, 1 - (t - BTN - 1.0) / 0.9) : 0;
  const cur = lin(t, BTN + 0.4, BTN + 0.9);
  return (
    <AbsoluteFill>
      <BgW tone="gold" beams={1.2} />
      {/* beat 1: the question + faces */}
      {away < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - away, transform: `translateY(${-away * 160}px) scale(${1 - 0.1 * away})` }}>
          {alive.map((i, n) => {
            const x = 150 + (n % 7) * 190 + (n >= 7 ? 95 : 0);
            const y = n < 7 ? 130 : 905;
            return <Token key={i} i={i} x={x + Math.sin(t * 1.2 + n) * 6} y={y + Math.cos(t * 1.5 + n * 2) * 8} d={150} at={Q + 0.1 + n * 0.05} />;
          })}
          <div style={{ position: "absolute", left: 130, top: 232 + (1 - Math.min(1, popIn(t, Q, 0.45))) * 200, width: 1250, borderRadius: "50px 50px 50px 10px", background: CREAM, padding: "30px 44px 34px", boxShadow: "0 26px 50px rgba(0,0,0,0.55)", opacity: lin(t, Q, Q + 0.2), boxSizing: "border-box", zIndex: 6 }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 104, lineHeight: 1.2, color: DEEP }}>ഈ സീസൺ ആര് കപ്പടിക്കും? 🏆</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.08em", color: RED }}>WHO WILL WIN THIS SEASON?</div>
          </div>
          <Chip ml="👇 കമന്റ് ചെയ്യൂ" en="Comment below" x={750} y={715} at={CM} size={76} bg="rgba(130,16,24,0.95)" />
          {[0, 1, 2, 3].map((i) => {
            const st = CM + 0.25 + i * 0.22;
            const s = popIn(t, st, 0.35);
            if (s <= 0) return null;
            return <div key={i} style={{ position: "absolute", left: [1130, 1270, 290, 150][i], top: [640, 720, 640, 720][i] - (t - st) * 14, fontSize: 96, lineHeight: 1, transform: `scale(${s}) rotate(${[-8, 10, 8, -12][i]}deg)`, zIndex: 6 }}>💬</div>;
          })}
          <Sfx at={Q} src={S("blip")} vol={0.4} />
          <Sfx at={CM} src={S("pop")} vol={0.4} />
        </div>
      )}
      {/* beat 2: channel logo + subscribe */}
      {t > SUB && (
        <>
          <div style={{ position: "absolute", left: 800 - 420, top: 400 - 420, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,210,120,0.4), transparent 66%)", opacity: Math.min(1, logo), transform: `scale(${1 + 0.05 * Math.sin(t * 2.4)})` }} />
          <div style={{ position: "absolute", left: 800 - 290, top: 360 - 290, width: 580, height: 580, borderRadius: 56, overflow: "hidden", border: `8px solid ${GOLD}`, boxShadow: "0 26px 50px rgba(0,0,0,0.6), 0 0 90px rgba(245,194,75,0.5)", transform: `scale(${logo})`, boxSizing: "border-box", background: "#000" }}>
            <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <Sfx at={SUB + 0.15} src={S("sting")} vol={0.35} />
          <div style={{ position: "absolute", left: 800 - 420, top: 730, width: 840, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `scale(${btn * press})`, zIndex: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 56px", borderRadius: 70, background: done ? "#2B2B2B" : "#FF0000", border: "5px solid #fff", boxShadow: done ? "0 14px 30px rgba(0,0,0,0.5)" : "0 14px 30px rgba(0,0,0,0.5), 0 0 60px rgba(255,0,0,0.6)" }}>
              <svg width={84} height={60} viewBox="0 0 84 60">
                <rect width={84} height={60} rx={16} fill={done ? "#FF0000" : "#fff"} />
                <path d="M33,16 L57,30 L33,44 Z" fill={done ? "#fff" : "#FF0000"} />
              </svg>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 76, lineHeight: 1, color: "#fff", letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{done ? "Subscribed ✓" : "Subscribe"}</div>
            </div>
            <div style={{ fontSize: 100, lineHeight: 1, transform: `rotate(${bell}deg)`, transformOrigin: "50% 10%" }}>🔔</div>
          </div>
          {t > BTN + 0.4 && t < BTN + 1.6 && <div style={{ position: "absolute", left: 1000 - cur * 150, top: 960 - cur * 130, fontSize: 110, lineHeight: 1, zIndex: 7, transform: `rotate(-20deg) scale(${press})`, opacity: 1 - lin(t, BTN + 1.3, BTN + 1.6) }}>👆</div>}
          <Sfx at={BTN} src={S("pop")} vol={0.4} />
          <Sfx at={BTN + 1.0} src={S("chime")} vol={0.45} />
          {done && <RainW at={BTN + 1.0} kind="confetti" n={70} />}
        </>
      )}
      <Danish x={1650} y={FLOOR} h={600} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: CM, pose: "pointing" }, { at: SUB + 0.15, pose: "confident" }, { at: BTN + 1.0, pose: "outro" }])} />
    </AbsoluteFill>
  );
};

export const BIGGBOSS_WIDE_SCENES = {
  bbwHook: BbwHook,
  bbwLogo: BbwLogo,
  bbwIndia: BbwIndia,
  bbwHouse: BbwHouse,
  bbwBeats: BbwBeats,
  bbwTrophy: BbwTrophy,
  bbwCounter: BbwCounter,
  bbwCast: BbwCast,
  bbwWeek: BbwWeek,
  bbwPhoto: BbwPhoto,
  bbwTask: BbwTask,
  bbwJail: BbwJail,
  bbwAudience: BbwAudience,
  bbwVote: BbwVote,
  bbwRecap: BbwRecap,
  bbwOutro: BbwOutro,
};
