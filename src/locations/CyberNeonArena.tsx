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

export interface CyberNeonArenaProps {
  mood?: SkyMode;
  neonColor?: string;
}

/**
 * High-altitude cyberpunk / sci-fi neon rooftop arena with glowing pylons,
 * holographic screens, vents/crates, railings, and detailed skyline.
 */
export const CyberNeonArena: React.FC<CyberNeonArenaProps> = ({
  mood = 'night',
  neonColor = '#22d3ee',
}) => {
  const frame = useCurrentFrame();
  const hoverY = Math.sin(frame * 0.05) * 0.28;

  return (
    <group>
      <RobloxSkybox mode={mood} />
      <fog attach="fog" args={['#090d1f', 18, 68]} />

      {/* Main Metallic Rooftop Platform + Recessed Arena Pad */}
      <RBox args={[24, 1.2, 24]} radius={0.14} position={[0, -0.6, 0]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.44} metalness={0.62} repeat={[6, 6]} bumpScale={0.07} />
      </RBox>
      <RBox args={[14, 0.08, 14]} radius={0.04} position={[0, -0.025, -0.4]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#172033" roughness={0.38} metalness={0.68} repeat={[4, 4]} bumpScale={0.05} />
      </RBox>
      <mesh position={[0, 0.021, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.45, 36]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.021, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.4, 5.58, 8]} />
        <meshStandardMaterial color="#d946ef" emissive="#d946ef" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>

      {/* Neon Perimeter Trim */}
      {[-11.4, 11.4].map((x) => (
        <RBox key={`trim-x-${x}`} args={[0.25, 0.12, 22.8]} radius={0.04} position={[x, 0.05, 0]} castShadow={false}>
          <meshStandardMaterial
            color={neonColor}
            emissive={neonColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </RBox>
      ))}
      {[-11.4, 11.4].map((z) => (
        <RBox key={`trim-z-${z}`} args={[22.8, 0.12, 0.25]} radius={0.04} position={[0, 0.05, z]} castShadow={false}>
          <meshStandardMaterial
            color="#d946ef"
            emissive="#d946ef"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </RBox>
      ))}

      {/* Rooftop Perimeter Safety Railings */}
      {[-11.55, 11.55].map((x) => (
        <group key={`rail-side-${x}`}>
          <RBox args={[0.14, 0.12, 22.2]} radius={0.04} position={[x, 1.35, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.34} />
          </RBox>
          <RBox args={[0.1, 0.08, 22.2]} radius={0.03} position={[x, 0.72, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#475569" metalness={0.74} roughness={0.38} />
          </RBox>
          {[-9, -4.5, 0, 4.5, 9].map((rz) => (
            <RBox key={rz} args={[0.18, 1.4, 0.18]} radius={0.04} position={[x, 0.7, rz]}>
              <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.36} />
            </RBox>
          ))}
        </group>
      ))}
      <RBox args={[22.8, 0.12, 0.14]} radius={0.04} position={[0, 1.35, -11.55]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.34} />
      </RBox>
      {[-9, -6, 6, 9].map((rx) => (
        <RBox key={`bpost-${rx}`} args={[0.18, 1.4, 0.18]} radius={0.04} position={[rx, 0.7, -11.55]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.36} />
        </RBox>
      ))}

      {/* Corner Energy Pylons with Textured Metal & Collar Rings */}
      {[
        [-8.5, -8.5],
        [8.5, -8.5],
        [-8.5, 8.5],
        [8.5, 8.5],
      ].map(([x, z], idx) => (
        <group key={`pylon-${idx}`} position={[x, 0, z]}>
          <RBox args={[2.0, 0.55, 2.0]} radius={0.1} position={[0, 0.275, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.38} metalness={0.72} bumpScale={0.07} />
          </RBox>
          <RBox args={[1.4, 6.2, 1.4]} radius={0.12} position={[0, 3.1, 0]}>
            <NoiseMaterial kind="metal" color="#243248" roughness={0.34} metalness={0.76} bumpScale={0.08} />
          </RBox>
          <RBox args={[1.56, 0.24, 1.56]} radius={0.05} position={[0, 5.1, 0]} castShadow={false}>
            <meshStandardMaterial
              color={idx % 2 === 0 ? neonColor : '#e879f9'}
              emissive={idx % 2 === 0 ? neonColor : '#e879f9'}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </RBox>
          <mesh position={[0, 6.9 + hoverY, 0]}>
            <octahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? neonColor : '#e879f9'}
              emissive={idx % 2 === 0 ? neonColor : '#e879f9'}
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
          <pointLight
            position={[0, 6.6, 0]}
            color={idx % 2 === 0 ? neonColor : '#e879f9'}
            intensity={12}
            distance={18}
          />
        </group>
      ))}

      {/* Rooftop AC Vents & Tech Supply Crates (Outer Midground) */}
      {[
        [-9.8, 0, -2.5, 0],
        [9.8, 0, -2.5, Math.PI],
      ].map(([vx, vy, vz, ry], idx) => (
        <group key={`vent-${idx}`} position={[vx, vy, vz]} rotation={[0, ry, 0]}>
          <RBox args={[1.6, 1.45, 2.8]} radius={0.09} position={[0, 0.725, 0]}>
            <NoiseMaterial kind="metal" color="#273449" metalness={0.62} roughness={0.44} bumpScale={0.08} />
          </RBox>
          {[-0.75, 0.75].map((lz) => (
            <mesh key={lz} position={[0.82, 0.78, lz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.42, 0.42, 0.08, 14]} />
              <NoiseMaterial kind="metal" color="#0f172a" metalness={0.8} roughness={0.32} />
            </mesh>
          ))}
        </group>
      ))}
      <RBox args={[1.4, 0.95, 1.3]} radius={0.07} position={[-9.4, 0.475, 4.2]} rotation={[0, 0.2, 0]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.58} roughness={0.46} />
      </RBox>
      <RBox args={[1.1, 0.75, 1.1]} radius={0.07} position={[9.5, 0.375, 3.8]} rotation={[0, -0.35, 0]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.58} roughness={0.46} />
      </RBox>

      {/* Back Holographic Archway + Flanking Holo-Billboards */}
      <RBox args={[1.1, 8.2, 1.1]} radius={0.1} position={[-5.2, 4.1, -9.2]}>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.36} metalness={0.76} bumpScale={0.07} />
      </RBox>
      <RBox args={[1.1, 8.2, 1.1]} radius={0.1} position={[5.2, 4.1, -9.2]}>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.36} metalness={0.76} bumpScale={0.07} />
      </RBox>
      <RBox args={[11.6, 1.0, 1.2]} radius={0.1} position={[0, 8.2, -9.2]}>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.36} metalness={0.76} bumpScale={0.07} />
      </RBox>
      <mesh position={[0, 4.4, -9.2]}>
        <torusGeometry args={[2.8, 0.14, 12, 36]} />
        <meshStandardMaterial
          color={neonColor}
          emissive={neonColor}
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>
      {[-7.2, 7.2].map((sx, idx) => (
        <group key={`holo-${idx}`} position={[sx, 4.6, -9.2]} rotation={[0, sx < 0 ? 0.35 : -0.35, 0]}>
          {/* Grounded support post connecting billboard to rooftop deck */}
          <RBox args={[0.26, 3.0, 0.26]} radius={0.04} position={[0, -3.1, -0.04]}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.76} roughness={0.36} />
          </RBox>
          <RBox args={[0.9, 0.18, 0.7]} radius={0.04} position={[0, -4.51, -0.04]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.72} roughness={0.4} />
          </RBox>
          <RBox args={[2.4, 3.4, 0.16]} radius={0.05} castShadow={false}>
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.72} roughness={0.32} />
          </RBox>
          <RBox args={[2.05, 3.0, 0.06]} radius={0.025} position={[0, 0, 0.1]} castShadow={false}>
            <meshStandardMaterial
              color={idx === 0 ? '#d946ef' : neonColor}
              emissive={idx === 0 ? '#d946ef' : neonColor}
              emissiveIntensity={0.85}
              transparent
              opacity={0.75}
            />
          </RBox>
        </group>
      ))}

      {/* Distant Glowing City Skyline Silhouettes with Window Bands */}
      {[
        [-18, -24, 22, '#38bdf8'],
        [-8, -28, 28, '#e879f9'],
        [6, -26, 25, '#22d3ee'],
        [18, -23, 20, '#818cf8'],
        [-28, -20, 17, '#a855f7'],
        [27, -21, 19, '#38bdf8'],
      ].map(([x, z, h, col], idx) => (
        <group key={`sky-${idx}`} position={[x as number, 0, z as number]}>
          <RBox args={[6.5, h as number, 6.5]} radius={0.18} position={[0, (h as number) * 0.5 - 6, 0]} castShadow={false}>
            <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.62} metalness={0.42} repeat={[2, 5]} />
          </RBox>
          <RBox args={[6.7, 0.28, 6.7]} radius={0.05} position={[0, (h as number) - 6.3, 0]} castShadow={false}>
            <meshStandardMaterial
              color={col as string}
              emissive={col as string}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </RBox>
          {[0.32, 0.52, 0.72].map((frac) => (
            <RBox
              key={frac}
              args={[5.2, 0.22, 6.62]}
              radius={0.04}
              position={[0, (h as number) * frac - 6, 0]}
              castShadow={false}
            >
              <meshStandardMaterial
                color={col as string}
                emissive={col as string}
                emissiveIntensity={0.65}
                transparent
                opacity={0.7}
              />
            </RBox>
          ))}
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};
