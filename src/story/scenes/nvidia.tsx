import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { fonts } from "../../theme";
import { Particles, useT } from "../../world25/Stage";
import { Danish, Jack, S, num, out, posesOf } from "./biggboss";
import { Frame, has, lin, popIn, rnd, Sfx } from "./ronaldo";
import type { SceneProps } from "./index";

/* "NVIDIA CEO resigned" (nvidia-ceo). Dark tech-newsroom look in NVIDIA green. The user's photos are in
   public/NVIDIA/ (kept as sent); tidy, upscaled copies are in public/NVIDIA/up/. The two women in the reports are
   never shown as photos, only as "?" silhouettes, and the allegation shots carry a REPORTED tag.
   Safe zones: text y 220–1440, nothing text-bearing within 160 px of the right edge. */

const NV = "#76B900";
const NV_HI = "#B6F23C";
const NRED = "#FF3B3B";
const NINK = "#04070A";
const PANEL = "#0C1410";
const PAPER = "#F3F0E6";
const WHITE = "#F4F8EE";
const PINK = "#FF5C93";
const P = (k: string) => `NVIDIA/up/${k}.png`;

const TINT = { green: ["#12301A", "#07120B"], red: ["#3A0C10", "#120607"], pink: ["#3A1026", "#12060C"], blue: ["#0E2440", "#060B14"] } as const;
type Tint = keyof typeof TINT;

/** Near-black board with circuit traces; a bright pulse travels along each trace. */
const BgN: React.FC<{ tint?: Tint }> = ({ tint = "green" }) => {
  const t = useT();
  const [a, b] = TINT[tint];
  const col = tint === "red" ? NRED : tint === "pink" ? PINK : NV;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 36%, ${a} 0%, ${b} 60%, ${NINK} 100%)`, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {new Array(16).fill(0).map((_, i) => {
          const x = Math.round(rnd(i, 1) * 1000 + 40), y = Math.round(rnd(i, 2) * 1800 + 60);
          const h1 = Math.round(120 + rnd(i, 3) * 260) * (i % 2 ? 1 : -1), v = Math.round(100 + rnd(i, 4) * 300), h2 = Math.round(80 + rnd(i, 5) * 220) * (i % 3 ? 1 : -1);
          const d = `M${x},${y} h${h1} l${h1 > 0 ? 40 : -40},40 v${v} h${h2}`;
          const len = Math.abs(h1) + 57 + v + Math.abs(h2);
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={col} strokeWidth={3} opacity={0.13} />
              <path d={d} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" opacity={0.7} strokeDasharray={`36 ${len + 200}`} strokeDashoffset={-(((t * 260 + i * 170) % (len + 236)) - 36)} />
              <circle cx={x} cy={y} r={7} fill="none" stroke={col} strokeWidth={3} opacity={0.22} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: -200, right: -200, bottom: -300, height: 700, background: `radial-gradient(50% 50% at 50% 50%, ${col}33, transparent)` }} />
      <Particles count={30} color={tint === "red" ? "255,90,90" : tint === "pink" ? "255,120,170" : "150,230,40"} size={[2, 4]} speed={0.6} seed="nv" glow rise />
    </AbsoluteFill>
  );
};

/** Caption: Malayalam line + small English line. */
const NCap: React.FC<{ ml: string; en?: string; y?: number; at?: number; size?: number; color?: string; x?: number; w?: number }> = ({ ml, en, y = 1130, at = 0, size = 68, color = WHITE, x = 520, w = 800 }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: x - w / 2, width: w, textAlign: "center", transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), zIndex: 5 }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.18, color, WebkitTextStroke: `6px ${NINK}`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.45)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(27, size * 0.42), letterSpacing: "0.13em", color: NV_HI, textShadow: "0 3px 10px rgba(0,0,0,0.95)", marginTop: 4 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Pill label. */
const Pill: React.FC<{ text: string; sub?: string; x: number; y: number; at?: number; size?: number; color?: string; bg?: string; border?: string; ml?: boolean; rot?: number }> = ({ text, sub, x, y, at = 0, size = 44, color = WHITE, bg = "rgba(6,12,9,0.9)", border = NV, ml, rot = 0 }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, zIndex: 4, whiteSpace: "nowrap", textAlign: "center", padding: `${size * 0.18}px ${size * 0.55}px`, borderRadius: size * 0.6, background: bg, border: `3px solid ${border}`, boxShadow: "0 10px 22px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: ml ? fonts.ml : fonts.latin, fontWeight: 800, fontSize: size, lineHeight: 1.15, color, letterSpacing: ml ? 0 : "0.04em" }}>{text}</div>
      {sub && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: Math.max(22, size * 0.5), letterSpacing: "0.1em", color: border, lineHeight: 1.15 }}>{sub}</div>}
    </div>
  );
};

/** Rubber stamp. */
const NStamp: React.FC<{ text: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number; ml?: boolean }> = ({ text, x, y, at, rot = -9, color = NRED, size = 96, ml }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.16);
  const sc = 2.4 - 1.4 * out(p);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, p * 2), zIndex: 6, whiteSpace: "nowrap", border: `9px solid ${color}`, borderRadius: 18, padding: "4px 30px", background: "rgba(14,4,5,0.82)", boxShadow: `0 0 40px ${color}88`, fontFamily: ml ? fonts.ml : fonts.latin, fontWeight: 800, fontSize: size, letterSpacing: ml ? 0 : "0.06em", color, lineHeight: 1.25 }}>
      {text}
    </div>
  );
};

/** White flash + frame shake helpers for a hit at `at`. */
const Flash: React.FC<{ at: number; color?: string; k?: number }> = ({ at, color = "#fff", k = 0.5 }) => {
  const t = useT();
  if (t < at || t > at + 0.25) return null;
  return <AbsoluteFill style={{ background: color, opacity: k * (1 - (t - at) / 0.25), zIndex: 7 }} />;
};
const shake = (t: number, at: number, amp = 10, len = 0.4) => (t > at && t < at + len ? Math.sin((t - at) * 70) * amp * (1 - (t - at) / len) : 0);

/** The "these are reports" tag that stays on the allegation shots. */
const Reported: React.FC<{ at?: number }> = ({ at = 0.15 }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0) return null;
  const blink = 0.55 + 0.45 * Math.sin(t * 6);
  return (
    <div style={{ position: "absolute", left: 70, top: 236, transform: `scale(${s})`, transformOrigin: "0 50%", zIndex: 6, display: "flex", alignItems: "center", gap: 14, padding: "10px 24px", borderRadius: 14, background: "rgba(8,10,10,0.92)", border: `3px solid ${NRED}` }}>
      <div style={{ width: 18, height: 18, borderRadius: 9, background: NRED, opacity: blink }} />
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 36, color: WHITE, lineHeight: 1.2 }}>റിപ്പോർട്ടുകൾ</div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 28, color: NRED, letterSpacing: "0.12em" }}>REPORTED</div>
    </div>
  );
};

/** Photo card in the channel's NVIDIA look. */
const Photo: React.FC<{ k: string; x: number; y: number; w: number; h: number; at?: number; rot?: number; gray?: number; pos?: string; border?: string; kb?: number; bob?: boolean; children?: React.ReactNode }> = ({ k, x, y, w, h, at = 0, rot = 0, gray = 0, pos = "50% 20%", border = NV, kb = 0.3, bob = true, children }) => (
  <Frame x={x} y={y} w={w} h={h} at={at} rot={rot} src={P(k)} pos={pos} border={border} gray={gray} kb={kb} glow="rgba(118,185,0,0.35)" bob={bob}>
    {children}
  </Frame>
);

/** Unknown-person card: a "?" silhouette, never a real photo. */
const Silhouette: React.FC<{ x: number; y: number; w: number; h: number; at?: number; border?: string; badge?: boolean; scan?: number }> = ({ x, y, w, h, at = 0, border = PINK, badge, scan = -1 }) => {
  const t = useT();
  const s = popIn(t, at, 0.5);
  if (s <= 0) return null;
  const b = Math.sin(t * 1.5 + x * 0.01) * 5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + b + (1 - Math.min(1, s)) * 140, width: w, height: h, opacity: Math.min(1, s * 1.6), transform: `scale(${0.85 + 0.15 * s})`, borderRadius: 26, overflow: "hidden", border: `8px solid ${border}`, background: "linear-gradient(170deg, #2A2F36, #101318)", boxShadow: `0 22px 40px rgba(0,0,0,0.55), 0 0 60px ${border}55` }}>
      <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "92%" }}>
        <path d="M30,44 Q28,14 50,14 Q72,14 70,44 Q74,64 68,66 L32,66 Q26,64 30,44 Z" fill="#4A515C" />
        <circle cx={50} cy={40} r={15} fill="#5A626E" />
        <path d="M14,120 Q16,72 50,70 Q84,72 86,120 Z" fill="#5A626E" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: "24%", textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: w * 0.34, color: WHITE, opacity: 0.92, textShadow: "0 6px 18px rgba(0,0,0,0.8)", transform: `rotate(${Math.sin(t * 2.2) * 6}deg)` }}>?</div>
      {badge && has(P("nvidia-eye")) && (
        <div style={{ position: "absolute", left: 14, top: 14, width: w * 0.3, height: w * 0.2, borderRadius: 10, background: "#0A0F0C", border: `3px solid ${NV}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile(P("nvidia-eye"))} style={{ width: "74%", height: "74%", objectFit: "contain" }} />
        </div>
      )}
      {scan >= 0 && <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 10, background: NRED, boxShadow: `0 0 26px ${NRED}`, opacity: 0.85 }} />}
    </div>
  );
};

