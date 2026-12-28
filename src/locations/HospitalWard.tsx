import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';
import type {CameraBounds} from '../camera/shotSystem';

/**
 * Recommended interior CameraBounds for `ROOM_CAMERA_BOUNDS` in `src/camera/shotSystem.ts`:
 *
 * ```ts
 * // HospitalWard: walls at x=+-10.0, z=-9.5..+9.5, ceiling y=8.0 (LED panels y=7.84, rear fixtures to z=+8.05)
 * HospitalWard: {
 *   minX: -8.9,
 *   maxX: 8.9,
 *   minY: 0.8,
 *   maxY: 7.0,
 *   minZ: -8.3,
 *   maxZ: 7.5,
 * },
 * ```
 */
export const HOSPITAL_WARD_CAMERA_BOUNDS: CameraBounds = {
  minX: -8.9,
  maxX: 8.9,
  minY: 0.8,
  maxY: 7.0,
  minZ: -8.3,
  maxZ: 7.5,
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
  radius = 0.08,
  segments = 4,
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

/** Deterministic pseudo-random noise helper (0..1) */
function hash2(x: number, y: number, seed = 17): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeHospitalTileTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cells = 4;
  const cellPx = size / cells;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Base clean hospital pale terrazzo/ceramic tiles
  cCtx.fillStyle = '#dde5ea';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#dedede';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#6e6e6e';
  rCtx.fillRect(0, 0, size, size);

  // Subtle tile-to-tile tone variation + terrazzo speckle
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const tint = (hash2(gx, gy, 11) - 0.5) * 10;
      const r = Math.round(218 + tint);
      const g = Math.round(227 + tint);
      const b = Math.round(232 + tint);
      cCtx.fillStyle = `rgb(${r},${g},${b})`;
      cCtx.fillRect(gx * cellPx + 3, gy * cellPx + 3, cellPx - 6, cellPx - 6);

      const rough = Math.round(104 + (hash2(gx, gy, 29) - 0.5) * 28);
      rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
      rCtx.fillRect(gx * cellPx + 3, gy * cellPx + 3, cellPx - 6, cellPx - 6);

      // Subtle mineral flecks inside each tile
      for (let s = 0; s < 38; s++) {
        const fx = gx * cellPx + 8 + hash2(gx * 50 + s, gy, 53) * (cellPx - 16);
        const fy = gy * cellPx + 8 + hash2(gx, gy * 50 + s, 71) * (cellPx - 16);
        const rad = 0.8 + hash2(s, gx + gy * 7, 97) * 2.1;
        const bright = hash2(s * 3, gy + 5, 131) > 0.45;
        cCtx.fillStyle = bright ? 'rgba(248, 252, 255, 0.42)' : 'rgba(148, 163, 184, 0.20)';
        cCtx.beginPath();
        cCtx.arc(fx, fy, rad, 0, Math.PI * 2);
        cCtx.fill();
      }
    }
  }

  // Clean recessed grout lines
  cCtx.strokeStyle = '#b4c1ca';
  cCtx.lineWidth = 4;
  bCtx.strokeStyle = '#707070';
  bCtx.lineWidth = 5;
  rCtx.strokeStyle = '#d8d8d8';
  rCtx.lineWidth = 6;
  for (let i = 0; i <= cells; i++) {
    const p = i * cellPx;
    cCtx.beginPath();
    cCtx.moveTo(p, 0);
    cCtx.lineTo(p, size);
    cCtx.moveTo(0, p);
    cCtx.lineTo(size, p);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(p, 0);
    rCtx.lineTo(p, size);
    rCtx.moveTo(0, p);
    rCtx.lineTo(size, p);
    rCtx.stroke();
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: configure(cCanvas, true),
    bumpMap: configure(bCanvas, false),
    roughnessMap: configure(rCanvas, false),
  };
}

function makeCeilingGridTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e6ecf0';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 400; i++) {
    const x = hash2(i, 3, 211) * size;
    const y = hash2(i, 9, 223) * size;
    ctx.fillStyle = hash2(i, 1, 227) > 0.5 ? 'rgba(203,213,225,0.35)' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  for (const p of [0, 128, 256]) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeMonitorScreenTexture(
  bpm: string,
  spo2: string,
  bp: string,
  accentColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  // Deep clinical obsidian display
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#06141d');
  grad.addColorStop(1, '#091d26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Faint oscilloscope grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1.5;
  for (let x = 24; x < 365; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 48);
    ctx.lineTo(x, 344);
    ctx.stroke();
  }
  for (let y = 52; y < 350; y += 28) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(368, y);
    ctx.stroke();
  }

  // Top status bar
  ctx.fillStyle = '#0f2d3a';
  ctx.fillRect(0, 0, 512, 40);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('WARD 4B  •  VITALS', 18, 27);
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(482, 20, 7, 0, Math.PI * 2);
  ctx.fill();

  // ECG trace (Lead II)
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = accentColor;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  for (let x = 20; x <= 360; x += 3) {
    const phase = ((x - 20) % 112) / 112;
    let dy = 0;
    if (phase > 0.12 && phase < 0.22) dy = -12 * Math.sin(((phase - 0.12) / 0.1) * Math.PI);
    else if (phase > 0.31 && phase < 0.35) dy = 14;
    else if (phase >= 0.35 && phase < 0.4) dy = -56 * (1 - Math.abs(phase - 0.375) / 0.025);
    else if (phase >= 0.4 && phase < 0.45) dy = 24 * (1 - Math.abs(phase - 0.425) / 0.025);
    else if (phase > 0.58 && phase < 0.72) dy = -18 * Math.sin(((phase - 0.58) / 0.14) * Math.PI);
    const y = 128 + dy;
    if (x === 20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // SpO2 pleth waveform (cyan)
  ctx.strokeStyle = '#38bdf8';
  ctx.shadowColor = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 20; x <= 360; x += 4) {
    const p = ((x - 20) % 112) / 112;
    const dy = -26 * Math.pow(Math.max(0, Math.sin(p * Math.PI * 1.15)), 1.6) - 8 * Math.max(0, Math.sin((p - 0.45) * Math.PI * 2.2));
    const y = 236 + dy;
    if (x === 20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Respiration waveform (amber)
  ctx.strokeStyle = '#fbbf24';
  ctx.shadowColor = '#fbbf24';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let x = 20; x <= 360; x += 4) {
    const y = 314 + Math.sin((x - 20) * 0.055) * 16;
    if (x === 20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Vertical divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(374, 48);
  ctx.lineTo(374, 368);
  ctx.stroke();

  // Right numeric telemetry column
  ctx.fillStyle = accentColor;
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('HR BPM', 392, 78);
  ctx.font = '800 58px "Segoe UI", Arial, sans-serif';
  ctx.fillText(bpm, 392, 134);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SpO2 %', 392, 196);
  ctx.font = '800 50px "Segoe UI", Arial, sans-serif';
  ctx.fillText(spo2, 392, 246);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('NIBP', 392, 304);
  ctx.font = '700 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText(bp, 392, 338);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeDoorHeaderTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#0f3f44');
  grad.addColorStop(0.5, '#134e4a');
  grad.addColorStop(1, '#0f3f44');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  // Subtle rounded inner border glow
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 108);

  // Medical cross icon on left
  ctx.fillStyle = '#5eead4';
  ctx.fillRect(46, 34, 18, 60);
  ctx.fillRect(25, 55, 60, 18);

  // Crisp header text
  ctx.fillStyle = '#f0fdfa';
  ctx.font = '800 44px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 290, 65);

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
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 6;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? 84 : 96;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }

  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(86, 98);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 82);
  ctx.stroke();
  ctx.fillStyle = '#0d9488';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeMedicalChartTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 384);

  // Header strip
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 512, 56);
  ctx.fillStyle = '#f0fdfa';
  ctx.font = '700 26px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PATIENT CARE CHART', 28, 37);

  // Clean geometric wellness icons & bars (no gibberish)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(28, 84, 200, 130);
  ctx.strokeStyle = '#0d9488';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 152);
  ctx.lineTo(88, 152);
  ctx.lineTo(106, 118);
  ctx.lineTo(124, 184);
  ctx.lineTo(142, 134);
  ctx.lineTo(160, 152);
  ctx.lineTo(210, 152);
  ctx.stroke();

  // Horizontal indicator bars on right
  const barColors = ['#0d9488', '#0284c7', '#6366f1', '#14b8a6'];
  const barWidths = [190, 160, 135, 178];
  barColors.forEach((col, idx) => {
    const y = 94 + idx * 32;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(256, y, 224, 18);
    ctx.fillStyle = col;
    ctx.fillRect(256, y, barWidths[idx], 18);
  });

  // Lower summary blocks
  const blockCols = ['#ccfbf1', '#e0f2fe', '#fef3c7'];
  blockCols.forEach((bg, idx) => {
    const bx = 28 + idx * 158;
    ctx.fillStyle = bg;
    ctx.fillRect(bx, 240, 140, 112);
    ctx.fillStyle = idx === 0 ? '#0f766e' : idx === 1 ? '#0369a1' : '#b45309';
    ctx.beginPath();
    ctx.arc(bx + 70, 282, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx + 26, 318, 88, 12);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const WallHandrail: React.FC<{
  position: [number, number, number];
  length: number;
  rotationY?: number;
  wallOffsetDir?: number;
}> = ({position, length, rotationY = 0, wallOffsetDir = 1}) => {
  const bracketCount = Math.max(2, Math.round(length / 2.8) + 1);
  const half = length / 2;
  const railZ = 0.2 * wallOffsetDir;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Protective matte vinyl crash-guard strip behind rail */}
      <RBox args={[length + 0.16, 0.34, 0.16]} position={[0, -0.02, 0.04 * wallOffsetDir]}>
        <NoiseMaterial kind="concrete" color="#7c98a6" repeat={[Math.max(1, Math.round(length / 2)), 1]} roughness={0.62} />
      </RBox>
      {/* Rounded ergonomic handrail bar */}
      <mesh position={[0, 0.04, railZ]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.075, length, 14]} />
        <NoiseMaterial kind="metal" color="#dce4ea" repeat={[2, 1]} roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Rounded wall-return end caps */}
      {[-half, half].map((ex) => (
        <group key={ex} position={[ex, 0.04, railZ]}>
          <mesh castShadow>
            <sphereGeometry args={[0.075, 12, 10]} />
            <NoiseMaterial kind="metal" color="#dce4ea" repeat={[1, 1]} roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0, -0.1 * wallOffsetDir]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.2, 10]} />
            <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} roughness={0.45} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Intermediate stand-off brackets */}
      {Array.from({length: bracketCount}).map((_, idx) => {
        const bx = -half + 0.35 + (idx / Math.max(1, bracketCount - 1)) * Math.max(0.1, length - 0.7);
        return (
          <mesh
            key={idx}
            position={[bx, -0.04, 0.1 * wallOffsetDir]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.055, 0.065, 0.2, 10]} />
            <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} roughness={0.42} metalness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

const HospitalBed: React.FC<{
  position: [number, number, number];
  blanketColor?: string;
  rotationY?: number;
  sideRailDownLeft?: boolean;
  sideRailDownRight?: boolean;
}> = ({
  position,
  blanketColor = '#4e8ea0',
  rotationY = 0,
  sideRailDownLeft = false,
  sideRailDownRight = false,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Four grounded caster wheels (y=0 bottom) */}
    {[
      [-1.08, 0.16, -1.85],
      [1.08, 0.16, -1.85],
      [-1.08, 0.16, 1.85],
      [1.08, 0.16, 1.85],
    ].map(([wx, wy, wz], idx) => (
      <group key={idx} position={[wx, wy, wz]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.14, 14]} />
          <NoiseMaterial kind="concrete" color="#1e293b" repeat={[1, 1]} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.28, 10]} />
          <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.65} roughness={0.32} />
        </mesh>
      </group>
    ))}

    {/* Rolling steel base frame */}
    <RBox args={[2.32, 0.2, 4.05]} position={[0, 0.42, 0]}>
      <NoiseMaterial kind="metal" color="#64748b" repeat={[2, 3]} metalness={0.55} roughness={0.42} />
    </RBox>

    {/* Hydraulic central lift columns */}
    <RBox args={[1.45, 0.56, 0.9]} position={[0, 0.78, -0.9]}>
      <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.58} roughness={0.38} />
    </RBox>
    <RBox args={[1.45, 0.56, 0.9]} position={[0, 0.78, 0.9]}>
      <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.58} roughness={0.38} />
    </RBox>

    {/* Rounded mattress deck platform */}
    <RBox args={[2.56, 0.24, 4.72]} position={[0, 1.12, 0]}>
      <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[2, 4]} metalness={0.35} roughness={0.45} />
    </RBox>

    {/* Soft rounded mattress */}
    <RBox args={[2.46, 0.42, 4.52]} position={[0, 1.44, 0]}>
      <NoiseMaterial kind="fabric" color="#f1f5f9" repeat={[2, 4]} roughness={0.86} metalness={0} />
    </RBox>

    {/* Slightly raised upper-back backrest sheet cushion */}
    <RBox args={[2.42, 0.28, 1.65]} position={[0, 1.72, -1.35]} rotation={[0.26, 0, 0]}>
      <NoiseMaterial kind="fabric" color="#f8fafc" repeat={[2, 2]} roughness={0.88} metalness={0} />
    </RBox>

    {/* Plump rounded pillows */}
    <RBox args={[1.48, 0.34, 0.88]} position={[0, 1.98, -1.78]} rotation={[0.32, 0, 0]}>
      <NoiseMaterial kind="fabric" color="#ffffff" repeat={[2, 1]} roughness={0.9} metalness={0} />
    </RBox>
    <RBox args={[1.18, 0.28, 0.72]} position={[0, 2.08, -1.94]} rotation={[0.45, 0.04, 0]}>
      <NoiseMaterial kind="fabric" color="#e8f1f5" repeat={[1, 1]} roughness={0.9} metalness={0} />
    </RBox>

    {/* Crisp folded top white bedsheet cuff */}
    <RBox args={[2.54, 0.22, 0.72]} position={[0, 1.7, -0.58]}>
      <NoiseMaterial kind="fabric" color="#f8fafc" repeat={[2, 1]} roughness={0.88} metalness={0} />
    </RBox>

    {/* Layered woven blanket / duvet */}
    <RBox args={[2.58, 0.26, 2.66]} position={[0, 1.68, 0.94]}>
      <NoiseMaterial kind="fabric" color={blanketColor} repeat={[2, 3]} roughness={0.88} metalness={0} />
    </RBox>
    {/* Draping blanket side skirts */}
    <RBox args={[0.2, 0.42, 2.62]} position={[-1.24, 1.48, 0.94]}>
      <NoiseMaterial kind="fabric" color={blanketColor} repeat={[1, 3]} roughness={0.88} metalness={0} />
    </RBox>
    <RBox args={[0.2, 0.42, 2.62]} position={[1.24, 1.48, 0.94]}>
      <NoiseMaterial kind="fabric" color={blanketColor} repeat={[1, 3]} roughness={0.88} metalness={0} />
    </RBox>

    {/* Tall rounded Headboard with warm wood inset */}
    <RBox args={[2.68, 2.15, 0.26]} position={[0, 2.1, -2.38]}>
      <NoiseMaterial kind="metal" color="#dce4ea" repeat={[2, 2]} roughness={0.42} metalness={0.22} />
    </RBox>
    <RBox args={[2.22, 1.56, 0.2]} position={[0, 2.16, -2.29]}>
      <NoiseMaterial kind="wood" color="#c69f75" repeat={[2, 2]} roughness={0.62} metalness={0.04} />
    </RBox>

    {/* Rounded Footboard with patient chart clip */}
    <RBox args={[2.68, 1.25, 0.24]} position={[0, 1.62, 2.38]}>
      <NoiseMaterial kind="metal" color="#dce4ea" repeat={[2, 1]} roughness={0.42} metalness={0.22} />
    </RBox>
    <RBox args={[2.22, 0.72, 0.18]} position={[0, 1.66, 2.43]}>
      <NoiseMaterial kind="wood" color="#c69f75" repeat={[2, 1]} roughness={0.62} metalness={0.04} />
    </RBox>
    <RBox args={[0.72, 0.52, 0.16]} position={[0, 1.66, 2.52]}>
      <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} roughness={0.55} />
    </RBox>

    {/* Tubular Safety Side Rails */}
    {[
      {side: -1, down: sideRailDownLeft},
      {side: 1, down: sideRailDownRight},
    ].map(({side, down}) => {
      const rx = side * 1.32;
      const topY = down ? 1.48 : 2.18;
      const midY = down ? 1.26 : 1.82;
      return (
        <group key={side}>
          <mesh position={[rx, topY, -0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 2.32, 12]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[2, 1]} metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[rx, midY, -0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, 2.26, 10]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[2, 1]} metalness={0.68} roughness={0.32} />
          </mesh>
          {[-1.46, -0.42, 0.62].map((pz) => (
            <mesh key={pz} position={[rx, (topY + 1.12) / 2, pz]} castShadow>
              <cylinderGeometry args={[0.042, 0.042, topY - 1.12, 10]} />
              <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
        </group>
      );
    })}
  </group>
);

const MedicalHeadwall: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Recessed painted accent panel behind bed */}
    <RBox args={[3.4, 5.2, 0.18]} position={[0, 3.0, 0]}>
      <NoiseMaterial kind="concrete" color="#cfdfe6" repeat={[2, 3]} roughness={0.68} />
    </RBox>
    {/* Horizontal medical gas & power console bar */}
    <RBox args={[3.1, 0.72, 0.24]} position={[0, 3.45, 0.12]}>
      <NoiseMaterial kind="metal" color="#e8eef2" repeat={[2, 1]} roughness={0.42} metalness={0.25} />
    </RBox>
    {/* Color-coded medical gas outlets (O2 green, Air blue, Vacuum yellow) */}
    {[
      {x: -0.95, col: '#16a34a'},
      {x: -0.52, col: '#0284c7'},
      {x: -0.09, col: '#eab308'},
      {x: 0.48, col: '#ef4444'},
    ].map((port) => (
      <mesh key={port.x} position={[port.x, 3.45, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.08, 12]} />
        <meshStandardMaterial color={port.col} roughness={0.4} metalness={0.2} />
      </mesh>
    ))}
    {/* Nurse-call indicator badge */}
    <RBox args={[0.38, 0.24, 0.16]} position={[1.05, 3.45, 0.24]} castShadow={false}>
      <meshStandardMaterial color="#f8fafc" emissive="#fde68a" emissiveIntensity={0.45} roughness={0.35} />
    </RBox>
    {/* Warm amber-peach bedhead reading sconce light bar */}
    <RBox args={[2.75, 0.28, 0.34]} position={[0, 4.92, 0.18]}>
      <NoiseMaterial kind="metal" color="#94a3b8" repeat={[2, 1]} metalness={0.45} roughness={0.4} />
    </RBox>
    <RBox args={[2.42, 0.16, 0.22]} position={[0, 4.82, 0.22]} castShadow={false}>
      <meshStandardMaterial color="#fff7ed" emissive="#fdba74" emissiveIntensity={1.65} roughness={0.2} />
    </RBox>
  </group>
);

