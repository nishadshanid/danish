import React from "react";
import * as THREE from "three";
import { useSeconds, useStyle3D } from "./Scene3D";

export type Pose3D = "stand" | "walk" | "wave" | "raise" | "point" | "eat" | "sitEat" | "think" | "plant" | "hold";

export interface PersonProps {
  position: [number, number, number];
  /** heading in radians (0 = facing +z, toward the default camera) */
  heading?: number;
  pose?: Pose3D;
  scale?: number;
  skin?: string;
  shirt?: string;
  lower?: "mundu" | "saree" | "skirt" | "pants";
  lowerColor?: string;
  hair?: "short" | "bun" | "long" | "braids";
  crown?: boolean;
  phase?: number;
}

const D = Math.PI / 180;
const mat = (c: string, rough = 0.85) => <meshStandardMaterial color={c} roughness={rough} flatShading />;

/** One limb: pivots at its top, points down; `a` rotates it forward (deg). */
const Limb: React.FC<{ len: number; r: number; color: string; a: number; children?: React.ReactNode; z?: number }> = ({ len, r, color, a, children }) => (
  <group rotation={[-a * D, 0, 0]}>
    <mesh position={[0, -len / 2, 0]} castShadow>
      <capsuleGeometry args={[r, len - r * 2, 3, 8]} />
      {mat(color)}
    </mesh>
    <group position={[0, -len, 0]}>{children}</group>
  </group>
);

