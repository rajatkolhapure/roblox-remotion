import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';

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

function makeSealTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 230, 30, 256, 256, 250);
  grad.addColorStop(0, '#273549');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer brass rings
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 218, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 184, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle decorative ticks around ring
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 192, 256 + Math.sin(a) * 192);
    ctx.lineTo(256 + Math.cos(a) * 204, 256 + Math.sin(a) * 204);
    ctx.stroke();
  }

  // Scales of justice icon
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 130);
  ctx.lineTo(256, 345);
  ctx.moveTo(186, 345);
  ctx.lineTo(326, 345);
  ctx.moveTo(148, 178);
  ctx.lineTo(364, 178);
  ctx.stroke();

  // Left & right hanging pans
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(156, 178);
  ctx.lineTo(132, 248);
  ctx.moveTo(156, 178);
  ctx.lineTo(180, 248);
  ctx.moveTo(356, 178);
  ctx.lineTo(332, 248);
  ctx.moveTo(356, 178);
  ctx.lineTo(380, 248);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(156, 248, 28, 0, Math.PI, false);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(356, 248, 28, 0, Math.PI, false);
  ctx.fill();

  // Top finial star
  ctx.beginPath();
  ctx.arc(256, 120, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 32px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUNICIPAL COURT', 256, 405);
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 22px "Georgia", serif';
  ctx.fillText('JUSTICE & ORDER', 256, 438);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBannerTexture(
  primary: string,
  accent: string,
  label: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 512);

  // Vertical gold side borders
  ctx.fillStyle = accent;
  ctx.fillRect(14, 0, 10, 512);
  ctx.fillRect(232, 0, 10, 512);

  // Central crest diamond
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 140);
  ctx.lineTo(188, 226);
  ctx.lineTo(128, 312);
  ctx.lineTo(68, 226);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(128, 226, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 28px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 404);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeClerkScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(10, 10, 236, 24);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 12px sans-serif';
  ctx.fillText('CASE DOCKET #409', 18, 26);
  ctx.fillStyle = '#334155';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(14, 46 + i * 17, 150 + (i % 3) * 28, 8);
  }
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(14, 146 - 14, 64, 8);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const WoodChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  highBack?: boolean;
}> = ({position, rotationY = 0, highBack = false}) => {
  const backH = highBack ? 1.55 : 0.96;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Four grounded legs */}
      {([-0.36, 0.36] as const).map((lx) =>
        ([-0.34, 0.34] as const).map((lz) => (
          <RBox key={`${lx}-${lz}`} args={[0.14, 0.86, 0.14]} radius={0.08} position={[lx, 0.43, lz]}>
            <NoiseMaterial kind="wood" color="#3e200d" roughness={0.58} />
          </RBox>
        )),
      )}
      {/* Seat frame + leather cushion */}
      <RBox args={[0.92, 0.16, 0.88]} radius={0.08} position={[0, 0.88, 0]}>
        <NoiseMaterial kind="wood" color="#4a2810" roughness={0.52} />
      </RBox>
      <RBox args={[0.82, 0.14, 0.78]} radius={0.08} position={[0, 1.0, 0.01]}>
        <NoiseMaterial kind="fabric" color="#3b1d14" roughness={0.78} />
      </RBox>
      {/* Backrest */}
      <RBox args={[0.9, backH, 0.18]} radius={0.08} position={[0, 0.98 + backH * 0.5, -0.35]}>
        <NoiseMaterial kind="fabric" color="#3b1d14" roughness={0.76} />
      </RBox>
      <RBox args={[0.96, 0.16, 0.22]} radius={0.08} position={[0, 0.98 + backH, -0.35]}>
        <NoiseMaterial kind="wood" color="#4a2810" roughness={0.5} />
      </RBox>
    </group>
  );
};

