import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { fonts } from "../../theme";
import { NeonMap, lerpCam, type NeonCam } from "../../world/NeonMap";
import { Particles, useT } from "../../world25/Stage";
import { Danish, Jack, S, num, out, posesOf } from "./biggboss";
import { has, lin, popIn, rnd, Sfx } from "./ronaldo";
import type { SceneProps } from "./index";

/* "Was it the elephant?" (chess-names): the Jailer 2 chess scene and why chess pieces have different names in
   Malayalam, Tamil and elsewhere, back to Chaturanga. The user's clip and screenshot are in public/chess/
   (kept as sent); clip.mp4 is the cropped, trimmed copy and up/Screenshot.png the upscaled still.
   All pieces, army units and boards are drawn here. Palette arc: night blue + gold (film) → wood (names) →
   parchment (history) → night blue (verdict). Safe zones: text y 220–1440, no text within 160 px of the right edge. */

const GOLD = "#F0CB74";
const CREAM = "#F6ECD2";
const INK = "#0A0C16";
const RED = "#E8463C";
const WOOD_D = "#3B2A1E";
const SAFFRON = "#E8912D";
const CLIP = "chess/clip.mp4";
const SHOT = has("chess/up/Screenshot.png") ? "chess/up/Screenshot.png" : "chess/Screenshot.jpg";
/** where the bishop under the hand sits in the screenshot (fractions of width / height) */
const BISHOP_AT = { x: 0.5, y: 0.76 };

const ease = Easing.inOut(Easing.cubic);
const ats = (v: unknown, d: number[]) => (Array.isArray(v) && v.length >= d.length ? (v as number[]) : d);
type M = { at: number; pose: string }[];
const shake = (t: number, at: number, amp = 10, len = 0.4) => (t > at && t < at + len ? Math.sin((t - at) * 70) * amp * (1 - (t - at) / len) : 0);
/** a point on a hop from a to b (p 0..1) with a lift in the middle */
const hop = (p: number, ax: number, ay: number, bx: number, by: number, lift = 160) => ({ x: ax + (bx - ax) * p, y: ay + (by - ay) * p - Math.sin(Math.PI * p) * lift });

// ─── set dressing ────────────────────────────────────────────────────────
const TONE = {
  night: { a: "#1B2550", b: "#0B1026", c: "#05060F", sq: "rgba(240,203,116,0.05)", dust: "240,203,116" },
  wood: { a: "#6B4526", b: "#2E1B0E", c: "#120A05", sq: "rgba(255,225,170,0.06)", dust: "255,220,160" },
  parch: { a: "#F0DDB0", b: "#D2B078", c: "#8A6332", sq: "rgba(110,70,20,0.07)", dust: "140,90,30" },
} as const;
type Tone = keyof typeof TONE;

