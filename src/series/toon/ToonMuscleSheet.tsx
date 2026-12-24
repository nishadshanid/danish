import React from "react";
import { AbsoluteFill } from "remotion";
import "../../fonts";

/* Original muscular character: sketch sheet (2 body poses, 9 expressions, 5 hands). */
const INK = "#1B1824", SKIN = "#B8754B", SKIN_D = "#9A5A36", HAIR = "#17141C";
const ORANGE = "#E0742A", ORANGE_D = "#B9581A", TEAL = "#1E8C8A", GOLD = "#F2B632", WRAP = "#6B4630";
const OUT = 7;

type Prim =
  | { k: "c"; x: number; y: number; r: number }
  | { k: "e"; x: number; y: number; rx: number; ry: number }
  | { k: "r"; x: number; y: number; w: number; h: number; rx: number }
  | { k: "d"; d: string }
  | { k: "l"; x1: number; y1: number; x2: number; y2: number; w: number };

const prim = (p: Prim, i: number, fill: string, o: number) => {
  const c = o ? INK : fill;
  const st = o ? { stroke: INK, strokeWidth: o * 2, strokeLinejoin: "round" as const } : {};
  switch (p.k) {
    case "c": return <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={c} {...st} />;
    case "e": return <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill={c} {...st} />;
    case "r": return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={c} {...st} />;
    case "d": return <path key={i} d={p.d} fill={c} {...st} />;
    case "l": return <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={c} strokeWidth={p.w + o * 2} strokeLinecap="round" />;
  }
};
/** Several shapes merged under one outline. */
const Union: React.FC<{ shapes: Prim[]; fill: string; o?: number }> = ({ shapes, fill, o = OUT }) => (
  <g>
    {shapes.map((p, i) => prim(p, i, fill, o))}
    {shapes.map((p, i) => prim(p, i + 100, fill, 0))}
  </g>
);
const taper = (ax: number, ay: number, ra: number, bx: number, by: number, rb: number): Prim[] => {
  const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L;
  return [
    { k: "c", x: ax, y: ay, r: ra },
    { k: "c", x: bx, y: by, r: rb },
    { k: "d", d: `M${ax + nx * ra},${ay + ny * ra} L${bx + nx * rb},${by + ny * rb} L${bx - nx * rb},${by - ny * rb} L${ax - nx * ra},${ay - ny * ra}Z` },
  ];
};

/* ---------- face ---------- */
type MouthK = "line" | "grin" | "roar" | "side" | "shock" | "wave" | "frown" | "laugh" | "talk";
type Brow = [number, number, number]; // y inner, y outer, bow
type Ex = {
  name: string; browL: Brow; browR: Brow; top?: [number, number]; topR?: [number, number]; bot?: number;
  pup?: [number, number, number]; eye?: number; jaw?: number; mouth: MouthK; shut?: boolean; fx?: "anger" | "sweat" | "what" | "tear" | "lol";
};
const EXPR: Ex[] = [
  { name: "NEUTRAL", browL: [-90, -90, 6], browR: [-90, -90, 6], top: [0.18, 0.18], pup: [0, 2, 9], mouth: "line" },
  { name: "BOASTFUL GRIN", browL: [-84, -92, 8], browR: [-104, -108, 14], top: [0.1, 0.1], bot: 0.22, pup: [2, 0, 9], mouth: "grin" },
  { name: "ROAR", browL: [-62, -102, -4], browR: [-62, -102, -4], top: [0.42, 0], pup: [0, 0, 6], eye: 1.05, jaw: 36, mouth: "roar", fx: "anger" },
  { name: "SIDE-EYE", browL: [-76, -80, 2], browR: [-100, -110, 16], top: [0.46, 0.46], bot: 0.22, pup: [15, 2, 8], mouth: "side" },
  { name: "SHOCK", browL: [-110, -106, 14], browR: [-110, -106, 14], top: [0, 0], pup: [0, 0, 4.5], eye: 1.22, jaw: 30, mouth: "shock", fx: "sweat" },
  { name: "CONFUSED", browL: [-72, -84, -2], browR: [-106, -98, 14], top: [0.28, 0.28], topR: [0.04, 0.04], pup: [-6, -4, 8], mouth: "wave", fx: "what" },
  { name: "SAD", browL: [-106, -80, 4], browR: [-106, -80, 4], top: [0, 0.36], pup: [0, 6, 15], mouth: "frown", fx: "tear" },
  { name: "LAUGHING", browL: [-100, -96, 12], browR: [-100, -96, 12], shut: true, jaw: 24, mouth: "laugh", fx: "lol" },
  { name: "TALKING", browL: [-90, -92, 6], browR: [-98, -104, 10], top: [0.15, 0.15], pup: [4, 2, 9], jaw: 10, mouth: "talk" },
];
const DARK = "#4A1620", TONGUE = "#E0626C";

