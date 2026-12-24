import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";
import { Floor, S } from "./setsMoM";

/* Black Panther: Wakanda Forever sets (flat 2D + light parallax). Ground line GY. */

const W = 1080;
const VIB = "#9A7AF2";

/** Wakanda: golden city with tall round-top towers, a mountain, trains */
export const WakandaCity: React.FC<{ t: number; cam?: number; dusk?: boolean; water?: number }> = ({ t, cam = 0, dusk, water = 0 }) => (
  <AbsoluteFill>
    <PaintSky top={dusk ? "#3A2A5A" : "#7AB8E8"} mid={dusk ? "#8A5A9A" : "#C8E0F2"} low={dusk ? "#E8A87A" : "#F2E8C8"} t={t} cam={cam} seed={41} n={4} />
    <S>
      <path d="M-100,1150 L260,640 L520,1150 Z" fill="#5A7A5A" stroke={INK} strokeWidth={5} />
      <path d="M380,1150 L760,560 L1180,1150 Z" fill="#4A6A4E" stroke={INK} strokeWidth={5} />
      {[[120, 420], [250, 560], [390, 480], [540, 660], [700, 520], [840, 600], [980, 440]].map(([x, h], i) => (
        <g key={i}>
          <rect x={x - 46} y={1300 - h} width={92} height={h} fill={i % 2 ? "#C89A5A" : "#B8865A"} stroke={INK} strokeWidth={4} />
          <ellipse cx={x} cy={1300 - h} rx={56} ry={26} fill={dusk ? "#6A4A8A" : "#3A8A6A"} stroke={INK} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 70) }, (_, r) => <rect key={r} x={x - 30} y={1330 - h + r * 70} width={60} height={14} fill="#FFE3A3" opacity={0.8} />)}
        </g>
      ))}
      <path d={`M-100,1180 L1180,1120`} stroke="#8A6A3A" strokeWidth={14} />
      <rect x={((t * 260) % 1500) - 300} y={1134} width={220} height={28} rx={12} fill={VIB} stroke={INK} strokeWidth={4} />
    </S>
    <Floor c="#C8A878" line="#D8B888" />
    {water > 0 && (
      <AbsoluteFill>
        <S>
          <path d={`M0,${1920 - 1100 * water} ${Array.from({ length: 12 }, (_, i) => `Q${i * 100 + 50},${1920 - 1100 * water + (i % 2 ? -30 : 30) + Math.sin(t * 3 + i) * 10} ${(i + 1) * 100},${1920 - 1100 * water}`).join(" ")} L${W},1920 L0,1920 Z`} fill="#2A7AA8" opacity={0.85} stroke={INK} strokeWidth={5} />
        </S>
      </AbsoluteFill>
    )}
  </AbsoluteFill>
);

/** throne room: purple-gold hall, a throne on steps */
export const Throne: React.FC<{ t: number; empty?: boolean }> = ({ t, empty }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#3A2A4A, #5A3A5A)" }}>
    <S>
      {[140, 940].map((x) => <rect key={x} x={x - 40} y={200} width={80} height={GY - 200} fill="#7A5A3A" stroke={INK} strokeWidth={5} />)}
      {[140, 940].map((x) => <path key={`p${x}`} d={`M${x - 40},${300} l80,0 M${x - 40},${600} l80,0 M${x - 40},${900} l80,0`} stroke="#C8A84A" strokeWidth={6} />)}
      <circle cx={540} cy={560} r={260} fill="#4A3A6A" opacity={0.6} />
      <rect x={340} y={1220} width={400} height={50} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
      <rect x={380} y={1180} width={320} height={44} fill="#9A7A4A" stroke={INK} strokeWidth={4} />
      <path d="M420,1180 L420,760 Q540,640 660,760 L660,1180 Z" fill="#2A2A34" stroke={INK} strokeWidth={6} />
      <path d="M440,1170 L440,780 Q540,680 640,780 L640,1170" fill="none" stroke="#C8A84A" strokeWidth={5} />
      {empty && <circle cx={540} cy={900} r={8 + 4 * Math.sin(t * 2)} fill={VIB} opacity={0.6} />}
    </S>
    <Floor c="#4A3A40" line="#5A4A50" />
  </AbsoluteFill>
);

