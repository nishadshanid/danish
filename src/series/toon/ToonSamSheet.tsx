import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { G } from "./ToonPuppet";
import { ToonD, type DEyes, type DBrow, type DMouth } from "./ToonDetail";
import { SAM_D, shieldHeldD } from "./castSam";

/* Sam look check: full body, a second pose and six expressions. */
const INK = "#1B1824";
const FACES: [string, DEyes, DBrow, DMouth, number, number][] = [
  ["DETERMINED", "normal", "down", "flat", 0, 0],
  ["SUSPICIOUS", "squint", "skeptic", "frown", 1, 0],
  ["NOT BUYING IT", "bored", "skeptic", "smirk", 0, 0],
  ["SHOCKED", "wide", "up", "o", 0, 0],
  ["SHOUTING", "angry", "down", "roar", 0, 0],
  ["LAUGHING", "happy", "up", "laugh", 0, 0],
];
const label: React.CSSProperties = { position: "absolute", textAlign: "center", fontFamily: "Bebas Neue", letterSpacing: 2, color: INK };

export const ToonSamSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.5;
  const k = SAM_D.scale ?? 1;
  const R = 125, bk = 1.5;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      <div style={{ ...label, left: 0, top: 36, width: 1080, fontSize: 64, letterSpacing: 5 }}>SAM WILSON · CHARACTER SHEET</div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={340} cy={1196} rx={200} ry={22} fill={INK} opacity={0.2} />
        <g transform={`translate(340 1190) scale(${1.64 * k})`}>
          <ToonD look={SAM_D} uid="main" t={t} pose={{ la: 26, le: -34, ra: 44, re: -108, ll: 9, rl: 9 }} eyes="squint" brow="skeptic" mouth="flat" lookX={1} handL="none" handR="fist" hold={{ l: shieldHeldD }} />
        </g>
        <ellipse cx={770} cy={1124} rx={125} ry={14} fill={INK} opacity={0.2} />
        <g transform={`translate(770 1120) scale(${0.8 * k})`}>
          <ToonD look={SAM_D} uid="p2" t={t + 1} pose={{ la: 30, le: -40, ra: 100, re: -6, ll: 12, rl: 10, lean: 2 }} eyes="angry" mouth="open" lookX={1} handL="none" handR="point" hold={{ l: shieldHeldD }} flags={{ wings: 1 }} />
        </g>
        {FACES.map(([, eyes, brow, mouth, lookX], i) => {
          const cx = 200 + (i % 3) * 340, cy = 1385 + Math.floor(i / 3) * 310;
          return (
            <g key={i}>
              <clipPath id={`mbust${i}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
              <circle cx={cx} cy={cy} r={R} fill="#F7EFE0" />
              <g clipPath={`url(#mbust${i})`}>
                <g transform={`translate(${cx} ${cy - 2 - G.HY * bk * k}) scale(${bk * k})`}>
                  <ToonD look={SAM_D} uid={`mf${i}`} t={1.3} eyes={eyes} brow={brow} mouth={mouth} lookX={lookX} />
                </g>
              </g>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...label, left: 620, top: 1150, width: 300, fontSize: 30 }}>WINGS OUT</div>
      {FACES.map(([name], i) => (
        <div key={i} style={{ ...label, left: 200 + (i % 3) * 340 - 150, top: 1385 + Math.floor(i / 3) * 310 + 130, width: 300, fontSize: 34 }}>{name}</div>
      ))}
    </AbsoluteFill>
  );
};
