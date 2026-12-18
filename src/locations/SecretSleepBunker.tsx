import React, {useMemo} from 'react';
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
    const r = Math.min(radius, args[0] * 0.38, args[1] * 0.38, args[2] * 0.38);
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

export interface SecretSleepBunkerProps {
  /** Enable flashing red/blue police arrest lighting inside the bunker */
  alertLights?: boolean;
}

const PlushNightstand: React.FC<{position: [number, number, number]; alarmSpin?: boolean}> = ({
  position,
  alarmSpin = false,
}) => {
  const frame = useCurrentFrame();
  const ringTilt = alarmSpin ? Math.sin(frame * 1.4) * 0.16 : 0;

  return (
    <group position={position}>
      {/* Soft rounded wooden nightstand body */}
      <RBox args={[1.52, 1.5, 1.32]} radius={0.14} position={[0, 0.75, 0]}>
        <NoiseMaterial kind="wood" color="#6b4226" repeat={[2, 2]} bumpScale={0.09} roughness={0.78} />
      </RBox>
      <RBox args={[1.7, 0.15, 1.48]} radius={0.07} position={[0, 1.54, 0]}>
        <NoiseMaterial kind="wood" color="#8e5a36" repeat={[2, 2]} bumpScale={0.07} roughness={0.72} />
      </RBox>
      {/* Rounded brass drawer knob */}
      <mesh position={[0, 1.02, 0.7]}>
        <sphereGeometry args={[0.08, 10, 10]} />
        <NoiseMaterial kind="metal" color="#e0b13b" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Warm bedside lamp */}
      <mesh position={[-0.35, 1.85, -0.15]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 0.5, 14]} />
        <NoiseMaterial kind="metal" color="#d9a441" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[-0.35, 2.38, -0.15]} castShadow>
        <cylinderGeometry args={[0.32, 0.52, 0.62, 18]} />
        <NoiseMaterial kind="stucco" color="#fff3bf" repeat={[1, 1]} bumpScale={0.04} roughness={0.6} />
      </mesh>
      <pointLight position={[-0.35, 2.2, 0.1]} color="#ffd984" intensity={18} distance={12} />

      {/* Retro twin-bell alarm clock */}
      <group position={[0.38, 1.92, 0.18]} rotation={[0, -0.25, ringTilt]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 18]} />
          <NoiseMaterial kind="metal" color="#e03131" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.11]}>
          <cylinderGeometry args={[0.25, 0.25, 0.04, 18]} />
          <meshStandardMaterial color="#fff9db" roughness={0.4} />
        </mesh>
        <mesh position={[-0.22, 0.3, 0]} rotation={[0, 0, 0.5]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <NoiseMaterial kind="metal" color="#ffd43b" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0.22, 0.3, 0]} rotation={[0, 0, -0.5]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <NoiseMaterial kind="metal" color="#ffd43b" metalness={0.8} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
};

