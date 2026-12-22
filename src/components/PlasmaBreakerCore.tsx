import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface PlasmaBreakerCoreProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  plasmaGlow?: string;
  overload?: boolean;
  pulseSpeed?: number;
}

/**
 * High-tech experimental Plasma Breaker Core setpiece.
 * Features an industrial magnetic chassis, 4 copper flux capacitors,
 * 3 counter-rotating quantum arc gimbal rings, a pulsating central plasma sphere,
 * and holographic containment readouts.
 */
export const PlasmaBreakerCore: React.FC<PlasmaBreakerCoreProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#06b6d4',
  plasmaGlow = '#38bdf8',
  overload = false,
  pulseSpeed = 1.0,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 5;

  const activeColor = overload ? '#facc15' : coreColor;
  const activeGlow = overload ? '#fef08a' : plasmaGlow;
  const speed = pulseSpeed * (overload ? 2.2 : 1.0);

  // Counter-rotating gimbal angles
  const rotY1 = frame * 0.045 * speed;
  const rotX2 = frame * -0.055 * speed;
  const rotZ3 = frame * 0.065 * speed;

  // Pulsing core scale & emission
  const pulseScale = 1.0 + Math.sin(frame * 0.16 * speed) * (overload ? 0.18 : 0.09);
  const emissivePulse = (overload ? 3.8 : 2.5) + Math.sin(frame * 0.22 * speed) * 0.8;

  // Cached geometries
  const baseGeom = useMemo(() => new RoundedBoxGeometry(3.6, 0.45, 3.6, segs, 0.12), [segs]);
  const pedestalGeom = useMemo(() => new RoundedBoxGeometry(2.6, 0.4, 2.6, segs, 0.1), [segs]);
  const pillarGeom = useMemo(() => new RoundedBoxGeometry(0.35, 2.4, 0.35, segs, 0.06), [segs]);
  const capGeom = useMemo(() => new RoundedBoxGeometry(0.5, 0.25, 0.5, segs, 0.05), [segs]);
  const ring1Geom = useMemo(() => new THREE.TorusGeometry(1.55, 0.08, segs, 32), [segs]);
  const ring2Geom = useMemo(() => new THREE.TorusGeometry(1.2, 0.07, segs, 28), [segs]);
  const ring3Geom = useMemo(() => new THREE.TorusGeometry(0.85, 0.06, segs, 24), [segs]);
  const coreSphereGeom = useMemo(() => new THREE.IcosahedronGeometry(0.48, 1), []);
  const arcShardGeom = useMemo(() => new THREE.OctahedronGeometry(0.16, 0), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Industrial Chassis Base */}
      <mesh geometry={baseGeom} position={[0, 0.22, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#090d16" roughness={0.35} metalness={0.85} bumpScale={0.08} />
      </mesh>
      <mesh geometry={pedestalGeom} position={[0, 0.6, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.4} metalness={0.75} bumpScale={0.06} />
      </mesh>

      {/* Glowing Hexagonal Base Circuit */}
      <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.0, 1.15, 6]} />
        <meshStandardMaterial
          color={activeGlow}
          emissive={activeGlow}
          emissiveIntensity={emissivePulse}
          roughness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4 Corner Magnetic Stabilizer Pillars */}
      {[
        [-1.15, -1.15],
        [1.15, -1.15],
        [-1.15, 1.15],
        [1.15, 1.15],
      ].map(([px, pz], i) => (
        <group key={`pylon-${i}`} position={[px, 1.8, pz]}>
          <mesh geometry={pillarGeom} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#0f172a" roughness={0.3} metalness={0.9} />
          </mesh>
          {/* Copper Magnetic Flux Ring */}
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.35, 12]} />
            <meshStandardMaterial color="#b45309" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Top Capacitor Emitter Cap */}
          <mesh geometry={capGeom} position={[0, 1.25, 0]} castShadow>
            <meshStandardMaterial
              color={activeGlow}
              emissive={activeGlow}
              emissiveIntensity={overload ? 3.0 : 1.8}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        </group>
      ))}

      {/* Central Gimbal Rings & Floating Plasma Core */}
      <group position={[0, 2.0, 0]}>
        {/* Outer Gimbal Ring */}
        <mesh geometry={ring1Geom} rotation={[rotX2 * 0.7, rotY1, 0]}>
          <meshStandardMaterial
            color={activeColor}
            emissive={activeColor}
            emissiveIntensity={overload ? 2.8 : 1.8}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        {/* Middle Gimbal Ring */}
        <mesh geometry={ring2Geom} rotation={[rotX2, 0, rotZ3]}>
          <meshStandardMaterial
            color={overload ? '#f59e0b' : '#a855f7'}
            emissive={overload ? '#f59e0b' : '#c084fc'}
            emissiveIntensity={overload ? 3.2 : 2.2}
            roughness={0.2}
            metalness={0.7}
          />
        </mesh>

        {/* Inner Fast Arc Ring */}
        <mesh geometry={ring3Geom} rotation={[0, rotY1 * 1.5, rotZ3 * 1.3]}>
          <meshStandardMaterial
            color="#ffffff"
            emissive={activeGlow}
            emissiveIntensity={overload ? 4.2 : 2.8}
            roughness={0.1}
            metalness={0.5}
          />
        </mesh>

        {/* Pulsating Levitating Plasma Core */}
        <mesh geometry={coreSphereGeom} scale={pulseScale}>
          <meshStandardMaterial
            color="#ffffff"
            emissive={activeGlow}
            emissiveIntensity={emissivePulse}
            roughness={0.1}
            metalness={0.2}
          />
        </mesh>

        {/* Orbiting Quantum Sparks / Shards */}
        {[0, 1, 2, 3].map((idx) => {
          const orbitAngle = rotY1 * 1.8 + (idx * Math.PI) / 2;
          const rad = 0.95 + Math.sin(frame * 0.1 + idx) * 0.12;
          const ox = Math.cos(orbitAngle) * rad;
          const oz = Math.sin(orbitAngle) * rad;
          const oy = Math.sin(frame * 0.15 + idx * 1.5) * 0.35;
          return (
            <mesh key={`spark-${idx}`} geometry={arcShardGeom} position={[ox, oy, oz]}>
              <meshStandardMaterial
                color="#ffffff"
                emissive={activeGlow}
                emissiveIntensity={3.5}
                roughness={0.1}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
