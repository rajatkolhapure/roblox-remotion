import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';
import type {CameraBounds} from '../camera/shotSystem';

/**
 * Recommended interior CameraBounds for `SchoolGymnasium`.
 * Room envelope: walls at X = ±16.0, Z = ±22.0, ceiling deck at Y = 14.5.
 * Bleachers extend inward from X = ±15.8 to X = ±11.0 (Z: -10.5..+10.5).
 * Hanging gym lights sit at Y = 10.6; steel roof trusses bottom chord at Y = 11.6.
 * Bounds below keep the camera safely inside the open playable court envelope.
 *
 * Add to `ROOM_CAMERA_BOUNDS` in `src/camera/shotSystem.ts` if desired:
 * ```ts
 * SchoolGymnasium: {
 *   minX: -10.5,
 *   maxX: 10.5,
 *   minY: 0.9,
 *   maxY: 9.8,
 *   minZ: -19.8,
 *   maxZ: 19.8,
 * },
 * ```
 */
export const SCHOOL_GYMNASIUM_CAMERA_BOUNDS: CameraBounds = {
  minX: -10.5,
  maxX: 10.5,
  minY: 0.9,
  maxY: 9.8,
  minZ: -19.8,
  maxZ: 19.8,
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

// ---------------------------------------------------------------------------
// Procedural Canvas Textures
// ---------------------------------------------------------------------------

function makeCourtFloorTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 1408; // Matches 32 x 44 aspect ratio
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Base warm maple wood
  ctx.fillStyle = '#c58f54';
  ctx.fillRect(0, 0, W, H);

  // Subtle plank strips running lengthwise (Z direction = vertical on canvas)
  const plankCount = 64;
  const plankW = W / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const x = i * plankW;
    const delta = ((i * 37) % 19) - 9;
    const r = 197 + delta * 1.6;
    const g = 143 + delta * 1.2;
    const b = 84 + delta * 0.9;
    ctx.fillStyle = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    ctx.fillRect(x, 0, plankW + 0.5, H);

    // Subtle butt joints staggered per plank
    ctx.strokeStyle = 'rgba(110, 68, 30, 0.22)';
    ctx.lineWidth = 1;
    const jointOffset = (i * 97) % 180;
    for (let y = jointOffset; y < H; y += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + plankW, y);
      ctx.stroke();
    }

    // Longitudinal seam
    ctx.strokeStyle = 'rgba(98, 58, 24, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // Court boundaries (32 units -> W, 44 units -> H)
  // Court painted area: X = -9.5..+9.5 (19u), Z = -16.8..+16.8 (33.6u)
  const ux = W / 32;
  const uz = H / 44;
  const cLeft = (16 - 9.5) * ux;
  const cRight = (16 + 9.5) * ux;
  const cTop = (22 - 16.8) * uz;
  const cBot = (22 + 16.8) * uz;
  const cW = cRight - cLeft;
  const cH = cBot - cTop;

  // Outer apron border painted deep school navy
  ctx.fillStyle = 'rgba(25, 45, 78, 0.92)';
  ctx.fillRect(0, 0, W, cTop);
  ctx.fillRect(0, cBot, W, H - cBot);
  ctx.fillRect(0, cTop, cLeft, cH);
  ctx.fillRect(cRight, cTop, W - cRight, cH);

  // Inner subtle court sheen vignette
  const sheen = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 760);
  sheen.addColorStop(0, 'rgba(255, 244, 220, 0.08)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cLeft, cTop, cW, cH);

  // School painted key / lane (both ends)
  const keyW = 4.9 * ux;
  const keyH = 5.8 * uz;
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(W / 2 - keyW / 2, cTop, keyW, keyH);
  ctx.fillRect(W / 2 - keyW / 2, cBot - keyH, keyW, keyH);

  // Crisp gold accent inner border around apron edge
  ctx.strokeStyle = '#d4a024';
  ctx.lineWidth = 6;
  ctx.strokeRect(cLeft - 10, cTop - 10, cW + 20, cH + 20);

  // White court markings
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 6;
  ctx.strokeRect(cLeft, cTop, cW, cH);

  // Half-court line
  ctx.beginPath();
  ctx.moveTo(cLeft, H / 2);
  ctx.lineTo(cRight, H / 2);
  ctx.stroke();

  // Center jump circle & Wildcats emblem
  ctx.fillStyle = '#1e3a5f';
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 2.35 * ux, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = '#d4a024';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 1.95 * ux, 0, Math.PI * 2);
  ctx.stroke();

  // Stylized center crest "W"
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 72px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('W', W / 2, H / 2 + 2);

  // Key outlines + free-throw circles
  const ftRadius = 1.85 * ux;
  // North key
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 5;
  ctx.strokeRect(W / 2 - keyW / 2, cTop, keyW, keyH);
  ctx.beginPath();
  ctx.arc(W / 2, cTop + keyH, ftRadius, 0, Math.PI);
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.arc(W / 2, cTop + keyH, ftRadius, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // South key
  ctx.strokeRect(W / 2 - keyW / 2, cBot - keyH, keyW, keyH);
  ctx.beginPath();
  ctx.arc(W / 2, cBot - keyH, ftRadius, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.arc(W / 2, cBot - keyH, ftRadius, 0, Math.PI);
  ctx.stroke();
  ctx.restore();

  // 3-point arcs
  const arcR = 6.9 * ux;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(W / 2, cTop + 1.4 * uz, arcR, 0.16 * Math.PI, 0.84 * Math.PI);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(W / 2, cBot - 1.4 * uz, arcR, 1.16 * Math.PI, 1.84 * Math.PI);
  ctx.stroke();

  // Lane hash marks
  const hashOffsets = [1.8, 2.7, 3.6, 4.5];
  ctx.lineWidth = 4;
  hashOffsets.forEach((off) => {
    const yN = cTop + off * uz;
    ctx.beginPath();
    ctx.moveTo(W / 2 - keyW / 2 - 12, yN);
    ctx.lineTo(W / 2 - keyW / 2, yN);
    ctx.moveTo(W / 2 + keyW / 2, yN);
    ctx.lineTo(W / 2 + keyW / 2 + 12, yN);
    ctx.stroke();

    const yS = cBot - off * uz;
    ctx.beginPath();
    ctx.moveTo(W / 2 - keyW / 2 - 12, yS);
    ctx.lineTo(W / 2 - keyW / 2, yS);
    ctx.moveTo(W / 2 + keyW / 2, yS);
    ctx.lineTo(W / 2 + keyW / 2 + 12, yS);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeScoreboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle metallic bevel border
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 364);

  // Inner digital divider lines
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 128, 260, 175);
  ctx.strokeRect(726, 128, 260, 175);
  ctx.strokeRect(348, 36, 328, 136);

  // Labels
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText('WILDCATS', 168, 92);
  ctx.fillText('GUESTS', 856, 92);

  // Digital Clock
  ctx.fillStyle = '#facc15';
  ctx.font = '900 96px "Consolas", "Courier New", monospace';
  ctx.fillText('00:24', 512, 132);

  // Scores
  ctx.fillStyle = '#fb923c';
  ctx.font = '900 120px "Consolas", "Courier New", monospace';
  ctx.fillText('48', 168, 252);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('46', 856, 252);

  // Period / Fouls row
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 26px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PERIOD', 512, 224);
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 72px "Consolas", "Courier New", monospace';
  ctx.fillText('4', 512, 294);

  // Bonus dots
  ctx.fillStyle = '#facc15';
  ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('BONUS', 168, 344);
  ctx.fillText('FOULS: 5', 512, 344);
  ctx.fillText('BONUS', 856, 344);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBackboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 384);
  // Subtle frosted glass sheen
  ctx.fillStyle = 'rgba(219, 234, 254, 0.22)';
  ctx.fillRect(0, 0, 512, 384);

  // White outer frame line
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, 488, 360);

  // White inner shooter's square
  ctx.lineWidth = 12;
  ctx.strokeRect(184, 198, 144, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeNetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 6;
  const cols = 10;
  const stepX = 256 / cols;
  for (let i = -2; i <= cols + 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * stepX, 0);
    ctx.lineTo(i * stepX + 32, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * stepX, 0);
    ctx.lineTo(i * stepX - 32, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeBannerTexture(
  bg: string,
  accent: string,
  topText: string,
  midText: string,
  year: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 384);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 228, 356);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText(topText, 128, 86);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 38px "Segoe UI", Arial, sans-serif';
  ctx.fillText(midText, 128, 168);

  // Small chevron badge
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(128, 210);
  ctx.lineTo(156, 238);
  ctx.lineTo(128, 266);
  ctx.lineTo(100, 238);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText(year, 128, 326);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBasketballTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c85a17';
  ctx.fillRect(0, 0, 256, 128);

  // Subtle pebbles
  ctx.fillStyle = 'rgba(70, 26, 6, 0.25)';
  for (let i = 0; i < 160; i++) {
    const px = (i * 53) % 256;
    const py = (i * 37) % 128;
    ctx.fillRect(px, py, 2, 2);
  }

  // Black rubber seams
  ctx.strokeStyle = '#1f1f1f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(256, 64);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(192, 0);
  ctx.lineTo(192, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeExitSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 74px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', 128, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeShotClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 96);
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 66px "Consolas", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('24', 64, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

const BasketballHoop: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  backboardTex: THREE.CanvasTexture;
  netTex: THREE.CanvasTexture;
  shotClockTex: THREE.CanvasTexture;
  dimmed: boolean;
}> = ({position, rotationY = 0, backboardTex, netTex, shotClockTex, dimmed}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Wall mount steel anchor plate (local Z = 0 sits flush against wall) */}
    <RBox args={[3.4, 2.2, 0.28]} radius={0.08} position={[0, 8.6, 0.14]}>
      <NoiseMaterial kind="metal" color="#2b3648" repeat={[1, 1]} metalness={0.5} roughness={0.48} />
    </RBox>
    <RBox args={[3.4, 0.65, 0.28]} radius={0.08} position={[0, 10.6, 0.14]}>
      <NoiseMaterial kind="metal" color="#2b3648" repeat={[1, 1]} metalness={0.5} roughness={0.48} />
    </RBox>

    {/* Extending steel truss booms reaching forward toward court (+Z) */}
    {[-1.1, 1.1].map((sx) => (
      <group key={sx}>
        {/* Horizontal main arm */}
        <mesh position={[sx, 8.6, 2.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 4.0, 12]} />
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 2]} metalness={0.58} roughness={0.42} />
        </mesh>
        {/* Upper diagonal brace */}
        <mesh position={[sx, 9.6, 2.0]} rotation={[Math.PI / 2 + 0.45, 0, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 4.35, 10]} />
          <NoiseMaterial kind="metal" color="#475569" repeat={[1, 2]} metalness={0.55} roughness={0.44} />
        </mesh>
      </group>
    ))}
    {/* Crossbar behind backboard */}
    <RBox args={[2.8, 0.24, 0.24]} radius={0.08} position={[0, 8.6, 4.02]}>
      <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.5} roughness={0.46} />
    </RBox>

    {/* Tempered glass backboard */}
    <group position={[0, 9.15, 4.22]}>
      {/* Perimeter dark steel frame */}
      <RBox args={[4.4, 3.05, 0.14]} radius={0.08} position={[0, 0, -0.06]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.45} roughness={0.45} />
      </RBox>
      {/* Translucent glass face */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[4.15, 2.82]} />
        <meshStandardMaterial
          map={backboardTex}
          transparent
          opacity={0.92}
          roughness={0.14}
          metalness={0.18}
          depthWrite={false}
        />
      </mesh>
      {/* Bottom orange safety pad */}
      <RBox args={[4.52, 0.24, 0.26]} radius={0.08} position={[0, -1.48, 0.02]}>
        <NoiseMaterial kind="fabric" color="#c2410c" repeat={[2, 1]} roughness={0.78} />
      </RBox>

      {/* Top shot clock box */}
      <group position={[0, 1.98, -0.08]}>
        <RBox args={[1.18, 0.88, 0.34]} radius={0.08} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#111827" repeat={[1, 1]} metalness={0.3} roughness={0.55} />
        </RBox>
        <mesh position={[0, 0, 0.18]}>
          <planeGeometry args={[0.98, 0.68]} />
          <meshStandardMaterial
            map={shotClockTex}
            emissive="#ef4444"
            emissiveMap={shotClockTex}
            emissiveIntensity={dimmed ? 0.5 : 0.85}
            roughness={0.35}
          />
        </mesh>
      </group>
    </group>

    {/* Rim mounting bracket */}
    <RBox args={[0.52, 0.42, 0.28]} radius={0.08} position={[0, 8.22, 4.38]}>
      <NoiseMaterial kind="metal" color="#c2410c" repeat={[1, 1]} metalness={0.45} roughness={0.42} />
    </RBox>

    {/* Breakaway orange rim */}
    <mesh position={[0, 8.22, 4.92]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.48, 0.055, 10, 24]} />
      <NoiseMaterial kind="metal" color="#d9480f" repeat={[1, 1]} metalness={0.5} roughness={0.38} />
    </mesh>

    {/* Tapered mesh net */}
    <mesh position={[0, 7.82, 4.92]}>
      <cylinderGeometry args={[0.46, 0.3, 0.78, 16, 1, true]} />
      <meshStandardMaterial
        map={netTex}
        transparent
        alphaTest={0.2}
        side={THREE.DoubleSide}
        roughness={0.85}
      />
    </mesh>
  </group>
);

