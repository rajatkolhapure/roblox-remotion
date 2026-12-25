import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface TitanPantryVaultProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  glowColor?: string;
  unlocked?: boolean;
}

/**
 * Monumental 3D Titan Pantry Vault Setpiece (`src/components/TitanPantryVault.tsx`).
 * A grand 1974 reinforced bank-vault style cafeteria pantry:
 * - Industrial steel outer frame with riveted brass bevels & heavy base plinth.
 * - Dual heavy bank-vault hinged doors that swing open when unlocked.
 * - Heavy rotating brass locking wheel with chrome spokes.
 * - Illuminated upper arch with "OAKWOOD RESERVE • 1974 PANTRY VAULT" plaque.
 * - Inside the illuminated chamber:
 *   * Polished golden warming shelves with gourmet pizza boxes & milkshake cups.
 *   * Central velvet pedestal holding the 1974 Oakwood Charter Deed with red wax seal.
 *   * Wall-mounted intercom broadcast console with glowing VU meters and red master switch.
 */
export const TitanPantryVault: React.FC<TitanPantryVaultProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#334155',
  glowColor = '#facc15',
  unlocked = false,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 4;

  // Pulse & animation drivers
  const pulse = 0.85 + Math.sin(frame * 0.12) * 0.15;
  const wheelSpin = (frame * 0.04) % (Math.PI * 2);
  const vuBounce = Math.abs(Math.sin(frame * 0.22));

  // Door swing angle: closed = 0, open = -1.65 rad (left) and +1.65 rad (right)
  const leftDoorAngle = unlocked ? -1.65 : 0;
  const rightDoorAngle = unlocked ? 1.65 : 0;
  const statusGlow = unlocked ? '#22c55e' : '#ef4444';

  // Geometries for Heavy Vault Architecture
  const plinthGeom = useMemo(() => new RoundedBoxGeometry(3.8, 0.24, 2.2, segs, 0.08), [segs]);
  const outerFrameTopGeom = useMemo(() => new RoundedBoxGeometry(3.6, 0.36, 1.9, segs, 0.08), [segs]);
  const outerWallSideGeom = useMemo(() => new RoundedBoxGeometry(0.32, 3.1, 1.85, segs, 0.06), [segs]);
  const backWallGeom = useMemo(() => new RoundedBoxGeometry(3.2, 3.1, 0.22, segs, 0.06), [segs]);
  const chamberFloorGeom = useMemo(() => new RoundedBoxGeometry(3.0, 0.08, 1.7, segs, 0.02), [segs]);
  const shelfGeom = useMemo(() => new RoundedBoxGeometry(2.9, 0.06, 0.75, segs, 0.02), [segs]);

  // Door & Hinge Geometries
  const doorGeom = useMemo(() => new RoundedBoxGeometry(1.42, 2.8, 0.16, segs, 0.06), [segs]);
  const hingePivotGeom = useMemo(() => new THREE.CylinderGeometry(0.08, 0.08, 0.38, 12), []);
  const lockWheelRimGeom = useMemo(() => new THREE.TorusGeometry(0.36, 0.05, 8, 24), []);
  const lockSpokeGeom = useMemo(() => new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), []);
  const lockHubGeom = useMemo(() => new THREE.CylinderGeometry(0.12, 0.12, 0.14, 16), []);

  // Props Inside Vault
  const pedestalGeom = useMemo(() => new RoundedBoxGeometry(0.72, 0.95, 0.72, segs, 0.05), [segs]);
  const deedPlateGeom = useMemo(() => new RoundedBoxGeometry(0.56, 0.78, 0.03, segs, 0.02), [segs]);
  const waxSealGeom = useMemo(() => new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16), []);
  const pizzaBoxGeom = useMemo(() => new RoundedBoxGeometry(0.68, 0.12, 0.68, segs, 0.03), [segs]);
  const cupGeom = useMemo(() => new THREE.CylinderGeometry(0.09, 0.065, 0.28, 12), []);
  const broadcastConsoleGeom = useMemo(() => new RoundedBoxGeometry(0.65, 0.42, 0.14, segs, 0.04), [segs]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Plinth / Base */}
      <mesh geometry={plinthGeom} position={[0, 0.12, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.85} roughness={0.25} bumpScale={0.06} />
      </mesh>
      <mesh position={[0, 0.22, 0.98]}>
        <boxGeometry args={[3.6, 0.06, 0.14]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.9} roughness={0.16} />
      </mesh>

      {/* Main Structural Outer Cabinet (Hollow Chamber) */}
      <mesh geometry={outerWallSideGeom} position={[-1.65, 1.68, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color={coreColor} metalness={0.78} roughness={0.32} />
      </mesh>
      <mesh geometry={outerWallSideGeom} position={[1.65, 1.68, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color={coreColor} metalness={0.78} roughness={0.32} />
      </mesh>
      <mesh geometry={backWallGeom} position={[0, 1.68, -0.84]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.82} roughness={0.36} />
      </mesh>
      <mesh geometry={outerFrameTopGeom} position={[0, 3.28, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color={coreColor} metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Upper Arch Header & Brass Plaque */}
      <group position={[0, 3.32, 0.88]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.8, 0.32, 0.08]} />
          <NoiseMaterial kind="metal" color="#78350f" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[2.6, 0.22, 0.02]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#eab308"
            emissiveIntensity={unlocked ? 1.4 : 0.8}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Status Warning Lights on Top Frame */}
      {[-1.2, 1.2].map((x) => (
        <group key={x} position={[x, 3.52, 0.8]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.07, 0.14, 12]} />
            <meshStandardMaterial
              color={statusGlow}
              emissive={statusGlow}
              emissiveIntensity={2.4 * pulse}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Interior Chamber Floor & Shelving */}
      <mesh geometry={chamberFloorGeom} position={[0, 0.26, 0]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.65} />
      </mesh>
      <mesh geometry={shelfGeom} position={[0, 1.55, -0.42]}>
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh geometry={shelfGeom} position={[0, 2.35, -0.42]}>
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Warm Internal Chamber Lighting */}
      <pointLight
        position={[0, 2.8, 0]}
        color={unlocked ? '#fde047' : '#94a3b8'}
        intensity={unlocked ? 24 : 4}
        distance={6}
      />

      {/* === ITEMS INSIDE CHAMBER === */}
      {/* Central Pedestal with 1974 Oakwood Charter Deed */}
      <group position={[0, 0.28, 0.12]}>
        <mesh geometry={pedestalGeom} position={[0, 0.48, 0]} castShadow>
          <NoiseMaterial kind="wood" color="#881337" roughness={0.55} />
        </mesh>
        {/* Framed Solid Gold Deed */}
        <group position={[0, 1.15, 0]} rotation={[-0.26, 0, 0]}>
          <mesh geometry={deedPlateGeom} castShadow>
            <NoiseMaterial kind="metal" color="#facc15" metalness={0.92} roughness={0.18} />
          </mesh>
          {/* Official Red Wax Seal */}
          <mesh geometry={waxSealGeom} position={[0, -0.24, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          {/* Inset Text Block */}
          <mesh position={[0, 0.08, 0.018]}>
            <planeGeometry args={[0.42, 0.38]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Gourmet Food Stacks on Middle Shelf */}
      {[-0.85, 0.85].map((x, i) => (
        <group key={`pizza-${i}`} position={[x, 1.62, -0.42]}>
          <mesh geometry={pizzaBoxGeom} position={[0, 0.06, 0]} castShadow>
            <NoiseMaterial kind="wood" color="#ea580c" roughness={0.6} />
          </mesh>
          <mesh geometry={pizzaBoxGeom} position={[0, 0.18, 0]} rotation={[0, 0.12, 0]} castShadow>
            <NoiseMaterial kind="wood" color="#f97316" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Strawberry & Vanilla Milkshake Cups on Top Shelf */}
      {[-0.9, -0.6, 0.6, 0.9].map((x, i) => (
        <group key={`cup-${i}`} position={[x, 2.5, -0.42]}>
          <mesh geometry={cupGeom} castShadow>
            <meshStandardMaterial
              color={i % 2 === 0 ? '#f472b6' : '#fef08a'}
              roughness={0.3}
              metalness={0.1}
            />
          </mesh>
          {/* Straw */}
          <mesh position={[0.02, 0.2, 0]} rotation={[0, 0, 0.14]}>
            <cylinderGeometry args={[0.012, 0.012, 0.18, 6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Intercom PA Broadcast Console on Back Wall */}
      <group position={[0.9, 1.9, -0.7]}>
        <mesh geometry={broadcastConsoleGeom}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.4} />
        </mesh>
        {/* VU Meter Bars */}
        <mesh position={[-0.12, 0.06, 0.08]}>
          <planeGeometry args={[0.22, 0.12]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={1.2 + vuBounce * 1.5}
          />
        </mesh>
        {/* Master Red Switch */}
        <mesh position={[0.14, 0.06, 0.09]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.06, 0.14, 0.06]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* === HINGED HEAVY VAULT DOORS === */}
      {/* LEFT DOOR */}
      <group position={[-1.48, 1.68, 0.88]} rotation={[0, leftDoorAngle, 0]}>
        {/* Pivot Cylinder */}
        <mesh geometry={hingePivotGeom} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#78350f" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Door Slab */}
        <mesh geometry={doorGeom} position={[0.72, 0, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Brass Reinforced Border */}
        <mesh position={[0.72, 0, 0.09]}>
          <boxGeometry args={[1.36, 2.74, 0.02]} />
          <NoiseMaterial kind="metal" color="#b45309" metalness={0.88} roughness={0.24} />
        </mesh>
        {/* Heavy Rotating Chrome Locking Wheel */}
        <group position={[0.72, 0, 0.15]} rotation={[0, 0, unlocked ? wheelSpin : 0]}>
          <mesh geometry={lockWheelRimGeom}>
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.95} roughness={0.12} />
          </mesh>
          <mesh geometry={lockSpokeGeom}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.92} roughness={0.15} />
          </mesh>
          <mesh geometry={lockSpokeGeom} rotation={[0, 0, Math.PI / 2]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.92} roughness={0.15} />
          </mesh>
          <mesh geometry={lockHubGeom} rotation={[Math.PI / 2, 0, 0]}>
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.95} roughness={0.12} />
          </mesh>
        </group>
      </group>

      {/* RIGHT DOOR */}
      <group position={[1.48, 1.68, 0.88]} rotation={[0, rightDoorAngle, 0]}>
        {/* Pivot Cylinder */}
        <mesh geometry={hingePivotGeom} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#78350f" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Door Slab */}
        <mesh geometry={doorGeom} position={[-0.72, 0, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Brass Reinforced Border */}
        <mesh position={[-0.72, 0, 0.09]}>
          <boxGeometry args={[1.36, 2.74, 0.02]} />
          <NoiseMaterial kind="metal" color="#b45309" metalness={0.88} roughness={0.24} />
        </mesh>
        {/* Keyhole & Digital Code Display */}
        <group position={[-0.72, 0.15, 0.11]}>
          <mesh>
            <boxGeometry args={[0.42, 0.28, 0.04]} />
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.05, 0.025]}>
            <planeGeometry args={[0.34, 0.1]} />
            <meshStandardMaterial
              color={unlocked ? '#22c55e' : '#38bdf8'}
              emissive={unlocked ? '#22c55e' : '#38bdf8'}
              emissiveIntensity={1.8}
            />
          </mesh>
          {/* Master Key Slot */}
          <mesh position={[0, -0.06, 0.025]}>
            <boxGeometry args={[0.04, 0.08, 0.02]} />
            <meshStandardMaterial color="#000000" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