/** Shuri's lab: dark with purple hologram panels */
export const Lab: React.FC<{ t: number; red?: number }> = ({ t, red = 0 }) => {
  const col = red > 0.5 ? "#E5333B" : VIB;
  return (
    <AbsoluteFill style={{ background: "#16141E" }}>
      <S>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${200 + i * 340} ${420 + (i % 2) * 80})`} opacity={0.75}>
            <rect x={-120} y={-90} width={240} height={180} rx={10} fill={col} opacity={0.18} stroke={col} strokeWidth={4} />
            {Array.from({ length: 5 }, (_, r) => <rect key={r} x={-100} y={-70 + r * 30} width={60 + ((r * 37 + Math.floor(t * 4)) % 140)} height={10} fill={col} opacity={0.7} />)}
          </g>
        ))}
        <rect x={180} y={1180} width={720} height={40} fill="#3A3A4A" stroke={INK} strokeWidth={5} />
        <rect x={220} y={1220} width={30} height={140} fill="#2A2A36" stroke={INK} strokeWidth={4} />
        <rect x={830} y={1220} width={30} height={140} fill="#2A2A36" stroke={INK} strokeWidth={4} />
      </S>
      <Floor c="#1E1C28" line="#2A2836" />
    </AbsoluteFill>
  );
};

/** open ocean: sky, waves (horizon at 1050) */
export const Ocean: React.FC<{ t: number; cam?: number; storm?: number }> = ({ t, cam = 0, storm = 0 }) => (
  <AbsoluteFill>
    <PaintSky top={storm ? "#4A5A6A" : "#6AB0E8"} mid={storm ? "#7A8A9A" : "#B8DCF2"} low={storm ? "#A8B0B8" : "#E8F2F8"} t={t} cam={cam} seed={43} n={5} />
    <S>
      <rect x={0} y={1050} width={W} height={870} fill="#2A7AA8" />
      {Array.from({ length: 7 }, (_, r) => (
        <path key={r} d={`M-60,${1080 + r * 120} ${Array.from({ length: 14 }, (_, i) => `q40,${(i % 2 ? 1 : -1) * (14 + storm * 20)} 90,0`).join(" ")}`} transform={`translate(${-((t * 40 * (r % 2 ? 1 : -1) + cam) % 180)} 0)`} stroke="#7AC8E8" strokeWidth={5} fill="none" opacity={0.7} />
      ))}
      <line x1={0} y1={1050} x2={W} y2={1050} stroke={INK} strokeWidth={4} />
    </S>
  </AbsoluteFill>
);

/** Talokan: deep blue water, glowing domes, light rays, bubbles */
export const Talokan: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#1A5A7A, #0A2A44)" }}>
    <S>
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${100 + i * 180},0 L${40 + i * 180 + Math.sin(t + i) * 30},1300 L${160 + i * 180},1300 Z`} fill="#7AD8F2" opacity={0.08} />)}
      {[[180, 260], [420, 380], [700, 300], [930, 220]].map(([x, r], i) => (
        <g key={i}>
          <path d={`M${x - r / 2},1300 Q${x - r / 2},${1300 - r * 1.1} ${x},${1300 - r * 1.2} Q${x + r / 2},${1300 - r * 1.1} ${x + r / 2},1300 Z`} fill="#2A8A7A" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((k) => <rect key={k} x={x - r / 4 + k * (r / 4) - 8} y={1300 - r * 0.6} width={16} height={26} rx={6} fill="#7AF2D8" opacity={0.6 + 0.4 * Math.sin(t * 2 + i + k)} />)}
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => <circle key={`b${i}`} cx={(i * 83) % W} cy={1300 - ((t * 120 + i * 140) % 1300)} r={6 + (i % 3) * 3} fill="none" stroke="#A8E8F8" strokeWidth={3} opacity={0.6} />)}
    </S>
    <Floor c="#2A4A4A" line="#3A5A5A" />
  </AbsoluteFill>
);

/** a student dorm room (MIT): window, posters, bed */
export const Dorm: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#E8D8C0" }}>
    <S>
      <rect x={600} y={300} width={360} height={360} fill="#8AC0E8" stroke={INK} strokeWidth={8} />
      <line x1={780} y1={300} x2={780} y2={660} stroke={INK} strokeWidth={6} />
      <rect x={120} y={340} width={200} height={260} fill="#C82A2E" stroke={INK} strokeWidth={5} transform="rotate(-4 220 470)" />
      <text x={220} y={490} fontFamily="Bebas Neue" fontSize={96} textAnchor="middle" fill="#fff" transform="rotate(-4 220 470)">MIT</text>
      <rect x={80} y={1180} width={420} height={60} fill="#3A5A8A" stroke={INK} strokeWidth={5} />
      <rect x={80} y={1240} width={20} height={120} fill="#5A3A2A" />
      <circle cx={900} cy={220} r={10 + Math.sin(t * 3) * 2} fill="#FFE3A3" />
    </S>
    <Floor c="#B8A088" line="#C8B098" />
  </AbsoluteFill>
);