/** Soft radial wash with a slowly drifting chequer pattern and floating dust. */
const Bg: React.FC<{ tone?: Tone; opacity?: number }> = ({ tone = "night", opacity = 1 }) => {
  const t = useT();
  const c = TONE[tone];
  const sq = 135;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 75% at 50% 38%, ${c.a} 0%, ${c.b} 62%, ${c.c} 100%)`, overflow: "hidden", opacity }}>
      <div style={{ position: "absolute", inset: -sq * 2, transform: `translate(${(t * 14) % (sq * 2)}px, ${(t * 9) % (sq * 2)}px) rotate(-8deg)`, backgroundImage: `conic-gradient(${c.sq} 25%, transparent 0 50%, ${c.sq} 0 75%, transparent 0)`, backgroundSize: `${sq * 2}px ${sq * 2}px` }} />
      <Particles count={26} color={c.dust} size={[2, 5]} speed={0.5} seed={`ch-${tone}`} glow={tone !== "parch"} rise />
    </AbsoluteFill>
  );
};

/** Caption: Malayalam line + small English line. */
const Cap: React.FC<{ ml: string; en?: string; y?: number; at?: number; until?: number; size?: number; color?: string; x?: number; w?: number; dark?: boolean }> = ({ ml, en, y = 250, at = 0, until, size = 76, color, x = 510, w = 800, dark }) => {
  const t = useT();
  const s = popIn(t, at, 0.4);
  if (s <= 0) return null;
  const o = until === undefined ? 1 : 1 - lin(t, until, until + 0.2);
  if (o <= 0) return null;
  const fg = color ?? (dark ? "#3A220C" : CREAM);
  const stroke = dark ? "#FFF3D6" : INK;
  return (
    <div style={{ position: "absolute", top: y, left: x - w / 2, width: w, textAlign: "center", transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5) * o, zIndex: 6 }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: size, lineHeight: 1.2, color: fg, WebkitTextStroke: `7px ${stroke}`, paintOrder: "stroke fill", textShadow: dark ? "0 5px 0 rgba(90,60,20,0.25)" : "0 6px 0 rgba(0,0,0,0.45)" }}>{ml}</div>
      {en && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: Math.max(27, size * 0.4), letterSpacing: "0.13em", color: dark ? "#8A4A10" : GOLD, textShadow: dark ? "none" : "0 3px 10px rgba(0,0,0,0.95)", marginTop: 6 }}>{en.toUpperCase()}</div>}
    </div>
  );
};

/** Name tag: Malayalam (or Latin) name with an optional small line under it. */
const Tag: React.FC<{ text: string; sub?: string; x: number; y: number; s?: number; size?: number; color?: string; bg?: string; latin?: boolean; rot?: number; z?: number; opacity?: number; font?: string }> = ({ text, sub, x, y, s = 1, size = 50, color = "#2A1A0A", bg = CREAM, latin, rot = 0, z = 5, opacity = 1, font }) => {
  if (s <= 0 || opacity <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, zIndex: z, opacity, whiteSpace: "nowrap", textAlign: "center", padding: `${size * 0.16}px ${size * 0.5}px ${size * 0.1}px`, borderRadius: size * 0.42, background: bg, border: `4px solid ${GOLD}`, boxShadow: "0 12px 24px rgba(0,0,0,0.45)" }}>
      <div style={{ fontFamily: font ?? (latin ? fonts.latin : fonts.ml), fontWeight: 800, fontSize: size, lineHeight: 1.2, color, letterSpacing: latin ? "0.03em" : 0 }}>{text}</div>
      {sub && <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: Math.max(22, size * 0.46), letterSpacing: "0.08em", color: "#8A5A18", lineHeight: 1.2, marginTop: -2 }}>{sub}</div>}
    </div>
  );
};

/** Rubber stamp that slams in; `crack` 0..1 splits it in two and lets it fall. */
const Stamp: React.FC<{ text: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number; ml?: boolean; crack?: number }> = ({ text, x, y, at, rot = -9, color = RED, size = 96, ml, crack = 0 }) => {
  const t = useT();
  if (t < at) return null;
  const p = Math.min(1, (t - at) / 0.16);
  const sc = 2.4 - 1.4 * out(p);
  const box: React.CSSProperties = { border: `9px solid ${color}`, borderRadius: 18, padding: "4px 30px", background: "rgba(14,4,5,0.85)", boxShadow: `0 0 40px ${color}88`, fontFamily: ml ? fonts.ml : fonts.latin, fontWeight: 800, fontSize: size, letterSpacing: ml ? 0 : "0.06em", color, lineHeight: 1.25, whiteSpace: "nowrap" };
  if (crack <= 0) return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, p * 2), zIndex: 7, ...box }}>{text}</div>;
  const fall = crack * crack;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, zIndex: 7, opacity: 1 - lin(crack, 0.6, 1) }}>
      {[0, 1].map((h) => (
        <div key={h} style={{ position: h ? "absolute" : "relative", left: 0, top: 0, clipPath: h ? "polygon(48% 0, 100% 0, 100% 100%, 54% 100%, 46% 55%, 55% 40%)" : "polygon(0 0, 48% 0, 55% 40%, 46% 55%, 54% 100%, 0 100%)", transform: `translate(${(h ? 1 : -1) * 90 * crack}px, ${700 * fall}px) rotate(${(h ? 1 : -1) * 34 * crack}deg)`, ...box }}>
          {text}
        </div>
      ))}
    </div>
  );
};

const Flash: React.FC<{ at: number; color?: string; k?: number }> = ({ at, color = "#fff", k = 0.5 }) => {
  const t = useT();
  if (t < at || t > at + 0.25) return null;
  return <AbsoluteFill style={{ background: color, opacity: k * (1 - (t - at) / 0.25), zIndex: 8 }} />;
};

const Host: React.FC<{ props: Record<string, unknown>; d: M; x?: number; h?: number; side?: "L" | "R"; at?: number }> = ({ props, d, x, h = 560, side = "L", at = 0.1 }) => (
  <Danish x={x ?? (side === "L" ? 220 : 850)} y={1915} h={h} flip={side === "R"} enter={side === "L" ? "slideL" : "slideR"} at={at} poses={posesOf(props.poses, d as never)} />
);

// ─── drawn chess pieces ──────────────────────────────────────────────────
export type PieceKind = "king" | "queen" | "bishop" | "knight" | "rook" | "pawn";
const BASE = "M16,152 h68 v-9 q0,-9 -12,-11 h-44 q-12,2 -12,11 z";
const PIECES: Record<PieceKind, { body: string; top: string[]; ball?: [number, number, number]; collarY?: number; collarR?: number; eyeY: number }> = {
  pawn: { body: "M32,132 Q45,104 42,80 h16 Q55,104 68,132 z", top: [], ball: [50, 58, 18], collarY: 79, collarR: 17, eyeY: 58 },
  rook: { body: "M28,132 L34,68 h32 L72,132 z", top: ["M24,70 v-28 h11 v10 h9 v-10 h12 v10 h9 v-10 h11 v28 z"], eyeY: 98 },
  bishop: { body: "M32,132 Q47,102 42,82 h16 Q53,102 68,132 z", top: ["M50,22 Q75,50 62,76 H38 Q25,50 50,22 z"], ball: [50, 17, 6], collarY: 80, collarR: 19, eyeY: 58 },
  knight: { body: "M28,132 Q28,98 44,82 Q28,72 30,52 Q34,30 56,24 L58,10 L68,26 Q88,42 82,70 L72,74 Q66,62 57,64 Q72,92 72,132 z", top: [], eyeY: 44 },
  queen: { body: "M30,132 Q47,98 40,64 h20 Q53,98 70,132 z", top: ["M30,60 L22,28 L37,44 L43,20 L50,42 L57,20 L63,44 L78,28 L70,60 z"], ball: [50, 14, 6], collarY: 63, collarR: 21, eyeY: 96 },
  king: { body: "M30,132 Q47,98 40,64 h20 Q53,98 70,132 z", top: ["M32,60 Q26,36 40,34 h20 Q74,36 68,60 z", "M46,6 h8 v9 h9 v8 h-9 v12 h-8 v-12 h-9 v-8 h9 z"], collarY: 63, collarR: 21, eyeY: 96 },
};

/** A flat chess piece standing on (x, y = base). `look` (-1..1) adds two eyes glancing left / right. */
export const Piece: React.FC<{ kind: PieceKind; x: number; y: number; h: number; dark?: boolean; rot?: number; look?: number; glow?: string; opacity?: number; z?: number; squash?: number }> = ({ kind, x, y, h, dark, rot = 0, look, glow, opacity = 1, z = 3, squash = 0 }) => {
  const p = PIECES[kind];
  const fill = dark ? WOOD_D : "#F1E3C2";
  const shade = dark ? "#22160E" : "#C9B288";
  const line = dark ? "#120A05" : "#4A3620";
  const w = (h * 100) / 160;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, zIndex: z, opacity, transformOrigin: "50% 100%", transform: `rotate(${rot}deg) scale(${1 + squash * 0.25}, ${1 - squash * 0.25})`, filter: glow ? `drop-shadow(0 0 26px ${glow})` : "drop-shadow(0 14px 12px rgba(0,0,0,0.4))" }}>
      <svg viewBox="0 0 100 160" width={w} height={h} style={{ overflow: "visible" }}>
        <g fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round">
          <path d={p.body} />
          {p.top.map((d, i) => (
            <path key={i} d={d} />
          ))}
          {p.collarY !== undefined && <ellipse cx={50} cy={p.collarY} rx={p.collarR} ry={6} />}
          {p.ball && <circle cx={p.ball[0]} cy={p.ball[1]} r={p.ball[2]} />}
          <path d={BASE} />
        </g>
        <path d="M22,146 h56" stroke={shade} strokeWidth={5} strokeLinecap="round" />
        {kind === "bishop" && <path d="M58,36 L46,54" stroke={line} strokeWidth={5} strokeLinecap="round" />}
        {kind === "knight" && <path d="M58,12 Q42,30 40,58" stroke={shade} strokeWidth={6} fill="none" strokeLinecap="round" />}
        {look !== undefined &&
          [-8, 8].map((dx) => (
            <g key={dx}>
              <circle cx={(kind === "knight" ? 62 : 50) + dx} cy={p.eyeY} r={6} fill="#fff" stroke={line} strokeWidth={2} />
              <circle cx={(kind === "knight" ? 62 : 50) + dx + look * 2.6} cy={p.eyeY} r={2.8} fill={line} />
            </g>
          ))}
      </svg>
    </div>
  );
};

// ─── drawn army units (Chaturanga) ───────────────────────────────────────
export type UnitKind = "elephant" | "horse" | "chariot" | "soldier" | "minister";
/** A flat army unit facing right, centred on x with its feet on y. `carved` draws it as a wooden game piece. */
export const Unit: React.FC<{ kind: UnitKind; x: number; y: number; w: number; flip?: boolean; carved?: boolean; rot?: number; s?: number; opacity?: number; z?: number; walk?: number }> = ({ kind, x, y, w, flip, carved, rot = 0, s = 1, opacity = 1, z = 3, walk = 0 }) => {
  if (s <= 0 || opacity <= 0) return null;
  const h = w * 0.8;
  const L = "#3A2414";
  const leg = (i: number) => Math.sin(walk * 9 + i * Math.PI) * 5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, zIndex: z, opacity, transformOrigin: "50% 100%", transform: `scale(${s}) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`, filter: carved ? "sepia(1) saturate(0.55) brightness(1.05) drop-shadow(0 10px 8px rgba(0,0,0,0.35))" : "drop-shadow(0 12px 10px rgba(0,0,0,0.35))" }}>
      <svg viewBox="0 0 200 160" width={w} height={h} style={{ overflow: "visible" }}>
        {carved && <ellipse cx={100} cy={154} rx={78} ry={10} fill="#B98A4E" stroke={L} strokeWidth={4} />}
        <g stroke={L} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
          {kind === "elephant" && (
            <>
              <path d="M38,82 q-14,18 -8,40" fill="none" />
              <rect x={54} y={108 + leg(0)} width={22} height={44 - leg(0)} rx={6} fill="#76839A" />
              <rect x={116} y={108 + leg(1)} width={22} height={44 - leg(1)} rx={6} fill="#76839A" />
              <ellipse cx={98} cy={88} rx={62} ry={42} fill="#8E9AAE" />
              <path d="M66,50 h64 v36 q-32,12 -64,0 z" fill="#C8372D" />
              <path d="M66,80 q32,12 64,0" fill="none" stroke={GOLD} strokeWidth={6} />
              <circle cx={158} cy={70} r={31} fill="#9AA6BA" />
              <ellipse cx={142} cy={68} rx={15} ry={25} fill="#7A8699" />
              <path d="M176,84 Q198,112 184,144 q-10,2 -10,-7 Q182,114 164,98 z" fill="#9AA6BA" />
              <path d="M164,96 q16,12 26,2" fill="none" stroke="#FFF6DC" strokeWidth={7} />
              <circle cx={168} cy={64} r={4} fill={L} stroke="none" />
            </>
          )}
          {kind === "horse" && (
            <>
              <path d="M44,84 q-22,10 -18,40" fill="none" strokeWidth={8} stroke="#4A2A12" />
              {[52, 70, 118, 136].map((lx, i) => (
                <rect key={lx} x={lx} y={104 + leg(i)} width={11} height={48 - leg(i)} rx={4} fill="#7E4720" />
              ))}
              <ellipse cx={96} cy={92} rx={54} ry={26} fill="#9A5B2E" />
              <path d="M126,90 L146,34 L172,44 L152,104 z" fill="#9A5B2E" />
              <path d="M144,32 L184,46 L186,62 L160,62 z" fill="#A8683A" />
              <path d="M146,30 l4,-16 l10,16" fill="#9A5B2E" />
              <path d="M142,38 L124,88" fill="none" stroke="#3A2010" strokeWidth={9} />
              <path d="M76,70 h36 v20 q-18,8 -36,0 z" fill="#C8372D" />
              <circle cx={168} cy={48} r={3.5} fill={L} stroke="none" />
            </>
          )}
          {kind === "chariot" && (
            <>
              <path d="M132,104 L196,96" fill="none" strokeWidth={7} />
              <path d="M96,62 V12" fill="none" strokeWidth={5} />
              <path d="M96,14 l42,12 l-42,14 z" fill={SAFFRON} />
              <path d="M34,104 h104 v-44 q-52,-16 -104,0 z" fill="#C8372D" />
              <path d="M34,74 q52,-14 104,0" fill="none" stroke={GOLD} strokeWidth={6} />
              <g transform={`rotate(${walk * 220} 78 116)`}>
                <circle cx={78} cy={116} r={36} fill="#8A5A2A" />
                <circle cx={78} cy={116} r={24} fill="#E8CF9A" />
                {[0, 45, 90, 135].map((a) => (
                  <path key={a} d="M78,92 V140" transform={`rotate(${a} 78 116)`} fill="none" strokeWidth={4} />
                ))}
                <circle cx={78} cy={116} r={7} fill="#8A5A2A" />
              </g>
            </>
          )}
          {(kind === "soldier" || kind === "minister") && (
            <>
              <rect x={86} y={112 + leg(0)} width={12} height={40 - leg(0)} rx={4} fill="#6A4A2A" />
              <rect x={104} y={112 + leg(1)} width={12} height={40 - leg(1)} rx={4} fill="#6A4A2A" />
              <rect x={80} y={56} width={42} height={62} rx={12} fill={kind === "minister" ? "#F3E6C4" : "#2E7A6A"} />
              {kind === "minister" && <path d="M86,62 L116,112" fill="none" stroke={SAFFRON} strokeWidth={8} />}
              <circle cx={101} cy={38} r={18} fill="#C98A5A" />
              <path d="M82,32 q19,-26 38,0 q-19,-8 -38,0 z" fill={kind === "minister" ? SAFFRON : "#C8372D"} />
              {kind === "soldier" ? (
                <>
                  <path d="M134,8 V152" fill="none" strokeWidth={5} />
                  <path d="M134,0 l9,18 h-18 z" fill="#D8DEE8" />
                  <circle cx={74} cy={88} r={21} fill={GOLD} />
                  <circle cx={74} cy={88} r={7} fill="#C8372D" />
                </>
              ) : (
                <path d="M70,84 h20 v26 h-20 z M72,90 h16 M72,98 h16" fill="#FFF6DC" />
              )}
              <circle cx={106} cy={38} r={3} fill={L} stroke="none" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
};

/** A tilted 8×8 board. `cloth` draws the uncheckered Chaturanga cloth; `roll` 0..1 unrolls it. */
const Board: React.FC<{ y: number; w?: number; s?: number; cloth?: boolean; roll?: number; tilt?: number; z?: number }> = ({ y, w = 900, s = 1, cloth, roll = 1, tilt = 58, z = 1 }) => {
  if (s <= 0) return null;
  const sq = w / 8;
  const a = cloth ? "#E9CF94" : "#F1E3C2";
  const b = cloth ? "#E9CF94" : "#7A4E2A";
  return (
    <div style={{ position: "absolute", left: 540 - w / 2, top: y - w / 2, width: w, height: w, zIndex: z, perspective: 1500, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 500}px)` }}>
      <div style={{ width: w, height: w, transform: `rotateX(${tilt}deg)`, transformOrigin: "50% 50%", clipPath: `inset(0 ${(1 - roll) * 100}% 0 0)`, backgroundImage: cloth ? undefined : `conic-gradient(${b} 25%, ${a} 0 50%, ${b} 0 75%, ${a} 0)`, backgroundColor: a, backgroundSize: cloth ? undefined : `${sq * 2}px ${sq * 2}px`, border: `14px solid ${cloth ? "#A8431F" : "#3B2412"}`, boxSizing: "border-box", borderRadius: 10, boxShadow: "0 60px 60px rgba(0,0,0,0.45)" }}>
        {cloth && (
          <svg width={w - 28} height={w - 28} style={{ position: "absolute", left: 0, top: 0 }}>
            {new Array(9).fill(0).map((_, i) => (
              <g key={i} stroke="#8A5A22" strokeWidth={4}>
                <path d={`M${(i * (w - 28)) / 8},0 V${w - 28}`} />
                <path d={`M0,${(i * (w - 28)) / 8} H${w - 28}`} />
              </g>
            ))}
          </svg>
        )}
      </div>
    </div>
  );
};

