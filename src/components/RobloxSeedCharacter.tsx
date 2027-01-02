import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useThree} from '@react-three/fiber';
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  FACE_EMOTIONS,
  HAIRSTYLES,
  OUTFITS,
  type FaceId,
  type HairId,
  type OutfitId,
} from '../assets/catalog';
import {
  evaluatePose,
  evaluatePoseSequence,
  type PoseName,
} from '../animation/poses';
import {
  CustomCharacterRig,
  type CustomAnatomySpec,
  type CustomArchetype,
} from './CustomCharacterRig';
import {FAST_ROUNDED_SEGMENTS, IS_FAST_RENDER} from '../config/renderMode';
import {
  createCounterBadgeCanvas,
  resolveCounterText,
  type ArmCounterSpec,
} from './ArmCounter';
import {
  getHeroUniformTextures,
  type HeroEmblemType,
  type HeroUniformId,
} from './HeroOutfitTextures';
import {
  createGlowingEyeIrisGroup,
  createHeroBlindfoldGroup,
  createHeroCollarEmblemGroup,
  createHeroScarfGroup,
  createHeroWristCuffGroup,
} from './HeroCharacterAccessories';
import {
  getFaceBaseParams,
  getProceduralFaceTexture,
  interpolateFaceParams,
  smootherstep,
  type FaceRuntimeParams,
  type FaceStyle,
} from './ProceduralFace';

export type {HeroEmblemType, HeroUniformId};

export interface HeroAccessoryConfig {
  blindfold?: boolean;
  blindfoldColor?: string;
  scarf?: boolean;
  scarfColor?: string;
  cuffColor?: string;
  emblem?: HeroEmblemType | 'none';
}

const CUSTOM_RIG_ARCHETYPES = new Set<CharacterArchetype>([
  'demon',
  'robot',
  'shadow_entity',
  'beast',
  'angel',
  'superhero',
  'scp_anomaly',
  'cyborg',
]);

/** Global default character scale so R6 characters (~2.96 units tall) fit naturally inside environments */
export const DEFAULT_CHARACTER_SCALE = 0.544;

const BEVEL_MESH_NAMES = new Set([
  'Torso',
  'Right Arm',
  'Left Arm',
  'Right Leg',
  'Left Leg',
  'Right_Arm',
  'Left_Arm',
  'Right_Leg',
  'Left_Leg',
  'RightArm',
  'LeftArm',
  'RightLeg',
  'LeftLeg',
]);

type AxisFace = 0 | 1 | 2 | 3 | 4 | 5; // +X, -X, +Y, -Y, +Z, -Z

function getFaceCoords(
  face: AxisFace,
  px: number,
  py: number,
  pz: number,
  min: THREE.Vector3,
  size: THREE.Vector3,
): [number, number] {
  const nx = size.x > 1e-5 ? (px - min.x) / size.x : 0.5;
  const ny = size.y > 1e-5 ? (py - min.y) / size.y : 0.5;
  const nz = size.z > 1e-5 ? (pz - min.z) / size.z : 0.5;
  switch (face) {
    case 0: // +X
    case 1: // -X
      return [Math.max(0, Math.min(1, nz)), Math.max(0, Math.min(1, ny))];
    case 2: // +Y
    case 3: // -Y
      return [Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, nz))];
    case 4: // +Z
    case 5: // -Z
    default:
      return [Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, ny))];
  }
}

function dominantAxisFace(nx: number, ny: number, nz: number): AxisFace {
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);
  const az = Math.abs(nz);
  if (ax >= ay && ax >= az) return nx >= 0 ? 0 : 1;
  if (ay >= ax && ay >= az) return ny >= 0 ? 2 : 3;
  return nz >= 0 ? 4 : 5;
}

/**
 * Replace sharp 90-degree R6 box limb/torso geometry with a smoothly bevelled
 * RoundedBoxGeometry while preserving the original outfit's UV-baked texture mapping.
 */
function bevelizeBoxGeometryWithUVs(
  origGeo: THREE.BufferGeometry,
  radius = 0.20,
  segments = 6,
): THREE.BufferGeometry {
  const posAttr = origGeo.getAttribute('position');
  const normAttr = origGeo.getAttribute('normal');
  const uvAttr = origGeo.getAttribute('uv');
  if (!posAttr || !normAttr || !uvAttr) return origGeo;

  origGeo.computeBoundingBox();
  const bbox = origGeo.boundingBox;
  if (!bbox) return origGeo;

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bbox.getSize(size);
  bbox.getCenter(center);

  if (size.x < 0.2 || size.y < 0.2 || size.z < 0.2) return origGeo;

  // Collect UV samples per face (minS/maxS/minT/maxT -> UV)
  interface FaceUVSample {
    s: number;
    t: number;
    u: number;
    v: number;
  }
  const faceSamples: FaceUVSample[][] = [[], [], [], [], [], []];

  const index = origGeo.getIndex();
  const count = index ? index.count : posAttr.count;
  for (let i = 0; i < count; i++) {
    const vi = index ? index.getX(i) : i;
    const face = dominantAxisFace(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi));
    const [s, t] = getFaceCoords(
      face,
      posAttr.getX(vi),
      posAttr.getY(vi),
      posAttr.getZ(vi),
      bbox.min,
      size,
    );
    faceSamples[face].push({s, t, u: uvAttr.getX(vi), v: uvAttr.getY(vi)});
  }

  // Fit affine UV mapping per face: u = a0 + a1*s + a2*t, v = b0 + b1*s + b2*t
  const faceAffine: Array<{
    u00: number;
    u10: number;
    u01: number;
    v00: number;
    v10: number;
    v01: number;
  } | null> = faceSamples.map((samples) => {
    if (samples.length < 3) return null;
    // Find extreme corners (0,0), (1,0), (0,1), (1,1)
    let p00 = samples[0];
    let p10 = samples[0];
    let p01 = samples[0];
    let p11 = samples[0];
    let d00 = Infinity;
    let d10 = Infinity;
    let d01 = Infinity;
    let d11 = Infinity;
    for (const sp of samples) {
      const c00 = sp.s * sp.s + sp.t * sp.t;
      const c10 = (1 - sp.s) * (1 - sp.s) + sp.t * sp.t;
      const c01 = sp.s * sp.s + (1 - sp.t) * (1 - sp.t);
      const c11 = (1 - sp.s) * (1 - sp.s) + (1 - sp.t) * (1 - sp.t);
      if (c00 < d00) {
        d00 = c00;
        p00 = sp;
      }
      if (c10 < d10) {
        d10 = c10;
        p10 = sp;
      }
      if (c01 < d01) {
        d01 = c01;
        p01 = sp;
      }
      if (c11 < d11) {
        d11 = c11;
        p11 = sp;
      }
    }
    return {
      u00: p00.u,
      u10: p10.u - p00.u,
      u01: p01.u - p00.u + (p11.u - p10.u - (p01.u - p00.u)) * 0.5,
      v00: p00.v,
      v10: p10.v - p00.v,
      v01: p01.v - p00.v + (p11.v - p10.v - (p01.v - p00.v)) * 0.5,
    };
  });

  const safeRadius = Math.min(radius, size.x * 0.44, size.y * 0.44, size.z * 0.44);
  const rounded = new RoundedBoxGeometry(size.x, size.y, size.z, segments, safeRadius);
  rounded.translate(center.x, center.y, center.z);

  const rPos = rounded.getAttribute('position');
  const rNorm = rounded.getAttribute('normal');
  const rUv = rounded.getAttribute('uv');

  for (let i = 0; i < rPos.count; i++) {
    const face = dominantAxisFace(rNorm.getX(i), rNorm.getY(i), rNorm.getZ(i));
    const aff = faceAffine[face];
    if (!aff) continue;
    const [s, t] = getFaceCoords(
      face,
      rPos.getX(i),
      rPos.getY(i),
      rPos.getZ(i),
      bbox.min,
      size,
    );
    const u = aff.u00 + aff.u10 * s + aff.u01 * t;
    const v = aff.v00 + aff.v10 * s + aff.v01 * t;
    rUv.setXY(i, u, v);
  }
  rUv.needsUpdate = true;
  return rounded;
}

/**
 * Builds a RoundedBoxGeometry matching an existing R6 limb/torso bounding box
 * with 6 separate material groups [+X, -X, +Y, -Y, +Z, -Z] so procedural
 * 1024x1024 hero uniform textures map crisply onto every face with zero stretching.
 */
function buildHeroUniformBoxGeometry(
  origGeo: THREE.BufferGeometry,
  radius: number,
  segments: number,
): THREE.BufferGeometry {
  origGeo.computeBoundingBox();
  const bbox = origGeo.boundingBox;
  if (!bbox) return origGeo;
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bbox.getSize(size);
  bbox.getCenter(center);
  if (size.x < 0.2 || size.y < 0.2 || size.z < 0.2) return origGeo;

  const safeRadius = Math.min(radius, size.x * 0.44, size.y * 0.44, size.z * 0.44);
  const rounded = new RoundedBoxGeometry(size.x, size.y, size.z, segments, safeRadius);
  rounded.translate(center.x, center.y, center.z);
  const posAttr = rounded.getAttribute('position');
  if (posAttr && posAttr.count >= 6) {
    const vertsPerFace = Math.floor(posAttr.count / 6);
    rounded.clearGroups();
    for (let side = 0; side < 6; side++) {
      rounded.addGroup(side * vertsPerFace, vertsPerFace, side);
    }
  }
  return rounded;
}

let cachedContactShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture | null {
  if (cachedContactShadowTex) return cachedContactShadowTex;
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
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.48)');
  grad.addColorStop(0.28, 'rgba(0, 0, 0, 0.31)');
  grad.addColorStop(0.56, 'rgba(0, 0, 0, 0.13)');
  grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.035)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedContactShadowTex = tex;
  return tex;
}

const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

let cachedClothBumpTex: THREE.CanvasTexture | null = null;
function getClothBumpTexture(): THREE.CanvasTexture | null {
  if (cachedClothBumpTex) return cachedClothBumpTex;
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  const twoPi = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Richer cached 256x256 woven twill + subtle jersey knit rib + micro-yarn grain
      const u = x / size;
      const v = y / size;
      // Diagonal 2/2 twill weave structure (seamless periodic at 256px)
      const twillPhase = ((x + y) % 8) / 8;
      const twill = Math.sin(twillPhase * twoPi) * 16;
      // Fine warp/weft thread undulations
      const warp = Math.sin(u * twoPi * 32 + Math.sin(v * twoPi * 8) * 0.45) * 11;
      const weft = Math.sin(v * twoPi * 32 + Math.cos(u * twoPi * 8) * 0.45) * 11;
      // Subtle knit V-rib sheen
      const rib = Math.cos((u * 64 + Math.abs((v * 32) % 1 - 0.5) * 2.0) * twoPi) * 6;
      // Deterministic micro-fiber grain (seamless hash)
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const grain = (h - Math.floor(h) - 0.5) * 14;
      const lum = Math.max(0, Math.min(255, Math.round(128 + twill + warp + weft + rib + grain)));
      const idx = (y * size + x) * 4;
      img.data[idx] = lum;
      img.data[idx + 1] = lum;
      img.data[idx + 2] = lum;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.needsUpdate = true;
  cachedClothBumpTex = tex;
  return tex;
}

interface CharacterRimUniforms {
  uCharRimColor: {value: THREE.Color};
  uCharRimStrength: {value: number};
}

function isFastRimEnabled(): boolean {
  if (typeof process === 'undefined') return true;
  return process.env?.REMOTION_FAST_RIM !== '0';
}

/**
 * Attaches a lightweight 4-ALU Fresnel rim highlight to character cloth/skin
 * MeshStandardMaterials via onBeforeCompile. Safe on CPU/swangle even when
 * REMOTION_FAST_RENDER=1, controlled dynamically by scene.userData.__rimColor
 * and scene.userData.__rimStrength (defaults to 0 when unset).
 */