/** the Ancestral Plane: purple aurora sky, sand, a tree */
export const Ancestral: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#2A1A4A 0%, #6A3A8A 45%, #E89A6A 75%)" }}>
    <S>
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M-100,${300 + i * 90} Q540,${200 + i * 90 + Math.sin(t + i) * 60} 1180,${320 + i * 90}`} stroke={i % 2 ? "#7AF2C8" : "#C8A8FF"} strokeWidth={30} fill="none" opacity={0.25} />)}
      {Array.from({ length: 30 }, (_, i) => <circle key={`s${i}`} cx={(i * 137) % W} cy={(i * 71) % 700} r={2 + (i % 3)} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
      <path d="M820,1300 L840,900 Q800,820 700,800 M840,900 Q900,800 1000,780 M840,960 Q760,940 720,900" stroke="#2A1A2A" strokeWidth={22} fill="none" strokeLinecap="round" />
      <ellipse cx={840} cy={780} rx={200} ry={60} fill="#2A1A2A" opacity={0.85} />
    </S>
    <Floor c="#C88A5A" line="#D89A6A" />
  </AbsoluteFill>
);

/** open desert (dunes), hot sun */
export const Dunes: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#F2C87A, #F8E8B8)" }}>
    <S>
      <circle cx={820} cy={360} r={110 + 6 * Math.sin(t * 2)} fill="#FFF3C8" opacity={0.9} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={180 + i * 380} cy={1250 - i * 30} rx={420} ry={180} fill={["#E8B86A", "#D8A85A", "#E0B062"][i]} stroke={INK} strokeWidth={4} />)}
      {Array.from({ length: 5 }, (_, i) => <path key={`h${i}`} d={`M${150 + i * 190},${900} q20,-20 0,-40 q-20,-20 0,-40`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.3 + 0.2 * Math.sin(t * 4 + i)} transform={`translate(0 ${-((t * 40 + i * 30) % 80)})`} />)}
    </S>
    <Floor c="#E0B062" line="#E8BA70" />
  </AbsoluteFill>
);

/** Haiti beach at sunset: sea, palms, a hut */
export const Beach: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <PaintSky top="#F2A86A" mid="#F8C88A" low="#FFE8B8" t={t} cam={0} seed={47} n={3} />
    <S>
      <circle cx={540} cy={1000} r={150} fill="#FFE29A" />
      <rect x={0} y={1000} width={W} height={200} fill="#3A8AB8" />
      {Array.from({ length: 3 }, (_, r) => <path key={r} d={`M-60,${1030 + r * 50} ${Array.from({ length: 14 }, (_, i) => `q40,${i % 2 ? 8 : -8} 90,0`).join(" ")}`} transform={`translate(${-((t * 30) % 180)} 0)`} stroke="#A8D8F2" strokeWidth={4} fill="none" />)}
      <rect x={0} y={1200} width={W} height={160} fill="#F2D8A0" />
      {[100, 980].map((x, i) => (
        <g key={x}>
          <path d={`M${x},1300 Q${x + (i ? -30 : 30)},1000 ${x + (i ? -10 : 10)},760`} stroke="#7A5A3A" strokeWidth={22} fill="none" />
          {[-60, -20, 20, 60].map((a) => <path key={a} d={`M${x + (i ? -10 : 10)},760 q${a * 2},${-40 + Math.abs(a)} ${a * 3},${40 + Math.abs(a) * 0.6}`} stroke="#3A8A4A" strokeWidth={20} fill="none" strokeLinecap="round" />)}
        </g>
      ))}
      <path d="M640,1300 L640,1120 L900,1120 L900,1300 Z" fill="#C8A06A" stroke={INK} strokeWidth={5} />
      <path d="M610,1130 L770,1020 L930,1130 Z" fill="#B8885A" stroke={INK} strokeWidth={5} />
    </S>
    <Floor c="#E8CC90" line="#F2D8A0" />
  </AbsoluteFill>
);