const BleacherBank: React.FC<{
  side: 'left' | 'right';
}> = ({side}) => {
  const dir = side === 'left' ? -1 : 1; // Outward toward wall
  const innerX = side === 'left' ? -11.0 : 11.0;
  const tiers = 5;
  const length = 21.0; // Z: -10.5 to +10.5

  return (
    <group>
      {/* Solid recessed dark under-structure */}
      <RBox
        args={[4.95, 0.55, length - 0.1]}
        radius={0.08}
        position={[innerX + dir * 2.45, 0.275, 0]}
      >
        <NoiseMaterial kind="metal" color="#1f2937" repeat={[3, 6]} metalness={0.3} roughness={0.68} />
      </RBox>

      {Array.from({length: tiers}).map((_, i) => {
        const x = innerX + dir * (0.52 + i * 0.94);
        const yTop = 0.78 + i * 0.72;
        return (
          <group key={i}>
            {/* Wooden rounded seat plank */}
            <RBox args={[0.88, 0.18, length]} radius={0.08} position={[x, yTop, 0]}>
              <NoiseMaterial
                kind="wood"
                color={i % 2 === 0 ? '#a46d3b' : '#966132'}
                repeat={[1, 8]}
                bumpScale={0.08}
                roughness={0.7}
              />
            </RBox>
            {/* Dark painted riser backing underneath each seat */}
            <RBox
              args={[0.18, yTop - 0.08, length - 0.18]}
              radius={0.08}
              position={[x - dir * 0.32, (yTop - 0.08) / 2, 0]}
            >
              <NoiseMaterial kind="metal" color="#273244" repeat={[1, 4]} metalness={0.25} roughness={0.72} />
            </RBox>
          </group>
        );
      })}

      {/* Center aisle painted yellow step strips */}
      {Array.from({length: tiers}).map((_, i) => {
        const x = innerX + dir * (0.28 + i * 0.94);
        const yStep = 0.44 + i * 0.72;
        return (
          <RBox
            key={`step-${i}`}
            args={[0.56, 0.14, 2.2]}
            radius={0.08}
            position={[x, yStep, 0]}
          >
            <NoiseMaterial kind="wood" color="#c89a2c" repeat={[1, 1]} roughness={0.68} />
          </RBox>
        );
      })}

      {/* End safety steel railings */}
      {[-length / 2 + 0.12, length / 2 - 0.12].map((rz) => (
        <group key={rz}>
          <mesh position={[innerX + dir * 2.325, 3.335, rz]} rotation={[0, 0, -dir * 0.92]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 4.8, 10]} />
            <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 2]} metalness={0.62} roughness={0.4} />
          </mesh>
          <mesh position={[innerX + dir * 0.45, 1.32, rz]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.15, 8]} />
            <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.6} roughness={0.42} />
          </mesh>
          <mesh position={[innerX + dir * 4.2, 4.15, rz]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.25, 8]} />
            <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.6} roughness={0.42} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const BallRack: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  ballTex: THREE.CanvasTexture;
}> = ({position, rotationY = 0, ballTex}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* 4 caster wheels resting flush at y = 0 */}
    {[
      [-1.15, 0.14, -0.46],
      [1.15, 0.14, -0.46],
      [-1.15, 0.14, 0.46],
      [1.15, 0.14, 0.46],
    ].map((wp, idx) => (
      <mesh key={idx} position={wp as [number, number, number]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.12, 12]} />
        <NoiseMaterial kind="metal" color="#1f2937" repeat={[1, 1]} roughness={0.65} />
      </mesh>
    ))}
    {/* Side vertical posts */}
    {[
      [-1.2, 1.32, -0.46],
      [1.2, 1.32, -0.46],
      [-1.2, 1.32, 0.46],
      [1.2, 1.32, 0.46],
    ].map((pp, idx) => (
      <mesh key={idx} position={pp as [number, number, number]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 2.24, 10]} />
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 2]} metalness={0.6} roughness={0.4} />
      </mesh>
    ))}
    {/* Horizontal rail bars (2 tiers) */}
    {[0.68, 1.66].map((ry) =>
      [-0.44, 0.44].map((rz) => (
        <mesh
          key={`${ry}-${rz}`}
          position={[0, ry, rz]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.05, 0.05, 2.48, 10]} />
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 2]} metalness={0.6} roughness={0.4} />
        </mesh>
      )),
    )}
    {/* End bars */}
    {[0.68, 1.66].map((ry) =>
      [-1.2, 1.2].map((rx) => (
        <mesh key={`e-${ry}-${rx}`} position={[rx, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.96, 10]} />
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 1]} metalness={0.6} roughness={0.4} />
        </mesh>
      )),
    )}
    {/* Basketballs nested cleanly on the two tiers */}
    {[-0.78, 0, 0.78].map((bx) => (
      <React.Fragment key={bx}>
        <mesh position={[bx, 1.05, 0]} rotation={[0.3, bx, 0.2]} castShadow>
          <sphereGeometry args={[0.38, 18, 14]} />
          <meshStandardMaterial map={ballTex} roughness={0.78} metalness={0.02} />
        </mesh>
        <mesh position={[bx, 2.03, 0]} rotation={[-0.2, bx * 2, 0.4]} castShadow>
          <sphereGeometry args={[0.38, 18, 14]} />
          <meshStandardMaterial map={ballTex} roughness={0.78} metalness={0.02} />
        </mesh>
      </React.Fragment>
    ))}
  </group>
);

