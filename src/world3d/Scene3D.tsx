import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useMemo } from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ─── Lighting / atmosphere presets ──────────────────────────────────────── */

export interface Look {
  skyTop: string;
  skyHorizon: string;
  fog: string;
  fogDensity: number;
  sunDir: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  sunDisc?: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  exposure?: number;
  stars?: boolean;
}

export const LOOKS: Record<string, Look> = {
  dusk: { skyTop: "#3A2A6A", skyHorizon: "#FF9A5A", fog: "#E98A68", fogDensity: 0.022, sunDir: [-0.6, 0.18, -1], sunColor: "#FFB070", sunIntensity: 2.6, sunDisc: "#FFD9A0", hemiSky: "#FFC9A0", hemiGround: "#4A4060", hemiIntensity: 1.15, exposure: 1.12 },
  day: { skyTop: "#3E8EDB", skyHorizon: "#CBEBFF", fog: "#BFE2F5", fogDensity: 0.016, sunDir: [0.5, 0.9, 0.4], sunColor: "#FFF2D8", sunIntensity: 2.8, sunDisc: "#FFFBEA", hemiSky: "#BFE6FF", hemiGround: "#5A7A3A", hemiIntensity: 1.0 },
  famine: { skyTop: "#B8A27A", skyHorizon: "#EED8A8", fog: "#D9C28E", fogDensity: 0.05, sunDir: [0.2, 0.7, -0.6], sunColor: "#FFE6B0", sunIntensity: 2.4, sunDisc: "#FFF1CC", hemiSky: "#F2DFAE", hemiGround: "#7A6440", hemiIntensity: 0.8 },
  night: { skyTop: "#04081A", skyHorizon: "#1E3460", fog: "#13224A", fogDensity: 0.02, sunDir: [0.5, 0.5, -1], sunColor: "#B8C8FF", sunIntensity: 1.6, sunDisc: "#EEF2FF", hemiSky: "#5A78C0", hemiGround: "#141428", hemiIntensity: 0.95, stars: true },
  space: { skyTop: "#050A1C", skyHorizon: "#12204A", fog: "#050A1C", fogDensity: 0.0, sunDir: [-0.7, 0.4, 0.6], sunColor: "#FFFFFF", sunIntensity: 2.2, hemiSky: "#6FA8FF", hemiGround: "#101830", hemiIntensity: 0.6, stars: true },
  sunset: { skyTop: "#5A2E7A", skyHorizon: "#FF8A4A", fog: "#D9785A", fogDensity: 0.014, sunDir: [0.0, 0.12, -1], sunColor: "#FFA060", sunIntensity: 2.8, sunDisc: "#FFE0A0", hemiSky: "#FFB08A", hemiGround: "#2A2A5A", hemiIntensity: 0.9 },
};

/** Gradient sky dome, sun disc with soft halo, optional stars. Not affected by fog. */
const SkyDome: React.FC<{ look: Look }> = ({ look }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(400, 32, 24);
    const top = new THREE.Color(look.skyTop);
    const hor = new THREE.Color(look.skyHorizon);
    const pos = g.attributes.position;
    const cols: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 400;
      const t = Math.pow(Math.max(0, y), 0.55);
      const c = hor.clone().lerp(top, y < 0 ? 0 : t);
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, [look.skyTop, look.skyHorizon]);
  const stars = useMemo(() => {
    if (!look.stars) return null;
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) {
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(rnd() * 0.95);
      p.push(380 * Math.sin(ph) * Math.cos(th), 380 * Math.cos(ph), 380 * Math.sin(ph) * Math.sin(th));
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, [look.stars]);
  const sun = new THREE.Vector3(...look.sunDir).normalize().multiplyScalar(360);
  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      {stars && (
        <points geometry={stars}>
          <pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={0.85} />
        </points>
      )}
      {look.sunDisc && (
        <group position={sun}>
          <mesh>
            <sphereGeometry args={[9, 24, 16]} />
            <meshBasicMaterial color={look.sunDisc} fog={false} />
          </mesh>
          {[22, 40, 70].map((r, i) => (
            <mesh key={r}>
              <sphereGeometry args={[r, 24, 16]} />
              <meshBasicMaterial color={look.sunDisc} transparent opacity={[0.35, 0.16, 0.07][i]} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/* ─── Cinematic camera ───────────────────────────────────────────────────── */

export interface CamKey {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
}

const ease = Easing.inOut(Easing.cubic);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];

export function camAt(keys: CamKey[], t: number) {
  if (t <= keys[0].t) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.t) {
      const k = ease((t - a.t) / Math.max(1e-6, b.t - a.t));
      return { t, pos: lerp3(a.pos, b.pos, k), look: lerp3(a.look, b.look, k), fov: (a.fov ?? 38) + ((b.fov ?? 38) - (a.fov ?? 38)) * k };
    }
  }
  return keys[keys.length - 1];
}

const CameraRig: React.FC<{ keys: CamKey[]; drift: number }> = ({ keys, drift }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  useLayoutEffect(() => {
    const c = camAt(keys, t);
    // subtle handheld float, deterministic
    const dx = Math.sin(t * 0.9) * 0.04 * drift;
    const dy = Math.sin(t * 1.3 + 1) * 0.03 * drift;
    camera.position.set(c.pos[0] + dx, c.pos[1] + dy, c.pos[2]);
    camera.fov = c.fov ?? 38;
    camera.updateProjectionMatrix();
    camera.lookAt(c.look[0], c.look[1], c.look[2]);
  }, [camera, keys, t, drift]);
  return null;
};

/* ─── Style: low-poly (faceted) or clay (smooth, matte, pastel, tilt-shift) ── */

export type Style3D = "lowpoly" | "clay";
export const StyleCtx = React.createContext<Style3D>("lowpoly");
export const useStyle3D = () => React.useContext(StyleCtx);

/** Lift a colour toward a soft, saturated pastel (clay look). */
export function pastel(c: THREE.Color) {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return c.setHSL(hsl.h, Math.min(1, hsl.s * 0.85 + 0.12), Math.min(0.92, hsl.l * 0.68 + 0.27));
}
const pastelHex = (hex: string) => "#" + pastel(new THREE.Color(hex)).getHexString();

function clayLook(look: Look): Look {
  return {
    ...look,
    skyTop: pastelHex(look.skyTop),
    skyHorizon: pastelHex(look.skyHorizon),
    fog: pastelHex(look.fog),
    hemiSky: pastelHex(look.hemiSky),
    hemiGround: pastelHex(look.hemiGround),
    hemiIntensity: look.hemiIntensity * 1.45,
    sunIntensity: look.sunIntensity * 0.8,
    exposure: (look.exposure ?? 1) * 1.08,
  };
}

/**
 * Clay pass: turns every standard material in the scene matte, smooth-shaded and
 * pastel. Runs each frame (cheap: materials are converted once, flagged in userData).
 */
const ClayPass: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m || !(m as THREE.MeshStandardMaterial).isMeshStandardMaterial || m.userData.clay) return;
      pastel(m.color);
      m.flatShading = false;
      m.roughness = Math.max(0.75, m.roughness);
      m.metalness = Math.min(0.15, m.metalness);
      m.userData.clay = true;
      m.needsUpdate = true;
    });
  }, [scene, frame]);
  return null;
};

