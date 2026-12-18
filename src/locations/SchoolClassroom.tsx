import React, {useMemo} from 'react';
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
  radius = 0.08,
  segments = 3,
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

function makeChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep slate-green chalkboard gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#1f3f36');
  grad.addColorStop(0.5, '#19352d');
  grad.addColorStop(1, '#142c26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle chalk dust smudge clouds (adds realism for zero render cost)
  for (let i = 0; i < 18; i++) {
    const x = 90 + ((i * 197) % 860);
    const y = 70 + ((i * 113) % 360);
    const rad = 60 + ((i * 31) % 90);
    const cloud = ctx.createRadialGradient(x, y, 4, x, y, rad);
    cloud.addColorStop(0, 'rgba(235, 245, 240, 0.055)');
    cloud.addColorStop(1, 'rgba(235, 245, 240, 0)');
    ctx.fillStyle = cloud;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Faint horizontal ruling lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 2;
  for (let y = 130; y < 460; y += 54) {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(976, y);
    ctx.stroke();
  }

  // Chalk header + double underline
  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.font = '700 44px "Comic Sans MS", "Segoe Print", "Segoe UI", sans-serif';
  ctx.fillText('PERIOD 1  •  HISTORY', 62, 92);

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(60, 110);
  ctx.lineTo(528, 108);
  ctx.stroke();

  // Chalk notes (left column)
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  ctx.font = '600 31px "Segoe Print", "Comic Sans MS", Arial, sans-serif';
  ctx.fillText('→ Ch. 4: The Big Heist', 70, 184);
  ctx.fillText('→ Group Notes (Pairs)', 70, 246);
  ctx.fillStyle = 'rgba(134, 239, 172, 0.9)';
  ctx.fillText('★ QUIZ: FRIDAY!', 70, 314);

  // Hand-drawn chalk circle around "FRIDAY!"
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(298, 304, 86, 30, -0.04, 0, Math.PI * 2);
  ctx.stroke();

  // Chalk timeline sketch (right side)
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(610, 250);
  ctx.lineTo(935, 250);
  ctx.stroke();
  [650, 770, 890].forEach((tx, idx) => {
    ctx.fillStyle = idx === 2 ? '#facc15' : '#93c5fd';
    ctx.beginPath();
    ctx.arc(tx, 250, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
    ctx.font = '600 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText(['1920', '1965', 'NOW'][idx], tx - 24, 294);
  });

  // Top-right chalk box label
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(615, 76, 320, 88);
  ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
  ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('NO PHONES', 698, 116);
  ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
  ctx.font = '500 20px "Segoe UI", Arial, sans-serif';
  ctx.fillText('IN CLASS — PLEASE', 672, 146);

  // Bottom-right pinned yellow sticky note
  ctx.save();
  ctx.translate(815, 360);
  ctx.rotate(0.06);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 0, 132, 108);
  ctx.fillStyle = '#854d0e';
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('TURN IN', 26, 46);
  ctx.fillText('BY 3 PM!', 24, 74);
  ctx.restore();

  // Inner edge shadow vignette around board perimeter
  const borderV = ctx.createRadialGradient(512, 256, 260, 512, 256, 620);
  borderV.addColorStop(0, 'rgba(0,0,0,0)');
  borderV.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = borderV;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePosterTexture(bg: string, accent: string, title: string, sub: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 220, 348);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(128, 145, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 30px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 268);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.font = '600 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText(sub, 128, 304);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fefce8';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? 84 : 96;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }
  // Hour & minute hands (10:10 aesthetic)
  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(84, 96);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 86);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const ClassroomPlant: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    {/* Soft rounded ceramic planter */}
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.52, 0.38, 1.1, 14]} />
      <NoiseMaterial kind="stucco" color="#c26d4f" repeat={[2, 2]} roughness={0.65} />
    </mesh>
    <mesh position={[0, 1.12, 0]}>
      <cylinderGeometry args={[0.56, 0.56, 0.14, 14]} />
      <NoiseMaterial kind="stucco" color="#a8573d" repeat={[2, 1]} roughness={0.65} />
    </mesh>
    {/* Lush rounded foliage spheres */}
    <mesh position={[0, 1.75, 0]} castShadow>
      <sphereGeometry args={[0.56, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#2e6f40" repeat={[2, 2]} roughness={0.85} />
    </mesh>
    <mesh position={[-0.36, 1.52, 0.22]} castShadow>
      <sphereGeometry args={[0.38, 10, 8]} />
      <NoiseMaterial kind="foliage" color="#3f8f54" repeat={[2, 2]} roughness={0.85} />
    </mesh>
    <mesh position={[0.34, 1.58, -0.18]} castShadow>
      <sphereGeometry args={[0.4, 10, 8]} />
      <NoiseMaterial kind="foliage" color="#275c35" repeat={[2, 2]} roughness={0.85} />
    </mesh>
  </group>
);

const StudentDesk: React.FC<{
  position: [number, number, number];
  withBooks?: boolean;
}> = ({position, withBooks = true}) => (
  <group position={position}>
    {/* Rounded wood desk top */}
    <RBox args={[2.22, 0.16, 1.48]} radius={0.07} position={[0, 1.72, 0]}>
      <NoiseMaterial kind="wood" color="#c9935e" repeat={[2, 1]} bumpScale={0.08} roughness={0.65} />
    </RBox>
    {/* Under-desk rounded book cubby */}
    <RBox args={[1.9, 0.28, 1.15]} radius={0.05} position={[0, 1.48, 0]}>
      <NoiseMaterial kind="metal" color="#475569" repeat={[1, 1]} metalness={0.45} roughness={0.5} />
    </RBox>
    {/* Desk legs with rounded foot caps */}
    {[
      [-0.92, 0.85, -0.58],
      [0.92, 0.85, -0.58],
      [-0.92, 0.85, 0.58],
      [0.92, 0.85, 0.58],
    ].map((lp, i) => (
      <mesh key={i} position={lp as [number, number, number]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 1.7, 10]} />
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 2]} metalness={0.55} roughness={0.42} />
      </mesh>
    ))}
    {/* Soft rounded chair behind desk (+Z side) */}
    <group position={[0, 0, 1.05]}>
      <RBox args={[1.28, 0.15, 1.18]} radius={0.07} position={[0, 1.02, 0]}>
        <NoiseMaterial kind="wood" color="#2d63b8" repeat={[1, 1]} roughness={0.55} />
      </RBox>
      <RBox args={[1.28, 1.12, 0.15]} radius={0.07} position={[0, 1.62, 0.52]}>
        <NoiseMaterial kind="wood" color="#2d63b8" repeat={[1, 1]} roughness={0.55} />
      </RBox>
      {[
        [-0.5, 0.5, -0.45],
        [0.5, 0.5, -0.45],
        [-0.5, 0.5, 0.45],
        [0.5, 0.5, 0.45],
      ].map((cp, i) => (
        <mesh key={i} position={cp as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 1.0, 10]} />
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.55} />
        </mesh>
      ))}
    </group>
    {/* Rounded notebook & pencil on desk */}
    {withBooks && (
      <group>
        <RBox args={[0.76, 0.09, 0.96]} radius={0.035} position={[-0.3, 1.84, 0.05]} rotation={[0, 0.12, 0]}>
          <NoiseMaterial kind="fabric" color="#d94848" repeat={[1, 1]} roughness={0.7} />
        </RBox>
        <mesh position={[0.42, 1.83, -0.05]} rotation={[0, 0.35, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.55, 8]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      </group>
    )}
  </group>
);