/** The screenshot in a gold frame; `zoom` pushes in on the bishop under the hand. */
const Still: React.FC<{ x: number; y: number; w: number; h: number; at?: number; rot?: number; zoom?: number; gray?: number; children?: React.ReactNode; round?: boolean }> = ({ x, y, w, h, at = 0, rot = 0, zoom = 0, gray = 0, children, round }) => {
  const t = useT();
  const s = popIn(t, at, 0.5);
  if (s <= 0) return null;
  const k = 1.04 + 0.05 * Math.min(1, t / 6) + zoom * 1.5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + (1 - Math.min(1, s)) * 140, width: w, height: h, opacity: Math.min(1, s * 1.6), transform: `rotate(${rot * Math.min(1, s)}deg) scale(${0.85 + 0.15 * s})`, zIndex: 2 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: round ? "50%" : 26, overflow: "hidden", background: "#111", border: `8px solid ${GOLD}`, boxShadow: "0 24px 44px rgba(0,0,0,0.6), 0 0 70px rgba(240,203,116,0.3)" }}>
        <Img src={staticFile(SHOT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${BISHOP_AT.x * 100}% ${BISHOP_AT.y * 100}%`, transformOrigin: `${BISHOP_AT.x * 100}% ${BISHOP_AT.y * 100}%`, transform: `scale(${k})`, filter: `saturate(1.1) contrast(1.05) grayscale(${gray})` }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(90% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
      </div>
      {children}
    </div>
  );
};

const FilmTag: React.FC<{ x?: number; y?: number; at?: number }> = ({ x = 540, y = 300, at = 0.2 }) => {
  const t = useT();
  const s = popIn(t, at, 0.35);
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, zIndex: 6, display: "flex", alignItems: "center", gap: 14, padding: "8px 26px", borderRadius: 14, background: "rgba(8,10,20,0.92)", border: `3px solid ${GOLD}`, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 34 }}>🎬</div>
      <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 38, letterSpacing: "0.16em", color: GOLD }}>JAILER 2</div>
    </div>
  );
};

// ─── 1: have you seen this scene? → the clip plays with its own sound ────
const BAND_H = 802;
const ChClipHook: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const clipAt = num(props.clipAt, 2.2);
  const g = ease(lin(t, clipAt - 0.35, clipAt + 0.1)); // small tilted card → full-width band
  const w = 640 + (1080 - 640) * g;
  const h = (w * BAND_H) / 1080;
  const cy = 760 + (1 - g) * 40;
  const play = t >= clipAt;
  const hole = (i: number) => <div key={i} style={{ width: 30, height: 20, borderRadius: 5, background: "#05060F" }} />;
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <Cap ml="ഈ സീൻ കണ്ടിട്ടുണ്ടോ?" en="Seen this scene?" y={236} at={0.35} until={clipAt - 0.3} size={84} />
      {g > 0.5 && <FilmTag y={288} at={clipAt - 0.1} />}
      {/* film-strip rails above and below the band */}
      {[-1, 1].map((sgn) => (
        <div key={sgn} style={{ position: "absolute", left: 540 - w / 2, top: cy + (sgn * h) / 2 + (sgn < 0 ? -44 : 0), width: w, height: 44, background: "#1A1410", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-around", opacity: g }}>
          {new Array(16).fill(0).map((_, i) => hole(i))}
        </div>
      ))}
      <div style={{ position: "absolute", left: 540 - w / 2, top: cy - h / 2, width: w, height: h, zIndex: 3, transform: `rotate(${-4 * (1 - g)}deg) scale(${0.6 + 0.4 * Math.min(1, popIn(t, 0.15, 0.5))})`, borderRadius: 26 * (1 - g), overflow: "hidden", border: `${8 * (1 - g)}px solid ${GOLD}`, boxSizing: "border-box", boxShadow: "0 24px 50px rgba(0,0,0,0.6), 0 0 80px rgba(240,203,116,0.28)", background: "#000" }}>
        <Img src={staticFile(SHOT)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 60%", opacity: play ? 1 - lin(t, clipAt, clipAt + 0.2) : 1 }} />
        {has(CLIP) && (
          <Sequence from={Math.round(clipAt * fps)} layout="none">
            <OffthreadVideo src={staticFile(CLIP)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        )}
        {/* play badge on the still */}
        {!play && (
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 130, height: 130, marginLeft: -65, marginTop: -65, borderRadius: 65, background: "rgba(8,10,20,0.7)", border: `5px solid ${CREAM}`, transform: `scale(${1 + 0.06 * Math.sin(t * 7)})` }}>
            <div style={{ position: "absolute", left: 50, top: 35, borderLeft: `46px solid ${CREAM}`, borderTop: "30px solid transparent", borderBottom: "30px solid transparent" }} />
          </div>
        )}
      </div>
      <Sfx at={0.15} src={S("pop")} vol={0.4} />
      <Sfx at={clipAt - 0.35} src={S("whoosh")} vol={0.45} />
      <Sfx at={clipAt - 0.05} src={S("clapper")} vol={0.5} />
      <Danish x={play ? 540 : 800} y={1915} h={play ? 640 : 600} flip={!play} enter="slideR" at={0.1} poses={posesOf(props.poses, [{ at: 0, pose: "curious" }, { at: clipAt + 2.4, pose: "thinking" }, { at: clipAt + 4.2, pose: "curious" }, { at: clipAt + 6.0, pose: "thinking" }, { at: clipAt + 7.3, pose: "curious" }] as never)} />
      {dur < 0 && null}
    </AbsoluteFill>
  );
};

// ─── 2: it says "what Moorthy took is not the elephant" ──────────────────
const ChClaim: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.55);
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <FilmTag y={270} at={0.05} />
      <AbsoluteFill style={{ transform: `translateX(${shake(t, at, 14)}px)` }}>
        <Still x={540} y={740} w={940} h={700} at={0} rot={-2} />
        <Tag text="മൂർത്തി എടുത്തത്…" x={400} y={1130} s={popIn(t, 0.5, 0.35)} size={56} />
        <Stamp text="ആന അല്ല!" x={560} y={1290} at={at} size={120} ml />
      </AbsoluteFill>
      {t > at + 0.25 && <div style={{ position: "absolute", left: 160, width: 760, top: 1392, textAlign: "center", zIndex: 6, fontFamily: fonts.latin, fontWeight: 800, fontSize: 32, letterSpacing: "0.13em", color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.95)" }}>"NOT THE ELEPHANT"</div>}
      <Flash at={at} color={RED} k={0.3} />
      <Sfx at={0.5} src={S("pop")} vol={0.35} />
      <Sfx at={at} src={S("stamp")} vol={0.65} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "curious" }]} side="R" h={470} x={900} />
    </AbsoluteFill>
  );
};

// ─── 3: look closely… isn't that the bishop (our elephant)? ──────────────
const ChLookClose: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.6); // "look closely"
  const at2 = num(props.at2, dur * 0.5); // "isn't it the elephant?"
  const z = ease(lin(t, at, at + 1.1));
  const sweep = out(lin(t, at - 0.1, at + 0.5));
  const mx = 1300 - 760 * sweep, my = 850 + 60 * Math.sin(sweep * Math.PI);
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <Still x={540} y={850} w={940} h={700} at={0} zoom={z * 0.6} />
      {/* magnifier */}
      {t > at - 0.1 && (
        <div style={{ position: "absolute", left: mx - 210, top: my - 210, width: 420, height: 420, zIndex: 4, opacity: 1 - lin(t, at2 - 0.2, at2 + 0.1) * 0.0 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `16px solid ${GOLD}`, boxShadow: "0 0 0 6px #5A3A12, 0 20px 40px rgba(0,0,0,0.6), inset 0 0 50px rgba(255,255,255,0.25)" }} />
          <div style={{ position: "absolute", left: 330, top: 350, width: 190, height: 44, borderRadius: 22, background: "#5A3A12", border: `5px solid ${GOLD}`, transform: "rotate(45deg)", transformOrigin: "0 50%" }} />
          <svg width={420} height={420} style={{ position: "absolute", overflow: "visible" }}>
            <circle cx={210} cy={210} r={230 + 30 * Math.sin(t * 5)} fill="none" stroke={GOLD} strokeWidth={5} opacity={0.5 * lin(t, at + 0.5, at + 0.8)} strokeDasharray="18 16" transform={`rotate(${t * 40} 210 210)`} />
          </svg>
        </div>
      )}
      <Piece kind="bishop" x={800} y={1300} h={330 * popIn(t, at2, 0.4)} glow="rgba(63,191,107,0.9)" z={5} />
      <Tag text="ആന ✓" sub="BISHOP" x={790} y={1370} s={popIn(t, at2 + 0.25, 0.35)} size={58} color="#145A2C" />
      <Cap ml="ഇത് ആന തന്നെയല്ലേ?" en="Isn't that the bishop?" y={226} at={at2 + 0.1} size={76} />
      <Cap ml="ഒന്ന് സൂക്ഷിച്ചുനോക്കൂ…" en="Look closely" y={236} at={at - 0.1} until={at2 - 0.1} size={72} />
      <Sfx at={at - 0.1} src={S("whoosh")} vol={0.4} />
      <Sfx at={at + 0.5} src={S("ping")} vol={0.35} />
      <Sfx at={at2} src={S("pop")} vol={0.45} />
      <Sfx at={at2 + 0.25} src={S("chime")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "curious" }, { at: at2, pose: "pointing" }]} h={520} x={230} />
    </AbsoluteFill>
  );
};

// ─── 4: Jack — have you had this confusion? ──────────────────────────────
const ChConfused: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.4);
  const cx = 540, cy = 760;
  const ITEMS: { kind: PieceKind; tag: string }[] = [
    { kind: "bishop", tag: "ആന?" },
    { kind: "rook", tag: "തേര്?" },
  ];
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <Cap ml="കൺഫ്യൂഷൻ ആയോ?" en="Confused?" y={240} at={at} size={92} />
      {ITEMS.map((it, i) => {
        const a = t * 2.2 + i * Math.PI;
        const s = popIn(t, at + 0.15 + i * 0.25, 0.4);
        const x = cx + Math.cos(a) * 330, y = cy + Math.sin(a) * 90;
        const front = Math.sin(a) > 0;
        return (
          <React.Fragment key={i}>
            <Piece kind={it.kind} x={x} y={y + 120} h={250 * s} rot={Math.sin(a * 1.3) * 12} z={front ? 6 : 1} look={Math.cos(a) > 0 ? -1 : 1} />
            <Tag text={it.tag} x={Math.max(150, Math.min(880, x))} y={y - 170} s={s * 0.9} size={46} z={front ? 6 : 1} />
          </React.Fragment>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => {
        const s = popIn(t, at + 0.5 + i * 0.22, 0.3);
        if (s <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 250 + i * 140 + Math.sin(t * 2 + i) * 14, top: 520 + (i % 2) * 70 - lin(t, at + 0.5 + i * 0.22, dur) * 60, zIndex: 5, fontFamily: fonts.latin, fontWeight: 800, fontSize: 110 - (i % 3) * 18, color: i % 2 ? GOLD : RED, transform: `scale(${s}) rotate(${(i - 2) * 10}deg)`, WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>
            ?
          </div>
        );
      })}
      <Jack x={540} y={1915} h={860} enter="rise" at={0.05} poses={posesOf(props.poses, [{ at: 0, pose: "confused" }, { at: Math.max(1.3, dur * 0.55), pose: "overwhelmed" }] as never)} />
      <Sfx at={at} src={S("blip")} vol={0.4} />
      <Sfx at={at + 0.5} src={S("pop")} vol={0.35} />
      <Sfx at={at + 0.94} src={S("pop")} vol={0.3} />
    </AbsoluteFill>
  );
};

// ─── 5: just a movie mistake… or a story behind it? ──────────────────────
const ChMistakeOrStory: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.5); // mistake?
  const at2 = num(props.at2, dur * 0.52); // or a story?
  const f = lin(t, at2, at2 + 0.5); // flip
  const half = f < 0.5;
  const sx = Math.abs(Math.cos(f * Math.PI));
  const open = out(lin(t, at2 + 0.3, at2 + 0.9));
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <AbsoluteFill style={{ opacity: lin(t, at2 + 0.2, at2 + 0.8) }}>
        <Bg tone="wood" />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 330, top: 440, width: 660, height: 560, zIndex: 3, transform: `scaleX(${Math.max(0.02, sx)}) translateY(${-Math.sin(f * Math.PI) * 60}px) scale(${popIn(t, 0.1, 0.45)})` }}>
        {half ? (
          <svg viewBox="0 0 660 560" width={660} height={560} style={{ overflow: "visible" }}>
            <g stroke="#0A0A0A" strokeWidth={8} strokeLinejoin="round">
              <g transform={`rotate(${-16 + 16 * out(lin(t, at - 0.2, at))} 40 190)`}>
                <rect x={40} y={110} width={580} height={80} rx={10} fill="#1C1C1C" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} d={`M${70 + i * 116},110 l50,0 l-40,80 l-50,0 z`} fill="#F4F4F4" />
                ))}
              </g>
              <rect x={40} y={190} width={580} height={340} rx={14} fill="#1C1C1C" />
            </g>
            <text x={330} y={300} textAnchor="middle" fontFamily={fonts.latin} fontWeight={800} fontSize={54} fill="#F4F4F4" letterSpacing="0.1em">
              JAILER 2
            </text>
            <path d="M80,330 H580 M80,430 H580" stroke="#555" strokeWidth={4} />
            <text x={90} y={395} fontFamily={fonts.latin} fontWeight={700} fontSize={34} fill="#AAA">
              SCENE · CHESS
            </text>
            <text x={90} y={490} fontFamily={fonts.latin} fontWeight={700} fontSize={34} fill="#AAA">
              TAKE · 1
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 660 560" width={660} height={560} style={{ overflow: "visible" }}>
            <ellipse cx={330} cy={300} rx={380 * open} ry={300 * open} fill="rgba(255,214,130,0.28)" />
            <g stroke="#3A2010" strokeWidth={8} strokeLinejoin="round">
              <path d="M20,150 Q180,90 330,150 Q480,90 640,150 V500 Q480,440 330,500 Q180,440 20,500 Z" fill="#7A3B1E" />
              <path d={`M330,160 Q${330 - 150 * open},${110} ${330 - 290 * open},160 V480 Q${330 - 150 * open},430 330,480 Z`} fill="#F6E7BE" />
              <path d={`M330,160 Q${330 + 150 * open},${110} ${330 + 290 * open},160 V480 Q${330 + 150 * open},430 330,480 Z`} fill="#F1DDA8" />
            </g>
            {open > 0.6 &&
              [0, 1, 2, 3].map((i) => (
                <g key={i} stroke="#A88A50" strokeWidth={6} strokeLinecap="round" opacity={lin(open, 0.6, 1)}>
                  <path d={`M90,${220 + i * 56} H290`} />
                  <path d={`M370,${220 + i * 56} H570`} />
                </g>
              ))}
          </svg>
        )}
      </div>
      {half && <Stamp text="MISTAKE?" x={540} y={830} at={at} size={104} rot={-8} />}
      {!half && <Piece kind="bishop" x={540} y={760 - 150 * open} h={230 * open} glow="rgba(255,214,130,0.9)" z={4} rot={Math.sin(t * 2) * 5} />}
      <Cap ml="സിനിമയിലെ മിസ്റ്റേക്ക്?" en="Just a movie mistake?" y={236} at={at - 0.2} until={at2 - 0.05} size={78} />
      <Cap ml="അതോ പിന്നിലൊരു കഥയുണ്ടോ?" en="Or is there a story behind it?" y={236} at={at2 + 0.15} size={74} />
      <Sfx at={at - 0.2} src={S("clapper")} vol={0.5} />
      <Sfx at={at} src={S("stamp")} vol={0.6} />
      <Sfx at={at2} src={S("page")} vol={0.6} />
      <Sfx at={at2 + 0.4} src={S("rise")} vol={0.35} />
      <Sfx at={at2 + 0.9} src={S("chime")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "thinking" }, { at: at2 + 0.3, pose: "curious" }]} h={560} x={230} />
    </AbsoluteFill>
  );
};

// ─── 6: let's look — first, chess words in Malayalam ─────────────────────
const ROW: PieceKind[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"];
const ChBoardIntro: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.35); // let's look!
  const at2 = num(props.at2, dur * 0.4); // first, Malayalam chess words
  const bs = out(lin(t, at2 - 0.1, at2 + 0.45));
  return (
    <AbsoluteFill>
      <Bg tone="wood" />
      <Board y={980} w={880} s={bs} />
      {ROW.map((k, i) => {
        const a = at2 + 0.35 + i * 0.09;
        const p = lin(t, a, a + 0.28);
        if (p <= 0) return null;
        const land = t > a + 0.28 ? Math.max(0, 1 - (t - a - 0.28) / 0.18) : 0;
        const x = 120 + i * 120;
        return <Piece key={i} kind={k} x={x} y={1130 - (1 - Easing.in(Easing.quad)(p)) * 1000} h={i === 3 || i === 4 ? 290 : 250} squash={land * 0.6} look={t > a + 0.5 ? Math.sin(t * 1.4 + i) : undefined} />;
      })}
      {ROW.map((_, i) => (
        <Sfx key={i} at={at2 + 0.35 + i * 0.09 + 0.26} src={S("clack")} vol={0.42} />
      ))}
      <Cap ml="നമുക്ക് നോക്കാം!" en="Let's find out" y={250} at={at} until={at2 - 0.15} size={100} />
      <Cap ml="മലയാളത്തിലെ ചെസ്സ് പേരുകൾ" en="Chess names in Malayalam" y={250} at={at2 + 0.05} size={74} />
      <Sfx at={at} src={S("pop")} vol={0.45} />
      <Sfx at={at2 - 0.1} src={S("whoosh")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "celebrating" }, { at: at2, pose: "helping" }]} h={600} x={230} />
    </AbsoluteFill>
  );
};

// ─── 7 & 8: the four Malayalam names; then "but in Tamil…" ───────────────
const NAMES: { kind: PieceKind; en: string; ml: string; unit: UnitKind }[] = [
  { kind: "queen", en: "Queen", ml: "മന്ത്രി", unit: "minister" },
  { kind: "bishop", en: "Bishop", ml: "ആന", unit: "elephant" },
  { kind: "knight", en: "Knight", ml: "കുതിര", unit: "horse" },
  { kind: "rook", en: "Rook", ml: "തേര്", unit: "chariot" },
];
const CARD_POS = [
  [300, 610],
  [730, 610],
  [300, 1090],
  [730, 1090],
];
const NameCard: React.FC<{ i: number; at: number; drop?: number; shakeAt?: number }> = ({ i, at, drop = -1, shakeAt = -1 }) => {
  const t = useT();
  const n = NAMES[i];
  const [x, y] = CARD_POS[i];
  const on = popIn(t, at, 0.4);
  const lit = on > 0;
  const flip = lin(t, at + 0.4, at + 0.7);
  const showMl = flip > 0.5;
  const fs = Math.abs(Math.cos(flip * Math.PI));
  const jump = lit ? Math.sin(lin(t, at, at + 0.4) * Math.PI) * 50 : 0;
  const wob = shakeAt >= 0 && t > shakeAt ? Math.sin((t - shakeAt) * 34) * 9 * Math.max(0, 1 - (t - shakeAt) / 0.5) : 0;
  const fall = drop >= 0 ? Easing.in(Easing.quad)(lin(t, drop, drop + 0.6)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: x - 195, top: y - 215, width: 390, height: 430, borderRadius: 34, zIndex: 2, background: lit ? "linear-gradient(170deg, rgba(255,236,190,0.2), rgba(40,22,10,0.55))" : "rgba(20,12,6,0.35)", border: `4px solid ${lit ? GOLD : "rgba(240,203,116,0.25)"}`, boxShadow: lit ? "0 20px 40px rgba(0,0,0,0.45)" : "none", transform: `scale(${lit ? 0.96 + 0.04 * Math.min(1, on) : 0.96})` }} />
      <Piece kind={n.kind} x={x - 75} y={y + 105 - jump} h={310} opacity={lit ? 1 : 0.28} look={lit ? 1 : undefined} />
      <Unit kind={n.unit} x={x + 95} y={y + 100} w={185} s={popIn(t, at + 0.55, 0.35)} />
      <Tag text={showMl ? n.ml : n.en} latin={!showMl} x={x + wob} y={y + 165 + fall * 900} s={(lit ? Math.min(1, on) : 0) * Math.max(0.05, fs)} size={showMl ? 60 : 46} rot={wob * 0.6 + fall * 50 * (i % 2 ? 1 : -1)} z={6} />
    </>
  );
};
const ChNames: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = ats(props.ats, [0.6, dur * 0.3, dur * 0.52, dur * 0.74]);
  return (
    <AbsoluteFill>
      <Bg tone="wood" />
      <Cap ml="മലയാളത്തിൽ" en="In Malayalam" y={232} at={0.1} size={76} />
      {NAMES.map((_, i) => (
        <NameCard key={i} i={i} at={a[i]} />
      ))}
      {a.map((x, i) => (
        <React.Fragment key={i}>
          <Sfx at={x} src={S("clack")} vol={0.5} />
          <Sfx at={x + 0.45} src={S("pop")} vol={0.35} />
        </React.Fragment>
      ))}
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: a[1], pose: "pointing" }, { at: a[3], pose: "helping" }]} h={420} x={150} />
      {t < 0 && null}
    </AbsoluteFill>
  );
};

const ChTamil: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.5); // but in Tamil…
  const at2 = num(props.at2, dur * 0.6); // different names
  return (
    <AbsoluteFill>
      <Bg tone="wood" />
      <AbsoluteFill style={{ opacity: lin(t, at, at + 0.5) * 0.55, background: "linear-gradient(180deg, rgba(150,30,40,0.7), rgba(40,10,60,0.6))" }} />
      {NAMES.map((_, i) => (
        <NameCard key={i} i={i} at={-2} shakeAt={at2 - 0.5} drop={i === 1 || i === 3 ? at2 + i * 0.05 : -1} />
      ))}
      <Tag text="தமிழ்" sub="TAMIL" x={520} y={300} s={popIn(t, at, 0.4)} size={84} font="'Noto Sans Tamil', sans-serif" bg="#FFE9B8" rot={-3} z={7} />
      <Cap ml="പേരുകൾ വേറെയാണ്!" en="The names are different" y={1300} at={at2} size={70} x={560} w={700} />
      <Sfx at={at} src={S("whoosh")} vol={0.45} />
      <Sfx at={at + 0.1} src={S("temple-bell")} vol={0.3} />
      <Sfx at={at2 - 0.5} src={S("tick")} vol={0.4} />
      <Sfx at={at2 + 0.4} src={S("thud")} vol={0.45} />
      <Sfx at={at2 + 0.55} src={S("thud")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "curious" }]} h={420} x={150} />
    </AbsoluteFill>
  );
};

// ─── 9 & 10: the name tags jump between pieces ───────────────────────────
type SwapCfg = {
  head: string; headEn: string; cap: string; capEn: string;
  pieces: { kind: PieceKind; x: number }[];
  /** tags: start piece index, text; `to` = piece it hops to at beat `beat`, with new text; `knocked` = falls off at beat */
  tags: { on: number; text: string; unit?: UnitKind; to?: number; beat?: number; text2?: string; sub2?: string; knocked?: number; bumped?: number }[];
};
const SWAPS: Record<string, SwapCfg> = {
  tamil: {
    head: "തമിഴിലെ ചില പദാവലികളിൽ", headEn: "In some Tamil traditions", cap: "പേരുകൾ പരസ്പരം മാറി!", capEn: "The names swap places",
    pieces: [{ kind: "rook", x: 300 }, { kind: "bishop", x: 740 }],
    tags: [
      { on: 1, text: "ആന", unit: "elephant", to: 0, beat: 0, text2: "യാനൈക്കായ്", sub2: "ROOK = ELEPHANT" },
      { on: 0, text: "തേര്", unit: "chariot", to: 1, beat: 1, text2: "രഥക്കായ്", sub2: "BISHOP = CHARIOT", bumped: 0 },
    ],
  },
  other: {
    head: "മറ്റു ചില ഇടത്ത്", headEn: "And elsewhere", cap: "മന്ത്രിയും മാറി!", capEn: "Even the minister moves",
    pieces: [{ kind: "rook", x: 220 }, { kind: "bishop", x: 520 }, { kind: "queen", x: 800 }],
    tags: [
      { on: 0, text: "തേര്", knocked: 0 },
      { on: 1, text: "ആന", unit: "elephant", to: 0, beat: 0, text2: "യാന", sub2: "ROOK" },
      { on: 2, text: "മന്ത്രി", unit: "minister", to: 1, beat: 1, text2: "മന്ത്രി", sub2: "BISHOP" },
    ],
  },
};
const ChTagSwap: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const cfg = SWAPS[props.v === "other" ? "other" : "tamil"];
  const b = ats(props.ats, [dur * 0.3, dur * 0.62]);
  const baseY = 1150, tagY = 690;
  const big = cfg.pieces.length === 2;
  const ph = big ? 400 : 330;
  // which piece each tag sits on at time t (for the eyes)
  const moved = (k: number) => t > b[k] + 0.45;
  return (
    <AbsoluteFill>
      <Bg tone="wood" />
      <AbsoluteFill style={{ opacity: 0.5, background: props.v === "other" ? "linear-gradient(180deg, rgba(20,70,90,0.7), rgba(10,20,50,0.6))" : "linear-gradient(180deg, rgba(150,30,40,0.7), rgba(40,10,60,0.6))" }} />
      <Cap ml={cfg.head} en={cfg.headEn} y={236} at={0.1} size={56} w={860} />
      <div style={{ position: "absolute", left: 60, right: 60, top: baseY - 14, height: 130, borderRadius: "50%", background: "rgba(0,0,0,0.35)", filter: "blur(18px)", zIndex: 1 }} />
      {cfg.pieces.map((p, i) => {
        const others = cfg.pieces.filter((_, j) => j !== i);
        const lookAt = others.length ? Math.sign(others[0].x - p.x) : 0;
        const hit = cfg.tags.find((g) => g.to === i && g.beat !== undefined && t > b[g.beat] + 0.42 && t < b[g.beat] + 0.75);
        const lost = cfg.tags.find((g) => g.on === i && g.to !== undefined && g.beat !== undefined && moved(g.beat)) && !cfg.tags.find((g) => g.to === i && g.beat !== undefined && moved(g.beat));
        return (
          <React.Fragment key={i}>
            <Piece kind={p.kind} x={p.x} y={baseY + 60} h={ph * popIn(t, 0.1 + i * 0.1, 0.4)} look={lost ? Math.sin(t * 9) * 0.8 : lookAt} squash={hit ? 0.35 : 0} rot={lost ? Math.sin(t * 7) * 3 : 0} />
            {lost && <div style={{ position: "absolute", left: p.x - 30, top: baseY - ph - 80, fontFamily: fonts.latin, fontWeight: 800, fontSize: 110, color: GOLD, zIndex: 6, WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${Math.sin(t * 3) * 10}deg) scale(${popIn(t, Math.max(...cfg.tags.filter((g) => g.on === i && g.beat !== undefined).map((g) => b[g.beat!])) + 0.5, 0.3)})` }}>?</div>}
          </React.Fragment>
        );
      })}
      {cfg.tags.map((g, k) => {
        const from = cfg.pieces[g.on].x;
        const s0 = popIn(t, 0.35 + k * 0.12, 0.35);
        if (g.knocked !== undefined) {
          const p = Easing.in(Easing.quad)(lin(t, b[g.knocked] + 0.4, b[g.knocked] + 1.0));
          return <Tag key={k} text={g.text} x={from - p * 160} y={tagY + p * 1100} s={s0} size={big ? 62 : 52} rot={-p * 80} opacity={1 - lin(p, 0.7, 1)} />;
        }
        if (g.to === undefined || g.beat === undefined) return <Tag key={k} text={g.text} x={from} y={tagY} s={s0} size={big ? 62 : 52} />;
        const p = ease(lin(t, b[g.beat], b[g.beat] + 0.45));
        // knocked off its piece by an earlier arrival: it floats in the middle until its own beat
        const up = g.bumped !== undefined ? out(lin(t, b[g.bumped] + 0.38, b[g.bumped] + 0.7)) : 0;
        const hx = from + (540 - from) * up, hy = tagY - 130 * up + (up >= 1 ? Math.sin(t * 5) * 10 : 0);
        const pos = hop(p, hx, hy, cfg.pieces[g.to].x, tagY, 60 + (1 - up) * 190);
        const done = p >= 1;
        const wig = !done && p === 0 && t > b[g.beat] - 0.3 ? Math.sin((t - b[g.beat]) * 40) * 6 : 0;
        return (
          <React.Fragment key={k}>
            <Tag text={done ? g.text2! : g.text} sub={done ? g.sub2 : undefined} x={pos.x + wig} y={pos.y - (done ? 14 : 0)} s={s0 * (done ? 1 + 0.25 * Math.max(0, 1 - (t - b[g.beat] - 0.45) / 0.2) : 1)} size={big ? 54 : 52} rot={Math.sin(p * Math.PI) * (g.to > g.on ? 14 : -14)} bg={done ? "#FFE9B8" : CREAM} z={6 + k} />
            {g.unit && <Unit kind={g.unit} x={pos.x} y={pos.y - 70 - (done ? 34 : 0)} w={big ? 190 : 150} s={s0} z={6 + k} flip={g.to < g.on} />}
          </React.Fragment>
        );
      })}
      <Cap ml={cfg.cap} en={cfg.capEn} y={1290} at={b[1] + 0.7} size={66} x={540} w={720} />
      {b.map((x, i) => (
        <React.Fragment key={i}>
          <Sfx at={x} src={S("whoosh")} vol={0.45} />
          <Sfx at={x + 0.45} src={S("clack")} vol={0.55} />
        </React.Fragment>
      ))}
      {props.v === "other" && <Sfx at={b[0] + 0.95} src={S("thud")} vol={0.4} />}
      <Sfx at={b[1] + 0.7} src={S("chime")} vol={0.3} />
    </AbsoluteFill>
  );
};

