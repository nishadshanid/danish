import React, { useMemo } from "react";
import * as THREE from "three";
import { kerala, landmasses, places, type LonLat } from "../data/geo";
import { K, partialLine, routeSamples, type Journey } from "../lib/camera";
import { facet, smooth, useSeconds, useShape, useStyle3D } from "./Scene3D";

const std = (c: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => <meshStandardMaterial color={c} flatShading roughness={0.85} {...extra} />;

/* ─── Ships ────────────────────────────────────────────────────────────── */

const hullGeo = (len: number, h: number, beam: number, shape: (g: THREE.BufferGeometry) => THREE.BufferGeometry = facet) => {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, h);
  s.quadraticCurveTo(-len / 2 + 0.2, 0, -len / 4, -h * 0.15);
  s.lineTo(len / 4, -h * 0.15);
  s.quadraticCurveTo(len / 2, 0, len / 2 + 0.4, h * 1.1);
  s.lineTo(-len / 2, h);
  const g = new THREE.ExtrudeGeometry(s, { depth: beam, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.25, bevelSegments: 1 });
  g.translate(0, 0, -beam / 2);
  return shape(g);
};

const sailGeo = (w: number, h: number, bulge: number, shape: (g: THREE.BufferGeometry) => THREE.BufferGeometry = facet) => {
  const g = new THREE.PlaneGeometry(w, h, 6, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / (h / 2);
    p.setZ(i, bulge * (1 - x * x) * (1 - 0.3 * y * y));
  }
  return shape(g);
};

/** Portuguese carrack, sailing toward +x. */
export const Carrack: React.FC<{ position: [number, number, number]; heading?: number; scale?: number }> = ({ position, heading = 0, scale = 1 }) => {
  const t = useSeconds();
  const shape = useShape();
  const clay = useStyle3D() === "clay";
  const hull = useMemo(() => hullGeo(7, 1.4, 2.2, shape), [clay]);
  const sailBig = useMemo(() => sailGeo(3.2, 2.6, 0.5, shape), [clay]);
  const sailSm = useMemo(() => sailGeo(2.4, 2.0, 0.4, shape), [clay]);
  return (
    <group position={[position[0], position[1] + Math.sin(t * 1.3) * 0.15, position[2]]} rotation={[Math.sin(t * 1.1) * 0.04, heading, Math.sin(t * 0.9) * 0.05]} scale={scale}>
      <mesh geometry={hull} castShadow receiveShadow>
        {std("#6B3E22")}
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[7.2, 0.18, 2.5]} />
        {std("#4A2814")}
      </mesh>
      <mesh position={[-2.9, 1.9, 0]} castShadow>
        <boxGeometry args={[1.8, 1.0, 2.3]} />
        {std("#7E4A28")}
      </mesh>
      <mesh position={[3.0, 1.8, 0]} castShadow>
        <boxGeometry args={[1.4, 0.8, 2.0]} />
        {std("#7E4A28")}
      </mesh>
      {[
        [-1.8, 5.2, sailSm, 3.4],
        [0.4, 6.4, sailBig, 4.4],
        [2.5, 5.0, sailSm, 3.2],
      ].map(([x, mh, sg, sy], i) => (
        <group key={i} position={[x as number, 1.4, 0]}>
          <mesh position={[0, (mh as number) / 2, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.11, mh as number, 6]} />
            {std("#4A2814")}
          </mesh>
          <mesh geometry={sg as THREE.BufferGeometry} position={[0, sy as number, 0.15]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <meshStandardMaterial color="#F4EBD5" side={THREE.DoubleSide} roughness={0.9} flatShading />
          </mesh>
          {i === 1 && (
            <group position={[0.7, sy as number, 0]} rotation={[0, Math.PI / 2, 0]}>
              <mesh position={[0, 0, 0.02]}>
                <boxGeometry args={[0.32, 1.7, 0.02]} />
                <meshStandardMaterial color="#C0302A" />
              </mesh>
              <mesh position={[0, 0.25, 0.02]}>
                <boxGeometry args={[1.4, 0.32, 0.02]} />
                <meshStandardMaterial color="#C0302A" />
              </mesh>
            </group>
          )}
          <mesh position={[0.35, (mh as number) + 0.1, 0]} rotation={[0, Math.sin(t * 6 + i) * 0.4, 0]}>
            <boxGeometry args={[0.7, 0.25, 0.02]} />
            <meshStandardMaterial color="#C0302A" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <mesh position={[4.3, 1.5, 0]} rotation={[0, 0, -0.55]}>
        <cylinderGeometry args={[0.05, 0.08, 3, 6]} />
        {std("#4A2814")}
      </mesh>
    </group>
  );
};

/** 1940s cargo steamer with rice sacks. `halt` dims its lights. */
export const Steamer: React.FC<{ position: [number, number, number]; heading?: number; lights?: number }> = ({ position, heading = 0, lights = 1 }) => {
  const t = useSeconds();
  const shape = useShape();
  const clay = useStyle3D() === "clay";
  const hull = useMemo(() => hullGeo(9, 1.2, 2.6, shape), [clay]);
  return (
    <group position={[position[0], position[1] + Math.sin(t * 1.1) * 0.1, position[2]]} rotation={[0, heading, Math.sin(t * 0.8) * 0.03]}>
      <mesh geometry={hull} castShadow receiveShadow>
        {std("#3A4452")}
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[9.4, 0.12, 3.0]} />
        <meshStandardMaterial color="#C0392B" />
      </mesh>
      <mesh position={[1.8, 1.9, 0]} castShadow>
        <boxGeometry args={[2.4, 1.3, 2.2]} />
        {std("#D8D0BC")}
      </mesh>
      {[-0.6, 0, 0.6].map((z, i) => (
        <mesh key={i} position={[1.8 + (i - 1) * 0.7, 2.0, 1.11]}>
          <boxGeometry args={[0.4, 0.35, 0.02]} />
          <meshStandardMaterial color="#FFD38A" emissive="#FFB040" emissiveIntensity={1.5 * lights} />
        </mesh>
      ))}
      <mesh position={[2.3, 3.4, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.5, 1.8, 10]} />
        {std("#2A2F38")}
      </mesh>
      <mesh position={[2.3, 3.8, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.3, 10]} />
        <meshStandardMaterial color="#C0392B" />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const p = ((t * 0.4 + i / 4) % 1);
        return (
          <mesh key={i} position={[2.3 - p * 2.5, 4.4 + p * 3, 0]} scale={0.4 + p * 1.2}>
            <icosahedronGeometry args={[0.6, 1]} />
            <meshStandardMaterial color="#7A8090" transparent opacity={0.5 * (1 - p)} flatShading depthWrite={false} />
          </mesh>
        );
      })}
      {/* rice sacks */}
      {[
        [-3.2, 0, -0.6],
        [-3.2, 0, 0.6],
        [-2.2, 0, -0.6],
        [-2.2, 0, 0.6],
        [-2.7, 0.5, 0],
        [-1.2, 0, 0],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, 0.75 + y, z]} rotation={[0, i * 0.3, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.32, 0.45, 3, 8]} />
          {std("#D8C9A3")}
        </mesh>
      ))}
    </group>
  );
};

