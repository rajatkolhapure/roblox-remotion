import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {HeroEmblemType} from './HeroOutfitTextures';

let cachedGlowHaloTex: THREE.CanvasTexture | null = null;
function getGlowHaloTexture(): THREE.CanvasTexture | null {
  if (cachedGlowHaloTex) return cachedGlowHaloTex;
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5,
  );
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.22, 'rgba(255, 255, 255, 0.58)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedGlowHaloTex = tex;
  return tex;
}

function shadeColor(hex: string, factor: number): string {
  const c = new THREE.Color(hex);
  const hsl = {h: 0, s: 0, l: 0};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l * factor)));
  return `#${c.getHexString()}`;
}

export interface HeroBlindfoldProps {
  color?: string;
  knot?: boolean;
  position?: [number, number, number];
}

/**
 * Builds a crisp layered cloth blindfold wrapping tightly around a Roblox R6 head
 * with subtle dark fold lines and optional trailing knot ribbons.
 */
export function createHeroBlindfoldGroup({
  color = '#f1f5f9',
  knot = true,
}: {color?: string; knot?: boolean} = {}): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HeroBlindfold';

  const clothMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.25,
  });
  const foldMat = new THREE.MeshStandardMaterial({
    color: shadeColor(color, 0.72),
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.2,
  });

  // Main snug wrap around head (R6 head ~1.18 x 1.18 x 1.18)
  const mainBand = new THREE.Mesh(
    new RoundedBoxGeometry(1.26, 0.36, 1.28, 3, 0.055),
    clothMat,
  );
  mainBand.position.set(0, 0.1, 0);
  mainBand.castShadow = true;
  mainBand.receiveShadow = true;
  group.add(mainBand);

  // Overlapping upper & lower cloth pleats for crisp anime/Gojo-style folds
  const upperFold = new THREE.Mesh(
    new RoundedBoxGeometry(1.29, 0.095, 1.31, 2, 0.03),
    clothMat,
  );
  upperFold.position.set(0, 0.22, 0.01);
  upperFold.rotation.z = -0.025;
  upperFold.castShadow = true;
  group.add(upperFold);

  const lowerFold = new THREE.Mesh(
    new RoundedBoxGeometry(1.285, 0.085, 1.305, 2, 0.028),
    clothMat,
  );
  lowerFold.position.set(0, -0.03, 0.01);
  lowerFold.rotation.z = 0.02;
  lowerFold.castShadow = true;
  group.add(lowerFold);

  // Subtle dark horizontal crease lines recessed across the front
  for (const [yOff, rotZ] of [
    [0.155, -0.02],
    [0.035, 0.015],
  ] as const) {
    const crease = new THREE.Mesh(
      new RoundedBoxGeometry(1.22, 0.022, 0.03, 1, 0.008),
      foldMat,
    );
    crease.position.set(0, yOff, 0.65);
    crease.rotation.z = rotZ;
    group.add(crease);
  }

  // Side diagonal crease lines
  for (const side of [-1, 1] as const) {
    const sideCrease = new THREE.Mesh(
      new RoundedBoxGeometry(0.03, 0.022, 1.16, 1, 0.008),
      foldMat,
    );
    sideCrease.position.set(side * 0.642, 0.09, 0);
    sideCrease.rotation.x = side * 0.04;
    group.add(sideCrease);
  }

  if (knot) {
    const knotCore = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.2, 0.16, 2, 0.06),
      clothMat,
    );
    knotCore.position.set(0, 0.08, -0.68);
    knotCore.castShadow = true;
    group.add(knotCore);

    const ribbonLeft = new THREE.Mesh(
      new RoundedBoxGeometry(0.16, 0.48, 0.055, 2, 0.02),
      clothMat,
    );
    ribbonLeft.position.set(-0.14, -0.14, -0.74);
    ribbonLeft.rotation.set(0.24, 0, -0.34);
    ribbonLeft.castShadow = true;
    group.add(ribbonLeft);

    const ribbonRight = new THREE.Mesh(
      new RoundedBoxGeometry(0.14, 0.42, 0.05, 2, 0.02),
      foldMat,
    );
    ribbonRight.position.set(0.13, -0.12, -0.73);
    ribbonRight.rotation.set(0.2, 0, 0.28);
    ribbonRight.castShadow = true;
    group.add(ribbonRight);
  }

  return group;
}

export const HeroBlindfold: React.FC<HeroBlindfoldProps> = ({
  color = '#f1f5f9',
  knot = true,
  position = [0, 0, 0],
}) => {
  const group = useMemo(() => createHeroBlindfoldGroup({color, knot}), [color, knot]);
  return <primitive object={group} position={position} />;
};

