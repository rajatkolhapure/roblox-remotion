import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

export type ShoppingMallTimeOfDay = 'day' | 'sunset' | 'evening';

/**
 * Rounded box helper enforcing repository visual standards:
 * - Zero sharp `<boxGeometry>`
 * - Default radius >= 0.09 (clamped safely for thin trim profiles)
 * - Default segments = 4
 * - Automatic GPU geometry disposal on unmount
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

/**
 * Clean geometric mall directory map texture — zero text/gibberish, pure minimalist
 * color-coded floor-plan graphics matching the four boutiques, fountain, and escalators.
 */
function makeDirectoryMapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Dark obsidian UI backing
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 768);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 2;
  for (let gx = 48; gx < 512; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 768);
    ctx.stroke();
  }
  for (let gy = 48; gy < 768; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(512, gy);
    ctx.stroke();
  }

  // Champagne-brass top header bar (clean icon bars, no text)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 28, 456, 84);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(28, 108, 456, 6);
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(72, 70, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(72, 70, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(108, 58, 176, 12);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(108, 78, 104, 8);

  // Floor plan outer frame
  const drawRoundRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string,
    stroke?: string,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  };

  drawRoundRect(36, 144, 440, 468, 26, '#172033', '#334155');

  // Escalator stripe bar at north end
  drawRoundRect(164, 170, 184, 50, 10, '#334155', '#64748b');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < 4 ? '#34d399' : '#38bdf8';
    ctx.fillRect(182 + i * 20, 182, 10, 26);
  }

  // Four boutique wing blocks matching scene colors
  drawRoundRect(58, 232, 102, 148, 14, '#1e3a8a', '#f59e0b'); // West back: Jewelry
  drawRoundRect(58, 412, 102, 148, 14, '#334155', '#d4af37'); // West front: Fashion
  drawRoundRect(352, 232, 102, 148, 14, '#e7d7c9', '#c9a25e'); // East back: Perfume
  drawRoundRect(352, 412, 102, 148, 14, '#9a3412', '#f59e0b'); // East front: Sneakers

  // Minimal geometric wing symbols
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(109, 306, 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.moveTo(109, 460);
  ctx.lineTo(131, 486);
  ctx.lineTo(109, 512);
  ctx.lineTo(87, 486);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(403, 306, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(381, 496);
  ctx.lineTo(403, 470);
  ctx.lineTo(425, 496);
  ctx.stroke();

  // Center atrium fountain icon
  ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.beginPath();
  ctx.arc(256, 368, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 368, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(256, 368, 18, 0, Math.PI * 2);
  ctx.fill();

  // "You are here" glowing gold pin near kiosk position
  ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
  ctx.beginPath();
  ctx.arc(318, 306, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(318, 306, 10, 0, Math.PI * 2);
  ctx.fill();

  // Clean bottom color-dot legend bars
  const legendColors = ['#3b82f6', '#d4af37', '#e7d7c9', '#f97316'];
  legendColors.forEach((col, i) => {
    const colIdx = i % 2;
    const rowIdx = Math.floor(i / 2);
    const lx = 58 + colIdx * 212;
    const ly = 648 + rowIdx * 48;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(lx + 12, ly + 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(lx + 36, ly + 6, 124, 10);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable stylized rounded indoor ornamental tree seated at local y = 0.
 */
const IndoorTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  withPlanter?: boolean;
}> = ({position, scale = 1, withPlanter = false}) => (
  <group position={position} scale={scale}>
    {withPlanter && (
      <group>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.72, 1.1, 20]} />
          <NoiseMaterial kind="concrete" color="#e5ded2" roughness={0.42} bumpScale={0.04} />
        </mesh>
        <mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.08, 10, 24]} />
          <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <cylinderGeometry args={[0.82, 0.82, 0.08, 16]} />
          <NoiseMaterial kind="bark" color="#3f2e21" roughness={0.92} />
        </mesh>
      </group>
    )}
    <group position={[0, withPlanter ? 1.02 : 0, 0]}>
      {/* Sculpted curved bark trunk */}
      <mesh position={[0, 0.9, 0]} rotation={[0.04, 0, -0.05]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 1.85, 12]} />
        <NoiseMaterial kind="bark" color="#5c402c" repeat={[1, 2]} roughness={0.88} />
      </mesh>
      <mesh position={[0.14, 2.15, 0.06]} rotation={[0.08, 0.2, -0.26]} castShadow>
        <cylinderGeometry args={[0.11, 0.16, 1.25, 10]} />
        <NoiseMaterial kind="bark" color="#5c402c" roughness={0.88} />
      </mesh>
      <mesh position={[-0.22, 2.08, -0.1]} rotation={[-0.12, 0, 0.34]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 1.1, 10]} />
        <NoiseMaterial kind="bark" color="#5c402c" roughness={0.88} />
      </mesh>
      <mesh position={[0.04, 2.25, -0.22]} rotation={[-0.28, 0, -0.06]} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 1.05, 10]} />
        <NoiseMaterial kind="bark" color="#5c402c" roughness={0.88} />
      </mesh>
      {/* Layered rounded foliage clusters */}
      <mesh position={[0, 3.35, 0]} castShadow>
        <sphereGeometry args={[1.18, 16, 14]} />
        <NoiseMaterial kind="foliage" color="#2d6a4f" repeat={[2, 2]} roughness={0.82} />
      </mesh>
      <mesh position={[0.72, 2.95, 0.28]} castShadow>
        <sphereGeometry args={[0.88, 14, 12]} />
        <NoiseMaterial kind="foliage" color="#40916c" repeat={[2, 2]} roughness={0.82} />
      </mesh>
      <mesh position={[-0.78, 2.86, -0.26]} castShadow>
        <sphereGeometry args={[0.84, 14, 12]} />
        <NoiseMaterial kind="foliage" color="#1b4332" repeat={[2, 2]} roughness={0.84} />
      </mesh>
      <mesh position={[0.18, 3.05, -0.78]} castShadow>
        <sphereGeometry args={[0.8, 14, 12]} />
        <NoiseMaterial kind="foliage" color="#52b788" repeat={[2, 2]} roughness={0.8} />
      </mesh>
      <mesh position={[-0.36, 3.92, 0.26]} castShadow>
        <sphereGeometry args={[0.74, 14, 12]} />
        <NoiseMaterial kind="foliage" color="#40916c" repeat={[2, 2]} roughness={0.82} />
      </mesh>
      <mesh position={[0.38, 3.82, -0.18]} castShadow>
        <sphereGeometry args={[0.66, 14, 12]} />
        <NoiseMaterial kind="foliage" color="#74c69d" repeat={[2, 2]} roughness={0.78} />
      </mesh>
    </group>
  </group>
);

/**
 * Stylized rounded boutique display mannequin on a stone/brass pedestal.
 */
const DisplayMannequin: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  outfitColor: string;
  accentColor: string;
}> = ({position, rotationY = 0, outfitColor, accentColor}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Pedestal */}
    <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.56, 0.62, 0.56, 18]} />
      <NoiseMaterial kind="concrete" color="#f5f0e6" roughness={0.28} bumpScale={0.03} />
    </mesh>
    <mesh position={[0, 0.57, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.56, 0.035, 8, 22]} />
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.84} roughness={0.24} />
    </mesh>
    {/* Support pole */}
    <mesh position={[0, 0.85, 0]}>
      <cylinderGeometry args={[0.045, 0.055, 0.56, 8]} />
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.85} roughness={0.22} />
    </mesh>
    {/* Legs */}
    <mesh position={[-0.13, 1.32, 0]}>
      <capsuleGeometry args={[0.09, 0.66, 6, 10]} />
      <NoiseMaterial kind="fabric" color="#1e293b" roughness={0.78} />
    </mesh>
    <mesh position={[0.13, 1.32, 0]}>
      <capsuleGeometry args={[0.09, 0.66, 6, 10]} />
      <NoiseMaterial kind="fabric" color="#1e293b" roughness={0.78} />
    </mesh>
    {/* Tailored torso */}
    <RBox args={[0.52, 0.78, 0.3]} radius={0.1} position={[0, 2.02, 0]}>
      <NoiseMaterial kind="fabric" color={outfitColor} roughness={0.76} />
    </RBox>
    {/* Collar/scarf accent */}
    <mesh position={[0, 2.38, 0.02]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
      <torusGeometry args={[0.17, 0.055, 8, 16]} />
      <NoiseMaterial kind="fabric" color={accentColor} roughness={0.68} />
    </mesh>
    {/* Sleeves */}
    <mesh position={[-0.32, 1.98, 0]} rotation={[0, 0, 0.14]}>
      <capsuleGeometry args={[0.075, 0.56, 6, 10]} />
      <NoiseMaterial kind="fabric" color={outfitColor} roughness={0.76} />
    </mesh>
    <mesh position={[0.32, 1.98, 0]} rotation={[0, 0, -0.14]}>
      <capsuleGeometry args={[0.075, 0.56, 6, 10]} />
      <NoiseMaterial kind="fabric" color={outfitColor} roughness={0.76} />
    </mesh>
    {/* Sculpted matte mannequin head */}
    <mesh position={[0, 2.68, 0]}>
      <sphereGeometry args={[0.21, 14, 12]} />
      <NoiseMaterial kind="concrete" color="#e8dfd3" roughness={0.42} bumpScale={0.02} />
    </mesh>
  </group>
);