// ─── 11: one piece, many names ───────────────────────────────────────────
const ChManyNames: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.5);
  const TAGS = [
    { text: "ആന" },
    { text: "രഥക്കായ്" },
    { text: "മന്ത്രി" },
    { text: "Bishop", latin: true },
  ];
  const cx = 520, cy = 800;
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <div style={{ position: "absolute", left: cx - 360, top: 330, width: 720, height: 900, background: "linear-gradient(180deg, rgba(255,230,160,0.34), rgba(255,230,160,0.02))", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)", zIndex: 1 }} />
      <div style={{ position: "absolute", left: cx - 300, top: 1140, width: 600, height: 130, borderRadius: "50%", background: "rgba(255,230,160,0.3)", filter: "blur(10px)", zIndex: 1 }} />
      <Piece kind="bishop" x={cx} y={1220} h={470 * popIn(t, 0.1, 0.45)} look={Math.sin(t * 1.6)} glow="rgba(255,220,140,0.7)" z={3} />
      {TAGS.map((g, i) => {
        const a = t * 1.5 + (i * Math.PI) / 2;
        const s = popIn(t, at + i * 0.22, 0.35);
        const front = Math.sin(a) > 0;
        return <Tag key={i} text={g.text} latin={g.latin} x={cx + Math.cos(a) * 300} y={cy + Math.sin(a) * 120} s={s * (0.82 + 0.18 * (0.5 + 0.5 * Math.sin(a)))} size={54} z={front ? 6 : 2} opacity={front ? 1 : 0.75} />;
      })}
      <Cap ml="ഒരേ കരു, പല പേര്!" en="One piece, many names" y={232} at={at - 0.1} size={88} />
      {TAGS.map((_, i) => (
        <Sfx key={i} at={at + i * 0.22} src={S("pop")} vol={0.35} />
      ))}
      <Host props={props} d={[{ at: 0, pose: "helping" }, { at: Math.max(1.4, dur * 0.6), pose: "confident" }]} h={500} x={190} />
    </AbsoluteFill>
  );
};