const CounselTable: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Tabletop (top y = 1.66) */}
    <RBox args={[4.0, 0.2, 1.7]} radius={0.08} position={[0, 1.56, 0]}>
      <NoiseMaterial kind="wood" color="#6c3c1e" repeat={[2, 1]} roughness={0.48} />
    </RBox>
    {/* Edge trim under tabletop */}
    <RBox args={[3.86, 0.1, 1.54]} radius={0.08} position={[0, 1.43, 0]}>
      <NoiseMaterial kind="wood" color="#4a2810" repeat={[2, 1]} roughness={0.56} />
    </RBox>
    {/* Front modesty panel with recessed trim */}
    <RBox args={[3.72, 1.38, 0.2]} radius={0.08} position={[0, 0.75, 0.64]}>
      <NoiseMaterial kind="wood" color="#522c14" repeat={[2, 1]} roughness={0.56} />
    </RBox>
    {([-1.0, 1.0] as const).map((px) => (
      <RBox key={px} args={[1.38, 0.94, 0.14]} radius={0.08} position={[px, 0.76, 0.71]}>
        <NoiseMaterial kind="wood" color="#3e200d" roughness={0.54} />
      </RBox>
    ))}
    {/* Grounded panel legs */}
    {([-1.72, 1.72] as const).map((lx) => (
      <RBox key={lx} args={[0.26, 1.5, 1.42]} radius={0.08} position={[lx, 0.75, 0]}>
        <NoiseMaterial kind="wood" color="#4a2810" roughness={0.58} />
      </RBox>
    ))}
    {/* Legal binders & stacked papers (resting on tabletop y = 1.66) */}
    <RBox args={[0.82, 0.16, 0.64]} radius={0.08} position={[-1.08, 1.74, 0.08]} rotation={[0, 0.14, 0]}>
      <NoiseMaterial kind="fabric" color="#1e3a8a" roughness={0.82} />
    </RBox>
    <RBox args={[0.74, 0.14, 0.56]} radius={0.08} position={[-0.98, 1.88, 0.02]} rotation={[0, -0.09, 0]}>
      <NoiseMaterial kind="fabric" color="#7f1d1d" roughness={0.82} />
    </RBox>
    <RBox args={[0.72, 0.08, 0.56]} radius={0.08} position={[0.05, 1.7, 0.18]} rotation={[0, -0.08, 0]}>
      <NoiseMaterial kind="fabric" color="#f8fafc" roughness={0.9} />
    </RBox>
    <RBox args={[0.56, 0.06, 0.44]} radius={0.08} position={[0.68, 1.69, 0.22]} rotation={[0, 0.22, 0]}>
      <NoiseMaterial kind="fabric" color="#fef3c7" roughness={0.92} />
    </RBox>
    {/* Grounded brass banker's table lamp */}
    <mesh position={[1.38, 1.7, -0.28]} castShadow>
      <cylinderGeometry args={[0.16, 0.2, 0.08, 12]} />
      <NoiseMaterial kind="metal" color="#b45309" metalness={0.84} roughness={0.26} />
    </mesh>
    <mesh position={[1.38, 1.98, -0.28]} castShadow>
      <cylinderGeometry args={[0.045, 0.05, 0.54, 8]} />
      <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.24} />
    </mesh>
    <RBox args={[0.56, 0.2, 0.34]} radius={0.08} position={[1.38, 2.28, -0.22]}>
      <meshStandardMaterial color="#86efac" emissive="#22c55e" emissiveIntensity={0.7} roughness={0.28} />
    </RBox>
    {/* Warm bulb glow tucked underneath shade */}
    <mesh position={[1.38, 2.16, -0.22]}>
      <sphereGeometry args={[0.08, 8, 8]} />
      <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.6} />
    </mesh>
    {/* Grounded water carafe */}
    <mesh position={[-0.22, 1.88, -0.42]} castShadow>
      <cylinderGeometry args={[0.09, 0.13, 0.44, 12]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.62} roughness={0.12} metalness={0.15} />
    </mesh>
    {/* Twin counsel chairs tucked cleanly behind table */}
    <WoodChair position={[-0.85, 0, -1.18]} rotationY={0.08} />
    <WoodChair position={[0.85, 0, -1.18]} rotationY={-0.08} />
  </group>
);

