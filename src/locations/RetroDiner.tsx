import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';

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

function makeCheckeredFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f1eadc';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  // Subtle grout lines so floor tiles catch the eye softly
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.needsUpdate = true;
  return tex;
}

function makeNeonSignTexture(text: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.strokeRect(14, 14, 484, 164);
  ctx.fillStyle = '#fff7ed';
  ctx.font = '900 76px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 98);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeMenuTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.fillStyle = '#fde047';
  ctx.font = '800 32px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STARLIGHT DINER MENU', 256, 48);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CLASSIC BURGER       $7.50', 46, 102);
  ctx.fillText('CURLY FRIES          $3.95', 46, 142);
  ctx.fillText('VANILLA SHAKE        $4.75', 46, 182);
  ctx.fillText('PIE & COFFEE         $5.25', 46, 222);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeVintagePosterTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  accentColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(0, 0, 384, 288);
  ctx.fillStyle = bgColor;
  ctx.fillRect(18, 18, 348, 252);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 328, 232);
  // Retro starburst circle emblem
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(192, 128, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(192, 128, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff7ed';
  ctx.font = '900 32px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 192, 128);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(subtitle, 192, 220);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const CondimentBottle: React.FC<{
  position: [number, number, number];
  color: string;
}> = ({position, color}) => (
  <group position={position}>
    <mesh position={[0, 0.2, 0]} castShadow>
      <cylinderGeometry args={[0.082, 0.098, 0.4, 12]} />
      <NoiseMaterial kind="concrete" color={color} roughness={0.44} />
    </mesh>
    <mesh position={[0, 0.43, 0]} castShadow>
      <cylinderGeometry args={[0.025, 0.072, 0.09, 10]} />
      <NoiseMaterial kind="concrete" color={color} roughness={0.42} />
    </mesh>
    <mesh position={[0, 0.495, 0]}>
      <coneGeometry args={[0.024, 0.06, 8]} />
      <NoiseMaterial kind="concrete" color="#f8fafc" roughness={0.4} />
    </mesh>
  </group>
);

const DinerBooth: React.FC<{position: [number, number, number]; side: -1 | 1}> = ({
  position,
  side,
}) => (
  <group position={position}>
    {/* Two red vinyl booth benches with tuck-and-roll ribbing */}
    {([-1.65, 1.65] as const).map((bz, idx) => (
      <group key={bz} position={[0, 0, bz]}>
        <RBox args={[3.4, 0.28, 1.25]} radius={0.1} position={[0, 0.92, 0]}>
          <NoiseMaterial kind="fabric" color="#b91c1c" roughness={0.62} />
        </RBox>
        <RBox
          args={[3.4, 1.38, 0.28]}
          radius={0.1}
          position={[0, 1.56, idx === 0 ? -0.48 : 0.48]}
        >
          <NoiseMaterial kind="fabric" color="#dc2626" roughness={0.62} />
        </RBox>
        {/* Subtle top vinyl bolster roll */}
        <RBox
          args={[3.44, 0.22, 0.34]}
          radius={0.1}
          position={[0, 2.22, idx === 0 ? -0.46 : 0.46]}
        >
          <NoiseMaterial kind="fabric" color="#f8fafc" roughness={0.58} />
        </RBox>
        <RBox args={[3.2, 0.78, 1.08]} radius={0.08} position={[0, 0.39, 0]}>
          <NoiseMaterial kind="wood" color="#3f210d" roughness={0.6} />
        </RBox>
      </group>
    ))}
    {/* Booth table (top surface at y = 1.74) */}
    <RBox args={[3.25, 0.16, 1.55]} radius={0.08} position={[0, 1.66, 0]}>
      <NoiseMaterial kind="concrete" color="#e7e5e4" roughness={0.42} />
    </RBox>
    <RBox args={[3.35, 0.08, 1.64]} radius={0.08} position={[0, 1.62, 0]}>
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.22} />
    </RBox>
    {/* Weighted chrome pedestal base + column */}
    <mesh position={[side * 0.25, 0.05, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[0.42, 0.48, 0.1, 14]} />
      <NoiseMaterial kind="metal" color="#64748b" metalness={0.84} roughness={0.26} />
    </mesh>
    <mesh position={[side * 0.25, 0.84, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.16, 1.56, 12]} />
      <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.82} roughness={0.24} />
    </mesh>
    {/* Napkin dispenser + ketchup & mustard bottles grounded on tabletop y = 1.74 */}
    <RBox args={[0.32, 0.42, 0.24]} radius={0.08} position={[-0.75 * side, 1.95, 0]}>
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.82} roughness={0.25} />
    </RBox>
    <CondimentBottle position={[-0.34 * side, 1.74, 0.18]} color="#dc2626" />
    <CondimentBottle position={[-0.34 * side, 1.74, -0.18]} color="#eab308" />
  </group>
);

