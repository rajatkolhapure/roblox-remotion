import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';
import type {CameraBounds} from '../camera/shotSystem';

/**
 * Recommended interior CameraBounds for `src/camera/shotSystem.ts` (`ROOM_CAMERA_BOUNDS`):
 *
 * ```ts
 * // PrisonCellBlock: catwalk inner edges x=+-4.4 (cell bars x=+-6.2),
 * // cross-catwalk bridge front edge z=-13.4, near end wall inner face z=+12.5,
 * // hanging caged lamps bottom y=8.55, ceiling vault y=11.6.
 * // Note: right-side access staircase occupies x=+3.0..+4.35 for z in [-13.4, -6.0].
 * // When framing far-right angles (z < -5.8), keep camera x <= 2.6 to clear the staircase.
 * PrisonCellBlock: {
 *   minX: -3.7,
 *   maxX: 3.7,
 *   minY: 0.9,
 *   maxY: 8.1,
 *   minZ: -12.6,
 *   maxZ: 11.4,
 * },
 * ```
 */
export const PRISON_CELL_BLOCK_CAMERA_BOUNDS: CameraBounds = {
  minX: -3.7,
  maxX: 3.7,
  minY: 0.9,
  maxY: 8.1,
  minZ: -12.6,
  maxZ: 11.4,
};

const RBox: React.FC<{
  args: [number, number, number];
  radius?: number;
  segments?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = 0.09,
  segments = 4,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.4, args[1] * 0.4, args[2] * 0.4);
    return new RoundedBoxGeometry(args[0], args[1], args[2], segments, r);
  }, [args[0], args[1], args[2], radius, segments]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children}
    </mesh>
  );
};

function makeSafetyStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d99a1e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Diagonal worn charcoal industrial hazard stripes
  ctx.fillStyle = '#1e2329';
  for (let y = -256; y < 768; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y + 84);
    ctx.lineTo(canvas.width, y + 132);
    ctx.lineTo(0, y + 48);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle concrete edge scuffs (deterministic pattern)
  ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
  for (let i = 0; i < 42; i++) {
    const sx = (i * 53) % 240;
    const sy = (i * 97) % 500;
    const sw = 10 + (i % 5) * 6;
    const sh = 4 + (i % 4) * 3;
    ctx.fillRect(sx, sy, sw, sh);
  }

  // Worn dark border piping
  ctx.fillStyle = '#272c34';
  ctx.fillRect(0, 0, 14, canvas.height);
  ctx.fillRect(canvas.width - 14, 0, 14, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.needsUpdate = true;
  return tex;
}

