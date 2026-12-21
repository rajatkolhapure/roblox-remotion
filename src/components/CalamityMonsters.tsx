import React, {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {IS_FAST_RENDER} from '../config/renderMode';

// ---------------------------------------------------------------------------
// Shared deterministic PRNG & procedural canvas textures
// ---------------------------------------------------------------------------

function hash01(seed: number): number {
  let x = (seed * 374761393 + 668265263) >>> 0;
  x = ((x ^ (x >> 13)) * 1274126177) >>> 0;
  return ((x ^ (x >> 16)) >>> 0) / 4294967296;
}

const glowSpriteCache = new Map<string, THREE.CanvasTexture>();
function getGlowSpriteTexture(hexColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cached = glowSpriteCache.get(hexColor);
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
  grad.addColorStop(0, `rgba(255,255,255,0.95)`);
  grad.addColorStop(0.18, `rgba(${r},${g},${b},0.82)`);
  grad.addColorStop(0.48, `rgba(${r},${g},${b},0.32)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  glowSpriteCache.set(hexColor, tex);
  return tex;
}

const runeRingCache = new Map<string, THREE.CanvasTexture>();
function getRuneRingTexture(hexColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cached = runeRingCache.get(hexColor);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.strokeStyle = hexColor;
  ctx.shadowColor = hexColor;
  ctx.shadowBlur = 12;

  // Outer & inner crisp circles
  for (const [rad, lw] of [
    [224, 6],
    [194, 3],
    [146, 5],
    [102, 2.5],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Hexagram
  for (let tri = 0; tri < 2; tri++) {
    const off = tri * (Math.PI / 3);
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = off + (i * Math.PI * 2) / 3;
      const x = cx + Math.cos(a) * 192;
      const y = cy + Math.sin(a) * 192;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  // Radial rune ticks
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 196, cy + Math.sin(a) * 196);
    ctx.lineTo(cx + Math.cos(a) * 222, cy + Math.sin(a) * 222);
    ctx.lineWidth = i % 2 === 0 ? 4 : 2;
    ctx.stroke();

    // Diamond glyphs between rings
    const mid = a + Math.PI / 16;
    const gx = cx + Math.cos(mid) * 209;
    const gy = cy + Math.sin(mid) * 209;
    ctx.beginPath();
    ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  runeRingCache.set(hexColor, tex);
  return tex;
}

const magmaPlateTexCache = new Map<string, {map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture}>();
function getMagmaPlateTextures(baseHex: string, magmaHex: string) {
  if (typeof document === 'undefined') return null;
  const key = `${baseHex}_${magmaHex}`;
  const cached = magmaPlateTexCache.get(key);
  if (cached) return cached;

  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d')!;

  const cEm = document.createElement('canvas');
  cEm.width = size;
  cEm.height = size;
  const emCtx = cEm.getContext('2d')!;

  // Base obsidian plate texture with subtle grain
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = hash01(i * 3 + 11) * size;
    const y = hash01(i * 3 + 29) * size;
    const r = 1 + hash01(i * 3 + 47) * 4;
    const shade = hash01(i * 5 + 7) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, r, r);
  }

  // Jagged magma seam veins
  const drawCrack = (startX: number, startY: number, angle: number, steps: number, width: number, seedBase: number) => {
    let x = startX;
    let y = startY;
    ctx.beginPath();
    emCtx.beginPath();
    ctx.moveTo(x, y);
    emCtx.moveTo(x, y);
    let a = angle;
    for (let s = 0; s < steps; s++) {
      a += (hash01(seedBase + s * 13) - 0.5) * 1.1;
      const len = 18 + hash01(seedBase + s * 19) * 26;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len;
      ctx.lineTo(x, y);
      emCtx.lineTo(x, y);
    }
    ctx.strokeStyle = magmaHex;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();

    emCtx.shadowColor = magmaHex;
    emCtx.shadowBlur = 10;
    emCtx.strokeStyle = magmaHex;
    emCtx.lineWidth = width * 1.15;
    emCtx.lineCap = 'round';
    emCtx.stroke();

    emCtx.shadowBlur = 0;
    emCtx.strokeStyle = '#fef08a';
    emCtx.lineWidth = Math.max(1.2, width * 0.35);
    emCtx.stroke();
  };

  drawCrack(16, 48, 0.25, 8, 5, 101);
  drawCrack(232, 84, Math.PI - 0.35, 7, 4.5, 211);
  drawCrack(48, 210, -0.45, 7, 4, 307);
  drawCrack(118, 12, Math.PI / 2 + 0.15, 6, 3.5, 409);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const emissiveMap = new THREE.CanvasTexture(cEm);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;

  const res = {map, emissiveMap};
  magmaPlateTexCache.set(key, res);
  return res;
}

function makeRoundedBox(w: number, h: number, d: number, r = 0.14, seg = 4) {
  const safeR = Math.min(r, w * 0.42, h * 0.42, d * 0.42);
  return new RoundedBoxGeometry(w, h, d, seg, safeR);
}

// ---------------------------------------------------------------------------
// 1. CinderWorm
// ---------------------------------------------------------------------------

export interface CinderWormProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  segments?: number;
  speed?: number;
  color?: string;
  magmaColor?: string;
}

export const CinderWorm: React.FC<CinderWormProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  segments = 20,
  speed = 1,
  color = '#1c1917',
  magmaColor = '#ff5a1f',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const t = (frame / safeFps) * speed;

  const segCount = Math.max(
    12,
    Math.min(IS_FAST_RENDER ? 18 : 26, IS_FAST_RENDER ? Math.min(segments, 18) : segments),
  );
  const segBevel = IS_FAST_RENDER ? 2 : 4;
  const emberCount = IS_FAST_RENDER ? 26 : 56;

  const plateTextures = useMemo(() => getMagmaPlateTextures(color, magmaColor), [color, magmaColor]);
  const glowTex = useMemo(() => getGlowSpriteTexture(magmaColor), [magmaColor]);

  // Shared geometries for articulated body parts
  const geos = useMemo(() => {
    const shell = makeRoundedBox(1.58, 1.38, 1.48, 0.34, segBevel);
    const dorsalPlate = makeRoundedBox(1.16, 0.44, 1.18, 0.14, segBevel);
    const sideFin = makeRoundedBox(0.55, 0.18, 0.64, 0.06, 2);
    const headSkull = makeRoundedBox(2.05, 1.75, 2.35, 0.42, segBevel);
    const mandible = makeRoundedBox(0.42, 0.36, 1.48, 0.12, 3);
    const jawCrown = new THREE.ConeGeometry(0.16, 0.95, 7);
    const spine = new THREE.ConeGeometry(0.18, 1.05, 7);
    const magmaRing = new THREE.TorusGeometry(0.64, 0.13, 10, IS_FAST_RENDER ? 14 : 20);
    const fang = new THREE.ConeGeometry(0.08, 0.48, 6);
    const emberGeo = new THREE.OctahedronGeometry(0.11, 0);
    return {
      shell,
      dorsalPlate,
      sideFin,
      headSkull,
      mandible,
      jawCrown,
      spine,
      magmaRing,
      fang,
      emberGeo,
    };
  }, [segBevel]);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  // Compute sweeping sinusoidal 3D spine positions & tangent orientations
  const spineData = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segCount; i++) {
      const u = i / Math.max(1, segCount - 1); // 0 = head, 1 = tail
      //Sweeping S-curve rising dramatically above the ground plane so it frames majestically
      const x = Math.sin(u * Math.PI * 2.15 + t * 1.15) * (2.8 - u * 0.85);
      const z = 5.0 - u * 13.0;
      // Head arches high (+5.8), mid-body dips & crests smoothly (+1.2..+3.8), tail curls slightly up
      const baseArch =
        Math.pow(1 - u, 1.35) * 3.8 +
        1.15 +
        Math.sin(u * Math.PI * 2.25 - t * 1.65) * (0.85 + (1 - u) * 0.35);
      const y = Math.max(0.85, baseArch);
      pts.push(new THREE.Vector3(x, y, z));
    }

    const forward = new THREE.Vector3(0, 0, 1);
    const tempDir = new THREE.Vector3();
    return pts.map((pos, i) => {
      const prev = i > 0 ? pts[i - 1] : pts[i];
      const next = i < pts.length - 1 ? pts[i + 1] : pts[i];
      if (i === 0) {
        tempDir.subVectors(pos, next).normalize();
      } else {
        tempDir.subVectors(prev, next).normalize();
      }
      const quat = new THREE.Quaternion().setFromUnitVectors(forward, tempDir);
      const u = i / Math.max(1, segCount - 1);
      // Taper cleanly from muscular neck/thorax toward whip-like tail
      const taper = i === 0 ? 1.12 : Math.max(0.32, 1.0 - Math.pow(u, 1.35) * 0.68);
      return {pos, quat, u, taper};
    });
  }, [segCount, t]);

  // Continuous tapered inner molten core tube so segments never show sky gaps on tight bends
  const innerCoreGeo = useMemo(() => {
    const pts = spineData.map((s) => s.pos);
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    const tubularSegs = Math.max(24, segCount * (IS_FAST_RENDER ? 2 : 3));
    const radialSegs = IS_FAST_RENDER ? 8 : 12;
    const geo = new THREE.TubeGeometry(curve, tubularSegs, 0.62, radialSegs, false);
    const pos = geo.getAttribute('position');
    const center = new THREE.Vector3();
    const ringVerts = radialSegs + 1;
    for (let i = 0; i <= tubularSegs; i++) {
      const u = i / tubularSegs;
      curve.getPointAt(u, center);
      const taper = Math.max(0.28, 1.02 - Math.pow(u, 1.35) * 0.72);
      for (let j = 0; j < ringVerts; j++) {
        const vi = i * ringVerts + j;
        pos.setXYZ(
          vi,
          center.x + (pos.getX(vi) - center.x) * taper,
          center.y + (pos.getY(vi) - center.y) * taper,
          center.z + (pos.getZ(vi) - center.z) * taper,
        );
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [spineData, segCount]);

  useEffect(() => {
    return () => {
      innerCoreGeo.dispose();
    };
  }, [innerCoreGeo]);

  // Deterministic drifting ash & magma ember trail via InstancedMesh
  const emberRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    const mesh = emberRef.current;
    if (!mesh) return;
    for (let i = 0; i < emberCount; i++) {
      const segIdx = Math.floor(hash01(i * 7 + 3) * spineData.length);
      const base = spineData[Math.min(segIdx, spineData.length - 1)].pos;
      const cycle = ((t * (0.65 + hash01(i * 11) * 0.75) + hash01(i * 17)) % 1.0 + 1.0) % 1.0;
      const angle = hash01(i * 23) * Math.PI * 2 + t * 0.8;
      const rad = 0.8 + hash01(i * 29) * 1.9 + cycle * 1.4;
      dummy.position.set(
        base.x + Math.cos(angle) * rad,
        base.y + cycle * 2.8 - 0.3,
        base.z + Math.sin(angle) * rad,
      );
      dummy.rotation.set(t * 2 + i, t * 1.3 + i * 0.4, i * 0.7);
      const s = (1 - cycle * 0.65) * (0.55 + hash01(i * 31) * 0.9);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [emberCount, spineData, t, dummy]);

  const head = spineData[0];
  const jawOpen = 0.28 + Math.sin(t * 3.1) * 0.14;
  const magmaPulse = 2.5 + Math.sin(t * 4.0) * 0.45;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Continuous glowing inner magma core tube binding every armor segment solidly */}
      <mesh geometry={innerCoreGeo}>
        <meshStandardMaterial
          color={magmaColor}
          emissive={magmaColor}
          emissiveIntensity={magmaPulse * 0.9}
          roughness={0.28}
          toneMapped={false}
        />
      </mesh>

      {/* Articulated obsidian armored segments + magma cracks + dorsal spikes */}
      {spineData.slice(1).map((seg, idx) => {
        const i = idx + 1;
        const glowScale = 0.96 + Math.sin(t * 3.6 - i * 0.45) * 0.08;
        return (
          <group key={i} position={seg.pos} quaternion={seg.quat} scale={seg.taper}>
            {/* Main obsidian armor segment */}
            <mesh geometry={geos.shell} castShadow receiveShadow>
              <meshStandardMaterial
                color={color}
                map={plateTextures?.map ?? null}
                emissive={magmaColor}
                emissiveMap={plateTextures?.emissiveMap ?? null}
                emissiveIntensity={magmaPulse}
                roughness={0.44}
                metalness={0.54}
                toneMapped={false}
              />
            </mesh>

            {/* Layered overlapping dorsal carapace plate */}
            <mesh
              geometry={geos.dorsalPlate}
              position={[0, 0.56, -0.05]}
              rotation={[0.14, 0, 0]}
              castShadow
            >
              <meshStandardMaterial color={color} roughness={0.38} metalness={0.62} />
            </mesh>

            {/* Glowing molten seam ring connecting to adjacent segment */}
            <mesh
              geometry={geos.magmaRing}
              position={[0, 0, 0.6]}
              scale={[1.06 * glowScale, 0.9 * glowScale, 1.0]}
            >
              <meshStandardMaterial
                color={magmaColor}
                emissive={magmaColor}
                emissiveIntensity={magmaPulse + 0.35}
                roughness={0.22}
                toneMapped={false}
              />
            </mesh>

            {/* Curved/swept dorsal spine */}
            {i % 2 === 1 && (
              <mesh
                geometry={geos.spine}
                position={[0, 1.06, -0.14]}
                rotation={[-0.62, 0, 0]}
                castShadow
              >
                <meshStandardMaterial
                  color="#292524"
                  emissive={magmaColor}
                  emissiveIntensity={0.45 + (1 - seg.u) * 0.55}
                  roughness={0.35}
                  metalness={0.5}
                />
              </mesh>
            )}

            {/* Lateral armor ribs/fins on anterior half */}
            {i <= Math.floor(segCount * 0.6) &&
              ([-1, 1] as const).map((side) => (
                <group key={side}>
                  <mesh
                    geometry={geos.sideFin}
                    position={[side * 0.86, -0.06, 0]}
                    rotation={[0.15, side * -0.45, side * -0.35]}
                    castShadow
                  >
                    <meshStandardMaterial color="#1f1c1a" roughness={0.42} metalness={0.55} />
                  </mesh>
                  {/* Side magma vent slit */}
                  <mesh position={[side * 0.78, 0.14, 0.08]}>
                    <sphereGeometry args={[0.1, 8, 8]} />
                    <meshStandardMaterial
                      color="#fef08a"
                      emissive={magmaColor}
                      emissiveIntensity={magmaPulse + 0.6}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              ))}
          </group>
        );
      })}

      {/* Head segment: armored skull, articulated 4-way mandibles, glowing throat & eyes */}
      <group position={head.pos} quaternion={head.quat} scale={head.taper}>
        <mesh geometry={geos.headSkull} castShadow receiveShadow>
          <meshStandardMaterial
            color={color}
            map={plateTextures?.map ?? null}
            emissive={magmaColor}
            emissiveMap={plateTextures?.emissiveMap ?? null}
            emissiveIntensity={magmaPulse + 0.35}
            roughness={0.4}
            metalness={0.6}
            toneMapped={false}
          />
        </mesh>

        {/* Swept crown horns behind skull */}
        {([-1, 1] as const).map((side) => (
          <group key={`horn-${side}`}>
            <mesh
              geometry={geos.jawCrown}
              position={[side * 0.72, 0.92, -0.55]}
              rotation={[-0.78, 0, side * -0.38]}
              scale={[1.2, 1.65, 1.2]}
              castShadow
            >
              <meshStandardMaterial
                color="#292524"
                emissive={magmaColor}
                emissiveIntensity={0.75}
                roughness={0.32}
                metalness={0.62}
              />
            </mesh>
            <mesh
              geometry={geos.jawCrown}
              position={[side * 0.95, 0.42, -0.45]}
              rotation={[-0.95, side * 0.3, side * -0.65]}
              scale={[0.85, 1.15, 0.85]}
              castShadow
            >
              <meshStandardMaterial color="#1c1917" roughness={0.35} metalness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Molten inner throat core */}
        <mesh position={[0, -0.05, 1.04]} scale={[1 + Math.sin(t * 5) * 0.08, 1, 0.7]}>
          <sphereGeometry args={[0.62, 14, 12]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive={magmaColor}
            emissiveIntensity={3.4}
            toneMapped={false}
          />
        </mesh>
        {glowTex && (
          <sprite position={[0, -0.05, 1.35]} scale={[3.4, 3.4, 1]}>
            <spriteMaterial
              map={glowTex}
              color={magmaColor}
              transparent
              opacity={0.72}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        )}

        {/* Piercing glowing eyes (primary + secondary pair) */}
        {([-1, 1] as const).map((side) => (
          <group key={`eye-${side}`}>
            <mesh position={[side * 0.78, 0.44, 0.96]} rotation={[0, side * 0.25, side * -0.22]}>
              <sphereGeometry args={[0.18, 10, 10]} />
              <meshStandardMaterial
                color="#fffbeb"
                emissive={magmaColor}
                emissiveIntensity={3.8}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[side * 0.88, 0.2, 0.68]}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive={magmaColor}
                emissiveIntensity={3.2}
                toneMapped={false}
              />
            </mesh>
            {glowTex && (
              <sprite position={[side * 0.82, 0.44, 1.08]} scale={[1.15, 1.15, 1]}>
                <spriteMaterial
                  map={glowTex}
                  color="#fde047"
                  transparent
                  opacity={0.75}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </sprite>
            )}
          </group>
        ))}

        {/* Articulated 4-way gaping mandibles with inward-pointing fangs */}
        {[
          {sx: -1, sy: 1, rx: -jawOpen, ry: -jawOpen * 0.55},
          {sx: 1, sy: 1, rx: -jawOpen, ry: jawOpen * 0.55},
          {sx: -1, sy: -1, rx: jawOpen * 1.1, ry: -jawOpen * 0.6},
          {sx: 1, sy: -1, rx: jawOpen * 1.1, ry: jawOpen * 0.6},
        ].map((m, mi) => (
          <group
            key={`mandible-${mi}`}
            position={[m.sx * 0.62, m.sy * 0.52, 0.92]}
            rotation={[m.rx, m.ry, 0]}
          >
            <mesh geometry={geos.mandible} position={[0, 0, 0.58]} castShadow>
              <meshStandardMaterial color={color} roughness={0.38} metalness={0.58} />
            </mesh>
            {/* Glowing mandible inner ridge */}
            <mesh position={[-m.sx * 0.14, 0, 0.62]}>
              <boxGeometry args={[0.08, 0.12, 1.1]} />
              <meshStandardMaterial
                color={magmaColor}
                emissive={magmaColor}
                emissiveIntensity={2.6}
                toneMapped={false}
              />
            </mesh>
            {/* Curved fangs */}
            {[0.42, 0.88, 1.24].map((fz, fi) => (
              <mesh
                key={fi}
                geometry={geos.fang}
                position={[-m.sx * 0.18, -m.sy * 0.18, fz]}
                rotation={[m.sy > 0 ? Math.PI - 0.25 : 0.25, 0, m.sx * 0.35]}
              >
                <meshStandardMaterial color="#e7e5e4" roughness={0.32} metalness={0.18} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Dynamic local magma glow ONLY in local/non-fast renders */}
        {!IS_FAST_RENDER && (
          <pointLight
            position={[0, 0.2, 2.2]}
            color={magmaColor}
            intensity={28}
            distance={16}
            decay={2}
          />
        )}
      </group>

      {/* Drifting ash/ember trail particles */}
      <instancedMesh ref={emberRef} args={[geos.emberGeo, undefined, emberCount]}>
        <meshBasicMaterial
          color={magmaColor}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 2. CalamityTitan
// ---------------------------------------------------------------------------

export interface CalamityTitanProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coreColor?: string;
  armorColor?: string;
  crown?: boolean;
}

export const CalamityTitan: React.FC<CalamityTitanProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  coreColor = '#38bdf8',
  armorColor = '#1e293b',
  crown = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const t = frame / safeFps;

  const seg = IS_FAST_RENDER ? 2 : 4;
  const glowTex = useMemo(() => getGlowSpriteTexture(coreColor), [coreColor]);
  const runeTex = useMemo(() => getRuneRingTexture(coreColor), [coreColor]);

  const geos = useMemo(() => {
    return {
      boot: makeRoundedBox(1.18, 0.72, 1.85, 0.16, seg),
      greave: makeRoundedBox(1.02, 2.2, 1.12, 0.22, seg),
      knee: makeRoundedBox(0.82, 0.76, 0.45, 0.14, 3),
      thigh: makeRoundedBox(0.98, 1.75, 1.05, 0.22, seg),
      pelvis: makeRoundedBox(2.45, 0.9, 1.45, 0.2, seg),
      waist: makeRoundedBox(1.85, 1.3, 1.25, 0.2, seg),
      chest: makeRoundedBox(3.45, 2.45, 1.85, 0.28, seg),
      chestPlate: makeRoundedBox(2.65, 1.75, 0.45, 0.14, 3),
      pauldronOuter: makeRoundedBox(1.85, 1.25, 1.92, 0.3, seg),
      pauldronMid: makeRoundedBox(1.5, 0.85, 1.62, 0.22, 3),
      upperArm: makeRoundedBox(0.92, 1.95, 0.96, 0.2, seg),
      gauntlet: makeRoundedBox(1.12, 2.25, 1.18, 0.22, seg),
      fist: makeRoundedBox(1.08, 0.95, 1.08, 0.24, 3),
      helm: makeRoundedBox(1.48, 1.62, 1.56, 0.3, seg),
      visor: makeRoundedBox(1.18, 0.28, 0.2, 0.06, 2),
      crownSpire: new THREE.ConeGeometry(0.16, 1.05, 6),
      horn: new THREE.ConeGeometry(0.22, 1.95, 7),
      claw: new THREE.ConeGeometry(0.09, 0.62, 6),
      capeStrip: makeRoundedBox(0.88, 5.2, 0.12, 0.04, 2),
    };
  }, [seg]);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  const breathe = Math.sin(t * 1.45) * 0.14;
  const armSway = Math.sin(t * 1.2) * 0.06;
  const corePulse = 2.6 + Math.sin(t * 3.1) * 0.55;
  const accentDark = '#0f172a';
  const trimMetal = '#64748b';

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Planted armored legs (resting cleanly at y = 0) */}
      {([-1, 1] as const).map((side) => (
        <group key={`leg-${side}`} position={[side * 1.02, 0, 0]}>
          {/* Heavy beveled boot */}
          <mesh geometry={geos.boot} position={[0, 0.36, 0.22]} castShadow receiveShadow>
            <meshStandardMaterial color={armorColor} roughness={0.34} metalness={0.72} />
          </mesh>
          {/* Ankle glow band */}
          <mesh position={[0, 0.78, 0.05]}>
            <torusGeometry args={[0.52, 0.06, 8, 16]} />
            <meshStandardMaterial
              color={coreColor}
              emissive={coreColor}
              emissiveIntensity={corePulse * 0.7}
              toneMapped={false}
            />
          </mesh>
          {/* Greave */}
          <mesh geometry={geos.greave} position={[0, 1.82, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={armorColor} roughness={0.32} metalness={0.7} />
          </mesh>
          {/* Flared knee guard */}
          <mesh
            geometry={geos.knee}
            position={[0, 2.86, 0.56]}
            rotation={[-0.18, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color={trimMetal} roughness={0.28} metalness={0.78} />
          </mesh>
          {/* Thigh */}
          <mesh geometry={geos.thigh} position={[0, 3.62, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={accentDark} roughness={0.42} metalness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Upper body assembly (breathes subtly) */}
      <group position={[0, breathe, 0]}>
        {/* Pelvis / tasset armor belt */}
        <mesh geometry={geos.pelvis} position={[0, 4.45, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={armorColor} roughness={0.34} metalness={0.7} />
        </mesh>
        {/* Glowing belt buckle sigil */}
        <mesh position={[0, 4.48, 0.78]}>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={coreColor}
            emissiveIntensity={corePulse}
            toneMapped={false}
          />
        </mesh>

        {/* Tapered waist with vertical energy conduits */}
        <mesh geometry={geos.waist} position={[0, 5.45, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={accentDark} roughness={0.48} metalness={0.55} />
        </mesh>
        {([-0.55, 0.55] as const).map((cx, ci) => (
          <mesh key={`conduit-${ci}`} position={[cx, 5.45, 0.62]}>
            <cylinderGeometry args={[0.07, 0.07, 1.18, 8]} />
            <meshStandardMaterial
              color={coreColor}
              emissive={coreColor}
              emissiveIntensity={corePulse * 0.85}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Broad layered chestplate */}
        <mesh geometry={geos.chest} position={[0, 7.15, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.74} />
        </mesh>
        <mesh geometry={geos.chestPlate} position={[0, 7.22, 0.82]} castShadow>
          <meshStandardMaterial color={trimMetal} roughness={0.26} metalness={0.82} />
        </mesh>

        {/* Glowing Rune Chest Core */}
        <group position={[0, 7.22, 1.08]}>
          <mesh rotation={[0, 0, t * 0.9]}>
            <torusGeometry args={[0.62, 0.08, 10, 24]} />
            <meshStandardMaterial
              color={coreColor}
              emissive={coreColor}
              emissiveIntensity={corePulse}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[t * 1.1, t * 1.4, 0]} scale={0.95 + Math.sin(t * 3.4) * 0.09}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive={coreColor}
              emissiveIntensity={corePulse + 0.9}
              toneMapped={false}
            />
          </mesh>
          {runeTex && (
            <mesh position={[0, 0, 0.05]} rotation={[0, 0, -t * 0.6]}>
              <planeGeometry args={[1.6, 1.6]} />
              <meshBasicMaterial
                map={runeTex}
                transparent
                opacity={0.85}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
          {glowTex && (
            <sprite position={[0, 0, 0.16]} scale={[3.4, 3.4, 1]}>
              <spriteMaterial
                map={glowTex}
                color={coreColor}
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          )}
        </group>

        {/* Floating Halo / Sigil Ring behind back */}
        <group position={[0, 7.85, -1.55]}>
          {/* Outer rotating geometric rune ring */}
          {runeTex && (
            <mesh rotation={[0, 0, t * 0.38]}>
              <planeGeometry args={[9.2, 9.2]} />
              <meshBasicMaterial
                map={runeTex}
                transparent
                opacity={0.88}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
          {/* Inner 3D glowing torus halo */}
          <mesh rotation={[0, 0, -t * 0.55]}>
            <torusGeometry args={[3.4, 0.12, 10, IS_FAST_RENDER ? 28 : 44]} />
            <meshStandardMaterial
              color={coreColor}
              emissive={coreColor}
              emissiveIntensity={corePulse}
              toneMapped={false}
            />
          </mesh>
          {/* Floating armor diamond shards around halo */}
          {Array.from({length: 8}).map((_, si) => {
            const ang = (si * Math.PI * 2) / 8 + t * 0.42;
            const r = 4.25;
            return (
              <mesh
                key={si}
                position={[Math.cos(ang) * r, Math.sin(ang) * r, 0]}
                rotation={[0, 0, ang + Math.PI / 2]}
              >
                <octahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial
                  color="#e2e8f0"
                  emissive={coreColor}
                  emissiveIntensity={corePulse * 0.9}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>

        {/* Tattered shoulder cape strips */}
        {([-0.9, 0, 0.9] as const).map((cx, ci) => (
          <mesh
            key={`cape-${ci}`}
            geometry={geos.capeStrip}
            position={[cx, 5.15, -1.02]}
            rotation={[0.16 + Math.sin(t * 2.0 + ci * 0.8) * 0.06, 0, cx * -0.08]}
            castShadow
          >
            <meshStandardMaterial color="#0f172a" roughness={0.82} metalness={0.1} />
          </mesh>
        ))}

        {/* Layered Shoulder Pauldrons & Heavy Articulated Arms */}
        {([-1, 1] as const).map((side) => (
          <group
            key={`arm-${side}`}
            position={[side * 2.28, 7.9, 0]}
            rotation={[armSway * side, 0, side * 0.14]}
          >
            {/* Outer heavy pauldron */}
            <mesh
              geometry={geos.pauldronOuter}
              position={[side * 0.25, 0.42, 0]}
              rotation={[0, 0, side * -0.22]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color={armorColor} roughness={0.28} metalness={0.78} />
            </mesh>
            {/* Mid overlapping pauldron layer */}
            <mesh
              geometry={geos.pauldronMid}
              position={[side * 0.56, -0.02, 0]}
              rotation={[0, 0, side * -0.35]}
              castShadow
            >
              <meshStandardMaterial color={trimMetal} roughness={0.26} metalness={0.82} />
            </mesh>
            {/* Upward glowing shoulder spike */}
            <mesh
              geometry={geos.horn}
              position={[side * 0.68, 1.32, -0.1]}
              rotation={[-0.22, 0, side * -0.42]}
              scale={[0.85, 0.72, 0.85]}
              castShadow
            >
              <meshStandardMaterial
                color={armorColor}
                emissive={coreColor}
                emissiveIntensity={0.95}
                roughness={0.26}
                metalness={0.76}
              />
            </mesh>

            {/* Upper arm */}
            <mesh geometry={geos.upperArm} position={[side * 0.32, -1.05, 0]} castShadow>
              <meshStandardMaterial color={accentDark} roughness={0.44} metalness={0.6} />
            </mesh>
            {/* Elbow glowing ring */}
            <mesh position={[side * 0.32, -1.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.48, 0.06, 8, 14]} />
              <meshStandardMaterial
                color={coreColor}
                emissive={coreColor}
                emissiveIntensity={corePulse * 0.75}
                toneMapped={false}
              />
            </mesh>
            {/* Forearm gauntlet */}
            <group position={[side * 0.36, -2.05, 0.14]} rotation={[-0.28 + armSway * 0.8, 0, 0]}>
              <mesh geometry={geos.gauntlet} position={[0, -1.02, 0]} castShadow receiveShadow>
                <meshStandardMaterial color={armorColor} roughness={0.3} metalness={0.76} />
              </mesh>
              {/* Gauntlet energy strip */}
              <mesh position={[side * 0.54, -1.02, 0.2]}>
                <boxGeometry args={[0.1, 1.45, 0.24]} />
                <meshStandardMaterial
                  color={coreColor}
                  emissive={coreColor}
                  emissiveIntensity={corePulse}
                  toneMapped={false}
                />
              </mesh>
              {/* Fist + claws */}
              <mesh geometry={geos.fist} position={[0, -2.36, 0.06]} castShadow>
                <meshStandardMaterial color={trimMetal} roughness={0.3} metalness={0.8} />
              </mesh>
              {[-0.28, 0, 0.28].map((fx, fi) => (
                <mesh
                  key={fi}
                  geometry={geos.claw}
                  position={[fx, -2.98, 0.32]}
                  rotation={[0.25, 0, 0]}
                >
                  <meshStandardMaterial
                    color="#e2e8f0"
                    emissive={coreColor}
                    emissiveIntensity={0.65}
                    roughness={0.22}
                    metalness={0.85}
                  />
                </mesh>
              ))}
            </group>
          </group>
        ))}

        {/* Horned / Crowned Helm */}
        <group position={[0, 9.28, 0.08]}>
          <mesh geometry={geos.helm} castShadow receiveShadow>
            <meshStandardMaterial color={armorColor} roughness={0.28} metalness={0.8} />
          </mesh>
          {/* Glowing visor / eyes */}
          <mesh geometry={geos.visor} position={[0, 0.12, 0.74]}>
            <meshStandardMaterial
              color="#ffffff"
              emissive={coreColor}
              emissiveIntensity={corePulse + 0.8}
              toneMapped={false}
            />
          </mesh>
          {glowTex && (
            <sprite position={[0, 0.12, 0.92]} scale={[2.6, 1.15, 1]}>
              <spriteMaterial
                map={glowTex}
                color={coreColor}
                transparent
                opacity={0.72}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          )}
          {/* Swept side horns */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={`helmhorn-${side}`}
              geometry={geos.horn}
              position={[side * 0.86, 0.65, -0.18]}
              rotation={[-0.45, side * -0.25, side * -0.58]}
              castShadow
            >
              <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.72} />
            </mesh>
          ))}

          {/* Optional floating Crown */}
          {crown && (
            <group position={[0, 1.18 + Math.sin(t * 2.2) * 0.1, 0]} rotation={[0, t * 0.45, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.92, 0.08, 8, 24]} />
                <meshStandardMaterial
                  color="#facc15"
                  emissive={coreColor}
                  emissiveIntensity={1.6}
                  roughness={0.2}
                  metalness={0.9}
                  toneMapped={false}
                />
              </mesh>
              {[0, 1, 2, 3, 4].map((ci) => {
                const a = (ci * Math.PI * 2) / 5;
                const tall = ci === 0 ? 1.3 : 0.92;
                return (
                  <mesh
                    key={ci}
                    geometry={geos.crownSpire}
                    position={[Math.cos(a) * 0.92, tall * 0.45, Math.sin(a) * 0.92]}
                    scale={[0.85, tall, 0.85]}
                  >
                    <meshStandardMaterial
                      color="#fde047"
                      emissive="#f59e0b"
                      emissiveIntensity={1.1}
                      roughness={0.22}
                      metalness={0.88}
                      toneMapped={false}
                    />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>

        {/* Rim/Core fill light only outside fast CI renders */}
        {!IS_FAST_RENDER && (
          <pointLight
            position={[0, 7.2, 3.2]}
            color={coreColor}
            intensity={24}
            distance={18}
            decay={2}
          />
        )}
      </group>
    </group>
  );
};
