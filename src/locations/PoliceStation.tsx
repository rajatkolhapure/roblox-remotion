import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import type {CameraBounds} from '../camera/shotSystem';

/**
 * Recommended interior CameraBounds for `src/camera/shotSystem.ts`:
 *
 * ```ts
 * // PoliceStation: inner walls at x=+-12.0, z=-11.0..+11.0, ceiling y=9.2 (grid frame y=9.02)
 * PoliceStation: {
 *   minX: -11.1,
 *   maxX: 11.1,
 *   minY: 0.8,
 *   maxY: 8.3,
 *   minZ: -10.1,
 *   maxZ: 10.1,
 * },
 * ```
 *
 * Suggested staging / camera notes:
 * - Clear center stage: x in [-4.2, +4.2], z in [-1.2, +6.2] (characters ~2.96 tall, >=2.6 units apart).
 * - Hero establishing shot: pos [0.0, 4.2, 8.8], lookAt [-0.4, 2.5, -4.5], fov 46.
 * - Interrogation profile shot: pos [6.8, 3.0, 8.0], lookAt [6.8, 2.2, 2.6], fov 42.
 * - Holding cell shot: pos [-2.2, 2.8, 2.4], lookAt [-8.2, 2.2, -5.6], fov 44.
 * - Booking desk confrontation: pos [2.2, 2.9, 0.8], lookAt [2.6, 2.3, -6.6], fov 44.
 */
export const POLICE_STATION_CAMERA_BOUNDS: CameraBounds = {
  minX: -11.1,
  maxX: 11.1,
  minY: 0.8,
  maxY: 8.3,
  minZ: -10.1,
  maxZ: 10.1,
};

/**
 * Rounded box helper enforcing repository rules:
 * `radius >= 0.08` and `segments >= 4` at every call site while safely
 * clamping effective geometry radius against small box extents.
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

/** Deterministic hash in [0, 1] for scuff patterns and noise variations. */
function hash1(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates paired color + roughness CanvasTextures for a scuffed institutional
 * precinct tile floor (matte scuffs contrasting against satin-worn ceramic).
 */
function makeTileFloorTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cells = 4;
  const cellPx = size / cells;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Grout base
  cCtx.fillStyle = '#475569';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d4d4d8';
  rCtx.fillRect(0, 0, size, size);

  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const checker = (row + col) % 2 === 0;
      const seed = row * 17 + col * 31;
      const shade = Math.floor((hash1(seed) - 0.5) * 14);
      const baseR = (checker ? 126 : 108) + shade;
      const baseG = (checker ? 136 : 119) + shade;
      const baseB = (checker ? 150 : 134) + shade;
      const x = col * cellPx + 4;
      const y = row * cellPx + 4;
      const w = cellPx - 8;
      const h = cellPx - 8;

      cCtx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
      cCtx.fillRect(x, y, w, h);

      // Satin tile base roughness
      const baseRough = checker ? 112 : 126;
      rCtx.fillStyle = `rgb(${baseRough}, ${baseRough}, ${baseRough})`;
      rCtx.fillRect(x, y, w, h);

      // Subtle mineral speckles
      for (let s = 0; s < 42; s++) {
        const sx = x + hash1(seed * 91 + s * 3.1) * w;
        const sy = y + hash1(seed * 53 + s * 7.7) * h;
        const sr = 1 + hash1(seed * 19 + s) * 2.4;
        const dark = hash1(seed * 7 + s * 11) > 0.45;
        cCtx.fillStyle = dark ? 'rgba(30, 41, 59, 0.14)' : 'rgba(226, 232, 240, 0.12)';
        cCtx.fillRect(sx, sy, sr, sr);
      }

      // Deterministic shoe scuff marks
      const scuffCount = 1 + Math.floor(hash1(seed + 5) * 3);
      for (let k = 0; k < scuffCount; k++) {
        const kx = x + 18 + hash1(seed * 13 + k * 21) * (w - 36);
        const ky = y + 18 + hash1(seed * 29 + k * 14) * (h - 36);
        const ang = (hash1(seed * 41 + k * 9) - 0.5) * Math.PI;
        const len = 14 + hash1(seed * 11 + k * 6) * 24;
        cCtx.save();
        cCtx.translate(kx, ky);
        cCtx.rotate(ang);
        cCtx.fillStyle = 'rgba(30, 41, 59, 0.24)';
        cCtx.fillRect(-len * 0.5, -2.2, len, 4.4);
        cCtx.restore();

        rCtx.save();
        rCtx.translate(kx, ky);
        rCtx.rotate(ang);
        rCtx.fillStyle = 'rgba(225, 225, 225, 0.78)';
        rCtx.fillRect(-len * 0.5, -3.2, len, 6.4);
        rCtx.restore();
      }
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 5.5);
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(6, 5.5);
  roughnessMap.anisotropy = 4;
  roughnessMap.needsUpdate = true;

  return {map, roughnessMap};
}

function makeExitSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(0, 0, 256, 112);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(8, 8, 240, 96);
  ctx.strokeStyle = '#fecaca';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 88);
  ctx.fillStyle = '#fef2f2';
  ctx.font = '900 62px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', 128, 59);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Abstract precinct monitor UI — strictly geometric blocks, zero gibberish text. */
