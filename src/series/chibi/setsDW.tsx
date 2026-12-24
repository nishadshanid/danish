import React from "react";
import { INK } from "./Puppet";
import { Svg } from "./props";
import { Cam, GY, PaintSky } from "./sets";

/* Deadpool & Wolverine recap: plain painted backdrops (our own generic places). */
const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ol = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };

export type Place = "grave" | "room" | "lot" | "office" | "bar" | "void" | "street" | "plant" | "dining" | "shop";
const SKY: Record<Place, [string, string, string, string, string]> = {
  // top, mid, low, ground, cloud
  grave: ["#1A2340", "#34466A", "#6A7AA0", "#DDE6F2", "rgba(255,255,255,0.18)"],
  room: ["#F2D8B8", "#F2D8B8", "#EBC8A0", "#B88A5A", "rgba(255,255,255,0)"],
  lot: ["#6AB8F2", "#A8DAF8", "#E8F4FA", "#8A8E98", "rgba(255,255,255,0.7)"],
  office: ["#E8B878", "#E0A862", "#D89A52", "#8A5A34", "rgba(255,255,255,0)"],
  bar: ["#3A2430", "#4A2E38", "#5A3A40", "#2A1A20", "rgba(255,255,255,0)"],
  void: ["#C87A4A", "#E0A86A", "#F0D0A0", "#B89468", "rgba(255,240,220,0.4)"],
  street: ["#5AA8E8", "#9AD0F5", "#DDF0FA", "#70747E", "rgba(255,255,255,0.7)"],
  plant: ["#1E2430", "#2A3444", "#34405A", "#3A4252", "rgba(255,255,255,0)"],
  dining: ["#F5E0B8", "#F2D4A0", "#EEC88A", "#A8744A", "rgba(255,255,255,0)"],
  shop: ["#BFE6F5", "#D8F0FA", "#EAF7FC", "#E8E2D2", "rgba(255,255,255,0)"],
};