const Mouth: React.FC<{ kind: MouthK; j: number; uid: string }> = ({ kind, j, uid }) => {
  const ln = { fill: "none", stroke: INK, strokeWidth: 6.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const open = (d: string, teethY: number, tongueY: number, bottomTeeth = false) => (
    <g>
      <clipPath id={`m-${uid}`}><path d={d} /></clipPath>
      <path d={d} fill={DARK} />
      <g clipPath={`url(#m-${uid})`}>
        <ellipse cx={0} cy={tongueY} rx={32} ry={18} fill={TONGUE} />
        <rect x={-70} y={20} width={140} height={teethY - 20} fill="#fff" />
        {bottomTeeth && <rect x={-70} y={tongueY + 10} width={140} height={40} fill="#fff" />}
      </g>
      <path d={d} {...ln} />
    </g>
  );
  switch (kind) {
    case "line": return <path d="M-26,70 Q0,79 28,68" {...ln} />;
    case "side": return <path d="M-32,76 L12,72 Q30,70 38,58" {...ln} />;
    case "wave": return <path d="M-36,72 Q-22,60 -8,72 Q6,84 20,70 Q30,62 40,70" {...ln} />;
    case "frown": return <g><path d="M-26,82 Q0,62 26,82" {...ln} /><path d="M-10,94 Q0,90 10,94" {...ln} strokeWidth={4} /></g>;
    case "grin": return (
      <g>
        <path d="M-52,54 Q0,66 52,50 Q50,96 0,100 Q-46,96 -52,54Z" fill="#fff" {...{ stroke: INK, strokeWidth: 6.5, strokeLinejoin: "round" as const }} />
        <path d="M-46,77 Q0,86 46,74 M-24,60 L-24,96 M0,63 L0,99 M24,60 L24,96" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
      </g>
    );
    case "roar": return open(`M-54,52 Q0,34 54,52 Q66,${96 + j} 0,${108 + j} Q-66,${96 + j} -54,52Z`, 60, 92 + j, true);
    case "laugh": return open(`M-56,50 Q0,58 56,50 Q58,${102 + j} 0,${110 + j} Q-58,${102 + j} -56,50Z`, 68, 100 + j);
    case "talk": return open(`M-30,58 Q0,52 30,58 Q32,${86 + j} 0,${88 + j} Q-32,${86 + j} -30,58Z`, 66, 90 + j);
    case "shock": return open(`M0,50 C30,50 30,${108 + j} 0,${108 + j} C-30,${108 + j} -30,50 0,50Z`, 20, 104 + j);
  }
};

const Eye: React.FC<{ sx: number; ex: Ex; uid: string }> = ({ sx, ex, uid }) => {
  const sc = ex.eye ?? 1, rx = 30 * sc, ry = 34 * sc, cx = sx * 40, cy = -34;
  if (ex.shut) return <path d={`M${cx - 26},${cy + 6} Q${cx},${cy - 26} ${cx + 26},${cy + 6}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  const top = (sx > 0 && ex.topR) || ex.top || [0, 0];
  const xi = cx - sx * (rx + 6), xo = cx + sx * (rx + 6);
  const yi = cy - ry + 2 * ry * top[0], yo = cy - ry + 2 * ry * top[1];
  const yb = cy + ry - 2 * ry * (ex.bot ?? 0);
  const [dx, dy, r] = ex.pup ?? [0, 0, 9];
  const id = `e-${uid}-${sx > 0 ? "r" : "l"}`;
  return (
    <g>
      <clipPath id={id}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + dx} cy={cy + dy} r={r} fill={INK} />
        <circle cx={cx + dx - r * 0.35} cy={cy + dy - r * 0.35} r={r * 0.34} fill="#fff" />
        {r > 12 && <circle cx={cx + dx + r * 0.35} cy={cy + dy + r * 0.3} r={r * 0.18} fill="#fff" />}
        {(top[0] > 0 || top[1] > 0) && (
          <g>
            <path d={`M${xi},${cy - ry - 8} L${xo},${cy - ry - 8} L${xo},${yo} L${xi},${yi}Z`} fill={SKIN_D} />
            <path d={`M${xi},${yi} L${xo},${yo}`} stroke={INK} strokeWidth={6} />
          </g>
        )}
        {(ex.bot ?? 0) > 0 && (
          <g>
            <path d={`M${xi},${cy + ry + 8} L${xo},${cy + ry + 8} L${xo},${yb} Q${cx},${yb - 10} ${xi},${yb}Z`} fill={SKIN} />
            <path d={`M${xi},${yb} Q${cx},${yb - 10} ${xo},${yb}`} fill="none" stroke={INK} strokeWidth={5} />
          </g>
        )}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Head: React.FC<{ x: number; y: number; s: number; ex: Ex; uid: string }> = ({ x, y, s, ex, uid }) => {
  const j = ex.jaw ?? 0;
  const st = { stroke: INK, strokeWidth: OUT, strokeLinejoin: "round" as const };
  const brow = (sx: number, b: Brow) => (
    <path d={`M${sx * 10},${b[0]} Q${sx * 44},${(b[0] + b[1]) / 2 - b[2]} ${sx * 78},${b[1]}`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* bun */}
      <circle cx={0} cy={-182} r={32} fill={HAIR} {...st} />
      <rect x={-22} y={-160} width={44} height={12} rx={5} fill={GOLD} stroke={INK} strokeWidth={4} />
      {/* ears */}
      {[-1, 1].map((sx) => <ellipse key={sx} cx={sx * 100} cy={-8} rx={17} ry={25} fill={SKIN} {...st} />)}
      {/* skull + jaw */}
      <path d={`M-96,-40 C-100,-120 -50,-150 0,-150 C55,-150 100,-118 98,-40 L98,30 C98,75 70,${112 + j} 30,${118 + j} L-30,${118 + j} C-70,${112 + j} -98,75 -96,30Z`} fill={SKIN} {...st} />
      {/* beard */}
      <path d={`M-99,-4 C-102,60 -82,${122 + j} -34,${138 + j} Q0,${150 + j} 34,${138 + j} C82,${122 + j} 102,60 99,-4 C88,22 72,36 54,36 L-54,36 C-72,36 -88,22 -99,-4Z`} fill={HAIR} {...st} />
      {/* muzzle */}
      <ellipse cx={0} cy={74 + j * 0.5} rx={j > 20 ? 68 : 60} ry={34 + j * 0.5} fill={SKIN} />
      {/* hair cap */}
      <path d="M-100,-40 C-112,-132 -55,-168 0,-166 C55,-168 112,-132 100,-40 C98,-80 84,-112 56,-124 C20,-116 -20,-116 -56,-124 C-84,-112 -98,-80 -100,-40Z" fill={HAIR} {...st} />
      <Eye sx={-1} ex={ex} uid={uid} />
      <Eye sx={1} ex={ex} uid={uid} />
      {/* nose */}
      <path d="M-13,-4 C-22,14 -18,28 0,30 C18,28 22,14 13,-4" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <Mouth kind={ex.mouth} j={j} uid={uid} />
      {/* moustache */}
      <path d="M0,36 C-20,28 -52,34 -66,58 C-46,49 -20,49 0,47 C20,49 46,49 66,58 C52,34 20,28 0,36Z" fill={HAIR} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {brow(-1, ex.browL)}
      {brow(1, ex.browR)}
      {ex.fx === "anger" && <path d="M118,-128 q10,10 0,20 M132,-128 q-10,10 0,20 M112,-118 q13,-8 26,0 M112,-110 q13,8 26,0" fill="none" stroke="#D9382E" strokeWidth={7} strokeLinecap="round" />}
      {ex.fx === "sweat" && <path d="M128,-96 C116,-70 118,-56 130,-56 C142,-56 142,-72 128,-96Z" fill="#7EC8F2" stroke={INK} strokeWidth={5} />}
      {ex.fx === "what" && <text x={112} y={-96} fontFamily="Bebas Neue" fontSize={84} fill={INK}>?</text>}
      {ex.fx === "tear" && <path d="M-66,2 C-76,22 -74,34 -64,34 C-54,34 -54,20 -66,2Z" fill="#7EC8F2" stroke={INK} strokeWidth={4} />}
      {ex.fx === "lol" && [-1, 1].map((sx) => <path key={sx} d={`M${sx * 84},-44 q${sx * 22},-16 ${sx * 34},2 q${sx * -14},10 ${sx * -34},-2Z`} fill="#7EC8F2" stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

/* ---------- body ---------- */
type PoseK = "hips" | "flex";
const Figure: React.FC<{ x: number; y: number; s: number; pose: PoseK; ex: Ex; uid: string }> = ({ x, y, s, pose, ex, uid }) => {
  const st = { stroke: INK, strokeWidth: OUT, strokeLinejoin: "round" as const };
  const dl = { fill: "none", stroke: SKIN_D, strokeWidth: 6, strokeLinecap: "round" as const };
  const arm = (sx: number) => {
    const S = [sx * 150, -398], E = pose === "hips" ? [sx * 238, -300] : [sx * 254, -432], Hd = pose === "hips" ? [sx * 112, -206] : [sx * 214, -540];
    const W = [E[0] + (Hd[0] - E[0]) * 0.82, E[1] + (Hd[1] - E[1]) * 0.82];
    const shapes: Prim[] = [
      { k: "c", x: S[0], y: S[1], r: 56 },
      ...taper(S[0], S[1], 48, E[0], E[1], 38),
      ...taper(E[0], E[1], 41, W[0], W[1], 27),
      { k: "c", x: Hd[0], y: Hd[1], r: 43 },
    ];
    if (pose === "flex") shapes.push({ k: "e", x: sx * 204, y: -446, rx: 50, ry: 44 });
    const band = (a: number[], b: number[], f: number, half: number, col: string) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      const px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f;
      const p = { x1: px + nx * half, y1: py + ny * half, x2: px - nx * half, y2: py - ny * half };
      return <g><line {...p} stroke={INK} strokeWidth={24} /><line {...p} stroke={col} strokeWidth={13} /></g>;
    };
    return (
      <g key={sx}>
        <Union shapes={shapes} fill={SKIN} />
        <path d={`M${S[0] - sx * 30},${S[1] + 44} q${sx * 34},18 ${sx * 62},-10`} {...dl} />
        {pose === "flex" && <path d={`M${sx * 176},-470 q${sx * 30},-24 ${sx * 58},2`} {...dl} />}
        {band(S, E, pose === "flex" ? 0.2 : 0.55, 46, GOLD)}
        {band(E, W, 0.78, 33, WRAP)}
        <path d={`M${Hd[0] - 16},${Hd[1] - 22} v20 M${Hd[0]},${Hd[1] - 26} v22 M${Hd[0] + 16},${Hd[1] - 22} v20`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={190} ry={20} fill="#00000022" />
      {/* feet */}
      {[-1, 1].map((sx) => <ellipse key={sx} cx={sx * 60} cy={-16} rx={48} ry={22} fill={WRAP} {...st} />)}
      {/* wrap trousers */}
      <path d="M-92,-196 L92,-196 L104,-112 L86,-34 L22,-34 L8,-112 L0,-124 L-8,-112 L-22,-34 L-86,-34 L-104,-112Z" fill={ORANGE} {...st} />
      <path d="M-70,-150 q14,40 6,90 M70,-150 q-14,40 -6,90 M-86,-52 h64 M22,-52 h64" fill="none" stroke={ORANGE_D} strokeWidth={6} strokeLinecap="round" />
      {/* torso + traps */}
      <Union fill={SKIN} shapes={[
        { k: "d", d: "M-78,-190 C-96,-260 -152,-300 -154,-380 C-154,-422 -110,-442 -60,-442 L60,-442 C110,-442 154,-422 154,-380 C152,-300 96,-260 78,-190Z" },
        { k: "d", d: "M-104,-436 L-40,-486 L40,-486 L104,-436Z" },
      ]} />
      <path d="M-122,-352 Q-62,-306 -6,-346 M122,-352 Q62,-306 6,-346 M0,-346 V-214 M-34,-296 h24 M10,-296 h24 M-32,-262 h22 M10,-262 h22 M-28,-230 h18 M10,-230 h18" {...dl} />
      {/* necklace */}
      <path d="M-70,-432 Q0,-340 70,-432" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M-70,-432 Q0,-340 70,-432" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
      <circle cx={0} cy={-384} r={15} fill={GOLD} stroke={INK} strokeWidth={5} />
      {/* sash */}
      <path d="M-58,-184 L-80,-104 L-44,-116 L-36,-184Z" fill={TEAL} {...st} />
      <rect x={-92} y={-214} width={184} height={38} rx={12} fill={TEAL} {...st} />
      <circle cx={-48} cy={-195} r={15} fill={TEAL} stroke={INK} strokeWidth={5} />
      {arm(-1)}
      {arm(1)}
      <Head x={0} y={-522} s={0.75} ex={ex} uid={uid} />
    </g>
  );
};

/* ---------- hands ---------- */
type HandK = "open" | "point" | "fist" | "thumb" | "shrug";
const HandPic: React.FC<{ x: number; y: number; s: number; kind: HandK }> = ({ x, y, s, kind }) => {
  const ln = { fill: "none", stroke: INK, strokeWidth: 4.5, strokeLinecap: "round" as const };
  const wrist = kind === "shrug"
    ? <rect x={-86} y={-20} width={46} height={44} rx={8} fill={WRAP} stroke={INK} strokeWidth={OUT} />
    : <rect x={-30} y={30} width={60} height={42} rx={8} fill={WRAP} stroke={INK} strokeWidth={OUT} />;
  let body: React.ReactNode = null;
  if (kind === "open") body = <Union fill={SKIN} shapes={[
    { k: "r", x: -38, y: -30, w: 76, h: 72, rx: 24 },
    { k: "l", x1: -25, y1: -26, x2: -27, y2: -84, w: 22 }, { k: "l", x1: 0, y1: -28, x2: 0, y2: -94, w: 22 }, { k: "l", x1: 25, y1: -26, x2: 27, y2: -82, w: 22 },
    { k: "l", x1: 34, y1: 14, x2: 66, y2: -18, w: 22 },
  ]} />;
  if (kind === "point") body = <g>
    <Union fill={SKIN} shapes={[{ k: "r", x: -42, y: -36, w: 78, h: 74, rx: 26 }, { k: "l", x1: 16, y1: -20, x2: 92, y2: -22, w: 23 }]} />
    <path d="M4,2 h30 M2,20 h30" {...ln} />
    <Union fill={SKIN} shapes={[{ k: "l", x1: -22, y1: -34, x2: 12, y2: -42, w: 20 }]} o={5} />
  </g>;
  if (kind === "fist") body = <g>
    <Union fill={SKIN} shapes={[{ k: "r", x: -42, y: -34, w: 84, h: 74, rx: 24 }, { k: "c", x: -26, y: -36, r: 15 }, { k: "c", x: 0, y: -41, r: 15 }, { k: "c", x: 26, y: -36, r: 15 }]} />
    <path d="M-13,-44 v30 M13,-44 v30" {...ln} />
    <Union fill={SKIN} shapes={[{ k: "l", x1: -30, y1: 8, x2: 20, y2: 2, w: 22 }]} o={5} />
  </g>;
  if (kind === "thumb") body = <g>
    <Union fill={SKIN} shapes={[{ k: "r", x: -40, y: -26, w: 80, h: 68, rx: 24 }, { k: "l", x1: -16, y1: -18, x2: -14, y2: -78, w: 25 }]} />
    <path d="M4,-6 h32 M4,12 h32 M4,28 h28" {...ln} />
  </g>;
  if (kind === "shrug") body = <Union fill={SKIN} shapes={[
    { k: "e", x: 0, y: 2, rx: 48, ry: 31 },
    { k: "l", x1: 30, y1: -8, x2: 86, y2: -26, w: 21 }, { k: "l", x1: 36, y1: 6, x2: 94, y2: 0, w: 21 }, { k: "l", x1: 30, y1: 20, x2: 84, y2: 26, w: 21 },
    { k: "l", x1: -8, y1: -20, x2: 8, y2: -60, w: 22 },
  ]} />;
  return <g transform={`translate(${x},${y}) scale(${s})`}>{wrist}{body}</g>;
};
const HANDS: [HandK, string][] = [["open", "OPEN"], ["point", "POINT"], ["fist", "FIST"], ["thumb", "THUMBS-UP"], ["shrug", "PALM-UP"]];

const label = (x: number, y: number, t: string, size = 28): React.ReactNode => (
  <text key={t + x + y} x={x} y={y} textAnchor="middle" fontFamily="Bebas Neue" fontSize={size} letterSpacing={2} fill={INK}>{t}</text>
);

export const ToonMuscleSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#F6EAD6,#E6D0AE)" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {label(540, 96, "MUSCULAR CHARACTER · SKETCH", 58)}
      <Figure x={270} y={770} s={0.8} pose="hips" ex={EXPR[1]} uid="fa" />
      <Figure x={792} y={770} s={0.8} pose="flex" ex={EXPR[2]} uid="fb" />
      <line x1={60} y1={806} x2={1020} y2={806} stroke="#1B182433" strokeWidth={3} />
      {EXPR.map((ex, i) => {
        const x = 200 + (i % 3) * 340, y = 980 + Math.floor(i / 3) * 296;
        return (
          <g key={ex.name}>
            <Head x={x} y={y} s={0.68} ex={ex} uid={`h${i}`} />
            {label(x, y + 142, ex.name)}
          </g>
        );
      })}
      {HANDS.map(([k, n], i) => (
        <g key={k}>
          <HandPic x={128 + i * 206} y={1806} s={0.95} kind={k} />
          {label(128 + i * 206, 1900, n, 24)}
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
