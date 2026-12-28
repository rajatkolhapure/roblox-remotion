import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {FAST_PROP_SEGMENTS} from '../config/renderMode';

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
  radius = 0.08,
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

function makePedestalPlaqueTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1b2d28';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#f6df90';
  ctx.font = '700 46px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePriceTagTexture(price = '$12'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 236, 140);
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 76px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(price, 128, 66);
  ctx.fillStyle = '#1f2937';
  ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('GIFT SHOP TOY', 128, 122);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeReceiptTexture(
  label = 'MUSEUM SHOP',
  inkSmear = false,
  receiptMode: 'shop' | 'blake' = 'shop',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#faf8f2';
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 372);
  ctx.fillStyle = '#111827';
  ctx.font = '800 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 48);
  ctx.fillStyle = '#4b5563';
  ctx.font = '600 16px monospace';
  ctx.fillText('----------------', 128, 76);
  if (receiptMode === 'blake') {
    ctx.fillStyle = '#111827';
    ctx.font = '800 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('NAME: BLAKE', 24, 120);
    ctx.font = '700 17px monospace';
    ctx.fillText('BAG CHECK #07', 24, 158);
    ctx.fillText('1x DUFFEL BAG', 24, 192);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '900 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VIP FIELD TRIP', 128, 234);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText('1x TOY CROWN', 24, 118);
    ctx.textAlign = 'right';
    ctx.fillText('$12.00', 232, 118);
    ctx.textAlign = 'left';
    ctx.fillText('TAX', 24, 152);
    ctx.textAlign = 'right';
    ctx.fillText('$0.00', 232, 152);
    ctx.textAlign = 'center';
    ctx.fillText('----------------', 128, 184);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '900 28px monospace';
    ctx.fillText('TOTAL $12.00', 128, 224);
  }
  ctx.fillStyle = '#1f2937';
  // Clean printed barcode stripes
  for (let i = 0; i < 24; i++) {
    const bw = (i * 7) % 3 === 0 ? 5 : 2;
    ctx.fillRect(34 + i * 8, 270, bw, 68);
  }
  ctx.font = '700 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RECEIPT #0412', 128, 358);
  if (inkSmear) {
    ctx.fillStyle = 'rgba(29, 78, 216, 0.72)';
    ctx.beginPath();
    ctx.ellipse(204, 304, 38, 28, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(172, 336, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared ornate multi-part gold-and-diamond royal crown mesh.
 * Base sits cleanly at local y = 0.
 */
const OrnateGoldCrownMesh: React.FC<{
  scale?: number;
  inkStain?: boolean;
}> = ({scale = 1, inkStain = false}) => {
  const frame = useCurrentFrame();
  const gemSparkle = 0.45 + Math.sin(frame * 0.14) * 0.25;

  return (
    <group scale={scale}>
      {/* Velvet interior cap dome */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <sphereGeometry args={[0.37, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <NoiseMaterial kind="fabric" color="#8f1d28" roughness={0.86} />
      </mesh>
      {/* Heavy gold band & lower/upper beaded rims */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.39, 0.32, 20, 1, true]} />
        <NoiseMaterial kind="metal" color="#f5c518" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.39, 0.045, 10, 22]} />
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.04, 10, 22]} />
        <NoiseMaterial kind="metal" color="#fde047" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* 8 gold crown peaks + round finials + alternating diamond/sapphire/ruby gems */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const ang = (i / 8) * Math.PI * 2;
        const r = 0.43;
        const gemCol = i % 3 === 0 ? '#e0f2fe' : i % 3 === 1 ? '#2563eb' : '#dc2626';
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[r, 0.46, 0]} rotation={[0, 0, -0.14]} castShadow>
              <coneGeometry args={[0.11, 0.34, 6]} />
              <NoiseMaterial kind="metal" color="#facc15" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[r + 0.025, 0.64, 0]}>
              <sphereGeometry args={[0.055, 10, 8]} />
              <meshStandardMaterial color="#fef08a" metalness={0.85} roughness={0.18} />
            </mesh>
            {/* Band bezel gem */}
            <mesh position={[0.44, 0.17, 0]}>
              <octahedronGeometry args={[0.075, 0]} />
              <meshStandardMaterial
                color={gemCol}
                emissive={gemCol}
                emissiveIntensity={gemSparkle}
                roughness={0.12}
                metalness={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* 4 crossing gold royal arches meeting at top orb + diamond finial */}
      {[0, Math.PI / 2].map((ang, i) => (
        <mesh key={i} position={[0, 0.34, 0]} rotation={[0, ang, 0]}>
          <torusGeometry args={[0.43, 0.042, 8, 22, Math.PI]} />
          <NoiseMaterial kind="metal" color="#f5c518" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#bae6fd"
          emissiveIntensity={gemSparkle + 0.35}
          roughness={0.08}
        />
      </mesh>

      {/* Optional fresh royal-blue security ink drips on crown rim */}
      {inkStain && (
        <group>
          <mesh position={[0.35, 0.16, 0.28]} scale={[1.1, 0.9, 0.6]}>
            <sphereGeometry args={[0.12, 10, 8]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.1} metalness={0.12} />
          </mesh>
          <mesh position={[0.16, 0.08, 0.42]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color="#2563eb" roughness={0.1} metalness={0.12} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Small popped cylindrical security ink tag prop */
const PoppedInkTag: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.16, 0.11, 12]} />
      <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.78} roughness={0.28} />
    </mesh>
    <mesh position={[0.18, 0.06, 0.04]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.055, 0.055, 0.22, 10]} />
      <meshStandardMaterial
        color="#1d4ed8"
        emissive="#1e40af"
        emissiveIntensity={0.45}
        roughness={0.12}
      />
    </mesh>
    <mesh position={[0.34, 0.036, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.14, 12]} />
      <meshStandardMaterial color="#2563eb" roughness={0.1} metalness={0.1} />
    </mesh>
  </group>
);

export interface MuseumCrownCaseProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  variant: 'intact' | 'empty' | 'restored';
  label?: string;
}

/**
 * Hero Centerpiece: Tall clear-glass crown display case on a rounded marble-and-gold pedestal.
 * Variants:
 * - 'intact'   -> locked glass case holding gleaming royal crown on clean crimson cushion
 * - 'empty'    -> glass hood tilted open ajar, open padlock, bright blue ink smear & popped tag
 * - 'restored' -> locked spotless case with real gold crown & subtle golden shimmer ring
 */
export const MuseumCrownCase: React.FC<MuseumCrownCaseProps> = ({
  position = [0, 0, -2.2],
  rotation = [0, 0, 0],
  scale = 1,
  variant,
  label,
}) => {
  const frame = useCurrentFrame();
  const isEmpty = variant === 'empty';
  const isRestored = variant === 'restored';
  const plaqueTex = useMemo(
    () => makePedestalPlaqueTexture(label || 'ROYAL CROWN'),
    [label],
  );
  useEffect(() => () => plaqueTex.dispose(), [plaqueTex]);

  const shimmerRot = frame * 0.03;
  const shimmerPulse = 0.65 + Math.sin(frame * 0.12) * 0.25;

  return (
    <group position={position} rotation={rotation} scale={scale} name={`MuseumCrownCase_${variant}`}>
      {/* Contact shadow disc */}
      <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.55, 24]} />
        <meshBasicMaterial color="#0b1412" transparent opacity={0.36} depthWrite={false} />
      </mesh>

      {/* Stepped rounded cream marble & brass pedestal */}
      <RBox args={[2.5, 0.34, 2.5]} radius={0.09} position={[0, 0.17, 0]}>
        <NoiseMaterial kind="stucco" color="#ded4c0" roughness={0.44} />
      </RBox>
      <RBox args={[2.22, 0.24, 2.22]} radius={0.06} position={[0, 0.44, 0]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.82} roughness={0.28} />
      </RBox>
      <RBox args={[1.95, 1.72, 1.95]} radius={0.1} position={[0, 1.4, 0]}>
        <NoiseMaterial kind="stucco" color="#ece4d3" roughness={0.46} />
      </RBox>
      {/* Inset decorative emerald marble side accents */}
      <RBox args={[1.52, 1.24, 2.02]} radius={0.04} position={[0, 1.4, 0]}>
        <NoiseMaterial kind="stucco" color="#21423a" roughness={0.36} />
      </RBox>
      <RBox args={[2.02, 1.24, 1.52]} radius={0.04} position={[0, 1.4, 0]}>
        <NoiseMaterial kind="stucco" color="#21423a" roughness={0.36} />
      </RBox>
      {/* Pedestal top cap */}
      <RBox args={[2.24, 0.26, 2.24]} radius={0.07} position={[0, 2.38, 0]}>
        <NoiseMaterial kind="metal" color="#d4af37" metalness={0.82} roughness={0.25} />
      </RBox>
      <RBox args={[2.02, 0.12, 2.02]} radius={0.04} position={[0, 2.55, 0]}>
        <NoiseMaterial kind="stucco" color="#203d35" roughness={0.36} />
      </RBox>

      {/* Clean brass front plaque */}
      <mesh position={[0, 1.4, 1.03]}>
        <planeGeometry args={[1.38, 0.36]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.38} />
      </mesh>

      {/* Plump crimson velvet cushion */}
      <RBox args={[1.32, 0.28, 1.28]} radius={0.12} position={[0, 2.74, 0]}>
        <NoiseMaterial kind="fabric" color="#8c1d28" repeat={[2, 2]} roughness={0.88} />
      </RBox>
      {/* Corner gold tassels on cushion */}
      {([
        [-0.64, -0.62],
        [0.64, -0.62],
        [-0.64, 0.62],
        [0.64, 0.62],
      ] as Array<[number, number]>).map(([tx, tz], i) => (
        <mesh key={i} position={[tx, 2.66, tz]}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <NoiseMaterial kind="metal" color="#f5c518" metalness={0.85} roughness={0.24} />
        </mesh>
      ))}

      {/* Crown inside intact or restored case */}
      {!isEmpty && (
        <group position={[0, 2.86, 0]}>
          <OrnateGoldCrownMesh scale={1.18} />
        </group>
      )}

      {/* Golden celebratory shimmer ring on restored case */}
      {isRestored && (
        <group position={[0, 2.95, 0]} rotation={[Math.PI / 2, 0, shimmerRot]}>
          <mesh>
            <torusGeometry args={[0.88, 0.032, 10, 32]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#facc15"
              emissiveIntensity={shimmerPulse * 1.4}
              transparent
              opacity={0.85}
            />
          </mesh>
          {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0]}>
              <octahedronGeometry args={[0.09, 0]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fde047"
                emissiveIntensity={1.6}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Bright royal-blue security ink smear & popped silver ink tag when empty! */}
      {isEmpty && (
        <group>
          <mesh position={[0.14, 2.89, 0.06]} scale={[1.35, 1, 0.92]} rotation={[-Math.PI / 2, 0, 0.3]}>
            <circleGeometry args={[0.38, 18]} />
            <meshStandardMaterial
              color="#1d4ed8"
              emissive="#1e40af"
              emissiveIntensity={0.25}
              roughness={0.08}
              metalness={0.14}
            />
          </mesh>
          <mesh position={[-0.28, 2.89, 0.28]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.16, 12]} />
            <meshStandardMaterial color="#2563eb" roughness={0.08} metalness={0.12} />
          </mesh>
          {/* Continuous ink spill flowing over top brass lip & flat streak down front face */}
          <RBox args={[0.14, 0.025, 0.36]} radius={0.01} position={[0.36, 2.52, 0.96]} castShadow={false}>
            <meshStandardMaterial color="#1d4ed8" roughness={0.08} metalness={0.14} />
          </RBox>
          <mesh position={[0.36, 2.39, 1.128]} scale={[0.85, 1.9, 0.2]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.08} metalness={0.14} />
          </mesh>
          <PoppedInkTag position={[-0.45, 2.61, 0.86]} rotation={[0, 0.55, 0]} />
        </group>
      )}

      {/* Brass front lock hasp & padlock (clearly clear of brass rim; hanging askew when empty!) */}
      <group
        position={[0, 2.6, 1.12]}
        rotation={isEmpty ? [0.18, 0.28, 0.42] : [0, 0, 0]}
      >
        <mesh position={[0, 0.14, 0]}>
          <torusGeometry args={[0.095, 0.025, 8, 16, Math.PI]} />
          <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
        </mesh>
        <RBox args={[0.24, 0.24, 0.1]} radius={0.04} position={[0, -0.02, 0]}>
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.86} roughness={0.24} />
        </RBox>
      </group>

      {/* Rear brass hinge knuckles attaching glass hood physically to pedestal */}
      {[-0.56, 0.56].map((hx, i) => (
        <mesh key={i} position={[hx, 2.61, -0.88]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.065, 0.065, 0.34, 10]} />
          <NoiseMaterial kind="metal" color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}

      {/* Glass display hood (hinged slightly open -0.24 rad when 'empty' so posts stay visibly anchored!) */}
      <group
        position={[0, 2.6, -0.88]}
        rotation={[isEmpty ? -0.24 : 0, 0, 0]}
      >
        <group position={[0, 0, 0.88]}>
          {/* 4 corner gold frame posts */}
          {([
            [-0.86, -0.86],
            [0.86, -0.86],
            [-0.86, 0.86],
            [0.86, 0.86],
          ] as Array<[number, number]>).map(([px, pz], i) => (
            <RBox key={i} args={[0.09, 1.98, 0.09]} radius={0.025} position={[px, 0.99, pz]} castShadow={false}>
              <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
            </RBox>
          ))}
          {/* Top gold perimeter rim */}
          <RBox args={[1.82, 0.1, 0.1]} radius={0.025} position={[0, 1.98, 0.86]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          <RBox args={[1.82, 0.1, 0.1]} radius={0.025} position={[0, 1.98, -0.86]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          <RBox args={[0.1, 0.1, 1.82]} radius={0.025} position={[-0.86, 1.98, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          <RBox args={[0.1, 0.1, 1.82]} radius={0.025} position={[0.86, 1.98, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          {/* Bottom gold perimeter rim so tilted-open glass box reads solid (not dangling stilts) */}
          <RBox args={[1.82, 0.09, 0.1]} radius={0.025} position={[0, 0.045, 0.86]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          <RBox args={[1.82, 0.09, 0.1]} radius={0.025} position={[0, 0.045, -0.86]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          <RBox args={[0.1, 0.09, 1.82]} radius={0.025} position={[-0.86, 0.045, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          <RBox args={[0.1, 0.09, 1.82]} radius={0.025} position={[0.86, 0.045, 0]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.86} roughness={0.24} />
          </RBox>
          {/* Clear glass panes */}
          <mesh position={[0, 0.98, 0.86]} castShadow={false}>
            <planeGeometry args={[1.64, 1.9]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.06} metalness={0.12} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.98, -0.86]} castShadow={false}>
            <planeGeometry args={[1.64, 1.9]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.06} metalness={0.12} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[-0.86, 0.98, 0]} rotation={[0, Math.PI / 2, 0]} castShadow={false}>
            <planeGeometry args={[1.64, 1.9]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.06} metalness={0.12} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.86, 0.98, 0]} rotation={[0, Math.PI / 2, 0]} castShadow={false}>
            <planeGeometry args={[1.64, 1.9]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.06} metalness={0.12} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.98, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow={false}>
            <planeGeometry args={[1.64, 1.64]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.16} roughness={0.06} metalness={0.12} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export interface FakePlasticCrownProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  label?: string;
}

/**
 * Cheap hollow shiny-yellow toy crown tilted on the floor with a red-and-white "$12" price tag attached.
 */
export const FakePlasticCrown: React.FC<FakePlasticCrownProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  label = '$12',
}) => {
  const tagTex = useMemo(() => makePriceTagTexture(label), [label]);
  const stringGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.22, 0.16),
      new THREE.Vector3(0.49, 0.16, 0.29),
      new THREE.Vector3(0.65, 0.21, 0.4),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.014, 6, false);
  }, []);
  useEffect(() => {
    return () => {
      tagTex.dispose();
      stringGeo.dispose();
    };
  }, [tagTex, stringGeo]);

  return (
    <group position={position} rotation={rotation} scale={scale} name="FakePlasticCrown">
      {/* Grounded tilted cheap plastic crown */}
      <group position={[0, 0.32, 0]} rotation={[0.24, 0.35, 0.34]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.41, 0.36, 0.28, 18, 1, true]} />
          <meshStandardMaterial color="#fde047" roughness={0.28} metalness={0.04} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.36, 0.032, 8, 18]} />
          <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.41, 0.024, 8, 18]} />
          <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.05} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, ang, 0]}>
              {/* Seated neatly upright along upper band rim */}
              <mesh position={[0.4, 0.26, 0]} castShadow>
                <coneGeometry args={[0.105, 0.26, 6]} />
                <meshStandardMaterial color="#fde047" roughness={0.28} metalness={0.04} />
              </mesh>
              <mesh position={[0.4, 0.39, 0]}>
                <sphereGeometry args={[0.042, 8, 8]} />
                <meshStandardMaterial color="#fef08a" roughness={0.28} metalness={0.05} />
              </mesh>
              {/* Painted fake plastic bead */}
              <mesh position={[0.4, 0.0, 0]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? '#ef4444' : '#22c55e'}
                  roughness={0.34}
                  metalness={0.0}
                />
              </mesh>
            </group>
          );
        })}
      </group>
      {/* Thin twine string ending at the LEFT edge of the tag (never overlaps "$12"!) */}
      <mesh geometry={stringGeo}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
      </mesh>
      <group position={[0.98, 0.18, 0.38]} rotation={[-0.7, 0, -0.15]}>
        <RBox args={[0.68, 0.44, 0.035]} radius={0.012} castShadow={false}>
          <meshStandardMaterial color="#ffffff" roughness={0.65} />
        </RBox>
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.64, 0.4]} />
          <meshStandardMaterial map={tagTex} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
};

