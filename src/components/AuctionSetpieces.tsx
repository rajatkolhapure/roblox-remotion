import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {FAST_PROP_SEGMENTS, IS_FAST_RENDER} from '../config/renderMode';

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
  segments = FAST_PROP_SEGMENTS,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.38, args[1] * 0.38, args[2] * 0.38);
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

function makeCrackedPennyTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx - 50, cy - 50, 20, cx, cy, size * 0.48);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(0.55, '#b45309');
  grad.addColorStop(1, '#6c2e0a');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 250, 0, Math.PI * 2);
  ctx.fill();

  // Raised milled coin rim
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.stroke();

  // Bold classic penny typography (no emojis)
  ctx.fillStyle = '#fef3c7';
  ctx.font = '900 44px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ONE CENT', cx, 138);
  ctx.font = '900 108px "Georgia", serif';
  ctx.fillText('1¢', cx, cy + 12);
  ctx.font = '800 36px "Georgia", serif';
  ctx.fillText('1909', cx, 382);

  // Iconic jagged hairline crack running diagonally with golden inner light
  ctx.beginPath();
  ctx.moveTo(cx - 115, 22);
  ctx.lineTo(cx - 32, 136);
  ctx.lineTo(cx + 18, 225);
  ctx.lineTo(cx - 14, 340);
  ctx.lineTo(cx + 76, 488);
  ctx.strokeStyle = '#1c0f06';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 8;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ───────────────────── 1. GIANT SOUL SCALE ─────────────────────

export interface GiantSoulScaleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Tilt state: balanced | gold_heavy (tilts right down) | penny_slams (slams left down!) */
  tiltMode?: 'balanced' | 'gold_heavy' | 'penny_slams';
  showGold?: boolean;
  showPenny?: boolean;
}

/**
 * Towering ornate Brass & Obsidian Balance Scale of Truth.
 * Right pan (+X) holds Vance's gold hoard; left pan (-X) holds Kael's cracked penny.
 */
