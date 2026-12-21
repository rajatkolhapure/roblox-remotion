import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface MoltenAnvilCoreProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  plasmaGlow?: string;
  pylonColor?: string;
  pulseSpeed?: number;
}

export const MoltenAnvilCore: React.FC<MoltenAnvilCoreProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#ff4500',
  plasmaGlow = '#facc15',
  pylonColor = '#1e1b18',
  pulseSpeed = 1.0,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 5;

  // Rotation angles for gimbal rings
  const rotY1 = frame * 0.024 * pulseSpeed;
  const rotX2 = frame * -0.032 * pulseSpeed;
  const rotZ3 = frame * 0.045 * pulseSpeed;

  // Core pulse scale
  const coreScale = 1.0 + Math.sin(frame * 0.12 * pulseSpeed) * 0.08;
  const coreEmissiveIntensity = 2.4 + Math.sin(frame * 0.15 * pulseSpeed) * 0.6;

  // Geometry caches
  const pylonGeom = useMemo(() => new RoundedBoxGeometry(0.8, 6.4, 0.8, segs, 0.12), [segs]);
  const finGeom = useMemo(() => new RoundedBoxGeometry(0.2, 4.8, 0.6, segs, 0.06), [segs]);
  const conduitGeom = useMemo(() => new RoundedBoxGeometry(0.24, 5.6, 0.24, segs, 0.08), [segs]);
  const ringGeomOuter = useMemo(() => new THREE.TorusGeometry(3.4, 0.18, segs, 32), [segs]);
  const ringGeomMid = useMemo(() => new THREE.TorusGeometry(2.6, 0.16, segs, 28), [segs]);
  const ringGeomInner = useMemo(() => new THREE.TorusGeometry(1.8, 0.14, segs, 24), [segs]);
  const baseGeom = useMemo(() => new RoundedBoxGeometry(7.6, 0.8, 7.6, segs, 0.16), [segs]);
  const stepGeom = useMemo(() => new RoundedBoxGeometry(6.2, 0.6, 6.2, segs, 0.14), [segs]);
  const shardGeom = useMemo(() => new RoundedBoxGeometry(0.35, 1.2, 0.25, segs, 0.06), [segs]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Hexagonal / Stepped Basalt Base */}
      <mesh geometry={baseGeom} position={[0, 0.4, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="concrete" color={pylonColor} roughness={0.88} bumpScale={0.12} />
      </mesh>
      <mesh geometry={stepGeom} position={[0, 1.0, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="concrete" color="#292524" roughness={0.84} bumpScale={0.14} />
      </mesh>

      {/* Gold Energy Ring on Base */}
      <mesh position={[0, 1.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.1, 32]} />
        <meshStandardMaterial
          color={plasmaGlow}
          emissive={plasmaGlow}
          emissiveIntensity={1.8}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4 Heavy Vertical Magnetic Pylons */}
      {[-1, 1].map((dx) =>
        [-1, 1].map((dz) => {
          const px = dx * 3.6;
          const pz = dz * 3.6;
          const angle = Math.atan2(pz, px);
          return (
            <group key={`pylon-${dx}-${dz}`} position={[px, 4.2, pz]} rotation={[0, -angle, 0]}>
              {/* Main Pillar */}
              <mesh geometry={pylonGeom} castShadow receiveShadow>
                <NoiseMaterial kind="metal" color="#18181b" roughness={0.4} metalness={0.7} />
              </mesh>
              {/* Heat Radiator Fins */}
              <mesh geometry={finGeom} position={[-0.45, 0, 0]} castShadow>
                <meshStandardMaterial color="#78350f" roughness={0.5} metalness={0.8} />
              </mesh>
              {/* Glowing Plasma Conduit */}
              <mesh geometry={conduitGeom} position={[0.42, 0, 0]}>
                <meshStandardMaterial
                  color={plasmaGlow}
                  emissive={plasmaGlow}
                  emissiveIntensity={2.2}
                  roughness={0.1}
                />
              </mesh>
            </group>
          );
        }),
      )}

      {/* Floating Central Core Rig (Y = 4.2) */}
      <group position={[0, 4.2, 0]}>
        {/* Central Magma Plasma Core Sphere */}
        <mesh scale={coreScale} castShadow>
          <sphereGeometry args={[1.2, 24, 24]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={coreColor}
            emissiveIntensity={coreEmissiveIntensity}
            roughness={0.25}
          />
        </mesh>

        {/* Inner Glowing Additive Corona */}
        <mesh scale={coreScale * 1.35}>
          <sphereGeometry args={[1.0, 16, 16]} />
          <meshBasicMaterial
            color={plasmaGlow}
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Gimbal Ring 1 (Outer - Rotates on Y) */}
        <mesh geometry={ringGeomOuter} rotation={[0.2, rotY1, 0]} castShadow>
          <meshStandardMaterial color="#27272a" roughness={0.3} metalness={0.9} />
        </mesh>

        {/* Gimbal Ring 2 (Mid - Rotates on X/Z) */}
        <mesh geometry={ringGeomMid} rotation={[rotX2, 0.4, rotX2 * 0.5]} castShadow>
          <meshStandardMaterial color="#3f3f46" roughness={0.35} metalness={0.85} />
        </mesh>

        {/* Gimbal Ring 3 (Inner - Rotates on Z) */}
        <mesh geometry={ringGeomInner} rotation={[0.4, 0.2, rotZ3]} castShadow>
          <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.9} />
        </mesh>

        {/* Orbiting Runic Obsidian Shards */}
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const orbitAngle = rotY1 * 1.5 + (idx * Math.PI) / 3;
          const orbitR = 2.9 + Math.sin(idx * 2 + frame * 0.08) * 0.3;
          const sx = Math.cos(orbitAngle) * orbitR;
          const sz = Math.sin(orbitAngle) * orbitR;
          const sy = Math.sin(orbitAngle * 2) * 0.6;
          return (
            <mesh
              key={`shard-${idx}`}
              geometry={shardGeom}
              position={[sx, sy, sz]}
              rotation={[orbitAngle, 0.4, orbitAngle * 0.5]}
              castShadow
            >
              <meshStandardMaterial
                color="#0f0f12"
                roughness={0.2}
                metalness={0.8}
                emissive={coreColor}
                emissiveIntensity={0.6}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