// ─── 12: rewind — we have to go further back ─────────────────────────────
const ChRewind: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.35);
  const p = ease(lin(t, at, dur - 0.5));
  const year = Math.round(2026 - (2026 - 600) * p);
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <AbsoluteFill style={{ opacity: lin(p, 0.35, 1) }}>
        <Bg tone="parch" />
      </AbsoluteFill>
      {new Array(9).fill(0).map((_, i) => {
        const k: PieceKind = (["pawn", "rook", "bishop", "knight", "queen"] as PieceKind[])[i % 5];
        const sp = 0.25 + rnd(i, 3) * 0.3;
        const x = (((rnd(i, 1) * 1400 + t * 60 + p * 2600 * sp) % 1400) + 1400) % 1400 - 160;
        return <Piece key={i} kind={k} x={x} y={520 + rnd(i, 2) * 820} h={130 + rnd(i, 4) * 90} rot={-p * 900 * sp - t * 20} opacity={0.3 + 0.3 * rnd(i, 5)} dark={i % 2 === 0} z={1} />;
      })}
      {/* tape-rewind streaks */}
      {p > 0 && p < 1 && new Array(7).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((rnd(i, 7) * 1920 + t * 900) % 1920), height: 5, background: "rgba(255,255,255,0.22)", zIndex: 2 }} />)}
      <div style={{ position: "absolute", left: 0, width: 1040, top: 560, textAlign: "center", zIndex: 4, fontFamily: fonts.latin, fontWeight: 800, fontSize: 150, color: p > 0.5 ? "#5A3210" : GOLD, opacity: lin(t, at - 0.2, at) * (0.7 + 0.3 * Math.sin(t * 16)), letterSpacing: "-0.05em" }}>◀◀</div>
      <div style={{ position: "absolute", left: 140, width: 760, top: 760, zIndex: 4, textAlign: "center", transform: `scale(${popIn(t, at - 0.25, 0.4)})` }}>
        <div style={{ display: "inline-block", padding: "10px 60px", borderRadius: 30, background: p > 0.5 ? "#3A220C" : "rgba(8,10,20,0.9)", border: `6px solid ${GOLD}`, fontFamily: fonts.latin, fontWeight: 800, fontSize: 190, lineHeight: 1.1, color: CREAM, fontVariantNumeric: "tabular-nums", boxShadow: "0 24px 44px rgba(0,0,0,0.45)" }}>{year}</div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: p > 0.5 ? "#5A3210" : GOLD, marginTop: 14, opacity: lin(p, 0.85, 1) }}>ABOUT 1,400 YEARS AGO</div>
      </div>
      <Cap ml="കുറച്ചുകൂടി പുറകിലേക്ക്…" en="Let's rewind" y={240} at={0.3} size={78} dark={p > 0.6} />
      <Sfx at={at - 0.1} src={S("rewind")} vol={0.5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} at={at + 0.15 + i * ((dur - 0.9 - at) / 6)} src={S("tick")} vol={0.3} />
      ))}
      <Sfx at={dur - 0.55} src={S("temple-bell")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at, pose: "thinking" }]} h={540} x={220} />
    </AbsoluteFill>
  );
};