/** Faceted geometry for low-poly; smooth, welded geometry for clay. */
export function useShape() {
  const style = useStyle3D();
  return (g: THREE.BufferGeometry) => (style === "clay" ? smooth(g) : facet(g));
}
export function smooth(g: THREE.BufferGeometry) {
  const base = g.index ? g : mergeVertices(g, 1e-4);
  base.computeVertexNormals();
  return base;
}

/** Tilt-shift: blur the top and bottom of the frame like a macro lens over a miniature. */
const TiltShift: React.FC = () => {
  const band = (top: boolean): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    right: 0,
    [top ? "top" : "bottom"]: 0,
    height: top ? "34%" : "30%",
    backdropFilter: "blur(9px) saturate(1.1)",
    WebkitBackdropFilter: "blur(9px) saturate(1.1)",
    maskImage: `linear-gradient(${top ? "180deg" : "0deg"}, #000 0%, #000 35%, transparent 100%)`,
    WebkitMaskImage: `linear-gradient(${top ? "180deg" : "0deg"}, #000 0%, #000 35%, transparent 100%)`,
    pointerEvents: "none",
  });
  return (
    <>
      <div style={band(true)} />
      <div style={band(false)} />
    </>
  );
};

/* ─── Scene wrapper ──────────────────────────────────────────────────────── */

export const Scene3D: React.FC<{ look: Look; keys: CamKey[]; children: React.ReactNode; drift?: number; shadowSize?: number; shadowRange?: number; style?: Style3D }> = ({
  look: baseLook,
  keys,
  children,
  drift = 1,
  shadowSize = 2048,
  shadowRange = 18,
  style = "lowpoly",
}) => {
  const clay = style === "clay";
  const look = clay ? clayLook(baseLook) : baseLook;
  const sun = new THREE.Vector3(...look.sunDir).normalize().multiplyScalar(40);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows={clay ? "variance" : true}
        dpr={1}
        gl={{ antialias: true, preserveDrawingBuffer: true, toneMappingExposure: look.exposure ?? 1 }}
        camera={{ fov: 38, near: 0.1, far: 1000, position: [0, 2, 8] }}
      >
        <StyleCtx.Provider value={style}>
          <color attach="background" args={[look.skyHorizon]} />
          {look.fogDensity > 0 && <fogExp2 attach="fog" args={[look.fog, look.fogDensity * (clay ? 0.8 : 1)]} />}
          <SkyDome look={look} />
          <hemisphereLight args={[look.hemiSky, look.hemiGround, look.hemiIntensity]} />
          <directionalLight
            castShadow
            position={sun}
            intensity={look.sunIntensity}
            color={look.sunColor}
            shadow-mapSize={[shadowSize, shadowSize]}
            shadow-bias={clay ? -0.0006 : -0.0004}
            shadow-normalBias={0.02}
            shadow-radius={clay ? 9 : 1}
            shadow-blurSamples={clay ? 16 : 8}
            shadow-camera-left={-shadowRange}
            shadow-camera-right={shadowRange}
            shadow-camera-top={shadowRange}
            shadow-camera-bottom={-shadowRange}
            shadow-camera-near={1}
            shadow-camera-far={120}
          />
          <CameraRig keys={keys} drift={drift} />
          {children}
          {clay && <ClayPass />}
        </StyleCtx.Provider>
      </ThreeCanvas>
      {clay && <TiltShift />}
    </div>
  );
};

/* ─── Shared helpers ─────────────────────────────────────────────────────── */

/** Deterministic value noise in [-1, 1]. */
export function noise2(x: number, z: number) {
  return (
    Math.sin(x * 0.31 + z * 0.17) * 0.5 +
    Math.sin(x * 0.73 - z * 0.41 + 1.7) * 0.3 +
    Math.sin(x * 1.57 + z * 1.13 + 4.1) * 0.2
  );
}

/** Make a geometry faceted (flat-shaded look with correct normals). */
export function facet(g: THREE.BufferGeometry) {
  const n = g.index ? g.toNonIndexed() : g;
  n.computeVertexNormals();
  return n;
}

export const useSeconds = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
