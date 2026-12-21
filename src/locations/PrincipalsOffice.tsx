import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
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

function makeNameplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#3b2412';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 108);
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 34px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PRINCIPAL VANCE', 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeDiplomaTexture(title: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fef9ee';
  ctx.fillRect(0, 0, 384, 256);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 356, 228);
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 336, 208);
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 22px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 192, 86);
  ctx.fillStyle = '#475569';
  ctx.font = 'italic 16px "Georgia", serif';
  ctx.fillText('Oakwood Academy Board of Regents', 192, 130);
  // Gold seal
  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.arc(192, 184, 22, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fef9ee';
  ctx.beginPath();
  ctx.arc(256, 256, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Hour tick marks
  ctx.translate(256, 256);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-5, -220, 10, i % 3 === 0 ? 34 : 20);
    ctx.restore();
  }
  // Hour hand (~10 o'clock)
  ctx.save();
  ctx.rotate((-Math.PI / 3) * 1.0);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-8, -120, 16, 132);
  ctx.restore();
  // Minute hand (~10 past)
  ctx.save();
  ctx.rotate((Math.PI / 3) * 1.0);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-6, -180, 12, 194);
  ctx.restore();
  // Center pin
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const BOOK_COLORS = ['#7f1d1d', '#1e3a8a', '#14532d', '#78350f', '#581c87', '#334155', '#9a3412'];

const Bookshelf: React.FC<{position: [number, number, number]; rotation?: [number, number, number]}> = ({
  position,
  rotation,
}) => (
  <group position={position} rotation={rotation}>
    {/* Hollow recessed bookcase: back panel, side panels, top crown, bottom plinth */}
    <RBox args={[3.6, 5.8, 0.14]} radius={0.05} position={[0, 2.9, -0.39]}>
      <NoiseMaterial kind="wood" color="#3e200d" repeat={[2, 3]} roughness={0.65} />
    </RBox>
    {([-1.71, 1.71] as const).map((sx) => (
      <RBox key={sx} args={[0.18, 5.8, 0.92]} radius={0.06} position={[sx, 2.9, 0]}>
        <NoiseMaterial kind="wood" color="#5c3317" repeat={[1, 3]} roughness={0.62} />
      </RBox>
    ))}
    {/* Top crown & bottom plinth */}
    <RBox args={[3.72, 0.24, 1.0]} radius={0.07} position={[0, 5.78, 0.02]}>
      <NoiseMaterial kind="wood" color="#4a2810" repeat={[2, 1]} roughness={0.58} />
    </RBox>
    <RBox args={[3.6, 0.56, 0.92]} radius={0.06} position={[0, 0.28, 0]}>
      <NoiseMaterial kind="wood" color="#4a2810" repeat={[2, 1]} roughness={0.6} />
    </RBox>
    {/* Shelves + rounded book rows sitting inside cavity */}
    {[0.95, 2.05, 3.15, 4.25].map((sy, rowIdx) => (
      <group key={sy} position={[0, sy, 0]}>
        <RBox args={[3.32, 0.14, 0.82]} radius={0.04} position={[0, -0.35, 0.02]}>
          <NoiseMaterial kind="wood" color="#4a2810" repeat={[2, 1]} roughness={0.6} />
        </RBox>
        {Array.from({length: 10}).map((_, bi) => {
          const x = -1.4 + bi * 0.31;
          const h = 0.56 + ((rowIdx * 3 + bi * 5) % 4) * 0.06;
          return (
            <RBox
              key={bi}
              args={[0.24, h, 0.56]}
              radius={0.04}
              position={[x, -0.28 + h / 2, 0.08]}
            >
              <NoiseMaterial
                kind="fabric"
                color={BOOK_COLORS[(rowIdx * 2 + bi) % BOOK_COLORS.length]}
                roughness={0.82}
              />
            </RBox>
          );
        })}
      </group>
    ))}
  </group>
);