export interface RealGoldCrownProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  label?: string;
}

/** Standalone heavy gleaming gold-and-diamond royal crown. */
export const RealGoldCrown: React.FC<RealGoldCrownProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  label,
}) => (
  <group position={position} rotation={rotation} scale={scale} name="RealGoldCrown">
    <OrnateGoldCrownMesh scale={1.15} inkStain={label === 'ink'} />
  </group>
);

export interface InkStainedDuffelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  label?: string;
}

/**
 * Rounded open leather duffel bag leaking bright royal-blue security ink,
 * corner of the real gold crown peeking out, and ink-smudged printed receipt beside it!
 */
export const InkStainedDuffel: React.FC<InkStainedDuffelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  label = 'MUSEUM SHOP',
}) => {
  const receiptTex = useMemo(() => makeReceiptTexture(label, true, 'blake'), [label]);
  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 0.72, 0.36),
      new THREE.Vector3(-0.22, 1.05, 0.48),
      new THREE.Vector3(0.22, 1.05, 0.48),
      new THREE.Vector3(0.36, 0.72, 0.36),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.048, 8, false);
  }, []);
  const handleGeoBack = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 0.72, -0.36),
      new THREE.Vector3(-0.22, 1.05, -0.48),
      new THREE.Vector3(0.22, 1.05, -0.48),
      new THREE.Vector3(0.36, 0.72, -0.36),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.048, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      receiptTex.dispose();
      handleGeo.dispose();
      handleGeoBack.dispose();
    };
  }, [receiptTex, handleGeo, handleGeoBack]);

  return (
    <group position={position} rotation={rotation} scale={scale} name="InkStainedDuffel">
      {/* Grounded glossy blue ink puddle leaking beneath duffel */}
      <mesh position={[0.25, 0.032, 0.56]} scale={[1.3, 1, 0.9]} rotation={[-Math.PI / 2, 0, 0.2]}>
        <circleGeometry args={[0.58, 20]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.08} metalness={0.14} />
      </mesh>
      <mesh position={[-0.35, 0.034, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.24, 14]} />
        <meshStandardMaterial color="#2563eb" roughness={0.08} metalness={0.14} />
      </mesh>

      {/* Plump rounded dark leather duffel body */}
      <RBox args={[1.62, 0.86, 0.94]} radius={0.28} position={[0, 0.43, 0]}>
        <NoiseMaterial kind="fabric" color="#291f1a" repeat={[2, 1]} roughness={0.62} />
      </RBox>
      {/* Rounded end caps */}
      {[-0.74, 0.74].map((ex, i) => (
        <mesh key={i} position={[ex, 0.43, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.41, 0.41, 0.22, 16]} />
          <NoiseMaterial kind="fabric" color="#1e1714" roughness={0.58} />
        </mesh>
      ))}
      {/* Open top flaps pulled apart */}
      <RBox args={[1.18, 0.1, 0.36]} radius={0.04} position={[0, 0.88, -0.34]} rotation={[-0.58, 0, 0]}>
        <NoiseMaterial kind="fabric" color="#241b16" roughness={0.64} />
      </RBox>
      <RBox args={[1.18, 0.1, 0.36]} radius={0.04} position={[0, 0.88, 0.34]} rotation={[0.58, 0, 0]}>
        <NoiseMaterial kind="fabric" color="#241b16" roughness={0.64} />
      </RBox>
      {/* Dark interior recess */}
      <RBox args={[1.16, 0.12, 0.56]} radius={0.04} position={[0, 0.8, 0]}>
        <meshStandardMaterial color="#0f1115" roughness={0.95} />
      </RBox>

      {/* Straps & brass clips */}
      <mesh geometry={handleGeo} castShadow>
        <NoiseMaterial kind="fabric" color="#3b2618" roughness={0.55} />
      </mesh>
      <mesh geometry={handleGeoBack} castShadow>
        <NoiseMaterial kind="fabric" color="#3b2618" roughness={0.55} />
      </mesh>

      {/* Real gold crown peeking clearly out of the open bag! */}
      <group position={[0.16, 0.66, 0.04]} rotation={[0.22, -0.35, -0.28]}>
        <OrnateGoldCrownMesh scale={1.08} inkStain />
      </group>

      {/* Bright royal-blue security ink stains soaking across duffel seam */}
      <mesh position={[0.32, 0.64, 0.43]} scale={[1.35, 0.9, 0.45]}>
        <sphereGeometry args={[0.22, 12, 10]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.1} metalness={0.12} />
      </mesh>
      <mesh position={[0.42, 0.35, 0.47]} scale={[0.9, 1.4, 0.35]}>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#2563eb" roughness={0.1} metalness={0.12} />
      </mesh>

      {/* Clean white receipt slip with blue ink smudge lying beside duffel */}
      <group position={[-1.08, 0.04, 0.55]} rotation={[-Math.PI / 2, 0, 0.34]}>
        <RBox args={[0.52, 0.76, 0.024]} radius={0.008} castShadow={false}>
          <meshStandardMaterial color="#faf8f2" roughness={0.78} />
        </RBox>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.48, 0.72]} />
          <meshStandardMaterial map={receiptTex} roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
};