/**
 * Curved luxury mall bench assembled from angled rounded oak slat segments,
 * cream terrazzo plinth, and brushed champagne-brass armrests.
 */
const CurvedMallBench: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => {
  const segAngles = [-0.28, 0, 0.28];
  const arcR = 3.8;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {segAngles.map((ang, i) => {
        const px = Math.sin(ang) * arcR - Math.sin(0) * arcR;
        const pz = Math.cos(ang) * arcR - arcR;
        return (
          <group key={i} position={[px, 0, pz]} rotation={[0, ang, 0]}>
            {/* Cream terrazzo curved plinth */}
            <RBox args={[1.18, 0.54, 1.06]} radius={0.1} position={[0, 0.27, 0]}>
              <NoiseMaterial kind="concrete" color="#e6dfd3" roughness={0.34} bumpScale={0.04} />
            </RBox>
            {/* Recessed brass toe-kick strip */}
            <RBox args={[1.12, 0.08, 1.1]} radius={0.08} position={[0, 0.06, 0]}>
              <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.82} roughness={0.26} />
            </RBox>
            {/* Rounded warm oak slatted seat */}
            <RBox args={[1.22, 0.18, 1.14]} radius={0.09} position={[0, 0.62, 0]}>
              <NoiseMaterial kind="wood" color="#a16c3e" repeat={[2, 1]} roughness={0.48} />
            </RBox>
            {/* Sculpted backrest cushion on center & outer segments */}
            <RBox args={[1.14, 0.44, 0.24]} radius={0.09} position={[0, 0.96, -0.44]} rotation={[-0.14, 0, 0]}>
              <NoiseMaterial kind="fabric" color="#475569" roughness={0.78} />
            </RBox>
          </group>
        );
      })}
      {/* Brushed brass end armrests */}
      {[-0.42, 0.42].map((ang, idx) => {
        const px = Math.sin(ang) * arcR;
        const pz = Math.cos(ang) * arcR - arcR;
        return (
          <group key={idx} position={[px, 0, pz]} rotation={[0, ang, 0]}>
            <RBox args={[0.16, 0.36, 0.88]} radius={0.08} position={[0, 0.82, 0.04]}>
              <NoiseMaterial kind="metal" color="#d4af37" metalness={0.84} roughness={0.24} />
            </RBox>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Sleek cylindrical brass & walnut mall waste bin tucked near bench ends.
 */
const MallBin: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.38, 0.35, 1.36, 18]} />
      <NoiseMaterial kind="wood" color="#4a3525" roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.36, 0]}>
      <cylinderGeometry args={[0.4, 0.4, 0.14, 18]} />
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.85} roughness={0.24} />
    </mesh>
    <mesh position={[0, 1.44, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.39, 0.39, 0.16, 18]} />
      <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.82} roughness={0.26} />
    </mesh>
  </group>
);

/**
 * Fluted luxury atrium column with champagne-brass base collar and capital.
 */
const AtriumColumn: React.FC<{
  position: [number, number, number];
  height?: number;
  radius?: number;
}> = ({position, height = 12.6, radius = 0.56}) => (
  <group position={position}>
    <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius * 1.03, height, 20]} />
      <NoiseMaterial kind="concrete" color="#ebe4d7" repeat={[2, 6]} roughness={0.32} bumpScale={0.04} />
    </mesh>
    {/* Base plinth & brass ring */}
    <mesh position={[0, 0.32, 0]} castShadow>
      <cylinderGeometry args={[radius * 1.24, radius * 1.3, 0.64, 20]} />
      <NoiseMaterial kind="concrete" color="#273040" roughness={0.36} />
    </mesh>
    <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius * 1.12, 0.075, 10, 24]} />
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
    </mesh>
    {/* Mezzanine band collar at y = 5.75 */}
    <mesh position={[0, 5.72, 0]}>
      <cylinderGeometry args={[radius * 1.22, radius * 1.22, 0.42, 20]} />
      <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.84} roughness={0.24} />
    </mesh>
    {/* Upper capital */}
    <mesh position={[0, height - 0.35, 0]}>
      <cylinderGeometry args={[radius * 1.32, radius * 1.12, 0.7, 20]} />
      <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.82} roughness={0.25} />
    </mesh>
  </group>
);

/**
 * Glass balustrade railing run along mezzanine open edge. Local floor y = 0,
 * spans along X from -length/2 to +length/2.
 */