function makeBulkheadSignTexture(
  blockLabel: string,
  doorStatus: 'locked' | 'warning' | 'unlocked',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b212b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const accent =
    doorStatus === 'unlocked'
      ? '#34d399'
      : doorStatus === 'warning'
        ? '#f59e0b'
        : '#ef4444';

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = accent;
  ctx.fillRect(24, 24, canvas.width - 48, 12);
  ctx.fillRect(24, canvas.height - 36, canvas.width - 48, 12);

  // Corner rivet bolts
  ctx.fillStyle = '#94a3b8';
  for (const [rx, ry] of [
    [42, 54],
    [canvas.width - 42, 54],
    [42, canvas.height - 54],
    [canvas.width - 42, canvas.height - 54],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '900 72px "Arial Black", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(blockLabel, canvas.width / 2, canvas.height / 2 - 4);

  const statusText =
    doorStatus === 'unlocked'
      ? 'BULKHEAD UNLOCKED'
      : doorStatus === 'warning'
        ? 'SECURITY ALERT'
        : 'SECURED SECTOR';
  ctx.fillStyle = accent;
  ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(statusText, canvas.width / 2, canvas.height / 2 + 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeCellNumberTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e242c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 36px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const BAY_Z_CENTERS = [-10.4, -4.8, 0.8, 6.4] as const;
const PILASTER_Z = [-13.2, -7.6, -2.0, 3.6, 9.2] as const;
const CELL_BAR_X = 6.2;
const CELL_BACK_X = 10.1;
const CATWALK_INNER_X = 4.4;
const TIER_2_FLOOR_Y = 4.7;
const CELL_HEIGHT = 4.35;
const CLERESTORY_WALL_X = 6.35;
const CEILING_Y = 11.6;

interface CellBayProps {
  position: [number, number, number];
  rotationY: number;
  labelTex: THREE.CanvasTexture;
  isOpen?: boolean;
  dimLight?: boolean;
}

/**
 * Single recessed prison cell bay (`5.6` wide along Z, `3.9` deep along X, `4.35` tall).
 * Local origin sits at floor center of the front steel bar plane facing `+X`.
 */
const CellBay: React.FC<CellBayProps> = ({
  position,
  rotationY,
  labelTex,
  isOpen = false,
  dimLight = false,
}) => {
  const doorSlideZ = isOpen ? -1.85 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Recessed cell concrete floor */}
      <RBox args={[4.05, 0.16, 5.6]} radius={0.08} position={[-1.98, -0.08, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#3b434d" repeat={[2, 2.5]} bumpScale={0.1} roughness={0.9} />
      </RBox>
      {/* Back cell concrete wall */}
      <RBox args={[0.45, CELL_HEIGHT + 0.12, 5.6]} radius={0.09} position={[-3.9, CELL_HEIGHT * 0.5, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#4b535e" repeat={[2.5, 2]} bumpScale={0.12} roughness={0.88} />
      </RBox>

      {/* Recessed interior cell baseboard trim */}
      <RBox args={[0.14, 0.24, 5.2]} radius={0.08} position={[-3.62, 0.12, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#323842" repeat={[3, 1]} roughness={0.86} />
      </RBox>

      {/* Interior Double Steel Bunk Bed anchored along local -Z divider wall */}
      <group position={[-2.25, 0, -1.78]}>
        {/* Four cylindrical steel posts grounded at y=0 */}
        {[
          [-1.28, 1.38, -0.62],
          [1.28, 1.38, -0.62],
          [-1.28, 1.38, 0.62],
          [1.28, 1.38, 0.62],
        ].map((p, i) => (
          <mesh key={`post-${i}`} position={p as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.062, 0.062, 2.76, 10]} />
            <NoiseMaterial kind="metal" color="#374151" metalness={0.72} roughness={0.46} />
          </mesh>
        ))}

        {/* Lower Bunk */}
        <RBox args={[2.68, 0.16, 1.34]} radius={0.08} position={[0, 0.68, 0]}>
          <NoiseMaterial kind="metal" color="#3f4a59" metalness={0.68} roughness={0.48} />
        </RBox>
        <RBox args={[2.5, 0.24, 1.2]} radius={0.09} position={[0, 0.88, 0]}>
          <NoiseMaterial kind="fabric" color="#475569" repeat={[2, 1]} roughness={0.92} />
        </RBox>
        <RBox args={[0.5, 0.16, 0.84]} radius={0.08} position={[-0.96, 1.08, 0]}>
          <NoiseMaterial kind="fabric" color="#cbd5e1" roughness={0.92} />
        </RBox>
        <RBox args={[0.92, 0.1, 1.18]} radius={0.08} position={[0.68, 1.05, 0]}>
          <NoiseMaterial kind="fabric" color="#334155" roughness={0.94} />
        </RBox>

        {/* Upper Bunk */}
        <RBox args={[2.68, 0.16, 1.34]} radius={0.08} position={[0, 2.12, 0]}>
          <NoiseMaterial kind="metal" color="#3f4a59" metalness={0.68} roughness={0.48} />
        </RBox>
        <RBox args={[2.5, 0.24, 1.2]} radius={0.09} position={[0, 2.32, 0]}>
          <NoiseMaterial kind="fabric" color="#4b5a6c" repeat={[2, 1]} roughness={0.92} />
        </RBox>
        <RBox args={[0.5, 0.16, 0.84]} radius={0.08} position={[-0.96, 2.52, 0]}>
          <NoiseMaterial kind="fabric" color="#cbd5e1" roughness={0.92} />
        </RBox>
        <RBox args={[0.92, 0.1, 1.18]} radius={0.08} position={[0.68, 2.49, 0]}>
          <NoiseMaterial kind="fabric" color="#3a4556" roughness={0.94} />
        </RBox>
        {/* Top guard rail */}
        <mesh position={[-0.18, 2.66, 0.62]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.85, 8]} />
          <NoiseMaterial kind="metal" color="#4b5563" metalness={0.72} roughness={0.42} />
        </mesh>

        {/* End Ladder (vertical rails + 4 rungs) */}
        {[0.72, 1.12].map((lx, li) => (
          <mesh key={`lad-v-${li}`} position={[lx, 1.15, 0.72]}>
            <cylinderGeometry args={[0.032, 0.032, 2.28, 8]} />
            <NoiseMaterial kind="metal" color="#4b5563" metalness={0.76} roughness={0.4} />
          </mesh>
        ))}
        {[0.48, 0.96, 1.44, 1.92].map((ry, ri) => (
          <mesh key={`lad-r-${ri}`} position={[0.92, ry, 0.72]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 0.42, 8]} />
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.78} roughness={0.36} />
          </mesh>
        ))}
      </group>

      {/* Stainless Steel Combo Toilet & Sink Silhouette anchored at back +Z corner */}
      <group position={[-3.22, 0, 1.66]}>
        {/* Main cabinet shroud */}
        <RBox args={[0.92, 1.06, 0.96]} radius={0.1} position={[-0.16, 0.53, 0]}>
          <NoiseMaterial kind="metal" color="#7c8796" metalness={0.78} roughness={0.32} />
        </RBox>
        {/* Toilet bowl pedestal projecting toward +X */}
        <mesh position={[0.56, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.22, 0.6, 14]} />
          <NoiseMaterial kind="metal" color="#8c96a4" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.58, 0.62, 0]}>
          <cylinderGeometry args={[0.36, 0.32, 0.14, 16]} />
          <NoiseMaterial kind="metal" color="#9ca6b4" metalness={0.82} roughness={0.28} />
        </mesh>
        {/* Sink basin rim on top */}
        <RBox args={[0.74, 0.16, 0.78]} radius={0.08} position={[-0.14, 1.12, 0]}>
          <NoiseMaterial kind="metal" color="#9ca6b4" metalness={0.84} roughness={0.26} />
        </RBox>
        <mesh position={[-0.08, 1.2, 0]}>
          <cylinderGeometry args={[0.24, 0.2, 0.06, 14]} />
          <NoiseMaterial kind="metal" color="#4b5563" metalness={0.82} roughness={0.3} />
        </mesh>
        {/* Faucet stem & spout */}
        <mesh position={[-0.36, 1.38, 0]}>
          <cylinderGeometry args={[0.036, 0.044, 0.34, 8]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[-0.24, 1.52, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.24, 8]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Flush stainless wall mirror above sink */}
        <RBox args={[0.12, 0.92, 0.72]} radius={0.08} position={[-0.44, 2.38, 0]}>
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.92} roughness={0.14} />
        </RBox>
      </group>

      {/* Wall-Mounted Hinged Tray Shelf & Stacked Meal Tray inside +Z wall */}
      <group position={[-1.48, 0, 2.28]}>
        <RBox args={[1.38, 0.14, 0.72]} radius={0.08} position={[0, 1.38, 0]}>
          <NoiseMaterial kind="metal" color="#4b5563" metalness={0.74} roughness={0.4} />
        </RBox>
        {/* Angled support struts anchored to divider wall */}
        {([-0.46, 0.46] as const).map((sx) => (
          <RBox
            key={`br-${sx}`}
            args={[0.12, 0.56, 0.14]}
            radius={0.08}
            position={[sx, 1.12, 0.18]}
            rotation={[-0.65, 0, 0]}
          >
            <NoiseMaterial kind="metal" color="#374151" metalness={0.72} roughness={0.44} />
          </RBox>
        ))}
        {/* Rounded aluminum meal tray + cup */}
        <RBox args={[0.76, 0.08, 0.52]} radius={0.08} position={[-0.14, 1.49, -0.02]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.28} />
        </RBox>
        <mesh position={[0.42, 1.56, -0.04]}>
          <cylinderGeometry args={[0.1, 0.085, 0.22, 12]} />
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.82} roughness={0.3} />
        </mesh>
      </group>

      {/* Recessed Cell Ceiling Light Fixture */}
      <group position={[-1.85, CELL_HEIGHT - 0.16, 0]}>
        <RBox args={[1.65, 0.14, 0.46]} radius={0.08} castShadow={false}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.68} roughness={0.45} />
        </RBox>
        <RBox args={[1.42, 0.08, 0.28]} radius={0.08} position={[0, -0.06, 0]} castShadow={false}>
          <meshStandardMaterial
            color={dimLight ? '#cbd5e1' : '#e2e8f0'}
            emissive={dimLight ? '#64748b' : '#93c5fd'}
            emissiveIntensity={dimLight ? 0.55 : 1.05}
            roughness={0.25}
          />
        </RBox>
      </group>

      {/* Front Cell Bar Wall & Steel Tracks (x = 0) */}
      {/* Bottom threshold track & top heavy header rail */}
      <RBox args={[0.32, 0.2, 5.42]} radius={0.08} position={[0, 0.1, 0]}>
        <NoiseMaterial kind="metal" color="#27303c" metalness={0.78} roughness={0.42} />
      </RBox>
      <RBox args={[0.42, 0.4, 5.5]} radius={0.09} position={[0, CELL_HEIGHT - 0.18, 0]}>
        <NoiseMaterial kind="metal" color="#2d3642" metalness={0.78} roughness={0.4} />
      </RBox>

      {/* Left Fixed Barred Panel (z = -2.55 .. -0.38) */}
      {[-2.28, -1.9, -1.52, -1.14, -0.76, -0.38].map((bz, idx) => (
        <mesh key={`fbar-${idx}`} position={[0, 2.08, bz]} castShadow>
          <cylinderGeometry args={[0.052, 0.052, 4.02, 10]} />
          <NoiseMaterial kind="metal" color="#333e4c" metalness={0.82} roughness={0.34} />
        </mesh>
      ))}
      {[1.25, 2.75].map((by, idx) => (
        <RBox key={`tie-f-${idx}`} args={[0.16, 0.16, 2.38]} radius={0.08} position={[0, by, -1.36]}>
          <NoiseMaterial kind="metal" color="#27303c" metalness={0.78} roughness={0.38} />
        </RBox>
      ))}

      {/* Right Fixed Lock-Column Jamb (z = +1.76 .. +2.55) */}
      <RBox args={[0.38, CELL_HEIGHT - 0.16, 0.82]} radius={0.09} position={[0, CELL_HEIGHT * 0.5, 2.15]}>
        <NoiseMaterial kind="concrete" color="#3b434d" repeat={[1, 2]} bumpScale={0.1} roughness={0.86} />
      </RBox>
      {/* Heavy Steel Lock Box Housing on jamb */}
      <RBox args={[0.26, 0.9, 0.36]} radius={0.08} position={[0.22, 1.98, 2.02]}>
        <NoiseMaterial kind="metal" color="#1f2937" metalness={0.8} roughness={0.36} />
      </RBox>
      <mesh position={[0.36, 2.24, 2.02]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial
          color={isOpen ? '#34d399' : '#f87171'}
          emissive={isOpen ? '#10b981' : '#ef4444'}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Sliding Barred Cell Door + Hanging Meal Tray Pass-Through Hatch */}
      <group position={[0.06, 0, doorSlideZ]}>
        {/* Outer door steel stiles & rails */}
        <RBox args={[0.2, 3.88, 0.18]} radius={0.08} position={[0, 2.08, -0.26]}>
          <NoiseMaterial kind="metal" color="#252f3b" metalness={0.8} roughness={0.36} />
        </RBox>
        <RBox args={[0.2, 3.88, 0.18]} radius={0.08} position={[0, 2.08, 1.66]}>
          <NoiseMaterial kind="metal" color="#252f3b" metalness={0.8} roughness={0.36} />
        </RBox>
        <RBox args={[0.2, 0.18, 2.08]} radius={0.08} position={[0, 0.24, 0.7]}>
          <NoiseMaterial kind="metal" color="#252f3b" metalness={0.8} roughness={0.36} />
        </RBox>
        <RBox args={[0.2, 0.2, 2.08]} radius={0.08} position={[0, 3.94, 0.7]}>
          <NoiseMaterial kind="metal" color="#252f3b" metalness={0.8} roughness={0.36} />
        </RBox>

        {/* Door vertical steel cylinder bars */}
        {[0.12, 0.5, 0.88, 1.26].map((bz, idx) => (
          <mesh key={`dbar-${idx}`} position={[0, 2.08, bz]} castShadow>
            <cylinderGeometry args={[0.052, 0.052, 3.68, 10]} />
            <NoiseMaterial kind="metal" color="#3c4756" metalness={0.84} roughness={0.32} />
          </mesh>
        ))}
        {/* Door cross tie-bars */}
        {[1.25, 2.75].map((by, idx) => (
          <RBox key={`tie-d-${idx}`} args={[0.16, 0.16, 1.98]} radius={0.08} position={[0, by, 0.7]}>
            <NoiseMaterial kind="metal" color="#252f3b" metalness={0.8} roughness={0.36} />
          </RBox>
        ))}

        {/* Hanging Metal Meal Tray mounted on exterior food-slot bracket */}
        <group position={[0.24, 1.56, 0.7]}>
          {/* Two vertical hanger straps gripping the crossbar */}
          {([-0.28, 0.28] as const).map((sz) => (
            <RBox key={`strap-${sz}`} args={[0.14, 0.34, 0.12]} radius={0.08} position={[-0.08, 0.14, sz]}>
              <NoiseMaterial kind="metal" color="#475569" metalness={0.78} roughness={0.34} />
            </RBox>
          ))}
          {/* Hanging stainless tray resting flush on bracket */}
          <RBox args={[0.42, 0.1, 0.84]} radius={0.08} position={[0.06, -0.02, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.86} roughness={0.26} />
          </RBox>
        </group>
      </group>

      {/* Cell Number Plaque mounted above door on front header */}
      <group position={[0.23, CELL_HEIGHT - 0.18, 0.7]}>
        <RBox args={[0.1, 0.34, 0.88]} radius={0.08} castShadow={false}>
          <NoiseMaterial kind="metal" color="#1e242c" metalness={0.75} roughness={0.4} />
        </RBox>
        <mesh position={[0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.8, 0.28]} />
          <meshStandardMaterial map={labelTex} roughness={0.4} metalness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

interface CagedOverheadLightProps {
  position: [number, number, number];
  ceilingY?: number;
  intensity?: number;
  color?: string;
}

const CagedOverheadLight: React.FC<CagedOverheadLightProps> = ({
  position,
  ceilingY = CEILING_Y,
  intensity = 28,
  color = '#fde68a',
}) => {
  const dropLen = Math.max(0.8, ceilingY - position[1] - 0.35);
  return (
    <group position={position}>
      {/* Ceiling mounting canopy & drop rod */}
      <mesh position={[0, dropLen + 0.28, 0]}>
        <cylinderGeometry args={[0.26, 0.18, 0.18, 12]} />
        <NoiseMaterial kind="metal" color="#27303c" metalness={0.78} roughness={0.42} />
      </mesh>
      <mesh position={[0, dropLen * 0.5 + 0.28, 0]}>
        <cylinderGeometry args={[0.05, 0.05, dropLen, 10]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.4} />
      </mesh>
      {/* Industrial conical reflector shade */}
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.72, 0.42, 16]} />
        <NoiseMaterial kind="metal" color="#2d3748" metalness={0.74} roughness={0.44} />
      </mesh>
      {/* Glowing industrial lamp bulb */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.17, 0.14, 0.34, 12]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive={color}
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>
      {/* Protective steel wire cage rings & ribs */}
      <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.025, 8, 16]} />
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.36} />
      </mesh>
      <mesh position={[0, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.025, 8, 16]} />
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.36} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((a) => (
        <mesh
          key={`cage-${a}`}
          position={[Math.cos(a) * 0.25, -0.18, Math.sin(a) * 0.25]}
        >
          <cylinderGeometry args={[0.02, 0.02, 0.34, 6]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.36} />
        </mesh>
      ))}
      {/* Tight dramatic light pool downward */}
      <pointLight
        position={[0, -0.45, 0]}
        color={color}
        intensity={intensity}
        distance={13.5}
        decay={1.9}
      />
    </group>
  );
};

