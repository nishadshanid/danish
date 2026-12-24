import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { G } from "./ToonPuppet";
import { ToonD, type DEyes, type DBrow, type DMouth } from "./ToonDetail";
import { DOOM_D } from "./castDoom";

/* Doom look check: full body, a second pose and six expressions. */
const INK = "#1B1824";
const FACES: [string, DEyes, DBrow, DMouth, number, number][] = [
  ["MENACING", "normal", "flat", "flat", 0, 0],
  ["FURIOUS", "angry", "down", "roar", 0, 0],
  ["SUS SIDE-EYE", "squint", "flat", "flat", 1, 0],
  ["SHOCKED", "wide", "up", "o", 0, 0],
  ["SMUG", "happy", "flat", "smile", 0, 0],
  ["WHO, ME?", "normal", "skeptic", "o", -1, 0],
];
const label: React.CSSProperties = { position: "absolute", textAlign: "center", fontFamily: "Bebas Neue", letterSpacing: 2, color: INK };

export const ToonDoomSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.5;
  const k = DOOM_D.scale ?? 1;
  const R = 125, bk = 1.2;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      <div style={{ ...label, left: 0, top: 36, width: 1080, fontSize: 64, letterSpacing: 5 }}>DOCTOR DOOM · CHARACTER SHEET</div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={350} cy={1196} rx={200} ry={22} fill={INK} opacity={0.2} />
        <g transform={`translate(350 1190) scale(${1.5 * k})`}>
          <ToonD look={DOOM_D} uid="main" t={t} pose={{ la: 14, le: 6, ra: 55, re: 105, ll: 9, rl: 9 }} handL="fist" handR="open" />
        </g>
        <ellipse cx={850} cy={1124} rx={125} ry={14} fill={INK} opacity={0.2} />
        <g transform={`translate(850 1120) scale(${0.95 * k})`}>
          <ToonD look={DOOM_D} uid="p2" t={t + 1} pose={{ la: 40, le: -125, ra: 40, re: -125, ll: 8, rl: 8, ht: 4 }} eyes="squint" mouth="smile" lookX={-1} />
        </g>
        {FACES.map(([, eyes, brow, mouth, lookX, specs], i) => {
          const cx = 200 + (i % 3) * 340, cy = 1385 + Math.floor(i / 3) * 310;
          return (
            <g key={i}>
              <clipPath id={`dbust${i}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
              <circle cx={cx} cy={cy} r={R} fill="#F7EFE0" />
              <g clipPath={`url(#dbust${i})`}>
                <g transform={`translate(${cx} ${cy + 6 - G.HY * bk * k}) scale(${bk * k})`}>
                  <ToonD look={DOOM_D} uid={`df${i}`} t={0.5} eyes={eyes} brow={brow} mouth={mouth} lookX={lookX} flags={{ specs }} />
                </g>
              </g>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...label, left: 700, top: 1150, width: 300, fontSize: 30 }}>SCHEMING</div>
      {FACES.map(([name], i) => (
        <div key={i} style={{ ...label, left: 200 + (i % 3) * 340 - 150, top: 1385 + Math.floor(i / 3) * 310 + 130, width: 300, fontSize: 34 }}>{name}</div>
      ))}
    </AbsoluteFill>
  );
};
