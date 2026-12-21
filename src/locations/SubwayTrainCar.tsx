import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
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

function makeLedRouteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, 768, 128);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 760, 120);
  // Subtle LED dot grid feel
  ctx.fillStyle = '#111827';
  for (let y = 12; y < 116; y += 8) {
    ctx.fillRect(10, y, 748, 2);
  }
  ctx.fillStyle = '#fb923c';
  ctx.shadowColor = '#f97316';
  ctx.shadowBlur = 12;
  ctx.font = '800 44px "Consolas", "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LINE 4  •  NEXT: DOWNTOWN  •  2 MIN', 384, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeRouteMapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 192);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#facc15';
  ctx.font = '800 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('METRO TRANSIT  •  NIGHT EXPRESS MAP', 18, 23);

  const drawLine = (y: number, color: string, stops: string[]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(472, y);
    ctx.stroke();
    stops.forEach((s, i) => {
      const x = 40 + (i / (stops.length - 1)) * 432;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '700 11px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s, x, y + 22);
    });
  };
  drawLine(78, '#2563eb', ['North', 'Oak', 'Midtown', 'Central', 'Bay']);
  drawLine(140, '#ef4444', ['West', 'Plaza', 'Downtown', 'Pier', 'East']);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeTransitAdTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.6, '#1e3a8a');
  grad.addColorStop(1, '#312e81');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Subtle accent bar
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, 14, 192);

  ctx.fillStyle = '#facc15';
  ctx.font = '900 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('MIDNIGHT EXPRESS', 34, 48);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SKIP TRAFFIC. RIDE LATE.', 34, 98);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('24/7 Service  •  Downtown ↔ Harbor Bay', 34, 138);

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(380, 122, 108, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 16px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LINE 4', 434, 149);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const BenchSection: React.FC<{
  position: [number, number, number];
  side: -1 | 1;
  length: number;
}> = ({position, side, length}) => (
  <group position={position}>
    {/* Recessed dark kickplate plinth (grounded at y=0) */}
    <RBox args={[0.84, 0.22, length - 0.24]} radius={0.08} position={[side * 0.14, 0.11, 0]}>
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.48} repeat={[1, 2]} />
    </RBox>
    {/* Base pedestal */}
    <RBox args={[0.92, 0.56, length - 0.16]} radius={0.08} position={[side * 0.1, 0.44, 0]}>
      <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.42} repeat={[1, 2]} />
    </RBox>
    {/* Seat cushion */}
    <RBox args={[1.08, 0.24, length]} radius={0.09} position={[0, 0.84, 0]}>
      <NoiseMaterial kind="fabric" color="#1e40af" roughness={0.82} repeat={[1, 3]} />
    </RBox>
    {/* Backrest */}
    <RBox args={[0.24, 1.05, length]} radius={0.09} position={[side * 0.44, 1.44, 0]}>
      <NoiseMaterial kind="fabric" color="#1d4ed8" roughness={0.82} repeat={[1, 3]} />
    </RBox>
    {/* Subtle seat divider ridges */}
    {[-length * 0.18, length * 0.18].map((dz, i) => (
      <RBox key={`div-${i}`} args={[1.1, 0.08, 0.08]} radius={0.08} position={[0.01, 0.94, dz]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.5} roughness={0.45} />
      </RBox>
    ))}
    {/* Stainless armrest divider caps */}
    {[-length / 2 + 0.08, length / 2 - 0.08].map((az, i) => (
      <RBox key={i} args={[0.95, 0.56, 0.12]} radius={0.08} position={[side * 0.04, 1.18, az]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.82} roughness={0.28} />
      </RBox>
    ))}
  </group>
);

const HangingStrap: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Clamp collar wrapping directly around horizontal grab rail */}
    <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.085, 0.085, 0.09, 12]} />
      <NoiseMaterial kind="metal" color="#64748b" metalness={0.78} roughness={0.28} />
    </mesh>
    {/* Woven strap stem connecting collar to handle */}
    <mesh position={[0, -0.24, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.48, 8]} />
      <NoiseMaterial kind="fabric" color="#cbd5e1" roughness={0.85} />
    </mesh>
    {/* Handle ring */}
    <mesh position={[0, -0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.12, 0.028, 8, 18]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.5} roughness={0.35} />
    </mesh>
  </group>
);

export interface SubwayTrainCarProps {
  /** Enable subtle overhead fluorescent flicker and moving tunnel light streaks */
  moving?: boolean;
  /** Optional tense red emergency accent tint */
  alertLights?: boolean;
}

