import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

export const PROP_COLORS: Record<string, string> = {
  red: '#ef4444',
  crimson: '#dc2626',
  blue: '#3b82f6',
  navy: '#1e3a8a',
  cyan: '#06b6d4',
  sky: '#38bdf8',
  green: '#22c55e',
  emerald: '#10b981',
  lime: '#84cc16',
  gold: '#facc15',
  yellow: '#fde047',
  amber: '#f59e0b',
  orange: '#f97316',
  purple: '#a855f7',
  violet: '#7c3aed',
  pink: '#ec4899',
  white: '#f8fafc',
  silver: '#cbd5e1',
  gray: '#64748b',
  black: '#18181b',
  brown: '#7c4a26',
};

export const PROP_SIZES: Record<string, number> = {
  tiny: 0.5,
  small: 0.75,
  normal: 1.0,
  medium: 1.0,
  big: 1.35,
  large: 1.35,
  huge: 1.75,
  giant: 2.2,
};

export type PropSizeName = keyof typeof PROP_SIZES;

export function resolvePropColor(color?: string, fallback?: string): string | undefined {
  if (!color) return fallback;
  const trimmed = color.trim();
  const mapped = PROP_COLORS[trimmed.toLowerCase()];
  if (mapped) return mapped;
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

export function resolvePropScale(scale?: number, size?: string): number {
  if (typeof scale === 'number' && Number.isFinite(scale)) {
    return Math.min(2.5, Math.max(0.35, scale));
  }
  if (typeof size === 'string') {
    const mapped = PROP_SIZES[size.trim().toLowerCase()];
    if (mapped) return mapped;
  }
  return 1;
}

export interface BasePropProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  size?: PropSizeName | string;
  color?: string;
}

const useRBox = (w: number, h: number, d: number, radius = 0.06, segments = 3) =>
  useMemo(
    () => new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, w * 0.42, h * 0.42, d * 0.42)),
    [w, h, d, radius, segments],
  );

// ───────────────────────────── RIDES & STREET ─────────────────────────────

