import React, { useMemo } from "react";
import * as THREE from "three";
import { facet, noise2, useSeconds, useStyle3D } from "./Scene3D";

/* ─── Terrain ──────────────────────────────────────────────────────────── */

export interface TerrainStyle {
  grass: string;
  grass2: string;
  soil: string;
  road?: { z: number; width: number; color: string };
  amp?: number;
  /** radius around origin kept flat for the action */
  flat?: number;
}

export const GREEN: TerrainStyle = { grass: "#4FA046", grass2: "#3E8A3C", soil: "#C9773F", road: { z: 1.6, width: 2.2, color: "#CC7A46" }, amp: 1.4, flat: 6 };
export const DRY: TerrainStyle = { grass: "#B5A46A", grass2: "#9E8C55", soil: "#C49A62", road: { z: 1.6, width: 2.2, color: "#C9A070" }, amp: 1.2, flat: 6 };
export const DUSK_GREEN: TerrainStyle = { grass: "#3E7A40", grass2: "#2F6634", soil: "#B8693E", road: { z: 1.8, width: 2.4, color: "#B86A40" }, amp: 1.4, flat: 6 };

export function terrainHeight(x: number, z: number, s: TerrainStyle) {
  const d = Math.hypot(x, z);
  const flatK = Math.min(1, Math.max(0, (d - (s.flat ?? 6)) / 10));
  const hills = Math.max(0, -z - 10) * 0.12; // rising hills in the back
  let h = (noise2(x, z) * (s.amp ?? 1.2) + hills) * flatK;
  if (s.road && Math.abs(z - s.road.z) < s.road.width / 2 + 0.3) h *= 0.2;
  return h;
}

export const Terrain: React.FC<{ style: TerrainStyle; size?: number; seg?: number }> = ({ style, size = 120, seg = 90 }) => {
  const look = useStyle3D();
  const geo = useMemo(() => {
    if (look === "clay") {
      const g = new THREE.PlaneGeometry(size, size, seg, seg);
      g.rotateX(-Math.PI / 2);
      const pos = g.attributes.position;
      const cols: number[] = [];
      const a = new THREE.Color(style.grass);
      const b = new THREE.Color(style.grass2);
      const road = style.road ? new THREE.Color(style.road.color) : null;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        pos.setY(i, terrainHeight(x, z, style) * 0.8);
        let c = a.clone().lerp(b, (noise2(x * 0.6, z * 0.6) + 1) / 2);
        if (road && style.road) {
          const d = Math.abs(z - style.road.z) - style.road.width / 2;
          if (d < 0.25) c = c.lerp(road, Math.min(1, (0.25 - d) / 0.5));
        }
        cols.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      g.computeVertexNormals();
      return g;
    }
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z, style));
    }
    const f = facet(g);
    const p2 = f.attributes.position;
    const cols: number[] = [];
    const a = new THREE.Color(style.grass);
    const b = new THREE.Color(style.grass2);
    const road = style.road ? new THREE.Color(style.road.color) : null;
    for (let i = 0; i < p2.count; i += 3) {
      const cx = (p2.getX(i) + p2.getX(i + 1) + p2.getX(i + 2)) / 3;
      const cz = (p2.getZ(i) + p2.getZ(i + 1) + p2.getZ(i + 2)) / 3;
      let c = a.clone().lerp(b, (noise2(cx * 2.1, cz * 2.3) + 1) / 2);
      if (road && style.road && Math.abs(cz - style.road.z) < style.road.width / 2) c = road.clone().offsetHSL(0, 0, (noise2(cx * 3, cz * 3) * 0.03));
      for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);
    }
    f.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return f;
  }, [style, size, seg, look]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} flatShading />
    </mesh>
  );
};

/* ─── Sea ──────────────────────────────────────────────────────────────── */

