import React from "react";
import { AbsoluteFill } from "remotion";
import { INK } from "./Puppet";
import { GY, PaintSky } from "./sets";
import { RING_BLUE, TALO_RED } from "./castShangChi";

/* Shang-Chi sets (flat 2D + light parallax) and the two creatures. Ground line GY unless said otherwise. */

const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const W = 1080, H = 1920;
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
const Ground: React.FC<{ c: string; y?: number; line?: string }> = ({ c, y = GY, line }) => (
  <S>
    <rect x={0} y={y} width={W} height={H - y} fill={c} />
    {line && Array.from({ length: 12 }, (_, i) => <line key={i} x1={540 + (i * 120 - 660) * 0.35} y1={y} x2={(i * 120 - 660) * 1.6 + 540} y2={H} stroke={line} strokeWidth={4} />)}
    <line x1={0} y1={y} x2={W} y2={y} stroke={INK} strokeWidth={5} />
  </S>
);
const Mountains: React.FC<{ y: number; c: string; seed: number; h?: number; cam?: number }> = ({ y, c, seed, h = 300, cam = 0 }) => {
  let d = `M-100,${y}`;
  for (let i = 0; i <= 8; i++) {
    const x = -100 + i * 170 - cam;
    d += ` L${x + 85},${y - h * (0.5 + 0.5 * rnd(i, seed))} L${x + 170},${y - h * 0.2 * rnd(i, seed + 1)}`;
  }
  return <path d={`${d} L1300,${y} L1300,${H} L-100,${H} Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

/** 1000 years ago: dusty sepia battlefield, broken banners */
export const AncientField: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top="#7A4A2A" mid="#C88A4A" low="#E8C08A" cloud="rgba(255,230,190,0.35)" t={t} cam={cam} seed={7} />
    <S>
      <circle cx={760} cy={560} r={110} fill="#F2D49A" opacity={0.75} />
      <Mountains y={1180} c="#9A6A42" seed={3} cam={cam * 0.2} />
      <Mountains y={1300} c="#7A5232" seed={5} h={220} cam={cam * 0.4} />
      {[120, 330, 880, 1000].map((x, i) => (
        <g key={i} transform={`translate(${x - cam * 0.6} ${1330}) rotate(${(rnd(i, 2) - 0.5) * 24})`}>
          <rect x={-5} y={-300} width={10} height={300} fill="#3A2A1E" />
          <path d={`M5,-296 L${90 + Math.sin(t * 3 + i) * 8},-270 L5,-230 Z`} fill={i % 2 ? "#7A1E22" : "#2A2A30"} stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </S>
    <Ground c="#8A6038" />
  </AbsoluteFill>
);

/** Ta Lo's moving bamboo forest; gate = 0..1 the stalks part like a door */
export const BambooForest: React.FC<{ t: number; cam?: number; gate?: number; mist?: number }> = ({ t, cam = 0, gate = 0, mist = 1 }) => {
  const stalk = (x: number, w: number, c: string, i: number, shift: number) => (
    <g key={`${c}${i}`} transform={`translate(${x + shift} 0) rotate(${Math.sin(t * 0.8 + i) * 1.2} 0 ${GY})`}>
      <rect x={-w / 2} y={-40} width={w} height={GY + 40} fill={c} stroke={INK} strokeWidth={3} />
      {Array.from({ length: 9 }, (_, k) => <rect key={k} x={-w / 2 - 3} y={80 + k * 150 + (i % 3) * 30} width={w + 6} height={9} rx={3} fill={INK} opacity={0.6} />)}
      <path d={`M${w / 2},${300 + (i % 4) * 160} q60,-30 90,10 q-50,10 -90,-10`} fill="#6AA84A" stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <AbsoluteFill>
      <PaintSky top="#CFE8C8" mid="#E8F2D8" low="#F2F6E8" cloud="rgba(255,255,255,0.7)" t={t} seed={4} />
      <S>
        {Array.from({ length: 12 }, (_, i) => stalk(((i * 101 + 30 - cam * 0.3) % 1300) - 100, 26, "#A8C88A", i, 0))}
        {Array.from({ length: 8 }, (_, i) => {
          const x = ((i * 150 + 40 - cam * 0.7) % 1400) - 150;
          const side = x < 540 ? -1 : 1;
          return stalk(x, 44, "#7AAE4A", i + 20, side * gate * 420);
        })}
      </S>
      <Ground c="#8AA86A" />
      {mist > 0 && <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(255,255,255,0) 40%, rgba(255,255,255,${0.45 * mist}) 72%, rgba(255,255,255,0) 100%)` }} />}
    </AbsoluteFill>
  );
};