const GalleryBench: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Seat plank */}
    <RBox args={[6.4, 0.22, 1.12]} radius={0.08} position={[0, 0.92, 0]}>
      <NoiseMaterial kind="wood" color="#6b3b1c" repeat={[3, 1]} roughness={0.54} />
    </RBox>
    {/* Seat cushion strip */}
    <RBox args={[5.92, 0.12, 0.88]} radius={0.08} position={[0, 1.07, -0.02]}>
      <NoiseMaterial kind="fabric" color="#7f1d1d" repeat={[3, 1]} roughness={0.86} />
    </RBox>
    {/* Angled backrest */}
    <RBox args={[6.4, 1.12, 0.22]} radius={0.08} position={[0, 1.5, 0.46]} rotation={[-0.08, 0, 0]}>
      <NoiseMaterial kind="wood" color="#5a3016" repeat={[3, 1]} roughness={0.54} />
    </RBox>
    {/* Top cap rail */}
    <RBox args={[6.52, 0.16, 0.26]} radius={0.08} position={[0, 2.08, 0.5]}>
      <NoiseMaterial kind="wood" color="#3e200d" repeat={[3, 1]} roughness={0.48} />
    </RBox>
    {/* Grounded bench legs & end armrests */}
    {([-2.92, 0, 2.92] as const).map((lx) => (
      <RBox key={lx} args={[0.26, 0.88, 0.98]} radius={0.08} position={[lx, 0.44, 0]}>
        <NoiseMaterial kind="wood" color="#472611" roughness={0.58} />
      </RBox>
    ))}
    {([-3.12, 3.12] as const).map((ax) => (
      <RBox key={ax} args={[0.22, 0.56, 1.08]} radius={0.08} position={[ax, 1.28, 0.04]}>
        <NoiseMaterial kind="wood" color="#472611" roughness={0.54} />
      </RBox>
    ))}
  </group>
);

