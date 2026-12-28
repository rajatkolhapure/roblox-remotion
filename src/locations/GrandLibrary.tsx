import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';

/**
 * Recommended interior CameraBounds for GrandLibrary (inset inside walls,
 * bookshelf fronts, and chandeliers so cameras never clip or get occluded):
 *
 *   GrandLibrary: {
 *     minX: -9.4,
 *     maxX: 9.4,
 *     minY: 0.8,
 *     maxY: 10.6,
 *     minZ: -9.4,
 *     maxZ: 10.8,
 *   }
 *
 * Clear center stage for characters (~2.96 units tall, spaced >= 2.6 units):
 *   x in [-4.2, +4.2], z in [-4.2, +6.2] on the woven center rug (y = 0).
 */
export const GRAND_LIBRARY_CAMERA_BOUNDS = {
  minX: -9.4,
  maxX: 9.4,
  minY: 0.8,
  maxY: 10.6,
  minZ: -9.4,
  maxZ: 10.8,
} as const;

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

function seededHash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const BOOK_PALETTE = [
  '#7f1d1d', // deep burgundy
  '#14532d', // emerald leather
  '#1e3a8a', // royal navy
  '#78350f', // cognac brown
  '#92400e', // amber ochre
  '#3f3f46', // slate charcoal
  '#4c1d95', // plum indigo
  '#b45309', // burnished gold
  '#5c2d2d', // oxblood
  '#1e40af', // cobalt
  '#365314', // moss olive
  '#d6c7a9', // aged parchment
];

function makeParquetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4a2e19';
  ctx.fillRect(0, 0, 512, 512);

  const plankW = 64;
  const plankH = 128;
  const shades = ['#5a371e', '#653e22', '#4f301a', '#704526', '#56341c', '#613a20'];

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      const idx = (row * 3 + col * 5) % shades.length;
      ctx.fillStyle = shades[idx];
      const offsetY = col % 2 === 0 ? 0 : plankH * 0.5;
      for (let k = -1; k <= 1; k++) {
        const x = col * plankW;
        const y = row * plankH + offsetY + k * 512;
        if (y + plankH < 0 || y > 512) continue;
        ctx.fillRect(x + 2, y + 2, plankW - 4, plankH - 4);
        // Subtle wood grain lines
        ctx.fillStyle = 'rgba(25, 12, 5, 0.16)';
        ctx.fillRect(x + 12, y + 4, 2, plankH - 8);
        ctx.fillRect(x + 34, y + 4, 1.5, plankH - 8);
        ctx.fillRect(x + 48, y + 4, 2, plankH - 8);
        ctx.fillStyle = shades[idx];
      }
    }
  }

  // Dark grout seams
  ctx.strokeStyle = 'rgba(24, 12, 5, 0.55)';
  ctx.lineWidth = 2;
  for (let col = 0; col <= 8; col++) {
    ctx.beginPath();
    ctx.moveTo(col * plankW, 0);
    ctx.lineTo(col * plankW, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.needsUpdate = true;
  return tex;
}

function makeRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Deep crimson outer field
  ctx.fillStyle = '#5f181c';
  ctx.fillRect(0, 0, 512, 768);

  // Outer gold & navy borders
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 18;
  ctx.strokeRect(22, 22, 468, 724);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 26;
  ctx.strokeRect(52, 52, 408, 664);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  ctx.strokeRect(72, 72, 368, 624);

  // Inner burgundy field
  ctx.fillStyle = '#741e22';
  ctx.fillRect(82, 82, 348, 604);

  // Corner gold diamonds
  const corners: [number, number][] = [
    [116, 116],
    [396, 116],
    [116, 652],
    [396, 652],
  ];
  ctx.fillStyle = '#d4a017';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 22);
    ctx.lineTo(cx + 22, cy);
    ctx.lineTo(cx, cy + 22);
    ctx.lineTo(cx - 22, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Central medallion diamond + rosette
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(256, 220);
  ctx.lineTo(382, 384);
  ctx.lineTo(256, 548);
  ctx.lineTo(130, 384);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(256, 276);
  ctx.lineTo(334, 384);
  ctx.lineTo(256, 492);
  ctx.lineTo(178, 384);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.arc(256, 384, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 384, 24, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeWindowGlowTexture(warm: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  if (warm) {
    grad.addColorStop(0, '#fff7d6');
    grad.addColorStop(0.42, '#fde68a');
    grad.addColorStop(0.75, '#f59e0b');
    grad.addColorStop(1, '#b45309');
  } else {
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.45, '#7dd3fc');
    grad.addColorStop(0.8, '#2563eb');
    grad.addColorStop(1, '#1e3a8a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle leaded diamond glass pattern
  ctx.strokeStyle = warm ? 'rgba(92, 48, 16, 0.34)' : 'rgba(15, 23, 42, 0.42)';
  ctx.lineWidth = 4;
  const step = 64;
  for (let i = -1024; i < 1536; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 1024, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 1024, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
  }

  // Rose medallion accent at top
  ctx.strokeStyle = warm ? 'rgba(120, 53, 15, 0.5)' : 'rgba(30, 58, 138, 0.55)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 200, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 200, 62, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Antique parchment ocean
  ctx.fillStyle = '#c8b896';
  ctx.fillRect(0, 0, 512, 256);

  // Muted stylized continents
  ctx.fillStyle = '#6c7c59';
  const blobs = [
    [95, 82, 58, 38],
    [135, 168, 34, 48],
    [255, 72, 62, 34],
    [262, 146, 46, 52],
    [355, 88, 72, 42],
    [418, 182, 36, 24],
  ];
  for (const [bx, by, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle latitude / longitude grid
  ctx.strokeStyle = 'rgba(72, 50, 26, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 32; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 0; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const BookRow: React.FC<{
  width: number;
  y: number;
  z: number;
  seed: number;
}> = ({width, y, z, seed}) => {
  const books = useMemo(() => {
    const list: {x: number; w: number; h: number; d: number; color: string; tiltZ: number}[] = [];
    let cursor = -width * 0.5 + 0.18;
    const maxX = width * 0.5 - 0.18;
    let i = 0;
    while (cursor < maxX - 0.24) {
      const r1 = seededHash(seed + i * 11.3);
      const r2 = seededHash(seed + i * 23.7);
      const r3 = seededHash(seed + i * 37.9);
      const w = 0.2 + r1 * 0.16;
      if (cursor + w > maxX) break;
      const h = 0.62 + r2 * 0.28;
      const d = 0.44 + r3 * 0.14;
      const color = BOOK_PALETTE[Math.floor(r1 * 100 + i) % BOOK_PALETTE.length];
      // Occasional gently leaning book near gaps
      const tiltZ = r3 > 0.9 ? 0.1 : r3 < 0.08 ? -0.08 : 0;
      list.push({x: cursor + w * 0.5, w, h, d, color, tiltZ});
      cursor += w + 0.02 + (r2 > 0.88 ? 0.08 : 0);
      i++;
    }
    return list;
  }, [width, seed]);

  return (
    <group>
      {books.map((b, idx) => (
        <RBox
          key={idx}
          args={[b.w, b.h, b.d]}
          radius={0.08}
          position={[b.x, y + b.h * 0.5, z]}
          rotation={[0, 0, b.tiltZ]}
          castShadow={false}
          receiveShadow
        >
          <NoiseMaterial kind="fabric" color={b.color} roughness={0.78} />
        </RBox>
      ))}
    </group>
  );
};

const BookshelfBay: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  rows?: number;
  seed?: number;
  archedTop?: boolean;
}> = ({
  position,
  rotationY = 0,
  width = 3.8,
  height = 5.0,
  rows = 4,
  seed = 1,
  archedTop = true,
}) => {
  const shelfSpacing = (height - 0.72) / rows;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Back panel */}
      <RBox args={[width, height, 0.22]} radius={0.08} position={[0, height * 0.5, -0.34]}>
        <NoiseMaterial kind="wood" color="#2d180c" repeat={[2, 3]} roughness={0.68} />
      </RBox>
      {/* Left & Right side uprights */}
      {([-1, 1] as const).map((side) => (
        <RBox
          key={side}
          args={[0.28, height, 0.96]}
          radius={0.08}
          position={[side * (width * 0.5 - 0.14), height * 0.5, 0.06]}
        >
          <NoiseMaterial kind="wood" color="#4a2812" repeat={[1, 3]} roughness={0.54} />
        </RBox>
      ))}
      {/* Grounded base plinth */}
      <RBox args={[width + 0.12, 0.38, 1.06]} radius={0.08} position={[0, 0.19, 0.08]}>
        <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
      </RBox>
      {/* Top cornice */}
      <RBox args={[width + 0.22, 0.34, 1.12]} radius={0.08} position={[0, height - 0.12, 0.1]}>
        <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.5} />
      </RBox>
      {/* Arched wooden top trim framing upper shelf */}
      {archedTop && (
        <mesh position={[0, height - 0.32 - width * 0.28, 0.42]} scale={[1, 0.52, 0.65]}>
          <torusGeometry args={[width * 0.44, 0.16, 10, 24, Math.PI]} />
          <NoiseMaterial kind="wood" color="#522c14" roughness={0.5} />
        </mesh>
      )}
      {/* Shelves + populated rounded book spines */}
      {Array.from({length: rows}).map((_, rIdx) => {
        const shelfY = 0.38 + rIdx * shelfSpacing;
        return (
          <group key={rIdx}>
            <RBox args={[width - 0.36, 0.18, 0.88]} radius={0.08} position={[0, shelfY, 0.08]}>
              <NoiseMaterial kind="wood" color="#562e14" roughness={0.56} />
            </RBox>
            <BookRow width={width - 0.52} y={shelfY + 0.08} z={0.14} seed={seed * 100 + rIdx * 31} />
          </group>
        );
      })}
    </group>
  );
};

const OrnatePillar: React.FC<{position: [number, number, number]; height?: number}> = ({
  position,
  height = 12.1,
}) => (
  <group position={position}>
    {/* Grounded stepped plinth base */}
    <RBox args={[1.38, 0.42, 1.38]} radius={0.09} position={[0, 0.21, 0]}>
      <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.54} />
    </RBox>
    <RBox args={[1.14, 0.36, 1.14]} radius={0.09} position={[0, 0.58, 0]}>
      <NoiseMaterial kind="concrete" color="#d4c4a8" roughness={0.58} />
    </RBox>
    {/* Brass base collar ring */}
    <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.48, 0.06, 10, 20]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.26} />
    </mesh>
    {/* Main rounded shaft */}
    <mesh position={[0, height * 0.5 + 0.18, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.44, 0.48, height - 1.3, 18]} />
      <NoiseMaterial kind="wood" color="#4a2914" repeat={[2, 5]} roughness={0.52} />
    </mesh>
    {/* Mid brass band at mezzanine line */}
    <mesh position={[0, 5.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.5, 0.07, 10, 20]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.26} />
    </mesh>
    {/* Upper capital collar & corbel cap */}
    <mesh position={[0, height - 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.52, 0.07, 10, 20]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.26} />
    </mesh>
    <RBox args={[1.28, 0.44, 1.28]} radius={0.09} position={[0, height - 0.28, 0]}>
      <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.5} />
    </RBox>
  </group>
);