/** NeonMap washed to old-map browns. */
const OldMap: React.FC<{ cam: NeonCam; pins?: React.ComponentProps<typeof NeonMap>["pins"] }> = ({ cam, pins }) => (
  <AbsoluteFill style={{ filter: "invert(1) sepia(1) saturate(1.5) hue-rotate(-12deg) brightness(0.92) contrast(1.05)" }}>
    <NeonMap cam={cam} pins={pins} keralaGlow={0} />
  </AbsoluteFill>
);

// ─── 13: in India, an early form of chess was Chaturanga ─────────────────
const ChChaturanga: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.45); // India
  const at2 = num(props.at2, dur * 0.6); // Chaturanga
  const z = ease(lin(t, 0, dur));
  const roll = out(lin(t, at + 0.7, at2 - 0.05));
  return (
    <AbsoluteFill>
      <OldMap cam={lerpCam({ lon: 70, lat: 24, z: 3.2 }, { lon: 79, lat: 21, z: 5.2 }, z)} />
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 46%, transparent 40%, rgba(90,50,10,0.45) 100%)" }} />
      <Tag text="ഇന്ത്യ" sub="INDIA" x={540} y={470} s={popIn(t, at, 0.4)} size={70} z={4} />
      <Board y={920} w={640} cloth roll={roll} s={lin(t, at + 0.6, at + 0.7)} z={2} />
      {(["chariot", "horse", "elephant", "minister"] as UnitKind[]).map((k, i) => (
        <Unit key={k} kind={k} carved x={315 + i * 150} y={975} w={150} s={popIn(t, at2 + 0.2 + i * 0.1, 0.35)} z={3} />
      ))}
      <Cap ml="ചതുരംഗം" en="Chaturanga" y={1150} at={at2} size={130} dark x={540} w={760} />
      <Flash at={at2} color="#FFE2A0" k={0.35} />
      <Sfx at={at} src={S("pop")} vol={0.4} />
      <Sfx at={at + 0.7} src={S("page")} vol={0.5} />
      <Sfx at={at2} src={S("temple-bell")} vol={0.5} />
      <Sfx at={at2 + 0.2} src={S("clack")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "helping" }]} h={480} x={200} />
    </AbsoluteFill>
  );
};

// ─── 14: the word itself means "four divisions of an army" ───────────────
const FOUR: { kind: UnitKind; ml: string; en: string }[] = [
  { kind: "elephant", ml: "ആനപ്പട", en: "Elephants" },
  { kind: "horse", ml: "കുതിരപ്പട", en: "Cavalry" },
  { kind: "chariot", ml: "രഥങ്ങൾ", en: "Chariots" },
  { kind: "soldier", ml: "കാലാൾപ്പട", en: "Infantry" },
];
const ChWordSplit: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.9); // the word's meaning
  const at2 = num(props.at2, dur * 0.6); // four divisions
  const sp = out(lin(t, at, at + 0.4));
  const word = (txt: string, sub: string, dx: number, col: string) => (
    <div style={{ position: "absolute", left: 510 + dx * (205 * sp) - 300, top: 420 + sp * 40, width: 600, textAlign: "center", zIndex: 4, transform: `rotate(${dx * sp * -4}deg)` }}>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 124, lineHeight: 1.2, color: col, WebkitTextStroke: "8px #FFF3D6", paintOrder: "stroke fill" }}>{txt}</div>
      <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 50, color: "#8A4A10", opacity: lin(t, at + 0.3, at + 0.5), marginTop: -6 }}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Bg tone="parch" />
      {sp <= 0 ? (
        <div style={{ position: "absolute", left: 110, width: 800, top: 420, textAlign: "center", zIndex: 4, fontFamily: fonts.ml, fontWeight: 800, fontSize: 150, lineHeight: 1.2, color: "#5A2A0C", WebkitTextStroke: "8px #FFF3D6", paintOrder: "stroke fill", transform: `scale(${popIn(t, 0.15, 0.4)}) translateX(${shake(t, at - 0.25, 8, 0.25)}px)` }}>ചതുരംഗം</div>
      ) : (
        <>
          {word("ചതുർ", "= നാല് (4)", -1.05, "#A8431F")}
          {word("അംഗം", "= വിഭാഗം", 1.05, "#2E6A5A")}
        </>
      )}
      {FOUR.map((u, i) => {
        const a = at2 + i * 0.13;
        const r = out(lin(t, a, a + 0.4));
        if (r <= 0) return null;
        const x = 175 + i * 220;
        return (
          <div key={i} style={{ position: "absolute", left: x - 95, top: 820 + (1 - r) * 700, width: 190, height: 420, zIndex: 3 }}>
            <div style={{ position: "absolute", left: 88, top: 0, width: 12, height: 420, background: "#5A3210", borderRadius: 6 }} />
            <div style={{ position: "absolute", left: 0, top: 20, width: 190, height: 250, background: i % 2 ? "#A8431F" : "#2E6A5A", border: `5px solid ${GOLD}`, clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)", transform: `skewY(${Math.sin(t * 3 + i) * 2.5}deg)` }} />
            <Unit kind={u.kind} x={95} y={200} w={150} z={4} />
          </div>
        );
      })}
      <Cap ml="സൈന്യത്തിന്റെ നാല് വിഭാഗങ്ങൾ" en="Four divisions of an army" y={1270} at={at2 + 0.3} size={62} dark x={540} w={760} />
      <Sfx at={0.15} src={S("pop")} vol={0.4} />
      <Sfx at={at} src={S("sword")} vol={0.4} />
      <Sfx at={at2} src={S("rise")} vol={0.4} />
      <Sfx at={at2 + 0.5} src={S("conch")} vol={0.3} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "helping" }]} h={420} x={160} />
    </AbsoluteFill>
  );
};

// ─── 15: elephants, cavalry, chariots, infantry ──────────────────────────
const ARMY_POS = [
  [300, 720],
  [740, 720],
  [300, 1210],
  [740, 1210],
];
const ChArmy: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = ats(props.ats, [0.4, dur * 0.3, dur * 0.52, dur * 0.72]);
  return (
    <AbsoluteFill>
      <Bg tone="parch" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, bottom: 0, background: "linear-gradient(180deg, rgba(150,100,40,0.25), rgba(110,70,20,0.5))" }} />
      {FOUR.map((u, i) => {
        const [x, y] = ARMY_POS[i];
        const fromL = i % 2 === 0;
        const p = out(lin(t, a[i], a[i] + 0.45));
        if (t < a[i]) return null;
        const ux = x + (1 - p) * (fromL ? -700 : 700);
        return (
          <React.Fragment key={i}>
            {/* dust */}
            {[0, 1, 2].map((d) => (
              <div key={d} style={{ position: "absolute", left: ux + (fromL ? -150 : 90) - d * (fromL ? 50 : -50), top: y - 50 - d * 14, width: 80 + d * 24, height: 80 + d * 24, borderRadius: "50%", background: "rgba(150,110,60,0.5)", filter: "blur(8px)", opacity: (1 - p) * 0.9, zIndex: 2 }} />
            ))}
            <Unit kind={u.kind} x={ux} y={y + Math.abs(Math.sin(t * 9 + i)) * (p < 1 ? 10 : 3)} w={330} flip={!fromL} walk={p < 1 ? t : t * 0.25} />
            <Tag text={u.ml} sub={u.en.toUpperCase()} x={x} y={y + 78} s={popIn(t, a[i] + 0.3, 0.35)} size={50} z={5} />
          </React.Fragment>
        );
      })}
      <Cap ml="നാല് പട" en="The four divisions" y={232} at={0.1} size={84} dark />
      {a.map((x, i) => (
        <React.Fragment key={i}>
          <Sfx at={x} src={S(i === 0 ? "impact" : i === 2 ? "whoosh" : "thud")} vol={0.45} />
          <Sfx at={x + 0.3} src={S("pop")} vol={0.35} />
        </React.Fragment>
      ))}
      {dur < 0 && <Host props={props} d={[]} />}
    </AbsoluteFill>
  );
};

// ─── 16: the pieces of that game stood for these ─────────────────────────
const ChArmyToPieces: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.35);
  return (
    <AbsoluteFill>
      <Bg tone="parch" />
      <Board y={1060} w={820} cloth s={out(lin(t, 0.05, 0.45))} />
      {FOUR.map((u, i) => {
        const a = at + i * 0.22;
        const p = ease(lin(t, a, a + 0.5));
        const x0 = 170 + i * 240, y0 = 640;
        const x1 = 240 + i * 190, y1 = 1100;
        const pos = hop(p, x0, y0, x1, y1, 220);
        const land = p >= 1 ? Math.max(0, 1 - (t - a - 0.5) / 0.2) : 0;
        return (
          <React.Fragment key={i}>
            <Unit kind={u.kind} x={pos.x} y={pos.y} w={250 - 100 * p} carved={p > 0.55} rot={Math.sin(p * Math.PI) * (i % 2 ? 20 : -20)} s={popIn(t, 0.15 + i * 0.08, 0.35) * (1 + land * 0.12)} z={4} />
            {p <= 0 && <div style={{ position: "absolute", left: x0 - 110, top: y0 + 14, width: 220, textAlign: "center", fontFamily: fonts.ml, fontWeight: 800, fontSize: 38, color: "#5A2A0C", opacity: lin(t, 0.4, 0.6), zIndex: 4 }}>{u.ml}</div>}
            <Sfx at={a + 0.5} src={S("clack")} vol={0.5} />
          </React.Fragment>
        );
      })}
      <Cap ml="പട കരുക്കളായി!" en="The army became the pieces" y={236} at={at + 0.2} size={84} dark />
      <Sfx at={at} src={S("whoosh")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at + 0.9, pose: "celebrating" }]} h={440} x={170} />
    </AbsoluteFill>
  );
};