const TeamBench: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Wooden rounded seat plank */}
    <RBox args={[4.4, 0.22, 0.96]} radius={0.08} position={[0, 1.18, 0]}>
      <NoiseMaterial kind="wood" color="#9c6b3d" repeat={[3, 1]} bumpScale={0.09} roughness={0.68} />
    </RBox>
    {/* Steel legs resting at y=0 */}
    {[-1.7, 0, 1.7].map((lx) => (
      <group key={lx} position={[lx, 0, 0]}>
        <RBox args={[0.2, 1.08, 0.78]} radius={0.08} position={[0, 0.54, 0]}>
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.5} roughness={0.46} />
        </RBox>
      </group>
    ))}
  </group>
);

const WaterCoolerStation: React.FC<{
  position: [number, number, number];
}> = ({position}) => (
  <group position={position}>
    {/* Rounded dark steel stand */}
    <RBox args={[1.3, 1.12, 1.3]} radius={0.08} position={[0, 0.56, 0]}>
      <NoiseMaterial kind="metal" color="#273244" repeat={[1, 1]} metalness={0.35} roughness={0.62} />
    </RBox>
    {/* Classic cylindrical orange team water cooler */}
    <mesh position={[0, 1.84, 0]} castShadow>
      <cylinderGeometry args={[0.56, 0.52, 1.42, 18]} />
      <NoiseMaterial kind="fabric" color="#ea580c" repeat={[2, 1]} roughness={0.55} />
    </mesh>
    {/* White insulated lid */}
    <mesh position={[0, 2.58, 0]} castShadow>
      <cylinderGeometry args={[0.6, 0.58, 0.22, 18]} />
      <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[1, 1]} roughness={0.5} />
    </mesh>
    {/* Spout */}
    <mesh position={[0, 1.36, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.07, 0.06, 0.24, 8]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    {/* Side cup stack */}
    <mesh position={[0.62, 1.38, 0.2]}>
      <cylinderGeometry args={[0.14, 0.1, 0.52, 12]} />
      <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
    </mesh>
  </group>
);

