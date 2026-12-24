import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { places } from "../../data/geo";
import { Character } from "../../world/Character";
import { Ground, HouseRow, PalmRow, Sky, type TimeOfDay } from "../../world/Landscape";
import { lerpCam, NeonMap, type NeonCam } from "../../world/NeonMap";
import { Carrack, FieldGrid, KappaPlant, Palace, Plate, Pot, Scroll, Sea, Steamer } from "../../world/Props";
import { FogBand, ForegroundFronds, GodRays, Grade, Particles, ramp, Stage25D, useT, type LayerSpec } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* The kappa story as a 2.5D cinematic: painted layers at real depths, a moving camera, DOF, light. */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** Layered hill silhouettes with a vertical gradient. */
const Hills: React.FC<{ y: number; top: string; bottom: string; amp?: number; seed?: number }> = ({ y, top, bottom, amp = 120, seed = 1 }) => {
  let d = `M-200,${y}`;
  for (let x = -200; x <= 1280; x += 40) d += ` L${x},${y - amp * (0.5 + 0.5 * Math.sin(x / 170 + seed) * Math.cos(x / 97 + seed * 2))}`;
  d += ` L1280,1920 L-200,1920 Z`;
  return (
    <SVG>
      <defs>
        <linearGradient id={`hill${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="40%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#hill${seed})`} />
    </SVG>
  );
};

const SkyLayer: React.FC<{ time: TimeOfDay; sunX: number; sunY: number; rays?: string; stars?: boolean; strength?: number }> = ({ time, sunX, sunY, rays = "255,220,160", stars, strength = 1 }) => (
  <AbsoluteFill>
    <Sky time={time} sunX={sunX} height={1920} stars={stars} />
    <GodRays x={sunX} y={sunY} color={rays} strength={strength} />
  </AbsoluteFill>
);

// ─── 1 & 9 · verandah at dusk ────────────────────────────────────────────
const P25Verandah: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const finale = props.finale === true;
  const arc = finale ? ramp(t, 0.6, dur - 0.6) : 0;
  const layers: LayerSpec[] = [
    {
      z: 999,
      fixed: true,
      node: (
        <AbsoluteFill>
          <SkyLayer time="dusk" sunX={760} sunY={600} rays="255,190,130" strength={1.2} />
          {finale && (
            <SVG>
              <defs>
                <clipPath id="arc25">
                  <rect x={0} y={0} width={1080 * arc} height={1920} />
                </clipPath>
              </defs>
              <path d="M60,700 Q540,180 1020,620" fill="none" stroke="#FFE2A0" strokeWidth={5} strokeDasharray="16 14" clipPath="url(#arc25)" style={{ filter: "drop-shadow(0 0 10px #FFC060)" }} />
            </SVG>
          )}
        </AbsoluteFill>
      ),
    },
    { z: 60, node: <Hills y={1010} top="#7A4A7A" bottom="#3A2A4A" amp={140} seed={2} />, haze: 0.25 },
    { z: 32, node: <PalmRow y={1010} count={10} minH={320} maxH={460} seed="vfar25" color="#3E2E50" trunk="#3E2E50" />, haze: 0.18 },
    {
      z: 16,
      node: (
        <AbsoluteFill>
          <Ground horizon={1040} road={[1150, 1330]} grass="#2E5E33" roadColor="#B8693E" />
          <HouseRow y={1110} count={4} w={230} seed="vh25" lit={0.95} />
        </AbsoluteFill>
      ),
      haze: 0.06,
    },
    { z: 12, node: <PalmRow y={1080} count={5} minH={480} maxH={620} seed="vmid25" color="#1F4A2E" trunk="#4A3A30" xJitter={140} /> },
    {
      z: 7,
      node: (
        <SVG>
          <Character x={330} y={1470} size={330} pose="eat" skin="#7A4A30" shirt="#E9E1D2" lower="mundu" phase={0.3} />
          <Character x={560} y={1480} size={300} pose="eat" skin="#8D5A3B" shirt="#B8467A" lower="saree" lowerColor="#7A2E62" hair="bun" phase={1.1} facing={-1} />
          <Character x={760} y={1490} size={220} pose={finale ? "raise" : "eat"} skin="#9A6444" shirt="#E8C24A" lower="skirt" lowerColor="#2E7D6B" hair="braids" phase={2} facing={-1} />
        </SVG>
      ),
    },
    {
      z: 4.2,
      node: (
        <SVG>
          <rect x={-200} y={1500} width={1480} height={600} fill="#5A3A26" />
          <rect x={-200} y={1500} width={1480} height={18} fill="#7A5236" />
          <Plate x={540} y={1565} w={400} glow={finale ? 0.6 : 0.25} />
        </SVG>
      ),
    },
    { z: 2.0, node: <ForegroundFronds color="#16301C" side="right" y={-120} /> },
  ];
  return (
    <AbsoluteFill>
      <Stage25D
        hazeColor="rgba(255,170,120,1)"
        keys={
          finale
            ? [
                { t: 0, cx: -70, cy: 0, cz: 0.3, focus: 6.7 },
                { t: dur, cx: 70, cy: -40, cz: 0.6, focus: 6.4 },
              ]
            : [
                { t: 0, cx: 0, cy: -30, cz: 0, focus: 7 },
                { t: dur * 0.5, cz: 0.7, focus: 6.3 },
                { t: dur, cx: 0, cy: 20, cz: 1.2, focus: 3.0 },
              ]
        }
        layers={layers}
      />
      <Particles count={26} color="255,210,120" size={[2, 4]} glow seed="ff1" area={[900, 1700]} />
      <Grade warm={0.8} vignette={0.8} />
    </AbsoluteFill>
  );
};

