import React, {useMemo, useRef, useLayoutEffect} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

// ───────────────────────────── DETERMINISTIC RNG ─────────────────────────────

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────────────────────────── CANVAS TEXTURES ─────────────────────────────

function createStrawTexture(): {map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Rich golden base
  ctx.fillStyle = '#d49a1e';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(42071);
  const palette = ['#facc15', '#eab308', '#ca8a04', '#fde047', '#b45309', '#f59e0b', '#fef08a'];

  // Layered crisscrossing straw strokes
  const strokeCount = 1600;
  for (let i = 0; i < strokeCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 26 + rand() * 58;
    const angle = (rand() - 0.5) * 1.1 + (i % 3 === 0 ? 0.45 : -0.35);
    const width = 1.6 + rand() * 3.0;
    const col = palette[Math.floor(rand() * palette.length)];

    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
    ctx.lineTo(x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
    ctx.stroke();

    // Wrap horizontally/vertically for seamless feel
    if (x < 60 || x > size - 60) {
      const ox = x < 60 ? size : -size;
      ctx.beginPath();
      ctx.moveTo(x + ox - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
      ctx.lineTo(x + ox + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
      ctx.stroke();
    }

    const lum = Math.floor(110 + rand() * 140);
    bCtx.strokeStyle = `rgb(${lum},${lum},${lum})`;
    bCtx.lineWidth = width + 0.8;
    bCtx.lineCap = 'round';
    bCtx.beginPath();
    bCtx.moveTo(x - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
    bCtx.lineTo(x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  bumpMap.needsUpdate = true;

  return {map, bumpMap};
}

function createBasaltLavaTextures(
  crackCount: number,
  lavaColor: string,
): {map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = size;
  emCanvas.height = size;
  const eCtx = emCanvas.getContext('2d')!;

  // Dark basalt base
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(99173 + crackCount * 17);

  // Subtle rock mottling
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 18;
    const shade = 20 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgba(${shade + 4},${shade + 2},${shade},0.45)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const cx = size * 0.5;
  const cy = size * 0.5;

  // Radial jagged magma fissures + branches
  const cracks = Math.max(6, Math.min(28, crackCount));
  for (let c = 0; c < cracks; c++) {
    let angle = (c / cracks) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    let x = cx + Math.cos(angle) * (10 + rand() * 22);
    let y = cy + Math.sin(angle) * (10 + rand() * 22);

    const drawSegment = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      // Dark scorched border on color map
      ctx.strokeStyle = '#0c0a09';
      ctx.lineWidth = w + 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      // Soft magma glow halo on emissive map
      eCtx.strokeStyle = lavaColor;
      eCtx.lineWidth = w + 7;
      eCtx.lineCap = 'round';
      eCtx.globalAlpha = 0.45;
      eCtx.beginPath();
      eCtx.moveTo(x0, y0);
      eCtx.lineTo(x1, y1);
      eCtx.stroke();

      // Hot core on both maps
      eCtx.globalAlpha = 1.0;
      eCtx.strokeStyle = '#fef08a';
      eCtx.lineWidth = Math.max(1.5, w * 0.52);
      eCtx.beginPath();
      eCtx.moveTo(x0, y0);
      eCtx.lineTo(x1, y1);
      eCtx.stroke();

      ctx.strokeStyle = lavaColor;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };

    const steps = 6 + Math.floor(rand() * 4);
    for (let s = 0; s < steps; s++) {
      const stepLen = 22 + rand() * 24;
      angle += (rand() - 0.5) * 0.55;
      const nx = x + Math.cos(angle) * stepLen;
      const ny = y + Math.sin(angle) * stepLen;
      const width = Math.max(2, (1 - s / steps) * 8.5);
      drawSegment(x, y, nx, ny, width);

      // Secondary fork
      if (s >= 1 && s <= steps - 2 && rand() > 0.45) {
        let bAngle = angle + (rand() > 0.5 ? 0.65 : -0.65) + (rand() - 0.5) * 0.25;
        let bx = nx;
        let by = ny;
        for (let b = 0; b < 3; b++) {
          const bLen = 14 + rand() * 18;
          bAngle += (rand() - 0.5) * 0.45;
          const nbx = bx + Math.cos(bAngle) * bLen;
          const nby = by + Math.sin(bAngle) * bLen;
          drawSegment(bx, by, nbx, nby, Math.max(1.5, width * 0.55));
          bx = nbx;
          by = nby;
        }
      }
      x = nx;
      y = ny;
    }
  }

  // Hot center pool
  const grad = eCtx.createRadialGradient(cx, cy, 4, cx, cy, 38);
  grad.addColorStop(0, '#fef9c3');
  grad.addColorStop(0.45, lavaColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  eCtx.fillStyle = grad;
  eCtx.beginPath();
  eCtx.arc(cx, cy, 38, 0, Math.PI * 2);
  eCtx.fill();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.needsUpdate = true;

  return {map, emissiveMap};
}

function inferTierColor(line: string, fallback: string): string {
  const upper = line.toUpperCase();
  if (upper.includes('GOLD') || upper.includes('YELLOW') || upper.includes('SUN')) return '#facc15';
  if (upper.includes('GREEN') || upper.includes('SIGHT') || upper.includes('EMERALD')) return '#4ade80';
  if (upper.includes('RED') || upper.includes('FLAME') || upper.includes('CRIMSON') || upper.includes('FIRE'))
    return '#ef4444';
  if (upper.includes('BLUE') || upper.includes('ICE') || upper.includes('CYAN') || upper.includes('WATER'))
    return '#38bdf8';
  if (upper.includes('PURPLE') || upper.includes('SHADOW') || upper.includes('VOID') || upper.includes('VIOLET'))
    return '#a855f7';
  if (upper.includes('ORANGE') || upper.includes('LAVA') || upper.includes('EMBER')) return '#f97316';
  if (upper.includes('WHITE') || upper.includes('LIGHT')) return '#f8fafc';
  return fallback;
}

function createChalkboardTexture(
  title: string,
  lines: string[],
  accentColor: string,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 576;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep slate chalkboard background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#142622');
  bg.addColorStop(0.5, '#19322c');
  bg.addColorStop(1, '#10201c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle chalk dust smudge texture
  const rand = mulberry32(title.length * 1013 + lines.length * 313);
  for (let i = 0; i < 45; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 40 + rand() * 120;
    const dust = ctx.createRadialGradient(x, y, 4, x, y, r);
    dust.addColorStop(0, 'rgba(255,255,255,0.04)');
    dust.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = dust;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chalk outer border
  ctx.strokeStyle = 'rgba(241,245,249,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  // Title
  ctx.fillStyle = '#fef9c3';
  ctx.font = 'bold 62px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), w * 0.5, 94);

  // Underline accent
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(180, 140);
  ctx.lineTo(w - 180, 140);
  ctx.stroke();

  // Left-side glowing eye emblem diagram
  const ex = 215;
  const ey = 355;
  ctx.save();
  // Outer orbital dashed ring
  ctx.strokeStyle = 'rgba(248,250,252,0.4)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.arc(ex, ey, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Eye sclera almond
  ctx.fillStyle = 'rgba(248,250,252,0.12)';
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(ex - 115, ey);
  ctx.quadraticCurveTo(ex, ey - 96, ex + 115, ey);
  ctx.quadraticCurveTo(ex, ey + 96, ex - 115, ey);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing iris
  const irisGrad = ctx.createRadialGradient(ex, ey, 8, ex, ey, 56);
  irisGrad.addColorStop(0, '#ffffff');
  irisGrad.addColorStop(0.32, accentColor);
  irisGrad.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(ex, ey, 54, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(ex, ey, 54, 0, Math.PI * 2);
  ctx.stroke();

  // Pupil + highlight
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(ex, ey, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex - 12, ey - 14, 9, 0, Math.PI * 2);
  ctx.fill();

  // Small caption under eye
  ctx.fillStyle = 'rgba(226,232,240,0.75)';
  ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SIGIL TIER', ex, ey + 150);
  ctx.restore();

  // Right-side power tier rows
  const displayLines = lines.length > 0 ? lines.slice(0, 5) : ['GOLD: COMMAND', 'GREEN: SIGHT', 'RED: FLAME'];
  const rowStartY = 235;
  const rowGap = displayLines.length > 3 ? 72 : 98;

  displayLines.forEach((line, idx) => {
    const ry = rowStartY + idx * rowGap;
    const tierCol = inferTierColor(line, accentColor);

    // Connector line from emblem
    ctx.strokeStyle = tierCol;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(335, ey + (idx - (displayLines.length - 1) * 0.5) * 18);
    ctx.lineTo(390, ry);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Tier pill background
    ctx.fillStyle = 'rgba(15,23,42,0.45)';
    ctx.strokeStyle = tierCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(390, ry - 32, 570, 64, 14);
    ctx.fill();
    ctx.stroke();

    // Glowing eye dot swatch
    ctx.fillStyle = tierCol;
    ctx.beginPath();
    ctx.arc(432, ry, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(432, ry, 7, 0, Math.PI * 2);
    ctx.fill();

    // Tier label text
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(line.toUpperCase(), 468, ry + 1);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = IS_FAST_RENDER ? 1 : 4;
  tex.needsUpdate = true;
  return tex;
}

function createAwningTexture(accentColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const stripes = 8;
  const sw = size / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? accentColor : '#fef3c7';
    ctx.fillRect(i * sw, 0, sw, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSignTexture(title: string, accentColor: string): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#271a0c';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#fef9c3';
  ctx.font = 'bold 68px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), w * 0.5, h * 0.5 + 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ───────────────────────────── 1. GLOWING NEEDLE ─────────────────────────────

export interface GlowingNeedleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

/** Oversized gleaming silver needle with oval eye and subtle emissive glow halo */
export const GlowingNeedle: React.FC<GlowingNeedleProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#fef08a',
}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.14) * 0.16;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Tapered metallic needle shaft */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.012, 2.1, 14]} />
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.94}
          roughness={0.14}
          emissive={color}
          emissiveIntensity={0.28 * pulse}
        />
      </mesh>
      {/* Needle upper shoulder */}
      <mesh position={[0, 2.22, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.075, 0.28, 14]} />
        <meshStandardMaterial
          color="#f1f5f9"
          metalness={0.94}
          roughness={0.12}
          emissive={color}
          emissiveIntensity={0.35 * pulse}
        />
      </mesh>
      {/* Needle oval eye loop */}
      <mesh position={[0, 2.52, 0]} scale={[0.72, 1.38, 0.72]} castShadow>
        <torusGeometry args={[0.13, 0.04, 10, 20]} />
        <meshStandardMaterial
          color="#f8fafc"
          metalness={0.95}
          roughness={0.12}
          emissive={color}
          emissiveIntensity={0.85 * pulse}
        />
      </mesh>
      {/* Gleaming aura ring & sparkle */}
      <mesh position={[0, 2.52, 0]} rotation={[0, frame * 0.04, 0]}>
        <torusGeometry args={[0.38, 0.025, 8, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.6 * pulse}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 2.52, 0]} scale={pulse * 0.22}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={color}
          emissiveIntensity={3.0}
          transparent
          opacity={0.78}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

// ───────────────────────────── 2. HERO HAYSTACK ─────────────────────────────

export interface HeroHaystackProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  strawCount?: number;
  showNeedle?: boolean;
}

/**
 * Towering golden haystack mound covered in instanced 3D golden straw blades,
 * straw-littered base apron, drifting air straws, and optional gleaming needle reveal.
 */
export const HeroHaystack: React.FC<HeroHaystackProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  strawCount = 900,
  showNeedle = false,
}) => {
  const frame = useCurrentFrame();
  const effectiveCount = IS_FAST_RENDER
    ? Math.min(strawCount, 350)
    : Math.max(200, Math.min(strawCount, 1400));

  const moundRadius = 5.2;
  const moundHeight = 5.8;

  // Sculpted parabolic mound lathe geometry
  const moundGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = IS_FAST_RENDER ? 14 : 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = base, 1 = peak
      const y = t * moundHeight;
      // Wide rounded dome profile with slight organic shoulder bulge
      const profile = Math.pow(1 - t, 0.62) * (1 + Math.sin(t * Math.PI) * 0.14);
      const r = Math.max(0.08, profile * moundRadius);
      pts.push(new THREE.Vector2(r, y));
    }
    const geo = new THREE.LatheGeometry(pts, IS_FAST_RENDER ? 20 : 32);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const strawTex = useMemo(() => createStrawTexture(), []);
  const bladeGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.09, 0.85, 0.035);
    geo.translate(0, 0.35, 0);
    return geo;
  }, []);

  // Deterministic straw blade transforms across the mound surface + apron
  const bladeRef = useRef<THREE.InstancedMesh>(null);
  const {bladeMatrices, bladeColors} = useMemo(() => {
    const rand = mulberry32(13379);
    const mats: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    const palette = [
      new THREE.Color('#fde047'),
      new THREE.Color('#facc15'),
      new THREE.Color('#eab308'),
      new THREE.Color('#f59e0b'),
      new THREE.Color('#d97706'),
      new THREE.Color('#fef08a'),
    ];
    const dummy = new THREE.Object3D();

    const surfaceCount = Math.floor(effectiveCount * 0.78);
    const apronCount = effectiveCount - surfaceCount;

    for (let i = 0; i < surfaceCount; i++) {
      // Favor middle-to-upper bands so silhouette bristles with golden straw
      const t = Math.pow(rand(), 0.78) * 0.96;
      const theta = rand() * Math.PI * 2;
      const y = t * moundHeight;
      const r = Math.max(0.15, Math.pow(1 - t, 0.62) * (1 + Math.sin(t * Math.PI) * 0.14) * moundRadius);

      const x = Math.cos(theta) * (r - 0.12);
      const z = Math.sin(theta) * (r - 0.12);

      dummy.position.set(x, y, z);
      // Point mostly outward & slightly downward like piled hay
      const tiltOut = 0.55 + rand() * 1.1;
      dummy.rotation.set(
        Math.sin(theta) * tiltOut + (rand() - 0.5) * 0.65,
        theta + (rand() - 0.5) * 1.2,
        -Math.cos(theta) * tiltOut + (rand() - 0.5) * 0.65,
      );
      const s = 0.7 + rand() * 1.05;
      dummy.scale.set(s * 0.9, s * (0.9 + rand() * 0.6), s);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
      cols.push(palette[Math.floor(rand() * palette.length)].clone());
    }

    // Scattered straw-littered base apron around the mound
    for (let i = 0; i < apronCount; i++) {
      const theta = rand() * Math.PI * 2;
      const r = moundRadius * (0.92 + rand() * 0.42);
      dummy.position.set(Math.cos(theta) * r, 0.05 + rand() * 0.08, Math.sin(theta) * r);
      dummy.rotation.set(
        Math.PI * 0.45 + (rand() - 0.5) * 0.3,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.35,
      );
      const s = 0.8 + rand() * 1.25;
      dummy.scale.set(s * 1.1, s * 1.25, s);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
      cols.push(palette[Math.floor(rand() * palette.length)].clone());
    }

    return {bladeMatrices: mats, bladeColors: cols};
  }, [effectiveCount]);

  useLayoutEffect(() => {
    const mesh = bladeRef.current;
    if (!mesh) return;
    for (let i = 0; i < bladeMatrices.length; i++) {
      mesh.setMatrixAt(i, bladeMatrices[i]);
      mesh.setColorAt(i, bladeColors[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bladeMatrices, bladeColors]);

  // Deterministic drifting loose straws in the air
  const driftingStraws = useMemo(() => {
    const rand = mulberry32(77312);
    const count = IS_FAST_RENDER ? 14 : 28;
    return Array.from({length: count}, (_, i) => ({
      id: i,
      angle: rand() * Math.PI * 2,
      radius: 2.2 + rand() * 4.4,
      baseY: 0.9 + rand() * 5.6,
      speed: 0.015 + rand() * 0.025,
      phase: rand() * Math.PI * 2,
      len: 0.55 + rand() * 0.45,
      color: i % 2 === 0 ? '#fde047' : '#f59e0b',
    }));
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Straw-littered golden ground apron */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[moundRadius * 1.26, moundRadius * 1.38, 0.12, IS_FAST_RENDER ? 20 : 32]} />
        <meshStandardMaterial
          color="#eab308"
          map={strawTex.map}
          bumpMap={IS_FAST_RENDER ? undefined : strawTex.bumpMap}
          bumpScale={0.18}
          roughness={0.95}
          metalness={0.0}
        />
      </mesh>

      {/* Main sculpted towering golden haystack dome */}
      <mesh geometry={moundGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#facc15"
          map={strawTex.map}
          bumpMap={IS_FAST_RENDER ? undefined : strawTex.bumpMap}
          bumpScale={0.32}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Lower shoulder hay clumps for irregular sculpted silhouette */}
      {[0, 1.3, 2.5, 3.8, 5.1].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 3.1, 1.25 + (i % 2) * 0.45, Math.sin(ang) * 3.1]}
          scale={[1.8, 1.05, 1.65]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1.0, 1]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#eab308' : '#f59e0b'}
            map={strawTex.map}
            roughness={0.94}
          />
        </mesh>
      ))}

      {/* Instanced 3D golden straw blades bristling across the mound + apron */}
      <instancedMesh
        ref={bladeRef}
        args={[bladeGeo, undefined, bladeMatrices.length]}
        castShadow={!IS_FAST_RENDER}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.86} metalness={0.02} />
      </instancedMesh>

      {/* Drifting loose straws floating in the breeze */}
      {driftingStraws.map((s) => {
        const a = s.angle + frame * s.speed * 0.35;
        const y = s.baseY + Math.sin(frame * 0.05 + s.phase) * 0.55;
        const x = Math.cos(a) * s.radius;
        const z = Math.sin(a) * s.radius;
        return (
          <mesh
            key={s.id}
            position={[x, y, z]}
            rotation={[frame * 0.03 + s.phase, a, frame * 0.02 + s.phase * 0.7]}
          >
            <boxGeometry args={[0.06, s.len, 0.03]} />
            <meshStandardMaterial color={s.color} roughness={0.85} />
          </mesh>
        );
      })}

      {/* Optional gleaming needle reveal sticking out of the peak/side */}
      {showNeedle && (
        <GlowingNeedle
          position={[0.65, moundHeight * 0.86, 0.55]}
          rotation={[0.28, 0.4, -0.35]}
          scale={1.35}
          color="#fef08a"
        />
      )}
    </group>
  );
};