const DoubleExitDoor: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  exitTex: THREE.CanvasTexture;
  dimmed: boolean;
}> = ({position, rotationY = 0, exitTex, dimmed}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Outer rounded frame */}
    <RBox args={[4.4, 5.2, 0.3]} radius={0.08} position={[0, 2.6, 0]}>
      <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 2]} metalness={0.45} roughness={0.5} />
    </RBox>
    {/* Left & right steel door leaves */}
    {[-1.02, 1.02].map((dx) => (
      <group key={dx} position={[dx, 2.5, 0.12]}>
        <RBox args={[1.94, 4.92, 0.16]} radius={0.08} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 2]} metalness={0.35} roughness={0.56} />
        </RBox>
        {/* Small upper door window */}
        <RBox args={[0.68, 1.28, 0.08]} radius={0.08} position={[0, 1.2, 0.08]} castShadow={false}>
          <meshStandardMaterial color="#94a3b8" roughness={0.22} metalness={0.3} />
        </RBox>
        {/* Horizontal crash/panic push bar */}
        <RBox args={[1.5, 0.18, 0.18]} radius={0.08} position={[0, -0.35, 0.14]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 1]} metalness={0.7} roughness={0.32} />
        </RBox>
      </group>
    ))}
    {/* Center mullion */}
    <RBox args={[0.16, 4.96, 0.24]} radius={0.08} position={[0, 2.5, 0.12]}>
      <NoiseMaterial kind="metal" color="#0f172a" repeat={[1, 2]} metalness={0.5} roughness={0.46} />
    </RBox>
    {/* Glowing EXIT sign mounted above door */}
    <group position={[0, 5.75, 0.2]}>
      <RBox args={[1.58, 0.78, 0.28]} radius={0.08} position={[0, 0, 0]}>
        <NoiseMaterial kind="metal" color="#111827" repeat={[1, 1]} roughness={0.55} />
      </RBox>
      <mesh position={[0, 0, 0.15]}>
        <planeGeometry args={[1.36, 0.58]} />
        <meshStandardMaterial
          map={exitTex}
          emissive="#ef4444"
          emissiveMap={exitTex}
          emissiveIntensity={dimmed ? 0.65 : 1.15}
          roughness={0.3}
        />
      </mesh>
    </group>
  </group>
);

