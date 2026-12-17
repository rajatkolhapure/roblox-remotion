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

export interface SinTowerStreetProps {
  skyMode?: SkyMode;
  shaking?: boolean;
  showBrakePuddle?: boolean;
}

/**
 * Brand-new 3D town street where towering "sin skyscrapers" loom over
 * Ethan's tiny, flat 1-story cottage and the neighbor's open garage.
 */
export const SinTowerStreet: React.FC<SinTowerStreetProps> = ({
  skyMode = 'day',
  shaking = false,
  showBrakePuddle = true,
}) => {
  const frame = useCurrentFrame();
  const isNight = skyMode === 'night';
  const shakeX = shaking ? Math.sin(frame * 1.9) * 0.16 : 0;
  const shakeY = shaking ? Math.cos(frame * 2.5) * 0.1 : 0;

  return (
    <group position={[shakeX, shakeY, 0]}>
      <RobloxSkybox mode={skyMode} />
      {isNight && <fog attach="fog" args={['#090e1c', 22, 80]} />}

      {/* Asphalt Road & Sidewalks */}
      <RBox args={[64, 0.4, 14]} radius={0.08} position={[0, -0.2, 2.5]}>
        <NoiseMaterial kind="asphalt" color="#272c38" roughness={0.88} metalness={0.04} />
      </RBox>
      <RBox args={[64, 0.5, 42]} radius={0.1} position={[0, -0.25, -24]}>
        <NoiseMaterial kind="grass" color={isNight ? '#1b3526' : '#356b43'} roughness={0.92} metalness={0.0} />
      </RBox>
      <RBox args={[64, 0.32, 4.2]} radius={0.08} position={[0, -0.02, -5.8]}>
        <NoiseMaterial kind="concrete" color="#94a3b8" roughness={0.84} metalness={0.02} />
      </RBox>

      {/* Road Lane Markings */}
      {[-14, -7, 0, 7, 14].map((x) => (
        <RBox key={`lane-${x}`} args={[3.2, 0.04, 0.25]} radius={0.01} position={[x, 0.02, 2.5]} castShadow={false}>
          <meshStandardMaterial color="#facc15" roughness={0.6} />
        </RBox>
      ))}

      {/* === ETHAN'S TINY 1-STORY COTTAGE (Center-Left) === */}
      <group position={[-1.8, 0, -11.5]}>
        {/* Main 1-story body */}
        <RBox args={[7.4, 3.6, 5.8]} radius={0.14} position={[0, 1.8, 0]}>
          <NoiseMaterial kind="stucco" color="#f1f5f9" roughness={0.85} metalness={0.02} />
        </RBox>
        {/* Pitched Roof */}
        <RBox args={[8.1, 0.6, 6.4]} radius={0.12} position={[0, 3.85, 0]}>
          <NoiseMaterial kind="roof" color="#475569" roughness={0.78} metalness={0.08} />
        </RBox>
        <RBox args={[6.4, 1.1, 4.8]} radius={0.14} position={[0, 4.55, 0]}>
          <NoiseMaterial kind="roof" color="#334155" roughness={0.78} metalness={0.08} />
        </RBox>
        {/* Front Door & Porch */}
        <RBox args={[1.4, 2.5, 0.18]} radius={0.05} position={[0, 1.25, 2.92]}>
          <NoiseMaterial kind="wood" color="#78350f" roughness={0.72} metalness={0.05} />
        </RBox>
        <RBox args={[2.6, 0.24, 1.8]} radius={0.06} position={[0, 0.12, 3.7]}>
          <NoiseMaterial kind="concrete" color="#cbd5e1" roughness={0.8} metalness={0.02} />
        </RBox>
        {/* Warm Lit Windows */}
        {[-2.2, 2.2].map((wx) => (
          <RBox key={`win-${wx}`} args={[1.3, 1.2, 0.16]} radius={0.04} position={[wx, 2.0, 2.92]}>
            <meshStandardMaterial
              color={isNight ? '#fde047' : '#bae6fd'}
              emissive={isNight ? '#facc15' : '#000000'}
              emissiveIntensity={isNight ? 1.4 : 0}
              roughness={0.2}
            />
          </RBox>
        ))}
      </group>

      {/* === NEIGHBOR'S OPEN GARAGE & CAR WITH BRAKE FLUID PUDDLE (Right) === */}
      <group position={[9.2, 0, -10.2]}>
        {/* Garage Structure */}
        <RBox args={[6.2, 4.4, 5.4]} radius={0.14} position={[0, 2.2, 0]}>
          <NoiseMaterial kind="brick" color="#64748b" roughness={0.86} metalness={0.04} />
        </RBox>
        {/* Dark Garage Interior Recess */}
        <RBox args={[4.4, 3.1, 0.4]} radius={0.06} position={[0, 1.55, 2.6]}>
          <meshStandardMaterial color="#090d16" roughness={0.95} />
        </RBox>
        {/* Rolled-up Garage Door */}
        <RBox args={[4.5, 0.55, 0.25]} radius={0.05} position={[0, 3.25, 2.75]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.3} />
        </RBox>
        {/* Driveway */}
        <RBox args={[5.4, 0.08, 6.2]} radius={0.04} position={[0, 0.04, 5.4]}>
          <NoiseMaterial kind="concrete" color="#64748b" roughness={0.86} metalness={0.02} />
        </RBox>
        {/* Neighbor's Rounded Sedan */}
        <group position={[0, 0.45, 4.8]}>
          <RBox args={[2.3, 0.85, 4.2]} radius={0.22} position={[0, 0.35, 0]}>
            <meshStandardMaterial color="#b91c1c" roughness={0.28} metalness={0.45} />
          </RBox>
          <RBox args={[1.9, 0.72, 2.2]} radius={0.2} position={[0, 1.05, -0.2]}>
            <meshStandardMaterial color="#991b1b" roughness={0.28} metalness={0.45} />
          </RBox>
          {[
            [-1.1, 0.0, 1.3],
            [1.1, 0.0, 1.3],
            [-1.1, 0.0, -1.3],
            [1.1, 0.0, -1.3],
          ].map(([wx, wy, wz], idx) => (
            <mesh key={`wheel-${idx}`} position={[wx, wy, wz]} rotation={[0, 0, Math.PI * 0.5]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.3, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
          ))}
        </group>
        {/* Leaking Dark Glossy Brake Fluid Puddle */}
        {showBrakePuddle && (
          <mesh position={[-0.6, 0.09, 6.9]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[0.95, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.08} metalness={0.65} />
          </mesh>
        )}
      </group>

      {/* === TOWERING "SIN SKYSCRAPERS" LOOMING IN BACKGROUND === */}
      {[
        {x: -14.5, z: -13.5, w: 7.5, h: 28, col: '#334155', win: '#fde047'},
        {x: -24.0, z: -18.0, w: 8.5, h: 38, col: '#1e293b', win: '#38bdf8'},
        {x: 19.5, z: -15.5, w: 8.0, h: 34, col: '#312e81', win: '#facc15'},
        {x: -3.5, z: -27.5, w: 10.5, h: 62, col: '#0f172a', win: '#fbbf24'}, // Mayor's 80-story tower!
        {x: 11.5, z: -26.5, w: 8.5, h: 44, col: '#1e1b4b', win: '#f472b6'},
      ].map((t, idx) => (
        <group key={`tower-${idx}`} position={[t.x, 0, t.z]}>
          <RBox args={[t.w, t.h, t.w]} radius={0.2} position={[0, t.h * 0.5, 0]}>
            <NoiseMaterial kind="concrete" color={t.col} roughness={0.65} metalness={0.25} />
          </RBox>
          {/* Glowing Window Bands */}
          {Array.from({length: Math.floor(t.h / 4.2)}).map((_, row) => (
            <RBox
              key={`row-${row}`}
              args={[t.w + 0.14, 0.85, t.w + 0.14]}
              radius={0.04}
              position={[0, 3.0 + row * 4.0, 0]}
              castShadow={false}
            >
              <meshStandardMaterial
                color={t.win}
                emissive={t.win}
                emissiveIntensity={isNight ? 1.5 : 0.45}
                roughness={0.2}
              />
            </RBox>
          ))}
        </group>
      ))}

      {/* Streetlights */}
      {[-9.5, 4.5, 16.5].map((lx, idx) => (
        <group key={`lamp-${idx}`} position={[lx, 0, -4.0]}>
          <mesh position={[0, 3.2, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 6.4, 10]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 6.5, 0.4]}>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fde047"
              emissiveIntensity={isNight ? 2.4 : 0.4}
              toneMapped={false}
            />
          </mesh>
          {isNight && <pointLight position={[0, 6.0, 0.6]} color="#fde047" intensity={7} distance={16} />}
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};
