import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {StoryProp} from './StoryProps';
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

function makeClawMarqueeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 60px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOLD PRIZE', 256, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText('WIN $500', 256, 118);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeDeskSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 140);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 120);
  ctx.fillStyle = '#fde047';
  ctx.font = '900 58px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PRIZE DESK', 256, 72);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Towering Hero Setpiece: Giant Glass Claw Machine with animated gantry,
 * 3-prong claw, shiny gold prize box, glowing marquee bulbs, coin console,
 * and drop chute tray. Reacts to `currentBeatIndex` so the claw literally
 * drops, grabs, lifts, slides left, and drops the gold box into the tray!
 */
export const GiantClawMachine: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  currentBeatIndex?: number;
}> = ({
  position = [-2.2, 0, -4.6],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#dc2626',
  currentBeatIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const marqueeTex = useMemo(() => makeClawMarqueeTexture(), []);
  useEffect(() => () => marqueeTex.dispose(), [marqueeTex]);

  const b = currentBeatIndex;
  const bob = Math.sin(frame * 0.08);

  // Claw gantry X, Z & drop length inside glass tank (deck top Y = 2.65, ceiling rail Y = 7.05)
  let clawX = 0.0;
  let clawZ = 0.1;
  let cableLen = 1.1;
  let prongSpread = 0.42; // wider = open, smaller = gripping box
  let boxInClaw = false;
  let boxInTray = false;

  if (b < 29) {
    // Gentle idle drift hovering above the prize deck
    clawX = Math.sin(frame * 0.03) * 0.45;
    clawZ = Math.cos(frame * 0.025) * 0.25;
    cableLen = 1.05 + bob * 0.1;
    prongSpread = 0.44;
  } else if (b === 29 || b === 30) {
    // Aiming directly above the shiny gold box at (+0.65, 2.95, 0.2)
    clawX = 0.65;
    clawZ = 0.2;
    cableLen = b === 29 ? 1.1 : 1.55;
    prongSpread = 0.5;
  } else if (b === 31) {
    // Dropping straight down toward the gold box
    clawX = 0.65;
    clawZ = 0.2;
    cableLen = 3.15;
    prongSpread = 0.52;
  } else if (b === 32) {
    // CLANK! Grabbed the gold box tight!
    clawX = 0.65;
    clawZ = 0.2;
    cableLen = 3.2;
    prongSpread = 0.27;
    boxInClaw = true;
  } else if (b >= 33 && b <= 35) {
    // Lifted halfway/high up while Rocco panics and stomps the dead button
    clawX = 0.65;
    clawZ = 0.2;
    cableLen = b === 33 ? 2.15 : 1.35 + bob * 0.06;
    prongSpread = 0.27;
    boxInClaw = true;
  } else if (b >= 36 && b <= 38) {
    // Riding left straight over the prize chute at localX = -1.15
    const t = b === 36 ? 0.35 : b === 37 ? 0.72 : 1.0;
    clawX = 0.65 + (-1.15 - 0.65) * t;
    clawZ = 0.2;
    cableLen = 1.28;
    prongSpread = 0.27;
    boxInClaw = true;
  } else {
    // b >= 39: PLOP! Dropped cleanly into the prize tray!
    clawX = -1.15;
    clawZ = 0.2;
    cableLen = 1.2;
    prongSpread = 0.56;
    boxInTray = true;
  }

  const clawHeadY = 6.9 - cableLen;
  const goldBoxPos: [number, number, number] = boxInClaw
    ? [clawX, clawHeadY - 0.66, clawZ]
    : boxInTray
      ? [-1.12, 1.05, 1.32]
      : [0.65, 3.05, 0.2];

  const bulbPulse = (i: number) => {
    if (b >= 39) return 2.6; // all bulbs party-lit on win!
    return Math.floor(frame / 10) % 5 === i ? 2.5 : 0.9;
  };

  return (
    <group position={position} rotation={rotation} scale={scale} name="GiantClawMachine">
      {/* Grounded contact shadow pad */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 3.8]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Lower red cabinet base (height 2.65) */}
      <RBox args={[4.0, 2.6, 3.1]} radius={0.14} position={[0, 1.3, 0]}>
        <NoiseMaterial kind="metal" color={color} repeat={[2, 2]} metalness={0.32} roughness={0.38} />
      </RBox>
      {/* Gold decorative base stripe */}
      <RBox args={[4.08, 0.26, 3.18]} radius={0.05} position={[0, 2.52, 0]}>
        <NoiseMaterial kind="metal" color="#facc15" metalness={0.65} roughness={0.28} />
      </RBox>

      {/* Front prize pickup tray / chute opening (bottom-left) */}
      <RBox args={[1.55, 1.25, 0.45]} radius={0.08} position={[-1.12, 1.02, 1.44]}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.45} metalness={0.4} />
      </RBox>
      {/* Inner glow inside chute when won */}
      {boxInTray && (
        <mesh position={[-1.12, 1.05, 1.3]}>
          <sphereGeometry args={[0.68, 12, 10]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}

      {/* Control deck jutting forward */}
      <RBox args={[2.1, 0.42, 0.85]} radius={0.08} position={[0.78, 2.28, 1.62]} rotation={[0.14, 0, 0]}>
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.4} metalness={0.45} />
      </RBox>
      {/* Joystick + ball */}
      <mesh position={[0.25, 2.64, 1.72]}>
        <cylinderGeometry args={[0.05, 0.05, 0.42, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0.25, 2.88, 1.72]}>
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.8} />
      </mesh>
      {/* Glowing green PLAY / DROP button */}
      <mesh position={[1.1, 2.48, 1.72]}>
        <cylinderGeometry args={[0.18, 0.2, 0.14, 12]} />
        <meshStandardMaterial
          color={b === 31 ? '#facc15' : '#22c55e'}
          emissive={b === 31 ? '#facc15' : '#22c55e'}
          emissiveIntensity={b === 31 ? 2.4 : 1.3}
        />
      </mesh>
      {/* Coin slot */}
      <RBox args={[0.42, 0.56, 0.14]} radius={0.03} position={[0.78, 1.48, 1.56]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.35} />
      </RBox>
      <mesh position={[0.78, 1.52, 1.64]}>
        <boxGeometry args={[0.09, 0.22, 0.03]} />
        <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.6} />
      </mesh>

      {/* Prize floor deck inside glass */}
      <RBox args={[3.72, 0.18, 2.85]} radius={0.05} position={[0, 2.66, 0]}>
        <NoiseMaterial kind="wood" color="#1e293b" roughness={0.55} />
      </RBox>
      {/* Drop chute rim inside deck */}
      <RBox args={[1.38, 0.45, 1.25]} radius={0.05} position={[-1.15, 2.88, 0.2]}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.45} metalness={0.5} />
      </RBox>

      {/* Decorative small filler gift boxes inside tank */}
      {([
        [-0.08, 2.95, -0.7, '#38bdf8'],
        [1.22, 2.95, -0.68, '#a855f7'],
        [0.05, 2.95, 0.85, '#4ade80'],
        [1.35, 2.95, 0.78, '#fb7185'],
      ] as Array<[number, number, number, string]>).map(([px, py, pz, pc], i) => (
        <RBox key={i} args={[0.58, 0.52, 0.55]} radius={0.1} position={[px, py, pz]} rotation={[0, i * 0.45, 0]}>
          <NoiseMaterial kind="stucco" color={pc} roughness={0.72} />
        </RBox>
      ))}

      {/* === 4 CORNER STEEL POSTS === */}
      {([
        [-1.88, -1.42],
        [1.88, -1.42],
        [-1.88, 1.42],
        [1.88, 1.42],
      ] as Array<[number, number]>).map(([px, pz], i) => (
        <RBox key={i} args={[0.26, 4.75, 0.26]} radius={0.06} position={[px, 4.98, pz]}>
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.62} roughness={0.28} />
        </RBox>
      ))}

      {/* Translucent glass enclosure */}
      <mesh position={[0, 4.95, 1.45]}>
        <planeGeometry args={[3.56, 4.4]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} metalness={0.1} depthWrite={false} />
      </mesh>
      <mesh position={[-1.9, 4.95, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.68, 4.4]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} metalness={0.1} depthWrite={false} />
      </mesh>
      <mesh position={[1.9, 4.95, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.68, 4.4]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.14} roughness={0.08} metalness={0.1} depthWrite={false} />
      </mesh>
      {/* Back mirrored inner panel */}
      <mesh position={[0, 4.95, -1.46]}>
        <planeGeometry args={[3.6, 4.45]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.35} metalness={0.35} />
      </mesh>

      {/* === TOP MARQUEE CANOPY === */}
      <RBox args={[4.15, 1.25, 3.25]} radius={0.14} position={[0, 7.82, 0]}>
        <NoiseMaterial kind="metal" color={color} metalness={0.35} roughness={0.35} />
      </RBox>
      <mesh position={[0, 7.85, 1.64]}>
        <planeGeometry args={[3.65, 1.0]} />
        <meshStandardMaterial
          map={marqueeTex}
          emissiveMap={marqueeTex}
          emissive="#fef08a"
          emissiveIntensity={0.85}
          roughness={0.25}
        />
      </mesh>
      {/* 5 physical round bulbs along top rim (4 red + 1 green win bulb) */}
      {[-1.3, -0.65, 0, 0.65, 1.3].map((bx, i) => {
        const isWinBulb = i === 4 || b >= 39;
        const bc = isWinBulb ? '#4ade80' : '#f87171';
        return (
          <mesh key={i} position={[bx, 7.18, 1.62]}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color={bc} emissive={bc} emissiveIntensity={bulbPulse(i)} />
          </mesh>
        );
      })}

      {/* === GANTRY RAIL + ANIMATED CLAW === */}
      <RBox args={[3.6, 0.14, 0.2]} radius={0.04} position={[0, 7.0, clawZ]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.75} roughness={0.28} />
      </RBox>
      <RBox args={[0.42, 0.28, 0.42]} radius={0.05} position={[clawX, 6.95, clawZ]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.7} roughness={0.3} />
      </RBox>
      {/* Vertical steel cable */}
      <mesh position={[clawX, 6.9 - cableLen / 2, clawZ]}>
        <cylinderGeometry args={[0.045, 0.045, cableLen, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* 3-prong mechanical claw assembly (seamlessly joined pivot arms) */}
      <group position={[clawX, clawHeadY, clawZ]}>
        {/* Upper bell hub */}
        <mesh>
          <cylinderGeometry args={[0.18, 0.3, 0.28, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* Center collar */}
        <mesh position={[0, -0.14, 0]}>
          <sphereGeometry args={[0.18, 12, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.28} />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => {
          // Higher prongSpread = wider open; lower = gripping the gold box tightly
          const shoulderTilt = 0.32 + prongSpread * 0.72;
          const elbowBend = -(0.68 + prongSpread * 0.35);
          return (
            <group key={i} rotation={[0, ang, 0]}>
              {/* Shoulder pivot right inside the hub rim */}
              <group position={[0.16, -0.1, 0]} rotation={[0, 0, shoulderTilt]}>
                {/* Upper arm */}
                <mesh position={[0, -0.26, 0]}>
                  <cylinderGeometry args={[0.045, 0.04, 0.56, 8]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
                </mesh>
                {/* Elbow joint rivet */}
                <mesh position={[0, -0.52, 0]}>
                  <sphereGeometry args={[0.055, 8, 8]} />
                  <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
                </mesh>
                {/* Lower curved jaw pivoting from the elbow */}
                <group position={[0, -0.52, 0]} rotation={[0, 0, elbowBend]}>
                  <mesh position={[0, -0.22, 0]}>
                    <cylinderGeometry args={[0.038, 0.02, 0.46, 8]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                  </mesh>
                </group>
              </group>
            </group>
          );
        })}
      </group>

      {/* === SHINY GOLD PRIZE BOX ($500) === */}
      <group position={goldBoxPos}>
        <RBox args={[0.88, 0.72, 0.78]} radius={0.1}>
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.72} roughness={0.24} />
        </RBox>
        {/* Red ribbon band */}
        <RBox args={[0.92, 0.16, 0.82]} radius={0.03} position={[0, 0.04, 0]}>
          <NoiseMaterial kind="stucco" color="#ef4444" roughness={0.45} />
        </RBox>
        <RBox args={[0.18, 0.76, 0.82]} radius={0.03} position={[0, 0.02, 0]}>
          <NoiseMaterial kind="stucco" color="#ef4444" roughness={0.45} />
        </RBox>
        {/* Top bow jewel glow */}
        <mesh position={[0, 0.44, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Side brass plug socket facing +X toward the red cheat wire */}
      <RBox args={[0.18, 0.36, 0.36]} radius={0.04} position={[2.02, 0.42, 0.2]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.35} />
      </RBox>
      <mesh position={[2.11, 0.42, 0.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.08, 10]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.28} />
      </mesh>
    </group>
  );
};

/**
 * Custom Hero Setpiece: Rocco's Prize Desk with open side edge & big hidden
 * RED CHEAT FOOT BUTTON right by Rocco's black shoe!
 */
export const CheatButtonDesk: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  currentBeatIndex?: number;
}> = ({
  position = [5.1, 0, -4.9],
  rotation = [0, 0, 0],
  scale = 1,
  currentBeatIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const signTex = useMemo(() => makeDeskSignTexture(), []);
  useEffect(() => () => signTex.dispose(), [signTex]);

  const unplugged = currentBeatIndex >= 27;
  const stomped = currentBeatIndex === 35 || currentBeatIndex === 34;
  const buttonY = stomped ? 0.14 : 0.25;
  const glowIntensity = unplugged
    ? 0.2
    : stomped
      ? 2.8
      : 1.5 + Math.sin(frame * 0.16) * 0.4;

  return (
    <group position={position} rotation={rotation} scale={scale} name="CheatButtonDesk">
      {/* Main oak counter */}
      <RBox args={[3.6, 2.15, 1.55]} radius={0.1} position={[0, 1.075, 0]}>
        <NoiseMaterial kind="wood" color="#78350f" repeat={[2, 1]} roughness={0.68} />
      </RBox>
      {/* Cream polished countertop */}
      <RBox args={[3.82, 0.18, 1.76]} radius={0.06} position={[0, 2.22, 0]}>
        <NoiseMaterial kind="stucco" color="#fef3c7" roughness={0.42} />
      </RBox>
      {/* Front plaque */}
      <mesh position={[0, 1.25, 0.79]}>
        <planeGeometry args={[2.9, 0.8]} />
        <meshStandardMaterial map={signTex} roughness={0.35} />
      </mesh>
      {/* Countertop cash register / trophy / cups */}
      <RBox args={[0.92, 0.72, 0.72]} radius={0.06} position={[0.9, 2.66, -0.1]}>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.35} />
      </RBox>
      <RBox args={[0.62, 0.34, 0.12]} radius={0.03} position={[0.9, 3.08, -0.25]}>
        <meshStandardMaterial color="#4ade80" emissive="#4ade80" emissiveIntensity={1.1} />
      </RBox>
      <StoryProp type="trophy_cup" position={[-1.05, 2.31, 0.0]} scale={0.75} color="gold" />
      {/* Stack of ticket rolls */}
      <mesh position={[-0.25, 2.48, 0.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.18, 0.18, 0.28, 12]} />
        <meshStandardMaterial color="#facc15" roughness={0.6} />
      </mesh>

      {/* === HIDDEN RED CHEAT FOOT BUTTON (world [+3.05, 0, -3.90], beside front-left desk corner) === */}
      <group position={[-2.05, 0, 1.0]}>
        <RBox args={[0.98, 0.16, 0.98]} radius={0.06} position={[0, 0.08, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.35} />
        </RBox>
        <mesh position={[0, buttonY, 0]}>
          <cylinderGeometry args={[0.32, 0.35, 0.2, 16]} />
          <meshStandardMaterial
            color={unplugged ? '#7f1d1d' : '#ef4444'}
            emissive="#ef4444"
            emissiveIntensity={glowIntensity}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Thick bright red cheat wire connecting GiantClawMachine right socket [-0.14, 0.42, -4.40]
 * past the potted plant plug junction [+1.32, 0.12, -3.98] to the cheat button [+3.05, 0.12, -3.90].
 * Cleanly separates with a gleaming brass plug end once Maya pulls it (beat >= 27)!
 */
export const RedCheatWire: React.FC<{
  position?: [number, number, number];
  scale?: number;
  currentBeatIndex?: number;
}> = ({position = [0, 0, 0], scale = 1, currentBeatIndex = 0}) => {
  const frame = useCurrentFrame();
  const unplugged = currentBeatIndex >= 27;
  const heldUp = currentBeatIndex >= 41;
  const wiggle = unplugged ? Math.sin(frame * 0.12) * 0.06 : 0;

  return (
    <group position={position} scale={scale} name="RedCheatWire">
      {/* Vertical drop down from GiantClawMachine brass socket [-0.14, 0.42, -4.40] */}
      <mesh position={[-0.14, 0.27, -4.4]}>
        <cylinderGeometry args={[0.075, 0.075, 0.34, 8]} />
        <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.45} roughness={0.45} />
      </mesh>
      {/* Left half running from [-0.14, 0.11, -4.40] to junction [+1.12, 0.11, -4.0] */}
      <mesh position={[0.49, 0.11, -4.2]} rotation={[0, -0.31, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 1.34, 10]} />
        <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.45} roughness={0.45} />
      </mesh>
      {/* Right half running from junction [+1.52, 0.11, -3.96] into Rocco's cheat pedal [+2.85, 0.11, -3.90] */}
      <mesh
        position={[2.22, heldUp ? 0.52 : 0.11, -3.93 + wiggle]}
        rotation={[0, -0.05, heldUp ? 1.15 : Math.PI / 2]}
      >
        <cylinderGeometry args={[0.075, 0.075, 1.48, 10]} />
        <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.45} roughness={0.45} />
      </mesh>

      {/* Center junction plug box (closed before beat 27; visibly popped open after!) */}
      {!unplugged ? (
        <RBox args={[0.48, 0.24, 0.28]} radius={0.05} position={[1.32, 0.14, -3.98]}>
          <NoiseMaterial kind="metal" color="#facc15" metalness={0.6} roughness={0.3} />
        </RBox>
      ) : (
        <group>
          {/* Left socket side */}
          <RBox args={[0.26, 0.22, 0.24]} radius={0.04} position={[1.08, 0.14, -4.0]}>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.35} />
          </RBox>
          {/* Right pulled-out plug with brass prongs */}
          <group position={[1.64, heldUp ? 1.05 : 0.18, -3.86]}>
            <RBox args={[0.28, 0.2, 0.22]} radius={0.04}>
              <NoiseMaterial kind="metal" color="#facc15" metalness={0.7} roughness={0.28} />
            </RBox>
            <mesh position={[-0.2, 0.03, -0.05]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
              <meshStandardMaterial color="#fef08a" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[-0.2, -0.03, 0.05]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
              <meshStandardMaterial color="#fef08a" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

/**
 * Celebratory overflowing mounds of golden prize tickets & cash bills
 * emerging from the claw machine prize slot on the winning finale beats!
 */
export const PrizeTicketPile: React.FC<{
  position?: [number, number, number];
  scale?: number;
  currentBeatIndex?: number;
}> = ({position = [-3.3, 0, -2.0], scale = 1, currentBeatIndex = 0}) => {
  const frame = useCurrentFrame();
  if (currentBeatIndex < 39) return null;

  return (
    <group position={position} scale={scale} name="PrizeTicketPile">
      {Array.from({length: 14}).map((_, i) => {
        const ang = (i / 14) * Math.PI * 2;
        const dist = 0.45 + (i % 3) * 0.55;
        const floatY = i % 3 === 0 ? 0.35 + Math.abs(Math.sin(frame * 0.1 + i)) * 1.15 : 0.06;
        const isCash = i % 4 === 0;
        return (
          <RBox
            key={i}
            args={[isCash ? 0.5 : 0.42, 0.05, 0.24]}
            radius={0.015}
            position={[Math.cos(ang) * dist, floatY, Math.sin(ang) * dist]}
            rotation={[i % 3 === 0 ? Math.sin(frame * 0.08 + i) * 0.3 : 0, ang + frame * (i % 3 === 0 ? 0.03 : 0), 0]}
          >
            <meshStandardMaterial
              color={isCash ? '#22c55e' : '#facc15'}
              emissive={isCash ? '#16a34a' : '#eab308'}
              emissiveIntensity={0.45}
              roughness={0.5}
            />
          </RBox>
        );
      })}
    </group>
  );
};

/**
 * Sleek circular wooden display riser holding the shiny red prize bicycle & gold cup!
 */
export const PrizeBikeStand: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [-7.0, 0, -7.8], rotation = [0, 0.55, 0], scale = 1}) => {
  return (
    <group position={position} rotation={rotation} scale={scale} name="PrizeBikeStand">
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.1, 2.25, 0.5, 24]} />
        <NoiseMaterial kind="wood" color="#92400e" repeat={[2, 1]} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.51, 0]}>
        <cylinderGeometry args={[2.0, 2.0, 0.06, 24]} />
        <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.35} roughness={0.35} />
      </mesh>
      <StoryProp type="bicycle" position={[0, 0.54, 0]} scale={1.15} color="red" />
      <StoryProp type="trophy_cup" position={[1.25, 0.54, 0.65]} scale={0.75} color="gold" />
    </group>
  );
};