const Deco: React.FC<{ place: Place; t: number }> = ({ place, t }) => {
  switch (place) {
    case "grave":
      return (
        <>
          <circle cx={860} cy={420} r={90} fill="#F5F0D8" opacity={0.9} />
          {[60, 330, 930].map((x, i) => (
            <g key={x} transform={`translate(${x} ${GY})`}>
              <path d={`M-50,0 L-50,-${90 + i * 16} Q0,-${150 + i * 16} 50,-${90 + i * 16} L50,0 Z`} fill="#7A8296" {...ol} />
            </g>
          ))}
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(rnd(i, 1) * 1200 + t * 20 * (0.5 + rnd(i, 2))) % 1100} cy={(rnd(i, 3) * 1400 + t * 90 * (0.6 + rnd(i, 4))) % 1380} r={5} fill="#fff" opacity={0.8} />)}
        </>
      );
    case "room":
      return (
        <>
          <rect x={90} y={520} width={300} height={360} rx={10} fill="#BFE6F5" {...ol} />
          <path d="M240,520 L240,880 M90,700 L390,700" stroke={INK} strokeWidth={5} />
          <rect x={0} y={GY - 26} width={1080} height={26} fill="#8A5A34" {...ol} />
        </>
      );
    case "lot":
      return (
        <>
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 96},470 l48,${70 + Math.sin(t * 4 + i) * 6} l48,-${70 + Math.sin(t * 4 + i) * 6} Z`} fill={["#E5333B", "#FFD43B", "#3A8AE8", "#4AD86A"][i % 4]} stroke={INK} strokeWidth={4} />)}
          <path d="M0,470 L1080,470" stroke={INK} strokeWidth={5} />
        </>
      );
    case "office":
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 180} y={240} width={170} height={GY - 240} fill={i % 2 ? "#D89A52" : "#CC8C46"} stroke="#B87A3A" strokeWidth={4} />)}
          <rect x={0} y={GY - 26} width={1080} height={26} fill="#6A4424" {...ol} />
        </>
      );
    case "bar":
      return (
        <>
          <rect x={120} y={560} width={840} height={24} fill="#8A5A34" {...ol} />
          <rect x={120} y={780} width={840} height={24} fill="#8A5A34" {...ol} />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <rect x={160 + i * 90} y={470} width={36} height={90} rx={8} fill={["#4AD86A", "#E8892E", "#3A8AE8", "#C8423A"][i % 4]} {...ol} />
              <rect x={170 + i * 90} y={440} width={16} height={34} fill="#DDD" stroke={INK} strokeWidth={4} />
              <rect x={150 + i * 90} y={700} width={44} height={80} rx={8} fill={["#E8C86A", "#C8423A", "#4AD86A"][i % 3]} {...ol} />
            </g>
          ))}
          <circle cx={540} cy={330} r={70} fill="#FFD43B" opacity={0.25} />
          <rect x={0} y={GY - 150} width={1080} height={150} fill="#6A4424" {...ol} />
          <rect x={0} y={GY - 170} width={1080} height={30} rx={8} fill="#B07A4A" {...ol} />
        </>
      );
    case "void":
      return (
        <>
          <path d={`M0,${GY} L0,${GY - 120} Q200,${GY - 260} 380,${GY - 130} Q560,${GY - 60} 720,${GY - 180} Q900,${GY - 300} 1080,${GY - 140} L1080,${GY} Z`} fill="#A87E54" {...ol} />
          {[[120, 0, 1], [900, 20, 1.2], [620, -10, 0.8]].map(([x, dy, s], i) => (
            <g key={i} transform={`translate(${x} ${GY + dy}) scale(${s})`}>
              <circle cx={0} cy={-44} r={44} fill="#3A3F52" {...ol} />
              <circle cx={0} cy={-44} r={18} fill="#B89468" stroke={INK} strokeWidth={4} />
              <rect x={50} y={-70} width={80} height={70} fill="#C8A070" {...ol} transform="rotate(-8 90 -35)" />
              <path d="M-90,0 l20,-90 l30,90 Z" fill="#8A929E" {...ol} />
            </g>
          ))}
        </>
      );
    case "street":
      return (
        <>
          {Array.from({ length: 7 }, (_, i) => {
            const h = 380 + rnd(i, 7) * 360, w = 170;
            return (
              <g key={i}>
                <rect x={-30 + i * 168} y={GY - h} width={w} height={h} fill={["#C8B8A0", "#B8A890", "#D8C8B0"][i % 3]} {...ol} />
                {Array.from({ length: Math.floor(h / 90) }, (_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-12 + i * 168 + c * 50} y={GY - h + 30 + r * 90} width={30} height={46} rx={4} fill="#BFE6F5" stroke={INK} strokeWidth={3} />))}
              </g>
            );
          })}
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 230} y={GY + 220} width={130} height={22} fill="#F2EDE2" />)}
        </>
      );
    case "plant":
      return (
        <>
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={40 + i * 220} y={200} width={40} height={GY - 200} fill="#2A3444" stroke={INK} strokeWidth={4} />)}
          {[320, 620, 900].map((y, i) => <path key={y} d={`M0,${y} L1080,${y + (i % 2 ? 30 : -30)}`} stroke="#4A586E" strokeWidth={24} />)}
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={90 + i * 130} cy={260} r={12} fill={Math.sin(t * 6 + i) > 0 ? "#FFD43B" : "#7A6A2A"} stroke={INK} strokeWidth={3} />)}
        </>
      );
    case "dining":
      return (
        <>
          <rect x={120} y={430} width={250} height={300} rx={10} fill="#3A4A7A" {...ol} />
          {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={150 + rnd(i, 2) * 190} cy={460 + rnd(i, 3) * 220} r={4} fill="#fff" />)}
          <path d="M700,380 L700,470 M640,470 L760,470 L740,560 L660,560 Z" fill="#FFD43B" {...ol} />
          <circle cx={700} cy={640} r={200} fill="#FFE9A8" opacity={0.22} />
          <rect x={0} y={GY - 26} width={1080} height={26} fill="#8A5A34" {...ol} />
        </>
      );
    case "shop":
      return (
        <>
          {[640, 1150].map((y) => <rect key={y} x={60} y={y} width={960} height={30} rx={8} fill="#B07A4A" {...ol} />)}
          <rect x={60} y={300} width={30} height={GY - 300} fill="#8A5A34" {...ol} />
          <rect x={990} y={300} width={30} height={GY - 300} fill="#8A5A34" {...ol} />
        </>
      );
  }
};

/** a whole backdrop under a camera; children ride the same camera */
export const Stage: React.FC<{ place: Place; t: number; z?: number; x?: number; y?: number; oy?: number; rot?: number; children?: React.ReactNode }> = ({ place, t, z = 1.15, x = 0, y = 0, oy = 1450, rot = 0, children }) => {
  const [top, mid, low, ground, cloud] = SKY[place];
  return (
    <Cam z={z * 1.1} x={x} y={y} oy={oy} rot={rot}>
      <PaintSky top={top} mid={mid} low={low} cloud={cloud} t={t} seed={place.length} />
      <Svg>
        <rect x={-200} y={GY} width={1480} height={1920 - GY + 200} fill={ground} />
        <line x1={-200} y1={GY} x2={1280} y2={GY} stroke={INK} strokeWidth={5} />
        <Deco place={place} t={t} />
      </Svg>
      {children}
    </Cam>
  );
};