const BarStool: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Weighted chrome floor base */}
    <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.42, 0.48, 0.16, 18]} />
      <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.84} roughness={0.24} />
    </mesh>
    {/* Central chrome shaft */}
    <mesh position={[0, 0.68, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.09, 1.18, 12]} />
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
    </mesh>
    {/* Chrome footrest ring + 4 radial spokes connecting to shaft */}
    <mesh position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.34, 0.032, 8, 20]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.88} roughness={0.18} />
    </mesh>
    {([0, Math.PI / 2] as const).map((ry) => (
      <mesh key={ry} position={[0, 0.56, 0]} rotation={[0, ry, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.66, 8]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
      </mesh>
    ))}
    {/* Red vinyl swivel seat + chrome rim band */}
    <mesh position={[0, 1.24, 0]} castShadow>
      <cylinderGeometry args={[0.47, 0.47, 0.08, 18]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.86} roughness={0.2} />
    </mesh>
    <mesh position={[0, 1.35, 0]} castShadow>
      <cylinderGeometry args={[0.46, 0.46, 0.18, 18]} />
      <NoiseMaterial kind="fabric" color="#dc2626" roughness={0.55} />
    </mesh>
  </group>
);

export interface RetroDinerProps {
  /** Subtle late-night neon mood */
  night?: boolean;
  /** Hide built-in background jukebox when using custom hero jukebox vault */
  hideDefaultJukebox?: boolean;
}

/**
 * High-energy Retro Diner / Hangout (`src/locations/RetroDiner.tsx`).
 * Checkered floor, neon trim bands, curved service counter with swivel stools,
 * milkshake/coffee machines & pastry dome, cozy red vinyl booths, glowing arched jukebox,
 * framed vintage wall art, and neon OPEN / DINER signs.
 */