// ─── 17: the game travels to Persia and on across the world ──────────────
const STOPS: { cam: NeonCam; place: string; land: string; landEn: string; name: string; latin?: boolean }[] = [
  { cam: { lon: 77.2, lat: 26, z: 4.6 }, place: "delhi", land: "ഇന്ത്യ", landEn: "India", name: "ചതുരംഗം" },
  { cam: { lon: 53, lat: 31, z: 4.2 }, place: "isfahan", land: "പേർഷ്യ", landEn: "Persia", name: "ചത്രംഗ്" },
  { cam: { lon: 44.4, lat: 31.5, z: 3.8 }, place: "baghdad", land: "അറേബ്യ", landEn: "Arab world", name: "ശത്രഞ്ജ്" },
  { cam: { lon: 10, lat: 44, z: 3.0 }, place: "rome", land: "യൂറോപ്പ്", landEn: "Europe", name: "Chess", latin: true },
];
const ChSpread: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = ats(props.ats, [0.3, dur * 0.3, dur * 0.52, dur * 0.72]); // arrival time at each stop
  let seg = 0;
  for (let i = 1; i < STOPS.length; i++) if (t >= a[i] - 0.7) seg = i;
  const mv = seg === 0 ? 1 : ease(lin(t, a[seg] - 0.7, a[seg]));
  const cam = seg === 0 ? STOPS[0].cam : lerpCam(STOPS[seg - 1].cam, STOPS[seg].cam, mv);
  const cur = seg === 0 || mv >= 1 ? seg : seg - 1;
  const moving = seg > 0 && mv < 1;
  const since = t - a[cur];
  return (
    <AbsoluteFill>
      <OldMap cam={cam} pins={STOPS.map((s, i) => ({ place: s.place, labelMl: s.land, labelEn: s.landEn, color: "#3AB6D8", show: i <= cur ? 1 : 0 }))} />
      <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 46%, transparent 45%, rgba(90,50,10,0.5) 100%)" }} />
      {/* the travelling game: a little cloth board with a carved elephant on it */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 3, transform: `translateY(${moving ? -Math.abs(Math.sin(t * 10)) * 26 : Math.sin(t * 2) * 6}px) rotate(${moving ? Math.sin(t * 10) * 5 : 0}deg)`, transformOrigin: "540px 900px" }}>
        <div style={{ position: "absolute", left: 440, top: 860, width: 200, height: 60, borderRadius: "50%", background: "rgba(60,30,5,0.4)", filter: "blur(8px)" }} />
        <Unit kind="elephant" carved x={540} y={890} w={210} flip />
      </div>
      <Tag key={cur} text={STOPS[cur].name} latin={STOPS[cur].latin} x={540} y={330} s={popIn(since, cur === 0 ? 0 : 0.05, 0.35)} size={96} z={6} bg="#FFE9B8" />
      <div style={{ position: "absolute", left: 140, width: 800, top: 420, textAlign: "center", zIndex: 6, fontFamily: fonts.latin, fontWeight: 800, fontSize: 34, letterSpacing: "0.16em", color: "#5A2A0C" }}>{["CHATURANGA", "CHATRANG", "SHATRANJ", "CHESS"][cur]}</div>
      {/* breadcrumb of names */}
      <div style={{ position: "absolute", left: 100, width: 800, top: 1290, zIndex: 6, display: "flex", justifyContent: "center", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {STOPS.map((s, i) =>
          i <= cur ? (
            <React.Fragment key={i}>
              {i > 0 && <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 40, color: "#5A2A0C" }}>→</div>}
              <div style={{ padding: "4px 18px", borderRadius: 16, background: i === cur ? "#5A2A0C" : "rgba(255,243,214,0.85)", color: i === cur ? CREAM : "#5A2A0C", fontFamily: s.latin ? fonts.latin : fonts.ml, fontWeight: 800, fontSize: 32, lineHeight: 1.3 }}>{s.land}</div>
            </React.Fragment>
          ) : null,
        )}
      </div>
      {a.map((x, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Sfx at={x - 0.7} src={S("whoosh")} vol={0.4} />}
          <Sfx at={x} src={S(i === 0 ? "pop" : "clack")} vol={0.5} />
          {i > 0 && <Sfx at={x + 0.05} src={S("ping")} vol={0.3} />}
        </React.Fragment>
      ))}
      <Host props={props} d={[{ at: 0, pose: "pointing" }, { at: a[2], pose: "explaining" }]} h={440} x={170} />
    </AbsoluteFill>
  );
};

// ─── 18: rules, shapes and names all changed on the way ──────────────────
const ChChanges: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const a = ats(props.ats, [dur * 0.25, dur * 0.48, dur * 0.7]);
  const GATES = [
    { ml: "നിയമം", en: "Rules", x: 250 },
    { ml: "രൂപം", en: "Shape", x: 520 },
    { ml: "പേര്", en: "Name", x: 790 },
  ];
  // the traveller's x: before gate 0 → after gate 2
  const xs = [90, 250, 520, 790, 930];
  let x = xs[0];
  const k0 = ease(lin(t, 0.2, a[0]));
  x = xs[0] + (xs[1] - xs[0]) * k0;
  for (let i = 1; i < 3; i++) x += (xs[i + 1] - xs[i]) * ease(lin(t, a[i - 1] + 0.15, a[i]));
  x += (xs[4] - xs[3]) * ease(lin(t, a[2] + 0.15, a[2] + 0.7)) * 0.4;
  const passed = (i: number) => t >= a[i];
  const y = 1020;
  return (
    <AbsoluteFill>
      <Bg tone="parch" />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 6, height: 16, background: "rgba(60,30,8,0.55)", zIndex: 1 }} />
      {GATES.map((g, i) => {
        const on = passed(i);
        const pulse = on ? Math.max(0, 1 - (t - a[i]) / 0.4) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: g.x - 115, top: y - 470, width: 230, height: 470, zIndex: x > g.x ? 2 : 4, transform: `scale(${popIn(t, 0.1 + i * 0.1, 0.4) * (1 + pulse * 0.07)})`, transformOrigin: "50% 100%" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "115px 115px 0 0", border: `22px solid ${on ? SAFFRON : "#7A4E2A"}`, borderBottom: "none", boxShadow: on ? `0 0 50px ${SAFFRON}` : "none", background: on ? "rgba(255,200,110,0.16)" : "transparent" }} />
            <div style={{ position: "absolute", left: -40, right: -40, top: -150, textAlign: "center" }}>
              <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 62, lineHeight: 1.2, color: on ? "#A8431F" : "#5A2A0C", WebkitTextStroke: "6px #FFF3D6", paintOrder: "stroke fill" }}>{g.ml}</div>
              <div style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 30, letterSpacing: "0.14em", color: "#8A4A10" }}>{g.en.toUpperCase()}</div>
            </div>
          </div>
        );
      })}
      {/* the traveller: a carved elephant → a bishop (shape gate) → renamed (name gate) */}
      {!passed(1) ? <Unit kind="elephant" carved x={x} y={y + Math.abs(Math.sin(t * 8)) * -8} w={210} z={3} /> : <Piece kind="bishop" x={x} y={y - Math.abs(Math.sin(t * 8)) * 8} h={250} z={3} look={1} squash={Math.max(0, 1 - (t - a[1]) / 0.25) * -0.6} />}
      {/* rules: the move changes from a short hop to a long diagonal */}
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3 }}>
        {!passed(0) ? (
          <g opacity={lin(t, 0.4, 0.6)} fill="#5A2A0C">
            <circle cx={x + 60} cy={y - 250} r={9} />
            <circle cx={x + 95} cy={y - 285} r={9} />
          </g>
        ) : (
          <path d={`M${x + 50},${y - 240} l150,-150`} stroke={SAFFRON} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - lin(t, a[0], a[0] + 0.35)} opacity={1 - lin(t, a[1] - 0.2, a[1])} fill="none" />
        )}
      </svg>
      <Tag text={passed(2) ? "Bishop" : "ആന"} latin={passed(2)} x={Math.min(880, x)} y={y + 110} s={popIn(t, 0.4, 0.35) * (passed(2) ? 1 + 0.3 * Math.max(0, 1 - (t - a[2]) / 0.25) : 1)} size={52} bg={passed(2) ? "#FFE9B8" : CREAM} />
      {a.map((v, i) => (
        <React.Fragment key={i}>
          <Sfx at={v} src={S("chime")} vol={0.35} />
          <Sfx at={v} src={S("pop")} vol={0.4} />
        </React.Fragment>
      ))}
      <Cap ml="വഴിയിൽ പലതും മാറി" en="Things changed along the way" y={236} at={0.2} size={72} dark />
      {dur < 0 && <Host props={props} d={[]} />}
    </AbsoluteFill>
  );
};

// ─── 19 & 20: bishop ← elephant, rook ← chariot ──────────────────────────
const ChAncestor: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const rook = props.v === "rook";
  const at = num(props.at, 0.5); // today's piece
  const at2 = num(props.at2, dur * 0.55); // its ancestor
  const m = ease(lin(t, at2, at2 + 0.5));
  const cx = rook ? 600 : 480;
  const side = rook ? "R" : "L";
  return (
    <AbsoluteFill>
      <Bg tone={rook ? "wood" : "parch"} />
      {/* family-tree frames: today (bottom) and long ago (top) */}
      <div style={{ position: "absolute", left: cx - 250, top: 330, width: 500, height: 420, borderRadius: 40, border: `6px dashed ${rook ? GOLD : "#8A4A10"}`, background: "rgba(255,240,200,0.14)", zIndex: 1, opacity: lin(t, at2 - 0.3, at2) }} />
      <div style={{ position: "absolute", left: cx - 220, top: 860, width: 440, height: 440, borderRadius: 40, border: `6px solid ${rook ? GOLD : "#8A4A10"}`, background: "rgba(255,240,200,0.22)", zIndex: 1, transform: `scale(${popIn(t, at - 0.2, 0.4)})` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 2 }}>
        <path d={`M${cx},850 V760`} stroke={rook ? GOLD : "#8A4A10"} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - lin(t, at2 - 0.3, at2)} />
        <path d={`M${cx - 26},790 L${cx},756 L${cx + 26},790`} fill="none" stroke={rook ? GOLD : "#8A4A10"} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={lin(t, at2 - 0.1, at2)} />
      </svg>
      <Piece kind={rook ? "rook" : "bishop"} x={cx} y={1240} h={340 * popIn(t, at, 0.4)} look={-0.2} z={3} glow={m > 0.5 ? "rgba(255,200,110,0.8)" : undefined} />
      <Tag text={rook ? "Rook" : "Bishop"} sub="TODAY" latin x={cx} y={1340} s={popIn(t, at + 0.2, 0.35)} size={56} />
      <Unit kind={rook ? "chariot" : "elephant"} x={cx} y={700} w={360} s={popIn(t, at2, 0.45)} rot={(1 - Math.min(1, m * 2)) * -8} walk={t * 0.3} />
      <Tag text={rook ? "രഥം" : "ആന"} sub={rook ? "CHARIOT · LONG AGO" : "ELEPHANT · LONG AGO"} x={cx} y={286} s={popIn(t, at2 + 0.25, 0.35)} size={64} bg="#FFE9B8" />
      {/* sparkles running down the link when the ancestor appears */}
      {m > 0 && m < 1 && [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: cx - 8 + Math.sin(i * 2.1 + t * 9) * 60, top: 720 + m * 300 + i * 20, width: 16, height: 16, borderRadius: 8, background: "#FFE2A0", boxShadow: "0 0 20px #FFE2A0", zIndex: 4, opacity: 1 - m }} />)}
      <Flash at={at2} color="#FFE2A0" k={0.3} />
      <Sfx at={at} src={S("clack")} vol={0.5} />
      <Sfx at={at2 - 0.3} src={S("rise")} vol={0.35} />
      <Sfx at={at2} src={S(rook ? "impact" : "conch")} vol={0.4} />
      <Sfx at={at2 + 0.25} src={S("chime")} vol={0.35} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "pointing" }]} h={440} side={side === "L" ? "R" : "L"} x={rook ? 170 : 890} />
    </AbsoluteFill>
  );
};

