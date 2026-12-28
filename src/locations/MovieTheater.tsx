import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import type {CameraBounds} from '../camera/shotSystem';

export type MovieTheaterScreenMode = 'cinema_glow' | 'title_card' | 'credits' | 'blank';

/**
 * Recommended `ROOM_CAMERA_BOUNDS` entry for `src/camera/shotSystem.ts`:
 *
 * ```ts
 * // MovieTheater: walls at x=+-11.6 (acoustic panels +-11.2), curtains z=-11.4,
 * // rear wall z=+12.6, ceiling y=10.8 (ceiling ribs y=10.2).
 * // Front stage (y=0.0) spans x=-10.4..+10.4, z=-9.8..-2.6.
 * // Note: Tiered risers step up from y=0.54 (Tier 0, z=-1.8..+1.0) to y=2.70 (rear landing, z=+9.4..+12.6),
 * // so keep rear-row camera Y >= tierTop + 1.0 when shooting from behind the seating rows.
 * MovieTheater: {
 *   minX: -10.4,
 *   maxX: 10.4,
 *   minY: 1.0,
 *   maxY: 9.2,
 *   minZ: -10.2,
 *   maxZ: 11.4,
 * },
 * ```
 */
export const MOVIE_THEATER_CAMERA_BOUNDS: CameraBounds = {
  minX: -10.4,
  maxX: 10.4,
  minY: 1.0,
  maxY: 9.2,
  minZ: -10.2,
  maxZ: 11.4,
};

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
    const r = Math.min(radius, args[0] * 0.4, args[1] * 0.4, args[2] * 0.4);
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

function makeMovieScreenTexture(mode: MovieTheaterScreenMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'cinema_glow') {
    // Cinematic atmospheric twilight horizon frame (text-free, rich screen bounce)
    const sky = ctx.createLinearGradient(0, 0, 0, 340);
    sky.addColorStop(0, '#0b1433');
    sky.addColorStop(0.45, '#1e2c5d');
    sky.addColorStop(0.76, '#7c3255');
    sky.addColorStop(1, '#f59e62');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle filmic glowing sun orb on horizon
    const sunGrad = ctx.createRadialGradient(512, 300, 12, 512, 300, 210);
    sunGrad.addColorStop(0, 'rgba(255, 247, 214, 0.95)');
    sunGrad.addColorStop(0.28, 'rgba(251, 191, 36, 0.55)');
    sunGrad.addColorStop(0.65, 'rgba(244, 114, 182, 0.16)');
    sunGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Soft layered distant clouds
    ctx.fillStyle = 'rgba(255, 224, 190, 0.14)';
    [
      [210, 145, 190, 28],
      [780, 120, 220, 32],
      [480, 195, 280, 22],
      [160, 230, 140, 20],
      [850, 225, 165, 24],
    ].forEach(([cx, cy, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant mountain silhouettes & reflective water below horizon
    ctx.fillStyle = '#181430';
    ctx.beginPath();
    ctx.moveTo(0, 322);
    ctx.lineTo(150, 276);
    ctx.lineTo(295, 302);
    ctx.lineTo(420, 268);
    ctx.lineTo(540, 306);
    ctx.lineTo(690, 262);
    ctx.lineTo(845, 294);
    ctx.lineTo(1024, 270);
    ctx.lineTo(1024, 340);
    ctx.lineTo(0, 340);
    ctx.closePath();
    ctx.fill();

    const water = ctx.createLinearGradient(0, 328, 0, 512);
    water.addColorStop(0, '#3a2244');
    water.addColorStop(0.5, '#191936');
    water.addColorStop(1, '#0c0b1e');
    ctx.fillStyle = water;
    ctx.fillRect(0, 328, 1024, 184);

    // Sun shimmer bands across water
    for (let i = 0; i < 11; i++) {
      const y = 338 + i * 13;
      const w = Math.max(24, 210 - i * 14 + (i % 2 === 0 ? 18 : -10));
      ctx.fillStyle = `rgba(253, 215, 140, ${0.42 - i * 0.03})`;
      ctx.fillRect(512 - w * 0.5, y, w, 5);
    }

    // Widescreen letterbox cinematic bars
    ctx.fillStyle = '#040407';
    ctx.fillRect(0, 0, 1024, 44);
    ctx.fillRect(0, 468, 1024, 44);
  } else if (mode === 'title_card') {
    const bg = ctx.createRadialGradient(512, 256, 30, 512, 256, 560);
    bg.addColorStop(0, '#7f1d1d');
    bg.addColorStop(0.55, '#3b0a17');
    bg.addColorStop(1, '#12050b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    // Art-Deco sunburst rays
    ctx.save();
    ctx.translate(512, 256);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.09)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-28, -560);
      ctx.lineTo(28, -560);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Double gold Art-Deco frame border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 42, 928, 428);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 60, 892, 392);

    // Center film emblem ring
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(512, 256, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
    ctx.fill();

    // Clean play triangle mark
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(486, 214);
    ctx.lineTo(558, 256);
    ctx.lineTo(486, 298);
    ctx.closePath();
    ctx.fill();
  } else if (mode === 'credits') {
    ctx.fillStyle = '#070812';
    ctx.fillRect(0, 0, 1024, 512);
    // Clean minimal horizontal light bars representing rolling credits
    for (let i = 0; i < 9; i++) {
      const y = 78 + i * 44;
      const alpha = 0.25 + (1 - Math.abs(i - 4) / 5) * 0.55;
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      const leftW = i % 3 === 0 ? 180 : 120;
      ctx.fillRect(320, y, leftW, 12);
      ctx.fillRect(540, y, 165, 12);
    }
  } else {
    const grad = ctx.createRadialGradient(512, 256, 40, 512, 256, 580);
    grad.addColorStop(0, '#eef2ff');
    grad.addColorStop(0.65, '#cbd5e1');
    grad.addColorStop(1, '#64748b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);
  }

  // Soft corner cinema vignette
  const vig = ctx.createRadialGradient(512, 256, 240, 512, 256, 620);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePopcornStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#b91c1c';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 16, 128);
  }
  // Subtle gold trim band near rim
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 256, 10);
  ctx.fillRect(0, 118, 256, 10);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeBeamFadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  // Grayscale alphaMap (Three.js reads the green channel, NOT canvas alpha)
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 64, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  // Top (v=1, projector lens) = bright -> Bottom (v=0, movie screen) = soft fade
  grad.addColorStop(0, '#f2f2f2');
  grad.addColorStop(0.22, '#999999');
  grad.addColorStop(0.7, '#383838');
  grad.addColorStop(1, '#080808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Smoothly curved concave theater screen geometry (bows forward toward audience at left/right edges). */
function useCurvedScreenGeometry(width: number, height: number, curveDepth: number): THREE.PlaneGeometry {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 32, 8);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const u = x / (width * 0.5); // -1..+1
      // Center stays at z=0; edges curve forward (+Z toward audience)
      pos.setZ(i, u * u * curveDepth);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, [width, height, curveDepth]);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
}