/** a warm family room: window, a hanging photo of the four; crack 0..1 breaks the frame */
export const HomeRoom: React.FC<{ t: number; crack?: number; dark?: number }> = ({ crack = 0, dark = 0 }) => (
  <AbsoluteFill style={{ background: "#E8C89A" }}>
    <S>
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 130} y={0} width={64} height={GY} fill="#E0BC8C" />)}
      <rect x={90} y={420} width={300} height={380} rx={10} fill="#BFE0F2" stroke={INK} strokeWidth={8} />
      <path d="M240,420 L240,800 M90,610 L390,610" stroke={INK} strokeWidth={8} />
      <g transform={`translate(720 560) rotate(${crack * 8})`}>
        <rect x={-150} y={-120} width={300} height={230} fill="#8A5A2A" stroke={INK} strokeWidth={7} />
        <rect x={-128} y={-98} width={256} height={186} fill="#F2E6C8" />
        {[-80, -25, 30, 80].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={i > 1 ? 10 : -10} r={i > 1 ? 18 : 26} fill="#F6CFAE" stroke={INK} strokeWidth={3} />
            <path d={`M${x - (i > 1 ? 18 : 26)},${i > 1 ? 2 : -18} q${i > 1 ? 18 : 26},${i > 1 ? -22 : -30} ${i > 1 ? 36 : 52},0`} fill="#15141A" />
          </g>
        ))}
        <path d="M-60,-98 q20,30 0,60" stroke="#E5333B" strokeWidth={5} fill="none" opacity={crack > 0 ? 0 : 1} />
        {crack > 0 && <path d={`M-20,-98 L10,-30 L-14,10 L20,${88}`} stroke={INK} strokeWidth={5} fill="none" opacity={crack} />}
      </g>
      <path d="M720,420 L720,440" stroke={INK} strokeWidth={4} />
    </S>
    <Ground c="#A8743E" line="#93652F" />
    {dark > 0 && <AbsoluteFill style={{ background: `rgba(20,16,30,${0.6 * dark})` }} />}
  </AbsoluteFill>
);