function makeMonitorUITexture(variant: 0 | 1): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(0, 0, 256, 160);

  // Header bar
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(8, 8, 240, 18);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(14, 13, 56, 8);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(218, 13, 22, 8);

  if (variant === 0) {
    // Stylized precinct sector map grid + beacon dot
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 1.5;
    for (let x = 22; x < 168; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 36);
      ctx.lineTo(x, 146);
      ctx.stroke();
    }
    for (let y = 36; y < 152; y += 22) {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(166, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 128);
    ctx.lineTo(84, 92);
    ctx.lineTo(118, 92);
    ctx.lineTo(146, 56);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(146, 56, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(32, 128, 5, 0, Math.PI * 2);
    ctx.fill();

    // Right sidebar blocks
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 1 ? '#0284c7' : '#1e293b';
      ctx.fillRect(178, 36 + i * 28, 68, 22);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(184, 44 + i * 28, 42, 6);
    }
  } else {
    // Stylized case record cards & bar graph
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#172554';
      ctx.fillRect(14, 36 + i * 38, 128, 30);
      ctx.fillStyle = i === 0 ? '#fbbf24' : '#38bdf8';
      ctx.fillRect(20, 42 + i * 38, 18, 18);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(46, 44 + i * 38, 84, 5);
      ctx.fillStyle = '#334155';
      ctx.fillRect(46, 54 + i * 38, 60, 5);
    }
    const bars = [42, 74, 58, 92, 66, 38];
    bars.forEach((h, i) => {
      ctx.fillStyle = i === 3 ? '#f59e0b' : '#38bdf8';
      ctx.fillRect(156 + i * 14, 142 - h, 10, h);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Abstract evidence pin card texture — clean geometric visuals, zero text. */
function makeEvidenceCardTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const bases = ['#fef9c3', '#f8fafc', '#e0f2fe', '#fef3c7'];
  ctx.fillStyle = bases[variant % bases.length];
  ctx.fillRect(0, 0, 160, 192);
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 152, 184);

  if (variant % 4 === 0) {
    // Polaroid silhouette photo card
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, 20, 128, 112);
    ctx.fillStyle = '#475569';
    ctx.fillRect(28, 68, 32, 64);
    ctx.fillRect(68, 46, 36, 86);
    ctx.fillRect(110, 78, 26, 54);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(46, 44, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(22, 148, 88, 7);
    ctx.fillRect(22, 162, 62, 6);
  } else if (variant % 4 === 1) {
    // Minimal figure silhouette evidence photo
    ctx.fillStyle = '#334155';
    ctx.fillRect(16, 20, 128, 116);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(80, 56, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(52, 78, 56, 58);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(24, 152, 112, 6);
    ctx.fillRect(24, 165, 76, 6);
  } else if (variant % 4 === 2) {
    // Stylized street intersection map card
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 24, 132, 132);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(14, 90);
    ctx.lineTo(146, 90);
    ctx.moveTo(80, 24);
    ctx.lineTo(80, 156);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(80, 90, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(80, 90, 24, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Ruled abstract memo lines + red stamp circle
    ctx.fillStyle = '#94a3b8';
    for (let i = 0; i < 6; i++) {
      const lw = 82 + ((i * 23) % 44);
      ctx.fillRect(20, 34 + i * 22, lw, 6);
    }
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(112, 146, 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.translate(128, 128);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -106, 6, i % 3 === 0 ? 18 : 10);
    ctx.restore();
  }
  // Hour hand (~9:40 moody precinct shift)
  ctx.save();
  ctx.rotate(-Math.PI * 0.44);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-4.5, -62, 9, 70);
  ctx.restore();
  // Minute hand
  ctx.save();
  ctx.rotate(Math.PI * 1.32);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-3, -88, 6, 96);
  ctx.restore();
  // Red second hand
  ctx.save();
  ctx.rotate(Math.PI * 0.25);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-1.5, -94, 3, 108);
  ctx.restore();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeHeightChartTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 12; i++) {
    const y = 32 + i * 38;
    ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#475569';
    ctx.fillRect(16, y, i % 2 === 0 ? 224 : 150, i % 2 === 0 ? 5 : 3);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(16, y + 18, 92, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Taut red string connecting two 3D points on a corkboard plane. */
const RedString: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
}> = ({from, to}) => {
  const {mid, quat, len} = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const diff = b.clone().sub(a);
    const length = diff.length();
    const midpoint = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      diff.clone().normalize(),
    );
    return {mid: midpoint, quat: q, len: length};
  }, [from[0], from[1], from[2], to[0], to[1], to[2]]);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.016, 0.016, len, 6]} />
      <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" emissiveIntensity={0.25} roughness={0.65} />
    </mesh>
  );
};

interface CorkCardDef {
  x: number;
  y: number;
  w: number;
  h: number;
  rotZ: number;
  variant: number;
  pinColor: string;
}

const MAIN_BOARD_CARDS: CorkCardDef[] = [
  {x: -1.9, y: 0.72, w: 0.72, h: 0.86, rotZ: -0.07, variant: 0, pinColor: '#ef4444'},
  {x: -0.78, y: 0.86, w: 0.66, h: 0.8, rotZ: 0.05, variant: 2, pinColor: '#fbbf24'},
  {x: 0.35, y: 0.62, w: 0.74, h: 0.88, rotZ: -0.04, variant: 1, pinColor: '#ef4444'},
  {x: 1.55, y: 0.78, w: 0.7, h: 0.82, rotZ: 0.09, variant: 3, pinColor: '#38bdf8'},
  {x: -1.45, y: -0.45, w: 0.68, h: 0.78, rotZ: 0.06, variant: 3, pinColor: '#fbbf24'},
  {x: -0.25, y: -0.32, w: 0.78, h: 0.88, rotZ: -0.08, variant: 0, pinColor: '#ef4444'},
  {x: 1.02, y: -0.48, w: 0.68, h: 0.82, rotZ: 0.04, variant: 2, pinColor: '#ef4444'},
  {x: 2.02, y: -0.18, w: 0.6, h: 0.72, rotZ: -0.05, variant: 1, pinColor: '#fbbf24'},
];

const MAIN_BOARD_LINKS: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [1, 5],
  [2, 5],
  [5, 6],
  [3, 6],
  [6, 7],
];

const SIDE_BOARD_CARDS: CorkCardDef[] = [
  {x: -1.25, y: 0.56, w: 0.66, h: 0.78, rotZ: 0.06, variant: 1, pinColor: '#ef4444'},
  {x: -0.08, y: 0.42, w: 0.72, h: 0.84, rotZ: -0.05, variant: 2, pinColor: '#fbbf24'},
  {x: 1.12, y: 0.62, w: 0.66, h: 0.78, rotZ: 0.08, variant: 0, pinColor: '#ef4444'},
  {x: -0.78, y: -0.52, w: 0.68, h: 0.78, rotZ: -0.06, variant: 3, pinColor: '#38bdf8'},
  {x: 0.65, y: -0.46, w: 0.74, h: 0.82, rotZ: 0.04, variant: 1, pinColor: '#ef4444'},
];

const SIDE_BOARD_LINKS: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [3, 4],
  [2, 4],
];

const EvidenceCorkboard: React.FC<{
  width: number;
  height: number;
  position: [number, number, number];
  rotationY?: number;
  cards: CorkCardDef[];
  links: Array<[number, number]>;
  cardTextures: THREE.CanvasTexture[];
}> = ({width, height, position, rotationY = 0, cards, links, cardTextures}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Outer rounded wood frame */}
    <RBox args={[width + 0.34, height + 0.34, 0.18]} radius={0.08} position={[0, 0, 0]}>
      <NoiseMaterial kind="wood" color="#451a03" repeat={[2, 1]} roughness={0.56} />
    </RBox>
    {/* Tactile corkboard backing */}
    <RBox args={[width, height, 0.14]} radius={0.08} position={[0, 0, 0.04]}>
      <NoiseMaterial kind="bark" color="#b07a45" repeat={[4, 2]} bumpScale={0.06} roughness={0.95} />
    </RBox>
    {/* Bottom chalk/pin tray */}
    <RBox args={[width + 0.2, 0.12, 0.26]} radius={0.08} position={[0, -height * 0.5 - 0.1, 0.1]}>
      <NoiseMaterial kind="wood" color="#3b1d0d" roughness={0.52} />
    </RBox>
    {/* Pinned evidence note cards (clean abstract visuals) */}
    {cards.map((c, idx) => (
      <group key={idx} position={[c.x, c.y, 0.13]} rotation={[0, 0, c.rotZ]}>
        <mesh>
          <planeGeometry args={[c.w, c.h]} />
          <meshStandardMaterial map={cardTextures[c.variant % cardTextures.length]} roughness={0.82} />
        </mesh>
        <mesh position={[0, c.h * 0.39, 0.045]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <NoiseMaterial kind="metal" color={c.pinColor} metalness={0.35} roughness={0.35} />
        </mesh>
      </group>
    ))}
    {/* Red yarn connection strings */}
    {links.map(([ia, ib], li) => {
      const a = cards[ia];
      const b = cards[ib];
      const pinA: [number, number, number] = [
        a.x - Math.sin(a.rotZ) * (a.h * 0.39),
        a.y + Math.cos(a.rotZ) * (a.h * 0.39),
        0.185,
      ];
      const pinB: [number, number, number] = [
        b.x - Math.sin(b.rotZ) * (b.h * 0.39),
        b.y + Math.cos(b.rotZ) * (b.h * 0.39),
        0.185,
      ];
      return <RedString key={li} from={pinA} to={pinB} />;
    })}
  </group>
);

const MetalChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Tubular steel legs */}
    {([-0.38, 0.38] as const).map((lx) =>
      ([-0.36, 0.36] as const).map((lz) => (
        <mesh key={`${lx}-${lz}`} position={[lx, 0.44, lz]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.88, 10]} />
          <NoiseMaterial kind="metal" color="#475569" metalness={0.78} roughness={0.34} />
        </mesh>
      )),
    )}
    {/* Cross brace stabilizer */}
    <mesh position={[0, 0.28, 0.36]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.03, 0.03, 0.76, 8]} />
      <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.36} />
    </mesh>
    <mesh position={[0, 0.28, -0.36]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.03, 0.03, 0.76, 8]} />
      <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.36} />
    </mesh>
    {/* Contoured metal seat pan */}
    <RBox args={[0.92, 0.14, 0.9]} radius={0.08} position={[0, 0.92, 0]}>
      <NoiseMaterial kind="metal" color="#334155" metalness={0.62} roughness={0.44} />
    </RBox>
    {/* Backrest uprights */}
    {([-0.38, 0.38] as const).map((ux) => (
      <mesh key={ux} position={[ux, 1.38, -0.38]} rotation={[-0.08, 0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.94, 10]} />
        <NoiseMaterial kind="metal" color="#475569" metalness={0.78} roughness={0.34} />
      </mesh>
    ))}
    {/* Metal backrest panel */}
    <RBox args={[0.92, 0.56, 0.14]} radius={0.08} position={[0, 1.62, -0.4]} rotation={[-0.08, 0, 0]}>
      <NoiseMaterial kind="metal" color="#334155" metalness={0.62} roughness={0.44} />
    </RBox>
  </group>
);

const OfficeSwivelChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[0, 1, 2, 3, 4].map((i) => (
      <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
        <RBox args={[0.14, 0.1, 0.68]} radius={0.08} position={[0, 0.13, 0.3]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.38} />
        </RBox>
        <mesh position={[0, 0.06, 0.6]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <NoiseMaterial kind="metal" color="#0f172a" metalness={0.5} roughness={0.45} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.52, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.13, 0.78, 10]} />
      <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.32} />
    </mesh>
    <RBox args={[1.18, 0.2, 1.12]} radius={0.09} position={[0, 0.96, 0]}>
      <NoiseMaterial kind="fabric" color="#1e293b" roughness={0.82} />
    </RBox>
    <RBox args={[1.12, 1.24, 0.2]} radius={0.09} position={[0, 1.66, -0.46]}>
      <NoiseMaterial kind="fabric" color="#1e293b" roughness={0.82} />
    </RBox>
  </group>
);

const DeskLamp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.05, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.24, 0.1, 14]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.72} roughness={0.34} />
    </mesh>
    <mesh position={[0, 0.36, -0.05]} rotation={[0.18, 0, 0]}>
      <cylinderGeometry args={[0.032, 0.036, 0.62, 8]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.82} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.66, 0.12]} rotation={[Math.PI * 0.18, 0, 0]}>
      <cylinderGeometry args={[0.09, 0.26, 0.28, 14]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.68} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.56, 0.14]}>
      <sphereGeometry args={[0.09, 10, 10]} />
      <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.6} />
    </mesh>
  </group>
);

const FilingCabinet: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, rotationY = 0, color = '#475569'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[1.45, 3.85, 1.38]} radius={0.09} position={[0, 1.925, 0]}>
      <NoiseMaterial kind="metal" color={color} metalness={0.56} roughness={0.42} />
    </RBox>
    {[0.65, 1.5, 2.35, 3.2].map((dy) => (
      <group key={dy} position={[0, dy, 0.68]}>
        <RBox args={[1.22, 0.68, 0.16]} radius={0.08}>
          <NoiseMaterial kind="metal" color="#64748b" metalness={0.64} roughness={0.34} />
        </RBox>
        <RBox args={[0.38, 0.12, 0.16]} radius={0.08} position={[0, 0.04, 0.06]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.22} />
        </RBox>
        <RBox args={[0.28, 0.14, 0.08]} radius={0.08} position={[0, 0.22, 0.06]}>
          <NoiseMaterial kind="stucco" color="#f1f5f9" roughness={0.75} />
        </RBox>
      </group>
    ))}
  </group>
);

const CeilingGridFixture: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <RBox args={[3.4, 0.16, 1.45]} radius={0.08} position={[0, 0, 0]} castShadow={false}>
      <NoiseMaterial kind="metal" color="#334155" metalness={0.62} roughness={0.45} />
    </RBox>
    <RBox args={[3.04, 0.12, 1.12]} radius={0.08} position={[0, -0.05, 0]} castShadow={false}>
      <meshStandardMaterial
        color="#f0f9ff"
        emissive="#bae6fd"
        emissiveIntensity={0.88}
        roughness={0.25}
      />
    </RBox>
    {/* Subtle divider louver ribs */}
    {([-0.8, 0, 0.8] as const).map((rx) => (
      <RBox key={rx} args={[0.1, 0.14, 1.16]} radius={0.08} position={[rx, -0.06, 0]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.6} roughness={0.42} />
      </RBox>
    ))}
  </group>
);

export interface PoliceStationProps {
  /** Heighten cool-vs-warm interrogation contrast for tense dramatic scenes */
  dramatic?: boolean;
  /** Keep holding cell security light brighter (e.g. cell confrontation beats) */
  cellFocus?: boolean;
}

/**
 * Reusable cinematic 3D Police Station Precinct & Holding Area (`src/locations/PoliceStation.tsx`).
 *
 * Includes:
 * - Scuffed institutional tile floor with paired roughness PBR
 * - Raised rounded reception/booking desk with dual monitors, brass desk lamps & shield motif
 * - Corner steel-barred holding cell (rounded cylinder bars, sliding door, bench & steel toilet)
 * - Dramatic interrogation table with two metal chairs & overhead hanging pendant lamp
 * - Two corkboard evidence walls with abstract pinned cards & taut red strings (no gibberish text)
 * - Metal filing cabinets, row of steel lockers, water cooler, trash bins & waiting bench
 * - Steel double doors with glowing EXIT sign, ceiling grid lights & cool-vs-warm contrast lighting
 */
