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
  radius = 0.1,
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

function makeVaultSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e2433';
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = '#e0b13b';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 740, 164);
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 50px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CITY RESERVE  •  VAULT 01', 384, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface MayorsVaultProps {
  /** Enable flashing red/blue police arrest lighting inside the vault */
  alertLights?: boolean;
}

const GoldBarPyramid: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => {
  // Single shared rounded gold ingot geometry for zero overhead in CI
  const ingotGeo = useMemo(
    () => new RoundedBoxGeometry(1.06, 0.52, 0.58, 3, 0.11),
    [],
  );
  const rows = [
    {y: 0.3, countX: 5, countZ: 3},
    {y: 0.86, countX: 4, countZ: 2},
    {y: 1.42, countX: 3, countZ: 2},
    {y: 1.98, countX: 2, countZ: 1},
    {y: 2.54, countX: 1, countZ: 1},
  ];
  return (
    <group position={position} scale={scale}>
      {rows.map((r, ri) =>
        Array.from({length: r.countX}).map((_, xi) =>
          Array.from({length: r.countZ}).map((__, zi) => {
            const x = (xi - (r.countX - 1) / 2) * 1.18;
            const z = (zi - (r.countZ - 1) / 2) * 0.72;
            return (
              <mesh
                key={`${ri}-${xi}-${zi}`}
                geometry={ingotGeo}
                position={[x, r.y, z]}
                castShadow
                receiveShadow
              >
                <NoiseMaterial
                  kind="metal"
                  color="#fbbf24"
                  repeat={[1, 1]}
                  metalness={0.82}
                  roughness={0.22}
                  bumpScale={0.04}
                />
              </mesh>
            );
          }),
        ),
      )}
    </group>
  );
};

const CashStackPile: React.FC<{position: [number, number, number]; rotY?: number}> = ({
  position,
  rotY = 0,
}) => {
  const billGeo = useMemo(
    () => new RoundedBoxGeometry(1.25, 0.3, 0.65, 3, 0.06),
    [],
  );
  const bandGeo = useMemo(
    () => new RoundedBoxGeometry(0.32, 0.32, 0.68, 2, 0.04),
    [],
  );
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[0, 0.32, 0.64, 0.96, 1.28].map((y, i) => (
        <group
          key={i}
          position={[((i % 2) - 0.5) * 0.14, y + 0.16, ((i % 3) - 1) * 0.08]}
          rotation={[0, i * 0.12, 0]}
        >
          <mesh geometry={billGeo} castShadow receiveShadow>
            <NoiseMaterial kind="stucco" color="#2f9e44" repeat={[1, 1]} bumpScale={0.06} roughness={0.8} />
          </mesh>
          <mesh geometry={bandGeo} position={[0, 0, 0]}>
            <meshStandardMaterial color="#f8f9fa" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const SpinningGoldCoin: React.FC<{
  position: [number, number, number];
  scale?: number;
  phase?: number;
}> = ({position, scale = 1, phase = 0}) => {
  const frame = useCurrentFrame();
  const rotY = frame * 0.11 + phase;
  const bob = Math.sin(frame * 0.14 + phase) * 0.12;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotY, 0]} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.12, 24]} />
        <meshStandardMaterial
          color="#ffd43b"
          emissive="#f59f00"
          emissiveIntensity={0.45}
          metalness={0.82}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.04, 10, 24]} />
        <meshStandardMaterial color="#fff3bf" metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.14, 20]} />
        <meshStandardMaterial color="#fff3bf" metalness={0.6} roughness={0.28} />
      </mesh>
    </group>
  );
};

/**
 * Rich, rounded 3D Underground Secret Vault (`src/locations/MayorsVault.tsx`).
 * Zero sharp boxes — rounded gold ingots, cash stacks, steel arches, velvet runner & Reserve plaque.
 */