/** Detailed BMX / city bicycle with spoked wheels, chainring, mudguards, headlamp & grips */
export const BicycleProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#ef4444',
}) => {
  const seatGeo = useRBox(0.42, 0.1, 0.24, 0.045, 3);
  const pedalGeo = useRBox(0.14, 0.045, 0.12, 0.015, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[-0.8, 0.8].map((wx, i) => (
        <group key={i} position={[wx, 0.48, 0]}>
          {/* Rubber Tire */}
          <mesh castShadow>
            <torusGeometry args={[0.42, 0.062, 12, 26]} />
            <meshStandardMaterial color="#18181b" roughness={0.88} />
          </mesh>
          {/* Metallic Rim */}
          <mesh>
            <torusGeometry args={[0.35, 0.028, 10, 24]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Hub */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.14, 12]} />
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Thin Spokes */}
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <mesh key={s} rotation={[0, 0, (s * Math.PI) / 6]}>
              <cylinderGeometry args={[0.01, 0.01, 0.68, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.28} />
            </mesh>
          ))}
          {/* Curved Mudguard Fender */}
          <mesh rotation={[0, 0, i === 0 ? 0.55 : -0.15]}>
            <torusGeometry args={[0.49, 0.032, 8, 16, Math.PI * 0.58]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Main Diamond Frame */}
      <mesh position={[-0.08, 0.72, 0]} rotation={[0, 0, Math.PI / 2 - 0.14]} castShadow>
        <cylinderGeometry args={[0.044, 0.048, 1.04, 12]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.52} roughness={0.28} />
      </mesh>
      <mesh position={[0.14, 0.92, 0]} rotation={[0, 0, Math.PI / 2 + 0.06]} castShadow>
        <cylinderGeometry args={[0.04, 0.044, 0.94, 12]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.52} roughness={0.28} />
      </mesh>
      <mesh position={[-0.36, 0.86, 0]} rotation={[0, 0, -0.3]} castShadow>
        <cylinderGeometry args={[0.044, 0.044, 0.9, 12]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.52} roughness={0.28} />
      </mesh>
      {/* Front Fork Blades */}
      {[-0.06, 0.06].map((fz, i) => (
        <mesh key={i} position={[0.64, 0.84, fz]} rotation={[0, 0, 0.32]} castShadow>
          <cylinderGeometry args={[0.028, 0.034, 0.9, 10]} />
          <NoiseMaterial kind="metal" color={color} metalness={0.52} roughness={0.28} />
        </mesh>
      ))}
      {/* Headtube & Stem */}
      <mesh position={[0.5, 1.12, 0]} rotation={[0, 0, 0.25]}>
        <cylinderGeometry args={[0.055, 0.055, 0.34, 12]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* Chainring Crankset & Pedals */}
      <group position={[-0.18, 0.48, 0]}>
        <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 16]} />
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh geometry={pedalGeo} position={[0.18, -0.06, 0.16]}>
          <meshStandardMaterial color="#18181b" roughness={0.8} />
        </mesh>
        <mesh geometry={pedalGeo} position={[-0.18, 0.06, -0.16]}>
          <meshStandardMaterial color="#18181b" roughness={0.8} />
        </mesh>
      </group>
      {/* Rear stays */}
      {[-0.05, 0.05].map((rz, i) => (
        <mesh key={i} position={[-0.58, 0.7, rz]} rotation={[0, 0, 0.7]}>
          <cylinderGeometry args={[0.024, 0.024, 0.72, 8]} />
          <NoiseMaterial kind="metal" color={color} metalness={0.52} roughness={0.28} />
        </mesh>
      ))}
      {/* Leather Saddle */}
      <mesh geometry={seatGeo} position={[-0.5, 1.32, 0]} castShadow>
        <NoiseMaterial kind="fabric" color="#291d18" roughness={0.72} />
      </mesh>
      {/* Handlebars + Grips + Front Headlamp */}
      <mesh position={[0.48, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, 0.8, 12]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.25} />
      </mesh>
      {[-0.36, 0.36].map((gz, i) => (
        <mesh key={i} position={[0.48, 1.34, gz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.17, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      ))}
      {/* Glowing Mini Headlamp */}
      <mesh position={[0.62, 1.18, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.065, 0.055, 0.1, 12]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
};

/** Detailed street skateboard with curved kicktails, grip tape, metal trucks & urethane wheels */
export const SkateboardProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#3b82f6',
}) => {
  const deckGeo = useRBox(1.18, 0.06, 0.44, 0.03, 3);
  const tailGeo = useRBox(0.24, 0.055, 0.41, 0.03, 3);
  const gripGeo = useRBox(1.1, 0.018, 0.38, 0.01, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={deckGeo} position={[0, 0.18, 0]} castShadow>
        <NoiseMaterial kind="wood" color={color} roughness={0.5} />
      </mesh>
      <mesh geometry={gripGeo} position={[0, 0.215, 0]}>
        <meshStandardMaterial color="#18181b" roughness={0.96} />
      </mesh>
      <mesh geometry={tailGeo} position={[-0.66, 0.22, 0]} rotation={[0, 0, -0.26]} castShadow>
        <NoiseMaterial kind="wood" color={color} roughness={0.5} />
      </mesh>
      <mesh geometry={tailGeo} position={[0.66, 0.22, 0]} rotation={[0, 0, 0.26]} castShadow>
        <NoiseMaterial kind="wood" color={color} roughness={0.5} />
      </mesh>
      {[-0.4, 0.4].map((wx, i) => (
        <group key={i} position={[wx, 0.09, 0]}>
          {/* Metal Truck Axle */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.42, 10]} />
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.07, 10]} />
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.8} roughness={0.3} />
          </mesh>
          {[-0.2, 0.2].map((wz, j) => (
            <mesh key={j} position={[0, 0, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.088, 0.088, 0.08, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.42} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Detailed kick scooter with rear brake fender, T-bar grips & spoked hubs */
export const ScooterProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#22c55e',
}) => {
  const deckGeo = useRBox(1.02, 0.08, 0.3, 0.04, 3);
  const gripGeo = useRBox(0.86, 0.02, 0.22, 0.01, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={deckGeo} position={[0, 0.17, 0]} castShadow>
        <NoiseMaterial kind="metal" color={color} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh geometry={gripGeo} position={[-0.02, 0.215, 0]}>
        <meshStandardMaterial color="#18181b" roughness={0.95} />
      </mesh>
      {/* Rear Fender Brake */}
      <mesh position={[-0.44, 0.22, 0]} rotation={[0, 0, 0.2]}>
        <torusGeometry args={[0.14, 0.03, 8, 14, Math.PI * 0.6]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Steering Column + Clamp */}
      <mesh position={[0.42, 0.74, 0]} rotation={[0, 0, 0.18]} castShadow>
        <cylinderGeometry args={[0.042, 0.048, 1.2, 12]} />
        <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0.5, 0.28, 0]} rotation={[0, 0, 0.18]}>
        <cylinderGeometry args={[0.068, 0.068, 0.14, 12]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.6} roughness={0.28} />
      </mesh>
      {/* T-bar & Foam Grips */}
      <mesh position={[0.31, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, 0.62, 10]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.75} roughness={0.28} />
      </mesh>
      {[-0.27, 0.27].map((gz, i) => (
        <mesh key={i} position={[0.31, 1.32, gz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.16, 10]} />
          <meshStandardMaterial color="#0f172a" roughness={0.92} />
        </mesh>
      ))}
      {[-0.44, 0.48].map((wx, i) => (
        <group key={i} position={[wx, 0.12, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.075, 16]} />
            <meshStandardMaterial color="#18181b" roughness={0.82} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.085, 12]} />
            <NoiseMaterial kind="metal" color={color} metalness={0.7} roughness={0.28} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Dual-stripe reflective safety traffic cone */
export const TrafficConeProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#f97316',
}) => {
  const baseGeo = useRBox(0.74, 0.11, 0.74, 0.045, 3);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={baseGeo} position={[0, 0.055, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.29, 0.84, 20]} />
        <meshStandardMaterial color={color} roughness={0.46} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.18, 0.215, 0.12, 20]} />
        <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.22} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.125, 0.155, 0.1, 20]} />
        <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.22} roughness={0.35} />
      </mesh>
    </group>
  );
};

