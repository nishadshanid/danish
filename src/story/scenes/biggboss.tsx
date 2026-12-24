import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { Mascot, type AnyPose } from "../../characters/Mascot";
import { fonts } from "../../theme";
import { Particles, ramp, useT } from "../../world25/Stage";
import { Frame, has, lin, popIn, rnd, Sfx } from "./ronaldo";
import { IndiaMap } from "./sanju";
import type { SceneProps } from "./index";

/* "How Bigg Boss Malayalam works" (bigg-boss). The user's photos are in public/bb/ (kept as sent); converted /
   upscaled PNG copies with tidy names are in public/bb/up/ and are what the scenes load. Danish presents; Jack is
   the example contestant the rules happen to (nominated → jail → voted out). Text stays inside the Shorts/Reels
   safe zones: y 220–1440, nothing text-bearing within 160 px of the right edge. */

export const GOLD = "#F5C24B";
export const GOLD_HI = "#FFE7A0";
export const CREAM = "#FFF4DC";
export const INK = "#0B0507";
export const RED = "#C4161F";
export const RED_HI = "#FF4B4B";
export const DEEP = "#3B0710";
export const GREEN = "#2DBE6C";
export const BLUE = "#3E8BFF";
const DANISH_GLOW = "rgba(255,190,40,0.8)";
const JACK_GLOW = "rgba(230,70,60,0.75)";

export const U = (k: string) => `bb/up/${k}.png`;
export const S = (n: string) => `audio/sfx/${n}.wav`;
export const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
export const arr = (v: unknown, d: number[]) => (Array.isArray(v) ? (v as number[]) : d);
export const ease = Easing.inOut(Easing.cubic);
export const out = Easing.out(Easing.cubic);

export type MSpec = { pose?: AnyPose; poses?: { at: number; pose: AnyPose }[]; x: number; y: number; h: number; flip?: boolean; enter?: "pop" | "drop" | "slideL" | "slideR" | "rise" | "none"; at?: number; exitAt?: number };
export const Danish: React.FC<MSpec> = (m) => <Mascot who="danish" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideR"} enterAt={m.at ?? 0.1} exitAt={m.exitAt} glow={DANISH_GLOW} />;
export const Jack: React.FC<MSpec> = (m) => <Mascot who="jack" pose={m.pose} poses={m.poses} x={m.x} y={m.y} h={m.h} flip={m.flip} enter={m.enter ?? "slideL"} enterAt={m.at ?? 0.1} exitAt={m.exitAt} glow={JACK_GLOW} bob={0.6} />;
export const posesOf = (v: unknown, d: { at: number; pose: AnyPose }[]) => (Array.isArray(v) ? (v as { at: number; pose: AnyPose }[]) : d);

// ─── set dressing ────────────────────────────────────────────────────────
export const TONES = { red: ["#5A0A14", "#1C0509"], gold: ["#6A4A0C", "#1C1005"], green: ["#0E4A3A", "#06140F"], blue: ["#10306A", "#070A1C"] } as const;
export type Tone = keyof typeof TONES;

/** Studio night: radial colour wash, two sweeping stage beams, rising gold embers, floor glow. */
const Bg: React.FC<{ tone?: Tone; beams?: number }> = ({ tone = "red", beams = 1 }) => {
  const t = useT();
  const [a, b] = TONES[tone];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 34%, ${a} 0%, ${b} 62%, ${INK} 100%)`, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.12 }}>
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} d={`M${-200 + i * 190},1920 L${540 + (i - 4) * 40},${760} `} stroke={GOLD} strokeWidth={2} />
        ))}
        {new Array(7).fill(0).map((_, i) => (
          <ellipse key={`e${i}`} cx={540} cy={1920} rx={200 + i * 190} ry={60 + i * 62} fill="none" stroke={GOLD} strokeWidth={2} />
        ))}
      </svg>
      {beams > 0 &&
        [0, 1].map((i) => {
          const ang = (i ? -1 : 1) * (18 + Math.sin(t * 0.7 + i * 2.1) * 14);
          return <div key={i} style={{ position: "absolute", left: i ? 760 : 60, top: -260, width: 260, height: 2300, transformOrigin: "50% 0%", transform: `rotate(${ang}deg)`, background: `linear-gradient(180deg, rgba(255,220,150,${0.2 * beams}), rgba(255,200,120,0))`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)", mixBlendMode: "screen" }} />;
        })}
      <div style={{ position: "absolute", left: -200, right: -200, bottom: -260, height: 620, background: `radial-gradient(50% 50% at 50% 50%, rgba(245,194,75,0.26), rgba(245,194,75,0))` }} />
      <Particles count={46} color="255,200,110" size={[2, 5]} speed={0.8} seed="bb" glow rise />
    </AbsoluteFill>
  );
};

/** Our own drawn camera-eye (not the show's logo): gold almond, lens iris, blinks now and then. */
export const Eye: React.FC<{ x: number; y: number; w: number; at?: number; look?: number; open?: number }> = ({ x, y, w, at = 0, look = 0, open }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  const ph = (t + x * 0.013) % 3.1;
  const blink = open ?? (ph < 0.16 ? Math.abs(ph - 0.08) / 0.08 : 1);
  return (
    <svg width={w} height={w * 0.7} viewBox="-110 -77 220 154" style={{ position: "absolute", left: x - w / 2, top: y - w * 0.35, overflow: "visible", transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.5), filter: "drop-shadow(0 0 22px rgba(245,194,75,0.55))" }}>
      <path d="M-104,0 Q0,-82 104,0 Q0,82 -104,0 Z" fill={INK} stroke={GOLD} strokeWidth={9} strokeLinejoin="round" />
      <g transform={`scale(1 ${Math.max(0.06, blink)})`}>
        <circle cx={look * 18} r={40} fill="#1A0A0C" stroke={GOLD_HI} strokeWidth={5} />
        <circle cx={look * 18} r={25} fill={RED} />
        <circle cx={look * 18} r={12} fill={INK} />
        <circle cx={look * 18 - 9} cy={-10} r={6} fill="#fff" opacity={0.9} />
      </g>
    </svg>
  );
};

/** Caption: Malayalam line + small English line, centred, inside the safe zone. */
export const Cap: React.FC<{ ml: string; en?: string; y?: number; at?: number; size?: number; color?: string; x?: number; w?: number }> = ({ ml, en, y = 1250, at = 0, size = 66, color = CREAM, x = 530, w = 780 }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: x - w / 2, width: w, textAlign: "center", transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), zIndex: 5 }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.18, color, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(26, size * 0.42), letterSpacing: "0.14em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.9)", marginTop: 2 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Gold round badge with an emoji icon. */
export const Badge: React.FC<{ icon: string; x: number; y: number; d: number; at?: number; ring?: string; spin?: boolean; shake?: boolean; pulse?: boolean; bg?: string }> = ({ icon, x, y, d, at = 0, ring = GOLD, spin, shake, pulse, bg }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  const lt = t - at;
  const sh = shake ? Math.sin(lt * 34) * 5 * Math.max(0.25, 1 - lt / 1.2) : 0;
  const pu = pulse ? 1 + 0.08 * Math.sin(lt * 7) : 1;
  return (
    <div style={{ position: "absolute", left: x - d / 2 + sh, top: y - d / 2, width: d, height: d, transform: `scale(${s * pu})`, zIndex: 3 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: bg ?? `radial-gradient(circle at 35% 30%, #5A1420, ${DEEP} 70%)`, border: `${Math.max(5, d * 0.045)}px solid ${ring}`, boxShadow: `0 14px 30px rgba(0,0,0,0.55), 0 0 44px ${ring}66` }} />
      {spin && <div style={{ position: "absolute", inset: -d * 0.07, borderRadius: "50%", border: `${Math.max(4, d * 0.03)}px dashed ${GOLD_HI}`, opacity: 0.7, transform: `rotate(${lt * 60}deg)` }} />}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: d * 0.52, lineHeight: 1 }}>{icon}</div>
    </div>
  );
};

/** Small label chip (icon + Malayalam + English). */
export const Chip: React.FC<{ ml: string; en?: string; x: number; y: number; at?: number; size?: number; color?: string; bg?: string }> = ({ ml, en, x, y, at = 0, size = 46, color = CREAM, bg = "rgba(20,6,10,0.86)" }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, zIndex: 4, whiteSpace: "nowrap", textAlign: "center", padding: `${size * 0.16}px ${size * 0.5}px`, borderRadius: size * 0.6, background: bg, border: `3px solid ${GOLD}`, boxShadow: "0 10px 22px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.15, color }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(20, size * 0.46), letterSpacing: "0.12em", color: GOLD, lineHeight: 1.1 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Rubber stamp. */
export const Stamp: React.FC<{ text: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number; ml?: boolean }> = ({ text, x, y, at, rot = -9, color = RED_HI, size = 84, ml }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.16);
  const sc = 2.3 - 1.3 * out(p);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, p * 2), zIndex: 6, whiteSpace: "nowrap", border: `8px solid ${color}`, borderRadius: 18, padding: "2px 26px", background: "rgba(20,6,8,0.78)", boxShadow: `0 0 36px ${color}77`, fontFamily: ml ? fonts.ml : fonts.latin, fontWeight: 800, fontSize: size, letterSpacing: ml ? 0 : "0.06em", color, lineHeight: 1.2 }}>
      {text}
    </div>
  );
};

// ─── week tracker ────────────────────────────────────────────────────────
export const DAYS_ML = ["തിങ്കൾ", "ചൊവ്വ", "ബുധൻ", "വ്യാഴം", "വെള്ളി", "ശനി", "ഞായർ"];
export const DAYS_EN = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const HUD_X = (i: number) => 64 + i * 122;

/** MON–SUN strip at the top; `on` days light up at `at`. `unroll` pops the chips in one by one. */
const WeekHud: React.FC<{ on?: number[]; at?: number; unroll?: number; y?: number; xs?: number[]; lift?: number[] }> = ({ on = [], at = 0.2, unroll, y = 236, xs, lift }) => {
  const t = useT();
  return (
    <>
      {DAYS_ML.map((d, i) => {
        const inn = unroll === undefined ? 1 : popIn(t, unroll + i * 0.09, 0.3);
        if (inn <= 0) return null;
        const lit = on.includes(i) ? popIn(t, at + on.indexOf(i) * 0.12, 0.35) : 0;
        const l = Math.min(1, lit);
        return (
          <div key={i} style={{ position: "absolute", left: xs ? xs[i] : HUD_X(i), top: y - (lift ? lift[i] : 0) - 10 * l, width: 112, height: 96, borderRadius: 20, transform: `scale(${inn * (1 + 0.1 * lit)})`, background: l > 0.5 ? `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})` : "rgba(40,8,14,0.82)", border: `3px solid ${l > 0.5 ? "#fff" : "rgba(245,194,75,0.55)"}`, boxShadow: l > 0.5 ? `0 0 34px ${GOLD}, 0 8px 18px rgba(0,0,0,0.5)` : "0 8px 18px rgba(0,0,0,0.45)", textAlign: "center", zIndex: 5 }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 30, lineHeight: 1, marginTop: 20, color: l > 0.5 ? INK : "rgba(255,244,220,0.75)" }}>{d}</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 19, letterSpacing: "0.12em", marginTop: 8, color: l > 0.5 ? DEEP : "rgba(245,194,75,0.7)" }}>{DAYS_EN[i]}</div>
          </div>
        );
      })}
    </>
  );
};