export interface GlowingEyeIrisOverlayProps {
  color?: string;
  intensity?: number;
  eyeOffsetX?: number;
  eyeOffsetY?: number;
  tilt?: number;
  scaleX?: number;
  scaleY?: number;
  position?: [number, number, number];
}

/**
 * Builds crisp circular glowing neon iris eyes with dark outer outline + inner bright core
 * + soft radial additive glow sprite halo so eyes clearly glow even without EffectComposer Bloom.
 */
export function createGlowingEyeIrisGroup({
  color = '#4ade80',
  intensity = 2.2,
  eyeOffsetX = 0.19,
  eyeOffsetY = 0.08,
  tilt = 0,
  scaleX = 1,
  scaleY = 1,
}: Omit<GlowingEyeIrisOverlayProps, 'position'> = {}): THREE.Group {
  const group = new THREE.Group();
  group.name = 'GlowingEyeIrisOverlay';

  const glowColor = new THREE.Color(color);
  const brightCoreColor = glowColor.clone().lerp(new THREE.Color('#ffffff'), 0.65);

  const outlineMat = new THREE.MeshBasicMaterial({
    color: '#090d16',
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });

  const irisMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: intensity,
    roughness: 0.18,
    metalness: 0.0,
    toneMapped: false,
    transparent: true,
    opacity: 0.98,
  });

  const pupilMat = new THREE.MeshBasicMaterial({
    color: brightCoreColor,
    toneMapped: false,
    transparent: true,
    opacity: 0.95,
  });

  const haloTex = getGlowHaloTexture();
  const haloMat = haloTex
    ? new THREE.SpriteMaterial({
        map: haloTex,
        color: glowColor,
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    : null;

  const avgScale = (scaleX + scaleY) * 0.5;
  const radius = 0.082 * avgScale;
  const outlineGeo = new THREE.CircleGeometry(radius * 1.28, 24);
  const irisGeo = new THREE.CircleGeometry(radius, 24);
  const innerRingGeo = new THREE.RingGeometry(radius * 0.42, radius * 0.58, 24);
  const coreGeo = new THREE.CircleGeometry(radius * 0.28, 16);

  for (const side of [-1, 1] as const) {
    const eye = new THREE.Group();
    eye.position.set(side * eyeOffsetX, eyeOffsetY, 0.026);
    eye.rotation.z = side * tilt;
    eye.scale.set(scaleX / Math.max(0.1, avgScale), scaleY / Math.max(0.1, avgScale), 1);

    // Dark crisp anime outer ring
    const outline = new THREE.Mesh(outlineGeo, outlineMat);
    outline.position.z = 0;
    eye.add(outline);

    // Glowing neon iris disk
    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.position.z = 0.002;
    eye.add(iris);

    // Bright concentric highlight ring inside iris
    const innerRing = new THREE.Mesh(innerRingGeo, pupilMat);
    innerRing.position.z = 0.004;
    eye.add(innerRing);

    // Luminous white-tinted pupil core
    const core = new THREE.Mesh(coreGeo, pupilMat);
    core.position.z = 0.005;
    eye.add(core);

    // Soft additive radial glow halo sprite (works even in fast CI mode without Bloom)
    if (haloMat) {
      const halo = new THREE.Sprite(haloMat);
      halo.position.z = 0.012;
      halo.scale.set(radius * 5.2, radius * 5.2, 1);
      eye.add(halo);
    }

    group.add(eye);
  }

  return group;
}

export const GlowingEyeIrisOverlay: React.FC<GlowingEyeIrisOverlayProps> = ({
  color = '#4ade80',
  intensity = 2.2,
  eyeOffsetX = 0.19,
  eyeOffsetY = 0.08,
  tilt = 0,
  scaleX = 1,
  scaleY = 1,
  position = [0, 0, 0],
}) => {
  const group = useMemo(
    () =>
      createGlowingEyeIrisGroup({
        color,
        intensity,
        eyeOffsetX,
        eyeOffsetY,
        tilt,
        scaleX,
        scaleY,
      }),
    [color, intensity, eyeOffsetX, eyeOffsetY, tilt, scaleX, scaleY],
  );
  return <primitive object={group} position={position} />;
};

export interface HeroCollarEmblemProps {
  type?: HeroEmblemType;
  color?: string;
  position?: [number, number, number];
}

/**
 * Builds a small raised 3D metallic chest/collar emblem badge (eye, star, or crest).
 */
export function createHeroCollarEmblemGroup({
  type = 'eye',
  color = '#facc15',
}: {type?: HeroEmblemType; color?: string} = {}): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HeroCollarEmblem';

  const metalMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.24,
    metalness: 0.85,
  });
  const backingMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.45,
    metalness: 0.25,
  });

  // Backing shield disc
  const shield = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.3, 0.045, 2, 0.04),
    backingMat,
  );
  shield.castShadow = true;
  group.add(shield);

  if (type === 'eye') {
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.018, 8, 20),
      metalMat,
    );
    outerRing.position.z = 0.025;
    outerRing.scale.set(1.25, 0.72, 1);
    group.add(outerRing);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), metalMat);
    pupil.position.z = 0.028;
    group.add(pupil);
  } else if (type === 'star') {
    const bar1 = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.045, 0.03, 1, 0.01), metalMat);
    bar1.position.z = 0.026;
    const bar2 = new THREE.Mesh(new RoundedBoxGeometry(0.045, 0.18, 0.03, 1, 0.01), metalMat);
    bar2.position.z = 0.026;
    const center = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.08, 0.032, 1, 0.01),
      metalMat,
    );
    center.position.z = 0.027;
    center.rotation.z = Math.PI * 0.25;
    group.add(bar1, bar2, center);
  } else {
    const vBar = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.2, 0.03, 1, 0.01), metalMat);
    vBar.position.z = 0.026;
    const hBar = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.048, 0.03, 1, 0.01), metalMat);
    hBar.position.set(0, 0.025, 0.026);
    group.add(vBar, hBar);
  }

  return group;
}

