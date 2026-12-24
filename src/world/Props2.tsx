import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { fonts } from "../theme";

/* Props for the channel-intro worlds. All SVG, 1080×1920 space, deterministic. */

// ─── Playing card ─────────────────────────────────────────────────────────
const Bust: React.FC<{ kind: "jack" | "danish"; w: number }> = ({ kind, w }) => {
  const s = w / 300;
  return (
    <g transform={`scale(${s})`}>
      <path d="M-95,150 Q-90,40 0,30 Q90,40 95,150 Z" fill={kind === "jack" ? "#B8322A" : "#1F8A8A"} />
      <rect x={-18} y={0} width={36} height={40} fill="#8D5A3B" />
      <circle cx={0} cy={-30} r={52} fill="#8D5A3B" />
      {kind === "jack" ? (
        <>
          <path d="M-58,-48 Q0,-120 58,-48 L48,-38 Q0,-70 -48,-38 Z" fill="#2A4A9A" />
          <path d="M-60,-50 L-75,-30 L-50,-40 Z" fill="#F0CB74" />
          <rect x={-60} y={-56} width={120} height={14} fill="#F0CB74" />
          <path d="M-30,10 Q0,40 30,10" stroke="#F0CB74" strokeWidth={6} fill="none" />
        </>
      ) : (
        <>
          <path d="M-52,-36 A52,52 0 0 1 52,-44 Q20,-82 -14,-70 Q-44,-66 -52,-36 Z" fill="#1B1410" />
          <path d="M-46,-24 Q-42,30 0,30 Q42,30 48,-22 L34,-14 Q20,0 0,-2 Q-24,0 -34,-20 Z" fill="#1B1410" />
          <path d="M-14,4 Q0,12 14,4" stroke="#F4E9CF" strokeWidth={4} fill="none" />
        </>
      )}
      <circle cx={-18} cy={-34} r={6} fill="#1B1410" />
      <circle cx={18} cy={-34} r={6} fill="#1B1410" />
    </g>
  );
};