function attachCharacterRimShader(
  mat: THREE.MeshStandardMaterial,
  sharedUniforms: CharacterRimUniforms,
  kind: 'skin' | 'cloth',
): void {
  if (!isFastRimEnabled()) return;
  const powExp = kind === 'skin' ? '2.45' : '2.85';
  const baseMix = kind === 'skin' ? '0.42' : '0.32';
  const cacheKey = `r6-char-rim-v1:${kind}`;
  mat.customProgramCacheKey = () => cacheKey;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCharRimColor = sharedUniforms.uCharRimColor;
    shader.uniforms.uCharRimStrength = sharedUniforms.uCharRimStrength;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 uCharRimColor;
uniform float uCharRimStrength;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if ( uCharRimStrength > 0.001 ) {
  vec3 rimV = normalize( vViewPosition );
  float rimDot = clamp( dot( normal, rimV ), 0.0, 1.0 );
  float rimF = pow( 1.0 - rimDot, ${powExp} );
  float rimUp = smoothstep( -0.45, 0.78, normal.y );
  float rimWeight = rimF * ( 0.52 + 0.48 * rimUp );
  outgoingLight += uCharRimColor * ( uCharRimStrength * rimWeight ) * ( ${baseMix} + ${String((1 - Number(baseMix)).toFixed(2))} * diffuseColor.rgb );
}
#include <opaque_fragment>`,
      );
  };
}

const gltfPromiseCache = new Map<string, Promise<GLTF>>();
const texPromiseCache = new Map<string, Promise<THREE.Texture>>();

function loadGltfCached(url: string): Promise<GLTF> {
  let p = gltfPromiseCache.get(url);
  if (!p) {
    p = new Promise<GLTF>((resolve, reject) => {
      gltfLoader.load(url, resolve, undefined, reject);
    });
    gltfPromiseCache.set(url, p);
  }
  return p;
}

