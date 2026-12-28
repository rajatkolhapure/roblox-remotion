import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox, type SkyMode} from '../components/RobloxSkybox';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

const SEG = FAST_PROP_SEGMENTS;

const RBox: React.FC<{
  args: [number, number, number];
  radius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = 0.09,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.35, args[1] * 0.35, args[2] * 0.35);
    return new RoundedBoxGeometry(args[0], args[1], args[2], SEG, r);
  }, [args[0], args[1], args[2], radius]);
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

function makeMarbleFloorTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const tiles = 4;
  const tile = size / tiles;

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const isLight = (tx + ty) % 2 === 0;
      const x0 = tx * tile;
      const y0 = ty * tile;
      const seed = tx * 17 + ty * 31 + 7;

      // Cream warm marble vs muted museum slate-green charcoal marble
      const grad = ctx.createLinearGradient(x0, y0, x0 + tile, y0 + tile);
      if (isLight) {
        grad.addColorStop(0, '#f3ecdd');
        grad.addColorStop(0.55, '#e8dec9');
        grad.addColorStop(1, '#ede4d2');
      } else {
        grad.addColorStop(0, '#314542');
        grad.addColorStop(0.5, '#283936');
        grad.addColorStop(1, '#394f4b');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x0, y0, tile, tile);

      // Roughness base (slightly glossy marble tiles with subtle variance)
      const baseRough = isLight ? 92 : 76;
      rctx.fillStyle = `rgb(${baseRough},${baseRough},${baseRough})`;
      rctx.fillRect(x0, y0, tile, tile);

      // Delicate marble veins
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, tile, tile);
      ctx.clip();
      for (let v = 0; v < 4; v++) {
        const s = seed + v * 13;
        ctx.beginPath();
        const startX = x0 + ((s * 29) % tile);
        ctx.moveTo(startX, y0);
        ctx.bezierCurveTo(
          x0 + ((s * 41) % tile),
          y0 + tile * 0.32,
          x0 + ((s * 53) % tile),
          y0 + tile * 0.68,
          x0 + ((s * 67) % tile),
          y0 + tile,
        );
        ctx.strokeStyle = isLight
          ? 'rgba(148, 134, 112, 0.22)'
          : 'rgba(186, 204, 198, 0.16)';
        ctx.lineWidth = v % 2 === 0 ? 1.8 : 0.9;
        ctx.stroke();

        rctx.beginPath();
        rctx.moveTo(startX, y0);
        rctx.bezierCurveTo(
          x0 + ((s * 41) % tile),
          y0 + tile * 0.32,
          x0 + ((s * 53) % tile),
          y0 + tile * 0.68,
          x0 + ((s * 67) % tile),
          y0 + tile,
        );
        rctx.strokeStyle = 'rgb(138,138,138)';
        rctx.lineWidth = 2;
        rctx.stroke();
      }
      ctx.restore();

      // Subtle bevel grout line
      ctx.strokeStyle = isLight ? 'rgba(130, 118, 96, 0.35)' : 'rgba(20, 30, 28, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x0 + 1.5, y0 + 1.5, tile - 3, tile - 3);
      rctx.strokeStyle = 'rgb(215,215,215)';
      rctx.lineWidth = 3;
      rctx.strokeRect(x0 + 1.5, y0 + 1.5, tile - 3, tile - 3);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 4.5);
  map.anisotropy = IS_FAST_RENDER ? 1 : 4;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 4.5);
  roughnessMap.anisotropy = IS_FAST_RENDER ? 1 : 4;
  roughnessMap.needsUpdate = true;

  return {map, roughnessMap};
}

function makeMuseumBannerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 220);
  grad.addColorStop(0, '#1f332f');
  grad.addColorStop(1, '#14221f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 220);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 996, 192);
  ctx.strokeStyle = '#f3d87c';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 968, 164);
  ctx.fillStyle = '#f6df90';
  ctx.font = '700 92px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CITY MUSEUM', 512, 114);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePlaqueTexture(title: string, bg: string, border: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = fg;
  ctx.font = '700 54px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePriceCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, 256, 180);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 236, 160);
  ctx.fillStyle = '#991b1b';
  ctx.font = '900 84px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$12', 128, 78);
  ctx.fillStyle = '#1f2937';
  ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText('TOY CROWN', 128, 138);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeSecurityMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 200;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e2428';
  ctx.fillRect(0, 0, 320, 200);
  // Subtle neutral split CCTV panes (classic monochrome gray, zero sci-fi neon!)
  const boxes = [
    [10, 10, 145, 85],
    [165, 10, 145, 85],
    [10, 105, 145, 85],
    [165, 105, 145, 85],
  ];
  boxes.forEach(([x, y, w, h], i) => {
    ctx.fillStyle = i % 2 === 0 ? '#2f373c' : '#293035';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#525f66';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // Simple hall floor silhouette inside camera pane
    ctx.fillStyle = '#475259';
    ctx.fillRect(x + 18, y + h - 28, w - 36, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px monospace';
    ctx.fillText(`HALL ${i + 1}`, x + 10, y + 20);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeOilPaintingTexture(variant: 0 | 1 | 2 | 3): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (variant === 0) {
    // Golden dusk hills & cypress trees
    const sky = ctx.createLinearGradient(0, 0, 0, 310);
    sky.addColorStop(0, '#4f6d82');
    sky.addColorStop(0.55, '#c99768');
    sky.addColorStop(1, '#efd3a2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = '#f8e6b8';
    ctx.beginPath();
    ctx.arc(240, 225, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c7552';
    ctx.beginPath();
    ctx.moveTo(0, 310);
    ctx.quadraticCurveTo(120, 250, 255, 305);
    ctx.quadraticCurveTo(320, 330, 384, 285);
    ctx.lineTo(384, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    ctx.fillStyle = '#3f5136';
    ctx.beginPath();
    ctx.moveTo(0, 365);
    ctx.quadraticCurveTo(160, 315, 384, 375);
    ctx.lineTo(384, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    // Cypress silhouettes
    [76, 112, 294].forEach((cx, i) => {
      ctx.fillStyle = '#263424';
      ctx.beginPath();
      ctx.ellipse(cx, 330 - (i % 2) * 18, 12, 54, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (variant === 1) {
    // Classic sunlit sailboat harbor
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, '#5a83a8');
    sky.addColorStop(1, '#dce8ef');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 384, 270);
    const sea = ctx.createLinearGradient(0, 260, 0, 512);
    sea.addColorStop(0, '#2c536d');
    sea.addColorStop(1, '#1a3346');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 260, 384, 252);
    // Distant ridge
    ctx.fillStyle = '#5c6b78';
    ctx.beginPath();
    ctx.moveTo(0, 264);
    ctx.lineTo(95, 224);
    ctx.lineTo(190, 250);
    ctx.lineTo(285, 212);
    ctx.lineTo(384, 256);
    ctx.lineTo(384, 266);
    ctx.lineTo(0, 266);
    ctx.fill();
    // Sailboats
    ctx.fillStyle = '#6c3e26';
    ctx.beginPath();
    ctx.moveTo(120, 345);
    ctx.lineTo(235, 345);
    ctx.lineTo(212, 372);
    ctx.lineTo(140, 372);
    ctx.fill();
    ctx.fillStyle = '#f5eedf';
    ctx.beginPath();
    ctx.moveTo(175, 336);
    ctx.lineTo(175, 195);
    ctx.lineTo(226, 336);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(168, 336);
    ctx.lineTo(168, 226);
    ctx.lineTo(126, 336);
    ctx.fill();
    // Warm water reflections
    ctx.fillStyle = 'rgba(245, 238, 223, 0.25)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(142 + (i % 2) * 14, 382 + i * 16, 70 - i * 6, 4);
    }
  } else if (variant === 2) {
    // Warm classical still-life urn on dark velvet backdrop
    const bg = ctx.createRadialGradient(192, 230, 30, 192, 256, 320);
    bg.addColorStop(0, '#5a3f2f');
    bg.addColorStop(1, '#221712');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = '#3b281c';
    ctx.fillRect(0, 370, 384, 142);
    // Brass amphora vase
    ctx.fillStyle = '#c29b4d';
    ctx.beginPath();
    ctx.ellipse(192, 286, 62, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9e7730';
    ctx.fillRect(164, 178, 56, 44);
    ctx.fillStyle = '#d9b96f';
    ctx.beginPath();
    ctx.ellipse(192, 176, 44, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit flowers
    [
      [152, 142, '#d8b4a0', 22],
      [196, 118, '#efe2c6', 26],
      [234, 152, '#c86f5e', 21],
      [172, 162, '#e2bd6c', 18],
    ].forEach(([fx, fy, fc, fr]) => {
      ctx.fillStyle = fc as string;
      ctx.beginPath();
      ctx.arc(fx as number, fy as number, fr as number, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Misty alpine valley painting
    const sky = ctx.createLinearGradient(0, 0, 0, 290);
    sky.addColorStop(0, '#6a8298');
    sky.addColorStop(1, '#dde5e8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = '#73828a';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.lineTo(120, 155);
    ctx.lineTo(240, 260);
    ctx.lineTo(320, 175);
    ctx.lineTo(384, 240);
    ctx.lineTo(384, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    ctx.fillStyle = '#edf2f4';
    ctx.beginPath();
    ctx.moveTo(120, 155);
    ctx.lineTo(94, 198);
    ctx.lineTo(146, 198);
    ctx.fill();
    ctx.fillStyle = '#475c55';
    ctx.beginPath();
    ctx.moveTo(0, 325);
    ctx.quadraticCurveTo(180, 278, 384, 340);
    ctx.lineTo(384, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    ctx.fillStyle = '#89a7b1';
    ctx.beginPath();
    ctx.moveTo(120, 355);
    ctx.quadraticCurveTo(215, 395, 165, 512);
    ctx.lineTo(255, 512);
    ctx.quadraticCurveTo(245, 390, 195, 352);
    ctx.fill();
  }

  // Subtle dark canvas inner vignette
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.32)';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 370, 498);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const FramedPainting: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  variant: 0 | 1 | 2 | 3;
  width?: number;
  height?: number;
  lampLit?: boolean;
}> = ({position, rotationY = 0, variant, width = 3.6, height = 4.6, lampLit = true}) => {
  const tex = useMemo(() => makeOilPaintingTexture(variant), [variant]);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rich antique gold frame border */}
      <RBox args={[width + 0.56, height + 0.56, 0.24]} radius={0.07} position={[0, 0, -0.02]}>
        <NoiseMaterial kind="metal" color="#b8923a" metalness={0.72} roughness={0.34} />
      </RBox>
      <RBox args={[width + 0.22, height + 0.22, 0.28]} radius={0.04} position={[0, 0, 0.01]}>
        <NoiseMaterial kind="wood" color="#4a3723" roughness={0.62} />
      </RBox>
      {/* Painting canvas */}
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={tex} roughness={0.78} metalness={0.02} />
      </mesh>
      {/* Brass gallery picture light above frame */}
      <RBox args={[1.6, 0.14, 0.2]} radius={0.05} position={[0, height / 2 + 0.48, 0.42]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.8} roughness={0.28} />
      </RBox>
      <mesh position={[0, height / 2 + 0.41, 0.44]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.32, 8]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fde68a"
          emissiveIntensity={lampLit ? 1.4 : 0.4}
        />
      </mesh>
      <mesh position={[0, height / 2 + 0.36, 0.18]} rotation={[0.45, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.55, 8]} />
        <NoiseMaterial kind="metal" color="#9e7b2f" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
};

const PottedPalm: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({position, scale = 1}) => {
  return (
    <group position={position} scale={scale}>
      {/* Rounded cream stone classical urn planter */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.68, 0.44, 14]} />
        <NoiseMaterial kind="stucco" color="#ded5c3" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.48, 1.0, 14]} />
        <NoiseMaterial kind="stucco" color="#e8e0cf" roughness={0.58} />
      </mesh>
      <mesh position={[0, 1.44, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.74, 0.09, 8, 18]} />
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.72} roughness={0.32} />
      </mesh>
      {/* Soil disc */}
      <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.68, 0.68, 0.12, 12]} />
        <NoiseMaterial kind="bark" color="#3c2b1f" roughness={0.95} />
      </mesh>
      {/* Multi-stem rounded palm fronds */}
      {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, i) => (
        <group key={i} rotation={[0, ang, 0]}>
          <mesh
            position={[0.18, 2.25 + (i % 2) * 0.25, 0]}
            rotation={[0, 0, -0.34 - (i % 2) * 0.08]}
            castShadow
          >
            <cylinderGeometry args={[0.04, 0.075, 1.85, 8]} />
            <NoiseMaterial kind="bark" color="#526b42" roughness={0.85} />
          </mesh>
          <mesh
            position={[0.62, 3.05 + (i % 2) * 0.28, 0]}
            rotation={[0, 0, -1.08]}
            scale={[1, 0.36, 0.65]}
            castShadow
          >
            <dodecahedronGeometry args={[0.78, 1]} />
            <NoiseMaterial
              kind="foliage"
              color={i % 2 === 0 ? '#2f6d46' : '#3a7d50'}
              roughness={0.82}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.2, 0]} castShadow>
        <dodecahedronGeometry args={[0.62, 1]} />
        <NoiseMaterial kind="foliage" color="#347449" roughness={0.82} />
      </mesh>
    </group>
  );
};

const MuseumBench: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Walnut bench apron frame */}
      <RBox args={[1.18, 0.2, 3.45]} radius={0.05} position={[0, 0.66, 0]}>
        <NoiseMaterial kind="wood" color="#4e3322" repeat={[2, 1]} roughness={0.56} />
      </RBox>
      {/* Plump tufted deep forest-emerald velvet cushion */}
      <RBox args={[1.14, 0.26, 3.36]} radius={0.11} position={[0, 0.87, 0]}>
        <NoiseMaterial kind="fabric" color="#224f42" repeat={[2, 3]} roughness={0.88} />
      </RBox>
      {/* Brass button tufts */}
      {[-0.95, 0, 0.95].map((tz, i) => (
        <mesh key={i} position={[0, 1.0, tz]}>
          <sphereGeometry args={[0.055, 10, 8]} />
          <NoiseMaterial kind="metal" color="#d4af37" metalness={0.82} roughness={0.28} />
        </mesh>
      ))}
      {/* Tapered walnut legs + brass feet */}
      {([
        [-0.44, -1.32],
        [0.44, -1.32],
        [-0.44, 1.32],
        [0.44, 1.32],
      ] as Array<[number, number]>).map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.095, 0.068, 0.6, 10]} />
            <NoiseMaterial kind="wood" color="#462d1e" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.072, 0.076, 0.12, 10]} />
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.85} roughness={0.24} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const EngagedPilaster: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  height?: number;
}> = ({position, rotationY = 0, height = 13.0}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base plinth */}
      <RBox args={[1.38, 1.0, 1.05]} radius={0.08} position={[0, 0.5, 0]}>
        <NoiseMaterial kind="stucco" color="#ded4c0" roughness={0.58} />
      </RBox>
      <RBox args={[1.24, 0.22, 0.92]} radius={0.05} position={[0, 1.1, 0]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.68} roughness={0.34} />
      </RBox>
      {/* Main fluted column shaft */}
      <RBox args={[1.05, height - 2.35, 0.78]} radius={0.14} position={[0, 1.2 + (height - 2.35) / 2, 0]}>
        <NoiseMaterial kind="stucco" color="#ebe4d4" roughness={0.64} />
      </RBox>
      {/* Classical capital */}
      <RBox args={[1.26, 0.28, 0.94]} radius={0.06} position={[0, height - 1.0, 0]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.68} roughness={0.34} />
      </RBox>
      <RBox args={[1.48, 0.58, 1.12]} radius={0.08} position={[0, height - 0.55, 0]}>
        <NoiseMaterial kind="stucco" color="#e4dac5" roughness={0.6} />
      </RBox>
    </group>
  );
};