const CurvedPrivacyCurtain: React.FC<{
  position: [number, number, number];
  mirrorX?: boolean;
  curtainColor?: string;
}> = ({position, mirrorX = false, curtainColor = '#7cb2b3'}) => {
  const s = mirrorX ? -1 : 1;

  const railGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0 * s, 0, -2.95),
      new THREE.Vector3(0 * s, 0, 2.25),
      new THREE.Vector3(0.45 * s, 0, 2.95),
      new THREE.Vector3(1.2 * s, 0, 3.2),
      new THREE.Vector3(3.8 * s, 0, 3.2),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.055, 10, false);
  }, [s]);

  useEffect(() => () => railGeo.dispose(), [railGeo]);

  // Pleated hanging curtain panels along the straight + gently curved section (partially drawn for clear sightlines!)
  const pleats = useMemo(() => {
    const list: {x: number; z: number; rotY: number}[] = [];
    // Side run (gathered toward back, framing the bed nicely)
    for (let i = 0; i < 12; i++) {
      const z = -2.75 + i * 0.24;
      list.push({x: 0.05 * s * (i % 2 === 0 ? 1 : -1), z, rotY: 0});
    }
    // Slight gathered corner accent drape near foot-side turn
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      list.push({
        x: (2.8 + t * 0.9) * s,
        z: 3.2 + (i % 2 === 0 ? 0.06 : -0.06),
        rotY: Math.PI / 2,
      });
    }
    return list;
  }, [s]);

  const hangerCoords: [number, number][] = [
    [0, -2.4],
    [0, 0.1],
    [0.05 * s, 2.3],
    [1.4 * s, 3.2],
    [3.5 * s, 3.2],
  ];

  return (
    <group position={position}>
      {/* Curved brushed aluminum ceiling track */}
      <mesh geometry={railGeo} castShadow={false}>
        <NoiseMaterial kind="metal" color="#dce4ea" repeat={[2, 1]} metalness={0.68} roughness={0.32} />
      </mesh>
      {/* Ceiling hanger rods from rail (y=6.35) up to ceiling (y=8.0) */}
      {hangerCoords.map(([hx, hz], idx) => (
        <mesh key={idx} position={[hx, 0.825, hz]}>
          <cylinderGeometry args={[0.032, 0.032, 1.65, 8]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 2]} metalness={0.65} roughness={0.34} />
        </mesh>
      ))}
      {/* Hanging pleated privacy curtain cloth (top mesh gap below rail down to y=0.6 above floor) */}
      {pleats.map((p, idx) => (
        <group key={idx} position={[p.x, -2.75, p.z]} rotation={[0, p.rotY, 0]}>
          {/* Tiny carrier ring */}
          <mesh position={[0, 2.7, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.14, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Soft cylindrical vertical fabric pleat */}
          <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.145, 0.165, 5.2, 10]} />
            <NoiseMaterial kind="fabric" color={curtainColor} repeat={[1, 3]} roughness={0.92} metalness={0} />
          </mesh>
          {/* Pale breathable mesh header band */}
          <mesh position={[0, 2.42, 0]}>
            <cylinderGeometry args={[0.135, 0.142, 0.56, 10]} />
            <meshStandardMaterial color="#e2ecee" roughness={0.85} metalness={0} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const IVDripStand: React.FC<{
  position: [number, number, number];
  bagColor?: string;
  rotationY?: number;
}> = ({position, bagColor = '#bae6fd', rotationY = 0}) => {
  const hookGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, -0.06, 0),
      new THREE.Vector3(-0.24, 0.14, 0),
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(0.24, 0.14, 0),
      new THREE.Vector3(0.34, -0.06, 0),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.028, 8, false);
  }, []);

  const lineGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 3.65, 0.02),
      new THREE.Vector3(-0.36, 2.85, 0.16),
      new THREE.Vector3(-0.28, 2.15, 0.24),
      new THREE.Vector3(-0.55, 1.85, 0.1),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.018, 6, false);
  }, []);

  useEffect(
    () => () => {
      hookGeo.dispose();
      lineGeo.dispose();
    },
    [hookGeo, lineGeo],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 5-spoke caster base resting cleanly on y=0 */}
      {Array.from({length: 5}).map((_, i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[0.28, 0.22, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.042, 0.048, 0.56, 10]} />
              <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 1]} metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[0.52, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
              <NoiseMaterial kind="concrete" color="#1e293b" repeat={[1, 1]} roughness={0.75} />
            </mesh>
          </group>
        );
      })}
      {/* Center hub & telescoping chrome pole */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.14, 0.32, 12]} />
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.62} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 2.5, 12]} />
        <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 3]} metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 3.62, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.038, 1.95, 12]} />
        <NoiseMaterial kind="metal" color="#f1f5f9" repeat={[1, 2]} metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Top ram's horn hooks */}
      <mesh geometry={hookGeo} position={[0, 4.52, 0]} castShadow>
        <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Translucent hanging saline bag */}
      <group position={[-0.24, 4.02, 0]}>
        <mesh scale={[0.72, 1.35, 0.45]} castShadow>
          <sphereGeometry args={[0.24, 14, 12]} />
          <meshStandardMaterial
            color={bagColor}
            emissive={bagColor}
            emissiveIntensity={0.22}
            transparent
            opacity={0.78}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.04, 0.032, 0.18, 10]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.82} roughness={0.2} />
        </mesh>
      </group>
      {/* Secondary small amber antibiotic bottle */}
      <mesh position={[0.24, 4.1, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.34, 12]} />
        <meshStandardMaterial color="#fed7aa" transparent opacity={0.72} roughness={0.2} />
      </mesh>
      {/* Hanging tubing */}
      <mesh geometry={lineGeo}>
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.68} roughness={0.25} />
      </mesh>
      {/* Smart infusion pump unit mounted mid-pole */}
      <RBox args={[0.42, 0.56, 0.34]} position={[0, 2.55, 0.16]}>
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} roughness={0.45} />
      </RBox>
      <RBox args={[0.28, 0.22, 0.16]} position={[-0.02, 2.66, 0.28]} castShadow={false}>
        <meshStandardMaterial color="#0f172a" emissive="#22d3ee" emissiveIntensity={0.85} roughness={0.25} />
      </RBox>
      <mesh position={[0.12, 2.44, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.04, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
};

const HeartRateMonitorCart: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  screenTex: THREE.CanvasTexture;
  glowColor: string;
}> = ({position, rotationY = 0, screenTex, glowColor}) => {
  const frame = useCurrentFrame();
  // Deterministic soft pulse driven by Remotion frame (zero canvas redraw per frame)
  const pulse = 0.72 + Math.abs(Math.sin(frame * 0.18)) * 0.9;
  const sweepX = -0.34 + ((frame * 0.016) % 0.68);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded 4-wheel rolling cart base */}
      {[
        [-0.44, 0.12, -0.44],
        [0.44, 0.12, -0.44],
        [-0.44, 0.12, 0.44],
        [0.44, 0.12, 0.44],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.12, 0.12, 0.09, 12]} />
          <NoiseMaterial kind="concrete" color="#1e293b" repeat={[1, 1]} roughness={0.78} />
        </mesh>
      ))}
      <RBox args={[1.08, 0.22, 1.08]} position={[0, 0.3, 0]}>
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.55} roughness={0.42} />
      </RBox>
      {/* Sturdy vertical cart pedestal column */}
      <mesh position={[0, 1.5, -0.08]} castShadow>
        <cylinderGeometry args={[0.095, 0.12, 2.38, 14]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 2]} metalness={0.62} roughness={0.35} />
      </mesh>
      {/* Mid utility basket tray */}
      <RBox args={[0.92, 0.3, 0.76]} position={[0, 1.48, 0.04]}>
        <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.28} roughness={0.46} />
      </RBox>
      {/* Monitor mounting cradle & chassis */}
      <RBox args={[1.42, 1.08, 0.46]} position={[0, 2.86, 0]} rotation={[-0.1, 0, 0]}>
        <NoiseMaterial kind="concrete" color="#dce4ea" repeat={[1, 1]} roughness={0.42} />
      </RBox>
      {/* Inner recessed dark screen bezel */}
      <RBox args={[1.26, 0.92, 0.18]} position={[0, 2.87, 0.18]} rotation={[-0.1, 0, 0]}>
        <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.2} />
      </RBox>
      {/* Crisp glowing telemetry screen */}
      <mesh position={[0, 2.88, 0.275]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[1.14, 0.84]} />
        <meshStandardMaterial
          map={screenTex}
          emissiveMap={screenTex}
          emissive="#ffffff"
          emissiveIntensity={1.25}
          roughness={0.18}
        />
      </mesh>
      {/* Subtle animated ECG scan blip riding across screen */}
      <mesh position={[sweepX, 2.98, 0.286]} rotation={[-0.1, 0, 0]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={2.2 * pulse}
        />
      </mesh>
      {/* Top alarm status indicator beacon */}
      <mesh position={[0.48, 3.44, -0.02]}>
        <cylinderGeometry args={[0.08, 0.09, 0.14, 12]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={1.1 * pulse}
          roughness={0.2}
        />
      </mesh>
      {/* Subtle local screen spill light */}
      <pointLight
        position={[0, 2.9, 0.85]}
        color={glowColor}
        intensity={2.6}
        distance={5.5}
        decay={1.8}
      />
    </group>
  );
};