const BankerLamp: React.FC<{
  position: [number, number, number];
  shadeColor?: 'green' | 'amber';
  rotationY?: number;
}> = ({position, shadeColor = 'green', rotationY = 0}) => {
  const shadeBase = shadeColor === 'green' ? '#86efac' : '#fde68a';
  const shadeEmissive = shadeColor === 'green' ? '#16a34a' : '#d97706';
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.1, 14]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.52, 10]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.24} />
      </mesh>
      <RBox args={[0.58, 0.22, 0.34]} radius={0.08} position={[0, 0.62, 0.06]}>
        <meshStandardMaterial
          color={shadeBase}
          emissive={shadeEmissive}
          emissiveIntensity={0.85}
          roughness={0.26}
        />
      </RBox>
      <mesh position={[0, 0.5, 0.06]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fde68a" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
};

const LibraryChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {([-0.34, 0.34] as const).map((lx) =>
      ([-0.32, 0.32] as const).map((lz) => (
        <RBox key={`${lx}-${lz}`} args={[0.16, 0.86, 0.16]} radius={0.08} position={[lx, 0.43, lz]}>
          <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
        </RBox>
      )),
    )}
    <RBox args={[0.9, 0.16, 0.86]} radius={0.08} position={[0, 0.88, 0]}>
      <NoiseMaterial kind="wood" color="#4a2812" roughness={0.5} />
    </RBox>
    <RBox args={[0.8, 0.14, 0.76]} radius={0.08} position={[0, 1.0, 0.02]}>
      <NoiseMaterial kind="fabric" color="#14532d" roughness={0.86} />
    </RBox>
    <RBox args={[0.88, 0.96, 0.18]} radius={0.08} position={[0, 1.46, -0.34]}>
      <NoiseMaterial kind="wood" color="#4a2812" roughness={0.52} />
    </RBox>
    <RBox args={[0.72, 0.68, 0.16]} radius={0.08} position={[0, 1.48, -0.28]}>
      <NoiseMaterial kind="fabric" color="#14532d" roughness={0.86} />
    </RBox>
  </group>
);

