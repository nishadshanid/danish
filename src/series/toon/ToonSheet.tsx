import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../../fonts";
import { G } from "./ToonPuppet";
import { ToonD, type DEyes, type DBrow, type DMouth, type DLook, type ToonDProps } from "./ToonDetail";

/* Shared character sheet: full body, a second pose and six expressions. */
const INK = "#1B1824";
export type SheetFace = [string, DEyes, DBrow, DMouth, number];
export type SheetCfg = {
  title: string; look: DLook;
  main: Partial<ToonDProps>; second: Partial<ToonDProps>; secondLabel: string;
  faces: SheetFace[]; mainS?: number; secondS?: number; mainX?: number; secondX?: number; bustK?: number; bustDy?: number;
};
const label: React.CSSProperties = { position: "absolute", textAlign: "center", fontFamily: "Bebas Neue", letterSpacing: 2, color: INK };
export const STD_FACES: SheetFace[] = [
  ["NEUTRAL", "normal", "flat", "flat", 0],
  ["HAPPY", "normal", "up", "smile", 0],
  ["SUSPICIOUS", "squint", "skeptic", "frown", 1],
  ["SHOCKED", "wide", "up", "o", 0],
  ["ANGRY", "angry", "down", "teeth", 0],
  ["LAUGHING", "happy", "up", "laugh", 0],
];

export const ToonSheet: React.FC<{ cfg: SheetCfg }> = ({ cfg }) => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.5;
  const { look } = cfg;
  const k = look.scale ?? 1, R = 125, bk = cfg.bustK ?? 1.45;
  const mx = cfg.mainX ?? 330, sx = cfg.secondX ?? 810;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F3E7D3,#E4CFB0)" }}>
      <div style={{ ...label, left: 0, top: 36, width: 1080, fontSize: 64, letterSpacing: 5 }}>{cfg.title} · CHARACTER SHEET</div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={mx} cy={1196} rx={200} ry={22} fill={INK} opacity={0.2} />
        <g transform={`translate(${mx} 1190) scale(${(cfg.mainS ?? 1.66) * k})`}>
          <ToonD look={look} uid="main" t={t} {...cfg.main} />
        </g>
        <ellipse cx={sx} cy={1124} rx={125} ry={14} fill={INK} opacity={0.2} />
        <g transform={`translate(${sx} 1120) scale(${(cfg.secondS ?? 1.0) * k})`}>
          <ToonD look={look} uid="p2" t={t + 1} {...cfg.second} />
        </g>
        {cfg.faces.map(([, eyes, brow, mouth, lookX], i) => {
          const cx = 200 + (i % 3) * 340, cy = 1385 + Math.floor(i / 3) * 310;
          return (
            <g key={i}>
              <clipPath id={`bust${i}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
              <circle cx={cx} cy={cy} r={R} fill="#F7EFE0" />
              <g clipPath={`url(#bust${i})`}>
                <g transform={`translate(${cx} ${cy + (cfg.bustDy ?? -2) - G.HY * bk * k}) scale(${bk * k})`}>
                  <ToonD look={look} uid={`f${i}`} t={1.3} eyes={eyes} brow={brow} mouth={mouth} lookX={lookX} />
                </g>
              </g>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...label, left: sx - 150, top: 1150, width: 300, fontSize: 30 }}>{cfg.secondLabel}</div>
      {cfg.faces.map(([name], i) => (
        <div key={i} style={{ ...label, left: 200 + (i % 3) * 340 - 150, top: 1385 + Math.floor(i / 3) * 310 + 130, width: 300, fontSize: 34 }}>{name}</div>
      ))}
    </AbsoluteFill>
  );
};