/** Wenwu's compound: stone courtyard, red pillars, wooden training dummies */
export const Courtyard: React.FC<{ t: number; night?: number }> = ({ night = 0 }) => (
  <AbsoluteFill style={{ background: night ? "#2A2A3A" : "#9AA8B8" }}>
    <S>
      <rect x={0} y={260} width={W} height={GY - 260} fill={night ? "#3A3440" : "#B8A890"} />
      {[60, 340, 740, 1020].map((x) => (
        <g key={x}>
          <rect x={x - 30} y={300} width={60} height={GY - 300} fill={TALO_RED} stroke={INK} strokeWidth={6} />
          <rect x={x - 46} y={280} width={92} height={30} fill="#3A2A20" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <path d="M-20,300 L540,170 L1100,300 Z" fill="#2A2A30" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[200, 880].map((x) => (
        <g key={x} transform={`translate(${x} ${GY})`}>
          <rect x={-22} y={-230} width={44} height={230} rx={12} fill="#8A5A2A" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={-250} r={34} fill="#8A5A2A" stroke={INK} strokeWidth={5} />
          {[-1, 1].map((s) => <rect key={s} x={s > 0 ? 18 : -70} y={-180} width={52} height={14} rx={6} fill="#6A4220" stroke={INK} strokeWidth={4} />)}
        </g>
      ))}
    </S>
    <Ground c={night ? "#4A4450" : "#A89880"} line={night ? "#3E3844" : "#968670"} />
  </AbsoluteFill>
);

/** San Francisco: blue sky, a red suspension bridge, hills of houses; awning = the hotel valet stand */
export const SFCity: React.FC<{ t: number; cam?: number; awning?: boolean }> = ({ t, cam = 0, awning }) => (
  <AbsoluteFill>
    <PaintSky top="#6AB8E8" mid="#A8D8F2" low="#E8F4FA" t={t} cam={cam} seed={2} />
    <S>
      <rect x={0} y={1040} width={W} height={300} fill="#5A9AC8" />
      <g transform={`translate(${-cam * 0.15} 0)`}>
        {[260, 800].map((x) => (
          <g key={x}>
            <rect x={x - 22} y={640} width={44} height={420} fill="#C8443A" stroke={INK} strokeWidth={5} />
            <rect x={x - 40} y={720} width={80} height={16} fill="#C8443A" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <path d="M-100,1000 Q260,640 260,640 Q530,900 800,640 Q1180,980 1180,1000" stroke="#C8443A" strokeWidth={8} fill="none" />
        <rect x={-100} y={990} width={1400} height={26} fill="#C8443A" stroke={INK} strokeWidth={5} />
      </g>
      <Mountains y={1260} c="#8AB86A" seed={9} h={180} cam={cam * 0.3} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = ((i * 86 - cam * 0.5) % 1300) - 80;
        const y = 1180 + rnd(i, 3) * 70;
        return (
          <g key={i}>
            <rect x={x} y={y} width={70} height={1340 - y} fill={["#F2E6C8", "#F2C8B8", "#C8E0F2", "#F2F0D8"][i % 4]} stroke={INK} strokeWidth={3} />
            <path d={`M${x - 6},${y} L${x + 35},${y - 30} L${x + 76},${y} Z`} fill="#8A5A4A" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      {awning && (
        <g>
          <rect x={560} y={760} width={520} height={600} fill="#F2EDE2" stroke={INK} strokeWidth={7} />
          <path d="M520,760 L1080,760 L1080,860 L520,860 Z" fill="#B8282E" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${520 + i * 80},860 q40,40 80,0`} fill="#B8282E" stroke={INK} strokeWidth={5} />)}
          <text x={800} y={830} textAnchor="middle" fontFamily="Bebas Neue" fontSize={64} fill="#F2C040">HOTEL</text>
          <rect x={640} y={980} width={140} height={380} fill="#3A2A2A" stroke={INK} strokeWidth={6} />
        </g>
      )}
    </S>
    <Ground c="#8A8A92" line="#7A7A82" />
  </AbsoluteFill>
);

/** karaoke bar: purple, a lyrics screen with notes, disco spots */
export const KaraokeBar: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#2A1A4A" }}>
    <S>
      {[0, 1, 2].map((i) => {
        const a = Math.sin(t * 1.6 + i * 2) * 30;
        return <path key={i} d={`M${240 + i * 300},0 L${240 + i * 300 - 200 + a * 4},${GY} L${240 + i * 300 + 200 + a * 4},${GY} Z`} fill={["#F25AC8", "#5AC8FF", "#F2C040"][i]} opacity={0.18} />;
      })}
      <rect x={190} y={420} width={700} height={420} rx={20} fill="#14102A" stroke={INK} strokeWidth={9} />
      <rect x={210} y={440} width={660} height={380} rx={12} fill="#2A4AC8" />
      {[0, 1].map((r) => <rect key={r} x={270} y={560 + r * 110} width={540 * (r ? 0.7 : 1)} height={44} rx={10} fill={r ? "#fff" : "#F2C040"} opacity={0.9} />)}
      <rect x={270} y={560} width={540 * ((t * 0.4) % 1)} height={44} rx={10} fill="#F25AC8" />
    </S>
    <Ground c="#3A2A5A" line="#4A3A6A" />
  </AbsoluteFill>
);

/** inside a city bus: windows with the city sliding past, seats, poles; tilt for the swerve */
export const BusInside: React.FC<{ t: number; speed?: number; tilt?: number }> = ({ t, speed = 1, tilt = 0 }) => (
  <AbsoluteFill style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "540px 1360px" }}>
    <AbsoluteFill style={{ background: "#E8E2D0" }} />
    <S>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={40 + i * 350} y={460} width={300} height={360} rx={20} fill="#A8D8F2" stroke={INK} strokeWidth={8} />
          <clipPath id={`bw${i}`}><rect x={40 + i * 350} y={460} width={300} height={360} rx={20} /></clipPath>
          <g clipPath={`url(#bw${i})`}>
            {Array.from({ length: 10 }, (_, k) => {
              const x = ((k * 190 - t * 900 * speed) % 1900 + 1900) % 1900 - 300;
              return <rect key={k} x={x} y={560 + rnd(k, 1) * 120} width={150} height={400} fill={["#C8B8A8", "#9AA8B8", "#E8C8A8"][k % 3]} stroke={INK} strokeWidth={3} />;
            })}
          </g>
        </g>
      ))}
      <rect x={0} y={880} width={W} height={30} fill="#F2C040" stroke={INK} strokeWidth={5} />
      {[180, 900].map((x) => <rect key={x} x={x - 8} y={0} width={16} height={GY} fill="#C8CCD4" stroke={INK} strokeWidth={4} />)}
      <rect x={0} y={330} width={W} height={16} fill="#C8CCD4" stroke={INK} strokeWidth={4} />
      {[60, 760].map((x) => (
        <g key={x}>
          <rect x={x} y={1080} width={260} height={150} rx={18} fill="#2A6AB8" stroke={INK} strokeWidth={6} />
          <rect x={x} y={1200} width={260} height={160} rx={10} fill="#1E4A88" stroke={INK} strokeWidth={6} />
        </g>
      ))}
    </S>
    <Ground c="#5A5A62" line="#4E4E56" />
  </AbsoluteFill>
);

const Neon: React.FC<{ t: number; cam?: number; base?: number }> = ({ t, cam = 0, base = 1180 }) => (
  <>
    {Array.from({ length: 11 }, (_, i) => {
      const x = ((i * 120 - cam * 0.4) % 1400) - 120;
      const h = 380 + rnd(i, 5) * 520;
      const col = ["#F25AC8", "#5AC8FF", "#F2C040", "#7FE38A"][i % 4];
      return (
        <g key={i}>
          <rect x={x} y={base - h} width={110} height={h + 400} fill="#1E1A34" stroke={INK} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 60) }, (_, r) => <rect key={r} x={x + 16} y={base - h + 20 + r * 60} width={78} height={16} fill={col} opacity={rnd(i * 9 + r, 2) > 0.5 ? 0.8 : 0.15} />)}
          {i % 3 === 0 && <rect x={x + 8} y={base - h - 60} width={94} height={46} rx={8} fill="none" stroke={col} strokeWidth={6} opacity={0.7 + 0.3 * Math.sin(t * 7 + i)} />}
        </g>
      );
    })}
  </>
);

/** Macau at night: neon towers */
export const MacauNight: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#0E0A24 0%,#2A1A4A 60%,#4A2A5A 100%)" }}>
    <S><Neon t={t} cam={cam} /></S>
    <Ground c="#2A2438" line="#342E44" />
  </AbsoluteFill>
);

/** the underground fight club cage: chain-link walls, spotlights, crowd heads */
export const FightCage: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#14121E" }}>
    <S>
      {[260, 820].map((x, i) => <path key={x} d={`M${x},0 L${x - 260},${GY} L${x + 260},${GY} Z`} fill="#F2E6C8" opacity={0.1 + 0.03 * Math.sin(t * 5 + i)} />)}
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={i * 72 + 20} cy={1000 + (i % 2) * 24} r={42} fill="#2A2638" stroke={INK} strokeWidth={3} />
      ))}
      <g opacity={0.55}>
        {Array.from({ length: 30 }, (_, i) => <line key={`a${i}`} x1={i * 60 - 600} y1={560} x2={i * 60 + 200} y2={GY} stroke="#9AA0B0" strokeWidth={3} />)}
        {Array.from({ length: 30 }, (_, i) => <line key={`b${i}`} x1={i * 60 + 600} y1={560} x2={i * 60 - 200} y2={GY} stroke="#9AA0B0" strokeWidth={3} />)}
      </g>
      <rect x={0} y={540} width={W} height={24} fill="#C8343A" stroke={INK} strokeWidth={5} />
    </S>
    <Ground c="#3A3448" line="#443E52" />
  </AbsoluteFill>
);