// ─── contestants: face tiles cut from the Season 8 poster ────────────────
/** tile i (0..20) of the 405×720 poster: 3 rows × 7 */
const TILE_DY: Record<number, number> = { 18: 32, 19: 16, 15: 14, 12: 9, 8: 8, 9: 8, 11: 8 }; // faces that sit lower in their tile
const TILE = (i: number) => ({ x: 10.6 + (i % 7) * 55.65, y: [190, 314, 439][Math.floor(i / 7)] + (TILE_DY[i] ?? 4), w: 53 });

export const Token: React.FC<{ i?: number; jack?: boolean; unknown?: boolean; x: number; y: number; d?: number; at?: number; gray?: number; ring?: string; scale?: number; opacity?: number; z?: number }> = ({ i = 0, jack, unknown, x, y, d = 120, at = 0, gray = 0, ring = GOLD, scale = 1, opacity = 1, z = 2 }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0 || opacity <= 0) return null;
  const tile = TILE(i % 21);
  const k = d / tile.w;
  const poster = U("contestants");
  const real = !jack && !unknown && has(poster);
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", overflow: "hidden", transform: `scale(${s * scale})`, opacity, zIndex: z, border: `${Math.max(4, d * 0.05)}px solid ${ring}`, boxShadow: "0 10px 20px rgba(0,0,0,0.55)", background: jack ? "#2A0A10" : `hsl(${(i * 47) % 360} 45% 32%)`, filter: gray > 0 ? `grayscale(${gray}) brightness(${1 - 0.45 * gray})` : undefined, boxSizing: "border-box" }}>
      {jack && <Img src={staticFile("characters/jack/neutral.png")} style={{ position: "absolute", left: "-32%", top: "-2%", width: "164%" }} />}
      {real && <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile(poster)})`, backgroundSize: `${405 * k}px ${720 * k}px`, backgroundPosition: `${-tile.x * k}px ${-tile.y * k}px` }} />}
      {!jack && !real && (
        <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
          <circle cx={50} cy={40} r={18} fill="rgba(255,255,255,0.75)" />
          <path d="M16,104 Q18,64 50,62 Q82,64 84,104 Z" fill="rgba(255,255,255,0.75)" />
          {unknown && <text x={50} y={52} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={34} fill={DEEP}>?</text>}
        </svg>
      )}
    </div>
  );
};

/** Confetti / hearts / sparkles that fall or rise from `at`. */
const Rain: React.FC<{ at: number; kind?: "confetti" | "hearts" | "sparks"; n?: number; area?: [number, number, number, number] }> = ({ at, kind = "confetti", n = 46, area = [0, 1080, 200, 1500] }) => {
  const t = useT();
  if (t < at) return null;
  const lt = t - at;
  const cols = [GOLD, GOLD_HI, RED_HI, "#fff", GREEN, BLUE];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 4 }}>
      {new Array(n).fill(0).map((_, i) => {
        const x = area[0] + rnd(i, 1) * (area[1] - area[0]) + Math.sin(lt * 2 + i) * 26;
        const sp = 0.45 + rnd(i, 2) * 0.7;
        const cyc = ((lt * sp * 0.42 + rnd(i, 3)) % 1 + 1) % 1;
        if (lt * sp * 0.42 + rnd(i, 3) < rnd(i, 3) + 0.02 && lt < 0.05) return null;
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

/** Vertical jail bars that drop in over a box. */
export const Bars: React.FC<{ x: number; y: number; w: number; h: number; at: number; n?: number }> = ({ x, y, w, h, at, n = 7 }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.32);
  const b = p < 1 ? Easing.in(Easing.quad)(p) : 1 - Math.max(0, 0.05 * Math.sin((t - at - 0.32) * 26) * Math.max(0, 1 - (t - at - 0.32) / 0.4));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 - (1 - b) * (h + 500), width: w, height: h, zIndex: 4 }}>
      {new Array(n).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: ((i + 0.5) / n) * w - 11, top: 0, width: 22, height: h, borderRadius: 11, background: "linear-gradient(90deg, #15161A, #5B5F6B 45%, #1D1E24)", boxShadow: "6px 0 10px rgba(0,0,0,0.45)" }} />
      ))}
      {[0.06, 0.94].map((k) => (
        <div key={k} style={{ position: "absolute", left: -10, right: -10, top: k * h - 13, height: 26, borderRadius: 10, background: "linear-gradient(180deg, #6A6E7A, #1B1C22)" }} />
      ))}
    </div>
  );
};

// ═══ 1. hook: bomb? diamond? ship? ═══════════════════════════════════════
const BbHook: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const [a, b, c] = arr(props.ats, [0.3, 1.6, 2.9]);
  const ask = num(props.askAt, 4.4);
  const sh = t > ask ? Math.sin((t - ask) * 30) * 6 * Math.max(0, 1 - (t - ask) / 0.5) : 0;
  const cards = [
    { k: "task-bomb", at: a, x: 370, y: 440, rot: -4, icon: "💣", ml: "ബോംബ്?", pos: "50% 40%" },
    { k: "task-diamond", at: b, x: 590, y: 800, rot: 3, icon: "💎", ml: "ഡയമണ്ട്?", pos: "50% 12%" },
    { k: "task-ship", at: c, x: 380, y: 1160, rot: -3, icon: "🚢", ml: "കപ്പൽ യാത്ര?", pos: "50% 60%" },
  ];
  return (
    <AbsoluteFill>
      <Bg />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sh}px)` }}>
        {cards.map((cd, i) => {
          const lt = t - cd.at;
          const wave = i === 2 ? Math.sin(t * 2.4) * 2.5 : 0;
          return (
            <React.Fragment key={cd.k}>
              <Frame x={cd.x} y={cd.y} w={580} h={326} rot={cd.rot + wave} at={cd.at} src={U(cd.k)} pos={cd.pos} border={GOLD} kb={lin(t, cd.at, cd.at + 4)} glow="rgba(255,90,60,0.4)" />
              <Badge icon={cd.icon} x={cd.x + (i === 1 ? -300 : 300)} y={cd.y - 110} d={150} at={cd.at + 0.12} shake={i === 0} pulse={i === 1} />
              <Chip ml={cd.ml} x={cd.x + (i === 1 ? -110 : -40)} y={cd.y + 172} at={cd.at + 0.22} size={48} />
              {i === 0 && lt > 0.2 && <div style={{ position: "absolute", left: cd.x + 345, top: cd.y - 190, width: 26, height: 26, borderRadius: 13, background: "#FFD35A", boxShadow: "0 0 30px 12px rgba(255,150,40,0.9)", transform: `scale(${0.7 + 0.6 * Math.abs(Math.sin(t * 21))})`, zIndex: 4 }} />}
              <Sfx at={cd.at} src={S(i === 0 ? "match-strike" : i === 1 ? "chime" : "splash")} vol={0.4} />
            </React.Fragment>
          );
        })}
      </div>
      <Stamp text="?!" x={850} y={1010} at={ask} rot={10} color={GOLD} size={150} />
      <Sfx at={ask} src={S("impact")} vol={0.4} />
      <Danish x={860} y={1915} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: ask, pose: "thinking" }])} at={0.2} />
    </AbsoluteFill>
  );
};