/* ─── Clay pot with draining rice ──────────────────────────────────────── */

export const ClayPot: React.FC<{ position: [number, number, number]; tilt?: number; fill?: number; draining?: number; scale?: number }> = ({ position, tilt = 0, fill = 0.8, draining = 0, scale = 1 }) => {
  const t = useSeconds();
  const clay = useStyle3D() === "clay";
  const geo = useMemo(() => {
    const pts = [
      [0.0, 0],
      [0.35, 0.02],
      [0.62, 0.25],
      [0.72, 0.55],
      [0.6, 0.9],
      [0.38, 1.08],
      [0.42, 1.18],
      [0.36, 1.2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return clay ? smooth(new THREE.LatheGeometry(pts, 28)) : facet(new THREE.LatheGeometry(pts, 14));
  }, [clay]);
  const grains = useMemo(() => new Array(40).fill(0).map((_, i) => ({ o: i / 40, dx: Math.sin(i * 12.9) * 0.12, dz: Math.cos(i * 7.3) * 0.12 })), []);
  return (
    <group position={position} scale={scale}>
      <group rotation={[0, 0, -tilt]}>
        <mesh geometry={geo} castShadow receiveShadow>
          <meshStandardMaterial color="#B0582F" flatShading roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <torusGeometry args={[0.72, 0.03, 4, 18]} />
          {std("#7E3B1F")}
        </mesh>
        {fill > 0.02 && (
          <mesh position={[0, 0.5 + fill * 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.36 + fill * 0.15, 14]} />
            {std("#F6F2E6")}
          </mesh>
        )}
      </group>
      {draining > 0 &&
        grains.map((g, i) => {
          const p = (t * 0.9 + g.o) % 1;
          const mouthX = Math.sin(tilt) * 1.2;
          const mouthY = Math.cos(tilt) * 1.15;
          return (
            <mesh key={i} position={[mouthX + 0.15 + g.dx + p * 0.5, mouthY - p * p * 1.6, g.dz]} rotation={[i, i * 2, 0]} scale={draining}>
              <capsuleGeometry args={[0.018, 0.04, 2, 4]} />
              <meshStandardMaterial color="#FBF8EE" />
            </mesh>
          );
        })}
    </group>
  );
};

/* ─── Plate of kappa + fish curry ──────────────────────────────────────── */

export const Plate3D: React.FC<{ position: [number, number, number]; scale?: number; glow?: number }> = ({ position, scale = 1, glow = 0 }) => {
  const t = useSeconds();
  const mashDetail = useStyle3D() === "clay" ? 3 : 1;
  return (
    <group position={position} scale={scale}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[0.55, 0.5, 0.05, 28]} />
        <meshStandardMaterial color="#C9CFD5" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.02, 28]} />
        <meshStandardMaterial color="#DDE2E6" metalness={0.6} roughness={0.3} />
      </mesh>
      {[
        [-0.18, 0.09, -0.02, 0.15],
        [-0.05, 0.08, 0.1, 0.12],
        [-0.25, 0.08, 0.14, 0.11],
        [-0.12, 0.13, 0.03, 0.1],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1, 0.65, 1]} castShadow>
          <icosahedronGeometry args={[r, mashDetail]} />
          <meshStandardMaterial color={i % 2 ? "#F2CF6B" : "#EBC25A"} flatShading emissive="#FFB020" emissiveIntensity={glow * 0.35} />
        </mesh>
      ))}
      <group position={[0.24, 0.06, -0.05]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.17, 0.12, 0.1, 18]} />
          <meshStandardMaterial color="#9AA0A6" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.155, 18]} />
          <meshStandardMaterial color="#C2452D" roughness={0.4} emissive="#802010" emissiveIntensity={glow * 0.4} />
        </mesh>
        <mesh position={[0.02, 0.05, 0.02]} rotation={[-Math.PI / 2, 0, 0.4]}>
          <planeGeometry args={[0.16, 0.06]} />
          <meshStandardMaterial color="#E8A87C" />
        </mesh>
      </group>
      {[0, 1, 2].map((i) => {
        const p = (t * 0.45 + i / 3) % 1;
        return (
          <mesh key={i} position={[-0.1 + i * 0.15 + Math.sin(p * 6 + i) * 0.05, 0.25 + p * 0.9, 0]} scale={0.6 + p}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.35 * Math.sin(p * Math.PI)} depthWrite={false} />
          </mesh>
        );
      })}
      {glow > 0 && <pointLight position={[0, 0.5, 0.3]} color="#FFC060" intensity={glow * 4} distance={3} />}
    </group>
  );
};