/** `flip` 0 = JACK face, 1 = DANISH face (scaleX flip through the edge). */
export const PlayingCard: React.FC<{ x: number; y: number; w: number; flip: number; rot?: number; glow?: number }> = ({ x, y, w, flip, rot = 0, glow = 0.6 }) => {
  const h = w * 1.42;
  const sx = Math.abs(Math.cos(flip * Math.PI)) || 0.001;
  const face: "jack" | "danish" = flip < 0.5 ? "jack" : "danish";
  const red = face === "jack" ? "#B8322A" : "#1F8A8A";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} 1)`} style={{ filter: `drop-shadow(0 0 ${30 * glow}px rgba(240,203,116,${0.6 * glow}))` }}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.07} fill="#FBF6EA" />
      <rect x={-w / 2 + w * 0.05} y={-h / 2 + w * 0.05} width={w * 0.9} height={h - w * 0.1} rx={w * 0.05} fill="none" stroke="#D4A84B" strokeWidth={w * 0.015} />
      <text x={-w / 2 + w * 0.12} y={-h / 2 + w * 0.2} textAnchor="middle" fontFamily={fonts.latin} fontWeight={700} fontSize={w * 0.14} fill={red}>{face === "jack" ? "J" : "D"}</text>
      <text x={w / 2 - w * 0.12} y={h / 2 - w * 0.1} textAnchor="middle" fontFamily={fonts.latin} fontWeight={700} fontSize={w * 0.14} fill={red} transform={`rotate(180 ${w / 2 - w * 0.12} ${h / 2 - w * 0.14})`}>{face === "jack" ? "J" : "D"}</text>
      <g transform={`translate(0 ${-h * 0.04})`}>
        <Bust kind={face} w={w * 0.75} />
      </g>
      <text x={0} y={h * 0.38} textAnchor="middle" fontFamily={fonts.latin} fontWeight={700} fontSize={w * 0.1} letterSpacing={w * 0.01} fill={red}>{face === "jack" ? "JACK" : "DANISH"}</text>
    </g>
  );
};

// ─── Football ground ──────────────────────────────────────────────────────
/** Pitch with stripes, floodlights and a goal; `ball` 0→1 shot progress. */
export const FootballGround: React.FC<{ ball: number; kickX: number; kickY: number }> = ({ ball, kickX, kickY }) => {
  const frame = useCurrentFrame();
  const gx = 760;
  const gy = 1180;
  // ball flight: quadratic from foot to top corner of the goal
  const tx = gx + 150;
  const ty = gy - 140;
  const cx = (kickX + tx) / 2;
  const cy = Math.min(kickY, ty) - 360;
  const b = Math.min(1, ball);
  const bx = (1 - b) * (1 - b) * kickX + 2 * (1 - b) * b * cx + b * b * tx;
  const by = (1 - b) * (1 - b) * kickY + 2 * (1 - b) * b * cy + b * b * ty;
  const hit = ball >= 1 ? Math.max(0, 1 - (ball - 1) * 3) : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      {/* stands */}
      <rect x={0} y={880} width={1080} height={200} fill="#3A4660" />
      {new Array(60).fill(0).map((_, i) => (
        <circle key={i} cx={(i % 30) * 37 + 10} cy={920 + Math.floor(i / 30) * 60 + Math.sin(frame / 6 + i) * 3} r={12} fill={["#E85D5D", "#F0CB74", "#5DA9E8", "#E8E2D6"][i % 4]} opacity={0.75} />
      ))}
      {/* floodlights */}
      {[90, 990].map((x) => (
        <g key={x}>
          <line x1={x} y1={1080} x2={x} y2={470} stroke="#9AA3B2" strokeWidth={10} />
          <rect x={x - 60} y={430} width={120} height={50} rx={6} fill="#E8EEF5" />
          <circle cx={x} cy={455} r={110} fill="#FFFDE8" opacity={0.25} />
        </g>
      ))}
      {/* pitch */}
      <rect x={0} y={1080} width={1080} height={840} fill="#3E9A47" />
      {new Array(7).fill(0).map((_, i) => <rect key={i} x={0} y={1080 + i * 130} width={1080} height={65} fill="#46A84F" />)}
      <path d="M0,1500 L1080,1500" stroke="#EAF5E8" strokeWidth={6} opacity={0.8} />
      <ellipse cx={300} cy={1500} rx={200} ry={60} fill="none" stroke="#EAF5E8" strokeWidth={6} opacity={0.8} />
      {/* goal */}
      <g>
        {new Array(9).fill(0).map((_, i) => (
          <line key={`v${i}`} x1={gx + i * 30 + Math.sin(frame / 3 + i) * 8 * hit} y1={gy - 240} x2={gx + i * 30 + 20} y2={gy} stroke="#fff" strokeWidth={2} opacity={0.55} />
        ))}
        {new Array(8).fill(0).map((_, i) => (
          <line key={`h${i}`} x1={gx} y1={gy - 240 + i * 30} x2={gx + 260} y2={gy - 240 + i * 30 + Math.sin(frame / 3 + i) * 10 * hit} stroke="#fff" strokeWidth={2} opacity={0.55} />
        ))}
        <path d={`M${gx},${gy} L${gx},${gy - 250} L${gx + 280},${gy - 250} L${gx + 280},${gy}`} fill="none" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
      </g>
      {/* cricket bat on the touchline */}
      <g transform="translate(120 1640) rotate(-70)">
        <rect x={-12} y={-140} width={24} height={70} rx={8} fill="#5A3A20" />
        <rect x={-30} y={-80} width={60} height={200} rx={20} fill="#E8C98A" />
      </g>
      {/* ball */}
      {ball > 0 && (
        <g transform={`translate(${bx} ${by}) rotate(${ball * 720})`}>
          <circle r={34} fill="#fff" stroke="#222" strokeWidth={3} />
          <path d="M0,-12 L11,-4 L7,10 L-7,10 L-11,-4 Z" fill="#222" />
          {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0,-34 L0,-22" stroke="#222" strokeWidth={4} transform={`rotate(${a})`} />)}
        </g>
      )}
      {ball <= 0 && <circle cx={kickX} cy={kickY} r={34} fill="#fff" stroke="#222" strokeWidth={3} />}
    </svg>
  );
};

// ─── Music stage ──────────────────────────────────────────────────────────
const Note: React.FC<{ x: number; y: number; s: number; color: string; double?: boolean }> = ({ x, y, s, color, double }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <ellipse cx={0} cy={0} rx={14} ry={10} transform="rotate(-20)" />
    <rect x={10} y={-60} width={5} height={60} />
    {double ? (
      <>
        <ellipse cx={46} cy={-8} rx={14} ry={10} transform="rotate(-20 46 -8)" />
        <rect x={56} y={-68} width={5} height={60} />
        <path d="M10,-60 L61,-68 L61,-56 L10,-48 Z" />
      </>
    ) : (
      <path d="M15,-60 Q40,-50 32,-26 Q30,-44 15,-46 Z" />
    )}
  </g>
);

export const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const notes = useMemo(() => new Array(10).fill(0).map((_, i) => ({ x: 150 + random(`n${i}`) * 780, sp: 1.2 + random(`ns${i}`) * 1.5, ph: random(`np${i}`), c: ["#F0CB74", "#7CD3F2", "#FF8FA3"][i % 3], d: i % 3 === 0 })), []);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4D0" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFF4D0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0B0A1E" />
      <rect x={0} y={300} width={1080} height={900} fill="#15123A" />
      {/* truss */}
      <rect x={60} y={360} width={960} height={26} fill="#2A2A3A" />
      {new Array(16).fill(0).map((_, i) => <line key={i} x1={60 + i * 60} y1={360} x2={90 + i * 60} y2={386} stroke="#4A4A5A" strokeWidth={3} />)}
      {/* LED wall */}
      {new Array(8 * 5).fill(0).map((_, i) => {
        const c = i % 8;
        const r = Math.floor(i / 8);
        const v = 0.25 + 0.25 * Math.sin(frame / 8 + c * 0.7 + r);
        return <rect key={i} x={160 + c * 95} y={430 + r * 95} width={86} height={86} rx={8} fill={`rgba(124,211,242,${v})`} />;
      })}
      {/* spotlights */}
      {[180, 540, 900].map((x, i) => {
        const a = Math.sin(frame / 30 + i * 2) * 18;
        return <path key={x} d={`M${x},386 L${x - 220},1350 L${x + 220},1350 Z`} fill="url(#beam)" transform={`rotate(${a} ${x} 386)`} opacity={0.55} />;
      })}
      {/* stage floor */}
      <rect x={0} y={1200} width={1080} height={120} fill="#2A1E1A" />
      <rect x={0} y={1200} width={1080} height={10} fill="#F0CB74" opacity={0.6} />
      <rect x={0} y={1320} width={1080} height={600} fill="#07060F" />
      {/* notes */}
      {notes.map((n, i) => {
        const p = ((frame / 30) * 0.35 * n.sp + n.ph) % 1;
        return <Note key={i} x={n.x + Math.sin(p * 6 + i) * 30} y={1150 - p * 800} s={1.1} color={n.c} double={n.d} />;
      })}
      {/* crowd */}
      {new Array(14).fill(0).map((_, i) => {
        const x = 40 + i * 76;
        const up = Math.sin(frame / 7 + i * 1.3) > 0.3;
        return (
          <g key={i} fill="#000">
            <circle cx={x} cy={1600 + (i % 2) * 40} r={34} />
            <rect x={x - 46} y={1630 + (i % 2) * 40} width={92} height={300} rx={30} />
            {up && <rect x={x + 22} y={1480 + (i % 2) * 40} width={16} height={130} rx={8} transform={`rotate(12 ${x + 30} ${1600})`} />}
          </g>
        );
      })}
    </svg>
  );
};

// ─── Cinema hall ──────────────────────────────────────────────────────────
export const CinemaHall: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <linearGradient id="proj" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#CFE8FF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#CFE8FF" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0A0710" />
      {/* screen */}
      <rect x={60} y={260} width={960} height={540} rx={10} fill="#1A1A2A" />
      <g opacity={flick}>
        <rect x={80} y={280} width={920} height={500} fill="#F2B36A" />
        <rect x={80} y={530} width={920} height={250} fill="#3E7A4A" />
        <circle cx={700} cy={460} r={70} fill="#FFE7A8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${140 + i * 190},780 L${200 + i * 190},${560 - (i % 2) * 60} L${260 + i * 190},780 Z`} fill="#2E5E3A" />
        ))}
        <rect x={((frame * 4) % 1100) - 100} y={600} width={60} height={30} rx={10} fill="#C0392B" />
      </g>
      {/* projector beam from the back */}
      <path d="M540,1950 L80,280 L1000,280 Z" fill="url(#proj)" opacity={0.35 * flick} />
      {/* curtains */}
      <path d="M0,200 L120,200 Q90,520 130,880 L0,880 Z" fill="#7A1E2A" />
      <path d="M1080,200 L960,200 Q990,520 950,880 L1080,880 Z" fill="#7A1E2A" />
      {/* rows of seats */}
      {[0, 1, 2].map((r) => (
        <g key={r}>
          {new Array(7 + r).fill(0).map((_, i) => {
            const w = 130 + r * 18;
            const x = 540 - ((7 + r) * w) / 2 + i * w;
            const y = 1050 + r * 260;
            return (
              <g key={i}>
                <rect x={x + 6} y={y} width={w - 12} height={150 + r * 20} rx={26} fill={r === 2 ? "#5A1A24" : "#7A2230"} />
                {r < 2 && random(`aud${r}${i}`) > 0.35 && <circle cx={x + w / 2} cy={y - 30} r={34 + r * 4} fill="#05040A" />}
              </g>
            );
          })}
        </g>
      ))}
      {children}
    </svg>
  );
};