// ═══ 2. the logo ═════════════════════════════════════════════════════════
const BbLogo: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.slamAt, 0.4);
  const p = lin(t, at, at + 0.2);
  const sc = t < at ? 0 : 2.4 - 1.4 * out(p);
  const sh = t > at + 0.2 ? Math.sin((t - at) * 60) * 9 * Math.max(0, 1 - (t - at - 0.2) / 0.35) : 0;
  const sweep = ((t - at) * 0.55) % 1.6;
  const W = 980, H = 552;
  return (
    <AbsoluteFill>
      <Bg beams={1.4} />
      <div style={{ position: "absolute", left: 540 - W / 2 + sh, top: 700 - H / 2, width: W, height: H, transform: `scale(${sc * (1 + 0.04 * lin(t, at, dur))})`, opacity: Math.min(1, p * 2), borderRadius: 30, overflow: "hidden", border: `8px solid ${GOLD}`, boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 110px rgba(255,60,40,0.55)" }}>
        {has(U("logo")) ? <Img src={staticFile(U("logo"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: DEEP }} />}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-40 + sweep * 110}%`, width: "22%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.4), transparent)", transform: "skewX(-18deg)" }} />
      </div>
      {t > at && t < at + 0.25 && <AbsoluteFill style={{ background: "#fff", opacity: 0.55 * (1 - (t - at) / 0.25) }} />}
      <Chip ml="മലയാളം · സീസൺ 8" en="Bigg Boss Malayalam" x={530} y={1090} at={at + 0.45} size={52} />
      <Sfx at={at} src={S("impact")} vol={0.5} />
      <Sfx at={at + 0.1} src={S("sting")} vol={0.3} />
      <Danish x={300} y={1915} h={640} poses={posesOf(props.poses, [{ at: 0, pose: "pointing" }])} enter="slideL" at={at + 0.3} />
    </AbsoluteFill>
  );
};

// ═══ 3. many languages, one show ═════════════════════════════════════════
const BbIndia: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const ats = arr(props.ats, [0.9, 1.2, 1.5, 1.8, 2.1, 2.4]);
  const mlAt = num(props.mlAt, 3.2);
  const langs = [
    { n: "HINDI", x: 500, y: 560 },
    { n: "BENGALI", x: 770, y: 720 },
    { n: "MARATHI", x: 300, y: 800 },
    { n: "TELUGU", x: 620, y: 900 },
    { n: "KANNADA", x: 330, y: 990 },
    { n: "TAMIL", x: 680, y: 1090 },
  ];
  return (
    <AbsoluteFill>
      <Bg tone="blue" beams={0.5} />
      <AbsoluteFill style={{ filter: "brightness(2.6) saturate(1.15)" }}>
        <IndiaMap x={440} y={1085} w={800} draw={ramp(t, 0.1, 1.3)} kerala={ramp(t, mlAt, mlAt + 0.4)} pin={ramp(t, mlAt, mlAt + 0.4)} rays={0.5 * ramp(t, mlAt, mlAt + 0.6)} />
      </AbsoluteFill>
      {langs.map((l, i) => (
        <React.Fragment key={l.n}>
          <Chip ml={`👁 ${l.n}`} x={l.x} y={l.y} at={ats[i] ?? 1 + i * 0.3} size={34} />
          <Sfx at={ats[i] ?? 1 + i * 0.3} src={S("pop")} vol={0.25} />
        </React.Fragment>
      ))}
      <Chip ml="👁 മലയാളം" x={300} y={1180} at={mlAt} size={56} color={INK} bg={`linear-gradient(180deg, ${GOLD_HI}, ${GOLD})`} />
      <Sfx at={mlAt} src={S("chime")} vol={0.4} />
      <Cap ml="പല ഭാഷകൾ, ഒരു ഷോ" en="Many languages, one show" y={1290} at={num(props.capAt, 1.4)} size={62} />
      <Danish x={870} y={1915} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: mlAt, pose: "celebrating" }])} />
    </AbsoluteFill>
  );
};

// ═══ house: mystery / inOut / machine / enter / sealed ═══════════════════
export const Door: React.FC<{ x: number; y: number; open?: number }> = ({ x, y, open = 1 }) => (
  <div style={{ position: "absolute", left: x - 150, top: y - 380, width: 300, height: 380, zIndex: 1 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "150px 150px 0 0", background: `linear-gradient(180deg, ${GOLD_HI}, #9A6A18)`, boxShadow: "0 0 60px rgba(245,194,75,0.5)" }} />
    <div style={{ position: "absolute", left: 26, right: 26, top: 26, bottom: 0, borderRadius: "124px 124px 0 0", background: `radial-gradient(80% 60% at 50% 60%, rgba(255,214,120,${0.75 * open}), #1A0508 80%)` }} />
  </div>
);

export const Gear: React.FC<{ x: number; y: number; r: number; speed: number; color?: string }> = ({ x, y, r, speed, color = "#7FD8FF" }) => {
  const t = useT();
  return (
    <svg width={r * 2.4} height={r * 2.4} viewBox="-120 -120 240 240" style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, transform: `rotate(${t * speed}deg)`, zIndex: 3 }}>
      {new Array(10).fill(0).map((_, i) => (
        <rect key={i} x={-14} y={-112} width={28} height={34} rx={5} fill={color} transform={`rotate(${i * 36})`} />
      ))}
      <circle r={84} fill="none" stroke={color} strokeWidth={22} />
      <circle r={22} fill={color} />
    </svg>
  );
};

const BbHouse: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v = (props.v as string) ?? "mystery";
  const k = (props.photo as string) ?? "house-3";
  const A = num(props.at, 1.0);
  const B = num(props.at2, 2.4);
  const zoom = v === "enter" ? ramp(t, dur - 0.85, dur, Easing.in(Easing.cubic)) : 0;
  const FX = 540, FY = 620, FW = 960, FH = 540;
  const blue = v === "machine" ? ramp(t, A, A + 0.5) : 0;
  const dim = v === "mystery" ? 0.5 : 1;
  const domeAt = A;
  const domeP = v === "sealed" ? (t < domeAt ? 0 : Easing.out(Easing.bounce)(Math.min(1, (t - domeAt) / 0.7))) : 0;
  const things = ["📱", "📺", "📰", "📶"];
  const thingAts = arr(props.ats, [B, B + 0.35, B + 0.7, B + 1.05]);
  return (
    <AbsoluteFill>
      <Bg tone={v === "machine" ? "blue" : "red"} />
      <AbsoluteFill style={{ transform: `scale(${1 + zoom * 5})`, transformOrigin: "540px 1150px" }}>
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
            <div style={{ position: "absolute", left: FX - 150, top: FY - 210 + Math.sin(t * 2.2) * 12, width: 300, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 380, lineHeight: 1, color: GOLD, WebkitTextStroke: "10px #0B0507", paintOrder: "stroke fill", transform: `scale(${popIn(t, A, 0.45)}) rotate(${Math.sin(t * 1.4) * 6}deg)`, textShadow: "0 0 60px rgba(245,194,75,0.7)", zIndex: 3 }}>?</div>
            <Sfx at={A} src={S("pop")} vol={0.4} />
            <Cap ml="ഉള്ളിൽ എന്താണ് നടക്കുന്നത്?" en="What happens inside?" y={960} at={A + 0.3} size={60} />
            <Danish x={300} y={1915} h={660} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: A, pose: "thinking" }])} enter="slideL" />
          </>
        )}

        {v === "machine" && (
          <>
            {blue > 0.2 && (
              <div style={{ opacity: lin(blue, 0.2, 0.7) }}>
                <Gear x={380} y={600} r={130} speed={70} />
                <Gear x={640} y={690} r={100} speed={-91} color="#B8ECFF" />
                <Gear x={770} y={520} r={74} speed={123} />
              </div>
            )}
            <Sfx at={A} src={S("rise")} vol={0.3} />
            <Cap ml="എന്താണ് ഇതിന്റെ വർക്കിംഗ്?" en="How does it work?" y={960} at={num(props.capAt, A + 0.6)} size={60} />
            <Danish x={780} y={1915} h={640} poses={posesOf(props.poses, [{ at: 0, pose: "thinking" }, { at: A + 0.6, pose: "curious" }])} />
          </>
        )}

        {(v === "inOut" || v === "enter") && <Door x={540} y={1340} />}
        {(v === "inOut" || v === "enter") && <div style={{ position: "absolute", left: 0, right: 0, top: 1338, height: 8, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />}

        {v === "inOut" && (
          <>
            {new Array(6).fill(0).map((_, i) => {
              const st = A + i * 0.28;
              const p = ease(lin(t, st, st + 0.95));
              if (t < st) return null;
              return <Token key={i} i={[1, 9, 12, 16, 4, 20][i]} x={-90 + p * 630} y={1255 - Math.abs(Math.sin(p * 9)) * 16} d={130} scale={1 - 0.5 * lin(p, 0.8, 1)} opacity={1 - lin(p, 0.86, 1)} />;
            })}
            {[0, 1].map((i) => {
              const st = B + i * 0.6;
              const p = ease(lin(t, st, st + 1.1));
              if (t < st) return null;
              const x = 540 + p * 640;
              return (
                <React.Fragment key={i}>
                  <Token i={[5, 17][i]} x={x} y={1255 - Math.abs(Math.sin(p * 9)) * 14} d={130} scale={0.5 + 0.5 * lin(p, 0, 0.2)} gray={0.7} />
                  <div style={{ position: "absolute", left: x - 100, top: 1255, fontSize: 64, zIndex: 3, opacity: lin(p, 0.05, 0.2) }}>🧳</div>
                </React.Fragment>
              );
            })}
            <Chip ml="അകത്തേക്ക് →" en="In" x={250} y={1010} at={A} size={50} bg="rgba(20,90,50,0.9)" />
            <Chip ml="← പുറത്തേക്ക്" en="Out" x={690} y={1010} at={B} size={50} bg="rgba(130,16,24,0.92)" />
            <Sfx at={A} src={S("pop")} vol={0.3} />
            <Sfx at={B} src={S("thud")} vol={0.35} />
            <Danish x={860} y={1915} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
          </>
        )}

        {v === "enter" && (
          <>
            <Danish x={250} y={1915} h={640} poses={posesOf(props.poses, [{ at: 0, pose: "helping" }, { at: A, pose: "presenting" }])} enter="slideL" />
            <Cap ml="വരൂ, നോക്കാം!" en="Come, let's look" y={980} at={0.25} size={72} />
            <Sfx at={dur - 0.85} src={S("rise")} vol={0.35} />
          </>
        )}

        {v === "sealed" && (
          <>
            <svg width={1080} height={1920} style={{ position: "absolute", top: -(1 - domeP) * 1100, zIndex: 3 }}>
              <path d="M30,930 L30,560 Q30,250 540,250 Q1050,250 1050,560 L1050,930 Z" fill="rgba(140,220,255,0.12)" stroke="rgba(190,235,255,0.9)" strokeWidth={8} />
              <path d="M150,560 Q170,360 400,310" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={12} strokeLinecap="round" />
            </svg>
            <Sfx at={domeAt + 0.25} src={S("thud")} vol={0.45} />
            {things.map((ic, i) => {
              const st = thingAts[i] ?? B + i * 0.35;
              if (t < st) return null;
              const lt = t - st;
              const left = i % 2 === 0;
              const hitX = left ? 80 : 1000;
              const startX = left ? -160 : 1240;
              const yy = 1010 + i * 62;
              const hitY = 760 + (i > 1 ? 90 : 0);
              const p1 = Math.min(1, lt / 0.3);
              const p2 = lin(lt, 0.3, 1.0);
              const x = lt < 0.3 ? startX + (hitX - startX) * p1 : hitX + (left ? -1 : 1) * p2 * 120;
              const y = lt < 0.3 ? yy + (hitY - yy) * p1 : hitY + p2 * p2 * 330;
              return (
                <React.Fragment key={i}>
                  <div style={{ position: "absolute", left: x - 55, top: y - 55, fontSize: 110, lineHeight: 1, transform: `rotate(${lt * (left ? -260 : 260)}deg)`, zIndex: 4, opacity: 1 - lin(lt, 1.1, 1.5) * 0.5 }}>{ic}</div>
                  {lt > 0.3 && lt < 0.75 && <div style={{ position: "absolute", left: hitX - 60, top: hitY - 80, fontFamily: fonts.latin, fontWeight: 800, fontSize: 130, color: RED_HI, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill", zIndex: 5, transform: `scale(${1 + (lt - 0.3)})`, opacity: 1 - lin(lt, 0.5, 0.75) }}>✕</div>}
                  <Sfx at={st + 0.3} src={S("blip")} vol={0.3} />
                </React.Fragment>
              );
            })}
            <Eye x={170} y={400} w={110} at={domeAt + 0.6} look={1} />
            <Eye x={910} y={400} w={110} at={domeAt + 0.75} look={-1} />
            <Cap ml="പുറംലോകവുമായി ബന്ധമില്ല" en="No contact with the outside world" y={1000} at={num(props.capAt, B)} size={58} />
            <Danish x={290} y={1915} h={600} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "confident" }])} enter="slideL" />
          </>
        )}
      </AbsoluteFill>
      {zoom > 0 && <AbsoluteFill style={{ background: GOLD_HI, opacity: lin(zoom, 0.55, 1) }} />}
    </AbsoluteFill>
  );
};

// ═══ three icon beats (fights · friendships · tasks) ═════════════════════
export type Item = { icon: string; ml: string; en?: string; at: number };
const BbBeats: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const items = (props.items as Item[]) ?? [];
  const spots = [
    { x: 290, y: 520 },
    { x: 700, y: 800 },
    { x: 300, y: 1080 },
  ];
  return (
    <AbsoluteFill>
      <Bg />
      {items.slice(0, 3).map((it, i) => (
        <React.Fragment key={i}>
          {t > it.at && <div style={{ position: "absolute", left: spots[i].x - 250, top: spots[i].y - 250, width: 500, height: 500, borderRadius: "50%", background: `radial-gradient(circle, ${["rgba(255,80,60,0.35)", "rgba(255,120,170,0.35)", "rgba(245,194,75,0.35)"][i]}, transparent 68%)`, transform: `scale(${1 + 0.08 * Math.sin(t * 4 + i)})` }} />}
          <Badge icon={it.icon} x={spots[i].x} y={spots[i].y} d={300} at={it.at} shake={i === 0} pulse={i === 1} spin={i === 2} />
          <Chip ml={it.ml} en={it.en} x={spots[i].x + (i === 1 ? -30 : 40)} y={spots[i].y + 190} at={it.at + 0.15} size={52} />
          <Sfx at={it.at} src={S(["sword", "ping", "tick"][i])} vol={0.35} />
          <Sfx at={it.at} src={S("pop")} vol={0.3} />
        </React.Fragment>
      ))}
      {props.cap ? <Cap ml={props.cap as string} en={props.capEn as string} y={1290} at={num(props.capAt, 3)} size={56} /> : null}
      <Danish x={850} y={1915} h={480} poses={posesOf(props.poses, items.slice(0, 3).map((it, i) => ({ at: it.at, pose: (["curious", "celebrating", "explaining"] as AnyPose[])[i] })))} />
    </AbsoluteFill>
  );
};