/**
 * Night subway / train car (`src/locations/SubwayTrainCar.tsx`).
 * Generously scaled interior (x: ±5.2, z: -13.6..+13.6, y: 0..7.2) so Roblox characters
 * have full aisle clearance and cinematic 9:16 cameras never clip walls.
 */
export const SubwayTrainCar: React.FC<SubwayTrainCarProps> = ({
  moving = true,
  alertLights = false,
}) => {
  const frame = useCurrentFrame();
  const ledTex = useMemo(() => makeLedRouteTexture(), []);
  const mapTex = useMemo(() => makeRouteMapTexture(), []);
  const adTex = useMemo(() => makeTransitAdTexture(), []);

  useEffect(() => () => ledTex.dispose(), [ledTex]);
  useEffect(() => () => mapTex.dispose(), [mapTex]);
  useEffect(() => () => adTex.dispose(), [adTex]);

  // Subtle deterministic fluorescent flicker
  const flicker =
    moving && (frame % 73 === 0 || frame % 73 === 2 || frame % 139 === 0) ? 0.55 : 1.0;
  const tunnelOffset = moving ? ((frame * 0.42) % 14) - 7 : 0;

  return (
    <group>
      {/* Atmosphere & Lighting */}
      <color attach="background" args={['#070a10']} />
      <fog attach="fog" args={['#070a10', 16, 42]} />
      <ambientLight intensity={alertLights ? 0.28 : 0.36} color="#a5b4fc" />
      <hemisphereLight args={['#dbeafe', '#1e293b', 0.48]} />
      <pointLight
        position={[0, 6.2, -7.5]}
        intensity={alertLights ? 22 : 28 * flicker}
        distance={20}
        color={alertLights ? '#f87171' : '#e0f2fe'}
      />
      <pointLight
        position={[0, 6.2, 0.5]}
        intensity={alertLights ? 20 : 30}
        distance={20}
        color={alertLights ? '#fca5a5' : '#f1f5f9'}
      />
      <pointLight
        position={[0, 6.2, 8.2]}
        intensity={alertLights ? 18 : 24 * flicker}
        distance={20}
        color={alertLights ? '#f87171' : '#dbeafe'}
      />
      {/* Cool rim light from tunnel */}
      <directionalLight position={[10, 4, -8]} intensity={0.45} color="#38bdf8" />

      {/* Floor (speckled dark transit rubber) + subtle safety center strip (top <= 0.014) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10.8, 28.0]} />
        <NoiseMaterial kind="concrete" color="#334155" repeat={[4, 11]} bumpScale={0.07} roughness={0.78} />
      </mesh>
      <RBox args={[0.32, 0.024, 26.8]} radius={0.01} position={[0, 0.0, 0]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#64748b" repeat={[1, 12]} roughness={0.72} />
      </RBox>
      {/* Yellow door threshold tactile strips (top = 0.012) */}
      {[-5.0, 5.0].map((dz) => (
        <React.Fragment key={dz}>
          <RBox args={[0.68, 0.024, 3.4]} radius={0.01} position={[-4.55, 0.0, dz]} castShadow={false}>
            <NoiseMaterial kind="concrete" color="#eab308" repeat={[1, 3]} roughness={0.68} />
          </RBox>
          <RBox args={[0.68, 0.024, 3.4]} radius={0.01} position={[4.55, 0.0, dz]} castShadow={false}>
            <NoiseMaterial kind="concrete" color="#eab308" repeat={[1, 3]} roughness={0.68} />
          </RBox>
        </React.Fragment>
      ))}

      {/* Rounded carriage ceiling shell */}
      <mesh position={[0, 6.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.8, 28.0]} />
        <NoiseMaterial kind="metal" color="#475569" roughness={0.55} metalness={0.35} repeat={[4, 10]} />
      </mesh>
      {/* Upper curved cove shoulders */}
      {([-1, 1] as const).map((side) => (
        <RBox
          key={side}
          args={[2.2, 0.42, 27.6]}
          radius={0.14}
          position={[side * 4.45, 6.45, 0]}
          rotation={[0, 0, side * 0.42]}
        >
          <NoiseMaterial kind="metal" color="#cbd5e1" roughness={0.42} metalness={0.3} repeat={[1, 8]} />
        </RBox>
      ))}

      {/* Arched structural ribs along length */}
      {[-11.5, -7.2, -2.8, 2.8, 7.2, 11.5].map((rz) => (
        <group key={rz} position={[0, 0, rz]}>
          <RBox args={[0.26, 5.4, 0.34]} radius={0.08} position={[-5.02, 2.7, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.65} roughness={0.34} />
          </RBox>
          <RBox args={[0.26, 5.4, 0.34]} radius={0.08} position={[5.02, 2.7, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.65} roughness={0.34} />
          </RBox>
          <RBox args={[9.4, 0.32, 0.34]} radius={0.09} position={[0, 6.68, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.6} roughness={0.34} />
          </RBox>
        </group>
      ))}

      {/* Overhead ventilation grilles along center ceiling */}
      {[-9.2, -3.2, 3.2, 9.2].map((vz) => (
        <RBox key={`vent-${vz}`} args={[2.4, 0.12, 1.8]} radius={0.08} position={[0, 6.91, vz]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.68} roughness={0.44} />
        </RBox>
      ))}

      {/* Overhead fluorescent light strips */}
      {([-2.2, 2.2] as const).map((lx) =>
        [-8.5, -1.5, 5.5, 11.0].map((lz, i) => (
          <group key={`${lx}-${lz}`} position={[lx, 6.76, lz]}>
            {/* Metal diffuser housing flush on ceiling */}
            <RBox args={[0.56, 0.18, 4.55]} radius={0.08} position={[0, 0.08, 0]} castShadow={false}>
              <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.38} />
            </RBox>
            {/* Glowing lens */}
            <RBox args={[0.42, 0.12, 4.35]} radius={0.08} position={[0, -0.02, 0]} castShadow={false}>
              <meshStandardMaterial
                color={alertLights ? '#fecaca' : '#f8fafc'}
                emissive={alertLights ? '#ef4444' : '#e0f2fe'}
                emissiveIntensity={i === 0 ? 1.7 * flicker : 2.1}
                roughness={0.2}
              />
            </RBox>
          </group>
        )),
      )}

      {/* Side walls with recessed window bays & sliding doors */}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          {/* Lower dado wall */}
          <RBox args={[0.38, 2.35, 27.6]} radius={0.08} position={[side * 5.2, 1.18, 0]}>
            <NoiseMaterial kind="metal" color="#64748b" metalness={0.45} roughness={0.48} repeat={[8, 2]} />
          </RBox>
          {/* Upper window header */}
          <RBox args={[0.38, 1.35, 27.6]} radius={0.08} position={[side * 5.2, 5.55, 0]}>
            <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.32} roughness={0.42} repeat={[8, 1]} />
          </RBox>
          {/* Dark tinted exterior window glass */}
          {[-9.8, 0, 9.8].map((wz) => (
            <group key={wz} position={[side * 5.25, 3.62, wz]}>
              <mesh rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                <planeGeometry args={[5.4, 2.45]} />
                <meshStandardMaterial
                  color="#0f172a"
                  roughness={0.12}
                  metalness={0.85}
                  opacity={0.42}
                  transparent
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Window mullion bars */}
              <RBox args={[0.16, 2.55, 0.16]} radius={0.08} position={[side * -0.05, 0, 0]}>
                <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.32} />
              </RBox>
            </group>
          ))}
          {/* Sliding double doors at z = -5.0 and +5.0 */}
          {[-5.0, 5.0].map((dz) => (
            <group key={dz} position={[side * 5.02, 0, dz]}>
              {/* Door frame jambs & header */}
              <RBox args={[0.28, 5.1, 0.18]} radius={0.08} position={[side * -0.02, 2.55, -1.78]}>
                <NoiseMaterial kind="metal" color="#475569" metalness={0.68} roughness={0.3} />
              </RBox>
              <RBox args={[0.28, 5.1, 0.18]} radius={0.08} position={[side * -0.02, 2.55, 1.78]}>
                <NoiseMaterial kind="metal" color="#475569" metalness={0.68} roughness={0.3} />
              </RBox>
              <RBox args={[0.28, 0.2, 3.74]} radius={0.08} position={[side * -0.02, 5.06, 0]}>
                <NoiseMaterial kind="metal" color="#475569" metalness={0.68} roughness={0.3} />
              </RBox>
              {/* Low-profile floor door track strip (top = 0.012 <= 0.018) */}
              <RBox args={[0.28, 0.024, 3.6]} radius={0.01} position={[side * -0.06, 0.0, 0]} castShadow={false}>
                <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.38} />
              </RBox>
              {[-0.86, 0.86].map((leafZ, idx) => (
                <group key={idx} position={[0, 0, leafZ]}>
                  <RBox args={[0.22, 4.95, 1.62]} radius={0.08} position={[0, 2.48, 0]}>
                    <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.62} roughness={0.32} />
                  </RBox>
                  {/* Door rubber edge seal */}
                  <RBox args={[0.26, 4.95, 0.12]} radius={0.08} position={[0, 2.48, idx === 0 ? 0.78 : -0.78]}>
                    <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.88} />
                  </RBox>
                  {/* Door glass window */}
                  <RBox args={[0.26, 1.75, 0.88]} radius={0.08} position={[0, 3.35, 0]} castShadow={false}>
                    <meshStandardMaterial color="#0b1120" roughness={0.15} metalness={0.8} transparent opacity={0.65} />
                  </RBox>
                </group>
              ))}
              {/* Door indicator lamp above header */}
              <RBox args={[0.18, 0.16, 0.8]} radius={0.08} position={[side * -0.18, 5.24, 0]} castShadow={false}>
                <meshStandardMaterial color="#fef08a" emissive={alertLights ? '#ef4444' : '#f59e0b'} emissiveIntensity={1.6} />
              </RBox>
            </group>
          ))}

          {/* Route Map & Transit Ad panels in rounded bezel frames mounted flush on upper header */}
          {[-9.6, 0, 9.6].map((pz, idx) => {
            const panelTex = idx === 1 ? adTex : mapTex;
            return (
              <group key={pz} position={[side * 4.94, 5.42, pz]}>
                {/* Bezel frame seated flush against wall header (inner face at side * 5.01) */}
                <RBox args={[0.16, 1.2, 3.62]} radius={0.08} position={[0, 0, 0]} castShadow={false}>
                  <NoiseMaterial kind="metal" color="#1e293b" metalness={0.68} roughness={0.34} />
                </RBox>
                <mesh
                  position={[side * -0.09, 0, 0]}
                  rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[3.38, 1.02]} />
                  <meshStandardMaterial
                    map={panelTex}
                    emissive="#e2e8f0"
                    emissiveMap={panelTex}
                    emissiveIntensity={0.48}
                    roughness={0.28}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Bench seats (clear of doorways at ±5.0) */}
          <BenchSection position={[side * 4.25, 0, -9.8]} side={side} length={5.2} />
          <BenchSection position={[side * 4.25, 0, 0]} side={side} length={5.6} />
          <BenchSection position={[side * 4.25, 0, 9.8]} side={side} length={5.2} />

          {/* Vertical brushed steel grab poles near bench ends (x = ±3.25) with floor/ceiling flanges */}
          {[-7.2, -3.2, 3.2, 7.2].map((pz) => (
            <group key={pz} position={[side * 3.25, 0, pz]}>
              <mesh position={[0, 3.49, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 6.98, 12]} />
                <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.85} roughness={0.22} />
              </mesh>
              {/* Floor collar flange (top = 0.016 <= 0.018) */}
              <mesh position={[0, 0.008, 0]} receiveShadow>
                <cylinderGeometry args={[0.15, 0.17, 0.016, 12]} />
                <NoiseMaterial kind="metal" color="#475569" metalness={0.75} roughness={0.32} />
              </mesh>
              {/* Ceiling collar flange */}
              <mesh position={[0, 6.86, 0]}>
                <cylinderGeometry args={[0.16, 0.14, 0.14, 12]} />
                <NoiseMaterial kind="metal" color="#475569" metalness={0.75} roughness={0.32} />
              </mesh>
            </group>
          ))}

          {/* Overhead horizontal grab rails & vertical ceiling support brackets */}
          <mesh position={[side * 2.0, 5.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 25.0, 12]} />
            <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.88} roughness={0.22} />
          </mesh>
          {/* Vertical support brackets connecting grab rails up to arched structural ribs (y=6.68) */}
          {[-11.5, -7.2, -2.8, 2.8, 7.2, 11.5].map((rz) => (
            <group key={`rail-br-${rz}`} position={[side * 2.0, 0, rz]}>
              <mesh position={[0, 6.06, 0]}>
                <cylinderGeometry args={[0.045, 0.045, 1.24, 10]} />
                <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.8} roughness={0.26} />
              </mesh>
              <mesh position={[0, 6.62, 0]}>
                <cylinderGeometry args={[0.11, 0.09, 0.12, 10]} />
                <NoiseMaterial kind="metal" color="#475569" metalness={0.72} roughness={0.34} />
              </mesh>
            </group>
          ))}
          {[-10.2, -7.8, -5.4, -3.0, -0.6, 1.8, 4.2, 6.6, 9.0].map((sz) => (
            <HangingStrap key={sz} position={[side * 2.0, 5.42, sz]} />
          ))}
        </group>
      ))}

      {/* Back bulkhead wall (z = -13.6) with inter-car door & LED route display */}
      <group position={[0, 0, -13.6]}>
        <RBox args={[10.8, 7.2, 0.45]} radius={0.1} position={[0, 3.6, 0]}>
          <NoiseMaterial kind="metal" color="#475569" metalness={0.4} roughness={0.5} repeat={[4, 3]} />
        </RBox>
        {/* Gangway door */}
        <RBox args={[2.5, 4.85, 0.34]} radius={0.08} position={[0, 2.43, 0.22]}>
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.58} roughness={0.34} />
        </RBox>
        <RBox args={[1.35, 1.7, 0.38]} radius={0.08} position={[0, 3.4, 0.24]} castShadow={false}>
          <meshStandardMaterial color="#090e1a" roughness={0.15} metalness={0.85} />
        </RBox>
        {/* Emergency intercom box mounted flush on bulkhead */}
        <group position={[-2.2, 3.05, 0.28]}>
          <RBox args={[0.52, 0.86, 0.16]} radius={0.08} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.62} roughness={0.38} />
          </RBox>
          <RBox args={[0.16, 0.16, 0.12]} radius={0.08} position={[0, 0.2, 0.07]} castShadow={false}>
            <meshStandardMaterial color="#fecaca" emissive="#ef4444" emissiveIntensity={1.6} />
          </RBox>
        </group>
        {/* LED Route Display above door */}
        <RBox args={[5.8, 1.0, 0.26]} radius={0.08} position={[0, 5.55, 0.28]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.35} />
        </RBox>
        <mesh position={[0, 5.55, 0.418]}>
          <planeGeometry args={[5.35, 0.78]} />
          <meshStandardMaterial
            map={ledTex}
            emissive="#fb923c"
            emissiveMap={ledTex}
            emissiveIntensity={1.25}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Front bulkhead wall (z = +13.6) */}
      <group position={[0, 0, 13.6]}>
        <RBox args={[10.8, 7.2, 0.45]} radius={0.1} position={[0, 3.6, 0]}>
          <NoiseMaterial kind="metal" color="#475569" metalness={0.4} roughness={0.5} repeat={[4, 3]} />
        </RBox>
        <RBox args={[2.5, 4.85, 0.34]} radius={0.08} position={[0, 2.43, -0.22]}>
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.58} roughness={0.34} />
        </RBox>
      </group>

      {/* Stainless corner trash bin (right-back corner, clear of bench z=-12.4 and bulkhead z=-13.375) */}
      <group position={[4.05, 0, -12.92]}>
        <RBox args={[0.98, 0.14, 0.82]} radius={0.08} position={[0, 0.07, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.42} />
        </RBox>
        <RBox args={[0.92, 1.56, 0.76]} radius={0.12} position={[0, 0.88, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" metalness={0.72} roughness={0.32} />
        </RBox>
        <RBox args={[0.76, 0.34, 0.6]} radius={0.08} position={[0, 1.72, 0]}>
          <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.75} />
        </RBox>
        {/* Recessed chute opening */}
        <RBox args={[0.56, 0.18, 0.12]} radius={0.08} position={[0, 1.72, 0.28]} castShadow={false}>
          <NoiseMaterial kind="concrete" color="#020617" roughness={0.92} />
        </RBox>
      </group>

      {/* Exterior dark tunnel walls + passing glow streaks mounted flush on tunnel walls */}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          <mesh position={[side * 8.2, 3.6, 0]} rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <planeGeometry args={[42, 10]} />
            <NoiseMaterial kind="concrete" color="#0f172a" repeat={[14, 3]} roughness={0.95} />
          </mesh>
          {[-14, -7, 0, 7, 14].map((tz, i) => (
            <RBox
              key={i}
              args={[0.24, 0.28, 1.6]}
              radius={0.08}
              position={[side * 8.08, 4.1 + (i % 2) * 0.4, tz + tunnelOffset]}
              castShadow={false}
            >
              <meshStandardMaterial
                color={i % 2 === 0 ? '#fef3c7' : '#bae6fd'}
                emissive={i % 2 === 0 ? '#f59e0b' : '#38bdf8'}
                emissiveIntensity={2.2}
              />
            </RBox>
          ))}
        </group>
      ))}
    </group>
  );
};
