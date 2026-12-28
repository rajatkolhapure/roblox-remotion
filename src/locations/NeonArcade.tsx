import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';

/**
 * Recommended interior CameraBounds for `src/camera/shotSystem.ts`:
 *
 * // NeonArcade: walls at x=+-11.8, z=+-11.8, ceiling y=8.6 (curved light fixtures reach y=7.65)
 * NeonArcade: {
 *   minX: -10.8,
 *   maxX: 10.8,
 *   minY: 0.8,
 *   maxY: 7.3,
 *   minZ: -10.8,
 *   maxZ: 10.8,
 * },
 *
 * Clear character stage / center aisle: X in [-6.5, +6.5], Z in [-6.2, +7.8].
 */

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
  segments = 4,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.42, args[1] * 0.42, args[2] * 0.42);
    return new RoundedBoxGeometry(args[0], args[1], args[2], segments, r);
  }, [args[0], args[1], args[2], radius, segments]);
  useEffect(() => () => geo.dispose(), [geo]);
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

function makeArcadeFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep indigo-slate base
  ctx.fillStyle = '#0d0f1d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dark tile grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle alternating dark diamond motifs
  ctx.fillStyle = 'rgba(30, 27, 75, 0.55)';
  const cells = [
    [64, 64],
    [192, 192],
    [320, 64],
    [448, 192],
    [64, 320],
    [192, 448],
    [320, 320],
    [448, 448],
  ];
  for (const [cx, cy] of cells) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 36);
    ctx.lineTo(cx + 36, cy);
    ctx.lineTo(cx, cy + 36);
    ctx.lineTo(cx - 36, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle retro confetti micro-accents (deterministic pattern)
  const flecks: Array<[number, number, string, number]> = [
    [42, 110, '#22d3ee', 0.28],
    [156, 48, '#e879f9', 0.24],
    [288, 140, '#f59e0b', 0.2],
    [412, 74, '#22d3ee', 0.25],
    [88, 260, '#e879f9', 0.22],
    [224, 312, '#38bdf8', 0.26],
    [364, 244, '#e879f9', 0.22],
    [470, 340, '#f59e0b', 0.2],
    [120, 420, '#22d3ee', 0.24],
    [264, 468, '#e879f9', 0.24],
    [396, 412, '#38bdf8', 0.22],
    [46, 476, '#f59e0b', 0.18],
  ];
  for (const [x, y, col, alpha] of flecks) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
}

