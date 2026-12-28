import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';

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
    const safeRadius = Math.max(0.08, radius);
    const r = Math.min(safeRadius, args[0] * 0.42, args[1] * 0.42, args[2] * 0.42);
    return new RoundedBoxGeometry(args[0], args[1], args[2], Math.max(4, segments), r);
  }, [args[0], args[1], args[2], radius, segments]);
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

export interface PenthouseRooftopProps {
  mood?: 'sunset' | 'night' | 'day';
}

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  col: string;
  tier?: boolean;
  spire?: boolean;
  seed: number;
}

const SKYLINE_BUILDINGS: BuildingSpec[] = [
  {x: -36, z: -20, w: 7.5, h: 24, d: 7.5, col: '#1f2538', tier: true, seed: 1},
  {x: -28, z: -30, w: 8.2, h: 32, d: 7.8, col: '#262b42', spire: true, seed: 2},
  {x: -20, z: -34, w: 6.4, h: 22, d: 6.4, col: '#1d2436', seed: 3},
  {x: -12, z: -38, w: 7.8, h: 38, d: 7.4, col: '#2b2f47', tier: true, spire: true, seed: 4},
  {x: -3, z: -35, w: 6.6, h: 27, d: 6.2, col: '#22283d', seed: 5},
  {x: 6, z: -40, w: 8.4, h: 42, d: 7.6, col: '#282c45', tier: true, spire: true, seed: 6},
  {x: 15, z: -33, w: 7.0, h: 25, d: 6.8, col: '#20263a', seed: 7},
  {x: 24, z: -30, w: 8.0, h: 35, d: 7.4, col: '#2d314a', tier: true, seed: 8},
  {x: 33, z: -24, w: 7.2, h: 29, d: 7.0, col: '#22293e', spire: true, seed: 9},
  {x: 36, z: -12, w: 6.8, h: 23, d: 6.8, col: '#1f2438', seed: 10},
  {x: -37, z: -8, w: 6.5, h: 20, d: 6.5, col: '#23283d', seed: 11},
];