const Logo: React.FC<{ k: string; x: number; y: number; w: number; h: number; at?: number; plate?: boolean }> = ({ k, x, y, w, h, at = 0, plate = true }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${s})`, zIndex: 3, borderRadius: 22, background: plate ? "rgba(6,10,8,0.9)" : "transparent", border: plate ? `3px solid ${NV}` : undefined, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: plate ? "0 12px 26px rgba(0,0,0,0.5)" : undefined }}>
      {has(P(k)) && <Img src={staticFile(P(k))} style={{ width: "80%", height: "76%", objectFit: "contain" }} />}
    </div>
  );
};

/** Dark app window with a title bar. */
const Panel: React.FC<{ x: number; y: number; w: number; h: number; title: string; at?: number; color?: string; dx?: number; children?: React.ReactNode }> = ({ x, y, w, h, title, at = 0, color = NV, dx = 0, children }) => {
  const t = useT();
  const s = popIn(t, at, 0.45);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x + dx, top: y + (1 - Math.min(1, s)) * 120, width: w, height: h, opacity: Math.min(1, s * 1.6), transform: `scale(${0.9 + 0.1 * s})`, borderRadius: 26, overflow: "hidden", background: PANEL, border: `4px solid ${color}`, boxShadow: `0 26px 50px rgba(0,0,0,0.6), 0 0 60px ${color}44` }}>
      <div style={{ height: 66, background: `${color}26`, borderBottom: `3px solid ${color}`, display: "flex", alignItems: "center", gap: 12, padding: "0 22px" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
        ))}
        <div style={{ marginLeft: 12, fontFamily: fonts.latin, fontWeight: 800, fontSize: 32, letterSpacing: "0.1em", color }}>{title}</div>
      </div>
      {children}
    </div>
  );
};

/** Drawn graphics card (so the two rivals match). */
const GpuCard: React.FC<{ x: number; y: number; w: number; color: string; logo: string; rot?: number; flipX?: number }> = ({ x, y, w, color, logo, rot = 0, flipX = 1 }) => {
  const t = useT();
  const h = w * 0.5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scaleX(${flipX})`, zIndex: 3 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "linear-gradient(170deg, #2A2F33, #121416)", border: `6px solid ${color}`, boxShadow: `0 20px 40px rgba(0,0,0,0.6), 0 0 50px ${color}77` }} />
      {[0.27, 0.73].map((fx) => (
        <div key={fx} style={{ position: "absolute", left: w * fx - h * 0.36, top: h * 0.14, width: h * 0.72, height: h * 0.72, borderRadius: "50%", background: "#0A0C0D", border: `4px solid ${color}` }}>
          <div style={{ position: "absolute", inset: 0, transform: `rotate(${t * 520}deg)` }}>
            {[0, 1, 2, 3, 4, 5].map((b) => (
              <div key={b} style={{ position: "absolute", left: "46%", top: "6%", width: "8%", height: "44%", borderRadius: 8, background: color, opacity: 0.8, transformOrigin: "50% 100%", transform: `rotate(${b * 60}deg) skewX(14deg)` }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: "38%", top: "38%", width: "24%", height: "24%", borderRadius: "50%", background: "#222" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: "34%", right: "34%", bottom: -h * 0.05, height: h * 0.3, borderRadius: 10, background: "#07090A", border: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {has(P(logo)) && <Img src={staticFile(P(logo))} style={{ width: "82%", height: "74%", objectFit: "contain" }} />}
      </div>
    </div>
  );
};

/** Drawn black leather jacket (the emoji is a blue coat). x,y = top centre of the collar. */
const Jacket: React.FC<{ x: number; y: number; w: number; scale?: number; rot?: number; z?: number }> = ({ x, y, w, scale = 1, rot = 0, z = 4 }) => (
  <svg width={w} height={w * 1.1} viewBox="0 0 200 220" style={{ position: "absolute", left: x - w / 2, top: y, overflow: "visible", transform: `scale(${scale}) rotate(${rot}deg)`, transformOrigin: "50% 0%", zIndex: z, filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.6))" }}>
    <path d="M62,14 L24,34 L4,150 L34,160 L44,96 L44,212 L156,212 L156,96 L166,160 L196,150 L176,34 L138,14 L100,40 Z" fill="#17181B" stroke="#3A3D44" strokeWidth={5} strokeLinejoin="round" />
    <path d="M62,14 L100,40 L84,78 L58,40 Z" fill="#25272C" stroke="#3A3D44" strokeWidth={4} strokeLinejoin="round" />
    <path d="M138,14 L100,40 L116,78 L142,40 Z" fill="#25272C" stroke="#3A3D44" strokeWidth={4} strokeLinejoin="round" />
    <line x1={100} y1={44} x2={100} y2={210} stroke="#9AA0AA" strokeWidth={4} strokeDasharray="5 5" />
    <path d="M56,150 L84,150 M116,150 L144,150" stroke="#3A3D44" strokeWidth={5} strokeLinecap="round" />
    <path d="M52,60 Q60,120 52,200" fill="none" stroke="#2E3036" strokeWidth={4} />
    <path d="M148,60 Q140,120 148,200" fill="none" stroke="#2E3036" strokeWidth={4} />
    <path d="M70,100 L90,96" stroke="#55585F" strokeWidth={3} strokeLinecap="round" />
  </svg>
);

/** Drawn AI chip. */
const ChipArt: React.FC<{ x: number; y: number; w: number; scale?: number; opacity?: number }> = ({ x, y, w, scale = 1, opacity = 1 }) => {
  const t = useT();
  return (
    <svg width={w} height={w} viewBox="-100 -100 200 200" style={{ position: "absolute", left: x - w / 2, top: y - w / 2, transform: `scale(${scale})`, opacity, zIndex: 3, overflow: "visible", filter: `drop-shadow(0 0 30px ${NV})` }}>
      {[-54, -18, 18, 54].map((v) => (
        <g key={v} stroke={NV_HI} strokeWidth={8} strokeLinecap="round">
          <line x1={v} y1={-96} x2={v} y2={-70} />
          <line x1={v} y1={70} x2={v} y2={96} />
          <line x1={-96} y1={v} x2={-70} y2={v} />
          <line x1={70} y1={v} x2={96} y2={v} />
        </g>
      ))}
      <rect x={-70} y={-70} width={140} height={140} rx={18} fill="#0E1810" stroke={NV} strokeWidth={8} />
      <rect x={-44} y={-44} width={88} height={88} rx={10} fill="none" stroke={NV_HI} strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(t * 5)} />
      <text x={0} y={20} textAnchor="middle" fontFamily="Noto Sans, sans-serif" fontWeight={800} fontSize={58} fill={NV_HI}>AI</text>
    </svg>
  );
};

type M = { at: number; pose: string }[];
const Host: React.FC<{ props: Record<string, unknown>; d: M; x?: number; h?: number; side?: "L" | "R"; at?: number }> = ({ props, d, x, h = 600, side = "L", at = 0.1 }) => (
  <Danish x={x ?? (side === "L" ? 230 : 850)} y={1915} h={h} flip={side === "R"} enter={side === "L" ? "slideL" : "slideR"} at={at} poses={posesOf(props.poses, d as never)} />
);

// ─── 1: BREAKING — Jensen Huang resigned ─────────────────────────────────
const NvBreaking: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const stampAt = num(props.stampAt, dur * 0.75);
  const barIn = out(lin(t, 0.05, 0.3));
  const sx = shake(t, stampAt, 14);
  return (
    <AbsoluteFill>
      <BgN tint="red" />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <div style={{ position: "absolute", left: -1100 + 1100 * barIn, top: 240, width: 1080, height: 110, background: `linear-gradient(90deg, ${NRED}, #B3121A)`, boxShadow: "0 14px 30px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", zIndex: 4 }}>
          <div style={{ marginLeft: 70, padding: "2px 18px", background: "#fff", color: "#B3121A", fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.08em", borderRadius: 8 }}>LIVE</div>
          <div style={{ marginLeft: 26, fontFamily: fonts.latin, fontWeight: 800, fontSize: 64, letterSpacing: "0.1em", color: "#fff", opacity: 0.75 + 0.25 * Math.sin(t * 9) }}>BREAKING NEWS</div>
        </div>
        <Pill text="ലോകത്തിലെ വമ്പൻ AI ചിപ്പ് നിർമ്മാതാവ്" sub="ONE OF THE BIGGEST AI CHIP MAKERS" x={520} y={430} at={num(props.pillAt, 0.9)} size={40} ml />
        <ChipArt x={520} y={820} w={420} scale={popIn(t, num(props.pillAt, 0.9) + 0.25, 0.45) * (1 + 0.03 * Math.sin(t * 4))} opacity={1 - lin(t, num(props.photoAt, 1.6) - 0.25, num(props.photoAt, 1.6))} />
        <Logo k="nvidia-logo" x={520} y={560} w={250} h={170} at={num(props.logoAt, 2.6)} />
        <Photo k="jensen" x={520} y={890} w={540} h={470} at={num(props.photoAt, 1.6)} />
        <Pill text="Jensen Huang" sub="NVIDIA CEO" x={520} y={1140} at={num(props.photoAt, 1.6) + 0.25} size={50} />
        <NStamp text="രാജിവെച്ചു!" x={520} y={880} at={stampAt} size={120} ml rot={-11} />
        <NCap ml="CEO രാജിവെച്ചു!" en="The CEO has resigned" y={1250} at={stampAt + 0.3} size={74} />
      </AbsoluteFill>
      <Flash at={stampAt} color="#FF5A4A" k={0.45} />
      <Sfx at={0.05} src={S("sting")} vol={0.4} />
      <Sfx at={0.05} src={S("whoosh")} vol={0.3} />
      <Sfx at={num(props.logoAt, 2.6)} src={S("pop")} vol={0.4} />
      <Sfx at={num(props.photoAt, 1.6)} src={S("whoosh")} vol={0.35} />
      <Sfx at={stampAt} src={S("stamp")} vol={0.6} />
      <Sfx at={stampAt} src={S("impact")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: stampAt, pose: "curious" }]} at={0.6} h={470} />
    </AbsoluteFill>
  );
};

// ─── 2: why? ──────────────────────────────────────────────────────────────
const NvQuestion: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const at = num(props.at, 0.25);
  const s = popIn(t, at, 0.5);
  return (
    <AbsoluteFill>
      <BgN />
      <Photo k="jensen" x={520} y={700} w={600} h={540} at={0} gray={0.85} />
      <div style={{ position: "absolute", left: 520 - 300, top: 700 - 330, width: 600, height: 660, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 620, color: NV_HI, transform: `scale(${s}) rotate(${(1 - Math.min(1, s)) * -200 + Math.sin(t * 2.4) * 7}deg)`, textShadow: `0 0 70px ${NV}, 0 12px 0 rgba(0,0,0,0.5)`, WebkitTextStroke: `10px ${NINK}`, paintOrder: "stroke fill", zIndex: 4 }}>?</div>
      {[0, 1, 2, 3].map((i) => {
        const k = popIn(t, at + 0.25 + i * 0.12, 0.35);
        return <div key={i} style={{ position: "absolute", left: [110, 800, 170, 760][i], top: [380, 420, 930, 960][i] + Math.sin(t * 2 + i) * 14, fontFamily: fonts.latin, fontWeight: 800, fontSize: 130, color: WHITE, opacity: 0.8 * Math.min(1, k), transform: `scale(${k}) rotate(${[-18, 14, 10, -12][i]}deg)`, zIndex: 3 }}>?</div>;
      })}
      <NCap ml="കാരണം എന്താണ്?" en="Why?" at={at + 0.2} size={84} />
      <Sfx at={at} src={S("rise")} vol={0.35} />
      <Sfx at={at + 0.35} src={S("pop")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "curious" }, { at: at + 0.6, pose: "thinking" }]} side="R" />
    </AbsoluteFill>
  );
};