function makeArcadeScreenTexture(
  primary: string,
  secondary: string,
  variant: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#060814';
  ctx.fillRect(0, 0, 256, 192);

  // Subtle horizon grid
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.55;
  for (let y = 104; y < 192; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = -64; x <= 320; x += 32) {
    ctx.beginPath();
    ctx.moveTo(128, 100);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (variant % 3 === 0) {
    // Retro synth sun & bars
    const grad = ctx.createLinearGradient(0, 24, 0, 102);
    grad.addColorStop(0, secondary);
    grad.addColorStop(1, primary);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 84, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#060814';
    ctx.fillRect(82, 82, 92, 6);
    ctx.fillRect(82, 94, 92, 5);
  } else if (variant % 3 === 1) {
    // Abstract space blocks / arcade wave
    ctx.fillStyle = secondary;
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(36 + i * 32, 34 + (i % 2) * 18, 20, 12);
    }
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(128, 126);
    ctx.lineTo(146, 152);
    ctx.lineTo(110, 152);
    ctx.closePath();
    ctx.fill();
  } else {
    // Abstract geometric maze rings
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 26, 160, 62);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(72, 40, 112, 34);
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.arc(128, 57, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // CRT scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let y = 0; y < 192; y += 4) {
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const ArcadeCabinet: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  accent?: string;
  secondary?: string;
  variant?: number;
}> = ({
  position,
  rotationY = 0,
  accent = '#22d3ee',
  secondary = '#e879f9',
  variant = 0,
}) => {
  const screenTex = useMemo(
    () => makeArcadeScreenTexture(accent, secondary, variant),
    [accent, secondary, variant],
  );
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded recessed kickplate */}
      <RBox args={[1.64, 0.18, 1.48]} radius={0.08} position={[0, 0.09, 0]}>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.38} />
      </RBox>
      {/* Main lower cabinet body */}
      <RBox args={[1.72, 1.62, 1.56]} radius={0.12} position={[0, 0.96, 0]}>
        <NoiseMaterial kind="metal" color="#1e1b4b" metalness={0.38} roughness={0.44} />
      </RBox>
      {/* Upper monitor enclosure */}
      <RBox args={[1.72, 1.58, 1.32]} radius={0.12} position={[0, 2.5, -0.1]}>
        <NoiseMaterial kind="metal" color="#1e1b4b" metalness={0.38} roughness={0.44} />
      </RBox>
      {/* Overhanging rounded marquee canopy */}
      <RBox args={[1.76, 0.62, 1.62]} radius={0.12} position={[0, 3.46, 0.08]}>
        <NoiseMaterial kind="metal" color="#2e1065" metalness={0.42} roughness={0.38} />
      </RBox>

      {/* Side glowing T-molding accent strips */}
      {([-0.86, 0.86] as const).map((sx) => (
        <React.Fragment key={sx}>
          <RBox args={[0.07, 3.15, 0.08]} radius={0.08} position={[sx, 1.82, 0.56]} castShadow={false}>
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5} />
          </RBox>
          <RBox args={[0.07, 0.5, 0.08]} radius={0.08} position={[sx, 3.45, 0.84]} castShadow={false}>
            <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={1.5} />
          </RBox>
        </React.Fragment>
      ))}

      {/* Glowing marquee panel (abstract neon bar, no text clutter) */}
      <RBox args={[1.4, 0.4, 0.08]} radius={0.08} position={[0, 3.46, 0.88]} castShadow={false}>
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.7}
          roughness={0.22}
        />
      </RBox>
      <RBox args={[0.96, 0.14, 0.06]} radius={0.08} position={[0, 3.46, 0.92]} castShadow={false}>
        <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={1.9} />
      </RBox>

      {/* Coin door panel on lower front */}
      <RBox args={[0.88, 0.94, 0.08]} radius={0.08} position={[0, 0.88, 0.78]}>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.72} roughness={0.32} />
      </RBox>
      {([-0.18, 0.18] as const).map((cx) => (
        <RBox key={cx} args={[0.18, 0.22, 0.06]} radius={0.08} position={[cx, 1.02, 0.83]} castShadow={false}>
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.4} />
        </RBox>
      ))}

      {/* Tilted glowing CRT screen bezel + screen */}
      <group position={[0, 2.48, 0.56]} rotation={[-0.22, 0, 0]}>
        <RBox args={[1.42, 1.08, 0.12]} radius={0.08} position={[0, 0, -0.02]}>
          <NoiseMaterial kind="metal" color="#090d16" metalness={0.62} roughness={0.35} />
        </RBox>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.22, 0.9]} />
          <meshStandardMaterial
            map={screenTex}
            emissive="#ffffff"
            emissiveMap={screenTex}
            emissiveIntensity={1.25}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Rounded protruding joystick & button control deck */}
      <RBox
        args={[1.66, 0.22, 0.72]}
        radius={0.09}
        position={[0, 1.78, 0.86]}
        rotation={[0.08, 0, 0]}
      >
        <NoiseMaterial kind="metal" color="#312e81" metalness={0.45} roughness={0.35} />
      </RBox>
      {/* Dual joysticks */}
      {([-0.46, 0.08] as const).map((jx, idx) => (
        <group key={jx} position={[jx, 1.9, 0.88]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.032, 0.036, 0.2, 10]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial
              color={idx === 0 ? accent : secondary}
              emissive={idx === 0 ? accent : secondary}
              emissiveIntensity={0.9}
              roughness={0.22}
            />
          </mesh>
        </group>
      ))}
      {/* Glowing arcade buttons */}
      {[
        [-0.22, 0.96, '#f43f5e'],
        [-0.1, 0.92, '#facc15'],
        [0.34, 0.98, '#22d3ee'],
        [0.48, 0.92, '#e879f9'],
        [0.6, 0.98, '#f59e0b'],
      ].map(([bx, bz, col], i) => (
        <mesh key={i} position={[bx as number, 1.91, bz as number]}>
          <cylinderGeometry args={[0.048, 0.052, 0.05, 10]} />
          <meshStandardMaterial
            color={col as string}
            emissive={col as string}
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
};

const Plushie: React.FC<{
  position: [number, number, number];
  color: string;
  accent?: string;
  rotationY?: number;
  scale?: number;
}> = ({position, color, accent = '#fef3c7', rotationY = 0, scale = 1}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <mesh position={[0, 0.16, 0]} castShadow>
      <sphereGeometry args={[0.17, 12, 10]} />
      <NoiseMaterial kind="fabric" color={color} roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.36, 0]} castShadow>
      <sphereGeometry args={[0.145, 12, 10]} />
      <NoiseMaterial kind="fabric" color={color} roughness={0.9} />
    </mesh>
    {/* Ears */}
    {([-0.1, 0.1] as const).map((ex) => (
      <mesh key={ex} position={[ex, 0.48, 0]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <NoiseMaterial kind="fabric" color={accent} roughness={0.9} />
      </mesh>
    ))}
    {/* Eyes & snout */}
    {([-0.05, 0.05] as const).map((ex) => (
      <mesh key={`eye-${ex}`} position={[ex, 0.38, 0.125]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} />
      </mesh>
    ))}
    <mesh position={[0, 0.34, 0.135]}>
      <sphereGeometry args={[0.032, 8, 8]} />
      <NoiseMaterial kind="fabric" color={accent} roughness={0.85} />
    </mesh>
  </group>
);

const ClawMachine: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => {
  const frame = useCurrentFrame();
  const swayX = Math.sin(frame * 0.04) * 0.32;
  const swayZ = Math.cos(frame * 0.03) * 0.22;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base cabinet (y = 0 .. 1.72) */}
      <RBox args={[2.55, 1.72, 2.25]} radius={0.14} position={[0, 0.86, 0]}>
        <NoiseMaterial kind="metal" color="#312e81" metalness={0.42} roughness={0.38} />
      </RBox>
      {/* Neon base trim */}
      <RBox args={[2.62, 0.12, 2.32]} radius={0.08} position={[0, 0.18, 0]} castShadow={false}>
        <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.6} />
      </RBox>
      <RBox args={[2.62, 0.12, 2.32]} radius={0.08} position={[0, 1.66, 0]} castShadow={false}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.5} />
      </RBox>
      {/* Prize pickup chute on front-left */}
      <RBox args={[0.78, 0.72, 0.14]} radius={0.08} position={[-0.62, 0.72, 1.12]}>
        <NoiseMaterial kind="metal" color="#090d16" metalness={0.68} roughness={0.3} />
      </RBox>
      {/* Control panel deck protruding forward */}
      <RBox args={[1.38, 0.24, 0.48]} radius={0.09} position={[0.45, 1.48, 1.24]} rotation={[0.16, 0, 0]}>
        <NoiseMaterial kind="metal" color="#1e1b4b" metalness={0.5} roughness={0.32} />
      </RBox>
      {/* Joystick + drop button */}
      <mesh position={[0.18, 1.66, 1.26]}>
        <cylinderGeometry args={[0.032, 0.032, 0.18, 8]} />
        <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.85} />
      </mesh>
      <mesh position={[0.18, 1.77, 1.26]}>
        <sphereGeometry args={[0.072, 10, 8]} />
        <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0.68, 1.61, 1.26]}>
        <cylinderGeometry args={[0.085, 0.092, 0.06, 12]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
      </mesh>

      {/* Four rounded metallic corner posts (y = 1.72 .. 4.18) */}
      {[
        [-1.18, -1.03],
        [1.18, -1.03],
        [-1.18, 1.03],
        [1.18, 1.03],
      ].map(([px, pz]) => (
        <RBox key={`${px}-${pz}`} args={[0.18, 2.5, 0.18]} radius={0.08} position={[px, 2.95, pz]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.78} roughness={0.24} />
        </RBox>
      ))}

      {/* Inner plushie floor deck */}
      <RBox args={[2.3, 0.1, 2.0]} radius={0.08} position={[0, 1.76, 0]}>
        <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.55} />
      </RBox>

      {/* Glass display enclosure panels */}
      <mesh position={[0, 2.95, 1.04]}>
        <planeGeometry args={[2.22, 2.34]} />
        <meshStandardMaterial
          color="#a5f3fc"
          transparent
          opacity={0.18}
          roughness={0.08}
          metalness={0.12}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 2.95, -1.04]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.22, 2.34]} />
        <meshStandardMaterial
          color="#e879f9"
          transparent
          opacity={0.22}
          roughness={0.15}
          depthWrite={false}
        />
      </mesh>
      {([-1.19, 1.19] as const).map((gx, idx) => (
        <mesh key={gx} position={[gx, 2.95, 0]} rotation={[0, idx === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[1.92, 2.34]} />
          <meshStandardMaterial
            color="#a5f3fc"
            transparent
            opacity={0.16}
            roughness={0.08}
            metalness={0.12}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Pile of colorful plushies inside (grounded on deck y = 1.81) */}
      <Plushie position={[-0.65, 1.81, -0.45]} color="#f472b6" accent="#fce7f3" rotationY={0.4} scale={1.15} />
      <Plushie position={[0.05, 1.81, -0.5]} color="#38bdf8" accent="#e0f2fe" rotationY={-0.3} scale={1.1} />
      <Plushie position={[0.68, 1.81, -0.38]} color="#facc15" accent="#fef9c3" rotationY={0.6} scale={1.08} />
      <Plushie position={[-0.72, 1.81, 0.28]} color="#a855f7" accent="#f3e8ff" rotationY={1.1} scale={1.05} />
      <Plushie position={[-0.12, 1.81, 0.22]} color="#fb7185" accent="#ffe4e6" rotationY={-0.5} scale={1.18} />
      <Plushie position={[0.58, 1.81, 0.34]} color="#34d399" accent="#d1fae5" rotationY={-0.9} scale={1.06} />
      <Plushie position={[-0.36, 2.26, -0.18]} color="#f59e0b" accent="#fef3c7" rotationY={0.2} scale={1.0} />
      <Plushie position={[0.32, 2.28, -0.12]} color="#e879f9" accent="#fae8ff" rotationY={-0.4} scale={0.98} />
      <Plushie position={[0.0, 2.22, 0.44]} color="#22d3ee" accent="#cffafe" rotationY={0.1} scale={0.94} />

      {/* Overhead gantry rail & articulated claw */}
      <RBox args={[2.16, 0.1, 0.16]} radius={0.08} position={[0, 3.96, swayZ]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.85} roughness={0.22} />
      </RBox>
      <group position={[swayX, 3.92, swayZ]}>
        <RBox args={[0.26, 0.16, 0.24]} radius={0.08} position={[0, 0, 0]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.82} roughness={0.24} />
        </RBox>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.85, 8]} />
          <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.9} />
        </mesh>
        {/* 3 mechanical prongs */}
        <group position={[0, -0.9, 0]}>
          <mesh>
            <sphereGeometry args={[0.08, 10, 8]} />
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.88} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
            <RBox
              key={idx}
              args={[0.045, 0.34, 0.045]}
              radius={0.08}
              position={[Math.cos(ang) * 0.11, -0.15, Math.sin(ang) * 0.11]}
              rotation={[Math.sin(ang) * 0.45, 0, -Math.cos(ang) * 0.45]}
              castShadow={false}
            >
              <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </RBox>
          ))}
        </group>
      </group>

      {/* Rounded glowing roof canopy (y = 4.2 .. 4.92) */}
      <RBox args={[2.62, 0.72, 2.34]} radius={0.18} position={[0, 4.54, 0]}>
        <NoiseMaterial kind="metal" color="#2e1065" metalness={0.45} roughness={0.35} />
      </RBox>
      <RBox args={[2.68, 0.14, 2.4]} radius={0.08} position={[0, 4.26, 0]} castShadow={false}>
        <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.8} />
      </RBox>
      <RBox args={[2.1, 0.24, 0.08]} radius={0.08} position={[0, 4.6, 1.18]} castShadow={false}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.8} />
      </RBox>
      {/* Internal warm-cool dome light */}
      <pointLight position={[0, 3.65, 0]} color="#a5f3fc" intensity={7} distance={7} />
    </group>
  );
};

