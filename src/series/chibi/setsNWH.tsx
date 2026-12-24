import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";
import { RUNE } from "./castNWH";

/* No Way Home sets (flat 2D + light parallax). Ground line GY unless said otherwise. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const W = 1080, H = 1920;
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
const Floor: React.FC<{ c: string; line?: string; y?: number }> = ({ c, line, y = GY }) => (
  <S>
    <rect x={0} y={y} width={W} height={H - y} fill={c} />
    {line && Array.from({ length: 12 }, (_, i) => <line key={i} x1={540 + (i * 120 - 660) * 0.35} y1={y} x2={(i * 120 - 660) * 1.6 + 540} y2={H} stroke={line} strokeWidth={4} />)}
    <line x1={0} y1={y} x2={W} y2={y} stroke={INK} strokeWidth={5} />
  </S>
);
/** a row of city blocks with lit windows */
const City: React.FC<{ base: number; seed: number; c: string; h0: number; cam?: number; win?: string; lit?: number }> = ({ base, seed, c, h0, cam = 0, win = "#FFE3A3", lit = 0.55 }) => {
  const out: React.ReactNode[] = [];
  let x = -140 - (cam % 300);
  let i = Math.floor(cam / 300) * 7;
  while (x < 1220) {
    const w = 90 + rnd(i, seed) * 110, h = h0 * (0.55 + rnd(i, seed + 1) * 0.9);
    out.push(
      <g key={i}>
        <rect x={x} y={base - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={3} />
        {Array.from({ length: Math.floor(h / 46) }, (_, r) => Array.from({ length: Math.floor(w / 34) }, (_, q) => rnd(i * 31 + r * 7 + q, seed) < lit && <rect key={`${r}${q}`} x={x + 10 + q * 34} y={base - h + 16 + r * 46} width={16} height={22} fill={win} />))}
      </g>,
    );
    x += w + 6;
    i++;
  }
  return <>{out}</>;
};
const Snow: React.FC<{ t: number; n?: number }> = ({ t, n = 60 }) => (
  <S>
    {Array.from({ length: n }, (_, i) => {
      const x = (rnd(i, 1) * 1180 + Math.sin(t * 0.8 + i) * 30) % 1180 - 50;
      const y = ((rnd(i, 2) * 1920 + t * (60 + rnd(i, 3) * 60)) % 1920);
      return <circle key={i} cx={x} cy={y} r={3 + rnd(i, 4) * 5} fill="#fff" opacity={0.85} />;
    })}
  </S>
);

/** Queens street, day or night */
export const NYCStreet: React.FC<{ t: number; cam?: number; night?: number }> = ({ t, cam = 0, night = 0 }) => (
  <AbsoluteFill>
    {night ? <AbsoluteFill style={{ background: "linear-gradient(#141A34, #2A3260 60%, #4A3A6A)" }} /> : <PaintSky top="#6AA8E0" mid="#A8D0F0" low="#E8F0F8" t={t} cam={cam} seed={4} />}
    <S>
      <City base={1180} seed={3} c={night ? "#2A2E4A" : "#A8B0C8"} h0={520} cam={cam * 0.3} win={night ? "#FFE3A3" : "#D8E4F2"} />
      <City base={1300} seed={7} c={night ? "#3A3A5A" : "#C8B8A0"} h0={380} cam={cam * 0.6} win={night ? "#FFD27A" : "#E8EEF4"} />
    </S>
    <Floor c={night ? "#2E2E3A" : "#8A8A94"} line={night ? "#3A3A48" : "#9A9AA4"} />
  </AbsoluteFill>
);

/** Peter's apartment / Happy's flat: wall, window to the city, desk */
export const Apartment: React.FC<{ t: number; wall?: string; lab?: boolean; night?: boolean }> = ({ t, wall = "#D8C8B0", lab, night }) => (
  <AbsoluteFill style={{ background: wall }}>
    <S>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 110} y={0} width={55} height={GY} fill="rgba(0,0,0,0.035)" />)}
      <g transform="translate(150 470)">
        <rect width={300} height={380} fill={night ? "#1E2448" : "#9AC8F0"} stroke={INK} strokeWidth={8} />
        {[60, 140, 220].map((x, i) => <rect key={x} x={x - 30} y={380 - 120 - i * 50} width={60} height={120 + i * 50} fill={night ? "#2E3460" : "#7A98C0"} />)}
        <path d="M150,0 L150,380 M0,190 L300,190" stroke={INK} strokeWidth={7} />
      </g>
      {lab ? (
        <g>
          <rect x={560} y={1060} width={460} height={30} fill="#6A6E78" stroke={INK} strokeWidth={5} />
          {[600, 980].map((x) => <rect key={x} x={x} y={1090} width={20} height={270} fill="#4A4E58" stroke={INK} strokeWidth={4} />)}
          {[640, 720, 800, 880].map((x, i) => (
            <g key={x}>
              <rect x={x} y={1000 - (i % 2) * 30} width={40} height={60 + (i % 2) * 30} rx={6} fill={["#7FE38A", "#5AC8FF", "#F2C040", "#F25AC8"][i]} opacity={0.75 + 0.25 * Math.sin(t * 4 + i)} stroke={INK} strokeWidth={4} />
            </g>
          ))}
          <rect x={720} y={760} width={220} height={150} rx={10} fill="#2A2E3A" stroke={INK} strokeWidth={6} />
          <path d={`M740,850 ${Array.from({ length: 9 }, (_, i) => `L${750 + i * 20},${840 - Math.abs(Math.sin(t * 5 + i)) * 50}`).join(" ")}`} stroke="#7FE38A" strokeWidth={4} fill="none" />
        </g>
      ) : (
        <g>
          <rect x={640} y={1080} width={360} height={26} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
          {[660, 970].map((x) => <rect key={x} x={x} y={1106} width={18} height={254} fill="#6A4228" stroke={INK} strokeWidth={4} />)}
          <rect x={700} y={990} width={130} height={90} rx={6} fill="#3A3E48" stroke={INK} strokeWidth={5} />
          <rect x={860} y={1030} width={90} height={50} fill="#E8E2D6" stroke={INK} strokeWidth={4} />
        </g>
      )}
    </S>
    <Floor c={lab ? "#5A5E68" : "#8A6A4A"} line={lab ? "#6A6E78" : "#7A5A3A"} />
  </AbsoluteFill>
);