const GuestChair: React.FC<{position: [number, number, number]; rotation?: [number, number, number]}> = ({
  position,
  rotation,
}) => (
  <group position={position} rotation={rotation}>
    {/* Seat */}
    <RBox args={[1.45, 0.24, 1.35]} radius={0.09} position={[0, 0.98, 0]}>
      <NoiseMaterial kind="fabric" color="#6b1d2b" roughness={0.78} />
    </RBox>
    {/* Backrest */}
    <RBox args={[1.45, 1.35, 0.24]} radius={0.09} position={[0, 1.68, 0.56]}>
      <NoiseMaterial kind="fabric" color="#6b1d2b" roughness={0.78} />
    </RBox>
    {/* Arms */}
    {([-0.68, 0.68] as const).map((ax) => (
      <RBox key={ax} args={[0.18, 0.22, 1.25]} radius={0.06} position={[ax, 1.36, 0]}>
        <NoiseMaterial kind="wood" color="#4a2810" roughness={0.55} />
      </RBox>
    ))}
    {/* Four wooden legs */}
    {([-0.55, 0.55] as const).map((lx) =>
      ([-0.48, 0.48] as const).map((lz) => (
        <RBox key={`${lx}-${lz}`} args={[0.16, 0.92, 0.16]} radius={0.05} position={[lx, 0.46, lz]}>
          <NoiseMaterial kind="wood" color="#3f210d" roughness={0.55} />
        </RBox>
      )),
    )}
  </group>
);

export interface PrincipalsOfficeProps {
  /** Dim lighting for tense late-evening confrontation */
  dimmed?: boolean;
}

/**
 * Warm wood-paneled Principal's Office (`src/locations/PrincipalsOffice.tsx`).
 * Classic authority-vs-MC confrontation stage with executive desk, bookshelves,
 * framed diplomas, blinds-framed daylight window, and generous clear sightlines.
 */