export const RetroDiner: React.FC<RetroDinerProps> = ({night = false, hideDefaultJukebox = false}) => {
  const frame = useCurrentFrame();
  const floorTex = useMemo(() => makeCheckeredFloorTexture(), []);
  const dinerSignTex = useMemo(() => makeNeonSignTexture('DINER', '#f43f5e'), []);
  const openSignTex = useMemo(() => makeNeonSignTexture('OPEN', '#22d3ee'), []);
  const menuTex = useMemo(() => makeMenuTexture(), []);
  const posterBurgersTex = useMemo(
    () => makeVintagePosterTexture('50s', 'BURGERS & FRIES', '#0f766e', '#f59e0b'),
    [],
  );
  const posterShakesTex = useMemo(
    () => makeVintagePosterTexture('MALT', 'FRESH SHAKES', '#9f1239', '#38bdf8'),
    [],
  );

  useEffect(() => () => floorTex.dispose(), [floorTex]);
  useEffect(() => () => dinerSignTex.dispose(), [dinerSignTex]);
  useEffect(() => () => openSignTex.dispose(), [openSignTex]);
  useEffect(() => () => menuTex.dispose(), [menuTex]);
  useEffect(() => () => posterBurgersTex.dispose(), [posterBurgersTex]);
  useEffect(() => () => posterShakesTex.dispose(), [posterShakesTex]);

  // Animated jukebox glow color
  const pulse = 0.85 + Math.sin(frame * 0.14) * 0.2;

  return (
    <group>
      <RobloxSkybox mode={night ? 'night' : 'sunset'} />
      <ambientLight intensity={night ? 0.3 : 0.44} color="#fde8d8" />
      <hemisphereLight args={['#ffe4e6', '#332028', night ? 0.42 : 0.52]} />
      <directionalLight
        position={[10, 9, 8]}
        intensity={night ? 0.58 : 0.98}
        color="#fed7aa"
        castShadow
      />
      {/* Warm pendant pools over curved service counter */}
      <pointLight position={[-3.4, 5.2, -5.8]} intensity={26} distance={18} color="#fef3c7" />
      <pointLight position={[3.4, 5.2, -5.8]} intensity={26} distance={18} color="#fef3c7" />
      {/* Cool diner fill & animated jukebox practical */}
      <pointLight position={[0, 6.2, 2.0]} intensity={17} distance={22} color="#e0f2fe" />
      <pointLight position={[-8.8, 3.0, -7.8]} intensity={14 * pulse} distance={13} color="#f43f5e" />

      {/* Checkered Diner Floor (mesh flush at y = 0.008 <= 0.018) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.5]} receiveShadow>
        <planeGeometry args={[23.4, 22.4]} />
        <meshStandardMaterial map={floorTex} roughness={0.55} metalness={0.08} />
      </mesh>

      {/* Ceiling & Structural Ceiling Trim Ribs */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.4, 0.5]}>
        <planeGeometry args={[23.4, 22.4]} />
        <NoiseMaterial kind="stucco" color="#f5f0e6" repeat={[8, 8]} />
      </mesh>
      {[-5.2, 0.6, 6.4].map((bz) => (
        <RBox key={bz} args={[22.8, 0.3, 0.38]} radius={0.08} position={[0, 8.26, bz]} castShadow={false}>
          <NoiseMaterial kind="wood" color="#7f1d1d" roughness={0.55} />
        </RBox>
      ))}

      {/* Perimeter Walls (mint cream diner tile + red wainscoting + chrome/neon trim) */}
      <RBox args={[23.4, 8.5, 0.4]} radius={0.09} position={[0, 4.25, -10.5]}>
        <NoiseMaterial kind="stucco" color="#e2ece9" repeat={[8, 3]} roughness={0.72} />
      </RBox>
      <RBox args={[23.4, 8.5, 0.4]} radius={0.09} position={[0, 4.25, 11.5]}>
        <NoiseMaterial kind="stucco" color="#e2ece9" repeat={[8, 3]} roughness={0.72} />
      </RBox>
      <RBox args={[0.4, 8.5, 22.4]} radius={0.09} position={[-11.5, 4.25, 0.5]}>
        <NoiseMaterial kind="stucco" color="#e2ece9" repeat={[8, 3]} roughness={0.72} />
      </RBox>
      <RBox args={[0.4, 8.5, 22.4]} radius={0.09} position={[11.5, 4.25, 0.5]}>
        <NoiseMaterial kind="stucco" color="#e2ece9" repeat={[8, 3]} roughness={0.72} />
      </RBox>

      {/* Lower red diner wainscoting & chrome chair-rail along back and side walls */}
      <RBox args={[22.8, 2.35, 0.14]} radius={0.08} position={[0, 1.175, -10.27]} castShadow={false}>
        <NoiseMaterial kind="wood" color="#991b1b" repeat={[8, 1]} roughness={0.56} />
      </RBox>
      <RBox args={[22.8, 0.16, 0.2]} radius={0.08} position={[0, 2.38, -10.24]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
      </RBox>
      {([-1, 1] as const).map((side) => (
        <React.Fragment key={`wain-${side}`}>
          <RBox args={[0.14, 2.35, 21.8]} radius={0.08} position={[side * 11.27, 1.175, 0.5]} castShadow={false}>
            <NoiseMaterial kind="wood" color="#991b1b" repeat={[8, 1]} roughness={0.56} />
          </RBox>
          <RBox args={[0.2, 0.16, 21.8]} radius={0.08} position={[side * 11.24, 2.38, 0.5]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
          </RBox>
        </React.Fragment>
      ))}

      {/* Cyan & Rose Neon Trim Bands running along walls */}
      {[3.85, 7.45].map((ty, idx) => (
        <React.Fragment key={ty}>
          <RBox args={[22.8, 0.18, 0.18]} radius={0.08} position={[0, ty, -10.24]} castShadow={false}>
            <meshStandardMaterial
              color={idx === 0 ? '#22d3ee' : '#f43f5e'}
              emissive={idx === 0 ? '#06b6d4' : '#e11d48'}
              emissiveIntensity={1.6}
            />
          </RBox>
          {([-1, 1] as const).map((side) => (
            <RBox
              key={side}
              args={[0.18, 0.18, 21.8]}
              radius={0.08}
              position={[side * 11.24, ty, 0.5]}
              castShadow={false}
            >
              <meshStandardMaterial
                color={idx === 0 ? '#22d3ee' : '#f43f5e'}
                emissive={idx === 0 ? '#06b6d4' : '#e11d48'}
                emissiveIntensity={1.6}
              />
            </RBox>
          ))}
        </React.Fragment>
      ))}

      {/* Back Wall Framed Menu Board */}
      <group position={[0, 5.55, -10.22]}>
        <RBox args={[5.76, 2.88, 0.18]} radius={0.08} position={[0, 0, -0.06]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.72} roughness={0.3} />
        </RBox>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[5.4, 2.55]} />
          <meshStandardMaterial
            map={menuTex}
            emissive="#fde047"
            emissiveMap={menuTex}
            emissiveIntensity={0.25}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Framed Neon "DINER" Sign */}
      <group position={[-6.8, 5.65, -10.22]}>
        <RBox args={[3.72, 1.56, 0.2]} radius={0.08} position={[0, 0, -0.08]}>
          <NoiseMaterial kind="metal" color="#111827" metalness={0.76} roughness={0.28} />
        </RBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[3.4, 1.28]} />
          <meshStandardMaterial
            map={dinerSignTex}
            emissive="#f43f5e"
            emissiveMap={dinerSignTex}
            emissiveIntensity={1.25}
          />
        </mesh>
      </group>

      {/* Framed Neon "OPEN" Sign */}
      <group position={[6.8, 5.65, -10.22]}>
        <RBox args={[3.42, 1.46, 0.2]} radius={0.08} position={[0, 0, -0.08]}>
          <NoiseMaterial kind="metal" color="#111827" metalness={0.76} roughness={0.28} />
        </RBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[3.1, 1.18]} />
          <meshStandardMaterial
            map={openSignTex}
            emissive="#22d3ee"
            emissiveMap={openSignTex}
            emissiveIntensity={1.25}
          />
        </mesh>
      </group>

      {/* Curved Service Counter (z = -6.2, rounded cylinder endcaps at x = ±5.6) */}
      <group position={[0, 0, -6.2]}>
        {/* Recessed dark floor kickplate */}
        <RBox args={[11.1, 0.22, 1.38]} radius={0.08} position={[0, 0.11, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.42} />
        </RBox>
        {/* Straight center counter body */}
        <RBox args={[11.2, 1.54, 1.5]} radius={0.12} position={[0, 0.99, 0]}>
          <NoiseMaterial kind="wood" color="#991b1b" repeat={[5, 1]} roughness={0.5} />
        </RBox>
        {/* Curved semi-cylindrical endcaps wrapping around both sides */}
        {([-5.6, 5.6] as const).map((ex) => (
          <group key={ex} position={[ex, 0, 0]}>
            <mesh position={[0, 0.109, 0]} receiveShadow castShadow>
              <cylinderGeometry args={[0.684, 0.684, 0.214, 20]} />
              <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.988, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.744, 0.744, 1.532, 20]} />
              <NoiseMaterial kind="wood" color="#991b1b" roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.758, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.952, 0.952, 0.092, 22]} />
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.816, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.918, 0.918, 0.212, 22]} />
              <NoiseMaterial kind="concrete" color="#f5f5f4" roughness={0.35} />
            </mesh>
          </group>
        ))}
        {/* Vertical chrome fluted ribs on front face */}
        {[-4.5, -3.0, -1.5, 0, 1.5, 3.0, 4.5].map((rx) => (
          <RBox key={rx} args={[0.09, 1.38, 0.08]} radius={0.08} position={[rx, 0.99, 0.76]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.88} roughness={0.2} />
          </RBox>
        ))}
        {/* Marble countertop & chrome bumper (top y = 1.93) */}
        <RBox args={[11.2, 0.22, 1.85]} radius={0.1} position={[0, 1.82, 0]}>
          <NoiseMaterial kind="concrete" color="#f5f5f4" repeat={[6, 1]} roughness={0.35} />
        </RBox>
        <RBox args={[11.2, 0.1, 1.92]} radius={0.08} position={[0, 1.76, 0]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
        </RBox>

        {/* Detailed Milkshake Machine (grounded on countertop y = 1.93) */}
        <group position={[-3.55, 1.93, -0.1]}>
          <RBox args={[0.78, 0.14, 0.68]} radius={0.08} position={[0, 0.07, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.85} roughness={0.24} />
          </RBox>
          <RBox args={[0.38, 0.98, 0.36]} radius={0.08} position={[0, 0.63, -0.14]}>
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.86} roughness={0.22} />
          </RBox>
          <RBox args={[0.52, 0.26, 0.56]} radius={0.08} position={[0, 1.05, 0.04]}>
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
          </RBox>
          <mesh position={[0, 0.72, 0.16]}>
            <cylinderGeometry args={[0.025, 0.025, 0.44, 8]} />
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Stainless milkshake cup on cradle */}
          <mesh position={[0, 0.4, 0.16]} castShadow>
            <cylinderGeometry args={[0.16, 0.11, 0.52, 14]} />
            <NoiseMaterial kind="metal" color="#f1f5f9" metalness={0.9} roughness={0.16} />
          </mesh>
          <mesh position={[0, 1.2, 0.04]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <NoiseMaterial kind="concrete" color="#dc2626" roughness={0.42} />
          </mesh>
        </group>

        {/* Detailed Coffee Machine with Twin Carafes (grounded on y = 1.93) */}
        <group position={[3.45, 1.93, -0.1]}>
          <RBox args={[1.18, 0.12, 0.8]} radius={0.08} position={[0, 0.06, 0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.76} roughness={0.3} />
          </RBox>
          <RBox args={[1.14, 0.96, 0.42]} radius={0.08} position={[0, 0.6, -0.18]}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.78} roughness={0.28} />
          </RBox>
          <RBox args={[1.12, 0.24, 0.74]} radius={0.08} position={[0, 0.96, 0.02]}>
            <NoiseMaterial kind="metal" color="#475569" metalness={0.8} roughness={0.26} />
          </RBox>
          {/* Tiny amber power indicator */}
          <mesh position={[0.42, 0.96, 0.4]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.6} />
          </mesh>
          {/* Twin glass carafes with dark coffee fill */}
          {([-0.28, 0.28] as const).map((cx) => (
            <group key={cx} position={[cx, 0.12, 0.16]}>
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry args={[0.17, 0.2, 0.44, 14]} />
                <meshStandardMaterial color="#f8fafc" transparent opacity={0.36} roughness={0.12} />
              </mesh>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.15, 0.18, 0.26, 12]} />
                <NoiseMaterial kind="concrete" color="#3b1d0c" roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.44, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 0.06, 12]} />
                <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.35} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Glass Pastry Dome with Donuts & Pie Wedges inside (grounded on y = 1.93) */}
        <group position={[0.95, 1.93, 0.05]}>
          <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.58, 0.62, 0.14, 20]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.82} roughness={0.24} />
          </mesh>
          {/* Frosted pastries sitting on plate */}
          {[
            [-0.2, 0.2, 0.14, '#f472b6'],
            [0.2, 0.2, 0.12, '#f59e0b'],
            [0, 0.2, -0.2, '#78350f'],
          ].map(([px, py, pz, col]) => (
            <mesh key={`${px}-${pz}`} position={[px as number, py as number, pz as number]}>
              <cylinderGeometry args={[0.16, 0.17, 0.12, 12]} />
              <NoiseMaterial kind="fabric" color={col as string} roughness={0.62} />
            </mesh>
          ))}
          {/* Translucent dome + finial knob */}
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.54, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#f8fafc"
              transparent
              opacity={0.35}
              roughness={0.1}
              metalness={0.1}
            />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>

        {/* Retro Cash Register (relocated to counter service end x = -4.5 to clear sightlines) */}
        <group position={[-4.5, 1.93, -0.05]}>
          <RBox args={[0.92, 0.22, 0.8]} radius={0.08} position={[0, 0.11, 0]}>
            <NoiseMaterial kind="metal" color="#0f766e" metalness={0.62} roughness={0.32} />
          </RBox>
          <RBox args={[0.84, 0.44, 0.56]} radius={0.08} position={[0, 0.42, -0.08]}>
            <NoiseMaterial kind="metal" color="#0d9488" metalness={0.62} roughness={0.3} />
          </RBox>
          <RBox args={[0.54, 0.24, 0.1]} radius={0.08} position={[0, 0.76, -0.2]}>
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.85} roughness={0.24} />
          </RBox>
          <RBox args={[0.68, 0.08, 0.18]} radius={0.08} position={[0, 0.28, 0.26]} rotation={[0.45, 0, 0]}>
            <NoiseMaterial kind="concrete" color="#f8fafc" roughness={0.45} />
          </RBox>
        </group>

        {/* Extra Countertop Condiment Pair & Napkin Holder (grounded on y = 1.93, napkin holder at x = 4.5) */}
        <CondimentBottle position={[-2.8, 1.93, 0.34]} color="#dc2626" />
        <CondimentBottle position={[-2.57, 1.93, 0.34]} color="#eab308" />
        <RBox args={[0.32, 0.42, 0.24]} radius={0.08} position={[4.5, 2.14, 0.34]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.82} roughness={0.25} />
        </RBox>
      </group>

      {/* Swivel Counter Stools at z = -4.2 */}
      {[-4.2, -2.1, 0, 2.1, 4.2].map((sx) => (
        <BarStool key={sx} position={[sx, 0, -4.2]} />
      ))}

      {/* Pendant Dome Lamps over Counter (anchored cleanly to ceiling y = 8.4) */}
      {[-3.4, 0, 3.4].map((lx) => (
        <group key={lx} position={[lx, 5.55, -5.8]}>
          {/* Ceiling canopy disc flush at y = 8.38 */}
          <mesh position={[0, 2.83, 0]}>
            <cylinderGeometry args={[0.24, 0.2, 0.08, 12]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.82} roughness={0.26} />
          </mesh>
          {/* Suspension rod spanning from canopy to dome top */}
          <mesh position={[0, 1.45, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.8, 8]} />
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Chrome finial collar */}
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 0.12, 12]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.52, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <NoiseMaterial kind="metal" color="#ef4444" metalness={0.45} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Red Vinyl Booths along Left & Right Walls (inner edges at x = ±7.3) */}
      <DinerBooth position={[-9.0, 0, -3.0]} side={-1} />
      <DinerBooth position={[-9.0, 0, 3.2]} side={-1} />
      <DinerBooth position={[9.0, 0, -3.0]} side={1} />
      <DinerBooth position={[9.0, 0, 3.2]} side={1} />

      {/* Glowing Arched Retro Jukebox (back-left corner, grounded on y = 0) */}
      {!hideDefaultJukebox && (
        <group position={[-9.1, 0, -8.3]} rotation={[0, 0.55, 0]}>
          <RBox args={[2.0, 2.7, 1.25]} radius={0.2} position={[0, 1.35, 0]}>
            <NoiseMaterial kind="wood" color="#7c2d12" roughness={0.48} />
          </RBox>
          {/* Rounded cathedral arch crown */}
          <mesh position={[0, 2.7, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[1.0, 1.0, 1.25, 20, 1, false, Math.PI / 2, Math.PI]} />
            <NoiseMaterial kind="wood" color="#7c2d12" roughness={0.48} />
          </mesh>
          {/* Glowing neon arch trim tube */}
          <mesh position={[0, 2.7, 0.62]}>
            <torusGeometry args={[0.92, 0.08, 10, 24, Math.PI]} />
            <meshStandardMaterial
              color="#fbcfe8"
              emissive="#f43f5e"
              emissiveIntensity={1.5 * pulse}
            />
          </mesh>
          {/* Glowing selection display window */}
          <RBox args={[1.54, 1.15, 0.14]} radius={0.12} position={[0, 2.28, 0.6]} castShadow={false}>
            <meshStandardMaterial
              color="#fbcfe8"
              emissive="#f43f5e"
              emissiveIntensity={1.2 * pulse}
            />
          </RBox>
          {/* Glowing cyan speaker grille panel + chrome louvers */}
          <RBox args={[1.5, 1.12, 0.12]} radius={0.1} position={[0, 0.96, 0.6]} castShadow={false}>
            <meshStandardMaterial
              color="#cffafe"
              emissive="#06b6d4"
              emissiveIntensity={1.15 * pulse}
            />
          </RBox>
          {[0.66, 0.96, 1.26].map((gy) => (
            <RBox key={gy} args={[1.52, 0.07, 0.16]} radius={0.08} position={[0, gy, 0.63]} castShadow={false}>
              <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.86} roughness={0.2} />
            </RBox>
          ))}
        </group>
      )}

      {/* Vintage Framed Wall Art with CanvasTexture Posters along Side Walls */}
      {([-1, 1] as const).map((side) =>
        [-3.0, 3.2].map((az, i) => (
          <group
            key={`${side}-${az}`}
            position={[side * 11.22, 5.45, az]}
            rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <RBox args={[2.32, 1.78, 0.16]} radius={0.08}>
              <NoiseMaterial kind="metal" color="#334155" metalness={0.62} roughness={0.32} />
            </RBox>
            <mesh position={[0, 0, 0.09]}>
              <planeGeometry args={[2.0, 1.5]} />
              <meshStandardMaterial
                map={i === 0 ? posterBurgersTex : posterShakesTex}
                roughness={0.48}
                metalness={0.04}
              />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
};