const Trophy: React.FC<{
  position: [number, number, number];
  metalColor?: string;
  scale?: number;
}> = ({position, metalColor = '#facc15', scale = 1}) => (
  <group position={position} scale={scale}>
    <RBox args={[0.38, 0.18, 0.38]} radius={0.08} position={[0, 0.09, 0]}>
      <NoiseMaterial kind="wood" color="#1e1b4b" roughness={0.45} />
    </RBox>
    <mesh position={[0, 0.28, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.09, 0.22, 12]} />
      <NoiseMaterial kind="metal" color={metalColor} metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.56, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.11, 0.36, 14]} />
      <NoiseMaterial kind="metal" color={metalColor} metalness={0.92} roughness={0.18} />
    </mesh>
    {([-0.21, 0.21] as const).map((hx) => (
      <mesh key={hx} position={[hx, 0.58, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.08, 0.02, 8, 12]} />
        <NoiseMaterial kind="metal" color={metalColor} metalness={0.9} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

const PrizeCounter: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Grounded dark counter base */}
    <RBox args={[9.4, 0.96, 1.72]} radius={0.12} position={[0, 0.48, 0]}>
      <NoiseMaterial kind="metal" color="#1e1b4b" metalness={0.42} roughness={0.42} />
    </RBox>
    {/* Neon kickplate + mid accent strip */}
    <RBox args={[9.48, 0.1, 1.78]} radius={0.08} position={[0, 0.14, 0]} castShadow={false}>
      <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
    </RBox>
    <RBox args={[9.48, 0.1, 1.78]} radius={0.08} position={[0, 0.94, 0]} castShadow={false}>
      <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.6} />
    </RBox>

    {/* Upper glass display showcase (y = 0.96 .. 1.92) */}
    <RBox args={[9.36, 0.1, 1.66]} radius={0.08} position={[0, 1.0, 0]}>
      <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.4} />
    </RBox>
    {/* Side & divider posts */}
    {[-4.6, -1.55, 1.55, 4.6].map((px) => (
      <RBox key={px} args={[0.14, 0.92, 1.62]} radius={0.08} position={[px, 1.46, 0]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.78} roughness={0.25} />
      </RBox>
    ))}
    {/* Front translucent glass panel */}
    <mesh position={[0, 1.46, 0.82]}>
      <planeGeometry args={[9.12, 0.86]} />
      <meshStandardMaterial
        color="#cffafe"
        transparent
        opacity={0.22}
        roughness={0.08}
        metalness={0.14}
        depthWrite={false}
      />
    </mesh>
    {/* Rounded countertop (y = 1.95) */}
    <RBox args={[9.64, 0.16, 1.9]} radius={0.09} position={[0, 1.96, 0]}>
      <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.28} metalness={0.25} />
    </RBox>
    <RBox args={[9.52, 0.07, 0.08]} radius={0.08} position={[0, 1.94, 0.95]} castShadow={false}>
      <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.5} />
    </RBox>

    {/* Prizes inside the glass display case */}
    <Plushie position={[-3.6, 1.05, 0]} color="#f472b6" scale={0.95} />
    <Plushie position={[-2.6, 1.05, 0.05]} color="#38bdf8" scale={0.95} />
    <Trophy position={[-0.6, 1.05, 0]} metalColor="#facc15" scale={0.92} />
    <Trophy position={[0.6, 1.05, 0]} metalColor="#38bdf8" scale={0.92} />
    <RBox args={[0.72, 0.44, 0.46]} radius={0.08} position={[2.45, 1.27, 0]}>
      <NoiseMaterial kind="concrete" color="#e879f9" roughness={0.38} />
    </RBox>
    <RBox args={[0.72, 0.56, 0.46]} radius={0.08} position={[3.55, 1.33, 0]}>
      <NoiseMaterial kind="concrete" color="#22d3ee" roughness={0.38} />
    </RBox>

    {/* Countertop register terminal */}
    <group position={[3.6, 2.04, -0.1]}>
      <RBox args={[0.88, 0.22, 0.68]} radius={0.08} position={[0, 0.11, 0]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.3} />
      </RBox>
      <RBox args={[0.76, 0.52, 0.12]} radius={0.08} position={[0, 0.42, -0.12]} rotation={[-0.25, 0, 0]}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
      </RBox>
    </group>
  </group>
);