export interface BlueInkSplashProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

function makeInkPuddleGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const pts = [
    new THREE.Vector2(0.0, 0.78),
    new THREE.Vector2(0.42, 0.68),
    new THREE.Vector2(0.76, 0.34),
    new THREE.Vector2(0.72, -0.18),
    new THREE.Vector2(0.44, -0.58),
    new THREE.Vector2(-0.08, -0.72),
    new THREE.Vector2(-0.56, -0.5),
    new THREE.Vector2(-0.82, -0.06),
    new THREE.Vector2(-0.62, 0.44),
    new THREE.Vector2(-0.28, 0.68),
  ];
  shape.moveTo(pts[0].x, pts[0].y);
  shape.splineThru([...pts.slice(1), pts[0]]);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 24,
  });
  return geo;
}

/**
 * Grounded glossy royal-blue security ink puddle, non-overlapping droplets, and popped security tag.
 */
export const BlueInkSplash: React.FC<BlueInkSplashProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const puddleGeo = useMemo(() => makeInkPuddleGeo(), []);
  useEffect(() => () => puddleGeo.dispose(), [puddleGeo]);

  return (
    <group position={position} rotation={rotation} scale={scale} name="BlueInkSplash">
      {/* Single smooth organic beveled puddle (zero z-fighting or sharp polygon spikes) */}
      <mesh geometry={puddleGeo} position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial
          color="#1d4ed8"
          emissive="#1e3a8a"
          emissiveIntensity={0.22}
          roughness={0.09}
          metalness={0.14}
        />
      </mesh>
      {/* 5 clean non-overlapping scattered rounded droplets */}
      {([
        [-0.96, 0.46, 0.14],
        [1.02, -0.22, 0.12],
        [-0.22, 0.98, 0.13],
        [0.48, 0.88, 0.095],
        [-0.86, -0.58, 0.1],
      ] as Array<[number, number, number]>).map(([dx, dz, r], i) => (
        <mesh key={i} position={[dx, 0.032, dz]}>
          <cylinderGeometry args={[r, r * 1.06, 0.016, 14]} />
          <meshStandardMaterial
            color="#2563eb"
            emissive="#1e3a8a"
            emissiveIntensity={0.2}
            roughness={0.09}
            metalness={0.14}
          />
        </mesh>
      ))}
      <PoppedInkTag position={[0.78, 0.018, 0.56]} rotation={[0, -0.48, 0]} />
    </group>
  );
};