const RoyalLuxuryBed: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Rounded mahogany bed frame */}
    <RBox args={[5.45, 0.72, 6.45]} radius={0.18} position={[0, 0.45, 0]}>
      <NoiseMaterial kind="wood" color="#52301a" repeat={[3, 3]} bumpScale={0.1} roughness={0.8} />
    </RBox>
    {/* Plush rounded padded headboard */}
    <RBox args={[5.55, 3.65, 0.54]} radius={0.22} position={[0, 2.35, -3.05]}>
      <NoiseMaterial kind="fabric" color="#4a2575" repeat={[3, 2]} bumpScale={0.12} roughness={0.9} />
    </RBox>
    {/* Rounded gold headboard trim */}
    <RBox args={[5.75, 0.26, 0.6]} radius={0.11} position={[0, 4.18, -3.02]}>
      <NoiseMaterial kind="metal" color="#e0b13b" metalness={0.8} roughness={0.24} />
    </RBox>
    {/* Four golden corner posts with spherical finials */}
    {[
      [-2.55, 2.2, -3.0],
      [2.55, 2.2, -3.0],
      [-2.55, 1.3, 3.0],
      [2.55, 1.3, 3.0],
    ].map((p, i) => (
      <group key={i} position={p as [number, number, number]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.18, 0.22, i < 2 ? 4.2 : 2.4, 14]} />
          <NoiseMaterial kind="metal" color="#d9a441" metalness={0.76} roughness={0.28} />
        </mesh>
        <mesh position={[0, i < 2 ? 2.2 : 1.3, 0]}>
          <sphereGeometry args={[0.25, 12, 12]} />
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>
    ))}
    {/* Soft rounded mattress */}
    <RBox args={[4.92, 0.6, 5.92]} radius={0.22} position={[0, 1.02, 0.05]}>
      <NoiseMaterial kind="fabric" color="#f8f9fa" repeat={[3, 3]} bumpScale={0.06} roughness={0.85} />
    </RBox>
    {/* Plush rounded royal purple duvet */}
    <RBox args={[5.12, 0.48, 3.42]} radius={0.2} position={[0, 1.15, 1.35]}>
      <NoiseMaterial kind="fabric" color="#6c43d6" repeat={[3, 3]} bumpScale={0.1} roughness={0.88} />
    </RBox>
    {/* Folded rounded gold blanket accent */}
    <RBox args={[5.16, 0.22, 0.72]} radius={0.1} position={[0, 1.38, -0.05]}>
      <NoiseMaterial kind="fabric" color="#facc15" repeat={[3, 1]} bumpScale={0.07} roughness={0.82} />
    </RBox>
    {/* Oversized puffy squircle pillows */}
    {[-1.2, 1.2].map((px, i) => (
      <RBox
        key={i}
        args={[1.98, 0.48, 1.22]}
        radius={0.2}
        segments={4}
        position={[px, 1.46, -2.15]}
        rotation={[0.18, 0, 0]}
      >
        <NoiseMaterial kind="fabric" color="#ffffff" repeat={[1, 1]} bumpScale={0.05} roughness={0.88} />
      </RBox>
    ))}
  </group>
);

/**
 * Rich, plush rounded Underground Luxury Nap Bunker (`src/locations/SecretSleepBunker.tsx`).
 * Zero sharp boxes — puffy pillows, rounded royal bed, padded acoustic panels, warmer lighting.
 */
