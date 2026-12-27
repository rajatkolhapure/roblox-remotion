import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER} from '../config/renderMode';

const SEG = IS_FAST_RENDER ? 2 : 4;

const RoundedPart: React.FC<{
  args: [number, number, number];
  radius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = 0.08,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.35, args[1] * 0.35, args[2] * 0.35);
    return new RoundedBoxGeometry(args[0], args[1], args[2], SEG, r);
  }, [args[0], args[1], args[2], radius]);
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

export interface ForestPropBaseProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

/**
 * Rounded stone-ring campfire with crossed charred logs, glowing ember bed,
 * and deterministic multi-layer animated flames.
 */
export const TrailCampfire: React.FC<ForestPropBaseProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const flickerA = 0.88 + Math.sin(frame * 0.34) * 0.14 + Math.cos(frame * 0.19) * 0.06;
  const flickerB = 0.92 + Math.sin(frame * 0.41 + 1.4) * 0.16;
  const flickerC = 0.85 + Math.cos(frame * 0.28 + 2.3) * 0.18;
  const swayX = Math.sin(frame * 0.22) * 0.06;
  const swayZ = Math.cos(frame * 0.26) * 0.05;

  const stones = useMemo(() => {
    return Array.from({length: 10}, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const r = 1.05 + (i % 2 === 0 ? 0.04 : -0.05);
      return {
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        rotY: -a + 0.3,
        sx: 0.46 + (i % 3) * 0.07,
        sy: 0.28 + ((i + 1) % 2) * 0.08,
        sz: 0.36 + (i % 2) * 0.06,
      };
    });
  }, []);

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Ash & soil bed */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[1.0, 1.12, 0.12, 16]} />
        <NoiseMaterial kind="concrete" color="#292524" roughness={0.95} metalness={0.0} />
      </mesh>

      {/* Glowing ember core */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.62, 0.72, 0.09, 12]} />
        <meshStandardMaterial
          color="#ea580c"
          emissive="#f97316"
          emissiveIntensity={1.65 + Math.sin(frame * 0.21) * 0.35}
          roughness={0.8}
        />
      </mesh>

      {/* Ring of rounded stones */}
      {stones.map((s, idx) => (
        <RoundedPart
          key={`stone-${idx}`}
          args={[s.sx, s.sy, s.sz]}
          radius={0.09}
          position={[s.x, s.sy * 0.48, s.z]}
          rotation={[0, s.rotY, 0]}
        >
          <NoiseMaterial
            kind="concrete"
            color={idx % 2 === 0 ? '#64748b' : '#475569'}
            roughness={0.9}
            metalness={0.04}
          />
        </RoundedPart>
      ))}

      {/* Crossed charred logs */}
      {[0, 1.05, 2.1, -0.55].map((ang, i) => (
        <group
          key={`log-${i}`}
          position={[0, 0.22 + (i % 2) * 0.09, 0]}
          rotation={[0.08 * (i % 2 === 0 ? 1 : -1), ang, 0.18]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.11, 0.13, 1.38, 10]} />
            <NoiseMaterial kind="bark" color="#3b2314" roughness={0.92} metalness={0.0} />
          </mesh>
        </group>
      ))}

      {/* Animated layered flames */}
      <group position={[swayX, 0.26, swayZ]}>
        <mesh position={[0, 0.56 * flickerA, 0]} scale={[1, flickerA, 1]}>
          <coneGeometry args={[0.48, 1.15, 10]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#ea580c"
            emissiveIntensity={2.1}
            roughness={0.4}
          />
        </mesh>
        <mesh
          position={[-0.22, 0.36 * flickerB, 0.12]}
          rotation={[0.12, 0.4, 0.22]}
          scale={[0.8, flickerB, 0.8]}
        >
          <coneGeometry args={[0.3, 0.78, 8]} />
          <meshStandardMaterial
            color="#fb923c"
            emissive="#f97316"
            emissiveIntensity={2.2}
            roughness={0.4}
          />
        </mesh>
        <mesh
          position={[0.2, 0.38 * flickerC, -0.1]}
          rotation={[-0.1, -0.2, -0.2]}
          scale={[0.78, flickerC, 0.78]}
        >
          <coneGeometry args={[0.28, 0.76, 8]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={2.4}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.34 * flickerB, 0]} scale={[0.68, flickerB, 0.68]}>
          <coneGeometry args={[0.28, 0.66, 8]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fde047"
            emissiveIntensity={2.6}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Rising sparks / embers */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const cycle = (frame * 0.035 + idx * 0.21) % 1;
        const y = 0.55 + cycle * 2.1;
        const driftX = Math.sin(frame * 0.12 + idx * 1.9) * (0.28 + cycle * 0.25);
        const driftZ = Math.cos(frame * 0.1 + idx * 2.2) * (0.26 + cycle * 0.2);
        const s = 0.055 * (1 - cycle * 0.65);
        return (
          <mesh key={`ember-${idx}`} position={[driftX, y, driftZ]} scale={[s, s, s]}>
            <sphereGeometry args={[1, 6, 6]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#f59e0b"
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface IronTrailSafeProps extends ForestPropBaseProps {
  /** Whether the heavy safe door swings open to reveal the glowing gold key */
  open?: boolean;
  currentBeatIndex?: number;
}

/**
 * Weathered rounded iron forest trail lockbox/safe on a stone plinth with
 * brass lock wheel, heavy hinges, and a glowing gold key inside.
 */
export const IronTrailSafe: React.FC<IronTrailSafeProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#334155',
  open = false,
  currentBeatIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const isOpened = open || currentBeatIndex >= 11;
  const doorAngle = isOpened ? -1.42 : 0;
  const keyBob = Math.sin(frame * 0.12) * 0.08;
  const wheelSpin = isOpened ? 1.8 : 0;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Mossy stone base plinth */}
      <RoundedPart args={[2.55, 0.36, 1.9]} radius={0.09} position={[0, 0.18, 0]}>
        <NoiseMaterial kind="concrete" color="#475569" roughness={0.92} metalness={0.04} />
      </RoundedPart>

      {/* Main rounded iron body */}
      <RoundedPart args={[2.15, 2.35, 1.55]} radius={0.14} position={[0, 1.52, 0]}>
        <NoiseMaterial kind="metal" color={color} roughness={0.48} metalness={0.62} />
      </RoundedPart>

      {/* Dark recessed cavity inside front (visible when open) */}
      <RoundedPart args={[1.68, 1.88, 0.12]} radius={0.05} position={[0, 1.52, 0.75]} castShadow={false}>
        <meshStandardMaterial color="#0f172a" roughness={0.9} metalness={0.2} />
      </RoundedPart>

      {/* Brass corner trim ribs */}
      {[-1.02, 1.02].map((cx) =>
        [-0.72, 0.72].map((cz) => (
          <RoundedPart
            key={`rib-${cx}-${cz}`}
            args={[0.14, 2.28, 0.14]}
            radius={0.04}
            position={[cx, 1.52, cz]}
          >
            <NoiseMaterial kind="metal" color="#b45309" roughness={0.38} metalness={0.78} />
          </RoundedPart>
        )),
      )}

      {/* Top protective overhang cap */}
      <RoundedPart args={[2.32, 0.22, 1.72]} radius={0.08} position={[0, 2.75, 0.04]}>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.5} metalness={0.68} />
      </RoundedPart>

      {/* Glowing amber top lantern badge */}
      <mesh position={[0, 3.04, 0.04]}>
        <cylinderGeometry args={[0.18, 0.22, 0.36, 12]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#facc15"
          emissiveIntensity={isOpened ? 2.4 : 1.5}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 3.27, 0.04]}>
        <cylinderGeometry args={[0.24, 0.28, 0.1, 12]} />
        <NoiseMaterial kind="metal" color="#334155" roughness={0.45} metalness={0.72} />
      </mesh>

      {/* Glowing gold key inside safe */}
      <group position={[0, 1.5 + keyBob, 0.86]} rotation={[0, frame * 0.04, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <torusGeometry args={[0.18, 0.055, 8, 16]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#facc15"
            emissiveIntensity={isOpened ? 2.5 : 0.6}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.48, 8]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#facc15"
            emissiveIntensity={isOpened ? 2.5 : 0.6}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <RoundedPart args={[0.18, 0.12, 0.06]} radius={0.02} position={[0.09, -0.28, 0]}>
          <meshStandardMaterial
            color="#fde047"
            emissive="#facc15"
            emissiveIntensity={isOpened ? 2.5 : 0.6}
            metalness={0.85}
            roughness={0.2}
          />
        </RoundedPart>
      </group>

      {/* Hinged heavy iron front door */}
      <group position={[-0.92, 1.52, 0.82]} rotation={[0, doorAngle, 0]}>
        <RoundedPart args={[1.84, 2.02, 0.18]} radius={0.07} position={[0.92, 0, 0.04]}>
          <NoiseMaterial kind="metal" color="#475569" roughness={0.42} metalness={0.68} />
        </RoundedPart>
        {/* Brass door frame plate */}
        <RoundedPart args={[1.48, 1.66, 0.06]} radius={0.04} position={[0.92, 0, 0.14]}>
          <NoiseMaterial kind="metal" color="#1e293b" roughness={0.5} metalness={0.7} />
        </RoundedPart>
        {/* Brass spinning vault wheel */}
        <group position={[1.18, 0.05, 0.24]} rotation={[0, 0, wheelSpin]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.055, 8, 18]} />
            <NoiseMaterial kind="metal" color="#f59e0b" roughness={0.28} metalness={0.86} />
          </mesh>
          {[0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].map((a, idx) => (
            <RoundedPart
              key={`spoke-${idx}`}
              args={[0.62, 0.06, 0.05]}
              radius={0.02}
              position={[0, 0, 0]}
              rotation={[0, 0, a]}
            >
              <NoiseMaterial kind="metal" color="#fbbf24" roughness={0.28} metalness={0.86} />
            </RoundedPart>
          ))}
        </group>
        {/* Heavy hinges */}
        {[-0.62, 0.62].map((hy) => (
          <mesh key={`hinge-${hy}`} position={[0.02, hy, 0.1]}>
            <cylinderGeometry args={[0.07, 0.07, 0.28, 10]} />
            <NoiseMaterial kind="metal" color="#b45309" roughness={0.35} metalness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Tripod-mounted prank PA speaker with pulsing woofer cone, glowing red strobe
 * beacon, and bright orange extension cord coiled along the ground.
 */
export const PrankSpeakerRig: React.FC<ForestPropBaseProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const bass = 1 + Math.sin(frame * 0.55) * 0.09;
  const strobeOn = Math.floor(frame / 7) % 2 === 0;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Tripod stand legs */}
      {[0, 2.09, 4.19].map((ang, i) => (
        <group key={`leg-${i}`} rotation={[0, ang, 0]}>
          <mesh position={[0.42, 0.62, 0]} rotation={[0, 0, 0.55]} castShadow>
            <cylinderGeometry args={[0.05, 0.055, 1.48, 8]} />
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} metalness={0.7} />
          </mesh>
        </group>
      ))}
      {/* Center pole */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.065, 2.1, 10]} />
        <NoiseMaterial kind="metal" color="#334155" roughness={0.4} metalness={0.72} />
      </mesh>

      {/* Rounded matte-black PA speaker box */}
      <RoundedPart args={[1.38, 1.85, 0.96]} radius={0.14} position={[0, 2.75, 0]}>
        <NoiseMaterial kind="metal" color="#111827" roughness={0.62} metalness={0.35} />
      </RoundedPart>

      {/* Front metal grille rim */}
      <RoundedPart args={[1.18, 1.62, 0.08]} radius={0.07} position={[0, 2.75, 0.48]}>
        <NoiseMaterial kind="metal" color="#1f2937" roughness={0.5} metalness={0.6} />
      </RoundedPart>

      {/* Upper horn tweeter */}
      <RoundedPart args={[0.68, 0.34, 0.08]} radius={0.05} position={[0, 3.24, 0.54]}>
        <NoiseMaterial kind="metal" color="#374151" roughness={0.45} metalness={0.5} />
      </RoundedPart>

      {/* Lower pulsing woofer cone */}
      <group position={[0, 2.52, 0.53]} scale={[bass, bass, 1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.055, 8, 20]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.24, 0.08, 18]} />
          <meshStandardMaterial color="#030712" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* Glowing red prank strobe light on top */}
      <mesh position={[0, 3.84, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.28, 12]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={strobeOn ? 2.6 : 0.45}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 3.7, 0]}>
        <cylinderGeometry args={[0.24, 0.26, 0.08, 12]} />
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Bright orange extension cord coiled & running forward */}
      <mesh position={[0.45, 0.06, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.045, 8, 20]} />
        <meshStandardMaterial color="#f97316" roughness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.06, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.042, 8, 18]} />
        <meshStandardMaterial color="#fb923c" roughness={0.5} />
      </mesh>
      <RoundedPart args={[0.09, 0.08, 3.2]} radius={0.03} position={[0.85, 0.04, 1.95]} rotation={[0, -0.22, 0]}>
        <meshStandardMaterial color="#f97316" roughness={0.45} />
      </RoundedPart>
    </group>
  );
};