export interface MuseumStatueProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/**
 * Tall classic white-marble knight trophy statue atop a paneled plinth (zero sharp boxGeometry).
 */
export const MuseumStatue: React.FC<MuseumStatueProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} rotation={rotation} scale={scale} name="MuseumStatue">
    {/* Stepped marble plinth */}
    <RBox args={[2.25, 0.34, 2.25]} radius={0.08} position={[0, 0.17, 0]}>
      <NoiseMaterial kind="stucco" color="#ded4c0" roughness={0.5} />
    </RBox>
    <RBox args={[1.92, 1.72, 1.92]} radius={0.09} position={[0, 1.2, 0]}>
      <NoiseMaterial kind="stucco" color="#ece5d6" roughness={0.48} />
    </RBox>
    <RBox args={[1.45, 1.18, 1.98]} radius={0.04} position={[0, 1.2, 0]}>
      <NoiseMaterial kind="stucco" color="#294840" roughness={0.4} />
    </RBox>
    <RBox args={[2.12, 0.24, 2.12]} radius={0.06} position={[0, 2.18, 0]}>
      <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.78} roughness={0.3} />
    </RBox>

    {/* Sculpted white marble armored knight figure */}
    <group position={[0, 2.3, 0]}>
      {/* Boots/greaves + grounded base sabatons */}
      <mesh position={[-0.3, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.24, 1.44, 14]} />
        <NoiseMaterial kind="stucco" color="#f3f1ec" roughness={0.42} />
      </mesh>
      <mesh position={[0.3, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.24, 1.44, 14]} />
        <NoiseMaterial kind="stucco" color="#f3f1ec" roughness={0.42} />
      </mesh>
      <RBox args={[0.42, 0.18, 0.62]} radius={0.08} position={[-0.3, 0.09, 0.1]}>
        <NoiseMaterial kind="stucco" color="#e8e4db" roughness={0.44} />
      </RBox>
      <RBox args={[0.42, 0.18, 0.62]} radius={0.08} position={[0.3, 0.09, 0.1]}>
        <NoiseMaterial kind="stucco" color="#e8e4db" roughness={0.44} />
      </RBox>
      {/* Draped waist tabard & gold belt */}
      <RBox args={[0.96, 0.68, 0.58]} radius={0.14} position={[0, 1.56, 0]}>
        <NoiseMaterial kind="stucco" color="#ebe8e0" roughness={0.44} />
      </RBox>
      <RBox args={[1.08, 0.16, 0.66]} radius={0.05} position={[0, 1.88, 0]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.78} roughness={0.3} />
      </RBox>
      {/* Chest armor cuirass */}
      <RBox args={[1.18, 1.12, 0.68]} radius={0.2} position={[0, 2.38, 0]}>
        <NoiseMaterial kind="stucco" color="#f5f3ee" roughness={0.4} />
      </RBox>
      {/* Sculpted shoulder pauldrons */}
      {[-0.72, 0.72].map((sx, i) => (
        <mesh key={i} position={[sx, 2.74, 0]} castShadow>
          <sphereGeometry args={[0.33, 14, 12]} />
          <NoiseMaterial kind="stucco" color="#f0ede6" roughness={0.42} />
        </mesh>
      ))}
      {/* Sculpted arms angled FORWARD to grip shield (left) and sword hilt (right) */}
      <mesh position={[-0.74, 2.22, 0.15]} rotation={[-0.26, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.17, 0.15, 1.08, 12]} />
        <NoiseMaterial kind="stucco" color="#f3f1ec" roughness={0.42} />
      </mesh>
      <mesh position={[0.74, 2.22, 0.15]} rotation={[-0.26, 0, -0.08]} castShadow>
        <cylinderGeometry args={[0.17, 0.15, 1.08, 12]} />
        <NoiseMaterial kind="stucco" color="#f3f1ec" roughness={0.42} />
      </mesh>
      {/* Sculpted marble gauntlets/fists */}
      <mesh position={[-0.78, 1.72, 0.3]} castShadow>
        <sphereGeometry args={[0.18, 12, 10]} />
        <NoiseMaterial kind="stucco" color="#ebe8e0" roughness={0.42} />
      </mesh>
      <mesh position={[0.78, 1.72, 0.3]} castShadow>
        <sphereGeometry args={[0.18, 12, 10]} />
        <NoiseMaterial kind="stucco" color="#ebe8e0" roughness={0.42} />
      </mesh>
      {/* Crested knight helm + subtle visor slit */}
      <mesh position={[0, 3.3, 0]} castShadow>
        <sphereGeometry args={[0.42, 16, 14]} />
        <NoiseMaterial kind="stucco" color="#f5f3ee" roughness={0.38} />
      </mesh>
      <RBox args={[0.52, 0.09, 0.12]} radius={0.03} position={[0, 3.28, 0.38]}>
        <NoiseMaterial kind="stucco" color="#6c706b" roughness={0.62} />
      </RBox>
      <RBox args={[0.14, 0.42, 0.66]} radius={0.06} position={[0, 3.7, -0.04]}>
        <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.8} roughness={0.28} />
      </RBox>
      {/* Heraldic marble shield gripped squarely on left forearm */}
      <group position={[-0.78, 1.76, 0.48]} rotation={[0, 0.22, 0]}>
        <RBox args={[0.78, 1.08, 0.14]} radius={0.09}>
          <NoiseMaterial kind="stucco" color="#e8e4db" roughness={0.42} />
        </RBox>
        <mesh position={[0, 0.04, 0.09]}>
          <octahedronGeometry args={[0.19, 0]} />
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.85} roughness={0.24} />
        </mesh>
      </group>
      {/* Ceremonial sword anchored directly INSIDE the sculpted right fist at [0.78, 1.72, 0.3] */}
      <group position={[0.78, 1.72, 0.3]}>
        {/* Pommel beneath fist */}
        <mesh position={[0, -0.26, 0]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <NoiseMaterial kind="metal" color="#b8923a" metalness={0.86} roughness={0.24} />
        </mesh>
        {/* Hilt passing straight through fist */}
        <mesh position={[0, -0.02, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.05, 0.44, 10]} />
          <NoiseMaterial kind="metal" color="#9e7b2f" metalness={0.84} roughness={0.28} />
        </mesh>
        {/* Crossguard right above fist */}
        <RBox args={[0.52, 0.1, 0.12]} radius={0.04} position={[0, 0.22, 0]}>
          <NoiseMaterial kind="metal" color="#c9a24b" metalness={0.86} roughness={0.24} />
        </RBox>
        {/* Upright tapered steel/gold ceremonial blade */}
        <mesh position={[0, 1.28, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.075, 2.04, 8]} />
          <NoiseMaterial kind="metal" color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>
    </group>
  </group>
);