// ─── 3: "it's a bit of a comedy, come" — Danish only ─────────────────────
const NvComedy: React.FC<SceneProps> = ({ props }) => {
  const t = useT();
  const at = num(props.at, 0.35);
  const E = ["😂", "🍿", "🤣", "😅", "🍿", "😂", "🤭", "🍿"];
  return (
    <AbsoluteFill>
      <BgN tint="blue" />
      {E.map((e, i) => {
        const a0 = at + i * 0.13;
        const k = popIn(t, a0, 0.4);
        if (k <= 0) return null;
        const ang = -Math.PI / 2 + (i - 3.5) * 0.42;
        const r = 330 + 60 * (i % 2) + Math.sin(t * 2 + i) * 14;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * r * 1.15 - 70, top: 1050 + Math.sin(ang) * r - 70, fontSize: 130, transform: `scale(${k}) rotate(${Math.sin(t * 3 + i) * 12}deg)`, zIndex: 3 }}>{e}</div>;
      })}
      <NCap ml="സംഭവം ഇച്ചിരി കോമഡിയാണ്!" en="It's a bit of a comedy… come, I'll tell you" y={260} at={at} size={72} />
      <Sfx at={at} src={S("pop")} vol={0.4} />
      <Sfx at={at + 0.4} src={S("blip")} vol={0.3} />
      <Danish x={540} y={1900} h={980} enter="rise" at={0.05} poses={posesOf(props.poses, [{ at: 0, pose: "explaining" }, { at: num(props.at2, 1.5), pose: "helping" }] as never)} />
    </AbsoluteFill>
  );
};