// ───────────────────────────── 3. LAVA CRACK GROUND ─────────────────────────────

export interface LavaCrackGroundProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  radius?: number;
  crackCount?: number;
  lavaColor?: string;
}

/**
 * Cracked dark basalt terrain slab overlaid with glowing molten magma fissure veins
 * and 3 smoking volcanic vents.
 */
export const LavaCrackGround: React.FC<LavaCrackGroundProps> = ({
  position = [0, 0.03, 0],
  rotation = [0, 0, 0],
  scale = 1,
  radius = 16,
  crackCount = 14,
  lavaColor = '#ff5500',
}) => {
  const frame = useCurrentFrame();
  const pulse = 1.85 + Math.sin(frame * 0.1) * 0.45;
  const lavaTex = useMemo(() => createBasaltLavaTextures(crackCount, lavaColor), [crackCount, lavaColor]);

  // Deterministic raised fissure veins and volcanic vents
  const {fissures, vents} = useMemo(() => {
    const rand = mulberry32(55821 + crackCount * 29);
    const fissureList = Array.from({length: Math.max(6, Math.min(20, crackCount))}, (_, i) => {
      const angle = (i / Math.max(6, Math.min(20, crackCount))) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const len = radius * (0.45 + rand() * 0.46);
      const midR = len * 0.48;
      return {
        id: i,
        x: Math.cos(angle) * midR,
        z: Math.sin(angle) * midR,
        rotY: -angle,
        length: len,
        width: 0.22 + rand() * 0.26,
      };
    });

    const ventList = [0.6, 2.75, 4.9].map((ang, i) => {
      const dist = radius * (0.42 + i * 0.11);
      return {
        id: i,
        x: Math.cos(ang) * dist,
        z: Math.sin(ang) * dist,
        height: 1.2 + (i === 1 ? 0.6 : 0),
        baseR: 1.15 + (i === 1 ? 0.35 : 0),
      };
    });

    return {fissures: fissureList, vents: ventList};
  }, [crackCount, radius]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main cracked basalt terrain disc */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius * 1.04, 0.24, IS_FAST_RENDER ? 24 : 40]} />
        <meshStandardMaterial
          map={lavaTex.map}
          emissiveMap={lavaTex.emissiveMap}
          emissive={lavaColor}
          emissiveIntensity={pulse}
          roughness={0.86}
          metalness={0.12}
        />
      </mesh>

      {/* Central molten crater glow pool */}
      <mesh position={[0, 0.135, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
        <circleGeometry args={[Math.min(2.4, radius * 0.16), 24]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive={lavaColor}
          emissiveIntensity={pulse * 1.35}
          toneMapped={false}
        />
      </mesh>

      {/* Glowing geometric magma vein ribbons flush across the slab */}
      {fissures.map((f) => (
        <mesh
          key={f.id}
          position={[f.x, 0.13, f.z]}
          rotation={[0, f.rotY, 0]}
        >
          <boxGeometry args={[f.length, 0.04, f.width]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive={lavaColor}
            emissiveIntensity={pulse * 1.15}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 3 Smoking volcanic vents */}
      {vents.map((v) => (
        <group key={v.id} position={[v.x, 0.08, v.z]}>
          <mesh position={[0, v.height * 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[v.baseR * 0.42, v.baseR, v.height, 10]} />
            <NoiseMaterial kind="asphalt" color="#1c1917" roughness={0.92} metalness={0.08} />
          </mesh>
          {/* Molten vent crater */}
          <mesh position={[0, v.height + 0.01, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[v.baseR * 0.36, 12]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive={lavaColor}
              emissiveIntensity={pulse * 1.45}
              toneMapped={false}
            />
          </mesh>
          {/* Deterministic rising smoke puffs */}
          {[0, 1, 2].map((p) => {
            const cycle = ((frame * 0.018 + p * 0.33 + v.id * 0.21) % 1);
            const py = v.height + 0.4 + cycle * 3.8;
            const px = Math.sin(frame * 0.04 + p * 2.1 + v.id) * (0.25 + cycle * 0.55);
            const sc = 0.35 + cycle * 0.95;
            return (
              <mesh key={p} position={[px, py, 0]} scale={sc}>
                <dodecahedronGeometry args={[0.75, 0]} />
                <meshStandardMaterial
                  color="#292524"
                  transparent
                  opacity={Math.max(0.05, (1 - cycle) * 0.55)}
                  roughness={1}
                />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

// ───────────────────────────── 4. LORE CHALKBOARD ─────────────────────────────

export interface LoreChalkboardProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  title?: string;
  lines?: string[];
  accentColor?: string;
  width?: number;
  height?: number;
}

/** Crisp canvas-textured classroom/lore board with framed wood border and eye emblem diagram */
export const LoreChalkboard: React.FC<LoreChalkboardProps> = ({
  position = [0, 3.2, -6],
  rotation = [0, 0, 0],
  scale = 1,
  title = 'EYE POWERS',
  lines = ['GOLD: COMMAND', 'GREEN: SIGHT', 'RED: FLAME'],
  accentColor = '#4ade80',
  width = 6.4,
  height = 3.6,
}) => {
  const linesKey = lines.join('|');
  const tex = useMemo(
    () => createChalkboardTexture(title, lines, accentColor),
    [title, linesKey, accentColor],
  );

  const frameThick = 0.24;
  const frameDepth = 0.28;
  const frameHGeo = useMemo(
    () => new RoundedBoxGeometry(width + frameThick * 2, frameThick, frameDepth, FAST_PROP_SEGMENTS, 0.06),
    [width],
  );
  const frameVGeo = useMemo(
    () => new RoundedBoxGeometry(frameThick, height + frameThick, frameDepth, FAST_PROP_SEGMENTS, 0.06),
    [height],
  );
  const trayGeo = useMemo(
    () => new RoundedBoxGeometry(width + 0.2, 0.14, 0.42, FAST_PROP_SEGMENTS, 0.04),
    [width],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Slate board backing */}
      <mesh position={[0, 0, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.12]} />
        <meshStandardMaterial color="#0f1f1b" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Crisp canvas lore face */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[width - 0.08, height - 0.08]} />
        <meshStandardMaterial
          map={tex}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={0.28}
          roughness={0.78}
          metalness={0.02}
        />
      </mesh>
      {/* Wooden frame */}
      <mesh geometry={frameHGeo} position={[0, height * 0.5 + frameThick * 0.5, 0.02]} castShadow>
        <NoiseMaterial kind="wood" color="#78350f" roughness={0.68} metalness={0.05} />
      </mesh>
      <mesh geometry={frameHGeo} position={[0, -height * 0.5 - frameThick * 0.5, 0.02]} castShadow>
        <NoiseMaterial kind="wood" color="#78350f" roughness={0.68} metalness={0.05} />
      </mesh>
      <mesh geometry={frameVGeo} position={[-width * 0.5 - frameThick * 0.5, 0, 0.02]} castShadow>
        <NoiseMaterial kind="wood" color="#78350f" roughness={0.68} metalness={0.05} />
      </mesh>
      <mesh geometry={frameVGeo} position={[width * 0.5 + frameThick * 0.5, 0, 0.02]} castShadow>
        <NoiseMaterial kind="wood" color="#78350f" roughness={0.68} metalness={0.05} />
      </mesh>
      {/* Chalk tray + sticks + eraser */}
      <mesh geometry={trayGeo} position={[0, -height * 0.5 - frameThick * 0.65, 0.16]} castShadow>
        <NoiseMaterial kind="wood" color="#92400e" roughness={0.65} metalness={0.05} />
      </mesh>
      {['#f8fafc', '#facc15', accentColor].map((c, i) => (
        <mesh key={i} position={[-1.4 + i * 0.55, -height * 0.5 - frameThick * 0.3, 0.2]} rotation={[0, 0, Math.PI * 0.5]}>
          <cylinderGeometry args={[0.04, 0.04, 0.36, 8]} />
          <meshStandardMaterial color={c} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[1.4, -height * 0.5 - frameThick * 0.24, 0.2]}>
        <boxGeometry args={[0.52, 0.14, 0.22]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
    </group>
  );
};

// ───────────────────────────── 5. GIANT SPOON ─────────────────────────────

export interface GiantSpoonProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

/** Oversized gleaming metallic spoon hero prop */
export const GiantSpoon: React.FC<GiantSpoonProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#cbd5e1',
}) => {
  const handleGeo = useMemo(
    () => new RoundedBoxGeometry(0.28, 3.3, 0.12, FAST_PROP_SEGMENTS, 0.05),
    [],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Contoured thick handle */}
      <mesh geometry={handleGeo} position={[0, 1.75, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Handle rounded pommel cap */}
      <mesh position={[0, 0.16, 0]} scale={[1.25, 0.9, 0.65]} castShadow>
        <sphereGeometry args={[0.18, 16, 14]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Tapered neck */}
      <mesh position={[0, 3.55, 0.06]} rotation={[0.18, 0, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.14, 0.55, 12]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Deep oval spoon bowl */}
      <group position={[0, 4.45, 0.12]} rotation={[0.12, 0, 0]}>
        <mesh scale={[0.92, 1.32, 0.42]} castShadow receiveShadow>
          <sphereGeometry args={[0.88, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial
            color={color}
            metalness={0.92}
            roughness={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};

// ───────────────────────────── 6. PITCHFORK PROP ─────────────────────────────

export interface PitchforkPropProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

/** Rustic wooden-handled hay pitchfork with forged iron collar and 4 tapered tines */
export const PitchforkProp: React.FC<PitchforkPropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#64748b',
}) => {
  const barGeo = useMemo(
    () => new RoundedBoxGeometry(1.15, 0.12, 0.1, FAST_PROP_SEGMENTS, 0.04),
    [],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Long wooden shaft */}
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.085, 3.7, 12]} />
        <NoiseMaterial kind="wood" color="#92400e" roughness={0.78} metalness={0.04} />
      </mesh>
      {/* Forged iron ferrule collar */}
      <mesh position={[0, 3.68, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.095, 0.34, 12]} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Crossbar */}
      <mesh geometry={barGeo} position={[0, 3.92, 0]} castShadow>
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.28} />
      </mesh>
      {/* 4 sharp curved steel tines */}
      {[-0.48, -0.16, 0.16, 0.48].map((tx, i) => (
        <mesh key={i} position={[tx, 4.48, 0.05]} rotation={[0.08, 0, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.042, 1.12, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

// ───────────────────────────── 7. SIMPLE PIANO ─────────────────────────────

export interface SimplePianoProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

/** Stylized upright piano with rounded glossy cabinet, white/black keys, sheet music & bench */
export const SimplePiano: React.FC<SimplePianoProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#18181b',
}) => {
  const bodyGeo = useMemo(
    () => new RoundedBoxGeometry(3.8, 2.75, 1.45, FAST_PROP_SEGMENTS, 0.1),
    [],
  );
  const keyBedGeo = useMemo(
    () => new RoundedBoxGeometry(3.65, 0.34, 0.85, FAST_PROP_SEGMENTS, 0.06),
    [],
  );
  const lidGeo = useMemo(
    () => new RoundedBoxGeometry(3.96, 0.14, 1.6, FAST_PROP_SEGMENTS, 0.05),
    [],
  );
  const benchSeatGeo = useMemo(
    () => new RoundedBoxGeometry(1.9, 0.18, 0.72, FAST_PROP_SEGMENTS, 0.05),
    [],
  );

  const whiteKeys = useMemo(() => Array.from({length: 14}, (_, i) => -1.56 + i * 0.24), []);
  const blackKeys = useMemo(
    () =>
      whiteKeys
        .slice(0, -1)
        .filter((_, i) => i % 7 !== 2 && i % 7 !== 6)
        .map((kx) => kx + 0.12),
    [whiteKeys],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main upright cabinet */}
      <mesh geometry={bodyGeo} position={[0, 1.375, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.26} metalness={0.18} />
      </mesh>
      {/* Top glossy lid */}
      <mesh geometry={lidGeo} position={[0, 2.8, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.22} />
      </mesh>
      {/* Keybed ledge */}
      <mesh geometry={keyBedGeo} position={[0, 1.38, 0.82]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.16} />
      </mesh>
      {/* Front legs */}
      {[-1.55, 1.55].map((lx) => (
        <mesh key={lx} position={[lx, 0.62, 1.05]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 1.24, 10]} />
          <meshStandardMaterial color={color} roughness={0.28} metalness={0.18} />
        </mesh>
      ))}
      {/* Gold foot pedals */}
      {[-0.36, 0, 0.36].map((px) => (
        <mesh key={px} position={[px, 0.16, 0.78]}>
          <boxGeometry args={[0.14, 0.07, 0.28]} />
          <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.22} />
        </mesh>
      ))}
      {/* White keys */}
      {whiteKeys.map((kx, i) => (
        <mesh key={`w-${i}`} position={[kx, 1.57, 0.9]}>
          <boxGeometry args={[0.21, 0.08, 0.62]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} />
        </mesh>
      ))}
      {/* Black keys */}
      {blackKeys.map((kx, i) => (
        <mesh key={`b-${i}`} position={[kx, 1.63, 0.76]}>
          <boxGeometry args={[0.13, 0.09, 0.38]} />
          <meshStandardMaterial color="#090d16" roughness={0.35} />
        </mesh>
      ))}
      {/* Sheet music stand */}
      <mesh position={[0, 2.02, 0.76]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[1.35, 0.52, 0.05]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      {/* Matching piano bench */}
      <group position={[0, 0, 1.85]}>
        <mesh geometry={benchSeatGeo} position={[0, 0.95, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#27272a" roughness={0.42} metalness={0.1} />
        </mesh>
        {[-0.78, 0.78].map((bx) =>
          [-0.24, 0.24].map((bz) => (
            <mesh key={`${bx}-${bz}`} position={[bx, 0.45, bz]} castShadow>
              <cylinderGeometry args={[0.06, 0.05, 0.9, 8]} />
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.18} />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
};

// ───────────────────────────── 8. SHOP STALL ─────────────────────────────

export interface ShopStallProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  title?: string;
  accentColor?: string;
}

/** Wooden market stall with striped awning, crisp canvas signboard, lanterns & mini hay bales */
export const ShopStall: React.FC<ShopStallProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  title = 'HAY SHOP',
  accentColor = '#f59e0b',
}) => {
  const awningTex = useMemo(() => createAwningTexture(accentColor), [accentColor]);
  const signTex = useMemo(() => createSignTexture(title, accentColor), [title, accentColor]);

  const counterGeo = useMemo(
    () => new RoundedBoxGeometry(4.6, 1.45, 1.9, FAST_PROP_SEGMENTS, 0.08),
    [],
  );
  const counterTopGeo = useMemo(
    () => new RoundedBoxGeometry(4.95, 0.16, 2.25, FAST_PROP_SEGMENTS, 0.05),
    [],
  );
  const postGeo = useMemo(
    () => new RoundedBoxGeometry(0.24, 3.85, 0.24, FAST_PROP_SEGMENTS, 0.05),
    [],
  );
  const signBoardGeo = useMemo(
    () => new RoundedBoxGeometry(3.8, 1.15, 0.18, FAST_PROP_SEGMENTS, 0.06),
    [],
  );
  const baleGeo = useMemo(
    () => new RoundedBoxGeometry(0.85, 0.52, 0.58, FAST_PROP_SEGMENTS, 0.09),
    [],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Service counter base */}
      <mesh geometry={counterGeo} position={[0, 0.725, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="wood" color="#92400e" roughness={0.78} metalness={0.04} />
      </mesh>
      {/* Counter top ledge */}
      <mesh geometry={counterTopGeo} position={[0, 1.5, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="wood" color="#b45309" roughness={0.62} metalness={0.05} />
      </mesh>
      {/* 4 wooden corner posts */}
      {[-2.15, 2.15].map((px) =>
        [-0.78, 0.78].map((pz) => (
          <mesh key={`${px}-${pz}`} geometry={postGeo} position={[px, 1.925, pz]} castShadow>
            <NoiseMaterial kind="wood" color="#78350f" roughness={0.76} metalness={0.04} />
          </mesh>
        )),
      )}
      {/* Sloped striped awning roof */}
      <mesh position={[0, 3.88, 0.15]} rotation={[0.24, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.35, 0.18, 2.95]} />
        <meshStandardMaterial map={awningTex} roughness={0.78} />
      </mesh>
      {/* Signboard */}
      <group position={[0, 4.55, 0.95]}>
        <mesh geometry={signBoardGeo} castShadow>
          <NoiseMaterial kind="wood" color="#451a03" roughness={0.72} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[3.55, 0.98]} />
          <meshStandardMaterial
            map={signTex}
            emissiveMap={signTex}
            emissive="#fef08a"
            emissiveIntensity={0.22}
            roughness={0.65}
          />
        </mesh>
      </group>
      {/* Warm hanging bulbs under awning */}
      {[-1.5, 0, 1.5].map((lx) => (
        <mesh key={lx} position={[lx, 3.45, 1.25]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f59e0b"
            emissiveIntensity={2.3}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Stacked mini golden hay bales on counter */}
      <mesh geometry={baleGeo} position={[-1.25, 1.84, 0.15]} castShadow>
        <NoiseMaterial kind="grass" color="#eab308" roughness={0.94} metalness={0.0} />
      </mesh>
      <mesh geometry={baleGeo} position={[1.15, 1.84, -0.05]} rotation={[0, 0.25, 0]} castShadow>
        <NoiseMaterial kind="grass" color="#facc15" roughness={0.94} metalness={0.0} />
      </mesh>
      <mesh geometry={baleGeo} position={[-1.18, 2.34, 0.1]} rotation={[0, -0.18, 0]} castShadow>
        <NoiseMaterial kind="grass" color="#f59e0b" roughness={0.94} metalness={0.0} />
      </mesh>
    </group>
  );
};

// ───────────────────────────── 9. GRAND VAULT OVEN ─────────────────────────────

function createVaultGaugeTexture(label: string, maxVal: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const angle = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    const r1 = size / 2 - 24;
    const r2 = size / 2 - (i % 2 === 0 ? 44 : 34);
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(angle) * r1, size / 2 + Math.sin(angle) * r1);
    ctx.lineTo(size / 2 + Math.cos(angle) * r2, size / 2 + Math.sin(angle) * r2);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillStyle = '#1e293b';
  ctx.fillText(label, size / 2, size / 2 + 36);

  ctx.font = '16px Arial, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText(maxVal, size / 2, size / 2 + 60);

  const needleAngle = Math.PI * 0.75 + 0.72 * Math.PI * 1.5;
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size / 2, size / 2);
  ctx.lineTo(size / 2 + Math.cos(needleAngle) * (size / 2 - 32), size / 2 + Math.sin(needleAngle) * (size / 2 - 32));
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 10, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHistoricDeedTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 26px "Georgia", serif';
  ctx.fillText('CITY HISTORICAL LANDMARK', w / 2, 55);

  ctx.font = 'bold 36px "Georgia", serif';
  ctx.fillStyle = '#451a03';
  ctx.fillText('LEO FAMILY BAKERY #104', w / 2, 105);

  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = '#92400e';
  ctx.fillText('PERPETUAL PUBLIC HERITAGE TRUST', w / 2, 150);
  ctx.fillText('PRIVATE SALE OR DEMOLITION PROHIBITED', w / 2, 180);
  ctx.fillText('REGISTERED DEED PROTECTED BY LAW', w / 2, 210);

  ctx.beginPath();
  ctx.arc(w / 2, 265, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('OFFICIAL', w / 2, 260);
  ctx.fillText('SEAL', w / 2, 276);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface GrandVaultOvenProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  accentColor?: string;
  glowColor?: string;
  unlocked?: boolean;
}

/**
 * GrandVaultOven - Massive industrial walk-in vault oven.
 * Features heavy brick foundation, gold/brass riveted vault doors,
 * rotating combination wheel, dual pressure gauges, glowing fire portholes,
 * and an illuminated interior chamber holding the protected city deed and digital registry.
 */
export const GrandVaultOven: React.FC<GrandVaultOvenProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  accentColor = '#d97706',
  glowColor = '#f59e0b',
  unlocked = false,
}) => {
  const frame = useCurrentFrame();

  const tempGaugeTex = useMemo(() => createVaultGaugeTexture('TEMP °F', '800 MAX'), []);
  const pressGaugeTex = useMemo(() => createVaultGaugeTexture('PRESSURE', '120 PSI'), []);
  const deedTex = useMemo(() => createHistoricDeedTexture(), []);

  const plinthGeo = useMemo(() => new RoundedBoxGeometry(4.6, 0.45, 3.4, FAST_PROP_SEGMENTS, 0.08), []);
  const ovenHousingGeo = useMemo(() => new RoundedBoxGeometry(4.2, 4.4, 3.0, FAST_PROP_SEGMENTS, 0.12), []);
  const frameArchGeo = useMemo(() => new RoundedBoxGeometry(3.9, 3.8, 0.35, FAST_PROP_SEGMENTS, 0.08), []);
  const doorGeo = useMemo(() => new RoundedBoxGeometry(1.68, 3.45, 0.24, FAST_PROP_SEGMENTS, 0.06), []);
  const pedestalGeo = useMemo(() => new RoundedBoxGeometry(1.2, 1.4, 1.2, FAST_PROP_SEGMENTS, 0.06), []);
  const deedPlaqueGeo = useMemo(() => new RoundedBoxGeometry(1.6, 1.1, 0.12, FAST_PROP_SEGMENTS, 0.04), []);

  const wheelSpin = unlocked ? Math.PI * 4 : Math.sin(frame * 0.06) * 0.15;
  const leftDoorRotY = unlocked ? -1.35 : 0;
  const rightDoorRotY = unlocked ? 1.35 : 0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy stone/iron plinth base */}
      <mesh geometry={plinthGeo} position={[0, 0.225, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.88} metalness={0.2} />
      </mesh>

      {/* Main brick & iron oven body */}
      <mesh geometry={ovenHousingGeo} position={[0, 2.65, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="brick" color="#7c2d12" repeat={[3, 2]} bumpScale={0.12} roughness={0.85} />
      </mesh>

      {/* Gold & burnished bronze arch front frame */}
      <mesh geometry={frameArchGeo} position={[0, 2.65, 1.4]} castShadow>
        <NoiseMaterial kind="metal" color={accentColor} roughness={0.4} metalness={0.82} />
      </mesh>

      {/* Hex bolts along arch frame */}
      {[-1.8, 1.8].map((fx) =>
        [1.2, 2.2, 3.2, 4.2].map((fy) => (
          <mesh key={`${fx}-${fy}`} position={[fx, fy, 1.6]}>
            <cylinderGeometry args={[0.07, 0.07, 0.09, 6]} />
            <meshStandardMaterial color="#fef08a" metalness={0.9} roughness={0.2} />
          </mesh>
        )),
      )}

      {/* Interior Vault Chamber */}
      <group position={[0, 2.4, 0.2]}>
        {/* Glowing firebrick back wall */}
        <mesh position={[0, 0, -1.2]}>
          <planeGeometry args={[3.4, 3.2]} />
          <meshStandardMaterial
            color="#ca8a04"
            emissive={glowColor}
            emissiveIntensity={unlocked ? 1.8 : 0.8}
            roughness={0.5}
          />
        </mesh>

        {/* Central pedestal for deed & registry */}
        <mesh geometry={pedestalGeo} position={[0, -0.6, -0.3]} castShadow>
          <NoiseMaterial kind="metal" color="#334155" roughness={0.45} metalness={0.7} />
        </mesh>

        {/* Framed Historic Deed */}
        <group position={[0, 0.65, -0.3]} rotation={[-0.18, 0, 0]}>
          <mesh geometry={deedPlaqueGeo} castShadow>
            <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[1.5, 1.0]} />
            <meshStandardMaterial
              map={deedTex}
              emissive="#fef08a"
              emissiveIntensity={0.25}
              roughness={0.6}
            />
          </mesh>
        </group>

        {/* Digital Landmark Registry Tablet with glowing blue display */}
        <group position={[0.95, 0.5, -0.2]} rotation={[-0.2, -0.3, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.5, 0.06]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[0.62, 0.42]} />
            <meshStandardMaterial
              color="#0284c7"
              emissive="#38bdf8"
              emissiveIntensity={unlocked ? 2.6 : 1.2}
              roughness={0.2}
            />
          </mesh>
          {/* Live camera indicator lens */}
          <mesh position={[0.22, 0.16, 0.04]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={3.0} />
          </mesh>
        </group>

        {/* Golden Recipe Book on side bracket */}
        <group position={[-1.1, 0.45, -0.2]} rotation={[0, 0.35, 0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.65, 0.18, 0.5]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>

        {/* Warm chamber interior spotlight */}
        <pointLight
          position={[0, 1.0, 0]}
          color="#ff922b"
          intensity={unlocked ? 24 : 10}
          distance={6.5}
        />
      </group>

      {/* Left Vault Door (hinged at x = -1.75) */}
      <group position={[-1.75, 2.65, 1.48]} rotation={[0, leftDoorRotY, 0]}>
        <mesh geometry={doorGeo} position={[0.84, 0, 0]} castShadow>
          <NoiseMaterial kind="metal" color="#1e293b" roughness={0.5} metalness={0.7} />
        </mesh>
        {/* Gold border strip */}
        <mesh position={[0.84, 0, 0.13]}>
          <boxGeometry args={[1.5, 3.25, 0.02]} />
          <NoiseMaterial kind="metal" color={accentColor} roughness={0.35} metalness={0.85} />
        </mesh>
        {/* Fire porthole window */}
        <group position={[0.84, 0.45, 0.15]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.06, 8, 20]} />
            <NoiseMaterial kind="metal" color="#b45309" roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
            <meshStandardMaterial
              color="#ff922b"
              emissive="#ff6b00"
              emissiveIntensity={unlocked ? 2.5 : 1.8}
              roughness={0.15}
            />
          </mesh>
        </group>
        {/* Heavy door hinges */}
        {[-1.2, 1.2].map((hy) => (
          <mesh key={hy} position={[0, hy, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.38, 12]} />
            <NoiseMaterial kind="metal" color="#b45309" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Right Vault Door (hinged at x = 1.75) */}
      <group position={[1.75, 2.65, 1.48]} rotation={[0, rightDoorRotY, 0]}>
        <mesh geometry={doorGeo} position={[-0.84, 0, 0]} castShadow>
          <NoiseMaterial kind="metal" color="#1e293b" roughness={0.5} metalness={0.7} />
        </mesh>
        {/* Gold border strip */}
        <mesh position={[-0.84, 0, 0.13]}>
          <boxGeometry args={[1.5, 3.25, 0.02]} />
          <NoiseMaterial kind="metal" color={accentColor} roughness={0.35} metalness={0.85} />
        </mesh>

        {/* Large combination vault hand-wheel */}
        <group position={[-0.84, -0.15, 0.22]} rotation={[0, 0, wheelSpin]}>
          <mesh>
            <torusGeometry args={[0.55, 0.06, 10, 24]} />
            <NoiseMaterial kind="metal" color="#facc15" roughness={0.3} metalness={0.9} />
          </mesh>
          {/* 6 wheel spokes */}
          {[0, 1, 2].map((s) => (
            <mesh key={s} rotation={[0, 0, (s * Math.PI) / 3]}>
              <cylinderGeometry args={[0.038, 0.038, 1.1, 8]} />
              <NoiseMaterial kind="metal" color="#b45309" roughness={0.35} metalness={0.85} />
            </mesh>
          ))}
          {/* Central gold hub nut */}
          <mesh position={[0, 0, 0.08]}>
            <cylinderGeometry args={[0.16, 0.18, 0.18, 12]} />
            <meshStandardMaterial color="#fef08a" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>

        {/* Dual analog dial gauges (Temperature & Pressure) */}
        <group position={[-1.15, 0.95, 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.28, 0.06, 16]} />
            <meshStandardMaterial map={tempGaugeTex} roughness={0.4} />
          </mesh>
        </group>
        <group position={[-0.52, 0.95, 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.28, 0.06, 16]} />
            <meshStandardMaterial map={pressGaugeTex} roughness={0.4} />
          </mesh>
        </group>

        {/* Heavy door hinges */}
        {[-1.2, 1.2].map((hy) => (
          <mesh key={hy} position={[0, hy, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.38, 12]} />
            <NoiseMaterial kind="metal" color="#b45309" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Overhead industrial copper exhaust hood & relief valves */}
      <group position={[0, 4.85, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.65, 0.9, 14]} />
          <NoiseMaterial kind="metal" color="#b45309" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 1.1, 14]} />
          <NoiseMaterial kind="metal" color="#d97706" roughness={0.38} metalness={0.82} />
        </mesh>

        {/* Twin horizontal steam relief pipes */}
        {[-0.95, 0.95].map((px) => (
          <group key={px} position={[px, 0.3, 0.4]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.1, 0.1, 0.8, 10]} />
              <NoiseMaterial kind="metal" color="#b45309" roughness={0.35} metalness={0.85} />
            </mesh>
            <mesh position={[px > 0 ? 0.38 : -0.38, 0.2, 0]}>
              <cylinderGeometry args={[0.08, 0.14, 0.35, 10]} />
              <NoiseMaterial kind="metal" color="#facc15" roughness={0.3} metalness={0.9} />
            </mesh>

            {/* Steam puffs when unlocked */}
            {unlocked &&
              [0, 1, 2].map((s) => {
                const cycle = ((frame * 0.05 + s * 0.33) % 1);
                const sy = 0.35 + cycle * 1.1;
                const sx = (px > 0 ? 0.38 : -0.38) + Math.sin(frame * 0.12 + s) * 0.08;
                const sc = 0.12 + cycle * 0.22;
                const op = (1 - cycle) * 0.45;
                return (
                  <mesh key={s} position={[sx, sy, 0]}>
                    <sphereGeometry args={[sc, 8, 8]} />
                    <meshStandardMaterial color="#ffffff" transparent opacity={op} roughness={1} />
                  </mesh>
                );
              })}
          </group>
        ))}
      </group>
    </group>
  );
};