const BrassChandelier: React.FC<{
  position: [number, number, number];
  ceilingY?: number;
}> = ({position, ceilingY = 10.6}) => {
  const dropLen = Math.max(1.2, ceilingY - position[1]);
  return (
    <group position={position}>
      {/* Ceiling canopy medallion flush with ceiling */}
      <mesh position={[0, dropLen - 0.08, 0]}>
        <cylinderGeometry args={[0.42, 0.28, 0.16, 16]} />
        <NoiseMaterial kind="metal" color="#92400e" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Continuous suspension rod anchored into canopy */}
      <mesh position={[0, dropLen * 0.5, 0]}>
        <cylinderGeometry args={[0.065, 0.065, dropLen, 10]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Central ornate hub */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.24} />
      </mesh>
      {/* Main brass ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.52, 0.1, 12, 28]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.24} />
      </mesh>
      {/* Radial arms + bulb sconces */}
      {Array.from({length: 6}).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        const bx = Math.cos(a) * 1.52;
        const bz = Math.sin(a) * 1.52;
        return (
          <group key={i}>
            <mesh position={[bx * 0.5, 0, bz * 0.5]} rotation={[0, -a, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, 1.5, 8]} />
              <NoiseMaterial kind="metal" color="#b45309" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[bx, 0.06, bz]}>
              <cylinderGeometry args={[0.16, 0.1, 0.1, 10]} />
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[bx, 0.24, bz]}>
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.65} roughness={0.2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export interface CourtroomInteriorProps {
  /** Dramatic tense verdict lighting */
  dramatic?: boolean;
}

/**
 * Grand Courtroom Interior (`src/locations/CourtroomInterior.tsx`).
 * Features elevated judge's bench with gavel/mic/seal plaque/chair, witness stand, clerk desk,
 * twin counsel tables with wide center well, wooden gallery railing with balusters & benches,
 * tall arched columns & wood paneling, grounded brass pendant chandeliers, and ceremonial banners.
 */
export const CourtroomInterior: React.FC<CourtroomInteriorProps> = ({dramatic = false}) => {
  const sealTex = useMemo(() => makeSealTexture(), []);
  const bannerLeftTex = useMemo(() => makeBannerTexture('#1e3a8a', '#eab308', 'JUSTICE'), []);
  const bannerRightTex = useMemo(() => makeBannerTexture('#7f1d1d', '#eab308', 'LAW'), []);
  const clerkScreenTex = useMemo(() => makeClerkScreenTexture(), []);

  useEffect(() => () => sealTex.dispose(), [sealTex]);
  useEffect(() => () => bannerLeftTex.dispose(), [bannerLeftTex]);
  useEffect(() => () => bannerRightTex.dispose(), [bannerRightTex]);
  useEffect(() => () => clerkScreenTex.dispose(), [clerkScreenTex]);

  return (
    <group>
      <color attach="background" args={['#1f1712']} />
      <ambientLight intensity={dramatic ? 0.3 : 0.46} color="#f5e6cf" />
      <hemisphereLight args={['#fff1d6', '#332217', 0.48]} />
      <directionalLight
        position={[6, 10.2, 5]}
        intensity={dramatic ? 0.92 : 1.15}
        color="#fff5e1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      {/* Warm chandelier pools */}
      <pointLight position={[0, 7.6, -5.0]} intensity={dramatic ? 30 : 36} distance={26} color="#fde68a" />
      <pointLight position={[0, 7.6, 4.2]} intensity={dramatic ? 16 : 26} distance={24} color="#fef3c7" />
      {/* Subtle cool rim back-fill above the seal for figure-ground separation */}
      <pointLight position={[0, 8.6, -10.2]} intensity={dramatic ? 12 : 10} distance={18} color="#bfdbfe" />

      {/* Warm Stone Tile Floor (y = 0.0) + Subtle Center Runner (top y = 0.014 <= 0.018) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.25]} receiveShadow>
        <planeGeometry args={[24.4, 25.0]} />
        <NoiseMaterial kind="concrete" color="#d4c6b0" repeat={[10, 10]} bumpScale={0.05} roughness={0.68} />
      </mesh>
      <RBox args={[3.4, 0.014, 20.8]} radius={0.08} position={[0, 0.007, 0.8]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#7f1d1d" repeat={[2, 8]} roughness={0.92} />
      </RBox>
      {/* Gold runner edge trim strips (top y = 0.016 <= 0.018) */}
      {([-1.62, 1.62] as const).map((tx) => (
        <RBox key={tx} args={[0.14, 0.016, 20.8]} radius={0.08} position={[tx, 0.008, 0.8]} castShadow={false}>
          <NoiseMaterial kind="fabric" color="#ca8a04" repeat={[1, 8]} roughness={0.82} />
        </RBox>
      ))}

      {/* Coffered Wood Ceiling (y = 10.6) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 10.6, 0.25]}>
        <planeGeometry args={[24.4, 25.0]} />
        <NoiseMaterial kind="stucco" color="#e4dac8" repeat={[8, 8]} />
      </mesh>
      {[-7.5, -2.5, 2.5, 7.5].map((bz) => (
        <RBox key={bz} args={[24.0, 0.56, 0.56]} radius={0.09} position={[0, 10.32, bz]}>
          <NoiseMaterial kind="wood" color="#4a2810" repeat={[8, 1]} roughness={0.62} />
        </RBox>
      ))}
      {([-5.8, 5.8] as const).map((bx) => (
        <RBox key={bx} args={[0.48, 0.44, 24.4]} radius={0.09} position={[bx, 10.36, 0.25]}>
          <NoiseMaterial kind="wood" color="#4a2810" repeat={[1, 8]} roughness={0.62} />
        </RBox>
      ))}

      {/* Grounded Brass Pendant Chandeliers */}
      <BrassChandelier position={[0, 8.2, -5.0]} ceilingY={10.6} />
      <BrassChandelier position={[0, 8.2, 4.2]} ceilingY={10.6} />

      {/* Perimeter Wood-Paneled Walls */}
      <RBox args={[24.4, 10.8, 0.45]} radius={0.1} position={[0, 5.4, -12.0]}>
        <NoiseMaterial kind="wood" color="#522c14" repeat={[10, 4]} roughness={0.62} />
      </RBox>
      <RBox args={[24.4, 10.8, 0.45]} radius={0.1} position={[0, 5.4, 12.5]}>
        <NoiseMaterial kind="wood" color="#522c14" repeat={[10, 4]} roughness={0.62} />
      </RBox>
      <RBox args={[0.45, 10.8, 25.0]} radius={0.1} position={[-12.0, 5.4, 0.25]}>
        <NoiseMaterial kind="wood" color="#5c3318" repeat={[10, 4]} roughness={0.62} />
      </RBox>
      <RBox args={[0.45, 10.8, 25.0]} radius={0.1} position={[12.0, 5.4, 0.25]}>
        <NoiseMaterial kind="wood" color="#5c3318" repeat={[10, 4]} roughness={0.62} />
      </RBox>

      {/* Architectural Wainscoting, Chair Rail, Baseboards & Crown Molding */}
      {/* Back wall (z = -11.77 inner face) */}
      <RBox args={[23.8, 0.42, 0.2]} radius={0.08} position={[0, 0.21, -11.7]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.58} />
      </RBox>
      <RBox args={[23.8, 0.28, 0.24]} radius={0.08} position={[0, 4.15, -11.7]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.54} />
      </RBox>
      <RBox args={[23.8, 0.46, 0.34]} radius={0.09} position={[0, 10.22, -11.64]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.58} />
      </RBox>
      {([-9.6, -4.8, 4.8, 9.6] as const).map((wx) => (
        <RBox key={`bw-${wx}`} args={[0.38, 9.8, 0.2]} radius={0.08} position={[wx, 5.1, -11.7]}>
          <NoiseMaterial kind="wood" color="#472611" repeat={[1, 4]} roughness={0.56} />
        </RBox>
      ))}
      {/* Front wall (z = 12.27 inner face) */}
      <RBox args={[23.8, 0.42, 0.2]} radius={0.08} position={[0, 0.21, 12.2]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.58} />
      </RBox>
      <RBox args={[23.8, 0.28, 0.24]} radius={0.08} position={[0, 4.15, 12.2]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.54} />
      </RBox>
      <RBox args={[23.8, 0.46, 0.34]} radius={0.09} position={[0, 10.22, 12.14]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.58} />
      </RBox>
      {/* Side wall wainscoting & crown molding */}
      {([-1, 1] as const).map((side) => (
        <group key={`side-trim-${side}`}>
          <RBox args={[0.2, 0.42, 24.4]} radius={0.08} position={[side * 11.7, 0.21, 0.25]}>
            <NoiseMaterial kind="wood" color="#3e200d" repeat={[1, 8]} roughness={0.58} />
          </RBox>
          <RBox args={[0.24, 0.28, 24.4]} radius={0.08} position={[side * 11.7, 4.15, 0.25]}>
            <NoiseMaterial kind="wood" color="#3e200d" repeat={[1, 8]} roughness={0.54} />
          </RBox>
          <RBox args={[0.34, 0.46, 24.4]} radius={0.09} position={[side * 11.64, 10.22, 0.25]}>
            <NoiseMaterial kind="wood" color="#3e200d" repeat={[1, 8]} roughness={0.58} />
          </RBox>
        </group>
      ))}

      {/* Tall Arched Columns flanking walls */}
      {([-1, 1] as const).map((side) => (
        <group key={`col-row-${side}`}>
          {[-7.2, -1.2, 4.8].map((cz) => (
            <group key={`${side}-${cz}`} position={[side * 10.85, 0, cz]}>
              <RBox args={[1.05, 8.8, 1.05]} radius={0.14} position={[0, 4.75, 0]}>
                <NoiseMaterial kind="concrete" color="#dfd6c5" repeat={[1, 4]} roughness={0.62} />
              </RBox>
              <RBox args={[1.38, 0.65, 1.38]} radius={0.1} position={[0, 0.325, 0]}>
                <NoiseMaterial kind="wood" color="#3e200d" roughness={0.58} />
              </RBox>
              <RBox args={[1.38, 0.58, 1.38]} radius={0.1} position={[0, 9.25, 0]}>
                <NoiseMaterial kind="wood" color="#3e200d" roughness={0.58} />
              </RBox>
            </group>
          ))}
          {/* Curved arches spanning between adjacent columns */}
          {[-4.2, 1.8].map((az) => (
            <group key={`${side}-arch-${az}`} position={[side * 10.85, 7.2, az]}>
              <mesh rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[2.95, 0.36, 12, 28, Math.PI]} />
                <NoiseMaterial kind="concrete" color="#dfd6c5" repeat={[3, 1]} roughness={0.6} />
              </mesh>
              <RBox args={[0.92, 0.42, 5.9]} radius={0.09} position={[0, 2.9, 0]}>
                <NoiseMaterial kind="wood" color="#3e200d" repeat={[2, 1]} roughness={0.56} />
              </RBox>
            </group>
          ))}
        </group>
      ))}

      {/* Elevated Judge's Dais & Tall Paneled Bench (z in [-11.5, -7.7]) */}
      <group position={[0, 0, -9.6]}>
        {/* Raised dais platform (top y = 0.72) */}
        <RBox args={[11.2, 0.72, 3.8]} radius={0.1} position={[0, 0.36, 0]}>
          <NoiseMaterial kind="wood" color="#472611" repeat={[4, 2]} roughness={0.6} />
        </RBox>
        {/* Grounded side steps up to dais (tucked behind witness stand & clerk desk) */}
        {([-6.0, 6.0] as const).map((sx) => (
          <group key={sx} position={[sx, 0, -0.75]}>
            <RBox args={[0.92, 0.36, 1.4]} radius={0.08} position={[0, 0.18, 0]}>
              <NoiseMaterial kind="wood" color="#522c14" roughness={0.58} />
            </RBox>
            <RBox args={[0.52, 0.7, 1.4]} radius={0.08} position={[sx < 0 ? 0.32 : -0.32, 0.35, 0]}>
              <NoiseMaterial kind="wood" color="#472611" roughness={0.58} />
            </RBox>
          </group>
        ))}
        {/* Judge's high-back chair resting on dais (y = 0.72) */}
        <WoodChair position={[0, 0.72, -0.38]} rotationY={0} highBack />
        {/* Front carved bench wall */}
        <RBox args={[8.4, 2.04, 1.2]} radius={0.1} position={[0, 1.74, 1.15]}>
          <NoiseMaterial kind="wood" color="#5c3318" repeat={[4, 1]} roughness={0.5} />
        </RBox>
        {/* Recessed front panels & brass trim */}
        {([-2.8, 0, 2.8] as const).map((px) => (
          <RBox key={px} args={[2.25, 1.42, 0.16]} radius={0.08} position={[px, 1.74, 1.73]}>
            <NoiseMaterial kind="wood" color="#3e200d" roughness={0.48} />
          </RBox>
        ))}
        {/* Bench desk cap (top y = 2.90) */}
        <RBox args={[8.8, 0.24, 1.56]} radius={0.09} position={[0, 2.78, 1.12]}>
          <NoiseMaterial kind="wood" color="#3d1e0c" repeat={[4, 1]} roughness={0.42} />
        </RBox>
        {/* Gavel & Sound Block resting flush on bench cap (y = 2.90) */}
        <mesh position={[1.45, 2.95, 1.32]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.1, 14]} />
          <NoiseMaterial kind="wood" color="#3a1c0a" roughness={0.45} />
        </mesh>
        <mesh position={[1.15, 3.0, 1.32]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.56, 8]} />
          <NoiseMaterial kind="wood" color="#7c3a14" roughness={0.45} />
        </mesh>
        <mesh position={[0.92, 3.0, 1.32]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.32, 10]} />
          <NoiseMaterial kind="wood" color="#4a2410" roughness={0.45} />
        </mesh>
        {/* Gooseneck Mic base & stem grounded on bench cap */}
        <mesh position={[-0.65, 2.94, 1.28]}>
          <cylinderGeometry args={[0.14, 0.16, 0.08, 12]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.74} roughness={0.3} />
        </mesh>
        <mesh position={[-0.65, 3.22, 1.28]}>
          <cylinderGeometry args={[0.03, 0.03, 0.52, 8]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.74} roughness={0.3} />
        </mesh>
        <mesh position={[-0.65, 3.48, 1.26]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.38} />
        </mesh>
        {/* Stacked law books on judge's bench */}
        <RBox args={[0.78, 0.18, 0.56]} radius={0.08} position={[-2.6, 2.99, 1.15]} rotation={[0, 0.12, 0]}>
          <NoiseMaterial kind="fabric" color="#7f1d1d" roughness={0.82} />
        </RBox>
        <RBox args={[0.7, 0.16, 0.5]} radius={0.08} position={[-2.55, 3.16, 1.15]} rotation={[0, -0.06, 0]}>
          <NoiseMaterial kind="fabric" color="#1e3a8a" roughness={0.82} />
        </RBox>
      </group>

      {/* Courtroom Seal Plaque mounted flush on Back Wall with brass bezel */}
      <group position={[0, 6.95, -11.62]}>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[1.7, 0.12, 12, 36]} />
          <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <circleGeometry args={[1.66, 36]} />
          <meshStandardMaterial map={sealTex} roughness={0.42} metalness={0.35} />
        </mesh>
      </group>

      {/* Ceremonial Courtroom Banners / Flags flanking dais (fully attached via crossbar) */}
      {([-7.2, 7.2] as const).map((fx, idx) => (
        <group key={fx} position={[fx, 0, -10.8]}>
          {/* Grounded brass pedestal base */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.54, 0.28, 16]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.26} />
          </mesh>
          {/* Main pole */}
          <mesh position={[0, 3.44, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.085, 6.6, 10]} />
            <NoiseMaterial kind="wood" color="#78350f" roughness={0.48} />
          </mesh>
          {/* Brass finial orb at top */}
          <mesh position={[0, 6.84, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
          </mesh>
          {/* Horizontal crossbar joining banner to pole */}
          <mesh position={[idx === 0 ? 0.62 : -0.62, 6.18, 0.08]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 1.32, 8]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.24} />
          </mesh>
          {/* Hanging fabric banner attached beneath crossbar with crisp front/back faces */}
          <group position={[idx === 0 ? 0.64 : -0.64, 4.72, 0.08]}>
            <RBox args={[1.18, 2.95, 0.16]} radius={0.08}>
              <NoiseMaterial kind="fabric" color={idx === 0 ? '#1e3a8a' : '#7f1d1d'} roughness={0.88} />
            </RBox>
            <mesh position={[0, 0, 0.085]}>
              <planeGeometry args={[1.08, 2.82]} />
              <meshStandardMaterial
                map={idx === 0 ? bannerLeftTex : bannerRightTex}
                roughness={0.86}
                metalness={0.05}
              />
            </mesh>
            <mesh position={[0, 0, -0.085]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.08, 2.82]} />
              <meshStandardMaterial
                map={idx === 0 ? bannerLeftTex : bannerRightTex}
                roughness={0.86}
                metalness={0.05}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Witness Stand (left of judge's bench) */}
      <group position={[-7.2, 0, -7.8]}>
        <RBox args={[2.36, 2.04, 2.12]} radius={0.1} position={[0, 1.02, 0]}>
          <NoiseMaterial kind="wood" color="#5c3318" repeat={[2, 1]} roughness={0.54} />
        </RBox>
        {/* Front recessed molding */}
        <RBox args={[1.78, 1.4, 0.14]} radius={0.08} position={[0, 1.0, 1.05]}>
          <NoiseMaterial kind="wood" color="#3e200d" roughness={0.5} />
        </RBox>
        {/* Desk ledge cap */}
        <RBox args={[2.56, 0.18, 2.34]} radius={0.08} position={[0, 2.1, 0]}>
          <NoiseMaterial kind="wood" color="#3e200d" roughness={0.44} />
        </RBox>
        {/* Witness stand microphone grounded on ledge */}
        <mesh position={[0.48, 2.22, 0.65]}>
          <cylinderGeometry args={[0.1, 0.12, 0.06, 10]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0.48, 2.42, 0.65]}>
          <cylinderGeometry args={[0.025, 0.025, 0.36, 8]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Witness chair tucked behind stand */}
        <WoodChair position={[0, 0, -1.55]} rotationY={0.15} />
      </group>

      {/* Clerk Desk (right of judge's bench) */}
      <group position={[7.2, 0, -7.8]}>
        <RBox args={[2.46, 1.66, 1.84]} radius={0.09} position={[0, 0.83, 0]}>
          <NoiseMaterial kind="wood" color="#5c3318" repeat={[2, 1]} roughness={0.54} />
        </RBox>
        {/* Front recessed panel */}
        <RBox args={[1.88, 1.06, 0.14]} radius={0.08} position={[0, 0.82, 0.91]}>
          <NoiseMaterial kind="wood" color="#3e200d" roughness={0.5} />
        </RBox>
        {/* Top desk cap (top y = 1.78) */}
        <RBox args={[2.64, 0.18, 2.02]} radius={0.08} position={[0, 1.69, 0]}>
          <NoiseMaterial kind="wood" color="#3e200d" roughness={0.44} />
        </RBox>
        {/* Grounded Monitor Stand & Beveled Screen */}
        <RBox args={[0.56, 0.08, 0.42]} radius={0.08} position={[-0.2, 1.82, -0.32]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.32} />
        </RBox>
        <RBox args={[0.16, 0.28, 0.16]} radius={0.08} position={[-0.2, 1.98, -0.36]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.32} />
        </RBox>
        <RBox args={[1.28, 0.82, 0.14]} radius={0.08} position={[-0.2, 2.38, -0.32]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.58} roughness={0.35} />
        </RBox>
        <mesh position={[-0.2, 2.38, -0.24]}>
          <planeGeometry args={[1.1, 0.66]} />
          <meshStandardMaterial
            map={clerkScreenTex}
            emissive="#1e3a8a"
            emissiveIntensity={0.38}
            roughness={0.28}
          />
        </mesh>
        {/* Paper stack on clerk desk */}
        <RBox args={[0.62, 0.12, 0.48]} radius={0.08} position={[0.72, 1.84, 0.22]} rotation={[0, -0.15, 0]}>
          <NoiseMaterial kind="fabric" color="#f8fafc" roughness={0.9} />
        </RBox>
        {/* Clerk chair tucked behind desk */}
        <WoodChair position={[0, 0, -1.42]} rotationY={-0.12} />
      </group>

      {/* Twin Counsel Tables (leaving wide center aisle x in [-3.2, +3.2]) */}
      <CounselTable position={[-5.2, 0, -2.4]} />
      <CounselTable position={[5.2, 0, -2.4]} />

      {/* Wooden Gallery Railing at z = +2.8 with balusters, newel posts & open center gate (x in [-2.6, +2.6]) */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 6.8, 0, 2.8]}>
          {/* Top handrail cap */}
          <RBox args={[8.4, 0.22, 0.36]} radius={0.08} position={[0, 1.68, 0]}>
            <NoiseMaterial kind="wood" color="#4a2810" repeat={[4, 1]} roughness={0.48} />
          </RBox>
          {/* Base kick plinth grounded at y = 0 */}
          <RBox args={[8.4, 0.34, 0.28]} radius={0.08} position={[0, 0.17, 0]}>
            <NoiseMaterial kind="wood" color="#472611" repeat={[4, 1]} roughness={0.58} />
          </RBox>
          {/* Turned balusters */}
          {[-3.4, -2.4, -1.4, -0.4, 0.6, 1.6, 2.6, 3.6].map((bx) => (
            <RBox key={bx} args={[0.2, 1.24, 0.2]} radius={0.08} position={[bx, 0.96, 0]}>
              <NoiseMaterial kind="wood" color="#5c3318" roughness={0.52} />
            </RBox>
          ))}
          {/* Inner gate newel post + brass finial */}
          <RBox args={[0.42, 1.94, 0.42]} radius={0.09} position={[side * -4.1, 0.97, 0]}>
            <NoiseMaterial kind="wood" color="#3e200d" roughness={0.5} />
          </RBox>
          <mesh position={[side * -4.1, 2.08, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.24} />
          </mesh>
        </group>
      ))}

      {/* Gallery Benches behind railing */}
      <GalleryBench position={[-6.4, 0, 5.4]} />
      <GalleryBench position={[6.4, 0, 5.4]} />
      <GalleryBench position={[-6.4, 0, 8.6]} />
      <GalleryBench position={[6.4, 0, 8.6]} />
    </group>
  );
};
