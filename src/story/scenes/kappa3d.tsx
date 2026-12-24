import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import * as THREE from "three";
import { Vignette } from "../../components/Background";
import { places } from "../../data/geo";
import { LightLeak } from "../../overlay/Overlays";
import { Scroll } from "../../world/Props";
import { Bush, DRY, DUSK_GREEN, GREEN, KappaPlant3D, KeralaHouse, Palace, PalmGrove, Sea, Terrain, terrainHeight } from "../../world3d/Environment";
import { Person } from "../../world3d/Person";
import { Carrack, ClayPot, Fields, Globe, Plate3D, Steamer } from "../../world3d/Props3D";
import { LOOKS, Scene3D, useSeconds, type CamKey, type Style3D } from "../../world3d/Scene3D";
import type { SceneProps } from "./index";

/* Cinematic low-poly 3D versions of the kappa story shots. */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const SILHOUETTE = { ...LOOKS.dusk, sunDir: [0, 0.07, -1] as [number, number, number], hemiIntensity: 0.35, sunIntensity: 1.6, skyHorizon: "#FF8A40", fog: "#C46A50" };

const Table: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.4, 0.08, 1.1]} />
      <meshStandardMaterial color="#7A5236" roughness={0.8} />
    </mesh>
    {[
      [-1.1, -0.45],
      [1.1, -0.45],
      [-1.1, 0.45],
      [1.1, 0.45],
    ].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.37, z]} castShadow>
        <boxGeometry args={[0.08, 0.74, 0.08]} />
        <meshStandardMaterial color="#5A3A24" />
      </mesh>
    ))}
  </group>
);

// ─── 1 & 9 · dusk verandah ───────────────────────────────────────────────
const K3Verandah: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const finale = props.finale === true;
  const keys: CamKey[] = finale
    ? [
        { t: 0, pos: [-3.8, 2.1, 6.4], look: [0, 1.4, -0.6], fov: 40 },
        { t: dur, pos: [3.2, 2.2, 6.4], look: [0, 3.0, -2], fov: 42 },
      ]
    : [
        { t: 0, pos: [0.6, 2.8, 9.5], look: [0, 1.2, -0.8], fov: 40 },
        { t: dur, pos: [0.15, 1.5, 2.7], look: [0, 0.85, 0.5], fov: 34 },
      ];
  const arc = finale ? ramp(t, 0.6, dur - 0.6) : 0;
  const arcPts = React.useMemo(() => {
    const out: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      out.push(new THREE.Vector3(lerp(-14, 14, k), 5 + Math.sin(k * Math.PI) * 5, -24));
    }
    return out;
  }, []);
  const arcGeo = React.useMemo(() => {
    const n = Math.max(2, Math.round(arc * 40));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts.slice(0, n + 1)), n * 2, 0.08, 5, false);
  }, [arc, arcPts]);
  return (
    <AbsoluteFill>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.dusk} keys={keys}>
        <Terrain style={DUSK_GREEN} />
        <KeralaHouse position={[0, 0, -3.6]} w={5.2} d={3.4} lit={1} />
        <KeralaHouse position={[-9, terrainHeight(-9, -9, DUSK_GREEN), -9]} rotation={0.4} lit={0.8} />
        <KeralaHouse position={[9, terrainHeight(9, -10, DUSK_GREEN), -10]} rotation={-0.4} lit={0.8} />
        <PalmGrove count={26} rMin={7} rMax={30} style={DUSK_GREEN} seed={5} leaf="#2F7A3A" />
        <mesh position={[0, 0.42, -0.75]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.12, 0.6]} />
          <meshStandardMaterial color="#6B4A30" />
        </mesh>
        <Person position={[-1.0, 0, -0.75]} pose="sitEat" skin="#7A4A30" shirt="#EDE6D6" lower="mundu" phase={0.3} />
        <Person position={[0.05, 0, -0.75]} pose="sitEat" skin="#8D5A3B" shirt="#B8467A" lower="saree" lowerColor="#7A2E62" hair="bun" phase={1.1} />
        <Person position={[1.05, 0, -0.75]} pose={finale ? "raise" : "sitEat"} scale={0.75} skin="#9A6444" shirt="#E8C24A" lower="skirt" lowerColor="#2E7D6B" hair="braids" phase={2} />
        <Table position={[0, 0, 0.55]} />
        <Plate3D position={[0, 0.82, 0.55]} scale={1.05} glow={finale ? 0.6 : 0.15} />
        {finale && arc > 0.01 && (
          <mesh geometry={arcGeo}>
            <meshBasicMaterial color="#FFD27A" fog={false} />
          </mesh>
        )}
      </Scene3D>
      <LightLeak />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// ─── 2 · the globe turns from Kerala to Brazil; kappa sprouts ────────────