// ─── Telescope & planets ─────────────────────────────────────────────────
export const Telescope: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1={0} y1={0} x2={-60} y2={180} stroke="#C9CED3" strokeWidth={8} />
    <line x1={0} y1={0} x2={60} y2={180} stroke="#C9CED3" strokeWidth={8} />
    <line x1={0} y1={0} x2={0} y2={180} stroke="#C9CED3" strokeWidth={8} />
    <g transform="rotate(-32)">
      <rect x={-40} y={-22} width={230} height={44} rx={10} fill="#E8E2D6" />
      <rect x={180} y={-30} width={40} height={60} rx={8} fill="#D4A84B" />
      <rect x={-70} y={-12} width={34} height={24} rx={6} fill="#3A3A4A" />
    </g>
  </g>
);

export const Planets: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <g transform={`translate(780 520) rotate(${-15 + Math.sin(frame / 60) * 3})`}>
        <circle r={110} fill="#E8B76A" />
        <path d="M-110,0 Q0,40 110,0 Q0,10 -110,0" fill="#C98E4A" opacity={0.7} />
        <ellipse rx={210} ry={42} fill="none" stroke="#F4D9A0" strokeWidth={14} opacity={0.85} />
        <path d="M-110,0 A110,110 0 0 1 110,0" fill="#E8B76A" />
      </g>
      <circle cx={260} cy={360} r={56} fill="#7CA7E8" />
      <circle cx={244} cy={348} r={56} fill="#9CC2F5" opacity={0.6} />
      {/* shooting star */}
      {(() => {
        const p = (frame / 75) % 1;
        return <line x1={100 + p * 900} y1={180 + p * 260} x2={40 + p * 900} y2={160 + p * 260} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />;
      })()}
    </svg>
  );
};