/** an MIT-style admissions desk: plain room, pennant, three chairs */
export const Hallway: React.FC<{ t: number }> = () => (
  <AbsoluteFill style={{ background: "#E8DCC8" }}>
    <S>
      <rect x={0} y={GY - 260} width={W} height={20} fill="#B89A70" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 270} y={300} width={180} height={560} fill="#C8B490" stroke={INK} strokeWidth={6} />)}
      <path d="M780,460 L1000,520 L780,580 Z" fill="#A8283A" stroke={INK} strokeWidth={5} />
      <text x={850} y={532} fontFamily="Bebas Neue" fontSize={44} fill="#fff">COLLEGE</text>
    </S>
    <Floor c="#A88A64" line="#98794F" />
  </AbsoluteFill>
);

/** the Sanctum: snowy front stairs (out) or the hall with the round window (in) */
export const Sanctum: React.FC<{ t: number; inside?: boolean; snow?: boolean }> = ({ t, inside, snow = true }) => (
  <AbsoluteFill style={{ background: inside ? "#3A2A22" : "linear-gradient(#5A6A8A, #9AA8C0 60%, #D8DEE8)" }}>
    <S>
      {inside ? (
        <g>
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 130} y={0} width={64} height={GY} fill="rgba(255,255,255,0.03)" />)}
          <g transform="translate(540 600)">
            <circle r={260} fill="#E8E2C8" stroke={INK} strokeWidth={12} />
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 4) * 260} y2={Math.sin((i * Math.PI) / 4) * 260} stroke="#5A3A2A" strokeWidth={14} />)}
            {[90, 170].map((r) => <circle key={r} r={r} fill="none" stroke="#5A3A2A" strokeWidth={12} />)}
          </g>
          <path d={`M0,${GY - 60} L1080,${GY - 60}`} stroke="#5A3A2A" strokeWidth={20} />
        </g>
      ) : (
        <g>
          <City base={1100} seed={11} c="#8A92A8" h0={480} win="#E8ECF4" lit={0.3} />
          <rect x={300} y={500} width={480} height={660} fill="#8A7A6A" stroke={INK} strokeWidth={7} />
          <circle cx={540} cy={680} r={120} fill="#E8E2C8" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={540} y1={680} x2={540 + Math.cos((i * Math.PI) / 4) * 120} y2={680 + Math.sin((i * Math.PI) / 4) * 120} stroke="#5A3A2A" strokeWidth={6} />)}
          <rect x={470} y={920} width={140} height={240} rx={70} fill="#4A2A1E" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={430 - i * 30} y={1160 + i * 50} width={220 + i * 60} height={50} fill="#C8C8D0" stroke={INK} strokeWidth={4} />)}
        </g>
      )}
    </S>
    <Floor c={inside ? "#4A3228" : "#E8ECF2"} line={inside ? "#5A3E32" : "#D0D6E0"} />
    {snow && !inside && <Snow t={t} />}
  </AbsoluteFill>
);

