import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface PrismaticSingularityCoreProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  neonCyan?: string;
  neonMagenta?: string;
  neonGold?: string;
  pulseSpeed?: number;
  goldenMode?: boolean;
}

/**
 * Massive 14-foot tall sci-fi Quantum Vault Singularity Core.
 * Features 6 magnetic pylons, 3 counter-rotating energy gimbal rings,
 * a pulsating faceted quantum singularity, orbiting data crystals,
 * and a frontal holographic console pedestal.
 */
export const PrismaticSingularityCore: React.FC<PrismaticSingularityCoreProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#38bdf8',
  neonCyan = '#22d3ee',
  neonMagenta = '#d946ef',
  neonGold = '#facc15',
  pulseSpeed = 1.0,
  goldenMode = false,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 5;

  // Active color palette based on golden override mode
  const activeCore = goldenMode ? neonGold : coreColor;
  const activeGlow = goldenMode ? '#fef08a' : neonCyan;

  // Rotation angles for gimbal rings
  const rotY1 = frame * 0.028 * pulseSpeed;
  const rotX2 = frame * -0.036 * pulseSpeed;
  const rotZ3 = frame * 0.048 * pulseSpeed;

  // Core pulse scale and emissive breathing
  const coreScale = 1.0 + Math.sin(frame * 0.14 * pulseSpeed) * 0.09;
  const coreEmissiveIntensity = (goldenMode ? 3.2 : 2.5) + Math.sin(frame * 0.18 * pulseSpeed) * 0.7;

  // Geometry caches
  const baseGeom = useMemo(() => new RoundedBoxGeometry(8.2, 0.7, 8.2, segs, 0.16), [segs]);
  const stepGeom = useMemo(() => new RoundedBoxGeometry(6.6, 0.5, 6.6, segs, 0.14), [segs]);
  const pylonGeom = useMemo(() => new RoundedBoxGeometry(0.7, 6.2, 0.7, segs, 0.12), [segs]);
  const conduitGeom = useMemo(() => new RoundedBoxGeometry(0.18, 5.4, 0.18, segs, 0.06), [segs]);
  const consoleGeom = useMemo(() => new RoundedBoxGeometry(1.4, 1.2, 0.9, segs, 0.1), [segs]);
  const consoleScreenGeom = useMemo(() => new RoundedBoxGeometry(1.2, 0.6, 0.1, segs, 0.04), [segs]);
  const ringGeomOuter = useMemo(() => new THREE.TorusGeometry(3.5, 0.16, segs, 32), [segs]);
  const ringGeomMid = useMemo(() => new THREE.TorusGeometry(2.7, 0.14, segs, 28), [segs]);
  const ringGeomInner = useMemo(() => new THREE.TorusGeometry(1.9, 0.12, segs, 24), [segs]);
  const crystalGeom = useMemo(() => new THREE.OctahedronGeometry(1.25, 0), []);
  const shardGeom = useMemo(() => new THREE.OctahedronGeometry(0.32, 0), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Stepped Metallic Foundation */}
      <mesh geometry={baseGeom} position={[0, 0.35, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#090d16" roughness={0.4} metalness={0.75} bumpScale={0.08} />
      </mesh>
      <mesh geometry={stepGeom} position={[0, 0.85, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#111827" roughness={0.35} metalness={0.8} bumpScale={0.06} />
      </mesh>

      {/* Hexagonal Cyan Neon Perimeter Line */}
      <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.0, 3.22, 6]} />
        <meshStandardMaterial
          color={activeGlow}
          emissive={activeGlow}
          emissiveIntensity={2.2}
          roughness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Magenta Ring */}
      <mesh position={[0, 1.13, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 6]}>
        <ringGeometry args={[2.2, 2.36, 6]} />
        <meshStandardMaterial
          color={goldenMode ? neonGold : neonMagenta}
          emissive={goldenMode ? neonGold : neonMagenta}
          emissiveIntensity={2.0}
          roughness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 6 High-Tech Magnetic Pylons Arranged in Circle (Radius 3.6) */}
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const angle = (idx * Math.PI) / 3;
        const px = Math.cos(angle) * 3.6;
        const pz = Math.sin(angle) * 3.6;
        return (
          <group key={`pylon-${idx}`} position={[px, 4.0, pz]} rotation={[0, -angle + Math.PI / 2, 0]}>
            {/* Main Titanium Pylon Body */}
            <mesh geometry={pylonGeom} castShadow receiveShadow>
              <NoiseMaterial kind="metal" color="#1e293b" roughness={0.32} metalness={0.85} />
            </mesh>
            {/* Inner Glowing Plasma Conduit */}
            <mesh geometry={conduitGeom} position={[0, 0, 0.38]}>
              <meshStandardMaterial
                color={idx % 2 === 0 ? activeGlow : (goldenMode ? neonGold : neonMagenta)}
                emissive={idx % 2 === 0 ? activeGlow : (goldenMode ? neonGold : neonMagenta)}
                emissiveIntensity={2.4}
                roughness={0.1}
              />
            </mesh>
            {/* Top Emitter Cap with Point Flare */}
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.28, 8]} />
              <meshStandardMaterial
                color={activeGlow}
                emissive={activeGlow}
                emissiveIntensity={2.5}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Frontal Holographic Keypad Pedestal Console */}
      <group position={[0, 0.6, 2.9]} rotation={[-0.15, 0, 0]}>
        <mesh geometry={consoleGeom} position={[0, 0.6, 0]} castShadow>
          <NoiseMaterial kind="metal" color="#0f172a" roughness={0.3} metalness={0.8} />
        </mesh>
        {/* Angled Touchscreen / Master Key Slot */}
        <mesh
          geometry={consoleScreenGeom}
          position={[0, 1.25, 0.1]}
          rotation={[Math.PI / 4, 0, 0]}
        >
          <meshStandardMaterial
            color={goldenMode ? neonGold : neonCyan}
            emissive={goldenMode ? neonGold : neonCyan}
            emissiveIntensity={2.6}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* Floating Central Quantum Singularity Rig (Y = 4.2) */}
      <group position={[0, 4.2, 0]}>
        {/* Central Faceted Quantum Singularity Crystal */}
        <mesh geometry={crystalGeom} scale={coreScale} castShadow>
          <meshStandardMaterial
            color={activeCore}
            emissive={activeCore}
            emissiveIntensity={coreEmissiveIntensity}
            roughness={0.15}
            metalness={0.4}
          />
        </mesh>

        {/* Additive Outer Energy Haze */}
        <mesh scale={coreScale * 1.4}>
          <sphereGeometry args={[1.1, 16, 16]} />
          <meshBasicMaterial
            color={activeGlow}
            transparent
            opacity={0.32}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Gimbal Ring 1 (Outer - Cyan / Gold) */}
        <mesh geometry={ringGeomOuter} rotation={[0.25, rotY1, 0]} castShadow>
          <meshStandardMaterial
            color={goldenMode ? neonGold : neonCyan}
            emissive={goldenMode ? neonGold : neonCyan}
            emissiveIntensity={1.5}
            roughness={0.25}
            metalness={0.9}
          />
        </mesh>

        {/* Gimbal Ring 2 (Middle - Magenta / Gold) */}
        <mesh geometry={ringGeomMid} rotation={[rotX2, 0.4, rotX2 * 0.6]} castShadow>
          <meshStandardMaterial
            color={goldenMode ? neonGold : neonMagenta}
            emissive={goldenMode ? neonGold : neonMagenta}
            emissiveIntensity={1.4}
            roughness={0.25}
            metalness={0.9}
          />
        </mesh>

        {/* Gimbal Ring 3 (Inner - Gold) */}
        <mesh geometry={ringGeomInner} rotation={[0.4, 0.2, rotZ3]} castShadow>
          <meshStandardMaterial
            color={neonGold}
            emissive={neonGold}
            emissiveIntensity={1.8}
            roughness={0.2}
            metalness={0.95}
          />
        </mesh>

        {/* 6 Orbiting Faceted Crystal Shards (Double Helix Trajectory) */}
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const orbitAngle = rotY1 * 1.6 + (idx * Math.PI) / 3;
          const orbitR = 3.1 + Math.sin(idx * 2 + frame * 0.09) * 0.35;
          const sx = Math.cos(orbitAngle) * orbitR;
          const sz = Math.sin(orbitAngle) * orbitR;
          const sy = Math.sin(orbitAngle * 2) * 0.75;
          return (
            <mesh
              key={`shard-${idx}`}
              geometry={shardGeom}
              position={[sx, sy, sz]}
              rotation={[orbitAngle, 0.5, orbitAngle * 0.5]}
              castShadow
            >
              <meshStandardMaterial
                color={activeCore}
                emissive={activeCore}
                emissiveIntensity={1.8}
                roughness={0.2}
                metalness={0.5}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