const ReadingTable: React.FC<{
  position: [number, number, number];
  lampColor?: 'green' | 'amber';
  rotationY?: number;
}> = ({position, lampColor = 'green', rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Heavy rounded tabletop (top y = 1.66) */}
    <RBox args={[1.95, 0.22, 4.2]} radius={0.09} position={[0, 1.55, 0]}>
      <NoiseMaterial kind="wood" color="#5c3317" repeat={[2, 3]} roughness={0.44} />
    </RBox>
    {/* Beveled apron */}
    <RBox args={[1.66, 0.2, 3.84]} radius={0.08} position={[0, 1.38, 0]}>
      <NoiseMaterial kind="wood" color="#42230f" roughness={0.54} />
    </RBox>
    {/* Grounded heavy trestle legs + bottom stretcher */}
    {([-1.65, 1.65] as const).map((lz) => (
      <group key={lz} position={[0, 0, lz]}>
        <RBox args={[1.55, 0.26, 0.34]} radius={0.08} position={[0, 0.13, 0]}>
          <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
        </RBox>
        {([-0.55, 0.55] as const).map((lx) => (
          <RBox key={lx} args={[0.28, 1.24, 0.28]} radius={0.08} position={[lx, 0.84, 0]}>
            <NoiseMaterial kind="wood" color="#4a2812" roughness={0.54} />
          </RBox>
        ))}
      </group>
    ))}
    <RBox args={[0.28, 0.2, 3.25]} radius={0.08} position={[0, 0.44, 0]}>
      <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
    </RBox>

    {/* Banker Lamp resting flush on tabletop (y = 1.66) */}
    <BankerLamp position={[0, 1.66, -1.05]} shadeColor={lampColor} rotationY={0.25} />
    {/* Stacked hardcover books */}
    <RBox args={[0.62, 0.18, 0.48]} radius={0.08} position={[-0.25, 1.75, 0.65]} rotation={[0, 0.16, 0]}>
      <NoiseMaterial kind="fabric" color="#7f1d1d" roughness={0.82} />
    </RBox>
    <RBox args={[0.56, 0.16, 0.44]} radius={0.08} position={[-0.2, 1.91, 0.62]} rotation={[0, -0.08, 0]}>
      <NoiseMaterial kind="fabric" color="#1e3a8a" roughness={0.82} />
    </RBox>
    {/* Open parchment tome */}
    <RBox args={[0.72, 0.12, 0.52]} radius={0.08} position={[0.22, 1.72, 1.38]} rotation={[0, -0.2, 0]}>
      <NoiseMaterial kind="fabric" color="#fef3c7" roughness={0.9} />
    </RBox>

    {/* Tucked reading chairs facing inward */}
    <LibraryChair position={[-1.25, 0, -0.82]} rotationY={Math.PI * 0.5 + 0.08} />
    <LibraryChair position={[-1.25, 0, 0.85]} rotationY={Math.PI * 0.5 - 0.1} />
  </group>
);

const VelvetArmchair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, rotationY = 0, color = '#7f1d1d'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Grounded walnut legs */}
    {([-0.55, 0.55] as const).map((lx) =>
      ([-0.52, 0.52] as const).map((lz) => (
        <mesh key={`${lx}-${lz}`} position={[lx, 0.2, lz]} castShadow>
          <cylinderGeometry args={[0.09, 0.065, 0.4, 10]} />
          <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.5} />
        </mesh>
      )),
    )}
    {/* Base seat frame & thick velvet cushion */}
    <RBox args={[1.48, 0.42, 1.36]} radius={0.14} position={[0, 0.56, 0]}>
      <NoiseMaterial kind="fabric" color={color} roughness={0.9} />
    </RBox>
    <RBox args={[1.08, 0.26, 1.12]} radius={0.11} position={[0, 0.86, 0.06]}>
      <NoiseMaterial kind="fabric" color={color} roughness={0.92} />
    </RBox>
    {/* Rolled armrests */}
    {([-0.68, 0.68] as const).map((ax) => (
      <RBox key={ax} args={[0.32, 0.64, 1.32]} radius={0.13} position={[ax, 1.04, 0.02]}>
        <NoiseMaterial kind="fabric" color={color} roughness={0.88} />
      </RBox>
    ))}
    {/* Tall wingback velvet backrest */}
    <RBox args={[1.46, 1.48, 0.36]} radius={0.15} position={[0, 1.46, -0.52]} rotation={[-0.08, 0, 0]}>
      <NoiseMaterial kind="fabric" color={color} roughness={0.9} />
    </RBox>
    {/* Wing side bolsters */}
    {([-0.64, 0.64] as const).map((wx) => (
      <RBox key={wx} args={[0.24, 0.94, 0.48]} radius={0.1} position={[wx, 1.66, -0.34]}>
        <NoiseMaterial kind="fabric" color={color} roughness={0.9} />
      </RBox>
    ))}
  </group>
);