const SteelRoofTruss: React.FC<{z: number}> = ({z}) => (
  <group position={[0, 11.6, z]}>
    {/* Bottom horizontal chord spanning wall to wall (32 units) */}
    <RBox args={[32.0, 0.28, 0.28]} radius={0.08} position={[0, 0, 0]} castShadow={false}>
      <NoiseMaterial kind="metal" color="#26303d" repeat={[8, 1]} metalness={0.45} roughness={0.55} />
    </RBox>
    {/* Top horizontal chord */}
    <RBox args={[32.0, 0.3, 0.3]} radius={0.08} position={[0, 1.45, 0]} castShadow={false}>
      <NoiseMaterial kind="metal" color="#1e2733" repeat={[8, 1]} metalness={0.45} roughness={0.55} />
    </RBox>
    {/* Diagonal web bracing */}
    {[-12, -8, -4, 0, 4, 8, 12].map((tx, idx) => (
      <group key={tx} position={[tx, 0.72, 0]}>
        <mesh rotation={[0, 0, idx % 2 === 0 ? 0.75 : -0.75]}>
          <cylinderGeometry args={[0.075, 0.075, 2.02, 8]} />
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 2]} metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 1.45, 8]} />
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.5} roughness={0.5} />
        </mesh>
      </group>
    ))}
  </group>
);

const GymCeilingLight: React.FC<{
  position: [number, number, number];
  dimmed: boolean;
}> = ({position, dimmed}) => (
  <group position={position}>
    {/* Suspension stem up to rafters */}
    <mesh position={[0, 0.9, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 1.8, 8]} />
      <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.5} roughness={0.5} />
    </mesh>
    {/* Metal industrial fixture housing */}
    <RBox args={[3.4, 0.34, 1.6]} radius={0.08} position={[0, 0, 0]} castShadow={false}>
      <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.45} roughness={0.52} />
    </RBox>
    {/* Warm glowing diffuser panel */}
    <RBox args={[3.0, 0.16, 1.26]} radius={0.08} position={[0, -0.14, 0]} castShadow={false}>
      <meshStandardMaterial
        color="#fffbeb"
        emissive="#fde68a"
        emissiveIntensity={dimmed ? 0.65 : 1.35}
        roughness={0.25}
      />
    </RBox>
  </group>
);

// ---------------------------------------------------------------------------
// Main Location Component
// ---------------------------------------------------------------------------

export interface SchoolGymnasiumProps {
  /** Subtle dramatic dimming for tense showdowns or late-night gym scenes */
  dimmed?: boolean;
}

