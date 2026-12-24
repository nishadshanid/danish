import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { fonts } from "../theme";

/** Cassava plant: slender jointed stem, palmate leaves on red petioles. `grow` 0→1. */
export const KappaPlant: React.FC<{ x: number; base: number; h: number; grow?: number; seed?: string; glow?: number }> = ({ x, base, h, grow = 1, seed = "k", glow = 0 }) => {
  const frame = useCurrentFrame();
  const g = Math.max(0.001, grow);
  const sway = Math.sin(frame / 25 + random(seed) * 5) * 2;
  const leaf = (lx: number, ly: number, r: number, rot: number, key: string) => (
    <g key={key} transform={`translate(${lx} ${ly}) rotate(${rot + sway})`}>
      {[-60, -30, 0, 30, 60, -85, 85].slice(0, 7).map((a, i) => (
        <ellipse key={i} cx={0} cy={-r * 0.5} rx={r * 0.12} ry={r * 0.5} fill={i % 2 ? "#3E8E3A" : "#4FA347"} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.08} fill="#B0413E" />
    </g>
  );
  const top = base - h * g;
  return (
    <g style={{ filter: glow ? `drop-shadow(0 0 ${12 * glow}px rgba(160,255,140,${0.7 * glow}))` : undefined }}>
      <path d={`M${x},${base} Q${x + 6},${base - h * g * 0.5} ${x + sway},${top}`} stroke="#8C7A5E" strokeWidth={Math.max(3, h * 0.03)} fill="none" strokeLinecap="round" />
      {[0.25, 0.45, 0.65].map((t) => (
        <circle key={t} cx={x + 3} cy={base - h * g * t} r={Math.max(2, h * 0.018)} fill="#6E5E44" />
      ))}
      {g > 0.3 && (
        <>
          <path d={`M${x + sway},${top + h * 0.15} L${x - h * 0.16 * g},${top + h * 0.05}`} stroke="#B0413E" strokeWidth={2} />
          <path d={`M${x + sway},${top + h * 0.12} L${x + h * 0.18 * g},${top + h * 0.02}`} stroke="#B0413E" strokeWidth={2} />
          {leaf(x - h * 0.16 * g, top + h * 0.05, h * 0.28 * g, -35, "a")}
          {leaf(x + h * 0.18 * g, top + h * 0.02, h * 0.3 * g, 35, "b")}
        </>
      )}
      {leaf(x + sway, top, h * 0.34 * g, 0, "c")}
    </g>
  );
};

/** Steel plate with mashed kappa and a bowl of fish curry, with rising steam. */
export const Plate: React.FC<{ x: number; y: number; w: number; glow?: number }> = ({ x, y, w, glow = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`} style={{ filter: glow ? `drop-shadow(0 0 ${30 * glow}px rgba(255,200,100,${0.8 * glow}))` : undefined }}>
      <ellipse cx={0} cy={w * 0.08} rx={w * 0.55} ry={w * 0.16} fill="rgba(0,0,0,0.25)" />
      <ellipse cx={0} cy={0} rx={w * 0.5} ry={w * 0.18} fill="#B9C0C6" />
      <ellipse cx={0} cy={-w * 0.01} rx={w * 0.44} ry={w * 0.15} fill="#D9DEE2" />
      {/* kappa mash */}
      {[[-0.18, -0.03, 0.12], [-0.08, -0.06, 0.1], [-0.24, -0.08, 0.08], [-0.12, -0.11, 0.08]].map(([a, b, r], i) => (
        <ellipse key={i} cx={w * a} cy={w * b} rx={w * r} ry={w * r * 0.6} fill={i % 2 ? "#F2CF6B" : "#EBC25A"} />
      ))}
      <path d={`M${-w * 0.2},${-w * 0.12} q${w * 0.03},${-w * 0.03} ${w * 0.06},0`} stroke="#3E8E3A" strokeWidth={w * 0.012} fill="none" />
      {/* curry bowl */}
      <ellipse cx={w * 0.2} cy={-w * 0.02} rx={w * 0.15} ry={w * 0.06} fill="#8E949A" />
      <ellipse cx={w * 0.2} cy={-w * 0.035} rx={w * 0.13} ry={w * 0.045} fill="#C2452D" />
      <ellipse cx={w * 0.18} cy={-w * 0.04} rx={w * 0.06} ry={w * 0.015} fill="#E8A87C" />
      {/* steam */}
      {[0, 1, 2].map((i) => {
        const p = ((frame / 45 + i / 3) % 1);
        return (
          <path
            key={i}
            d={`M${-w * 0.15 + i * w * 0.15},${-w * 0.1 - p * w * 0.5} q${w * 0.04},${-w * 0.06} 0,${-w * 0.12} q${-w * 0.04},${-w * 0.06} 0,${-w * 0.12}`}
            stroke="#fff"
            strokeWidth={w * 0.012}
            fill="none"
            strokeLinecap="round"
            opacity={0.5 * Math.sin(p * Math.PI)}
          />
        );
      })}
    </g>
  );
};

/** Clay rice pot; `fill` 0…1 rice level; grains drain out while `draining`. */
export const Pot: React.FC<{ x: number; y: number; w: number; fill?: number; draining?: number }> = ({ x, y, w, fill = 0, draining = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={w * 0.5} rx={w * 0.55} ry={w * 0.08} fill="rgba(0,0,0,0.25)" />
      <path d={`M${-w * 0.3},${-w * 0.35} Q${-w * 0.62},${w * 0.05} ${-w * 0.35},${w * 0.45} L${w * 0.35},${w * 0.45} Q${w * 0.62},${w * 0.05} ${w * 0.3},${-w * 0.35} Z`} fill="#A4532F" />
      <path d={`M${-w * 0.45},${0} Q0,${w * 0.08} ${w * 0.45},0`} stroke="#7E3B1F" strokeWidth={w * 0.03} fill="none" />
      <ellipse cx={0} cy={-w * 0.36} rx={w * 0.33} ry={w * 0.07} fill="#5A2A14" />
      {fill > 0 && <ellipse cx={0} cy={-w * 0.36 + (1 - fill) * w * 0.05} rx={w * 0.3 * fill} ry={w * 0.05 * fill} fill="#F4F0E4" />}
      {draining > 0 &&
        new Array(14).fill(0).map((_, i) => {
          const p = ((frame / 20 + i / 14) % 1);
          return <ellipse key={i} cx={w * 0.5 + (random(`g${i}`) - 0.5) * w * 0.1} cy={w * 0.2 + p * w * 0.5} rx={w * 0.012} ry={w * 0.02} fill="#F4F0E4" opacity={draining * (1 - p)} />;
        })}
    </g>
  );
};

/** Layered stylised sea with moving waves. */
export const Sea: React.FC<{ top: number; colors?: string[] }> = ({ top, colors = ["#2F5E86", "#264E73", "#1D3F5E", "#16314A"] }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <rect x={0} y={top} width={1080} height={1920 - top} fill={colors[0]} />
      {colors.map((c, k) => {
        const y0 = top + k * 140 + 30;
        const amp = 10 + k * 5;
        const len = 160 + k * 60;
        const off = (frame * (1 + k * 0.6)) % len;
        let d = `M${-len + off},${y0}`;
        for (let x = -len; x <= 1080 + len; x += len / 2) d += ` q${len / 4},${-amp} ${len / 2},0`;
        d += ` L1200,1920 L-200,1920 Z`;
        return <path key={k} d={d} fill={c} transform={`translate(${-off} 0)`} />;
      })}
    </svg>
  );
};

/** 16th–17th c. Portuguese carrack, side view. */
export const Carrack: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const frame = useCurrentFrame();
  const rock = Math.sin(frame / 18) * 2.5;
  const heave = Math.sin(frame / 22) * 6;
  const s = w / 400;
  return (
    <g transform={`translate(${x} ${y + heave}) rotate(${rock}) scale(${s})`}>
      <path d="M-200,0 Q-190,60 -120,70 L140,70 Q200,55 210,-10 L170,-20 L150,0 L-150,0 L-170,-30 Z" fill="#6B3E22" />
      <path d="M-190,20 L200,20" stroke="#4A2814" strokeWidth={8} />
      <path d="M-170,-30 L-170,-70 L-100,-70 L-100,0" fill="#7E4A28" />
      <path d="M150,0 L150,-50 L200,-50 L210,-10" fill="#7E4A28" />
      {[-120, 10, 120].map((mx, i) => (
        <g key={i}>
          <line x1={mx} y1={0} x2={mx} y2={i === 1 ? -330 : -250} stroke="#4A2814" strokeWidth={8} />
          <path d={`M${mx - (i === 1 ? 95 : 70)},${i === 1 ? -300 : -225} Q${mx},${i === 1 ? -280 : -210} ${mx + (i === 1 ? 95 : 70)},${i === 1 ? -300 : -225} L${mx + (i === 1 ? 85 : 62)},${i === 1 ? -150 : -115} Q${mx},${i === 1 ? -120 : -95} ${mx - (i === 1 ? 85 : 62)},${i === 1 ? -150 : -115} Z`} fill="#F1E7D0" />
          {i === 1 && (
            <g>
              <rect x={mx - 10} y={-262} width={20} height={80} fill="#B8322A" />
              <rect x={mx - 38} y={-234} width={76} height={20} fill="#B8322A" />
            </g>
          )}
          <path d={`M${mx},${i === 1 ? -330 : -250} l${30 + Math.sin(frame / 6 + i) * 6},6 l-30,8 Z`} fill="#B8322A" />
        </g>
      ))}
      <line x1={-200} y1={-10} x2={-280} y2={-60} stroke="#4A2814" strokeWidth={6} />
    </g>
  );
};

/** 1940s cargo steamer silhouette with rice sacks. */
export const Steamer: React.FC<{ x: number; y: number; w: number; dim?: number }> = ({ x, y, w, dim = 0 }) => {
  const frame = useCurrentFrame();
  const s = w / 500;
  return (
    <g transform={`translate(${x} ${y + Math.sin(frame / 25) * 4}) scale(${s})`} style={{ filter: dim ? `brightness(${1 - dim})` : undefined }}>
      <path d="M-250,0 L250,0 L220,70 L-230,70 Z" fill="#3A4452" />
      <rect x={-250} y={-6} width={500} height={10} fill="#C0392B" opacity={0.7} />
      <rect x={60} y={-90} width={120} height={90} fill="#C9C2B0" />
      <rect x={100} y={-170} width={40} height={80} fill="#2A2F38" />
      <rect x={100} y={-150} width={40} height={14} fill="#C0392B" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={120 + i * 30 + ((frame * 0.8) % 40)} cy={-190 - i * 35 - ((frame * 0.6) % 30)} r={22 + i * 8} fill="#6A6F78" opacity={0.45 - i * 0.12} />
      ))}
      {[-200, -140, -80, -170, -110].map((sx, i) => (
        <g key={i}>
          <rect x={sx} y={i < 3 ? -40 : -76} width={56} height={38} rx={10} fill="#D8C9A3" />
          <text x={sx + 28} y={i < 3 ? -14 : -50} textAnchor="middle" fontFamily={fonts.ml} fontWeight={700} fontSize={18} fill="#6B5A3A">അരി</text>
        </g>
      ))}
    </g>
  );
};

/** Stylised palace facade with arches and a flag. */
export const Palace: React.FC<{ x: number; base: number; w: number }> = ({ x, base, w }) => {
  const frame = useCurrentFrame();
  const h = w * 0.45;
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill="#F3ECDD" />
      <rect x={x} y={base - h} width={w} height={h * 0.06} fill="#D9CCB2" />
      <path d={`M${x - w * 0.04},${base - h} L${x + w * 0.1},${base - h - w * 0.12} L${x + w * 0.9},${base - h - w * 0.12} L${x + w * 1.04},${base - h} Z`} fill="#B9472F" />
      <path d={`M${x + w * 0.35},${base - h - w * 0.12} L${x + w * 0.5},${base - h - w * 0.24} L${x + w * 0.65},${base - h - w * 0.12} Z`} fill="#A33E28" />
      <line x1={x + w * 0.5} y1={base - h - w * 0.24} x2={x + w * 0.5} y2={base - h - w * 0.36} stroke="#5A4630" strokeWidth={4} />
      <path d={`M${x + w * 0.5},${base - h - w * 0.36} l${w * 0.08 + Math.sin(frame / 7) * 4},${w * 0.015} l${-w * 0.08},${w * 0.03} Z`} fill="#D4A017" />
      {new Array(7).fill(0).map((_, i) => {
        const ax = x + w * (0.08 + i * 0.14);
        return (
          <g key={i}>
            <path d={`M${ax},${base} L${ax},${base - h * 0.42} A${w * 0.045},${w * 0.045} 0 0 1 ${ax + w * 0.09},${base - h * 0.42} L${ax + w * 0.09},${base} Z`} fill="#6C5A48" />
            <rect x={ax + w * 0.015} y={base - h * 0.85} width={w * 0.06} height={h * 0.22} fill="#6C5A48" />
          </g>
        );
      })}
      <rect x={x} y={base - h * 0.52} width={w} height={h * 0.035} fill="#D9CCB2" />
    </g>
  );
};

/** A notice that unrolls horizontally; `p` 0→1. Lines are illustrative, not quoted text. */
export const Scroll: React.FC<{ x: number; y: number; w: number; p: number; title: string }> = ({ x, y, w, p, title }) => {
  const ww = Math.max(10, w * p);
  const h = w * 0.62;
  return (
    <g transform={`translate(${x - ww / 2} ${y - h / 2})`}>
      <rect x={0} y={0} width={ww} height={h} fill="#F4E8C8" stroke="#C9B07A" strokeWidth={3} />
      <rect x={-12} y={-10} width={24} height={h + 20} rx={12} fill="#B8935A" />
      <rect x={ww - 12} y={-10} width={24} height={h + 20} rx={12} fill="#B8935A" />
      {p > 0.5 && (
        <g opacity={(p - 0.5) * 2}>
          <text x={ww / 2} y={h * 0.2} textAnchor="middle" fontFamily={fonts.ml} fontWeight={800} fontSize={w * 0.09} fill="#5A3A1A">{title}</text>
          {[0.36, 0.48, 0.6, 0.72].map((t, i) => (
            <rect key={t} x={ww * 0.12} y={h * t} width={ww * (i === 3 ? 0.5 : 0.76)} height={h * 0.035} rx={3} fill="#8E7350" opacity={0.6} />
          ))}
          <g transform={`translate(${ww * 0.82} ${h * 0.82})`}>
            <circle r={w * 0.06} fill="none" stroke="#A03A2A" strokeWidth={3} />
            <circle r={w * 0.045} fill="none" stroke="#A03A2A" strokeWidth={1.5} />
          </g>
        </g>
      )}
    </g>
  );
};

/** Overhead view of farm plots; plots turn green (kappa) progressively by `p`. */
export const FieldGrid: React.FC<{ p: number; seed?: string }> = ({ p, seed = "fg" }) => {
  const frame = useCurrentFrame();
  const cols = 12;
  const rows = 20;
  const cw = 1080 / cols;
  const ch = 1920 / rows;
  const cells = useMemo(
    () =>
      new Array(cols * rows).fill(0).map((_, i) => ({
        c: i % cols,
        r: Math.floor(i / cols),
        order: random(`${seed}${i}`),
        kind: random(`${seed}k${i}`) < 0.08 ? "palm" : random(`${seed}h${i}`) < 0.06 ? "house" : "plot",
      })),
    [seed],
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
      <rect width={1080} height={1920} fill="#5C7A3A" />
      {cells.map((cell, i) => {
        const x = cell.c * cw;
        const y = cell.r * ch;
        if (cell.kind === "house")
          return (
            <g key={i}>
              <rect x={x + cw * 0.2} y={y + ch * 0.2} width={cw * 0.6} height={ch * 0.55} fill="#C8553A" />
              <line x1={x + cw * 0.2} y1={y + ch * 0.47} x2={x + cw * 0.8} y2={y + ch * 0.47} stroke="#8E3524" strokeWidth={3} />
            </g>
          );
        if (cell.kind === "palm")
          return (
            <g key={i} transform={`translate(${x + cw / 2} ${y + ch / 2}) rotate(${frame * 0.2 + i * 20})`}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <ellipse key={a} cx={0} cy={-cw * 0.25} rx={cw * 0.07} ry={cw * 0.25} fill="#2F6B2E" transform={`rotate(${a})`} />
              ))}
            </g>
          );
        const on = p > cell.order;
        const fresh = on ? Math.min(1, (p - cell.order) * 8) : 0;
        return (
          <g key={i}>
            <rect x={x + 3} y={y + 3} width={cw - 6} height={ch - 6} rx={6} fill={on ? "#3F7E36" : "#9A6A42"} />
            {!on && [0.25, 0.5, 0.75].map((t) => <line key={t} x1={x + 8} y1={y + ch * t} x2={x + cw - 8} y2={y + ch * t} stroke="#7E5434" strokeWidth={2} />)}
            {on &&
              [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]].map(([a, b], j) => (
                <g key={j} transform={`translate(${x + cw * a} ${y + ch * b}) scale(${fresh})`}>
                  {[0, 51, 102, 153, 204, 255, 306].map((ang) => (
                    <ellipse key={ang} cx={0} cy={-cw * 0.09} rx={cw * 0.025} ry={cw * 0.09} fill="#6FC25A" transform={`rotate(${ang})`} />
                  ))}
                </g>
              ))}
            {on && fresh < 1 && <rect x={x + 3} y={y + 3} width={cw - 6} height={ch - 6} rx={6} fill="none" stroke="#F0CB74" strokeWidth={3} opacity={1 - fresh} />}
          </g>
        );
      })}
      {/* paths */}
      {[3, 8].map((c) => <rect key={c} x={c * cw - 6} y={0} width={12} height={1920} fill="#B88456" opacity={0.85} />)}
      {[6, 13].map((r) => <rect key={r} x={0} y={r * ch - 6} width={1080} height={12} fill="#B88456" opacity={0.85} />)}
    </svg>
  );
};