const RollingLadder: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Wall-mounted brass horizontal rail at mezzanine height */}
    <mesh position={[-0.65, 5.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 7.6, 12]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.24} />
    </mesh>
    {/* Tilted ladder frame resting from floor (y=0) up to rail (y=5.1) */}
    <group position={[0.2, 0, 0]} rotation={[0, 0, 0.16]}>
      {([-0.46, 0.46] as const).map((rz) => (
        <group key={rz}>
          <RBox args={[0.16, 5.3, 0.16]} radius={0.08} position={[0, 2.62, rz]}>
            <NoiseMaterial kind="wood" color="#6b3a1c" roughness={0.48} />
          </RBox>
          {/* Brass top hook wheel */}
          <mesh position={[-0.08, 5.2, rz]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.035, 8, 16]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Horizontal rungs */}
      {Array.from({length: 9}).map((_, idx) => (
        <RBox key={idx} args={[0.16, 0.16, 0.94]} radius={0.08} position={[0, 0.56 + idx * 0.52, 0]}>
          <NoiseMaterial kind="wood" color="#78411f" roughness={0.5} />
        </RBox>
      ))}
    </group>
  </group>
);

const AntiqueGlobeStand: React.FC<{position: [number, number, number]}> = ({position}) => {
  const globeTex = useMemo(() => makeGlobeTexture(), []);
  useEffect(() => () => globeTex.dispose(), [globeTex]);

  return (
    <group position={position}>
      {/* Grounded walnut tripod base */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.72, 0.24, 16]} />
        <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.52} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <RBox
            key={i}
            args={[0.18, 0.22, 0.85]}
            radius={0.08}
            position={[Math.cos(a) * 0.45, 0.14, Math.sin(a) * 0.45]}
            rotation={[0, -a + Math.PI * 0.5, 0]}
          >
            <NoiseMaterial kind="wood" color="#4a2812" roughness={0.52} />
          </RBox>
        );
      })}
      {/* Turned central pedestal */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.18, 14]} />
        <NoiseMaterial kind="wood" color="#4a2812" roughness={0.48} />
      </mesh>
      {/* Brass cradle horizon ring */}
      <mesh position={[0, 1.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.06, 10, 28]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.24} />
      </mesh>
      {/* Vertical tilted meridian ring & globe sphere */}
      <group position={[0, 1.85, 0]} rotation={[0, 0.45, 0.36]}>
        <mesh>
          <torusGeometry args={[0.84, 0.045, 10, 28]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh castShadow>
          <sphereGeometry args={[0.74, 24, 20]} />
          <meshStandardMaterial map={globeTex} roughness={0.46} metalness={0.08} />
        </mesh>
      </group>
    </group>
  );
};