export const PoliceStation: React.FC<PoliceStationProps> = ({
  dramatic = false,
  cellFocus = false,
}) => {
  const floorTex = useMemo(() => makeTileFloorTextures(), []);
  const exitTex = useMemo(() => makeExitSignTexture(), []);
  const monitorTexA = useMemo(() => makeMonitorUITexture(0), []);
  const monitorTexB = useMemo(() => makeMonitorUITexture(1), []);
  const clockTex = useMemo(() => makeClockTexture(), []);
  const heightChartTex = useMemo(() => makeHeightChartTexture(), []);
  const cardTextures = useMemo(
    () => [0, 1, 2, 3].map((v) => makeEvidenceCardTexture(v)),
    [],
  );

  useEffect(() => {
    return () => {
      floorTex.map.dispose();
      floorTex.roughnessMap.dispose();
      exitTex.dispose();
      monitorTexA.dispose();
      monitorTexB.dispose();
      clockTex.dispose();
      heightChartTex.dispose();
      cardTextures.forEach((t) => t.dispose());
    };
  }, [floorTex, exitTex, monitorTexA, monitorTexB, clockTex, heightChartTex, cardTextures]);

  // Booking dais top = 0.30 (desktop surface sits at local y=1.69, world y=1.99)
  const DAIS_TOP = 0.3;

  // Holding cell spans x in [-12.0, -6.0], z in [-11.0, -2.4]
  const CELL_FRONT_Z = -2.4;
  const CELL_RIGHT_X = -6.0;
  const frontBarXs = useMemo(() => [-11.4, -10.8, -10.2, -9.6, -9.0, -6.6], []);
  const sideBarZs = useMemo(
    () => [-10.4, -9.8, -9.2, -8.6, -8.0, -7.4, -6.8, -6.2, -5.6, -5.0, -4.4, -3.8, -3.2],
    [],
  );
  const doorBarXs = useMemo(() => [-8.35, -7.9, -7.45, -7.0], []);

  return (
    <group>
      <color attach="background" args={['#111827']} />

      {/* Dramatic Cool-vs-Warm Lighting Rig */}
      <ambientLight intensity={dramatic ? 0.22 : 0.32} color="#cbd5e1" />
      <hemisphereLight args={['#bae6fd', '#1e293b', dramatic ? 0.34 : 0.44]} />

      {/* Cool fluorescent precinct key casting crisp shadow geometry */}
      <directionalLight
        position={[-6, 10.5, 4.5]}
        intensity={dramatic ? 0.62 : 0.85}
        color="#dbeafe"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />

      {/* Cool cyan holding cell security pool */}
      <pointLight
        position={[-9.0, 7.6, -6.6]}
        intensity={cellFocus ? 28 : dramatic ? 20 : 16}
        distance={16}
        color="#7dd3fc"
      />

      {/* Dramatic warm tungsten pendant cone pool over interrogation table */}
      <pointLight
        position={[6.8, 4.2, 2.6]}
        intensity={dramatic ? 42 : 32}
        distance={14}
        decay={1.7}
        color="#fbbf24"
      />

      {/* Warm brass booking desk lamp pools */}
      <pointLight position={[0.45, 2.95, -6.25]} intensity={14} distance={10} color="#fde68a" />
      <pointLight position={[4.75, 2.95, -6.25]} intensity={14} distance={10} color="#fde68a" />

      {/* Warm accent illuminating the back evidence corkboard */}
      <pointLight position={[2.8, 7.2, -9.2]} intensity={12} distance={11} color="#fed7aa" />

      {/* Subtle crimson glow cast by back EXIT sign over double doors */}
      <pointLight position={[-3.6, 5.4, -9.7]} intensity={8} distance={9} color="#ef4444" />

      {/* Cool center ceiling fill keeping center stage crisp */}
      <pointLight
        position={[0, 8.2, 2.2]}
        intensity={dramatic ? 11 : 18}
        distance={22}
        color="#e0f2fe"
      />

      {/* Scuffed Precinct Tile Floor (y = 0.0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24.8, 22.8]} />
        <meshStandardMaterial
          map={floorTex.map}
          roughnessMap={floorTex.roughnessMap}
          roughness={0.85}
          metalness={0.08}
        />
      </mesh>

      {/* Caution boundary strips framing holding cell exterior (top y <= 0.016, no z-fighting) */}
      <RBox args={[6.9, 0.016, 0.24]} radius={0.08} position={[-8.8, 0.008, -1.65]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#ca8a04" repeat={[4, 1]} roughness={0.72} />
      </RBox>
      <RBox args={[0.24, 0.016, 9.2]} radius={0.08} position={[-5.25, 0.008, -6.2]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#ca8a04" repeat={[1, 5]} roughness={0.72} />
      </RBox>

      {/* Subtle recessed entry mat inside front double area */}
      <RBox args={[4.4, 0.014, 2.1]} radius={0.08} position={[-3.6, 0.007, -9.6]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#1e293b" repeat={[3, 2]} roughness={0.94} />
      </RBox>

      {/* Acoustic Ceiling Plane (y = 9.2) + Grid Framing + Ceiling Grid Lights */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 9.2, 0]}>
        <planeGeometry args={[24.8, 22.8]} />
        <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[8, 8]} roughness={0.9} />
      </mesh>
      {[-8.0, -3.5, 1.0, 5.5, 9.5].map((gz) => (
        <RBox key={`gx-${gz}`} args={[24.2, 0.28, 0.34]} radius={0.08} position={[0, 9.06, gz]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.48} />
        </RBox>
      ))}
      {[-9.0, -4.5, 0.0, 4.5, 9.0].map((gx) => (
        <RBox key={`gz-${gx}`} args={[0.34, 0.24, 22.4]} radius={0.08} position={[gx, 9.08, 0]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.48} />
        </RBox>
      ))}
      {([-6.8, 0.0, 6.8] as const).map((lx) =>
        ([-5.6, 2.8] as const).map((lz) => (
          <CeilingGridFixture key={`light-${lx}-${lz}`} position={[lx, 9.08, lz]} />
        )),
      )}
      {/* Industrial ceiling conduit pipe runs */}
      <mesh position={[-5.2, 8.76, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 21.8, 10]} />
        <NoiseMaterial kind="metal" color="#64748b" metalness={0.78} roughness={0.34} />
      </mesh>
      <mesh position={[5.6, 8.76, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 21.8, 10]} />
        <NoiseMaterial kind="metal" color="#64748b" metalness={0.78} roughness={0.34} />
      </mesh>

      {/* Perimeter Walls (inner faces at x=+-12.0, z=+-11.0) */}
      {/* Back Wall (z = -11.22) */}
      <RBox args={[24.9, 9.4, 0.45]} radius={0.1} position={[0, 4.7, -11.22]}>
        <NoiseMaterial kind="stucco" color="#b6c2cf" repeat={[8, 3]} roughness={0.86} />
      </RBox>
      {/* Front Wall (z = +11.22) */}
      <RBox args={[24.9, 9.4, 0.45]} radius={0.1} position={[0, 4.7, 11.22]}>
        <NoiseMaterial kind="stucco" color="#b6c2cf" repeat={[8, 3]} roughness={0.86} />
      </RBox>
      {/* Left Wall (x = -12.22) */}
      <RBox args={[0.45, 9.4, 22.9]} radius={0.1} position={[-12.22, 4.7, 0]}>
        <NoiseMaterial kind="stucco" color="#a8b6c6" repeat={[8, 3]} roughness={0.86} />
      </RBox>
      {/* Right Wall (x = +12.22) */}
      <RBox args={[0.45, 9.4, 22.9]} radius={0.1} position={[12.22, 4.7, 0]}>
        <NoiseMaterial kind="stucco" color="#a8b6c6" repeat={[8, 3]} roughness={0.86} />
      </RBox>

      {/* Painted Slate Lower Dado Wainscoting, Baseboards & Chair Rails */}
      {/* Back & Front */}
      {([-1, 1] as const).map((dir) => (
        <group key={`bf-dado-${dir}`}>
          <RBox args={[24.2, 2.75, 0.2]} radius={0.08} position={[0, 1.375, dir * 10.94]}>
            <NoiseMaterial kind="concrete" color="#475569" repeat={[8, 1]} roughness={0.78} />
          </RBox>
          <RBox args={[24.2, 0.24, 0.26]} radius={0.08} position={[0, 2.84, dir * 10.92]}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.45} roughness={0.5} />
          </RBox>
          <RBox args={[24.2, 0.36, 0.24]} radius={0.08} position={[0, 0.18, dir * 10.92]}>
            <NoiseMaterial kind="concrete" color="#1e293b" repeat={[8, 1]} roughness={0.72} />
          </RBox>
        </group>
      ))}
      {/* Left & Right */}
      {([-1, 1] as const).map((dir) => (
        <group key={`lr-dado-${dir}`}>
          <RBox args={[0.2, 2.75, 22.2]} radius={0.08} position={[dir * 11.94, 1.375, 0]}>
            <NoiseMaterial kind="concrete" color="#475569" repeat={[8, 1]} roughness={0.78} />
          </RBox>
          <RBox args={[0.26, 0.24, 22.2]} radius={0.08} position={[dir * 11.92, 2.84, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.45} roughness={0.5} />
          </RBox>
          <RBox args={[0.24, 0.36, 22.2]} radius={0.08} position={[dir * 11.92, 0.18, 0]}>
            <NoiseMaterial kind="concrete" color="#1e293b" repeat={[8, 1]} roughness={0.72} />
          </RBox>
        </group>
      ))}

      {/* Structural Concrete Pilasters & Corner Columns */}
      {([-11.78, 11.78] as const).map((px) =>
        ([-6.8, -0.4, 6.2] as const).map((pz) => (
          <RBox key={`pil-${px}-${pz}`} args={[0.56, 9.2, 0.62]} radius={0.1} position={[px, 4.6, pz]}>
            <NoiseMaterial kind="concrete" color="#64748b" repeat={[1, 4]} roughness={0.74} />
          </RBox>
        )),
      )}

      {/* Corner Dome Security Camera with subtle red indicator LED */}
      <group position={[-11.35, 8.45, -10.35]}>
        <RBox args={[0.42, 0.22, 0.42]} radius={0.08}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.35} />
        </RBox>
        <mesh position={[0.1, -0.22, 0.1]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0.25, -0.1, 0.25]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* ============================================================
          STEEL-BARRED HOLDING CELL (Back-Left: x in [-12, -6], z in [-11, -2.4])
          ============================================================ */}
      <group>
        {/* Reinforced concrete holding curb along front (left of door & right of door) */}
        <RBox args={[3.45, 0.56, 0.34]} radius={0.08} position={[-10.28, 0.28, CELL_FRONT_Z]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[2, 1]} roughness={0.76} />
        </RBox>
        <RBox args={[1.0, 0.56, 0.34]} radius={0.08} position={[-6.46, 0.28, CELL_FRONT_Z]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 1]} roughness={0.76} />
        </RBox>
        {/* Reinforced concrete curb along inner right side */}
        <RBox args={[0.34, 0.56, 8.7]} radius={0.08} position={[CELL_RIGHT_X, 0.28, -6.7]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 4]} roughness={0.76} />
        </RBox>

        {/* Horizontal steel structural rails (mid + top + header soffit) */}
        <RBox args={[6.15, 0.22, 0.28]} radius={0.08} position={[-9.0, 3.65, CELL_FRONT_Z]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.32} />
        </RBox>
        <RBox args={[6.18, 0.28, 0.34]} radius={0.08} position={[-9.0, 7.25, CELL_FRONT_Z]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.32} />
        </RBox>
        <RBox args={[6.18, 1.9, 0.38]} radius={0.09} position={[-9.0, 8.28, CELL_FRONT_Z]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[3, 1]} roughness={0.78} />
        </RBox>
        <RBox args={[0.28, 0.22, 8.7]} radius={0.08} position={[CELL_RIGHT_X, 3.65, -6.7]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.32} />
        </RBox>
        <RBox args={[0.34, 0.28, 8.7]} radius={0.08} position={[CELL_RIGHT_X, 7.25, -6.7]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.82} roughness={0.32} />
        </RBox>
        <RBox args={[0.38, 1.9, 8.7]} radius={0.09} position={[CELL_RIGHT_X, 8.28, -6.7]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 4]} roughness={0.78} />
        </RBox>

        {/* Heavy corner post */}
        <RBox args={[0.38, 7.36, 0.38]} radius={0.09} position={[CELL_RIGHT_X, 3.68, CELL_FRONT_Z]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.84} roughness={0.3} />
        </RBox>

        {/* Door jamb posts + overhead track */}
        {([-8.58, -6.82] as const).map((jx) => (
          <RBox key={`jamb-${jx}`} args={[0.22, 7.3, 0.32]} radius={0.08} position={[jx, 3.65, CELL_FRONT_Z]}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.85} roughness={0.28} />
          </RBox>
        ))}

        {/* Front Rounded Cylinder Steel Bars */}
        {frontBarXs.map((bx) => (
          <mesh key={`fb-${bx}`} position={[bx, 3.9, CELL_FRONT_Z]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 6.72, 12]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.86} roughness={0.26} />
          </mesh>
        ))}

        {/* Side Rounded Cylinder Steel Bars */}
        {sideBarZs.map((bz) => (
          <mesh key={`sb-${bz}`} position={[CELL_RIGHT_X, 3.9, bz]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 6.72, 12]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.86} roughness={0.26} />
          </mesh>
        ))}

        {/* Sliding Barred Cell Door (slightly proud of track at z = -2.26) */}
        <group position={[0, 0, 0.14]}>
          {doorBarXs.map((dx) => (
            <mesh key={`db-${dx}`} position={[dx, 3.55, CELL_FRONT_Z]} castShadow>
              <cylinderGeometry args={[0.068, 0.068, 6.95, 12]} />
              <NoiseMaterial kind="metal" color="#64748b" metalness={0.88} roughness={0.24} />
            </mesh>
          ))}
          <RBox args={[1.76, 0.2, 0.2]} radius={0.08} position={[-7.68, 0.16, CELL_FRONT_Z]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.84} roughness={0.3} />
          </RBox>
          <RBox args={[1.76, 0.2, 0.2]} radius={0.08} position={[-7.68, 6.92, CELL_FRONT_Z]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.84} roughness={0.3} />
          </RBox>
          {/* Steel lockbox & glowing status LED */}
          <RBox args={[0.38, 0.62, 0.24]} radius={0.08} position={[-6.86, 2.55, CELL_FRONT_Z + 0.06]}>
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.82} roughness={0.34} />
          </RBox>
          <mesh position={[-6.86, 2.72, CELL_FRONT_Z + 0.19]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial
              color={cellFocus ? '#38bdf8' : '#ef4444'}
              emissive={cellFocus ? '#0ea5e9' : '#ef4444'}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>

        {/* Overhead caged cell light fixture */}
        <RBox args={[2.0, 0.22, 0.85]} radius={0.08} position={[-9.0, 9.0, -6.5]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.4} />
        </RBox>
        <RBox args={[1.65, 0.12, 0.56]} radius={0.08} position={[-9.0, 8.88, -6.5]} castShadow={false}>
          <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={1.15} />
        </RBox>

        {/* Interior Steel Holding Bench (along left wall) */}
        <group position={[-10.85, 0, -6.2]}>
          <RBox args={[1.45, 0.18, 4.9]} radius={0.08} position={[0, 1.0, 0]}>
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.72} roughness={0.38} />
          </RBox>
          {([-1.95, 0, 1.95] as const).map((lz) => (
            <RBox key={`bl-${lz}`} args={[1.18, 0.94, 0.24]} radius={0.08} position={[0, 0.47, lz]}>
              <NoiseMaterial kind="metal" color="#334155" metalness={0.72} roughness={0.42} />
            </RBox>
          ))}
        </group>

        {/* Compact stainless toilet / sink unit tucked in back-left cell corner */}
        <group position={[-10.8, 0, -9.85]}>
          <RBox args={[1.45, 1.05, 1.25]} radius={0.1} position={[0, 0.525, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.82} roughness={0.28} />
          </RBox>
          <mesh position={[0.1, 1.12, 0.16]}>
            <cylinderGeometry args={[0.38, 0.34, 0.16, 14]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
          <RBox args={[1.38, 1.45, 0.42]} radius={0.09} position={[0, 1.45, -0.46]}>
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.8} roughness={0.3} />
          </RBox>
        </group>

        {/* Mugshot height-chart backdrop panel inside cell rear wall */}
        <group position={[-8.1, 3.15, -10.8]}>
          <RBox args={[2.15, 4.35, 0.16]} radius={0.08}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.5} roughness={0.5} />
          </RBox>
          <mesh position={[0, 0, 0.09]}>
            <planeGeometry args={[1.92, 4.1]} />
            <meshStandardMaterial map={heightChartTex} roughness={0.75} />
          </mesh>
        </group>
      </group>

      {/* ============================================================
          BACK CORRIDOR DOUBLE DOORS & GLOWING EXIT SIGN (x = -3.6, z = -10.9)
          ============================================================ */}
      <group position={[-3.6, 0, -10.82]}>
        {/* Outer steel door frame */}
        <RBox args={[3.9, 4.75, 0.3]} radius={0.08} position={[0, 2.375, -0.02]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.38} />
        </RBox>
        {/* Twin steel doors */}
        {([-0.86, 0.86] as const).map((dx, di) => (
          <group key={dx} position={[dx, 0, 0.08]}>
            <RBox args={[1.64, 4.46, 0.18]} radius={0.08} position={[0, 2.25, 0]}>
              <NoiseMaterial kind="metal" color="#334155" metalness={0.58} roughness={0.4} />
            </RBox>
            {/* Reinforced frosted security glass viewport */}
            <RBox args={[0.92, 1.38, 0.16]} radius={0.08} position={[0, 3.1, 0.04]}>
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.22}
                roughness={0.2}
                metalness={0.2}
              />
            </RBox>
            {/* Chrome crash/push bar */}
            <RBox args={[1.18, 0.16, 0.2]} radius={0.08} position={[0, 1.85, 0.12]}>
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
            </RBox>
            {/* Vertical door pull seam plate */}
            <RBox
              args={[0.16, 0.56, 0.18]}
              radius={0.08}
              position={[di === 0 ? 0.62 : -0.62, 1.85, 0.08]}
            >
              <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.84} roughness={0.26} />
            </RBox>
          </group>
        ))}

        {/* Glowing Red Precinct EXIT Sign centered above double doors */}
        <group position={[0, 5.45, 0.16]}>
          <RBox args={[1.76, 0.82, 0.28]} radius={0.08}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.72} roughness={0.35} />
          </RBox>
          <mesh position={[0, 0, 0.15]}>
            <planeGeometry args={[1.56, 0.64]} />
            <meshStandardMaterial
              map={exitTex}
              emissive="#ef4444"
              emissiveMap={exitTex}
              emissiveIntensity={1.45}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* ============================================================
          RAISED ROUNDED RECEPTION / BOOKING DESK (Center-Right Back)
          ============================================================ */}
      <group>
        {/* Raised dais floor platform (top y = 0.30) */}
        <RBox args={[7.6, DAIS_TOP, 4.0]} radius={0.09} position={[2.6, DAIS_TOP * 0.5, -7.3]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[4, 2]} roughness={0.72} />
        </RBox>
        {/* Subtle warm amber safety toe-kick strip along front face */}
        <RBox args={[7.1, 0.12, 0.18]} radius={0.08} position={[2.6, 0.08, -5.28]} castShadow={false}>
          <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.65} />
        </RBox>

        {/* Booking Desk Core resting on dais (y = 0.30 .. 1.99) */}
        <group position={[2.6, DAIS_TOP, -6.4]}>
          {/* Curved-edge rounded navy-slate body */}
          <RBox args={[6.5, 1.56, 1.5]} radius={0.12} position={[0, 0.78, 0]}>
            <NoiseMaterial kind="wood" color="#1e3a5f" repeat={[4, 1]} roughness={0.56} />
          </RBox>
          {/* Decorative rounded vertical oak slats on front modesty panel */}
          {[-2.2, -1.1, 1.1, 2.2].map((sx) => (
            <RBox key={`slat-${sx}`} args={[0.18, 1.18, 0.18]} radius={0.08} position={[sx, 0.78, 0.72]}>
              <NoiseMaterial kind="wood" color="#78350f" roughness={0.5} />
            </RBox>
          ))}
          {/* Geometric gold precinct shield emblem on front center panel */}
          <group position={[0, 0.84, 0.76]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.38, 0.32, 0.08, 6]} />
              <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.86} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.06, 5]} />
              <NoiseMaterial kind="metal" color="#fde68a" metalness={0.82} roughness={0.28} />
            </mesh>
          </group>
          {/* Rounded granite/slate countertop (top = DAIS_TOP + 1.69 = 1.99) */}
          <RBox args={[6.88, 0.18, 1.84]} radius={0.09} position={[0, 1.6, 0]}>
            <NoiseMaterial kind="concrete" color="#475569" repeat={[4, 1]} roughness={0.44} />
          </RBox>
          {/* Slight raised side privacy ledges leaving center sightline open */}
          {([-2.42, 2.42] as const).map((lx) => (
            <RBox key={`ledge-${lx}`} args={[1.65, 0.26, 0.42]} radius={0.08} position={[lx, 1.8, 0.66]}>
              <NoiseMaterial kind="wood" color="#451a03" roughness={0.48} />
            </RBox>
          ))}

          {/* Twin Booking Computer Monitors (grounded at local top y = 1.69) */}
          {([-1.05, 1.05] as const).map((mx, mi) => (
            <group
              key={`mon-${mx}`}
              position={[mx, 1.69, -0.18]}
              rotation={[0, mi === 0 ? 0.18 : -0.18, 0]}
            >
              <RBox args={[0.52, 0.14, 0.4]} radius={0.08} position={[0, 0.06, 0]}>
                <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.35} />
              </RBox>
              <RBox args={[0.16, 0.34, 0.16]} radius={0.08} position={[0, 0.26, -0.04]}>
                <NoiseMaterial kind="metal" color="#334155" metalness={0.72} roughness={0.32} />
              </RBox>
              <RBox args={[1.38, 0.88, 0.16]} radius={0.08} position={[0, 0.72, 0]}>
                <NoiseMaterial kind="metal" color="#0f172a" metalness={0.62} roughness={0.36} />
              </RBox>
              {/* Back-facing subtle glow screen facing officer */}
              <mesh position={[0, 0.72, -0.09]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.22, 0.72]} />
                <meshStandardMaterial
                  map={mi === 0 ? monitorTexA : monitorTexB}
                  emissive="#0ea5e9"
                  emissiveMap={mi === 0 ? monitorTexA : monitorTexB}
                  emissiveIntensity={0.65}
                  roughness={0.22}
                />
              </mesh>
              {/* Front-facing small status screen visible from main hall */}
              <mesh position={[0, 0.72, 0.09]}>
                <planeGeometry args={[1.22, 0.72]} />
                <meshStandardMaterial
                  map={mi === 0 ? monitorTexB : monitorTexA}
                  emissive="#38bdf8"
                  emissiveMap={mi === 0 ? monitorTexB : monitorTexA}
                  emissiveIntensity={0.48}
                  roughness={0.22}
                />
              </mesh>
              {/* Keyboard */}
              <RBox args={[0.84, 0.12, 0.32]} radius={0.08} position={[0, 0.05, -0.45]}>
                <NoiseMaterial kind="metal" color="#334155" metalness={0.4} roughness={0.55} />
              </RBox>
            </group>
          ))}

          {/* Twin Warm Brass Desk Lamps (angled inward toward desk center) */}
          <DeskLamp position={[-2.15, 1.69, 0.08]} rotationY={0.55} />
          <DeskLamp position={[2.15, 1.69, 0.08]} rotationY={-0.55} />

          {/* Manila case folders & coffee mug resting on booking desk */}
          <RBox args={[0.78, 0.14, 0.58]} radius={0.08} position={[0, 1.75, 0.28]} rotation={[0, 0.12, 0]}>
            <NoiseMaterial kind="fabric" color="#fde68a" roughness={0.9} />
          </RBox>
          <mesh position={[0.42, 1.84, 0.38]} castShadow>
            <cylinderGeometry args={[0.12, 0.11, 0.3, 12]} />
            <NoiseMaterial kind="stucco" color="#e2e8f0" roughness={0.42} />
          </mesh>
        </group>

        {/* Officer Swivel Chairs tucked behind desk on dais */}
        <OfficeSwivelChair position={[0.9, DAIS_TOP, -8.15]} rotationY={0.18} />
        <OfficeSwivelChair position={[4.3, DAIS_TOP, -8.15]} rotationY={-0.18} />
      </group>

      {/* Main Corkboard Evidence Wall on Back Wall behind booking desk */}
      <EvidenceCorkboard
        width={5.6}
        height={3.2}
        position={[2.8, 5.1, -10.88]}
        cards={MAIN_BOARD_CARDS}
        links={MAIN_BOARD_LINKS}
        cardTextures={cardTextures}
      />
      {/* Overhead brass track lamp bar above evidence wall */}
      <RBox args={[2.6, 0.18, 0.28]} radius={0.08} position={[2.8, 7.12, -10.5]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.3} />
      </RBox>

      {/* Wall Clock between corridor door & evidence wall */}
      <group position={[-0.78, 6.25, -10.86]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.72, 0.72, 0.2, 24]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.74} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.04, 24]} />
          <meshStandardMaterial map={clockTex} roughness={0.45} />
        </mesh>
      </group>

      {/* ============================================================
          INTERROGATION TABLE, CHAIRS & HANGING PENDANT LAMP (Right Mid)
          ============================================================ */}
      <group position={[6.8, 0, 2.6]}>
        {/* Bolted steel tabletop (top y = 1.64) */}
        <RBox args={[2.1, 0.18, 3.2]} radius={0.09} position={[0, 1.55, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" metalness={0.72} roughness={0.36} />
        </RBox>
        {/* Heavy dark pedestal frame + floor anchor bolts */}
        {([-1.15, 1.15] as const).map((lz) => (
          <group key={`tl-${lz}`} position={[0, 0, lz]}>
            <RBox args={[1.38, 0.18, 0.34]} radius={0.08} position={[0, 0.09, 0]}>
              <NoiseMaterial kind="metal" color="#1e293b" metalness={0.8} roughness={0.38} />
            </RBox>
            {([-0.46, 0.46] as const).map((lx) => (
              <mesh key={`lp-${lx}`} position={[lx, 0.82, 0]} castShadow>
                <cylinderGeometry args={[0.075, 0.085, 1.38, 12]} />
                <NoiseMaterial kind="metal" color="#334155" metalness={0.82} roughness={0.32} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Anchor steel ring for restraints */}
        <mesh position={[0, 1.67, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.025, 8, 16]} />
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Manila evidence folder, handcuffs, coffee cup & tape recorder on table */}
        <RBox args={[0.68, 0.14, 0.52]} radius={0.08} position={[-0.36, 1.69, -0.68]} rotation={[0, 0.2, 0]}>
          <NoiseMaterial kind="fabric" color="#fde68a" roughness={0.9} />
        </RBox>
        <mesh position={[0.38, 1.67, 0.52]} rotation={[Math.PI / 2, 0, 0.4]}>
          <torusGeometry args={[0.1, 0.022, 8, 16]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.56, 1.67, 0.64]} rotation={[Math.PI / 2, 0, 0.2]}>
          <torusGeometry args={[0.1, 0.022, 8, 16]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[-0.44, 1.79, 0.88]} castShadow>
          <cylinderGeometry args={[0.11, 0.095, 0.3, 12]} />
          <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.5} />
        </mesh>
        <RBox args={[0.42, 0.14, 0.28]} radius={0.08} position={[0.35, 1.7, -0.24]} rotation={[0, -0.25, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.62} roughness={0.4} />
        </RBox>
        <mesh position={[0.48, 1.78, -0.18]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
        </mesh>

        {/* Two Opposing Metal Interrogation Chairs (spaced 4.5 units apart) */}
        <MetalChair position={[-2.25, 0, 0]} rotationY={Math.PI / 2} />
        <MetalChair position={[2.25, 0, 0]} rotationY={-Math.PI / 2} />

        {/* Overhead Hanging Industrial Pendant Lamp anchored to ceiling y=9.2 */}
        <group position={[0, 4.95, 0]}>
          <mesh position={[0, 4.18, 0]}>
            <cylinderGeometry args={[0.32, 0.24, 0.14, 16]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.34} />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 4.0, 10]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.82} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.96, 0.62, 24]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.76} roughness={0.34} />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.88, 0.88, 0.06, 24]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.7} />
          </mesh>
        </group>
      </group>

      {/* Secondary Tactical Evidence Corkboard on Right Wall behind interrogation */}
      <EvidenceCorkboard
        width={4.2}
        height={2.6}
        position={[11.88, 4.95, 2.6]}
        rotationY={-Math.PI / 2}
        cards={SIDE_BOARD_CARDS}
        links={SIDE_BOARD_LINKS}
        cardTextures={cardTextures}
      />

      {/* ============================================================
          RIGHT-BACK WALL: LOCKERS & WATER COOLER
          ============================================================ */}
      <group position={[11.15, 0, -6.5]} rotation={[0, -Math.PI / 2, 0]}>
        {[-2.4, -1.2, 0, 1.2, 2.4].map((lx, idx) => (
          <group key={`lock-${lx}`} position={[lx, 0, 0]}>
            <RBox args={[1.14, 5.25, 1.18]} radius={0.08} position={[0, 2.625, 0]}>
              <NoiseMaterial
                kind="metal"
                color={idx % 2 === 0 ? '#3b5268' : '#33495e'}
                metalness={0.62}
                roughness={0.4}
              />
            </RBox>
            {/* Ventilation louver bars */}
            {[4.45, 4.22, 3.99, 0.95, 0.72].map((vy) => (
              <RBox key={vy} args={[0.72, 0.14, 0.16]} radius={0.08} position={[0, vy, 0.54]}>
                <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.36} />
              </RBox>
            ))}
            {/* Handle pull & badge plate */}
            <RBox args={[0.14, 0.42, 0.18]} radius={0.08} position={[0.38, 2.55, 0.58]}>
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.22} />
            </RBox>
            <RBox args={[0.32, 0.16, 0.12]} radius={0.08} position={[0, 3.55, 0.55]}>
              <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.75} roughness={0.3} />
            </RBox>
          </group>
        ))}
      </group>

      {/* Water Cooler */}
      <group position={[10.95, 0, -1.8]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox args={[0.98, 2.68, 0.96]} radius={0.1} position={[0, 1.34, 0]}>
          <NoiseMaterial kind="stucco" color="#e2e8f0" roughness={0.42} />
        </RBox>
        {/* Recessed tap cavity & blue/red taps */}
        <RBox args={[0.72, 0.62, 0.24]} radius={0.08} position={[0, 1.98, 0.42]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.4} />
        </RBox>
        <RBox args={[0.16, 0.16, 0.18]} radius={0.08} position={[-0.16, 2.1, 0.54]}>
          <NoiseMaterial kind="metal" color="#0284c7" metalness={0.4} roughness={0.35} />
        </RBox>
        <RBox args={[0.16, 0.16, 0.18]} radius={0.08} position={[0.16, 2.1, 0.54]}>
          <NoiseMaterial kind="metal" color="#dc2626" metalness={0.4} roughness={0.35} />
        </RBox>
        {/* Paper cup dispenser cylinder on side */}
        <mesh position={[0.56, 2.02, 0.08]}>
          <cylinderGeometry args={[0.11, 0.11, 0.72, 12]} />
          <NoiseMaterial kind="stucco" color="#cbd5e1" roughness={0.42} />
        </mesh>
        {/* 5-gallon cyan translucent water jug */}
        <mesh position={[0, 3.22, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 1.06, 18]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#0ea5e9"
            emissiveIntensity={0.14}
            transparent
            opacity={0.72}
            roughness={0.14}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 3.76, 0]}>
          <sphereGeometry args={[0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#7dd3fc" transparent opacity={0.72} roughness={0.14} />
        </mesh>
      </group>

      {/* Rounded Metal Trash Bins */}
      {([
        [10.9, -0.35],
        [7.05, -6.1],
      ] as Array<[number, number]>).map(([tx, tz], ti) => (
        <group key={`bin-${ti}`} position={[tx, 0, tz]}>
          <mesh position={[0, 0.68, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.32, 1.36, 16]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.68} roughness={0.38} />
          </mesh>
          <mesh position={[0, 1.38, 0]}>
            <torusGeometry args={[0.36, 0.045, 8, 18]} />
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.82} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* ============================================================
          LEFT-FRONT WALL: FILING CABINETS, ARCHIVE BOXES & PLANT
          ============================================================ */}
      <FilingCabinet position={[-11.12, 0, 1.4]} rotationY={Math.PI / 2} color="#475569" />
      <FilingCabinet position={[-11.12, 0, 3.05]} rotationY={Math.PI / 2} color="#3f4d61" />
      <FilingCabinet position={[-11.12, 0, 4.7]} rotationY={Math.PI / 2} color="#475569" />

      {/* Archive cardboard boxes stacked cleanly atop cabinets (y = 3.85) */}
      <RBox args={[1.05, 0.72, 1.18]} radius={0.08} position={[-11.12, 4.21, 1.4]}>
        <NoiseMaterial kind="bark" color="#b08968" roughness={0.9} />
      </RBox>
      <RBox args={[0.92, 0.62, 1.05]} radius={0.08} position={[-11.08, 4.16, 4.72]} rotation={[0, 0.14, 0]}>
        <NoiseMaterial kind="bark" color="#c29b76" roughness={0.9} />
      </RBox>

      {/* Low-light corner planter balancing left-front composition */}
      <group position={[-10.95, 0, 7.6]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.38, 1.12, 14]} />
          <NoiseMaterial kind="concrete" color="#334155" roughness={0.76} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.08, 12]} />
          <NoiseMaterial kind="bark" color="#3e2723" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.88, 0]} castShadow>
          <icosahedronGeometry args={[0.74, 2]} />
          <NoiseMaterial kind="foliage" color="#166534" roughness={0.88} />
        </mesh>
        <mesh position={[0.38, 1.66, -0.26]}>
          <icosahedronGeometry args={[0.42, 2]} />
          <NoiseMaterial kind="foliage" color="#15803d" roughness={0.88} />
        </mesh>
      </group>

      {/* ============================================================
          FRONT WALL REVERSE-SHOT DETAILS (Low Waiting Bench & Exit Door)
          ============================================================ */}
      {/* Low waiting bench hugging front wall so forward-facing cameras shoot cleanly over */}
      <group position={[-4.2, 0, 9.95]}>
        <RBox args={[4.4, 0.22, 1.02]} radius={0.09} position={[0, 0.96, 0]}>
          <NoiseMaterial kind="fabric" color="#1e3a5f" roughness={0.84} />
        </RBox>
        <RBox args={[4.4, 0.88, 0.2]} radius={0.09} position={[0, 1.44, 0.44]}>
          <NoiseMaterial kind="fabric" color="#1e3a5f" roughness={0.84} />
        </RBox>
        {([-1.85, 0, 1.85] as const).map((bx) => (
          <RBox key={`wb-${bx}`} args={[0.24, 0.9, 0.88]} radius={0.08} position={[bx, 0.45, 0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.34} />
          </RBox>
        ))}
      </group>

      {/* Front-wall secondary side service door + subtle glowing EXIT sign */}
      <group position={[5.2, 0, 10.82]} rotation={[0, Math.PI, 0]}>
        <RBox args={[2.15, 4.65, 0.26]} radius={0.08} position={[0, 2.325, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.68} roughness={0.38} />
        </RBox>
        <RBox args={[1.88, 4.42, 0.18]} radius={0.08} position={[0, 2.22, 0.08]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.58} roughness={0.42} />
        </RBox>
        <RBox args={[1.28, 0.16, 0.18]} radius={0.08} position={[0, 1.86, 0.18]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
        </RBox>
        <group position={[0, 5.28, 0.14]}>
          <RBox args={[1.5, 0.72, 0.24]} radius={0.08}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.72} roughness={0.35} />
          </RBox>
          <mesh position={[0, 0, 0.13]}>
            <planeGeometry args={[1.32, 0.56]} />
            <meshStandardMaterial
              map={exitTex}
              emissive="#ef4444"
              emissiveMap={exitTex}
              emissiveIntensity={1.2}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Fire extinguisher mounted on wall bracket & bottom shelf near right front corner */}
      <group position={[11.4, 0, 7.6]}>
        <RBox args={[0.38, 2.05, 0.92]} radius={0.08} position={[0.35, 2.45, 0]}>
          <NoiseMaterial kind="metal" color="#991b1b" metalness={0.55} roughness={0.36} />
        </RBox>
        <RBox args={[0.52, 0.16, 0.62]} radius={0.08} position={[0.16, 1.66, 0]}>
          <NoiseMaterial kind="metal" color="#450a0a" metalness={0.65} roughness={0.38} />
        </RBox>
        <mesh position={[0.14, 2.22, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.96, 14]} />
          <NoiseMaterial kind="metal" color="#dc2626" metalness={0.62} roughness={0.3} />
        </mesh>
        <mesh position={[0.14, 2.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.19, 0.025, 8, 16]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[0.14, 2.72, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 0.16, 10]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};