// ─── 4/5: NVIDIA vs AMD → a different competition ────────────────────────
const NvVersus: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const love = props.v === "love";
  const at = num(props.at, love ? dur * 0.45 : dur * 0.55); // clash (amd) / flip (love)
  const enter = love ? 1 : out(lin(t, 0.5, 0.95));
  const run = love ? 1 : Easing.in(Easing.cubic)(lin(t, at - 0.3, at));
  const rec = love ? 0 : Math.sin(Math.min(1, lin(t, at, at + 0.5)) * Math.PI) * 60;
  const lx = -300 + 520 * enter + 70 * run - rec, rx = 1380 - 520 * enter - 70 * run + rec;
  const flip = love ? lin(t, at, at + 0.5) : 0;
  const fx = Math.cos(flip * Math.PI); // 1 → -1
  const sx = shake(t, at, love ? 6 : 16);
  const cy = 700;
  return (
    <AbsoluteFill>
      <BgN tint={love && t > at + 0.25 ? "pink" : "green"} />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <Pill text={love ? "പക്ഷേ പുള്ളിയുടെ ജീവിതത്തിൽ…" : "നമ്മൾ വിചാരിച്ചത്"} sub={love ? "BUT IN HIS LIFE…" : "WHAT WE ALL THOUGHT"} x={520} y={310} at={0.15} size={48} ml />
        <GpuCard x={lx} y={cy} w={420} color={NV} logo="nvidia-eye" rot={-6 + rec * 0.1} />
        {fx > 0 ? (
          <GpuCard x={rx} y={cy} w={420} color={NRED} logo="amd-logo" rot={6 - rec * 0.1} flipX={fx} />
        ) : (
          <div style={{ position: "absolute", left: rx - 210, top: cy - 150, width: 420, height: 300, transform: `rotate(6deg) scaleX(${-fx})`, borderRadius: 26, background: "linear-gradient(170deg, #5A1436, #26081A)", border: `6px solid ${PINK}`, boxShadow: `0 20px 40px rgba(0,0,0,0.6), 0 0 70px ${PINK}99`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, zIndex: 3 }}>
            <div style={{ fontSize: 150, transform: `scale(${1 + 0.1 * Math.sin(t * 9)})` }}>❤️</div>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 170, color: WHITE }}>?</div>
          </div>
        )}
        <div style={{ position: "absolute", left: 540 - 90, top: cy - 90, width: 180, height: 180, borderRadius: 90, background: NINK, border: `6px solid ${WHITE}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 84, color: WHITE, transform: `scale(${love ? 1 : popIn(t, at, 0.3)})`, zIndex: 5, boxShadow: "0 0 50px rgba(255,255,255,0.4)" }}>VS</div>
        {!love &&
          t > at &&
          new Array(14).fill(0).map((_, i) => {
            const p = lin(t, at, at + 0.6);
            const a = (i / 14) * Math.PI * 2;
            return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * p * (180 + rnd(i, 7) * 200), top: cy + Math.sin(a) * p * (180 + rnd(i, 8) * 200), width: 14, height: 14, borderRadius: 7, background: i % 2 ? NV_HI : "#FFD24A", opacity: 1 - p, zIndex: 6 }} />;
          })}
        {love &&
          t > at + 0.3 &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const p = ((t - at - 0.3) * 0.5 + i * 0.17) % 1;
            return <div key={i} style={{ position: "absolute", left: 640 + i * 46 + Math.sin(t * 2 + i) * 20, top: cy - 120 - p * 330, fontSize: 60, opacity: 1 - p, zIndex: 4 }}>💗</div>;
          })}
        <Pill text="NVIDIA" x={lx} y={cy + 190} at={love ? 0 : at - 0.25} size={46} />
        {fx > 0 && <Pill text="AMD" x={rx} y={cy + 190} at={love ? 0 : at - 0.1} size={46} border={NRED} />}
        {love ? <NCap ml="വേറൊരു competition!" en="A different kind of competition" at={at + 0.4} size={76} /> : <NCap ml="NVIDIA vs AMD" en="The biggest fight in AI" at={at + 0.15} size={84} />}
      </AbsoluteFill>
      {!love && <Flash at={at} k={0.5} />}
      {!love && <Sfx at={0.5} src={S("whoosh")} vol={0.35} />}
      {!love && <Pill text="🏆 ഏറ്റവും വലിയ competition" sub="THE BIGGEST COMPETITION" x={520} y={440} at={num(props.at0, at - 1.0)} size={40} ml />}
      {!love && <Sfx at={at} src={S("sword")} vol={0.5} />}
      {!love && <Sfx at={at} src={S("impact")} vol={0.4} />}
      {love && <Sfx at={at} src={S("whoosh")} vol={0.4} />}
      {love && <Sfx at={at + 0.3} src={S("heartbeat")} vol={0.6} />}
      {love && <Sfx at={at + 0.45} src={S("chime")} vol={0.35} />}
      <Host props={props} d={love ? [{ at: 0, pose: "explaining" }, { at: at + 0.3, pose: "curious" }] : [{ at: 0, pose: "thinking" }, { at: at, pose: "presenting" }]} side={love ? "R" : "L"} h={love ? 540 : 600} />
    </AbsoluteFill>
  );
};

// ─── 6a: reports of a relationship with Alice Huang ──────────────────────
const NvPair: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.3); // her card
  const at2 = num(props.at2, at + 1.2); // "Chinese business executive"
  const line = lin(t, at + 0.3, at + 1.0);
  return (
    <AbsoluteFill>
      <BgN tint="pink" />
      <Reported />
      <Photo k="jensen" x={280} y={640} w={400} h={480} at={0.1} rot={-3} />
      <Pill text="Jensen Huang" x={280} y={920} at={0.4} size={40} />
      <Silhouette x={760} y={640} w={380} h={480} at={at} />
      <Pill text="Alice Huang" x={740} y={920} at={at + 0.25} size={40} border={PINK} />
      <Pill text="ചൈനീസ് ബിസിനസ് എക്സിക്യൂട്ടീവ്" sub="CHINESE BUSINESS EXECUTIVE" x={520} y={1030} at={at2} size={40} ml border={PINK} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 4, overflow: "visible" }}>
        <path d="M440,600 Q520,520 600,600" fill="none" stroke={PINK} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" pathLength={100} strokeDashoffset={0} opacity={line} />
      </svg>
      <div style={{ position: "absolute", left: 520 - 55, top: 500, fontSize: 110, transform: `scale(${popIn(t, at + 0.9, 0.4) * (1 + 0.08 * Math.sin(t * 8))})`, zIndex: 5 }}>💗</div>
      <NCap ml="ബന്ധമുണ്ടായിരുന്നുവെന്ന് റിപ്പോർട്ട്" en="Reports of a relationship" y={1150} at={at + 1.0} size={60} />
      <Sfx at={at} src={S("whoosh")} vol={0.3} />
      <Sfx at={at + 0.9} src={S("heartbeat")} vol={0.55} />
      <Sfx at={at2} src={S("pop")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "pointing" }]} h={540} />
    </AbsoluteFill>
  );
};

// ─── 6b: suspected link to Chinese intelligence ──────────────────────────
const NvSuspect: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.2); // US authorities
  const at2 = num(props.at2, dur * 0.5); // intelligence link
  const stampAt = num(props.stampAt, dur * 0.78);
  const scan = t > at ? ((t - at) * 0.6) % 1 : -1;
  const mg = lin(t, at, at + 0.6);
  const mx = 520 + Math.sin((t - at) * 2.2) * 110, my = 640 + Math.cos((t - at) * 1.7) * 90;
  const link = lin(t, at2, at2 + 0.5);
  return (
    <AbsoluteFill>
      <BgN tint="red" />
      <Reported />
      <Silhouette x={520} y={660} w={440} h={540} at={0.05} border={NRED} scan={scan} />
      <Pill text="🇺🇸 അമേരിക്കൻ അധികൃതർ" sub="US AUTHORITIES" x={300} y={400} at={at} size={38} ml border="#7FB2FF" />
      {t > at && (
        <div style={{ position: "absolute", left: mx - 110, top: my - 110, width: 220, height: 220, opacity: mg, zIndex: 5 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `14px solid ${WHITE}`, background: "rgba(160,220,255,0.16)", boxShadow: "0 0 40px rgba(255,255,255,0.5)" }} />
          <div style={{ position: "absolute", left: 186, top: 186, width: 110, height: 26, borderRadius: 13, background: WHITE, transformOrigin: "0 50%", transform: "rotate(45deg)" }} />
        </div>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3 }}>
        <path d="M520,930 L520,1000" stroke={NRED} strokeWidth={8} strokeDasharray="14 14" opacity={link} />
      </svg>
      <Pill text="🕵️ ചൈനീസ് ഇന്റലിജൻസ് ബന്ധം?" sub="LINK TO CHINESE INTELLIGENCE?" x={520} y={1050} at={at2} size={40} ml border={NRED} />
      <NStamp text="സംശയം മാത്രം" x={520} y={690} at={stampAt} size={92} ml />
      <NCap ml="സംശയിച്ചിരുന്നുവെന്ന് റിപ്പോർട്ട്" en="Suspected, not proven" y={1150} at={stampAt + 0.3} size={60} />
      <Sfx at={at} src={S("ping")} vol={0.4} />
      <Sfx at={at2} src={S("siren")} vol={0.3} />
      <Sfx at={stampAt} src={S("stamp")} vol={0.6} />
      <Host props={props} d={[{ at: 0, pose: "focused" }, { at: at2, pose: "curious" }, { at: stampAt, pose: "explaining" }]} side="R" h={540} />
    </AbsoluteFill>
  );
};

// ─── 7: personal matter → national security ──────────────────────────────
const NvMeter: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.5);
  const sw = Easing.out(Easing.back(1.6))(lin(t, at, at + 0.7));
  const ang = -68 + 136 * sw + (sw >= 1 ? Math.sin(t * 30) * 2.5 : 0);
  const alarm = t > at + 0.5 ? 0.5 + 0.5 * Math.sin((t - at) * 12) : 0;
  const cx = 520, cy = 860, R = 360;
  return (
    <AbsoluteFill>
      <BgN tint={t > at + 0.4 ? "red" : "pink"} />
      <Reported />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 40%, rgba(255,40,40,${0.25 * alarm}), transparent)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3, overflow: "visible" }}>
        <path d={`M${cx - R},${cy} A${R},${R} 0 0 1 ${cx},${cy - R}`} fill="none" stroke={PINK} strokeWidth={54} strokeLinecap="round" opacity={0.9} />
        <path d={`M${cx},${cy - R} A${R},${R} 0 0 1 ${cx + R},${cy}`} fill="none" stroke={NRED} strokeWidth={54} strokeLinecap="round" opacity={0.95} />
        {new Array(9).fill(0).map((_, i) => {
          const a = Math.PI * (1 - i / 8);
          return <line key={i} x1={cx + Math.cos(a) * (R - 48)} y1={cy - Math.sin(a) * (R - 48)} x2={cx + Math.cos(a) * (R - 80)} y2={cy - Math.sin(a) * (R - 80)} stroke={WHITE} strokeWidth={6} opacity={0.6} />;
        })}
        <g transform={`rotate(${ang} ${cx} ${cy})`}>
          <path d={`M${cx - 16},${cy} L${cx},${cy - R + 60} L${cx + 16},${cy} Z`} fill={WHITE} />
        </g>
        <circle cx={cx} cy={cy} r={34} fill={WHITE} />
        <circle cx={cx} cy={cy} r={14} fill={NINK} />
      </svg>
      <div style={{ position: "absolute", left: 150, top: 420, fontSize: 120, transform: `scale(${popIn(t, 0.3, 0.4)})`, zIndex: 4 }}>❤️</div>
      <div style={{ position: "absolute", left: 770, top: 420, fontSize: 120, transform: `scale(${popIn(t, at, 0.4) * (1 + 0.1 * alarm)})`, zIndex: 4 }}>🛡️</div>
      <Pill text="വ്യക്തിപരം" sub="PERSONAL" x={230} y={960} at={0.35} size={44} ml border={PINK} />
      <Pill text="ദേശീയ സുരക്ഷ" sub="NATIONAL SECURITY" x={720} y={960} at={at + 0.2} size={44} ml border={NRED} />
      <NCap ml="വലിയ വിവാദത്തിലേക്ക്!" en="Now a national-security controversy" y={1090} at={at + 0.6} size={72} />
      <Sfx at={at} src={S("rise")} vol={0.4} />
      <Sfx at={at + 0.5} src={S("siren")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at + 0.4, pose: "curious" }]} />
    </AbsoluteFill>
  );
};

// ─── 8: reports of another NVIDIA executive ──────────────────────────────
const NvSecond: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.3);
  const sheets = [
    { x: 300, y: 620, r: -8, a: 0.1, head: "REPORT #1" },
    { x: 360, y: 700, r: 5, a: at, head: "REPORT #2" },
  ];
  return (
    <AbsoluteFill>
      <BgN tint="pink" />
      <Reported />
      {sheets.map((sh, i) => {
        const p = lin(t, sh.a, sh.a + 0.35);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: sh.x - 190, top: sh.y - 230 - (1 - out(p)) * 900, width: 380, height: 460, transform: `rotate(${sh.r + (1 - p) * 30}deg)`, background: PAPER, borderRadius: 10, boxShadow: "0 24px 40px rgba(0,0,0,0.6)", padding: 26, zIndex: 3 }}>
            <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, color: "#141414", borderBottom: "5px solid #141414", paddingBottom: 6 }}>{sh.head}</div>
            {[0, 1, 2, 3, 4, 5, 6].map((l) => (
              <div key={l} style={{ height: 14, borderRadius: 7, background: "#B9B4A6", marginTop: 26, width: `${[100, 92, 96, 70, 100, 88, 55][l]}%` }} />
            ))}
          </div>
        );
      })}
      <Silhouette x={740} y={680} w={360} h={460} at={at + 0.3} badge />
      <Pill text="മറ്റൊരു NVIDIA എക്സിക്യൂട്ടീവ്" sub="ANOTHER NVIDIA EXECUTIVE" x={520} y={1010} at={at + 0.6} size={42} ml border={PINK} />
      <NCap ml="അതുമാത്രമല്ല…" en="And that's not all" y={1120} at={0.2} size={74} />
      <Sfx at={0.1} src={S("page")} vol={0.5} />
      <Sfx at={at} src={S("page")} vol={0.5} />
      <Sfx at={at + 0.3} src={S("thud")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at + 0.3, pose: "curious" }]} side="R" h={560} />
    </AbsoluteFill>
  );
};

// ─── 9/10: GPU benchmark → CEO under investigation ───────────────────────
const NvBench: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const probe = props.v === "probe";
  const at = num(props.at, probe ? dur * 0.3 : 0.5); // bars start / glitch
  const gl = probe && t > at && t < at + 0.45;
  const after = probe && t >= at + 0.22;
  const dx = gl ? (rnd(Math.floor(t * 30), 3) - 0.5) * 60 : 0;
  const BAR = [
    { n: "RTX 3090", v: 0.42 },
    { n: "RTX 4090", v: 0.66 },
    { n: "RTX 5090", v: 0.96 },
  ];
  const grow = probe ? 1 : out(lin(t, at, at + 1.6));
  const fps = Math.round(60 + 180 * grow + (grow >= 1 ? Math.sin(t * 9) * 3 : 0));
  const col = after ? NRED : NV;
  const mx = 300 + Math.sin((t - at) * 2) * 70, my = 300 + Math.cos((t - at) * 1.6) * 50;
  return (
    <AbsoluteFill>
      <BgN tint={after ? "red" : "green"} />
      <Panel x={80} y={260} w={860} h={probe ? 640 : 600} title={after ? "CEO · INVESTIGATION" : "GPU BENCHMARK"} at={0.05} color={col} dx={dx}>
        {!after ? (
          <div style={{ padding: "30px 34px" }}>
            {BAR.map((b, i) => (
              <div key={b.n} style={{ marginBottom: 22 }}>
                <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, color: WHITE, marginBottom: 8 }}>{b.n}</div>
                <div style={{ height: 50, borderRadius: 12, background: "#16211A" }}>
                  <div style={{ height: "100%", width: `${b.v * 100 * Math.min(1, grow * (1.25 - i * 0.1))}%`, borderRadius: 12, background: `linear-gradient(90deg, ${NV}, ${NV_HI})`, boxShadow: `0 0 20px ${NV}` }} />
                </div>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 6 }}>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 100, color: NV_HI, lineHeight: 1 }}>{fps}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 50, color: WHITE }}>FPS</div>
            </div>
          </div>
        ) : (
          <div style={{ position: "relative", height: 570 }}>
            <div style={{ position: "absolute", left: 40, top: 40, width: 400, height: 440, borderRadius: 16, overflow: "hidden", border: `5px solid ${PAPER}`, transform: "rotate(-3deg)" }}>
              {has(P("jensen")) && <Img src={staticFile(P("jensen"))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: "grayscale(0.4)" }} />}
            </div>
            <div style={{ position: "absolute", left: 480, top: 60, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, color: "#FFB3B3", lineHeight: 1.6 }}>
              <div>SUBJECT: CEO</div>
              <div>FILE: PERSONAL LIFE</div>
              <div style={{ color: NRED }}>STATUS: OPEN ●</div>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ position: "absolute", left: 480, top: 270 + i * 60, width: [320, 260, 300][i], height: 22, borderRadius: 11, background: "#3A1418" }} />
            ))}
            <div style={{ position: "absolute", left: mx - 90, top: my - 90, width: 180, height: 180 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `12px solid ${WHITE}`, background: "rgba(160,220,255,0.18)" }} />
              <div style={{ position: "absolute", left: 152, top: 152, width: 90, height: 22, borderRadius: 11, background: WHITE, transformOrigin: "0 50%", transform: "rotate(45deg)" }} />
            </div>
          </div>
        )}
      </Panel>
      {gl &&
        [0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 260 + rnd(Math.floor(t * 30), i) * 640, height: 14 + rnd(i, Math.floor(t * 30)) * 50, background: i % 2 ? "rgba(255,60,60,0.55)" : "rgba(120,255,60,0.45)", zIndex: 6, mixBlendMode: "screen" }} />
        ))}
      {!probe && <Photo k="card" x={520} y={1005} w={500} h={220} at={num(props.at2, 1.4)} pos="50% 50%" kb={0.5} />}
      {probe ? <NCap ml="ഇപ്പോൾ CEO-യുടെ personal life!" en="Now it's the CEO under investigation" y={950} at={at + 0.5} size={66} /> : <NCap ml="ഇത്രയും കാലം: GPU benchmark" en="Until now we benchmarked the GPUs" y={1150} at={0.4} size={62} />}
      {!probe && <Sfx at={at} src={S("rise")} vol={0.4} />}
      {probe && <Sfx at={at} src={S("blip")} vol={0.5} />}
      {probe && <Sfx at={at + 0.22} src={S("thud")} vol={0.5} />}
      {probe && <Sfx at={at + 0.5} src={S("ping")} vol={0.4} />}
      <Host props={props} d={probe ? [{ at: 0, pose: "presenting" }, { at: at + 0.3, pose: "curious" }] : [{ at: 0, pose: "explaining" }]} side={probe ? "R" : "L"} h={probe ? 640 : 520} />
    </AbsoluteFill>
  );
};

// ─── 11: the loss is not small — the stock falls ─────────────────────────
const NvStock: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.4);
  const pts: [number, number][] = [[0, 300], [70, 280], [140, 290], [210, 240], [280, 250], [350, 200], [420, 190], [480, 150], [540, 140], [560, 330], [620, 350], [700, 390], [780, 380]];
  const rise = lin(t, 0.2, at), fall = lin(t, at, at + 0.5);
  const n = rise < 1 ? 1 + rise * 7.99 : 9 + fall * 3.99;
  const full = Math.floor(n), fr = n - full;
  const shown = pts.slice(0, full);
  if (full < pts.length) shown.push([pts[full - 1][0] + (pts[full][0] - pts[full - 1][0]) * fr, pts[full - 1][1] + (pts[full][1] - pts[full - 1][1]) * fr]);
  const last = shown[shown.length - 1];
  const red = t > at;
  const pct = Math.round(13 * out(lin(t, at, at + 0.7)));
  const sx = shake(t, at + 0.1, 12);
  return (
    <AbsoluteFill>
      {has(P("hq")) && <Img src={staticFile(P("hq"))} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.7) brightness(0.3)", transform: `scale(${1.1 + 0.04 * lin(t, 0, dur)})` }} />}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,7,10,0.5), rgba(${red ? "40,6,8" : "6,20,10"},0.82))` }} />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <Panel x={80} y={270} w={860} h={500} title="NVDA · NASDAQ" at={0.05} color={red ? NRED : NV}>
          <svg width={860} height={400} viewBox="-30 60 860 400" style={{ position: "absolute", left: 0, top: 80 }}>
            {[120, 200, 280, 360].map((y) => (
              <line key={y} x1={0} y1={y} x2={800} y2={y} stroke="#22302A" strokeWidth={2} />
            ))}
            <path d={`M${shown.map((p) => p.join(",")).join(" L")}`} fill="none" stroke={red ? NRED : NV_HI} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={last[0]} cy={last[1]} r={14} fill={red ? NRED : NV_HI} />
          </svg>
        </Panel>
        {red && (
          <div style={{ position: "absolute", left: 170, top: 790, width: 700, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 190, color: NRED, lineHeight: 1, transform: `scale(${popIn(t, at, 0.35)})`, WebkitTextStroke: `8px ${NINK}`, paintOrder: "stroke fill", textShadow: `0 0 50px ${NRED}`, zIndex: 5 }}>▼ {pct}%</div>
        )}
        <Pill text="രാജി വാർത്തയ്ക്ക് പിന്നാലെ, രാവിലത്തെ ട്രേഡിങ്ങിൽ" sub="EARLY TRADING AFTER THE NEWS · 12 NOV" x={520} y={1040} at={at + 0.6} size={30} ml border={NRED} />
        <NCap ml="നഷ്ടം ചെറുതല്ല!" en="Not a small loss" y={1110} at={at + 0.3} size={80} />
      </AbsoluteFill>
      <Sfx at={at} src={S("whistle")} vol={0.25} />
      <Sfx at={at + 0.45} src={S("thud")} vol={0.6} />
      <Sfx at={at + 0.5} src={S("coins")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at + 0.3, pose: "curious" }]} h={500} />
    </AbsoluteFill>
  );
};

