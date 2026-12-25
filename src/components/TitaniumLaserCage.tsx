import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface TitaniumLaserCageProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  unlocked?: boolean;
  cageColor?: string;
  laserColor?: string;
}

/**
 * High-tech Titanium Laser Cage (`src/components/TitaniumLaserCage.tsx`).
 * Built for rooftop/arena containment disputes:
 * - Heavy industrial titanium-plated base plinth with hazard warning trim.
 * - 4 solid corner support pillars with heavy corner bracket mounts.
 * - Top ceiling frame with flashing red warning beacon.
 * - Vertical red laser bars on front, sides, and back.
 * - Heavy golden padlock on front latch.
 * - Inside: Decoy toy drone on display pedestal.
 */
export const TitaniumLaserCage: React.FC<TitaniumLaserCageProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  unlocked = false,
  cageColor = '#1e293b',
  laserColor = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 4;

  const laserPulse = 0.8 + Math.sin(frame * 0.25) * 0.2;
  const beaconBlink = Math.sin(frame * 0.3) > 0;
  const activeLaserColor = unlocked ? '#22c55e' : laserColor;

  // Structural Geometries
  const plinthGeom = useMemo(() => new RoundedBoxGeometry(2.4, 0.28, 2.0, segs, 0.06), [segs]);
  const pillarGeom = useMemo(() => new THREE.CylinderGeometry(0.08, 0.08, 2.3, 10), []);
  const topFrameGeom = useMemo(() => new RoundedBoxGeometry(2.4, 0.22, 2.0, segs, 0.06), [segs]);
  const pedestalGeom = useMemo(() => new RoundedBoxGeometry(0.7, 0.65, 0.7, segs, 0.04), [segs]);

  // Laser bars
  const laserVertGeom = useMemo(() => new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), []);

  // Decoy Drone inside
  const droneBodyGeom = useMemo(() => new RoundedBoxGeometry(0.65, 0.12, 0.45, segs, 0.03), [segs]);
  const droneArmGeom = useMemo(() => new THREE.CylinderGeometry(0.025, 0.025, 0.45, 8), []);
  const rotorGeom = useMemo(() => new RoundedBoxGeometry(0.28, 0.015, 0.04, segs, 0.01), [segs]);

  // Padlock
  const padlockBodyGeom = useMemo(() => new RoundedBoxGeometry(0.22, 0.26, 0.12, segs, 0.03), [segs]);
  const padlockShackleGeom = useMemo(() => new THREE.TorusGeometry(0.1, 0.03, 8, 16, Math.PI), []);

  const barPositionsX = [-0.8, -0.4, 0, 0.4, 0.8];
  const barPositionsZ = [-0.65, 0, 0.65];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Base Plinth */}
      <mesh geometry={plinthGeom} position={[0, 0.14, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color={cageColor} roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Hazard Warning Trim on Base */}
      <mesh position={[0, 0.14, 1.01]}>
        <planeGeometry args={[2.2, 0.12]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} metalness={0.2} />
      </mesh>

      {/* Top Roof Frame */}
      <mesh geometry={topFrameGeom} position={[0, 2.45, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color={cageColor} roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Flashing Warning Beacon on Top */}
      <group position={[0, 2.62, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.12, 0.15, 0.12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial
            color={activeLaserColor}
            emissive={activeLaserColor}
            emissiveIntensity={beaconBlink ? 3.0 : 0.6}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 4 Corner Support Pillars */}
      {[
        [-1.05, -0.85],
        [1.05, -0.85],
        [-1.05, 0.85],
        [1.05, 0.85],
      ].map(([px, pz], idx) => (
        <mesh key={idx} geometry={pillarGeom} position={[px, 1.3, pz]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#334155" roughness={0.3} metalness={0.85} />
        </mesh>
      ))}

      {/* Front Laser Bars (disabled/green when unlocked) */}
      {!unlocked &&
        barPositionsX.map((bx) => (
          <mesh key={`front-${bx}`} geometry={laserVertGeom} position={[bx, 1.3, 0.85]}>
            <meshStandardMaterial
              color={activeLaserColor}
              emissive={activeLaserColor}
              emissiveIntensity={laserPulse * 2.8}
              toneMapped={false}
              transparent
              opacity={0.88}
            />
          </mesh>
        ))}

      {/* Back Laser Bars */}
      {barPositionsX.map((bx) => (
        <mesh key={`back-${bx}`} geometry={laserVertGeom} position={[bx, 1.3, -0.85]}>
          <meshStandardMaterial
            color={activeLaserColor}
            emissive={activeLaserColor}
            emissiveIntensity={laserPulse * 2.4}
            toneMapped={false}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      {/* Left Laser Bars */}
      {barPositionsZ.map((bz) => (
        <mesh key={`left-${bz}`} geometry={laserVertGeom} position={[-1.05, 1.3, bz]}>
          <meshStandardMaterial
            color={activeLaserColor}
            emissive={activeLaserColor}
            emissiveIntensity={laserPulse * 2.4}
            toneMapped={false}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      {/* Right Laser Bars */}
      {barPositionsZ.map((bz) => (
        <mesh key={`right-${bz}`} geometry={laserVertGeom} position={[1.05, 1.3, bz]}>
          <meshStandardMaterial
            color={activeLaserColor}
            emissive={activeLaserColor}
            emissiveIntensity={laserPulse * 2.4}
            toneMapped={false}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      {/* Central Pedestal inside Cage */}
      <mesh geometry={pedestalGeom} position={[0, 0.48, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Decoy Toy Drone on Pedestal */}
      <group position={[0, 0.95, 0]}>
        {/* Drone Body (dull bronze/plastic to look like cheap decoy) */}
        <mesh geometry={droneBodyGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#78716c" roughness={0.65} metalness={0.25} />
        </mesh>

        {/* Peeling yellow sticker / fake gold strip */}
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.45, 0.015, 0.25]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.7} metalness={0.15} />
        </mesh>

        {/* 4 Rotors / Arms */}
        {[
          [-0.35, -0.25, 0.8],
          [0.35, -0.25, -0.8],
          [-0.35, 0.25, -0.8],
          [0.35, 0.25, 0.8],
        ].map(([ax, az, rot], idx) => (
          <group key={idx} position={[ax, 0.02, az]}>
            <mesh geometry={droneArmGeom} rotation={[0, rot, 0]} castShadow>
              <meshStandardMaterial color="#292524" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh geometry={rotorGeom} position={[0, 0.06, 0]}>
              <meshStandardMaterial color="#44403c" roughness={0.5} metalness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Golden Padlock on Front Latch */}
      <group position={[0, unlocked ? 0.35 : 1.35, 0.96]}>
        <mesh geometry={padlockBodyGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#eab308" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh
          geometry={padlockShackleGeom}
          position={[0, 0.16, 0]}
          rotation={[0, 0, unlocked ? 0.5 : 0]}
          castShadow
        >
          <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.9} />
        </mesh>
      </group>
    </group>
  );
};