/** the Sanctum basement: stone wall, glowing rune cells (cells are drawn by the scene with <Cell>) */
export const Basement: React.FC<{ t: number }> = () => (
  <AbsoluteFill style={{ background: "#1E1A24" }}>
    <S>
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={(i % 6) * 190 - (Math.floor(i / 6) % 2) * 95} y={Math.floor(i / 6) * 90 + 200} width={180} height={80} fill="#2A2632" stroke="#14111A" strokeWidth={4} />)}
    </S>
    <Floor c="#2A2430" line="#342E3C" />
  </AbsoluteFill>
);
/** one glowing magic cell: an orange rune cage (front layer, over its prisoner) */
export const Cell: React.FC<{ x: number; y: number; w?: number; h?: number; t: number; k?: number }> = ({ x, y, w = 260, h = 380, t, k = 1 }) => (
  <g opacity={k}>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={`rgba(255,165,58,${0.12 + 0.05 * Math.sin(t * 3)})`} stroke={RUNE} strokeWidth={6} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={x - w / 2 + (i + 1) * (w / 7)} y1={y - h} x2={x - w / 2 + (i + 1) * (w / 7)} y2={y} stroke={RUNE} strokeWidth={3} opacity={0.7} />)}
    <circle cx={x} cy={y - h - 4} r={20} fill="none" stroke={RUNE} strokeWidth={5} />
  </g>
);

/** the bridge: deck, cables, stopped cars */
export const Bridge: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#7AA0C8" mid="#B8CCE0" low="#E8ECF2" t={t} cam={cam} seed={6} />
    <S>
      <City base={1080} seed={5} c="#9AA4B8" h0={420} cam={cam * 0.2} win="#E0E8F2" lit={0.25} />
      <g transform={`translate(${-cam * 0.5} 0)`}>
        {[200, 900].map((x) => (
          <g key={x}>
            <rect x={x - 40} y={420} width={80} height={GY - 420} fill="#7A8090" stroke={INK} strokeWidth={6} />
            <rect x={x - 60} y={540} width={120} height={20} fill="#6A7080" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {Array.from({ length: 14 }, (_, i) => <line key={i} x1={200} y1={440} x2={-200 + i * 100} y2={GY - 30} stroke="#5A6070" strokeWidth={4} />)}
        {Array.from({ length: 14 }, (_, i) => <line key={`b${i}`} x1={900} y1={440} x2={500 + i * 100} y2={GY - 30} stroke="#5A6070" strokeWidth={4} />)}
      </g>
    </S>
    <Floor c="#5A5A64" line="#6A6A74" />
    <S>
      <rect x={0} y={GY - 40} width={W} height={40} fill="#8A8E98" stroke={INK} strokeWidth={5} />
    </S>
  </AbsoluteFill>
);

/** a parked car (front layer) */
export const Car: React.FC<{ x: number; y?: number; col?: string; flip?: boolean; s?: number; rot?: number }> = ({ x, y = GY + 60, col = "#F2C040", flip, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-170,0 L-170,-60 Q-160,-80 -120,-84 L-80,-140 L80,-140 L130,-84 Q170,-80 175,-50 L175,0 Z" fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-66,-128 L-20,-128 L-20,-88 L-100,-88 Z M0,-128 L70,-128 L110,-88 L0,-88 Z" fill="#BFE6F0" stroke={INK} strokeWidth={5} />
    {[-100, 110].map((wx) => <circle key={wx} cx={wx} cy={0} r={38} fill="#2A2A30" stroke={INK} strokeWidth={6} />)}
  </g>
);

/** the mirror dimension: a city folding into a kaleidoscope (fold 0..1) */
export const MirrorDim: React.FC<{ t: number; fold?: number }> = ({ t, fold = 1 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #6A3A8A, #22163A 70%)", overflow: "hidden" }}>
    <S>
      {Array.from({ length: 8 }, (_, k) => (
        <g key={k} transform={`rotate(${k * 45 + t * 8 * fold} 540 900)`}>
          {Array.from({ length: 5 }, (_, i) => {
            const d = 160 + i * 150;
            return <rect key={i} x={540 - 50 - i * 8} y={900 - d - 120} width={100 + i * 16} height={120} fill={["#3A4A8A", "#5A3A7A", "#2A6A8A", "#7A4A6A", "#3A5A6A"][i]} stroke={RUNE} strokeWidth={3} opacity={0.85} transform={`skewX(${fold * 18})`} />;
          })}
        </g>
      ))}
      <circle cx={540} cy={900} r={110} fill="none" stroke={RUNE} strokeWidth={4} opacity={0.6} />
    </S>
  </AbsoluteFill>
);

/** a rooftop at night: city, water tank, the roof ledge (front) */
export const Rooftop: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#0E1230, #24285A 55%, #4A3A6A)" }}>
    <S>
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i, 1) * W} cy={rnd(i, 2) * 700} r={1.5 + rnd(i, 3) * 2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}
      <circle cx={820} cy={300} r={70} fill="#F2EED8" />
      <City base={1220} seed={13} c="#262A48" h0={600} cam={cam * 0.3} win="#FFD27A" />
      <g transform="translate(860 960)">
        <rect x={-70} y={-180} width={140} height={180} fill="#6A4A3A" stroke={INK} strokeWidth={6} />
        <path d="M-80,-180 L0,-240 L80,-180 Z" fill="#5A3A2A" stroke={INK} strokeWidth={6} />
        {[-50, 50].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={160} stroke={INK} strokeWidth={8} />)}
      </g>
    </S>
    <Floor c="#3A3A46" line="#444452" />
  </AbsoluteFill>
);

