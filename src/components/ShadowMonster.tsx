import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {FAST_PROP_SEGMENTS} from '../config/renderMode';

export type MonsterBodyType =
  | 'horned_giant'
  | 'closet_stalker'
  | 'watcher_orb'
  | 'spider_crawler'
  | 'grinning_shade'
  | 'maw_fiend';

export type MonsterHornStyle =
  | 'curved_ram'
  | 'antlers'
  | 'crown_spikes'
  | 'demon_swept'
  | 'halo_rings'
  | 'none';

export type MonsterRevealAnim =
  | 'loom_rise'
  | 'lean_out'
  | 'jitter_twitch'
  | 'breathe_roar';

export interface MonsterPalette {
  id: string;
  body: string;
  rim: string;
  eye: string;
  mouth: string;
}

export const MONSTER_BODY_TYPES: MonsterBodyType[] = [
  'horned_giant',
  'closet_stalker',
  'watcher_orb',
  'spider_crawler',
  'grinning_shade',
  'maw_fiend',
];

export const MONSTER_HORN_STYLES: MonsterHornStyle[] = [
  'curved_ram',
  'antlers',
  'crown_spikes',
  'demon_swept',
  'halo_rings',
  'none',
];

export const MONSTER_PALETTES: MonsterPalette[] = [
  {id: 'ember_crimson', body: '#090506', rim: '#ff4218', eye: '#ff5222', mouth: '#ff7b29'},
  {id: 'abyss_violet', body: '#08050d', rim: '#a855f7', eye: '#e879f9', mouth: '#c084fc'},
  {id: 'cursed_ice', body: '#05080d', rim: '#38bdf8', eye: '#7dd3fc', mouth: '#bae6fd'},
  {id: 'toxic_acid', body: '#060a05', rim: '#84cc16', eye: '#bef264', mouth: '#a3e635'},
  {id: 'blood_moon', body: '#0b0407', rim: '#f43f5e', eye: '#fb7185', mouth: '#ff1f4b'},
];

export interface ShadowMonsterSpec {
  seed?: number;
  bodyType?: MonsterBodyType;
  hornStyle?: MonsterHornStyle;
  paletteId?: string;
  rimColor?: string;
  eyeColor?: string;
  bodyColor?: string;
  eyeCount?: 2 | 3 | 4 | 6;
  revealAnim?: MonsterRevealAnim;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** 0 = mouth closed, 1 = wide screaming jaw */
  jawOpen?: number;
  /** Frame when reveal animation starts (default 0) */
  revealStartFrame?: number;
  /** Duration of reveal rise/lean in frames (default 24) */
  revealDurationFrames?: number;
}

function hashSeed(n: number): number {
  let x = (Math.imul(n | 0, 374761393) + 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177) | 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/**
 * Deterministically picks a fresh, non-repeating monster combination from a reel seed.
 * Pass `avoidSignatures` (from recent story history) so no two reels share a monster type.
 */
export function pickUniqueMonsterConfig(
  seed: number,
  avoidSignatures: string[] = [],
): Required<
  Pick<ShadowMonsterSpec, 'bodyType' | 'hornStyle' | 'paletteId' | 'eyeCount' | 'revealAnim'>
> & {signature: string} {
  const avoid = new Set(avoidSignatures);
  const eyeChoices: Array<2 | 3 | 4 | 6> = [2, 3, 4, 6];
  const animChoices: MonsterRevealAnim[] = [
    'loom_rise',
    'lean_out',
    'jitter_twitch',
    'breathe_roar',
  ];

  for (let attempt = 0; attempt < 24; attempt++) {
    const s = seed + attempt * 97;
    const bodyType =
      MONSTER_BODY_TYPES[Math.floor(hashSeed(s + 1) * MONSTER_BODY_TYPES.length)];
    const hornStyle =
      MONSTER_HORN_STYLES[Math.floor(hashSeed(s + 2) * MONSTER_HORN_STYLES.length)];
    const palette =
      MONSTER_PALETTES[Math.floor(hashSeed(s + 3) * MONSTER_PALETTES.length)];
    const eyeCount = eyeChoices[Math.floor(hashSeed(s + 4) * eyeChoices.length)];
    const revealAnim = animChoices[Math.floor(hashSeed(s + 5) * animChoices.length)];
    const signature = `${bodyType}|${hornStyle}|${palette.id}`;
    // Avoid repeating both full signature AND exact same bodyType as the most recent monster
    const lastBody = avoidSignatures.at(-1)?.split('|')[0];
    if (!avoid.has(signature) && (attempt > 12 || bodyType !== lastBody)) {
      return {bodyType, hornStyle, paletteId: palette.id, eyeCount, revealAnim, signature};
    }
  }
  const fallback = MONSTER_BODY_TYPES[Math.abs(seed) % MONSTER_BODY_TYPES.length];
  return {
    bodyType: fallback,
    hornStyle: 'curved_ram',
    paletteId: 'ember_crimson',
    eyeCount: 2,
    revealAnim: 'loom_rise',
    signature: `${fallback}|curved_ram|ember_crimson`,
  };
}

let cachedHaloTex: THREE.CanvasTexture | null = null;
function getMonsterHaloTexture(): THREE.CanvasTexture | null {
  if (cachedHaloTex) return cachedHaloTex;
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.72)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.20)');
  g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedHaloTex = tex;
  return tex;
}