// ───────────────────────────── ACTION & FANTASY ─────────────────────────────

/** Ornate sculpted broadsword with fuller ridge, gem crossguard, ribbed leather grip & faceted pommel */
export const SwordProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#e2e8f0',
}) => {
  const bladeGeo = useRBox(0.22, 1.56, 0.065, 0.028, 3);
  const fullerGeo = useRBox(0.065, 1.28, 0.082, 0.015, 2);
  const guardGeo = useRBox(0.68, 0.13, 0.16, 0.05, 3);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Bevelled Blade + Center Fuller */}
      <mesh geometry={bladeGeo} position={[0, 1.42, 0]} castShadow>
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh geometry={fullerGeo} position={[0, 1.32, 0]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Tapered Point */}
      <mesh position={[0, 2.31, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.15, 0.34, 4]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      {/* Ornate Crossguard + Quillon Orbs + Center Ruby */}
      <mesh geometry={guardGeo} position={[0, 0.64, 0]} castShadow>
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.22} />
      </mesh>
      {[-0.36, 0.36].map((qx, i) => (
        <mesh key={i} position={[qx, 0.64, 0]}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.86} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.64, 0.095]}>
        <octahedronGeometry args={[0.068, 0]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.9} roughness={0.15} />
      </mesh>
      {/* Ribbed Leather Grip */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.056, 0.062, 0.48, 14]} />
        <NoiseMaterial kind="fabric" color="#3b2313" roughness={0.85} />
      </mesh>
      {[0.22, 0.34, 0.46].map((ry) => (
        <mesh key={ry} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.062, 0.012, 8, 16]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}
      {/* Faceted Pommel */}
      <mesh position={[0, 0.1, 0]}>
        <octahedronGeometry args={[0.105, 1]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.86} roughness={0.2} />
      </mesh>
    </group>
  );
};