interface ClerestoryWindowProps {
  position: [number, number, number];
  rotationY: number;
  width?: number;
  height?: number;
  glassColor: string;
  shaftColor: string;
  shaftLength?: number;
}

/**
 * High barred clerestory window with glowing exterior pane, rounded cylinder steel bars,
 * and a soft angled volumetric light shaft slanting down into the cell block atrium.
 */
const ClerestoryWindow: React.FC<ClerestoryWindowProps> = ({
  position,
  rotationY,
  width = 3.8,
  height = 1.45,
  glassColor,
  shaftColor,
  shaftLength = 10.2,
}) => {
  const barCount = Math.max(4, Math.round(width / 0.52));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Deep concrete/steel window surround frame */}
      <RBox args={[width + 0.44, 0.22, 0.48]} radius={0.08} position={[0, height * 0.5 + 0.08, 0.16]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#2d343e" roughness={0.84} />
      </RBox>
      <RBox args={[width + 0.44, 0.24, 0.54]} radius={0.08} position={[0, -height * 0.5 - 0.08, 0.18]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#2d343e" roughness={0.84} />
      </RBox>
      {([-1, 1] as const).map((side) => (
        <RBox
          key={`jamb-${side}`}
          args={[0.24, height + 0.28, 0.48]}
          radius={0.08}
          position={[side * (width * 0.5 + 0.1), 0, 0.16]}
          castShadow={false}
        >
          <NoiseMaterial kind="concrete" color="#2d343e" roughness={0.84} />
        </RBox>
      ))}
      {/* Glowing moonlit/overcast frosted clerestory pane (proud of concrete wall face) */}
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color={glassColor}
          emissive={glassColor}
          emissiveIntensity={1.45}
          toneMapped={false}
        />
      </mesh>
      {/* Rounded steel security bars */}
      {Array.from({length: barCount}).map((_, i) => {
        const bx = -width * 0.5 + ((i + 0.5) / barCount) * width;
        return (
          <mesh key={`cbar-${i}`} position={[bx, 0, 0.17]}>
            <cylinderGeometry args={[0.042, 0.042, height + 0.08, 8]} />
            <NoiseMaterial kind="metal" color="#111827" metalness={0.85} roughness={0.35} />
          </mesh>
        );
      })}
      {/* Horizontal steel mullion bar */}
      <mesh position={[0, 0, 0.18]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.036, width + 0.08, 8]} />
        <NoiseMaterial kind="metal" color="#111827" metalness={0.85} roughness={0.35} />
      </mesh>

      {/* Moody angled volumetric light shaft slanting inward & downward across the walkway */}
      <mesh
        position={[0, -shaftLength * 0.36, shaftLength * 0.34]}
        rotation={[-Math.PI * 0.24, 0, 0]}
      >
        <coneGeometry args={[width * 0.82, shaftLength, 4, 1, true]} />
        <meshBasicMaterial
          color={shaftColor}
          transparent
          opacity={0.075}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

interface SteelRailingRunProps {
  length: number;
  position: [number, number, number];
  rotationY?: number;
}

const SteelRailingRun: React.FC<SteelRailingRunProps> = ({
  length,
  position,
  rotationY = 0,
}) => {
  const postCount = Math.max(2, Math.round(length / 1.9) + 1);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Top tubular handrail */}
      <mesh position={[0, 1.54, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, length, 10]} />
        <NoiseMaterial kind="metal" color="#526071" metalness={0.8} roughness={0.34} />
      </mesh>
      {/* Mid tubular rail */}
      <mesh position={[0, 0.82, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, length, 8]} />
        <NoiseMaterial kind="metal" color="#3e4b5b" metalness={0.78} roughness={0.38} />
      </mesh>
      {/* Rounded kickplate bar along deck edge */}
      <RBox args={[length, 0.18, 0.16]} radius={0.08} position={[0, 0.09, 0]}>
        <NoiseMaterial kind="metal" color="#2d3748" metalness={0.74} roughness={0.44} />
      </RBox>
      {/* Vertical stanchion posts */}
      {Array.from({length: postCount}).map((_, i) => {
        const px = -length * 0.5 + (i / (postCount - 1)) * length;
        return (
          <mesh key={`stanch-${i}`} position={[px, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 1.56, 8]} />
            <NoiseMaterial kind="metal" color="#3e4b5b" metalness={0.78} roughness={0.38} />
          </mesh>
        );
      })}
    </group>
  );
};