// ─── Study room ───────────────────────────────────────────────────────────
/** Room with window light, bookshelf and an easel; `paint` 0→1 paints the canvas. */
export const StudyRoom: React.FC<{ paint: number }> = ({ paint }) => {
  const spines = useMemo(() => new Array(36).fill(0).map((_, i) => ({ w: 22 + random(`sp${i}`) * 18, h: 120 + random(`sh${i}`) * 50, c: ["#C0392B", "#2E7D6B", "#D4A84B", "#3A6EA5", "#8E5A9A", "#E8E2D6"][i % 6] })), []);
  const strokes = [
    { d: "M640,900 L960,900 L960,1130 L640,1130 Z", c: "#9CCBEA" },
    { d: "M640,1050 Q720,980 800,1040 Q880,990 960,1050 L960,1130 L640,1130 Z", c: "#4C9446" },
    { d: "M880,960 m-34,0 a34,34 0 1,0 68,0 a34,34 0 1,0 -68,0", c: "#F2C14E" },
    { d: "M720,1110 Q725,1030 740,990", c: "#7A5A3A", stroke: true },
    { d: "M740,990 Q700,970 680,985 M740,990 Q780,965 800,980 M740,990 Q735,955 715,950", c: "#2F7A3A", stroke: true },
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <rect width={1080} height={1920} fill="#E9D8BE" />
      <rect x={0} y={1420} width={1080} height={500} fill="#9A6A44" />
      {new Array(8).fill(0).map((_, i) => <line key={i} x1={0} y1={1440 + i * 60} x2={1080} y2={1440 + i * 60} stroke="#8A5C38" strokeWidth={3} />)}
      {/* window */}
      <rect x={80} y={300} width={360} height={460} rx={8} fill="#BFE3F5" stroke="#FFF8EE" strokeWidth={16} />
      <line x1={260} y1={300} x2={260} y2={760} stroke="#FFF8EE" strokeWidth={10} />
      <line x1={80} y1={530} x2={440} y2={530} stroke="#FFF8EE" strokeWidth={10} />
      <path d="M440,760 L720,1420 L240,1420 L80,760 Z" fill="#FFF6D8" opacity={0.35} />
      {/* bookshelf */}
      <rect x={560} y={240} width={460} height={560} fill="#7A5236" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={575} y={260 + r * 180} width={430} height={160} fill="#5A3A24" />
          {(() => {
            let x = 585;
            return spines.slice(r * 12, r * 12 + 12).map((s, i) => {
              const el = <rect key={i} x={x} y={420 + r * 180 - s.h * 0.9} width={s.w} height={s.h * 0.9} fill={s.c} />;
              x += s.w + 3;
              return x < 1000 ? el : null;
            });
          })()}
        </g>
      ))}
      {/* easel */}
      <line x1={800} y1={860} x2={700} y2={1420} stroke="#7A5236" strokeWidth={14} />
      <line x1={800} y1={860} x2={900} y2={1420} stroke="#7A5236" strokeWidth={14} />
      <rect x={620} y={880} width={360} height={270} fill="#FFFDF6" stroke="#C9B48C" strokeWidth={6} />
      {strokes.map((s, i) => {
        const p = Math.max(0, Math.min(1, paint * strokes.length - i));
        return s.stroke ? (
          <path key={i} d={s.d} fill="none" stroke={s.c} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        ) : (
          <path key={i} d={s.d} fill={s.c} opacity={p} />
        );
      })}
      <rect x={630} y={1150} width={340} height={14} fill="#7A5236" />
      {/* lamp */}
      <path d="M140,1180 L230,1180 L210,1110 L160,1110 Z" fill="#F0CB74" />
      <line x1={185} y1={1180} x2={185} y2={1420} stroke="#5A3A24" strokeWidth={8} />
      <circle cx={185} cy={1200} r={120} fill="#FFE7A8" opacity={0.2} />
    </svg>
  );
};