const PrizeWallShelves: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Dark recessed backing panel */}
    <RBox args={[9.8, 5.1, 0.22]} radius={0.1} position={[0, 3.35, -0.45]}>
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.48} roughness={0.46} />
    </RBox>
    {/* Neon outer frame accents */}
    <RBox args={[9.92, 0.14, 0.14]} radius={0.08} position={[0, 5.88, -0.34]} castShadow={false}>
      <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.7} />
    </RBox>
    {([-4.88, 4.88] as const).map((sx) => (
      <RBox key={sx} args={[0.14, 5.1, 0.14]} radius={0.08} position={[sx, 3.35, -0.34]} castShadow={false}>
        <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.5} />
      </RBox>
    ))}

    {/* Three illuminated horizontal shelves */}
    {[1.85, 3.35, 4.85].map((sy, idx) => (
      <group key={sy} position={[0, sy, 0]}>
        <RBox args={[9.4, 0.16, 0.92]} radius={0.08} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.62} roughness={0.34} />
        </RBox>
        <RBox args={[9.24, 0.06, 0.08]} radius={0.08} position={[0, -0.09, 0.38]} castShadow={false}>
          <meshStandardMaterial
            color={idx === 1 ? '#22d3ee' : idx === 2 ? '#f59e0b' : '#e879f9'}
            emissive={idx === 1 ? '#22d3ee' : idx === 2 ? '#f59e0b' : '#e879f9'}
            emissiveIntensity={1.8}
          />
        </RBox>
      </group>
    ))}

    {/* Bottom shelf items (y = 1.93) */}
    <Plushie position={[-3.7, 1.93, 0.05]} color="#f472b6" scale={1.15} />
    <Plushie position={[-2.4, 1.93, 0.05]} color="#a855f7" scale={1.15} />
    <RBox args={[0.92, 0.72, 0.62]} radius={0.08} position={[-0.95, 2.29, 0.02]}>
      <NoiseMaterial kind="concrete" color="#22d3ee" roughness={0.4} />
    </RBox>
    <RBox args={[0.92, 0.64, 0.62]} radius={0.08} position={[0.95, 2.25, 0.02]}>
      <NoiseMaterial kind="concrete" color="#f59e0b" roughness={0.4} />
    </RBox>
    <Plushie position={[2.45, 1.93, 0.05]} color="#34d399" scale={1.15} />
    <Plushie position={[3.75, 1.93, 0.05]} color="#38bdf8" scale={1.15} />

    {/* Middle shelf trophies (y = 3.43) */}
    <Trophy position={[-3.6, 3.43, 0.02]} metalColor="#facc15" scale={1.3} />
    <Trophy position={[-2.2, 3.43, 0.02]} metalColor="#e2e8f0" scale={1.12} />
    <Trophy position={[-0.75, 3.43, 0.02]} metalColor="#f59e0b" scale={1.25} />
    <Trophy position={[0.75, 3.43, 0.02]} metalColor="#facc15" scale={1.35} />
    <Trophy position={[2.2, 3.43, 0.02]} metalColor="#e2e8f0" scale={1.12} />
    <Trophy position={[3.6, 3.43, 0.02]} metalColor="#38bdf8" scale={1.28} />

    {/* Top shelf plushies & hero trophies (y = 4.93) */}
    <Plushie position={[-3.5, 4.93, 0.02]} color="#fb7185" scale={1.28} />
    <Trophy position={[-1.6, 4.93, 0.02]} metalColor="#facc15" scale={1.15} />
    <Trophy position={[0, 4.93, 0.02]} metalColor="#f59e0b" scale={1.45} />
    <Trophy position={[1.6, 4.93, 0.02]} metalColor="#facc15" scale={1.15} />
    <Plushie position={[3.5, 4.93, 0.02]} color="#facc15" scale={1.28} />
  </group>
);