export interface PrisonCellBlockProps {
  /** Signage title mounted over the far steel bulkhead door */
  blockLabel?: string;
  /** Bulkhead door lock status indicator color */
  doorStatus?: 'locked' | 'warning' | 'unlocked';
  /** Emergency red alert lighting wash */
  alertMode?: boolean;
  /** Optional cell index (0..15) whose sliding barred door is open */
  openCellIndex?: number;
  /** Clerestory exterior sky mood */
  timeOfDay?: 'night' | 'sunset' | 'day';
}

/**
 * Reusable 3D Prison Cell Block Interior (`src/locations/PrisonCellBlock.tsx`).
 *
 * Spatial layout:
 * - Ground floor walkway (`y = 0`), clear central width `x = -4.4..+4.4` (`12.4` between cell bars at `x = +-6.2`).
 * - Two tiers of 4 barred cells on each side (`16` cells total) with bunk beds, combo sink/toilet units,
 *   hanging meal trays, sliding barred doors, and cell number plaques.
 * - Cantilevered upper steel catwalks at `y = 4.70` with far cross-bridge over the bulkhead door
 *   and grounded 14-step steel access staircase rising from `(3.68, 0, -6.0)` to `(3.68, 4.70, -13.4)`.
 * - Heavy steel bulkhead door at `(0, 0, -16.5)` with locking wheel, keypad, plaque, and glowing status beacon.
 * - High barred clerestory windows above both cell tiers and the bulkhead wall casting moody diagonal shafts.
 */