// ─── 2 · neon globe-map: Kerala → Brazil ─────────────────────────────────
const P25Map: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k: NeonCam = { lon: 76.3, lat: 10.4, z: 6 };
  const mid: NeonCam = { lon: 20, lat: 5, z: 0.75 };
  const br: NeonCam = { lon: places.brazil.at[0], lat: places.brazil.at[1], z: 2.4 };
  const a = ramp(t, 0.3, dur * 0.45);
  const b = ramp(t, dur * 0.45, dur * 0.8);
  const cam = t < dur * 0.45 ? lerpCam(k, mid, a) : lerpCam(mid, br, b);
  const grow = ramp(t, dur * 0.7, dur - 0.3, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill>
      <NeonMap
        cam={cam}
        pins={[
          { place: "kerala", labelMl: "കേരളം", labelEn: "Kerala", show: 1 },
          { place: "brazil", labelMl: "ബ്രസീൽ", labelEn: "Brazil", color: "#7CF29B", show: ramp(t, dur * 0.55, dur * 0.7) },
        ]}
      />
      <SVG>
        <g style={{ filter: "drop-shadow(0 0 18px rgba(124,242,155,0.8))" }}>
          <KappaPlant x={540} base={940} h={240} grow={grow} seed="mo25" />
        </g>
      </SVG>
      <AbsoluteFill style={{ transform: `scale(${1 + t * 0.02})` }}>
        <Particles count={60} color="140,220,255" size={[1, 3]} glow seed="st25" speed={2} />
      </AbsoluteFill>
      <Grade warm={0} vignette={0.9} tint="80,160,255" />
    </AbsoluteFill>
  );
};

