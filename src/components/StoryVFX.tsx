import React, {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {IS_FAST_RENDER} from '../config/renderMode';

// ---------------------------------------------------------------------------
// Deterministic pseudo-random helper & cached procedural textures
// ---------------------------------------------------------------------------

function hash01(seed: number): number {
  let x = (seed * 374761393 + 668265263) >>> 0;
  x = ((x ^ (x >> 13)) * 1274126177) >>> 0;
  return ((x ^ (x >> 16)) >>> 0) / 4294967296;
}

const glowTexCache = new Map<string, THREE.CanvasTexture>();
function getGlowTexture(hexColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cached = glowTexCache.get(hexColor);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const col = new THREE.Color(hexColor);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.22, `rgba(${r},${g},${b},0.85)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.28)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  glowTexCache.set(hexColor, tex);
  return tex;
}

const moltenTexCache = new Map<string, THREE.CanvasTexture>();
function getMoltenTexture(outerHex: string, coreHex: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const key = `${outerHex}_${coreHex}`;
  const cached = moltenTexCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = outerHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i++) {
    const cx = hash01(i * 11 + 3) * size;
    const cy = hash01(i * 17 + 9) * size;
    const rad = 18 + hash01(i * 23 + 5) * 42;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    g.addColorStop(0, i % 2 === 0 ? coreHex : '#ffffff');
    g.addColorStop(0.45, outerHex);
    g.addColorStop(1, 'rgba(124,45,18,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  moltenTexCache.set(key, tex);
  return tex;
}

const sigilTexCache = new Map<string, THREE.CanvasTexture>();
function getSacredSigilTexture(hexColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cached = sigilTexCache.get(hexColor);
  if (cached) return cached;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.save();
  ctx.strokeStyle = hexColor;
  ctx.shadowColor = hexColor;
  ctx.shadowBlur = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Concentric sacred circles
  for (const [r, lw] of [
    [470, 12],
    [438, 5],
    [360, 8],
    [332, 4],
    [220, 6],
    [136, 4],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Octagram (two rotated squares)
  for (let sq = 0; sq < 2; sq++) {
    const off = sq * (Math.PI / 4);
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = off + (i * Math.PI) / 2;
      const x = cx + Math.cos(a) * 332;
      const y = cy + Math.sin(a) * 332;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  // Outer hexagram star
  for (let tri = 0; tri < 2; tri++) {
    const off = tri * (Math.PI / 3);
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = off + (i * Math.PI * 2) / 3;
      const x = cx + Math.cos(a) * 432;
      const y = cy + Math.sin(a) * 432;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }

  // 16 geometric runes around outer band
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const rx = cx + Math.cos(a) * 398;
    const ry = cy + Math.sin(a) * 398;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(a + Math.PI / 2);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    if (i % 3 === 0) {
      ctx.moveTo(-10, -8);
      ctx.lineTo(10, 4);
    } else if (i % 3 === 1) {
      ctx.moveTo(-10, 6);
      ctx.lineTo(0, -10);
      ctx.lineTo(10, 6);
    } else {
      ctx.moveTo(-9, -10);
      ctx.lineTo(9, -10);
      ctx.moveTo(-9, 10);
      ctx.lineTo(9, 10);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Radial spokes between inner rings
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 136, cy + Math.sin(a) * 136);
    ctx.lineTo(cx + Math.cos(a) * 332, cy + Math.sin(a) * 332);
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  // Center luminous core emblem
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  sigilTexCache.set(hexColor, tex);
  return tex;
}

// ---------------------------------------------------------------------------
// 1. FireballVFX
// ---------------------------------------------------------------------------

export interface FireballVFXProps {
  position?: [number, number, number];
  scale?: number;
  color?: string;
  coreColor?: string;
  intensity?: number;
}

export const FireballVFX: React.FC<FireballVFXProps> = ({
  position = [0, 0, 0],
  scale = 1,
  color = '#ff6a00',
  coreColor = '#fef08a',
  intensity = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / (Number.isFinite(fps) && fps > 0 ? fps : 30);

  const moltenTex = useMemo(() => getMoltenTexture(color, coreColor), [color, coreColor]);
  const glowTex = useMemo(() => getGlowTexture(color), [color]);

  const pulse = 1 + Math.sin(t * 9.5) * 0.08;
  const sparkCount = IS_FAST_RENDER ? 10 : 18;

  return (
    <group position={position} scale={scale}>
      {/* Swirling molten core */}
      <mesh rotation={[t * 1.4, t * 2.1, t * 0.7]} scale={0.78 * pulse}>
        <icosahedronGeometry args={[0.92, IS_FAST_RENDER ? 1 : 2]} />
        <meshStandardMaterial
          color={coreColor}
          map={moltenTex}
          emissive={coreColor}
          emissiveMap={moltenTex}
          emissiveIntensity={2.8 * intensity}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Mid additive flame shell */}
      <mesh rotation={[-t * 1.9, t * 1.6, -t * 1.1]} scale={[1.05 * pulse, 1.12 * pulse, 1.05 * pulse]}>
        <dodecahedronGeometry args={[1.05, IS_FAST_RENDER ? 0 : 1]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.58}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Soft outer heat shimmer shell */}
      <mesh rotation={[t * 0.9, -t * 1.3, 0]} scale={[1.28, 1.42, 1.28]}>
        <icosahedronGeometry args={[1.1, 0]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.24}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Radial additive glow halo sprite */}
      {glowTex && (
        <sprite scale={[4.6 * pulse, 4.6 * pulse, 1]}>
          <spriteMaterial
            map={glowTex}
            color={color}
            transparent
            opacity={Math.min(1, 0.85 * intensity)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {/* Orbiting sparks */}
      {Array.from({length: sparkCount}).map((_, i) => {
        const ang = hash01(i * 13 + 5) * Math.PI * 2 + t * (2.6 + hash01(i * 7) * 2.2);
        const elev = (hash01(i * 19 + 1) - 0.35) * 1.9 + Math.sin(t * 5 + i) * 0.35;
        const rad = 1.18 + hash01(i * 23 + 3) * 0.85;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * rad, elev, Math.sin(ang) * rad]}
            rotation={[t * 4 + i, t * 3, 0]}
            scale={0.6 + hash01(i * 31) * 0.7}
          >
            <octahedronGeometry args={[0.1, 0]} />
            <meshBasicMaterial
              color={i % 3 === 0 ? coreColor : color}
              transparent
              opacity={0.95}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Local light disabled in fast CI render */}
      {!IS_FAST_RENDER && (
        <pointLight color={color} intensity={22 * intensity} distance={14} decay={2} />
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 2. LightningBoltVFX
// ---------------------------------------------------------------------------

export interface LightningBoltVFXProps {
  start?: [number, number, number];
  end?: [number, number, number];
  color?: string;
  glowColor?: string;
  active?: boolean;
}

function buildJaggedPoints(
  a: THREE.Vector3,
  b: THREE.Vector3,
  segments: number,
  jitter: number,
  seed: number,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const p = new THREE.Vector3().lerpVectors(a, b, u);
    if (i > 0 && i < segments) {
      const env = Math.sin(u * Math.PI);
      p.x += (hash01(seed + i * 17) - 0.5) * jitter * env;
      p.z += (hash01(seed + i * 31 + 7) - 0.5) * jitter * env;
      p.y += (hash01(seed + i * 47 + 13) - 0.5) * jitter * 0.25 * env;
    }
    pts.push(p);
  }
  return pts;
}

export const LightningBoltVFX: React.FC<LightningBoltVFXProps> = ({
  start = [0, 18, 0],
  end = [0, 0, 0],
  color = '#e0f2fe',
  glowColor = '#38bdf8',
  active = true,
}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) * 97 + 13;
  const flicker = 0.72 + hash01(frame * 19 + 7) * 0.35;

  const glowTex = useMemo(() => getGlowTexture(glowColor), [glowColor]);

  const geos = useMemo(() => {
    const sVec = new THREE.Vector3(start[0], start[1], start[2]);
    const eVec = new THREE.Vector3(end[0], end[1], end[2]);
    const mainPts = buildJaggedPoints(sVec, eVec, IS_FAST_RENDER ? 9 : 13, 2.5, seed);
    const mainCurve = new THREE.CatmullRomCurve3(mainPts, false, 'catmullrom', 0.08);
    const coreTube = new THREE.TubeGeometry(mainCurve, IS_FAST_RENDER ? 14 : 24, 0.11, 6, false);
    const glowTube = new THREE.TubeGeometry(mainCurve, IS_FAST_RENDER ? 14 : 24, 0.32, 6, false);

    // 4 branching arcs splitting downward from main bolt
    const branchCount = IS_FAST_RENDER ? 2 : 4;
    const branches: THREE.TubeGeometry[] = [];
    for (let b = 0; b < branchCount; b++) {
      const idx = 2 + Math.floor(hash01(seed + b * 23) * (mainPts.length - 4));
      const bStart = mainPts[idx].clone();
      const bEnd = bStart
        .clone()
        .add(
          new THREE.Vector3(
            (hash01(seed + b * 41) - 0.5) * 6.5,
            -(2.6 + hash01(seed + b * 53) * 3.8),
            (hash01(seed + b * 67) - 0.5) * 6.5,
          ),
        );
      const bPts = buildJaggedPoints(bStart, bEnd, 5, 1.4, seed + b * 131 + 17);
      const bCurve = new THREE.CatmullRomCurve3(bPts, false, 'catmullrom', 0.1);
      branches.push(new THREE.TubeGeometry(bCurve, 10, 0.065, 5, false));
    }

    return {coreTube, glowTube, branches};
  }, [start[0], start[1], start[2], end[0], end[1], end[2], seed]);

  useEffect(() => {
    return () => {
      geos.coreTube.dispose();
      geos.glowTube.dispose();
      geos.branches.forEach((b) => b.dispose());
    };
  }, [geos]);

  if (!active) return null;

  const ringExpand = 1.2 + ((frame % 8) / 8) * 3.2;
  const ringOpacity = Math.max(0.1, 0.9 - ((frame % 8) / 8) * 0.8);

  return (
    <group>
      {/* White-hot core bolt */}
      <mesh geometry={geos.coreTube}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={Math.min(1, flicker)}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Outer electric glow sheath */}
      <mesh geometry={geos.glowTube}>
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={0.48 * flicker}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Branching arcs */}
      {geos.branches.map((bGeo, bi) => (
        <mesh key={bi} geometry={bGeo}>
          <meshBasicMaterial
            color={glowColor}
            transparent
            opacity={0.78 * flicker}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Ground impact flash disc & expanding shock ring */}
      <mesh position={[end[0], end[1] + 0.08, end[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9 * flicker, 24]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.75 * flicker}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[end[0], end[1] + 0.12, end[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ringExpand * 0.72, ringExpand, 28]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={ringOpacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Halo sprites at strike origin & impact */}
      {glowTex && (
        <>
          <sprite position={start} scale={[6.5, 6.5, 1]}>
            <spriteMaterial
              map={glowTex}
              color={glowColor}
              transparent
              opacity={0.55 * flicker}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          <sprite position={[end[0], end[1] + 0.8, end[2]]} scale={[5.4 * flicker, 4.2 * flicker, 1]}>
            <spriteMaterial
              map={glowTex}
              color={glowColor}
              transparent
              opacity={0.82 * flicker}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </>
      )}

      {!IS_FAST_RENDER && (
        <pointLight
          position={[end[0], end[1] + 2.2, end[2]]}
          color={glowColor}
          intensity={32 * flicker}
          distance={18}
          decay={2}
        />
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3. RainStreaksVFX
// ---------------------------------------------------------------------------

export interface RainStreaksVFXProps {
  center?: [number, number, number];
  width?: number;
  height?: number;
  depth?: number;
  count?: number;
  opacity?: number;
}

export const RainStreaksVFX: React.FC<RainStreaksVFXProps> = ({
  center = [0, 6, 0],
  width = 18,
  height = 14,
  depth = 12,
  count = 140,
  opacity = 0.45,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / (Number.isFinite(fps) && fps > 0 ? fps : 30);

  const safeCount = Math.max(12, IS_FAST_RENDER ? Math.min(count, 80) : count);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const streakGeo = useMemo(() => new THREE.CylinderGeometry(0.012, 0.012, 1.15, 4), []);

  useEffect(() => {
    return () => streakGeo.dispose();
  }, [streakGeo]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < safeCount; i++) {
      const rx = (hash01(i * 11 + 3) - 0.5) * width;
      const rz = (hash01(i * 17 + 7) - 0.5) * depth;
      const fallSpeed = 16 + hash01(i * 23 + 13) * 10;
      const phase = hash01(i * 29 + 19) * height;
      const yOffset = height * 0.5 - ((phase + t * fallSpeed) % height);
      const lenScale = 0.7 + hash01(i * 37 + 5) * 0.85;
      // Subtle slant matching windy storm rain
      dummy.position.set(rx + yOffset * 0.14, yOffset, rz);
      dummy.rotation.set(0, 0, -0.14);
      dummy.scale.set(1, lenScale, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [safeCount, width, height, depth, t, dummy]);

  return (
    <group position={center}>
      <instancedMesh ref={meshRef} args={[streakGeo, undefined, safeCount]}>
        <meshBasicMaterial
          color="#bae6fd"
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 4. AuraRibbonVFX
// ---------------------------------------------------------------------------

export interface AuraRibbonVFXProps {
  position?: [number, number, number];
  radius?: number;
  color?: string;
  strands?: number;
  height?: number;
}

export const AuraRibbonVFX: React.FC<AuraRibbonVFXProps> = ({
  position = [0, 1.5, 0],
  radius = 1.6,
  color = '#a855f7',
  strands = 3,
  height = 3.2,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / (Number.isFinite(fps) && fps > 0 ? fps : 30);

  const safeStrands = Math.max(1, Math.min(6, strands));
  const glowTex = useMemo(() => getGlowTexture(color), [color]);

  const strandGeos = useMemo(() => {
    const tubular = IS_FAST_RENDER ? 20 : 32;
    return Array.from({length: safeStrands}).map((_, sIdx) => {
      const baseAngle = (sIdx * Math.PI * 2) / safeStrands;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const angle = baseAngle + u * Math.PI * 2.1;
        const r = radius * (0.72 + Math.sin(u * Math.PI) * 0.34);
        const y = (u - 0.5) * height;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, tubular, 0.065, 6, false);
    });
  }, [safeStrands, radius, height]);

  useEffect(() => {
    return () => {
      strandGeos.forEach((g) => g.dispose());
    };
  }, [strandGeos]);

  const pulse = 0.72 + Math.sin(t * 4.5) * 0.18;

  return (
    <group position={position}>
      {/* Helical orbiting energy ribbons */}
      <group rotation={[0, t * 2.1, 0]}>
        {strandGeos.map((geo, idx) => (
          <mesh key={idx} geometry={geo}>
            <meshBasicMaterial
              color={color}
              transparent
              opacity={Math.min(1, 0.78 * pulse)}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Base swirling energy ring */}
      <mesh position={[0, -height * 0.45, 0]} rotation={[-Math.PI / 2, 0, -t * 1.8]}>
        <ringGeometry args={[radius * 0.75, radius * 1.12, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.58 * pulse}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle ambient core glow behind character */}
      {glowTex && (
        <sprite scale={[radius * 2.9, height * 1.35, 1]}>
          <spriteMaterial
            map={glowTex}
            color={color}
            transparent
            opacity={0.34 * pulse}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 5. MagicSigilVFX
// ---------------------------------------------------------------------------

export interface MagicSigilVFXProps {
  position?: [number, number, number];
  radius?: number;
  color?: string;
  verticalBeam?: boolean;
}

export const MagicSigilVFX: React.FC<MagicSigilVFXProps> = ({
  position = [0, 0.08, 0],
  radius = 3.2,
  color = '#facc15',
  verticalBeam = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / (Number.isFinite(fps) && fps > 0 ? fps : 30);

  const sigilTex = useMemo(() => getSacredSigilTexture(color), [color]);
  const glowTex = useMemo(() => getGlowTexture(color), [color]);
  const pulse = 0.8 + Math.sin(t * 3.8) * 0.16;
  const beamHeight = 20;

  const ascendingY = ((t * 4.5) % 10) + 0.5;
  const ascendingAlpha = Math.sin((ascendingY / 10.5) * Math.PI);

  return (
    <group position={position}>
      {/* Primary ground rotating sacred rune circle */}
      {sigilTex && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, t * 0.48]}>
            <planeGeometry args={[radius * 2.15, radius * 2.15]} />
            <meshBasicMaterial
              map={sigilTex}
              transparent
              opacity={0.94 * pulse}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Secondary counter-rotating slightly raised inner ring for parallax depth */}
          <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, -t * 0.72]}>
            <planeGeometry args={[radius * 1.38, radius * 1.38]} />
            <meshBasicMaterial
              map={sigilTex}
              transparent
              opacity={0.72 * pulse}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      )}

      {/* Optional vertical sacred light beam */}
      {verticalBeam && (
        <group>
          {/* Inner bright beam core */}
          <mesh position={[0, beamHeight * 0.5, 0]}>
            <cylinderGeometry args={[radius * 0.24, radius * 0.34, beamHeight, 18, 1, true]} />
            <meshBasicMaterial
              color="#fef9c3"
              transparent
              opacity={0.28 * pulse}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Wider colored outer beam */}
          <mesh position={[0, beamHeight * 0.5, 0]}>
            <cylinderGeometry args={[radius * 0.55, radius * 0.85, beamHeight, 22, 1, true]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.18 * pulse}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Ascending rune ring */}
          <mesh position={[0, ascendingY, 0]} rotation={[-Math.PI / 2, 0, t * 1.4]}>
            <ringGeometry args={[radius * 0.62, radius * 0.78, 32]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={Math.max(0, 0.68 * ascendingAlpha)}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Ground center glow */}
      {glowTex && (
        <sprite position={[0, 0.5, 0]} scale={[radius * 2.2, radius * 1.4, 1]}>
          <spriteMaterial
            map={glowTex}
            color={color}
            transparent
            opacity={0.45 * pulse}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {!IS_FAST_RENDER && (
        <pointLight
          position={[0, 1.5, 0]}
          color={color}
          intensity={18 * pulse}
          distance={14}
          decay={2}
        />
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 6. FloatingEmbersVFX
// ---------------------------------------------------------------------------

export interface FloatingEmbersVFXProps {
  center?: [number, number, number];
  spread?: [number, number, number];
  count?: number;
  color?: string;
}

export const FloatingEmbersVFX: React.FC<FloatingEmbersVFXProps> = ({
  center = [0, 2, 0],
  spread = [18, 12, 18],
  count = 90,
  color = '#ff7a18',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / (Number.isFinite(fps) && fps > 0 ? fps : 30);

  const safeCount = Math.max(12, IS_FAST_RENDER ? Math.min(count, 48) : count);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geo = useMemo(() => new THREE.OctahedronGeometry(0.11, 0), []);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const [sx, sy, sz] = spread;
    for (let i = 0; i < safeCount; i++) {
      const bx = (hash01(i * 13 + 5) - 0.5) * sx;
      const bz = (hash01(i * 19 + 11) - 0.5) * sz;
      const riseSpeed = 0.8 + hash01(i * 23 + 7) * 1.9;
      const cycle = ((t * riseSpeed) / sy + hash01(i * 31 + 3)) % 1.0;
      const y = (cycle - 0.5) * sy;
      const sway = Math.sin(t * (1.5 + hash01(i * 37) * 1.2) + i) * 0.65;
      dummy.position.set(bx + sway, y, bz + Math.cos(t * 1.2 + i * 0.7) * 0.45);
      dummy.rotation.set(t * 1.8 + i, t * 2.3 + i * 0.5, i);
      const lifeScale = Math.sin(cycle * Math.PI);
      dummy.scale.setScalar((0.45 + hash01(i * 41 + 9) * 0.95) * Math.max(0.15, lifeScale));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [safeCount, spread[0], spread[1], spread[2], t, dummy]);

  return (
    <group position={center}>
      <instancedMesh ref={meshRef} args={[geo, undefined, safeCount]}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
};
