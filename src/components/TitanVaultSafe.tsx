import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

export interface TitanVaultSafeProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  glowColor?: string;
  unlocked?: boolean;
  showWatch?: boolean;
}

/**
 * Monumental 3D Titan Vault Safe Setpiece.
 * An impenetrable high-school & municipal titanium safe:
 * - Reinforced dark titanium outer shell with heavy industrial chamfers & floor anchors.
 * - Heavy vault door mounted on dual cylindrical hinges.
 * - Central 4-spoke chrome & brass spinning combination wheel.
 * - Backlit LED keypad and glowing biometric scanner.
 * - Interior lighted shelves with stacks of cash, gold ingots, and red velvet evidence tray.
 * - Dropped diamond-encrusted gold watch (key evidence from Rex).
 * - Upper micro-lens security camera with pulsing red recording indicator.
 */
export const TitanVaultSafe: React.FC<TitanVaultSafeProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.0,
  coreColor = '#334155',
  glowColor = '#38bdf8',
  unlocked = false,
  showWatch = true,
}) => {
  const frame = useCurrentFrame();
  const segs = IS_FAST_RENDER ? FAST_PROP_SEGMENTS : 4;

  // Wheel spin when unlocked or pulsing
  const wheelRotZ = unlocked ? Math.PI * 2.2 : Math.sin(frame * 0.05) * 0.15;
  // Door swing angle: closed = 0, open = -1.65 rad (flush against right casing exterior)
  const doorAngle = unlocked ? -1.65 : 0;
  // Blinking red recording LED
  const recBlink = Math.sin(frame * 0.2) > 0 ? 3.0 : 0.4;
  // Scanner glow pulse
  const scanGlow = unlocked ? '#4ade80' : glowColor;

  // Cached Geometries
  // Cached Geometries for Hollow Safe Architecture
  const plinthGeom = useMemo(() => new RoundedBoxGeometry(2.8, 0.28, 2.2, segs, 0.06), [segs]);
  const backWallGeom = useMemo(() => new RoundedBoxGeometry(2.4, 3.1, 0.2, segs, 0.04), [segs]);
  const sideWallGeom = useMemo(() => new RoundedBoxGeometry(0.2, 3.1, 1.8, segs, 0.04), [segs]);
  const capWallGeom = useMemo(() => new RoundedBoxGeometry(2.4, 0.2, 1.8, segs, 0.04), [segs]);
  const framePostGeom = useMemo(() => new RoundedBoxGeometry(0.2, 2.7, 0.2, segs, 0.04), [segs]);
  const frameHeaderGeom = useMemo(() => new RoundedBoxGeometry(2.4, 0.35, 0.2, segs, 0.04), [segs]);
  const frameSillGeom = useMemo(() => new RoundedBoxGeometry(2.4, 0.2, 0.2, segs, 0.04), [segs]);
  const doorGeom = useMemo(() => new RoundedBoxGeometry(2.08, 2.76, 0.22, segs, 0.06), [segs]);
  const hingeGeom = useMemo(() => new THREE.CylinderGeometry(0.08, 0.08, 0.42, 12), []);
  const boltGeom = useMemo(() => new THREE.CylinderGeometry(0.055, 0.055, 0.28, 12), []);
  const wheelRimGeom = useMemo(() => new THREE.TorusGeometry(0.38, 0.045, segs, 24), [segs]);
  const spokeGeom = useMemo(() => new THREE.CylinderGeometry(0.024, 0.024, 0.76, 8), []);
  const shelfGeom = useMemo(() => new RoundedBoxGeometry(1.92, 0.06, 1.25, segs, 0.02), [segs]);
  const cashStackGeom = useMemo(() => new RoundedBoxGeometry(0.44, 0.22, 0.28, segs, 0.02), [segs]);
  const goldBarGeom = useMemo(() => new RoundedBoxGeometry(0.5, 0.14, 0.24, segs, 0.02), [segs]);
  const trayGeom = useMemo(() => new RoundedBoxGeometry(0.68, 0.05, 0.48, segs, 0.02), [segs]);
  const watchRingGeom = useMemo(() => new THREE.TorusGeometry(0.12, 0.03, 12, 24), []);
  const cameraHousingGeom = useMemo(() => new RoundedBoxGeometry(0.24, 0.16, 0.26, segs, 0.04), [segs]);
  const lensGeom = useMemo(() => new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Plinth / Floor Anchor Base */}
      <mesh geometry={plinthGeom} position={[0, 0.14, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.3} metalness={0.85} bumpScale={0.06} />
      </mesh>

      {/* Hollow Vault Casing Structure (leaves front opening for shelves & evidence) */}
      <group>
        {/* Back Wall */}
        <mesh geometry={backWallGeom} position={[0, 1.8, -0.8]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        {/* Left Side Wall */}
        <mesh geometry={sideWallGeom} position={[-1.1, 1.8, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        {/* Right Side Wall */}
        <mesh geometry={sideWallGeom} position={[1.1, 1.8, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        {/* Top Wall */}
        <mesh geometry={capWallGeom} position={[0, 3.25, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        {/* Bottom Wall */}
        <mesh geometry={capWallGeom} position={[0, 0.35, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        {/* Front Opening Perimeter Frame */}
        <mesh geometry={framePostGeom} position={[-1.1, 1.75, 0.8]} castShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        <mesh geometry={framePostGeom} position={[1.1, 1.75, 0.8]} castShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        <mesh geometry={frameHeaderGeom} position={[0, 3.12, 0.8]} castShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
        <mesh geometry={frameSillGeom} position={[0, 0.38, 0.8]} castShadow>
          <NoiseMaterial kind="metal" color={coreColor} roughness={0.32} metalness={0.82} bumpScale={0.08} />
        </mesh>
      </group>

      {/* Top Header Plate / Logo Plaque */}
      <mesh position={[0, 3.15, 0.91]}>
        <planeGeometry args={[1.6, 0.22]} />
        <meshStandardMaterial
          color="#0f172a"
          roughness={0.3}
          metalness={0.9}
        />
      </mesh>
      <mesh position={[0, 3.15, 0.92]}>
        <planeGeometry args={[1.4, 0.14]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#d4af37"
          emissiveIntensity={0.6}
          roughness={0.25}
          metalness={0.95}
        />
      </mesh>

      {/* Security Camera with Blinking Red Lens Indicator (Upper-Right Corner) */}
      <group position={[1.05, 3.12, 0.88]}>
        <mesh geometry={cameraHousingGeom} castShadow>
          <NoiseMaterial kind="metal" color="#020617" roughness={0.2} metalness={0.9} />
        </mesh>
        <mesh geometry={lensGeom} position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.95} />
        </mesh>
        {/* Blinking Red Recording LED */}
        <mesh position={[0.07, 0.05, 0.17]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={recBlink}
            roughness={0.1}
          />
        </mesh>
      </group>


      {/* Interior Warm LED Ceiling Strip */}
      <mesh position={[0, 3.02, 0.2]}>
        <boxGeometry args={[1.6, 0.04, 0.3]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fef08a"
          emissiveIntensity={unlocked ? 3.5 : 0.8}
        />
      </mesh>

      {/* Dedicated Interior Illumination (brilliantly lights shelves, cash stacks, gold bars, and watch) */}
      {unlocked && (
        <>
          <pointLight
            position={[0, 2.2, 0.5]}
            intensity={18.0}
            distance={7.0}
            color="#fffbeb"
          />
          <pointLight
            position={[-0.15, 2.65, 0.25]}
            intensity={12.0}
            distance={3.5}
            color="#ffffff"
          />
        </>
      )}

      {/* Interior Shelves & Contents */}
      <group position={[0, 0, 0.1]}>
        {/* Bottom Shelf at y = 1.0 */}
        <mesh geometry={shelfGeom} position={[0, 1.0, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#475569" roughness={0.25} metalness={0.88} />
        </mesh>
        {/* Cash Bundles on Bottom Shelf */}
        <group position={[-0.45, 1.12, 0]}>
          <mesh geometry={cashStackGeom} position={[0, 0, 0]} castShadow>
            <meshStandardMaterial color="#166534" roughness={0.8} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.12, 0.23, 0.29]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh geometry={cashStackGeom} position={[0.48, 0, 0.05]} castShadow>
            <meshStandardMaterial color="#15803d" roughness={0.8} metalness={0.05} />
          </mesh>
          <mesh position={[0.48, 0, 0.05]}>
            <boxGeometry args={[0.12, 0.23, 0.29]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
        </group>

        {/* Middle Shelf at y = 1.8 */}
        <mesh geometry={shelfGeom} position={[0, 1.8, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#475569" roughness={0.25} metalness={0.88} />
        </mesh>
        {/* Stamped Gold Bars on Middle Shelf */}
        <group position={[0.3, 1.88, 0]}>
          <mesh geometry={goldBarGeom} position={[0, 0, 0]} castShadow>
            <meshStandardMaterial color="#eab308" roughness={0.2} metalness={0.95} />
          </mesh>
          <mesh geometry={goldBarGeom} position={[0.1, 0.13, 0]} castShadow>
            <meshStandardMaterial color="#facc15" roughness={0.2} metalness={0.95} />
          </mesh>
        </group>

        {/* Top Shelf at y = 2.45 (Evidence Shelf) */}
        <mesh geometry={shelfGeom} position={[0, 2.45, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#475569" roughness={0.25} metalness={0.88} />
        </mesh>
        {/* Red Velvet Evidence Tray */}
        <mesh geometry={trayGeom} position={[-0.15, 2.49, 0.05]} castShadow>
          <meshStandardMaterial color="#881337" roughness={0.9} metalness={0.05} />
        </mesh>

        {/* Rex's Dropped Diamond-Encrusted Gold Watch (Key Physical Evidence) */}
        {showWatch && (
          <group position={[-0.15, 2.58, 0.05]} rotation={[-Math.PI / 2, 0, 0.35]}>
            <mesh geometry={watchRingGeom} castShadow>
              <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.8} roughness={0.15} metalness={0.95} />
            </mesh>
            {/* Watch Face with Initial "R.R." */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.02, 16]} />
              <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.5} roughness={0.2} metalness={0.8} />
            </mesh>
            {/* Diamond Bezel Accents */}
            <mesh position={[0.1, 0, 0.015]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.8} />
            </mesh>
            <mesh position={[-0.1, 0, 0.015]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.8} />
            </mesh>
          </group>
        )}
      </group>

      {/* Dual Right Hinges (Anchored to casing at x = +1.04) */}
      <group position={[1.04, 0, 0.91]}>
        <mesh geometry={hingeGeom} position={[0, 2.65, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh geometry={hingeGeom} position={[0, 0.95, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.9} />
        </mesh>
      </group>

      {/* Heavy Right-Hinged Vault Door */}
      {/* Pivot point at x = +1.04, z = 0.91, opens flush towards the right (+X) */}
      <group position={[1.04, 0, 0.91]} rotation={[0, doorAngle, 0]}>
        {/* Door body center is offset to x = -1.04 from pivot */}
        <group position={[-1.04, 1.76, 0]}>
          <mesh geometry={doorGeom} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.28} metalness={0.86} bumpScale={0.07} />
          </mesh>

          {/* Heavy Steel Perimeter Rivets / Bolts */}
          {[-0.92, -0.46, 0, 0.46, 0.92].map((bx, bi) => (
            <React.Fragment key={bi}>
              <mesh position={[bx, 1.25, 0.12]}>
                <sphereGeometry args={[0.035, 8, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[bx, -1.25, 0.12]}>
                <sphereGeometry args={[0.035, 8, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
              </mesh>
            </React.Fragment>
          ))}

          {/* Left Locking Pins (extended from door left edge when closed/unlocked) */}
          {[-0.8, -0.2, 0.4, 0.9].map((by, bi) => (
            <mesh
              key={bi}
              geometry={boltGeom}
              position={[-1.06, by, 0]}
              rotation={[0, 0, -Math.PI / 2]}
              castShadow
            >
              <meshStandardMaterial color="#cbd5e1" metalness={0.98} roughness={0.15} />
            </mesh>
          ))}

          {/* Central Vault Steering Wheel Lock */}
          <group position={[0, -0.05, 0.14]} rotation={[0, 0, wheelRotZ]}>
            {/* Chrome Central Hub */}
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.12, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.15} />
            </mesh>
            {/* Brass Hub Cap */}
            <mesh position={[0, 0, 0.07]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#d4af37" emissive="#d4af37" emissiveIntensity={0.4} metalness={0.92} roughness={0.2} />
            </mesh>
            {/* Outer Wheel Rim */}
            <mesh geometry={wheelRimGeom} castShadow>
              <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.15} />
            </mesh>
            {/* Spoke 1 (Vertical) */}
            <mesh geometry={spokeGeom} castShadow>
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.2} />
            </mesh>
            {/* Spoke 2 (Horizontal) */}
            <mesh geometry={spokeGeom} rotation={[0, 0, Math.PI / 2]} castShadow>
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.2} />
            </mesh>
            {/* 4 Grips on Wheel Rim */}
            {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((ga, gi) => (
              <mesh
                key={gi}
                position={[Math.cos(ga) * 0.44, Math.sin(ga) * 0.44, 0.02]}
                rotation={[0, 0, ga]}
              >
                <cylinderGeometry args={[0.035, 0.035, 0.14, 8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
              </mesh>
            ))}
          </group>

          {/* Digital Keypad & LED Readout Screen */}
          <group position={[0, 0.72, 0.12]}>
            <mesh>
              <boxGeometry args={[0.55, 0.42, 0.04]} />
              <meshStandardMaterial color="#020617" roughness={0.3} metalness={0.8} />
            </mesh>
            {/* Glowing Digital Screen */}
            <mesh position={[0, 0.11, 0.025]}>
              <planeGeometry args={[0.46, 0.12]} />
              <meshStandardMaterial
                color={unlocked ? '#22c55e' : '#38bdf8'}
                emissive={unlocked ? '#22c55e' : '#38bdf8'}
                emissiveIntensity={1.8}
                roughness={0.1}
              />
            </mesh>
            {/* 12 Keypad Buttons */}
            {[-0.15, 0, 0.15].map((kx, ki) =>
              [-0.04, -0.12].map((ky, kj) => (
                <mesh key={`${ki}-${kj}`} position={[kx, ky, 0.025]}>
                  <boxGeometry args={[0.09, 0.06, 0.015]} />
                  <meshStandardMaterial
                    color="#475569"
                    emissive={scanGlow}
                    emissiveIntensity={0.25}
                    roughness={0.4}
                  />
                </mesh>
              ))
            )}
          </group>

          {/* Biometric Fingerprint / Palm Scanner */}
          <group position={[0.62, 0.1, 0.12]}>
            <mesh>
              <boxGeometry args={[0.32, 0.42, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.025]}>
              <planeGeometry args={[0.26, 0.34]} />
              <meshStandardMaterial
                color={scanGlow}
                emissive={scanGlow}
                emissiveIntensity={1.6}
                roughness={0.1}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