export const PrisonCellBlock: React.FC<PrisonCellBlockProps> = ({
  blockLabel = 'CELL BLOCK C',
  doorStatus = 'locked',
  alertMode = false,
  openCellIndex = -1,
  timeOfDay = 'night',
}) => {
  const frame = useCurrentFrame();
  const effectiveStatus = alertMode && doorStatus === 'locked' ? 'warning' : doorStatus;

  const statusColor =
    effectiveStatus === 'unlocked'
      ? '#10b981'
      : effectiveStatus === 'warning'
        ? '#f59e0b'
        : '#ef4444';
  const pulse =
    alertMode || effectiveStatus === 'warning'
      ? 1.5 + Math.abs(Math.sin(frame * 0.22)) * 2.2
      : 1.4 + Math.sin(frame * 0.08) * 0.25;

  const windowGlassColor =
    timeOfDay === 'sunset' ? '#fdba74' : timeOfDay === 'day' ? '#bae6fd' : '#7dd3fc';
  const shaftColor =
    timeOfDay === 'sunset' ? '#fb923c' : timeOfDay === 'day' ? '#e0f2fe' : '#60a5fa';

  const safetyStripeTex = useMemo(() => makeSafetyStripeTexture(), []);
  const bulkheadSignTex = useMemo(
    () => makeBulkheadSignTexture(blockLabel, effectiveStatus),
    [blockLabel, effectiveStatus],
  );
  const cellLabels = useMemo(() => {
    const names = [
      'C-101', 'C-102', 'C-103', 'C-104',
      'C-105', 'C-106', 'C-107', 'C-108',
      'C-201', 'C-202', 'C-203', 'C-204',
      'C-205', 'C-206', 'C-207', 'C-208',
    ];
    return names.map((n) => makeCellNumberTexture(n));
  }, []);

  useEffect(() => () => safetyStripeTex.dispose(), [safetyStripeTex]);
  useEffect(() => () => bulkheadSignTex.dispose(), [bulkheadSignTex]);
  useEffect(
    () => () => {
      for (const tex of cellLabels) tex.dispose();
    },
    [cellLabels],
  );

  // Access staircase geometry math (14 steps from y=0, z=-6.0 up to cross-bridge y=4.70, z=-13.4)
  const stairSteps = 14;
  const stairRunZ = 7.4;
  const stairRiseY = TIER_2_FLOOR_Y;
  const stairLen = Math.hypot(stairRunZ, stairRiseY);
  const stairAngle = Math.atan2(stairRiseY, stairRunZ);
  const stairCenterX = 3.68;

  return (
    <group>
      <RobloxSkybox mode={timeOfDay} />
      <fog attach="fog" args={[alertMode ? '#140c10' : '#0f1620', 18, 52]} />

      {/* Dramatic cool-vs-warm interior prison atmosphere */}
      <ambientLight
        intensity={alertMode ? 0.24 : 0.3}
        color={alertMode ? '#fca5a5' : '#8da2be'}
      />
      <hemisphereLight
        args={[
          timeOfDay === 'sunset' ? '#fdba74' : '#7ea8d8',
          '#1b222c',
          0.42,
        ]}
      />
      <directionalLight
        position={[5.5, 11.2, 4.5]}
        intensity={alertMode ? 0.72 : 0.95}
        color={timeOfDay === 'sunset' ? '#fed7aa' : '#dbeafe'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={16}
        shadow-camera-bottom={-18}
      />

      {/* Bulkhead status beacon pool illuminating the far door & cross-catwalk */}
      <pointLight
        position={[0, 4.0, -15.4]}
        color={statusColor}
        intensity={alertMode ? 18 : 11}
        distance={14}
        decay={1.6}
      />

      {/* Subtle cool bounce down the upper clerestory atrium */}
      <pointLight
        position={[-2.5, 9.6, -5.0]}
        color={shaftColor}
        intensity={7.5}
        distance={22}
        decay={1.5}
      />
      <pointLight
        position={[2.5, 9.6, 4.0]}
        color={shaftColor}
        intensity={7.5}
        distance={22}
        decay={1.5}
      />

      {/* Central Weathered Concrete Floor (y = 0) */}
      <RBox args={[21.4, 0.5, 31.0]} radius={0.1} position={[0, -0.25, -2.0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#47505c" repeat={[10, 14]} bumpScale={0.13} roughness={0.86} />
      </RBox>
      {/* Subtle worn darker central runner concrete slab (flush y = 0.01) */}
      <RBox args={[8.4, 0.02, 28.4]} radius={0.08} position={[0, 0.008, -1.8]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#3c444f" repeat={[4, 12]} bumpScale={0.1} roughness={0.82} />
      </RBox>

      {/* Painted Industrial Safety Stripes along both walkway edges */}
      {([-4.35, 4.35] as const).map((sx) => (
        <mesh
          key={`stripe-${sx}`}
          position={[sx, 0.019, -1.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[0.34, 27.6]} />
          <meshStandardMaterial map={safetyStripeTex} roughness={0.78} metalness={0.05} />
        </mesh>
      ))}
      {/* Hazard threshold stripe across bulkhead apron */}
      <mesh
        position={[0, 0.019, -14.7]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        receiveShadow
      >
        <planeGeometry args={[0.36, 8.8]} />
        <meshStandardMaterial map={safetyStripeTex} roughness={0.78} metalness={0.05} />
      </mesh>

      {/* Raised Concrete Floor Drain Grates tucked beside pilasters */}
      {[-7.6, 3.6].map((dz) => (
        <React.Fragment key={`drain-row-${dz}`}>
          {([-5.15, 5.15] as const).map((dx) => (
            <group key={`drain-${dx}-${dz}`} position={[dx, 0, dz]}>
              <RBox args={[0.92, 0.04, 0.92]} radius={0.08} position={[0, 0.01, 0]} castShadow={false}>
                <NoiseMaterial kind="metal" color="#222933" metalness={0.78} roughness={0.48} />
              </RBox>
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* Two-Tier Rows of Recessed Barred Cells (16 cells total) */}
      {BAY_Z_CENTERS.map((bz, bi) => (
        <React.Fragment key={`bay-pair-${bi}`}>
          {/* Left Tier 1 (indices 0..3) */}
          <CellBay
            position={[-CELL_BAR_X, 0, bz]}
            rotationY={0}
            labelTex={cellLabels[bi]}
            isOpen={openCellIndex === bi}
            dimLight={bi % 2 === 1}
          />
          {/* Right Tier 1 (indices 4..7) */}
          <CellBay
            position={[CELL_BAR_X, 0, bz]}
            rotationY={Math.PI}
            labelTex={cellLabels[4 + bi]}
            isOpen={openCellIndex === 4 + bi}
            dimLight={bi % 2 === 0}
          />
          {/* Left Tier 2 (indices 8..11) */}
          <CellBay
            position={[-CELL_BAR_X, TIER_2_FLOOR_Y, bz]}
            rotationY={0}
            labelTex={cellLabels[8 + bi]}
            isOpen={openCellIndex === 8 + bi}
            dimLight={bi % 2 === 0}
          />
          {/* Right Tier 2 (indices 12..15) */}
          <CellBay
            position={[CELL_BAR_X, TIER_2_FLOOR_Y, bz]}
            rotationY={Math.PI}
            labelTex={cellLabels[12 + bi]}
            isOpen={openCellIndex === 12 + bi}
            dimLight={bi % 2 === 1}
          />
        </React.Fragment>
      ))}

      {/* Structural Concrete Pilasters between bays + Tier-2 Cell Roof Caps */}
      {([-1, 1] as const).map((side) => (
        <group key={`struct-side-${side}`}>
          {/* Concrete floor-to-tier-cap outer envelope behind cell corners */}
          <RBox
            args={[0.55, 9.5, 29.8]}
            radius={0.1}
            position={[side * (CELL_BACK_X + 0.15), 4.75, -1.9]}
            castShadow={false}
          >
            <NoiseMaterial kind="concrete" color="#3e4651" repeat={[12, 4]} bumpScale={0.12} roughness={0.88} />
          </RBox>
          {/* Tier-1 / Tier-2 concrete floor divider slab inside cell row */}
          <RBox
            args={[4.1, 0.38, 22.8]}
            radius={0.09}
            position={[side * 8.15, TIER_2_FLOOR_Y - 0.19, -2.0]}
          >
            <NoiseMaterial kind="concrete" color="#39414b" repeat={[2, 10]} bumpScale={0.1} roughness={0.86} />
          </RBox>
          {/* Tier-2 cell solid roof slab sealing cell tops cleanly */}
          <RBox
            args={[4.2, 0.38, 23.2]}
            radius={0.09}
            position={[side * 8.2, TIER_2_FLOOR_Y + CELL_HEIGHT + 0.19, -2.0]}
          >
            <NoiseMaterial kind="concrete" color="#363d47" repeat={[2, 10]} bumpScale={0.1} roughness={0.88} />
          </RBox>

          {/* Heavy vertical concrete pilasters & shared full-height cell divider walls */}
          {PILASTER_Z.map((pz, pi) => (
            <group key={`pil-${side}-${pi}`}>
              <RBox
                args={[4.1, 9.35, 0.42]}
                radius={0.09}
                position={[side * 8.15, 4.675, pz]}
              >
                <NoiseMaterial kind="concrete" color="#454d58" repeat={[2, 4]} bumpScale={0.12} roughness={0.88} />
              </RBox>
              <RBox
                args={[0.62, 9.35, 0.62]}
                radius={0.09}
                position={[side * (CELL_BAR_X + 0.04), 4.675, pz]}
              >
                <NoiseMaterial kind="concrete" color="#4a5360" repeat={[1, 4]} bumpScale={0.11} roughness={0.85} />
              </RBox>
              {/* Steel support column beneath cantilevered catwalk outer edge */}
              <mesh position={[side * (CATWALK_INNER_X + 0.1), TIER_2_FLOOR_Y * 0.5 - 0.12, pz]} castShadow>
                <cylinderGeometry args={[0.11, 0.13, TIER_2_FLOOR_Y - 0.24, 12]} />
                <NoiseMaterial kind="metal" color="#2d3643" metalness={0.78} roughness={0.42} />
              </mesh>
              {/* Angled steel knee brace supporting catwalk deck */}
              <RBox
                args={[1.7, 0.18, 0.2]}
                radius={0.08}
                position={[side * 5.25, TIER_2_FLOOR_Y - 0.62, pz]}
                rotation={[0, 0, side * 0.42]}
              >
                <NoiseMaterial kind="metal" color="#2b3440" metalness={0.76} roughness={0.42} />
              </RBox>
              {/* Floor base flange plate around catwalk column */}
              <mesh position={[side * (CATWALK_INNER_X + 0.1), 0.05, pz]}>
                <cylinderGeometry args={[0.26, 0.28, 0.1, 12]} />
                <NoiseMaterial kind="metal" color="#1f2730" metalness={0.8} roughness={0.4} />
              </mesh>
              {/* Vertical wall conduit pipe fastened along every pilaster */}
              <mesh position={[side * (CELL_BAR_X - 0.34), 5.2, pz + 0.18]}>
                <cylinderGeometry args={[0.045, 0.045, 9.6, 8]} />
                <NoiseMaterial kind="metal" color="#526071" metalness={0.78} roughness={0.36} />
              </mesh>
            </group>
          ))}

          {/* Upper Steel Catwalk Deck (top y = 4.70, flush with Tier-2 cell floors) */}
          <RBox
            args={[1.95, 0.28, 22.8]}
            radius={0.08}
            position={[side * 5.32, TIER_2_FLOOR_Y - 0.14, -2.0]}
          >
            <NoiseMaterial kind="metal" color="#353f4d" repeat={[2, 12]} metalness={0.72} roughness={0.46} bumpScale={0.1} />
          </RBox>
          {/* Steel fascia beam along catwalk outer edge */}
          <RBox
            args={[0.2, 0.34, 22.8]}
            radius={0.08}
            position={[side * (CATWALK_INNER_X + 0.02), TIER_2_FLOOR_Y - 0.17, -2.0]}
          >
            <NoiseMaterial kind="metal" color="#232b36" metalness={0.8} roughness={0.4} />
          </RBox>
          {/* Catwalk Safety Railing */}
          <SteelRailingRun
            length={22.6}
            position={[side * (CATWALK_INNER_X + 0.08), TIER_2_FLOOR_Y, -2.0]}
            rotationY={Math.PI / 2}
          />

          {/* Horizontal Galvanized Wall Conduit Pipe Bundles along both tiers */}
          {[4.28, 9.18].map((py, pi) => (
            <React.Fragment key={`cond-${side}-${pi}`}>
              <mesh
                position={[side * (CELL_BAR_X - 0.32), py, -2.0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.075, 0.075, 29.0, 10]} />
                <NoiseMaterial kind="metal" color="#5c6a7d" metalness={0.78} roughness={0.36} />
              </mesh>
              <mesh
                position={[side * (CELL_BAR_X - 0.32), py - 0.22, -2.0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.052, 0.052, 29.0, 8]} />
                <NoiseMaterial kind="metal" color={pi === 0 ? '#7f1d1d' : '#475569'} metalness={0.68} roughness={0.4} />
              </mesh>
              {/* Pipe junction boxes */}
              {[-10.4, -4.8, 0.8, 6.4].map((jz) => (
                <RBox
                  key={`jbox-${jz}`}
                  args={[0.18, 0.34, 0.28]}
                  radius={0.08}
                  position={[side * (CELL_BAR_X - 0.32), py - 0.1, jz]}
                  castShadow={false}
                >
                  <NoiseMaterial kind="metal" color="#2d3642" metalness={0.76} roughness={0.42} />
                </RBox>
              ))}
            </React.Fragment>
          ))}

          {/* Upper Nave Clerestory Walls rising directly above cell bar line for unobstructed sightlines */}
          <RBox
            args={[0.56, 2.55, 29.8]}
            radius={0.09}
            position={[side * CLERESTORY_WALL_X, 10.45, -1.9]}
            castShadow={false}
          >
            <NoiseMaterial kind="concrete" color="#3c444f" repeat={[12, 1.5]} bumpScale={0.11} roughness={0.86} />
          </RBox>

          {/* High Barred Clerestory Windows casting moody shafts */}
          {BAY_Z_CENTERS.map((wz, wi) => (
            <ClerestoryWindow
              key={`cwin-${side}-${wi}`}
              position={[side * (CLERESTORY_WALL_X - 0.28), 10.22, wz]}
              rotationY={side < 0 ? Math.PI / 2 : -Math.PI / 2}
              width={3.8}
              height={1.45}
              glassColor={windowGlassColor}
              shaftColor={shaftColor}
              shaftLength={11.0}
            />
          ))}

          {/* Far-end Side Wing Concrete Walls framing the Bulkhead Alcove */}
          <RBox
            args={[0.55, 9.5, 4.0]}
            radius={0.09}
            position={[side * CELL_BAR_X, 4.75, -14.9]}
          >
            <NoiseMaterial kind="concrete" color="#414a55" repeat={[2, 4]} bumpScale={0.12} roughness={0.88} />
          </RBox>
          {/* Near-end Side Wing Concrete Walls closing front corridor cleanly */}
          <RBox
            args={[0.55, 9.5, 3.8]}
            radius={0.09}
            position={[side * CELL_BAR_X, 4.75, 11.0]}
          >
            <NoiseMaterial kind="concrete" color="#414a55" repeat={[2, 4]} bumpScale={0.12} roughness={0.88} />
          </RBox>
        </group>
      ))}

      {/* Far-End Cross-Catwalk Bridge spanning above the Bulkhead Door (z = -15.6..-13.4) */}
      <group position={[0, TIER_2_FLOOR_Y, -14.5]}>
        <RBox args={[12.5, 0.28, 2.2]} radius={0.08} position={[0, -0.14, 0]}>
          <NoiseMaterial kind="metal" color="#353f4d" repeat={[6, 2]} metalness={0.74} roughness={0.44} />
        </RBox>
        <RBox args={[12.5, 0.34, 0.2]} radius={0.08} position={[0, -0.17, 1.06]}>
          <NoiseMaterial kind="metal" color="#232b36" metalness={0.8} roughness={0.4} />
        </RBox>
        {/* Cross-bridge front safety railing with clean opening x = +3.02..+4.34 for staircase landing */}
        <SteelRailingRun length={7.36} position={[-0.7, 0, 1.02]} />
      </group>

      {/* Grounded 14-Step Steel Access Staircase rising to the far Cross-Catwalk Bridge */}
      <group>
        {/* Twin sloped steel stringer beams */}
        {([stairCenterX - 0.64, stairCenterX + 0.64] as const).map((sx, idx) => (
          <RBox
            key={`str-${idx}`}
            args={[0.16, 0.34, stairLen]}
            radius={0.08}
            position={[sx, stairRiseY * 0.5 - 0.08, -9.7]}
            rotation={[stairAngle, 0, 0]}
          >
            <NoiseMaterial kind="metal" color="#27303c" metalness={0.78} roughness={0.42} />
          </RBox>
        ))}
        {/* Mid-span vertical steel support legs grounded flush at y = 0 */}
        {([stairCenterX - 0.64, stairCenterX + 0.64] as const).map((sx, idx) => (
          <mesh key={`sleg-${idx}`} position={[sx, 1.12, -9.7]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 2.24, 10]} />
            <NoiseMaterial kind="metal" color="#27303c" metalness={0.8} roughness={0.4} />
          </mesh>
        ))}
        {/* 14 rounded industrial steel tread plates */}
        {Array.from({length: stairSteps}).map((_, i) => {
          const t = (i + 0.5) / stairSteps;
          const stepTopY = ((i + 1) / stairSteps) * stairRiseY;
          const stepZ = -6.0 - t * stairRunZ;
          return (
            <RBox
              key={`tread-${i}`}
              args={[1.22, 0.12, 0.58]}
              radius={0.08}
              position={[stairCenterX, stepTopY - 0.06, stepZ]}
            >
              <NoiseMaterial kind="metal" color="#475569" metalness={0.72} roughness={0.46} />
            </RBox>
          );
        })}
        {/* Sloped twin cylindrical handrails & stanchions */}
        {([stairCenterX - 0.64, stairCenterX + 0.64] as const).map((sx, sideIdx) => (
          <group key={`hr-${sideIdx}`}>
            <mesh
              position={[sx, stairRiseY * 0.5 + 1.48, -9.7]}
              rotation={[stairAngle + Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.048, 0.048, stairLen + 0.1, 8]} />
              <NoiseMaterial kind="metal" color="#64748b" metalness={0.82} roughness={0.32} />
            </mesh>
            {[0, 0.33, 0.66, 1.0].map((t, pi) => (
              <mesh
                key={`spost-${pi}`}
                position={[sx, t * stairRiseY + 0.72, -6.0 - t * stairRunZ]}
              >
                <cylinderGeometry args={[0.04, 0.04, 1.54, 8]} />
                <NoiseMaterial kind="metal" color="#3e4b5b" metalness={0.78} roughness={0.38} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Far End Reinforced Concrete Bulkhead Wall (z = -16.7) */}
      <RBox args={[14.0, CEILING_Y + 0.4, 0.8]} radius={0.1} position={[0, CEILING_Y * 0.5, -16.9]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#3d4550" repeat={[6, 5]} bumpScale={0.12} roughness={0.88} />
      </RBox>

      {/* Heavy Steel Bulkhead Door centered at (0, 0, -16.35) */}
      <group position={[0, 0, -16.35]}>
        {/* Heavy concrete blast surround */}
        <RBox args={[0.72, 4.45, 0.68]} radius={0.09} position={[-2.52, 2.225, 0]}>
          <NoiseMaterial kind="concrete" color="#525c69" repeat={[1, 2]} bumpScale={0.1} />
        </RBox>
        <RBox args={[0.72, 4.45, 0.68]} radius={0.09} position={[2.52, 2.225, 0]}>
          <NoiseMaterial kind="concrete" color="#525c69" repeat={[1, 2]} bumpScale={0.1} />
        </RBox>
        <RBox args={[5.76, 0.62, 0.74]} radius={0.09} position={[0, 4.24, 0]}>
          <NoiseMaterial kind="concrete" color="#525c69" repeat={[3, 1]} bumpScale={0.1} />
        </RBox>
        {/* Steel threshold sill */}
        <RBox args={[4.48, 0.14, 0.72]} radius={0.08} position={[0, 0.05, 0.08]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#27303c" metalness={0.8} roughness={0.38} />
        </RBox>

        {/* Main heavy riveted steel door leaf */}
        <RBox args={[4.38, 3.98, 0.36]} radius={0.12} position={[0, 2.04, -0.02]}>
          <NoiseMaterial kind="metal" color="#2c3643" repeat={[2, 2]} metalness={0.82} roughness={0.36} bumpScale={0.08} />
        </RBox>
        {/* Horizontal armored reinforcement ribs */}
        {[0.72, 1.98, 3.3].map((ry, ri) => (
          <RBox key={`brib-${ri}`} args={[4.12, 0.24, 0.44]} radius={0.08} position={[0, ry, 0.02]}>
            <NoiseMaterial kind="metal" color="#1e2631" metalness={0.84} roughness={0.34} />
          </RBox>
        ))}
        {/* Central vertical steel seam strip */}
        <RBox args={[0.24, 3.82, 0.44]} radius={0.08} position={[0, 2.04, 0.02]}>
          <NoiseMaterial kind="metal" color="#1b222c" metalness={0.85} roughness={0.34} />
        </RBox>

        {/* Reinforced glass viewport slit with protective bar */}
        <RBox args={[1.05, 0.68, 0.42]} radius={0.08} position={[-0.95, 2.86, 0.02]}>
          <NoiseMaterial kind="metal" color="#161d26" metalness={0.85} roughness={0.34} />
        </RBox>
        <mesh position={[-0.95, 2.86, 0.24]}>
          <planeGeometry args={[0.82, 0.42]} />
          <meshStandardMaterial
            color={statusColor}
            emissive={statusColor}
            emissiveIntensity={0.42}
            roughness={0.22}
          />
        </mesh>

        {/* Bulkhead Steel Locking Wheel */}
        <group position={[1.05, 2.04, 0.34]}>
          <mesh>
            <torusGeometry args={[0.42, 0.06, 10, 22]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.2, 12]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.84} roughness={0.3} />
          </mesh>
          {[0, Math.PI / 2].map((ang) => (
            <mesh key={`sp-${ang}`} rotation={[0, 0, ang]}>
              <cylinderGeometry args={[0.04, 0.04, 0.82, 8]} />
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.74} roughness={0.34} />
            </mesh>
          ))}
        </group>

        {/* Wall-Mounted Glowing Security Status Light & Housing above bulkhead */}
        <group position={[0, 4.92, 0.34]}>
          <RBox args={[0.72, 0.46, 0.32]} radius={0.08} castShadow={false}>
            <NoiseMaterial kind="metal" color="#1e242c" metalness={0.8} roughness={0.38} />
          </RBox>
          <mesh position={[0, 0, 0.18]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial
              color={statusColor}
              emissive={statusColor}
              emissiveIntensity={pulse}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Security Keypad Reader on right concrete jamb */}
        <group position={[2.52, 2.05, 0.38]}>
          <RBox args={[0.32, 0.56, 0.14]} radius={0.08} castShadow={false}>
            <NoiseMaterial kind="metal" color="#111827" metalness={0.72} roughness={0.36} />
          </RBox>
          <mesh position={[0, 0.16, 0.08]}>
            <planeGeometry args={[0.18, 0.12]} />
            <meshStandardMaterial
              color={statusColor}
              emissive={statusColor}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* 'CELL BLOCK C' Plaque cleanly framed between catwalk railing & clerestory transom */}
        <group position={[0, 7.32, -0.04]}>
          <RBox args={[4.45, 1.15, 0.18]} radius={0.08} castShadow={false}>
            <NoiseMaterial kind="metal" color="#1b212b" metalness={0.76} roughness={0.4} />
          </RBox>
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[4.2, 1.0]} />
            <meshStandardMaterial map={bulkheadSignTex} roughness={0.42} metalness={0.22} />
          </mesh>
        </group>
      </group>

      {/* High Barred Clerestory Transom Window centered above Bulkhead Door */}
      <ClerestoryWindow
        position={[0, 9.32, -16.5]}
        rotationY={0}
        width={6.8}
        height={1.75}
        glassColor={windowGlassColor}
        shaftColor={shaftColor}
        shaftLength={12.0}
      />

      {/* Far-Wall Industrial Vertical Conduit Pipes flanking the Bulkhead */}
      {([-4.6, -4.15, 4.15, 4.6] as const).map((px, pi) => (
        <mesh key={`fpipe-${pi}`} position={[px, 5.6, -16.32]}>
          <cylinderGeometry args={[pi % 2 === 0 ? 0.085 : 0.058, pi % 2 === 0 ? 0.085 : 0.058, 11.2, 10]} />
          <NoiseMaterial kind="metal" color={pi === 1 || pi === 2 ? '#7f1d1d' : '#526071'} metalness={0.74} roughness={0.38} />
        </mesh>
      ))}

      {/* Near-End Concrete Wall (z = +12.7) so reverse angles stay fully enclosed */}
      <RBox args={[14.0, CEILING_Y + 0.4, 0.8]} radius={0.1} position={[0, CEILING_Y * 0.5, 12.9]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#3d4550" repeat={[6, 5]} bumpScale={0.12} roughness={0.88} />
      </RBox>
      <RBox args={[4.2, 4.0, 0.34]} radius={0.1} position={[0, 2.0, 12.42]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#2b3440" metalness={0.8} roughness={0.38} />
      </RBox>
      <ClerestoryWindow
        position={[0, 9.32, 12.5]}
        rotationY={Math.PI}
        width={6.4}
        height={1.6}
        glassColor={windowGlassColor}
        shaftColor={shaftColor}
        shaftLength={10.5}
      />

      {/* Vaulted Reinforced Concrete Ceiling & Heavy Overhead Roof Trusses (y = 11.6) */}
      <RBox args={[14.0, 0.55, 30.8]} radius={0.1} position={[0, CEILING_Y + 0.25, -1.9]} castShadow={false} receiveShadow={false}>
        <NoiseMaterial kind="concrete" color="#2b313a" repeat={[6, 12]} bumpScale={0.1} roughness={0.9} />
      </RBox>
      {PILASTER_Z.map((tz, ti) => (
        <RBox key={`truss-${ti}`} args={[13.0, 0.62, 0.52]} radius={0.09} position={[0, CEILING_Y - 0.32, tz]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#1f2732" metalness={0.76} roughness={0.44} />
        </RBox>
      ))}
      {/* Overhead Longitudinal Steel Vent Ducts along ceiling edges */}
      {([-4.8, 4.8] as const).map((dx) => (
        <mesh key={`cduct-${dx}`} position={[dx, CEILING_Y - 0.62, -1.9]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 29.2, 12]} />
          <NoiseMaterial kind="metal" color="#3c4654" metalness={0.74} roughness={0.4} />
        </mesh>
      ))}

      {/* Caged Industrial Overhead Lights casting dramatic shadow pools down the central walkway */}
      {[-11.2, -5.2, 0.8, 6.8].map((lz, li) => (
        <CagedOverheadLight
          key={`clight-${li}`}
          position={[0, 8.92, lz]}
          ceilingY={CEILING_Y}
          intensity={alertMode ? 18 : li === 1 || li === 2 ? 30 : 22}
          color={alertMode ? '#fca5a5' : '#fde68a'}
        />
      ))}
    </group>
  );
};

export default PrisonCellBlock;