const OverbedTrayTable: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Low C-frame base rails sliding neatly near floor (y=0) */}
    <RBox args={[0.24, 0.16, 1.48]} position={[0, 0.16, 0]}>
      <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 2]} metalness={0.62} roughness={0.38} />
    </RBox>
    {[-0.58, 0.58].map((bz) => (
      <RBox key={bz} args={[1.45, 0.16, 0.2]} position={[-0.65, 0.16, bz]}>
        <NoiseMaterial kind="metal" color="#94a3b8" repeat={[2, 1]} metalness={0.62} roughness={0.38} />
      </RBox>
    ))}
    {/* Grounded mini caster wheels */}
    {[
      [0, -0.58],
      [0, 0.58],
      [-1.25, -0.58],
      [-1.25, 0.58],
    ].map(([wx, wz], idx) => (
      <mesh key={idx} position={[wx, 0.08, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.07, 10]} />
        <NoiseMaterial kind="concrete" color="#1e293b" repeat={[1, 1]} roughness={0.8} />
      </mesh>
    ))}
    {/* Vertical offset support column */}
    <mesh position={[0, 1.24, 0]} castShadow>
      <cylinderGeometry args={[0.085, 0.1, 2.15, 12]} />
      <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 2]} metalness={0.72} roughness={0.3} />
    </mesh>
    {/* Cantilevered rounded wood-laminate tray top reaching over bed */}
    <RBox args={[1.95, 0.18, 1.18]} position={[-0.86, 2.34, 0]}>
      <NoiseMaterial kind="wood" color="#d4b48c" repeat={[2, 1]} roughness={0.55} />
    </RBox>
    {/* Water pitcher */}
    <mesh position={[-1.28, 2.74, -0.14]} castShadow>
      <cylinderGeometry args={[0.16, 0.19, 0.62, 14]} />
      <meshStandardMaterial color="#e0f2fe" transparent opacity={0.72} roughness={0.18} />
    </mesh>
    <mesh position={[-1.28, 3.07, -0.14]}>
      <cylinderGeometry args={[0.17, 0.17, 0.08, 14]} />
      <meshStandardMaterial color="#0284c7" roughness={0.35} />
    </mesh>
    {/* Hospital cup */}
    <mesh position={[-0.82, 2.58, 0.16]} castShadow>
      <cylinderGeometry args={[0.1, 0.08, 0.3, 12]} />
      <meshStandardMaterial color="#7dd3fc" roughness={0.32} />
    </mesh>
    {/* Rounded medical clipboard / tablet */}
    <RBox args={[0.56, 0.16, 0.72]} position={[-0.4, 2.47, -0.05]} rotation={[0, 0.24, 0]}>
      <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 1]} roughness={0.52} />
    </RBox>
  </group>
);

const VisitorChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  fabricColor?: string;
}> = ({position, rotationY = 0, fabricColor = '#4e747d'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Brushed steel legs grounded at y=0 */}
    {[
      [-0.56, 0.52, -0.5],
      [0.56, 0.52, -0.5],
      [-0.56, 0.52, 0.5],
      [0.56, 0.52, 0.5],
    ].map(([lx, ly, lz], idx) => (
      <mesh key={idx} position={[lx, ly, lz]} castShadow receiveShadow>
        <cylinderGeometry args={[0.058, 0.052, 1.04, 12]} />
        <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.68} roughness={0.34} />
      </mesh>
    ))}
    {/* Cushioned rounded seat */}
    <RBox args={[1.32, 0.26, 1.24]} position={[0, 1.08, 0]}>
      <NoiseMaterial kind="fabric" color={fabricColor} repeat={[2, 2]} roughness={0.86} metalness={0} />
    </RBox>
    {/* Cushioned rounded backrest */}
    <RBox args={[1.32, 1.18, 0.24]} position={[0, 1.76, -0.52]} rotation={[-0.1, 0, 0]}>
      <NoiseMaterial kind="fabric" color={fabricColor} repeat={[2, 2]} roughness={0.86} metalness={0} />
    </RBox>
    {/* Rounded padded armrests */}
    {[-0.64, 0.64].map((ax) => (
      <group key={ax}>
        <RBox args={[0.2, 0.18, 1.02]} position={[ax, 1.62, -0.02]}>
          <NoiseMaterial kind="wood" color="#c69f75" repeat={[1, 1]} roughness={0.58} />
        </RBox>
        <mesh position={[ax, 1.32, 0.36]} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.56, 10]} />
          <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.68} roughness={0.34} />
        </mesh>
      </group>
    ))}
  </group>
);

const BedsideNightstand: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[1.18, 1.92, 1.06]} position={[0, 0.96, 0]}>
      <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 2]} roughness={0.44} metalness={0.18} />
    </RBox>
    {/* Warm wood laminate top */}
    <RBox args={[1.26, 0.18, 1.14]} position={[0, 1.98, 0]}>
      <NoiseMaterial kind="wood" color="#c69f75" repeat={[1, 1]} roughness={0.55} />
    </RBox>
    {/* Three drawer fronts with slim metal handles */}
    {[0.48, 1.0, 1.52].map((dy) => (
      <group key={dy}>
        <RBox args={[1.02, 0.42, 0.16]} position={[0, dy, 0.48]}>
          <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} roughness={0.48} />
        </RBox>
        <mesh position={[0, dy, 0.6]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 0.44, 8]} />
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 1]} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
    ))}
    {/* Rounded tissue box on top */}
    <RBox args={[0.42, 0.24, 0.32]} position={[-0.22, 2.18, -0.08]}>
      <NoiseMaterial kind="concrete" color="#bae6fd" repeat={[1, 1]} roughness={0.62} />
    </RBox>
    {/* Tiny soothing ceramic mug */}
    <mesh position={[0.3, 2.22, 0.16]} castShadow>
      <cylinderGeometry args={[0.1, 0.09, 0.28, 12]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.42} />
    </mesh>
  </group>
);