/** Detailed katana with habaki collar, rimmed tsuba guard & diamond-wrapped grip */
export const KatanaProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#f1f5f9',
}) => {
  const bladeGeo = useRBox(0.088, 1.98, 0.036, 0.016, 3);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bladeGeo} position={[0, 1.6, 0]} rotation={[0, 0, 0.03]} castShadow>
        <NoiseMaterial kind="metal" color={color} metalness={0.92} roughness={0.12} />
      </mesh>
      {/* Brass Habaki Blade Collar */}
      <mesh position={[0, 0.69, 0]}>
        <cylinderGeometry args={[0.056, 0.058, 0.12, 12]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Rimmed Tsuba Guard */}
      <mesh position={[0, 0.61, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.042, 22]} />
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.61, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.018, 8, 22]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Wrapped Hilt + Kashira End Cap */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.052, 0.056, 0.56, 12]} />
        <NoiseMaterial kind="fabric" color="#18181b" roughness={0.92} />
      </mesh>
      {[0.14, 0.26, 0.38, 0.5].map((ry) => (
        <mesh key={ry} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.056, 0.012, 6, 12]} />
          <NoiseMaterial kind="metal" color="#ef4444" metalness={0.25} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.058, 0.05, 0.08, 12]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
};

/** Heraldic knight shield with steel rim border, cross ribs, corner studs & gold boss */
export const ShieldProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#2563eb',
}) => {
  const rimGeo = useRBox(1.06, 1.32, 0.12, 0.22, 4);
  const faceGeo = useRBox(0.92, 1.16, 0.14, 0.18, 4);
  const barVGeo = useRBox(0.11, 1.08, 0.16, 0.03, 2);
  const barHGeo = useRBox(0.84, 0.11, 0.16, 0.03, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={rimGeo} position={[0, 0.68, 0]} castShadow>
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.84} roughness={0.24} />
      </mesh>
      <mesh geometry={faceGeo} position={[0, 0.68, 0.015]} castShadow>
        <NoiseMaterial kind="metal" color={color} metalness={0.48} roughness={0.35} />
      </mesh>
      <mesh geometry={barVGeo} position={[0, 0.68, 0.03]}>
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh geometry={barHGeo} position={[0, 0.72, 0.03]}>
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.72, 0.1]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.18} />
      </mesh>
    </group>
  );
};

/** Royal crown with velvet cushion dome, sculpted points, orb finials & bezel gems */
export const CrownProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#facc15',
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Velvet Inner Cap */}
    <mesh position={[0, 0.24, 0]}>
      <sphereGeometry args={[0.31, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <NoiseMaterial kind="fabric" color="#7f1d1d" roughness={0.92} />
    </mesh>
    {/* Gold Band + Bevelled Rims */}
    <mesh position={[0, 0.16, 0]} castShadow>
      <cylinderGeometry args={[0.38, 0.34, 0.28, 24]} />
      <NoiseMaterial kind="metal" color={color} metalness={0.86} roughness={0.18} />
    </mesh>
    <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.34, 0.035, 10, 24]} />
      <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.2} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      const gemCol = i % 3 === 0 ? '#ef4444' : i % 3 === 1 ? '#38bdf8' : '#22c55e';
      return (
        <group key={i}>
          <mesh position={[Math.cos(a) * 0.35, 0.38, Math.sin(a) * 0.35]}>
            <coneGeometry args={[0.09, 0.22, 6]} />
            <NoiseMaterial kind="metal" color={color} metalness={0.86} roughness={0.18} />
          </mesh>
          <mesh position={[Math.cos(a) * 0.35, 0.5, Math.sin(a) * 0.35]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[Math.cos(a) * 0.375, 0.17, Math.sin(a) * 0.375]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshStandardMaterial color={gemCol} emissive={gemCol} emissiveIntensity={0.65} roughness={0.15} />
          </mesh>
        </group>
      );
    })}
  </group>
);

