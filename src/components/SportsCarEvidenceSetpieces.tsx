import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

const IS_FAST_RENDER =
  typeof process !== 'undefined' && process.env?.REMOTION_FAST_RENDER === '1';
const SEG = IS_FAST_RENDER ? 3 : 4;

const RBox: React.FC<{
  args: [number, number, number];
  radius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = 0.1,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.28, args[1] * 0.28, args[2] * 0.28);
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

/**
 * Custom Hero Setpiece: Metallic Gold Sports Car with a dented passenger-side bumper,
 * yellow paint scrape, alloy wheels, rear spoiler wing, and subtle hood steam.
 */
export const GoldSportsCar: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  currentBeatIndex?: number;
  color?: string;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  currentBeatIndex = 0,
  color = '#eab308',
}) => {
  const frame = useCurrentFrame();
  const hazardBlink = Math.sin(frame * 0.25) > 0.2 ? 2.2 : 0.2;
  const steamRise = (frame * 0.03) % 1;
  const showSteam = currentBeatIndex <= 10;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Grounded dark contact shadow pad under chassis */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, 7.2]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.34} depthWrite={false} />
      </mesh>

      {/* Main lower body chassis */}
      <RBox args={[2.95, 0.88, 6.2]} radius={0.22} position={[0, 0.92, 0]}>
        <NoiseMaterial kind="metal" color={color} repeat={[2, 3]} metalness={0.55} roughness={0.28} />
      </RBox>

      {/* Sculpted hood slope */}
      <RBox
        args={[2.55, 0.34, 2.15]}
        radius={0.14}
        position={[0, 1.38, 1.65]}
        rotation={[0.08, 0, 0]}
      >
        <NoiseMaterial kind="metal" color={color} repeat={[2, 2]} metalness={0.58} roughness={0.24} />
      </RBox>

      {/* Black racing stripe down the center */}
      <RBox args={[0.52, 0.06, 6.0]} radius={0.02} position={[0, 1.37, 0.1]}>
        <NoiseMaterial kind="metal" color="#111827" repeat={[1, 2]} metalness={0.4} roughness={0.4} />
      </RBox>

      {/* Low-slung cockpit cabin */}
      <RBox args={[2.35, 0.78, 2.75]} radius={0.22} position={[0, 1.66, -0.35]}>
        <NoiseMaterial kind="metal" color="#0f172a" repeat={[1, 1]} metalness={0.65} roughness={0.15} />
      </RBox>

      {/* Gold roof panel */}
      <RBox args={[2.12, 0.16, 1.85]} radius={0.08} position={[0, 2.06, -0.4]}>
        <NoiseMaterial kind="metal" color={color} repeat={[1, 1]} metalness={0.58} roughness={0.25} />
      </RBox>

      {/* Rear spoiler struts + wide wing */}
      <RBox args={[0.16, 0.48, 0.24]} radius={0.04} position={[-0.95, 1.56, -2.72]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.35} />
      </RBox>
      <RBox args={[0.16, 0.48, 0.24]} radius={0.04} position={[0.95, 1.56, -2.72]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.35} />
      </RBox>
      <RBox args={[2.9, 0.12, 0.62]} radius={0.05} position={[0, 1.82, -2.75]} rotation={[-0.1, 0, 0]}>
        <NoiseMaterial kind="metal" color="#111827" metalness={0.5} roughness={0.35} />
      </RBox>

      {/* Front bumper - passenger side slightly tilted/dented with black dent + yellow paint scrape */}
      <RBox
        args={[2.92, 0.46, 0.56]}
        radius={0.12}
        position={[0.08, 0.56, 3.04]}
        rotation={[0.04, -0.05, 0.04]}
      >
        <NoiseMaterial kind="metal" color="#ca8a04" repeat={[2, 1]} metalness={0.5} roughness={0.34} />
      </RBox>
      {/* Prominent black dent patch on front-right passenger corner */}
      <RBox
        args={[0.95, 0.34, 0.16]}
        radius={0.05}
        position={[0.88, 0.66, 3.26]}
        rotation={[0, 0.12, -0.08]}
      >
        <meshStandardMaterial color="#1f2937" roughness={0.78} metalness={0.1} />
      </RBox>
      {/* Fresh bright yellow paint scrape streak matching the parking gate post */}
      <RBox
        args={[0.68, 0.14, 0.12]}
        radius={0.03}
        position={[0.96, 0.72, 3.32]}
        rotation={[0, 0.12, -0.14]}
      >
        <meshStandardMaterial color="#fde047" roughness={0.45} emissive="#facc15" emissiveIntensity={0.45} />
      </RBox>

      {/* Glowing LED headlights */}
      {[-1.02, 1.02].map((hx, i) => (
        <RBox key={`hl-${i}`} args={[0.58, 0.2, 0.14]} radius={0.05} position={[hx, 0.98, 3.06]}>
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#fef08a"
            emissiveIntensity={i === 1 ? hazardBlink : 1.6}
          />
        </RBox>
      ))}

      {/* Glowing red taillights */}
      {[-1.0, 1.0].map((tx, i) => (
        <RBox key={`tl-${i}`} args={[0.66, 0.18, 0.12]} radius={0.04} position={[tx, 1.02, -3.08]}>
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.8} />
        </RBox>
      ))}

      {/* Front bumper splitter grille */}
      <RBox args={[1.6, 0.22, 0.18]} radius={0.04} position={[0, 0.56, 3.26]}>
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.25} />
      </RBox>

      {/* 4 Chunky Rubber Wheels + Gold/Silver Rims */}
      {[
        [-1.48, 0.52, 1.85],
        [1.48, 0.52, 1.85],
        [-1.48, 0.52, -1.85],
        [1.48, 0.52, -1.85],
      ].map(([wx, wy, wz], i) => (
        <group key={`wheel-${i}`} position={[wx, wy, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.52, 0.52, 0.42, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.88} metalness={0.05} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.31, 0.31, 0.45, 12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.28} metalness={0.75} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.48, 10]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Light steam puffs above front-right corner early in the story */}
      {showSteam &&
        [0, 1, 2].map((i) => {
          const p = (steamRise + i / 3) % 1;
          return (
            <mesh
              key={`steam-${i}`}
              position={[0.78 + Math.sin(frame * 0.08 + i) * 0.14, 1.38 + p * 1.45, 2.55]}
              scale={0.22 + p * 0.38}
            >
              <sphereGeometry args={[0.6, 10, 8]} />
              <meshStandardMaterial
                color="#f1f5f9"
                transparent
                opacity={(1 - p) * 0.42}
                depthWrite={false}
                roughness={0.95}
              />
            </mesh>
          );
        })}

      {/* Orange warning cone placed right beside the dented front corner */}
      <group position={[2.05, 0, 2.75]}>
        <RBox args={[0.62, 0.1, 0.62]} radius={0.03} position={[0, 0.05, 0]}>
          <meshStandardMaterial color="#ea580c" roughness={0.65} />
        </RBox>
        <mesh position={[0, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.25, 0.72, 12]} />
          <meshStandardMaterial color="#f97316" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.14, 0.17, 0.14, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Custom Hero Setpiece: Tall striped school parking gate pole with blinking red dome camera
 * and a chunky yellow concrete safety bollard smeared with fresh gold paint.
 */
export const GateCameraPole: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  currentBeatIndex?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, currentBeatIndex = 0}) => {
  const frame = useCurrentFrame();
  const blinkOn = Math.sin(frame * 0.22) > -0.2;
  const armAngle = currentBeatIndex >= 33 ? 0.85 : 0.0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Yellow concrete safety post with fresh gold paint smudge */}
      <group position={[0.95, 0, 0.65]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.36, 1.44, 16]} />
          <NoiseMaterial kind="concrete" color="#facc15" repeat={[2, 2]} bumpScale={0.1} />
        </mesh>
        <mesh position={[0, 1.44, 0]} castShadow>
          <sphereGeometry args={[0.34, 14, 10]} />
          <NoiseMaterial kind="concrete" color="#facc15" repeat={[2, 2]} bumpScale={0.1} />
        </mesh>
        {/* Black rubber scuff ring */}
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.355, 0.355, 0.16, 16]} />
          <meshStandardMaterial color="#1f2937" roughness={0.85} />
        </mesh>
        {/* Smudge of bright gold car paint */}
        <RBox args={[0.34, 0.24, 0.18]} radius={0.05} position={[-0.14, 0.78, 0.28]} rotation={[0, -0.35, 0.1]}>
          <meshStandardMaterial
            color="#eab308"
            metalness={0.55}
            roughness={0.28}
            emissive="#ca8a04"
            emissiveIntensity={0.4}
          />
        </RBox>
      </group>

      {/* Main gate control pedestal */}
      <RBox args={[0.95, 1.9, 0.95]} radius={0.12} position={[0, 0.95, 0]}>
        <NoiseMaterial kind="metal" color="#334155" repeat={[1, 2]} metalness={0.45} roughness={0.42} />
      </RBox>
      <RBox args={[0.72, 0.52, 0.14]} radius={0.04} position={[0, 1.32, 0.48]}>
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </RBox>
      {/* Green status strip on box */}
      <RBox args={[0.48, 0.1, 0.08]} radius={0.02} position={[0, 1.38, 0.54]}>
        <meshStandardMaterial color="#22c55e" emissive="#4ade80" emissiveIntensity={1.6} />
      </RBox>

      {/* Striped red & white gate arm */}
      <group position={[0.25, 1.56, 0]} rotation={[0, 0, armAngle]}>
        {[0, 1, 2, 3, 4].map((segIdx) => (
          <RBox
            key={`arm-${segIdx}`}
            args={[0.92, 0.18, 0.14]}
            radius={0.03}
            position={[0.6 + segIdx * 0.92, 0, 0]}
          >
            <meshStandardMaterial
              color={segIdx % 2 === 0 ? '#ef4444' : '#f8fafc'}
              roughness={0.48}
              metalness={0.12}
            />
          </RBox>
        ))}
      </group>

      {/* Tall camera mast */}
      <mesh position={[0, 3.65, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 3.8, 12]} />
        <NoiseMaterial kind="metal" color="#475569" metalness={0.55} roughness={0.38} />
      </mesh>
      {/* Mounting arm */}
      <RBox args={[0.18, 0.18, 0.95]} radius={0.04} position={[0, 5.45, 0.35]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.35} />
      </RBox>
      {/* Security camera housing */}
      <RBox args={[0.52, 0.42, 0.72]} radius={0.09} position={[0, 5.38, 0.85]} rotation={[0.28, 0, 0]}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.38} metalness={0.22} />
      </RBox>
      {/* Dark glass camera lens */}
      <mesh position={[0, 5.26, 1.19]} rotation={[Math.PI / 2 + 0.28, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.12, 14]} />
        <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.8} />
      </mesh>
      {/* Blinking red REC beacon */}
      <mesh position={[0.18, 5.52, 1.18]}>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={blinkOn ? 2.6 : 0.25}
        />
      </mesh>
    </group>
  );
};