/* ─── Globe ────────────────────────────────────────────────────────────── */

export const lonLatTo3 = (lon: number, lat: number, r: number): THREE.Vector3 => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
};

const tubeFrom = (pts: THREE.Vector3[], radius: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), radius, 5, false);

/** Night-blue globe with glowing coastlines, Kerala in gold, optional arcing route. Faces lon/lat toward +z. */
export const Globe: React.FC<{
  radius?: number;
  face: { lon: number; lat: number };
  route?: { journey: Journey; progress: number };
  pins?: { place: string; color: string; show: number }[];
  children?: (surface: (lon: number, lat: number, lift?: number) => { pos: THREE.Vector3; quat: THREE.Quaternion }) => React.ReactNode;
}> = ({ radius = 3, face, route, pins = [], children }) => {
  const t = useSeconds();
  const coasts = useMemo(
    () =>
      landmasses.map((poly) => {
        const pts = [...poly, poly[0]].filter(([, la]) => la < 78).map(([lo, la]) => lonLatTo3(lo, la, radius * 1.004));
        return tubeFrom(pts, radius * 0.0045);
      }),
    [radius],
  );
  const ker = useMemo(() => tubeFrom([...kerala, kerala[0]].map(([lo, la]) => lonLatTo3(lo, la, radius * 1.006)), radius * 0.009), [radius]);
  const routeGeo = useMemo(() => {
    if (!route || route.progress <= 0.001) return null;
    const pts = routeSamples(route.journey);
    const { line } = partialLine(pts, route.progress);
    if (line.length < 2) return null;
    const total = pts.length;
    const v = line.map((p, i) => {
      const lon = p[0] / K;
      const lat = -p[1] / K;
      const k = i / Math.max(1, total - 1);
      return lonLatTo3(lon, lat, radius * (1.01 + Math.sin(k * Math.PI) * 0.12));
    });
    return { tube: tubeFrom(v, radius * 0.012), tip: v[v.length - 1] };
  }, [route?.journey, route?.progress, radius]);
  const surface = (lon: number, lat: number, lift = 0) => {
    const pos = lonLatTo3(lon, lat, radius + lift);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize());
    return { pos, quat };
  };
  return (
    <group rotation={[(face.lat * Math.PI) / 180, (-face.lon * Math.PI) / 180, 0]}>
      <mesh>
        <sphereGeometry args={[radius, 64, 48]} />
        <meshStandardMaterial color="#0E2A44" roughness={0.6} metalness={0.1} emissive="#071830" emissiveIntensity={0.6} />
      </mesh>
      <mesh>
        <sphereGeometry args={[radius * 1.08, 48, 32]} />
        <meshBasicMaterial color="#3AA8E8" transparent opacity={0.08} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {coasts.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#6FDDF5" />
        </mesh>
      ))}
      <mesh geometry={ker}>
        <meshBasicMaterial color="#F0CB74" />
      </mesh>
      {routeGeo && (
        <>
          <mesh geometry={routeGeo.tube}>
            <meshBasicMaterial color="#F0CB74" />
          </mesh>
          <mesh position={routeGeo.tip}>
            <sphereGeometry args={[radius * 0.035, 12, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={routeGeo.tip}>
            <sphereGeometry args={[radius * 0.08, 12, 8]} />
            <meshBasicMaterial color="#F0CB74" transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </>
      )}
      {pins.map((p, i) => {
        if (p.show <= 0) return null;
        const pl = places[p.place].at as LonLat;
        const { pos, quat } = surface(pl[0], pl[1], 0.01);
        const pulse = (t * 0.8 + i * 0.3) % 1;
        return (
          <group key={i} position={pos} quaternion={quat} scale={p.show}>
            <mesh>
              <sphereGeometry args={[radius * 0.03, 12, 8]} />
              <meshBasicMaterial color={p.color} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={1 + pulse * 3}>
              <torusGeometry args={[radius * 0.04, radius * 0.006, 6, 24]} />
              <meshBasicMaterial color={p.color} transparent opacity={1 - pulse} />
            </mesh>
          </group>
        );
      })}
      {children?.(surface)}
    </group>
  );
};