export const GiantSoulScale: React.FC<GiantSoulScaleProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tiltMode = 'balanced',
  showGold = false,
  showPenny = false,
}) => {
  const frame = useCurrentFrame();
  const idleSway = Math.sin(frame * 0.05) * 0.035;
  const targetTilt =
    tiltMode === 'gold_heavy' ? -0.34 : tiltMode === 'penny_slams' ? 0.42 : 0.0;
  const beamAngle = targetTilt + idleSway;
  const armLen = 3.2;
  const chainLen = 2.65;
  const pulse = 1.8 + Math.sin(frame * 0.12) * 0.45;
  const accentGlow =
    tiltMode === 'penny_slams' ? '#facc15' : tiltMode === 'gold_heavy' ? '#ef4444' : '#38bdf8';

  const leftY = 5.75 + Math.sin(beamAngle) * armLen - chainLen;
  const rightY = 5.75 - Math.sin(beamAngle) * armLen - chainLen;
  const leftX = -Math.cos(beamAngle) * armLen;
  const rightX = Math.cos(beamAngle) * armLen;

  const coinTex = useMemo(() => makeCrackedPennyTexture(), []);
  useEffect(() => () => coinTex.dispose(), [coinTex]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Stepped Obsidian & Brass Pedestal */}
      <RBox args={[3.6, 0.55, 2.8]} radius={0.1} position={[0, 0.275, 0]}>
        <NoiseMaterial kind="concrete" color="#181224" roughness={0.55} metalness={0.3} />
      </RBox>
      <RBox args={[2.5, 0.45, 2.0]} radius={0.09} position={[0, 0.72, 0]}>
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.82} roughness={0.3} />
      </RBox>

      {/* Fluted Central Brass Pillar */}
      <mesh position={[0, 3.25, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.44, 4.9, 16]} />
        <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 5.75, 0]}>
        <sphereGeometry args={[0.52, 16, 16]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Glowing Truth Rune Dial on Center Hub */}
      <mesh position={[0, 5.75, 0.46]}>
        <torusGeometry args={[0.42, 0.06, 10, 24]} />
        <meshStandardMaterial
          color={accentGlow}
          emissive={accentGlow}
          emissiveIntensity={pulse}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 5.75, 0.48]} rotation={[0, 0, beamAngle * 1.4]}>
        <coneGeometry args={[0.14, 0.9, 8]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive={accentGlow}
          emissiveIntensity={pulse * 1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Tilting Ornate Crossbar */}
      <group position={[0, 5.75, 0]} rotation={[0, 0, beamAngle]}>
        <RBox args={[6.9, 0.34, 0.38]} radius={0.08}>
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.24} />
        </RBox>
        {[-armLen, armLen].map((ex) => (
          <mesh key={ex} position={[ex, 0, 0]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <NoiseMaterial kind="metal" color="#fde047" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
        {/* Top Spire Finial */}
        <mesh position={[0, 0.82, 0]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            color={accentGlow}
            emissive={accentGlow}
            emissiveIntensity={pulse}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Left Pan (-X: Kael's Cracked Penny Side) */}
      <group position={[leftX, leftY, 0]}>
        {[-0.65, 0.65].map((cx) => (
          <mesh
            key={`lc-${cx}`}
            position={[cx * 0.5, chainLen * 0.5, 0]}
            rotation={[0, 0, cx > 0 ? 0.24 : -0.24]}
          >
            <cylinderGeometry args={[0.04, 0.04, chainLen + 0.14, 8]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.26} />
          </mesh>
        ))}
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[1.38, 1.0, 0.24, 20]} />
          <NoiseMaterial kind="metal" color="#d97706" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.08, 10, 24]} />
          <meshStandardMaterial
            color={tiltMode === 'penny_slams' ? '#fef08a' : '#eab308'}
            emissive={tiltMode === 'penny_slams' ? '#facc15' : '#000000'}
            emissiveIntensity={tiltMode === 'penny_slams' ? pulse : 0}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>
        {showPenny && (
          <group position={[0, 0.65, 0]} rotation={[0.18, frame * 0.04, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.56, 0.56, 0.12, 24]} />
              <meshStandardMaterial
                map={coinTex}
                emissive="#f59e0b"
                emissiveIntensity={tiltMode === 'penny_slams' ? 1.4 : 0.45}
                metalness={0.78}
                roughness={0.24}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Right Pan (+X: Vance's Stolen Gold Side) */}
      <group position={[rightX, rightY, 0]}>
        {[-0.65, 0.65].map((cx) => (
          <mesh
            key={`rc-${cx}`}
            position={[cx * 0.5, chainLen * 0.5, 0]}
            rotation={[0, 0, cx > 0 ? 0.24 : -0.24]}
          >
            <cylinderGeometry args={[0.04, 0.04, chainLen + 0.14, 8]} />
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.26} />
          </mesh>
        ))}
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[1.38, 1.0, 0.24, 20]} />
          <NoiseMaterial kind="metal" color="#d97706" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.08, 10, 24]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.22} />
        </mesh>
        {showGold && (
          <group position={[0, 0.26, 0]}>
            {[
              [-0.45, 0.22, -0.25],
              [0.45, 0.22, -0.25],
              [0, 0.22, 0.35],
              [-0.22, 0.62, 0],
              [0.22, 0.62, 0],
              [0, 1.02, 0],
            ].map(([gx, gy, gz], bi) => (
              <RBox key={bi} args={[0.72, 0.38, 0.44]} radius={0.07} position={[gx, gy, gz]}>
                <NoiseMaterial kind="metal" color="#facc15" metalness={0.9} roughness={0.18} />
              </RBox>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};

// ───────────────────── 2. VOICE LANTERN ─────────────────────

export interface VoiceLanternProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  shattered?: boolean;
}

/** Ornate floating brass & glass lantern trapping Mina's emerald voice orb */
export const VoiceLantern: React.FC<VoiceLanternProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#34d399',
  shattered = false,
}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.08) * 0.18;
  const spin = frame * 0.035;
  const pulse = 1.0 + Math.sin(frame * 0.16) * 0.15;

  return (
    <group position={[position[0], position[1] + hover, position[2]]} rotation={rotation} scale={scale}>
      {/* Top Hanging Loop */}
      <mesh position={[0, 1.55, 0]}>
        <torusGeometry args={[0.28, 0.055, 8, 18]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.24} />
      </mesh>
      {/* Ornate Crown Cap */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <coneGeometry args={[0.78, 0.56, 8]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.84} roughness={0.28} />
      </mesh>
      {/* Ornate Bottom Base */}
      <mesh position={[0, -0.95, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.45, 0.38, 8]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.84} roughness={0.28} />
      </mesh>
      {/* Vertical Gold Cage Ribs */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const spread = shattered ? 1.08 : 0.68;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * spread, 0.08, Math.sin(a) * spread]}
            rotation={[shattered ? 0.35 : 0, 0, shattered ? -0.35 : 0]}
          >
            <cylinderGeometry args={[0.048, 0.048, 1.85, 8]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.22} />
          </mesh>
        );
      })}
      {/* Translucent Beveled Glass Enclosure (opens when shattered) */}
      {!shattered && (
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 1.65, 16]} />
          <meshStandardMaterial
            color="#a7f3d0"
            emissive={color}
            emissiveIntensity={0.4}
            transparent
            opacity={0.28}
            roughness={0.1}
          />
        </mesh>
      )}
      {/* Glowing Emerald Voice Soul Orb */}
      <mesh position={[0, 0.08, 0]} scale={(shattered ? 1.45 : 1.0) * pulse}>
        <sphereGeometry args={[0.42, 18, 18]} />
        <meshStandardMaterial
          color="#ecfdf5"
          emissive={color}
          emissiveIntensity={shattered ? 3.2 : 2.3}
          toneMapped={false}
        />
      </mesh>
      {/* Orbiting Sound-Wave Light Rings */}
      {[0, 1].map((ri) => (
        <mesh
          key={`ring-${ri}`}
          position={[0, 0.08, 0]}
          rotation={[spin * (ri === 0 ? 1 : -0.8) + ri, ri * 1.1, spin * 0.6]}
          scale={shattered ? 1.9 + ri * 0.4 : 1.0}
        >
          <torusGeometry args={[0.58 + ri * 0.16, 0.035, 8, 26]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

// ───────────────────── 3. CURSED GAVEL ─────────────────────

export interface CursedGavelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  slamming?: boolean;
  color?: string;
}

/** Oversized Demon Auctioneer's Gavel striking a carved basalt rune plinth */
export const CursedGavel: React.FC<CursedGavelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  slamming = false,
  color = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const swing = slamming
    ? -0.22 + Math.abs(Math.sin(frame * 0.22)) * 0.92
    : Math.sin(frame * 0.08) * 0.14 + 0.35;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Carved Basalt Striking Plinth */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.25, 0.7, 16]} />
        <NoiseMaterial kind="concrete" color="#1c1628" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.07, 8, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={slamming ? 2.8 : 1.5}
          toneMapped={false}
        />
      </mesh>
      {/* Articulated Giant Gavel */}
      <group position={[1.45, 1.25, 0]} rotation={[0, 0, swing]}>
        {/* Handle */}
        <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.14, 0.18, 2.3, 12]} />
          <NoiseMaterial kind="wood" color="#3b1d14" roughness={0.6} />
        </mesh>
        {/* Obsidian Mallet Head */}
        <group position={[-1.95, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.46, 0.46, 1.55, 16]} />
            <NoiseMaterial kind="concrete" color="#140f1e" roughness={0.35} metalness={0.55} />
          </mesh>
          {[-0.66, 0.66].map((hz) => (
            <mesh key={hz} position={[0, 0, hz]}>
              <torusGeometry args={[0.48, 0.065, 8, 20]} />
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.22} />
            </mesh>
          ))}
        </group>
      </group>
      {/* Expanding Impact Shockwave Ring */}
      {slamming && (
        <mesh position={[0, 0.76, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.1 + ((frame % 18) / 18) * 1.4, 1.32 + ((frame % 18) / 18) * 1.4, 28]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2.5}
            transparent
            opacity={0.78 - ((frame % 18) / 18) * 0.65}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
};

// ───────────────────── 4. CRACKED PENNY ─────────────────────

export interface CrackedPennyProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  withCushion?: boolean;
}