const MedicalSupplyCabinet: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Toe-kick recessed plinth resting solidly at y=0 */}
    <RBox args={[3.28, 0.34, 1.1]} position={[0, 0.17, -0.04]}>
      <NoiseMaterial kind="concrete" color="#334155" repeat={[2, 1]} roughness={0.75} />
    </RBox>
    {/* Main cabinet carcase */}
    <RBox args={[3.42, 5.15, 1.24]} position={[0, 2.86, 0]}>
      <NoiseMaterial kind="metal" color="#e4ecef" repeat={[3, 4]} roughness={0.42} metalness={0.22} />
    </RBox>
    {/* Dark recessed upper shelf alcove */}
    <RBox args={[2.98, 2.66, 0.56]} position={[0, 3.84, 0.38]}>
      <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[2, 2]} roughness={0.65} />
    </RBox>
    {/* Inner horizontal shelves */}
    {[3.16, 4.02, 4.86].map((sy) => (
      <RBox key={sy} args={[2.96, 0.16, 0.68]} position={[0, sy, 0.38]}>
        <NoiseMaterial kind="metal" color="#f8fafc" repeat={[2, 1]} roughness={0.45} />
      </RBox>
    ))}
    {/* Packed medical supplies: bottles, gauze boxes, folded linens */}
    {[
      {x: -1.05, r: 0.12, h: 0.42, c: '#d97706'},
      {x: -0.74, r: 0.11, h: 0.38, c: '#0284c7'},
      {x: -0.44, r: 0.13, h: 0.46, c: '#16a34a'},
      {x: -0.1, r: 0.11, h: 0.36, c: '#f8fafc'},
    ].map((b, i) => (
      <mesh key={i} position={[b.x, 4.1 + b.h / 2, 0.46]} castShadow>
        <cylinderGeometry args={[b.r, b.r, b.h, 12]} />
        <meshStandardMaterial color={b.c} roughness={0.28} metalness={0.1} />
      </mesh>
    ))}
    {/* Glove/gauze boxes on middle shelf */}
    <RBox args={[0.72, 0.42, 0.52]} position={[0.68, 4.3, 0.44]}>
      <NoiseMaterial kind="concrete" color="#bae6fd" repeat={[1, 1]} roughness={0.65} />
    </RBox>
    <RBox args={[0.56, 0.36, 0.48]} position={[1.05, 3.42, 0.44]}>
      <NoiseMaterial kind="concrete" color="#fef3c7" repeat={[1, 1]} roughness={0.65} />
    </RBox>
    {/* Folded blue hospital towels on lower visible shelf */}
    {[0, 0.24, 0.48].map((dy, i) => (
      <RBox key={dy} args={[1.05, 0.22, 0.58]} position={[-0.78, 3.36 + dy, 0.44]}>
        <NoiseMaterial
          kind="fabric"
          color={i % 2 === 0 ? '#7cb2b3' : '#e0f2fe'}
          repeat={[1, 1]}
          roughness={0.9}
        />
      </RBox>
    ))}
    {/* Subtle transparent upper glass door panes */}
    {[-0.76, 0.76].map((gx) => (
      <mesh key={gx} position={[gx, 3.84, 0.67]} castShadow={false}>
        <planeGeometry args={[1.38, 2.52]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.12} metalness={0.2} />
      </mesh>
    ))}
    {/* Lower solid doors with vertical chrome pulls */}
    {[-0.76, 0.76].map((dx) => (
      <group key={dx}>
        <RBox args={[1.44, 1.88, 0.18]} position={[dx, 1.38, 0.58]}>
          <NoiseMaterial kind="metal" color="#d2dfe5" repeat={[1, 2]} roughness={0.44} metalness={0.2} />
        </RBox>
        <mesh position={[dx > 0 ? dx - 0.5 : dx + 0.5, 1.72, 0.72]}>
          <cylinderGeometry args={[0.036, 0.036, 0.62, 10]} />
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 1]} metalness={0.78} roughness={0.28} />
        </mesh>
      </group>
    ))}
    {/* Upper cabinet chrome handle bars */}
    {[-0.14, 0.14].map((hx) => (
      <mesh key={hx} position={[hx, 3.45, 0.74]}>
        <cylinderGeometry args={[0.032, 0.032, 0.58, 10]} />
        <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 1]} metalness={0.78} roughness={0.28} />
      </mesh>
    ))}
  </group>
);

const CrashCart: React.FC<{position: [number, number, number]; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[
      [-0.72, 0.14, -0.38],
      [0.72, 0.14, -0.38],
      [-0.72, 0.14, 0.38],
      [0.72, 0.14, 0.38],
    ].map(([wx, wy, wz], idx) => (
      <mesh key={idx} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 12]} />
        <NoiseMaterial kind="concrete" color="#1e293b" repeat={[1, 1]} roughness={0.78} />
      </mesh>
    ))}
    <RBox args={[1.86, 2.02, 1.06]} position={[0, 1.28, 0]}>
      <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[2, 2]} roughness={0.4} metalness={0.35} />
    </RBox>
    {/* Color-coded rounded drawer fronts */}
    {[
      {y: 0.65, c: '#0f766e'},
      {y: 1.08, c: '#0284c7'},
      {y: 1.51, c: '#f8fafc'},
      {y: 1.94, c: '#dc2626'},
    ].map((d) => (
      <RBox key={d.y} args={[1.56, 0.34, 0.18]} position={[0, d.y, 0.48]}>
        <NoiseMaterial kind="concrete" color={d.c} repeat={[1, 1]} roughness={0.48} />
      </RBox>
    ))}
    {/* Push handle on side */}
    <mesh position={[1.04, 2.18, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.048, 0.048, 0.88, 10]} />
      <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 1]} metalness={0.75} roughness={0.3} />
    </mesh>
    {/* Top tray & disinfectant bottle */}
    <RBox args={[1.94, 0.18, 1.14]} position={[0, 2.34, 0]}>
      <NoiseMaterial kind="metal" color="#f1f5f9" repeat={[2, 1]} roughness={0.38} metalness={0.32} />
    </RBox>
    <mesh position={[-0.48, 2.66, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.14, 0.46, 12]} />
      <meshStandardMaterial color="#e0f2fe" roughness={0.28} />
    </mesh>
    <RBox args={[0.64, 0.42, 0.56]} position={[0.42, 2.64, 0]}>
      <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 1]} roughness={0.48} />
    </RBox>
  </group>
);

const WardPlant: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.52, 0.4, 1.24, 16]} />
      <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[2, 2]} roughness={0.62} />
    </mesh>
    <mesh position={[0, 1.26, 0]}>
      <cylinderGeometry args={[0.55, 0.55, 0.14, 16]} />
      <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[2, 1]} roughness={0.62} />
    </mesh>
    {/* Soft rounded indoor foliage clusters */}
    <mesh position={[0, 1.98, 0]} castShadow>
      <sphereGeometry args={[0.56, 14, 12]} />
      <NoiseMaterial kind="foliage" color="#356e52" repeat={[2, 2]} roughness={0.84} />
    </mesh>
    <mesh position={[-0.32, 1.68, 0.24]} castShadow>
      <sphereGeometry args={[0.38, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#488766" repeat={[2, 2]} roughness={0.84} />
    </mesh>
    <mesh position={[0.34, 1.78, -0.2]} castShadow>
      <sphereGeometry args={[0.4, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#295941" repeat={[2, 2]} roughness={0.84} />
    </mesh>
  </group>
);

const ScrubSinkStation: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Rounded cabinet base */}
    <RBox args={[2.55, 1.85, 1.18]} position={[0, 0.925, 0]}>
      <NoiseMaterial kind="metal" color="#dce4ea" repeat={[2, 2]} roughness={0.44} metalness={0.18} />
    </RBox>
    {/* Countertop & backsplash */}
    <RBox args={[2.68, 0.22, 1.28]} position={[0, 1.94, 0]}>
      <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[2, 1]} roughness={0.34} />
    </RBox>
    <RBox args={[2.68, 0.72, 0.18]} position={[0, 2.38, -0.54]}>
      <NoiseMaterial kind="concrete" color="#f1f5f9" repeat={[2, 1]} roughness={0.38} />
    </RBox>
    {/* Stainless basin */}
    <RBox args={[1.38, 0.18, 0.76]} position={[0, 2.02, 0.04]}>
      <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.82} roughness={0.24} />
    </RBox>
    {/* Faucet */}
    <mesh position={[0, 2.42, -0.34]} castShadow>
      <cylinderGeometry args={[0.05, 0.06, 0.72, 10]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[0, 2.75, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.42, 10]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.9} roughness={0.2} />
    </mesh>
    {/* Wall mirror */}
    <RBox args={[2.1, 1.95, 0.16]} position={[0, 3.85, -0.56]}>
      <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.62} roughness={0.32} />
    </RBox>
    <mesh position={[0, 3.85, -0.47]}>
      <planeGeometry args={[1.86, 1.72]} />
      <meshStandardMaterial color="#cfe4ee" metalness={0.85} roughness={0.08} />
    </mesh>
    {/* Soap dispenser */}
    <RBox args={[0.34, 0.48, 0.22]} position={[1.05, 3.15, -0.46]}>
      <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} roughness={0.45} />
    </RBox>
  </group>
);

