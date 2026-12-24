import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { G } from "./ToonPuppet";
import { ToonD, type DEyes, type DBrow, type DMouth } from "./ToonDetail";
import { REED_D } from "./castReed";

/* Reed look check: full body, a second pose and six expressions. */
const INK = "#1B1824";
const FACES: [string, DEyes, DBrow, DMouth, number, number][] = [
  ["FRIENDLY", "normal", "flat", "smile", 0, 0],
  ["EXPLAINING", "normal", "up", "open", 0, 0],
  ["EARNEST", "sad", "sad", "flat", 0, 0],
  ["AWKWARD", "wide", "sad", "teeth", 1, 0],
  ["SHOCKED", "wide", "up", "o", 0, 0],
  ["ANNOYED", "bored", "down", "frown", -1, 0],
];
const label: React.CSSProperties = { position: "absolute", textAlign: "center", fontFamily: "Bebas Neue", letterSpacing: 2, color: INK };

export const ToonReedSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.5;
  const k = REED_D.scale ?? 1;
  const R = 125, bk = 1.5;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      <div style={{ ...label, left: 0, top: 36, width: 1080, fontSize: 64, letterSpacing: 5 }}>REED RICHARDS · CHARACTER SHEET</div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={300} cy={1196} rx={200} ry={22} fill={INK} opacity={0.2} />
        <g transform={`translate(300 1190) scale(${1.66 * k})`}>
          <ToonD look={REED_D} uid="main" t={t} pose={{ la: 12, le: 6, ra: 30, re: -120, ll: 7, rl: 7 }} brow="up" mouth="smile" handR="open" />
        </g>
        <ellipse cx={580} cy={1124} rx={125} ry={14} fill={INK} opacity={0.2} />
        <g transform={`translate(580 1120) scale(${0.98 * k})`}>
          <ToonD look={REED_D} uid="p2" t={t + 1} pose={{ la: 40, le: -105, ra: 100, re: -4, ll: 8, rl: 8, ht: 3 }} brow="down" mouth="open" lookX={1} handL="fist" handR="point" armLen={{ r: 1.6 }} />
        </g>
        {FACES.map(([, eyes, brow, mouth, lookX, specs], i) => {
          const cx = 200 + (i % 3) * 340, cy = 1385 + Math.floor(i / 3) * 310;
          return (
            <g key={i}>
              <clipPath id={`rbust${i}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
              <circle cx={cx} cy={cy} r={R} fill="#F7EFE0" />
              <g clipPath={`url(#rbust${i})`}>
                <g transform={`translate(${cx} ${cy - 2 - G.HY * bk * k}) scale(${bk * k})`}>
                  <ToonD look={REED_D} uid={`rf${i}`} t={1.3} eyes={eyes} brow={brow} mouth={mouth} lookX={lookX} flags={{ specs }} />
                </g>
              </g>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...label, left: 430, top: 1150, width: 300, fontSize: 30 }}>STRETCH</div>
      {FACES.map(([name], i) => (
        <div key={i} style={{ ...label, left: 200 + (i % 3) * 340 - 150, top: 1385 + Math.floor(i / 3) * 310 + 130, width: 300, fontSize: 34 }}>{name}</div>
      ))}
    </AbsoluteFill>
  );
};