// ─── Plane ────────────────────────────────────────────────────────────────
export const Plane: React.FC<{ x: number; y: number; angle: number; s?: number }> = ({ x, y, angle, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={14} fill="#F4F6F8" />
    <path d="M-10,-4 L-40,-60 L-24,-60 L20,-4 Z" fill="#DDE3EA" />
    <path d="M-10,4 L-40,60 L-24,60 L20,4 Z" fill="#C9D1DA" />
    <path d="M-60,-4 L-74,-30 L-64,-30 L-48,-4 Z" fill="#C0392B" />
    <circle cx={50} cy={-3} r={5} fill="#3A6EA5" />
  </g>
);

// ─── Topic cards for the montage ──────────────────────────────────────────
export type TopicIcon = "ball" | "guitar" | "film" | "scroll" | "planet" | "plate" | "book";
export const TopicGlyph: React.FC<{ icon: TopicIcon }> = ({ icon }) => {
  switch (icon) {
    case "ball":
      return (
        <g>
          <circle r={40} fill="#fff" stroke="#222" strokeWidth={4} />
          <path d="M0,-14 L13,-5 L8,11 L-8,11 L-13,-5 Z" fill="#222" />
        </g>
      );
    case "guitar":
      return (
        <g transform="rotate(-35)">
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#5A3A20" strokeWidth={9} />
          <ellipse cx={0} cy={18} rx={30} ry={26} fill="#D9822B" />
          <ellipse cx={0} cy={-10} rx={22} ry={18} fill="#D9822B" />
          <circle cx={0} cy={4} r={7} fill="#3A2614" />
        </g>
      );
    case "film":
      return (
        <g>
          <circle r={42} fill="#2A2A3A" />
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={0} cy={-24} r={9} fill="#9AA3B2" transform={`rotate(${a})`} />)}
          <circle r={7} fill="#9AA3B2" />
        </g>
      );
    case "scroll":
      return (
        <g>
          <rect x={-34} y={-40} width={68} height={80} fill="#F4E8C8" />
          <rect x={-42} y={-46} width={84} height={12} rx={6} fill="#B8935A" />
          <rect x={-42} y={34} width={84} height={12} rx={6} fill="#B8935A" />
          <text x={0} y={12} textAnchor="middle" fontFamily={fonts.ml} fontWeight={800} fontSize={40} fill="#5A3A1A">അ</text>
        </g>
      );
    case "planet":
      return (
        <g transform="rotate(-18)">
          <circle r={30} fill="#E8B76A" />
          <ellipse rx={56} ry={13} fill="none" stroke="#F4D9A0" strokeWidth={6} />
        </g>
      );
    case "plate":
      return (
        <g>
          <ellipse rx={50} ry={20} fill="#C9CED3" />
          <ellipse cx={-12} cy={-4} rx={20} ry={9} fill="#F2CF6B" />
          <ellipse cx={20} cy={-3} rx={13} ry={7} fill="#C2452D" />
        </g>
      );
    case "book":
      return (
        <g>
          <path d="M0,-30 L-48,-38 L-48,30 L0,38 Z" fill="#F6F0E0" stroke="#7A2E2E" strokeWidth={4} />
          <path d="M0,-30 L48,-38 L48,30 L0,38 Z" fill="#fff" stroke="#7A2E2E" strokeWidth={4} />
        </g>
      );
  }
};