// ─── 3 · the carrack at sunset, then the route ──────────────────────────
const P25Voyage: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const split = dur * 0.5;
  const mix = ramp(t, split - 0.35, split + 0.35);
  const shipX = interpolate(t, [0, split + 0.4], [-120, 640], clamp);
  const route = ramp(t, split + 0.2, dur - 0.4, Easing.inOut(Easing.quad));
  const layers: LayerSpec[] = [
    { z: 999, fixed: true, node: <SkyLayer time="dusk" sunX={820} sunY={980} rays="255,170,110" strength={1.4} /> },
    { z: 50, node: <Sea top={1080} colors={["#7A4A6A", "#6A4266", "#5A3A60", "#4A3258"]} />, haze: 0.15 },
    {
      z: 9,
      node: (
        <SVG>
          <ellipse cx={820} cy={1230} rx={70} ry={260} fill="#FFC27A" opacity={0.22} />
          <Carrack x={shipX} y={1170} w={600} />
        </SVG>
      ),
    },
    {
      z: 3.5,
      node: (
        <SVG>
          <path d={`M-200,1640 q${150},-70 300,0 t300,0 t300,0 t300,0 t300,0 L1300,2000 L-200,2000 Z`} fill="#2A2048" transform={`translate(${-((t * 60) % 300)} 0)`} />
        </SVG>
      ),
    },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - mix }}>
        <Stage25D hazeColor="rgba(255,160,140,1)" keys={[{ t: 0, cx: -40, cy: 0, cz: 0, focus: 9 }, { t: split + 0.4, cx: 60, cy: -20, cz: 0.9, focus: 8.1 }]} layers={layers} />
        <Particles count={30} color="255,255,255" size={[2, 5]} seed="spray" rise speed={0.6} area={[1150, 1700]} />
        <Grade warm={0.9} vignette={0.8} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: mix }}>
        <NeonMap
          cam={lerpCam({ lon: -10, lat: -5, z: 1.05 }, { lon: 30, lat: -8, z: 0.95 }, route)}
          route={{ journey: { from: "brazil", to: "kochi", route: "brazil-cape" }, progress: route, icon: "ship" }}
          pins={[
            { place: "brazil", labelMl: "ബ്രസീൽ", labelEn: "Brazil", color: "#7CF29B", show: 1 },
            { place: "kochi", labelMl: "കേരളം", labelEn: "Kerala", show: ramp(t, dur - 1, dur - 0.6) },
          ]}
        />
        <Particles count={50} color="140,220,255" size={[1, 3]} glow seed="st25b" speed={2} />
        <Grade warm={0} vignette={0.9} tint="80,160,255" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── 4 · the village by day; a stranger crop ────────────────────────────
const P25Village: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const layers: LayerSpec[] = [
    { z: 999, fixed: true, node: <SkyLayer time="day" sunX={240} sunY={240} rays="255,250,220" strength={0.9} /> },
    { z: 60, node: <Hills y={1000} top="#7FAFB8" bottom="#6A9AA0" amp={160} seed={4} />, haze: 0.3 },
    { z: 30, node: <PalmRow y={1000} count={11} minH={280} maxH={400} seed="dfar25" color="#4F8A60" trunk="#7A8A70" />, haze: 0.22 },
    {
      z: 16,
      node: (
        <AbsoluteFill>
          <Ground horizon={1040} road={[1250, 1440]} />
          <HouseRow y={1120} count={4} w={250} seed="dh25" />
        </AbsoluteFill>
      ),
      haze: 0.05,
    },
    { z: 12, node: <PalmRow y={1070} count={5} minH={480} maxH={640} seed="dmid25" color="#2F7A3A" trunk="#7A5A3A" xJitter={160} /> },
    {
      z: 7.5,
      node: (
        <SVG>
          {[0, 1, 2].map((i) => (
            <KappaPlant key={i} x={300 + i * 110} base={1240} h={230} grow={ramp(t, 0.2 + i * 0.25, 1.4 + i * 0.25, Easing.out(Easing.back(1.3)))} seed={`v25${i}`} />
          ))}
          <Character x={170} y={1250} size={290} pose="point" skin="#7A4A30" shirt="#F0EBDD" lower="mundu" />
        </SVG>
      ),
    },
    {
      z: 6,
      node: (
        <SVG>
          <Character x={interpolate(t, [0, 2], [1150, 820], clamp)} y={1560} size={330} pose={t < 2 ? "walk" : "think"} facing={-1} skin="#8D5A3B" shirt="#3A7CC2" lower="mundu" phase={0.4} />
          <Character x={interpolate(t, [0, 2.2], [1300, 960], clamp)} y={1580} size={310} pose={t < 2.2 ? "walk" : "think"} facing={-1} skin="#9A6444" shirt="#D45A5A" lower="skirt" lowerColor="#3E6E3A" hair="long" phase={1.3} />
        </SVG>
      ),
    },
    { z: 2.4, node: <ForegroundFronds color="#1F5A28" side="left" y={200} /> },
  ];
  return (
    <AbsoluteFill>
      <Stage25D hazeColor="rgba(220,240,255,1)" keys={[{ t: 0, cx: 0, cy: -260, cz: 0, focus: 7 }, { t: dur, cx: 30, cy: 0, cz: 1.0, focus: 5.6 }]} layers={layers} />
      <Particles count={40} color="255,255,230" size={[2, 4]} seed="pol" />
      <Grade warm={0.3} vignette={0.5} tint="255,240,200" />
    </AbsoluteFill>
  );
};