const SEAT_PITCH = 1.78;
const SEAT_BANK_XS = [3.85, 5.63, 7.41, 9.19]; // mirrored for left/right banks
const TIER_DEPTH = 2.8;
const TIER_START_Z = -1.8;
const TIER_STEP_H = 0.54;

interface SeatRowConfig {
  tierIndex: number;
  floorY: number;
  seatZ: number;
}

const SEAT_ROWS: SeatRowConfig[] = [0, 1, 2, 3].map((k) => ({
  tierIndex: k,
  floorY: (k + 1) * TIER_STEP_H,
  seatZ: TIER_START_Z + k * TIER_DEPTH + 1.65,
}));

const TheaterArmrest: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Rounded cast metal armrest support column */}
    <RBox args={[0.24, 0.96, 0.78]} radius={0.08} position={[0, 0.48, 0.06]}>
      <NoiseMaterial kind="metal" color="#1e1b24" metalness={0.62} roughness={0.38} />
    </RBox>
    {/* Weighted floor flange plate */}
    <RBox args={[0.34, 0.18, 1.08]} radius={0.08} position={[0, 0.09, 0.04]}>
      <NoiseMaterial kind="metal" color="#111015" metalness={0.7} roughness={0.34} />
    </RBox>
    {/* Padded leather/velvet top armrest */}
    <RBox args={[0.3, 0.22, 1.04]} radius={0.09} position={[0, 1.04, -0.02]}>
      <NoiseMaterial kind="fabric" color="#3b0d17" roughness={0.62} />
    </RBox>
    {/* Front cupholder housing */}
    <mesh position={[0, 1.02, -0.5]} castShadow receiveShadow>
      <cylinderGeometry args={[0.17, 0.15, 0.22, 16]} />
      <NoiseMaterial kind="metal" color="#141319" metalness={0.72} roughness={0.32} />
    </mesh>
    {/* Recessed dark cupholder interior */}
    <mesh position={[0, 1.132, -0.5]}>
      <cylinderGeometry args={[0.125, 0.125, 0.015, 14]} />
      <meshStandardMaterial color="#050406" roughness={0.8} />
    </mesh>
    {/* Brushed brass cupholder rim ring */}
    <mesh position={[0, 1.135, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.145, 0.022, 10, 18]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.26} />
    </mesh>
  </group>
);

const PopcornBucketProp: React.FC<{
  position: [number, number, number];
  stripeTex: THREE.CanvasTexture;
  scale?: number;
}> = ({position, stripeTex, scale = 1}) => (
  <group position={position} scale={scale}>
    {/* Classic tapered striped cinema bucket */}
    <mesh position={[0, 0.23, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.125, 0.46, 16]} />
      <meshStandardMaterial map={stripeTex} roughness={0.78} metalness={0.02} />
    </mesh>
    {/* Rounded golden rim collar */}
    <mesh position={[0, 0.455, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.18, 0.016, 8, 16]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.7} />
    </mesh>
    {/* Fluffy mounded popcorn kernel cluster */}
    {[
      [0, 0.51, 0, 0.095],
      [-0.08, 0.49, 0.06, 0.075],
      [0.08, 0.49, -0.05, 0.08],
      [0.05, 0.51, 0.08, 0.068],
      [-0.07, 0.495, -0.07, 0.072],
      [0, 0.55, 0.01, 0.068],
    ].map(([kx, ky, kz, kr], i) => (
      <mesh key={i} position={[kx, ky, kz]} castShadow>
        <sphereGeometry args={[kr, 10, 8]} />
        <NoiseMaterial kind="stucco" color={i % 2 === 0 ? '#fef08a' : '#fde68a'} roughness={0.88} />
      </mesh>
    ))}
  </group>
);

