import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface ChronoVerdictRelicProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  glowColor?: string;
  overload?: boolean;
  verdictSpeed?: number;
}

/**
 * Monumental 3D Chrono Verdict Relic setpiece.
 * An ancient judicial chronometer and celestial scale apparatus:
 * - Stepped octagonal obsidian and marble altar with glowing runic gold circuits.
 * - 4 Carved arching brass stabilizer gryphon pillars.
 * - 3 Concentric, counter-rotating celestial gimbal rings.
 * - Levitating multifaceted chronometer heart pulsing with divine golden/cyan light.
 * - Twin suspended runic balance scale pans and holographic verdict dial.
 */
export const ChronoVerdictRelic: React.FC<ChronoVerdictRelicProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#facc15',
  glowColor = '#38bdf8',
  overload = false,
  verdictSpeed = 1.0,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 5;

  const activeColor = overload ? '#fef08a' : coreColor;
  const activeGlow = overload ? '#67e8f9' : glowColor;
  const speed = verdictSpeed * (overload ? 2.4 : 1.0);

  // Counter-rotating gimbal angles driven by Remotion frame
  const rotY1 = frame * 0.042 * speed;
  const rotX2 = frame * -0.052 * speed;
  const rotZ3 = frame * 0.062 * speed;

  // Scale pan tilt (swings back and forth then locks into balance)
  const panTilt = Math.sin(frame * 0.08 * speed) * (overload ? 0.05 : 0.22);

  // Core pulse
  const pulseScale = 1.0 + Math.sin(frame * 0.15 * speed) * (overload ? 0.18 : 0.08);
  const emissivePulse = (overload ? 3.8 : 2.4) + Math.sin(frame * 0.2 * speed) * 0.7;

  // Cached Geometries
  const baseGeom = useMemo(() => new RoundedBoxGeometry(3.8, 0.45, 3.8, segs, 0.12), [segs]);
  const plinthGeom = useMemo(() => new RoundedBoxGeometry(2.8, 0.4, 2.8, segs, 0.1), [segs]);
  const pillarGeom = useMemo(() => new RoundedBoxGeometry(0.38, 2.6, 0.38, segs, 0.08), [segs]);
  const capGeom = useMemo(() => new RoundedBoxGeometry(0.56, 0.25, 0.56, segs, 0.06), [segs]);
  const ring1Geom = useMemo(() => new THREE.TorusGeometry(1.65, 0.09, segs, 32), [segs]);
  const ring2Geom = useMemo(() => new THREE.TorusGeometry(1.28, 0.075, segs, 28), [segs]);
  const ring3Geom = useMemo(() => new THREE.TorusGeometry(0.92, 0.06, segs, 24), [segs]);
  const coreHeartGeom = useMemo(() => new THREE.DodecahedronGeometry(0.48, 0), []);
  const shardGeom = useMemo(() => new THREE.OctahedronGeometry(0.18, 0), []);
  const panGeom = useMemo(() => new THREE.CylinderGeometry(0.42, 0.32, 0.1, 16), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Stepped Marble & Obsidian Altar Base */}
      <mesh geometry={baseGeom} position={[0, 0.22, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#1c1917" roughness={0.35} metalness={0.8} bumpScale={0.08} />
      </mesh>
      <mesh geometry={plinthGeom} position={[0, 0.62, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="wood" color="#451a03" roughness={0.4} metalness={0.4} bumpScale={0.06} />
      </mesh>

      {/* Runic Judicial Inscription Ring on Altar */}
      <mesh position={[0, 0.83, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.25, 8]} />
        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={emissivePulse}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4 Corner Arching Brass Pillars */}
      {[
        [-1.25, -1.25],
        [1.25, -1.25],
        [-1.25, 1.25],
        [1.25, 1.25],
      ].map(([px, pz], i) => (
        <group key={`pylon-${i}`} position={[px, 1.9, pz]}>
          <mesh geometry={pillarGeom} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#92400e" roughness={0.3} metalness={0.88} />
          </mesh>
          {/* Gold Decorative Band */}
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.35, 12]} />
            <meshStandardMaterial color="#facc15" roughness={0.25} metalness={0.9} />
          </mesh>
          {/* Top Finial Cap */}
          <mesh geometry={capGeom} position={[0, 1.35, 0]} castShadow>
            <meshStandardMaterial
              color="#eab308"
              emissive={activeColor}
              emissiveIntensity={0.8}
              roughness={0.3}
              metalness={0.85}
            />
          </mesh>
          {/* Floating Blue Runic Crystal on pillar top */}
          <mesh position={[0, 1.7, 0]} rotation={[0, frame * 0.05 + i, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial
              color={activeGlow}
              emissive={activeGlow}
              emissiveIntensity={emissivePulse * 0.8}
              roughness={0.1}
            />
          </mesh>
        </group>
      ))}

      {/* Overhead Balance Scale Beam (Y = 3.6) */}
      <group position={[0, 3.4, 0]} rotation={[0, 0, panTilt]}>
        {/* Horizontal Balance Bar */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 3.2, 12]} />
          <NoiseMaterial kind="metal" color="#ca8a04" roughness={0.25} metalness={0.9} />
        </mesh>
        {/* Center Fulcrum Hub */}
        <mesh>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshStandardMaterial color="#facc15" roughness={0.2} metalness={0.9} />
        </mesh>

        {/* Left Suspended Pan */}
        <group position={[-1.5, -0.9, 0]}>
          {/* Suspension Chords */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
            <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Brass Pan */}
          <mesh geometry={panGeom} position={[0, 0, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#eab308" roughness={0.25} metalness={0.9} />
          </mesh>
          {/* Glowing Evidence Shard inside Left Pan */}
          <mesh position={[0, 0.14, 0]}>
            <dodecahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial
              color={activeColor}
              emissive={activeColor}
              emissiveIntensity={emissivePulse}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* Right Suspended Pan */}
        <group position={[1.5, -0.9, 0]}>
          {/* Suspension Chords */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
            <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Brass Pan */}
          <mesh geometry={panGeom} position={[0, 0, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#eab308" roughness={0.25} metalness={0.9} />
          </mesh>
          {/* Forged Seal Shard in Right Pan (shatters in overload) */}
          <mesh position={[0, 0.14, 0]} scale={overload ? 0.3 : 1.0}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color={overload ? '#ef4444' : '#38bdf8'}
              emissive={overload ? '#dc2626' : '#0284c7'}
              emissiveIntensity={overload ? 2.5 : 1.2}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Triple Counter-Rotating Celestial Gimbal Rings around Core */}
      <group position={[0, 2.0, 0]}>
        {/* Ring 1 - Outer Gold Ring (Yaw rotation) */}
        <mesh geometry={ring1Geom} rotation={[0, rotY1, 0]}>
          <NoiseMaterial kind="metal" color="#facc15" roughness={0.22} metalness={0.92} />
        </mesh>

        {/* Ring 2 - Middle Cyan Celestial Ring (Pitch rotation) */}
        <mesh geometry={ring2Geom} rotation={[rotX2, 0, 0]}>
          <meshStandardMaterial
            color={activeGlow}
            emissive={activeGlow}
            emissiveIntensity={1.2}
            roughness={0.2}
            metalness={0.85}
          />
        </mesh>

        {/* Ring 3 - Inner Runic Ring (Roll rotation) */}
        <mesh geometry={ring3Geom} rotation={[0, 0, rotZ3]}>
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={1.6}
            roughness={0.15}
            metalness={0.9}
          />
        </mesh>

        {/* Central Multifaceted Chronometer Heart */}
        <mesh geometry={coreHeartGeom} scale={pulseScale}>
          <meshStandardMaterial
            color={activeColor}
            emissive={activeColor}
            emissiveIntensity={emissivePulse}
            roughness={0.12}
            metalness={0.2}
          />
        </mesh>

        {/* Inner Core Light Beacon */}
        <pointLight
          color={activeColor}
          intensity={overload ? 3.2 : 2.0}
          distance={8}
          decay={2}
        />

        {/* 6 Orbiting Celestial Runic Shards */}
        {Array.from({length: 6}).map((_, i) => {
          const orbitAngle = rotY1 * 1.5 + (i / 6) * Math.PI * 2;
          const rad = 1.35;
          const ox = Math.cos(orbitAngle) * rad;
          const oz = Math.sin(orbitAngle) * rad;
          const oy = Math.sin(frame * 0.1 + i) * 0.22;
          return (
            <mesh
              key={`shard-${i}`}
              geometry={shardGeom}
              position={[ox, oy, oz]}
              rotation={[rotX2, rotY1, i]}
            >
              <meshStandardMaterial
                color={activeGlow}
                emissive={activeGlow}
                emissiveIntensity={emissivePulse * 0.9}
                roughness={0.15}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
