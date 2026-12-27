import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';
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

function makeArcadeCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  // Warm slate-navy checkerboard arcade tile (readable, not too dark!)
  const tile = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#2b3650' : '#394666';
      ctx.fillRect(x * tile, y * tile, tile, tile);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);
    }
  }
  // Subtle colorful confetti flecks like a classic fun family arcade floor
  const dots = ['#38bdf8', '#facc15', '#fb7185', '#4ade80'];
  for (let i = 0; i < 42; i++) {
    const px = ((i * 97) % 480) + 16;
    const py = ((i * 151) % 480) + 16;
    ctx.fillStyle = dots[i % dots.length];
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(px, py, 4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.needsUpdate = true;
  return tex;
}

function makeArcadeWallSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 988, 220);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 952, 184);
  ctx.fillStyle = '#fde047';
  ctx.font = '900 108px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUNNY ARCADE', 512, 132);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeScreenTexture(accent: string, stripe: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(0, 180, 256, 76);
  ctx.globalAlpha = 1;
  // Crisp chunky blocks like a retro block/racing game
  ctx.fillStyle = stripe;
  ctx.fillRect(34, 46, 54, 22);
  ctx.fillRect(102, 74, 54, 22);
  ctx.fillRect(168, 46, 54, 22);
  ctx.fillStyle = accent;
  ctx.fillRect(88, 138, 80, 24);
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(128, 112, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAY NOW', 128, 222);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const ArcadeCabinet: React.FC<{
  position: [number, number, number];
  rotationY: number;
  bodyColor: string;
  screenAccent: string;
  stripeColor: string;
}> = ({position, rotationY, bodyColor, screenAccent, stripeColor}) => {
  const screenTex = useMemo(
    () => makeScreenTexture(screenAccent, stripeColor),
    [screenAccent, stripeColor],
  );
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main wooden body */}
      <RBox args={[1.8, 3.6, 1.55]} radius={0.1} position={[0, 1.8, 0]}>
        <NoiseMaterial kind="wood" color={bodyColor} repeat={[1, 2]} roughness={0.62} />
      </RBox>
      {/* Upper marquee box */}
      <RBox args={[1.86, 0.72, 1.45]} radius={0.08} position={[0, 3.92, 0.08]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.35} roughness={0.42} />
      </RBox>
      {/* Glowing marquee strip */}
      <RBox args={[1.56, 0.44, 0.08]} radius={0.03} position={[0, 3.92, 0.8]}>
        <meshStandardMaterial
          color={screenAccent}
          emissive={screenAccent}
          emissiveIntensity={1.6}
          roughness={0.25}
        />
      </RBox>
      {/* Screen */}
      <mesh position={[0, 2.75, 0.79]}>
        <planeGeometry args={[1.38, 1.12]} />
        <meshStandardMaterial
          map={screenTex}
          emissiveMap={screenTex}
          emissive="#ffffff"
          emissiveIntensity={1.05}
          roughness={0.2}
        />
      </mesh>
      {/* Slanted control panel */}
      <RBox args={[1.82, 0.28, 0.78]} radius={0.06} position={[0, 1.86, 0.96]} rotation={[0.16, 0, 0]}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.45} metalness={0.3} />
      </RBox>
      {/* Joystick + ball top */}
      <mesh position={[-0.42, 2.15, 1.0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.34, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[-0.42, 2.34, 1.0]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.4} />
      </mesh>
      {/* Arcade buttons */}
      {[0.18, 0.44, 0.66].map((bx, i) => (
        <mesh key={i} position={[bx, 2.02, 0.98 + (i === 1 ? 0.14 : 0)]}>
          <cylinderGeometry args={[0.08, 0.09, 0.1, 10]} />
          <meshStandardMaterial
            color={['#facc15', '#38bdf8', '#4ade80'][i]}
            emissive={['#facc15', '#38bdf8', '#4ade80'][i]}
            emissiveIntensity={0.7}
          />
        </mesh>
      ))}
      {/* Coin door */}
      <RBox args={[0.92, 0.85, 0.08]} radius={0.03} position={[0, 0.88, 0.78]}>
        <NoiseMaterial kind="metal" color="#111827" roughness={0.45} metalness={0.5} />
      </RBox>
      <mesh position={[-0.18, 1.0, 0.83]}>
        <boxGeometry args={[0.12, 0.2, 0.04]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0.18, 1.0, 0.83]}>
        <boxGeometry args={[0.12, 0.2, 0.04]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
};