const ArchedWindowMullions: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width: number;
  bottomY: number;
  rectHeight: number;
  glassTint: string;
}> = ({position, rotationY = 0, width, bottomY, rectHeight, glassTint}) => {
  const archR = width / 2;
  const springY = bottomY + rectHeight;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Warm bronze sill */}
      <RBox args={[width + 0.5, 0.26, 0.72]} radius={0.05} position={[0, bottomY, 0]}>
        <NoiseMaterial kind="stucco" color="#ddd2bc" roughness={0.55} />
      </RBox>
      {/* Left/right arched jamb pilasters */}
      <RBox args={[0.28, rectHeight, 0.42]} radius={0.05} position={[-archR, bottomY + rectHeight / 2, 0]}>
        <NoiseMaterial kind="metal" color="#3b3228" metalness={0.6} roughness={0.38} />
      </RBox>
      <RBox args={[0.28, rectHeight, 0.42]} radius={0.05} position={[archR, bottomY + rectHeight / 2, 0]}>
        <NoiseMaterial kind="metal" color="#3b3228" metalness={0.6} roughness={0.38} />
      </RBox>
      {/* Arched upper bronze ring */}
      <mesh position={[0, springY, 0]} castShadow={false}>
        <torusGeometry args={[archR, 0.14, 10, 28, Math.PI]} />
        <NoiseMaterial kind="metal" color="#3b3228" metalness={0.6} roughness={0.38} />
      </mesh>
      {/* Gold decorative outer arch trim */}
      <mesh position={[0, springY, 0.18]} castShadow={false}>
        <torusGeometry args={[archR + 0.24, 0.08, 8, 28, Math.PI]} />
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Slim vertical & horizontal mullions */}
      {[-width * 0.22, 0, width * 0.22].map((mx, i) => (
        <mesh key={i} position={[mx, bottomY + rectHeight / 2, 0]} castShadow={false}>
          <cylinderGeometry args={[0.045, 0.045, rectHeight, 8]} />
          <NoiseMaterial kind="metal" color="#473d31" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      {[0.33, 0.66, 1.0].map((f, i) => (
        <RBox
          key={i}
          args={[width, 0.09, 0.12]}
          radius={0.025}
          position={[0, bottomY + rectHeight * f, 0]}
          castShadow={false}
        >
          <NoiseMaterial kind="metal" color="#473d31" metalness={0.65} roughness={0.35} />
        </RBox>
      ))}
      {/* Radial sunburst mullions inside arch */}
      {[Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * (archR * 0.5), springY + Math.sin(a) * (archR * 0.5), 0]}
          rotation={[0, 0, a - Math.PI / 2]}
          castShadow={false}
        >
          <cylinderGeometry args={[0.038, 0.038, archR, 8]} />
          <NoiseMaterial kind="metal" color="#473d31" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      {/* Transparent window glazing (skybox remains fully visible!) */}
      <mesh position={[0, bottomY + rectHeight / 2, -0.05]} castShadow={false}>
        <planeGeometry args={[width - 0.1, rectHeight]} />
        <meshStandardMaterial
          color={glassTint}
          transparent
          opacity={0.14}
          roughness={0.08}
          metalness={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, springY, -0.05]} castShadow={false}>
        <circleGeometry args={[archR - 0.08, 22, 0, Math.PI]} />
        <meshStandardMaterial
          color={glassTint}
          transparent
          opacity={0.14}
          roughness={0.08}
          metalness={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const BrassPendantLamp: React.FC<{
  position: [number, number, number];
  glowIntensity: number;
  glowColor: string;
}> = ({position, glowIntensity, glowColor}) => (
  <group position={position}>
    {/* Suspension brass rod rising up toward ceiling */}
    <mesh position={[0, 1.35, 0]} castShadow={false}>
      <cylinderGeometry args={[0.04, 0.04, 2.3, 8]} />
      <NoiseMaterial kind="metal" color="#b8923a" metalness={0.82} roughness={0.28} />
    </mesh>
    {/* Tiered brass chandelier ring */}
    <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.56, 0.065, 10, 20]} />
      <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.85} roughness={0.24} />
    </mesh>
    <mesh position={[0, 0.36, 0]}>
      <coneGeometry args={[0.38, 0.28, 12]} />
      <NoiseMaterial kind="metal" color="#9e7b2f" metalness={0.82} roughness={0.3} />
    </mesh>
    {/* Warm opal glass globe */}
    <mesh position={[0, -0.02, 0]}>
      <sphereGeometry args={[0.34, 14, 12]} />
      <meshStandardMaterial
        color="#fffbeb"
        emissive={glowColor}
        emissiveIntensity={glowIntensity}
        roughness={0.22}
      />
    </mesh>
  </group>
);

