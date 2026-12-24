import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface GrandJukeboxVaultProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  glowColor?: string;
  unlocked?: boolean;
}

/**
 * Monumental 3D Grand Jukebox Vault Setpiece (`src/components/GrandJukeboxVault.tsx`).
 * A towering Art Deco cathedral jukebox that doubles as an antique mechanical bank vault:
 * - Rich mahogany cabinet with chrome fluted pilasters and heavy floor plinth.
 * - Tri-color glowing neon cathedral arch tubes (ruby pink, amber gold, cyan blue).
 * - Art Deco sunburst speaker grille with illuminated acoustic cloth.
 * - Heavy bank-vault hinged stained glass front door on brass cylindrical pivots.
 * - Revealed interior safe chamber:
 *   * Rotating mechanical brass gears.
 *   * Vintage turntable with spinning vinyl record and gold tonearm.
 *   * Solid gold official property deed with red wax seal & ribbon.
 *   * Bundles of currency & brass master key.
 */
export const GrandJukeboxVault: React.FC<GrandJukeboxVaultProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#7c2d12',
  glowColor = '#f43f5e',
  unlocked = false,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 4;

  // Pulse & animation drivers
  const pulse = 0.85 + Math.sin(frame * 0.12) * 0.22;
  const pulseFast = 0.9 + Math.sin(frame * 0.25) * 0.25;
  const vinylSpin = (frame * 0.08) % (Math.PI * 2);
  const gearRot = (frame * 0.035) % (Math.PI * 2);
  // Door swing angle: closed = 0, open = -1.72 rad
  const doorAngle = unlocked ? -1.72 : 0;
  const vaultGlow = unlocked ? '#fde047' : '#f43f5e';

  // Cached Geometries
  const plinthGeom = useMemo(() => new RoundedBoxGeometry(2.6, 0.28, 1.6, segs, 0.08), [segs]);
  const cabinetBaseGeom = useMemo(() => new RoundedBoxGeometry(2.32, 2.5, 1.38, segs, 0.12), [segs]);
  const pillarGeom = useMemo(() => new THREE.CylinderGeometry(0.12, 0.12, 2.46, segs * 2), [segs]);
  const bubbleTubeGeom = useMemo(() => new THREE.CylinderGeometry(0.065, 0.065, 2.3, segs * 2), [segs]);
  const archOuterGeom = useMemo(() => new THREE.TorusGeometry(1.04, 0.09, segs, 24, Math.PI), [segs]);
  const archMidGeom = useMemo(() => new THREE.TorusGeometry(0.86, 0.075, segs, 24, Math.PI), [segs]);
  const archInnerGeom = useMemo(() => new THREE.TorusGeometry(0.7, 0.065, segs, 24, Math.PI), [segs]);
  const speakerGrilleGeom = useMemo(() => new RoundedBoxGeometry(1.68, 1.05, 0.14, segs, 0.08), [segs]);
  const coinSlotBezelGeom = useMemo(() => new RoundedBoxGeometry(0.36, 0.18, 0.08, segs, 0.03), [segs]);
  const coinSlotCutGeom = useMemo(() => new RoundedBoxGeometry(0.2, 0.04, 0.09, segs, 0.01), [segs]);
  const silverCoinGeom = useMemo(() => new THREE.CylinderGeometry(0.13, 0.13, 0.024, 16), []);
  const doorFrameGeom = useMemo(() => new RoundedBoxGeometry(1.74, 1.48, 0.14, segs, 0.06), [segs]);
  const doorGlassGeom = useMemo(() => new RoundedBoxGeometry(1.5, 1.26, 0.04, segs, 0.02), [segs]);
  const hingePivotGeom = useMemo(() => new THREE.CylinderGeometry(0.065, 0.065, 0.32, 12), []);
  const turntableBaseGeom = useMemo(() => new RoundedBoxGeometry(1.48, 0.1, 0.92, segs, 0.03), [segs]);
  const vinylRecordGeom = useMemo(() => new THREE.CylinderGeometry(0.38, 0.38, 0.016, 22), []);
  const vinylLabelGeom = useMemo(() => new THREE.CylinderGeometry(0.12, 0.12, 0.018, 16), []);
  const tonearmArmGeom = useMemo(() => new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), []);
  const deedPlateGeom = useMemo(() => new RoundedBoxGeometry(0.58, 0.78, 0.024, segs, 0.02), [segs]);
  const waxSealGeom = useMemo(() => new THREE.CylinderGeometry(0.09, 0.09, 0.035, 14), []);
  const gearLargeGeom = useMemo(() => new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), []);
  const gearSmallGeom = useMemo(() => new THREE.CylinderGeometry(0.14, 0.14, 0.035, 10), []);
  const cashStackGeom = useMemo(() => new RoundedBoxGeometry(0.44, 0.18, 0.28, segs, 0.02), [segs]);
  const keyRingGeom = useMemo(() => new THREE.TorusGeometry(0.07, 0.016, 8, 16), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Plinth / Chrome Base */}
      <mesh geometry={plinthGeom} position={[0, 0.14, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.84} roughness={0.24} bumpScale={0.06} />
      </mesh>
      <mesh position={[0, 0.26, 0.72]}>
        <boxGeometry args={[2.5, 0.06, 0.14]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.18} />
      </mesh>

      {/* Main Wood Jukebox Cabinet */}
      <mesh geometry={cabinetBaseGeom} position={[0, 1.48, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="wood" color={coreColor} roughness={0.46} bumpScale={0.08} repeat={[3, 2]} />
      </mesh>

      {/* Cathedral Arch Top Crown */}
      <mesh position={[0, 2.73, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.16, 1.16, 1.38, 24, 1, false, Math.PI / 2, Math.PI]} />
        <NoiseMaterial kind="wood" color={coreColor} roughness={0.46} />
      </mesh>

      {/* Fluted Chrome Columns along Left & Right Front Corners */}
      {([-1.08, 1.08] as const).map((cx) => (
        <group key={`col-${cx}`} position={[cx, 1.46, 0.6]}>
          <mesh geometry={pillarGeom} castShadow>
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
          </mesh>
          {/* Glowing animated liquid bubble tube inside column */}
          <mesh geometry={bubbleTubeGeom} position={[0, 0, 0.04]}>
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#06b6d4"
              emissiveIntensity={1.35 * pulseFast}
              transparent
              opacity={0.82}
              roughness={0.15}
            />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <NoiseMaterial kind="metal" color="#facc15" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Multi-Layered Neon Cathedral Arches over top window */}
      <group position={[0, 2.73, 0.68]}>
        {/* Outer Ruby Pink Neon Tube */}
        <mesh geometry={archOuterGeom}>
          <meshStandardMaterial
            color="#fbcfe8"
            emissive={glowColor}
            emissiveIntensity={1.8 * pulse}
            roughness={0.2}
          />
        </mesh>
        {/* Middle Amber Gold Neon Tube */}
        <mesh geometry={archMidGeom}>
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f59e0b"
            emissiveIntensity={1.6 * pulseFast}
            roughness={0.2}
          />
        </mesh>
        {/* Inner Cyan Blue Neon Tube */}
        <mesh geometry={archInnerGeom}>
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#0284c7"
            emissiveIntensity={1.5 * pulse}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Lower Front Art Deco Speaker Grille */}
      <group position={[0, 0.88, 0.64]}>
        <mesh geometry={speakerGrilleGeom}>
          <meshStandardMaterial
            color="#111827"
            emissive="#06b6d4"
            emissiveIntensity={0.6 * pulse}
            roughness={0.65}
          />
        </mesh>
        {/* Chrome Sunburst Louvers */}
        {[-0.6, -0.3, 0, 0.3, 0.6].map((lx) => (
          <mesh key={`louver-${lx}`} position={[lx, 0, 0.08]}>
            <boxGeometry args={[0.07, 0.94, 0.02]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </mesh>
        ))}
        {[-0.32, 0, 0.32].map((ly) => (
          <mesh key={`louver-h-${ly}`} position={[0, ly, 0.08]}>
            <boxGeometry args={[1.56, 0.06, 0.02]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Mechanical Coin Slot & Keypad Interface */}
      <group position={[0, 1.58, 0.68]}>
        <mesh geometry={coinSlotBezelGeom}>
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh geometry={coinSlotCutGeom} position={[0, 0, 0.01]}>
          <meshBasicMaterial color="#020617" />
        </mesh>
        {/* Silver Master Coin inserted or hovering at the slot */}
        <mesh
          geometry={silverCoinGeom}
          position={[0, 0.02, 0.04]}
          rotation={[Math.PI / 2, 0, frame * 0.05]}
          castShadow
        >
          <NoiseMaterial kind="metal" color="#f8fafc" metalness={0.92} roughness={0.15} />
        </mesh>
        {/* Pushbutton selector buttons */}
        {[-0.6, -0.4, 0.4, 0.6].map((bx, bIdx) => (
          <mesh key={`btn-${bIdx}`} position={[bx, 0, 0.01]}>
            <boxGeometry args={[0.12, 0.1, 0.04]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive="#fde047"
              emissiveIntensity={0.8 * pulse}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* Interior Vault Back Chamber (illuminated when open) */}
      <group position={[0, 2.2, 0.2]}>
        {/* Back wall of vault interior with warm gold reflector plate */}
        <mesh position={[0, 0, -0.38]}>
          <planeGeometry args={[1.72, 1.45]} />
          <meshStandardMaterial
            color="#ca8a04"
            emissive={vaultGlow}
            emissiveIntensity={unlocked ? 1.4 : 0.25}
            roughness={0.32}
            metalness={0.78}
          />
        </mesh>

        {/* Interior Turntable Base Shelf */}
        <mesh geometry={turntableBaseGeom} position={[0, -0.58, 0]} receiveShadow>
          <NoiseMaterial kind="wood" color="#451a03" roughness={0.5} />
        </mesh>

        {/* Spinning Vinyl Record on Turntable Platter */}
        <group position={[-0.32, -0.52, 0.06]}>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.02, 24]} />
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.85} roughness={0.24} />
          </mesh>
          <mesh
            geometry={vinylRecordGeom}
            position={[0, 0.022, 0]}
            rotation={[0, vinylSpin, 0]}
            castShadow
          >
            <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.35} />
          </mesh>
          <mesh
            geometry={vinylLabelGeom}
            position={[0, 0.033, 0]}
            rotation={[0, vinylSpin, 0]}
          >
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          {/* Tonearm */}
          <group position={[0.42, 0.03, -0.25]} rotation={[0, -0.42, 0]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.08, 10]} />
              <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh
              geometry={tonearmArmGeom}
              position={[-0.18, 0.08, 0.16]}
              rotation={[Math.PI / 2, 0.12, 0.65]}
            >
              <NoiseMaterial kind="metal" color="#fde047" metalness={0.9} roughness={0.16} />
            </mesh>
          </group>
        </group>

        {/* Rotating Mechanical Brass Vault Gears in Chamber */}
        <group position={[0.48, 0.28, -0.22]}>
          <mesh
            geometry={gearLargeGeom}
            rotation={[0, 0, gearRot]}
            castShadow
          >
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh
            geometry={gearSmallGeom}
            position={[-0.34, 0.22, 0.02]}
            rotation={[0, 0, -gearRot * 1.7]}
            castShadow
          >
            <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>

        {/* The Solid Gold Property Deed (Key Evidence) */}
        <group position={[0.34, -0.16, 0.08]} rotation={[0.12, -0.22, 0.06]}>
          <mesh geometry={deedPlateGeom} castShadow receiveShadow>
            <meshStandardMaterial
              color="#facc15"
              emissive="#eab308"
              emissiveIntensity={unlocked ? 0.8 : 0.2}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
          {/* Crimson State Wax Seal & Ribbon on Deed */}
          <mesh geometry={waxSealGeom} position={[0.16, -0.25, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#991b1b" roughness={0.45} />
          </mesh>
          <mesh position={[0.16, -0.33, 0.018]}>
            <boxGeometry args={[0.07, 0.14, 0.01]} />
            <meshStandardMaterial color="#dc2626" roughness={0.5} />
          </mesh>
          {/* Simulated embossed script lines */}
          {[-0.2, -0.1, 0, 0.1, 0.2].map((sy) => (
            <mesh key={`deed-line-${sy}`} position={[-0.04, sy, 0.016]}>
              <boxGeometry args={[0.38, 0.022, 0.005]} />
              <meshStandardMaterial color="#78350f" roughness={0.4} />
            </mesh>
          ))}
        </group>

        {/* Stacks of Currency Bundles & Brass Master Keys on Side Shelf */}
        <group position={[-0.45, 0.25, -0.15]}>
          <mesh geometry={cashStackGeom} position={[0, 0, 0]} castShadow>
            <NoiseMaterial kind="fabric" color="#15803d" roughness={0.65} />
          </mesh>
          <mesh geometry={cashStackGeom} position={[0.04, 0.12, 0.03]} rotation={[0, 0.12, 0]} castShadow>
            <NoiseMaterial kind="fabric" color="#16a34a" roughness={0.65} />
          </mesh>
          {/* Hanging Master Brass Key */}
          <group position={[0.26, 0.18, 0.04]} rotation={[0, 0, -0.3]}>
            <mesh geometry={keyRingGeom}>
              <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <boxGeometry args={[0.024, 0.2, 0.018]} />
              <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Front Vault Door with Heavy Brass Hinges & Stained Glass */}
      {/* Pivot point at left edge x = -0.88 */}
      <group position={[-0.88, 2.2, 0.64]}>
        {/* Dual Brass Hinge Pivots */}
        {[-0.62, 0.62].map((hy) => (
          <mesh key={`hinge-${hy}`} geometry={hingePivotGeom} position={[0, hy, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}

        {/* Swinging Door Leaf */}
        <group rotation={[0, doorAngle, 0]}>
          {/* Door Frame offset from hinge pivot by +0.87 so door center is at x = 0 when closed */}
          <group position={[0.87, 0, 0]}>
            <mesh geometry={doorFrameGeom} castShadow receiveShadow>
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.22} />
            </mesh>
            {/* Translucent Frosted Glass Window */}
            <mesh geometry={doorGlassGeom} position={[0, 0, 0.02]}>
              <meshStandardMaterial
                color="#f8fafc"
                transparent
                opacity={unlocked ? 0.28 : 0.52}
                roughness={0.12}
                metalness={0.1}
              />
            </mesh>
            {/* Brass Vault Locking Dial on Door Center */}
            <mesh position={[0.55, 0, 0.1]} castShadow>
              <cylinderGeometry args={[0.16, 0.16, 0.06, 16]} />
              <NoiseMaterial kind="metal" color="#facc15" metalness={0.9} roughness={0.18} />
            </mesh>
            <mesh position={[0.55, 0, 0.14]}>
              <cylinderGeometry args={[0.04, 0.04, 0.12, 10]} />
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