/** Arcane magic staff with banded shaft, crescent cradle & floating glowing crystal */
export const MagicStaffProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  const pulse = 1.65 + Math.sin(frame * 0.12) * 0.5;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 1.08, 0]} castShadow>
        <cylinderGeometry args={[0.048, 0.068, 2.16, 14]} />
        <NoiseMaterial kind="wood" color="#4a2e1b" roughness={0.78} />
      </mesh>
      {[0.4, 1.2, 1.96].map((by) => (
        <mesh key={by} position={[0, by, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.062, 0.018, 8, 16]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[0, 2.38, 0]}>
        <torusGeometry args={[0.28, 0.04, 12, 24]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 2.38, 0]} rotation={[frame * 0.03, frame * 0.06, 0]}>
        <octahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={pulse} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ───────────────────────────── HEIST / VAULT / FLEX ─────────────────────────────

/** Ornate banded treasure chest with curved iron straps, rivets & gold lock plate */
export const TreasureChestProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#7c4a26',
}) => {
  const baseGeo = useRBox(1.5, 0.72, 0.94, 0.09, 3);
  const lidGeo = useRBox(1.54, 0.38, 0.98, 0.16, 4);
  const strapGeo = useRBox(0.11, 1.06, 1.01, 0.03, 2);
  const lockGeo = useRBox(0.28, 0.3, 0.09, 0.035, 3);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={baseGeo} position={[0, 0.36, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="wood" color={color} bumpScale={0.12} roughness={0.76} />
      </mesh>
      <mesh geometry={lidGeo} position={[0, 0.84, 0]} castShadow>
        <NoiseMaterial kind="wood" color={color} bumpScale={0.12} roughness={0.74} />
      </mesh>
      {/* Iron Band Straps */}
      {[-0.56, 0.56].map((sx) => (
        <mesh key={sx} geometry={strapGeo} position={[sx, 0.55, 0]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      {/* Gold Trim Seam */}
      <mesh position={[0, 0.69, 0]}>
        <boxGeometry args={[1.56, 0.05, 1.0]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Ornate Lock Plate */}
      <mesh geometry={lockGeo} position={[0, 0.69, 0.49]}>
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.88} roughness={0.2} />
      </mesh>
    </group>
  );
};

/** Executive hard-shell briefcase with metal bumpers, dual latches & upright handle */
export const BriefcaseProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#1e293b',
}) => {
  const caseGeo = useRBox(0.92, 0.64, 0.22, 0.06, 3);
  const panelGeo = useRBox(0.76, 0.46, 0.235, 0.04, 2);
  const latchGeo = useRBox(0.11, 0.06, 0.08, 0.015, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={caseGeo} position={[0, 0.32, 0]} castShadow>
        <NoiseMaterial kind="metal" color={color} metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh geometry={panelGeo} position={[0, 0.32, 0]}>
        <NoiseMaterial kind="metal" color={color} metalness={0.4} roughness={0.42} />
      </mesh>
      {[-0.26, 0.26].map((lx) => (
        <mesh key={lx} geometry={latchGeo} position={[lx, 0.65, 0.05]}>
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.66, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.13, 0.026, 10, 18, Math.PI]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
      </mesh>
    </group>
  );
};

/** Floating glowing cut diamond with inner sheen */
export const DiamondProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  return (
    <group
      position={[position[0], position[1] + 0.48 + Math.sin(frame * 0.08) * 0.08, position[2]]}
      rotation={[rotation[0], rotation[1] + frame * 0.04, rotation[2]]}
      scale={scale}
    >
      <mesh castShadow>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.68} metalness={0.25} roughness={0.1} />
      </mesh>
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <torusGeometry args={[0.42, 0.015, 6, 16]} />
        <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={0.8} transparent opacity={0.55} />
      </mesh>
    </group>
  );
};

/** Champion trophy cup with stepped plinth, nameplate, twin curved handles & rim lip */
export const TrophyCupProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#facc15',
}) => {
  const baseGeo = useRBox(0.58, 0.16, 0.58, 0.045, 3);
  const plateGeo = useRBox(0.36, 0.09, 0.04, 0.015, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={baseGeo} position={[0, 0.08, 0]} castShadow>
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.62} />
      </mesh>
      <mesh geometry={plateGeo} position={[0, 0.08, 0.29]}>
        <NoiseMaterial kind="metal" color="#fde68a" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 0.4, 16]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.29, 0.14, 0.46, 22]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.29, 0.03, 10, 22]} />
        <NoiseMaterial kind="metal" color="#fde047" metalness={0.9} roughness={0.16} />
      </mesh>
      {/* Twin curved handles */}
      {[-0.28, 0.28].map((hx, i) => (
        <mesh key={i} position={[hx, 0.74, 0]} rotation={[0, 0, i === 0 ? Math.PI / 2 : -Math.PI / 2]}>
          <torusGeometry args={[0.14, 0.025, 8, 16, Math.PI]} />
          <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
        </mesh>
      ))}
    </group>
  );
};