const GlassBalustrade: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  length: number;
  height?: number;
}> = ({position, rotationY = 0, length, height = 1.48}) => {
  const numPosts = Math.max(2, Math.round(length / 3.4) + 1);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bottom shoe channel */}
      <RBox args={[length, 0.18, 0.24]} radius={0.08} position={[0, 0.09, 0]}>
        <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.84} roughness={0.24} />
      </RBox>
      {/* Glass pane */}
      <RBox args={[length - 0.16, height - 0.22, 0.12]} radius={0.08} position={[0, height * 0.52, 0]} castShadow={false}>
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.24}
          roughness={0.08}
          metalness={0.12}
          depthWrite={false}
        />
      </RBox>
      {/* Rounded brushed-brass handrail */}
      <RBox args={[length + 0.08, 0.18, 0.24]} radius={0.09} position={[0, height, 0]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.2} />
      </RBox>
      {/* Stanchion posts */}
      {Array.from({length: numPosts}).map((_, i) => {
        const px = -length / 2 + (i / (numPosts - 1)) * length;
        return (
          <mesh key={i} position={[px, height / 2, 0]}>
            <cylinderGeometry args={[0.06, 0.06, height, 10]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Single slanted escalator rising along +X from (x0, 0) to (x1, rise).
 * Built with flat horizontal metallic steps, glass inner balustrades,
 * curved rounded rubber handrails, landing aprons, and under-deck warm LED trim.
 */
const SingleEscalator: React.FC<{
  zCenter: number;
  x0: number;
  x1: number;
  rise: number;
  goingUp: boolean;
}> = ({zCenter, x0, x1, rise, goingUp}) => {
  const dx = x1 - x0;
  const length = Math.hypot(dx, rise);
  const theta = Math.atan2(rise, dx);
  const cx = (x0 + x1) * 0.5;
  const cy = rise * 0.5;
  const numSteps = 26;
  const stepDepth = dx / numSteps;
  const stepRise = rise / numSteps;
  const dirColor = goingUp ? '#22c55e' : '#38bdf8';

  return (
    <group position={[0, 0, zCenter]}>
      {/* Inclined steel truss housing beneath treads */}
      <group position={[cx, cy, 0]} rotation={[0, 0, theta]}>
        <RBox args={[length + 0.5, 0.88, 1.56]} radius={0.09} position={[0, -0.58, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.3} />
        </RBox>
        {/* Champagne-brass side skirt trim */}
        {[-0.81, 0.81].map((sz) => (
          <RBox key={sz} args={[length + 0.45, 0.24, 0.14]} radius={0.08} position={[0, -0.18, sz]}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.85} roughness={0.22} />
          </RBox>
        ))}
        {/* Soft recessed LED cove strip under deck */}
        <RBox args={[length - 0.6, 0.12, 1.1]} radius={0.08} position={[0, -1.03, 0]} castShadow={false}>
          <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.1} />
        </RBox>
        {/* Slanted tempered glass balustrades + rounded rubber handrails */}
        {[-0.74, 0.74].map((sz) => (
          <group key={sz}>
            <RBox args={[length + 0.2, 1.16, 0.12]} radius={0.08} position={[0, 0.68, sz]} castShadow={false}>
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.26}
                roughness={0.08}
                metalness={0.1}
                depthWrite={false}
              />
            </RBox>
            {/* Rounded dark handrail tube */}
            <RBox args={[length + 0.34, 0.18, 0.22]} radius={0.09} position={[0, 1.32, sz]}>
              <NoiseMaterial kind="metal" color="#111827" metalness={0.25} roughness={0.36} />
            </RBox>
          </group>
        ))}
      </group>

      {/* Flat horizontal stepped metallic treads */}
      {Array.from({length: numSteps}).map((_, i) => {
        const sx = x0 + (i + 0.5) * stepDepth;
        const sy = (i + 0.5) * stepRise;
        return (
          <RBox
            key={i}
            args={[stepDepth + 0.08, stepRise + 0.08, 1.26]}
            radius={0.08}
            position={[sx, sy, 0]}
          >
            <NoiseMaterial
              kind="metal"
              color={i % 2 === 0 ? '#64748b' : '#475569'}
              metalness={0.78}
              roughness={0.32}
            />
          </RBox>
        );
      })}

      {/* Bottom landing comb-plate apron + rounded handrail turn-back */}
      <RBox args={[1.65, 0.18, 1.66]} radius={0.08} position={[x0 - 0.75, 0.09, 0]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.8} roughness={0.28} />
      </RBox>
      <RBox args={[0.42, 0.12, 0.58]} radius={0.08} position={[x0 - 1.28, 0.16, 0]} castShadow={false}>
        <meshStandardMaterial color={dirColor} emissive={dirColor} emissiveIntensity={1.6} />
      </RBox>
      {[-0.74, 0.74].map((sz) => (
        <group key={`bot-${sz}`}>
          <RBox args={[1.1, 0.18, 0.22]} radius={0.09} position={[x0 - 0.5, 1.22, sz]}>
            <NoiseMaterial kind="metal" color="#111827" metalness={0.25} roughness={0.36} />
          </RBox>
          <mesh position={[x0 - 1.0, 0.64, sz]}>
            <cylinderGeometry args={[0.1, 0.1, 1.2, 12]} />
            <NoiseMaterial kind="metal" color="#111827" metalness={0.3} roughness={0.36} />
          </mesh>
        </group>
      ))}

      {/* Top landing rounded handrail return stub */}
      {[-0.74, 0.74].map((sz) => (
        <group key={`top-${sz}`}>
          <RBox args={[0.92, 0.18, 0.22]} radius={0.09} position={[x1 + 0.42, rise + 1.22, sz]}>
            <NoiseMaterial kind="metal" color="#111827" metalness={0.25} roughness={0.36} />
          </RBox>
          <mesh position={[x1 + 0.84, rise + 0.64, sz]}>
            <cylinderGeometry args={[0.1, 0.1, 1.2, 12]} />
            <NoiseMaterial kind="metal" color="#111827" metalness={0.3} roughness={0.36} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Centerpiece Circular Fountain & Planter with glowing water rim, animated ripples,
 * gentle arching water jets, and hero multi-cluster indoor ornamental tree.
 */
const CenterpieceFountain: React.FC<{position: [number, number, number]}> = ({position}) => {
  const frame = useCurrentFrame();

  return (
    <group position={position}>
      {/* Grounded outer dark slate step ring */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.92, 3.04, 0.2, 36]} />
        <NoiseMaterial kind="concrete" color="#273040" roughness={0.32} bumpScale={0.04} />
      </mesh>
      {/* Cream marble fountain wall */}
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.68, 2.74, 0.56, 36]} />
        <NoiseMaterial kind="concrete" color="#ece4d6" repeat={[4, 1]} roughness={0.28} bumpScale={0.03} />
      </mesh>
      {/* Rounded stone coping lip */}
      <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[2.52, 0.22, 14, 42]} />
        <NoiseMaterial kind="concrete" color="#f5efe4" roughness={0.24} bumpScale={0.03} />
      </mesh>
      {/* Recessed brass accent band */}
      <mesh position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.72, 0.055, 10, 40]} />
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* Luminous aqua water surface */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[2.38, 2.38, 0.08, 36]} />
        <meshStandardMaterial
          color="#0284c7"
          emissive="#0ea5e9"
          emissiveIntensity={0.62}
          roughness={0.08}
          metalness={0.25}
        />
      </mesh>
      {/* Glowing submerged water rim ring */}
      <mesh position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.22, 0.06, 10, 40]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={2.1}
        />
      </mesh>

      {/* Deterministic animated ripple rings */}
      {[0, 1, 2].map((i) => {
        const phase = (frame * 0.014 + i * 0.33) % 1;
        const r = 1.32 + phase * 0.9;
        return (
          <mesh key={i} position={[0, 0.702, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.025, 8, 32]} />
            <meshBasicMaterial
              color="#bae6fd"
              transparent
              opacity={(1 - phase) * 0.42}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* 8 gentle arcing fountain water jets */}
      {Array.from({length: 8}).map((_, i) => {
        const ang = (i / 8) * Math.PI * 2;
        const shimmer = 0.28 + Math.sin(frame * 0.22 + i * 1.4) * 0.08;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[1.28, 1.06, 0]} rotation={[0, 0, -0.35]}>
              <cylinderGeometry args={[0.04, 0.055, 0.16, 8]} />
              <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[1.72, 0.86, 0]} rotation={[0, 0, 0.12]}>
              <torusGeometry args={[0.48, 0.036, 8, 16, Math.PI * 0.85]} />
              <meshBasicMaterial color="#e0f2fe" transparent opacity={shimmer} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* Central elevated stone planter island */}
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.24, 1.38, 1.08, 28]} />
        <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[3, 1]} roughness={0.34} />
      </mesh>
      <mesh position={[0, 1.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.14, 10, 32]} />
        <NoiseMaterial kind="concrete" color="#f5efe4" roughness={0.26} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[1.14, 1.14, 0.12, 24]} />
        <NoiseMaterial kind="bark" color="#3d2c1f" roughness={0.94} />
      </mesh>

      {/* Low ornamental shrubs nestled around the hero tree */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.72, 1.68, Math.sin(a) * 0.72]} castShadow>
            <sphereGeometry args={[0.42, 12, 10]} />
            <NoiseMaterial
              kind="foliage"
              color={i % 2 === 0 ? '#2d6a4f' : '#52b788'}
              repeat={[2, 2]}
            />
          </mesh>
        );
      })}

      {/* Hero indoor centerpiece tree rising gracefully into the atrium */}
      <IndoorTree position={[0, 1.36, 0]} scale={1.18} />
    </group>
  );
};

type BoutiqueTheme = 'fashion' | 'jewelry' | 'sneakers' | 'perfume';

/**
 * Stylized luxury boutique storefront facade. Local origin at floor y = 0,
 * front glass face at local z = 0, recessed display interior extends to z = -2.1.
 * Total width along local X = 7.8 units.
 */