// ─── 12: not just a CEO ──────────────────────────────────────────────────
const NvBadges: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.25); // CEO tag
  const at2 = num(props.at2, dur * 0.6); // "not only"
  const strike = lin(t, at2, at2 + 0.25);
  const MORE = [
    { x: 190, y: 420, r: -10 },
    { x: 850, y: 440, r: 9 },
    { x: 200, y: 900, r: 7 },
  ];
  return (
    <AbsoluteFill>
      <BgN />
      <Photo k="jensen" x={520} y={680} w={520} h={560} at={0.05} />
      <div style={{ position: "absolute", left: 520 - 150, top: 950, width: 300, height: 110, transform: `scale(${popIn(t, at, 0.4)}) rotate(-4deg)`, borderRadius: 18, background: NV, border: `5px solid ${NINK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 84, color: NINK, zIndex: 5, boxShadow: "0 14px 30px rgba(0,0,0,0.6)" }}>
        CEO
        <div style={{ position: "absolute", left: 10, top: "50%", height: 10, width: `${strike * 93}%`, background: NRED, borderRadius: 5 }} />
      </div>
      {MORE.map((m, i) => {
        const k = popIn(t, at2 + 0.2 + i * 0.15, 0.4);
        if (k <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: m.x - 100, top: m.y - 50, width: 200, height: 100, transform: `scale(${k}) rotate(${m.r + Math.sin(t * 2 + i) * 3}deg)`, borderRadius: 18, background: "rgba(8,14,10,0.92)", border: `4px dashed ${NV_HI}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 70, color: NV_HI, zIndex: 5 }}>+ ?</div>
        );
      })}
      <NCap ml="വെറുമൊരു CEO മാത്രമല്ല" en="He was not just a CEO" y={1140} at={at2} size={70} />
      <Sfx at={at} src={S("pop")} vol={0.4} />
      <Sfx at={at2} src={S("whoosh")} vol={0.3} />
      <Sfx at={at2 + 0.2} src={S("blip")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "presenting" }, { at: at2, pose: "explaining" }]} side="R" h={540} />
    </AbsoluteFill>
  );
};