/**
 * Rich, rounded, cinematic 3D School Gymnasium interior.
 * Features a full hardwood court with painted lines & center emblem,
 * two wall-mounted basketball hoops with glass backboards & nets,
 * 5-tier wooden bleachers on both sides, glowing scoreboard,
 * steel ceiling rafters & warm high-bay lights, championship banners,
 * rolling ball rack with basketballs, team benches, water cooler station,
 * double exit doors with glowing EXIT signs, baseboards, wall padding,
 * and high clerestory windows.
 */
export const SchoolGymnasium: React.FC<SchoolGymnasiumProps> = ({dimmed = false}) => {
  const courtTex = useMemo(() => makeCourtFloorTexture(), []);
  const scoreboardTex = useMemo(() => makeScoreboardTexture(), []);
  const backboardTex = useMemo(() => makeBackboardTexture(), []);
  const netTex = useMemo(() => makeNetTexture(), []);
  const ballTex = useMemo(() => makeBasketballTexture(), []);
  const exitTex = useMemo(() => makeExitSignTexture(), []);
  const shotClockTex = useMemo(() => makeShotClockTexture(), []);

  const banners = useMemo(
    () => [
      makeBannerTexture('#1e3a5f', '#eab308', 'STATE', 'CHAMPS', '2019'),
      makeBannerTexture('#7f1d1d', '#facc15', 'DISTRICT', 'WINNERS', '2021'),
      makeBannerTexture('#1e3a5f', '#f8fafc', 'REGIONAL', 'CHAMPS', '2022'),
      makeBannerTexture('#14532d', '#eab308', 'VARSITY', 'FINALS', '2024'),
    ],
    [],
  );

  useEffect(() => {
    return () => {
      courtTex.dispose();
      scoreboardTex.dispose();
      backboardTex.dispose();
      netTex.dispose();
      ballTex.dispose();
      exitTex.dispose();
      shotClockTex.dispose();
      banners.forEach((b) => b.dispose());
    };
  }, [courtTex, scoreboardTex, backboardTex, netTex, ballTex, exitTex, shotClockTex, banners]);

  const trussZs = [-18, -12, -6, 0, 6, 12, 18];

  return (
    <group>
      <RobloxSkybox mode={dimmed ? 'night' : 'day'} />

      {/* Warm cinematic high-bay gym lighting */}
      <ambientLight intensity={dimmed ? 0.24 : 0.42} color="#dce6f2" />
      <directionalLight
        position={[10, 16, 8]}
        intensity={dimmed ? 0.55 : 1.05}
        color="#fff6e3"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight
        position={[0, 10.2, -10]}
        intensity={dimmed ? 16 : 34}
        distance={34}
        color="#fff1d0"
        decay={1.25}
      />
      <pointLight
        position={[0, 10.2, 0]}
        intensity={dimmed ? 18 : 38}
        distance={38}
        color="#fff5df"
        decay={1.25}
      />
      <pointLight
        position={[0, 10.2, 10]}
        intensity={dimmed ? 16 : 34}
        distance={34}
        color="#fff1d0"
        decay={1.25}
      />

      {/* -------------------- Hardwood Court Floor (Y = 0) -------------------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 44]} />
        <meshStandardMaterial map={courtTex} roughness={0.46} metalness={0.04} />
      </mesh>

      {/* -------------------- Ceiling Deck -------------------- */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 14.2, 0]}>
        <planeGeometry args={[32.6, 44.6]} />
        <NoiseMaterial kind="concrete" color="#334155" repeat={[8, 11]} roughness={0.85} />
      </mesh>

      {/* -------------------- Steel Roof Trusses & High-Bay Lights -------------------- */}
      {trussZs.map((tz) => (
        <SteelRoofTruss key={tz} z={tz} />
      ))}
      {[-5.4, 5.4].map((lx) =>
        [-13.5, -4.5, 4.5, 13.5].map((lz) => (
          <GymCeilingLight key={`${lx}-${lz}`} position={[lx, 10.65, lz]} dimmed={dimmed} />
        )),
      )}

      {/* -------------------- North End Wall (Z = -22) -------------------- */}
      <mesh position={[0, 7.1, -22]} receiveShadow>
        <planeGeometry args={[32, 14.2]} />
        <NoiseMaterial kind="stucco" color="#d4cfc4" repeat={[10, 5]} bumpScale={0.07} roughness={0.86} />
      </mesh>
      {/* Lower cinderblock dado band */}
      <RBox args={[32, 4.4, 0.2]} radius={0.08} position={[0, 2.2, -21.9]}>
        <NoiseMaterial kind="concrete" color="#8c96a4" repeat={[12, 2]} bumpScale={0.08} roughness={0.84} />
      </RBox>
      {/* Navy stripe trim above dado */}
      <RBox args={[32, 0.38, 0.26]} radius={0.08} position={[0, 4.52, -21.86]}>
        <NoiseMaterial kind="wood" color="#1e3a5f" repeat={[10, 1]} roughness={0.68} />
      </RBox>
      {/* Rounded baseboard */}
      <RBox args={[32, 0.32, 0.28]} radius={0.08} position={[0, 0.16, -21.85]}>
        <NoiseMaterial kind="wood" color="#162840" repeat={[10, 1]} roughness={0.72} />
      </RBox>

      {/* North baseline protective wall padding mats */}
      {Array.from({length: 10}).map((_, i) => (
        <RBox
          key={`npad-${i}`}
          args={[1.44, 4.1, 0.34]}
          radius={0.08}
          position={[-6.75 + i * 1.5, 2.05, -21.72]}
        >
          <NoiseMaterial kind="fabric" color={i % 2 === 0 ? '#1e3a5f' : '#244672'} repeat={[1, 2]} roughness={0.82} />
        </RBox>
      ))}

      {/* -------------------- South End Wall (Z = +22) -------------------- */}
      <mesh position={[0, 7.1, 22]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[32, 14.2]} />
        <NoiseMaterial kind="stucco" color="#d4cfc4" repeat={[10, 5]} bumpScale={0.07} roughness={0.86} />
      </mesh>
      <RBox args={[32, 4.4, 0.2]} radius={0.08} position={[0, 2.2, 21.9]}>
        <NoiseMaterial kind="concrete" color="#8c96a4" repeat={[12, 2]} bumpScale={0.08} roughness={0.84} />
      </RBox>
      <RBox args={[32, 0.38, 0.26]} radius={0.08} position={[0, 4.52, 21.86]}>
        <NoiseMaterial kind="wood" color="#1e3a5f" repeat={[10, 1]} roughness={0.68} />
      </RBox>
      <RBox args={[32, 0.32, 0.28]} radius={0.08} position={[0, 0.16, 21.85]}>
        <NoiseMaterial kind="wood" color="#162840" repeat={[10, 1]} roughness={0.72} />
      </RBox>

      {/* South baseline protective wall padding mats */}
      {Array.from({length: 10}).map((_, i) => (
        <RBox
          key={`spad-${i}`}
          args={[1.44, 4.1, 0.34]}
          radius={0.08}
          position={[-6.75 + i * 1.5, 2.05, 21.72]}
        >
          <NoiseMaterial kind="fabric" color={i % 2 === 0 ? '#1e3a5f' : '#244672'} repeat={[1, 2]} roughness={0.82} />
        </RBox>
      ))}

      {/* -------------------- Side Walls (X = -16 and X = +16) -------------------- */}
      {([-1, 1] as const).map((side) => {
        const wallX = side * 16;
        const rotY = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        const inward = -side;
        return (
          <group key={side}>
            <mesh position={[wallX, 7.1, 0]} rotation={[0, rotY, 0]} receiveShadow>
              <planeGeometry args={[44, 14.2]} />
              <NoiseMaterial kind="stucco" color="#d1ccc0" repeat={[14, 5]} bumpScale={0.07} roughness={0.86} />
            </mesh>
            {/* Lower dado band */}
            <RBox args={[0.22, 4.4, 44]} radius={0.08} position={[wallX + inward * 0.1, 2.2, 0]}>
              <NoiseMaterial kind="concrete" color="#8c96a4" repeat={[16, 2]} bumpScale={0.08} roughness={0.84} />
            </RBox>
            {/* Gold accent trim band */}
            <RBox args={[0.26, 0.24, 44]} radius={0.08} position={[wallX + inward * 0.12, 4.5, 0]}>
              <NoiseMaterial kind="wood" color="#c89a2c" repeat={[14, 1]} roughness={0.62} />
            </RBox>
            {/* Navy stripe trim */}
            <RBox args={[0.26, 0.38, 44]} radius={0.08} position={[wallX + inward * 0.12, 4.82, 0]}>
              <NoiseMaterial kind="wood" color="#1e3a5f" repeat={[14, 1]} roughness={0.68} />
            </RBox>
            {/* Baseboard */}
            <RBox args={[0.28, 0.32, 44]} radius={0.08} position={[wallX + inward * 0.14, 0.16, 0]}>
              <NoiseMaterial kind="wood" color="#162840" repeat={[14, 1]} roughness={0.72} />
            </RBox>

            {/* Vertical structural pilasters */}
            {[-15, -7.5, 0, 7.5, 15].map((pz) => (
              <RBox
                key={pz}
                args={[0.48, 14.0, 0.72]}
                radius={0.08}
                position={[wallX + inward * 0.22, 7.0, pz]}
              >
                <NoiseMaterial kind="concrete" color="#b0b5bc" repeat={[1, 4]} roughness={0.82} />
              </RBox>
            ))}

            {/* High clerestory windows letting cool daylight glow in */}
            {[-11.2, -3.7, 3.7, 11.2].map((wz) => (
              <group key={wz} position={[wallX + inward * 0.14, 9.6, wz]} rotation={[0, rotY, 0]}>
                <RBox args={[5.4, 2.2, 0.22]} radius={0.08} position={[0, 0, 0]} castShadow={false}>
                  <NoiseMaterial kind="metal" color="#334155" repeat={[2, 1]} metalness={0.4} roughness={0.55} />
                </RBox>
                <RBox args={[4.9, 1.75, 0.1]} radius={0.08} position={[0, 0, 0.06]} castShadow={false}>
                  <meshStandardMaterial
                    color={dimmed ? '#334155' : '#bae6fd'}
                    emissive={dimmed ? '#1e293b' : '#dbeafe'}
                    emissiveIntensity={dimmed ? 0.25 : 0.65}
                    roughness={0.22}
                  />
                </RBox>
              </group>
            ))}
          </group>
        );
      })}

      {/* -------------------- Championship Banners (Side Walls) -------------------- */}
      {[-9.0, -3.0, 3.0, 9.0].map((bz, idx) => (
        <React.Fragment key={bz}>
          {/* Left wall banner */}
          <group position={[-15.62, 6.85, bz]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 1.65, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.07, 0.07, 2.45, 10]} />
              <NoiseMaterial kind="metal" color="#d4a024" repeat={[1, 1]} metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[2.1, 3.15]} />
              <meshStandardMaterial map={banners[idx]} roughness={0.85} metalness={0.02} />
            </mesh>
          </group>
          {/* Right wall banner */}
          <group position={[15.62, 6.85, bz]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 1.65, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.07, 0.07, 2.45, 10]} />
              <NoiseMaterial kind="metal" color="#d4a024" repeat={[1, 1]} metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[2.1, 3.15]} />
              <meshStandardMaterial map={banners[(idx + 2) % banners.length]} roughness={0.85} metalness={0.02} />
            </mesh>
          </group>
        </React.Fragment>
      ))}

      {/* -------------------- Glowing Wall-Mounted Scoreboard (North Wall) -------------------- */}
      <group position={[0, 10.6, -21.55]}>
        <RBox args={[8.8, 3.15, 0.62]} radius={0.08} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#111827" repeat={[2, 1]} metalness={0.4} roughness={0.5} />
        </RBox>
        <mesh position={[0, 0, 0.32]}>
          <planeGeometry args={[8.35, 2.82]} />
          <meshStandardMaterial
            map={scoreboardTex}
            emissive="#ffffff"
            emissiveMap={scoreboardTex}
            emissiveIntensity={dimmed ? 0.52 : 0.88}
            roughness={0.32}
          />
        </mesh>
      </group>

      {/* -------------------- Two Basketball Hoops -------------------- */}
      {/* North hoop (faces +Z toward center court) */}
      <BasketballHoop
        position={[0, 0, -21.82]}
        rotationY={0}
        backboardTex={backboardTex}
        netTex={netTex}
        shotClockTex={shotClockTex}
        dimmed={dimmed}
      />
      {/* South hoop (faces -Z toward center court) */}
      <BasketballHoop
        position={[0, 0, 21.82]}
        rotationY={Math.PI}
        backboardTex={backboardTex}
        netTex={netTex}
        shotClockTex={shotClockTex}
        dimmed={dimmed}
      />

      {/* -------------------- Tiered Wooden Bleachers (Left & Right) -------------------- */}
      <BleacherBank side="left" />
      <BleacherBank side="right" />

      {/* -------------------- Double Exit Doors with EXIT Signs -------------------- */}
      <DoubleExitDoor position={[-12.2, 0, -21.85]} rotationY={0} exitTex={exitTex} dimmed={dimmed} />
      <DoubleExitDoor position={[12.2, 0, -21.85]} rotationY={0} exitTex={exitTex} dimmed={dimmed} />
      <DoubleExitDoor position={[-12.2, 0, 21.85]} rotationY={Math.PI} exitTex={exitTex} dimmed={dimmed} />
      <DoubleExitDoor position={[12.2, 0, 21.85]} rotationY={Math.PI} exitTex={exitTex} dimmed={dimmed} />

      {/* -------------------- Sideline Props (Keeping Center Court Clear) -------------------- */}
      {/* Ball rack with basketballs (North-West corner apron) */}
      <BallRack position={[-12.6, 0, -14.8]} rotationY={Math.PI / 2} ballTex={ballTex} />

      {/* Team bench + Water cooler (North-East corner apron) */}
      <TeamBench position={[12.6, 0, -14.4]} rotationY={-Math.PI / 2} />
      <WaterCoolerStation position={[12.6, 0, -17.6]} />

      {/* Second team bench (South-West corner apron) */}
      <TeamBench position={[-12.6, 0, 14.4]} rotationY={Math.PI / 2} />

      {/* Stray basketball resting on the court apron edge */}
      <mesh position={[9.4, 0.38, -12.6]} rotation={[0.4, 0.8, 0.1]} castShadow>
        <sphereGeometry args={[0.38, 18, 14]} />
        <meshStandardMaterial map={ballTex} roughness={0.78} metalness={0.02} />
      </mesh>

      {/* Orange training cones tucked near South-East apron */}
      {[
        [11.4, 0, 13.4],
        [11.4, 0, 15.2],
        [13.0, 0, 14.3],
      ].map((cp, idx) => (
        <group key={idx} position={cp as [number, number, number]}>
          <RBox args={[0.62, 0.1, 0.62]} radius={0.08} position={[0, 0.05, 0]}>
            <NoiseMaterial kind="fabric" color="#ea580c" repeat={[1, 1]} roughness={0.7} />
          </RBox>
          <mesh position={[0, 0.42, 0]} castShadow>
            <coneGeometry args={[0.24, 0.72, 12]} />
            <NoiseMaterial kind="fabric" color="#f97316" repeat={[1, 1]} roughness={0.68} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