const PottedPalm: React.FC<{
  position: [number, number, number];
  scale?: number;
  planterColor?: string;
}> = ({position, scale = 1, planterColor = '#3f3a36'}) => {
  const frondAngles = [0, 1.05, 2.1, 3.15, 4.2, 5.25];
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Tapered rounded planter box */}
      <RBox args={[1.55, 1.15, 1.55]} radius={0.14} segments={4} position={[0, 0.575, 0]}>
        <NoiseMaterial kind="stucco" color={planterColor} roughness={0.78} repeat={[2, 2]} />
      </RBox>
      <RBox args={[1.7, 0.22, 1.7]} radius={0.09} segments={4} position={[0, 1.18, 0]}>
        <NoiseMaterial kind="concrete" color="#645e58" roughness={0.72} repeat={[2, 1]} />
      </RBox>
      {/* Soil bed */}
      <mesh position={[0, 1.24, 0]} receiveShadow>
        <cylinderGeometry args={[0.66, 0.68, 0.16, 14]} />
        <NoiseMaterial kind="bark" color="#3c2a1e" roughness={0.94} />
      </mesh>
      {/* Segmented curved palm trunk */}
      <mesh position={[0, 2.05, 0]} rotation={[0.04, 0, -0.04]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.75, 12]} />
        <NoiseMaterial kind="bark" color="#6b4a32" roughness={0.88} />
      </mesh>
      <mesh position={[-0.08, 3.35, 0.05]} rotation={[0.08, 0, 0.06]} castShadow>
        <cylinderGeometry args={[0.11, 0.15, 1.25, 12]} />
        <NoiseMaterial kind="bark" color="#755238" roughness={0.88} />
      </mesh>
      {/* Rounded lush palm crown & fronds */}
      <group position={[-0.12, 3.92, 0.08]}>
        <mesh castShadow>
          <sphereGeometry args={[0.38, 12, 10]} />
          <NoiseMaterial kind="foliage" color="#2e6f40" roughness={0.82} />
        </mesh>
        {frondAngles.map((ang, idx) => (
          <group key={idx} rotation={[0, ang, 0]}>
            <mesh position={[0.65, 0.12, 0]} rotation={[0, 0, -0.32]} scale={[1.45, 0.26, 0.62]} castShadow>
              <sphereGeometry args={[0.42, 12, 10]} />
              <NoiseMaterial kind="foliage" color={idx % 2 === 0 ? '#2f7a44' : '#3e9152'} roughness={0.8} />
            </mesh>
            <mesh position={[1.18, -0.18, 0]} rotation={[0, 0, -0.78]} scale={[1.15, 0.2, 0.45]} castShadow>
              <sphereGeometry args={[0.36, 10, 8]} />
              <NoiseMaterial kind="foliage" color={idx % 2 === 0 ? '#3a8c50' : '#4a9e5c'} roughness={0.82} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * Luxury Penthouse Rooftop Terrace (`src/locations/PenthouseRooftop.tsx`).
 *
 * Features:
 * - Textured stone tile deck (exact floor surface at y = 0) with clear center stage
 *   for characters (~2.96 units tall)
 * - Glass and brushed-metal perimeter railings
 * - Illuminated infinity pool strip along the right edge
 * - Layered sectional lounge sofas with throw pillows & low coffee table
 * - Animated glowing fire-pit centerpiece
 * - Slatted cedar pergola canopy with warm draped overhead string lights
 * - Bar counter with stools and backlit bottle shelf
 * - Potted rounded palms & architectural planters
 * - Back rooftop skylight & louvered HVAC condenser unit
 * - Continuous distant stylized city skyline silhouettes with lit windows & aviation beacons
 *
 * Recommended CameraBounds (for `clampCameraShot` in `src/camera/shotSystem.ts`):
 * ```ts
 * export const PENTHOUSE_ROOFTOP_BOUNDS: CameraBounds = {
 *   minX: -10.5,
 *   maxX: 10.5,
 *   minY: 1.0,
 *   maxY: 11.5,
 *   minZ: -9.8,
 *   maxZ: 9.2,
 * };
 * ```
 */
export const PenthouseRooftop: React.FC<PenthouseRooftopProps> = ({mood = 'sunset'}) => {
  const frame = useCurrentFrame();
  const isNight = mood === 'night';
  const isDay = mood === 'day';

  // Subtle deterministic animation for fire-pit, pool shimmer, and distant beacons
  const flicker = 1 + Math.sin(frame * 0.42) * 0.14 + Math.cos(frame * 0.71) * 0.08;
  const poolPulse = (isNight ? 1.2 : isDay ? 0.55 : 0.9) + Math.sin(frame * 0.08) * 0.1;
  const beaconOn = Math.floor(frame / 18) % 2 === 0;

  // Stone tile deck grid coordinates (top of every paver sits at y = 0.0)
  const tileCols = [-9.6, -6.4, -3.2, 0, 3.2, 6.4];
  const tileRows = [-8.5, -5.3, -2.1, 1.1, 4.3, 7.5];

  // Glass railing segments
  const backPostX = [-11.8, -8.4, -5.0, -1.6, 1.8, 5.2, 8.6, 11.8];
  const sidePostZ = [-10.6, -7.2, -3.8, -0.4, 3.0, 6.4, 9.2];

  // Pergola string lights (local to pergola group centered at [-3.0, 0, -6.2])
  const stringRowsZ = [-2.6, 0, 2.6];
  const stringXs = [-4.5, -3.0, -1.5, 0, 1.5, 3.0, 4.5];

  return (
    <group>
      <RobloxSkybox mode={isNight ? 'night' : isDay ? 'day' : 'sunset'} />

      {/* Practical local lighting matching mood */}
      <pointLight
        position={[-4.2, 1.5, -4.2]}
        color="#ff8c2a"
        intensity={(isNight ? 18 : 11) * flicker}
        distance={14}
        decay={2}
      />
      <pointLight
        position={[-3.2, 5.2, -6.2]}
        color="#ffd28a"
        intensity={isNight ? 14 : 9}
        distance={18}
        decay={2}
      />
      <pointLight
        position={[9.6, 1.4, -1.0]}
        color="#38bdf8"
        intensity={isNight ? 12 : 6}
        distance={15}
        decay={2}
      />
      <pointLight
        position={[3.8, 3.4, -7.0]}
        color="#fbbf24"
        intensity={isNight ? 10 : 6}
        distance={12}
        decay={2}
      />

      {/* ================================================================= */}
      {/* 1. STRUCTURAL BASE SLAB & TEXTURED STONE TILE DECK (FLOOR y = 0)  */}
      {/* ================================================================= */}
      <RBox args={[26.4, 1.2, 22.8]} radius={0.14} segments={4} position={[0, -0.78, -0.8]}>
        <NoiseMaterial kind="concrete" color="#3c404a" repeat={[12, 10]} roughness={0.86} />
      </RBox>
      {/* Grout sub-layer right beneath tile pavers */}
      <RBox args={[25.4, 0.2, 21.8]} radius={0.08} segments={4} position={[0, -0.14, -0.8]}>
        <NoiseMaterial kind="concrete" color="#2e323c" repeat={[14, 12]} roughness={0.92} />
      </RBox>
      {/* Raised architectural stone tile pavers (top surface strictly at y = 0.0) */}
      {tileCols.map((tx, ci) =>
        tileRows.map((tz, ri) => {
          const isAlt = (ci + ri) % 2 === 0;
          return (
            <RBox
              key={`tile-${ci}-${ri}`}
              args={[3.04, 0.2, 3.04]}
              radius={0.08}
              segments={4}
              position={[tx, -0.1, tz]}
              castShadow={false}
              receiveShadow
            >
              <NoiseMaterial
                kind="concrete"
                color={isAlt ? '#9e978e' : '#90887f'}
                repeat={[2, 2]}
                bumpScale={0.06}
                roughness={0.78}
              />
            </RBox>
          );
        }),
      )}
      {/* Side stone border deck strips on far left & infinity pool rim */}
      <RBox args={[2.0, 0.2, 21.2]} radius={0.08} segments={4} position={[-12.0, -0.1, -0.8]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#78726a" repeat={[2, 10]} roughness={0.8} />
      </RBox>
      {/* Warm wood inlay walkway marking clear center stage */}
      <RBox args={[4.6, 0.18, 6.2]} radius={0.08} segments={4} position={[0.2, -0.09, 2.2]} castShadow={false}>
        <NoiseMaterial kind="wood" color="#7d5638" repeat={[4, 5]} bumpScale={0.07} roughness={0.76} />
      </RBox>

      {/* ================================================================= */}
      {/* 2. ILLUMINATED INFINITY POOL STRIP (RIGHT EDGE)                   */}
      {/* ================================================================= */}
      <group position={[9.7, 0, -0.8]}>
        {/* Outer stone curb walls */}
        <RBox args={[4.6, 0.56, 17.6]} radius={0.1} segments={4} position={[0, -0.22, 0]}>
          <NoiseMaterial kind="concrete" color="#475569" repeat={[3, 8]} roughness={0.7} />
        </RBox>
        {/* Left poolside coping ledge (low step onto deck) */}
        <RBox args={[0.48, 0.28, 17.6]} radius={0.08} segments={4} position={[-2.08, 0.14, 0]}>
          <NoiseMaterial kind="concrete" color="#d4cec6" repeat={[1, 8]} roughness={0.62} />
        </RBox>
        {/* Back & front pool coping ledges */}
        <RBox args={[4.6, 0.28, 0.52]} radius={0.08} segments={4} position={[0, 0.14, -8.54]}>
          <NoiseMaterial kind="concrete" color="#d4cec6" repeat={[3, 1]} roughness={0.62} />
        </RBox>
        <RBox args={[4.6, 0.28, 0.52]} radius={0.08} segments={4} position={[0, 0.14, 8.54]}>
          <NoiseMaterial kind="concrete" color="#d4cec6" repeat={[3, 1]} roughness={0.62} />
        </RBox>
        {/* Shimmering infinity water surface */}
        <RBox args={[3.72, 0.18, 16.56]} radius={0.08} segments={4} position={[0.14, 0.08, 0]} castShadow={false}>
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#22d3ee"
            emissiveIntensity={poolPulse * 0.55}
            roughness={0.08}
            metalness={0.2}
            transparent
            opacity={0.86}
          />
        </RBox>
        {/* Underwater glowing LED strip */}
        <RBox args={[0.18, 0.18, 16.2]} radius={0.08} segments={4} position={[-1.72, 0.05, 0]} castShadow={false}>
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={poolPulse * 2.1}
          />
        </RBox>
        {/* Infinity overflow weir lip on outer right edge */}
        <RBox args={[0.26, 0.34, 16.8]} radius={0.08} segments={4} position={[2.08, 0.04, 0]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.3} />
        </RBox>
        {/* Recessed warm poolside step lights */}
        {[-6.2, -2.0, 2.2, 6.4].map((lz) => (
          <mesh key={`pl-${lz}`} position={[-2.33, 0.14, lz]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={isNight ? 2.4 : 1.3} />
          </mesh>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 3. GLASS & BRUSHED-METAL PERIMETER RAILINGS                       */}
      {/* ================================================================= */}
      {/* Back railing curb */}
      <RBox args={[25.6, 0.42, 0.62]} radius={0.09} segments={4} position={[0, 0.21, -11.35]}>
        <NoiseMaterial kind="concrete" color="#c8c2b9" repeat={[10, 1]} roughness={0.74} />
      </RBox>
      {/* Back handrail */}
      <mesh position={[0, 2.15, -11.35]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 24.4, 12]} />
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.26} />
      </mesh>
      {backPostX.map((px, i) => (
        <group key={`bp-${i}`}>
          <mesh position={[px, 1.25, -11.35]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 1.85, 10]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.26} />
          </mesh>
          {i < backPostX.length - 1 && (
            <RBox
              args={[backPostX[i + 1] - px - 0.18, 1.56, 0.16]}
              radius={0.08}
              segments={4}
              position={[(px + backPostX[i + 1]) / 2, 1.22, -11.35]}
              castShadow={false}
              receiveShadow={false}
            >
              <meshStandardMaterial
                color={isNight ? '#93c5fd' : '#e0f2fe'}
                transparent
                opacity={0.24}
                roughness={0.06}
                metalness={0.18}
              />
            </RBox>
          )}
        </group>
      ))}

      {/* Left railing curb & glass panels */}
      <RBox args={[0.62, 0.42, 21.6]} radius={0.09} segments={4} position={[-12.5, 0.21, -0.8]}>
        <NoiseMaterial kind="concrete" color="#c8c2b9" repeat={[1, 10]} roughness={0.74} />
      </RBox>
      <mesh position={[-12.5, 2.15, -0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 20.8, 12]} />
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.26} />
      </mesh>
      {sidePostZ.map((pz, i) => (
        <group key={`lp-${i}`}>
          <mesh position={[-12.5, 1.25, pz]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 1.85, 10]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.26} />
          </mesh>
          {i < sidePostZ.length - 1 && (
            <RBox
              args={[0.16, 1.56, sidePostZ[i + 1] - pz - 0.18]}
              radius={0.08}
              segments={4}
              position={[-12.5, 1.22, (pz + sidePostZ[i + 1]) / 2]}
              castShadow={false}
              receiveShadow={false}
            >
              <meshStandardMaterial
                color={isNight ? '#93c5fd' : '#e0f2fe'}
                transparent
                opacity={0.24}
                roughness={0.06}
                metalness={0.18}
              />
            </RBox>
          )}
        </group>
      ))}

      {/* Right glass railing along outer infinity edge (low sleek guard) */}
      <mesh position={[12.1, 1.35, -0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 19.6, 10]} />
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.26} />
      </mesh>
      {sidePostZ.map((pz, i) => (
        <mesh key={`rp-${i}`} position={[12.1, 0.72, pz]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 1.28, 10]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.26} />
        </mesh>
      ))}

      {/* ================================================================= */}
      {/* 4. LAYERED SECTIONAL LOUNGE, COFFEE TABLE & FIRE-PIT CENTERPIECE  */}
      {/* ================================================================= */}
      <group position={[-4.2, 0, -5.2]}>
        {/* Slightly raised sunken/layered wood lounge deck platform */}
        <RBox args={[7.4, 0.22, 6.4]} radius={0.09} segments={4} position={[0, 0.11, -0.2]}>
          <NoiseMaterial kind="wood" color="#5f3d26" repeat={[5, 4]} roughness={0.76} />
        </RBox>
        {/* Warm recessed underglow strip on front edge of lounge platform */}
        <RBox args={[6.8, 0.16, 0.18]} radius={0.08} segments={4} position={[0, 0.08, 2.98]} castShadow={false}>
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={isNight ? 2.0 : 1.0}
          />
        </RBox>

        {/* Back sectional sofa segment */}
        <group position={[0, 0.22, -2.05]}>
          {/* Dark wood plinth base */}
          <RBox args={[5.8, 0.34, 1.72]} radius={0.08} segments={4} position={[0, 0.17, 0]}>
            <NoiseMaterial kind="wood" color="#3b2618" repeat={[4, 1]} roughness={0.78} />
          </RBox>
          {/* Plush seat cushions */}
          {[-1.85, 0, 1.85].map((cx) => (
            <RBox key={`bs-${cx}`} args={[1.76, 0.42, 1.54]} radius={0.14} segments={4} position={[cx, 0.54, 0.06]}>
              <NoiseMaterial kind="fabric" color="#e8e1d5" roughness={0.9} />
            </RBox>
          ))}
          {/* Backrest frame & cushions */}
          <RBox args={[5.8, 1.12, 0.38]} radius={0.1} segments={4} position={[0, 0.88, -0.68]}>
            <NoiseMaterial kind="wood" color="#3b2618" repeat={[4, 1]} roughness={0.78} />
          </RBox>
          {[-1.85, 0, 1.85].map((cx) => (
            <RBox
              key={`bb-${cx}`}
              args={[1.72, 0.86, 0.38]}
              radius={0.13}
              segments={4}
              position={[cx, 1.12, -0.38]}
              rotation={[-0.12, 0, 0]}
            >
              <NoiseMaterial kind="fabric" color="#dfd6c7" roughness={0.92} />
            </RBox>
          ))}
          {/* Throw pillows */}
          <RBox args={[0.62, 0.58, 0.26]} radius={0.1} segments={4} position={[-2.2, 1.04, -0.04]} rotation={[0.12, 0.42, 0.08]}>
            <NoiseMaterial kind="fabric" color="#c25e3c" roughness={0.92} />
          </RBox>
          <RBox args={[0.58, 0.54, 0.26]} radius={0.1} segments={4} position={[2.1, 1.02, -0.02]} rotation={[0.1, -0.38, -0.08]}>
            <NoiseMaterial kind="fabric" color="#d49c3d" roughness={0.92} />
          </RBox>
        </group>

        {/* Left wing L-sectional sofa segment */}
        <group position={[-2.45, 0.22, 0.38]}>
          <RBox args={[1.68, 0.34, 3.4]} radius={0.08} segments={4} position={[0, 0.17, 0]}>
            <NoiseMaterial kind="wood" color="#3b2618" repeat={[1, 3]} roughness={0.78} />
          </RBox>
          {[-0.82, 0.82].map((cz) => (
            <RBox key={`ls-${cz}`} args={[1.48, 0.42, 1.56]} radius={0.14} segments={4} position={[0.06, 0.54, cz]}>
              <NoiseMaterial kind="fabric" color="#e8e1d5" roughness={0.9} />
            </RBox>
          ))}
          <RBox args={[0.38, 1.12, 3.4]} radius={0.1} segments={4} position={[-0.68, 0.88, 0]}>
            <NoiseMaterial kind="wood" color="#3b2618" repeat={[1, 3]} roughness={0.78} />
          </RBox>
          {[-0.82, 0.82].map((cz) => (
            <RBox
              key={`lb-${cz}`}
              args={[0.38, 0.86, 1.52]}
              radius={0.13}
              segments={4}
              position={[-0.38, 1.12, cz]}
              rotation={[0, 0, -0.12]}
            >
              <NoiseMaterial kind="fabric" color="#dfd6c7" roughness={0.92} />
            </RBox>
          ))}
          {/* Rounded armrest */}
          <RBox args={[1.56, 0.72, 0.38]} radius={0.12} segments={4} position={[0, 0.72, 1.52]}>
            <NoiseMaterial kind="wood" color="#3b2618" roughness={0.78} />
          </RBox>
          {/* Accent pillow */}
          <RBox args={[0.26, 0.54, 0.58]} radius={0.1} segments={4} position={[0.04, 1.02, 0.96]} rotation={[0.06, -0.25, -0.16]}>
            <NoiseMaterial kind="fabric" color="#335c67" roughness={0.92} />
          </RBox>
        </group>

        {/* Low Stone Coffee Table & Glowing Fire-Pit Centerpiece */}
        <group position={[0.25, 0.22, 0.45]}>
          <RBox args={[2.8, 0.62, 1.85]} radius={0.14} segments={4} position={[0, 0.31, 0]}>
            <NoiseMaterial kind="concrete" color="#4a4845" repeat={[2, 2]} roughness={0.72} />
          </RBox>
          <RBox args={[2.98, 0.18, 2.02]} radius={0.08} segments={4} position={[0, 0.66, 0]}>
            <NoiseMaterial kind="concrete" color="#c9c2b8" repeat={[2, 2]} roughness={0.55} />
          </RBox>
          {/* Recessed dark fire bowl */}
          <mesh position={[0, 0.74, 0]}>
            <cylinderGeometry args={[0.62, 0.56, 0.18, 16]} />
            <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.38} />
          </mesh>
          {/* Glowing ember bed */}
          <mesh position={[0, 0.81, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.08, 14]} />
            <meshStandardMaterial color="#fb923c" emissive="#ea580c" emissiveIntensity={2.2 * flicker} />
          </mesh>
          {/* Stylized layered flame tongues (deterministic via useCurrentFrame) */}
          <mesh position={[0, 1.06 + (flicker - 1) * 0.22, 0]} scale={[1, flicker, 1]}>
            <coneGeometry args={[0.28, 0.58, 10]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#f97316"
              emissiveIntensity={2.8}
              transparent
              opacity={0.92}
            />
          </mesh>
          <mesh position={[-0.18, 0.98, 0.12]} rotation={[0.1, 0, 0.2]} scale={[0.9, 0.92 + (flicker - 1) * 0.4, 0.9]}>
            <coneGeometry args={[0.16, 0.42, 8]} />
            <meshStandardMaterial color="#fde047" emissive="#fb923c" emissiveIntensity={2.6} />
          </mesh>
          <mesh position={[0.16, 0.96, -0.1]} rotation={[-0.08, 0, -0.18]} scale={[0.9, 0.96 + (flicker - 1) * 0.35, 0.9]}>
            <coneGeometry args={[0.15, 0.38, 8]} />
            <meshStandardMaterial color="#fff7ed" emissive="#f59e0b" emissiveIntensity={2.5} />
          </mesh>
        </group>

        {/* Two plush round pouf ottomans opposite the sofa */}
        {[
          [2.45, 0.38, 0.55],
          [1.65, 0.38, 2.05],
        ].map(([ox, oy, oz], idx) => (
          <mesh key={`pouf-${idx}`} position={[ox, oy + 0.22, oz]} castShadow receiveShadow>
            <cylinderGeometry args={[0.58, 0.54, 0.72, 16]} />
            <NoiseMaterial kind="fabric" color={idx === 0 ? '#5c6b73' : '#b56547'} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 5. PERGOLA / CANOPY WITH WARM OVERHEAD STRING LIGHTS              */}
      {/* ================================================================= */}
      <group position={[-3.0, 0, -6.2]}>
        {/* 4 sturdy dark steel corner columns */}
        {[
          [-5.4, -3.2],
          [5.4, -3.2],
          [-5.4, 3.2],
          [5.4, 3.2],
        ].map(([px, pz], idx) => (
          <group key={`col-${idx}`} position={[px, 0, pz]}>
            <RBox args={[0.56, 0.28, 0.56]} radius={0.08} segments={4} position={[0, 0.14, 0]}>
              <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.3} />
            </RBox>
            <RBox args={[0.38, 6.2, 0.38]} radius={0.08} segments={4} position={[0, 3.1, 0]}>
              <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.34} />
            </RBox>
          </group>
        ))}
        {/* Perimeter steel header beams */}
        <RBox args={[11.4, 0.44, 0.4]} radius={0.09} segments={4} position={[0, 6.28, -3.2]}>
          <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.34} />
        </RBox>
        <RBox args={[11.4, 0.44, 0.4]} radius={0.09} segments={4} position={[0, 6.28, 3.2]}>
          <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.34} />
        </RBox>
        <RBox args={[0.4, 0.44, 6.8]} radius={0.09} segments={4} position={[-5.4, 6.28, 0]}>
          <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.34} />
        </RBox>
        <RBox args={[0.4, 0.44, 6.8]} radius={0.09} segments={4} position={[5.4, 6.28, 0]}>
          <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.34} />
        </RBox>
        {/* Warm slatted cedar louver rafters */}
        {[-4.4, -3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3, 4.4].map((rx) => (
          <RBox key={`raf-${rx}`} args={[0.24, 0.3, 6.5]} radius={0.08} segments={4} position={[rx, 6.52, 0]}>
            <NoiseMaterial kind="wood" color="#8c5830" repeat={[1, 4]} roughness={0.76} />
          </RBox>
        ))}
        {/* Draped warm overhead string lights */}
        {stringRowsZ.map((sz, rIdx) => (
          <group key={`srow-${rIdx}`}>
            {stringXs.map((sx, cIdx) => {
              const sag = Math.cos((sx / 5.2) * (Math.PI / 2)) * 0.42;
              return (
                <mesh key={`bulb-${rIdx}-${cIdx}`} position={[sx, 5.95 - sag, sz]}>
                  <sphereGeometry args={[0.14, 10, 8]} />
                  <meshStandardMaterial
                    color="#fffbeb"
                    emissive="#fbbf24"
                    emissiveIntensity={isNight ? 2.6 : 1.7}
                  />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 6. BAR COUNTER WITH STOOLS & BACKLIT BOTTLE SHELF                 */}
      {/* ================================================================= */}
      <group position={[4.2, 0, -7.2]}>
        {/* Main curved-edge stone & wood bar base */}
        <RBox args={[4.8, 1.65, 1.25]} radius={0.12} segments={4} position={[0, 0.825, 0]}>
          <NoiseMaterial kind="wood" color="#472d1b" repeat={[3, 2]} roughness={0.78} />
        </RBox>
        {/* Recessed toe-kick LED light */}
        <RBox args={[4.4, 0.16, 0.18]} radius={0.08} segments={4} position={[0, 0.1, 0.6]} castShadow={false}>
          <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={isNight ? 2.1 : 1.1} />
        </RBox>
        {/* Overhanging pale marble-toned stone bar countertop */}
        <RBox args={[5.2, 0.24, 1.68]} radius={0.09} segments={4} position={[0, 1.76, 0.14]}>
          <NoiseMaterial kind="concrete" color="#e5e0d8" repeat={[3, 2]} roughness={0.42} />
        </RBox>
        {/* Decorative glassware / shaker on bar top */}
        <mesh position={[-1.4, 2.04, 0.18]} castShadow>
          <cylinderGeometry args={[0.12, 0.1, 0.34, 12]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[1.2, 2.0, 0.14]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.26, 12]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} roughness={0.1} />
        </mesh>
        {/* Back bar display cabinet & glowing bottle shelf */}
        <group position={[0, 0, -2.05]}>
          <RBox args={[4.2, 2.8, 0.78]} radius={0.1} segments={4} position={[0, 1.4, 0]}>
            <NoiseMaterial kind="wood" color="#332013" repeat={[3, 2]} roughness={0.82} />
          </RBox>
          <RBox args={[3.7, 0.18, 0.56]} radius={0.08} segments={4} position={[0, 1.6, 0.12]} castShadow={false}>
            <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={isNight ? 1.5 : 0.8} />
          </RBox>
          {[-1.3, -0.75, -0.2, 0.35, 0.9, 1.4].map((bx, bi) => (
            <mesh key={`btl-${bi}`} position={[bx, 2.05, 0.15]}>
              <cylinderGeometry args={[0.09, 0.11, 0.62 + (bi % 2) * 0.16, 10]} />
              <meshStandardMaterial
                color={bi % 3 === 0 ? '#34d399' : bi % 3 === 1 ? '#fbbf24' : '#38bdf8'}
                roughness={0.14}
                metalness={0.1}
                transparent
                opacity={0.84}
              />
            </mesh>
          ))}
        </group>
        {/* 3 Rounded Bar Stools */}
        {[-1.55, 0, 1.55].map((sx, si) => (
          <group key={`stool-${si}`} position={[sx, 0, 1.25]}>
            {/* Weighted round base */}
            <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.42, 0.46, 0.16, 14]} />
              <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.32} />
            </mesh>
            {/* Central pedestal leg */}
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.09, 1.15, 10]} />
              <NoiseMaterial kind="metal" color="#334155" metalness={0.82} roughness={0.28} />
            </mesh>
            {/* Cushioned round stool seat */}
            <mesh position={[0, 1.28, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.44, 0.42, 0.24, 16]} />
              <NoiseMaterial kind="fabric" color="#a8553a" roughness={0.88} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 7. POTTED ROUNDED PALMS & ARCHITECTURAL PLANTERS                  */}
      {/* ================================================================= */}
      <PottedPalm position={[-10.4, 0, -9.4]} scale={1.08} planterColor="#3d3834" />
      <PottedPalm position={[-10.6, 0, 3.2]} scale={0.96} planterColor="#4a423a" />
      <PottedPalm position={[6.2, 0, -9.4]} scale={1.02} planterColor="#3d3834" />
      <PottedPalm position={[6.2, 0, 6.2]} scale={0.94} planterColor="#4a423a" />
      <PottedPalm position={[-10.0, 0, 7.6]} scale={0.86} planterColor="#544b42" />

      {/* ================================================================= */}
      {/* 8. ROOFTOP SKYLIGHT & HVAC / BULKHEAD DETAILS IN THE BACK         */}
      {/* ================================================================= */}
      {/* Frosted glass skylight near far back-right behind bar */}
      <group position={[1.4, 0, -10.0]}>
        <RBox args={[3.4, 0.68, 1.85]} radius={0.12} segments={4} position={[0, 0.34, 0]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.68} roughness={0.35} />
        </RBox>
        <RBox args={[2.95, 0.22, 1.4]} radius={0.08} segments={4} position={[0, 0.72, 0]}>
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#fbbf24"
            emissiveIntensity={isNight ? 0.85 : 0.38}
            roughness={0.14}
          />
        </RBox>
      </group>
      {/* Compact rounded rooftop HVAC condenser behind louvered screen (far back-left) */}
      <group position={[-9.2, 0, -10.2]}>
        <RBox args={[2.3, 1.5, 1.4]} radius={0.12} segments={4} position={[0, 0.75, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" metalness={0.55} roughness={0.44} />
        </RBox>
        {/* Top fan grille ring */}
        <mesh position={[-0.45, 1.52, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.12, 16]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.36} />
        </mesh>
        <mesh position={[0.55, 1.52, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.12, 16]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.36} />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* 9. DISTANT STYLIZED CITY SKYLINE SILHOUETTES                      */}
      {/* ================================================================= */}
      {SKYLINE_BUILDINGS.map((b, i) => (
        <group key={`bldg-${i}`} position={[b.x, b.h / 2 - 9.5, b.z]}>
          <RBox args={[b.w, b.h, b.d]} radius={0.28} segments={4} castShadow={false} receiveShadow={false}>
            <NoiseMaterial kind="concrete" color={b.col} repeat={[2, 5]} roughness={0.86} />
          </RBox>
          {b.tier && (
            <RBox
              args={[b.w * 0.66, b.h * 0.24, b.d * 0.66]}
              radius={0.22}
              segments={4}
              position={[0, b.h * 0.56, 0]}
              castShadow={false}
              receiveShadow={false}
            >
              <NoiseMaterial kind="concrete" color={b.col} repeat={[2, 2]} roughness={0.86} />
            </RBox>
          )}
          {b.spire && (
            <group position={[0, b.h * (b.tier ? 0.68 : 0.5) + 2.2, 0]}>
              <mesh>
                <cylinderGeometry args={[0.09, 0.22, 4.4, 8]} />
                <NoiseMaterial kind="metal" color="#475569" metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[0, 2.35, 0]}>
                <sphereGeometry args={[0.24, 8, 8]} />
                <meshStandardMaterial
                  color="#fecaca"
                  emissive="#ef4444"
                  emissiveIntensity={beaconOn ? 2.6 : 0.2}
                />
              </mesh>
            </group>
          )}
          {/* Warm lit skyscraper window bands */}
          {[0.12, 0.26, 0.4, 0.54, 0.68].map((frac, wi) => {
            const wy = -b.h * 0.45 + b.h * frac;
            if ((b.seed + wi) % 3 === 0) return null;
            return (
              <RBox
                key={`win-${wi}`}
                args={[b.w * 0.72, 0.72, 0.22]}
                radius={0.08}
                segments={4}
                position={[0, wy, b.d / 2 + 0.04]}
                castShadow={false}
                receiveShadow={false}
              >
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive={wi % 2 === 0 ? '#fbbf24' : '#93c5fd'}
                  emissiveIntensity={isNight ? 1.55 : isDay ? 0.15 : 0.8}
                />
              </RBox>
            );
          })}
        </group>
      ))}
    </group>
  );
};