/** bamboo scaffolding on a skyscraper side, night city below (the camera looks across it) */
export const Scaffold: React.FC<{ t: number; cam?: number }> = ({ t, cam = 0 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#0E0A24 0%,#2A1A4A 100%)" }}>
    <S>
      <g transform="translate(0 600) scale(1 0.7)"><Neon t={t} cam={cam} base={1400} /></g>
      <rect x={720} y={0} width={360} height={H} fill="#3A344A" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, r) => <rect key={r} x={760} y={r * 160 + 40} width={280} height={60} fill="#F2C040" opacity={0.25} />)}
      {Array.from({ length: 9 }, (_, i) => <rect key={`v${i}`} x={i * 120 + 30} y={0} width={14} height={H} fill="#C8A85A" stroke={INK} strokeWidth={3} />)}
      {[520, 900, 1280, GY].map((y) => (
        <g key={y}>
          <rect x={0} y={y - 10} width={W} height={20} fill="#C8A85A" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 120 + 14} y={y} width={110} height={14} fill="#8A6A3A" />)}
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => <line key={`x${i}`} x1={i * 120 + 37} y1={520} x2={i * 120 + 157} y2={900} stroke="#A8884A" strokeWidth={6} />)}
    </S>
  </AbsoluteFill>
);

/** Wenwu's dining hall: long table, lanterns */
export const DiningHall: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#3A1E1E" }}>
    <S>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 190} y={0} width={90} height={GY} fill="#4A2424" />)}
      {[200, 540, 880].map((x, i) => (
        <g key={x} transform={`translate(${x} ${300 + Math.sin(t * 1.4 + i) * 8})`}>
          <line x1={0} y1={-300} x2={0} y2={-60} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={0} r={90} fill="rgba(255,120,80,0.25)" />
          <ellipse cx={0} cy={0} rx={56} ry={66} fill={TALO_RED} stroke={INK} strokeWidth={5} />
          <rect x={-30} y={-74} width={60} height={14} fill={INK} />
          <rect x={-30} y={62} width={60} height={14} fill={INK} />
        </g>
      ))}
    </S>
    <Ground c="#5A3A2A" line="#4E3022" />
  </AbsoluteFill>
);