/** Ornate golden secret key with collar flanges & solid gold teeth */
export const GoldKeyProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#facc15',
}) => {
  const toothGeo = useRBox(0.2, 0.095, 0.055, 0.02, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.68, 0]} castShadow>
        <torusGeometry args={[0.22, 0.058, 12, 24]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.048, 0.048, 0.52, 12]} />
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh geometry={toothGeo} position={[0.11, 0.08, 0]}>
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh geometry={toothGeo} position={[0.11, 0.22, 0]}>
        <NoiseMaterial kind="metal" color={color} metalness={0.88} roughness={0.18} />
      </mesh>
    </group>
  );
};

// ───────────────────────────── SCHOOL / EVERYDAY / PRANK ─────────────────────────────

/** Detailed retro boombox with chrome speaker rings, tape deck, LED strip & antenna */
export const BoomboxProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#334155',
}) => {
  const bodyGeo = useRBox(1.36, 0.66, 0.44, 0.08, 3);
  const deckGeo = useRBox(0.32, 0.28, 0.05, 0.02, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bodyGeo} position={[0, 0.33, 0]} castShadow>
        <NoiseMaterial kind="metal" color={color} metalness={0.5} roughness={0.38} />
      </mesh>
      {/* Left & Right Chrome-Rimmed Woofers */}
      {[-0.42, 0.42].map((sx, i) => (
        <group key={i} position={[sx, 0.33, 0.225]}>
          <mesh>
            <torusGeometry args={[0.2, 0.024, 10, 22]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.19, 0.19, 0.03, 20]} />
            <meshStandardMaterial color="#0f172a" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* Center Cassette Deck & Glowing EQ Strip */}
      <mesh geometry={deckGeo} position={[0, 0.26, 0.225]}>
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0.23]}>
        <boxGeometry args={[0.32, 0.045, 0.02]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
      {/* Chrome Handle + Telescoping Antenna */}
      <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.036, 0.78, 12]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[0.42, 0.88, -0.14]} rotation={[0, 0, -0.22]}>
        <cylinderGeometry args={[0.012, 0.018, 0.62, 8]} />
        <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
};

/** Detailed handheld megaphone with bell rim & trigger grip */
export const MegaphoneProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#ef4444',
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.085, 0.58, 20]} />
      <meshStandardMaterial color={color} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.38, 0.29]}>
      <torusGeometry args={[0.25, 0.028, 10, 22]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.38, -0.29]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.08, 16]} />
      <meshStandardMaterial color="#1e293b" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.16, -0.14]} rotation={[0.2, 0, 0]}>
      <cylinderGeometry args={[0.042, 0.048, 0.34, 12]} />
      <meshStandardMaterial color="#1e293b" roughness={0.75} />
    </mesh>
  </group>
);

/** Detailed DSLR camera with multi-ring glass lens, mode dial & flash shoe */
export const CameraProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#1e293b',
}) => {
  const bodyGeo = useRBox(0.62, 0.4, 0.3, 0.065, 3);
  const humpGeo = useRBox(0.24, 0.12, 0.24, 0.04, 3);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bodyGeo} position={[0, 0.2, 0]} castShadow>
        <NoiseMaterial kind="metal" color={color} roughness={0.48} metalness={0.35} />
      </mesh>
      <mesh geometry={humpGeo} position={[0, 0.43, 0]}>
        <NoiseMaterial kind="metal" color={color} roughness={0.45} metalness={0.4} />
      </mesh>
      <mesh position={[-0.18, 0.43, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.06, 12]} />
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.2, 0.21]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.2, 20]} />
        <NoiseMaterial kind="metal" color="#334155" metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.2, 0.305]}>
        <torusGeometry args={[0.132, 0.014, 8, 20]} />
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.2, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.02, 18]} />
        <meshStandardMaterial color="#020617" emissive="#38bdf8" emissiveIntensity={0.22} roughness={0.08} metalness={0.6} />
      </mesh>
    </group>
  );
};