const VendingMachine: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Tall rounded body */}
    <RBox args={[2.18, 4.32, 1.56]} radius={0.14} position={[0, 2.16, 0]}>
      <NoiseMaterial kind="metal" color="#1e1b4b" metalness={0.5} roughness={0.36} />
    </RBox>
    {/* Glowing vertical side strips */}
    {([-1.08, 1.08] as const).map((sx) => (
      <RBox key={sx} args={[0.08, 3.92, 0.08]} radius={0.08} position={[sx, 2.18, 0.78]} castShadow={false}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
      </RBox>
    ))}
    {/* Illuminated display backing */}
    <RBox args={[1.44, 2.7, 0.08]} radius={0.08} position={[-0.22, 2.66, 0.74]} castShadow={false}>
      <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.45} />
    </RBox>
    {/* 4 shelves of glowing cans/drinks */}
    {[1.65, 2.28, 2.91, 3.54].map((ry, rIdx) => (
      <React.Fragment key={ry}>
        <RBox args={[1.38, 0.07, 0.24]} radius={0.08} position={[-0.22, ry - 0.14, 0.74]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.3} />
        </RBox>
        {[-0.68, -0.37, -0.06, 0.25].map((cx, cIdx) => {
          const palette = ['#f43f5e', '#22d3ee', '#facc15', '#e879f9', '#34d399', '#fb923c'];
          const col = palette[(rIdx * 2 + cIdx) % palette.length];
          return (
            <mesh key={cx} position={[cx, ry + 0.06, 0.76]}>
              <cylinderGeometry args={[0.085, 0.085, 0.3, 10]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} roughness={0.28} />
            </mesh>
          );
        })}
      </React.Fragment>
    ))}
    {/* Translucent front glass pane */}
    <mesh position={[-0.22, 2.66, 0.8]}>
      <planeGeometry args={[1.46, 2.72]} />
      <meshStandardMaterial
        color="#e0f2fe"
        transparent
        opacity={0.16}
        roughness={0.08}
        metalness={0.15}
        depthWrite={false}
      />
    </mesh>
    {/* Keypad / payment side strip */}
    <RBox args={[0.42, 0.96, 0.09]} radius={0.08} position={[0.76, 2.65, 0.78]}>
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.3} />
    </RBox>
    <RBox args={[0.28, 0.16, 0.06]} radius={0.08} position={[0.76, 2.92, 0.82]} castShadow={false}>
      <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.6} />
    </RBox>
    {/* Pickup chute */}
    <RBox args={[1.48, 0.62, 0.16]} radius={0.08} position={[-0.16, 0.72, 0.76]}>
      <NoiseMaterial kind="metal" color="#090d16" metalness={0.68} roughness={0.3} />
    </RBox>
    <pointLight position={[0, 2.6, 1.5]} color="#38bdf8" intensity={6} distance={7} />
  </group>
);