export interface ArcadeHallProps {
  /** 'day' = bright lively arcade; 'night' = dramatic neon spotlight showdown */
  mood?: 'day' | 'night' | 'sunset';
}

/**
 * Reusable 3D location: Sunny Arcade Hall.
 * Floor X: -12..+12, Z: -11..+12.5, Ceiling Y: 9.4.
 * Center arena (X: -8..+8, Z: -6..+10) stays clear for hero claw machine, desk & actors.
 */
export const ArcadeHall: React.FC<ArcadeHallProps> = ({mood = 'day'}) => {
  const isNight = mood === 'night';
  const isSunset = mood === 'sunset';

  const floorTex = useMemo(() => makeArcadeCarpetTexture(), []);
  const signTex = useMemo(() => makeArcadeWallSignTexture(), []);
  useEffect(() => {
    return () => {
      floorTex.dispose();
      signTex.dispose();
    };
  }, [floorTex, signTex]);

  const ceilingY = 9.4;

  return (
    <group name="ArcadeHall">
      {/* Subtle sky outside far glass edge if seen */}
      <RobloxSkybox mode={isNight ? 'night' : isSunset ? 'sunset' : 'day'} />

      {/* Extra warm interior lighting (uses no per-character pointLights to stay CI fast) */}
      <ambientLight intensity={isNight ? 0.36 : isSunset ? 0.48 : 0.62} color={isNight ? '#cbd5e1' : '#ffffff'} />
      <hemisphereLight
        args={[
          isNight ? '#a5b4fc' : '#fff7ed',
          isNight ? '#1e293b' : '#475569',
          isNight ? 0.72 : 1.05,
        ]}
      />
      <directionalLight
        position={[3.5, 11.0, 9.5]}
        intensity={isNight ? 1.15 : 1.55}
        color={isNight ? '#e0e7ff' : '#fffbeb'}
      />
      <directionalLight
        position={[-6.0, 8.5, 5.0]}
        intensity={isNight ? 0.55 : 0.7}
        color={isNight ? '#38bdf8' : '#dbeafe'}
      />
      {/* Warm spotlight glow over the claw machine zone */}
      {!IS_FAST_RENDER && (
        <pointLight
          position={[-2.2, 8.2, -3.5]}
          intensity={isNight ? 28 : 18}
          distance={18}
          decay={2}
          color="#fef08a"
        />
      )}

      {/* === FLOOR === */}
      <mesh position={[0, -0.1, 0.75]} receiveShadow>
        <boxGeometry args={[25.0, 0.2, 24.5]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* === WALLS (Rounded + Oak Wainscoting) === */}
      {/* Back wall */}
      <RBox args={[24.8, ceilingY, 0.6]} radius={0.08} position={[0, ceilingY / 2, -11.3]}>
        <NoiseMaterial kind="stucco" color={isNight ? '#1e293b' : '#26344f'} repeat={[6, 2]} roughness={0.82} />
      </RBox>
      {/* Left wall */}
      <RBox args={[0.6, ceilingY, 24.4]} radius={0.08} position={[-12.3, ceilingY / 2, 0.75]}>
        <NoiseMaterial kind="stucco" color={isNight ? '#172554' : '#23314d'} repeat={[6, 2]} roughness={0.82} />
      </RBox>
      {/* Right wall */}
      <RBox args={[0.6, ceilingY, 24.4]} radius={0.08} position={[12.3, ceilingY / 2, 0.75]}>
        <NoiseMaterial kind="stucco" color={isNight ? '#172554' : '#23314d'} repeat={[6, 2]} roughness={0.82} />
      </RBox>

      {/* Warm wood lower wainscoting */}
      <RBox args={[24.0, 2.2, 0.25]} radius={0.05} position={[0, 1.1, -10.92]}>
        <NoiseMaterial kind="wood" color="#7c4a2d" repeat={[8, 1]} roughness={0.74} />
      </RBox>
      <RBox args={[0.25, 2.2, 23.6]} radius={0.05} position={[-11.92, 1.1, 0.75]}>
        <NoiseMaterial kind="wood" color="#7c4a2d" repeat={[8, 1]} roughness={0.74} />
      </RBox>
      <RBox args={[0.25, 2.2, 23.6]} radius={0.05} position={[11.92, 1.1, 0.75]}>
        <NoiseMaterial kind="wood" color="#7c4a2d" repeat={[8, 1]} roughness={0.74} />
      </RBox>

      {/* Trim rails + soft neon accent stripes */}
      <RBox args={[24.0, 0.16, 0.28]} radius={0.04} position={[0, 2.25, -10.9]}>
        <NoiseMaterial kind="wood" color="#f59e0b" roughness={0.55} />
      </RBox>
      <RBox args={[23.2, 0.16, 0.12]} radius={0.04} position={[0, 5.1, -10.92]}>
        <meshStandardMaterial
          color={isNight ? '#38bdf8' : '#0ea5e9'}
          emissive={isNight ? '#38bdf8' : '#0ea5e9'}
          emissiveIntensity={isNight ? 2.2 : 1.4}
        />
      </RBox>
      <RBox args={[0.12, 0.16, 22.8]} radius={0.04} position={[-11.92, 5.1, 0.6]}>
        <meshStandardMaterial
          color="#f43f5e"
          emissive="#f43f5e"
          emissiveIntensity={isNight ? 2.1 : 1.2}
        />
      </RBox>
      <RBox args={[0.12, 0.16, 22.8]} radius={0.04} position={[11.92, 5.1, 0.6]}>
        <meshStandardMaterial
          color="#facc15"
          emissive="#facc15"
          emissiveIntensity={isNight ? 2.0 : 1.15}
        />
      </RBox>

      {/* === CEILING & PENDANT LIGHTS === */}
      <RBox args={[25.0, 0.5, 25.0]} radius={0.05} position={[0, ceilingY + 0.25, 0.75]}>
        <NoiseMaterial kind="concrete" color="#111827" repeat={[4, 4]} roughness={0.85} />
      </RBox>
      {[-6.5, 0, 6.5].map((bz) => (
        <RBox key={bz} args={[24.0, 0.36, 0.55]} radius={0.06} position={[0, ceilingY - 0.18, bz]}>
          <NoiseMaterial kind="wood" color="#451a03" repeat={[6, 1]} roughness={0.72} />
        </RBox>
      ))}
      {([
        [-5.2, -5.0, '#fef08a'],
        [-2.2, -4.4, '#fef08a'],
        [4.6, -4.4, '#bae6fd'],
        [-5.2, 2.5, '#fed7aa'],
        [5.2, 2.5, '#bae6fd'],
      ] as Array<[number, number, string]>).map(([lx, lz, col], i) => (
        <group key={i} position={[lx, ceilingY - 0.9, lz]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <coneGeometry args={[0.65, 0.42, 12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <sphereGeometry args={[0.24, 10, 8]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={isNight ? 2.6 : 2.1} />
          </mesh>
        </group>
      ))}

      {/* === BACK WALL MAIN SIGN === */}
      <RBox args={[9.4, 2.4, 0.3]} radius={0.08} position={[0, 7.25, -10.8]}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.4} metalness={0.5} />
      </RBox>
      <mesh position={[0, 7.25, -10.63]}>
        <planeGeometry args={[8.9, 2.1]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={isNight ? 1.1 : 0.85}
          roughness={0.3}
        />
      </mesh>

      {/* === PRIZE SHELF WALL (Back-Right) === */}
      <group position={[5.6, 0, -9.9]}>
        <RBox args={[6.4, 5.2, 0.9]} radius={0.08} position={[0, 2.6, 0]}>
          <NoiseMaterial kind="wood" color="#475569" repeat={[3, 2]} roughness={0.72} />
        </RBox>
        {[1.4, 2.8, 4.1].map((sy, idx) => (
          <group key={idx}>
            <RBox args={[6.1, 0.16, 1.05]} radius={0.04} position={[0, sy, 0.25]}>
              <NoiseMaterial kind="wood" color="#b45309" repeat={[3, 1]} roughness={0.6} />
            </RBox>
            {/* Colorful prize boxes & plush shapes */}
            {[-2.2, -1.1, 0.0, 1.1, 2.2].map((px, pi) => (
              <RBox
                key={pi}
                args={[0.72, 0.68, 0.62]}
                radius={0.14}
                position={[px, sy + 0.42, 0.28]}
              >
                <NoiseMaterial
                  kind="stucco"
                  color={['#ef4444', '#38bdf8', '#facc15', '#22c55e', '#a855f7'][(idx + pi) % 5]}
                  roughness={0.75}
                />
              </RBox>
            ))}
          </group>
        ))}
      </group>

      {/* === LEFT WALL ARCADE CABINETS === */}
      <ArcadeCabinet position={[-10.4, 0, -6.8]} rotationY={Math.PI / 2} bodyColor="#dc2626" screenAccent="#38bdf8" stripeColor="#facc15" />
      <ArcadeCabinet position={[-10.4, 0, -3.4]} rotationY={Math.PI / 2} bodyColor="#2563eb" screenAccent="#4ade80" stripeColor="#fb7185" />
      <ArcadeCabinet position={[-10.4, 0, 0.0]} rotationY={Math.PI / 2} bodyColor="#7c3aed" screenAccent="#facc15" stripeColor="#38bdf8" />
      <ArcadeCabinet position={[-10.4, 0, 3.4]} rotationY={Math.PI / 2} bodyColor="#059669" screenAccent="#fb7185" stripeColor="#fef08a" />

      {/* Soda vending machine (left-front) */}
      <group position={[-10.5, 0, 7.2]} rotation={[0, Math.PI / 2, 0]}>
        <RBox args={[1.9, 4.2, 1.4]} radius={0.12} position={[0, 2.1, 0]}>
          <NoiseMaterial kind="metal" color="#be123c" roughness={0.38} metalness={0.35} />
        </RBox>
        <RBox args={[1.45, 2.1, 0.14]} radius={0.04} position={[0, 2.7, 0.68]}>
          <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={1.15} roughness={0.2} />
        </RBox>
        <RBox args={[1.35, 0.55, 0.18]} radius={0.05} position={[0, 0.8, 0.68]}>
          <NoiseMaterial kind="metal" color="#0f172a" roughness={0.45} metalness={0.5} />
        </RBox>
      </group>

      {/* === RIGHT WALL ARCADE CABINETS === */}
      <ArcadeCabinet position={[10.4, 0, -6.8]} rotationY={-Math.PI / 2} bodyColor="#ea580c" screenAccent="#38bdf8" stripeColor="#4ade80" />
      <ArcadeCabinet position={[10.4, 0, -3.4]} rotationY={-Math.PI / 2} bodyColor="#0284c7" screenAccent="#facc15" stripeColor="#f43f5e" />
      <ArcadeCabinet position={[10.4, 0, 0.0]} rotationY={-Math.PI / 2} bodyColor="#db2777" screenAccent="#4ade80" stripeColor="#38bdf8" />

      {/* Arcade wooden bench (right-front) */}
      <group position={[10.2, 0, 4.8]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox args={[3.4, 0.22, 1.0]} radius={0.06} position={[0, 0.9, 0]}>
          <NoiseMaterial kind="wood" color="#92400e" repeat={[2, 1]} roughness={0.65} />
        </RBox>
        <RBox args={[0.24, 0.9, 0.9]} radius={0.05} position={[-1.35, 0.45, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.4} />
        </RBox>
        <RBox args={[0.24, 0.9, 0.9]} radius={0.05} position={[1.35, 0.45, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.4} />
        </RBox>
      </group>

      {/* === TALL POTTED PLANT (hides Maya & the cheat wire junction at [+1.4, 0, -5.4]) === */}
      <group position={[1.4, 0, -5.6]}>
        <RBox args={[1.15, 1.1, 1.15]} radius={0.12} position={[0, 0.55, 0]}>
          <NoiseMaterial kind="stucco" color="#78350f" roughness={0.82} />
        </RBox>
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.45, 0.48, 0.14, 12]} />
          <meshStandardMaterial color="#3f2b1f" roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.25, 0]}>
          <cylinderGeometry args={[0.1, 0.14, 2.2, 8]} />
          <NoiseMaterial kind="bark" color="#5c4033" roughness={0.9} />
        </mesh>
        {([
          [0, 3.2, 0, 0.85],
          [-0.52, 2.85, 0.25, 0.6],
          [0.52, 2.9, -0.2, 0.62],
          [0.15, 3.55, 0.3, 0.55],
        ] as Array<[number, number, number, number]>).map(([lx, ly, lz, r], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <dodecahedronGeometry args={[r, 1]} />
            <NoiseMaterial kind="foliage" color={i % 2 === 0 ? '#15803d' : '#16a34a'} roughness={0.86} />
          </mesh>
        ))}
      </group>

      {/* === SECOND CORNER PLANT (back-left framing) === */}
      <group position={[-8.8, 0, -9.2]}>
        <RBox args={[1.1, 1.0, 1.1]} radius={0.12} position={[0, 0.5, 0]}>
          <NoiseMaterial kind="stucco" color="#78350f" roughness={0.82} />
        </RBox>
        <mesh position={[0, 2.35, 0]}>
          <dodecahedronGeometry args={[0.92, 1]} />
          <NoiseMaterial kind="foliage" color="#16a34a" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
};