export const PrincipalsOffice: React.FC<PrincipalsOfficeProps> = ({dimmed = false}) => {
  const nameplateTex = useMemo(() => makeNameplateTexture(), []);
  const diplomaTexA = useMemo(() => makeDiplomaTexture('DISTINGUISHED HONOR'), []);
  const diplomaTexB = useMemo(() => makeDiplomaTexture('MASTER OF EDUCATION'), []);
  const clockTex = useMemo(() => makeClockTexture(), []);

  useEffect(() => () => nameplateTex.dispose(), [nameplateTex]);
  useEffect(() => () => diplomaTexA.dispose(), [diplomaTexA]);
  useEffect(() => () => diplomaTexB.dispose(), [diplomaTexB]);
  useEffect(() => () => clockTex.dispose(), [clockTex]);

  return (
    <group>
      <RobloxSkybox mode={dimmed ? 'sunset' : 'day'} />
      <ambientLight intensity={dimmed ? 0.34 : 0.52} color="#fff1dc" />
      <hemisphereLight args={['#fff4de', '#3d2817', 0.5]} />
      <directionalLight
        position={[11, 8, -2]}
        intensity={dimmed ? 0.7 : 1.15}
        color={dimmed ? '#fdba74' : '#fff7e6'}
        castShadow
      />
      {/* Warm banker desk lamp practical */}
      <pointLight position={[-1.9, 2.8, -4.4]} intensity={dimmed ? 16 : 12} distance={10} color="#fde68a" />
      {/* Ceiling chandelier fill */}
      <pointLight position={[0, 7.2, -1.5]} intensity={dimmed ? 16 : 24} distance={24} color="#fef3c7" />

      {/* Warm Hardwood Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} receiveShadow>
        <planeGeometry args={[20.4, 20.6]} />
        <NoiseMaterial kind="wood" color="#7c4f2b" repeat={[8, 8]} bumpScale={0.05} roughness={0.62} />
      </mesh>
      {/* Plush Persian-style Rug (max top y = 0.016 <= 0.018, staggered to avoid z-fighting) */}
      <RBox args={[11.2, 0.02, 8.6]} radius={0.008} position={[0, 0.0, -1.0]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#6b1515" repeat={[4, 3]} roughness={0.92} />
      </RBox>
      <RBox args={[10.1, 0.026, 7.5]} radius={0.008} position={[0, 0.0, -1.0]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#b45309" repeat={[4, 3]} roughness={0.88} />
      </RBox>
      <RBox args={[9.4, 0.032, 6.8]} radius={0.008} position={[0, 0.0, -1.0]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#991b1b" repeat={[4, 3]} roughness={0.92} />
      </RBox>

      {/* Ceiling & Crown Coffered Beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.4, 0.5]}>
        <planeGeometry args={[20.4, 20.6]} />
        <NoiseMaterial kind="stucco" color="#efe7d8" repeat={[6, 6]} />
      </mesh>
      {[-5.5, -0.5, 4.5].map((bz) => (
        <RBox key={bz} args={[20.0, 0.42, 0.48]} radius={0.08} position={[0, 8.18, bz]}>
          <NoiseMaterial kind="wood" color="#4a2810" repeat={[6, 1]} roughness={0.6} />
        </RBox>
      ))}
      {/* Brass Ceiling Chandelier / Pendant Fixture motivating the center pointLight */}
      <group position={[0, 8.4, -1.5]}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.45, 0.48, 0.12, 16]} />
          <NoiseMaterial kind="metal" color="#b45309" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.9, 10]} />
          <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.8} roughness={0.26} />
        </mesh>
        <mesh position={[0, -1.05, 0]}>
          <cylinderGeometry args={[0.48, 0.88, 0.34, 18]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fde68a"
            emissiveIntensity={dimmed ? 0.55 : 0.72}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Back Wall + Wainscoting & Chair Rail (z = -9.5) */}
      <RBox args={[20.4, 8.5, 0.4]} radius={0.09} position={[0, 4.25, -9.5]}>
        <NoiseMaterial kind="stucco" color="#d9c9b2" repeat={[6, 3]} roughness={0.85} />
      </RBox>
      <RBox args={[20.2, 3.2, 0.52]} radius={0.08} position={[0, 1.6, -9.4]}>
        <NoiseMaterial kind="wood" color="#522c14" repeat={[8, 2]} roughness={0.6} />
      </RBox>
      <RBox args={[20.2, 0.16, 0.62]} radius={0.06} position={[0, 3.22, -9.38]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.55} />
      </RBox>
      {/* Front Wall (z = +10.5) */}
      <RBox args={[20.4, 8.5, 0.4]} radius={0.09} position={[0, 4.25, 10.5]}>
        <NoiseMaterial kind="stucco" color="#d9c9b2" repeat={[6, 3]} roughness={0.85} />
      </RBox>
      <RBox args={[20.2, 3.2, 0.52]} radius={0.08} position={[0, 1.6, 10.4]}>
        <NoiseMaterial kind="wood" color="#522c14" repeat={[8, 2]} roughness={0.6} />
      </RBox>
      <RBox args={[20.2, 0.16, 0.62]} radius={0.06} position={[0, 3.22, 10.38]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.55} />
      </RBox>

      {/* Left Wall (x = -10.0) */}
      <RBox args={[0.4, 8.5, 20.6]} radius={0.09} position={[-10.0, 4.25, 0.5]}>
        <NoiseMaterial kind="stucco" color="#d9c9b2" repeat={[6, 3]} roughness={0.85} />
      </RBox>
      <RBox args={[0.52, 3.2, 20.4]} radius={0.08} position={[-9.9, 1.6, 0.5]}>
        <NoiseMaterial kind="wood" color="#522c14" repeat={[8, 2]} roughness={0.6} />
      </RBox>
      <RBox args={[0.62, 0.16, 20.4]} radius={0.06} position={[-9.88, 3.22, 0.5]}>
        <NoiseMaterial kind="wood" color="#3e200d" repeat={[8, 1]} roughness={0.55} />
      </RBox>

      {/* Right Wall with Wide Daylight Window & Blinds (x = +10.0, opening z in [-4.5, 1.9], center z=-1.3, width=6.4) */}
      <RBox args={[0.4, 8.5, 5.4]} radius={0.09} position={[10.0, 4.25, -7.2]}>
        <NoiseMaterial kind="stucco" color="#d9c9b2" repeat={[2, 3]} roughness={0.85} />
      </RBox>
      <RBox args={[0.4, 8.5, 8.6]} radius={0.09} position={[10.0, 4.25, 6.2]}>
        <NoiseMaterial kind="stucco" color="#d9c9b2" repeat={[3, 3]} roughness={0.85} />
      </RBox>
      <RBox args={[0.42, 2.25, 6.5]} radius={0.08} position={[10.0, 1.12, -1.3]}>
        <NoiseMaterial kind="wood" color="#522c14" repeat={[4, 1]} roughness={0.6} />
      </RBox>
      <RBox args={[0.42, 1.65, 6.5]} radius={0.08} position={[10.0, 7.62, -1.3]}>
        <NoiseMaterial kind="stucco" color="#d9c9b2" repeat={[3, 1]} roughness={0.85} />
      </RBox>
      {/* Window frame, sill, mullions, side drapes & blinds */}
      <group position={[9.88, 4.55, -1.3]}>
        {/* Sill & top header */}
        <RBox args={[0.36, 0.16, 6.8]} radius={0.05} position={[-0.04, -2.35, 0]}>
          <NoiseMaterial kind="wood" color="#4a2810" roughness={0.55} />
        </RBox>
        <RBox args={[0.32, 0.18, 6.7]} radius={0.05} position={[-0.02, 2.28, 0]}>
          <NoiseMaterial kind="wood" color="#4a2810" roughness={0.55} />
        </RBox>
        {/* Left/Right jambs & center vertical mullion */}
        {([-3.18, 0, 3.18] as const).map((mz) => (
          <RBox key={mz} args={[0.24, 4.68, 0.18]} radius={0.05} position={[0, -0.04, mz]}>
            <NoiseMaterial kind="wood" color="#4a2810" roughness={0.55} />
          </RBox>
        ))}
        {/* Tilted Venetian blind slats */}
        {[2.05, 1.75, 1.45, 1.15, 0.85, 0.55, 0.25].map((by, i) => (
          <RBox key={i} args={[0.08, 0.12, 6.18]} radius={0.025} position={[-0.08, by, 0]} rotation={[0, 0, 0.2]}>
            <NoiseMaterial kind="wood" color="#f5efe4" roughness={0.65} />
          </RBox>
        ))}
        {/* Vertical blind cords */}
        {([-1.8, 1.8] as const).map((cz) => (
          <mesh key={cz} position={[-0.1, 1.15, cz]}>
            <cylinderGeometry args={[0.015, 0.015, 2.1, 6]} />
            <NoiseMaterial kind="fabric" color="#e2e8f0" roughness={0.9} />
          </mesh>
        ))}
        {/* Soft burgundy side curtain panels framing the window */}
        {([-3.15, 3.15] as const).map((dz) => (
          <RBox key={dz} args={[0.22, 4.72, 0.62]} radius={0.08} position={[-0.22, -0.02, dz]}>
            <NoiseMaterial kind="fabric" color="#6b1d2b" repeat={[1, 3]} roughness={0.86} />
          </RBox>
        ))}
      </group>

      {/* Big Executive Desk (center back z = -4.3, x in [-2.95, 2.95], z in [-5.48, -3.12]) */}
      <group position={[0, 0, -4.3]}>
        {/* Desktop surface */}
        <RBox args={[5.9, 0.22, 2.35]} radius={0.08} position={[0, 1.82, 0]}>
          <NoiseMaterial kind="wood" color="#4a2410" repeat={[3, 1]} roughness={0.42} />
        </RBox>
        {/* Front modesty panel with carved frame */}
        <RBox args={[5.4, 1.68, 0.22]} radius={0.07} position={[0, 0.88, 0.82]}>
          <NoiseMaterial kind="wood" color="#3c1d0d" repeat={[3, 1]} roughness={0.55} />
        </RBox>
        {/* Side drawer pedestals with brass drawer pulls */}
        {([-2.05, 2.05] as const).map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <RBox args={[1.38, 1.72, 1.98]} radius={0.08} position={[0, 0.86, 0]}>
              <NoiseMaterial kind="wood" color="#522a13" repeat={[1, 1]} roughness={0.52} />
            </RBox>
            {[0.48, 0.98, 1.42].map((dy) => (
              <RBox key={dy} args={[0.38, 0.08, 0.08]} radius={0.025} position={[0, dy, -1.01]}>
                <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.82} roughness={0.26} />
              </RBox>
            ))}
          </group>
        ))}
        {/* Brass Nameplate facing room */}
        <RBox args={[1.35, 0.38, 0.22]} radius={0.05} position={[0, 2.1, 0.88]} rotation={[-0.25, 0, 0]}>
          <NoiseMaterial kind="metal" color="#b45309" metalness={0.78} roughness={0.28} />
        </RBox>
        <mesh position={[0, 2.11, 1.0]} rotation={[-0.25, 0, 0]}>
          <planeGeometry args={[1.22, 0.28]} />
          <meshStandardMaterial map={nameplateTex} roughness={0.35} />
        </mesh>
        {/* Banker desk lamp grounded at desk top y=1.93 */}
        <group position={[-1.95, 1.93, 0.1]}>
          <RBox args={[0.45, 0.12, 0.38]} radius={0.04} position={[0, 0.06, 0]}>
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.8} roughness={0.25} />
          </RBox>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.72, 8]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.8} roughness={0.25} />
          </mesh>
          <RBox args={[0.65, 0.24, 0.36]} radius={0.08} position={[0, 0.78, 0.05]}>
            <meshStandardMaterial color="#15803d" emissive="#22c55e" emissiveIntensity={0.65} roughness={0.28} />
          </RBox>
        </group>
        {/* Desktop monitor grounded at desk top y=1.93 with stand neck */}
        <group position={[1.55, 1.93, -0.35]} rotation={[0, -0.35, 0]}>
          <RBox args={[0.55, 0.1, 0.42]} radius={0.04} position={[0, 0.05, 0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.35} />
          </RBox>
          <RBox args={[0.14, 0.3, 0.1]} radius={0.03} position={[0, 0.22, -0.04]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.35} />
          </RBox>
          <RBox args={[1.45, 0.92, 0.12]} radius={0.05} position={[0, 0.72, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.38} />
          </RBox>
          <mesh position={[0, 0.72, 0.07]}>
            <planeGeometry args={[1.32, 0.78]} />
            <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.32} roughness={0.2} />
          </mesh>
        </group>
        {/* Stacked folders & papers + coffee mug with handle */}
        <RBox args={[0.92, 0.1, 0.72]} radius={0.03} position={[-0.75, 1.98, 0.12]} rotation={[0, 0.12, 0]}>
          <NoiseMaterial kind="fabric" color="#fef3c7" roughness={0.88} />
        </RBox>
        <RBox args={[0.88, 0.08, 0.68]} radius={0.03} position={[-0.72, 2.07, 0.1]} rotation={[0, -0.06, 0]}>
          <NoiseMaterial kind="fabric" color="#ffffff" roughness={0.88} />
        </RBox>
        <group position={[0.68, 1.93, 0.42]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.14, 0.13, 0.32, 12]} />
            <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.42} />
          </mesh>
          <mesh position={[0.14, 0.16, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.075, 0.022, 8, 14, Math.PI]} />
            <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.42} />
          </mesh>
        </group>
      </group>

      {/* Leather Executive Chair tucked back behind desk (z = -8.1) */}
      <group position={[0, 0, -8.1]}>
        <RBox args={[1.65, 0.28, 1.55]} radius={0.1} position={[0, 1.15, 0]}>
          <NoiseMaterial kind="fabric" color="#2b1b12" roughness={0.62} />
        </RBox>
        <RBox args={[1.6, 2.15, 0.28]} radius={0.1} position={[0, 2.28, -0.62]}>
          <NoiseMaterial kind="fabric" color="#2b1b12" roughness={0.62} />
        </RBox>
        {/* Armrests */}
        {([-0.78, 0.78] as const).map((ax) => (
          <group key={ax}>
            <RBox args={[0.18, 0.16, 1.18]} radius={0.05} position={[ax, 1.62, -0.02]}>
              <NoiseMaterial kind="fabric" color="#2b1b12" roughness={0.62} />
            </RBox>
            <RBox args={[0.12, 0.38, 0.14]} radius={0.04} position={[ax, 1.38, 0.05]}>
              <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.3} />
            </RBox>
          </group>
        ))}
        {/* Center pedestal & 5-star wheel base */}
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 1.0, 10]} />
          <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
            <RBox args={[0.14, 0.1, 0.85]} radius={0.03} position={[0, 0.14, 0.4]}>
              <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.3} />
            </RBox>
            <mesh position={[0, 0.06, 0.78]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Twin Guest Chairs placed wide to keep center confrontation clear */}
      <GuestChair position={[-4.5, 0, -2.9]} rotation={[0, 0.35, 0]} />
      <GuestChair position={[4.5, 0, -2.9]} rotation={[0, -0.35, 0]} />

      {/* Tall Recessed Bookshelves snugly along Left Wall */}
      <Bookshelf position={[-9.15, 0, -4.6]} rotation={[0, Math.PI / 2, 0]} />
      <Bookshelf position={[-9.15, 0, 2.8]} rotation={[0, Math.PI / 2, 0]} />

      {/* Filing Cabinet & Corner Plant along Right Wall */}
      <group position={[8.65, 0, -7.2]}>
        <RBox args={[1.65, 3.6, 1.45]} radius={0.09} position={[0, 1.8, 0]}>
          <NoiseMaterial kind="metal" color="#475569" metalness={0.58} roughness={0.38} />
        </RBox>
        {[0.8, 1.75, 2.7].map((dy) => (
          <group key={dy} position={[0, dy, 0.72]}>
            <RBox args={[1.38, 0.68, 0.1]} radius={0.03}>
              <NoiseMaterial kind="metal" color="#64748b" metalness={0.68} roughness={0.3} />
            </RBox>
            <RBox args={[0.42, 0.08, 0.08]} radius={0.02} position={[0, 0.08, 0.07]}>
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.82} roughness={0.25} />
            </RBox>
            <RBox args={[0.32, 0.12, 0.04]} radius={0.015} position={[0, 0.22, 0.06]}>
              <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.7} />
            </RBox>
          </group>
        ))}
      </group>
      <group position={[8.5, 0, 3.8]}>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.62, 0.45, 1.3, 14]} />
          <NoiseMaterial kind="stucco" color="#b45309" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <cylinderGeometry args={[0.68, 0.62, 0.14, 14]} />
          <NoiseMaterial kind="stucco" color="#92400e" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.31, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 12]} />
          <NoiseMaterial kind="fabric" color="#3e2723" roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.08, 0]}>
          <icosahedronGeometry args={[0.88, 2]} />
          <NoiseMaterial kind="foliage" color="#166534" roughness={0.85} />
        </mesh>
        <mesh position={[-0.45, 1.85, 0.32]}>
          <icosahedronGeometry args={[0.48, 2]} />
          <NoiseMaterial kind="foliage" color="#15803d" roughness={0.85} />
        </mesh>
        <mesh position={[0.42, 1.92, -0.28]}>
          <icosahedronGeometry args={[0.52, 2]} />
          <NoiseMaterial kind="foliage" color="#14532d" roughness={0.85} />
        </mesh>
      </group>

      {/* Framed Diplomas & Wall Clock on Back Wall */}
      <group position={[-4.2, 5.1, -9.24]}>
        <RBox args={[2.35, 1.65, 0.18]} radius={0.06}>
          <NoiseMaterial kind="wood" color="#3e200d" roughness={0.5} />
        </RBox>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[2.0, 1.32]} />
          <meshStandardMaterial map={diplomaTexA} roughness={0.6} />
        </mesh>
      </group>
      <group position={[4.2, 5.1, -9.24]}>
        <RBox args={[2.35, 1.65, 0.18]} radius={0.06}>
          <NoiseMaterial kind="wood" color="#3e200d" roughness={0.5} />
        </RBox>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[2.0, 1.32]} />
          <meshStandardMaterial map={diplomaTexB} roughness={0.6} />
        </mesh>
      </group>
      {/* Wall Clock centered high with CanvasTexture clock face */}
      <group position={[0, 5.8, -9.24]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.88, 0.88, 0.22, 24]} />
          <NoiseMaterial kind="metal" color="#b45309" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.74, 0.74, 0.04, 24]} />
          <meshStandardMaterial map={clockTex} roughness={0.5} />
        </mesh>
      </group>

      {/* Standing Ceremonial Flags flanking desk with golden finials */}
      {([-5.6, 5.6] as const).map((fx, idx) => (
        <group key={fx} position={[fx, 0, -8.2]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.42, 0.48, 0.24, 14]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.8} roughness={0.26} />
          </mesh>
          <mesh position={[0, 2.75, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 5.3, 10]} />
            <NoiseMaterial kind="wood" color="#78350f" roughness={0.5} />
          </mesh>
          <mesh position={[0, 5.48, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.22} />
          </mesh>
          <RBox args={[0.88, 2.65, 0.18]} radius={0.07} position={[idx === 0 ? 0.35 : -0.35, 3.85, 0.08]}>
            <NoiseMaterial kind="fabric" color={idx === 0 ? '#1e3a8a' : '#991b1b'} roughness={0.86} />
          </RBox>
        </group>
      ))}
    </group>
  );
};