// ─── 13: co-founder in 1993, 33 years at the top ─────────────────────────
const NvTimeline: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.12); // 1993
  const at2 = num(props.at2, dur * 0.35); // three founders
  const at3 = num(props.at3, dur * 0.6); // 33 years
  const draw = lin(t, at3, at3 + 1.2);
  const yrs = Math.round(33 * out(lin(t, at3, at3 + 1.2)));
  const LY = 760;
  return (
    <AbsoluteFill>
      <BgN />
      <Photo k="young" x={300} y={420} w={420} h={250} at={at} rot={-3} pos="50% 40%" border={PAPER} />
      <Pill text="1993" x={170} y={LY} at={at + 0.2} size={62} />
      <div style={{ position: "absolute", left: 250, top: LY - 6, width: 590 * draw, height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${NV}, ${NV_HI})`, boxShadow: `0 0 24px ${NV}`, zIndex: 3 }} />
      <div style={{ position: "absolute", left: 250, top: LY - 3, width: 590, height: 6, borderRadius: 3, background: "#1B2A1F", zIndex: 2 }} />
      <Pill text="2026" x={880} y={LY} at={at3 + 1.1} size={62} />
      {[0, 1, 2].map((i) => {
        const k = popIn(t, at2 + i * 0.16, 0.4);
        if (k <= 0) return null;
        const me = i === 0;
        return (
          <div key={i} style={{ position: "absolute", left: 600 + i * 120 - 55, top: 420 - 55 + (me ? -14 : 0), width: 110, height: 110, borderRadius: 55, overflow: "hidden", transform: `scale(${k * (me ? 1.25 : 1)})`, border: `6px solid ${me ? NV_HI : "#56606A"}`, background: "#20262C", boxShadow: me ? `0 0 40px ${NV}` : undefined, zIndex: me ? 5 : 4 }}>
            {me && has(P("jensen")) ? (
              <Img src={staticFile(P("jensen"))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 12%", transform: "scale(1.9)", transformOrigin: "50% 22%" }} />
            ) : (
              <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
                <circle cx={50} cy={40} r={18} fill="#56606A" />
                <path d="M16,100 Q18,64 50,62 Q82,64 84,100 Z" fill="#56606A" />
              </svg>
            )}
          </div>
        );
      })}
      <Pill text="സ്ഥാപിച്ച മൂന്ന് പേരിൽ ഒരാൾ" sub="ONE OF 3 FOUNDERS" x={700} y={585} at={at2 + 0.5} size={34} ml />
      <div style={{ position: "absolute", left: 120, top: 830, width: 800, textAlign: "center", transform: `scale(${popIn(t, at3, 0.4)})`, zIndex: 5 }}>
        <span style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 250, color: NV_HI, lineHeight: 1, WebkitTextStroke: `8px ${NINK}`, paintOrder: "stroke fill", textShadow: `0 0 50px ${NV}` }}>{yrs}</span>
        <span style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 90, color: WHITE, marginLeft: 20 }}>വർഷം</span>
      </div>
      <NCap ml="33 വർഷം നയിച്ച മനുഷ്യൻ" en="Led NVIDIA for 33 years" y={1140} at={at3 + 0.9} size={66} />
      <Sfx at={at} src={S("page")} vol={0.4} />
      <Sfx at={at2} src={S("pop")} vol={0.35} />
      <Sfx at={at3} src={S("rise")} vol={0.4} />
      <Sfx at={at3 + 1.2} src={S("chime")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at3, pose: "presenting" }]} h={520} />
    </AbsoluteFill>
  );
};

// ─── 14: gaming graphics cards → the centre of the AI revolution ─────────
const NvMorph: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.3); // gaming
  const at2 = num(props.at2, dur * 0.42); // AI
  const m = Easing.inOut(Easing.cubic)(lin(t, at2, at2 + 0.6));
  const curve = lin(t, at2 + 0.3, at2 + 1.6);
  return (
    <AbsoluteFill>
      <BgN tint={m > 0.5 ? "blue" : "green"} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 1 }}>
        <path d="M60,1080 C400,1070 620,900 960,300" fill="none" stroke={NV_HI} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - curve} opacity={0.75} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${-250 * m}px, ${-190 * m}px) scale(${1 - 0.48 * m})`, transformOrigin: "520px 640px", zIndex: 2 }}>
        <Photo k="card" x={520} y={640} w={820} h={410} at={at} pos="50% 50%" kb={0.4} bob={false} />
        <Pill text="🎮 Gaming graphics cards" x={520} y={900} at={at + 0.3} size={50} />
      </div>
      <Photo k="racks" x={560} y={720} w={680} h={450} at={at2 + 0.15} pos="50% 50%" border={"#7FB2FF"} />
      <Photo k="stage" x={770} y={930} w={360} h={220} at={at2 + 0.7} pos="50% 30%" rot={4} />
      <Pill text="🤖 AI revolution" x={340} y={1010} at={at2 + 0.45} size={54} border="#7FB2FF" />
      <NCap ml="Gaming-ൽ നിന്ന് AI-യുടെ കേന്ദ്രത്തിലേക്ക്" en="From gaming to the centre of AI" y={1140} at={at2 + 0.6} size={58} />
      <Sfx at={at} src={S("pop")} vol={0.35} />
      <Sfx at={at2} src={S("whoosh")} vol={0.4} />
      <Sfx at={at2 + 0.3} src={S("rise")} vol={0.4} />
      <Sfx at={at2 + 0.7} src={S("chime")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2 + 0.3, pose: "celebrating" }]} h={500} />
    </AbsoluteFill>
  );
};

// ─── 15: the biggest asset was the CEO ───────────────────────────────────
const NvAssets: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.55);
  const ROWS = [
    { i: "💾", n: "AI Chips" },
    { i: "🏢", n: "Data centres" },
    { i: "💻", n: "Software" },
  ];
  const drop = out(lin(t, at, at + 0.3));
  const sx = shake(t, at + 0.3, 10);
  return (
    <AbsoluteFill>
      <BgN />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <Panel x={90} y={260} w={840} h={830} title="NVIDIA · ASSETS" at={0.05}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 96, height: 300, borderRadius: 20, border: `4px dashed ${NV}55` }} />
          {ROWS.map((r, i) => {
            const k = popIn(t, 0.35 + i * 0.22, 0.35);
            return (
              <div key={r.n} style={{ position: "absolute", left: 30, right: 30, top: 420 + i * 132, height: 112, borderRadius: 18, background: "#14201A", border: `3px solid ${NV}66`, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", transform: `scale(${k})`, opacity: Math.min(1, k) }}>
                <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, color: "#6E8A74", width: 60 }}>#{i + 2}</div>
                <div style={{ fontSize: 60 }}>{r.i}</div>
                <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 50, color: WHITE }}>{r.n}</div>
              </div>
            );
          })}
          {t > at && (
            <div style={{ position: "absolute", left: 30, right: 30, top: 96 - (1 - drop) * 700, height: 300, borderRadius: 20, background: `linear-gradient(100deg, #24400A, #101C08)`, border: `5px solid ${NV_HI}`, boxShadow: `0 0 50px ${NV}`, display: "flex", alignItems: "center", gap: 26, padding: "0 26px" }}>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 90, color: NV_HI }}>#1</div>
              <div style={{ width: 230, height: 250, borderRadius: 18, overflow: "hidden", border: `4px solid ${PAPER}` }}>{has(P("jensen")) && <Img src={staticFile(P("jensen"))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%" }} />}</div>
              <div>
                <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 60, color: WHITE, lineHeight: 1.1 }}>The CEO</div>
                <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 36, color: NV_HI }}>Jensen Huang</div>
              </div>
            </div>
          )}
        </Panel>
        <div style={{ position: "absolute", left: 730, top: 250, fontSize: 130, transform: `scale(${popIn(t, at + 0.35, 0.4)}) rotate(${14 + Math.sin(t * 3) * 5}deg)`, zIndex: 6 }}>👑</div>
        <NCap ml="ഏറ്റവും വലിയ ആസ്തി: CEO തന്നെ" en="Its biggest asset was the CEO" y={1140} at={at + 0.5} size={64} />
      </AbsoluteFill>
      <Sfx at={0.35} src={S("tick")} vol={0.4} />
      <Sfx at={0.57} src={S("tick")} vol={0.4} />
      <Sfx at={0.79} src={S("tick")} vol={0.4} />
      <Sfx at={at + 0.28} src={S("impact")} vol={0.5} />
      <Sfx at={at + 0.4} src={S("chime")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at + 0.3, pose: "confident" }]} side="R" h={500} />
    </AbsoluteFill>
  );
};

