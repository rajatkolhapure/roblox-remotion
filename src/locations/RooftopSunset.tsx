import React, {useMemo} from 'react';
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
  segments = 3,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.36, args[1] * 0.36, args[2] * 0.36);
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

export interface RooftopSunsetProps {
  mood?: 'sunset' | 'day' | 'night';
}

/**
 * Gorgeous golden-hour city rooftop terrace (`src/locations/RooftopSunset.tsx`).
 * Wide open center deck for any dynamic props (bicycles, skateboards, boomboxes, swords, cameras).
 */
export const RooftopSunset: React.FC<RooftopSunsetProps> = ({mood = 'sunset'}) => {
  const isNight = mood === 'night';
  const buildings = [
    {x: -18, z: -26, w: 6.5, h: 18, d: 6, col: '#2d3250'},
    {x: -10, z: -28, w: 5.2, h: 24, d: 5.5, col: '#3a3456'},
    {x: -2, z: -30, w: 7.0, h: 15, d: 6, col: '#292f47'},
    {x: 7, z: -27, w: 5.8, h: 26, d: 5.5, col: '#33395a'},
    {x: 15, z: -25, w: 6.8, h: 20, d: 6, col: '#2d3250'},
  ];

  return (
    <group>
      <RobloxSkybox mode={isNight ? 'night' : mood === 'day' ? 'day' : 'sunset'} />
      <fog attach="fog" args={[isNight ? '#161b2e' : mood === 'day' ? '#c8e3f8' : '#d98a5f', 26, 72]} />

      <ambientLight intensity={isNight ? 0.42 : 0.65} color={isNight ? '#9fb5e8' : '#ffe4c4'} />
      <hemisphereLight args={[isNight ? '#4f6aa8' : '#ffb87a', '#3b2d26', 0.65]} />
      <directionalLight
        position={[12, 11, -10]}
        intensity={isNight ? 0.9 : 1.5}
        color={isNight ? '#8fb3ff' : '#ffd29d'}
      />

      {/* Main Rooftop Concrete Terrace + Warm Wood Deck Zone */}
      <RBox args={[24, 0.5, 22]} radius={0.1} position={[0, -0.25, -2]}>
        <NoiseMaterial kind="concrete" color="#7c8294" repeat={[10, 9]} bumpScale={0.09} roughness={0.82} />
      </RBox>
      <RBox args={[14, 0.08, 12]} radius={0.03} position={[0, 0.04, -3.2]}>
        <NoiseMaterial kind="wood" color="#915f38" repeat={[7, 6]} bumpScale={0.09} roughness={0.76} />
      </RBox>

      {/* Rounded Concrete Parapet Walls with Coping Caps */}
      <RBox args={[24, 2.2, 0.8]} radius={0.12} position={[0, 1.1, -12.6]}>
        <NoiseMaterial kind="stucco" color="#b8aea2" repeat={[10, 2]} bumpScale={0.09} />
      </RBox>
      <RBox args={[24.4, 0.34, 1.05]} radius={0.1} position={[0, 2.32, -12.6]}>
        <NoiseMaterial kind="concrete" color="#d4ccc2" repeat={[10, 1]} />
      </RBox>
      <RBox args={[0.8, 2.2, 22]} radius={0.12} position={[-11.6, 1.1, -2]}>
        <NoiseMaterial kind="stucco" color="#b8aea2" repeat={[10, 2]} bumpScale={0.09} />
      </RBox>
      <RBox args={[0.8, 2.2, 22]} radius={0.12} position={[11.6, 1.1, -2]}>
        <NoiseMaterial kind="stucco" color="#b8aea2" repeat={[10, 2]} bumpScale={0.09} />
      </RBox>

      {/* Warm String Light Posts & Glowing Bulbs */}
      {[-6.2, 6.2].map((px) => (
        <group key={px} position={[px, 0, -9.2]}>
          <mesh position={[0, 3.6, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 7.2, 12]} />
            <NoiseMaterial kind="wood" color="#4a2e1b" roughness={0.82} />
          </mesh>
          <mesh position={[0, 7.1, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <NoiseMaterial kind="metal" color="#d9a441" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {[-5.0, -3.3, -1.6, 0, 1.6, 3.3, 5.0].map((bx, i) => (
        <group key={i} position={[bx, 6.5 - Math.cos((bx / 6.2) * (Math.PI / 2)) * 0.55, -9.2]}>
          <mesh>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial color="#fff9db" emissive="#fbbf24" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}

      {/* Rooftop Rounded Wooden Bench (Back-Left) */}
      <group position={[-5.8, 0, -7.8]} rotation={[0, 0.35, 0]}>
        <RBox args={[3.4, 0.18, 1.05]} radius={0.07} position={[0, 0.85, 0]}>
          <NoiseMaterial kind="wood" color="#7c4a26" repeat={[2, 1]} />
        </RBox>
        <RBox args={[3.4, 0.9, 0.18]} radius={0.07} position={[0, 1.48, -0.45]}>
          <NoiseMaterial kind="wood" color="#7c4a26" repeat={[2, 1]} />
        </RBox>
        {[-1.35, 1.35].map((lx) => (
          <RBox key={lx} args={[0.18, 0.85, 0.88]} radius={0.05} position={[lx, 0.42, 0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.35} />
          </RBox>
        ))}
      </group>

      {/* Rounded Rooftop Planters & Lush Foliage */}
      {[-8.4, 8.4].map((px, idx) => (
        <group key={idx} position={[px, 0, -10.2]}>
          <RBox args={[2.2, 1.4, 1.4]} radius={0.14} position={[0, 0.7, 0]}>
            <NoiseMaterial kind="stucco" color="#c26d4f" roughness={0.75} />
          </RBox>
          <mesh position={[-0.45, 1.85, 0]}>
            <sphereGeometry args={[0.68, 12, 10]} />
            <NoiseMaterial kind="foliage" color="#2e6f40" roughness={0.85} />
          </mesh>
          <mesh position={[0.45, 1.95, 0.1]}>
            <sphereGeometry args={[0.74, 12, 10]} />
            <NoiseMaterial kind="foliage" color="#3f8f54" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Rooftop Glass Skylight (Back-Right) */}
      <group position={[6.8, 0.4, -7.2]}>
        <RBox args={[3.6, 0.75, 2.8]} radius={0.12} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#475569" metalness={0.6} roughness={0.38} />
        </RBox>
        <RBox args={[3.1, 0.2, 2.3]} radius={0.06} position={[0, 0.38, 0]}>
          <meshStandardMaterial color="#7dd3fc" emissive="#fbbf24" emissiveIntensity={0.35} roughness={0.15} />
        </RBox>
      </group>

      {/* Distant City Skyline Silhouettes with Warm Lit Windows */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 6, b.z]}>
          <RBox args={[b.w, b.h, b.d]} radius={0.22} castShadow={false} receiveShadow={false}>
            <NoiseMaterial kind="concrete" color={b.col} repeat={[2, 4]} roughness={0.88} />
          </RBox>
          {[2.5, 6.2, 9.8].map((wy, wi) => (
            <mesh key={wi} position={[((wi % 2) - 0.5) * 1.8, wy - 4, b.d / 2 + 0.08]}>
              <planeGeometry args={[1.1, 1.4]} />
              <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={isNight ? 1.5 : 0.75} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
