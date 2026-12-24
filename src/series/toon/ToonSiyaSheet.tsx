import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { G } from "./ToonPuppet";
import { ToonD, type DEyes, type DBrow, type DMouth } from "./ToonDetail";
import { SIYA_D, pocketHeld } from "./castSiya";

/* Siya look check: full body, a second pose and six expressions. */
const INK = "#1B1824";
const FACES: [string, DEyes, DBrow, DMouth, number, number][] = [
  ["COOL", "normal", "flat", "flat", 0, 0],
  ["SMIRK", "normal", "skeptic", "smirk", 0, 0],
  ["LAUGHING", "happy", "up", "laugh", 0, 0],
  ["PEEK OVER", "squint", "skeptic", "flat", -1, 13],
  ["SHOCKED", "wide", "up", "o", 0, 13],
  ["ANGRY", "angry", "down", "teeth", 0, 0],
];
const label: React.CSSProperties = { position: "absolute", textAlign: "center", fontFamily: "Bebas Neue", letterSpacing: 2, color: INK };

export const ToonSiyaSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.5;
  const k = SIYA_D.scale ?? 1;
  const R = 125, bk = 1.5;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      <div style={{ ...label, left: 0, top: 36, width: 1080, fontSize: 64, letterSpacing: 5 }}>SIYA · CHARACTER SHEET</div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={330} cy={1196} rx={200} ry={22} fill={INK} opacity={0.2} />
        <g transform={`translate(330 1190) scale(${1.7 * k})`}>
          <ToonD look={SIYA_D} uid="main" t={t} pose={{ la: 32, le: -64, ra: 32, re: -64, ll: 8, rl: 8 }} brow="flat" mouth="smirk" handL="none" handR="none" hold={{ l: pocketHeld, r: pocketHeld }} />
        </g>
        <ellipse cx={810} cy={1124} rx={125} ry={14} fill={INK} opacity={0.2} />
        <g transform={`translate(810 1120) scale(${1.06 * k})`}>
          <ToonD look={SIYA_D} uid="p2" t={t + 1} pose={{ la: 32, le: -64, ra: 128, re: 124, ll: 8, rl: 8, ht: -3 }} eyes="squint" brow="skeptic" mouth="flat" lookX={-1} handL="none" hold={{ l: pocketHeld }} flags={{ specs: 13 }} />
        </g>
        {FACES.map(([, eyes, brow, mouth, lookX, specs], i) => {
          const cx = 200 + (i % 3) * 340, cy = 1385 + Math.floor(i / 3) * 310;
          return (
            <g key={i}>
              <clipPath id={`sbust${i}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
              <circle cx={cx} cy={cy} r={R} fill="#F7EFE0" />
              <g clipPath={`url(#sbust${i})`}>
                <g transform={`translate(${cx} ${cy - 2 - G.HY * bk * k}) scale(${bk * k})`}>
                  <ToonD look={SIYA_D} uid={`sf${i}`} t={0.5} eyes={eyes} brow={brow} mouth={mouth} lookX={lookX} flags={{ specs }} />
                </g>
              </g>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...label, left: 660, top: 1150, width: 300, fontSize: 30 }}>GLASSES DOWN</div>
      {FACES.map(([name], i) => (
        <div key={i} style={{ ...label, left: 200 + (i % 3) * 340 - 150, top: 1385 + Math.floor(i / 3) * 310 + 130, width: 300, fontSize: 34 }}>{name}</div>
      ))}
    </AbsoluteFill>
  );
};