// ─── 16a: 12 November — he walks out ─────────────────────────────────────
const NvExit: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.3); // date
  const at2 = num(props.at2, dur * 0.62); // resigned
  const fl = lin(t, at, at + 0.35);
  const go = Easing.in(Easing.cubic)(lin(t, at2, at2 + 0.7));
  return (
    <AbsoluteFill>
      <BgN tint="red" />
      {/* calendar */}
      <div style={{ position: "absolute", left: 90, top: 280, width: 330, height: 380, borderRadius: 26, background: PAPER, boxShadow: "0 24px 40px rgba(0,0,0,0.6)", overflow: "hidden", transform: `scale(${popIn(t, 0.1, 0.4)}) rotate(-4deg)`, zIndex: 4 }}>
        <div style={{ height: 96, background: NRED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 60, color: "#fff" }}>നവംബർ</div>
        <div style={{ position: "relative", height: 284, perspective: 800 }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 220, color: "#151515" }}>12</div>
          {fl < 1 && <div style={{ position: "absolute", inset: 0, background: "#E4E0D4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 220, color: "#8A867A", transformOrigin: "50% 0%", transform: `rotateX(${-fl * 95}deg)` }}>11</div>}
        </div>
      </div>
      {/* door */}
      <div style={{ position: "absolute", left: 600, top: 300, width: 330, height: 700, borderRadius: "18px 18px 0 0", background: "#0A0D0C", border: `10px solid ${NV}`, boxShadow: `0 0 60px ${NV}66`, zIndex: 2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: -70, textAlign: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, letterSpacing: "0.14em", color: NV_HI }}>EXIT</div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, rgba(118,185,0,${0.35 * go}), transparent)` }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateX(${430 * go}px) scale(${1 - 0.45 * go})`, transformOrigin: "330px 850px", opacity: 1 - lin(t, at2 + 0.55, at2 + 0.8), zIndex: 3 }}>
        <Photo k="jensen" x={330} y={870} w={360} h={400} at={0.3} bob={false} />
      </div>
      <Jacket x={330} y={740} w={250} scale={popIn(t, at2 + 0.6, 0.45)} rot={Math.sin(t * 2.4) * 6} />
      <Pill text="ജാക്കറ്റ് മാത്രം ബാക്കി" sub="ONLY THE JACKET STAYED" x={340} y={1060} at={at2 + 0.85} size={34} ml />
      <NCap ml="നവംബർ 12: രാജിവെച്ചു" en="12 November: he resigned" y={1140} at={at + 0.3} size={68} />
      <Sfx at={at} src={S("page")} vol={0.55} />
      <Sfx at={at2} src={S("whoosh")} vol={0.4} />
      <Sfx at={at2 + 0.7} src={S("lock")} vol={0.5} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "pointing" }]} side="R" h={500} x={880} />
    </AbsoluteFill>
  );
};

