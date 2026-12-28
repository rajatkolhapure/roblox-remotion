import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type ProceduralPartShape = 'box' | 'cylinder' | 'sphere' | 'cone' | 'torus' | 'label';

export interface ProceduralPropPart {
  shape: ProceduralPartShape;
  pos?: [number, number, number];
  rot?: [number, number, number];
  size?: [number, number, number];
  color?: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  text?: string;
  textColor?: string;
}

export interface ProceduralStoryPropProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  idleAnim?: 'none' | 'spin' | 'bob' | 'pulse';
  parts?: ProceduralPropPart[];
}

const MAX_PARTS = 16;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function safeColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (HEX_COLOR_RE.test(trimmed)) return trimmed;
  if (/^[a-zA-Z]{3,20}$/.test(trimmed)) return trimmed;
  return fallback;
}

function createLabelTexture(text: string, bg: string, fg: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  const clean = text.trim().slice(0, 28) || 'ITEM';
  let fontSize = 68;
  if (clean.length > 12) fontSize = 52;
  if (clean.length > 18) fontSize = 40;
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, Segoe UI, sans-serif`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const ProceduralPartMesh: React.FC<{part: ProceduralPropPart}> = ({part}) => {
  const pos: [number, number, number] = [
    clampNum(part.pos?.[0], -4, 4, 0),
    clampNum(part.pos?.[1], -2, 6, 0.5),
    clampNum(part.pos?.[2], -4, 4, 0),
  ];
  const rot: [number, number, number] = [
    clampNum(part.rot?.[0], -Math.PI * 2, Math.PI * 2, 0),
    clampNum(part.rot?.[1], -Math.PI * 2, Math.PI * 2, 0),
    clampNum(part.rot?.[2], -Math.PI * 2, Math.PI * 2, 0),
  ];
  const sx = clampNum(part.size?.[0], 0.04, 4.0, 0.8);
  const sy = clampNum(part.size?.[1], 0.04, 4.0, 0.8);
  const sz = clampNum(part.size?.[2], 0.04, 4.0, 0.8);

  const color = safeColor(part.color, '#94a3b8');
  const roughness = clampNum(part.roughness, 0.08, 1.0, 0.65);
  const metalness = clampNum(part.metalness, 0.0, 1.0, 0.08);
  const emissive = part.emissive ? safeColor(part.emissive, '#000000') : '#000000';
  const emissiveIntensity = part.emissive
    ? clampNum(part.emissiveIntensity, 0, 2.2, 0.7)
    : 0;

  const boxGeo = useMemo(() => {
    if (part.shape !== 'box') return null;
    const radius = Math.min(sx, sy, sz) * 0.14;
    return new RoundedBoxGeometry(sx, sy, sz, 3, Math.max(0.015, Math.min(0.12, radius)));
  }, [part.shape, sx, sy, sz]);

  const labelTex = useMemo(() => {
    if (part.shape !== 'label') return null;
    return createLabelTexture(
      String(part.text || 'PROP'),
      color,
      safeColor(part.textColor, '#ffffff'),
    );
  }, [part.shape, part.text, color, part.textColor]);

  if (part.shape === 'label') {
    return (
      <mesh position={pos} rotation={rot} castShadow receiveShadow>
        <boxGeometry args={[sx, sy, Math.min(0.12, sz)]} />
        <meshStandardMaterial
          color={labelTex ? '#ffffff' : color}
          map={labelTex || undefined}
          roughness={0.55}
          metalness={0.05}
        />
      </mesh>
    );
  }

  if (part.shape === 'box' && boxGeo) {
    return (
      <mesh position={pos} rotation={rot} geometry={boxGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    );
  }

  if (part.shape === 'cylinder') {
    return (
      <mesh position={pos} rotation={rot} castShadow receiveShadow>
        <cylinderGeometry args={[sx * 0.5, sz * 0.5, sy, 20]} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    );
  }

  if (part.shape === 'sphere') {
    return (
      <mesh position={pos} rotation={rot} scale={[sx, sy, sz]} castShadow receiveShadow>
        <sphereGeometry args={[0.5, 20, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    );
  }

  if (part.shape === 'cone') {
    return (
      <mesh position={pos} rotation={rot} castShadow receiveShadow>
        <coneGeometry args={[sx * 0.5, sy, 20]} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    );
  }

  if (part.shape === 'torus') {
    return (
      <mesh position={pos} rotation={rot} castShadow receiveShadow>
        <torusGeometry args={[sx * 0.45, clampNum(sz, 0.04, 0.45, 0.1), 14, 28]} />
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    );
  }

  return null;
};

export const ProceduralStoryProp: React.FC<ProceduralStoryPropProps> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  idleAnim = 'none',
  parts = [],
}) => {
  const frame = useCurrentFrame();
  const safeParts = Array.isArray(parts) ? parts.slice(0, MAX_PARTS) : [];
  if (safeParts.length === 0) return null;

  const baseScale = clampNum(scale, 0.3, 3.0, 1);
  const bobY = idleAnim === 'bob' ? Math.sin(frame * 0.07) * 0.14 : 0;
  const spinY = idleAnim === 'spin' ? frame * 0.025 : 0;
  const pulseMul = idleAnim === 'pulse' ? 1 + Math.sin(frame * 0.1) * 0.06 : 1;

  return (
    <group
      position={[position[0], position[1] + bobY, position[2]]}
      rotation={[rotation[0], rotation[1] + spinY, rotation[2]]}
      scale={baseScale * pulseMul}
    >
      {safeParts.map((part, idx) => (
        <ProceduralPartMesh key={`${part.shape}-${idx}`} part={part} />
      ))}
    </group>
  );
};
