import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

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
  radius = 0.08,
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

function makeCafeMenuTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1d2b26';
  ctx.fillRect(0, 0, 768, 384);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 728, 344);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 44px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIDNIGHT CAFE', 384, 88);
  ctx.font = '600 28px "Segoe Print", "Segoe UI", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'left';
  ctx.fillText('• Iced Latte .......... $4', 76, 166);
  ctx.fillText('• Caramel Mocha ....... $5', 76, 224);
  ctx.fillText('• Glazed Bun .......... $3', 76, 282);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('★ FREE WI-FI', 448, 282);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface IndoorLoungeCornerProps {
  alertLights?: boolean;
}

/**
 * Rich, rounded Cozy Indoor Cafe / Lounge Room (`src/locations/IndoorLoungeCorner.tsx`).
 * Zero sharp boxes — rounded walls, chalk menu board, potted plant, cafe counter & cups.
 */
export const IndoorLoungeCorner: React.FC<IndoorLoungeCornerProps> = ({alertLights = false}) => {
  const frame = useCurrentFrame();
  const flash = alertLights && Math.floor(frame / 4) % 2 === 0;
  const menuTex = useMemo(() => makeCafeMenuTexture(), []);

  return (
    <group>
      <color attach="background" args={['#1c1824']} />
      <fog attach="fog" args={['#1c1824', 18, 42]} />

      <ambientLight intensity={0.68} color="#ffeed6" />
      <hemisphereLight args={['#ffe4b8', '#33221a', 0.58]} />
      <pointLight position={[0, 7.2, -2.5]} color="#ffdfa8" intensity={34} distance={24} />

      {alertLights && (
        <>
          <pointLight position={[-4.5, 6.2, 2.0]} color="#ff2a2a" intensity={flash ? 32 : 4} distance={18} />
          <pointLight position={[4.5, 6.2, 2.0]} color="#2a7bff" intensity={!flash ? 32 : 4} distance={18} />
        </>
      )}

      {/* Hardwood Floor + Soft Rounded Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <NoiseMaterial kind="wood" color="#7d4e2a" repeat={[8, 8]} bumpScale={0.09} roughness={0.74} />
      </mesh>
      <RBox args={[7.4, 0.06, 6.4]} radius={0.03} position={[0, 0.03, -2.5]}>
        <NoiseMaterial kind="fabric" color="#9a4a1a" repeat={[3, 3]} bumpScale={0.08} roughness={0.92} />
      </RBox>

      {/* Rounded Warm Brick Back Wall + Cream Plaster Side Walls + Oak Ceiling */}
      <RBox args={[22, 10, 1.0]} radius={0.08} position={[0, 5.0, -9.5]}>
        <NoiseMaterial kind="brick" color="#8c3b2b" repeat={[7, 3]} bumpScale={0.12} roughness={0.86} />
      </RBox>
      <RBox args={[1.0, 10, 20]} radius={0.08} position={[-9.5, 5.0, 0]}>
        <NoiseMaterial kind="stucco" color="#e8decb" repeat={[6, 3]} bumpScale={0.08} roughness={0.84} />
      </RBox>
      <RBox args={[1.0, 10, 20]} radius={0.08} position={[9.5, 5.0, 0]}>
        <NoiseMaterial kind="stucco" color="#e8decb" repeat={[6, 3]} bumpScale={0.08} roughness={0.84} />
      </RBox>
      <RBox args={[21, 0.6, 21]} radius={0.08} position={[0, 9.8, 0]}>
        <NoiseMaterial kind="wood" color="#4a2e1b" repeat={[6, 6]} bumpScale={0.08} roughness={0.82} />
      </RBox>
      {/* Baseboard trim */}
      <RBox args={[20, 0.36, 0.22]} radius={0.06} position={[0, 0.18, -8.94]}>
        <NoiseMaterial kind="wood" color="#3b2212" repeat={[8, 1]} />
      </RBox>

      {/* Framed Rounded Cafe Window */}
      <group position={[-4.8, 4.7, -8.85]}>
        <RBox args={[3.5, 2.9, 0.22]} radius={0.09} position={[0, 0, 0]}>
          <NoiseMaterial kind="wood" color="#633c1e" roughness={0.65} />
        </RBox>
        <RBox args={[2.95, 2.35, 0.08]} radius={0.03} position={[0, 0, 0.08]} castShadow={false}>
          <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.42} roughness={0.22} />
        </RBox>
      </group>

      {/* Chalkboard Cafe Menu on Center-Right Back Wall */}
      <group position={[2.2, 5.0, -8.86]}>
        <RBox args={[5.4, 2.85, 0.22]} radius={0.09} position={[0, 0, 0]}>
          <NoiseMaterial kind="wood" color="#5c361a" repeat={[2, 1]} />
        </RBox>
        <mesh position={[0, 0, 0.12]}>
          <planeGeometry args={[4.95, 2.4]} />
          <meshStandardMaterial map={menuTex} roughness={0.78} />
        </mesh>
      </group>

      {/* Rounded Wooden Cafe Counter + Coffee Cups */}
      <group position={[5.6, 0, -6.5]}>
        <RBox args={[3.7, 2.2, 1.65]} radius={0.12} position={[0, 1.1, 0]}>
          <NoiseMaterial kind="wood" color="#5c3a21" repeat={[2, 1]} bumpScale={0.09} roughness={0.78} />
        </RBox>
        <RBox args={[3.95, 0.18, 1.88]} radius={0.07} position={[0, 2.26, 0]}>
          <NoiseMaterial kind="wood" color="#b88454" repeat={[2, 1]} roughness={0.55} />
        </RBox>
        {[-0.9, 0.1, 1.0].map((cx, idx) => (
          <mesh key={idx} position={[cx, 2.52, 0.2]}>
            <cylinderGeometry args={[0.14, 0.11, 0.34, 12]} />
            <meshStandardMaterial color={idx === 1 ? '#f59e0b' : '#f8fafc'} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Rounded Corner Potted Plant */}
      <group position={[-7.6, 0, -7.2]}>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.58, 0.42, 1.3, 14]} />
          <NoiseMaterial kind="stucco" color="#c26d4f" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <sphereGeometry args={[0.68, 12, 10]} />
          <NoiseMaterial kind="foliage" color="#2e6f40" roughness={0.85} />
        </mesh>
        <mesh position={[0.42, 1.6, 0.25]}>
          <sphereGeometry args={[0.42, 10, 8]} />
          <NoiseMaterial kind="foliage" color="#3f8f54" roughness={0.85} />
        </mesh>
      </group>

      {/* Hanging Warm Pendant Lamps */}
      {[-3.0, 2.5].map((lx) => (
        <group key={lx} position={[lx, 8.2, -5.2]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.6, 8]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.26, 0.76, 0.56, 16]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial color="#fff9db" emissive="#ffd86b" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
