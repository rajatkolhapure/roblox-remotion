import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface SkylineBeaconTowerProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  active?: boolean;
  coreColor?: string;
  glowColor?: string;
}

/**
 * Monumental Skyline Beacon Tower (`src/components/SkylineBeaconTower.tsx`).
 * Towering rooftop broadcast transmitter & championship drone launch deck:
 * - Heavy hexagonal steel platform base with non-slip deck plate & perimeter safety rails.
 * - 4 angled structural steel lattice pylons.
 * - Central power core with rotating cyan and gold neon halo rings.
 * - Dual stadium sound horn speaker clusters on left/right wings.
 * - 4 high-power directional floodlights illuminating the rooftop.
 * - Upper hydraulic launch platform holding the REAL Golden Champion Drone.
 * - The Golden Champion Drone hovers smoothly above the dock with spinning gold twin-props when active.
 * - Spire communications mast with rotating radar dish and top red/cyan aircraft beacon strobe.
 */
export const SkylineBeaconTower: React.FC<SkylineBeaconTowerProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  active = false,
  coreColor = '#0f172a',
  glowColor = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 4;

  // Animation values
  const spin = frame * 0.04;
  const propSpin = frame * 0.85;
  const hover = active ? Math.sin(frame * 0.12) * 0.22 : 0;
  const pulse = 0.85 + Math.sin(frame * 0.2) * 0.25;
  const hornPulse = active ? Math.abs(Math.sin(frame * 0.35)) * 0.1 : 0;
  const beaconBlink = Math.sin(frame * 0.25) > 0;

  // Geometries
  const baseHexGeom = useMemo(() => new THREE.CylinderGeometry(3.2, 3.6, 0.4, 6), []);
  const baseTrimGeom = useMemo(() => new RoundedBoxGeometry(5.8, 0.18, 5.2, segs, 0.06), [segs]);
  const legGeom = useMemo(() => new THREE.CylinderGeometry(0.12, 0.16, 4.6, 8), []);
  const midDeckGeom = useMemo(() => new RoundedBoxGeometry(3.6, 0.26, 3.6, segs, 0.06), [segs]);
  const coreSphereGeom = useMemo(() => new THREE.SphereGeometry(0.65, 16, 16), []);
  const ringGeom = useMemo(() => new THREE.TorusGeometry(1.15, 0.06, 8, 24), []);
  const ringGoldGeom = useMemo(() => new THREE.TorusGeometry(1.4, 0.05, 8, 24), []);

  // Speaker Horns
  const hornBodyGeom = useMemo(() => new THREE.ConeGeometry(0.55, 0.9, 12, 1, true), []);
  const hornBoxGeom = useMemo(() => new RoundedBoxGeometry(0.65, 0.85, 0.55, segs, 0.04), [segs]);

  // Floodlights
  const floodlightHousingGeom = useMemo(() => new THREE.CylinderGeometry(0.24, 0.32, 0.45, 12), []);
  const floodlightLensGeom = useMemo(() => new THREE.CircleGeometry(0.3, 16), []);

  // Launch Deck & Spire
  const launchPadGeom = useMemo(() => new RoundedBoxGeometry(2.4, 0.2, 2.4, segs, 0.04), [segs]);
  const mastGeom = useMemo(() => new THREE.CylinderGeometry(0.08, 0.14, 3.8, 8), []);
  const radarDishGeom = useMemo(() => new THREE.SphereGeometry(0.7, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.35), []);

  // Real Golden Champion Drone Geometries
  const droneChassisGeom = useMemo(() => new RoundedBoxGeometry(1.1, 0.2, 0.75, segs, 0.06), [segs]);
  const droneWingGeom = useMemo(() => new RoundedBoxGeometry(0.32, 0.08, 1.35, segs, 0.03), [segs]);
  const droneEyeGeom = useMemo(() => new THREE.SphereGeometry(0.12, 12, 12), []);
  const goldPropGeom = useMemo(() => new RoundedBoxGeometry(0.55, 0.02, 0.07, segs, 0.01), [segs]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Hexagonal Platform Base */}
      <mesh geometry={baseHexGeom} position={[0, 0.2, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color={coreColor} roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh geometry={baseTrimGeom} position={[0, 0.45, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Hazard Warning Perimeter Stripes */}
      <mesh position={[0, 0.46, 2.62]}>
        <planeGeometry args={[5.2, 0.12]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} metalness={0.2} />
      </mesh>

      {/* 4 Angled Support Pylons */}
      {[
        [-1.6, -1.6, 0.35, 0.35],
        [1.6, -1.6, 0.35, -0.35],
        [-1.6, 1.6, -0.35, 0.35],
        [1.6, 1.6, -0.35, -0.35],
      ].map(([px, pz, rx, rz], idx) => (
        <mesh
          key={idx}
          geometry={legGeom}
          position={[px * 0.72, 2.5, pz * 0.72]}
          rotation={[rx * 0.28, 0, rz * 0.28]}
          castShadow
          receiveShadow
        >
          <NoiseMaterial kind="metal" color="#334155" roughness={0.35} metalness={0.85} />
        </mesh>
      ))}

      {/* Mid-Tier Generator Deck */}
      <mesh geometry={midDeckGeom} position={[0, 4.6, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Central Spherical Power Core */}
      <group position={[0, 3.2, 0]}>
        <mesh geometry={coreSphereGeom}>
          <meshStandardMaterial
            color={active ? '#38bdf8' : '#0284c7'}
            emissive={active ? '#38bdf8' : '#0369a1'}
            emissiveIntensity={active ? pulse * 2.8 : 1.2}
            roughness={0.15}
            metalness={0.4}
            toneMapped={false}
          />
        </mesh>

        {/* Rotating Cyan Neon Halo Ring */}
        <mesh geometry={ringGeom} rotation={[spin * 1.2, spin * 0.8, 0]}>
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={active ? 2.8 : 1.4}
            toneMapped={false}
          />
        </mesh>

        {/* Rotating Gold Neon Outer Ring */}
        <mesh geometry={ringGoldGeom} rotation={[-spin * 0.9, 0, spin * 1.1]}>
          <meshStandardMaterial
            color="#facc15"
            emissive="#facc15"
            emissiveIntensity={active ? 2.6 : 1.2}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Stadium Broadcast Speaker Horns (Left & Right Wings) */}
      {[-2.2, 2.2].map((sx, idx) => (
        <group
          key={idx}
          position={[sx, 4.5, 0.4]}
          scale={1 + hornPulse}
          rotation={[0.15, idx === 0 ? 0.35 : -0.35, 0]}
        >
          <mesh geometry={hornBoxGeom} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#0f172a" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh
            geometry={hornBodyGeom}
            position={[0, 0, 0.6]}
            rotation={[-Math.PI * 0.5, 0, 0]}
            castShadow
          >
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.3} metalness={0.8} />
          </mesh>
          {/* Inner horn sound wave emitter */}
          <mesh position={[0, 0, 0.95]}>
            <circleGeometry args={[0.42, 16]} />
            <meshStandardMaterial
              color={active ? '#f59e0b' : '#334155'}
              emissive={active ? '#f59e0b' : '#000000'}
              emissiveIntensity={active ? 2.2 : 0}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* 4 Directional Floodlights mounted on mid deck */}
      {[
        [-1.4, -1.4, 0.4, 0.4],
        [1.4, -1.4, 0.4, -0.4],
        [-1.4, 1.4, -0.4, 0.4],
        [1.4, 1.4, -0.4, -0.4],
      ].map(([fx, fz, rx, rz], idx) => (
        <group
          key={idx}
          position={[fx, 4.8, fz]}
          rotation={[rx, 0, rz]}
        >
          <mesh geometry={floodlightHousingGeom} castShadow>
            <NoiseMaterial kind="metal" color="#0f172a" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh geometry={floodlightLensGeom} position={[0, 0.23, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fef08a"
              emissiveIntensity={active ? 3.5 : 0.8}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Upper Drone Launch Platform */}
      <group position={[0, 5.0, 0]}>
        <mesh geometry={launchPadGeom} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#0f172a" roughness={0.3} metalness={0.85} />
        </mesh>
        {/* Launch Pad Illuminated 'H' or Landing Ring */}
        <mesh position={[0, 0.11, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <ringGeometry args={[0.65, 0.85, 24]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={active ? 2.5 : 0.8}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Real Golden Champion Drone (docked or hovering above launch pad) */}
      <group position={[0, active ? 5.65 + hover : 5.25, 0]}>
        {/* Sleek Aerodynamic Gold Body */}
        <mesh geometry={droneChassisGeom} castShadow receiveShadow>
          <meshStandardMaterial
            color="#facc15"
            metalness={0.92}
            roughness={0.16}
          />
        </mesh>

        {/* Cross Carbon Arms */}
        <mesh geometry={droneWingGeom} position={[0, 0.02, 0]} rotation={[0, 0.785, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh geometry={droneWingGeom} position={[0, 0.02, 0]} rotation={[0, -0.785, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Glowing Cyan Optical Camera Eye on Nose */}
        <mesh geometry={droneEyeGeom} position={[0, -0.04, 0.42]}>
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={active ? 3.2 : 1.4}
            toneMapped={false}
          />
        </mesh>

        {/* 4 Gold Twin-Blade Propellers */}
        {[
          [-0.55, 0.55],
          [0.55, 0.55],
          [-0.55, -0.55],
          [0.55, -0.55],
        ].map(([px, pz], idx) => (
          <group key={idx} position={[px, 0.12, pz]}>
            {/* Motor Hub */}
            <mesh position={[0, -0.04, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.08, 12]} />
              <meshStandardMaterial color="#ca8a04" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Spinning Gold Propeller */}
            <mesh
              geometry={goldPropGeom}
              rotation={[0, propSpin * (idx % 2 === 0 ? 1 : -1), 0]}
              castShadow
            >
              <meshStandardMaterial
                color="#fde047"
                emissive="#facc15"
                emissiveIntensity={active ? 1.6 : 0.4}
                metalness={0.9}
                roughness={0.15}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Upper Spire Mast */}
      <group position={[0, 5.2, 0]}>
        <mesh geometry={mastGeom} position={[0, 1.9, 0]} castShadow>
          <NoiseMaterial kind="metal" color="#334155" roughness={0.35} metalness={0.85} />
        </mesh>

        {/* Rotating Radar Dish */}
        <group position={[0, 3.2, 0]} rotation={[0.2, spin, 0]}>
          <mesh geometry={radarDishGeom} rotation={[Math.PI * 0.5, 0, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.45]} rotation={[Math.PI * 0.5, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>

        {/* Top Tip Aircraft Strobe Light */}
        <mesh position={[0, 3.85, 0]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial
            color={active ? '#38bdf8' : '#ef4444'}
            emissive={active ? '#38bdf8' : '#ef4444'}
            emissiveIntensity={beaconBlink ? 3.5 : 0.4}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};
