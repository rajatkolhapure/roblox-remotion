import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';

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
  radius = 0.1,
  segments = 4,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.28, args[1] * 0.28, args[2] * 0.28);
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

function makeWarningSignTexture(alertMode: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = alertMode ? '#ef4444' : '#eab308';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 744, 168);
  ctx.fillStyle = alertMode ? '#f87171' : '#facc15';
  ctx.font = '800 44px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(alertMode ? 'BREACH  •  LOCKDOWN' : 'CONTAINMENT SECTOR 04', 384, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SCPContainmentLabProps {
  alertMode?: boolean;
  accentColor?: string;
}

/**
 * High-security SCP / Anomaly containment chamber (interior bounds x: +-10.0, z: -10.5..+11.0, ceiling y=9.6).
 */
export const SCPContainmentLab: React.FC<SCPContainmentLabProps> = ({
  alertMode = false,
  accentColor = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const pulse = alertMode
    ? 1.4 + Math.abs(Math.sin(frame * 0.18)) * 2.2
    : 1.1 + Math.sin(frame * 0.08) * 0.35;

  const beaconColor = alertMode ? accentColor : '#38bdf8';
  const signTex = useMemo(() => makeWarningSignTexture(alertMode), [alertMode]);
  useEffect(() => {
    return () => {
      signTex.dispose();
    };
  }, [signTex]);

  return (
    <group>
      <RobloxSkybox mode="night" />
      <fog attach="fog" args={['#090d14', 14, 42]} />

      <ambientLight intensity={0.28} color="#94a3b8" />
      <directionalLight
        position={[4, 11, 6]}
        intensity={1.2}
        color="#cbd5e1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 7.5, -5.8]} color={beaconColor} intensity={alertMode ? 12 : 7} distance={18} />
      <pointLight position={[-6.5, 6.5, 2.0]} color="#38bdf8" intensity={4.5} distance={14} />
      <pointLight position={[6.5, 6.5, 2.0]} color="#38bdf8" intensity={4.5} distance={14} />

      {/* Reinforced Concrete Floor + Raised Containment Grate */}
      <RBox args={[24, 0.6, 25]} radius={0.08} position={[0, -0.3, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.78} metalness={0.25} repeat={[8, 8]} />
      </RBox>
      <RBox args={[5.8, 0.04, 5.2]} radius={0.02} position={[0, -0.005, -1.6]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#273449" roughness={0.5} metalness={0.62} repeat={[3, 3]} bumpScale={0.08} />
      </RBox>

      {/* Hazard Floor Striping Around Center Containment Zone */}
      {[-5.6, 5.6].map((x) => (
        <RBox key={`hstrip-${x}`} args={[0.35, 0.04, 14]} radius={0.015} position={[x, 0.02, -1]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#eab308" roughness={0.45} metalness={0.25} />
        </RBox>
      ))}
      <RBox args={[11.5, 0.04, 0.35]} radius={0.015} position={[0, 0.02, -6.2]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#eab308" roughness={0.45} metalness={0.25} />
      </RBox>

      {/* Back, Left, Right Reinforced Blast Walls & Ceiling */}
      <RBox args={[24, 10.6, 1.0]} radius={0.12} position={[0, 5.0, -11.5]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#111827" roughness={0.72} metalness={0.35} repeat={[6, 3]} />
      </RBox>
      <RBox args={[1.0, 10.6, 25]} radius={0.12} position={[-11.5, 5.0, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.74} metalness={0.35} repeat={[6, 3]} />
      </RBox>
      <RBox args={[1.0, 10.6, 25]} radius={0.12} position={[11.5, 5.0, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.74} metalness={0.35} repeat={[6, 3]} />
      </RBox>
      <RBox args={[24, 0.8, 25]} radius={0.1} position={[0, 10.2, 0]} castShadow={false} receiveShadow={false}>
        <NoiseMaterial kind="concrete" color="#0b1120" roughness={0.8} metalness={0.3} repeat={[6, 6]} />
      </RBox>

      {/* Overhead Ventilation Ducts & Steel Pipes */}
      {[-5.2, 5.2].map((px) => (
        <mesh key={`pipe-${px}`} position={[px, 8.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 22, 12]} />
          <NoiseMaterial kind="metal" color="#475569" roughness={0.36} metalness={0.74} />
        </mesh>
      ))}
      <RBox args={[2.2, 0.85, 21.5]} radius={0.08} position={[0, 9.25, 0]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#334155" roughness={0.42} metalness={0.68} />
      </RBox>

      {/* Structural Steel Ribs, Overhead Beams & Alert Beacons */}
      {[-8.5, -2.5, 3.5].map((z, idx) => (
        <group key={`rib-${idx}`}>
          <RBox args={[0.7, 9.8, 0.9]} radius={0.08} position={[-10.6, 4.9, z]}>
            <NoiseMaterial kind="metal" color="#334155" roughness={0.42} metalness={0.72} bumpScale={0.07} />
          </RBox>
          <RBox args={[0.7, 9.8, 0.9]} radius={0.08} position={[10.6, 4.9, z]}>
            <NoiseMaterial kind="metal" color="#334155" roughness={0.42} metalness={0.72} bumpScale={0.07} />
          </RBox>
          <RBox args={[21.2, 0.65, 0.72]} radius={0.07} position={[0, 9.5, z]} castShadow={false}>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.44} metalness={0.7} />
          </RBox>
          <mesh position={[-10.1, 7.6, z]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial
              color={beaconColor}
              emissive={beaconColor}
              emissiveIntensity={pulse}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[10.1, 7.6, z]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial
              color={beaconColor}
              emissive={beaconColor}
              emissiveIntensity={pulse}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Back-Wall Warning Sign & Heavy Containment Vault Door */}
      <group position={[0, 7.9, -10.72]}>
        <RBox args={[6.4, 1.55, 0.16]} radius={0.04} castShadow={false}>
          <NoiseMaterial kind="metal" color="#0f172a" roughness={0.38} metalness={0.72} />
        </RBox>
        <mesh position={[0, 0, 0.095]}>
          <planeGeometry args={[6.0, 1.32]} />
          <meshStandardMaterial map={signTex} emissive="#ffffff" emissiveMap={signTex} emissiveIntensity={0.4} />
        </mesh>
      </group>
      <RBox args={[5.4, 6.8, 0.6]} radius={0.14} position={[0, 3.4, -10.8]}>
        <NoiseMaterial kind="metal" color="#334155" roughness={0.35} metalness={0.78} bumpScale={0.09} />
      </RBox>
      <RBox args={[0.35, 6.2, 0.7]} radius={0.06} position={[0, 3.4, -10.7]}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.4} metalness={0.8} />
      </RBox>
      <group position={[1.1, 3.4, -10.42]}>
        <mesh>
          <torusGeometry args={[0.48, 0.07, 10, 20]} />
          <NoiseMaterial kind="metal" color="#eab308" roughness={0.36} metalness={0.68} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.16, 12]} />
          <NoiseMaterial kind="metal" color="#1e293b" roughness={0.35} metalness={0.8} />
        </mesh>
        {[0, Math.PI / 2].map((ang) => (
          <mesh key={ang} rotation={[0, 0, ang]}>
            <cylinderGeometry args={[0.045, 0.045, 0.92, 8]} />
            <NoiseMaterial kind="metal" color="#eab308" roughness={0.38} metalness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Glowing Containment Tubes with Torus Rings & Struts */}
      {[-6.2, 6.2].map((x, idx) => (
        <group key={`tube-${idx}`} position={[x, 0, -8.8]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[1.15, 1.25, 0.7, 20]} />
            <NoiseMaterial kind="metal" color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.12, 0.06, 10, 24]} />
            <NoiseMaterial kind="metal" color="#64748b" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0, 5.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.12, 0.06, 10, 24]} />
            <NoiseMaterial kind="metal" color="#64748b" roughness={0.3} metalness={0.8} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang) => (
            <mesh key={ang} position={[Math.cos(ang) * 1.06, 3.2, Math.sin(ang) * 1.06]}>
              <cylinderGeometry args={[0.055, 0.055, 5.0, 8]} />
              <NoiseMaterial kind="metal" color="#475569" roughness={0.34} metalness={0.78} />
            </mesh>
          ))}
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.92, 0.92, 5.2, 20]} />
            <meshStandardMaterial
              color={idx === 0 ? '#22d3ee' : beaconColor}
              emissive={idx === 0 ? '#0891b2' : beaconColor}
              emissiveIntensity={0.85}
              transparent
              opacity={0.45}
              roughness={0.12}
              metalness={0.1}
            />
          </mesh>
          <mesh position={[0, 6.0, 0]} castShadow>
            <cylinderGeometry args={[1.2, 1.15, 0.6, 20]} />
            <NoiseMaterial kind="metal" color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Corner Security Cameras */}
      {[-9.6, 9.6].map((cx, idx) => (
        <group key={`cam-${idx}`} position={[cx, 8.2, -9.6]} rotation={[0.35, cx < 0 ? 0.65 : -0.65, 0]}>
          <RBox args={[0.42, 0.32, 0.68]} radius={0.05} castShadow={false}>
            <NoiseMaterial kind="metal" color="#334155" roughness={0.38} metalness={0.72} />
          </RBox>
          <mesh position={[0.12, 0.08, 0.35]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.4} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Side Security Consoles */}
      {[-8.2, 8.2].map((x, idx) => (
        <group key={`console-${idx}`} position={[x, 0, 1.2]} rotation={[0, x < 0 ? 1.57 : -1.57, 0]}>
          <RBox args={[2.6, 1.3, 1.1]} radius={0.08} position={[0, 0.65, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} metalness={0.65} bumpScale={0.06} />
          </RBox>
          <RBox args={[2.2, 1.1, 0.14]} radius={0.04} position={[0, 1.95, -0.35]} rotation={[-0.2, 0, 0]}>
            <meshStandardMaterial
              color={alertMode ? '#ef4444' : '#0ea5e9'}
              emissive={alertMode ? '#dc2626' : '#0284c7'}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </RBox>
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};