export const MayorsVault: React.FC<MayorsVaultProps> = ({alertLights = false}) => {
  const frame = useCurrentFrame();
  const sirenSwap = Math.floor(frame / 4) % 2 === 0;
  const signTex = useMemo(() => makeVaultSignTexture(), []);

  return (
    <group>
      <color attach="background" args={['#141824']} />
      <fog attach="fog" args={['#181d2c', 22, 48]} />

      {/* Warm dramatic golden vault lighting */}
      <ambientLight intensity={0.72} color="#eef0f8" />
      <hemisphereLight args={['#fff0bd', '#2d3347', 0.68]} />
      <pointLight position={[0, 8.2, -4.5]} color="#ffe285" intensity={56} distance={28} />
      <pointLight position={[-5.5, 7.6, 2.5]} color="#fff5d6" intensity={30} distance={24} />
      <pointLight position={[5.5, 7.6, 2.5]} color="#fff5d6" intensity={30} distance={24} />
      <directionalLight position={[4, 9, 6]} intensity={0.95} color="#fff7e0" />

      {alertLights && (
        <>
          <pointLight
            position={[-6, 7.2, 4]}
            color="#ff2a2a"
            intensity={sirenSwap ? 36 : 4}
            distance={22}
          />
          <pointLight
            position={[6, 7.2, 4]}
            color="#2a7bff"
            intensity={!sirenSwap ? 36 : 4}
            distance={22}
          />
        </>
      )}

      {/* Vault Floor + Rounded Red Velvet Runner & Gold Trim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 28]} />
        <NoiseMaterial kind="concrete" color="#2e3444" repeat={[10, 10]} bumpScale={0.08} roughness={0.62} />
      </mesh>
      <RBox args={[3.6, 0.06, 16]} radius={0.025} position={[0, 0.03, 0.5]}>
        <NoiseMaterial kind="fabric" color="#8b1e24" repeat={[2, 8]} bumpScale={0.08} roughness={0.9} />
      </RBox>
      {[-1.85, 1.85].map((gx) => (
        <RBox key={gx} args={[0.18, 0.07, 16]} radius={0.03} position={[gx, 0.04, 0.5]}>
          <NoiseMaterial kind="metal" color="#e0b13b" metalness={0.74} roughness={0.28} />
        </RBox>
      ))}

      {/* Rounded Reinforced Stone-Brick Vault Walls & Ceiling */}
      <RBox args={[26, 11.5, 1.2]} radius={0.12} position={[0, 5.5, -11.5]}>
        <NoiseMaterial kind="brick" color="#394359" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[26, 11.5, 1.2]} radius={0.12} position={[0, 5.5, 12.5]}>
        <NoiseMaterial kind="brick" color="#2c3345" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[1.2, 11.5, 25]} radius={0.12} position={[-11.8, 5.5, 0.5]}>
        <NoiseMaterial kind="brick" color="#323b50" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[1.2, 11.5, 25]} radius={0.12} position={[11.8, 5.5, 0.5]}>
        <NoiseMaterial kind="brick" color="#323b50" repeat={[8, 4]} bumpScale={0.14} roughness={0.84} />
      </RBox>
      <RBox args={[25, 0.8, 25]} radius={0.1} position={[0, 11.0, 0.5]}>
        <NoiseMaterial kind="concrete" color="#1e2433" repeat={[6, 6]} bumpScale={0.1} roughness={0.9} />
      </RBox>

      {/* Rounded Steel Arches & Pillars */}
      {[-7.5, -2.5, 2.5, 7.5].map((az) => (
        <group key={az} position={[0, 0, az]}>
          <RBox args={[1.15, 10.6, 1.15]} radius={0.18} position={[-10.8, 5.2, 0]}>
            <NoiseMaterial kind="metal" color="#4f5b73" repeat={[1, 4]} metalness={0.62} roughness={0.38} />
          </RBox>
          <RBox args={[1.15, 10.6, 1.15]} radius={0.18} position={[10.8, 5.2, 0]}>
            <NoiseMaterial kind="metal" color="#4f5b73" repeat={[1, 4]} metalness={0.62} roughness={0.38} />
          </RBox>
          <RBox args={[22.4, 0.9, 1.0]} radius={0.16} position={[0, 10.2, 0]}>
            <NoiseMaterial kind="metal" color="#4f5b73" repeat={[6, 1]} metalness={0.62} roughness={0.38} />
          </RBox>
        </group>
      ))}

      {/* Reserve Vault Plaque on Back Wall above the Gold Pyramid */}
      <group position={[0, 8.2, -10.8]}>
        <RBox args={[7.4, 1.9, 0.24]} radius={0.09} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#d9a441" metalness={0.78} roughness={0.28} />
        </RBox>
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[6.9, 1.5]} />
          <meshStandardMaterial map={signTex} roughness={0.5} />
        </mesh>
      </group>

      {/* Giant Open Circular Steel Vault Door on Back-Left Wall */}
      <group position={[-7.6, 3.6, -10.4]} rotation={[0, 0.52, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[3.1, 3.1, 0.55, 28]} />
          <NoiseMaterial kind="metal" color="#6c778c" repeat={[2, 2]} metalness={0.76} roughness={0.32} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.34]}>
          <cylinderGeometry args={[1.2, 1.2, 0.16, 20]} />
          <NoiseMaterial kind="metal" color="#d9a441" metalness={0.8} roughness={0.25} />
        </mesh>
        {[0, 1, 2, 3].map((spoke) => (
          <RBox
            key={spoke}
            args={[2.6, 0.24, 0.16]}
            radius={0.07}
            position={[0, 0, 0.45]}
            rotation={[0, 0, (spoke * Math.PI) / 4]}
          >
            <NoiseMaterial kind="metal" color="#ffd43b" metalness={0.82} roughness={0.22} />
          </RBox>
        ))}
      </group>

      {/* Rounded Gold Bullion Mountains & Cash Stacks */}
      <GoldBarPyramid position={[0, 0, -8.2]} scale={1.38} />
      <GoldBarPyramid position={[-6.4, 0, -4.6]} scale={1.1} />
      <GoldBarPyramid position={[6.4, 0, -4.6]} scale={1.1} />
      <GoldBarPyramid position={[-7.2, 0, 0.8]} scale={0.95} />
      <GoldBarPyramid position={[7.2, 0, 0.8]} scale={0.95} />

      <CashStackPile position={[-4.2, 0, -6.4]} rotY={0.3} />
      <CashStackPile position={[4.2, 0, -6.4]} rotY={-0.25} />
      <CashStackPile position={[-5.2, 0, -1.8]} rotY={0.6} />
      <CashStackPile position={[5.2, 0, -1.8]} rotY={-0.55} />
      <CashStackPile position={[-3.2, 0, -8.5]} rotY={0.15} />
      <CashStackPile position={[3.2, 0, -8.5]} rotY={-0.18} />

      <SpinningGoldCoin position={[-3.4, 2.3, -5.2]} scale={0.9} phase={0.0} />
      <SpinningGoldCoin position={[3.4, 2.5, -5.2]} scale={0.9} phase={1.7} />
      <SpinningGoldCoin position={[0.0, 4.9, -8.0]} scale={1.25} phase={3.1} />

      {/* Overhead Hanging Industrial Lamps */}
      {[-4.5, 0, 4.5].map((lx) => (
        <group key={lx} position={[lx, 9.6, -4.5]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 1.2, 10]} />
            <NoiseMaterial kind="metal" color="#222733" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.35, 0.85, 0.55, 18]} />
            <NoiseMaterial kind="metal" color="#343b4d" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.32, 14, 14]} />
            <meshStandardMaterial color="#fff8d6" emissive="#ffd86b" emissiveIntensity={2.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