export interface VelvetRopeBarrierProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/**
 * Pair of rounded gold brass stanchions linked by a draped crimson velvet rope curve.
 */
export const VelvetRopeBarrier: React.FC<VelvetRopeBarrierProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const ropeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.5, 1.82, 0),
      new THREE.Vector3(-0.78, 1.24, 0),
      new THREE.Vector3(0, 1.06, 0),
      new THREE.Vector3(0.78, 1.24, 0),
      new THREE.Vector3(1.5, 1.82, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.075, 10, false);
  }, []);
  useEffect(() => () => ropeGeo.dispose(), [ropeGeo]);

  return (
    <group position={position} rotation={rotation} scale={scale} name="VelvetRopeBarrier">
      {[-1.58, 1.58].map((sx, i) => (
        <group key={i} position={[sx, 0, 0]}>
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.44, 0.18, 18]} />
            <NoiseMaterial kind="metal" color="#b8923a" metalness={0.86} roughness={0.26} />
          </mesh>
          <mesh position={[0, 1.02, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.09, 1.72, 12]} />
            <NoiseMaterial kind="metal" color="#d4af37" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.11, 0.028, 8, 16]} />
            <NoiseMaterial kind="metal" color="#b8923a" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 2.04, 0]}>
            <sphereGeometry args={[0.15, 14, 12]} />
            <NoiseMaterial kind="metal" color="#f5c518" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <mesh geometry={ropeGeo} castShadow>
        <NoiseMaterial kind="fabric" color="#8c1d28" repeat={[4, 1]} roughness={0.88} />
      </mesh>
    </group>
  );
};