// ═══ trophy: mystery winner / real winner ════════════════════════════════
export const TrophyArt: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <svg width={h * 0.7} height={h} viewBox="-70 -100 140 200" style={{ position: "absolute", left: x - h * 0.35, top: y - h / 2, overflow: "visible", filter: "drop-shadow(0 0 30px rgba(245,194,75,0.8))", zIndex: 3 }}>
    <path d="M-24,92 L24,92 L18,70 L-18,70 Z" fill="#8A5A12" />
    <rect x={-34} y={88} width={68} height={12} rx={4} fill="#5A3A0C" />
    <path d="M-10,70 Q-16,20 -4,-10 L4,-10 Q16,20 10,70 Z" fill={RED} stroke={GOLD} strokeWidth={3} />
    <path d="M-62,-48 Q0,-98 62,-48 Q0,2 -62,-48 Z" fill={GOLD} stroke={GOLD_HI} strokeWidth={4} />
    <circle cy={-48} r={20} fill={INK} stroke={GOLD_HI} strokeWidth={4} />
    <circle cy={-48} r={9} fill={RED} />
  </svg>
);

const BbTrophy: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v = (props.v as string) ?? "mystery";
  const A = num(props.at, 0.7);
  if (v === "winner") {
    return (
      <AbsoluteFill>
        <Bg tone="gold" beams={1.5} />
        <Frame x={500} y={640} w={800} h={640} rot={-2} at={0.1} src={U("finale-winner-2")} pos="0% 40%" border={GOLD} kb={lin(t, 0, dur)} glow="rgba(255,210,90,0.6)" />
        <Frame x={650} y={1060} w={500} h={375} rot={4} at={A} src={U("finale-winner")} pos="50% 40%" border={CREAM} kb={lin(t, A, dur)} />
        <Rain at={0.2} kind="confetti" n={60} />
        <Stamp text="കിരീടം!" x={330} y={1010} at={A + 0.3} rot={-8} color={GOLD} size={100} ml />
        <Cap ml="Bigg Boss വിജയി" en="The title" y={1290} at={A + 0.6} size={62} />
        <Sfx at={0.15} src={S("crowd")} vol={0.4} />
        <Sfx at={A + 0.3} src={S("stamp")} vol={0.4} />
        <Danish x={880} y={1915} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "celebrating" }])} />
      </AbsoluteFill>
    );
  }
  const spot = ramp(t, 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Bg tone="gold" beams={0.4} />
      <AbsoluteFill style={{ background: `rgba(6,3,4,${0.72})` }} />
      <div style={{ position: "absolute", left: 540 - 330, top: -80, width: 660, height: 1560, background: "linear-gradient(180deg, rgba(255,230,160,0.55), rgba(255,220,140,0.04))", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)", opacity: spot, filter: "blur(10px)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 540 - 380, top: 1300, width: 760, height: 150, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,225,150,0.6), transparent 70%)", opacity: spot }} />
      <svg width={640} height={900} viewBox="0 0 320 450" style={{ position: "absolute", left: 220, top: 480, opacity: spot, transform: `translateY(${Math.sin(t * 1.6) * 6}px)` }}>
        <circle cx={160} cy={110} r={62} fill="#120A0C" stroke="rgba(245,194,75,0.5)" strokeWidth={4} />
        <path d="M40,450 Q44,210 160,200 Q276,210 280,450 Z" fill="#120A0C" stroke="rgba(245,194,75,0.5)" strokeWidth={4} />
        <text x={160} y={138} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={84} fill={GOLD}>?</text>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${popIn(t, A, 0.45)}) rotate(${Math.sin(t * 2) * 4}deg)`, transformOrigin: "760px 900px" }}>
        <TrophyArt x={760} y={880} h={420} />
      </div>
      <Rain at={A} kind="sparks" n={26} area={[560, 960, 560, 1200]} />
      <Sfx at={A} src={S("chime")} vol={0.45} />
      <Cap ml="അവസാനം ഒരു വിജയി" en="In the end, one winner" y={1300} at={num(props.capAt, A + 0.2)} size={62} />
      <Danish x={240} y={1915} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: A, pose: "celebrating" }])} enter="slideL" at={0.3} />
    </AbsoluteFill>
  );
};

// ═══ 100 days · 15 weeks ═════════════════════════════════════════════════
const BbCounter: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const A = num(props.countAt, 0.8);
  const B = num(props.weeksAt, 3.2);
  const n = Math.round(100 * out(lin(t, A, A + 1.5)));
  const wk = Math.floor(lin(t, B, B + 1.3) * 15.01);
  return (
    <AbsoluteFill>
      <Bg />
      {new Array(10).fill(0).map((_, i) => {
        const st = A + i * 0.14;
        const lt = t - st;
        if (lt < 0 || lt > 1.3) return null;
        const p = lt / 1.3;
        return (
          <div key={i} style={{ position: "absolute", left: 420 + (rnd(i, 1) - 0.5) * 300 + p * (rnd(i, 2) - 0.5) * 900, top: 620 - p * 520 - Math.sin(p * 3.14) * 120, width: 120, height: 140, borderRadius: 12, background: CREAM, borderTop: `26px solid ${RED}`, opacity: 1 - p, transform: `rotate(${p * 300 * (rnd(i, 3) - 0.5)}deg) scale(${0.7 + 0.3 * (1 - p)})`, boxShadow: "0 10px 20px rgba(0,0,0,0.4)", textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 56, lineHeight: "112px", color: DEEP }}>
            {i * 10 + 7}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, width: 860, top: 400, textAlign: "center", transform: `scale(${popIn(t, A - 0.3, 0.4) * (1 + 0.05 * Math.sin(t * 30) * (n < 100 && t > A ? 1 : 0))})` }}>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 380, lineHeight: 1, color: GOLD, WebkitTextStroke: "10px #0B0507", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,0.4), 0 0 80px rgba(245,194,75,0.55)" }}>{n}</div>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 96, lineHeight: 1.1, color: CREAM, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill" }}>ദിവസം</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, letterSpacing: "0.3em", color: GOLD }}>DAYS</div>
      </div>
      {t > A && t < A + 1.5 && [0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={A + i * 0.25} src={S("tick")} vol={0.25} />)}
      <Sfx at={A + 1.5} src={S("impact")} vol={0.35} />
      <div style={{ position: "absolute", left: 100, top: 1000, width: 780, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", opacity: lin(t, B - 0.2, B) }}>
        {new Array(15).fill(0).map((_, i) => (
          <div key={i} style={{ width: 84, height: 84, borderRadius: 16, background: i < wk ? `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})` : "rgba(40,8,14,0.85)", border: `3px solid ${i < wk ? "#fff" : "rgba(245,194,75,0.5)"}`, transform: `scale(${i === wk - 1 ? 1.15 : 1})`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, lineHeight: "80px", textAlign: "center", color: i < wk ? INK : "rgba(245,194,75,0.5)", boxShadow: i < wk ? `0 0 22px ${GOLD}` : undefined }}>{i + 1}</div>
        ))}
      </div>
      <Sfx at={B} src={S("coins")} vol={0.3} />
      <Cap ml="15 ആഴ്ച" en="15 weeks" y={1230} at={B + 0.5} size={84} />
      <Danish x={880} y={1915} h={450} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A + 1.5, pose: "presenting" }, { at: B + 0.5, pose: "confident" }])} />
    </AbsoluteFill>
  );
};

// ═══ cast: strangers / nominate / list / shrinking / finalists ═══════════
const GRID = (i: number) => ({ x: 130 + (i % 5) * 180, y: 420 + Math.floor(i / 5) * 185 });
export const EVICTED = [0, 5, 3, 15, 17, 18, 19]; // poster tiles of housemates who have already left Season 8

const BbCast: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const v = (props.v as string) ?? "strangers";
  const A = num(props.at, 0.4);
  const B = num(props.at2, 2.2);
  const C = num(props.at3, 3.6);

  if (v === "strangers") {
    return (
      <AbsoluteFill>
        <Bg />
        {new Array(20).fill(0).map((_, i) => {
          const g = GRID(i);
          return <Token key={i} i={i} x={g.x + Math.sin(t * 1.3 + i) * 5} y={g.y + Math.cos(t * 1.1 + i * 2) * 5} d={150} at={A + i * 0.07} />;
        })}
        {[0, 2, 6, 8, 11, 13, 17].map((i, k2) => {
          const g = GRID(i);
          return <div key={i} style={{ position: "absolute", left: g.x + 64, top: g.y + 52, fontFamily: fonts.latin, fontWeight: 800, fontSize: 84, color: GOLD, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill", transform: `scale(${popIn(t, B + k2 * 0.12, 0.3)}) rotate(${Math.sin(t * 3 + i) * 10}deg)`, zIndex: 4 }}>?</div>;
        })}
        <Sfx at={A} src={S("page")} vol={0.3} />
        <Sfx at={B} src={S("pop")} vol={0.3} />
        <Cap ml="പരസ്പരം പരിചയമില്ലാത്തവർ" en="Strangers to each other" y={1160} at={num(props.capAt, B)} size={60} />
        <Danish x={860} y={1915} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "curious" }])} />
      </AbsoluteFill>
    );
  }

  if (v === "nominate") {
    const cx = 500, cy = 690, R = 310;
    const ids = [8, 2, 10, 12, 6, 13, 20];
    const pos = (j: number) => ({ x: cx + Math.cos((j / 8) * 6.283 + 1.571) * R, y: cy + Math.sin((j / 8) * 6.283 + 1.571) * R * 0.92 });
    // j = 0 is Jack (bottom); arrows: [from, to]
    const shots: [number, number][] = [[2, 0], [5, 0], [7, 3], [3, 0], [1, 6], [6, 3], [4, 0]];
    const votes = (j: number) => shots.filter(([, to], n2) => to === j && t > A + n2 * 0.3 + 0.3).length;
    return (
      <AbsoluteFill>
        <Bg />
        <WeekHud on={[0]} at={0} />
        <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 1 }}>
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
              <Token jack={j === 0} i={ids[(j + 6) % 7]} x={p.x} y={p.y} d={j === 0 ? 190 : 150} at={0.1 + j * 0.05} ring={n2 >= 2 ? RED_HI : GOLD} scale={n2 > 0 && j !== 0 ? 1.06 : 1} />
              {n2 > 0 && <div style={{ position: "absolute", left: p.x + 38, top: p.y - 100, width: 74, height: 74, borderRadius: 37, background: RED, border: "4px solid #fff", fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, lineHeight: "66px", textAlign: "center", color: "#fff", zIndex: 5, boxSizing: "border-box" }}>{n2}</div>}
            </React.Fragment>
          );
        })}
        {shots.map((_, n2) => <Sfx key={n2} at={A + n2 * 0.3} src={S("arrow")} vol={0.22} />)}
        <Eye x={cx} y={cy} w={190} at={0.2} />
        <Cap ml="ആര് പുറത്തുപോകണം?" en="Who should leave?" y={1130} at={num(props.capAt, A + 0.4)} size={64} />
        <Jack x={210} y={1915} h={470} poses={posesOf(props.jack, [{ at: 0, pose: "neutral" }, { at: A + 0.5, pose: "confused" }, { at: A + 1.3, pose: "panicking" }])} />
        <Danish x={850} y={1915} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A + 1.3, pose: "pointing" }])} />
      </AbsoluteFill>
    );
  }

  if (v === "list") {
    const back = props.back === true;
    const rows = [{ jack: true, i: 0 }, { jack: false, i: 12 }, { jack: false, i: 20 }];
    const sp = back ? 1 + Math.floor(((t - A) * 1.6 + 30) % 3) : -1;
    const bx = 500, by = 760, bw = 800, bh = 760;
    const drop = popIn(t, 0.1, 0.45);
    return (
      <AbsoluteFill>
        <Bg />
        <WeekHud on={back ? [5, 6] : [0]} at={0} />
        <div style={{ position: "absolute", left: bx - bw / 2, top: by - bh / 2 - (1 - Math.min(1, drop)) * 900, width: bw, height: bh, borderRadius: 34, background: `linear-gradient(180deg, #7A0E18, ${DEEP})`, border: `8px solid ${RED_HI}`, boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 90px rgba(255,60,60,0.45)", transform: `rotate(${(1 - Math.min(1, drop)) * -8}deg)` }}>
          <div style={{ textAlign: "center", marginTop: 22, fontFamily: fonts.ml, fontWeight: 800, fontSize: 70, color: CREAM, lineHeight: 1.1 }}>എവിക്ഷൻ ലിസ്റ്റ്</div>
          <div style={{ textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.3em", color: GOLD }}>EVICTION LIST</div>
          {rows.map((r, n2) => {
            const st = (back ? 0.3 : A) + n2 * (back ? 0.12 : 0.45);
            const p = out(lin(t, st, st + 0.4));
            const hot = sp === n2 + 1 || (back && t > C && n2 === 0);
            return (
              <div key={n2} style={{ position: "absolute", left: 40 + (1 - p) * 900, top: 190 + n2 * 180, width: bw - 96, height: 156, borderRadius: 26, background: hot ? "rgba(255,220,120,0.28)" : "rgba(10,3,5,0.5)", border: `4px solid ${hot ? GOLD_HI : "rgba(245,194,75,0.4)"}`, opacity: p }}>
                <Token jack={r.jack} i={r.i} x={90} y={76} d={132} />
                <div style={{ position: "absolute", left: 190, top: 44, width: 300, height: 26, borderRadius: 13, background: "rgba(255,244,220,0.5)" }} />
                <div style={{ position: "absolute", left: 190, top: 90, width: 190, height: 20, borderRadius: 10, background: "rgba(255,244,220,0.25)" }} />
                <div style={{ position: "absolute", right: 22, top: 44, padding: "4px 18px", borderRadius: 14, border: `4px solid ${RED_HI}`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em", color: RED_HI, transform: `rotate(-6deg) scale(${popIn(t, st + 0.35, 0.25)})` }}>NOMINATED</div>
              </div>
            );
          })}
        </div>
        {!back && rows.map((_, n2) => <Sfx key={n2} at={A + n2 * 0.45} src={S("stamp")} vol={0.35} />)}
        {back && <Sfx at={A} src={S("heartbeat")} vol={0.5} />}
        {back && has(U("eviction")) && <Frame x={690} y={980} w={380} h={476} rot={5} at={C} src={U("eviction")} pos="50% 30%" border={CREAM} glow="rgba(255,60,60,0.6)" />}
        {back && <Sfx at={C} src={S("siren")} vol={0.25} />}
        {!back && <Jack x={200} y={1915} h={470} poses={posesOf(props.jack, [{ at: 0, pose: "panicking" }, { at: A + 0.6, pose: "overwhelmed" }])} />}
        {back && <Cap ml="എവിക്ഷൻ" en="Eviction" y={1300} at={num(props.capAt, A)} size={84} color={RED_HI} x={380} w={560} />}
        <Danish x={860} y={1915} h={back ? 440 : 470} poses={posesOf(props.poses, [{ at: 0, pose: back ? "curious" : "explaining" }])} />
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
        <Bg />
        <div style={{ position: "absolute", left: 140, width: 780, top: 236, textAlign: "center", zIndex: 5 }}>
          <span style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 74, color: CREAM, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill" }}>ആഴ്ച </span>
          <span style={{ display: "inline-block", fontFamily: fonts.latin, fontWeight: 800, fontSize: 92, color: GOLD, WebkitTextStroke: "6px #0B0507", paintOrder: "stroke fill", transform: `scale(${1 + 0.25 * Math.max(0, 1 - (((t - A) / step) % 1) * 4)})` }}>{t < A ? 1 : week}</span>
        </div>
        {new Array(20).fill(0).map((_, i) => {
          const g = GRID(i);
          const q = gone(i);
          return (
            <React.Fragment key={i}>
              <Token i={i} x={g.x} y={g.y + 60 + q * 14} d={150} at={0.05 + i * 0.02} gray={q} scale={1 - 0.14 * q} ring={q > 0.5 ? "#555" : GOLD} />
              {q > 0 && <div style={{ position: "absolute", left: g.x - 46, top: g.y + 60 - 62, fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, lineHeight: 1, color: RED_HI, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill", zIndex: 4, transform: `scale(${2 - Math.min(1, q)})`, opacity: q }}>✕</div>}
            </React.Fragment>
          );
        })}
        {EVICTED.map((_, n2) => <Sfx key={n2} at={A + n2 * step} src={S("thud")} vol={0.28} />)}
        <Cap ml="ഓരോ ആഴ്ചയും ഒരാൾ പുറത്ത്" en="Someone leaves every week" y={1220} at={num(props.capAt, A + 0.3)} size={58} />
        <Danish x={860} y={1915} h={450} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }])} />
      </AbsoluteFill>
    );
  }

  // finalists
  const hs = [0.5, 0.7, 1, 0.62, 0.44];
  return (
    <AbsoluteFill>
      <Bg tone="gold" beams={1.3} />
      {hs.map((h, i) => {
        const x = 150 + i * 172;
        const base = 0.55 + 0.25 * Math.sin(i * 2.1);
        const grow = t < B ? base * out(lin(t, A + i * 0.1, A + i * 0.1 + 0.7)) * (1 + 0.06 * Math.sin(t * 6 + i * 2)) : base + (h - base) * ease(lin(t, B, B + 0.9));
        const H2 = 560 * grow * (i === 2 ? 1 : 0.9);
        const win = i === 2 && t > B + 0.8;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 62, top: 1180 - H2, width: 124, height: H2, borderRadius: "18px 18px 0 0", background: win ? `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})` : "linear-gradient(180deg, #D2343C, #6A0E16)", boxShadow: win ? `0 0 50px ${GOLD}` : "0 0 20px rgba(0,0,0,0.5)" }} />
            <Token unknown i={i * 3} x={x} y={1180 - H2 - 86} d={140} at={A + i * 0.1} ring={win ? "#fff" : GOLD} />
            {win && <div style={{ position: "absolute", left: x - 50, top: 1180 - H2 - 260, fontSize: 100, transform: `scale(${popIn(t, B + 0.8, 0.4)}) rotate(${Math.sin(t * 3) * 6}deg)`, zIndex: 5 }}>👑</div>}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 60, width: 860, top: 1180, height: 8, background: GOLD }} />
      <Sfx at={A} src={S("rise")} vol={0.35} />
      <Sfx at={B + 0.8} src={S("chime")} vol={0.45} />
      {t > B + 0.8 && <Rain at={B + 0.8} kind="sparks" n={30} area={[60, 920, 300, 1100]} />}
      <Chip ml="📱 പ്രേക്ഷകരുടെ വോട്ട്" en="Audience votes decide" x={500} y={300} at={num(props.capAt, A + 0.5)} size={50} />
      <Cap ml="ഫൈനൽ" en="The finale" y={1220} at={0.2} size={96} color={GOLD} />
      <Danish x={860} y={1915} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B + 0.8, pose: "celebrating" }])} />
      {dur < 0 && null}
    </AbsoluteFill>
  );
};