// ─── 5 · famine ─────────────────────────────────────────────────────────
const P25Famine: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const fill = interpolate(t, [0.5, dur - 1], [0.9, 0.05], clamp);
  const layers: LayerSpec[] = [
    { z: 999, fixed: true, node: <SkyLayer time="famine" sunX={540} sunY={320} rays="255,235,190" strength={1.1} /> },
    { z: 40, node: <PalmRow y={1000} count={8} minH={300} maxH={420} seed="ffar25" color="#8A8450" trunk="#7A6A4A" />, haze: 0.3 },
    {
      z: 16,
      node: (
        <AbsoluteFill>
          <Ground horizon={1040} road={[1180, 1300]} dry />
          <HouseRow y={1100} count={4} w={220} seed="fh25" dim={0.1} />
        </AbsoluteFill>
      ),
      haze: 0.12,
    },
    {
      z: 7,
      node: (
        <SVG>
          {/* silhouettes in the dust, so they sit with the 3D people elsewhere in the film */}
          <g opacity={0.85}>
            <Character x={230} y={1470} size={320} pose="think" skin="#3A2A20" shirt="#3A2E24" lower="mundu" lowerColor="#4A3C2E" shade={0.55} />
            <Character x={860} y={1480} size={300} pose="stand" facing={-1} skin="#3A2A20" shirt="#3A2E24" lower="saree" lowerColor="#4A3C2E" hair="bun" shade={0.55} />
            <Character x={760} y={1500} size={200} pose="stand" facing={-1} skin="#3A2A20" shirt="#3A2E24" lower="skirt" lowerColor="#4A3C2E" hair="braids" shade={0.55} />
          </g>
        </SVG>
      ),
    },
    {
      z: 4,
      node: (
        <SVG>
          <g transform="rotate(-14 540 1560)">
            <Pot x={540} y={1500} w={330} fill={fill} draining={t > 0.5 && t < dur - 1 ? 1 : 0} />
          </g>
        </SVG>
      ),
    },
  ];
  return (
    <AbsoluteFill style={{ filter: "saturate(0.6) sepia(0.22)" }}>
      <Stage25D hazeColor="rgba(240,220,170,1)" keys={[{ t: 0, cx: 0, cy: 0, cz: 0, focus: 5.2 }, { t: dur, cx: 0, cy: 30, cz: 1.2, focus: 3.0 }]} layers={layers} />
      <FogBand y={1250} h={420} color="235,210,160" opacity={0.45} />
      <Particles count={60} color="250,235,200" size={[1, 3]} seed="dust" speed={2.5} />
      <Grade warm={0.5} vignette={1} tint="220,180,120" />
    </AbsoluteFill>
  );
};