/* ─── Field plots seen from above ──────────────────────────────────────── */

/** Grid of farm plots; plots turn into kappa (green bushes) in a seeded order as `p` goes 0→1. */
export const Fields: React.FC<{ p: number; cols?: number; rows?: number; cell?: number }> = ({ p, cols = 12, rows = 18, cell = 1.6 }) => {
  const plots = useMemo(() => {
    let s = 4242;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out: { x: number; z: number; o: number }[] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ x: (c - (cols - 1) / 2) * cell, z: (r - (rows - 1) / 2) * cell, o: rnd() });
    return out;
  }, [cols, rows, cell]);
  const bushRef = useMemo(() => new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: "#5FBF4E", flatShading: true }), plots.length * 4), [plots.length]);
  const m = new THREE.Matrix4();
  let k = 0;
  plots.forEach((pl) => {
    const g = Math.max(0, Math.min(1, (p - pl.o) * 6));
    [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([dx, dz]) => {
      const sc = Math.max(0.0001, g);
      m.compose(new THREE.Vector3(pl.x + dx, 0.15 + 0.15 * sc, pl.z + dz), new THREE.Quaternion(), new THREE.Vector3(sc, sc * 0.8, sc));
      bushRef.setMatrixAt(k++, m);
    });
  });
  bushRef.instanceMatrix.needsUpdate = true;
  bushRef.castShadow = true;
  return (
    <group>
      {plots.map((pl, i) => {
        const on = p > pl.o;
        return (
          <mesh key={i} position={[pl.x, 0.05, pl.z]} receiveShadow>
            <boxGeometry args={[cell - 0.14, 0.1, cell - 0.14]} />
            <meshStandardMaterial color={on ? "#3E7E36" : "#9A6A42"} roughness={1} emissive={on && p - pl.o < 0.08 ? "#F0CB74" : "#000"} emissiveIntensity={on ? Math.max(0, 0.6 - (p - pl.o) * 8) : 0} />
          </mesh>
        );
      })}
      <primitive object={bushRef} />
      {[-cols / 4, cols / 4].map((c) => (
        <mesh key={c} position={[c * cell, 0.04, 0]} receiveShadow>
          <boxGeometry args={[0.35, 0.08, rows * cell]} />
          <meshStandardMaterial color="#C08A5A" />
        </mesh>
      ))}
    </group>
  );
};
