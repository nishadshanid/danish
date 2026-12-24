import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./ToonPuppet";
import { Layer, type CamS } from "./toonFx";
import { Portal } from "../chibi/props";

/* New York plaza at dusk for the "Doom looks sus" scene: sky, two skylines, the landed ship, the plaza floor. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const PLAZA_Y = 1205;
const W = { position: "absolute" as const, inset: 0, overflow: "visible" as const };

const Skyline: React.FC<{ seed: number; base: number; c: string; win: string; hMin: number; hMax: number; lit: number }> = ({ seed, base, c, win, hMin, hMax, lit }) => {
  const out: React.ReactNode[] = [];
  let x = -700, i = 0;
  while (x < 1800) {
    const w = 70 + rnd(i, seed) * 90, h = hMin + rnd(i, seed + 1) * (hMax - hMin);
    out.push(<rect key={`b${i}`} x={x} y={base - h} width={w + 2} height={h + 40} fill={c} />);
    if (rnd(i, seed + 5) > 0.6) out.push(<rect key={`a${i}`} x={x + w / 2 - 3} y={base - h - 40} width={6} height={40} fill={c} />);
    for (let r = 0; r < Math.floor(h / 34) - 1; r++)
      for (let q = 0; q < Math.floor(w / 24) - 1; q++)
        if (rnd(i * 31 + r * 7 + q, seed + 2) < lit) out.push(<rect key={`w${i}-${r}-${q}`} x={x + 14 + q * 24} y={base - h + 18 + r * 34} width={10} height={16} fill={win} opacity={0.5 + rnd(r + q, i) * 0.5} />);
    x += w;
    i++;
  }
  return <>{out}</>;
};

const Ship: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-1, 1].map((s) => <path key={s} d={`M${s * 50},-70 L${s * 150},0 L${s * 118},0 L${s * 40},-40 Z`} fill="#8FA3B8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    <path d="M-76,-60 Q-90,-330 0,-470 Q90,-330 76,-60 Z" fill="#E9EEF3" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M30,-80 Q52,-300 14,-440 Q80,-330 70,-66 Z" fill="#C3CCD6" />
    <path d="M-58,-330 Q0,-352 58,-330 L64,-296 Q0,-318 -64,-296 Z" fill="#3E86C6" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-230} r={34} fill="#F6D98A" stroke={INK} strokeWidth={6} opacity={0.9 + 0.1 * Math.sin(t * 3)} />
    <circle cx={0} cy={-230} r={34} fill="none" stroke="#3E86C6" strokeWidth={10} />
    <circle cx={0} cy={-230} r={40} fill="none" stroke={INK} strokeWidth={5} />
    <rect x={-30} y={-150} width={60} height={92} rx={8} fill="#24558C" stroke={INK} strokeWidth={5} />
    <path d="M-76,-60 L76,-60 L62,-30 L-62,-30 Z" fill="#5E6E80" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

export const SusSet: React.FC<{ cam: CamS; t: number; portal: number }> = ({ cam, t, portal }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(#27265E 0%, #4A3484 22%, #A24C86 38%, #E8776E 50%, #F8B978 60%)" }} />
    <Layer cam={cam} p={0.12}>
      <svg width={1080} height={1920} style={W}>
        {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 1300 - 110} cy={rnd(i, 2) * 620 + 40} r={1.6 + rnd(i, 3) * 2.2} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 1.4 + i))} />)}
        <circle cx={760} cy={1090} r={210} fill="#FBE3A6" opacity={0.55} />
        <circle cx={760} cy={1090} r={130} fill="#FFF3CF" />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={((220 + i * 430 + t * (5 + i * 2)) % 1500) - 200} cy={640 + i * 130} rx={170 - i * 20} ry={26} fill="#E88AA0" opacity={0.4} />)}
      </svg>
    </Layer>
    <Layer cam={cam} p={0.3}>
      <svg width={1080} height={1920} style={W}>
        <Skyline seed={3} base={PLAZA_Y} c="#6A4A8C" win="#FAD78C" hMin={170} hMax={520} lit={0.16} />
      </svg>
    </Layer>
    <Layer cam={cam} p={0.5}>
      <svg width={1080} height={1920} style={W}>
        <Portal x={790} y={560} r={portal} t={t} rgb="110,200,255" />
      </svg>
    </Layer>
    <Layer cam={cam} p={0.55}>
      <svg width={1080} height={1920} style={W}>
        <Skyline seed={11} base={PLAZA_Y} c="#3A2A5E" win="#FFD98A" hMin={90} hMax={330} lit={0.24} />
      </svg>
    </Layer>
    <Layer cam={cam} p={1}>
      <svg width={1080} height={1920} style={W}>
        <rect x={-900} y={PLAZA_Y} width={2900} height={1200} fill="#7A5E86" />
        <rect x={-900} y={PLAZA_Y} width={2900} height={46} fill="#9A7A9E" />
        {Array.from({ length: 30 }, (_, i) => {
          const x0 = -1400 + i * 130;
          return <line key={i} x1={540 + (x0 - 540) * 0.55} y1={PLAZA_Y + 46} x2={540 + (x0 - 540) * 2.4} y2={2400} stroke="#644A72" strokeWidth={4} />;
        })}
        {[1290, 1420, 1640, 2000].map((y) => <line key={y} x1={-900} y1={y} x2={2000} y2={y} stroke="#644A72" strokeWidth={4} />)}
        <line x1={-900} y1={PLAZA_Y} x2={2000} y2={PLAZA_Y} stroke={INK} strokeWidth={6} />
        <ellipse cx={-10} cy={PLAZA_Y + 22} rx={190} ry={22} fill="#1B1824" opacity={0.25} />
        <g transform="scale(0.86)" style={{ transformOrigin: `-10px ${PLAZA_Y + 20}px` }}>
          <Ship x={-10} y={PLAZA_Y + 20} t={t} />
        </g>
        {[620, 1010].map((x) => (
          <g key={x}>
            <rect x={x - 5} y={PLAZA_Y - 250} width={10} height={262} fill="#2A2038" stroke={INK} strokeWidth={3} />
            <circle cx={x} cy={PLAZA_Y - 262} r={20} fill="#FFE9A8" stroke={INK} strokeWidth={4} />
            <circle cx={x} cy={PLAZA_Y - 262} r={52} fill="#FFE9A8" opacity={0.22} />
          </g>
        ))}
      </svg>
    </Layer>
  </>
);