// ─── 6 · palace garden ──────────────────────────────────────────────────
const P25Palace: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const scroll = ramp(t, dur * 0.55, dur * 0.55 + 1.2, Easing.out(Easing.cubic));
  const layers: LayerSpec[] = [
    { z: 999, fixed: true, node: <SkyLayer time="day" sunX={860} sunY={260} rays="255,250,220" strength={0.9} /> },
    { z: 30, node: <PalmRow y={960} count={10} minH={260} maxH={360} seed="pfar25" color="#5C8A6A" trunk="#7A8A70" />, haze: 0.25 },
    {
      z: 15,
      node: (
        <AbsoluteFill>
          <Ground horizon={1000} road={[1170, 1230]} grass="#4C8F45" roadColor="#D8B48A" />
          <SVG>
            <Palace x={90} base={1170} w={900} />
          </SVG>
        </AbsoluteFill>
      ),
      haze: 0.06,
    },
    {
      z: 9,
      node: (
        <SVG>
          {[60, 1020].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={1320} rx={110} ry={60} fill="#3B7A36" />
              <ellipse cx={x} cy={1290} rx={80} ry={50} fill="#4C9446" />
            </g>
          ))}
        </SVG>
      ),
    },
    {
      z: 6,
      node: (
        <SVG>
          <rect x={380} y={1450} width={420} height={70} rx={30} fill="#7E5434" />
          <KappaPlant x={700} base={1480} h={270} grow={ramp(t, 0.6, 2.6, Easing.out(Easing.back(1.2)))} seed="pk25" />
          <Character x={540} y={1520} size={390} pose="plant" skin="#8D5A3B" shirt="#F4ECD8" lower="mundu" lowerColor="#F6F1E4" crown />
          <Character x={220} y={1540} size={340} pose="hold" item="paper" skin="#7A4A30" shirt="#E7DFCF" lower="mundu" />
        </SVG>
      ),
    },
    {
      z: 2.6,
      node: (
        <SVG>
          {[[-20, 1760, "#E85D8A"], [80, 1820, "#F0CB74"], [990, 1780, "#FF8FA3"], [1080, 1700, "#F0CB74"]].map(([x, y, c], i) => (
            <g key={i}>
              <circle cx={x as number} cy={y as number} r={70} fill="#2F6B2E" />
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={(x as number) + Math.cos((a * Math.PI) / 180) * 40} cy={(y as number) - 60 + Math.sin((a * Math.PI) / 180) * 40} r={26} fill={c as string} />
              ))}
            </g>
          ))}
        </SVG>
      ),
    },
  ];
  return (
    <AbsoluteFill>
      <Stage25D hazeColor="rgba(230,245,255,1)" keys={[{ t: 0, cx: -90, cy: -40, cz: 0, focus: 6 }, { t: dur, cx: 60, cy: 0, cz: 0.7, focus: 5.3 }]} layers={layers} />
      <Particles count={30} color="255,255,230" size={[2, 4]} seed="pal" />
      <Grade warm={0.3} vignette={0.5} tint="255,240,200" />
      {scroll > 0 && (
        <AbsoluteFill style={{ background: `rgba(10,8,4,${0.45 * scroll})`, backdropFilter: `blur(${6 * scroll}px)` }}>
          <SVG>
            <Scroll x={540} y={960} w={640} p={scroll} title="അറിയിപ്പ്" />
          </SVG>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ─── 7 · descending through clouds onto the fields ──────────────────────
const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF">
    <ellipse cx={0} cy={0} rx={220} ry={90} />
    <ellipse cx={-130} cy={20} rx={140} ry={70} />
    <ellipse cx={140} cy={25} rx={160} ry={70} />
    <ellipse cx={20} cy={-50} rx={150} ry={80} />
  </g>
);
const P25Fields: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const layers: LayerSpec[] = [
    { z: 14, node: <FieldGrid p={ramp(t, 0.2, dur * 0.8, Easing.in(Easing.quad))} seed="fg25" /> },
    {
      z: 6,
      node: (
        <SVG>
          <g opacity={0.85}>
            <Cloud x={160} y={500} s={1.1} />
            <Cloud x={900} y={1400} s={1.2} />
          </g>
        </SVG>
      ),
    },
    {
      z: 3.4,
      node: (
        <SVG>
          <g opacity={0.9}>
            <Cloud x={980} y={420} s={1.5} />
            <Cloud x={60} y={1500} s={1.6} />
          </g>
        </SVG>
      ),
    },
  ];
  return (
    <AbsoluteFill>
      <Stage25D keys={[{ t: 0, cx: 0, cy: 0, cz: 0, focus: 14 }, { t: dur, cx: 20, cy: 40, cz: 2.6, focus: 11.4 }]} layers={layers} dofStrength={1.6} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.4), transparent 30%, transparent 70%, rgba(0,0,0,0.4))" }} />
      <Grade warm={0.4} vignette={0.6} tint="255,230,180" />
    </AbsoluteFill>
  );
};