/** a long table (front layer: draw after the actors) */
export const Table: React.FC<{ y?: number; t: number }> = ({ y = 1330 }) => (
  <S>
    <rect x={40} y={y - 40} width={1000} height={60} rx={10} fill="#6A3A22" stroke={INK} strokeWidth={7} />
    {[110, 970].map((x) => <rect key={x} x={x - 14} y={y + 20} width={28} height={180} fill="#4A2814" stroke={INK} strokeWidth={5} />)}
    {[220, 420, 640, 860].map((x, i) => (
      <g key={x}>
        <ellipse cx={x} cy={y - 44} rx={56} ry={16} fill="#F2EDE2" stroke={INK} strokeWidth={4} />
        <ellipse cx={x} cy={y - 50} rx={34} ry={10} fill={["#E8A84A", "#7AB84A", "#C8343A", "#F2C040"][i]} />
      </g>
    ))}
  </S>
);

/** Ta Lo by the lake: misty peaks, water, red roofs; the dark gate (open 0..1 = cracks + red eyes) */
export const TaLoLake: React.FC<{ t: number; gate?: boolean; open?: number; storm?: number; cam?: number }> = ({ t, gate, open = 0, storm = 0, cam = 0 }) => (
  <AbsoluteFill>
    <PaintSky top={storm ? "#3A3A4A" : "#A8C8D8"} mid={storm ? "#5A5A6A" : "#D8E8E8"} low={storm ? "#6A6A78" : "#F2F2EA"} t={t} cam={cam} seed={11} />
    <S>
      <Mountains y={1000} c={storm ? "#4A5058" : "#8AA8A0"} seed={13} h={420} cam={cam * 0.2} />
      <rect x={0} y={1000} width={W} height={420} fill={storm ? "#2A4050" : "#5A9AB0"} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${((i * 160 + t * 30) % 1300) - 120},${1060 + (i % 4) * 80} q40,-12 80,0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} />)}
      {gate && (
        <g transform="translate(540 1000)">
          <rect x={-260} y={-480} width={520} height={500} fill="#4A4E58" stroke={INK} strokeWidth={9} />
          <path d="M-300,-480 L0,-600 L300,-480 Z" fill="#2A2E38" stroke={INK} strokeWidth={9} />
          <rect x={-200} y={-420} width={400} height={440} fill="#1A1C24" stroke={INK} strokeWidth={6} />
          <path d="M0,-420 L0,20" stroke={INK} strokeWidth={8} />
          {[-1, 1].map((s) => <circle key={s} cx={s * 40} cy={-200} r={30} fill="#8A6A3A" stroke={INK} strokeWidth={5} />)}
          {open > 0 && (
            <g opacity={open}>
              <path d="M-120,-420 L-60,-300 L-110,-200 L-40,-60 M150,-420 L90,-260 L140,-120" stroke="#E5333B" strokeWidth={6} fill="none" />
              {[[-60, -150], [60, -150], [-20, -330], [20, -330]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={16} ry={8 + 2 * Math.sin(t * 5 + i)} fill="#FF3A3A" />)}
            </g>
          )}
        </g>
      )}
      {[100, 940].map((x) => (
        <g key={x}>
          <rect x={x - 70} y={1260} width={140} height={110} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
          <path d={`M${x - 110},${1270} L${x},${1190} L${x + 110},${1270} Z`} fill={TALO_RED} stroke={INK} strokeWidth={5} />
        </g>
      ))}
    </S>
    <Ground c="#8A9A6A" y={1370} line="#7A8A5A" />
  </AbsoluteFill>
);