const ArcadeStool: React.FC<{
  position: [number, number, number];
  accent?: string;
}> = ({position, accent = '#e879f9'}) => (
  <group position={position}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.38, 0.42, 0.12, 16]} />
      <NoiseMaterial kind="metal" color="#64748b" metalness={0.82} roughness={0.24} />
    </mesh>
    <mesh position={[0, 0.66, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.09, 1.15, 12]} />
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.28, 0.025, 8, 18]} />
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.2} />
    </mesh>
    <mesh position={[0, 1.28, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.4, 0.18, 16]} />
      <NoiseMaterial kind="fabric" color="#1e1b4b" roughness={0.72} />
    </mesh>
    <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.4, 0.026, 8, 18]} />
      <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
    </mesh>
  </group>
);

const LoungeBench: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  accent?: string;
}> = ({position, rotationY = 0, accent = '#22d3ee'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[3.4, 0.48, 1.18]} radius={0.12} position={[0, 0.24, 0]}>
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.62} roughness={0.34} />
    </RBox>
    <RBox args={[3.36, 0.07, 1.14]} radius={0.08} position={[0, 0.1, 0]} castShadow={false}>
      <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5} />
    </RBox>
    <RBox args={[3.52, 0.36, 1.32]} radius={0.14} position={[0, 0.66, 0]}>
      <NoiseMaterial kind="fabric" color="#312e81" roughness={0.74} />
    </RBox>
  </group>
);

const TrashBin: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.66, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.46, 0.4, 1.32, 16]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.62} roughness={0.36} />
    </mesh>
    <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.46, 0.04, 8, 18]} />
      <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.4} />
    </mesh>
    <mesh position={[0, 1.34, 0]} castShadow>
      <sphereGeometry args={[0.44, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.3} />
    </mesh>
  </group>
);

const NeonWallPanel: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  colorA: string;
  colorB: string;
  variant?: 'bars' | 'frame' | 'chevron';
}> = ({position, rotationY = 0, colorA, colorB, variant = 'frame'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[3.1, 1.85, 0.14]} radius={0.1} position={[0, 0, 0]}>
      <NoiseMaterial kind="metal" color="#0b0d1f" metalness={0.65} roughness={0.36} />
    </RBox>
    {variant === 'frame' && (
      <>
        <RBox args={[2.76, 0.1, 0.08]} radius={0.08} position={[0, 0.72, 0.08]} castShadow={false}>
          <meshStandardMaterial color={colorA} emissive={colorA} emissiveIntensity={1.7} />
        </RBox>
        <RBox args={[2.76, 0.1, 0.08]} radius={0.08} position={[0, -0.72, 0.08]} castShadow={false}>
          <meshStandardMaterial color={colorA} emissive={colorA} emissiveIntensity={1.7} />
        </RBox>
        <RBox args={[0.1, 1.48, 0.08]} radius={0.08} position={[-1.33, 0, 0.08]} castShadow={false}>
          <meshStandardMaterial color={colorB} emissive={colorB} emissiveIntensity={1.7} />
        </RBox>
        <RBox args={[0.1, 1.48, 0.08]} radius={0.08} position={[1.33, 0, 0.08]} castShadow={false}>
          <meshStandardMaterial color={colorB} emissive={colorB} emissiveIntensity={1.7} />
        </RBox>
        <mesh position={[0, 0, 0.09]}>
          <torusGeometry args={[0.44, 0.05, 10, 24]} />
          <meshStandardMaterial color={colorB} emissive={colorB} emissiveIntensity={1.9} />
        </mesh>
      </>
    )}
    {variant === 'bars' && (
      <>
        {[-0.95, -0.48, 0, 0.48, 0.95].map((bx, i) => {
          const heights = [0.55, 1.15, 1.42, 0.92, 0.68];
          const col = i % 2 === 0 ? colorA : colorB;
          return (
            <RBox
              key={bx}
              args={[0.24, heights[i], 0.09]}
              radius={0.08}
              position={[bx, -0.68 + heights[i] * 0.5, 0.08]}
              castShadow={false}
            >
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.8} />
            </RBox>
          );
        })}
      </>
    )}
    {variant === 'chevron' && (
      <>
        {[-0.75, 0, 0.75].map((cx, i) => {
          const col = i % 2 === 0 ? colorA : colorB;
          return (
            <group key={cx} position={[cx, 0, 0.08]}>
              <RBox args={[0.12, 0.78, 0.08]} radius={0.08} position={[0, 0.28, 0]} rotation={[0, 0, -0.55]} castShadow={false}>
                <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.8} />
              </RBox>
              <RBox args={[0.12, 0.78, 0.08]} radius={0.08} position={[0, -0.28, 0]} rotation={[0, 0, 0.55]} castShadow={false}>
                <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.8} />
              </RBox>
            </group>
          );
        })}
      </>
    )}
  </group>
);

const CurvedCeilingFixture: React.FC<{
  position: [number, number, number];
  radius?: number;
  color: string;
}> = ({position, radius = 2.1, color}) => (
  <group position={position}>
    {/* Suspension rods anchored up to ceiling y = 8.6 */}
    {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => (
      <mesh key={i} position={[Math.cos(ang) * radius, 0.42, Math.sin(ang) * radius]}>
        <cylinderGeometry args={[0.025, 0.025, 0.84, 8]} />
        <NoiseMaterial kind="metal" color="#475569" metalness={0.82} roughness={0.28} />
      </mesh>
    ))}
    {/* Curved neon halo ring */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.085, 12, 36]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.85} />
    </mesh>
  </group>
);

export interface NeonArcadeProps {
  /** Slightly boost neon pulse energy for high-tension beats */
  hypeMode?: boolean;
}