// ─── 8 · wartime harbour at night ───────────────────────────────────────
const P25Harbour: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const shipX = interpolate(t, [0, dur * 0.38], [-300, 520], { ...clamp, easing: Easing.out(Easing.cubic) });
  const halt = ramp(t, dur * 0.38, dur * 0.5);
  const plate = ramp(t, dur * 0.58, dur * 0.58 + 0.9, Easing.out(Easing.back(1.4)));
  const layers: LayerSpec[] = [
    { z: 999, fixed: true, node: <SkyLayer time="night" sunX={830} sunY={300} rays="170,190,255" strength={0.6} stars /> },
    {
      z: 50,
      node: (
        <SVG>
          <path d="M-200,1090 L200,1060 L420,1075 L700,1050 L1280,1080 L1280,1120 L-200,1120 Z" fill="#0C1426" />
          {[120, 260, 380, 610, 760, 900].map((x, i) => (
            <circle key={i} cx={x} cy={1075 - (i % 3) * 6} r={4} fill="#FFD38A" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />
          ))}
        </SVG>
      ),
      haze: 0.1,
    },
    { z: 15, node: <Sea top={1100} colors={["#16284A", "#122240", "#0E1C36", "#0A162C"]} /> },
    {
      z: 9,
      node: (
        <SVG>
          <ellipse cx={830} cy={1220} rx={34} ry={260} fill="#C8D6FF" opacity={0.15} />
          <Steamer x={shipX} y={1150} w={560} dim={0.15 + halt * 0.45} />
        </SVG>
      ),
    },
    {
      z: 3,
      node:
        plate > 0 ? (
          <SVG>
            <g transform={`translate(0 ${(1 - plate) * 260})`}>
              <circle cx={540} cy={1480} r={340} fill="#FFB050" opacity={0.18 * plate} style={{ filter: "blur(30px)" }} />
              <Plate x={540} y={1500} w={520} glow={plate} />
            </g>
          </SVG>
        ) : null,
    },
  ];
  return (
    <AbsoluteFill>
      <Stage25D hazeColor="rgba(120,150,220,1)" keys={[{ t: 0, cx: -40, cy: 0, cz: 0, focus: 9 }, { t: dur * 0.55, cx: 0, cz: 0.5, focus: 8.5 }, { t: dur, cx: 0, cy: 30, cz: 0.9, focus: 2.1 }]} layers={layers} />
      <FogBand y={1080} h={300} color="140,160,220" opacity={0.35} />
      <Particles count={30} color="200,220,255" size={[1, 3]} seed="mist" speed={1.5} />
      <Grade warm={0} vignette={1} tint="90,120,220" />
    </AbsoluteFill>
  );
};

// ─── 10 · silhouette outro ──────────────────────────────────────────────
const P25Outro: React.FC<SceneProps> = ({ dur }) => {
  const layers: LayerSpec[] = [
    { z: 999, fixed: true, node: <SkyLayer time="dusk" sunX={540} sunY={900} rays="255,170,100" strength={1.6} /> },
    { z: 45, node: <Hills y={1060} top="#5A2E4A" bottom="#2A1428" amp={150} seed={7} />, haze: 0.2 },
    { z: 25, node: <PalmRow y={1080} count={9} minH={360} maxH={520} seed="ofar25" color="#2A1428" trunk="#2A1428" />, haze: 0.12 },
    {
      z: 14,
      node: (
        <AbsoluteFill>
          <Ground horizon={1060} road={[1200, 1380]} grass="#1C1420" roadColor="#3A2420" />
          <HouseRow y={1150} count={4} w={230} seed="oh25" lit={1} dim={0.55} />
        </AbsoluteFill>
      ),
    },
    { z: 10, node: <PalmRow y={1120} count={4} minH={620} maxH={760} seed="onear25" color="#120A12" trunk="#120A12" xJitter={200} /> },
    {
      z: 6,
      node: (
        <SVG>
          <Character x={430} y={1420} size={300} pose="wave" skin="#1A1014" shirt="#1E1218" lower="pants" lowerColor="#140C12" hair="long" />
          <Character x={650} y={1420} size={300} pose="wave" facing={-1} skin="#1A1014" shirt="#1E1218" lower="pants" lowerColor="#140C12" hair="long" phase={0.5} />
        </SVG>
      ),
    },
    { z: 2.2, node: <ForegroundFronds color="#0A0608" /> },
  ];
  return (
    <AbsoluteFill>
      <Stage25D hazeColor="rgba(255,150,100,1)" keys={[{ t: 0, cx: 0, cy: 0, cz: 0, focus: 6 }, { t: dur, cx: 0, cy: -120, cz: 0.5, focus: 5.5 }]} layers={layers} />
      <Particles count={24} color="255,200,120" size={[2, 4]} glow seed="ff2" area={[1000, 1700]} />
      <Grade warm={1} vignette={0.8} />
    </AbsoluteFill>
  );
};

export const KAPPA25_SCENES = {
  p25Verandah: P25Verandah,
  p25Map: P25Map,
  p25Voyage: P25Voyage,
  p25Village: P25Village,
  p25Famine: P25Famine,
  p25Palace: P25Palace,
  p25Fields: P25Fields,
  p25Harbour: P25Harbour,
  p25Outro: P25Outro,
} as const;