export const Sea: React.FC<{ color: string; size?: number; seg?: number; amp?: number; y?: number }> = ({ color, size = 160, seg = 70, amp = 0.35, y = 0 }) => {
  const t = useSeconds();
  const look = useStyle3D();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    return look === "clay" ? g : g.toNonIndexed();
  }, [size, seg, look]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, Math.sin(x * 0.35 + t * 1.6) * amp + Math.sin(z * 0.5 - t * 1.2 + x * 0.1) * amp * 0.7 + Math.sin((x + z) * 0.9 + t * 2.4) * amp * 0.25);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <mesh geometry={geo} position={[0, y, 0]} receiveShadow>
      <meshStandardMaterial color={color} flatShading roughness={0.25} metalness={0.15} />
    </mesh>
  );
};

/* ─── Palm ─────────────────────────────────────────────────────────────── */

const frondGeo = (() => {
  // long serrated leaf in the XZ plane pointing +X, drooping in -Y
  const shape = new THREE.Shape();
  const L = 2.4;
  shape.moveTo(0, 0);
  const n = 14;
  for (let i = 1; i <= n; i++) {
    const x = (i / n) * L;
    const w = 0.42 * Math.sin((i / n) * Math.PI) * (1 - i / (n * 1.4));
    shape.lineTo(x, i % 2 ? w : w * 0.55);
  }
  for (let i = n; i >= 0; i--) {
    const x = (i / n) * L;
    const w = 0.42 * Math.sin((i / n) * Math.PI) * (1 - i / (n * 1.4));
    shape.lineTo(x, -(i % 2 ? w : w * 0.55));
  }
  const g = new THREE.ShapeGeometry(shape);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setY(i, -0.32 * x * x + Math.abs(p.getZ(i)) * 0.35);
  }
  return facet(g);
})();

export const Palm: React.FC<{ position: [number, number, number]; height?: number; lean?: number; seed?: number; leaf?: string; trunk?: string; scale?: number }> = ({
  position,
  height = 7,
  lean = 0.15,
  seed = 1,
  leaf = "#3E9A44",
  trunk = "#8A6A48",
  scale = 1,
}) => {
  const t = useSeconds();
  const segs = 7;
  const pieces = useMemo(() => {
    const out: { p: [number, number, number]; r: number }[] = [];
    for (let i = 0; i < segs; i++) {
      const k = i / segs;
      out.push({ p: [Math.sin(k * 1.4) * lean * height * 0.6, k * height + height / segs / 2, 0], r: 0.22 - k * 0.08 });
    }
    return out;
  }, [height, lean]);
  const top: [number, number, number] = [Math.sin(1.4) * lean * height * 0.6, height, 0];
  const sway = Math.sin(t * 1.1 + seed) * 0.06;
  return (
    <group position={position} rotation={[0, seed * 1.7, 0]} scale={scale}>
      {pieces.map((pc, i) => (
        <mesh key={i} position={pc.p} castShadow rotation={[0, 0, -Math.cos((i / segs) * 1.4) * lean * 0.9]}>
          <cylinderGeometry args={[pc.r * 0.9, pc.r, height / segs + 0.05, 7]} />
          <meshStandardMaterial color={i % 2 ? trunk : new THREE.Color(trunk).offsetHSL(0, 0, -0.06).getStyle()} flatShading roughness={1} />
        </mesh>
      ))}
      <group position={top} rotation={[sway, 0, sway * 0.6]}>
        {new Array(10).fill(0).map((_, i) => (
          <mesh key={i} geometry={frondGeo} castShadow rotation={[0, (i / 10) * Math.PI * 2 + seed, 0.25 + (i % 3) * 0.12]}>
            <meshStandardMaterial color={i % 2 ? leaf : new THREE.Color(leaf).offsetHSL(0, 0.02, -0.06).getStyle()} side={THREE.DoubleSide} flatShading roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, -0.15, 0]} castShadow>
          <icosahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color="#6B4A2A" flatShading />
        </mesh>
      </group>
    </group>
  );
};

/** Ring of palms placed around a clearing, deterministic. */
export const PalmGrove: React.FC<{ count: number; rMin: number; rMax: number; style: TerrainStyle; seed?: number; zMax?: number; leaf?: string; trunk?: string }> = ({
  count,
  rMin,
  rMax,
  style,
  seed = 3,
  zMax = -2,
  leaf,
  trunk,
}) => {
  const items = useMemo(() => {
    let s = seed * 9973;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out: { x: number; z: number; h: number; lean: number; sd: number }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < count * 20) {
      const a = rnd() * Math.PI * 2;
      const r = rMin + rnd() * (rMax - rMin);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (z > zMax) continue;
      out.push({ x, z, h: 6 + rnd() * 4, lean: (rnd() - 0.5) * 0.5, sd: rnd() * 10 });
    }
    return out;
  }, [count, rMin, rMax, seed, zMax]);
  return (
    <>
      {items.map((p, i) => (
        <Palm key={i} position={[p.x, terrainHeight(p.x, p.z, style) - 0.1, p.z]} height={p.h} lean={p.lean} seed={p.sd} leaf={leaf} trunk={trunk} />
      ))}
    </>
  );
};