export interface BrassMuseumKeyProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/**
 * Ornate shiny brass museum padlock key resting on a crimson velvet presentation tray.
 */
export const BrassMuseumKey: React.FC<BrassMuseumKeyProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} rotation={rotation} scale={scale} name="BrassMuseumKey">
    {/* Velvet tray base */}
    <RBox args={[1.38, 0.11, 0.72]} radius={0.05} position={[0, 0.055, 0]}>
      <NoiseMaterial kind="metal" color="#b8923a" metalness={0.8} roughness={0.28} />
    </RBox>
    <RBox args={[1.22, 0.06, 0.56]} radius={0.025} position={[0, 0.11, 0]}>
      <NoiseMaterial kind="fabric" color="#7f1d1d" roughness={0.9} />
    </RBox>
    {/* Oversized readable ornate brass key */}
    <group position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0.1]}>
      <mesh position={[-0.32, 0, 0]} castShadow>
        <torusGeometry args={[0.17, 0.042, 10, 18]} />
        <NoiseMaterial kind="metal" color="#f5c518" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.042, 0.038, 0.68, 10]} />
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Notched key teeth */}
      <RBox args={[0.07, 0.14, 0.04]} radius={0.015} position={[0.32, 0.09, 0]}>
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.92} roughness={0.18} />
      </RBox>
      <RBox args={[0.065, 0.19, 0.04]} radius={0.015} position={[0.42, 0.115, 0]}>
        <NoiseMaterial kind="metal" color="#eab308" metalness={0.92} roughness={0.18} />
      </RBox>
    </group>
  </group>
);