function loadTextureCached(url: string): Promise<THREE.Texture> {
  let p = texPromiseCache.get(url);
  if (!p) {
    p = new Promise<THREE.Texture>((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
    texPromiseCache.set(url, p);
  }
  return p;
}

export interface FaceKeyframe {
  atFrame: number;
  face: FaceId;
}

export interface PoseKeyframe {
  atFrame: number;
  pose: PoseName;
  /** Number of frames to smoothly blend into this pose (default 10) */
  blendFrames?: number;
}

export type OutfitTrimKey = 'collar' | 'belt' | 'scarf' | 'cuffs' | 'tie';
export type CharacterDetailKey = 'watch' | 'pocketSquare' | 'headphones' | 'glasses';

export interface OutfitTrimConfig {
  collar?: boolean;
  belt?: boolean;
  cuffs?: boolean;
  scarf?: boolean;
  tie?: boolean;
  accentColor?: string;
}

export interface CharacterDetailsConfig {
  watch?: boolean;
  pocketSquare?: boolean;
  headphones?: boolean;
  glasses?: boolean;
}

export type OutfitTrimProp = OutfitTrimConfig | OutfitTrimKey | OutfitTrimKey[];
export type CharacterDetailsProp = CharacterDetailsConfig | CharacterDetailKey | CharacterDetailKey[];

function normalizeOutfitTrim(
  trim: OutfitTrimProp | undefined,
  accentColor?: string,
): OutfitTrimConfig | undefined {
  if (!trim) return undefined;
  if (typeof trim === 'string') {
    return {[trim]: true, accentColor};
  }
  if (Array.isArray(trim)) {
    const cfg: OutfitTrimConfig = {accentColor};
    for (const key of trim) {
      cfg[key] = true;
    }
    return cfg;
  }
  return {
    ...trim,
    accentColor: trim.accentColor ?? accentColor,
  };
}

function normalizeCharacterDetails(
  details: CharacterDetailsProp | undefined,
): CharacterDetailsConfig | undefined {
  if (!details) return undefined;
  if (typeof details === 'string') {
    return {[details]: true};
  }
  if (Array.isArray(details)) {
    const cfg: CharacterDetailsConfig = {};
    for (const key of details) {
      cfg[key] = true;
    }
    return cfg;
  }
  return details;
}

export type CharacterArchetype =
  | 'human'
  | 'angel'
  | 'superhero'
  | 'demon'
  | 'robot'
  | 'shadow_entity'
  | 'beast'
  | 'scp_anomaly'
  | 'cyborg';

export interface RobloxSeedCharacterProps {
  outfit: OutfitId;
  hair?: HairId | null;
  face?: FaceId | null;
  /** Optional timeline of facial expression changes for mid-scene facial acting */
  expressions?: FaceKeyframe[];
  /** Optional timeline of poses with automatic smooth ease-in-out transitions */
  poses?: PoseKeyframe[];
  /** Optional individual hat path under public/, e.g. 'assets/accessories/hats/...' */
  hatPath?: string | null;
  skinColor?: string;
  pose?: PoseName;
  phaseOffset?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Optional fine-tuning for hair offset in HairMount local space */
  hairOffset?: [number, number, number];
  /** Optional cool 3D black sunglasses mounted directly over FaceMount */
  wearingShades?: boolean;
  /** Optional additive [pitch, yaw, roll] head rotation (radians) to look at speakers or props */
  headRotOffset?: [number, number, number];
  /** Optional forward/backward torso lean in radians */
  bodyLean?: number;
  /** Optional subtle character rim light for visual separation from dark/busy backgrounds */
  rimLight?: boolean;
  /** Optional emissive eye glow color (e.g. '#38bdf8', '#facc15') picked up by Bloom */
  emissiveEyes?: string;
  /** Optional 3D layered outfit trim (collar, belt, cuffs, scarf, tie) parented to torso/arms */
  outfitTrim?: OutfitTrimProp;
  /** Optional tasteful 3D character details (watch, pocket square, headphones, glasses) */
  details?: CharacterDetailsProp;
  /** Optional hex accent color applied to outfitTrim and coordinated details */
  accentColor?: string;
  /** Optional character archetype transforming geometry/materials while keeping R6 poses */
  archetype?: CharacterArchetype;
  /** Optional lightweight raised 3D seam/piping lines on torso, sleeves, and trousers (default !IS_FAST_RENDER) */
  surfaceLines?: boolean;
  /** Optional shoe/foot cap hex color (default '#18181b') */
  shoeColor?: string;
  /** Optional glove/hand cap hex color (default skinColor) */
  gloveColor?: string;
  /** Optional custom anatomy overrides routed directly to CustomCharacterRig */
  customAnatomy?: Partial<CustomAnatomySpec>;
  /** Optional vertical/overall height multiplier for human characters (default 1.0) */
  heightScale?: number;
  /** Optional soft grounded contact shadow decal under feet (default true; near-zero CPU cost) */
  contactShadow?: boolean;
  /** Optional override for RoundedBoxGeometry bevel segments (e.g. 3 for hero cast in fast mode) */
  bevelSegments?: number;
  /** Optional lush 3D curly hair crown mounted on HairMount (replaces hair GLB; zero extra load cost) */
  curlyHair?: boolean;
  /** Optional hex color for curly hair (default '#201715' deep espresso-black) */
  curlyHairColor?: string;
  /** Optional glowing wristband counter mounted on left/right forearm (steps, time alive, viewers, etc.) */
  armCounter?: ArmCounterSpec;
  /** Optional limb/head bevel silhouette style ('rounded' default for classic soft cast; 'crisp' micro-bevel for sleek iconic MC) */
  bevelStyle?: 'crisp' | 'rounded';
  /** Optional high-detail 1024x1024 procedural Roblox R6 hero uniform */
  heroUniform?: HeroUniformId;
  /** Optional glowing circular neon iris eye overlay (with additive glow halo even without Bloom) */
  eyeColorPower?: string;
  /** Optional layered hero accessories (blindfold, scarf, wrist cuffs, chest emblem) */
  heroAccessory?: HeroAccessoryConfig;
  /** Face rendering mode: 'procedural' (default for human) crisp parametric 2D canvas, or 'png' legacy fallback */
  faceMode?: 'procedural' | 'png';
  /** Drives deterministic multi-sine mouth cadence only when true (default false) */
  isSpeaking?: boolean;
  /** Speaking mouth opening intensity multiplier 0..1.5 (default 1.0) */
  speakIntensity?: number;
  /** Normalized horizontal gaze offset (-1..1) */
  lookX?: number;
  /** Normalized vertical gaze offset (-1..1) */
  lookY?: number;
  /** Parametric eye/brow/ink styling for procedural faces */
  faceStyle?: FaceStyle;
}

interface EyeLayout {
  x: number;
  y: number;
  tilt: number;
  scaleX: number;
  scaleY: number;
}

const DEFAULT_EYE_LAYOUT: EyeLayout = {x: 0.19, y: 0.08, tilt: 0, scaleX: 1, scaleY: 1};

const FACE_EYE_LAYOUT: Partial<Record<FaceId, EyeLayout>> = {
  happy: {x: 0.19, y: 0.1, tilt: 0, scaleX: 1, scaleY: 1},
  bigSmile: {x: 0.19, y: 0.11, tilt: 0, scaleX: 1, scaleY: 1},
  closedSmile: {x: 0.19, y: 0.08, tilt: 0, scaleX: 1, scaleY: 0.45},
  calmSmile: {x: 0.19, y: 0.08, tilt: 0, scaleX: 1, scaleY: 0.45},
  neutral: {x: 0.19, y: 0.08, tilt: 0, scaleX: 1, scaleY: 1},
  simple: {x: 0.18, y: 0.08, tilt: 0, scaleX: 0.85, scaleY: 0.85},
  smug: {x: 0.19, y: 0.09, tilt: -0.06, scaleX: 1, scaleY: 0.72},
  yeah: {x: 0.19, y: 0.1, tilt: 0, scaleX: 1, scaleY: 1},
  angry: {x: 0.185, y: 0.075, tilt: -0.22, scaleX: 1, scaleY: 0.82},
  hmph: {x: 0.19, y: 0.08, tilt: -0.1, scaleX: 1, scaleY: 0.65},
  crying: {x: 0.19, y: 0.06, tilt: 0.16, scaleX: 1, scaleY: 0.85},
  scared: {x: 0.2, y: 0.11, tilt: 0.12, scaleX: 1.15, scaleY: 1.25},
  ohMy: {x: 0.195, y: 0.1, tilt: 0.05, scaleX: 1.1, scaleY: 1.2},
  woah: {x: 0.195, y: 0.1, tilt: 0, scaleX: 1.1, scaleY: 1.2},
  shocked: {x: 0.2, y: 0.12, tilt: 0, scaleX: 1.18, scaleY: 1.32},
  confused: {x: 0.19, y: 0.09, tilt: 0.08, scaleX: 1, scaleY: 1},
  tired: {x: 0.19, y: 0.055, tilt: 0.08, scaleX: 1, scaleY: 0.58},
  disgusted: {x: 0.19, y: 0.075, tilt: -0.12, scaleX: 1, scaleY: 0.7},
  laugh: {x: 0.19, y: 0.09, tilt: 0.1, scaleX: 1, scaleY: 0.5},
  silly: {x: 0.2, y: 0.09, tilt: 0.18, scaleX: 1.05, scaleY: 1.1},
};

const NON_BLINK_FACES = new Set<FaceId>(['closedSmile', 'calmSmile', 'laugh']);

function getEyeLayout(faceId: FaceId | null): EyeLayout {
  if (!faceId) return DEFAULT_EYE_LAYOUT;
  return FACE_EYE_LAYOUT[faceId] ?? DEFAULT_EYE_LAYOUT;
}

/** Deterministic blink closure amount in [0, 1] lasting 4 frames every ~3.2–4.2s, staggered by phaseOffset. */
function computeBlinkAmount(
  frame: number,
  fps: number,
  phaseOffset: number,
  faceId: FaceId | null,
): number {
  if (!faceId || NON_BLINK_FACES.has(faceId)) return 0;
  const safeFps = Math.max(1, fps);
  const periodFrames = Math.max(
    12,
    Math.round(safeFps * (3.2 + ((Math.abs(phaseOffset) * 1.37) % 1.0))),
  );
  const offsetFrames = Math.round(Math.abs(phaseOffset) * 47);
  const local = ((frame + offsetFrames) % periodFrames + periodFrames) % periodFrames;
  if (local === 0) return 0.65;
  if (local === 1 || local === 2) return 1.0;
  if (local === 3) return 0.55;
  return 0;
}

function resolveSeamColor(
  archetype: CharacterArchetype,
  accentColor: string | undefined,
): string {
  if (archetype === 'angel') return '#cbd5e1';
  if (archetype === 'superhero') return '#1e3a8a';
  if (archetype === 'demon') return '#7f1d1d';
  if (archetype === 'shadow_entity') return '#3b0764';
  if (accentColor) {
    const c = new THREE.Color(accentColor);
    const hsl = {h: 0, s: 0, l: 0};
    c.getHSL(hsl);
    // Keep seam subtly darker and less saturated than accent so it reads cleanly on both light and dark outfits
    c.setHSL(hsl.h, Math.min(0.42, hsl.s * 0.65), Math.max(0.18, Math.min(0.45, hsl.l * 0.62)));
    return `#${c.getHexString()}`;
  }
  return '#334155';
}

const EXPRESSION_TWEEN_FRAMES = 6;

interface ExpressionTransitionState {
  prevFace: FaceId | null;
  activeFace: FaceId | null;
  framesSinceChange: number;
  blend: number;
}

function resolveExpressionTransition(
  baseFace: FaceId | null,
  expressions: FaceKeyframe[] | undefined,
  frame: number,
): ExpressionTransitionState {
  if (!expressions || expressions.length === 0) {
    return {prevFace: baseFace, activeFace: baseFace, framesSinceChange: Infinity, blend: 1};
  }
  let prev = baseFace;
  let active = baseFace;
  let changeFrame = -Infinity;
  for (const kf of expressions) {
    if (frame >= kf.atFrame) {
      if (kf.face !== active) {
        prev = active;
        active = kf.face;
        changeFrame = kf.atFrame;
      }
    }
  }
  if (!Number.isFinite(changeFrame)) {
    return {prevFace: baseFace, activeFace: active, framesSinceChange: Infinity, blend: 1};
  }
  const framesSinceChange = frame - changeFrame;
  const blend =
    framesSinceChange >= EXPRESSION_TWEEN_FRAMES
      ? 1
      : smootherstep(Math.max(0, framesSinceChange) / EXPRESSION_TWEEN_FRAMES);
  return {prevFace: prev, activeFace: active, framesSinceChange, blend};
}

/** Deterministic 3–4 frame blink triggered on expression change so swaps feel animated. */
function computeExpressionChangeBlink(
  framesSinceChange: number,
  prevFace: FaceId | null,
  activeFace: FaceId | null,
): number {
  if (!activeFace || prevFace === activeFace || NON_BLINK_FACES.has(activeFace)) return 0;
  if (framesSinceChange < 0 || framesSinceChange >= 4) return 0;
  if (framesSinceChange === 0) return 0.65;
  if (framesSinceChange === 1) return 1.0;
  if (framesSinceChange === 2) return 0.88;
  return 0.38;
}

/** Deterministic tk()-style multi-sine mouth cadence driven only when isSpeaking === true. */
function computeTalkCadence(
  frame: number,
  fps: number,
  phaseOffset: number,
  intensity: number,
): {talkOpen: number; talkRound: number} {
  const t = frame / Math.max(1, fps);
  const s = phaseOffset * 1.73;
  const env =
    0.52 +
    0.26 * Math.sin(t * 11.3 + s) +
    0.16 * Math.sin(t * 19.7 + s * 2.1) +
    0.09 * Math.sin(t * 5.9 + s * 0.7);
  const pause = 0.56 + 0.44 * Math.sin(t * 3.1 + s * 1.3);
  const clampedInt = Math.max(0, Math.min(1.5, intensity));
  const raw = Math.max(0, Math.min(1, (env - 0.14) * pause * 1.35));
  const talkOpen = raw < 0.08 ? 0 : Math.min(1, raw * clampedInt);
  const talkRound = Math.max(
    0,
    Math.min(1, 0.5 + 0.42 * Math.sin(t * 7.4 + s * 1.7) + 0.18 * Math.cos(t * 13.2 + s)),
  );
  return {talkOpen, talkRound};
}

/** Subtle micro head-acting offset derived from the active facial expression. */
function computeFaceHeadOffset(face: FaceId | null): [number, number, number] {
  switch (face) {
    case 'angry':
    case 'hmph':
      return [0.062, 0, -0.02];
    case 'shocked':
    case 'woah':
      return [-0.072, 0, 0.032];
    case 'scared':
    case 'ohMy':
      return [-0.058, 0.022, -0.042];
    case 'smug':
    case 'yeah':
      return [-0.022, 0.028, 0.062];
    case 'crying':
    case 'tired':
      return [0.08, 0, -0.038];
    case 'confused':
      return [-0.015, 0.02, 0.08];
    case 'disgusted':
      return [-0.028, -0.032, 0.032];
    case 'laugh':
    case 'bigSmile':
      return [-0.038, 0, 0.024];
    case 'silly':
      return [-0.018, 0, -0.07];
    default:
      return [0, 0, 0];
  }
}

function computeFacePlaneSize(tex: THREE.Texture): [number, number] {
  const img = tex.image as {width?: number; height?: number} | undefined;
  const w0 = img?.width ?? 1;
  const h0 = img?.height ?? 1;
  const aspect = w0 > 0 && h0 > 0 ? w0 / h0 : 1;
  const maxW = 0.88;
  const maxH = 0.84;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return [w, h];
}

export const RobloxSeedCharacter: React.FC<RobloxSeedCharacterProps> = ({
  outfit,
  hair = null,
  face = null,
  expressions,
  hatPath = null,
  skinColor = '#F2CCA8',
  pose = 'idle',
  poses,
  phaseOffset = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = DEFAULT_CHARACTER_SCALE,
  hairOffset = [0, 0.05, 0],
  wearingShades = false,
  headRotOffset = [0, 0, 0],
  bodyLean = 0,
  rimLight = false,
  emissiveEyes,
  outfitTrim,
  details,
  accentColor,
  archetype = 'human',
  surfaceLines,
  shoeColor,
  gloveColor,
  customAnatomy,
  heightScale = 1.0,
  contactShadow = true,
  bevelSegments,
  curlyHair = false,
  curlyHairColor = '#201715',
  armCounter,
  bevelStyle = 'rounded',
  heroUniform,
  eyeColorPower,
  heroAccessory,
  faceMode,
  isSpeaking = false,
  speakIntensity = 1.0,
  lookX = 0,
  lookY = 0,
  faceStyle,
}) => {
  const isCrispBevel = bevelStyle === 'crisp';
  const effectiveFaceMode: 'procedural' | 'png' =
    faceMode ?? (archetype === 'human' ? 'procedural' : 'png');
  const resolvedFaceStyle: FaceStyle =
    faceStyle ?? (heroUniform || isCrispBevel ? 'hero' : 'standard');
  const effectiveSurfaceLines = surfaceLines ?? (isCrispBevel ? false : !IS_FAST_RENDER);
  // Never route 'human' (or omitted default) to non-human CustomCharacterRig models
  const useCustomRig =
    archetype !== 'human' && (CUSTOM_RIG_ARCHETYPES.has(archetype) || Boolean(customAnatomy));
  const useProceduralFace =
    !useCustomRig && archetype !== 'robot' && effectiveFaceMode === 'procedural';
  const resolvedOutfitTrim = useMemo(
    () => normalizeOutfitTrim(outfitTrim, accentColor),
    [outfitTrim, accentColor],
  );
  const resolvedDetails = useMemo(
    () => normalizeCharacterDetails(details),
    [details],
  );
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera} = useThree();

  const exprState = resolveExpressionTransition(face, expressions, frame);
  const activeFace = exprState.activeFace;
  const cleanOutfit = OUTFITS[outfit]?.replace(/^(public\/|\/)/, '') ?? OUTFITS[outfit];
  const outfitUrl = staticFile(cleanOutfit);
  const cleanHair = hair && HAIRSTYLES[hair] ? HAIRSTYLES[hair].replace(/^(public\/|\/)/, '') : null;
  const hairUrl = cleanHair ? staticFile(cleanHair) : null;
  const cleanHat = hatPath ? hatPath.replace(/^(public\/|\/)/, '') : null;
  const hatUrl = cleanHat ? staticFile(cleanHat) : null;
  const cleanFace =
    !useProceduralFace && activeFace && FACE_EMOTIONS[activeFace]
      ? FACE_EMOTIONS[activeFace].replace(/^(public\/|\/)/, '')
      : null;
  const faceUrl = cleanFace ? staticFile(cleanFace) : null;

  // Synchronous delayRender on mount so Remotion waits until GLBs + textures are drawn
  const [initHandle] = useState<number | null>(() =>
    useCustomRig
      ? null
      : delayRender(`Init RobloxSeedCharacter(${outfit}, ${hair ?? 'none'}, ${activeFace})`),
  );
  const pendingHandleRef = useRef<number | null>(initHandle);

  const [loaded, setLoaded] = useState<{
    key: string;
    body: THREE.Object3D;
    faceMount: THREE.Object3D | null;
  } | null>(null);

  const [loadedFace, setLoadedFace] = useState<{
    url: string | null;
    tex: THREE.Texture | null;
  }>({url: null, tex: null});

  // Body GLB key excludes faceUrl so mid-scene facial acting swaps textures without reloading the whole rig
  const outfitTrimKey = resolvedOutfitTrim ? JSON.stringify(resolvedOutfitTrim) : '';
  const detailsKey = resolvedDetails ? JSON.stringify(resolvedDetails) : '';
  const heroAccessoryKey = heroAccessory ? JSON.stringify(heroAccessory) : '';
  const resolvedSegments = isCrispBevel ? 3 : (bevelSegments ?? FAST_ROUNDED_SEGMENTS);
  const contactShadowTex = useMemo(
    () => (contactShadow ? getContactShadowTexture() : null),
    [contactShadow],
  );
  const bodyAssetKey = `${outfitUrl}|${hairUrl ?? ''}|${hatUrl ?? ''}|${skinColor}|${shoeColor ?? ''}|${gloveColor ?? ''}|${hairOffset.join(',')}|${wearingShades}|${outfitTrimKey}|${detailsKey}|${accentColor ?? ''}|${archetype}|${effectiveSurfaceLines}|${resolvedSegments}|${bevelStyle}|${heroUniform ?? ''}|${heroAccessoryKey}|${curlyHair ? curlyHairColor : ''}`;

  useEffect(() => {
    if (useCustomRig) return;
    let cancelled = false;
    if (pendingHandleRef.current === null) {
      pendingHandleRef.current = delayRender(`Reload RobloxSeedCharacter(${outfit})`);
    }
    const handle = pendingHandleRef.current;

    Promise.all([
      loadGltfCached(outfitUrl),
      hairUrl ? loadGltfCached(hairUrl) : Promise.resolve(null),
      hatUrl ? loadGltfCached(hatUrl) : Promise.resolve(null),
    ])
      .then(([bodyGltf, hairGltf, hatGltf]) => {
        if (cancelled) return;

        const body = bodyGltf.scene.clone(true);
        const rimUniforms: CharacterRimUniforms = {
          uCharRimColor: {value: new THREE.Color('#ffffff')},
          uCharRimStrength: {value: 0},
        };
        body.userData.__rimUniforms = rimUniforms;
        const clothBump = getClothBumpTexture();
        const heroTexSet = heroUniform ? getHeroUniformTextures(heroUniform) : null;
        const makeClothMat = (map: THREE.Texture | null, color?: string) => {
          const m = new THREE.MeshStandardMaterial({
            map: map ?? undefined,
            color: color ? new THREE.Color(color) : new THREE.Color('#ffffff'),
            roughness: isCrispBevel ? 0.78 : 0.84,
            metalness: 0.0,
            envMapIntensity: 0.25,
          });
          if (clothBump) {
            m.bumpMap = clothBump;
            m.bumpScale = isCrispBevel ? 0.01 : 0.02;
          }
          attachCharacterRimShader(m, rimUniforms, 'cloth');
          m.needsUpdate = true;
          return m;
        };

        body.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const isTorso = obj.name === 'Torso';
            const isArm =
              obj.name === 'Left Arm' ||
              obj.name === 'Left_Arm' ||
              obj.name === 'LeftArm' ||
              obj.name === 'Right Arm' ||
              obj.name === 'Right_Arm' ||
              obj.name === 'RightArm';
            const isLeg =
              obj.name === 'Left Leg' ||
              obj.name === 'Left_Leg' ||
              obj.name === 'LeftLeg' ||
              obj.name === 'Right Leg' ||
              obj.name === 'Right_Leg' ||
              obj.name === 'RightLeg';
            if (BEVEL_MESH_NAMES.has(obj.name) && obj.geometry instanceof THREE.BufferGeometry) {
              const limbRadius = isCrispBevel ? 0.04 : (isTorso ? 0.28 : 0.36);
              if (heroTexSet && archetype === 'human') {
                obj.geometry = buildHeroUniformBoxGeometry(obj.geometry, limbRadius, resolvedSegments);
              } else {
                obj.geometry = bevelizeBoxGeometryWithUVs(obj.geometry, limbRadius, resolvedSegments);
              }
            } else if (obj.name === 'Head' && obj.geometry instanceof THREE.BufferGeometry) {
              const posAttr = obj.geometry.getAttribute('position');
              if (posAttr && posAttr.count <= 36) {
                const headRadius = isCrispBevel ? 0.04 : 0.30;
                obj.geometry = bevelizeBoxGeometryWithUVs(obj.geometry, headRadius, Math.min(6, resolvedSegments));
              } else {
                obj.geometry = obj.geometry.clone();
                obj.geometry.computeVertexNormals();
              }
            }
            if (heroTexSet && archetype === 'human' && (isTorso || isArm || isLeg)) {
              if (isTorso) {
                const sideMat = makeClothMat(heroTexSet.torsoSides);
                const topBottomMat = makeClothMat(null, heroTexSet.blazerColor);
                const frontMat = makeClothMat(heroTexSet.torsoFront);
                const backMat = makeClothMat(heroTexSet.torsoBack);
                obj.material = [sideMat, sideMat, topBottomMat, topBottomMat, frontMat, backMat];
              } else if (isArm) {
                const sleeveMat = makeClothMat(heroTexSet.arm);
                const shoulderMat = makeClothMat(null, heroTexSet.blazerColor);
                const handEndMat = makeClothMat(null, gloveColor ?? skinColor);
                obj.material = [sleeveMat, sleeveMat, shoulderMat, handEndMat, sleeveMat, sleeveMat];
              } else {
                const legMat = makeClothMat(heroTexSet.leg);
                const hipMat = makeClothMat(null, heroTexSet.pantsColor);
                const soleMat = makeClothMat(null, heroTexSet.shoeColor);
                obj.material = [legMat, legMat, hipMat, soleMat, legMat, legMat];
              }
            } else if (obj.material instanceof THREE.MeshStandardMaterial) {
              const mat = obj.material.clone();
              if (archetype === 'angel') {
                if (obj.name === 'Head') {
                  mat.color = new THREE.Color(skinColor);
                  mat.roughness = 0.52;
                  mat.metalness = 0.0;
                  mat.envMapIntensity = 0.35;
                } else {
                  mat.map = null;
                  mat.color = new THREE.Color('#f8fafc');
                  mat.roughness = 0.72;
                  mat.metalness = 0.08;
                  mat.envMapIntensity = 0.38;
                  if (clothBump) {
                    mat.bumpMap = clothBump;
                    mat.bumpScale = 0.02;
                  }
                }
                attachCharacterRimShader(mat, rimUniforms, obj.name === 'Head' ? 'skin' : 'cloth');
              } else if (archetype === 'superhero') {
                if (obj.name === 'Head') {
                  mat.color = new THREE.Color(skinColor);
                  mat.roughness = 0.54;
                  mat.metalness = 0.0;
                  mat.envMapIntensity = 0.32;
                } else {
                  mat.map = null;
                  mat.color = new THREE.Color(obj.name === 'Torso' ? '#1d4ed8' : '#0f172a');
                  mat.roughness = 0.62;
                  mat.metalness = 0.14;
                  mat.envMapIntensity = 0.42;
                  if (clothBump) {
                    mat.bumpMap = clothBump;
                    mat.bumpScale = 0.016;
                  }
                }
                attachCharacterRimShader(mat, rimUniforms, obj.name === 'Head' ? 'skin' : 'cloth');
              } else if (obj.name === 'Head') {
                mat.color = new THREE.Color(skinColor);
                mat.roughness = 0.54;
                mat.metalness = 0.0;
                mat.envMapIntensity = 0.32;
                attachCharacterRimShader(mat, rimUniforms, 'skin');
              } else {
                mat.roughness = 0.84;
                mat.metalness = 0.0;
                mat.envMapIntensity = 0.25;
                if (clothBump) {
                  mat.bumpMap = clothBump;
                  mat.bumpScale = 0.02;
                }
                attachCharacterRimShader(mat, rimUniforms, 'cloth');
              }
              mat.needsUpdate = true;
              obj.material = mat;
            }
          }
        });

        const hairObj = hairGltf ? hairGltf.scene.clone(true) : null;
        if (hairObj) {
          hairObj.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
        }

        const hatObj = hatGltf ? hatGltf.scene.clone(true) : null;
        if (hatObj) {
          hatObj.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
        }

        const faceMount = body.getObjectByName('FaceMount') ?? null;

        if (faceMount && wearingShades) {
          const shadesGroup = new THREE.Group();
          shadesGroup.name = 'AttachedShades';
          shadesGroup.position.set(0, 0.14, 0.08);
          const lensMat = new THREE.MeshStandardMaterial({
            color: '#090d16',
            metalness: 0.72,
            roughness: 0.16,
          });
          const leftLens = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.22, 0.07, 2, 0.03), lensMat);
          leftLens.position.set(-0.24, 0, 0);
          const rightLens = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.22, 0.07, 2, 0.03), lensMat);
          rightLens.position.set(0.24, 0, 0);
          const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.06, 0.06, 2, 0.015), lensMat);
          bridge.position.set(0, 0.04, 0);
          const leftTemple = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.055, 0.58, 2, 0.015), lensMat);
          leftTemple.position.set(-0.41, 0.03, -0.28);
          const rightTemple = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.055, 0.58, 2, 0.015), lensMat);
          rightTemple.position.set(0.41, 0.03, -0.28);
          shadesGroup.add(leftLens, rightLens, bridge, leftTemple, rightTemple);
          faceMount.add(shadesGroup);
        }

        const hairMount = body.getObjectByName('HairMount');
        if (hairMount) {
          if (curlyHair) {
            const curlsGroup = new THREE.Group();
            curlsGroup.name = 'CurlyHairCrown';
            const curlGeo = new THREE.SphereGeometry(1, 10, 8);
            const curlMat = new THREE.MeshStandardMaterial({
              color: curlyHairColor,
              roughness: 0.72,
              metalness: 0.04,
            });
            // Base inner dome seated tightly inside the head
            const baseCap = new THREE.Mesh(curlGeo, curlMat);
            baseCap.position.set(0, 0.14, -0.04);
            baseCap.scale.set(0.7, 0.44, 0.68);
            curlsGroup.add(baseCap);

            // Tight, cropped curly-fade cluster puffs (shortened height, snug to head)
            const curls: Array<[number, number, number, number]> = [
              // Low tight crown curls
              [0, 0.46, 0.0, 0.24],
              [-0.28, 0.43, 0.02, 0.21],
              [0.28, 0.43, 0.02, 0.21],
              [-0.15, 0.5, -0.18, 0.22],
              [0.15, 0.5, -0.18, 0.22],
              [0, 0.42, -0.34, 0.23],
              [-0.34, 0.4, -0.26, 0.21],
              [0.34, 0.4, -0.26, 0.21],
              // Short front fringe hugging forehead (center filler closes diamond gap)
              [0, 0.36, 0.34, 0.22],
              [0, 0.29, 0.42, 0.18],
              [-0.24, 0.35, 0.32, 0.2],
              [0.24, 0.35, 0.32, 0.2],
              [-0.44, 0.32, 0.22, 0.18],
              [0.44, 0.32, 0.22, 0.18],
              [-0.12, 0.3, 0.42, 0.17],
              [0.13, 0.3, 0.42, 0.17],
              // Snug cropped sides
              [-0.54, 0.24, 0.02, 0.19],
              [0.54, 0.24, 0.02, 0.19],
              [-0.56, 0.08, -0.06, 0.18],
              [0.56, 0.08, -0.06, 0.18],
              [-0.52, 0.22, -0.26, 0.19],
              [0.52, 0.22, -0.26, 0.19],
              // Snug back curls
              [0, 0.24, -0.5, 0.22],
              [-0.3, 0.2, -0.46, 0.2],
              [0.3, 0.2, -0.46, 0.2],
              [0, 0.04, -0.52, 0.2],
              [-0.28, 0.04, -0.46, 0.19],
              [0.28, 0.04, -0.46, 0.19],
            ];
            for (const [cx, cy, cz, cr] of curls) {
              const puff = new THREE.Mesh(curlGeo, curlMat);
              puff.position.set(cx, cy, cz);
              puff.scale.set(cr * 1.04, cr * 0.78, cr * 1.0);
              curlsGroup.add(puff);
            }
            curlsGroup.position.set(hairOffset[0], hairOffset[1] - 0.38, hairOffset[2]);
            hairMount.add(curlsGroup);
          } else if (hairObj) {
            hairObj.position.set(hairOffset[0], hairOffset[1], hairOffset[2]);
            hairMount.add(hairObj);
          }
          if (hatObj) {
            hatObj.position.set(0, 0.06, 0);
            hairMount.add(hatObj);
          }
        }

        if (resolvedOutfitTrim) {
          const trimFabricMat = new THREE.MeshStandardMaterial({
            color: resolvedOutfitTrim.accentColor ?? accentColor ?? '#1e293b',
            roughness: 0.52,
            metalness: 0.05,
          });
          const trimLeatherMat = new THREE.MeshStandardMaterial({
            color: '#18181b',
            roughness: 0.38,
            metalness: 0.12,
          });
          const trimMetalMat = new THREE.MeshStandardMaterial({
            color: '#d4af37',
            roughness: 0.22,
            metalness: 0.85,
          });

          const addTrimMesh = (
            parent: THREE.Object3D,
            geo: THREE.BufferGeometry,
            mat: THREE.Material,
            pos: [number, number, number],
            rot: [number, number, number] = [0, 0, 0],
          ) => {
            const m = new THREE.Mesh(geo, mat);
            m.position.set(pos[0], pos[1], pos[2]);
            m.rotation.set(rot[0], rot[1], rot[2]);
            m.castShadow = true;
            m.receiveShadow = true;
            parent.add(m);
          };

          const torsoMesh = body.getObjectByName('Torso');
          if (torsoMesh instanceof THREE.Mesh) {
            torsoMesh.geometry.computeBoundingBox();
            const tb = torsoMesh.geometry.boundingBox;
            if (tb) {
              const tSize = new THREE.Vector3();
              const tCenter = new THREE.Vector3();
              tb.getSize(tSize);
              tb.getCenter(tCenter);

              if (resolvedOutfitTrim.collar) {
                const collarRim = new RoundedBoxGeometry(
                  tSize.x * 0.56,
                  0.14,
                  tSize.z + 0.08,
                  2,
                  0.035,
                );
                addTrimMesh(torsoMesh, collarRim, trimFabricMat, [
                  tCenter.x,
                  tCenter.y + tSize.y * 0.47,
                  tCenter.z,
                ]);
                const lapelGeo = new RoundedBoxGeometry(0.18, 0.34, 0.06, 2, 0.02);
                addTrimMesh(
                  torsoMesh,
                  lapelGeo,
                  trimFabricMat,
                  [tCenter.x - 0.18, tCenter.y + tSize.y * 0.34, tCenter.z + tSize.z * 0.5 + 0.02],
                  [0, 0, 0.28],
                );
                addTrimMesh(
                  torsoMesh,
                  lapelGeo,
                  trimFabricMat,
                  [tCenter.x + 0.18, tCenter.y + tSize.y * 0.34, tCenter.z + tSize.z * 0.5 + 0.02],
                  [0, 0, -0.28],
                );
              }

              if (resolvedOutfitTrim.belt) {
                const beltGeo = new RoundedBoxGeometry(
                  tSize.x + 0.08,
                  0.18,
                  tSize.z + 0.08,
                  2,
                  0.04,
                );
                addTrimMesh(torsoMesh, beltGeo, trimLeatherMat, [
                  tCenter.x,
                  tCenter.y - tSize.y * 0.39,
                  tCenter.z,
                ]);
                const buckleGeo = new RoundedBoxGeometry(0.28, 0.22, 0.08, 2, 0.025);
                addTrimMesh(torsoMesh, buckleGeo, trimMetalMat, [
                  tCenter.x,
                  tCenter.y - tSize.y * 0.39,
                  tCenter.z + tSize.z * 0.5 + 0.04,
                ]);
              }

              if (resolvedOutfitTrim.scarf) {
                const scarfWrapGeo = new RoundedBoxGeometry(
                  tSize.x * 0.72,
                  0.26,
                  tSize.z + 0.16,
                  3,
                  0.085,
                );
                addTrimMesh(torsoMesh, scarfWrapGeo, trimFabricMat, [
                  tCenter.x,
                  tCenter.y + tSize.y * 0.49,
                  tCenter.z,
                ]);
                const scarfTailGeo = new RoundedBoxGeometry(0.3, 0.62, 0.1, 2, 0.035);
                const scarfTail = new THREE.Mesh(scarfTailGeo, trimFabricMat);
                scarfTail.name = 'ScarfTail';
                scarfTail.position.set(
                  tCenter.x + 0.18,
                  tCenter.y + tSize.y * 0.2,
                  tCenter.z + tSize.z * 0.5 + 0.06,
                );
                scarfTail.rotation.set(0.06, 0, -0.08);
                scarfTail.castShadow = true;
                scarfTail.receiveShadow = true;
                torsoMesh.add(scarfTail);
              }

              if (resolvedOutfitTrim.tie) {
                const tieKnotGeo = new RoundedBoxGeometry(0.18, 0.16, 0.07, 2, 0.025);
                addTrimMesh(torsoMesh, tieKnotGeo, trimFabricMat, [
                  tCenter.x,
                  tCenter.y + tSize.y * 0.34,
                  tCenter.z + tSize.z * 0.5 + 0.03,
                ]);
                const tieBladeGeo = new RoundedBoxGeometry(0.16, 0.58, 0.05, 2, 0.02);
                addTrimMesh(torsoMesh, tieBladeGeo, trimFabricMat, [
                  tCenter.x,
                  tCenter.y + tSize.y * 0.04,
                  tCenter.z + tSize.z * 0.5 + 0.025,
                ]);
                const tieTipGeo = new RoundedBoxGeometry(0.12, 0.12, 0.05, 2, 0.015);
                addTrimMesh(
                  torsoMesh,
                  tieTipGeo,
                  trimFabricMat,
                  [tCenter.x, tCenter.y - tSize.y * 0.25, tCenter.z + tSize.z * 0.5 + 0.025],
                  [0, 0, Math.PI * 0.25],
                );
              }
            }
          }

          if (resolvedOutfitTrim.cuffs) {
            for (const armName of ['Left Arm', 'Left_Arm', 'LeftArm', 'Right Arm', 'Right_Arm', 'RightArm']) {
              const armMesh = body.getObjectByName(armName);
              if (armMesh instanceof THREE.Mesh) {
                armMesh.geometry.computeBoundingBox();
                const ab = armMesh.geometry.boundingBox;
                if (ab) {
                  const aSize = new THREE.Vector3();
                  const aCenter = new THREE.Vector3();
                  ab.getSize(aSize);
                  ab.getCenter(aCenter);
                  const cuffGeo = new RoundedBoxGeometry(
                    aSize.x + 0.07,
                    0.15,
                    aSize.z + 0.07,
                    2,
                    0.035,
                  );
                  addTrimMesh(armMesh, cuffGeo, trimFabricMat, [
                    aCenter.x,
                    aCenter.y - aSize.y * 0.24,
                    aCenter.z,
                  ]);
                }
              }
            }
          }
        }

        const addDetailMesh = (
          parent: THREE.Object3D,
          geo: THREE.BufferGeometry,
          mat: THREE.Material,
          pos: [number, number, number],
          rot: [number, number, number] = [0, 0, 0],
        ) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(pos[0], pos[1], pos[2]);
          m.rotation.set(rot[0], rot[1], rot[2]);
          m.castShadow = true;
          m.receiveShadow = true;
          parent.add(m);
        };

        if (resolvedDetails) {
          const metalDetailMat = new THREE.MeshStandardMaterial({
            color: '#cbd5e1',
            metalness: 0.85,
            roughness: 0.22,
          });
          const darkStrapMat = new THREE.MeshStandardMaterial({
            color: '#18181b',
            roughness: 0.48,
            metalness: 0.08,
          });
          const clothAccentMat = new THREE.MeshStandardMaterial({
            color: accentColor ?? '#f8fafc',
            roughness: 0.82,
            metalness: 0.0,
          });

          if (resolvedDetails.watch) {
            const leftArm =
              body.getObjectByName('Left Arm') ??
              body.getObjectByName('Left_Arm') ??
              body.getObjectByName('LeftArm');
            if (leftArm instanceof THREE.Mesh) {
              leftArm.geometry.computeBoundingBox();
              const ab = leftArm.geometry.boundingBox;
              if (ab) {
                const aSize = new THREE.Vector3();
                const aCenter = new THREE.Vector3();
                ab.getSize(aSize);
                ab.getCenter(aCenter);
                addDetailMesh(
                  leftArm,
                  new RoundedBoxGeometry(aSize.x + 0.06, 0.08, aSize.z + 0.06, 3, 0.02),
                  darkStrapMat,
                  [aCenter.x, aCenter.y - aSize.y * 0.3, aCenter.z],
                );
                addDetailMesh(
                  leftArm,
                  new RoundedBoxGeometry(0.14, 0.11, 0.06, 2, 0.015),
                  metalDetailMat,
                  [aCenter.x + aSize.x * 0.5 + 0.02, aCenter.y - aSize.y * 0.3, aCenter.z],
                  [0, Math.PI * 0.5, 0],
                );
              }
            }
          }

          if (resolvedDetails.pocketSquare) {
            const torsoMesh = body.getObjectByName('Torso');
            if (torsoMesh instanceof THREE.Mesh) {
              torsoMesh.geometry.computeBoundingBox();
              const tb = torsoMesh.geometry.boundingBox;
              if (tb) {
                const tSize = new THREE.Vector3();
                const tCenter = new THREE.Vector3();
                tb.getSize(tSize);
                tb.getCenter(tCenter);
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.22, 0.1, 0.04, 2, 0.012),
                  clothAccentMat,
                  [tCenter.x + tSize.x * 0.24, tCenter.y + tSize.y * 0.18, tCenter.z + tSize.z * 0.5 + 0.015],
                  [0, 0, -0.08],
                );
              }
            }
          }

          if (resolvedDetails.headphones) {
            const headMesh = body.getObjectByName('Head');
            if (headMesh) {
              addDetailMesh(
                headMesh,
                new THREE.TorusGeometry(0.62, 0.055, 10, 24, Math.PI),
                darkStrapMat,
                [0, 0.08, 0],
              );
              const earcupAccentMat = accentColor
                ? new THREE.MeshStandardMaterial({
                    color: accentColor,
                    metalness: 0.45,
                    roughness: 0.35,
                  })
                : metalDetailMat;
              for (const side of [-1, 1]) {
                addDetailMesh(
                  headMesh,
                  new RoundedBoxGeometry(0.14, 0.34, 0.3, 3, 0.05),
                  darkStrapMat,
                  [side * 0.62, 0.05, 0],
                );
                addDetailMesh(
                  headMesh,
                  new RoundedBoxGeometry(0.06, 0.26, 0.22, 2, 0.03),
                  earcupAccentMat,
                  [side * 0.68, 0.05, 0],
                );
              }
            }
          }

          if (resolvedDetails.glasses && faceMount && !wearingShades) {
            const glassesGroup = new THREE.Group();
            glassesGroup.name = 'AttachedGlasses';
            glassesGroup.position.set(0, 0.14, 0.075);
            const frameMat = new THREE.MeshStandardMaterial({
              color: accentColor ?? '#1e293b',
              metalness: 0.65,
              roughness: 0.28,
            });
            const clearLensMat = new THREE.MeshStandardMaterial({
              color: '#e0f2fe',
              metalness: 0.15,
              roughness: 0.08,
              transparent: true,
              opacity: 0.22,
              depthWrite: false,
            });
            for (const side of [-1, 1]) {
              const xOff = side * 0.23;
              // Top, bottom, inner, outer rim bars
              const topBar = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.04, 0.04, 2, 0.01), frameMat);
              topBar.position.set(xOff, 0.095, 0);
              const bottomBar = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.035, 0.04, 2, 0.01), frameMat);
              bottomBar.position.set(xOff, -0.095, 0);
              const outerBar = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.21, 0.04, 2, 0.01), frameMat);
              outerBar.position.set(xOff + side * 0.15, 0, 0);
              const innerBar = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.21, 0.04, 2, 0.01), frameMat);
              innerBar.position.set(xOff - side * 0.15, 0, 0);
              const lens = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.17, 0.015, 1, 0.005), clearLensMat);
              lens.position.set(xOff, 0, -0.005);
              const temple = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.035, 0.56, 2, 0.01), frameMat);
              temple.position.set(xOff + side * 0.15, 0.04, -0.28);
              glassesGroup.add(topBar, bottomBar, outerBar, innerBar, lens, temple);
            }
            const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.035, 0.04, 2, 0.01), frameMat);
            bridge.position.set(0, 0.045, 0);
            glassesGroup.add(bridge);
            faceMount.add(glassesGroup);
          }
        }

        if (archetype !== 'human') {
          const headMesh = body.getObjectByName('Head');
          const torsoMesh = body.getObjectByName('Torso');
          const leftArm =
            body.getObjectByName('Left Arm') ??
            body.getObjectByName('Left_Arm') ??
            body.getObjectByName('LeftArm');
          const rightArm =
            body.getObjectByName('Right Arm') ??
            body.getObjectByName('Right_Arm') ??
            body.getObjectByName('RightArm');

          if (archetype === 'angel') {
            const wingFeatherMat = new THREE.MeshStandardMaterial({
              color: '#f8fafc',
              roughness: 0.68,
              metalness: 0.06,
              emissive: '#fef9c3',
              emissiveIntensity: 0.08,
            });
            const goldTrimMat = new THREE.MeshStandardMaterial({
              color: '#f59e0b',
              roughness: 0.28,
              metalness: 0.82,
            });
            const haloMat = new THREE.MeshStandardMaterial({
              color: '#fde047',
              emissive: '#fbbf24',
              emissiveIntensity: 2.4,
              toneMapped: false,
            });
            if (headMesh) {
              addDetailMesh(
                headMesh,
                new THREE.TorusGeometry(0.48, 0.055, 12, 32),
                haloMat,
                [0, 0.96, -0.02],
                [Math.PI * 0.5 - 0.1, 0, 0],
              );
            }
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.42, 0.42, 0.08, 3, 0.03),
                goldTrimMat,
                [0, 0.2, 0.52],
                [0, 0, Math.PI * 0.25],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(2.04, 0.18, 1.06, 3, 0.04),
                goldTrimMat,
                [0, -0.78, 0],
              );
              for (const side of [-1, 1]) {
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.28, 0.32, 0.16, 3, 0.05),
                  goldTrimMat,
                  [side * 0.34, 0.48, -0.58],
                  [0.08, -side * 0.25, -side * 0.15],
                );
                const wingBlades: Array<{
                  w: number;
                  h: number;
                  pos: [number, number, number];
                  rot: [number, number, number];
                }> = [
                  {
                    w: 0.28,
                    h: 1.45,
                    pos: [side * 1.15, 0.88, -0.82],
                    rot: [0.18, -side * 0.34, -side * 0.62],
                  },
                  {
                    w: 0.26,
                    h: 1.25,
                    pos: [side * 1.02, 0.52, -0.78],
                    rot: [0.16, -side * 0.32, -side * 0.48],
                  },
                  {
                    w: 0.24,
                    h: 1.02,
                    pos: [side * 0.84, 0.2, -0.74],
                    rot: [0.14, -side * 0.28, -side * 0.34],
                  },
                  {
                    w: 0.22,
                    h: 0.78,
                    pos: [side * 0.62, -0.04, -0.7],
                    rot: [0.12, -side * 0.24, -side * 0.2],
                  },
                ];
                for (const blade of wingBlades) {
                  addDetailMesh(
                    torsoMesh,
                    new RoundedBoxGeometry(blade.w, blade.h, 0.08, 3, 0.035),
                    wingFeatherMat,
                    blade.pos,
                    blade.rot,
                  );
                }
              }
            }
            for (const arm of [leftArm, rightArm]) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.06, 0.22, 1.06, 3, 0.05),
                  goldTrimMat,
                  [0, -0.68, 0],
                );
              }
            }
          } else if (archetype === 'superhero') {
            const capeMat = new THREE.MeshStandardMaterial({
              color: '#dc2626',
              roughness: 0.72,
              metalness: 0.06,
            });
            const heroGoldMat = new THREE.MeshStandardMaterial({
              color: '#facc15',
              roughness: 0.26,
              metalness: 0.82,
            });
            const heroAccentMat = new THREE.MeshStandardMaterial({
              color: '#0f172a',
              roughness: 0.45,
              metalness: 0.35,
            });
            const crestGlowMat = new THREE.MeshStandardMaterial({
              color: '#38bdf8',
              emissive: '#38bdf8',
              emissiveIntensity: 2.2,
              toneMapped: false,
            });
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.56, 0.56, 0.08, 3, 0.03),
                heroGoldMat,
                [0, 0.24, 0.52],
                [0, 0, Math.PI * 0.25],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.32, 0.32, 0.1, 3, 0.025),
                crestGlowMat,
                [0, 0.24, 0.53],
                [0, 0, Math.PI * 0.25],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(2.06, 0.2, 1.08, 3, 0.04),
                heroGoldMat,
                [0, -0.78, 0],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(1.42, 0.18, 0.14, 3, 0.04),
                heroGoldMat,
                [0, 0.82, -0.54],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(1.68, 2.55, 0.08, 4, 0.035),
                capeMat,
                [0, -0.36, -0.82],
                [0.22, 0, 0],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(1.86, 0.45, 0.08, 3, 0.035),
                capeMat,
                [0, -1.48, -1.08],
                [0.32, 0, 0],
              );
            }
            for (const [arm, side] of [
              [leftArm, 1],
              [rightArm, -1],
            ] as const) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.18, 0.38, 1.18, 3, 0.09),
                  heroGoldMat,
                  [0, 0.72, 0],
                  [0, 0, side * 0.16],
                );
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.1, 0.64, 1.1, 3, 0.06),
                  heroAccentMat,
                  [0, -0.36, 0],
                );
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.14, 0.14, 1.14, 3, 0.04),
                  heroGoldMat,
                  [0, -0.08, 0],
                );
              }
            }
          } else if (archetype === 'demon') {
            const hornMat = new THREE.MeshStandardMaterial({
              color: '#1f1215',
              roughness: 0.35,
              metalness: 0.25,
            });
            const pauldronMat = new THREE.MeshStandardMaterial({
              color: '#450a0a',
              roughness: 0.5,
              metalness: 0.3,
            });
            const runeMat = new THREE.MeshStandardMaterial({
              color: '#ef4444',
              emissive: '#ef4444',
              emissiveIntensity: 2.4,
              toneMapped: false,
            });
            if (headMesh) {
              for (const side of [-1, 1]) {
                addDetailMesh(
                  headMesh,
                  new THREE.ConeGeometry(0.11, 0.42, 10),
                  hornMat,
                  [side * 0.36, 0.68, 0.05],
                  [-0.2, 0, -side * 0.35],
                );
                addDetailMesh(
                  headMesh,
                  new THREE.ConeGeometry(0.07, 0.34, 10),
                  hornMat,
                  [side * 0.5, 0.94, -0.02],
                  [-0.45, 0, -side * 0.15],
                );
              }
            }
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.32, 0.32, 0.08, 2, 0.02),
                runeMat,
                [0, 0.15, 0.52],
                [0, 0, Math.PI * 0.25],
              );
            }
            for (const [arm, side] of [
              [leftArm, 1],
              [rightArm, -1],
            ] as const) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.16, 0.36, 1.16, 3, 0.08),
                  pauldronMat,
                  [0, 0.72, 0],
                  [0, 0, side * 0.18],
                );
              }
            }
          } else if (archetype === 'robot') {
            const chromeMat = new THREE.MeshStandardMaterial({
              color: '#94a3b8',
              metalness: 0.85,
              roughness: 0.22,
            });
            const coreMat = new THREE.MeshStandardMaterial({
              color: '#22d3ee',
              emissive: '#22d3ee',
              emissiveIntensity: 2.5,
              toneMapped: false,
            });
            if (headMesh) {
              addDetailMesh(
                headMesh,
                new THREE.CylinderGeometry(0.035, 0.045, 0.46, 10),
                chromeMat,
                [0.28, 0.78, -0.08],
              );
              addDetailMesh(headMesh, new THREE.SphereGeometry(0.075, 12, 12), coreMat, [0.28, 1.03, -0.08]);
            }
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16),
                chromeMat,
                [0, 0.22, 0.52],
                [Math.PI * 0.5, 0, 0],
              );
              addDetailMesh(
                torsoMesh,
                new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16),
                coreMat,
                [0, 0.22, 0.53],
                [Math.PI * 0.5, 0, 0],
              );
            }
            for (const arm of [leftArm, rightArm]) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.08, 0.68, 1.08, 3, 0.06),
                  chromeMat,
                  [0, -0.35, 0],
                );
              }
            }
          } else if (archetype === 'shadow_entity') {
            const shardMat = new THREE.MeshStandardMaterial({
              color: '#18181b',
              roughness: 0.3,
              metalness: 0.4,
            });
            const voidGlowMat = new THREE.MeshStandardMaterial({
              color: '#a855f7',
              emissive: '#a855f7',
              emissiveIntensity: 2.4,
              toneMapped: false,
            });
            if (torsoMesh) {
              for (const yOff of [0.35, 0.08, -0.18]) {
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.92, 0.08, 0.06, 2, 0.02),
                  voidGlowMat,
                  [0, yOff, 0.52],
                );
              }
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.1, 0.72, 0.07, 2, 0.02),
                voidGlowMat,
                [0, 0.08, 0.52],
              );
            }
            for (const [arm, side] of [
              [leftArm, 1],
              [rightArm, -1],
            ] as const) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new THREE.OctahedronGeometry(0.24, 0),
                  shardMat,
                  [side * 0.15, 1.15, 0],
                  [0.2, 0.4, side * 0.3],
                );
              }
            }
          } else if (archetype === 'beast') {
            const furDarkMat = new THREE.MeshStandardMaterial({
              color: '#291d14',
              roughness: 0.92,
              metalness: 0.0,
            });
            if (headMesh) {
              for (const side of [-1, 1]) {
                addDetailMesh(
                  headMesh,
                  new THREE.ConeGeometry(0.16, 0.36, 8),
                  furDarkMat,
                  [side * 0.42, 0.64, 0.04],
                  [0.15, 0, -side * 0.38],
                );
              }
              addDetailMesh(
                headMesh,
                new RoundedBoxGeometry(0.56, 0.32, 0.36, 3, 0.09),
                furDarkMat,
                [0, -0.14, 0.62],
              );
            }
            for (const arm of [leftArm, rightArm]) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.16, 0.74, 1.16, 4, 0.12),
                  furDarkMat,
                  [0, -0.28, 0],
                );
              }
            }
          }
        }

        if (heroAccessory) {
          const headMesh = body.getObjectByName('Head');
          const torsoMesh = body.getObjectByName('Torso');

          if (heroAccessory.blindfold && headMesh) {
            const blindfold = createHeroBlindfoldGroup({
              color: heroAccessory.blindfoldColor ?? '#f1f5f9',
              knot: true,
            });
            headMesh.add(blindfold);
          }

          if (torsoMesh instanceof THREE.Mesh) {
            torsoMesh.geometry.computeBoundingBox();
            const tb = torsoMesh.geometry.boundingBox;
            if (tb) {
              const tSize = new THREE.Vector3();
              const tCenter = new THREE.Vector3();
              tb.getSize(tSize);
              tb.getCenter(tCenter);

              if (heroAccessory.scarf) {
                const scarf = createHeroScarfGroup({
                  color: heroAccessory.scarfColor ?? accentColor ?? '#be123c',
                  torsoSize: {x: tSize.x, y: tSize.y, z: tSize.z},
                });
                scarf.position.copy(tCenter);
                torsoMesh.add(scarf);
              }

              if (heroAccessory.emblem && heroAccessory.emblem !== 'none') {
                const emblem = createHeroCollarEmblemGroup({
                  type: heroAccessory.emblem,
                  color: accentColor ?? '#facc15',
                });
                emblem.position.set(
                  tCenter.x + tSize.x * 0.27,
                  tCenter.y + tSize.y * 0.21,
                  tCenter.z + tSize.z * 0.5 + 0.02,
                );
                torsoMesh.add(emblem);
              }
            }
          }

          if (heroAccessory.cuffColor) {
            for (const armName of [
              'Left Arm',
              'Left_Arm',
              'LeftArm',
              'Right Arm',
              'Right_Arm',
              'RightArm',
            ]) {
              const armMesh = body.getObjectByName(armName);
              if (armMesh instanceof THREE.Mesh) {
                armMesh.geometry.computeBoundingBox();
                const ab = armMesh.geometry.boundingBox;
                if (ab) {
                  const aSize = new THREE.Vector3();
                  const aCenter = new THREE.Vector3();
                  ab.getSize(aSize);
                  ab.getCenter(aCenter);
                  const cuff = createHeroWristCuffGroup({
                    color: heroAccessory.cuffColor,
                    armSize: {x: aSize.x, y: aSize.y, z: aSize.z},
                  });
                  cuff.position.set(aCenter.x, aCenter.y - aSize.y * 0.34, aCenter.z);
                  armMesh.add(cuff);
                }
              }
            }
          }
        }

        // Rounded 3D hand end-caps and shoe/foot caps so wrists, hands, ankles, and feet have zero sharp corners
        const handCapMat = new THREE.MeshStandardMaterial({
          color: gloveColor ?? skinColor,
          roughness: gloveColor ? 0.68 : 0.54,
          metalness: gloveColor ? 0.05 : 0.0,
          envMapIntensity: 0.32,
        });
        attachCharacterRimShader(handCapMat, rimUniforms, gloveColor ? 'cloth' : 'skin');
        const resolvedShoeColor = shoeColor ?? (heroTexSet?.shoeColor ?? '#18181b');
        const shoeCapMat = new THREE.MeshStandardMaterial({
          color: resolvedShoeColor,
          roughness: 0.58,
          metalness: 0.08,
          envMapIntensity: 0.28,
        });
        const shoeSoleMat = new THREE.MeshStandardMaterial({
          color: '#0f172a',
          roughness: 0.85,
          metalness: 0.02,
          envMapIntensity: 0.18,
        });
        const seamMat = new THREE.MeshStandardMaterial({
          color: resolveSeamColor(archetype, resolvedOutfitTrim?.accentColor ?? accentColor),
          roughness: 0.8,
          metalness: 0.02,
          envMapIntensity: 0.22,
        });

        for (const [armName, side] of [
          ['Left Arm', -1],
          ['Left_Arm', -1],
          ['LeftArm', -1],
          ['Right Arm', 1],
          ['Right_Arm', 1],
          ['RightArm', 1],
        ] as const) {
          const armMesh = body.getObjectByName(armName);
          if (armMesh instanceof THREE.Mesh) {
            armMesh.geometry.computeBoundingBox();
            const ab = armMesh.geometry.boundingBox;
            if (ab) {
              const aSize = new THREE.Vector3();
              const aCenter = new THREE.Vector3();
              ab.getSize(aSize);
              ab.getCenter(aCenter);
              const handW = aSize.x * 0.94;
              const handH = aSize.x * 0.72;
              const handD = aSize.z * 0.92;
              const handR = Math.min(handW, handH, handD) * 0.46;
              addDetailMesh(
                armMesh,
                new RoundedBoxGeometry(handW, handH, handD, 6, handR),
                handCapMat,
                [aCenter.x, aCenter.y - aSize.y * 0.5 - 0.04, aCenter.z],
              );
              if (effectiveSurfaceLines) {
                addDetailMesh(
                  armMesh,
                  new RoundedBoxGeometry(0.03, aSize.y * 0.66, 0.03, 1, 0.008),
                  seamMat,
                  [aCenter.x + side * (aSize.x * 0.5 + 0.012), aCenter.y + aSize.y * 0.06, aCenter.z],
                );
              }
            }
          }
        }

        for (const [legName, side] of [
          ['Left Leg', -1],
          ['Left_Leg', -1],
          ['LeftLeg', -1],
          ['Right Leg', 1],
          ['Right_Leg', 1],
          ['RightLeg', 1],
        ] as const) {
          const legMesh = body.getObjectByName(legName);
          if (legMesh instanceof THREE.Mesh) {
            legMesh.geometry.computeBoundingBox();
            const lb = legMesh.geometry.boundingBox;
            if (lb) {
              const lSize = new THREE.Vector3();
              const lCenter = new THREE.Vector3();
              lb.getSize(lSize);
              lb.getCenter(lCenter);
              addDetailMesh(
                legMesh,
                new RoundedBoxGeometry(lSize.x * 1.02, 0.24, lSize.z * 1.14, 4, 0.08),
                shoeCapMat,
                [lCenter.x, lCenter.y - lSize.y * 0.5 + 0.09, lCenter.z + 0.05],
              );
              addDetailMesh(
                legMesh,
                new RoundedBoxGeometry(lSize.x * 1.05, 0.06, lSize.z * 1.17, 2, 0.02),
                shoeSoleMat,
                [lCenter.x, lCenter.y - lSize.y * 0.5 + 0.015, lCenter.z + 0.05],
              );
              if (effectiveSurfaceLines) {
                addDetailMesh(
                  legMesh,
                  new RoundedBoxGeometry(0.03, lSize.y * 0.7, 0.03, 1, 0.008),
                  seamMat,
                  [lCenter.x + side * (lSize.x * 0.5 + 0.012), lCenter.y + lSize.y * 0.04, lCenter.z],
                );
              }
            }
          }
        }

        if (effectiveSurfaceLines) {
          const torsoMesh = body.getObjectByName('Torso');
          if (torsoMesh instanceof THREE.Mesh) {
            torsoMesh.geometry.computeBoundingBox();
            const tb = torsoMesh.geometry.boundingBox;
            if (tb) {
              const tSize = new THREE.Vector3();
              const tCenter = new THREE.Vector3();
              tb.getSize(tSize);
              tb.getCenter(tCenter);
              // Front center placket seam + left/right side seams
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.032, tSize.y * 0.84, 0.028, 1, 0.008),
                seamMat,
                [tCenter.x, tCenter.y, tCenter.z + tSize.z * 0.5 + 0.012],
              );
              for (const side of [-1, 1]) {
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.028, tSize.y * 0.82, 0.03, 1, 0.008),
                  seamMat,
                  [tCenter.x + side * (tSize.x * 0.5 + 0.01), tCenter.y, tCenter.z],
                );
              }
            }
          }
        }

        setLoaded({key: bodyAssetKey, body, faceMount});
      })
      .catch((err) => {
        console.error('Failed loading character assets:', err);
        if (handle !== null) {
          cancelRender(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bodyAssetKey]);

  // Cleanly dispose shared curlyHair geometry/material when rebuilt or unmounted
  useEffect(() => {
    if (!loaded) return;
    const body = loaded.body;
    return () => {
      const curls = body.getObjectByName('CurlyHairCrown');
      if (!curls) return;
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      curls.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.geometry && !disposedGeos.has(child.geometry)) {
            child.geometry.dispose();
            disposedGeos.add(child.geometry);
          }
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of mats) {
            if (mat && !disposedMats.has(mat)) {
              mat.dispose();
              disposedMats.add(mat);
            }
          }
        }
      });
    };
  }, [loaded]);

  // Load PNG face texture only in legacy 'png' mode
  useEffect(() => {
    if (useCustomRig || useProceduralFace) return;
    let cancelled = false;
    if (!faceUrl) {
      setLoadedFace({url: null, tex: null});
      return;
    }
    if (pendingHandleRef.current === null) {
      pendingHandleRef.current = delayRender(`Load face(${activeFace})`);
    }
    const handle = pendingHandleRef.current;

    loadTextureCached(faceUrl)
      .then((tex) => {
        if (!cancelled) {
          setLoadedFace({url: faceUrl, tex});
        }
      })
      .catch((err) => {
        console.error('Failed loading face texture:', err);
        if (handle !== null) {
          cancelRender(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [faceUrl, useCustomRig, useProceduralFace]);

  // Attach face plane (procedural 2D canvas plane OR legacy PNG plane) + non-human emissive overlays
  useLayoutEffect(() => {
    if (!loaded || !loaded.faceMount) return;
    const faceMount = loaded.faceMount;
    const existing = faceMount.getObjectByName('AttachedFace');
    if (existing) {
      faceMount.remove(existing);
      if (existing instanceof THREE.Mesh) {
        existing.geometry.dispose();
        if (existing.material instanceof THREE.Material) {
          existing.material.dispose();
        }
      }
    }
    const existingGlow = faceMount.getObjectByName('AttachedEmissiveEyes');
    if (existingGlow) {
      faceMount.remove(existingGlow);
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      existingGlow.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (!disposedGeos.has(child.geometry)) {
            child.geometry.dispose();
            disposedGeos.add(child.geometry);
          }
          if (child.material instanceof THREE.Material && !disposedMats.has(child.material)) {
            child.material.dispose();
            disposedMats.add(child.material);
          }
        }
      });
    }
    const existingGlowIris = faceMount.getObjectByName('GlowingEyeIrisOverlay');
    if (existingGlowIris) {
      faceMount.remove(existingGlowIris);
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      existingGlowIris.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (!disposedGeos.has(child.geometry)) {
            child.geometry.dispose();
            disposedGeos.add(child.geometry);
          }
          if (child.material instanceof THREE.Material && !disposedMats.has(child.material)) {
            child.material.dispose();
            disposedMats.add(child.material);
          }
        } else if (child instanceof THREE.Sprite) {
          if (child.material instanceof THREE.Material && !disposedMats.has(child.material)) {
            child.material.dispose();
            disposedMats.add(child.material);
          }
        }
      });
    }
    const existingLids = faceMount.getObjectByName('ProceduralEyelids');
    if (existingLids) {
      faceMount.remove(existingLids);
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      existingLids.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (!disposedGeos.has(child.geometry)) {
            child.geometry.dispose();
            disposedGeos.add(child.geometry);
          }
          if (child.material instanceof THREE.Material && !disposedMats.has(child.material)) {
            child.material.dispose();
            disposedMats.add(child.material);
          }
        }
      });
    }
    const eyeLayout = getEyeLayout(useProceduralFace ? face : activeFace);
    const isBlindfolded = Boolean(heroAccessory?.blindfold);

    if (useProceduralFace) {
      // Single reusable plane mesh; its cached CanvasTexture is swapped per-frame in the animation effect.
      // Never attach ProceduralEyelids boxes in procedural mode (top-down blinks are drawn eye-locally).
      const faceGeo = new THREE.PlaneGeometry(0.84, 0.84);
      const faceMat = new THREE.MeshStandardMaterial({
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: eyeColorPower && !isBlindfolded ? 0.24 : 0.08,
        transparent: true,
        alphaTest: 0.02,
        roughness: 0.42,
        metalness: 0.0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const faceMesh = new THREE.Mesh(faceGeo, faceMat);
      faceMesh.name = 'AttachedFace';
      faceMesh.receiveShadow = true;
      faceMesh.position.set(0, 0, 0.015);
      faceMesh.visible = Boolean(activeFace);
      faceMount.add(faceMesh);
    } else if (archetype !== 'robot' && loadedFace.url === faceUrl && loadedFace.tex) {
      const [w, h] = computeFacePlaneSize(loadedFace.tex);
      const faceGeo = new THREE.PlaneGeometry(w, h);
      const faceMat = new THREE.MeshStandardMaterial({
        map: loadedFace.tex,
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: loadedFace.tex,
        emissiveIntensity: 0.1,
        transparent: true,
        alphaTest: 0.05,
        roughness: 0.45,
        metalness: 0.0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const faceMesh = new THREE.Mesh(faceGeo, faceMat);
      faceMesh.name = 'AttachedFace';
      faceMesh.receiveShadow = true;
      faceMesh.position.set(0, 0, 0.015);
      faceMount.add(faceMesh);

      // Legacy PNG mode fallback: subtle skin-tinted eyelid slats for periodic blinks
      const lidGroup = new THREE.Group();
      lidGroup.name = 'ProceduralEyelids';
      lidGroup.visible = false;
      const lidMat = new THREE.MeshStandardMaterial({
        color: skinColor,
        roughness: 0.54,
        metalness: 0.0,
        envMapIntensity: 0.32,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const lidGeo = new RoundedBoxGeometry(0.19 * eyeLayout.scaleX, 0.16 * eyeLayout.scaleY, 0.012, 1, 0.005);
      for (const side of [-1, 1] as const) {
        const lid = new THREE.Mesh(lidGeo, lidMat);
        lid.position.set(side * eyeLayout.x, eyeLayout.y + 0.01, 0.02);
        lid.rotation.z = side * eyeLayout.tilt;
        lidGroup.add(lid);
      }
      faceMount.add(lidGroup);
    }

    // Avoid overlapping glowing 3D eyes on top of 2D human facial expressions (procedural or PNG)
    const hasLoadedHumanFace =
      archetype === 'human' &&
      (useProceduralFace
        ? Boolean(face || (expressions && expressions.length > 0))
        : loadedFace.url === faceUrl && Boolean(loadedFace.tex));
    const effectiveGlowColor = isBlindfolded || hasLoadedHumanFace
      ? undefined
      : (emissiveEyes ??
        (archetype === 'robot'
          ? '#22d3ee'
          : archetype === 'demon'
            ? '#ef4444'
            : archetype === 'shadow_entity'
              ? '#a855f7'
              : archetype === 'beast'
                ? '#f59e0b'
                : archetype === 'angel'
                  ? '#fde047'
                  : archetype === 'superhero'
                    ? '#38bdf8'
                    : undefined));
    if (eyeColorPower && !isBlindfolded && !hasLoadedHumanFace && archetype !== 'robot') {
      const irisOverlay = createGlowingEyeIrisGroup({
        color: eyeColorPower,
        intensity: 2.2,
        eyeOffsetX: eyeLayout.x,
        eyeOffsetY: eyeLayout.y,
        tilt: eyeLayout.tilt,
        scaleX: eyeLayout.scaleX,
        scaleY: eyeLayout.scaleY,
      });
      faceMount.add(irisOverlay);
    } else if (effectiveGlowColor) {
      const glowGroup = new THREE.Group();
      glowGroup.name = 'AttachedEmissiveEyes';
      const glowColor = new THREE.Color(effectiveGlowColor);
      const glowMat = new THREE.MeshStandardMaterial({
        color: glowColor,
        emissive: glowColor,
        emissiveIntensity: 2.4,
        toneMapped: false,
        transparent: true,
        opacity: 0.92,
      });
      if (archetype === 'robot') {
        const visorGeo = new RoundedBoxGeometry(0.76, 0.18, 0.06, 3, 0.025);
        const visor = new THREE.Mesh(visorGeo, glowMat);
        visor.position.set(0, 0.08, 0.03);
        glowGroup.add(visor);
      } else {
        const baseW = archetype === 'shadow_entity' ? 0.18 : 0.14;
        const baseH = archetype === 'shadow_entity' ? 0.045 : 0.075;
        const eyeGeo = new RoundedBoxGeometry(
          baseW * eyeLayout.scaleX,
          baseH * eyeLayout.scaleY,
          0.02,
          2,
          0.015,
        );
        const leftEye = new THREE.Mesh(eyeGeo, glowMat);
        leftEye.position.set(-eyeLayout.x, eyeLayout.y, 0.024);
        leftEye.rotation.z = -eyeLayout.tilt;
        const rightEye = new THREE.Mesh(eyeGeo, glowMat);
        rightEye.position.set(eyeLayout.x, eyeLayout.y, 0.024);
        rightEye.rotation.z = eyeLayout.tilt;
        glowGroup.add(leftEye, rightEye);
      }
      faceMount.add(glowGroup);
    }
  }, [
    loaded,
    loadedFace,
    faceUrl,
    useProceduralFace,
    useProceduralFace ? face : activeFace,
    skinColor,
    emissiveEyes,
    eyeColorPower,
    heroAccessory?.blindfold,
    archetype,
  ]);

  // Attach or update live generic wristband counter screen on the character's forearm
  const armCounterText = armCounter ? resolveCounterText(armCounter, frame) : '';
  const armCounterSide = armCounter?.arm ?? 'left';
  const armCounterColor = armCounter?.color ?? '#38bdf8';
  const armCounterLabel = armCounter?.label ?? '';
  const hasLeftWatch = Boolean(resolvedDetails?.watch);
  useLayoutEffect(() => {
    if (!loaded) return;
    const body = loaded.body;
    const disposeArmCounters = () => {
      const armCandidates = [
        'Left Arm',
        'Left_Arm',
        'LeftArm',
        'Right Arm',
        'Right_Arm',
        'RightArm',
      ];
      for (const name of armCandidates) {
        const m = body.getObjectByName(name);
        if (!m) continue;
        const old = m.getObjectByName('AttachedArmCounter');
        if (old) {
          m.remove(old);
          old.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.geometry.dispose();
              if (child.material instanceof THREE.MeshBasicMaterial && child.material.map) {
                child.material.map.dispose();
              }
              if (child.material instanceof THREE.Material) {
                child.material.dispose();
              }
            }
          });
        }
      }
    };

    disposeArmCounters();

    if (!armCounter || !armCounterText) return disposeArmCounters;

    const targetArm =
      armCounterSide === 'right'
        ? body.getObjectByName('Right Arm') ??
          body.getObjectByName('Right_Arm') ??
          body.getObjectByName('RightArm')
        : body.getObjectByName('Left Arm') ??
          body.getObjectByName('Left_Arm') ??
          body.getObjectByName('LeftArm');

    if (!(targetArm instanceof THREE.Mesh)) return disposeArmCounters;
    targetArm.geometry.computeBoundingBox();
    const ab = targetArm.geometry.boundingBox;
    if (!ab) return disposeArmCounters;
    const aSize = new THREE.Vector3();
    const aCenter = new THREE.Vector3();
    ab.getSize(aSize);
    ab.getCenter(aCenter);

    const group = new THREE.Group();
    group.name = 'AttachedArmCounter';
    // Shift upward when left-arm watch is equipped so strap & bezel never overlap the watch band
    const watchOffset = armCounterSide === 'left' && hasLeftWatch ? 0.02 : 0.12;
    const wristY = aCenter.y - aSize.y * watchOffset;

    // Rounded wristband strap wrapping tightly around the forearm
    const strapGeo = new RoundedBoxGeometry(aSize.x + 0.09, 0.28, aSize.z + 0.09, 3, 0.055);
    const strapMat = new THREE.MeshStandardMaterial({
      color: '#090b10',
      roughness: 0.82,
      metalness: 0.12,
    });
    const strap = new THREE.Mesh(strapGeo, strapMat);
    strap.position.set(aCenter.x, wristY, aCenter.z);
    group.add(strap);

    // Rounded bezel housing sitting flush on the front forearm face (+Z)
    const bezelW = Math.max(0.96, aSize.x + 0.2);
    const bezelH = 0.44;
    const bezelGeo = new RoundedBoxGeometry(bezelW, bezelH, 0.08, 3, 0.025);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: '#111827',
      roughness: 0.4,
      metalness: 0.55,
    });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.set(aCenter.x, wristY, aCenter.z + aSize.z * 0.5 + 0.055);
    group.add(bezel);

    // Razor-sharp solid counter display texture mapped onto front of bezel
    const {texture} = createCounterBadgeCanvas(armCounterText, {
      color: armCounterColor,
      label: armCounterLabel || undefined,
      backgroundColor: '#090b10',
      variant: 'wrist',
    });
    const screenGeo = new THREE.PlaneGeometry(bezelW - 0.04, bezelH - 0.03);
    const screenMat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      toneMapped: false,
      depthWrite: true,
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(aCenter.x, wristY, aCenter.z + aSize.z * 0.5 + 0.098);
    group.add(screen);

    targetArm.add(group);
    return disposeArmCounters;
  }, [loaded, armCounter, armCounterText, armCounterSide, armCounterColor, armCounterLabel, hasLeftWatch]);

  const joints = useMemo(() => {
    if (!loaded) return null;
    const b = loaded.body;
    return {
      torso: b.getObjectByName('Torso'),
      neck: b.getObjectByName('NeckPivot'),
      lShoulder: b.getObjectByName('LeftShoulder'),
      rShoulder: b.getObjectByName('RightShoulder'),
      lHip: b.getObjectByName('LeftHip'),
      rHip: b.getObjectByName('RightHip'),
      scarfTail: b.getObjectByName('ScarfTail'),
    };
  }, [loaded]);

  // Apply deterministic pose, procedural face, blinking, mouth cadence, head micro-acting, and rim uniforms synchronously
  useLayoutEffect(() => {
    if (!joints) return;
    const p =
      poses && poses.length > 0
        ? evaluatePoseSequence(poses, frame, fps, phaseOffset, pose)
        : evaluatePose(pose, frame, fps, phaseOffset);

    // Sync lightweight Fresnel rim uniforms from scene.userData (defaults to 0 if unset)
    const rimUniforms = loaded?.body.userData.__rimUniforms as CharacterRimUniforms | undefined;
    if (rimUniforms) {
      const sceneRimColor = scene.userData.__rimColor;
      const sceneRimStrength = scene.userData.__rimStrength;
      if (sceneRimColor instanceof THREE.Color) {
        rimUniforms.uCharRimColor.value.copy(sceneRimColor);
      } else if (typeof sceneRimColor === 'string' || typeof sceneRimColor === 'number') {
        rimUniforms.uCharRimColor.value.set(sceneRimColor);
      }
      rimUniforms.uCharRimStrength.value =
        typeof sceneRimStrength === 'number' && Number.isFinite(sceneRimStrength)
          ? Math.max(0, sceneRimStrength)
          : 0;
    }

    // Smooth micro head-acting offset derived from expression (tweened over EXPRESSION_TWEEN_FRAMES)
    const prevHeadAct = computeFaceHeadOffset(exprState.prevFace);
    const currHeadAct = computeFaceHeadOffset(exprState.activeFace);
    const headActT = exprState.blend;
    const faceHeadX = prevHeadAct[0] + (currHeadAct[0] - prevHeadAct[0]) * headActT;
    const faceHeadY = prevHeadAct[1] + (currHeadAct[1] - prevHeadAct[1]) * headActT;
    const faceHeadZ = prevHeadAct[2] + (currHeadAct[2] - prevHeadAct[2]) * headActT;

    if (joints.torso) {
      joints.torso.position.set(
        p.torsoPosOffset[0],
        3.0 + p.torsoPosOffset[1],
        p.torsoPosOffset[2],
      );
      joints.torso.rotation.set(p.torsoRot[0] + bodyLean, p.torsoRot[1], p.torsoRot[2]);
    }
    if (joints.neck) {
      joints.neck.rotation.set(
        p.neckRot[0] + headRotOffset[0] + faceHeadX,
        p.neckRot[1] + headRotOffset[1] + faceHeadY,
        p.neckRot[2] + headRotOffset[2] + faceHeadZ,
      );
    }
    if (joints.lShoulder) {
      joints.lShoulder.rotation.set(p.leftShoulderRot[0], p.leftShoulderRot[1], p.leftShoulderRot[2]);
    }
    if (joints.rShoulder) {
      joints.rShoulder.rotation.set(p.rightShoulderRot[0], p.rightShoulderRot[1], p.rightShoulderRot[2]);
    }
    if (joints.lHip) {
      joints.lHip.rotation.set(p.leftHipRot[0], p.leftHipRot[1], p.leftHipRot[2]);
    }
    if (joints.rHip) {
      joints.rHip.rotation.set(p.rightHipRot[0], p.rightHipRot[1], p.rightHipRot[2]);
    }
    if (joints.scarfTail) {
      const t = frame / Math.max(1, fps);
      joints.scarfTail.rotation.set(
        0.06 + Math.sin(t * 1.9 + phaseOffset) * 0.032,
        0,
        -0.08 + Math.sin(t * 1.4 + phaseOffset * 0.7) * 0.045,
      );
    }

    // Procedural 2D canvas face updates OR legacy PNG eyelid slats & non-human emissive dimming
    if (loaded?.faceMount && archetype !== 'robot') {
      const periodicBlink = computeBlinkAmount(frame, fps, phaseOffset, activeFace);
      const changeBlink = computeExpressionChangeBlink(
        exprState.framesSinceChange,
        exprState.prevFace,
        exprState.activeFace,
      );
      const blink = Math.max(periodicBlink, changeBlink);

      if (useProceduralFace) {
        const faceMesh = loaded.faceMount.getObjectByName('AttachedFace');
        if (faceMesh instanceof THREE.Mesh && faceMesh.material instanceof THREE.MeshStandardMaterial) {
          if (!activeFace) {
            faceMesh.visible = false;
          } else {
            const basePrev = getFaceBaseParams(exprState.prevFace);
            const baseCurr = getFaceBaseParams(exprState.activeFace);
            const blended = interpolateFaceParams(basePrev, baseCurr, exprState.blend);
            const cadence = isSpeaking
              ? computeTalkCadence(frame, fps, phaseOffset, speakIntensity)
              : {talkOpen: 0, talkRound: 0};
            const runtimeParams: FaceRuntimeParams = {
              ...blended,
              blink,
              talkOpen: cadence.talkOpen,
              talkRound: cadence.talkRound,
              lookX,
              lookY,
            };
            const nextTex = getProceduralFaceTexture(runtimeParams, {
              style: resolvedFaceStyle,
              irisColor: eyeColorPower && !heroAccessory?.blindfold ? eyeColorPower : undefined,
              glowIris: Boolean(eyeColorPower && !heroAccessory?.blindfold),
              hasBlindfold: Boolean(heroAccessory?.blindfold),
            });
            if (nextTex) {
              faceMesh.visible = true;
              if (faceMesh.material.map !== nextTex) {
                faceMesh.material.map = nextTex;
                faceMesh.material.emissiveMap = nextTex;
                faceMesh.material.needsUpdate = true;
              }
            }
          }
        }
      } else {
        const lids = loaded.faceMount.getObjectByName('ProceduralEyelids');
        if (lids) {
          lids.visible = blink > 0.02;
          const sy = Math.max(0.05, blink);
          for (const child of lids.children) {
            child.scale.y = sy;
          }
        }
      }

      const glowEyes = loaded.faceMount.getObjectByName('AttachedEmissiveEyes');
      if (glowEyes) {
        glowEyes.visible = blink < 0.85;
        glowEyes.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.emissiveIntensity = 2.4 * (1 - blink * 0.85);
            child.material.opacity = 0.92 * (1 - blink * 0.75);
          }
        });
      }
      const irisOverlay = loaded.faceMount.getObjectByName('GlowingEyeIrisOverlay');
      if (irisOverlay) {
        irisOverlay.visible = blink < 0.85;
        irisOverlay.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.emissiveIntensity = 2.2 * (1 - blink * 0.85);
          } else if (child instanceof THREE.Sprite && child.material instanceof THREE.SpriteMaterial) {
            child.material.opacity = 0.56 * (1 - blink * 0.85);
          }
        });
      }
    }

    const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
    if (renderFn) {
      renderFn();
    } else {
      gl.render(scene, camera);
    }

    const faceReady = useProceduralFace || !faceUrl || loadedFace.url === faceUrl;
    if (loaded && loaded.key === bodyAssetKey && faceReady && pendingHandleRef.current !== null) {
      const h = pendingHandleRef.current;
      pendingHandleRef.current = null;
      continueRender(h);
    }
  }, [
    joints,
    loaded,
    bodyAssetKey,
    loadedFace,
    faceUrl,
    useProceduralFace,
    resolvedFaceStyle,
    activeFace,
    exprState.prevFace,
    exprState.activeFace,
    exprState.framesSinceChange,
    exprState.blend,
    isSpeaking,
    speakIntensity,
    lookX,
    lookY,
    eyeColorPower,
    heroAccessory?.blindfold,
    archetype,
    pose,
    frame,
    fps,
    poses,
    phaseOffset,
    bodyLean,
    headRotOffset[0],
    headRotOffset[1],
    headRotOffset[2],
    gl,
    scene,
    camera,
  ]);

  if (useCustomRig) {
    const customArchetype: CustomArchetype = archetype as CustomArchetype;
    const mergedAnatomy: Partial<CustomAnatomySpec> = {
      surfaceLines,
      ...customAnatomy,
    };
    return (
      <CustomCharacterRig
        archetype={customArchetype}
        customAnatomy={mergedAnatomy}
        pose={pose}
        poses={poses}
        phaseOffset={phaseOffset}
        position={position}
        rotation={rotation}
        scale={scale}
        headRotOffset={headRotOffset}
        bodyLean={bodyLean}
        emissiveEyes={emissiveEyes}
        rimLight={rimLight}
      />
    );
  }

  if (!loaded) {
    return null;
  }

  return (
    <group position={position} rotation={rotation} scale={scale * heightScale}>
      <primitive object={loaded.body} />
      {contactShadowTex && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <circleGeometry args={[1.45, 20]} />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      )}
    </group>
  );
};