/** Iconic antique 1909 cracked copper penny with optional velvet cushion & shimmer ring */
export const CrackedPenny: React.FC<CrackedPennyProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  withCushion = false,
}) => {
  const frame = useCurrentFrame();
  const coinTex = useMemo(() => makeCrackedPennyTexture(), []);
  useEffect(() => () => coinTex.dispose(), [coinTex]);
  const spin = frame * 0.04;
  const hover = Math.sin(frame * 0.1) * 0.12;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {withCushion && (
        <group>
          <RBox args={[1.8, 0.36, 1.8]} radius={0.14} position={[0, 0.18, 0]}>
            <NoiseMaterial kind="stucco" color="#7f1d2c" roughness={0.95} />
          </RBox>
          {[-0.82, 0.82].map((cx) =>
            [-0.82, 0.82].map((cz) => (
              <mesh key={`${cx}-${cz}`} position={[cx, 0.14, cz]}>
                <sphereGeometry args={[0.14, 10, 10]} />
                <NoiseMaterial kind="metal" color="#facc15" metalness={0.85} roughness={0.25} />
              </mesh>
            )),
          )}
        </group>
      )}
      <group position={[0, (withCushion ? 1.15 : 0.9) + hover, 0]} rotation={[0.1, spin, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.78, 0.78, 0.14, 28]} />
          <meshStandardMaterial
            map={coinTex}
            emissive="#f59e0b"
            emissiveIntensity={0.42}
            metalness={0.78}
            roughness={0.24}
          />
        </mesh>
        <mesh rotation={[0, 0, spin * 1.4]}>
          <torusGeometry args={[1.05, 0.032, 8, 28]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#facc15"
            emissiveIntensity={2.3}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

// ───────────────────── 5. GOLD HOARD STACK ─────────────────────

export interface GoldHoardStackProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/** Towering gleaming pile of gold bullion bars and crimson vault sacks */
export const GoldHoardStack: React.FC<GoldHoardStackProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const ingotGeo = useMemo(() => new RoundedBoxGeometry(0.95, 0.44, 0.52, FAST_PROP_SEGMENTS, 0.09), []);
  useEffect(() => () => ingotGeo.dispose(), [ingotGeo]);

  const bars: Array<[number, number, number]> = [
    [-1.0, 0.22, 0], [0, 0.22, 0], [1.0, 0.22, 0],
    [-1.0, 0.22, 0.62], [0, 0.22, 0.62], [1.0, 0.22, 0.62],
    [-0.5, 0.66, 0.3], [0.5, 0.66, 0.3],
    [-0.5, 0.66, -0.22], [0.5, 0.66, -0.22],
    [0, 1.1, 0.06], [0, 1.54, 0.06],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {bars.map(([bx, by, bz], i) => (
        <mesh key={i} geometry={ingotGeo} position={[bx, by, bz]} castShadow receiveShadow>
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.9} roughness={0.18} />
        </mesh>
      ))}
      {/* Plush Velvet Coin Sacks Flanking the Stack */}
      {[-1.72, 1.72].map((sx, idx) => (
        <group key={sx} position={[sx, 0, 0.2]}>
          <mesh position={[0, 0.52, 0]} scale={[1.0, 1.15, 0.92]} castShadow>
            <sphereGeometry args={[0.56, 14, 14]} />
            <NoiseMaterial kind="stucco" color={idx === 0 ? '#7f1d2c' : '#854d0e'} roughness={0.92} />
          </mesh>
          <mesh position={[0, 1.06, 0]}>
            <torusGeometry args={[0.2, 0.055, 8, 16]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ───────────────────── 6. CAGED HOURGLASS ─────────────────────

export interface CagedHourglassProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Fraction [0..1] of sand remaining in upper bulb */
  progress?: number;
  color?: string;
}

/** Towering antique brass & crystal Midnight Hourglass with falling luminous sand */
export const CagedHourglass: React.FC<CagedHourglassProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  progress = 0.35,
  color = '#facc15',
}) => {
  const frame = useCurrentFrame();
  const topFrac = Math.max(0.08, Math.min(0.95, progress));
  const botFrac = Math.max(0.1, 1.0 - topFrac + 0.08);
  const pulse = 1.6 + Math.sin(frame * 0.14) * 0.4;
  const grainCount = IS_FAST_RENDER ? 4 : 8;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Bottom & Top Carved Brass Caps */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.42, 1.56, 0.5, 18]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.84} roughness={0.28} />
      </mesh>
      <mesh position={[0, 4.95, 0]} castShadow>
        <cylinderGeometry args={[1.56, 1.42, 0.5, 18]} />
        <NoiseMaterial kind="metal" color="#b45309" metalness={0.84} roughness={0.28} />
      </mesh>

      {/* 4 Ornate Gothic Cage Pillars */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.78;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.24, 2.6, Math.sin(a) * 1.24]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 4.4, 10]} />
            <NoiseMaterial kind="metal" color="#eab308" metalness={0.86} roughness={0.24} />
          </mesh>
        );
      })}

      {/* Translucent Crystal Bulbs */}
      <mesh position={[0, 3.65, 0]}>
        <coneGeometry args={[1.08, 2.05, 18]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.22} roughness={0.08} />
      </mesh>
      <mesh position={[0, 1.55, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[1.08, 2.05, 18]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.22} roughness={0.08} />
      </mesh>
      {/* Brass Waist Collar */}
      <mesh position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.09, 8, 18]} />
        <NoiseMaterial kind="metal" color="#fde047" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Upper Glowing Sand Mound */}
      <mesh position={[0, 2.85 + topFrac * 0.45, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.88 * topFrac, 1.25 * topFrac, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={pulse * 0.7}
          roughness={0.5}
          toneMapped={false}
        />
      </mesh>
      {/* Lower Glowing Sand Mound */}
      <mesh position={[0, 0.5 + botFrac * 0.55, 0]}>
        <coneGeometry args={[0.92 * Math.sqrt(botFrac), 1.25 * botFrac, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={pulse * 0.8}
          roughness={0.5}
          toneMapped={false}
        />
      </mesh>

      {/* Falling Luminous Sand Stream */}
      {Array.from({length: grainCount}).map((_, gi) => {
        const y = 2.55 - ((frame * 0.11 + gi * (1.8 / grainCount)) % 1.85);
        return (
          <mesh key={gi} position={[0, y, 0]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive={color}
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