const LibraryChandelier: React.FC<{
  position: [number, number, number];
  ceilingY?: number;
}> = ({position, ceilingY = 12.4}) => {
  const dropLen = Math.max(1.2, ceilingY - position[1]);
  return (
    <group position={position}>
      {/* Ceiling medallion */}
      <mesh position={[0, dropLen - 0.09, 0]}>
        <cylinderGeometry args={[0.52, 0.32, 0.18, 18]} />
        <NoiseMaterial kind="metal" color="#92400e" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Continuous hanging rod */}
      <mesh position={[0, dropLen * 0.5, 0]}>
        <cylinderGeometry args={[0.065, 0.065, dropLen, 10]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Ornate brass hub & dual tiers */}
      <mesh>
        <sphereGeometry args={[0.32, 14, 14]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.65, 0.1, 12, 32]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.86} roughness={0.22} />
      </mesh>
      {Array.from({length: 8}).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const bx = Math.cos(a) * 1.65;
        const bz = Math.sin(a) * 1.65;
        return (
          <group key={i}>
            <mesh position={[bx * 0.5, 0, bz * 0.5]} rotation={[0, -a, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, 1.62, 8]} />
              <NoiseMaterial kind="metal" color="#b45309" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[bx, 0.08, bz]}>
              <cylinderGeometry args={[0.16, 0.1, 0.1, 10]} />
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[bx, 0.28, bz]}>
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#fbbf24"
                emissiveIntensity={1.8}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const MezzanineBalustrade: React.FC<{
  length: number;
  position: [number, number, number];
  rotationY?: number;
}> = ({length, position, rotationY = 0}) => {
  const count = Math.max(3, Math.floor(length / 0.85));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bottom kick rail */}
      <RBox args={[length, 0.2, 0.24]} radius={0.08} position={[0, 0.1, 0]}>
        <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.54} />
      </RBox>
      {/* Top handrail */}
      <RBox args={[length, 0.2, 0.28]} radius={0.08} position={[0, 1.28, 0]}>
        <NoiseMaterial kind="wood" color="#4a2812" roughness={0.48} />
      </RBox>
      {/* Turned rounded balusters */}
      {Array.from({length: count}).map((_, i) => {
        const bx = -length * 0.5 + 0.42 + (i * (length - 0.84)) / Math.max(1, count - 1);
        return (
          <mesh key={i} position={[bx, 0.68, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.08, 1.08, 10]} />
            <NoiseMaterial kind="wood" color="#5c3318" roughness={0.52} />
          </mesh>
        );
      })}
      {/* End newel posts with brass finial orbs */}
      {([-length * 0.5 + 0.14, length * 0.5 - 0.14] as const).map((nx) => (
        <group key={nx} position={[nx, 0, 0]}>
          <RBox args={[0.3, 1.48, 0.3]} radius={0.08} position={[0, 0.74, 0]}>
            <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.5} />
          </RBox>
          <mesh position={[0, 1.58, 0]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.86} roughness={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export interface GrandLibraryProps {
  /** Lighting mood for the tall gothic arched window and interior warmth */
  mood?: 'warm' | 'moonlight' | 'dramatic';
}

/**
 * Reusable Cinematic Grand Library Interior (`src/locations/GrandLibrary.tsx`).
 * Features warm parquet wood floor, layered woven medallion rug, floor-to-ceiling
 * arched wooden bookshelves with colorful rounded book spines, wrapping mezzanine
 * balcony with rounded balustrade, tall gothic glowing arched window with diagonal
 * light shafts, heavy reading tables with green/amber banker lamps, velvet wingback
 * armchairs, rolling ladder, antique globe stand, ornate pillars, and brass chandeliers.
 */
export const GrandLibrary: React.FC<GrandLibraryProps> = ({mood = 'warm'}) => {
  const isWarm = mood !== 'moonlight';
  const parquetTex = useMemo(() => makeParquetTexture(), []);
  const rugTex = useMemo(() => makeRugTexture(), []);
  const windowTex = useMemo(() => makeWindowGlowTexture(isWarm), [isWarm]);

  useEffect(() => () => parquetTex.dispose(), [parquetTex]);
  useEffect(() => () => rugTex.dispose(), [rugTex]);
  useEffect(() => () => windowTex.dispose(), [windowTex]);

  const beamColor = isWarm ? '#fde68a' : '#7dd3fc';
  const beamOpacity = mood === 'dramatic' ? 0.14 : isWarm ? 0.1 : 0.08;

  return (
    <group>
      <color attach="background" args={[isWarm ? '#1b120b' : '#0b1220']} />
      <ambientLight intensity={mood === 'dramatic' ? 0.28 : isWarm ? 0.42 : 0.34} color={isWarm ? '#f5e2c4' : '#cbd5e1'} />
      <hemisphereLight
        args={[isWarm ? '#fde68a' : '#93c5fd', '#2e1b10', mood === 'dramatic' ? 0.38 : 0.5]}
      />
      {/* Directional sunlight / moonlight streaming through the tall arched back window */}
      <directionalLight
        position={[0, 10.5, -10.0]}
        intensity={mood === 'dramatic' ? 1.4 : isWarm ? 1.25 : 0.95}
        color={isWarm ? '#ffedd5' : '#bae6fd'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      {/* Warm chandelier light pools */}
      <pointLight position={[0, 8.2, -3.8]} intensity={mood === 'dramatic' ? 28 : 34} distance={26} color="#fde68a" />
      <pointLight position={[0, 8.2, 4.0]} intensity={mood === 'dramatic' ? 18 : 28} distance={24} color="#fef3c7" />
      {/* Subtle amber glow behind globe/armchairs */}
      <pointLight position={[0, 6.2, -9.2]} intensity={isWarm ? 20 : 14} distance={18} color={beamColor} />

      {/* ==================== PARQUET FLOOR & LAYERED WOVEN RUG ==================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24.4, 24.4]} />
        <meshStandardMaterial map={parquetTex} roughness={0.46} metalness={0.05} />
      </mesh>
      {/* Layered woven center rug (top y <= 0.018 so character feet stay grounded) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0.6]} receiveShadow>
        <planeGeometry args={[8.2, 12.2]} />
        <meshStandardMaterial map={rugTex} roughness={0.92} metalness={0.0} />
      </mesh>
      {/* Soft rounded rug border bevel tucked flush underneath (top y = 0.014) */}
      <RBox args={[8.42, 0.014, 12.42]} radius={0.08} position={[0, 0.007, 0.6]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#4a1216" roughness={0.94} />
      </RBox>

      {/* ==================== COFFERED CEILING & BEAMS (y = 12.4) ==================== */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 12.4, 0]}>
        <planeGeometry args={[24.4, 24.4]} />
        <NoiseMaterial kind="wood" color="#2e180c" repeat={[8, 8]} roughness={0.68} />
      </mesh>
      {([-8.2, -1.6, 5.0] as const).map((bz) => (
        <RBox key={bz} args={[24.0, 0.68, 0.64]} radius={0.09} position={[0, 12.06, bz]}>
          <NoiseMaterial kind="wood" color="#3b1f0e" repeat={[8, 1]} roughness={0.56} />
        </RBox>
      ))}
      {([-7.8, 7.8] as const).map((bx) => (
        <RBox key={bx} args={[0.64, 0.56, 24.0]} radius={0.09} position={[bx, 12.1, 0]}>
          <NoiseMaterial kind="wood" color="#3b1f0e" repeat={[1, 8]} roughness={0.56} />
        </RBox>
      ))}

      {/* Brass Pendant Chandeliers */}
      <LibraryChandelier position={[0, 9.0, -3.8]} ceilingY={12.4} />
      <LibraryChandelier position={[0, 9.0, 4.0]} ceilingY={12.4} />

      {/* ==================== PERIMETER PANELED WALLS ==================== */}
      <RBox args={[24.4, 12.6, 0.5]} radius={0.1} position={[0, 6.3, -12.0]}>
        <NoiseMaterial kind="wood" color="#3d2211" repeat={[10, 4]} roughness={0.64} />
      </RBox>
      <RBox args={[24.4, 12.6, 0.5]} radius={0.1} position={[0, 6.3, 12.0]}>
        <NoiseMaterial kind="wood" color="#3d2211" repeat={[10, 4]} roughness={0.64} />
      </RBox>
      <RBox args={[0.5, 12.6, 24.4]} radius={0.1} position={[-12.0, 6.3, 0]}>
        <NoiseMaterial kind="wood" color="#442513" repeat={[10, 4]} roughness={0.64} />
      </RBox>
      <RBox args={[0.5, 12.6, 24.4]} radius={0.1} position={[12.0, 6.3, 0]}>
        <NoiseMaterial kind="wood" color="#442513" repeat={[10, 4]} roughness={0.64} />
      </RBox>

      {/* ==================== TALL GOTHIC ARCHED WINDOW & LIGHT SHAFTS ==================== */}
      <group position={[0, 0, -11.58]}>
        {/* Lower stone dado panel beneath window */}
        <RBox args={[6.4, 1.35, 0.56]} radius={0.09} position={[0, 0.675, 0.08]}>
          <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
        </RBox>
        {/* Glowing arched glass plane */}
        <mesh position={[0, 5.2, 0.02]}>
          <planeGeometry args={[5.4, 7.6]} />
          <meshStandardMaterial
            map={windowTex}
            emissive={beamColor}
            emissiveIntensity={isWarm ? 0.92 : 0.72}
            roughness={0.18}
          />
        </mesh>
        {/* Upper semicircular stained-glass arch */}
        <mesh position={[0, 9.0, 0.02]}>
          <circleGeometry args={[2.7, 32, 0, Math.PI]} />
          <meshStandardMaterial
            map={windowTex}
            emissive={beamColor}
            emissiveIntensity={isWarm ? 1.05 : 0.8}
            roughness={0.18}
          />
        </mesh>
        {/* Heavy gothic stone/wood outer surround frame */}
        {([-2.86, 2.86] as const).map((wx) => (
          <RBox key={wx} args={[0.52, 8.2, 0.58]} radius={0.09} position={[wx, 5.05, 0.16]}>
            <NoiseMaterial kind="concrete" color="#cfc0a6" roughness={0.6} />
          </RBox>
        ))}
        <mesh position={[0, 9.0, 0.16]}>
          <torusGeometry args={[2.86, 0.3, 12, 32, Math.PI]} />
          <NoiseMaterial kind="concrete" color="#cfc0a6" roughness={0.6} />
        </mesh>
        {/* Window sill */}
        <RBox args={[6.6, 0.32, 0.78]} radius={0.09} position={[0, 1.38, 0.2]}>
          <NoiseMaterial kind="concrete" color="#d6c8af" roughness={0.56} />
        </RBox>
        {/* Interior wood mullions */}
        {([-0.95, 0.95] as const).map((mx) => (
          <RBox key={mx} args={[0.2, 8.6, 0.24]} radius={0.08} position={[mx, 5.65, 0.1]}>
            <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
          </RBox>
        ))}
        {([3.8, 6.4, 9.0] as const).map((my) => (
          <RBox key={my} args={[5.6, 0.22, 0.24]} radius={0.08} position={[0, my, 0.1]}>
            <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.56} />
          </RBox>
        ))}

        {/* Diagonal volumetric shafts of warm light falling across the room */}
        {([-1.4, 0, 1.4] as const).map((sx, idx) => (
          <mesh
            key={sx}
            position={[sx, 4.4, 5.2 + idx * 0.15]}
            rotation={[0.58, 0, 0]}
          >
            <coneGeometry args={[2.3, 13.8, 12, 1, true]} />
            <meshBasicMaterial
              color={beamColor}
              transparent
              opacity={beamOpacity * (idx === 1 ? 1.15 : 0.78)}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* ==================== FLOOR-TO-CEILING BOOKSHELVES ==================== */}
      {/* Left Wall — Lower Tier (y = 0) & Upper Mezzanine Tier (y = 5.4) */}
      {([-6.2, -2.0, 2.2, 6.4] as const).map((bz, idx) => (
        <group key={`L-${bz}`}>
          <BookshelfBay
            position={[-11.05, 0, bz]}
            rotationY={Math.PI * 0.5}
            width={4.0}
            height={5.05}
            rows={4}
            seed={10 + idx}
          />
          <BookshelfBay
            position={[-11.05, 5.45, bz]}
            rotationY={Math.PI * 0.5}
            width={4.0}
            height={5.05}
            rows={4}
            seed={40 + idx}
          />
        </group>
      ))}
      {/* Right Wall — Lower Tier & Upper Mezzanine Tier */}
      {([-6.2, -2.0, 2.2, 6.4] as const).map((bz, idx) => (
        <group key={`R-${bz}`}>
          <BookshelfBay
            position={[11.05, 0, bz]}
            rotationY={-Math.PI * 0.5}
            width={4.0}
            height={5.05}
            rows={4}
            seed={70 + idx}
          />
          <BookshelfBay
            position={[11.05, 5.45, bz]}
            rotationY={-Math.PI * 0.5}
            width={4.0}
            height={5.05}
            rows={4}
            seed={100 + idx}
          />
        </group>
      ))}
      {/* Back Wall Flanking Tall Gothic Window — Lower & Upper */}
      {([-6.2, 6.2] as const).map((bx, idx) => (
        <group key={`B-${bx}`}>
          <BookshelfBay
            position={[bx, 0, -11.05]}
            width={4.4}
            height={5.05}
            rows={4}
            seed={130 + idx}
          />
          <BookshelfBay
            position={[bx, 5.45, -11.05]}
            width={4.4}
            height={5.05}
            rows={4}
            seed={150 + idx}
          />
        </group>
      ))}

      {/* ==================== MEZZANINE BALCONY & BALUSTRADE (y = 5.4) ==================== */}
      {/* Left walkway deck */}
      <RBox args={[3.5, 0.36, 23.2]} radius={0.09} position={[-10.0, 5.26, 0]}>
        <NoiseMaterial kind="wood" color="#472611" repeat={[2, 8]} roughness={0.56} />
      </RBox>
      <MezzanineBalustrade length={20.2} position={[-8.35, 5.44, 0.2]} rotationY={Math.PI * 0.5} />

      {/* Right walkway deck */}
      <RBox args={[3.5, 0.36, 23.2]} radius={0.09} position={[10.0, 5.26, 0]}>
        <NoiseMaterial kind="wood" color="#472611" repeat={[2, 8]} roughness={0.56} />
      </RBox>
      <MezzanineBalustrade length={20.2} position={[8.35, 5.44, 0.2]} rotationY={-Math.PI * 0.5} />

      {/* Back mezzanine flanking decks (split cleanly around the tall central window) */}
      {([-7.3, 7.3] as const).map((bx) => (
        <group key={`MB-${bx}`}>
          <RBox args={[7.4, 0.36, 3.2]} radius={0.09} position={[bx, 5.26, -10.2]}>
            <NoiseMaterial kind="wood" color="#472611" repeat={[3, 2]} roughness={0.56} />
          </RBox>
          <MezzanineBalustrade length={4.8} position={[bx + (bx < 0 ? 1.1 : -1.1), 5.44, -8.68]} />
        </group>
      ))}

      {/* Decorative rounded support brackets beneath mezzanine */}
      {([-1, 1] as const).map((side) =>
        ([-6.0, -1.6, 2.8, 7.2] as const).map((bz) => (
          <RBox
            key={`BR-${side}-${bz}`}
            args={[1.2, 0.55, 0.28]}
            radius={0.08}
            position={[side * 9.0, 4.86, bz]}
          >
            <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.54} />
          </RBox>
        )),
      )}

      {/* ==================== ORNATE PILLARS ==================== */}
      {([-7.8, 7.8] as const).map((px) =>
        ([-8.2, -1.6, 5.0] as const).map((pz) => (
          <OrnatePillar key={`P-${px}-${pz}`} position={[px, 0, pz]} height={12.0} />
        )),
      )}

      {/* ==================== ROLLING LADDER (Left Bookshelf Bay) ==================== */}
      <RollingLadder position={[-9.7, 0, -2.0]} />

      {/* ==================== READING TABLES & BANKER LAMPS ==================== */}
      {/* Flanking center stage so x in [-4.2, +4.2] stays wide open for actors */}
      <ReadingTable position={[-5.75, 0, 2.6]} lampColor="green" />
      <ReadingTable position={[5.75, 0, 2.6]} lampColor="amber" rotationY={Math.PI} />

      {/* ==================== VELVET ARMCHAIRS & SIDE TABLE ==================== */}
      <VelvetArmchair position={[-5.55, 0, -4.6]} rotationY={0.72} color="#7f1d1d" />
      <VelvetArmchair position={[5.55, 0, -4.6]} rotationY={-0.72} color="#14532d" />

      {/* Small rounded walnut side table beside left velvet armchair */}
      <group position={[-6.85, 0, -6.2]}>
        <mesh position={[0, 0.58, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 1.16, 12]} />
          <NoiseMaterial kind="wood" color="#3b1f0e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.68, 0.64, 0.14, 18]} />
          <NoiseMaterial kind="wood" color="#5c3317" roughness={0.44} />
        </mesh>
        <BankerLamp position={[0, 1.25, 0]} shadeColor="amber" rotationY={0.5} />
      </group>

      {/* ==================== ANTIQUE GLOBE STAND ==================== */}
      <AntiqueGlobeStand position={[5.4, 0, -7.2]} />
    </group>
  );
};