const BoutiqueStorefront: React.FC<{
  position: [number, number, number];
  rotationY: number;
  theme: BoutiqueTheme;
  lightsOn: boolean;
}> = ({position, rotationY, theme, lightsOn}) => {
  const palette = {
    fashion: {
      surround: '#262b38',
      trim: '#d4af37',
      backWall: '#f5efe6',
      glow: '#fde68a',
      door: '#111827',
    },
    jewelry: {
      surround: '#172554',
      trim: '#f59e0b',
      backWall: '#1e293b',
      glow: '#fef08a',
      door: '#0f172a',
    },
    sneakers: {
      surround: '#c7b8a3',
      trim: '#b45309',
      backWall: '#f8f2e8',
      glow: '#fed7aa',
      door: '#292524',
    },
    perfume: {
      surround: '#e9dfd5',
      trim: '#c9a25e',
      backWall: '#faf3ec',
      glow: '#fde4cf',
      door: '#3b2e26',
    },
  }[theme];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Recessed boutique backing wall, side walls, floor & warm soffit */}
      <RBox args={[7.8, 5.4, 0.28]} radius={0.08} position={[0, 2.7, -2.06]} receiveShadow>
        <NoiseMaterial kind="stucco" color={palette.backWall} repeat={[3, 2]} roughness={0.62} />
      </RBox>
      <RBox args={[0.3, 5.4, 2.3]} radius={0.08} position={[-3.75, 2.7, -0.95]}>
        <NoiseMaterial kind="concrete" color={palette.surround} roughness={0.42} />
      </RBox>
      <RBox args={[0.3, 5.4, 2.3]} radius={0.08} position={[3.75, 2.7, -0.95]}>
        <NoiseMaterial kind="concrete" color={palette.surround} roughness={0.42} />
      </RBox>
      {/* Warm illuminated interior window back panel */}
      <mesh position={[-1.05, 2.45, -1.88]}>
        <planeGeometry args={[4.8, 3.25]} />
        <meshStandardMaterial
          color={palette.backWall}
          emissive={palette.glow}
          emissiveIntensity={lightsOn ? 0.58 : 0.08}
          roughness={0.78}
        />
      </mesh>
      {/* Soft warm overhead display light bar */}
      <RBox args={[4.7, 0.14, 0.28]} radius={0.08} position={[-1.05, 4.08, -0.7]} castShadow={false}>
        <meshStandardMaterial
          color="#fef9c3"
          emissive={palette.glow}
          emissiveIntensity={lightsOn ? 2.0 : 0.1}
        />
      </RBox>

      {/* Storefront outer frame & thick fascia cornice */}
      <RBox args={[7.96, 1.24, 0.58]} radius={0.1} position={[0, 4.82, 0.02]}>
        <NoiseMaterial kind="concrete" color={palette.surround} repeat={[3, 1]} roughness={0.34} />
      </RBox>
      <RBox args={[7.98, 0.18, 0.66]} radius={0.08} position={[0, 4.18, 0.06]}>
        <NoiseMaterial kind="metal" color={palette.trim} metalness={0.86} roughness={0.22} />
      </RBox>
      <RBox args={[7.98, 0.16, 0.66]} radius={0.08} position={[0, 5.42, 0.06]}>
        <NoiseMaterial kind="metal" color={palette.trim} metalness={0.86} roughness={0.22} />
      </RBox>
      {/* Grounded window knee-wall plinth + recessed interior display stage floor */}
      <RBox args={[5.1, 0.68, 0.42]} radius={0.09} position={[-1.05, 0.34, 0]}>
        <NoiseMaterial kind="concrete" color={palette.surround} roughness={0.36} />
      </RBox>
      <RBox args={[5.05, 0.68, 1.92]} radius={0.08} position={[-1.05, 0.34, -1.04]} receiveShadow>
        <NoiseMaterial kind="concrete" color={palette.backWall} roughness={0.32} />
      </RBox>
      <RBox args={[5.16, 0.14, 0.48]} radius={0.08} position={[-1.05, 0.72, 0]}>
        <NoiseMaterial kind="metal" color={palette.trim} metalness={0.84} roughness={0.24} />
      </RBox>
      {/* Window dividing mullion & doorway pilasters */}
      <RBox args={[0.26, 3.6, 0.42]} radius={0.08} position={[1.55, 2.4, 0]}>
        <NoiseMaterial kind="metal" color={palette.trim} metalness={0.84} roughness={0.24} />
      </RBox>
      <RBox args={[0.38, 4.2, 0.46]} radius={0.08} position={[-3.68, 2.1, 0]}>
        <NoiseMaterial kind="concrete" color={palette.surround} roughness={0.36} />
      </RBox>
      <RBox args={[0.38, 4.2, 0.46]} radius={0.08} position={[3.68, 2.1, 0]}>
        <NoiseMaterial kind="concrete" color={palette.surround} roughness={0.36} />
      </RBox>

      {/* Recessed Glass Display Window Pane */}
      <RBox args={[4.82, 3.3, 0.12]} radius={0.08} position={[-1.05, 2.45, -0.02]} castShadow={false}>
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.14}
          roughness={0.08}
          metalness={0.15}
          depthWrite={false}
        />
      </RBox>

      {/* Double Boutique Entry Doors */}
      <group position={[2.62, 0, -0.08]}>
        <RBox args={[1.9, 3.82, 0.14]} radius={0.08} position={[0, 1.91, 0]} castShadow={false}>
          <meshStandardMaterial
            color="#e2e8f0"
            transparent
            opacity={0.22}
            roughness={0.1}
            depthWrite={false}
          />
        </RBox>
        <RBox args={[0.16, 3.92, 0.24]} radius={0.08} position={[0, 1.96, 0.04]}>
          <NoiseMaterial kind="metal" color={palette.door} metalness={0.72} roughness={0.28} />
        </RBox>
        {[-0.18, 0.18].map((hx) => (
          <mesh key={hx} position={[hx, 1.72, 0.16]}>
            <cylinderGeometry args={[0.04, 0.04, 0.85, 8]} />
            <NoiseMaterial kind="metal" color={palette.trim} metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Minimalist Geometric Fascia Emblem (Zero Gibberish Text) */}
      <group position={[0, 4.82, 0.34]}>
        {theme === 'fashion' && (
          <RBox args={[0.56, 0.56, 0.14]} radius={0.08} rotation={[0, 0, Math.PI / 4]} castShadow={false}>
            <meshStandardMaterial color="#fef08a" emissive="#d4af37" emissiveIntensity={lightsOn ? 1.4 : 0.1} />
          </RBox>
        )}
        {theme === 'jewelry' && (
          <>
            <mesh>
              <torusGeometry args={[0.32, 0.06, 10, 24]} />
              <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={lightsOn ? 1.5 : 0.1} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.12, 10, 10]} />
              <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={lightsOn ? 1.8 : 0.1} />
            </mesh>
          </>
        )}
        {theme === 'sneakers' && (
          <>
            <RBox args={[0.68, 0.18, 0.14]} radius={0.08} position={[-0.22, 0.06, 0]} rotation={[0, 0, 0.45]} castShadow={false}>
              <meshStandardMaterial color="#fed7aa" emissive="#f97316" emissiveIntensity={lightsOn ? 1.2 : 0.1} />
            </RBox>
            <RBox args={[0.68, 0.18, 0.14]} radius={0.08} position={[0.22, 0.06, 0]} rotation={[0, 0, -0.45]} castShadow={false}>
              <meshStandardMaterial color="#fed7aa" emissive="#f97316" emissiveIntensity={lightsOn ? 1.2 : 0.1} />
            </RBox>
          </>
        )}
        {theme === 'perfume' && (
          <>
            <mesh>
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial color="#fef3c7" emissive="#f59e0b" emissiveIntensity={lightsOn ? 1.4 : 0.1} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.34, 0.04, 8, 20]} />
              <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.88} roughness={0.2} />
            </mesh>
          </>
        )}
      </group>

      {/* Theme-Specific Interior Window Displays */}
      {theme === 'fashion' && (
        <>
          <DisplayMannequin position={[-2.1, 0.68, -0.95]} rotationY={0.25} outfitColor="#7f1d1d" accentColor="#f5e6d3" />
          <DisplayMannequin position={[-0.1, 0.68, -1.05]} rotationY={-0.3} outfitColor="#e7e5e4" accentColor="#1e293b" />
        </>
      )}

      {theme === 'jewelry' && (
        <>
          {[
            {x: -2.4, h: 1.35, color: '#38bdf8', gem: 'ring'},
            {x: -1.05, h: 1.68, color: '#fde047', gem: 'diamond'},
            {x: 0.3, h: 1.35, color: '#f472b6', gem: 'ring'},
          ].map((ped, idx) => (
            <group key={idx} position={[ped.x, 0.68, -0.95]}>
              <mesh position={[0, ped.h / 2, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.46, ped.h, 16]} />
                <NoiseMaterial kind="fabric" color="#0f172a" roughness={0.72} />
              </mesh>
              <mesh position={[0, ped.h + 0.04, 0]}>
                <cylinderGeometry args={[0.45, 0.45, 0.08, 16]} />
                <NoiseMaterial kind="metal" color="#f59e0b" metalness={0.86} roughness={0.22} />
              </mesh>
              {ped.gem === 'ring' ? (
                <mesh position={[0, ped.h + 0.28, 0]} rotation={[0.4, 0.5, 0]}>
                  <torusGeometry args={[0.16, 0.045, 10, 20]} />
                  <meshStandardMaterial color={ped.color} emissive={ped.color} emissiveIntensity={1.6} />
                </mesh>
              ) : (
                <mesh position={[0, ped.h + 0.34, 0]} rotation={[0.3, Math.PI / 4, 0.4]}>
                  <octahedronGeometry args={[0.22, 0]} />
                  <meshStandardMaterial color={ped.color} emissive={ped.color} emissiveIntensity={1.8} />
                </mesh>
              )}
              <mesh position={[0, ped.h + 0.38, 0]}>
                <cylinderGeometry args={[0.38, 0.38, 0.65, 18]} />
                <meshStandardMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.05} depthWrite={false} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {theme === 'sneakers' && (
        <>
          <DisplayMannequin position={[-2.45, 0.68, -1.0]} rotationY={0.4} outfitColor="#ea580c" accentColor="#0f172a" />
          {[
            {x: -0.95, y: 1.48, color: '#ef4444'},
            {x: 0.35, y: 1.48, color: '#22d3ee'},
            {x: -0.95, y: 2.52, color: '#facc15'},
            {x: 0.35, y: 2.52, color: '#f8fafc'},
          ].map((shoe, idx) => (
            <group key={idx} position={[shoe.x, shoe.y, -1.15]}>
              {/* Floating glowing shelf */}
              <RBox args={[1.05, 0.14, 0.62]} radius={0.08} position={[0, 0, 0]}>
                <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.32} />
              </RBox>
              {/* Stylized chunky sneaker silhouette */}
              <RBox args={[0.62, 0.16, 0.28]} radius={0.08} position={[0, 0.14, 0.04]} rotation={[0, -0.28, 0]}>
                <NoiseMaterial kind="fabric" color="#f8fafc" roughness={0.72} />
              </RBox>
              <RBox args={[0.42, 0.26, 0.24]} radius={0.08} position={[-0.08, 0.29, 0.04]} rotation={[0, -0.28, 0]}>
                <NoiseMaterial kind="fabric" color={shoe.color} roughness={0.62} />
              </RBox>
            </group>
          ))}
        </>
      )}

      {theme === 'perfume' && (
        <>
          {[
            {x: -2.25, h: 1.12, bottle: '#f59e0b'},
            {x: -1.05, h: 1.46, bottle: '#f472b6'},
            {x: 0.15, h: 1.12, bottle: '#fde047'},
          ].map((p, idx) => (
            <group key={idx} position={[p.x, 0.68, -1.02]}>
              <RBox args={[0.92, p.h, 0.72]} radius={0.09} position={[0, p.h / 2, 0]}>
                <NoiseMaterial kind="concrete" color="#f5ebe0" roughness={0.28} />
              </RBox>
              {/* Stylized perfume bottle + metallic spherical cap */}
              <RBox args={[0.44, 0.56, 0.3]} radius={0.1} position={[0, p.h + 0.28, 0]}>
                <meshStandardMaterial
                  color={p.bottle}
                  emissive={p.bottle}
                  emissiveIntensity={lightsOn ? 0.55 : 0.05}
                  roughness={0.14}
                  metalness={0.2}
                />
              </RBox>
              <mesh position={[0, p.h + 0.64, 0]}>
                <sphereGeometry args={[0.14, 12, 10]} />
                <NoiseMaterial kind="metal" color="#d4af37" metalness={0.9} roughness={0.18} />
              </mesh>
            </group>
          ))}
        </>
      )}
    </group>
  );
};

/**
 * Architectural upper-level mezzanine storefront bay (y = 6.0 .. 12.6) so the
 * two-level atrium looks fully populated from wide and upward-tilted shots.
 */
const UpperStorefrontBay: React.FC<{
  position: [number, number, number];
  rotationY: number;
  wallColor: string;
  glowColor: string;
  lightsOn: boolean;
}> = ({position, rotationY, wallColor, glowColor, lightsOn}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[7.8, 6.6, 0.34]} radius={0.09} position={[0, 3.3, -0.4]}>
      <NoiseMaterial kind="concrete" color={wallColor} repeat={[3, 2]} roughness={0.44} />
    </RBox>
    <RBox args={[7.9, 0.18, 0.56]} radius={0.08} position={[0, 4.7, -0.22]}>
      <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.85} roughness={0.24} />
    </RBox>
    {/* Warm glowing upper gallery windows */}
    {[-1.85, 1.85].map((wx) => (
      <group key={wx} position={[wx, 2.35, -0.2]}>
        <mesh>
          <planeGeometry args={[2.8, 3.8]} />
          <meshStandardMaterial
            color="#fef9c3"
            emissive={glowColor}
            emissiveIntensity={lightsOn ? 0.55 : 0.08}
            roughness={0.65}
          />
        </mesh>
        <RBox args={[3.04, 0.18, 0.24]} radius={0.08} position={[0, 1.98, 0.06]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.3} />
        </RBox>
        <RBox args={[3.04, 0.18, 0.24]} radius={0.08} position={[0, -1.98, 0.06]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.3} />
        </RBox>
      </group>
    ))}
  </group>
);