// ─── 21: the names got used differently from place to place ──────────────
const ChShuffle: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.8);
  const P3: { kind: PieceKind; x: number }[] = [{ kind: "rook", x: 220 }, { kind: "bishop", x: 520 }, { kind: "queen", x: 800 }];
  const NAMES3 = ["തേര്", "ആന", "മന്ത്രി"];
  const PERMS = [[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 1, 0], [0, 2, 1], [1, 0, 2]];
  const step = Math.max(0.5, (dur - at - 0.6) / (PERMS.length - 1));
  const k = Math.min(PERMS.length - 2, Math.max(0, Math.floor((t - at) / step)));
  const p = t < at ? 0 : ease(lin(t, at + k * step, at + k * step + step * 0.6));
  const LANGS = ["മലയാളം", "தமிழ்"];
  return (
    <AbsoluteFill>
      <Bg tone="wood" />
      <Cap ml="പേരുകൾ മാറിമറിഞ്ഞു" en="Same pieces, shuffled names" y={236} at={0.15} size={78} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, height: 120, borderRadius: "50%", background: "rgba(0,0,0,0.35)", filter: "blur(18px)" }} />
      {P3.map((pc, i) => (
        <Piece key={i} kind={pc.kind} x={pc.x} y={1250} h={340 * popIn(t, 0.1 + i * 0.08, 0.4)} look={Math.sin(t * 5 + i * 2)} />
      ))}
      {NAMES3.map((n, i) => {
        const fromI = PERMS[k].indexOf(i), toI = PERMS[k + 1].indexOf(i);
        const pos = hop(p, P3[fromI].x, 760, P3[toI].x, 760, fromI === toI ? 0 : (i % 2 ? 150 : -90));
        return <Tag key={i} text={n} x={pos.x} y={pos.y} s={popIn(t, 0.3 + i * 0.1, 0.35)} size={56} rot={Math.sin(p * Math.PI) * (toI > fromI ? 10 : -10)} z={6 + i} />;
      })}
      <div style={{ position: "absolute", left: 140, width: 760, top: 1310, textAlign: "center", zIndex: 6, fontFamily: "'Anek Malayalam', 'Noto Sans Tamil', sans-serif", fontWeight: 800, fontSize: 46, color: GOLD, textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}>{k < 2 ? LANGS[k] : "പ്രാദേശിക പാരമ്പര്യങ്ങൾ"}</div>
      {PERMS.slice(1).map((_, i) => (
        <React.Fragment key={i}>
          <Sfx at={at + i * step} src={S("whoosh")} vol={0.3} />
          <Sfx at={at + i * step + step * 0.6} src={S("clack")} vol={0.4} />
        </React.Fragment>
      ))}
      {dur < 0 && <Host props={props} d={[]} />}
    </AbsoluteFill>
  );
};

// ─── 22: so you can't just call that Jailer scene a mistake ──────────────
const ChVerdict: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.4); // "mistake"
  const at2 = num(props.at2, dur * 0.7); // "can't say so quickly"
  const cr = lin(t, at2, at2 + 0.9);
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <FilmTag y={270} at={0.05} />
      <AbsoluteFill style={{ transform: `translateX(${shake(t, at, 12) + shake(t, at2, 16)}px)` }}>
        <Still x={540} y={730} w={940} h={700} at={0} rot={2} />
        <Stamp text="MISTAKE" x={540} y={760} at={at} size={150} crack={cr} />
      </AbsoluteFill>
      <Cap ml="അത്ര പെട്ടെന്ന് പറയാൻ പറ്റില്ല!" en="Not so fast" y={1150} at={at2 + 0.15} size={74} x={540} w={760} />
      <Flash at={at2} k={0.4} />
      <Sfx at={at} src={S("stamp")} vol={0.6} />
      <Sfx at={at2} src={S("impact")} vol={0.55} />
      <Sfx at={at2 + 0.2} src={S("chime")} vol={0.4} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "confident" }]} h={500} x={200} />
    </AbsoluteFill>
  );
};

// ─── 23: maybe they use names different from the ones we know ────────────
const ChTwoTags: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, dur * 0.3); // names we know
  const at2 = num(props.at2, dur * 0.62); // different names there
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <Still x={540} y={700} w={620} h={620} at={0} zoom={0.55} round />
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3 }}>
        <path d="M420,930 Q330,1010 300,1090" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - lin(t, at - 0.2, at + 0.1)} />
        <path d="M660,930 Q730,1010 740,1090" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - lin(t, at2 - 0.2, at2 + 0.1)} />
      </svg>
      <Tag text="നമുക്ക്: ആന" sub="THE NAME WE KNOW" x={300} y={1160} s={popIn(t, at, 0.35)} size={54} />
      <Tag text="അവിടെ: വേറെ പേര്" sub="A DIFFERENT NAME THERE" x={690} y={1300} s={popIn(t, at2, 0.35)} size={50} bg="#FFE9B8" rot={-2} />
      <Cap ml="പേര് വേറെയാകാം" en="The name may simply differ" y={236} at={0.2} size={80} />
      <Sfx at={at} src={S("pop")} vol={0.4} />
      <Sfx at={at2} src={S("pop")} vol={0.45} />
      <Sfx at={at2 + 0.1} src={S("chime")} vol={0.3} />
      <Host props={props} d={[{ at: 0, pose: "explaining" }, { at: at2, pose: "helping" }]} h={420} x={880} side="R" />
    </AbsoluteFill>
  );
};

// ─── 24: now tell me — is that what you call the pieces? ─────────────────
const ChComment: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const at = num(props.at, 0.4); // now tell me
  const at2 = num(props.at2, dur * 0.35); // when you play chess…
  const BUB = [
    { txt: "ആന 🐘", x: 270, y: 560, c: "#FFE9B8" },
    { txt: "തേര് അല്ലേ?", x: 690, y: 640, c: "#D9F2E4" },
    { txt: "ഞങ്ങൾ മന്ത്രി എന്നാ പറയാ", x: 420, y: 800, c: "#FFDCD6" },
    { txt: "Bishop 😅", x: 740, y: 930, c: "#DCE8FF" },
    { txt: "കുതിര ♞", x: 250, y: 990, c: "#F3E0FF" },
  ];
  return (
    <AbsoluteFill>
      <Bg tone="night" />
      <Cap ml="നിങ്ങൾ എന്താ വിളിക്കുന്നത്?" en="What do you call the pieces?" y={236} at={at} size={76} />
      {BUB.map((b, i) => {
        const a = at2 + i * 0.35;
        const s = popIn(t, a, 0.35);
        if (s <= 0) return null;
        const left = i % 2 === 0;
        return (
          <div key={i} style={{ position: "absolute", left: b.x, top: b.y + Math.sin(t * 1.8 + i) * 7, transform: `translate(-50%,-50%) scale(${s}) rotate(${(i % 2 ? 1 : -1) * 2}deg)`, zIndex: 4, display: "flex", alignItems: "center", gap: 14, padding: "14px 28px", borderRadius: 40, borderBottomLeftRadius: left ? 6 : 40, borderBottomRightRadius: left ? 40 : 6, background: b.c, boxShadow: "0 14px 28px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: ["#E8912D", "#3FBF6B", "#E8463C", "#4A7BE8", "#9A5BD8"][i], flexShrink: 0 }} />
            <div style={{ fontFamily: fonts.ml, fontWeight: 800, fontSize: 46, color: "#1A1420", lineHeight: 1.3 }}>{b.txt}</div>
          </div>
        );
      })}
      {(() => {
        const a = at2 + BUB.length * 0.35 + 0.1;
        const s = popIn(t, a, 0.4);
        if (s <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 540, top: 1250, transform: `translate(-50%,-50%) scale(${s * (1 + 0.05 * Math.sin(t * 7))})`, zIndex: 5, padding: "16px 44px", borderRadius: 50, background: GOLD, border: `5px solid ${CREAM}`, boxShadow: `0 0 50px ${GOLD}aa`, fontFamily: fonts.ml, fontWeight: 800, fontSize: 60, color: "#1A1208", whiteSpace: "nowrap", lineHeight: 1.3 }}>
            💬 കമന്റ് ചെയ്യൂ 👇
          </div>
        );
      })()}
      {BUB.map((_, i) => (
        <Sfx key={i} at={at2 + i * 0.35} src={S("pop")} vol={0.4} />
      ))}
      <Sfx at={at2 + BUB.length * 0.35 + 0.1} src={S("chime")} vol={0.4} />
      <Piece kind="bishop" x={850} y={1890} h={300} look={-1} z={3} rot={Math.sin(t * 2) * 4} />
      <Host props={props} d={[{ at: 0, pose: "curious" }, { at: at2 + 1.2, pose: "pointing" }]} h={620} x={250} />
    </AbsoluteFill>
  );
};

export const CHESS_SCENES = {
  chClipHook: ChClipHook,
  chClaim: ChClaim,
  chLookClose: ChLookClose,
  chConfused: ChConfused,
  chMistakeOrStory: ChMistakeOrStory,
  chBoardIntro: ChBoardIntro,
  chNames: ChNames,
  chTamil: ChTamil,
  chTagSwap: ChTagSwap,
  chManyNames: ChManyNames,
  chRewind: ChRewind,
  chChaturanga: ChChaturanga,
  chWordSplit: ChWordSplit,
  chArmy: ChArmy,
  chArmyToPieces: ChArmyToPieces,
  chSpread: ChSpread,
  chChanges: ChChanges,
  chAncestor: ChAncestor,
  chShuffle: ChShuffle,
  chVerdict: ChVerdict,
  chTwoTags: ChTwoTags,
  chComment: ChComment,
};