const SwingingDoorLeaf: React.FC<{
  hingePos: [number, number, number];
  side: -1 | 1;
  openAngle: number;
}> = ({hingePos, side, openAngle}) => {
  const leafWidth = 1.98;
  const xOffset = (side * leafWidth) / 2;

  return (
    <group position={hingePos} rotation={[0, side * openAngle, 0]}>
      {/* Main rounded hospital door leaf */}
      <RBox args={[leafWidth, 4.86, 0.2]} position={[xOffset, 2.43, 0]}>
        <NoiseMaterial kind="concrete" color="#6c8d99" repeat={[1, 3]} roughness={0.56} />
      </RBox>
      {/* Brushed stainless bottom kickplate */}
      <RBox args={[leafWidth - 0.1, 1.25, 0.22]} position={[xOffset, 0.68, 0]}>
        <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 1]} metalness={0.78} roughness={0.28} />
      </RBox>
      {/* Mid push bar / bumper rail */}
      <RBox args={[leafWidth - 0.22, 0.32, 0.24]} position={[xOffset, 2.18, 0]}>
        <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.72} roughness={0.28} />
      </RBox>
      {/* Tall vertical rounded vision glass panel frame & pane */}
      <RBox args={[0.62, 1.66, 0.23]} position={[xOffset - side * 0.28, 3.45, 0]}>
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.6} roughness={0.34} />
      </RBox>
      <mesh position={[xOffset - side * 0.28, 3.45, 0.12]}>
        <planeGeometry args={[0.42, 1.44]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#ffedd5"
          emissiveIntensity={0.42}
          transparent
          opacity={0.72}
          roughness={0.14}
        />
      </mesh>
      <mesh position={[xOffset - side * 0.28, 3.45, -0.12]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.42, 1.44]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#e0f2fe"
          emissiveIntensity={0.28}
          transparent
          opacity={0.72}
          roughness={0.14}
        />
      </mesh>
    </group>
  );
};

export interface HospitalWardProps {
  /** Subtle mood lighting: bright clinical day, moody night shift, or red-accent emergency alert */
  mood?: 'day' | 'night' | 'alert';
  /** Softly dims overhead panels for dramatic bedside conversations */
  dimmed?: boolean;
  /** Slightly opens the double swinging doors into the hallway vestibule */
  doorsOpen?: boolean;
  /** Text rendered on the illuminated header above the double doors */
  doorHeaderLabel?: string;
}

/**
 * Reusable, cinematic Roblox Hospital Ward interior (`20 x 19 x 8`, grounded at `y = 0`).
 * Features a clean terrazzo-tiled floor, two rounded hospital beds with pillows/blankets/headboards,
 * curved ceiling privacy curtain rails, rolling IV drip stands, pulsing glowing heart-rate monitor
 * carts, overbed tray table, visitor chairs, medical supply cabinet, observation glass window to
 * a lit hallway, double swinging doors with lit header, continuous wall handrails, LED ceiling
 * panel fixtures, rear scrub sink + waiting bench for reverse angles, and warm-cool rim lighting.
 */
