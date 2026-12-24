import React from "react";
import { theme } from "../theme";

/**
 * Line icons drawn in code (200×200 viewBox). Each is a list of SVG path
 * strings; the component strokes them with a draw-on reveal.
 */
const ICONS = {
  ship: [
    "M30 128 L170 128 L150 158 L50 158 Z",
    "M100 128 L100 30",
    "M100 36 L100 118 L40 118 Z",
    "M104 44 L104 118 L156 118 Z",
    "M100 30 L122 36 L100 42",
    "M20 172 Q45 162 70 172 T120 172 T170 172 T190 172",
  ],
  chilli: [
    "M118 50 C140 52 150 74 140 100 C126 140 90 168 48 176 C40 178 38 170 46 166 C80 148 100 120 104 86 C106 66 108 52 118 50 Z",
    "M118 50 C118 38 126 28 140 24",
    "M108 56 C112 46 128 44 134 52",
  ],
  tapioca: [
    "M100 40 L100 96",
    "M100 52 C80 30 56 32 44 40 C64 44 82 50 100 62",
    "M100 52 C120 30 144 32 156 40 C136 44 118 50 100 62",
    "M100 70 C76 58 56 62 48 72 C68 72 86 74 100 80",
    "M100 96 C88 120 70 150 60 176",
    "M100 96 C104 126 102 156 100 180",
    "M100 96 C114 120 132 146 146 170",
    "M30 98 L170 98",
  ],
  palm: [
    "M96 180 C100 140 106 100 104 64",
    "M104 64 C80 44 50 46 30 62",
    "M104 64 C92 38 70 26 50 26",
    "M104 64 C116 36 140 28 160 32",
    "M104 64 C130 52 160 58 176 76",
    "M104 64 C104 50 106 38 112 26",
    "M92 76 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
    "M108 82 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
    "M60 180 L150 180",
  ],
  net: [
    "M30 40 L170 40",
    "M40 40 L100 150 L160 40",
    "M60 40 L100 150 L140 40",
    "M80 40 L100 150 L120 40",
    "M48 60 L152 60 M60 82 L140 82 M72 104 L128 104 M86 128 L114 128",
    "M100 150 L100 186",
    "M70 186 L130 186",
  ],
  scroll: [
    "M50 40 L150 40 L150 160 L50 160 Z",
    "M40 34 L160 34 M40 166 L160 166",
    "M68 66 L132 66 M68 88 L132 88 M68 110 L120 110 M68 132 L110 132",
  ],
  book: [
    "M100 52 C80 40 50 38 30 44 L30 160 C50 154 80 156 100 168",
    "M100 52 C120 40 150 38 170 44 L170 160 C150 154 120 156 100 168",
    "M100 52 L100 168",
    "M46 70 L84 72 M46 92 L84 94 M116 72 L154 70 M116 94 L154 92",
  ],
  lamp: [
    "M100 22 C110 40 112 54 100 66 C88 54 90 40 100 22 Z",
    "M64 80 L136 80 L124 100 L76 100 Z",
    "M100 100 L100 150",
    "M70 150 L130 150 L140 176 L60 176 Z",
  ],
  coin: [
    "M100 30 a70 70 0 1 0 0.1 0",
    "M100 52 a48 48 0 1 0 0.1 0",
    "M86 82 L114 82 M86 100 L114 100 M100 82 L100 128",
  ],
  flower: [
    "M100 100 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0",
    "M100 86 C84 56 92 34 100 28 C108 34 116 56 100 86",
    "M114 100 C144 84 166 92 172 100 C166 108 144 116 114 100",
    "M100 114 C116 144 108 166 100 172 C92 166 84 144 100 114",
    "M86 100 C56 116 34 108 28 100 C34 92 56 84 86 100",
    "M110 90 C132 66 152 64 160 68 M90 110 C68 134 48 136 40 132",
  ],
  copperPlate: [
    "M40 50 L160 50 L160 150 L40 150 Z",
    "M54 64 L146 64 M54 82 L146 82 M54 100 L146 100 M54 118 L130 118 M54 136 L110 136",
    "M100 30 L100 50 M100 150 L100 170",
    "M92 22 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
  ],
  gem: [
    "M60 60 L140 60 L170 92 L100 170 L30 92 Z",
    "M30 92 L170 92",
    "M60 60 L80 92 L100 170 L120 92 L140 60",
    "M100 60 L80 92 M100 60 L120 92",
  ],
  coral: [
    "M100 180 L100 120",
    "M100 120 C100 90 80 80 70 50",
    "M100 120 C104 96 124 84 132 56",
    "M84 86 C70 84 56 72 52 58",
    "M118 80 C132 76 148 66 152 50",
    "M100 140 C80 136 66 124 60 110",
    "M70 50 a5 5 0 1 0 0.1 0 M132 56 a5 5 0 1 0 0.1 0 M52 58 a5 5 0 1 0 0.1 0 M152 50 a5 5 0 1 0 0.1 0",
  ],
  temple: [
    "M100 24 L150 70 L50 70 Z",
    "M40 70 L160 70 L160 82 L40 82 Z",
    "M56 82 L56 160 M84 82 L84 160 M116 82 L116 160 M144 82 L144 160",
    "M36 160 L164 160 L170 176 L30 176 Z",
  ],
} as const;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as [IconName, ...IconName[]];

export const Icon: React.FC<{ name: IconName; size?: number; draw?: number; color?: string; glow?: number }> = ({
  name,
  size = 200,
  draw = 1,
  color = theme.goldBright,
  glow = 0.6,
}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
    <defs>
      <filter id={`ig-${name}`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>
    {ICONS[name].map((d, i) => {
      const n = ICONS[name].length;
      // stagger the strokes so the icon draws itself piece by piece
      const p = Math.max(0, Math.min(1, draw * (n + 1) - i * 0.8));
      return (
        <g key={i}>
          <path d={d} fill="none" stroke={color} strokeWidth={8} opacity={0.35 * glow * p} filter={`url(#ig-${name})`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        </g>
      );
    })}
  </svg>
);
