import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox, type SkyMode} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';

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
  radius = 0.1,
  segments = 4,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.28, args[1] * 0.28, args[2] * 0.28);
    return new RoundedBoxGeometry(args[0], args[1], args[2], segments, r);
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

export interface ShadowForestProps {
  mood?: SkyMode;
  runeColor?: string;
}

/**
 * Supernatural twilight/night forest clearing with stone archway, mossy path,
 * boulders, fallen logs, undergrowth, hanging rune lanterns, fireflies, and dense tree ring.
 */
export const ShadowForest: React.FC<ShadowForestProps> = ({
  mood = 'night',
  runeColor = '#a855f7',
}) => {
  const frame = useCurrentFrame();
  const runeGlow = 1.4 + Math.sin(frame * 0.08) * 0.45;

  const treeSpots: Array<[number, number, number]> = [
    [-8.5, -5.5, 1.15],
    [8.5, -5.5, 1.1],
    [-9.5, 2.5, 0.95],
    [9.5, 2.5, 1.05],
    [-6.5, -10.5, 1.25],
    [6.5, -10.5, 1.2],
    // Distant outer tree ring for depth
    [-14.5, -11.5, 1.4],
    [0.0, -15.5, 1.45],
    [14.5, -11.0, 1.38],
    [-15.0, -1.5, 1.3],
    [15.0, -1.0, 1.35],
    [-11.5, -15.0, 1.3],
    [11.5, -15.0, 1.28],
  ];

  const pathStones: Array<[number, number, number, number]> = [
    [0.15, 2.8, 1.35, 0.95],
    [-0.25, 0.9, 1.25, 0.85],
    [0.2, -1.0, 1.4, 0.92],
    [-0.15, -2.9, 1.3, 0.88],
    [0.1, -4.8, 1.5, 0.96],
    [0.0, -6.7, 1.7, 1.05],
  ];

  const fireflies: Array<[number, number, number, number]> = [
    [-4.2, 2.3, -2.5, 0.0],
    [4.4, 2.8, -3.2, 1.4],
    [-2.4, 3.6, -6.5, 2.2],
    [2.8, 2.1, -1.2, 3.1],
    [-6.1, 1.9, 1.0, 4.0],
    [5.9, 3.1, 0.8, 5.1],
  ];

  return (
    <group>
      <RobloxSkybox mode={mood} />
      <fog
        attach="fog"
        args={
          mood === 'day'
            ? ['#cbd5e1', 28, 72]
            : mood === 'sunset'
              ? ['#3b2a26', 24, 62]
              : ['#182038', 22, 60]
        }
      />
      <hemisphereLight
        args={
          mood === 'day'
            ? ['#e0f2fe', '#365314', 0.65]
            : mood === 'sunset'
              ? ['#fed7aa', '#292524', 0.55]
              : ['#93c5fd', '#1e293b', 0.58]
        }
      />
      <pointLight position={[0, 2.2, -1.6]} color="#fb923c" intensity={14} distance={14} />

      {/* Mossy Forest Clearing Ground */}
      <RBox args={[52, 0.8, 52]} radius={0.1} position={[0, -0.4, 0]} castShadow={false}>
        <NoiseMaterial kind="grass" color="#1a2621" roughness={0.92} metalness={0.02} repeat={[8, 8]} />
      </RBox>

      {/* Mossy Stepping-Stone Path Leading to the Arch */}
      {pathStones.map(([px, pz, sx, sz], idx) => (
        <RBox
          key={`step-${idx}`}
          args={[sx, 0.14, sz]}
          radius={0.06}
          position={[px, -0.05, pz]}
          rotation={[0, (idx % 2 === 0 ? 1 : -1) * 0.12, 0]}
          castShadow={false}
        >
          <NoiseMaterial kind="concrete" color="#334155" roughness={0.88} metalness={0.04} />
        </RBox>
      ))}

      {/* Ancient Stone Circle & Ruined Archway */}
      <RBox args={[1.3, 6.2, 1.3]} radius={0.14} position={[-3.4, 3.1, -8.5]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.85} metalness={0.08} />
      </RBox>
      <RBox args={[1.3, 6.2, 1.3]} radius={0.14} position={[3.4, 3.1, -8.5]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.85} metalness={0.08} />
      </RBox>
      <RBox args={[1.85, 0.65, 1.85]} radius={0.12} position={[-3.4, 0.325, -8.5]}>
        <NoiseMaterial kind="concrete" color="#283548" roughness={0.88} metalness={0.06} />
      </RBox>
      <RBox args={[1.85, 0.65, 1.85]} radius={0.12} position={[3.4, 0.325, -8.5]}>
        <NoiseMaterial kind="concrete" color="#283548" roughness={0.88} metalness={0.06} />
      </RBox>
      <RBox args={[8.6, 1.2, 1.5]} radius={0.16} position={[0, 6.3, -8.5]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.85} metalness={0.08} />
      </RBox>
      {/* Hanging Rune Lanterns on Arch Pillars */}
      {[-2.55, 2.55].map((lx) => (
        <group key={`lantern-${lx}`} position={[lx, 4.9, -8.1]}>
          <mesh position={[0, 0.46, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.92, 8]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.38} />
          </mesh>
          <RBox args={[0.42, 0.52, 0.42]} radius={0.06} castShadow={false}>
            <meshStandardMaterial
              color={runeColor}
              emissive={runeColor}
              emissiveIntensity={runeGlow}
              toneMapped={false}
            />
          </RBox>
          <pointLight color={runeColor} intensity={11} distance={14} decay={1.6} />
        </group>
      ))}

      {/* Glowing Runic Stones + Rune Point Lights */}
      {[-5.4, 5.4].map((x, idx) => (
        <group key={`stone-${idx}`} position={[x, 0, -5.2]}>
          <RBox args={[1.1, 2.6, 0.9]} radius={0.15} position={[0, 1.3, 0]}>
            <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.82} metalness={0.1} />
          </RBox>
          <mesh position={[0, 1.5, 0.48]}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial
              color={runeColor}
              emissive={runeColor}
              emissiveIntensity={runeGlow}
              toneMapped={false}
            />
          </mesh>
          <pointLight position={[0, 1.6, 0.9]} color={runeColor} intensity={9} distance={11} decay={1.6} />
        </group>
      ))}

      {/* Scattered Mossy Boulders (positioned outside bgSlots clearance) */}
      {[
        [-8.6, 0.45, -2.4, 1.1],
        [8.8, 0.5, -2.6, 1.25],
        [-7.5, 0.35, 4.8, 0.85],
        [7.8, 0.4, 4.8, 0.95],
        [-2.2, 0.3, -9.8, 0.8],
        [2.6, 0.35, -9.6, 0.9],
      ].map(([rx, ry, rz, sc], idx) => (
        <mesh key={`rock-${idx}`} position={[rx, ry, rz]} scale={[sc * 1.15, sc * 0.72, sc]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.85, 1]} />
          <NoiseMaterial kind="concrete" color="#2e3a48" roughness={0.9} metalness={0.04} />
        </mesh>
      ))}

      {/* Fallen Mossy Logs */}
      <mesh position={[-7.0, 0.36, 0.4]} rotation={[0.04, 0.48, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.38, 3.4, 10]} />
        <NoiseMaterial kind="bark" color="#2c1e16" roughness={0.94} />
      </mesh>
      <mesh position={[7.4, 0.34, 0.9]} rotation={[-0.03, -0.58, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.36, 3.1, 10]} />
        <NoiseMaterial kind="bark" color="#281c14" roughness={0.94} />
      </mesh>

      {/* Undergrowth Bush Clusters */}
      {[
        [-7.9, 0.42, -4.6, 0.95],
        [7.8, 0.42, -4.8, 0.9],
        [-8.8, 0.4, 1.4, 0.88],
        [8.6, 0.44, 1.8, 1.0],
        [-4.8, 0.38, -7.8, 0.82],
        [4.9, 0.38, -7.8, 0.85],
        [-6.2, 0.4, 5.2, 0.92],
        [6.1, 0.4, 5.0, 0.9],
      ].map(([bx, by, bz, bs], idx) => (
        <mesh key={`bush-${idx}`} position={[bx, by, bz]} scale={[bs * 1.25, bs * 0.72, bs]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.75, 1]} />
          <NoiseMaterial kind="foliage" color="#183324" roughness={0.9} />
        </mesh>
      ))}

      {/* Soft Floating Fireflies */}
      {fireflies.map(([fx, fy, fz, phase], idx) => (
        <mesh
          key={`ff-${idx}`}
          position={[
            fx + Math.sin(frame * 0.03 + phase) * 0.35,
            fy + Math.cos(frame * 0.045 + phase) * 0.25,
            fz,
          ]}
        >
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshStandardMaterial
            color="#e9d5ff"
            emissive={runeColor}
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Multi-Cluster Rounded Forest Trees */}
      {treeSpots.map(([tx, tz, sc], idx) => (
        <group key={`tree-${idx}`} position={[tx, 0, tz]} scale={sc}>
          <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.62, 5.2, 10]} />
            <NoiseMaterial kind="bark" color="#2c1e16" roughness={0.92} metalness={0.0} />
          </mesh>
          <mesh position={[0, 5.8, 0]} castShadow>
            <dodecahedronGeometry args={[2.1, 1]} />
            <NoiseMaterial kind="foliage" color="#132a1e" roughness={0.88} metalness={0.0} />
          </mesh>
          <mesh position={[-0.9, 5.0, 0.5]} castShadow>
            <dodecahedronGeometry args={[1.4, 1]} />
            <NoiseMaterial kind="foliage" color="#163525" roughness={0.88} metalness={0.0} />
          </mesh>
          <mesh position={[0.9, 5.1, -0.4]} castShadow>
            <dodecahedronGeometry args={[1.45, 1]} />
            <NoiseMaterial kind="foliage" color="#10251a" roughness={0.88} metalness={0.0} />
          </mesh>
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};