const K3Globe: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const k = ramp(t, 0.4, dur * 0.65);
  const br = places.brazil.at;
  const face = { lon: lerp(76.3, br[0] - 4, k), lat: lerp(10.4, br[1] + 4, k) };
  const grow = ramp(t, dur * 0.68, dur - 0.2, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.space} keys={[{ t: 0, pos: [0, 0.4, 19], look: [0, 0, 0], fov: 34 }, { t: dur, pos: [0, 0.2, 15.5], look: [0, -0.3, 0], fov: 34 }]} drift={0.5}>
        <Globe
          face={face}
          pins={[
            { place: "kerala", color: "#F0CB74", show: 1 },
            { place: "brazil", color: "#7CF29B", show: ramp(t, dur * 0.5, dur * 0.65) },
          ]}
        >
          {(surface) => {
            const s = surface(br[0], br[1], 0.0);
            return (
              <group position={s.pos} quaternion={s.quat} scale={0.55}>
                <KappaPlant3D position={[0, 0, 0]} grow={grow} height={1.3} />
              </group>
            );
          }}
        </Globe>
      </Scene3D>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// ─── 3 · carrack at sunset, then the route on the globe ─────────────────
const K3Voyage: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const split = dur * 0.5;
  const mix = ramp(t, split - 0.35, split + 0.35);
  const shipX = -5 + t * 1.6;
  const route = ramp(t, split, dur - 0.3, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      {mix < 1 && (
        <AbsoluteFill style={{ opacity: 1 - mix }}>
          <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.sunset} keys={[{ t: 0, pos: [shipX - 9, 2.6, 19], look: [shipX + 0.5, 3.6, 0], fov: 40 }, { t: dur, pos: [shipX - 4, 1.8, 16], look: [shipX + 1, 3.8, 0], fov: 38 }]}>
            <Sea color="#4B4C8C" amp={0.4} />
            <Carrack position={[shipX, 0.1, 0]} />
          </Scene3D>
          <LightLeak color="255,140,90" strength={1.2} />
        </AbsoluteFill>
      )}
      {mix > 0 && (
        <AbsoluteFill style={{ opacity: mix }}>
          <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.space} keys={[{ t: 0, pos: [0, 1.2, 18.5], look: [0, 0, 0], fov: 34 }, { t: dur, pos: [0, 0.6, 16.5], look: [0, 0, 0], fov: 34 }]} drift={0.4}>
            <Globe
              face={{ lon: lerp(-10, 45, route), lat: lerp(-18, 0, route) }}
              route={{ journey: { from: "brazil", to: "kochi", route: "brazil-cape" }, progress: route }}
              pins={[
                { place: "brazil", color: "#7CF29B", show: 1 },
                { place: "kerala", color: "#F0CB74", show: route > 0.9 ? 1 : 0 },
              ]}
            />
          </Scene3D>
        </AbsoluteFill>
      )}
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// ─── 4 · village by day; a stranger crop ────────────────────────────────
const K3Village: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const walk1 = Math.min(1, t / 2.2);
  const walk2 = Math.min(1, t / 2.5);
  return (
    <AbsoluteFill>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.day} keys={[{ t: 0, pos: [0.6, 8, 14], look: [0, 2.2, -1], fov: 42 }, { t: dur, pos: [0.6, 2.4, 8.8], look: [0.2, 1.0, -0.3], fov: 42 }]}>
        <Terrain style={GREEN} />
        <KeralaHouse position={[-4.5, 0, -4.5]} rotation={0.25} />
        <KeralaHouse position={[2.8, 0, -5.5]} rotation={-0.15} />
        <KeralaHouse position={[9, terrainHeight(9, -4, GREEN), -4]} rotation={-0.5} />
        <PalmGrove count={30} rMin={6} rMax={32} style={GREEN} seed={9} />
        {[-1.2, -0.4, 0.4].map((x, i) => (
          <KappaPlant3D key={i} position={[x, 0, -0.9 + (i % 2) * 0.3]} grow={ramp(t, 0.2 + i * 0.3, 1.6 + i * 0.3, Easing.out(Easing.back(1.3)))} seed={i} />
        ))}
        <Bush position={[-3, 0, -1.6]} />
        <Bush position={[3.6, 0, -2.2]} s={0.8} />
        <Person position={[-2.3, 0, -0.7]} heading={1.1} pose="point" skin="#7A4A30" shirt="#F0EBDD" lower="mundu" />
        <Person position={[lerp(5, 1.2, walk1), 0, 0.5]} heading={walk1 < 1 ? -Math.PI / 2 : -2.2} pose={walk1 < 1 ? "walk" : "think"} skin="#8D5A3B" shirt="#3A7CC2" lower="mundu" phase={0.4} />
        <Person position={[lerp(6.5, 2.0, walk2), 0, 1.3]} heading={walk2 < 1 ? -Math.PI / 2 : -2.4} pose={walk2 < 1 ? "walk" : "think"} skin="#9A6444" shirt="#D45A5A" lower="skirt" lowerColor="#3E6E3A" hair="long" phase={1.3} />
      </Scene3D>
      <LightLeak color="255,240,200" strength={0.6} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// ─── 5 · famine ─────────────────────────────────────────────────────────