/* ─── Cassava (kappa) plant ───────────────────────────────────────────── */

const lobeGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.07, 0.25, 0, 0.55);
  s.quadraticCurveTo(-0.07, 0.25, 0, 0);
  const g = new THREE.ShapeGeometry(s, 4);
  g.rotateX(-Math.PI / 2 + 0.5);
  return g;
})();

const PalmateLeaf: React.FC<{ position: [number, number, number]; rot: number; s: number }> = ({ position, rot, s }) => (
  <group position={position} rotation={[0, rot, 0]} scale={s}>
    {[-1.3, -0.85, -0.42, 0, 0.42, 0.85, 1.3].map((a, i) => (
      <mesh key={i} geometry={lobeGeo} rotation={[0, a, 0]} castShadow>
        <meshStandardMaterial color={i % 2 ? "#4FB548" : "#3E9E3C"} side={THREE.DoubleSide} roughness={0.7} />
      </mesh>
    ))}
  </group>
);

export const KappaPlant3D: React.FC<{ position: [number, number, number]; grow?: number; height?: number; seed?: number; glow?: number }> = ({ position, grow = 1, height = 1.4, seed = 0, glow = 0 }) => {
  const t = useSeconds();
  const g = Math.max(0.001, Math.min(1, grow));
  const sway = Math.sin(t * 1.4 + seed) * 0.05;
  const H = height * g;
  return (
    <group position={position} rotation={[sway, seed, sway * 0.5]}>
      <mesh position={[0, H / 2, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.04, H, 6]} />
        <meshStandardMaterial color="#8E7A5C" flatShading emissive={glow ? "#40FF60" : "#000"} emissiveIntensity={glow * 0.2} />
      </mesh>
      {[0.3, 0.55, 0.8].map((k) => (
        <mesh key={k} position={[0, H * k, 0]}>
          <sphereGeometry args={[0.035, 6, 4]} />
          <meshStandardMaterial color="#6E5E44" />
        </mesh>
      ))}
      {g > 0.25 && (
        <>
          <PalmateLeaf position={[0.12 * g, H * 0.82, 0]} rot={0.6} s={0.9 * g} />
          <PalmateLeaf position={[-0.12 * g, H * 0.75, 0.05]} rot={-2.2} s={0.85 * g} />
        </>
      )}
      <PalmateLeaf position={[0, H, 0]} rot={1.6} s={1.05 * g} />
    </group>
  );
};

/* ─── Buildings ───────────────────────────────────────────────────────── */