/**
 * Suspended cluster of glowing frosted glass pendant globes on thin brushed-brass rods.
 */
const PendantGlobeCluster: React.FC<{
  position: [number, number, number];
  lightsOn: boolean;
}> = ({position, lightsOn}) => {
  const drops = [
    {dx: 0, dz: 0, len: 4.5, r: 0.48},
    {dx: -0.78, dz: 0.52, len: 3.4, r: 0.36},
    {dx: 0.72, dz: -0.44, len: 5.0, r: 0.4},
    {dx: -0.42, dz: -0.78, len: 3.9, r: 0.32},
    {dx: 0.64, dz: 0.68, len: 2.9, r: 0.34},
  ];
  return (
    <group position={position}>
      {/* Ceiling brass canopy disc */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 0.12, 20]} />
        <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.86} roughness={0.22} />
      </mesh>
      {drops.map((d, idx) => (
        <group key={idx} position={[d.dx, 0, d.dz]}>
          <mesh position={[0, -d.len / 2, 0]}>
            <cylinderGeometry args={[0.025, 0.025, d.len, 8]} />
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, -d.len, 0]}>
            <sphereGeometry args={[d.r, 18, 16]} />
            <meshStandardMaterial
              color={lightsOn ? '#fffbeb' : '#64748b'}
              emissive={lightsOn ? '#fde68a' : '#000000'}
              emissiveIntensity={lightsOn ? 1.85 : 0}
              roughness={0.22}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Grounded Directory Kiosk displaying the clean geometric floor-plan map on both sides.
 */
const DirectoryKiosk: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  mapTex: THREE.CanvasTexture;
  lightsOn: boolean;
}> = ({position, rotationY = 0, mapTex, lightsOn}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Grounded heavy stone/brass plinth */}
    <RBox args={[1.92, 0.28, 0.88]} radius={0.09} position={[0, 0.14, 0]}>
      <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.34} />
    </RBox>
    <RBox args={[1.76, 0.16, 0.74]} radius={0.08} position={[0, 0.34, 0]}>
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
    </RBox>
    {/* Monolith body */}
    <RBox args={[1.64, 2.86, 0.44]} radius={0.12} position={[0, 1.85, 0]}>
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.72} roughness={0.28} />
    </RBox>
    {/* Brushed champagne-brass vertical edge rails */}
    {[-0.84, 0.84].map((rx) => (
      <RBox key={rx} args={[0.16, 2.94, 0.48]} radius={0.08} position={[rx, 1.85, 0]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
      </RBox>
    ))}
    {/* Front & rear clean geometric directory screens */}
    <mesh position={[0, 1.9, 0.228]}>
      <planeGeometry args={[1.38, 2.08]} />
      <meshStandardMaterial
        map={mapTex}
        emissive="#ffffff"
        emissiveMap={mapTex}
        emissiveIntensity={lightsOn ? 0.72 : 0.08}
        roughness={0.38}
      />
    </mesh>
    <mesh position={[0, 1.9, -0.228]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[1.38, 2.08]} />
      <meshStandardMaterial
        map={mapTex}
        emissive="#ffffff"
        emissiveMap={mapTex}
        emissiveIntensity={lightsOn ? 0.72 : 0.08}
        roughness={0.38}
      />
    </mesh>
    {/* Top subtle illuminated crown bar */}
    <RBox args={[1.48, 0.14, 0.36]} radius={0.08} position={[0, 3.3, 0]} castShadow={false}>
      <meshStandardMaterial
        color="#fef08a"
        emissive="#fbbf24"
        emissiveIntensity={lightsOn ? 1.4 : 0.1}
      />
    </RBox>
  </group>
);

export interface ShoppingMallProps {
  /** Skylight daylight mood ('day' | 'sunset' | 'evening'). Defaults to 'day'. */
  timeOfDay?: ShoppingMallTimeOfDay;
  /** Toggle boutique displays, pendant globes, kiosk screens, and cove LEDs. */
  lightsOn?: boolean;
}