export interface OpenBackpackProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

/**
 * Rounded navy teen backpack resting open on floor/bench (for search reveal beat).
 */
export const OpenBackpack: React.FC<OpenBackpackProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#1e3a5f',
}) => (
  <group position={position} rotation={rotation} scale={scale} name="OpenBackpack">
    {/* Main rounded body */}
    <RBox args={[0.98, 1.05, 0.56]} radius={0.16} position={[0, 0.54, 0]}>
      <NoiseMaterial kind="fabric" color={color} repeat={[2, 2]} roughness={0.86} />
    </RBox>
    {/* Leather reinforced bottom */}
    <RBox args={[1.0, 0.2, 0.58]} radius={0.08} position={[0, 0.1, 0]}>
      <NoiseMaterial kind="fabric" color="#4a3122" roughness={0.72} />
    </RBox>
    {/* Front zip pocket */}
    <RBox args={[0.78, 0.44, 0.18]} radius={0.08} position={[0, 0.36, 0.3]}>
      <NoiseMaterial kind="fabric" color="#162c49" roughness={0.86} />
    </RBox>
    {/* Brass zipper strip */}
    <RBox args={[0.68, 0.045, 0.05]} radius={0.015} position={[0, 0.5, 0.39]}>
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.85} roughness={0.26} />
    </RBox>
    {/* Dark open interior cavity at top */}
    <RBox args={[0.78, 0.18, 0.38]} radius={0.05} position={[0, 1.0, 0]}>
      <meshStandardMaterial color="#0d1117" roughness={0.96} />
    </RBox>
    {/* Top flap swung wide open backward */}
    <RBox args={[0.88, 0.09, 0.52]} radius={0.04} position={[0, 1.18, -0.34]} rotation={[-1.08, 0, 0]}>
      <NoiseMaterial kind="fabric" color={color} roughness={0.86} />
    </RBox>
    {/* Shoulder straps curled behind bag */}
    {[-0.28, 0.28].map((sx, i) => (
      <RBox key={i} args={[0.16, 0.65, 0.09]} radius={0.04} position={[sx, 0.52, -0.32]} rotation={[0.25, 0, 0]}>
        <NoiseMaterial kind="fabric" color="#162c49" roughness={0.88} />
      </RBox>
    ))}
  </group>
);