// ═══ the week: intro / shuffle / loop ════════════════════════════════════
const BbWeek: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "intro";
  const A = num(props.at, 0.8);
  const B = num(props.at2, 2.4);
  if (v === "intro") {
    const icons = ["🗳️", "🎯", "🎯", "🎯", "🔒", "🎤", "🚪"];
    return (
      <AbsoluteFill>
        <Bg />
        <WeekHud unroll={A} />
        {DAYS_ML.map((_, i) => <Sfx key={i} at={A + i * 0.09} src={S("tick")} vol={0.22} />)}
        <div style={{ position: "absolute", left: 100, top: 440, width: 780, height: 560, borderRadius: 36, background: CREAM, borderTop: `90px solid ${RED}`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", transform: `scale(${popIn(t, 0.15, 0.45)}) rotate(${Math.sin(t * 1.2) * 1.2}deg)` }}>
          <div style={{ position: "absolute", top: -84, left: 0, right: 0, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 60, color: CREAM }}>ഒരു ആഴ്ച</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, padding: "28px 30px", justifyContent: "center" }}>
            {icons.map((ic, i) => {
              const fl = lin(t, B + i * 0.12, B + i * 0.12 + 0.3);
              return (
                <div key={i} style={{ width: 160, height: 200, borderRadius: 22, background: fl > 0.5 ? DEEP : "#E6D6B4", border: `4px solid ${GOLD}`, transform: `scaleX(${Math.abs(1 - 2 * fl)})`, textAlign: "center", boxSizing: "border-box" }}>
                  <div style={{ fontSize: 86, lineHeight: "130px", color: DEEP, fontFamily: fonts.latin, fontWeight: 800 }}>{fl > 0.5 ? ic : "?"}</div>
                  <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.1em", color: fl > 0.5 ? GOLD : DEEP }}>{DAYS_EN[i]}</div>
                </div>
              );
            })}
          </div>
        </div>
        <Sfx at={B} src={S("page")} vol={0.35} />
        <Cap ml="വീട്ടിലെ ഒരു ആഴ്ച" en="One week in the house" y={1060} at={num(props.capAt, A + 0.4)} size={64} />
        <Danish x={300} y={1915} h={620} poses={posesOf(props.poses, [{ at: 0, pose: "presenting" }, { at: B, pose: "explaining" }])} enter="slideL" />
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
    swap(0, 4, sw, 70);
    swap(2, 5, sw2, 60);
    const flip = lin(t, B, B + 0.45);
    return (
      <AbsoluteFill>
        <Bg />
        <WeekHud xs={xs} lift={lift} y={300} />
        <Sfx at={A} src={S("whoosh")} vol={0.3} />
        <Sfx at={A + 0.9} src={S("whoosh")} vol={0.3} />
        <Eye x={520} y={640} w={420} at={0.15} look={Math.sin(t * 2.2)} />
        <div style={{ position: "absolute", left: 520 - 190, top: 860, width: 380, height: 240, borderRadius: 30, background: flip > 0.5 ? `linear-gradient(160deg, ${GOLD_HI}, ${GOLD})` : DEEP, border: `8px solid ${flip > 0.5 ? "#fff" : GOLD}`, transform: `scale(${popIn(t, B - 0.3, 0.3)}) scaleX(${Math.abs(1 - 2 * flip)}) rotate(${Math.sin(t * 2) * 3}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.55), 0 0 60px rgba(245,194,75,0.4)", textAlign: "center" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 96, lineHeight: "150px", letterSpacing: "0.06em", color: flip > 0.5 ? DEEP : GOLD }}>{flip > 0.5 ? "TWIST" : "?"}</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 46, lineHeight: 1, color: DEEP, opacity: flip > 0.5 ? 1 : 0 }}>ട്വിസ്റ്റ്</div>
        </div>
        <Sfx at={B} src={S("sting")} vol={0.35} />
        <Cap ml="ഗെയിമിനനുസരിച്ച് മാറ്റങ്ങൾ വരാം" en="Things can change with the game" y={1160} at={num(props.capAt, A + 0.3)} size={58} />
        <Danish x={860} y={1915} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "confident" }])} />
      </AbsoluteFill>
    );
  }
  // loop
  const day = Math.floor(t * 7) % 7;
  const wk = Math.min(15, 1 + Math.floor(lin(t, A, A + num(props.len, 3)) * 14.99));
  const ring = ["🗳️", "🎯", "🔒", "🎤", "📱", "🚪", "🃏", "🎉"];
  const left = Math.max(5, 21 - wk);
  return (
    <AbsoluteFill>
      <Bg />
      <WeekHud on={[day]} at={-1} />
      <div style={{ position: "absolute", left: 500 - 330, top: 720 - 330, width: 660, height: 660, transform: `rotate(${t * 70}deg)` }}>
        {ring.map((ic, i) => {
          const a = (i / ring.length) * 6.283;
          return <div key={i} style={{ position: "absolute", left: 330 + Math.cos(a) * 270 - 65, top: 330 + Math.sin(a) * 270 - 65, width: 130, height: 130, borderRadius: 65, background: DEEP, border: `5px solid ${GOLD}`, fontSize: 70, lineHeight: "120px", textAlign: "center", transform: `rotate(${-t * 70}deg)`, boxSizing: "border-box", boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }}>{ic}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 500 - 180, top: 720 - 150, width: 360, textAlign: "center", zIndex: 4 }}>
        <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 64, color: CREAM, lineHeight: 1 }}>ആഴ്ച</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 210, lineHeight: 1, color: GOLD, WebkitTextStroke: "8px #0B0507", paintOrder: "stroke fill" }}>{wk}</div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 1110, width: 760, height: 40, borderRadius: 20, background: "rgba(10,3,5,0.7)", border: `3px solid ${GOLD}`, overflow: "hidden" }}>
        <div style={{ width: `${(wk / 15) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${RED}, ${GOLD})` }} />
      </div>
      <Chip ml={`👥 ${left}`} en="in the house" x={500} y={1225} at={0.3} size={56} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={i} at={A + i * 0.4} src={S("tick")} vol={0.22} />)}
      <Cap ml="ഗെയിം മുന്നോട്ട്" en="The game moves on" y={1310} at={num(props.capAt, 0.5)} size={60} />
      <Danish x={870} y={1915} h={430} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A + 1.5, pose: "confident" }])} />
    </AbsoluteFill>
  );
};

// ═══ generic photo shot: photo(s) + day tracker + one effect ═════════════
export type PhotoSpec = { k: string; at?: number; x?: number; y?: number; w?: number; h?: number; rot?: number; pos?: string };
const BbPhoto: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const photos = (props.photos as PhotoSpec[]) ?? [];
  const days = props.days as number[] | undefined;
  const fx = props.fx as string | undefined;
  const A = num(props.fxAt, 0.8);
  const chips = (props.chips as Item[]) ?? [];
  const title = props.title as { ml: string; en?: string; at?: number; y?: number; size?: number; color?: string } | undefined;
  const d = (props.danish as Partial<MSpec>) ?? {};
  const tone = (props.tone as Tone) ?? "red";
  const first = photos[0];
  const fxX = first?.x ?? 540, fxY = first?.y ?? 720, fxW = first?.w ?? 940, fxH = first?.h ?? 530;
  const riseAt = num(props.riseAt, 0.1);
  const rise = fx === "spot" ? 1 - out(lin(t, riseAt, riseAt + 0.8)) : 0;
  const pre = props.pre as { ml: string; en?: string } | undefined;
  return (
    <AbsoluteFill>
      <Bg tone={tone} beams={fx === "spot" ? 1.8 : 1} />
      {days && <WeekHud on={days} at={num(props.dayAt, 0.15)} />}
      {days && <Sfx at={num(props.dayAt, 0.15)} src={S("ping")} vol={0.35} />}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${rise * 900}px)` }}>
        {photos.map((p, i) => (
          <Frame key={i} x={p.x ?? 540} y={p.y ?? 720} w={p.w ?? 940} h={p.h ?? 530} rot={p.rot ?? 0} at={p.at ?? 0.1 + i * 0.5} src={U(p.k)} pos={p.pos ?? "50% 35%"} border={GOLD} kb={lin(t, p.at ?? 0, dur)} glow={fx === "spot" ? "rgba(255,220,130,0.75)" : "rgba(255,90,60,0.4)"} />
        ))}
      </div>
      {photos.slice(1).map((p, i) => <Sfx key={i} at={p.at ?? 0.6} src={S("pop")} vol={0.3} />)}
      {fx === "bars" && (
        <>
          <Bars x={fxX} y={fxY} w={fxW + 30} h={fxH + 40} at={A} n={8} />
          <Sfx at={A + 0.28} src={S("lock")} vol={0.5} />
          <Sfx at={A + 0.3} src={S("thud")} vol={0.4} />
        </>
      )}
      {fx === "hearts" && <Rain at={A} kind="hearts" n={24} area={[60, 900, 300, 1300]} />}
      {fx === "hearts" && <Sfx at={A} src={S("chime")} vol={0.35} />}
      {fx === "confetti" && <Rain at={A} kind="confetti" n={60} />}
      {fx === "confetti" && <Sfx at={A} src={S("firecracker")} vol={0.25} />}
      {fx === "spot" && (
        <>
          <Rain at={A} kind="sparks" n={34} area={[40, 1040, 240, 1200]} />
          <Sfx at={riseAt + 0.1} src={S("crowd")} vol={0.45} />
          <Sfx at={riseAt} src={S("rise")} vol={0.3} />
        </>
      )}
      {fx === "card" && (() => {
        const fl = lin(t, A, A + 0.5);
        return (
          <>
            <div style={{ position: "absolute", left: 760 - 110, top: 1010 - 150, width: 220, height: 300, borderRadius: 24, background: fl > 0.5 ? CREAM : DEEP, border: `7px solid ${GOLD}`, transform: `scale(${popIn(t, A - 0.3, 0.3)}) scaleX(${Math.abs(1 - 2 * fl)}) rotate(${8 + Math.sin(t * 2) * 4}deg)`, boxShadow: "0 22px 44px rgba(0,0,0,0.6), 0 0 50px rgba(245,194,75,0.5)", textAlign: "center", zIndex: 5, boxSizing: "border-box" }}>
              <div style={{ fontSize: 130, lineHeight: "200px" }}>{fl > 0.5 ? "🃏" : ""}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.08em", color: RED, opacity: fl > 0.5 ? 1 : 0 }}>WILD CARD</div>
            </div>
            <Sfx at={A} src={S("page")} vol={0.4} />
            <Sfx at={A + 0.4} src={S("chime")} vol={0.35} />
            {t > A + 0.4 && <Rain at={A + 0.4} kind="sparks" n={22} area={[560, 940, 780, 1220]} />}
          </>
        );
      })()}
      {chips.map((c, i) => {
        const y = num(props.chipsY, 1090) + i * 0;
        const x = [210, 500, 790][i] ?? 500;
        return (
          <React.Fragment key={i}>
            <Badge icon={c.icon} x={x} y={y} d={170} at={c.at} pulse />
            <div style={{ position: "absolute", left: x - 150, width: 300, top: y + 96, textAlign: "center", transform: `scale(${popIn(t, c.at + 0.12, 0.3)})`, zIndex: 4 }}>
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 42, lineHeight: 1.1, color: CREAM, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill" }}>{c.ml}</div>
              {c.en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: GOLD }}>{c.en.toUpperCase()}</div>}
            </div>
            <Sfx at={c.at} src={S("pop")} vol={0.32} />
          </React.Fragment>
        );
      })}
      {pre && t < riseAt + 0.3 && (
        <div style={{ opacity: 1 - lin(t, riseAt, riseAt + 0.3), transform: `translateY(${-lin(t, riseAt, riseAt + 0.3) * 200}px)` }}>
          <Cap ml={pre.ml} en={pre.en} y={620} at={0.15} size={130} color={GOLD} />
        </div>
      )}
      {title && <Cap ml={title.ml} en={title.en} y={title.y ?? 1070} at={title.at ?? 0.5} size={title.size ?? 70} color={title.color ?? CREAM} />}
      {props.jack ? <Jack x={200} y={1915} h={440} poses={posesOf((props.jack as { poses?: unknown }).poses, [{ at: 0, pose: "neutral" }])} /> : null}
      <Danish x={d.x ?? 860} y={1915} h={d.h ?? 460} flip={d.flip} enter={d.enter} poses={posesOf(d.poses, [{ at: 0, pose: "explaining" }])} />
    </AbsoluteFill>
  );
};