/**
 * Recommended Interior CameraBounds for `src/camera/shotSystem.ts` (`ROOM_CAMERA_BOUNDS`):
 *
 * ```ts
 * // ShoppingMall (Main double-height atrium void — safe at all heights under skylight beams y=12.6):
 * // Walls/boutiques at x=+-13.6, mezzanine balcony edges at x=+-9.8, z=-11.0..+10.2.
 * ShoppingMall: {
 *   minX: -9.0,
 *   maxX: 9.0,
 *   minY: 0.9,
 *   maxY: 11.2,
 *   minZ: -9.6,
 *   maxZ: 9.4,
 * },
 *
 * // ShoppingMallGroundFloor (Wide under-balcony promenade shots — stay below mezzanine soffit y=5.45):
 * // Ground floor clear span x=-12.8..+12.8, z=-10.8..+15.0.
 * ShoppingMallGroundFloor: {
 *   minX: -12.0,
 *   maxX: 12.0,
 *   minY: 0.9,
 *   maxY: 4.9,
 *   minZ: -10.2,
 *   maxZ: 14.4,
 * },
 * ```
 */
export const SHOPPING_MALL_CAMERA_BOUNDS = {
  atriumVoid: {
    minX: -9.0,
    maxX: 9.0,
    minY: 0.9,
    maxY: 11.2,
    minZ: -9.6,
    maxZ: 9.4,
  },
  groundFloorWide: {
    minX: -12.0,
    maxX: 12.0,
    minY: 0.9,
    maxY: 4.9,
    minZ: -10.2,
    maxZ: 14.4,
  },
} as const;

/**
 * Reusable Luxury 3D Shopping Mall Atrium (`src/locations/ShoppingMall.tsx`).
 *
 * Layout (floor y = 0.0):
 * - Footprint: X `-16..+16` (boutique facades at `x = ±13.6`), Z `-16.8..+16.2`
 * - Clear front center stage for characters (~2.96 tall): `x = -4.8..+4.8`, `z = +1.6..+11.0`
 * - Centerpiece circular fountain & indoor tree at `[0, 0, -1.6]` (outer radius `2.92`)
 * - Two-level atrium with glass balustrade upper balcony (`y = 6.0`)
 * - Slanted parallel escalator pair rising from `x = -5.6, y = 0` to `x = +4.8, y = 6.0` (`z = -10.85..-7.55`)
 * - Four stylized ground-floor luxury boutique facades + four matching upper-level bays
 * - Curved mall benches, sleek bins, clean geometric directory kiosk, skylight beams, god-ray shafts & pendant globes
 */