/** Statue of Liberty under repair: the statue's shoulder/torch side + scaffold, night (no face: a stone silhouette) */
export const Liberty: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#10183A, #2A3A6A 60%, #4A5A8A)" }}>
    <S>
      <g transform={`translate(${-cam * 0.2} 0)`}>
        <path d="M600,1360 L620,700 Q640,560 700,520 L760,500 L820,520 Q880,560 900,700 L920,1360 Z" fill="#6AA898" stroke={INK} strokeWidth={8} />
        <path d="M820,520 L880,180 L920,180 L880,540 Z" fill="#6AA898" stroke={INK} strokeWidth={7} />
        <path d="M860,180 L940,180 L920,120 L880,120 Z" fill="#6AA898" stroke={INK} strokeWidth={6} />
        <path d="M880,120 Q900,60 900,60 Q920,100 910,120 Z" fill="#F2C040" stroke={INK} strokeWidth={4} opacity={0.8 + 0.2 * Math.sin(t * 9)} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${700 + i * 20},500 L${690 + i * 24},${430 - (i % 2) * 20}`} stroke="#6AA898" strokeWidth={12} strokeLinecap="round" />)}
        {Array.from({ length: 6 }, (_, r) => (
          <g key={r}>
            <rect x={40} y={460 + r * 150} width={560} height={14} fill="#A8A08A" stroke={INK} strokeWidth={4} />
            {[60, 240, 420, 580].map((x) => <rect key={x} x={x} y={460 + r * 150} width={12} height={150} fill="#8A846E" stroke={INK} strokeWidth={3} />)}
          </g>
        ))}
        <path d="M60,460 L580,1360 M580,460 L60,1360" stroke="#8A846E" strokeWidth={6} opacity={0.6} />
      </g>
    </S>
    <Floor c="#5A5E6A" line="#6A6E7A" />
  </AbsoluteFill>
);

/** cracks in the sky with other universes behind (k 0..1) — an overlay */
export const CrackSky: React.FC<{ t: number; k: number; seed?: number }> = ({ t, k, seed = 1 }) => {
  if (k <= 0) return null;
  const cracks = [
    [540, 420, 80, 160, 220, 120], [540, 420, 1000, 120, 880, 360], [540, 420, 300, 760, 120, 900], [540, 420, 820, 720, 1020, 860],
  ];
  return (
    <S>
      {cracks.map(([x0, y0, x1, y1, x2, y2], i) => {
        const e = Math.min(1, Math.max(0, k * 1.4 - i * 0.12));
        if (e <= 0) return null;
        const mx = x0 + (x1 - x0) * e, my = y0 + (y1 - y0) * e;
        return (
          <g key={i}>
            <path d={`M${x0},${y0} L${mx},${my} L${x0 + (x2 - x0) * e},${y0 + (y2 - y0) * e}`} stroke="rgba(255,190,120,0.5)" strokeWidth={34} fill="none" strokeLinejoin="round" />
            <path d={`M${x0},${y0} L${mx},${my} L${x0 + (x2 - x0) * e},${y0 + (y2 - y0) * e}`} stroke="#FFF2D8" strokeWidth={10} fill="none" strokeLinejoin="round" />
          </g>
        );
      })}
      {k > 0.5 && [[220, 260, "#7A3A8A"], [860, 300, "#2A6A8A"], [260, 780, "#8A5A2A"]].map(([x, y, c], i) => (
        <g key={i} opacity={(k - 0.5) * 2}>
          <circle cx={x as number} cy={y as number} r={70 + 8 * Math.sin(t * 3 + i + seed)} fill={c as string} stroke="#FFF2D8" strokeWidth={6} />
          <circle cx={x as number} cy={y as number} r={30} fill="rgba(255,255,255,0.25)" />
        </g>
      ))}
    </S>
  );
};

/** snowy New York at night, for the final swing */
export const SnowCity: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#1A2448, #3A4A7A 60%, #8A9AC0)" }}>
    <S>
      <City base={1500} seed={21} c="#2A3458" h0={900} cam={cam * 0.3} win="#FFD27A" />
      <City base={1920} seed={23} c="#1E2644" h0={1000} cam={cam * 0.7} win="#FFE3A3" />
    </S>
    <Snow t={t} n={80} />
  </AbsoluteFill>
);