export const HospitalWard: React.FC<HospitalWardProps> = ({
  mood = 'day',
  dimmed = false,
  doorsOpen = false,
  doorHeaderLabel = 'WARD 4B',
}) => {
  const floorTex = useMemo(() => makeHospitalTileTextures(), []);
  const ceilingTex = useMemo(() => makeCeilingGridTexture(), []);
  const monitorLeftTex = useMemo(
    () => makeMonitorScreenTexture('76', '99', '118/76', '#34d399'),
    [],
  );
  const monitorRightTex = useMemo(
    () =>
      makeMonitorScreenTexture(
        mood === 'alert' ? '138' : '84',
        mood === 'alert' ? '92' : '98',
        mood === 'alert' ? '146/94' : '122/78',
        mood === 'alert' ? '#fb7185' : '#22d3ee',
      ),
    [mood],
  );
  const doorHeaderTex = useMemo(() => makeDoorHeaderTexture(doorHeaderLabel), [doorHeaderLabel]);
  const clockTex = useMemo(() => makeClockTexture(), []);
  const chartTex = useMemo(() => makeMedicalChartTexture(), []);

  useEffect(() => {
    return () => {
      floorTex.map.dispose();
      floorTex.bumpMap.dispose();
      floorTex.roughnessMap.dispose();
      ceilingTex.dispose();
      monitorLeftTex.dispose();
      monitorRightTex.dispose();
      doorHeaderTex.dispose();
      clockTex.dispose();
      chartTex.dispose();
    };
  }, [
    floorTex,
    ceilingTex,
    monitorLeftTex,
    monitorRightTex,
    doorHeaderTex,
    clockTex,
    chartTex,
  ]);

  const isNight = mood === 'night';
  const isAlert = mood === 'alert';
  const ambientLevel = isNight ? 0.2 : isAlert ? 0.26 : dimmed ? 0.3 : 0.42;
  const ledIntensity = isNight ? 9 : isAlert ? 11 : dimmed ? 12 : 19;
  const ledEmissive = isAlert ? '#fca5a5' : isNight ? '#bae6fd' : '#e0f2fe';
  const doorAngle = doorsOpen ? 0.55 : 0.0;

  return (
    <group>
      <RobloxSkybox mode={isNight || isAlert ? 'night' : 'day'} />

      {/* Warm-cool cinematic hospital lighting rig */}
      <ambientLight
        intensity={ambientLevel}
        color={isAlert ? '#f5d0d0' : isNight ? '#b9d4ea' : '#dce8f2'}
      />
      {/* Cool clinical overhead LED panel fills */}
      <pointLight
        position={[-4.5, 7.1, -3.5]}
        intensity={ledIntensity}
        distance={24}
        color={isAlert ? '#fee2e2' : '#e6f4ff'}
        decay={1.45}
      />
      <pointLight
        position={[4.5, 7.1, -3.5]}
        intensity={ledIntensity}
        distance={24}
        color={isAlert ? '#fee2e2' : '#e6f4ff'}
        decay={1.45}
      />
      <pointLight
        position={[0, 7.1, 4.5]}
        intensity={ledIntensity * 0.85}
        distance={24}
        color="#f0f9ff"
        decay={1.45}
      />
      {/* Warm amber-peach bedhead reading sconce rim lights */}
      <pointLight
        position={[-5.8, 4.55, -8.35]}
        intensity={isNight ? 9 : 11}
        distance={14}
        color="#ffd7a8"
        decay={1.6}
      />
      <pointLight
        position={[5.8, 4.55, -8.35]}
        intensity={isNight ? 9 : 11}
        distance={14}
        color="#ffd7a8"
        decay={1.6}
      />
      {/* Cool cyan rim light spilling from left hallway observation window */}
      <pointLight
        position={[-12.6, 4.6, 1.8]}
        intensity={16}
        distance={18}
        color="#93c5fd"
        decay={1.4}
      />
      {/* Warm vestibule spill outside right double doors */}
      <pointLight
        position={[12.8, 4.6, 2.4]}
        intensity={14}
        distance={16}
        color="#ffedd5"
        decay={1.4}
      />

      {/* === FLOOR (X: -10..10, Z: -9.5..9.5, grounded at y=0) === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 19]} />
        <meshStandardMaterial
          map={floorTex.map}
          bumpMap={floorTex.bumpMap}
          bumpScale={0.03}
          roughnessMap={floorTex.roughnessMap}
          roughness={0.48}
          metalness={0.05}
        />
      </mesh>
      {/* Subtle pale teal zone border strips framing the clean central stage */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -3.2]} receiveShadow>
        <planeGeometry args={[18.8, 0.16]} />
        <meshStandardMaterial color="#8eb3bc" roughness={0.46} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.9, 0.006, 2.2]} receiveShadow>
        <planeGeometry args={[0.14, 10.8]} />
        <meshStandardMaterial color="#a4c2ca" roughness={0.46} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.9, 0.006, 2.2]} receiveShadow>
        <planeGeometry args={[0.14, 10.8]} />
        <meshStandardMaterial color="#a4c2ca" roughness={0.46} />
      </mesh>

      {/* === CEILING (y = 8.0) === */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.0, 0]}>
        <planeGeometry args={[20.4, 19.4]} />
        <meshStandardMaterial map={ceilingTex} roughness={0.86} metalness={0.02} />
      </mesh>

      {/* Six rounded framed LED ceiling panel fixtures */}
      {[-5.0, 0, 5.0].map((lx) =>
        [-4.8, 3.0].map((lz) => (
          <group key={`${lx}-${lz}`} position={[lx, 7.9, lz]}>
            <RBox args={[3.35, 0.2, 1.48]} position={[0, 0, 0]}>
              <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} roughness={0.42} metalness={0.38} />
            </RBox>
            <RBox args={[2.96, 0.16, 1.16]} position={[0, -0.05, 0]} castShadow={false}>
              <meshStandardMaterial
                color="#f8fcff"
                emissive={ledEmissive}
                emissiveIntensity={dimmed || isNight ? 0.95 : 1.55}
                roughness={0.18}
              />
            </RBox>
          </group>
        )),
      )}

      {/* === BACK WALL (Z = -9.5) === */}
      <mesh position={[0, 4.0, -9.5]} receiveShadow>
        <planeGeometry args={[20, 8.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[8, 3]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      {/* Lower calm slate-sage protective wainscoting & cove baseboard */}
      <RBox args={[20, 1.98, 0.16]} position={[0, 0.99, -9.44]}>
        <NoiseMaterial kind="concrete" color="#b8ccd3" repeat={[8, 1]} roughness={0.7} />
      </RBox>
      <RBox args={[20, 0.28, 0.2]} position={[0, 0.14, -9.42]}>
        <NoiseMaterial kind="concrete" color="#5b727d" repeat={[8, 1]} roughness={0.76} />
      </RBox>
      {/* Crown trim */}
      <RBox args={[20, 0.22, 0.24]} position={[0, 7.89, -9.4]}>
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[8, 1]} roughness={0.68} />
      </RBox>
      {/* Medical Headwalls behind both beds */}
      <MedicalHeadwall position={[-5.8, 0, -9.36]} />
      <MedicalHeadwall position={[5.8, 0, -9.36]} />
      {/* Wall Handrail segments on Back Wall */}
      <WallHandrail position={[-8.6, 2.08, -9.36]} length={2.0} />
      <WallHandrail position={[0, 2.08, -9.36]} length={7.2} />
      <WallHandrail position={[8.6, 2.08, -9.36]} length={2.0} />

      {/* Back Wall Center Analog Clock & Framed Patient Care Chart */}
      <group position={[0, 6.28, -9.34]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.7, 0.7, 0.16, 24]} />
          <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.62} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <circleGeometry args={[0.6, 24]} />
          <meshStandardMaterial map={clockTex} roughness={0.34} />
        </mesh>
      </group>
      <group position={[0, 3.85, -9.36]}>
        <RBox args={[3.15, 2.42, 0.16]} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" repeat={[2, 1]} metalness={0.5} roughness={0.4} />
        </RBox>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[2.86, 2.14]} />
          <meshStandardMaterial map={chartTex} roughness={0.52} />
        </mesh>
      </group>

      {/* === FRONT/REAR WALL (Z = +9.5) — enclosed for reverse shots === */}
      <mesh position={[0, 4.0, 9.5]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[20, 8.0]} />
        <NoiseMaterial kind="stucco" color="#e4ebee" repeat={[8, 3]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      <RBox args={[20, 1.98, 0.16]} position={[0, 0.99, 9.44]}>
        <NoiseMaterial kind="concrete" color="#b8ccd3" repeat={[8, 1]} roughness={0.7} />
      </RBox>
      <RBox args={[20, 0.28, 0.2]} position={[0, 0.14, 9.42]}>
        <NoiseMaterial kind="concrete" color="#5b727d" repeat={[8, 1]} roughness={0.76} />
      </RBox>
      <WallHandrail position={[4.5, 2.08, 9.36]} length={8.6} rotationY={Math.PI} />
      <WallHandrail position={[-8.0, 2.08, 9.36]} length={2.8} rotationY={Math.PI} />

      {/* Rear Wall Scrub Sink Station & Waiting Bench */}
      <ScrubSinkStation position={[-4.8, 0, 8.75]} />
      <group position={[4.2, 0, 8.4]} rotation={[0, Math.PI, 0]}>
        {/* Rounded visitor waiting bench */}
        {[-1.55, 1.55].map((bx) => (
          <RBox key={bx} args={[0.24, 0.94, 0.96]} position={[bx, 0.47, 0]}>
            <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.62} roughness={0.35} />
          </RBox>
        ))}
        <RBox args={[3.9, 0.26, 1.12]} position={[0, 1.04, 0]}>
          <NoiseMaterial kind="fabric" color="#4e747d" repeat={[3, 1]} roughness={0.86} metalness={0} />
        </RBox>
        <RBox args={[3.9, 0.96, 0.22]} position={[0, 1.62, -0.46]} rotation={[-0.08, 0, 0]}>
          <NoiseMaterial kind="fabric" color="#4e747d" repeat={[3, 1]} roughness={0.86} metalness={0} />
        </RBox>
      </group>
      {/* Medical step trash bin beside scrub sink */}
      <group position={[-2.45, 0, 8.7]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.34, 1.24, 16]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 1]} metalness={0.72} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.14, 16]} />
          <NoiseMaterial kind="concrete" color="#475569" repeat={[1, 1]} roughness={0.6} />
        </mesh>
      </group>

      {/* === LEFT WALL (X = -10.0) WITH OBSERVATION GLASS WINDOW (Z: -1.8..+5.2, Y: 2.4..6.0) === */}
      {/* Solid wall segments surrounding window opening */}
      <mesh position={[-10.0, 4.0, -5.65]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7.7, 8.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[4, 3]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      <mesh position={[-10.0, 4.0, 7.35]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.3, 8.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[2, 3]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      <mesh position={[-10.0, 1.2, 1.7]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7.0, 2.4]} />
        <NoiseMaterial kind="concrete" color="#b8ccd3" repeat={[4, 1]} roughness={0.7} />
      </mesh>
      <mesh position={[-10.0, 7.0, 1.7]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7.0, 2.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[4, 1]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      {/* Left wall wainscoting & baseboard */}
      <RBox args={[0.16, 1.98, 19.0]} position={[-9.94, 0.99, 0]}>
        <NoiseMaterial kind="concrete" color="#b8ccd3" repeat={[8, 1]} roughness={0.7} />
      </RBox>
      <RBox args={[0.2, 0.28, 19.0]} position={[-9.92, 0.14, 0]}>
        <NoiseMaterial kind="concrete" color="#5b727d" repeat={[8, 1]} roughness={0.76} />
      </RBox>
      {/* Continuous left-wall handrail */}
      <WallHandrail position={[-9.86, 2.08, 0]} length={17.6} rotationY={Math.PI / 2} />

      {/* Observation Window Frame, Mullions, Blinds & Glass */}
      <group position={[-9.96, 4.2, 1.7]}>
        {/* Perimeter rounded aluminum frame */}
        <RBox args={[0.32, 0.22, 7.26]} position={[0, -1.84, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" repeat={[4, 1]} metalness={0.62} roughness={0.34} />
        </RBox>
        <RBox args={[0.32, 0.22, 7.26]} position={[0, 1.84, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" repeat={[4, 1]} metalness={0.62} roughness={0.34} />
        </RBox>
        <RBox args={[0.32, 3.84, 0.22]} position={[0, 0, -3.54]}>
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 2]} metalness={0.62} roughness={0.34} />
        </RBox>
        <RBox args={[0.32, 3.84, 0.22]} position={[0, 0, 3.54]}>
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 2]} metalness={0.62} roughness={0.34} />
        </RBox>
        {/* Two vertical mullions creating three observation panes */}
        {[-1.18, 1.18].map((mz) => (
          <RBox key={mz} args={[0.26, 3.68, 0.16]} position={[0, 0, mz]}>
            <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 2]} metalness={0.62} roughness={0.34} />
          </RBox>
        ))}
      {/* Translucent observation glass */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[6.96, 3.52]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.1}
            metalness={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Partially raised horizontal privacy blind slats along upper window */}
        {[1.48, 1.24, 1.0].map((by) => (
          <mesh key={by} position={[0.14, by, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 6.86, 8]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* Lit Hallway Alcove beyond Left Observation Glass */}
      <group position={[-12.4, 0, 1.7]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[4.8, 12.0]} />
          <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[3, 6]} roughness={0.58} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.0, 0]}>
          <planeGeometry args={[4.8, 12.0]} />
          <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[3, 6]} roughness={0.8} />
        </mesh>
        {/* Far hallway wall */}
        <mesh position={[-2.4, 4.0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[12.0, 8.0]} />
          <NoiseMaterial kind="stucco" color="#d4e4ee" repeat={[5, 3]} roughness={0.78} />
        </mesh>
        {/* Hallway side end walls */}
        <mesh position={[0, 4.0, -6.0]}>
          <planeGeometry args={[4.8, 8.0]} />
          <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[2, 3]} roughness={0.8} />
        </mesh>
        <mesh position={[0, 4.0, 6.0]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[4.8, 8.0]} />
          <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[2, 3]} roughness={0.8} />
        </mesh>
        {/* Hallway door silhouette & glowing ceiling strip */}
        <RBox args={[0.24, 4.6, 2.2]} position={[-2.28, 2.3, -1.6]}>
          <NoiseMaterial kind="wood" color="#8fa8b5" repeat={[1, 2]} roughness={0.6} />
        </RBox>
        <WallHandrail position={[-2.24, 2.08, 1.8]} length={6.5} rotationY={Math.PI / 2} />
        <RBox args={[0.9, 0.16, 7.2]} position={[0, 7.88, 0]} castShadow={false}>
          <meshStandardMaterial color="#f0f9ff" emissive="#bae6fd" emissiveIntensity={1.6} />
        </RBox>
      </group>

      {/* === RIGHT WALL (X = +10.0) WITH DOUBLE SWINGING DOORS (Z: +0.3..+4.5, Y: 0..5.0) === */}
      <mesh position={[10.0, 4.0, -4.6]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[9.8, 8.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[5, 3]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      <mesh position={[10.0, 4.0, 7.0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[5.0, 8.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[3, 3]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      <mesh position={[10.0, 6.5, 2.4]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.2, 3.0]} />
        <NoiseMaterial kind="stucco" color="#e8eef1" repeat={[2, 2]} bumpScale={0.04} roughness={0.82} />
      </mesh>
      {/* Right wall wainscoting & handrail segments */}
      <RBox args={[0.16, 1.98, 9.8]} position={[9.94, 0.99, -4.6]}>
        <NoiseMaterial kind="concrete" color="#b8ccd3" repeat={[5, 1]} roughness={0.7} />
      </RBox>
      <RBox args={[0.16, 1.98, 5.0]} position={[9.94, 0.99, 7.0]}>
        <NoiseMaterial kind="concrete" color="#b8ccd3" repeat={[3, 1]} roughness={0.7} />
      </RBox>
      <RBox args={[0.2, 0.28, 9.8]} position={[9.92, 0.14, -4.6]}>
        <NoiseMaterial kind="concrete" color="#5b727d" repeat={[5, 1]} roughness={0.76} />
      </RBox>
      <RBox args={[0.2, 0.28, 5.0]} position={[9.92, 0.14, 7.0]}>
        <NoiseMaterial kind="concrete" color="#5b727d" repeat={[3, 1]} roughness={0.76} />
      </RBox>
      <WallHandrail position={[9.86, 2.08, -4.8]} length={8.6} rotationY={-Math.PI / 2} />
      <WallHandrail position={[9.86, 2.08, 7.0]} length={4.2} rotationY={-Math.PI / 2} />

      {/* Hand sanitizer dispenser beside double doors */}
      <RBox args={[0.24, 0.56, 0.34]} position={[9.8, 3.12, -0.35]}>
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} roughness={0.42} />
      </RBox>
      <RBox args={[0.18, 0.18, 0.18]} position={[9.72, 3.12, -0.35]} castShadow={false}>
        <meshStandardMaterial color="#38bdf8" roughness={0.28} />
      </RBox>

      {/* Double Swinging Doors Frame & Lit Header */}
      <group position={[9.94, 0, 2.4]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox args={[0.28, 5.16, 0.38]} position={[-2.14, 2.58, 0]}>
          <NoiseMaterial kind="metal" color="#475569" repeat={[1, 3]} metalness={0.62} roughness={0.35} />
        </RBox>
        <RBox args={[0.28, 5.16, 0.38]} position={[2.14, 2.58, 0]}>
          <NoiseMaterial kind="metal" color="#475569" repeat={[1, 3]} metalness={0.62} roughness={0.35} />
        </RBox>
        <RBox args={[4.56, 0.3, 0.4]} position={[0, 5.04, 0]}>
          <NoiseMaterial kind="metal" color="#475569" repeat={[2, 1]} metalness={0.62} roughness={0.35} />
        </RBox>
        {/* Illuminated Header Sign above Double Doors */}
        <RBox args={[3.15, 0.86, 0.28]} position={[0, 5.82, 0.08]}>
          <NoiseMaterial kind="metal" color="#334155" repeat={[2, 1]} metalness={0.65} roughness={0.32} />
        </RBox>
        <mesh position={[0, 5.82, 0.23]}>
          <planeGeometry args={[2.86, 0.68]} />
          <meshStandardMaterial
            map={doorHeaderTex}
            emissiveMap={doorHeaderTex}
            emissive="#ffffff"
            emissiveIntensity={isAlert ? 1.1 : 1.45}
            roughness={0.2}
          />
        </mesh>
        {/* Swinging door leaves */}
        <SwingingDoorLeaf hingePos={[-2.0, 0, 0]} side={1} openAngle={doorAngle} />
        <SwingingDoorLeaf hingePos={[2.0, 0, 0]} side={-1} openAngle={doorAngle} />
      </group>

      {/* Lit Hallway Vestibule behind Double Doors */}
      <group position={[12.3, 0, 2.4]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[4.6, 8.0]} />
          <NoiseMaterial kind="concrete" color="#d4dce2" repeat={[3, 4]} roughness={0.58} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.0, 0]}>
          <planeGeometry args={[4.6, 8.0]} />
          <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[3, 4]} roughness={0.8} />
        </mesh>
        <mesh position={[2.3, 4.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[8.0, 8.0]} />
          <NoiseMaterial kind="stucco" color="#e6dfd5" repeat={[4, 3]} roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.0, -4.0]}>
          <planeGeometry args={[4.6, 8.0]} />
          <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[2, 3]} roughness={0.8} />
        </mesh>
        <mesh position={[0, 4.0, 4.0]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[4.6, 8.0]} />
          <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[2, 3]} roughness={0.8} />
        </mesh>
        <RBox args={[1.6, 0.16, 4.2]} position={[0, 7.88, 0]} castShadow={false}>
          <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={1.55} />
        </RBox>
      </group>

      {/* === HOSPITAL FURNITURE & MEDICAL EQUIPMENT (clear center stage!) === */}
      {/* Hospital Bed 1 (Back-Left) */}
      <HospitalBed
        position={[-5.8, 0, -6.0]}
        blanketColor="#4e8ea0"
        sideRailDownRight
      />
      <BedsideNightstand position={[-8.25, 0, -8.25]} />
      <IVDripStand position={[-8.05, 0, -5.6]} bagColor="#bae6fd" rotationY={0.4} />
      <HeartRateMonitorCart
        position={[-3.55, 0, -6.5]}
        rotationY={0.38}
        screenTex={monitorLeftTex}
        glowColor="#34d399"
      />
      <OverbedTrayTable position={[-4.0, 0, -4.6]} rotationY={0} />
      <VisitorChair position={[-8.1, 0, -2.1]} rotationY={2.55} fabricColor="#4e747d" />
      <CurvedPrivacyCurtain position={[-2.85, 6.35, -6.1]} mirrorX curtainColor="#7eb0b4" />

      {/* Hospital Bed 2 (Back-Right) */}
      <HospitalBed
        position={[5.8, 0, -6.0]}
        blanketColor="#5b7fa6"
        sideRailDownLeft
      />
      <BedsideNightstand position={[8.25, 0, -8.25]} />
      <IVDripStand position={[8.05, 0, -5.6]} bagColor="#a5f3fc" rotationY={-0.6} />
      <HeartRateMonitorCart
        position={[3.55, 0, -6.5]}
        rotationY={-0.38}
        screenTex={monitorRightTex}
        glowColor={isAlert ? '#fb7185' : '#22d3ee'}
      />
      <VisitorChair position={[8.0, 0, -2.0]} rotationY={-2.62} fabricColor="#516c80" />
      <CurvedPrivacyCurtain position={[2.85, 6.35, -6.1]} curtainColor="#7aa6ba" />

      {/* Medical Supply Cabinet (Right Wall Front-Right) */}
      <MedicalSupplyCabinet position={[9.32, 0, 7.0]} rotationY={-Math.PI / 2} />

      {/* Rolling Crash / Utility Cart & Potted Plant (Left Wall Front-Left) */}
      <CrashCart position={[-8.95, 0, 7.2]} rotationY={Math.PI / 2} />
      <WardPlant position={[-8.55, 0, 4.95]} />
    </group>
  );
};

export default HospitalWard;