/**
 * Reusable Cinematic Neon Arcade Interior (`src/locations/NeonArcade.tsx`).
 * Room envelope: X in [-11.8, +11.8], Z in [-11.8, +11.8], Ceiling Y = 8.6.
 * Open center aisle/stage: X in [-6.5, +6.5], Z in [-6.2, +7.8].
 */
export const NeonArcade: React.FC<NeonArcadeProps> = ({hypeMode = false}) => {
  const frame = useCurrentFrame();
  const floorTex = useMemo(() => makeArcadeFloorTexture(), []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  const pulse = hypeMode ? 0.9 + Math.sin(frame * 0.22) * 0.25 : 0.95 + Math.sin(frame * 0.08) * 0.08;

  return (
    <group>
      <color attach="background" args={['#070512']} />
      <fog attach="fog" args={['#09071a', 20, 48]} />

      {/* Atmospheric Neon + Warm Amber Accent Lighting */}
      <ambientLight intensity={0.42} color="#cbd5e1" />
      <hemisphereLight args={['#a5b4fc', '#1e1b4b', 0.48]} />
      <directionalLight position={[6, 9, 8]} intensity={0.72} color="#e2e8f0" castShadow />

      {/* Center aisle crisp readability pool */}
      <pointLight position={[0, 6.8, 0.8]} color="#f8fafc" intensity={24} distance={24} decay={1.25} />
      {/* Cyan / Magenta / Amber rim pools */}
      <pointLight position={[-8.6, 5.4, -2.0]} color="#22d3ee" intensity={20 * pulse} distance={18} decay={1.3} />
      <pointLight position={[8.6, 5.4, -1.5]} color="#e879f9" intensity={20 * pulse} distance={18} decay={1.3} />
      <pointLight position={[0, 5.8, -8.2]} color="#f59e0b" intensity={18} distance={16} decay={1.3} />
      <pointLight position={[-6.8, 4.8, -7.8]} color="#e879f9" intensity={12} distance={12} decay={1.4} />
      <pointLight position={[7.2, 4.8, -7.8]} color="#22d3ee" intensity={12} distance={12} decay={1.4} />
      <pointLight position={[0, 5.8, 7.6]} color="#a855f7" intensity={14} distance={16} decay={1.4} />

      {/* Patterned Dark Floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[24.4, 24.4]} />
        <meshStandardMaterial map={floorTex} roughness={0.48} metalness={0.14} />
      </mesh>

      {/* Subtle Emissive Neon Floor Strips framing the clear center aisle */}
      {([-4.6, 4.6] as const).map((sx, idx) => (
        <RBox key={sx} args={[0.14, 0.02, 13.8]} radius={0.08} position={[sx, 0.015, 0.8]} castShadow={false}>
          <meshStandardMaterial
            color={idx === 0 ? '#22d3ee' : '#e879f9'}
            emissive={idx === 0 ? '#22d3ee' : '#e879f9'}
            emissiveIntensity={1.45 * pulse}
          />
        </RBox>
      ))}
      <RBox args={[9.32, 0.02, 0.14]} radius={0.08} position={[0, 0.015, -6.1]} castShadow={false}>
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.4} />
      </RBox>
      <RBox args={[9.32, 0.02, 0.14]} radius={0.08} position={[0, 0.015, 7.7]} castShadow={false}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.35} />
      </RBox>
      {/* Subtle glowing center floor rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0.8]}>
        <ringGeometry args={[2.55, 2.68, 40]} />
        <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0.8]}>
        <ringGeometry args={[3.1, 3.2, 40]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.0} />
      </mesh>

      {/* Ceiling (y = 8.6) & Coffer Ribs */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.6, 0]}>
        <planeGeometry args={[24.4, 24.4]} />
        <NoiseMaterial kind="stucco" color="#0b0d1a" repeat={[8, 8]} />
      </mesh>
      {[-6.5, 0, 6.5].map((bz) => (
        <RBox key={bz} args={[23.6, 0.34, 0.42]} radius={0.09} position={[0, 8.43, bz]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#111827" metalness={0.55} roughness={0.42} />
        </RBox>
      ))}
      {/* Curved Ceiling Neon Ring Fixtures (bottom at y >= 7.7) */}
      <CurvedCeilingFixture position={[0, 7.82, 0.8]} radius={2.75} color="#22d3ee" />
      <CurvedCeilingFixture position={[-5.8, 7.9, -3.2]} radius={1.65} color="#e879f9" />
      <CurvedCeilingFixture position={[5.8, 7.9, -3.2]} radius={1.65} color="#f59e0b" />
      <CurvedCeilingFixture position={[-5.8, 7.9, 5.2]} radius={1.55} color="#f59e0b" />
      <CurvedCeilingFixture position={[5.8, 7.9, 5.2]} radius={1.55} color="#22d3ee" />

      {/* Perimeter Walls (RoundedBoxGeometry, thickness 0.4, inner faces at +-11.8) */}
      <RBox args={[24.4, 8.7, 0.4]} radius={0.09} position={[0, 4.35, -12.0]}>
        <NoiseMaterial kind="stucco" color="#14132a" repeat={[8, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[24.4, 8.7, 0.4]} radius={0.09} position={[0, 4.35, 12.0]}>
        <NoiseMaterial kind="stucco" color="#14132a" repeat={[8, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[0.4, 8.7, 24.4]} radius={0.09} position={[-12.0, 4.35, 0]}>
        <NoiseMaterial kind="stucco" color="#14132a" repeat={[8, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[0.4, 8.7, 24.4]} radius={0.09} position={[12.0, 4.35, 0]}>
        <NoiseMaterial kind="stucco" color="#14132a" repeat={[8, 3]} roughness={0.78} />
      </RBox>

      {/* Architectural Horizontal Neon Wall Trim Bands */}
      <RBox args={[23.6, 0.14, 0.12]} radius={0.08} position={[0, 6.85, -11.74]} castShadow={false}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
      </RBox>
      <RBox args={[23.6, 0.14, 0.12]} radius={0.08} position={[0, 6.85, 11.74]} castShadow={false}>
        <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.6} />
      </RBox>
      {([-1, 1] as const).map((side) => (
        <React.Fragment key={`wall-trim-${side}`}>
          <RBox args={[0.12, 0.14, 23.6]} radius={0.08} position={[side * 11.74, 6.85, 0]} castShadow={false}>
            <meshStandardMaterial
              color={side === -1 ? '#e879f9' : '#22d3ee'}
              emissive={side === -1 ? '#e879f9' : '#22d3ee'}
              emissiveIntensity={1.6}
            />
          </RBox>
          <RBox args={[0.14, 0.42, 23.6]} radius={0.08} position={[side * 11.74, 0.21, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.6} roughness={0.35} />
          </RBox>
        </React.Fragment>
      ))}

      {/* Back Wall Prize Counter & Illuminated Shelves */}
      <PrizeCounter position={[0, 0, -8.5]} />
      <PrizeWallShelves position={[0, 0, -11.2]} />

      {/* Back-Left Claw Machine filled with Plushies & Back-Right Vending Machine */}
      <ClawMachine position={[-7.8, 0, -8.8]} rotationY={0.35} />
      <VendingMachine position={[7.9, 0, -8.8]} rotationY={-0.35} />
      <TrashBin position={[5.6, 0, -9.2]} />

      {/* Left Wall Row of Retro Arcade Cabinets */}
      <ArcadeCabinet position={[-10.2, 0, -5.2]} rotationY={Math.PI / 2} accent="#22d3ee" secondary="#e879f9" variant={0} />
      <ArcadeCabinet position={[-10.2, 0, -2.8]} rotationY={Math.PI / 2} accent="#e879f9" secondary="#f59e0b" variant={1} />
      <ArcadeCabinet position={[-10.2, 0, -0.4]} rotationY={Math.PI / 2} accent="#f59e0b" secondary="#22d3ee" variant={2} />
      <ArcadeCabinet position={[-10.2, 0, 2.0]} rotationY={Math.PI / 2} accent="#38bdf8" secondary="#fb7185" variant={0} />
      <ArcadeCabinet position={[-10.2, 0, 4.4]} rotationY={Math.PI / 2} accent="#e879f9" secondary="#22d3ee" variant={1} />

      {/* Right Wall Row of Retro Arcade Cabinets */}
      <ArcadeCabinet position={[10.2, 0, -4.0]} rotationY={-Math.PI / 2} accent="#f59e0b" secondary="#e879f9" variant={2} />
      <ArcadeCabinet position={[10.2, 0, -1.6]} rotationY={-Math.PI / 2} accent="#22d3ee" secondary="#f59e0b" variant={0} />
      <ArcadeCabinet position={[10.2, 0, 0.8]} rotationY={-Math.PI / 2} accent="#e879f9" secondary="#38bdf8" variant={1} />
      <ArcadeCabinet position={[10.2, 0, 3.2]} rotationY={-Math.PI / 2} accent="#fb7185" secondary="#22d3ee" variant={2} />

      {/* Arcade Stools placed cleanly at select cabinets */}
      <ArcadeStool position={[-8.3, 0, -2.8]} accent="#22d3ee" />
      <ArcadeStool position={[-8.3, 0, 2.0]} accent="#e879f9" />
      <ArcadeStool position={[8.3, 0, -1.6]} accent="#f59e0b" />
      <ArcadeStool position={[8.3, 0, 3.2]} accent="#22d3ee" />

      {/* Rounded Lounge Benches near front flanks (keeping center aisle wide open) */}
      <LoungeBench position={[-8.4, 0, 8.2]} rotationY={0.45} accent="#22d3ee" />
      <LoungeBench position={[8.4, 0, 8.2]} rotationY={-0.45} accent="#e879f9" />

      {/* Geometric Neon Wall Signage Panels (no text clutter / floating cards) */}
      <NeonWallPanel position={[-7.8, 5.5, -11.68]} colorA="#e879f9" colorB="#22d3ee" variant="frame" />
      <NeonWallPanel position={[7.8, 5.5, -11.68]} colorA="#22d3ee" colorB="#f59e0b" variant="bars" />
      <NeonWallPanel position={[-11.68, 5.2, -3.0]} rotationY={Math.PI / 2} colorA="#22d3ee" colorB="#e879f9" variant="chevron" />
      <NeonWallPanel position={[-11.68, 5.2, 2.8]} rotationY={Math.PI / 2} colorA="#f59e0b" colorB="#e879f9" variant="bars" />
      <NeonWallPanel position={[11.68, 5.2, -2.8]} rotationY={-Math.PI / 2} colorA="#e879f9" colorB="#22d3ee" variant="bars" />
      <NeonWallPanel position={[11.68, 5.2, 2.8]} rotationY={-Math.PI / 2} colorA="#22d3ee" colorB="#f59e0b" variant="chevron" />
      <NeonWallPanel position={[0, 4.9, 11.68]} rotationY={Math.PI} colorA="#e879f9" colorB="#22d3ee" variant="frame" />
    </group>
  );
};
