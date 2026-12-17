import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox} from '../components/RobloxSkybox';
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

export interface InvertedAbyssBasementProps {
  floorDepth?: 'hatch' | 'stairwell' | 'floor150';
}

/**
 * Brand-new interior underground stairwell & Floor -150 abyssal chamber.
 * Bounds: x: +-8.5, y: 0.9..8.6, z: -9.5..+9.5
 */
export const InvertedAbyssBasement: React.FC<InvertedAbyssBasementProps> = ({
  floorDepth = 'floor150',
}) => {
  const frame = useCurrentFrame();
  const flicker = 1.2 + Math.sin(frame * 0.45) * 0.35 + Math.cos(frame * 1.1) * 0.25;

  return (
    <group>
      <RobloxSkybox mode="night" />
      <fog attach="fog" args={['#05070d', 8, 30]} />

      <ambientLight intensity={0.22} color="#64748b" />
      <directionalLight
        position={[2, 10, 4]}
        intensity={0.95}
        color="#93c5fd"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 7.2, -3.5]} color="#fca5a5" intensity={5.5 * flicker} distance={15} />
      <pointLight position={[-4.5, 5.5, 1.5]} color="#38bdf8" intensity={4.0} distance={14} />

      {/* Cracked Damp Concrete Floor, Walls, Ceiling */}
      <RBox args={[21, 0.6, 22]} radius={0.08} position={[0, -0.3, 0]}>
        <NoiseMaterial kind="concrete" color="#181b22" roughness={0.88} metalness={0.12} />
      </RBox>
      <RBox args={[21, 10.4, 1.0]} radius={0.12} position={[0, 4.9, -10.5]}>
        <NoiseMaterial kind="concrete" color="#11151d" roughness={0.86} metalness={0.1} />
      </RBox>
      <RBox args={[1.0, 10.4, 22]} radius={0.12} position={[-9.8, 4.9, 0]}>
        <NoiseMaterial kind="concrete" color="#0f131b" roughness={0.88} metalness={0.1} />
      </RBox>
      <RBox args={[1.0, 10.4, 22]} radius={0.12} position={[9.8, 4.9, 0]}>
        <NoiseMaterial kind="concrete" color="#0f131b" roughness={0.88} metalness={0.1} />
      </RBox>
      <RBox args={[21, 0.8, 22]} radius={0.1} position={[0, 9.8, 0]}>
        <NoiseMaterial kind="concrete" color="#090c12" roughness={0.9} metalness={0.1} />
      </RBox>

      {/* Concrete Stairwell Descending From Ceiling Hatch (Left-Back) */}
      <group position={[-5.4, 0, -5.8]}>
        {Array.from({length: 12}).map((_, step) => (
          <RBox
            key={`step-${step}`}
            args={[2.8, 0.45, 0.85]}
            radius={0.05}
            position={[0, 0.25 + step * 0.58, -step * 0.35 + 1.8]}
          >
            <NoiseMaterial kind="concrete" color="#272c38" roughness={0.88} metalness={0.08} />
          </RBox>
        ))}
        {/* Rusted Steel Hatch Door Open Above */}
        {floorDepth === 'hatch' && (
          <RBox args={[3.0, 0.22, 2.8]} radius={0.05} position={[0, 8.6, -1.8]} rotation={[-0.75, 0, 0]}>
            <meshStandardMaterial color="#7c2d12" roughness={0.75} metalness={0.65} />
          </RBox>
        )}
      </group>

      {/* Locked Heavy Iron Cell Doors Along Back & Right Walls */}
      {[
        {pos: [0.5, 2.6, -9.8] as [number, number, number], rotY: 0, light: '#ef4444'},
        {pos: [5.4, 2.6, -9.8] as [number, number, number], rotY: 0, light: '#f59e0b'},
        {pos: [9.1, 2.6, -3.5] as [number, number, number], rotY: -Math.PI * 0.5, light: '#ef4444'},
        {pos: [9.1, 2.6, 2.5] as [number, number, number], rotY: -Math.PI * 0.5, light: '#dc2626'},
      ].map((door, idx) => (
        <group key={`door-${idx}`} position={door.pos} rotation={[0, door.rotY, 0]}>
          <RBox args={[3.0, 5.2, 0.45]} radius={0.08} position={[0, 0, 0]}>
            <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.72} />
          </RBox>
          {/* Iron Bar Grate Window */}
          {[-0.45, 0, 0.45].map((bx) => (
            <mesh key={bx} position={[bx, 1.1, 0.25]}>
              <cylinderGeometry args={[0.045, 0.045, 1.0, 8]} />
              <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.85} />
            </mesh>
          ))}
          {/* Red Warning Bulb */}
          <mesh position={[0, 2.8, 0.25]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial
              color={door.light}
              emissive={door.light}
              emissiveIntensity={2.4 * flicker}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Rusted Pipes & Concrete Support Pillars */}
      {[-8.8, 8.8].map((px) => (
        <RBox key={`pil-${px}`} args={[0.9, 9.4, 0.9]} radius={0.1} position={[px, 4.7, -6.2]}>
          <NoiseMaterial kind="concrete" color="#1e2430" roughness={0.86} metalness={0.12} />
        </RBox>
      ))}
      <mesh position={[0, 8.4, -9.6]} rotation={[0, 0, Math.PI * 0.5]}>
        <cylinderGeometry args={[0.2, 0.2, 18.5, 12]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.68} metalness={0.55} />
      </mesh>

      {/* Damp Floor Puddle */}
      <mesh position={[1.4, 0.02, -1.8]} rotation={[-Math.PI * 0.5, 0, 0]}>
        <circleGeometry args={[1.6, 20]} />
        <meshStandardMaterial color="#0f172a" roughness={0.08} metalness={0.7} />
      </mesh>

      <CinematicPostProcessing />
    </group>
  );
};