const SodaCupProp: React.FC<{
  position: [number, number, number];
  cupColor?: string;
  rotationY?: number;
}> = ({position, cupColor = '#dc2626', rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Tapered cup seated cleanly inside armrest cupholder */}
    <mesh position={[0, 0.21, 0]} castShadow>
      <cylinderGeometry args={[0.132, 0.092, 0.42, 14]} />
      <NoiseMaterial kind="stucco" color={cupColor} roughness={0.6} />
    </mesh>
    {/* White cup stripe accent */}
    <mesh position={[0, 0.24, 0]}>
      <cylinderGeometry args={[0.118, 0.106, 0.11, 14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.55} />
    </mesh>
    {/* Snap-on dome plastic lid */}
    <mesh position={[0, 0.43, 0]}>
      <cylinderGeometry args={[0.138, 0.142, 0.04, 14]} />
      <meshStandardMaterial color="#f1f5f9" roughness={0.38} metalness={0.05} />
    </mesh>
    {/* Angled drinking straw */}
    <mesh position={[0.02, 0.54, 0]} rotation={[0.08, 0, -0.18]} castShadow>
      <cylinderGeometry args={[0.014, 0.014, 0.26, 8]} />
      <meshStandardMaterial color="#fde047" roughness={0.4} />
    </mesh>
  </group>
);

const TheaterSeat: React.FC<{
  position: [number, number, number];
  includeLeftArm?: boolean;
  includeRightArm?: boolean;
}> = ({position, includeLeftArm = true, includeRightArm = true}) => (
  <group position={position}>
    {/* Plush crimson velvet seat cushion (faces -Z toward movie screen) */}
    <RBox
      args={[1.36, 0.34, 1.12]}
      radius={0.12}
      position={[0, 0.72, -0.08]}
      rotation={[0.08, 0, 0]}
    >
      <NoiseMaterial kind="fabric" color="#881337" repeat={[2, 2]} roughness={0.86} bumpScale={0.09} />
    </RBox>
    {/* Rounded front thigh bolster roll */}
    <mesh position={[0, 0.67, -0.58]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
      <cylinderGeometry args={[0.165, 0.165, 1.32, 16]} />
      <NoiseMaterial kind="fabric" color="#9f1239" repeat={[2, 1]} roughness={0.84} />
    </mesh>
    {/* Under-seat molded dark support pan */}
    <RBox args={[1.28, 0.22, 0.98]} radius={0.08} position={[0, 0.52, -0.02]}>
      <NoiseMaterial kind="metal" color="#18161e" metalness={0.55} roughness={0.44} />
    </RBox>
    {/* Tall reclined velvet backrest */}
    <RBox
      args={[1.38, 1.56, 0.36]}
      radius={0.14}
      position={[0, 1.5, 0.44]}
      rotation={[0.2, 0, 0]}
    >
      <NoiseMaterial kind="fabric" color="#9f1239" repeat={[2, 2]} roughness={0.86} bumpScale={0.1} />
    </RBox>
    {/* Subtle vertical tufted center seam ribs on backrest */}
    {[-0.3, 0.3].map((tx) => (
      <RBox
        key={tx}
        args={[0.22, 1.18, 0.2]}
        radius={0.08}
        position={[tx, 1.48, 0.33]}
        rotation={[0.2, 0, 0]}
        castShadow={false}
      >
        <NoiseMaterial kind="fabric" color="#881337" repeat={[1, 2]} roughness={0.88} />
      </RBox>
    ))}
    {/* Plush headrest pillow bolster */}
    <RBox
      args={[1.18, 0.44, 0.26]}
      radius={0.12}
      position={[0, 2.08, 0.52]}
      rotation={[0.18, 0, 0]}
    >
      <NoiseMaterial kind="fabric" color="#be123c" repeat={[2, 1]} roughness={0.84} />
    </RBox>
    {/* Walnut-stained curved outer rear shell (finished look when shooting back up rows) */}
    <RBox
      args={[1.42, 1.58, 0.2]}
      radius={0.09}
      position={[0, 1.48, 0.58]}
      rotation={[0.2, 0, 0]}
    >
      <NoiseMaterial kind="wood" color="#2d1719" repeat={[2, 2]} roughness={0.58} />
    </RBox>

    {includeLeftArm && <TheaterArmrest position={[-SEAT_PITCH * 0.5, 0, 0]} />}
    {includeRightArm && <TheaterArmrest position={[SEAT_PITCH * 0.5, 0, 0]} />}
  </group>
);

const ArtDecoSconce: React.FC<{
  position: [number, number, number];
  side: -1 | 1;
  dim: boolean;
}> = ({position, side, dim}) => {
  const glow = dim ? 1.35 : 1.75;
  return (
    <group position={position} rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
      {/* Stepped brushed-brass backing plate */}
      <RBox args={[0.52, 2.55, 0.22]} radius={0.08} position={[0, 0, 0.04]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#785219" metalness={0.82} roughness={0.28} />
      </RBox>
      {/* Top & bottom Art-Deco chevron fin caps */}
      {[-1.24, 1.24].map((cy) => (
        <RBox key={cy} args={[0.66, 0.24, 0.34]} radius={0.08} position={[0, cy, 0.1]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.86} roughness={0.24} />
        </RBox>
      ))}
      {/* Inner vertical glowing warm amber opal glass bar */}
      <mesh position={[0, 0, 0.19]}>
        <cylinderGeometry args={[0.11, 0.11, 2.15, 14]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#f59e0b"
          emissiveIntensity={glow}
          roughness={0.24}
        />
      </mesh>
      {/* Subtle outer brass center rib */}
      <mesh position={[0, 0, 0.27]}>
        <cylinderGeometry args={[0.025, 0.025, 2.24, 8]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.86} roughness={0.26} />
      </mesh>
    </group>
  );
};

const DrapedCurtainColumn: React.FC<{
  xStart: number;
  xEnd: number;
  yBottom: number;
  yTop: number;
  zBase: number;
}> = ({xStart, xEnd, yBottom, yTop, zBase}) => {
  const pleatCount = 8;
  const height = yTop - yBottom;
  const yMid = (yBottom + yTop) * 0.5;
  const pleats = [];
  for (let i = 0; i < pleatCount; i++) {
    const t = i / (pleatCount - 1);
    const px = xStart + (xEnd - xStart) * t;
    const wave = Math.sin(i * 1.45) * 0.16;
    const radius = 0.27 + (i % 2) * 0.055;
    pleats.push({px, z: zBase + wave, radius, shade: i % 2 === 0 ? '#6b0f1a' : '#7f1d1d'});
  }
  return (
    <group>
      {pleats.map((p, idx) => (
        <mesh key={idx} position={[p.px, yMid, p.z]} castShadow receiveShadow>
          <cylinderGeometry args={[p.radius * 0.94, p.radius * 1.04, height, 14]} />
          <NoiseMaterial kind="fabric" color={p.shade} repeat={[1, 4]} roughness={0.9} bumpScale={0.12} />
        </mesh>
      ))}
    </group>
  );
};

const SafetyHandrailSection: React.FC<{
  xStart: number;
  xEnd: number;
  floorY: number;
  z: number;
}> = ({xStart, xEnd, floorY, z}) => {
  const width = Math.abs(xEnd - xStart);
  const midX = (xStart + xEnd) * 0.5;
  const postCount = 4;
  const posts = Array.from({length: postCount}, (_, i) => xStart + (width * i) / (postCount - 1));
  const railH = 1.46;

  return (
    <group position={[0, floorY, z]}>
      {/* Vertical flanged stanchions */}
      {posts.map((px, i) => (
        <group key={i} position={[px, 0, 0]}>
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.18, 0.12, 14]} />
            <NoiseMaterial kind="metal" color="#272129" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[0, railH * 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, railH, 12]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.86} roughness={0.24} />
          </mesh>
          {/* Rounded brass finial cap */}
          <mesh position={[0, railH + 0.02, 0]}>
            <sphereGeometry args={[0.072, 10, 8]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Top & mid horizontal tubular brass rails */}
      <mesh position={[midX, railH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.052, 0.052, width + 0.12, 14]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[midX, railH * 0.56, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, width, 12]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Subtle dark-tinted safety modesty glass panel */}
      <mesh position={[midX, railH * 0.54, 0]}>
        <planeGeometry args={[width - 0.18, railH * 0.72]} />
        <meshStandardMaterial
          color="#cbd5e1"
          transparent
          opacity={0.14}
          roughness={0.12}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export interface MovieTheaterProps {
  /** Ambient movie screen content mode */
  screenMode?: MovieTheaterScreenMode;
  /** Dim sconces for active screening mood vs slightly brighter house lights */
  lightsDim?: boolean;
}

/**
 * Reusable Cinematic Movie Theater Auditorium interior (`src/locations/MovieTheater.tsx`).
 * Room inner bounds: X: -11.6..+11.6, Z: -12.6..+12.6, Ceiling Y: 10.8.
 * Clear center front stage at y=0.0 (x: -10.4..+10.4, z: -9.8..-2.6) plus wide
 * stepped center aisle (x: -2.9..+2.9) lined with glowing amber step lights.
 */
export const MovieTheater: React.FC<MovieTheaterProps> = ({
  screenMode = 'cinema_glow',
  lightsDim = true,
}) => {
  const frame = useCurrentFrame();

  const screenTex = useMemo(() => makeMovieScreenTexture(screenMode), [screenMode]);
  const popcornTex = useMemo(() => makePopcornStripeTexture(), []);
  const beamTex = useMemo(() => makeBeamFadeTexture(), []);
  const curvedScreenGeo = useCurvedScreenGeometry(16.0, 7.2, 0.92);

  useEffect(() => () => screenTex.dispose(), [screenTex]);
  useEffect(() => () => popcornTex.dispose(), [popcornTex]);
  useEffect(() => () => beamTex.dispose(), [beamTex]);

  // Deterministic gentle projector cinema shimmer (zero Math.random / Date.now)
  const flicker = 0.95 + Math.sin(frame * 0.37) * 0.03 + Math.sin(frame * 0.19) * 0.02;

  const screenBounceColor =
    screenMode === 'title_card'
      ? '#fbbf24'
      : screenMode === 'credits'
        ? '#93c5fd'
        : screenMode === 'blank'
          ? '#e2e8f0'
          : '#f5b786';

  // Exact vector orientation from projection booth aperture to movie screen center
  const beamTransform = useMemo(() => {
    const start = new THREE.Vector3(0, 8.15, 12.15);
    const end = new THREE.Vector3(0, 5.2, -12.0);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const dir = end.clone().sub(start);
    const len = dir.length();
    // Cylinder top (+Y) at start (projector lens), bottom (-Y) at end (screen)
    const up = new THREE.Vector3(0, -1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    const euler = new THREE.Euler().setFromQuaternion(quat);
    return {mid: [mid.x, mid.y, mid.z] as [number, number, number], len, euler};
  }, []);

  // Rotating film reels inside projection booth
  const reelAngle = frame * 0.09;

  // Curated armrest prop placements (grounded at exact seat armrest/cupholder coords)
  const seatProps: Array<{
    tierIndex: number;
    armX: number;
    type: 'popcorn' | 'soda' | 'both';
    sodaColor?: string;
  }> = [
    {tierIndex: 0, armX: -3.85 + SEAT_PITCH * 0.5, type: 'both', sodaColor: '#dc2626'},
    {tierIndex: 0, armX: 3.85 - SEAT_PITCH * 0.5, type: 'soda', sodaColor: '#0284c7'},
    {tierIndex: 0, armX: 5.63 + SEAT_PITCH * 0.5, type: 'popcorn'},
    {tierIndex: 1, armX: -5.63 + SEAT_PITCH * 0.5, type: 'popcorn'},
    {tierIndex: 1, armX: -3.85 + SEAT_PITCH * 0.5, type: 'soda', sodaColor: '#7c3aed'},
    {tierIndex: 1, armX: 3.85 + SEAT_PITCH * 0.5, type: 'both', sodaColor: '#dc2626'},
    {tierIndex: 2, armX: -7.41 + SEAT_PITCH * 0.5, type: 'soda', sodaColor: '#059669'},
    {tierIndex: 2, armX: 5.63 - SEAT_PITCH * 0.5, type: 'popcorn'},
    {tierIndex: 3, armX: -5.63 - SEAT_PITCH * 0.5, type: 'both', sodaColor: '#ea580c'},
    {tierIndex: 3, armX: 7.41 - SEAT_PITCH * 0.5, type: 'soda', sodaColor: '#0284c7'},
  ];

  return (
    <group>
      <color attach="background" args={['#09060d']} />
      <fog attach="fog" args={['#0c0711', 22, 50]} />

      {/* Cinematic Warm-Amber vs Cool-Screen Bounce Lighting */}
      <ambientLight intensity={lightsDim ? 0.34 : 0.58} color="#d6c8dc" />
      <hemisphereLight
        args={[lightsDim ? '#fde68a' : '#fff7ed', '#1f101a', lightsDim ? 0.42 : 0.64]}
      />
      {/* Main soft overhead house fill (positioned over stage/aisle) */}
      <directionalLight
        position={[4, 10, 6]}
        intensity={lightsDim ? 0.48 : 0.85}
        color="#fde68a"
        castShadow
      />
      {/* Big Movie Screen bounce wash reaching seats and front stage */}
      <pointLight
        position={[0, 5.4, -7.8]}
        color={screenBounceColor}
        intensity={(lightsDim ? 28 : 22) * flicker}
        distance={30}
        decay={1.25}
      />
      {/* Warm Art-Deco wall wash lights (2 per side for rich depth & fast rendering) */}
      {([-1, 1] as const).map((side) => (
        <React.Fragment key={`wall-light-${side}`}>
          <pointLight
            position={[side * 9.8, 5.2, -1.5]}
            color="#fbbf24"
            intensity={lightsDim ? 12 : 18}
            distance={18}
            decay={1.4}
          />
          <pointLight
            position={[side * 9.8, 6.2, 6.2]}
            color="#f59e0b"
            intensity={lightsDim ? 10 : 16}
            distance={18}
            decay={1.4}
          />
        </React.Fragment>
      ))}
      {/* Projection booth lens practical rim */}
      <pointLight position={[0, 8.1, 10.6]} color="#fef3c7" intensity={10 * flicker} distance={14} />

      {/* ================= MAIN FLAT STAGE FLOOR (y = 0) ================= */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6.2]} receiveShadow>
        <planeGeometry args={[23.6, 13.4]} />
        <NoiseMaterial kind="fabric" color="#21101a" repeat={[12, 7]} roughness={0.92} bumpScale={0.09} />
      </mesh>
      {/* Subtle plush crimson-charcoal front aisle carpet runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -6.0]} receiveShadow>
        <planeGeometry args={[5.2, 7.6]} />
        <NoiseMaterial kind="fabric" color="#3b111d" repeat={[4, 6]} roughness={0.9} bumpScale={0.1} />
      </mesh>
      {([-2.58, 2.58] as const).map((gx) => (
        <mesh key={gx} rotation={[-Math.PI / 2, 0, 0]} position={[gx, 0.015, -6.0]}>
          <planeGeometry args={[0.12, 7.6]} />
          <NoiseMaterial kind="metal" color="#b45309" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}

      {/* ================= STEPPED TIERED FLOOR RISERS ================= */}
      {SEAT_ROWS.map((row) => {
        const k = row.tierIndex;
        const zStart = TIER_START_Z + k * TIER_DEPTH;
        const zCenter = zStart + TIER_DEPTH * 0.5;
        const h = row.floorY;
        const stepH = h - TIER_STEP_H * 0.5;
        return (
          <group key={`tier-${k}`}>
            {/* Solid plush-carpeted riser slab grounded at y = 0 */}
            <RBox
              args={[23.2, h, TIER_DEPTH + 0.14]}
              radius={0.08}
              position={[0, h * 0.5, zCenter + 0.05]}
              castShadow={false}
            >
              <NoiseMaterial kind="fabric" color="#22111b" repeat={[12, 2]} roughness={0.92} bumpScale={0.09} />
            </RBox>
            {/* Dark gold carpet edge nosing strip across front lip of each bank */}
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`nose-${k}-${side}`}
                position={[side * 7.05, h - 0.025, zStart - 0.03]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.038, 0.038, 8.9, 10]} />
                <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.82} roughness={0.3} />
              </mesh>
            ))}

            {/* Intermediate center-aisle step tread (grounded y=0) */}
            <RBox
              args={[5.15, stepH, 0.85]}
              radius={0.08}
              position={[0, stepH * 0.5, zStart - 0.34]}
              castShadow={false}
            >
              <NoiseMaterial kind="fabric" color="#3a121f" repeat={[4, 1]} roughness={0.9} bumpScale={0.1} />
            </RBox>
            {/* Center aisle plush runner on top of tier */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, h + 0.012, zCenter]} receiveShadow>
              <planeGeometry args={[5.1, TIER_DEPTH - 0.06]} />
              <NoiseMaterial kind="fabric" color="#3f1220" repeat={[4, 2]} roughness={0.9} />
            </mesh>

            {/* Glowing Amber Aisle Step Lights (both step riser & tier lip) */}
            {([-2.38, 2.38] as const).map((lx) => (
              <React.Fragment key={`amber-${k}-${lx}`}>
                {/* Lower intermediate step amber glow strip */}
                <mesh position={[lx, stepH - 0.09, zStart - 0.78]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.032, 0.032, 0.42, 10]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive="#f59e0b"
                    emissiveIntensity={2.1}
                    roughness={0.2}
                  />
                </mesh>
                {/* Upper tier lip amber glow strip */}
                <mesh position={[lx, h - 0.11, zStart - 0.04]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.032, 0.032, 0.46, 10]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive="#f59e0b"
                    emissiveIntensity={2.1}
                    roughness={0.2}
                  />
                </mesh>
                {/* Low sleek aisle corner bollard marking the step (skip k=0 to clear handrail post) */}
                {k > 0 && (
                  <>
                    <mesh position={[lx * 1.12, h + 0.22, zStart + 0.16]} castShadow>
                      <cylinderGeometry args={[0.095, 0.11, 0.44, 12]} />
                      <NoiseMaterial kind="metal" color="#221c24" metalness={0.78} roughness={0.3} />
                    </mesh>
                    <mesh position={[lx * 1.12, h + 0.36, zStart + 0.08]}>
                      <sphereGeometry args={[0.052, 8, 8]} />
                      <meshStandardMaterial
                        color="#fde68a"
                        emissive="#f59e0b"
                        emissiveIntensity={1.9}
                      />
                    </mesh>
                  </>
                )}
              </React.Fragment>
            ))}

            {/* Subtle soft amber light pool near aisle floor on alternating rows */}
            {k % 2 === 0 && (
              <pointLight
                position={[0, h + 0.35, zStart - 0.2]}
                color="#f59e0b"
                intensity={3.8}
                distance={7.5}
                decay={1.8}
              />
            )}
          </group>
        );
      })}

      {/* Rear Landing Platform (under projection booth, y = 2.70) */}
      <group>
        <RBox args={[23.2, 2.7, 3.3]} radius={0.08} position={[0, 1.35, 11.0]} castShadow={false}>
          <NoiseMaterial kind="fabric" color="#1e0f18" repeat={[12, 2]} roughness={0.92} />
        </RBox>
        <RBox args={[5.15, 2.43, 0.85]} radius={0.08} position={[0, 1.215, 9.06]} castShadow={false}>
          <NoiseMaterial kind="fabric" color="#3a121f" repeat={[4, 1]} roughness={0.9} />
        </RBox>
        {([-2.38, 2.38] as const).map((lx) => (
          <mesh key={`rear-amber-${lx}`} position={[lx, 2.58, 9.33]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.032, 0.032, 0.44, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={2.0} />
          </mesh>
        ))}
      </group>

      {/* ================= SAFETY HANDRAIL ALONG FRONT ROW (Tier 0) ================= */}
      <SafetyHandrailSection xStart={-10.7} xEnd={-2.85} floorY={TIER_STEP_H} z={-1.56} />
      <SafetyHandrailSection xStart={2.85} xEnd={10.7} floorY={TIER_STEP_H} z={-1.56} />

      {/* ================= CRIMSON VELVET THEATER SEATS (32 SEATS) ================= */}
      {SEAT_ROWS.map((row) =>
        ([-1, 1] as const).map((side) =>
          SEAT_BANK_XS.map((bx, idx) => {
            const seatX = side * bx;
            // Share armrests cleanly between adjacent seats (no duplicate overlapping meshes)
            const includeLeftArm = side === -1 ? idx === SEAT_BANK_XS.length - 1 : true;
            const includeRightArm = side === 1 ? idx === SEAT_BANK_XS.length - 1 : true;
            return (
              <TheaterSeat
                key={`seat-${row.tierIndex}-${side}-${idx}`}
                position={[seatX, row.floorY, row.seatZ]}
                includeLeftArm={includeLeftArm}
                includeRightArm={includeRightArm}
              />
            );
          }),
        ),
      )}

      {/* ================= POPCORN & SODA CUP PROPS ON ARMRESTS ================= */}
      {seatProps.map((prop, idx) => {
        const row = SEAT_ROWS[prop.tierIndex];
        const baseY = row.floorY + 1.15;
        const cupZ = row.seatZ - 0.5;
        return (
          <group key={`prop-${idx}`}>
            {(prop.type === 'soda' || prop.type === 'both') && (
              <SodaCupProp
                position={[prop.armX, baseY - 0.08, cupZ]}
                cupColor={prop.sodaColor ?? '#dc2626'}
                rotationY={idx * 0.7}
              />
            )}
            {(prop.type === 'popcorn' || prop.type === 'both') && (
              <PopcornBucketProp
                position={[
                  prop.armX + (prop.type === 'both' ? (prop.armX < 0 ? -0.46 : 0.46) : 0),
                  prop.type === 'both' ? row.floorY + 0.89 : baseY,
                  prop.type === 'both' ? row.seatZ - 0.24 : row.seatZ - 0.02,
                ]}
                stripeTex={popcornTex}
                scale={prop.type === 'both' ? 1.15 : 0.92}
              />
            )}
          </group>
        );
      })}

      {/* ================= STAGE APRON & GIANT CURVED MOVIE SCREEN ================= */}
      {/* Low rounded front stage platform under screen */}
      <RBox args={[23.2, 0.48, 3.0]} radius={0.12} position={[0, 0.24, -11.3]}>
        <NoiseMaterial kind="wood" color="#261318" repeat={[10, 2]} roughness={0.62} />
      </RBox>
      {/* Subtle warm stage lip cove light strip */}
      <mesh position={[0, 0.42, -9.82]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 16.4, 12]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f59e0b"
          emissiveIntensity={lightsDim ? 1.1 : 1.5}
        />
      </mesh>

      {/* Curved screen outer velvet masking frame */}
      <group position={[0, 5.25, -12.05]}>
        {/* Top & bottom curved dark velvet masking headers */}
        <RBox args={[18.2, 0.88, 0.95]} radius={0.14} position={[0, 3.92, 0.22]}>
          <NoiseMaterial kind="fabric" color="#0d0910" repeat={[8, 1]} roughness={0.94} />
        </RBox>
        <RBox args={[18.2, 0.82, 0.95]} radius={0.14} position={[0, -3.92, 0.22]}>
          <NoiseMaterial kind="fabric" color="#0d0910" repeat={[8, 1]} roughness={0.94} />
        </RBox>
        {/* Left & right vertical dark surround masking frames */}
        {([-8.55, 8.55] as const).map((fx) => (
          <RBox key={fx} args={[1.05, 8.4, 0.9]} radius={0.12} position={[fx, 0, 0.65]}>
            <NoiseMaterial kind="fabric" color="#0d0910" repeat={[1, 4]} roughness={0.94} />
          </RBox>
        ))}

        {/* Brushed gold outer Art-Deco screen bezel trim */}
        {([-4.28, 4.28] as const).map((ty) => (
          <mesh key={ty} position={[0, ty, 0.68]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 17.6, 12]} />
            <NoiseMaterial kind="metal" color="#b45309" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}

        {/* Curved Concave Glowing Movie Screen */}
        <mesh geometry={curvedScreenGeo} position={[0, 0, 0.02]}>
          <meshStandardMaterial
            map={screenTex}
            emissive="#ffffff"
            emissiveMap={screenTex}
            emissiveIntensity={(lightsDim ? 1.05 : 0.72) * flicker}
            roughness={0.78}
            metalness={0.04}
          />
        </mesh>
      </group>

      {/* ================= THICK DRAPED SIDE CURTAINS & VALANCE ================= */}
      <DrapedCurtainColumn xStart={-11.2} xEnd={-8.05} yBottom={0.44} yTop={10.1} zBase={-10.95} />
      <DrapedCurtainColumn xStart={8.05} xEnd={11.2} yBottom={0.44} yTop={10.1} zBase={-10.95} />
      {/* Gold rope tieback rings cinching side curtains slightly */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`tieback-${side}`}
          position={[side * 9.65, 3.8, -10.85]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.48, 0.07, 10, 22, Math.PI]} />
          <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.8} roughness={0.34} />
        </mesh>
      ))}
      {/* Grand top velvet proscenium valance header with gold braid */}
      <RBox args={[23.2, 1.55, 0.85]} radius={0.16} position={[0, 9.95, -10.75]}>
        <NoiseMaterial kind="fabric" color="#6b0f1a" repeat={[10, 1]} roughness={0.9} bumpScale={0.12} />
      </RBox>
      <mesh position={[0, 9.2, -10.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 22.8, 12]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.84} roughness={0.28} />
      </mesh>

      {/* ================= PERIMETER WALLS & CEILING ================= */}
      {/* Front wall behind screen (z = -12.8) */}
      <RBox args={[24.0, 11.2, 0.4]} radius={0.09} position={[0, 5.4, -12.8]}>
        <NoiseMaterial kind="stucco" color="#140c16" repeat={[10, 4]} roughness={0.88} />
      </RBox>
      {/* Back wall (z = +12.8) split cleanly around the projection booth window (x:-4.2..+4.2, y:7.0..9.2) */}
      <RBox args={[24.0, 7.2, 0.4]} radius={0.09} position={[0, 3.5, 12.8]}>
        <NoiseMaterial kind="stucco" color="#1a101d" repeat={[10, 3]} roughness={0.86} />
      </RBox>
      <RBox args={[24.0, 2.0, 0.4]} radius={0.09} position={[0, 10.1, 12.8]}>
        <NoiseMaterial kind="stucco" color="#1a101d" repeat={[10, 1]} roughness={0.86} />
      </RBox>
      {([-8.1, 8.1] as const).map((bx) => (
        <RBox key={`back-side-${bx}`} args={[7.8, 2.4, 0.4]} radius={0.09} position={[bx, 8.1, 12.8]}>
          <NoiseMaterial kind="stucco" color="#1a101d" repeat={[3, 1]} roughness={0.86} />
        </RBox>
      ))}
      {/* Left & Right side walls (x = +-11.8) */}
      {([-1, 1] as const).map((side) => (
        <React.Fragment key={`wall-${side}`}>
          <RBox args={[0.4, 11.2, 26.0]} radius={0.09} position={[side * 11.8, 5.4, 0]}>
            <NoiseMaterial kind="stucco" color="#1b111e" repeat={[10, 4]} roughness={0.88} />
          </RBox>
          {/* Dark walnut/charcoal lower wainscoting running full length */}
          <RBox args={[0.24, 3.0, 25.4]} radius={0.08} position={[side * 11.52, 1.5, 0]} castShadow={false}>
            <NoiseMaterial kind="wood" color="#241418" repeat={[10, 2]} roughness={0.62} />
          </RBox>
          {/* Chair-rail brass/wood molding */}
          <RBox args={[0.3, 0.24, 25.4]} radius={0.08} position={[side * 11.46, 3.05, 0]} castShadow={false}>
            <NoiseMaterial kind="wood" color="#451e22" repeat={[10, 1]} roughness={0.5} />
          </RBox>
        </React.Fragment>
      ))}

      {/* ================= ACOUSTIC PADDED SIDE WALL PANELS & ART-DECO SCONCES ================= */}
      {([-1, 1] as const).map((side) => (
        <group key={`side-decor-${side}`}>
          {[-4.2, -0.6, 3.0, 6.6, 10.0].map((pz, i) => (
            <group key={`panel-${side}-${i}`}>
              {/* Tall rounded acoustic fabric panel */}
              <RBox
                args={[0.24, 5.2, 2.7]}
                radius={0.1}
                position={[side * 11.46, 6.2, pz]}
                castShadow={false}
              >
                <NoiseMaterial
                  kind="fabric"
                  color={i % 2 === 0 ? '#2f1624' : '#3d1929'}
                  repeat={[2, 3]}
                  roughness={0.94}
                  bumpScale={0.11}
                />
              </RBox>
              {/* Vertical walnut pilaster & Art-Deco sconce between panels */}
              {i < 4 && (
                <>
                  <RBox
                    args={[0.36, 7.6, 0.56]}
                    radius={0.08}
                    position={[side * 11.42, 6.3, pz + 1.8]}
                    castShadow={false}
                  >
                    <NoiseMaterial kind="wood" color="#221216" repeat={[1, 4]} roughness={0.58} />
                  </RBox>
                  <ArtDecoSconce
                    position={[side * 11.24, 6.15, pz + 1.8]}
                    side={side}
                    dim={lightsDim}
                  />
                </>
              )}
              {/* Rounded surround cinema speakers near ceiling */}
              {i % 2 === 0 && i < 4 && (
                <RBox
                  args={[0.55, 0.92, 0.68]}
                  radius={0.09}
                  position={[side * 11.15, 8.95, pz]}
                  rotation={[0, 0, side * 0.25]}
                >
                  <NoiseMaterial kind="metal" color="#17151b" metalness={0.45} roughness={0.58} />
                </RBox>
              )}
            </group>
          ))}

          {/* Grounded emergency double-exit doors near front stage side wall (clear of acoustic panels) */}
          <group
            position={[side * 11.42, 0, -8.2]}
            rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <RBox args={[2.9, 4.4, 0.24]} radius={0.08} position={[0, 2.2, 0]}>
              <NoiseMaterial kind="metal" color="#1c1921" metalness={0.55} roughness={0.42} />
            </RBox>
            {([-0.68, 0.68] as const).map((dx) => (
              <RBox key={dx} args={[1.2, 4.1, 0.26]} radius={0.08} position={[dx, 2.05, 0.08]}>
                <NoiseMaterial kind="wood" color="#3b151e" roughness={0.55} />
              </RBox>
            ))}
            {/* Horizontal stainless push bars */}
            <mesh position={[0, 1.85, 0.24]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 2.2, 10]} />
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
            </mesh>
            {/* Glowing green safety exit header strip (clean, no gibberish text) */}
            <RBox args={[1.25, 0.34, 0.2]} radius={0.08} position={[0, 4.72, 0.14]} castShadow={false}>
              <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={1.65} />
            </RBox>
          </group>
        </group>
      ))}

      {/* Ceiling (y = 10.8) with Coffered Dark Ribs & Recessed Downlight Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 10.8, 0]}>
        <planeGeometry args={[24.2, 26.2]} />
        <NoiseMaterial kind="stucco" color="#0d0911" repeat={[10, 10]} roughness={0.94} />
      </mesh>
      {[-8.2, -3.4, 1.4, 6.2, 10.4].map((cz) => (
        <RBox key={`rib-${cz}`} args={[23.4, 0.56, 0.52]} radius={0.1} position={[0, 10.52, cz]} castShadow={false}>
          <NoiseMaterial kind="wood" color="#1e1218" repeat={[10, 1]} roughness={0.72} />
        </RBox>
      ))}
      {[-3.4, 1.4, 6.2].map((dz) =>
        [-6.4, 0, 6.4].map((dx) => (
          <group key={`dl-${dx}-${dz}`} position={[dx, 10.74, dz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.26, 0.045, 8, 16]} />
              <NoiseMaterial kind="metal" color="#475569" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.05, 14]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#f59e0b"
                emissiveIntensity={lightsDim ? 0.55 : 1.5}
              />
            </mesh>
          </group>
        )),
      )}

      {/* ================= BACK PROJECTION BOOTH WINDOW & LIGHT BEAM ================= */}
      <group position={[0, 8.1, 12.62]}>
        {/* Hollow dark enclosure recessed behind glass window so projector & reels stay visible */}
        <RBox args={[9.0, 2.8, 0.34]} radius={0.09} position={[0, 0, 1.95]} castShadow={false}>
          <NoiseMaterial kind="stucco" color="#0d0a12" roughness={0.92} />
        </RBox>
        {([-4.35, 4.35] as const).map((ex) => (
          <RBox key={`booth-side-${ex}`} args={[0.32, 2.8, 1.9]} radius={0.08} position={[ex, 0, 1.05]} castShadow={false}>
            <NoiseMaterial kind="stucco" color="#0d0a12" roughness={0.92} />
          </RBox>
        ))}
        {([-1.28, 1.28] as const).map((ey) => (
          <RBox key={`booth-cap-${ey}`} args={[9.0, 0.28, 1.9]} radius={0.08} position={[0, ey, 1.05]} castShadow={false}>
            <NoiseMaterial kind="stucco" color="#0d0a12" roughness={0.92} />
          </RBox>
        ))}
        {/* Heavy brushed-metal angled frame around glass window */}
        <RBox args={[8.8, 0.34, 0.42]} radius={0.08} position={[0, 1.15, 0.02]}>
          <NoiseMaterial kind="metal" color="#27212c" metalness={0.75} roughness={0.32} />
        </RBox>
        <RBox args={[8.8, 0.34, 0.42]} radius={0.08} position={[0, -1.15, 0.02]}>
          <NoiseMaterial kind="metal" color="#27212c" metalness={0.75} roughness={0.32} />
        </RBox>
        {([-4.22, -2.05, 2.05, 4.22] as const).map((mx) => (
          <RBox key={mx} args={[0.32, 2.55, 0.38]} radius={0.08} position={[mx, 0, 0.02]}>
            <NoiseMaterial kind="metal" color="#27212c" metalness={0.75} roughness={0.32} />
          </RBox>
        ))}

        {/* Observation glass panes */}
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[8.1, 1.96]} />
          <meshStandardMaterial
            color="#e2e8f0"
            transparent
            opacity={0.22}
            roughness={0.1}
            metalness={0.45}
          />
        </mesh>

        {/* Stylized Cinema Projector Silhouette + Spinning Reels inside Booth */}
        <group position={[0, -0.15, 0.65]}>
          <RBox args={[0.92, 0.72, 1.1]} radius={0.09} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#1f2937" metalness={0.72} roughness={0.32} />
          </RBox>
          {/* Twin film reels slowly turning */}
          {([-0.3, 0.3] as const).map((rz) => (
            <group key={rz} position={[0, 0.66, rz]} rotation={[0, 0, Math.PI / 2]}>
              <mesh rotation={[0, reelAngle, 0]}>
                <cylinderGeometry args={[0.42, 0.42, 0.16, 18]} />
                <NoiseMaterial kind="metal" color="#64748b" metalness={0.82} roughness={0.28} />
              </mesh>
            </group>
          ))}
          {/* Glowing projector aperture lens barrel facing screen (-Z) */}
          <mesh position={[0, 0.12, -0.62]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.36, 16]} />
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.12, -0.82]}>
            <sphereGeometry args={[0.21, 14, 10]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fef3c7"
              emissiveIntensity={3.2 * flicker}
            />
          </mesh>
        </group>
      </group>

      {/* Dual-Layer Volumetric Projector Light Cone aimed from booth lens to curved screen */}
      <group position={beamTransform.mid} rotation={beamTransform.euler}>
        {/* Soft outer haze beam */}
        <mesh>
          <cylinderGeometry args={[0.26, 4.9, beamTransform.len, 24, 1, true]} />
          <meshBasicMaterial
            color="#fff4d6"
            alphaMap={beamTex}
            transparent
            opacity={(lightsDim ? 0.055 : 0.028) * flicker}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Brighter focused inner core beam */}
        <mesh>
          <cylinderGeometry args={[0.16, 2.55, beamTransform.len, 20, 1, true]} />
          <meshBasicMaterial
            color="#e0f2fe"
            alphaMap={beamTex}
            transparent
            opacity={(lightsDim ? 0.065 : 0.032) * flicker}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};