/** Wrapped luxury gift box with overhanging lid, satin ribbons & looped 3D bow */
export const GiftBoxProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#ec4899',
}) => {
  const boxGeo = useRBox(0.76, 0.56, 0.76, 0.07, 3);
  const lidGeo = useRBox(0.84, 0.18, 0.84, 0.06, 3);
  const ribAGeo = useRBox(0.86, 0.74, 0.13, 0.03, 2);
  const ribBGeo = useRBox(0.13, 0.74, 0.86, 0.03, 2);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={boxGeo} position={[0, 0.28, 0]} castShadow>
        <NoiseMaterial kind="fabric" color={color} roughness={0.65} />
      </mesh>
      <mesh geometry={lidGeo} position={[0, 0.62, 0]} castShadow>
        <NoiseMaterial kind="fabric" color={color} roughness={0.62} />
      </mesh>
      <mesh geometry={ribAGeo} position={[0, 0.36, 0]}>
        <meshStandardMaterial color="#facc15" roughness={0.32} metalness={0.18} />
      </mesh>
      <mesh geometry={ribBGeo} position={[0, 0.36, 0]}>
        <meshStandardMaterial color="#facc15" roughness={0.32} metalness={0.18} />
      </mesh>
      {/* Sculpted Bow Loops */}
      {[-0.14, 0.14].map((bx, i) => (
        <mesh key={i} position={[bx, 0.78, 0]} rotation={[0, 0, i === 0 ? 0.45 : -0.45]}>
          <torusGeometry args={[0.1, 0.038, 10, 16]} />
          <meshStandardMaterial color="#fde047" roughness={0.32} metalness={0.15} />
        </mesh>
      ))}
    </group>
  );
};

/** Textured orange basketball with dark curved seam ribs */
export const BasketballProp: React.FC<BasePropProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#ea580c',
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.29, 0]} castShadow>
      <sphereGeometry args={[0.29, 22, 18]} />
      <NoiseMaterial kind="stucco" color={color} bumpScale={0.055} roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.29, 0]}>
      <torusGeometry args={[0.292, 0.012, 8, 24]} />
      <meshStandardMaterial color="#18181b" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.292, 0.012, 8, 24]} />
      <meshStandardMaterial color="#18181b" roughness={0.85} />
    </mesh>
  </group>
);

// ───────────────────────────── CALLABLE REGISTRY ─────────────────────────────

export const STORY_PROP_REGISTRY = {
  bicycle: BicycleProp,
  skateboard: SkateboardProp,
  scooter: ScooterProp,
  traffic_cone: TrafficConeProp,
  sword: SwordProp,
  katana: KatanaProp,
  shield: ShieldProp,
  crown: CrownProp,
  magic_staff: MagicStaffProp,
  treasure_chest: TreasureChestProp,
  briefcase: BriefcaseProp,
  diamond: DiamondProp,
  trophy_cup: TrophyCupProp,
  gold_key: GoldKeyProp,
  boombox: BoomboxProp,
  megaphone: MegaphoneProp,
  camera: CameraProp,
  gift_box: GiftBoxProp,
  basketball: BasketballProp,
} as const;

export type StoryPropType = keyof typeof STORY_PROP_REGISTRY;

export const STORY_PROP_TYPES = Object.keys(STORY_PROP_REGISTRY) as StoryPropType[];

/**
 * Call any standalone prop like a function:
 * `<StoryProp type="bicycle" position={[2, 0, -3]} color="red" size="big" />`
 */
export const StoryProp: React.FC<BasePropProps & {type: StoryPropType}> = ({
  type,
  color,
  scale,
  size,
  ...rest
}) => {
  const Component = STORY_PROP_REGISTRY[type];
  if (!Component) return null;
  const resolvedColor = resolvePropColor(color);
  const resolvedScale = resolvePropScale(scale, size);
  return <Component {...rest} color={resolvedColor} scale={resolvedScale} />;
};
