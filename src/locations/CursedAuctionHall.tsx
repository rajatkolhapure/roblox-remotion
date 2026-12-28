import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {IS_FAST_RENDER, FAST_PROP_SEGMENTS} from '../config/renderMode';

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
  segments = FAST_PROP_SEGMENTS,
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

function makeRoseWindowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.48);
  bg.addColorStop(0, '#fef08a');
  bg.addColorStop(0.28, '#f59e0b');
  bg.addColorStop(0.58, '#9333ea');
  bg.addColorStop(0.84, '#312e81');
  bg.addColorStop(1, '#0f0a1d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Stained-glass petal panes
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-0.2) * 235, Math.sin(-0.2) * 235);
    ctx.arc(0, 0, 235, -0.2, 0.2);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.28)' : 'rgba(168, 85, 247, 0.28)';
    ctx.fill();
    ctx.strokeStyle = '#120d1d';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
  }

  // Concentric Gothic stone mullions
  for (const [r, lw] of [
    [232, 16],
    [168, 10],
    [102, 8],
    [42, 6],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#120d1d';
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeAuctionPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 176;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1a1026';
  ctx.fillRect(0, 0, 768, 176);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 744, 152);
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 720, 128);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 46px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MIDNIGHT AUCTION HALL', 384, 78);
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 22px "Georgia", serif';
  ctx.fillText('RULE IV  •  WEIGHT OF TRUE COST', 384, 124);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface CursedAuctionHallProps {
  /** Dramatic climax lighting (crimson-gold storm surge) */
  dramatic?: boolean;
}

/**
 * Grand Gothic Candlelit Midnight Auction Hall (`src/locations/CursedAuctionHall.tsx`).
 * Checkered obsidian/plum marble floor, stained-glass rose window, mahogany arches,
 * chandelier globes, velvet carpet runner, brass stanchions, side gallery pews,
 * and wide unobstructed center stage corridor so interior shots never clip walls.
 * Verified bounds in ROOM_CAMERA_BOUNDS.CursedAuctionHall.
 */