const K3Famine: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const tilt = ramp(t, 0.4, 1.4) * 0.6;
  const fill = interpolate(t, [1.2, dur - 0.8], [0.85, 0.05], clamp);
  return (
    <AbsoluteFill style={{ filter: "saturate(0.7) sepia(0.12)" }}>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.famine} keys={[{ t: 0, pos: [0, 1.6, 10], look: [0, 0.9, 0], fov: 40 }, { t: dur, pos: [0.4, 1.2, 7.2], look: [0, 0.8, 0.2], fov: 40 }]}>
        <Terrain style={DRY} />
        <KeralaHouse position={[-5, 0, -6]} rotation={0.3} wall="#E2D6BE" roof="#A8553E" />
        <KeralaHouse position={[4.5, 0, -7]} rotation={-0.3} wall="#E2D6BE" roof="#A8553E" />
        <PalmGrove count={18} rMin={7} rMax={30} style={DRY} seed={13} leaf="#8E8A4A" trunk="#7A6A4A" />
        <ClayPot position={[0, 0, 0.6]} scale={1.05} tilt={tilt} fill={fill} draining={t > 1.3 && t < dur - 0.6 ? 1 : 0} />
        <Person position={[-1.9, 0, -0.9]} heading={0.5} pose="think" skin="#7A4A30" shirt="#CFC6B2" lower="mundu" />
        <Person position={[2.0, 0, -0.8]} heading={-0.5} pose="stand" skin="#8D5A3B" shirt="#9A6A7A" lower="saree" lowerColor="#6A4A5A" hair="bun" />
        <Person position={[1.3, 0, -0.5]} heading={-0.4} pose="stand" scale={0.7} skin="#9A6444" shirt="#B89A5A" lower="skirt" lowerColor="#6A6A4A" hair="braids" />
      </Scene3D>
      <Vignette strength={1} />
    </AbsoluteFill>
  );
};