export const ShoppingMall: React.FC<ShoppingMallProps> = ({
  timeOfDay = 'day',
  lightsOn = true,
}) => {
  const dirMapTex = useMemo(() => makeDirectoryMapTexture(), []);
  useEffect(() => () => dirMapTex.dispose(), [dirMapTex]);

  const lighting = {
    day: {
      bg: '#dbeafe',
      fog: '#e2e8f0',
      skyGlass: '#e0f2fe',
      skyEmissive: '#bae6fd',
      skyEmissiveInt: 1.05,
      keyColor: '#fff7ed',
      keyIntensity: 2.3,
      hemiTop: '#e0f2fe',
      hemiBot: '#b8a99a',
      hemiIntensity: 0.85,
      ambient: 0.42,
      rayOpacity: 0.065,
      rayColor: '#fff7ed',
    },
    sunset: {
      bg: '#fde68a',
      fog: '#d6c3b4',
      skyGlass: '#fed7aa',
      skyEmissive: '#fb923c',
      skyEmissiveInt: 0.9,
      keyColor: '#fdba74',
      keyIntensity: 2.0,
      hemiTop: '#fed7aa',
      hemiBot: '#6b5b4f',
      hemiIntensity: 0.68,
      ambient: 0.34,
      rayOpacity: 0.075,
      rayColor: '#fed7aa',
    },
    evening: {
      bg: '#0f172a',
      fog: '#1e293b',
      skyGlass: '#1e293b',
      skyEmissive: '#334155',
      skyEmissiveInt: 0.35,
      keyColor: '#93c5fd',
      keyIntensity: 0.72,
      hemiTop: '#334155',
      hemiBot: '#2d2620',
      hemiIntensity: 0.42,
      ambient: 0.28,
      rayOpacity: 0.0,
      rayColor: '#93c5fd',
    },
  }[timeOfDay];

  const roofRun = 9.95;
  const roofRise = 2.25;
  const roofLen = Math.hypot(roofRun, roofRise);
  const roofAngle = Math.atan2(roofRise, roofRun);

  return (
    <group>
      <color attach="background" args={[lighting.bg]} />
      <fog attach="fog" args={[lighting.fog, 28, 72]} />

      {/* Dramatic skylight daylight + warm luxury interior fill */}
      <ambientLight intensity={lighting.ambient} color="#f8fafc" />
      <hemisphereLight args={[lighting.hemiTop, lighting.hemiBot, lighting.hemiIntensity]} />
      <directionalLight
        position={[11, 22, 9]}
        intensity={lighting.keyIntensity}
        color={lighting.keyColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0004}
      />
      {lightsOn && (
        <>
          {/* Warm pendant atrium glow */}
          <pointLight position={[-4.4, 8.6, 1.6]} color="#ffe4a3" intensity={26} distance={26} decay={1.35} />
          <pointLight position={[4.4, 8.6, 1.6]} color="#ffe4a3" intensity={26} distance={26} decay={1.35} />
          {/* Cool glowing aqua fountain bounce */}
          <pointLight position={[0, 1.6, -1.6]} color="#7dd3fc" intensity={14} distance={14} decay={1.5} />
          {/* Soft warm bounce lighting the center promenade & escalators */}
          <pointLight position={[0, 6.2, 6.2]} color="#fef3c7" intensity={22} distance={24} decay={1.4} />
          <pointLight position={[-0.5, 5.2, -9.0]} color="#fde68a" intensity={18} distance={22} decay={1.45} />
        </>
      )}

      {/* ==================== GLOSSY STONE TILE FLOOR & GEOMETRIC INLAYS ==================== */}
      <mesh position={[0, 0, -0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32.4, 33.4]} />
        <NoiseMaterial
          kind="concrete"
          color="#ede6d8"
          repeat={[14, 14]}
          roughness={0.22}
          metalness={0.08}
          bumpScale={0.03}
        />
      </mesh>

      {/* Outer dark slate promenade border strips */}
      {[-9.6, 9.6].map((ix) => (
        <group key={`band-x-${ix}`}>
          <mesh position={[ix, 0.012, -0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.42, 31.2]} />
            <NoiseMaterial kind="concrete" color="#273040" repeat={[1, 12]} roughness={0.24} bumpScale={0.02} />
          </mesh>
          <mesh position={[ix + (ix < 0 ? 0.28 : -0.28), 0.016, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.09, 31.2]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {[-4.85, 4.85].map((ix) => (
        <group key={`runner-x-${ix}`}>
          <mesh position={[ix, 0.013, 3.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.26, 22.8]} />
            <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 10]} roughness={0.22} bumpScale={0.02} />
          </mesh>
          <mesh position={[ix + (ix < 0 ? 0.19 : -0.19), 0.017, 3.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.07, 22.8]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Cross geometric inlay bands */}
      {[-10.8, 10.2].map((iz) => (
        <group key={`band-z-${iz}`}>
          <mesh position={[0, 0.014, iz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[19.6, 0.42]} />
            <NoiseMaterial kind="concrete" color="#273040" repeat={[8, 1]} roughness={0.24} bumpScale={0.02} />
          </mesh>
          <mesh position={[0, 0.018, iz + (iz < 0 ? 0.28 : -0.28)]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[19.6, 0.09]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Center stage inlaid compass/diamond medallion */}
      <group position={[0, 0.018, 5.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.75, 3.12, 48]} />
          <meshStandardMaterial color="#273040" roughness={0.22} metalness={0.14} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.62, 2.74, 48]} />
          <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
          <planeGeometry args={[2.45, 2.45]} />
          <NoiseMaterial kind="concrete" color="#ded5c5" repeat={[2, 2]} roughness={0.22} bumpScale={0.02} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]} position={[0, 0.002, 0]}>
          <ringGeometry args={[0.92, 1.04, 4]} />
          <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.2} />
        </mesh>
      </group>
      {/* Circular floor halo framing the fountain */}
      <mesh position={[0, 0.017, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.3, 3.66, 48]} />
        <meshStandardMaterial color="#273040" roughness={0.24} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.18, 3.3, 48]} />
        <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* ==================== EXTERIOR SHELL WALLS (BACK & FRONT) ==================== */}
      {/* Back Wall (z = -16.6) with recessed luxury portal arches */}
      <RBox args={[32.8, 12.8, 0.6]} radius={0.1} position={[0, 6.4, -16.6]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#d9d0c1" repeat={[10, 4]} roughness={0.48} />
      </RBox>
      {/* Grand rear mall wing arched glass doors (ground floor) */}
      <group position={[0, 0, -16.22]}>
        <RBox args={[8.4, 4.6, 0.34]} radius={0.09} position={[0, 2.3, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.75} roughness={0.28} />
        </RBox>
        <mesh position={[0, 2.25, 0.19]}>
          <planeGeometry args={[7.4, 4.0]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fde68a"
            emissiveIntensity={lightsOn ? 0.42 : 0.08}
            roughness={0.25}
          />
        </mesh>
        {[-1.85, 0, 1.85].map((mx) => (
          <RBox key={mx} args={[0.2, 4.2, 0.24]} radius={0.08} position={[mx, 2.25, 0.22]}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
          </RBox>
        ))}
      </group>
      {/* Upper rear backlit feature arch panels */}
      {[-5.6, 0, 5.6].map((ax) => (
        <group key={ax} position={[ax, 8.85, -16.2]}>
          <RBox args={[4.2, 4.2, 0.28]} radius={0.1} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.68} roughness={0.3} />
          </RBox>
          <mesh position={[0, 0, 0.16]}>
            <planeGeometry args={[3.6, 3.6]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive={timeOfDay === 'evening' ? '#93c5fd' : '#fde68a'}
              emissiveIntensity={lightsOn ? 0.48 : 0.06}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Front Wall (z = +16.0) */}
      <RBox args={[32.8, 12.8, 0.6]} radius={0.1} position={[0, 6.4, 16.0]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#d9d0c1" repeat={[10, 4]} roughness={0.48} />
      </RBox>
      {/* Front main entrance glowing glass vestibule */}
      <group position={[0, 0, 15.62]}>
        <RBox args={[9.2, 4.7, 0.34]} radius={0.09} position={[0, 2.35, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.75} roughness={0.28} />
        </RBox>
        <mesh position={[0, 2.3, -0.19]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[8.2, 4.1]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive={timeOfDay === 'sunset' ? '#fdba74' : '#bae6fd'}
            emissiveIntensity={lightsOn ? 0.55 : 0.1}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Outer backing perimeter walls behind boutiques (x = +-15.8) */}
      <RBox args={[0.6, 12.8, 33.2]} radius={0.1} position={[-15.9, 6.4, -0.3]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#d4cab9" repeat={[10, 4]} roughness={0.5} />
      </RBox>
      <RBox args={[0.6, 12.8, 33.2]} radius={0.1} position={[15.9, 6.4, -0.3]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#d4cab9" repeat={[10, 4]} roughness={0.5} />
      </RBox>

      {/* ==================== GROUND-FLOOR LUXURY BOUTIQUES ==================== */}
      {/* West side (x = -13.6, facing +X -> rotationY = +PI/2) */}
      <BoutiqueStorefront position={[-13.6, 0, 4.8]} rotationY={Math.PI / 2} theme="fashion" lightsOn={lightsOn} />
      <BoutiqueStorefront position={[-13.6, 0, -4.8]} rotationY={Math.PI / 2} theme="jewelry" lightsOn={lightsOn} />
      {/* East side (x = +13.6, facing -X -> rotationY = -PI/2) */}
      <BoutiqueStorefront position={[13.6, 0, 4.8]} rotationY={-Math.PI / 2} theme="sneakers" lightsOn={lightsOn} />
      <BoutiqueStorefront position={[13.6, 0, -4.8]} rotationY={-Math.PI / 2} theme="perfume" lightsOn={lightsOn} />

      {/* Center boutique divider pilasters (x = +-13.5, z = 0) */}
      {[-13.5, 13.5].map((px) => (
        <RBox key={`div-${px}`} args={[0.72, 12.6, 1.82]} radius={0.09} position={[px, 6.3, 0]}>
          <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[1, 4]} roughness={0.34} />
        </RBox>
      ))}
      {/* Corner side-wall wing dividers */}
      {[-13.5, 13.5].map((px) =>
        [-10.9, 10.9].map((pz) => (
          <RBox key={`wing-${px}-${pz}`} args={[0.72, 12.6, 4.6]} radius={0.09} position={[px, 6.3, pz]}>
            <NoiseMaterial kind="concrete" color="#dfd6c7" repeat={[2, 4]} roughness={0.38} />
          </RBox>
        )),
      )}

      {/* ==================== SECOND-LEVEL MEZZANINE DECK & BALUSTRADES ==================== */}
      {/* West balcony deck */}
      <RBox args={[6.2, 0.56, 33.0]} radius={0.09} position={[-12.9, 5.72, -0.3]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[4, 14]} roughness={0.28} />
      </RBox>
      {/* East balcony deck */}
      <RBox args={[6.2, 0.56, 33.0]} radius={0.09} position={[12.9, 5.72, -0.3]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[4, 14]} roughness={0.28} />
      </RBox>
      {/* Back (North) balcony deck */}
      <RBox args={[19.8, 0.56, 5.8]} radius={0.09} position={[0, 5.72, -13.9]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[8, 3]} roughness={0.28} />
      </RBox>
      {/* Front (South) balcony deck */}
      <RBox args={[19.8, 0.56, 6.0]} radius={0.09} position={[0, 5.72, 13.2]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[8, 3]} roughness={0.28} />
      </RBox>
      {/* Escalator top landing bridge projecting from back balcony */}
      <RBox args={[3.7, 0.56, 3.8]} radius={0.09} position={[6.65, 5.72, -9.2]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#e8dfd1" repeat={[2, 2]} roughness={0.28} />
      </RBox>
      {/* Brushed brass fascia trim lining inner atrium balcony edge */}
      <RBox args={[0.18, 0.22, 21.4]} radius={0.08} position={[-9.82, 5.9, -0.4]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
      </RBox>
      <RBox args={[0.18, 0.22, 21.4]} radius={0.08} position={[9.82, 5.9, -0.4]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
      </RBox>
      <RBox args={[19.8, 0.22, 0.18]} radius={0.08} position={[0, 5.9, 10.22]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
      </RBox>
      <RBox args={[14.7, 0.22, 0.18]} radius={0.08} position={[-2.45, 5.9, -11.02]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.22} />
      </RBox>
      {/* Support pier grounding the mezzanine escalator bridge */}
      <AtriumColumn position={[7.4, 0, -8.2]} height={5.46} radius={0.34} />

      {/* Warm recessed soffit downlight strips beneath mezzanine walkways */}
      {[-11.8, 11.8].map((lx) =>
        [-7.2, -2.4, 2.4, 7.2].map((lz) => (
          <mesh key={`soffit-${lx}-${lz}`} position={[lx, 5.42, lz]}>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 14]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fde68a"
              emissiveIntensity={lightsOn ? 1.85 : 0}
            />
          </mesh>
        )),
      )}

      {/* Glass balustrade railings around upper atrium balcony */}
      <GlassBalustrade position={[-9.9, 6.0, -0.4]} rotationY={Math.PI / 2} length={21.2} />
      <GlassBalustrade position={[9.9, 6.0, -0.4]} rotationY={Math.PI / 2} length={21.2} />
      <GlassBalustrade position={[0, 6.0, 10.25]} length={19.6} />
      <GlassBalustrade position={[-2.5, 6.0, -11.05]} length={14.6} />
      <GlassBalustrade position={[9.1, 6.0, -11.05]} length={1.4} />
      {/* Bridge front & east side balustrades (west side open for escalator arrival) */}
      <GlassBalustrade position={[6.65, 6.0, -7.4]} length={3.6} />
      <GlassBalustrade position={[8.4, 6.0, -9.2]} rotationY={Math.PI / 2} length={3.6} />

      {/* Structural fluted marble columns framing the atrium corners & mid-span */}
      <AtriumColumn position={[-10.1, 0, -11.1]} />
      <AtriumColumn position={[10.1, 0, -11.1]} />
      <AtriumColumn position={[-10.1, 0, 10.2]} />
      <AtriumColumn position={[10.1, 0, 10.2]} />
      <AtriumColumn position={[-10.1, 0, 0]} radius={0.44} />
      <AtriumColumn position={[10.1, 0, 0]} radius={0.44} />

      {/* Upper-level mezzanine storefront bays */}
      <UpperStorefrontBay position={[-13.5, 6.0, 4.8]} rotationY={Math.PI / 2} wallColor="#dfd5c7" glowColor="#fde68a" lightsOn={lightsOn} />
      <UpperStorefrontBay position={[-13.5, 6.0, -4.8]} rotationY={Math.PI / 2} wallColor="#273040" glowColor="#bae6fd" lightsOn={lightsOn} />
      <UpperStorefrontBay position={[13.5, 6.0, 4.8]} rotationY={-Math.PI / 2} wallColor="#dfd5c7" glowColor="#fed7aa" lightsOn={lightsOn} />
      <UpperStorefrontBay position={[13.5, 6.0, -4.8]} rotationY={-Math.PI / 2} wallColor="#2d3b4e" glowColor="#fde68a" lightsOn={lightsOn} />

      {/* ==================== SLANTED ESCALATOR PAIR ==================== */}
      <SingleEscalator zCenter={-10.05} x0={-5.6} x1={4.8} rise={6.0} goingUp={true} />
      <SingleEscalator zCenter={-8.35} x0={-5.6} x1={4.8} rise={6.0} goingUp={false} />

      {/* ==================== CENTERPIECE FOUNTAIN, BENCHES, TREES & KIOSK ==================== */}
      <CenterpieceFountain position={[0, 0, -1.6]} />

      {/* Four curved luxury mall benches flanking the clear central stage */}
      <CurvedMallBench position={[-6.8, 0, 1.4]} rotationY={Math.PI / 2} />
      <CurvedMallBench position={[6.8, 0, 1.4]} rotationY={-Math.PI / 2} />
      <CurvedMallBench position={[-6.8, 0, 6.8]} rotationY={Math.PI / 2} />
      <CurvedMallBench position={[6.8, 0, 6.8]} rotationY={-Math.PI / 2} />

      {/* Cylindrical brass/walnut waste bins tucked beside front benches */}
      <MallBin position={[-8.3, 0, 5.2]} />
      <MallBin position={[8.3, 0, 5.2]} />

      {/* Clean geometric Directory Kiosk off-axis near escalator promenade */}
      <DirectoryKiosk position={[6.8, 0, -4.6]} rotationY={-0.68} mapTex={dirMapTex} lightsOn={lightsOn} />

      {/* Corner potted ornamental indoor trees framing the promenade */}
      <IndoorTree position={[-11.0, 0, -13.4]} scale={1.08} withPlanter />
      <IndoorTree position={[11.0, 0, -13.4]} scale={1.08} withPlanter />
      <IndoorTree position={[-11.0, 0, 13.0]} scale={1.02} withPlanter />
      <IndoorTree position={[11.0, 0, 13.0]} scale={1.02} withPlanter />

      {/* ==================== SOLID PERIMETER CEILING & SKYLIGHT VAULT ==================== */}
      {/* Side & end flat ceilings around the central atrium skylight opening */}
      <RBox args={[6.4, 0.42, 33.4]} radius={0.09} position={[-13.0, 12.6, -0.3]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#dfd8cb" repeat={[4, 12]} roughness={0.78} />
      </RBox>
      <RBox args={[6.4, 0.42, 33.4]} radius={0.09} position={[13.0, 12.6, -0.3]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#dfd8cb" repeat={[4, 12]} roughness={0.78} />
      </RBox>
      <RBox args={[20.0, 0.42, 5.8]} radius={0.09} position={[0, 12.6, -13.9]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#dfd8cb" repeat={[8, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[20.0, 0.42, 6.0]} radius={0.09} position={[0, 12.6, 13.2]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#dfd8cb" repeat={[8, 3]} roughness={0.78} />
      </RBox>

      {/* Pitched glass skylight panes over central atrium (x: -9.8..+9.8, z: -11.0..+10.2) */}
      <group position={[-roofRun / 2, 12.6 + roofRise / 2, -0.4]} rotation={[0, 0, roofAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[roofLen + 0.4, 21.6]} />
          <meshStandardMaterial
            color={lighting.skyGlass}
            emissive={lighting.skyEmissive}
            emissiveIntensity={lighting.skyEmissiveInt}
            roughness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <group position={[roofRun / 2, 12.6 + roofRise / 2, -0.4]} rotation={[0, 0, -roofAngle]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[roofLen + 0.4, 21.6]} />
          <meshStandardMaterial
            color={lighting.skyGlass}
            emissive={lighting.skyEmissive}
            emissiveIntensity={lighting.skyEmissiveInt}
            roughness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Skylight structural steel/champagne-brass rafter trusses */}
      {[-10.5, -6.4, -2.3, 1.8, 5.9, 10.0].map((bz) => (
        <group key={`truss-${bz}`} position={[0, 12.6, bz]}>
          {/* Horizontal tie beam */}
          <RBox args={[20.0, 0.34, 0.36]} radius={0.08} position={[0, 0.14, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#2b3342" metalness={0.76} roughness={0.32} />
          </RBox>
          {/* Left & right angled rafters meeting at apex */}
          <RBox
            args={[roofLen + 0.3, 0.34, 0.36]}
            radius={0.08}
            position={[-roofRun / 2, roofRise / 2, 0]}
            rotation={[0, 0, roofAngle]}
            castShadow={false}
          >
            <NoiseMaterial kind="metal" color="#2b3342" metalness={0.76} roughness={0.32} />
          </RBox>
          <RBox
            args={[roofLen + 0.3, 0.34, 0.36]}
            radius={0.08}
            position={[roofRun / 2, roofRise / 2, 0]}
            rotation={[0, 0, -roofAngle]}
            castShadow={false}
          >
            <NoiseMaterial kind="metal" color="#2b3342" metalness={0.76} roughness={0.32} />
          </RBox>
        </group>
      ))}
      {/* Ridge beam & longitudinal skylight purlins */}
      <RBox args={[0.42, 0.42, 21.8]} radius={0.09} position={[0, 12.6 + roofRise - 0.08, -0.4]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.85} roughness={0.22} />
      </RBox>
      {[-4.95, 4.95].map((px) => (
        <RBox
          key={`purlin-${px}`}
          args={[0.26, 0.26, 21.6]}
          radius={0.08}
          position={[px, 12.6 + roofRise * 0.5 - 0.06, -0.4]}
          castShadow={false}
        >
          <NoiseMaterial kind="metal" color="#c9a25e" metalness={0.84} roughness={0.24} />
        </RBox>
      ))}

      {/* Soft diagonal daylight shafts pouring from skylight */}
      {lighting.rayOpacity > 0 && (
        <group>
          {[-2.2, 2.4].map((rx, idx) => (
            <mesh
              key={idx}
              position={[rx, 7.6, idx === 0 ? -0.4 : 3.2]}
              rotation={[0.14, 0, 0.32]}
            >
              <cylinderGeometry args={[1.4, 3.8, 13.5, 16, 1, true]} />
              <meshBasicMaterial
                color={lighting.rayColor}
                transparent
                opacity={lighting.rayOpacity}
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== HANGING PENDANT GLOBES ==================== */}
      <PendantGlobeCluster position={[-4.4, 12.62, 1.8]} lightsOn={lightsOn} />
      <PendantGlobeCluster position={[4.4, 12.62, 1.8]} lightsOn={lightsOn} />
      {/* Center halo chandelier suspended directly from the ridge beam above the fountain tree */}
      <group position={[0, 10.6, -1.6]}>
        <mesh position={[0, 2.08, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 4.18, 8]} />
          <NoiseMaterial kind="metal" color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.09, 12, 42]} />
          <NoiseMaterial kind="metal" color="#d4af37" metalness={0.88} roughness={0.2} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.85, -0.18, Math.sin(a) * 1.85]}>
              <sphereGeometry args={[0.26, 14, 12]} />
              <meshStandardMaterial
                color={lightsOn ? '#fffbeb' : '#64748b'}
                emissive={lightsOn ? '#fde68a' : '#000000'}
                emissiveIntensity={lightsOn ? 1.9 : 0}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

export default ShoppingMall;