const ClassroomBookshelf: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[3.2, 4.4, 0.9]} radius={0.09} position={[0, 2.2, 0]}>
      <NoiseMaterial kind="wood" color="#7c4a26" repeat={[2, 3]} bumpScale={0.1} />
    </RBox>
    {[1.1, 2.2, 3.3].map((y, idx) => (
      <group key={idx} position={[0, y, 0.25]}>
        <RBox args={[0.35, 0.65, 0.5]} radius={0.05} position={[-0.95, 0.34, 0.1]}>
          <NoiseMaterial kind="fabric" color="#dc2626" repeat={[1, 1]} />
        </RBox>
        <RBox args={[0.3, 0.6, 0.5]} radius={0.05} position={[-0.55, 0.32, 0.1]}>
          <NoiseMaterial kind="fabric" color="#2563eb" repeat={[1, 1]} />
        </RBox>
        <RBox args={[0.38, 0.7, 0.5]} radius={0.05} position={[-0.12, 0.36, 0.1]}>
          <NoiseMaterial kind="fabric" color="#16a34a" repeat={[1, 1]} />
        </RBox>
        <RBox args={[0.32, 0.58, 0.5]} radius={0.05} position={[0.45, 0.31, 0.1]}>
          <NoiseMaterial kind="fabric" color="#eab308" repeat={[1, 1]} />
        </RBox>
      </group>
    ))}
  </group>
);