// ─── 16b: interim CEO — the CFO, Colette Kress (name comes last in the line) ──
const NvKress: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.15); // "interim CEO"
  const at2 = num(props.at2, dur * 0.6); // "CFO"
  const at3 = num(props.at3, dur * 0.78); // her name
  const rev = t >= at3;
  return (
    <AbsoluteFill>
      <BgN />
      <Logo k="nvidia-logo" x={520} y={320} w={200} h={140} at={0.1} />
      <div style={{ position: "absolute", left: 520 - 300, top: 420, width: 600, height: 120, borderRadius: 22, transform: `scale(${popIn(t, at, 0.4)})`, background: NV, border: `5px solid ${NINK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 76, letterSpacing: "0.06em", color: NINK, boxShadow: `0 0 50px ${NV}`, zIndex: 5 }}>INTERIM CEO</div>
      {!rev && <Silhouette x={520} y={810} w={470} h={380} at={at + 0.2} border={NV} />}
      {rev && <Photo k="kress" x={520} y={810} w={470} h={380} at={at3} pos="62% 25%" />}
      <Pill text="CFO" sub="CHIEF FINANCIAL OFFICER" x={290} y={632} at={at2} size={44} rot={-6} />
      <Pill text="Colette Kress" x={520} y={1050} at={at3 + 0.2} size={62} />
      <NCap ml="ഇടക്കാല CEO" en="Takes charge as interim CEO" y={1140} at={at + 0.3} size={74} />
      <Flash at={at3} k={0.35} />
      <Sfx at={at} src={S("pop")} vol={0.4} />
      <Sfx at={at2} src={S("blip")} vol={0.4} />
      <Sfx at={at3} src={S("whoosh")} vol={0.35} />
      <Sfx at={at3 + 0.15} src={S("chime")} vol={0.45} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at3, pose: "presenting" }]} h={520} />
    </AbsoluteFill>
  );
};

// ─── 17: trained AI models; now recruiting a CEO ─────────────────────────
const NvJobAd: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.5);
  const fl = lin(t, at, at + 0.45);
  const front = fl < 0.5;
  const ry = front ? fl * 180 : (fl - 1) * 180;
  const pr = lin(t, 0.3, at);
  const LINES = ["Company: NVIDIA", "Experience: 33 years", "Dress code: black leather jacket"];
  return (
    <AbsoluteFill>
      <BgN tint={front ? "green" : "blue"} />
      <div style={{ position: "absolute", left: 90, top: 270, width: 840, height: 800, perspective: 1600, zIndex: 3 }}>
        <div style={{ width: "100%", height: "100%", transform: `rotateY(${ry}deg) scale(${popIn(t, 0.05, 0.4)})` }}>
          {front ? (
            <div style={{ width: "100%", height: "100%", borderRadius: 26, background: PANEL, border: `4px solid ${NV}`, padding: 36, boxShadow: `0 26px 50px rgba(0,0,0,0.6), 0 0 60px ${NV}44`, fontFamily: "monospace", fontWeight: 700, fontSize: 38, color: NV_HI, lineHeight: 1.7 }}>
              <div style={{ color: WHITE }}>$ train --model ai</div>
              <div>epoch {Math.min(100, Math.round(pr * 100))}/100</div>
              <div>loss: {(2.4 - 2.3 * pr).toFixed(3)}</div>
              <div style={{ height: 46, borderRadius: 12, background: "#16211A", marginTop: 24 }}>
                <div style={{ height: "100%", width: `${pr * 100}%`, borderRadius: 12, background: `linear-gradient(90deg, ${NV}, ${NV_HI})` }} />
              </div>
              <div style={{ marginTop: 40, fontSize: 150, textAlign: "center" }}>🤖</div>
              <div style={{ textAlign: "center", color: WHITE, fontFamily: fonts.latin, fontSize: 40 }}>TRAINING AI MODELS…</div>
            </div>
          ) : (
            <div style={{ width: "100%", height: "100%", borderRadius: 14, background: PAPER, padding: "34px 40px", boxShadow: "0 26px 50px rgba(0,0,0,0.6)", textAlign: "center" }}>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 44, letterSpacing: "0.3em", color: "#8A1A1A" }}>NOW HIRING</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: "#151515", lineHeight: 1.05 }}>WANTED</div>
              <div style={{ margin: "6px auto 18px", width: 400, padding: "6px 0", background: "#151515", color: PAPER, fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, borderRadius: 12 }}>CEO</div>
              {LINES.map((l, i) => {
                const k = popIn(t, at + 0.6 + i * 0.3, 0.3);
                return <div key={l} style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 44, color: "#2A2A2A", lineHeight: 1.6, opacity: Math.min(1, k), transform: `scale(${0.8 + 0.2 * k})` }}>{l}</div>;
              })}
              <div style={{ margin: "22px auto 0", width: 340, padding: "12px 0", borderRadius: 40, background: NV, fontFamily: fonts.latin, fontWeight: 800, fontSize: 46, color: "#0B1400", transform: `scale(${popIn(t, at + 1.6, 0.35) * (1 + 0.04 * Math.sin(t * 8))})` }}>APPLY NOW</div>
            </div>
          )}
        </div>
      </div>
      <NCap ml={front ? "AI models-നെ train ചെയ്ത കമ്പനി…" : "…ഇപ്പോൾ CEO-യെ തേടുന്നു!"} en={front ? "The company that trained AI models…" : "…is now recruiting a CEO"} y={1130} at={front ? 0.3 : at + 0.3} size={60} />
      <Sfx at={0.3} src={S("blip")} vol={0.35} />
      <Sfx at={at} src={S("whoosh")} vol={0.4} />
      <Sfx at={at + 0.25} src={S("page")} vol={0.5} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={at + 0.6 + i * 0.3} src={S("tick")} vol={0.45} />
      ))}
      <Sfx at={at + 1.6} src={S("pop")} vol={0.45} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at + 0.3, pose: "celebrating" }]} side="R" h={500} />
    </AbsoluteFill>
  );
};

// ─── 18: one thing is clear… — Danish only ───────────────────────────────
const NvThink: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.5);
  const k = popIn(t, at, 0.4);
  return (
    <AbsoluteFill>
      <BgN tint="blue" />
      <div style={{ position: "absolute", left: 540 - 130, top: 430, width: 260, height: 260, borderRadius: 130, background: `radial-gradient(circle, rgba(255,230,120,${0.55 * Math.min(1, k)}), transparent 70%)`, zIndex: 2 }} />
      <div style={{ position: "absolute", left: 540 - 110, top: 440, fontSize: 220, transform: `scale(${k}) rotate(${Math.sin(t * 3) * 5}deg)`, zIndex: 3 }}>💡</div>
      <NCap ml="എന്തായാലും ഒരു കാര്യം മനസ്സിലായി…" en="Anyway, one thing is clear…" y={270} at={0.2} size={62} />
      <Sfx at={at} src={S("ping")} vol={0.5} />
      <Danish x={540} y={1900} h={1000} enter="rise" at={0.05} poses={posesOf(props.poses, [{ at: 0, pose: "thinking" }, { at: at, pose: "confident" }] as never)} />
    </AbsoluteFill>
  );
};

/** Friendly drawn robot. */
const Robot: React.FC<{ x: number; y: number; h: number; reach?: number; look?: number; eye?: string; shrug?: number }> = ({ x, y, h, reach = 0, look = 0, eye = NRED, shrug = 0 }) => {
  const t = useT();
  const w = h * 0.7;
  const bob = Math.sin(t * 2.2) * 6;
  return (
    <svg width={w * 1.8} height={h} viewBox="-90 0 180 200" style={{ position: "absolute", left: x - w * 0.9, top: y - h + bob, overflow: "visible", zIndex: 3, filter: `drop-shadow(0 0 26px ${eye}88)` }}>
      <line x1={0} y1={22} x2={0} y2={6} stroke="#9AA6B2" strokeWidth={5} />
      <circle cx={0} cy={6} r={7} fill={eye} opacity={0.6 + 0.4 * Math.sin(t * 8)} />
      <rect x={-42} y={22} width={84} height={64} rx={16} fill="#C9D2DB" stroke="#56606A" strokeWidth={4} />
      <rect x={-32} y={36} width={64} height={30} rx={12} fill="#10161C" />
      <circle cx={-15 + look * 6} cy={51} r={8} fill={eye} />
      <circle cx={15 + look * 6} cy={51} r={8} fill={eye} />
      <rect x={-10} y={86} width={20} height={10} fill="#8A96A2" />
      <rect x={-48} y={96} width={96} height={74} rx={18} fill="#AEB9C4" stroke="#56606A" strokeWidth={4} />
      <rect x={-22} y={112} width={44} height={26} rx={6} fill="#10161C" />
      <path d={`M-22,125 l8,0 l5,-8 l8,16 l6,-8 l14,0`} fill="none" stroke={NV_HI} strokeWidth={3} />
      {/* arms */}
      <g transform={`rotate(${-20 - shrug * 60} -48 106)`}>
        <rect x={-62} y={102} width={16} height={56} rx={8} fill="#8A96A2" />
        <circle cx={-54} cy={162} r={11} fill="#C9D2DB" stroke="#56606A" strokeWidth={3} />
      </g>
      <g transform={`rotate(${20 + shrug * 60 + reach * 70} 48 106)`}>
        <rect x={46} y={102} width={16} height={56 + reach * 22} rx={8} fill="#8A96A2" />
        <circle cx={54} cy={162 + reach * 22} r={11} fill="#C9D2DB" stroke="#56606A" strokeWidth={3} />
      </g>
      <rect x={-34} y={170} width={22} height={26} rx={8} fill="#8A96A2" />
      <rect x={12} y={170} width={22} height={26} rx={8} fill="#8A96A2" />
    </svg>
  );
};

/** Empty CEO chair with the leather jacket on it. */
const Chair: React.FC<{ x: number; y: number; h: number; jacket?: number }> = ({ x, y, h, jacket = 1 }) => (
  <div style={{ position: "absolute", left: x - h * 0.4, top: y - h, width: h * 0.8, height: h, zIndex: 3 }}>
    <svg width="100%" height="100%" viewBox="0 0 160 200" style={{ overflow: "visible" }}>
      <rect x={34} y={6} width={92} height={104} rx={26} fill="#1B1F24" stroke="#56606A" strokeWidth={5} />
      <rect x={22} y={104} width={116} height={30} rx={14} fill="#262B32" stroke="#56606A" strokeWidth={5} />
      <rect x={10} y={84} width={18} height={40} rx={9} fill="#3A4048" />
      <rect x={132} y={84} width={18} height={40} rx={9} fill="#3A4048" />
      <rect x={74} y={134} width={12} height={36} fill="#56606A" />
      <path d="M30,186 L80,168 L130,186" fill="none" stroke="#56606A" strokeWidth={10} strokeLinecap="round" />
      <circle cx={30} cy={190} r={8} fill="#8A96A2" />
      <circle cx={130} cy={190} r={8} fill="#8A96A2" />
      <circle cx={80} cy={190} r={8} fill="#8A96A2" />
    </svg>
    {jacket > 0 && <Jacket x={h * 0.4} y={-h * 0.02} w={h * 0.56} scale={jacket} />}
  </div>
);

// ─── 19/20: "AI will take our jobs" → the AI-chip CEO lost his ───────────
const NvRobot: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const twist = props.v === "twist";
  const at = num(props.at, twist ? dur * 0.35 : dur * 0.4);
  const stampAt = num(props.stampAt, dur * 0.72);
  if (!twist) {
    const reach = 0.5 + 0.5 * Math.sin(Math.max(0, t - at) * 5);
    const rx = 1300 - 520 * out(lin(t, at - 0.3, at + 0.3));
    return (
      <AbsoluteFill>
        <BgN tint="red" />
        <Pill text="ഇത്രയും കാലം കേട്ടത്" sub="WHAT WE KEPT HEARING" x={520} y={300} at={0.15} size={46} ml border={NRED} />
        {["AI will take your job!", "Robots are coming!", "Jobs at risk!"].map((h, i) => (
          <Pill key={h} text={h} x={[330, 640, 400][i]} y={[430, 540, 650][i]} at={at + 0.2 + i * 0.3} size={38} rot={[-5, 4, -3][i]} bg="rgba(240,236,224,0.96)" color="#151515" border="#151515" />
        ))}
        <Robot x={rx} y={1660} h={600} reach={t > at ? reach : 0} look={-1} />
        <div style={{ position: "absolute", left: 110, top: 1010 + Math.sin(t * 22) * 5, width: 190, height: 110, borderRadius: 16, background: PAPER, border: "5px solid #151515", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 64, color: "#151515", transform: `scale(${popIn(t, 0.5, 0.35)}) rotate(-6deg)`, zIndex: 6 }}>JOB</div>
        <NCap ml="AI മനുഷ്യരുടെ ജോലി കളയും?" en="AI will take people's jobs?" y={770} at={at + 0.3} size={64} />
        <Sfx at={at - 0.3} src={S("whoosh")} vol={0.4} />
        <Sfx at={at + 0.2} src={S("blip")} vol={0.45} />
        <Sfx at={at + 0.5} src={S("blip")} vol={0.45} />
        <Sfx at={at + 0.8} src={S("heartbeat")} vol={0.6} />
        <Jack x={270} y={1915} h={720} enter="slideL" at={0.1} poses={posesOf(props.poses, [{ at: 0, pose: "confused" }, { at: at, pose: "panicking" }] as never)} />
      </AbsoluteFill>
    );
  }
  const spot = lin(t, at, at + 0.4);
  const slip = out(lin(t, stampAt - 0.5, stampAt));
  const sx = shake(t, stampAt, 14);
  return (
    <AbsoluteFill>
      <BgN tint="green" />
      <AbsoluteFill style={{ background: `radial-gradient(34% 30% at 50% 40%, rgba(255,245,200,${0.3 * spot}), rgba(0,0,0,${0.5 * spot}) 75%)` }} />
      <AbsoluteFill style={{ transform: `translateX(${sx}px)` }}>
        <Pill text="AI ചിപ്പ് ഉണ്ടാക്കുന്ന കമ്പനി" sub="THE AI-CHIP COMPANY" x={520} y={300} at={0.15} size={44} ml />
        <Robot x={200} y={1010} h={380} eye={NV_HI} look={1} shrug={lin(t, at + 0.3, at + 0.7)} />
        <Chair x={540} y={1010} h={560} jacket={popIn(t, at, 0.4)} />
        <div style={{ position: "absolute", left: 540 - 110, top: 1000, width: 220, height: 70, borderRadius: 10, background: "#C9A44A", border: "4px solid #5A4410", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.latin, fontWeight: 800, fontSize: 50, color: "#2A1E04", transform: `scale(${popIn(t, at + 0.2, 0.35)})`, zIndex: 5 }}>CEO</div>
        <div style={{ position: "absolute", left: 640, top: 520 - (1 - slip) * 900, width: 250, height: 300, borderRadius: 10, background: "#FFC4D6", border: "4px solid #B3285A", transform: `rotate(${10 + (1 - slip) * 50}deg)`, padding: 20, zIndex: 5, boxShadow: "0 18px 30px rgba(0,0,0,0.55)" }}>
          <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 36, color: "#8A1A40", lineHeight: 1.15 }}>RESIGNATION</div>
          {[0, 1, 2, 3].map((l) => (
            <div key={l} style={{ height: 12, borderRadius: 6, background: "#D98AA6", marginTop: 22, width: `${[100, 86, 94, 60][l]}%` }} />
          ))}
        </div>
        <NStamp text="ജോലി പോയി!" x={520} y={760} at={stampAt} size={120} ml />
        <NCap ml="CEO-യുടെ ജോലി തന്നെ പോയി!" en="The CEO's own job is gone!" y={1120} at={stampAt + 0.3} size={68} />
      </AbsoluteFill>
      <Flash at={stampAt} color="#FF5A4A" k={0.4} />
      <Sfx at={at} src={S("lock")} vol={0.45} />
      <Sfx at={stampAt - 0.5} src={S("page")} vol={0.5} />
      <Sfx at={stampAt} src={S("stamp")} vol={0.65} />
      <Sfx at={stampAt + 0.15} src={S("crowd")} vol={0.3} />
      <Host props={props} d={[{ at: 0, pose: "pointing" }, { at: stampAt, pose: "celebrating" }]} side="R" h={560} />
    </AbsoluteFill>
  );
};

export const NVIDIA_SCENES = {
  nvBreaking: NvBreaking,
  nvQuestion: NvQuestion,
  nvComedy: NvComedy,
  nvVersus: NvVersus,
  nvPair: NvPair,
  nvSuspect: NvSuspect,
  nvMeter: NvMeter,
  nvSecond: NvSecond,
  nvBench: NvBench,
  nvStock: NvStock,
  nvBadges: NvBadges,
  nvTimeline: NvTimeline,
  nvMorph: NvMorph,
  nvAssets: NvAssets,
  nvExit: NvExit,
  nvKress: NvKress,
  nvJobAd: NvJobAd,
  nvThink: NvThink,
  nvRobot: NvRobot,
};