export const HeroCollarEmblem: React.FC<HeroCollarEmblemProps> = ({
  type = 'eye',
  color = '#facc15',
  position = [0, 0, 0],
}) => {
  const group = useMemo(() => createHeroCollarEmblemGroup({type, color}), [type, color]);
  return <primitive object={group} position={position} />;
};

export interface HeroWristCuffsProps {
  color?: string;
  position?: [number, number, number];
}

/**
 * Builds crisp rounded dress-shirt wrist cuffs wrapping around an R6 arm bottom.
 */
export function createHeroWristCuffGroup({
  color = '#f8fafc',
  armSize = {x: 1.0, y: 2.0, z: 1.0},
}: {color?: string; armSize?: {x: number; y: number; z: number}} = {}): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HeroWristCuff';

  const cuffMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  const buttonMat = new THREE.MeshStandardMaterial({
    color: '#facc15',
    roughness: 0.22,
    metalness: 0.85,
  });

  const cuff = new THREE.Mesh(
    new RoundedBoxGeometry(armSize.x + 0.075, 0.17, armSize.z + 0.075, 2, 0.03),
    cuffMat,
  );
  cuff.castShadow = true;
  cuff.receiveShadow = true;
  group.add(cuff);

  const link = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), buttonMat);
  link.position.set(armSize.x * 0.5 + 0.04, 0, armSize.z * 0.2);
  group.add(link);

  return group;
}

export const HeroWristCuffs: React.FC<HeroWristCuffsProps> = ({
  color = '#f8fafc',
  position = [0, 0, 0],
}) => {
  const group = useMemo(() => createHeroWristCuffGroup({color}), [color]);
  return <primitive object={group} position={position} />;
};

export interface HeroScarfProps {
  color?: string;
  position?: [number, number, number];
}

/**
 * Builds a sleek layered hero scarf wrapping around the neck/upper torso with a flowing tail.
 */
export function createHeroScarfGroup({
  color = '#be123c',
  torsoSize = {x: 2.0, y: 2.0, z: 1.0},
}: {color?: string; torsoSize?: {x: number; y: number; z: number}} = {}): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HeroScarf';

  const scarfMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: shadeColor(color, 0.72),
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.18,
  });

  const wrap = new THREE.Mesh(
    new RoundedBoxGeometry(torsoSize.x * 0.76, 0.26, torsoSize.z + 0.2, 3, 0.075),
    scarfMat,
  );
  wrap.position.set(0, torsoSize.y * 0.49, 0);
  wrap.castShadow = true;
  wrap.receiveShadow = true;
  group.add(wrap);

  const upperRing = new THREE.Mesh(
    new RoundedBoxGeometry(torsoSize.x * 0.7, 0.12, torsoSize.z + 0.16, 2, 0.05),
    darkMat,
  );
  upperRing.position.set(0, torsoSize.y * 0.56, 0.01);
  group.add(upperRing);

  const tail = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.74, 0.09, 2, 0.03),
    scarfMat,
  );
  tail.name = 'ScarfTail';
  tail.position.set(0.24, torsoSize.y * 0.14, torsoSize.z * 0.5 + 0.085);
  tail.rotation.set(0.08, 0, -0.1);
  tail.castShadow = true;
  group.add(tail);

  return group;
}

export const HeroScarf: React.FC<HeroScarfProps> = ({
  color = '#be123c',
  position = [0, 0, 0],
}) => {
  const group = useMemo(() => createHeroScarfGroup({color}), [color]);
  return <primitive object={group} position={position} />;
};