// ═══ tasks: solo vs group / perks ════════════════════════════════════════
const BbTask: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "soloGroup";
  const A = num(props.at, 0.5);
  const B = num(props.at2, 2.0);
  const C = num(props.at3, 3.2);
  if (v === "soloGroup") {
    const tilt = Math.sin(t * 2.6) * 7;
    const pull = Math.sin(t * 2.2) * 34 + Math.sin(t * 5.1) * 8;
    const gIn = popIn(t, B, 0.4);
    return (
      <AbsoluteFill>
        <Bg />
        <WeekHud on={[1, 2, 3]} at={0} />
        <div style={{ position: "absolute", left: 60, top: 400, width: 860, height: 380, borderRadius: 34, background: "rgba(10,3,5,0.5)", border: `4px solid rgba(245,194,75,0.5)`, transform: `scale(${popIn(t, A, 0.4)})`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 200, top: 250, width: 460, height: 22, borderRadius: 11, background: GOLD, transform: `rotate(${tilt}deg)` }} />
          <div style={{ position: "absolute", left: 404, top: 262, width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderBottom: `90px solid ${RED}` }} />
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tilt * 9}px, ${Math.abs(tilt) * 1.2}px) rotate(${tilt}deg)`, transformOrigin: "430px 260px" }}>
            <Token i={9} x={430} y={160} d={170} />
          </div>
        </div>
        <Chip ml="വ്യക്തിഗതം" en="Solo" x={250} y={420} at={A + 0.2} size={50} />
        <div style={{ position: "absolute", left: 60, top: 840, width: 860, height: 380, borderRadius: 34, background: "rgba(10,3,5,0.5)", border: `4px solid rgba(245,194,75,0.5)`, transform: `scale(${gIn})`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 208, height: 14, borderRadius: 7, background: "#C9A26A" }} />
          <div style={{ position: "absolute", left: 430 + pull - 8, top: 170, width: 16, height: 90, background: RED_HI, borderRadius: 6 }} />
          {[0, 1, 2].map((i) => <Token key={`r${i}`} i={[2, 12, 20][i]} x={110 + i * 110 + pull} y={205 + Math.sin(t * 9 + i) * 5} d={130} ring={RED_HI} />)}
          {[0, 1, 2].map((i) => <Token key={`b${i}`} i={[6, 10, 13][i]} x={530 + i * 110 + pull} y={205 + Math.cos(t * 9 + i) * 5} d={130} ring={BLUE} />)}
        </div>
        <Chip ml="ഗ്രൂപ്പ്" en="Group" x={220} y={860} at={B + 0.2} size={50} />
        <Sfx at={A} src={S("pop")} vol={0.3} />
        <Sfx at={B} src={S("whistle")} vol={0.3} />
        <Danish x={860} y={1915} h={450} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
      </AbsoluteFill>
    );
  }
  // perks
  const cx = 500, cy = 740;
  const sh = popIn(t, B, 0.5);
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <WeekHud on={[1, 2, 3]} at={-1} />
      <Token i={9} x={cx} y={cy} d={330} at={0.1} ring={GOLD_HI} />
      <div style={{ position: "absolute", left: cx - 80, top: cy - 290, fontSize: 150, lineHeight: 1, transform: `scale(${popIn(t, A, 0.4)}) rotate(${-8 + Math.sin(t * 2.4) * 5}deg)`, zIndex: 5 }}>👑</div>
      <Chip ml="ക്യാപ്റ്റൻസി" en="Captaincy" x={260} y={1010} at={A + 0.1} size={54} />
      {sh > 0 && <div style={{ position: "absolute", left: cx - 250, top: cy - 250, width: 500, height: 500, borderRadius: "50%", border: `10px solid rgba(140,220,255,0.95)`, background: "radial-gradient(circle, rgba(140,220,255,0.05) 55%, rgba(140,220,255,0.35))", boxShadow: "0 0 70px rgba(120,210,255,0.8)", transform: `scale(${sh * (1 + 0.03 * Math.sin(t * 5))})`, zIndex: 4 }} />}
      <Badge icon="🛡️" x={cx + 230} y={cy + 150} d={150} at={B} />
      <Chip ml="ഇമ്യൂണിറ്റി" en="Immunity" x={730} y={1010} at={B + 0.1} size={54} />
      {[0, 1, 2, 3].map((i) => {
        const st = C + i * 0.32;
        const lt = t - st;
        if (lt < 0 || lt > 1.1) return null;
        const a = [-2.5, -0.6, 2.6, 0.5][i];
        const r = lt < 0.28 ? 700 - (lt / 0.28) * 440 : 260 + (lt - 0.28) * 520;
        const bounced = lt >= 0.28;
        return <div key={i} style={{ position: "absolute", left: cx + Math.cos(a) * r - 50, top: cy + Math.sin(a) * r - 12 + (bounced ? (lt - 0.28) * (lt - 0.28) * 600 : 0), width: 100, height: 24, borderRadius: 12, background: RED_HI, transform: `rotate(${(a * 180) / Math.PI + (bounced ? lt * 500 : 180)}deg)`, opacity: 1 - lin(lt, 0.8, 1.1), zIndex: 6, boxShadow: "0 0 16px rgba(255,60,60,0.8)" }} />;
      })}
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={C + i * 0.32 + 0.28} src={S("ping")} vol={0.3} />)}
      <Sfx at={A} src={S("chime")} vol={0.4} />
      <Sfx at={B} src={S("rise")} vol={0.3} />
      <Cap ml="ജയിച്ചാൽ പ്രത്യേക ആനുകൂല്യം" en="Win a task, win a perk" y={1130} at={num(props.capAt, C)} size={56} />
      <Jack x={200} y={1915} h={420} poses={posesOf(props.jack, [{ at: 0, pose: "trying" }, { at: B, pose: "gaveup" }])} at={0.5} />
      <Danish x={860} y={1915} h={450} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A, pose: "celebrating" }, { at: B, pose: "confident" }])} />
    </AbsoluteFill>
  );
};

// ═══ jail: choose / sentence ═════════════════════════════════════════════
const BbJail: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "choose";
  const A = num(props.at, 0.5);
  const B = num(props.at2, 2.2);
  const C = num(props.at3, 3.8);
  if (v === "choose") {
    const needle = 60 - 120 * Easing.out(Easing.bounce)(lin(t, A, A + 1.0));
    const walk = ease(lin(t, C, C + 1.0));
    const ids = [2, 6, 10, 13, 20];
    return (
      <AbsoluteFill>
        <Bg />
        <WeekHud on={[4]} at={-1} />
        <svg width={520} height={300} viewBox="-130 -130 260 150" style={{ position: "absolute", left: 240, top: 380, transform: `scale(${popIn(t, 0.1, 0.4)})`, overflow: "visible" }}>
          <path d="M-110,0 A110,110 0 0 1 -55,-95" fill="none" stroke={RED_HI} strokeWidth={30} />
          <path d="M-55,-95 A110,110 0 0 1 55,-95" fill="none" stroke={GOLD} strokeWidth={30} />
          <path d="M55,-95 A110,110 0 0 1 110,0" fill="none" stroke={GREEN} strokeWidth={30} />
          <g transform={`rotate(${needle})`}>
            <path d="M-7,0 L0,-104 L7,0 Z" fill={CREAM} />
          </g>
          <circle r={14} fill={CREAM} />
        </svg>
        <Sfx at={A} src={S("thud")} vol={0.35} />
        <Chip ml="👎 മോശം പ്രകടനം" en="Worst performance" x={500} y={730} at={A + 0.6} size={52} bg="rgba(130,16,24,0.92)" />
        {ids.map((id, i) => <Token key={i} i={id} x={140 + i * 150} y={900} d={130} at={B - 0.3 + i * 0.05} />)}
        <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3 }}>
          {ids.map((_, i) => {
            const p = out(lin(t, B + i * 0.1, B + i * 0.1 + 0.3));
            if (p <= 0 || t > C + 0.2) return null;
            const tx = i % 2 === 0 ? 330 : 560, ty = 1130;
            const sx = 140 + i * 150, sy = 970;
            return <line key={i} x1={sx} y1={sy} x2={sx + (tx - sx) * p} y2={sy + (ty - sy) * p} stroke={RED_HI} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />;
          })}
        </svg>
        <Sfx at={B} src={S("arrow")} vol={0.3} />
        <div style={{ position: "absolute", left: 660, top: 1040, width: 280, height: 330, borderRadius: 20, background: "#15090C", border: "8px solid #5B5F6B", opacity: lin(t, B, B + 0.3), zIndex: 1 }} />
        <Token jack x={330 + walk * 420} y={1200 - Math.abs(Math.sin(walk * 10)) * 14} d={190} at={B - 0.2} ring={RED_HI} z={2} />
        <Token i={12} x={560 + walk * 290} y={1230 - Math.abs(Math.cos(walk * 10)) * 14} d={150} at={B - 0.15} ring={RED_HI} z={2} />
        <Bars x={800} y={1205} w={290} h={340} at={C + 1.0} n={5} />
        <Sfx at={C + 1.3} src={S("lock")} vol={0.5} />
        <Chip ml="ഒന്നോ രണ്ടോ പേർ ജയിലിലേക്ക്" en="One or two go to jail" x={420} y={1400} at={num(props.capAt, B + 0.4)} size={44} />
        <Danish x={230} y={1915} h={400} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} enter="slideL" />
      </AbsoluteFill>
    );
  }
  // sentence
  const hand = lin(t, A, A + 1.6) * 720;
  const swing = Math.sin((t - B) * 3) * 14 * Math.max(0.3, 1 - (t - B) / 4);
  const keyDrop = out(lin(t, B, B + 0.5));
  return (
    <AbsoluteFill>
      <Bg tone="blue" beams={0.4} />
      <WeekHud on={[4]} at={-1} />
      <div style={{ position: "absolute", left: 260, top: 620, width: 560, height: 800, borderRadius: 26, background: "linear-gradient(180deg, #1C1418, #0B0709)", border: "10px solid #5B5F6B", boxShadow: "inset 0 0 80px rgba(0,0,0,0.8), 0 26px 50px rgba(0,0,0,0.6)" }} />
      <Jack x={540} y={1400} h={620} poses={posesOf(props.jack, [{ at: 0, pose: "bored" }, { at: B + 0.4, pose: "trying" }])} enter="pop" at={0.05} />
      <Bars x={540} y={1020} w={580} h={820} at={0.25} n={7} />
      <Sfx at={0.55} src={S("lock")} vol={0.5} />
      <div style={{ position: "absolute", left: 80, top: 390, width: 210, height: 210, borderRadius: 105, background: CREAM, border: `10px solid ${GOLD}`, transform: `scale(${popIn(t, A - 0.2, 0.4)})`, boxShadow: "0 16px 30px rgba(0,0,0,0.5)", zIndex: 5, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 91, top: 22, width: 8, height: 76, background: DEEP, borderRadius: 4, transformOrigin: "50% 100%", transform: `rotate(${hand}deg)` }} />
        <div style={{ position: "absolute", left: 92, top: 48, width: 6, height: 50, background: RED, borderRadius: 3, transformOrigin: "50% 100%", transform: `rotate(${hand / 12}deg)` }} />
        <div style={{ position: "absolute", left: 85, top: 85, width: 20, height: 20, borderRadius: 10, background: DEEP }} />
      </div>
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={A + i * 0.3} src={S("tick")} vol={0.25} />)}
      <Chip ml="1 ദിവസം ജയിൽ" en="One day in jail" x={540} y={500} at={A + 0.3} size={52} />
      <div style={{ position: "absolute", left: 760, top: 340, width: 6, height: 330 * keyDrop, background: "#C9A26A", transformOrigin: "50% 0%", transform: `rotate(${swing}deg)`, zIndex: 6, opacity: t > B ? 1 : 0 }}>
        <div style={{ position: "absolute", left: -62, bottom: -120, fontSize: 120, lineHeight: 1, transform: "rotate(40deg)" }}>🔑</div>
      </div>
      <Sfx at={B} src={S("ping")} vol={0.4} />
      <Chip ml="ജയിൽ ടാസ്ക്" en="Jail task" x={540} y={1360} at={B + 0.5} size={52} bg="rgba(20,90,50,0.92)" />
      {C < 0 && null}
      <Danish x={880} y={1915} h={420} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

// ═══ the audience ════════════════════════════════════════════════════════
const BbAudience: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const A = num(props.at, 0.3);
  const B = num(props.at2, 1.4);
  const pull = ease(lin(t, A, A + 0.9));
  const tvW = 1080 - pull * 400, tvH = tvW * 0.5625;
  const tvY = 760 - pull * 180;
  return (
    <AbsoluteFill>
      <Bg tone="blue" beams={0.3} />
      <AbsoluteFill style={{ background: `rgba(4,4,10,${0.5 * pull})` }} />
      <div style={{ position: "absolute", left: 540 - tvW / 2, top: tvY - tvH / 2, width: tvW, height: tvH, borderRadius: 24 * pull, overflow: "hidden", border: `${14 * pull}px solid #111`, boxShadow: `0 0 ${120 * pull}px rgba(120,170,255,0.6)`, boxSizing: "border-box" }}>
        {has(U("mohanlal-2")) && <Img src={staticFile(U("mohanlal-2"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <div style={{ position: "absolute", left: 540 - 60, top: tvY + tvH / 2, width: 120, height: 40 * pull, background: "#111" }} />
      <div style={{ position: "absolute", left: 100, top: 1090 + (1 - pull) * 900, width: 880, height: 420, borderRadius: "70px 70px 30px 30px", background: "linear-gradient(180deg, #7A1420, #3B0710)", boxShadow: "0 -6px 0 rgba(255,255,255,0.08) inset" }} />
      {[0, 1, 2].map((i) => {
        const x = 270 + i * 270;
        const y = 1060 + (1 - pull) * 900;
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
      <Stamp text="നിങ്ങൾ!" x={500} y={300} at={B} rot={-5} color={GOLD} size={110} ml />
      <Sfx at={B} src={S("impact")} vol={0.4} />
      <Cap ml="പ്രേക്ഷകരുടെ റോൾ" en="The audience's role" y={930} at={num(props.capAt, B + 0.3)} size={64} />
      <Danish x={880} y={1915} h={470} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

// ═══ voting: phone / bars ════════════════════════════════════════════════
const BbVote: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const v = (props.v as string) ?? "phone";
  const A = num(props.at, 1.2);
  const B = num(props.at2, 2.6);
  const C = num(props.at3, 4.0);
  if (v === "phone") {
    const tap = lin(t, A - 0.35, A);
    const fill = out(lin(t, A, A + 0.9));
    const rows = [{ jack: false, i: 12 }, { jack: false, i: 20 }, { jack: true, i: 0 }];
    return (
      <AbsoluteFill>
        <Bg tone="blue" />
        <WeekHud on={[5, 6]} at={-1} />
        <div style={{ position: "absolute", left: 180, top: 390, width: 560, height: 900, borderRadius: 60, background: "#0B0B12", border: "12px solid #2A2A36", boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 70px rgba(100,160,255,0.35)", transform: `scale(${popIn(t, 0.1, 0.45)}) rotate(-2deg)`, overflow: "hidden", boxSizing: "border-box" }}>
          <div style={{ textAlign: "center", marginTop: 34, fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, letterSpacing: "0.12em", color: GOLD }}>VOTE</div>
          <div style={{ textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 36, color: CREAM }}>ആരെ സേവ് ചെയ്യണം?</div>
          {rows.map((r, n2) => {
            const sel = n2 === 0;
            const w = sel ? 60 + 230 * fill : 60 + [0, 60, 20][n2];
            return (
              <div key={n2} style={{ position: "absolute", left: 28, top: 190 + n2 * 215, width: 480, height: 190, borderRadius: 30, background: sel && t > A ? "rgba(45,190,108,0.22)" : "rgba(255,255,255,0.06)", border: `4px solid ${sel && t > A ? GREEN : "rgba(255,255,255,0.18)"}` }}>
                <Token jack={r.jack} i={r.i} x={96} y={94} d={140} ring={sel && t > A ? GREEN : GOLD} />
                <div style={{ position: "absolute", left: 190, top: 48, width: w, height: 30, borderRadius: 15, background: sel ? GREEN : "rgba(255,244,220,0.45)" }} />
                <div style={{ position: "absolute", left: 190, top: 100, padding: "4px 26px", borderRadius: 24, background: sel && t > A ? GREEN : RED, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, color: "#fff", transform: `scale(${sel && t > A && t < A + 0.2 ? 0.88 : 1})` }}>{sel && t > A ? "SAVED ✓" : "VOTE"}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 560 - tap * 110, top: 800 - tap * 150, fontSize: 150, lineHeight: 1, zIndex: 6, transform: `rotate(-20deg) scale(${t > A && t < A + 0.15 ? 0.85 : 1})`, opacity: lin(t, A - 0.5, A - 0.3) * (1 - lin(t, A + 0.6, A + 0.9)) }}>👆</div>
        <Sfx at={A} src={S("blip")} vol={0.45} />
        <Sfx at={A + 0.15} src={S("chime")} vol={0.35} />
        {t > A && <Rain at={A} kind="hearts" n={16} area={[200, 700, 380, 900]} />}
        <Cap ml="വോട്ട് ചെയ്ത് സേവ് ചെയ്യാം" en="Vote to save your favourite" y={1310} at={num(props.capAt, A + 0.3)} size={56} />
        <Danish x={880} y={1915} h={460} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: A, pose: "celebrating" }])} />
      </AbsoluteFill>
    );
  }
  // bars
  const target = [0.82, 0.66, 0.9, 0.2];
  const who = [{ i: 12 }, { i: 20 }, { i: 9 }, { jack: true, i: 0 }];
  const exit = ease(lin(t, C, C + 1.3));
  return (
    <AbsoluteFill>
      <Bg />
      <WeekHud on={[5, 6]} at={-1} />
      {target.map((h, i) => {
        const x = 170 + i * 220;
        const g = out(lin(t, A + i * 0.08, A + 1.4)) * h * (t < A + 1.4 ? 1 + 0.05 * Math.sin(t * 9 + i * 3) : 1);
        const H2 = 600 * g;
        const low = i === 3 && t > B;
        const gone = i === 3 ? exit : 0;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 70, top: 1200 - H2, width: 140, height: H2, borderRadius: "20px 20px 0 0", background: low ? `linear-gradient(180deg, ${RED_HI}, #6A0E16)` : `linear-gradient(180deg, ${GREEN}, #0E5A32)`, boxShadow: low ? "0 0 50px rgba(255,60,60,0.8)" : undefined, opacity: 1 - 0.6 * gone }} />
            <div style={{ position: "absolute", left: x - 70, top: 1200 - H2 + 14, width: 140, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 38, color: "#fff", opacity: H2 > 80 ? 1 : 0 }}>{Math.round(g * 40)}%</div>
            {gone < 0.02 && <Token jack={(who[i] as { jack?: boolean }).jack} i={who[i].i} x={x} y={1200 - H2 - 86} d={150} at={0.1 + i * 0.06} ring={low ? RED_HI : GOLD} />}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 60, width: 860, top: 1200, height: 8, background: GOLD }} />
      <Sfx at={A} src={S("rise")} vol={0.35} />
      <Chip ml="കുറവ് വോട്ട്" en="Fewest votes" x={770} y={900} at={B} size={46} bg="rgba(130,16,24,0.95)" />
      <Sfx at={B} src={S("siren")} vol={0.25} />
      {t > C && (
        <>
          <div style={{ position: "absolute", left: 180 + (1 - exit) * 560, top: 1230, zIndex: 6 }}>
            <Jack x={0} y={690} h={470} poses={posesOf(props.jack, [{ at: C, pose: "gaveup" }])} enter="none" at={0} />
            <div style={{ position: "absolute", left: 90, top: 520, fontSize: 130, lineHeight: 1 }}>🧳</div>
          </div>
          <Stamp text="പുറത്ത്!" x={420} y={1330} at={C + 0.5} color={RED_HI} size={100} ml />
          <Sfx at={C + 0.5} src={S("stamp")} vol={0.45} />
        </>
      )}
      <Danish x={880} y={1915} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: B, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

// ═══ recap loop + comment ask ════════════════════════════════════════════
const BbRecap: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const A = num(props.at, 0.3);
  const step = num(props.step, 0.22);
  const C = num(props.commentAt, 2.6);
  const steps = [
    { ic: "🗳️", ml: "നോമിനേഷൻ" },
    { ic: "🎯", ml: "ടാസ്ക്" },
    { ic: "🔒", ml: "ജയിൽ" },
    { ic: "🎤", ml: "വീക്കെൻഡ്" },
    { ic: "📱", ml: "വോട്ട്" },
    { ic: "🚪", ml: "എവിക്ഷൻ" },
  ];
  const cx = 500, cy = 700, R = 300;
  const up = ease(lin(t, C, C + 0.5));
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-up * 110}px) scale(${1 - 0.14 * up})`, transformOrigin: "500px 300px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray="6 22" strokeLinecap="round" opacity={lin(t, A, A + 0.5)} transform={`rotate(${t * 30} ${cx} ${cy})`} />
        </svg>
        {steps.map((s, i) => {
          const a = (i / steps.length) * 6.283 - 1.571;
          const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
          const at = A + i * step;
          return (
            <React.Fragment key={i}>
              <Badge icon={s.ic} x={x} y={y} d={160} at={at} />
              <div style={{ position: "absolute", left: x - 140, width: 280, top: y + 78, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 36, color: CREAM, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill", transform: `scale(${popIn(t, at + 0.1, 0.3)})`, zIndex: 4 }}>{s.ml}</div>
              <Sfx at={at} src={S("pop")} vol={0.28} />
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: cx - 120, top: cy - 150, width: 240, textAlign: "center", transform: `scale(${popIn(t, A + 6 * step + 0.1, 0.45)})`, zIndex: 4 }}>
          <div style={{ fontSize: 170, lineHeight: 1, filter: "drop-shadow(0 0 30px rgba(245,194,75,0.9))" }}>🏆</div>
          <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 44, color: GOLD, WebkitTextStroke: "5px #0B0507", paintOrder: "stroke fill" }}>↻ ഓരോ ആഴ്ചയും</div>
        </div>
        <Sfx at={A + 6 * step + 0.1} src={S("chime")} vol={0.4} />
      </div>
      {t > C && (
        <>
          <div style={{ position: "absolute", left: 90, top: 1090 + (1 - popIn(t, C + 0.15, 0.4)) * 300, width: 800, borderRadius: "40px 40px 40px 8px", background: CREAM, padding: "22px 30px", boxShadow: "0 22px 44px rgba(0,0,0,0.55)", opacity: lin(t, C + 0.15, C + 0.35), boxSizing: "border-box", zIndex: 6 }}>
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 54, lineHeight: 1.2, color: DEEP }}>ഈ സീസണിൽ നിങ്ങളുടെ ഫേവറിറ്റ് ആര്? 💬</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: RED }}>WHO'S YOUR FAVOURITE THIS SEASON?</div>
          </div>
          <Chip ml="👇 കമന്റ് ചെയ്യൂ" en="Comment below" x={400} y={1385} at={C + 0.6} size={50} bg="rgba(130,16,24,0.95)" />
          <Sfx at={C + 0.15} src={S("blip")} vol={0.4} />
        </>
      )}
      <Danish x={880} y={1915} h={440} poses={posesOf(props.poses, [{ at: 0, pose: "confident" }, { at: C, pose: "pointing" }])} />
    </AbsoluteFill>
  );
};

export const BIGGBOSS_SCENES = {
  bbHook: BbHook,
  bbLogo: BbLogo,
  bbIndia: BbIndia,
  bbHouse: BbHouse,
  bbBeats: BbBeats,
  bbTrophy: BbTrophy,
  bbCounter: BbCounter,
  bbCast: BbCast,
  bbWeek: BbWeek,
  bbPhoto: BbPhoto,
  bbTask: BbTask,
  bbJail: BbJail,
  bbAudience: BbAudience,
  bbVote: BbVote,
  bbRecap: BbRecap,
};