export type MuseumMood = 'morning' | 'day' | 'golden_hour' | 'sunset' | 'night' | 'stormy';

export interface GrandMuseumHallProps {
  /** Mood controls skybox, lighting warmth/intensity, window glass tint, and sunbeams */
  mood?: MuseumMood;
}

/**
 * Reusable 3D location: Grand City Museum Hall.
 * Floor inner envelope X: -15.6..+15.6, Z: -15.6..+12.0, Ceiling Y: 13.4.
 * Central hero pedestal medallion pad sits at [0, 0, -2.2].
 * Speaking arena X: -4.2..+4.2, Z: -1.5..+2.8 stays wide open with clear camera corridor from Z=+5..+10.
 * Zero sharp <boxGeometry>, zero Unicode emojis, CI swangle-safe light budget.
 */
function makeArchSpandrelGeo(side: -1 | 1, archR = 4.44): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outerX = side * 4.6;
  const topY = 4.55;
  const steps = 18;
  shape.moveTo(outerX, topY);
  shape.lineTo(0, topY);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = side === 1 ? Math.PI / 2 - t * (Math.PI / 2) : Math.PI / 2 + t * (Math.PI / 2);
    shape.lineTo(Math.cos(ang) * archR, Math.sin(ang) * archR);
  }
  shape.lineTo(outerX, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {depth: 0.58, bevelEnabled: false});
  geo.translate(0, 0, -0.29);
  return geo;
}