/** Stylised low-poly person, ~1.75 units tall. Deterministic poses driven by time. */
export const Person: React.FC<PersonProps> = ({
  position,
  heading = 0,
  pose = "stand",
  scale = 1,
  skin = "#8D5A3B",
  shirt = "#E8E2D6",
  lower = "mundu",
  lowerColor = "#F4F1EA",
  hair = "short",
  crown,
  phase = 0,
}) => {
  const t = useSeconds() + phase;
  const clay = useStyle3D() === "clay";
  let legA = 2,
    legB = -2,
    upA = 6,
    foreA = 10,
    upB = 6,
    foreB = 10,
    armSpreadA = 8,
    armSpreadB = 8,
    lean = 0,
    bob = 0,
    hipDrop = 0;
  const w = Math.sin(t * 6.5);
  switch (pose) {
    case "walk":
      legA = 24 * w;
      legB = -24 * w;
      upA = -20 * w;
      foreA = upA + 12;
      upB = 20 * w;
      foreB = upB + 12;
      bob = Math.abs(Math.cos(t * 6.5)) * 0.04;
      break;
    case "wave":
      upA = 165;
      foreA = 165 + Math.sin(t * 9) * 25;
      armSpreadA = 25;
      break;
    case "raise":
      upA = 170 + Math.sin(t * 6) * 8;
      foreA = upA;
      upB = 170 + Math.sin(t * 6 + 1) * 8;
      foreB = upB;
      armSpreadA = armSpreadB = 20;
      bob = Math.abs(Math.sin(t * 6)) * 0.08;
      break;
    case "point":
      upA = 85;
      foreA = 88;
      break;
    case "eat":
      upA = 30;
      foreA = 150 + Math.sin(t * 4) * 12;
      upB = 25;
      foreB = 85;
      break;
    case "sitEat":
      legA = legB = 85;
      hipDrop = 0.42;
      upA = 30;
      foreA = 150 + Math.max(0, Math.sin(t * 3.2)) * 15;
      upB = 25;
      foreB = 80;
      break;
    case "think":
      upA = 35;
      foreA = 160;
      upB = 15;
      foreB = 80;
      lean = -3;
      break;
    case "plant":
      lean = 14;
      legA = 30;
      legB = -10;
      hipDrop = 0.12;
      upA = 70 + Math.sin(t * 5) * 10;
      foreA = 60;
      upB = 60;
      foreB = 50;
      break;
    case "hold":
      upA = 30;
      foreA = 90;
      upB = 30;
      foreB = 90;
      break;
  }
  const hipY = 0.85 - hipDrop;
  const shoulderY = 0.55;
  const skinM = skin;
  const legColor = lower === "pants" ? lowerColor : skin;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, heading, 0]} scale={scale}>
      {/* legs */}
      {[
        [-0.1, legB],
        [0.1, legA],
      ].map(([x, a], i) => (
        <group key={i} position={[x as number, hipY, 0]}>
          <Limb len={0.42} r={0.07} color={legColor} a={a as number}>
            <Limb len={0.42} r={0.065} color={legColor} a={pose === "sitEat" ? -85 : -Math.max(0, -(a as number)) * 0.7}>
              <mesh position={[0, -0.02, 0.06]} castShadow>
                <boxGeometry args={[0.12, 0.06, 0.22]} />
                {mat("#3A2A20")}
              </mesh>
            </Limb>
          </Limb>
        </group>
      ))}
      {/* body above the hips leans as one */}
      <group position={[0, hipY, 0]} rotation={[lean * D, 0, 0]}>
        {/* lower garment */}
        {(lower === "mundu" || lower === "saree") && pose !== "sitEat" && (
          <mesh position={[0, -0.36, 0]} castShadow>
            <cylinderGeometry args={[0.22, lower === "saree" ? 0.27 : 0.25, 0.78, 10]} />
            {mat(lowerColor)}
          </mesh>
        )}
        {lower === "skirt" && pose !== "sitEat" && (
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.32, 0.5, 10]} />
            {mat(lowerColor)}
          </mesh>
        )}
        {(lower === "mundu" || lower === "saree") && pose === "sitEat" && (
          <mesh position={[0, -0.05, 0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.26, 0.5, 10]} />
            {mat(lowerColor)}
          </mesh>
        )}
        {/* torso */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.34, 4, 10]} />
          {mat(shirt)}
        </mesh>
        {lower === "saree" && (
          <mesh position={[0.02, 0.32, 0.12]} rotation={[0, 0, -0.7]} castShadow>
            <boxGeometry args={[0.12, 0.6, 0.06]} />
            {mat(lowerColor)}
          </mesh>
        )}
        {/* arms */}
        {[
          [-0.26, upB, foreB, -armSpreadB],
          [0.26, upA, foreA, armSpreadA],
        ].map(([x, up, fore, spread], i) => (
          <group key={i} position={[x as number, shoulderY, 0]} rotation={[0, 0, (spread as number) * D]}>
            <Limb len={0.32} r={0.06} color={shirt} a={up as number}>
              <Limb len={0.3} r={0.052} color={skinM} a={(fore as number) - (up as number)}>
                <mesh position={[0, -0.02, 0]}>
                  <sphereGeometry args={[0.06, 8, 6]} />
                  {mat(skinM)}
                </mesh>
              </Limb>
            </Limb>
          </group>
        ))}
        {/* head */}
        <group position={[0, 0.83, 0]}>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.06, 0.07, 0.12, 8]} />
            {mat(skinM)}
          </mesh>
          <mesh castShadow scale={clay ? [1.08, 1.0, 1.0] : 1}>
            <icosahedronGeometry args={[clay ? 0.19 : 0.17, clay ? 4 : 1]} />
            {mat(skinM, 0.7)}
          </mesh>
          {[-0.065, 0.065].map((x) => (
            <group key={x} position={[x, 0.02, clay ? 0.17 : 0.155]}>
              {clay && (
                <mesh>
                  <sphereGeometry args={[0.04, 16, 12]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
              )}
              <mesh position={[0, 0, clay ? 0.025 : 0]}>
                <sphereGeometry args={[clay ? 0.024 : 0.022, 12, 8]} />
                <meshStandardMaterial color="#1B1410" />
              </mesh>
            </group>
          ))}
          {clay &&
            [-0.11, 0.11].map((x) => (
              <mesh key={x} position={[x, -0.04, 0.14]}>
                <sphereGeometry args={[0.03, 12, 8]} />
                <meshStandardMaterial color="#FF8A8A" transparent opacity={0.55} />
              </mesh>
            ))}
          <mesh position={[0, -0.06, 0.16]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.035, 0.008, 4, 10, Math.PI]} />
            <meshStandardMaterial color="#5A2A20" />
          </mesh>
          {/* hair cap */}
          <mesh position={[0, 0.03, -0.02]} rotation={[-0.35, 0, 0]}>
            <sphereGeometry args={[0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            {mat("#1B1410", 0.6)}
          </mesh>
          {hair === "bun" && (
            <mesh position={[0, 0.06, -0.19]}>
              <icosahedronGeometry args={[0.08, 1]} />
              {mat("#1B1410")}
            </mesh>
          )}
          {(hair === "long" || hair === "braids") && (
            <mesh position={[0, -0.18, -0.12]} castShadow>
              <capsuleGeometry args={[hair === "braids" ? 0.05 : 0.11, 0.3, 3, 8]} />
              {mat("#1B1410")}
            </mesh>
          )}
          {crown && (
            <group position={[0, 0.16, 0]}>
              <mesh>
                <cylinderGeometry args={[0.15, 0.16, 0.08, 10, 1, true]} />
                <meshStandardMaterial color="#E8B84A" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} emissive="#6A4A10" emissiveIntensity={0.3} />
              </mesh>
              {new Array(6).fill(0).map((_, i) => (
                <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.15, 0.08, Math.sin((i / 6) * Math.PI * 2) * 0.15]}>
                  <coneGeometry args={[0.03, 0.09, 4]} />
                  <meshStandardMaterial color="#E8B84A" metalness={0.6} roughness={0.3} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