// ─── 6 · palace garden ──────────────────────────────────────────────────
const K3Palace: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const orbit = (a: number, r = 8.5, h = 2.6): [number, number, number] => [Math.sin(a) * r, h, Math.cos(a) * r];
  const scroll = ramp(t, dur * 0.55, dur * 0.55 + 1.1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.day} keys={[{ t: 0, pos: orbit(-0.7), look: [0, 1.0, -0.5], fov: 40 }, { t: dur, pos: orbit(0.3, 7, 2.1), look: [0.2, 1.0, -0.5], fov: 40 }]}>
        <Terrain style={{ ...GREEN, road: { z: -4.5, width: 2.2, color: "#D8B48A" } }} />
        <Palace position={[0, 0, -10]} w={16} />
        <PalmGrove count={16} rMin={13} rMax={34} style={GREEN} seed={21} />
        {[-6, -3, 3, 6].map((x) => (
          <Bush key={x} position={[x, 0, -6.5]} s={0.9} color="#3B7A36" />
        ))}
        <mesh position={[0.5, 0.03, 0.1]} receiveShadow>
          <cylinderGeometry args={[1.2, 1.3, 0.08, 16]} />
          <meshStandardMaterial color="#7E5434" roughness={1} />
        </mesh>
        <KappaPlant3D position={[0.85, 0.05, 0.15]} grow={ramp(t, 0.6, 2.8, Easing.out(Easing.back(1.2)))} seed={2} />
        <Person position={[0, 0, 0]} heading={1.2} pose="plant" skin="#8D5A3B" shirt="#F4ECD8" lower="mundu" lowerColor="#F6F1E4" crown />
        <Person position={[-1.8, 0, 0.6]} heading={0.9} pose="hold" skin="#7A4A30" shirt="#E7DFCF" lower="mundu" />
      </Scene3D>
      <LightLeak color="255,240,200" strength={0.5} />
      <Vignette strength={0.5} />
      {scroll > 0 && (
        <AbsoluteFill style={{ background: `rgba(10,8,4,${0.45 * scroll})` }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Scroll x={540} y={960} w={640} p={scroll} title="അറിയിപ്പ്" />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ─── 7 · aerial fields ──────────────────────────────────────────────────
const K3Fields: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  return (
    <AbsoluteFill>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={{ ...LOOKS.day, fogDensity: 0.008 }} keys={[{ t: 0, pos: [0, 12, 7], look: [0, 0, 0.5], fov: 40 }, { t: dur, pos: [0, 21, 12], look: [0, 0, -1], fov: 40 }]} shadowRange={24}>
        <Terrain style={{ ...GREEN, flat: 22, road: undefined }} size={160} />
        <Fields p={ramp(t, 0.2, dur * 0.8, Easing.in(Easing.quad))} />
        <PalmGrove count={30} rMin={16} rMax={40} style={{ ...GREEN, flat: 22 }} seed={33} zMax={40} />
      </Scene3D>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// ─── 8 · wartime harbour at night ───────────────────────────────────────
const K3Harbour: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useSeconds();
  const shipX = interpolate(t, [0, dur * 0.38], [-16, -2], { ...clamp, easing: Easing.out(Easing.cubic) });
  const halt = ramp(t, dur * 0.38, dur * 0.5);
  const plate = ramp(t, dur * 0.58, dur * 0.58 + 0.9, Easing.out(Easing.back(1.3)));
  const keys: CamKey[] = [
    { t: 0, pos: [3, 2.8, 13.5], look: [-2, 2.2, -1], fov: 40 },
    { t: dur * 0.55, pos: [2, 2.6, 12.5], look: [-1.5, 2.0, -1], fov: 40 },
    { t: dur, pos: [0.4, 1.9, 8.6], look: [0, 1.2, 4.6], fov: 38 },
  ];
  return (
    <AbsoluteFill>
      <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={LOOKS.night} keys={keys}>
        <Sea color="#1E2E52" amp={0.3} />
        <Steamer position={[shipX, 0.15, -1]} lights={1 - halt * 0.85} />
        {plate > 0 && <Plate3D position={[0, lerp(-0.6, 1.15, plate), 4.6]} scale={0.9} glow={plate} />}
      </Scene3D>
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 70%, rgba(255,180,80,${0.18 * plate}), transparent 70%)`, mixBlendMode: "screen" }} />
      <Vignette strength={1} />
    </AbsoluteFill>
  );
};

// ─── 10 · silhouette outro ──────────────────────────────────────────────
const K3Outro: React.FC<SceneProps> = ({ dur, props }) => (
  <AbsoluteFill>
    <Scene3D style={(props.style as Style3D) ?? "lowpoly"} look={SILHOUETTE} keys={[{ t: 0, pos: [0, 1.3, 6.2], look: [0, 1.3, 0], fov: 38 }, { t: dur, pos: [0, 2.4, 7.4], look: [0, 3.2, -10], fov: 40 }]}>
      <Terrain style={DUSK_GREEN} />
      <KeralaHouse position={[-4, 0, -5]} rotation={0.2} lit={1} />
      <KeralaHouse position={[4, 0, -6]} rotation={-0.2} lit={1} />
      <PalmGrove count={30} rMin={4} rMax={30} style={DUSK_GREEN} seed={44} leaf="#1E2A20" trunk="#2A2020" />
      <Person position={[-0.55, 0, 0]} pose="wave" scale={0.85} skin="#5A3A2A" shirt="#C2456A" lower="pants" lowerColor="#2A3460" hair="long" />
      <Person position={[0.55, 0, 0]} pose="wave" scale={0.85} skin="#5A3A2A" shirt="#C2456A" lower="pants" lowerColor="#2A3460" hair="long" phase={0.5} />
    </Scene3D>
    <LightLeak color="255,150,80" strength={1.3} />
    <Vignette strength={0.8} />
  </AbsoluteFill>
);

export const KAPPA3D_SCENES = {
  k3Verandah: K3Verandah,
  k3Globe: K3Globe,
  k3Voyage: K3Voyage,
  k3Village: K3Village,
  k3Famine: K3Famine,
  k3Palace: K3Palace,
  k3Fields: K3Fields,
  k3Harbour: K3Harbour,
  k3Outro: K3Outro,
} as const;