export const GrandMuseumHall: React.FC<GrandMuseumHallProps> = ({mood = 'day'}) => {
  const isNight = mood === 'night';
  const isStormy = mood === 'stormy';
  const isGolden = mood === 'golden_hour' || mood === 'sunset';
  const isMorning = mood === 'morning';

  // Map all 6 museum moods to valid calm skybox modes (no flashing red/blue alert strobes!)
  const skyboxMode: SkyMode =
    isNight || isStormy ? 'night' : isGolden ? 'sunset' : 'day';

  const floorTex = useMemo(() => makeMarbleFloorTextures(), []);
  const bannerTex = useMemo(() => makeMuseumBannerTexture(), []);
  const giftSignTex = useMemo(
    () => makePlaqueTexture('GIFT SHOP', '#263a35', '#d4af37', '#f6df90'),
    [],
  );
  const securitySignTex = useMemo(
    () => makePlaqueTexture('SECURITY', '#1f2933', '#d4af37', '#f6df90'),
    [],
  );
  const priceCardTex = useMemo(() => makePriceCardTexture(), []);
  const monitorTex = useMemo(() => makeSecurityMonitorTexture(), []);
  const archSpandrelLeft = useMemo(() => makeArchSpandrelGeo(-1), []);
  const archSpandrelRight = useMemo(() => makeArchSpandrelGeo(1), []);

  useEffect(() => {
    return () => {
      floorTex.map.dispose();
      floorTex.roughnessMap.dispose();
      bannerTex.dispose();
      giftSignTex.dispose();
      securitySignTex.dispose();
      priceCardTex.dispose();
      monitorTex.dispose();
      archSpandrelLeft.dispose();
      archSpandrelRight.dispose();
    };
  }, [
    floorTex,
    bannerTex,
    giftSignTex,
    securitySignTex,
    priceCardTex,
    monitorTex,
    archSpandrelLeft,
    archSpandrelRight,
  ]);

  const ceilingY = 13.4;
  const wallTint = isNight
    ? '#c7c1b3'
    : isStormy
      ? '#c3c9cc'
      : isGolden
        ? '#f2dfc3'
        : isMorning
          ? '#eeeae1'
          : '#f0e8d8';
  const wainscotColor = isNight ? '#3c2a1d' : '#5b3c27';
  const glassTint = isNight
    ? '#93c5fd'
    : isStormy
      ? '#94a3b8'
      : isGolden
        ? '#fde68a'
        : '#dbeafe';
  const pendantGlowColor = isNight || isStormy ? '#fde68a' : '#fef3c7';
  const pendantGlowInt = isNight ? 2.4 : isStormy ? 2.1 : isGolden ? 1.6 : 1.05;
  const showSunbeam = !isNight && !isStormy;
  const beamColor = isGolden ? '#ffd796' : isMorning ? '#e8f4ff' : '#fff8dc';
  const beamOpacity = isGolden ? 0.07 : 0.048;

  return (
    <group name="GrandMuseumHall">
      <RobloxSkybox mode={skyboxMode} />

      {/* Minimal CI-safe interior fill lights so lit faces stay crisp even in night/stormy moods */}
      <ambientLight
        intensity={isNight ? 0.34 : isStormy ? 0.36 : isGolden ? 0.44 : 0.52}
        color={isNight ? '#cbd5e1' : isStormy ? '#cbd5e1' : isGolden ? '#ffedd5' : '#fffaf0'}
      />
      <hemisphereLight
        args={[
          isNight ? '#94a3b8' : isStormy ? '#94a3b8' : isGolden ? '#fde68a' : '#f8fafc',
          isNight ? '#263038' : '#594e3f',
          isNight ? 0.68 : isStormy ? 0.7 : 0.92,
        ]}
      />
      <directionalLight
        position={isGolden ? [-5, 11.5, 8.5] : [4, 12.2, 8.8]}
        intensity={isNight ? 1.05 : isStormy ? 0.95 : isGolden ? 1.45 : 1.38}
        color={isNight ? '#dbeafe' : isGolden ? '#ffdfb3' : '#fffaf0'}
      />
      <directionalLight
        position={[-6, 9.5, 5.5]}
        intensity={isNight ? 0.48 : 0.62}
        color={isGolden ? '#bfdbfe' : '#e0f2fe'}
      />
      {/* Single gentle warm spotlight over the hero crown pedestal (full quality mode) */}
      {!IS_FAST_RENDER && (
        <pointLight
          position={[0, 9.2, -2.0]}
          intensity={isNight ? 32 : isStormy ? 26 : 18}
          distance={20}
          decay={2}
          color={isNight ? '#fde68a' : '#fffbeb'}
        />
      )}

      {/* === FLOOR (Marble Checkerboard — rounded slab, zero sharp boxGeometry) === */}
      <RBox args={[33.2, 0.32, 29.2]} radius={0.05} position={[0, -0.16, -2.0]} castShadow={false}>
        <meshStandardMaterial
          map={floorTex.map}
          roughnessMap={floorTex.roughnessMap}
          roughness={0.38}
          metalness={0.07}
        />
      </RBox>

      {/* Subtle central hero medallion inlay pad at [0, 0, -2.2] (ultra-low height so props ground cleanly) */}
      <group position={[0, 0, -2.2]}>
        <mesh position={[0, 0.008, 0]} receiveShadow>
          <cylinderGeometry args={[3.35, 3.4, 0.016, 40]} />
          <NoiseMaterial kind="stucco" color="#e8dfc9" roughness={0.34} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.012, 0]} receiveShadow>
          <cylinderGeometry args={[2.86, 2.86, 0.016, 40]} />
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.016, 0]} receiveShadow>
          <cylinderGeometry args={[2.62, 2.62, 0.016, 40]} />
          <NoiseMaterial kind="stucco" color="#22443c" roughness={0.32} metalness={0.08} />
        </mesh>
      </group>

      {/* Front entry velvet runner rug (stops at z=+3.2 so z=[-5..+3] stays bright marble for ink clue contrast) */}
      <group position={[0, 0.01, 7.6]}>
        <RBox args={[4.6, 0.02, 8.8]} radius={0.01} castShadow={false}>
          <NoiseMaterial kind="fabric" color="#6b1d28" repeat={[2, 4]} roughness={0.92} />
        </RBox>
        <RBox args={[0.16, 0.024, 8.8]} radius={0.01} position={[-2.15, 0.002, 0]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.72} roughness={0.35} />
        </RBox>
        <RBox args={[0.16, 0.024, 8.8]} radius={0.01} position={[2.15, 0.002, 0]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.72} roughness={0.35} />
        </RBox>
      </group>

      {/* === BACK WALL (z = -15.6 inner face, real arched center window opening to skybox!) === */}
      {/* Solid gallery flanks for framed paintings */}
      <RBox args={[11.8, ceilingY, 0.65]} radius={0.08} position={[-10.3, ceilingY / 2, -15.92]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[4, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[11.8, ceilingY, 0.65]} radius={0.08} position={[10.3, ceilingY / 2, -15.92]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[4, 3]} roughness={0.78} />
      </RBox>
      {/* Center lower marble wainscot beneath tall grand arch window (y = 0..2.2) */}
      <RBox args={[9.0, 2.25, 0.65]} radius={0.07} position={[0, 1.125, -15.92]}>
        <NoiseMaterial kind="stucco" color="#ded4c0" repeat={[3, 1]} roughness={0.55} />
      </RBox>
      {/* Center spandrel header above grand arch (y = 10.75..13.4) */}
      <RBox args={[9.2, 2.65, 0.65]} radius={0.07} position={[0, 12.075, -15.92]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[3, 1]} roughness={0.78} />
      </RBox>
      {/* Curved upper corner spandrel fills strictly outside the gold arch ring (r=4.44) */}
      <mesh position={[0, 6.45, -15.92]} geometry={archSpandrelLeft} receiveShadow>
        <NoiseMaterial kind="stucco" color={wallTint} roughness={0.78} />
      </mesh>
      <mesh position={[0, 6.45, -15.92]} geometry={archSpandrelRight} receiveShadow>
        <NoiseMaterial kind="stucco" color={wallTint} roughness={0.78} />
      </mesh>
      <ArchedWindowMullions
        position={[0, 0, -15.72]}
        width={8.4}
        bottomY={2.25}
        rectHeight={4.2}
        glassTint={glassTint}
      />

      {/* Grand back-wall framed museum plaque ("CITY MUSEUM") */}
      <group position={[0, 11.45, -15.42]}>
        <RBox args={[6.9, 1.55, 0.24]} radius={0.07}>
          <NoiseMaterial kind="metal" color="#b8923a" metalness={0.78} roughness={0.28} />
        </RBox>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[6.4, 1.28]} />
          <meshStandardMaterial map={bannerTex} roughness={0.42} metalness={0.12} />
        </mesh>
      </group>

      {/* Back-wall classic oil paintings */}
      <FramedPainting position={[-9.8, 5.7, -15.5]} variant={0} width={4.2} height={5.2} lampLit />
      <FramedPainting position={[9.8, 5.7, -15.5]} variant={1} width={4.2} height={5.2} lampLit />

      {/* Back wainscoting + baseboards */}
      <RBox args={[31.4, 1.9, 0.24]} radius={0.05} position={[0, 0.95, -15.5]}>
        <NoiseMaterial kind="wood" color={wainscotColor} repeat={[9, 1]} roughness={0.64} />
      </RBox>
      <RBox args={[31.6, 0.36, 0.32]} radius={0.05} position={[0, 0.18, -15.48]}>
        <NoiseMaterial kind="stucco" color="#d4cab4" repeat={[8, 1]} roughness={0.5} />
      </RBox>
      <RBox args={[31.6, 0.16, 0.3]} radius={0.04} position={[0, 1.96, -15.47]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.7} roughness={0.32} />
      </RBox>

      {/* === LEFT WALL (x = -15.6 inner face, TWO real arched window bays open to skybox!) === */}
      {/* Wall piers separating z=-15.6..-10.4, -5.2..+0.8, +6.0..+12.0 */}
      <RBox args={[0.65, ceilingY, 5.6]} radius={0.08} position={[-15.92, ceilingY / 2, -13.1]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[2, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[0.65, ceilingY, 6.2]} radius={0.08} position={[-15.92, ceilingY / 2, -2.2]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[2, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[0.65, ceilingY, 6.4]} radius={0.08} position={[-15.92, ceilingY / 2, 9.2]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[2, 3]} roughness={0.78} />
      </RBox>
      {/* Left window bay sills & headers (z = -7.8 and z = +3.45, width 5.1) */}
      {[-7.8, 3.45].map((wz, i) => (
        <group key={i}>
          <RBox args={[0.65, 2.4, 5.3]} radius={0.07} position={[-15.92, 1.2, wz]}>
            <NoiseMaterial kind="stucco" color="#ded4c0" roughness={0.55} />
          </RBox>
          <RBox args={[0.65, 3.6, 5.3]} radius={0.07} position={[-15.92, 11.6, wz]}>
            <NoiseMaterial kind="stucco" color={wallTint} roughness={0.78} />
          </RBox>
          <ArchedWindowMullions
            position={[-15.72, 0, wz]}
            rotationY={Math.PI / 2}
            width={5.0}
            bottomY={2.4}
            rectHeight={4.8}
            glassTint={glassTint}
          />
        </group>
      ))}
      <RBox args={[0.24, 1.9, 28.0]} radius={0.05} position={[-15.5, 0.95, -2.0]}>
        <NoiseMaterial kind="wood" color={wainscotColor} repeat={[9, 1]} roughness={0.64} />
      </RBox>
      <RBox args={[0.32, 0.36, 28.0]} radius={0.05} position={[-15.48, 0.18, -2.0]}>
        <NoiseMaterial kind="stucco" color="#d4cab4" repeat={[8, 1]} roughness={0.5} />
      </RBox>
      <RBox args={[0.3, 0.16, 28.0]} radius={0.04} position={[-15.47, 1.96, -2.0]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.7} roughness={0.32} />
      </RBox>
      <FramedPainting position={[-15.48, 9.2, -2.2]} rotationY={Math.PI / 2} variant={2} width={3.6} height={3.5} lampLit />

      {/* === RIGHT WALL (x = +15.6 inner face, mirrored real arched window bays!) === */}
      <RBox args={[0.65, ceilingY, 5.6]} radius={0.08} position={[15.92, ceilingY / 2, -13.1]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[2, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[0.65, ceilingY, 6.2]} radius={0.08} position={[15.92, ceilingY / 2, -2.2]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[2, 3]} roughness={0.78} />
      </RBox>
      <RBox args={[0.65, ceilingY, 6.4]} radius={0.08} position={[15.92, ceilingY / 2, 9.2]}>
        <NoiseMaterial kind="stucco" color={wallTint} repeat={[2, 3]} roughness={0.78} />
      </RBox>
      {[-7.8, 3.45].map((wz, i) => (
        <group key={i}>
          <RBox args={[0.65, 2.4, 5.3]} radius={0.07} position={[15.92, 1.2, wz]}>
            <NoiseMaterial kind="stucco" color="#ded4c0" roughness={0.55} />
          </RBox>
          <RBox args={[0.65, 3.6, 5.3]} radius={0.07} position={[15.92, 11.6, wz]}>
            <NoiseMaterial kind="stucco" color={wallTint} roughness={0.78} />
          </RBox>
          <ArchedWindowMullions
            position={[15.72, 0, wz]}
            rotationY={-Math.PI / 2}
            width={5.0}
            bottomY={2.4}
            rectHeight={4.8}
            glassTint={glassTint}
          />
        </group>
      ))}
      <RBox args={[0.24, 1.9, 28.0]} radius={0.05} position={[15.5, 0.95, -2.0]}>
        <NoiseMaterial kind="wood" color={wainscotColor} repeat={[9, 1]} roughness={0.64} />
      </RBox>
      <RBox args={[0.32, 0.36, 28.0]} radius={0.05} position={[15.48, 0.18, -2.0]}>
        <NoiseMaterial kind="stucco" color="#d4cab4" repeat={[8, 1]} roughness={0.5} />
      </RBox>
      <RBox args={[0.3, 0.16, 28.0]} radius={0.04} position={[15.47, 1.96, -2.0]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.7} roughness={0.32} />
      </RBox>
      <FramedPainting position={[15.48, 9.2, -2.2]} rotationY={-Math.PI / 2} variant={3} width={3.6} height={3.5} lampLit />

      {/* Engaged Classical Pilasters (flush against walls so center & wings stay open!) */}
      <EngagedPilaster position={[-4.85, 0, -15.1]} />
      <EngagedPilaster position={[4.85, 0, -15.1]} />
      <EngagedPilaster position={[-14.6, 0, -15.1]} />
      <EngagedPilaster position={[14.6, 0, -15.1]} />
      {[-11.2, -4.6, 0.4, 6.8].map((pz) => (
        <React.Fragment key={pz}>
          <EngagedPilaster position={[-15.1, 0, pz]} rotationY={Math.PI / 2} />
          <EngagedPilaster position={[15.1, 0, pz]} rotationY={-Math.PI / 2} />
        </React.Fragment>
      ))}

      {/* Subtle crown molding along upper wall perimeter */}
      <RBox args={[32.0, 0.55, 0.58]} radius={0.08} position={[0, ceilingY - 0.35, -15.4]}>
        <NoiseMaterial kind="stucco" color="#e3d8c2" roughness={0.62} />
      </RBox>
      <RBox args={[0.58, 0.55, 28.5]} radius={0.08} position={[-15.4, ceilingY - 0.35, -2.0]}>
        <NoiseMaterial kind="stucco" color="#e3d8c2" roughness={0.62} />
      </RBox>
      <RBox args={[0.58, 0.55, 28.5]} radius={0.08} position={[15.4, ceilingY - 0.35, -2.0]}>
        <NoiseMaterial kind="stucco" color="#e3d8c2" roughness={0.62} />
      </RBox>

      {/* === COFFERED CEILING WITH HUGE CENTRAL OPEN SKYLIGHT (x:-7.2..7.2, z:-8.2..4.2) === */}
      {/* Back ceiling slab */}
      <RBox args={[33.2, 0.55, 8.4]} radius={0.06} position={[0, ceilingY + 0.2, -12.4]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#ebe4d5" repeat={[6, 2]} roughness={0.82} />
      </RBox>
      {/* Front ceiling slab */}
      <RBox args={[33.2, 0.55, 8.4]} radius={0.06} position={[0, ceilingY + 0.2, 8.4]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#ebe4d5" repeat={[6, 2]} roughness={0.82} />
      </RBox>
      {/* Left ceiling slab */}
      <RBox args={[9.4, 0.55, 12.6]} radius={0.06} position={[-11.9, ceilingY + 0.2, -2.0]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#ebe4d5" repeat={[2, 3]} roughness={0.82} />
      </RBox>
      {/* Right ceiling slab */}
      <RBox args={[9.4, 0.55, 12.6]} radius={0.06} position={[11.9, ceilingY + 0.2, -2.0]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#ebe4d5" repeat={[2, 3]} roughness={0.82} />
      </RBox>

      {/* Skylight gold-trimmed bronze frame & mullions */}
      <RBox args={[14.9, 0.45, 0.38]} radius={0.06} position={[0, ceilingY + 0.1, -8.2]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#473d31" metalness={0.68} roughness={0.34} />
      </RBox>
      <RBox args={[14.9, 0.45, 0.38]} radius={0.06} position={[0, ceilingY + 0.1, 4.2]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#473d31" metalness={0.68} roughness={0.34} />
      </RBox>
      <RBox args={[0.38, 0.45, 12.8]} radius={0.06} position={[-7.2, ceilingY + 0.1, -2.0]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#473d31" metalness={0.68} roughness={0.34} />
      </RBox>
      <RBox args={[0.38, 0.45, 12.8]} radius={0.06} position={[7.2, ceilingY + 0.1, -2.0]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#473d31" metalness={0.68} roughness={0.34} />
      </RBox>
      {[-3.6, 0, 3.6].map((sx) => (
        <RBox key={sx} args={[0.16, 0.24, 12.4]} radius={0.04} position={[sx, ceilingY + 0.26, -2.0]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#6b583d" metalness={0.68} roughness={0.32} />
        </RBox>
      ))}
      {[-5.2, -2.0, 1.2].map((sz) => (
        <RBox key={sz} args={[14.4, 0.24, 0.16]} radius={0.04} position={[0, ceilingY + 0.26, sz]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#6b583d" metalness={0.68} roughness={0.32} />
        </RBox>
      ))}
      {/* Skylight glazing (transparent so skybox clouds shine down!) */}
      <mesh position={[0, ceilingY + 0.34, -2.0]} rotation={[Math.PI / 2, 0, 0]} castShadow={false}>
        <planeGeometry args={[14.4, 12.4]} />
        <meshStandardMaterial
          color={glassTint}
          transparent
          opacity={0.1}
          roughness={0.06}
          metalness={0.1}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle skylight sunbeam shaft onto central crown pedestal */}
      {showSunbeam && (
        <mesh
          position={[isGolden ? 1.1 : 0.2, 6.8, -2.2]}
          rotation={[0, 0, isGolden ? 0.18 : 0.04]}
          castShadow={false}
        >
          <coneGeometry args={[4.4, 13.6, 20, 1, true]} />
          <meshBasicMaterial
            color={beamColor}
            transparent
            opacity={beamOpacity}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* === 6 SUSPENDED BRASS PENDANT CHANDELIERS (globes at y ~ 10.9, anchored cleanly into ceiling slabs) === */}
      {([
        [-8.2, 10.9, -8.8],
        [8.2, 10.9, -8.8],
        [-8.2, 10.9, -2.0],
        [8.2, 10.9, -2.0],
        [-8.2, 10.9, 4.8],
        [8.2, 10.9, 4.8],
      ] as Array<[number, number, number]>).map((pos, i) => (
        <BrassPendantLamp
          key={i}
          position={pos}
          glowColor={pendantGlowColor}
          glowIntensity={pendantGlowInt}
        />
      ))}

      {/* === LEFT WING: COZY WOOD MUSEUM GIFT SHOP (x ~ -10.2..-14.2, z ~ -5.4..+1.0) === */}
      <group position={[-12.2, 0, -2.2]} rotation={[0, Math.PI / 2, 0]} name="MuseumGiftShop">
        {/* Tall rounded walnut back wall panel recessed cleanly BEHIND the shelves */}
        <RBox args={[6.4, 5.1, 0.42]} radius={0.08} position={[0, 2.55, -1.86]}>
          <NoiseMaterial kind="wood" color="#4f311d" repeat={[3, 2]} roughness={0.62} />
        </RBox>
        {/* Side walnut bookcase frame cheeks */}
        <RBox args={[0.24, 5.1, 1.08]} radius={0.05} position={[-3.08, 2.55, -1.2]}>
          <NoiseMaterial kind="wood" color="#5c3a23" repeat={[1, 2]} roughness={0.62} />
        </RBox>
        <RBox args={[0.24, 5.1, 1.08]} radius={0.05} position={[3.08, 2.55, -1.2]}>
          <NoiseMaterial kind="wood" color="#5c3a23" repeat={[1, 2]} roughness={0.62} />
        </RBox>
        <RBox args={[6.75, 0.34, 1.38]} radius={0.07} position={[0, 5.2, -1.28]}>
          <NoiseMaterial kind="wood" color="#472b19" roughness={0.58} />
        </RBox>
        {/* Clean "GIFT SHOP" header plaque */}
        <mesh position={[0, 5.9, -1.42]}>
          <planeGeometry args={[3.8, 0.92]} />
          <meshStandardMaterial map={giftSignTex} roughness={0.42} />
        </mesh>
        <RBox args={[4.1, 1.15, 0.2]} radius={0.06} position={[0, 5.9, -1.55]}>
          <NoiseMaterial kind="metal" color="#b8923a" metalness={0.75} roughness={0.32} />
        </RBox>

        {/* Three oak souvenir display shelves (flush against recessed back panel z=-1.65) */}
        {[1.55, 2.85, 4.05].map((sy, si) => (
          <group key={si}>
            <RBox args={[6.0, 0.14, 1.02]} radius={0.04} position={[0, sy, -1.16]}>
              <NoiseMaterial kind="wood" color="#8a5a36" repeat={[3, 1]} roughness={0.56} />
            </RBox>
            {/* Rounded plush souvenirs & miniature museum crowns sitting fully in OPEN AIR */}
            {[-2.1, -1.05, 0.0, 1.05, 2.1].map((px, pi) => {
              if (si === 1 && pi === 2) return null; // Missing toy crown spot!
              if (si === 1 && (pi === 1 || pi === 3)) {
                // Mini yellow toy crowns on shelf rack
                return (
                  <group key={pi} position={[px, sy + 0.19, -1.04]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.25, 0.21, 0.24, 12]} />
                      <meshStandardMaterial color="#facc15" roughness={0.28} metalness={0.12} />
                    </mesh>
                    {[0, 1.25, 2.5, 3.75, 5.0].map((a, ai) => (
                      <mesh
                        key={ai}
                        position={[Math.cos(a) * 0.21, 0.22, Math.sin(a) * 0.21]}
                      >
                        <coneGeometry args={[0.068, 0.22, 6]} />
                        <meshStandardMaterial color="#fde047" roughness={0.28} metalness={0.1} />
                      </mesh>
                    ))}
                  </group>
                );
              }
              return (
                <RBox
                  key={pi}
                  args={[0.64, 0.56, 0.56]}
                  radius={0.12}
                  position={[px, sy + 0.35, -1.06]}
                >
                  <NoiseMaterial
                    kind="fabric"
                    color={['#8f2d36', '#255a4b', '#2c4c7c', '#b47b35', '#6b5344'][(si + pi) % 5]}
                    roughness={0.86}
                  />
                </RBox>
              );
            })}
          </group>
        ))}

        {/* Grounded yellow "$12 TOY CROWN" sticker stand sitting clearly in the open middle shelf spot */}
        <group position={[0.0, 3.24, -0.94]}>
          <RBox args={[0.92, 0.64, 0.08]} radius={0.025}>
            <NoiseMaterial kind="wood" color="#472b19" roughness={0.58} />
          </RBox>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[0.84, 0.56]} />
            <meshStandardMaterial map={priceCardTex} roughness={0.55} />
          </mesh>
        </group>

        {/* Rounded front oak gift-shop counter */}
        <RBox args={[5.4, 1.95, 1.35]} radius={0.1} position={[0, 0.975, 1.25]}>
          <NoiseMaterial kind="wood" color="#633d25" repeat={[2, 1]} roughness={0.62} />
        </RBox>
        <RBox args={[5.68, 0.16, 1.56]} radius={0.05} position={[0, 2.02, 1.25]}>
          <NoiseMaterial kind="stucco" color="#ebe2cf" roughness={0.38} />
        </RBox>
        {/* Brass cash register prop */}
        <RBox args={[0.86, 0.68, 0.68]} radius={0.07} position={[1.4, 2.44, 1.2]}>
          <NoiseMaterial kind="metal" color="#a17f34" metalness={0.78} roughness={0.3} />
        </RBox>
      </group>

      {/* === RIGHT WING: CURVED MAHOGANY SECURITY DESK & GROUNDED KEY CABINET === */}
      <group position={[12.2, 0, -2.2]} rotation={[0, -Math.PI / 2, 0]} name="MuseumSecurityDesk">
        {/* Mahogany rounded security desk */}
        <RBox args={[5.8, 2.02, 1.48]} radius={0.14} position={[0, 1.01, 1.1]}>
          <NoiseMaterial kind="wood" color="#47281e" repeat={[2, 1]} roughness={0.54} />
        </RBox>
        {/* Brass foot rail */}
        <mesh position={[0, 0.25, 1.96]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 5.2, 10]} />
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.82} roughness={0.26} />
        </mesh>
        {/* Cream polished counter cap */}
        <RBox args={[6.1, 0.18, 1.72]} radius={0.06} position={[0, 2.1, 1.1]}>
          <NoiseMaterial kind="stucco" color="#e8decb" roughness={0.36} />
        </RBox>
        {/* Classic neutral CCTV monitor (dark gray schematic, ZERO sci-fi neon!) */}
        <group position={[-1.05, 2.75, 0.95]} rotation={[0, 0.16, 0]}>
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.1, 12]} />
            <NoiseMaterial kind="metal" color="#262c31" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.06, 0.07, 0.42, 8]} />
            <NoiseMaterial kind="metal" color="#262c31" metalness={0.6} roughness={0.4} />
          </mesh>
          <RBox args={[1.5, 0.98, 0.14]} radius={0.05}>
            <NoiseMaterial kind="metal" color="#1f2428" metalness={0.5} roughness={0.42} />
          </RBox>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[1.34, 0.84]} />
            <meshStandardMaterial
              map={monitorTex}
              emissiveMap={monitorTex}
              emissive="#94a3b8"
              emissiveIntensity={0.25}
              roughness={0.32}
            />
          </mesh>
        </group>
        {/* Warm green-shade brass banker's desk lamp */}
        <group position={[1.45, 2.19, 1.1]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.26, 0.3, 0.16, 14]} />
            <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.85} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.04, 0.045, 0.72, 8]} />
            <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.85} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.84, 0.1]} rotation={[0.18, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.62, 12, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#166534" roughness={0.28} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.76, 0.1]}>
            <sphereGeometry args={[0.12, 10, 8]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={1.6} />
          </mesh>
        </group>
        {/* Desk logbook binder */}
        <RBox args={[0.92, 0.1, 0.7]} radius={0.025} position={[0.25, 2.24, 1.25]} rotation={[0, -0.18, 0]}>
          <NoiseMaterial kind="fabric" color="#7f1d1d" roughness={0.82} />
        </RBox>

        {/* Grounded tall mahogany cabinet backing holding Security Key Cabinet + "SECURITY" plaque */}
        <RBox args={[4.4, 5.85, 0.65]} radius={0.09} position={[0, 2.925, -1.88]}>
          <NoiseMaterial kind="wood" color="#3d2219" repeat={[2, 2]} roughness={0.6} />
        </RBox>
        <group position={[0, 3.3, -1.55]}>
          <RBox args={[2.8, 2.2, 0.48]} radius={0.07}>
            <NoiseMaterial kind="wood" color="#47281e" roughness={0.58} />
          </RBox>
          <RBox args={[2.35, 1.75, 0.14]} radius={0.03} position={[0, 0, 0.22]}>
            <NoiseMaterial kind="fabric" color="#1e2928" roughness={0.92} />
          </RBox>
          {/* Brass hanging keys silhouette rows */}
          {[-0.65, 0, 0.65].map((kx, ki) => (
            <group key={ki} position={[kx, 0.25, 0.31]}>
              <mesh>
                <torusGeometry args={[0.11, 0.028, 6, 12]} />
                <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
              </mesh>
              <mesh position={[0, -0.26, 0]}>
                <cylinderGeometry args={[0.026, 0.026, 0.34, 6]} />
                <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
              </mesh>
            </group>
          ))}
          {[-0.32, 0.32].map((kx, ki) => (
            <group key={ki} position={[kx, -0.45, 0.31]}>
              <mesh>
                <torusGeometry args={[0.1, 0.026, 6, 12]} />
                <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.84} roughness={0.26} />
              </mesh>
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.28, 6]} />
                <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.84} roughness={0.26} />
              </mesh>
            </group>
          ))}
        </group>
        <group position={[0, 5.15, -1.48]}>
          <RBox args={[3.9, 1.08, 0.2]} radius={0.06}>
            <NoiseMaterial kind="metal" color="#b8923a" metalness={0.76} roughness={0.3} />
          </RBox>
          <mesh position={[0, 0, 0.12]}>
            <planeGeometry args={[3.6, 0.88]} />
            <meshStandardMaterial map={securitySignTex} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* === MIDGROUND MUSEUM BENCHES (x = ±5.8, z = 1.8, clear of speaking slots x in [-4,4]) === */}
      <MuseumBench position={[-5.8, 0, 1.8]} />
      <MuseumBench position={[5.8, 0, 1.8]} />
      {/* Secondary side lounge benches forward for rich wide establishing foreground */}
      <MuseumBench position={[-9.8, 0, 7.0]} rotationY={Math.PI / 2} />
      <MuseumBench position={[9.8, 0, 7.0]} rotationY={-Math.PI / 2} />

      {/* === POTTED PALMS & DECORATIVE MARBLE GALLERY PLINTHS (foreground/midground depth) === */}
      <PottedPalm position={[-6.8, 0, -12.6]} scale={1.12} />
      <PottedPalm position={[6.8, 0, -12.6]} scale={1.12} />
      <PottedPalm position={[-12.8, 0, -9.8]} scale={1.08} />
      <PottedPalm position={[12.8, 0, -9.8]} scale={1.08} />
      <PottedPalm position={[-12.8, 0, 4.8]} scale={1.0} />
      <PottedPalm position={[12.8, 0, 4.8]} scale={1.0} />

      {/* Decorative ceramic amphora museum plinths flanking far back gallery */}
      {([-10.2, 10.2] as number[]).map((px, i) => (
        <group key={i} position={[px, 0, -11.4]}>
          <RBox args={[1.65, 2.25, 1.65]} radius={0.09} position={[0, 1.125, 0]}>
            <NoiseMaterial kind="stucco" color="#e4dac5" roughness={0.5} />
          </RBox>
          <RBox args={[1.82, 0.2, 1.82]} radius={0.05} position={[0, 2.32, 0]}>
            <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.75} roughness={0.3} />
          </RBox>
          <mesh position={[0, 2.95, 0]} castShadow>
            <sphereGeometry args={[0.52, 14, 12]} />
            <NoiseMaterial kind="stucco" color={i === 0 ? '#a65a3c' : '#2d5c55'} roughness={0.38} />
          </mesh>
          <mesh position={[0, 3.55, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.42, 12]} />
            <NoiseMaterial kind="stucco" color={i === 0 ? '#a65a3c' : '#2d5c55'} roughness={0.38} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
