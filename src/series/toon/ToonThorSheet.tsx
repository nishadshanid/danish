import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { G } from "./ToonPuppet";
import { ToonD, type DEyes, type DBrow, type DMouth } from "./ToonDetail";
import { THOR_D, hammerHeld } from "./castThor";

/* Thor look check: full body, a second pose and six expressions. */
const INK = "#1B1824";
const FACES: [string, DEyes, DBrow, DMouth, number][] = [
  ["NEUTRAL", "normal", "flat", "flat", 0],
  ["CONFIDENT", "normal", "skeptic", "grin", 0],
  ["ROAR", "angry", "down", "roar", 0],
  ["SUSPICIOUS", "squint", "skeptic", "frown", -1],
  ["SHOCKED", "wide", "up", "o", 0],
  ["LAUGHING", "happy", "up", "laugh", 0],
];
const label: React.CSSProperties = { position: "absolute", textAlign: "center", fontFamily: "Bebas Neue", letterSpacing: 2, color: INK };

export const ToonThorSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.5;
  const k = THOR_D.scale ?? 1;
  const R = 125, bk = 1.42;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      <div style={{ ...label, left: 0, top: 36, width: 1080, fontSize: 64, letterSpacing: 5 }}>THOR · CHARACTER SHEET</div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={350} cy={1196} rx={210} ry={22} fill={INK} opacity={0.2} />
        <g transform={`translate(350 1190) scale(${1.62 * k})`}>
          <ToonD look={THOR_D} uid="main" t={t} pose={{ la: 44, le: -108, ra: 17, re: 5, ll: 9, rl: 9 }} eyes="normal" brow="skeptic" mouth="smirk" hold={{ r: hammerHeld }} handL="fist" />
        </g>
        <ellipse cx={830} cy={1124} rx={125} ry={14} fill={INK} opacity={0.2} />
        <g transform={`translate(830 1120) scale(${0.98 * k})`}>
          <ToonD look={THOR_D} uid="p2" t={t + 1} pose={{ la: 60, le: -96, ra: 152, re: 16, ll: 14, rl: 12, lean: -2 }} eyes="angry" mouth="roar" hold={{ r: hammerHeld }} handL="fist" />
        </g>
        {FACES.map(([, eyes, brow, mouth, lookX], i) => {
          const cx = 200 + (i % 3) * 340, cy = 1385 + Math.floor(i / 3) * 310;
          return (
            <g key={i}>
              <clipPath id={`bust${i}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
              <circle cx={cx} cy={cy} r={R} fill="#F7EFE0" />
              <g clipPath={`url(#bust${i})`}>
                <g transform={`translate(${cx} ${cy - 8 - G.HY * bk * k}) scale(${bk * k})`}>
                  <ToonD look={THOR_D} uid={`f${i}`} t={0.5} eyes={eyes} brow={brow} mouth={mouth} lookX={lookX} />
                </g>
              </g>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...label, left: 680, top: 1150, width: 300, fontSize: 30 }}>HAMMER UP</div>
      {FACES.map(([name], i) => (
        <div key={i} style={{ ...label, left: 200 + (i % 3) * 340 - 150, top: 1385 + Math.floor(i / 3) * 310 + 130, width: 300, fontSize: 34 }}>{name}</div>
      ))}
    </AbsoluteFill>
  );
};
