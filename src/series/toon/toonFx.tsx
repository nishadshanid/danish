import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { INK } from "./ToonPuppet";

/* Camera + screen-space effects for the toon scenes. */

export type CamS = { fx: number; fy: number; z: number };
/** the world point (fx, fy) sits at this screen point */
export const SC = { x: 540, y: 980 };
/** CSS transform for a layer; p = parallax factor (1 = the actors' plane, 0 = infinitely far) */
export const camT = (c: CamS, p = 1) => {
  const z = 1 + (c.z - 1) * p;
  const fx = SC.x + (c.fx - SC.x) * p, fy = SC.y + (c.fy - SC.y) * p;
  return `translate(${SC.x - fx * z}px, ${SC.y - fy * z}px) scale(${z})`;
};
export const toScreen = (c: CamS, x: number, y: number): [number, number] => [(x - c.fx) * c.z + SC.x, (y - c.fy) * c.z + SC.y];
export const Layer: React.FC<{ cam: CamS; p?: number; children: React.ReactNode }> = ({ cam, p = 1, children }) => (
  <AbsoluteFill style={{ transform: camT(cam, p), transformOrigin: "0 0" }}>{children}</AbsoluteFill>
);

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const back = Easing.out(Easing.back(1.6));
const outC = Easing.out(Easing.cubic);

/** Speech bubble in screen space. (x, bottom) = bottom-centre of the box; (tx, ty) = the speaker's mouth.
    Malayalam words pop in over `say` seconds; the small English line fades in under them. */
export const SpeechBubble: React.FC<{ t: number; at: number; until: number; x: number; bottom: number; w?: number; ml: string; en: string; tx: number; ty: number; say?: number; size?: number }> = ({ t, at, until, x, bottom, w = 720, ml, en, tx, ty, say = 1.6, size = 50 }) => {
  if (t < at || t > until + 0.2) return null;
  const k = back(c01((t - at) / 0.3)) * (1 - outC(c01((t - until) / 0.18)));
  const bx = Math.max(x - w / 2 + 80, Math.min(x + w / 2 - 80, tx));
  const tipx = bx + (tx - bx) * 0.78, tipy = bottom + (ty - bottom) * 0.78;
  const words = ml.split(" ");
  return (
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: `${bx}px ${bottom}px`, zIndex: 60 }}>
      <div style={{ position: "absolute", left: x - w / 2, bottom: 1920 - bottom, width: w, boxSizing: "border-box", background: "#fff", border: `7px solid ${INK}`, borderRadius: 44, padding: "26px 34px 22px", boxShadow: `9px 10px 0 rgba(27,24,36,0.28)`, textAlign: "center" }}>
        <div style={{ fontFamily: "Anek Malayalam", fontWeight: 700, fontSize: size, lineHeight: 1.28, color: INK }}>
          {words.map((wd, i) => {
            const a = c01((t - at - 0.12 - (i * say) / words.length) / 0.14);
            return (
              <span key={i} style={{ display: "inline-block", opacity: a, transform: `translateY(${(1 - back(a)) * 14}px)`, marginRight: "0.26em" }}>{wd}</span>
            );
          })}
        </div>
        <div style={{ fontFamily: "Noto Sans", fontWeight: 400, fontSize: 28, lineHeight: 1.3, color: "#5E5A70", marginTop: 8, opacity: c01((t - at - 0.3) / 0.3) }}>{en}</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M${bx - 30},${bottom - 6} L${tipx},${tipy} L${bx + 30},${bottom - 6}`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M${bx - 25},${bottom - 6.5} L${bx + 25},${bottom - 6.5}`} stroke="#fff" strokeWidth={9} />
      </svg>
    </AbsoluteFill>
  );
};

/** "Eyelid" bars for the suspicious squint insert. k = 0 open … 1 squinting. */
export const SquintBars: React.FC<{ k: number; h?: number }> = ({ k, h = 520 }) =>
  k <= 0 ? null : (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 55 }}>
      <path d={`M-10,-10 L1090,-10 L1090,${h * k} Q540,${h * k + 110} -10,${h * k} Z`} fill="#0D0B14" />
      <path d={`M-10,1930 L1090,1930 L1090,${1920 - h * k} Q540,${1920 - h * k - 110} -10,${1920 - h * k} Z`} fill="#0D0B14" />
    </svg>
  );

/** Mass-entry name card that slams in. */
export const NameCard: React.FC<{ t: number; at: number; until: number; y: number; name: string; sub: string }> = ({ t, at, until, y, name, sub }) => {
  if (t < at || t > until + 0.25) return null;
  const k = c01((t - at) / 0.22);
  const sc = 2.4 - 1.4 * outC(k) + Math.sin(c01((t - at - 0.22) / 0.25) * Math.PI) * 0.06;
  const out = outC(c01((t - until) / 0.22));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) translateX(${-out * 1100}px) rotate(-5deg) scale(${sc})`, opacity: k, zIndex: 58, textAlign: "center" }}>
      <div style={{ background: "#7E1F2A", border: `8px solid ${INK}`, borderRadius: 18, padding: "4px 54px 0", boxShadow: `12px 12px 0 ${INK}` }}>
        <div style={{ fontFamily: "Bebas Neue", fontSize: 170, lineHeight: 1, letterSpacing: 10, color: "#F2C84B", textShadow: `6px 6px 0 ${INK}` }}>{name}</div>
      </div>
      <div style={{ display: "inline-block", marginTop: -12, background: "#F2C84B", border: `6px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 44, letterSpacing: 4, color: INK }}>{sub}</div>
    </div>
  );
};

/** Iris-out to black on (x, y). k = 0 open … 1 closed. */
export const Iris: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => {
  if (k <= 0) return null;
  const r = (1 - k) * 2300;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, zIndex: 80 }}>
      <path fillRule="evenodd" d={`M-10,-10 H1090 V1930 H-10 Z M${x + r},${y} A${r},${r} 0 1,0 ${x - r},${y} A${r},${r} 0 1,0 ${x + r},${y} Z`} fill="#0D0B14" />
      {r > 4 && <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={10} />}
    </svg>
  );
};