/** Cards orbiting a centre; `spread` 0 = stacked at centre, 1 = full orbit. */
export const OrbitCards: React.FC<{ cx: number; cy: number; r: number; spread: number; layer: "back" | "front"; cards: { icon: TopicIcon; label: string; color: string }[] }> = ({ cx, cy, r, spread, layer, cards }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      {cards.map((c, i) => {
        const a = (i / cards.length) * Math.PI * 2 + frame / 70;
        const x = cx + Math.cos(a) * r * spread;
        const y = cy + Math.sin(a) * r * 0.55 * spread;
        const depth = (Math.sin(a) + 1) / 2;
        if ((layer === "front") !== Math.sin(a) >= 0) return null;
        const s = 0.75 + depth * 0.35;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.6 + depth * 0.4} style={{ filter: depth < 0.3 ? "blur(1.5px)" : undefined }}>
            <rect x={-95} y={-120} width={190} height={240} rx={26} fill="#121620" stroke={c.color} strokeWidth={5} />
            <g transform="translate(0 -20)">
              <TopicGlyph icon={c.icon} />
            </g>
            <text x={0} y={90} textAnchor="middle" fontFamily={fonts.ml} fontWeight={800} fontSize={30} fill="#fff">{c.label}</text>
          </g>
        );
      })}
    </svg>
  );
};