/**
 * Pitch-black matte body with vivid aura-reel-style Fresnel rim outline (cheap on CPU/swangle).
 */
function createRimSilhouetteMaterial(bodyHex: string, rimHex: string): THREE.MeshStandardMaterial {
  const rimCol = new THREE.Color(rimHex);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bodyHex),
    roughness: 0.92,
    metalness: 0.05,
    envMapIntensity: 0.15,
  });
  mat.customProgramCacheKey = () => `shadow-monster-rim-v1:${rimHex}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMonRimColor = {value: rimCol};
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nuniform vec3 uMonRimColor;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{
  vec3 mv = normalize( vViewPosition );
  float edge = 1.0 - clamp( dot( normal, mv ), 0.0, 1.0 );
  float rim = pow( edge, 2.35 ) * 1.15 + smoothstep( 0.58, 0.96, edge ) * 1.05;
  outgoingLight += uMonRimColor * rim;
}
#include <opaque_fragment>`,
      );
  };
  return mat;
}

const MonsterHorns: React.FC<{
  style: MonsterHornStyle;
  mat: THREE.Material;
  rimColor: string;
}> = ({style, mat, rimColor}) => {
  if (style === 'none') return null;

  if (style === 'curved_ram') {
    // Continuous tapered curved ram horns using TubeGeometry along CatmullRomCurve3
    const hornGeos = [-1, 1].map((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.42, 0.35, 0.0),
        new THREE.Vector3(side * 0.85, 0.82, 0.12),
        new THREE.Vector3(side * 1.18, 1.32, 0.28),
        new THREE.Vector3(side * 1.12, 1.78, 0.12),
        new THREE.Vector3(side * 0.78, 1.95, -0.18),
      ]);
      const geo = new THREE.TubeGeometry(curve, 18, 0.17, 9, false);
      const pos = geo.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const ringIdx = Math.floor(i / 10);
        const t = Math.min(1, ringIdx / 18);
        const center = curve.getPointAt(t);
        const taper = 1 - t * 0.82;
        pos.setXYZ(
          i,
          center.x + (pos.getX(i) - center.x) * taper,
          center.y + (pos.getY(i) - center.y) * taper,
          center.z + (pos.getZ(i) - center.z) * taper,
        );
      }
      geo.computeVertexNormals();
      return geo;
    });
    return (
      <group position={[0, 0.25, 0]}>
        {hornGeos.map((g, idx) => (
          <mesh key={idx} geometry={g} material={mat} castShadow />
        ))}
      </group>
    );
  }

  if (style === 'antlers') {
    return (
      <group position={[0, 0.55, -0.05]}>
        {([-1, 1] as const).map((side) => (
          <group key={side} rotation={[0, 0, -side * 0.35]}>
            <mesh position={[side * 0.45, 0.75, 0]} material={mat} castShadow>
              <cylinderGeometry args={[0.055, 0.13, 1.55, 7]} />
            </mesh>
            <mesh
              position={[side * 0.82, 0.95, 0.15]}
              rotation={[0.25, 0, -side * 0.72]}
              material={mat}
            >
              <coneGeometry args={[0.08, 0.85, 6]} />
            </mesh>
            <mesh
              position={[side * 0.68, 1.38, -0.1]}
              rotation={[-0.25, 0, -side * 0.48]}
              material={mat}
            >
              <coneGeometry args={[0.065, 0.75, 6]} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (style === 'crown_spikes') {
    return (
      <group position={[0, 0.65, 0]}>
        {Array.from({length: 7}).map((_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const h = i % 2 === 0 ? 1.15 : 0.78;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.58, h * 0.45, Math.sin(a) * 0.58]}
              rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}
              material={mat}
            >
              <coneGeometry args={[0.13, h, 6]} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (style === 'demon_swept') {
    return (
      <group position={[0, 0.5, -0.1]}>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={side}
            position={[side * 0.55, 0.65, -0.45]}
            rotation={[-0.78, 0, -side * 0.35]}
            material={mat}
            castShadow
          >
            <coneGeometry args={[0.19, 1.75, 7]} />
          </mesh>
        ))}
      </group>
    );
  }

  // halo_rings
  return (
    <group position={[0, 0.75, -0.2]}>
      <mesh rotation={[Math.PI * 0.42, 0, 0]}>
        <torusGeometry args={[1.15, 0.045, 8, 28]} />
        <meshBasicMaterial color={rimColor} />
      </mesh>
      <mesh rotation={[Math.PI * 0.35, 0.4, 0.25]}>
        <torusGeometry args={[0.85, 0.03, 6, 24]} />
        <meshBasicMaterial color={rimColor} />
      </mesh>
    </group>
  );
};

const GlowingEyeCluster: React.FC<{
  count: 2 | 3 | 4 | 6;
  color: string;
  z: number;
  haloTex: THREE.CanvasTexture | null;
  pulse: number;
}> = ({count, color, z, haloTex, pulse}) => {
  const positions: Array<[number, number, number]> = useMemo(() => {
    if (count === 3) {
      return [
        [-0.36, 0.08, 1.0],
        [0.36, 0.08, 1.0],
        [0.0, 0.42, 0.85],
      ];
    }
    if (count === 4) {
      return [
        [-0.38, 0.2, 0.95],
        [0.38, 0.2, 0.95],
        [-0.24, -0.05, 0.65],
        [0.24, -0.05, 0.65],
      ];
    }
    if (count === 6) {
      return [
        [-0.44, 0.16, 0.78],
        [0.44, 0.16, 0.78],
        [-0.22, 0.32, 0.62],
        [0.22, 0.32, 0.62],
        [-0.24, -0.02, 0.58],
        [0.24, -0.02, 0.58],
      ];
    }
    return [
      [-0.34, 0.14, 1.08],
      [0.34, 0.14, 1.08],
    ];
  }, [count]);

  return (
    <group>
      {positions.map(([x, y, s], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh scale={[1.15 * s, 0.62 * s, 0.45 * s]}>
            <sphereGeometry args={[0.14, 10, 8]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <mesh scale={[1.35 * s, 0.8 * s, 0.35 * s]} position={[0, 0, -0.02]}>
            <sphereGeometry args={[0.14, 10, 8]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
          {haloTex && (
            <sprite position={[0, 0, 0.09]} scale={[0.92 * s * pulse, 0.72 * s * pulse, 1]}>
              <spriteMaterial
                map={haloTex}
                color={color}
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          )}
        </group>
      ))}
    </group>
  );
};

export const ShadowMonster: React.FC<ShadowMonsterSpec> = ({
  seed = 101,
  bodyType,
  hornStyle,
  paletteId,
  rimColor,
  eyeColor,
  bodyColor,
  eyeCount,
  revealAnim,
  position = [0, 0, -2.5],
  rotation = [0, 0, 0],
  scale = 1.0,
  jawOpen = 0.85,
  revealStartFrame = 0,
  revealDurationFrames = 24,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const picked = useMemo(() => pickUniqueMonsterConfig(seed), [seed]);
  const finalBody = bodyType ?? picked.bodyType;
  const finalHorns = hornStyle ?? picked.hornStyle;
  const finalEyes = eyeCount ?? picked.eyeCount;
  const finalAnim = revealAnim ?? picked.revealAnim;
  const palette =
    MONSTER_PALETTES.find((p) => p.id === (paletteId ?? picked.paletteId)) ??
    MONSTER_PALETTES[0];
  const finalBodyColor = bodyColor ?? palette.body;
  const finalRimColor = rimColor ?? palette.rim;
  const finalEyeColor = eyeColor ?? palette.eye;

  const bodyMat = useMemo(
    () => createRimSilhouetteMaterial(finalBodyColor, finalRimColor),
    [finalBodyColor, finalRimColor],
  );
  const haloTex = useMemo(() => getMonsterHaloTexture(), []);
  useEffect(() => () => bodyMat.dispose(), [bodyMat]);

  const seg = Math.max(2, FAST_PROP_SEGMENTS);
  const torsoGeo = useMemo(
    () => new RoundedBoxGeometry(2.1, 2.5, 1.3, seg, 0.35),
    [seg],
  );
  const headGeo = useMemo(
    () => new RoundedBoxGeometry(1.45, 1.35, 1.35, seg, 0.32),
    [seg],
  );
  useEffect(() => () => {
    torsoGeo.dispose();
    headGeo.dispose();
  }, [torsoGeo, headGeo]);

  // Smooth reveal progress [0..1]
  const rawReveal = Math.max(
    0,
    Math.min(1, (frame - revealStartFrame) / Math.max(1, revealDurationFrames)),
  );
  const reveal = 1 - Math.pow(1 - rawReveal, 3);

  const breathe = Math.sin(t * 2.2) * 0.08;
  const riseY = finalAnim === 'loom_rise' ? -(1 - reveal) * 4.2 : 0;
  const leanX =
    finalAnim === 'lean_out'
      ? 0.25 * reveal + breathe * 0.2
      : finalAnim === 'breathe_roar'
        ? -0.08 * Math.sin(t * 3.5)
        : 0.08;
  const twitchZ =
    finalAnim === 'jitter_twitch' && Math.floor(frame / 7) % 3 === 0
      ? Math.sin(frame * 1.9) * 0.14
      : Math.sin(t * 1.4) * 0.025;
  const jawAmt =
    finalAnim === 'breathe_roar'
      ? Math.max(0.15, Math.min(1, jawOpen * (0.55 + 0.45 * Math.abs(Math.sin(t * 3.1)))))
      : Math.max(0.05, Math.min(1, jawOpen * reveal));
  const eyePulse = 0.92 + Math.sin(t * 4.8) * 0.12;

  const isGaunt = finalBody === 'closet_stalker' || finalBody === 'grinning_shade';
  const isCrawler = finalBody === 'spider_crawler';
  const isOrb = finalBody === 'watcher_orb';
  const isHulk = finalBody === 'horned_giant' || finalBody === 'maw_fiend';

  const torsoScale: [number, number, number] = isGaunt
    ? [0.68, 1.38, 0.65]
    : isCrawler
      ? [1.25, 0.62, 1.15]
      : isOrb
        ? [0.01, 0.01, 0.01]
        : [1.18, 1.12, 1.05];

  const baseY = isOrb ? 3.8 + Math.sin(t * 2.0) * 0.25 : isCrawler ? 1.3 : 3.2;
  const headY = isOrb ? 0 : isCrawler ? 0.5 : isGaunt ? 2.18 : 2.02;
  const armLen = isGaunt ? 3.35 : 2.65;
  // Tucked cleanly inside torso shoulders so arms never float detached
  const armX = isGaunt ? 0.76 : 1.24;

  return (
    <group
      position={[position[0], position[1] + riseY, position[2]]}
      rotation={[rotation[0] + leanX * 0.5, rotation[1], rotation[2]]}
      scale={scale}
    >
      <group position={[0, baseY + breathe, 0]}>
        {/* Main torso silhouette (hidden for watcher_orb) */}
        {!isOrb && (
          <mesh geometry={torsoGeo} material={bodyMat} scale={torsoScale} castShadow receiveShadow />
        )}

        {/* Dorsal spines for hulks */}
        {isHulk &&
          [-0.55, 0, 0.55].map((x, idx) => (
            <mesh
              key={idx}
              position={[x, 1.45, -0.55]}
              rotation={[-0.45, 0, 0]}
              material={bodyMat}
            >
              <coneGeometry args={[0.18, 0.85, 6]} />
            </mesh>
          ))}

        {/* Arms (connected with rounded shoulder joints + long claws) */}
        {!isOrb &&
          !isCrawler &&
          ([-1, 1] as const).map((side) => (
            <group
              key={side}
              position={[side * armX, isGaunt ? 1.3 : 0.95, 0.08]}
              rotation={[
                -0.32 - reveal * 0.3 + Math.sin(t * 2.2 + side) * 0.07,
                0,
                side * (isGaunt ? 0.16 : 0.14),
              ]}
            >
              {/* Shoulder ball joint welding arm seamlessly to torso */}
              <mesh material={bodyMat} castShadow>
                <sphereGeometry args={[isGaunt ? 0.3 : 0.48, 12, 10]} />
              </mesh>
              <mesh position={[0, -armLen * 0.45, 0]} material={bodyMat} castShadow>
                <cylinderGeometry
                  args={[isGaunt ? 0.18 : 0.32, isGaunt ? 0.25 : 0.42, armLen, 10]}
                />
              </mesh>
              {/* 3 sharp curved claws */}
              {[-0.14, 0, 0.14].map((cx, ci) => (
                <mesh
                  key={ci}
                  position={[cx, -armLen * 0.98, 0.12]}
                  rotation={[0.55, 0, 0]}
                  material={bodyMat}
                >
                  <coneGeometry args={[0.06, 0.58, 5]} />
                </mesh>
              ))}
            </group>
          ))}

        {/* Legs / spider crawler legs */}
        {isCrawler
          ? Array.from({length: 6}).map((_, i) => {
              const side = i < 3 ? -1 : 1;
              const row = (i % 3) - 1;
              return (
                <group
                  key={i}
                  position={[side * 1.15, -0.1, row * 0.72]}
                  rotation={[row * 0.25, 0, side * (0.72 + Math.sin(t * 4 + i) * 0.06)]}
                >
                  <mesh position={[side * 0.9, -0.5, 0]} rotation={[0, 0, -side * 0.95]} material={bodyMat}>
                    <cylinderGeometry args={[0.1, 0.16, 2.2, 7]} />
                  </mesh>
                </group>
              );
            })
          : !isOrb &&
            ([-1, 1] as const).map((side) => (
              <mesh
                key={side}
                position={[side * (isGaunt ? 0.48 : 0.65), -2.05, 0]}
                material={bodyMat}
                castShadow
              >
                <cylinderGeometry
                  args={[isGaunt ? 0.2 : 0.38, isGaunt ? 0.26 : 0.46, 2.25, 8]}
                />
              </mesh>
            ))}

        {/* Head / watcher orb core */}
        <group
          position={[0, headY, isCrawler ? 0.85 : 0.25]}
          rotation={[leanX * 0.4, Math.sin(t * 1.1) * 0.08, twitchZ]}
          scale={isOrb ? 1.55 : finalBody === 'horned_giant' ? 1.25 : 1.08}
        >
          {isOrb ? (
            <mesh material={bodyMat} castShadow>
              <sphereGeometry args={[0.92, 16, 12]} />
            </mesh>
          ) : (
            <mesh geometry={headGeo} material={bodyMat} castShadow />
          )}

          <MonsterHorns style={finalHorns} mat={bodyMat} rimColor={finalRimColor} />

          <GlowingEyeCluster
            count={finalEyes}
            color={finalEyeColor}
            z={isOrb ? 0.82 : 0.68}
            haloTex={haloTex}
            pulse={eyePulse}
          />

          {/* Deep dark screaming maw with upper & lower jagged fangs + thin inner glow */}
          <group position={[0, -0.34, isOrb ? 0.83 : 0.67]}>
            <mesh scale={[finalBody === 'grinning_shade' ? 1.05 : 0.78, 0.12 + jawAmt * 0.38, 0.18]}>
              <sphereGeometry args={[0.58, 14, 10]} />
              <meshBasicMaterial color="#1a0304" />
            </mesh>
            <mesh
              position={[0, -0.02, -0.02]}
              scale={[finalBody === 'grinning_shade' ? 0.96 : 0.68, 0.08 + jawAmt * 0.28, 0.1]}
            >
              <sphereGeometry args={[0.48, 12, 8]} />
              <meshBasicMaterial color={palette.mouth} toneMapped={false} />
            </mesh>
            {/* Upper fangs */}
            {jawAmt > 0.15 &&
              [-0.3, -0.15, 0, 0.15, 0.3].map((fx, fi) => (
                <mesh
                  key={`u-${fi}`}
                  position={[fx, 0.05 + jawAmt * 0.12, 0.08]}
                  rotation={[Math.PI, 0, 0]}
                >
                  <coneGeometry args={[0.048, 0.17, 4]} />
                  <meshBasicMaterial color="#f8fafc" toneMapped={false} />
                </mesh>
              ))}
            {/* Lower fangs */}
            {jawAmt > 0.25 &&
              [-0.22, -0.07, 0.07, 0.22].map((fx, fi) => (
                <mesh
                  key={`l-${fi}`}
                  position={[fx, -0.06 - jawAmt * 0.12, 0.08]}
                >
                  <coneGeometry args={[0.042, 0.14, 4]} />
                  <meshBasicMaterial color="#f8fafc" toneMapped={false} />
                </mesh>
              ))}
          </group>

          {/* Orbiting shadow tendrils for watcher_orb */}
          {isOrb &&
            Array.from({length: 6}).map((_, ti) => {
              const a = (ti / 6) * Math.PI * 2 + t * 0.85;
              return (
                <mesh
                  key={ti}
                  position={[Math.cos(a) * 1.45, Math.sin(a * 1.3) * 0.55 - 0.3, Math.sin(a) * 1.15]}
                  rotation={[Math.sin(t + ti) * 0.4, 0, a]}
                  material={bodyMat}
                >
                  <coneGeometry args={[0.16, 1.5, 6]} />
                </mesh>
              );
            })}
        </group>
      </group>
    </group>
  );
};