export interface SchoolClassroomProps {
  /** Subtle suspenseful dimming during doorway reveal */
  dimmed?: boolean;
}

/**
 * Rich, rounded Roblox High School Classroom with slate-green chalkboard,
 * warm oak wainscoting, analog wall clock, framed posters, potted plants,
 * soft rounded student desks, bookshelves, and an open doorway corridor.
 */
export const SchoolClassroom: React.FC<SchoolClassroomProps> = ({dimmed = false}) => {
  const boardTex = useMemo(() => makeChalkboardTexture(), []);
  const clockTex = useMemo(() => makeClockTexture(), []);
  const posterLeft = useMemo(
    () => makePosterTexture('#1e3a5f', '#f59e0b', 'THINK', 'BEFORE YOU TEXT'),
    [],
  );
  const posterRight = useMemo(
    () => makePosterTexture('#3b2f4a', '#34d399', 'EXPLORE', 'WORLD HISTORY'),
    [],
  );

  return (
    <group>
      <RobloxSkybox mode="day" />

      {/* Warm balanced classroom lighting */}
      <ambientLight intensity={dimmed ? 0.34 : 0.52} color="#dce6f2" />
      <pointLight
        position={[0, 6.2, -3]}
        intensity={dimmed ? 12 : 22}
        distance={26}
        color="#fff3d6"
        decay={1.3}
      />
      <pointLight
        position={[0, 6.2, 5]}
        intensity={dimmed ? 10 : 17}
        distance={26}
        color="#fff6e3"
        decay={1.3}
      />
      {/* Warm hallway spill light outside the doorway */}
      <pointLight position={[11.8, 5.5, 4.2]} intensity={14} distance={14} color="#fef3c7" />

      {/* Floor (X: -9.5..9.5, Z: -11..11) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[19, 22]} />
        <NoiseMaterial kind="wood" color="#b08152" repeat={[8, 9]} bumpScale={0.09} roughness={0.72} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.2, 0]}>
        <planeGeometry args={[19.4, 22.4]} />
        <NoiseMaterial kind="stucco" color="#d8e0e8" repeat={[8, 8]} bumpScale={0.05} />
      </mesh>

      {/* Rounded Ceiling Light Panels */}
      {[-4.2, 4.2].map((x) =>
        [-5, 3].map((z) => (
          <group key={`${x}-${z}`} position={[x, 7.12, z]}>
            <RBox args={[3.25, 0.16, 1.45]} radius={0.06} position={[0, 0, 0]}>
              <NoiseMaterial kind="metal" color="#7f8ea3" repeat={[1, 1]} />
            </RBox>
            <RBox args={[2.9, 0.06, 1.15]} radius={0.025} position={[0, -0.08, 0]} castShadow={false}>
              <meshStandardMaterial
                color="#fffdf5"
                emissive="#fef3c7"
                emissiveIntensity={dimmed ? 0.85 : 1.4}
              />
            </RBox>
          </group>
        )),
      )}

      {/* Front Wall (Z = -11) — Warm Plaster + Wood Wainscoting */}
      <mesh position={[0, 3.6, -11]} receiveShadow>
        <planeGeometry args={[19, 7.2]} />
        <NoiseMaterial kind="stucco" color="#e8e2d5" repeat={[8, 3]} bumpScale={0.07} />
      </mesh>
      {/* Lower wood wainscoting */}
      <RBox args={[19, 2.0, 0.14]} radius={0.03} position={[0, 1.0, -10.94]}>
        <NoiseMaterial kind="wood" color="#8c6239" repeat={[9, 1]} bumpScale={0.09} roughness={0.74} />
      </RBox>
      {/* Rounded chair rail trim */}
      <RBox args={[19, 0.18, 0.24]} radius={0.06} position={[0, 2.06, -10.89]}>
        <NoiseMaterial kind="wood" color="#634124" repeat={[9, 1]} roughness={0.65} />
      </RBox>
      {/* Baseboard */}
      <RBox args={[19, 0.28, 0.2]} radius={0.05} position={[0, 0.14, -10.9]}>
        <NoiseMaterial kind="wood" color="#4a3019" repeat={[8, 1]} />
      </RBox>
      {/* Ceiling crown molding */}
      <RBox args={[19, 0.22, 0.26]} radius={0.07} position={[0, 7.08, -10.89]}>
        <NoiseMaterial kind="stucco" color="#cbbda8" repeat={[8, 1]} />
      </RBox>

      {/* Back Wall (Z = +11) */}
      <mesh position={[0, 3.6, 11]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[19, 7.2]} />
        <NoiseMaterial kind="stucco" color="#ded7ca" repeat={[8, 3]} bumpScale={0.06} />
      </mesh>

      {/* Left Wall (X = -9.5) with Windows & Rounded Curtains */}
      <mesh position={[-9.5, 3.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22, 7.2]} />
        <NoiseMaterial kind="stucco" color="#e6dfd2" repeat={[9, 3]} bumpScale={0.06} />
      </mesh>
      {[-4.5, 2.5].map((z, idx) => (
        <group key={idx} position={[-9.4, 3.8, z]} rotation={[0, Math.PI / 2, 0]}>
          <RBox args={[4.2, 3.2, 0.22]} radius={0.08} position={[0, 0, 0]}>
            <NoiseMaterial kind="wood" color="#785130" repeat={[2, 2]} />
          </RBox>
          <RBox args={[3.7, 2.7, 0.08]} radius={0.03} position={[0, 0, 0.06]} castShadow={false}>
            <meshStandardMaterial color="#bae6fd" emissive="#e0f2fe" emissiveIntensity={0.48} roughness={0.2} />
          </RBox>
          <RBox args={[0.78, 3.45, 0.26]} radius={0.1} position={[-2.15, 0, 0.14]}>
            <NoiseMaterial kind="fabric" color="#334155" repeat={[1, 2]} />
          </RBox>
          <RBox args={[0.78, 3.45, 0.26]} radius={0.1} position={[2.15, 0, 0.14]}>
            <NoiseMaterial kind="fabric" color="#334155" repeat={[1, 2]} />
          </RBox>
        </group>
      ))}

      {/* Right Wall (X = +9.5) with Open Classroom Doorway at Z = +4.2 */}
      <mesh position={[9.5, 3.6, -4.4]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[13.2, 7.2]} />
        <NoiseMaterial kind="stucco" color="#e6dfd2" repeat={[6, 3]} bumpScale={0.06} />
      </mesh>
      <mesh position={[9.5, 3.6, 8.6]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.8, 7.2]} />
        <NoiseMaterial kind="stucco" color="#e6dfd2" repeat={[3, 3]} bumpScale={0.06} />
      </mesh>
      <RBox args={[0.3, 2.4, 4.0]} radius={0.05} position={[9.5, 6.0, 4.2]}>
        <NoiseMaterial kind="stucco" color="#e6dfd2" repeat={[2, 1]} />
      </RBox>
      <RBox args={[0.38, 4.8, 0.3]} radius={0.07} position={[9.5, 2.4, 2.2]}>
        <NoiseMaterial kind="wood" color="#5c3d22" repeat={[1, 2]} />
      </RBox>
      <RBox args={[0.38, 4.8, 0.3]} radius={0.07} position={[9.5, 2.4, 6.2]}>
        <NoiseMaterial kind="wood" color="#5c3d22" repeat={[1, 2]} />
      </RBox>
      <RBox args={[0.38, 0.3, 4.2]} radius={0.07} position={[9.5, 4.8, 4.2]}>
        <NoiseMaterial kind="wood" color="#5c3d22" repeat={[1, 2]} />
      </RBox>
      {/* Hallway alcove behind open doorway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12.5, 0, 4.2]}>
        <planeGeometry args={[6, 8]} />
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[3, 4]} />
      </mesh>
      <mesh position={[15.2, 3.6, 4.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8, 7.2]} />
        <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[3, 3]} />
      </mesh>

      {/* Upgraded Dark Slate-Green Chalkboard with Warm Oak Rounded Frame */}
      <group position={[0, 4.05, -10.82]}>
        <RBox args={[9.0, 4.0, 0.24]} radius={0.1} position={[0, 0, 0]}>
          <NoiseMaterial kind="wood" color="#7d4f2a" repeat={[4, 2]} bumpScale={0.09} roughness={0.62} />
        </RBox>
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[8.4, 3.45]} />
          <meshStandardMaterial map={boardTex} roughness={0.78} metalness={0.02} />
        </mesh>
        {/* Rounded wooden chalk tray */}
        <RBox args={[4.4, 0.18, 0.32]} radius={0.07} position={[0, -1.88, 0.22]}>
          <NoiseMaterial kind="wood" color="#633c1e" repeat={[2, 1]} roughness={0.6} />
        </RBox>
        {/* Physical chalk sticks & felt eraser */}
        <mesh position={[-1.1, -1.74, 0.24]} rotation={[0, 0.12, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.42, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        <mesh position={[-0.45, -1.74, 0.24]} rotation={[0, -0.08, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.38, 8]} />
          <meshStandardMaterial color="#fde047" roughness={0.9} />
        </mesh>
        <RBox args={[0.62, 0.18, 0.22]} radius={0.06} position={[1.15, -1.7, 0.22]}>
          <NoiseMaterial kind="wood" color="#334155" repeat={[1, 1]} />
        </RBox>
      </group>

      {/* Analog Wall Clock above-right of board (visible in hero shots!) */}
      <group position={[5.6, 5.75, -10.82]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 0.16, 20]} />
          <NoiseMaterial kind="wood" color="#5c3d22" repeat={[1, 1]} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <circleGeometry args={[0.58, 20]} />
          <meshStandardMaterial map={clockTex} roughness={0.4} />
        </mesh>
      </group>

      {/* Framed Rounded Posters flanking the chalkboard */}
      <group position={[-6.4, 4.35, -10.84]}>
        <RBox args={[2.0, 2.75, 0.12]} radius={0.05} position={[0, 0, 0]}>
          <NoiseMaterial kind="wood" color="#5c3d22" repeat={[1, 1]} />
        </RBox>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.76, 2.52]} />
          <meshStandardMaterial map={posterLeft} roughness={0.6} />
        </mesh>
      </group>
      <group position={[6.4, 3.65, -10.84]}>
        <RBox args={[2.0, 2.75, 0.12]} radius={0.05} position={[0, 0, 0]}>
          <NoiseMaterial kind="wood" color="#5c3d22" repeat={[1, 1]} />
        </RBox>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.76, 2.52]} />
          <meshStandardMaterial map={posterRight} roughness={0.6} />
        </mesh>
      </group>

      {/* Potted Plants grounding the front corners */}
      <ClassroomPlant position={[-7.8, 0, -9.2]} scale={1.15} />
      <ClassroomPlant position={[7.4, 0, -9.4]} scale={1.05} />

      {/* Teacher's Desk (Front Left) */}
      <group position={[-5.4, 0, -7.8]} rotation={[0, 0.18, 0]}>
        <RBox args={[3.6, 1.75, 1.8]} radius={0.1} position={[0, 0.88, 0]}>
          <NoiseMaterial kind="wood" color="#78421a" repeat={[2, 2]} bumpScale={0.1} />
        </RBox>
        <RBox args={[0.98, 0.07, 0.72]} radius={0.03} position={[-0.4, 1.79, 0.1]}>
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.6} />
        </RBox>
        <RBox args={[0.98, 0.66, 0.06]} radius={0.03} position={[-0.4, 2.1, -0.22]} rotation={[-0.2, 0, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.6} />
        </RBox>
        <RBox args={[0.78, 0.24, 0.92]} radius={0.05} position={[0.9, 1.87, 0]}>
          <NoiseMaterial kind="fabric" color="#2563eb" repeat={[1, 1]} />
        </RBox>
      </group>

      {/* Student Desks (2 rows x 3 columns) */}
      <StudentDesk position={[-5.2, 0, -2.5]} />
      <StudentDesk position={[0, 0, -2.5]} />
      <StudentDesk position={[5.2, 0, -2.5]} />
      <StudentDesk position={[-5.2, 0, 2.8]} />
      <StudentDesk position={[0, 0, 2.8]} />
      <StudentDesk position={[5.2, 0, 2.8]} />

      {/* Wall Bookshelves & Clock on Right Wall */}
      <ClassroomBookshelf position={[8.9, 0, -5.8]} rotationY={-Math.PI / 2} />
      <ClassroomBookshelf position={[8.9, 0, -2.0]} rotationY={-Math.PI / 2} />
    </group>
  );
};