export const CursedAuctionHall: React.FC<CursedAuctionHallProps> = ({dramatic = false}) => {
  const frame = useCurrentFrame();
  const candlePulse = 2.0 + Math.sin(frame * 0.14) * 0.35;
  const windowTex = useMemo(() => makeRoseWindowTexture(), []);
  const plaqueTex = useMemo(() => makeAuctionPlaqueTexture(), []);

  useEffect(() => {
    return () => {
      windowTex.dispose();
      plaqueTex.dispose();
    };
  }, [windowTex, plaqueTex]);

  // Subtle decorative marble tile border inlays (avoid z-fighting with floor at y=0)
  const tileCoords: Array<[number, number, string]> = useMemo(() => {
    const list: Array<[number, number, string]> = [];
    for (let ix = -3; ix <= 3; ix++) {
      for (let iz = -3; iz <= 3; iz++) {
        if ((Math.abs(ix) + Math.abs(iz)) % 2 === 0) {
          list.push([ix * 3.2, iz * 3.2, '#221a30']);
        }
      }
    }
    return list;
  }, []);

  return (
    <group>
      <color attach="background" args={[dramatic ? '#160a1c' : '#120d21']} />
      <fog attach="fog" args={[dramatic ? '#1e0b22' : '#171029', 18, 48]} />

      {/* Dramatic warm candle key vs cool indigo moonlight fill (readable faces, zero blowout) */}
      <ambientLight intensity={dramatic ? 0.44 : 0.48} color={dramatic ? '#f1d5e8' : '#d8cef0'} />
      <hemisphereLight args={[dramatic ? '#7c3aed' : '#6366f1', '#2b1810', 0.62]} />
      <directionalLight
        position={[8, 12, 10]}
        intensity={dramatic ? 1.55 : 1.45}
        color={dramatic ? '#ffd6a5' : '#fde8c2'}
        castShadow={!IS_FAST_RENDER}
      />
      <directionalLight
        position={[-9, 8, -8]}
        intensity={dramatic ? 0.95 : 0.72}
        color={dramatic ? '#ef4444' : '#818cf8'}
      />

      {/* Main Obsidian-Marble Floor (top surface flush at y = 0) */}
      <RBox args={[26.8, 0.6, 27.8]} radius={0.08} position={[0, -0.3, 0.5]} castShadow={false}>
        <NoiseMaterial kind="concrete" color="#1a1426" repeat={[8, 8]} roughness={0.42} metalness={0.22} />
      </RBox>
      {/* Checkerboard stone inlay tiles */}
      {tileCoords.map(([tx, tz, col], i) => (
        <mesh key={`tile-${i}`} position={[tx, 0.008, tz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.95, 2.95]} />
          <meshStandardMaterial color={col} roughness={0.35} metalness={0.25} />
        </mesh>
      ))}

      {/* Crimson Velvet Auction Runner Carpet */}
      <RBox args={[5.4, 0.04, 18.8]} radius={0.02} position={[0, 0.015, 0.8]} castShadow={false}>
        <NoiseMaterial kind="stucco" color="#7f1d2c" repeat={[2, 7]} roughness={0.92} bumpScale={0.06} />
      </RBox>
      {/* Gold Carpet Trim Borders */}
      {[-2.82, 2.82].map((gx) => (
        <RBox key={`trim-${gx}`} args={[0.24, 0.05, 18.8]} radius={0.02} position={[gx, 0.018, 0.8]} castShadow={false}>
          <NoiseMaterial kind="metal" color="#d97706" metalness={0.82} roughness={0.28} />
        </RBox>
      ))}

      {/* Back Gothic Stone Wall (z = -12.6) */}
      <RBox args={[26.8, 12.8, 0.9]} radius={0.12} position={[0, 6.2, -12.9]}>
        <NoiseMaterial kind="brick" color="#261d36" repeat={[8, 4]} bumpScale={0.12} roughness={0.78} />
      </RBox>
      {/* Side Walls (x = +-12.8) */}
      {[-12.9, 12.9].map((wx) => (
        <group key={`side-${wx}`}>
          <RBox args={[0.9, 12.8, 27.6]} radius={0.12} position={[wx, 6.2, 0.5]}>
            <NoiseMaterial kind="brick" color="#231a33" repeat={[8, 4]} bumpScale={0.12} roughness={0.78} />
          </RBox>
          {/* Mahogany Wainscoting Dado */}
          <RBox args={[0.35, 3.0, 27.0]} radius={0.06} position={[wx > 0 ? wx - 0.5 : wx + 0.5, 1.5, 0.5]}>
            <NoiseMaterial kind="wood" color="#3b2316" repeat={[10, 2]} roughness={0.68} />
          </RBox>
          {/* Gold Dado Rail */}
          <RBox args={[0.42, 0.18, 27.0]} radius={0.04} position={[wx > 0 ? wx - 0.52 : wx + 0.52, 3.02, 0.5]}>
            <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.78} roughness={0.32} />
          </RBox>
          {/* Upper Balcony Rail / Mezzanine Ledge */}
          <RBox args={[1.6, 0.45, 25.0]} radius={0.08} position={[wx > 0 ? wx - 1.1 : wx + 1.1, 6.4, -0.2]}>
            <NoiseMaterial kind="wood" color="#2e1b12" repeat={[8, 1]} roughness={0.7} />
          </RBox>
          <RBox args={[0.25, 0.9, 25.0]} radius={0.05} position={[wx > 0 ? wx - 1.78 : wx + 1.78, 7.0, -0.2]}>
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.78} roughness={0.3} />
          </RBox>
        </group>
      ))}

      {/* Coffered Dark Timber Ceiling (y = 12.2) */}
      <RBox args={[27.2, 0.7, 28.2]} radius={0.1} position={[0, 12.55, 0.5]} castShadow={false}>
        <NoiseMaterial kind="wood" color="#1e1326" repeat={[8, 8]} roughness={0.85} />
      </RBox>
      {[-8.0, -2.5, 3.0, 8.5].map((bz) => (
        <RBox key={`beam-${bz}`} args={[25.8, 0.55, 0.55]} radius={0.08} position={[0, 11.95, bz]} castShadow={false}>
          <NoiseMaterial kind="wood" color="#3b2217" repeat={[8, 1]} roughness={0.74} />
        </RBox>
      ))}

      {/* Towering Gothic Pillars & Arches along Side Bays */}
      {[-9.0, -3.5, 2.0, 7.5].map((pz) => (
        <React.Fragment key={`bay-${pz}`}>
          {[-11.8, 11.8].map((px) => (
            <group key={`pil-${px}-${pz}`} position={[px, 0, pz]}>
              <RBox args={[1.35, 0.9, 1.35]} radius={0.1} position={[0, 0.45, 0]}>
                <NoiseMaterial kind="concrete" color="#161020" roughness={0.62} />
              </RBox>
              <RBox args={[0.98, 11.2, 0.98]} radius={0.12} position={[0, 6.2, 0]}>
                <NoiseMaterial kind="concrete" color="#312442" repeat={[1, 4]} roughness={0.68} />
              </RBox>
              {/* Gold capital ring */}
              <RBox args={[1.28, 0.34, 1.28]} radius={0.06} position={[0, 11.55, 0]}>
                <NoiseMaterial kind="metal" color="#d97706" metalness={0.84} roughness={0.28} />
              </RBox>
              {/* Warm Brass Wall Sconce */}
              <group position={[px > 0 ? -0.68 : 0.68, 4.3, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.14, 0.08, 0.42, 10]} />
                  <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.28} />
                </mesh>
                <mesh position={[0, 0.32, 0]}>
                  <sphereGeometry args={[0.22, 12, 12]} />
                  <meshStandardMaterial
                    color="#fff7d6"
                    emissive={dramatic ? '#ff6a00' : '#fbbf24'}
                    emissiveIntensity={candlePulse}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* Back Stained-Glass Rose Window + Carved Stone Surround */}
      <group position={[0, 7.6, -12.35]}>
        <mesh>
          <torusGeometry args={[3.45, 0.38, 14, 32]} />
          <NoiseMaterial kind="concrete" color="#1f172e" roughness={0.72} />
        </mesh>
        <mesh>
          <circleGeometry args={[3.3, 36]} />
          <meshStandardMaterial
            map={windowTex}
            emissive="#f59e0b"
            emissiveMap={windowTex}
            emissiveIntensity={dramatic ? 1.55 : 1.15}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Crimson Velvet Back Drapery Flanks */}
      {[-7.2, 7.2].map((dx) => (
        <group key={`drape-${dx}`} position={[dx, 5.2, -12.15]}>
          <RBox args={[3.6, 10.2, 0.42]} radius={0.14}>
            <NoiseMaterial kind="stucco" color="#6b1423" repeat={[2, 4]} roughness={0.94} bumpScale={0.09} />
          </RBox>
          <RBox args={[3.9, 0.45, 0.56]} radius={0.08} position={[0, 5.1, 0.08]}>
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.82} roughness={0.28} />
          </RBox>
        </group>
      ))}

      {/* Engraved Plaque Sign above Back Podium */}
      <group position={[0, 3.65, -12.2]}>
        <RBox args={[7.2, 1.75, 0.24]} radius={0.08}>
          <NoiseMaterial kind="metal" color="#92400e" metalness={0.76} roughness={0.34} />
        </RBox>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[6.7, 1.48]} />
          <meshStandardMaterial map={plaqueTex} roughness={0.55} />
        </mesh>
      </group>

      {/* Back Auctioneer Raised Stage Step + Carved Demon Lectern */}
      <RBox args={[11.6, 0.42, 3.8]} radius={0.09} position={[0, 0.21, -8.8]}>
        <NoiseMaterial kind="wood" color="#3b1d22" repeat={[4, 2]} roughness={0.62} />
      </RBox>
      <RBox args={[11.8, 0.08, 0.16]} radius={0.03} position={[0, 0.42, -6.92]}>
        <NoiseMaterial kind="metal" color="#d97706" metalness={0.82} roughness={0.28} />
      </RBox>

      {/* Side Gallery Pews (strictly outside center corridor x = +-7.5..+-10.5) */}
      {[-8.2, 8.2].map((gx) =>
        [1.8, 5.2].map((gz) => (
          <group key={`pew-${gx}-${gz}`} position={[gx, 0, gz]} rotation={[0, gx > 0 ? -0.25 : 0.25, 0]}>
            <RBox args={[3.4, 0.24, 0.95]} radius={0.07} position={[0, 0.82, 0]}>
              <NoiseMaterial kind="wood" color="#4a231b" repeat={[2, 1]} roughness={0.65} />
            </RBox>
            <RBox args={[3.4, 1.05, 0.2]} radius={0.06} position={[0, 1.42, 0.4]}>
              <NoiseMaterial kind="wood" color="#3b1a14" repeat={[2, 1]} roughness={0.68} />
            </RBox>
            {/* Velvet seat cushion */}
            <RBox args={[3.1, 0.12, 0.78]} radius={0.05} position={[0, 0.98, -0.02]}>
              <NoiseMaterial kind="stucco" color="#7f1d2c" roughness={0.95} />
            </RBox>
            {[-1.45, 1.45].map((lx) => (
              <RBox key={lx} args={[0.24, 0.82, 0.82]} radius={0.05} position={[lx, 0.41, 0]}>
                <NoiseMaterial kind="wood" color="#2e1510" roughness={0.72} />
              </RBox>
            ))}
          </group>
        )),
      )}

      {/* Velvet Rope Stanchions framing the stage aisle */}
      {[-4.6, 4.6].map((sx) =>
        [-4.2, 0.4].map((sz) => (
          <group key={`stan-${sx}-${sz}`} position={[sx, 0, sz]}>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.32, 0.38, 0.24, 14]} />
              <NoiseMaterial kind="metal" color="#d97706" metalness={0.85} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 1.55, 10]} />
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.88} roughness={0.24} />
            </mesh>
            <mesh position={[0, 1.78, 0]}>
              <sphereGeometry args={[0.13, 12, 12]} />
              <NoiseMaterial kind="metal" color="#fde047" metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
        )),
      )}
      {[-4.6, 4.6].map((sx) => (
        <mesh key={`rope-${sx}`} position={[sx, 1.38, -1.9]} rotation={[0, Math.PI / 2, Math.PI]}>
          <torusGeometry args={[2.3, 0.055, 8, 22, Math.PI]} />
          <NoiseMaterial kind="stucco" color="#991b1b" roughness={0.9} />
        </mesh>
      ))}

      {/* Grand Central Wrought-Iron & Gold Chandelier (bottom > y = 9.2 so never blocks camera) */}
      <group position={[0, 10.6, -2.5]}>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 1.9, 10]} />
          <NoiseMaterial kind="metal" color="#1e1628" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.75, 0.14, 10, 28]} />
          <NoiseMaterial kind="metal" color="#ca8a04" metalness={0.84} roughness={0.26} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
          <torusGeometry args={[1.65, 0.1, 8, 24]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.84} roughness={0.26} />
        </mesh>
        {Array.from({length: 8}).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <group key={`cand-${i}`} position={[Math.cos(a) * 2.75, 0.25, Math.sin(a) * 2.75]}>
              <mesh>
                <cylinderGeometry args={[0.08, 0.09, 0.45, 8]} />
                <meshStandardMaterial color="#fef3c7" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.34, 0]}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial
                  color="#fffbeb"
                  emissive={dramatic ? '#fb923c' : '#fbbf24'}
                  emissiveIntensity={candlePulse + 0.4}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};