export const SecretSleepBunker: React.FC<SecretSleepBunkerProps> = ({alertLights = false}) => {
  const frame = useCurrentFrame();
  const sirenSwap = Math.floor(frame / 4) % 2 === 0;

  return (
    <group>
      <color attach="background" args={['#181a33']} />
      <fog attach="fog" args={['#1f2240', 22, 48]} />

      {/* Warm cozy bunker lighting (lifted slightly so back wall reads nicely) */}
      <ambientLight intensity={0.86} color="#f3edff" />
      <hemisphereLight args={['#ffe8b8', '#2a2748', 0.74]} />
      <pointLight position={[0, 8.0, -4.0]} color="#ffe5a3" intensity={50} distance={28} />
      <pointLight position={[0, 6.2, 3.5]} color="#e6dcff" intensity={26} distance={22} />
      <directionalLight position={[4, 9, 6]} intensity={0.95} color="#fff3d6" />

      {alertLights && (
        <>
          <pointLight
            position={[-6, 7.2, 3]}
            color="#ff2a2a"
            intensity={sirenSwap ? 40 : 4}
            distance={24}
          />
          <pointLight
            position={[6, 7.2, 3]}
            color="#2a7bff"
            intensity={!sirenSwap ? 40 : 4}
            distance={24}
          />
        </>
      )}

      {/* Floor & Rounded Royal Purple Carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 28]} />
        <NoiseMaterial kind="wood" color="#4a3529" repeat={[10, 10]} bumpScale={0.09} roughness={0.76} />
      </mesh>
      <RBox args={[9.4, 0.06, 14.5]} radius={0.03} position={[0, 0.03, -0.5]}>
        <NoiseMaterial kind="fabric" color="#4c287a" repeat={[4, 6]} bumpScale={0.1} roughness={0.92} />
      </RBox>
      <RBox args={[9.8, 0.05, 14.9]} radius={0.025} position={[0, 0.025, -0.5]}>
        <NoiseMaterial kind="metal" color="#e0b13b" metalness={0.7} roughness={0.3} />
      </RBox>

      {/* Rounded Soundproof Padded Acoustic Walls */}
      <RBox args={[26, 11.5, 1.2]} radius={0.12} position={[0, 5.5, -11.5]}>
        <NoiseMaterial kind="stucco" color="#2e3559" repeat={[8, 4]} bumpScale={0.15} roughness={0.9} />
      </RBox>
      <RBox args={[26, 11.5, 1.2]} radius={0.12} position={[0, 5.5, 12.5]}>
        <NoiseMaterial kind="stucco" color="#252b49" repeat={[8, 4]} bumpScale={0.15} roughness={0.9} />
      </RBox>
      <RBox args={[1.2, 11.5, 25]} radius={0.12} position={[-11.8, 5.5, 0.5]}>
        <NoiseMaterial kind="stucco" color="#282f50" repeat={[8, 4]} bumpScale={0.15} roughness={0.9} />
      </RBox>
      <RBox args={[1.2, 11.5, 25]} radius={0.12} position={[11.8, 5.5, 0.5]}>
        <NoiseMaterial kind="stucco" color="#282f50" repeat={[8, 4]} bumpScale={0.15} roughness={0.9} />
      </RBox>

      {/* Plush Rounded Acoustic Panels on Back Wall (framing the bed) */}
      {[-8.5, -6.2, -3.9, 3.9, 6.2, 8.5].map((ax) =>
        [2.2, 4.4, 6.6].map((ay) => (
          <RBox key={`${ax}-${ay}`} args={[1.82, 1.82, 0.42]} radius={0.16} position={[ax, ay, -10.72]}>
            <NoiseMaterial kind="fabric" color="#3e4778" repeat={[2, 2]} bumpScale={0.14} roughness={0.92} />
          </RBox>
        )),
      )}

      {/* Gold Horizontal Accent Trim Strip on Back Wall */}
      <RBox args={[22, 0.18, 0.2]} radius={0.07} position={[0, 7.9, -10.8]}>
        <NoiseMaterial kind="metal" color="#e0b13b" metalness={0.78} roughness={0.26} />
      </RBox>

      {/* Ceiling & Rounded Wood Soundproof Beams */}
      <RBox args={[25, 0.8, 25]} radius={0.1} position={[0, 11.0, 0.5]}>
        <NoiseMaterial kind="concrete" color="#1f233b" repeat={[6, 6]} bumpScale={0.1} roughness={0.9} />
      </RBox>
      {[-7.5, -2.5, 2.5, 7.5].map((az) => (
        <RBox key={az} args={[22.4, 0.88, 0.94]} radius={0.16} position={[0, 10.2, az]}>
          <NoiseMaterial kind="wood" color="#52331f" repeat={[6, 1]} bumpScale={0.1} roughness={0.8} />
        </RBox>
      ))}

      {/* Giant Open Soundproof Steel Hatch on Left Back Corner */}
      <group position={[-8.2, 3.4, -10.2]} rotation={[0, 0.55, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[2.8, 2.8, 0.55, 28]} />
          <NoiseMaterial kind="metal" color="#5c667a" repeat={[2, 2]} metalness={0.75} roughness={0.34} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.34]}>
          <cylinderGeometry args={[1.4, 1.4, 0.16, 20]} />
          <NoiseMaterial kind="fabric" color="#4a2575" roughness={0.88} />
        </mesh>
      </group>

      {/* Centerpiece Plush Royal Bed + Rounded Nightstands */}
      <RoyalLuxuryBed position={[0, 0, -6.2]} />
      <PlushNightstand position={[-4.2, 0, -8.2]} alarmSpin={alertLights} />
      <PlushNightstand position={[4.2, 0, -8.2]} alarmSpin={alertLights} />

      {/* Giant Golden Sound-Muffling Chandelier / Dome */}
      <group position={[0, 9.2, -6.2]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 1.8, 10]} />
          <NoiseMaterial kind="metal" color="#d9a441" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.9, 2.4, 0.9, 24]} />
          <NoiseMaterial kind="metal" color="#e0b13b" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.4, 0]}>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshStandardMaterial color="#fff9db" emissive="#ffd97d" emissiveIntensity={2.2} />
        </mesh>
      </group>
    </group>
  );
};
