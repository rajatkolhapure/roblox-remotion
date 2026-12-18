import React, {useMemo} from 'react';
import * as THREE from 'three';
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

function makeBannerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 740, 164);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 42px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OAKWOOD HIGH  •  CAFETERIA', 384, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const LunchTable: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <RBox args={[3.8, 0.16, 1.55]} radius={0.08} position={[0, 1.52, 0]}>
      <NoiseMaterial kind="wood" color="#c9935e" repeat={[2, 1]} roughness={0.62} />
    </RBox>
    {[-1.3, 1.3].map((lx) => (
      <RBox key={lx} args={[0.16, 1.48, 1.25]} radius={0.05} position={[lx, 0.74, 0]}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.6} roughness={0.38} />
      </RBox>
    ))}
    {[-1.08, 1.08].map((bz, i) => (
      <RBox key={i} args={[3.6, 0.14, 0.56]} radius={0.06} position={[0, 0.92, bz]}>
        <NoiseMaterial kind="wood" color="#2563eb" repeat={[2, 1]} roughness={0.55} />
      </RBox>
    ))}
  </group>
);

export interface CafeteriaInteriorProps {
  dimmed?: boolean;
}

/**
 * Bright modern high-school cafeteria (`src/locations/CafeteriaInterior.tsx`).
 * Wide center walkway for multi-character confrontations & dynamic StoryProps.
 */
export const CafeteriaInterior: React.FC<CafeteriaInteriorProps> = ({dimmed = false}) => {
  const bannerTex = useMemo(() => makeBannerTexture(), []);

  return (
    <group>
      <RobloxSkybox mode="day" />
      <ambientLight intensity={dimmed ? 0.38 : 0.62} color="#f5efe6" />
      <hemisphereLight args={['#fff5e0', '#4a3d31', 0.55]} />
      <pointLight position={[0, 7.2, -3]} intensity={dimmed ? 16 : 26} distance={28} color="#fff6e3" />
      <pointLight position={[0, 7.2, 5]} intensity={dimmed ? 14 : 20} distance={26} color="#fff6e3" />

      {/* Warm Tile Floor + Center Walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <NoiseMaterial kind="concrete" color="#d4c7b4" repeat={[10, 10]} bumpScale={0.06} roughness={0.72} />
      </mesh>
      <RBox args={[4.4, 0.04, 22]} radius={0.02} position={[0, 0.02, 0]}>
        <NoiseMaterial kind="concrete" color="#94a3b8" repeat={[2, 10]} roughness={0.75} />
      </RBox>

      {/* Ceiling & Exposed Warm Timber Beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.2, 0]}>
        <planeGeometry args={[24.4, 24.4]} />
        <NoiseMaterial kind="stucco" color="#e6dfd3" repeat={[8, 8]} />
      </mesh>
      {[-7, -2, 3, 8].map((bz) => (
        <RBox key={bz} args={[24, 0.45, 0.5]} radius={0.08} position={[0, 7.9, bz]}>
          <NoiseMaterial kind="wood" color="#784f2b" repeat={[8, 1]} />
        </RBox>
      ))}

      {/* Back Wall (Z = -11.5) with Wainscoting & Hanging School Banner */}
      <RBox args={[24, 8.2, 0.6]} radius={0.08} position={[0, 4.1, -11.5]}>
        <NoiseMaterial kind="stucco" color="#ebe4d7" repeat={[8, 3]} />
      </RBox>
      <RBox args={[24, 2.2, 0.72]} radius={0.06} position={[0, 1.1, -11.42]}>
        <NoiseMaterial kind="wood" color="#7d5330" repeat={[9, 1]} />
      </RBox>
      <group position={[0, 6.0, -11.08]}>
        <RBox args={[8.8, 2.2, 0.22]} radius={0.09}>
          <NoiseMaterial kind="wood" color="#5c361a" repeat={[4, 1]} />
        </RBox>
        <mesh position={[0, 0, 0.12]}>
          <planeGeometry args={[8.2, 1.75]} />
          <meshStandardMaterial map={bannerTex} roughness={0.62} />
        </mesh>
      </group>

      {/* Side Walls */}
      <RBox args={[0.6, 8.2, 24]} radius={0.08} position={[-11.8, 4.1, 0]}>
        <NoiseMaterial kind="stucco" color="#e6dfd2" repeat={[8, 3]} />
      </RBox>
      <RBox args={[0.6, 8.2, 24]} radius={0.08} position={[11.8, 4.1, 0]}>
        <NoiseMaterial kind="stucco" color="#e6dfd2" repeat={[8, 3]} />
      </RBox>

      {/* Serving Counter on Back Wall */}
      <group position={[0, 0, -9.2]}>
        <RBox args={[10.5, 2.0, 1.9]} radius={0.12} position={[0, 1.0, 0]}>
          <NoiseMaterial kind="wood" color="#5c3a21" repeat={[4, 1]} />
        </RBox>
        <RBox args={[10.9, 0.2, 2.2]} radius={0.08} position={[0, 2.06, 0]}>
          <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[4, 1]} roughness={0.45} />
        </RBox>
        <RBox args={[10.2, 0.65, 0.12]} radius={0.04} position={[0, 2.65, 0.85]} castShadow={false}>
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.42} roughness={0.15} />
        </RBox>
      </group>

      {/* Side Rows of Lunch Tables (leaving wide center walkway clear!) */}
      <LunchTable position={[-6.8, 0, -3.5]} />
      <LunchTable position={[6.8, 0, -3.5]} />
      <LunchTable position={[-6.8, 0, 2.5]} />
      <LunchTable position={[6.8, 0, 2.5]} />

      {/* Warm Hanging Pendant Lamps */}
      {[-4.5, 0, 4.5].map((lx) => (
        <group key={lx} position={[lx, 6.2, -5.2]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.7, 8]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.7} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.25, 0.68, 0.5, 16]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#fff9db" emissive="#fde68a" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