/** Hipped-roof pyramid scaled to a rectangle. */
const HipRoof: React.FC<{ w: number; d: number; h: number; color: string; y: number }> = ({ w, d, h, color, y }) => (
  <mesh position={[0, y + h / 2, 0]} scale={[w / Math.SQRT2, 1, d / Math.SQRT2]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
    <coneGeometry args={[1, h, 4, 1]} />
    <meshStandardMaterial color={color} flatShading roughness={0.85} />
  </mesh>
);

export const KeralaHouse: React.FC<{ position: [number, number, number]; rotation?: number; w?: number; d?: number; lit?: number; wall?: string; roof?: string }> = ({
  position,
  rotation = 0,
  w = 4,
  d = 3,
  lit = 0,
  wall = "#F3E8D4",
  roof = "#C8553A",
}) => {
  const h = 1.9;
  const win = new THREE.Color(lit > 0 ? "#FFC870" : "#3A3A3A");
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.4, 0.3, d + 0.4]} />
        <meshStandardMaterial color="#B9A588" roughness={1} />
      </mesh>
      <mesh position={[0, 0.3 + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.3 + h + 0.05, 0]} castShadow>
        <boxGeometry args={[w + 1.1, 0.1, d + 1.1]} />
        <meshStandardMaterial color="#8E3524" />
      </mesh>
      <HipRoof w={w + 1.1} d={d + 1.1} h={1.5} color={roof} y={0.3 + h + 0.1} />
      <mesh position={[0, 0.3 + 0.8, d / 2 + 0.01]}>
        <boxGeometry args={[0.8, 1.6, 0.05]} />
        <meshStandardMaterial color="#5A3A28" />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * w * 0.3, 0.3 + 1.15, d / 2 + 0.01]}>
          <boxGeometry args={[0.7, 0.6, 0.05]} />
          <meshStandardMaterial color={win} emissive={lit > 0 ? "#FFB050" : "#000"} emissiveIntensity={lit * 1.6} />
        </mesh>
      ))}
      {lit > 0 && <pointLight position={[0, 1.4, d / 2 + 0.8]} color="#FFB060" intensity={lit * 6} distance={6} decay={2} />}
    </group>
  );
};

export const Palace: React.FC<{ position: [number, number, number]; w?: number }> = ({ position, w = 14 }) => {
  const t = useSeconds();
  const d = 5;
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 1, 0.6, d + 1]} />
        <meshStandardMaterial color="#D9CCB2" />
      </mesh>
      {[0, 1].map((fl) => (
        <mesh key={fl} position={[0, 0.6 + 1.6 + fl * 3.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, 3.2, d]} />
          <meshStandardMaterial color="#F5EEDF" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 0.6 + 3.2, d / 2 + 0.25]} castShadow>
        <boxGeometry args={[w + 0.4, 0.25, 0.6]} />
        <meshStandardMaterial color="#D9CCB2" />
      </mesh>
      {new Array(9).fill(0).map((_, i) => {
        const x = -w / 2 + 0.9 + i * ((w - 1.8) / 8);
        return (
          <group key={i}>
            <mesh position={[x, 0.6 + 1.2, d / 2 + 0.02]}>
              <boxGeometry args={[0.9, 2.2, 0.06]} />
              <meshStandardMaterial color="#6C5A48" />
            </mesh>
            <mesh position={[x, 0.6 + 2.3, d / 2 + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.45, 0.45, 0.06, 12, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#6C5A48" />
            </mesh>
            <mesh position={[x, 0.6 + 4.9, d / 2 + 0.02]}>
              <boxGeometry args={[0.7, 1.2, 0.06]} />
              <meshStandardMaterial color="#6C5A48" />
            </mesh>
          </group>
        );
      })}
      <HipRoof w={w + 1.2} d={d + 1.4} h={2.2} color="#B9472F" y={0.6 + 6.4} />
      <group position={[0, 0.6 + 6.4 + 2.2, 0]}>
        <mesh position={[0, 1, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 2, 6]} />
          <meshStandardMaterial color="#5A4630" />
        </mesh>
        <mesh position={[0.55, 1.7, 0]} rotation={[0, Math.sin(t * 3) * 0.3, 0]}>
          <boxGeometry args={[1.1, 0.6, 0.02]} />
          <meshStandardMaterial color="#D4A017" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

/** Simple low-poly bush. */
export const Bush: React.FC<{ position: [number, number, number]; s?: number; color?: string }> = ({ position, s = 1, color = "#3B8A3A" }) => {
  const detail = useStyle3D() === "clay" ? 3 : 0;
  return (
  <group position={position} scale={s}>
    {[[0, 0.35, 0, 0.5], [0.35, 0.3, 0.1, 0.38], [-0.3, 0.28, -0.05, 0.36]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow>
        <icosahedronGeometry args={[r, detail]} />
        <meshStandardMaterial color={i ? new THREE.Color(color).offsetHSL(0, 0, 0.05).getStyle() : color} flatShading />
      </mesh>
    ))}
  </group>
  );
};