function makeReplayCanvasTexture(mode: 'standby' | 'replay' | 'caught'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 576);

  // Header bar
  ctx.fillStyle = mode === 'caught' ? '#991b1b' : '#14532d';
  ctx.fillRect(0, 0, 1024, 88);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '900 38px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(
    mode === 'standby'
      ? 'LOT GATE CAM  |  LIVE'
      : mode === 'replay'
        ? 'REPLAY  07:42 AM'
        : 'IMPACT CONFIRMED',
    36,
    45,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#fde047';
  ctx.font = '800 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CAM 01', 988, 45);

  // Simple road & parking gate graphic
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(48, 122, 928, 326);
  ctx.strokeStyle = mode === 'caught' ? '#ef4444' : '#4ade80';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 122, 928, 326);

  // Yellow post graphic on right
  ctx.fillStyle = '#facc15';
  ctx.fillRect(710, 210, 72, 195);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(706, 290, 80, 24);

  // Gold sports car silhouette driving into the post
  const carX = mode === 'standby' ? 140 : mode === 'replay' ? 360 : 515;
  ctx.fillStyle = '#eab308';
  ctx.fillRect(carX, 275, 220, 86);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(carX + 42, 232, 118, 48);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(carX + 46, 366, 28, 0, Math.PI * 2);
  ctx.arc(carX + 174, 366, 28, 0, Math.PI * 2);
  ctx.fill();

  if (mode === 'caught') {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(730, 305, 58, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bottom status bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(48, 474, 928, 66);
  ctx.textAlign = 'center';
  ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = mode === 'caught' ? '#fca5a5' : '#86efac';
  ctx.fillText(
    mode === 'standby'
      ? 'RECORDING ACTIVE'
      : mode === 'replay'
        ? 'DRIVER: CHLOE  |  TOO FAST'
        : 'GOLD CAR HIT YELLOW POST  07:42',
    512,
    508,
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom Hero Setpiece: Large outdoor replay screen monitor on a sturdy dark steel frame.
 */
export const ReplayScreenBoard: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  currentBeatIndex?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, currentBeatIndex = 0}) => {
  const mode: 'standby' | 'replay' | 'caught' =
    currentBeatIndex >= 27 ? 'caught' : currentBeatIndex >= 21 ? 'replay' : 'standby';

  const texStandby = useMemo(() => makeReplayCanvasTexture('standby'), []);
  const texReplay = useMemo(() => makeReplayCanvasTexture('replay'), []);
  const texCaught = useMemo(() => makeReplayCanvasTexture('caught'), []);
  const tex = mode === 'caught' ? texCaught : mode === 'replay' ? texReplay : texStandby;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Weighted base legs */}
      <RBox args={[0.38, 0.24, 1.55]} radius={0.05} position={[-1.95, 0.12, 0]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.55} roughness={0.45} />
      </RBox>
      <RBox args={[0.38, 0.24, 1.55]} radius={0.05} position={[1.95, 0.12, 0]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.55} roughness={0.45} />
      </RBox>
      {/* Vertical steel posts */}
      <RBox args={[0.24, 2.4, 0.24]} radius={0.05} position={[-1.95, 1.25, 0]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.4} />
      </RBox>
      <RBox args={[0.24, 2.4, 0.24]} radius={0.05} position={[1.95, 1.25, 0]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.4} />
      </RBox>
      {/* Monitor frame housing */}
      <RBox args={[4.85, 2.85, 0.28]} radius={0.1} position={[0, 3.05, 0]}>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.5} roughness={0.35} />
      </RBox>
      {/* Glowing screen plane */}
      <mesh position={[0, 3.05, 0.16]}>
        <planeGeometry args={[4.45, 2.48]} />
        <meshStandardMaterial
          map={tex}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={0.65}
          roughness={0.22}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
};