export interface EvidenceReceiptProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  label?: string;
}

/**
 * Crisp printed white museum-shop receipt + yellow-red "$12 TOY" sticker card flat on floor/table.
 */
export const EvidenceReceipt: React.FC<EvidenceReceiptProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  label = 'MUSEUM SHOP',
}) => {
  const showInk = /blake|ink/i.test(label);
  const receiptMode = /blake/i.test(label) ? 'blake' : 'shop';
  const receiptTex = useMemo(
    () => makeReceiptTexture(label, showInk, receiptMode),
    [label, showInk, receiptMode],
  );
  const stickerTex = useMemo(() => makePriceTagTexture('$12'), []);
  useEffect(() => {
    return () => {
      receiptTex.dispose();
      stickerTex.dispose();
    };
  }, [receiptTex, stickerTex]);

  return (
    <group position={position} rotation={rotation} scale={scale} name="EvidenceReceipt">
      {/* Receipt slip */}
      <group position={[-0.28, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0.14]}>
        <RBox args={[0.62, 0.92, 0.025]} radius={0.01} castShadow={false}>
          <meshStandardMaterial color="#faf8f2" roughness={0.78} />
        </RBox>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.58, 0.88]} />
          <meshStandardMaterial map={receiptTex} roughness={0.72} />
        </mesh>
      </group>
      {/* Yellow-and-red "$12" sticker card nudged right so it never overlaps receipt text */}
      <group position={[0.58, 0.044, 0.14]} rotation={[-Math.PI / 2, 0, -0.22]}>
        <RBox args={[0.56, 0.36, 0.024]} radius={0.01} castShadow={false}>
          <meshStandardMaterial color="#fef08a" roughness={0.62} />
        </RBox>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.52, 0.32]} />
          <meshStandardMaterial map={stickerTex} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
};