/** underwater: blue depth, light shafts, bubbles */
export const Underwater: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#2A8AB8 0%,#14507A 55%,#0A2A48 100%)" }}>
    <S>
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${150 + i * 260 + Math.sin(t + i) * 30},0 L${60 + i * 260},1400 L${200 + i * 260},1400 Z`} fill="#fff" opacity={0.07} />)}
      {Array.from({ length: 26 }, (_, i) => {
        const y = 1900 - ((t * (90 + rnd(i) * 80) + rnd(i, 1) * 1900) % 1900);
        return <circle key={i} cx={rnd(i, 2) * W + Math.sin(t * 2 + i) * 14} cy={y} r={5 + rnd(i, 3) * 12} fill="none" stroke="#C8F0FF" strokeWidth={3} opacity={0.6} />;
      })}
      {Array.from({ length: 7 }, (_, i) => <path key={`w${i}`} d={`M${i * 170},1920 q${30 + Math.sin(t + i) * 20},-200 0,-400 q-30,-150 10,-280`} stroke="#2E6A4A" strokeWidth={14} fill="none" opacity={0.6} />)}
    </S>
  </AbsoluteFill>
);

/* ── creatures ─────────────────────────────────────────────────────── */
/** the Great Protector: a long white-and-red water dragon. k = 0..1 rise from the water (head path), s = scale */
export const Dragon: React.FC<{ x: number; y: number; t: number; k?: number; s?: number; flip?: boolean }> = ({ x, y, t, k = 1, s = 1, flip }) => {
  const n = 16;
  const pts = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    return { x: -u * 640, y: Math.sin(u * 5 - t * 3) * 70 + u * 160 };
  });
  const body = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  return (
    <g transform={`translate(${x} ${y + (1 - k) * 700}) scale(${(flip ? -1 : 1) * s} ${s})`} opacity={Math.min(1, k * 3)}>
      <path d={body} stroke={INK} strokeWidth={118} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={body} stroke="#F2EDE2" strokeWidth={104} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={body} stroke="#E8DCC8" strokeWidth={50} fill="none" strokeDasharray="22 26" strokeLinecap="round" />
      {pts.slice(1, -1).map((p, i) => <path key={i} d={`M${p.x},${p.y - 50} l-30,-${38 + (i % 2) * 14} l-10,${40}`} fill={TALO_RED} stroke={INK} strokeWidth={4} />)}
      <g transform="translate(40 -10)">
        <path d="M-60,-40 C-10,-120 120,-90 150,-30 L190,-10 Q160,20 120,24 L150,50 Q80,70 -40,40 Z" fill="#F2EDE2" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-60,-40 Q-130,-110 -190,-60 Q-120,-50 -90,10 Z" fill={TALO_RED} stroke={INK} strokeWidth={6} />
        <path d="M-20,-80 Q-40,-170 20,-200 M10,-84 Q30,-160 90,-170" stroke="#C8B080" strokeWidth={12} fill="none" strokeLinecap="round" />
        <circle cx={70} cy={-40} r={14} fill="#5AC8FF" stroke={INK} strokeWidth={5} />
        <circle cx={74} cy={-42} r={5} fill={INK} />
        <path d={`M150,-30 q${40 + Math.sin(t * 5) * 20},-30 ${80},-${10 + Math.sin(t * 5) * 10} M150,40 q${40 + Math.sin(t * 5 + 1) * 20},20 ${80},${10}`} stroke={TALO_RED} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** the Dweller-in-Darkness: a huge black shape with wings, tendrils and many red eyes. k = 0..1 emerges, hit = 0..1 arrow-struck */
export const Dweller: React.FC<{ x: number; y: number; t: number; k?: number; s?: number; hit?: number }> = ({ x, y, t, k = 1, s = 1, hit = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.4 + 0.6 * k)})`} opacity={Math.min(1, k * 2) * (1 - hit)}>
    {[-1, 1].map((side) => (
      <path key={side} d={`M0,-80 Q${side * 300},${-420 + Math.sin(t * 3) * 40} ${side * 560},${-260} Q${side * 420},-200 ${side * 470},-40 Q${side * 300},-100 ${side * 260},60 Q${side * 150},-20 0,40 Z`} fill="#14101C" stroke={INK} strokeWidth={8} />
    ))}
    <ellipse cx={0} cy={0} rx={220} ry={240} fill="#1E1828" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-150 + i * 50},180 q${Math.sin(t * 4 + i) * 40},120 ${-20 + i * 6},240`} stroke="#14101C" strokeWidth={26} fill="none" strokeLinecap="round" />)}
    {[[-70, -60], [70, -60], [0, -120], [-120, 10], [120, 10], [0, 30]].map(([ex, ey], i) => <ellipse key={i} cx={ex} cy={ey} rx={22} ry={12 + 4 * Math.sin(t * 6 + i)} fill="#FF3A3A" />)}
    <path d="M-110,120 Q0,190 110,120 Q0,150 -110,120 Z" fill="#3A0E14" stroke="#FF3A3A" strokeWidth={4} />
  </g>
);
/** a soul-eater: small black winged faceless creature */
export const SoulEater: React.FC<{ x: number; y: number; t: number; s?: number; seed?: number }> = ({ x, y, t, s = 1, seed = 0 }) => {
  const f = Math.sin(t * 14 + seed) * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((side) => <path key={side} d={`M0,0 Q${side * 60},${-50 - f} ${side * 110},${-20 - f} Q${side * 70},0 ${side * 40},20 Z`} fill="#1A1424" stroke={INK} strokeWidth={4} />)}
      <ellipse cx={0} cy={10} rx={34} ry={44} fill="#241C30" stroke={INK} strokeWidth={4} />
      <path d={`M-20,40 q10,30 0,50 M0,44 q-6,34 4,56 M20,40 q-10,30 4,50`} stroke="#1A1424" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** blue energy spiral the rings throw */
export const RingBlast: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number }> = ({ x1, y1, x2, y2, k }) =>
  k <= 0 || k >= 1 ? null : (
    <g opacity={1 - k}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * Math.min(1, k * 2)} y2={y1 + (y2 - y1) * Math.min(1, k * 2)} stroke={RING_BLUE} strokeWidth={40} opacity={0.3} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * Math.min(1, k * 2)} y2={y1 + (y2 - y1) * Math.min(1, k * 2)} stroke="#E8F8FF" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
